// ================= GTA LAYER: health, weapons, combat, cops on foot, robbery, pickups, physics props, car doors & carjacking =================
Object.assign(VEH.taxi,{name:'Taxi',max:34,acc:14,turn:1.7,grip:9,sand:0.6,eye:1.35});
Object.assign(VEH.van,{name:'Van',max:30,acc:12,turn:1.45,grip:8,sand:0.6,eye:1.9});
Object.assign(VEH.bus,{name:'Bus',max:25,acc:8,turn:1.05,grip:7,sand:0.5,eye:2.6});
const HPS={hp:100,armor:0,dead:false,regen:0};
state.weapons=state.weapons||{fist:true}; state.ammo=state.ammo||{pistol:0,smg:0}; state.robbed={};
const WEAP={fist:{name:'Fists',dmg:22,range:1.7,rate:0.5,melee:true},bat:{name:'Bat',dmg:48,range:2.1,rate:0.8,melee:true},pistol:{name:'Pistol',dmg:40,range:34,rate:0.32,ammo:'pistol'},smg:{name:'SMG',dmg:17,range:28,rate:0.09,ammo:'smg'}};
let curW='fist', atkCool=0, wpnMesh=null; const PEND=[];
// ---------- HUD ----------
function updateHealthHUD(){ $('hpBar').style.transform=`scaleX(${Math.max(0,HPS.hp)/100})`; $('arBar').style.transform=`scaleX(${HPS.armor/100})`; $('arBar').parentElement.style.opacity=HPS.armor>0?1:0.35;
  const W=WEAP[curW]; $('wpn').textContent=W.name+(W.ammo?' '+state.ammo[W.ammo]:''); }
function flashHurt(){ const f=$('hurtFx'); f.style.opacity='0.55'; setTimeout(()=>f.style.opacity='0',140); }
function hurtPlayer(n,from){ if(HPS.dead||indoor&&!from) return; const a=Math.min(HPS.armor,n*0.7); HPS.armor-=a; HPS.hp-=n-a; HPS.regen=4; flashHurt(); sfx.tone(160,0.12,'square',0.08,0.6);
  if(onFoot&&av.p.ges<=0.1) av.p.gesture('HitRecieve',0.45); updateHealthHUD(); if(HPS.hp<=0) wasted(); }
function bigText(t,c){ const el=$('count'); el.textContent=t; el.style.color=c||'#fff'; el.classList.add('show'); setTimeout(()=>{ el.classList.remove('show'); el.style.color=''; },2600); }
function wasted(){ if(HPS.dead) return; HPS.dead=true; if(onFoot) av.p.gesture('Death',99); bigText('WASTED','#ff3b3b'); sfx.tone(90,1.2,'sawtooth',0.12,0.4);
  setTimeout(()=>fade(()=>{ const bill=Math.min(state.cash,150); state.cash-=bill; updateCash(); HPS.hp=100; HPS.armor=0; HPS.dead=false; setWanted(0); clearOfficers();
    if(indoor){ indoor=null; $('mini').style.visibility='visible'; } if(mission){ mission=null; clearWaypoint(); $('race').style.display='none'; }
    if(!onFoot) exitCarNow(); av.x=SPAWN.x+9; av.z=SPAWN.z-20; av.y=footY(av.x,av.z); av.h=Math.PI; av.p.ges=0; av.p.cur=null; snapAvatarCam(); updateHealthHUD(); for(const p of PEDS){ p.fight=0; p.flee=0; } },'Lumen General Hospital. Bill: '+money(Math.min(state.cash+150,150))),2200); }
// ---------- weapons ----------
function weaponMeshFor(w){ const g=new THREE.Group(), m=c=>new THREE.MeshLambertMaterial({color:c});
  if(w==='bat'){ const b=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.045,0.82,8),m('#a0703a')); b.position.y=0.3; g.add(b); }
  else if(w==='pistol'||w==='smg'){ const L=w==='smg'?0.34:0.2; const s=new THREE.Mesh(new THREE.BoxGeometry(0.045,0.07,L),m('#1d1f22')); s.position.set(0,0.03,0.07); g.add(s); const h=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.12,0.05),m('#2b2b2b')); h.position.set(0,-0.04,-0.01); g.add(h); if(w==='smg'){ const mg=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.12,0.04),m('#2b2b2b')); mg.position.set(0,-0.05,0.12); g.add(mg); } }
  return g; }
function findBone(root,n){ let b=null; root.traverse(o=>{ if(!b&&o.name===n) b=o; }); return b; }
function attachWeapon(P,w){ if(P._wm){ P._wm.parent&&P._wm.parent.remove(P._wm); P._wm=null; } if(w==='fist'||!P.inst||!P.inst.root) return;
  const bone=findBone(P.inst.root,'WristR'); if(!bone) return; const g=weaponMeshFor(w); P.inst.root.updateMatrixWorld(true); const sv=new THREE.Vector3(); bone.getWorldScale(sv); const wrap=new THREE.Group(); wrap.scale.setScalar(1/sv.x); wrap.add(g);
  g.position.set(0,0.09,0.02); g.rotation.set(w==='bat'?0.2:-HP+0.15,0,0); bone.add(wrap); P._wm=wrap; }
function equip(w){ curW=w; attachWeapon(av.p,w); updateHealthHUD(); }
function cycleWeapon(){ const own=Object.keys(WEAP).filter(k=>state.weapons[k]); const i=own.indexOf(curW); equip(own[(i+1)%own.length]); showToast(WEAP[curW].name,900); }
const weaponOut=()=>curW!=='fist';
// targets
function targets(){ const T2=[]; for(const p of PEDS) if(!p.dead&&p.x!=null) T2.push({kind:'ped',o:p,x:p.x,z:p.z}); for(const o of OFFICERS) if(!o.dead) T2.push({kind:'cop',o,x:o.x,z:o.z}); return T2; }
function pickTarget(range,cone){ let best=null,bd=1e9; const fx=Math.sin(av.h), fz=Math.cos(av.h);
  for(const t of targets()){ const dx=t.x-av.x, dz=t.z-av.z, d=Math.hypot(dx,dz); if(d>range||d<0.01) continue; const dot=(dx*fx+dz*fz)/d; if(dot<cone) continue; const sc=d*(2-dot); if(sc<bd){ bd=sc; best=t; } } return best; }
function damageTarget(t,dmg){ if(t.kind==='ped') hitPed(t.o,dmg); else hitOfficer(t.o,dmg); }
const tracers=[];
function tracer(x1,y1,z1,x2,y2,z2){ const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x1,y1,z1),new THREE.Vector3(x2,y2,z2)]); const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:'#fff3b0',transparent:true})); l.userData.t=0.08; scene.add(l); tracers.push(l); }
function gunSound(big){ const C=sfx.ctx; if(!C||sfx.muted) return; const n=C.createBuffer(1,C.sampleRate*0.18,C.sampleRate), d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3); const s=C.createBufferSource(); s.buffer=n; const g=C.createGain(); g.gain.value=big?0.45:0.3; s.connect(g); g.connect(sfx.master); s.start(); }
function panic(x,z,r){ for(const p of PEDS){ if(p.dead||p.x==null) continue; if(Math.hypot(p.x-x,p.z-z)<r&&!(p.fight>0)){ startFree(p); p.flee=7; if(Math.random()<0.4) say(pedSpeaker(p),pick(['Aaah!','Run!','Help!','Somebody call the cops!'])); } } }
function attack(){
  if(!onFoot||HPS.dead||dialogOpen||av.auto) return;
  if(carry){ throwProp(); return; }
  if(atkCool>0||!onFoot||HPS.dead) return; const W=WEAP[curW];
  if(W.ammo&&state.ammo[W.ammo]<=0){ showToast('Out of ammo',900); sfx.beep(220); atkCool=0.3; return; }
  atkCool=W.rate; const t=pickTarget(W.melee?W.range+0.6:W.range,W.melee?0.35:0.72);
  if(t) av.h=Math.atan2(t.x-av.x,t.z-av.z);
  if(W.melee){ av.p.gesture(curW==='bat'?'Sword_Slash':(Math.random()<0.5?'Punch_Right':'Punch_Left'),W.rate*0.95); sfx.tone(240,0.06,'triangle',0.04);
    PEND.push({t:0.2,fn:()=>{ const tt=pickTarget(W.range+0.3,0.3); if(tt){ damageTarget(tt,W.dmg); sfx.thud(); } for(const pr of PROPS){ if(Math.hypot(pr.p.x-av.x,pr.p.z-av.z)<1.6){ const a=av.h; pr.v.set(Math.sin(a)*6,3,Math.cos(a)*6); pr.awake=true; pr.w.set(R1(-6,6),R1(-6,6),R1(-6,6)); } } }}); }
  else { state.ammo[W.ammo]--; updateHealthHUD(); av.p.gesture('Gun_Shoot',0.4); gunSound(curW==='pistol'); const fx=Math.sin(av.h), fz=Math.cos(av.h), sx=av.x+fx*0.6, sz=av.z+fz*0.6, sy=av.y+1.35;
    if(t){ const miss=Math.random()<0.12; tracer(sx,sy,sz,t.x+(miss?R1(-1,1):0),av.y+1.1+(miss?R1(-0.5,0.5):0),t.z); if(!miss) damageTarget(t,W.dmg); } else tracer(sx,sy,sz,sx+fx*W.range,sy,sz+fz*W.range);
    panic(av.x,av.z,35); if(!indoor&&Math.random()<0.25) addHeat(1,'Shots fired'); }
}
// ---------- peds: damage, fights, fleeing ----------
function startFree(p){ if(!p.free){ p.free=true; p.fx=p.x; p.fz=p.z; } }
function backToPath(p){ p.free=false; const bi=Math.round(p.fx/P), bj=Math.round(p.fz/P); if(!pedBlockOK(bi,bj)){ placePed(p,p.fx,p.fz); p.x=null; return; }
  p.cx=bi*P; p.cz=bj*P; const h=p.half, dx=clamp(p.fx-p.cx,-h,h), dz=clamp(p.fz-p.cz,-h,h);
  if(Math.abs(dz)>=Math.abs(dx)) p.s=dz<0?(dx+h):(4*h+(-dx+h)); else p.s=dx>0?(2*h+(dz+h)):(6*h+(-dz+h)); }
function hitPed(p,dmg){ if(p.dead) return; p.hp=(p.hp??100)-dmg; p.talk=false; if(talkingPed===p) closeDialog(); startFree(p);
  const a=Math.atan2(p.x-av.x,p.z-av.z); p.fx+=Math.sin(a)*0.5; p.fz+=Math.cos(a)*0.5;
  if(p.hp<=0){ killPed(p); return; } p.P.gesture('HitRecieve',0.45);
  if(!(p.fight>0)&&!(p.flee>0)){ if(Math.random()<0.4&&curW==='fist'){ p.fight=14; say(pedSpeaker(p),pick(['You want a fight?!','Big mistake!','Come on then!'])); } else { p.flee=9; say(pedSpeaker(p),pick(['Help!','Leave me alone!','Ow! Stop!'])); } }
  if(Math.random()<0.35) addHeat(1,'Assault reported'); }
function killPed(p){ p.dead=true; p.deadT=14; p.fight=0; p.flee=0; p.P.gesture('Death',99); spawnPickup('cash',p.x,SW,p.z,RI(8,60),false); panic(p.x,p.z,25); addHeat(1,'Someone saw that'); }
function updatePeds(dt){
  const raining=rainAmt>0.3, honkNow=simTime-hornT<0.1; pedRelT-=dt; const rel=pedRelT<=0; if(rel) pedRelT=1;
  for(const p of PEDS){
    if(p.dead){ p.deadT-=dt; if(p.deadT<=0){ p.dead=false; p.hp=100; p.free=false; p.P.ges=0; p.P.cur=null; const a=R1(0,TAU); placePed(p,FX+Math.sin(a)*110,FZ+Math.cos(a)*110); p.x=null; } else { p.P.anim(0,dt); continue; } }
    if(p.free){ const d=Math.hypot(av.x-p.fx,av.z-p.fz); let mvx=0,mvz=0,sp=0;
      if(p.fight>0&&onFoot&&!HPS.dead&&!indoor){ p.fight-=dt; mvx=av.x-p.fx; mvz=av.z-p.fz; if(d>1.15) sp=4.6; else { p.atkT=(p.atkT||0)-dt; if(p.atkT<=0){ p.atkT=1.1; p.P.gesture(Math.random()<0.5?'Punch_Right':'Kick_Right',0.7); PEND.push({t:0.25,fn:()=>{ if(!p.dead&&Math.hypot(av.x-p.fx,av.z-p.fz)<1.6) hurtPlayer(7,1); }}); } } }
      else if(p.flee>0){ p.flee-=dt; mvx=p.fx-FX; mvz=p.fz-FZ; sp=5.6; if(p.fight>0) p.fight=0; }
      else { p.fight=0; backToPath(p); continue; }
      const m=Math.hypot(mvx,mvz)||1; if(sp){ p.fx+=mvx/m*sp*dt; p.fz+=mvz/m*sp*dt; p.h=angLerp(p.h,Math.atan2(mvx,mvz),1-Math.exp(-10*dt)); } else p.h=angLerp(p.h,Math.atan2(mvx,mvz),1-Math.exp(-10*dt));
      for(const b of walkNear(p.fx,p.fz,1)){ const hh=pushOut(p.fx,p.fz,0.35,b); if(hh){ p.fx+=hh.x; p.fz+=hh.z; } }
      p.fx=clamp(p.fx,-L+1,L-1); p.fz=clamp(p.fz,-L+1,SHORE-1);
      p.x=p.fx; p.z=p.fz; const G=p.P.g; G.visible=true; G.position.set(p.x,footY(p.x,p.z),p.z); G.rotation.y=p.h; p.P.anim(sp,dt); continue; }
    if(rel&&!indoor){ const d=Math.hypot((p.x??p.cx)-FX,(p.z??p.cz)-FZ); if(d>150&&!p.talk){ const a=R1(0,TAU); placePed(p,FX+Math.sin(a)*95,FZ+Math.cos(a)*95); p.x=null; } }
    const h2=p.half*2, per=8*p.half, v=p.v*(p.mad>0?2.4:1);
    if(!p.talk) p.s=((p.s+p.dir*v*dt)%per+per)%per;
    const e=Math.floor(p.s/h2), u=p.s-e*h2-p.half; let x,z,h;
    if(e===0){x=p.cx+u;z=p.cz-p.half;h=HP;} else if(e===1){x=p.cx+p.half;z=p.cz+u;h=0;} else if(e===2){x=p.cx-u;z=p.cz+p.half;h=-HP;} else {x=p.cx-p.half;z=p.cz-u;h=Math.PI;}
    if(p.dir<0) h+=Math.PI; if(p.talk&&onFoot) h=Math.atan2(av.x-x,av.z-z);
    const snap=p.x==null; p.x=x; p.z=z; p.h=snap?h:angLerp(p.h,h,1-Math.exp(-8*dt));
    if(honkNow&&Math.hypot(x-FX,z-FZ)<22&&p.hop<=0.001) p.hv=4.2;
    if(p.hv||p.hop>0){ p.hop+=p.hv*dt; p.hv-=14*dt; if(p.hop<=0){p.hop=0;p.hv=0;} }
    const d=indoor?999:Math.hypot(x-camera.position.x,z-camera.position.z), G=p.P.g;
    G.visible=d<170; if(!G.visible) continue;
    G.position.set(x,SW+p.hop,z); G.rotation.y=p.h; p.umb.visible=raining;
    p.acc=(p.acc||0)+dt; const every=d<40?1:d<90?3:6;
    if((frameN+(p.cx|0))%every===0){ p.P.anim(p.talk?0:v,p.acc); p.acc=0; }
  }
}
// ---------- police officers on foot ----------
const OFFICERS=[];
function clearOfficers(){ for(const o of OFFICERS) scene.remove(o.P.g); OFFICERS.length=0; }
function spawnOfficer(){ for(let k=0;k<12;k++){ const a=R1(0,TAU), d=R1(26,40), x=av.x+Math.sin(a)*d, z=av.z+Math.cos(a)*d; if(Math.abs(x)>L-2||z<-L+2||z>SHORE-2||insideWall(x,z,1)) continue;
    const P2=makePerson({model:'m_swat'}); scene.add(P2.g); const o={P:P2,x,z,h:0,hp:120,dead:false,deadT:0,atkT:1}; attachWeapon(P2,'pistol'); OFFICERS.push(o); return; } }
function hitOfficer(o,dmg){ if(o.dead) return; o.hp-=dmg; o.P.gesture('HitRecieve',0.4); if(o.hp<=0){ o.dead=true; o.deadT=10; o.P.gesture('Death',99); addHeat(1,'Officer down'); spawnPickup('ammo',o.x,footY(o.x,o.z),o.z,12,false); } else if(wanted<2) addHeat(1,'Assaulting an officer'); }
let bustNear=0;
function updateOfficers(dt){
  const want=(wanted>0&&onFoot&&!indoor&&!HPS.dead&&!RIDE)?Math.min(4,wanted+1):0;
  if(OFFICERS.filter(o=>!o.dead).length<want&&Math.random()<dt*0.8) spawnOfficer();
  for(let i=OFFICERS.length-1;i>=0;i--){ const o=OFFICERS[i];
    if(o.dead){ o.deadT-=dt; o.P.anim(0,dt); if(o.deadT<=0){ scene.remove(o.P.g); OFFICERS.splice(i,1); } continue; }
    const dx=av.x-o.x, dz=av.z-o.z, d=Math.hypot(dx,dz);
    if(!want||d>130){ scene.remove(o.P.g); OFFICERS.splice(i,1); continue; }
    o.h=angLerp(o.h,Math.atan2(dx,dz),1-Math.exp(-8*dt)); let sp=0; const shoot=wanted>=2;
    if(shoot? d>13 : d>1.2) sp=5.0;
    else { o.atkT-=dt; if(o.atkT<=0){ if(shoot){ o.atkT=R1(0.8,1.3); o.P.gesture('Gun_Shoot',0.4); gunSound(true); const hit=Math.random()<0.5; tracer(o.x,1.35+footY(o.x,o.z),o.z,av.x+(hit?0:R1(-1.5,1.5)),av.y+1.2,av.z+(hit?0:R1(-1.5,1.5))); if(hit) hurtPlayer(6,1); }
      else { o.atkT=1.2; o.P.gesture('Punch_Right',0.7); PEND.push({t:0.25,fn:()=>{ if(Math.hypot(av.x-o.x,av.z-o.z)<1.7) hurtPlayer(5,1); }}); } } }
    if(sp){ o.x+=dx/d*sp*dt; o.z+=dz/d*sp*dt; for(const b of walkNear(o.x,o.z,1)){ const hh=pushOut(o.x,o.z,0.35,b); if(hh){ o.x+=hh.x; o.z+=hh.z; } } }
    o.P.g.position.set(o.x,footY(o.x,o.z),o.z); o.P.g.rotation.y=o.h; o.P.anim(sp,dt);
  }
  const close=OFFICERS.some(o=>!o.dead&&Math.hypot(av.x-o.x,av.z-o.z)<1.6);
  if(close&&wanted===1&&atkCool<=0&&onFoot){ bustNear+=dt; if(bustNear>2.5&&!fading){ bustNear=0; clearOfficers(); busted(); } } else bustNear=0;
}
// ---------- pickups ----------
const PICKS=[];
function spawnPickup(type,x,y,z,amount,respawn=true){ const g=new THREE.Group(); const m=c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:0.35});
  if(type==='cash'){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.12,0.26),m('#2ecc71')); g.add(b); }
  else if(type==='health'){ g.add(new THREE.Mesh(new THREE.BoxGeometry(0.45,0.45,0.45),m('#f4f4f4'))); const r=new THREE.Mesh(new THREE.BoxGeometry(0.47,0.12,0.3),m('#e02424')), r2=r.clone(); r2.rotation.z=HP; g.add(r,r2); }
  else if(type==='armor'){ const s=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.22,0.12,8),m('#2a6bff')); s.rotation.x=HP; g.add(s); }
  else if(type==='ammo'){ g.add(new THREE.Mesh(new THREE.BoxGeometry(0.36,0.22,0.24),m('#8a7a3a'))); }
  else { const w=weaponMeshFor(type); w.scale.setScalar(1.6); w.rotation.z=HP; g.add(w); }
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.45,0.55,24),new THREE.MeshBasicMaterial({color:type==='cash'?'#2ecc71':type==='health'?'#ff5a5a':type==='armor'?'#4d8cff':'#ffd34d',transparent:true,opacity:0.8,side:THREE.DoubleSide})); ring.rotation.x=-HP; ring.position.y=-0.55; g.add(ring);
  g.position.set(x,y+0.6,z); scene.add(g); PICKS.push({type,g,x,y,z,amount,respawn,gone:0}); }
function buildPickups(){
  const spots=[]; for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++){ if(!pedBlockOK(i,j)) continue; for(const [fx,fz] of [[1,0],[-1,0],[0,1],[0,-1]]) spots.push([i*P+fx*(BLK/2-1.8)+(fz?R1(-6,6):0),j*P+fz*(BLK/2-1.8)+(fx?R1(-6,6):0)]); }
  const take=()=>spots.splice(RI(0,spots.length-1),1)[0];
  for(let k=0;k<8;k++){ const s=take(); spawnPickup('health',s[0],SW,s[1]); }
  for(let k=0;k<5;k++){ const s=take(); spawnPickup('armor',s[0],SW,s[1]); }
  for(let k=0;k<3;k++){ const s=take(); spawnPickup('bat',s[0],SW,s[1]); }
  for(let k=0;k<2;k++){ const s=take(); spawnPickup('pistol',s[0],SW,s[1],12); }
  for(let k=0;k<5;k++){ const s=take(); spawnPickup('ammo',s[0],SW,s[1],18); }
  for(let k=0;k<10;k++){ const s=take(); spawnPickup('cash',s[0],SW,s[1],RI(20,120)); }
  spawnPickup('bat',HARBOR_X+30,0,L+20); spawnPickup('smg',4*P+14,0,2*P-16,40); spawnPickup('health',PIER_X,0,PLAT_Z0+5);
}
function collectPick(k){ const a=k.amount;
  if(k.type==='cash') addCash(a,'Cash'); else if(k.type==='health'){ if(HPS.hp>=100) return false; HPS.hp=100; showToast('Health restored',1200); }
  else if(k.type==='armor'){ if(HPS.armor>=100) return false; HPS.armor=100; showToast('Body armor',1200); }
  else if(k.type==='ammo'){ const t=state.weapons.smg&&!state.weapons.pistol?'smg':'pistol'; state.ammo[t]+=a||18; if(!state.weapons.pistol&&!state.weapons.smg){ state.weapons.pistol=true; } showToast('Ammo',1000); }
  else { const first=!state.weapons[k.type]; state.weapons[k.type]=true; if(WEAP[k.type].ammo) state.ammo[WEAP[k.type].ammo]+=a||12; if(first) equip(k.type); showToast('Picked up '+WEAP[k.type].name,1500); }
  sfx.coin(); updateHealthHUD(); saveSoon(); return true; }
function updatePickups(dt){ for(let i=PICKS.length-1;i>=0;i--){ const k=PICKS[i];
  if(k.gone>0){ k.gone-=dt; if(k.gone<=0) k.g.visible=true; continue; }
  k.g.rotation.y+=dt*2; k.g.position.y=k.y+0.6+Math.sin(simTime*3+i)*0.08;
  if(indoor||HPS.dead) continue; const r=onFoot?1.2:(k.type==='cash'?2.8:0); if(!r) continue;
  if(Math.hypot(k.x-FX,k.z-FZ)<r&&Math.abs(FY-k.y)<2&&collectPick(k)){ if(k.respawn){ k.g.visible=false; k.gone=120; } else { scene.remove(k.g); PICKS.splice(i,1); } } } }
// ---------- physics props ----------
const PROPS=[]; let carry=null;
function propMesh(type){ const g=new THREE.Group(), m=c=>new THREE.MeshLambertMaterial({color:c});
  if(type==='cone'){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.6,10),m('#ff6a1a')); c.position.y=0.05; const s=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.19,0.08,10),m('#f4f4f4')); s.position.y=0.02; const b=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.06,0.42),m('#1b1b1b')); b.position.y=-0.32; g.add(c,s,b); }
  else if(type==='bin'){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.26,0.9,12),m('#2e6b3a')); const l=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.07,12),m('#1f4a28')); l.position.y=0.47; g.add(c,l); }
  else if(type==='crate'){ g.add(new THREE.Mesh(new THREE.BoxGeometry(0.8,0.8,0.8),m('#b48a52'))); const e=new THREE.Mesh(new THREE.BoxGeometry(0.82,0.12,0.82),m('#7a5a32')); g.add(e); }
  else { const s=new THREE.Mesh(new THREE.IcosahedronGeometry(0.35,1),m(pick(['#ff4fa3','#38e8ff','#ffd34d']))); g.add(s); const st=new THREE.Mesh(new THREE.TorusGeometry(0.35,0.04,6,20),m('#ffffff')); g.add(st); }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; } }); scene.add(g); return g; }
const PROP_INFO={cone:{r:0.3,h:0.35,name:'cone',bounce:0.3},bin:{r:0.33,h:0.45,name:'trash can',bounce:0.2},crate:{r:0.42,h:0.4,name:'crate',bounce:0.15},ball:{r:0.35,h:0.35,name:'beach ball',bounce:0.75}};
function addProp(type,x,z){ const I2=PROP_INFO[type]; const g=propMesh(type); const y=footY(x,z)+I2.h; g.position.set(x,y,z); PROPS.push({type,g,I:I2,p:g.position,v:new THREE.Vector3(),w:new THREE.Vector3(),awake:false,r:I2.r,name:I2.name}); }
function buildProps(){
  let n=0; for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++){ const d=districtOf(i,j), sp=SPECIAL[i+','+j]; if(sp==='stunt'||d==='harbor'||d==='suburb') continue; if(rng()<0.55){ const s=pick([[1,1],[1,-1],[-1,1],[-1,-1]]); addProp('bin',i*P+s[0]*(BLK/2-1.2)-s[0]*1.5,j*P+s[1]*(BLK/2-1.2)); n++; } }
  for(let k=0;k<9;k++){ const v=rng()<0.5, c=pick(LINES), t=R1(-L+20,L-20), side=pick([-1,1]); for(let q=0;q<3;q++){ const tt=t+q*2.2; addProp('cone',v?c+side*5:tt,v?tt:c+side*5); } }
  for(let k=0;k<12;k++) addProp('crate',R1(HARBOR_X+8,L-8),R1(L+16,SHORE-5));
  for(let k=0;k<6;k++) addProp('ball',R1(-L+30,HARBOR_X-20),R1(L+14,SHORE-8));
  for(let k=0;k<6;k++) addProp('crate',4*P+R1(-14,14),2*P+R1(-14,14));
}
const _qa=new THREE.Quaternion(), _va=new THREE.Vector3();
function kickProp(pr,vx,vz,up){ pr.v.set(vx,up,vz); pr.w.set(R1(-8,8),R1(-4,4),R1(-8,8)); pr.awake=true; sfx.tone(pr.type==='crate'?150:pr.type==='bin'?260:420,0.08,'triangle',0.05,0.6); }
function updateProps(dt){
  for(const pr of PROPS){
    if(pr===carry){ const fx=Math.sin(av.h), fz=Math.cos(av.h); pr.p.set(av.x+fx*0.45,av.y+1.25+pr.I.h*0.3,av.z+fz*0.45); pr.g.rotation.set(0,av.h,0); continue; }
    const dxp=pr.p.x-FX, dzp=pr.p.z-FZ, dp=Math.hypot(dxp,dzp); if(dp>90&&!pr.awake) continue;
    if(!onFoot&&dp<player.def.wid*0.6+pr.r+0.8&&pr.p.y<y+2){ const sp=Math.hypot(vel.x,vel.z); if(sp>1.5){ const nx=dxp/(dp||1), nz=dzp/(dp||1); kickProp(pr,vel.x*1.15+nx*3,vel.z*1.15+nz*3,2+sp*0.25); vel.multiplyScalar(0.985); } }
    else if(onFoot&&dp<pr.r+0.4&&!pr.awake&&av.spd>1){ kickProp(pr,dxp/dp*av.spd*0.9,dzp/dp*av.spd*0.9,1); }
    if(dp<60) for(const ai of AIS){ const ex=pr.p.x-ai.vis.x, ez=pr.p.z-ai.vis.z, de=Math.hypot(ex,ez); if(de<ai.len*0.5+pr.r&&ai.v>2) kickProp(pr,Math.sin(ai.vh)*ai.v*1.1+ex/de*2,Math.cos(ai.vh)*ai.v*1.1+ez/de*2,2+ai.v*0.2); }
    if(!pr.awake) continue;
    pr.v.y-=20*dt; pr.p.addScaledVector(pr.v,dt);
    const w=pr.w.length(); if(w>0.01){ _va.copy(pr.w).divideScalar(w); _qa.setFromAxisAngle(_va,w*dt); pr.g.quaternion.premultiply(_qa); }
    for(const b of walkNear(pr.p.x,pr.p.z,1)){ if(pr.p.y>b.h) continue; const hh=pushOut(pr.p.x,pr.p.z,pr.r,b); if(hh){ pr.p.x+=hh.x; pr.p.z+=hh.z; const vn=pr.v.x*hh.nx+pr.v.z*hh.nz; if(vn<0){ pr.v.x-=hh.nx*vn*1.6; pr.v.z-=hh.nz*vn*1.6; } } }
    if(pr.thrown){ for(const p of PEDS){ if(p.dead||p.x==null) continue; if(Math.hypot(p.x-pr.p.x,p.z-pr.p.z)<pr.r+0.45&&Math.abs(pr.p.y-(SW+1))<1.2){ hitPed(p,18); pr.v.multiplyScalar(-0.3); pr.thrown=false; } }
      for(const o of OFFICERS) if(!o.dead&&Math.hypot(o.x-pr.p.x,o.z-pr.p.z)<pr.r+0.45){ hitOfficer(o,18); pr.thrown=false; } }
    const gy=footY(pr.p.x,pr.p.z)+pr.r*0.9;
    if(pr.p.y<gy){ pr.p.y=gy; if(pr.v.y<-1.5) sfx.tone(130,0.05,'triangle',0.03); pr.v.y=-pr.v.y*pr.I.bounce; pr.v.x*=0.82; pr.v.z*=0.82; pr.w.multiplyScalar(0.8); if(Math.abs(pr.v.y)<0.6) pr.v.y=0; }
    if(pr.p.z>SHORE+1&&!onPierXZ(pr.p.x,pr.p.z)){ pr.v.multiplyScalar(0.9); if(pr.p.y<-0.4) pr.p.y=-0.4; }
    if(pr.v.lengthSq()<0.04&&pr.p.y<=gy+0.01){ pr.awake=false; pr.thrown=false; pr.w.set(0,0,0); }
  }
}
function nearProp(){ let b=null,bd=1.5; for(const pr of PROPS){ if(pr.type==='crate'&&pr.p.y>3) continue; const d=Math.hypot(pr.p.x-av.x,pr.p.z-av.z); if(d<bd){ bd=d; b=pr; } } return b; }
function pickProp(pr){ carry=pr; pr.awake=false; av.p.gesture('Interact',0.6); showToast('Press E or Attack to throw',1400); }
function throwProp(){ const pr=carry; if(!pr) return; carry=null; const fx=Math.sin(av.h), fz=Math.cos(av.h); pr.v.set(fx*13,4.5,fz*13); pr.w.set(R1(-9,9),R1(-3,3),R1(-9,9)); pr.awake=true; pr.thrown=true; av.p.gesture('Punch_Right',0.5); sfx.tone(300,0.08,'triangle',0.05,1.5); }
const THROW_INTER={label:()=>'Throw '+(carry?carry.name:''),act:()=>throwProp()};
// ---------- car doors, entering, carjacking ----------
let ENT=null, doorT=0, doorTarget=0; const ABANDONED=[];
function addDoor(d,color){ if(d===VEH.buggy||player.type==='buggy'||player.type==='bus'||(d&&d.bike)) { player.door=null; return; }
  const p0=d.parts[0], hgt=Math.min(0.62,p0[6]*0.95), hz=d.len*0.17;
  const piv=new THREE.Group(); piv.position.set(d.wid/2+0.015,p0[3],hz); const m=new THREE.Mesh(new THREE.BoxGeometry(0.06,hgt,1.15),new THREE.MeshPhongMaterial({color,shininess:70})); m.position.set(0.03,0,-0.575); m.castShadow=true;
  const win=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.45,0.95),new THREE.MeshPhongMaterial({color:'#22344a',shininess:90})); win.position.set(0.02,hgt/2+0.22,-0.6); piv.add(m,win); player.body.add(piv); player.door=piv; }
function doorWorld(px,pz,h,d){ const [ox,oz]=rot(h,d.wid/2+0.75,d.len*0.17-0.75); return [px+ox,pz+oz]; }
function nearAI(){ let best=null,bd=3.4; for(const ai of AIS){ if(ai.v>5) continue; const [dx,dz]=doorWorld(ai.vis.x,ai.vis.z,ai.vh,ai.def); const d=Math.min(Math.hypot(dx-av.x,dz-av.z),Math.hypot(ai.vis.x-av.x,ai.vis.z-av.z)-1); if(d<bd){ bd=d; best={kind:'ai',ai}; } }
  for(const m of ABANDONED){ const d=Math.hypot(m.position.x-av.x,m.position.z-av.z); if(d<bd+0.4){ bd=d; best={kind:'empty',m}; } } return best; }
function startEnter(){ if(ENT||HPS.dead) return; const [dx,dz]=doorWorld(pos.x,pos.z,heading,player.def); ENT={kind:'own',t:0,ph:'walk',tx:dx,tz:dz,cx:pos.x,cz:pos.z}; av.auto=true; if(carry){ carry.awake=true; carry=null; } }
function startJack(J){ if(ENT||HPS.dead) return; let cx,cz,h,d;
  if(J.kind==='ai'){ J.ai.frozen=true; cx=J.ai.vis.x; cz=J.ai.vis.z; h=J.ai.vh; d=J.ai.def; } else { cx=J.m.position.x; cz=J.m.position.z; h=J.m.rotation.y; d=VEH[J.m.userData.type]; }
  const [dx,dz]=doorWorld(cx,cz,h,d); ENT={kind:J.kind,J,t:0,ph:'walk',tx:dx,tz:dz,cx,cz,h,d}; av.auto=true; if(carry){ carry.awake=true; carry=null; } }
function autoMove(dt){ const E=ENT; if(!E){ av.auto=false; return; } E.t+=dt;
  if(E.ph==='walk'){ const dx=E.tx-av.x, dz=E.tz-av.z, d=Math.hypot(dx,dz); if(d>0.2&&E.t<2.2){ const sp=Math.min(3.4,d*4); av.x+=dx/d*sp*dt; av.z+=dz/d*sp*dt; av.h=angLerp(av.h,Math.atan2(dx,dz),1-Math.exp(-12*dt)); av.p.anim(sp,dt); }
    else { E.ph='open'; E.t=0; av.h=Math.atan2(E.cx-av.x,E.cz-av.z); av.p.gesture('Interact',0.7); if(E.kind==='own') doorTarget=1;
      if(E.kind==='ai'){ const v=makePerson({model:pick(PED_POOL)}); scene.add(v.g); const [ox,oz]=rot(E.h,E.d.wid/2+1.6,0); const vic={P:v,x:E.cx+ox,z:E.cz+oz,t:7,fight:Math.random()<0.25}; v.g.position.set(vic.x,footY(vic.x,vic.z),vic.z); v.gesture('HitRecieve',0.6); VICTIMS.push(vic); say({key:vic,fn:()=>({x:vic.x,y:2.3,z:vic.z})},pick(['Hey! That’s my car!','Are you kidding me?!','Get out of my car!']),2.5); sfx.thud(); if(Math.random()<0.6) addHeat(1,'Carjacking reported'); } } }
  else if(E.ph==='open'){ av.p.anim(0,dt); if(E.t>0.5){ E.ph='in'; E.t=0; } }
  else if(E.ph==='in'){ const k=Math.min(1,E.t/0.35); av.x=lerp(av.x,E.cx,k*0.3); av.z=lerp(av.z,E.cz,k*0.3); av.p.anim(0,dt); if(E.t>0.35){ finishEnter(); } }
  av.p.g.position.set(av.x,av.y,av.z); av.p.g.rotation.y=av.h; speedAbs=0; }
function finishEnter(){ const E=ENT; ENT=null; av.auto=false;
  if(E.kind!=='own'){ const old=new THREE.Mesh(vparts(effDef(player.type),player.color||PCOL[player.type],true,true),M.phong); old.position.set(pos.x,0,pos.z); old.rotation.y=heading; old.castShadow=true; old.userData={type:player.type,color:player.color}; scene.add(old); ABANDONED.push(old);
    let type,color,x,z,h; if(E.kind==='ai'){ const ai=E.J.ai; type=ai.type; color=ai.color; x=ai.vis.x; z=ai.vis.z; h=ai.vh; scene.remove(ai.mesh); AIS.splice(AIS.indexOf(ai),1); setTimeout(spawnOneAI,8000); }
    else { const m=E.J.m; type=m.userData.type; color=m.userData.color; x=m.position.x; z=m.position.z; h=m.rotation.y; scene.remove(m); m.geometry.dispose(); ABANDONED.splice(ABANDONED.indexOf(m),1); }
    setVehicle(type,color); placeCar(x,z,h); }
  doorTarget=1; setTimeout(()=>{ doorTarget=0; },250); enterCar(); }
function exitCarNow(){ onFoot=true; av.p.g.visible=true; setControlLabels(); }
function spawnOneAI(){ const r=Math.random(), type=r<0.5?'coupe':r<0.68?'taxi':r<0.86?'van':'bus', def=VEH[type];
  const color=type==='taxi'?'#f7c600':type==='bus'?pick(['#2e86ab','#c0392b','#27ae60']):pick(CARCOL);
  const mesh=new T.Mesh(vparts(def,color,true,true),M.phong); mesh.castShadow=true; scene.add(mesh);
  const ai={type,color,def,mesh,len:def.len,wid:def.wid,lane:type==='bus'?3.3:3.1,a:0,b:0,dx:1,dz:0,t:0,v:0,vmax:type==='bus'?R1(9,11):R1(11,15.5),cur:new T.Vector3(),vis:new T.Vector3(),vh:0,honk:0,circ:type==='bus'?[-4,-1.3,1.3,4]:[-def.len*0.27,def.len*0.27]};
  for(let tries=0;tries<80;tries++){ ai.a=RI(0,NL-1); ai.b=RI(0,NL-1); const dd=pick(validDirs(ai.a,ai.b)); ai.dx=dd[0]; ai.dz=dd[1]; ai.t=R1(10,P-18); aiPos(ai,ai.cur); if(Math.hypot(ai.cur.x-FX,ai.cur.z-FZ)>90) break; }
  ai.vis.copy(ai.cur); ai.vh=Math.atan2(ai.dx,ai.dz); mesh.position.copy(ai.vis); mesh.rotation.y=ai.vh; AIS.push(ai); }
const VICTIMS=[];
function updateVictims(dt){ for(let i=VICTIMS.length-1;i>=0;i--){ const v=VICTIMS[i]; v.t-=dt; const dx=v.x-av.x, dz=v.z-av.z, d=Math.hypot(dx,dz)||1; let sp=5;
    if(v.fight&&onFoot&&d>1.1){ v.x-=dx/d*4.5*dt; v.z-=dz/d*4.5*dt; v.P.g.rotation.y=Math.atan2(-dx,-dz); } else if(v.fight&&onFoot){ sp=0; v.atk=(v.atk||0)-dt; if(v.atk<=0){ v.atk=1; v.P.gesture('Punch_Right',0.6); hurtPlayer(6,1); } }
    else { v.x+=dx/d*sp*dt; v.z+=dz/d*sp*dt; v.P.g.rotation.y=Math.atan2(dx,dz); }
    v.P.g.position.set(v.x,footY(v.x,v.z),v.z); v.P.anim(sp,dt); if(v.t<=0){ scene.remove(v.P.g); VICTIMS.splice(i,1); } } }
// ---------- robbery & gun shop ----------
let ROB=null;
const ROB_SPOTS={cafe:[0,-6+3.9],clothes:[5.5,-7+3.5],arcade:[6.5,3.5-1.6],club:[22/2-3.5,2],arms:[0,-6+3.4]};
function addRobberies(){ for(const id in ROB_SPOTS){ const I=INTERIORS[id]; if(!I) continue; const [ox,oz]=ROB_SPOTS[id];
  INTER.unshift({where:id,mode:'foot',x:I.cx+ox,z:I.cz+oz,r:2.4,cond:()=>weaponOut()&&!ROB&&!(state.robbed[id]>simTime),label:()=>'Rob the till',act:()=>startRob(id)}); } }
function startRob(id){ const I=INTERIORS[id]; ROB={id,t:0,need:7,x:av.x,z:av.z,amount:RI(250,700)}; $('race').style.display='block'; av.p.gesture('Idle_Gun_Pointing',7);
  const clerk=NPCS.find(n=>n.where===id&&n.name); if(clerk) clerk.p.gesture('HitRecieve',7); showToast('Keep your weapon on the clerk…',2000); sfx.tone(880,0.4,'square',0.06); addHeat(1,'Silent alarm triggered'); }
function updateRob(dt){ if(!ROB) return; if(!indoor||indoor.id!==ROB.id||Math.hypot(av.x-ROB.x,av.z-ROB.z)>3.5||HPS.dead){ ROB=null; $('race').style.display='none'; showToast('Robbery abandoned',1500); return; }
  ROB.t+=dt; $('raceTime').textContent=Math.round(ROB.t/ROB.need*100)+'%'; $('raceCp').textContent='Emptying the till. Stay close to the counter.';
  if(ROB.t>=ROB.need){ const a=ROB.amount, id=ROB.id; ROB=null; $('race').style.display='none'; state.robbed[id]=simTime+420; addCash(a,'Robbery'); setWanted(Math.max(wanted,2)); showToast('The cops are on their way!',2200); } }
SHOP_INFO.arms={name:'Lumen Arms',col:'#b23a3a',ic:'W'}; SPECIAL['2,0']='arms'; SNAME.arms='Lumen Arms'; signMat('Lumen Arms','#1a1a1a','#ff5a4a');
SHOP_BUILD.arms=(cx,cz)=>{ SHOP_DOORS.arms=shopFront(cx,cz,0,1,16,10,7,'mid5',null,'s_Lumen Arms','#7a1f1f','#ffd9c8'); midBuilding(cx,cz-10,30,16,R1(14,24),0,-1,'mid'+RI(0,7)); };
function buildArmsInterior(){ const I=room('arms','Lumen Arms',6,16,12,'#3a3a3a','#bdbdb8'), {cx,cz,D}=I, bz=cz-D/2;
  box('lam','#2b2b2b',cx,0,bz+2.4,9,1.1,1.1); box('lam','#555',cx,1.1,bz+2.4,9.2,0.06,1.3); wb(cx,bz+2.4,9.2,1.3);
  box('lam','#6b5a48',cx,0.9,bz+0.25,12,2.6,0.12); for(let i=0;i<6;i++){ box('lam','#111',cx-5+i*2,1.6+(i%2)*0.9,bz+0.35,1.4,0.18,0.08); box('lam','#111',cx-5.4+i*2,1.45+(i%2)*0.9,bz+0.35,0.15,0.3,0.08); }
  put('s_Lumen Arms','plane',null,cx,3.9,bz+0.23,5,1.2,1,0);
  npc({name:'Gunsmith',model:'m_farmer',where:'arms',x:cx,z:bz+1.4,h:0});
  addInter({where:'arms',x:cx,z:bz+3.4,r:2.2,label:()=>'Buy weapons',act:armsMenu}); plant(cx+7,cz+4.5); }
function armsMenu(){ const o=[], w=state.weapons;
  if(!w.bat) o.push({label:'Baseball bat',price:60,act:()=>{ if(spend(60)){ w.bat=true; equip('bat'); armsMenu(); } }});
  if(!w.pistol) o.push({label:'Pistol + 24 rounds',price:400,act:()=>{ if(spend(400)){ w.pistol=true; state.ammo.pistol+=24; equip('pistol'); armsMenu(); } }}); else o.push({label:'Pistol ammo x24',price:60,act:()=>{ if(spend(60)){ state.ammo.pistol+=24; updateHealthHUD(); armsMenu(); } }});
  if(!w.smg) o.push({label:'SMG + 60 rounds',price:1200,act:()=>{ if(spend(1200)){ w.smg=true; state.ammo.smg+=60; equip('smg'); armsMenu(); } }}); else o.push({label:'SMG ammo x60',price:150,act:()=>{ if(spend(150)){ state.ammo.smg+=60; updateHealthHUD(); armsMenu(); } }});
  o.push({label:'Body armor',price:250,disabled:HPS.armor>=100,act:()=>{ if(spend(250)){ HPS.armor=100; updateHealthHUD(); armsMenu(); } }});
  o.push({label:'First aid kit',price:80,disabled:HPS.hp>=100,act:()=>{ if(spend(80)){ HPS.hp=100; updateHealthHUD(); armsMenu(); } }});
  o.push({label:'Done',act:closeDialog}); openDialog('Lumen Arms','Cash only. No refunds.',o); }
// ---------- per-frame ----------
let lastAtk=false, lastWpn=false;
function updateGTA(dt){
  atkCool-=dt; for(let i=PEND.length-1;i>=0;i--){ PEND[i].t-=dt; if(PEND[i].t<=0){ const f=PEND[i].fn; PEND.splice(i,1); f(); } }
  for(let i=tracers.length-1;i>=0;i--){ const l=tracers[i]; l.userData.t-=dt; l.material.opacity=Math.max(0,l.userData.t/0.08); if(l.userData.t<=0){ scene.remove(l); l.geometry.dispose(); tracers.splice(i,1); } }
  if(keys.attack&&!lastAtk) attack(); lastAtk=keys.attack; if(keys.weapon&&!lastWpn) cycleWeapon(); lastWpn=keys.weapon;
  if(curW==='smg'&&keys.attack&&atkCool<=0) attack();
  if(HPS.regen>0) HPS.regen-=dt; else if(HPS.hp<40&&!HPS.dead){ HPS.hp=Math.min(40,HPS.hp+dt*2); updateHealthHUD(); }
  // door anim
  if(player.door){ doorT=lerp(doorT,doorTarget,Math.min(1,dt*9)); player.door.rotation.y=-doorT*1.15; }
  updateOfficers(dt); updateVictims(dt); updatePickups(dt); updateProps(dt); updateRob(dt);
  for(let i=ABANDONED.length-1;i>=0;i--){ const m=ABANDONED[i]; if(Math.hypot(m.position.x-FX,m.position.z-FZ)>320){ scene.remove(m); m.geometry.dispose(); ABANDONED.splice(i,1); } }   // each left car has its own geometry: free it
}
// mouse click to attack (desktop)
let clickD=null; canvas.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'&&e.button===0) clickD={x:e.clientX,y:e.clientY,t:performance.now()}; });
canvas.addEventListener('pointerup',e=>{ if(clickD&&e.pointerType==='mouse'&&Math.hypot(e.clientX-clickD.x,e.clientY-clickD.y)<6&&performance.now()-clickD.t<350&&onFoot) attack(); clickD=null; });
