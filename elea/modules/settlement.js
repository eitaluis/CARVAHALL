import { createCarvahallMaterials } from "./materials.js";
import { buildCarvahallLandscape } from "./landscape.js";
import { buildCarvahallArchitecture } from "./architecture.js";
import { addCarvahallNaturalAssets } from "./natural-assets.js";

export async function buildCarvahallBlockout(THREE, root, notify = () => {}, renderer = null, onProgress = () => {}, worldScene = root.parent) {
  const materials = createCarvahallMaterials(THREE);
  const landscape = buildCarvahallLandscape(THREE, root, materials);
  const naturalAssets = renderer
    ? await addCarvahallNaturalAssets(THREE, root, renderer, landscape.heightAt, onProgress, worldScene)
    : { status: {}, update() {}, dispose() {} };

  if (naturalAssets.meadowMaterial) landscape.setGroundMaterial(naturalAssets.meadowMaterial);
  if (naturalAssets.roadMaterial) landscape.setRoadMaterial(naturalAssets.roadMaterial);
  if (naturalAssets.status?.spruce) landscape.disableFallbackTrees();
  if (naturalAssets.status?.grass || naturalAssets.status?.meadowGrass) landscape.disableFallbackGrass();
  if (naturalAssets.status?.ridge) landscape.disableFallbackMountains();

  const architecture = buildCarvahallArchitecture(THREE, root, materials, notify, landscape.heightAt);

  return {
    colliders: architecture.colliders,
    interactables: architecture.interactables,
    pointsOfInterest: architecture.pointsOfInterest,
    walkableSurfaces: [
      { id: "palancar-valley-rolling-ground", type: "terrain", bounds: [-140, -160, 140, 160], heightAt: landscape.heightAt }
    ],
    heightAt: landscape.heightAt,
    assetStatus: naturalAssets.status,
    update(dt, context = {}) {
      landscape.update(dt, context);
      architecture.update(dt, context);
      naturalAssets.update(context.camera, dt);
    },
    dispose() {
      architecture.dispose();
      landscape.dispose();
      naturalAssets.dispose();
      materials.dispose();
      root.clear();
    }
  };
}
