const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/conv_cars.html'); await p.waitForFunction(() => window.THREE && THREE.FBXLoader && window.fflate);
  const spec = JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const out={};
  for (const [key,name,paint,flip] of spec) { const r = await p.evaluate(([n,c,f]) => exportCar(n,c,f), [name,paint,flip]); out[key]=r; console.log(key, name, JSON.stringify(r.d), 'tris', r.tris, 'bytes', r.raw, '->', r.packed); }
  fs.writeFileSync(process.argv[3], JSON.stringify(out)); await b.close();
})();
