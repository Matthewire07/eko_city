// =====================================================================
// EKO CITY: pilot street block (Phase 3 visual authenticity)
// One ordinary Mushin crossroads rebuilt with rules taken from the Lagos
// reference photos, for the developer to review before anything changes
// city-wide. Inside PILOT only (e2_build.js); ?pilot=0 shows the old block.
//  - plots of different widths, set back behind dirt forecourts, not rows
//  - mostly 1 to 3 storeys: bungalows, 2-storey houses, 3-storey flats,
//    the odd 4-storey block with its next floor not built yet
//  - rusty zinc hip and gable roofs; flat roofs with parapets and black tanks
//  - compound walls with metal gates and painted wall notices
//  - outside staircases, balconies, window AC units, lock-up shops
//  - container shops, a vulcanizer yard, stalls under umbrellas
//  - dusty asphalt with sand and potholes at the edges, laterite ground
//  - leaning poles with two crossarms, many wires and service drops
//  - shade trees and palms, parked cars, a danfo loading at the junction,
//    kekes and okadas waiting at the corner
//  - an everyday pale haze in the sky near the block
// Its own random numbers (PR), so nothing outside the block changes.
// =====================================================================
const PR_=mulberry32(5150); const PR=(a,b)=>a+PR_()*(b-a), PP=a=>a[Math.floor(PR_()*a.length)], PC=p=>PR_()<p;
const PL_PAINT=['#cfc8b9','#d9cfbb','#bdb6a8','#e2d4b4','#cdbea3','#b7c2bd','#d8bf98','#c6b09d','#e4d9c2','#aaa59b','#c9c2b0','#d3c7ad'];
const PL_BRIGHT=['#d6b04a','#7fa3c4','#d48b68','#8fb58a','#e0a2a2','#c9a0d0'];
const PL_RUST=['#6e4a36','#5f4334','#7a5640','#6b6560','#857f78','#6a5040','#74503a'];
const PL_GATE=['#2b3a4a','#1f3d2b','#3a3a3a','#5a2a2a','#2a2a2a','#40506a'];
const PL_CAR=['#c9c9c4','#7a1f1f','#2b3f5c','#d8d3c8','#3c3c3c','#8a8f94','#e0ddd5','#5b6a3a','#a39a86'];
const PL_PLOTS=[], PL_ROADS=[];

// ---------- canvas atlases: hand-painted signboards, painted wall notices ----------
const PL_HAND=[['PURE WATER SOLD HERE','#ffffff','#c8102e'],['VULCANIZER','#f4d03f','#1a1a1a'],['POS · TRANSFER · WITHDRAWAL','#0f6b4f','#ffffff'],['MAMA IYABO PROVISIONS','#ffffff','#1f4e9a'],
  ['BARBING SALON','#1a1a1a','#f4d03f'],['RECHARGE CARD AVAILABLE','#f6f1e4','#c8102e'],['FAITH PATENT MEDICINE','#ffffff','#1f7a3a'],['AMALA & EWEDU','#7a2e1e','#ffe9b0']];
const PL_WALL=['THIS HOUSE IS NOT FOR SALE','POST NO BILL','NO PARKING','THIS HOUSE IS NOT FOR SALE · BEWARE'];
function plHandAtlas(){ const n=PL_HAND.length, c=mkC(512,96*n), g=c.getContext('2d');
  PL_HAND.forEach((s,k)=>{ const y=k*96; g.fillStyle=s[1]; g.fillRect(0,y,512,96); g.fillStyle='rgba(0,0,0,0.08)'; for(let i=0;i<300;i++) g.fillRect(Math.random()*512,y+Math.random()*96,2,2);
    g.fillStyle=s[2]; g.textAlign='center'; g.textBaseline='middle'; let fs=46; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`; while(g.measureText(s[0]).width>480&&fs>14){ fs--; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`; }
    g.save(); g.translate(256,y+50); g.rotate((k%3-1)*0.012); g.fillText(s[0],0,0); g.restore();
    g.fillStyle='rgba(90,60,30,0.25)'; g.fillRect(0,y+88,512,8); g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=4; g.strokeRect(2,y+2,508,92); });
  return tex(c,false); }
function plWallAtlas(){ const n=PL_WALL.length, c=mkC(512,64*n), g=c.getContext('2d'); g.clearRect(0,0,512,64*n);
  PL_WALL.forEach((s,k)=>{ const y=k*64; g.fillStyle=k%2?'#1c1c1c':'#a01818'; g.textAlign='center'; g.textBaseline='middle'; let fs=38; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`;
    while(g.measureText(s).width>490&&fs>12){ fs--; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`; } g.fillText(s,256,y+34); });
  return tex(c,false); }
{ M.plHand=new T.MeshLambertMaterial({map:plHandAtlas(),vertexColors:true}); M.plWall=new T.MeshLambertMaterial({map:plWallAtlas(),alphaTest:0.45,vertexColors:true}); }
const PL_HANDGEO=PL_HAND.map((_,k)=>lgAtlasPlane(k,PL_HAND.length)), PL_WALLGEO=PL_WALL.map((_,k)=>lgAtlasPlane(k,PL_WALL.length));
// a shopfront strip w metres wide, showing w/12 of a lgShop texture (three shops per 12 m)
const PL_SHOPGEO=new Map();
function plShopGeo(w){ const k=Math.round(w*2)/2; let g=PL_SHOPGEO.get(k); if(!g){ g=new T.PlaneGeometry(1,1); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*k/12); g=g.toNonIndexed(); PL_SHOPGEO.set(k,g); } return g; }
let PL_PALMS=null; function plPalm(v){ if(!PL_PALMS) PL_PALMS=[palmGeo(301),palmGeo(317)]; return PL_PALMS[Math.abs(v)%2]; }

// ---------- small reusable models (all drawn into a chunk's batch B) ----------
// a box from y0 up, axis-aligned or turned by ry
const pb=(B,mat,c,x,y0,z,w,h,d,ry=0)=>put(mat,'box',c,x,y0+h/2,z,w,h,d,ry,0,0,B);
function plWheel(B,x,y,z,ry,r=0.33,w=0.22){ put('lam','cyl6','#1d1d1d',x,y,z,r*2,w,r*2,ry,0,HP,B); }
// four wheels on a vehicle of length L, track T, facing along ry
function plWheels(B,x,z,ry,L,Tr,r){ for(const a of [-1,1]) for(const b of [-1,1]){ const [ox,oz]=rot(ry,b*Tr/2,a*L*0.33); plWheel(B,x+ox,r,z+oz,ry,r); } }
function plCar(B,x,z,ry,c,old){ const [fx,fz]=rot(ry,0,0.25);
  put('lam','box',c,x,0.72,z,1.78,0.62,4.3,ry,0,0,B); put('lam','box',c,x-fx*0.6,1.3,z-fz*0.6,1.6,0.56,2.2,ry,0,0,B);
  put('lam','box','#2a3036',x-fx*0.6,1.32,z-fz*0.6,1.64,0.38,2.0,ry,0,0,B); plWheels(B,x,z,ry,4.3,1.6,0.33);
  if(old) put('lam','box','#6a4a36',x+fx*2,0.55,z+fz*2,1.2,0.25,0.4,ry,0,0,B); }
function plDanfo(B,x,z,ry){ const Y='#f0b415';
  put('lam','box',Y,x,1.12,z,1.95,1.3,4.7,ry,0,0,B); put('lam','box','#2a3036',x,2.0,z,1.97,0.55,4.3,ry,0,0,B); put('lam','box',Y,x,2.34,z,1.9,0.14,4.6,ry,0,0,B);
  put('lam','box','#151515',x,1.2,z,1.99,0.12,4.72,ry,0,0,B); put('lam','box','#151515',x,1.42,z,1.99,0.06,4.72,ry,0,0,B);   // the two black stripes
  const [fx,fz]=rot(ry,0,2.36); put('lam','box','#d9d6cc',x+fx,0.62,z+fz,1.9,0.22,0.12,ry,0,0,B);
  const [rx,rz]=rot(ry,0.99,-0.6); put('lam','box','#2a2a2a',x+rx,1.55,z+rz,0.04,1.5,0.9,ry,0,0,B);   // open side door
  put('lam','box','#5a4a3a',x,2.5,z,1.6,0.18,2.4,ry,0,0,B);   // load on the roof rack
  plWheels(B,x,z,ry,4.7,1.7,0.36); }
function plKeke(B,x,z,ry,c){ const [fx,fz]=rot(ry,0,1.0);
  put('lam','box',c,x,0.75,z,1.3,0.75,2.1,ry,0,0,B); put('lam','box','#151515',x,1.95,z,1.36,0.08,2.3,ry,0,0,B);
  put('lam','box',c,x+fx*0.15,1.35,z+fz*0.15,1.3,0.5,0.1,ry,0,0,B); put('lam','box','#2a3036',x+fx*0.15,1.6,z+fz*0.15,1.2,0.5,0.06,ry,0,0,B);
  for(const s of [-1,1]){ const [px,pz]=rot(ry,s*0.62,-0.95); put('lam','box','#151515',x+px,1.5,z+pz,0.06,0.95,0.06,ry,0,0,B); }
  const [wx,wz]=rot(ry,0,1.0); plWheel(B,x+wx,0.25,z+wz,ry,0.25); for(const s of [-1,1]){ const [px,pz]=rot(ry,s*0.6,-0.7); plWheel(B,x+px,0.25,z+pz,ry,0.25); } }
function plOkada(B,x,z,ry,c){ const [fx,fz]=rot(ry,0,0.62);
  put('lam','box',c,x,0.68,z,0.28,0.3,1.2,ry,0,0,B); put('lam','box','#151515',x-fx*0.25,0.9,z-fz*0.25,0.3,0.12,0.75,ry,0,0,B);
  put('lam','box','#2a2a2a',x+fx*1.05,1.0,z+fz*1.05,0.7,0.05,0.05,ry,0,0,B); put('lam','box','#2a2a2a',x+fx*0.95,0.7,z+fz*0.95,0.06,0.65,0.06,ry,0,0,B);
  for(const s of [-1,1]){ const [px,pz]=rot(ry,0,s*0.7); plWheel(B,x+px,0.3,z+pz,ry+HP,0.3,0.1); } }
function plTree(B,x,z,s,kind){ if(kind==='palm'){ put('lam',plPalm(Math.round(x)),null,x,0,z,s,s,s,x*0.37,0,0,B); return; }
  put('lam','cyl6','#5e4a3a',x,1.6*s,z,0.42*s,3.2*s,0.42*s,0,0,0,B);
  if(kind==='almond'){ for(let k=0;k<3;k++) put('lam','ico0',['#4f7a3a','#5d8a43','#466e33'][k],x+(k-1)*0.4*s,(3.0+k*1.1)*s,z+(k%2-0.5)*0.5*s,(5.6-k*1.3)*s,1.1*s,(5.2-k*1.2)*s,k,0,0,B); }
  else { put('lam','ico0','#3f6430',x,4.4*s,z,5.0*s,3.6*s,5.0*s,x,0,0,B); put('lam','ico0','#4b733a',x+0.9*s,5.1*s,z-0.5*s,3.4*s,2.6*s,3.4*s,z,0,0,B); put('lam','ico0','#365a2a',x-1.0*s,4.0*s,z+0.7*s,3.0*s,2.2*s,3.0*s,0,0,0,B); } }
function plUmbrella(B,x,z,c0,c1){ put('lam','cyl6','#d9d9d4',x,1.3,z,0.08,2.6,0.08,0,0,0,B); put('lam','cone8',c0,x,2.85,z,3.4,0.7,3.4,0,0,0,B); put('lam','cone8',c1,x,2.86,z,1.4,0.72,1.4,0,0,0,B); }
function plStall(B,x,z,c0,c1,goods){ plUmbrella(B,x,z,c0,c1); pb(B,'lam','#7a5a3e',x,0,z+0.4,1.8,0.85,0.9); for(let k=0;k<4;k++) pb(B,'lam',goods[k%goods.length],x-0.6+k*0.4,0.85,z+0.4,0.3,0.22,0.6);
  pb(B,'lam','#3a6fb0',x+1.1,0,z-0.4,0.45,0.45,0.45); pb(B,'lam','#e8e6e0',x-1.1,0,z-0.5,0.45,0.5,0.45); }
function plSign(B,k,x,y,z,w,h,ry){ put('plHand',PL_HANDGEO[k],'#ffffff',x,y,z,w,h,1,ry,0,0,B); }

// ---------- plan: plots along every street front of the pilot's blocks ----------
let PL_J=null;   // the crossroads in the middle of the pilot
function plPlan(){ if(!PILOT_ON) return; const d=DIST_BY_ID.mushin;
  { const jx=d.xs.find(v=>v>PILOT.x0+20&&v<PILOT.x1-20), jz=d.zs.find(v=>v>PILOT.z0+20&&v<PILOT.z1-20); if(jx!=null&&jz!=null) PL_J={x:jx,z:jz,hw:d.rw/2}; }
  for(let i=0;i<d.xs.length-1;i++) for(let j=0;j<d.zs.length-1;j++){ const xa=d.xs[i]+(i?d.rw/2:0), xb=d.xs[i+1]-(i+1<d.xs.length-1?d.rw/2:0), za=d.zs[j]+(j?d.rw/2:0), zb=d.zs[j+1]-(j+1<d.zs.length-1?d.rw/2:0);
    if(!inPilot((xa+xb)/2,(za+zb)/2)) continue; const x0=xa+1, x1=xb-1, z0=za+1, z1=zb-1, pd=(z1-z0)/2;
    PL_PLOTS.push({ground:[x0,z0,x1,z1]});
    for(const [zf,s] of [[z0,1],[z1,-1]]) for(let a=x0;a<x1-6;){ let w=PR(9,15.5); if(x1-(a+w)<8) w=x1-a; plPlot(a,a+w,zf,s,pd); a+=w; } }
  for(const r of ROADS) if(r.cls==='loc'&&r.x1>PILOT.x0&&r.x0<PILOT.x1&&r.z1>PILOT.z0&&r.z0<PILOT.z1) PL_ROADS.push(r);
}
// one plot: a..b along the street, front edge at zf, the plot runs into the block in direction s (+1 south, -1 north), pd deep
function plPlot(a,b,zf,s,pd){ const W=b-a, cx=(a+b)/2, P={a,b,zf,s,pd,items:[]};
  const r=PR_(); let type=W<11&&r<0.12?'yard':r<0.36?'bung':r<0.70?'two':r<0.93?'flats':'four';
  const corner=PL_J&&Math.abs(zf-(PL_J.z-s*(PL_J.hw+1)))<0.5&&(Math.abs(b-(PL_J.x-PL_J.hw-1))<0.5||Math.abs(a-(PL_J.x+PL_J.hw+1))<0.5);
  if(corner&&type==='yard') type='flats';
  P.type=type; P.corner=corner; PL_PLOTS.push(P);
  const walled=!corner&&PC({bung:0.75,two:0.5,flats:0.3,four:0.25,yard:0}[type]);
  if(type==='yard'){ // open yard: corrugated shed on posts, tyres, cars waiting for repair, a vulcanizer board
    const sz=zf+s*PR(5,7); P.items.push({k:'shed',x:cx,z:sz,w:Math.min(W-2,7),d:4.5,c:PP(PL_RUST)}); for(const sx of [-1,1]) for(const sz2 of [-1,1]) blockerC(cx+sx*(Math.min(W-2,7)/2-0.2),sz+sz2*2.05,0.3,0.3,3.2);
    P.items.push({k:'tyres',x:a+1.4,z:zf+s*2.2,n:3+Math.floor(PR(0,3))}); blockerC(a+1.4,zf+s*2.2,1.4,1.4,1.5);
    const cz=zf+s*(pd-4); P.items.push({k:'car',x:cx,z:cz,ry:HP+PR(-0.15,0.15),c:PP(PL_CAR),old:true}); blockerC(cx,cz,4.6,2.2,1.7);
    P.items.push({k:'sign',x:b-1.2,z:zf+s*0.9,sign:1,ry:s>0?Math.PI:0}); blockerC(b-1.2,zf+s*0.9,0.4,0.4,3);
    return; }
  const floors={bung:1,two:2,flats:3,four:4}[type], h=floors*3.2+0.3;
  const sb=Math.max(corner?6:0,{bung:PR(4,6),two:PR(3,5),flats:PR(2.6,4.2),four:PR(2.6,3.6)}[type]+(walled?1:0));
  const stair=type!=='bung'&&W>=10.5&&PC(0.45)?PP([-1,1]):0;
  let l=a+PR(0.5,1.4), rr=b-PR(0.5,1.4); if(stair<0) l=a+1.9; if(stair>0) rr=b-1.9;
  const bw=Math.max(6,rr-l), bd=Math.max(6,Math.min(pd-sb-PR(0.6,1.6),type==='bung'?17:13)), bx=(l+rr)/2, bz=zf+s*(sb+bd/2);
  const roof=type==='bung'?(PC(0.55)?'hip':'gable'):type==='two'?(PC(0.5)?'hip':'flat'):'flat';
  const mat=type==='bung'?'lgHouse':type==='two'?PP(['lgHouse','lgApt0','lgApt2']):PP(['lgApt0','lgApt1','lgApt2','lgApt1']);
  const c=PC(0.16)?PP(PL_BRIGHT):PP(PL_PAINT);
  const shop=(type==='flats'||type==='four')?PC(0.5):type==='two'?PC(0.3):false;
  const pl={type,floors,roof,s,stair,shop:shop?{k:Math.floor(PR(0,5)),uo:Math.floor(PR(0,3))/3,aw:PP(['#9aa3a8','#a7623f','#3c7a5a','#2e5f8a','#8e979c'])}:null,
    rust:PP(PL_RUST),patch:PP(PL_RUST),tanks:roof==='flat'?Math.floor(PR(1,3.99)):0,unfinished:type==='four'&&PC(0.5)||type==='flats'&&PC(0.15),
    balcony:(type==='flats'||type==='four')&&PC(0.5),ac:[],skirt:PP(['#8a6650','#93705a','#7e6050']),dish:PC(0.2)};
  for(let f=0;f<floors;f++) if(PC(0.6)) pl.ac.push([PR(-0.4,0.4),f]);
  EB.push({x:bx,z:bz,w:bw,d:bd,h,mat,c,st:'dense',tank:false,k:chunkKey(bx,bz),pilot:pl}); addBlocker(bx-bw/2,bz-bd/2,bx+bw/2,bz+bd/2,h+3);
  if(stair){ const sx=bx+stair*(bw/2+0.65); blockerC(sx,bz,1.3,bd,h); }
  // compound wall with a gate (blockers registered now; drawn with the chunk)
  if(walled){ const wz=zf+s*0.9, gw=3.6, gx=PR(a+2.4,b-2.4-gw)+gw/2, wh=PR(2.0,2.5), wc=PC(0.4)?'#a7a198':PP(PL_PAINT), gc=PP(PL_GATE), sideTo=bz-s*bd/2;
    P.items.push({k:'wall',a:a+0.15,b:b-0.15,wz,gx,gw,wh,wc,gc,sideTo,txt:PC(0.4)?Math.floor(PR(0,PL_WALL.length)):-1});
    addBlocker(a+0.15,Math.min(wz,wz+s*0.25),gx-gw/2,Math.max(wz,wz+s*0.25),wh); addBlocker(gx+gw/2,Math.min(wz,wz+s*0.25),b-0.15,Math.max(wz,wz+s*0.25),wh);
    addBlocker(gx-gw/2,Math.min(wz,wz+s*0.12),gx+gw/2,Math.max(wz,wz+s*0.12),wh);   // the gate is shut
    for(const x of [a+0.15,b-0.4]) addBlocker(x,Math.min(wz,sideTo),x+0.25,Math.max(wz,sideTo),wh);
    if(sb>=5.2&&PC(0.6)){ const px=PR(a+3,b-3), pz=zf+s*(1.2+(sb-1.2)/2); P.items.push({k:'car',x:px,z:pz,ry:HP+PR(-0.1,0.1),c:PP(PL_CAR)}); blockerC(px,pz,4.6,2.2,1.7); } }
  else if(!corner){ // open forecourt: a container shop, a stall, a parked car, a generator
    const fz=zf+s*Math.min(sb-0.8,3.2); let used=a+0.5;
    if(PC(0.45)&&W>=9){ const x=a+0.5+3.05+PR(0,1); P.items.push({k:'cont',x,z:zf+s*1.7,s,c:PP(['#2e6da4','#2f7d4a','#b03a2e','#d6a42b','#6d4c8a','#7a7f86']),sign:Math.floor(PR(0,PL_HAND.length))}); addBlocker(x-3.05,zf+s*1.7-1.22,x+3.05,zf+s*1.7+1.22,2.8); used=x+3.6; }
    if(PC(0.35)&&b-used>4.5){ const x=PR(used+1.8,b-2), z=zf+s*1.8; P.items.push({k:'stall',x,z,u:PP([['#c0392b','#f4f1ea'],['#2e86c1','#f2c14e'],['#27ae60','#f4f1ea'],['#e67e22','#2c3e50']]),goods:[PP(['#d94f30','#f2c14e']),PP(['#7bc043','#e6e6e6']),PP(['#3aa0d8','#9b5de5'])]});
      blockerC(x,z+0.4,1.9,1.0,1.1); used=x+2.2; }
    else if(sb>=4.2&&PC(0.45)&&b-used>5){ const x=PR(used+2.4,b-2.4), z=zf+s*(sb*0.5+0.3); P.items.push({k:'car',x,z,ry:HP+PR(-0.12,0.12),c:PP(PL_CAR)}); blockerC(x,z,4.6,2.2,1.7); }
    if(shop&&PC(0.6)){ const gx=bx+PR(-bw/2+1,bw/2-1); P.items.push({k:'gen',x:gx,z:bz-s*(bd/2+0.8),c:PC(0.5)?'#3f6e3a':'#b03a2e'}); blockerC(gx,bz-s*(bd/2+0.8),1.4,0.9,1.1); } }
  // a shade tree or a palm in some forecourts or side gaps
  if(!corner&&PC(type==='bung'?0.5:0.3)){ const tx=PC(0.5)?a+1.2:b-1.2, tz=zf+s*(walled?PR(1.8,sb-0.8):PR(1.2,2.0)); if(Math.abs(tx-bx)>bw/2+0.8||Math.abs(tz-bz)>bd/2+0.8){ P.items.push({k:'tree',x:tx,z:tz,s:PR(0.8,1.15),kind:PP(['mango','almond','palm','mango','almond'])}); blockerC(tx,tz,0.7,0.7,8); } }
  if(!walled&&pl.shop==null&&PC(0.35)) P.items.push({k:'sign',x:bx+PR(-bw/3,bw/3),z:bz-s*(bd/2+0.06),wall:true,sign:Math.floor(PR(0,PL_HAND.length)),ry:s>0?Math.PI:0,y:PR(2.2,2.6)});
}

// ---------- one pilot building ----------
function lgPilotBuilding(b,i,B){ const p=b.pilot, H=b.h, s=p.s, fz=b.z-s*b.d/2;   // fz: the street-facing wall
  const th=b.mat==='lgHouse'?H*2/p.floors:H*4/p.floors;   // one texture row per floor
  fbox(b.mat,b.x,0,b.z,b.w,H,b.d,b.mat==='lgHouse'?8:13,th,b.c,0,(i%8)/8,B);
  put('lam','box',p.skirt,b.x,0.3,b.z,b.w+0.06,0.6,b.d+0.06,0,0,0,B);   // red dust splashed up the bottom of the walls
  for(let f=1;f<p.floors;f++) put('lam','box','#bdb7aa',b.x,f*3.2,b.z,b.w+0.25,0.18,b.d+0.25,0,0,0,B);   // floor slab edges
  if(p.roof==='hip'){ const rise=Math.min(b.w,b.d)*0.26; put('corr','pyr',p.rust,b.x,H+rise/2,b.z,b.w+1.5,rise,b.d+1.5,0,0,0,B);
    put('corr','box',p.patch,b.x+b.w*0.15,H+rise*0.45,b.z+s*b.d*0.18,2.2,0.08,1.6,0,0.2*s,0,B); }
  else if(p.roof==='gable'){ const ang=0.26, span=b.w, rise=span/2*Math.tan(ang), sl=span/2/Math.cos(ang)+0.5;
    put('lam','prism',b.c,b.x,H,b.z,b.w,rise,b.d,0,0,0,B);
    for(const k of [-1,1]) put('corr','box',k<0?p.rust:p.patch,b.x+k*span/4,H+rise/2+0.1,b.z,sl,0.12,b.d+1.0,0,0,-k*ang,B); }
  else { put('lam','box','#7f7b72',b.x,H,b.z,b.w,0.12,b.d,0,0,0,B);
    for(const [ox,oz,w,d] of [[0,-b.d/2+0.1,b.w,0.2],[0,b.d/2-0.1,b.w,0.2],[-b.w/2+0.1,0,0.2,b.d],[b.w/2-0.1,0,0.2,b.d]]) put('lam','box','#a39d90',b.x+ox,H+0.45,b.z+oz,w,0.9,d,0,0,0,B);   // parapet
    for(let k=0;k<p.tanks;k++){ const tx=b.x+b.w*(0.28-k*0.2), tz=b.z+s*b.d*0.25; put('lam','box','#6a6d72',tx,H+0.75,tz,1.8,1.3,1.8,0,0,0,B); put('lam','cyl6','#1d1f22',tx,H+2.2,tz,1.6,1.6,1.6,0,0,0,B); }
    if(p.dish) put('lam','cyl6','#e9e8e3',b.x-b.w*0.3,H+1.6,b.z-s*b.d*0.3,1.3,0.12,1.3,0.7,0.6*s,0,B);
    if(p.unfinished) for(const sx of [-1,0,1]) for(const sz of [-1,1]){ const px=b.x+sx*(b.w/2-0.4), pz=b.z+sz*(b.d/2-0.4); put('lam','box','#a9a59c',px,H+0.9,pz,0.45,1.8,0.45,0,0,0,B); put('lam','box','#5a4a3e',px,H+2.6,pz,0.08,1.6,0.08,0,0,0,B); } }
  // outside staircase up the side wall: one flight per floor with a landing, and a rail
  if(p.stair){ const sx=b.x+p.stair*(b.w/2+0.65), run=Math.min(b.d-2,5.2), ang=Math.atan2(3.2,run);
    for(let f=0;f<p.floors-1;f++){ const dir=f%2?-1:1, y=f*3.2+1.6, len=Math.hypot(run,3.2);
      put('lam','box','#a9a397',sx,y,b.z,1.15,0.22,len,0,dir*s*-ang,0,B); put('lam','box','#3b3a36',sx+p.stair*0.55,y+0.55,b.z,0.05,0.9,len,0,dir*s*-ang,0,B);
      put('lam','box','#a9a397',sx,(f+1)*3.2,b.z+dir*s*(run/2+0.6),1.15,0.22,1.3,0,0,0,B); } }
  // balconies on the street side, with low walls and bars
  if(p.balcony) for(let f=1;f<p.floors;f++){ put('lam','box','#bdb7aa',b.x,f*3.2,fz-s*0.65,b.w*0.6,0.18,1.3,0,0,0,B); put('lam','box',b.c,b.x,f*3.2+0.5,fz-s*1.27,b.w*0.6,0.8,0.1,0,0,0,B);
    put('lam','box','#2e2d2a',b.x,f*3.2+1.2,fz-s*1.27,b.w*0.6,0.06,0.06,0,0,0,B); }
  for(const [u,f] of p.ac) put('lam','box','#d8d8d4',b.x+u*b.w,f*3.2+2.2,fz-s*0.32,0.9,0.55,0.6,0,0,0,B);
  // lock-up shops on the ground floor, facing the street, under a corrugated awning
  if(p.shop){ const ry=s>0?Math.PI:0; put('lgShop'+p.shop.k,plShopGeo(b.w),'#ffffff',b.x,1.8,fz-s*0.04,b.w,3.6,1,ry,0,0,B);
    put('corr','box',p.shop.aw,b.x,3.5,fz-s*0.9,b.w+0.4,0.1,1.8,0,-0.12*s,0,B); }
}

// ---------- drawing the plot extras, roads and poles (per chunk) ----------
function plDrawItem(B,it,P){ const s=P.s;
  if(it.k==='wall'){ const {a,b,wz,gx,gw,wh,wc,gc,sideTo}=it, zc=wz+s*0.12;
    pb(B,'lam',wc,(a+gx-gw/2)/2,0,zc,gx-gw/2-a,wh,0.25); pb(B,'lam',wc,(gx+gw/2+b)/2,0,zc,b-gx-gw/2,wh,0.25);
    pb(B,'lam','#bdb6a8',(a+gx-gw/2)/2,wh,zc,gx-gw/2-a+0.1,0.1,0.35); pb(B,'lam','#bdb6a8',(gx+gw/2+b)/2,wh,zc,b-gx-gw/2+0.1,0.1,0.35);
    for(const k of [-1,1]) pb(B,'lam',wc,gx+k*(gw/2+0.2),0,zc,0.45,wh+0.4,0.45);
    for(const k of [-1,1]){ pb(B,'lam',gc,gx+k*gw/4,0.05,zc,gw/2-0.04,wh-0.1,0.08); pb(B,'lam','#1a1a1a',gx+k*gw/4,wh-0.05,zc,gw/2-0.04,0.06,0.1); }
        const sl=Math.abs(sideTo-wz); if(sl>0.6) for(const x of [a+0.12,b-0.12]) pb(B,'lam',wc,x,0,(wz+sideTo)/2,0.25,wh,sl);
    if(it.txt>=0){ const tw=Math.min(gx-gw/2-a-0.6,6.5); if(tw>2.4) put('plWall',PL_WALLGEO[it.txt],'#ffffff',a+0.3+tw/2,wh*0.55,wz-s*0.03,tw,tw/8*1.5,1,s>0?Math.PI:0,0,0,B); } }
  else if(it.k==='cont'){ const ry=0, fz=it.z-s*1.23; put('corr',CONT_G,it.c,it.x,1.3,it.z,1,1,1,ry,0,0,B);
    pb(B,'lam','#2a2622',it.x,0.05,fz-s*0.01,3.2,2.1,0.04); pb(B,'lam','#7a5a3e',it.x,0,fz-s*0.5,3.0,0.9,0.7);
    put('corr','box','#8e979c',it.x,2.75,fz-s*0.8,6.4,0.08,1.8,0,-0.1*s,0,B); plSign(B,it.sign,it.x,3.15,fz-s*0.05,4.2,0.8,s>0?Math.PI:0); }
  else if(it.k==='stall') plStall(B,it.x,it.z,it.u[0],it.u[1],it.goods);
  else if(it.k==='car') plCar(B,it.x,it.z,it.ry,it.c,it.old);
  else if(it.k==='gen') pb(B,'lam',it.c,it.x,0,it.z,1.3,1.0,0.8);
  else if(it.k==='tree') plTree(B,it.x,it.z,it.s,it.kind);
  else if(it.k==='shed'){ for(const sx of [-1,1]) for(const sz of [-1,1]) pb(B,'lam','#6a5a4a',it.x+sx*(it.w/2-0.2),0,it.z+sz*2.05,0.15,3.2,0.15);
    put('corr','box',it.c,it.x,3.25,it.z,it.w+0.6,0.1,it.d+0.6,0,0.08*s,0,B); pb(B,'lam','#4a3f35',it.x,0,it.z,2.2,0.9,1.0); }
  else if(it.k==='tyres'){ for(let k=0;k<it.n;k++) put('lam','cyl6','#1c1c1c',it.x+(k%2)*0.25,0.15+k*0.28,it.z,1.2,0.26,1.2,k,0,0,B); }
  else if(it.k==='sign'){ if(it.wall) plSign(B,it.sign,it.x,it.y,it.z,3.4,0.65,it.ry); else { pb(B,'lam','#5a4a3e',it.x,0,it.z,0.12,2.2,0.12); plSign(B,it.sign,it.x,2.6,it.z,2.6,0.8,it.ry); } }
}
// pilot extras are added to the furniture lists by chunk; this runs after lgFurniture()
function plFurniture(){ if(!PILOT_ON) return;
  // laterite ground in the blocks, worn dusty asphalt with sand and potholes at the edges
  for(const P of PL_PLOTS) if(P.ground){ const [x0,z0,x1,z1]=P.ground; put('lam','box','#76604f',(x0+x1)/2,-0.075,(z0+z1)/2,x1-x0+1.8,0.02,z1-z0+1.8);
    for(let k=0;k<10;k++) put('lam','box',PP(['#7a5a45','#6e5d50','#82604a','#6a5a4e','#857565']),PR(x0,x1),-0.064,PR(z0,z1),PR(3,9),0.01,PR(2,6),PR(0,3)); }
  for(const r of PL_ROADS){ const x0=Math.max(r.x0,PILOT.x0), x1=Math.min(r.x1,PILOT.x1), z0=Math.max(r.z0,PILOT.z0), z1=Math.min(r.z1,PILOT.z1); if(x1<=x0||z1<=z0) continue;
    const y=r.horiz?0.003:0.0035; put('lam','plane','#5f5b54',(x0+x1)/2,y,(z0+z1)/2,x1-x0,z1-z0,1,0,-HP,0);
    const len=r.horiz?x1-x0:z1-z0, a0=r.horiz?x0:z0, half=(r.horiz?r.z1-r.z0:r.x1-r.x0)/2, c=r.horiz?(r.z0+r.z1)/2:(r.x0+r.x1)/2;
    for(const side of [-1,1]) for(let t=0;t<len;){ const L=PR(1.5,6), w=PR(0.25,1.0); const m=Math.min(t+L,len), off=side*(half-w/2+0.05);
      if(PC(0.6)){ if(r.horiz) flat(PP(['#6f6559','#76695b','#6b6257']),a0+(t+m)/2,y+0.002,c+off,m-t,w); else flat(PP(['#6f6559','#76695b','#6b6257']),c+off,y+0.002,a0+(t+m)/2,w,m-t); } t=m+PR(0,3); }
    for(let k=0;k<Math.round(len/14);k++){ const t=PR(2,len-2), off=PR(-half+1,half-1), sx=PR(0.4,1.1), sz=PR(0.35,0.8), col=PP(['#3e3b37','#45423d']);
      if(r.horiz) flat(col,a0+t,y+0.003,c+off,sx,sz); else flat(col,c+off,y+0.003,a0+t,sz,sx); } }
  // plot extras, by chunk
  for(const P of PL_PLOTS) if(P.items) for(const it of P.items) lgAddF({t:'fn',x:it.x!=null?it.x:(it.a+it.b)/2,z:it.z!=null?it.z:it.wz,fn:B=>plDrawItem(B,it,P)});
  // leaning poles with two crossarms, power lines and service drops to the houses
  const poles=[];
  for(const r of PL_ROADS){ const horiz=r.horiz, half=(horiz?r.z1-r.z0:r.x1-r.x0)/2, c=horiz?(r.z0+r.z1)/2:(r.x0+r.x1)/2, lo=Math.max(horiz?r.x0:r.z0,horiz?PILOT.x0:PILOT.z0)+3, hi=Math.min(horiz?r.x1:r.z1,horiz?PILOT.x1:PILOT.z1)-3;
    let prev=null; for(let t=lo;t<hi;t+=PR(19,25)){ const off=half+1.25, x=horiz?t:c+off, z=horiz?c+off:t;
      if(ROADS.some(o=>o!==r&&x>o.x0-1&&x<o.x1+1&&z>o.z0-1&&z<o.z1+1)){ prev=null; continue; }
      const la=PR(-0.06,0.06), lb=PR(-0.06,0.06), p={x,z,horiz,la,lb,wood:PC(0.5),tr:PC(0.12),tx:x-9*Math.sin(lb),tz:z+9*Math.sin(la)}; poles.push(p); blockerC(x,z,0.4,0.4,9);
      const pv=prev; if(pv) lgAddF({t:'fn',x,z,fn:(B,wires)=>plWires(wires,pv,p)}); prev=p;
      lgAddF({t:'fn',x,z,fn:(B,wires)=>plPole(B,wires,p)}); }
    // join the first and last pilot poles to the old poles just outside the block, so the lines run on
    const mine=poles.filter(q=>q.horiz===horiz&&Math.abs((horiz?q.z:q.x)-(c+half+1.25))<0.1); if(!mine.length) continue;
    for(const end of [mine[0],mine[mine.length-1]]){ let best=null,bd=32; for(const [k,l] of FCH) for(const f of l) if(f.t==='pole'&&f.horiz===horiz&&Math.abs((horiz?f.z:f.x)-(horiz?end.z:end.x))<1.5){ const dd=Math.abs((horiz?f.x:f.z)-(horiz?end.x:end.z)); if(dd<bd){ bd=dd; best=f; } }
      if(best){ const q={tx:best.x,tz:best.z,horiz}, e=end; lgAddF({t:'fn',x:e.x,z:e.z,fn:(B,wires)=>plWires(wires,q,e)}); } } }
  // service drops: from the nearest pole to each building's street wall
  for(const b of EB){ if(!b.pilot) continue; const fz=b.z-b.pilot.s*b.d/2; let best=null,bd=22; for(const p of poles){ const dd=Math.hypot(p.x-b.x,p.z-fz); if(dd<bd){ bd=dd; best=p; } }
    if(best&&PC(0.8)){ const p=best, hx=b.x+PR(-b.w/3,b.w/3), hy=Math.min(b.h-0.4,5.8); lgAddF({t:'fn',x:hx,z:fz,fn:(B,wires)=>plSag(wires,p.tx,7.4,p.tz,hx,hy,fz-b.pilot.s*0.05,0.5)}); } }
  // the junction: danfos loading at the corner, kekes waiting, an okada park under a tree, a stall
  if(PL_J){ const {x:jx,z:jz,hw}=PL_J;
    for(const [dx,ry] of [[9,HP],[17.5,HP+0.04]]){ const x=jx+hw+dx, z=jz-hw+1.15; lgAddF({t:'fn',x,z,fn:B=>plDanfo(B,x,z,ry)}); blockerC(x,z,4.8,2.0,2.6); }
    for(let k=0;k<3;k++){ const x=jx-hw+0.95, z=jz+hw+4+k*2.7, c=PP(['#f2c418','#e8bd1c','#f2c418']); lgAddF({t:'fn',x,z,fn:B=>plKeke(B,x,z,0,c)}); blockerC(x,z,1.4,2.2,2); }
    { const x=jx-hw-5, z=jz-hw-1-3.4; lgAddF({t:'fn',x,z,fn:B=>plTree(B,x,z,1.15,'almond')}); blockerC(x,z,0.7,0.7,8);
      for(let k=0;k<4;k++){ const mx=jx-hw-8.5+k*1.25, mz=jz-hw-1-1.3, c=PP(['#b03a2e','#1f1f1f','#2b4f8a','#b03a2e']); lgAddF({t:'fn',x:mx,z:mz,fn:B=>plOkada(B,mx,mz,0.08*(k-1.5),c)}); }
      blockerC(jx-hw-6.6,jz-hw-1-1.3,5.2,1.4,1.2); }
    { const x=jx+hw+4, z=jz+hw+1+2.4; lgAddF({t:'fn',x,z,fn:B=>plStall(B,x,z,'#c0392b','#f4f1ea',['#f2c14e','#e6e6e6','#3aa0d8'])}); blockerC(x,z+0.4,1.9,1.0,1.1); }
    { const x=jx-hw-4, z=jz+hw+1+2.4; lgAddF({t:'fn',x,z,fn:B=>plStall(B,x,z,'#2e86c1','#f2c14e',['#d94f30','#7bc043','#f2c14e'])}); blockerC(x,z+0.4,1.9,1.0,1.1);
      lgAddF({t:'fn',x:x+3.5,z,fn:B=>plSign(B,0,x+3.5,0.5,z+1.0,1.8,0.5,Math.PI)}); } }
}
function plSag(wires,x0,y0,z0,x1,y1,z1,sag){ let px=x0,py=y0,pz=z0; for(let k=1;k<=6;k++){ const t=k/6, nx=x0+(x1-x0)*t, ny=y0+(y1-y0)*t-sag*4*t*(1-t), nz=z0+(z1-z0)*t; wires.push(px,py,pz,nx,ny,nz); px=nx; py=ny; pz=nz; } }
function plPole(B,wires,p){ const {x,z,horiz,la,lb}=p, col=p.wood?'#6b5644':'#a29e94';
  put('lam','cyl6',col,x-4.5*Math.sin(lb),4.5,z+4.5*Math.sin(la),p.wood?0.26:0.3,9,p.wood?0.26:0.3,0,la,lb,B);
  for(const [y,w] of [[8.6,1.9],[7.7,1.3]]) put('lam','box','#5d564c',p.tx,y,p.tz,horiz?0.12:w,0.12,horiz?w:0.12,0,0,0,B);
  if(p.tr){ put('lam','cyl6','#7b7f84',p.tx+(horiz?0:0.55),6.9,p.tz+(horiz?0.55:0),0.75,1.1,0.75,0,0,0,B); put('lam','box','#5d564c',p.tx,6.2,p.tz,horiz?0.5:1.6,0.12,horiz?1.6:0.5,0,0,0,B); }
  if(p.wood) put('lam','box','#e8e2d0',x-2.2*Math.sin(lb),2.4,z+2.2*Math.sin(la),horiz?0.32:0.02,0.45,horiz?0.02:0.32,0,0,0,B);   // a paper notice nailed to the pole
}
function plWires(wires,a,b){ for(const [o,y,sag] of [[-0.85,8.65,0.9],[-0.3,8.65,1.0],[0.3,8.65,0.95],[0.85,8.65,0.9],[-0.55,7.75,1.3],[0.55,7.75,1.4]]){ const ox=a.horiz?0:o, oz=a.horiz?o:0;
    plSag(wires,a.tx+ox,y,a.tz+oz,b.tx+ox,y,b.tz+oz,sag); } }

// ---------- hook into the planning ----------
{ const _es=ekoShell; ekoShell=function(){
    // keep every other building's per-building randomness the same: hash by its index among the old buildings
    EB.concat(PILOT_GHOST).sort((a,b)=>a.seq-b.seq).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0).forEach((b,n)=>{ b.hid=n; });   // (counting the old pilot buildings too)
    const n0=EB.length; plPlan(); for(let k=n0;k<EB.length;k++) EB[k].hid=900000+k; _es(); }; }
{ const _lf=lgFurniture; lgFurniture=function(){ _lf(); plFurniture(); }; }

// ---------- an everyday pale haze near the pilot (Lagos skies are rarely deep blue) ----------
{ const PL_HAZE=new T.Color('#dcdad2'), _c=new T.Color(); let pAmt=0;
  const _u=updateEnv; updateEnv=function(dt){ _u(dt); if(!PILOT_ON||indoor) return;
    const dx=Math.max(PILOT.x0-FX,0,FX-PILOT.x1), dz=Math.max(PILOT.z0-FZ,0,FZ-PILOT.z1), want=weather==='clear'?0.6*Math.max(0,Math.min(1,1-(Math.hypot(dx,dz)-60)/240)):0;
    pAmt=lerp(pAmt,want,Math.min(1,dt*1.5)); if(pAmt<0.01) return; const a=pAmt*(1-hAmt);
    _c.copy(PL_HAZE).multiplyScalar(1-night*0.85);
    skyU.hor.value.lerp(_c,a*0.75); skyU.top.value.lerp(_c,a*0.55); skyU.sunVis.value*=1-0.25*a;
    scene.fog.color.copy(skyU.hor.value); renderer.setClearColor(scene.fog.color);
    scene.fog.near=lerp(scene.fog.near,60,a*0.6); scene.fog.far=lerp(scene.fog.far,700,a*0.6); }; }
