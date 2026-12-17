// ================= REAL CHARACTERS (Ultimate Modular Men & Women packs) =================
var _CH_MODELS, _CH_CLIPS, _CH_MAT;
var CHAR_INFO={m_adventurer:'Adventurer',m_beach:'Beach',m_casual_2:'Casual',m_casual_hoodie:'Hoodie',m_farmer:'Farmer',m_king:'King',m_punk:'Punk',m_spacesuit:'Astronaut',m_suit:'Business suit',m_swat:'SWAT gear',m_worker:'Worker',
  w_adventurer:'Adventurer',w_casual:'Casual',w_formal:'Summer dress',w_medieval:'Medieval',w_punk:'Punk',w_scifi:'Sci-fi',w_soldier:'Soldier',w_suit:'Business suit',w_witch:'Witch',w_worker:'Worker'};
var OUTFIT_PRICE={m_adventurer:120,m_beach:40,m_casual_2:50,m_casual_hoodie:60,m_farmer:60,m_king:900,m_punk:90,m_spacesuit:1500,m_suit:250,m_swat:400,m_worker:70,w_adventurer:120,w_casual:50,w_formal:80,w_medieval:300,w_punk:90,w_scifi:700,w_soldier:400,w_suit:250,w_witch:350,w_worker:70};
var PED_POOL=['m_beach','m_casual_2','m_casual_hoodie','m_farmer','m_punk','m_suit','m_worker','m_adventurer','w_casual','w_formal','w_punk','w_suit','w_worker','w_adventurer','m_suit','w_formal','w_casual','m_casual_2','m_swat','w_witch','m_king','w_scifi'];
function chB64(s){ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); const o=window.fflate.unzlibSync(u); return o.buffer.slice(o.byteOffset,o.byteOffset+o.byteLength); }
var _CH_ANIMS={};
function chUnpack(buf){ const dv=new DataView(buf); const jl=dv.getUint32(0,true); const J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,jl))); const base=4+jl; return {J,at:(i,Ty,n)=>new Ty(buf,base+J.blobs[i],n)}; }
function chModel(key){
  _CH_MODELS=_CH_MODELS||{}; if(_CH_MODELS[key]) return _CH_MODELS[key];
  const d=window.PL_CHARS&&window.PL_CHARS[key]; if(!d||!window.fflate) return null;
  const {J,at}=chUnpack(chB64(d)), nv=J.nv;
  const p16=at(0,Int16Array,nv*3), ci=at(1,Uint8Array,nv), sI=at(2,Uint8Array,nv*4), sW=at(3,Uint8Array,nv*4), ind=at(4,Uint16Array,J.ni);
  const pos=new Float32Array(nv*3), colr=new Float32Array(nv*3), w=new Float32Array(nv*4);
  for(let i=0;i<nv;i++){ for(let a=0;a<3;a++) pos[i*3+a]=J.mn[a]+((p16[i*3+a]+32768)/65535)*(J.mx[a]-J.mn[a]); const c=J.palette[ci[i]]; colr[i*3]=c[0]; colr[i*3+1]=c[1]; colr[i*3+2]=c[2]; }
  for(let i=0;i<nv*4;i++) w[i]=sW[i]/255;
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('color',new THREE.BufferAttribute(colr,3));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Uint16Array.from(sI),4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4)); g.setIndex(new THREE.BufferAttribute(Uint16Array.from(ind),1)); g.computeVertexNormals();
  const ak=key[0]==='w'?'_aw':'_am'; _CH_ANIMS=_CH_ANIMS||{}; if(!_CH_ANIMS[ak]){ const A=chUnpack(chB64(window.PL_CHARS[ak])); let bi=0;
  _CH_ANIMS[ak]=A.J.clips.map(c=>new THREE.AnimationClip(c.name,c.dur,c.tracks.map(t=>{ if(t.b==='Root'){ bi+=2; return null; }
    const tt=A.at(bi++,Uint16Array,t.n), times=Float32Array.from(tt,v=>v/65535*c.dur);
    if(t.k==='q'){ const q=A.at(bi++,Int16Array,t.n*4); return new THREE.QuaternionKeyframeTrack(t.b+'.quaternion',times,Float32Array.from(q,v=>v/32767)); }
    return new THREE.VectorKeyframeTrack(t.b+'.position',times,Float32Array.from(A.at(bi++,Float32Array,t.n*3))); }).filter(Boolean))); }
  return _CH_MODELS[key]={J,g,clips:_CH_ANIMS[ak]};
}
// Skin tones. Every character pack model shares one light skin colour (#cead86). Eko City turns on CH_TONES so its townspeople get
// a range of brown skin tones (the player's own characters keep theirs). chToneGeo copies a model's colours once per tone.
var CH_TONES=null;   // set true by a city (Eko) to tone townspeople's skin and darken light hair (chToneGeo)
const CH_SKIN=[0.808,0.678,0.525], SKIN_TONES=['#8d5524','#6f4428','#5c3820','#4a2c1a','#7b4a2c','#a0673d','#3f2617'];
function chIsSkin(r,g,b,tol){ return Math.abs(r-CH_SKIN[0])<tol&&Math.abs(g-CH_SKIN[1])<tol&&Math.abs(b-CH_SKIN[2])<tol; }
function chToneGeo(M,tone){ M.tg=M.tg||{}; if(M.tg[tone]) return M.tg[tone]; const g=M.g.clone(), C=g.attributes.color.clone(), c=new THREE.Color(tone);
  const P=g.attributes.position; let y0=1e9,y1=-1e9; for(let i=0;i<P.count;i++){ const y=P.getY(i); if(y<y0) y0=y; if(y>y1) y1=y; }
  const yh=y0+(y1-y0)*0.86, hc=new THREE.Color(), hsl={}, dark=new THREE.Color('#1e1712');
  for(let i=0;i<C.count;i++){ const r=C.getX(i), gg=C.getY(i), b=C.getZ(i);
    if(chIsSkin(r,gg,b,0.02)){ C.setXYZ(i,c.r,c.g,c.b); continue; }
    // light hair (blonde, ginger, light brown) at the top of the head goes dark: most of the town has dark hair
    if(P.getY(i)>yh){ hc.setRGB(r,gg,b).getHSL(hsl); if(hsl.h>0.03&&hsl.h<0.16&&hsl.l>0.28&&hsl.s>0.25) C.setXYZ(i,dark.r,dark.g,dark.b); } }
  g.setAttribute('color',C); return M.tg[tone]=g; }
function chPickTone(o){ if(!CH_TONES) return null; if(o&&o.tone!==undefined) return o.tone;
  if(typeof state!=='undefined'&&o===state.outfit) return null; if(typeof CHARS!=='undefined'&&CHARS.some(c=>c&&c.outfit===o)) return null;
  return SKIN_TONES[Math.floor(Math.random()*SKIN_TONES.length)]; }
// Animated people and animals each get a small bone texture on the GPU. When one leaves the scene for good (a pedestrian
// respawning as someone else, a passenger dropped off, a hawker going home) that texture used to stay behind, so memory
// crept up on long drives. skinSweep() frees it for anything no longer in a scene; three.js remakes it if it comes back.
function skinList(){ return skinList.l||(skinList.l=new Set()); }   // a function, not a const: the player is made before this file runs
// each animated mesh joins the list whenever it is drawn, and leaves it once it has left the scene and its texture is freed
// (kept by a strong reference until then, so nothing is garbage-collected with its GPU texture still allocated)
function skinTrack(mesh){ const prev=mesh.onBeforeRender; mesh.onBeforeRender=function(){ if(!mesh._skT){ mesh._skT=true; skinList().add(mesh); } return prev.apply(this,arguments); }; }
function skinSweep(dt){ if((skinSweep.t=(skinSweep.t||0)-dt)>0) return; skinSweep.t=2;
  for(const m of skinList()){ let o=m; while(o.parent) o=o.parent; if(o.isScene) continue;
    if(m.skeleton&&m.skeleton.boneTexture){ m.skeleton.boneTexture.dispose(); m.skeleton.boneTexture=null; }
    m._skT=false; skinList().delete(m); } }
function chInstance(key,tone){
  const M=chModel(key)||chModel('m_casual_hoodie');
  _CH_MAT=_CH_MAT||new THREE.MeshLambertMaterial({vertexColors:true,skinning:true});
  const J=M.J, root=new THREE.Group();
  const bones=J.bones.map(b=>{ const o=new THREE.Bone(); o.name=b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); o.scale.fromArray(b.s); return o; });
  J.bones.forEach((b,i)=>{ (b.p>=0?bones[b.p]:root).add(bones[i]); });
  const mesh=new THREE.SkinnedMesh(tone?chToneGeo(M,tone):M.g,_CH_MAT); root.add(mesh); root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones,J.bones.map(b=>new THREE.Matrix4().fromArray(b.inv))),new THREE.Matrix4());
  mesh.frustumCulled=false; mesh.castShadow=true; skinTrack(mesh);
  root.scale.setScalar((key[0]==='w'?1.7:1.78)/188);
  const mixer=new THREE.AnimationMixer(root), actions={};
  for(const c of M.clips){ actions[c.name]=mixer.clipAction(c); }
  return {root,mesh,mixer,actions};
}
function pickModelFor(o){ if(o&&o.model) return o.model; const s=((o&&o.shirt)||'')+((o&&o.skin)||''); let h=0; for(const ch of s) h=(h*31+ch.charCodeAt(0))>>>0; return PED_POOL[h%PED_POOL.length]; }
// Replaces the old block-figure builder everywhere (player, NPCs, shopkeepers, dancers)
function makePerson(o){
  if(!window.fflate||!window.PL_CHARS){ const P=makePersonOld(o); P.gesture=()=>{}; P.ges=0; P.inst={mesh:new THREE.Object3D(),mixer:{update(){}}}; return P; }
  const g=new THREE.Group(), dummy=()=>new THREE.Object3D();
  const P={g,key:null,inst:null,cur:null,ges:0,gesName:null,legL:dummy(),legR:dummy(),armL:dummy(),armR:dummy(),ph:0,
    load(key){ if(this.inst){ g.remove(this.inst.root); this.inst.mixer.stopAllAction(); } this.key=key; this.inst=chInstance(key,this.tone); g.add(this.inst.root); this.cur=null; this.play('Idle',0); this.inst.mixer.update(0.01); },
    play(n,fade=0.22,once=false){ const A=this.inst.actions[n]; if(!A||this.cur===n) return; const prev=this.inst.actions[this.cur];
      A.reset(); A.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat); A.clampWhenFinished=once; A.enabled=true; A.setEffectiveWeight(1); A.play(); if(prev&&fade>0) prev.crossFadeTo(A,fade,false); else if(prev) prev.stop(); this.cur=n; },
    gesture(n,dur=1.2){ this.ges=dur; this.gesName=n; this.play(n,0.15,n!=='Wave'); },
    set(s){ const k=s&&s.model; if(k&&k!==this.key) this.load(k); },
    anim(spd,dt){ const A=this.inst;
      if(this.ges>0){ this.ges-=dt; if(this.gesName==='Wave'&&this.cur!=='Wave') this.play('Wave'); }
      else { const n=spd>3.2?'Run':spd>0.4?'Walk':'Idle'; this.play(n); const a=A.actions[n]; if(a) a.timeScale=n==='Walk'?clamp(spd/1.4,0.6,1.7):n==='Run'?clamp(spd/6,0.75,1.5):1; }
      A.mixer.update(dt); }};
  P.tone=chPickTone(o); P.load(pickModelFor(o)); return P;
}
// ---------- pedestrians with real characters (recycled around the player) ----------
let PED_BLOCKS=null;
function pedBlockOK(i,j){ if(Math.abs(i)>N||Math.abs(j)>N) return false; const sp=SPECIAL[i+','+j], d=districtOf(i,j); return !(sp==='stunt'||sp==='stadium'||d==='harbor'); }
function placePed(p,nearX,nearZ){ for(let t=0;t<12;t++){ const bi=Math.round(nearX/P)+RI(-2,2), bj=Math.round(nearZ/P)+RI(-2,2); if(!pedBlockOK(bi,bj)) continue;
    p.cx=bi*P; p.cz=bj*P; p.s=R1(0,8*p.half); p.mad=0; p.talk=false; return true; } return false; }
function buildPeds(){
  const n=LITE?11:30, pool=coarse?PED_POOL.slice(0,10):PED_POOL;
  for(let k=0;k<n;k++){ const p={half:BLK/2-2.4,dir:rng()<0.5?1:-1,v:R1(0.9,1.5),hop:0,hv:0,h:0,acc:0,x:null,z:null};
    p.P=makePerson({model:pool[k%pool.length]}); p.P.inst.mesh.castShadow=false; scene.add(p.P.g);
    const u=new THREE.Group(); const um=new THREE.Mesh(new THREE.ConeGeometry(0.75,0.35,8),new THREE.MeshLambertMaterial({color:pick(['#222','#c0392b','#2e86ab','#f1c40f','#8e44ad'])})); um.position.y=2.15; const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.9,4),new THREE.MeshLambertMaterial({color:'#333'})); pole.position.y=1.75; u.add(um,pole); u.visible=false; p.P.g.add(u); p.umb=u;
    if(!placePed(p,SPAWN.x+R1(-120,120),SPAWN.z+R1(-120,120))) placePed(p,0,0);
    PEDS.push(p); }
}
let pedRelT=0;
function updatePedsV1(dt){
  const raining=rainAmt>0.3, honkNow=simTime-hornT<0.1; pedRelT-=dt; const rel=pedRelT<=0; if(rel) pedRelT=1;
  for(const p of PEDS){
    if(rel&&!indoor){ const d=Math.hypot((p.x??p.cx)-FX,(p.z??p.cz)-FZ); if(d>150&&!p.talk){ const a=R1(0,TAU); placePed(p,FX+Math.sin(a)*95,FZ+Math.cos(a)*95); p.x=null; } }
    const h2=p.half*2, per=8*p.half, v=p.v*(p.mad>0?2.4:1);
    if(!p.talk) p.s=((p.s+p.dir*v*dt)%per+per)%per;
    const e=Math.floor(p.s/h2), u=p.s-e*h2-p.half; let x,z,h;
    if(e===0){x=p.cx+u;z=p.cz-p.half;h=HP;} else if(e===1){x=p.cx+p.half;z=p.cz+u;h=0;} else if(e===2){x=p.cx-u;z=p.cz+p.half;h=-HP;} else {x=p.cx-p.half;z=p.cz-u;h=Math.PI;}
    if(p.dir<0) h+=Math.PI;
    if(p.talk&&onFoot) h=Math.atan2(av.x-x,av.z-z);
    const snap=p.x==null; p.x=x; p.z=z; p.h=snap?h:angLerp(p.h,h,1-Math.exp(-8*dt));
    if(honkNow&&Math.hypot(x-FX,z-FZ)<22&&p.hop<=0.001) p.hv=4.2;
    if(p.hv||p.hop>0){ p.hop+=p.hv*dt; p.hv-=14*dt; if(p.hop<=0){p.hop=0;p.hv=0;} }
    const d=indoor?999:Math.hypot(x-camera.position.x,z-camera.position.z), G=p.P.g;
    G.visible=d<170; if(!G.visible) continue;
    G.position.set(x,SW+p.hop,z); G.rotation.y=p.h; p.umb.visible=raining;
    p.acc+=dt; const every=d<40?1:d<90?3:6;
    if((frameN+(p.cx|0))%every===0){ p.P.anim(p.talk?0:v,p.acc); p.acc=0; }
  }
}
function wardrobe(){
  const so=state.outfit, g=(so.model||'m_casual_hoodie')[0];
  const keys=Object.keys(CHAR_INFO).filter(k=>k[0]===g);
  const o=keys.map(k=>({label:CHAR_INFO[k]+(so.model===k?' (wearing)':''),price:so.model===k?null:OUTFIT_PRICE[k],act:()=>{ if(so.model===k) return; if(spend(OUTFIT_PRICE[k])){ so.model=k; av.p.set(so); attachWeapon(av.p,curW); showToast('New look: '+CHAR_INFO[k],1600); wardrobe(); } }}));
  o.push({label:'Done',act:closeDialog});
  openDialog('Threads','Pick a full outfit. You’ll change into it right away.',o);
}
