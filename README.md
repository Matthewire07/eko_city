# Port Lumen: project handoff README

Give this file to a new chat together with **port-lumen.html** (the playable game) and **port-lumen-source.zip** (the source split into parts). It explains what the game is, how the code is organized, how to rebuild and test it, and what is known to be unfinished.

---

## 1. What Port Lumen is

A GTA / Vice City–style open-world 3D game that runs in a mobile or desktop browser as **one self-contained HTML file** (about 2.3 MB). It is built with **three.js r128**, loaded from cdnjs. There is no server and no build step for the player: open the HTML file in Safari or Chrome (not a file preview).

Vibe: a fictional coastal city at sunset, with neon Art Deco hotels, palms, a synthwave radio, and three playable characters.

### External dependencies (loaded from the internet at runtime)
- `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` (required)
- `https://cdn.jsdelivr.net/npm/fflate@0.6.10/umd/index.js` (decompresses character models; without it, characters fall back to old blocky figures)
- Google Fonts: Chakra Petch (UI) and Pacifico (logo). These load non-blocking.
- Desktop only, loaded after start: three.js r128 example scripts from jsdelivr (CopyShader, LuminosityHighPassShader, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass) for the bloom glow.

---

## 2. Feature list (what the game has right now)

### City and world
- A 9×9 grid of blocks: block size 40 m, roads 14 m, pitch 54 m. The paved city spans ±250 m, with a beach and sea to the south (+z).
- **Districts:**
  - Downtown: glass towers, Lumen Plaza with a fountain, an LED screen and a sculpture.
  - Midtown: shops with signs, awnings and rooftop billboards.
  - Old Town: pastel row houses, plus a market with a working clock tower.
  - Maple Heights: suburbs with houses, pools, the Sunstop gas station and a playground.
  - Harbor District: warehouses, containers, oil tanks, chimneys with smoke, cranes and a cargo ship.
  - Beachfront ("Ocean Drive"): Art Deco hotels with neon, plus Club Neon.
  - Sunset Beach and the Pier: Ferris wheel, carousel, food stalls, and a lighthouse with a sweeping beam.
  - Lumen Arena stadium, Lakeside Park and the Stunt Yard with ramps.
- **Outskirts:** hills, a pine forest, fields, wind turbines and a radio tower. In the sky there's a plane, a helicopter, hot air balloons, clouds and a flying pig balloon.
- **Elevated monorail:** a loop around downtown with 3 stations.
- **Day and night:** a 10-minute cycle with a custom sky shader (stars, moon), lit windows, streetlight pools, neon, and a bloom glow on desktop High.
- **Weather:** clear, rain (particles and sound) and fog.
- **Traffic:** about 30 AI cars, taxis, vans and buses (15 in phone Lite mode) on the road grid. They turn at intersections and obey working traffic lights. Parked cars line the curbs.
- **Pedestrians:** real animated characters, recycled around the player (30 on desktop, 11 on phones). They walk sidewalks, talk in speech bubbles, react to honks and bumps, fight back or flee when attacked, and carry umbrellas in rain.

### Motorbike, okada and keke models (CC-BY-4.0, supplied by the user)
- "Honda CB 750 F Super Sport 1970" by Alex.Ka. (https://sketchfab.com/Alex.Ka.). This is the player's motorbike in both cities and the Eko okadas.
- "3D Model – Passenger Tricycle (Keke Napep)" by Flashtech Studio (https://sketchfab.com/Flashtech). These are the Eko kekes.
- Both are simplified and recoloured (see `tools/rides/`). Riders and passengers are the game's own characters, posed on the seats.

### Chopper, props, your house and animals (supplied by the user)
- **Chopper:** "Harley-Davidson Seventy-Two HD FXT 2015" by Alex.Ka. (https://sketchfab.com/Alex.Ka.), CC-BY-4.0. A second player motorbike (`VEH.chopper`, $1500 at Lumen Motors). Simplified and recoloured in `tools/rides/` (`harley.json`).
- **Kenney City Kit Industrial 2.0** (www.kenney.nl), CC0. Factories, tanks, a water tower and chimneys: the Kenney harbour block in Port Lumen (block 2,3) and the tank farm and factories in the Port of Eko. Recoloured warmer (`warm` in `tools/props/spec.json`).
- **LowPoly Farm Pack 02** (user supplied, same seller and palette as the LowPoly Cars pack; no licence file came with it). Your house (`house_04`, red timber walls and a teal roof, in the pack's own colours), oil drums, crates, push carts, wheelbarrows, benches, lanterns, fruit trees, a footbridge and rocks.
- **Animals Free pack** (user supplied; no licence file came with it). Chickens, dogs, cats, deer and horses with idle, walk and run (and eat for the horse). See `src/p19_animals.js`. The penguin and tiger in the pack are not used: neither fits a park or a Lagos street.
- **Your House inside** (`buildHomeInterior` in p7) matches house_04: red panel walls in a white timber frame, two rows of white-framed windows, stairs to an upstairs bedroom ("Go upstairs" at the foot of the stairs; `buildBedroom`, `homeFloor`) with a double bed to sleep in, wardrobe, dresser and mirror, and a desk to save at, teal rafters and ceiling. Both cities use the same room; in Eko you enter from the front door of your Royal Ikoyi house, and saving inside records the spot outside the door.
- A "Jason's House" model was also uploaded. It was not used: it is a fan recreation of a GTA 6 location (CC-BY-NC-4.0), and the game does not copy GTA's assets.

### Characters (from the user's uploaded Quaternius "Ultimate Modular Men/Women" packs, CC0)
- **All 21 models are embedded:** 11 men (Adventurer, Spacesuit, Beach, Suit, Casual_2, Farmer, Casual_Hoodie, King, Punk, Swat, Worker) and 10 women (Adventurer, Casual, Formal, Medieval, Punk, SciFi, Soldier, Suit, Witch, Worker).
- **Animations kept:** Idle, Walk, Run, Wave, Interact, HitRecieve, Punch_Right, Punch_Left, Kick_Right, Sword_Slash, Gun_Shoot, Idle_Gun_Pointing, Death, Roll. All men share the men's Punk animation set; all women share the women's Punk set.
- **Three playable characters, GTA V-style switching:**
  - **Marco** (m_casual_hoodie, coupe, downtown)
  - **Jade** (w_punk, sports car, harbor)
  - **Ray** (m_beach, buggy, beach, starts on foot)
  - Each has their own cash, outfit, owned cars and position.
  - Switching uses a sky-cam transition: the camera rises to 230 m in greyscale, pans across, then drops to the new character.
- **Threads clothing store:** sells full outfits, meaning any pack model of your character's gender.

### Driving
- **Vehicles:** coupe, sports, pickup, buggy, muscle and motorbike (owned or bought at Lumen Motors). Taxi, van and bus can be stolen.
- **Detailed low-poly models:** sloped windshields (wedge parts), wheel arches, grilles, mirrors, plates and exhausts. The driver door animates.
- **Physics and effects:** arcade physics with drift (handbrake), boost/nitro, ramps and air time, and skid marks. Also tire smoke, exhaust puffs, landing suspension bounce, night headlight beams, and car damage that smokes (repair at Turbo Mods).
- **Getting in:** your character walks to the door, it opens, and they climb in.
- **Carjacking:** take any stopped or slow AI car. The driver gets pulled out and flees or fights. Abandoned cars stay where you left them and can be re-entered.
- **Turbo Mods:** paint, engine and nitro upgrades, repairs, a respray that clears your wanted level, and golden paint once all gnomes are found.
- **Car radio:** procedural Web Audio synthwave on two stations, Flash 85 and Lumen Chill.

### On foot, combat and crime (cartoon style, no gore)
- **Movement:** camera-relative walk, sprint and jump; taunting and insults; pick up and throw physics props (cones, bins, crates, beach balls).
- **Weapons:** fists, bat, pistol and SMG, held in the right hand and attached to the `WristR` bone. Attacks auto-aim and show tracers.
- **Health:** health and armor bars. At zero you're "Wasted" and wake at the hospital, paying a bill.
- **Wanted level (1–5 stars):** police cars chase you; at 2 or more stars, officers on foot (SWAT model) chase and shoot. At 1 star you're "Busted" if they catch you.
- **Robbery:** with a weapon out, rob the till at Café Orbit, Threads, Pixel Arcade, Club Neon's bar or Lumen Arms. You can also mug pedestrians.
- **Lumen Arms gun shop:** bat, pistol, SMG, ammo, armor and first aid.
- **Pickups around the city:** cash, health, armor, ammo and weapons.

### Places you can enter (interiors are built far away at z ≈ -2300 and you're teleported there)
- **Shops and venues:** Café Orbit, Threads, Lumen Motors (5 cars on turntables), Pixel Arcade, Lumen Arms, and Club Neon (dance floor and bar; buy the club for $5,000 for passive income).
- **Your House:**
  - The bed lets you sleep and saves the game.
  - The desk saves the game.
  - The TV has 4 channels.
  - The console runs 5 games (listed below).

### Jobs and activities
- **Dot** (plaza): courier jobs. **Rex** (docks): cargo runs. **Sal** (stunt yard): air-time challenges.
- A 10-checkpoint city race and 57 coins.

### Secrets
- **12 Easter eggs:** UFO at night, giant rubber duck, monolith, message in a bottle, clock tower ghost at midnight, sunken car, dancing crabs, a figure in the fog, the developer's door, "HI MOM" in the sand, a golden trophy, and the flying pig.
- **12 garden gnomes:** collectibles that unlock golden paint.
- **4 unique stunt jumps:** pink ramps with slow motion and a bonus.

### Public transport
- **Bus Line 1:** 2 buses on a rectangular loop with 8 stops. Wait, board for $2, ride with a follow camera, request a stop.
- **Lumen Metro (underground):** stations at Central, Old Town, Beachfront and Harbor. Go down to a platform where trains arrive, choose a destination ($3), ride inside the carriage, then exit at the other station.
- **Monorail:** West, East and South elevated stations. Take the stairs, wait on the platform, board ($2), get off at the next station.

### UI
- **Top-left status card:** character, cash, wanted stars, health/armor, weapon, speed, boost/stamina.
- **Icon buttons:** Menu, Phone, Switch character.
- **Minimap:** rotating, top right. Tap it, or press **M**, for the full-screen GTA-style map with pan, zoom and tap-to-set-waypoint.
- **Context action button:** "Get in car", "Talk", "Enter…" and so on.
- **Speech bubbles, dialog cards and toasts.**
- **Phone:** map, call Dot/Rex, radio, camera/photo mode, secrets, call my car.
- **Menu:** vehicles, driving camera, on-foot camera, radio, time, weather, graphics, and actions.
- **Phone controls:** a floating joystick plus context buttons. Driving: Gas, Brake, Boost, Drift. On foot: Attack, Weapon, Taunt, Jump, Sprint.
- **Cameras:**
  - Driving: Chase, High, Hood, Orbit, Bumper, Cinematic, Top-down.
  - On foot: Normal, Over the shoulder, Far, First person, Top-down.

### Console games (in Your House, via "Play console")
1. **Neon Dash:** a Subway Surfers / Temple Run–style endless runner. 3 lanes, jump, roll, train roofs with ramps, moving trains, a chasing guard, magnet / double coins / super jump power-ups, and a saved high score.
2. **Brick Racers:** a LEGO-style kart racer (original, no LEGO branding). Studded track, 6 karts, 3 laps, boost pads, drift boost, jump bumps, kart-to-kart impulse collisions and spin-outs, and breakable brick stacks with physics debris.
3. **Brick Heroes:** a brick-style superhero open world. Hero "Nova Bolt" can fly, punch and use laser vision. It has a 4-chapter story (bank robbery, rooftop rescue, drone swarm, Doctor Static's Mega-Mech boss), smashable props that drop studs, knockback physics and a super landing.
4. **Blockcraft:** a Minecraft-style voxel game. 192×192×80 world with biomes, caves, ores, trees, chunk meshing with ambient occlusion, 38 blocks, Survival (health, mining time, crafting) and Creative (flying), pigs, sheep and zombies, TNT, day and night, and saving.
5. **Air Hockey:** against the computer.

### Save system (localStorage, per browser)
- `portlumen-save-v1`: cash, outfits, owned cars, upgrades, paint, coins, characters, weapons, ammo, secrets, gnomes, stunts and the club.
- `portlumen-best`: race best time.
- `blockcraft-v2`, `brickheroes` and `neondash-best`: per-game saves.

---

## 3. Controls

| Action | Keyboard | Phone |
|---|---|---|
| Move / drive | WASD or arrows | Joystick (left) |
| Gas / brake (car) | W / S | Gas / Brake buttons |
| Boost / sprint | Shift | Boost / Sprint |
| Drift / jump | Space | Drift / Jump |
| Interact / talk / enter | E | Context button |
| Get in or out of car, steal car | F | Context button |
| Attack | K or mouse click | Attack |
| Switch weapon (on foot) / radio (in car) | Q | Weapon |
| Taunt | X | Taunt |
| Horn | H | Phone or menu |
| Camera | C, mouse drag, scroll wheel | Drag the screen |
| Full map | M | Tap the minimap |
| Phone | P | Phone icon |
| Switch character | Tab, or 1 / 2 / 3 | People icon |
| Time / weather | T / R | Menu |
| Race / reset car | G / Enter | Menu |
| Sound | N | Menu |
| Menu | Esc | Menu icon |

---

## 4. Source code layout (inside port-lumen-source.zip)

The game is one async IIFE (`(async function(){ 'use strict'; ... })()`) assembled from parts **in this exact order** by `build.py`:

| File | Contents |
|---|---|
| `src/p1.html` | `<head>`, all CSS, HUD/controls/overlay markup, three.js script tag, ends with an opening `<script>` |
| `src/assets.html` | fflate script and `window.PL_CHARS = {...}`: 21 character models plus `_am` / `_aw` animation sets (zlib + base64, custom binary format) |
| `src/carassets.html` | `window.PL_CARS = {...}`: six cars from the user's LowPoly Cars 01 FBX pack (flat-shaded, colours baked from the palette texture, zlib + base64) |
| `src/p2.js` | Utilities, seeded RNG, layout constants, districts, renderer and `LITE` mode, sky shader, lights, canvas textures, materials, geometry templates, **Batcher** (merges static geometry per material per 220 m chunk), `put` / `box` / `fbox`, collision grids (`grid` for cars, `wgrid` for walking), ramps and `groundH` |
| `src/p3.js` | Vehicle definitions (`VEH`), `vparts()` vehicle mesh builder, static cars, registries (trees, streetlights…), ground, road markings, all city block builders |
| `src/p4.js` | Waterfront, pier, Ferris wheel, carousel, lighthouse, dock and ship, boats, monorail track and train, outskirts, clouds, air traffic, water, instanced trees, lights and traffic lights, parked cars, `SPAWN` |
| `src/p5.js` | Player car physics (`updatePlayer`), collisions, AI traffic (`buildAI` / `updateAI`), old block peds (unused), coins, race |
| `src/p6a.js` | Audio (`sfx`), environment and time of day (`updateEnv`), camera (`updateCamera`), particles, world animation (`updateWorld`), minimap, menu/UI (`GROUPS`, `renderPanel`), keyboard input, HUD, **main loop `frame()`** |
| `src/p7.js` | Open-world layer: state, save/load, money, on-foot avatar (`av`, `updateAvatar`), fades, dialogs, waypoints, jobs, interactables (`INTER` / `addInter` / `updateInteract`), conversations, shop menus, shop buildings (`SHOP_BUILD`, `shopFront`), interiors (`room()`), NPCs |
| `src/p8.js` | Vice layer: neon, Art Deco beachfront, instanced palms, procedural radio, police cars and wanted level, phone, photo mode, Club Neon, bloom (loaded lazily on desktop) |
| `src/p9.js` | Joystick, camera drag, speech bubbles, street-life reactions, **three-character system** (`CHARS`), TV, console overlay (`OV`), Air Hockey, old Blockcraft (unused) |
| `src/p10.js` | **Real characters**: decodes `PL_CHARS`, `makePerson()` (skinned mesh plus `AnimationMixer`, with `play` / `gesture` / `anim`), pedestrian pool, outfit store |
| `src/p11.js` | Blockcraft 2 (voxel engine) |
| `src/p12.js` | GTA layer: health/armor, weapons and combat, ped fights, police on foot, pickups, physics props, car doors, entering and carjacking, robbery, Lumen Arms |
| `src/p13.js` | Brick games kit (`brickKit`, `brickStage`), Brick Racers, Brick Heroes |
| `src/p14.js` | Vehicles 2 (new models, muscle, bike), vehicle FX, damage, extra cameras (`camExtra`), slow motion and unique stunts, GTA switch (`switchChar`, `switchCam`), full map (`MAPV`), Easter eggs and gnomes |
| `src/p15.js` | Neon Dash runner, final `consoleMenu()` |
| `src/p16.js` | Public transport: buses, monorail stations, metro (`RIDE` state); at the end, **render zones** (`buildZones` / `zoneLayers`): everything north of z = -1500 (interiors) goes on layer 2, static city meshes on layer 1, and the camera only draws the zone you are in |
| `src/p17.js` | **Real cars**: decodes `PL_CARS` (`carModel`), `modelGeo`, wraps `vparts` / `lightGeo` / `wheelGeo` / `setVehicle`, `CAR_MAP` (which `VEH` type uses which model), adds the `offroad` type |
| `src/p18_rides.js` | Ride models (`PL_RIDES`) and prop models (`PL_PROPS`): `rideGeo`, `mdlPut`, `hasMdl`, `mdlSize`, rider seats (`SEATS`), the Chopper |
| `src/p19_animals.js` | Animals: `anModel`, `anInstance`, herds and `updateAnimals`, `plAnimals` for Port Lumen |
| `src/travel.js` | World travel (both pages): shared profile (`shared-profile-v1`), `travelTo()`, loading screen, Menu → Travel. Port Lumen only: the travel desk on the beach by the pier, arrival placement, profile merge on load |
| `src/p6b.js` | Error and Lite-mode safety net, `window.__pl` test hooks, **build sequence** (`buildGround` … `buildMinimap`), init, starts `frame()` |

**Important conventions**
- Later parts **override** earlier functions on purpose. Some old function declarations were renamed `…Old` / `…V1`; others are wrapped by reassignment (for example `enterCar = function(){…}` in p8 and p14, plus `setVehicle`, `exitCar`, `impact` and `honk`).
- Anything that must exist **before the build sequence runs** (for example new `SHOP_BUILD` entries or `SPECIAL` blocks) belongs in a part that comes before `p6b.js`.
- `const` / `let` objects referenced by **earlier** parts at load time cause "Cannot access X before initialization". Use literals or `var` in that case. This bug has happened several times.
- Static city geometry goes through `put` / `box` / `fbox` into the Batcher `SB` and must be added **before** `SB.build(scene)`.
- `box()` and `fbox()` automatically register **walking walls** (anything taller than 2.2 m at ground level). Block slabs are `'slab'` blockers (cars only). Use `wb(x, z, w, d)` for walk-only blockers.
- **Coordinates:** +z is south toward the sea, `heading` 0 faces +z, `rot(ry, lx, lz)` rotates local offsets, and `LINES[]` holds the road centerlines.
- **Globals worth knowing:**
  - Player car: `pos`, `vel`, `heading`, `y`, `player`.
  - Avatar: `av`; `onFoot`, `indoor`.
  - Camera focus: `FX`, `FZ`, `FY`, `FH`.
  - Game state: `state`, `wanted`, `mission`, `RIDE`.
  - Time of day `tod`, plus `night` and `envLit`.
  - Input: `keys`, `IN` (joystick).
  - Collections: `PEDS`, `AIS`, `BUSES`, `NPCS`, `INTER`, `INTERIORS`.

### Rebuild
```
python3 build.py          # writes port-lumen.html and eko-city.html next to build.py (and check.js, check-eko.js)
node --check check.js     # syntax check of Port Lumen's script
node --check check-eko.js # syntax check of Eko City's script
```
The two pages must be published side by side (Port Lumen as `index.html` or `port-lumen.html`, plus `eko-city.html`).

### Testing approach that worked
- Use Playwright with Chromium and the flags `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. For phone testing, use a mobile context (390×844, touch). WebKit (`playwright install webkit`) checks Safari compatibility.
- Software rendering is very slow, so call `__pl.low()` first and give the game long waits.
- **Test hooks in `window.__pl`:**
  - World and time: `pose(x,z,h)`, `tod(t)`, `weather(w)`, `cam(m)`.
  - Avatar and places: `foot()`, `walkTo(x,z,h)`, `inside(id)`, `dlg()`.
  - Combat: `wanted(n)`, `wanted5()`, `gun()`, `atk()`.
  - Console games: `bc()`, `br()`, `bh()`, `nd()`.
  - Transport: `metro(i)`, `atStop()`, `tr()`.
  - Debug: `mem()`, `info()`, `key(code)`, `low()`.
  - `window.__prof` records load-step timings.

### Playing a test build
- Run `python3 build.py`, then open `port-lumen.html` in Chrome or Safari (a real browser tab, not a file preview). Add `?lite=1` to force phone mode.
- To test on a phone, put the HTML somewhere it can be opened over the web (for example a private Claude artifact) and open that link on the phone.

### Car asset pipeline (`tools/cars/`)
- Put the pack's FBX next to `conv_cars.html` as `cars.fbx` and its texture at `textures/color_1024x1024.jpg`, serve that folder on port 8765 (`python3 -m http.server 8765`).
- `conv_cars.html` (served over http, headless Chromium, three.js FBXLoader) plus `ex.js` and `spec.json`: `node ex.js spec.json` writes the cars JSON that goes into `carassets.html`.
- The FBX is in millimetres (scale 0.001), length along z, front at +z. Mirrored parts (negative determinant) need their winding flipped.
- Each face samples one texel of the 1024 palette texture, so colours are baked per vertex; the body-paint colour is marked so the game can respray it.
- Wheels are split off by connected components and the car is centred on its axles.
- `spec.json` lists `[key, FBX object name, paint RGB, flip]`. Add a line there and an entry in `CAR_MAP` (p17) to bring in another car.

### Prop pipeline (`tools/props/`)
- `bake.html` + `bake.js` load each FBX listed in `spec.json` in headless Chromium and write a triangle soup: world positions plus the palette colour under each triangle's UV centre.
- `pack.js` turns each soup into the ride format (rotate, scale, centre, ground at y=0, recolour, weld, simplify to a hi and a lo version with meshoptimizer). `make_props.js` writes `src/propassets.html` (`window.PL_PROPS`).
- In game, `mdlPut(B,key,x,y,z,ry,sc)` (p18_rides) merges a prop into a static batch; `ekoPlace` / `ekoFit` (eko/e2c_streets) find free spots in Eko.

### Animal pipeline (`tools/animals/`)
- `anim.html` + `anim.js` (headless Chromium, FBXLoader) bake each skinned animal to its rest pose, sample `Texture_1.png` per triangle into a small palette, and keep the idle, walk, run and eat clips. Output is one packed blob per animal in `src/animalassets.html` (`window.PL_ANIMALS`, about 400 KB).
- Runtime (`p19_animals.js`): worlds list herds with `animalHerd(kind,x,z,r,n,rMin)`. Herds are built only within 85 m of the player, at most 14 animals at once (on Low: 5 on foot, 3 while driving, to keep Mushin inside its draw-call budget). Animals wander, idle and run from the player or a fast car.

### Townspeople pipeline (`tools/folk/`)
- `pose_folk.js` poses game characters (stool, bench, cheer, squat, stand, buy) in headless Chromium. It sets their skin tones and Ankara-style clothing colours. `bake_folk.js` simplifies each figure to a hi and a lo version (400 / 120 triangles). `make_folk.js` writes `src/folkassets.html` into `PL_PROPS` as `f_<pose>_<n>`.
- In Eko, `folkPut(B,kind,x,z,ry,h)` (e2c_streets) merges a figure into the chunk batch, chosen with `mdlHash`, never the layout rng. On Low, only the main figure at each spot is drawn.

### Character asset pipeline (`tools/`)
- `conv3.html`, served over http, loads an FBX with three.js FBXLoader in headless Chromium.
- **Mesh conversion:** it bakes each skinned mesh to its rest pose with `boneTransform` and merges all parts into one geometry. Bones are deduplicated by name, because the packs contain duplicate skeletons whose parent links are broken. Parents are resolved by walking up to the nearest named ancestor. Bone inverses are recomputed and positions quantized to int16.
- **Colors** come from a material palette (converted linear → sRGB). Skin weights are stored as uint8.
- **Animations:** quaternion tracks as int16, plus position tracks only where they move. The moving feet (FootL / FootR) are needed, otherwise legs "stick to the ground". `Root` tracks are skipped at runtime.
- Output is a small binary (a JSON header plus blobs), then zlib + base64 into `assets.html`. `charlib.js` / `p10.js` show the runtime decoder.
- Converted models are about 100 KB each; animation sets are about 140 KB.

---

## 5. Known issues and limits (be honest with the user about these)
- **Loading on phones:** in a 4× CPU-throttled simulation it takes about 7 s plus network. Parsing the 2.3 MB file is the biggest cost.
- **Lite mode:** turns on automatically on touch devices (no shadows or bloom, fewer objects). The user can switch to Medium or High in the menu. `?lite=1` forces it, and the error screen offers a Lite reload.
- **Untested end to end:** full bus, metro and monorail rides, the motorbike rider pose (the avatar is just parented to the bike), every Easter egg trigger, and the Brick Heroes physics.
- **Rough spots:**
  - (Fixed) The camera used to get trapped at bus stops on narrow Old Town sidewalks. The on-foot camera now uses a spring arm (`armT` / `footArm` in p7) that also respects camera-only obstacles (`CAMBLK`, `camBlk()` in p2).
  - (Fixed) The metro platform used to look plain. It now has a raised platform (`I.fy`, used by `footY`), a track pit, tiles, ads, a route map and live departure boards (`metroDeco` and friends in p16).
  - Officers and fleeing peds use simple steering, not pathfinding.
  - Cars cannot drive on sidewalks, so you can't run over peds (by design).
- **Model cars:** the door-opening animation is skipped for them, and police cars on the model were not checked visually. Bus, buggy and bike are still code-built.
- **No real assets except characters and six cars:** everything else is code-built low-poly geometry with canvas textures.
- **Branding:** console games avoid real brands (no LEGO, Minecraft or Subway Surfers names or characters).

## 6. Eko City expansion
- **Eko City page** (`eko-city.html`): head with `window.PL_WORLD='eko'`, p2 patched (`L=1250`, `SHORE` off), p3–p17 and `travel.js`, then `src/eko/e1_world.js` (geography, districts, bridges, roads, landmarks, spawn, physics hooks), `e2_build.js` (ground, water, roads, bridges, landmarks, building plan, chunk streaming, maps), `e2b_look.js` (Phase 3 look: Lagos facade textures, shopfronts, roofs, street furniture, bridge signs, skyline windows, harmattan weather), `e2c_streets.js` (Lagos street rules by district family, first tried on one Mushin crossroads, now city-wide: plots, rusty roofs, walls and gates, poles and wires, trees, crossroads scenes with danfos, kekes and okadas, market sheds, modern-district gates and palms, haze; `?newlook=0` shows the old city; see `docs/EKO_CITY_VISUAL_AUDIT.md`), `e4_transport.js` (Phase 4 transport: a road graph built from Eko's roads and bridges; traffic recycled around the player with cars, SUVs, taxis, vans, trucks, tankers, danfos, kekes and okadas, each kept to its zones; the BRT line with its own lane and stations; danfo parks with conductors, fares and rides; the Apapa truck queue; the lagoon ferry and canoes; Eko police on Eko's roads; fines for the BRT lane and for okadas on banned roads) and `e3_boot.js` (replaces p6b: boot, save, recovery, stubs for Port Lumen-only features). Eko City's static scenery uses 600 m Batcher cells; detailed buildings stream in 200 m chunks.
- **Eko test hooks** (`window.__pl`, `world:'eko'`): `pose`, `walkTo`, `where`, `info` (draw calls, triangles, chunks, heap, worst chunk-building frame), `stats`, `meshes` (what is drawn), `pick`, `road`, `wet`, `hAt`, `bridge(i)`, `bld(i)`, `furn(type,n)` (kiosk, bill, pole, light), `desk`, `dlg`, `travel`, `cash(v)`, `save`, `probe` (runs every per-frame update once and reports failures). Port Lumen also gained `travel`, `cash(v)`, `where`, `desk`.
- The plan for Eko City, a second, Lagos-inspired world, is in `docs/EKO_CITY_PHASE1.md`. Progress is logged in `docs/EKO_CITY_PROGRESS.md`.
- **Shared systems (both worlds):** `src/sys/s1_vehicles.js` (vehicle physics and traffic), `s2_police.js` (police) and `s3_people.js` (pedestrians and witnesses), listed in `SYS` in `build.py` and included in both pages. Each switches itself off after repeated errors and hands over to the older code. See `docs/EKO_SYSTEMS_AUDIT.md`; rollback is `SYS = []`.
- **Phase 5 (People)** is described in `docs/EKO_CITY_PROGRESS.md`. It added baked townspeople at stalls, sheds, markets and shopfronts; viewing centres (`ekoViewing`); the day's rhythm (`EKO_DAY`); hawkers at busy junctions; Web Audio sound zones (`src/eko/e5_life.js`); and skin tones (`CH_TONES`). New dialogue is drafted in `docs/EKO_PHASE5_DIALOGUE.md` and stays off (`EKO_LINES.approved`) until the user approves it.
- **Phase 6 (Gameplay)** is in `src/eko/e6_play.js`, described in `docs/EKO_CITY_PROGRESS.md`. It adds food and shops (stalls, bukas, drinks, provisions, chemists, hawkers, viewing centres), mechanic yards, food deliveries, okada work from mainland motor parks, market errands at Isale and Oyingbo, the Ajeg community pitch (kickabout and shooting challenge), and discovery. Progress saves in `ekocity-save-v1` under `play`. Eko City shows money in naira (₦1,500 = $1, `NGN_RATE` in `src/eko/e1_world.js`); the wallet is shared with Port Lumen and kept in dollars.
- **Phase 7 (Optimisation and testing):** long drives across the whole city and memory over time in both worlds, save and start-up recovery, travel. Fixed: GPU texture growth from animated people and animals (`skinSweep` in `p10.js`), geometry kept by removed parked cars, and bloom buffers made on Low and Medium. Test scripts are in `tools/tests/`. Results are in `docs/EKO_CITY_PROGRESS.md`.
- **Christmas (1 Dec to 6 Jan):** decorated trees, season's greetings signs, shop lights, a present at home and fireworks after dark, in both cities (`src/sys/s5_xmas.js`).
- **Walk-in workshops:** mechanic, tailor, carpenter and welder workshops you can enter in Eko City, with short paid shifts, car fixes and tailored outfits (`src/eko/e8_workshops.js`).
- **Conductor work:** work a danfo shift from any motor park: load, collect fares and give change, call stops, and keep a share of the fares (`src/eko/e7_conductor.js`).
- **GPS:** a route line on the minimap and big map with the distance left, in both cities (`src/sys/s4_gps.js`).
- Rule: Port Lumen must keep working unchanged; Eko City is built as a separate page that shares the engine parts.

## 7. Ideas the user has asked about or might want next
- More realism: more enterable buildings, apartments, a hospital and police station interiors, NPC routines, phone calls.
- Better performance: lazy-build interiors on first visit, split the build across frames, fewer draw calls on phones.
- More missions and story, more vehicles (boats, helicopter), radio DJ chatter, more Easter eggs.

## 8. History of the conversation (short)
1. Started with a small Three.js city drive demo.
2. Grew into Port Lumen with districts, traffic, peds, the race and coins.
3. Added on-foot play, interiors, shops, jobs and money.
4. Vice City styling, the radio, police and Club Neon.
5. Joystick controls, 3 characters, insults, TV, Air Hockey and Blockcraft.
6. The user uploaded the Quaternius character packs, converted and integrated, and Blockcraft 2 was built.
7. Fixed slow mobile loading and legs sticking to the ground.
8. Added weapons, combat, robbery, pickups, physics props, carjacking, Brick Racers and Brick Heroes.
9. Added Easter eggs, the full map, the GTA switch, Vehicles 2, cameras, Neon Dash and physics in the console games.
10. Mobile loading safety net and Lite mode.
11. Faster loading, buses, the metro and monorail stations.
12. Fixed the camera at Old Town bus stops, dressed up the metro platform.
13. Render zones for smoother frames, six real cars from the LowPoly Cars 01 pack, new Off-roader.
14. Fixed camera shake while walking and shadow shimmer.
15. Eko City Phase 1: audit and plan (`docs/`), no game code changed (current version).
16. Added the user's packs: the Chopper (Harley), Kenney industrial buildings, farm props, a new player house in both cities, and animated chickens, dogs, cats, deer and horses.
17. Eko City Phase 5 (People): townspeople, viewing centres, hawkers, daily rhythm, sound zones, skin tones; dialogue drafted for review.
18. Eko City Phase 6 (Gameplay): food and shops, mechanics, deliveries, okada work, market errands, football, discovery.
19. GPS route and distance in both cities; Eko City Phase 7 (Optimisation and testing): memory fixes, long-drive, recovery and travel tests.
20. Eko City conductor work: danfo shifts from any motor park.
21. Eko City walk-in workshops; fixed the hawker buy prompt.
22. Christmas in both cities: trees, lights, a present at home, fireworks.
