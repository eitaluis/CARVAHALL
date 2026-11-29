import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = "http://127.0.0.1:4173";
const saveCanvas = async (page, path) => {
  const dataUrl = await page.locator("canvas.webgl").evaluate(canvas => canvas.toDataURL("image/png"));
  const encoded = dataUrl.split(",")[1];
  if (!encoded) throw new Error("O canvas não retornou uma imagem PNG.");
  await writeFile(path, Buffer.from(encoded, "base64"));
};
const server = spawn(
  "python3",
  ["-m", "http.server", "4173", "--bind", "127.0.0.1"],
  { stdio: "ignore" }
);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;

try {
  await mkdir("artifacts", { recursive: true });
  await sleep(900);

  browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-gl=angle",
      "--use-angle=swiftshader"
    ]
  });

  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 1
  });

  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  const response = await page.goto(baseURL + "?qa=1", {
    waitUntil: "domcontentloaded",
    timeout: 60000
  });
  if (!response || !response.ok()) {
    throw new Error("A página local não respondeu corretamente.");
  }

  await page.waitForFunction(() => window.CARVAHALL_READY === true, {
    timeout: 60000
  });
  await page.waitForFunction(
    () => window.CARVAHALL_ERAGON_READY === true || window.CARVAHALL_ERAGON_SOURCE === "error",
    { timeout: 65000 }
  );
  // Dá tempo para o primeiro frame e coleta diagnóstico mesmo se o loop travar.
  await sleep(5000);
  const earlyDiagnostics = await page.evaluate(() => ({
    ready: window.CARVAHALL_READY,
    loadedModules: window.CARVAHALL_LOADED_MODULES || [],
    frames: window.CARVAHALL_RENDERED_FRAMES || 0,
    runtimeErrors: window.CARVAHALL_RUNTIME_ERRORS || [],
    eragonReady: window.CARVAHALL_ERAGON_READY,
    eragonSource: window.CARVAHALL_ERAGON_SOURCE,
    eragonHeight: window.CARVAHALL_ERAGON_HEIGHT,
    eragonInputAge: window.CARVAHALL_ERAGON_INPUT?.params?.ageYears,
    eragonMeshCount: window.CARVAHALL_ERAGON_MESH_COUNT,
    eragonTriangles: window.CARVAHALL_ERAGON_TRIANGLES,
    eragonDetail: window.CARVAHALL_ERAGON_DETAIL,
    cameraMode: window.CARVAHALL_CAMERA_MODE,
    treeColliders: (window.CARVAHALL_TREE_COLLIDERS || []).length,
    canvas: (() => {
      const element = document.querySelector("canvas.webgl");
      return element ? { width: element.width, height: element.height } : null;
    })()
  }));
  if (earlyDiagnostics.eragonReady && earlyDiagnostics.eragonSource === "ara3d") {
    if (earlyDiagnostics.eragonInputAge !== 15) {
      throw new Error("A idade configurada de Eragon não é 15 anos: " + earlyDiagnostics.eragonInputAge);
    }
    if (!(earlyDiagnostics.eragonMeshCount > 0 && earlyDiagnostics.eragonTriangles > 5000)) {
      throw new Error("O modelo Ara 3D não possui malha humana suficiente: " + JSON.stringify({
        meshes: earlyDiagnostics.eragonMeshCount,
        triangles: earlyDiagnostics.eragonTriangles
      }));
    }
    if (!(earlyDiagnostics.eragonHeight > 1.1 && earlyDiagnostics.eragonHeight < 2.5)) {
      throw new Error("Altura do personagem fora do intervalo esperado: " + earlyDiagnostics.eragonHeight);
    }
  } else if (earlyDiagnostics.eragonSource !== "error") {
    throw new Error("O carregamento de Eragon permaneceu sem estado final: " + JSON.stringify(earlyDiagnostics));
  }
  if (earlyDiagnostics.cameraMode !== "third-person") {
    throw new Error("A câmera não iniciou em terceira pessoa.");
  }
  if (earlyDiagnostics.treeColliders < 1) {
    throw new Error("Os dados de colisão da floresta não foram gerados.");
  }
  if (earlyDiagnostics.frames < 3) {
    throw new Error("A cena não iniciou o loop de renderização: " + JSON.stringify({
      ...earlyDiagnostics,
      pageErrors,
      consoleErrors
    }));
  }

  const initial = await page.evaluate(() => ({
    ready: window.CARVAHALL_READY,
    loadedModules: window.CARVAHALL_LOADED_MODULES || [],
    frames: window.CARVAHALL_RENDERED_FRAMES || 0,
    stats: window.CARVAHALL_RENDER_STATS || null,
    runtimeErrors: window.CARVAHALL_RUNTIME_ERRORS || [],
    marketVisible: window.CARVAHALL_MARKET_VISIBLE,
    canvas: (() => {
      const element = document.querySelector("canvas.webgl");
      return element ? { width: element.width, height: element.height } : null;
    })()
  }));

  if (initial.loadedModules.length !== 9) {
    throw new Error("Nem todos os nove módulos foram carregados: " + initial.loadedModules.length);
  }
  if (!initial.canvas || initial.canvas.width < 100 || initial.canvas.height < 100) {
    throw new Error("Canvas WebGL ausente ou sem dimensões válidas.");
  }
  if (!initial.stats || initial.stats.drawCalls < 1 || initial.stats.triangles < 1) {
    throw new Error("O loop executou, mas não há geometria 3D reportada no frame.");
  }
  if (initial.runtimeErrors.length || pageErrors.length) {
    throw new Error("Erros de execução: " + JSON.stringify({
      runtimeErrors: initial.runtimeErrors,
      pageErrors
    }));
  }

  if (earlyDiagnostics.eragonReady) {
    await page.keyboard.press("v");
    await page.waitForFunction(() => window.CARVAHALL_CAMERA_MODE === "first-person", { timeout: 5000 });
    await page.keyboard.press("v");
    await page.waitForFunction(() => window.CARVAHALL_CAMERA_MODE === "third-person", { timeout: 5000 });
  } else {
    await page.locator("#start").click();
    await page.waitForFunction(() => window.CARVAHALL_CAMERA_MODE === "first-person", { timeout: 5000 });
    await page.waitForFunction(() => document.querySelector("#start").style.display === "none", { timeout: 5000 });
  }

  // Captura da cena-base, sem o cartão inicial.
  await page.locator("#start").evaluate(element => {
    element.style.display = "none";
  });
  await sleep(1200);
  await saveCanvas(page, "artifacts/carvahall-evening.png");
  await saveCanvas(page, "artifacts/carvahall-eragon-third-person.png");

  // Capturas internas: os quatro estabelecimentos precisam ter teto, paredes,
  // chão e mobiliário legível a partir da posição de exploração.
  const interiors = [
    ["Taverna (nome não indicado)", "carvahall-interior-tavern.png"],
    ["Açougue de Sloan", "carvahall-interior-butcher.png"],
    ["Forja de Horst", "carvahall-interior-forge.png"],
    ["Tanoaria de Gedric", "carvahall-interior-tannery.png"]
  ];
  for (const [buildingName, fileName] of interiors) {
    await page.evaluate(name => {
      const building = BUILDINGS.find(item => item.name === name);
      if (!building) throw new Error("Construção não encontrada para captura: " + name);
      placePlayer(building.x, building.z, building.rot, 0);
    }, buildingName);
    await sleep(700);
    await saveCanvas(page, "artifacts/" + fileName);
  }

  // Captura frontal da catarata a partir do vale, olhando para a escarpa.
  await page.evaluate(() => placePlayer(-96, -505, .36, .20));
  await sleep(900);
  await saveCanvas(page, "artifacts/carvahall-waterfall.png");

  // Ativa a feira e avança os pontos até a área do acampamento.
  await page.keyboard.press("t");
  await page.waitForFunction(() => window.CARVAHALL_MARKET_VISIBLE === true, {
    timeout: 5000
  });
  for (let i = 0; i < 4; i++) await page.keyboard.press("m");
  await sleep(1600);
  await saveCanvas(page, "artifacts/carvahall-winter-market.png");

  const finalState = await page.evaluate(() => ({
    marketVisible: window.CARVAHALL_MARKET_VISIBLE,
    eragonSource: window.CARVAHALL_ERAGON_SOURCE,
    eragonHeight: window.CARVAHALL_ERAGON_HEIGHT,
    eragonInputAge: window.CARVAHALL_ERAGON_INPUT?.params?.ageYears,
    eragonMeshCount: window.CARVAHALL_ERAGON_MESH_COUNT,
    eragonTriangles: window.CARVAHALL_ERAGON_TRIANGLES,
    eragonDetail: window.CARVAHALL_ERAGON_DETAIL,
    cameraMode: window.CARVAHALL_CAMERA_MODE,
    treeColliders: (window.CARVAHALL_TREE_COLLIDERS || []).length,
    frames: window.CARVAHALL_RENDERED_FRAMES,
    stats: window.CARVAHALL_RENDER_STATS
  }));

  if (pageErrors.length) {
    throw new Error("Erros de página: " + JSON.stringify(pageErrors));
  }

  console.log(JSON.stringify({
    result: "PASS",
    initial,
    finalState,
    consoleErrors
  }, null, 2));
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
