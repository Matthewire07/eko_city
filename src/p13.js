// ================= BRICK GAMES: Brick Racers & Brick Heroes =================
function brickKit(R){ // shared brick-style helpers for a renderer/scene
  const studTex=(base,dark)=>{ const c=mkC(64,64), g=c.getContext('2d'); g.fillStyle=base; g.fillRect(0,0,64,64);
    for(const [x,y] of [[16,16],[48,16],[16,48],[48,48]]){ g.fillStyle=dark; g.beginPath(); g.arc(x+2,y+3,10,0,TAU); g.fill(); g.fillStyle=base; g.beginPath(); g.arc(x,y,10,0,TAU); g.fill(); g.fillStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.arc(x-3,y-3,4,0,TAU); g.fill(); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; };
  const mats={}; const mat=(c,rough=0.45)=>mats[c+rough]||(mats[c+rough]=new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:0.02}));
  const studG=new THREE.CylinderGeometry(0.3,0.3,0.18,14);
  function brick(w,h,d,c,studs=true){ const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.BoxGeometry(w-0.02,h,d-0.02),mat(c)); b.castShadow=b.receiveShadow=true; g.add(b);
    if(studs) for(let i=0;i<Math.round(w);i++) for(let j=0;j<Math.round(d);j++){ const s=new THREE.Mesh(studG,mat(c)); s.position.set(-w/2+0.5+i,h/2+0.09,-d/2+0.5+j); s.castShadow=true; g.add(s); }
    return g; }
  function minifig(torso,legs,hair,opts={}){ const g=new THREE.Group(), y=new THREE.Color('#ffd23c');
    const legL=new THREE.Group(), legR=new THREE.Group(); for(const [L2,s] of [[legL,-1],[legR,1]]){ L2.position.set(s*0.2,0.75,0); const m=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.75,0.42),mat(legs)); m.position.y=-0.37; m.castShadow=true; L2.add(m); g.add(L2); }
    const hip=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.16,0.42),mat(legs)); hip.position.y=0.8; g.add(hip);
    const tor=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.45,0.75,4,1),mat(torso)); tor.rotation.y=Math.PI/4; tor.scale.set(1.25,1,0.62); tor.position.y=1.25; tor.castShadow=true; g.add(tor);
    if(opts.emblem){ const e=new THREE.Mesh(new THREE.CircleGeometry(0.14,16),new THREE.MeshStandardMaterial({color:opts.emblem,emissive:opts.emblem,emissiveIntensity:0.4})); e.position.set(0,1.3,0.2); g.add(e); }
    const armL=new THREE.Group(), armR=new THREE.Group(); for(const [A,s] of [[armL,-1],[armR,1]]){ A.position.set(s*0.46,1.52,0); const m=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.12,0.55,8),mat(torso)); m.position.y=-0.25; m.rotation.z=s*0.15; A.add(m); const h=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.04,6,10),mat(y.getStyle())); h.position.set(s*0.04,-0.56,0.02); A.add(h); g.add(A); }
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,0.08,10),mat('#ffd23c')); neck.position.y=1.66; g.add(neck);
    const head=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.27,0.48,18),mat('#ffd23c',0.35)); head.position.y=1.95; head.castShadow=true; g.add(head);
    const fc=mkC(64,64), fg=fc.getContext('2d'); fg.fillStyle='#ffd23c'; fg.fillRect(0,0,64,64); fg.fillStyle='#111'; fg.fillRect(20,22,6,9); fg.fillRect(38,22,6,9); fg.lineWidth=4; fg.strokeStyle='#111'; fg.beginPath(); fg.arc(32,36,11,0.2,Math.PI-0.2); fg.stroke(); if(opts.mask){ fg.fillStyle=opts.mask; fg.fillRect(12,18,40,14); fg.fillStyle='#fff'; fg.fillRect(20,22,6,6); fg.fillRect(38,22,6,6); }
    const face=new THREE.Mesh(new THREE.PlaneGeometry(0.44,0.44),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(fc),roughness:0.4})); face.position.set(0,1.95,0.271); g.add(face);
    if(hair){ const hr=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.22,18,1,false,0,Math.PI*2),mat(hair)); hr.position.y=2.2; hr.castShadow=true; g.add(hr); const back=new THREE.Mesh(new THREE.BoxGeometry(0.58,0.32,0.18),mat(hair)); back.position.set(0,2.02,-0.2); g.add(back); }
    else { const st=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.12,10),mat('#ffd23c')); st.position.y=2.24; g.add(st); }
    if(opts.cape){ const cp=new THREE.Mesh(new THREE.PlaneGeometry(0.8,1.1),new THREE.MeshStandardMaterial({color:opts.cape,side:THREE.DoubleSide,roughness:0.6})); cp.position.set(0,1.1,-0.27); cp.rotation.x=0.12; g.add(cp); g.userData.cape=cp; }
    g.userData.parts={legL,legR,armL,armR}; return g; }
  function animFig(g,spd,t,air){ const P=g.userData.parts, s=Math.sin(t*10)*Math.min(1,spd/5)*0.8; P.legL.rotation.x=air?0.5:s; P.legR.rotation.x=air?-0.4:-s; P.armL.rotation.x=air?-2.6:-s; P.armR.rotation.x=air?-2.6:s; if(g.userData.cape) g.userData.cape.rotation.x=0.12+Math.min(1,spd/8)*0.9; }
  return {studTex,mat,brick,minifig,animFig,studG};
}
function brickStage(id){ const body=$('ovBody');
  body.insertAdjacentHTML('beforeend',`<div class="bg" id="${id}"><canvas></canvas><div class="bghud"></div><div class="bgmsg"></div><div class="bcstick stickzone bgzone"><div class="stickbase"><i></i></div></div><div class="bgbtns"></div><div class="bgpanel"></div></div>`);
  const root=$(id), cv=root.querySelector('canvas'); const R=new THREE.WebGLRenderer({canvas:cv,antialias:!coarse}); R.setPixelRatio(Math.min(coarse?1.3:1.75,devicePixelRatio));
  R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=1.0;
  const sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(62,1,0.1,900);
  const skyG=new THREE.SphereGeometry(700,24,12), sp=skyG.attributes.position, cc=[]; for(let i=0;i<sp.count;i++){ const t=Math.max(0,sp.getY(i)/700); const c=new THREE.Color('#a9d4f5').lerp(new THREE.Color('#2f6fd0'),Math.pow(t,0.6)); cc.push(c.r,c.g,c.b); }
  skyG.setAttribute('color',new THREE.Float32BufferAttribute(cc,3)); const sky=new THREE.Mesh(skyG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false})); sc.add(sky);
  sc.fog=new THREE.Fog('#a9d4f5',240,700); sc.add(new THREE.HemisphereLight('#dff0ff','#5a6a4a',0.55));
  const sun=new THREE.DirectionalLight('#fff1dc',1.05); sun.castShadow=true; sun.shadow.mapSize.set(coarse?1024:2048,coarse?1024:2048); Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:300}); sun.shadow.bias=-0.0005; sc.add(sun,sun.target);
  const keysB={}; const kd=e=>{ if(!OV.open) return; keysB[e.code]=true; if(e.code==='Escape') closeOv(); e.preventDefault(); e.stopPropagation(); }, ku=e=>{ keysB[e.code]=false; };
  addEventListener('keydown',kd,true); addEventListener('keyup',ku,true);
  const st={x:0,y:0}; makeStick(root.querySelector('.bgzone'),root.querySelector('.stickbase'),root.querySelector('.stickbase i'),(x,y)=>{ st.x=x; st.y=y; });
  const btn={}; function buttons(list){ const b=root.querySelector('.bgbtns'); b.innerHTML=''; for(const [k,l] of list){ const e=document.createElement('button'); e.textContent=l; e.addEventListener('pointerdown',ev=>{ ev.preventDefault(); btn[k]=true; btn[k+'_t']=true; }); const up=()=>{ btn[k]=false; }; e.addEventListener('pointerup',up); e.addEventListener('pointercancel',up); e.addEventListener('pointerleave',up); b.appendChild(e); } }
  let drag=null, camYawB=0, camPitchB=0.35; cv.addEventListener('pointerdown',e=>{ drag={id:e.pointerId,x:e.clientX,y:e.clientY}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove',e=>{ if(!drag||drag.id!==e.pointerId) return; camYawB-=(e.clientX-drag.x)*0.006; camPitchB=clamp(camPitchB+(e.clientY-drag.y)*0.004,0.05,1.2); drag.x=e.clientX; drag.y=e.clientY; });
  cv.addEventListener('pointerup',()=>drag=null);
  const S={root,cv,R,sc,cam,sun,keysB,st,btn,buttons,get yaw(){return camYawB;},set yaw(v){camYawB=v;},get pitch(){return camPitchB;},hud:root.querySelector('.bghud'),msgEl:root.querySelector('.bgmsg'),panel:root.querySelector('.bgpanel'),run:true,
    msg(t,d=2.5){ this.msgEl.textContent=t; this.msgEl.style.opacity=1; clearTimeout(this._mt); this._mt=setTimeout(()=>this.msgEl.style.opacity=0,d*1000); },
    dispose(){ this.run=false; removeEventListener('keydown',kd,true); removeEventListener('keyup',ku,true); R.dispose(); try{ R.forceContextLoss(); }catch(_){} },
    loop(fn){ let lt=performance.now(); const L2=t=>{ if(!this.run) return; const dt=clamp((t-lt)/1000,0,0.05); lt=t; const r=cv.parentElement.getBoundingClientRect(); if(cv.width!==Math.round(r.width*R.getPixelRatio())){ R.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix(); } fn(dt); R.render(sc,cam); requestAnimationFrame(L2); }; requestAnimationFrame(L2); }};
  return S;
}
// ---------- BRICK RACERS ----------
function brickRacers(){ openOv('Brick Racers','race'); const S=brickStage('brR'), K=brickKit(S.R), {sc,cam}=S; OV.stop=()=>S.dispose();
  const base=K.studTex('#4caf3f','#3a8a30'); base.repeat.set(160,160); const ground=new THREE.Mesh(new THREE.PlaneGeometry(640,640),new THREE.MeshStandardMaterial({map:base,roughness:0.6})); ground.rotation.x=-HP; ground.receiveShadow=true; sc.add(ground);
  const pts=[[0,0],[90,-10],[150,30],[160,100],[110,150],[40,130],[10,180],[-60,190],[-130,140],[-140,60],[-90,20],[-60,-40]].map(([x,z],i)=>new THREE.Vector3(x-10,Math.sin(i*1.3)*3+3,z-70));
  const curve=new THREE.CatmullRomCurve3(pts,true,'centripetal'); const NS=900, TW=16; const C=[],Tn=[],Nm=[];
  for(let i=0;i<NS;i++){ const u=i/NS; C.push(curve.getPointAt(u)); const t=curve.getTangentAt(u); Tn.push(t); Nm.push(new THREE.Vector3(-t.z,0,t.x).normalize()); }
  const len=curve.getLength(); const rp=[],ru=[],ri=[];
  for(let i=0;i<=NS;i++){ const k=i%NS, c=C[k], n=Nm[k]; rp.push(c.x+n.x*TW/2,c.y,c.z+n.z*TW/2, c.x-n.x*TW/2,c.y,c.z-n.z*TW/2); const v=i/NS*len/4; ru.push(0,v,TW/4,v); if(i<NS){ const a=i*2; ri.push(a,a+2,a+1,a+1,a+2,a+3); } }
  const rg=new THREE.BufferGeometry(); rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3)); rg.setAttribute('uv',new THREE.Float32BufferAttribute(ru,2)); rg.setIndex(ri); rg.computeVertexNormals();
  const rt=K.studTex('#5b6068','#464a50'); const road=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:rt,roughness:0.75})); road.receiveShadow=true; road.position.y=0.06; sc.add(road);
  // track base slab under road for elevation
  const slabG=new THREE.BoxGeometry(1,1,1), slabM=K.mat('#8d8f94'); const slabs=new THREE.InstancedMesh(slabG,slabM,NS/6|0), dm=new THREE.Object3D();
  for(let i=0,k=0;i<NS;i+=6,k++){ const c=C[i]; dm.position.set(c.x,c.y/2-0.05,c.z); dm.rotation.set(0,Math.atan2(Tn[i].x,Tn[i].z),0); dm.scale.set(TW+0.6,Math.max(0.2,c.y),len/NS*6+0.4); dm.updateMatrix(); slabs.setMatrixAt(k,dm.matrix); } slabs.receiveShadow=true; slabs.castShadow=true; sc.add(slabs);
  // curbs
  const cg=new THREE.BoxGeometry(1,0.4,1.2), curbs=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({roughness:0.4}),Math.ceil(NS/3)*2); let ci=0;
  for(let i=0;i<NS;i+=3) for(const s of [-1,1]){ const c=C[i], n=Nm[i]; dm.position.set(c.x+n.x*s*(TW/2+0.5),c.y+0.2,c.z+n.z*s*(TW/2+0.5)); dm.rotation.set(0,Math.atan2(Tn[i].x,Tn[i].z),0); dm.scale.set(1,1,1); dm.updateMatrix(); curbs.setMatrixAt(ci,dm.matrix); curbs.setColorAt(ci,new THREE.Color(((i/3)|0)%2?'#e0262b':'#f4f4f4')); ci++; }
  curbs.castShadow=true; sc.add(curbs);
  // walls on outer side + scenery
  const wallG=new THREE.BoxGeometry(2,1.2,1), walls=new THREE.InstancedMesh(wallG,new THREE.MeshStandardMaterial({roughness:0.45}),Math.ceil(NS/5)*2); let wi=0; const WC=['#1e5aa8','#f4cd00','#e0262b','#f4f4f4','#00852b'];
  for(let i=0;i<NS;i+=5) for(const s of [-1,1]){ const c=C[i], n=Nm[i]; dm.position.set(c.x+n.x*s*(TW/2+3.2),c.y+0.6,c.z+n.z*s*(TW/2+3.2)); dm.rotation.set(0,Math.atan2(Tn[i].x,Tn[i].z)+HP,0); dm.updateMatrix(); walls.setMatrixAt(wi,dm.matrix); walls.setColorAt(wi,new THREE.Color(WC[(i/5+(s>0?2:0))%5|0])); wi++; }
  walls.castShadow=true; walls.receiveShadow=true; sc.add(walls);
  const nearTrack=(x,z)=>{ for(let i=0;i<NS;i+=4){ if(Math.hypot(C[i].x-x,C[i].z-z)<TW+8) return true; } return false; };
  for(let k=0;k<70;k++){ const x=R1(-260,260), z=R1(-260,260); if(nearTrack(x,z)) continue; const t=new THREE.Group(); const tr=K.brick(1,2.4,1,'#6b4a2a',false); tr.position.y=1.2; t.add(tr);
    for(let l=0;l<4;l++){ const s=4-l; const lv=K.brick(s,1,s,pick(['#00852b','#4caf3f','#2e7a2a']),true); lv.position.y=2.6+l; lv.rotation.y=l*0.3; t.add(lv); } t.position.set(x,0,z); sc.add(t); }
  for(let k=0;k<26;k++){ const x=R1(-250,250), z=R1(-250,250); if(nearTrack(x,z)) continue; const h=RI(3,9); const bld=new THREE.Group(); const w=RI(4,7), d=RI(4,7);
    for(let l=0;l<h;l++){ const b=K.brick(w,1.2,d,pick(WC),l===h-1); b.position.y=l*1.2+0.6; bld.add(b); } bld.position.set(x,0,z); sc.add(bld); }
  // start gate
  const g0=C[0], gy=Math.atan2(Tn[0].x,Tn[0].z), gate=new THREE.Group(); for(const s of [-1,1]){ const p=K.brick(1,7,1,'#f4f4f4'); p.position.set(s*(TW/2+1.5),3.5,0); gate.add(p); }
  const cbC=mkC(128,16), cb=cbC.getContext('2d'); for(let i=0;i<16;i++) for(let j=0;j<2;j++){ cb.fillStyle=(i+j)%2?'#111':'#fff'; cb.fillRect(i*8,j*8,8,8); }
  const ban=new THREE.Mesh(new THREE.BoxGeometry(TW+4,1.6,0.4),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cbC)})); ban.position.y=7; gate.add(ban); gate.position.copy(g0); gate.rotation.y=gy; sc.add(gate);
  const line=new THREE.Mesh(new THREE.PlaneGeometry(TW,1.5),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cbC)})); line.rotation.x=-HP; line.rotation.z=-gy; line.position.set(g0.x,g0.y+0.08,g0.z); sc.add(line);
  // jump bumps & breakable brick stacks
  const BUMPS=[0.25,0.66].map(u=>(u*NS)|0); const bump=i=>{ let h=0; for(const b of BUMPS){ const d=((i-b)%NS+NS)%NS; if(d<14) h=Math.max(h,Math.sin(d/14*Math.PI)*2.6*(d<10?1:0)); } return h; };
  for(const b of BUMPS){ for(let k=0;k<10;k++){ const i=(b+k)%NS, c=C[i]; const m=new THREE.Mesh(new THREE.BoxGeometry(TW,0.3,len/NS*1.05),K.mat('#ffd23c')); m.position.set(c.x,c.y+bump(i)-0.08,c.z); m.rotation.y=Math.atan2(Tn[i].x,Tn[i].z); m.rotation.x=-Math.atan2(bump(i+1)-bump(i),len/NS); m.receiveShadow=true; sc.add(m); } }
  const BRK=[], bitsR=[]; for(let k=0;k<14;k++){ const i=RI(0,NS-1), c=C[i], n=Nm[i], o=R1(-5,5), cols=[pick(WC),pick(WC)]; const g=new THREE.Group(); for(let q=0;q<3;q++){ const b=K.brick(2,0.8,1,cols[q%2]); b.position.y=0.4+q*0.8; g.add(b); } g.position.set(c.x+n.x*o,c.y,c.z+n.z*o); sc.add(g); BRK.push({g,x:g.position.x,z:g.position.z,cols}); }
  function spawnBits(x,y,z,vx,vz,cols){ for(let q=0;q<9;q++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.4,0.45),K.mat(pick(cols))); m.position.set(x,y,z); m.castShadow=true; m.userData={v:new THREE.Vector3(vx*0.6+R1(-4,4),R1(4,9),vz*0.6+R1(-4,4)),w:new THREE.Vector3(R1(-8,8),R1(-8,8),R1(-8,8)),t:4}; sc.add(m); bitsR.push(m); } }
  function updBits(dt){ for(let i=bitsR.length-1;i>=0;i--){ const b=bitsR[i], u=b.userData; u.t-=dt; u.v.y-=22*dt; b.position.addScaledVector(u.v,dt); const gi=nearestIdx(b.position.x,b.position.z,b.userData.gi||0); u.gi=gi; const gy=C[gi].y+0.25;
      if(b.position.y<gy){ b.position.y=gy; u.v.y*=-0.4; u.v.x*=0.7; u.v.z*=0.7; u.w.multiplyScalar(0.6); } b.rotation.x+=u.w.x*dt; b.rotation.z+=u.w.z*dt;
      for(const r of racers){ const dx=b.position.x-r.x, dz=b.position.z-r.z, d=Math.hypot(dx,dz); if(d<1.6&&b.position.y<r.y+2){ u.v.x+=dx/(d||1)*8+Math.sin(r.h)*r.spd*0.3; u.v.z+=dz/(d||1)*8+Math.cos(r.h)*r.spd*0.3; u.v.y+=3; } }
      if(u.t<=0){ sc.remove(b); bitsR.splice(i,1); } } }
  // boost pads & studs
  const pads=[]; for(const u of [0.14,0.36,0.58,0.8]){ const i=(u*NS)|0, c=C[i]; const pd=new THREE.Mesh(new THREE.PlaneGeometry(5,4),new THREE.MeshStandardMaterial({color:'#ffd23c',emissive:'#ff9a00',emissiveIntensity:0.9})); pd.rotation.x=-HP; pd.rotation.z=-Math.atan2(Tn[i].x,Tn[i].z); pd.position.set(c.x,c.y+0.09,c.z); sc.add(pd); pads.push(i); }
  const studs=[]; const sG=new THREE.CylinderGeometry(0.45,0.45,0.25,14); for(let k=0;k<60;k++){ const i=RI(0,NS-1), c=C[i], n=Nm[i], o=R1(-5,5); const m=new THREE.Mesh(sG,new THREE.MeshStandardMaterial({color:k%10?'#d9dde3':'#ffd23c',metalness:0.8,roughness:0.25})); m.rotation.x=HP; m.position.set(c.x+n.x*o,c.y+1,c.z+n.z*o); sc.add(m); studs.push({m,gold:k%10===0}); }
  // karts
  const COLS=['#e0262b','#1e5aa8','#00852b','#f4cd00','#a33ea8','#ff7a00'], NAMES=['You','Rocket Rita','Turbo Tom','Blaze','Captain Clutch','Zippy'];
  function kart(col,fig){ const g=new THREE.Group(); const ch=K.brick(2,0.5,4,col); ch.position.y=0.55; g.add(ch); const nose=K.brick(2,0.4,1,'#333',false); nose.position.set(0,0.5,2.3); g.add(nose); const sp=K.brick(2.4,0.25,0.8,col); sp.position.set(0,1.5,-1.9); g.add(sp); for(const s of [-0.8,0.8]){ const p=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.7,0.15),K.mat('#333')); p.position.set(s,1.1,-1.9); g.add(p); }
    const wl=[]; for(const [x,z] of [[-1.15,1.3],[1.15,1.3],[-1.15,-1.3],[1.15,-1.3]]){ const w=new THREE.Group(); const t=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.45,18),K.mat('#151515',0.8)); t.rotation.z=HP; const h=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.47,12),K.mat('#d9dde3',0.3)); h.rotation.z=HP; w.add(t,h); w.position.set(x,0.5,z); w.traverse(o=>o.castShadow=true); g.add(w); wl.push(w); }
    const f=K.minifig(col,'#333',fig); f.scale.setScalar(0.8); f.position.set(0,0.35,-0.3); g.add(f); f.userData.parts.armL.rotation.x=-1.2; f.userData.parts.armR.rotation.x=-1.2; f.userData.parts.legL.rotation.x=-1.4; f.userData.parts.legR.rotation.x=-1.4;
    const sw=new THREE.Mesh(new THREE.TorusGeometry(0.28,0.05,6,14),K.mat('#222')); sw.position.set(0,1.35,0.55); sw.rotation.x=-0.7; g.add(sw);
    sc.add(g); return {g,wl}; }
  const racers=COLS.map((c,i)=>{ const k=kart(c,i?pick(['#2b1b12','#d8b26e','#7a2a1a',null]):'#2b1b12'); const lane=((i%3)-1)*4, row=Math.floor(i/3); const s=-(row+1)*9-(i%3); return {...k,i,name:NAMES[i],s:(s+len)%len,lap:-1+(s<0?0:1),off:lane,spd:0,h:0,x:0,z:0,y:0,boost:0,drift:0,dc:0,done:false,time:0,skill:0.88+i*0.018,aiOff:lane,prev:0}; });
  racers.forEach(r=>{ r.lap=-1; });
  const nearestIdx=(x,z,guess)=>{ let best=guess,bd=1e9; for(let k=-40;k<=40;k++){ const i=((guess+k)%NS+NS)%NS, c=C[i], d=(c.x-x)**2+(c.z-z)**2; if(d<bd){ bd=d; best=i; } } return best; };
  racers.forEach(r=>{ const i=((r.s/len*NS)|0+NS)%NS, c=C[i], n=Nm[i]; r.x=c.x+n.x*r.off; r.z=c.z+n.z*r.off; r.y=c.y; r.h=Math.atan2(Tn[i].x,Tn[i].z); r.idx=i; r.prev=i; r.prog=r.s; r.dist=r.s-len; });
  const me=racers[0]; let count=3.99, t0=0, finished=false, total=3, studsGot=0;
  S.buttons(coarse?[['drift','Drift'],['brake','Brake']]:[]);
  S.root.querySelector('.bgzone').style.display=coarse?'':'none';
  const hud=()=>{ const rank=[...racers].sort((a,b)=>b.dist-a.dist).indexOf(me)+1; S.hud.innerHTML=`<b>${['','1st','2nd','3rd','4th','5th','6th'][rank]}</b><span>Lap ${Math.min(total,Math.max(1,me.lap+1))} of ${total}</span><span>${fmtTime(t0)}</span><span>${Math.round(me.spd*3.6)} km/h</span><span>Studs ${studsGot}</span>`; };
  S.msg('Get ready!',2);
  S.loop(dt=>{
    if(count>0){ const p=Math.ceil(count); count-=dt; const q=Math.ceil(count); if(q!==p&&q>0){ S.msg(String(q),0.8); sfx.beep(523); } if(count<=0){ S.msg('GO!',1); sfx.beep(1046); } }
    else if(!finished) t0+=dt;
    for(const r of racers){
      const mine=r===me, go=count<=0&&!r.done;
      let steer=0, gas=0, brake=0, drift=false;
      if(mine){ const kb=S.keysB; steer=((kb.ArrowLeft||kb.KeyA)?1:0)-((kb.ArrowRight||kb.KeyD)?1:0)-S.st.x; gas=(kb.ArrowUp||kb.KeyW||coarse&&!S.btn.brake)?1:0; brake=(kb.ArrowDown||kb.KeyS||S.btn.brake)?1:0; drift=!!(kb.Space||S.btn.drift); if(r.done){ gas=0; steer=0; } }
      else { const ahead=(r.idx+18+(r.spd>25?10:0))%NS, c=C[ahead], n=Nm[ahead]; if(Math.random()<0.004) r.aiOff=R1(-4,4); const tx=c.x+n.x*r.aiOff, tz=c.z+n.z*r.aiOff;
        const want=Math.atan2(tx-r.x,tz-r.z); steer=clamp((((want-r.h+Math.PI)%TAU+TAU)%TAU-Math.PI)*2.2,-1,1); const lead=me.dist-r.dist; gas=1; r.rb=clamp(1+lead/400,0.9,1.15); }
      steer=clamp(steer,-1,1);
      const maxS=(mine?37:37*r.skill*(r.rb||1))*(r.boost>0?1.35:1); if(!go){ gas=0; brake=0; r.spd=0; }
      if(gas) r.spd+=(r.spd<maxS?16:-6)*dt; if(brake) r.spd-=30*dt; if(!gas&&!brake) r.spd-=6*dt; r.spd=go?clamp(r.spd,-8,maxS):0;
      const lat=(()=>{ const c=C[r.idx], n=Nm[r.idx]; return (r.x-c.x)*n.x+(r.z-c.z)*n.z; })();
      if(Math.abs(lat)>TW/2+0.4){ r.spd=Math.min(r.spd,18); } if(Math.abs(lat)>TW/2+2.4){ const c=C[r.idx], n=Nm[r.idx], s=Math.sign(lat); r.x=c.x+n.x*s*(TW/2+2.3); r.z=c.z+n.z*s*(TW/2+2.3); const th=Math.atan2(Tn[r.idx].x,Tn[r.idx].z); const rel=((r.h-th+Math.PI)%TAU+TAU)%TAU-Math.PI; r.h=th-rel*0.4; r.spd*=0.7; r.spin=(r.spin||0)-s*0.15; if(mine) sfx.thud(); }
      if(drift&&Math.abs(steer)>0.2&&r.spd>15){ r.drift=1; r.dc+=dt; } else { if(r.drift&&r.dc>0.7){ r.boost=r.dc>1.5?1.4:0.8; if(mine){ S.msg(r.dc>1.5?'Super boost!':'Boost!',0.8); sfx.tone(880,0.3,'sawtooth',0.05,1.5); } } r.drift=0; r.dc=0; }
      r.h+=steer*(r.drift?2.4:1.7)*Math.min(1,Math.abs(r.spd)/12)*Math.sign(r.spd||1)*dt;
      if(r.boost>0) r.boost-=dt;
      const vx=Math.sin(r.h+(r.drift?-steer*0.35:0))*r.spd, vz=Math.cos(r.h+(r.drift?-steer*0.35:0))*r.spd; r.x+=vx*dt; r.z+=vz*dt;
      for(const o of racers){ if(o===r) continue; const dx=r.x-o.x, dz=r.z-o.z, d=Math.hypot(dx,dz); if(d<2.7&&d>0.01){ const nx=dx/d, nz=dz/d; r.x+=nx*(2.7-d)*0.5; r.z+=nz*(2.7-d)*0.5;
          const rv=(Math.sin(r.h)*r.spd-Math.sin(o.h)*o.spd)*nx+(Math.cos(r.h)*r.spd-Math.cos(o.h)*o.spd)*nz; if(rv<-2){ r.spin=(r.spin||0)+clamp(-rv*0.05,0,0.8)*(Math.random()<0.5?-1:1); r.spd*=0.85; if(mine||o===me) { sfx.thud(); } } } }
      if(r.spin){ r.h+=r.spin*dt*6; r.spin*=Math.exp(-3*dt); if(Math.abs(r.spin)<0.01) r.spin=0; }
      for(const b of BRK){ if(b.broken) continue; if(Math.hypot(b.x-r.x,b.z-r.z)<2.2){ b.broken=true; sc.remove(b.g); r.spd*=0.8; spawnBits(b.x,C[r.idx].y+1,b.z,Math.sin(r.h)*r.spd,Math.cos(r.h)*r.spd,b.cols); if(mine){ sfx.tone(420,0.15,'square',0.05,0.5); studsGot+=3; } } }
      const ni=nearestIdx(r.x,r.z,r.idx); let dIdx=ni-r.idx; if(dIdx<-NS/2) dIdx+=NS; if(dIdx>NS/2) dIdx-=NS; r.dist+=dIdx*len/NS; r.idx=ni; { const gy=C[ni].y+bump(ni); r.vy=(r.vy||0)-30*dt; const ny=r.y+r.vy*dt; if(ny<=gy){ const slope=(gy-(r.gy??gy))/Math.max(dt,1e-3); if(r.air&&mine&&r.vy<-6){ sfx.thud(); } r.y=gy; r.vy=Math.max(0,Math.min(slope,14)); r.air=false; } else { r.y=ny; r.air=true; } r.gy=gy; }
      if(r.prev>NS*0.9&&ni<NS*0.1&&go){ r.lap++; if(mine&&r.lap>0&&r.lap<total){ S.msg(r.lap===total-1?'Final lap!':'Lap '+(r.lap+1),1.5); sfx.cp(); } if(r.lap>=total&&!r.done){ r.done=true; r.time=t0; if(mine) finish(); } } r.prev=ni;
      if(pads.some(p=>Math.abs(p-ni)<3)&&r.boost<0.5){ r.boost=1.1; if(mine){ sfx.tone(700,0.25,'sawtooth',0.05,1.6); } }
      r.g.position.set(r.x,r.y+0.06,r.z); r.g.rotation.y=r.h+(r.drift?steer*0.4:0); r.g.rotation.x=r.air?clamp(-r.vy*0.03,-0.4,0.4):0; r.wl.forEach(w=>w.rotation.x+=r.spd*dt*2);
      if(mine) for(const s of studs){ if(!s.got&&Math.hypot(s.m.position.x-r.x,s.m.position.z-r.z)<2.2){ s.got=true; s.m.visible=false; studsGot+=s.gold?10:1; sfx.coin(); } }
    }
    for(const s of studs) s.m.rotation.z+=dt*3; updBits(dt);
    const ch=me.h, back=me.boost>0?11:9.5; cam.position.lerp(new THREE.Vector3(me.x-Math.sin(ch)*back,me.y+4.2,me.z-Math.cos(ch)*back),Math.min(1,dt*6)); cam.lookAt(me.x+Math.sin(ch)*6,me.y+1.4,me.z+Math.cos(ch)*6);
    cam.fov=lerp(cam.fov,62+(me.boost>0?14:0)+me.spd*0.15,Math.min(1,dt*4)); cam.updateProjectionMatrix();
    S.sun.position.set(me.x+60,90,me.z+40); S.sun.target.position.set(me.x,0,me.z); S.sun.target.updateMatrixWorld();
    hud();
  });
  function finish(){ finished=true; setTimeout(()=>{ const order=[...racers].sort((a,b)=>(b.done-a.done)||(a.done?a.time-b.time:b.dist-a.dist)); const pl=order.indexOf(me)+1; const prize=[0,120,70,40,20,10,5][pl];
    S.panel.innerHTML=`<div class="mcpanel"><h2>${pl===1?'You win!':'Finished '+['','1st','2nd','3rd','4th','5th','6th'][pl]}</h2><p>Time ${fmtTime(t0)}. Studs ${studsGot}. Prize ${money(prize)} back in Port Lumen.</p><ol>${order.map(r=>`<li>${r.name}${r.done?' '+fmtTime(r.time):''}</li>`).join('')}</ol><button id="brAgain">Race again</button><button id="brQuit">Back to the couch</button></div>`; S.panel.classList.add('open');
    if(prize) addCash(prize,'Brick Racers'); $('brAgain').onclick=()=>{ closeOv(); setTimeout(brickRacers,50); }; $('brQuit').onclick=closeOv; },1200); }
}
// ---------- BRICK HEROES ----------
function brickHeroes(){ openOv('Brick Heroes','heroes'); const S=brickStage('brH'), K=brickKit(S.R), {sc,cam}=S; OV.stop=()=>{ S.dispose(); saveH(); };
  const SV=(()=>{ try{ return JSON.parse(localStorage.getItem('brickheroes')||'null')||{ch:0,studs:0}; }catch(e){ return {ch:0,studs:0}; } })();
  const saveH=()=>{ try{ localStorage.setItem('brickheroes',JSON.stringify({ch,studs})); }catch(e){} };
  let ch=SV.ch, studs=SV.studs;
  const base=K.studTex('#7c8a6e','#66735a'); base.repeat.set(120,120); const g0=new THREE.Mesh(new THREE.PlaneGeometry(480,480),new THREE.MeshStandardMaterial({map:base,roughness:0.65})); g0.rotation.x=-HP; g0.receiveShadow=true; sc.add(g0);
  const rT=K.studTex('#4f5359','#3e4146'); rT.repeat.set(4,120);
  for(let k=-2;k<=2;k++){ for(const r of [0,1]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(14,480),new THREE.MeshStandardMaterial({map:rT,roughness:0.8})); m.rotation.x=-HP; if(r) m.rotation.z=HP; m.position.set(r?0:k*60,0.03,r?k*60:0); m.receiveShadow=true; sc.add(m); } }
  const WC=['#1e5aa8','#f4cd00','#e0262b','#f4f4f4','#00852b','#ff7a00','#a33ea8','#8d8f94'];
  const solids=[]; // AABBs for buildings
  function building(x,z,w,d,h,col,name){ const g=new THREE.Group(); const wt=mkC(64,64), wg=wt.getContext('2d'); wg.fillStyle=col; wg.fillRect(0,0,64,64); wg.fillStyle='#bfe3ff'; wg.fillRect(12,14,16,20); wg.fillRect(36,14,16,20); wg.fillStyle='rgba(0,0,0,0.18)'; wg.fillRect(0,58,64,6);
    const tx=new THREE.CanvasTexture(wt); tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.repeat.set(w/4,h/4); const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[0,1,2,3,4,5].map(i=>i===2||i===3?K.mat(col):new THREE.MeshStandardMaterial({map:tx,roughness:0.5}))); b.position.y=h/2; b.castShadow=b.receiveShadow=true; g.add(b);
    const top=K.brick(Math.min(w,8),1,Math.min(d,8),col); top.position.y=h+0.5; g.add(top); g.position.set(x,0,z); sc.add(g); solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h}); return g; }
  for(let i=-2;i<2;i++) for(let j=-2;j<2;j++){ const cx=i*60+30, cz=j*60+30; if(i===0&&j===0){ // plaza
      const pz=new THREE.Mesh(new THREE.CylinderGeometry(12,12,0.4,32),K.mat('#d9dde3')); pz.position.set(cx,0.2,cz); pz.receiveShadow=true; sc.add(pz); continue; }
    const n=RI(2,4); for(let k=0;k<n;k++){ const w=RI(10,18), d=RI(10,18), h=RI(10,40); building(cx+R1(-12,12),cz+R1(-12,12),w,d,h,pick(WC)); } }
  const bank=building(-90,-90,20,16,14,'#d9c48a'); const sign=new THREE.Mesh(new THREE.BoxGeometry(10,2,0.4),K.mat('#1e5aa8')); sign.position.set(-90,15.5,-81.8); sc.add(sign);
  // destructibles
  const props=[]; const PC=['#e0262b','#1e5aa8','#f4cd00','#00852b','#ff7a00'];
  function addProp(x,z){ const t=RI(0,2); const g=t===0?K.brick(2,1.2,2,pick(PC)):t===1?(()=>{ const h=new THREE.Group(); const b=K.brick(1,1.6,1,'#e0262b'); b.position.y=0.8; h.add(b); const c=K.brick(1.6,0.4,0.6,'#e0262b'); c.position.y=1; h.add(c); return h; })():(()=>{ const h=new THREE.Group(); const s=K.brick(3,0.4,1,'#7a5a32'); s.position.y=0.8; h.add(s); for(const q of [-1,1]){ const l=K.brick(0.5,0.8,1,'#333',false); l.position.set(q*1.2,0.4,0); h.add(l); } return h; })();
    if(t===0) g.position.y=0.6; const w=new THREE.Group(); w.add(g); w.position.set(x,0,z); sc.add(w); props.push({g:w,x,z,hp:1}); }
  for(let k=0;k<70;k++){ const ax=pick([-120,-60,0,60,120])+pick([-8.5,8.5]), z=R1(-200,200); if(Math.random()<0.5) addProp(ax,z); else addProp(z,ax); }
  // particles & studs
  const bits=[], loose=[]; const bitG=new THREE.BoxGeometry(0.5,0.3,0.5), stG=new THREE.CylinderGeometry(0.35,0.35,0.2,12);
  function hitSolid(p,r){ for(const s of solids){ if(p.y<s.h&&p.x>s.x0-r&&p.x<s.x1+r&&p.z>s.z0-r&&p.z<s.z1+r){ const dx=Math.min(p.x-s.x0+r,s.x1+r-p.x), dz=Math.min(p.z-s.z0+r,s.z1+r-p.z); return dx<dz?'x':'z'; } } return null; }
  function shatter(x,y,z,cols,n=12){ for(let i=0;i<n;i++){ const m=new THREE.Mesh(bitG,K.mat(pick(cols))); m.position.set(x,y,z); m.castShadow=true; m.userData={v:new THREE.Vector3(R1(-6,6),R1(4,10),R1(-6,6)),w:new THREE.Vector3(R1(-9,9),R1(-9,9),R1(-9,9)),t:R1(1.2,2)}; sc.add(m); bits.push(m); } sfx.tone(500,0.12,'square',0.05,0.5); sfx.tone(300,0.15,'triangle',0.05,0.6); }
  function dropStuds(x,z,n){ for(let i=0;i<n;i++){ const gold=Math.random()<0.12, blue=Math.random()<0.02; const m=new THREE.Mesh(stG,new THREE.MeshStandardMaterial({color:blue?'#3fa9ff':gold?'#ffd23c':'#d9dde3',metalness:0.85,roughness:0.2})); m.position.set(x,1,z); m.userData={v:new THREE.Vector3(R1(-4,4),R1(5,9),R1(-4,4)),val:blue?1000:gold?100:10,t:12}; sc.add(m); loose.push(m); } }
  // hero
  const hero=K.minifig('#1e5aa8','#1e5aa8',null,{cape:'#e0262b',emblem:'#ffd23c',mask:'#0d2a5c'}); sc.add(hero);
  const H={x:0,z:20,y:0,vy:0,h:Math.PI,ground:true,fly:false,hp:4,inv:0,jumps:0,laser:0,punch:0};
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,1,8),new THREE.MeshBasicMaterial({color:'#ff3b3b'})); beam.visible=false; sc.add(beam);
  // enemies
  const foes=[]; const shots=[];
  function spawnFoe(x,z,kind='hench'){ const g=kind==='drone'?(()=>{ const d=new THREE.Group(); const b=K.brick(2,0.6,2,'#333'); d.add(b); const eye=new THREE.Mesh(new THREE.SphereGeometry(0.35,12,8),new THREE.MeshStandardMaterial({color:'#ff2a2a',emissive:'#ff2a2a',emissiveIntensity:1})); eye.position.set(0,-0.3,0.9); d.add(eye); for(const [a,b2] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ const r=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,0.05,12),K.mat('#999')); r.position.set(a*1.2,0.4,b2*1.2); d.add(r); } return d; })():K.minifig('#222','#333','#111',{mask:'#e0262b'});
    g.position.set(x,kind==='drone'?R1(12,24):0,z); sc.add(g); const f={g,kind,x,z,y:g.position.y,hp:kind==='drone'?2:3,cd:R1(1,2.5),h:0,ph:R1(0,TAU)}; foes.push(f); return f; }
  let boss=null;
  function spawnBoss(){ const g=new THREE.Group(); const body=K.brick(6,5,4,'#555'); body.position.y=6; g.add(body); const head=K.brick(3,2.4,3,'#333'); head.position.y=9.7; g.add(head);
    const eye=new THREE.Mesh(new THREE.BoxGeometry(2,0.5,0.2),new THREE.MeshStandardMaterial({color:'#38e8ff',emissive:'#38e8ff',emissiveIntensity:1.2})); eye.position.set(0,9.9,1.55); g.add(eye);
    for(const s of [-1,1]){ const leg=K.brick(1.6,3.6,1.6,'#444'); leg.position.set(s*1.6,1.8,0); g.add(leg); const arm=K.brick(1.4,4,1.4,'#666'); arm.position.set(s*3.8,6,0); g.add(arm); }
    const pilot=K.minifig('#7a1fa2','#333','#ddd',{mask:'#38e8ff'}); pilot.scale.setScalar(0.8); pilot.position.set(0,11,0); g.add(pilot);
    g.position.set(0,0,-40); sc.add(g); boss={g,x:0,z:-40,hp:30,max:30,cd:2,stun:0,h:0}; }
  // story
  const CH=[{title:'Chapter 1: The Bank Job',intro:[['Mayor Plum','Nova Bolt! Doctor Static’s goons are robbing the Brickton bank!'],['Nova Bolt','Not on my watch. Time to put the pieces back together.']],goal:'Defeat the henchmen at the bank',setup:()=>{ for(let k=0;k<6;k++) spawnFoe(-90+R1(-14,14),-70+R1(-6,10)); },done:()=>foes.filter(f=>f.kind==='hench').length===0,wp:()=>[-90,-72]},
    {title:'Chapter 2: Rooftop Rescue',intro:[['Mayor Plum','A short circuit stranded citizens on the rooftops!'],['Nova Bolt','Up, up and away. Fly with a double jump.']],goal:'Rescue 4 citizens on the rooftops',setup:()=>{ RESC.length=0; const tops=[...solids].sort((a,b)=>b.h-a.h).slice(0,4); for(const s of tops){ const f=K.minifig(pick(WC),'#333',pick(['#2b1b12','#d8b26e',null])); f.position.set((s.x0+s.x1)/2,s.h+1,(s.z0+s.z1)/2); sc.add(f); RESC.push({g:f,saved:false}); } },done:()=>RESC.every(r=>r.saved),wp:()=>{ const r=RESC.find(q=>!q.saved); return r?[r.g.position.x,r.g.position.z]:[0,0]; }},
    {title:'Chapter 3: Drone Swarm',intro:[['Doctor Static','Ha! My drones will scramble every brick in this city!'],['Nova Bolt','Laser vision, meet scrap metal.']],goal:'Destroy 8 drones (use your laser)',setup:()=>{ for(let k=0;k<8;k++) spawnFoe(R1(-120,120),R1(-120,120),'drone'); },done:()=>foes.filter(f=>f.kind==='drone').length===0,wp:()=>{ const f=foes.find(q=>q.kind==='drone'); return f?[f.x,f.z]:[0,0]; }},
    {title:'Chapter 4: Doctor Static',intro:[['Doctor Static','Face my Mega-Mech, Bolt! Brickton is mine!'],['Nova Bolt','Every mech has a loose brick. Let’s find it.']],goal:'Defeat Doctor Static’s Mega-Mech',setup:()=>{ spawnBoss(); for(let k=0;k<3;k++) spawnFoe(R1(-20,20),R1(-50,-30)); },done:()=>boss&&boss.hp<=0,wp:()=>[0,-40]}];
  const RESC=[]; let talking=null, chActive=false;
  function dialogue(lines,then){ talking={lines,i:0,then}; showLine(); }
  function showLine(){ const l=talking.lines[talking.i]; S.panel.innerHTML=`<div class="bgdlg"><b>${l[0]}</b><p>${l[1]}</p><button id="bhNext">${talking.i<talking.lines.length-1?'Next':'Let’s go'}</button></div>`; S.panel.classList.add('open');
    $('bhNext').onclick=()=>{ talking.i++; if(talking.i>=talking.lines.length){ S.panel.classList.remove('open'); const f=talking.then; talking=null; f&&f(); } else showLine(); }; }
  function startChapter(){ if(ch>=CH.length){ S.msg('Brickton is safe! Free play: smash, fly and collect studs.',4); return; } const C2=CH[ch]; S.msg(C2.title,3); dialogue(C2.intro,()=>{ C2.setup(); chActive=true; }); }
  startChapter();
  const wpArrow2=new THREE.Mesh(new THREE.ConeGeometry(0.5,1.4,4),new THREE.MeshBasicMaterial({color:'#ffd23c'})); wpArrow2.geometry.rotateX(HP); sc.add(wpArrow2);
  S.buttons([['jump','Jump'],['punch','Punch'],['laser','Laser'],['fly','Fly']]); S.root.querySelector('.bgzone').style.display=coarse?'':'none'; if(!coarse) S.root.querySelector('.bgbtns').style.display='none';
  let lastJump=false, t=0;
  function hurtHero(){ if(H.inv>0) return; H.hp--; H.inv=1.4; sfx.tone(180,0.2,'square',0.08,0.5); if(H.hp<=0){ shatter(H.x,H.y+1,H.z,['#1e5aa8','#e0262b','#ffd23c'],18); const lost=Math.min(studs,Math.floor(studs*0.1)); studs-=lost; S.msg('Nova Bolt fell apart! Lost '+lost+' studs.',2.5); H.hp=4; H.x=0; H.z=20; H.y=0; H.vy=0; H.fly=false; } }
  function hitFoeAt(x,z,r,dmg){ let hit=false; for(const f of foes){ if(Math.hypot(f.x-x,f.z-z)<r&&Math.abs(f.y-(H.y))<4){ f.hp-=dmg; hit=true; f.flash=0.2; if(f.kind!=='drone'){ const a=Math.atan2(f.x-H.x,f.z-H.z); f.kvx=Math.sin(a)*14; f.kvz=Math.cos(a)*14; f.kvy=7; f.spin=R1(-10,10); } } } if(boss&&Math.hypot(boss.x-x,boss.z-z)<r+3){ if(boss.stun>0){ boss.hp-=dmg*2; } else boss.hp-=dmg*0.35; hit=true; }
    for(const p of props){ if(p.hp>0&&Math.hypot(p.x-x,p.z-z)<r+0.6){ p.hp=0; sc.remove(p.g); shatter(p.x,1,p.z,PC,10); dropStuds(p.x,p.z,RI(3,7)); hit=true; } } return hit; }
  S.loop(dt=>{ t+=dt; if(talking) { renderCam(dt); return; }
    const kb=S.keysB, ix=((kb.KeyD?1:0)-(kb.KeyA?1:0))+S.st.x, iz=((kb.KeyW?1:0)-(kb.KeyS?1:0))+S.st.y;
    const cy=S.yaw+Math.PI, fx=Math.sin(cy), fz=Math.cos(cy); let mx=fx*iz-fz*ix, mz=fz*iz+fx*ix; const m=Math.min(1,Math.hypot(mx,mz)); { const ml=Math.hypot(mx,mz); if(ml>0.05){ mx/=ml; mz/=ml; } }
    const sprint=kb.ShiftLeft||m>0.95; const sp=(H.fly?(sprint?30:18):(sprint?13:7))*m;
    H.vx=lerp(H.vx||0,m>0.05?mx*sp:0,Math.min(1,dt*(H.ground?10:3))); H.vz=lerp(H.vz||0,m>0.05?mz*sp:0,Math.min(1,dt*(H.ground?10:3))); if(m>0.05) H.h=angLerp(H.h,Math.atan2(mx,mz),1-Math.exp(-12*dt)); H.x+=H.vx*dt; H.z+=H.vz*dt;
    for(const p of props){ if(p.hp<=0) continue; const dx=H.x-p.x, dz=H.z-p.z, d=Math.hypot(dx,dz); if(d<1.3&&H.y<2){ H.x=p.x+dx/(d||1)*1.3; H.z=p.z+dz/(d||1)*1.3; if(sprint&&Math.hypot(H.vx,H.vz)>10){ p.hp=0; sc.remove(p.g); shatter(p.x,1,p.z,PC,10); dropStuds(p.x,p.z,RI(3,7)); } } }
    const jump=kb.Space||S.btn.jump; if(jump&&!lastJump){ if(H.ground){ H.vy=11; H.ground=false; H.jumps=1; sfx.tone(520,0.08,'triangle',0.05,1.4); } else if(H.jumps===1){ H.fly=true; H.jumps=2; S.msg('Flying! Jump again to rise, Fly button to land.',2); } } lastJump=jump;
    if((kb.KeyF||S.btn.fly_t)){ S.btn.fly_t=false; kb.KeyF=false; H.fly=!H.fly; if(H.fly){ H.vy=6; H.ground=false; } }
    if(H.fly){ H.vy=lerp(H.vy,(jump?10:0)-((kb.ShiftRight||kb.KeyC)?10:0),Math.min(1,dt*4)); H.y+=H.vy*dt; if(H.y>80) H.y=80; }
    else { H.vy-=28*dt; H.y+=H.vy*dt; }
    let floor=0; for(const s of solids){ if(H.x>s.x0-0.4&&H.x<s.x1+0.4&&H.z>s.z0-0.4&&H.z<s.z1+0.4){ if(H.y>=s.h-0.6) floor=Math.max(floor,s.h); else { const dx=Math.min(H.x-s.x0+0.4,s.x1+0.4-H.x), dz=Math.min(H.z-s.z0+0.4,s.z1+0.4-H.z); if(dx<dz) H.x=H.x-s.x0<s.x1-H.x?s.x0-0.4:s.x1+0.4; else H.z=H.z-s.z0<s.z1-H.z?s.z0-0.4:s.z1+0.4; } } }
    if(H.y<=floor){ if(!H.ground&&H.vy<-18&&!H.fly){ S.msg('Super landing!',0.8); sfx.thud(); for(const f of foes){ if(Math.hypot(f.x-H.x,f.z-H.z)<8){ f.hp-=1; const a=Math.atan2(f.x-H.x,f.z-H.z); f.kvx=Math.sin(a)*16; f.kvz=Math.cos(a)*16; f.kvy=9; f.spin=6; } } shatter(H.x,0.3,H.z,['#8d8f94','#d9dde3'],8); } H.y=floor; H.vy=0; H.ground=true; H.jumps=0; if(H.fly&&floor===0&&H.vy<=0&&!jump) {} } else H.ground=false;
    H.x=clamp(H.x,-230,230); H.z=clamp(H.z,-230,230);
    // punch
    if((kb.KeyJ||S.btn.punch_t)&&H.punch<=0){ S.btn.punch_t=false; kb.KeyJ=false; H.punch=0.4; hero.userData.parts.armR.rotation.x=-1.6; if(hitFoeAt(H.x+Math.sin(H.h)*1.6,H.z+Math.cos(H.h)*1.6,1.9,1)) sfx.thud(); else sfx.tone(260,0.06,'triangle',0.04); }
    if(H.punch>0) H.punch-=dt;
    // laser
    const las=kb.KeyL||S.btn.laser; beam.visible=!!las;
    if(las){ let best=null,bd=40; for(const f of foes){ const dx=f.x-H.x, dz=f.z-H.z, d=Math.hypot(dx,dz), dot=(dx*Math.sin(H.h)+dz*Math.cos(H.h))/(d||1); if(d<bd&&dot>0.7){ bd=d; best=f; } } if(boss){ const d=Math.hypot(boss.x-H.x,boss.z-H.z); if(d<45&&d<bd+5){ best={x:boss.x,z:boss.z,y:8,boss:true}; bd=d; } }
      const sx=H.x+Math.sin(H.h)*0.3, sy=H.y+1.95, sz=H.z+Math.cos(H.h)*0.3; let ex=sx+Math.sin(H.h)*30, ey=sy-(H.fly?3:0.5), ez=sz+Math.cos(H.h)*30; if(best){ ex=best.x; ey=(best.y||0)+1; ez=best.z; if(best.boss){ ey=9; } }
      const a=new THREE.Vector3(sx,sy,sz), b=new THREE.Vector3(ex,ey,ez), mid=a.clone().add(b).multiplyScalar(0.5), L3=a.distanceTo(b); beam.position.copy(mid); beam.scale.set(1,L3,1); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());
      H.laser+=dt; if(H.laser>0.25){ H.laser=0; hitFoeAt(ex,ez,2,1); if(best&&best.boss) boss.hp-=boss.stun>0?1:0.25; } }
    // enemies
    for(let i=foes.length-1;i>=0;i--){ const f=foes[i]; const dx=H.x-f.x, dz=H.z-f.z, d=Math.hypot(dx,dz);
      if(f.hp<=0){ sc.remove(f.g); shatter(f.x,f.y+1,f.z,f.kind==='drone'?['#333','#999','#ff2a2a']:['#222','#333','#e0262b','#ffd23c'],14); dropStuds(f.x,f.z,RI(5,10)); foes.splice(i,1); continue; }
      f.h=Math.atan2(dx,dz); if(f.kvx!=null&&(f.kvy>-50)&&(Math.abs(f.kvx)+Math.abs(f.kvz)>0.4||f.y>0)){ f.x+=f.kvx*dt; f.z+=f.kvz*dt; f.kvy-=25*dt; f.y=Math.max(0,f.y+f.kvy*dt); f.kvx*=Math.exp(-2*dt); f.kvz*=Math.exp(-2*dt); const hs=hitSolid({x:f.x,y:f.y,z:f.z},0.5); if(hs){ if(hs==='x') f.kvx*=-0.5; else f.kvz*=-0.5; f.x+=f.kvx*dt*2; f.z+=f.kvz*dt*2; f.hp-=0.5; } f.g.rotation.x=f.y>0?f.spin*0.1*f.y:0; if(f.y<=0&&Math.abs(f.kvx)+Math.abs(f.kvz)<0.4){ f.kvx=null; f.g.rotation.x=0; } f.g.position.set(f.x,f.y,f.z); continue; }
      if(f.kind==='drone'){ f.ph+=dt; f.x+=Math.sin(f.ph*0.7)*6*dt; f.z+=Math.cos(f.ph*0.5)*6*dt; f.y=16+Math.sin(f.ph*2)*3; }
      else if(d>9&&d<60){ f.x+=dx/d*4*dt; f.z+=dz/d*4*dt; K.animFig(f.g,4,t,false); } else K.animFig(f.g,0,t,false);
      f.cd-=dt; if(f.cd<=0&&d<35){ f.cd=R1(1.4,2.6); const s=new THREE.Mesh(new THREE.SphereGeometry(0.25,8,6),new THREE.MeshBasicMaterial({color:'#ff3b3b'})); s.position.set(f.x,f.y+1.4,f.z); const dir=new THREE.Vector3(H.x-f.x,H.y+1-f.y-1.4,H.z-f.z).normalize().multiplyScalar(18); s.userData={v:dir,t:3}; sc.add(s); shots.push(s); sfx.tone(900,0.08,'square',0.03,0.5); }
      f.g.position.set(f.x,f.y,f.z); f.g.rotation.y=f.h; }
    if(boss&&boss.hp>0){ const dx=H.x-boss.x, dz=H.z-boss.z; boss.h=angLerp(boss.h,Math.atan2(dx,dz),1-Math.exp(-2*dt)); boss.cd-=dt; if(boss.stun>0) boss.stun-=dt;
      if(boss.cd<=0){ boss.cd=boss.hp<boss.max/2?1.6:2.4; for(let k=-1;k<=1;k++){ const s=new THREE.Mesh(new THREE.SphereGeometry(0.6,10,8),new THREE.MeshBasicMaterial({color:'#38e8ff'})); s.position.set(boss.x,9,boss.z); const a=Math.atan2(dx,dz)+k*0.25; s.userData={v:new THREE.Vector3(Math.sin(a)*16,(H.y-8)/3,Math.cos(a)*16),t:4}; sc.add(s); shots.push(s); } sfx.tone(140,0.3,'sawtooth',0.06,0.5); if(Math.random()<0.35){ boss.stun=2.5; S.msg('The mech is overheating! Hit it now!',2); } }
      boss.g.rotation.y=boss.h; boss.g.position.y=boss.stun>0?-0.6:0; S.hud.dataset.boss=Math.max(0,boss.hp)/boss.max; }
    if(boss&&boss.hp<=0&&boss.g.parent){ shatter(boss.x,8,boss.z,['#555','#333','#666','#38e8ff','#7a1fa2'],60); dropStuds(boss.x,boss.z,40); sc.remove(boss.g); }
    for(let i=shots.length-1;i>=0;i--){ const s=shots[i]; s.userData.t-=dt; s.position.addScaledVector(s.userData.v,dt); if(s.position.distanceTo(new THREE.Vector3(H.x,H.y+1,H.z))<1.1){ hurtHero(); s.userData.t=0; } if(s.userData.t<=0){ sc.remove(s); shots.splice(i,1); } }
    for(let i=bits.length-1;i>=0;i--){ const b=bits[i], u=b.userData; u.t-=dt; u.v.y-=20*dt; b.position.addScaledVector(u.v,dt); const hs=hitSolid(b.position,0.25); if(hs){ b.position.x-=u.v.x*dt; b.position.z-=u.v.z*dt; if(hs==='x') u.v.x*=-0.5; else u.v.z*=-0.5; } if(Math.hypot(b.position.x-H.x,b.position.z-H.z)<0.9&&b.position.y<H.y+2){ u.v.x+=(b.position.x-H.x)*6; u.v.z+=(b.position.z-H.z)*6; u.v.y+=2; } if(b.position.y<0.15){ b.position.y=0.15; u.v.y*=-0.35; u.v.x*=0.7; u.v.z*=0.7; } b.rotation.x+=u.w.x*dt; b.rotation.y+=u.w.y*dt; if(u.t<=0){ sc.remove(b); bits.splice(i,1); } }
    for(let i=loose.length-1;i>=0;i--){ const s=loose[i], u=s.userData; u.t-=dt; if(u.v){ u.v.y-=20*dt; s.position.addScaledVector(u.v,dt); if(s.position.y<0.4){ s.position.y=0.4; u.v=null; } } s.rotation.y+=dt*4; s.rotation.z=HP;
      const d=Math.hypot(s.position.x-H.x,s.position.z-H.z); if(d<4&&Math.abs(s.position.y-H.y)<3){ s.position.x+=(H.x-s.position.x)*dt*8; s.position.z+=(H.z-s.position.z)*dt*8; } if(d<1.1&&Math.abs(s.position.y-H.y-0.5)<2){ studs+=u.val; sfx.tone(u.val>=100?1320:1050,0.06,'square',0.04); u.t=0; } if(u.t<=0){ sc.remove(s); loose.splice(i,1); } }
    for(const r of RESC){ if(!r.saved&&r.g.position.distanceTo(new THREE.Vector3(H.x,H.y,H.z))<2.5){ r.saved=true; sc.remove(r.g); studs+=500; S.msg('Citizen rescued! +500 studs',1.6); sfx.cp(); } else if(!r.saved){ r.g.rotation.y+=dt; K.animFig(r.g,0,t,false); r.g.userData.parts.armL.rotation.x=-2.8+Math.sin(t*8)*0.4; } }
    if(chActive&&CH[ch].done()){ chActive=false; studs+=2000; sfx.cp(); S.msg(CH[ch].title.split(':')[0]+' complete! +2000 studs',3); ch++; saveH(); if(ch>=CH.length){ addCash(500,'Brick Heroes'); setTimeout(()=>dialogue([['Mayor Plum','You did it, Nova Bolt! Brickton is saved!'],['Doctor Static','This isn’t over, Bolt! I’ll rebuild!'],['Nova Bolt','And I’ll be here. Brick by brick.']],()=>S.msg('The end. Keep exploring in free play.',4)),2500); } else setTimeout(startChapter,3000); }
    if(H.inv>0) H.inv-=dt; hero.visible=!(H.inv>0&&((t*12)|0)%2);
    hero.position.set(H.x,H.y,H.z); hero.rotation.y=H.h; K.animFig(hero,H.fly?12:sp,t,!H.ground&&!H.fly||H.fly); if(H.fly){ hero.rotation.x=m>0.1?0.9:0.2; } else hero.rotation.x=0;
    if(H.punch>0.2) hero.userData.parts.armR.rotation.x=-1.6;
    const wp=chActive?CH[ch].wp():null; wpArrow2.visible=!!wp; if(wp){ wpArrow2.position.set(H.x,H.y+3.2,H.z); wpArrow2.rotation.y=Math.atan2(wp[0]-H.x,wp[1]-H.z); }
    S.hud.innerHTML=`<b>${'❤'.repeat(H.hp)}<span style="opacity:.3">${'❤'.repeat(4-H.hp)}</span></b><span>Studs ${studs.toLocaleString('en-US')}</span><span>${chActive?CH[ch].goal:(ch>=CH.length?'Free play':'')}</span>${boss&&boss.hp>0?`<span class="bossbar"><i style="width:${boss.hp/boss.max*100}%"></i></span>`:''}`;
    renderCam(dt);
  });
  function renderCam(dt){ const cy=S.yaw+Math.PI, back=H.fly?14:11, p=S.pitch; cam.position.lerp(new THREE.Vector3(H.x-Math.sin(cy)*back*Math.cos(p),H.y+2+back*Math.sin(p)+2,H.z-Math.cos(cy)*back*Math.cos(p)),Math.min(1,dt*7)); cam.lookAt(H.x,H.y+1.8,H.z);
    S.sun.position.set(H.x+50,90,H.z+30); S.sun.target.position.set(H.x,0,H.z); S.sun.target.updateMatrixWorld(); }
}
function consoleMenu2(){ openDialog('Lumen Station','Pick a game.',[{label:'Brick Racers',act:brickRacers},{label:'Brick Heroes',act:brickHeroes},{label:'Blockcraft',act:blockcraft},{label:'Air Hockey',act:airHockey},{label:'Not now',act:closeDialog}]); }
