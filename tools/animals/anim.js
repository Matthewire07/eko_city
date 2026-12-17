// node anim.js out.json : converts the animals into packed blobs
const { chromium } = require('playwright'); const fs=require('fs');
const L=[['chicken','an/Chicken_001.fbx'],['dog','an/Dog_001.fbx'],['cat','an/Kitty_001.fbx'],['deer','an/Deer_001.fbx'],['horse','an/Animals_FREE.fbx','Horse_001']];
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); p.on('pageerror',e=>console.log('PE',e.message)); await p.goto('http://localhost:8766/anim.html'); const out={};
 for(const [k,f,mn] of L){ const r=await p.evaluate(([f,mn])=>convertAnimal(f,'textures/Texture_1.png',mn,['idle','walk','run','eat']),[f,mn]); console.log(k,JSON.stringify(r.report),Math.round(r.data.length/1024)+'KB'); out[k]=r.data; }
 fs.writeFileSync(process.argv[2],JSON.stringify(out)); await b.close(); })();
