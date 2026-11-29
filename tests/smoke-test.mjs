import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";

const baseURL = "http://127.0.0.1:4173";
const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], { stdio: "ignore" });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;

async function waitForScene(page, label) {
  const response = await page.goto(baseURL + "/?qa=1&mode=" + encodeURIComponent(label), {
    waitUntil: "domcontentloaded",
    timeout: 60000
  });
  if (!response || !response.ok()) throw new Error(label + ": HTML não respondeu corretamente.");
  await page.waitForFunction(() => window.CARVAHALL_READY === true, { timeout: 60000 });
  await page.waitForFunction(() => window.CARVAHALL_RENDERED_FRAMES >= 12, { timeout: 30000 });
  await sleep(500);
}

async function checkNoErrors(page, label, pageErrors, consoleErrors) {
  const runtimeErrors = await page.evaluate(() => window.CARVAHALL_RUNTIME_ERRORS || []);
  if (runtimeErrors.length || pageErrors.length || consoleErrors.length) {
    throw new Error(label + ": erros detectados: " + JSON.stringify({ runtimeErrors, pageErrors, consoleErrors }));
  }
}

async function saveCanvas(page, path) {
  await page.locator("#scene").screenshot({ path });
}

try {
  await mkdir("artifacts", { recursive: true });
  await sleep(900);
  browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader"]
  });

  // Desktop: overview, first-person movement, jump, POI shortcuts and minimap.
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const desktopPageErrors = [];
  const desktopConsoleErrors = [];
  desktop.on("pageerror", error => desktopPageErrors.push(error.message));
  desktop.on("console", message => { if (message.type() === "error") desktopConsoleErrors.push(message.text()); });

  await waitForScene(desktop, "desktop");
  await desktop.waitForFunction(() => window.CARVAHALL_PBR_LOADED >= 21, { timeout: 60000 });
  const pbrAssets = await desktop.evaluate(async () => {
    const slugs = ["rough_wood", "roof_planks", "riet_01", "dirt", "dry_ground_01", "rock_ground", "rock_face"];
    const maps = ["diffuse.jpg", "rough.jpg", "normal.jpg"];
    const paths = slugs.flatMap(slug => maps.map(map => "./assets/polyhaven/" + slug + "/" + map));
    const checks = await Promise.all(paths.map(async path => {
      const response = await fetch(path, { method: "HEAD" });
      return { path, status: response.status };
    }));
    return { loadedMaps: window.CARVAHALL_PBR_LOADED, checks };
  });
  if (pbrAssets.checks.some(check => check.status !== 200)) {
    throw new Error("Desktop: mapas PBR locais ausentes: " + JSON.stringify(pbrAssets.checks.filter(check => check.status !== 200)));
  }
  const overview = await desktop.evaluate(() => ({
    ready: window.CARVAHALL_READY,
    frames: window.CARVAHALL_RENDERED_FRAMES,
    stats: window.CARVAHALL_RENDER_STATS,
    canvas: { width: document.querySelector("#scene").width, height: document.querySelector("#scene").height }
  }));
  if (!overview.stats || overview.stats.drawCalls < 1 || overview.stats.triangles < 1000) {
    throw new Error("Desktop: a cena não produziu geometria 3D válida: " + JSON.stringify(overview));
  }
  if (overview.canvas.width < 100 || overview.canvas.height < 100) throw new Error("Desktop: canvas sem dimensões.");
  await saveCanvas(desktop, "artifacts/carvahall-prototype-overview.png");

  await desktop.locator("#enter").click();
  await desktop.waitForFunction(() => window.CARVAHALL_API && window.CARVAHALL_API.getPlayer().started);
  await desktop.locator("#scene").focus();
  const beforeMove = await desktop.evaluate(() => window.CARVAHALL_API.getPlayer());
  await desktop.keyboard.down("w");
  const afterMove = await desktop.evaluate(() => {
    window.CARVAHALL_API.stepPlayer(0.35);
    return window.CARVAHALL_API.getPlayer();
  });
  await desktop.keyboard.up("w");
  if (Math.hypot(afterMove.x - beforeMove.x, afterMove.z - beforeMove.z) < 1) {
    throw new Error("Desktop: WASD não moveu o jogador: " + JSON.stringify({ beforeMove, afterMove }));
  }

  await desktop.keyboard.press("Space");
  const duringJump = await desktop.evaluate(() => {
    window.CARVAHALL_API.stepPlayer(0.12);
    return window.CARVAHALL_API.getPlayer().jumpHeight;
  });
  if (!(duringJump > 0.2)) throw new Error("Desktop: o pulo não ganhou altura; altura=" + duringJump);
  const afterJump = await desktop.evaluate(() => {
    window.CARVAHALL_API.stepPlayer(0.9);
    return window.CARVAHALL_API.getPlayer().jumpHeight;
  });
  if (afterJump > 0.05) throw new Error("Desktop: o jogador não voltou ao chão; altura=" + afterJump);

  await desktop.keyboard.press("h");
  const atVillage = await desktop.evaluate(() => window.CARVAHALL_API.getPlayer());
  if (Math.abs(atVillage.x - 65) > 0.1 || Math.abs(atVillage.z - 35) > 0.1) {
    throw new Error("Desktop: atalho H não levou ao centro da vila: " + JSON.stringify(atVillage));
  }
  await desktop.keyboard.press("Tab");
  const mapHidden = await desktop.locator("#mapBox").evaluate(el => getComputedStyle(el).display === "none");
  if (!mapHidden) throw new Error("Desktop: Tab não ocultou o minimapa.");
  await desktop.keyboard.press("Tab");
  await sleep(900);
  await saveCanvas(desktop, "artifacts/carvahall-prototype-first-person.png");
  await checkNoErrors(desktop, "Desktop", desktopPageErrors, desktopConsoleErrors);

  // Mobile landscape: same scene, touch UI and landscape guidance.
  const mobileContext = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true
  });
  const mobile = await mobileContext.newPage();
  const mobilePageErrors = [];
  const mobileConsoleErrors = [];
  mobile.on("pageerror", error => mobilePageErrors.push(error.message));
  mobile.on("console", message => { if (message.type() === "error") mobileConsoleErrors.push(message.text()); });

  await waitForScene(mobile, "mobile-landscape");
  const mobileUI = await mobile.evaluate(() => ({
    ready: window.CARVAHALL_READY,
    frames: window.CARVAHALL_RENDERED_FRAMES,
    stats: window.CARVAHALL_RENDER_STATS,
    controls: getComputedStyle(document.querySelector("#mobileControls")).display,
    rotate: getComputedStyle(document.querySelector("#mobileRotate")).display,
    map: getComputedStyle(document.querySelector("#mapBox")).display
  }));
  if (mobileUI.controls === "none") throw new Error("Mobile: os controles de toque não apareceram em 844×390.");
  if (mobileUI.rotate !== "none") throw new Error("Mobile: o aviso de girar o aparelho apareceu em landscape.");
  if (!mobileUI.stats || mobileUI.stats.drawCalls < 1 || mobileUI.stats.triangles < 1000) {
    throw new Error("Mobile: cena 3D sem geometria: " + JSON.stringify(mobileUI));
  }
  await mobile.locator("#enter").tap();
  await mobile.waitForFunction(() => window.CARVAHALL_API && window.CARVAHALL_API.getPlayer().started);
  await sleep(1000);
  await saveCanvas(mobile, "artifacts/carvahall-prototype-mobile-landscape.png");
  await checkNoErrors(mobile, "Mobile", mobilePageErrors, mobileConsoleErrors);

  console.log(JSON.stringify({
    result: "PASS",
    pbrAssets,
    desktop: overview,
    movement: { before: beforeMove, after: afterMove },
    jump: { peakSample: duringJump, landedHeight: afterJump },
    shortcutH: atVillage,
    mobile: mobileUI
  }, null, 2));

  await mobileContext.close();
  await desktop.close();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
