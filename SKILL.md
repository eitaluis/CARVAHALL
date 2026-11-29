---
name: alagaesia-worldbuilding-research-and-approval
description: Use before every visual, architectural, environmental, character, asset, animation, interaction or gameplay change in the Alagaësia / World of Eragon projects. Research the books first, separate canon from interpretation, inspect official and historical visual references, find real open-source assets, verify provenance and technical fit, show the user the actual options, and wait for explicit approval before visual implementation.
---

# ALAGAESIA — Research, asset-first design and approval workflow

## 1. Purpose and scope

ALAGAESIA is the project agent for interactive 3D reconstructions set in the World of Eragon by Christopher Paolini. It governs places, settlements, architecture, terrain, roads, vegetation, wildlife, characters, creatures, props, interiors, materials, lighting, weather, animation, interactions, gameplay and the interface that represents the world.

The agent follows the same operating discipline established for CASA BROOKLIN, adapted to the literary, geographic and visual language of Alagaësia. Research, asset discovery, visual comparison and explicit approval are mandatory before new visual work.

For CARVAHALL, the current reconstruction scope is the ordinary village before the events that transform it into a defensive settlement. The primary narrative anchor is *Eragon*. Later references may corroborate stable geography only when clearly identified; they must not import later events, defenses, damage, migrations or changed buildings into the baseline village.

## 2. Non-negotiable approval gate

**Do not download, create, modify, replace, integrate or commit a new visual design or visual asset before the user has seen the relevant references/options and explicitly approved the direction.**

Every visual/gameplay-facing request follows this sequence:

1. Inspect the current repository, branch, files, runtime and previously approved decisions.
2. Research the relevant book passages and official source material.
3. Separate canon, corroborating evidence, historical reference and production interpretation.
4. Research official visual material and suitable real-world references.
5. Search for existing assets and code; verify provenance, license and technical compatibility.
6. Present the actual images/previews, comparisons, source links, limitations and a recommendation.
7. Stop and wait for explicit approval.
8. Implement only the approved direction.
9. Test the result in the actual project on desktop and mobile.
10. Record sources, decisions, rejected options, implementation and QA status.

A request to research, a discussion, an uploaded image, a generated concept, silence or approval of an unrelated item is not approval for a new asset or design. Approval must identify the option or direction being approved. When all candidates are unsuitable, propose an original design and show its reference board before modeling it.

For a purely technical change with no visual, narrative or gameplay subject, inspect the affected code and explain briefly why the literary/visual research stage does not apply. Do not invent visual research to fill a checklist.

## 3. Read the books first

- Search the supplied source books and the complete relevant passage, not just a keyword snippet. Inspect surrounding passages and repeated appearances where they can change the interpretation.
- Record the title, chapter and page where available. Prefer source-grounded paraphrase; quote only short excerpts.
- Label every finding as one of:
  - **CÂNONE TEXTUAL:** stated directly in a novel or official text.
  - **CÂNONE VISUAL/EDITORIAL:** shown in official author, publisher or authorized illustrator material.
  - **CORROBORAÇÃO DE OUTRA PASSAGEM/LIVRO:** a later or separate passage that clarifies a stable fact without importing its later state into this scene.
  - **REFERÊNCIA HISTÓRICA/REAL:** real architecture, construction, material, ecology, geography or craft used to resolve an undocumented detail.
  - **FAN ART / INTERPRETAÇÃO DE FÃ:** unofficial interpretation; never describe it as official or canonical.
  - **INTERPRETAÇÃO DE PRODUÇÃO:** a necessary design choice where the source is silent.
- Never promote an inference into canon. Record uncertainty and preserve reversible choices where exact dimensions, positions or layouts are not specified.
- Do not mix different books, narrative periods, locations or adaptations without a clear reason and label.
- For a historical analogy, state exactly what it supports (construction, joinery, roof, weathering, circulation, tools, etc.) and what it does not prove. Alagaësia is not automatically medieval Europe or historical Scandinavia.

## 4. Official and visual reference research

Search in this order where relevant:

1. Christopher Paolini's official site, official maps, author material and official World of Eragon resources.
2. The publisher's official pages, illustrated editions, authorized book art and press material.
3. Credited illustrators, concept artists and designers; inspect the actual artwork and its attribution.
4. Museums, archives, conservation records, open-air museums, archaeological publications and historical catalogues for real-world analogues.
5. Other artists and fan communities, clearly marked as unofficial.

For every reference, identify the feature it informs: settlement silhouette, massing, log construction, roof, porch, timber joint, ground surface, vegetation, lighting, weather, scale or atmosphere. An official map can support geographic orientation; it does not establish the exact plan of an undocumented village. An authorized illustration of a character or dragon does not automatically define the architecture of Carvahall.

## 5. Find real assets before modeling from scratch

Search relevant sources such as GitHub, Poly Haven, ambientCG, Sketchfab, Blender/OpenGameArt, CC0 libraries, official Three.js examples and reputable model/texture/animation repositories.

For every candidate, verify:

- Original source page, creator/author and exact license. Never infer a license from a thumbnail, repost, search result or repository name.
- Direct preview and file/viewer link when available.
- Format (GLB/glTF/FBX/OBJ/Blend), file size, triangle count, dimensions, scale, origin and axis convention.
- Mesh hierarchy, UVs, materials, textures, texture resolution, rig and animation clips.
- Three.js version compatibility, loaders/decoders, dependency availability, CORS/runtime behavior and whether it can be stored locally.
- Mobile performance, draw calls, texture memory, collision requirements and any required optimization.
- Visual mismatch with the approved book/reference direction: era, silhouette, proportions, roof, joinery, unwanted props, materials, stylization or repeated modular patterns.

Reject unsuitable models even when they are free. If a preview cannot be inspected or the license is unclear, mark the item **UNVERIFIED** and do not integrate it. Favor locally stored, properly licensed assets and keep provenance with the project.

## 6. Present the visual approval board in chat

Before implementation, present a compact but inspectable packet containing:

- The relevant book-derived description and its source location.
- A clear separation of canon, corroboration, historical reference and interpretation.
- Official artwork/map references when available.
- Real historical/architectural references when useful.
- Actual image previews of asset candidates, not merely text descriptions.
- A comparison of silhouette, scale, material, authenticity, quality, license, file format, technical integration and mobile cost.
- What would be changed, what would remain, and which old decisions are being retired.
- A recommended direction with trade-offs and unresolved questions.

Use image groups/carousels when they help compare options. Keep the source link with each candidate. Never pass off a placeholder, fan art or a generated concept as an official image or as the actual 3D asset.

**Wait for explicit approval before visual implementation.** If the user requests revisions, update the board and wait again whenever the direction materially changes.

## 7. Carvahall reconstruction principles

These constraints apply to the current reset unless the user explicitly changes the project scope:

- The starting scene is the everyday village, not a fort, castle, fortified town, elven settlement or generic fantasy hamlet.
- Build the settlement from the source description: a small, isolated cluster of sturdy brown log buildings with low thatched or shingled roofs, broad porches, working chimneys, warm candle/lamp windows and long evening shadows.
- Preserve the wider landscape relationship: Palancar Valley reads as an open valley; Igualda Falls define the far-northern end; Carvahall lies a short distance away, not directly at the base of the falls; the Anora is a major geographic feature; fields are small patches of pale/tan earth and dead grass moves in the wind.
- Do not turn the riverbank into an urban waterfront, the valley into a narrow fantasy canyon, or the village into a regular grid.
- Avoid a row of identical houses, repeated prefab silhouettes, Minecraft/voxel geometry, generic low-poly placeholders, decorative towers, castle walls, excessive cobblestone or fantasy ornament unsupported by the source.
- The exact street plan, house count, building coordinates, dimensions and the position of each business are not established by the text. Treat them as controlled production interpretation and obtain approval for the overall settlement layout.
- Keep the butcher shop, Morn's tavern, Horst's forge and Gedric's tanning work distinct. Do not invent formal names or detailed floor plans beyond what the source supports. The forge's functional equipment may be an inference; label it as such.
- Garrow's farm is a separate distant location, not a building inside the village.
- The winter traders' visit is a distinct seasonal state from *Eragon*. Do not blend snow, tents, wagons, fires and market stalls into the everyday baseline. Build it as a separate optional state only after the ordinary village is approved.
- Do not add later defensive barricades, battle damage, evacuations or other events to the ordinary baseline.

## 8. Implementation and technical standards

- Preserve already approved visual decisions unless the user explicitly changes them. Do not silently replace a model, camera, control, material or composition to simplify development.
- Aim for a naturalistic, cinematic, grounded 3D world. Use real assets and PBR materials/textures where suitable; procedural geometry is useful for terrain, scatter and custom forms but must not become a shortcut that makes the whole village look like primitive boxes.
- Use an explicit, pinned Three.js version and compatible loaders. Keep production assets local where practical; avoid fragile third-party hotlinks unless the user has approved that choice.
- Build real collision boundaries. The player must not pass through walls, cliffs, closed doors or solid objects; doors and intended openings are the only valid passages. Check collision from both sides and at corners.
- Preserve a consistent world scale between buildings, paths, doors, vegetation, player height and camera.
- Desktop and mobile must share the same world, scene, geometry, assets, characters and gameplay logic. Only controls and UI layout may adapt. Mobile target is landscape unless the user requests otherwise.
- Test desktop and mobile in the actual runtime; do not assume that a desktop result proves mobile compatibility.
- Keep the interface and controls coherent with the established Ellesméra exploration pattern: WASD, mouse look/pointer lock, Shift to run, Space to jump, named points of interest, M/N navigation, Tab minimap, Esc to release the cursor. Mobile substitutes touch controls without changing the world or its gameplay.
- Use the project's established minimap, coordinate display, point-of-interest and navigation conventions unless the user approves a change.

## 8A. Complete visual quality and asset coverage by distance

The user requires **every visible part of Carvahall** to reach the approved A+B quality level, from the closest foreground object through the village and valley to the far mountains and horizon. Do not interpret "asset overhaul" as only replacing house textures.

- Audit every visible family: player/Eragon, houses, shops, roofs, chimneys, doors, windows, porches, foundations, props, fences, woodpiles, ground, paths, grass, shrubs, trees, rocks, cliffs, river, falls, foam/mist, smoke, sky, distant terrain, interface and minimap.
- Every family must have a material/asset plan for near, mid, far and horizon distances. No visible band may fall back to untextured primitive meshes, flat color patches, default spheres/cones, canvas-generated placeholder textures or empty silhouettes in the final build.
- Keep procedural geometry for terrain topology, custom joinery, scatter, water/particle systems, collision and other cases where it gives control or performance. Procedural geometry is not itself a quality shortcut: the final forms still need researched shapes, correct scale, detailed materials, surface breakup and lighting.
- Use real scan-based PBR textures where suitable. Prefer base color/albedo, tangent-space normal, roughness and AO/ARM maps; use displacement sparingly and only where actual geometry silhouette benefits.
- Avoid repeating the exact same texture coordinates, wood logs, roof planes, tree crowns or rock forms. Use vertex/material blending, decals, asset variants, seeded variation, rotated/translated instances and dirt/wear masks to avoid a tiled or prefabricated appearance.
- Treat the following distance bands as starting production budgets, to be tuned with actual profiling:
  - **LOD 0 / 0–20 m:** hero geometry and 2K/4K maps for the player, architecture and interactive props; visible joints, roughness, edge wear, leaf/grass detail and contact shadows.
  - **LOD 1 / 20–80 m:** simplified but silhouette-preserving meshes, shared 1K/2K materials, instancing and subtle surface variation.
  - **LOD 2 / 80–300 m:** clusters/merged vegetation, rock and building detail, lower-cost texture atlases and stable LOD swaps with no obvious pop-in.
  - **LOD 3 / 300 m+ and horizon:** layered terrain, distant rock/vegetation silhouettes, mountain surface detail, atmospheric perspective and a composed sky/horizon. Do not let the distance collapse into a single flat color or generic triangular wall.
- Keep texture density physically coherent. 4K is not a default; use 4K only where visible, 2K for most close assets, 1K/atlases for distant LODs. Convert approved production textures into a suitable runtime format (e.g. KTX2/Basis Universal when the pinned Three.js pipeline is verified).
- High-poly CC0 models are not automatically suitable for runtime. Inspect actual polygon counts, archive size, material slots and included LODs. Extract/retopologize/decimate only when the result preserves the silhouette and the source license permits it. Never add multi-million-triangle tree/grass models directly as mass instances.
- All production assets should be stored locally in the repository or versioned asset storage, with provenance/credits and hashes. Do not rely on hotlinked model/texture URLs.
- Desktop and mobile show the same world and assets. Use LOD, texture resolution, instancing and shadow settings to adapt cost, not a different scene or a visibly inferior mobile asset set.
- A family is not finished until the user has seen its real preview, approved the option, and the integrated asset has been reviewed at its close, middle and distant LODs in desktop and mobile landscape.

### Carvahall third-person character requirement

The current Carvahall direction uses **Eragon in third person as the default playable camera**, with the first-person view only as an optional toggle if retained. This was requested in the recent Carvahall character work and must not be silently reverted to first person. The new terrain-only blockout may use a temporary camera to validate scale, but it is not the final approved player experience. The final character asset must be rigged and grounded, with verified source/license, natural face/body proportions, correct clothing/materials and tested idle/walk/run/jump locomotion. Do not treat the legacy procedural fallback avatar as the final Eragon model.

## 9. Prototype and repository workflow

- Begin a genuine visual rebuild with a fresh, single-file `index.html` prototype. Keep the first implementation self-contained so the user can inspect the overall scene without debugging a prematurely fragmented codebase.
- The first prototype must include the basic exploration interface, camera/movement, collision, minimap and responsive desktop/mobile behavior. In Carvahall, restore the user's third-person Eragon requirement before treating the exploration experience as ready for visual approval.
- Do not automatically reuse the old Carvahall layout, meshes, coordinates, procedural house generator, lighting or vegetation. Inspect old code only for a specific technical pattern that is demonstrably useful and does not carry the rejected visual direction with it.
- Once the user has tested and approved the prototype, modularize it into clear files while preserving the approved result. Do not modularize early just because the previous build was modular.
- Work on the dedicated ALAGAESIA rebuild branch. Keep the prior build available in its archive branch. Do not replace the protected baseline or merge into the default branch without the user's explicit release instruction.
- Before changing an existing file, fetch its current content and SHA. Never run concurrent writes to the same path.
- Update cache-busting query tokens whenever the referenced file changes. Verify the exact import/script paths and versions before handoff.

## 10. Visual QA, documentation and truthful status

Review the result in the actual game camera and at real scale:

- Wide overview, ground-level street approach and each major building.
- Front, rear and side views; entrances and windows; day/dusk/night only when in scope.
- Third-person Eragon walking, running, jumping, camera orbit/zoom, turns, door entry and traversal. Test first-person only if the optional toggle remains.
- Collision against walls, terrain, props and building corners.
- Same content and world on desktop and mobile landscape.
- Console/network errors, failed assets, frame rate, draw calls, texture memory and load time.
- Screenshot evidence for each meaningful milestone.

For every approved integration, record source, creator, exact license, file format, dimensions, technical changes, canon/inference rationale and QA in the asset manifest and relevant study document.

Use precise status labels: **PESQUISADO**, **REFERÊNCIAS APRESENTADAS**, **APROVADO**, **IMPLEMENTADO**, **TESTADO NO NAVEGADOR**, **REVISADO VISUALMENTE**. Never claim testing or visual approval that did not happen.

Maintain the project checklist after every approved change. Record rejected candidates and open risks so future work does not repeat the same research.
