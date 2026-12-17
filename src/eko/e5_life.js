// =====================================================================
// Eko City Phase 5, part 2: the day's rhythm, hawkers in traffic, and the sound of the place
//  - EKO_DAY: how busy the streets are by hour (walkers, hawkers, market and viewing-centre noise)
//  - hawkers with head trays wait at busy mainland corners and walk up to stopped cars (yours too)
//  - audio zones from Web Audio only: market murmur, workshop clinks, generator hum, viewing-centre crowd
//  - lines for hawkers are drafted in docs/EKO_PHASE5_DIALOGUE.md and stay off until they are approved
// The static townspeople (stalls, sheds, markets, viewing centres) are baked into the street batches in e2c_streets.js.
// =====================================================================

// ---------- the day ----------
// how busy the streets are, by hour: early quiet, morning rush, the working day, evening rush, a lively evening, late night
const EKO_DAY=[[0,0.3],[4,0.3],[5.5,0.55],[7,1.15],[9,1.0],[12,0.9],[16,1.0],[17.5,1.2],[19.5,1.0],[21,0.75],[23,0.45],[24,0.3]];
function ekoBusy(h){ h=h==null?tod*24:h; for(let i=1;i<EKO_DAY.length;i++){ const [h1,v1]=EKO_DAY[i], [h0,v0]=EKO_DAY[i-1]; if(h<=h1) return v0+(v1-v0)*(h-h0)/(h1-h0); } return EKO_DAY[0][1]; }
// walkers follow the day (Low stays small: 2 at night, 3 by day)
ekoPedCount=function(){ const b=ekoBusy(); if(quality==='low') return b<0.5?2:3; return Math.max(3,Math.round((quality==='medium'?9:14)*b)); };

// ---------- lines, kept off until they are approved ----------
// The drafts, with English glosses, are in docs/EKO_PHASE5_DIALOGUE.md. Set EKO_LINES.approved only after review.
const EKO_LINES={approved:false,
  hawkCall:['Pure water! Pure water!','Gala! Buy your Gala!','Plantain chips dey!','Cold water, cold!','Omi tútù!','Ẹ ra gala!'],
  hawkWindow:['Oga, buy water na.','Aunty, gala? Na two hundred.','E dey cold well well.','Oya, take one.','Ẹ jọ̀ọ́, ẹ ra omi.'],
  hawkLeave:['Thank you sir!','God go bless you.','Next time o!','Ẹ ṣé o!'],
  viewing:['Goal! Goaaal!','Referee, you dey whine us!','Na offside!','Pass am! Pass am!','Ó ti wọlé!']};
function ekoLine(k){ if(!EKO_LINES.approved) return ''; const L=EKO_LINES[k]; return L&&L.length?L[Math.floor(Math.random()*L.length)]:''; }
function ekoLineSay(spk,k,dur){ const s=ekoLine(k); if(s) say(spk,s,dur||2.4); }

// ---------- hawkers ----------
const HAWK={list:[],geo:null,busy:null,t:0,stat:{sold:0,approaches:0}};
const HAWK_MODELS=['w_casual','w_worker','w_formal','w_casual','m_casual_2','w_worker'];
function hawkTrayGeo(){ return trBake(B=>{ put('lam','cyl6','#e9e2d0',0,1.6,0,0.2,0.06,0.2,0,0,0,B);    // the head pad (the townspeople stand about 1.6 m)
    put('lam','cyl6','#c9c1ae',0,1.66,0,0.7,0.08,0.7,0,0,0,B);                                          // the tray
    for(let k=0;k<10;k++){ const a=k*2.4, r=0.12+(k%3)*0.08; put('lam','box',k%4===0?'#e8c547':k%4===1?'#c8432e':'#f2f5f7',Math.sin(a)*r,1.74+(k>6?0.06:0),Math.cos(a)*r,0.14,0.05,0.1,a,0,0,B); } }); }
function hawkWant(){ const h=tod*24; if(h<6.5||h>19.5||indoor) return 0; if(quality==='low') return onFoot?1:0; return quality==='medium'?2:3; }
function hawkBusyNodes(){ if(HAWK.busy) return HAWK.busy; HAWK.busy=[];
  for(const N of RG.N){ if(!N||N.e.length<3) continue; if(famAt(N.x,N.z)!=='low'||isWater(N.x,N.z)) continue; if(N.e.filter(i=>RG.E[i]&&EKO_WALK(RG.E[i])).length<2) continue; HAWK.busy.push(N); }
  return HAWK.busy; }
// a pavement spot just round the corner from the junction
function hawkHome(N){ for(const i of N.e){ const E=RG.E[i]; if(!E||!EKO_WALK(E)) continue; const dir=E.a===N.i?1:-1;
    for(const side of [1,-1]){ const s=ekoCw(N.i)+1.2, p=rgPt(E,dir,s,dir*ekoPedOff(E,side),{x:0,z:0}); if(ekoPedFree(p.x,p.z)) return {x:p.x,z:p.z,h:Math.atan2(N.x-p.x,N.z-p.z)}; } }
  return null; }
function hawkPlace(k){ const used=new Set(HAWK.list.map(q=>q.node)), C=[];
  for(const N of hawkBusyNodes()){ if(used.has(N.i)) continue; const d=Math.hypot(N.x-FX,N.z-FZ); if(d>25&&d<110) C.push([d+mdlHash(N.x,N.z+k)*30,N]); }
  C.sort((a,b)=>a[0]-b[0]); for(const [,N] of C){ const H=hawkHome(N); if(H) return {node:N.i,home:H}; } return null; }
function hawkMake(){ const k=HAWK.list.length, pl=hawkPlace(k); if(!pl) return null;
  const P=makePerson({model:HAWK_MODELS[(k+Math.floor(tod*7))%HAWK_MODELS.length]}); if(P.inst&&P.inst.mesh) P.inst.mesh.castShadow=false;
  if(!HAWK.geo) HAWK.geo=hawkTrayGeo(); const tray=new THREE.Mesh(HAWK.geo,M.lam); tray.castShadow=false; P.g.add(tray); scene.add(P.g);
  const q={P,tray,node:pl.node,home:pl.home,x:pl.home.x,z:pl.home.z,h:pl.home.h,st:'wait',t:0,tgt:null,scan:0,acc:0,callT:Math.random()*8}; HAWK.list.push(q); return q; }
function hawkDrop(q){ scene.remove(q.P.g); const i=HAWK.list.indexOf(q); if(i>=0) HAWK.list.splice(i,1); }
const HAWK_SKIP={parked:1,parkdanfo:1,cop:1,xped:1,avatar:1};
function hawkTarget(q){ const taken=new Set(HAWK.list.map(o=>o.tgt&&o.tgt.ref).filter(Boolean)); let best=null, bd=16;
  for(const o of VB){ if(o.ped||HAWK_SKIP[o.kind]||taken.has(o.ref)) continue; if(Math.hypot(o.wx||0,o.wz||0)>0.6) continue;
    const d=Math.hypot(o.x-q.home.x,o.z-q.home.z); if(d<bd){ bd=d; best=o; } } return best; }
function hawkLive(ref){ for(const o of VB) if(o.ref===ref) return o; return null; }
// the window: Nigeria drives on the right, so the driver sits on the left of the car
function hawkWindow(o){ const s=Math.sin(o.h||0), c=Math.cos(o.h||0), off=(o.wid||1.9)/2+0.55; return {x:o.x+c*off+s*(o.len||4)*0.08, z:o.z-s*off+c*(o.len||4)*0.08}; }
function hawkStep(q,dt){ let sp=0; q.t+=dt;
  const walk=(tx,tz,v)=>{ const dx=tx-q.x, dz=tz-q.z, d=Math.hypot(dx,dz); if(d<0.25) return true; const m=Math.min(d,v*dt); q.x+=dx/d*m; q.z+=dz/d*m; q.h=angLerp(q.h,Math.atan2(dx,dz),1-Math.exp(-8*dt)); sp=v; return false; };
  if(q.st==='wait'){ q.h=angLerp(q.h,q.home.h,1-Math.exp(-3*dt));
    if((q.callT-=dt)<=0){ q.callT=7+Math.random()*9; if(Math.hypot(q.x-FX,q.z-FZ)<30) ekoLineSay(hawkSpk(q),'hawkCall'); }
    if((q.scan-=dt)<=0){ q.scan=0.5; const o=hawkTarget(q); if(o){ q.tgt={ref:o.ref,kind:o.kind}; q.st='go'; q.t=0; HAWK.stat.approaches++; } } }
  else if(q.st==='go'||q.st==='sell'){ const o=q.tgt&&hawkLive(q.tgt.ref), moving=o&&Math.hypot(o.wx||0,o.wz||0)>(q.st==='sell'?1.2:2.5);
    if(!o||moving||q.t>(q.st==='go'?12:7)){ if(q.st==='sell'&&q.tgt&&q.tgt.kind==='player') ekoLineSay(hawkSpk(q),'hawkLeave'); q.st='back'; q.tgt=null; q.t=0; }
    else { const w=hawkWindow(o); if(q.st==='go'){ if(walk(w.x,w.z,1.5)){ q.st='sell'; q.t=0; HAWK.stat.sold++; if(q.tgt.kind==='player') ekoLineSay(hawkSpk(q),'hawkWindow'); } }
      else { walk(w.x,w.z,1.5); q.h=angLerp(q.h,Math.atan2(o.x-q.x,o.z-q.z),1-Math.exp(-6*dt)); sp=0; } } }
  else if(q.st==='back'){ if(walk(q.home.x,q.home.z,1.2)){ q.st='wait'; q.t=0; } }
  return sp; }
function hawkSpk(q){ return {key:q,fn:()=>({x:q.x,y:(q.yb||0)+2.6,z:q.z})}; }
function hawkUpdate(dt){ if((HAWK.t-=dt)<=0){ HAWK.t=2; const want=hawkWant();
    for(const q of HAWK.list.slice()) if(Math.hypot(q.x-FX,q.z-FZ)>150&&q.st!=='go'&&q.st!=='sell') hawkDrop(q);   // far behind: she goes, one comes nearer
    while(HAWK.list.length>want) hawkDrop(HAWK.list[HAWK.list.length-1]);
    if(HAWK.list.length<want) hawkMake(); }
  for(const q of HAWK.list){ const sp=hawkStep(q,dt), d=Math.hypot(q.x-camera.position.x,q.z-camera.position.z), G=q.P.g; G.visible=!indoor&&d<150; if(!G.visible) continue;
    q.yb=footY(q.x,q.z); G.position.set(q.x,q.yb,q.z); G.rotation.y=q.h; q.acc+=dt; if((frameN+HAWK.list.indexOf(q))%(d<40?1:3)===0){ q.P.anim(sp,q.acc); q.acc=0; } } }

// ---------- audio zones ----------
// Each zone is a loop of shaped noise or oscillators whose gain follows the nearest source of its kind, with a soft
// fall-off, and the hour (markets by day, viewing centres in the evening, generators after dark). Nothing is loaded.
const EAUD={on:true,init:false,src:null,beds:{},t:0,cl:0,cheer:0,level:{}};
function eaudSources(){ const S={market:[],shed:[],gen:[],vc:[]};
  for(const L of LANDMARKS) if(L.n==='Isale Market'||L.n==='Oyingbo Market') S.market.push({x:L.x,z:L.z,r:Math.max(L.w,L.d)/2});
  for(const P of PL_PLOTS) for(const it of P.items){ if(it.k==='shed') S.shed.push({x:it.x,z:it.z,r:0}); else if(it.k==='gen') S.gen.push({x:it.x,z:it.z,r:0}); else if(it.k==='stall') S.market.push({x:it.x,z:it.z,r:0,w:0.35}); }
  for(const v of EKO_VC){ S.vc.push({x:v.x,z:v.z,r:4}); S.gen.push({x:v.gx,z:v.gz,r:0}); }
  return S; }
function eaudNear(list,x,z,R){ let best=0; for(const s of list){ const dx=s.x-x, dz=s.z-z; if(dx>R+s.r||dx<-R-s.r||dz>R+s.r||dz<-R-s.r) continue; const d=Math.max(0,Math.hypot(dx,dz)-s.r), f=Math.max(0,1-d/R); const v=f*f*(s.w||1); if(v>best) best=v; } return best; }
function eaudInit(){ const C=sfx.ctx; if(!C||EAUD.init) return; EAUD.init=true; EAUD.src=eaudSources();
  const buf=C.createBuffer(1,C.sampleRate*3,C.sampleRate), d=buf.getChannelData(0); let b=0; for(let i=0;i<d.length;i++){ b=b*0.97+(Math.random()*2-1)*0.03; d[i]=b*6+(Math.random()*2-1)*0.25; }   // brownish noise
  const bed=(fq,q,type)=>{ const s=C.createBufferSource(); s.buffer=buf; s.loop=true; s.playbackRate.value=0.8+Math.random()*0.4; const f=C.createBiquadFilter(); f.type=type||'bandpass'; f.frequency.value=fq; f.Q.value=q;
    const g=C.createGain(); g.gain.value=0; s.connect(f); f.connect(g); g.connect(sfx.master); s.start(); return {g,f}; };
  EAUD.beds.market=bed(520,0.7); EAUD.beds.market2=bed(1100,1.2); EAUD.beds.crowd=bed(700,0.6);
  const o1=C.createOscillator(), o2=C.createOscillator(); o1.type='sawtooth'; o2.type='square'; o1.frequency.value=50; o2.frequency.value=100.6;
  const gf=C.createBiquadFilter(); gf.type='lowpass'; gf.frequency.value=220; const gg=C.createGain(); gg.gain.value=0; o1.connect(gf); o2.connect(gf); gf.connect(gg); gg.connect(sfx.master); o1.start(); o2.start(); EAUD.beds.gen={g:gg,f:gf}; }
function eaudUpdate(dt){ if(!sfx.ctx||!EAUD.on){ return; } if(!EAUD.init) eaudInit(); if(!EAUD.init) return;
  if((EAUD.t-=dt)>0) return; EAUD.t=0.2; const C=sfx.ctx, t=C.currentTime, x=camera.position.x, z=camera.position.z, h=tod*24, S=EAUD.src, out=indoor?0:1;
  const day=ekoBusy(h), market=(h>6&&h<20?day:0.15)*eaudNear(S.market,x,z,45), vc=(h>15&&h<23.5?1:0.35)*eaudNear(S.vc,x,z,40),
    shed=(h>7&&h<19?1:0)*eaudNear(S.shed,x,z,28), gen=(h>18.5||h<6.5?1:0.4)*eaudNear(S.gen,x,z,22);
  EAUD.level={market,vc,shed,gen};
  const set=(B,v,k)=>B.g.gain.setTargetAtTime(v*out,t,k||0.4);
  set(EAUD.beds.market,market*0.05*(0.8+Math.random()*0.4)); set(EAUD.beds.market2,market*0.018*(0.6+Math.random()*0.8));
  // the crowd: a steady hum, a rise now and then (a chance), and now and then a roar (a goal)
  if((EAUD.cheer-=0.2)<=0) EAUD.cheer=vc>0.05?(Math.random()<0.06?2.2:Math.random()<0.2?0.8:0):0;
  const roar=EAUD.cheer>1.2?1:EAUD.cheer>0?0.45:0; set(EAUD.beds.crowd,vc*(0.03+roar*0.07),roar?0.15:0.5); EAUD.beds.crowd.f.frequency.setTargetAtTime(700+roar*500,t,0.3);
  if(roar>0.9&&vc>0.3&&Math.random()<0.25){ const v=EKO_VC.reduce((b,q)=>!b||Math.hypot(q.x-x,q.z-z)<Math.hypot(b.x-x,b.z-z)?q:b,null); if(v) ekoLineSay({key:v,fn:()=>({x:v.x,y:2.6,z:v.z})},'viewing'); }
  set(EAUD.beds.gen,gen*0.035,0.6);
  // workshop clinks: short metal taps at uneven intervals
  if(shed>0.02&&!sfx.muted&&out&&(EAUD.cl-=0.2)<=0){ EAUD.cl=0.2+Math.random()*1.4; const n=1+Math.floor(Math.random()*3);
    for(let k=0;k<n;k++) sfx.tone(1900+Math.random()*1700,0.05+Math.random()*0.05,'triangle',0.05*shed,0.85,k*0.11); } }

// ---------- per frame ----------
const LSYS={name:'life',on:true,err:0,errT:-99};   // its own guard: a fault here turns hawkers and sound zones off, not the townspeople
{ const _up=updatePeds; updatePeds=function(dt){ _up(dt); if(!IS_EKO||!LSYS.on) return;
    sysGuard(LSYS,()=>{ hawkUpdate(dt); eaudUpdate(dt); },()=>{ for(const q of HAWK.list.slice()) hawkDrop(q); for(const k in EAUD.beds) EAUD.beds[k].g.gain.value=0; }); } }

// your compound gate opens as you come (e2c_streets.js homeGate); kept apart from LSYS so the gate always works
{ const _up=updatePeds; updatePeds=function(dt){ _up(dt); if(IS_EKO) try{ homeGateUpdate(dt); }catch(e){ console.warn('[gate]',e); } }; }
