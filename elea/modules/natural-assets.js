const MODEL_BASE = "https://tevy.dev/models";
const MATERIAL_BASE = "https://tevy.dev/materials";

const ASSETS = {
  spruce: [
    MODEL_BASE + "/norway-spruce/v1/lod0.glb",
    MODEL_BASE + "/norway-spruce/v1/lod1.glb",
    MODEL_BASE + "/norway-spruce/v1/lod2.glb"
  ],
  grass: [
    MODEL_BASE + "/grass-clump/v1/lod0.glb",
    MODEL_BASE + "/grass-clump/v1/lod1.glb",
    MODEL_BASE + "/grass-clump/v1/lod2.glb"
  ],
  ridge: MODEL_BASE + "/mountain-ridge/v1/lod2.glb",
  meadow: MATERIAL_BASE + "/meadow-ground/v1/",
  forest: MATERIAL_BASE + "/forest-floor/v1/"
};

function seededRandom(seed = 91731) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function setRepeat(texture, x, y) {
  texture.wrapS = texture.wrapT = 1000; // THREE.RepeatWrapping
  texture.repeat.set(x, y);
  texture.anisotropy = 4;
  return texture;
}

async function loadPbrMaterial(THREE, ktx2, baseUrl, repeatX, repeatY) {
  const [color, normal, orm] = await Promise.all([
    ktx2.loadAsync(baseUrl + "color-1k.ktx2"),
    ktx2.loadAsync(baseUrl + "normal-1k.ktx2"),
    ktx2.loadAsync(baseUrl + "orm-1k.ktx2")
  ]);
  color.colorSpace = THREE.SRGBColorSpace;
  for (const texture of [color, normal, orm]) setRepeat(texture, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({
    map: color,
    normalMap: normal,
    aoMap: orm,
    roughnessMap: orm,
    metalnessMap: orm,
    roughness: 1,
    metalness: 0
  });
}

async function loadModelLevels(loader, urls) {
  const results = [];
  for (const url of urls) {
    const gltf = await loader.loadAsync(url);
    gltf.scene.updateMatrixWorld(true);
    results.push(gltf);
  }
  return results;
}

function makeLod(THREE, levels, distances, x, y, z, scale, rotationY = 0) {
  const lod = new THREE.LOD();
  levels.forEach((gltf, index) => {
    const object = gltf.scene.clone(true);
    object.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    lod.addLevel(object, distances[index] ?? distances[distances.length - 1]);
  });
  lod.position.set(x, y, z);
  lod.rotation.y = rotationY;
  lod.scale.setScalar(scale);
  return lod;
}

function addForestPatch(THREE, root, material, heightAt, centerX, centerZ, width, depth) {
  const nx = 36;
  const nz = 72;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iz = 0; iz <= nz; iz += 1) {
    const v = iz / nz;
    const z = centerZ + (v - 0.5) * depth;
    for (let ix = 0; ix <= nx; ix += 1) {
      const u = ix / nx;
      const x = centerX + (u - 0.5) * width;
      positions.push(x, heightAt(x, z) + 0.035, z);
      uvs.push((x - centerX + width / 2) / 2, (z - centerZ + depth / 2) / 2);
    }
  }
  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const a = iz * (nx + 1) + ix;
      const b = a + 1;
      const c = a + nx + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("uv2", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "Carvahall · forest-floor PBR transition";
  mesh.receiveShadow = true;
  root.add(mesh);
  return { mesh, geometry };
}

function makeGroundSpots(heightAt) {
  const random = seededRandom(46821);
  const spots = [];
  const occupied = [
    [-25, -8, 12], [21, -18, 11], [23, 16, 11], [-36, 43, 12], [34, -49, 12],
    [-13, -40, 15], [-13, 39, 16], [22, 41, 12], [8, 7.5, 5]
  ];
  let attempts = 0;
  while (spots.length < 48 && attempts < 1100) {
    attempts += 1;
    const x = (random() - 0.5) * 230;
    const z = (random() - 0.5) * 286;
    const roadX = 1.5 + 2.2 * Math.sin((z + 95) * 0.09) + 0.8 * Math.sin((z + 95) * 0.24);
    if (Math.abs(x - roadX) < 5.5 || Math.abs(x + 52) < 8) continue;
    if (occupied.some(([ox, oz, radius]) => Math.hypot(x - ox, z - oz) < radius)) continue;
    spots.push({
      x, z, y: heightAt(x, z),
      scale: 0.76 + random() * 0.55,
      yaw: random() * Math.PI * 2
    });
  }
  return spots;
}

export async function addCarvahallNaturalAssets(THREE, root, renderer, heightAt, onProgress = () => {}) {
  const disposables = [];
  const lodObjects = [];
  const modelRoots = [];
  let ktx2 = null;
  let modelLoader = null;
  let meadowMaterial = null;
  let forestMaterial = null;
  let status = { pbr: false, spruce: false, grass: false, ridge: false };

  const isMobile = (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) ||
    (typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches);

  try {
    onProgress("CARREGANDO TEXTURAS PBR 1K", 0.12);
    const [{ KTX2Loader }, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
      import("https://unpkg.com/three@0.160.0/examples/jsm/loaders/KTX2Loader.js"),
      import("https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js"),
      import("https://unpkg.com/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js")
    ]);
    ktx2 = new KTX2Loader()
      .setTranscoderPath("https://unpkg.com/three@0.160.0/examples/jsm/libs/basis/")
      .detectSupport(renderer);
    modelLoader = new GLTFLoader()
      .setKTX2Loader(ktx2)
      .setMeshoptDecoder(MeshoptDecoder);

    try {
      [meadowMaterial, forestMaterial] = await Promise.all([
        loadPbrMaterial(THREE, ktx2, ASSETS.meadow, 280 / 2, 320 / 2),
        loadPbrMaterial(THREE, ktx2, ASSETS.forest, 40 / 2, 320 / 2)
      ]);
      disposables.push(meadowMaterial, forestMaterial);
      status.pbr = true;
      const patchA = addForestPatch(THREE, root, forestMaterial, heightAt, -118, 0, 42, 320);
      const patchB = addForestPatch(THREE, root, forestMaterial, heightAt, 118, 0, 42, 320);
      disposables.push(patchA.geometry, patchB.geometry);
    } catch (error) {
      console.warn("Carvahall: texturas PBR externas não carregaram; mantendo fallback procedural.", error);
    }

    onProgress("CARREGANDO VEGETAÇÃO E ÁRVORES", 0.38);
    const treeLevelIndices = isMobile ? [1, 2] : [0, 1, 2];
    try {
      const treeLevels = await loadModelLevels(modelLoader, treeLevelIndices.map((level) => ASSETS.spruce[level]));
      modelRoots.push(...treeLevels.map((entry) => entry.scene));
      const treeSpots = [
        [-102, -138, 0.88], [-112, -87, 0.96], [-109, -25, 0.82], [-114, 42, 1.02],
        [-103, 103, 0.9], [-78, 145, 0.84], [98, -142, 0.9], [113, -94, 0.98],
        [108, -31, 0.82], [116, 36, 1.04], [102, 104, 0.92], [78, 145, 0.86],
        [-90, -112, 0.72], [90, 117, 0.78]
      ];
      const distances = isMobile ? [0, 56] : [0, 42, 105];
      for (let i = 0; i < treeSpots.length; i += 1) {
        const [x, z, scale] = treeSpots[i];
        const lod = makeLod(THREE, treeLevels, distances, x, heightAt(x, z), z, scale, i * 0.63);
        lod.name = "Norway Spruce · Carvahall edge " + i;
        root.add(lod);
        lodObjects.push(lod);
      }
      status.spruce = true;
    } catch (error) {
      console.warn("Carvahall: Norway Spruce não carregou.", error);
    }

    onProgress("ADICIONANDO CAPIM NATURAL", 0.66);
    try {
      const grassLevelIndices = isMobile ? [1, 2] : [0, 1, 2];
      const grassLevels = await loadModelLevels(modelLoader, grassLevelIndices.map((level) => ASSETS.grass[level]));
      modelRoots.push(...grassLevels.map((entry) => entry.scene));
      const spots = makeGroundSpots(heightAt);
      const distances = isMobile ? [0, 42] : [0, 22, 58];
      for (let i = 0; i < spots.length; i += 1) {
        const spot = spots[i];
        const lod = makeLod(THREE, grassLevels, distances, spot.x, spot.y, spot.z, spot.scale, spot.yaw);
        lod.name = "Wild Grass Clump · field " + i;
        root.add(lod);
        lodObjects.push(lod);
      }
      status.grass = true;
    } catch (error) {
      console.warn("Carvahall: Wild Grass Clump não carregou.", error);
    }

    onProgress("CARREGANDO RELEVO DISTANTE", 0.86);
    try {
      const ridge = await modelLoader.loadAsync(ASSETS.ridge);
      ridge.scene.name = "Forested Mountain Ridge · Palancar horizon";
      ridge.scene.position.set(-340, -3, -620);
      ridge.scene.scale.setScalar(0.18);
      ridge.scene.rotation.y = 0.06;
      ridge.scene.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = false;
          node.receiveShadow = false;
        }
      });
      root.add(ridge.scene);
      modelRoots.push(ridge.scene);
      status.ridge = true;
    } catch (error) {
      console.warn("Carvahall: Forested Mountain Ridge não carregou.", error);
    }

    onProgress("ASSETS AMBIENTAIS PRONTOS", 1);
  } catch (error) {
    console.warn("Carvahall: inicialização dos loaders externos falhou; usando a cena procedural disponível.", error);
  }

  return {
    status,
    meadowMaterial,
    forestMaterial,
    update(camera) {
      if (camera) for (const lod of lodObjects) lod.update(camera);
    },
    dispose() {
      for (const item of disposables) {
        if (item?.isMaterial) {
          const textures = new Set([item.map, item.normalMap, item.aoMap, item.roughnessMap, item.metalnessMap].filter(Boolean));
          for (const texture of textures) texture.dispose?.();
        }
        item.dispose?.();
      }
      const modelTextures = new Set();
      for (const scene of modelRoots) {
        scene.traverse((node) => {
          if (node.isMesh) {
            node.geometry?.dispose?.();
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            for (const mat of mats) {
              if (!mat) continue;
              for (const value of Object.values(mat)) {
                if (value?.isTexture) modelTextures.add(value);
              }
              mat.dispose?.();
            }
          }
        });
      }
      for (const texture of modelTextures) texture.dispose?.();
      if (ktx2) ktx2.dispose();
      root.remove(...lodObjects, ...modelRoots);
    }
  };
}
