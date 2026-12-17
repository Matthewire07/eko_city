# Phase 7 test scripts

These use Playwright with headless Chromium. Serve the built pages from one folder on port 8765, for example:

```bash
python3 -m http.server 8765
```

The folder needs `eko-city.html`, `port-lumen.html`, and `index.html` (a copy of `port-lumen.html`).

| Script | What it does |
|---|---|
| `longdrive.js` | Drives a back-and-forth route over the whole of Eko City on Low, twice. Prints memory (heap, GPU geometries and textures), draw calls, triangles, chunk-build time, traffic and pedestrian counts. Set `PAGE='eko-city.html?dev&lite=1'` for Lite mode. |
| `pldrive.js` | Laps of Port Lumen's street grid; memory after each lap. `LAPS=6` for more laps. |
| `recov.js` | Save and start-up recovery in both cities: corrupted saves and profile, a nonsense save, a save in the lagoon, an unfinished last start (all three buttons), saving during okada work, storage full. |
