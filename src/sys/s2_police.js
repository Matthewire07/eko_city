// ================= SHARED SYSTEMS 2: police that drive real cars, see with their eyes, talk on the radio and search =================
// Used by Port Lumen and Eko City (see docs/EKO_SYSTEMS_AUDIT.md, stage 3). Police cars are bodies on the same integrator (vdStep)
// and the same collision pass as traffic (VB). They drive the road network to a target, only know where you are when one of them
// can actually see you (or someone reports you), share that by radio, then search. Break the line of sight long enough and you're clear.
const PSYS={name:'police',on:true,err:0,errT:-99};
const POL={lkp:null,contact:false,lastSeen:-99,msgT:-99,lostMsgT:-99,lastWanted:0,report:null};

// ---------- the road network as a plain graph (both worlds) ----------
const NAV={N:[],adj:[],built:false};
function navBuild(){ if(NAV.built) return; NAV.built=true;
  if(IS_EKO){ RG.N.forEach((n,i)=>{ NAV.N[i]={x:n.x,z:n.z,ok:n.comp===RG.main}; NAV.adj[i]=[];
      for(const e of n.e){ const E=RG.E[e]; if(!E.ok) continue; const dir=E.a===i?1:-1; NAV.adj[i].push({to:dir>0?E.b:E.a,len:E.len,e,lane:Math.max(1.6,Math.min(E.lanes[0],E.w/2-1.4))}); } }); }
  else { for(let a=0;a<NL;a++) for(let b=0;b<NL;b++){ const i=a*NL+b; NAV.N[i]={x:LINES[a],z:LINES[b],ok:true};
      NAV.adj[i]=validDirs(a,b).map(([dx,dz])=>({to:(a+dx)*NL+b+dz,len:P,e:Math.min(i,(a+dx)*NL+b+dz)*1000+Math.max(i,(a+dx)*NL+b+dz),lane:2.9})); } } }
// the junction you'd reach next, going roughly (hx,hz) from (x,z)
function navNode(x,z,hx,hz){ let best=-1, bs=1e18;
  const cand=[]; if(IS_EKO){ const r=rgAt(x,z); if(r){ cand.push(r.E.a,r.E.b); } else { for(let i=0;i<NAV.N.length;i++){ const n=NAV.N[i]; if(!n.ok) continue; const d=(n.x-x)**2+(n.z-z)**2; if(d<bs){ bs=d; best=i; } } return best; } }
  else { let a=0,b=0; for(let k=0;k<NL;k++){ if(Math.abs(LINES[k]-x)<Math.abs(LINES[a]-x)) a=k; if(Math.abs(LINES[k]-z)<Math.abs(LINES[b]-z)) b=k; }
    for(const [da,db] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){ const A=a+da, B=b+db; if(A>=0&&A<NL&&B>=0&&B<NL) cand.push(A*NL+B); } }
  bs=1e18; for(const i of cand){ const n=NAV.N[i]; if(!n||!n.ok) continue; const ex=n.x-x, ez=n.z-z, d=Math.hypot(ex,ez), s=d-0.8*(ex*hx+ez*hz); if(s<bs){ bs=s; best=i; } }
  return best; }
// A*, with an optional extra cost per edge (so a flanking car takes a different road)
function navPath(from,to,pen){ if(from<0||to<0) return null; if(from===to) return [from]; const n=NAV.N.length, g=new Float64Array(n).fill(Infinity), prev=new Int32Array(n).fill(-1), done=new Uint8Array(n);
  const T=NAV.N[to], H=i=>Math.hypot(NAV.N[i].x-T.x,NAV.N[i].z-T.z); const heap=[[H(from),from]]; g[from]=0; let it=0;
  while(heap.length&&it++<6000){ let bi=0; for(let i=1;i<heap.length;i++) if(heap[i][0]<heap[bi][0]) bi=i; const k=heap[bi][1]; heap[bi]=heap[heap.length-1]; heap.pop(); if(done[k]) continue; done[k]=1; if(k===to) break;
    for(const ed of NAV.adj[k]){ const o=ed.to; if(done[o]) continue; const c=g[k]+ed.len*(pen&&pen.has(ed.e)?4:1); if(c<g[o]){ g[o]=c; prev[o]=k; heap.push([c+H(o),o]); } } }
  if(!isFinite(g[to])) return null; const out=[]; let k=to; while(k>=0){ out.push(k); if(k===from) break; k=prev[k]; } return out.reverse(); }
function navEdge(i,j){ for(const ed of NAV.adj[i]) if(ed.to===j) return ed; return null; }
// node list -> points to drive through, on the right-hand side of each road, meeting where the lane lines cross
function navPoints(nodes,sx,sz,tx,tz,out){ out.length=0; out.push({x:sx,z:sz});
  for(let k=0;k<nodes.length;k++){ const N=NAV.N[nodes[k]], prev=k>0?NAV.N[nodes[k-1]]:null, next=k<nodes.length-1?NAV.N[nodes[k+1]]:null;
    let r1x=0,r1z=0,r2x=0,r2z=0,l=2.9;
    if(prev){ const d=Math.hypot(N.x-prev.x,N.z-prev.z)||1, ux=(N.x-prev.x)/d, uz=(N.z-prev.z)/d; r1x=-uz; r1z=ux; const e=navEdge(nodes[k-1],nodes[k]); if(e) l=e.lane; }
    if(next){ const d=Math.hypot(next.x-N.x,next.z-N.z)||1, ux=(next.x-N.x)/d, uz=(next.z-N.z)/d; r2x=-uz; r2z=ux; const e=navEdge(nodes[k],nodes[k+1]); if(e) l=(l+e.lane)/2; }
    if(!prev){ r1x=r2x; r1z=r2z; } if(!next){ r2x=r1x; r2z=r1z; }
    const dn=Math.max(0.35,1+r1x*r2x+r1z*r2z); out.push({x:N.x+l*(r1x+r2x)/dn,z:N.z+l*(r1z+r2z)/dn,j:NAV.adj[nodes[k]].length>2?nodes[k]:-1}); }
  if(tx!=null) out.push({x:tx,z:tz}); return out; }

// ---------- what a police officer can see ----------
function polSightRange(){ let r=IS_EKO?150:140; r*=1-0.4*night; r*=1-0.3*rainAmt; r*=1-0.5*fogAmt; return r; }
function polLOS(x0,z0,x1,z1){ const d=Math.hypot(x1-x0,z1-z0), n=Math.ceil(d/4); for(let i=1;i<n;i++){ const t=i/n, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t; if(insideBlocker(x,z,1.3)) return false; } return true; }
function polSees(c){ if(indoor||(typeof RIDE!=='undefined'&&RIDE)) return false; const ex=FX-c.vis.x, ez=FZ-c.vis.z, d=Math.hypot(ex,ez);
  if(d<10) return true; if(d>polSightRange()) return false;
  if(d>35&&(ex*Math.sin(c.vh)+ez*Math.cos(c.vh))/d<-0.2) return false;   // eyes on the road: not much behind them, unless close
  return polLOS(c.vis.x,c.vis.z,FX,FZ); }
function polInView(x,z){ const cf=camera.getWorldDirection(_v3), ex=x-camera.position.x, ez=z-camera.position.z, el=Math.hypot(ex,ez)||1; return (ex*cf.x+ez*cf.z)/el>0.4; }
// someone reported you (a witness, stage 4): the police know roughly where, not where you are now
function polReport(x,z,why){ POL.report={x,z,t:simTime}; if(!POL.contact){ POL.lkp={x,z,vx:0,vz:0,t:simTime}; POL.searched=false; POL.lastSeen=Math.max(POL.lastSeen,simTime-3); } }

// ---------- one police car ----------
function copInitBody(c,x,z,h,v){ const d=VEH.coupe; c.isCop=true; c.vis=c.vis||{x:0,z:0}; c.vis.x=x; c.vis.z=z; c.vh=h; c.len=d.len; c.wid=d.wid; c.circ=[d.len*0.28,-d.len*0.28];
  c.hd=Object.assign({},vhDef(wanted>=4?'sports':'coupe')); c.hd.mass=1500; c.alat=5.6; c.B=7.5; c.A=c.hd.acc*0.85;
  c.wx=Math.sin(h)*v; c.wz=Math.cos(h)*v; c.vF=v; c.vR=0; c.wy=0; c.steer=0; c.gear=1; c.prevF=v; c.lean=0; c.roll=0; c.acmd=0; c.y=IS_EKO?groundH(x,z):0;
  c.path=c.path||[]; c.path.length=0; c.pk=0; c.planT=0; c.seeT=Math.random()*0.2; c.sees=false; c.hp=100; c.dis=false; c.disT=0; c.shkT=0; c.revT=0; c.revSt=0; c.stk=0; c.stuckN=0;
  c.dodge=0; c.dodgeT=0; c.mode='search'; c.goal=null; c.pullT=0; c.x=x; c.z=z; c.h=h; c.v=v; c.active=true; c.g.visible=true; c.red.visible=true; c.blue.visible=true; }
// a road spot 110-220 m away, out of their sight and out of the camera's view, heading towards where they think you are
function copSpawn(c){ const tx=POL.lkp?POL.lkp.x:FX, tz=POL.lkp?POL.lkp.z:FZ;
  for(let k=0;k<30;k++){ let x,z,h;
    if(IS_EKO){ const sp=trSpot(110,220,'car'); if(!sp) continue; rgPt(sp.E,sp.dir,sp.s,Math.max(1.6,Math.min(sp.E.lanes[0],sp.E.w/2-1.4)),_tp); x=_tp.x; z=_tp.z; h=Math.atan2(sp.E.ux*sp.dir,sp.E.uz*sp.dir);
      if((tx-x)*Math.sin(h)+(tz-z)*Math.cos(h)<0&&!sp.E.br){ h+=Math.PI; rgPt(sp.E,-sp.dir,sp.E.len-sp.s,Math.max(1.6,Math.min(sp.E.lanes[0],sp.E.w/2-1.4)),_tp); x=_tp.x; z=_tp.z; } }
    else { const v=rng()<0.5, ln=pick(LINES), t=(v?FZ:FX)+R1(-200,200); if(v){ z=clamp(t,-L+8,Math.min(L,SHORE)-8); const up=tz>z; x=ln+(up?-2.9:2.9); h=up?0:Math.PI; } else { x=clamp(t,-L+8,L-8); const rt=tx>x; z=ln+(rt?2.9:-2.9); h=rt?HP:-HP; } }
    const d=Math.hypot(x-FX,z-FZ); if(d<105||d>230) continue; if(insideBlocker(x,z,1)||IS_EKO&&isWater(x,z)&&!bridgeAt(x,z,0)) continue;
    if(polInView(x,z)&&d<180) continue; if(polLOS(x,z,FX,FZ)&&d<polSightRange()) continue;
    copInitBody(c,x,z,h,9); return true; }
  c.active=false; c.g.visible=false; return false; }

const _cp={x:0,z:0};
function copAdvance(c){ const p=c.path; while(c.pk<p.length-2){ const A=p[c.pk],B=p[c.pk+1], sx=B.x-A.x, sz=B.z-A.z, L2=sx*sx+sz*sz||1; if(((c.vis.x-A.x)*sx+(c.vis.z-A.z)*sz)/L2>=1) c.pk++; else break; } }
function copLook(c,Ld,out){ const p=c.path; let k=c.pk, A=p[k], B=p[k+1]; if(!B){ out.x=A.x; out.z=A.z; return out; }
  let sx=B.x-A.x, sz=B.z-A.z, Lk=Math.hypot(sx,sz)||1; let rem=Ld+clamp(((c.vis.x-A.x)*sx+(c.vis.z-A.z)*sz)/Lk,0,Lk);
  for(;;){ if(rem<=Lk||k>=p.length-2){ const f=Math.min(rem,Lk)/Lk; out.x=A.x+sx*f; out.z=A.z+sz*f; return out; } rem-=Lk; k++; A=p[k]; B=p[k+1]; sx=B.x-A.x; sz=B.z-A.z; Lk=Math.hypot(sx,sz)||1; } }
// how fast can we take the bends coming up (a trained driver: about 0.57 g in a bend, 0.75 g on the brakes)
function copBends(c){ const p=c.path; let lim=1e9, acc=0, px=c.vis.x, pz=c.vis.z;
  for(let k=c.pk+1;k<p.length-1&&acc<90;k++){ const M=p[k], A=p[k-1], C=p[k+1]; acc+=Math.hypot(M.x-px,M.z-pz); px=M.x; pz=M.z;
    const a1=Math.atan2(M.x-A.x,M.z-A.z), a2=Math.atan2(C.x-M.x,C.z-M.z), th=Math.abs(((a2-a1+Math.PI)%TAU+TAU)%TAU-Math.PI); if(th<0.2) continue;
    const R=4.5/Math.tan(Math.min(1.45,th)/2)+3, vc=Math.sqrt(c.alat*R); lim=Math.min(lim,Math.sqrt(vc*vc+2*c.B*Math.max(0,acc-5))); }
  return lim; }
// can we pull out by `off` metres to pass? (nothing in that strip ahead, no wall)
function copClear(c,off){ const fx=Math.sin(c.vh), fz=Math.cos(c.vh), rx=-fz, rz=fx;
  for(const q of VB){ if(q.ref===c) continue; const ex=q.x-c.vis.x, ez=q.z-c.vis.z, al=ex*fx+ez*fz; if(al<-4||al>(q.wx*fx+q.wz*fz<-1?60:30)) continue; if(Math.abs(ex*rx+ez*rz-off)<(c.wid+q.wid)/2+0.6) return false; }
  for(const a of [4,9,15]){ const x=c.vis.x+fx*a+rx*off, z=c.vis.z+fz*a+rz*off; if(insideBlocker(x,z,(c.y||0)+0.6)||IS_EKO&&isWater(x,z)&&!bridgeAt(x,z,0)) return false; }
  return true; }

// a car-wide clear line from the police car to a point (no building corner in the way)
function copLineOK(c,tx,tz){ const dx=tx-c.vis.x, dz=tz-c.vis.z, d=Math.hypot(dx,dz)||1, ux=dx/d, uz=dz/d, n=Math.ceil(d/3), yy=(c.y||0)+0.6;
  for(let i=1;i<n;i++){ const t=i*3; for(const o of [-1.2,0,1.2]){ const x=c.vis.x+ux*t-uz*o, z=c.vis.z+uz*t+ux*o; if(insideBlocker(x,z,yy)||IS_EKO&&isWater(x,z)&&!bridgeAt(x,z,0)) return false; } } return true; }
function copDrive(c,dt,vt,stopAt){ const h=c.hd, v=c.vF, fx=Math.sin(c.vh), fz=Math.cos(c.vh);
  if(c.path.length<2){ vt=0; }
  copAdvance(c); const Ld=clamp(4+Math.abs(v)*0.5,5,22); copLook(c,Ld,_cp);
  if(c.dodgeT>0){ c.dodgeT-=dt; const d=Math.hypot(_cp.x-c.vis.x,_cp.z-c.vis.z)||1, ux=(_cp.x-c.vis.x)/d, uz=(_cp.z-c.vis.z)/d; _cp.x+=-uz*c.dodge; _cp.z+=ux*c.dodge; } else c.dodge=0;
  const dx=_cp.x-c.vis.x, dz=_cp.z-c.vis.z, along=dx*fx+dz*fz, lat=dx*(-fz)+dz*fx, L2=Math.max(1,dx*dx+dz*dz), kappa=2*lat/L2;
  const gain=h.turn*clamp(v/5,-1,1)*(1-0.42*Math.min(1,Math.abs(v)/(h.max+14)));
  let st=Math.abs(gain)>0.05?(-v*kappa)/gain:-Math.sign(lat)*Math.min(1,Math.abs(lat));
  // speed: the target speed, the bends, the steering we're asking for, stopping at the end
  let v0=Math.min(vt,copBends(c)); if(Math.abs(kappa)>0.012) v0=Math.min(v0,Math.max(4,Math.sqrt(c.alat*1.3/Math.abs(kappa))));
  if(stopAt!=null) v0=Math.min(v0,Math.sqrt(2*c.B*Math.max(0,stopAt)));
  // junctions: even with the siren on, slow down to look, and nearly stop if something is crossing
  { let acc=0, px=c.vis.x, pz=c.vis.z; for(let k=c.pk+1;k<c.path.length&&acc<70;k++){ const q=c.path[k]; acc+=Math.hypot(q.x-px,q.z-pz); px=q.x; pz=q.z; if(!(q.j>=0)) continue;
      let vj=13; for(const o of VB){ if(o.ref===c||!o.moving||o.kind==='player') continue; const ex=q.x-o.x, ez=q.z-o.z, d=Math.hypot(ex,ez); if(d>24||d<1) continue; const sp=Math.hypot(o.wx,o.wz)||1, tw=(o.wx*ex+o.wz*ez)/(sp*d), same=(o.wx*fx+o.wz*fz)/sp;
        if(tw>0.6&&same<0.7){ vj=Math.min(vj,d<12?3:6); } }
      v0=Math.min(v0,Math.sqrt(vj*vj+2*c.B*Math.max(0,acc-8))); break; } }
  const vv=Math.max(0,v); let a=v0<0.3&&vv<0.5?-c.B:c.A*(1-Math.pow(vv/Math.max(0.5,v0),4));
  // traffic and walls in the way: brake like anyone would, then look for a way round
  let Lr=drvLeader(c,kappa,null); const wg=drvWall(c,dx,dz); if(wg&&(!Lr||wg.gap<Lr.gap)) Lr=wg;
  if(Lr){ const s0=Lr.o.ped?2.5:2, ss=s0+Math.max(0,vv*0.7+vv*(vv-Lr.vl)/(2*Math.sqrt(c.A*c.B))); a=Math.min(a,c.A*(1-Math.pow(vv/Math.max(0.5,v0),4))-c.A*Math.pow(ss/Math.max(0.25,Lr.gap),2));
    if(c.dodgeT<=0&&Lr.gap<22&&(Lr.vl<vv-2||Lr.vl<1.5)&&Lr.o.kind!=='wall'){ const la=(Lr.o.x-c.vis.x)*(-fz)+(Lr.o.z-c.vis.z)*fx, need=(c.wid+Lr.o.wid)/2+0.9;
      for(const s of (la>0?[-1,1]:[1,-1])){ const off=la+s*need; if(Math.abs(off)<7.5&&copClear(c,off)){ c.dodge=off; c.dodgeT=2.2; break; } } } }
  a=clamp(a,-Math.min(h.brake,10),c.A); c.acmd+=(a-c.acmd)*Math.min(1,dt/0.25); let cmd=c.acmd;
  // stuck against something: back up, turning towards the way on, then try again
  if(c.revT<=0&&Math.abs(v)<0.6&&(cmd>0.5||Lr&&Lr.o.kind==='wall'&&Lr.gap<2&&(stopAt==null||stopAt>3))) c.stk+=dt; else c.stk=Math.max(0,c.stk-dt);
  if(c.revT<=0&&Math.abs(v)<3&&along<-0.3*Math.sqrt(L2)&&c.path.length>1) { c.revT=1.6; c.revSt=lat>0?1:-1; }
  if(c.stk>1.1){ c.stk=0; c.revT=1.5; c.revSt=lat>0?1:-1; c.stuckN++; c.planT=0; }
  if(c.shkT>0){ c.shkT-=dt; cmd=-c.B; st=c.steer*0.5; }
  if(c.revT>0){ c.revT-=dt; c.gear=-1; cmd=drvBehindClear(c)&&c.vF>-5?2.5:-c.B; st=c.revSt; if(c.revT<=0){ c.gear=1; c.acmd=0; } } else c.gear=1;
  vdStep(c,cmd,st,dt); vbWorld(c,dt);
  if(!(isFinite(c.vis.x)&&isFinite(c.vis.z)&&isFinite(c.vh)&&isFinite(c.wx)&&isFinite(c.wz))){ const n=NAV.N[navNode(c.x||0,c.z||0,0,1)]||{x:0,z:0}; copInitBody(c,n.x,n.z,0,0); } }

// ---------- what each car is trying to do ----------
function copPlan(c,i,lead){ const nc=simTime-POL.lastSeen, L0=POL.lkp; c.planT=c.mode==='direct'?0.25:1.4+Math.random()*0.4;
  const hx=Math.sin(c.vh), hz=Math.cos(c.vh), from=navNode(c.vis.x,c.vis.z,hx,hz);
  if(POL.contact&&c.sees&&Math.hypot(FX-c.vis.x,FZ-c.vis.z)<55&&copLineOK(c,FX,FZ)){ // close and in sight: drive straight at them (a little ahead of a moving car)
    const k=onFoot?0:clamp(Math.hypot(FX-c.vis.x,FZ-c.vis.z)/30,0.2,1); c.mode='direct'; c.path.length=0; c.path.push({x:c.vis.x,z:c.vis.z},{x:FX+(onFoot?0:vel.x*k),z:FZ+(onFoot?0:vel.z*k)}); c.pk=0; c.goal=null; return; }
  let tx,tz,tn,pen=null;
  if(POL.contact){ const pv=onFoot?{x:0,z:0}:vel, ps=Math.hypot(pv.x,pv.z), ph={x:ps>1?pv.x/ps:0,z:ps>1?pv.z/ps:0};
    if(i===1&&ps>6){ const T=clamp(Math.hypot(FX-c.vis.x,FZ-c.vis.z)/25,1.5,5); tx=FX+pv.x*T; tz=FZ+pv.z*T; c.mode='intercept'; }
    else { tx=FX; tz=FZ; c.mode=i===2?'flank':'chase'; if(i===2&&lead&&lead._edges) pen=lead._edges; }
    tn=navNode(tx,tz,ph.x,ph.z); }
  else if(L0&&nc<5+wanted&&Math.hypot(L0.vx,L0.vz)>4){ // hot pursuit: keep going where they were heading, the second car cutting ahead
    const T=Math.min(nc+2,8)+(i===1?3:0); tx=L0.x+L0.vx*T; tz=L0.z+L0.vz*T; const sp=Math.hypot(L0.vx,L0.vz); tn=navNode(tx,tz,L0.vx/sp,L0.vz/sp); c.mode='pursue'; if(i===2&&lead&&lead._edges) pen=lead._edges; }
  else if(L0){ // searching: first where they were last seen (and a bit further on), then around it, wider as time goes on
    const ex=L0.x+L0.vx*Math.min(nc,5), ez=L0.z+L0.vz*Math.min(nc,5);
    // until someone has had a look at the spot, everyone heads there (the first car straight to it, the others to where you'd have gone)
    if(!POL.searched){ if(!c.goal||c.goal.t<POL.lastSeen||!c.goal.first){ const r=i===0?0:Math.min(60,15+nc*3), a=Math.atan2(L0.vx||Math.random()-0.5,L0.vz||Math.random()-0.5)+(i===1?0:i===2?Math.PI*0.5:0); c.goal={x:(i===0?L0.x:ex)+Math.sin(a)*r,z:(i===0?L0.z:ez)+Math.cos(a)*r,t:simTime,first:true}; } }
    else if(!c.goal||c.goal.first||Math.hypot(c.goal.x-c.vis.x,c.goal.z-c.vis.z)<12){ const r=20+Math.min(nc,30)*4, a=Math.random()*TAU; c.goal={x:ex+Math.cos(a)*r,z:ez+Math.sin(a)*r,t:simTime}; }
    tx=c.goal.x; tz=c.goal.z; tn=navNode(tx,tz,0,0); c.mode='search'; }
  else { c.mode='search'; tx=FX; tz=FZ; tn=navNode(tx,tz,0,0); }
  const nodes=navPath(from,tn,pen); if(!nodes){ c.path.length=0; c.path.push({x:c.vis.x,z:c.vis.z},{x:tx,z:tz}); c.pk=0; return; }
  navPoints(nodes,c.vis.x,c.vis.z,POL.contact&&c.mode==='chase'?tx:null,tz,c.path); c.pk=0;
  // the junction we're already on (or just past) isn't somewhere to go back to
  while(c.path.length>2){ const q=c.path[1], ex=q.x-c.vis.x, ez=q.z-c.vis.z, d=Math.hypot(ex,ez); if(d<22&&(ex*hx+ez*hz)<Math.min(6,d*0.7)) c.path.splice(1,1); else break; }
  if(i===0){ c._edges=c._edges||new Set(); c._edges.clear(); for(let k=1;k<nodes.length;k++){ const e=navEdge(nodes[k-1],nodes[k]); if(e) c._edges.add(e.e); } } }

function copUpdate(c,i,dt,lead){
  if(c.dis){ c.disT+=dt; copDrive(c,dt,0,0); c.red.visible=c.blue.visible=false;
    if(c.disT>25&&Math.hypot(c.vis.x-FX,c.vis.z-FZ)>60&&!polInView(c.vis.x,c.vis.z)){ c.active=false; c.g.visible=false; c.respawnT=simTime+10; } return; }
  if((c.seeT-=dt)<=0){ c.seeT=0.2; c.sees=polSees(c); }
  if((c.planT-=dt)<=0) copPlan(c,i,lead);
  const d=Math.hypot(FX-c.vis.x,FZ-c.vis.z), h=c.hd;
  const nc=simTime-POL.lastSeen; let vt=c.mode==='search'?lerp(h.max*0.75,Math.min(h.max*0.5,17),clamp((nc-8)/20,0,1)):h.max, stopAt=null;
  if(c.mode==='direct'){ if(onFoot||speedAbs<3) stopAt=Math.max(0,d-5.5); }
  if(onFoot&&(POL.contact||simTime-POL.lastSeen<15)&&d<40&&(c.sees||d<20)&&c.mode!=='direct') { vt=0; stopAt=0; }
  if((c.out||0)>0){ if(onFoot){ vt=0; stopAt=0; } else c.out=0; }
  vt=Math.min(vt,h.max);
  copDrive(c,dt,vt,stopAt);
  // with the siren on, traffic ahead pulls over to let them through
  if(c.mode!=='search'&&Math.abs(c.vF)>5&&((c.pullN=(c.pullN||0)+1)%8)===0){ const fx=Math.sin(c.vh), fz=Math.cos(c.vh);
    for(const ai of AIS){ if(!ai.hd||ai.far||ai.frozen) continue; const ex=ai.vis.x-c.vis.x, ez=ai.vis.z-c.vis.z, al=ex*fx+ez*fz; if(al<3||al>45||Math.abs(ex*(-fz)+ez*fx)>8) continue; ai.pullT=Math.max(ai.pullT||0,2.5); } }
  const on=((simTime*7)|0)%2===0; c.red.visible=on; c.blue.visible=!on; }
function copDraw(c){ c.x=c.vis.x; c.z=c.vis.z; c.h=c.vh; c.v=Math.max(0,c.vF); if(IS_EKO) c.y=groundH(c.x,c.z);
  c.g.position.set(c.x,c.y||0,c.z); c.g.rotation.order='YXZ'; c.g.rotation.set(c.lean||0,c.vh,c.roll||0); }

// police cars are bodies in the shared collision pass (they hit and get hit like everyone else)
function copPost(o){ const c=o.ref; c.vis.x=o.x; c.vis.z=o.z; c.wx=o.wx; c.wz=o.wz; if(o.spin){ c.wy+=o.spin; o.spin=0; } }
VB_HOOKS.push((VB,vbE)=>{ if(!PSYS.on) return; for(const c of COPS){ if(!c.active||!c.hd) continue; const o=vbE(); o.ref=c; o.kind='cop'; o.x=c.vis.x; o.z=c.vis.z; o.y=c.y||0; o.h=c.vh; o.len=c.len; o.wid=c.wid; o.circ=c.circ; o.wx=c.wx; o.wz=c.wz; o.im=1/c.hd.mass; o.moving=Math.abs(c.vF)>1; o.post=copPost; VB.push(o); } });
VB_HIT_HOOKS.push((o,ref,dv,other,sev)=>{ if(!ref||!ref.isCop) return; const c=ref; if(sev>2.5){ c.shkT=Math.max(c.shkT,Math.min(1.6,0.3+dv*0.12)); c.dodgeT=0; }
  if(sev>4){ c.hp-=(sev-4)*(other&&other.kind!=='avatar'?5.5:0); if(c.hp<=0&&!c.dis){ c.dis=true; c.disT=0; if(Math.hypot(c.vis.x-FX,c.vis.z-FZ)<60) showToast('A police car is out of action',1600); } } });
vsPlayerCrash=(function(old){ return function(sev,other){ if(other&&other.kind==='cop'){ addHeat(1,'You rammed a police car'); if(POL){ POL.lkp={x:FX,z:FZ,vx:0,vz:0,t:simTime}; POL.lastSeen=simTime; POL.searched=false; } } else old(sev,other); }; })(vsPlayerCrash);

// a fresh report sets where they start looking
const _addHeatOld=addHeat;
addHeat=function(n,why){ const w0=wanted; _addHeatOld(n,why); if(wanted>w0||wanted>0&&n>0){ POL.lkp={x:FX,z:FZ,vx:onFoot?0:vel.x,vz:onFoot?0:vel.z,t:simTime}; POL.lastSeen=simTime; POL.searched=false; } };

// ---------- the whole force, one frame ----------
const _updatePoliceOld=updatePolice;
function polRedLight(){ if(IS_EKO) return; if(!onFoot&&!indoor&&speedAbs>12&&simTime>redCool){ let lx=null,lz=null; for(const c of LINES){ if(Math.abs(pos.x-c)<ROAD/2-1) lx=c; if(Math.abs(pos.z-c)<ROAD/2-1) lz=c; }
    if(lx!==null&&lz!==null){ const axis=Math.abs(Math.sin(heading))>Math.abs(Math.cos(heading))?'x':'z'; if(lightState(axis)==='r'){ redCool=simTime+5; if(rng()<0.45) addHeat(1,'You ran a red light'); } } } }
function polSiren(nearest){ if(sfx.ctx&&!siren){ const C=sfx.ctx,o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain(); o.type='square'; f.type='lowpass'; f.frequency.value=1800; g.gain.value=0; o.connect(f); f.connect(g); g.connect(sfx.master); o.start(); siren={o,g}; }
  if(siren){ const t=sfx.ctx.currentTime; siren.o.frequency.setTargetAtTime(760+260*Math.sin(simTime*5),t,0.02); siren.g.gain.setTargetAtTime(wanted&&!indoor&&!sfx.muted?clamp(1-nearest/160,0,1)*0.05:0,t,0.1); } }
function polUpdate(dt){ navBuild(); polRedLight();
  let nearest=1e9;
  if(!wanted){ if(POL.lastWanted){ POL.lkp=null; POL.contact=false; POL.report=null; $('stars').style.opacity=''; } POL.lastWanted=0; polSiren(nearest); return; }
  if(!POL.lastWanted&&!POL.lkp){ POL.lkp={x:FX,z:FZ,vx:0,vz:0,t:simTime}; POL.lastSeen=simTime; }
  POL.lastWanted=wanted;
  const want=Math.min(3,wanted);
  if(!indoor){
    while(COPS.length<want) COPS.push(makeCop());
    let lead=null;
    COPS.forEach((c,i)=>{ if(i>=want){ c.active=false; c.g.visible=false; return; }
      if(!c.active){ if(simTime<(c.respawnT||0)||!copSpawn(c)) return; }
      if(!c.hd) copInitBody(c,c.x,c.z,c.h||0,c.v||0);
      const d=Math.hypot(FX-c.vis.x,FZ-c.vis.z); if(d>340&&!c.sees&&!polInView(c.vis.x,c.vis.z)){ copSpawn(c); if(!c.active) return; }
      // other patrol units in the area join the search: a car searching far from everything hands over to one nearer
      // (it is placed out of sight and, like the others, only knows where you were last seen)
      else if(!POL.contact&&c.mode==='search'&&!c.dis&&d>230&&POL.lkp&&Math.hypot(c.vis.x-POL.lkp.x,c.vis.z-POL.lkp.z)>150&&simTime>(c.reT||0)&&!polInView(c.vis.x,c.vis.z)){ c.reT=simTime+25; copSpawn(c); if(!c.active) return; }
      copUpdate(c,i,dt,lead); if(i===0) lead=c; copDraw(c);
      if(!c.dis) nearest=Math.min(nearest,Math.hypot(FX-c.vis.x,FZ-c.vis.z)); });
    // the radio: if any of them can see you, they all know where you are
    const seen=COPS.some(c=>c.active&&!c.dis&&c.sees)||OFFICERS.some(o=>!o.dead&&o.sees);
    if(seen){ if(!POL.contact&&simTime-POL.msgT>8){ POL.msgT=simTime; showToast('The police have spotted you',1400); } POL.contact=true; POL.lastSeen=simTime; POL.lkp={x:FX,z:FZ,vx:onFoot?0:vel.x,vz:onFoot?0:vel.z,t:simTime}; POL.searched=false; }
    else if(POL.contact&&simTime-POL.lastSeen>1.5){ POL.contact=false; if(simTime-POL.lostMsgT>10){ POL.lostMsgT=simTime; showToast('They lost sight of you. Stay out of sight',1800); } }
    // getting caught: a police car stopped next to you, with you stopped or on foot
    let bust=false; for(const c of COPS){ if(!c.active||c.dis||!c.sees) continue; if(Math.hypot(FX-c.vis.x,FZ-c.vis.z)<7&&Math.abs(c.vF)<3&&(onFoot||speedAbs<2.5)) bust=true; }
    if(bust){ bustT+=dt; if(bustT>2.5&&!fading) busted(); } else bustT=Math.max(0,bustT-dt);
  } else if(POL.contact){ POL.contact=false; }
  // escape: nobody has seen you for long enough (more stars, longer)
  const nc=simTime-POL.lastSeen; lostT=POL.contact?0:nc;
  $('stars').style.opacity=POL.contact?'':(((simTime*2)|0)%2?'0.45':'0.8');
  // ...and they've already checked where you were last seen, or you're well away from it
  if(POL.lkp&&!POL.searched&&((POL.chk=(POL.chk||0)+1)%6)===0) for(const c of COPS){ if(!c.active||c.dis) continue; const d=Math.hypot(c.vis.x-POL.lkp.x,c.vis.z-POL.lkp.z); if(d<12||d<45&&polLOS(c.vis.x,c.vis.z,POL.lkp.x,POL.lkp.z)){ POL.searched=true; POL.searchedT=simTime; } }
  const need=10+5*wanted;
  if(!POL.contact&&nc>need&&(POL.searched&&simTime-POL.searchedT>4||nc>need*2)){ setWanted(0); POL.lkp=null; $('stars').style.opacity=''; showToast('You lost the cops',1800); }
  polSiren(nearest); }
updatePolice=function(dt){ if(!PSYS.on) return _updatePoliceOld(dt); let ok=true; sysGuard(PSYS,()=>polUpdate(dt),()=>{ ok=false; }); if(!ok){ for(const c of COPS){ c.hd=null; } _updatePoliceOld(dt); } };
PSYS.off=()=>{ for(const c of COPS){ c.hd=null; } $('stars').style.opacity=''; };

// ---------- officers on foot: they get out of a police car that has stopped near you, not out of thin air ----------
const _updOfficersOld=updateOfficers, _spawnOfficerOld=spawnOfficer;
spawnOfficer=function(){ if(!PSYS.on) return _spawnOfficerOld(); let best=null, bd=60;
  for(const c of COPS){ if(!c.active||c.dis||!c.hd||Math.abs(c.vF)>1.5||(c.out||0)>=2) continue; const d=Math.hypot(c.vis.x-av.x,c.vis.z-av.z); if(d<bd){ bd=d; best=c; } }
  if(!best) return; const side=(best.out||0)%2?1:-1, rx=-Math.cos(best.vh), rz=Math.sin(best.vh);
  let x=best.vis.x+rx*side*1.7, z=best.vis.z+rz*side*1.7; if(insideWall(x,z,1)){ x=best.vis.x-rx*side*1.7; z=best.vis.z-rz*side*1.7; if(insideWall(x,z,1)) return; }
  const P2=makePerson({model:'m_swat'}); scene.add(P2.g); const o={P:P2,x,z,h:best.vh,hp:120,dead:false,deadT:0,atkT:1,car:best,lkT:simTime,seeT:0,sees:false}; attachWeapon(P2,'pistol'); OFFICERS.push(o); best.out=(best.out||0)+1; };
function offRemove(i){ const o=OFFICERS[i]; scene.remove(o.P.g); if(o.car&&o.car.out>0) o.car.out--; OFFICERS.splice(i,1); }
updateOfficers=function(dt){ if(!PSYS.on) return _updOfficersOld(dt);
  const want=(wanted>0&&onFoot&&!indoor&&!HPS.dead&&!RIDE)?Math.min(4,wanted+1):0;
  if(OFFICERS.filter(o=>!o.dead).length<want&&Math.random()<dt*0.8) spawnOfficer();
  for(let i=OFFICERS.length-1;i>=0;i--){ const o=OFFICERS[i];
    if(o.dead){ o.deadT-=dt; o.P.anim(0,dt); if(o.deadT<=0){ scene.remove(o.P.g); OFFICERS.splice(i,1); } continue; }
    const dx=av.x-o.x, dz=av.z-o.z, d=Math.hypot(dx,dz)||1e-3;
    if((o.seeT-=dt)<=0){ o.seeT=0.25; o.sees=!!want&&d<75*(1-0.35*night)*(1-0.4*fogAmt)&&(d<4||polLOS(o.x,o.z,av.x,av.z)); if(o.sees) o.lkT=simTime; }
    const car=o.car&&o.car.active&&!o.car.dis?o.car:null, back=!want||simTime-o.lkT>15||!car&&simTime-o.lkT>6;
    let tx,tz,sp=0;
    if(back){ if(!car||d>60&&!polInView(o.x,o.z)){ offRemove(i); continue; } tx=car.vis.x; tz=car.vis.z; if(Math.hypot(tx-o.x,tz-o.z)<2.2){ offRemove(i); continue; } sp=3.2; }
    else if(o.sees){ tx=av.x; tz=av.z; }
    else { tx=POL.lkp?POL.lkp.x:o.x; tz=POL.lkp?POL.lkp.z:o.z; if(Math.hypot(tx-o.x,tz-o.z)>1.5) sp=4.2; }
    const ex=tx-o.x, ez=tz-o.z, ed=Math.hypot(ex,ez)||1e-3; o.h=angLerp(o.h,Math.atan2(ex,ez),1-Math.exp(-8*dt));
    const shoot=wanted>=2;
    if(!back&&o.sees){ if(shoot?d>13:d>1.2) sp=5.0;
      else { o.atkT-=dt; if(o.atkT<=0){ if(shoot){ o.atkT=R1(0.8,1.3); o.P.gesture('Gun_Shoot',0.4); gunSound(true); const hit=Math.random()<0.5; tracer(o.x,1.35+footY(o.x,o.z),o.z,av.x+(hit?0:R1(-1.5,1.5)),av.y+1.2,av.z+(hit?0:R1(-1.5,1.5))); if(hit) hurtPlayer(6,1); }
        else { o.atkT=1.2; o.P.gesture('Punch_Right',0.7); PEND.push({t:0.25,fn:()=>{ if(Math.hypot(av.x-o.x,av.z-o.z)<1.7) hurtPlayer(5,1); }}); } } } }
    if(sp){ o.x+=ex/ed*sp*dt; o.z+=ez/ed*sp*dt; for(const b of walkNear(o.x,o.z,1)){ const hh=pushOut(o.x,o.z,0.35,b); if(hh){ o.x+=hh.x; o.z+=hh.z; } } }
    if(!isFinite(o.x)||!isFinite(o.z)){ offRemove(i); continue; }
    o.P.g.position.set(o.x,footY(o.x,o.z),o.z); o.P.g.rotation.y=o.h; o.P.anim(sp,dt); }
  const close=OFFICERS.some(o=>!o.dead&&o.sees&&Math.hypot(av.x-o.x,av.z-o.z)<1.6);
  if(close&&wanted===1&&atkCool<=0&&onFoot){ bustNear+=dt; if(bustNear>2.5&&!fading){ bustNear=0; clearOfficers(); for(const c of COPS) c.out=0; busted(); } } else bustNear=0; };
