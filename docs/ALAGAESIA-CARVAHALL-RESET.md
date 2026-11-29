# ALAGAESIA — Carvahall reset / production brief

**Project:** CARVAHALL — 3D exploration of Carvahall, Palancar Valley, World of Eragon  
**Agent:** ALAGAESIA  
**Date of reset:** 2026-11-28  
**Status:** skill created; source audit started; visual direction and new layout not yet approved; no new village assets or meshes integrated.

## 1. Repository protection and reset strategy

- Repository: [eitaluis/CARVAHALL](https://github.com/eitaluis/CARVAHALL)
- Protected starting commit: `1a87cde78560795bb7164b3a6cf2b72fba49ddb7`
- Previous implementation preserved in: `archive/pre-alagaesia-reset-20261128`
- New work branch: `alagaesia/carvahall-rebuild`
- Default branch `main` remains untouched.

The user requested a complete redesign of the village from zero. This means the old visual composition, settlement layout, house distribution, building silhouettes, terrain treatment, lighting, vegetation and atmosphere are not approved defaults for the new version.

The previous build was organized as a multi-file Three.js scene (old `index.html`, `css/style.css`, `js/00...` through `js/08...`). Those modules are not the foundation for the new visual design. They may be inspected later for an isolated technical pattern, but their scene geometry, coordinates, materials, house generator and composition must not be carried forward automatically.

The new reconstruction begins as a fresh, self-contained `index.html` prototype. The old implementation remains recoverable through the archive branch. Do not delete old modules or replace the default branch until a new prototype is approved and the release path is explicitly agreed.

## 2. Narrative and geographical scope

### Primary scene

The ordinary, inhabited Carvahall before later attacks and defensive changes. The literary anchor is Eragon's first arrival at the village in *Eragon*, in the chapter/section **“Palancar Valley”**.

### Source-grounded facts

The supplied `Eragon.pdf`, section “Palancar Valley” (PDF pages 8–9), describes:

- Palancar Valley opens before Eragon like an unrolled map.
- The base of Igualda Falls is the northernmost point of the valley.
- Carvahall lies a little way from the falls and appears as a cluster of brown buildings; white smoke rises from its chimneys.
- From the high viewpoint, farms read as small square patches. The surrounding ground is tan or sandy, and dead grass moves in the wind.
- The Anora winds from the falls toward the southern end of the valley and reflects the sunlight.
- At ground level, dusk softens the colors; Carvahall's lights shimmer nearby and the houses cast long shadows.
- The settlement is isolated and surrounded by harsh but beautiful land; merchants and trappers are among the few visitors.
- The village consists of sturdy log buildings with low roofs, some thatched and others shingled.
- Buildings have wide porches where people talk and conduct business.
- Smoke from chimneys gives the air a woody smell; windows are occasionally lit by candles or lamps.
- Men talk loudly in the evening; wives call them home.

Other details in the same book:

- The butcher's shop is a broad, thick-beamed building with a chimney producing black smoke. Its spacious interior is warm and lit by a fire in a stone fireplace; a bare counter stretches across the far side.
- Horst is the village smith. The text gives more detail about his build, beard and scarred leather apron than about the forge architecture; the exact forge plan and equipment arrangement are therefore production interpretation.
- The tavern is associated with Morn. The text describes the black Urgal horns mounted above the door and a long, low bar with staves at one end for customers to carve. Do not invent a formal building name or substitute a later-period tavern name without source verification.
- Gedric's tanning work is outside the dense village core. The hide-storage shed, rows of hides and tanning vats are described in the relevant passage; the exact yard and hillside composition still needs controlled layout design.
- Garrow's farm is about ten miles from Carvahall and must not be mistaken for a house inside the village.
- Nomadic merchants and entertainers visit in spring and winter. Their tents, wagons, fires and market activity belong to a separate seasonal state, not the everyday baseline.

### Corroboration from *Eldest*

The supplied `Eldest-1.pdf` can be consulted only to corroborate stable geography or settlement relationships when necessary. Roran's later identification of the Anora as Carvahall's western natural flank can inform orientation. Do not import the later barricade, attacks, evacuations, damage, fortifications or altered population into the ordinary village.

## 3. Canon versus interpretation

**Must remain recognizable:** isolated rural settlement; open valley; northern falls; river; small fields; sturdy timber buildings; low thatched/shingled roofs; broad porches; smoke and warm windows; understated working village.

**Requires an approved production proposal:** exact coordinates, number of houses, street shape, road widths, distance between individual buildings, exact plot boundaries, business positions relative to one another, dimensions, interior floor plans not specified by the text, tree/rock distribution and all unmentioned props.

Do not create a regular town grid, a castle, a wall, fantasy towers, an urban waterfront, an overbuilt market square or a generic row of identical cottages. Do not add later-period fortifications to the baseline.

## 4. Visual reference audit

### Official material

- [Paolini — official Map of Alagaësia](https://www.paolini.net/2017/11/10/map-alagaesia-prints-2017/). Useful for broad geographic orientation. It is not a detailed cadastral map of Carvahall and does not determine the village plan.
- [Paolini — Eragon: The Illustrated Edition](https://www.paolini.net/2023/03/13/illustrated-edition/). Confirms authorized full-color artwork by Sidharth Chaturvedi. Use individual illustrations only after verifying their actual subject and relevance; do not infer a Carvahall architectural blueprint from unrelated scenes.
- No official, detailed visual blueprint or village plan for Carvahall has been established in this initial audit.

### Unofficial / fan interpretation

- [Fan-made “Greetings from Carvahall” artwork](https://www.etsy.com/listing/1663199826/greetings-from-carvahall-eragon-fantasy). Unofficial fan art. It can help discuss a broad pastoral impression, but its architecture, landscape colors and composition are not canon and must not be copied automatically.

### Historical architecture analogues

These are real-world references for construction, weathering, massing and rural site organization only. They are not direct historical templates for Alagaësia:

- [Norsk Folkemuseum — Setesdal farmstead](https://norskfolkemuseum.no/en/setesdal): traditional log structures, timber galleries and farmstead relationships.
- [Norsk Folkemuseum — Østerdalen](https://norskfolkemuseum.no/osterdalen): a group of distinct rural structures and working yards; useful to study variation between main buildings and outbuildings.
- [Visit Røldal — building traditions](https://www.roldal.no/en/opplevingar/arkitektur-i-roldal): low rural interiors, hewn logs, timber and natural-stone foundations, practical responses to a mountain climate.

The Setesdal and Østerdalen examples include turf roofs and historical details that do not automatically match the novel's thatch or shingles. Use them for log construction, scale, weathering and functional organization, not as exact house designs.

## 5. Known issues in the previous project record

- The old build's shortcut table names “Seven Sheaves” as Horst's forge point. This does not match the source description of Horst as Carvahall's smith and must be reviewed rather than reused.
- The old canon document labels the tavern “unnamed”; the refined wording should be “Morn's tavern” (identified by its keeper), without inventing a separate formal name.
- The old README's scene description and the old coordinates/layout are not approved for the reset.
- Existing module completion checkboxes only describe the previous build; they are not evidence that the new village has been built or visually approved.

## 5A. Visual research board

The expanded reference board and technical candidate audit are in [docs/ALAGAESIA-VISUAL-RESEARCH-BOARD.md](ALAGAESIA-VISUAL-RESEARCH-BOARD.md). The user approved art direction **A+B** (cinematic naturalism + documentary construction restraint) on 2026-11-28. The proposed aerial settlement plan is in [docs/ALAGAESIA-CARVAHALL-LAYOUT-PROPOSAL.md](ALAGAESIA-CARVAHALL-LAYOUT-PROPOSAL.md) and is awaiting approval.

## 6. ALAGAESIA production phases

- [x] **Phase 0 — agent and repository protection:** create ALAGAESIA skill, agent instructions, archive branch and dedicated rebuild branch.
- [x] **Phase 0 — initial source audit:** inspect the old code/docs and locate the main Carvahall passages in the supplied books.
- [x] **Phase 1 — full research board:** book baseline, official geography reference, historical analogues, game-environment style comparisons and open-source code candidates documented in `docs/ALAGAESIA-VISUAL-RESEARCH-BOARD.md`.
- [x] **Phase 2 — visual direction approval:** user approved the combination A+B on 2026-11-28 — cinematic naturalism with documentary construction restraint. This approves the art direction only, not the layout or individual assets.
- [x] **Phase 3 — settlement layout approval:** user approved the aerial composition on 2026-11-28; approval recorded in the proposal and README.
- [x] **Phase 4 — first single-file blockout:** fresh `index.html` created with procedural terrain, Anora, Igualda Falls, fields, vegetation, village blockout and temporary first-person/mobile controls. Automated browser smoke test passed desktop and mobile landscape in run `46211967683`; visual approval is still pending.
- [ ] **Phase 4A — complete asset/texture overhaul research:** inspect all visible asset families from LOD0 to horizon, verify real source/license/format/performance, present actual previews and obtain approval. Research baseline is documented in `docs/ALAGAESIA-CARVAHALL-ASSET-OVERHAUL.md`.
- [ ] **Phase 5 — asset integration and village architecture:** replace blockout materials/geometry with approved PBR textures, models and custom-built architecture; restore third-person Eragon as default.
- [ ] **Phase 6 — living environment:** inhabitants, smoke, windows, sounds, work areas, props and interactions.
- [ ] **Phase 7 — optional winter-traders state:** separate seasonal mode, after the everyday village is approved.
- [ ] **Phase 8 — exploration and QA:** third-person Eragon, collisions, camera orbit/zoom, minimap, points of interest, LOD continuity, desktop/mobile landscape, performance and visual review.
- [ ] **Phase 9 — modularization:** only after the user tests and approves the self-contained prototype.

## 7. Current gate

Research and repository preparation are underway. **Art direction A+B and the aerial layout are approved. A fresh single-file blockout prototype is implemented on the rebuild branch. Automated smoke QA passed; visual approval and the full asset/texture overhaul remain pending. No finished architecture, third-party model, interiors, residents or winter-market content has been approved or implemented.** The latest automated smoke test passed desktop and mobile-landscape checks (WASD movement, jump, point shortcut, minimap and touch UI) in GitHub Actions run 46211967683. This confirms technical startup and tested controls only; it does not certify visual quality. The user has now requested a complete asset/texture overhaul across all visible distances. Detailed research and candidate audit are in `docs/ALAGAESIA-CARVAHALL-ASSET-OVERHAUL.md`. The next gate is a real asset/reference approval board, followed by asset integration and restoration of third-person Eragon.
