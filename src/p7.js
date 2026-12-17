// ================= OPEN WORLD LAYER =================
let onFoot=false, indoor=null, FX=SPAWN.x, FZ=SPAWN.z, FY=0, FH=SPAWN.h, dialogOpen=false, talkingPed=null, outdoorReturn=null;
const state={cash:250,owned:{coupe:true},outfit:{model:'m_casual_hoodie',shirt:'#2e86ab',pants:'#2c3e50',skin:'#e0ac69',hair:'#2b1b12',hat:'none',hatColor:'#c0392b'},upg:{engine:0,nitro:0},paint:{coupe:'#e2492f',sports:'#2f6fe0',pickup:'#3f6b3a',buggy:'#f0a81c'},coins:[],car:'coupe',jobs:0,club:false,clubBank:0};
const SAVE_KEY='portlumen-save-v1';
function saveGame(show){ try{ if(typeof CHARS!=='undefined'&&CHARS[0]&&CHARS[0].p) syncChars(); }catch(e){} try{ const _c=state._chars; delete state._chars; localStorage.setItem(SAVE_KEY,JSON.stringify(state)); if(_c!==undefined) state._chars=_c; if(show) showToast('Game saved'); }catch(e){ if(show) showToast('Saving isn’t available in this browser'); } }
function loadGame(){ try{ const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(!s) return;
  Object.assign(state.owned,s.owned||{}); Object.assign(state.outfit,s.outfit||{}); Object.assign(state.upg,s.upg||{}); Object.assign(state.paint,s.paint||{});
  if(typeof s.cash==='number') state.cash=s.cash; state.coins=Array.isArray(s.coins)?s.coins:[]; if(s.car&&state.owned[s.car]) state.car=s.car; state.jobs=s.jobs||0; state._chars=s.chars||null; if(s.eggs) state.eggs=s.eggs; if(s.gnomes) state.gnomes=s.gnomes; if(s.stunts) state.stunts=s.stunts; if(s.weapons) state.weapons=s.weapons; if(s.ammo) state.ammo=s.ammo; state._ci=s.ci||0; state.club=!!s.club; state.clubBank=s.clubBank||0; }catch(e){} }
let saveT=0; const saveSoon=()=>{ saveT=2; };
let CUR_FMT=null;   // Eko City sets this to show the same wallet in naira
const money=n=>CUR_FMT?CUR_FMT(n):'$'+Math.round(n).toLocaleString('en-US');
function updateCash(){ $('cashTxt').textContent=money(state.cash); }
function addCash(n,msg){ state.cash+=n; updateCash(); showToast((msg?msg+'   ':'')+'+'+money(n),1500); saveSoon(); }
function spend(n){ if(state.cash<n-1e-9){ showToast('Not enough cash',1400); sfx.beep(196); return false; } state.cash-=n; if(Math.abs(state.cash)<1e-9) state.cash=0; updateCash(); sfx.coin(); saveSoon(); return true; }
function effDef(type){ const b=VEH[type]; return Object.assign({},b,{max:b.max*(1+0.1*state.upg.engine),acc:b.acc*(1+0.15*state.upg.engine)}); }
function setFocus(){ if(onFoot){ FX=av.x; FZ=av.z; FY=av.y; FH=av.h; } else { FX=pos.x; FZ=pos.z; FY=y; FH=heading; } }
const wb=(x,z,w,d,h=99)=>addBlocker(x-w/2,z-d/2,x+w/2,z+d/2,h,'wall');

// ---------- people ----------
const PG={torso:new T.BoxGeometry(0.52,0.62,0.3),head:new T.BoxGeometry(0.3,0.32,0.3),hair:new T.BoxGeometry(0.32,0.1,0.32),
  leg:(()=>{const g=new T.BoxGeometry(0.2,0.8,0.22); g.translate(0,-0.4,0); return g;})(),arm:(()=>{const g=new T.BoxGeometry(0.14,0.62,0.16); g.translate(0,-0.3,0); return g;})(),
  cap:new T.BoxGeometry(0.34,0.13,0.34),brim:new T.BoxGeometry(0.34,0.04,0.2),beanie:new T.BoxGeometry(0.35,0.2,0.35)};
function makePersonOld(o){
  const g=new T.Group(), mat=c=>new T.MeshLambertMaterial({color:c});
  const m={shirt:mat(o.shirt),pants:mat(o.pants),skin:mat(o.skin),hair:mat(o.hair||'#2b1b12'),hat:mat(o.hatColor||'#c0392b')};
  const add=(geo,mt,x,yy,z,parent=g)=>{ const me=new T.Mesh(geo,mt); me.position.set(x,yy,z); me.castShadow=true; parent.add(me); return me; };
  add(PG.torso,m.shirt,0,1.2,0); add(PG.head,m.skin,0,1.68,0); const hair=add(PG.hair,m.hair,0,1.86,0);
  const mk=(x,yy)=>{ const p=new T.Group(); p.position.set(x,yy,0); g.add(p); return p; };
  const legL=mk(-0.13,0.9), legR=mk(0.13,0.9), armL=mk(-0.34,1.47), armR=mk(0.34,1.47);
  add(PG.leg,m.pants,0,0,0,legL); add(PG.leg,m.pants,0,0,0,legR); add(PG.arm,m.shirt,0,0,0,armL); add(PG.arm,m.shirt,0,0,0,armR);
  add(PG.arm,m.skin,0,-0.66,0,armL).scale.set(0.9,0.12,0.9); add(PG.arm,m.skin,0,-0.66,0,armR).scale.set(0.9,0.12,0.9);
  const cap=new T.Group(); add(PG.cap,m.hat,0,1.9,0,cap); add(PG.brim,m.hat,0,1.86,0.24,cap); g.add(cap);
  const beanie=add(PG.beanie,m.hat,0,1.92,0);
  const P={g,m,legL,legR,armL,armR,ph:0,
    set(s){ m.shirt.color.set(s.shirt); m.pants.color.set(s.pants); m.skin.color.set(s.skin); m.hair.color.set(s.hair||'#2b1b12'); m.hat.color.set(s.hatColor||'#c0392b'); cap.visible=s.hat==='cap'; beanie.visible=s.hat==='beanie'; hair.visible=s.hat!=='beanie'; },
    anim(spd,dt){ this.ph+=dt*(1+spd*2.1); const amp=Math.min(0.7,spd*0.13); const sw=Math.sin(this.ph)*amp; legL.rotation.x=sw; legR.rotation.x=-sw; armL.rotation.x=-sw*0.8; armR.rotation.x=sw*0.8; }};
  P.set(o); return P;
}
const NPCS=[];
function npc(o){ const p=makePerson(o); p.g.position.set(o.x,o.y||0,o.z); p.g.rotation.y=o.h||0; scene.add(p.g);
  const n={p,x:o.x,z:o.z,y:o.y||0,h:o.h||0,name:o.name,where:o.where||'out',stat:!!o.stat,bang:null};
  if(o.job){ const b=new T.Mesh(new T.OctahedronGeometry(0.3),new T.MeshBasicMaterial({color:'#ffd34d'})); b.position.y=2.45; p.g.add(b); n.bang=b; }
  NPCS.push(n); return n; }

// ---------- avatar ----------
const av={p:makePerson(state.outfit),x:0,z:0,y:0,h:0,vy:0,ground:true,st:1,spd:0,buff:0,jh:false,bump:0};
av.p.g.visible=false; scene.add(av.p.g);
function footY(x,z){ if(indoor) return indoor.fy||0; if(av.onPlat&&Math.abs(x-av.onPlat.cx)<14&&Math.abs(z-av.onPlat.cz)<14) return av.onPlat.Y; const i=Math.round(x/P), j=Math.round(z/P);
  if(Math.abs(i)<=N&&Math.abs(j)<=N&&SPECIAL[i+','+j]!=='stunt'&&Math.abs(x-i*P)<=BLK/2&&Math.abs(z-j*P)<=BLK/2) return SW; return groundH(x,z); }
const _wn=[];
function walkNear(x,z,r){ _wn.length=0; const i0=Math.floor((x-r)/CELL),i1=Math.floor((x+r)/CELL),j0=Math.floor((z-r)/CELL),j1=Math.floor((z+r)/CELL);
  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const a=wgrid.get(i*10007+j); if(a) for(const b of a) _wn.push(b); } return _wn; }
function insideWall(x,z,yy){ for(const b of walkNear(x,z,0.3)) if(yy<b.h&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1) return true; return false; }
function onPierXZ(x,z){ const dx=Math.abs(x-PIER_X); return (z>=SHORE-3&&z<PLAT_Z0&&dx<PIER_W/2-0.4)||(z>=PLAT_Z0&&z<PIER_END-0.4&&dx<PLAT_HW-0.4); }
function syncCar(){ player.g.position.set(pos.x,y,pos.z); player.g.rotation.set(0,heading,0,'YXZ'); }
function carNear(){ return !indoor&&Math.hypot(av.x-pos.x,av.z-pos.z)<3.8&&Math.abs(av.y-y)<1.6; }
function setControlLabels(){ document.body.classList.toggle('foot',onFoot); const L2={drift:onFoot?'Jump':'Drift',boost:onFoot?'Sprint':'Boost',down:'Brake',up:'Gas'}; for(const k in L2){ const b=document.querySelector(`.btn[data-k="${k}"]`); if(b) b.textContent=L2[k]; } }
function exitCar(){
  if(speedAbs>4){ showToast('Slow down first',1200); return; }
  doorTarget=1; setTimeout(()=>{ doorTarget=0; },450);
  onFoot=true; vel.set(0,0,0); speedAbs=0; boosting=false; skidding=false;
  const [ox,oz]=rot(heading,player.def.wid/2+0.8,0.4); av.x=pos.x+ox; av.z=pos.z+oz;
  if(insideWall(av.x,av.z,1)||Math.abs(av.x)>L-0.5){ const [ax,az]=rot(heading,-(player.def.wid/2+0.8),0.4); av.x=pos.x+ax; av.z=pos.z+az; }
  av.y=footY(av.x,av.z); av.h=heading; av.spd=0; av.p.g.visible=true; for(const k in keys) keys[k]=false;
  camYaw=av.h; camPos.set(av.x-Math.sin(av.h)*5,av.y+3,av.z-Math.cos(av.h)*5); setControlLabels();
}
function enterCar(){ onFoot=false; av.p.g.visible=false; for(const k in keys) keys[k]=false; setControlLabels(); }
let bumpMsg=0;
// world edge on foot (Eko City replaces this)
function footBounds(ox,oz){
    av.x=clamp(av.x,-L+0.5,L-0.5); if(av.z<-L+0.5) av.z=-L+0.5;
    if(av.z>SHORE-0.5&&!onPierXZ(av.x,av.z)){ av.x=ox; av.z=oz; if(av.z>SHORE-0.5&&!onPierXZ(av.x,av.z)) av.z=SHORE-0.5; }
}
function updateAvatar(dt){
  if(RIDE){ speedAbs=0; if(RIDE.kind!=='metro'){ av.p.g.visible=false; } else av.p.anim(0,dt); return; }
  if(av.auto){ autoMove(dt); return; }
  if(HPS.dead){ av.p.anim(0,dt); return; }
  let ix=(keys.right?1:0)-(keys.left?1:0)+IN.jx, iz=(keys.up?1:0)-(keys.down?1:0)+IN.jy; if(dialogOpen||av.dance>0) ix=iz=0;
  const mag=Math.min(1,Math.hypot(ix,iz)), cyf=Math.sin(camYaw), cyc=Math.cos(camYaw);
  const mdx=cyf*iz-cyc*ix, mdz=cyc*iz+cyf*ix, mm=Math.hypot(mdx,mdz);
  const run=keys.boost&&av.st>0.04&&mm>0.1; let tgt=0;
  if(mm>0.08){ av.h=angLerp(av.h,Math.atan2(mdx,mdz),1-Math.exp(-12*dt)); tgt=(run?8.5:4.4)*Math.min(1,mag*1.2); }
  av.spd=lerp(av.spd,tgt,Math.min(1,dt*9));
  if(run) av.st=Math.max(0,av.st-dt*(av.buff>0?0.07:0.17)); else av.st=Math.min(1,av.st+dt*0.12);
  if(av.buff>0) av.buff-=dt;
  const fx=Math.sin(av.h), fz=Math.cos(av.h), ox=av.x, oz=av.z;
  av.x+=fx*av.spd*dt; av.z+=fz*av.spd*dt;
  const r=0.38, list=walkNear(av.x,av.z,r+0.6);
  for(let i=0;i<list.length;i++){ const b=list[i]; if(av.y>b.h-0.3) continue; const hh=pushOut(av.x,av.z,r,b); if(hh){ av.x+=hh.x; av.z+=hh.z; } }
  if(!indoor){
    for(const off of [player.def.len*0.28,-player.def.len*0.28]){ const cx=pos.x+Math.sin(heading)*off, cz=pos.z+Math.cos(heading)*off, dx=av.x-cx, dz=av.z-cz, dd=Math.hypot(dx,dz), rr=r+player.def.wid*0.56;
      if(dd<rr&&dd>1e-4&&av.y<y+1.5){ av.x+=dx/dd*(rr-dd); av.z+=dz/dd*(rr-dd); } }
    for(const ai of AIS){ if(Math.abs(ai.vis.x-av.x)>8||Math.abs(ai.vis.z-av.z)>8) continue; const sx=Math.sin(ai.vh), sz=Math.cos(ai.vh);
      for(const ao of ai.circ){ const dx=av.x-(ai.vis.x+sx*ao), dz=av.z-(ai.vis.z+sz*ao), dd=Math.hypot(dx,dz), rr=r+ai.wid*0.56;
        if(dd<rr&&dd>1e-4&&av.y<1.6){ av.x+=dx/dd*(rr-dd+(ai.v>2?0.6:0)); av.z+=dz/dd*(rr-dd+(ai.v>2?0.6:0)); if(ai.v>2&&av.ground){ av.vy=5; av.ground=false; if(simTime-bumpMsg>3){ bumpMsg=simTime; showToast('Watch the traffic!',1200); sfx.honk(); } } } } }
    if(av.onPlat){ const st=av.onPlat, rx=av.x-st.cx, rz=av.z-st.cz, a=clamp(rx*st.tx+rz*st.tz,-12.5,12.5), b=clamp(rx*st.nx+rz*st.nz,-1.7,1.6); av.x=st.cx+st.tx*a+st.nx*b; av.z=st.cz+st.tz*a+st.nz*b; }
    footBounds(ox,oz);
  } else {
    const I=indoor; if(av.z>I.cz+I.D/2-0.5&&Math.abs(av.x-I.cx)<1.3&&!fading){ exitInterior(); }
  }
  const gy=footY(av.x,av.z);
  if(av.ground){
    if(!dialogOpen&&keys.drift&&!av.jh){ av.vy=5.6; av.ground=false; }
    else if(gy-av.y>0.65){ av.x=ox; av.z=oz; }
    else if(gy<av.y-0.5){ av.ground=false; av.vy=0; }
    else av.y=gy;
  }
  if(!av.ground){ av.vy-=18*dt; av.y+=av.vy*dt; if(av.y<=gy){ av.y=gy; av.vy=0; av.ground=true; } }
  av.jh=keys.drift;
  av.p.g.position.set(av.x,av.y,av.z); av.p.g.rotation.y=av.h; av.p.anim(Math.abs(av.spd),dt);
  speedAbs=Math.abs(av.spd);
}
// ---- camera spring arm: march from the pivot (head) toward the wanted camera spot, stop short of walls and camera-only obstacles ----
const _cfv=new T.Vector3(), _cbl=[];
// camera arm: fraction (0..1) of the way from the pivot to (x,y,z) the camera can go before it meets a wall.
// Thin things (poles, trees) are ignored so the camera does not snap in and out while you walk past them.
function camHit(qx,qy,qz){ for(const b of walkNear(qx,qz,0.3)) if(!b.noCam&&qy<b.h&&qx>b.x0&&qx<b.x1&&qz>b.z0&&qz<b.z1&&(b.x1-b.x0>0.7||b.z1-b.z0>0.7)) return true;
  for(const b of _cbl) if(qy>b.y0&&qy<b.y1&&qx>b.x0&&qx<b.x1&&qz>b.z0&&qz<b.z1) return true; return false; }
function armT(px,py,pz,x,y,z){ const dx=x-px, dy=y-py, dz=z-pz, L=Math.hypot(dx,dz); if(L<0.3) return 1;
  const ux=dx/L*0.35, uz=dz/L*0.35, n=Math.ceil(L/0.2); _cbl.length=0;
  for(const b of CAMBLK) if(b.x1>Math.min(px,x)-1&&b.x0<Math.max(px,x)+1&&b.z1>Math.min(pz,z)-1&&b.z0<Math.max(pz,z)+1) _cbl.push(b);
  const hitAt=f=>camHit(px+dx*f+ux,py+dy*f,pz+dz*f+uz);
  for(let i=1;i<=n;i++) if(hitAt(i/n)){ // refine between the last clear step and the hit, so the distance changes smoothly
    let lo=(i-1)/n, hi=i/n; for(let k=0;k<6;k++){ const m=(lo+hi)/2; if(hitAt(m)) hi=m; else lo=m; } return lo; }
  return 1; }
function armClip(px,py,pz,v){ const t=armT(px,py,pz,v.x,v.y,v.z); if(t<1) v.set(px+(v.x-px)*t,py+(v.y-py)*t,pz+(v.z-pz)*t); return t; }
// on foot: puts the wanted camera spot in _v2. When standing still with the view blocked, swings round to the nearest open angle.
// The camera then follows at a steady rate and is clipped afterwards (camAfter), so walking never changes how fast it follows.
function footArm(dt,py,des){ const px=av.x, pz=av.z; des(camYaw,_v2);
  if(simTime-IN.lastDrag>1.4&&av.spd<1.5&&!av.auto&&armT(px,py,pz,_v2.x,_v2.y,_v2.z)<0.55){ let best=null;
    for(let k=1;k<=9&&best===null;k++) for(const sg of [1,-1]){ const yw=camYaw+sg*k*0.35; des(yw,_cfv); if(armT(px,py,pz,_cfv.x,_cfv.y,_cfv.z)>0.92){ best=yw; break; } }
    if(best!==null) camYaw=angLerp(camYaw,best,1-Math.exp(-3*dt)); }
  return 8; }
function camAfter(py){ armClip(av.x,py,av.z,camPos); }
function snapAvatarCam(){ camYaw=av.h;  camPos.set(av.x-Math.sin(av.h)*4.8,av.y+3.2,av.z-Math.cos(av.h)*4.8); if(!indoor) armClip(av.x,av.y+1.5,av.z,camPos); camLook.set(av.x,av.y+1.5,av.z); }
function avatarCamera(dt){
  camera.fov=lerp(camera.fov,baseFov,Math.min(1,dt*4)); camera.updateProjectionMatrix();
  if(simTime-IN.lastDrag>1.4&&av.spd>1.5) camYaw=angLerp(camYaw,av.h,1-Math.exp(-1.1*dt));
  const cp=indoor?Math.max(camPitch,0.45):camPitch, back=(indoor?4.6:5.4)*IN.zoom*Math.cos(cp), up=1.5+(indoor?4.6:5.4)*IN.zoom*Math.sin(cp);
  let rate=8;
  if(indoor){ const I=indoor, des=(yw,o)=>{ o.set(av.x-Math.sin(yw)*back,av.y+up,av.z-Math.cos(yw)*back); o.x=clamp(o.x,I.cx-I.W/2+0.6,I.cx+I.W/2-0.6); o.z=clamp(o.z,I.cz-I.D/2+0.6,I.cz+I.D/2-0.6); if(I.ceil) o.y=Math.min(o.y,I.ceil); };
    // rooms with pillars (the metro) use the wall-aware arm; other rooms keep the simple clamp
    if(I.ceil) rate=footArm(dt,av.y+1.5,des); else des(camYaw,_v2); }
  else rate=footArm(dt,av.y+1.5,(yw,o)=>o.set(av.x-Math.sin(yw)*back,av.y+up,av.z-Math.cos(yw)*back));
  camPos.lerp(_v2,1-Math.exp(-rate*dt)); if(!indoor||indoor.ceil) camAfter(av.y+1.5); camLook.lerp(_v3.set(av.x,av.y+1.45,av.z),1-Math.exp(-12*dt));
  camera.position.copy(camPos); camera.lookAt(camLook); sky.position.copy(camera.position);
}

// ---------- fade / dialog ----------
let fading=false;
function fade(mid,msg){ if(fading) return; fading=true; const f=$('fade'); f.style.opacity='1';
  setTimeout(()=>{ try{ mid(); }catch(e){ console.error(e); } setTimeout(()=>{ f.style.opacity='0'; fading=false; if(msg) showToast(msg,1800); },220); },380); }
function openDialog(name,text,opts){
  $('dlgName').textContent=name; $('dlgText').textContent=text; const box=$('dlgOpts'); box.innerHTML='';
  for(const o of opts){
    if(o.heading){ const h=document.createElement('div'); h.className='dh'; h.textContent=o.heading; box.appendChild(h); continue; }
    const b=document.createElement('button');
    if(o.swatch){ b.className='sw'; b.style.background=o.swatch; b.setAttribute('aria-label',o.label); }
    else { const s=document.createElement('span'); s.textContent=o.label; b.appendChild(s); if(o.price!=null){ const p=document.createElement('span'); p.className='pr'; p.textContent=o.price?money(o.price):'Free'; b.appendChild(p); } }
    if(o.disabled) b.disabled=true;
    b.addEventListener('click',()=>{ sfx.init(); o.act(); }); box.appendChild(b);
  }
  $('dlg').classList.add('open'); document.body.classList.add('dlg-open'); dialogOpen=true;
  for(const k in keys) keys[k]=false; document.querySelectorAll('.btn.on').forEach(b=>b.classList.remove('on'));
}
function closeDialog(){ $('dlg').classList.remove('open'); document.body.classList.remove('dlg-open'); dialogOpen=false; if(talkingPed){ talkingPed.talk=false; talkingPed=null; } }

// ---------- waypoint & missions ----------
let wp=null, mission=null, stuntGoal=0;
const wpBeam=new T.Mesh(new T.CylinderGeometry(1.4,1.4,160,12,1,true),new T.MeshBasicMaterial({color:'#38e8ff',transparent:true,opacity:0.3,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
const wpArrow=new T.Mesh(arrow.geometry,new T.MeshBasicMaterial({color:'#38e8ff'}));
wpBeam.visible=wpArrow.visible=false; scene.add(wpBeam,wpArrow);
function setWaypoint(x,z,label,quiet){ wp={x,z,label}; wpBeam.position.set(x,80,z); wpBeam.visible=true; if(!quiet) showToast('Marked on your map: '+label,2000); }
function clearWaypoint(){ wp=null; wpBeam.visible=wpArrow.visible=false; }
const JOB_SPOTS=[];
function buildJobSpots(){ for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++) for(const [fx,fz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=i*P+fx*(BLK/2+2.2), z=j*P+fz*(BLK/2+2.2); if(Math.abs(x)<L-3&&Math.abs(z)<L-3) JOB_SPOTS.push({x,z}); } }
function busy(){ if(race.active||race.count>0){ showToast('Finish the race first',1600); return true; } if(mission){ showToast('You’re already on a job',1600); return true; } return false; }
function startJob(title,x,z,reward,time){ mission={title,x,z,reward,time,label:placeName(x,z)}; setWaypoint(x,z,mission.label,true); $('race').style.display='block'; showToast(`${title}: get to ${mission.label}`,2400); closeDialog(); }
function startCourier(){ if(busy()) return; const opts=JOB_SPOTS.filter(s=>{ const d=Math.hypot(s.x-FX,s.z-FZ); return d>150&&d<420; }); const s=pick(opts.length?opts:JOB_SPOTS), d=Math.hypot(s.x-FX,s.z-FZ);
  startJob('Courier',s.x,s.z,Math.round((d*0.9+90)/10)*10,Math.round(clamp(d/12+35,50,130))); }
const CARGO=[[-2.5*P,-3*P],[2.5*P,-2*P],[-2.5*P,1*P],[-0.5*P,3.5*P],[0.5*P,-3.5*P],[-3.5*P,0]];
function startCargo(){ if(busy()) return; const s=pick(CARGO), d=Math.hypot(s[0]-FX,s[1]-FZ); startJob('Cargo run',s[0],s[1],Math.round((d*1.3+200)/10)*10,Math.round(clamp(d/11+45,70,170))); }
function updateMission(dt){
  if(mission){ mission.time-=dt;
    $('raceTime').textContent=fmtTime(Math.max(0,mission.time)); $('raceCp').textContent=`${mission.title} to ${mission.label}, pays ${money(mission.reward)}`;
    if(Math.hypot(mission.x-FX,mission.z-FZ)<7&&!indoor){ const r=mission.reward; mission=null; clearWaypoint(); $('race').style.display='none'; state.jobs++; sfx.cp(); addCash(r,'Job done'); }
    else if(mission.time<=0){ mission=null; clearWaypoint(); $('race').style.display='none'; showToast('Too slow. The job was cancelled.',2400); sfx.beep(196); }
  } else if(wp&&Math.hypot(wp.x-FX,wp.z-FZ)<8&&!indoor){ showToast('You’ve arrived: '+wp.label,1600); clearWaypoint(); }
  const t=mission||wp;
  wpArrow.visible=!!t&&!ring.visible&&!indoor;
  if(wpArrow.visible){ const sc=onFoot?0.45:1; wpArrow.scale.set(sc,sc,sc); wpArrow.position.set(FX,FY+(onFoot?2.55:3.4),FZ); wpArrow.rotation.y=Math.atan2(t.x-FX,t.z-FZ); }
  wpBeam.visible=!!t&&!indoor;
}
function onLanded(t){ if(typeof stuntCheck==='function') stuntCheck(t); if(t>0.9) addCash(Math.round(t*25),'Air time');
  if(stuntGoal&&t>=stuntGoal){ const r=stuntGoal>=2?500:250; stuntGoal=0; sfx.cp(); addCash(r,'Stunt challenge'); } }

// ---------- interactables ----------
const INTER=[]; let curInter=null;
// keeps the object itself, so code that moves an interaction (the hawker, a workshop job) moves the live one
const addInter=o=>{ if(o.where===undefined) o.where='out'; if(o.mode===undefined) o.mode='foot'; if(o.r===undefined) o.r=2; INTER.push(o); };
const CAR_INTER={label:()=>'Get in car',act:()=>startEnter()}, EXIT_INTER={label:()=>'Get out',act:()=>exitCar()};
function nearestPed(){ let best=null,bd=2.3; for(const p of PEDS){ if(p.x==null) continue; const d=Math.hypot(p.x-av.x,p.z-av.z); if(d<bd&&Math.abs(av.y-SW)<1){ bd=d; best=p; } } return best; }
function updateInteract(){
  let best=null, bd=1e9;
  if(RIDE&&RIDE.kind!=='metro'&&!dialogOpen){ best=RIDE_INTER; }
  else if(!dialogOpen&&!fading&&!av.auto&&!HPS.dead){
    const where=indoor?indoor.id:'out';
    for(const it of INTER){ if(it.where!==where) continue; if((it.mode==='car')===onFoot) continue; if(it.cond&&!it.cond()) continue;
      const d=Math.hypot(FX-it.x,FZ-it.z); if(d<it.r&&d<bd){ bd=d; best=it; } }
    if(onFoot&&carry) best=THROW_INTER;
    if(!best&&onFoot&&!indoor){ if(carNear()) best=CAR_INTER; else { const J=nearAI(), pr=nearProp(); if(J) best={label:()=>J.kind==='ai'?'Steal car':'Get in',act:()=>startJack(J)}; else if(pr) best={label:()=>'Pick up '+pr.name,act:()=>pickProp(pr)}; else { const p=nearestPed(); if(p&&!p.dead&&!p.free) best={label:()=>'Talk',act:()=>talkPed(p)}; } } }
    if(!best&&!onFoot&&speedAbs<3) best=EXIT_INTER;
    if(RIDE&&RIDE.kind!=='metro') best=RIDE_INTER;
  }
  curInter=best;
  const btn=$('actBtn');
  if(best){ const t=best.label(); if(btn.dataset.t!==t){ btn.dataset.t=t; btn.innerHTML=(coarse?'':'<kbd>E</kbd> ')+t.replace(/[<>&]/g,''); } btn.style.display='flex'; }
  else btn.style.display='none';
}
$('actBtn').addEventListener('click',()=>{ sfx.init(); if(curInter) curInter.act(); });
function interact(){ if(dialogOpen) return; if(curInter) curInter.act(); }

// ---------- conversations ----------
const PED_NAMES=['Ana','Bo','Cyrus','Dee','Eli','Fern','Gus','Hana','Ike','Juno','Kai','Lena','Milo','Nia','Otto','Pia','Quinn','Rosa','Sid','Tess','Uma','Vic','Wes','Yara','Zed'];
const PED_LINES=['Lovely day for a drive, isn’t it?','The Ferris wheel lights up at night. You should see it.','Someone jumped clean over a container at the stunt yard yesterday.','Café Orbit does the best coffee in Port Lumen.','Watch out for the buses. They don’t stop for anyone.','The clock tower in Old Town is never wrong.','I’m saving up for a buggy from Lumen Motors.','Try the tacos on the pier.','Rain makes the whole of downtown glow.','Have you ridden the monorail? Me neither.','Threads in Old Town has the best hats.','I lost a coin somewhere on the beach.'];
const SHOP_LIST=()=>Object.keys(SHOP_DOORS).filter(k=>k!=='home').map(k=>({x:SHOP_DOORS[k].x,z:SHOP_DOORS[k].z,name:SHOP_INFO[k].name}));
function talkPed(p){
  p.talk=true; talkingPed=p; const nm=p.name||(p.name=pick(PED_NAMES));
  openDialog(nm,pick(PED_LINES),[
    {label:'Any work around?',act:()=>{ const dot=NPCS.find(n=>n.name==='Dot'); setWaypoint(dot.x,dot.z,'Dot at Lumen Plaza',true); openDialog(nm,'Dot at Lumen Plaza hands out courier jobs, and Rex at the docks pays well for cargo runs. I’ve marked Dot on your map.',[{label:'Thanks',act:closeDialog}]); }},
    {label:'Where can I shop?',act:()=>{ const s=SHOP_LIST().sort((a,b)=>Math.hypot(a.x-FX,a.z-FZ)-Math.hypot(b.x-FX,b.z-FZ))[0]; setWaypoint(s.x,s.z,s.name,true); openDialog(nm,`${s.name} isn’t far. I’ve put it on your map.`,[{label:'Thanks',act:closeDialog}]); }},
    ...(weaponOut()?[{label:'Rob them',act:()=>{ closeDialog(); const amt=RI(10,70); addCash(amt,'Mugging'); say(pedSpeaker(p),'Take it! Just don’t hurt me!'); startFree(p); p.flee=9; if(Math.random()<0.6) addHeat(1,'Mugging reported'); }}]:[]),
    {label:'Insult them',act:()=>{ closeDialog(); say(avSpeaker,pick(INSULTS),2.4); av.p.gesture('Interact',1.3); setTimeout(()=>reactPed(p),800); }},
    {label:'See you',act:closeDialog}]);
}
function talkDot(){ openDialog('Dot','Need quick cash? I’ve got packages that need delivering across town, fast. Any vehicle will do.',[{label:'Take a courier job',act:startCourier},{label:'Not now',act:closeDialog}]); }
function talkRex(){ openDialog('Rex','Cargo run. Get this crate across the city before the buyer gives up. Pays better than Dot’s jobs.',[{label:'Take the cargo run',act:startCargo},{label:'Not now',act:closeDialog}]); }
function talkSal(){ openDialog('Sal',stuntGoal?`You’re on my challenge: land a jump with ${stuntGoal.toFixed(1)} seconds of air time.`:'Think you’ve got guts? Land a big jump off one of my ramps and I’ll pay up.',stuntGoal?[{label:'On it',act:closeDialog}]:[
  {label:'1.5 s of air time',price:0,act:()=>{ stuntGoal=1.5; closeDialog(); showToast('Challenge: 1.5 s of air time pays $250',2400); }},
  {label:'2.0 s of air time',price:0,act:()=>{ stuntGoal=2.0; closeDialog(); showToast('Challenge: 2.0 s of air time pays $500',2400); }},
  {label:'Maybe later',act:closeDialog}]); }

// ---------- shop menus ----------
function food(name,items){ openDialog(name,'What’ll it be?',[...items.map(([n,p,fx])=>({label:n,price:p,act:()=>{ if(spend(p)){ fx(); } }})),{label:'Nothing, thanks',act:closeDialog}]); }
const COFFEE=()=>{ av.buff=120; showToast('Coffee: you can run for longer',1800); }, SNACK=()=>{ av.st=1; showToast('Full stamina',1400); }, COLA=()=>{ av.st=Math.min(1,av.st+0.5); boost=1; showToast('Boost refilled',1400); };
function cafeMenu(){ food('Barista',[['Coffee',5,COFFEE],['Sandwich',8,SNACK],['Orbit Cola',3,COLA]]); }
const SHIRTS=['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#ecf0f1','#1abc9c','#212121','#ff8fab','#e67e22'];
const PANTS_C=['#2c3e50','#3b3b98','#7f8c8d','#5d4037','#212121','#c8b89a','#1e5631'];
const HAT_C=['#c0392b','#212121','#f1c40f','#2e86ab','#ecf0f1','#8e44ad'];
function wardrobeOld(){
  const o=[{heading:'Shirt, $30'}], so=state.outfit, re=()=>av.p.set(so);
  SHIRTS.forEach(c=>o.push({swatch:c,label:'Shirt colour',act:()=>{ if(so.shirt!==c&&spend(30)){ so.shirt=c; re(); } }}));
  o.push({heading:'Trousers, $25'}); PANTS_C.forEach(c=>o.push({swatch:c,label:'Trouser colour',act:()=>{ if(so.pants!==c&&spend(25)){ so.pants=c; re(); } }}));
  o.push({heading:'Hat'}); [['none','No hat',0],['cap','Cap',20],['beanie','Beanie',20]].forEach(([v,l,pr])=>o.push({label:l,price:pr,act:()=>{ if(so.hat!==v&&(pr===0||spend(pr))){ so.hat=v; re(); } }}));
  o.push({heading:'Hat colour, $10'}); HAT_C.forEach(c=>o.push({swatch:c,label:'Hat colour',act:()=>{ if(so.hatColor!==c&&spend(10)){ so.hatColor=c; re(); } }}));
  o.push({label:'Done',act:closeDialog});
  openDialog('Threads','Pick anything you like. It shows up on you right away.',o);
}
const PRICES={sports:2500,pickup:1200,buggy:900}, DESC={sports:'The fastest thing in town.',pickup:'Tough, roomy and good on sand.',buggy:'Built for the beach and big jumps.'};
function placeCar(x,z,h){ pos.set(x,0,z); heading=h; vel.set(0,0,0); y=0; vy=0; grounded=true; syncCar(); }
function dealerCar(t){ const v=VEH[t], kmh=Math.round(v.max*3.6*(1+0.1*state.upg.engine));
  const deliver=()=>{ setVehicle(t); placeCar(0.5*P+3.1,2*P,Math.PI); syncCar(); };
  if(state.owned[t]) openDialog('Lumen Motors',`You own the ${v.name}. Top speed ${kmh} km/h.`,[{label:'Make it my ride',act:()=>{ deliver(); closeDialog(); showToast(`Your ${v.name} is parked outside`,2200); }},{label:'Close',act:closeDialog}]);
  else openDialog('Lumen Motors',`The ${v.name}. Top speed ${kmh} km/h. ${DESC[t]}`,[{label:'Buy it',price:PRICES[t],act:()=>{ if(spend(PRICES[t])){ state.owned[t]=true; deliver(); saveGame(); closeDialog(); showToast(`You bought the ${v.name}. It’s parked outside.`,2600); } }},{label:'Not now',act:closeDialog}]);
}
const PAINTS=['#e2492f','#2f6fe0','#3f6b3a','#f0a81c','#f4f4f4','#1b1d20','#8e44ad','#16a085','#ff8fab','#c0c4ca'];
function garageMenu(){ const t=player.type, eL=state.upg.engine, nL=state.upg.nitro, EP=[400,800,1200], NP=[300,600,900];
  const o=[{heading:`Paint your ${VEH[t].name}, $150`}];
  [...PAINTS,...(state.paint.gold?['#d4af37']:[])].forEach(c=>o.push({swatch:c,label:'Paint',act:()=>{ if(state.paint[t]!==c&&spend(150)){ state.paint[t]=c; setVehicle(t); } }}));
  o.push({label:'Repair the car',price:100,disabled:carHP>=100,act:()=>{ if(spend(100)){ carHP=100; player.wrecked=false; garageMenu(); showToast('Good as new',1200); } }});
  o.push({heading:'Performance, for every car you own'});
  o.push(eL<3?{label:`Engine, level ${eL+1}`,price:EP[eL],act:()=>{ if(spend(EP[eL])){ state.upg.engine++; setVehicle(t); garageMenu(); showToast('Engine upgraded',1400); } }}:{label:'Engine fully upgraded',disabled:true,act:()=>{}});
  o.push(nL<3?{label:`Nitro, level ${nL+1}`,price:NP[nL],act:()=>{ if(spend(NP[nL])){ state.upg.nitro++; garageMenu(); showToast('Nitro upgraded',1400); } }}:{label:'Nitro fully upgraded',disabled:true,act:()=>{}});
  if(wanted) o.unshift({label:'Respray and lose the cops',price:100,act:()=>{ if(spend(100)){ setWanted(0); closeDialog(); showToast('Fresh paint. The cops lost you.',2200); } }});
  o.push({label:'Done',act:closeDialog});
  openDialog('Turbo Mods',`Engine level ${eL} of 3. Nitro level ${nL} of 3.`,o); }
function arcadeMenu(){ openDialog('Pixel Arcade','Neon Reflex: stop the light inside the green zone. Five tries, $12 for every hit.',[{label:'Play',price:10,act:()=>{ if(spend(10)) reflexGame(); }},{label:'Maybe later',act:closeDialog}]); }
function reflexGame(){
  let round=0,hits=0,x=0,dir=1,speed=0.9,zone=[0.4,0.55],running=true;
  $('dlgName').textContent='Neon Reflex'; $('dlgText').textContent='Round 1 of 5';
  const box=$('dlgOpts'); box.innerHTML='<div class="reflex"><i></i><b></b></div>';
  const stop=document.createElement('button'); stop.className='big'; stop.textContent='Stop'; box.appendChild(stop);
  const zEl=box.querySelector('.reflex i'), nd=box.querySelector('.reflex b');
  const newZone=()=>{ const w=Math.max(0.08,0.18-round*0.025), s=0.05+Math.random()*(0.9-w); zone=[s,s+w]; zEl.style.left=(s*100)+'%'; zEl.style.width=(w*100)+'%'; };
  newZone(); let lt=performance.now();
  const loop=t=>{ if(!running||!dialogOpen) return; const dt=clamp((t-lt)/1000,0,0.05); lt=t; x+=dir*speed*dt; if(x>1){x=1;dir=-1;} if(x<0){x=0;dir=1;} nd.style.left=(x*100)+'%'; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  stop.addEventListener('click',()=>{ if(!running) return; const hit=x>=zone[0]&&x<=zone[1]; if(hit){ hits++; sfx.coin(); } else sfx.beep(196); round++; speed+=0.3;
    if(round>=5){ running=false; const win=hits*12; if(win) addCash(win,'Arcade');
      openDialog('Neon Reflex',`You hit ${hits} of 5.`+(win?` That’s ${money(win)}.`:' Better luck next time.'),[{label:'Play again',price:10,act:()=>{ if(spend(10)) reflexGame(); }},{label:'Done',act:closeDialog}]); }
    else { $('dlgText').textContent=(hit?'Hit! ':'Missed. ')+`Round ${round+1} of 5`; newZone(); } });
}
function sleepTo(t,msg){ closeDialog(); fade(()=>{ todMode='auto'; tod=t; av.st=1; saveGame(); },msg); }
function bedMenu(){ openDialog('Your House','Get some rest? Sleeping also saves your game.',[{label:'Sleep until morning',act:()=>sleepTo(0.3,'Good morning')},{label:'Sleep until sunset',act:()=>sleepTo(0.72,'Evening already')},{label:'Sleep until midnight',act:()=>sleepTo(0.98,'It’s the middle of the night')},{label:'Not tired',act:closeDialog}]); }
function callCar(){ if(!onFoot){ showToast('You’re already in your car',1400); return; } if(indoor){ showToast('Head outside first',1400); return; }
  let bx=1e9,bz=1e9,lx=0,lz=0; for(const c of LINES){ if(Math.abs(av.x-c)<bx){bx=Math.abs(av.x-c);lx=c;} if(Math.abs(av.z-c)<bz){bz=Math.abs(av.z-c);lz=c;} }
  if(av.z>L) placeCar(clamp(av.x,-L+6,L-6),LINES[NL-1]+3.1,-HP); else if(bx<bz) placeCar(lx+3.1,clamp(av.z,-L+6,L-6),Math.PI); else placeCar(clamp(av.x,-L+6,L-6),lz-3.1,HP);
  closePanel(); showToast('Your car is parked nearby',1800); }

// ---------- shops in the city ----------
const SHOP_INFO={cafe:{name:'Café Orbit',col:'#2a6f97',ic:'C'},clothes:{name:'Threads',col:'#e86a92',ic:'T'},dealer:{name:'Lumen Motors',col:'#2e7d32',ic:'$'},garage:{name:'Turbo Mods',col:'#e67e22',ic:'G'},home:{name:'Your House',col:'#5b6cff',ic:'H'},arcade:{name:'Pixel Arcade',col:'#9b59b6',ic:'A'}};
signMat('Threads','#e86a92','#ffffff'); signMat('Lumen Motors','#1b5e20','#ffffff'); signMat('Turbo Mods','#1f1f1f','#ff9a3c'); signMat('Menu','#2b2b2b','#ffe7b0');
const SHOP_DOORS={};
function shopFront(cx,cz,fx,fz,W,D,H,mat,color,signKey,accent,glass){
  const e=BLK/2-4.5, Fx=cx+fx*e, Fz=cz+fz*e, bx=Fx-fx*D/2, bz=Fz-fz*D/2, w=fx?D:W, d=fx?W:D, ry=Math.atan2(fx,fz), t=(mat==='old'||mat==='house')?8:16;
  fbox(mat,bx,SW,bz,w,H,d,t,t,color,0,0);
  box('lam','#3b4450',bx,SW+H,bz,w+0.4,0.6,d+0.4);
  for(const s of [-1,1]){ const [ox,oz]=rot(ry,s*(W/4+0.7),0); put('glow','box',glass||'#cfe8ff',Fx+ox+fx*0.07,SW+1.75,Fz+oz+fz*0.07,Math.max(1,W/2-2.6),2.5,0.08,ry); }
  put('lam','box','#2a2f36',Fx+fx*0.07,SW+1.45,Fz+fz*0.07,2.1,2.9,0.1,ry);
  put('glow','box','#ffe7b0',Fx+fx*0.13,SW+1.3,Fz+fz*0.13,1.6,2.5,0.04,ry);
  if(signKey) put(signKey,'plane',null,Fx+fx*0.2,SW+4.25,Fz+fz*0.2,Math.min(W*0.75,10),1.5,1,ry);
  if(accent) put('lam','box',accent,Fx+fx*0.95,SW+2.95,Fz+fz*0.95,Math.min(W*0.9,12),0.08,1.9,ry,0.3);
  return {x:Fx+fx*1.8,z:Fz+fz*1.8,fx,fz,ry,bx,bz};
}
const SHOP_BUILD={
  cafe(cx,cz){ SHOP_DOORS.cafe=shopFront(cx,cz,1,0,14,10,7,'mid4',null,'s_Café Orbit','#2a6f97','#ffe9c4'); tower(cx-9,cz,18,30,R1(80,115)); tree(cx+12,cz-15,1); tree(cx+12,cz+15,1); bench(cx+17,cz-11,-HP); bench(cx+17,cz+11,-HP); },
  clothes(cx,cz){ SHOP_DOORS.clothes=shopFront(cx,cz,0,1,16,10,9,'old','#e8c0c8','s_Threads','#e86a92','#fff0f6');
    const front=BLK/2-3.4, depth=9; let t=-front; while(t<front-0.5){ let w=R1(6,9); if(front-t-w<4) w=front-t; oldHouse(cx+t+w/2,cz-(front-depth/2),w,depth,R1(7,12),0,-1); t+=w; }
    tree(cx-12,cz+2,1.1); tree(cx+12,cz+2,1); },
  dealer(cx,cz){ SHOP_DOORS.dealer=shopFront(cx,cz,-1,0,30,16,8,'glass2',null,'s_Lumen Motors','#2e7d32','#e3f2ff');
    box('lam','#8d9096',cx+11,SW,cz,16,0.04,36); for(const [z,t] of [[-12,'sports'],[0,'pickup'],[12,'buggy']]) staticCar(t,PCOL[t],cx+11,cz+z,-HP); },
  garage(cx,cz){ const D=shopFront(cx,cz,0,1,22,14,8,'mid5',null,'s_Turbo Mods','#e67e22','#ffd9a8'); SHOP_DOORS.garage={x:cx,z:cz+BLK/2+3.6,fx:0,fz:1,car:true};
    const zz=cz+BLK/2+3.6; for(const [a,b,w,d] of [[0,-2.6,8.4,0.3],[0,2.6,8.4,0.3],[-4.2,0,0.3,5.5],[4.2,0,0.3,5.5]]) box('lam','#e67e22',cx+a,0.012,zz+b,w,0.02,d);
    for(const s of [-1,1]) for(let k=0;k<3;k++) put('lam','cyl','#1b1d20',cx+s*9.5,SW+0.25+k*0.5,cz+BLK/2-2,1.2,0.48,1.2);
    staticCar('sports','#8e44ad',cx-6,cz,HP); midBuilding(cx,cz-12,30,12,R1(14,22),0,-1,'mid'+RI(0,7)); },
  home(cx,cz){ let D;
    if(typeof hasMdl==='function'&&hasMdl('house')){ // the player's house: a two-storey timber house from the user's farm pack, front door to the street
      const e=BLK/2-4.5, Fz=cz-e, [w,h,d]=mdlSize('house');   // draws no random numbers, like the box facade it replaces, so the town stays the same
      mdlPut(SB,'house',cx,SW,Fz+d/2,Math.PI); regWall(cx,SW,Fz+d/2,w-0.6,h,d-0.6,0);
      D=SHOP_DOORS.home={x:cx,z:Fz-1.8,fx:0,fz:-1,ry:Math.atan2(0,-1),bx:cx,bz:Fz+d/2};
      put('lam','box','#b9b2a4',cx,SW+0.02,Fz-1.2,3.2,0.06,2.4); }   // a paved step out to the pavement
    else { D=SHOP_DOORS.home=shopFront(cx,cz,0,-1,14,10,6.4,'house','#dfe9f2',null,null,'#fff3d6');
      put('lam','prism','#4b4f57',D.bx,SW+6.4,D.bz,10.8,2.6,14.4,HP); }
    box('lam','#86b05e',cx,SW,cz+6,36,0.1,22);
    box('lam','#f2f2f2',cx+6,SW+0.1,cz+9,7,0.3,4); box('phong','#4fb6e0',cx+6,SW+0.1,cz+9,6.4,0.32,3.4);
    box('lam','#ece8df',cx+12,SW,cz-11,5,3,6.5); tree(cx-12,cz+10,1.2); pine(cx-15,cz+2,1.3); tree(cx+14,cz+4,1); bench(cx-6,cz+12,0); },
  arcade(cx,cz){ SHOP_DOORS.arcade=shopFront(cx,cz,-1,0,18,12,7,'mid5',null,'s_Pixel Arcade','#9b59b6','#e7c6ff');
    for(const [c,yy] of [['#ff4fd8',SW+6.2],['#38e8ff',SW+5.6]]) put('glow','box',c,cx-BLK/2+4.4,yy,cz,0.1,0.18,17.5);
    midBuilding(cx+9,cz,16,30,R1(14,26),1,0,'mid'+RI(0,7)); },
};

// ---------- interiors ----------
const INTERIORS={}, SHOWCARS=[]; const IBASE={x:-900,z:-2300};
function room(id,name,k,W,D,floorC,wallC,floorMat='lam',pitD=0){
  const cx=IBASE.x+k*90, cz=IBASE.z;
  box(floorMat,floorC,cx,-0.1,cz+pitD/2,W,0.12,D-pitD);
  box('lam',wallC,cx,0,cz-D/2,W,5,0.4); box('lam',wallC,cx-W/2,0,cz,0.4,5,D); box('lam',wallC,cx+W/2,0,cz,0.4,5,D);
  const seg=(W-2.6)/2; for(const s of [-1,1]) box('lam',wallC,cx+s*(1.3+seg/2),0,cz+D/2,seg,5,0.4);
  box('lam',wallC,cx,3.2,cz+D/2,2.6,1.8,0.4); put('glow','box','#fffaf0',cx,1.6,cz+D/2+0.15,2.6,3.2,0.05);
  box('lam','#2b2f35',cx,4.6,cz-D/2+0.25,W,0.14,0.1);
  wb(cx,cz+D/2+0.45,2.8,0.4);
  const I={id,name,cx,cz,W,D,spawn:{x:cx,z:cz+D/2-3,h:Math.PI}};
  INTERIORS[id]=I;
  addInter({where:id,x:cx,z:cz+D/2-1.0,r:1.4,label:()=>'Leave',act:exitInterior});
  return I;
}
// Your House inside; Port Lumen (buildInteriors) and Eko City (ekoHome) both use it
function buildHomeInterior(){
  { const I=room('home','Your House',4,16,12,'#a8784e','#efe6d8'), {cx,cz,D,W}=I, bz=cz-D/2, fz=cz+D/2;
    const bx=cx-5;
    homeDress(cx,cz,W,D); I.ceil=4.55;   // the camera stays under the rafters and the ceiling
    addInter({where:'home',x:cx+2.8,z:fz-2.4,r:1.1,label:()=>'Go upstairs',act:()=>homeFloor('bedroom')});
    buildBedroom();
    box('lam','#6b4a33',bx,0,bz+2.4,3,0.5,4.2); box('lam','#f4f4f4',bx,0.5,bz+2.4,2.8,0.3,4); box('lam','#2f6a75',bx,0.55,bz+3.3,2.9,0.3,2.3); box('lam','#ffffff',bx,0.8,bz+0.9,2,0.25,0.7); wb(bx,bz+2.4,3,4.2);
    addInter({where:'home',x:bx+2.3,z:bz+2.6,r:1.8,label:()=>'Sleep',act:bedMenu});
    box('lam','#2f5f6b',cx+4,0,cz+2,3.6,0.6,1.2); box('lam','#2f5f6b',cx+4,0,cz+2.75,3.6,1.3,0.35); wb(cx+4,cz+2.2,3.6,1.5);
    box('lam','#2b2f35',cx+4,0,bz+0.5,3,0.7,0.6); box('lam','#111',cx+4,0.7,bz+0.45,2.8,1.6,0.1); homeTV(cx+4,1.5,bz+0.52); wb(cx+4,bz+0.5,3,0.6);
    box('lam','#e9e9ee',cx+4.9,0.7,bz+0.6,0.7,0.14,0.45); put('glow','box','#38e8ff',cx+4.9,0.78,bz+0.84,0.5,0.03,0.02);
    addInter({where:'home',x:cx+4,z:cz+0.6,r:1.5,label:()=>'Watch TV',act:watchTV});
    addInter({where:'home',x:cx+4,z:bz+1.7,r:1.2,label:()=>'Play console',act:consoleMenu});
    box('lam','#8b6a4a',cx+6.8,0,cz-1,1.4,0.9,2.4); box('lam','#2b2f35',cx+6.8,0.9,cz-1,0.9,0.05,0.6); put('glow','box','#cfe8ff',cx+6.55,1.15,cz-1,0.05,0.45,0.6); wb(cx+6.8,cz-1,1.4,2.4);
    addInter({where:'home',x:cx+5.4,z:cz-1,r:1.6,label:()=>'Save game',act:()=>saveGame(true)});
    box('lam','#ecf0f1',cx-7.2,0,cz+3.5,1.1,2.2,1.1); wb(cx-7.2,cz+3.5,1.1,1.1);
    box('lam','#e9dcc3',cx+2,0.02,cz+0.5,5,0.02,3.4); box('lam','#8e2f2a',cx+2,0.03,cz+0.5,4.4,0.02,2.8); box('lam','#e9dcc3',cx+2,0.04,cz+0.5,3.8,0.02,2.2); plant(cx-7.2,cz-1); }
}
// Upstairs: the bedroom the staircase leads to. Its own room (slot 9) in the same red-and-white timber style,
// reached with "Go upstairs" at the foot of the stairs; its door takes you back down. No random numbers are drawn.
function homeFloor(id){ const I=INTERIORS[id], H=INTERIORS.home; if(!I) return; closeDialog(); fade(()=>{ indoor=I;
  const p=id==='bedroom'?I.spawn:{x:H.cx+2.8,z:H.cz+H.D/2-2.6,h:Math.PI}; av.x=p.x; av.z=p.z; av.h=p.h; av.y=0; av.spd=0; av.vy=0; av.ground=true; setFocus(); snapAvatarCam(); $('place').textContent=I.name; }); }
function buildBedroom(){ const W=14, D=9, WH=4.6, cx=IBASE.x+9*90, cz=IBASE.z, bz=cz-D/2, fz=cz+D/2, x0=cx-W/2+0.2, x1=cx+W/2-0.2, z0=bz+0.2, z1=fz-0.2, dx=cx+4.5;
  const WHT=HD_WH, WOOD='#6b4630', DARK='#5b3423', TEAL='#2f6a75';
  box('lam','#a8784e',cx,-0.1,cz,W,0.12,D);
  box('lam','#efe6d8',cx,0,bz,W,WH,0.4); box('lam','#efe6d8',cx,0,fz,W,WH,0.4); box('lam','#efe6d8',cx-W/2,0,cz,0.4,WH,D); box('lam','#efe6d8',cx+W/2,0,cz,0.4,WH,D);
  hdWall(x0,z0,x1,z0,0,1,WH); hdWall(x0,z1,x1,z1,0,-1,WH); hdWall(x0,z0,x0,z1,1,0,WH); hdWall(x1,z0,x1,z1,-1,0,WH);
  // the door back down to the hall
  put('lam','box',DARK,dx,1.05,z1-0.06,1.0,2.1,0.06); for(const s of [-1,1]) put('lam','box',WHT,dx+s*0.56,1.1,z1-0.08,0.1,2.2,0.08); put('lam','box',WHT,dx,2.23,z1-0.08,1.22,0.12,0.08);
  put('lam','box','#c9a43a',dx-0.32,1.0,z1-0.12,0.12,0.05,0.05);
  addInter({where:'bedroom',x:dx,z:fz-1.0,r:1.3,label:()=>'Go downstairs',act:()=>homeFloor('home')});
  // windows: either side of the bed, one on each side wall
  for(const x of [cx-3.7,cx+3.7]) hdWin(x,1.95,z0+0.03,0,1.1,1.3);
  hdWin(x0+0.03,1.95,cz+1.2,HP,1.2,1.3); hdWin(x1-0.03,1.95,cz+1.8,-HP,1.2,1.3);
  // the double bed: wooden frame and headboard, white sheets and pillows, teal duvet
  box('lam',WOOD,cx,0,bz+1.45,2.4,0.45,2.5); box('lam',WOOD,cx,0,bz+0.3,2.5,1.35,0.12); box('lam','#f4f1ea',cx,0.45,bz+1.45,2.25,0.24,2.35);
  box('lam',TEAL,cx,0.62,bz+1.95,2.32,0.14,1.5); box('lam','#e8dcc4',cx,0.74,bz+1.35,2.32,0.04,0.25);
  for(const s of [-1,1]) box('lam','#ffffff',cx+s*0.55,0.69,bz+0.65,0.85,0.18,0.5);
  wb(cx,bz+1.45,2.5,2.6);
  addInter({where:'bedroom',x:cx,z:bz+3.3,r:1.6,label:()=>'Sleep',act:bedMenu});
  for(const s of [-1,1]){ const x=cx+s*1.7; box('lam',WOOD,x,0,bz+0.55,0.6,0.55,0.5); put('lam','cyl','#d8c9a8',x,0.7,bz+0.55,0.12,0.3,0.12); put('glow','cyl','#fff1cf',x,0.98,bz+0.55,0.34,0.26,0.34); wb(x,bz+0.55,0.6,0.5); }
  put('lam','box',DARK,cx,2.55,z0+0.06,1.3,0.8,0.04); put('glow','box','#e0b98a',cx,2.55,z0+0.09,1.1,0.62,0.01);   // a picture over the bed
  box('lam','#e9dcc3',cx,0.02,bz+3.4,3.6,0.02,1.8); box('lam','#8e2f2a',cx,0.03,bz+3.4,3.0,0.02,1.2);   // rug at the foot of the bed
  // wardrobe on the left wall
  box('lam','#7a5136',x0+0.42,0,cz+0.2,0.8,2.35,2.2); put('lam','box',WHT,x0+0.84,1.2,cz+0.2,0.03,2.2,0.05);
  for(const s of [-1,1]) put('lam','box','#c9a43a',x0+0.86,1.2,cz+0.2+s*0.15,0.04,0.2,0.04); wb(x0+0.42,cz+0.2,0.85,2.2);
  // dresser and mirror on the right wall
  box('lam','#7a5136',x1-0.38,0,cz-1.6,0.7,0.9,1.7); put('lam','box',WHT,x1-0.05,1.75,cz-1.6,0.04,1.2,0.95); put('glow','box','#cfe4f2',x1-0.08,1.75,cz-1.6,0.02,1.05,0.8);
  box('lam','#2f5f6b',x1-0.4,0.9,cz-1.9,0.2,0.16,0.2); box('lam','#c9a43a',x1-0.4,0.9,cz-1.25,0.14,0.22,0.14); wb(x1-0.38,cz-1.6,0.75,1.7);
  // a desk and chair in the front-left corner, where you can also save
  box('lam',WOOD,cx-4.6,0,z1-0.45,1.8,0.78,0.7); box('lam','#2b2f35',cx-4.6,0.78,z1-0.5,0.55,0.03,0.38); put('glow','box','#cfe8ff',cx-4.6,0.98,z1-0.68,0.5,0.32,0.02);
  box('lam','#2f5f6b',cx-4.6,0,z1-1.25,0.55,0.48,0.55); box('lam','#2f5f6b',cx-4.6,0.48,z1-1.0,0.55,0.55,0.08); wb(cx-4.6,z1-0.6,1.8,1.3);
  addInter({where:'bedroom',x:cx-4.6,z:z1-2.0,r:1.3,label:()=>'Save game',act:()=>saveGame(true)});
  plant(x1-0.6,z0+0.6);
  // rafters and teal ceiling boards, as downstairs
  for(let x=cx-W/2+1.2;x<cx+W/2;x+=2.3) put('lam','box',WHT,x,4.45,cz,0.18,0.22,D-0.4);
  put('lam','box','#24485a',cx,4.62,cz,W+0.4,0.06,D+0.4);
  put('lam','cyl','#2b2f35',cx,4.1,cz+0.5,0.05,0.7,0.05); put('glow','ico1','#fff1cf',cx,3.7,cz+0.5,0.45,0.36,0.45);
  INTERIORS.bedroom={id:'bedroom',name:'Your Bedroom',cx,cz,W,D,ceil:4.15,spawn:{x:dx,z:fz-1.8,h:Math.PI}};
}
// House walls inside: a red panel in a white timber frame (posts every ~2.6 m, sill rail, storey beam, top plate), H high
const HD_RED='#93352e', HD_WH='#ece6da';
function hdWall(ax,az,bx2,bz2,nx,nz,H){ const L=Math.hypot(bx2-ax,bz2-az), ux=(bx2-ax)/L, uz=(bz2-az)/L, mx=(ax+bx2)/2+nx*0.03, mz=(az+bz2)/2+nz*0.03, ry=Math.atan2(ux,uz)+HP;
  put('lam','box',HD_RED,mx,H/2,mz,L,H,0.04,ry);
  for(const [y,h] of [[1.0,0.12],[Math.min(2.7,H-0.6),0.26],[H-0.15,0.2]]) put('lam','box',HD_WH,mx+nx*0.04,y,mz+nz*0.04,L,h,0.06,ry);
  put('lam','box','#5b2a24',mx+nx*0.04,0.08,mz+nz*0.04,L,0.16,0.05,ry);   // skirting
  const n=Math.max(1,Math.round(L/2.6)); for(let i=0;i<=n;i++){ const t=i/n*L; put('lam','box',HD_WH,ax+ux*t+nx*0.07,H/2,az+uz*t+nz*0.07,0.2,H,0.06,ry); } }
// a white-framed window with sky glass, a cross of glazing bars and a sill, on a wall facing ry
function hdWin(x,y,z,ry,w,h){ const WH=HD_WH, [ox,oz]=rot(ry,0,0.05); put('lam','box',WH,x,y,z,w+0.24,h+0.24,0.06,ry); put('glow','box','#cfe4f2',x+ox,y,z+oz,w,h,0.02,ry);
  const [bx2,bz2]=rot(ry,0,0.07); put('lam','box',WH,x+bx2,y,z+bz2,0.07,h,0.03,ry); put('lam','box',WH,x+bx2,y,z+bz2,w,0.07,0.03,ry);
  const [sx,sz]=rot(ry,0,0.12); put('lam','box',WH,x+sx,y-h/2-0.1,z+sz,w+0.4,0.08,0.22,ry); }
// Your House inside, matched to the farm-pack house outside (house_04): red panel walls in a white timber frame,
// white-framed windows in two rows, a full-height hall with a staircase to the upstairs door, teal rafters like the roof.
// No random numbers are drawn here, so the town keeps its layout.
function homeDress(cx,cz,W,D){
  const bz=cz-D/2, fz=cz+D/2, x0=cx-W/2+0.2, x1=cx+W/2-0.2, z0=bz+0.2, z1=fz-0.2, RED='#93352e', WH='#ece6da', TEAL='#2c5866', T2='#24485a';
  const run=(ax,az,bx2,bz2,nx,nz)=>hdWall(ax,az,bx2,bz2,nx,nz,5);
  run(x0,z0,x1,z0,0,1); run(x0,z0,x0,z1,1,0); run(x1,z0,x1,z1,-1,0); run(x0,z1,cx-1.3,z1,0,-1); run(cx+1.3,z1,x1,z1,0,-1);   // the front wall runs either side of the doorway
  put('lam','box',RED,cx,4.1,z1-0.03,2.6,1.8,0.04); put('lam','box',WH,cx,4.85,z1-0.07,2.6,0.2,0.06);
  // the front door from inside: white frame and panelled door leaf over the exit glow
  for(const s of [-1,1]) put('lam','box',WH,cx+s*1.38,1.6,z1-0.05,0.16,3.2,0.1); put('lam','box',WH,cx,3.25,z1-0.05,2.9,0.18,0.1);
  // windows: white frame, sky glass, a cross of glazing bars, a sill
  const win=hdWin;
  for(const x of [cx-1.2,cx-5.8]) win(x,3.75,z0+0.03,0,1.2,1.3);           // back wall, upper row (the bed and TV sit below)
  win(cx-1.2,1.75,z0+0.03,0,1.2,1.3);
  for(const z of [cz+1.2,cz-3.6]){ win(x0+0.03,1.75,z,HP,1.2,1.3); win(x0+0.03,3.75,z,HP,1.2,1.3); }
  win(x1-0.03,1.75,cz-3.8,-HP,1.2,1.3); win(x1-0.03,3.75,cz-3.8,-HP,1.2,1.3);
  win(cx-4.6,1.75,z1-0.03,Math.PI,1.2,1.3); for(const x of [cx-4.6,cx+4.8]) win(x,3.75,z1-0.03,Math.PI,1.2,1.3);
  // staircase along the front wall, rising to a landing in the front-right corner, with the upstairs door above it
  const sz=fz-0.95, n=9, rise=0.3, run0=cx+1.9, step=0.62;
  for(let i=0;i<n;i++){ const x=run0+i*step; box('lam',i%2?'#8a5d3b':'#94653f',x,0,sz,step,(i+1)*rise,1.3); box('lam','#6e4a2f',x,(i+1)*rise-0.03,sz,step+0.02,0.04,1.34); }
  box('lam','#8a5d3b',x1-0.55,0,sz-0.15,1.1,n*rise,1.6);
  wb(run0+(n*step)/2-step/2,sz,n*step,1.3); wb(x1-0.55,sz-0.15,1.1,1.6);
  for(let i=0;i<=n;i+=3){ const x=run0+i*step; put('lam','box',WH,x,(i+1)*rise+0.45,sz-0.62,0.07,0.9,0.07); }   // banister posts
  { const len=n*step, a=Math.atan2(n*rise,len); put('lam','box',WH,run0+len/2-step/2,n*rise/2+0.95,sz-0.62,Math.hypot(len,n*rise),0.08,0.08,0,0,a); }
  put('lam','box','#5b3423',x1-0.05,n*rise+1.05,sz-0.2,0.06,2.1,1.0); for(const s of [-1,1]) put('lam','box',WH,x1-0.06,n*rise+1.05,sz-0.2+s*0.56,0.08,2.2,0.1); put('lam','box',WH,x1-0.06,n*rise+2.18,sz-0.2,0.08,0.12,1.22);
  put('lam','box','#c9a43a',x1-0.12,n*rise+1.0,sz-0.5,0.05,0.05,0.12);   // door handle
  // teal roof boards and white rafters overhead, high enough to keep the camera clear
  for(let x=cx-W/2+1;x<cx+W/2;x+=2.3) put('lam','box',WH,x,4.82,cz,0.18,0.22,D-0.4);
  put('lam','box',WH,cx,4.86,cz,W-0.4,0.18,0.22);
  put('lam','box',T2,cx,5.02,cz,W+0.4,0.06,D+0.4);   // teal boards, like the roof outside
  // a ceiling lamp, a family photo frame and a teal runner by the door
  put('lam','cyl','#2b2f35',cx-1.5,4.25,cz-0.5,0.05,1.1,0.05); put('glow','ico1','#fff1cf',cx-1.5,3.65,cz-0.5,0.5,0.4,0.5);
  put('lam','box','#5b3423',cx+1.3,1.95,z0+0.06,0.9,0.6,0.04); put('glow','box','#d9b98c',cx+1.3,1.95,z0+0.09,0.74,0.46,0.01);
  box('lam',TEAL,cx,0.02,fz-2.2,1.6,0.02,2.6);
}
function plant(x,z){ put('lam','cyl','#c76b3a',x,0.35,z,0.7,0.7,0.7); put('lam','ico1','#4f8a3a',x,1.25,z,1.3,1.4,1.3); wb(x,z,0.8,0.8); }
function buildInteriors(){
  { const I=room('cafe','Café Orbit',0,18,12,'#8a6a4a','#f1e4cf'), {cx,cz,D}=I, bz=cz-D/2;
    box('lam','#5a3d2b',cx,0,bz+2.4,9,1.1,1.2); box('lam','#e8e1d6',cx,1.1,bz+2.4,9.2,0.08,1.4); wb(cx,bz+2.4,9.2,1.4);
    box('phong','#b9bfc7',cx-2.6,1.18,bz+2.3,0.9,0.7,0.6); put('glow','box','#ffe7b0',cx+2.6,1.55,bz+2.4,2.4,0.7,0.9);
    box('lam','#3b2a20',cx,0,bz+0.55,12,2.4,0.5); for(let i=0;i<10;i++) box('lam',pick(AWN),cx-5+i*1.1,2.4,bz+0.55,0.5,0.6,0.4);
    put('s_Menu','plane',null,cx,3.6,bz+0.23,5,1.3,1,0);
    for(const [tx,tz] of [[-5.5,1],[5.5,1],[-5.5,4],[5.5,4]]){ put('lam','cyl24','#e8e1d6',cx+tx,0.76,cz+tz,1.5,0.08,1.5); put('lam','cyl','#3b3f45',cx+tx,0.38,cz+tz,0.15,0.76,0.15);
      for(const s of [-1,1]) box('lam','#7a5c3f',cx+tx+s*1.1,0,cz+tz,0.5,0.9,0.5); wb(cx+tx,cz+tz,2.8,1.4); }
    plant(cx-8.2,bz+0.9); plant(cx+8.2,bz+0.9);
    npc({name:'Barista',model:'w_formal',where:'cafe',x:cx,z:bz+1.4,h:0,shirt:'#2a6f97',pants:'#212121',skin:'#c68642',hair:'#111',hat:'cap',hatColor:'#2a6f97'});
    addInter({where:'cafe',x:cx,z:bz+3.9,r:2.2,label:()=>'Order',act:cafeMenu}); }
  { const I=room('clothes','Threads',1,18,14,'#d9d4cc','#f6f3ee'), {cx,cz,D,W}=I, bz=cz-D/2;
    for(const r of [-5.5,0,5.5]){ box('lam','#9aa0a6',cx+r,1.7,cz-0.5,3.4,0.06,0.06); for(const s of [-1,1]) box('lam','#9aa0a6',cx+r+s*1.7,0,cz-0.5,0.08,1.75,0.5);
      for(let i=0;i<6;i++) box('lam',SHIRTS[(i+Math.round(r))&7],cx+r-1.3+i*0.52,0.85,cz-0.5,0.12,0.8,0.6); wb(cx+r,cz-0.5,3.6,0.8); }
    for(const [x,o] of [[-7,{shirt:'#e74c3c',pants:'#212121',hat:'cap',hatColor:'#212121'}],[-4.5,{shirt:'#f1c40f',pants:'#3b3b98',hat:'beanie',hatColor:'#2e86ab'}]]){
      put('lam','cyl24','#ecf0f1',cx+x,0.15,bz+1.4,1.4,0.3,1.4); npc(Object.assign({name:'',where:'clothes',x:cx+x,y:0.3,z:bz+1.4,h:0,skin:'#dfe6e9',hair:'#dfe6e9',stat:true},o)); wb(cx+x,bz+1.4,1.4,1.4); }
    put('phong','box','#d6ecfa',cx+W/2-0.25,1.6,cz,0.05,2.8,2.4);
    box('lam','#e86a92',cx+5.5,0,bz+2.2,3.6,1.1,1); wb(cx+5.5,bz+2.2,3.6,1);
    npc({name:'Clerk',model:'w_suit',where:'clothes',x:cx+5.5,z:bz+1.2,h:0,shirt:'#212121',pants:'#212121',skin:'#f1c27d',hair:'#7a4a2a'});
    addInter({where:'clothes',x:cx+5.5,z:bz+3.5,r:2.2,label:()=>'Shop clothes',act:wardrobe});
    plant(cx+8,cz+5.5); plant(cx-8,cz+5.5); }
  { const I=room('dealer','Lumen Motors',2,30,22,'#e9edf1','#dfe6ee','phong'), {cx,cz,D}=I, bz=cz-D/2;
    put('s_Lumen Motors','plane',null,cx,3.6,bz+0.23,10,1.6,1,0);
    for(const [x,t] of [[-12.5,'sports'],[-7.5,'muscle'],[-2.5,'pickup'],[2.5,'buggy'],[7.5,'bike'],[12.5,'chopper']].filter(([,t])=>VEH[t])){
      put('lam','cyl24','#c9ced6',cx+x,0.15,cz-2,5.6,0.3,5.6); wb(cx+x,cz-2,5,5);
      const m=new T.Mesh(vparts(VEH[t],PCOL[t],true,true),M.phong); m.position.set(cx+x,0.3,cz-2); m.castShadow=true; scene.add(m); SHOWCARS.push(m);
      addInter({where:'dealer',x:cx+x,z:cz+2.2,r:1.9,label:()=>state.owned[t]?`${VEH[t].name} (owned)`:`${VEH[t].name}, ${money(PRICES[t])}`,act:()=>dealerCar(t)}); }
    box('lam','#ffffff',cx+11,0,cz+6,3,1,1.4); wb(cx+11,cz+6,3,1.4);
    npc({name:'Salesperson',model:'m_suit',where:'dealer',x:cx+11,z:cz+4.8,h:Math.PI,shirt:'#ecf0f1',pants:'#2c3e50',skin:'#8d5524',hair:'#111'});
    plant(cx-13.5,cz+9); plant(cx+13.5,cz+9); plant(cx-13.5,bz+1); plant(cx+13.5,bz+1); }
  { const I=room('arcade','Pixel Arcade',3,18,14,'#1d1b2e','#2a2640'), {cx,cz,D,W}=I, bz=cz-D/2;
    put('glow','box','#ff4fd8',cx,4.3,bz+0.25,W-1,0.12,0.06); put('glow','box','#38e8ff',cx-W/2+0.25,4.3,cz,0.06,0.12,D-1); put('glow','box','#ffd34d',cx+W/2-0.25,4.3,cz,0.06,0.12,D-1);
    for(let i=0;i<5;i++){ const x=cx-6+i*3, z=bz+1.2, sc=['#38e8ff','#ff4fd8','#7dff6a','#ffd34d','#ff6b3d'][i];
      box('lam','#16161f',x,0,z,1.3,2.3,1.0); put('glow','box',sc,x,1.55,z+0.51,1.0,0.75,0.03); put('glow','box','#ffffff',x,2.15,z+0.51,1.1,0.22,0.03); box('lam','#2b2b3a',x,0.95,z+0.7,1.2,0.12,0.5);
      addInter({where:'arcade',x,z:z+1.9,r:1.4,label:()=>'Play Neon Reflex',act:arcadeMenu}); }
    for(let k=0;k<6;k++) box('lam',pick(['#3a2f6b','#4a1f5e','#1f3a5e']),cx-6+k*2.4,0.02,cz+1.5,1.8,0.01,1.8);
    npc({name:'Attendant',model:'w_scifi',where:'arcade',x:cx+6.5,z:cz+3.5,h:-HP,shirt:'#9b59b6',pants:'#212121',skin:'#f1c27d',hair:'#d8b26e'}); }
  buildHomeInterior();
}
function buildNPCs(){
  const dot=npc({name:'Dot',model:'w_casual',x:BLK/2-1.6,y:SW,z:5,h:HP,shirt:'#f1c40f',pants:'#2c3e50',skin:'#8d5524',hair:'#111',hat:'beanie',hatColor:'#e74c3c',job:true});
  addInter({x:dot.x,z:dot.z,r:2.4,label:()=>'Talk to Dot',act:talkDot});
  const rex=npc({name:'Rex',model:'m_worker',x:HARBOR_X+52,y:0,z:L+22,h:-HP,shirt:'#e67e22',pants:'#3b3b98',skin:'#f1c27d',hair:'#7a4a2a',hat:'cap',hatColor:'#e3b22c',job:true});
  addInter({x:rex.x,z:rex.z,r:2.4,label:()=>'Talk to Rex',act:talkRex});
  const sal=npc({name:'Sal',model:'m_adventurer',x:4*P-17,y:0,z:2*P+8,h:HP,shirt:'#212121',pants:'#5d4037',skin:'#c68642',hair:'#2b1b12',hat:'cap',hatColor:'#ff6b3d',job:true});
  addInter({x:sal.x,z:sal.z,r:2.4,label:()=>'Talk to Sal',act:talkSal});
  const kx=PIER_X+16, kz=L+12;
  addInter({x:kx,z:kz-3.3,r:2.2,label:()=>'Buy ice cream',act:()=>food('Ice Cream',[['Ice cream',4,SNACK],['Orbit Cola',3,COLA]])});
  addInter({x:PIER_X-24,z:PLAT_Z0+10-3.3,r:2.2,label:()=>'Order tacos',act:()=>food('Taco Wave',[['Tacos',6,SNACK],['Orbit Cola',3,COLA]])});
  addInter({x:PIER_X+24,z:PLAT_Z0+10-3.3,r:2.2,label:()=>'Buy ice cream',act:()=>food('Ice Cream',[['Ice cream',4,SNACK],['Orbit Cola',3,COLA]])});
  for(const k in SHOP_DOORS){ const d=SHOP_DOORS[k], nm=SHOP_INFO[k].name;
    if(d.car) addInter({x:d.x,z:d.z,r:4.6,mode:'car',label:()=>'Turbo Mods',act:garageMenu,cond:()=>speedAbs<4});
    else addInter({x:d.x,z:d.z,r:1.9,label:()=>k==='home'?'Go inside':'Enter '+nm,act:()=>enterInterior(k)}); }
  addInter({x:SHOP_DOORS.garage.x,z:SHOP_DOORS.garage.z,r:4.6,label:()=>'Turbo Mods',act:()=>openDialog('Turbo Mods','Drive your car into the orange bay out front and we’ll take a look.',[{label:'OK',act:closeDialog}])});
}
const MARKERS=[];
function buildMarkers(){
  for(const k in SHOP_DOORS){ const d=SHOP_DOORS[k], big=!!d.car;
    const m=new T.Mesh(new T.RingGeometry(big?3.4:0.75,big?3.9:1.0,40),new T.MeshBasicMaterial({color:SHOP_INFO[k].col,transparent:true,opacity:0.85,depthWrite:false}));
    m.rotation.x=-HP; m.position.set(d.x,(big?0:SW)+0.05,d.z); scene.add(m); MARKERS.push(m); }
}
function enterInterior(id){ const I=INTERIORS[id], d=SHOP_DOORS[id]; fade(()=>{ outdoorReturn={x:d.x,z:d.z,h:Math.atan2(d.fx,d.fz)}; indoor=I; av.x=I.spawn.x; av.z=I.spawn.z; av.h=I.spawn.h; av.y=0; av.spd=0; av.vy=0; av.ground=true; setFocus(); snapAvatarCam(); $('mini').style.visibility='hidden'; $('place').textContent=I.name; }); }
function exitInterior(){ if(!indoor) return; closeDialog(); fade(()=>{ indoor=null; av.x=outdoorReturn.x; av.z=outdoorReturn.z; av.h=outdoorReturn.h; av.y=footY(av.x,av.z); setFocus(); snapAvatarCam(); $('mini').style.visibility='visible'; curPlace=''; }); }
function updateNPCs(dt){
  for(const n of NPCS){ if(n.stat) continue; const where=indoor?indoor.id:'out'; if(n.where!==where) continue;
    const d=Math.hypot(FX-n.x,FZ-n.z); if(d<7){ n.h=angLerp(n.h,Math.atan2(FX-n.x,FZ-n.z),1-Math.exp(-4*dt)); n.p.g.rotation.y=n.h; }
    n.p.anim(0,dt); n.p.g.position.y=n.y+Math.sin(simTime*2+n.x)*0.015;
    if(n.bang){ n.bang.rotation.y+=dt*2; n.bang.position.y=2.45+Math.sin(simTime*3)*0.1; } }
  for(const m of SHOWCARS) m.rotation.y+=dt*0.35;
  const s=1+Math.sin(simTime*3)*0.08; for(const m of MARKERS) m.scale.set(s,s,s);
}
function drawMapIcons(g,toS,R){
  const icon=(x,z,c,t)=>{ let [a,b]=toS(x,z); const dx=a-R, dy=b-R, dd=Math.hypot(dx,dy); if(dd>R-12){ return; }
    g.fillStyle=c; g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.arc(a,b,10,0,TAU); g.fill(); g.stroke();
    g.fillStyle='#fff'; g.font='700 13px "Chakra Petch", sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,a,b+1); };
  for(const k in SHOP_DOORS) icon(SHOP_DOORS[k].x,SHOP_DOORS[k].z,SHOP_INFO[k].col,SHOP_INFO[k].ic);
  for(const n of NPCS) if(n.bang) icon(n.x,n.z,'#d4a017','!');
  const t=mission||wp; if(t){ let [a,b]=toS(t.x,t.z); const dx=a-R, dy=b-R, dd=Math.hypot(dx,dy); if(dd>R-12){ a=R+dx/dd*(R-12); b=R+dy/dd*(R-12); }
    g.fillStyle='#38e8ff'; g.strokeStyle='#0b2a33'; g.lineWidth=3; g.beginPath(); g.arc(a,b,8,0,TAU); g.fill(); g.stroke(); }
}
