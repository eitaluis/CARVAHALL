# ALAGAESIA — Carvahall aerial layout proposal

**Date:** 2026-11-28  
**Status:** PROPOSAL — awaiting explicit user approval  
**Approved art direction:** A+B (cinematic naturalism + documentary construction restraint)  
**No scene geometry, assets or coordinates have been implemented from this proposal.**

## 1. What the source fixes

### Primary canon — *Eragon*, “Palancar Valley”

The scene description establishes the broad composition:

- The base of Igualda Falls is the northernmost point of the valley.
- Carvahall lies a little way from the falls, appearing from above as a small cluster of brown buildings with chimney smoke.
- The Anora winds away from the falls toward the south of Palancar Valley.
- Small square-looking farm patches sit in a wider landscape of tan/sandy earth and moving dead grass.
- At ground level the village is secluded, its houses cast long shadows at dusk, and warm lights appear in windows.
- Buildings are stout log structures with low thatched or shingled roofs and broad porches.
- The narrative shows Eragon weaving between houses to reach the butcher's shop, which implies walkable paths between nearby buildings but does not establish a street plan.

### Stable geographic corroboration — *Eldest*

Roran later identifies the Anora as the natural protection of Carvahall's western flank. This supports orienting the river to the west of the inhabited core. It is a later textual corroboration of geography, not permission to import later fortifications or battle conditions into the everyday scene.

### Other location constraints from *Eragon*

- Gedric's tanning vats are on the outskirts; the hide-storage shack is set into a hillside, with cured hides hanging inside.
- Garrow's farm is about ten miles away and must remain outside the village.
- Horst is the village smith. The exact forge position and architecture are not fixed.
- Morn keeps the tavern; the book's distinctive details are the black Urgal horns over its door and the low, long bar. Do not use a later defensive/battle condition to design its ordinary exterior.

## 2. Proposed aerial composition

North is at the top. The diagram is relational, not to scale; it contains no final dimensions or coordinate claims.

```
                                  NORTH
                                    ↑
                 NORTHERN VALLEY ESCARPMENT / CLIFFS
                         IGUALDA FALLS
                               ║
                               ║  Anora begins below the falls
WEST                           ║                              EAST
                               ║
      ANORA RIVER              ║          OPEN PALANCAR VALLEY
      winding south            ║          tan / sandy earth
      rocky margins            ║          wind-moving dead grass
      selective riverside      ║          small field parcels
      tree cover                ║          and pasture patches
                               ║
                 ┌─────────────────────────────────┐
                 │     CARVAHALL — village core    │
                 │                                 │
                 │  irregular timber-house groups │
                 │  with wide porches and yards   │
                 │                                 │
                 │  a modest winding dirt lane    │
                 │  threading between buildings  │
                 │                                 │
                 │  Morn / Sloan / Horst           │
                 │  exact positions unresolved     │
                 └─────────────────────────────────┘
                              ╲
                               ╲  outskirts / working yards
                                ╲  Gedric's tanning vats and
                                 ╲ hillside hide-storage shack
                                    (precise side unresolved)

                     FIELD PATCHES / OPEN VALLEY CONTINUE SOUTH
                                    ↓
                                  SOUTH
```

The diagram intentionally does not depict an artificial bridge, quay, town wall, gatehouse, formal market square or a straight gridded street system.

## 3. Design decisions proposed for approval

### 3.1 Landscape and river

- Treat Palancar as a broad open valley with layered mountain slopes, not a narrow canyon.
- Keep Igualda Falls on the northern edge, visibly separated from the village.
- Let the Anora form the western edge of the village's setting and run generally north-to-south, with a naturally irregular course.
- Make the immediate river margins rockier and somewhat more vegetated than the dry open valley floor; this is a controlled ecological/visual inference, not a literal plant list from the text.
- Keep the settlement on the eastern side of the Anora, based on the later western-flank statement.
- Use selective groves and tree lines rather than an uninterrupted wall of forest.
- Surround the village with several modest square/rectangular field plots, unevenly spaced and interrupted by paths, scrub and grassland.

### 3.2 Settlement footprint

- Use a compact but loose cluster: from the high viewpoint the houses read as one village, but ground-level paths reveal gaps, yards and separate working spaces.
- Avoid both extremes: not a dense urban town, and not a collection of isolated farmhouses spread across the entire valley.
- Use one modest, irregular dirt lane as the main pedestrian/animal route, with short branches and worn paths between porches and yards.
- Vary each building's footprint, roofline, porch depth, chimney and weathering. Repetition should be subtle and limited to shared construction logic, not cloned house silhouettes.
- Keep buildings low and grounded, with stout log walls, low thatch or shingle roofs, broad usable porches and practical stone/earth foundations where the design research supports them.
- The exact number of buildings remains open until the footprint and scale are approved.

### 3.3 Business and working areas

The proposal reserves spatial roles but does not lock in coordinates:

| Place | Proposed relationship | Certainty |
|---|---|---|
| Morn's tavern | On or close to the walkable village lane so it functions as a social destination | Relative position is inference; keeper and distinctive interior/exterior clues are textual |
| Sloan's butcher shop | Within walking distance of the houses, connected by a path that passes between buildings | The shop is textual; exact plot position is inference |
| Horst's forge | Accessible from the lane, with a practical work yard and controlled separation from the closest porches | Horst is canonically the smith; placement and workyard are inference |
| Gedric's tanning vats and hide shed | On the outskirts, beside a hillside; not in the center of the village | Outskirts, vats and hillside shack are textually grounded; exact cardinal direction and yard plan are not fixed |
| Garrow's farm | Not in the village scene; represented only as a remote destination in a future separate world area if requested | Its separation/distance from Carvahall is textual |

No business should be given a new formal name or exact building design before the source review and individual approval.

## 4. Camera and composition proposal

The first approved scene should support two complementary readings:

1. **Establishing view:** an elevated, oblique view from a slate outcrop / descending trail, allowing the user to understand the relation between falls, river, village, field patches and mountain valley.
2. **Exploration view:** ground-level access to the village lane, broad porches, smoke, windows and the irregular spaces between the buildings, with **Eragon in third person as the default player camera**. First-person may remain as an optional toggle; it is not the default after the user's recent character/perspective request.

The elevated outcrop is grounded in the opening view described in *Eragon*. Its precise camera coordinates, lens and visible framing are production decisions.

The primary everyday scene is dusk: long shadows, subdued cold ambient light, chimney smoke and selected warm windows. The brighter valley view can be conveyed in a separate overview camera/light setup without turning the whole village into a permanent golden-hour postcard.

## 5. Art direction implementation rules (A+B)

- Cinematic real-time environmental quality with natural light, atmospheric depth and detailed but restrained post-processing.
- Documentary construction discipline: believable log dimensions, joints, roof assembly, chimney mass, porch support and material wear.
- PBR materials for wood, thatch, shingles, stone, earth and vegetation where they provide a measurable improvement.
- Natural asymmetry and non-repeating silhouette; no fantasy ornament unless supported by the source.
- Real scale relationships among doors, porches, yards, roads, vegetation and the player.
- Ground colors follow the textual tan/sandy earth and dead grass rather than a saturated green meadow.
- The village must feel lived in, but props and activity should emerge from researched work and domestic use, not decorative clutter.
- Avoid an all-over warm filter. Preserve cool ambient dusk and warm localized fire/window light.

## 6. Decisions still requiring user approval

The user approved A+B as the visual direction. The following are separate decisions:

1. **Aerial layout:** western Anora / eastern village core / falls to the north / surrounding field patches.
2. **Settlement density:** compact-but-loose cluster rather than either a dense town or a dispersed farm hamlet.
3. **Main circulation:** one irregular dirt lane with short branches rather than a grid or formal market square.
4. **Business zones:** reserve a village-lane role for Morn and Sloan, a practical work-yard role for Horst and an outskirts/hillside role for Gedric.
5. **Opening presentation:** elevated outcrop overview plus ground-level dusk exploration.

Replying with approval for this proposal authorizes the first self-contained landscape/village blockout prototype, but it does not automatically approve any specific third-party model or asset. The subsequent character pass must restore Eragon in third-person view; do not consider the temporary first-person blockout camera the final player experience. Those still require their own asset review and approval under `SKILL.md`.

## 7. Next step after approval

Only after the user approves or corrects this layout:

- present any required additional landscape/architecture asset candidates and their real previews;
- approve assets individually;
- build the first single-file `index.html` scene prototype;
- implement landscape, river, village footprint, camera and exploration controls as the first integrated blockout;
- test the same world in desktop and mobile landscape;
- stop for visual review before adding finished business interiors, detailed residents or seasonal market content.
