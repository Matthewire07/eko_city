// ================= ANIMALS (Animals Free pack: chicken, dog, cat, deer, horse) =================
// Each world lists herds with animalHerd(kind,x,z,r,n,rMin). A herd is only built when the player comes within
// ANIM_NEAR metres and is dropped again past ANIM_FAR, so a city can list many herds and pay only for the few close by.
// Animals wander between idle spots inside their circle, and run off when the player gets close.
// ANIM_OK(x,z) is the world's own test for ground an animal may stand on (not road, water or inside a wall).
const ANIM_KIND={
  chicken:{h:0.42, walk:0.55, run:2.6, wspd:1.0, rspd:1.0, flee:3.2, carFlee:9,  idle:[2,6]},
  dog:    {h:0.62, walk:1.2,  run:5.5, wspd:1.0, rspd:1.0, flee:0,   carFlee:7,  idle:[3,9]},
  cat:    {h:0.28, walk:0.7,  run:4.0, wspd:1.0, rspd:1.0, flee:3.5, carFlee:8,  idle:[4,10]},
  deer:   {h:1.45, walk:1.1,  run:7.0, wspd:1.0, rspd:1.0, flee:9,   carFlee:14, idle:[4,10]},
  horse:  {h:1.62, walk:1.5,  run:7.5, wspd:1.0, rspd:1.0, flee:0,   carFlee:8,  idle:[5,12], eat:1},
};
const ANIM_NEAR=85, ANIM_FAR=120, ANIM_CAP=14, ANIM_CAP_LOW=5, ANIM_CAP_LOW_CAR=3, HERDS=[];
// walkers' collision (wgrid): the car grid also holds car-only slabs over parks and plazas
function anWall(x,z){ const a=wgrid.get(Math.floor(x/CELL)*10007+Math.floor(z/CELL)); if(a) for(const b of a) if(b.h>0.4&&x>b.x0-0.3&&x<b.x1+0.3&&z>b.z0-0.3&&z<b.z1+0.3) return true; return false; }
let ANIM_OK=(x,z)=>!anWall(x,z), _AN_MAT=null, _AN_MODELS={}, animT=0;
function animalHerd(kind,x,z,r,n,rMin){ if(!window.PL_ANIMALS||!PL_ANIMALS[kind]) return; HERDS.push({kind,x,z,r,n,rMin:rMin||0,list:null}); }
function anModel(kind){ if(_AN_MODELS[kind]) return _AN_MODELS[kind];
  const {J,at}=chUnpack(chB64(PL_ANIMALS[kind])), nv=J.nv;
  const p16=at(0,Int16Array,nv*3), ci=at(1,Uint8Array,nv), sI=at(2,Uint8Array,nv*4), sW=at(3,Uint8Array,nv*4), ind=at(4,Uint16Array,J.ni);
  const pos=new Float32Array(nv*3), col=new Float32Array(nv*3), w=new Float32Array(nv*4);
  for(let i=0;i<nv;i++){ for(let a=0;a<3;a++) pos[i*3+a]=J.mn[a]+((p16[i*3+a]+32768)/65535)*(J.mx[a]-J.mn[a]); const c=J.palette[ci[i]]; col[i*3]=c[0]; col[i*3+1]=c[1]; col[i*3+2]=c[2]; }
  for(let i=0;i<nv*4;i++) w[i]=sW[i]/255;
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Uint16Array.from(sI),4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4)); g.setIndex(new THREE.BufferAttribute(Uint16Array.from(ind),1)); g.computeVertexNormals();
  let bi=5; const top=new Set(J.bones.filter(b=>b.p<0).map(b=>b.n));   // the top bones carry the model's own turn and scale: their tracks would undo it
  const clips=J.clips.map(c=>new THREE.AnimationClip(c.name,c.dur,c.tracks.map(t=>{ if(top.has(t.b)){ bi+=2; return null; } const tt=at(bi++,Uint16Array,t.n), times=Float32Array.from(tt,v=>v/65535*c.dur);
    if(t.k==='q'){ const q=at(bi++,Int16Array,t.n*4); return new THREE.QuaternionKeyframeTrack(t.b+'.quaternion',times,Float32Array.from(q,v=>v/32767)); }
    return new THREE.VectorKeyframeTrack(t.b+'.position',times,Float32Array.from(at(bi++,Float32Array,t.n*3))); }).filter(Boolean)));
  return _AN_MODELS[kind]={J,g,clips,sc:ANIM_KIND[kind].h/(J.mx[1]-J.mn[1])};
}
function anInstance(kind){ const M=anModel(kind), J=M.J;
  _AN_MAT=_AN_MAT||new THREE.MeshLambertMaterial({vertexColors:true,skinning:true});
  const root=new THREE.Group(), rig=new THREE.Group(); root.add(rig);
  const bones=J.bones.map(b=>{ const o=new THREE.Bone(); o.name=b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); o.scale.fromArray(b.s); return o; });
  J.bones.forEach((b,i)=>{ (b.p>=0?bones[b.p]:rig).add(bones[i]); });
  const mesh=new THREE.SkinnedMesh(M.g,_AN_MAT); rig.add(mesh); rig.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones,J.bones.map(b=>new THREE.Matrix4().fromArray(b.inv))),new THREE.Matrix4()); skinTrack(mesh);
  mesh.frustumCulled=false; mesh.castShadow=!(typeof quality!=='undefined'&&quality==='low');
  rig.scale.setScalar(M.sc);
  const mixer=new THREE.AnimationMixer(rig), act={}; for(const c of M.clips) act[c.name]=mixer.clipAction(c);
  return {root,mixer,act};
}
function anPlay(a,name,speed){ if(!a.act[name]) name='idle'; const n=a.act[name]; n.timeScale=speed||1; if(a.cur===n) return; n.reset().play(); if(a.cur) a.cur.crossFadeTo(n,0.25,false); a.cur=n; }
function anSpot(H,far){ for(let k=0;k<12;k++){ const t=Math.random()*Math.PI*2, d=H.rMin+Math.sqrt(Math.random())*(H.r*(far?1.5:1)-H.rMin), x=H.x+Math.cos(t)*d, z=H.z+Math.sin(t)*d; if(ANIM_OK(x,z)) return {x,z}; } return null; }
function anBuild(H,room){ const low=typeof quality!=='undefined'&&quality==='low', n=Math.min(room,low?Math.max(1,Math.ceil(H.n/2)):H.n); H.list=[];
  for(let i=0;i<n;i++){ const s=anSpot(H); if(!s) continue; const I=anInstance(H.kind), a={...I,x:s.x,z:s.z,h:Math.random()*Math.PI*2,st:'idle',t:Math.random()*4,tx:s.x,tz:s.z};
    I.root.position.set(a.x,footY(a.x,a.z),a.z); I.root.rotation.y=a.h; scene.add(I.root); anPlay(a,'idle'); I.mixer.update(Math.random()*5); H.list.push(a); } }
function anDrop(H){ for(const a of H.list){ scene.remove(a.root); a.mixer.stopAllAction(); } H.list=null; }
function updateAnimals(dt){ if(!HERDS.length) return; animT-=dt;
  if(animT<=0){ animT=0.5; let live=0; const low=typeof quality!=='undefined'&&quality==='low', cap=low?(onFoot?ANIM_CAP_LOW:ANIM_CAP_LOW_CAR):ANIM_CAP;   // Low quality (phones): 5 on foot, 3 while driving (Eko's one-mesh chunks freed the draw calls)   // a cap on live animals keeps dense districts inside the draw-call budget
    for(const H of HERDS){ H.d=Math.hypot(H.x-FX,H.z-FZ)-H.r; if(H.list&&(H.d>ANIM_FAR||indoor||!cap)) anDrop(H); if(H.list) live+=H.list.length; }
    const near=HERDS.filter(H=>!H.list&&H.d<ANIM_NEAR&&!indoor).sort((a,b)=>a.d-b.d);
    for(const H of near){ if(live>=cap) break; anBuild(H,cap-live); live+=H.list.length; } }
  const fast=!onFoot&&speedAbs>3;
  for(const H of HERDS){ if(!H.list) continue; const K=ANIM_KIND[H.kind];
    for(const a of H.list){ const pd=Math.hypot(a.x-FX,a.z-FZ), scare=fast?K.carFlee:K.flee;
      if(scare&&pd<scare&&a.st!=='flee'){ const ang=Math.atan2(a.x-FX,a.z-FZ)+(Math.random()-0.5)*0.8; a.st='flee'; a.t=1.2+Math.random(); a.tx=a.x+Math.sin(ang)*20; a.tz=a.z+Math.cos(ang)*20; anPlay(a,'run',K.rspd); }
      a.t-=dt;
      if(a.st==='idle'){ if(a.t<=0){ const s=anSpot(H); if(s){ a.st='walk'; a.tx=s.x; a.tz=s.z; a.t=25; anPlay(a,'walk',K.wspd); } else a.t=3; } }
      else { const dx=a.tx-a.x, dz=a.tz-a.z, dd=Math.hypot(dx,dz), sp=a.st==='flee'?K.run:K.walk;
        if(dd<0.4||a.t<=0){ a.st='idle'; a.t=K.idle[0]+Math.random()*(K.idle[1]-K.idle[0]); anPlay(a,K.eat&&Math.random()<0.5?'eat':'idle'); }
        else { const want=Math.atan2(dx,dz); let df=want-a.h; df=Math.atan2(Math.sin(df),Math.cos(df)); a.h+=clamp(df,-4*dt,4*dt);
          const nx=a.x+Math.sin(a.h)*sp*dt, nz=a.z+Math.cos(a.h)*sp*dt, hd=Math.hypot(nx-H.x,nz-H.z), home=hd<H.r*1.6&&hd>=H.rMin;   // rMin keeps deer out of the lake
          if(ANIM_OK(nx,nz)&&home){ a.x=nx; a.z=nz; } else { a.st='idle'; a.t=1+Math.random()*2; anPlay(a,'idle'); } } }
      if(pd<ANIM_NEAR){ a.root.position.set(a.x,footY(a.x,a.z),a.z); a.root.rotation.y=a.h; a.mixer.update(dt); } } }
}
// Port Lumen: deer round Lakeside Park, dogs at the playground, cats in the suburbs, chickens at the Old Town market
function plAnimals(){ const at=k=>{ const [i,j]=k.split(',').map(Number); return [i*P,j*P]; };
  { const [x,z]=at('0,2'); animalHerd('deer',x,z,17,3,12.5); }
  { const [x,z]=at('-2,3'); animalHerd('dog',x,z,14,2); }
  { const [x,z]=at('-3,2'); animalHerd('cat',x,z,14,1); }
  for(const k of ['-3,3','-2,2','-4,1']){ const [x,z]=at(k); animalHerd('cat',x,z,14,1); }
  { const [x,z]=at('-3,-3'); animalHerd('chicken',x,z,13,4); }
}
