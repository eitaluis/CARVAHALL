import {riverX,riverHalfWidth,roadX,heightAt as regionalHeight,slopeAt} from "./topography.js";
import {createRuralField} from "./rural-layout.js";
import { applyDryMeadowPalette, applyDryGrassLevels } from "./autumn.js";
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
  meadowGrass: [
    MODEL_BASE + "/meadow-grass-patch/v1/lod0.glb",
    MODEL_BASE + "/meadow-grass-patch/v1/lod1.glb",
    MODEL_BASE + "/meadow-grass-patch/v1/lod2.glb"
  ],
  meadow: MATERIAL_BASE + "/meadow-ground/v1/",
  forest: MATERIAL_BASE + "/forest-floor/v1/",
  road: MATERIAL_BASE + "/dirt-road/v1/",
};

function seededRandom(seed = 91731) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function setRepeat(texture, THREE, x, y, maxAnisotropy = 4) {
  // UVs are already expressed in real-world tile units; material repeat stays at 1.
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(x, y);
  texture.anisotropy = Math.max(1, maxAnisotropy);
  // Wrapping is a GPU sampler state. Without needsUpdate the texture can remain clamped.
  texture.needsUpdate = true;
  return texture;
}

async function loadPbrMaterial(THREE, ktx2, baseUrl, repeatX, repeatY, resolution, maxAnisotropy) {
  const [color, normal, orm] = await Promise.all([
    ktx2.loadAsync(baseUrl + "color-" + resolution + ".ktx2"),
    ktx2.loadAsync(baseUrl + "normal-" + resolution + ".ktx2"),
    ktx2.loadAsync(baseUrl + "orm-" + resolution + ".ktx2")
  ]);
  color.colorSpace = THREE.SRGBColorSpace;
  for (const texture of [color, normal, orm]) setRepeat(texture, THREE, repeatX, repeatY, maxAnisotropy);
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
      // Meadow/forest materials are 2 m tiles; geometry UVs already carry world scale.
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

function makeGroundSpots(heightAt, count = 92, seed = 46821) {
  const random = seededRandom(seed);
  const spots = [];
  const occupied = [
    [-25, -8, 12], [21, -18, 11], [23, 16, 11], [-36, 43, 12], [34, -49, 12],
    [-13, -40, 15], [-13, 39, 16], [22, 41, 12], [8, 7.5, 5]
  ];
  let attempts = 0;
  while (spots.length < count && attempts < count * 18) {
    attempts += 1;
    const x = (random() - 0.5) * 230;
    const z = (random() - 0.5) * 286;
    if (Math.abs(x - roadX(z)) < 5.5 || Math.abs(x-riverX(z)) < riverHalfWidth(z)+2) continue;
    if (occupied.some(([ox, oz, radius]) => Math.hypot(x - ox, z - oz) < radius)) continue;
    spots.push({
      x, z, y: heightAt(x, z) + 0.015,
      scale: 0.76 + random() * 0.55,
      yaw: random() * Math.PI * 2
    });
  }
  return spots;
}

function makeMeadowSpots(heightAt, count = 900) {
  const random = seededRandom(20261130);
  const spots = [];
  const occupied = [
    [-25, -8, 10], [21, -18, 9], [23, 16, 9], [-36, 43, 10], [34, -49, 10],
    [-13, -40, 12], [-13, 39, 13], [22, 41, 10], [8, 7.5, 5]
  ];
  let attempts = 0;
  while (spots.length < count && attempts < count * 24) {
    attempts += 1;
    const x = (random() - 0.5) * 244;
    const z = (random() - 0.5) * 296;
    if (Math.abs(x - roadX(z)) < 4.1 || Math.abs(x-riverX(z)) < riverHalfWidth(z)+2) continue;
    if (occupied.some(([ox, oz, radius]) => Math.hypot(x - ox, z - oz) < radius)) continue;
    // Leave small paths and clear working space around buildings; grass density stays continuous outside the village.
    if (Math.abs(x) < 37 && Math.abs(z) < 58 && random() > 0.28) continue;
    spots.push({
      x, z, y: heightAt(x, z) + 0.01,
      scale: 0.82 + random() * 0.34,
      yaw: random() * Math.PI * 2
    });
  }
  return spots;
}

function makeInstancedLodField(THREE, root, gltfLevels, spots, distances = [24, 64], maxDistance = Infinity) {
  const batches = [];
  const allMeshes = [];
  for (const gltf of gltfLevels) {
    gltf.scene.updateMatrixWorld(true);
    const parts = [];
    gltf.scene.traverse((node) => {
      if (!node.isMesh) return;
      const mesh = new THREE.InstancedMesh(node.geometry, node.material, spots.length);
      mesh.name = "Carvahall meadow grass · instanced LOD";
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.frustumCulled = true;
      root.add(mesh);
      allMeshes.push(mesh);
      parts.push({ mesh, sourceMatrix: node.matrixWorld.clone() });
    });
    batches.push(parts);
  }

  const dummy = new THREE.Object3D();
  const cameraPosition = new THREE.Vector3();
  let elapsed = 1;
  const update = (camera, dt = 0) => {
    elapsed += Math.max(0, Number(dt) || 0);
    if (!camera || elapsed < 0.22) return;
    elapsed = 0;
    camera.getWorldPosition(cameraPosition);
    root.worldToLocal(cameraPosition);

    const groups = gltfLevels.map(() => []);
    for (const spot of spots) {
      const dx = spot.x - cameraPosition.x;
      const dy = spot.y - cameraPosition.y;
      const dz = spot.z - cameraPosition.z;
      const distance = Math.hypot(dx, dy, dz);
      if(distance>maxDistance)continue;
      let level;
      if (gltfLevels.length === 3) level = distance < distances[0] ? 0 : distance < distances[1] ? 1 : 2;
      else level = gltfLevels.length===1?0:distance < distances[1] ? 0 : 1;
      groups[level].push(spot);
    }

    batches.forEach((parts, level) => {
      for (const part of parts) {
        const mesh = part.mesh;
        const list = groups[level];
        mesh.count = list.length;
        for (let i = 0; i < list.length; i += 1) {
          const spot = list[i];
          dummy.position.set(spot.x, spot.y, spot.z);
          dummy.rotation.set(0, spot.yaw, 0);
          dummy.scale.setScalar(spot.scale);
          dummy.updateMatrix();
          const instanceMatrix = dummy.matrix.clone().multiply(part.sourceMatrix);
          mesh.setMatrixAt(i, instanceMatrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    });
  };
  return { update, meshes: allMeshes };
}

export async function addCarvahallNaturalAssets(THREE, root, renderer, heightAt, onProgress = () => {}, worldScene = root.parent) {
  const disposables = [];
  const lodObjects = [];
  const modelRoots = [];
  const modelInstances = [];
  const fieldInstances = [];
  let ktx2 = null;
  let meadowMaterial = null;
  let forestMaterial = null;
  let roadMaterial = null;
  let meadowField = null;
  let forestField = null;
  let ruralTrees=null,ruralGrass=null;
  const status = {
    meadowGround: false, forestFloor: false, roadPbr: false, sky: false,
    spruce: false, grass: false, meadowGrass: false, ridge: false
  };

  const isMobile = (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) ||
    (typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches);
  const resolution = isMobile ? "1k" : "2k";
  const maxAnisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 4);

  try {
    onProgress("CARREGANDO MATERIAIS PBR", 0.16);
    const [{ KTX2Loader }, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
      import("https://unpkg.com/three@0.160.0/examples/jsm/loaders/KTX2Loader.js"),
      import("https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js"),
      import("https://unpkg.com/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js")
    ]);
    ktx2 = new KTX2Loader()
      .setTranscoderPath("https://unpkg.com/three@0.160.0/examples/jsm/libs/basis/")
      .detectSupport(renderer);
    const loader = new GLTFLoader()
      .setKTX2Loader(ktx2)
      .setMeshoptDecoder(MeshoptDecoder);

    const [meadowResult, forestResult, roadResult] = await Promise.allSettled([
      loadPbrMaterial(THREE, ktx2, ASSETS.meadow, 1, 1, resolution, maxAnisotropy),
      loadPbrMaterial(THREE, ktx2, ASSETS.forest, 1, 1, resolution, maxAnisotropy),
      loadPbrMaterial(THREE, ktx2, ASSETS.road, 1, 1, resolution, maxAnisotropy)
    ]);

    if (meadowResult.status === "fulfilled") {
      meadowMaterial = meadowResult.value;
      applyDryMeadowPalette(meadowMaterial);
      disposables.push(meadowMaterial);
      status.meadowGround = true;
    } else console.warn("Carvahall: Meadow Ground PBR falhou.", meadowResult.reason);

    if (forestResult.status === "fulfilled") {
      forestMaterial = forestResult.value;
      disposables.push(forestMaterial);
      status.forestFloor = true;
    } else console.warn("Carvahall: Spruce Forest Floor PBR falhou.", forestResult.reason);

    if (roadResult.status === "fulfilled") {
      roadMaterial = roadResult.value;
      disposables.push(roadMaterial);
      status.roadPbr = true;
    } else console.warn("Carvahall: Forest Gravel Road PBR falhou.", roadResult.reason);

    onProgress("CARREGANDO ÁRVORES E VEGETAÇÃO", 0.38);
    const treeLevelIndices = isMobile ? [1, 2] : [0, 1, 2];
    try {
      const treeLevels = await loadModelLevels(loader, treeLevelIndices.map((level) => ASSETS.spruce[level]));
      modelRoots.push(...treeLevels.map((entry) => entry.scene));
      const random=seededRandom(481131),spots=[];
      for(let i=0;i<1800;i++){const side=i%2?-1:1,x=side*(82+random()*Math.pow(random(),.55)*650),z=-610+random()*1360,h=regionalHeight(x,z);if(Math.abs(x-riverX(z))<riverHalfWidth(z)+6||h>450||slopeAt(x,z)>1.2)continue;const cluster=Math.sin(x*.027+Math.sin(z*.014)*2)+Math.cos(z*.026-x*.012);if(cluster<-.24&&random()>.13)continue;spots.push({x,z,y:h,scale:.55+random()*.72,yaw:random()*Math.PI*2});}
      forestField=makeInstancedLodField(THREE,root,treeLevels,spots,isMobile?[0,80]:[44,105]);
      fieldInstances.push(...forestField.meshes);status.forestInstances=spots.length;
      ruralTrees=createRuralField(THREE,root,treeLevels,'tree',makeInstancedLodField);
      status.spruce = true;
    } catch (error) {
      console.warn("Carvahall: Norway Spruce não carregou.", error);
    }

    onProgress("FORMANDO CAMPOS DE CAPIM", 0.56);
    try {
      const grassLevelIndices = isMobile ? [1, 2] : [0, 1, 2];
      const grassLevels = await loadModelLevels(loader, grassLevelIndices.map((level) => ASSETS.meadowGrass[level]));
      applyDryGrassLevels(grassLevels);
      modelRoots.push(...grassLevels.map((entry) => entry.scene));
      meadowField = makeInstancedLodField(
        THREE, root, grassLevels, makeMeadowSpots(heightAt, 900),
        isMobile ? [0, 44] : [23, 62]
      );
      fieldInstances.push(...meadowField.meshes);
      ruralGrass=createRuralField(THREE,root,grassLevels,'grass',makeInstancedLodField);
      status.meadowGrass = true;
    } catch (error) {
      console.warn("Carvahall: Meadow Grass Patch não carregou.", error);
    }

    onProgress("DETALHANDO CAPIM E VEGETAÇÃO BAIXA", 0.68);
    try {
      const grassLevelIndices = isMobile ? [1, 2] : [0, 1, 2];
      const grassLevels = await loadModelLevels(loader, grassLevelIndices.map((level) => ASSETS.grass[level]));
      applyDryGrassLevels(grassLevels);
      modelRoots.push(...grassLevels.map((entry) => entry.scene));
      const spots = makeGroundSpots(heightAt, 92);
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

    status.ridge = "continuous-procedural-terrain-v2";
    onProgress("AMBIENTE E HORIZONTE PRONTOS", 1);
  } catch (error) {
    console.warn("Carvahall: inicialização de loaders externos falhou; confira status dos assets.", error);
  }

  const previousStatus = { ...status };
  console.info("ELEA Carvahall environment asset status:", previousStatus);

  return {
    status,
    meadowMaterial,
    forestMaterial,
    roadMaterial,
    update(camera, dt = 0) {
      if (camera) {
        for (const lod of lodObjects) lod.update(camera);
        meadowField?.update(camera, dt);
        forestField?.update(camera, dt);
        ruralTrees?.update(camera,dt);ruralGrass?.update(camera,dt);
        status.ruralVegetation={trees:ruralTrees?.snapshot(),grass:ruralGrass?.snapshot()};
      }
    },
    dispose() {
      ruralTrees?.dispose();ruralGrass?.dispose();
      for(const mesh of fieldInstances)mesh.dispose?.();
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
      root.remove(...lodObjects, ...modelInstances, ...fieldInstances);
    }
  };
}
