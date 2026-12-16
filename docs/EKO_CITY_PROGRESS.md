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
