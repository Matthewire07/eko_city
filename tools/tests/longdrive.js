// Phase 7: long drive over every chunk of Eko City on phone settings, twice; memory and per-frame costs
const { chromium } = require('playwright');
const LAPS=+(process.env.LAPS||2), PAGE=process.env.PAGE||'eko-city.html?dev', STEP=+(process.env.STEP||30);
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']});
 const p=await b.newPage({viewport:{width:800,height:450}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error'||/\[play\]|\[gps\]/.test(m.text())) errs.push(m.text().slice(0,200)); });
 const t0=Date.now(); await p.goto('http://127.0.0.1:8765/'+PAGE); await p.waitForFunction(()=>window.__pl&&!document.getElementById('loading'),null,{timeout:200000}); const loadS=(Date.now()-t0)/1000;
 const ev=q=>p.evaluate(q=>__pl.ev(q),q);
 await ev("__pl.low(); __pl.tod(0.45); 0");
 const lite=await ev('[LITE,quality]'); console.log('load',loadS.toFixed(1)+'s','lite/quality',lite);
 // a back-and-forth route over the whole map, snapped to roads
 const route=await ev(`(function(){ const pts=[]; let row=0; for(let z=-900;z<=760;z+=170,row++){ const xs=[]; for(let x=-1200;x<=1200;x+=${STEP}) xs.push(x); if(row%2) xs.reverse();
   for(const x of xs){ const r=nearestRoad(x,z); if(!r) continue; const q=[Math.round(r.x),Math.round(r.z)]; const l=pts[pts.length-1]; if(!l||Math.hypot(l[0]-q[0],l[1]-q[1])>STEPM) pts.push(q); } } return pts; })()`.replace('STEPM',String(STEP*0.6)));
 const chunks=await ev('ECH.size'); console.log('route points',route.length,'chunks',chunks);
 await ev(`exitCar(); enterCar(); 0`);
 const gc=()=>p.evaluate(()=>{ if(window.gc) window.gc(); });
 const snap=()=>ev(`(function(){ const m=renderer.info.memory, r=renderer.info.render; let peds=0; for(const q of PEDS) if(q.g&&q.g.visible) peds++; let aiv=0; for(const a of AIS) if(a.mesh?a.mesh.visible:(a.g?a.g.visible:true)) aiv++;
   return {heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0,geo:m.geometries,tex:m.textures,calls:r.calls,tris:Math.round(r.triangles/1000),loaded:ESTREAM.loaded,built:ESTREAM.built,dropped:ESTREAM.dropped,fms:+ESTREAM.frameMs.toFixed(1),merge:+(ESTREAM.mergeMs||0).toFixed(1),ai:AIS.length,aim:AIS.filter(a=>!a.frozen).length,trf:(typeof TRF!=="undefined"?TRF.list.length:0),peds:PEDS.length,pv:PEDS.filter(q=>q.g&&q.g.visible).length+(typeof PPL!=="undefined"&&PPL.eko?PPL.eko.filter(q=>q.P&&q.P.g.parent&&q.P.g.visible).length:0),
     scene:scene.children.length,inter:INTER.length}; })()`);
 const touched=new Set(); const laps=[]; let worst={calls:0,tris:0,fms:0,merge:0,ai:0,aim:0,trf:0,peds:0,pv:0,heap:0};
 for(let lap=0;lap<LAPS;lap++){ const tl=Date.now();
   for(let i=0;i<route.length;i++){ const [x,z]=route[i], [nx,nz]=route[Math.min(i+1,route.length-1)];
     await ev(`pos.set(${x},0,${z}); heading=Math.atan2(${nx-x},${nz-z}); if(typeof vel!=='undefined') vel.set(0,0,0); syncCar(); 0`); await p.waitForTimeout(90);
     touched.add(await ev('chunkKey(FX,FZ)'));
     if(i%15===0){ const s=await snap(); for(const k in worst) worst[k]=Math.max(worst[k],s[k]); if(i%120===0) console.log(' lap',lap,'pt',i,JSON.stringify(s)); } }
   // back to the start, settle, collect garbage, measure
   await ev(`pos.set(${route[0][0]},0,${route[0][1]}); syncCar(); 0`); await p.waitForTimeout(6000); await gc(); await p.waitForTimeout(1500);
   const s=await snap(); laps.push(s); console.log('END lap',lap,((Date.now()-tl)/1000).toFixed(0)+'s',JSON.stringify(s)); }
 console.log('chunks driven through',touched.size,'of',chunks,'   built in total',(await snap()).built);
 console.log('worst',JSON.stringify(worst)); console.log('errors',JSON.stringify(errs.slice(0,10)),errs.length); await b.close(); })();
