# Eko City — Phase 1: Audit and implementation plan

Status: **Phase 1 complete (audit and plan only, no game code changed).**
Date: 2026-12-15. Applies to the two briefs "Eko City — World Expansion and Implementation Brief" and "Project Port Lumen: Major World Expansion".

---

## 1. Rollback point

| What | Value |
|---|---|
| Branch | `claude/laughing-goldberg-m9jt0p` |
| Last commit before any Eko City work | the commit that adds this document (its parent, "Stop shadow shimmer while moving", is the last pure Port Lumen commit) |
| How to roll back | `git checkout <that commit> -- .` then `python3 build.py`, or open the matching `port-lumen.html` |
| Save data | Port Lumen saves live in the browser under `portlumen-save-v1`. Eko City will never write to that key (see §6). |

Baseline check of that commit (headless Chromium, software rendering): loads with no errors, driving works, on foot works, the café, Your House and metro interiors open. Earlier in this session the same build was checked for bus stops, metro ride, cars, frame rate and loading time (see README §5 and the commit history).

---

## 2. What the existing game is (architecture summary)

| Area | Finding |
|---|---|
| Engine | three.js r128 from a CDN, plain WebGL, no framework, no bundler. |
| Delivery | One self-contained HTML file (2.5 MB) built by `build.py` from `src/` parts. The game is a single `async` function; every system shares one scope (several hundred top-level names). |
| Scene | One `scene`, one `renderer`, one `camera`. Everything is built once at start-up by the build sequence in `p6b.js` (about 10 steps, 2–3 s on a mid phone). Nothing is streamed or unloaded. |
| Static geometry | `put` / `box` / `fbox` feed the Batcher `SB`, which merges per material per 220 m chunk. Called once (`SB.build`). |
| Collision | Two hash grids of axis-aligned boxes: `grid` (cars) and `wgrid` (walking), 40 m cells. Generic: works for any layout. Ramps and `groundH` give height. |
| Map layout | A fixed 9×9 grid of 40 m blocks: `LINES` road centrelines, `SPECIAL` blocks, `districtOf(i,j)`, shoreline `SHORE`, pier and harbour constants. City is about 500 m across, plus beach and pier. |
| Player car | `updatePlayer` (p5): arcade physics, collision against `grid`, water and pier edges hard-coded inline. |
| On foot | `updateAvatar` (p7) against `wgrid`; shoreline clamp hard-coded inline. |
| Traffic | `AIS` (p5) drive along `LINES` only, defined by grid indices (`aiPos`). Police (p8) spawn on `LINES`. |
| Pedestrians | Pooled skinned characters (p10) placed per grid block (`pedBlockOK`). |
| Characters | 21 Quaternius models plus animation sets in `assets.html` (1.9 MB of the 2.5 MB). Reusable as-is. |
| Vehicles | `VEH` definitions plus mesh builders; six now use the LowPoly Cars models (p17). Logic (physics, entry, damage, paint) is already separate from the mesh. |
| Interiors | Built far away (z ≈ −2300) and reached by teleport with a fade; render layers stop them being drawn from the city. |
| Camera | Spring-arm follow camera (p7, p14), drive camera (p6a). Generic. |
| Audio | All procedural Web Audio (`sfx` in p6a, radio in p8). No audio files. |
| UI | HTML HUD, panel menu, minimap and full map drawn on canvas from layout constants. |
| Save | `localStorage['portlumen-save-v1']`: cash, owned cars, paint, upgrades, outfit, coins, jobs, characters, eggs, gnomes, stunts, weapons, ammo, club. Mini-games use their own keys (`blockcraft-v2`, `brickheroes`, `neondash-best`, `portlumen-best`). Load is defensive (bad data is ignored). |
| Existing "other worlds" | Blockcraft, Brick Racers / Heroes and Neon Dash each run their own `Scene` and `WebGLRenderer` in an overlay. This proves a second world can run beside the city, but those are small. |
| Graphics settings | Low / Medium / High already exist (`setQuality`). Phones start in Lite (Low). |

### Where Port Lumen's map is baked into shared code

Eko City cannot reuse these as they are. Each one is a place where a "world hook" is needed:

| Part | Function / place | Port Lumen assumption |
|---|---|---|
| p5 | `surfaceAt` | sand / dock / pier by `SHORE`, `PIER_X` |
| p5 | `updatePlayer` lines 56–64 | sea edge and pier edges for the car |
| p5 | nearest-road search (line 123), respawn | snaps to `LINES` |
| p5 | `aiPos`, `buildAI`, `updateAI` | traffic only on the grid |
| p5 | coins, race points | positions from grid constants |
| p7 | `updateAvatar` line 92, `onPierXZ` | sea edge on foot |
| p7 | `placeCar` / car recall (line 290) | snaps to `LINES` |
| p7 | NPCs, food stalls, job spots | Port Lumen coordinates |
| p8 | `spawnCop`, red-light check, chase clamps | `LINES`, `L`, `SHORE` |
| p10 | `pedBlockOK` | grid blocks, `SPECIAL`, `districtOf` |
| p12 | officer spawn, props, pickups | `L`, `SHORE`, grid |
| p14 | eggs, gnomes, stunts, full map | Port Lumen coordinates |
| p16 | bus line, monorail, metro | built from `LINES` |
| p6a | minimap and `MAP` bounds | drawn from layout constants |
| p2 | `placeName`, `districtOf`, `DNAME`, `SNAME` | Port Lumen names |

Everything else (car physics core, avatar movement, combat, characters, camera, HUD, phone, radio, weather, day–night, quality settings) is generic and can be shared.

### Existing bugs and risks that matter for this work

- **Single shared scope.** `const`/`let` used before its part runs throws "Cannot access X before initialization". This has happened several times; new parts must follow the ordering rules in README §4.
- **Start-up cost on phones.** Parsing 2.5 MB is the largest load cost. Adding a whole second city to the same file would slow Port Lumen for everyone (both briefs forbid that).
- **No streaming or unloading.** The current build-everything-once model will not scale to a city several times larger.
- **Untested end to end:** full bus and monorail rides, motorbike rider pose, every Easter egg, Brick Heroes physics, police cars on the new car models.
- **Model cars** skip the door-opening animation.
- **Testing limits.** Automated tests run on software rendering (about 10 fps at full size), so smoothness has to be judged with fixed-step replays, not real-time play. A real phone check by you remains essential.

---

## 3. Key architecture decision: how Eko City runs beside Port Lumen

Options considered:

| Option | Port Lumen risk | Unloading | Effort | Verdict |
|---|---|---|---|---|
| A. Generalise every system into a "World" interface and run both worlds in one page | High: touches 20+ working functions | Manual, error-prone | Very high | Rejected |
| B. Second scene in the same page, like the mini-games | Medium: needs Eko copies of physics, traffic, peds | Manual | High | Rejected |
| **C. Separate entry page per world, shared engine parts** | **Very low** | **Automatic (leaving the page frees everything)** | **Medium** | **Recommended** |

**Recommended design (C):**

- `build.py` produces two pages from shared parts:
  - `port-lumen.html`: exactly today's parts, plus one small travel hook.
  - `eko-city.html`: the shared engine parts plus new `eko/` parts that replace the Port Lumen world parts (layout, blocks, waterfront, traffic, peds, transit, map).
- Travelling = save, show the loading screen with the destination name, then open the other page. The browser frees all of the old world's memory. The new page loads only its own world.
- **Port Lumen never parses Eko City code**, so its loading time and frame rate cannot get worse.
- Both pages share `localStorage` (same site), so progress carries over.
- **Recovery:** before building, the Eko page sets a "booting" flag and clears it once playable. If Eko City fails to load (or failed last time), the error screen offers **Return to Port Lumen**, which always works because Port Lumen is a separate page.
- **World hooks:** the inline geography in `updatePlayer` and `updateAvatar` will be moved, word for word, into small functions (`worldEdgeCar`, `worldEdgeFoot`, `surfaceAt`, `nearestRoad`). Port Lumen keeps its own versions; the Eko parts override them, using the override pattern the code base already uses. A fixed-input replay test will prove Port Lumen's car and avatar positions are identical before and after this move.
- **To verify first in Phase 2:** that the artifact viewer lets one page open the other. If it does not, the fallback is one file with a boot-time world switch (Port Lumen still runs only its own build sequence, but the file is larger).

---

## 4. Proposed Eko City map (for your corrections)

All names are **working names**. Please replace any that feel wrong; you know Lagos and I don't.

Scale: about **2.4 km × 1.8 km** (roughly 15× Port Lumen's land area), split into 200 m streaming chunks. Dense where people are; water and bridges give the long views.

```
                N
   ┌───────────────────────────────────────────┐
   │  AGEGE-like     MUSHIN-like    IKEJA-like  │  Mainland
   │  (workshops)    (dense res.)   + Gadget    │
   │                                Village     │
   │  OSHODI-like interchange ═══ expressway ═══│
   │  SURULERE-like   YABA-like (campus,        │
   │  (stadium,        printing, students)      │
   │   theatre)       OYINGBO-like market       │
   │ PORT  AJEGUNLE   MAKOKO-like stilts ~~~~~~ │
   │ (cranes) -like   ~~~~~ LAGOON ~~~~~~~~~~~~ │
   │ MILE 2-like  ~~~~~ long LAGOON BRIDGE ~~~~ │  (Third Mainland-inspired,
   │ ~~~~ channel ~~~~ ISLAND old market        │   about 1.1 km, elevated)
   │                  (Balogun/Idumota-like)    │
   │          IKOYI-like ── VI-like towers ──── │  Island
   │          (compounds)   ATLANTIC-like       │
   │                        reclaimed edge      │
   │  ════ beach ══════════ LEKKI-like strip ══ │  Coast
   └───────────────────────────────────────────┘
                 Atlantic Ocean (south)
```

| Area (working name) | Inspired by | Character | First landmark |
|---|---|---|---|
| Gadget Village | Ikeja / Computer Village | dense electronics and repair stalls, offices, admin buildings | Gadget Village arcade |
| Sabo Heights | Yaba / Sabo | campus, hostels, printing, tech hubs, cheap food | university gate |
| Masha Park | Surulere | older family homes, pitches, viewing centres, salons | stadium |
| Arts Roundabout | National Theatre | cultural venue | the "hat" theatre |
| Workshop Quarter | Mushin / Agege | dense housing, mechanics, vulcanisers, markets | Agege bread bakery |
| Interchange | Oshodi / Mile 2 | bus terminal, footbridges, BRT, markets | terminal and footbridges |
| Ajeg Town | Ajegunle | dense, music, football, workshops | community pitch |
| Port of Eko | Apapa / Tin Can | cranes, containers, trucks | container cranes |
| Water Town | Makoko | stilt houses, walkways, canoes, fishing | (respectful, lived-in; no "attraction" framing) |
| Lagoon Bridge | Third Mainland Bridge | 2×3 lanes on piers, lights, skyline views | the bridge itself |
| Isale Market | Balogun / Idumota / Oyingbo | fabric streets, wholesale, food | market streets |
| Royal Ikoyi | Ikoyi / Banana Island | walls, gates, guards, quiet roads | gated island estate |
| Marina Towers | Victoria Island / Eko Atlantic | towers, hotels, lounges, reclaimed waterfront | glass towers on the sea wall |
| Lekki Strip | Lekki | estates, plazas, fuel stations, construction | toll-style gate, beach |

Markets by type (Phase 3–5): fabrics (Isale Market), produce (a Mile 12-like yard on the mainland edge), electronics (Gadget Village, an Alaba-like wholesale street), car parts (a Ladipo-like street near the workshops), student market (Sabo Heights).

---

## 5. Systems Eko City needs that Port Lumen does not have

| System | Plan |
|---|---|
| Road graph | Nodes and edges with road class (expressway, arterial, local, market lane, bridge), lanes, speed, one-way. Replaces the 9×9 grid for traffic, police, peds, minimap and car recall. |
| Streaming | Chunked builder: each 200 m chunk builds its batched geometry and collision on demand within a few ms per frame, and is disposed when far away. Low-detail skyline shells stand in for far chunks (needed for the bridge views). |
| Traffic | Vehicles on the road graph with lanes, junctions, lights, following distance, horns; density by district and time. Danfo, BRT, keke, okada (zone-limited, with enforcement), trucks. |
| Transport you can use | Danfo with driver and conductor (fares, calling destinations, informal stops), BRT on its own lanes, keke, okada within its zones, ferry or canoe at the lagoon. |
| People | District populations with roles and simple schedules (open stall, work, eat, go home), pooled and simulated less when far away. |
| Dialogue | English, Pidgin and Yoruba lines by role, place and time, kept short. **You review every line before it ships.** |
| Food and shops | Stalls and restaurants with buy, wait and eat outcomes using the existing money and health. |
| Audio | District ambience made procedurally with Web Audio (as the current game does), with distance fall-off. Real recordings can be added later. |
| Weather | Tropical presets; rain wetness and puddles; local waterlogging only where drainage is poor. |
| Saves | See §6. |

### Vehicles

- **Already integrated:** six cars from the LowPoly Cars pack (saloon, two-tone, muscle, pickup, wagon, SUV).
- **Also in the pack, and suitable for Eko City:** a box truck, a flatbed truck, a tanker-style truck, a trailer and more SUVs (cargo traffic, port).
- **Not in the pack:** danfo minibus, okada, keke, BRT bus. These will be built in code to the briefs' descriptions unless you supply models.
- Every new model goes through the same converter (`tools/cars/`) and the same checks (scale, orientation, pivot, wheels, polygon count, mirrored parts).

---

## 6. Save data plan

- `portlumen-save-v1` is **never written by Eko City**, and its format does not change.
- Before the first trip, a one-time backup goes to `portlumen-save-v1.backup`.
- New key `ekocity-save-v1` holds Eko-only progress (position, Eko jobs, collectibles, places discovered).
- New key `world-travel` holds the destination and the "booting" flag used for recovery.
- **Decision for you:** what is shared between the worlds. My suggestion: shared cash, outfits, weapons, characters and owned cars; separate jobs, collectibles and property.

---

## 7. Performance budget (phone, Lite mode)

| Item | Budget |
|---|---|
| Draw calls in view | ≤ 150 |
| Triangles in view | ≤ 350k |
| AI vehicles simulated / drawn | ≤ 40 / ≤ 25 |
| Pedestrians drawn with animation | ≤ 30 (the rest cheaper or hidden) |
| Chunk build | ≤ 6 ms per frame, spread over frames |
| Eko page load to playable | ≤ Port Lumen's (about 2 s in the 4× throttled test) |
| Port Lumen | **no change** (it never loads Eko code) |

---

## 8. Staged plan

Each phase ends with tests, a progress entry in `docs/EKO_CITY_PROGRESS.md`, and a playable build.

**Phase 2 — Foundation (first deliverable: a navigable empty-ish city)**
1. Check that the artifact viewer allows travelling between two pages (decides C or the fallback).
2. Split `build.py` into two entry pages; Port Lumen byte-compare against today's build apart from the travel hook.
3. Move the inline geography into world hooks; replay test proves Port Lumen is identical.
4. Travel: save, loading screen with the destination, open the other page; recovery path; save backup.
5. Eko geography: ground, lagoon, ocean, channel, island outlines; road graph for the arterials, the Lagoon Bridge and the island bridges.
6. Streaming chunks with simple massing per district (block shapes and heights only).
7. Driving and walking with collision, minimap and full map from the road graph, safe spawn points, `placeName` with Eko names.
8. Tests: travel both ways 10 times, save survives, Port Lumen replay identical, Eko frame-rate and memory numbers.

**Phase 3 — Look of the city:** district building kits (apartment blocks with balconies and tanks, mixed-use, compounds and walls, stilt houses, towers, warehouses), street furniture (poles and cables, gutters, kiosks, generators), bridge details, skyline shells, lighting and weather presets.

**Phase 4 — Transport:** danfo (variants, driver, conductor, fares), BRT and lanes, keke, okada zones and enforcement, trucks and port traffic, boats; traffic on the road graph.

**Phase 5 — People:** populations, schedules, markets, vendors, workshops, viewing centres, dialogue you've reviewed, audio zones.

**Phase 6 — Gameplay:** food, shops, transport rides and jobs, deliveries, market errands, football, discovery.

**Phase 7 — Optimisation and testing:** long drives across all chunks, memory over time, Lite mode, travel and save recovery, both worlds.

---

## 9. Decisions I need from you

1. **Name.** Brief 1 says "rename the project to Eko City"; Brief 2 says Eko City is a new destination inside Port Lumen. My suggestion: keep the game as Port Lumen with Eko City as the second world, and keep the repo name `eko_city`. Which do you want?
2. **Shared progress** between worlds (§6): is my suggestion right?
3. **How you travel there:** an airport desk or a ferry at Port Lumen's pier, plus a "Travel" app on the phone menu?
4. **District names and map** (§4): any corrections before Phase 2 lays roads.
