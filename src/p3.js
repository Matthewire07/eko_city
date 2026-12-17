// ---------------- vehicles (defs) ----------------
const VCOL={glass:'#22344a',trim:'#24272b',chrome:'#b9bfc7',interior:'#3a3d42',stripe:'#f4f4f4',head:'#fff6d8',tail:'#ff3a2e',amber:'#ffae1a',black:'#1b1d20',white:'#f2f2ee',sign:'#ffe27a'};
const VEH={
  coupe:{name:'Coupe',len:4.4,wid:2.0,r:.42,tw:.32,wx:.98,wz:1.35,max:36,acc:15,turn:1.75,grip:9,sand:.6,eye:1.35,
    parts:[['box','paint',0,.74,0,2.0,.62,4.4],['box','paint',0,1.12,1.45,1.96,.2,1.3],['box','glass',0,1.38,-.3,1.72,.66,2.2],['box','paint',0,1.74,-.35,1.76,.09,2.0],['box','trim',0,.52,2.2,2.04,.26,.22],['box','trim',0,.52,-2.2,2.04,.26,.22]],
    lights:[[.62,.86,2.22,.46,.18,.05,'head'],[-.62,.86,2.22,.46,.18,.05,'head'],[.62,.9,-2.22,.46,.16,.05,'tail'],[-.62,.9,-2.22,.46,.16,.05,'tail']]},
  sports:{name:'Sports',len:4.6,wid:2.06,r:.4,tw:.36,wx:1.0,wz:1.45,max:47,acc:21,turn:1.9,grip:10,sand:.45,eye:1.05,
    parts:[['box','paint',0,.6,0,2.06,.48,4.6],['box','paint',0,.88,1.35,2.0,.14,1.8],['box','glass',0,1.08,-.35,1.72,.5,1.9],['box','paint',0,1.36,-.45,1.74,.07,1.4],['box','stripe',0,.96,1.35,.42,.02,1.8],['box','stripe',0,1.4,-.45,.42,.02,1.4],['box','trim',0,1.18,-2.15,2.0,.08,.5],['box','trim',.62,1.0,-2.1,.1,.3,.12],['box','trim',-.62,1.0,-2.1,.1,.3,.12],['box','trim',0,.44,2.3,2.08,.2,.2],['box','trim',0,.44,-2.3,2.08,.2,.2]],
    lights:[[.66,.74,2.31,.5,.12,.05,'head'],[-.66,.74,2.31,.5,.12,.05,'head'],[0,.8,-2.31,1.6,.1,.05,'tail']]},
  pickup:{name:'Pickup',len:5.4,wid:2.2,r:.55,tw:.42,wx:1.05,wz:1.75,max:33,acc:13,turn:1.55,grip:8,sand:.85,eye:1.85,
    parts:[['box','paint',0,1.0,0,2.2,.75,5.4],['box','glass',0,1.75,.45,2.0,.8,1.9],['box','paint',0,2.18,.4,2.04,.1,1.8],['box','paint',1.05,1.55,-1.5,.1,.4,2.4],['box','paint',-1.05,1.55,-1.5,.1,.4,2.4],['box','paint',0,1.55,-2.65,2.2,.4,.1],['box','interior',0,1.38,-1.5,2.0,.02,2.4],['box','chrome',0,.72,2.72,2.24,.3,.14],['box','chrome',0,.72,-2.72,2.24,.3,.14],['box','amber',0,2.26,.6,1.2,.08,.2]],
    lights:[[.7,1.15,2.71,.5,.22,.05,'head'],[-.7,1.15,2.71,.5,.22,.05,'head'],[.92,1.2,-2.71,.3,.3,.05,'tail'],[-.92,1.2,-2.71,.3,.3,.05,'tail']]},
  buggy:{name:'Buggy',len:3.8,wid:2.2,r:.6,tw:.5,wx:1.12,wz:1.3,max:35,acc:18,turn:2.0,grip:10.5,sand:1.0,eye:1.75,
    parts:[['box','paint',0,.9,0,1.5,.35,3.4],['box','paint',0,1.05,1.55,1.4,.3,.6],['box','interior',0,1.3,-.25,1.2,.45,.9],['box','chrome',0,1.25,-1.45,.9,.5,.6],['box','trim',.7,1.65,.5,.1,1.15,.1],['box','trim',-.7,1.65,.5,.1,1.15,.1],['box','trim',.7,1.65,-1.0,.1,1.15,.1],['box','trim',-.7,1.65,-1.0,.1,1.15,.1],['box','trim',.7,2.22,-.25,.12,.12,1.62],['box','trim',-.7,2.22,-.25,.12,.12,1.62],['box','trim',0,2.22,.5,1.52,.12,.12],['box','trim',0,2.22,-1.0,1.52,.12,.12],['box','trim',0,.75,1.95,1.6,.2,.2]],
    lights:[[.45,1.15,1.86,.3,.2,.05,'head'],[-.45,1.15,1.86,.3,.2,.05,'head'],[.5,1.0,-1.72,.2,.15,.05,'tail'],[-.5,1.0,-1.72,.2,.15,.05,'tail']]},
  taxi:{len:4.4,wid:2.0,r:.42,tw:.32,wx:.98,wz:1.35,
    parts:[['box','paint',0,.74,0,2.0,.62,4.4],['box','paint',0,1.12,1.45,1.96,.2,1.3],['box','glass',0,1.38,-.3,1.72,.66,2.2],['box','paint',0,1.74,-.35,1.76,.09,2.0],['box','trim',0,.52,2.2,2.04,.26,.22],['box','trim',0,.52,-2.2,2.04,.26,.22],['box','black',0,.95,0,2.02,.12,3.0],['box','sign',0,1.92,-.3,.9,.28,.35]],
    lights:[[.62,.86,2.22,.46,.18,.05,'head'],[-.62,.86,2.22,.46,.18,.05,'head'],[.62,.9,-2.22,.46,.16,.05,'tail'],[-.62,.9,-2.22,.46,.16,.05,'tail']]},
  van:{len:5.0,wid:2.1,r:.45,tw:.34,wx:1.0,wz:1.75,
    parts:[['box','paint',0,1.45,0,2.1,2.0,5.0],['box','glass',0,1.95,2.5,1.9,.75,.06],['box','glass',0,2.0,-.3,2.12,.55,3.4],['box','trim',0,.55,2.5,2.14,.3,.2],['box','trim',0,.55,-2.5,2.14,.3,.2]],
    lights:[[.7,1.0,2.51,.4,.22,.05,'head'],[-.7,1.0,2.51,.4,.22,.05,'head'],[.85,1.1,-2.51,.25,.4,.05,'tail'],[-.85,1.1,-2.51,.25,.4,.05,'tail']]},
  bus:{len:11,wid:2.5,r:.55,tw:.42,wx:1.1,wz:3.7,
    parts:[['box','paint',0,1.85,0,2.5,2.7,11],['box','glass',0,2.45,-.3,2.52,.9,9.6],['box','glass',0,2.1,5.5,2.3,1.6,.06],['box','stripe',0,1.25,0,2.52,.25,11.02],['box','white',0,3.3,-1,1.6,.3,3]],
    lights:[[.85,1.05,5.51,.4,.22,.05,'head'],[-.85,1.05,5.51,.4,.22,.05,'head'],[.95,1.1,-5.51,.3,.4,.05,'tail'],[-.95,1.1,-5.51,.3,.4,.05,'tail']]},
};
const _vm=new T.Matrix4();
function vparts(def,paint,wheels,lights){
  const items=[]; let count=0;
  const add=(g,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{ _e.set(rx,ry,rz,'YXZ'); _q.setFromEuler(_e); _vm.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz)); const src=G[g]; items.push({src,m:_vm.clone(),c:col(c==='paint'?paint:(VCOL[c]||c))}); count+=src.attributes.position.count; };
  for(const p of def.parts) add(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8]||0,p[9]||0,p[10]||0);
  if(lights) for(const l of def.lights) add('box',l[6],l[0],l[1],l[2],l[3],l[4],l[5]);
  if(wheels) for(const [sx,sz] of (def.bike?[[0,1],[0,-1]]:[[1,1],[-1,1],[1,-1],[-1,-1]])){
    add('cyl','black',sx*def.wx,def.r,sz*def.wz,def.r*2,def.tw,def.r*2,0,0,HP);
    add('cyl','chrome',sx*(def.wx+0.01),def.r,sz*def.wz,def.r*1.05,def.tw+0.02,def.r*1.05,0,0,HP);
  }
  return mergeItems(items,count);
}
function lightGeo(def){ const items=[]; let c=0; for(const l of def.lights){ _vm.compose(_p.set(l[0],l[1],l[2]),_q.identity(),_s.set(l[3],l[4],l[5])); items.push({src:G.box,m:_vm.clone(),c:col(VCOL[l[6]])}); c+=G.box.attributes.position.count; } return mergeItems(items,c); }
const wheelGeoCache={};
function wheelGeo(def){ const k=def.r+'_'+def.tw; if(wheelGeoCache[k]) return wheelGeoCache[k];
  const items=[]; _e.set(0,0,HP); _q.setFromEuler(_e);
  _vm.compose(_p.set(0,0,0),_q,_s.set(def.r*2,def.tw,def.r*2)); items.push({src:G.cyl,m:_vm.clone(),c:col(VCOL.black)});
  _vm.compose(_p.set(0,0,0),_q,_s.set(def.r*1.05,def.tw+0.02,def.r*1.05)); items.push({src:G.cyl6,m:_vm.clone(),c:col(VCOL.chrome)});
  return wheelGeoCache[k]=mergeItems(items,G.cyl.attributes.position.count+G.cyl6.attributes.position.count); }
const CARCOL=['#f2f0ea','#2f4a6b','#9a2a2a','#c9c3b4','#3d6b4f','#d9a13b','#2a2c30','#6c7a89','#7b3f6b','#3a7ca5','#b5651d','#e8e8e8'];
function staticCar(type,color,x,z,ry){
  const def=VEH[type]; if(type==='taxi') color='#f7c600'; const g=vparts(def,color,true,true);
  _e.set(0,ry,0,'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x,0,z),_q,_s.set(1,1,1));
  SB.push('phong',g,_m,null);
  const ax=Math.abs(Math.sin(ry))>0.5;
  blockerC(x,z,ax?def.len:def.wid,ax?def.wid:def.len,1.7);
}

// ---------------- dynamic registries ----------------
const TREES=[], PINES=[], SL=[], CONES=[], FOUNTAINS=[], SMOKERS=[], CLOCKS=[], SPIN=[], BOB=[], UPDATERS=[];
const TREECOL=['#4f8a3a','#5f9a43','#3f7a37','#6aa04a','#7a9e3c','#86a845'];
const tree=(x,z,s)=>TREES.push({x,z,s:s||R1(0.85,1.25),c:pick(TREECOL),y:SW});
const pine=(x,z,s,y=SW)=>PINES.push({x,z,s:s||R1(0.9,1.5),c:pick(['#2f5f3a','#3a6b3f','#2c5634','#41704a']),y});
const signMats={};
function signMat(text,bg,fg){ const k='s_'+text; if(!M[k]){ const t=signTex(text,bg,fg); M[k]=new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0.25}); emissiveMats.push({m:M[k],k:0.9,base:0.25}); } return k; }
SIGNS.forEach(s=>signMat(s[0],s[1],s[2]));
const SHOPS=['Noodle Bar','Café Orbit','Books & Beans','Pharmacy','Pixel Arcade','Fresh Market','Barber','Taco Wave','Bakery','Flowers'];
const shopSign=()=>'s_'+pick(SHOPS);
const AWN=['#c0392b','#2e86ab','#27ae60','#f39c12','#8e44ad','#d35400','#16a085'];
const PASTEL=['#f3d9b1','#f6c6a8','#cfe3c6','#bcd7e6','#f2e3a1','#e8c0c8','#f4efe0','#d9c3e6','#ffd8a8'];
const ROOFC=['#b5523b','#a5452f','#c26a46','#8f3b2b','#6d4c41'];
const ROOFC2=['#4b4f57','#6b4a3a','#7a3b2e','#3f4a5a','#5c5f4f'];
const HOUSEC=['#ffffff','#f3e6cf','#dfe9f2','#e8f1df','#f6dcd2','#efe6c8','#d8dde6'];
const CONTC=['#c0392b','#2e6da4','#2a8c5a','#e67e22','#7f8c8d','#16a085','#8e3b46','#d4ac0d','#34495e'];
const CONT_G=(()=>{ const g=new T.BoxGeometry(6.1,2.6,2.44), uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*3); return ni(g); })();
function container(x,yb,z,c,ry=0,batch=SB){ if(batch===SB) regWall(x,yb,z,6.1,2.6,2.44,ry); put('corr',CONT_G,c,x,yb+1.3,z,1,1,1,ry,0,0,batch); }
function bench(x,z,ry,y=SW){
  const [a,b]=rot(ry,0,0.25);
  box('lam','#8a6040',x,y+0.42,z,2.2,0.1,0.6,ry);
  put('lam','box','#8a6040',x+a,y+0.8,z+b,2.2,0.45,0.08,ry);
  for(const s of [-0.95,0.95]){ const [c,d]=rot(ry,s,0); box('lam','#33373c',x+c,y,z+d,0.1,0.42,0.55,ry); }
}
function streetLight(x,z,ry,y=SW){ SL.push({x,z,ry,y}); }
function lightsAround(cx,cz){ const e=BLK/2-0.8; for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) for(const t of [-10,10]) streetLight(cx+nx*e+(nz?t:0),cz+nz*e+(nx?t:0),Math.atan2(nx,nz)); }
function edgeTrees(cx,cz,p=0.6,fn=tree){ const e=BLK/2-1.4; for(const t of [-15,-4,4,15]) for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) if(rng()<p) fn(cx+nx*e+(nz?t:0),cz+nz*e+(nx?t:0)); }
function palm(x,z,s=R1(0.85,1.15),y=0){ PALMS.push({x,z,s,y,ry:R1(0,TAU),v:RI(0,2)}); return;
  const ang=R1(0,TAU), lx=Math.sin(ang), lz=Math.cos(ang); let top=y;
  for(let k=0;k<6;k++){ const off=k*k*0.045*s; put('lam','cyl6',k%2?'#8a6a48':'#7a5c3e',x+lx*off,y+(k+0.5)*1.3*s,z+lz*off,0.55-k*0.04,1.32*s,0.55-k*0.04); top=y+(k+1)*1.3*s; }
  const tx=x+lx*25*0.045*s, tz=z+lz*25*0.045*s;
  for(let k=0;k<8;k++){ const ry=k/8*TAU+ang, rx=R1(0.35,0.7), len=4.6*s; const [ox,oz]=rot(ry,0,Math.cos(rx)*len/2);
    put('lam','box',pick(['#3f8a3a','#4f9a43','#5aa04a']),tx+ox,top-Math.sin(rx)*len/2,tz+oz,1.0*s,0.08,len,ry,rx); }
  for(let k=0;k<3;k++) put('lam','ico0','#6b4a2a',tx+R1(-.4,.4),top-0.4,tz+R1(-.4,.4),0.5,0.5,0.5);
}
function umbrella(x,z,c){
  put('lam','cyl6','#e8e8e8',x,1.2,z,0.1,2.4,0.1);
  put('lam','cone8',c,x,2.55,z,3.2,0.7,3.2);
  box('lam',pick(['#ff6b6b','#4ecdc4','#ffe66d','#a29bfe','#fd79a8']),x+1.4,0.01,z+0.5,1.0,0.04,1.9,R1(-.3,.3));
  blockerC(x,z,0.5,0.5,2.4);
}

// ---------------- ground ----------------
function buildGround(){
  const gt=grassTex(); gt.repeat.set(400,200);
  const grass=new T.Mesh(new T.PlaneGeometry(5000,2600+L),new T.MeshLambertMaterial({map:gt}));
  grass.rotation.x=-HP; grass.position.set(0,-0.4,(L-2600)/2); grass.receiveShadow=true; scene.add(grass);
  const at=asphaltTex(); at.repeat.set(L*2/7,L*2/7);
  const asph=new T.Mesh(new T.PlaneGeometry(L*2,L*2),new T.MeshLambertMaterial({map:at}));
  asph.rotation.x=-HP; asph.receiveShadow=true; scene.add(asph);
  const st=sandTex(); st.repeat.set(5000/8,(SHORE-L)/8);
  const sand=new T.Mesh(new T.PlaneGeometry(5000,SHORE-L),new T.MeshLambertMaterial({map:st}));
  sand.rotation.x=-HP; sand.position.set(0,0,(L+SHORE)/2); sand.receiveShadow=true; scene.add(sand);
  const slope=new T.Mesh(G.wedge,new T.MeshLambertMaterial({color:'#cdb886'}));
  slope.scale.set(5000,1.8,14); slope.rotation.y=Math.PI; slope.position.set(0,-1.8,SHORE+7); slope.receiveShadow=true; scene.add(slope);
  // curbs
  const cm='#b9b3a6';
  box('lam',cm,0,0,-L-0.6,L*2+2.4,0.35,1.2); box('lam',cm,L+0.6,0,0,1.2,0.35,L*2); box('lam',cm,-L-0.6,0,0,1.2,0.35,L*2);
  // dock
  box('lam','#a9a8a2',(HARBOR_X+L)/2,-0.08,(L+SHORE)/2,L-HARBOR_X,0.11,SHORE-L);
  box('lam','#8d8a82',(HARBOR_X+L)/2,-5,SHORE+0.6,L-HARBOR_X,5.03,1.2);
  box('lam','#e3b13a',(HARBOR_X+L)/2,0.03,SHORE-1,L-HARBOR_X,0.02,0.35);
  for(let x=HARBOR_X+6;x<L;x+=12) put('lam','cyl','#2c2f33',x,0.35,SHORE-0.4,0.6,0.7,0.6);
  box('lam','#e3b13a',HARBOR_X,0.03,(L+SHORE)/2,0.35,0.02,SHORE-L);
}

// ---------------- road markings ----------------
function instanced(geo,mat,list,shadow=false){
  const im=new T.InstancedMesh(geo,mat,Math.max(1,list.length)); const d=new T.Object3D();
  list.forEach((o,i)=>{ d.position.set(o.x,o.y||0,o.z); d.rotation.set(o.rx||0,o.ry||0,o.rz||0,'YXZ'); const s=o.s||1; d.scale.set(o.sx||s,o.sy||s,o.sz||s); d.updateMatrix(); im.setMatrixAt(i,d.matrix); if(o.c) im.setColorAt(i,col(o.c)); });
  if(!list.length) im.count=0;
  im.castShadow=shadow; im.receiveShadow=shadow; im.frustumCulled=false; scene.add(im); return im;
}
function buildMarkings(){
  const dashes=[], stripes=[], stops=[];
  const nearX=t=>LINES.some(c=>Math.abs(t-c)<ROAD/2+5);
  for(const c of LINES) for(let t=-L+3;t<L-3;t+=6){ if(nearX(t)) continue; dashes.push({x:c,y:0.015,z:t}); dashes.push({x:t,y:0.015,z:c,ry:HP}); }
  for(const cx of LINES) for(const cz of LINES) for(const s of [-1,1]){
    const d=ROAD/2+2;
    for(let i=0;i<6;i++){ const o=-ROAD/2+1.4+i*2.25;
      if(Math.abs(cz+s*d)<L-1) stripes.push({x:cx+o,y:0.015,z:cz+s*d});
      if(Math.abs(cx+s*d)<L-1) stripes.push({x:cx+s*d,y:0.015,z:cz+o,ry:HP}); }
    // stop lines on the approach lane (right side)
    if(Math.abs(cz+s*(d+2.2))<L-1) stops.push({x:cx+s*3.4,y:0.016,z:cz+s*(d+2.2)});
    if(Math.abs(cx+s*(d+2.2))<L-1) stops.push({x:cx+s*(d+2.2),y:0.016,z:cz-s*3.4,ry:HP});
  }
  const paint=new T.MeshLambertMaterial({color:'#ece5c8'});
  instanced(new T.BoxGeometry(0.25,0.02,2.6),paint,dashes);
  instanced(new T.BoxGeometry(1.0,0.02,3.2),paint,stripes);
  instanced(new T.BoxGeometry(6.4,0.02,0.5),paint,stops);
  // edge lines
  const edges=[];
  for(const c of LINES) for(let k=0;k<LINES.length-1;k++){ const a=LINES[k]+ROAD/2+0.6, b=LINES[k+1]-ROAD/2-0.6, m=(a+b)/2, len=b-a;
    for(const s of [-1,1]){ edges.push({x:c+s*(ROAD/2-0.5),y:0.015,z:m,sz:len}); edges.push({x:m,y:0.015,z:c+s*(ROAD/2-0.5),sx:len}); } }
  edges.forEach(e=>{ if(e.sz){e.sx=1;e.sy=1;} else {e.sz=1;e.sy=1;} });
  instanced(new T.BoxGeometry(0.15,0.02,1),new T.MeshLambertMaterial({color:'#d8d2bb'}),edges.map(e=>e.sz?{x:e.x,y:e.y,z:e.z,sx:1,sy:1,sz:e.sz}:{x:e.x,y:e.y,z:e.z,sx:1,sy:1,sz:e.sx,ry:HP}));
}

// ---------------- blocks ----------------
const SLAB={downtown:'#c2bdb3',midtown:'#bdb6a8',old:'#c9bca6',suburb:'#c8c3b6',harbor:'#a8a69e',beachfront:'#d6ccb4'};
function midBuilding(x,z,w,d,h,fx,fz,mi){
  fbox(mi,x,SW,z,w,h,d,16,16);
  box('lam','#2f3c4a',x,SW,z,w+0.14,3.4,d+0.14);
  box('lam',pick(['#5f6369','#6b6f75','#4f5359']),x,SW+h,z,w+0.3,0.6,d+0.3);
  if(rng()<0.45) neonRect(x,SW+h+0.75,z,w+0.35,d+0.35,pick(NEONC));
  const fd=fx?w/2:d/2, along=fx?d:w, ry=Math.atan2(fx,fz);
  put(shopSign(),'plane',null,x+fx*(fd+0.13),SW+4.15,z+fz*(fd+0.13),Math.min(along*0.7,6),1.25,1,ry);
  put('lam','box',pick(AWN),x+fx*(fd+0.8),SW+3.05,z+fz*(fd+0.8),Math.min(along*0.8,10),0.08,1.6,ry,0.3);
  const top=SW+h+0.6, n=RI(0,3);
  for(let k=0;k<n;k++){ const s=R1(1.4,3); box('lam','#8d9299',x+R1(-.5,.5)*(w-s-2),top,z+R1(-.5,.5)*(d-s-2),s,R1(1,2.2),s*1.3); }
  if(h<34&&rng()<0.35){ const tx=x+R1(-.5,.5)*(w-5),tz=z+R1(-.5,.5)*(d-5);
    box('lam','#5b5e62',tx,top,tz,2,1.4,2); put('lam','cyl','#7a5a3c',tx,top+2.6,tz,2.7,2.4,2.7); put('lam','cone','#6a4c32',tx,top+4.3,tz,3,1,3); }
  else if(rng()<0.35){ const bx=x+fx*(fd-1.5), bz=z+fz*(fd-1.5);
    for(const s of [-3.5,3.5]){ const [ox,oz]=rot(ry,s,-0.3); box('lam','#3a3d42',bx+ox,top,bz+oz,0.3,4.2,0.3); }
    put('lam','box','#2a2d31',bx,top+5.7,bz,11.4,5.9,0.3,ry);
    const [ox,oz]=rot(ry,0,0.17); put('bill'+RI(0,4),'plane',null,bx+ox,top+5.7,bz+oz,11,5.5,1,ry); }
}
function buildMidtown(cx,cz){
  const inner=BLK-8, nx=rng()<0.5?1:2, nz=rng()<0.5?1:2, lw=inner/nx, ld=inner/nz;
  for(let ix=0;ix<nx;ix++) for(let iz=0;iz<nz;iz++){
    const lx=cx-inner/2+lw*(ix+0.5), lz=cz-inner/2+ld*(iz+0.5);
    const w=lw-1-rng()*3, d=ld-1-rng()*3, h=R1(12,28)+(rng()<0.3?R1(8,22):0);
    let fx=nx===2?Math.sign(lx-cx):0, fz=nz===2?Math.sign(lz-cz):0;
    if(fx&&fz){ if(rng()<0.5) fx=0; else fz=0; }
    if(!fx&&!fz){ const o=pick([[1,0],[-1,0],[0,1],[0,-1]]); fx=o[0]; fz=o[1]; }
    midBuilding(lx,lz,w,d,h,fx,fz,'mid'+RI(0,7));
  }
  edgeTrees(cx,cz,0.6,(x,z)=>palm(x,z,R1(0.85,1.1),SW));
}
function tower(x,z,w,d,h){
  const gm='glass'+RI(0,GLASS.length-1);
  box('lam','#27313b',x,SW,z,w+0.6,4.2,d+0.6);
  box('lam','#d9dde2',x,SW+4.2,z,w+1.2,0.5,d+1.2);
  let y=SW+4.7, tw=w, td=d, rem=Math.max(20,h-4.7);
  const t=rng();
  if(t<0.2){ const rr=Math.min(w,d)/2; put(gm,cylSide(rr,rem,16,16),null,x,y+rem/2,z); put('lam','cyl24','#4a525c',x,y+rem+0.3,z,rr*2+0.4,0.6,rr*2+0.4); y+=rem+0.6; tw=td=rr*1.4; }
  else if(t<0.55){ const tiers=RI(2,3); for(let k=0;k<tiers;k++){ const th=k===tiers-1?rem:rem*R1(0.4,0.55); fbox(gm,x,y,z,tw,th,td,16,16); box('lam','#4a525c',x,y+th,z,tw+0.4,0.7,td+0.4); y+=th+0.7; rem-=th; if(k<tiers-1){tw*=0.74; td*=0.74;} } }
  else { fbox(gm,x,y,z,tw,rem,td,16,16); box('lam','#4a525c',x,y+rem,z,tw+0.4,0.8,td+0.4); y+=rem+0.8; }
  const c=rng();
  if(c<0.3&&Math.min(tw,td)>10){ const s=Math.min(tw,td)*0.8; put('helipad','cyl24',null,x,y+0.15,z,s,0.3,s); for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]) put('blink','box',null,x+a*s*0.45,y+0.4,z+b*s*0.45,.4,.4,.4); }
  else if(c<0.65){ neonRect(x,y-0.3,z,tw+0.5,td+0.5,pick(NEONC)); const sh=R1(10,28); put('phong','cone8','#c9ced6',x,y+sh/2,z,1.4,sh,1.4); put('blink','box',null,x,y+sh+0.3,z,.6,.6,.6); }
  else { box('lam','#8d9299',x+R1(-2,2),y,z+R1(-2,2),tw*0.4,2.5,td*0.4); put('blink','box',null,x,y+3,z,.5,.5,.5); }
}
function buildDowntown(cx,cz,i,j){
  const dist=Math.hypot(i,j+0.5), hb=lerp(150,72,clamp(dist/2.4,0,1));
  const r=rng(); let fps;
  if(r<0.4) fps=[[R1(-1,1),R1(-1,1),R1(22,28),R1(22,28),1]];
  else if(r<0.72){ fps=rng()<0.5?[[-8.5,0,R1(12,14.5),R1(22,28),.85],[8.5,0,R1(12,14.5),R1(22,28),.85]]:[[0,-8.5,R1(22,28),R1(12,14.5),.85],[0,8.5,R1(22,28),R1(12,14.5),.85]]; }
  else fps=[[-8.5,-8.5],[8.5,-8.5],[-8.5,8.5],[8.5,8.5]].map(([a,b])=>[a,b,R1(12,14),R1(12,14),.55]);
  for(const f of fps) tower(cx+f[0],cz+f[1],f[2],f[3],hb*R1(0.6,1.15)*f[4]);
  edgeTrees(cx,cz,0.5,(x,z)=>palm(x,z,R1(0.9,1.15),SW));
}
let SCULPT=null, SCREEN=null;
function buildPlaza(cx,cz){
  box('lam','#ddd6c8',cx,SW,cz,BLK-3,0.05,BLK-3);
  for(let k=-2;k<=2;k++){ box('lam','#cfc6b6',cx+k*7,SW+0.051,cz,0.4,0.01,BLK-3); box('lam','#cfc6b6',cx,SW+0.051,cz+k*7,BLK-3,0.01,0.4); }
  put('lam','cyl24','#cfc8bb',cx,SW+0.4,cz,15,0.8,15);
  put('phong','cyl24','#58acd8',cx,SW+0.7,cz,13.8,0.14,13.8);
  put('lam','cyl24','#d8d1c4',cx,SW+1.6,cz,2.4,3,2.4);
  put('lam','cyl24','#cfc8bb',cx,SW+3.1,cz,5.5,0.4,5.5);
  put('phong','cyl24','#58acd8',cx,SW+3.32,cz,5,0.1,5);
  put('lam','cyl','#d8d1c4',cx,SW+3.9,cz,0.8,1.2,0.8);
  FOUNTAINS.push({x:cx,y:SW+4.4,z:cz});
  for(let k=0;k<8;k++){ const a=k/8*TAU+0.2; bench(cx+Math.sin(a)*11.5,cz+Math.cos(a)*11.5,a+Math.PI); }
  for(let k=0;k<8;k++){ const a=k/8*TAU+0.6; tree(cx+Math.sin(a)*16,cz+Math.cos(a)*16,1.1); }
  box('lam','#8a8f96',cx-13,SW,cz-13,3,2.5,3);
  SCULPT=new T.Mesh(new T.TorusKnotGeometry(2.1,0.55,110,12),new T.MeshPhongMaterial({color:'#d9dee6',shininess:120,specular:0xffffff}));
  SCULPT.position.set(cx-13,SW+6.2,cz-13); SCULPT.castShadow=true; scene.add(SCULPT);
  for(const s of [-5.5,5.5]) box('lam','#30353c',cx+15.5,SW,cz+10+s,0.8,12.5,0.8);
  box('lam','#20242a',cx+15.5,SW+6.2,cz+10,0.6,6.8,12.4);
  const sc=mkC(512,256); const st=tex(sc,false); SCREEN={c:sc,g:sc.getContext('2d'),t:st,k:0};
  const sm=new T.Mesh(new T.PlaneGeometry(11.6,6.2),new T.MeshBasicMaterial({map:st,toneMapped:false}));
  sm.position.set(cx+15.85,SW+9.6,cz+10); sm.rotation.y=HP; scene.add(sm);
}
function oldHouse(x,z,W,D,h,fx,fz){
  fbox('old',x,SW,z,W,h,D,8,8,pick(PASTEL));
  const alongX=fz!==0;
  put('lam','prism',pick(ROOFC),x,SW+h,z,(alongX?D:W)+0.8,R1(2.4,3.8),(alongX?W:D)+0.3,alongX?HP:0);
  box('lam','#8b5a44',x+(alongX?R1(-W/3,W/3):R1(-1,1)),SW+h+0.6,z+(alongX?R1(-1,1):R1(-D/3,D/3)),0.8,2.6,0.8);
  const fd=fx?W/2:D/2, along=fx?D:W, ry=Math.atan2(fx,fz);
  box('lam','#4a3326',x+fx*(fd+0.02),SW,z+fz*(fd+0.02),fx?0.1:1.2,2.3,fx?1.2:0.1);
  if(rng()<0.45){
    put(shopSign(),'plane',null,x+fx*(fd+0.06),SW+3.3,z+fz*(fd+0.06),Math.min(along*0.75,4.6),1.0,1,ry);
    put('lam','box',pick(AWN),x+fx*(fd+0.7),SW+2.55,z+fz*(fd+0.7),Math.min(along*0.85,6),0.07,1.4,ry,0.32);
    camBlk(x+fx*(fd+0.7),z+fz*(fd+0.7),Math.min(along*0.85,6),1.5,SW+2.2,SW+2.95,ry);
  }
}
function buildOldTown(cx,cz){
  const front=BLK/2-3.4, depth=9;
  for(const side of [-1,1]){
    let t=-front; while(t<front-0.5){ let w=R1(6,9); if(front-t-w<4) w=front-t; oldHouse(cx+t+w/2,cz+side*(front-depth/2),w,depth,R1(7,12.5),0,side); t+=w; }
    t=-front+depth; while(t<front-depth-0.5){ let w=R1(6,9); if(front-depth-t-w<4) w=front-depth-t; oldHouse(cx+side*(front-depth/2),cz+t+w/2,depth,w,R1(7,12.5),side,0); t+=w; }
  }
  const inner=(front-depth)*2-1;
  box('lam','#7ea05a',cx,SW,cz,inner,0.08,inner);
  tree(cx+R1(-3,3),cz+R1(-3,3),1.2); if(rng()<0.7) tree(cx+R1(-4,4),cz+R1(-4,4),0.9);
}
function buildMarket(cx,cz){
  box('lam','#b9ab92',cx,SW,cz,BLK-2,0.06,BLK-2);
  for(let k=-4;k<=4;k++){ box('lam','#ab9c82',cx+k*4.3,SW+0.061,cz,0.15,0.01,BLK-2); box('lam','#ab9c82',cx,SW+0.061,cz+k*4.3,BLK-2,0.01,0.15); }
  fbox('old',cx,SW,cz,7,24,7,8,8,'#ead8b2',0,0);
  box('lam','#cdbb94',cx,SW+24,cz,8,1,8);
  put('lam','pyr','#5f8f7a',cx,SW+25+5,cz,8.4,10,8.4);
  put('lam','cyl6','#c9a94a',cx,SW+35.6,cz,0.25,1.6,0.25);
  for(const [fx,fz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const ry=Math.atan2(fx,fz); put('clock','plane',null,cx+fx*3.52,SW+19.5,cz+fz*3.52,4.2,4.2,1,ry);
    const piv=new T.Group(); piv.position.set(cx+fx*3.58,SW+19.5,cz+fz*3.58); piv.rotation.y=ry; scene.add(piv);
    const hm=new T.MeshBasicMaterial({color:'#1c1c1c'});
    const hp=new T.Group(), mp=new T.Group(); piv.add(hp,mp);
    const hh=new T.Mesh(new T.BoxGeometry(0.22,1.15,0.05),hm); hh.position.y=0.5; hp.add(hh);
    const mh=new T.Mesh(new T.BoxGeometry(0.15,1.7,0.05),hm); mh.position.y=0.75; mh.position.z=0.03; mp.add(mh);
    CLOCKS.push({hp,mp});
  }
  for(let k=0;k<8;k++){
    const a=k/8*TAU+0.39, x=cx+Math.sin(a)*13, z=cz+Math.cos(a)*13, ry=a+Math.PI, cc=pick(AWN);
    box('lam','#8a6a4a',x,SW,z,3.2,0.9,1.4,ry);
    for(const [sx,sz] of [[-1.5,-0.65],[1.5,-0.65],[-1.5,0.65],[1.5,0.65]]){ const [ox,oz]=rot(ry,sx,sz); box('lam','#5a4634',x+ox,SW,z+oz,0.12,2.5,0.12,ry); }
    put('lam','prism',cc,x,SW+2.5,z,2.0,0.9,3.6,ry+HP);
    for(let q=0;q<5;q++){ const [ox,oz]=rot(ry,-1.2+q*0.6,R1(-.3,.3)); box('lam',pick(['#e74c3c','#f39c12','#27ae60','#f1c40f','#8e44ad']),x+ox,SW+0.9,z+oz,0.45,0.3,0.45,ry); }
  }
  if(typeof hasMdl==='function'&&hasMdl('crate')) for(let k=0;k<8;k++){ const a=k/8*TAU+0.39+TAU/16, x=cx+Math.sin(a)*13.5, z=cz+Math.cos(a)*13.5, ry=a+Math.PI;
    const m=['crate','pushcart','drum_blue','crate_open','wheelbarrow','crate','drum_red','crate_open'][k]; mdlPut(SB,m,x,SW,z,m==='pushcart'||m==='wheelbarrow'?ry+HP:ry);
    if(m==='crate'){ const [ox,oz]=rot(ry,0.6,0); mdlPut(SB,'crate',x+ox,SW,z+oz,ry+0.3); mdlPut(SB,'crate',x+ox*0.5,SW+0.41,z+oz*0.5,ry+0.1); } }
}
function buildSuburb(cx,cz){
  for(const lx of [-1,1]) for(const lz of [-1,1]){
    const ox=cx+lx*8.6, oz=cz+lz*8.6, fz=lz;
    box('lam','#86b05e',ox,SW,oz,16.6,0.1,16.6);
    const hw=R1(8.5,10), hd=R1(7,8.3), two=rng()<0.6, hh=two?6.2:3.4, hx=ox-lx*1.6, hz=oz-fz*1.2;
    fbox('house',hx,SW+0.1,hz,hw,hh,hd,8,8,pick(HOUSEC),0,0);
    put('lam','prism',pick(ROOFC2),hx,SW+0.1+hh,hz,hd+0.9,R1(2,2.8),hw+0.6,HP);
    box('lam','#7a4b35',hx,SW+0.1,hz+fz*(hd/2+0.04),1.1,2.2,0.08);
    const gx=hx+lx*(hw/2+2.4), gz=hz+fz*0.8;
    box('lam','#ece8df',gx,SW+0.1,gz,4.6,3,6.2); box('lam','#9a9a94',gx,SW+3.1,gz,4.8,0.2,6.4);
    box('lam','#cfc8ba',gx,SW+0.1,gz+fz*3.12,3.6,2.4,0.05);
    const z0=gz+fz*3.15, z1=oz+fz*8.3; box('lam','#a3a39c',gx,SW+0.1,(z0+z1)/2,3.8,0.04,Math.abs(z1-z0));
    const d0=hz+fz*(hd/2), d1=oz+fz*8.3; box('lam','#cfc9bb',hx,SW+0.1,(d0+d1)/2,1.2,0.04,Math.abs(d1-d0));
    box('lam','#f4f4f0',ox,SW+0.1,oz-fz*8.25,16.6,1.1,0.12); box('lam','#f4f4f0',ox-lx*8.25,SW+0.1,oz,0.12,1.1,16.6);
    if(rng()<0.4){ const px=ox+lx*2.5, pz=oz-fz*5.6; box('lam','#f2f2f2',px,SW+0.1,pz,6.4,0.3,3.6); box('phong','#4fb6e0',px,SW+0.1,pz,5.8,0.32,3.0); }
    else (rng()<0.5?tree:pine)(ox-lx*5.5,oz-fz*5.5,0.9);
    box('lam','#3d566e',gx+lx*2.3,SW+0.1,z1-fz*0.4,0.15,1.1,0.15); box('lam','#2e86ab',gx+lx*2.3,SW+1.2,z1-fz*0.4,0.5,0.35,0.3);
    if(rng()<0.45) staticCar(rng()<0.6?'coupe':'pickup',pick(CARCOL),gx,(z0+z1)/2,fz>0?0:Math.PI);
  }
  edgeTrees(cx,cz,0.5,(x,z)=>(rng()<0.5?tree:pine)(x,z));
}
function buildGas(cx,cz){
  box('lam','#b9b7b0',cx,SW,cz,BLK-1,0.05,BLK-1);
  for(const [a,b] of [[-8,-3.5],[8,-3.5],[-8,3.5],[8,3.5]]) box('lam','#f4f4f0',cx+a,SW,cz-4+b,0.6,5,0.6);
  box('lam','#f4f4f0',cx,SW+5,cz-4,22,0.9,11); box('lam','#f28a1e',cx,SW+5.2,cz-4,22.1,0.45,11.1);
  put('glow','box','#fff8e0',cx,SW+4.98,cz-4,20,0.04,9);
  for(const x of [-6,0,6]){ box('lam','#d6d4cc',cx+x,SW,cz-4,1.4,0.25,4.5); box('lam','#e9e7e1',cx+x,SW+0.25,cz-4,0.8,1.8,0.6);
    for(const s of [-1,1]) put('glow','box','#8fe3ff',cx+x,SW+1.6,cz-4+s*0.31,0.5,0.3,0.02); }
  fbox('house',cx,SW,cz+12,16,4.4,9,8,8,'#ffffff',0,0); box('lam','#e8e8e2',cx,SW+4.4,cz+12,16.4,0.5,9.4);
  put('s_Sunstop','plane',null,cx,SW+3.7,cz+12-4.56,7,1.4,1,Math.PI);
  box('lam','#e9e7e1',cx+16,SW,cz-16,1.2,6,0.6);
  for(const ry of [0,Math.PI]){ const [ox,oz]=rot(ry,0,0.32); put('s_Sunstop','plane',null,cx+16+ox,SW+6.6,cz-16+oz,4.4,1.2,1,ry); }
  box('lam','#e9e7e1',cx+16,SW+6,cz-16,4.6,1.4,0.6);
  staticCar('coupe',pick(CARCOL),cx-6,cz-1.2,0);
}
function buildPlayground(cx,cz){
  box('lam','#86b05e',cx,SW,cz,BLK-3,0.08,BLK-3);
  box('lam','#e6d29a',cx-7,SW+0.08,cz+5,10,0.1,8);
  box('lam','#e74c3c',cx+7,SW+2.4,cz-6,2.2,0.2,2.2);
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) box('lam','#3d566e',cx+7+a,SW,cz-6+b,0.15,2.4,0.15);
  put('lam','wedge','#f1c40f',cx+7,SW,cz-6+1.1+2.5,1.2,2.5,5,Math.PI);
  box('lam','#3d566e',cx-7,SW+3.3,cz-8,6.4,0.2,0.2);
  for(const s of [-3,3]) for(const r of [-0.28,0.28]) put('lam','box','#3d566e',cx-7+s,SW+1.65,cz-8+r*1.6,0.15,3.4,0.15,0,r);
  for(const s of [-1.4,1.4]){ box('lam','#2c3e50',cx-7+s,SW+0.6,cz-8,0.7,0.08,0.4); for(const q of [-0.3,0.3]) box('lam','#95a5a6',cx-7+s+q,SW+0.68,cz-8,0.03,2.6,0.03); }
  box('lam','#7f8c8d',cx+6,SW,cz+7,0.5,0.6,0.5); put('lam','box','#2ecc71',cx+6,SW+0.75,cz+7,0.4,0.1,5,0,0.15);
  for(let k=0;k<10;k++){ const a=k/10*TAU; (rng()<0.5?tree:pine)(cx+Math.sin(a)*16,cz+Math.cos(a)*16); }
  bench(cx,cz+13,Math.PI); bench(cx,cz-13,0);
  if(typeof hasMdl==='function'&&hasMdl('bench_park')){ mdlPut(SB,'bench_park',cx-13,SW+0.08,cz+5,HP); mdlPut(SB,'bench_park',cx-13,SW+0.08,cz-2,HP); mdlPut(SB,'lantern',cx-13,SW+0.08,cz+1.5,0); mdlPut(SB,'tree_fruit',cx+12,SW+0.08,cz+3,0.7); }
}
const LAKE={x:0,z:2*P,r:12.5};
function buildLake(cx,cz){
  box('lam','#7fb05a',cx,SW,cz,BLK-3,0.08,BLK-3);
  put('lam','cyl24','#d8c9a6',cx,SW+0.1,cz,30,0.08,30);
  put('lam','cyl24','#7fb05a',cx,SW+0.12,cz,27.6,0.08,27.6);
  put('phong','cyl24','#4f9fc8',cx,SW+0.14,cz,LAKE.r*2,0.1,LAKE.r*2);
  put('lam','cyl24','#7fb05a',cx+3,SW+0.15,cz-2,5,0.3,5); tree(cx+3,cz-2,1.1);
  for(let k=0;k<14;k++){ const a=k/14*TAU+R1(-.1,.1); tree(cx+Math.sin(a)*R1(16.5,18),cz+Math.cos(a)*R1(16.5,18)); }
  for(let k=0;k<4;k++){ const a=k/4*TAU+0.4; bench(cx+Math.sin(a)*14.2,cz+Math.cos(a)*14.2,a+Math.PI); }
  if(typeof hasMdl==='function'&&hasMdl('footbridge')){   // models from the user's farm pack (no random numbers, so the town stays the same)
    mdlPut(SB,'footbridge',cx+9.2,SW+0.02,cz-2,HP,0.78);
    for(let k=0;k<6;k++){ const a=k/6*TAU+0.15; mdlPut(SB,'lantern',cx+Math.sin(a)*15.4,SW+0.1,cz+Math.cos(a)*15.4,a); }
    mdlPut(SB,'rock',cx-9.5,SW+0.05,cz+6.5,0.6,0.55); mdlPut(SB,'rock',cx-4,SW+0.05,cz-11,2.2,0.4); mdlPut(SB,'rock',cx+4.6,SW+0.05,cz+0.6,1.3,0.3); }
}
function buildStadium(cx,cz){
  box('lam','#bdb6a8',cx,SW,cz,BLK,0.02,BLK);
  put('pitch','box',null,cx,SW+0.06,cz,17,0.1,25);
  const segs=36, a=11.2, b=14.8, depth=4.5;
  for(let k=0;k<segs;k++){
    const t=(k+0.5)/segs*TAU, x=Math.sin(t)*a, z=Math.cos(t)*b;
    const nx=Math.sin(t)/a, nz=Math.cos(t)/b, nl=Math.hypot(nx,nz), ux=nx/nl, uz=nz/nl;
    const ry=Math.atan2(ux,uz), seg=TAU*Math.hypot(a,b)/Math.SQRT2/segs*1.12;
    put('lam','wedge',k%2?'#2e6da4':'#3d7fbf',cx+x+ux*depth/2,SW,cz+z+uz*depth/2,seg,8,depth,ry);
    put('lam','box','#cfd3d8',cx+x+ux*(depth+0.3),SW+5,cz+z+uz*(depth+0.3),seg,10,0.6,ry);
    put('lam','box','#eef0f2',cx+x+ux*(depth-0.8),SW+10.4,cz+z+uz*(depth-0.8),seg,0.3,3.4,ry,-0.18);
  }
  for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ const x=cx+sx*17.5, z=cz+sz*18;
    box('lam','#7f8c8d',x,SW,z,0.7,22,0.7); put('glow','box','#fffbe8',x-sx*0.3,SW+22,z-sz*0.3,3,2,0.4,Math.atan2(-sx,-sz)); }
  for(const s of [-1,1]){ put('s_Lumen Arena','plane',null,cx,SW+8,cz+s*(b+depth+0.65),8,1.6,1,s>0?0:Math.PI); }
}
function buildHarborBlock(cx,cz,type){
  if(type==='kenney'&&!(typeof hasMdl==='function'&&hasMdl('k_bld_r'))) type='warehouse';
  if(type==='kenney'){ for(const oz of [-9,9]) pick(['#9fb3c2','#c9b38f','#b7bfae','#d0d0cc','#8fa7a0','#c78b6b']);   // the warehouse rows drew these; keep the town the same
    { for(const [k,x,z,ry] of [['k_bld_r',-6,-10,0],['k_tank_s',11,-10,HP],['k_bld_a',-7,9,Math.PI],['k_bld_e',9,9,Math.PI]]){ mdlPut(SB,k,cx+x,SW,cz+z,ry); const f=mdlSize(k), q=Math.abs(Math.sin(ry))>0.5; regWall(cx+x,SW,cz+z,(q?f[2]:f[0])-0.4,f[1],(q?f[0]:f[2])-0.4,0); }
      mdlPut(SB,'k_watertower',cx+15,SW,cz+1,0); return; } }
  if(type==='warehouse'){
    for(const oz of [-9,9]){
      const c=pick(['#9fb3c2','#c9b38f','#b7bfae','#d0d0cc','#8fa7a0','#c78b6b']);
      fbox('corr',cx,SW,cz+oz,32,10,15,2,10,c,0,0);
      put('lam','prism','#8d9196',cx,SW+10,cz+oz,15.6,2.4,32.6,HP);
      const s=Math.sign(oz); for(const x of [-10,0,10]) box('lam','#3a3f45',cx+x,SW,cz+oz+s*7.53,4.2,5,0.06);
    }
  } else if(type==='containers'){
    for(const x of [-12.6,-6.3,0,6.3,12.6]) for(let z=-15;z<=15.1;z+=2.6){ if(rng()<0.15) continue; const h=RI(1,4); for(let k=0;k<h;k++) container(cx+x,SW+k*2.6,cz+z,pick(CONTC)); }
  } else if(type==='tanks'){
    for(const [a,b] of [[-9,-9],[9,-9],[-9,9],[9,9]]){ const x=cx+a,z=cz+b;
      put('lam','cyl24','#e7e7e2',x,SW+5,z,12,10,12); put('lam','cone','#d0d0cc',x,SW+10.8,z,12.2,1.6,12.2); put('lam','cyl24','#2a6f97',x,SW+7.5,z,12.1,0.8,12.1);
      for(let k=0;k<5;k++) put('lam','box','#5c6066',x+6.1,SW+1+k*2,z+k*0.9-2,0.6,0.15,1.2); }
    box('lam','#7f8c8d',cx,SW+1.2,cz,18,0.5,0.5); box('lam','#7f8c8d',cx,SW+1.2,cz,0.5,0.5,18);
  } else if(type==='factory'){
    fbox('corr',cx-4,SW,cz-2,28,12,24,2,12,pick(['#b7bfae','#c9b38f','#9fb3c2']),0,0);
    for(let k=0;k<4;k++) put('lam','wedge','#8d9196',cx-4,SW+12,cz-14+3+k*6,28,3,6,0);
    for(let k=0;k<4;k++) put('glow','box','#cfe8ff',cx-4,SW+13.5,cz-14+5.99+k*6,26,2.6,0.05);
    const x=cx+12, z=cz+12;
    for(let k=0;k<7;k++) put('lam','taper',k%2?'#f4f4f4':'#c0392b',x,SW+k*5.5+2.75,z,3.4-k*0.25,5.5,3.4-k*0.25);
    put('blink','box',null,x,SW+39,z,.5,.5,.5);
    SMOKERS.push({x,y:SW+38.6,z});
    box('lam','#6c7a89',cx+10,SW,cz-12,8,4,8);
  }
}
function buildBeachfront(cx,cz){
  const one=rng()<0.5;
  const hs=one?[[0,R1(24,28)]]:[[-8.5,14],[8.5,14]];
  for(const [ox,w] of hs){
    const x=cx+ox, d=R1(16,19), h=R1(22,46), z=cz+R1(-1,1);
    fbox('mid'+RI(8,10),x,SW,z,w,h,d,16,16);
    box('lam','#2f3c4a',x,SW,z,w+0.14,3.6,d+0.14);
    for(let y=SW+4;y<SW+h-1;y+=4) box('lam','#f7f7f2',x,y-0.12,z,w+1.4,0.22,d+1.4);
    box('lam','#d8d4cc',x,SW+h,z,w+0.6,0.7,d+0.6);
    const sk=pick(['s_Hotel Marina','s_Sea Breeze','s_Hotel Lumen']);
    for(const s of [-1,1]) box('lam','#3a3d42',x+s*4,SW+h+0.7,z+d/2-1,0.25,2.2,0.25);
    put(sk,'plane',null,x,SW+h+2.9,z+d/2-0.85,10,2.2,1,0);
    put('phong','box','#59b9e6',x,SW+h+0.75,z-d/4,w*0.5,0.12,d*0.3);
  }
  edgeTrees(cx,cz,0.5,(x,z)=>palm(x,z,R1(0.8,1.05),SW));
}
function buildStunt(cx,cz){
  const e=BLK/2;
  for(const [a,b,w,d] of [[0,-e,BLK,0.4],[0,e,BLK,0.4],[-e,0,0.4,BLK],[e,0,0.4,BLK]]) box('lam','#f2c230',cx+a,0.012,cz+b,w,0.02,d);
  for(let t=-e+1;t<=e-1;t+=3.5) for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) if(Math.abs(t)>9) CONES.push({x:cx+nx*(e-1)+(nz?t:0),z:cz+nz*(e-1)+(nx?t:0)});
  addRamp(cx-8,cz,14,6,3.2,HP);
  addRamp(cx+12,cz-12,10,5,2.0,-HP);
  addRamp(cx,cz+12,10,6,2.4,Math.PI);
  addRamp(cx+12,cz+12,7,5,1.3,0);
  addRamp(cx-12,cz-12,9,5,1.8,Math.PI/4);
  container(cx+8,0,cz,'#e67e22',HP); blockerC(cx+8,cz,2.44,6.1,2.6);
  for(const s of [-3,3]) box('lam','#2a2d31',cx-e+0.6,0,cz+s,0.3,5,0.3);
  put('s_Stunt Yard','plane',null,cx-e+0.6,4.6,cz,6.6,1.5,1,-HP);
  put('s_Stunt Yard','plane',null,cx-e+0.75,4.6,cz,6.6,1.5,1,HP);
}

function buildBlocks(){
  const HT={'2,1':'warehouse','3,1':'tanks','4,1':'containers','2,2':'containers','3,2':'factory','2,3':'kenney','3,3':'containers','4,3':'factory','2,4':'warehouse','3,4':'containers','4,4':'tanks'};
  for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++){
    const cx=i*P, cz=j*P, sp=SPECIAL[i+','+j], d=districtOf(i,j);
    if(sp==='stunt'){ buildStunt(cx,cz); continue; }
    box('lam',SLAB[d],cx,0,cz,BLK,SW,BLK);
    box('lam','#9e978b',cx,0,cz,BLK+0.3,0.22,BLK+0.3);
    addBlocker(cx-BLK/2,cz-BLK/2,cx+BLK/2,cz+BLK/2,99,'slab');
    lightsAround(cx,cz);
    if(sp&&SHOP_BUILD[sp]) SHOP_BUILD[sp](cx,cz);
    else if(sp==='plaza') buildPlaza(cx,cz);
    else if(sp==='lake') buildLake(cx,cz);
    else if(sp==='stadium') buildStadium(cx,cz);
    else if(sp==='market') buildMarket(cx,cz);
    else if(sp==='gas') buildGas(cx,cz);
    else if(sp==='playground') buildPlayground(cx,cz);
    else if(d==='downtown') buildDowntown(cx,cz,i,j);
    else if(d==='midtown') buildMidtown(cx,cz);
    else if(d==='old') buildOldTown(cx,cz);
    else if(d==='suburb') buildSuburb(cx,cz);
    else if(d==='harbor') buildHarborBlock(cx,cz,HT[i+','+j]||'warehouse');
    else if(d==='beachfront') buildDeco(cx,cz);
  }
}
