function showLoadError(m){ const el=$('loadTxt'); if(!el) return; el.innerHTML=''; el.textContent='Something went wrong: '+m+' '; const b=document.createElement('a'); b.textContent='Try Lite mode'; b.href=location.pathname+'?lite=1'; b.style.cssText='display:inline-block;margin-top:10px;padding:8px 14px;border-radius:10px;background:#ff4fa3;color:#fff;font-weight:700;text-decoration:none'; el.appendChild(document.createElement('br')); el.appendChild(b); }
addEventListener('error',e=>{ if($('loading')) showLoadError(e.message||'script error'); });
addEventListener('unhandledrejection',e=>{ if($('loading')) showLoadError((e.reason&&e.reason.message)||'load failed'); });
canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); const d=document.createElement('div'); d.className='loading'; d.style.zIndex=20; d.innerHTML='<h1>Port Lumen</h1><p>Your phone ran out of graphics memory.</p><a href="'+location.pathname+'?lite=1" style="padding:10px 16px;border-radius:12px;background:#ff4fa3;color:#fff;font-weight:700;text-decoration:none">Reload in Lite mode</a>'; document.body.appendChild(d); });
setTimeout(()=>{ if($('loading')&&!/wrong/.test($('loadTxt').textContent)) showLoadError('it’s taking a long time.'); },35000);
// ---------------- build ----------------
window.__pl={ev:/[?&]dev\b/.test(location.search)?(src=>eval(src)):undefined,mpos:k=>{ const I=INTERIORS.metro; return k===2?[I.cx-4,I.cz+1.5,0.35]:k===0?[I.cx-12,I.cz+4,Math.PI*0.8]:[I.cx+17,I.cz+5.5,-Math.PI*0.62]; },stops:()=>BUS_STOPS.map(s=>({name:s.name,x:Math.round(s.x),z:Math.round(s.z)})),stopAt:(i,raw)=>{ const s=BUS_STOPS[i]; exitCar(); av.x=raw?s.x:s.wx; av.z=raw?s.z:s.wz; av.h=raw?s.ry:s.fh; av.y=footY(av.x,av.z); snapAvatarCam(); },camWall:()=>({inWall:insideWall(camPos.x,camPos.z,camPos.y),inBlock:insideBlocker(camPos.x,camPos.z,camPos.y),d:Math.round(Math.hypot(camPos.x-av.x,camPos.z-av.z)*10)/10,y:Math.round((camPos.y-av.y)*10)/10}),ride:i=>{ const b=BUSES[i||0]; exitCar(); RIDE={kind:'bus',bus:b,st:BUS_STOPS[0],req:false}; av.p.g.visible=false; },alightAt:i=>{ const s=BUS_STOPS[i]; const b=BUSES[0]; b.lastStop=s; exitCar(); RIDE={kind:'bus',bus:b,st:s,req:true}; alight(); },tr:()=>({stops:BUS_STOPS.length,mono:MONO_ST.length,metro:METRO.length,bus:BUSES.map(b=>[Math.round(b.vis.x),Math.round(b.vis.z),Math.round(b.v)]),s0:BUS_STOPS[0]&&[BUS_STOPS[0].x,BUS_STOPS[0].z]}),metro:i=>{ exitCar(); enterMetro(i); },atStop:()=>{ const s=BUS_STOPS[0]; exitCar(); av.x=s.wx; av.z=s.wz; av.h=s.fh; snapAvatarCam(); },mem:()=>({heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,composer:!!composer}),nd:()=>neonDash(),br:()=>brickRacers(),bh:()=>brickHeroes(),wanted5:()=>setWanted(3),gun:()=>{ state.weapons.pistol=true; state.ammo.pistol=50; equip('pistol'); },atk:()=>attack(),key:c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),bc:()=>blockcraft(),low:()=>setQuality('low'),wanted:w=>setWanted(w),q:(k)=>{ if(k==='quality') setQuality('high'); },foot:()=>exitCar(),inside:id=>{ exitCar(); enterInterior(id); },dlg:()=>interact(),walkTo:(x,z,h)=>{ av.x=x; av.z=z; av.h=h; av.y=footY(x,z); snapAvatarCam(); },pose:(x,z,h)=>{ pos.set(x,0,z); heading=h; vel.set(0,0,0); camPos.set(x-Math.sin(h)*10,5,z-Math.cos(h)*10); }, tod:t=>{ todMode='fixed'; tod=t; }, cam:m=>camMode=m, weather:w=>{weather=w; rainAmt=w==='rain'?1:0; fogAmt=w==='fog'?1:0;}, veh:v=>setVehicle(v), info:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles}), travel:()=>travelTo('eko'), cash:v=>{ if(v!=null) state.cash=v; return state.cash; }, where:()=>({x:Math.round(onFoot?av.x:pos.x),z:Math.round(onFoot?av.z:pos.z),onFoot}), desk:()=>{ exitCar(); av.x=TRAVEL_DESK.x; av.z=TRAVEL_DESK.z+2.6; av.h=Math.PI; av.y=footY(av.x,av.z); snapAvatarCam(); }};
const tick=()=>new Promise(r=>setTimeout(r,0));
const _t0=performance.now(); let _tl=_t0, _si=0; window.__prof=[]; const step=async t=>{ const n=performance.now(); window.__prof.push([t,Math.round(n-_tl)]); _tl=n; $('loadTxt').textContent=t; $('loadBar').style.width=Math.min(100,(++_si)/11*100)+'%'; await tick(); };
try{

  await step('Laying roads…'); buildGround(); buildMarkings();
  await step('Raising downtown…'); buildBlocks();
  await step('Building the waterfront…'); buildBeach(); buildPier(); buildFerris(); buildLighthouse(); buildDock(); buildBoats();
  await step('Adding the monorail and skyline…'); buildMonorail(); buildTrain(); buildOutskirts(); buildClouds(); buildAir(); buildWater();
  await step('Parking cars…'); buildParked();
  await step('Opening the shops…'); buildInteriors(); buildClubInterior(); buildArmsInterior(); buildNPCs(); addRobberies(); buildJobSpots();
  await step('Running the buses and trains…'); buildBusLine(); buildMonoStations(); buildMetro();
  await step('Hiding secrets…'); buildEggs();
  await step('Merging geometry…'); SB.build(scene); buildInstanced(); buildPalms(); initBloom();
  await step('Waking up the city…'); buildPeds(); buildAI(); buildCoins(); buildPickups(); buildProps(); plAnimals(); buildParticles(); buildMinimap(); buildZones();
  loadGame(); for(const i of state.coins){ if(COINS[i]&&!COINS[i].got){ COINS[i].got=true; coinsGot++; } } av.p.set(state.outfit); updateCash(); buildMarkers();
  setVehicle(state.owned[state.car]?state.car:'coupe'); syncCar(); initChars(); equip(curW); updateHealthHUD(); setFocus(); updateEnv(0); updateCamera(1); camPos.copy(_v2);
  renderPanel();
  $('loading').classList.add('hide'); setTimeout(()=>$('loading').remove(),600);
  showToast(coarse?'Use the joystick to move. Drag the screen to look around.':'Drive with WASD. F gets you out of the car. Esc opens the menu',3800);
  requestAnimationFrame(t=>{ last=t; frame(t); });
}catch(err){ console.error(err); showLoadError(err&&err.message||String(err)); }
})();
</script>
</body>
</html>
