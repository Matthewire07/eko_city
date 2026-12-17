// ================= SHARED SYSTEMS 3: people who notice things, react, call it in and calm down =================
// Used by Port Lumen and Eko City (see docs/EKO_SYSTEMS_AUDIT.md, stage 4).
// One state machine for every pedestrian, driven by events (gunshots, assaults, carjackings, crashes, a car on the pavement,
// horns, alarms, threats) instead of coin flips. Witnesses who saw or heard a crime may report it, after getting to safety;
// the police then know where it happened, not where you are now. Everyone goes back to their routine afterwards.
const PSYS3={name:'people',on:true,err:0,errT:-99};
const PPL={inc:0,incs:new Map(),pending:[],tick:0,alarms:[],pavT:-99,eko:[],parked:[],jackMode:null,direct:false,passT:-99,ekoN:0};
// priority: a state is only interrupted by something at least as urgent (dodging a car beats everything)
const ST_PRI={walking:0,returning:0,observing:1,recovering:1,suspicious:2,reporting:3,seekhelp:3,confronting:4,frightened:4,fleeing:5,dodging:6};
const ST_DUR={observing:[1.8,3.5],suspicious:[3,5],frightened:[0.5,0.9],fleeing:[4,7],confronting:[10,14],reporting:[4,6],seekhelp:[10,14],recovering:[4,7],dodging:[0.7,1],returning:[0.1,0.1],walking:[0,0]};
const SAY_PL={scream:['Aaah!','Run!','Help!','Somebody call the cops!'],shots:['Was that a gun?!','Get down!','Shots! Run!'],dodge:['Whoa!','Watch it!','Are you crazy?!','This is a sidewalk!'],
  look:['What was that?','Did you see that?','Huh?'],call:['Police? I want to report something…','Yes, officer, it just happened…','Send someone, quick!'],horn:['Watch it!','I heard you!','Rude!','Relax!'],
  crash:['Oh no!','Is everyone okay?','Someone call an ambulance!'],thief:['Thief! Stop!','Hey! That’s my car!'],lock:['Not today!','Nope!','Get away from my car!'],calm:['Okay… okay…','My heart…','That was close.'],
  fight:['You want a fight?!','Big mistake!','Come on then!'],sus:['What are you looking at?','Stay back.','Put that away!'],alarm:['Someone’s stealing a car!','Is that an alarm?'],pass:['Hey, easy!','Slow down!','Whoa, driver!']};
const SAY_EKO={scream:['Ye! Help o!','Run!','Jesu!','Help! Police!'],shots:['Na gunshot!','Everybody lie down!','Dem dey shoot!'],dodge:['Ah! You wan kill person?!','Driver, watch am!','Na pavement be this o!','Ye!'],
  look:['Wetin happen?','You see that one?','Ehn?'],call:['Hello, police? Come quick…','Na for this street e happen…','Abeg send una people!'],horn:['I dey hear you!','Wetin you dey horn for?','Calm down!'],
  crash:['Ah! Accident!','Una dey okay?','Call ambulance!'],thief:['Ole! Thief!','Commot for my motor!','My motor!'],lock:['No be today!','Commot for here!','Lock am!'],calm:['Chai… my heart.','E don pass.','God abeg.'],
  fight:['You wan fight?!','Come na!','You no know who I be?'],sus:['Wetin you dey look?','Comot for here.','Put that thing down!'],alarm:['Dem dey thief motor!','Who dey touch that car?'],pass:['Driver, take am easy o!','Ah! You wan kill us?!','Driver, slow down!']};
function pplLine(k){ const L=(IS_EKO?SAY_EKO:SAY_PL)[k]; return L?pick(L):''; }
const pplSpk=p=>({key:p,fn:()=>({x:p.x,y:(p.yb!=null?p.yb:SW)+(p.hop||0)+2.35,z:p.z})});
function pplSay(p,k,pr){ if(pr!=null&&Math.random()>pr) return; if(simTime<(p.sayT||0)) return; p.sayT=simTime+3; if(Math.hypot(p.x-FX,p.z-FZ)<45) say(pplSpk(p),pplLine(k),2.4); }

// what happened, how far it carries, whether it's a crime, how likely a witness is to call it in
const EVP={gunshot:{r:55,hear:true,crime:true,rep:0.75,why:'Gunshots were reported',scare:30},kill:{r:30,crime:true,rep:0.9,why:'A witness reported a killing',scare:30},
  assault:{r:20,crime:true,rep:0.6,why:'A witness reported an assault',scare:9},robbery:{r:16,crime:true,rep:0.7,why:'A mugging was reported',scare:8},
  carjack:{r:25,crime:true,rep:0.75,why:'A carjacking was reported',scare:10},jackfail:{minor:true,r:18,crime:true,rep:0.4,why:'An attempted car theft was reported',scare:4},
  theft:{r:35,hear:true,crime:true,rep:0.5,why:'A car theft was reported',scare:0},crash:{minor:true,r:22,hear:true,crime:false,rep:0.35,why:'Reckless driving was reported',scare:7},
  pavement:{minor:true,r:12,crime:true,rep:0.25,why:'Dangerous driving was reported',scare:9},threat:{r:12,crime:true,rep:0.45,why:'Someone reported a person with a gun',scare:12},
  horn:{r:16,hear:true,crime:false,scare:0},alarm:{r:12,hear:true,crime:false,scare:6},redlight:{r:0,crime:true,rep:0,why:'You ran a red light'}};

function pplInit(p){ if(p.st) return; p.st='walking'; p.stT=0; p.stDur=0; p.mem=[]; p.per={brave:Math.random(),civic:Math.random(),nerv:Math.random()}; p.seeT=Math.random()*0.25; p.thrT=0; }
// police who can see the spot act on it at once
function pplPoliceSee(x,z){ if(typeof COPS==='undefined') return false; const R=typeof polSightRange==='function'?polSightRange():120;
  for(const c of COPS){ if(!c.active||c.dis||!c.vis) continue; const d=Math.hypot(c.vis.x-x,c.vis.z-z); if(d<R&&(d<10||polLOS(c.vis.x,c.vis.z,x,z))) return true; }
  for(const o of OFFICERS){ if(o.dead) continue; const d=Math.hypot(o.x-x,o.z-z); if(d<60&&polLOS(o.x,o.z,x,z)) return true; } return false; }
// heat from a report: the police learn where it happened (not where you are now)
function pplHeat(why,x,z,seen){ if(!indoor&&simTime<heatCool){ PPL.pending.push({t:heatCool+0.05,force:true,seen,x,z,why}); return; }   // the game ignores heat for 3 s after heat: hold the report, don't lose it
  PPL.direct=true; try{ addHeat(1,why); } finally { PPL.direct=false; }
  if(!seen&&typeof polReport==='function'&&typeof POL!=='undefined'&&POL) polReport(x,z,why); }
function pplEvent(type,x,z,o){ if(!PSYS3.on) return null; o=o||{}; const E=EVP[type]; if(!E) return null;
  const inc=o.inc||++PPL.inc; let I=PPL.incs.get(inc); if(!I){ I={type,x,z,t:simTime,reported:false,crime:o.crime!=null?o.crime:E.crime}; PPL.incs.set(inc,I); }
  const ev={type,x,z,t:simTime,inc,crime:I.crime,victim:o.victim||null,byPlayer:o.byPlayer!==false};
  if(ev.crime&&ev.byPlayer&&E.why&&!I.reported&&!indoor&&!(E.minor&&wanted>=2)&&pplPoliceSee(x,z)){ I.reported=true; pplHeat(E.why.replace(/was reported|were reported|reported/,'seen by the police').replace('A witness seen by the police','The police saw'),x,z,true); }
  if(E.r>0) for(const p of PEDS) pplNotice(p,ev,E);
  for(const v of VICTIMS) if(v.st) pplNotice(v,ev,E);
  if(PPL.incs.size>60){ for(const [k,q] of PPL.incs) if(simTime-q.t>90) PPL.incs.delete(k); }
  return ev; }
function pplNotice(p,ev,E){ if(p.dead||p.x==null||p===ev.victim) return; pplInit(p);
  const d=Math.hypot(p.x-ev.x,p.z-ev.z); if(d>E.r) return; if(p.mem.some(m=>m.inc===ev.inc)) return;   // already on it
  const sees=d<4||polLOS(p.x,p.z,ev.x,ev.z); if(!sees&&!E.hear) return;
  p.mem.push({type:ev.type,inc:ev.inc,t:simTime,x:ev.x,z:ev.z}); if(p.mem.length>5) p.mem.shift(); p.ev=ev;
  let st='observing';
  if(ev.type==='alarm') st=d<6&&p.per.nerv>0.6?'frightened':'observing';
  else if(E.scare>0&&d<E.scare*(0.6+p.per.nerv*0.8)) st=p.per.brave>0.85&&ev.type==='assault'&&onFoot&&!weaponOut()?'confronting':'frightened';
  if(!pplSet(p,st)) return;
  p.willReport=ev.crime&&ev.byPlayer&&Math.random()<(E.rep||0)*(0.45+p.per.civic*0.75)*(sees?1:0.6);
  if(st==='frightened') pplSay(p,ev.type==='gunshot'?'shots':'scream',0.6); else if(ev.type==='horn') pplSay(p,'horn',0.35); else if(ev.type==='crash') pplSay(p,'crash',0.5); else if(ev.type==='theft'||ev.type==='alarm') pplSay(p,'alarm',0.3); else pplSay(p,'look',0.3); }
// enter a state (if it is at least as urgent as what they're doing, or what they're doing is done)
function pplSet(p,st,dur,force){ pplInit(p); const cur=p.st, busy=ST_PRI[cur]>0&&p.stT<p.stDur;
  if(!force&&busy&&ST_PRI[st]<ST_PRI[cur]) return false;
  p.st=st; p.stT=0; p.leg=null; const D=ST_DUR[st]||[2,3]; p.stDur=dur!=null?dur:R1(D[0],D[1]);
  if(st!=='walking'&&st!=='returning'){ if(!p.temp) startFree(p); else { p.fx=p.x; p.fz=p.z; } }
  p.flee=st==='fleeing'?p.stDur:0; p.fight=st==='confronting'?p.stDur:0; if(p.talk&&st!=='walking'){ p.talk=false; if(talkingPed===p) closeDialog(); }
  if(st==='reporting'){ p.P.gesture('Interact',1.2); pplSay(p,'call',0.8); } if(st==='confronting') pplSay(p,'fight',0.8); if(st==='recovering') pplSay(p,'calm',0.3);
  return true; }
// what comes after a state runs out
function pplNext(p){ const s=p.st;
  if(s==='frightened') return pplSet(p,'fleeing',null,true);
  if(s==='fleeing'||s==='observing'||s==='confronting'||s==='suspicious'){
    if(p.willReport){ const cop=pplNearCop(p,70); if(cop) return pplSet(p,'seekhelp',null,true); return pplSet(p,'reporting',null,true); }
    return pplSet(p,s==='observing'||s==='suspicious'?'returning':'recovering',null,true); }
  if(s==='reporting'||s==='seekhelp'){ pplReport(p); return pplSet(p,'recovering',null,true); }
  if(s==='dodging') return pplSet(p,'observing',R1(1,2),true);
  return pplSet(p,'returning',null,true); }
function pplNearCop(p,r){ let best=null, bd=r; for(const c of COPS){ if(!c.active||c.dis||!c.vis) continue; const d=Math.hypot(c.vis.x-p.x,c.vis.z-p.z); if(d<bd){ bd=d; best={x:c.vis.x,z:c.vis.z}; } }
  for(const o of OFFICERS){ if(o.dead) continue; const d=Math.hypot(o.x-p.x,o.z-p.z); if(d<bd){ bd=d; best={x:o.x,z:o.z}; } } return best; }
function pplReport(p){ p.willReport=false; const ev=p.ev; if(!ev||p.dead) return; const I=PPL.incs.get(ev.inc), E=EVP[ev.type]; if(!I||!E||!E.why) return;
  const jit=E.hear?8:2, x=ev.x+R1(-jit,jit), z=ev.z+R1(-jit,jit);
  if(I.reported){ if(typeof polReport==='function'&&wanted) polReport(x,z,E.why); return; }   // one report per incident raises the heat; more only refresh where
  I.reported=true; if(E.minor&&wanted>=2){ if(typeof polReport==='function') polReport(x,z,E.why); return; } if(!indoor) pplHeat(E.why,x,z,false); }

// ---------- moving about ----------
function pplFree(p,dt,vx,vz,sp){ const m=Math.hypot(vx,vz)||1; const ox=p.fx, oz=p.fz;
  if(sp>0){ p.fx+=vx/m*sp*dt; p.fz+=vz/m*sp*dt; p.h=angLerp(p.h||0,Math.atan2(vx,vz),1-Math.exp(-10*dt)); } else if(vx||vz) p.h=angLerp(p.h||0,Math.atan2(vx,vz),1-Math.exp(-6*dt));
  for(const b of walkNear(p.fx,p.fz,1)){ const hh=pushOut(p.fx,p.fz,0.35,b); if(hh){ p.fx+=hh.x; p.fz+=hh.z; } }
  if(IS_EKO){ if(isWater(p.fx,p.fz)&&!bridgeAt(p.fx,p.fz,0)){ p.fx=ox; p.fz=oz; p.h+=Math.PI*dt; } } else { p.fx=clamp(p.fx,-L+1,L-1); p.fz=clamp(p.fz,-L+1,SHORE-1); }
  if(!isFinite(p.fx)||!isFinite(p.fz)){ p.fx=ox||0; p.fz=oz||0; }
  p.x=p.fx; p.z=p.fz; return sp; }
// one person, one frame, in whatever state they're in. Returns the speed to animate at.
function pplStep(p,dt){ pplInit(p);
  // the older code (dialogs, insults, robbing) still sets flee/fight; follow it
  if(p.fight>0&&p.st!=='confronting'&&!p.temp){ pplSet(p,'confronting',p.fight,true); }
  else if(p.flee>0&&p.st!=='fleeing'&&p.st!=='frightened'&&p.st!=='reporting'&&p.st!=='seekhelp'){ const robbed=onFoot&&weaponOut()&&Math.hypot(av.x-p.x,av.z-p.z)<4; const fl=p.flee; pplSet(p,'fleeing',fl,true);
    if(robbed&&!p.temp){ const ev=pplEvent('robbery',p.x,p.z,{victim:p}); p.ev=ev; p.willReport=Math.random()<0.75; } }
  p.stT+=dt; if(p.st==='fleeing') p.flee=Math.max(0.01,p.stDur-p.stT); if(p.st==='confronting') p.fight=Math.max(0.01,p.stDur-p.stT);
  const ex=p.ev?p.ev.x:FX, ez=p.ev?p.ev.z:FZ, dP=Math.hypot(av.x-p.x,av.z-p.z), armed=onFoot&&weaponOut()&&!indoor;
  let sp=0;
  switch(p.st){
    case 'dodging': sp=pplFree(p,dt,p.dvx,p.dvz,4.6); break;
    case 'observing': sp=pplFree(p,dt,ex-p.x,ez-p.z,0); if(armed&&dP<8) pplSet(p,'frightened',null,true); break;
    case 'suspicious': sp=pplFree(p,dt,p.x-av.x,p.z-av.z,1.1); if(armed&&dP<5) pplSet(p,'frightened',null,true); break;
    case 'frightened': sp=pplFree(p,dt,ex-p.x,ez-p.z,0); break;
    case 'fleeing': { const tx=armed&&dP<25?av.x:ex, tz=armed&&dP<25?av.z:ez; sp=pplFree(p,dt,p.x-tx+Math.sin(p.stT*1.3+(p.per.nerv*9))*2,p.z-tz+Math.cos(p.stT*1.1)*2,5+p.per.nerv*0.8);
      if(armed&&dP<14&&p.stT>p.stDur-0.5) p.stDur+=1.5; break; }
    case 'confronting': { if(!onFoot||HPS.dead||indoor){ pplSet(p,'observing',R1(1.5,2.5),true); break; } const vx=av.x-p.x, vz=av.z-p.z;
      if(dP>1.15) sp=pplFree(p,dt,vx,vz,4.6); else { pplFree(p,dt,vx,vz,0); p.atkT=(p.atkT||0)-dt; if(p.atkT<=0){ p.atkT=1.1; p.P.gesture(Math.random()<0.5?'Punch_Right':'Kick_Right',0.7); PEND.push({t:0.25,fn:()=>{ if(!p.dead&&Math.hypot(av.x-p.x,av.z-p.z)<1.6) hurtPlayer(7,1); }}); } }
      if(armed&&curW!=='bat'&&dP<12&&p.per.brave<0.97) pplSet(p,'frightened',null,true); break; }
    case 'reporting': sp=pplFree(p,dt,p.x-av.x,p.z-av.z,0); if(armed&&dP<8) pplSet(p,'fleeing',null,true); else if(((p.stT*0.7)|0)!==(((p.stT-dt)*0.7)|0)) p.P.gesture('Interact',1.0); break;
    case 'seekhelp': { const c=pplNearCop(p,90); if(!c){ pplSet(p,'reporting',null,true); break; } sp=pplFree(p,dt,c.x-p.x,c.z-p.z,4.2); if(Math.hypot(c.x-p.x,c.z-p.z)<7) p.stT=p.stDur; break; }
    case 'recovering': sp=pplFree(p,dt,p.x-ex,p.z-ez,0.9); if(armed&&dP<6) pplSet(p,'frightened',null,true); break;
  }
  if(p.st!=='walking'&&p.st!=='returning'&&p.stT>=p.stDur) pplNext(p);
  if(p.stT>40&&p.st!=='walking'){ pplSet(p,'returning',null,true); }   // never stuck in a reaction
  return sp; }

// ---------- noticing cars, guns and people around them (a few times a second, near the player only) ----------
function pplSense(p,dt){ if((p.seeT-=dt)>0) return; p.seeT=0.22; if(p.dead||p.x==null||indoor) return; const dF=Math.hypot(p.x-FX,p.z-FZ); if(dF>70) return;
  // a vehicle about to run them over: step out of the way
  if(ST_PRI[p.st]<6) for(const o of VB){ if(!o.moving||o.ped) continue; const ex=p.x-o.x, ez=p.z-o.z; if(ex>16||ex<-16||ez>16||ez<-16) continue; const v2=o.wx*o.wx+o.wz*o.wz; if(v2<9) continue;
    const t=(ex*o.wx+ez*o.wz)/v2; if(t<0||t>1.4) continue; const mx=ex-o.wx*t, mz=ez-o.wz*t, miss=Math.hypot(mx,mz); if(miss>o.wid/2+0.9) continue;
    const vs=Math.sqrt(v2), sx=-o.wz/vs, sz=o.wx/vs; let side=mx*sx+mz*sz>=0?1:-1;
    const blocked=sd=>insideWall(p.x+sx*sd*2.2,p.z+sz*sd*2.2,1)||insideBlocker(p.x+sx*sd*2.2,p.z+sz*sd*2.2,0.8)||IS_EKO&&isWater(p.x+sx*sd*2.2,p.z+sz*sd*2.2);
    if(blocked(side)&&!blocked(-side)) side=-side; p.dvx=sx*side; p.dvz=sz*side;
    if(pplSet(p,'dodging',null,true)){ pplSay(p,'dodge',0.7); PPL.dodges=(PPL.dodges||0)+1; if(o.kind==='player'&&simTime-PPL.pavT>4){ PPL.pavT=simTime; const ev=pplEvent('pavement',p.x,p.z,{victim:p}); if(ev){ p.ev=ev; p.mem.push({type:'pavement',inc:ev.inc,t:simTime,x:p.x,z:p.z}); p.willReport=Math.random()<0.3; } } } break; }
  // a gun pointed at them
  if(onFoot&&weaponOut()&&p.st!=='fleeing'&&p.st!=='frightened'){ const ex=p.x-av.x, ez=p.z-av.z, d=Math.hypot(ex,ez);
    if(d<10&&(ex*Math.sin(av.h)+ez*Math.cos(av.h))/(d||1)>0.9){ p.thrT+=0.22; if(p.thrT>0.5){ p.thrT=0; const ev=pplEvent('threat',p.x,p.z,{victim:p}); p.ev=ev; p.mem.push({type:'threat',inc:ev?ev.inc:0,t:simTime,x:p.x,z:p.z}); if(pplSet(p,'frightened',null,true)) pplSay(p,'scream',0.7); p.willReport=Math.random()<0.6; } }
    else { p.thrT=0; if(d<6&&p.st==='walking'&&p.per.nerv>0.4){ if(pplSet(p,'suspicious')) pplSay(p,'sus',0.5); } } }
  else if(p.st==='walking'&&onFoot&&dF<3.5&&p.mem.some(m=>simTime-m.t<25&&(m.type==='threat'||m.type==='assault'||m.type==='robbery'))){ if(pplSet(p,'suspicious')) pplSay(p,'sus',0.6); } }   // remembers you

// ---------- Port Lumen: back to the block they walk round; Eko: back to a pavement ----------
function pplBack(p){ if(p.eko){ ekoPedBack(p); } else backToPath(p); p.st='walking'; p.stT=0; p.flee=0; p.fight=0; }
function pplRoutinePL(p,dt,raining,honkNow,rel){
  if(rel&&!indoor){ const d=Math.hypot((p.x??p.cx)-FX,(p.z??p.cz)-FZ); if(d>150&&!p.talk){ const a=R1(0,TAU); placePed(p,FX+Math.sin(a)*95,FZ+Math.cos(a)*95); p.x=null; } }
  const h2=p.half*2, per=8*p.half, nervous=p.mem&&p.mem.some(m=>simTime-m.t<30), v=p.v*(p.mad>0?2.4:nervous?1.35:1);
  if(!p.talk) p.s=((p.s+p.dir*v*dt)%per+per)%per;
  const e=Math.floor(p.s/h2), u=p.s-e*h2-p.half; let x,z,h;
  if(e===0){x=p.cx+u;z=p.cz-p.half;h=HP;} else if(e===1){x=p.cx+p.half;z=p.cz+u;h=0;} else if(e===2){x=p.cx-u;z=p.cz+p.half;h=-HP;} else {x=p.cx-p.half;z=p.cz-u;h=Math.PI;}
  if(p.dir<0) h+=Math.PI; if(p.talk&&onFoot) h=Math.atan2(av.x-x,av.z-z);
  const snap=p.x==null; p.x=x; p.z=z; p.h=snap?h:angLerp(p.h,h,1-Math.exp(-8*dt)); return p.talk?0:v; }

// ---------- Eko City pedestrians: walking the pavements of streets near the player ----------
const EKO_WALK=E=>E&&E.ok!==undefined&&!E.br&&E.cls!=='exp'&&E.cls!=='bridge'&&E.len>14&&ekoSb(E)-ekoSa(E)>4;
function ekoPedOff(E,side){ return side*(E.w/2+1.15); }
// how far from a junction centre the pavement stops (the kerb line of the widest road there, plus a step)
const EKO_CW=new Map(); function ekoCw(node){ let c=EKO_CW.get(node); if(c==null){ c=2; for(const i of RG.N[node].e){ const F=RG.E[i]; if(F) c=Math.max(c,F.w/2+1.9); } EKO_CW.set(node,c); } return c; }
function ekoSa(E){ return ekoCw(E.a); } function ekoSb(E){ return E.len-ekoCw(E.b); }
function ekoPedFree(x,z){ return !insideWall(x,z,1)&&!insideBlocker(x,z,0.8)&&!(isWater(x,z)&&!bridgeAt(x,z,0)); }
function ekoPedPlace(p,rMin,rMax){ for(let k=0;k<30;k++){ const a=R1(0,TAU), d=R1(rMin,rMax), x=FX+Math.sin(a)*d, z=FZ+Math.cos(a)*d, r=rgAt(x,z); if(!r||!EKO_WALK(r.E)) continue;
    const E=r.E, side=r.lat>=0?1:-1, s=clamp(r.s,ekoSa(E)+0.5,ekoSb(E)-0.5); rgPt(E,1,s,ekoPedOff(E,side),_tp); if(!ekoPedFree(_tp.x,_tp.z)) continue;
    if(d<70&&typeof polInView==='function'&&polInView(_tp.x,_tp.z)&&d<rMax) continue;
    p.rt={e:E.i,s,side,dir:Math.random()<0.5?1:-1}; p.leg=null; p.x=_tp.x; p.z=_tp.z; p.fx=p.x; p.fz=p.z; p.free=false; p.blkN=0; return true; } return false; }
function ekoPedBack(p){ p.free=false; const r=rgAt(p.x,p.z); if(r&&EKO_WALK(r.E)){ const side=r.lat>=0?1:-1; const s1=clamp(r.s,ekoSa(r.E)+0.5,ekoSb(r.E)-0.5); rgPt(r.E,1,s1,ekoPedOff(r.E,side),_tp); if(ekoPedFree(_tp.x,_tp.z)){ p.rt={e:r.E.i,s:s1,side,dir:p.rt?p.rt.dir:1}; return; } }
  if(!ekoPedPlace(p,15,60)) ekoPedPlace(p,60,120); }
// a crossing: from the kerb where they are to the point they want on the far side (or round the corner)
function ekoOnRoad(x0,z0,x1,z1){ for(let k=1;k<=5;k++){ const t=k/6; if(rgAt(x0+(x1-x0)*t,z0+(z1-z0)*t)) return true; } return false; }
// is the crossing clear? no moving vehicle reaches the line while they'd be on it (plus a margin), and nothing is parked across it
function ekoGap(x0,z0,x1,z1,T){ if(typeof VB==='undefined'||!VSYS.on) return true; const sx=x1-x0, sz=z1-z0, L2=sx*sx+sz*sz||1, mx=(x0+x1)/2, mz=(z0+z1)/2;
  const dseg=(px,pz)=>{ const t=clamp(((px-x0)*sx+(pz-z0)*sz)/L2,0,1); return Math.hypot(px-x0-sx*t,pz-z0-sz*t); };
  for(const o of VB){ if(o.ped||o.kind==='parked'||o.kind==='parkdanfo') continue; const ex=o.x-mx, ez=o.z-mz; if(ex>90||ex<-90||ez>90||ez<-90) continue;
    const r=o.len/2+1.4, sp=Math.hypot(o.wx||0,o.wz||0);
    if(sp<0.6){ if(dseg(o.x,o.z)<o.len/2+0.4) return false; continue; }
    const d0=dseg(o.x,o.z); if(d0<14&&((mx-o.x)*o.wx+(mz-o.z)*o.wz)>0) return false;   // close and coming this way (may be turning in)
    for(let t=0;t<=T+2;t+=0.4){ if(dseg(o.x+o.wx*t,o.z+o.wz*t)<r) return false; } }
  return true; }
function ekoLeg(p,dt,v){ const L=p.leg, dx=L.x1-p.x, dz=L.z1-p.z, d=Math.hypot(dx,dz), w=Math.max(1.2,v*1.25);
  if(!L.go){ L.wait+=dt; if((L.chk-=dt)<=0){ L.chk=0.25; if(ekoGap(p.x,p.z,L.x1,L.z1,d/w)){ L.go=true; PPL.crossN=(PPL.crossN||0)+1; PPL.waitMax=Math.max(PPL.waitMax||0,L.wait); } }
    if(!L.go&&L.wait>20){ const B=L.back; p.rt={e:B.e,s:B.s,side:B.side,dir:-B.dir}; p.leg=null; PPL.giveUp=(PPL.giveUp||0)+1; return 0; }   // waited long enough: go back the way they came
    if(!L.go){ p.h=angLerp(p.h||0,Math.atan2(dx,dz),1-Math.exp(-6*dt)); return 0; } }
  if(d<0.15||v===0&&L.road===false){ p.leg=null; return 0; }
  const st=Math.min(d,w*dt); p.x+=dx/d*st; p.z+=dz/d*st; p.h=angLerp(p.h||0,Math.atan2(dx,dz),1-Math.exp(-10*dt)); if(d-st<0.15) p.leg=null; return w; }
function pplRoutineEko(p,dt,rel){ const R=p.rt; if(!R){ ekoPedPlace(p,40,110); return 0; }
  if(rel&&!indoor&&Math.hypot(p.x-FX,p.z-FZ)>140&&!p.talk){ p.leg=null; ekoPedPlace(p,60,120); return 0; }   // placed afresh near you (p.rt is new)
  const nervous=p.mem&&p.mem.some(m=>simTime-m.t<30), v=p.talk?0:p.v*(p.mad>0?2.4:nervous?1.35:1);
  if(p.leg) return ekoLeg(p,dt,v||p.v);
  let E=RG.E[R.e]; const back={e:R.e,s:clamp(R.s,0,E.len),side:R.side,dir:R.dir};
  R.s+=R.dir*v*dt;
  if(R.s<ekoSa(E)||R.s>ekoSb(E)){ const node=R.s<ekoSa(E)?E.a:E.b, N=RG.N[node], opts=N.e.filter(i=>i!==E.i&&EKO_WALK(RG.E[i]));
    if(opts.length&&Math.random()<0.85){ const F=RG.E[pick(opts)], fromA=F.a===node; R.e=F.i; R.dir=fromA?1:-1; R.s=fromA?ekoSa(F)+0.3:ekoSb(F)-0.3; R.side=Math.random()<0.5?1:-1; E=F; }
    else { R.dir=-R.dir; R.s=clamp(R.s,ekoSa(E),ekoSb(E)); R.side=Math.random()<0.5?R.side:-R.side; } }
  rgPt(E,1,R.s,ekoPedOff(E,R.side),_tp);
  // something in the way (a stall, a wall, the lagoon): turn round, and after a few tries, cross over
  if(((p.chk=(p.chk||0)+1)%10)===0){ const ax=_tp.x+E.ux*R.dir*1.4, az=_tp.z+E.uz*R.dir*1.4; if(!ekoPedFree(ax,az)){ R.dir=-R.dir; if(++p.blkN>3){ R.side=-R.side; p.blkN=0; rgPt(E,1,R.s,ekoPedOff(E,R.side),_tp); } } }
  if(!ekoPedFree(_tp.x,_tp.z)){ R.side=-R.side; rgPt(E,1,R.s,ekoPedOff(E,R.side),_tp); if(!ekoPedFree(_tp.x,_tp.z)){ p.leg=null; ekoPedPlace(p,40,110); return 0; } }
  // a new spot more than a step away (round a corner, or over the road): walk there, and over a road only when there's a gap
  if(p.x!=null&&Math.hypot(_tp.x-p.x,_tp.z-p.z)>0.4){ const road=ekoOnRoad(p.x,p.z,_tp.x,_tp.z); if(Math.hypot(_tp.x-p.x,_tp.z-p.z)>45){ ekoPedPlace(p,40,110); return 0; } p.leg={x1:_tp.x,z1:_tp.z,road,go:!road,wait:0,chk:0,back}; return 0; }
  let h=Math.atan2(E.ux*R.dir,E.uz*R.dir); if(p.talk&&onFoot) h=Math.atan2(av.x-_tp.x,av.z-_tp.z);
  const snap=p.x==null; p.x=_tp.x; p.z=_tp.z; p.h=snap?h:angLerp(p.h||0,h,1-Math.exp(-8*dt)); return v; }
function ekoPedCount(){ return quality==='low'?3:quality==='medium'?9:14; }
function ekoPedsSync(){ const want=ekoPedCount();
  while(PPL.eko.length<want){ const p={half:0,dir:1,v:R1(0.9,1.4),hop:0,hv:0,h:0,acc:0,x:null,z:null,eko:true,cx:PPL.ekoN++*7};
    p.P=makePerson({model:PED_POOL[PPL.eko.length%PED_POOL.length]}); if(p.P.inst&&p.P.inst.mesh) p.P.inst.mesh.castShadow=false; scene.add(p.P.g); p.umb=new THREE.Object3D(); p.P.g.add(p.umb);
    if(!ekoPedPlace(p,30,110)){ scene.remove(p.P.g); break; } PPL.eko.push(p); PEDS.push(p); }
  while(PPL.eko.length>want){ const p=PPL.eko.pop(); scene.remove(p.P.g); const i=PEDS.indexOf(p); if(i>=0) PEDS.splice(i,1); } }

// ---------- everyone, one frame ----------
let pplRelT=0;
const _updatePedsOld=updatePeds;
function pplUpdate(dt){
  if(IS_EKO){ if(((PPL.tick++)%60)===0) ekoPedsSync(); }
  const raining=rainAmt>0.3, honkNow=simTime-hornT<0.1; pplRelT-=dt; const rel=pplRelT<=0; if(rel) pplRelT=1;
  for(const p of PEDS){ pplInit(p);
    if(p.dead){ p.deadT-=dt; if(p.deadT<=0){ p.dead=false; p.hp=100; p.free=false; p.P.ges=0; p.P.cur=null; p.st='walking'; p.stT=0; p.mem.length=0; p.flee=p.fight=0;
        if(p.eko) ekoPedPlace(p,70,120); else { const a=R1(0,TAU); placePed(p,FX+Math.sin(a)*110,FZ+Math.cos(a)*110); p.x=null; } } else { p.P.anim(0,dt); continue; } }
    pplSense(p,dt);
    let sp=0;
    if(p.st==='returning'){ pplBack(p); }
    if(p.st!=='walking'&&p.st!=='returning'){ sp=pplStep(p,dt); }
    else sp=p.eko?pplRoutineEko(p,dt,rel):pplRoutinePL(p,dt,raining,honkNow,rel);
    if(p.x==null) continue;
    if(honkNow&&Math.hypot(p.x-FX,p.z-FZ)<22&&p.hop<=0.001&&p.st==='walking') p.hv=4.2;
    if(p.hv||p.hop>0){ p.hop+=p.hv*dt; p.hv-=14*dt; if(p.hop<=0){p.hop=0;p.hv=0;} }
    const d=indoor?999:Math.hypot(p.x-camera.position.x,p.z-camera.position.z), G=p.P.g;
    G.visible=d<170; if(!G.visible) continue;
    const yb=p.eko||p.free?footY(p.x,p.z):SW; p.yb=yb; G.position.set(p.x,yb+p.hop,p.z); G.rotation.y=p.h; if(p.umb) p.umb.visible=raining&&!p.eko;
    p.acc=(p.acc||0)+dt; const every=d<40?1:d<90?3:6;
    if(p.st!=='walking'||(frameN+(p.cx|0))%every===0){ p.P.anim(sp,p.acc); p.acc=0; } }
  pplVictims(dt); pplPassengers(dt); pplParkedCars(dt); pplAlarms(dt); }
updatePeds=function(dt){ if(!PSYS3.on){ if(IS_EKO) return; return _updatePedsOld(dt); } let ok=true; sysGuard(PSYS3,()=>pplUpdate(dt),()=>{ ok=false; }); if(!ok){ for(const p of PEDS){ if(p.st&&p.st!=='walking'){ p.st='walking'; if(p.free&&!p.eko) backToPath(p); } } if(!IS_EKO) _updatePedsOld(dt); } };

// ---------- crimes and noise, routed through people instead of dice ----------
const PPL_ROUTED={'Shots fired':1,'Assault reported':1,'Someone saw that':1,'Carjacking reported':1,'You crashed into traffic':1,'You ran a red light':1};
const _addHeatS2=addHeat;
addHeat=function(n,why){ if(PSYS3.on&&!PPL.direct&&PPL_ROUTED[why]) return; return _addHeatS2(n,why); };
const _panicOld=panic;
panic=function(x,z,r){ if(!PSYS3.on) return _panicOld(x,z,r); pplEvent(r>=30?'gunshot':'alarm',x,z,{byPlayer:true}); };
const _hitPedOld=hitPed;
hitPed=function(p,dmg){ if(!PSYS3.on) return _hitPedOld(p,dmg); if(p.dead) return; pplInit(p); p.hp=(p.hp??100)-dmg; p.talk=false; if(talkingPed===p) closeDialog();
  const ev=pplEvent('assault',p.x,p.z,{victim:p}); p.ev=ev; p.mem.push({type:'assault',inc:ev?ev.inc:0,t:simTime,x:p.x,z:p.z});
  if(p.hp<=0){ killPed(p); return; } p.P.gesture('HitRecieve',0.45);
  if(p.st!=='confronting'&&p.st!=='fleeing'){ if(p.per.brave>0.6&&curW==='fist') pplSet(p,'confronting',null,true); else { pplSet(p,'fleeing',R1(6,9),true); pplSay(p,'scream',0.8); } }
  p.willReport=Math.random()<0.55+p.per.civic*0.35; if(!p.temp){ p.fx+=Math.sin(Math.atan2(p.x-av.x,p.z-av.z))*0.5; p.fz+=Math.cos(Math.atan2(p.x-av.x,p.z-av.z))*0.5; } };
const _killPedOld=killPed;
killPed=function(p){ if(!PSYS3.on) return _killPedOld(p); p.dead=true; p.deadT=14; p.fight=0; p.flee=0; p.st='walking'; p.willReport=false; p.P.gesture('Death',99); spawnPickup('cash',p.x,SW,p.z,RI(8,60),false); pplEvent('kill',p.x,p.z,{victim:p}); };
// the horn: people nearby look round (and some answer back, once, through the people system rather than the old 40% line)
if(typeof honk==='function'){ const _hk=honk; honk=function(){ if(!PSYS3.on) return _hk(); _honkOrig(); if(!indoor) pplEvent('horn',FX,FZ,{byPlayer:true,crime:false}); }; }
// Eko City: the street chat and shouting from the older code, in Lagos voices
if(IS_EKO){ const rep=(A,B)=>{ A.length=0; A.push(...B); };
  rep(HELLOS,['E kaaro o!','How body?','Bros, how far?','Na hot sun today o.','You dey find somebody?','How market?','Traffic don loose small.']);
  rep(BUMPS,['Ah! Watch where you dey go!','Abeg shift!','Ehn! You no see me?','Easy now!','Oya, sorry o.']);
  rep(MAD,['You still dey here?','Waka pass.','Leave me jare.','I don see your face.']);
  rep(COMEBACKS,['Ehn?!','Who you be sef?','You dey whine me?','Talk am again, make I hear!','Na wa for you o.','Commot for my front!']);
  const _us=updateStreet; updateStreet=function(dt){ if(PSYS3.on&&!indoor&&!onFoot&&speedAbs>22){ for(const p of PEDS){ if(p.x==null||(p.slowT&&simTime<p.slowT)) continue; if(Math.hypot(p.x-pos.x,p.z-pos.z)<9){ p.slowT=simTime+8; if(Math.random()<0.5) say(pplSpk(p),pick(['Slow down o!','You wan kill person?!','Driver, take am easy!','Ah! Na road be this!'])); } } } _us(dt); };
  const _rp=reactPed; reactPed=function(p){ if(!PSYS3.on) return _rp(p); const d=Math.hypot(p.x-av.x,p.z-av.z), r=Math.random(); p.mad=14; p.P.gesture('Interact',1.2);
    if(r<0.3&&d<2.8){ say(pplSpk(p),'Comot for my front!'); const nx=(av.x-p.x)/(d||1), nz=(av.z-p.z)/(d||1); av.kx=nx*7; av.kz=nz*7; av.vy=4; av.ground=false; sfx.thud(); av.p.gesture('HitRecieve',0.7); }
    else if(r<0.55){ say(pplSpk(p),'Na so? I go call police for you!'); setTimeout(()=>addHeat(1,'Someone called the police on you'),2600); }
    else say(pplSpk(p),pick(COMEBACKS)); }; }
// red lights: only a police officer who sees it does anything about it
if(typeof polRedLight==='function') polRedLight=function(){ if(IS_EKO) return; if(!onFoot&&!indoor&&speedAbs>12&&simTime>redCool){ let lx=null,lz=null; for(const c of LINES){ if(Math.abs(pos.x-c)<ROAD/2-1) lx=c; if(Math.abs(pos.z-c)<ROAD/2-1) lz=c; }
    if(lx!==null&&lz!==null){ const axis=Math.abs(Math.sin(heading))>Math.abs(Math.cos(heading))?'x':'z'; if(lightState(axis)==='r'){ redCool=simTime+5; if(PSYS3.on){ if(pplPoliceSee(pos.x,pos.z)){ PPL.direct=true; try{ addHeat(1,'The police saw you run a red light'); } finally { PPL.direct=false; } } } else if(rng()<0.45) addHeat(1,'You ran a red light'); } } } };
// crashes the player causes: the other driver (and anyone around) may call it in
VB_HIT_HOOKS.push((o,ref,dv,other,sev)=>{ if(!PSYS3.on||ref!=='player'||!other||sev<7) return; if(!(other.kind==='ai'||other.kind==='bus'||other.kind==='parkdanfo'||other.kind==='parked')) return;
  if(simTime-(PPL.crashT||-99)<3) return; PPL.crashT=simTime; const ev=pplEvent('crash',pos.x,pos.z,{crime:sev>9});
  if(other.kind==='ai'&&other.ref&&sev>9&&ev){ const ai=other.ref; if(simTime-(ai.honk||0)>2){ ai.honk=simTime; sfx.honk&&sfx.honk(); } say({key:ai,fn:()=>({x:ai.vis.x,y:(ai.y||0)+2.6,z:ai.vis.z})},pplLine('crash'),2.2);
    if(Math.random()<0.6) PPL.pending.push({t:simTime+R1(5,9),inc:ev.inc,x:pos.x,z:pos.z,why:'The other driver reported the crash'}); } });

// ---------- carjacking: the driver decides what to do ----------
function pplJackDecide(ai){ const threat=onFoot&&weaponOut(), k=String(ai.kind||ai.type||''); const brave=Math.random()+(k==='danfo'||k[0]==='o'?0.25:0)+(ai.dp?ai.dp.ag*0.3:0);
  ai.jackN=(ai.jackT&&simTime-ai.jackT<20?ai.jackN||0:0)+1; ai.jackT=simTime;
  const canGo=!ai.frozen&&ai.hd&&!ai.far&&(()=>{ const Lr=drvLeader(ai,0,null); return !Lr||Lr.gap>8; })(), canBack=ai.hd&&!ai.frozen&&!ai.far&&drvBehindClear(ai);
  if(threat) return canGo&&brave>1.05?'drive':'comply';
  if(ai.jackN>=3) return brave>0.85?'confront':'comply';      // they get the door open in the end
  const r=Math.random(); if(canGo&&r<0.3) return 'drive'; if(canBack&&r<0.42) return 'reverse'; if(ai.jackN===1&&r<0.6) return 'lock';
  return brave>0.75?'confront':'comply'; }
function pplDriverSay(ai,k){ say({key:ai,fn:()=>({x:ai.vis.x,y:(ai.y||0)+2.6,z:ai.vis.z})},pplLine(k),2.4); }
const _startJackOld=startJack;
startJack=function(J){ if(!PSYS3.on||!J) return _startJackOld(J);
  if(J.kind==='empty'){ pplParkedTheft(J.m); return _startJackOld(J); }
  if(J.kind!=='ai') return _startJackOld(J);
  const ai=J.ai, r=pplJackDecide(ai);
  if(r==='drive'||r==='reverse'||r==='lock'){ if(simTime-(ai.honk||0)>1.5){ ai.honk=simTime; sfx.honk&&sfx.honk(); } pplDriverSay(ai,r==='lock'?'lock':'thief');
    if(r==='drive'){ ai.ds='flee'; ai.dsT=0; ai.dsDur=R1(5,8); ai.frozen=false; }
    else if(r==='reverse'){ ai.ds='reverse'; ai.dsT=0; ai.dsDur=1.8; ai.then=null; ai.revWhy='jack'; ai.frozen=false; }
    else showToast('The driver locked the doors',1400);
    const ev=pplEvent('jackfail',ai.vis.x,ai.vis.z,{}); if(ev&&Math.random()<0.3) PPL.pending.push({t:simTime+R1(6,10),inc:ev.inc,x:ai.vis.x,z:ai.vis.z,why:'An attempted car theft was reported'}); return; }
  PPL.jackMode=r; return _startJackOld(J); };
// the driver who was pulled out: fights you or runs, then calls it in, then walks off
function pplVictims(dt){ for(let i=VICTIMS.length-1;i>=0;i--){ const v=VICTIMS[i];
    if(!v.st){ v.temp=true; v.fx=v.x; v.fz=v.z; v.h=v.P.g.rotation.y; pplInit(v); v.per.brave=PPL.jackMode==='confront'?0.95:v.per.brave*0.6; const ev=pplEvent('carjack',v.x,v.z,{victim:v}); v.ev=ev; if(ev) v.mem.push({type:'carjack',inc:ev.inc,t:simTime,x:v.x,z:v.z});
      v.willReport=Math.random()<0.85; pplSay(v,'thief',1); if(PPL.jackMode==='confront'&&onFoot) pplSet(v,'confronting',R1(8,12),true); else pplSet(v,'fleeing',R1(4,6),true); PPL.jackMode=null; v.leaveT=0; }
    let sp=0; if(v.st==='returning'||v.st==='walking'){ v.leaveT+=dt; sp=pplFree(v,dt,v.x-FX,v.z-FZ,1.3); const d=Math.hypot(v.x-FX,v.z-FZ); if(v.leaveT>25||d>60&&!polInView(v.x,v.z)){ scene.remove(v.P.g); VICTIMS.splice(i,1); continue; } }
    else sp=pplStep(v,dt);
    v.P.g.position.set(v.x,footY(v.x,v.z),v.z); v.P.g.rotation.y=v.h; v.P.anim(sp,dt); v.yb=footY(v.x,v.z); } }
const _updVictimsOld=updateVictims;
updateVictims=function(dt){ if(!PSYS3.on) return _updVictimsOld(dt); };   // handled in pplUpdate, with everyone else

// ---------- parked cars on the street, some with alarms ----------
function pplParkedTheft(m){ const u=m&&m.userData; if(!u||!u.civ||u.alarmed) return; u.alarmed=true; if(Math.random()<0.55){ PPL.alarms.push({m,t:9,k:0}); pplEvent('theft',m.position.x,m.position.z,{}); showToast('A car alarm goes off!',1400); } else pplEvent('jackfail',m.position.x,m.position.z,{crime:true}); }
function pplAlarms(dt){ for(let i=PPL.alarms.length-1;i>=0;i--){ const A=PPL.alarms[i]; A.t-=dt; A.k-=dt; if(A.k<=0){ A.k=0.5; if(Math.hypot(A.m.position.x-FX,A.m.position.z-FZ)<70&&sfx.honk) sfx.honk(); } if(A.t<=0) PPL.alarms.splice(i,1); } }
function pplParkSpot(){ for(let k=0;k<25;k++){ let x,z,h;
    if(IS_EKO){ const a=R1(0,TAU), d=R1(45,150), r=rgAt(FX+Math.sin(a)*d,FZ+Math.cos(a)*d); if(!r||!EKO_WALK(r.E)||r.E.cls==='exp'||r.E.len<30) continue; const E=r.E, side=r.lat>=0?1:-1, off=side*(E.w/2-0.9);
      if(E.lanes.some(l=>Math.abs(off)-l<2.05)) continue; const s=clamp(r.s,8,E.len-8); rgPt(E,1,s,off,_tp); x=_tp.x; z=_tp.z; h=Math.atan2(E.ux*side,E.uz*side); }
    else { const vert=Math.random()<0.5, ln=pick(LINES), t=(vert?FZ:FX)+R1(-150,150), side=Math.random()<0.5?1:-1; let nl=LINES[0]; for(const c of LINES) if(Math.abs(c-t)<Math.abs(nl-t)) nl=c; if(Math.abs(t-nl)<ROAD/2+5) continue;
      if(vert){ x=ln+side*5.3; z=t; h=side>0?Math.PI:0; } else { z=ln+side*5.3; x=t; h=side>0?HP:-HP; } if(Math.abs(x)>L-8||z<-L+8||z>SHORE-8) continue; }
    const d=Math.hypot(x-FX,z-FZ); if(d<40||polInView(x,z)&&d<120) continue; const fx=Math.sin(h), fz=Math.cos(h);
    if([-2.4,0,2.4].some(a=>insideBlocker(x+fx*a,z+fz*a,0.5)||IS_EKO&&isWater(x+fx*a,z+fz*a))) continue;
    if(VB.some(o=>Math.abs(o.x-x)<7&&Math.abs(o.z-z)<7)) continue; return {x,z,h}; } return null; }
function pplParkedCars(dt){ if(((PPL.ptk=(PPL.ptk||0)+1)%45)!==0||indoor) return;
  for(let i=PPL.parked.length-1;i>=0;i--){ const m=PPL.parked[i]; if(ABANDONED.indexOf(m)<0){ PPL.parked.splice(i,1); continue; } if(Math.hypot(m.position.x-FX,m.position.z-FZ)>230&&!polInView(m.position.x,m.position.z)){ scene.remove(m); m.geometry.dispose(); ABANDONED.splice(ABANDONED.indexOf(m),1); PPL.parked.splice(i,1); } }
  const want=IS_EKO?(quality==='low'?0:quality==='medium'?3:4):(quality==='low'?3:5); if(PPL.parked.length>=want) return;
  const sp=pplParkSpot(); if(!sp) return; const type=pick(IS_EKO?['coupe','van','pickup','coupe']:['coupe','coupe','van','pickup','taxi']), color=type==='taxi'?'#f7c600':pick(CARCOL);
  const m=new THREE.Mesh(vparts(effDef?effDef(type):VEH[type],color,true,true),M.phong); m.position.set(sp.x,IS_EKO?groundH(sp.x,sp.z):0,sp.z); m.rotation.y=sp.h; m.castShadow=quality!=='low'; m.userData={type,color,civ:true}; scene.add(m); ABANDONED.push(m); PPL.parked.push(m); }

// ---------- passengers: on a danfo or bus with a wild driver, people say so ----------
function pplPassengers(dt){ if(typeof RIDE==='undefined'||!RIDE||!RIDE.bus) return; const b=RIDE.bus, v=b.hd?b.vF:(b.v||0); const a=(v-(b._pv??v))/Math.max(dt,1e-3); b._pv=v;
  const lat=b.hd?Math.abs(b.vF*(b.steer||0)*b.hd.turn*clamp(b.vF/5,-1,1)):0;
  if((Math.abs(a)>5.5||lat>4.2||b.ds==='shaken')&&simTime-PPL.passT>7){ PPL.passT=simTime; say({key:'pass',fn:()=>({x:b.vis.x,y:(b.y||0)+3,z:b.vis.z})},pplLine('pass'),2.4); }
  if(b.ds==='shaken'&&simTime-PPL.passT<0.1&&Math.random()<0.5) PPL.pending.push({t:simTime+1,inc:0,none:true}); }

// reports that come in a little later (a driver who drove off, then called)
const _updatePoliceS3=updatePolice;
updatePolice=function(dt){ _updatePoliceS3(dt); if(!PSYS3.on) return;
  for(let i=PPL.pending.length-1;i>=0;i--){ const q=PPL.pending[i]; if(simTime<q.t) continue; PPL.pending.splice(i,1); if(q.none) continue; if(q.force){ if(!indoor) pplHeat(q.why,q.x,q.z,q.seen); continue; } const I=PPL.incs.get(q.inc);
    if(I&&I.reported){ if(wanted&&typeof polReport==='function') polReport(q.x,q.z,q.why); continue; } if(I) I.reported=true; const E=I&&EVP[I.type]; if((!E||E.minor)&&wanted>=2){ if(typeof polReport==='function') polReport(q.x,q.z,q.why); continue; } if(!indoor) pplHeat(q.why,q.x,q.z,false); } };
PSYS3.off=()=>{ for(const p of PPL.eko){ scene.remove(p.P.g); const i=PEDS.indexOf(p); if(i>=0) PEDS.splice(i,1); } PPL.eko.length=0;   // the older code can't walk Eko pavements
  for(const p of PEDS){ if(p.st&&p.st!=='walking'){ p.st='walking'; p.flee=0; p.fight=0; if(p.free) backToPath(p); } }
  for(const v of VICTIMS){ v.t=Math.min(v.t??3,3); v.fight=false; } };

// people on a crossing are something drivers see and brake for (not part of the collision pass)
VB_HOOKS.push((VB,vbE)=>{ if(!PSYS3.on||!IS_EKO) return; for(const p of PPL.eko){ const L=p.leg; if(!L||!L.go||!L.road||p.x==null) continue; if(Math.abs(p.x-FX)>150||Math.abs(p.z-FZ)>150) continue;
  const o=vbE(); o.ref=p; o.kind='xped'; o.ped=true; o.ghost=true; o.x=p.x; o.z=p.z; o.y=footY(p.x,p.z)-0.2; o.h=p.h||0; o.len=0.8; o.wid=0.8; o.circ=null; o.wx=0; o.wz=0; o.im=0; o.legit=true; VB.push(o); } });
