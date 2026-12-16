// ================= SHARED SYSTEMS 1: one vehicle model for every car, human-like traffic drivers, a collision pass with mass =================
// Used by Port Lumen and Eko City (see docs/EKO_SYSTEMS_AUDIT.md). Each world supplies a small route adapter (RT_PL / RT_EKO):
// where the lane goes, junctions and lights, and how to turn back. Everything else is shared.
const IS_EKO=window.PL_WORLD==='eko';
// a subsystem that keeps failing switches itself off and its caller falls back to the older behaviour, instead of stopping the game
function sysGuard(S,fn,fb){ if(S.on){ try{ return fn(); }catch(e){ if(simTime-S.errT>10) S.err=0; S.err++; S.errT=simTime; if(S.err<=2) console.warn('['+S.name+'] error:',e);
      if(S.err>=3){ S.on=false; console.warn('['+S.name+'] switched off after repeated errors; using the fallback'); try{ S.off&&S.off(); }catch(_){} } } } return fb?fb():undefined; }
const VSYS={name:'vehicles',on:true,err:0,errT:-99,ms:0,msMax:0,hits:0};

// ---------- handling: the player's units (VEH: max m/s, acc m/s², turn, grip), plus brake and mass ----------
const VMASS={coupe:1250,sports:1300,pickup:1900,buggy:900,taxi:1300,van:2000,bus:11000,muscle:1600,bike:220,offroad:2100};
const VXTRA={danfo:{max:27,acc:8,turn:1.35,grip:7.5,brake:18,mass:2300},brt:{max:24,acc:6,turn:1.0,grip:6.5,brake:14,mass:12000},
  truck:{max:22,acc:4.5,turn:0.95,grip:6.5,brake:12,mass:14000},tanker:{max:20,acc:3.8,turn:0.9,grip:6,brake:10,mass:18000},
  keke:{max:17,acc:6,turn:1.7,grip:6,brake:14,mass:420},okada:{max:27,acc:11,turn:2.2,grip:9,brake:18,mass:190}};
const VHC={};
function vhDef(key){ if(VHC[key]) return VHC[key]; const base=String(key).replace(/2$/,''); let h;
  if(VXTRA[base]) h=Object.assign({},VXTRA[base]); else { const d=VEH[key]||VEH.coupe; h={max:d.max,acc:d.acc,turn:d.turn,grip:d.grip,brake:key==='bus'?16:32,mass:VMASS[key]||1400}; }
  for(const k of ['max','acc','turn','grip','brake','mass']) if(!(h[k]>0)) h[k]=VXTRA.danfo[k];   // bad numbers never reach the integrator
  h.rev=Math.min(13,h.max*0.35); h.tall=h.mass>2200||base==='keke'?1.5:1; return VHC[key]=h; }
function vhKey(ai){ if(IS_EKO&&ai.kind&&typeof TRK!=='undefined'&&TRK[ai.kind]) return TRK[ai.kind].veh||ai.kind; return ai.type||'coupe'; }

// ---------- the driver: a personality, so no two cars are driven alike ----------
function drvPersona(ai){ const k=String(ai.kind||ai.type), h=ai.hd, lagos=k==='danfo'||k[0]==='o';
  let ag=Math.pow(Math.random(),1.6); if(lagos) ag=Math.min(1,ag+0.35); if(h.mass>5000) ag*=0.5;
  return {ag, T:lerp(1.9,0.75,ag), s0:lerp(3.2,1.5,ag), A:Math.min(lerp(1.5,3.4,ag),h.acc*0.55), B:lerp(2.4,4.2,ag), Bmax:Math.min(h.brake,lerp(7,10,ag)),
    alat:lerp(2.2,4.4,ag)*(h.mass>5000?0.7:1)*(k.slice(0,4)==='keke'?0.7:1), react:R1(0.3,0.75), pat:lerp(10,3,ag), vf:lerp(0.9,1.12,ag)*R1(0.95,1.05), hes:Math.random()<0.3*(1-ag), honk:lerp(0.15,0.9,ag)}; }
function vbInit(ai){ if(ai.hd) return; if(!IS_EKO&&ai.lane>0) ai.lane=Math.min(ai.lane,4.0-(ai.wid||2)/2);   // keep clear of the cars parked along the kerb
  ai.hd=vhDef(vhKey(ai)); ai.dp=drvPersona(ai); const v=ai.v||0; ai.wx=Math.sin(ai.vh)*v; ai.wz=Math.cos(ai.vh)*v; ai.vF=v; ai.vR=0; ai.steer=0; ai.wy=0;
  ai.gear=1; ai.acmd=0; ai.lean=0; ai.roll=0; ai.ds='drive'; ai.dsT=0; ai.dsDur=0; ai.shift=0; ai.shiftT=0; ai.blockT=0; ai.revN=0; ai.distract=0; ai.legit=false; ai.prevF=v; ai.hesT=0; ai.honk=ai.honk||0; ai.stuck=ai.stuck||0; }

// ---------- the integrator: the same equations as the player's car (p5 updatePlayer) ----------
function vdStep(b,acmd,st,dt){ const d=b.hd; st=clamp(st===st?st:0,-1,1); if(!(acmd===acmd)) acmd=0;
  b.steer+=(st-b.steer)*Math.min(1,dt*(Math.abs(st)>Math.abs(b.steer)?6:9));
  let fx=Math.sin(b.vh), fz=Math.cos(b.vh), vF=b.wx*fx+b.wz*fz;
  b.vh+=(b.steer*d.turn*clamp(vF/5,-1,1)*(1-0.42*Math.min(1,Math.abs(vF)/(d.max+14)))+b.wy)*dt; b.wy*=Math.exp(-3.5*dt);
  fx=Math.sin(b.vh); fz=Math.cos(b.vh); const rx=-fz, rz=fx;
  vF=b.wx*fx+b.wz*fz; let vR=b.wx*rx+b.wz*rz; const g=b.gear;
  if(acmd>0){ if(g*vF<-0.3) vF+=g*Math.min(d.brake,acmd*3)*dt; else vF+=g*Math.min(acmd,d.acc)*dt; }
  else if(acmd<0){ const a=Math.min(-acmd,d.brake)*dt; vF=Math.abs(vF)<=a?0:vF-Math.sign(vF)*a; }
  else { const fr=1.5*dt; vF=Math.abs(vF)<fr?0:vF-Math.sign(vF)*fr; }
  vF-=vF*0.16*dt; if(vF>d.max) vF=lerp(vF,d.max,Math.min(1,dt*2.5)); if(vF<-d.rev) vF=-d.rev;
  vR*=Math.exp(-d.grip*dt);
  // body movement on the springs: nose dips when braking, leans out of corners (more on tall vehicles)
  const along=(vF-b.prevF)/Math.max(dt,1e-3); b.prevF=vF; const lat=vF*(b.steer*d.turn*clamp(vF/5,-1,1)*(1-0.42*Math.min(1,Math.abs(vF)/(d.max+14))));
  b.lean=lerp(b.lean,clamp(along*0.006,-0.06,0.05)*d.tall,Math.min(1,dt*5)); b.roll=lerp(b.roll,clamp(-lat*0.005,-0.07,0.07)*d.tall,Math.min(1,dt*5));
  b.wx=fx*vF+rx*vR; b.wz=fz*vF+rz*vR; b.vF=vF; b.vR=vR;
  b.vis.x+=b.wx*dt; b.vis.z+=b.wz*dt; }

// ---------- the bodies every collision and every driver's eyes work from (rebuilt each frame) ----------
const VB=[], VB_HOOKS=[], VB_HIT_HOOKS=[];
const _vbPool=[]; let _vbN=0;
function vbE(){ let o=_vbPool[_vbN]; if(!o){ o={}; _vbPool[_vbN]=o; } _vbN++; o.ped=false; o.ghost=false; o.legit=false; o.moving=false; o.y=0; o.kind=''; o.circ=null; o.dirty=false; o.spin=0; o.post=null; return o; }
const CIRC1=[0];
function vbBuild(){ VB.length=0; _vbN=0;
  for(const ai of AIS){ if(ai.hidden) continue; const o=vbE(); o.ref=ai; o.kind='ai'; o.x=ai.vis.x; o.z=ai.vis.z; o.y=ai.y||0; o.h=ai.vh; o.len=ai.len; o.wid=ai.wid; o.circ=ai.circ;
    const v=ai.hd?null:ai.v||0; o.wx=ai.hd?ai.wx:Math.sin(ai.vh)*v; o.wz=ai.hd?ai.wz:Math.cos(ai.vh)*v; o.im=ai.frozen||!ai.hd||ai.far?0:1/ai.hd.mass; o.legit=!!ai.legit||!!ai.dwell; o.moving=(ai.v||0)>1; VB.push(o); }
  if(typeof BUSES!=='undefined') for(const b of BUSES){ const o=vbE(); o.ref=b; o.kind='bus'; o.x=b.vis.x; o.z=b.vis.z; o.h=b.vh; o.len=b.len; o.wid=b.wid; o.circ=b.circ; o.wx=Math.sin(b.vh)*(b.v||0); o.wz=Math.cos(b.vh)*(b.v||0); o.im=0; o.legit=b.dwell>0&&!b._hold; o.moving=(b.v||0)>1; VB.push(o); }
  if(IS_EKO&&typeof TRP!=='undefined') for(const d of TRP.wait){ if(!d) continue; const o=vbE(); o.ref=d; o.kind='parkdanfo'; o.x=d.vis.x; o.z=d.vis.z; o.y=d.y||0; o.h=d.vh; o.len=d.len; o.wid=d.wid; o.circ=d.circ; o.wx=0; o.wz=0; o.im=0; o.legit=true; VB.push(o); }
  if(!indoor&&!(typeof RIDE!=='undefined'&&RIDE)){
    if(!onFoot){ const d=player.def, o=vbE(); o.ref='player'; o.kind='player'; o.x=pos.x; o.z=pos.z; o.y=y; o.h=heading; o.len=d.len; o.wid=d.wid; o.circ=d.pcirc||(d.pcirc=[d.len*0.28,-d.len*0.28]); o.wx=vel.x; o.wz=vel.z; o.im=1/(VMASS[player.type]||1300); o.moving=speedAbs>1; VB.push(o); }
    else { const o=vbE(); o.ref='avatar'; o.kind='avatar'; o.ped=true; o.x=av.x; o.z=av.z; o.y=av.y||0; o.h=av.h; o.len=0.8; o.wid=0.8; o.circ=CIRC1; o.wx=0; o.wz=0; o.im=1/80; VB.push(o); } }
  if(typeof ABANDONED!=='undefined') for(const m of ABANDONED){ const u=m.userData, d=VEH[u.type]||VEH.coupe, o=vbE(); o.ref=m; o.kind='parked'; o.x=m.position.x; o.z=m.position.z; o.y=m.position.y||0; o.h=m.rotation.y; o.len=d.len; o.wid=d.wid; o.circ=u.circ||(u.circ=[d.len*0.28,-d.len*0.28]); o.wx=u.wx||0; o.wz=u.wz||0; o.im=1/(VMASS[u.type]||1300); VB.push(o); }
  for(const f of VB_HOOKS) f(VB,vbE); }

// whatever is ahead of a driver along the path it is turning onto (kappa: the path's curvature)
function drvLeader(ai,kappa,skip){ let best=null, bg=55; const fx=Math.sin(ai.vh), fz=Math.cos(ai.vh), rx=-fz, rz=fx, x=ai.vis.x, z=ai.vis.z, y0=ai.y||0;
  for(const o of VB){ if(o.ref===ai||o.ref===skip) continue; const ex=o.x-x, ez=o.z-z; if(ex>55||ex<-55||ez>55||ez<-55) continue; if(Math.abs(o.y-y0)>2) continue;
    const al=ex*fx+ez*fz; if(al<=0||al>55) continue; const la=ex*rx+ez*rz, cl=kappa*al*al*0.5;
    // its width across our path (a car crossing in front is long sideways)
    const c=Math.abs(Math.sin(o.h-ai.vh)), ow=o.wid*(1-c)+o.len*c, ol=o.len*(1-c)+o.wid*c;
    if(Math.abs(la-cl)>(ai.wid+ow)/2+0.35) continue; const gap=al-(ai.len+ol)/2; if(gap<bg){ bg=gap; best=best||{}; best.gap=gap; best.vl=o.wx*fx+o.wz*fz; best.o=o; } }
  return best; }
const _dp={x:0,z:0}, _dp2={x:0,z:0};

// ---------- one driver, one frame ----------
function drvStep(ai,dt,RT){ vbInit(ai); const P=ai.dp, h=ai.hd; ai.dsT+=dt; if(ai.distract>0) ai.distract-=dt;
  if(ai.pullT>0){ ai.pullT-=dt; } const pull=ai.pullT>0;
  const lane=RT.lane(ai); ai.shiftT=pull&&ai.ds==='drive'?Math.min(1.3,Math.max(0,lane.half-lane.off-ai.wid/2-0.3)):ai.ds==='bypass'?ai.shiftT:ai.ds==='drive'?0:ai.shiftT;
  ai.shift+=clamp(ai.shiftT-ai.shift,-1.4*dt,1.4*dt);
  const v=ai.vF, Ld=clamp(3.2+Math.abs(v)*0.55,4,20);
  RT.ahead(ai,Ld,_dp);
  const fx=Math.sin(ai.vh), fz=Math.cos(ai.vh), dx=_dp.x-ai.vis.x, dz=_dp.z-ai.vis.z, along=dx*fx+dz*fz, lat=dx*(-fz)+dz*fx, L2=Math.max(1,dx*dx+dz*dz), kappa=2*lat/L2;
  const gain=h.turn*clamp(v/5,-1,1)*(1-0.42*Math.min(1,Math.abs(v)/(h.max+14)));
  let st=Math.abs(gain)>0.05?(-v*kappa)/gain:-Math.sign(lat)*Math.min(1,Math.abs(lat));
  // free speed, then everything that should slow us: corners, junctions, stops, whatever is ahead
  let v0=Math.max(1,RT.limit(ai)*P.vf*(pull?0.35:1)*(ai.ds==='flee'?1.45:1)); if(ai.ds==='flee') v0=Math.min(v0,h.max*0.9);
  // the path bends (a lane correction, an odd-angled junction): slow to what feels safe for that bend
  if(Math.abs(kappa)>0.012) v0=Math.min(v0,Math.max(3,Math.sqrt(P.alat*(ai.ds==='flee'?1.8:1.25)/Math.abs(kappa))));
  // and look further up the road for bends coming up (a few times a second), so we brake before them, not in them
  if(((ai._cf=(ai._cf||0)+1)%4)===1){ const Lf=Math.max(Ld+6,Math.min(45,Math.max(0,v)**2/(2*P.B)+10)); RT.ahead(ai,Lf,_dp2); const ex=_dp2.x-ai.vis.x, ez=_dp2.z-ai.vis.z, lf=ex*(-fz)+ez*fx; ai._kf=2*lf/Math.max(1,ex*ex+ez*ez); }
  if(Math.abs(ai._kf||0)>0.012) v0=Math.min(v0,Math.max(3,Math.sqrt(P.alat*(ai.ds==='flee'?1.8:1.25)/Math.abs(ai._kf))));
  const J=RT.junction(ai,dt);
  if(J&&J.ang>0.35){ const vc=Math.sqrt(P.alat*J.R*(ai.ds==='flee'?1.5:1)); v0=Math.min(v0,Math.sqrt(vc*vc+2*P.B*Math.max(0,J.d-J.R*0.5))); }
  const A=ai.ds==='flee'?h.acc*0.8:P.A, sq=2*Math.sqrt(A*P.B), vv=Math.max(0,v);
  const idm=(gap,vl,s0)=>{ const ss=s0+Math.max(0,vv*P.T+vv*(vv-vl)/sq); return -A*Math.pow(ss/Math.max(0.25,gap),2); };
  let a=A*(1-Math.pow(vv/v0,4));
  let Lr=drvLeader(ai,kappa,ai.ds==='bypass'?ai.byRef:null);
  if(ai.ds!=='bypass'){ const wg=drvWall(ai,dx,dz); if(wg&&(!Lr||wg.gap<Lr.gap)) Lr=wg; }
  if(Lr) a+=idm(Lr.gap,Lr.vl,Lr.o.ped?2.2:P.s0);
  if(J&&J.stop>=0) a=Math.min(a,A*(1-Math.pow(vv/v0,4))+idm(J.stop+P.s0,0,P.s0));
  const dw=RT.dwell?RT.dwell(ai,dt):-1; if(dw>=0) a=Math.min(a,dw<0.5?-P.B:A*(1-Math.pow(vv/v0,4))+idm(dw+P.s0,0,P.s0));
  a=clamp(a,-P.Bmax,A);
  // people react late, more so when distracted
  const rt=ai.distract>0?P.react*3:P.react; ai.acmd+=(a-ai.acmd)*Math.min(1,dt/rt);
  let cmd=ai.acmd;
  // why we are standing still: a light, a junction, a stop, or a queue behind one (legit), or something in the way (blocked)
  ai.legit=!!(J&&J.stop>=0&&J.stop<16)||dw>=0||!!(Lr&&Lr.o.legit&&Lr.gap<14)&&!(ai.stuck>14);
  if(ai.ds==='drive'){
    if(vv<0.4&&Lr&&Lr.gap<9&&!ai.legit) ai.blockT+=dt; else ai.blockT=Math.max(0,ai.blockT-dt*2);
    if(ai.blockT>P.pat*0.45&&simTime-ai.honk>4&&Math.random()<P.honk*dt*2){ ai.honk=simTime; if(Math.hypot(ai.vis.x-FX,ai.vis.z-FZ)<45) sfx.honk(); }
    if(ai.blockT>P.pat&&Lr&&((ai.bTry=(ai.bTry||0)-dt)<=0)){ ai.bTry=1; const s=drvBypass(ai,Lr,lane); if(s!==null){ if(Lr.gap<2.5){ ai.ds='reverse'; ai.dsT=0; ai.dsDur=1.3; ai.then='bypass'; ai.revWhy='bypass'; } else { ai.ds='bypass'; ai.dsT=0; } ai.shiftT=s; ai.byRef=Lr.o.ref; ai.byWall=Lr.o.kind==='wall'?{x:Lr.o.x,z:Lr.o.z,len:Lr.o.len,wid:Lr.o.wid}:null; } }
    // nose to nose with someone coming the other way: the more patient of the two backs off to let the other through
    if(Lr&&Lr.o.kind==='ai'&&Lr.gap<8&&vv<0.5&&ai.blockT>1.5&&ai.revN<3){ const q=Lr.o.ref, hd=Math.sin(q.vh)*fx+Math.cos(q.vh)*fz;
      if(hd<-0.6&&(q.vF||0)<0.5&&q.ds!=='reverse'&&q.dp&&ai.dp.ag<=q.dp.ag){ ai.ds='reverse'; ai.dsT=0; ai.dsDur=2.6; ai.revN++; ai.then=null; ai.revSt=null; ai.revWhy='headon'; ai.blockT=0; } }
    if(ai.blockT>P.pat+14&&ai.revN<2&&ai.ds==='drive'){ ai.ds='reverse'; ai.dsT=0; ai.dsDur=2.4; ai.revN++; ai.then=null; ai.revWhy='blocked'; }
    if(ai.blockT>P.pat+32){ RT.turnBack(ai); ai.blockT=0; ai.revN=0; }
    if(ai.acmd>0.4&&v<0.25&&!Lr) ai.stallT=(ai.stallT||0)+dt; else ai.stallT=0;
    if(ai.stallT>1.6){ ai.stallT=0; ai.ds='reverse'; ai.dsT=0; ai.dsDur=1.8; ai.then=null; ai.revSt=lat>0?1:-1; ai.revWhy='stall'; }
    // low-speed manoeuvring: the way on is behind us (after a spin, or a U-turn) -> back up while turning, then go
    if(Math.abs(v)<2.5&&along<-0.34*Math.sqrt(L2)&&ai.dsT>0.5&&ai.ds==='drive'&&!ai.legit&&!(J&&J.stop>=0&&J.stop<3)&&dw<0){ ai.ds='reverse'; ai.dsT=0; ai.dsDur=2.2; ai.then=null; ai.revSt=lat>0?1:-1; ai.revWhy='manoeuvre'; }
  }
  if(ai.ds==='bypass'){ let o=ai.byWall; if(!o) for(const q of VB) if(q.ref===ai.byRef){ o=q; break; } if(!o||ai.dsT>22){ ai.ds='drive'; ai.shiftT=0; ai.blockT=0; }
    else { const ex=o.x-ai.vis.x, ez=o.z-ai.vis.z, al=ex*fx+ez*fz, la=ex*(-fz)+ez*fx; if(al<-(ai.len+o.len)/2-3){ ai.ds='drive'; ai.shiftT=0; ai.blockT=0; ai.revN=0; }
      else if(al>0&&al<(ai.len+o.len)/2+1&&Math.abs(la)<(ai.wid+o.wid)/2-0.2) cmd=Math.min(cmd,-P.B); else cmd=Math.min(cmd,1.2); } }
  if(ai.ds==='shaken'){ cmd=-P.B*1.4; st=ai.steer; if(ai.dsT>ai.dsDur){ ai.ds='drive'; ai.dsT=0; if(ai.dp.ag>0.55&&simTime-ai.honk>3){ ai.honk=simTime; if(Math.hypot(ai.vis.x-FX,ai.vis.z-FZ)<45) sfx.honk(); } } }
  if(ai.ds==='flee'&&ai.dsT>ai.dsDur){ ai.ds='drive'; ai.dsT=0; }
  if(ai.ds==='stopped'){ cmd=-P.Bmax; st=0; }
  if(ai.ds==='reverse'){ ai.gear=-1; const behind=drvBehindClear(ai); cmd=behind&&ai.vF>-2.2?1.6:-P.B; st=ai.revSt!=null?ai.revSt:clamp(lat*0.5,-1,1);
    if(ai.dsT>ai.dsDur||!behind&&ai.dsT>0.6){ ai.gear=1; ai.ds=ai.then||'drive'; ai.then=null; ai.revSt=null; ai.dsT=0; ai.acmd=0; } }
  else ai.gear=1;
  vdStep(ai,cmd,st,dt);
  vbWorld(ai,dt);
  if(!(isFinite(ai.vis.x)&&isFinite(ai.vis.z)&&isFinite(ai.vh)&&isFinite(ai.wx)&&isFinite(ai.wz))) RT.rescue(ai);
  RT.advance(ai,dt);
  ai.v=Math.max(0,ai.vF); ai.cur.set(ai.vis.x,0,ai.vis.z); if(ai.v<0.3) ai.stuck+=dt; else ai.stuck=0;
  // last resort, never seen by the player: a car stuck for 40 s well out of sight turns round and carries on
  if(ai.stuck>40&&!(J&&J.stop>=0)&&Math.hypot(ai.vis.x-FX,ai.vis.z-FZ)>90){ RT.turnBack(ai); RT.rescue(ai); ai.stuck=0; ai.blockT=0; ai.revN=0; VSYS.rescues=(VSYS.rescues||0)+1; }
}
// a wall, kerb-side parked car or post where the path goes (static things the old rail traffic drove through)
const _wallO={kind:'wall',ref:'wall',x:0,z:0,y:0,wid:2.2,len:1.2,wx:0,wz:0,h:0,legit:false,moving:false,ped:false};
function drvWall(ai,dx,dz){ if(ai.vF<-0.3) return null; if(((ai._wf=(ai._wf||0)+1)%3)!==0) return ai._wg;   // three times a second is enough
  const d=Math.hypot(dx,dz)||1, ux=dx/d, uz=dz/d, rx=-uz, rz=ux, yy=(ai.y||0)+0.6, half=ai.wid/2-0.15; let g=null;
  for(const a of [1.2,3.5,7]){ const f=ai.len/2+a; for(const o of [0,-half,half]){ const x=ai.vis.x+ux*f+rx*o, z=ai.vis.z+uz*f+rz*o; if(insideBlocker(x,z,yy)){ g=a; break; } } if(g!=null) break; }
  if(g==null) return ai._wg=null; const W=ai._wgO||(ai._wgO=Object.assign({},_wallO)); W.x=ai.vis.x+ux*(ai.len/2+g+0.6); W.z=ai.vis.z+uz*(ai.len/2+g+0.6); W.h=Math.atan2(rx,rz); W.ref=ai._wgO;
  return ai._wg={gap:g,vl:0,o:W}; }
// can we pass on the other side? returns the sideways shift, or null
function drvBypass(ai,Lr,lane){ const o=Lr.o; if(o.moving&&!(o.kind==='ai'&&o.ref.ds==='stopped')) return null;
  const fx=Math.sin(ai.vh), fz=Math.cos(ai.vh), la=(o.x-ai.vis.x)*(-fz)+(o.z-ai.vis.z)*fx, need=(ai.wid+o.wid)/2+0.9;
  for(const side of [-1,1]){ const rel=la+side*need, s=ai.shift+rel, off=lane.off+s; if(Math.abs(off)>lane.half-ai.wid/2-0.15) continue;
    let clear=true; for(const q of VB){ if(q===o||q.ref===ai) continue; const ex=q.x-ai.vis.x, ez=q.z-ai.vis.z, al=ex*fx+ez*fz, ql=ex*(-fz)+ez*fx; if(al<-12) continue;
      const toward=(q.wx*fx+q.wz*fz)<-1, reach=toward?75:35; if(al>reach) continue; if(Math.abs(ql-rel)<(ai.wid+q.wid)/2+0.7){ clear=false; break; } }
    if(clear) return s; }
  return null; }
function drvBehindClear(ai){ const fx=Math.sin(ai.vh), fz=Math.cos(ai.vh); for(const q of VB){ if(q.ref===ai) continue; const ex=q.x-ai.vis.x, ez=q.z-ai.vis.z, al=-(ex*fx+ez*fz); if(al<=0||al>ai.len/2+q.len/2+2) continue; if(Math.abs(ex*(-fz)+ez*fx)<(ai.wid+q.wid)/2+0.2) return false; }
  const bx=ai.vis.x-fx*(ai.len/2+1.2), bz=ai.vis.z-fz*(ai.len/2+1.2); return !insideBlocker(bx,bz,(ai.y||0)+0.6)&&!(IS_EKO&&isWater(bx,bz)&&!bridgeAt(bx,bz,0)); }
// walls, water and the edge of the world (same push-out and bounce as the player's car)
function vbWorld(ai,dt){ const fx=Math.sin(ai.vh), fz=Math.cos(ai.vh), r=ai.wid*0.5, yy=ai.y||0; let hit=0;
  for(const off of ai.circ){ const cx=ai.vis.x+fx*off, cz=ai.vis.z+fz*off; const list=near(cx,cz,r+0.5);
    for(let i=0;i<list.length;i++){ const b=list[i]; if(yy>b.h-0.25) continue; const hh=pushOut(ai.vis.x+fx*off,ai.vis.z+fz*off,r,b); if(hh){ ai.vis.x+=hh.x; ai.vis.z+=hh.z; const vn=ai.wx*hh.nx+ai.wz*hh.nz; if(vn<0){ ai.wx-=hh.nx*vn*1.3; ai.wz-=hh.nz*vn*1.3; hit=Math.max(hit,-vn); } } } }
  if(IS_EKO){ if(isWater(ai.vis.x,ai.vis.z)&&!bridgeAt(ai.vis.x,ai.vis.z,0.5)&&groundH(ai.vis.x,ai.vis.z)<0.2){ ai.vis.x-=ai.wx*dt*1.05; ai.vis.z-=ai.wz*dt*1.05; hit=Math.max(hit,Math.hypot(ai.wx,ai.wz)); ai.wx*=-0.2; ai.wz*=-0.2; } }
  else { const lim=L-1.2; if(Math.abs(ai.vis.x)>lim||ai.vis.z<-lim||ai.vis.z>SHORE-1.2){ ai.vis.x=clamp(ai.vis.x,-lim,lim); ai.vis.z=clamp(ai.vis.z,-lim,SHORE-1.2); ai.wx*=-0.3; ai.wz*=-0.3; } }
  if(hit>2.2) vbOnHit(null,ai,hit,null,hit); }

// ---------- collisions between bodies: impulses shared by mass, a spin from off-centre hits ----------
function vbSolve(){ const n=VB.length; let pairs=0;
  for(let i=0;i<n;i++){ const A=VB[i]; for(let j=i+1;j<n;j++){ const B=VB[j]; if(A.im===0&&B.im===0) continue; if(A.ped&&B.ped) continue; if(A.ghost||B.ghost) continue;
      const ddx=A.x-B.x, ddz=A.z-B.z; if(ddx>15||ddx<-15||ddz>15||ddz<-15||Math.abs(A.y-B.y)>1.6) continue; pairs++;
      const sa=Math.sin(A.h), ca=Math.cos(A.h), sb=Math.sin(B.h), cb=Math.cos(B.h), ra=A.ped?0.4:A.wid*0.56, rb=B.ped?0.4:B.wid*0.56, rr=ra+rb;
      let best=0, nx=0, nz=0, pax=0, paz=0;
      for(const oa of A.circ) for(const ob of B.circ){ const ax=A.x+sa*oa, az=A.z+ca*oa, bx=B.x+sb*ob, bz=B.z+cb*ob, dx=ax-bx, dz=az-bz, d=Math.hypot(dx,dz);
        if(d<rr&&rr-d>best){ best=rr-d; if(d>1e-4){ nx=dx/d; nz=dz/d; } else { nx=1; nz=0; } pax=ax-nx*ra; paz=az-nz*ra; } }
      if(best<=0) continue;
      const imS=A.im+B.im, ka=A.im/imS, kb=B.im/imS; A.x+=nx*best*ka; A.z+=nz*best*ka; B.x-=nx*best*kb; B.z-=nz*best*kb;
      const vrel=(A.wx-B.wx)*nx+(A.wz-B.wz)*nz; if(vrel>=0) { A.dirty=B.dirty=true; continue; }
      const jn=-(1+0.25)*vrel/imS; A.wx+=nx*jn*A.im; A.wz+=nz*jn*A.im; B.wx-=nx*jn*B.im; B.wz-=nz*jn*B.im;
      const tx=-nz, tz=nx, vt=(A.wx-B.wx)*tx+(A.wz-B.wz)*tz, jt=clamp(-vt/imS*0.35,-0.6*jn,0.6*jn); A.wx+=tx*jt*A.im; A.wz+=tz*jt*A.im; B.wx-=tx*jt*B.im; B.wz-=tz*jt*B.im;
      // spin: torque about each body's centre (heading grows clockwise seen from above, hence the minus)
      const Jx=nx*jn+tx*jt, Jz=nz*jn+tz*jt;
      if(!A.ped&&A.im){ const rx=pax-A.x, rz=paz-A.z, I=(A.len*A.len+A.wid*A.wid)/12/A.im; A.spin=(A.spin||0)-clamp((rx*Jz-rz*Jx)/I*0.6,-2.5,2.5); }
      if(!B.ped&&B.im){ const rx=pax-B.x, rz=paz-B.z, I=(B.len*B.len+B.wid*B.wid)/12/B.im; B.spin=(B.spin||0)-clamp((rx*(-Jz)-rz*(-Jx))/I*0.6,-2.5,2.5); }
      A.dirty=B.dirty=true; const sev=-vrel; vbOnHit(A,A.ref,jn*A.im,B,sev); vbOnHit(B,B.ref,jn*B.im,A,sev); } }
  VSYS.pairs=pairs; }
// write the solved positions and velocities back to the things they belong to
function vbPost(){ for(const o of VB){ if(!o.dirty) continue; o.dirty=false; const r=o.ref;
    if(o.kind==='ai'){ if(!o.im) continue; r.vis.x=o.x; r.vis.z=o.z; r.wx=o.wx; r.wz=o.wz; if(o.spin){ r.wy=(r.wy||0)+o.spin; o.spin=0; } r.cur.set(r.vis.x,0,r.vis.z); }
    else if(o.kind==='player'){ pos.x=o.x; pos.z=o.z; vel.x=o.wx; vel.z=o.wz; if(o.spin){ heading+=clamp(o.spin*0.12,-0.25,0.25); o.spin=0; } player.g.position.x=pos.x; player.g.position.z=pos.z; }
    else if(o.kind==='avatar'){ if(!insideWall(o.x,o.z,(av.y||0)+0.5)){ av.x=o.x; av.z=o.z; } }
    else if(o.kind==='parked'){ if(!insideBlocker(o.x,o.z,0.5)) r.position.set(o.x,r.position.y,o.z); r.userData.wx=o.wx; r.userData.wz=o.wz; if(o.spin){ r.rotation.y+=clamp(o.spin*0.3,-0.4,0.4); o.spin=0; } }
    else if(o.post) o.post(o); } }
// pushed parked cars roll to a stop
function vbParked(dt){ if(typeof ABANDONED==='undefined') return; for(const m of ABANDONED){ const u=m.userData; if(!u.wx&&!u.wz) continue; const nx=m.position.x+u.wx*dt, nz=m.position.z+u.wz*dt; if(!insideBlocker(nx,nz,0.5)) m.position.set(nx,m.position.y,nz); const k=Math.exp(-2.5*dt); u.wx*=k; u.wz*=k; if(Math.hypot(u.wx,u.wz)<0.05){ u.wx=0; u.wz=0; } } }
// who reacts to a hit: drivers get shaken; the player feels it (and is to blame if they hit traffic hard)
function vbOnHit(o,ref,dv,other,sev){ VSYS.hits++;
  if(ref==='player'){ if(sev>5){ impact(sev); } if(sev>7&&other&&(other.kind==='ai'||other.kind==='bus'||other.kind==='cop'||other.kind==='parkdanfo')) vsPlayerCrash(sev,other); }
  else if(ref==='avatar'){ if(sev>3.5&&other&&!other.ped){ hurtPlayer(clamp((sev-3)*7,5,70),1); if(av.p&&av.p.ges<=0.1) av.p.gesture('HitRecieve',0.5); } }
  else if(ref&&ref.hd&&(o?o.kind==='ai':true)){ const ai=ref; if(dv>2.2&&ai.ds!=='flee'&&ai.ds!=='stopped'){ ai.ds='shaken'; ai.dsT=0; ai.dsDur=Math.min(5,0.8+dv*0.3); ai.shiftT=0; ai.gear=1; } if(dv>1.5) ai.distract=1.5; if(other&&(other.ref==='player'||other.ref==='avatar')) ai.hitByPlayer=simTime; }
  for(const f of VB_HIT_HOOKS) f(o,ref,dv,other,sev); }
// later stages route this through witnesses; until then it behaves as before
let vsPlayerCrash=function(sev,other){ addHeat(1,'You crashed into traffic'); };

// the player's own collide: walls only (cars are handled above, with mass, after everyone has moved)
const _collideOld=collide;
collide=function(d){ if(!VSYS.on) return _collideOld(d);
  let hit=0; const r=d.wid*0.56;
  for(const off of [d.len*0.28,-d.len*0.28]){ const list=near(pos.x+_f.x*off,pos.z+_f.z*off,r+0.5);
    for(let i=0;i<list.length;i++){ const b=list[i]; if(y>b.h-0.25) continue; const h=pushOut(pos.x+_f.x*off,pos.z+_f.z*off,r,b);
      if(h){ pos.x+=h.x; pos.z+=h.z; const vn=vel.x*h.nx+vel.z*h.nz; if(vn<0){ vel.x-=h.nx*vn*1.3; vel.z-=h.nz*vn*1.3; hit=Math.max(hit,-vn);} } } }
  if(hit>5) impact(hit); };
function vsysAll(dt){ vbBuild(); vbSolve(); vbPost(); vbParked(dt); }

// where two lane lines meet: current lane end point (ax,az) heading (fx,fz); next lane start (bx,bz) heading (gx,gz).
// returns u: metres past the current lane's end, w: metres into the next lane (so a right turn starts before the junction centre)
function laneCorner(ax,az,fx,fz,bx,bz,gx,gz,out){ const cr=fx*gz-fz*gx; out.u=0; out.w=0; if(Math.abs(cr)<0.25) return out;
  const dx=bx-ax, dz=bz-az; out.u=clamp((dx*gz-dz*gx)/cr,-12,12); out.w=clamp((dx*fz-dz*fx)/cr,-12,12); return out; }
const _lc={u:0,w:0}, _la={x:0,z:0}, _lb={x:0,z:0};
// ================= Port Lumen route adapter: the block grid with traffic lights =================
function plPos(a,b,dx,dz,t,lane,out){ out.x=LINES[a]+dx*t-dz*lane; out.z=LINES[b]+dz*t+dx*lane; return out; }
function plChooseNext(ai){ const na=ai.a+ai.dx, nb=ai.b+ai.dz; let opts=validDirs(na,nb).filter(([x,z])=>!(x===-ai.dx&&z===-ai.dz)); if(!opts.length) opts=[[-ai.dx,-ai.dz]];
  const straight=opts.find(([x,z])=>x===ai.dx&&z===ai.dz), ch=(straight&&rng()<0.55)?straight:pick(opts); ai.ndx=ch[0]; ai.ndz=ch[1];
  plPos(ai.a,ai.b,ai.dx,ai.dz,P,ai.lane,_la); plPos(na,nb,ai.ndx,ai.ndz,0,ai.lane,_lb); laneCorner(_la.x,_la.z,ai.dx,ai.dz,_lb.x,_lb.z,ai.ndx,ai.ndz,_lc); ai.nuc=_lc.u; ai.nwc=_lc.w; }
const RT_PL={
  limit:ai=>ai.vmax,
  lane:ai=>({off:ai.lane,half:ROAD/2}),
  ahead(ai,d,out){ if(ai.ndx==null) plChooseNext(ai); const t=ai.t+d, tc=P+ai.nuc; if(t<=tc) return plPos(ai.a,ai.b,ai.dx,ai.dz,t,ai.lane+ai.shift,out);
    return plPos(ai.a+ai.dx,ai.b+ai.dz,ai.ndx,ai.ndz,Math.min(ai.nwc+t-tc,P),ai.lane+(ai.ndx===-ai.dx&&ai.ndz===-ai.dz?0:ai.shift),out); },
  junction(ai,dt){ if(ai.ndx==null) plChooseNext(ai); const dNode=P-ai.t, P2=ai.dp; let ang=0,R=8;
    if(ai.ndx!==ai.dx||ai.ndz!==ai.dz){ if(ai.ndx===-ai.dx&&ai.ndz===-ai.dz){ ang=Math.PI; R=4; } else { ang=HP; R=clamp(1.4*Math.max(Math.abs(ai.nuc),Math.abs(ai.nwc))+2.5,3.5,14); } }
    let stop=-1; const stopD=ROAD/2+2.6+ai.len/2, st=lightState(ai.dx?'x':'z');
    if(st!=='g'&&dNode>stopD-1.5){ const gap=dNode-stopD; if(!(st==='y'&&(gap<3||P2.ag>0.65&&gap<9))) stop=Math.max(0,gap); }
    if(stop<0&&dNode>stopD-1&&dNode<stopD+3){ if(P2.hes&&ai.hesN!==ai.a*100+ai.b){ ai.hesN=ai.a*100+ai.b; ai.hesT=R1(0.3,1.4); } }
    if(ai.hesT>0){ ai.hesT-=dt; stop=Math.max(0,dNode-stopD); }
    // turning left across the oncoming lane: wait for a gap in the traffic coming the other way
    if(stop<0&&ai.ndx!=null&&ai.dx*ai.ndz-ai.dz*ai.ndx<0&&dNode>stopD-3&&dNode<stopD+25&&plOncoming(ai)) stop=Math.max(0,dNode-stopD+1.5);
    return {d:dNode+ai.nuc,stop,ang,R}; },
  advance(ai,dt){ const fx=ai.dx, fz=ai.dz, tp=(ai.vis.x-LINES[ai.a])*fx+(ai.vis.z-LINES[ai.b])*fz; ai.t=clamp(ai.t+Math.max(0,ai.vF)*dt,tp-1.5,tp+3);
    if(ai.ndx==null) plChooseNext(ai);
    if(ai.t>=P+ai.nuc){ const rem=ai.t-(P+ai.nuc); ai.a+=ai.dx; ai.b+=ai.dz; ai.t=ai.nwc+rem; ai.dx=ai.ndx; ai.dz=ai.ndz; ai.ndx=null; plChooseNext(ai); }
    if(ai.t<-P*0.5) ai.t=-P*0.5; },
  turnBack(ai){ ai.a+=ai.dx; ai.b+=ai.dz; ai.t=P-ai.t; ai.dx=-ai.dx; ai.dz=-ai.dz; ai.ndx=null; plChooseNext(ai); },
  rescue(ai){ plPos(ai.a,ai.b,ai.dx,ai.dz,ai.t,ai.lane,ai.vis); ai.vh=Math.atan2(ai.dx,ai.dz); ai.wx=ai.wz=ai.vF=ai.vR=ai.wy=0; ai.ds='drive'; ai.shift=ai.shiftT=0; }
};
if(!IS_EKO){ const _updateAIOld=updateAI;
  updateAI=function(dt){ if(!VSYS.on) return _updateAIOld(dt); const t0=performance.now(); lightT+=dt; updateLights();
    sysGuard(VSYS,()=>{ vbBuild();
      for(const ai of AIS){ if(ai.frozen) continue; drvStep(ai,dt,RT_PL); const m=ai.mesh; m.rotation.order='YXZ'; m.position.set(ai.vis.x,0,ai.vis.z); m.rotation.set(ai.lean,ai.vh,ai.roll); }
      vsysAll(dt); });
    const ms=performance.now()-t0; VSYS.ms=VSYS.ms*0.95+ms*0.05; VSYS.msMax=Math.max(VSYS.msMax,ms); }; }

if(!IS_EKO&&typeof updateBuses==='function'){ const _ub=updateBuses; updateBuses=function(dt){ if(!VSYS.on) return _ub(dt);
  // bus drivers brake for whatever is in front of them (a queue at a red light, a stalled car) instead of shoving it
  // (the bus looks along its own route, which bends round corners, not just straight ahead)
  for(const b of BUSES){ b._vc=null; if(b.dwell>0) continue; let free=1e9; const reach=Math.min(40,b.len/2+4+(b.v||0)**2/5.6+4);
    for(let k=0;k<=reach;k+=2.5){ const p=busAt(b.s+k), px=p.x, pz=p.z; for(const o of VB){ if(o.ref===b) continue; const ex=o.x-px, ez=o.z-pz, r=(b.wid+Math.min(o.wid,o.len))/2+0.5;
        if(ex*ex+ez*ez<(r+o.len*0.35)*(r+o.len*0.35)){ const d=k-b.len/2-Math.min(o.wid,o.len)/2-1.6; if(d<free) free=d; } } if(free<1e9) break; }
    if(free<45){ const vc=Math.sqrt(Math.max(0,2*2.8*Math.max(0,free))); if(vc<b.v+0.5) b._vc=Math.max(0,Math.min(vc,b.v-0*dt)); } }
  const keep=BUSES.map(b=>b._vc!=null?[b.s,Math.max(b._vc,(b.v||0)-6*dt)]:null); _ub(dt);
  BUSES.forEach((b,i)=>{ const k=keep[i]; if(k){ b.v=Math.max(0,Math.min(b.v,k[1])); b.s=k[0]+b.v*dt; b._hold=b.v<0.5; } else b._hold=false; }); }; }
function plOncoming(ai){ const na=ai.a+ai.dx, nb=ai.b+ai.dz, gap=1.8+ai.dp.T*1.1;
  for(const o of AIS){ if(o===ai||o.dx!==-ai.dx||o.dz!==-ai.dz||o.far||o.frozen) continue;
    if(o.a+o.dx===na&&o.b+o.dz===nb){ const d=P-o.t; if(d>-ROAD/2&&d<50&&(d<ROAD/2+1||d/Math.max(0.5,o.vF||0)<gap+1.5)&&(o.vF||0)>0.8) return true; }
    else if(o.a===na&&o.b===nb&&o.t<ROAD/2&&(o.vF||0)>0.8) return true; }
  return false; }
// ================= Eko City route adapter: the road graph with junction holds, stops and rides =================
if(IS_EKO){
  // decide the lane on the next road as soon as the next road is chosen, so drivers can steer into it early
  const _cn=trChooseNext; trChooseNext=function(ai){ _cn(ai); const nx=ai.next; if(nx&&nx.off==null){ const t={kind:ai.kind,e:nx.e,dir:nx.dir}; trLane(t); nx.off=t.off; nx.li=t.li; }
    if(nx&&nx.uc==null){ nx.uc=0; nx.wc=0; if(!nx.uturn){ const E=RG.E[ai.e], F=RG.E[nx.e]; rgPt(E,ai.dir,E.len,ai.off,_la); rgPt(F,nx.dir,0,nx.off,_lb);
        laneCorner(_la.x,_la.z,E.ux*ai.dir,E.uz*ai.dir,_lb.x,_lb.z,F.ux*nx.dir,F.uz*nx.dir,_lc); nx.uc=clamp(_lc.u,-E.len*0.4,10); nx.wc=clamp(_lc.w,-10,F.len*0.4); } } };
  const _tp2=trPlace; trPlace=function(ai,E,dir,s){ _tp2(ai,E,dir,s); ai.hd=null; ai.far=false; vbInit(ai); };
  trBridgeCrash=function(){};
  const kerb=ai=>ai.stopAt>=0&&!ai.route?Math.min(1.6,RG.E[ai.e].w/2-ai.off-1.2):0;
  var RT_EKO={
    limit(ai){ const E=RG.E[ai.e]; let v=Math.min(ai.vmax,RG_SPEED[E.cls]*(ai.kind[0]==='o'?1.15:1)); if(ai.next&&ai.next.uturn&&E.len-ai.s<8) v=Math.min(v,3); return v; },
    lane:ai=>({off:ai.off,half:RG.E[ai.e].w/2}),
    ahead(ai,d,out){ const E=RG.E[ai.e], s=ai.s+d, nx=ai.next, uc=nx&&!nx.uturn?nx.uc||0:0; if(s<=E.len+uc||!nx) return rgPt(E,ai.dir,Math.min(s,E.len),ai.off+ai.shift+kerb(ai),out);
      const over=s-E.len-uc; if(nx.uturn) return rgPt(E,-ai.dir,Math.min(over,E.len),nx.off!=null?nx.off:ai.off,out);
      const F=RG.E[nx.e]; return rgPt(F,nx.dir,clamp((nx.wc||0)+over,0,F.len),(nx.off!=null?nx.off:F.lanes[0])+ai.shift*0.5,out); },
    junction(ai,dt){ const E=RG.E[ai.e], node=ai.dir>0?E.b:E.a, N=RG.N[node], dNode=E.len-ai.s; let stop=-1, ang=0, R=8;
      if(!ai.next) stop=Math.max(0,dNode-1);
      else if(ai.next.uturn){ ang=Math.PI; R=4; }
      else { const F=RG.E[ai.next.e], dot=clamp(F.ux*ai.next.dir*E.ux*ai.dir+F.uz*ai.next.dir*E.uz*ai.dir,-1,1); ang=Math.acos(dot);
        R=clamp(1.4*Math.max(Math.abs(ai.next.uc||0),Math.abs(ai.next.wc||0))+2.5,3.5,14); }
      if(N.e.length>2&&ai.held!==node){ const stopD=N.R+ai.len/2+1.2;
        if(dNode<stopD+12){ if(!trTryLock(ai,node)){ ai.wait+=dt; if(ai.wait>7){ trRelease(ai); N.hold.set(ai,'turn'); ai.held=node; } else stop=Math.max(0,dNode-stopD); }
          else { ai.wait=0; if(ai.dp.hes&&ai.hesN!==node){ ai.hesN=node; ai.hesT=R1(0.3,1.4); } } } }
      if(ai.hesT>0){ ai.hesT-=dt; stop=Math.max(0,dNode-N.R-ai.len/2-1.2); }
      return {d:dNode+(ai.next&&!ai.next.uturn?ai.next.uc||0:0),stop,ang,R}; },
    dwell(ai,dt){ if(ai.dwell>0){ ai.dwell-=dt; if(ai.dwell<=0){ ai.stopAt=-1; if(ai.onDwellEnd) ai.onDwellEnd(ai); return -1; } return 0; }
      if(ai.stopAt>=0){ const g=ai.stopAt-ai.s; if(g<=0.6&&ai.v<0.6){ ai.dwell=ai.dwellFor||R1(4,8); ai.dwellFor=0; if(ai.onDwellStart) ai.onDwellStart(ai); return 0; } return Math.max(0,g); }
      return -1; },
    advance(ai,dt){ let E=RG.E[ai.e]; const A=RG.N[ai.dir>0?E.a:E.b], ux=E.ux*ai.dir, uz=E.uz*ai.dir, sp=(ai.vis.x-A.x)*ux+(ai.vis.z-A.z)*uz;
      ai.s=clamp(ai.s+Math.max(0,ai.vF)*dt,sp-1.5,sp+3); if(ai.s<0) ai.s=0;
      const node=ai.dir>0?E.b:E.a; if(ai.held>=0&&ai.held!==node&&ai.s>ai.relS) trRelease(ai);
      for(let g=0;g<3;g++){ const old=RG.E[ai.e], nx=ai.next, ut=nx&&nx.uturn, uc=nx&&!ut?nx.uc||0:0; if(!(ai.s>=old.len+uc||(ut&&ai.s>=old.len-4))) break;
        const over=Math.max(0,ai.s-old.len-uc)+(nx&&!ut?Math.max(0,nx.wc||0):0), nd=ai.dir>0?old.b:old.a;
        if(!nx){ ai.s=old.len; if(ai.onRouteEnd&&!ai._ended){ ai._ended=true; ai.onRouteEnd(ai); } break; }
        if(ai.route) ai.route.k++;
        const keep=ai.held; ai.e=nx.e; ai.dir=nx.dir; ai.s=ut?Math.max(0,old.len-ai.s):over; if(nx.off!=null){ ai.off=nx.off; ai.li=nx.li; } else trLane(ai); ai.held=keep; ai.relS=RG.N[nd].R+ai.len/2+1; ai.stopAt=-1; ai._ended=false;
        if(ai.kind==='danfo'&&!ai.route&&RG.E[ai.e].len>45&&Math.random()<0.3) ai.stopAt=R1(14,RG.E[ai.e].len-20);
        trChooseNext(ai); if(ut) break; } },
    turnBack(ai){ trRelease(ai); const E=RG.E[ai.e]; ai.dir=-ai.dir; ai.s=Math.max(0,E.len-ai.s); trLane(ai); ai.next=null; ai.stopAt=-1; trChooseNext(ai); },
    rescue(ai){ const E=RG.E[ai.e]; rgPt(E,ai.dir,clamp(ai.s,0,E.len),ai.off,ai.vis); ai.vh=Math.atan2(E.ux*ai.dir,E.uz*ai.dir); ai.wx=ai.wz=ai.vF=ai.vR=ai.wy=0; ai.ds='drive'; ai.shift=ai.shiftT=0; }
  };
  // traffic near the player drives with the shared model; far away (out of reach of anything that could notice) it stays on the cheap rail
  const _trUpdOld=trUpdateInner;
  trUpdateInner=function(dt){ if(!VSYS.on) return _trUpdOld(dt);
    let ok=true; sysGuard(VSYS,()=>{ trUpdateShared(dt); },()=>{ ok=false; });
    if(!ok){ for(const ai of AIS){ ai.far=true; } _trUpdOld(dt); } };
  const trFarStep=(ai,dt,oth)=>{ trStep(ai,dt,oth); if(ai.hd){ ai.wx=Math.sin(ai.vh)*ai.v; ai.wz=Math.cos(ai.vh)*ai.v; ai.vF=ai.v; ai.vR=0; ai.wy=0; ai.ds='drive'; ai.shift=ai.shiftT=0; ai.gear=1; } };
  function trUpdateShared(dt){
    TRF.t+=dt;
    for(let i=TRF.list.length-1;i>=0;i--){ const ai=TRF.list[i]; if(AIS.indexOf(ai)<0){ trRelease(ai); TRF.list.splice(i,1); } }
    const want=Math.round(TRF.pool*trDensity());
    if(TRF.list.length<want&&Math.random()<0.3){ const v=trSpawn(null,50,190); if(v){ TRF.list.push(v); AIS.push(v); } }
    TR_OTH.length=0; for(const o of AIS) TR_OTH.push({x:o.cur.x,z:o.cur.z,y:o.y||0,wid:o.wid,len:o.len,ai:o});
    if(!onFoot&&!RIDE) TR_OTH.push({x:pos.x,z:pos.z,y,wid:player.def.wid,len:player.def.len,player:true}); else if(onFoot&&!indoor&&!RIDE) TR_OTH.push({x:av.x,z:av.z,y:av.y,wid:0.9,len:0.9,player:true});
    for(const c of COPS) if(c.active) TR_OTH.push({x:c.x,z:c.z,y:0,wid:2,len:4.4});
    vbBuild();
    const step=ai=>{ if(ai.frozen) return; const d=Math.hypot(ai.vis.x-FX,ai.vis.z-FZ), ride=RIDE&&RIDE.bus===ai; ai.far=!ride&&d>(ai.far?150:170);
      if(ai.far) trFarStep(ai,dt,TR_OTH); else drvStep(ai,dt,RT_EKO);
      const sx=Math.sin(ai.vh)*2, sz=Math.cos(ai.vh)*2, hf=groundH(ai.vis.x+sx,ai.vis.z+sz), hb=groundH(ai.vis.x-sx,ai.vis.z-sz); ai.y=(hf+hb)/2; ai.pitch=-Math.atan2(hf-hb,4)+(ai.far?0:ai.lean||0); };
    for(const ai of TRF.list) step(ai); for(const b of TRF.brt) step(b);
    vsysAll(dt);
    let n=0; for(let i=0;i<TRF.list.length&&n<3;i++){ const ai=TRF.list[i]; if(ai.route) continue; const d=Math.hypot(ai.cur.x-FX,ai.cur.z-FZ);
      if(d>280||d>200&&!trInView(ai.cur.x,ai.cur.z)||(ai.stuck>25&&d>60&&!trInView(ai.cur.x,ai.cur.z))||TRF.list.length>want+2&&d>170){ n++; trRelease(ai); if(TRF.list.length>want){ TRF.list.splice(i,1); AIS.splice(AIS.indexOf(ai),1); i--; continue; }
        const v=trSpawn(ai,50,190); if(v&&v!==ai){ TRF.list[i]=v; AIS[AIS.indexOf(ai)]=v; } } }
    trDanfoTalk(dt); trParksUpdate(dt); trRules(dt); trBoats(dt); trDraw(); }
  // body roll in the instanced draw
  const _e2=new T.Euler(), _q2=new T.Quaternion(), _p2=new T.Vector3(), _s2=new T.Vector3(1,1,1), _m2=new T.Matrix4();
  trDraw=function(){ const cnt={}; for(const k in TRF.mesh) cnt[k]=0;
    const all=TRF.list.concat(TRF.brt,TRP.wait);
    for(const ai of all){ if(!ai||ai.hidden) continue; const m=TRF.mesh[ai.kind]; const i=cnt[ai.kind]; if(i>=TRF.cap) continue; cnt[ai.kind]++;
      _e2.set(ai.pitch||0,ai.vh,ai.far?0:ai.roll||0,'YXZ'); _q2.setFromEuler(_e2); _m2.compose(_p2.set(ai.vis.x,ai.y||0,ai.vis.z),_q2,_s2); m.setMatrixAt(i,_m2); m.setColorAt(i,ai.c); }
    trLightsDraw(all);
    for(const k in TRF.mesh){ if(k[0]==='_') continue; const m=TRF.mesh[k]; m.count=cnt[k]; m.visible=cnt[k]>0; m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true; } };
}
