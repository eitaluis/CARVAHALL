export function buildCarvahallLandscape(THREE, root, materials) {
  const geometries = [];
  const materialsOwned = [];
  const up = new THREE.Vector3(0, 1, 0);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const addMesh = (name, geometry, material, position = null, scale = null) => {
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    if (position) mesh.position.copy(position);
    if (scale) mesh.scale.copy(scale);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  const heightAt = (x, z) => {
    const edgeX = Math.max(0, Math.abs(x) - 72);
    const edgeZ = Math.max(0, Math.abs(z) - 94);
    const broadRoll = 0.92 * Math.sin(x * 0.034 + Math.sin(z * 0.018))
      * Math.cos(z * 0.027 - x * 0.012);
    const crossRoll = 0.48 * Math.sin(x * 0.092 + 0.7) * Math.cos(z * 0.071 - 0.4);
    const brokenGround = 0.18 * Math.sin(x * 0.21 + z * 0.11) * Math.sin(z * 0.17);
    const longRidge = 1.25 * Math.exp(-Math.pow((z - (17 + x * 0.16)) / 34, 2));
    const shallowHollow = -0.58 * Math.exp(-Math.pow((x + 17) / 25, 2) - Math.pow((z - 27) / 24, 2));
    const riverCut = -1.05 * Math.exp(-Math.pow((x + 52) / 10, 2));
    const outerRise = edgeX * edgeX * 0.00115 + edgeZ * edgeZ * 0.00105;
    return broadRoll + crossRoll + brokenGround + longRidge + shallowHollow + riverCut + outerRise;
  };

  const width = 280, depth = 320, nx = 140, nz = 160;
  const positions = [], uvs = [], indices = [];
  for (let iz = 0; iz <= nz; iz++) {
    const z = (iz / nz - 0.5) * depth;
    for (let ix = 0; ix <= nx; ix++) {
      const x = (ix / nx - 0.5) * width;
      positions.push(x, heightAt(x, z), z);
      // Meadow Ground is authored at 2 m per repeat: UVs represent actual world metres.
      uvs.push((x + width / 2) / 2, (z + depth / 2) / 2);
    }
  }
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * (nx + 1) + ix;
      const b = a + 1;
      const c = a + nx + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const groundGeo = new THREE.BufferGeometry();
  groundGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  groundGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  groundGeo.setAttribute("uv2", new THREE.Float32BufferAttribute(uvs, 2));
  groundGeo.setIndex(indices);
  groundGeo.computeVertexNormals();
  const groundMesh = addMesh("Palancar-valley-ground · rolling heightfield", groundGeo, materials.terrain);

  function ribbon(name, points, ribbonWidth, material, lift = 0.11, longitudinalRepeats = 7) {
    const verts = [], tex = [], faces = [];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const before = points[Math.max(0, i - 1)];
      const after = points[Math.min(points.length - 1, i + 1)];
      const dx = after.x - before.x;
      const dz = after.z - before.z;
      const length = Math.hypot(dx, dz) || 1;
      const nx = -dz / length, nz = dx / length;
      const w = ribbonWidth * (0.82 + 0.18 * Math.sin(i * 0.7));
      const y = heightAt(p.x, p.z) + lift;
      verts.push(p.x + nx * w * 0.5, y, p.z + nz * w * 0.5);
      verts.push(p.x - nx * w * 0.5, y, p.z - nz * w * 0.5);
      tex.push(0, i / (points.length - 1) * longitudinalRepeats, 1, i / (points.length - 1) * longitudinalRepeats);
      if (i < points.length - 1) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        faces.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(tex, 2));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return addMesh(name, geo, material);
  }

  const riverPoints = [];
  for (let i = 0; i <= 65; i++) {
    const z = -104 + i * 3.65;
    const x = -52 - 4.2 * Math.sin(i * 0.095) + 1.7 * Math.sin(i * 0.21);
    riverPoints.push({ x, z });
  }
  ribbon("Anora-river", riverPoints, 9.5, materials.river, 0.13);

  const roadPoints = [];
  for (let i = 0; i <= 54; i++) {
    const z = -95 + i * 3.55;
    const x = 1.5 + 2.2 * Math.sin(i * 0.09) + 0.8 * Math.sin(i * 0.24);
    roadPoints.push({ x, z });
  }
  const roadMesh = ribbon("Rural-road-through-Carvahall", roadPoints, 5.1, materials.dirt, 0.16, 48);

  // Igualda Falls: a narrow distant cascade over a broken slate escarpment.
  const cliffL = addMesh("Igualda-west-cliff", new THREE.DodecahedronGeometry(1, 1), materials.mountain,
    new THREE.Vector3(-55, 8.5, -99), new THREE.Vector3(18, 12, 11));
  cliffL.rotation.set(0.04, 0.17, -0.09);
  const cliffR = addMesh("Igualda-east-cliff", new THREE.DodecahedronGeometry(1, 1), materials.mountain,
    new THREE.Vector3(-37, 9.4, -99), new THREE.Vector3(13, 16, 10));
  cliffR.rotation.set(0.08, -0.2, 0.1);

  const cascadeGeo = new THREE.PlaneGeometry(13, 19, 1, 1);
  const cascadeMat = new THREE.MeshBasicMaterial({ color: 0xc6d8d0, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
  materialsOwned.push(cascadeMat);
  const cascade = addMesh("Igualda-falls-water-sheet", cascadeGeo, cascadeMat,
    new THREE.Vector3(-47.7, 7.4, -91.8));
  cascade.rotation.y = 0.03;
  const poolGeo = new THREE.CircleGeometry(7.5, 32);
  const pool = addMesh("Falls-plunge-pool", poolGeo, materials.riverFoam,
    new THREE.Vector3(-48, 0.28, -82));
  pool.rotation.x = -Math.PI / 2;

  // Long, softened ridgelines around the valley. Their exact position is an art-direction approximation.
  const mountainFallbacks = [];
  const mountainSpecs = [
    [-91, 22, -62, 39, 37, 24], [-106, 23, -5, 34, 42, 31],
    [89, 27, -56, 45, 47, 28], [108, 24, 16, 35, 39, 34],
    [-82, 17, 67, 38, 31, 25], [83, 19, 82, 43, 34, 29],
    [-69, 38, -126, 48, 54, 33], [42, 31, -136, 62, 48, 40]
  ];
  for (let i = 0; i < mountainSpecs.length; i++) {
    const [x, y, z, sx, sy, sz] = mountainSpecs[i];
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const attr = geo.attributes.position;
    for (let j = 0; j < attr.count; j++) {
      const wobble = 0.86 + rand() * 0.27;
      attr.setXYZ(j, attr.getX(j) * wobble, attr.getY(j) * wobble, attr.getZ(j) * wobble);
    }
    geo.computeVertexNormals();
    const material = i >= 6 ? materials.mountainFar : materials.mountain;
    const mountain = addMesh("Palancar-ridge-" + i, geo, material,
      new THREE.Vector3(x, y, z), new THREE.Vector3(sx, sy, sz));
    mountain.rotation.y = rand() * 0.8;
    mountainFallbacks.push(mountain);
  }

  // Small bands of woodland around the settlement edges; leave the houses and central road open.
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 6.2, 7);
  const crownGeo = new THREE.IcosahedronGeometry(1, 1);
  geometries.push(trunkGeo, crownGeo);
  const treePositions = [];
  for (let i = 0; i < 68; i++) {
    const side = i % 2 ? -1 : 1;
    const z = -80 + rand() * 175;
    const x = side * (48 + rand() * 26);
    if (Math.abs(z) < 54 && Math.abs(x) < 65) continue;
    treePositions.push({ x, z, scale: 0.7 + rand() * 0.75 });
  }
  const trunks = new THREE.InstancedMesh(trunkGeo, materials.darkWood, treePositions.length);
  const crowns = new THREE.InstancedMesh(crownGeo, materials.leaf, treePositions.length);
  const dummy = new THREE.Object3D();
  treePositions.forEach((tree, i) => {
    const y = heightAt(tree.x, tree.z);
    dummy.position.set(tree.x, y + 3.0 * tree.scale, tree.z);
    dummy.scale.setScalar(tree.scale);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tree.x, y + 6.0 * tree.scale, tree.z);
    dummy.scale.set(2.8 * tree.scale, 3.7 * tree.scale, 2.8 * tree.scale);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  });
  trunks.castShadow = true; crowns.castShadow = true; crowns.receiveShadow = true;
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  root.add(trunks, crowns);

  // Sparse dry grass on the sandy valley floor, instanced for mobile performance.
  const grassGeo = new THREE.ConeGeometry(0.075, 0.48, 3);
  geometries.push(grassGeo);
  const grassCount = 1150;
  const grass = new THREE.InstancedMesh(grassGeo, materials.grass, grassCount);
  for (let i = 0; i < grassCount; i++) {
    const x = (rand() - 0.5) * 166;
    const z = (rand() - 0.5) * 190;
    const nearRoad = Math.abs(x - (1.5 + 2.0 * Math.sin(z * 0.025))) < 5;
    const nearRiver = Math.abs(x + 54) < 7;
    if (nearRoad || nearRiver || (Math.abs(x) < 37 && Math.abs(z) < 57 && rand() > 0.42)) {
      dummy.position.set(x + 11, -20, z);
    } else {
      dummy.position.set(x, heightAt(x, z) + 0.19, z);
    }
    const scale = 0.45 + rand() * 1.15;
    dummy.scale.set(scale, scale * (0.65 + rand() * 0.7), scale);
    dummy.rotation.set(0, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
  root.add(grass);

  // Scattered river stones and low boulders, avoiding the walking corridor.
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  geometries.push(rockGeo);
  const rocks = new THREE.InstancedMesh(rockGeo, materials.stone, 90);
  for (let i = 0; i < 90; i++) {
    const side = i % 2 ? -1 : 1;
    const x = -54 + side * (6 + rand() * 5);
    const z = -85 + rand() * 180;
    dummy.position.set(x, heightAt(x, z) + 0.28, z);
    dummy.scale.set(0.25 + rand() * 0.75, 0.18 + rand() * 0.45, 0.25 + rand() * 0.65);
    dummy.rotation.set(rand(), rand(), rand());
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.castShadow = true;
  root.add(rocks);

  return {
    heightAt,
    groundMesh,
    setGroundMaterial(material) {
      if (material) groundMesh.material = material;
    },
    setRoadMaterial(material) {
      if (material) roadMesh.material = material;
    },
    disableFallbackVegetation() {
      root.remove(trunks, crowns, grass);
    },
    disableFallbackTrees() {
      root.remove(trunks, crowns);
    },
    disableFallbackGrass() {
      root.remove(grass);
    },
    disableFallbackMountains() {
      for (const mountain of mountainFallbacks) root.remove(mountain);
    },
    update() {},
    dispose() {
      for (const geo of geometries) geo.dispose();
      for (const geo of [groundGeo, cascadeGeo, poolGeo]) geo.dispose();
      for (const material of materialsOwned) material.dispose();
      root.remove(trunks, crowns, grass, rocks);
    }
  };
}
