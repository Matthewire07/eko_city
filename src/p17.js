// ================= REAL CARS: LowPoly Cars pack models in place of the box-built cars =================
// window.PL_CARS (src/carassets.html) holds each model as zlib'd int16 positions + palette-indexed colours.
// vparts / lightGeo / wheelGeo / addDoor are wrapped, so the player car, traffic, parked cars, the showroom,
// police and the other characters' cars all pick the models up. If decoding fails the old box cars are used.
const CARM={};
function carModel(key){
  if(key in CARM) return CARM[key];
  let out=null;
  try{
    const C=window.PL_CARS&&PL_CARS[key];
    if(C&&window.fflate){
      const bin=Uint8Array.from(atob(C.z),c=>c.charCodeAt(0)), buf=fflate.unzlibSync(bin).buffer, [nv,ni,wv,wi]=C.n, o=C.o;
      // expand indexed data to flat triangles (flat shading needs per-face normals)
      const flat=(pos,idx,ci)=>{ const P=new Float32Array(idx.length*3), K=new Uint8Array(idx.length);
        for(let i=0;i<idx.length;i++){ const v=idx[i]; P[i*3]=pos[v*3]/1000; P[i*3+1]=pos[v*3+1]/1000; P[i*3+2]=pos[v*3+2]/1000; K[i]=ci[v]; }
        const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3)); g.computeVertexNormals(); return {g,K}; };
      const B=flat(new Int16Array(buf,o[0],nv*3),new Uint16Array(buf,o[1],ni),new Uint8Array(buf,o[2],nv));
      const W=flat(new Int16Array(buf,o[3],wv*3),new Uint16Array(buf,o[4],wi),new Uint8Array(buf,o[5],wv));
      const pal=C.pal.map(c=>new T.Color(c[0]/255,c[1]/255,c[2]/255)), wpal=C.wpal.map(c=>new T.Color(c[0]/255,c[1]/255,c[2]/255));
      // base colours (paint filled in per car) and the wheel's fixed colours
      const base=new Float32Array(B.K.length*3), paintV=[]; B.K.forEach((k,i)=>{ if(k===C.paint) paintV.push(i); else { base[i*3]=pal[k].r; base[i*3+1]=pal[k].g; base[i*3+2]=pal[k].b; } });
      const wc=new Float32Array(W.K.length*3); W.K.forEach((k,i)=>{ wc[i*3]=wpal[k].r; wc[i*3+1]=wpal[k].g; wc[i*3+2]=wpal[k].b; }); W.g.setAttribute('color',new T.BufferAttribute(wc,3));
      // headlights / tail lights: light-coloured faces at the nose, red faces at the tail (used for the night glow mesh)
      const d=C.d, P=B.g.attributes.position.array, N=B.g.attributes.normal.array, lp=[], lc=[]; let xmin=1e9,xmax=-1e9;
      for(let t=0;t<B.K.length;t+=3){ const k=B.K[t]; for(let v=0;v<3;v++){ xmin=Math.min(xmin,P[(t+v)*3]); xmax=Math.max(xmax,P[(t+v)*3]); }
        if(k===C.paint) continue; const c=C.pal[k], cz=(P[t*3+2]+P[t*3+5]+P[t*3+8])/3; let lc0=null;
        if(c[0]>200&&c[1]>200&&c[2]>185&&cz>d.zmax-0.45) lc0=VCOL.head; else if(c[0]>190&&c[1]>140&&c[2]<100&&cz>d.zmax-0.45) lc0=VCOL.amber; else if(c[0]>130&&c[1]<110&&c[2]<110&&cz<d.zmin+0.45) lc0=VCOL.tail;
        if(!lc0) continue; const cc=new T.Color(lc0); for(let v=0;v<3;v++){ const i=(t+v)*3; lp.push(P[i]+N[i]*0.006,P[i+1]+N[i+1]*0.006,P[i+2]+N[i+2]*0.006); lc.push(cc.r,cc.g,cc.b); } }
      const lg=new T.BufferGeometry(); lg.setAttribute('position',new T.Float32BufferAttribute(lp,3)); lg.setAttribute('color',new T.Float32BufferAttribute(lc,3)); lg.computeVertexNormals();
      out={d,body:B.g,base,paintV,wheel:W.g,light:lg,bodyW:xmax-xmin};
    }
  }catch(e){ console.warn('car model',key,e); out=null; }
  return CARM[key]=out;
}
// low-cost wheels for traffic and parked cars; the player's car gets the model's own wheels
function cheapWheels(add,d){ for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
  add('cyl','#232528',sx*d.wx,d.r,sz*d.wz,d.r*2,d.tw,d.r*2,0,0,HP); add('cyl6','#8d939b',sx*(d.wx+0.012),d.r,sz*d.wz,d.r*1.15,d.tw+0.01,d.r*1.15,0,0,HP); } }
function modelGeo(def,paint,wheels,hiWheels){
  const CM=carModel(def.model); if(!CM) return null;
  const items=[]; let count=0; const pc=col(paint)||col('#888888');
  const colArr=CM.base.slice(); for(const i of CM.paintV){ colArr[i*3]=pc.r; colArr[i*3+1]=pc.g; colArr[i*3+2]=pc.b; }
  const bg=new T.BufferGeometry(); bg.setAttribute('position',CM.body.attributes.position); bg.setAttribute('normal',CM.body.attributes.normal); bg.setAttribute('color',new T.BufferAttribute(colArr,3));
  items.push({src:bg,m:new T.Matrix4(),c:null}); count+=bg.attributes.position.count;
  const add=(g,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{ _e.set(rx,ry,rz,'YXZ'); _q.setFromEuler(_e); _vm.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz)); const src=G[g]; items.push({src,m:_vm.clone(),c:col(c==='paint'?paint:(VCOL[c]||c))}); count+=src.attributes.position.count; };
  for(const p of (def.extra||[])) add(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8]||0,p[9]||0,p[10]||0);
  if(wheels){ if(hiWheels){ for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ _e.set(0,sx<0?Math.PI:0,0,'YXZ'); _q.setFromEuler(_e); _vm.compose(_p.set(sx*CM.d.wx,CM.d.r,sz*CM.d.wz),_q,_s.set(1,1,1)); items.push({src:CM.wheel,m:_vm.clone(),c:null}); count+=CM.wheel.attributes.position.count; } }
    else cheapWheels(add,CM.d); }
  return mergeItems(items,count);
}
{ const _vp=vparts; vparts=function(def,paint,wheels,lights){ if(def&&def.model){ const g=modelGeo(def,paint,wheels,wheels==='hi'); if(g) return g; } return _vp(def,paint,wheels,lights); }; }
{ const _lg=lightGeo; lightGeo=function(def){ const CM=def&&def.model&&carModel(def.model); return CM?CM.light:_lg(def); }; }
{ const _wg=wheelGeo; wheelGeo=function(def){ const CM=def&&def.model&&carModel(def.model); return CM?CM.wheel:_wg(def); }; }
// the box door doesn't fit a modelled body, so model cars skip the door animation
{ const _ad=addDoor; addDoor=function(d,color){ if(d&&d.model&&carModel(d.model)){ player.door=null; return; } _ad(d,color); }; }
// left wheels face outward
{ const _sv=setVehicle; setVehicle=function(type,color){ _sv(type,color); if(player.def&&player.def.model&&carModel(player.def.model)) for(const w of player.wheels) if(w.pivot.position.x<0) w.spin.children.forEach(m=>m.rotation.y=Math.PI); }; }
// which game vehicle uses which model; sizes and wheel positions come from the model
VEH.offroad=Object.assign({},VEH.pickup,{name:'Off-roader',max:34,acc:14,turn:1.6,grip:8.5,sand:.95});
PCOL.offroad='#d9b836';
const CAR_MAP={coupe:'saloon',taxi:'saloon',sports:'twotone',muscle:'muscle',pickup:'pickup',van:'wagon',offroad:'offroad'};
for(const [type,key] of Object.entries(CAR_MAP)){ const CM=carModel(key); if(!CM) continue; const d=CM.d, v=VEH[type];
  Object.assign(v,{model:key,len:d.len,wid:Math.min(CM.bodyW,d.wid),r:d.r,tw:d.tw,wx:d.wx,wz:d.wz,h:d.h,bodyW:CM.bodyW,eye:Math.max(1.05,d.h-0.28)}); }
if(VEH.taxi.model) VEH.taxi.extra=[['box','#15181d',0,VEH.taxi.h-0.01,-0.3,0.95,0.06,0.42],['box','sign',0,VEH.taxi.h+0.04,-0.3,0.9,0.26,0.35]];
