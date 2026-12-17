// =====================================================================
// EKO CITY: Lagos street rules (Phase 3 visual authenticity)
// First tried on one Mushin crossroads (the pilot), then rolled out city-wide
// after the developer approved it. Rules per district family:
//  - lower-infrastructure (Mushin, Ajeg Town, Workshop Quarter, Oyingbo,
//    Isale): plots behind dirt forecourts, mostly 1-3 storeys, rusty zinc
//    roofs, compound walls and gates, outside stairs, container shops,
//    stalls, yards, dusty roads with sand and potholes, dense poles and wires
//  - developing (Masha Park, Interchange, Sabo Heights, Gadget Village):
//    mixed 2-6 storeys with offices, more walls and trees, lighter road wear
//  - modern (Royal Ikoyi, Marina Towers, Lekki Strip): buildings kept; gates,
//    gatehouses, hedges, palms and trees, kerbs on the side streets
//  - Water Town, the port and the airport are unchanged
// Crossroads scenes (danfos loading, kekes waiting, okadas under a tree,
// stalls) at some junctions only. An everyday pale haze over the city.
// Its own random numbers (PR): the old rules still draw theirs in the same
// order, so every district that keeps the old rules is exactly as before.
// ?newlook=0 (or ?pilot=0) shows the old city for comparison.
// =====================================================================
// =====================================================================
const PR_=mulberry32(5150); const PR=(a,b)=>a+PR_()*(b-a), PP=a=>a[Math.floor(PR_()*a.length)], PC=p=>PR_()<p;
const PL_PAINT=['#cfc8b9','#d9cfbb','#bdb6a8','#e2d4b4','#cdbea3','#b7c2bd','#d8bf98','#c6b09d','#e4d9c2','#aaa59b','#c9c2b0','#d3c7ad'];
const PL_BRIGHT=['#d6b04a','#7fa3c4','#d48b68','#8fb58a','#e0a2a2','#c9a0d0'];
const PL_RUST=['#6e4a36','#5f4334','#7a5640','#6b6560','#857f78','#6a5040','#74503a'];
const PL_GATE=['#2b3a4a','#1f3d2b','#3a3a3a','#5a2a2a','#2a2a2a','#40506a'];
const PL_CAR=['#c9c9c4','#7a1f1f','#2b3f5c','#d8d3c8','#3c3c3c','#8a8f94','#e0ddd5','#5b6a3a','#a39a86'];

// ---------- canvas atlases: hand-painted signboards, painted wall notices ----------
const PL_HAND=[['PURE WATER SOLD HERE','#ffffff','#c8102e'],['VULCANIZER','#f4d03f','#1a1a1a'],['POS · TRANSFER · WITHDRAWAL','#0f6b4f','#ffffff'],['MAMA IYABO PROVISIONS','#ffffff','#1f4e9a'],
  ['BARBING SALON','#1a1a1a','#f4d03f'],['RECHARGE CARD AVAILABLE','#f6f1e4','#c8102e'],['FAITH PATENT MEDICINE','#ffffff','#1f7a3a'],['AMALA & EWEDU','#7a2e1e','#ffe9b0']];
// signs that only Phase 5 places (viewing centres). They go after PL_HAND in the atlas so the seeded sign picks,
// which choose from PL_HAND.length, do not change. The clubs are made up.
const PL_HAND_X=[['BABA TEE VIEWING CENTRE','#1a3a7a','#ffffff'],['LAGOON UTD vs MAINLAND FC · N300','#f4d03f','#1a1a1a'],
  ['GOOD LUCK VIEWING CENTRE','#0f6b4f','#ffffff'],['EKO STARS vs HARBOUR CITY · N200','#ffffff','#c8102e'],['OLUWASEUN SPORTS VIEWING CENTRE','#7a2e1e','#ffe9b0'],['AJEG COMMUNITY PITCH','#1f6b3a','#ffffff'],
  ['COMPLIMENTS OF THE SEASON','#b8282b','#ffffff'],['MERRY CHRISTMAS · HAPPY NEW YEAR','#1f6b3a','#ffd34d'],   // Christmas trees (s5_xmas.js), PL_HAND.length+6 and +7
  // walk-in workshops (e8_workshops.js): these four stay last
  ['AUTO MECHANIC · PANEL BEATER','#1a1a1a','#f4d03f'],['FASHION DESIGNER · TAILORING','#ffffff','#8e2a6b'],['FURNITURE WORKS · CARPENTER','#7a4a26','#ffe9b0'],['WELDING & IRON GATES','#2e5f8a','#ffffff']];
const PL_HAND_ALL=PL_HAND.concat(PL_HAND_X);
const PL_WALL=['THIS HOUSE IS NOT FOR SALE','POST NO BILL','NO PARKING','THIS HOUSE IS NOT FOR SALE · BEWARE'];
function plHandAtlas(){ const n=PL_HAND_ALL.length, c=mkC(512,96*n), g=c.getContext('2d');
  PL_HAND_ALL.forEach((s,k)=>{ const y=k*96; g.fillStyle=s[1]; g.fillRect(0,y,512,96); g.fillStyle='rgba(0,0,0,0.08)'; for(let i=0;i<300;i++) g.fillRect(Math.random()*512,y+Math.random()*96,2,2);
    g.fillStyle=s[2]; g.textAlign='center'; g.textBaseline='middle'; let fs=46; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`; while(g.measureText(s[0]).width>480&&fs>14){ fs--; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`; }
    g.save(); g.translate(256,y+50); g.rotate((k%3-1)*0.012); g.fillText(s[0],0,0); g.restore();
    g.fillStyle='rgba(90,60,30,0.25)'; g.fillRect(0,y+88,512,8); g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=4; g.strokeRect(2,y+2,508,92); });
  return tex(c,false); }
function plWallAtlas(){ const n=PL_WALL.length, c=mkC(512,64*n), g=c.getContext('2d'); g.clearRect(0,0,512,64*n);
  PL_WALL.forEach((s,k)=>{ const y=k*64; g.fillStyle=k%2?'#1c1c1c':'#a01818'; g.textAlign='center'; g.textBaseline='middle'; let fs=38; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`;
    while(g.measureText(s).width>490&&fs>12){ fs--; g.font=`700 ${fs}px "Arial Black",Impact,sans-serif`; } g.fillText(s,256,y+34); });
  return tex(c,false); }
{ M.plHand=new T.MeshLambertMaterial({map:plHandAtlas(),vertexColors:true}); M.plWall=new T.MeshLambertMaterial({map:plWallAtlas(),alphaTest:0.45,vertexColors:true}); }
const PL_HANDGEO=PL_HAND_ALL.map((_,k)=>lgAtlasPlane(k,PL_HAND_ALL.length)), PL_WALLGEO=PL_WALL.map((_,k)=>lgAtlasPlane(k,PL_WALL.length));
// a shopfront strip w metres wide, showing w/12 of a lgShop texture (three shops per 12 m)
const PL_SHOPGEO=new Map();
function plShopGeo(w){ const k=Math.round(w*2)/2; let g=PL_SHOPGEO.get(k); if(!g){ g=new T.PlaneGeometry(1,1); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*k/12); g=g.toNonIndexed(); PL_SHOPGEO.set(k,g); } return g; }
let PL_PALMS=null; function plPalm(v){ if(!PL_PALMS) PL_PALMS=[palmGeo(301),palmGeo(317)]; return PL_PALMS[Math.abs(v)%2]; }

// ---------- small reusable models (all drawn into a chunk's batch B) ----------
// a box from y0 up, axis-aligned or turned by ry
const pb=(B,mat,c,x,y0,z,w,h,d,ry=0)=>put(mat,'box',c,x,y0+h/2,z,w,h,d,ry,0,0,B);
function plWheel(B,x,y,z,ry,r=0.33,w=0.22){ if(quality==='low') put('lam','box','#1d1d1d',x,y,z,w,r*2,r*1.6,ry,0,0,B); else put('lam','cyl6','#1d1d1d',x,y,z,r*2,w,r*2,ry,0,HP,B); }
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
function plTree(B,x,z,s,kind){
  if(quality==='low'){ // cheaper trees on Low quality: one trunk and one crown, or a palm with five fronds
    if(kind==='palm'){ put('lam','cyl6','#7a5c3e',x+0.3*s,4.2*s,z,0.4*s,8.4*s,0.4*s,0,0,-0.07,B); for(let k=0;k<5;k++){ const ry=k/5*TAU+x, [ox,oz]=rot(ry,0,1.9*s); put('lam','box','#4f9a43',x+0.6*s+ox,8.0*s,z+oz,0.9*s,0.08,4.2*s,ry,0.45,0,B); } return; }
    put('lam','cyl6','#5e4a3a',x,1.6*s,z,0.42*s,3.2*s,0.42*s,0,0,0,B); put('lam','ico0',kind==='almond'?'#4f7a3a':'#3f6430',x,4.4*s,z,5.4*s,kind==='almond'?1.8*s:3.8*s,5.4*s,x,0,0,B); return; }
  if(kind==='palm'){ put('lam',plPalm(Math.round(x)),null,x,0,z,s,s,s,x*0.37,0,0,B); return; }
  put('lam','cyl6','#5e4a3a',x,1.6*s,z,0.42*s,3.2*s,0.42*s,0,0,0,B);
  if(kind==='almond'){ for(let k=0;k<3;k++) put('lam','ico0',['#4f7a3a','#5d8a43','#466e33'][k],x+(k-1)*0.4*s,(3.0+k*1.1)*s,z+(k%2-0.5)*0.5*s,(5.6-k*1.3)*s,1.1*s,(5.2-k*1.2)*s,k,0,0,B); }
  else { put('lam','ico0','#3f6430',x,4.4*s,z,5.0*s,3.6*s,5.0*s,x,0,0,B); put('lam','ico0','#4b733a',x+0.9*s,5.1*s,z-0.5*s,3.4*s,2.6*s,3.4*s,z,0,0,B); put('lam','ico0','#365a2a',x-1.0*s,4.0*s,z+0.7*s,3.0*s,2.2*s,3.0*s,0,0,0,B); } }
function plUmbrella(B,x,z,c0,c1){ put('lam','cyl6','#d9d9d4',x,1.3,z,0.08,2.6,0.08,0,0,0,B); put('lam','cone8',c0,x,2.85,z,3.4,0.7,3.4,0,0,0,B); put('lam','cone8',c1,x,2.86,z,1.4,0.72,1.4,0,0,0,B); }

// ---------- Phase 5: townspeople baked into the chunk batches (src/folkassets.html, tools/folk) ----------
// Posed figures merge into the 'lam' batch like the props, so they cost triangles but no draw calls. They face +Z before ry.
// Picks come from mdlHash, never from the layout rng, so the city's seeded layout does not move.
// On Low only the main figure of each spot is drawn (trader, mechanic, one on each bench): buyers and the rest are left out.
const FOLK_N={stool:6,bench:6,cheer:4,squat:4,stand:6,buy:4};
function folkKey(kind,h){ return 'f_'+kind+'_'+(Math.floor(h*977)%FOLK_N[kind]); }
function folkPut(B,kind,x,z,ry,h){ return mdlPut(B,folkKey(kind,h),x,0,z,ry); }
function folkSeat(B,x,z,c){ pb(B,'lam',c||'#6a4a32',x,0,z,0.4,0.42,0.4); }                 // a low wooden stool
function folkBench(B,x,z,ry,w){ const along=Math.abs(Math.sin(ry))<0.5; pb(B,'lam','#7a5a3e',x,0.36,z,along?w:0.42,0.08,along?0.42:w); for(const k of [-1,1]) pb(B,'lam','#5e4430',x+(along?k*(w/2-0.15):0),0,z+(along?0:k*(w/2-0.15)),0.1,0.36,0.1); }
function folkOn(){ return NEWLOOK&&hasMdl('f_stool_0'); }
function plStall(B,x,z,c0,c1,goods){ plUmbrella(B,x,z,c0,c1); pb(B,'lam','#7a5a3e',x,0,z+0.4,1.8,0.85,0.9); if(quality==='low'){ pb(B,'lam',goods[0],x,0.85,z+0.4,1.5,0.22,0.6); return; } for(let k=0;k<4;k++) pb(B,'lam',goods[k%goods.length],x-0.6+k*0.4,0.85,z+0.4,0.3,0.22,0.6);
  pb(B,'lam','#3a6fb0',x+1.1,0,z-0.4,0.45,0.45,0.45); pb(B,'lam','#e8e6e0',x-1.1,0,z-0.5,0.45,0.5,0.45); }
function plSign(B,k,x,y,z,w,h,ry){ put('plHand',PL_HANDGEO[k],'#ffffff',x,y,z,w,h,1,ry,0,0,B); }


// ---------- district families and their street recipes ----------
// low: lower-infrastructure (self-built, dense, busy); dev: developing (mixed, offices, more walls and trees); mod: modern (gated, green)
// mix: share of each plot type; wall/shop: chance per plot type; tree, cont (container shop), stall, car: chance per open forecourt; scene: chance per crossroads
const PL_RECIPE={
  dense:      {fam:'low',w:[9,15.5],mix:{yard:.06,bung:.30,two:.34,flats:.24,four:.06},wall:{bung:.75,two:.5,flats:.3,four:.25},shop:{two:.3,flats:.5,four:.5},tree:.35,cont:.45,stall:.35,car:.45,scene:.16},
  workshop:   {fam:'low',w:[12,22],mix:{work:.45,yard:.25,bung:.15,two:.15},wall:{bung:.6,two:.4,work:.3},shop:{two:.2},tree:.3,cont:.5,stall:.2,car:.6,scene:.1},
  market:     {fam:'low',w:[8,13],mix:{two:.4,flats:.4,bung:.1,four:.1},wall:{bung:.1,two:.1,flats:.1,four:.1},shop:{bung:.5,two:.8,flats:.9,four:.9},tree:.15,cont:.5,stall:.7,car:.3,scene:.2},
  oldmarket:  {fam:'low',w:[7,11],mix:{old:.6,flats:.25,four:.15},wall:{old:.03,flats:.03,four:.03},shop:{old:.85,flats:.85,four:.85},tree:.1,cont:.2,stall:.55,car:.2,scene:.15,sb:[0.4,1.5]},
  oldres:     {fam:'dev',w:[12,18],mix:{two:.45,bung:.2,flats:.3,four:.05},wall:{bung:.85,two:.75,flats:.5,four:.4},shop:{two:.15,flats:.3,four:.3},tree:.55,cont:.2,stall:.2,car:.5,scene:.08},
  interchange:{fam:'dev',w:[10,16],mix:{two:.3,flats:.4,four:.2,office:.1},wall:{two:.2,flats:.2,four:.2,office:.2},shop:{two:.6,flats:.7,four:.7,office:.3},tree:.2,cont:.5,stall:.5,car:.4,scene:.2},
  campus:     {fam:'dev',w:[14,24],mix:{office:.35,flats:.35,two:.3},wall:{office:.5,flats:.5,two:.5},shop:{two:.15,flats:.2},tree:.6,cont:.15,stall:.2,car:.5,scene:.08},
  commercial: {fam:'dev',w:[16,26],mix:{office:.6,flats:.25,four:.15},wall:{office:.3,flats:.3,four:.3},shop:{flats:.5,four:.5,office:.2},tree:.4,cont:.25,stall:.3,car:.6,scene:.12},
};
const PL_DISTRICT={ajegunle:{w:[8,13],wallK:0.6}};   // Ajeg Town: narrower plots, fewer walls than Mushin
const FAM={luxury:'mod',towers:'mod',estate:'mod'}; for(const k in PL_RECIPE) FAM[k]=PL_RECIPE[k].fam;
function famAt(x,z){ if(!NEWLOOK) return null; const d=districtAt(x,z); return d&&FAM[d.style]||null; }
function rolledAt(x,z){ const d=districtAt(x,z); return !!(d&&PL_RECIPE[d.style]); }   // ignores ?newlook=0 (for the tests)
// plot types: floors, floor height, facade materials, roof choice, deepest building, setback from the street
const PL_TYPE={
  bung:  {fl:[1,1],fh:3.2,mats:['lgHouse'],roof:()=>PC(0.55)?'hip':'gable',cap:17,sb:[4,6]},
  two:   {fl:[2,2],fh:3.2,mats:['lgHouse','lgApt0','lgApt2'],roof:()=>PC(0.5)?'hip':'flat',cap:13,sb:[3,5]},
  flats: {fl:[3,3],fh:3.2,mats:['lgApt0','lgApt1','lgApt2','lgApt1'],roof:()=>'flat',cap:13,sb:[2.6,4.2]},
  four:  {fl:[4,4],fh:3.2,mats:['lgApt1','lgApt2'],roof:()=>'flat',cap:14,sb:[2.6,3.6]},
  office:{fl:[4,6],fh:3.25,mats:['lgOffice'],roof:()=>'flat',cap:16,sb:[3,5]},
  work:  {fl:[1,1],fh:6,mats:['lgWork'],roof:()=>'gable',cap:18,sb:[3,6]},
  old:   {fl:[2,3],fh:3.6,mats:['lgOld0','lgOld1','lgOld0'],roof:()=>PC(0.55)?'gable':PC(0.35)?'hip':'flat',cap:13,sb:[0.4,1.4]},
};
const PL_TEX={lgHouse:[8,2],lgOld0:[8,2],lgOld1:[8,2],lgWork:[8,1],lgApt0:[13,4],lgApt1:[13,4],lgApt2:[13,4],lgOffice:[13,4]};   // [tile metres, floors per tile]
if(NEWLOOK) for(const d of DISTRICTS) if(FAM[d.style]==='low') d.tint=d.style==='oldmarket'?'#86705c':'#7a614f';   // red-brown laterite ground

// ---------- what is where: building ghosts (old rules), items, poles ----------
const PL_PLOTS=[], PL_GROUND=[], PL_SCENES=[], PL_CORNERS=new Set(), PL_COMPOUNDS=[];
const cellIndex=()=>new Map(), cellAdd=(m,x0,z0,x1,z1,v)=>{ for(let x=Math.floor(x0/20);x<=Math.floor(x1/20);x++) for(let z=Math.floor(z0/20);z<=Math.floor(z1/20);z++){ const k=x+','+z; let l=m.get(k); if(!l){ l=[]; m.set(k,l); } l.push(v); } };
const cellHit=(m,x0,z0,x1,z1)=>{ for(let x=Math.floor(x0/20);x<=Math.floor(x1/20);x++) for(let z=Math.floor(z0/20);z<=Math.floor(z1/20);z++){ const l=m.get(x+','+z); if(l) for(const r of l) if(x1>r[0]&&x0<r[2]&&z1>r[1]&&z0<r[3]) return true; } return false; };
let PL_GHOSTS=null; const PL_OCC=cellIndex();
function plGhostHit(x0,z0,x1,z1){ if(!PL_GHOSTS){ PL_GHOSTS=cellIndex(); for(const b of PILOT_GHOST) cellAdd(PL_GHOSTS,b.x-b.w/2,b.z-b.d/2,b.x+b.w/2,b.z+b.d/2,[b.x-b.w/2,b.z-b.d/2,b.x+b.w/2,b.z+b.d/2]); } return cellHit(PL_GHOSTS,x0,z0,x1,z1); }
function plOccHit(x0,z0,x1,z1){ return cellHit(PL_OCC,x0,z0,x1,z1); }
// an item takes up ground: blocks the player (h>0) and keeps furniture out
function occ(x,z,w,d,h){ cellAdd(PL_OCC,x-w/2,z-d/2,x+w/2,z+d/2,[x-w/2,z-d/2,x+w/2,z+d/2]); if(h>0) blockerC(x,z,w,d,h); }
function plOK(x0,z0,x1,z1){ for(const [px,pz] of [[x0,z0],[x1,z1],[x0,z1],[x1,z0],[(x0+x1)/2,(z0+z1)/2]]){ if(isWater(px,pz)||nearBridge(px,pz,6)) return false; }
  return !roadHit(x0,z0,x1,z1,0.3)&&!inLandmark(x0,z0,x1,z1); }
// plot things stay inside the districts that use the new rules (some district rectangles overlap)
const plOKn=(x0,z0,x1,z1)=>plOK(x0,z0,x1,z1)&&inNew(x0,z0)&&inNew(x1,z1)&&inNew(x0,z1)&&inNew(x1,z0);
const plFree=(x,z,w,d)=>plOKn(x-w/2,z-d/2,x+w/2,z+d/2)&&!plOccHit(x-w/2,z-d/2,x+w/2,z+d/2);
const cKey=(x,z)=>x.toFixed(1)+'|'+z.toFixed(1);
function pickMix(mix){ let r=PR_(), t=0, last=null; for(const k in mix){ t+=mix[k]; last=k; if(r<t) return k; } return last; }

// ---------- plan: plots along every street front of every block in the rolled-out districts ----------
function plPlan(){ if(!NEWLOOK) return;
  for(const d of DISTRICTS){ const R=PL_RECIPE[d.style]; if(!R||!d.xs) continue; const hw=d.rw/2, fam=R.fam;
    // crossroads scenes: danfos loading, kekes waiting, okadas under a tree, stalls (some crossroads only); the pilot's crossroads always has all of them
    for(let i=1;i<d.xs.length-1;i++) for(let j=1;j<d.zs.length-1;j++){ const jx=d.xs[i], jz=d.zs[j], pilot=Math.abs(jx+319)<3&&Math.abs(jz+654)<3&&d.id==='mushin';
      const r=PR_(); if(!pilot&&r>R.scene) continue;
      if(ROADS.some(o=>o.cls!=='loc'&&o.x1>jx-40&&o.x0<jx+40&&o.z1>jz-30&&o.z0<jz+30)) continue;
      if(!roadHit(jx-1,jz-1,jx+1,jz+1)||isWater(jx,jz)||!roadHit(jx+hw+20,jz-1,jx+hw+21,jz+1)||!roadHit(jx-1,jz+hw+10,jx+1,jz+hw+11)) continue;
      const S={x:jx,z:jz,hw,fam,danfo:pilot||PC(fam==='low'?0.55:0.35),keke:pilot||PC(0.5),okada:pilot||PC(fam==='low'?0.5:0.25),stall:pilot||PC(0.6)};
      if(!S.danfo&&!S.keke&&!S.okada) S.stall=true; PL_SCENES.push(S);
      for(const [ex,ez] of [[jx-hw-1,jz-hw-1],[jx+hw+1,jz-hw-1],[jx-hw-1,jz+hw+1],[jx+hw+1,jz+hw+1]]) PL_CORNERS.add(cKey(ex,ez)); }
    for(let i=0;i<d.xs.length-1;i++) for(let j=0;j<d.zs.length-1;j++){ const xa=d.xs[i]+(i?hw:0), xb=d.xs[i+1]-(i+1<d.xs.length-1?hw:0), za=d.zs[j]+(j?hw:0), zb=d.zs[j+1]-(j+1<d.zs.length-1?hw:0);
      for(const [x0,z0,x1,z1] of splitBlock(xa+1,za+1,xb-1,zb-1)){ const W=x1-x0, D=z1-z0; if(W<8||D<8) continue;
        PL_GROUND.push({x0,z0,x1,z1,fam});
        const rows=D>=22?[[z0,1,D/2],[z1,-1,D/2]]:[[z0,1,D]], wr=(PL_DISTRICT[d.id]&&PL_DISTRICT[d.id].w)||R.w;
        for(const [zf,s,pd] of rows) for(let a=x0;a<x1-6;){ let w=PR(wr[0],wr[1]); if(x1-(a+w)<wr[0]*0.8) w=x1-a; plPlot(d,R,a,a+w,zf,s,pd); a+=w; } } } }
}
// one plot: a..b along the street, front edge at zf, the plot runs into the block in direction s (+1 south, -1 north), pd deep
function plPlot(d,R,a,b,zf,s,pd){ const W=b-a, cx=(a+b)/2, P={a,b,zf,s,pd,items:[]}, low=R.fam==='low';
  let type=pickMix(R.mix); if(type==='yard'&&W>16) type='work'; if(type==='work'&&!R.mix.work) type='yard';
  const corner=PL_CORNERS.has(cKey(b,zf))||PL_CORNERS.has(cKey(a,zf));
  if(corner&&type==='yard') type=Object.keys(R.mix).find(k=>k!=='yard')||'two';
  P.type=type; P.corner=corner; PL_PLOTS.push(P);
  const add=(it,w,d,h)=>{ if(!plFree(it.x,it.z,w,d)) return false; P.items.push(it); occ(it.x,it.z,w,d,h); return true; };
  if(type==='yard'){ // open yard: corrugated shed on posts, tyres, cars waiting for repair, a vulcanizer board
    const sw=Math.min(W-2,7), sz=zf+s*PR(5,7); if(plFree(cx,sz,sw+0.6,5.1)){ P.items.push({k:'shed',x:cx,z:sz,w:sw,d:4.5,c:PP(PL_RUST)}); occ(cx,sz,sw+0.6,5.1,0); for(const sx of [-1,1]) for(const sz2 of [-1,1]) blockerC(cx+sx*(sw/2-0.2),sz+sz2*2.05,0.3,0.3,3.2); }
    add({k:'tyres',x:a+1.4,z:zf+s*2.2,n:3+Math.floor(PR(0,3))},1.4,1.4,1.5);
    add({k:'car',x:cx,z:zf+s*(pd-4),ry:HP+PR(-0.15,0.15),c:PP(PL_CAR),old:true},4.6,2.2,1.7);
    add({k:'sign',x:b-1.2,z:zf+s*0.9,sign:1,ry:s>0?Math.PI:0},0.4,0.4,3);
    return; }
  const T_=PL_TYPE[type], floors=Math.floor(PR(T_.fl[0],T_.fl[1]+1)), fh=T_.fh, h=type==='work'?PR(5.2,7):floors*fh+0.3;
  const wallP=((R.wall[type]||0)*((PL_DISTRICT[d.id]&&PL_DISTRICT[d.id].wallK)||1)), walled=!corner&&PC(wallP);
  const sbR=R.sb&&(type==='old'||type==='flats'||type==='four')?R.sb:T_.sb, sb=Math.max(corner?6:0,PR(sbR[0],sbR[1])+(walled?1:0));
  const stair=(type==='two'||type==='flats'||type==='four')&&low&&W>=10.5&&PC(0.45)?PP([-1,1]):0;
  let l=a+PR(0.5,1.4), rr=b-PR(0.5,1.4); if(type==='old'){ l=a+PR(0.1,0.4); rr=b-PR(0.1,0.4); } if(stair<0) l=a+1.9; if(stair>0) rr=b-1.9;
  const bw=Math.max(6,rr-l), bd=Math.max(6,Math.min(pd-sb-PR(0.6,1.6),T_.cap)), bx=(l+rr)/2, bz=zf+s*(sb+bd/2);
  if(!plOKn(bx-bw/2,bz-bd/2,bx+bw/2,bz+bd/2)) return;
  const roof=T_.roof(), mat=PP(T_.mats);
  const c=type==='office'?PP(PAINT_OFFICE):type==='work'?PP(PAINT_WORK):type==='old'?PP(PAINT_OLD):low?(PC(0.16)?PP(PL_BRIGHT):PP(PL_PAINT)):(PC(0.5)?PP(PAINT_MAIN):PP(PL_PAINT));
  const shop=PC(R.shop[type]||0);
  const pl={type,floors,fh,roof,s,stair,low,shop:shop?{k:Math.floor(PR(0,5)),aw:PP(['#9aa3a8','#a7623f','#3c7a5a','#2e5f8a','#8e979c'])}:null,
    rust:PP(PL_RUST),patch:PP(PL_RUST),tanks:roof==='flat'?Math.floor(PR(type==='office'?0:1,3.99)):0,unfinished:low&&(type==='four'&&PC(0.5)||type==='flats'&&PC(0.15)),
    balcony:(type==='flats'||type==='four')&&PC(0.5)||type==='old'&&PC(0.35),ac:[],skirt:PP(['#8a6650','#93705a','#7e6050']),dish:PC(0.2)};
  for(let f=0;f<floors;f++) if(PC(type==='office'?0.8:0.6)) pl.ac.push([PR(-0.4,0.4),f]);
  EB.push({x:bx,z:bz,w:bw,d:bd,h,mat,c,st:d.style,tank:false,k:chunkKey(bx,bz),pilot:pl}); P.eb=EB[EB.length-1]; addBlocker(bx-bw/2,bz-bd/2,bx+bw/2,bz+bd/2,h+3);
  if(stair) blockerC(bx+stair*(bw/2+0.65),bz,1.3,bd,h);
  // compound wall with a shut metal gate
  if(walled){ const wz=zf+s*0.9, gw=3.6, gx=PR(a+2.4,b-2.4-gw)+gw/2, wh=PR(2.0,2.5), wc=PC(0.4)?'#a7a198':PP(PL_PAINT), gc=PP(PL_GATE), sideTo=bz-s*bd/2;
    if(plOKn(a,Math.min(wz,sideTo),b,Math.max(wz,wz+s*0.3))){
      P.items.push({k:'wall',a:a+0.15,b:b-0.15,wz,gx,gw,wh,wc,gc,sideTo,txt:low&&PC(0.4)?Math.floor(PR(0,PL_WALL.length)):-1});
      cellAdd(PL_OCC,a,Math.min(wz,sideTo),b,Math.max(wz,wz+s*0.3),[a,Math.min(wz,wz+s*0.3),b,Math.max(wz,wz+s*0.3)]);
      addBlocker(a+0.15,Math.min(wz,wz+s*0.25),b-0.15,Math.max(wz,wz+s*0.25),wh);
      for(const x of [a+0.15,b-0.4]) addBlocker(x,Math.min(wz,sideTo),x+0.25,Math.max(wz,sideTo),wh);
      if(sb>=5.2&&PC(0.6)) add({k:'car',x:PR(a+3,b-3),z:zf+s*(1.2+(sb-1.2)/2),ry:HP+PR(-0.1,0.1),c:PP(PL_CAR)},4.6,2.2,1.7); } }
  else if(!corner){ // open forecourt: a container shop, a stall, a parked car, a generator
    let used=a+0.5;
    if(PC(R.cont)&&W>=9&&sb>=3){ const x=a+0.5+3.05+PR(0,1); if(add({k:'cont',x,z:zf+s*1.7,s,c:PP(['#2e6da4','#2f7d4a','#b03a2e','#d6a42b','#6d4c8a','#7a7f86']),sign:Math.floor(PR(0,PL_HAND.length))},6.1,2.44,2.8)) used=x+3.6; }
    if(PC(R.stall)&&b-used>4.5&&sb>=2.6){ const x=PR(used+1.8,b-2), z=zf+s*Math.min(1.8,sb-0.8); if(add({k:'stall',x,z,u:PP([['#c0392b','#f4f1ea'],['#2e86c1','#f2c14e'],['#27ae60','#f4f1ea'],['#e67e22','#2c3e50']]),goods:[PP(['#d94f30','#f2c14e']),PP(['#7bc043','#e6e6e6']),PP(['#3aa0d8','#9b5de5'])]},3.4,2.2,1.1)) used=x+2.2; }
    else if(sb>=4.2&&PC(R.car)&&b-used>5) add({k:'car',x:PR(used+2.4,b-2.4),z:zf+s*(sb*0.5+0.3),ry:HP+PR(-0.12,0.12),c:PP(PL_CAR)},4.6,2.2,1.7);
    if(shop&&low&&PC(0.6)) add({k:'gen',x:bx+PR(-bw/2+1,bw/2-1),z:bz-s*(bd/2+0.8),c:PC(0.5)?'#3f6e3a':'#b03a2e'},1.4,0.9,1.1); }
  // a shade tree or a palm in some forecourts or side gaps
  if(!corner&&sb>=2.4&&PC(type==='bung'?Math.min(0.9,R.tree*1.4):R.tree)){ const tx=PC(0.5)?a+1.2:b-1.2, tz=zf+s*(walled?PR(1.8,Math.max(1.9,sb-0.8)):PR(1.2,2.0));
    if(Math.abs(tx-bx)>bw/2+0.8||Math.abs(tz-bz)>bd/2+0.8) add({k:'tree',x:tx,z:tz,s:PR(0.8,1.15),kind:PP(['mango','almond','palm','mango','almond'])},0.7,0.7,8); }
  if(!walled&&!pl.shop&&low&&PC(0.35)) P.items.push({k:'sign',x:bx+PR(-bw/3,bw/3),z:bz-s*(bd/2+0.06),wall:true,sign:Math.floor(PR(0,PL_HAND.length)),ry:s>0?Math.PI:0,y:Math.min(h-0.5,PR(2.2,2.6))});
}

// the two market sites (Isale Market, Oyingbo Market): rows of open sheds with aisles between them
const EKO_MSHEDS=[];   // the market sheds, for errands (e6_play.js)
function plMarkets(){ for(const L of LANDMARKS){ if(L.n!=='Isale Market'&&L.n!=='Oyingbo Market') continue;
    for(let x=L.x-L.w/2+5;x<L.x+L.w/2-5;x+=10) for(let z=L.z-L.d/2+4;z<L.z+L.d/2-4;z+=8.5){ const w=7, d=5.2;
      if(roadHit(x-w/2,z-d/2,x+w/2,z+d/2,1.2)||isWater(x,z)||isWater(x-w/2,z-d/2)||isWater(x+w/2,z+d/2)||nearBridge(x,z,8)||plOccHit(x-w/2,z-d/2,x+w/2,z+d/2)||PC(0.08)) continue;
      const it={k:'shed2',x,z,w,d,t:PR(-0.06,0.06),c:PP(PL_RUST.concat(['#8e979c','#9aa3a8'])),g:[PP(['#d94f30','#e06b2a','#c0392b']),PP(['#f2c14e','#7bc043','#e6e6e6']),PP(['#3aa0d8','#9b5de5','#5b8c3a'])]};
      EKO_MSHEDS.push({x,z,w,d,m:L.n}); cellAdd(PL_OCC,x-w/2,z-d/2,x+w/2,z+d/2,[x-w/2,z-d/2,x+w/2,z+d/2]);
      for(const sx of [-1,1]) for(const sz of [-1,1]) blockerC(x+sx*(w/2-0.15),z+sz*(d/2-0.15),0.2,0.2,2.8);
      for(const sz of [-1,1]) blockerC(x,z+sz*d*0.22,w-1,1.1,1.1);
      lgAddF({t:'fn',x,z,fn:B=>plDrawItem(B,it,null)}); } } }

// ---------- one building under the new rules ----------
function lgPilotBuilding(b,i,B){ const p=b.pilot, H=b.h, s=p.s, fz=b.z-s*b.d/2, fh=p.fh||3.2, lo=quality==='low';   // fz: the street-facing wall
  const tx=PL_TEX[b.mat]||[13,4], th=b.mat==='lgWork'?H:H*tx[1]/p.floors;   // one texture row per floor
  fbox(b.mat,b.x,0,b.z,b.w,H,b.d,tx[0],th,b.c,0,(i%8)/8,B);
  if(p.low!==false&&!lo) put('lam','box',p.skirt,b.x,0.3,b.z,b.w+0.06,0.6,b.d+0.06,0,0,0,B);   // red dust splashed up the bottom of the walls
  if(!lo) for(let f=1;f<p.floors;f++) put('lam','box','#bdb7aa',b.x,f*fh,b.z,b.w+0.25,0.18,b.d+0.25,0,0,0,B);   // floor slab edges
  if(p.roof==='hip'){ const rise=Math.min(b.w,b.d)*0.26; put('corr','pyr',p.rust,b.x,H+rise/2,b.z,b.w+1.5,rise,b.d+1.5,0,0,0,B);
    put('corr','box',p.patch,b.x+b.w*0.15,H+rise*0.45,b.z+s*b.d*0.18,2.2,0.08,1.6,0,0.2*s,0,B); }
  else if(p.roof==='gable'){ const ang=0.26, along=b.d>=b.w, span=along?b.w:b.d, rise=span/2*Math.tan(ang), sl=span/2/Math.cos(ang)+0.5;
    if(along){ put('lam','prism',b.c,b.x,H,b.z,b.w,rise,b.d,0,0,0,B); for(const k of [-1,1]) put('corr','box',k<0?p.rust:p.patch,b.x+k*span/4,H+rise/2+0.1,b.z,sl,0.12,b.d+1.0,0,0,-k*ang,B); }
    else { put('lam','prism',b.c,b.x,H,b.z,b.d,rise,b.w,HP,0,0,B); for(const k of [-1,1]) put('corr','box',k<0?p.rust:p.patch,b.x,H+rise/2+0.1,b.z+k*span/4,b.w+1.0,0.12,sl,0,k*ang,0,B); } }
  else { put('lam','box','#a39d90',b.x,H+0.45,b.z,b.w,0.9,b.d,0,0,0,B); flat('#7f7b72',b.x,H+0.905,b.z,b.w-0.4,b.d-0.4,B);   // parapet, and the stained roof inside it
    for(let k=0;k<(lo?Math.min(1,p.tanks):p.tanks);k++){ const tx=b.x+b.w*(0.28-k*0.2), tz=b.z+s*b.d*0.25; put('lam','box','#6a6d72',tx,H+0.75,tz,1.8,1.3,1.8,0,0,0,B); put('lam','cyl6','#1d1f22',tx,H+2.2,tz,1.6,1.6,1.6,0,0,0,B); }
    if(p.dish&&!lo) put('lam','cyl6','#e9e8e3',b.x-b.w*0.3,H+1.6,b.z-s*b.d*0.3,1.3,0.12,1.3,0.7,0.6*s,0,B);
    if(p.unfinished) for(const sx of lo?[-1,1]:[-1,0,1]) for(const sz of [-1,1]){ const px=b.x+sx*(b.w/2-0.4), pz=b.z+sz*(b.d/2-0.4); put('lam','box','#a9a59c',px,H+0.9,pz,0.45,1.8,0.45,0,0,0,B); if(!lo) put('lam','box','#5a4a3e',px,H+2.6,pz,0.08,1.6,0.08,0,0,0,B); } }
  // outside staircase up the side wall: one flight per floor with a landing, and a rail
  if(p.stair){ const sx=b.x+p.stair*(b.w/2+0.65), run=Math.min(b.d-2,5.2), ang=Math.atan2(fh,run);
    for(let f=0;f<p.floors-1;f++){ const dir=f%2?-1:1, y=f*fh+fh/2, len=Math.hypot(run,fh);
      put('lam','box','#a9a397',sx,y,b.z,1.15,0.22,len,0,dir*s*-ang,0,B); put('lam','box','#3b3a36',sx+p.stair*0.55,y+0.55,b.z,0.05,0.9,len,0,dir*s*-ang,0,B);
      put('lam','box','#a9a397',sx,(f+1)*fh,b.z+dir*s*(run/2+0.6),1.15,0.22,1.3,0,0,0,B); } }
  // balconies on the street side, with low walls and bars
  if(p.balcony) for(let f=1;f<p.floors;f++){ put('lam','box','#bdb7aa',b.x,f*fh,fz-s*0.65,b.w*0.6,0.18,1.3,0,0,0,B); put('lam','box',b.c,b.x,f*fh+0.5,fz-s*1.27,b.w*0.6,0.8,0.1,0,0,0,B);
    put('lam','box','#2e2d2a',b.x,f*fh+1.2,fz-s*1.27,b.w*0.6,0.06,0.06,0,0,0,B); }
  if(!lo) for(const [u,f] of p.ac) put('lam','box','#d8d8d4',b.x+u*b.w,f*fh+2.2,fz-s*0.32,0.9,0.55,0.6,0,0,0,B);
  // lock-up shops on the ground floor, facing the street, under a corrugated awning
  if(p.shop){ const ry=s>0?Math.PI:0; put('lgShop'+p.shop.k,plShopGeo(b.w),'#ffffff',b.x,1.8,fz-s*0.04,b.w,3.6,1,ry,0,0,B);
    put('corr','box',p.shop.aw,b.x,3.5,fz-s*0.9,b.w+0.4,0.1,1.8,0,-0.12*s,0,B);
    if(!lo&&xmasOn()&&lgHash(i,53)<0.45) xmasBulbs(B,b.x,3.25,fz-s*1.78,b.w,i);   // Christmas lights (s5_xmas.js)
    if(folkOn()&&b.w>5){ const h=lgHash(i,31); if(h<0.22){ const bx=b.x+(h/0.22-0.5)*(b.w-3.4), bz=fz-s*1.05, ry=s>0?Math.PI:0;   // a bench under the awning: people sitting out front
      folkBench(B,bx,bz,ry,1.8); folkPut(B,'bench',bx-0.42,bz,ry,h*9%1); if(h<0.12&&!lo) folkPut(B,'bench',bx+0.45,bz,ry+0.25,h*17%1); } } }
}

// ---------- drawing the plot extras (per chunk) ----------
function plDrawItem(B,it,P){ const s=P?P.s:1, lo=quality==='low';
  if(it.k==='wall'){ const {a,b,wz,gx,gw,wh,wc,gc,sideTo}=it, zc=wz+s*0.12;
    pb(B,'lam',wc,(a+gx-gw/2)/2,0,zc,gx-gw/2-a,wh,0.25); pb(B,'lam',wc,(gx+gw/2+b)/2,0,zc,b-gx-gw/2,wh,0.25);
    if(!lo){ pb(B,'lam','#bdb6a8',(a+gx-gw/2)/2,wh,zc,gx-gw/2-a+0.1,0.1,0.35); pb(B,'lam','#bdb6a8',(gx+gw/2+b)/2,wh,zc,b-gx-gw/2+0.1,0.1,0.35); }
    if(!lo) for(const k of [-1,1]) pb(B,'lam',wc,gx+k*(gw/2+0.2),0,zc,0.45,wh+0.4,0.45);
    for(const k of [-1,1]) pb(B,'lam',gc,gx+k*gw/4,0.05,zc,gw/2-0.04,wh-0.1,0.08);
    const sl=Math.abs(sideTo-wz); if(sl>0.6) for(const x of [a+0.12,b-0.12]) pb(B,'lam',wc,x,0,(wz+sideTo)/2,0.25,wh,sl);
    if(it.txt>=0){ const tw=Math.min(gx-gw/2-a-0.6,6.5); if(tw>2.4) put('plWall',PL_WALLGEO[it.txt],'#ffffff',a+0.3+tw/2,wh*0.55,wz-s*0.03,tw,tw/8*1.5,1,s>0?Math.PI:0,0,0,B); } }
  else if(it.k==='cont'){ const fz=it.z-s*1.23; put('corr',CONT_G,it.c,it.x,1.3,it.z,1,1,1,0,0,0,B);
    pb(B,'lam','#2a2622',it.x,0.05,fz-s*0.01,3.2,2.1,0.04); pb(B,'lam','#7a5a3e',it.x,0,fz-s*0.5,3.0,0.9,0.7);
    put('corr','box','#8e979c',it.x,2.75,fz-s*0.8,6.4,0.08,1.8,0,-0.1*s,0,B); plSign(B,it.sign,it.x,3.15,fz-s*0.05,4.2,0.8,s>0?Math.PI:0); }
  else if(it.k==='stall'){ plStall(B,it.x,it.z,it.u[0],it.u[1],it.goods);
    if(folkOn()){ const h=mdlHash(it.x,it.z), vz=s>0?it.z+1.25:it.z-0.45, ry=s>0?Math.PI:0, dx=(h-0.5)*0.6;   // the trader sits behind the table, facing the street
      if(h<0.85){ folkSeat(B,it.x+dx,vz); folkPut(B,'stool',it.x+dx,vz,ry,h); }
      if(h>0.55&&!lo) folkPut(B,h>0.75?'buy':'stand',it.x-dx*1.5,s>0?it.z-0.75:it.z+1.55,ry+Math.PI,h*7%1); } }
  else if(it.k==='car') plCar(B,it.x,it.z,it.ry,it.c,it.old);
  else if(it.k==='gen'){ if(!lo) pb(B,'lam',it.c,it.x,0,it.z,1.3,1.0,0.8); }
  else if(it.k==='tree') plTree(B,it.x,it.z,it.s,it.kind);
  else if(it.k==='shed'){ for(const sx of [-1,1]) for(const sz of [-1,1]) pb(B,'lam','#6a5a4a',it.x+sx*(it.w/2-0.2),0,it.z+sz*2.05,0.15,3.2,0.15);
  if(it.k==='shed'&&typeof hasMdl==='function'&&hasMdl('drum_blue')){ const h=mdlHash(it.x,it.z), sx=h<0.5?1:-1, dx=it.x+sx*(it.w/2-0.75);   // oil drums and a wheelbarrow under the shed roof
    mdlPut(B,h<0.3?'drum_red':'drum_blue',dx,0,it.z-1.3,h*6); if(h>0.4) mdlPut(B,'drum_red',dx,0,it.z-0.6,h*9); if(h>0.6&&it.w>4.5) mdlPut(B,'wheelbarrow',it.x-sx*(it.w/2-0.9),0,it.z+0.6,h>0.8?0:Math.PI); }
    put('corr','box',it.c,it.x,3.25,it.z,it.w+0.6,0.1,it.d+0.6,0,0.08*s,0,B); pb(B,'lam','#4a3f35',it.x,0,it.z,2.2,0.9,1.0);
    if(folkOn()){ const h=mdlHash(it.z,it.x), sx=h<0.5?-1:1;   // mechanics: one at the bench, one squatting on a low stool by the work
      folkPut(B,'stand',it.x,it.z+(s>0?-0.85:0.85),s>0?0:Math.PI,h);
      if(h>0.25&&!lo){ const qx=it.x+sx*Math.min(1.6,it.w/2-1), qz=it.z+(s>0?-1.6:1.6); pb(B,'lam','#3b3530',qx,0,qz,0.32,0.3,0.32); folkPut(B,'squat',qx,qz,h*12,h*5%1); } } }
  else if(it.k==='tyres'){ if(!lo) for(let k=0;k<it.n;k++) put('lam','cyl6','#1c1c1c',it.x+(k%2)*0.25,0.15+k*0.28,it.z,1.2,0.26,1.2,k,0,0,B); }
  else if(it.k==='sign'){ if(it.wall) plSign(B,it.sign,it.x,it.y,it.z,3.4,0.65,it.ry); else { pb(B,'lam','#5a4a3e',it.x,0,it.z,0.12,2.2,0.12); plSign(B,it.sign,it.x,2.6,it.z,2.6,0.8,it.ry); } }
  // modern districts
  // a live gate (yours) has its leaves drawn by homeGate
  else if(it.k==='gate'){ if(!it.live) for(const k of [-1,1]) pb(B,'lam',it.c,it.x+k*it.w/4,0.05,it.z,it.w/2-0.05,2.4,0.1); pb(B,'lam','#1a1a1a',it.x,2.45,it.z,it.w,0.08,0.12); }
  else if(it.k==='gatehouse'){ pb(B,'lam','#ece6d8',it.x,0,it.z,3,2.7,3); pb(B,'lam','#9a9488',it.x,2.7,it.z,3.8,0.2,3.8); pb(B,'lam','#2f3a40',it.x,1.2,it.z+it.f*1.52,1.6,0.9,0.04); }
  else if(it.k==='hedge') pb(B,'lam','#3f6a34',it.x,0,it.z,it.w,0.95,it.d);
  else if(it.k==='shed2'){ // open market shed: corrugated roof on four posts, two tables of goods
    for(const sx of [-1,1]) for(const sz of [-1,1]) pb(B,'lam','#6a5a4a',it.x+sx*(it.w/2-0.15),0,it.z+sz*(it.d/2-0.15),0.14,2.8,0.14);
    put('corr','box',it.c,it.x,2.9,it.z,it.w+0.5,0.08,it.d+0.5,0,it.t,0,B);
    for(const sz of [-1,1]){ pb(B,'lam','#7a5a3e',it.x,0,it.z+sz*it.d*0.22,it.w-1,0.85,1.1); if(!lo) for(let k=0;k<3;k++) pb(B,'lam',it.g[(k+(sz>0?1:0))%it.g.length],it.x-it.w*0.3+k*it.w*0.3,0.85,it.z+sz*it.d*0.22,it.w*0.22,0.25,0.8); }
    if(folkOn()){ const h=mdlHash(it.x,it.z);   // market women on stools in the middle, each facing her own table; buyers in the aisles
      for(const sz of [-1,1]){ const hh=(h*(sz>0?13:29))%1, vx=it.x+(hh-0.5)*it.w*0.5, ry=sz>0?0:Math.PI; if(hh<0.12) continue;
        folkSeat(B,vx,it.z+sz*0.22); folkPut(B,'stool',vx,it.z+sz*0.22,ry,hh);
        if(hh>0.3&&!lo) folkPut(B,hh>0.65?'buy':'stand',vx+(hh-0.6)*2,it.z+sz*(it.d*0.22+1.15),ry+Math.PI,hh*7%1); }
      if(h>0.5&&!lo){ const ex=it.x+(h>0.75?1:-1)*(it.w/2+0.2); folkPut(B,'stand',ex,it.z+(h-0.62)*3,h>0.75?-Math.PI/2:Math.PI/2,h*3%1); } } }
  else if(it.k==='road'){ for(const q of it.q) flat(q[0],q[1],q[2],q[3],q[4],q[5],B); }
}

// ---------- street furniture under the new rules (runs after lgFurniture) ----------
function plRoadSegs(r){ const len=r.horiz?r.x1-r.x0:r.z1-r.z0, a0=r.horiz?r.x0:r.z0, cuts=[];
  for(const o of ROADS){ if(o===r) continue; const lo=r.horiz?o.x0:o.z0, hi=r.horiz?o.x1:o.z1, ov=r.horiz?(o.z1>r.z0-2&&o.z0<r.z1+2):(o.x1>r.x0-2&&o.x0<r.x1+2); if(ov&&hi>a0&&lo<a0+len) cuts.push([lo-a0-1.2,hi-a0+1.2]); }
  cuts.sort((p,q)=>p[0]-q[0]); let s=0; const segs=[]; for(const [lo,hi] of cuts){ if(lo>s+2) segs.push([s,lo]); s=Math.max(s,hi); } if(len>s+2) segs.push([s,len]); return segs; }
function plFurniture(){ if(!NEWLOOK) return;
  // ground: laterite or dusty patches in each block (static, a few flat quads)
  for(const g of PL_GROUND){ const n=g.fam==='low'?4:2; for(let k=0;k<n;k++){ const x=PR(g.x0+3,g.x1-3), z=PR(g.z0+3,g.z1-3); flat(g.fam==='low'?PP(['#7a5a45','#6e5d50','#82604a','#6a5a4e']):PP(['#857a68','#7b7262','#8a8170']),x,-0.068,z,PR(4,10),PR(3,7)); } }
  const poles=[], pgrid=new Map();
  for(const r of ROADS){ if(r.cls!=='loc') continue; const mx=(r.x0+r.x1)/2, mz=(r.z0+r.z1)/2, fam=famAt(mx,mz); if(!fam) continue;
    const horiz=r.horiz, half=(horiz?r.z1-r.z0:r.x1-r.x0)/2, c=horiz?(r.z0+r.z1)/2:(r.x0+r.x1)/2, a0=horiz?r.x0:r.z0, len=horiz?r.x1-r.x0:r.z1-r.z0;
    const at=(t,off)=>horiz?[a0+t,c+off]:[c+off,a0+t];
    if(fam==='mod'){ // kerbs, and palms or shade trees along the pavements
      for(const [s0,s1] of plRoadSegs(r)) for(const side of [-1,1]){ const [x,z]=at((s0+s1)/2,side*(half+0.3)); if(isWater(x,z)) continue; if(horiz) put('lam','box','#c9c4b8',x,0.06,z,s1-s0,0.12,0.6); else put('lam','box','#c9c4b8',x,0.06,z,0.6,0.12,s1-s0);
        const d=districtAt(x,z), kind=d&&d.style==='luxury'?null:'palm';
        for(let t=s0+6;t<s1-4;t+=PR(14,20)){ const [tx,tz]=at(t,side*(half+1.4)); if(!lgFree(tx,tz,0.6)||plOccHit(tx-0.6,tz-0.6,tx+0.6,tz+0.6)) continue; const it={k:'tree',x:tx,z:tz,s:PR(0.85,1.1),kind:kind||PP(['mango','almond','almond'])};
          occ(tx,tz,0.7,0.7,8); lgAddF({t:'fn',x:tx,z:tz,fn:B=>plDrawItem(B,it,null)}); } }
      continue; }
    // worn asphalt: sand at the edges, potholes (streamed with the chunks, 40 m at a time)
    for(let t0=0;t0<len;t0+=40){ const q=[], t1=Math.min(len,t0+40);
      for(const side of [-1,1]) for(let t=t0;t<t1;){ const L=PR(1.5,6), w=PR(0.25,1.0), m=Math.min(t+L,t1); if(PC(fam==='low'?0.6:0.25)){ const [x,z]=at((t+m)/2,side*(half-w/2+0.05)); q.push([PP(['#6f6559','#76695b','#6b6257']),x,0.005,z,horiz?m-t:w,horiz?w:m-t]); } t=m+PR(0,3); }
      for(let k=0;k<(t1-t0)/(fam==='low'?14:30);k++){ const [x,z]=at(PR(t0,t1),PR(-half+1,half-1)), a=PR(0.4,1.1), b=PR(0.35,0.8); if(!roadHit(x-0.1,z-0.1,x+0.1,z+0.1)) continue; q.push([PP(['#3e3b37','#45423d']),x,0.006,z,horiz?a:b,horiz?b:a]); }
      if(q.length){ const [x,z]=at((t0+t1)/2,0), it={k:'road',q}; lgAddF({t:'fn',x,z,fn:B=>plDrawItem(B,it,null)}); } }
    // leaning poles with two crossarms, power lines (6 in the dense districts, 4 elsewhere) and service drops
    let prev=null; for(let t=3;t<len-3;t+=PR(19,25)){ const [x,z]=at(t,half+1.25);
      if(isWater(x,z)||ROADS.some(o=>o!==r&&x>o.x0-1&&x<o.x1+1&&z>o.z0-1&&z<o.z1+1)||plOccHit(x-0.3,z-0.3,x+0.3,z+0.3)||lgBHit(x-0.3,z-0.3,x+0.3,z+0.3)||inLandmark(x-0.3,z-0.3,x+0.3,z+0.3)){ prev=null; continue; }
      const la=PR(-0.06,0.06), lb=PR(-0.06,0.06), p={x,z,horiz,la,lb,wood:PC(fam==='low'?0.5:0.25),tr:PC(0.12),tx:x-9*Math.sin(lb),tz:z+9*Math.sin(la),n:fam==='low'?6:4}; poles.push(p); blockerC(x,z,0.4,0.4,9); occ(x,z,0.4,0.4,0);
      cellAdd(pgrid,x,z,x,z,p); const pv=prev; if(pv) lgAddF({t:'fn',x,z,fn:(B,wires)=>plWires(wires,pv,p)}); prev=p; lgAddF({t:'fn',x,z,fn:(B,wires)=>plPole(B,wires,p)}); }
  }
  // plot extras, by chunk
  for(const P of PL_PLOTS) for(const it of P.items) lgAddF({t:'fn',x:it.x!=null?it.x:(it.a+it.b)/2,z:it.z!=null?it.z:it.wz,fn:B=>plDrawItem(B,it,P)});
  // service drops: from the nearest pole to each building's street wall
  for(const b of EB){ if(!b.pilot) continue; const fz=b.z-b.pilot.s*b.d/2; let best=null,bd=22;
    for(let gx=Math.floor((b.x-22)/20);gx<=Math.floor((b.x+22)/20);gx++) for(let gz=Math.floor((fz-22)/20);gz<=Math.floor((fz+22)/20);gz++){ const l=pgrid.get(gx+','+gz); if(l) for(const p of l){ const dd=Math.hypot(p.x-b.x,p.z-fz); if(dd<bd){ bd=dd; best=p; } } }
    if(best&&PC(b.pilot.low?0.8:0.5)){ const p=best, hx=b.x+PR(-b.w/3,b.w/3), hy=Math.min(b.h-0.4,5.8), hz=fz-b.pilot.s*0.05; lgAddF({t:'fn',x:hx,z:fz,fn:(B,wires)=>plSag(wires,p.tx,7.4,p.tz,hx,hy,hz,0.5)}); } }
  // crossroads scenes
  for(const S of PL_SCENES){ const {x:jx,z:jz,hw}=S, put1=(x,z,w,d,h,fn,onRoad)=>{ if(isWater(x,z)||(onRoad?!roadHit(x-w/2,z-d/2,x+w/2,z+d/2):!plFree(x,z,w,d))) return; occ(x,z,w,d,h); lgAddF({t:'fn',x,z,fn}); };
    if(S.danfo) for(const [dx,ry] of [[9,HP],[17.5,HP+0.04]].slice(0,S.fam==='low'?2:1)){ const x=jx+hw+dx, z=jz-hw+1.15; put1(x,z,4.8,2.0,2.6,B=>plDanfo(B,x,z,ry),true); }
    if(S.keke) for(let k=0;k<3;k++){ const x=jx-hw+0.95, z=jz+hw+4+k*2.7, c=PP(['#f2c418','#e8bd1c','#f2c418']); put1(x,z,1.4,2.2,2,B=>plKeke(B,x,z,0,c),true); }
    if(S.okada){ const x=jx-hw-5, z=jz-hw-1-3.4; put1(x,z,0.7,0.7,8,B=>plTree(B,x,z,1.15,'almond'));
      for(let k=0;k<4;k++){ const mx=jx-hw-8.5+k*1.25, mz=jz-hw-1-1.3, c=PP(['#b03a2e','#1f1f1f','#2b4f8a','#b03a2e']); put1(mx,mz,0.5,1.4,k===0?1.2:0,B=>plOkada(B,mx,mz,0.08*(k-1.5),c)); } }
    if(S.stall){ const x=jx+hw+4, z=jz+hw+1+2.4; put1(x,z+0.4,1.9,1.0,1.1,B=>plStall(B,x,z,'#c0392b','#f4f1ea',['#f2c14e','#e6e6e6','#3aa0d8'])); }
    if(S.stall&&S.fam==='low'){ const x=jx-hw-4, z=jz+hw+1+2.4; put1(x,z+0.4,1.9,1.0,1.1,B=>{ plStall(B,x,z,'#2e86c1','#f2c14e',['#d94f30','#7bc043','#f2c14e']); plSign(B,0,x+3.5,0.5,z+1.0,1.8,0.5,Math.PI); }); } }
  // modern compounds (Royal Ikoyi): a shut gate, a gatehouse, a hedge inside the front wall, palms along the side walls, trees on the lawn
  for(const C of PL_COMPOUNDS){ const [x0,z0,x1,z1]=C, mx=(x0+x1)/2, gz=z1-0.2, add=(it,w,d,h)=>{ if(lgBHit(it.x-w/2,it.z-d/2,it.x+w/2,it.z+d/2)||plOccHit(it.x-w/2,it.z-d/2,it.x+w/2,it.z+d/2)||!plOK(it.x-w/2,it.z-d/2,it.x+w/2,it.z+d/2)) return; occ(it.x,it.z,w,d,h); lgAddF({t:'fn',x:it.x,z:it.z,fn:B=>plDrawItem(B,it,null)}); };
    if(!roadHit(mx-3.5,gz-0.1,mx+3.5,gz+0.1,0)){ const it={k:'gate',x:mx,z:gz,w:7,c:PP(['#2b2b2b','#3a3f44','#1f3d2b'])}; occ(mx,gz,7,0.2,0); it.b=blockerC(mx,gz,7,0.2,2.5); C.gate=it; lgAddF({t:'fn',x:mx,z:gz,fn:B=>plDrawItem(B,it,null)}); }
    add({k:'gatehouse',x:mx+6,z:z1-2.6,f:1},3.8,3.8,3);
    for(const [ha,hb] of [[x0+1,mx-4.2],[mx+8.5,x1-1]]) if(hb-ha>2) add({k:'hedge',x:(ha+hb)/2,z:z1-1.4,w:hb-ha,d:1.0},hb-ha,1.0,1);
    for(const x of [x0+2.2,x1-2.2]) for(let z=z0+5;z<z1-8;z+=PR(9,13)) add({k:'tree',x,z,s:PR(0.9,1.1),kind:'palm'},0.8,0.8,8);
    for(let k=0;k<3;k++) add({k:'tree',x:PR(x0+6,x1-6),z:PR(z0+6,z1-6),s:PR(1,1.3),kind:PP(['mango','almond'])},1,1,8); }
}
function plSag(wires,x0,y0,z0,x1,y1,z1,sag){ let px=x0,py=y0,pz=z0; for(let k=1;k<=6;k++){ const t=k/6, nx=x0+(x1-x0)*t, ny=y0+(y1-y0)*t-sag*4*t*(1-t), nz=z0+(z1-z0)*t; wires.push(px,py,pz,nx,ny,nz); px=nx; py=ny; pz=nz; } }
function plPole(B,wires,p){ const {x,z,horiz,la,lb}=p, col=p.wood?'#6b5644':'#a29e94';
  put('lam',quality==='low'?'box':'cyl6',col,x-4.5*Math.sin(lb),4.5,z+4.5*Math.sin(la),p.wood?0.26:0.3,9,p.wood?0.26:0.3,0,la,lb,B);
  for(const [y,w] of [[8.6,1.9],[7.7,1.3]]) put('lam','box','#5d564c',p.tx,y,p.tz,horiz?0.12:w,0.12,horiz?w:0.12,0,0,0,B);
  if(p.tr){ put('lam','cyl6','#7b7f84',p.tx+(horiz?0:0.55),6.9,p.tz+(horiz?0.55:0),0.75,1.1,0.75,0,0,0,B); put('lam','box','#5d564c',p.tx,6.2,p.tz,horiz?0.5:1.6,0.12,horiz?1.6:0.5,0,0,0,B); }
  if(p.wood&&quality!=='low') put('lam','box','#e8e2d0',x-2.2*Math.sin(lb),2.4,z+2.2*Math.sin(la),horiz?0.32:0.02,0.45,horiz?0.02:0.32,0,0,0,B);   // a paper notice nailed to the pole
}
const PL_LINES=[[-0.85,8.65,0.9],[0.85,8.65,0.9],[-0.55,7.75,1.3],[0.55,7.75,1.4],[-0.3,8.65,1.0],[0.3,8.65,0.95]];
function plWires(wires,a,b){ for(const [o,y,sag] of PL_LINES.slice(0,a.n||6)){ const ox=a.horiz?0:o, oz=a.horiz?o:0; plSag(wires,a.tx+ox,y,a.tz+oz,b.tx+ox,y,b.tz+oz,sag); } }

// ---------- hook into the planning ----------
{ const _fb=fillBlock; fillBlock=function(d,st,x0,z0,x1,z1){ const n=LAWNS.length; _fb(d,st,x0,z0,x1,z1); if(NEWLOOK&&d.style==='luxury'&&LAWNS.length>n) PL_COMPOUNDS.push([x0,z0,x1,z1]); }; }
{ const _es=ekoShell; ekoShell=function(){
    // keep every other building's per-building randomness the same: hash by its index among the old buildings (counting the replaced ones too)
    EB.concat(PILOT_GHOST).sort((a,b)=>a.seq-b.seq).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0).forEach((b,n)=>{ b.hid=n; });
    const n0=EB.length; plPlan(); for(let k=n0;k<EB.length;k++) EB[k].hid=900000+k; _es(); }; }
{ const _lf=lgFurniture; lgFurniture=function(){ _lf(); plFurniture(); if(NEWLOOK) plMarkets(); }; }

// ---------- an everyday pale haze (Lagos skies are rarely deep blue) ----------
{ const PL_HAZE=new T.Color('#dcdad2'), _c=new T.Color(); let pAmt=0;
  const _u=updateEnv; updateEnv=function(dt){ _u(dt); if(!NEWLOOK||indoor) return;
    pAmt=lerp(pAmt,weather==='clear'?0.55:0,Math.min(1,dt*1.5)); if(pAmt<0.01) return; const a=pAmt*(1-hAmt);
    _c.copy(PL_HAZE).multiplyScalar(1-night*0.85);
    skyU.hor.value.lerp(_c,a*0.75); skyU.top.value.lerp(_c,a*0.55); skyU.sunVis.value*=1-0.25*a;
    scene.fog.color.copy(skyU.hor.value); renderer.setClearColor(scene.fog.color);
    scene.fog.near=lerp(scene.fog.near,60,a*0.6); scene.fog.far=lerp(scene.fog.far,700,a*0.6); }; }

// ---------- the player's house in Eko City: the same timber house as in Port Lumen, on the lawn of a Royal Ikoyi compound ----------
// Searched without random numbers (the city's layout depends on the order of PR_ draws), after every compound has its gate, trees and hedges.
const EKO_HOME={x:0,z:0,ok:false};
// your compound's gate: two leaves that swing in when you come within about 10 m (on foot or driving) and close behind you.
// Its blocker drops to nothing while it is open. homeGateUpdate runs every frame (e5_life.js).
let HOME_GATE=null;
function homeGate(it){ it.live=true; const mat=new T.MeshLambertMaterial({color:it.c}), g=new T.Group(), leaves=[];
  for(const k of [-1,1]){ const piv=new T.Group(); piv.position.set(it.x+k*(it.w/2-0.02),0.05,it.z); const L=it.w/2-0.05;
    const m=new T.Mesh(new T.BoxGeometry(L,2.4,0.1),mat); m.position.set(-k*L/2,1.2,0); m.castShadow=true; piv.add(m);
    const bar=new T.Mesh(new T.BoxGeometry(0.06,2.4,0.14),mat); bar.position.set(-k*(L-0.1),1.2,0); piv.add(bar); g.add(piv); leaves.push({piv,k}); }
  scene.add(g); HOME_GATE={it,g,leaves,open:0}; }
function homeGateUpdate(dt){ const G=HOME_GATE; if(!G) return; const px=onFoot?av.x:pos.x, pz=onFoot?av.z:pos.z;
  const want=!indoor&&Math.hypot(px-G.it.x,pz-G.it.z)<10?1:0; G.open+=Math.sign(want-G.open)*Math.min(Math.abs(want-G.open),dt*0.8);
  for(const L of G.leaves) L.piv.rotation.y=-L.k*G.open*1.45;   // both leaves swing in, toward the house (-z)
  G.it.b.h=G.open>0.6?0:2.5; G.g.visible=!indoor; }
function ekoHome(){ if(typeof hasMdl!=='function'||!hasMdl('house')) return; const [w,h,d]=mdlSize('house'), W=w+1, D=d+1;
  const free=(x,z)=>{ const x0=x-W/2, z0=z-D/2, x1=x+W/2, z1=z+D/2+4;   // plus 4 m in front of the door
    return !lgBHit(x0,z0,x1,z1)&&!plOccHit(x0,z0,x1,z1)&&plOK(x0,z0,x1,z1)&&!roadHit(x0,z0,x1,z1,0); };
  for(const C of PL_COMPOUNDS){ const [x0,z0,x1,z1]=C; let best=null;
    for(let z=z1-D/2-6;z>z0+D/2+1;z-=1.5) for(let x=x0+W/2+1.5;x<x1-W/2-1.5;x+=1.5) if(free(x,z)){ const sc=Math.abs(x-(x0+x1)/2)+Math.abs(z-(z1-D/2-8)); if(!best||sc<best.sc) best={x,z,sc}; }
    if(!best) continue;
    const {x,z}=best; mdlPut(SB,'house',x,0,z,0); occ(x,z,w-0.6,d-0.6,h);
    put('lam','box','#b9b2a4',x,0.02,z+d/2+1.6,3.2,0.06,3.2,0,0,0,SB);   // paving in front of the door
    Object.assign(EKO_HOME,{x,z:z+d/2+1.8,ok:true});
    // the same inside as Port Lumen's house: the front door faces +z, toward the compound gate
    SHOP_DOORS.home={x:EKO_HOME.x,z:EKO_HOME.z,fx:0,fz:1,ry:0,bx:x,bz:z}; buildHomeInterior();
    addInter({x:EKO_HOME.x,z:EKO_HOME.z,r:2.2,label:()=>'Go inside',cond:()=>onFoot,act:()=>enterInterior('home')});
    if(C.gate) homeGate(C.gate);
    return; }
  console.warn('[eko] no free spot for the player\'s house');
}

// ---------- models from the user's packs, added where they fit (no random numbers: spots come from a scan, variety from a hash) ----------
// Port of Eko: Kenney factories, a tank farm and a water tower between the warehouses. Mechanic yards: oil drums and wheelbarrows.
// Markets: omolanke push carts, crates. Building sites: wheelbarrows and drums. All merged per chunk like the other street props.
function mdlHash(x,z){ let h=Math.imul(Math.round(x*10)|0,73856093)^Math.imul(Math.round(z*10)|0,19349663); h^=h>>>13; h=Math.imul(h,0x5bd1e995); return ((h^(h>>>15))>>>0)/4294967296; }
function ekoFree(x0,z0,x1,z1,m,inLm){ m=m||0; x0-=m; z0-=m; x1+=m; z1+=m;
  if(lgBHit(x0,z0,x1,z1)||plOccHit(x0,z0,x1,z1)||roadHit(x0,z0,x1,z1,1)) return false;
  if(inLm){ if(isWater(x0,z0)||isWater(x1,z1)||isWater(x0,z1)||isWater(x1,z0)) return false; } else if(!plOK(x0,z0,x1,z1)) return false;   // plOK keeps plots out of landmarks; the markets are landmarks
  for(const [cx,cz] of CONTAINERS) if(cx+6>x0&&cx-6<x1&&cz+1.3>z0&&cz-1.3<z1) return false;
  for(const w of WALLS) if(w[2]>x0&&w[0]<x1&&w[3]>z0&&w[1]<z1) return false;
  return true; }
// footprint of a model turned by ry (quarter turns only)
function mdlFoot(key,ry,sc){ const s=mdlSize(key); if(!s) return null; const q=Math.abs(Math.sin(ry||0))>0.5; return [(q?s[2]:s[0])*(sc||1),s[1]*(sc||1),(q?s[0]:s[2])*(sc||1)]; }
// ekoPlace keeps the first spot of each model in EKO_MODELS.at, for tests
function ekoPlace(key,x,z,ry,sc,solid){ const f=mdlFoot(key,ry,sc); if(!f) return false; if(!EKO_MODELS.at[key]) EKO_MODELS.at[key]=[Math.round(x),Math.round(z)]; occ(x,z,f[0],f[2],solid===false?0:f[1]); lgAddF({t:'fn',x,z,fn:B=>mdlPut(B,key,x,0,z,ry,sc)}); return true; }
// first free spot for a model on a grid over a rectangle, scanning from (x0,z0)
function ekoFit(key,ry,x0,z0,x1,z1,step,margin,sc){ const f=mdlFoot(key,ry,sc); if(!f) return null; const [w,,d]=f;
  for(let z=z0+d/2;z<=z1-d/2;z+=step) for(let x=x0+w/2;x<=x1-w/2;x+=step) if(ekoFree(x-w/2,z-d/2,x+w/2,z+d/2,margin)) return {x,z}; return null; }
const EKO_MODELS={factories:0,tanks:0,market:0,site:0,at:{}};
function ekoModels(){ if(typeof hasMdl!=='function'||!hasMdl('k_bld_a')) return; const Q=HP;
  // Port of Eko, away from the quay cranes (x > -505)
  { const d=DIST_BY_ID.apapa, X0=d.x0+8, X1=-512, Z0=d.z0+8, Z1=d.z1-8;
    const tf=(()=>{ for(let z=Z0+16;z<Z1-16;z+=6) for(let x=X0+16;x<X1-16;x+=6) if(ekoFree(x-16,z-16,x+16,z+16,1)) return {x,z}; return null; })();
    if(tf){ for(const [a,b] of [[-8,-8],[8,-8],[-8,8],[8,8]]) if(ekoPlace('k_tank',tf.x+a,tf.z+b,0)) EKO_MODELS.tanks++;
      put('lam','box','#8e8a82',tf.x,1.1,tf.z,18,0.45,0.45,0,0,0,SB); put('lam','box','#8e8a82',tf.x,1.1,tf.z,0.45,0.45,18,0,0,0,SB); }   // pipes between the tanks
    const KF=['k_bld_r','k_bld_a','k_bld_q','k_bld_b','k_bld_l','k_bld_e','k_bld_c','k_bld_t','k_bld_f','k_bld_m'];
    for(let k=0;k<KF.length&&EKO_MODELS.factories<7;k++){ const ry=(k%2)*Q, p=ekoFit(KF[k],ry,X0,Z0+k*40,X1,Z1,5,2); if(p&&ekoPlace(KF[k],p.x,p.z,ry)) EKO_MODELS.factories++; }
    const wt=ekoFit('k_watertower',0,X0,Z0+200,X1,Z1,5,2); if(wt) ekoPlace('k_watertower',wt.x,wt.z,0);
    for(let k=0;k<3;k++){ const p=ekoFit('k_tank_s',Q,X0,Z0+120+k*120,X1,Z1,4,1.5); if(p) ekoPlace('k_tank_s',p.x,p.z,Q); } }
  // Isale and Oyingbo markets: push carts and crates in the open corners
  for(const L of LANDMARKS){ if(L.n!=='Isale Market'&&L.n!=='Oyingbo Market') continue; let n=0;
    for(let z=L.z-L.d/2+3;z<L.z+L.d/2-3&&n<14;z+=2.5) for(let x=L.x-L.w/2+3;x<L.x+L.w/2-3&&n<14;x+=2.5){ const h=mdlHash(x,z); if(h>0.3) continue;
      const key=h<0.1?'pushcart':h<0.2?'crate':'crate_open', ry=h<0.1?(h<0.05?0:Q):h*20, f=mdlFoot(key,ry);
      if(!ekoFree(x-f[0]/2,z-f[2]/2,x+f[0]/2,z+f[2]/2,0.6,true)) continue; ekoPlace(key,x,z,ry); n++; EKO_MODELS.market++;
      if(key==='crate'&&ekoFree(x+0.35,z-0.3,x+0.95,z+0.3,0,true)){ ekoPlace('crate',x+0.62,z,0.2); } } }
  // building sites: a wheelbarrow and a drum by the frame
  for(const [cx,cz,w,dd] of CONSTRUCTION){ const x=cx+w/2+1.4, z=cz; if(ekoFree(x-0.5,z-1,x+0.5,z+1,0.3)){ ekoPlace('wheelbarrow',x,z,0); EKO_MODELS.site++; }
    const x2=cx-w/2-1, z2=cz+dd/4; if(ekoFree(x2-0.4,z2-0.4,x2+0.4,z2+0.4,0.2)) ekoPlace('drum_blue',x2,z2,0); }
}
// Animals in Eko: chickens in Mainland compounds and the markets, a few dogs and cats on the residential plots,
// and horses on the Lekki beach, where horse rides are a weekend sight. Herds are only built near the player (see p19_animals.js).
function ekoAnimals(){ if(typeof animalHerd!=='function'||!window.PL_ANIMALS) return;
  ANIM_OK=(x,z)=>!roadHit(x-0.3,z-0.3,x+0.3,z+0.3,0.3)&&!isWater(x,z)&&!anWall(x,z);
  const MAIN={dense:1,oldmarket:1,market:1,workshop:1,oldres:1,interchange:1,campus:1,stilts:0};
  for(const P of PL_PLOTS){ const x=(P.a+P.b)/2, z=P.zf+P.s*1.6, d=districtAt(x,z); if(!d) continue; const h=mdlHash(x,z);
    if(MAIN[d.style]&&(P.type==='old'||P.type==='bung'||P.type==='yard'||P.type==='two')&&h<0.09) animalHerd('chicken',x,z,3.5,3);
    else if(MAIN[d.style]&&h>0.97) animalHerd('dog',x,z,6,1);
    else if(h>0.955&&h<0.97) animalHerd('cat',x,z,4,1); }
  for(const L of LANDMARKS){ if(L.n!=='Isale Market'&&L.n!=='Oyingbo Market') continue;
    for(const [fx,fz] of [[-0.3,-0.3],[0.3,0.25],[-0.25,0.3]]) animalHerd('chicken',L.x+fx*L.w,L.z+fz*L.d,6,4); }
  animalHerd('horse',975,778,14,2); animalHerd('horse',1080,777,12,2);
  if(EKO_HOME.ok){ animalHerd('dog',EKO_HOME.x+5,EKO_HOME.z+3,4,1); animalHerd('chicken',EKO_HOME.x-6,EKO_HOME.z+4,4,3); }   // your guard dog and a few chickens in the compound
}

// ---------- Phase 5: viewing centres (mainland) ----------
// An open shed on a road: plank back wall with a TV showing a match (glow boxes, no new material), three benches of fans
// facing it, a generator at the side and hand-painted boards. Sites are found by scanning out from each district's centre,
// so nothing here draws from the layout rng. EKO_VC keeps them for tests and the audio zones.
const EKO_VC=[];
function vcAt(v,lx,lz){ const c=Math.cos(v.ry), sn=Math.sin(v.ry); return [v.x+lx*c+lz*sn, v.z-lx*sn+lz*c]; }   // local (x across, z toward the road) to world
function ekoViewing(){ if(!NEWLOOK) return; const W=11, D=8, Q=Math.PI/2;
  ['surulere','mushin','ajegunle','agege'].forEach((id,n)=>{ const d=DIST_BY_ID[id]; if(!d) return; const cx=(d.x0+d.x1)/2, cz=(d.z0+d.z1)/2, C=[];
    for(let z=d.z0+20;z<d.z1-20;z+=4) for(let x=d.x0+20;x<d.x1-20;x+=4) C.push([x,z,Math.hypot(x-cx,z-cz)]); C.sort((p,q)=>p[2]-q[2]);
    for(const [x,z] of C){ let v=null;
      for(const ry of [0,Math.PI,Q,-Q]){ const side=Math.abs(Math.sin(ry))>0.5, hw=(side?D:W)/2, hd=(side?W:D)/2;
        if(!ekoFree(x-hw,z-hd,x+hw,z+hd,0.8)) continue;
        const t={x,z,ry,W,D}, [ax,az]=vcAt(t,-2.5,D/2+1.2), [bx,bz]=vcAt(t,2.5,D/2+5.5);
        if(!roadHit(Math.min(ax,bx),Math.min(az,bz),Math.max(ax,bx),Math.max(az,bz),0)) continue;                    // the open side faces a road
        const [gx,gz]=vcAt(t,-W/2-1.3,0), gw=side?1.6:2.2, gd=side?2.2:1.6; if(!ekoFree(gx-gw/2,gz-gd/2,gx+gw/2,gz+gd/2,0.2)) continue;   // room for the generator
        v=t; v.hw=hw; v.hd=hd; v.gx=gx; v.gz=gz; v.gw=gw; v.gd=gd; break; }
      if(!v) continue;
      Object.assign(v,{sign:PL_HAND.length+[0,2,4,0][n],match:PL_HAND.length+(n%2?3:1),district:d.name}); EKO_VC.push(v);
      occ(x,z,2*v.hw+0.6,2*v.hd+0.6,0); occ(v.gx,v.gz,v.gw,v.gd,0);
      const side=Math.abs(Math.sin(v.ry))>0.5, bl=(lx,lz,w,d,h)=>{ const [bx,bz]=vcAt(v,lx,lz); blockerC(bx,bz,side?d:w,side?w:d,h); };
      bl(0,-(D/2-0.15),W,0.2,2.9); for(const sx of [-1,1]){ bl(sx*(W/2-0.15),D/2-0.15,0.25,0.25,3); bl(sx*(W/2-0.06),-0.6,0.12,D-1.6,1.2); }
      for(let k=0;k<3;k++) bl(0,-(D/2-0.15)+2.2+k*1.5,W-2,0.45,0.45);
      bl(-W/2-1.3,0,1.3,0.8,1.0);
      lgAddF({t:'fn',x,z,fn:B=>ekoViewingDraw(B,v)}); break; } }); }
function ekoViewingDraw(B,v){ const {W,D,ry}=v, lo=quality==='low', zb=-(D/2-0.15), zf=D/2, back=ry+Math.PI;
  const P=(mat,c,lx,y0,lz,w,h,d)=>{ const [x,z]=vcAt(v,lx,lz); pb(B,mat,c,x,y0,z,w,h,d,ry); };
  const G=(c,lx,y,lz,w,h,d)=>{ const [x,z]=vcAt(v,lx,lz); put('glow','box',c,x,y,z,w,h,d,ry,0,0,B); };
  const F=(kind,lx,lz,dry,h)=>{ const [x,z]=vcAt(v,lx,lz); folkPut(B,kind,x,z,back+dry,h); };
  for(const sx of [-1,1]) for(const sz of [-1,1]) P('lam','#6a5a4a',sx*(W/2-0.15),0,sz*(D/2-0.15),0.16,3.0,0.16);
  { const [x,z]=vcAt(v,0,0); put('corr','box','#8e979c',x,3.1,z,W+0.6,0.08,D+0.6,ry,0,0,B); }
  P('lam','#6b4a32',0,0,zb,W,2.9,0.12); if(!lo) for(let k=-2;k<=2;k++) P('lam','#5a3c28',k*W/5,0,zb+0.07,0.06,2.9,0.02);   // planks
  for(const sx of [-1,1]) P('lam','#7a5a3e',sx*(W/2-0.06),0,-0.6,0.1,1.2,D-1.6);                                                // low side walls
  // the TV: dark frame, the pitch, white lines and two teams of dots (the glow material shows at night too)
  const ty=1.8, tz=zb+0.2; P('lam','#141414',0,ty-1.0,zb+0.11,3.2,2.0,0.12);   // frame front at zb+0.17; the screen sits just in front of it
  G('#2f8a3c',0,ty,tz,2.95,1.7,0.02); G('#e8f0e8',0,ty,tz+0.006,0.04,1.62,0.02); for(const sx of [-1,1]) G('#e8f0e8',sx*1.3,ty,tz+0.006,0.3,0.62,0.02);
  if(!lo) for(let k=0;k<8;k++) G(k<4?'#e8332a':'#f2f2f2',(mdlHash(v.x+k,v.z-k)-0.5)*2.5,ty+(mdlHash(v.z+k,v.x)-0.5)*1.3,tz+0.012,0.07,0.11,0.02);
  // benches facing the screen, with fans sitting or on their feet cheering
  for(let k=0;k<3;k++){ const bz=zb+2.2+k*1.5; { const [x,z]=vcAt(v,0,bz); folkBench(B,x,z,ry,W-2.2); } if(lo&&k>0) continue;
    for(let q=0;q<7;q++){ const hq=mdlHash(v.x+q*1.3,v.z+bz), fx=-(W-3)/2+q*(W-3)/6; if(hq<(lo?0.6:0.3)) continue;
      F(hq>0.85?'cheer':'bench',fx,bz,(hq-0.6)*0.3,hq*11%1); } }
  if(!lo) for(let q=0;q<3;q++){ const hq=mdlHash(v.x-q,v.z+q); if(hq<0.4) continue; F('stand',(q-1)*(W/2-1),zf-0.9,0,hq); }   // standing at the back
  // the generator, a board over the front and the fixture board on a post
  P('lam','#b03a2e',-W/2-1.3,0,0,1.3,1.0,0.8); P('lam','#2a2a2a',-W/2-1.3,1.0,0.25,0.1,0.35,0.1);
  { const [x,z]=vcAt(v,0,zf+0.32); plSign(B,v.sign,x,3.55,z,5.2,1.0,ry); }
  P('lam','#5a4a3e',W/2+0.9,0,zf+0.6,0.12,2.2,0.12); { const [x,z]=vcAt(v,W/2+0.9,zf+0.66); plSign(B,v.match,x,2.6,z,2.8,0.8,ry); } }
