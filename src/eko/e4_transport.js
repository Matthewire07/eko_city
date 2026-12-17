// =====================================================================
// EKO CITY: transport (Phase 4)
// - A road graph built from Eko's road pieces and bridges.
// - Traffic on it, recycled around the player: cars, SUVs, taxis, vans,
//   pickups, trucks and tankers, danfos (yellow minibuses that stop
//   anywhere to pick people up), kekes (tricycles) and okadas (motorbike
//   taxis). Kekes and okadas keep to their zones: never on expressways or
//   bridges, never on the island's main districts (Lekki side streets
//   are the exception for kekes).
// - A BRT line from the Interchange over Carter Bridge to Lekki Gate, on
//   its own inner lane with stations in the middle of the road.
// - Danfo parks: board a waiting danfo, choose where to go, pay the
//   conductor, ride (or doze off), get down on the way ("Owa o!").
// - Lagoon ferry between two jetties; canoes on the lagoon.
// - Police in Eko City spawn on Eko's roads (Port Lumen's grid is not
//   used here), and there are no phantom red lights.
// Player rules: the BRT lane is for buses (fine), and okadas are banned
// on expressways, bridges and the island (fine for riding your motorbike
// there). All dialogue lines here are for the developer to review.
// =====================================================================
const TR_FAM={luxury:'mod',towers:'mod',estate:'mod'}; for(const k in PL_RECIPE) TR_FAM[k]=PL_RECIPE[k].fam;
function trFam(x,z){ const d=districtAt(x,z); return d?(TR_FAM[d.style]||d.style):null; }   // low, dev, mod, port, airport, stilts (ignores ?newlook=0)
let TR_SMALL=LITE||quality==='low';

// ---------------- road graph ----------------
const RG={N:[],E:[],cell:new Map(),ecell:new Map(),main:0,cum:[],tot:0};
const RG_RANK={loc:1,art:2,exp:3,bridge:3}, RG_SPEED={loc:9,art:14,exp:19,bridge:17};
function rgNode(x,z){ const ci=Math.floor(x/16), cj=Math.floor(z/16);
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const l=RG.cell.get((ci+i)+','+(cj+j)); if(l) for(const n of l) if(Math.abs(RG.N[n].x-x)<3&&Math.abs(RG.N[n].z-z)<3) return n; }
  const n=RG.N.length; RG.N.push({i:n,x,z,e:[],R:0,hold:new Map(),comp:-1}); const k=ci+','+cj; if(!RG.cell.has(k)) RG.cell.set(k,[]); RG.cell.get(k).push(n); return n; }
function rgEdge(a,b,cls,w,br){ if(a===b) return; const A=RG.N[a], B=RG.N[b], len=Math.hypot(B.x-A.x,B.z-A.z); if(len<2) return;
  for(const e of A.e){ const E=RG.E[e]; if((E.a===a&&E.b===b)||(E.a===b&&E.b===a)) return; }
  const i=RG.E.length, mx=(A.x+B.x)/2, mz=(A.z+B.z)/2, d=districtAt(mx,mz);
  const lanes=cls==='loc'?[w>=11?w*0.2:1.3]:cls==='exp'?[w*0.15,w*0.36]:[w*0.2,w*0.38];
  RG.E.push({i,a,b,len,ux:(B.x-A.x)/len,uz:(B.z-A.z)/len,cls,w,br:!!br,rank:RG_RANK[cls]||1,fam:br?'bridge':trFam(mx,mz),dist:d?d.id:null,mx,mz,lanes,blk:[[false,false],[false,false]],brt:false,ok:true});
  A.e.push(i); B.e.push(i); A.R=Math.max(A.R,w/2); B.R=Math.max(B.R,w/2); }
function ekoRoadGraph(){
  const H=[],V=[];
  for(const r of ROADS){ if(r.cls==='plaza') continue; const L=r.horiz?{c:(r.z0+r.z1)/2,a:r.x0,b:r.x1}:{c:(r.x0+r.x1)/2,a:r.z0,b:r.z1}; L.w=r.w; L.cls=r.cls; L.ts=[]; (r.horiz?H:V).push(L); }
  for(const h of H) for(const v of V){ const X=v.c, Z=h.c; if(X<h.a-v.w/2-1||X>h.b+v.w/2+1||Z<v.a-h.w/2-1||Z>v.b+h.w/2+1) continue; h.ts.push(X); v.ts.push(Z); }
  const lay=(L,horiz)=>{ const t=L.ts.slice(); for(const end of [L.a,L.b]) if(!t.some(q=>Math.abs(q-end)<Math.max(6,L.w*0.6))) t.push(end);
    t.sort((p,q)=>p-q); const u=[]; for(const q of t) if(!u.length||q-u[u.length-1]>2) u.push(q);
    let prev=null; for(const q of u){ const n=horiz?rgNode(q,L.c):rgNode(L.c,q); if(prev!==null) rgEdge(prev,n,L.cls,L.w,false); prev=n; } };
  for(const h of H) lay(h,true); for(const v of V) lay(v,false);
  const nearest=(x,z)=>{ let best=-1,bd=900; for(const n of RG.N){ const d=(n.x-x)**2+(n.z-z)**2; if(d<bd){ bd=d; best=n.i; } } return best>=0?best:rgNode(x,z); };
  for(const b of BRIDGES) rgEdge(nearest(b.ax,b.az),nearest(b.bx,b.bz),'bridge',b.w,true);
  // connected parts: traffic spawns only on the biggest one
  let best=0, bc=-1, comp=0; for(const n of RG.N){ if(n.comp>=0) continue; const st=[n.i]; n.comp=comp; let cnt=0;
    while(st.length){ const k=st.pop(); cnt++; for(const e of RG.N[k].e){ const E=RG.E[e], o=E.a===k?E.b:E.a; if(RG.N[o].comp<0){ RG.N[o].comp=comp; st.push(o); } } }
    if(cnt>best){ best=cnt; bc=comp; } comp++; }
  RG.main=bc;
  // edge lookup grid (for "which road am I on")
  for(const E of RG.E){ const A=RG.N[E.a]; for(let s=-2;s<=E.len+22;s+=10) for(const o of [-E.w/2-1,0,E.w/2+1]){ const t=Math.min(s,E.len+2), x=A.x+E.ux*t-E.uz*o, z=A.z+E.uz*t+E.ux*o, k=Math.floor(x/40)+','+Math.floor(z/40); if(!RG.ecell.has(k)) RG.ecell.set(k,new Set()); RG.ecell.get(k).add(E.i); } }
}
// point on a directed edge: s metres from its start, off metres to the right of travel
function rgPt(E,dir,s,off,out){ const A=RG.N[dir>0?E.a:E.b], ux=E.ux*dir, uz=E.uz*dir; out.x=A.x+ux*s-uz*off; out.z=A.z+uz*s+ux*off; return out; }
// which edge is at (x,z): {E,s,lat} (lat > 0 = right of the a->b direction)
function rgAt(x,z){ const l=RG.ecell.get(Math.floor(x/40)+','+Math.floor(z/40)); if(!l) return null; let best=null;
  for(const i of l){ const E=RG.E[i], A=RG.N[E.a], dx=x-A.x, dz=z-A.z, s=dx*E.ux+dz*E.uz; if(s<-2||s>E.len+2) continue; const lat=-dx*E.uz+dz*E.ux;
    if(Math.abs(lat)<=E.w/2&&(!best||Math.abs(lat)<Math.abs(best.lat))) best={E,s,lat}; } return best; }
// lanes that run into something solid (stalls, parked danfos, toll gate pillars...) are marked and avoided
function rgCheckLanes(){ const p={x:0,z:0};
  for(const E of RG.E){ if(E.br) continue;
    for(const dir of [1,-1]) E.lanes.forEach((off,li)=>{ let bad=false;
      for(let s=2;s<E.len-2&&!bad;s+=2.5) for(const o of [-1.05,0,1.05]){ rgPt(E,dir,s,off+o,p); if(insideBlocker(p.x,p.z,1)||insideWall(p.x,p.z,1)){ bad=true; break; } }
      E.blk[dir>0?0:1][li]=bad; });
    E.ok=E.lanes.some((_,li)=>!E.blk[0][li])&&E.lanes.some((_,li)=>!E.blk[1][li]); }
  RG.cum=[]; RG.tot=0; for(const E of RG.E){ if(E.ok&&RG.N[E.a].comp===RG.main) RG.tot+=E.len; RG.cum.push(RG.tot); }
}
function rgRandomEdge(){ const r=Math.random()*RG.tot; let lo=0,hi=RG.cum.length-1; while(lo<hi){ const m=(lo+hi)>>1; if(RG.cum[m]<r) lo=m+1; else hi=m; } return RG.E[lo]; }
// shortest path between nodes; ok(E) limits which roads may be used. Returns [{e,dir}] or null
function rgPath(from,to,ok){ const n=RG.N.length, dist=new Float64Array(n).fill(Infinity), prev=new Int32Array(n).fill(-1), done=new Uint8Array(n); dist[from]=0; const Q=[from];
  while(Q.length){ let bi=0; for(let i=1;i<Q.length;i++) if(dist[Q[i]]<dist[Q[bi]]) bi=i; const k=Q[bi]; Q[bi]=Q[Q.length-1]; Q.pop(); if(done[k]) continue; done[k]=1; if(k===to) break;
    for(const e of RG.N[k].e){ const E=RG.E[e]; if(ok&&!ok(E)) continue; const o=E.a===k?E.b:E.a, d=dist[k]+E.len; if(d<dist[o]){ dist[o]=d; prev[o]=e; Q.push(o); } } }
  if(!isFinite(dist[to])) return null; const out=[]; let k=to; while(k!==from){ const E=RG.E[prev[k]], o=E.a===k?E.b:E.a; out.push({e:E.i,dir:E.a===o?1:-1}); k=o; } return out.reverse(); }

// ---------------- vehicle kinds ----------------
function trBake(fn){ const B=new Batcher(0); fn(B); const items=[]; let n=0; for(const b of B.map.values()){ items.push(...b.items); n+=b.count; } return mergeItems(items,n); }
function trPerson(B,x,y,z,ry,shirt,helmet){ const [fx,fz]=rot(ry,0,0.18);
  put('lam','box',shirt,x,y+0.32,z,0.44,0.56,0.26,ry,0,0,B); put('lam','box','#4a3022',x,y+0.74,z,0.22,0.24,0.22,ry,0,0,B);
  if(helmet) put('lam','box',helmet,x,y+0.84,z,0.28,0.16,0.3,ry,0,0,B);
  put('lam','box','#2b3340',x+fx,y+0.02,z+fz,0.4,0.16,0.5,ry,0,0,B); }
function trDanfo(B){ const Y='#f0b415';
  put('lam','box',Y,0,1.12,0,1.95,1.3,4.7,0,0,0,B); put('lam','box','#2a3036',0,2.0,0,1.97,0.55,4.3,0,0,0,B); put('lam','box',Y,0,2.34,0,1.9,0.14,4.6,0,0,0,B);
  put('lam','box','#151515',0,1.2,0,1.99,0.12,4.72,0,0,0,B); put('lam','box','#151515',0,1.42,0,1.99,0.06,4.72,0,0,0,B);   // the two black stripes
  put('lam','box','#2a3036',0,1.95,2.36,1.8,0.6,0.06,0,0,0,B); put('lam','box','#d9d6cc',0,0.62,2.36,1.9,0.22,0.12,0,0,0,B);
  put('lam','box','#1f1f1f',-0.99,1.55,0.6,0.04,1.5,0.9,0,0,0,B);   // open sliding door on the kerb side
  trPerson(B,-1.12,0.55,0.6,-HP,'#7a2e2e');                          // the conductor hanging at the door
  put('lam','box','#5a4a3a',0,2.5,-0.3,1.6,0.18,2.4,0,0,0,B); put('lam','box','#2d5a8a',0.3,2.72,-0.6,0.9,0.28,1.1,0,0,0,B);   // load on the roof rack
  plWheels(B,0,0,0,4.7,1.7,0.36); }
// kekes and okadas use the supplied keke and Honda models with baked riders (p18_rides.js) when they loaded; the box versions otherwise
function trRide(B,model,riders,c){ if(typeof ridePut!=='function') return false; const lod=TR_SMALL?'lo':'hi'; if(!rideGeo(model,lod,c)||!rideGeo(riders,lod)) return false; ridePut(B,model,lod,c,0,0,0,0); ridePut(B,riders,lod,null,0,0,0,0); return true; }
function trKeke(B,c,pax){ if(trRide(B,'keke',pax?'r_keke2':'r_keke',c)) return; plKeke(B,0,0,0,c); trPerson(B,0,0.55,0.55,0,'#2e5e8a'); if(pax) trPerson(B,0.3,0.5,-0.55,0,'#b8563a'); }
function trOkada(B,c,pax){ if(trRide(B,'honda',pax?'r_okada2':'r_okada',c)) return; plOkada(B,0,0,0,c); trPerson(B,0,0.75,0.05,0,'#d9a21b','#c0392b'); if(pax) trPerson(B,0,0.78,-0.45,0,'#3f6b4f'); }
function trTruck(B,tank){
  put('lam','box','#ffffff',0,1.6,2.9,2.4,2.0,1.9,0,0,0,B); put('lam','box','#2a3036',0,2.05,3.86,2.2,0.8,0.05,0,0,0,B); put('lam','box','#2b2b2b',0,0.75,0,1.4,0.35,7.6,0,0,0,B);
  if(tank){ put('lam','cyl','#e6e6e2',0,2.05,-1.0,2.2,5.6,2.2,0,HP,0,B); put('lam','box','#c0392b',0,2.05,-1.0,2.24,0.3,5.0,0,0,0,B); }
  else { put('lam','box','#ffffff',0,2.25,-1.0,2.5,2.6,5.8,0,0,0,B); for(let k=-3;k<=3;k++) put('lam','box','#d6d6d6',0,2.25,-1.0+k*0.8,2.54,2.4,0.08,0,0,0,B); }
  for(const z of [2.9,-1.6,-3.0]) for(const s of [-1,1]) plWheel(B,s*1.05,0.5,z,0,0.5,0.4); }
// on Low quality (and phone Lite mode) traffic cars use the simple box bodies instead of the detailed models (about 300 triangles instead of 2,400-4,300)
const trVP=(type,c)=>vparts(TR_SMALL?Object.assign({},VEH[type],{model:null}):VEH[type],c,true,true);
const TRK={   // kind -> look and behaviour. veh: the game vehicle type you get if you carjack it (none for the Lagos-only kinds)
  car:   {veh:'coupe', geo:()=>trVP('coupe','#ffffff'),mat:'phong',cols:CARCOL,v:[11,16]},
  suv:   {veh:'offroad',geo:()=>trVP('offroad','#ffffff'),mat:'phong',cols:['#1d1f22','#f2f0ea','#6c7a89','#2a2c30','#c9c3b4','#3d4b5a'],v:[11,16]},
  taxi:  {veh:'taxi', geo:()=>trVP('taxi','#f2c418'),mat:'phong',v:[11,15]},
  van:   {veh:'van', geo:()=>trVP('van','#ffffff'),mat:'phong',cols:['#f2f0ea','#c9c3b4','#3a7ca5','#9a2a2a','#e8e8e8'],v:[10,14]},
  pickup:{veh:'pickup',geo:()=>trVP('pickup','#ffffff'),mat:'phong',cols:['#f2f0ea','#3f6b3a','#9a2a2a','#2f4a6b'],v:[10,14]},
  danfo: {geo:()=>trBake(trDanfo),len:4.7,wid:2.0,v:[10,15]},
  brt:   {geo:()=>vparts(VEH.bus,'#1f56b8',true,true),mat:'phong',len:11,wid:2.5,v:[11,13]},
  truck: {geo:()=>trBake(B=>trTruck(B,false)),len:8.2,wid:2.5,cols:['#b03a2e','#2b4f8a','#3d6b4f','#c9a227','#e8e8e8','#7a3b2e','#2f7d7a'],v:[8,12]},
  tanker:{geo:()=>trBake(B=>trTruck(B,true)),len:8.2,wid:2.5,cols:['#f2f0ea','#d9a13b','#2b4f8a'],v:[8,11]},
  keke:  {geo:()=>trBake(B=>trKeke(B,'#f2c418',false)),len:2.6,wid:1.25,v:[7,10]},
  keke2: {geo:()=>trBake(B=>trKeke(B,'#e8bd1c',true)),len:2.6,wid:1.25,v:[7,10]},
  okada: {geo:()=>trBake(B=>trOkada(B,'#b03a2e',false)),len:2.1,wid:0.8,v:[9,14]},
  okada2:{geo:()=>trBake(B=>trOkada(B,'#1f1f1f',true)),len:2.1,wid:0.8,v:[9,13]},
};
const TR_SLOW={truck:1,tanker:1,keke:1,keke2:1,danfo:1,brt:1};
// which kinds may use a road
function trAllowed(kind,E){ const f=E.fam;
  if(kind==='brt') return E.brt;
  if(kind[0]==='o') return E.cls!=='exp'&&!E.br&&(f==='low'||f==='dev'||f==='port');
  if(kind[0]==='k') return E.cls!=='exp'&&!E.br&&(f==='low'||f==='dev'||(E.cls==='loc'&&E.dist==='lekki'));
  if(kind==='truck'||kind==='tanker') return E.cls!=='loc'||f==='port'||E.dist==='agege'||E.dist==='oyingbo';
  if(kind==='danfo') return !(E.cls==='loc'&&f==='mod');
  return true; }
// what spawns on a road, by road class and district
function trMix(E){ const f=E.fam, port=E.dist==='apapa'||(E.mx<-560&&E.mz>-100);
  if(E.cls==='exp'||E.br) return port?{car:20,truck:30,tanker:12,danfo:12,van:8,suv:6}:{car:36,suv:12,taxi:6,van:10,pickup:5,danfo:20,truck:8,tanker:3};
  if(E.cls==='art'){ if(f==='mod') return {car:34,suv:30,taxi:6,van:6,danfo:12,truck:3};
    return port?{car:16,truck:30,tanker:12,danfo:10,van:6,okada:6}:{car:28,suv:8,taxi:5,van:8,pickup:5,danfo:20,truck:5,tanker:2,keke:7,keke2:4,okada:6,okada2:4}; }
  if(f==='low') return {car:14,van:4,pickup:6,danfo:7,keke:14,keke2:10,okada:16,okada2:12,truck:E.dist==='agege'?4:0};
  if(f==='dev') return {car:30,suv:8,van:6,pickup:3,danfo:6,keke:9,keke2:6,okada:8,okada2:6};
  if(f==='mod') return {car:34,suv:36,taxi:5,van:5,keke:E.dist==='lekki'?6:0};
  if(f==='port') return {truck:30,tanker:10,car:10,van:6,okada:6};
  return {car:30,suv:10,taxi:8,van:6}; }
// on Low quality some look-alike kinds share one mesh (one draw call fewer each)
const TR_LOWKIND={keke2:'keke',okada2:'okada',tanker:'truck',taxi:'car'};
function trKind(k){ return k&&TR_SMALL&&TR_LOWKIND[k]||k; }
function wPick(m){ let t=0; for(const k in m) t+=m[k]; let r=Math.random()*t; for(const k in m){ r-=m[k]; if(r<=0) return k; } return null; }

// ---------------- the fleet ----------------
const TRF={list:[],mesh:{},cap:0,dummy:new T.Object3D(),pool:0,brt:[],t:0};
// instanced meshes get their own materials (sharing the city's materials between instanced and plain meshes confuses three r128's shader cache)
const TR_MAT={lam:M.lam.clone(),phong:M.phong.clone()};
function trInst(g,mat,n){ const m=new T.InstancedMesh(g,mat,n); m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3); return m; }
function trMeshes(){ TRF.cap=(TR_SMALL?22:40)+14;
  for(const k in TRK){ const K=TRK[k]; const g=K.geo(); const m=trInst(g,K.mat==='phong'?TR_MAT.phong:TR_MAT.lam,TRF.cap); m.count=0; m.frustumCulled=false; m.castShadow=!TR_SMALL; m.receiveShadow=false; m.name='traffic'; scene.add(m); TRF.mesh[k]=m;
    if(!K.len){ const d=VEH[K.veh]; K.len=d.len; K.wid=d.wid; } } }
// switching quality swaps the traffic's bodies (models or simple boxes) and shadows
{ const _sq=setQuality; setQuality=function(q){ _sq(q); const small=LITE||quality==='low'; if(small===TR_SMALL||!TRF.cap) return; TR_SMALL=small;
    for(const k of ['car','suv','taxi','van','pickup','keke','keke2','okada','okada2']){ const m=TRF.mesh[k]; if(!m) continue; m.geometry=TRK[k].geo(); }
    for(const k in TRF.mesh) if(k[0]!=='_') TRF.mesh[k].castShadow=!small; }; }
function trNewVeh(kind){ const K=TRK[kind], def=K.veh?VEH[K.veh]:{len:K.len,wid:K.wid};
  const color=K.cols?pick(K.cols):'#ffffff', len=K.len, wid=K.wid;
  const circ=len>6?[-len*0.36,-len*0.12,len*0.12,len*0.36]:len<2.5?[0]:[-len*0.27,len*0.27];
  return {kind,type:K.veh||kind,def,color,c:col(color),mesh:TRF.dummy,len,wid,circ,e:0,dir:1,s:0,li:0,off:0,v:0,vmax:R1(K.v[0],K.v[1]),cur:new T.Vector3(),vis:new T.Vector3(),vh:0,y:0,pitch:0,
    next:null,held:-1,relS:0,wait:0,stuck:0,honk:0,stopAt:-1,dwell:0,noJack:!K.veh,route:null,talk:0}; }
function trLane(ai){ const E=RG.E[ai.e], bl=E.blk[ai.dir>0?0:1], L=E.lanes; let li;
  if(L.length===1) li=0; else if(ai.kind==='brt') li=0; else if(E.brt) li=1; else if(TR_SLOW[ai.kind]||ai.kind[0]==='o') li=1; else li=Math.random()<0.5?0:1;
  if(bl[li]&&L.length>1&&!bl[1-li]&&!(E.brt&&ai.kind!=='brt')) li=1-li; ai.li=li; ai.off=L[li]; }
function trChooseNext(ai){
  if(ai.route){ const R=ai.route; ai.next=R.path[R.k+1]||null; return; }
  const E=RG.E[ai.e], node=ai.dir>0?E.b:E.a, N=RG.N[node], opts=[];
  for(const e of N.e){ if(e===ai.e) continue; const F=RG.E[e]; if(!F.ok||!trAllowed(ai.kind,F)) continue; const dir=F.a===node?1:-1, dot=F.ux*dir*E.ux*ai.dir+F.uz*dir*E.uz*ai.dir;
    let w=1+(dot>0.9?1.6:0)+(F.rank>=E.rank?1:0)*(ai.kind==='truck'||ai.kind==='tanker'?3:1); if(F.cls==='loc'&&E.cls!=='loc') w*=ai.kind[0]==='o'||ai.kind[0]==='k'?1:0.5; opts.push([w,{e,dir}]); }
  if(!opts.length){ ai.next={e:ai.e,dir:-ai.dir,uturn:true}; return; }
  let t=0; for(const o of opts) t+=o[0]; let r=Math.random()*t; for(const o of opts){ r-=o[0]; if(r<=0){ ai.next=o[1]; return; } } ai.next=opts[0][1]; }
function trPlace(ai,E,dir,s){ ai.e=E.i; ai.dir=dir; ai.s=s; trLane(ai); rgPt(E,dir,s,ai.off,ai.cur); ai.vis.copy(ai.cur); ai.vh=Math.atan2(E.ux*dir,E.uz*dir); ai.y=groundH(ai.vis.x,ai.vis.z); ai.v=ai.vmax*0.6; ai.next=null; ai.held=-1; ai.stuck=0; ai.wait=0; ai.dwell=0; ai.stopAt=-1; trChooseNext(ai); }
// a random spot on the roads between rMin and rMax from the player, out of the camera's view when close
const _tp={x:0,z:0};
function trSpot(rMin,rMax,kind){ const cf=camera.getWorldDirection(_v3);
  for(let k=0;k<40;k++){ const E=rgRandomEdge(); if(!E) return null; const dir=Math.random()<0.5?1:-1, s=R1(4,Math.max(5,E.len-4)); rgPt(E,dir,s,E.lanes[0],_tp);
    const d=Math.hypot(_tp.x-FX,_tp.z-FZ); if(d<rMin||d>rMax) continue;
    if(d<160){ const ex=_tp.x-camera.position.x, ez=_tp.z-camera.position.z, el=Math.hypot(ex,ez)||1; if((ex*cf.x+ez*cf.z)/el>0.45) continue; }
    if(TRF.list.some(o=>Math.abs(o.cur.x-_tp.x)<14&&Math.abs(o.cur.z-_tp.z)<14)) continue;
    const kk=kind||trKind(wPick(trMix(E))); if(!kk||!trAllowed(kk,E)) continue; return {E,dir,s,kind:kk,taxi:!kind&&TR_SMALL&&kk==='car'&&Math.random()<0.15}; } return null; }
// a spot further down the road the camera looks along (so the street in front of you has traffic)
function trSpotAhead(target){ const r=rgAt(FX,FZ); if(!r) return null; const cf=camera.getWorldDirection(_v3); let cur=r.E, cd=(cur.ux*cf.x+cur.uz*cf.z)>=0?1:-1, acc=-(cd>0?r.s:cur.len-r.s);
  for(let g=0;g<24;g++){ if(acc+cur.len>=target){ const t=target-acc, d2=Math.random()<0.5?cd:-cd, s=d2===cd?t:cur.len-t; rgPt(cur,d2,s,cur.lanes[0],_tp);
      if(!cur.ok||RG.N[cur.a].comp!==RG.main||TRF.list.some(o=>Math.abs(o.cur.x-_tp.x)<14&&Math.abs(o.cur.z-_tp.z)<14)) return null; const kk=trKind(wPick(trMix(cur))); if(!kk||!trAllowed(kk,cur)) return null; return {E:cur,dir:d2,s,kind:kk}; }
    acc+=cur.len; const node=cd>0?cur.b:cur.a; let nx=null; for(const e of RG.N[node].e){ if(e===cur.i) continue; const F=RG.E[e], fd=F.a===node?1:-1; if(F.ux*fd*cur.ux*cd+F.uz*fd*cur.uz*cd>0.9){ nx=F; cd=fd; break; } } if(!nx) return null; cur=nx; } return null; }
function trInView(x,z){ const cf=camera.getWorldDirection(_v3), ex=x-camera.position.x, ez=z-camera.position.z, el=Math.hypot(ex,ez)||1; return (ex*cf.x+ez*cf.z)/el>0.45; }
function trSpawn(ai,rMin,rMax){ const sp=(Math.random()<0.45&&trSpotAhead(R1(130,210)))||trSpot(rMin,rMax); if(!sp) return null; const v=ai&&ai.kind===sp.kind?ai:trNewVeh(sp.kind); if(sp.taxi){ v.color='#f2c418'; v.c=col(v.color); } trPlace(v,sp.E,sp.dir,sp.s); return v; }
function trDensity(){ const h=tod*24; return h<5||h>23?0.45:h<6.5||h>21?0.7:(h>7&&h<9.5)||(h>16.5&&h<19.5)?1:0.85; }
function ekoTrafficInit(){
  trMeshes(); trLightsInit(); TRF.pool=TR_SMALL?22:40;
  for(let k=0;k<TRF.pool;k++){ const v=trSpawn(null,25,190); if(v){ TRF.list.push(v); AIS.push(v); } }
  trBRTInit(); trParksInit(); }
function trRelease(ai){ if(ai.held>=0){ RG.N[ai.held].hold.delete(ai); ai.held=-1; } }
function trTryLock(ai,node){ const N=RG.N[node], E=RG.E[ai.e], nx=ai.next?RG.E[ai.next.e]:E;
  const straight=ai.next&&!ai.next.uturn&&Math.abs(nx.ux*E.ux+nx.uz*E.uz)>0.9, axis=Math.abs(E.ux)>Math.abs(E.uz)?'x':'z';
  for(const [o,ax] of N.hold){ if(TRF.list.indexOf(o)<0&&TRF.brt.indexOf(o)<0){ N.hold.delete(o); continue; } if(Math.hypot(o.cur.x-N.x,o.cur.z-N.z)>N.R+o.len+8){ N.hold.delete(o); if(o.held===node) o.held=-1; continue; } if(!(straight&&ax===axis)) return false; }
  N.hold.set(ai,straight?axis:'turn'); ai.held=node; return true; }
const _f2=new T.Vector3();
function trStep(ai,dt,others){
  const E=RG.E[ai.e], fx=E.ux*ai.dir, fz=E.uz*ai.dir, rx=-fz, rz=fx;
  let target=Math.min(ai.vmax,RG_SPEED[E.cls]*(ai.kind[0]==='o'?1.15:1));
  if(ai.dwell>0){ ai.dwell-=dt; target=0; if(ai.dwell<=0){ ai.stopAt=-1; if(ai.onDwellEnd) ai.onDwellEnd(ai); } }
  else if(ai.stopAt>=0){ const g=ai.stopAt-ai.s; if(g<=0.4){ target=0; if(ai.v<0.6){ ai.dwell=ai.dwellFor||R1(4,8); ai.dwellFor=0; if(ai.onDwellStart) ai.onDwellStart(ai); } } else target=Math.min(target,Math.max(1.2,g*0.7)); }
  // junction ahead: wait for it to clear (straight-on traffic on the same road can share it)
  const node=ai.dir>0?E.b:E.a, N=RG.N[node], dNode=E.len-ai.s;
  if(N.e.length>2&&ai.held!==node){ const stopD=N.R+ai.len/2+1.2;
    if(dNode<stopD+12){ if(!trTryLock(ai,node)){ ai.wait+=dt; if(ai.wait>7){ trRelease(ai); N.hold.set(ai,'turn'); ai.held=node; } else target=Math.min(target,Math.max(0,(dNode-stopD)*1.2)); } else ai.wait=0; } }
  if(ai.next&&ai.next.uturn&&dNode<8) target=Math.min(target,2.5);
  // whatever is ahead in this lane
  for(const o of others){ if(o.ai===ai) continue; const ex=o.x-ai.cur.x, ez=o.z-ai.cur.z, along=ex*fx+ez*fz; if(along<=0||along>30) continue;
    if(Math.abs(o.y-ai.y)>2) continue; if(Math.abs(ex*rx+ez*rz)>(ai.wid+o.wid)/2) continue; const gap=along-(ai.len+o.len)/2; target=Math.min(target,Math.max(0,(gap-2.2)*1.3));
    if(o.player&&gap<8&&speedAbs<1.5&&simTime-ai.honk>5){ ai.honk=simTime; if(Math.hypot(ex,ez)<35) sfx.honk(); } }
  ai.v+=(target-ai.v)*Math.min(1,dt*(target<ai.v?4:1.2)); if(ai.v<0.3) ai.stuck+=dt; else ai.stuck=0;
  ai.s+=ai.v*dt;
  if(ai.held>=0&&ai.held!==node&&ai.s>ai.relS) trRelease(ai);
  for(let g=0;g<4;g++){ const old=RG.E[ai.e], nx=ai.next, ut=nx&&nx.uturn; if(!(ai.s>=old.len||(ut&&ai.s>=old.len-4))) break;
    const over=Math.max(0,ai.s-old.len), nd=ai.dir>0?old.b:old.a;
    if(!nx){ ai.s=old.len; ai.v=0; if(ai.onRouteEnd) ai.onRouteEnd(ai); break; }
    if(ai.route) ai.route.k++;
    const keep=ai.held; ai.e=nx.e; ai.dir=nx.dir; ai.s=ut?Math.max(0,old.len-ai.s):over; trLane(ai); ai.held=keep; ai.relS=RG.N[nd].R+ai.len/2+1; ai.stopAt=-1;
    if(ai.kind==='danfo'&&!ai.route&&RG.E[ai.e].len>45&&Math.random()<0.3) ai.stopAt=R1(14,RG.E[ai.e].len-20);   // informal stop to pick people up
    trChooseNext(ai); if(ut) break; }
  const F=RG.E[ai.e]; rgPt(F,ai.dir,ai.s,ai.off+(ai.stopAt>=0&&(!ai.route||ai.kerb)?Math.min(1.6,F.w/2-ai.off-1.2):0),ai.cur);
  ai.vis.lerp(ai.cur,1-Math.exp(-6*dt)); ai.vh=angLerp(ai.vh,Math.atan2(F.ux*ai.dir,F.uz*ai.dir),1-Math.exp(-5*dt));
  const sx=Math.sin(ai.vh)*2, sz=Math.cos(ai.vh)*2, hf=groundH(ai.vis.x+sx,ai.vis.z+sz), hb=groundH(ai.vis.x-sx,ai.vis.z-sz); ai.y=(hf+hb)/2; ai.pitch=-Math.atan2(hf-hb,4);
}
// the player's car on a raised bridge deck (Port Lumen's crash check only looks at street level)
function trBridgeCrash(){ if(onFoot||y<2.2) return; const d=player.def, r=d.wid*0.56; _f2.set(Math.sin(heading),0,Math.cos(heading));
  for(const ai of AIS){ if(Math.abs(ai.vis.x-pos.x)>12||Math.abs(ai.vis.z-pos.z)>12||Math.abs((ai.y||0)-y)>1.5) continue; const sx=Math.sin(ai.vh), sz=Math.cos(ai.vh), ar=ai.wid*0.56;
    for(const off of [d.len*0.28,-d.len*0.28]) for(const ao of ai.circ){ const dx=pos.x+_f2.x*off-(ai.vis.x+sx*ao), dz=pos.z+_f2.z*off-(ai.vis.z+sz*ao), dd=Math.hypot(dx,dz), rr=r+ar;
      if(dd<rr&&dd>1e-4){ const nx=dx/dd, nz=dz/dd; pos.x+=nx*(rr-dd); pos.z+=nz*(rr-dd); const vn=vel.x*nx+vel.z*nz; if(vn<0){ vel.x-=nx*vn*1.4; vel.z-=nz*vn*1.4; if(-vn>5) impact(-vn); } } } } }
const _om=new T.Matrix4(), _lm=new T.Matrix4();
// head and tail lights at night: two instanced meshes of unlit boxes, placed at each vehicle's nose and tail
function trLightsInit(){ const mk=(c,z)=>{ const B=new Batcher(0); for(const s of [-1,1]) put('lam','box',c,s*0.36,0,z,0.26,0.16,0.06,0,0,0,B); const it=[...B.map.values()][0]; return mergeItems(it.items,it.count); };
  const mat=new T.MeshBasicMaterial({vertexColors:true,fog:true}); for(const [k,c,z] of [['head','#fff3c4',0.5],['tail','#ff2a1e',-0.5]]){ const m=trInst(mk(c,z),mat,TRF.cap+24); m.count=0; m.frustumCulled=false; m.name='traffic'; scene.add(m); TRF.mesh['_'+k]=m; } }
function trLightsDraw(all){ const h=TRF.mesh._head, t=TRF.mesh._tail; if(!h) return; const night=tod<0.27||tod>0.77||weather==='fog'||weather==='rain'; let n=0;
  if(night) for(const ai of all){ if(!ai||ai.hidden||n>=h.instanceMatrix.count) continue; const L=ai.len, Wd=ai.wid, yy=(ai.y||0)+(L>6?1.1:L<2.5?1.0:0.82);
    _e.set(ai.pitch||0,ai.vh,0,'YXZ'); _q.setFromEuler(_e); _om.compose(_p.set(ai.vis.x,yy,ai.vis.z),_q,_s.set(Wd*(L<2.5?0.5:1.2),1,L+0.06)); h.setMatrixAt(n,_om); t.setMatrixAt(n,_om); n++; }
  h.count=t.count=n; h.visible=t.visible=n>0; h.instanceMatrix.needsUpdate=t.instanceMatrix.needsUpdate=true; }
function trDraw(){ const cnt={}; for(const k in TRF.mesh) cnt[k]=0;
  const all=TRF.list.concat(TRF.brt,TRP.wait);
  for(const ai of all){ if(!ai||ai.hidden) continue; const m=TRF.mesh[ai.kind]; const i=cnt[ai.kind]; if(i>=TRF.cap) continue; cnt[ai.kind]++;
    _e.set(ai.pitch||0,ai.vh,0,'YXZ'); _q.setFromEuler(_e); _om.compose(_p.set(ai.vis.x,ai.y||0,ai.vis.z),_q,_s.set(1,1,1)); m.setMatrixAt(i,_om); m.setColorAt(i,ai.c); }
  trLightsDraw(all);
  for(const k in TRF.mesh){ if(k[0]==='_') continue; const m=TRF.mesh[k]; m.count=cnt[k]; m.visible=cnt[k]>0; m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true; } }
const TR_OTH=[];
function ekoTrafficUpdate(dt){ const t0=performance.now(); trUpdateInner(dt); const ms=performance.now()-t0; TRF.ms=TRF.ms?TRF.ms*0.95+ms*0.05:ms; TRF.msMax=Math.max(TRF.msMax||0,ms); }
function trUpdateInner(dt){
  TRF.t+=dt;
  // carjacked vehicles leave AIS (p12): replace them
  for(let i=TRF.list.length-1;i>=0;i--){ const ai=TRF.list[i]; if(AIS.indexOf(ai)<0){ trRelease(ai); TRF.list.splice(i,1); } }
  const want=Math.round(TRF.pool*trDensity());
  if(TRF.list.length<want&&Math.random()<0.3){ const v=trSpawn(null,50,190); if(v){ TRF.list.push(v); AIS.push(v); } }
  // others: every vehicle, the player's car, the player on foot
  TR_OTH.length=0; for(const o of AIS) TR_OTH.push({x:o.cur.x,z:o.cur.z,y:o.y||0,wid:o.wid,len:o.len,ai:o});
  if(!onFoot&&!RIDE) TR_OTH.push({x:pos.x,z:pos.z,y,wid:player.def.wid,len:player.def.len,player:true}); else if(onFoot&&!indoor&&!RIDE) TR_OTH.push({x:av.x,z:av.z,y:av.y,wid:0.9,len:0.9,player:true});
  for(const c of COPS) if(c.active) TR_OTH.push({x:c.x,z:c.z,y:0,wid:2,len:4.4});
  const oth=TR_OTH; for(const q of oth) if(q.ai){ q.x=q.ai.cur.x; q.z=q.ai.cur.z; }
  const step=ai=>{ if(ai.frozen) return; trStep(ai,dt,oth); };
  for(const ai of TRF.list) step(ai); for(const b of TRF.brt) step(b);
  // recycle: far away, or stuck for a long time out of sight
  let n=0; for(let i=0;i<TRF.list.length&&n<3;i++){ const ai=TRF.list[i]; if(ai.route) continue; const d=Math.hypot(ai.cur.x-FX,ai.cur.z-FZ);
    if(d>280||d>200&&!trInView(ai.cur.x,ai.cur.z)||(ai.stuck>25&&d>60)||TRF.list.length>want+2&&d>170){ n++; trRelease(ai); if(TRF.list.length>want){ TRF.list.splice(i,1); AIS.splice(AIS.indexOf(ai),1); i--; continue; }
      const v=trSpawn(ai,50,190); if(v&&v!==ai){ TRF.list[i]=v; AIS[AIS.indexOf(ai)]=v; } } }
  trBridgeCrash(); trDanfoTalk(dt); trParksUpdate(dt); trRules(dt); trBoats(dt); trDraw();
}

// ---------------- BRT ----------------
const TRB={stops:[],path:null,len:0};
function trNear(x,z,ok){ let best=-1,bd=1e18; for(const n of RG.N){ if(ok&&!ok(n)) continue; const d=(n.x-x)**2+(n.z-z)**2; if(d<bd){ bd=d; best=n.i; } } return best; }
function trPathLen(P){ return P.reduce((a,p)=>a+RG.E[p.e].len,0); }
function trPathAt(P,S){ for(let k=0;k<P.length;k++){ const E=RG.E[P[k].e]; if(S<=E.len) return {k,E,dir:P[k].dir,s:S}; S-=E.len; } const k=P.length-1; return {k,E:RG.E[P[k].e],dir:P[k].dir,s:RG.E[P[k].e].len}; }
function trBRTPlan(){
  const main=E=>E.cls!=='loc'; const n=(x,z)=>trNear(x,z,N=>N.e.some(e=>RG.E[e].cls!=='loc'));
  const a=n(-360,-470), b=n(-360,40), c=n(-180,420), d=n(-180,560), e=n(880,560);
  const p1=rgPath(a,b,main), p2=rgPath(b,c,E=>E.br), p3=rgPath(c,d,main), p4=rgPath(d,e,main); if(!p1||!p2||!p3||!p4) return null;
  return p1.concat(p2,p3,p4); }
function trBRTStatic(){
  const P=trBRTPlan(); if(!P){ console.warn('[eko] BRT route not found'); return; } TRB.path=P; TRB.len=trPathLen(P); for(const p of P) RG.E[p.e].brt=true;
  // the lane paint: red-brown inner lanes with a low separator (not on the bridge decks)
  for(const p of P){ const E=RG.E[p.e]; if(E.br) continue; const A=RG.N[E.a], cx=A.x+E.ux*E.len/2, cz=A.z+E.uz*E.len/2, horiz=Math.abs(E.ux)>0.5, L=Math.max(1,E.len-2*RG.N[E.a].R);
    for(const sd of [-1,1]){ const o=sd*E.lanes[0], so=sd*(E.lanes[0]+1.5);
      if(horiz){ flat('#7a4a3a',cx,0.012,cz+o,L,2.9); put('lam','box','#d8d3c6',cx,0.09,cz+so,L,0.18,0.25); } else { flat('#7a4a3a',cx+o,0.012,cz,2.9,L); put('lam','box','#d8d3c6',cx+so,0.09,cz,0.25,0.18,L); } } }
  // stations in the middle of the road
  const want=[['Interchange',90],['Carter Approach',330],['Isale Market',null,-180,495],['Royal Ikoyi',null,330,560],['Marina Towers',null,620,560],['Lekki Gate',TRB.len-45]];
  for(const [name,S0,wx,wz] of want){ let S=S0;
    if(S==null){ let acc=0,best=0,bd=1e18; for(const p of P){ const E=RG.E[p.e]; for(let s=0;s<=E.len;s+=2){ rgPt(E,p.dir,s,0,_tp); const d=(_tp.x-wx)**2+(_tp.z-wz)**2; if(d<bd){ bd=d; best=acc+s; } } acc+=E.len; } S=best; }
    { const a0=trPathAt(P,S); if(a0.E.len>=30) S+=a0.E.len/2-a0.s; }
    const at=trPathAt(P,S), E=at.E; rgPt(E,at.dir,at.s,0,_tp); const x=_tp.x, z=_tp.z, ry=Math.atan2(E.ux,E.uz), horiz=Math.abs(E.ux)>0.5;
    put('lam','box','#bdb8ac',x,0.2,z,horiz?20:3.6,0.4,horiz?3.6:20); put('lam','box','#2a6fb0',x,3.4,z,horiz?16:3.2,0.2,horiz?3.2:16);
    for(const q of [-7,7]){ const [px,pz]=rot(ry,0,q); put('lam','box','#c9c5bb',x+px,1.9,z+pz,0.2,3.0,0.2); }
    const [gx,gz]=rot(ry,0,-9); put('lam','box','#3a3d42',x+gx,1.6,z+gz,0.12,3.2,0.12); put(signMat('BRT','#c0392b','#ffffff'),'plane',null,x+gx,3.2,z+gz,1.3,0.7,1,ry);
    blockerC(x,z,horiz?20:3.6,horiz?3.6:20,0.4,'slab');
    const st={name:name+' BRT',x,z,S,ry,horiz,fy:0.4}; TRB.stops.push(st); DECKS.push({x0:x-(horiz?10:1.8),z0:z-(horiz?1.8:10),x1:x+(horiz?10:1.8),z1:z+(horiz?1.8:10),y:0.4});
    addInter({x,z,r:9,label:()=>trBRTReady(st)?'Board the BRT, '+money(NGN(700)):'Wait for the BRT',cond:()=>!RIDE&&onFoot,act:()=>{ const b=trBRTReady(st); if(!b){ showToast('The next BRT bus is on its way',1800); return; } if(!spend(NGN(700))) return; trBoard(b,'BRT. Tap the button to get down at the next station'); }}); }
  TRB.stops.sort((p,q)=>p.S-q.S); }
function trBRTReady(st){ return TRF.brt.find(b=>b.dwell>0&&b.atStop===st); }
function trBRTInit(){ if(!TRB.path) return; const n=3;
  for(let k=0;k<n;k++){ const b=trNewVeh('brt'); b.noJack=true; b.fwd=k%2===0; b.c=col('#1f56b8'); trBRTStart(b,(k/n)*TRB.len); TRF.brt.push(b); AIS.push(b); } }
function trBRTStart(b,S){ const P=b.fwd?TRB.path:TRB.path.slice().reverse().map(p=>({e:p.e,dir:-p.dir})); const at=trPathAt(P,S);
  b.route={path:P,k:at.k}; trPlace(b,at.E,at.dir,at.s); b.v=0; b.route.k=at.k; b.next=P[at.k+1]||null; b.S0=S; b.onRouteEnd=trBRTEnd; trBRTNextStop(b); }
function trBRTPos(b){ let S=0; for(let k=0;k<b.route.k;k++) S+=RG.E[b.route.path[k].e].len; return S+b.s; }
function trBRTNextStop(b){ const S=trBRTPos(b), list=b.fwd?TRB.stops:TRB.stops.slice().reverse(); b.nextStop=null;
  for(const st of list){ const ss=b.fwd?st.S:TRB.len-st.S; if(ss>S+1){ b.nextStop=st; const at=trPathAt(b.route.path,ss); b.stopEdge=at.k; b.stopS=at.s; break; } }
  b.stopAt=-1; b.onDwellStart=bb=>{ bb.atStop=bb.atStopNext; }; b.onDwellEnd=bb=>{ bb.atStop=null; trBRTNextStop(bb); }; }
function trBRTEnd(b){ const vx=b.vis.x, vz=b.vis.z, vh=b.vh; b.dwell=0; b.fwd=!b.fwd; trBRTStart(b,0); b.vis.x=vx; b.vis.z=vz; b.vh=vh; }
function trBRTTick(){ for(const b of TRF.brt){ if(b.dwell>0||!b.nextStop) continue; if(b.route.k===b.stopEdge&&b.stopAt<0&&b.s<b.stopS){ b.stopAt=b.stopS; b.dwellFor=8; b.atStopNext=b.nextStop; } } }

// ---------------- danfo parks and rides ----------------
const TRP={parks:[],wait:[],conductors:[]};
const TR_PARKS=[['Mushin',-120,-700],['Oyingbo',760,-300],['Interchange',-450,-250],['Masha',-950,-300],['Ajeg',-1050,450],['Isale Eko',-100,560],['Lekki',1050,650],['Agege',-850,-700]];
const TR_CALLS=['{d}! {d}! Enter with your change o!','{d}, straight! One chance!','{d}! E remain one person!','Owa o! {d}, {d}!'];
function trParksStatic(){
  for(const [name,tx,tz] of TR_PARKS){ let best=null,bd=1e18;
    for(const E of RG.E){ if(E.cls!=='loc'||E.len<50||!E.ok||RG.N[E.a].comp!==RG.main||E.blk[0][0]) continue; const d=(E.mx-tx)**2+(E.mz-tz)**2; if(d>=bd) continue;
      // the bay (on the right of a->b) must be clear
      let clear=true; for(let s=E.len/2-6;s<=E.len/2+6&&clear;s+=2) for(const o of [E.w/2-1.9,E.w/2-0.4,E.w/2+1.4]){ rgPt(E,1,s,o,_tp); if(insideBlocker(_tp.x,_tp.z,1)||insideWall(_tp.x,_tp.z,1)) clear=false; }
      if(clear){ bd=d; best=E; } }
    if(!best){ console.warn('[eko] no danfo park near',name); continue; }
    const E=best, s=E.len/2, off=E.w/2-1.15; rgPt(E,1,s,off,_tp); const x=_tp.x, z=_tp.z, ry=Math.atan2(E.ux,E.uz);
    rgPt(E,1,s,E.w/2+1.4,_tp); const kx=_tp.x, kz=_tp.z;   // the conductor stands on the kerb
    // a small shelter and a park sign on the kerb
    { const [sx,sz]=rot(ry,0,-5); rgPt(E,1,s-5,E.w/2+2.2,_tp); const px=_tp.x, pz=_tp.z; put('lam','box','#3a3d42',px,1.3,pz,0.14,2.6,0.14); put(signMat(name.toUpperCase()+' PARK','#f0b415','#151515'),'plane',null,px,2.75,pz,2.4,0.7,1,ry+HP);
      rgPt(E,1,s+4,E.w/2+2.4,_tp); put('lam','box','#8a6a4a',_tp.x,0.45,_tp.z,0.5,0.1,2.4,ry); put('lam','box','#c43b2e',_tp.x,2.4,_tp.z,2.4,0.1,3.2,ry); for(const q of [-1,1]){ const [ax,az]=rot(ry,0,q*1.2); put('lam','box','#3a3d42',_tp.x+ax,1.2,_tp.z+az,0.1,2.4,0.1); } }
    const P={name,E,s,off,x,z,ry,kx,kz,idx:TRP.parks.length,next:R1(0,6)}; TRP.parks.push(P);
    addInter({x:kx,z:kz,r:3.2,label:()=>TRP.wait[P.idx]?'Talk to the conductor':'Wait for a danfo',cond:()=>!RIDE&&onFoot,act:()=>trParkDialog(P)}); }
}
function trParksInit(){ for(const P of TRP.parks){ TRP.wait[P.idx]=trParkDanfo(P);
    let C=null; try{ C=makePerson({model:pick(['m_casual_2','m_worker','m_casual_hoodie'])}); scene.add(C.g); C.g.position.set(P.kx,0,P.kz); C.g.rotation.y=P.ry-HP; C.g.visible=false; }catch(e){ C=null; }
    TRP.conductors[P.idx]=C; } }
function trParkDanfo(P){ const d=trNewVeh('danfo'); d.frozen=true; d.noJack=true; d.e=P.E.i; d.dir=1; d.s=P.s; d.off=P.off; rgPt(P.E,1,P.s,P.off,d.cur); d.vis.copy(d.cur); d.vh=P.ry; d.y=0; d.v=0; d.park=P; AIS.push(d); return d; }
function trFare(P,Q){ return NGN(300+200*Math.ceil(Math.hypot(P.x-Q.x,P.z-Q.z)/1000)); }   // danfo fare in naira, by distance
function trParkDialog(P){ const D=TRP.wait[P.idx]; if(!D){ showToast('A danfo is coming. Wait small.',1800); return; }
  const opts=TRP.parks.filter(Q=>Q!==P&&trRoute(P,Q)).map(Q=>({label:Q.name+', '+money(trFare(P,Q)),act:()=>{ const f=trFare(P,Q); if(!spend(f)) return; closeDialog(); trDepart(P,Q,false); }}));
  opts.push({label:'Doze off on the way (skip the ride)',act:()=>openDialog('Conductor','Where you dey go? Pay first.',TRP.parks.filter(Q=>Q!==P&&trRoute(P,Q)).map(Q=>({label:Q.name+', '+money(trFare(P,Q)),act:()=>{ if(!spend(trFare(P,Q))) return; closeDialog(); trDepart(P,Q,true); }})).concat([{label:'Not now',act:closeDialog}]))});
  opts.push({label:'Not now',act:closeDialog});
  openDialog('Conductor','Enter, enter! Where you dey go? Pay before we move.',opts); }
// path from one park bay to another: leave forwards (or turn round first), arrive driving a->b so the bay is on the right
function trRoute(P,Q){ const ok=E=>trAllowed('danfo',E)&&E.ok; const tgt=Q.E.a; let best=null;
  for(const [start,first] of [[P.E.b,{e:P.E.i,dir:1}],[P.E.a,{e:P.E.i,dir:-1}]]){ const p=rgPath(start,tgt,ok); if(!p) continue; const L=trPathLen(p)+(first.dir<0?40:0); if(!best||L<best.L) best={L,path:[first].concat(p,[{e:Q.E.i,dir:1}]),uturn:first.dir<0}; }
  return best; }
function trDepart(P,Q,skip,msg){ const R=trRoute(P,Q); const D=TRP.wait[P.idx]; if(!R||!D) return; TRP.wait[P.idx]=null; P.next=25;
  if(skip){ AIS.splice(AIS.indexOf(D),1); fade(()=>{ trAlightAt(Q,'Arrived: '+Q.name+' park'); },'You doze off in the danfo…'); return; }
  D.frozen=false; D.route={path:R.path,k:0}; D.e=P.E.i; D.dir=R.uturn?-1:1; D.s=R.uturn?E_len(P)-P.s:P.s; if(R.uturn){ D.route.k=0; } D.next=R.path[1]; D.v=0; D.vmax=13; trLane(D);
  D.dest=Q; D.onRouteEnd=null; TRF.list.push(D); D.ride=true;
  const lastK=R.path.length-1; D.onArrive=()=>{};
  D.stopEdge=lastK; D.stopS=Q.s; D.dwellFor=6;
  trBoard(D,msg||'Danfo to '+Q.name+'. Tap the button to shout "Owa o!" and get down at the next corner'); }
function E_len(P){ return P.E.len; }
function trBoard(b,msg){ closeDialog(); if(carry){ carry.awake=true; carry=null; } RIDE={kind:'bus',bus:b,eko:true,req:false}; av.p.g.visible=false; for(const k in keys) keys[k]=false; showToast(msg,2800); }
function trAlightAt(Q,msg){ RIDE=null; hideHUD(); av.p.g.visible=true; rgPt(Q.E,1,Q.s+3,Q.E.w/2+1.3,_tp); av.x=_tp.x; av.z=_tp.z; av.y=footY(av.x,av.z); av.h=Q.ry-HP; snapAvatarCam(); showToast(msg,2000); }
function trAlightHere(b,msg){ RIDE=null; hideHUD(); av.p.g.visible=true; const E=RG.E[b.e]; rgPt(E,b.dir,b.s,b.off+Math.max(2.4,E.w/2-b.off+1.0),_tp);
  let x=_tp.x, z=_tp.z; if(insideBlocker(x,z,1)||isWater(x,z)&&!bridgeAt(x,z)){ rgPt(E,b.dir,b.s,b.off+1.8,_tp); x=_tp.x; z=_tp.z; }
  av.x=x; av.z=z; av.y=footY(x,z); av.h=b.vh+HP; snapAvatarCam(); showToast(msg,2000); }
// ride: following the vehicle, getting down
{ const _ur=updateRide; updateRide=function(dt){ if(!(RIDE&&RIDE.eko)) return _ur(dt); const b=RIDE.bus; av.x=b.vis.x; av.z=b.vis.z;
    if(b.kind==='brt'){ transitHUD(RIDE.req?'Getting down next':'BRT','Next: '+(b.nextStop?b.nextStop.name:'…'));
      if(b.dwell>0&&b.atStop&&RIDE.req){ const st=b.atStop; RIDE=null; hideHUD(); av.p.g.visible=true; av.x=st.x; av.z=st.z; av.y=0.4; av.h=st.ry+HP; snapAvatarCam(); showToast('Arrived: '+st.name,1800); } }
    else if(b.kind==='ferry'){ transitHUD('Ferry','To '+b.to.name); }
    else { const Q=b.dest; transitHUD(RIDE.req?'Owa o! Getting down':'Danfo','To '+(Q?Q.name:'…'));
      if(b.route&&b.route.k===b.route.path.length-1&&b.stopAt<0&&b.dwell<=0&&!b.arriving) { b.stopAt=b.stopS; b.dwellFor=5; b.arriving=true; }
      if(RIDE.req&&b.stopAt<0&&b.dwell<=0){ const E=RG.E[b.e]; if(E.len-b.s>18){ b.stopAt=b.s+12; b.dwellFor=4; } }
      if(b.dwell>0&&(RIDE.req||b.arriving)){ if(b.arriving&&b.route.k===b.route.path.length-1) trAlightAt(Q,'Arrived: '+Q.name+' park'); else trAlightHere(b,'You got down. The danfo carries on'); b.route=null; b.dest=null; b.ride=false; b.arriving=false; b.dwell=1.5; trChooseNext(b); } } };
  const _rc=rideCam; rideCam=function(dt){ if(!(RIDE&&RIDE.eko)) return _rc(dt); const b=RIDE.bus, x=b.vis.x, z=b.vis.z, yy=b.y||0, h=b.vh, back=b.kind==='brt'?17:b.kind==='ferry'?22:12;
    _v2.set(x-Math.sin(h)*back,yy+6,z-Math.cos(h)*back); armClip(x,yy+3,z,_v2); camPos.lerp(_v2,1-Math.exp(-4*dt)); camera.position.copy(camPos); camera.lookAt(x+Math.sin(h)*6,yy+2,z+Math.cos(h)*6); sky.position.copy(camera.position); return true; };
  const _lb=RIDE_INTER.label; RIDE_INTER.label=()=>{ if(RIDE&&RIDE.eko){ const k=RIDE.bus.kind; if(k==='ferry') return 'Riding the ferry'; if(k==='brt') return RIDE.req?'Stay on':'Get down at the next station'; return RIDE.req?'Stay on':'Owa o! (get down)'; } return _lb(); };
  const _ra=RIDE_INTER.act; RIDE_INTER.act=()=>{ if(RIDE&&RIDE.eko&&RIDE.bus.kind==='ferry') return; if(RIDE&&RIDE.eko&&RIDE.bus.kind==='danfo'&&!RIDE.req) say({key:'me',fn:()=>({x:av.x,y:3,z:av.z})},'Owa o!',1.6); _ra(); }; }
function trParksUpdate(dt){ trBRTTick(); for(const D of TRF.list) if(D.ride&&D.route&&D.route.k===D.route.path.length-1&&!(RIDE&&RIDE.bus===D)&&D.stopAt<0&&D.dwell<=0){ D.route=null; D.ride=false; trChooseNext(D); }
  for(const P of TRP.parks){ const C=TRP.conductors[P.idx], d=Math.hypot(P.x-FX,P.z-FZ);
    if(C){ C.g.visible=d<(TR_SMALL?60:110)&&!!TRP.wait[P.idx]; if(C.g.visible) C.anim(0,dt); }
    if(!TRP.wait[P.idx]){ P.next-=dt; if(P.next<=0&&(d>70||onFoot&&d>25)){ TRP.wait[P.idx]=trParkDanfo(P); P.next=0; } }
    else if(onFoot&&d<26&&simTime>(P.talk||0)){ P.talk=simTime+R1(4,7); const Q=pick(TRP.parks.filter(q=>q!==P)); say({key:'park'+P.idx,fn:()=>({x:P.kx,y:2.3,z:P.kz})},pick(TR_CALLS).split('{d}').join(Q.name),2.6); } } }
// conductors of moving danfos shout their route when you're near them on foot
function trDanfoTalk(dt){ if(indoor) return; for(const ai of TRF.list){ if((ai.kind==='danfo'||ai.kind[0]==='o')&&ai.v>2&&Math.random()<dt*0.04&&Math.hypot(ai.vis.x-FX,ai.vis.z-FZ)<45) sfx.honk(); }
  if(!onFoot) return; for(const ai of TRF.list){ if(ai.kind!=='danfo'||ai.ride) continue; if(ai.dwell<=0&&ai.stopAt<0) continue;
    if(Math.hypot(ai.vis.x-av.x,ai.vis.z-av.z)<22&&simTime>ai.talk){ ai.talk=simTime+R1(5,9); const Q=pick(TRP.parks); if(Q) say({key:ai,fn:()=>({x:ai.vis.x,y:2.9,z:ai.vis.z})},pick(TR_CALLS).split('{d}').join(Q.name),2.4); } } }

// ---------------- rules for the player: BRT lane, okada ban ----------------
const TRL={brt:0,bike:0,warned:0,cool:0,coolB:0};
function trRules(dt){ if(onFoot||indoor||RIDE) { TRL.brt=0; TRL.bike=0; return; } const r=rgAt(pos.x,pos.z); const moving=speedAbs>4;
  if(r&&r.E.brt&&!r.E.br&&Math.abs(r.lat)>1.9&&Math.abs(r.lat)<r.E.lanes[0]+1.4&&moving){ TRL.brt+=dt; if(TRL.brt>3&&simTime>TRL.cool){ TRL.cool=simTime+90; TRL.brt=0; const f=Math.min(NGN(50000),state.cash); state.cash-=f; updateCash(); showToast('Traffic officers fined you '+money(f)+'. The BRT lane is for buses only',3200); } } else if(!(r&&r.E.brt)) TRL.brt=Math.max(0,TRL.brt-dt*0.5);
  const banned=!!(player.def&&player.def.bike)&&r&&(r.E.cls==='exp'||r.E.br||r.E.fam==='mod');
  if(banned&&moving){ if(TRL.bike===0&&simTime>TRL.warned){ TRL.warned=simTime+30; showToast('Okadas are banned on expressways, bridges and the island. Get off this road',3200); } TRL.bike+=dt;
    if(TRL.bike>6&&simTime>TRL.coolB){ TRL.coolB=simTime+120; TRL.bike=0; const f=Math.min(NGN(25000),state.cash); state.cash-=f; updateCash(); showToast('Task force caught you on a banned road: '+money(f)+' fine',3200); } } else TRL.bike=Math.max(0,TRL.bike-dt*(moving?0.7:1)); }

// ---------------- boats: lagoon ferry and canoes ----------------
const TRW={ferry:null,canoes:[],jetties:[]};
function trBoatsStatic(){
  const x=700, za=shN(x)+2, zb=shS(x)-2;   // jetties run 34 m out from each shore
  for(const [z0,dirz,name] of [[za,1,'Oyingbo Jetty'],[zb,-1,'Marina Jetty']]){ const z1=z0+dirz*34, zc=(z0+z1)/2;
    put('lam','box','#8a7a66',x,0.35,zc,6,0.3,34); for(let t=0;t<=34;t+=6) for(const s of [-1,1]) put('lam','cyl6','#5a4a3a',x+s*2.8,-0.6,z0+dirz*t,0.35,2.2,0.35);
    for(const s of [-1,1]) put('lam','box','#d8d3c6',x+s*2.9,0.95,zc,0.12,0.9,34);
    put(signMat(name.toUpperCase(),'#0f6b4f','#ffffff'),'plane',null,x,2.6,z0-dirz*2,3.2,0.8,1,dirz>0?Math.PI:0); put('lam','box','#3a3d42',x-1.7,1.3,z0-dirz*2,0.12,2.6,0.12); put('lam','box','#3a3d42',x+1.7,1.3,z0-dirz*2,0.12,2.6,0.12);
    DECKS.push({x0:x-3,z0:Math.min(z0,z1)-1,x1:x+3,z1:Math.max(z0,z1),y:0.5});
    const J={name,x,z:z1-dirz*3,dirz,end:z1}; TRW.jetties.push(J); }
  const [A,B]=TRW.jetties; A.other=B; B.other=A;
  for(const J of TRW.jetties) addInter({x:J.x,z:J.z,r:4,label:()=>trFerryReady(J)?'Board the ferry, '+money(NGN(1500)):'Wait for the ferry',cond:()=>!RIDE&&onFoot,act:()=>{ if(!trFerryReady(J)){ showToast('The ferry is crossing. It docks here every few minutes',2000); return; } if(!spend(NGN(1500))) return; const f=TRW.ferry; f.to=J.other; trBoard(f,'Ferry to '+J.other.name); }}); }
function trFerryReady(J){ const f=TRW.ferry; return f&&f.dwell>0&&f.at===J; }
function trBoatGeo(kind){ return trBake(B=>{ if(kind==='ferry'){ put('lam','box','#f2f0ea',0,0.6,0,4.6,1.2,14,0,0,0,B); put('lam','box','#1f56b8',0,0.25,0,4.7,0.3,14.1,0,0,0,B); put('lam','box','#e9e5da',0,1.9,-1,3.8,1.4,8,0,0,0,B);
      put('lam','box','#2a3036',0,2.0,-1,3.9,0.6,7.6,0,0,0,B); put('lam','box','#c0392b',0,2.7,-1,4.0,0.12,8.4,0,0,0,B); for(let k=0;k<4;k++) put('lam','box','#f6a21b',k%2?1.9:-1.9,1.5,2.5+k*0.4,0.3,0.3,0.3,0,0,0,B); }
    else { put('lam','box','#5a3a24',0,0.25,0,0.9,0.4,5.2,0,0,0,B); put('lam','box','#6b4a30',0,0.2,2.75,0.5,0.3,0.6,0,0.25,0,B); put('lam','box','#6b4a30',0,0.2,-2.75,0.5,0.3,0.6,0,-0.25,0,B);
      trPerson(B,0,0.15,-1.3,0,'#c79a2a'); put('lam','box','#7a5c3e',0.45,0.7,-1.0,0.06,0.06,1.8,0,0.6,0,B);
      if(kind==='canoe2'){ trPerson(B,0,0.15,1.2,0,'#2e5e8a'); put('lam','box','#8f9a7a',0,0.55,0.2,0.7,0.25,1.2,0,0,0,B); } } }); }
function trBoatsInit(){ const mk=k=>{ const m=new T.Mesh(trBoatGeo(k),M.lam); m.castShadow=!TR_SMALL; scene.add(m); return m; };
  if(TRW.jetties.length){ const [A,B]=TRW.jetties; const f={kind:'ferry',mesh:mk('ferry'),at:A,to:B,t:0,dwell:20,vis:new T.Vector3(A.x+5.2,0,A.end-A.dirz*7),vh:A.dirz>0?0:Math.PI,y:0,len:14,wid:4.6}; f.cur=f.vis; TRW.ferry=f; }
  // canoes go round slow loops in open water near Water Town and along the lagoon
  for(let k=0;k<(TR_SMALL?5:9);k++){ for(let t=0;t<40;t++){ const cx=R1(-250,1200), cz=R1(-240,320), r=R1(18,55); let ok=true;
      for(let a=0;a<TAU&&ok;a+=TAU/16){ const x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; if(!isWater(x,z)||deckAt(x,z)||bridgeAt(x,z,10)||z>EKO.SEA-5||(x>-300&&(z<shN(x)+8||z>shS(x)-8))||Math.abs(x-700)<20) ok=false; }
      if(!ok) continue; TRW.canoes.push({kind:k%3===0?'canoe2':'canoe',cx,cz,r,a:R1(0,TAU),w:R1(0.035,0.07)*(Math.random()<0.5?1:-1)}); break; } }
  for(const kind of ['canoe','canoe2']){ const n=TRW.canoes.filter(c=>c.kind===kind).length; if(!n) continue; const m=trInst(trBoatGeo(kind),TR_MAT.lam,n); m.castShadow=!TR_SMALL; m.frustumCulled=false; scene.add(m); TRW['m_'+kind]=m; } }
function trBoats(dt){ const t=simTime;
  const ci={canoe:0,canoe2:0}; for(const c of TRW.canoes){ c.a+=c.w*dt*(55/c.r); const x=c.cx+Math.cos(c.a)*c.r, z=c.cz+Math.sin(c.a)*c.r;
    _e.set(Math.sin(t*1.3+c.cz)*0.04,Math.atan2(-Math.sin(c.a)*c.w,Math.cos(c.a)*c.w),0,'YXZ'); _q.setFromEuler(_e); _om.compose(_p.set(x,0.05+Math.sin(t*1.7+c.cx)*0.05,z),_q,_s.set(1,1,1)); TRW['m_'+c.kind].setMatrixAt(ci[c.kind]++,_om); }
  let cn=1e9; for(const c of TRW.canoes) cn=Math.min(cn,Math.hypot(c.cx-FX,c.cz-FZ)-c.r);
  for(const k of ['m_canoe','m_canoe2']) if(TRW[k]){ TRW[k].visible=cn<420; TRW[k].instanceMatrix.needsUpdate=true; }
  if(TRQ.mesh) for(const m of TRQ.mesh) m.visible=Math.hypot(TRQ.cx-FX,TRQ.cz-FZ)<520;
  const f=TRW.ferry; if(!f) return;
  if(f.dwell>0){ f.dwell-=dt; if(f.dwell<=0){ f.from=f.at; f.at=null; f.to=f.from.other; f.t=0; sfx.tone(140,0.5,'sine',0.05); } }
  else { const A=f.from, B=f.to, z0=A.end-A.dirz*7, z1=B.end-B.dirz*7, L=Math.abs(z1-z0); f.t+=dt*7/L; const k=Math.min(1,f.t), e=k*k*(3-2*k);
    f.vis.set(A.x+5.2,0,z0+(z1-z0)*e); f.vh=z1>z0?0:Math.PI;
    if(k>=1){ f.at=B; f.dwell=25; if(RIDE&&RIDE.bus===f){ RIDE=null; hideHUD(); av.p.g.visible=true; av.x=B.x; av.z=B.z; av.y=footY(B.x,B.z); av.h=B.dirz>0?0:Math.PI; snapAvatarCam(); showToast('Arrived: '+B.name,1800); } } }
  f.y=Math.sin(t*1.2)*0.08; f.mesh.position.set(f.vis.x,f.y,f.vis.z); f.mesh.rotation.set(Math.sin(t*0.9)*0.02,f.vh,0,'YXZ'); }

// ---------------- Eko police: spawn on Eko's roads, stay inside Eko's map ----------------
spawnCop=function(c){ for(let k=0;k<40;k++){ const sp=trSpot(100,210,'car'); if(!sp) continue; rgPt(sp.E,sp.dir,sp.s,sp.E.lanes[0],_tp); c.x=_tp.x; c.z=_tp.z; c.h=Math.atan2(FX-c.x,FZ-c.z); c.v=8; c.active=true; c.g.visible=true; return; } c.active=false; };
updatePolice=function(dt){
  let nearest=1e9;
  if(wanted&&!indoor){
    while(COPS.length<Math.min(3,wanted)) COPS.push(makeCop());
    COPS.forEach((c,i)=>{ if(i>=Math.min(3,wanted)){ c.active=false; c.g.visible=false; return; } if(!c.active) spawnCop(c); if(!c.active) return;
      const dx=FX-c.x, dz=FZ-c.z, dist=Math.hypot(dx,dz); if(dist>330){ spawnCop(c); return; }
      const want=Math.atan2(dx,dz), dh=((want-c.h+Math.PI)%TAU+TAU)%TAU-Math.PI; c.h+=clamp(dh,-1.9*dt,1.9*dt);
      const vmax=dist<12?Math.max(3,dist*1.4):29+wanted*3; c.v=lerp(c.v,Math.abs(dh)>1.2?vmax*0.4:vmax,Math.min(1,dt*0.9));
      const ox=c.x, oz=c.z; c.x+=Math.sin(c.h)*c.v*dt; c.z+=Math.cos(c.h)*c.v*dt;
      for(const off of [1.2,-1.2]){ const list=near(c.x+Math.sin(c.h)*off,c.z+Math.cos(c.h)*off,1.8); for(let k=0;k<list.length;k++){ const hh=pushOut(c.x+Math.sin(c.h)*off,c.z+Math.cos(c.h)*off,1.15,list[k]); if(hh){ c.x+=hh.x; c.z+=hh.z; c.v*=0.96; } } }
      c.x=clamp(c.x,-EKO.W+1.5,EKO.W-1.5); c.z=clamp(c.z,EKO.N+1.5,EKO.SEA-1.5); if(isWater(c.x,c.z)&&!bridgeAt(c.x,c.z)){ c.x=ox; c.z=oz; c.v*=0.5; c.h+=dt*2; }
      if(!onFoot){ const ex=pos.x-c.x, ez=pos.z-c.z, d2=Math.hypot(ex,ez); if(d2<3.3&&d2>1e-3&&Math.abs(y-groundH(c.x,c.z))<1.5){ pos.x+=ex/d2*(3.3-d2)*0.6; pos.z+=ez/d2*(3.3-d2)*0.6; c.x-=ex/d2*(3.3-d2)*0.4; c.z-=ez/d2*(3.3-d2)*0.4; vel.multiplyScalar(0.9); c.v*=0.6; } }
      c.g.position.set(c.x,groundH(c.x,c.z),c.z); c.g.rotation.y=c.h; const on=((simTime*7)|0)%2===0; c.red.visible=on; c.blue.visible=!on;
      nearest=Math.min(nearest,dist); });
    if(nearest>95){ lostT+=dt; if(lostT>4+wanted*4){ setWanted(0); showToast('You lost the cops',1800); } } else lostT=0;
    if(nearest<7&&(onFoot||speedAbs<2.5)){ bustT+=dt; if(bustT>2.5&&!fading) busted(); } else bustT=Math.max(0,bustT-dt);
  }
  if(sfx.ctx&&!siren){ const C=sfx.ctx,o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain(); o.type='square'; f.type='lowpass'; f.frequency.value=1800; g.gain.value=0; o.connect(f); f.connect(g); g.connect(sfx.master); o.start(); siren={o,g}; }
  if(siren){ const t=sfx.ctx.currentTime; siren.o.frequency.setTargetAtTime(760+260*Math.sin(simTime*5),t,0.02); siren.g.gain.setTargetAtTime(wanted&&!indoor&&!sfx.muted?clamp(1-nearest/160,0,1)*0.05:0,t,0.1); }
};
// Port Lumen's traffic code is replaced; carjacking skips the Lagos-only vehicles and the parked danfos
updateAI=function(dt){ ekoTrafficUpdate(dt); };
spawnOneAI=function(){};
{ const _na=nearAI; nearAI=function(){ const hide=AIS.filter(a=>a.noJack||a.frozen); for(const a of hide) a.v+=100; try{ return _na(); } finally { for(const a of hide) a.v-=100; } }; }
// the truck queue on Apapa Road: trucks waiting for the port, parked nose to tail in the kerb lane
const TRQ=[];
function trQueueStatic(){ const E0=RG.E.filter(E=>E.cls==='art'&&Math.abs(E.ux)<0.1&&Math.abs(RG.N[E.a].x+700)<1&&E.mz>120); const p={x:0,z:0};
  for(const E of E0){ const dir=E.uz>0?1:-1; for(let s=14;s<E.len-14;s+=10.5){ rgPt(E,dir,s,E.w/2-1.45,p); if(p.z<170||p.z>455) continue;
      if(RG.N.some(N=>N.e.length>2&&Math.hypot(N.x-p.x,N.z-p.z)<N.R+9)) continue; if(insideBlocker(p.x,p.z,1)||insideWall(p.x,p.z,1)) continue;
      const ry=Math.atan2(E.ux*dir,E.uz*dir), tank=Math.random()<0.25; TRQ.push({x:p.x,z:p.z,ry,tank,c:col(pick(tank?TRK.tanker.cols:TRK.truck.cols))}); blockerC(p.x,p.z,2.6,8.2,3.6); } } }
function trQueueInit(){ if(!TRQ.length) return; for(const tank of [false,true]){ const L=TRQ.filter(q=>q.tank===tank); if(!L.length) continue; const m=trInst(TRK[tank?'tanker':'truck'].geo(),TR_MAT.lam,L.length); m.castShadow=!TR_SMALL; m.receiveShadow=true; m.frustumCulled=false; (TRQ.mesh=TRQ.mesh||[]).push(m); TRQ.cx=TRQ.reduce((a,q)=>a+q.x,0)/TRQ.length; TRQ.cz=TRQ.reduce((a,q)=>a+q.z,0)/TRQ.length; L.forEach((q,i)=>{ _e.set(0,q.ry,0,'YXZ'); _q.setFromEuler(_e); _om.compose(_p.set(q.x,0,q.z),_q,_s.set(1,1,1)); m.setMatrixAt(i,_om); m.setColorAt(i,q.c); }); scene.add(m); } }
// static parts, built before the scenery is merged
function ekoTransportStatic(){ ekoRoadGraph(); trBRTStatic(); trQueueStatic(); rgCheckLanes(); trParksStatic(); trBoatsStatic(); }
function ekoTransportInit(){ ekoTrafficInit(); trBoatsInit(); trQueueInit(); }
