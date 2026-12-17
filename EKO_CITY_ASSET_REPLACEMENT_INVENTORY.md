# Eko City: 3D asset audit and replacement inventory

**Date:** 2026-12-17
**Scope:**
- Eko City (`eko-city.html`). This includes the engine parts it shares with Port Lumen.
- This is an audit only. No game code, assets or behaviour were changed to write it.

**Who this is for:** an external researcher who will source replacement 3D models. Section 8 (technical specifications) applies to every asset. Read it before sourcing anything.

**How to read the evidence tags:**

| Tag | Meaning |
|---|---|
| **[C]** | Confirmed: I read the code that builds the asset. |
| **[R]** | Referenced: found through a code reference (for example a counter or a shared function), but the builder was not traced line by line. |
| **[O]** | Observed in a screenshot from the running game (Section 9). |
| **[U]** | Uncertain or unknown. The text says what still needs to be checked. |

**Asset IDs:**
- `BUILDING-0xx`: ordinary buildings and building kits.
- `BUILDING-1xx`: landmarks.
- `VEHICLE-`, `CHARACTER-`, `ENVIRONMENT-` and `PROP-`: as named.
- `NEW-`: assets that don't exist yet (Section 7).
- Use these IDs to match sourced models to their intended slot.

---

## 1. Project and rendering overview

### 1.1 Engine and pages
- **Renderer:** three.js **r128**, loaded from cdnjs (`src/p1.html`, line 329). It uses WebGL with `MeshLambertMaterial` and `MeshPhongMaterial`, shadow maps, and an optional bloom pass on desktop High.
- **Pages:** the game is two single-file HTML pages, built by `build.py`.
  - `port-lumen.html`
  - `eko-city.html`
  - The pages share one engine: `src/p2.js` to `src/p18_rides.js`, `src/travel.js` and `src/sys/*.js`.
  - Eko City adds `src/eko/e1_world.js`, `e2_build.js`, `e2b_look.js`, `e2c_streets.js`, `e4_transport.js` and `e3_boot.js` (start-up).
- **No model files are loaded at runtime.**
  - The game has no GLTF, FBX or OBJ loader.
  - Every external model is converted offline by a tool in `tools/`. The result is embedded in the page as zlib-compressed base64 inside a `<script>` block, and decoded at start-up with `fflate`.
  - The embedded asset blocks are:

| Block | File | Contents |
|---|---|---|
| `window.PL_CHARS` | `src/assets.html` (1.9 MB) | 21 skinned characters, plus 2 shared animation sets |
| `window.PL_CARS` | `src/carassets.html` (153 KB) | 6 car bodies and their wheels, from the user-supplied "LowPoly Cars" FBX pack |
| `window.PL_RIDES` | `src/rideassets.html` (122 KB) | Honda motorbike and keke models (CC-BY-4.0), and baked riders |

- **Everything else in Eko City is procedural.** It is built in code from unit primitives (box, 6- or 14-sided cylinder, cone, pyramid, prism, low-poly icosahedron and plane), placed with `put()` and `fbox()` in `src/p2.js`.
  - Colours are per-vertex.
  - The only image textures are **canvas-drawn at start-up**:
    - building facades;
    - shop signboards;
    - billboards;
    - hand-painted signs and wall notices;
    - corrugated metal;
    - Port Lumen's glass facades.
  - There are no image files in the repo.

### 1.2 How the city is put together
- **Layout:**
  - The map is 2.5 km × 1.75 km, with +x east and +z south.
  - It has 15 districts (`DISTRICTS` in `e1_world.js`), 3 bridges and 12 landmarks.
  - Layout randomness uses fixed seeds (`mulberry32(20260415)` and `mulberry32(5150)`), so the city is identical on every load.
- **Buildings:** 4,570 buildings in total. On one load they break down as follows.
  - By facade: lgHouse 1,352; lgApt2 875; lgApt1 796; lgApt0 627; lgWork 332; lgOld0 218; lgOffice 218; lgOld1 124; glass 28.
  - 4,290 of them are built by the plot-based "Lagos street rules" in `e2c_streets.js`. The rest use the older row rules in `e2_build.js`, which now cover only the modern districts, the port and the campus edges.
- **Plot types** (5,370 plots):

| Plot type | Count |
|---|---|
| two-storey | 1,481 |
| flats | 1,419 |
| bungalow | 825 |
| four-storey | 494 |
| old town | 421 |
| work | 328 |
| office | 273 |
| yard | 129 |

- **Plot items:**

| Item | Count |
|---|---|
| compound walls | 1,364 |
| trees | 1,102 |
| container shops | 754 |
| parked cars | 723 |
| stalls | 716 |
| hand-painted signs | 525 |
| generators | 428 |
| yard sheds | 129 |
| tyre stacks | 120 |

- **Street furniture:**
  - 275 street lights and 17 billboards;
  - 271 old-style poles and 205 wire spans;
  - 1 umbrella kiosk;
  - about 15,000 queued draw functions (new-style poles, wires, road wear, plot items).
  - 66 crossroads scenes: 37 with danfos, 30 with kekes, 31 with okadas, 42 with stalls.
- **Streaming and draw calls:**
  - Far away, every building is one instance in a single instanced box mesh (the "shell", 1 draw call).
  - Within 330 m (230 m on Low), 200 m chunks are built in detail a few milliseconds per frame. Inside a chunk, everything with the same material is **merged into one mesh**. So draw calls grow with the number of materials, not the number of objects. Triangles do grow with object count.
- **Traffic:** each vehicle kind is one `InstancedMesh` (1 draw call per kind). Pedestrians are skinned meshes, one draw call each.
- **Interiors:** Eko City has **no interior environments** [C].
  - Its start-up (`e3_boot.js`, lines 80–87) never calls Port Lumen's `buildInteriors()`, `buildClubInterior()` or `buildArmsInterior()`.
  - None of the Eko files enter an interior.
  - The only interactive spots are the BRT stations, danfo parks and ferry jetties, which are all outdoors.

### 1.3 Performance limits (mobile)
- **Eko City Low quality budget** (set by the developer): **≤ 150 draw calls and ≤ 350,000 triangles** in view.
- **Measured worst case (2026-12-16):**
  - Mushin, driving: **146 draw calls / 282k triangles**.
  - Ajeg Town: 142 / 283k.
- **Headroom:** about 4 draw calls and about 65k triangles at the worst spots.
- **Consequences for sourcing:**
  - A replacement must not add materials, because each new material can add a draw call per chunk.
  - Triangle budgets must be tight wherever many copies are on screen.
- **Page size today:** `eko-city.html` is 2.86 MB. Embedded models add about 10–15 KB per 1,000 triangles after compression.

---

## 2. Existing asset inventory

Columns:
- **Triangles:** measured in the running game (High quality unless stated).
- **Copies:** in the whole city; how many are on screen at once is lower.
- **Verdict:** P1, P2, P3, or **Keep** (Section 10).

### 2.1 Buildings and architecture

| ID | Asset | Built by (file → function) | Tri / copy | Copies | Evidence | Verdict |
|---|---|---|---|---|---|---|
| BUILDING-001 | Apartment block, 2–4 floors (flats) | `src/eko/e2c_streets.js` → `lgPilotBuilding()` with facades `lgApt0–2` from `src/eko/e2b_look.js` → `lgApt()` | ~10 box + 20–60 add-ons | 2,298 | [C][O] S01, S24 | **P1** |
| BUILDING-002 | Bungalow / duplex / compound house | same; facade `lgHouse` (`lgHouse()`) | ~10 + roof | 1,352 | [C][O] S01, S04 | **P1** |
| BUILDING-003 | Afro-Brazilian old-town house (Isale) | same; facades `lgOld0–1` (`lgOld()`) | ~10 + roof | 342 | [C][O] S05 | P2 |
| BUILDING-004 | 1970s office block | same; facade `lgOffice` | ~10 + roof | 218 + 273 office plots | [C][O] S23, S24 | P2 |
| BUILDING-005 | Workshop / warehouse (incl. port sheds) | same; facade `lgWork`; port rows in `e2_build.js` → `fillBlock()` | ~10 + gable | 332 | [C][O] S04, S12 | P2 |
| BUILDING-006 | Glass office tower | `src/eko/e2_build.js` → `addBuilding()` / `lgBuilding()` with Port Lumen facades `glass0–5` (`src/p2.js` → `glassFacade()`) | 10 + roof | 28 | [C][O] S09, S10 | P2 |
| BUILDING-007 | Roof kit: rusty zinc hip and gable, flat parapet roof | `lgPilotBuilding()` / `lgBuilding()` (`pyr`, `prism`, `box` with `corr` texture) | 12–30 | ~4,570 | [C][O] S02 | P3 |
| BUILDING-008 | Facade add-ons: outside staircase, balconies, AC units, floor-slab lines, dust skirt, rebar columns | `lgPilotBuilding()` | 12 each | thousands | [C][O] S01 | P3 |
| BUILDING-009 | Lock-up shopfront strip (painted signs, shutters, goods) | `lgShop()` canvas, 5 variants; `plShopGeo()` | 2 | ~1,900 plots with shops [U: exact count not taken] | [C][O] S03 | P3 |
| BUILDING-010 | Container shop | `plDrawItem()` `k:'cont'` using `CONT_G` (`src/p3.js`, line 70) | ~60 | 754 | [C][O] S03 | P2 |
| BUILDING-011 | Compound wall with metal gate | `plDrawItem()` `k:'wall'` and `k:'gate'`; Ikoyi walls `e2_build.js` `WALLS` | 36–72 | 1,364 + 13 Ikoyi | [C][O] S08 | P2 |
| BUILDING-012 | Unfinished concrete frame (construction site) | `e2_build.js` → `CONSTRUCTION` loop | 36–60 | [U: count not taken] Lekki Strip | [C][O] S10 | P2 |
| BUILDING-013 | Water Town stilt house, walkways and jetty | `e2_build.js` → `ekoStilts()` | ~110 / house | ~40 houses [U: about 2 per 13 m on a 300 m spine, only where over water] | [C][O] S13 | **P1** |
| BUILDING-014 | Open market shed (corrugated roof on 4 posts, 2 tables of goods) | `e2c_streets.js` → `plMarkets()` → `plDrawItem()` `k:'shed2'` | ~110 | up to ~300 [U] | [C][O] S06, S07 | **P1** |
| BUILDING-015 | Mechanic / vulcanizer yard shed | `plPlot()` `type:'yard'` → `plDrawItem()` `k:'shed'` | ~70 | 129 | [C][O] S04 | P2 |
| BUILDING-016 | Gatehouse (Royal Ikoyi compounds) | `plDrawItem()` `k:'gatehouse'` | 36 | 13 [C] | [C] | P3 |
| BUILDING-017 | Low-detail far "shell" | `e2_build.js` → `ekoShell()` (instanced boxes) | 12 | 4,570 | [C][O] S02 (distance) | **Keep** |
| BUILDING-101 | Airport terminal and control tower | `e2_build.js` → `ekoLandmarks()` | ~150 | 1 | [C][O] S15 | P2 |
| BUILDING-102 | Masha Stadium | `ekoLandmarks()` | ~900 (36 boxes, 2 colours) | 1 | [C][O] S16 | P2 |
| BUILDING-103 | Arts Roundabout Theatre | `ekoLandmarks()` | ~400 | 1 | [C][O] S17 | P2 |
| BUILDING-104 | Interchange terminal canopies and footbridge | `ekoLandmarks()` | ~400 | 1 | [C][O] S18 | P2 |
| BUILDING-105 | University of Sabo gate | `ekoLandmarks()` | ~40 + canvas sign | 1 | [C][O] S19 | P3 |
| BUILDING-106 | Lekki Gate canopy (toll plaza) | `ekoLandmarks()` | ~60 | 1 | [C][O] S10 (edge) | P2 |
| BUILDING-107 | BRT station (island platform, canopy, sign) | `e4_transport.js` → `trBRTStatic()` | ~60 | 6 | [C][O] S29 | P2 |
| BUILDING-108 | Danfo park shelter and park sign | `trParksStatic()` | ~40 | 8 | [C][O] S21 | P3 |
| BUILDING-109 | Ferry jetty | `trBoatsStatic()` | ~150 | 2 | [C][O] S22 | P3 |

### 2.2 Vehicles and transport

| ID | Asset | Built by | Tri / copy | Copies | Evidence | Verdict |
|---|---|---|---|---|---|---|
| VEHICLE-001 | Danfo minibus: traffic, parked at crossroads, waiting at parks | `e4_transport.js` → `trDanfo()`; `e2c_streets.js` → `plDanfo()` | 252 (traffic) / 192 (static) | traffic pool shared; 37 scenes; 8 parks | [C][O] S01, S21, S26 | **P1** |
| VEHICLE-002 | BRT bus | `TRK.brt` → `vparts(VEH.bus)` (`src/p3.js` `VEH.bus`, shared with Port Lumen's bus) | 628 | 3 | [C][O] S29 | **P1** |
| VEHICLE-003 | Truck and fuel tanker (traffic and Apapa truck queue) | `trTruck()` | 276 / 248 | traffic + 27 queued | [C][O] S12, S30 | **P1** |
| VEHICLE-004 | Parked car (static, forecourts, yards) | `e2c_streets.js` → `plCar()` | 132 | 723 | [C][O] S01, S04 | **P1** |
| VEHICLE-005 | Traffic cars: saloon, two-tone, wagon (van), pickup, off-roader (SUV) | `src/p17.js` → `CAR_MAP` → `PL_CARS` (LowPoly Cars pack) | 2,126–3,978 body + 572–748 wheels | traffic pool | [C][O] S27, S28 | **Keep** |
| VEHICLE-006 | Taxi | saloon model + roof sign (`p17.js`, `VEH.taxi.extra`) | 2,470 | traffic | [C] | P2 |
| VEHICLE-007 | Police patrol car | `src/p8.js` → `makeCop()`: saloon body, black band, red and blue boxes | ~2,900 | up to 3 | [C][O] S32 | P2 |
| VEHICLE-008 | Keke (tricycle) with driver and passengers | `src/p18_rides.js` + `PL_RIDES.keke` | 4,535 / 5,532 (Low: about half) | traffic | [C][O] S33 | **Keep** |
| VEHICLE-009 | Okada and player motorbike (Honda) | `p18_rides.js` + `PL_RIDES.honda` | 1,945 / 2,439 | traffic + player | [C][O] S34, S35 | **Keep** |
| VEHICLE-010 | Static kekes and okadas in crossroads scenes | `plKeke()`, `plOkada()` | 144 / 96 | 30 scenes × 3 kekes, 31 × 4 okadas | [C][O] S01 | P3 |
| VEHICLE-011 | Lagoon ferry | `trBoatGeo('ferry')` | 108 | 1 | [C][O] S31 | P2 |
| VEHICLE-012 | Canoes with paddlers | `trBoatGeo('canoe'/'canoe2')`; tied-up canoes in `ekoStilts()` | 84 / 132 | 9 moving + 14 tied | [C][O] S13 | P2 |
| VEHICLE-013 | Parked airliner | `ekoLandmarks()` (cylinder fuselage, box wings) | ~100 | 1 | [C] (not in a screenshot) | P3 |
| VEHICLE-014 | Low-quality box car bodies (Low and Lite fallback) | `trVP()` with `model:null` | 784 | traffic on Low | [C] | **Keep** |

### 2.3 Characters

| ID | Asset | Built by | Tri / copy | Copies | Evidence | Verdict |
|---|---|---|---|---|---|---|
| CHARACTER-001 | Skinned people: player, pedestrians, danfo conductors, police on foot | `src/p10.js` → `chModel()` / `makePerson()`; data in `src/assets.html` (Quaternius "Ultimate Modular Men/Women", CC0) | 5,240–11,110 | Eko pedestrians 3/9/14 by quality; 8 conductors | [C][O] S35 | **P1** |
| CHARACTER-002 | Box figures: canoe paddlers, danfo door conductor, fallback riders | `e4_transport.js` → `trPerson()` | ~48 | 9 canoes + every traffic danfo | [C][O] S26 | P2 |
| CHARACTER-003 | Baked keke and okada riders | `PL_RIDES.r_*` (posed CHARACTER-001 models, simplified) | 259–1,493 | traffic | [C][O] S33, S34 | **Keep** |

### 2.4 Roads, infrastructure, water and vegetation

| ID | Asset | Built by | Tri / copy | Copies | Evidence | Verdict |
|---|---|---|---|---|---|---|
| ENVIRONMENT-001 | Roads, kerbs, lane markings, BRT lane paint | `e2_build.js` → `ekoRoads()`; `trBRTStatic()` | boxes and quads | all roads | [C][O] | **Keep** |
| ENVIRONMENT-002 | Road wear: sand edges, potholes | `plFurniture()` `k:'road'` | quads | low and developing districts | [C][O] S01 | **Keep** |
| ENVIRONMENT-003 | Open concrete gutters | `lgFurniture()` | 2 quads + box per segment | older districts | [C] | P3 |
| ENVIRONMENT-004 | Bridges: deck segments, barriers, median, piers, lamp posts | `ekoBridges()` | ~60 per 8 m segment | 3 bridges (≈ 1.4 km total) | [C][O] S14 | P2 |
| ENVIRONMENT-005 | Ground, district tints, laterite patches, beach, lawns | `ekoGround()`, `plFurniture()`, `LAWNS` | quads | city | [C][O] | **Keep** |
| ENVIRONMENT-006 | Water (lagoon, channel, ocean) | `ekoWater()` (shape meshes, Phong) | — | — | [C][O] | **Keep** |
| ENVIRONMENT-007 | Shade trees: "mango" and "almond" (low-poly blobs) | `plTree()` | 84 (High), 32 (Low) | ~1,100 + modern streets | [C][O] S01, S08 | P2 |
| ENVIRONMENT-008 | Palm tree | Port Lumen `palmGeo()` (`src/p8.js`), 2 variants; Low: `plTree()` palm | 336 | hundreds [U: count not taken] | [C][O] S08, S09 | P2 |
| ENVIRONMENT-009 | Hedges (Ikoyi) | `plDrawItem()` `k:'hedge'` | 12 | 13 compounds × 2 | [C] | P3 |
| ENVIRONMENT-010 | Ship-to-shore quay cranes | `ekoLandmarks()` | ~80 | 8 | [C][O] S11 | P2 |
| ENVIRONMENT-011 | Port container stacks (12 m boxes, 1–2 high) | `e2_build.js` `CONTAINERS` | 12–24 | up to 10 per port block | [C][O] S12 | P3 |
| ENVIRONMENT-012 | Marina sea wall, promenade and railings | `ekoGround()`, `ekoLandmarks()` | boxes | 90 railing posts | [C][O] S25 | P3 |
| ENVIRONMENT-013 | Stadium pitch | `ekoLandmarks()` (`M.pitch` canvas) | 2 | 1 | [C] | **Keep** |
| ENVIRONMENT-014 | Runway, apron and runway lights | `ekoLandmarks()` | boxes | 1 | [C] | **Keep** |

### 2.5 Street furniture and props

| ID | Asset | Built by | Tri / copy | Copies | Evidence | Verdict |
|---|---|---|---|---|---|---|
| PROP-001 | Rooftop water tank on a stand | `lgPilotBuilding()` / `lgBuilding()` (`cyl6` + box) | 36 | 1–3 per flat roof (thousands) | [C][O] S02 | P2 |
| PROP-002 | Petrol generator | `plDrawItem()` `k:'gen'`; `lgBuilding()` | 12 | 428 + older districts | [C][O] | P2 |
| PROP-003 | Electric pole, two crossarms, transformer, paper notice | `plPole()`; older poles in `lgChunkExtras()` | 36–70 | ~1,000+ [U: new-style pole count not taken separately] | [C][O] S01, S08 | P2 |
| PROP-004 | Power lines and service drops | `plWires()`, `plSag()` (line segments) | lines | everywhere | [C][O] | **Keep** |
| PROP-005 | Street light (expressway and arterial) | `lgChunkExtras()` `t:'light'` | 48 | 275 | [C][O] S12 | P3 |
| PROP-006 | Billboard on two poles (12.8 × 6 m face, double-sided) | `lgChunkExtras()` `t:'bill'`; ads atlas `lgAdAtlas()` | ~40 | 17 | [C][O] S08, S20 | P2 |
| PROP-007 | Umbrella kiosk | `lgChunkExtras()` `t:'kiosk'` | ~110 | 1 | [C] | P3 |
| PROP-008 | Roadside stall: umbrella, table, goods, stools | `plStall()`, `plUmbrella()` | 156 | 716 + 42 scenes | [C][O] S01, S03 | **P1** |
| PROP-009 | Tyre stack (vulcanizer) | `plDrawItem()` `k:'tyres'` | 24 each | 120 | [C][O] S04 | P3 |
| PROP-010 | Satellite dish, AC unit | `lgPilotBuilding()` | 12–24 | thousands | [C][O] | P3 |
| PROP-011 | Hand-painted signboards (canvas atlas, 8 texts) | `plHandAtlas()`, `plSign()` | 2 + post | 525 + yards | [C][O] S04 | **Keep** |
| PROP-012 | Painted wall notices ("THIS HOUSE IS NOT FOR SALE" …) | `plWallAtlas()` | 2 | on walls | [C] | **Keep** |
| PROP-013 | Bridge direction gantry signs | `lgBridgeSigns()` | ~40 | 6 | [C][O] S14 | **Keep** |
| PROP-014 | Park, BRT and jetty signs | `signMat()` planes | 2 | 16 | [C][O] S21, S22 | **Keep** |

**Totals:** 71 assets identified: 10 Priority 1, 27 Priority 2, 17 Priority 3, and 17 to keep.

---

## 3. Priority 1 replacements

These have the biggest effect on how the city looks: what fills the frame on every street, or what defines Lagos at a glance.

### BUILDING-001: Lagos apartment block (2-, 3- and 4-storey "flats")
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Lagos block of flats (walk-up apartment building) |
| 2 | Current file | `src/eko/e2c_streets.js` → `lgPilotBuilding()` and `PL_TYPE.two/flats/four`. Facade textures: `src/eko/e2b_look.js` → `lgApt(v)` (v = 0 plain, 1 balconies, 2 narrow windows + AC). |
| 3 | Purpose | The main residential building on Mainland streets. |
| 4 | Where | Mushin Lanes, Ajeg Town, Oyingbo, Isale, Masha Park, Interchange, Sabo Heights, Gadget Village. This is the commonest building in the game (2,298 copies). |
| 5 | Why replace | The building is a textured box with a painted window pattern. There is no depth: windows, burglar bars and balconies are flat paint on one face (S01, S24), except for a few code-added slabs and AC boxes. The same three facade textures repeat across 2,298 buildings, so whole streets look tiled. |
| 6 | Ideal replacement | A modular kit, not single buildings:<br>• ground floor with a recessed entrance, a metal door with burglar-proof bars, and lock-up shop openings with roller shutters (optional module);<br>• typical floor with 2–3 recessed window bays with crossed or diamond burglar bars, and small projecting balconies with a solid low wall or bars;<br>• exterior or stairwell module: open concrete stair with a rail, or a stair core with a breeze-block (decorative perforated block) screen;<br>• parapet roof module with a low wall and drip edge.<br>Style: rendered concrete-block walls with visible floor-slab edges and window hoods or sills. Some blocks should be unfinished: bare grey block on the top floor and rebar sticking up.<br>Built in Lagos from the 1970s to now; 2–4 storeys; not Mediterranean, not North African, not Latin American favela. |
| 7 | Visual style | Low-poly, flat-shaded, with colour by face or a palette texture (Section 8.4). It must accept a tint (paint colour per building), so wall faces need their own material or a near-white colour. Paint is faded: pastel cream, pale blue, light green, pink. |
| 8 | Scale | Floor height **3.2 m**. Width per bay about 3–4 m. Plot widths are **6–17 m**, and building depth is capped at **13–14 m** (`cap`). Heights: 2 floors = 6.7 m, 3 floors = 9.9 m, 4 floors = 13.1 m (floors × 3.2 + 0.3). |
| 9 | Polygon budget | Per module **≤ 150 tris** (LOD0) and **≤ 60** (LOD1). A whole 3-floor, 4-bay building **≤ 1,200 tris** LOD0 and **≤ 400** LOD1. Hundreds are in view in Mushin on Low, so the Low version must stay **≤ 400**. |
| 10 | Texture | None required; colour by face is preferred. If a palette texture is used: **≤ 256×256**, flat colour swatches only (it is baked to vertex colour; Section 8.4). |
| 11 | Formats | glTF 2.0 "separate" (`.gltf` + `.bin` + PNG/JPG). FBX 7.x is accepted as a second choice. One file per module, or one file with named nodes per module. |
| 12 | Animation | None. |
| 13 | Collision | Not needed from the model. The game uses the building's box footprint. Overhangs (balconies) may go up to 1.3 m past the footprint toward the street. |
| 14 | Variations | At least **3 facade styles × 2 window types**, plus shop and non-shop ground floors, plus finished and unfinished tops. |
| 15 | Integration | • Footprints vary per plot, so the kit must **repeat bays horizontally and stack floors vertically**. Fixed whole buildings can't fill the plots.<br>• The street-facing side must be identifiable; the code builds the front toward −s·z.<br>• Must not change the plot planner's random draws (Section 11).<br>• Night windows are currently an emissive map on the facade texture; a modelled kit needs another way to light windows at night, or loses lit windows.<br>• Shares chunk-build time (about 3 ms per frame). |

### BUILDING-002: Bungalow, duplex and compound house
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Single-storey bungalow ("face-me-I-face-you" rooming house), two-storey duplex, and walled compound house |
| 2 | Current file | `src/eko/e2c_streets.js` → `PL_TYPE.bung` and `two` (facade `lgHouse`), drawn by `lgPilotBuilding()`. Ikoyi and Lekki houses in `e2_build.js` → `fillBlock()` (styles `luxury`, `estate`). |
| 3 | Purpose | The commonest low building: a family home or rooming house behind a compound wall. |
| 4 | Where | Every Mainland district. Royal Ikoyi and Lekki Strip use the same facade for villas (1,352 copies). |
| 5 | Why replace | A box with one texture of grilled windows and a pyramid or prism roof (S04, S01). It doesn't read as Lagos at street level: no verandah, no porch columns, no louvre windows, and no front step. The same facade is used for Mushin rooming houses and Ikoyi villas, so it can't tell the districts apart. |
| 6 | Ideal replacement | Two families:<br>**(a) Mainland bungalow and rooming house:** long, single storey, rendered block walls, a central corridor door, louvred or "burglar-proof" barred windows, a small front verandah on 2–4 square columns, a rusty corrugated zinc hip roof with overhang, and a raised plinth with 1–2 steps.<br>**(b) Duplex or villa (Ikoyi, Lekki, Masha Park):** 2 storeys with a hip roof (tile-red or dark aluminium "step-tile" sheet), a porch with columns, a balcony over the porch, larger windows, and a garage or carport.<br>Not American suburban, not Mediterranean villa, not a thatched "African hut" (inaccurate for Lagos). |
| 7 | Visual style | Low-poly and flat-shaded; tintable walls (paint colour per building); roof colour from code (rust or tile palette). |
| 8 | Scale | Bungalow: 1 floor × 3.2 m (eaves about 3.5 m), width 6–16 m, depth ≤ 17 m. Duplex: 2 × 3.2 m, depth ≤ 13 m; villa footprints 16–24 m. |
| 9 | Polygon budget | Bungalow **≤ 600 tris** (LOD1 ≤ 200). Duplex or villa **≤ 1,000** (LOD1 ≤ 350). |
| 10 | Texture | None, or a palette ≤ 256² (Section 8.4). |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None. |
| 13 | Collision | Footprint box only. The verandah can be up to 2 m deep in front of the footprint. |
| 14 | Variations | Bungalow: 3 lengths (about 8, 12 and 16 m) or a repeatable middle bay. Duplex: 3. Villa: 2–3. |
| 15 | Integration | Same as BUILDING-001: plot-fitted footprints and the street side. The roof is currently chosen by code (hip 55% / gable); a model with its own roof must leave the roof choice to the model. |

### BUILDING-013: Water Town stilt house (lagoon community)
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Lagoon stilt house with plank walkway and canoe landing |
| 2 | Current file | `src/eko/e2_build.js` → `ekoStilts()` |
| 3 | Purpose | The whole fabric of the Water Town district (inspired by Makoko), which sits on the lagoon. |
| 4 | Where | Water Town (x 60–380, z −300 to −150), over water along a 300 m walkway spine. |
| 5 | Why replace | Each house is one painted box on four thin posts with a tilted metal sheet (S13). From the shore it reads as a row of crates. This is one of the most recognisable places in Lagos, and it should be shown with care and dignity, which the current boxes can't do. |
| 6 | Ideal replacement | Timber stilt houses on many thin wooden piles:<br>• walls of weathered planks (vertical or horizontal), small window openings with wooden shutters, and a door onto a small plank porch;<br>• low-pitched rusty corrugated roofs, some with patches;<br>• variety: 1 room, 2 rooms, and a house with a small front deck;<br>• plank walkway segments and a ladder down to the water.<br>Avoid anything that dramatises poverty (rubbish, broken walls as the main feature). Show it as a lived-in fishing community: drying nets, hung clothes and a canoe at the door are good details. |
| 7 | Visual style | Low-poly, flat-shaded; brown, grey and faded wood colours with rusty roofs. |
| 8 | Scale | House 5–7.5 m wide, 5–7 m deep, walls 2.6–3.4 m high. The floor is **1.15 m above water** (the walkable deck height in code); piles go about 1 m below the water line. |
| 9 | Polygon budget | **≤ 500 tris** per house (LOD1 ≤ 150). Walkway segment ≤ 40. |
| 10 | Texture | None, or a palette ≤ 256². |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None. |
| 13 | Collision | Not from the model. The code makes the floor and walkways walkable (`DECKS` rectangles) and blocks the house box. The model floor must be a flat rectangle at deck height. |
| 14 | Variations | 4–5 houses, 2 walkway lengths, 1 jetty. |
| 15 | Integration | Floor height must match `DECKS` y = 1.15 m. The placement code sets the footprint size, so the houses will be scaled to it. |

### BUILDING-014: Open market shed (Isale Market, Oyingbo Market)
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Market stall shed / "lock-up" market row |
| 2 | Current file | `src/eko/e2c_streets.js` → `plMarkets()` → `plDrawItem()` `k:'shed2'` |
| 3 | Purpose | Fills the two market landmarks. |
| 4 | Where | Isale Market (−100, 650; 130 × 100 m) and Oyingbo Market (760, −330; 170 × 110 m). |
| 5 | Why replace | Hundreds of identical sheds in a perfect grid: four posts, a flat tilted sheet and two tables with coloured blocks for goods (S06, S07). It reads as a car park, not a Lagos market, which is dense, layered and full of goods, sacks, basins and umbrellas. |
| 6 | Ideal replacement | A market kit:<br>• **(a)** open shed row: steel or timber posts, rusty corrugated roof, 2–4 bays with wooden tables;<br>• **(b)** lock-up stall row: concrete-block stalls with metal shutters, some half open, with goods spilling out;<br>• **(c)** goods props as separate pieces: piled tomatoes and peppers in enamel basins, yam tubers, sacks of rice or garri, stacked plastic buckets, bales of fabric, hanging bags and shoes;<br>• **(d)** big market umbrellas and tarpaulin shades on poles. |
| 7 | Visual style | Low-poly, flat-shaded, saturated goods colours on dusty, rusty structures. |
| 8 | Scale | Current slot: **7 × 5.2 m**, posts 2.8 m, on an 8.5–10 m grid. Table height 0.85 m. |
| 9 | Polygon budget | Shed **≤ 300 tris** (LOD1 ≤ 100). Each goods prop ≤ 60. A whole dressed bay ≤ 600. |
| 10 | Texture | None, or a palette ≤ 256². |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None. |
| 13 | Collision | Not from the model. The code blocks the 4 posts and 2 table strips; the model should keep the aisles clear. |
| 14 | Variations | 3 sheds, 2 lock-up rows, 10+ goods props. |
| 15 | Integration | Up to about 300 copies near each other means most of a market is in view at once, so **LOD1 is required**. Goods colours are currently code-picked; models with goods baked in are fine. |

### VEHICLE-001: Danfo minibus
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Danfo (yellow commercial minibus) |
| 2 | Current file | Traffic: `src/eko/e4_transport.js` → `trDanfo()` (`TRK.danfo`). Parked: `src/eko/e2c_streets.js` → `plDanfo()`. Park danfos use the traffic one. |
| 3 | Purpose | The symbol of Lagos transport. It is in traffic and parked at crossroads, and the player can ride one from danfo parks (board, pay, ride, "Owa o!"). |
| 4 | Where | All Mainland districts; 37 crossroads scenes; 8 parks. Not on modern-district side streets. |
| 5 | Why replace | A 252-triangle box: one yellow block, one dark window band and two stripes (S26, S01). The conductor is a box figure. It has no windscreen shape, wheel arches, bumpers, sliding door or lights. |
| 6 | Ideal replacement | A forward-control (cab-over) minibus of the late-1970s to 1990s European type that Lagos danfos are based on:<br>• flat front with a split windscreen, rounded corners and a short overhang;<br>• **yellow with two black horizontal stripes** along the sides;<br>• open sliding side door on the **right (kerb) side**;<br>• bench seats visible through the windows;<br>• a roof rack (optional cargo);<br>• dents, mismatched panels and a hand-painted slogan area.<br>**No real manufacturer badges or logos.** Must not be a school bus, an American van or a modern Toyota HiAce-style long-nose van as the main variant (a HiAce-style "korope" variant is a good extra; see NEW-012). |
| 7 | Visual style | Low-poly, flat-shaded; yellow body as a "paint" material (recolourable). |
| 8 | Scale | Current physics: **length 4.7 m, width 2.0 m**, height about 2.35 m (2.6 m with rack), wheel radius 0.36 m. |
| 9 | Polygon budget | **LOD0 ≤ 2,500 tris**, **LOD1 (Low) ≤ 900**. Many are on screen in Mushin; the danfo is one draw call (instanced). |
| 10 | Texture | None, or a palette ≤ 512² baked to vertex colour. Stripes must be geometry or a palette colour, not a decal. |
| 11 | Formats | glTF 2.0 separate (preferred; works with `tools/rides/conv.js` as is); FBX second (`tools/cars/conv_cars.html`). |
| 12 | Animation | No moving parts needed (traffic wheels don't spin). The door is modelled open. |
| 13 | Collision | Not from the model (an oriented box from length and width). |
| 14 | Variations | 2–3: clean; battered; a variant with roof cargo. Colour stays yellow and black. |
| 15 | Integration | • Must fit 4.7 × 2.0 m, or the physics sizes change.<br>• A **conductor** hanging at the door and a **driver** are needed: baked posed characters like the keke riders (CHARACTER-003), or supplied with the model.<br>• It is the player's ride vehicle, so the camera follows it closely. |

### VEHICLE-002: BRT bus
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | BRT rigid city bus |
| 2 | Current file | `src/p3.js` → `VEH.bus` (box parts), used by `TRK.brt` in `e4_transport.js`. **Shared with Port Lumen's city bus.** |
| 3 | Purpose | Runs the BRT line (Interchange → Carter Bridge → Isale → Ikoyi → Marina → Lekki Gate). The player can board it. |
| 4 | Where | The BRT lane and 6 stations. |
| 5 | Why replace | A blue box with a window band and a white stripe (S29). No doors, wheel arches, mirrors or front shape. |
| 6 | Ideal replacement | A modern 12 m low-floor city bus:<br>• two or three doors on the right side;<br>• a large windscreen with a route display;<br>• rear engine;<br>• a livery area in a single body colour (currently blue, `#1f56b8`) with a white or light band.<br>**No real operator names or logos** (no LAMATA, Primero or similar); a generic "BRT" text is acceptable. |
| 7 | Visual style | Low-poly, flat-shaded, recolourable body ("paint"). |
| 8 | Scale | Current: **length 11 m, width 2.5 m**, about 3.2 m tall, wheel radius 0.55 m. |
| 9 | Polygon budget | LOD0 **≤ 3,500**, LOD1 **≤ 1,200**. |
| 10 | Texture | None, or a palette ≤ 512². |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None required. Separate wheel meshes are optional; they would allow spinning if the bus is ever drivable. |
| 13 | Collision | Not from the model. |
| 14 | Variations | 1 (Eko). |
| 15 | Integration | Because `VEH.bus` is shared, swapping it changes Port Lumen's bus too, unless a separate Eko-only definition is added. Decide this before sourcing (Section 11). |

### VEHICLE-003: Container truck and fuel tanker
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Articulated container truck and petrol tanker (Apapa port traffic) |
| 2 | Current file | `src/eko/e4_transport.js` → `trTruck(B, tank)` (`TRK.truck`, `TRK.tanker`; queue in `trQueueInit()`) |
| 3 | Purpose | Port traffic, and the long queue of waiting trucks on the Apapa road (27 trucks), a well-known Lagos scene. |
| 4 | Where | Port of Eko, the Apapa road, Workshop Quarter and Oyingbo arterials. |
| 5 | Why replace | Box cab plus box or cylinder body (S30, S12). It doesn't read as a Lagos port truck. |
| 6 | Ideal replacement | **(a)** Older European-style cab-over tractor (flat-front cab, bull bar, a little rust) pulling a **flatbed trailer carrying a 20 ft or 40 ft shipping container**.<br>**(b)** Same cab with a **fuel tanker** trailer (cylindrical tank with a ladder and a walkway on top, "INFLAMMABLE" text).<br>**(c)** Optional rigid "trailer" (tipper with sand) for Workshop Quarter.<br>No real oil-company or shipping-line logos. |
| 7 | Visual style | Low-poly, flat-shaded; recolourable cab ("paint"). The container colour can be a separate paint channel [U: the code supports one paint colour per model today]. |
| 8 | Scale | Current physics: **length 8.2 m, width 2.5 m**. An articulated rig is about 16 m; this needs a physics change, or a rigid 8–10 m version (Section 11). |
| 9 | Polygon budget | LOD0 **≤ 3,000**, LOD1 **≤ 1,000**. |
| 10 | Texture | None, or a palette ≤ 512². |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None (the queue is static, and traffic wheels don't spin). |
| 13 | Collision | Not from the model. |
| 14 | Variations | 2 cabs × (container, tanker, tipper). |
| 15 | Integration | Length is the main risk: the queue spacing (`trQueueStatic`) and traffic lanes assume 8.2 m. |

### VEHICLE-004: Parked car (static scenery)
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Parked saloon car (scenery, not drivable) |
| 2 | Current file | `src/eko/e2c_streets.js` → `plCar()` (`old` flag: rusty with a wheel off) |
| 3 | Purpose | Cars parked in forecourts, compounds and mechanic yards. |
| 4 | Where | 723 across the low and developing districts. |
| 5 | Why replace | Two boxes and four wheels (S01, S04). Next to the modelled traffic cars, the parked ones look like placeholders, and there are more of them than any other vehicle. |
| 6 | Ideal replacement | Very-low-poly versions of the cars Lagos actually parks:<br>• late-1990s to 2000s Japanese saloons (Corolla or Camry-like);<br>• older European saloons;<br>• a mid-size SUV;<br>• a "rejected" car in a mechanic yard (no wheels, on blocks, bonnet open).<br>No badges. |
| 7 | Visual style | Low-poly, flat-shaded; recolourable body. |
| 8 | Scale | Current: 4.3 m long × 1.8 m wide × about 1.6 m tall. The plot slot reserves 4.6 × 2.2 m. |
| 9 | Polygon budget | **≤ 300 tris** LOD0, **≤ 120** LOD1. Many are on screen; triangles add up because these are merged, not instanced. |
| 10 | Texture | None. |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None. |
| 13 | Collision | Not from the model (the code blocks 4.6 × 2.2 m). |
| 14 | Variations | 4 bodies + 1 yard wreck. |
| 15 | Integration | Must stay inside the 4.6 × 2.2 m slot. The existing traffic car models (VEHICLE-005, about 2,000–4,000 tris) are too heavy for 700 static copies; that's why a separate low version is needed. |

### CHARACTER-001: People (pedestrians, conductors, police on foot, player)
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Lagos pedestrian and character set |
| 2 | Current file | `src/assets.html` (`window.PL_CHARS`, 21 models + `_am`/`_aw` animation sets); loader `src/p10.js` → `chModel()`, `chInstance()`, `makePerson()`; pool `PED_POOL`; converter `tools/conv3.html` (FBX). |
| 3 | Purpose | Everyone you see on foot, plus the player's character and outfits sold in the clothing store. |
| 4 | Where | Every district; danfo parks (conductors); police on foot. |
| 5 | Why replace | The set is a fantasy and adventure pack: Spacesuit, King, Witch, Medieval, Sci-fi, Soldier, SWAT, Adventurer and Punk. Several of these are **in the pedestrian pool** (`m_swat`, `w_witch`, `m_king`, `w_scifi`), so a witch or a king can walk down a Mushin street. There is no Nigerian clothing at all, and skin tones and hair don't reflect a Lagos crowd. |
| 6 | Ideal replacement | Everyday Lagos people in low-poly style, in a range of ages, skin tones (mostly dark), hairstyles and body types:<br>• men in shirt and trousers;<br>• men in kaftan or senator suit;<br>• men in agbada with a fila cap (occasional, formal);<br>• women in ankara-print dresses or a wrapper with a blouse;<br>• women in buba and iro with a gele (formal);<br>• office workers;<br>• secondary-school pupils in uniform;<br>• market women;<br>• okada and keke riders (often with a reflective vest);<br>• danfo conductors (shirt, a towel on the shoulder, cash in hand);<br>• police on foot (generic dark uniform, **no real insignia**);<br>• older men and women.<br>Respectful, not caricatured; no "tribal" costume clichés. |
| 7 | Visual style | Low-poly, flat-shaded, colour by vertex palette (like the current pack); about 1.78 m tall for men. |
| 8 | Scale | Height 1.6–1.85 m. Model units are converted; the current pack is scaled by 1.78/188. |
| 9 | Polygon budget | **≤ 5,000 tris** each (current: 5,240–11,110). Up to 14 pedestrians plus the player, police and conductors are on screen. |
| 10 | Texture | None, or a palette texture (colour per vertex); no photo textures. |
| 11 | Formats | **FBX**, rigged and skinned, using the **same skeleton** as the current pack, or a retargetable humanoid with clean bone names (Section 8.6). |
| 12 | Animation | Required: **Idle, Walk, Run, Wave, Interact, HitRecieve, Punch_Right, Punch_Left, Kick_Right, Sword_Slash, Gun_Shoot, Idle_Gun_Pointing, Death, Roll** (14 clips; names are used in code). Useful additions: Sit, Talk, Carry_on_head. |
| 13 | Collision | Not from the model (capsule in code). |
| 14 | Variations | At least **12 men and 12 women**, ideally modular (head, top, bottom, accessory) for more combinations. |
| 15 | Integration | This is the hardest swap (Section 11): the animation sets are shared per gender and keyed by bone name; seated poses (riders) are worked out from named bones (`UpperLegL/R`, `LowerArmL/R`, `Hips`, and so on). Riders are baked from these models. Outfits are also sold in the store (`CHAR_INFO`, `OUTFIT_PRICE`), and Port Lumen uses them too. |

### PROP-008: Roadside stall
| # | Field | Specification |
|---|---|---|
| 1 | Asset name | Roadside trader's stall (umbrella, table, goods, stools) |
| 2 | Current file | `src/eko/e2c_streets.js` → `plStall()`, `plUmbrella()`; also inside crossroads scenes in `plFurniture()` |
| 3 | Purpose | Street trade in forecourts and at junctions. |
| 4 | Where | 716 forecourts and 42 crossroads scenes, mostly in Mushin, Ajeg, Oyingbo, Isale and the Interchange. |
| 5 | Why replace | An 8-sided cone on a stick, a brown box table and coloured blocks (S01, S03). The umbrella shape is right, but nothing says what is being sold. |
| 6 | Ideal replacement | A kit of Lagos roadside trade:<br>• big two-tone beach umbrella (generic, **no telecom or drinks branding**);<br>• wooden table with goods: provisions (tins, sachets, bottles), fruit (oranges, pineapples, bananas), phone accessories, or snacks;<br>• glass display box (for bread or snacks);<br>• plastic chairs and stools;<br>• cool box;<br>• a "pure water" (sachet) bag pile;<br>• optional wheelbarrow stand.<br>Food stalls are a separate item (NEW-005). |
| 7 | Visual style | Low-poly, flat-shaded, bright goods colours. |
| 8 | Scale | Umbrella about 3.4 m across and 2.9 m high. Table 1.8 × 0.9 × 0.85 m. The slot reserves 3.4 × 2.2 m. |
| 9 | Polygon budget | **≤ 400 tris** per stall LOD0, **≤ 120** LOD1. Hundreds are in streaming range. |
| 10 | Texture | None. |
| 11 | Formats | glTF 2.0 separate; FBX second. |
| 12 | Animation | None. |
| 13 | Collision | Not from the model (the code blocks the table). |
| 14 | Variations | 4–6 goods sets, 3 umbrella colour pairs (colour can be code-tinted if the umbrella is a paint material). |
| 15 | Integration | Must fit the 3.4 × 2.2 m slot. |

---

## 4. Priority 2 replacements

Useful improvements to immersion and to particular districts. Each table gives the 15 fields in compact form.

### BUILDING-003: Afro-Brazilian old-town house (Isale)
| Field | Specification |
|---|---|
| Name / file | Brazilian-style colonial house (Lagos Island "Brazilian Quarter" type); `e2c_streets.js` `PL_TYPE.old`, facades `e2b_look.js` `lgOld()` |
| Purpose / where | Old-town plots in Isale Market (421 plots, 342 buildings) |
| Why | The facade texture (arched windows, green or brown louvred shutters, cornices) is the best of the kit, but it is flat paint on a box (S05). It needs real depth: arches, pilasters, a cornice and balconies. |
| Ideal | 2–3 storey house in the style of 19th-century returnee ("Agudà") architecture: symmetrical facade, arched or eared window surrounds, louvred wooden shutters, pilasters, an ornamental cornice, a balcony with a balustrade over the door, and a hip roof of corrugated sheet. Ground floor often a shop. Weathered pastel render. Not Portuguese tiles, not a Caribbean pastel copy. |
| Style | Low-poly, flat-shaded; tintable walls, shutters in a separate colour |
| Scale | Floor height **3.6 m**; width 7–11 m; depth ≤ 13 m; 2–3 floors |
| Budget | ≤ 1,500 tris LOD0, ≤ 500 LOD1 |
| Texture | None, or a palette ≤ 256² |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Footprint box |
| Variations | 3 facades × 2 heights |
| Integration | As BUILDING-001: plot-fitted width; the street side is close to the road (set-back 0.4–1.4 m) |

### BUILDING-004: 1970s office block
| Field | Specification |
|---|---|
| Name / file | Mid-rise concrete office building; `PL_TYPE.office`, facade `lgOffice()` |
| Purpose / where | Gadget Village, Sabo Heights, Interchange, Masha Park (491 buildings) |
| Why | A box with strip windows and painted sun fins (S23). The vertical sun fins and deep window reveals that define this Lagos building type are missing. |
| Ideal | 4–6 floor reinforced-concrete office block, 1970s–80s: deep horizontal concrete sun-shade fins or a vertical fin screen, recessed strip windows, a ground-floor entrance canopy, an exposed stair or lift core with a breeze-block screen, and rooftop water tanks or AC plant. |
| Style | Low-poly, flat-shaded; tintable concrete or render colour |
| Scale | Floor height 3.25 m; 4–6 floors (13.3–19.8 m); width 16–26 m; depth ≤ 16 m |
| Budget | ≤ 1,800 LOD0, ≤ 600 LOD1 |
| Texture | None, or a palette ≤ 256² |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Footprint box |
| Variations | 3 |
| Integration | Plot-fitted; night windows (see BUILDING-001 field 15) |

### BUILDING-005: Workshop, warehouse and port shed
| Field | Specification |
|---|---|
| Name / file | Single-storey industrial shed; `PL_TYPE.work`, facade `lgWork()`; port rows `e2_build.js` (`port` style) |
| Purpose / where | Workshop Quarter, Oyingbo, Port of Eko, Apapa road (332) |
| Why | A box with painted shutters and high windows, plus a prism roof (S12). Port warehouses look the same as a small Mushin workshop. |
| Ideal | **(a)** Small workshop: block walls, 2–3 roller-shutter bays, a lean-to or gable corrugated roof, a signboard. **(b)** Port warehouse: long steel portal-frame shed (40–70 m), corrugated cladding, big sliding doors, roof vents. |
| Style | Low-poly, flat-shaded; tintable |
| Scale | Workshop 5.2–7 m tall, 10–20 m wide. Port shed 40–70 × 24–34 m, 9–13 m tall. |
| Budget | Workshop ≤ 600; port shed ≤ 1,000; LOD1 at a third |
| Texture | None, or a palette ≤ 256² |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Footprint box |
| Variations | 2 workshops, 2 port sheds |
| Integration | Port sheds up to 70 m exceed the ±32.7 m limit of the current conversion format (Section 8.3) |

### BUILDING-006: Glass and concrete towers (Marina Towers)
| Field | Specification |
|---|---|
| Name / file | High-rise office tower; `e2_build.js` `STYLE.towers` with Port Lumen `glass0–5` facades |
| Purpose / where | Marina Towers (CBD skyline), some Ikoyi compounds (28 towers) |
| Why | Plain boxes with a glass-grid texture in purple, blue and black (S09). It reads as a generic Gulf or US downtown; there is no Lagos skyline character. |
| Ideal | 3–4 distinct towers in the spirit of Lagos Marina and Victoria Island. Each is fictional, not a copy of a real building:<br>• a 1970s–80s concrete-frame tower with a strong grid and recessed windows;<br>• a stepped tower with a crown or helipad;<br>• a modern curtain-wall tower with a sloped top;<br>• a podium-and-tower with a banking-hall base. |
| Style | Low-poly; colour by face; glass as a dark blue-green colour. |
| Scale | 40–120 m tall; 22–34 m footprint |
| Budget | ≤ 2,000 LOD0, ≤ 500 LOD1 (they are seen from far away) |
| Texture | None, or a palette ≤ 512² |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Footprint box |
| Variations | 4 |
| Integration | **Height exceeds the ±32.7 m conversion limit** (Section 8.3). Night window glow currently comes from the facade texture. The towers also appear in the far skyline shell (BUILDING-017), so near and far must look alike. |

### BUILDING-010: Container shop
| Field | Specification |
|---|---|
| Name / file | Shipping-container shop; `plDrawItem()` `k:'cont'` with `CONT_G` (`src/p3.js`) |
| Purpose / where | Forecourts in low and developing districts (754) |
| Why | A plain coloured box with a dark rectangle opening, a counter box and a sheet awning (S03). The idea is right; the model has no corrugation, doors or goods. |
| Ideal | A 20 ft container converted into a shop: one long side cut open with folded-back doors or a welded frame with a burglar-proof grille, a counter, shelves of goods inside, a sloping corrugated awning on two poles, and a signboard over the opening (the code supplies the sign). Some faded and rusty. |
| Style | Low-poly, flat-shaded; recolourable container ("paint") |
| Scale | **6.1 × 2.44 × 2.6 m** (20 ft container); awning about 6.4 × 1.8 m |
| Budget | ≤ 500 LOD0, ≤ 150 LOD1 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Box (code) |
| Variations | 3 (provisions, phone accessories, barber or salon) |
| Integration | The opening must face the street (the code rotates by plot side `s`). `CONT_G` is shared with Port Lumen's containers; add a new item rather than replacing `CONT_G`. |

### BUILDING-011: Compound wall and metal gate
| Field | Specification |
|---|---|
| Name / file | Perimeter wall and gate kit; `plDrawItem()` `k:'wall'`, `k:'gate'`; Ikoyi `WALLS` in `e2_build.js` |
| Purpose / where | 1,364 compounds in Mainland districts plus 13 in Royal Ikoyi |
| Why | Flat slab walls and a gate of two dark rectangles (S08). In Lagos, the wall and gate are the street face of most homes, and they're very recognisable. |
| Ideal | A modular kit:<br>• rendered block wall panel (2.0–2.5 m) with a coping strip;<br>• wall with a breeze-block upper band;<br>• square pillars with caps;<br>• **steel double gate** (sheet metal, pressed patterns or vertical bars, painted dark green, blue, black or maroon) with a pedestrian wicket gate;<br>• high-security variant (3 m, coiled razor wire on top) for Ikoyi and Lekki.<br>Painted notices are added by code. |
| Style | Low-poly; tintable wall; gate as a separate colour |
| Scale | Wall 2.0–2.5 m high (3 m Ikoyi), 0.25 m thick; gate opening **3.6 m** (7 m in Ikoyi); pillars 0.45 m |
| Budget | Wall panel ≤ 24 per 4 m; gate ≤ 300; pillar ≤ 24 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | Optional: gate leaves as separate nodes, for opening later |
| Collision | Code (thin boxes) |
| Variations | 3 gates, 2 walls, 1 high-security |
| Integration | Walls are stretched to plot width, so the panels must tile horizontally. |

### BUILDING-012: Unfinished building and construction site
| Field | Specification |
|---|---|
| Name / file | Uncompleted concrete frame; `e2_build.js` `CONSTRUCTION`; rebar on roofs in `lgPilotBuilding()` |
| Purpose / where | Lekki Strip (estate style, 15% of slots) and unfinished upper floors citywide |
| Why | Bare slabs on posts (S10). Unfinished buildings are a real, everyday sight in Lagos, but here they read as a car-park frame. |
| Ideal | 2–4 storey reinforced-concrete frame: columns with rebar sticking out, slabs, some block infill on the lower floor, wooden props under the slabs, a sand heap, stacked cement blocks and a cement-mixer drum. Respectful (no squalor). |
| Style | Low-poly, grey concrete |
| Scale | Floor height 3.2 m; footprint 11–15 m |
| Budget | ≤ 1,200 LOD0, ≤ 400 LOD1 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Footprint box [U: construction sites currently have no blocker; check `e2_build.js` line 209] |
| Variations | 2 frames + props |
| Integration | — |

### BUILDING-015: Mechanic and vulcanizer yard
| Field | Specification |
|---|---|
| Name / file | Roadside mechanic shed; `plPlot()` `type:'yard'` → `k:'shed'`, `k:'tyres'`, `k:'car'` |
| Purpose / where | 129 yards, mostly in Workshop Quarter and Mushin |
| Why | Four posts and a flat sheet over a box (S04). |
| Ideal | Open-sided shed of timber or steel posts with a sloping corrugated roof, a workbench with tools, an air compressor, a car jack, engine parts on the ground, oil drums, a tyre rack, and a battery-charging corner. Pairs with VEHICLE-004's yard wreck. |
| Style | Low-poly, flat-shaded |
| Scale | Shed up to 7 × 4.5 m, 3.2 m high |
| Budget | ≤ 600 including props |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Code (posts) |
| Variations | 2 |
| Integration | — |

### BUILDING-101: Airport terminal and control tower
| Field | Specification |
|---|---|
| Name / file | International terminal; `e2_build.js` `ekoLandmarks()` (airport block) |
| Purpose / where | Eko International Airport (spawn point and travel desk, 985, −760) |
| Why | A glass box under a slab, a cylinder tower and a cylinder-and-box plane (S15). This is the first thing the player sees on arrival. |
| Ideal | A fictional 1970s modernist terminal: long low concourse, a strong concrete roof edge or a folded-plate canopy, a glazed front, an entrance canopy with columns, and a separate control tower with a flared cab. Not a copy of any real airport. |
| Style | Low-poly |
| Scale | Terminal about 170 × 34 m footprint, 15 m tall; tower about 30 m |
| Budget | ≤ 4,000 terminal, ≤ 800 tower |
| Texture | None, or a palette ≤ 512² |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Code (`blockerC` boxes; the model must keep the 170 × 34 m footprint) |
| Variations | 1 |
| Integration | Size exceeds ±32.7 m (Section 8.3); the spawn and desk are in front of the terminal. |

### BUILDING-102: Masha Stadium
| Field | Specification |
|---|---|
| Name / file | Football stadium; `ekoLandmarks()` |
| Purpose / where | Masha Park (−980, −150) |
| Why | A ring of 36 alternating green and white boxes (S16). |
| Ideal | 1960s–70s concrete bowl stadium: raked stands, a cantilevered roof over one side, floodlight towers, entrance ramps and turnstile gates. Fictional design. |
| Style | Low-poly |
| Scale | Outer about 150 × 120 m; stands 16 m; pitch 70 × 46 m (kept) |
| Budget | ≤ 5,000 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Code (18 blocker boxes in a ring) |
| Variations | 1 |
| Integration | Size limit (Section 8.3) |

### BUILDING-103: Arts Roundabout Theatre
| Field | Specification |
|---|---|
| Name / file | National-theatre-style performance hall; `ekoLandmarks()` |
| Purpose / where | Arts Roundabout (−860, 70) |
| Why | Two cylinders and a cone on 16 posts (S17). |
| Ideal | A fictional landmark evoking a round 1970s hall with a broad folded "hat" roof, a ring of external columns, a raised podium with steps and ramps, and a forecourt. Must be **inspired by, not a copy of,** any real Lagos building. |
| Style | Low-poly |
| Scale | About 48 m across, 20 m high |
| Budget | ≤ 3,000 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Code (48 × 48 m box) |
| Variations | 1 |
| Integration | Size limit (Section 8.3) |

### BUILDING-104: Interchange terminal and footbridge
| Field | Specification |
|---|---|
| Name / file | Bus interchange canopies and a pedestrian bridge; `ekoLandmarks()` |
| Purpose / where | Interchange (−430, −385) |
| Why | Flat blue slabs on thin posts (S18). |
| Ideal | Modular bus-terminal canopy (steel columns, a curved or butterfly roof, bay numbers, benches, a kiosk) and a steel **pedestrian footbridge** with stairs at both ends and a covered walkway (an icon of Lagos expressways). |
| Style | Low-poly |
| Scale | Canopy module 16 × 16 m, 7.2 m high; footbridge 40 m span, deck at 7 m |
| Budget | Canopy module ≤ 400; footbridge ≤ 1,500 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Code |
| Variations | 1 canopy module, 1 footbridge |
| Integration | The footbridge can also be reused as NEW-008. |

### BUILDING-106: Lekki toll plaza canopy
| Field | Specification |
|---|---|
| Name / file | Toll plaza; `ekoLandmarks()` (Lekki Gate) |
| Purpose / where | Lekki Gate (960, 560), a BRT terminus |
| Why | A box slab on 4 pillars. |
| Ideal | A **generic** toll plaza: a wide canopy over 6–8 lanes, toll booths, lane barriers and lane lights. Note: the real Lekki toll gate is the site of the October 2020 #EndSARS shooting. Keep this generic and neutral: no memorial imagery, no real signage. |
| Style | Low-poly |
| Scale | About 46 m wide, 8 m high |
| Budget | ≤ 2,000 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | Optional: barrier arms as separate nodes |
| Collision | Code |
| Variations | 1 |
| Integration | Size limit (Section 8.3); the BRT station is nearby. |

### BUILDING-107: BRT station
| Field | Specification |
|---|---|
| Name / file | Median BRT bus station; `e4_transport.js` `trBRTStatic()` |
| Purpose / where | 6 stations along the BRT line |
| Why | A slab platform, a blue slab roof and 2 posts (S29). |
| Ideal | Island platform with a raised floor, a shelter roof on steel columns, a railing, a ticket kiosk, a ramp at one end, and a sign frame (the code supplies the text). Generic, no operator logos. |
| Style | Low-poly |
| Scale | Platform 20 × 3.6 m, 0.4 m high (walkable at y = 0.4); roof 16 m long at 3.4 m |
| Budget | ≤ 800 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None |
| Collision | Code (slab plus a walkable deck at 0.4 m) |
| Variations | 1 |
| Integration | The platform top must be at 0.4 m. |

### VEHICLE-006: Taxi
| Field | Specification |
|---|---|
| Name / file | Taxi; `p17.js` `VEH.taxi` (saloon model + roof sign), traffic `TRK.taxi` |
| Purpose / where | Traffic citywide |
| Why | A yellow-painted traffic saloon with a box roof sign; it doesn't show the Lagos taxi look. |
| Ideal | A late-1990s/2000s saloon in Lagos taxi colours: **yellow with a black side stripe**, a roof sign. No badges. A variant of VEHICLE-004's body family is acceptable. |
| Style | Low-poly; paint + black stripe |
| Scale | About 4.4–4.6 × 1.8 m |
| Budget | ≤ 2,500 LOD0, ≤ 800 LOD1 |
| Texture | None, or a palette |
| Formats | FBX (car pipeline, separate wheels) or glTF 2.0 separate |
| Animation | Separate wheels if drivable (carjacking gives the `taxi` vehicle) |
| Collision | Code |
| Variations | 1 |
| Integration | Drivable: needs separate wheel meshes centred on the axles (Section 8.5). |

### VEHICLE-007: Police patrol vehicle
| Field | Specification |
|---|---|
| Name / file | Police car; `src/p8.js` `makeCop()` (shared with Port Lumen) |
| Purpose / where | Wanted-level chases, up to 3 at once |
| Why | A white saloon with a black band and two light boxes (S32). Lagos patrols are mostly pickups. |
| Ideal | A generic police **double-cab pickup** with a light bar and a bench in the back bed. Generic dark-blue/black or white livery with the word "POLICE" only. **No real Nigeria Police crest, no "RRS" or other unit names.** |
| Style | Low-poly; livery as colours |
| Scale | About 5.3 × 1.9 m |
| Budget | ≤ 3,000 LOD0 |
| Texture | None |
| Formats | FBX (car pipeline) or glTF 2.0 separate |
| Animation | Light bar: red and blue parts as separate nodes (the code flashes them) |
| Collision | Code |
| Variations | 1 |
| Integration | Shared with Port Lumen: needs an Eko-only override, or it changes both cities. |

### VEHICLE-011: Lagoon ferry
| Field | Specification |
|---|---|
| Name / file | Passenger ferry; `e4_transport.js` `trBoatGeo('ferry')` |
| Purpose / where | Crosses between Oyingbo Jetty and Marina Jetty; the player can ride |
| Why | Three stacked boxes (S31). |
| Ideal | A 14 m passenger water bus or catamaran: covered seating cabin with windows, open bow and stern decks, an orange life-ring and life-jacket racks, a rubbing strake. Generic livery (blue and white). |
| Style | Low-poly |
| Scale | 14 × 4.6 m, about 3 m above water |
| Budget | ≤ 1,500 |
| Texture | None |
| Formats | glTF 2.0 separate; FBX second |
| Animation | None (bob is done in code) |
| Collision | Code |
| Variations | 1 |
| Integration | Pivot at the water line (y = 0). |

### VEHICLE-012: Canoes
| Field | Specification |
|---|---|
| Name / file | Lagoon canoe; `trBoatGeo('canoe'/'canoe2')`; tied canoes in `ekoStilts()` |
| Purpose / where | Lagoon around Water Town (9 moving, 14 tied) |
| Why | A brown box with box paddlers (S13). |
| Ideal | A long, narrow wooden plank canoe with a pointed bow and stern, thwarts, a paddle; variants with fishing nets, a basket catch, and a small outboard motor. Paddlers as baked posed characters (like CHARACTER-003). |
| Style | Low-poly |
| Scale | 5.2 × 0.9 m |
| Budget | ≤ 400 (with paddler ≤ 900) |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None (movement is in code) |
| Collision | None |
| Variations | 3 |
| Integration | Instanced (one draw call per kind). |

### CHARACTER-002: Box figures (paddlers and the danfo door conductor)
| Field | Specification |
|---|---|
| Name / file | `e4_transport.js` `trPerson()` |
| Purpose / where | Canoe paddlers; the conductor hanging out of every traffic danfo; fallback riders |
| Why | Three boxes per person (S26). |
| Ideal | No new sourcing needed if CHARACTER-001 is replaced: posed and baked versions of the new characters (seated paddler, conductor hanging from the door frame) can be made with the existing `chSeat` / `chBake` tools. |
| Style / scale / budget | As CHARACTER-003: ≤ 500 tris per baked figure |
| Texture / formats | From CHARACTER-001 |
| Animation / collision | None |
| Variations | 2 poses × 3 characters |
| Integration | Depends on CHARACTER-001 and on VEHICLE-001 (door position). |

### ENVIRONMENT-004: Bridge kit
| Field | Specification |
|---|---|
| Name / file | Long concrete road bridge; `e2_build.js` `ekoBridges()`; signs `lgBridgeSigns()` |
| Purpose / where | Lagoon Bridge (24 m wide, about 820 m), Carter Bridge (15 m), Apapa Bridge (16 m) |
| Why | Box deck segments, box barriers and widely spaced round piers (S14). The long lagoon bridges are a defining Lagos view. |
| Ideal | Modular precast bridge kit:<br>• deck segment (8 m) with a box-girder underside and a cantilevered edge;<br>• New Jersey-style concrete parapet with a steel rail;<br>• central median barrier;<br>• T-shaped pier head on a pair of round columns;<br>• lamp post;<br>• drain spout.<br>Weathered concrete. |
| Style | Low-poly, grey concrete |
| Scale | Segment 8 m long × 15–24 m wide (or a half-width piece mirrored); deck depth 1.1 m; piers up to 10 m (deck up to 7.5 m above water) |
| Budget | Deck segment ≤ 200; pier ≤ 150; lamp ≤ 80 |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None |
| Collision | Code (the bridge is a height profile, not a mesh) |
| Variations | 1 kit + 2 widths |
| Integration | Segments are pitched along the ramp profile, so the pieces must tolerate a slight tilt. About 180 deck segments in total. |

### ENVIRONMENT-007: Shade trees
| Field | Specification |
|---|---|
| Name / file | Mango, almond (tropical almond), and neem/umbrella trees; `e2c_streets.js` `plTree()` |
| Purpose / where | Forecourts, Ikoyi lawns, modern streets (about 1,100+) |
| Why | 1–3 icosahedron blobs on a hexagonal trunk (S01). The tropical almond's tiered layered crown is the most Lagos-looking tree, and it's missing. |
| Ideal | Low-poly tropical trees:<br>• **tropical almond** (Terminalia catappa) with horizontal tiers of leaves;<br>• **mango** with a dense round crown;<br>• **neem** with a light, open crown;<br>• **flame tree** (Delonix) with a wide umbrella and an optional red-flower variant;<br>• a **banana or plantain** clump for backyards. |
| Style | Low-poly, flat-shaded; no alpha cards (no alpha-tested leaves; solid geometry only) |
| Scale | 5–10 m tall; crown 5–8 m across; the code scales by 0.8–1.3 |
| Budget | ≤ 300 LOD0, ≤ 80 LOD1 |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None |
| Collision | Code (0.7 m trunk box) |
| Variations | 5 species × 2 |
| Integration | Pivot at the trunk base; the trunk must be at the origin. |

### ENVIRONMENT-008: Palms
| Field | Specification |
|---|---|
| Name / file | Coconut and oil palm; `src/p8.js` `palmGeo()` (Port Lumen; shared) |
| Purpose / where | Modern-district streets (Marina, Lekki), Ikoyi compounds, forecourts |
| Why | 336 tris with 7 hexagonal trunk segments and paddle fronds (S08, S09). It is acceptable but stiff, and the same two variants repeat in long rows. |
| Ideal | **Coconut palm** (curved trunk, drooping fronds), **oil palm** (shorter, dense crown with old frond bases), and a **royal palm** for estates and avenues. |
| Style | Low-poly, solid geometry |
| Scale | 8–14 m |
| Budget | ≤ 400 LOD0, ≤ 100 LOD1 |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None |
| Collision | Code |
| Variations | 3 species × 2 |
| Integration | Shared with Port Lumen: add Eko-specific palms rather than replacing `palmGeo`. |

### ENVIRONMENT-010: Ship-to-shore quay cranes
| Field | Specification |
|---|---|
| Name / file | Container gantry crane; `ekoLandmarks()` (port block) |
| Purpose / where | Port of Eko quay (8 cranes along the channel) |
| Why | Orange box legs with a box boom (S11). They define the port skyline from the bridges. |
| Ideal | Ship-to-shore container crane: A-frame legs on rails, a horizontal boom over the water, a trolley with a cab, a machinery house and stairs. Generic colours (orange or blue). Also a container **reach stacker** or a rubber-tyred gantry as an extra. |
| Style | Low-poly |
| Scale | About 34–40 m legs, boom 46 m; 14 m between the leg pairs |
| Budget | ≤ 1,500 |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | Optional: trolley and spreader as separate nodes |
| Collision | Code (leg boxes) |
| Variations | 1–2 |
| Integration | Height and length exceed the ±32.7 m limit (Section 8.3). |

### PROP-001: Rooftop water tank
| Field | Specification |
|---|---|
| Name / file | Plastic water storage tank on a stand; `lgPilotBuilding()` / `lgBuilding()` |
| Purpose / where | 1–3 per flat roof, thousands citywide (S02) |
| Why | A black hexagonal cylinder on a grey box. The ribbed plastic tank on a steel or concrete stand is one of the most recognisable things on a Lagos roofline. |
| Ideal | Vertical ribbed **plastic water tank** (black, also blue or white) with a lid, a pipe and an overflow, on a **steel angle-iron stand** or a block plinth. A horizontal-tank variant. |
| Style | Low-poly |
| Scale | Tank 1.2–1.6 m diameter, 1.6–2 m tall; stand 1.2–2 m |
| Budget | **≤ 80** (thousands of copies) |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None |
| Collision | None |
| Variations | 3 |
| Integration | Very high copy count: must stay tiny in triangles. |

### PROP-002: Generator
| Field | Specification |
|---|---|
| Name / file | Petrol generator; `plDrawItem()` `k:'gen'`; `lgBuilding()` |
| Purpose / where | Beside shops and houses (428 + older districts) |
| Why | One box (12 tris). The small petrol generator (and the big diesel one beside offices) is part of everyday Lagos life. |
| Ideal | **(a)** Small 2–3 kVA portable generator: tubular frame, fuel tank on top, recoil starter, often red or green. **(b)** Large soundproof diesel generator in a canopy for offices and estates. Optional: generator in a metal cage or house. |
| Style | Low-poly |
| Scale | (a) 0.7 × 0.5 × 0.55 m; (b) 2.5 × 1.1 × 1.5 m |
| Budget | (a) ≤ 150; (b) ≤ 250 |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None (smoke and sound could be added in code later) |
| Collision | Code |
| Variations | 3 |
| Integration | No real brand names on the casing. |

### PROP-003: Electric pole, crossarms and transformer
| Field | Specification |
|---|---|
| Name / file | Distribution pole; `plPole()` (new style), `lgChunkExtras()` `t:'pole'` (old style) |
| Purpose / where | Along every local street in Mainland districts |
| Why | Hexagonal cylinder poles with box crossarms (S01, S08). The wires are good; the poles have no insulators or fittings. |
| Ideal | Concrete and wooden distribution poles: two crossarms with **pin insulators**, a pole-mounted or ground-mounted **transformer** with bushings, a fuse cut-out, stay wires, a street-light bracket, and an optional bundle of service cables. |
| Style | Low-poly |
| Scale | 9 m pole; crossarms 1.9 m and 1.3 m at 8.6 m and 7.7 m (the wire heights are fixed in `PL_LINES`) |
| Budget | Pole ≤ 120; transformer ≤ 150 |
| Texture | None |
| Formats | glTF 2.0 separate |
| Animation | None |
| Collision | Code |
| Variations | concrete / wood / with transformer |
| Integration | **Wire attachment points** are computed in code (lines at x ±0.3, ±0.55 and ±0.85 m; y 7.75 and 8.65 m); the insulators must sit there, or `PL_LINES` must change. Poles lean slightly (rotated in code). |

### PROP-006: Billboard
| Field | Specification |
|---|---|
| Name / file | Roadside billboard; `lgChunkExtras()` `t:'bill'`, ads atlas `lgAdAtlas()` |
| Purpose / where | Expressways and arterials (17) |
| Why | A box frame on two box posts (S20). Lagos expressway billboards are big steel structures. |
| Ideal | **(a)** Unipole billboard: one big steel column with a catwalk and lamp arms. **(b)** Two-post steel billboard with a lattice back frame. Advert faces stay as the existing canvas atlas. |
| Style | Low-poly |
| Scale | Face 12.8 × 6 m with its centre 10.5 m up; posts 4.5 m apart |
| Budget | ≤ 400 |
| Texture | None (the advert is the code's own atlas) |
| Formats | glTF 2.0 separate |
| Animation | None |
| Collision | Code |
| Variations | 2 |
| Integration | The face plane must be a separate, flat, 12.8 × 6 m rectangle per side, so the advert texture can be mapped onto it. |

**P2 count:** 27 assets:
- BUILDING-003, 004, 005, 006, 010, 011, 012, 015, 101, 102, 103, 104, 106, 107;
- VEHICLE-006, 007, 011, 012;
- CHARACTER-002;
- ENVIRONMENT-004, 007, 008, 010;
- PROP-001, 002, 003, 006.

---

## 5. Priority 3 replacements

These are minor or decorative and can wait. Fields are condensed into one row each:
- **Formats:** glTF 2.0 separate (FBX second) unless stated.
- **Animation, texture, collision:** none needed, unless stated.
- **Collision:** always from code.

| ID | Name and file | Where / why | Ideal replacement | Scale | Tri budget | Variations | Integration notes |
|---|---|---|---|---|---|---|---|
| BUILDING-007 | Roof kit (`lgPilotBuilding()`) | Every building. Reads correctly from the air (S02) as rust-brown zinc, but the sheets are flat slabs | Corrugated zinc hip and gable roofs with ridge caps, overhangs and patched sheets; parapet flat roof with a drain spout | Fits the footprint + 0.5–1.5 m overhang | ≤ 60 | hip / gable / flat | Must stretch to any footprint; part of the BUILDING-001/002 kits |
| BUILDING-008 | Facade add-ons (`lgPilotBuilding()`) | Outside stairs, balconies and AC boxes are single boxes | Concrete stair flight with a steel rail; balcony with a balustrade; split AC outdoor unit with a bracket | Stair 1.15 m wide, 3.2 m rise | ≤ 120 each | 2 each | Placed per floor by code |
| BUILDING-009 | Lock-up shopfront (`lgShop()` canvas) | Painted strip; acceptable | Roller-shutter bay: shutter half up, a signboard frame and a shelf of goods; the code-painted sign stays | 4 m per shop, 3.6 m tall | ≤ 150 per bay | 3 | Repeats along the building width |
| BUILDING-016 | Gatehouse (`k:'gatehouse'`) | Box | Small security post: window, door, flat roof, a plastic chair outside | 3 × 3 × 2.7 m | ≤ 300 | 1 | Ikoyi only |
| BUILDING-105 | University gate (`ekoLandmarks()`) | Two pillars and a beam | Arched campus gateway with a gatehouse, boom barriers and a name board (the code supplies the text) | 30 × 4.4 × 11 m | ≤ 1,000 | 1 | Name sign is a canvas texture |
| BUILDING-108 | Danfo park shelter (`trParksStatic()`) | Box roof on posts | Motor-park shelter: corrugated roof, wooden bench, ticket and "loading" board, an umbrella or two | 3.2 × 2.4 m, 2.4 m high | ≤ 300 | 1 | Sign text from code |
| BUILDING-109 | Ferry jetty (`trBoatsStatic()`) | Planks on round piles; acceptable | Concrete jetty with bollards, a covered waiting shelter, life-ring posts and a gangway | 34 × 6 m | ≤ 800 | 1 | Deck at 0.5 m (walkable) |
| VEHICLE-010 | Static kekes and okadas (`plKeke()`, `plOkada()`) | Old box versions next to the new traffic models (S01) | **No sourcing needed:** reuse the supplied keke and Honda models (Low LOD, 1,926 and 686 tris) | — | — | — | Triangle cost: about 90 static kekes and 124 okadas exist city-wide, but only a few scenes are in view |
| VEHICLE-013 | Parked airliner (`ekoLandmarks()`) | Cylinder fuselage, box wings | Generic twin-engine narrow-body jet, livery-free (white with a grey belly) | about 34 m span, 30 m long | ≤ 2,500 | 1 | Exceeds ±32.7 m (Section 8.3) |
| ENVIRONMENT-003 | Open concrete gutter (`lgFurniture()`) | Dark strip + kerb | U-shaped open drain segment with slab covers at gates and a small culvert | 0.7 m wide, 2 m segments | ≤ 24 | 2 | Tiles along roads |
| ENVIRONMENT-009 | Hedges (`k:'hedge'`) | Box | Clipped hedge with ixora or bougainvillea flowers | 1 m tall, tiles | ≤ 40 per 2 m | 2 | Ikoyi |
| ENVIRONMENT-011 | Port container stacks (`CONTAINERS`) | Plain boxes | 20 ft and 40 ft ISO containers with corrugation and doors, generic colours, no shipping-line logos | 12.2 × 2.44 × 2.6 m (40 ft) | ≤ 80 | 2 | Stack 1–3 high |
| ENVIRONMENT-012 | Marina sea wall and railings | Box posts | Promenade railing with lamp posts and benches; sea wall with rock armour (tetrapods) | railing 1 m | ≤ 40 per 4 m | 1 | Long run (360 m) |
| PROP-005 | Street light (`t:'light'`) | Hexagonal pole + box arm | Galvanised single- or double-arm street lamp, optional solar panel | 9 m pole, 1.9 m arm | ≤ 100 | 2 | The glow box position is used at night |
| PROP-007 | Umbrella kiosk (`t:'kiosk'`) | Only 1 left in the city | Steel "recharge card / POS" kiosk box with a hatch and an umbrella | 2.4 × 2.2 × 2.6 m | ≤ 300 | 2 | Low priority (only 1 copy) |
| PROP-009 | Tyre stack (`k:'tyres'`) | Cylinders | Stacked used tyres, a leaning tyre and a tyre on a rim | 1.2 m diameter | ≤ 60 per tyre | 2 | Yards |
| PROP-010 | Satellite dish and AC unit | Cylinder or box | Small satellite dish on a wall bracket; split AC outdoor unit | 0.6–1.3 m | ≤ 60 | 2 | Thousands of copies: keep tiny |

**P3 count:** 17 assets.

---

## 6. Lagos-specific asset requirements

This section checks the city against the brief's Lagos list.
- **Already done:** what exists today (with IDs).
- **Gap:** what is missing.
- **Where:** where the asset belongs.
- **Accuracy notes:** what to avoid.

| Lagos requirement | Already done | Gap | Where (district) | Accuracy notes |
|---|---|---|---|---|
| Residential apartment buildings | BUILDING-001 (P1) | Modelled depth, burglar bars, balconies, stair cores, unfinished tops | Mushin, Ajeg, Oyingbo, Isale, Masha, Interchange, Sabo | 2–4 storeys on the Mainland. Not Mediterranean, North African, Latin American or Soviet blocks |
| Modern commercial buildings | BUILDING-004, BUILDING-006 (P2) | 1970s concrete offices with sun fins; VI/Marina towers with character | Gadget Village, Sabo, Marina Towers, Ikoyi | Fictional designs; must not look like Dubai or US stock towers |
| Compound houses and gated properties | BUILDING-002 (P1), BUILDING-011 (P2), BUILDING-016 (P3) | Bungalow with verandah; duplex and villa; steel gates; razor wire in Ikoyi and Lekki | Everywhere; villas in Ikoyi, Lekki, Masha | No American picket fences; gates are solid steel sheet, painted |
| Markets and roadside shops | BUILDING-014 (P1), BUILDING-009 (P3), BUILDING-010 (P2) | Market kit with goods props; lock-up stalls | Isale, Oyingbo; shops everywhere | Goods: basins of peppers and tomatoes, yams, sacks, fabric. Not a European farmers' market |
| Danfo minibuses | VEHICLE-001 (P1) | Proper forward-control minibus | Mainland | Yellow with **two black stripes**; sliding door on the **right**; no badges. **Never** use an American school bus or a modern long-nose van as the main danfo |
| Keke (keke Maruwa / tricycle) | VEHICLE-008 (**keep**) | Static scenes still use boxes (VEHICLE-010) | Mainland, Lekki side streets | Already a supplied model; reuse it, don't source a Thai tuk-tuk |
| BRT buses | VEHICLE-002 (P1), BUILDING-107 (P2) | Real bus shape; station kit | BRT line | Generic livery; **no** operator logos |
| Commercial vehicles and delivery vans | VEHICLE-005 wagon (keep), VEHICLE-003 (P1) | Small delivery van, flatbed truck, bread or water van | Mainland, Workshop, port | See NEW-012 and NEW-013. No real brand liveries |
| Nigerian roadside food stalls | none | Suya grill, roasted corn and plantain (boli) grill, buka canteen | Mushin, Interchange, Oyingbo, Isale, near parks | NEW-005 and NEW-006. Show the grills and food (skewers, corn, plantain), not generic hot-dog stands |
| Market stalls and kiosks | PROP-008 (P1), PROP-007 (P3) | Goods sets; POS and recharge kiosk | Everywhere in low and developing districts | Generic umbrellas only: **no** MTN, Glo, Airtel or drinks branding |
| Mechanics' workshops | BUILDING-015 (P2), VEHICLE-004 wreck | Tools, compressor, engine parts | Workshop Quarter, Mushin | Busy and working, not a junkyard |
| Fuel stations | **none** | Complete petrol station (NEW-001) | Arterials in Masha, Interchange, Gadget Village, Lekki | Generic brand. **No** real oil-company logos or colours |
| Street signage and advertising boards | PROP-006 (P2), PROP-011, PROP-012 (keep) | Unipole billboards; road direction signs; street name plates | Expressways; junctions | Invented ads only (the developer reviews text) |
| Perimeter walls and metal gates | BUILDING-011 (P2) | Kit as specified | Everywhere | — |
| Water tanks, generators, rooftop installations | PROP-001, PROP-002 (P2), PROP-010 (P3) | Ribbed tanks on stands; generator types | Every roof; forecourts | No brand names on tanks or generators |
| Lagos street furniture and infrastructure | PROP-003, PROP-005, ENVIRONMENT-003 | Poles with insulators; transformers; pedestrian bridges; road barriers | Everywhere | See NEW-008 to NEW-011 |
| Waterfront structures and fishing boats | BUILDING-013 (P1), VEHICLE-011, VEHICLE-012 (P2), BUILDING-109 (P3) | Stilt houses; canoes with nets; fishing boats; ferry | Water Town, lagoon, Marina | Respectful representation of Makoko-type communities |
| Bridges | ENVIRONMENT-004 (P2) | Modular precast bridge kit | Lagoon, Carter, Apapa bridges | Fictional; long low lagoon bridges, not suspension bridges |
| Port facilities and industrial structures | ENVIRONMENT-010 (P2), ENVIRONMENT-011, BUILDING-005, VEHICLE-003 | Cranes, containers, warehouses, trucks; a tank farm (NEW-014) | Port of Eko, Apapa road | No shipping-line or oil-company logos |

**General rules for sourcing:**
- **Lagos is not "generic Africa."** Don't use savanna mud huts, thatched rondavels, Maasai or Zulu costume, safari props, Arabic domed buildings (except, with care, a mosque), or "favela" packs.
- **Don't let "African" in a model's title decide anything.** Check each model against the descriptions above.
- **No real brands or logos.** This covers vehicle badges, oil companies, telecoms, banks, drinks, Lagos State agencies (LASTMA, LAWMA, LAMATA), the Nigeria Police crest and shipping lines. Remove them, or choose models without them.
- **No real-person likenesses.**
- **Respect.** Street life is shown as busy and working, never as a spectacle of poverty. Religious buildings (NEW-016 and NEW-017) need particular care and should be reviewed by the developer.

---

## 7. New assets to introduce

These don't replace anything; each would add something the city lacks.
- **Evidence:** "absent" was checked by searching the Eko code (`src/eko/*.js`) on 2026-12-17.
- **Formats** as in Section 8: glTF 2.0 separate first, FBX second.
- **Collision** from code.
- **No animation** unless stated.

| ID | Asset | Why | Where | Description | Scale | Tri budget | Variations |
|---|---|---|---|---|---|---|---|
| NEW-001 | **Fuel station** | Absent [C]. A staple of every Lagos arterial | Masha Park, Interchange, Gadget Village, Lekki, Apapa road | Forecourt canopy, 2–4 pump islands, a kiosk/shop building, a price board, a compressor and tyre-air point, oil-drum displays. **Generic brand** | Canopy about 20 × 12 m, 5.5 m high | ≤ 3,000 total | 2 |
| NEW-002 | Mechanic village props | Yards exist but are bare | Workshop Quarter | Engine blocks, car doors, a compressor, a welding set, oil drums, a battery rack, jerry cans | Props 0.3–1.5 m | ≤ 80 each | 10 props |
| NEW-003 | Church (with care) | Absent [C]. Churches are everywhere in Lagos | Masha Park, Sabo, Ajeg, Lekki | **(a)** Small neighbourhood church: block hall, a pitched roof, a simple cross, a painted name board. **(b)** Larger modern church auditorium. Fictional names; reviewed by the developer | (a) 12 × 20 m; (b) 30 × 40 m | ≤ 1,500 / ≤ 3,000 | 2 |
| NEW-004 | Mosque (with care) | Absent [C] | Isale, Oyingbo, Mushin, Ajeg | Neighbourhood mosque: block prayer hall, a small dome, one slender minaret, a wudu (washing) area. Respectful, fictional; reviewed by the developer | 15 × 15 m, minaret 15–20 m | ≤ 2,000 | 1–2 |
| NEW-005 | Suya stand | Absent [C] | Interchange, Mushin, near parks, at night | Low grill table with skewers over charcoal, a glass display box, a bench, a hanging bulb | 1.5 × 0.8 × 1.2 m | ≤ 300 | 1 |
| NEW-006 | Roasted corn / boli grill and buka canteen | Absent [C] | Mushin, Oyingbo, Isale | **(a)** A grill made from a metal drum on legs, with corn and plantain. **(b)** Buka: a lean-to canteen with benches, pots and a serving counter | (a) 1 × 0.6 m; (b) 6 × 4 m | ≤ 200 / ≤ 1,200 | 2 |
| NEW-007 | POS / recharge-card umbrella and table | POS agents are a very common street sight; there is only a canvas sign today | Everywhere in low and developing districts | Small table with a POS terminal, a plastic chair, a big umbrella, a painted "POS" board (text from code) | 1.2 × 0.6 m table | ≤ 200 | 2 |
| NEW-008 | Pedestrian footbridge | One exists (Interchange); expressways need more | Expressways (Interchange, Masha, Lekki) | Steel truss footbridge with stairs at both ends, a roof over the walkway, and side mesh; reuse BUILDING-104 | 30–40 m span, deck 6–7 m | ≤ 1,500 | 1 |
| NEW-009 | Traffic lights | Eko has **no traffic lights** (`updateLights` is a stub in `e3_boot.js`) [C] | Major junctions | Pole-mounted signal heads (3-aspect) with a countdown display; a traffic warden podium as an option (generic uniform) | 4–6 m poles | ≤ 200 | 2 |
| NEW-010 | Concrete road barriers and medians | Absent | Expressways, BRT lane, bridges | Precast New Jersey barrier (2–4 m pieces), kerb median with a painted face (black and yellow), a crash barrier | 0.8 m tall | ≤ 24 per piece | 3 |
| NEW-011 | Road signs, bus-stop sign, street name plate | Only bridge gantries exist | Junctions, bus stops | Green directional signs on posts, warning signs, a blue bus-stop marker pole, a street name plate (text from code) | 2–3 m posts | ≤ 60 | 4 |
| NEW-012 | "Korope" minibus and small delivery van | Traffic has danfos and generic vans only | Mainland | Smaller white or coloured long-nose minibus used as a taxi bus; a light delivery van (bread, water). No badges or brands | about 4.7–5.2 × 1.9 m | ≤ 2,500 | 2 |
| NEW-013 | Flatbed and tipper trucks | Only box trucks | Workshop Quarter, port, construction | Rigid tipper (sand), flatbed with cement bags | 8–9 m | ≤ 3,000 | 2 |
| NEW-014 | Tank farm (fuel depot) | Absent; typical of Apapa | Port of Eko | Large white cylindrical storage tanks with spiral stairs, pipe racks, a bund wall, truck-loading gantries. No logos | Tanks 20–30 m diameter | ≤ 1,000 per tank | 2 |
| NEW-015 | Fishing boats | Only canoes | Lagoon, Marina beach | Wooden planked fishing boat with an outboard, nets and floats; beached boats on the shore | 7–12 m | ≤ 800 | 3 |
| NEW-016 | Sand-dredging barge | Common on the lagoon | Lagoon | Steel pontoon with a sand pile, a pump and a small cabin | 15 × 5 m | ≤ 1,000 | 1 |
| NEW-017 | Street-life props | Streets lack small clutter | Low and developing districts | Plastic chairs, benches, sachet-water bags, gas cylinders, wheelbarrow, hand truck (cart), jerry cans on a water cart, a barber's chair under an umbrella, a tailor's table with a sewing machine | 0.4–2 m | ≤ 150 each | 12 |
| NEW-018 | Construction materials | Supports unfinished buildings | Everywhere | Stacked cement blocks, a sand heap, a gravel heap, cement bags on a pallet, a steel rod bundle, wooden props | 1–3 m | ≤ 100 each | 6 |
| NEW-019 | Bus stops and danfo loading points | Only 8 parks | Arterials | Simple bus-stop shelter, a concrete bench, a painted bus-stop name board | 4 × 2 m | ≤ 400 | 2 |
| NEW-020 | District landmarks (fictional) | Districts lack a "signature" building | Gadget Village (electronics plaza), Oyingbo (market tower), Masha Park (roundabout monument), Lekki (shopping mall) | One fictional signature building per district, inspired by local types (e.g. a multi-storey electronics market with banners) | varies | ≤ 4,000 each | 1 each |
| NEW-021 | Head-tray hawkers and street vendors (characters) | Needs CHARACTER-001 | Junctions, traffic hold-ups | Characters carrying trays on the head (bread, water, snacks) plus an idle and a walk with the tray; generic goods | as CHARACTER-001 | ≤ 5,000 | 6 |
| NEW-022 | Interiors (optional, later) | Eko has no interiors [C] | Buka, provision store, barber shop | Small interior sets (room shell + props), if Eko gets enterable shops like Port Lumen | 6 × 8 m rooms | ≤ 5,000 per room | 3 |

---

## 8. Technical specifications

These requirements apply to **every** sourced model unless its entry says otherwise.

### 8.1 Pipeline summary (established from the code)

| Item | Requirement | Evidence |
|---|---|---|
| Renderer | three.js r128, WebGL 1/2 | `src/p1.html` line 329 |
| Runtime model loading | **None.** Models are converted offline and embedded as base64 + zlib (`fflate` at runtime) | `p10.js` `chB64()`; `p18_rides.js` `rideRaw()`; `p17.js` `carModel()` |
| Static and vehicle model converter (glTF) | `tools/rides/conv.js` (Node; `meshoptimizer`, `pngjs`, `jpeg-js`). Reads **glTF 2.0 JSON with an external `.bin`** (`g.buffers[0].uri`), PNG/JPEG textures, node transforms, indices (8/16/32-bit), float positions | `tools/rides/conv.js` lines 4–32 |
| Car converter (FBX) | `tools/cars/conv_cars.html` (three.js `FBXLoader`, palette texture `color_1024x1024.jpg`), splits off wheels by name | `tools/cars/conv_cars.html` |
| Character converter (FBX) | `tools/conv3.html` (`FBXLoader`, keeps 14 named clips) | `tools/conv3.html` |
| Not supported today | **GLB** (binary glTF): `conv.js` expects a `.bin` file; Draco or meshopt-compressed glTF; KHR_mesh_quantization; OBJ; skinned glTF | `conv.js` reads `uri` and float positions only. GLB would need a small converter change [U: not tried] |
| Output format | int16 positions in **millimetres**, uint8 RGB per vertex, **uint16 indices** | `conv.js` lines 52–56 |

**Preferred delivery:** **glTF 2.0 "separate"** (`.gltf` + `.bin` + PNG/JPG textures). This is Sketchfab's standard "glTF" download, and it works with the existing tool as is.
- Second choice: **FBX 7.x** (binary or ASCII) with embedded or adjacent textures.
- Characters: **FBX** only.
- Please don't deliver GLB-only, OBJ-only, Blender-only (`.blend`) or USDZ without a glTF or FBX copy.

### 8.2 Scale, axes and pivots
- **Units:** metres. The world is 1 unit = 1 m.
- **Up axis:** +Y.
- **Forward:** vehicles face **+Z** in vehicle space. The converter can rotate (`fwd: "+x" | "-x" | "+z" | "-z"`), but the source axis must be stated with each model.
- **Pivot or origin:**
  - **Vehicles:** centred left–right, centred front–back (between the axles for cars), base at y = 0. The converter re-centres and grounds the model; state the wheelbase.
  - **Buildings and props:** footprint centre at the ground (y = 0). For buildings, say which side is the **street front**.
  - **Trees:** trunk base at the origin.
  - **Boats:** water line at y = 0.
- **Real-world size:** deliver at real scale. The converter can rescale (`len`, `widen`), but the dimensions in each entry are what the game expects.

### 8.3 Size and count limits
- **Maximum extent:** ±32.767 m from the origin on any axis, because positions are stored as int16 millimetres.
  - Larger assets need the format extended: a scale factor or coarser units [U: not implemented].
  - Affected assets: BUILDING-006, 101, 102, 103, 106; ENVIRONMENT-010; VEHICLE-013; BUILDING-005 port sheds; NEW-014 and NEW-020.
- **Maximum vertices per model:** 65,535 (uint16 indices).
- **Embedded size:** about 10–15 KB per 1,000 triangles after compression. The Eko page is 2.86 MB today; keep the total added by a full replacement round under about 2 MB [U: target, not a hard limit].

### 8.4 Materials and textures
- **Every model ends up as vertex colours.**
  - The converter samples a material's base colour and texture *per vertex*, and the game then shades **one flat colour per face** (`rideGeo()`).
  - Photo textures, normal maps, roughness and metallic maps, emissive maps and alpha are **discarded**.
- So the best sources are:
  - **flat-colour low-poly models** (one material per colour, or `baseColorFactor` only);
  - or **palette-texture** models (a small atlas of flat swatches, like the LowPoly Cars pack).
- High-detail textured models become blotchy when baked.
- **Recolourable body** (vehicles, containers, umbrellas): give the paintable surface its **own material with a clear name** (e.g. `paint`, `body`). The converter maps named materials to a magenta sentinel, which the game recolours per instance.
- **Glass:** an opaque dark colour. Transparency isn't supported in the merged meshes.
- **Lights at night:** vehicles use separate small "head" and "tail" boxes in code. A model may include lamp faces as a separately named material (e.g. `headlight`, `taillight`) [U: the converter doesn't treat them specially yet].
- **Building facades** are the exception: today they're canvas textures on boxes, with an emissive map for lit windows. Replacing them with modelled kits loses that night effect unless windows get a named material for the code to light (Section 11).
- **Texture sizes**, when a palette is used: power of two, **≤ 512×512** (≤ 1024 for a whole kit atlas); sRGB PNG or JPEG.

### 8.5 Animation and moving parts
- **Characters:** skinned meshes (`SkinnedMesh`, ≤ 4 weights per vertex), one shared clip set per gender.
  - Required clip names are listed under CHARACTER-001.
  - The bones the code uses by name: `Root`, `Body`, `Hips`, `Abdomen`, `Torso`, `Chest`, `Neck`, `Head`, `ShoulderL/R`, `UpperArmL/R`, `LowerArmL/R`, `WristL/R`, `UpperLegL/R`, `LowerLegL/R`, `FootL/R`, plus IK targets `PTL/PTR`.
- **Drivable cars:** body and **wheels as separate meshes**. The wheels spin and steer, centred on their axles; the FBX car tool splits them by object name.
- **Traffic, boats, props:** no animation. Traffic is one instanced mesh per kind, so wheels don't spin. Bobbing and rocking are done in code.
- **Optional separate nodes** (for later use): gate leaves, toll barriers, crane trolleys, police light bars.

### 8.6 Collision
- **No mesh collision is used anywhere.**
- Buildings and props: axis-aligned blocker boxes (`addBlocker`, `blockerC`) sized from code.
- Vehicles: oriented boxes from `len` and `wid`.
- Walkable raised floors (Water Town decks, BRT platforms, jetties): flat rectangles at a set height (`DECKS`).
- **Models don't need collision meshes.** They must respect the stated footprint and deck heights.

### 8.7 Level of detail
- **Buildings and props:** detailed chunks within 330 m (230 m on Low); beyond that, one instanced box per building.
- **Traffic:** separate geometry per quality (High models vs. Low boxes or a simplified LOD). The supplied ride models already ship as `hi`/`lo` pairs.
- **What to deliver:** **LOD0 + LOD1** (LOD1 about 30–50% of LOD0), or LOD0 only if it already fits the LOD1 budget. If none is supplied, the converter can make LOD1 with meshoptimizer, but hand-made LODs look better.

### 8.8 Loading and caching
- All models are decoded once at start-up (or on first use) and cached:
  - `RIDEG`, `_CH_MODELS` and `carModel()` caches;
  - geometry is shared by every copy.
- Static props are **merged per chunk per material**, so each extra material costs one draw call per loaded chunk. Traffic uses `InstancedMesh` (one draw call per kind).

### 8.9 Mobile limits
- Eko Low: **≤ 150 draw calls, ≤ 350k triangles** in view.
- Current worst: 146 / 283k.
- Per-asset triangle budgets in Sections 3–5 are set so that a full replacement round stays inside this limit, assuming LOD1 is used on Low.
- Real phones haven't been tested [U].

### 8.10 Naming
- Model keys are short lowercase words (`saloon`, `honda`, `keke`, `r_okada`).
- Please name files and materials clearly:
  - **file:** `<ID>_<name>_lod0.gltf`, e.g. `VEHICLE-001_danfo_lod0.gltf`;
  - **materials:** by colour role, e.g. `paint`, `glass`, `tyre`, `chrome`, `wood`, `rust`.

### 8.11 Licences
- **Accepted:** CC0 and CC-BY (credit is added to `README.md` and `tools/*/README.md`, as for the Honda and keke models).
- **Avoid:**
  - NC (non-commercial) and ND (no-derivatives) licences: the models must be simplified and recoloured;
  - "editorial use only";
  - models with trademarks.
- Record the author, the URL and the licence for every model.

---

## 9. Screenshot references

- **Folder:** `docs/asset_audit/`.
- **Capture:** from the running game (Eko City, High quality, about 10:00 in-game time), on 2026-12-17 in a headless browser.
- **Labels:** red boxes mark the asset IDs.
- **Caveats:**
  - The browser used software rendering, so shading is close to, but not exactly, what a GPU shows.
  - The screenshots don't show the Low-quality versions [U].

| File | Shows | IDs |
|---|---|---|
| `S01_mushin_crossroads.jpg` | Mushin crossroads: buildings, danfo, static kekes and okadas, stall | BUILDING-001, 002; VEHICLE-001, 010; PROP-008 |
| `S02_mushin_aerial.jpg` | Roofs, tanks and repetition from above | BUILDING-007; PROP-001 |
| `S03_container_shop.jpg` | Container shop, shopfront strips | BUILDING-010, 009 |
| `S04_workshop_yard.jpg` | Vulcanizer yard, bungalow, workshop | BUILDING-015, 002, 005; PROP-011 |
| `S05_old_town_facade.jpg` | Afro-Brazilian facade texture close-up | BUILDING-003 |
| `S06_isale_market.jpg`, `S07_oyingbo_market.jpg` | Grid of identical market sheds | BUILDING-014 |
| `S08_ikoyi_compound.jpg` | Compound wall, gate, palms, pole, billboard | BUILDING-011; ENVIRONMENT-008; PROP-003, 006 |
| `S09_marina_towers.jpg` | Generic glass towers | BUILDING-006 |
| `S10_lekki_construction.jpg` | Construction frame, towers | BUILDING-012, 006 |
| `S11_port_cranes.jpg` | Quay cranes | ENVIRONMENT-010 |
| `S12_truck_queue.jpg` | Apapa truck queue, warehouses | VEHICLE-003; BUILDING-005 |
| `S13_water_town.jpg` | Stilt houses | BUILDING-013 |
| `S14_lagoon_bridge.jpg` | Lagoon Bridge | ENVIRONMENT-004 |
| `S15_airport.jpg` | Terminal and tower | BUILDING-101 |
| `S16_stadium.jpg` | Stadium | BUILDING-102 |
| `S17_arts_theatre.jpg` | Theatre | BUILDING-103 |
| `S18_interchange.jpg` | Terminal canopies | BUILDING-104 |
| `S19_university_gate.jpg` | Campus gate | BUILDING-105 |
| `S20_billboard.jpg` | Billboard (partly behind a building) | PROP-006 |
| `S21_danfo_park.jpg` | Park shelter, waiting danfo | BUILDING-108; VEHICLE-001 |
| `S22_ferry_jetty.jpg` | Jetty | BUILDING-109 |
| `S23_gadget_village.jpg`, `S24_sabo_campus.jpg` | Office blocks, flat roofs | BUILDING-004, 001 |
| `S25_marina_promenade.jpg` | Promenade and railings (bright sand) | ENVIRONMENT-012 |
| `S26_danfo_traffic.jpg` | Traffic danfo close-up | VEHICLE-001; CHARACTER-002 |
| `S27_car_traffic.jpg`, `S28_pickup_traffic.jpg` | Traffic cars from the LowPoly pack | VEHICLE-005 (keep) |
| `S29_brt.jpg` | BRT bus and station | VEHICLE-002; BUILDING-107 |
| `S30_truck.jpg` | Traffic truck | VEHICLE-003 |
| `S31_ferry.jpg` | Ferry | VEHICLE-011 |
| `S32_police.jpg` | Police car | VEHICLE-007 |
| `S33_keke_new.jpg`, `S34_okada_new.jpg`, `S35_player_bike.jpg` | The supplied keke and Honda models with riders | VEHICLE-008, 009; CHARACTER-001, 003 (keep) |

**Not captured** (confirmed in code only):
- VEHICLE-013 (airliner);
- BUILDING-016 (gatehouse) and BUILDING-106 (Lekki toll gate, seen only at the edge of S10);
- PROP-007 (the single kiosk);
- ENVIRONMENT-003 (gutters) and ENVIRONMENT-009 (hedges);
- pedestrians close up (CHARACTER-001). A pedestrian close-up attempt found none spawned near the camera in time. Characters are visible in S35.

The Masha Park and Ajeg Town street shots ended up against walls and were left out. Those districts use the same assets as S01 and S04.

---

## 10. Existing assets that should NOT be replaced

| ID | Asset | Why keep it |
|---|---|---|
| VEHICLE-008 | Keke (supplied model, CC-BY-4.0, Flashtech Studio) with baked driver and passengers | Accurate Lagos keke, new (2026-12-16), with hi/lo LODs; within budget |
| VEHICLE-009 | Honda motorbike (supplied, CC-BY-4.0, Alex.Ka.): okadas and the player's bike, with a posed rider | Accurate okada look; new; tested |
| CHARACTER-003 | Baked keke and okada riders | Generated from the characters with existing tools; re-bake if CHARACTER-001 changes |
| VEHICLE-005 | Traffic cars from the LowPoly Cars pack (saloon, two-tone, wagon, pickup, off-roader) | Good quality, consistent style, drivable with spinning wheels. Lagos-typical additions belong in NEW-012 and VEHICLE-004 |
| VEHICLE-014 | Box car bodies for Low and Lite | Performance fallback; needed for the mobile budget |
| BUILDING-017 | Far instanced shell | Keeps the whole city at 1 draw call beyond 330 m |
| ENVIRONMENT-001, 002, 005, 006 | Roads, road wear, ground and water | Procedural and cheap, and they follow the map; replacing them with models would cost a lot and gain little |
| ENVIRONMENT-013, 014 | Stadium pitch, runway and apron | Flat and correct |
| PROP-004 | Power lines and service drops | Line geometry; already convincing and Lagos-like |
| PROP-011, 012 | Hand-painted signboards and wall notices | Canvas text the developer can review and edit; models can't do this |
| PROP-013, 014 | Bridge, park, BRT and jetty signs | Text generated from place names |

---

## 11. Integration risks and dependencies

1. **Shared engine with Port Lumen.**
   - `VEH.bus` (BRT), `makeCop()` (police), `palmGeo()` (palms), `CONT_G` (containers), the glass facades and all characters are shared by both cities.
   - Replacing them changes Port Lumen too.
   - Decision needed before sourcing: Eko-only variants (safer; recommended), or a joint replacement.
2. **Random-sequence stability.**
   - The plot planner draws random numbers in a fixed order. If a replacement changes how many numbers are drawn (for example, choosing between more variants), **the whole city layout downstream changes**.
   - Variants must be picked from a separate hash (like `lgHash`), not from the planner's sequence.
3. **Procedural footprints vs. fixed models (BUILDING-001 to 005).**
   - Buildings are sized to their plots (6–17 m wide, 1–6 floors).
   - Fixed-size models would need scaling (which distorts windows) or a modular kit.
   - **This is the main reason modular kits are requested.**
4. **Size limit of the conversion format** (±32.767 m, uint16 indices): towers, airport, stadium, theatre, toll plaza, cranes, port sheds, airliner and the tank farm need a format extension first.
5. **Night lighting.** Lit windows come from the facade textures' emissive maps. Modelled buildings lose this unless window faces use a named material and the code is extended.
6. **Vertex-colour-only materials.** Textured "realistic" models will look muddy after baking. Choose flat-colour or palette models.
7. **Draw calls.**
   - Each new material in a chunk can add a draw call; the worst spot has only about 4 to spare on Low.
   - Replacements should reuse the existing material types (Lambert vertex colour, the corrugated texture), or replace an old material rather than add one.
8. **Triangles.** The worst spot has about 65k triangles to spare on Low. P1 buildings, stalls and parked cars are the biggest multipliers; their LOD1 budgets matter more than LOD0.
9. **Chunk build time.** Chunks are built about 3 ms per frame. Heavier models make streaming slower when driving fast [U: not measured for replacements].
10. **Vehicle sizes are physics sizes.** Danfo 4.7 × 2.0 m, truck 8.2 × 2.5 m, BRT 11 × 2.5 m. Longer vehicles (articulated trucks) need physics and queue changes.
11. **Characters (hardest swap).**
    - New characters must match the bone names and the 14 clip names, or the animation sets must be rebuilt.
    - Riders and paddlers are baked from these models.
    - Outfits are sold in the clothing store and used in Port Lumen.
12. **Walkable heights.** Water Town decks (1.15 m), BRT platforms (0.4 m) and jetties (0.5 m) are fixed in code; floors in the models must match.
13. **Wire attachment points** (PROP-003) are fixed in `PL_LINES`.
14. **Cultural review.**
    - Religious buildings, Water Town, the Lekki toll gate and police need the developer's review.
    - Shop, sign and advert text is reviewed by the developer.

**Technically difficult to replace** (summary):
- CHARACTER-001 (rig and animation compatibility);
- BUILDING-001 and 002 (plot-fitted procedural buildings, night windows, thousands of copies);
- BUILDING-006, 101, 102, 103 and 106, ENVIRONMENT-010, VEHICLE-013 (size limit);
- ENVIRONMENT-004 (segments pitched along the ramp profile);
- BUILDING-013 (walkable deck alignment);
- VEHICLE-002 and VEHICLE-007 (shared with Port Lumen).

---

### Audit statement
- No game code, asset, save format or behaviour was changed for this audit.
- Files added:
  - this document;
  - `docs/asset_audit/` (35 labelled screenshots).
- **Measurement method:**
  - Counts and triangle numbers come from one load of the game in a headless browser (dev mode, High quality), queried in place.
  - The city uses fixed seeds, so the counts are repeatable.
  - Items marked [U] still need checking.
