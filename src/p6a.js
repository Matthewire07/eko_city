// ---------------- audio ----------------
const sfx={ctx:null,muted:false,
  init(){ if(this.ctx){ if(this.ctx.state==='suspended') this.ctx.resume(); return; } try{
    const C=new (window.AudioContext||window.webkitAudioContext)(); this.ctx=C;
    const master=C.createGain(); master.gain.value=0.8; master.connect(C.destination); this.master=master;
    const o1=C.createOscillator(); o1.type='sawtooth'; const o2=C.createOscillator(); o2.type='square';
    const f=C.createBiquadFilter(); f.type='lowpass'; f.frequency.value=500; f.Q.value=2;
    const g=C.createGain(); g.gain.value=0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(master); o1.start(); o2.start(); this.eng={o1,o2,f,g};
    const buf=C.createBuffer(1,C.sampleRate*2,C.sampleRate), dd=buf.getChannelData(0); for(let i=0;i<dd.length;i++) dd[i]=Math.random()*2-1;
    const mkNoise=(type,fq,q)=>{ const s=C.createBufferSource(); s.buffer=buf; s.loop=true; const b=C.createBiquadFilter(); b.type=type; b.frequency.value=fq; b.Q.value=q; const gg=C.createGain(); gg.gain.value=0; s.connect(b); b.connect(gg); gg.connect(master); s.start(); return gg; };
    this.rain=mkNoise('bandpass',1800,0.6); this.skid=mkNoise('bandpass',900,3);
  }catch(e){ this.ctx=null; } },
  tone(freq,dur,type='sine',vol=0.2,slide=0,delay=0){ if(!this.ctx||this.muted) return; const C=this.ctx,t=C.currentTime+delay; const o=C.createOscillator(), g=C.createGain(); o.type=type; o.frequency.setValueAtTime(freq,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,freq*slide),t+dur); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol),t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t+dur+0.05); },
  horn(){ this.tone(370,0.45,'square',0.1); this.tone(466,0.45,'square',0.08); },
  honk(){ this.tone(440,0.22,'square',0.04); this.tone(554,0.22,'square',0.03); },
  coin(){ this.tone(988,0.09,'square',0.07); this.tone(1319,0.25,'square',0.07,0,0.08); },
  cp(){ [660,880,1100].forEach((f,i)=>this.tone(f,0.18,'triangle',0.15,0,i*0.09)); },
  thud(){ this.tone(110,0.3,'sine',0.35,0.4); },
  crash(h){ this.tone(80,0.25,'sawtooth',Math.min(0.25,h*0.02),0.5); this.tone(200,0.12,'square',Math.min(0.12,h*0.01),0.3); },
  beep(f){ this.tone(f,0.22,'square',0.1); },
  update(){ if(!this.ctx) return; const t=this.ctx.currentTime; this.master.gain.setTargetAtTime(this.muted?0:0.8,t,0.05);
    const gears=[0,8,15,23,31,40,62]; let gi=1; while(gi<gears.length-1&&speedAbs>gears[gi]) gi++; const rpm=clamp((speedAbs-gears[gi-1])/(gears[gi]-gears[gi-1]),0,1);
    const fq=48+rpm*95+gi*6+(boosting?20:0);
    this.eng.o1.frequency.setTargetAtTime(fq,t,0.05); this.eng.o2.frequency.setTargetAtTime(fq*0.5,t,0.05);
    this.eng.f.frequency.setTargetAtTime(350+rpm*900+(keys.up?400:0),t,0.08);
    this.eng.g.gain.setTargetAtTime(onFoot?0:0.03+(keys.up?0.03:0)+rpm*0.012,t,0.1);
    this.rain.gain.setTargetAtTime(rainAmt*0.08,t,0.3);
    this.skid.gain.setTargetAtTime(skidding?0.06:0,t,0.05); }
};

// ---------------- environment ----------------
let tod=0.71, todMode='auto', weather='clear', night=0, rainAmt=0, fogAmt=0;
const PRESET={morning:0.33,sunset:0.735,night:0.95};
const SKY={dayTop:col('#3f9bd8'),dayHor:col('#d6eef2'),duskTop:col('#4b2a7a'),duskHor:col('#ff7a59'),nightTop:col('#0a0820'),nightHor:col('#2a1840'),rainTop:col('#5e6872'),rainHor:col('#8a939b'),fogHor:col('#b8c1c8')};
const _top=new T.Color(), _hor=new T.Color(), _tc=new T.Color();
function updateEnv(dt){
  if(todMode==='auto') tod=(tod+dt/600)%1;
  rainAmt=lerp(rainAmt,weather==='rain'?1:0,Math.min(1,dt*0.8)); fogAmt=lerp(fogAmt,weather==='fog'?1:0,Math.min(1,dt*0.8));
  const a=(tod-0.25)*TAU, elev=Math.sin(a), sd=_v1.set(Math.cos(a)*0.8,elev,0.5).normalize();
  night=smooth(0.06,-0.16,elev);
  if(elev>0.28){ _top.copy(SKY.dayTop); _hor.copy(SKY.dayHor); }
  else if(elev>0){ const t=elev/0.28; _top.copy(SKY.duskTop).lerp(SKY.dayTop,t); _hor.copy(SKY.duskHor).lerp(SKY.dayHor,t); }
  else if(elev>-0.2){ const t=(elev+0.2)/0.2; _top.copy(SKY.nightTop).lerp(SKY.duskTop,t); _hor.copy(SKY.nightHor).lerp(SKY.duskHor,t); }
  else { _top.copy(SKY.nightTop); _hor.copy(SKY.nightHor); }
  const br=1-night*0.85;
  if(rainAmt>0.01){ _top.lerp(_tc.copy(SKY.rainTop).multiplyScalar(br),rainAmt*0.85); _hor.lerp(_tc.copy(SKY.rainHor).multiplyScalar(br),rainAmt*0.85); }
  if(fogAmt>0.01){ _hor.lerp(_tc.copy(SKY.fogHor).multiplyScalar(br),fogAmt*0.9); _top.lerp(_tc.copy(SKY.fogHor).multiplyScalar(br),fogAmt*0.7); }
  const wx=Math.max(rainAmt,fogAmt);
  skyU.top.value.copy(_top); skyU.hor.value.copy(_hor); skyU.sunDir.value.copy(sd);
  skyU.sunCol.value.set(elev>0.2?'#fff2dc':'#ffb070'); skyU.sunVis.value=smooth(-0.08,0.02,elev)*(1-0.9*wx);
  skyU.moonVis.value=night*(1-0.9*wx); skyU.stars.value=night*(1-wx);
  scene.fog.color.copy(_hor); renderer.setClearColor(_hor);
  scene.fog.near=lerp(lerp(220,70,rainAmt),18,fogAmt); scene.fog.far=lerp(lerp(1000,420,rainAmt),190,fogAmt);
  const daySun=smooth(-0.04,0.18,elev);
  if(elev>-0.04){ sun.color.set(elev>0.25?'#fff1dc':'#ffb46b'); sun.intensity=daySun*0.95*(1-0.65*rainAmt)*(1-0.5*fogAmt); _v2.copy(sd); }
  else { sun.color.set('#8ea6ff'); sun.intensity=0.24*night*(1-0.5*rainAmt); _v2.copy(sd).negate(); }
  sunFollow();
  hemi.intensity=lerp(0.72,0.28,night)*(1-0.15*rainAmt); hemi.color.set(night>0.5?'#5a6d9c':'#cfe6ff');
  const lit=envLit=smooth(0,0.6,night+rainAmt*0.25);
  M.neon.color.setScalar(lerp(0.5,1.0,lit));
  for(const e of emissiveMats) e.m.emissiveIntensity=e.base+lit*e.k;
  const g=lerp(0.62,1.0,lit); M.glow.color.setRGB(g,g,g);
  LAMPHEADS.material.color.set(lit>0.3?'#fff1c4':'#9a978c');
  POOLS.material.opacity=lit*0.55; headSpot.intensity=lit*1.8; BEAM.m.opacity=lit*0.18;
  cloudMat.emissiveIntensity=0.15*(1-night)+0.02; cloudMat.color.set(rainAmt>0.5?'#c9ced3':'#ffffff');
  WATER.material.color.set(night>0.5?'#173a52':'#1f9fb0');
  if(indoor){ hemi.intensity=0.95; hemi.color.set('#fff6ea'); sun.intensity=Math.max(sun.intensity,0.45); scene.fog.near=300; scene.fog.far=1200; }
}

// ---------------- camera ----------------
let camMode=0, orbitA=0; const camPos=new T.Vector3(SPAWN.x,6,SPAWN.z+12), camLook=new T.Vector3(SPAWN.x,1,SPAWN.z);
function updateCamera(dt){
  if(photo){ photoCam(dt); return; }
  if(camExtra(dt)) return;
  if(onFoot){ avatarCamera(dt); return; }
  const d=player.def; _f.set(Math.sin(heading),0,Math.cos(heading));
  const spd=Math.max(0,vel.dot(_f));
  camera.fov=lerp(camera.fov,baseFov+(boosting?10:0)+spd*0.12,Math.min(1,dt*4)); camera.updateProjectionMatrix();
  if(camMode===2){ camPos.set(pos.x+_f.x*0.2,y+d.eye,pos.z+_f.z*0.2); camLook.set(pos.x+_f.x*20,y+d.eye-0.6,pos.z+_f.z*20); }
  else if(camMode===3){ orbitA+=dt*0.25; _v2.set(pos.x+Math.sin(orbitA)*15,y+5.5,pos.z+Math.cos(orbitA)*15); camPos.lerp(_v2,1-Math.exp(-4*dt)); camLook.lerp(_v3.set(pos.x,y+1.2,pos.z),1-Math.exp(-8*dt)); }
  else { const far=camMode===1, back=(far?19:10)+spd*(far?0.12:0.09), up=(far?11:4.3)+spd*0.02;
    if(simTime-IN.lastDrag>1.6) IN.carYaw=angLerp(IN.carYaw,0,1-Math.exp(-3*dt)); const cyw=heading+IN.carYaw, bz=back*IN.zoom;
    _v2.set(pos.x-Math.sin(cyw)*bz,y+up*IN.zoom,pos.z-Math.cos(cyw)*bz);
    for(let k=0;k<8;k++){ if(!insideBlocker(_v2.x,_v2.z,_v2.y)) break; _v2.x=lerp(_v2.x,pos.x,0.25); _v2.z=lerp(_v2.z,pos.z,0.25); }
    camPos.lerp(_v2,1-Math.exp(-5*dt)); camLook.lerp(_v3.set(pos.x+_f.x*5,y+1.3,pos.z+_f.z*5),1-Math.exp(-9*dt)); }
  camera.position.copy(camPos);
  if(shake>0){ camera.position.x+=(Math.random()-0.5)*shake; camera.position.y+=(Math.random()-0.5)*shake; shake=Math.max(0,shake-dt*2.5); }
  camera.lookAt(camLook); sky.position.copy(camera.position);
}

// ---------------- particles ----------------
let fountainPts=null, smokePts=null, rainLines=null; const FP=[], SP=[];
function buildParticles(){
  const fN=260, fg=new T.BufferGeometry(); fg.setAttribute('position',new T.BufferAttribute(new Float32Array(fN*3),3));
  fountainPts=new T.Points(fg,new T.PointsMaterial({color:'#d6efff',size:0.35,transparent:true,opacity:0.85,depthWrite:false})); fountainPts.frustumCulled=false; scene.add(fountainPts);
  const F=FOUNTAINS[0]||{x:0,y:4,z:0};
  for(let i=0;i<fN;i++) FP.push({x:F.x,y:F.y-R1(0,4),z:F.z,vx:0,vy:0,vz:0,F});
  const sN=SMOKERS.length*36, sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(new Float32Array(Math.max(1,sN)*3),3));
  smokePts=new T.Points(sg,new T.PointsMaterial({map:PUFF_TEX,color:'#cfcfcf',size:9,transparent:true,opacity:0.45,depthWrite:false})); smokePts.frustumCulled=false; scene.add(smokePts);
  SMOKERS.forEach(s=>{ for(let i=0;i<36;i++) SP.push({s,x:s.x,y:s.y+i*1.2,z:s.z,t:i/36*12}); });
  const rN=1800, rg=new T.BufferGeometry(); rg.setAttribute('position',new T.BufferAttribute(new Float32Array(rN*6),3));
  rainLines=new T.LineSegments(rg,new T.LineBasicMaterial({color:'#b8c8d8',transparent:true,opacity:0,depthWrite:false})); rainLines.frustumCulled=false; scene.add(rainLines);
  rainLines.userData.d=[]; for(let i=0;i<rN;i++) rainLines.userData.d.push([R1(-45,45),R1(-10,40),R1(-45,45)]);
}
function updateParticles(dt){
  const fa=fountainPts.geometry.attributes.position;
  FP.forEach((p,i)=>{ p.vy-=12*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
    if(p.y<SW+0.8){ const a=R1(0,TAU), r=R1(0.6,1.7); p.x=p.F.x; p.y=p.F.y; p.z=p.F.z; p.vx=Math.cos(a)*r; p.vz=Math.sin(a)*r; p.vy=R1(5,8); }
    fa.setXYZ(i,p.x,p.y,p.z); });
  fa.needsUpdate=true;
  const sa=smokePts.geometry.attributes.position;
  SP.forEach((p,i)=>{ p.t+=dt; p.y+=3*dt; p.x+=2.2*dt; p.z+=0.6*dt; if(p.t>12){ p.t=0; p.x=p.s.x; p.y=p.s.y; p.z=p.s.z; } sa.setXYZ(i,p.x,p.y,p.z); });
  sa.needsUpdate=true;
  rainLines.material.opacity=0.5*rainAmt; rainLines.visible=rainAmt>0.03;
  if(rainLines.visible){ const ra=rainLines.geometry.attributes.position, D=rainLines.userData.d, cx=camera.position.x, cy=camera.position.y, cz=camera.position.z;
    for(let i=0;i<D.length;i++){ const p=D[i]; p[1]-=36*dt; if(p[1]<-12){ p[1]=R1(25,40); p[0]=R1(-45,45); p[2]=R1(-45,45); }
      const x=cx+p[0], yy=cy+p[1], z=cz+p[2]; ra.setXYZ(i*2,x,yy,z); ra.setXYZ(i*2+1,x+0.12,yy+1.1,z); }
    ra.needsUpdate=true; }
}

// ---------------- world animation ----------------
const _rp=[0,0], _rp2=[0,0];
let trainS=0;
function drawScreen(){
  if(!SCREEN) return; const g=SCREEN.g, w=512, h=256, t=simTime, k=Math.floor(t/6)%3;
  g.fillStyle=`hsl(${(t*18)%360},65%,32%)`; g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,0.07)'; for(let i=-2;i<10;i++) g.fillRect(((i*70+t*60)%640)-80,0,30,h);
  g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle';
  const F=(s,wt=700)=>`${wt} ${s}px "Chakra Petch", "Trebuchet MS", sans-serif`;
  if(k===0){ g.font=F(70); g.fillText('Port Lumen',w/2,105); g.font=F(30,600); g.fillText('Welcome downtown',w/2,170); }
  else if(k===1){ const hh=Math.floor(tod*24), mm=Math.floor((tod*24-hh)*60); g.font=F(88); g.fillText((hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm,w/2,110); g.font=F(30,600); g.fillText(weather==='rain'?'Rain tonight':weather==='fog'?'Fog advisory':'Clear skies',w/2,185); }
  else { g.font=F(56); g.fillText('Race the city',w/2,105); g.font=F(28,600); g.fillText('10 checkpoints, one best time',w/2,170); }
  SCREEN.t.needsUpdate=true;
}
let frameN=0;
function updateWorld(dt){
  frameN++;
  M.blink.color.set((simTime%1.4)<0.25?'#ff2a2a':'#3a0808');
  if(FERRIS){ FERRIS.a+=dt*0.12; FERRIS.grp.rotation.z=FERRIS.a;
    GONDOLAS.forEach((m,k)=>{ const a=k/16*TAU+FERRIS.a; m.position.set(FERRIS.x+Math.cos(a)*FERRIS.r,FERRIS.y+Math.sin(a)*FERRIS.r,FERRIS.z); m.rotation.z=Math.sin(simTime*1.3+k)*0.05; }); }
  if(CAROUSEL) CAROUSEL.rotation.y+=dt*0.5;
  for(const t of TURBINES) t.g.rotation.z+=dt*t.sp;
  if(SCULPT){ SCULPT.rotation.y+=dt*0.4; SCULPT.rotation.x=Math.sin(simTime*0.3)*0.3; }
  if(BEAM) BEAM.g.rotation.y+=dt*0.8;
  trainS+=dt*(MONO_ST.length?monoSpeed(dt):14);
  TRAIN.forEach((m,k)=>{ const s=trainS-k*10.6; railPoint(s,_rp); railPoint(s+1,_rp2); m.position.set(_rp[0],RAIL.Y+1.25,_rp[1]); m.rotation.y=Math.atan2(_rp2[0]-_rp[0],_rp2[1]-_rp[1]); });
  { const a=simTime*0.09; PLANE.position.set(Math.sin(a)*650,240,-100+Math.cos(a)*650); PLANE.rotation.set(0,a+HP,-0.18,'YXZ'); PLANE_BLINK.visible=(simTime%1.2)<0.15; }
  { const a=simTime*0.22; HELI.position.set(Math.sin(a)*120,95+Math.sin(simTime*0.5)*4,-40+Math.cos(a)*120); HELI.rotation.set(0.08,a+HP,-0.15,'YXZ'); ROTOR.rotation.y+=dt*30; }
  for(const b of BALLOONS){ b.g.position.x+=b.sp*dt; if(b.g.position.x>900) b.g.position.x=-900; b.g.position.y+=Math.sin(simTime*0.3+b.ph)*0.02; }
  for(const c of CLOUDS){ c.position.x+=dt*3; if(c.position.x>1400) c.position.x=-1400; }
  for(const b of BOATS){
    if(b.paddle){ b.paddle.forEach((m,k)=>{ const a=simTime*0.15+k*TAU/3; m.position.set(LAKE.x+Math.sin(a)*8,SW+0.15,LAKE.z+Math.cos(a)*8); m.rotation.y=a+HP; }); continue; }
    if(b.speed){ const a=simTime*0.3; b.g.position.set(b.cx+Math.sin(a)*b.r,-0.7+Math.sin(simTime*3)*0.08,b.cz+Math.cos(a)*b.r); b.g.rotation.set(-0.06,a+HP,0,'YXZ'); continue; }
    b.g.position.y=-0.9+Math.sin(simTime*1.1+b.ph)*0.25; b.g.rotation.z=Math.sin(simTime*0.8+b.ph)*0.06; b.g.rotation.x=Math.sin(simTime*0.6+b.ph)*0.04;
  }
  if(SHIP){ SHIP.position.y=Math.sin(simTime*0.4)*0.15; SHIP.rotation.x=Math.sin(simTime*0.33)*0.006; }
  const hrs=tod*24; for(const c of CLOCKS){ c.hp.rotation.z=-(hrs%12)/12*TAU; c.mp.rotation.z=-(hrs%1)*TAU; }
  if(frameN%4===0) drawScreen();
  if(quality!=='low'||frameN%3===0){
    const pa=WATER.geometry.attributes.position, base=WATER.userData.base, t=simTime;
    for(let i=0;i<pa.count;i++){ const x=base[i*3], z=base[i*3+2]; pa.setY(i,Math.sin(x*0.045+t*1.3)*0.22+Math.sin(z*0.06-t*0.9)*0.18+Math.sin((x+z)*0.11+t*2)*0.06); }
    pa.needsUpdate=true; }
}

// ---------------- minimap ----------------
const MAP={minX:-L-70,maxX:L+70,minZ:-L-70,maxZ:PIER_END+30,s:1.4,c:null};
function buildMinimap(){
  const W=Math.ceil((MAP.maxX-MAP.minX)*MAP.s), H=Math.ceil((MAP.maxZ-MAP.minZ)*MAP.s), c=mkC(W,H), g=c.getContext('2d');
  const X=x=>(x-MAP.minX)*MAP.s, Z=z=>(z-MAP.minZ)*MAP.s, S=v=>v*MAP.s;
  g.fillStyle='#93b97d'; g.fillRect(0,0,W,H);
  g.fillStyle='#5aa6cc'; g.fillRect(0,Z(SHORE),W,H);
  g.fillStyle='#ecd9a6'; g.fillRect(0,Z(L),W,S(SHORE-L));
  g.fillStyle='#b9b9b2'; g.fillRect(X(HARBOR_X),Z(L),S(L-HARBOR_X),S(SHORE-L));
  g.fillStyle='#565b63'; g.fillRect(X(-L),Z(-L),S(2*L),S(2*L));
  const DC={downtown:'#c4d2e4',midtown:'#d8cdbd',old:'#ebc9a2',suburb:'#cfe0b8',harbor:'#bdb6aa',beachfront:'#f0e2c4'}, SC={plaza:'#eee6d6',lake:'#8cc56d',stadium:'#d5c2e8',market:'#e3c08f',gas:'#f2c48a',playground:'#9fd07c',stunt:'#6f747c'};
  for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++){ const sp=SPECIAL[i+','+j]; g.fillStyle=sp?(SC[sp]||'#f3d9a0'):DC[districtOf(i,j)]; g.fillRect(X(i*P-BLK/2),Z(j*P-BLK/2),S(BLK),S(BLK)); }
  g.fillStyle='#5aa6cc'; g.beginPath(); g.arc(X(LAKE.x),Z(LAKE.z),S(LAKE.r),0,TAU); g.fill();
  g.fillStyle='#a07e5a'; g.fillRect(X(PIER_X-PIER_W/2),Z(SHORE-3),S(PIER_W),S(PLAT_Z0-SHORE+3)); g.fillRect(X(PIER_X-PLAT_HW),Z(PLAT_Z0),S(PLAT_HW*2),S(PIER_END-PLAT_Z0));
  g.fillStyle='#e3b13a'; for(const r of RAMPS) g.fillRect(X(r.x)-3,Z(r.z)-3,6,6);
  g.strokeStyle='#22b3b3'; g.lineWidth=3; g.beginPath(); RAIL.pts.forEach((p,i)=>i?g.lineTo(X(p[0]),Z(p[1])):g.moveTo(X(p[0]),Z(p[1]))); g.closePath(); g.stroke();
  MAP.c=c;
}
const miniCv=$('mini'), miniG=miniCv.getContext('2d');
function drawMinimap(){
  const W=miniCv.width, R=W/2, ppm=W/300, th=FH-Math.PI, c=Math.cos(th), s=Math.sin(th), g=miniG;
  g.save(); g.clearRect(0,0,W,W); g.beginPath(); g.arc(R,R,R,0,TAU); g.clip();
  g.fillStyle='#93b97d'; g.fillRect(0,0,W,W);
  g.translate(R,R); g.rotate(th); const k=ppm/MAP.s; g.scale(k,k);
  g.drawImage(MAP.c,-(FX-MAP.minX)*MAP.s,-(FZ-MAP.minZ)*MAP.s);
  g.restore();
  const toS=(x,z)=>{ const dx=(x-FX)*ppm, dz=(z-FZ)*ppm; return [R+dx*c-dz*s,R+dx*s+dz*c]; };
  g.fillStyle='#ffffff'; for(const ai of AIS){ const [a,b]=toS(ai.vis.x,ai.vis.z); if((a-R)**2+(b-R)**2<(R-3)**2) g.fillRect(a-2.5,b-2.5,5,5); }
  g.fillStyle='#ffcc33'; for(const co of COINS){ if(co.got) continue; const [a,b]=toS(co.x,co.z); if((a-R)**2+(b-R)**2<(R-3)**2){ g.beginPath(); g.arc(a,b,3,0,TAU); g.fill(); } }
  if(ring.visible){ const p=RACE_PTS[race.idx]; let [a,b]=toS(p[0],p[1]); const dx=a-R, dy=b-R, dd=Math.hypot(dx,dy); if(dd>R-12){ a=R+dx/dd*(R-12); b=R+dy/dd*(R-12); }
    g.fillStyle='#ffd34d'; g.strokeStyle='#1b1b1b'; g.lineWidth=3; g.beginPath(); g.arc(a,b,8,0,TAU); g.fill(); g.stroke(); }
  if(typeof gpsDrawMini==='function') gpsDrawMini(g,toS,R);   // the GPS route (sys/s4_gps.js)
  drawMapIcons(g,toS,R);
  if(onFoot){ const [a,b]=toS(pos.x,pos.z); if((a-R)**2+(b-R)**2<(R-6)**2){ g.fillStyle='#ffd34d'; g.strokeStyle='#1b1b1b'; g.lineWidth=2; g.fillRect(a-5,b-5,10,10); g.strokeRect(a-5,b-5,10,10); } }
  g.fillStyle='#ff4d3a'; g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.moveTo(R,R-11); g.lineTo(R+8,R+8); g.lineTo(R,R+3); g.lineTo(R-8,R+8); g.closePath(); g.fill(); g.stroke();
}

// ---------------- UI ----------------
let toastTimer=0;
function showToast(t,ms=1800){ const el=$('toast'); el.textContent=t; el.classList.add('show'); toastTimer=ms/1000; }
const panel=$('panel'), pbody=$('panelBody');
function openPanel(){ panel.classList.add('open'); renderPanel(); for(const k in keys) keys[k]=false; document.querySelectorAll('.btn.on').forEach(b=>b.classList.remove('on')); }
function closePanel(){ panel.classList.remove('open'); }
const VTYPES=['coupe','sports','pickup','buggy'];
// Shadows without shimmer: the shadow direction turns in small steps (not a hair every frame),
// and the shadow area moves in whole shadow-map texels, so shadow edges stay put while you move.
const _sdq=new T.Vector3(0,1,0), _sx=new T.Vector3(), _sy=new T.Vector3(), _sf=new T.Vector3(), _Y=new T.Vector3(0,1,0);
function sunFollow(){
  if(_v2.dot(_sdq)<0.99999) _sdq.copy(_v2);        // about 0.25 degrees per step
  _sx.crossVectors(_Y,_sdq); const l=_sx.length(); _sf.set(FX,0,FZ);
  if(l>1e-4){ _sx.divideScalar(l); _sy.crossVectors(_sdq,_sx);
    const c=sun.shadow.camera, tex=(c.right-c.left)/sun.shadow.mapSize.x;
    const r=_sf.dot(_sx), u=_sf.dot(_sy);
    _sf.addScaledVector(_sx,Math.round(r/tex)*tex-r).addScaledVector(_sy,Math.round(u/tex)*tex-u); }
  sun.position.copy(_sf).addScaledVector(_sdq,160); sun.target.position.copy(_sf); sun.target.updateMatrixWorld(); }
function setQuality(v){ quality=v; const sh=v!=='low'; renderer.shadowMap.enabled=sh; sun.castShadow=sh;
  if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } sun.shadow.mapSize.set(shadowSize(),shadowSize());
  scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true); } }); resize(); }
function setTime(v){ todMode=v; if(v!=='auto') tod=PRESET[v]; }
function honk(){ sfx.horn(); hornT=simTime; }
const GROUPS=[
  {label:'Vehicle',opts:[['muscle',()=>state.owned.muscle?'Muscle':'Muscle (locked)'],['bike',()=>state.owned.bike?'Motorbike':'Motorbike (locked)'],['chopper',()=>state.owned.chopper?'Chopper':'Chopper (locked)'],['coupe','Coupe'],['sports',()=>state.owned.sports?'Sports':'Sports (locked)'],['pickup',()=>state.owned.pickup?'Pickup':'Pickup (locked)'],['buggy',()=>state.owned.buggy?'Buggy':'Buggy (locked)']],get:()=>player.type,set:v=>{ if(!state.owned[v]){ setWaypoint(SHOP_DOORS.dealer.x,SHOP_DOORS.dealer.z,'Lumen Motors'); showToast('Buy it at Lumen Motors. It’s on your map.',2400); return; } setVehicle(v); showToast(VEH[v].name,1200); }},
  {label:'Driving camera',opts:['Chase','High','Hood','Orbit','Bumper','Cinematic','Top-down'].map((n,i)=>[i,n]),get:()=>camMode,set:v=>{ camMode=v; cine=null; }},
  {label:'On-foot camera',opts:['Normal','Over the shoulder','Far','First person','Top-down'].map((n,i)=>[i,n]),get:()=>footCam,set:v=>footCam=v},
  {label:'Radio',opts:[[0,'Off'],[1,'Flash 85'],[2,'Lumen Chill']],get:()=>radio.st,set:v=>{ radio.st=v; radioAnnounce(); }},
  {label:'Time of day',opts:[['auto','Auto cycle'],['morning','Morning'],['sunset','Sunset'],['night','Night']],get:()=>todMode,set:setTime},
  {label:'Weather',opts:[['clear','Clear'],['rain','Rain'],['fog','Fog']],get:()=>weather,set:v=>weather=v},
  {label:'Graphics',opts:[['high','High'],['medium','Medium'],['low','Low']],get:()=>quality,set:setQuality},
  {label:'Actions',opts:[['map','Open map'],['secrets','Secrets'],['race','Start race'],['switch','Switch character'],['call','Call my car'],['save','Save game'],['reset','Reset car'],['horn','Honk'],['sound',()=>sfx.muted?'Turn sound on':'Turn sound off']],set:v=>{ if(v==='map'){ closePanel(); openMap(); } else if(v==='secrets'){ closePanel(); secretsApp(); } else if(v==='switch'){ closePanel(); openWheel(); } else if(v==='race') startRace(); else if(v==='call') callCar(); else if(v==='save') saveGame(true); else if(v==='reset'){ resetCar(); closePanel(); } else if(v==='horn') honk(); else if(v==='sound') sfx.muted=!sfx.muted; }},
];
function renderPanel(){
  pbody.innerHTML='';
  for(const gd of GROUPS){ const h=document.createElement('h3'); h.textContent=gd.label; pbody.appendChild(h);
    const seg=document.createElement('div'); seg.className='seg';
    for(const [v,lab] of gd.opts){ const b=document.createElement('button'); b.textContent=typeof lab==='function'?lab():lab; if(gd.get) b.setAttribute('aria-pressed',String(gd.get()===v));
      b.addEventListener('click',()=>{ sfx.init(); gd.set(v); renderPanel(); }); seg.appendChild(b); }
    pbody.appendChild(seg); }
  $('bestTxt').textContent=`Cash ${money(state.cash)}. Jobs done ${state.jobs}. Coins ${coinsGot} of ${COINS.length}`+(race.best!=null?`. Best race ${fmtTime(race.best)}`:'')+(bestAir>0?`. Longest jump ${bestAir.toFixed(1)} s`:'')+'.';
}
$('menuBtn').addEventListener('click',()=>{ sfx.init(); panel.classList.contains('open')?closePanel():openPanel(); });
$('closeBtn').addEventListener('click',closePanel);
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'boost',ShiftRight:'boost',Space:'drift'};
addEventListener('keydown',e=>{
  if(OV.open) return;
  if(MAPV.open){ if(['Escape','KeyM'].includes(e.code)) closeMap(); return; }
  sfx.init(); radioInit();
  if(photo){ endPhoto(); return; }
  if($('wheel').classList.contains('open')){ if(/^Digit[1-3]$/.test(e.code)) switchChar(+e.code.slice(5)-1); else closeWheel(); e.preventDefault(); return; }
  if(dialogOpen&&(e.code==='Escape'||e.code==='KeyP')){ closeDialog(); return; }
  const k=KEYMAP[e.code]; if(k){ if(!dialogOpen) keys[k]=true; e.preventDefault(); return; }
  if(e.repeat) return;
  switch(e.code){
    case 'KeyE': interact(); break;
    case 'KeyF': if(dialogOpen) break; if(onFoot){ if(carNear()) startEnter(); else { const J=nearAI(); if(J) startJack(J); else showToast('No car nearby. Try Call my car in the menu.',2200); } } else exitCar(); break;
    case 'KeyH': honk(); break;
    case 'KeyQ': onFoot?cycleWeapon():cycleRadio(); break;
    case 'KeyK': attack(); break;
    case 'KeyX': taunt(); break;
    case 'Tab': e.preventDefault(); openWheel(); break;
    case 'Digit1': case 'Digit2': case 'Digit3': if(!dialogOpen) switchChar(+e.code.slice(5)-1); break;
    case 'KeyP': phone(); break;
    case 'KeyC': cycleCam(); break;
    case 'KeyV': { const own=VTYPES.filter(t=>state.owned[t]); if(own.length<2){ showToast('Buy more cars at Lumen Motors',1600); break; } const v=own[(own.indexOf(player.type)+1)%own.length]; setVehicle(v); showToast(VEH[v].name,1000); break; }
    case 'KeyT': { const o=['auto','morning','sunset','night'], v=o[(o.indexOf(todMode)+1)%4]; setTime(v); showToast({auto:'Auto day cycle',morning:'Morning',sunset:'Sunset',night:'Night'}[v],1000); break; }
    case 'KeyR': { const o=['clear','rain','fog']; weather=o[(o.indexOf(weather)+1)%3]; showToast({clear:'Clear skies',rain:'Rain',fog:'Fog'}[weather],1000); break; }
    case 'KeyM': openMap(); break;
    case 'KeyN': sfx.muted=!sfx.muted; showToast(sfx.muted?'Sound off':'Sound on',900); break;
    case 'KeyG': startRace(); break;
    case 'Enter': resetCar(); break;
    case 'Escape': panel.classList.contains('open')?closePanel():openPanel(); break;
  }
  if(panel.classList.contains('open')) renderPanel();
});
addEventListener('keyup',e=>{ if(OV.open) return; const k=KEYMAP[e.code]; if(k){ keys[k]=false; e.preventDefault(); } });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; });
document.querySelectorAll('.btn[data-k]').forEach(b=>{
  const k=b.dataset.k;
  const on=e=>{ e.preventDefault(); sfx.init(); keys[k]=true; b.classList.add('on'); try{ b.setPointerCapture(e.pointerId); }catch(_){} };
  const off=()=>{ keys[k]=false; b.classList.remove('on'); };
  b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointercancel',off); b.addEventListener('lostpointercapture',off);
  b.addEventListener('contextmenu',e=>e.preventDefault());
});
canvas.addEventListener('pointerdown',()=>{ sfx.init(); radioInit(); });
addEventListener('pointerdown',()=>{ if(sfx.ctx) radioInit(); });

// ---------------- HUD & loop ----------------
let lastSpd=-1, placeT=0, curPlace='', lastCoins=-1;
function updateHUD(dt){
  const kmh=Math.round(speedAbs*3.6); if(kmh!==lastSpd){ $('spd').textContent=kmh; lastSpd=kmh; }
  $('boostFill').style.transform=`scaleX(${(onFoot?av.st:boost).toFixed(3)})`;
  if(coinsGot!==lastCoins){ lastCoins=coinsGot; $('coinTxt').textContent=`Coins ${coinsGot} / ${COINS.length}`; }
  placeT-=dt; if(placeT<=0){ placeT=0.4; const n=indoor?indoor.name:placeName(FX,FZ); if(n!==curPlace){ const first=!curPlace; curPlace=n; $('place').textContent=n; if(!first) showToast(n,1800); } }
  if(toastTimer>0){ toastTimer-=dt; if(toastTimer<=0) $('toast').classList.remove('show'); }
}
let last=performance.now();
function frame(now){
  let dt=Math.min(0.05,Math.max(0,(now-last)/1000)); last=now; if(slowT>0){ slowT-=dt; dt*=0.35; } simTime+=dt;
  if(OV.open||MAPV.open){ if(MAPV.open&&((now/100)|0)%3===0) drawBigMap(); requestAnimationFrame(frame); return; }
  setFocus(); if(onFoot) updateAvatar(dt); else updatePlayer(dt); setFocus(); updateAI(dt); updateNPCs(dt); updateMission(dt); updatePolice(dt); updateStreet(dt); updateGTA(dt); updateTransit(dt); updateVehFX(dt); updateEggs(dt); updateClub(dt); updateChars(dt); updateInteract(); updateBubbles(dt);
  if(homeTVC&&indoor&&indoor.id==='home'&&frameN%4===0){ tvDraw(homeTVC.getContext('2d'),320,180,simTime,tvCh); homeTVTex.needsUpdate=true; }
  if(saveT>0){ saveT-=dt; if(saveT<=0) saveGame(); }
  updatePeds(dt); updateAnimals(dt); updateCoins(dt); updateRace(dt);
  updateWorld(dt); updateParticles(dt); updateEnv(dt); updateCamera(dt); sfx.update(); updateHUD(dt); drawMinimap(); skinSweep(dt);
  renderFrame();
  requestAnimationFrame(frame);
}

