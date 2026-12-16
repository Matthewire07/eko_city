# tools/rides: keke and motorbike models

Source models (CC-BY-4.0, supplied by the developer). Credit them wherever the game is shared:
- "Honda CB 750 F Super Sport 1970" by Alex.Ka.: https://sketchfab.com/Alex.Ka.
- "3D Model – Passenger Tricycle (Keke Napep)" by Flashtech Studio: https://sketchfab.com/Flashtech

The raw models are not in the repo; the keke alone is about 21 MB. The output is `src/rideassets.html`.

## Rebuild
These tools need `npm i meshoptimizer pngjs jpeg-js` in some folder. Point `NODE_PATH` at its `node_modules`.

1. Convert each glTF:
   ```
   node conv.js <scene.gltf> honda.json out/honda.out.json
   ```
   Do the same for `honda_lo`, `keke` and `keke_lo`.
   - The specs set the forward axis, size and triangle target, and which materials to drop or recolour.
   - The `paint` materials become the body colour each game vehicle picks.
2. Riders (optional):
   - Pose game characters on the seats with `chSeat` and bake them with `chBake`. Both are in `src/p18_rides.js`, and both can be run from the page's `?dev` console.
   - The output is a JSON of `{okada:[{pos,col}],okada2:[…],keke:[…],keke2:[…]}`.
   - Then run:
     ```
     node bake_riders.js riders.json out 500 260
     ```
3. Run `node make_assets.js out` to write `src/rideassets.html`, then run `python3 build.py`.
