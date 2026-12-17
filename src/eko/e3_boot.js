// =====================================================================
// EKO CITY: start-up (replaces p6b.js in eko-city.html)
// Boot guard: a flag is set before building and cleared once playable.
// If the last start never finished, or this one fails, the player gets
// a clear message and a button back to Port Lumen.
// =====================================================================
const EKO_SAVE_KEY='ekocity-save-v1', EKO_BOOT_KEY='ekocity-booting';
function backToPL(){ try{ localStorage.removeItem(EKO_BOOT_KEY); }catch(e){} lsSet(TRAVEL_KEY,{to:'portlumen',from:'eko',t:Date.now()}); location.href=pageFor('portlumen')+location.search; }
function ekoButton(label,fn,bg){ const b=document.createElement('a'); b.textContent=label; b.href='#'; b.addEventListener('click',e=>{ e.preventDefault(); fn(); }); b.style.cssText='display:inline-block;margin:10px 6px 0;padding:8px 14px;border-radius:10px;background:'+bg+';color:#fff;font-weight:700;text-decoration:none'; return b; }
function showLoadError(m){ const el=$('loadTxt'); if(!el) return; console.error('[eko] start-up failed: '+m); el.innerHTML=''; el.textContent='Eko City couldn’t load: '+m+' '; el.appendChild(document.createElement('br'));
  el.appendChild(ekoButton('Return to Port Lumen',backToPL,'#0f6b4f')); el.appendChild(ekoButton('Try Lite mode',()=>{ location.href=location.pathname+'?lite=1'; },'#ff4fa3')); }
addEventListener('error',e=>{ if($('loading')) showLoadError(e.message||'script error'); });
addEventListener('unhandledrejection',e=>{ if($('loading')) showLoadError((e.reason&&e.reason.message)||'load failed'); });
canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); const d=document.createElement('div'); d.className='loading'; d.style.zIndex=20; d.innerHTML='<h1>Eko City</h1><p>Your device ran out of graphics memory.</p>'; d.appendChild(ekoButton('Return to Port Lumen',backToPL,'#0f6b4f')); d.appendChild(ekoButton('Reload in Lite mode',()=>{ location.href=location.pathname+'?lite=1'; },'#ff4fa3')); document.body.appendChild(d); });
setTimeout(()=>{ if($('loading')&&!/couldn/.test($('loadTxt').textContent)) showLoadError('it’s taking a long time.'); },45000);

// ---- Eko City save: its own key; shared progress goes through the profile; Port Lumen's save is only read ----
saveGame=function(show){ try{ const out=indoor&&outdoorReturn;   // saved inside the house: keep the spot outside the front door
    const s={v:1,t:Date.now(),x:out?outdoorReturn.x:onFoot?av.x:pos.x,z:out?outdoorReturn.z:onFoot?av.z:pos.z,h:out?outdoorReturn.h:onFoot?av.h:heading,onFoot,car:{x:pos.x,z:pos.z,h:heading},tod,play:EPLAY};
    if(!lsSet(EKO_SAVE_KEY,s)) throw new Error('storage unavailable'); okwSaveGuard(writeProfile); if(show) showToast('Game saved'); }
  catch(e){ console.error('[eko] save failed',e); if(show) showToast('Saving isn’t available in this browser'); } };
function ekoLoad(){ const s=lsGet(EKO_SAVE_KEY); if(!s||typeof s!=='object'||s.v!==1) return null;
  const ok=v=>typeof v==='number'&&isFinite(v); if(!ok(s.x)||!ok(s.z)) return null; return s; }
// a spot is safe if it is on land (or a bridge), not inside a building and inside the map
function safeSpot(x,z){ return Math.abs(x)<EKO.W-2&&z>EKO.N+2&&z<EKO.SEA-2&&(!isWater(x,z)||bridgeAt(x,z))&&!insideWall(x,z,1)&&!insideBlocker(x,z,1); }

// ---- things that belong to Port Lumen only ----
startRace=function(){ showToast('Races are in Port Lumen for now',1800); };
secretsApp=function(){ showToast('Eko City’s secrets haven’t been hidden yet',1800); };
openWheel=function(){ showToast('Switching character works in Port Lumen. You travel to Eko City as the character you left with.',2600); };
// per-frame updates for Port Lumen objects that Eko City doesn't build yet (traffic lights, hidden secrets, coins, the other two characters)
updateLights=function(){}; updateEggs=function(){}; updateCoins=function(){}; updateChars=function(){};

// ---- test hooks ----
window.__pl={world:'eko', ev:/[?&]dev\b/.test(location.search)?(src=>eval(src)):undefined,low:()=>setQuality('low'),tod:t=>{ todMode='fixed'; tod=t; },weather:w=>{weather=w; rainAmt=w==='rain'?1:0; fogAmt=w==='fog'?1:0;},cam:m=>camMode=m,
  foot:()=>exitCar(),key:c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),
  walkTo:(x,z,h)=>{ if(!onFoot) exitCar(); av.x=x; av.z=z; av.h=h||0; av.y=footY(x,z); snapAvatarCam(); },
  pose:(x,z,h)=>{ if(onFoot) enterCar(); pos.set(x,0,z); heading=h||0; vel.set(0,0,0); y=groundH(x,z); camPos.set(x-Math.sin(heading)*10,y+5,z-Math.cos(heading)*10); },
  where:()=>({x:Math.round(onFoot?av.x:pos.x),z:Math.round(onFoot?av.z:pos.z),y:+(onFoot?av.y:y).toFixed(2),place:placeName(FX,FZ),onFoot}),
  info:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0,chunks:ESTREAM.loaded,built:ESTREAM.built,dropped:ESTREAM.dropped,lastChunkMs:+ESTREAM.lastMs.toFixed(1),worstFrameMs:+ESTREAM.frameMs.toFixed(1),mergeMs:+(ESTREAM.mergeMs||0).toFixed(1)}),
  meshes:()=>{ const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)), r={}; scene.traverseVisible(o=>{ if(!o.isMesh&&!o.isPoints&&!o.isLine) return; if(o.frustumCulled&&o.geometry&&!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.frustumCulled&&!f.intersectsObject(o)) return; let n=o.parent&&o.parent!==scene?(o.parent.name||'group'):(o.name||'top'); n+=':'+(o.isInstancedMesh?'inst':o.type)+':'+(o.material.type||'multi')+':'+(o.material.color?o.material.color.getHexString():'')+':'+(o.material.map?'tex':'')+':'+(o.geometry.type); const tc=o.isInstancedMesh?(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*o.count:(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3; r[n]=(r[n]||0)+Math.round(tc); }); return r; },furn:(t,n)=>{ let c=n||0; for(const l of FCH.values()) for(const f of l) if(f.t===t&&c--<=0) return {x:f.x,z:f.z,horiz:f.horiz}; return null; },stats:()=>({buildings:EB.length,roads:ROADS.length,chunks:ECH.size,decks:DECKS.length,bridges:BRIDGES.length,districts:DISTRICTS.length}),
  pick:(x,z)=>{ const rc=new T.Raycaster(new T.Vector3(x,400,z),new T.Vector3(0,-1,0)); rc.layers.enableAll(); return rc.intersectObjects(scene.children,true).slice(0,4).map(h=>({y:+h.point.y.toFixed(3),type:h.object.type,inst:h.instanceId,mat:h.object.material&&h.object.material.type,col:h.object.material&&h.object.material.color&&h.object.material.color.getHexString(),geo:h.object.geometry.type,verts:h.object.geometry.attributes.position.count})); },
  pilot:()=>EB.filter(b=>b.pilot).map(b=>({x:+b.x.toFixed(1),z:+b.z.toFixed(1),w:+b.w.toFixed(1),d:+b.d.toFixed(1),h:+b.h.toFixed(1),s:b.pilot.s,type:b.pilot.type})),
  matCheck:()=>{ let meshes=0, bad=0, noImg=0; scene.traverse(o=>{ if(!o.isMesh&&!o.isLine) return; meshes++; const ms=Array.isArray(o.material)?o.material:[o.material]; for(const m of ms){ if(!m) bad++; else if(m.map&&!m.map.image) noImg++; } }); return {meshes,bad,noImg}; },
  // fingerprint of everything outside the rolled-out districts (buildings with their per-building randomness, furniture), to prove the pilot changes nothing else
  outsideList:()=>{ const out=(x,z)=>!rolledAt(x,z), r=[]; for(const [k,l] of FCH) for(const f of l) if(f.t!=='fn'&&out(f.x,f.z)) r.push([k,f.t,f.x.toFixed(1),f.z.toFixed(1)].join(' ')); return r; },
  outside:()=>{ const out=(x,z)=>!rolledAt(x,z); let h=0; const add=v=>{ const t=String(v); for(let i=0;i<t.length;i++) h=(Math.imul(h,31)+t.charCodeAt(i))|0; };
    let nb=0, nf=0; for(const b of EB) if(!b.pilot&&out(b.x,b.z)){ nb++; add([b.x.toFixed(2),b.z.toFixed(2),b.w.toFixed(2),b.h.toFixed(2),b.mat,b.c,b.tank,b.hid]); } const hb=h;
    for(const [k,l] of FCH) for(const f of l) if(f.t!=='fn'&&out(f.x,f.z)){ nf++; add([k,f.t,f.x.toFixed(2),f.z.toFixed(2),f.tr,f.c,f.ad]); } return {nb,nf,hb,h}; },
  dist:id=>{ const d=DIST_BY_ID[id]; return {xs:d.xs.map(Math.round),zs:d.zs.map(Math.round),rw:d.rw}; },
  traffic:()=>{ const k={}; for(const a of TRF.list) k[a.kind]=(k[a.kind]||0)+1; return {n:TRF.list.length,brt:TRF.brt.length,kinds:k,nodes:RG.N.length,edges:RG.E.length,okEdges:RG.E.filter(e=>e.ok).length,mainNodes:RG.N.filter(n=>n.comp===RG.main).length,blockedLanes:RG.E.reduce((a,e)=>a+e.blk[0].filter(Boolean).length+e.blk[1].filter(Boolean).length,0),parks:TRP.parks.map(p=>({n:p.name,x:Math.round(p.x),z:Math.round(p.z),wait:!!TRP.wait[p.idx]})),stops:TRB.stops.map(s=>({n:s.name,x:Math.round(s.x),z:Math.round(s.z)})),brtLen:Math.round(TRB.len),jetties:TRW.jetties.map(j=>({n:j.name,x:j.x,z:Math.round(j.z)})),canoes:TRW.canoes.length,ferry:TRW.ferry&&{x:Math.round(TRW.ferry.vis.x),z:Math.round(TRW.ferry.vis.z),dwell:+TRW.ferry.dwell.toFixed(1)},ride:RIDE&&{kind:RIDE.bus&&RIDE.bus.kind,req:RIDE.req},ms:+(TRF.ms||0).toFixed(2),msMax:+(TRF.msMax||0).toFixed(2)}; },
  vehs:()=>AIS.map(a=>({k:a.kind,x:+a.vis.x.toFixed(1),z:+a.vis.z.toFixed(1),y:+(a.y||0).toFixed(2),v:+a.v.toFixed(1),h:+a.vh.toFixed(2),e:a.e,s:+a.s.toFixed(1),st:+(a.stuck||0).toFixed(1),fr:!!a.frozen,len:a.len,wid:a.wid,blk:(a.y||0)<1&&a.circ.some(o=>insideBlocker(a.vis.x+Math.sin(a.vh)*o,a.vis.z+Math.cos(a.vh)*o,1)),wet:isWater(a.vis.x,a.vis.z)&&!bridgeAt(a.vis.x,a.vis.z)})),
  park:i=>{ const P=TRP.parks[i]; exitCar(); av.x=P.kx; av.z=P.kz; av.h=0; av.y=footY(av.x,av.z); snapAvatarCam(); return P.name; }, parkGo:(i,j,skip)=>{ trDepart(TRP.parks[i],TRP.parks[j],!!skip); return !!RIDE||skip; }, owa:()=>{ if(RIDE) RIDE_INTER.act(); },
  brtBoard:i=>{ const st=TRB.stops[i]; const b=trBRTReady(st); if(!b) return false; trBoard(b,'BRT'); return true; }, ferryBoard:()=>{ const f=TRW.ferry; if(!f||!f.at) return false; f.to=f.at.other; trBoard(f,'Ferry'); return true; },
  heat:n=>{ addHeat(n||1,'Test'); return wanted; }, cops:()=>COPS.filter(c=>c.active).map(c=>({x:Math.round(c.x),z:Math.round(c.z)})),
  rgBr:()=>RG.E.filter(e=>e.br).map(e=>({a:[RG.N[e.a].x,RG.N[e.a].z],b:[RG.N[e.b].x,RG.N[e.b].z]})), rgNear:(x,z,r)=>RG.N.filter(n=>Math.hypot(n.x-x,n.z-z)<r).map(n=>({x:n.x,z:n.z,deg:n.e.length,e:n.e.map(i=>{const E=RG.E[i];return E.cls+':'+Math.round(RG.N[E.a].x)+','+Math.round(RG.N[E.a].z)+'>'+Math.round(RG.N[E.b].x)+','+Math.round(RG.N[E.b].z);})})),
  trTris:()=>{ const r={}; for(const k in TRF.mesh){ const g=TRF.mesh[k].geometry; r[k]=Math.round((g.index?g.index.count:g.attributes.position.count)/3); } return r; },
  trAttr:()=>{ const r={}; for(const k in TRF.mesh){ const g=TRF.mesh[k].geometry; r[k]=Object.keys(g.attributes).map(n=>n+(g.attributes[n]?'':'=NULL')).join(',')+(g.index?' idx':''); } return r; },
  veh:t=>{ setVehicle(t); return player.type; },
  rgAt:(x,z)=>{ const r=rgAt(x,z); return r&&{cls:r.E.cls,brt:r.E.brt,br:r.E.br,fam:r.E.fam,lat:+r.lat.toFixed(2),s:+r.s.toFixed(1),len:Math.round(r.E.len)}; }, trl:()=>Object.assign({},TRL,{type:player.type,sp:+speedAbs.toFixed(1)}),
  t:()=>simTime, queue:()=>TRQ.length,
  road:(x,z)=>nearestRoad(x,z), bld:i=>{ const b=EB[i]; return b&&{x:b.x,z:b.z,w:b.w,d:b.d,h:b.h}; }, wet:(x,z)=>isWater(x,z)&&!bridgeAt(x,z)&&!deckAt(x,z), hAt:(x,z)=>groundH(x,z),
  bridge:i=>{ const b=BRIDGES[i||0]; return {x:b.ax,z:b.az,h:b.ry,len:Math.round(b.len)}; },
  travel:()=>travelTo('portlumen'),save:()=>saveGame(),cash:v=>{ if(v!=null) state.cash=v; return state.cash; },dlg:()=>interact(),desk:()=>{ exitCar(); av.x=EKO_DESK.x; av.z=EKO_DESK.z+2.6; av.h=Math.PI; av.y=footY(av.x,av.z); snapAvatarCam(); },
  // runs every per-frame update once and reports the ones that fail (finds Port Lumen-only code paths)
  probe:()=>{ const r={}, F={updateAvatar,updatePlayer,setFocus,updateAI,updateNPCs,updateMission,updatePolice,updateStreet,updateGTA,updateTransit,updateVehFX,updateEggs,updateClub,updateChars,updateInteract,updateBubbles,updatePeds,updateCoins,updateRace,updateWorld,updateParticles,updateEnv,updateCamera,updateHUD,drawMinimap,renderFrame};
    for(const n in F){ try{ F[n](1/60); }catch(e){ r[n]=String(e&&e.message)+' @ '+String(e&&e.stack||'').split('\n')[1]; } } try{ sfx.update(); }catch(e){ r.sfx=e.message; } return r; }};

const tick=()=>new Promise(r=>setTimeout(r,0));
const _t0=performance.now(); let _tl=_t0, _si=0; window.__prof=[];
const step=async t=>{ const n=performance.now(); window.__prof.push([t,Math.round(n-_tl)]); _tl=n; $('loadTxt').textContent=t; $('loadBar').style.width=Math.min(100,(++_si)/10*100)+'%'; await tick(); };
try{
  // last start never finished? offer the way back before trying again
  const prev=lsGet(EKO_BOOT_KEY);
  if(prev&&Date.now()-prev<15*60*1000){ const choice=await new Promise(res=>{ const el=$('loadTxt'); el.innerHTML=''; el.textContent='Eko City didn’t finish loading last time. '; el.appendChild(document.createElement('br'));
      el.appendChild(ekoButton('Try again',()=>res('again'),'#ff4fa3')); el.appendChild(ekoButton('Return to Port Lumen',()=>res('back'),'#0f6b4f')); el.appendChild(ekoButton('Lite mode',()=>res('lite'),'#5b6b8a')); });
    if(choice==='back'){ backToPL(); return; } if(choice==='lite'&&!LITE){ try{ localStorage.removeItem(EKO_BOOT_KEY); }catch(e){} location.href=location.pathname+'?lite=1'; return; } }
  lsSet(EKO_BOOT_KEY,Date.now());
  // Eko City's static scenery is mostly flat roads and ground: merge it in bigger cells than Port Lumen's 220 m, for fewer draw calls
  SB.chunk=600;
  await step('Shaping the lagoon…'); ekoGround(); ekoWater();
  await step('Laying the roads…'); ekoPlanRoads(); ekoRoads();
  await step('Building the bridges…'); ekoBridges();
  await step('Raising the landmarks…'); ekoLandmarks();
  await step('Planning the districts…'); ekoPlan(); lgFurniture(); lgBridgeSigns(); ekoHome(); ekoModels(); ekoAnimals(); ekoViewing(); ekoPitch(); ekoWorkshops();
  await step('Mapping the routes…'); ekoTransportStatic(); xmasEko();
  await step('Merging geometry…'); SB.build(scene); initBloom();
  await step('Waking up Eko…'); buildParticles(); if(fountainPts) fountainPts.visible=false; if(smokePts) smokePts.visible=false; buildMinimap(); ekoTransportInit(); buildZones();
  // progress: Port Lumen's save is read for the shared parts, then the newest shared profile, then Eko City's own save
  loadGame(); applyProfile(); const es=ekoLoad(); if(es&&es.play) ekoPlayRestore(es.play);
  av.p.set(state.outfit); updateCash();
  setVehicle(state.owned[state.car]?state.car:'coupe');
  const arriving=travelRecord(); const fresh=!es||(arriving&&arriving.to==='eko');
  let sx=EKO_SPAWN.x, sz=EKO_SPAWN.z, sh=EKO_SPAWN.h;
  if(!fresh&&safeSpot(es.x,es.z)){ sx=es.x; sz=es.z; sh=es.h||0; if(typeof es.tod==='number'&&isFinite(es.tod)) tod=es.tod; }
  else if(!fresh) console.warn('[eko] saved position is not safe, using the airport instead',es);
  if(!safeSpot(sx,sz)){ console.error('[eko] spawn point blocked, searching nearby'); for(let r=3;r<60&&!safeSpot(sx,sz);r+=3){ sx=EKO_SPAWN.x+r; } }
  placeCar(EKO_CARSPOT.x,EKO_CARSPOT.z,EKO_CARSPOT.h); syncCar(); $('coinTxt').style.display='none';
  ci=clamp(state._ci||0,0,2); CHARS[ci].p=av.p; exitCar(); av.x=sx; av.z=sz; av.h=sh; av.y=footY(sx,sz); snapAvatarCam();
  // the travel desk at the airport forecourt
  { const d=EKO_DESK, g=new T.Group(), lm=c=>new T.MeshLambertMaterial({color:c});
    const c=mkC(256,96), x=c.getContext('2d'); x.fillStyle='#0f6b4f'; x.fillRect(0,0,256,96); x.fillStyle='#f6d743'; x.fillRect(0,78,256,18); x.fillStyle='#fff'; x.textAlign='center';
    x.font='700 28px "Chakra Petch",sans-serif'; x.fillText('✈ PORT LUMEN',128,42); x.font='600 18px "Chakra Petch",sans-serif'; x.fillText('Departures · Travel desk',128,68);
    const tex=new T.CanvasTexture(c), sign=new T.Mesh(new T.PlaneGeometry(3.2,1.2),new T.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.35})); sign.position.set(0,2.9,0.62); g.add(sign);
    const counter=new T.Mesh(new T.BoxGeometry(3.2,1.05,1.1),lm('#e9e2d0')); counter.position.y=0.52; g.add(counter);
    const roof=new T.Mesh(new T.BoxGeometry(3.8,0.16,1.9),lm('#f6d743')); roof.position.set(0,3.55,0.2); g.add(roof);
    for(const s of [-1,1]){ const p=new T.Mesh(new T.BoxGeometry(0.14,3.5,0.14),lm('#2b2f36')); p.position.set(s*1.55,1.75,0.5); g.add(p); }
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); g.position.set(d.x,0,d.z); scene.add(g); blockerC(d.x,d.z,3.4,1.2,1.2);
    addInter({x:d.x,z:d.z+1.6,r:2.4,label:()=>'Travel to Port Lumen',act:()=>openDialog('Travel desk','Flights to Port Lumen leave whenever you’re ready. Your cash, cars, outfits and weapons come with you, and Eko City is saved first.',[{label:'Fly to Port Lumen',act:()=>travelTo('portlumen')},{label:'Not now',act:closeDialog}])}); }
  equip(curW); updateHealthHUD(); setFocus(); updateEnv(0); streamChunks(true); ESTREAM.frameMs=0; ESTREAM.mergeMs=0; updateCamera(1);
  renderPanel();
  if(arriving&&arriving.to==='eko') lsSet(TRAVEL_KEY,null);
  try{ localStorage.removeItem(EKO_BOOT_KEY); }catch(e){}
  $('loading').classList.add('hide'); setTimeout(()=>$('loading').remove(),600);
  showToast(fresh?'Welcome to Eko City. Early build: no people on the streets yet':'Welcome back to Eko City',fresh?5200:2400);
  requestAnimationFrame(t=>{ last=t; frame(t); });
}catch(err){ console.error(err); showLoadError(err&&err.message||String(err)); }
})();
</script>
</body>
</html>
