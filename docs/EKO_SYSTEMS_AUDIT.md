# Eko City: systems audit (vehicles, police, NPCs)

Stage 1 of the "Phase 4 systems audit and gameplay realism" brief. Every finding below was traced in the code, not assumed.
Line references are to the source files in `src/` (Port Lumen's engine) and `src/eko/` (Eko City only).

Eko City is built from Port Lumen's engine plus the Eko files, and Eko replaces engine functions by reassigning them.
**Scope change (after the audit):** the improvements apply to both worlds, Port Lumen as well as Eko City.
So the fixes go into shared files that both builds include: `src/sys/s1_vehicles.js`, `s2_police.js`, `s3_people.js`.
They come after the engine and before `p6b.js` (Port Lumen) or `e3_boot.js` (Eko).
Each file has a small adapter per world: Port Lumen's grid of streets with lights, and Eko's road graph with junction holds.
Port Lumen's traffic, police and pedestrians now change on purpose. Its world, missions and save format don't change.

## 1. How the player's car is controlled
`updatePlayer` (`src/p5.js:68`) is a real, if arcade-tuned, vehicle model:
- **Forward and sideways speed** (`vF`, `vR`) are tracked separately. The sideways speed is damped by the vehicle's grip (`d.grip`), so fast turns slide.
- **Acceleration:** `d.acc` per vehicle (coupe 15 m/s²). Braking is 32 m/s², rolling friction 4 m/s², drag 0.16·v, reverse capped at 13 m/s.
- **Steering:**
  - The steering input eases in at rate 6/s and back out at 9/s.
  - Turn rate is `steer × d.turn × clamp(vF/5) × (1 − 0.42·min(1, |vF|/(max+14)))`.
  - So a parked car can't turn, and turning tightens less at high speed.
- **Collisions** (`collide`, `p5.js:33`): two circles per car are pushed out of buildings and traffic, and the bounce removes 1.3–1.4× the speed into the obstacle. Only the player moves. The traffic car is treated as an immovable wall.
- **Vehicle stats:** stored in `VEH` (max, acc, turn, grip) for coupe, sports, pickup, buggy, taxi, van, bus, muscle, bike and off-roader. No mass anywhere.

## 2. How AI traffic is controlled (Eko)
`trStep` (`src/eko/e4_transport.js:193`), called from `ekoTrafficUpdate`, replaces Port Lumen's `updateAI`. It is a kinematic rail, not a vehicle:
- **Position:** each vehicle has a cursor `(edge, dir, s)` on the road graph. `s += v·dt`, and the drawn position is pulled toward the lane point (`vis.lerp(cur, 1 − e^(−6dt))`).
- **Heading:** snapped toward the lane direction (`angLerp`, rate 5/s) whatever the speed. Corners are a smoothed jump between two lane lines, with no turning radius.
- **Speed:** eases toward a target, `v += (target − v)·min(1, dt·4)` when slowing and `dt·1.2` when speeding up.
  - From 14 m/s that is **56 m/s² of braking (5.7 g)** at the start of a stop and **17 m/s² of launch**.
  - So cars stop "unnaturally" and pull away like sports cars.
- **Following:** the target speed is `(gap − 2.2) × 1.3`, a straight-line check along the current edge. It ignores braking distance, the leader's speed and reaction time, and misses anything around a corner.
- **Corners:** no slowing for corners at all, except 2.5 m/s for U-turns.
- **Vehicle classes:** they differ only by top speed (`TRK.v`). A tanker brakes and accelerates exactly like an okada.
- **Collisions:** none. When the player hits a car it doesn't move, slow down or react. AIs never touch each other; they only queue.
- **Blocked routes:**
  - a 7 s junction timeout;
  - otherwise a vehicle waits forever behind anything stopped (a crashed car, the player's parked car);
  - out of view, it is recycled after 25 s stuck.
- **Simulation:** every vehicle runs every frame, at full rate, with an all-pairs following check. That's cheap: 0.34 ms average.
- **Duplicated logic:** Port Lumen's `updateAI` (grid traffic with lights) still exists but is replaced in Eko. The p5 `collide` and Eko's `trBridgeCrash` both do player-vs-traffic, one at street level and one on bridge decks.

**Player and AI don't share physics.** The player integrates velocity with grip; the AI interpolates positions on a rail.

## 3. Police
`updatePolice` in Eko (`e4_transport.js:420`) is a copy of Port Lumen's (`src/p8.js:93`) with water and bridge checks added. It is **direct position updating with collision exemptions**:
- **Steering:** `c.h` turns toward the player's exact live position (`FX`, `FZ`) at up to **1.9 rad/s at any speed**.
- **Speed:** `29 + 3 × wanted` m/s, i.e. up to 44 m/s. At that speed, a 1.9 rad/s turn means about **80 m/s² of cornering force (8 g)**. The player's coupe peaks around 36 m/s.
- **Movement:** `c.x += sin(h)·v·dt`, with no velocity state, no grip and no braking model.
- **Buildings:** `pushOut` slides the car along a building's edge at 96% speed. Police skim around buildings instead of stopping at them.
- **Traffic:** **no collision check at all.** Police pass straight through traffic, and traffic only "sees" police as something to queue behind.
- **Player contact:** a 3.3 m overlap shoves both cars apart.
- **Navigation:** none. Police never use the road graph; they aim at the player through blocks.
- **Knowledge:** police always know your exact position. "Lost" just means farther than 95 m for 4 + 4·wanted seconds. With 3 omniscient cars faster than you, ignoring traffic and cutting through blocks, escape is close to impossible.
- **Respawn:** a car more than 330 m away is re-dispatched near you, out of sight.

## 4. NPCs and interactions
- **Eko City has no ambient pedestrians.** `PEDS` is empty (Port Lumen's `buildPeds` is not called in Eko) and there are no officers on foot.
- **Eko's NPCs:** park conductors (scripted lines), the BRT and ferry staff, and carjack victims.
- **Carjacking** (`startJack`/`autoMove`/`finishEnter`, `src/p12.js:201–222`):
  - Any traffic car slower than 5 m/s can be taken.
  - The "driver" is a new person created already standing beside the car, not the driver getting out.
  - They say one of three lines. 25% of the time they fight if you're on foot; otherwise they run straight away from you for 7 s and vanish (`updateVictims`).
  - A flat **60% coin flip** calls the police.
  - The driver never refuses, locks the doors, drives off or reports later, and the outcome doesn't depend on the situation.
- **Port Lumen pedestrians:** they use ad-hoc flags (`flee`, `fight`, `talk`, `free`) rather than states. Reactions are timers (flee 7–9 s, fight 14 s). `panic(x, z, r)` makes everyone in a radius flee. Police reports are coin flips inside each crime (`addHeat` with 25%/35%/60% chances). No witnesses, no memory, no return to routine beyond "walk back to the block path".
- **Parked vehicles:** none in Eko. The only empty cars are the ones you abandoned (`ABANDONED`).

## 5. Update frequency
- Traffic, police and park conductors update every frame regardless of distance; traffic is only recycled beyond 200–280 m.
- Everything runs in one frame loop (`src/p6a.js:302`): player, then `updateAI`, then `updatePolice`, then `updateGTA` (victims, officers).

## 6. Bugs and conflicts found
1. Traffic is immovable in collisions. A car hit at 30 m/s carries on at 12 m/s as if nothing happened.
2. Police pass through traffic (no check) and slide along buildings (pushOut keeps 96% of their speed).
3. Police cornering ignores speed (8 g turns).
4. Police know your live position through walls.
5. Traffic queues forever behind a stopped obstacle that isn't moving traffic.
6. Crime reports are coin flips, independent of who saw what.
7. Carjacking always produces the same fixed sequence.
8. Some Port Lumen crime code (`attack`, `hitPed`, `killPed`, `startJack`) still calls `addHeat` with random chances, which would conflict with a witness system unless it's routed through it.

## 7. Correction plan (stages 2–4)
- **Stage 2, shared vehicle physics** (`src/sys/s1_vehicles.js`):
  - One integrator, `vdStep`, with the same equations as `updatePlayer`: forward and sideways speed, grip, steering that eases in, speed-scaled turn rate, braking and reverse.
  - Every AI vehicle has a body driven by it. Heavy kinds (danfo, BRT, truck, tanker, keke, okada) get stats in the same units as `VEH`, plus a mass for every kind.
  - Traffic drivers are a controller on top:
    - pure-pursuit steering along the lane route;
    - Intelligent Driver Model following (headway, braking distance, the leader's speed);
    - corner speeds from each driver's comfort with cornering force;
    - reaction lag;
    - per-driver personality: headway, how hard they accelerate and brake, patience, aggression, occasional hesitation.
  - One collision pass with masses: buildings, traffic, police, the player's car and abandoned cars. The impulse is shared by mass, with a spin kick.
  - Drivers who get hit are shaken, then recover, reversing if needed.
  - Blocked drivers wait, honk, go around when the other lane is clear, or reverse and turn back.
  - Vehicles far from the player keep the cheap rail mode.
- **Stage 3, police** (`src/sys/s2_police.js`):
  - Police cars are bodies on the same integrator and collision pass, using the coupe's stats (the car they're built on).
  - They navigate the road graph to a target. Each car has a role: chase, intercept ahead, or flank.
  - They see the player only within range and with a clear line of sight (less at night or in rain), share a last known position by radio, then search around it.
  - Crashes cost them time; heavy damage disables the car.
  - You lose them by breaking line of sight long enough. Speed alone isn't enough.
- **Stage 4, NPC behaviour** (`src/sys/s3_people.js`):
  - An event bus (crash, carjacking, theft, threat, assault, gunshot, horn, car on the pavement) with a short world memory.
  - Pedestrians on Eko's pavements with a prioritised state machine: idle, walking, working, conversing, observing, suspicious, frightened, fleeing, confronting, seeking help/reporting, recovering, returning.
  - Each has a personality, and state timeouts and fallbacks so nobody gets stuck.
  - Witnesses report crimes instead of coin flips, and the police go to where it was reported.
  - Carjacking becomes a decision from the context: lock doors and honk, drive or reverse away, confront, or comply and flee.
  - A few parked cars that can be stolen, some with alarms.
  - Pedestrians dodge cars and the pavement.

## 8. Risks
- **Feel:** traffic becomes slower to react, so queues are longer and there are more crashes.
- **Rides, BRT stops and junction holds:** danfo rides, BRT stops and the junction holds rely on the cursor `s`. The cursor stays; the body follows it.
- **Performance:**
  - The collision pass is about 45 bodies with a broad-phase box test.
  - Pedestrians add draw calls, and Mushin on Low is already at 144 of 150, so the pedestrian count must be small on Low.
- **Behaviour change:** routing crime heat through witnesses changes how often you get wanted.
- **Safety:** every new subsystem runs inside a guard. After repeated errors it switches itself off and falls back to the Phase 4 behaviour, so the game keeps running.

## 9. Stage 2 result: shared vehicle physics and traffic drivers (done)

All of this is in `src/sys/s1_vehicles.js`, included by both builds (`build.py`, `SYS`).

**What changed**
- **One integrator for every AI vehicle.**
  - `vdStep` uses the player's equations: forward and sideways speed, grip, steering that eases in, a speed-scaled turn rate, braking and reverse.
  - Class stats: danfo, BRT, truck, tanker, keke and okada have their own. Port Lumen kinds use their `VEH` stats.
  - Mass for every kind.
  - Body roll and lean are drawn.
- **Drivers.** Each driver has a personality: headway, acceleration, braking, cornering comfort, reaction time, patience, aggression and hesitation. Danfo and okada drivers lean aggressive; heavy vehicles are calm. They use:
  - pure-pursuit steering;
  - Intelligent Driver Model following;
  - corner speed from geometry, plus a look-ahead for bends;
  - reaction lag;
  - amber-light gambles by aggressive drivers;
  - left turns that yield to oncoming traffic (Port Lumen grid);
  - lanes that turn at the real lane-line intersection, not the node centre.
- **Collisions.**
  - One mass-weighted impulse pass covering traffic, the player's car, the player on foot, buses, parked danfos and abandoned cars.
  - Walls, water (Eko) and map bounds are included.
  - Hit drivers are shaken, brake, then recover.
  - The old rail traffic never collided with anything.
- **Blocked drivers.**
  - They wait, honk, go around when the other lane is clear, back up, and finally turn round.
  - In a head-on standoff, the more patient driver backs off.
  - Stalls are detected.
  - A last-resort watchdog turns round a car that has been stuck for 40 s, only when it is more than 90 m from the player.
- **Port Lumen transit buses** brake for whatever is on their route, including round corners, instead of pushing through it.
- **Lanes.** Wide vehicles keep clear of kerb-parked cars, which were 2 cm from passing cars.
- **Cost.** Far traffic (more than 170 m away in Eko) keeps the cheap rail stepper.
- **Safety.**
  - Every system runs inside `sysGuard`. After 3 errors in 10 s it switches off and the Phase 4 code takes over.
  - A NaN position is rescued back onto the route.

**Tests (headless Chromium, both worlds)**

Acceleration and braking for each class:

| Kind | 0–12 m/s | Stop from 12 m/s | Tightest radius at 6 m/s |
|---|---|---|---|
| car | 0.9 s | 2.1 m | 3.6 m |
| danfo | 1.7 s | 3.7 m | 4.7 m |
| BRT | 2.4 s | 4.6 m | 6.4 m |
| truck | 3.5 s | 5.4 m | 6.8 m |
| tanker | 4.4 s | 6.3 m | 7.2 m |
| keke | 2.4 s | 4.6 m | 3.8 m |
| okada | 1.2 s | 3.7 m | 2.9 m |

Scenario tests:
- **Braking behind a parked car:** peak 3.1 m/s², stopped with a 1.8 m gap.
- **Blocked lane:** the driver honks, then goes round on the other side after 17–18 s.
- **Side hit (Eko):** the hit car is shoved 8.7 m/s and spins. It is shaken for about 4 s, then rejoins its lane.

Soaks of 90 s with full traffic, repeated:

| | Port Lumen (30 vehicles, 4 runs) | Eko (45 vehicles, 3 runs) |
|---|---|---|
| AI–AI crashes | 0 | 0–3 (mostly light) |
| Stuck over 20 s at end | 0 | 0 |
| Lateral acceleration, p95 | 1–2.3 m/s² | 1–2.7 m/s² |
| Update cost | about 0.08–0.1 ms a frame | about 0.19 ms a frame |
| NaN or errors | none | none |

Port Lumen's maximum stuck time is 11 s. Eko has occasional single-frame peaks of 6–10 m/s², from collisions.

Eko regression (`smoke4`): danfo ride with "Owa o!", BRT-lane fine −$25, okada ban fine −$30, no traffic blocked or in water, no errors.

**Known limits**
- The test drive sometimes hits a BRT bus in the lane, now that buses are solid. That is real now, not a bug.
- Traffic is still not perfect: about one light crash per 90 s in Eko's busy junctions, which is intended imperfection.
- Port Lumen's side-hit test gives a weak, glancing contact.
- Far traffic still moves on rails, unseen.
- Eko's junction holds are still the Phase 4 locks, with no proper left-turn gap acceptance.

**Rollback:** `git checkout 897c8cb -- build.py src/` restores Phase 4, which has no shared systems.

## 10. Stage 3 result: police (done)

All of this is in `src/sys/s2_police.js`, included by both builds after `s1_vehicles.js`.

**What changed**
- **Real cars, no collision cheating.**
  - Police cars are bodies on the same integrator (`vdStep`) and the same collision pass as traffic. They use coupe handling; at 4 stars and above, a faster sports-car tune.
  - They no longer move by setting their position directly, slide along buildings or pass through traffic.
  - They brake for what's ahead, overtake on whichever side is clear, back up and replan when stuck, and slow down at junctions (to about 3–6 m/s if something is crossing).
  - Crashes shake them; enough damage puts the car out of action.
  - Traffic ahead of a siren pulls over (the shared driver's `pullT`).
- **Navigation.** A* over each world's road network: Port Lumen's block grid, Eko's road graph. They drive in the right-hand lane, with corner speeds from the bend angle. Only when a car-wide clear line exists do they drive straight at you.
- **Perception.**
  - They know where you are only when an officer can see you.
  - Sight range is 140 m by day, 84 m at night, about 60 m at night in rain and 70 m in fog.
  - Sight needs a clear line past buildings. Each car looks mostly ahead, and anything within 10 m is noticed.
  - One car seeing you puts your position on the radio for everyone.
  - Crimes and ramming a police car also report your position. `polReport(x,z)` is ready for witnesses in stage 4.
- **Roles.**
  - With contact: car 1 chases, car 2 cuts ahead to where you're heading, car 3 flanks on a different route.
  - Contact just lost: hot pursuit toward where you were heading, for 5 s plus 1 s per star.
  - After that, a search. First the last known position, then a widening search around it.
- **Getting away.** Stay out of sight for 10 + 5×stars seconds after they have checked where you were last seen, or twice that if they never got there.
  - A search car stranded far from everything hands over to another patrol unit nearer you. The new unit is placed out of sight and the camera's view, and only knows the last known position.
- **Officers on foot.**
  - They get out of a police car that has stopped near you (up to 2 per car), instead of appearing 26–40 m around you.
  - They chase while they can see you, go to the last known position when they can't, and walk back to the car after 15 s without contact.
  - Eko now has officers on foot too.
- **Kept:** busting (a stopped police car next to you while you're stopped or on foot, or officers on foot at 1 star), siren audio, Port Lumen's red-light heat, the minimap icons and the stars.
  - The stars dim and pulse while the police are searching rather than seeing you.
- **Safety.** Runs inside `sysGuard`. Forcing 3 errors switches it off and the previous police code takes over in both worlds (tested).

**Tests** (`tpol.js` in headless Chromium, with the player's movement scripted)

| Scenario | Port Lumen | Eko City |
|---|---|---|
| Stopped player, 1 star | busted after 20–44 s (3 of 3) | on foot in Mushin: busted by officers on foot after 21–27 s (4 of 4) |
| Driving away at 14 m/s, 2 stars | 1 busted at 42 s; escapes after 25–48 s | 1 busted at 25 s; escapes after 35–115 s |
| Fleeing at 30–32 m/s, 2 stars | escapes after 20–29 s | escapes after 20–50 s |

In every scenario:
- **Buildings:** police cars spent 0 frames inside buildings and officers 0 frames inside walls.
- **Teleports:** 0 position jumps over 3 m in a frame; replacements happen only out of view.
- **Errors:** no NaN and no errors.
- **Cornering:** lateral acceleration p95 is 5–8 m/s², a hard-driven car. Single-frame peaks of 15–20 m/s² come from collisions.
- **Crashes into traffic:** usually 0–3 light hits per chase. There are occasional heavy crashes (closing speed 12–20 m/s) in Eko's dense traffic.
- **Cost:** under 0.04 ms a frame for the whole police update.

Other checks:
- **Real game frames:** spot, chase, direct approach and bust all happen, with no errors in either world.
- **Traffic:** sirens make it pull over.
- **Unchanged:** traffic soaks, and the Eko danfo, BRT and okada flows (`smoke4`).

**Known limits**
- The tests script the player's movement: no steering, and the player can't be shoved off the route. Real chases will feel different. The balance needs hands-on play: how easy escaping feels, and how often police cars crash.
- Contact in a grid city is naturally patchy, so escape is fairly easy at 1–2 stars.
- Officers on foot still walk straight at their target with wall push-out, not along paths.
- The "other patrol units" handover is a design choice (more pressure without omniscience). It places a car near you, though never in sight.
- Police don't stop for red lights. They slow at junctions instead.

**Rollback:** remove `'sys/s2_police.js'` from `SYS` in `build.py`, and the Phase 4 police come back unchanged.

## 11. Stage 4 result: people who notice, react, report and calm down (done)

All of this is in `src/sys/s3_people.js`, included by both builds after `s2_police.js`.

**What changed**
- **One state machine for every pedestrian, in both worlds.**
  - States: walking (routine), observing, suspicious, frightened, fleeing, confronting, reporting (on the phone), seeking help (running to a police car or officer), recovering, returning to routine, and dodging.
  - Each state has a priority. A person only switches to something at least as urgent, so they don't flip between contradictory states. Dodging a car beats everything.
  - Each state has a time limit, and then a fixed next state:
    - frightened → fleeing
    - fleeing or observing → reporting or recovering
    - reporting → recovering → returning → walking
  - A safety net returns anyone to their routine after 40 s in any reaction. Nobody can get stuck.
  - Each person has a personality: brave, civic (likely to report) and nervous. People keep a short memory (last 5 events, about 30 s). If you threatened or hit someone, they stay wary of you for about 25 s.
- **Events instead of dice.** Gunshots, assaults, killings, muggings, carjackings, attempted thefts, car alarms, crashes, driving on the pavement, pointing a gun at someone, and the horn.
  - Each event carries a radius. Only people who can see it (line of sight past buildings), or hear it for loud events, react.
  - Before, these were coin flips: 25% heat for shots, 35% for assault, 60% for carjacking, 100% for crashes, 45% for red lights. They are now routed through witnesses.
  - A witness who saw a crime runs to safety first, then phones it in (4–6 s), or runs to a nearby police car.
  - Only then does the wanted level rise, with the police told **where it happened**, not where you are now. One incident raises heat once; further calls only refresh the location.
  - Kill a witness before they call, or get away while they flee, and nothing is reported.
  - Police who see a crime themselves still react at once.
  - Port Lumen red lights now count only when a police car or officer sees you run them.
- **Minor reports at 2+ stars.** Once you're at 2 stars or more, reports of crashes, pavement driving and attempted thefts only tell the police where you are; they don't add a star.
- **Carjacking: the driver decides.**
  - Unarmed, against a car that can move, the driver may:
    - drive off (honk and flee);
    - reverse away if the road behind is clear;
    - lock the doors (first try only);
    - let you take it;
    - get out and fight.
  - Repeated tries at the same car within 20 s wear the driver down.
  - With a gun out, most drivers comply; a few floor it.
  - Danfo and okada drivers are a little bolder.
  - A driver who was pulled out shouts ("Ole! Thief!" in Eko), runs or fights, then calls the police and walks away.
  - A driver who got away may call it in later.
- **Parked cars, some with alarms.** Port Lumen keeps 3–5 parked civilian cars at the kerb around you. Eko has 3–4 on medium and high, on wide streets only (0 on Low, for the draw-call budget). They are stealable like abandoned cars. About half sound an alarm when you take one; people nearby look round, and some call it in. They are recycled out of sight and not saved.
- **Eko City pedestrians (new).** Eko had none before.
  - Counts: 3 on Low, 9 on Medium, 14 on High. They walk the pavements of nearby streets at a lane-and-a-bit from the road edge. They cross at junctions and turn back at stalls, walls or the lagoon.
  - They spawn 30–110 m away (not in view when close) and recycle beyond 140 m.
  - They can be shot, robbed and talked to like Port Lumen's.
  - Their lines are in Lagos voices: "Wetin happen?", "Na gunshot!", "Ah! You wan kill person?!", "Driver, take am easy o!".
  - The older street chat (bumps, greetings, comebacks, "Slow down!", horn replies) also uses Lagos lines in Eko. Port Lumen keeps its English lines.
- **Environment.**
  - People step out of the way of any vehicle on a collision course. They pick the side away from walls, checking 4–5 times a second, only within 70 m.
  - A car driven at them on the pavement is an event: people shout, others nearby get scared, and some report it.
  - Crashes draw looks, or scare people very close by.
  - The horn makes people look round.
  - Passengers on a danfo or bus shout at the driver when it brakes, swerves or crashes hard.
- **Safety.** Runs inside `sysGuard`. Forcing 3 errors switches it off (tested in both worlds):
  - Port Lumen's previous pedestrian code takes over with no NaN.
  - Eko's new pedestrians are removed, since the older code can't walk Eko's pavements.
  - The old dice-roll heat comes back.

**Tests** (`tppl.js`, `tfail.js` and `budget.js` in headless Chromium; scripted)

| Check | Port Lumen | Eko City |
|---|---|---|
| Gunshot next to people | 10 reacted; reported once ("Gunshots were reported"); everyone back to walking within 25 s | same, 4–8 reacted |
| Assault | victim fights back (brave) or flees, then phones it in | same |
| Carjack, unarmed, 40 cars | drive off 10, reverse 8, lock 9, comply 7, confront 6 | drive off 7, reverse 7, lock 8, comply 10, confront 8 |
| Carjack, gun out, 40 cars | comply 36–38, drive off 2–4 | same |
| Full carjack flow | victim: fleeing → reporting → recovering → returning, then removed | same |
| Driving at a pedestrian at 12 m/s | they jumped aside, 0 frames within 1.2 m of the car (it was 5 frames before choosing the side away from walls) | same |
| Stuck states, NaN | none; longest reactions: fleeing ≤ 7.8 s, confronting ≤ 13 s | none |
| Cost (people update) | 0.08–0.09 ms a frame (30 people) | 0.02 ms (3, Low) to 0.09 ms (14, High) |
| Forced errors | switched off, fallback ran, no NaN | switched off, pedestrians removed |

Low budget in Eko City, 8 spots, people on vs off (draw calls / triangles):

| Spot | On | Off |
|---|---|---|
| Mushin road | 147 / 270k | 142 / 249k |
| Ajegunle | 143 / 263k | 139 / 244k |
| Isale Eko | 92 / 194k | 87 / 177k |
| VI | 76 / 203k | 71 / 182k |
| Port | 81 / 186k | 78 / 166k |
| Stadium | 68 / 176k | 64 / 155k |
| Ikoyi | 49 / 165k | 47 / 144k |
| Mushin on foot | 106 / 255k | 103 / 239k |

The worst spot is 147 calls (limit 150) and 270k triangles (limit 350k). That measurement included one parked car, which Eko Low now leaves out.

**Regressions:**
- **Traffic soaks, 90 s:** Port Lumen 0 hits, 0 stuck. Eko 2 light hits, 0 stuck over 20 s.
- **Police (`tpol`):** Port Lumen chase lost at 45 s, or busted at 52 s. Eko bust at 32 s.
- **Live frames (`livep`):** no errors in either world.
- **Travel:** 3 rounds, the Port Lumen save untouched.
- **`smoke4`:** danfo ride and BRT/okada fines pass. The BRT/okada blind drive sometimes crashes into traffic, with or without this stage (checked by building without `s3`); it passes on rerun.

**Known limits**
- The tests script the scenes. How often people report, and how hard carjacking feels, need hands-on play to balance.
- Pedestrians don't path-find. Fleeing people run away from the danger with wall push-out, and can end up in odd corners before walking back.
- Eko pedestrians cross at junctions without waiting for traffic. They dodge cars instead.
- The "retrieve the vehicle later" reaction is not implemented. A carjacked driver walks off after reporting.
- Passenger reactions are lines only, and only on buses and danfos you ride. There is no passenger in cars you drive.
- Pedestrians are the same character models as Port Lumen's. Lagos-specific pedestrian models and clothing are not part of this stage.
- Real phones and Safari: not tested.

**Rollback:** remove `'sys/s3_people.js'` from `SYS` in `build.py`. Port Lumen's previous pedestrians, carjacking and dice-roll heat come back unchanged, and Eko City goes back to having no pedestrians.

## 12. Stage 5: integrated tests, performance, final state

**Fixes made during Stage 5** (in `src/sys/s3_people.js`)
- **Lost witness reports.** The game ignores new heat for 3 s after any heat (`heatCool`), so a witness report arriving in that window was silently lost. Reports in that window are now held and delivered just after it ends.
- **Stars for crashes during a chase.** With police watching, every crash into traffic added a star (a 60 s Eko escape test went from 2 to 4 stars). At 2 stars or more, minor events (crashes, pavement driving, attempted thefts) now only tell the police where you are, whether a witness or a police officer saw them. Escape times are back to the Stage 3 range.

**Integrated real-frame session** (`tint.js`; the real game loop with all three systems)
- **Steps:** drive with weaving and the horn, get out, draw a pistol and fire, carjack the nearest car, take 3 stars and drive off.
- **Both worlds:** 0 errors, and `VSYS`, `PSYS` and `PSYS3` stayed on with 0 internal errors and no invalid positions.
- **What happened:**
  - Shots scattered nearby people (Port Lumen: 7 reacting, back to 3 after 15 s).
  - The carjack produced a fleeing driver in Eko, and a driver who drove off in Port Lumen.
  - The chase reached 4 stars with 3 police cars.
- **Not covered:** frame rate in this session comes from the headless software renderer (6–7 fps), not real hardware.

**Logic cost per frame** (`tcpu.js`: every update except rendering, scripted drive plus a 2-star chase, 900 frames)

| | Average | p99 | Worst |
|---|---|---|---|
| Port Lumen, before systems | 0.70 ms | 1.2 ms | 4.3 ms |
| Port Lumen, with systems | 1.00 ms | 2.2 ms | 4.8 ms |
| Eko City, before systems | 0.24 ms | 3.6 ms | 5.1 ms |
| Eko City, with systems | 0.66 ms | 3.9 ms | 6.4 ms |

The Eko "before" build had no pedestrians, and its police never started a chase in that run, so the gap is partly not like-for-like. Either way, the added cost is under half a millisecond a frame on this machine. A phone may be 3–5× slower.

**Draw-call budget (Low)**
- **Eko City:** 47–147 calls and 161k–271k triangles over 8 spots, against a budget of 150 calls and 350k triangles. People add 2–5 calls and up to 21k triangles; parked cars are off on Low.
- **Port Lumen:** unchanged by these systems (69–320 calls, same as the build without them). Port Lumen was already above 150 before this work; that budget was set for Eko City.

**Regressions** on the final build: see the Stage 5 report in the conversation and the summary in `docs/EKO_CITY_PROGRESS.md` (Phase 4 systems).

**Rollback of the whole systems work** (Stages 2–4)
- **Switch it off without changing code:** set `SYS = []` in `build.py` and run `python3 build.py`. Both pages then build exactly as before Stage 2, apart from the two dev hooks.
- **One stage at a time:** remove the last entries of `SYS`, in this order: `s3_people.js` (Stage 4), `s2_police.js` (Stage 3), then `s1_vehicles.js` (Stage 2). Each later file depends on the earlier ones, so remove from the end.
- **In git:** `git checkout 897c8cb -- . && git rm -rq --cached src/sys && rm -rf src/sys`, then `python3 build.py`. 897c8cb is Phase 4 transport, before this work.
- **Saves:** none of this adds save data, and the save formats are unchanged.
- **Automatic fallback:** at run time, each system switches itself off after 3 errors within 10 s and hands over to the previous code.
