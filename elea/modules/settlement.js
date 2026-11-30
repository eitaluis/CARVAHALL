// Temporary greybox only. No final art, imported asset, or legacy source.
export function buildCarvahallBlockout(THREE, root, notify) {
  const geometries = [];
  const materials = [];
  const colliders = [];
  const interactables = [];
  const animated = [];
  const pointsOfInterest = [];

  const mat = (color, roughness = 1) => {
    const value = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
    materials.push(value);
    return value;
  };

  const groundMat = mat(0x777d79);
  const roadMat = mat(0x686e6b);
  const riverMat = mat(0x647b83);
  const wallMat = mat(0x999d98);
  const roofMat = mat(0x777d79);
  const floorMat = mat(0xaaa99f);
  const propMat = mat(0x686f6b);
  const metalMat = mat(0x555c5c);
  const accentMat = mat(0x8b8171);

  function addBox(name, x, y, z, sx, sy, sz, material, collidable = false) {
    const geometry = new THREE.BoxGeometry(sx, sy, sz);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    if (collidable) {
      colliders.push({
        id: name,
        minX: x - sx / 2,
        maxX: x + sx / 2,
        minZ: z - sz / 2,
        maxZ: z + sz / 2,
        active: true
      });
    }
    return mesh;
  }

  function addCylinder(name, x, y, z, radiusTop, radiusBottom, height, material, segments = 12) {
    const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  function addPoint(id, name, category, x, z) {
    pointsOfInterest.push({ id, name, category, position: [x, 0, z] });
  }

  function addDoor(id, label, cx, cz, depth, doorWidth) {
    const hingeX = cx - doorWidth / 2;
    const doorZ = cz + depth / 2 - 0.13;
    const pivot = new THREE.Group();
    pivot.name = id + "-door-hinge";
    pivot.position.set(hingeX, 0, doorZ);
    root.add(pivot);

    const panel = addBox(id + "-door-panel", 0, 0, 0, doorWidth, 2.05, 0.12, roofMat, false);
    root.remove(panel);
    pivot.add(panel);
    panel.position.set(doorWidth / 2, 1.025, 0);

    const doorCollider = {
      id: id + "-door-collider",
      minX: cx - doorWidth / 2,
      maxX: cx + doorWidth / 2,
      minZ: doorZ - 0.12,
      maxZ: doorZ + 0.12,
      active: true
    };
    colliders.push(doorCollider);

    const action = {
      id: id + "-open",
      action: "door.open",
      label: "Abrir porta",
      shortLabel: "ABRIR",
      prompt: "Abrir porta · E",
      position: new THREE.Vector3(cx, 0, doorZ + 0.8),
      maxDistance: 2.45,
      enabled: true,
      // A porta é deliberadamente unilateral neste protótipo: só abre e permanece aberta.
      setOpen(open) {
        if (!open || pivot.userData.opening || pivot.rotation.y >= Math.PI * 0.46) return false;
        action.enabled = false;
        pivot.userData.opening = true;
        pivot.userData.collider = doorCollider;
        return true;
      }
    };

    animated.push({
      update(dt) {
        if (!pivot.userData.opening) return;
        pivot.rotation.y = Math.min(Math.PI * 0.47, pivot.rotation.y + dt * 2.4);
        if (pivot.rotation.y > 0.28) doorCollider.active = false;
        if (pivot.rotation.y >= Math.PI * 0.47) pivot.userData.opening = false;
      }
    });
    interactables.push(action);
    return action;
  }

  function addShell({ id, label, x, z, width, depth, doorWidth = 1.15, partitions = false }) {
    const h = 2.55;
    const t = 0.24;
    addBox(id + "-floor", x, 0.04, z, width, 0.08, depth, floorMat, false);

    const wall = (suffix, lx, lz, sx, sz) =>
      addBox(id + "-" + suffix, x + lx, h / 2, z + lz, sx, h, sz, wallMat, true);

    wall("back-wall", 0, -depth / 2, width, t);
    wall("left-wall", -width / 2, 0, t, depth);
    wall("right-wall", width / 2, 0, t, depth);
    const sideWidth = (width - doorWidth) / 2;
    wall("front-left", -doorWidth / 2 - sideWidth / 2, depth / 2, sideWidth, t);
    wall("front-right", doorWidth / 2 + sideWidth / 2, depth / 2, sideWidth, t);
    addBox(id + "-front-lintel", x, 2.42, z + depth / 2, doorWidth, 0.26, t, wallMat, false);

    // Roof silhouette is omitted in the blockout so interiors and camera sightlines remain inspectable.
    // This is not a final roof decision.
    if (partitions) {
      const dividerZ = z - 0.45;
      addBox(id + "-inner-divider-left", x - width * 0.28, 1.0, dividerZ, width * 0.38, 2.0, 0.18, wallMat, true);
      addBox(id + "-inner-divider-right", x + width * 0.30, 1.0, dividerZ, width * 0.27, 2.0, 0.18, wallMat, true);
    }

    const door = addDoor(id, label, x, z, depth, doorWidth);
    addPoint(id, label, "building", x, z + depth / 2 + 2);
    return { id, x, z, width, depth, door };
  }

  function addChair(id, x, z, yaw = 0) {
    addBox(id + "-seat", x, 0.48, z, 0.76, 0.14, 0.72, propMat, false);
    addBox(id + "-back", x, 0.88, z - 0.27, 0.76, 0.72, 0.12, propMat, false);
    for (const dx of [-0.28, 0.28]) {
      for (const dz of [-0.25, 0.25]) {
        addBox(id + "-leg", x + dx, 0.23, z + dz, 0.10, 0.46, 0.10, propMat, false);
      }
    }
    const anchor = new THREE.Object3D();
    anchor.name = id + "-sit-anchor";
    anchor.position.set(x, 0, z + 0.74);
    anchor.rotation.y = yaw;
    root.add(anchor);
    interactables.push({
      id: id + "-sit",
      action: "sit",
      label: "Sentar",
      shortLabel: "SENTAR",
      prompt: "Sentar · E",
      position: anchor.position,
      anchor,
      maxDistance: 1.9
    });
    return anchor;
  }

  function addBed(id, x, z, yaw = Math.PI / 2) {
    addBox(id + "-bed-frame", x, 0.25, z, 1.55, 0.42, 2.25, propMat, false);
    addBox(id + "-mattress", x, 0.49, z, 1.48, 0.22, 2.16, floorMat, false);
    addBox(id + "-pillow", x, 0.65, z - 0.82, 0.78, 0.16, 0.48, accentMat, false);
    const anchor = new THREE.Object3D();
    anchor.name = id + "-lie-anchor";
    anchor.position.set(x, 0, z);
    anchor.rotation.y = yaw;
    root.add(anchor);
    interactables.push({
      id: id + "-lie",
      action: "lie-down",
      label: "Deitar",
      shortLabel: "DEITAR",
      prompt: "Deitar na cama · E",
      position: anchor.position,
      anchor,
      maxDistance: 1.9
    });
    return anchor;
  }

  function addTable(id, x, z, sx = 1.45, sz = 0.95) {
    addBox(id + "-top", x, 0.78, z, sx, 0.14, sz, propMat, false);
    for (const dx of [-sx * 0.38, sx * 0.38]) {
      for (const dz of [-sz * 0.35, sz * 0.35]) {
        addBox(id + "-leg", x + dx, 0.39, z + dz, 0.12, 0.78, 0.12, propMat, false);
      }
    }
  }

  // Temporary geographic blockout: broad neutral ground, Anora corridor to the west and a test road.
  addBox("terrain-test-ground", 0, -0.12, 0, 150, 0.20, 125, groundMat, false);
  addBox("anora-river-test-strip", -54, -0.015, 0, 11, 0.06, 120, riverMat, false);
  addBox("village-road-test-strip", 0, 0.005, 0, 6.5, 0.025, 105, roadMat, false);

  // Three generic residences. Their interiors are inferred gameplay spaces, not described floor plans.
  const homeA = addShell({ id: "home-west", label: "Casa de morador — interior de teste A", x: -22, z: -8, width: 8.2, depth: 7.2, partitions: true });
  addTable("home-west-table", -23.6, -6.0);
  addChair("home-west-chair", -21.7, -6.0);
  addBed("home-west-bed", -20.2, -9.8, Math.PI / 2);
  addBox("home-west-stove", -24.9, 0.56, -10.1, 0.95, 1.1, 0.85, metalMat, false);
  addCylinder("home-west-stove-pipe", -24.9, 1.55, -10.1, 0.13, 0.16, 0.95, metalMat, 8);
  addBox("home-west-shelf", -24.9, 1.3, -7.5, 1.1, 0.12, 0.28, propMat, false);
  interactables.push({
    id: "home-west-stove-inspect",
    action: "inspect",
    label: "Examinar fogão",
    shortLabel: "FOGÃO",
    prompt: "Examinar fogão a lenha · E",
    position: new THREE.Vector3(-24.0, 0, -10.1),
    maxDistance: 1.7,
    onInteract() {
      notify("Fogão a lenha e utensílios de cozinha — referência doméstica rural; composição interna ainda é interpretativa.");
      return true;
    }
  });
  interactables.push({
    id: "home-west-shelf-inspect",
    action: "inspect",
    label: "Examinar prateleira",
    shortLabel: "PRATELEIRA",
    prompt: "Examinar prateleira · E",
    position: new THREE.Vector3(-24.1, 0, -7.5),
    maxDistance: 1.6,
    onInteract() {
      notify("Prateleira e objetos domésticos simples — elementos provisórios do interior.");
      return true;
    }
  });
  addPoint("home-west-inside", "Interior da casa de teste A", "interior", -22, -8);

  const homeB = addShell({ id: "home-east", label: "Casa de morador — interior de teste B", x: 18, z: -18, width: 7.2, depth: 6.3 });
  addTable("home-east-table", 16.4, -16.4, 1.2, 0.85);
  addChair("home-east-chair", 18.3, -16.6);
  addBed("home-east-bed", 19.3, -19.8);
  addPoint("home-east-inside", "Interior da casa de teste B", "interior", 18, -18);

  const homeC = addShell({ id: "home-south", label: "Casa de morador — interior de teste C", x: 20, z: 11, width: 7.4, depth: 6.4 });
  addTable("home-south-table", 18.5, 12.5, 1.2, 0.8);
  addChair("home-south-chair", 20.4, 12.4);
  addBed("home-south-bed", 21.1, 9.1);
  addPoint("home-south-inside", "Interior da casa de teste C", "interior", 20, 11);

  // Horst's forge — the documented tools and work zones are represented only as graybox volumes.
  const forge = addShell({ id: "horst-forge", label: "Forja de Horst", x: 1, z: -34, width: 10, depth: 8, doorWidth: 1.5 });
  addBox("forge-hearth-block", 1, 0.65, -36.4, 1.8, 1.3, 0.95, metalMat, false);
  addBox("forge-anvil-base", 2.0, 0.48, -33.2, 0.65, 0.95, 0.65, propMat, false);
  addBox("forge-anvil-top", 2.0, 1.02, -33.2, 1.0, 0.22, 0.52, metalMat, false);
  addCylinder("forge-quench-barrel", -1.1, 0.48, -33.2, 0.45, 0.48, 0.92, accentMat, 12);
  addBox("forge-work-table", -1.7, 0.68, -36.2, 1.9, 0.18, 0.8, propMat, false);

  const bellows = new THREE.Group();
  bellows.name = "forge-bellows-mechanism-proxy";
  bellows.position.set(-2.6, 0.78, -34.3);
  root.add(bellows);
  const bellowsBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.48, 0.65), accentMat);
  geometries.push(bellowsBody.geometry);
  bellows.add(bellowsBody);
  const bellowsHandle = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.95, 0.13), metalMat);
  geometries.push(bellowsHandle.geometry);
  bellowsHandle.position.set(0, 0.68, 0.35);
  bellows.add(bellowsHandle);
  let bellowsTimer = 0;
  interactables.push({
    id: "horst-forge-pump",
    action: "use",
    label: "Bombear fole",
    shortLabel: "FOLE",
    prompt: "Bombear fole · E",
    position: new THREE.Vector3(-2.6, 0, -33.2),
    maxDistance: 2.3,
    onInteract() {
      bellowsTimer = 2.0;
      notify("O fole sopra o ar no braseiro. Interação demonstrativa; efeito final pendente.");
      return true;
    }
  });
  interactables.push({
    id: "horst-anvil-inspect",
    action: "inspect",
    label: "Examinar bigorna",
    shortLabel: "BIGORNA",
    prompt: "Examinar bigorna · E",
    position: new THREE.Vector3(2.0, 0, -32.2),
    maxDistance: 1.8,
    onInteract() {
      notify("Bigorna, ferramentas e recipiente de salmoura — detalhes descritos em Eragon.");
      return true;
    }
  });
  addPoint("horst-forge", "Forja de Horst", "workshop", forge.x, forge.z);

  // Seven Sheaves — low bar, oak-table proxies and seats.
  const tavern = addShell({ id: "seven-sheaves", label: "Seven Sheaves — taverna de Morn", x: -7, z: 31, width: 11, depth: 9, doorWidth: 1.35 });
  addBox("tavern-bar-counter", -9.4, 0.62, 28.3, 4.3, 1.24, 0.8, propMat, false);
  addBox("tavern-bar-top", -9.4, 1.28, 28.3, 4.5, 0.12, 0.95, accentMat, false);
  addTable("tavern-table-1", -5.0, 28.0, 1.65, 1.05);
  addTable("tavern-table-2", -5.2, 33.3, 1.55, 1.0);
  addChair("tavern-chair-1", -5.0, 29.05, Math.PI);
  addChair("tavern-chair-2", -6.1, 33.3, Math.PI / 2);
  addChair("tavern-chair-3", -4.3, 33.3, -Math.PI / 2);
  interactables.push({
    id: "seven-sheaves-bar",
    action: "inspect",
    label: "Examinar balcão",
    shortLabel: "BALCÃO",
    prompt: "Examinar balcão · E",
    position: new THREE.Vector3(-9.4, 0, 27.0),
    maxDistance: 2.0,
    onInteract() {
      notify("O balcão comprido e baixo e as mesas de carvalho pertencem à descrição da Seven Sheaves.");
      return true;
    }
  });
  addPoint("seven-sheaves", "Seven Sheaves", "tavern", tavern.x, tavern.z);

  // Sloan's butcher shop — two zones are suggested; the back room is still only an open blockout.
  const butcher = addShell({ id: "sloan-butchery", label: "Açougue de Sloan", x: 21, z: 32, width: 7.4, depth: 7.0 });
  addBox("butcher-counter", 21, 0.72, 29.8, 3.5, 1.35, 0.75, propMat, false);
  addBox("butcher-worktable", 22.5, 0.65, 34.0, 1.4, 0.18, 0.85, accentMat, false);
  interactables.push({
    id: "sloan-counter-inspect",
    action: "inspect",
    label: "Examinar balcão",
    shortLabel: "BALCÃO",
    prompt: "Examinar balcão · E",
    position: new THREE.Vector3(21, 0, 28.3),
    maxDistance: 2.0,
    onInteract() {
      notify("Açougue de Sloan: o livro descreve o corte e o embrulho da carne em uma área dos fundos.");
      return true;
    }
  });
  addPoint("sloan-butchery", "Açougue de Sloan", "shop", butcher.x, butcher.z);

  // Fisk's well — the hand crank and bucket are the locally animated interaction.
  const wellX = 0;
  const wellZ = 9;
  addCylinder("fisk-well-stone-rim", wellX, 0.40, wellZ, 1.08, 1.18, 0.80, wallMat, 16);
  addCylinder("fisk-well-dark-opening", wellX, 0.83, wellZ, 0.72, 0.76, 0.08, metalMat, 16);
  addBox("fisk-well-post-left", -0.95, 1.45, wellZ, 0.18, 2.9, 0.18, propMat, false);
  addBox("fisk-well-post-right", 0.95, 1.45, wellZ, 0.18, 2.9, 0.18, propMat, false);
  addBox("fisk-well-crossbeam", 0, 2.65, wellZ, 2.05, 0.18, 0.22, propMat, false);
  const crank = new THREE.Group();
  crank.position.set(1.15, 1.95, wellZ);
  root.add(crank);
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.10, 0.10), metalMat);
  geometries.push(crankArm.geometry);
  crank.add(crankArm);
  const bucket = addBox("fisk-well-bucket", 0, 0.15, wellZ, 0.42, 0.42, 0.42, accentMat, false);
  let wellTime = 0;
  let wellAnimating = false;
  interactables.push({
    id: "fisk-well-draw-water",
    action: "use",
    label: "Puxar água",
    shortLabel: "ÁGUA",
    prompt: "Girar manivela · E",
    position: new THREE.Vector3(1.9, 0, wellZ + 0.5),
    maxDistance: 2.15,
    onInteract() {
      if (!wellAnimating) {
        wellAnimating = true;
        wellTime = 0;
        notify("Você gira a manivela e puxa o balde do poço.");
      }
      return true;
    }
  });
  addPoint("fisk-well", "Poço de Fisk", "well", wellX, wellZ);

  const walkableSurfaces = [
    { id: "settlement-ground", type: "ground", bounds: [-75, -62, 75, 62] },
    { id: "home-west-floor", type: "floor", bounds: [-26.1, -11.6, -17.9, -4.4] },
    { id: "home-east-floor", type: "floor", bounds: [14.4, -21.15, 21.6, -14.85] },
    { id: "home-south-floor", type: "floor", bounds: [16.3, 7.8, 23.7, 14.2] }
  ];

  return {
    colliders,
    interactables,
    walkableSurfaces,
    pointsOfInterest,
    update(dt) {
      const delta = Math.min(Math.max(dt, 0), 0.05);
      for (const item of animated) item.update(delta);
      if (bellowsTimer > 0) {
        bellowsTimer = Math.max(0, bellowsTimer - delta);
        const phase = 1 - bellowsTimer / 2.0;
        bellowsHandle.rotation.x = Math.sin(phase * Math.PI * 7) * 0.34;
      } else {
        bellowsHandle.rotation.x *= 0.82;
      }
      if (wellAnimating) {
        wellTime += delta;
        const t = Math.min(1, wellTime / 2.2);
        const cycle = t < 0.5 ? t * 2 : (1 - t) * 2;
        bucket.position.y = 0.15 + cycle * 1.25;
        crank.rotation.z = -cycle * Math.PI * 1.6;
        if (t >= 1) {
          wellAnimating = false;
          bucket.position.y = 0.15;
          crank.rotation.z = 0;
        }
      }
    },
    dispose() {
      root.traverse((object) => {
        if (object.isMesh && object.geometry && !geometries.includes(object.geometry)) object.geometry.dispose();
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      root.clear();
    }
  };
}
