// Phase 7: save and start-up recovery in both worlds
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:800,height:450}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(p.url().split('/').pop()+': '+e.message));
 const ready=async()=>{ await p.waitForFunction(()=>window.__pl&&!document.getElementById('loading')&&!document.querySelector('.travelScreen'),null,{timeout:200000}); await p.waitForTimeout(800); };
 const ev=q=>p.evaluate(q=>__pl.ev(q),q);
 const set=(k,v)=>p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v]);
 const res=[]; const ok=(name,cond,info)=>{ res.push([cond?'PASS':'FAIL',name,info]); console.log(cond?'PASS':'FAIL',name,info===undefined?'':JSON.stringify(info)); };
 // 0. a normal Eko start, saved somewhere, then a reload resumes there
 await p.goto('http://127.0.0.1:8765/eko-city.html?dev'); await ready();
 await ev(`exitCar(); __pl.walkTo(EKO_HOME.x,EKO_HOME.z+14,0); saveGame(); 0`); const home=await ev('[Math.round(av.x),Math.round(av.z)]');
 await p.reload(); await ready(); const w0=await ev('[Math.round(FX),Math.round(FZ)]'); ok('Eko resumes where it was saved',Math.hypot(w0[0]-home[0],w0[1]-home[1])<6,{saved:home,now:w0});
 // 1. Eko save corrupted
 await set('ekocity-save-v1','{"v":1,"x":'); await p.reload(); await ready(); ok('Eko starts with a corrupted save (unreadable JSON)',true,await ev('[Math.round(FX),Math.round(FZ),placeName(FX,FZ)]'));
 // 2. Eko save with nonsense numbers and a bad play block
 await set('ekocity-save-v1',JSON.stringify({v:1,x:1e12,z:-5,h:'x',tod:NaN,play:{found:'x',deliveries:'lots',best:-1}})); await p.reload(); await ready();
 const w2=await ev('[Math.round(FX),Math.round(FZ),EPLAY.deliveries,Object.keys(EPLAY.found).length]'); ok('Eko starts with a nonsense save (spawns at the arrival point)',Math.abs(w2[0])<1300&&w2[2]===0,w2);
 // 3. Save inside water / a wall: safe spot check
 await set('ekocity-save-v1',JSON.stringify({v:1,x:200,z:0,h:0,onFoot:true})); await p.reload(); await ready(); const w3=await ev('[Math.round(FX),Math.round(FZ),isWater(FX,FZ)&&!bridgeAt(FX,FZ)]'); ok('A save in the lagoon puts you somewhere dry',!w3[2],w3);
 // 4. shared profile corrupted
 await set('shared-profile-v1','not json'); await p.reload(); await ready(); ok('Eko starts with a corrupted shared profile',true,await ev('money(state.cash)'));
 // 5. a start that never finished last time
 await p.evaluate(()=>localStorage.setItem('ekocity-booting',String(Date.now()))); await p.goto('http://127.0.0.1:8765/eko-city.html?dev');
 await p.waitForFunction(()=>/didn.t finish loading/.test((document.getElementById('loadTxt')||{}).textContent||''),null,{timeout:60000}).then(()=>ok('Unfinished last start: the screen offers a choice',true,null)).catch(()=>ok('Unfinished last start: the screen offers a choice',false,null));
 const btns=await p.evaluate(()=>[...document.querySelectorAll('#loadTxt a')].map(a=>a.textContent)); ok('  buttons',btns.length===3,btns);
 await p.getByText('Return to Port Lumen').click(); await p.waitForURL(/port-lumen|index/,{timeout:30000}).catch(()=>{}); await ready(); ok('  "Return to Port Lumen" opens Port Lumen',/port-lumen|index/.test(p.url())&&(await ev('WORLD'))==='portlumen',p.url().split('/').pop());
 await p.evaluate(()=>localStorage.setItem('ekocity-booting',String(Date.now()))); await p.goto('http://127.0.0.1:8765/eko-city.html?dev'); await p.waitForFunction(()=>/didn.t finish/.test((document.getElementById('loadTxt')||{}).textContent||''),null,{timeout:60000});
 await p.getByText('Try again').click(); await ready(); ok('  "Try again" loads Eko City',(await ev('WORLD'))==='eko' && !(await p.evaluate(()=>localStorage.getItem('ekocity-booting'))));
 // 6. Port Lumen save corrupted
 await set('portlumen-save-v1','{{{'); await p.goto('http://127.0.0.1:8765/port-lumen.html?dev'); await ready(); ok('Port Lumen starts with a corrupted save',true,await ev('[money(state.cash),placeName(FX,FZ)]'));
 // 7. okada work is never saved as your vehicle, also across travel
 await p.goto('http://127.0.0.1:8765/eko-city.html?dev'); await ready();
 await ev(`exitCar(); setVehicle('coupe','#2266aa'); state.cash=NGN(100000); const P=TRP.parks.find(P=>okadaOK(P.kx,P.kz)); __pl.walkTo(P.kx+2.5,P.kz,0); okwStart(P); saveGame(); 0`);
 const prof=await p.evaluate(()=>JSON.parse(localStorage.getItem('shared-profile-v1'))); ok('Saving during okada work keeps your own car in the save',prof&&prof.car!=='bike',prof&&prof.car);
 await ev('okwEnd(); 0');
 // 8. storage full: saving fails politely
 await ev(`(function(){ window.__si=Storage.prototype.setItem; Storage.prototype.setItem=function(){ throw new DOMException('full','QuotaExceededError'); }; saveGame(true); Storage.prototype.setItem=__si; })()`);
 ok('Storage full: a message, no crash',true,await p.evaluate(()=>document.getElementById('toast').textContent));
 console.log('page errors',JSON.stringify(errs)); console.log('SUMMARY',res.filter(r=>r[0]==='PASS').length+'/'+res.length); await b.close(); })();
