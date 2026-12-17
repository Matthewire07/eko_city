// ================= RIDES: the user's keke and motorbike models, and people sitting on them =================
// window.PL_RIDES (src/rideassets.html, built by tools/rides/) holds each model as zlib'd int16 positions (mm),
// per-vertex colours and uint16 indices, at two levels of detail (hi, lo). Faces marked with the paint colour
// (254,0,254) take the vehicle's paint. Riders for traffic are real characters posed in their seats and baked
// (riders.*). The player's own character is posed live with chSeat when riding a motorbike.
// Credits (CC-BY-4.0): "Honda CB 750 F Super Sport 1970" by Alex.Ka. and "3D Model – Passenger Tricycle (Keke Napep)"
// by Flashtech Studio, both on Sketchfab. Simplified and recoloured for the game.
const RIDEG={};
function rideRaw(key,lod){ const A=(window.PL_RIDES&&PL_RIDES[key])||(window.PL_PROPS&&PL_PROPS[key]); if(!A||!window.fflate) return null; const m=A[lod]||A.hi||A.lo; if(!m) return null;
  if(m._d) return m._d; const bin=Uint8Array.from(atob(m.z),c=>c.charCodeAt(0)), buf=fflate.unzlibSync(bin).buffer, [nv,ni]=m.n;
  return m._d={pos:new Int16Array(buf,0,nv*3),col:new Uint8Array(buf,nv*6,nv*3),idx:new Uint16Array(buf,m.io,ni),bb:m.bb}; }
// flat-shaded geometry (one colour per face) with the attributes mergeItems and the vehicle code expect
// baked riders (r_*) in Eko take Lagos skin tones like the townspeople (see chToneGeo in p10)
let TONE_C=null;
function rideGeo(key,lod,paint){ const ck=key+'|'+lod+'|'+(paint||''); if(ck in RIDEG) return RIDEG[ck]; let g=null;
  const tone=CH_TONES&&key.slice(0,2)==='r_'; if(tone&&!TONE_C) TONE_C=[SKIN_TONES[2],SKIN_TONES[0],SKIN_TONES[4],SKIN_TONES[3]].map(c=>new T.Color(c));
  try{ const D=rideRaw(key,lod); if(D){ const {pos,col,idx}=D, ni=idx.length, P=new Float32Array(ni*3), C=new Float32Array(ni*3), pc=new T.Color(paint||'#c0392b');
      for(let t=0;t<ni;t+=3){ let r=0,gg=0,b=0,np=0,nc=0; for(let k=0;k<3;k++){ const v=idx[t+k]; if(col[v*3]===254&&col[v*3+1]===0&&col[v*3+2]===254) np++; else { r+=col[v*3]; gg+=col[v*3+1]; b+=col[v*3+2]; nc++; } }
        let cr,cg,cb; if(np>=2||!nc){ cr=pc.r; cg=pc.g; cb=pc.b; } else { cr=r/nc/255; cg=gg/nc/255; cb=b/nc/255; }
        if(tone&&np<2&&nc&&chIsSkin(cr,cg,cb,0.07)){ const tc=TONE_C[Math.abs(Math.floor(pos[idx[t]*3+2]/450))%TONE_C.length]; cr=tc.r; cg=tc.g; cb=tc.b; }   // each rider (by seat position) gets a skin tone
        for(let k=0;k<3;k++){ const v=idx[t+k], o=(t+k)*3; P[o]=pos[v*3]/1000; P[o+1]=pos[v*3+1]/1000; P[o+2]=pos[v*3+2]/1000; C[o]=cr; C[o+1]=cg; C[o+2]=cb; } }
      g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setAttribute('uv',new T.BufferAttribute(new Float32Array(ni*2),2)); g.computeVertexNormals(); g.computeBoundingSphere(); } }
  catch(e){ console.warn('ride model',key,e); g=null; }
  return RIDEG[ck]=g; }
// put a ride model (or a baked rider) into a Batcher, like put() does for boxes
function ridePut(B,key,lod,paint,x,y,z,ry){ const g=rideGeo(key,lod,paint); if(!g) return false; _e.set(0,ry||0,0,'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x,y,z),_q,_s.set(1,1,1)); B.push('lam',g,_m,null); return true; }

// static models from window.PL_PROPS (src/propassets.html, built by tools/props/): the player's house, Kenney factories, farm-pack props.
// mdlPut adds one to a Batcher (merged per material like every other static prop); Low quality takes the 'lo' version where there is one.
function mdlLod(){ return (typeof quality!=='undefined'&&quality==='low')?'lo':'hi'; }
function hasMdl(key){ return !!(window.PL_PROPS&&PL_PROPS[key]); }
function mdlSize(key){ const A=window.PL_PROPS&&PL_PROPS[key]; if(!A) return null; const b=(A.hi||A.lo).bb; return [b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2]]; }
function mdlPut(B,key,x,y,z,ry,sc,paint){ const g=rideGeo(key,mdlLod(),paint); if(!g) return false; sc=sc||1; _e.set(0,ry||0,0,'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x,y,z),_q,_s.set(sc,sc,sc)); B.push('lam',g,_m,null); return true; }

// ---------- sitting a character down: hips on the seat, feet on the pegs or floor, hands on the bars ----------
// seat poses in the vehicle's own space (metres, +Z forward, y up from the ground)
const SEATS={
  honda:   {hip:[0,0.93,-0.16], foot:[0.21,0.37,0.10], hand:[0.31,1.06,0.44], lean:0.32},
  hondaPax:{hip:[0,0.99,-0.62], foot:[0.23,0.42,-0.40], hand:[0.17,1.04,-0.34], lean:0.12},
  harley:  {hip:[0,0.80,-0.30], foot:[0.25,0.40,0.42], hand:[0.34,1.28,0.32], lean:-0.06},
  kekeDrv: {hip:[0,0.86,0.30], foot:[0.17,0.36,0.78], hand:[0.30,1.06,0.80], lean:0.22},
  kekePaxL:{hip:[-0.26,0.82,-0.55], foot:[0.12,0.30,-0.05], hand:[0.13,0.78,-0.25], lean:0.04},
  kekePaxR:{hip:[0.26,0.82,-0.55], foot:[0.12,0.30,-0.05], hand:[0.13,0.78,-0.25], lean:0.04},
  kekePaxM:{hip:[0,0.82,-0.55], foot:[0.12,0.30,-0.05], hand:[0.13,0.78,-0.25], lean:0.04}};
const _rsa=new T.Vector3(), _rsb=new T.Vector3(), _rsc=new T.Vector3(), _rsd=new T.Vector3(), _rse=new T.Vector3(), _rsf=new T.Vector3(), _rsq=new T.Quaternion(), _rsq2=new T.Quaternion(), _rsq3=new T.Quaternion();
function chRig(P){ if(P._rig&&P._rig.key===P.key) return P._rig; const B={}; P.inst.mesh.skeleton.bones.forEach(b=>B[b.name]=b); if(!B.UpperLegL||!B.WristL) return P._rig=null;
  // rest lengths, taken in the idle pose
  P.inst.root.updateMatrixWorld(true); const w=b=>b.getWorldPosition(new T.Vector3()), R={key:P.key,B};
  for(const s of ['L','R']){ const ul=w(B['UpperLeg'+s]), ll=w(B['LowerLeg'+s]), ft=w(B['Foot'+s]), ua=w(B['UpperArm'+s]), la=w(B['LowerArm'+s]), wr=w(B['Wrist'+s]);
    R['leg'+s]=[ul.distanceTo(ll),ll.distanceTo(ft)]; R['arm'+s]=[ua.distanceTo(la),la.distanceTo(wr)];
    R['tip'+s]=B['LowerLeg'+s].worldToLocal(ft.clone()); }   // the ankle, as seen from the shin
  const hp=w(B.Hips); R.hip=P.g.worldToLocal(hp.clone());
  R.rest=['Abdomen','UpperLegL','LowerLegL','FootL','UpperLegR','LowerLegR','FootR','UpperArmL','LowerArmL','UpperArmR','LowerArmR'].filter(n=>B[n]).map(n=>[B[n],B[n].position.clone(),B[n].quaternion.clone()]);
  return P._rig=R; }
// back to standing: put every bone chSeat moved back where it was (the walk and idle clips may not key them all)
function chRest(P){ const R=P&&P._rig; if(!R) return; for(const [b,p,q] of R.rest){ b.position.copy(p); b.quaternion.copy(q); } }
function chUnseat(P){ if(!P||!P._rig) return; chRest(P); P.g.position.set(0,0,0); P.g.rotation.set(0,0,0); }
function aimBone(bone,tipW,tgtW){ bone.getWorldPosition(_rsa); _rsb.subVectors(tipW,_rsa); _rsc.subVectors(tgtW,_rsa); if(_rsb.lengthSq()<1e-10||_rsc.lengthSq()<1e-10) return;
  _rsq.setFromUnitVectors(_rsb.normalize(),_rsc.normalize()); bone.getWorldQuaternion(_rsq2); _rsq2.premultiply(_rsq); bone.parent.getWorldQuaternion(_rsq3); bone.quaternion.copy(_rsq3.invert().multiply(_rsq2)); bone.updateMatrixWorld(true); }
// two-bone reach: upper bone, lower bone, where the far end is (fn), target, bend direction
function ik2(up,low,len,tipFn,T2,pole){ up.getWorldPosition(_rsd); const a=len[0], b=len[1]; let d=_rsd.distanceTo(T2); d=clamp(d,Math.abs(a-b)+1e-3,a+b-1e-3);
  _rse.subVectors(T2,_rsd).normalize(); const x=(a*a-b*b+d*d)/(2*d), h=Math.sqrt(Math.max(0,a*a-x*x));
  _rsf.copy(pole).addScaledVector(_rse,-pole.dot(_rse)); if(_rsf.lengthSq()<1e-8) _rsf.set(0,1,0); _rsf.normalize();
  const knee=new T.Vector3().copy(_rsd).addScaledVector(_rse,x).addScaledVector(_rsf,h);
  low.getWorldPosition(_rsa); aimBone(up,_rsa.clone(),knee); aimBone(low,tipFn(),T2); }
// pose P (a makePerson) sitting in seat S; P.g must be a child of the vehicle object
function chSeat(P,S){ const R=chRig(P); if(!R||!P.g.parent) return false; const V=P.g.parent, B=R.B;
  P.g.position.set(S.hip[0]-R.hip.x,S.hip[1]-R.hip.y,S.hip[2]-R.hip.z); P.g.rotation.set(0,0,0); P.g.updateMatrixWorld(true);
  const W=(x,y,z)=>V.localToWorld(new T.Vector3(x,y,z)), D=(x,y,z)=>new T.Vector3(x,y,z).transformDirection(V.matrixWorld);
  // lean the upper body forward
  if(S.lean&&B.Abdomen){ _rsq.setFromAxisAngle(D(1,0,0),S.lean); B.Abdomen.getWorldQuaternion(_rsq2); _rsq2.premultiply(_rsq); B.Abdomen.parent.getWorldQuaternion(_rsq3); B.Abdomen.quaternion.copy(_rsq3.invert().multiply(_rsq2)); B.Abdomen.updateMatrixWorld(true); }
  for(const [s,sx] of [['L',1],['R',-1]]){
    const F=W(S.hip[0]+S.foot[0]*sx,S.foot[1],S.foot[2]), low=B['LowerLeg'+s], tip=R['tip'+s];
    ik2(B['UpperLeg'+s],low,R['leg'+s],()=>low.localToWorld(tip.clone()),F,D(0,0.35,1));
    const ft=B['Foot'+s]; ft.position.copy(ft.parent.worldToLocal(F.clone())); ft.updateMatrixWorld(true);
    const H=W(S.hip[0]+S.hand[0]*sx,S.hand[1],S.hand[2]); const la=B['LowerArm'+s], wr=B['Wrist'+s];
    ik2(B['UpperArm'+s],la,R['arm'+s],()=>wr.getWorldPosition(new T.Vector3()),H,D(sx*0.9,-0.6,-0.2)); }
  return true; }
// bake a posed character into plain geometry (vehicle space): used by tools/rides/ to make traffic riders
function chBake(P){ const m=P.inst.mesh, g=m.geometry, n=g.attributes.position.count, idx=g.index, out=new Float32Array((idx?idx.count:n)*3), col=new Float32Array((idx?idx.count:n)*3), V=P.g.parent;
  P.g.updateMatrixWorld(true); const inv=new T.Matrix4().copy(V.matrixWorld).invert(), v=new T.Vector3(), C=g.attributes.color;
  const sk=new Float32Array(n*3); for(let i=0;i<n;i++){ v.fromBufferAttribute(g.attributes.position,i); m.boneTransform(i,v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); sk[i*3]=v.x; sk[i*3+1]=v.y; sk[i*3+2]=v.z; }
  const N=idx?idx.count:n; for(let t=0;t<N;t++){ const i=idx?idx.getX(t):t; out[t*3]=sk[i*3]; out[t*3+1]=sk[i*3+1]; out[t*3+2]=sk[i*3+2]; if(C){ col[t*3]=C.getX(i); col[t*3+1]=C.getY(i); col[t*3+2]=C.getZ(i); } }
  return {pos:Array.from(out,x=>+x.toFixed(4)),col:Array.from(col,x=>+x.toFixed(3))}; }

// ---------- the player's motorbike: the Honda, with the player sitting on it ----------
if(window.PL_RIDES&&PL_RIDES.honda&&VEH.bike){ VEH.bike.ride='honda'; VEH.bike.seat='honda';
  VEH.bike.lights=[[0,1.0,0.86,0.2,0.16,0.05,'head'],[0,0.80,-1.06,0.14,0.07,0.05,'tail']]; }
// a second motorbike: the Harley-Davidson Seventy-Two (a low cruiser with tall bars), sold at Lumen Motors as the Chopper
if(window.PL_RIDES&&PL_RIDES.harley&&VEH.bike){
  VEH.chopper=Object.assign({},VEH.bike,{name:'Chopper',ride:'harley',seat:'harley',len:2.3,max:42,acc:20,turn:2.05,grip:10.5,eye:1.5,
    lights:[[0,0.86,0.45,0.15,0.13,0.05,'head'],[0,0.62,-1.13,0.14,0.07,0.05,'tail']]});
  PCOL.chopper='#7d1414'; state.paint.chopper=state.paint.chopper||'#7d1414'; PRICES.chopper=1500; DESC.chopper='Low, loud and laid back, with tall bars.';
  if(!VTYPES.includes('chopper')) VTYPES.push('chopper'); }
{ const _vp=vparts; vparts=function(def,paint,wheels,lights){ if(def&&def.ride){ const g=rideGeo(def.ride,'hi',paint); if(g) return g; } return _vp(def,paint,wheels,lights); }; }
{ const _wg=wheelGeo; let empty=null; wheelGeo=function(def){ if(def&&def.ride&&rideGeo(def.ride,'hi')){ if(!empty){ empty=new T.BufferGeometry(); empty.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3)); empty.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0]),3)); } return empty; } return _wg(def); }; }
{ const _xc=exitCar; exitCar=function(){ const riding=av.p&&av.p.g.parent===player.body; _xc(); if(riding&&av.p.g.parent!==player.body) chUnseat(av.p); }; }
{ const _sv=setVehicle; setVehicle=function(type,color){ const riding=av.p&&av.p.g.parent===player.body; if(riding) chUnseat(av.p); _sv(type,color); }; }
// every frame: if the player is on a vehicle with a seat (the motorbike), their character sits on it, posed after its idle animation;
// otherwise it is taken off again (however the vehicle was changed: getting on, the vehicle menu, a garage)
{ const _vfx=updateVehFX; updateVehFX=function(dt){ _vfx(dt); if(!av.p) return; const d=player.def, on=!onFoot&&!RIDE&&d&&d.seat&&SEATS[d.seat];
    if(on){ if(av.p.g.parent!==player.body){ player.body.add(av.p.g); av.p.g.rotation.set(0,0,0); } av.p.g.visible=true;
      try{ chRest(av.p); av.p.anim(0,dt); if(!chSeat(av.p,SEATS[d.seat])) av.p.g.position.set(0,0.3,-0.25); }catch(e){ av.p.g.position.set(0,0.3,-0.25); } }
    else if(av.p.g.parent===player.body){ chUnseat(av.p); scene.add(av.p.g); av.p.g.visible=onFoot; } }; }
