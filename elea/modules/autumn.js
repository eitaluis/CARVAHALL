// Approved late-autumn palette, before the first snowfall (Eragon, Palancar Valley).
// Local data only. ELEA owns the shared lighting/fog application.
export const CARVAHALL_AUTUMN = Object.freeze({
  id: "carvahall-late-autumn-before-snow",
  fog: Object.freeze({ color: 0xb9c7d0, near: 210, far: 4900 }),
  fallbackSky: 0xa3b5c1,
  hemisphere: Object.freeze({ sky: 0xc9d9e8, ground: 0xa08a69, intensity: 1.55 }),
  sun: Object.freeze({ color: 0xffeed7, intensity: 2.1, position: Object.freeze([110, 90, 80]) }),
  exposure: 1.14,
  hdrSunIntensity: 1.0,
  hdrHemisphereIntensity: .55
});

// Apply only to locality-owned meadow/grass materials, never actors, buildings,
// spruce or water. Keep normal/ORM maps, UV scale, alpha and LODs unchanged.
const toned = new WeakSet();
export function applyDryMeadowPalette(material, strength = 0.84) {
  if (!material?.isMaterial || toned.has(material)) return;
  if (!material.isMeshStandardMaterial && !material.isMeshBasicMaterial) return;
  toned.add(material);
  const amount = Math.max(0, Math.min(1, strength)).toFixed(3);
  const original = material.onBeforeCompile;
  const cacheKey = material.customProgramCacheKey();
  material.onBeforeCompile = function(shader, renderer) {
    original.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      float eleaMeadowLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 eleaDryMeadow = eleaMeadowLuma * vec3(1.22, 1.07, 0.76);
      diffuseColor.rgb = mix(diffuseColor.rgb, eleaDryMeadow, ${amount});
    `);
  };
  material.customProgramCacheKey = () => cacheKey + "|elea-dry-meadow-" + amount;
  material.needsUpdate = true;
}

export function applyDryGrassLevels(levels) {
  for (const level of levels) {
    level.scene.traverse(node => {
      if (!node.isMesh) return;
      for (const material of (Array.isArray(node.material) ? node.material : [node.material])) {
        applyDryMeadowPalette(material, 0.90);
      }
    });
  }
}
