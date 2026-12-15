// ---------------- player ----------------
const player={g:new T.Group(),body:new T.Group(),wheels:[],type:'coupe',def:VEH.coupe};
player.g.rotation.order='YXZ'; player.g.add(player.body); scene.add(player.g);
const headSpot=new T.SpotLight('#fff1d0',0,95,0.55,0.55,1.2); const spotT=new T.Object3D(); spotT.position.set(0,0,26); player.g.add(headSpot,spotT); headSpot.target=spotT;
const PCOL={coupe:'#e2492f',sports:'#2f6fe0',pickup:'#3f6b3a',buggy:'#f0a81c'};
function setVehicle(type,color){
  player.type=type; state.car=type; const d=player.def=effDef(type);
  player.body.clear(); player.wheels.forEach(w=>player.g.remove(w.pivot)); player.wheels=[];
  const bm=new T.Mesh(vparts(d,player.color=(color||state.paint[type]||PCOL[type]),false,false),M.phong); bm.castShadow=true; player.body.add(bm);
  player.body.add(new T.Mesh(lightGeo(d),new T.MeshBasicMaterial({vertexColors:true})));
  const wg=wheelGeo(d);
  for(const [sx,sz] of (d.bike?[[0,1],[0,-1]]:[[1,1],[-1,1],[1,-1],[-1,-1]])){
    const pivot=new T.Group(); pivot.position.set(sx*d.wx,d.r,sz*d.wz); const spin=new T.Group(); pivot.add(spin);
    const w=new T.Mesh(wg,M.phong); w.castShadow=true; spin.add(w); player.g.add(pivot); player.wheels.push({pivot,spin,front:sz>0});
  }
  headSpot.position.set(0,1.0,d.len/2); addDoor(d,player.color);
}
const pos=new T.Vector3(SPAWN.x,0,SPAWN.z), vel=new T.Vector3();
let heading=SPAWN.h, steer=0, y=0, vy=0, grounded=true, lastVy=0, airT=0, boost=1, spinA=0, shake=0, pitch=0, speedAbs=0, boosting=false, skidding=false, skidAcc=0, bestAir=0, simTime=0;
const keys={up:false,down:false,left:false,right:false,boost:false,drift:false};
const _f=new T.Vector3(), _r=new T.Vector3(), _old=new T.Vector3(), _v1=new T.Vector3(), _v2=new T.Vector3(), _v3=new T.Vector3();
function surfaceAt(x,z){ if(z>L+0.5){ if(x>HARBOR_X&&z<SHORE) return 'dock'; if(Math.abs(x-PIER_X)<PIER_W/2&&z>SHORE-3) return 'pier'; if(z>=SHORE) return 'pier'; return 'sand'; } return 'road'; }

// skid marks
const SKID_N=700; let skidIdx=0;
const skidMesh=new T.InstancedMesh((()=>{const g=new T.PlaneGeometry(0.34,0.9); g.rotateX(-HP); return g;})(),new T.MeshBasicMaterial({color:'#141414',transparent:true,opacity:0.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),SKID_N);
skidMesh.frustumCulled=false; { const d=new T.Object3D(); d.scale.set(0,0,0); d.updateMatrix(); for(let i=0;i<SKID_N;i++) skidMesh.setMatrixAt(i,d.matrix); }
scene.add(skidMesh);
const _sd=new T.Object3D();
function addSkid(x,yy,z,h){ _sd.position.set(x,yy,z); _sd.rotation.set(0,h,0); _sd.scale.set(1,1,1); _sd.updateMatrix(); skidMesh.setMatrixAt(skidIdx,_sd.matrix); skidIdx=(skidIdx+1)%SKID_N; skidMesh.instanceMatrix.needsUpdate=true; }

function impact(h){ shake=Math.min(0.55,h*0.03); sfx.crash(h); }
function collide(d){
  let hit=0; const r=d.wid*0.56;
  for(const off of [d.len*0.28,-d.len*0.28]){
    const list=near(pos.x+_f.x*off,pos.z+_f.z*off,r+0.5);
    for(let i=0;i<list.length;i++){ const b=list[i]; if(y>b.h-0.25) continue;
      const h=pushOut(pos.x+_f.x*off,pos.z+_f.z*off,r,b);
      if(h){ pos.x+=h.x; pos.z+=h.z; const vn=vel.x*h.nx+vel.z*h.nz; if(vn<0){ vel.x-=h.nx*vn*1.3; vel.z-=h.nz*vn*1.3; hit=Math.max(hit,-vn);} } }
  }
  if(y<2.2) for(const ai of AIS.concat(BUSES)){
    if(Math.abs(ai.vis.x-pos.x)>12||Math.abs(ai.vis.z-pos.z)>12) continue;
    const sx=Math.sin(ai.vh), sz=Math.cos(ai.vh), ar=ai.wid*0.56;
    for(const off of [d.len*0.28,-d.len*0.28]) for(const ao of ai.circ){
      const px=pos.x+_f.x*off, pz=pos.z+_f.z*off, qx=ai.vis.x+sx*ao, qz=ai.vis.z+sz*ao;
      const dx=px-qx, dz=pz-qz, dd=Math.hypot(dx,dz), rr=r+ar;
      if(dd<rr&&dd>1e-4){ const nx=dx/dd, nz=dz/dd; pos.x+=nx*(rr-dd); pos.z+=nz*(rr-dd); const vn=vel.x*nx+vel.z*nz; if(vn<0){ vel.x-=nx*vn*1.4; vel.z-=nz*vn*1.4; hit=Math.max(hit,-vn); if(-vn>7) addHeat(1,'You crashed into traffic'); } }
    }
  }
  if(hit>5) impact(hit);
}
function bounds(){
  const r=1.2;
  if(pos.x<-L+r){pos.x=-L+r; vel.x=Math.abs(vel.x)*0.3;} if(pos.x>L-r){pos.x=L-r; vel.x=-Math.abs(vel.x)*0.3;}
  if(pos.z<-L+r){pos.z=-L+r; vel.z=Math.abs(vel.z)*0.3;}
  if(pos.z>SHORE-r){
    const dx=Math.abs(pos.x-PIER_X), inStrip=dx<PIER_W/2-r, inPlat=dx<PLAT_HW-r, sgn=Math.sign(pos.x-PIER_X)||1;
    if(pos.z>=PLAT_Z0){
      if(!inPlat){ pos.x=PIER_X+sgn*(PLAT_HW-r); vel.x*=-0.3; }
      if(pos.z>PIER_END-r){ pos.z=PIER_END-r; vel.z=-Math.abs(vel.z)*0.3; }
    } else if(!inStrip){
      if(_old.z>=PLAT_Z0){ pos.z=PLAT_Z0; vel.z=Math.abs(vel.z)*0.3; }
      else if(_old.z>SHORE-r+0.05&&Math.abs(_old.x-PIER_X)<PIER_W/2-r+0.05){ pos.x=PIER_X+sgn*(PIER_W/2-r); vel.x*=-0.3; }
      else { pos.z=SHORE-r; vel.z=-Math.abs(vel.z)*0.3; }
    }
  }
}
function updatePlayer(dt){
  const d=player.def;
  const surf=surfaceAt(pos.x,pos.z), sand=surf==='sand';
  const UP=keys.up||IN.jy>0.3, DN=keys.down||IN.jy<-0.3;
  const st=clamp((keys.left?1:0)-(keys.right?1:0)-IN.jx*1.15,-1,1);
  steer+=(st-steer)*Math.min(1,dt*(st?6:9));
  _f.set(Math.sin(heading),0,Math.cos(heading));
  let vF=vel.dot(_f);
  if(grounded){ const sf=clamp(vF/5,-1,1); heading+=steer*d.turn*sf*(1-0.42*Math.min(1,Math.abs(vF)/(d.max+14)))*(keys.drift?1.5:1)*dt; }
  else heading+=steer*0.8*dt;
  _f.set(Math.sin(heading),0,Math.cos(heading)); _r.set(-Math.cos(heading),0,Math.sin(heading));
  vF=vel.dot(_f); let vR=vel.dot(_r);
  boosting=keys.boost&&boost>0.02&&grounded&&vF>-1;
  const maxV=(d.max+(boosting?15+4*state.upg.nitro:0))*(sand?d.sand:1);
  if(grounded){
    if(UP||boosting) vF+=(vF<0?28:d.acc*(boosting?1.9:1)*(sand?Math.max(0.6,d.sand):1))*dt;
    if(DN) vF-=(vF>0.5?32:11)*dt;
    if(!UP&&!DN&&!boosting){ const fr=(sand?9:4)*dt; vF=Math.abs(vF)<fr?0:vF-Math.sign(vF)*fr; }
    if(keys.drift) vF-=vF*0.5*dt;
    vF-=vF*0.16*dt;
    if(vF>maxV) vF=lerp(vF,maxV,Math.min(1,dt*2.5));
    if(vF<-13) vF=-13;
    vR*=Math.exp(-(keys.drift?1.0:d.grip*(sand&&d.sand<1?0.5:1))*dt);
  }
  if(boosting) boost=Math.max(0,boost-dt*0.32/(1+0.6*state.upg.nitro)); else boost=Math.min(1,boost+dt*0.09);
  vel.copy(_f).multiplyScalar(vF).addScaledVector(_r,vR);
  _old.copy(pos);
  pos.addScaledVector(vel,dt);
  collide(d); bounds();
  const h=groundH(pos.x,pos.z);
  if(grounded){
    if(h-y>0.75){ pos.copy(_old); vel.multiplyScalar(-0.25); impact(8); }
    else if(h<y-0.3){ grounded=false; vy=Math.max(lastVy,0); airT=0; }
    else { lastVy=(h-y)/Math.max(dt,1e-3); y=h; }
  } else {
    vy-=24*dt; y+=vy*dt; airT+=dt;
    if(y<=h){ if(vy<-8){ shake=Math.min(0.6,-vy*0.03); sfx.thud(); } y=h; vy=0; grounded=true; lastVy=0;
      if(airT>0.7){ bestAir=Math.max(bestAir,airT); showToast('Air time '+airT.toFixed(1)+' s',1600); }
      onLanded(airT); }
  }
  let pt;
  if(grounded){ const hf=groundH(pos.x+_f.x*1.5,pos.z+_f.z*1.5), hb=groundH(pos.x-_f.x*1.5,pos.z-_f.z*1.5); pt=-Math.atan2(hf-hb,3); }
  else pt=-Math.atan2(vy,Math.max(4,Math.abs(vF)))*0.7;
  pitch=lerp(pitch,pt,Math.min(1,dt*(grounded?12:3)));
  player.g.position.set(pos.x,y,pos.z); player.g.rotation.set(pitch,heading,0,'YXZ');
  player.body.rotation.z=lerp(player.body.rotation.z,steer*clamp(vF/d.max,0,1)*0.07-vR*0.008,Math.min(1,dt*6));
  player.body.rotation.x=lerp(player.body.rotation.x,(UP?-0.02:0)+(DN&&vF>2?0.035:0),Math.min(1,dt*6));
  spinA+=vF*dt/d.r;
  for(const w of player.wheels){ w.spin.rotation.x=spinA; if(w.front) w.pivot.rotation.y=steer*0.45; }
  speedAbs=Math.abs(vF);
  skidding=grounded&&(Math.abs(vR)>3.4||(keys.drift&&Math.abs(vF)>7)||(DN&&vF>15));
  if(skidding){ skidAcc+=Math.hypot(vel.x,vel.z)*dt; if(skidAcc>0.32){ skidAcc=0; for(const s of [-1,1]){ const [ox,oz]=rot(heading,s*d.wx,-d.wz); addSkid(pos.x+ox,y+0.03,pos.z+oz,heading); } } }
}
function resetCar(){
  let bx=Infinity,bz=Infinity,lx=0,lz=0;
  for(const c of LINES){ if(Math.abs(pos.x-c)<bx){bx=Math.abs(pos.x-c);lx=c;} if(Math.abs(pos.z-c)<bz){bz=Math.abs(pos.z-c);lz=c;} }
  if(pos.z>L){ pos.z=LINES[NL-1]+3.1; heading=-HP; }
  else if(bx<bz){ pos.x=lx+(Math.cos(heading)>0?-3.1:3.1); heading=Math.cos(heading)>0?0:Math.PI; }
  else { pos.z=lz+(Math.sin(heading)>0?3.1:-3.1); heading=Math.sin(heading)>0?HP:-HP; }
  pos.x=clamp(pos.x,-L+3,L-3); pos.z=clamp(pos.z,-L+3,L-3);
  vel.set(0,0,0); y=0; vy=0; grounded=true; showToast('Car reset',1000);
}

// ---------------- traffic ----------------
const AIS=[];
function aiPos(ai,out){ const x=LINES[ai.a]+ai.dx*ai.t, z=LINES[ai.b]+ai.dz*ai.t; return out.set(x-ai.dz*ai.lane,0,z+ai.dx*ai.lane); }
function validDirs(a,b){ return [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dz])=>{const na=a+dx,nb=b+dz;return na>=0&&na<NL&&nb>=0&&nb<NL;}); }
function buildAI(){
  const n=LITE?15:30;
  for(let k=0;k<n;k++){
    const r=rng(), type=r<0.32?'coupe':r<0.44?'offroad':r<0.52?'pickup':r<0.68?'taxi':r<0.86?'van':'bus', def=VEH[type];
    const color=type==='taxi'?'#f7c600':type==='bus'?pick(['#2e86ab','#c0392b','#27ae60']):pick(CARCOL);
    const mesh=new T.Mesh(vparts(def,color,true,true),M.phong); mesh.castShadow=true; scene.add(mesh);
    const ai={type,color,def,mesh,len:def.len,wid:def.wid,lane:type==='bus'?3.3:3.1,a:0,b:0,dx:1,dz:0,t:0,v:0,vmax:type==='bus'?R1(9,11):R1(11,15.5),cur:new T.Vector3(),vis:new T.Vector3(),vh:0,honk:0,circ:type==='bus'?[-4,-1.3,1.3,4]:[-def.len*0.27,def.len*0.27]};
    for(let tries=0;tries<80;tries++){ ai.a=RI(0,NL-1); ai.b=RI(0,NL-1); const dd=pick(validDirs(ai.a,ai.b)); ai.dx=dd[0]; ai.dz=dd[1]; ai.t=R1(10,P-18); aiPos(ai,ai.cur);
      if(Math.hypot(ai.cur.x-pos.x,ai.cur.z-pos.z)<40) continue; if(AIS.some(o=>o.cur.distanceTo(ai.cur)<16)) continue; break; }
    ai.vis.copy(ai.cur); ai.vh=Math.atan2(ai.dx,ai.dz); ai.mesh.position.copy(ai.vis); ai.mesh.rotation.y=ai.vh; AIS.push(ai);
  }
}
let lightT=0, lastLights='';
function lightState(axis){ const ph=lightT%18; if(axis==='z') return ph<7?'g':ph<9?'y':'r'; return ph>=9&&ph<16?'g':ph>=16?'y':'r'; }
const LCOL={g:col('#39ff7a'),y:col('#ffc12e'),r:col('#ff3b30')};
function updateLights(){
  const k=lightState('x')+lightState('z'); if(k===lastLights) return; lastLights=k;
  const sx=lightState('x'), sz=lightState('z'), m=TLIGHT.mesh;
  for(let i=0;i<TLIGHT.axes.length;i++) m.setColorAt(i,LCOL[TLIGHT.axes[i]==='x'?sx:sz]);
  m.instanceColor.needsUpdate=true;
}
function updateAI(dt){
  lightT+=dt; updateLights();
  for(const ai of AIS){
    if(ai.frozen) continue;
    const fx=ai.dx, fz=ai.dz, rx=-fz, rz=fx;
    let target=ai.vmax;
    const dNode=P-ai.t, stopD=ROAD/2+2.6+ai.len/2, st=lightState(fx?'x':'z');
    if(st!=='g'&&dNode>stopD-1.5){ const gap=dNode-stopD; if(!(st==='y'&&gap<3)) target=Math.min(target,Math.max(0,gap*1.2)); }
    for(const o of AIS.concat(BUSES)){ if(o===ai) continue; const ex=o.cur.x-ai.cur.x, ez=o.cur.z-ai.cur.z, along=ex*fx+ez*fz; if(along<=0||along>28) continue; if(Math.abs(ex*rx+ez*rz)>2.4) continue; const gap=along-(ai.len+o.len)/2; target=Math.min(target,Math.max(0,(gap-3)*1.4)); }
    if(FY<2.5&&!indoor){ const ex=FX-ai.vis.x, ez=FZ-ai.vis.z, along=ex*fx+ez*fz;
      if(along>0&&along<26&&Math.abs(ex*rx+ez*rz)<2.9){ const gap=along-(ai.len+4.6)/2; target=Math.min(target,Math.max(0,(gap-2.5)*1.4));
        if(gap<8&&speedAbs<1.5&&simTime-ai.honk>6){ ai.honk=simTime; if(Math.hypot(ex,ez)<35) sfx.honk(); } } }
    ai.v+=(target-ai.v)*Math.min(1,dt*(target<ai.v?4:1.2));
    ai.t+=ai.v*dt;
    if(ai.t>=P){ ai.a+=ai.dx; ai.b+=ai.dz; ai.t-=P;
      let opts=validDirs(ai.a,ai.b).filter(([x,z])=>!(x===-ai.dx&&z===-ai.dz)); if(!opts.length) opts=[[-ai.dx,-ai.dz]];
      const straight=opts.find(([x,z])=>x===ai.dx&&z===ai.dz), ch=(straight&&rng()<0.55)?straight:pick(opts); ai.dx=ch[0]; ai.dz=ch[1]; }
    aiPos(ai,ai.cur);
    ai.vis.lerp(ai.cur,1-Math.exp(-5*dt));
    ai.vh=angLerp(ai.vh,Math.atan2(ai.dx,ai.dz),1-Math.exp(-5*dt));
    ai.mesh.position.set(ai.vis.x,0,ai.vis.z); ai.mesh.rotation.y=ai.vh;
  }
}

// ---------------- pedestrians ----------------
const PEDS=[]; let PM=null; let hornT=-10;
function buildPedsOld(){
  const blocks=[];
  for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++){ const sp=SPECIAL[i+','+j], d=districtOf(i,j); if(sp==='stunt'||sp==='stadium'||d==='harbor') continue; blocks.push([i*P,j*P,d==='downtown'||d==='midtown'?2:1]); }
  const weighted=[]; for(const b of blocks) for(let k=0;k<b[2];k++) weighted.push(b);
  const n=coarse?80:120;
  const SH=['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#ecf0f1','#e67e22','#1abc9c','#34495e','#ff8fab'], PA=['#2c3e50','#34495e','#7f8c8d','#3b3b98','#5d4037','#212121','#c8b89a'], SK=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac','#a0662f'];
  for(let k=0;k<n;k++){ const [cx,cz]=pick(weighted), half=BLK/2-2.4; PEDS.push({cx,cz,half,s:R1(0,8*half),dir:rng()<0.5?1:-1,v:R1(0.9,1.5),ph:R1(0,TAU),hop:0,hv:0,shirt:pick(SH),pants:pick(PA),skin:pick(SK),umb:pick(['#222','#c0392b','#2e86ab','#f1c40f','#8e44ad'])}); }
  const mk=(geo,cnt,sh=true)=>{ const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:'#fff'}),cnt); m.frustumCulled=false; m.castShadow=sh; m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); return m; };
  PM={torso:mk(new T.BoxGeometry(0.52,0.62,0.3),n),head:mk(new T.BoxGeometry(0.3,0.32,0.3),n),hair:mk(new T.BoxGeometry(0.32,0.1,0.32),n),legs:mk(new T.BoxGeometry(0.2,0.8,0.22),n*2),arms:mk(new T.BoxGeometry(0.14,0.62,0.16),n*2),umb:mk(new T.ConeGeometry(0.95,0.45,8),n,false)};
  PEDS.forEach((p,i)=>{ PM.torso.setColorAt(i,col(p.shirt)); PM.head.setColorAt(i,col(p.skin)); PM.hair.setColorAt(i,col(pick(['#2b1b12','#4a3020','#111','#d8b26e','#7a4a2a']))); PM.umb.setColorAt(i,col(p.umb));
    for(const s of [0,1]){ PM.legs.setColorAt(i*2+s,col(p.pants)); PM.arms.setColorAt(i*2+s,col(p.shirt)); } });
}
const _pd=new T.Object3D();
function setI(m,i,x,yy,z,rx,ry,sc=1){ _pd.position.set(x,yy,z); _pd.rotation.set(rx,ry,0,'YXZ'); _pd.scale.set(sc,sc,sc); _pd.updateMatrix(); m.setMatrixAt(i,_pd.matrix); }
function updatePedsOld(dt){
  const raining=rainAmt>0.3, honkNow=simTime-hornT<0.1;
  PEDS.forEach((p,i)=>{
    const h2=p.half*2, per=8*p.half;
    if(!p.talk) p.s=((p.s+p.dir*p.v*dt)%per+per)%per;
    const e=Math.floor(p.s/h2), u=p.s-e*h2-p.half; let x,z,h;
    if(e===0){x=p.cx+u;z=p.cz-p.half;h=HP;} else if(e===1){x=p.cx+p.half;z=p.cz+u;h=0;} else if(e===2){x=p.cx-u;z=p.cz+p.half;h=-HP;} else {x=p.cx-p.half;z=p.cz-u;h=Math.PI;}
    if(p.dir<0) h+=Math.PI;
    p.x=x; p.z=z; if(p.talk&&onFoot) h=Math.atan2(av.x-x,av.z-z);
    if(honkNow&&Math.hypot(x-FX,z-FZ)<22&&p.hop<=0.001) p.hv=4.2;
    if(p.hv||p.hop>0){ p.hop+=p.hv*dt; p.hv-=14*dt; if(p.hop<=0){p.hop=0;p.hv=0;} }
    if(!p.talk) p.ph+=dt*p.v*5.5; const sw=Math.sin(p.ph)*0.5, y0=SW+p.hop;
    setI(PM.torso,i,x,y0+1.2,z,0,h); setI(PM.head,i,x,y0+1.68,z,0,h); setI(PM.hair,i,x,y0+1.86,z,0,h);
    for(const s of [-1,1]){ const k=i*2+(s>0?1:0), a=s*sw, [ox,oz]=rot(h,s*0.13,-0.4*Math.sin(a)); setI(PM.legs,k,x+ox,y0+0.9-0.4*Math.cos(a),z+oz,a,h);
      const b=-s*sw*0.8, [ax,az]=rot(h,s*0.34,-0.3*Math.sin(b)); setI(PM.arms,k,x+ax,y0+1.45-0.3*Math.cos(b),z+az,b,h); }
    setI(PM.umb,i,x,y0+2.3,z,0,h,raining?1:0);
  });
  for(const k in PM) PM[k].instanceMatrix.needsUpdate=true;
}

// ---------------- coins & race ----------------
const COINS=[]; let coinMesh=null, coinsGot=0;
function buildCoins(){
  const pts=[];
  for(let k=0;k<30;k++){ const v=rng()<0.5, c=pick(LINES), t=R1(-L+10,L-10), off=pick([-3.1,3.1]); pts.push(v?[c+off,1.3,t]:[t,1.3,c+off]); }
  for(let k=0;k<7;k++){ let x,z,t=0; do{ x=R1(-L+20,HARBOR_X-20); z=R1(L+12,SHORE-6); t++; } while(t<30&&insideBlocker(x,z,1)); pts.push([x,1.3,z]); }
  for(let k=0;k<4;k++) pts.push([PIER_X,1.3,lerp(SHORE+8,PLAT_Z0-4,k/3)]);
  pts.push([PIER_X-2,1.3,PIER_END-8],[PIER_X-6,1.3,PLAT_Z0+20],[PIER_X+28,1.3,PLAT_Z0+12]);
  const sx=4*P, sz=2*P; pts.push([sx+1,5.6,sz],[sx+4.5,6.0,sz],[sx+14,3.8,sz-12],[sx,4.6,sz+7],[sx+12,2.8,sz+17],[sx-7,3.6,sz-7]);
  pts.push([-125+10,4.6,L+26],[30-9,3.8,L+22]);
  for(let k=0;k<5;k++) pts.push([R1(HARBOR_X+10,L-10),1.3,R1(L+19,SHORE-6)]);
  for(const p of pts) COINS.push({x:p[0],y:p[1],z:p[2],got:false});
  const g=new T.CylinderGeometry(0.85,0.85,0.18,18); g.rotateX(HP);
  coinMesh=new T.InstancedMesh(g,new T.MeshPhongMaterial({color:'#ffcc33',emissive:'#8a5c00',emissiveIntensity:0.7,shininess:100,specular:0xffffff}),COINS.length);
  coinMesh.frustumCulled=false; coinMesh.castShadow=true; scene.add(coinMesh);
}
function updateCoins(dt){
  const a=simTime*2.4;
  COINS.forEach((c,i)=>{
    if(!c.got&&!indoor&&Math.hypot(c.x-FX,c.z-FZ)<2.9&&Math.abs(c.y-(FY+1))<2.6){ c.got=true; coinsGot++; sfx.coin(); state.coins.push(i); addCash(25,'Coin'); if(coinsGot===COINS.length) showToast('All coins collected!',2500); }
    _pd.position.set(c.x,c.y+Math.sin(a+i)*0.15,c.z); _pd.rotation.set(0,a+i*0.3,0); const s=c.got?0:1; _pd.scale.set(s,s,s); _pd.updateMatrix(); coinMesh.setMatrixAt(i,_pd.matrix);
  });
  coinMesh.instanceMatrix.needsUpdate=true;
}
const RACE_PTS=[[0.5*P+3,-1.5*P],[-1.5*P,-2.5*P],[-3.5*P,-3.5*P],[-4.5*P,-0.5*P],[-2.5*P,2.5*P],[-2*P,L+22],[PIER_X-2,PIER_END-22],[2.5*P,L+24],[4*P,2*P],[2.5*P,-2.5*P],[0.5*P,0.5*P]];
const race={active:false,count:0,idx:0,t:0,best:null};
try{ const b=localStorage.getItem('portlumen-best'); if(b) race.best=parseFloat(b); }catch(e){}
const ring=new T.Mesh(new T.TorusGeometry(6.5,0.45,8,40),new T.MeshBasicMaterial({color:'#ffd34d'}));
const beam=new T.Mesh(new T.CylinderGeometry(1.4,1.4,160,12,1,true),new T.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:0.28,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
const arrow=new T.Mesh((()=>{const g=new T.ConeGeometry(0.7,1.8,4); g.rotateX(HP); return g;})(),new T.MeshBasicMaterial({color:'#ffd34d'}));
ring.visible=beam.visible=arrow.visible=false; scene.add(ring,beam,arrow);
function fmtTime(t){ const m=Math.floor(t/60), s=t-m*60; return m+':'+(s<10?'0':'')+s.toFixed(1); }
function placeRing(){ const p=RACE_PTS[race.idx], prev=race.idx?RACE_PTS[race.idx-1]:[pos.x,pos.z];
  ring.position.set(p[0],6.9+groundH(p[0],p[1]),p[1]); ring.rotation.y=Math.atan2(p[0]-prev[0],p[1]-prev[1]); beam.position.set(p[0],80,p[1]); $('raceCp').textContent=`Checkpoint ${race.idx+1} of ${RACE_PTS.length}`; }
function startRace(){ if(onFoot){ showToast('Get in your car first',1600); closePanel(); return; } if(mission){ showToast('Finish your job first',1600); closePanel(); return; } race.active=false; race.count=3.6; race.idx=0; race.t=0; ring.visible=beam.visible=arrow.visible=true; placeRing(); $('race').style.display='block'; $('raceTime').textContent='0:00.0'; closePanel(); }
function updateRace(dt){
  const cnt=$('count');
  if(race.count>0){ const prev=Math.ceil(race.count-0.6); race.count-=dt; const now=Math.ceil(race.count-0.6);
    if(race.count<=0.6&&!race.active){ race.active=true; cnt.textContent='Go!'; sfx.beep(1046); }
    else if(now!==prev&&now>0){ sfx.beep(523); }
    if(!race.active){ cnt.textContent=String(Math.max(1,Math.ceil(race.count-0.6))); }
    cnt.classList.add('show'); if(race.count<=0){ cnt.classList.remove('show'); } }
  if(!race.active) { if(arrow.visible){ arrow.position.set(pos.x,y+3.4,pos.z); } return; }
  race.t+=dt; $('raceTime').textContent=fmtTime(race.t);
  const p=RACE_PTS[race.idx];
  ring.rotation.z+=dt*0.6;
  arrow.position.set(pos.x,y+3.4,pos.z); arrow.rotation.y=Math.atan2(p[0]-pos.x,p[1]-pos.z);
  if(Math.hypot(p[0]-pos.x,p[1]-pos.z)<7.5){ race.idx++; sfx.cp();
    if(race.idx>=RACE_PTS.length){ race.active=false; ring.visible=beam.visible=arrow.visible=false; $('race').style.display='none';
      const nb=race.best==null||race.t<race.best; if(nb){ race.best=race.t; try{ localStorage.setItem('portlumen-best',String(race.t)); }catch(e){} }
      showToast(`Finished in ${fmtTime(race.t)}`+(nb?', a new best':''),4000); addCash(nb?500:300,'Race'); renderPanel(); }
    else placeRing(); }
}
