import { buildCarvahallBlockout } from "./modules/settlement.js";

export async function createEleaScene(context) {
  if (!context?.THREE || !context?.worldRoot) {
    throw new Error("Carvahall precisa de THREE e worldRoot do runtime ELEA.");
  }
  const { THREE, worldRoot } = context;
  const root = new THREE.Group();
  root.name = "Carvahall · vila modular original";
  worldRoot.add(root);
  const local = buildCarvahallBlockout(THREE, root, context.notify || (() => {}));

  return {
    id: "carvahall",
    version: "0.2.1-log-village-layout",
    root,
    colliders: local.colliders,
    interactables: local.interactables,
    walkableSurfaces: local.walkableSurfaces,
    pointsOfInterest: local.pointsOfInterest,
    portals: [],
    spawnPoints: [{ id: "south-village-entry", position: [0, 0, 60], yaw: Math.PI }],
    update: local.update,
    dispose() {
      local.dispose();
      worldRoot.remove(root);
    }
  };
}
