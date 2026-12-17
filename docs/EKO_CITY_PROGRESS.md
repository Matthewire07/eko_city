# Eko City — progress log

Status words: **Implemented and tested**, **Implemented, not fully tested**, **Partly implemented**, **Planned**.

## Phase 1 — Audit and preservation (2026-12-15)

- Files created: `docs/EKO_CITY_PHASE1.md`, `docs/EKO_CITY_PROGRESS.md`.
- Files modified: none of the game code. `README.md` links the new docs.
- Port Lumen: unchanged. Baseline smoke test passed (load, drive, on foot, café, Your House, metro; no errors).
- Rollback point: see `docs/EKO_CITY_PHASE1.md` §1.
- Decisions waiting on the developer: see `docs/EKO_CITY_PHASE1.md` §9.

| Feature | Status |
|---|---|
| Audit of architecture, save system, map dependencies | Implemented and tested (done) |
| Eko City world, travel, map, transport, people | Planned |

## Phase 2 — City foundation and travel (2026-12-16)

Decisions taken (developer said "go with your suggestions"): the game stays **Port Lumen** with Eko City as a second world; cash, outfits, weapons and owned cars are shared, while jobs, collectibles and property stay per world; travel is by a travel desk on Port Lumen's beach by the pier, plus **Menu → Travel**; district names and map follow the Phase 1 draft.

### How it is built
- **Two pages.** `build.py` now writes `port-lumen.html` (unchanged game plus the travel desk) and `eko-city.html`. Both must sit in the same folder. Travelling saves the current world, writes the shared profile, shows a loading screen and opens the other page, so the world you leave is unloaded completely.
- **Eko City** reuses every engine part and replaces only map-specific functions (`bounds`, `footBounds`, `surfaceAt`, `groundH`, `footY`, `placeName`, `resetCar`, `callCar`, minimap, full map, `updateWorld`). Port Lumen's builders are present in the page but never called.
- **Saves.** Eko City writes only `ekocity-save-v1` and `shared-profile-v1`. It never writes `portlumen-save-v1`, and that save's format is unchanged. Port Lumen reads the profile on load only if Eko City wrote it after Port Lumen's last save.

### Files
- New: `src/travel.js` (travel system, Port Lumen desk, Travel menu), `src/eko/e1_world.js` (geography, districts, bridges, roads, landmarks, spawn, physics hooks), `src/eko/e2_build.js` (ground, water, roads, bridges, landmarks, buildings, chunk streaming, maps), `src/eko/e3_boot.js` (Eko City's boot, save, error recovery, test hooks).
- Modified: `build.py` (builds both pages), `src/p7.js` (the on-foot world edge moved into a `footBounds()` hook, behaviour identical), `src/p6b.js` (three extra test hooks: `travel`, `cash`, `where`, `desk`), `.gitignore` (build outputs).

### Status
| Feature | Status |
|---|---|
| Port Lumen unchanged | **Implemented and tested.** Fixed-step replay identical before and after (walking into the sea, walking off the map edge). Smoke test: load, drive, café, Your House, metro; no errors. |
| Travel Port Lumen → Eko City → Port Lumen | **Implemented and tested.** Three round trips in a row through the desks and the test hook, over http, no errors. You arrive at the Eko airport forecourt, and back at the Port Lumen desk with "Welcome back". |
| Shared cash both ways | **Implemented and tested.** Port Lumen keeps cash per character, so the profile is handed to the active character. |
| Shared cars, outfits, weapons | **Implemented, not fully tested** (same code path as cash; only cash was checked). |
| Port Lumen save untouched by Eko City | **Implemented and tested** (byte-identical across each Eko visit). |
| Missing Eko page | **Implemented and tested:** the desk shows "Eko City isn't available here (404)" and you stay. |
| Boot guard ("didn't finish loading last time") | **Implemented and tested** (Return to Port Lumen works). Error screen and the 45 s timeout: implemented, not tested. |
| Map: 15 districts, lagoon, harbour channel, Atlantic, 3 bridges, ~170 road pieces, ~4,000 buildings | **Implemented and tested** (loads in about 1–2 s headless). |
| Lagoon Bridge, Apapa Bridge, Carter Bridge | **Implemented and tested:** driven end to end; the car stays on the deck (max height 7.5 m / 6 m). |
| Bridge barriers, water edge, Water Town decks, building collision | **Implemented and tested:** side rails hold; the car stops nose-first at the shore and can reverse away; you can't walk off the stilt walkways or into the lagoon; cars stop at buildings. |
| Building detail streaming (200 m chunks) | **Implemented and tested:** 0.1–2.5 ms per chunk; heap steady at about 45–60 MB. |
| Low quality budget | **Implemented and tested:** 26–90 draw calls at the busiest spots (was 192); 135k–210k triangles. |
| Minimap and full map with district names | **Implemented and tested** (visual check). |
| Real phones, Safari | **Not tested.** |
| Traffic, people, police, jobs, shops, interiors, transport in Eko City | **Planned** (Phase 3 onward). |
| Lagos-specific facades, signage, danfo buses, okada | **Planned** (Phase 3). Buildings currently reuse Port Lumen's facade textures. |
| Character switching inside Eko City | **Not available:** you play the character you travelled as. |

### Rollback
- Code: `git checkout 4d5dd0a -- . && git clean -fd src/eko` then `python3 build.py` restores the Phase 1 state (Port Lumen only).
- Player data: delete `ekocity-save-v1`, `shared-profile-v1`, `world-travel`, `ekocity-booting`, `portlumen-page` and `portlumen-save-time` from localStorage. `portlumen-save-v1` is never touched by Eko City.

## Phase 3 — Look of the city (2026-12-16)

### What changed
- **Building kits** (`src/eko/e2b_look.js`), all drawn on canvases at start-up, near-white so each building's paint colour shows through:
  - Apartment blocks (three kinds): burglar-proof bars, balconies with washing, AC units, rain stains.
  - Afro-Brazilian old-town houses (Isale Market): cornices, arched windows, louvred shutters, some open.
  - 1970s office blocks with vertical sun fins (Gadget Village, Sabo Heights, Marina podiums).
  - Duplexes with crossed window grilles (Lekki, Royal Ikoyi, Masha Park).
  - Workshops and warehouses with roller shutters (workshop districts, markets, port).
- **Paint palettes per district** (cream, yellow, peach, sky blue, mint, pink and more on the mainland; softer colours in the old town; whites in the estates).
- **Shopfronts** on the ground floor of busy streets, under corrugated awnings. Three shops per 12 m, each with a painted signboard over a roller shutter or an open front full of goods. There are 15 invented sign names (for example "MAMA T PROVISIONS", "GOD'S GRACE PHONES", "BUKA · HOT FOOD", "VULCANIZER", "POS · BANKING"). **Developer to review.**
- **Roofs:**
  - Flat roofs with parapets, black (sometimes blue) water tanks on stands, and satellite dishes. Some roofs have columns with bare rebar for a floor not yet built.
  - Corrugated gable roofs in rust and grey on workshops, markets, the port and many old-town houses.
  - Hip roofs in tile colours on duplexes.
- **Street furniture:**
  - Electric poles with crossarms, some transformers, and sagging wires along local and arterial roads.
  - Open concrete gutters with gaps at crossings along local roads in the older districts.
  - Kiosks with two-colour umbrellas and plastic chairs at street corners.
  - Generators beside shops.
  - Street lights along expressways and arterial roads, lit at night.
  - Billboards with four invented adverts: "EKO LAGOON FERRIES", "SUNNY MALT", "KEEP EKO CLEAN", "MEGA NOODLES". **Developer to review.**
- **Bridges:** green overhead direction signs at both ends of each bridge, naming the district ahead.
- **Skyline:** far buildings now show windows (mapped from world position in the shader), and those windows light up at night.
- **Weather:** new **Harmattan haze** option (Menu → Weather, Eko City only), with dusty fog, a softened sun and a hazy skyline.
- **Fixes and speed:**
  - Road markings no longer glow at night.
  - Markings and gutters are flat quads (2 triangles instead of 12).
  - Building a chunk is spread over frames (about 3 ms a frame, one material merged per step) and uses a faster merge written for Eko City (`ekoMerge`).

### Status
| Feature | Status |
|---|---|
| Building kits, paint, shopfronts, roofs | **Implemented and tested** (visual checks in Mushin, Isale, Interchange, Oyingbo, Lekki, by day, dusk and night) |
| Street furniture, wires, kiosks, billboards, street lights | **Implemented and tested** (visual checks; poles, kiosks and billboard legs block cars and people) |
| Bridge direction signs | **Implemented and tested** (visual check on the Lagoon Bridge) |
| Skyline windows | **Implemented and tested** (visual check by day and night) |
| Harmattan haze | **Implemented and tested** (visual check on the Lagoon Bridge) |
| Low quality budget | **Tested:** 55–97 draw calls and 141k–210k triangles at the busiest spots; worst chunk-building frame about 4–5 ms on this machine (was up to 9 ms) |
| Port Lumen | **Unchanged:** `port-lumen.html` is byte-identical to the Phase 2 build |
| Physics and travel after the changes | **Tested:** same results as Phase 2 (bridges, shore, barriers, buildings; three round trips, cash both ways, Port Lumen save untouched) |
| Real phones, Safari | **Not tested** |
| Danfo, BRT, keke, okada, traffic, people | **Planned** (Phases 4 and 5) |

### Rollback
- Code: `git checkout 3cddff6 -- . && git clean -fd src/eko` then `python3 build.py`. Phase 3 adds no new save data.

## Phase 3b — Visual authenticity pilot (2026-12-16)
The audit and plan are in `docs/EKO_CITY_VISUAL_AUDIT.md`. One street block in Mushin Lanes, around the crossroads at about (-319, -654), was rebuilt with Lagos street rules. **The rest of the city is unchanged until the developer approves.** Open `eko-city.html?pilot=0` to see the old block.

### Files
- `src/eko/e2c_pilot.js` (new; renamed `e2c_streets.js` in Phase 3c): the pilot's plots, buildings, walls, poles and wires, trees, vehicles, stalls, road dust and haze.
- `src/eko/e2_build.js`:
  - the `PILOT` rectangle and `?pilot=0`;
  - old rules still draw the same random numbers inside the pilot but place nothing there;
  - no road markings in the pilot;
  - a very full material is merged in parts across frames, which also helps every chunk.
- `src/eko/e2b_look.js`:
  - per-building variety is keyed to a stable id;
  - furniture planning inside the pilot checks against the old buildings, so the random sequence is unchanged;
  - chunk extras can be drawing functions.
- `src/eko/e3_boot.js`: test hooks `pilot`, `matCheck`, `outside`, `outsideList`, `dist`.
- `build.py`: adds `e2c_pilot.js` (now `e2c_streets.js`).

### Status
| Check | Result |
|---|---|
| Pilot loads, no errors, every per-frame update runs | **Tested** (`probe` empty, no page errors) |
| Materials and textures | **Tested:** 178 meshes, none without a material or with a missing texture image |
| Roads through the pilot | **Tested:** 8 drives along all 6 streets that touch the block, each end to end |
| Collisions | **Tested:** walking at 5 pilot buildings and driving at 2 stops outside; a car stops at the danfo |
| Rest of the city unchanged | **Tested:** 4,232 buildings outside the block have the same fingerprint with the pilot on and off; furniture is identical except 2 wire spans that now join the new poles |
| Performance (Low quality) | **Tested:** +7 draw calls and +6–10k triangles at the pilot (97 calls / 187k triangles vs 90 / 177k); worst chunk-building frame about 4–5 ms after splitting big merges (it was 18 ms before that fix) |
| Travel and Port Lumen | **Tested:** 3 round trips, cash both ways, Port Lumen save untouched; `port-lumen.html` byte-identical (sha256 eca5be1c…) |
| Real phones, Safari | **Not tested** |
| City-wide rollout | **Not started**: waiting for the developer's review |

### Rollback
`git checkout 2c5570c -- . && git rm -q --cached src/eko/e2c_pilot.js; rm -f src/eko/e2c_pilot.js docs/EKO_CITY_VISUAL_AUDIT.md`, then `python3 build.py`. The pilot adds no save data.


## Phase 3c — City-wide street rollout (2026-12-16)

Approved by the user after the Mushin pilot. The pilot rules now cover every district family. Full details are in `docs/EKO_CITY_VISUAL_AUDIT.md` §9.

### Files
- `src/eko/e2c_streets.js` (replaces `e2c_pilot.js`):
  - per-style recipes, plot planning and pilot-style buildings;
  - walls and gates, container shops, stalls, cars, generators and trees;
  - road wear and potholes, poles and service drops, crossroads scenes (danfo, keke, okada);
  - Ikoyi compound gates, Isale and Oyingbo market sheds, city-wide haze.
- `src/eko/e2_build.js`: the `NEWLOOK` flag; `inNew()` and `famAt()`; low-density local roads; split merges.
- `src/eko/e2b_look.js`: building hash by `hid`; skips kiosks and poles where the new rules apply; occupancy checks.
- `src/eko/e3_boot.js`: test hooks.
- `build.py`, `README.md`.

### Families
| Family | Districts | Look |
|---|---|---|
| Low | dense, workshop, market, oldmarket | laterite, walls, containers, wear, many wires |
| Developing | oldres, interchange, campus, commercial | lighter treatment, offices and flats |
| Modern | luxury, towers, estate | kerbs, palms or trees, Ikoyi gates and hedges |

Water Town, the port and the airport are unchanged.

### Status
| Check | Result |
|---|---|
| Port Lumen build | Tested: byte-identical (sha256 eca5be1c…) |
| Materials / page errors | Tested: 182 meshes, 0 bad, 0 errors |
| Unrolled areas | Tested: identical with the new look on and off (280 buildings, 408 furniture items) |
| Driving into buildings | Tested: 12/12 stops, 2.3–7.4 m from the wall |
| Driving through districts | Tested: 16 of 18 routes pass both ways. The 2 misses are road ends that behave the same in the old city |
| Walking | Tested: 10/10 |
| Travel and saves | Tested: 3 round trips; cash kept; Port Lumen save untouched |
| Boot | Tested: merge step 141 ms (was 46 ms); heap 23–24 MB (was 12–13 MB) |
| Low quality | Tested (desktop Chromium): up to 212k triangles / 121 draw calls in Ajegunle (was 192k / 115) |
| Real phones, Safari | Not tested |

### Rollback
- To show the old city: add `?newlook=0` to the URL. Nothing is saved, so this is safe.
- To go back to the pilot only: `git checkout 2f05e39 -- . && git rm -q --cached src/eko/e2c_streets.js; rm -f src/eko/e2c_streets.js`, then `python3 build.py`.
- To go back to before the pilot: use `2c5570c` the same way, then also remove `e2c_pilot.js` and the audit doc.

## Phase 4 — Transport (2026-12-16)

### What changed
All of it is in the new file `src/eko/e4_transport.js`.

- **Road graph.**
  - Built at start-up from Eko's road pieces and the three bridges: about 900 junctions and 1,400 road links.
  - Lanes that would run into something solid (market stalls, parked danfos, the Lekki toll-gate pillars, the Interchange canopy posts) are found automatically, and traffic avoids them.
- **Traffic.**
  - Up to 40 vehicles on desktop and 22 on Low or phone Lite, recycled around you and thinner at night.
  - They drive on the right and keep to their lane. At junctions they wait their turn: traffic going straight on the same road can share a junction, turning traffic waits. There are no traffic lights.
  - They stop behind you and honk. Danfos and okadas honk now and then.
- **Lagos vehicle classes,** each kept to its own roads:
  - **Danfo:** yellow minibus with two black stripes, the conductor at the open door and a load on the roof. Pulls over anywhere to pick people up.
  - **Keke:** tricycle. Not on expressways, bridges or the island, except Lekki side streets.
  - **Okada:** motorbike taxi with a helmeted rider, sometimes a passenger. Not on expressways, bridges or the island.
  - **Trucks and tankers:** mostly on main roads and around the port.
  - Cars, SUVs (more on the island), yellow taxis, vans and pickups.
- **The mix depends on district and road.** The island is mostly cars and SUVs. Mushin and Ajegunle side streets are mostly kekes and okadas. The port is mostly trucks.
- **BRT line:**
  - Runs from the Interchange down Carter Approach, over Carter Bridge, through Isale Market and along Island Way to Lekki Gate (about 2.1 km).
  - Has its own red-brown inner lanes with a low kerb, and six stations in the middle of the road.
  - Three buses run in both directions. Board at a station ($2), choose to get down at the next station.
- **Danfo parks** (8: Mushin, Oyingbo, Interchange, Masha, Ajeg, Isale Eko, Lekki, Agege):
  - A waiting danfo, a conductor calling out destinations, a shelter and a sign.
  - Talk to the conductor, choose a destination and pay the fare ($2 to $7 by distance).
  - Then ride along in traffic, or "doze off" to skip the ride. Shout "Owa o!" to get down at the next corner.
- **Apapa truck queue:** 27 trucks and tankers parked nose to tail in the kerb lane of Apapa Road towards the port. Traffic passes in the other lane.
- **Lagoon ferry** between Oyingbo Jetty and Marina Jetty ($3), riding across in real time. **Canoes** go round in slow loops on the lagoon, some with a second person and nets.
- **Lights:** traffic has headlights and tail-lights at night and in fog or rain.
- **Rules for you:**
  - Driving in the BRT lane for more than a few seconds earns a $25 fine.
  - Riding your motorbike on an expressway, a bridge or the island earns a warning, then a $30 fine.
- **Fixes:**
  - Police in Eko City now appear on Eko's roads and stay on land. Before, they used Port Lumen's street grid.
  - Port Lumen's red-light check no longer runs in Eko City. It could fire at Port Lumen's junction positions, though Eko has no traffic lights.
  - Your car now collides with traffic on raised bridge decks.
- **Carjacking** works on ordinary cars, SUVs, taxis, vans and pickups. Lagos-only vehicles and parked danfos can't be taken: there is no driving model for them yet.
- **Low quality:**
  - Traffic cars use simple box bodies instead of the detailed models (about 800 triangles instead of 2,400–4,300).
  - Look-alike kinds share one mesh.
  - Canoes, the truck queue and conductors are drawn only when you're near.

**Developer to review:** conductor calls ("{place}! {place}! Enter with your change o!", "{place}, straight! One chance!", "{place}! E remain one person!", "Owa o!"), park names, fares, the BRT route and station names, and the fine amounts.

### Status
| Feature | Status |
|---|---|
| Road graph, lane checks | **Tested:** 902 junctions, 1,405 links, 1,395 usable, 21 blocked lanes avoided |
| Traffic driving, junctions, recycling | **Tested** (5 districts × 16–24 s, plus aerial views): no vehicle drove into a building, none stuck, no errors |
| Danfo ride, "Owa o!", doze off | **Tested:** boarded at Mushin, rode, got down at the next corner; dozed from Interchange to Isale Eko |
| BRT | **Tested:** boarded at Interchange, got down at Carter Approach |
| Ferry | **Tested:** boarded at Oyingbo Jetty, waited out the dwell, crossed the lagoon and stepped off at Marina Jetty (700, 313) |
| BRT-lane fine | **Tested:** driving in the bus lane on Carter Approach for more than 3 s cost $25 |
| Okada ban | **Tested:** riding a motorbike on the expressway showed the warning, then a $30 fine after about 6 s on banned roads. The BRT fine and the okada fine now have separate cooldowns |
| Police on Eko roads | **Tested:** at wanted level 2, three police cars spawned on roads, none in the water |
| Bridge-deck crashes with traffic | **Implemented, not tested** |
| Night lights | **Tested** (screenshot) |
| Low quality budget | **Tested:** 37–144 draw calls (budget 150), 141k–256k triangles (budget 350k); Phase 4 adds 9–18 draw calls and 23k–33k triangles |
| Traffic update cost | **Tested:** 0.34 ms a frame on average, 1.6 ms at worst (when spawning) |
| Port Lumen | **Unchanged** (byte-identical) |
| Real phones, Safari | **Not tested** |
| People on the streets, keke/okada rides, transport jobs | **Planned** (Phases 5 and 6) |

### Rollback
- Road lookup now registers every cell a road covers, not just its centre line (this was why the BRT fine never fired at first).
- Code: `git checkout 743c5c0 -- . && git rm -q --cached src/eko/e4_transport.js; rm -f src/eko/e4_transport.js`, then `python3 build.py`. Phase 4 adds no save data.

## Phase 4b — Systems: driving, police and people, in both worlds (2026-12-16)

The developer asked that this apply to Port Lumen as well as Eko City. Full details, test numbers and limits are in `docs/EKO_SYSTEMS_AUDIT.md` (§9–§12).

### Files
- `src/sys/s1_vehicles.js`: shared vehicle physics, traffic drivers and the collision pass.
- `src/sys/s2_police.js`: police that drive, see and search.
- `src/sys/s3_people.js`: pedestrians, witnesses, carjack reactions and Eko pavement pedestrians.
- `build.py`: the `SYS` list adds these files to both pages.

### Status
| Feature | Status |
|---|---|
| Shared vehicle physics, traffic that brakes, queues, passes and reverses out of trouble | **Implemented and tested** (90 s soaks: Port Lumen 0 hits, 0 stuck; Eko 0–3 light hits, 0 stuck at the end) |
| Police on real physics, with sight lines, search and officers on foot | **Implemented and tested** (busts, chases, escapes; 0 frames in buildings, 0 teleports) |
| Pedestrian reactions, witnesses who report, carjack decisions, parked cars with alarms | **Implemented and tested** (scripted) |
| Eko City pedestrians (3, 9 or 14 by quality), with Lagos lines | **Implemented and tested** (scripted; one screenshot check) |
| Automatic fallback to the previous code after repeated errors | **Tested** in both worlds for all three systems |
| Eko Low budget | **Tested:** worst 147 draw calls and 271k triangles (budget 150 / 350k) |
| Port Lumen save, travel between cities | **Tested:** save untouched over 3 round trips |
| Balance by hand (how easy escaping or carjacking feels) | **Not tested** |
| Real phones, Safari | **Not tested** |

### Rollback
Set `SYS = []` in `build.py` and rebuild, or remove entries from the end of `SYS` one stage at a time. In git: `git checkout 897c8cb -- . && git rm -rq --cached src/sys && rm -rf src/sys`, then `python3 build.py`. No save data was added.

## Phase 4c — Crossing pedestrians, the motorbike, okadas and kekes (2026-12-16)

### What changed
- **Pedestrians wait for a gap at junctions (Eko City).**
  - They now stop at the kerb before crossing. They check the traffic every quarter second and cross only when no vehicle is in the crossing or about to reach it.
  - They walk across instead of jumping to the far side.
  - After 20 s with no gap, they turn back.
  - Drivers see a person on the crossing and brake for them.
  - Pedestrians turn at the kerb, not in the middle of the junction.
  - Fixed an old bug: pedestrians far from the player were never actually moved back near them.
- **New models (supplied by the developer, CC-BY-4.0).**
  - "Honda CB 750 F Super Sport 1970" by Alex.Ka. (https://sketchfab.com/Alex.Ka.).
  - "3D Model – Passenger Tricycle (Keke Napep)" by Flashtech Studio (https://sketchfab.com/Flashtech).
  - Both were simplified, with colours baked in:
    - Honda: 1,447 triangles (686 on Low).
    - Keke: 4,039 triangles (1,926 on Low).
- **The player's motorbike (both cities) is now the Honda.**
  - The player's character sits on it: hips on the seat, feet on the pegs, hands on the bars.
  - The pose is worked out live from the character's skeleton.
- **Okadas and kekes in Eko traffic use the new models, with riders.**
  - Okadas carry a rider, and some carry a passenger.
  - Kekes carry a driver, and some carry two passengers in the back.
  - The riders are game characters posed on the seats and baked into simple meshes, about 500 triangles each (260 on Low).
  - Each kind is still one draw call.
- **Unchanged:** the small parked kekes and okadas in street scenes still use the old box models. They are static scenery, and this keeps the budget.

### Files
- `src/p18_rides.js`: model loading, seat poses, rider posing and baking, and the player's motorbike.
- `src/rideassets.html`: the converted models and baked riders (122 KB).
- `src/eko/e4_transport.js`: `trKeke` and `trOkada` use the models; keke length is 2.6 m and width 1.25 m.
- `src/sys/s3_people.js`: crossing behaviour.
- `src/sys/s1_vehicles.js`: `ghost` bodies, which drivers see but the collision pass ignores.
- `tools/rides/`: how to rebuild the models (see its README).

### Status
| Feature | Status |
|---|---|
| Pedestrians wait for a gap | **Tested** (scripted, 120 s, 14 pedestrians, 3 runs: 0–4 close passes, never closer than 0.29 m, 19–22 crossings, 1–3 gave up) |
| Honda as the player's motorbike, with the rider posed | **Tested** (screenshots in Port Lumen) |
| Okadas and kekes with riders, High and Low quality | **Tested** (screenshots in Mushin) |
| Eko Low budget | **Tested:** worst 146 draw calls and 283k triangles (budget 150 / 350k) |
| Rider pose while leaning into turns, on real phones | **Not tested** |

### Rollback
- To go back to the old boxes for the bike, okadas and kekes, remove `read('rideassets.html')` from both pages in `build.py` and rebuild. The code falls back by itself when the models are missing.
- To undo it all in git: `git checkout 8539e10 -- . && git rm -rq --cached src/p18_rides.js src/rideassets.html tools/rides && rm -rf src/p18_rides.js src/rideassets.html tools/rides`, then `python3 build.py`.
- No save data was added.

## Phase 5: People (first pass)

### What's in
- **Townspeople at work.** These are posed figures baked into the street batches. They add triangles but no draw calls.
  - Traders sit on stools behind roadside stalls, facing the street. Sometimes a buyer stands in front.
  - At Isale and Oyingbo markets, women sit between the tables of each shed. Buyers stand in the aisles, and traders stand at the shed ends.
  - At mechanic yards, one mechanic stands at the workbench and another squats on a low stool.
  - Some lock-up shops have a bench under the awning with one or two people sitting out front.
- **Viewing centres** in Masha Park, Mushin Lanes, Ajeg Town and the Workshop Quarter. Each is an open shed facing a road, with:
  - a TV showing a match: a green pitch, lines and players, all glowing so they show at night;
  - three benches of seated and cheering fans, and a few people standing at the back;
  - a generator, a hand-painted name board, and a fixture board with made-up clubs and a price.
- **The day's rhythm.** `EKO_DAY` sets how busy each hour is: quiet early, morning rush, the working day, evening rush, then quiet late. Walkers, hawkers and sound levels all follow it.
- **Hawkers** carry head trays of pure water, gala and plantain chips.
  - They wait just round the corner from busy mainland junctions.
  - When a car stops nearby, the nearest hawker walks to the driver's window (the left side, since Nigeria drives on the right) and stays until the car moves.
  - They work 06:30–19:30.
  - Numbers: Low 1 (on foot only), Medium 2, High 3.
- **Sound zones,** all made with Web Audio:
  - market murmur, louder by day;
  - workshop clinks by day;
  - generator hum, louder after dark;
  - a viewing-centre crowd with roars now and then, strongest in the evening.
  - Each fades with distance and goes silent indoors.
- **Skin tones and hair.** Eko townspeople, police, hawkers and baked riders get a range of skin tones, and light hair is darkened.
  - The player's characters are unchanged.
  - Port Lumen is unchanged (`CH_TONES` is off there).
- **Dialogue** for hawkers and the viewing crowd is drafted in English, Pidgin and Yoruba in `docs/EKO_PHASE5_DIALOGUE.md`. It is **off** (`EKO_LINES.approved=false`) until you review it.
- **Fewer draw calls.** A busy chunk's material used to be split into several meshes so its merge could be spread over frames. It is still spread over frames, but now ends as one mesh.
  - Mushin Low went from 149 to 127 calls.
  - The catch: whole-chunk meshes cull less precisely, so triangle counts rose a little.

### Files
- `tools/folk/`: `pose_folk.js` (poses and colours), `bake_folk.js`, `make_folk.js`, which produce `src/folkassets.html` (30 figures, 180 KB).
- `src/eko/e2c_streets.js`: `folkPut`, `folkBench`, the stall, shed, market and shopfront hooks, `ekoViewing` and `ekoViewingDraw`, and `PL_HAND_X`.
- `src/eko/e5_life.js` (new): `EKO_DAY`, the walker schedule, hawkers, sound zones and `EKO_LINES`.
- `src/eko/e2_build.js`: resumable chunk merging (`ekoMergeStart`, `ekoMergeStep`, `ekoMergeGeo`).
- `src/p10.js`: `chToneGeo` and `CH_TONES`. `src/p18_rides.js`: rider tones.

### Status
| Feature | Status |
|---|---|
| Both layout fingerprints unchanged | **Tested** |
| Stall, shed, market and bench people; viewing centres | **Tested** (screenshots) |
| Hawker walks to your stopped car's window, then goes back | **Tested** (scripted, Mushin, noon) |
| Hawkers approaching stopped traffic | Works in code (same path); **not watched on screen** |
| Walker and hawker numbers by hour | **Tested** (values at 02:24 and 18:00) |
| Sound zones | **Running without errors**; levels checked by script. **Not listened to**: please tell me if anything is too loud or too odd. |
| Eko Low budget, people and hawkers on | **Tested:** worst 129 draw calls / 333k triangles (budget 150 / 350k) |
| Smoke test, no errors | **Tested** |
| On real phones | **Not tested** |

### Not done yet in Phase 5
- Dialogue switched on (waits for your review).
- Workshops you can walk into, and vendors you can buy from. Those are Phase 6 (Gameplay).
- Static figures stay all day; only the animated hawkers and walkers follow the clock.

### Fixes after Phase 5 (user report)
- **Your compound gate now opens.** It used to be static scenery with a permanent blocker. Now it is two gate leaves (`homeGate` in `e2c_streets.js`). They swing in when you come within about 10 m, on foot or driving, and close behind you. The blocker is dropped while the gate is open. Tested: walked from the road through the gate into the compound.
- **Animals you can find:**
  - Your Eko compound now has a guard dog and three chickens.
  - On Low (phones), animals now also show while driving (up to 3), and up to 5 on foot (it was 3, and only on foot).

## Phase 6: Gameplay (first pass)

Everything is in `src/eko/e6_play.js`. It runs in Eko City only, and progress is saved in Eko's own save (`play` in `ekocity-save-v1`). Cash is shared with Port Lumen, as before.

### What's in
- **Food and shops.** They use the existing money, health and stamina:
  - **Roadside stalls (716):** puff-puff, boli and groundnut, Agege bread, gala, plantain chips, pure water. About a third of the stalls sell **suya and kilishi after 18:00**.
  - **Bukas (98 container shops with the buka sign):** sit down to eat amala, eba and egusi, jollof, or pounded yam and efo riro. 25 minutes pass, and you get full health and longer running. A buka also gives **delivery jobs**.
  - **Drinks, provisions and patent medicine stores (284):** chosen by the sign each container already shows.
  - **Hawkers:** buy pure water, gala or plantain chips on foot, or through the car window when a hawker comes to it.
  - **Viewing centres:** "Watch the match, ₦300". 45 minutes pass, and you see the full-time score of the fixture on the board.
- **Mechanics (219):** workshop yards fix your car for ₦50,000, vulcanisers for ₦20,000, while it is damaged. After a crash in Eko, a tip points you to them.
- **Food deliveries:** a timed job from a buka to a street address on the mainland. The pay goes up with distance.
- **Okada work:**
  - From six mainland motor parks (Mushin, Oyingbo, Interchange, Masha, Ajeg, Agege): hire a bike for ₦3,000, then pick up waving passengers on the pavement.
  - The passenger sits behind you on the bike. Take them to the named place to earn the fare, plus a tip if you are quick.
  - Following the real ban, okadas don't work on the island, bridges or expressways.
  - End the shift at the park or by the bike, and your own vehicle comes back. A hired okada is never saved as your vehicle.
- **Market errands:** Mama Titi at Isale Market and Mama Ngozi at Oyingbo Market send you to buy three things from stalls in the market (fabric, lace, rice, palm oil, crayfish, peppers and so on). Bring them back to be paid what you spent plus ₦5,000.
- **Football: Ajeg community pitch.** It is a laterite pitch with goals and benches, placed in Ajegunle by the layout code.
  - Kick about at any time: run into the ball, and run harder for a stronger shot.
  - Or play the **60-second shooting challenge** against a keeper, for ₦2,000 a goal, with your best score saved.
  - The keeper takes a moment to react, so shots near the posts score and shots down the middle are saved.
- **Discovery:** the first visit to each district and landmark (27 in all) gives ₦5,000 and a "Discovered (n/27)" note.

### Naira (after your review)
Eko City now shows money in **naira**. Your wallet is still shared with Port Lumen, which keeps it in dollars, so Eko converts at a fixed game rate of **₦1,500 = $1** (`NGN_RATE` in `src/eko/e1_world.js`). Example: $250 in Port Lumen shows as ₦375,000 in Eko. Eko prices are set in naira at Lagos street levels:
- **Food:** pure water ₦100; zobo, gala, plantain chips, puff-puff ₦300; malt ₦700; Agege bread, boli ₦1,000; chapman, bread and ewa agoyin ₦1,500; suya ₦2,000; kilishi ₦2,500; buka meals ₦2,500 to ₦4,000; paracetamol ₦500; first aid kit ₦10,000.
- **Getting around:**
  - danfo ₦300 plus ₦200 a kilometre; BRT ₦700; ferry ₦1,500; okada hire ₦3,000;
  - BRT-lane fine ₦50,000; okada task-force fine ₦25,000.
- **Pay:** a delivery pays ₦3,000 plus about ₦8 a metre; an okada fare is ₦500 plus about ₦3 a metre, with a ₦500 tip for a quick ride; an errand pays back what you spent, plus ₦5,000.
- **Bonuses:** ₦2,000 a goal; ₦5,000 per place discovered.
- **Port Lumen prices** that also apply in Eko (clothes, cars, hospital, police fines) are converted at the same rate.

### Words for you to check
Menus and prompts are plain English. No character speech was added; the Phase 5 lines are still off (`EKO_LINES.approved=false`) until you review `docs/EKO_PHASE5_DIALOGUE.md`. Please check these names and labels:
- **Errand givers:** Mama Titi (Isale), Mama Ngozi (Oyingbo).
- **Food:**
  - Amala, ewedu and gbegiri; Eba and egusi; Jollof rice and chicken; Pounded yam and efo riro.
  - Suya (with yaji and onions); Kilishi; Puff-puff; Boli and groundnut; Agege bread; Bread and ewa agoyin.
  - Zobo; Chapman; Malt drink; Pure water; Gala; Plantain chips.

### Files
- `src/eko/e6_play.js` (new).
- `src/eko/e2c_streets.js`: market sheds listed for errands (`EKO_MSHEDS`); a sign for the pitch.
- `src/eko/e3_boot.js`: save and restore `play`; place the pitch.
- `build.py`: adds e6 to the Eko build.

### Status
| Feature | Status |
|---|---|
| Both layout fingerprints unchanged | **Tested** |
| Stall, drinks, buka and night suya menus; health, stamina and cash change | **Tested** (by script, through the real menu buttons) |
| Food delivery from start to paid | **Tested** (by script; the walk was a teleport) |
| Okada work: hire, passenger seated behind you, drop-off fare, end of shift restores your car, save guard | **Tested** (by script, with a screenshot; the riding was teleported) |
| Market errand: buy three items, hand over, paid | **Tested** (by script) |
| Kick by walking into the ball | **Tested** (walked into it with the forward key) |
| Corner shot scores, middle shot saved, ₦2,000 a goal, best saved | **Tested** (by script) |
| Car fix at a yard; viewing centre; discovery; save written | **Tested** (by script) |
| Naira prices, pay and wallet (₦12,345,600 fits the money box); Port Lumen still shows $ | **Tested** (by script and screenshot). The BRT-lane and okada task-force fines were not triggered in the run after the change |
| Hawker buy on foot or through the window | Works in code (the prompt follows the Phase 5 hawker); **not tried on screen** |
| A full okada shift or delivery ridden by hand | **Not tested**: the headless browser is too slow to drive across town |
| Eko Low budget | **Tested:** worst 136 draw calls / 336k triangles (Ajeg, with the pitch), under 150 / 350k |
| Smoke test (both cities), no errors; Port Lumen fingerprint unchanged | **Tested** |
| On real phones | **Not tested** |

Screenshots: `docs/phase6_shots/okada_passenger.png`, `docs/phase6_shots/pitch_challenge.png`.

### Not done yet in Phase 6
- Walking into workshops, and dialogue with vendors (waits for your review of lines).
- Danfo conductor work, and errands in other markets.

## GPS route to your waypoint or job (both cities)
`src/sys/s4_gps.js`, included in both Port Lumen and Eko City.
- When you tap a place on the big map, or take a job or errand, the **route along the roads** is drawn on the minimap and the big map, the way a sat-nav does.
  - **Cyan** is for a waypoint you set; **gold** is for a job.
  - The last stretch, from the nearest road to the place itself (the pier, a compound, a market stall), is a straight line.
- A label under the minimap shows the **distance left and the destination** (for example "◆ 1.8 km · Isale Market"). The big map's info bar shows the same.
- **Routing:**
  - The route is worked out with A* on the city's road network: Eko's road graph (bridges included, main roads slightly preferred), and Port Lumen's street grid.
  - It is worked out again as you move, so a wrong turn gives you a new route. Each route takes under 1 ms to work out.
  - If no road joins the two points, the line goes straight to the target.
- No route is drawn during races (the race shows its own checkpoints) or indoors. Clearing the waypoint hides the label.
- **Tested:**
  - Eko: Mushin to Isale Market, 1.8 km by road through the Interchange and over Carter Bridge, against 1.3 km in a straight line. The distance went down as the player moved.
  - Port Lumen: Maple Heights to the pier.
  - No errors; both fingerprints unchanged.
  - Screenshots in `docs/gps_shots/`.

## Phase 7: Optimisation and testing

### What was tested
- **Long drives:** a scripted drive over the whole of Eko City (532 road points, 87 of the 110 chunks driven through; the others are water and map edges, loaded from nearby), twice in a row, on Low and in Lite mode. Port Lumen: 5 laps of the street grid.
- **Memory over time:** JS heap, GPU geometries and GPU textures measured at the same spot after each lap, after garbage collection.
- **Travel:** three round trips between the cities. Port Lumen's save is untouched while you are in Eko, and memory is the same after each return.
- **Save and start-up recovery** (`tools/tests/recov.js`, 12 of 12 pass):
  - resume where you saved;
  - start with a corrupted Eko save, a nonsense Eko save, a save in the lagoon (you land somewhere dry), a corrupted shared profile, or a corrupted Port Lumen save;
  - an unfinished last start offers Try again, Return to Port Lumen and Lite mode, and the first two were checked to work;
  - saving during okada work keeps your own car as your vehicle;
  - when storage is full, you get a message and nothing crashes.

### What was fixed
| Problem found | Fix |
|---|---|
| **GPU textures grew on long drives** (about 220 a lap in Eko). Each animated person and animal has a small bone texture; when one left for good (a pedestrian respawning as someone else, a passenger dropped off, a hawker going home), the texture was never freed. | `skinSweep` (`p10.js`): an animated mesh is tracked while it is drawn; once it has left the scene its texture is freed. three.js remakes it if the person comes back. Eko lap 1 → lap 2 textures: 313 → 536 before, **72 → 72 after**. |
| **Port Lumen geometry crept up** about 3 a lap: parked and abandoned cars removed far away kept their geometry. | Their geometry is freed when they are removed (`p12.js`, `sys/s3_people.js`). Laps 2–5: **760, 760, 760, 761**. |
| **Bloom's screen-sized buffers** were made on Low and Medium too, where bloom is never drawn (roughly 20–30 MB of GPU memory at desktop size). | They are made only when the game is on High, and freed when you switch down (`p8.js`). High looks the same. |

### Results (Eko City, Lite mode, the phone setting; budget from the Phase 1 plan)
| Item | Budget | Measured (worst over 2 laps of the city) |
|---|---|---|
| Draw calls | ≤ 150 | **148** |
| Triangles | ≤ 350k | **309k** (Low, fixed spots: worst 343k at Ajeg) |
| AI vehicles simulated / drawn | ≤ 40 / ≤ 25 | **22 moving** (30 in all, counting parked danfos and BRT buses) |
| Animated pedestrians drawn | ≤ 30 | **3** while driving, 16 on foot at the start |
| Chunk build per frame | ≤ 6 ms | **5.8 ms** worst (typically 3 ms) |
| Load to playable | about 2 s | **1.8 s** (Lite), 2.3 s (Low) in the headless test |
| Memory after lap 1 → lap 2 | steady | heap 84 → 74 MB, geometries 147 → 148, textures 72 → 72 |

Port Lumen (Low, 5 laps): heap 108–113 MB, geometries 760–761, textures 114, all steady.

### Not tested
- **Real phones.** All numbers come from headless Chromium with software WebGL. Frame rates there say nothing about a phone, so none are claimed. Memory and draw-call counts carry over; timings only roughly.
- Hours-long play. The longest run was about 10 minutes of continuous driving (two full laps of Eko City).

## Conductor work (danfo)

At any motor park, talk to the conductor and pick **Work as the conductor**, then a route. Code: `src/eko/e7_conductor.js`, with a small change in `e4_transport.js` so the driver pulls in to the kerb at a stop you call.

- **Loading:** call passengers; people walk up and board. The danfo leaves when all 14 seats are full, or after 30 s with 6 or more, or after 60 s.
- **On the road:** collect every fare. Some passengers pay with a big note, and you choose the change (right, too little, too much). A passenger who gets down before paying is a lost fare.
- **Stops:** when someone wants to get down, tell the driver. If you don't, the driver misses the stop and the passenger complains. People waiting at stops board when the driver stops.
- **Pay:** at the end you keep 40% of the fares, rounded to ₦50, plus tips. Fares are ₦300 + ₦200 per km. You can get down early and keep your share so far.
- **Words:** the menus and prompts are plain English. The only Pidgin lines are ones already in the game (the park conductor's lines, the TR_CALLS shouts and "Owa o!"), so no new lines need your review.

### Tested (headless browser)
- Full shift from Isale Eko to Interchange (1.1 km): 5 boarded while loading, 4 change dialogs, a stop called and made, 3 boarded at the stop, fares ₦4,400, pay ₦1,750 + ₦400 tips. No errors.
- Smoke test, Low budget (worst ajeg 136 draw calls, 343k triangles) and the fixed seeds are unchanged.

### Not tested
- Skipping a stop, a passenger getting down unpaid, and the "Get down (stop working)" path were not driven end to end.
- Not tried on a phone.

## Walk-in workshops

Workshop buildings in the workshop districts now have an open doorway with a painted sign, and you can walk in. Code: `src/eko/e8_workshops.js`.

- **Four trades**, picked per building with `mdlHash` (the layout's random numbers are unchanged):
  - mechanic (92 buildings);
  - tailor (39);
  - carpenter (48);
  - welder (44).
  Each trade has one room, built once in the interior zone like Port Lumen's shops. Every building of that trade opens into it, and you come back out at the door you used.
- **Inside:** talk to the master.
  - **Help out:** 5 fetch-and-carry jobs around the room, for example bringing a tyre to the car or taking the cut pieces to the sewing machines. A ring marks where to go. Each job pays ₦1,500, plus ₦500 if done within 15 s. Leaving the room ends the shift, and you're paid for the jobs you finished.
  - **Mechanic:** fixes your car for ₦40,000 if it is damaged and parked outside (within 40 m).
  - **Tailor:** sews you an outfit. This uses the existing outfit list and prices.
- **Hours:** open from 7:00 to 20:00.
- **Signs:** AUTO MECHANIC · PANEL BEATER, FASHION DESIGNER · TAILORING, FURNITURE WORKS · CARPENTER, WELDING & IRON GATES.
- **Words for you to check:** item names in the jobs (Ankara, buba, kaftan, brake pads, fan belt, gate frame and so on). Menus are plain English and no character speech was added.
- **Fix found on the way:** `addInter` stored a copy of each interaction, so the roadside hawker's "Buy from the hawker" prompt stayed at the map origin and never appeared. It now keeps the object itself (`src/p7.js`), so the hawker prompt follows the hawker.

### Tested (headless browser)
- All four rooms: entered from a real door, a full 5-job shift completed (₦10,000 each, all quick because the walk was a teleport), then left back to the street. Closed at night. Tailor menu lists outfits. No errors.
- Smoke test (both cities), Low budget (worst ajeg 136 draw calls, 341k triangles) and the fixed seeds are unchanged.

### Not tested
- Walking the jobs by hand (positions were teleported), and the mechanic fix with a damaged car outside.
- The hawker prompt on screen after the fix.
- Not tried on a phone.

Screenshots: `docs/workshop_shots/door.png`, `docs/workshop_shots/welder_job.png`.

## Christmas (both cities)

Code: `src/sys/s5_xmas.js`, shared by both builds. It is on from 1 December to 6 January by the device's clock. `?xmas=1` or `?xmas=0` in the address overrides it.

- **Eko City trees:** 16 decorated Christmas trees, with presents and a coloured-light star:
  - at the airport forecourt;
  - at the motor parks;
  - by Isale and Oyingbo markets, the Marina, Interchange, the Arts Roundabout, Lekki Gate and the university.
  Each has a two-sided street sign: **COMPLIMENTS OF THE SEASON** or **MERRY CHRISTMAS · HAPPY NEW YEAR**. Spots come from a scan for free ground (60 m apart at least), not from the layout's random numbers.
- **Shop lights (Eko City):** strings of coloured bulbs under about 45% of the shop awnings. They are left out on Low, to keep phones within budget.
- **Port Lumen:** a tree on Lumen Plaza with a MERRY CHRISTMAS banner.
- **Your house (both cities):** a small tree with a present. "Open your present" gives $50 (₦75,000 in Eko) once a season, saved as `state.xmasGift`.
- **Fireworks:** after dark (19:00 to 01:30), bursts in the sky around you every few seconds, and many more around midnight. The bang arrives late from far away (sound at 340 m/s). They are hidden indoors.
- **Greeting:** a "Merry Christmas" note a few seconds after you arrive.

### Tested (headless browser)
- Trees, signs, present (+₦75,000, then gone), fireworks and greeting in Eko City.
- Plaza tree and fireworks in Port Lumen. `?xmas=0` gives no trees.
- Low budget: worst Ajeg, 135 draw calls and 342k triangles. Smoke test and fixed seeds unchanged. No errors.

### Not tested
- Medium and High draw counts with the shop lights. The phone budget is Low, where they are off.
- Not tried on a phone.

Screenshots are in `docs/xmas_shots/`.
