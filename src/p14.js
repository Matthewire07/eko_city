// ================= VEHICLES 2, CAMERAS, BIG MAP, GTA SWITCH, EASTER EGGS =================
// ---------- better vehicle models ----------
const W_=(x,y,z,sx,sy,sz)=>['box','trim',x,y,z,sx,sy,sz];
function arches(wx,wz,r){ const a=[]; for(const sx of [-1,1]) for(const sz of [-1,1]) a.push(['box','trim',sx*(wx+0.03),r+0.18,sz*wz,0.07,0.36,r*2.3]); return a; }
function common(L,Wd,y,extra){ return [['box','black',0,y+0.06,L/2+0.01,Wd*0.55,0.22,0.03],['box','white',0,y-0.16,L/2+0.11,0.5,0.14,0.02],['box','white',0,y-0.1,-L/2-0.11,0.5,0.14,0.02],
  ['box','paint',Wd/2+0.04,y+0.55,L*0.18,0.16,0.1,0.12],['box','paint',-Wd/2-0.04,y+0.55,L*0.18,0.16,0.1,0.12],['cyl','chrome',Wd*0.3,y-0.25,-L/2-0.05,0.12,0.3,0.12,HP,0,0],...(extra||[])]; }
Object.assign(VEH.coupe,{parts:[['box','paint',0,.72,0,2.0,.58,4.4],['box','paint',0,1.06,1.55,1.94,.12,1.3],['wedge','glass',0,1.12,.55,1.7,.55,.9,0,Math.PI,0],['box','glass',0,1.395,-.45,1.72,.55,1.1],['box','paint',0,1.69,-.45,1.76,.07,1.3],['wedge','glass',0,1.12,-1.35,1.7,.55,.7],['box','paint',0,1.06,-1.75,1.94,.12,.9],['box','trim',0,.5,2.2,2.04,.26,.22],['box','trim',0,.5,-2.2,2.04,.26,.22],['box','trim',1.01,.6,0,.04,.12,2.2],['box','trim',-1.01,.6,0,.04,.12,2.2],...arches(.98,1.35,.42),...common(4.4,2.0,.8)]});
Object.assign(VEH.taxi,{parts:[...VEH.coupe.parts,['box','black',0,.95,0,2.02,.12,3.0],['box','sign',0,1.84,-.45,.9,.26,.35]]});
Object.assign(VEH.sports,{parts:[['box','paint',0,.58,0,2.06,.44,4.6],['wedge','paint',0,.8,1.55,2.0,.2,1.5,0,Math.PI,0],['wedge','glass',0,.8,.2,1.72,.5,1.2,0,Math.PI,0],['box','glass',0,1.05,-.62,1.74,.5,1.05],['box','paint',0,1.32,-.62,1.76,.06,1.05],['wedge','glass',0,.8,-1.55,1.72,.5,.95],['box','stripe',0,.81,1.4,.42,.02,1.6],['box','stripe',0,1.36,-.62,.42,.02,1.05],['box','trim',0,1.18,-2.15,2.0,.08,.5],['box','trim',.62,1.0,-2.1,.1,.3,.12],['box','trim',-.62,1.0,-2.1,.1,.3,.12],['box','black',1.04,.62,.2,.04,.22,.9],['box','black',-1.04,.62,.2,.04,.22,.9],['box','trim',0,.42,2.3,2.08,.2,.2],['box','trim',0,.42,-2.3,2.08,.2,.2],...arches(1.0,1.45,.4),...common(4.6,2.06,.62)]});
Object.assign(VEH.pickup,{parts:[['box','paint',0,1.0,0,2.2,.75,5.4],['wedge','glass',0,1.38,1.25,2.0,.7,.6,0,Math.PI,0],['box','glass',0,1.75,.45,2.0,.8,1.1],['box','paint',0,2.18,.45,2.04,.1,1.3],['box','paint',1.05,1.55,-1.5,.1,.4,2.4],['box','paint',-1.05,1.55,-1.5,.1,.4,2.4],['box','paint',0,1.55,-2.65,2.2,.4,.1],['box','interior',0,1.38,-1.5,2.0,.02,2.4],['box','chrome',0,.72,2.72,2.24,.3,.14],['box','chrome',0,.72,-2.72,2.24,.3,.14],['box','amber',0,2.26,.6,1.2,.08,.2],['box','black',0,1.08,2.71,1.5,.4,.03],...arches(1.05,1.75,.55),...common(5.4,2.2,1.05)]});
Object.assign(VEH.van,{parts:[['box','paint',0,1.45,0,2.1,2.0,5.0],['box','glass',0,1.95,2.5,1.9,.75,.06],['box','glass',0,2.0,-.3,2.12,.55,3.4],['box','trim',0,.55,2.5,2.14,.3,.2],['box','trim',0,.55,-2.5,2.14,.3,.2],['box','trim',1.06,1.0,-.8,.03,1.4,.03],...arches(1.0,1.75,.45),...common(5.0,2.1,.95)]});
Object.assign(VEH.bus,{parts:[['box','paint',0,1.85,0,2.5,2.7,11],['box','glass',0,2.45,-.3,2.52,.9,9.6],['box','glass',0,2.1,5.5,2.3,1.6,.06],['box','stripe',0,1.25,0,2.52,.25,11.02],['box','white',0,3.3,-1,1.6,.3,3],['box','black',1.26,1.7,3.9,.03,2.2,1.0],['box','amber',0,3.08,5.4,1.6,.3,.06],...arches(1.1,3.7,.55)]});
VEH.muscle={name:'Muscle',len:4.9,wid:2.1,r:.45,tw:.42,wx:1.02,wz:1.5,max:42,acc:20,turn:1.6,grip:8,sand:.55,eye:1.3,
  parts:[['box','paint',0,.75,0,2.1,.6,4.9],['box','paint',0,1.1,1.45,2.02,.14,1.9],['box','black',0,1.27,1.3,.7,.2,.9],['wedge','glass',0,1.17,.25,1.76,.5,.8,0,Math.PI,0],['box','glass',0,1.42,-.55,1.78,.5,1.0],['box','paint',0,1.7,-.55,1.82,.07,1.15],['wedge','glass',0,1.17,-1.45,1.76,.5,.8],['box','paint',0,1.1,-1.95,2.02,.14,.9],['box','stripe',.35,1.18,0,.25,.02,4.92],['box','stripe',-.35,1.18,0,.25,.02,4.92],['box','chrome',0,.5,2.47,2.14,.24,.16],['box','chrome',0,.5,-2.47,2.14,.24,.16],['box','trim',0,1.2,-2.35,2.0,.06,.3],...arches(1.02,1.5,.45),...common(4.9,2.1,.82)],
  lights:[[.7,.86,2.46,.4,.18,.05,'head'],[-.7,.86,2.46,.4,.18,.05,'head'],[.7,.92,-2.46,.6,.12,.05,'tail'],[-.7,.92,-2.46,.6,.12,.05,'tail']]};
VEH.bike={name:'Motorbike',bike:true,len:2.1,wid:0.8,r:.34,tw:.14,wx:0,wz:.72,max:46,acc:24,turn:2.3,grip:11,sand:.4,eye:1.55,
  parts:[['box','trim',0,.62,0,.16,.18,1.2],['box','paint',0,.88,.25,.36,.26,.55],['box','black',0,.86,-.35,.3,.1,.6],['box','chrome',0,.5,0,.3,.3,.4],['cyl','chrome',0,.75,.62,.06,.7,.06,-.35,0,0],['box','trim',0,1.08,.75,.7,.05,.05],['cyl','chrome',.18,.45,-.45,.08,.6,.08,HP,0,0],['box','paint',0,.72,-.7,.2,.12,.3]],
  lights:[[0,.98,.82,.18,.14,.05,'head'],[0,.82,-.86,.16,.08,.05,'tail']]};
PCOL.muscle='#ffb100'; PCOL.bike='#1b1d20'; state.paint.muscle=state.paint.muscle||'#ffb100'; state.paint.bike=state.paint.bike||'#1b1d20';
PRICES.muscle=1800; PRICES.bike=700; DESC.muscle='Big engine, loud, and loves burnouts.'; DESC.bike='Nimble, quick and leans into corners.';
VTYPES.push('muscle','bike');
// ---------- vehicle effects ----------
const puffs=[]; const puffG=new THREE.SphereGeometry(0.35,8,6);
function puff(x,y,z,c,s,vy){ if(puffs.length>120) return; const m=new THREE.Mesh(puffG,new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:0.55,depthWrite:false})); m.position.set(x,y,z); m.scale.setScalar(s); m.userData={t:1,vy,g:s}; scene.add(m); puffs.push(m); }
let carHP=100, wasGrounded=true, bounceY=0, bounceV=0, beams=null;
function updateVehFX(dt){
  for(let i=puffs.length-1;i>=0;i--){ const m=puffs[i], u=m.userData; u.t-=dt*0.8; m.position.y+=u.vy*dt; m.scale.setScalar(u.g*(1+(1-u.t)*2)); m.material.opacity=Math.max(0,u.t*0.5); if(u.t<=0){ scene.remove(m); m.material.dispose(); puffs.splice(i,1); } }
  if(onFoot) return; const d=player.def, h=heading;
  if(skidding&&Math.random()<0.7){ for(const s of d.bike?[0]:[-1,1]){ const [ox,oz]=rot(h,s*d.wx,-d.wz); puff(pos.x+ox,y+0.3,pos.z+oz,'#d8d8d8',0.8,0.6); } }
  if(keys.up&&speedAbs<6&&Math.random()<0.5){ const [ox,oz]=rot(h,d.wid*0.3,-d.len/2-0.2); puff(pos.x+ox,y+0.45,pos.z+oz,'#9a9a9a',0.35,0.4); }
  if(carHP<35&&Math.random()<0.25){ const [ox,oz]=rot(h,0,d.len*0.35); puff(pos.x+ox,y+1.2,pos.z+oz,carHP<15?'#222':'#777',0.6,1.4); }
  // landing suspension bounce
  if(grounded&&!wasGrounded){ bounceV=-2.2; } wasGrounded=grounded; bounceV+=(-bounceY*120-bounceV*10)*dt; bounceY+=bounceV*dt; player.body.position.y=bounceY*0.25;
  if(d.bike){ player.body.rotation.z=-steer*clamp(speedAbs/18,0,1)*0.6; }
  if(!beams){ beams=new THREE.Group(); const bm=new THREE.MeshBasicMaterial({color:'#fff3c8',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}); for(const s of [-1,1]){ const c=new THREE.Mesh(new THREE.ConeGeometry(2.6,16,16,1,true),bm); c.rotation.x=-HP; c.position.set(s*0.6,0.8,8.5+0); beams.add(c); } beams.userData.m=bm; player.g.add(beams); }
  beams.userData.m.opacity=envLit*0.07; beams.position.z=d.len/2-0.6;
}
const _impactOrig=impact; impact=function(h){ _impactOrig(h); if(!onFoot){ carHP=Math.max(0,carHP-h*1.4); if(carHP<=0&&!player.wrecked){ player.wrecked=true; showToast('Your car is wrecked. Get it repaired at Turbo Mods',2600); } } };
// ---------- cameras ----------
let footCam=0, cine=null; const CAR_CAMS=['Chase','High','Hood','Orbit','Bumper','Cinematic','Top-down'], FOOT_CAMS=['Normal','Over the shoulder','Far','First person','Top-down'];
function camExtra(dt){
  if(SWT) return switchCam(dt);
  if(RIDE&&RIDE.kind!=='metro') return rideCam(dt);
  if(slowT>0&&!onFoot){ const sx=Math.cos(simTime*0.4)*14, sz=Math.sin(simTime*0.4)*14; camPos.lerp(_v2.set(pos.x+sx,y+4,pos.z+sz),1-Math.exp(-4*dt)); camera.position.copy(camPos); camera.lookAt(pos.x,y+1,pos.z); sky.position.copy(camera.position); return true; }
  if(onFoot){ av.p.g.visible=footCam!==3||!!av.auto;
    if(footCam===0) return false;
    const fx=Math.sin(camYaw), fz=Math.cos(camYaw);
    if(footCam===3){ const ey=av.y+1.62; camera.position.set(av.x+fx*0.15,ey,av.z+fz*0.15); camera.lookAt(av.x+fx*5,ey-Math.sin(camPitch-0.3)*5,av.z+fz*5); camPos.copy(camera.position); sky.position.copy(camera.position); return true; }
    if(footCam===4){ camPos.lerp(_v2.set(av.x,av.y+26,av.z+6),1-Math.exp(-5*dt)); camera.position.copy(camPos); camera.lookAt(av.x,av.y,av.z); sky.position.copy(camera.position); return true; }
    const close=footCam===1, back=(close?2.6:9.5), up=(close?1.75:4.2), side=close?0.7:0; const rx=-fz, rz=fx;
    let rate=9;
    if(indoor){ _v2.set(av.x-fx*back+rx*side,av.y+up,av.z-fz*back+rz*side); const I=indoor; _v2.x=clamp(_v2.x,I.cx-I.W/2+0.6,I.cx+I.W/2-0.6); _v2.z=clamp(_v2.z,I.cz-I.D/2+0.6,I.cz+I.D/2-0.6); if(I.ceil) _v2.y=Math.min(_v2.y,I.ceil); }
    else footArm(dt,av.y+1.5,(yw,o)=>{ const a=Math.sin(yw), c=Math.cos(yw); o.set(av.x-a*back-c*side,av.y+up,av.z-c*back+a*side); });
    if(simTime-IN.lastDrag>1.4&&av.spd>1.5) camYaw=angLerp(camYaw,av.h,1-Math.exp(-1.1*dt));
    camPos.lerp(_v2,1-Math.exp(-rate*dt)); if(!indoor) camAfter(av.y+1.5); camLook.lerp(_v3.set(av.x+fx*(close?3:1)+rx*side*0.4,av.y+(close?1.55:1.2),av.z+fz*(close?3:1)+rz*side*0.4),1-Math.exp(-12*dt));
    camera.position.copy(camPos); camera.lookAt(camLook); sky.position.copy(camera.position); return true; }
  if(camMode<4) return false;
  const f=_f.set(Math.sin(heading),0,Math.cos(heading)), d=player.def;
  if(camMode===4){ camPos.set(pos.x+f.x*(d.len/2+0.2),y+0.65,pos.z+f.z*(d.len/2+0.2)); camera.position.copy(camPos); camera.lookAt(pos.x+f.x*30,y+0.5,pos.z+f.z*30); }
  else if(camMode===5){ if(!cine||Math.hypot(cine.x-pos.x,cine.z-pos.z)>46||simTime-cine.t>9){ const ahead=18+speedAbs*1.4, side=pick([-1,1])*R1(6,11); cine={x:pos.x+f.x*ahead-f.z*side,z:pos.z+f.z*ahead+f.x*side,y:R1(1.2,7),t:simTime}; if(insideBlocker(cine.x,cine.z,cine.y)){ cine.x=pos.x+f.x*ahead; cine.z=pos.z+f.z*ahead; cine.y=10; } }
    camera.position.set(cine.x,cine.y,cine.z); camPos.copy(camera.position); camera.lookAt(pos.x,y+1,pos.z); camera.fov=lerp(camera.fov,42,Math.min(1,dt*3)); camera.updateProjectionMatrix(); }
  else { camPos.lerp(_v2.set(pos.x,y+60+speedAbs*0.6,pos.z+8),1-Math.exp(-4*dt)); camera.position.copy(camPos); camera.lookAt(pos.x,y,pos.z); }
  sky.position.copy(camera.position); return true;
}
function cycleCam(){ if(onFoot){ footCam=(footCam+1)%FOOT_CAMS.length; showToast('Camera: '+FOOT_CAMS[footCam],1000); } else { camMode=(camMode+1)%CAR_CAMS.length; cine=null; showToast('Camera: '+CAR_CAMS[camMode],1000); } if(panel.classList.contains('open')) renderPanel(); }
// ---------- slow motion & unique stunts ----------
let slowT=0, TS=1; const STUNTS=[];
function addStunt(x,z,ry,len,h){ addRamp(x,z,len,6,h,ry,'#ff4fd8'); STUNTS.push({x,z,done:false}); }
function stuntCheck(t){ const near=STUNTS.find(s=>Math.hypot(s.x-pos.x,s.z-pos.z)<40); if(near&&t>0.9){ slowT=1.6; if(!near.done){ near.done=true; state.stunts=(state.stunts||0)+1; addCash(250,'Unique stunt bonus'); bigText('UNIQUE STUNT BONUS','#ffd23c'); } } }
// ---------- GTA-style character switch ----------
let SWT=null;
function switchChar(i){ closeWheel(); if(i===ci||SWT) return;
  if(race.active||race.count>0||mission||ROB||ENT){ showToast('Finish what you’re doing first',1800); return; } if(dialogOpen) closeDialog();
  syncChars(); const C=CHARS[i], tx=C.onFoot?C.av.x:C.car.x, tz=C.onFoot?C.av.z:C.car.z;
  SWT={i,ph:0,t:0,fx:FX,fz:FZ,tx,tz,start:camera.position.clone()}; for(const k in keys) keys[k]=false; canvas.style.transition='filter .5s'; canvas.style.filter='grayscale(0.85) contrast(1.15)'; sfx.tone(180,0.9,'sawtooth',0.05,3); }
function switchCam(dt){ const S2=SWT; S2.t+=dt; const H2=230;
  if(S2.ph===0){ const k=smooth(0,1,S2.t/1.0); camera.position.set(lerp(S2.start.x,S2.fx,k),lerp(S2.start.y,H2,k),lerp(S2.start.z,S2.fz+0.01,k)); camera.lookAt(S2.fx,0,S2.fz);
    if(S2.t>=1.0){ S2.ph=1; S2.t=0; storeActive(); ci=S2.i; loadActive(); sfx.tone(260,0.5,'triangle',0.05,2); } }
  else if(S2.ph===1){ const k=smooth(0,1,S2.t/1.1); const x=lerp(S2.fx,S2.tx,k), z=lerp(S2.fz,S2.tz,k); camera.position.set(x,H2,z+0.01); camera.lookAt(x,0,z); if(S2.t>=1.1){ S2.ph=2; S2.t=0; } }
  else { const k=smooth(0,1,S2.t/1.1); const tgt=onFoot?_v2.set(av.x-Math.sin(av.h)*5,av.y+2.6,av.z-Math.cos(av.h)*5):_v2.set(pos.x-Math.sin(heading)*10,y+4.3,pos.z-Math.cos(heading)*10);
    camera.position.set(lerp(S2.tx,tgt.x,k),lerp(H2,tgt.y,k),lerp(S2.tz,tgt.z,k)); camera.lookAt(onFoot?av.x:pos.x,(onFoot?av.y:y)+1,onFoot?av.z:pos.z);
    if(S2.t>=1.1){ SWT=null; camPos.copy(camera.position); camLook.set(onFoot?av.x:pos.x,(onFoot?av.y:y)+1.3,onFoot?av.z:pos.z); camYaw=onFoot?av.h:camYaw; canvas.style.filter=''; showToast('Now playing as '+CHARS[ci].name,1800); saveGame(); } }
  sky.position.copy(camera.position); return true; }
// ---------- big map (GTA pause map) ----------
const MAPV={open:false,zoom:0.9,cx:0,cz:0,ptrs:new Map(),moved:0,pinch:0};
function openMap(){ if(OV.open) return; MAPV.open=true; MAPV.cx=FX; MAPV.cz=FZ; $('bigmap').classList.add('open'); for(const k in keys) keys[k]=false; drawBigMap(); }
function closeMap(){ MAPV.open=false; $('bigmap').classList.remove('open'); }
function mapToWorld(px,py){ const c=$('bmC'), r=c.getBoundingClientRect(); return [MAPV.cx+(px-r.left-r.width/2)/MAPV.zoom, MAPV.cz+(py-r.top-r.height/2)/MAPV.zoom]; }
function drawBigMap(){ const c=$('bmC'), r=c.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio); if(c.width!==Math.round(r.width*dpr)){ c.width=Math.round(r.width*dpr); c.height=Math.round(r.height*dpr); }
  const g=c.getContext('2d'), W2=c.width/dpr, H2=c.height/dpr; g.setTransform(dpr,0,0,dpr,0,0); g.fillStyle='#5aa6cc'; g.fillRect(0,0,W2,H2);
  const z=MAPV.zoom, toS=(x,zz)=>[W2/2+(x-MAPV.cx)*z,H2/2+(zz-MAPV.cz)*z];
  const [ox,oy]=toS(MAP.minX,MAP.minZ); g.imageSmoothingEnabled=true; g.drawImage(MAP.c,ox,oy,MAP.c.width/MAP.s*z,MAP.c.height/MAP.s*z);
  const icon=(x,zz,col,t,s=11)=>{ const [a,b]=toS(x,zz); g.fillStyle=col; g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.arc(a,b,s,0,TAU); g.fill(); g.stroke(); g.fillStyle='#fff'; g.font=`700 ${s+2}px "Chakra Petch",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,a,b+1); };
  if(typeof gpsDrawBig==='function') gpsDrawBig(g,toS);   // the GPS route (sys/s4_gps.js)
  for(const k in SHOP_DOORS) icon(SHOP_DOORS[k].x,SHOP_DOORS[k].z,SHOP_INFO[k].col,SHOP_INFO[k].ic);
  for(const n of NPCS) if(n.bang) icon(n.x,n.z,'#d4a017','!');
  for(const e of EGGS) if(state.eggs.includes(e.id)) icon(e.x,e.z,'#7b5cff','?',8);
  for(const s of STUNTS) icon(s.x,s.z,s.done?'#8a8a8a':'#ff4fd8','S',8);
  for(const o of COPS) if(o.active) icon(o.x,o.z,'#2a6bff','',5);
  const t=mission||wp; if(t) icon(t.x,t.z,'#38e8ff','◆',10);
  const [px,py]=toS(FX,FZ); g.save(); g.translate(px,py); g.rotate(-FH+Math.PI); g.fillStyle='#ff4d3a'; g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.moveTo(0,-13); g.lineTo(9,10); g.lineTo(0,4); g.lineTo(-9,10); g.closePath(); g.fill(); g.stroke(); g.restore();
  $('bmInfo').textContent=`${placeName(FX,FZ)}   •   ${clockStr()}   •   Secrets ${state.eggs.length}/${EGGS.length}   •   Gnomes ${state.gnomes.length}/${GNOMES.length}`; }
(function(){ const c=$('bmC');
  c.addEventListener('pointerdown',e=>{ c.setPointerCapture(e.pointerId); MAPV.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); MAPV.moved=0; if(MAPV.ptrs.size===2){ const [a,b]=[...MAPV.ptrs.values()]; MAPV.pinch=Math.hypot(a.x-b.x,a.y-b.y); } });
  c.addEventListener('pointermove',e=>{ const p=MAPV.ptrs.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY; MAPV.moved+=Math.abs(dx)+Math.abs(dy);
    if(MAPV.ptrs.size===2){ const [a,b]=[...MAPV.ptrs.values()], d=Math.hypot(a.x-b.x,a.y-b.y); if(MAPV.pinch) MAPV.zoom=clamp(MAPV.zoom*d/MAPV.pinch,0.35,4); MAPV.pinch=d; } else { MAPV.cx-=dx/MAPV.zoom; MAPV.cz-=dy/MAPV.zoom; } drawBigMap(); });
  const up=e=>{ if(MAPV.ptrs.size===1&&MAPV.moved<8){ const [x,z]=mapToWorld(e.clientX,e.clientY); setWaypoint(x,z,placeName(x,z)); drawBigMap(); } MAPV.ptrs.delete(e.pointerId); MAPV.pinch=0; };
  c.addEventListener('pointerup',up); c.addEventListener('pointercancel',e=>{ MAPV.ptrs.delete(e.pointerId); });
  c.addEventListener('wheel',e=>{ MAPV.zoom=clamp(MAPV.zoom*(e.deltaY>0?0.88:1.14),0.35,4); drawBigMap(); e.preventDefault(); },{passive:false});
  $('bmClose').onclick=closeMap; $('bmMe').onclick=()=>{ MAPV.cx=FX; MAPV.cz=FZ; drawBigMap(); }; $('bmClear').onclick=()=>{ if(!mission) clearWaypoint(); drawBigMap(); };
  $('bmIn').onclick=()=>{ MAPV.zoom=Math.min(4,MAPV.zoom*1.3); drawBigMap(); }; $('bmOut').onclick=()=>{ MAPV.zoom=Math.max(0.35,MAPV.zoom/1.3); drawBigMap(); };
  $('mini').style.pointerEvents='auto'; $('mini').addEventListener('click',()=>{ sfx.init(); openMap(); });
  addEventListener('resize',()=>{ if(MAPV.open) drawBigMap(); });
})();
// ---------- Easter eggs & collectibles ----------
state.eggs=state.eggs||[]; state.gnomes=state.gnomes||[];
const EGGS=[], GNOMES=[]; let ufo=null, ghost=null, yeti=null, crabs=[], humT=0;
function egg(id,name,x,z,r,text,opts={}){ const e={id,name,x,z,r,text,...opts}; EGGS.push(e); return e; }
function findEgg(e){ if(state.eggs.includes(e.id)) return; state.eggs.push(e.id); addCash(e.cash||150,'Secret found'); bigText('SECRET FOUND','#b48cff'); setTimeout(()=>openDialog(e.name,e.text+`  (${state.eggs.length} of ${EGGS.length} secrets)`,[{label:'Nice',act:closeDialog}]),900); sfx.cp(); saveSoon(); }
function buildEggs(){
  const lm=c=>new THREE.MeshLambertMaterial({color:c}), bm=c=>new THREE.MeshBasicMaterial({color:c});
  // gnomes
  const GS=[[-L+4,L+40],[PIER_X+30,PIER_END-4],[4*P+18,2*P+18],[L-3,L+44],[-3*P+18,-3*P+18],[0,-L+3],[L-3,-L+3],[-L+3,-L+3],[-2*P,3*P+18],[P+18,-4*P-18],[HARBOR_X+3,L+43],[-150,L+44]];
  GS.forEach((p,i)=>{ const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.22,0.4,8),lm('#2e6da4')); b.position.y=0.2; const h=new THREE.Mesh(new THREE.SphereGeometry(0.13,8,6),lm('#f1c27d')); h.position.y=0.48; const hat=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.4,8),lm('#e0262b')); hat.position.y=0.74; const bd=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.22,8),lm('#f4f4f4')); bd.position.set(0,0.36,0.08); bd.rotation.x=Math.PI; g.add(b,h,hat,bd); g.scale.setScalar(1.6); g.position.set(p[0],footY(p[0],p[1]),p[1]); scene.add(g); GNOMES.push({i,g,x:p[0],z:p[1]}); if(state.gnomes.includes(i)) g.visible=false; });
  // UFO
  { const g=new THREE.Group(); const d=new THREE.Mesh(new THREE.SphereGeometry(9,24,12),new THREE.MeshPhongMaterial({color:'#9aa3ad',shininess:120})); d.scale.y=0.28; const dome=new THREE.Mesh(new THREE.SphereGeometry(3.6,16,10,0,TAU,0,Math.PI/2),new THREE.MeshPhongMaterial({color:'#7fffd4',transparent:true,opacity:0.7})); dome.position.y=1.4;
    g.add(d,dome); for(let k=0;k<10;k++){ const l=new THREE.Mesh(new THREE.SphereGeometry(0.5,8,6),bm(k%2?'#ff3bd8':'#3bffe1')); l.position.set(Math.cos(k/10*TAU)*8.3,-0.3,Math.sin(k/10*TAU)*8.3); g.add(l); }
    const beam=new THREE.Mesh(new THREE.ConeGeometry(7,40,20,1,true),new THREE.MeshBasicMaterial({color:'#7fffd4',transparent:true,opacity:0.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=-20; g.add(beam);
    g.position.set(-L-110,40,-60); g.visible=false; scene.add(g); ufo=g; }
  egg('ufo','Close encounter',-L-110,-60,60,'A saucer hovered over the fields and zipped away. Nobody will believe you.',{cond:()=>ufo.visible});
  // rubber duck
  { const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),lm('#ffd23c')); b.scale.set(1,0.8,1.3); const h=new THREE.Mesh(new THREE.SphereGeometry(3,16,12),lm('#ffd23c')); h.position.set(0,5,3.5); const bk=new THREE.Mesh(new THREE.ConeGeometry(1.2,2.4,10),lm('#ff7a00')); bk.rotation.x=HP; bk.position.set(0,4.7,6.7);
    for(const s of [-1,1]){ const ey=new THREE.Mesh(new THREE.SphereGeometry(0.45,8,6),bm('#111')); ey.position.set(s*1.3,5.8,5.8); g.add(ey); } g.add(b,h,bk); g.position.set(L+60,-0.5,SHORE+70); scene.add(g); BOB.push(g); g.userData.duck=true; }
  egg('duck','The Great Duck',L+60,SHORE+70,95,'A giant rubber duck bobs in the harbor. Its origin is classified.');
  // monolith
  { const m=new THREE.Mesh(new THREE.BoxGeometry(1.2,6,0.3),new THREE.MeshPhongMaterial({color:'#050505',shininess:150,specular:'#666'})); m.position.set(LAKE.x+16,SW+3,LAKE.z-16); m.castShadow=true; scene.add(m); }
  egg('monolith','The Monolith',LAKE.x+16,LAKE.z-16,3,'A perfectly black slab hums softly. You suddenly understand bowling.');
  // bottle
  { const b=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.16,0.6,8),new THREE.MeshPhongMaterial({color:'#5fbf8f',transparent:true,opacity:0.7})); b.rotation.z=HP; b.position.set(-L+12,0.15,SHORE-3); scene.add(b); }
  egg('bottle','Message in a bottle',-L+12,SHORE-3,2,'“If you found this, I owe you a taco. Meet me at Taco Wave. Signed, Sal.”');
  // ghost at the clock tower
  { const g=new THREE.Mesh(new THREE.SphereGeometry(1.2,12,10),new THREE.MeshBasicMaterial({color:'#e8f3ff',transparent:true,opacity:0.6})); g.scale.y=1.6; g.position.set(-3*P,SW+30,-3*P); g.visible=false; scene.add(g); ghost=g; }
  egg('ghost','The Clock Tower Ghost',-3*P,-3*P,30,'At midnight a pale shape circles the clock tower. Old Town folks say it’s the clockmaker, still checking the time.',{cond:()=>ghost.visible});
  // sunken car
  { const m=new THREE.Mesh(vparts(VEH.coupe,'#3a5a4a',true,true),new THREE.MeshLambertMaterial({vertexColors:true,color:'#7aa'})); m.position.set(PIER_X+44,-4.5,PIER_END-20); m.rotation.set(0.3,1.1,0.4); scene.add(m); }
  egg('sunken','Sleeping with the fishes',PIER_X+30,PIER_END-20,8,'Peer over the railing: there’s a car on the seabed. Someone missed the brakes.');
  // crabs
  for(let k=0;k<6;k++){ const c=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(0.3,8,6),lm('#e0262b')); b.scale.y=0.5; c.add(b); for(const s of [-1,1]){ const cl=new THREE.Mesh(new THREE.SphereGeometry(0.14,6,4),lm('#e0262b')); cl.position.set(s*0.4,0.05,0.2); c.add(cl); } c.position.set(-190+k*1.2,0.15,SHORE-1.5); scene.add(c); crabs.push(c); }
  egg('crabs','Crab rave',-187,SHORE-1.5,4,'Six crabs are dancing in perfect sync. You did not see this.');
  // yeti in the fog
  { const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(1.1,10,8),lm('#6b4a2a')); b.scale.set(1,1.6,0.8); b.position.y=2; const h=new THREE.Mesh(new THREE.SphereGeometry(0.6,10,8),lm('#5a3d22')); h.position.y=3.8; g.add(b,h); g.position.set(-L-60,0,180); g.visible=false; scene.add(g); yeti=g; }
  egg('yeti','Something in the fog',-L-60,180,40,'A huge furry figure watched you from the treeline, then vanished into the fog.',{cond:()=>yeti.visible});
  // dev room door at the radio tower
  { const d=new THREE.Mesh(new THREE.BoxGeometry(1.4,2.4,0.2),lm('#3a3d42')); d.position.set(60,1.2,-L-165.9); scene.add(d); }
  egg('dev','The developer’s door',60,-L-165,3,'Behind the door: a desk, a cold coffee, and a note: “Built one chat message at a time. Thanks for playing Port Lumen.”',{cash:500});
  // sand writing
  { const c=mkC(512,128), g=c.getContext('2d'); g.fillStyle='rgba(0,0,0,0)'; g.fillRect(0,0,512,128); g.fillStyle='rgba(120,90,50,0.55)'; g.font='700 80px "Chakra Petch",sans-serif'; g.textAlign='center'; g.fillText('HI MOM',256,95);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(30,7.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})); m.rotation.x=-HP; m.position.set(-90,0.03,L+30); scene.add(m); }
  egg('sand','Written in the sand',-90,L+30,10,'Someone wrote a message on the beach. Moms everywhere are touched.');
  // tiny golden statue in an alley
  { const m=new THREE.Mesh(new THREE.ConeGeometry(0.4,1.4,6),new THREE.MeshPhongMaterial({color:'#ffd23c',shininess:150,specular:'#fff'})); m.position.set(2*P-14,SW+0.7,-4*P+17.5); scene.add(m); }
  egg('gold','The golden trophy',2*P-14,-4*P+17.5,2,'A tiny golden trophy engraved: “World’s okayest driver.” It’s yours now.');
  // flying pig balloon
  { const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(4,14,10),lm('#ff9ab0')); b.scale.set(1.4,1,1); const sn=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,10),lm('#ff7a9a')); sn.rotation.z=HP; sn.position.x=5.8; g.add(b,sn); for(const s of [-1,1]){ const e=new THREE.Mesh(new THREE.ConeGeometry(0.8,1.6,6),lm('#ff7a9a')); e.position.set(3.4,3.4,s*1.6); g.add(e); } g.position.set(0,160,-200); scene.add(g); g.userData.pig=true; BOB.push(g); }
  egg('pig','When pigs fly',0,-200,160,'There’s a pig floating over the city. Today, pigs fly.',{cond:()=>false});
  // stunt ramps
  addStunt(-220,L+28,HP,14,3.6); addStunt(L-25,L+22,-HP,14,3.4); addStunt(4*P-6,2*P+16,HP,10,2.6); addStunt(PIER_X,PLAT_Z0-30,0,12,2.8);
}
let eggT=0;
function updateEggs(dt){
  const h=tod*24, nightNow=h>=23||h<4;
  ufo.visible=nightNow&&weather!=='rain'; if(ufo.visible){ ufo.rotation.y+=dt*1.5; ufo.position.y=40+Math.sin(simTime)*2; }
  ghost.visible=(h>=0&&h<1.5)||(h>=23.5); if(ghost.visible){ const a=simTime*0.6; ghost.position.set(-3*P+Math.cos(a)*7,SW+29+Math.sin(simTime*2),-3*P+Math.sin(a)*7); }
  yeti.visible=weather==='fog';
  crabs.forEach((c,k)=>{ c.position.y=0.15+Math.abs(Math.sin(simTime*6+k*0.3))*0.2; c.rotation.y=Math.sin(simTime*3)*0.6; });
  for(const g of BOB){ if(g.userData.duck){ g.position.y=-0.5+Math.sin(simTime*0.8)*0.4; g.rotation.z=Math.sin(simTime*0.6)*0.05; } if(g.userData.pig){ g.position.x=Math.sin(simTime*0.03)*300; g.position.z=-200+Math.cos(simTime*0.03)*150; g.rotation.y=-simTime*0.03; } }
  if(indoor) return;
  eggT-=dt; if(eggT>0) return; eggT=0.3;
  for(const e of EGGS){ if(state.eggs.includes(e.id)) continue; if(e.cond&&!e.cond()) continue; const d=Math.hypot(e.x-FX,e.z-FZ); if(d<e.r) findEgg(e); }
  if(Math.hypot(0-FX,-200-FZ)<200&&camMode===5) findEgg(EGGS.find(e=>e.id==='pig'));
  if(onFoot) for(const G2 of GNOMES){ if(state.gnomes.includes(G2.i)) continue; if(Math.hypot(G2.x-av.x,G2.z-av.z)<1.6){ state.gnomes.push(G2.i); G2.g.visible=false; sfx.cp(); addCash(100,'Gnome '+state.gnomes.length+' of '+GNOMES.length);
      if(state.gnomes.length===GNOMES.length){ state.paint.gold=true; addCash(2500,'All gnomes found'); bigText('ALL GNOMES FOUND','#ffd23c'); showToast('Golden paint unlocked at Turbo Mods',3000); } saveSoon(); } }
  const dm=Math.hypot(LAKE.x+16-FX,LAKE.z-16-FZ); if(dm<14&&simTime>humT){ humT=simTime+2; sfx.tone(55,1.8,'sine',0.06*(1-dm/14)); }
}
function secretsApp(){ openDialog('Secrets',`You’ve found ${state.eggs.length} of ${EGGS.length} secrets, ${state.gnomes.length} of ${GNOMES.length} garden gnomes and ${state.stunts||0} of ${STUNTS.length} unique stunt jumps.`,[...EGGS.map(e=>({label:state.eggs.includes(e.id)?e.name:'???',act:()=>{ if(state.eggs.includes(e.id)) openDialog(e.name,e.text,[{label:'Back',act:secretsApp}]); }})),{label:'Close',act:closeDialog}]); }
// bike rider & vehicle switch housekeeping
const _ec3=enterCar; enterCar=function(){ _ec3(); if(player.def&&player.def.bike){ player.body.add(av.p.g); av.p.g.position.set(0,0.3,-0.25); av.p.g.rotation.set(0,0,0); av.p.g.visible=true; av.p.play('Idle',0); } };
const _xc3=exitCar; exitCar=function(){ if(speedAbs>4){ showToast('Slow down first',1200); return; } if(av.p.g.parent!==scene){ scene.add(av.p.g); } _xc3(); };
const _sv3=setVehicle; setVehicle=function(type,color){ const riding=av.p&&av.p.g.parent===player.body; if(riding) scene.add(av.p.g); _sv3(type,color); carHP=100; player.wrecked=false; if(riding&&VEH[type]&&VEH[type].bike&&!onFoot){ player.body.add(av.p.g); av.p.g.position.set(0,0.3,-0.25); av.p.g.rotation.set(0,0,0); } else if(riding&&!onFoot){ av.p.g.visible=false; } };
