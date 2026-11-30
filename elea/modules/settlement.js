import { createCarvahallMaterials } from "./materials.js";
import { buildCarvahallLandscape } from "./landscape.js";
import { buildCarvahallArchitecture } from "./architecture.js";

export function buildCarvahallBlockout(THREE, root, notify = () => {}) {
  const materials = createCarvahallMaterials(THREE);
  const landscape = buildCarvahallLandscape(THREE, root, materials);
  const architecture = buildCarvahallArchitecture(THREE, root, materials, notify);

  return {
    colliders: architecture.colliders,
    interactables: architecture.interactables,
    pointsOfInterest: architecture.pointsOfInterest,
    walkableSurfaces: [
      { id: "palancar-valley-floor", type: "terrain", bounds: [-105, -122, 105, 122] }
    ],
    update(dt, context = {}) {
      landscape.update(dt, context);
      architecture.update(dt, context);
    },
    dispose() {
      architecture.dispose();
      landscape.dispose();
      materials.dispose();
      root.clear();
    }
  };
}
