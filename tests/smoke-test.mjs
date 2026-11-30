import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";

// QA-only vegetation/shadow budget keeps software-rendered CI responsive; validates actual Ara model startup.
const baseURL = "http://127.0.0.1:4173";
const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], { stdio: "ignore" });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;

async function capture(page, path) {
  const dataUrl = await page.locator("canvas.webgl").evaluate(canvas => canvas.toDataURL("image/png"));
  const encoded = dataUrl.split(",")[1];
  if (!encoded) throw new Error("Canvas não retornou PNG.");
  await writeFile(path, Buffer.from(encoded, "base64"));
}

async function waitForGame(page, label) {
  const failedRequests = [];
  const assetResponses = [];
  page.on("requestfailed", request => failedRequests.push({
    url: request.url(), error: request.failure()?.errorText
  }));
  page.on("response", response => {
    if (response.url().includes("eragon.glb")) assetResponses.push({
      url: response.url(), status: response.status()
    });
  });
  const response = await page.goto(baseURL + "/?qa=1&test=" + encodeURIComponent(label), {
    waitUntil: "domcontentloaded", timeout: 60000
  });
  if (!response?.ok()) throw new Error(label + ": HTML não respondeu.");
  await page.waitForFunction(() => window.CARVAHALL_READY === true, undefined, { timeout: 60000 });
  try {
    await page.waitForFunction(
      () => window.CARVAHALL_ERAGON_READY === true
        || window.CARVAHALL_ERAGON_SOURCE === "error"
        || (window.CARVAHALL_RUNTIME_ERRORS || []).length > 0,
      undefined,
      { timeout: 65000 }
    );
  } catch (error) {
    const state = await page.evaluate(() => ({
      ready: window.CARVAHALL_READY,
      modules: window.CARVAHALL_LOADED_MODULES || [],
      source: window.CARVAHALL_ERAGON_SOURCE,
      eragonReady: window.CARVAHALL_ERAGON_READY,
      eragonError: window.CARVAHALL_ERAGON_ERROR,
      loaderType: typeof window.CARVAHALL_GLTFLoader,
      url: window.CARVAHALL_ERAGON_URL,
      runtimeErrors: window.CARVAHALL_RUNTIME_ERRORS || [],
      frames: window.CARVAHALL_RENDERED_FRAMES || 0
    }));
    throw new Error(label + ": Eragon não atingiu estado final. " + JSON.stringify({ state, failedRequests, assetResponses, waitError: error.message }));
  }
  await sleep(1200);
  const bootDiagnostics = await page.evaluate(() => ({
    ready: window.CARVAHALL_READY,
    modules: window.CARVAHALL_LOADED_MODULES || [],
    eragonSource: window.CARVAHALL_ERAGON_SOURCE,
    eragonReady: window.CARVAHALL_ERAGON_READY,
    eragonError: window.CARVAHALL_ERAGON_ERROR,
    araVersion: window.CARVAHALL_ARA_VERSION,
    loaderType: typeof window.CARVAHALL_GLTFLoader,
    url: window.CARVAHALL_ERAGON_URL,
    frames: window.CARVAHALL_RENDERED_FRAMES || 0,
    runtimeErrors: window.CARVAHALL_RUNTIME_ERRORS || [],
    stats: window.CARVAHALL_RENDER_STATS || null,
    canvas: (() => {
      const el = document.querySelector("canvas.webgl");
      return el ? { width: el.width, height: el.height } : null;
    })(),
    webgl: (() => {
      const el=document.querySelector("canvas.webgl");
      const gl=el?.getContext("webgl2")||el?.getContext("webgl");
      return !!gl;
    })()
  }));
  bootDiagnostics.failedRequests = failedRequests;
  bootDiagnostics.assetResponses = assetResponses;
  if (!bootDiagnostics.eragonReady) {
    throw new Error(label + ": Eragon não ficou pronto: " + JSON.stringify(bootDiagnostics));
  }
  if (bootDiagnostics.frames < 1) {
    throw new Error(label + ": o loop 3D não avançou: " + JSON.stringify(bootDiagnostics));
  }
}

async function inspectEragon(page, detail, label) {
  const state = await page.evaluate(() => ({
    ready: window.CARVAHALL_ERAGON_READY,
    source: window.CARVAHALL_ERAGON_SOURCE,
    version: window.CARVAHALL_ARA_VERSION,
    meshopt: !!window.CARVAHALL_MESHOPT_DECODER,
    mode: window.CARVAHALL_CAMERA_MODE,
    age: window.CARVAHALL_ERAGON_AGE,
    height: window.CARVAHALL_ERAGON_HEIGHT,
    meshes: window.CARVAHALL_ERAGON_MESH_COUNT,
    triangles: window.CARVAHALL_ERAGON_TRIANGLES,
    detail: window.CARVAHALL_ERAGON_DETAIL,
    clips: window.CARVAHALL_ERAGON_CLIPS || [],
    visible: !!window.CARVAHALL_ERAGON_MODEL?.visible,
    children: window.CARVAHALL_ERAGON_MODEL?.children?.length || 0,
    activeAnimation: window.CARVAHALL_ERAGON_ACTIVE_ANIMATION,
    url: window.CARVAHALL_ERAGON_URL,
    error: window.CARVAHALL_ERAGON_ERROR,
    frames: window.CARVAHALL_RENDERED_FRAMES,
    stats: window.CARVAHALL_RENDER_STATS
  }));
  if (!state.ready || state.source !== "ara3d-glb") {
    throw new Error(label + ": personagem não veio do GLB Ara 3D: " + JSON.stringify(state));
  }
  if (state.version !== "0.20.0" || state.age !== 15 || !state.meshopt) {
    throw new Error(label + ": versão/idade incorreta: " + JSON.stringify(state));
  }
  if (state.mode !== "third-person" || !state.visible || state.children < 1) {
    throw new Error(label + ": Eragon não está visível em terceira pessoa: " + JSON.stringify(state));
  }
  if (!(state.height > 1.1 && state.height < 2.5 && state.meshes > 0 && state.triangles > 5000)) {
    throw new Error(label + ": geometria ou escala inválida: " + JSON.stringify(state));
  }
  for (const clip of ["idle", "walk", "run", "jump"]) {
    if (!state.clips.some(name => name.toLowerCase().replace(/[^a-z0-9]/g, "").endsWith(clip))) {
      throw new Error(label + ": clipe " + clip + " ausente. Clips: " + state.clips.join(", "));
    }
  }
  if (state.detail !== detail) throw new Error(label + ": detalhe " + state.detail + " (esperado " + detail + ").");
  if (detail === "low" && !state.url.includes("/low/")) throw new Error(label + ": o GLB low otimizado não está selecionado: " + state.url);
  const asset = await page.request.get(new URL(state.url, baseURL).href);
  if (!asset.ok()) throw new Error(label + ": GLB local respondeu " + asset.status() + " em " + state.url);
  return { ...state, assetStatus: asset.status(), contentLength: Number(asset.headers()["content-length"] || 0) };
}

try {
  await mkdir("artifacts", { recursive: true });
  await sleep(700);
  browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader"]
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const pageErrors = [], consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  await waitForGame(page, "desktop");
  await page.waitForFunction(
    () => window.CARVAHALL_SAPHIRA_READY === true || !!window.CARVAHALL_SAPHIRA_ERROR,
    undefined,
    { timeout: 45000 }
  );
  const saphiraDesktop = await page.evaluate(() => ({
    ready: window.CARVAHALL_SAPHIRA_READY,
    source: window.CARVAHALL_SAPHIRA_SOURCE,
    stats: window.CARVAHALL_SAPHIRA_STATS,
    clips: window.CARVAHALL_SAPHIRA_CLIPS || [],
    error: window.CARVAHALL_SAPHIRA_ERROR
  }));
  if (!saphiraDesktop.ready || !saphiraDesktop.stats
      || saphiraDesktop.stats.boneCount < 50
      || saphiraDesktop.stats.triangleCount < 60000
      || saphiraDesktop.stats.wingSpan < 27
      || !["Idle","Walk","Fly","Roar","Attack"].every(name => saphiraDesktop.clips.includes(name))) {
    throw new Error("Desktop: Saphira GLB não carregou com rig/animações esperados: " + JSON.stringify(saphiraDesktop));
  }
  if (saphiraDesktop.source !== "./assets/dragons/fire-dragon.glb") {
    throw new Error("Desktop: Saphira não veio do asset local do repositório: " + JSON.stringify(saphiraDesktop));
  }
  const desktop = await inspectEragon(page, "low", "Desktop");
  await capture(page, "artifacts/carvahall-eragon-ara-desktop-before-start.png");

  await page.locator("#start").click();
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#start")).display === "none", { timeout: 5000 });
  const started = await page.evaluate(() => ({
    mode: window.CARVAHALL_CAMERA_MODE,
    visible: window.CARVAHALL_ERAGON_MODEL.visible,
    hiddenStart: getComputedStyle(document.querySelector("#start")).display === "none"
  }));
  if (started.mode !== "third-person" || !started.visible || !started.hiddenStart) {
    throw new Error("Desktop: início não manteve a terceira pessoa: " + JSON.stringify(started));
  }

  for (const clip of ["idle", "walk", "run", "jump"]) {
    // A API seleciona o clipe de forma síncrona; o loop de locomoção pode
    // legitimamente voltar para idle no quadro seguinte quando Eragon está parado.
    const active = await page.evaluate(name => {
      window.CARVAHALL_ERAGON_PLAY_ANIMATION(name, 0.02);
      return window.CARVAHALL_ERAGON_ACTIVE_ANIMATION;
    }, clip);
    if (active !== clip) throw new Error("Desktop: API de animação não selecionou " + clip + " (retornou " + active + ").");
  }
  await page.keyboard.press("v");
  await page.waitForFunction(() => window.CARVAHALL_CAMERA_MODE === "first-person", { timeout: 5000 });
  await page.keyboard.press("v");
  await page.waitForFunction(() => window.CARVAHALL_CAMERA_MODE === "third-person", { timeout: 5000 });
  const restored = await page.evaluate(() => window.CARVAHALL_ERAGON_MODEL.visible && window.CARVAHALL_CAMERA_MODE === "third-person");
  if (!restored) throw new Error("Desktop: alternância V não restaurou Eragon em terceira pessoa.");
  await capture(page, "artifacts/carvahall-eragon-ara-third-person.png");

  // A montagem precisa prender o modelo do jogador ao socket que acompanha a sela.
  await page.evaluate(() => window.CARVAHALL_SAPHIRA_TELEPORT());
  await page.waitForTimeout(250);
  await page.evaluate(() => window.CARVAHALL_SAPHIRA_MOUNT());
  await page.waitForFunction(() => window.CARVAHALL_SAPHIRA_MOUNTED === true, undefined, { timeout: 5000 });
  const mountAudit = await page.evaluate(() => ({
    mounted: window.CARVAHALL_SAPHIRA_MOUNTED,
    attached: window.CARVAHALL_ERAGON_MODEL?.parent === window.CARVAHALL_SAPHIRA_RIDER_SOCKET,
    dimensions: window.CARVAHALL_SAPHIRA_DIMENSIONS,
    saddle: !!window.CARVAHALL_SAPHIRA_SADDLE,
    saddleFollowsSpine: window.CARVAHALL_SAPHIRA_SADDLE?.parent === window.CARVAHALL_SAPHIRA_MOUNT_BONE,
    seatAboveMidBody: window.CARVAHALL_SAPHIRA_DIMENSIONS?.seat?.y > window.CARVAHALL_SAPHIRA_DIMENSIONS?.height * .5
  }));
  if (!mountAudit.mounted || !mountAudit.attached || !mountAudit.saddle || !mountAudit.saddleFollowsSpine || !mountAudit.seatAboveMidBody) {
    throw new Error("Desktop: Eragon não ficou preso ao assento adulto sobre o dorso: " + JSON.stringify(mountAudit));
  }

  const runtimeErrors = await page.evaluate(() => window.CARVAHALL_RUNTIME_ERRORS || []);
  if (pageErrors.length || runtimeErrors.length) {
    throw new Error("Desktop: erros de runtime: " + JSON.stringify({ pageErrors, runtimeErrors, consoleErrors }));
  }

  const mobileContext = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true
  });
  const mobilePage = await mobileContext.newPage();
  const mobileErrors = [];
  mobilePage.on("pageerror", error => mobileErrors.push(error.message));
  await waitForGame(mobilePage, "mobile-landscape");
  await mobilePage.waitForFunction(
    () => window.CARVAHALL_SAPHIRA_READY === true || !!window.CARVAHALL_SAPHIRA_ERROR,
    undefined,
    { timeout: 45000 }
  );
  const saphiraMobile = await mobilePage.evaluate(() => ({
    ready: window.CARVAHALL_SAPHIRA_READY,
    source: window.CARVAHALL_SAPHIRA_SOURCE,
    stats: window.CARVAHALL_SAPHIRA_STATS,
    clips: window.CARVAHALL_SAPHIRA_CLIPS || [],
    error: window.CARVAHALL_SAPHIRA_ERROR
  }));
  if (!saphiraMobile.ready || !saphiraMobile.stats
      || saphiraMobile.stats.boneCount < 50
      || saphiraMobile.stats.triangleCount < 60000
      || saphiraMobile.stats.wingSpan < 27
      || !["Idle","Walk","Fly","Roar","Attack"].every(name => saphiraMobile.clips.includes(name))) {
    throw new Error("Mobile: Saphira GLB não carregou com rig/animações esperados: " + JSON.stringify(saphiraMobile));
  }
  if (saphiraMobile.source !== "./assets/dragons/fire-dragon.glb") {
    throw new Error("Mobile: Saphira não veio do asset local do repositório: " + JSON.stringify(saphiraMobile));
  }
  const mobile = await inspectEragon(mobilePage, "low", "Mobile landscape");
  await mobilePage.locator("#start").tap();
  await mobilePage.waitForFunction(() => getComputedStyle(document.querySelector("#start")).display === "none", { timeout: 5000 });
  const controlsVisible = await mobilePage.evaluate(() => ({
    controls: getComputedStyle(document.querySelector("#mobile-controls")).display !== "none",
    joystick: getComputedStyle(document.querySelector("#move-pad")).display !== "none",
    lookZone: getComputedStyle(document.querySelector("#look-zone")).display !== "none",
    active: window.CARVAHALL_TOUCH_DIAGNOSTICS?.().active
  }));
  if (!controlsVisible.controls || !controlsVisible.joystick || !controlsVisible.lookZone || !controlsVisible.active) {
    throw new Error("Mobile: interface/controles táteis não foram ativados: " + JSON.stringify(controlsVisible));
  }
  const pad = await mobilePage.locator("#move-pad").boundingBox();
  const beforeMove = await mobilePage.evaluate(() => { const p = window.CARVAHALL_ERAGON_POSITION; return {x:p.x,y:p.y,z:p.z}; });
  await mobilePage.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2);
  await mobilePage.mouse.down();
  await mobilePage.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2 - 34, { steps: 5 });
  await mobilePage.waitForTimeout(650);
  await mobilePage.mouse.up();
  const afterMove = await mobilePage.evaluate(() => { const p = window.CARVAHALL_ERAGON_POSITION; return {x:p.x,y:p.y,z:p.z}; });
  if (Math.hypot(afterMove.x-beforeMove.x, afterMove.y-beforeMove.y, afterMove.z-beforeMove.z) < 0.15) {
    throw new Error("Mobile: o direcional não movimentou Eragon.");
  }
  const beforeLook = await mobilePage.evaluate(() => window.CARVAHALL_TOUCH_DIAGNOSTICS().cameraYaw);
  const look = await mobilePage.locator("#look-zone").boundingBox();
  await mobilePage.mouse.move(look.x + look.width * 0.65, look.y + look.height * 0.55);
  await mobilePage.mouse.down();
  await mobilePage.mouse.move(look.x + look.width * 0.65 + 45, look.y + look.height * 0.55, { steps: 4 });
  await mobilePage.mouse.up();
  const afterLook = await mobilePage.evaluate(() => window.CARVAHALL_TOUCH_DIAGNOSTICS().cameraYaw);
  if (Math.abs(afterLook - beforeLook) < 0.04) {
    throw new Error("Mobile: o arraste da área direita não girou a câmera.");
  }
  await capture(mobilePage, "artifacts/carvahall-eragon-ara-mobile-landscape.png");
  const mobileState = await mobilePage.evaluate(() => ({
    mode: window.CARVAHALL_CAMERA_MODE,
    visible: window.CARVAHALL_ERAGON_MODEL.visible,
    source: window.CARVAHALL_ERAGON_SOURCE
  }));
  if (mobileState.mode !== "third-person" || !mobileState.visible || mobileState.source !== "ara3d-glb") {
    throw new Error("Mobile: Eragon não está em terceira pessoa: " + JSON.stringify(mobileState));
  }
  const mobileRuntimeErrors = await mobilePage.evaluate(() => window.CARVAHALL_RUNTIME_ERRORS || []);
  if (mobileErrors.length || mobileRuntimeErrors.length) {
    throw new Error("Mobile: erros: " + JSON.stringify({ mobileErrors, mobileRuntimeErrors }));
  }

  console.log(JSON.stringify({
    result: "PASS",
    desktop,
    started,
    animationClipsTested: ["idle", "walk", "run", "jump"],
    thirdPersonRestored: restored,
    mobile,
    mobileState,
    pageErrors,
    consoleErrors
  }, null, 2));
  await mobileContext.close();
  await page.close();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
