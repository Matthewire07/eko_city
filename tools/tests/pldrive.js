// Phase 7: Port Lumen memory over time: laps of the street grid on phone settings
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']});
 const p=await b.newPage({viewport:{width:800,height:450}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8765/port-lumen.html?dev'+(process.env.LITE?'&lite=1':'')); await p.waitForFunction(()=>window.__pl&&!document.getElementById('loading'),null,{timeout:200000});
 const ev=q=>p.evaluate(q=>__pl.ev(q),q);
 await ev("__pl.low(); __pl.tod(0.45); 0");
 const route=await ev(`(function(){ const pts=[]; for(let i=0;i<NL;i++){ const x=LINES[i]; const zs=LINES.slice(); if(i%2) zs.reverse(); for(let k=0;k<zs.length-1;k++) for(let t=0;t<1;t+=0.34) pts.push([x,zs[k]+(zs[k+1]-zs[k])*t]); } return pts; })()`);
 await ev('exitCar(); enterCar(); 0');
 const snap=()=>ev(`(function(){ const m=renderer.info.memory, r=renderer.info.render; return {heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0,geo:m.geometries,tex:m.textures,calls:r.calls,tris:Math.round(r.triangles/1000),ai:AIS.length,skins:skinList().size}; })()`);
 let worst={calls:0,tris:0};
 for(let lap=0;lap<(+process.env.LAPS||3);lap++){ if(lap===99) await p.evaluate(()=>{ window.__GS=new Map(); const dp=Object.defineProperty; Object.defineProperty=function(o,k,d){ if(k==='id'&&o instanceof THREE.BufferGeometry){ const s=(new Error().stack||'').split('\n').slice(3,9).map(l=>l.trim().replace(/\(?http[^ )]*(port-lumen|three\.min)[^:]*:/,'$1:').replace(/\)$/,'')).join(' < '); const e=__GS.get(s)||{n:0,live:0}; e.n++; __GS.set(s,e); const g=o; const dsp=g.dispose; g.dispose=function(){ e.d=(e.d||0)+1; return dsp.apply(this,arguments); }; } return dp.call(Object,o,k,d); }; }); for(let i=0;i<route.length;i++){ const [x,z]=route[i]; await ev(`pos.set(${x},0,${z}); syncCar(); 0`); await p.waitForTimeout(80); if(i%20===0){ const s=await snap(); worst.calls=Math.max(worst.calls,s.calls); worst.tris=Math.max(worst.tris,s.tris); } }
   await ev(`pos.set(${route[0][0]},0,${route[0][1]}); syncCar(); 0`); await p.waitForTimeout(5000); await p.evaluate(()=>{ if(window.gc) gc(); }); await p.waitForTimeout(1000); console.log('END lap',lap,JSON.stringify(await snap())); }
 const G=await p.evaluate(()=>[...__GS.entries()].map(([s,e])=>[e.n-(e.d||0),e.n,s]).sort((a,b)=>b[0]-a[0]).slice(0,8)); for(const g of G) console.log(JSON.stringify(g).slice(0,500)); console.log('worst',JSON.stringify(worst),'route',route.length); console.log('errors',JSON.stringify(errs)); await b.close(); })();
