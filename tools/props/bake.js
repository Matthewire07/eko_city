// node bake.js <spec.json> <out dir>   (serve this folder plus the model files at http://localhost:8766/)
// Bakes every spec entry with bake.html to <out>/<key>.soup.json
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const [,,SPECF,OUT]=process.argv; const SPEC=JSON.parse(fs.readFileSync(SPECF)); fs.mkdirSync(OUT,{recursive:true});
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8766/bake.html'); await p.waitForFunction(()=>window.THREE&&THREE.FBXLoader&&window.bake);
  for(const s of SPEC){ if(!s.fbx) continue; const r=await p.evaluate(([f,t,n])=>bake(f,t,n),[s.fbx,s.tex,s.node||null]); fs.writeFileSync(path.join(OUT,s.key+'.soup.json'),JSON.stringify(r)); console.log(s.key,'tris',r.P.length/9); }
  await b.close(); })();
