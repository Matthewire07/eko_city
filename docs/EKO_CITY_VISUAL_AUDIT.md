# Eko City: visual authenticity audit and pilot block (2026-12-16)

The question this answers: why doesn't Eko City look like Lagos yet, and what changes would fix that?
The pilot block was reviewed and **approved for city-wide rollout** (2026-12-16); see section 9.

## 1. What was studied
- The *Eko City Lagos Visual Reference Pack*: `README_FIRST.md`, the three `REFERENCE_INDEX.md` files (modern, 22 references; developing, 27; underdeveloped, 25) and their `GALLERY.html` pages.
- **The photographs themselves, in part only.** Wikimedia rate-limited this machine (HTTP 429), so only 3 of the 72 selected photos could be downloaded and viewed:
  - a 2008 Lagos roadside with danfos, dirt shoulders and poles;
  - an aerial view of rust-brown roofs, a flyover and trucks;
  - a Marina street with AC units, poles and vendors.
- Everything else comes from the pack's descriptions and from general knowledge of Lagos. **Where this audit relies on those rather than on a photo, it needs the developer's eye most.**
- Screenshots of the current Eko City were taken in Mushin, Masha Park, Ajeg Town, the Interchange, Isale Market, Royal Ikoyi and the Lekki Strip, at street level and from above.

## 2. Audit findings
| Area | Lagos (references) | Eko City now |
|---|---|---|
| **A. Architecture** | Mostly 1–3 storeys on the Mainland: bungalows ("face-me-I-face-you"), 2-storey houses, 3-storey blocks of flats. Outside staircases, balconies, burglar bars, window AC units. Bare or faded render, red dust splashed up the walls. Roofs are rusty corrugated zinc or aluminium, mostly hip; the aerial view is a sea of rust-brown. Flat roofs carry black plastic tanks and rebar for the next floor. | Uniform tight rows of 4–5 storey boxes. One facade texture per building. Pale flat roofs read white from above. No outside stairs and no real balconies; texture only. |
| **B. Streets and roads** | Narrow, dusty asphalt with no kerbs. The edges crumble into sand and laterite shoulders; potholes; open concrete drains. Markings are faded or missing on side streets. | Wide, clean, dark asphalt with fresh white dashes, a neat grid and straight edges. Open gutters exist (Phase 3), but the rest reads like a planned suburb. |
| **C. Street environment** | Leaning wooden and concrete poles with two crossarms, a tangle of lines, a service drop to every house, transformers. Compound walls with metal gates; painted wall notices ("THIS HOUSE IS NOT FOR SALE", "POST NO BILL"). Container shops, kiosks, umbrellas, generators. Shade trees (almond, mango, neem) and palms. Parked cars. | One pole type at even spacing with 2 wires. No trees anywhere. Few walls, all plain. No parked vehicles. Shop goods read as bookshelves. |
| **D. District differences** | **Modern** (VI, Ikoyi, Lekki): towers, guarded compounds, greenery and gates. **Developing** (Yaba, Surulere, Ikeja): mixed 2–4 storey blocks, offices, busy junctions. **Lower-infrastructure** (Mushin, Ajegunle, Makoko): denser, lower, self-built, and busy rather than "dirty". | Districts differ mainly in building height and paint. Ikoyi is empty grey walls with no greenery. All the dense districts share one recipe. |
| **E. Atmosphere** | Pale, hazy white-grey skies even on clear days; harmattan dust in season; red-brown ground. | Saturated blue sky; brown ground tint only. The harmattan preset exists. |
| **F. Street-level authenticity** | Life at street level: vendors, danfo conductors calling, kekes and okadas at corners, people sitting outside. | No people, no traffic and no parked vehicles yet (planned for Phases 4–5). |

## 3. Why it doesn't feel like Lagos yet (most important first)
1. **The buildings are too tall, too uniform and too close together.** Lagos Mainland streets are mostly 1–3 storeys, set back behind forecourts and walls, with every plot different.
2. **The streets are too clean and too wide.** Lagos has no kerbs: dusty asphalt runs into sand and laterite, and paint is faded or missing.
3. **The roofs are wrong from above.** Lagos is rust-brown zinc, not pale slabs.
4. **The street edge is empty.** There are no compound walls and gates, no trees, no parked cars, no container shops, and too few wires.
5. **The sky is too blue and clean.**
6. **There is no street life** (planned for later phases).

## 4. Prioritised correction plan
| Priority | What | Where | Status |
|---|---|---|---|
| **P1** Architecture and streetscape | Plot-based layout (varied widths, setbacks, forecourts); 1–3 storey mix; rusty hip and gable roofs; grey flat roofs with parapets and black tanks; outside stairs, balconies, AC units; wall-base dust; dusty roads without markings, sand edges, potholes; laterite ground | Pilot block | **Done in the pilot** |
| P1 | Compound walls with gates and wall notices; dense leaning poles, two crossarms, 6 lines, service drops, transformers | Pilot block | **Done in the pilot** |
| **P2** District identity | One recipe per district family:<br>• modern = towers and gated green compounds with guard houses, palms and clean kerbs (Ikoyi needs greenery, not grey walls; VI must not become a generic Gulf city);<br>• developing = 2–4 storey mixed blocks with lock-up shops and offices;<br>• lower-infrastructure = the pilot recipe, made denser in Ajeg Town and older in Isale Market (Afro-Brazilian houses kept). | City-wide | Planned (after approval) |
| **P3** Environment | Shade trees and palms; parked cars; container shops; stalls; generators; the everyday pale haze | Pilot block; haze near it only | **Done in the pilot**; city-wide planned |
| **P4** Transport placement | Danfos loading at a junction (not everywhere); kekes waiting on the side street; okadas under a tree at the corner. Never mix up danfo (minibus) and keke (tricycle). | Pilot junction (parked, static) | **Done (static) in the pilot**; moving traffic is Phase 4 |
| **P5** Street life | Vendors, conductors, people sitting outside, children; respectful and varied, never as decoration of poverty | — | Planned (Phase 5) |

## 5. Existing assets: reuse, modify, replace
- **Reuse as they are:**
  - facade canvases `lgApt0–2`, `lgHouse`, `lgOld0–1`, `lgOffice`, `lgWork`;
  - shop signboards `lgShop0–4`;
  - `CONT_G` (Port Lumen's container) as container shops;
  - Port Lumen's palm model `palmGeo`;
  - umbrella kiosks and the open gutters;
  - billboards and bridge signs;
  - harmattan haze;
  - chunk streaming and the low-detail shell.
- **Modify:**
  - facades now show one texture row per floor, so low houses look right;
  - shopfronts become one street-facing strip per building, not a band all round;
  - pilot flat roofs are darker grey;
  - road markings are skipped on pilot side streets.
- **Replace** (in the pilot only, so far):
  - the row-of-boxes layout becomes plots;
  - single-material pale roofs become rusty zinc;
  - the even 2-wire poles become leaning, denser poles with service drops.

## 6. New assets
**Made for the pilot** (now `src/eko/e2c_streets.js`, all code-built low-poly, no photo textures):
- plot layout with 5 plot types: bungalow, 2-storey, 3-storey flats, 4-storey, vulcanizer yard;
- rusty hip and gable roofs with patches; parapet flat roofs with tanks, dishes and rebar;
- outside staircase, balconies, AC units, wall-base dust, floor-slab lines;
- compound wall with a metal gate, posts and coping;
- painted wall notices (canvas atlas, 4 texts);
- hand-painted signboards (canvas atlas, 8 invented signs);
- container shop with an opening, counter, awning and sign;
- market stall with umbrella, table, goods and stools; generator; tyre stack; open shed;
- trees: mango and almond (low-poly), plus palms;
- vehicles (static):
  - parked car, old car;
  - danfo (yellow, two black stripes, open side door, roof load);
  - keke (tricycle);
  - okada (motorbike);
- leaning wood or concrete poles with two crossarms, transformers, notices, 6-line spans and service drops;
- dusty road overlay with sand edges and potholes, and laterite ground patches;
- everyday haze near the pilot.

**Still needed for the city-wide rollout:**
- modern-district kit: gatehouse, lawn, hedges, palms in rows, clean kerbs, a glass tower variety;
- church and mosque buildings (with care);
- moving danfos, kekes and okadas (Phase 4);
- people (Phase 5);
- more hand-painted signs, reviewed by the developer.

## 7. The pilot block
- **Where:** Mushin Lanes, the crossroads at about (-319, -654) and the four blocks around it (`PILOT` in `src/eko/e2_build.js`: x -414..-268, z -709..-605).
- **Compare:** open `eko-city.html?newlook=0` (or the older `?pilot=0`) to see the old city.
- **The rest of the city is unchanged.**
  - Buildings outside the block have the same positions, sizes, paint and per-building variety (roofs, tanks, shops). The fingerprint of all 4,232 buildings is identical with the pilot on and off.
  - Furniture outside the block is identical except two wire spans that used to run into the block; they now join the new poles.
  - The pilot uses its own random numbers.
  - The old rules still "plan" the block's buildings in memory, so the random sequence for the rest of the city stays the same.
- **Mix in the pilot:** 36 buildings (13 bungalows, 15 two-storey, 7 flats, 1 four-storey), plus yards, walls, trees, a danfo stop, a keke rank, an okada park and stalls.

## 8. Completed and planned
**Completed:** everything marked done in sections 4 to 7, and the city-wide rollout in section 9.

**Planned:**
- moving transport (P4, Phase 4) and street life (P5, Phase 5);
- churches and mosques, built with care;
- real market halls on the Isale and Oyingbo market sites (for now they hold rows of open sheds);
- view the remaining reference photos once Wikimedia allows it, and adjust.

## 9. City-wide rollout (approved 2026-12-16)
The pilot's rules now apply across the city, one recipe per district family (`PL_RECIPE` in `src/eko/e2c_streets.js`).

| Family | Districts | What changed |
|---|---|---|
| Lower-infrastructure | Mushin Lanes, Ajeg Town (narrower plots, fewer walls), Workshop Quarter (sheds, yards, tall gabled workshops), Oyingbo Market (shops on nearly every plot, many stalls), Isale Market (Afro-Brazilian houses kept, built tight to the street, shops below) | Plots behind dirt forecourts, rusty zinc roofs, compound walls with gates and notices, outside stairs, container shops, stalls, yards, laterite ground, dusty side streets with sand edges and potholes and no paint, leaning poles with 6 lines and service drops |
| Developing | Masha Park, Interchange, Sabo Heights, Gadget Village | Mixed 2–6 storeys with offices, more walls and trees, painted side streets with lighter wear, 4-line poles, fewer service drops, no red dust on the walls |
| Modern | Royal Ikoyi, Marina Towers, Lekki Strip | Buildings and walls kept; Ikoyi compounds get a shut gate, a gatehouse, a hedge, palms and lawn trees; kerbs on the side streets; palms (VI, Lekki) or shade trees (Ikoyi) along the pavements |
| Unchanged | Water Town, Port of Eko, airport | — |

- **Crossroads scenes** (danfos loading, kekes waiting, okadas under a tree, stalls) at about 1 in 6 crossroads in the lower-infrastructure districts and 1 in 10 in the developing ones; the pilot crossroads always has all of them.
- **Market sites:** the empty Isale Market and Oyingbo Market sites hold rows of open market sheds.
- **Haze:** the everyday pale haze now covers the whole city in clear weather.
- **The districts that keep the old rules are exactly as before:** their 280 buildings and 408 furniture items have identical fingerprints with the new look on and off.
