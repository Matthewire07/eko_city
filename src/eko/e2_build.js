// =====================================================================
// EKO CITY: builders
// Far away every building is one instance in a single low-detail mesh
// (EKO_SHELL). Near the player, 200 m chunks are built with facades,
// roofs and tanks a few at a time and thrown away again when far, and
// their low-detail copies are hidden while they are loaded.
// Collision for every building is registered once at start (it is cheap).
// =====================================================================
const EB=[];              // every building: {x,z,w,d,h,mat,c,roof,tank,cx}
const ECH=new Map();      // chunk key -> {k,cx,cz,list:[idx],g:null,i0,i1}
// detailed buildings load within ECH_LOAD m and drop beyond ECH_DROP m (closer on Low quality, to keep draw calls down)
const ECH_SIZE=200, ECH_LOAD=330, ECH_DROP=460, ECH_LOAD_LOW=230, ECH_DROP_LOW=330;
const ekoLm=c=>new T.MeshLambertMaterial({color:c});
// a flat horizontal quad (2 triangles), for paint and other things seen only from above
function flat(col,x,y,z,sx,sz,batch=SB){ put('lam','plane',col,x,y,z,sx,sz,1,0,-HP,0,batch); }
// Lagos street rules (e2c_streets.js) replace the old building rules in the rolled-out districts; ?newlook=0 (or ?pilot=0) shows the old city.
// PILOT is the crossroads the rules were first tried on.
const PILOT={x0:-414,x1:-268,z0:-709,z1:-605}, NEWLOOK=!/[?&](pilot|newlook)=0/.test(location.search);
const PILOT_GHOST=[]; let EB_SEQ=0;   // buildings the old rules would have placed there (furniture planning still checks against them, so its random numbers don't change)
function inNew(x,z){ const f=famAt(x,z); return f==='low'||f==='dev'; }
function chunkKey(x,z){ return Math.floor((x+1400)/ECH_SIZE)+','+Math.floor((z+1100)/ECH_SIZE); }

// ---------- ground and water ----------
function ekoGround(){
  const g=new T.Mesh(new T.PlaneGeometry(2*EKO.W+400,EKO.SEA-EKO.N+400),ekoLm('#8c7a62')); g.rotation.x=-HP; g.position.set(0,-0.3,(EKO.SEA+EKO.N)/2); g.receiveShadow=true; scene.add(g);
  // district tints and beach
  for(const d of DISTRICTS){ if(d.style==='stilts') continue; put('lam','box',d.tint,(d.x0+d.x1)/2,-0.13,(d.z0+d.z1)/2,d.x1-d.x0,0.1,d.z1-d.z0); }
  for(const [x0,x1] of [[-300,520],[900,EKO.W]]) put('lam','box','#e6d29e',(x0+x1)/2,-0.075,779,x1-x0,0.05,42);
  put('lam','box','#c9c4b8',710,0.4,781,380,0.8,38);                         // Marina sea wall promenade
}
// one water material for lagoon, channel and ocean; Port Lumen's day/night code recolours it through WATER
const EKO_WATER_MAT=new T.MeshPhongMaterial({color:'#4c8a84',shininess:40,specular:0x223333,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
const EKO_SEA_MAT=EKO_WATER_MAT.clone(); EKO_SEA_MAT.color.set('#2f7d93');
function shapeMesh(pts,y,mat=EKO_WATER_MAT){ const s=new T.Shape(); pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1])); const g=new T.ShapeGeometry(s); g.rotateX(-HP);
  const m=new T.Mesh(g,mat); m.position.y=y; scene.add(m); return m; }
// stand-ins for Port Lumen objects that the shared day/night code updates (street lamps, light pools, lighthouse beam)
WATER={material:new T.MeshBasicMaterial()}; LAMPHEADS={material:new T.MeshBasicMaterial()}; POOLS={material:new T.MeshBasicMaterial()}; BEAM={m:new T.MeshBasicMaterial(),g:new T.Object3D()};
let EKO_WATER=[];
function ekoWater(){
  const lag=[]; for(let x=-300;x<=EKO.W+200;x+=10) lag.push([x,shN(x)]); for(let x=EKO.W+200;x>=-300;x-=10) lag.push([x,shS(x)]);
  EKO_WATER.push(shapeMesh(lag,-0.03));
  EKO_WATER.push(shapeMesh([[-470,150],[-300,150],[-300,EKO.SEA+2],[-470,EKO.SEA+2]],-0.03));
  EKO_WATER.push(shapeMesh([[-EKO.W-1200,EKO.SEA],[EKO.W+1200,EKO.SEA],[EKO.W+1200,EKO.SEA+2000],[-EKO.W-1200,EKO.SEA+2000]],-0.02,EKO_SEA_MAT));
  // the lagoon edge: a low concrete or earth bank so the shoreline reads clearly
  for(let x=-300;x<EKO.W;x+=10){ put('lam','box','#8b8576',x+5,0.06,shN(x+5)-1,10.5,0.5,2.5); put('lam','box','#8b8576',x+5,0.06,shS(x+5)+1,10.5,0.5,2.5); }
}

// ---------- roads ----------
function ekoPlanRoads(){
  for(const r of MAIN_ROADS) layRoad(r.ax,r.az,r.bx,r.bz,r.w,r.cls);
  for(const d of DISTRICTS){ if(!d.sp) continue;
    const near=(v,axis)=>MAIN_ROADS.some(r=>{ const horiz=r.az===r.bz; return (axis==='x'?!horiz&&Math.abs(r.ax-v)<d.sp*0.55:horiz&&Math.abs(r.az-v)<d.sp*0.55); });
    d.xs=[d.x0]; for(let x=d.x0+d.sp;x<d.x1-d.sp*0.5;x+=d.sp+eR(-6,6)) if(!near(x,'x')) d.xs.push(x); d.xs.push(d.x1);
    d.zs=[d.z0]; for(let z=d.z0+d.sp;z<d.z1-d.sp*0.5;z+=d.sp+eR(-6,6)) if(!near(z,'z')) d.zs.push(z); d.zs.push(d.z1);
    for(let i=1;i<d.xs.length-1;i++) layRoad(d.xs[i],d.z0,d.xs[i],d.z1,d.rw,'loc');
    for(let j=1;j<d.zs.length-1;j++) layRoad(d.x0,d.zs[j],d.x1,d.zs[j],d.rw,'loc'); }
}
function ekoRoads(){
  for(const r of ROADS){ const cx=(r.x0+r.x1)/2, cz=(r.z0+r.z1)/2, w=r.x1-r.x0, d=r.z1-r.z0;
    put('lam','box',r.cls==='loc'?(famAt(cx,cz)==='low'?'#5f5b54':'#4a4b4f'):'#3a3c41',cx,-0.03,cz,w,0.06,d);   // side streets in the lower-infrastructure districts are dusty
    // kerbs on the main roads
    if(r.cls!=='loc') for(const s of [-1,1]){ if(r.horiz) put('lam','box','#bdb8ac',cx,0.06,cz+s*(d/2+0.4),w,0.12,0.8); else put('lam','box','#bdb8ac',cx+s*(w/2+0.4),0.06,cz,0.8,0.12,d); }
    // markings: yellow centre line on expressways, white dashes elsewhere
    const len=r.horiz?w:d;
    if(r.cls==='exp'){ for(const s of [-0.35,0.35]){ if(r.horiz) flat('#e8c547',cx,0.011,cz+s,len,0.25); else flat('#e8c547',cx+s,0.011,cz,0.25,len); }
      for(const s of [-1,1]) for(let t=-len/2+3;t<len/2-3;t+=9){ if(r.horiz) flat('#e9e7df',cx+t,0.011,cz+s*r.w/4,4,0.2); else flat('#e9e7df',cx+s*r.w/4,0.011,cz+t,0.2,4); } }
    else if(len>12) for(let t=-len/2+3;t<len/2-3;t+=8){ if(r.cls==='loc'&&famAt(cx,cz)==='low') break; if(r.horiz) flat('#d9d6cc',cx+t,0.011,cz,3,0.18); else flat('#d9d6cc',cx,0.011,cz+t,0.18,3); }
  }
}

// ---------- bridges: deck segments, barriers, lamps, piers ----------
function ekoBridges(){
  for(const b of BRIDGES){ const seg=8;
    for(let s=0;s<b.len;s+=seg){ const s1=Math.min(b.len,s+seg), m=(s+s1)/2, h0=bridgeProfile(b,s), h1=bridgeProfile(b,s1), hm=(h0+h1)/2, L=s1-s, pitch=Math.atan2(h1-h0,L);
      const x=b.ax+b.ux*m, z=b.az+b.uz*m;
      put('lam','box','#8f8c86',x,hm-0.55,z,b.w,1.1,L+0.05,b.ry,-pitch);         // deck
      put('lam','box','#3b3d42',x,hm+0.02,z,b.w-1.6,0.06,L+0.05,b.ry,-pitch);    // asphalt
      for(const sd of [-1,1]){ const [ox,oz]=rot(b.ry,sd*(b.w/2-0.3),0); put('lam','box','#d8d3c6',x+ox,hm+0.5,z+oz,0.5,1.0,L+0.05,b.ry,-pitch); }
      const [lx,lz]=rot(b.ry,0,0); if(b.w>18) put('lam','box','#d8d3c6',x+lx,hm+0.35,z+lz,0.8,0.7,L+0.05,b.ry,-pitch);  // median
      if(hm>1.5&&Math.round(s/seg)%5===0) for(const sd of [-1,1]){ const [px,pz]=rot(b.ry,sd*(b.w/2-2.5),0); put('lam','cyl','#8f8c86',x+px,(hm-1.1-3)/2,z+pz,1.6,hm-1.1+3,1.6); }  // piers into the water
      if(Math.round(s/seg)%4===0) for(const sd of [-1,1]){ const [px,pz]=rot(b.ry,sd*(b.w/2-0.3),0); put('lam','box','#4a4d55',x+px,hm+4,z+pz,0.2,8,0.2); const [qx,qz]=rot(b.ry,sd*(b.w/2-1.4),0); put('glow','box','#fff3c8',x+qx,hm+7.9,z+qz,1.2,0.18,0.5,b.ry); }
    }
    for(let s=0;s<b.len;s+=2){ /* collision for walking under ramps is not needed: decks are reached from the ends */ }
  }
}

// ---------- landmarks (blocked out for Phase 2) ----------
function ekoLandmarks(){
  // airport: terminal, control tower, runway, apron, a parked plane
  { const x=985,z=-760; fbox('glass3',x,0,z-20,170,15,34,24,6); box('lam','#e9e5da',x,15,z-20,180,1.4,42); box('lam','#dcd8cc',x,0,z+5,150,0.4,18);
    put('lam','cyl','#e4e0d4',x+120,12,z-30,6,24,6); put('phong','box','#2a3a48',x+120,26.5,z-30,12,5,12); box('lam','#3b3d42',x+120,29,z-30,13,0.6,13);
    put('lam','box','#3e4046',x,-0.03,-890,480,0.05,46); for(let t=-220;t<230;t+=24) put('glow','box','#f2f0e8',x+t,0.005,-890,12,0.01,0.6);
    put('lam','box','#6c6e72',x,-0.04,-830,420,0.04,60);
    const px=x-60,pz=-830; put('lam','cyl','#f4f4f2',px,4,pz,4.2,30,4.2,0,0,HP); put('lam','box','#f4f4f2',px,3.4,pz,2,0.6,34); put('lam','box','#e2b33a',px+13,7,pz,0.5,6,4.5); put('lam','box','#f4f4f2',px+13,4.4,pz,3.5,0.4,12);
    blockerC(x,z-20,170,34,15); blockerC(x+120,z-30,7,7,28); blockerC(px,pz,30,5,6); blockerC(px,pz,2.5,34,4); }
  // stadium: bowl of stands around a pitch
  { const x=-980,z=-150; const pg=new T.Mesh(new T.PlaneGeometry(70,46),M.pitch); pg.rotation.x=-HP; pg.position.set(x,0.06,z); pg.receiveShadow=true; scene.add(pg);
    for(let k=0;k<36;k++){ const a=k/36*TAU, rx=Math.cos(a)*68, rz=Math.sin(a)*52; put('lam','box',k%2?'#2e7d4f':'#e8e4d8',x+rx,0,z+rz,12,16,10,-a+HP); put('lam','box','#c3bdb0',x+rx*1.08,16,z+rz*1.08,13,1,12,-a+HP); }
    for(let k=0;k<18;k++){ const a=k/18*TAU; const bx=x+Math.cos(a)*70, bz=z+Math.sin(a)*54; blockerC(bx,bz,14,14,16); } }
  // Arts Roundabout theatre: round hall under a wide flared "hat"
  { const x=-860,z=70; put('lam','cyl','#d9d2c0',x,7,z,34,14,34); put('lam','cyl','#7a6f63',x,16,z,46,4,46); put('lam','cone','#8b7e70',x,21,z,40,8,40);
    for(let k=0;k<16;k++){ const a=k/16*TAU; put('lam','box','#5c534a',x+Math.cos(a)*45,8,z+Math.sin(a)*45,1.2,16,1.2); }
    blockerC(x,z,48,48,20); }
  // Interchange terminal: long canopies over bus bays, a footbridge over the expressway
  { const x=-430,z=-385; for(const dz of [-30,0,30]){ put('lam','box','#2f6e9b',x,7.2,z+dz,140,0.5,16); for(let t=-64;t<=64;t+=16) for(const s of [-1,1]) put('lam','box','#c9c5bb',x+t,0,z+dz+s*6.5,0.5,7.2,0.5); }
    put('lam','box','#3b3d42',x,-0.035,z,160,0.05,100);
    const fx=-430; put('lam','box','#d6d1c4',fx,7,-470,5,0.8,40); for(const s of [-1,1]){ put('lam','box','#2f6e9b',fx,8.4,-470,5,0.15,40); put('lam','box','#c9c5bb',fx,0,-470+s*18,1.2,7,1.2); put('lam','box','#c9c5bb',fx+s*2.2,7.4,-470,0.15,1,40); }
    for(const dz of [-30,0,30]) for(let t=-64;t<=64;t+=32) blockerC(x+t,z+dz,1,14,7.2,'wall'); }
  // university gate
  { const x=160,z=-445; for(const s of [-1,1]) box('lam','#efe6cf',x+s*12,0,z,4,9,4); box('lam','#1f5a3c',x,9,z,30,2.4,4.4);
    const c=mkC(256,48), g=c.getContext('2d'); g.fillStyle='#1f5a3c'; g.fillRect(0,0,256,48); g.fillStyle='#f3d35b'; g.font='700 24px "Chakra Petch",sans-serif'; g.textAlign='center'; g.fillText('UNIVERSITY OF SABO',128,32);
    const m=new T.Mesh(new T.PlaneGeometry(22,2),new T.MeshLambertMaterial({map:new T.CanvasTexture(c)})); m.position.set(x,10.2,z-2.25); m.rotation.y=Math.PI; scene.add(m); }
  // Lekki gate: canopy over Island Way
  { const x=960,z=560; put('lam','box','#e8e4d8',x,8,z,16,1.6,46); for(const dz of [-20,-7,7,20]) box('lam','#c9c5bb',x,0,z+dz,2.4,8,1.6); }
  // port cranes along the channel quay and container stacks
  { for(let z=230;z<=760;z+=75){ const x=-488; for(const s of [-1,1]) box('lam','#d9842b',x+s*7,0,z-6,1.4,34,1.4), box('lam','#d9842b',x+s*7,0,z+6,1.4,34,1.4);
      put('lam','box','#e09a3a',x+6,35,z,46,2.4,3); put('lam','box','#2b2d33',x-6,38,z,8,5,8); put('lam','box','#5b5e66',x+26,33,z,1,4,1); }
    put('lam','box','#8f8b80',-485,0.05,490,30,0.1,580); }
  // Water Town: stilt houses and plank walkways over the lagoon edge
  ekoStilts();
  // Marina towers' sea wall railings
  for(let x=530;x<890;x+=4) put('lam','box','#e4e1d8',x,1.3,798,0.15,1,0.15);
}
function ekoStilts(){ const d=DIST_BY_ID.makoko;
  const walk=(x0,z0,x1,z1)=>{ DECKS.push({x0,z0,x1,z1,y:1.15}); put('lam','box','#8a6a48',(x0+x1)/2,1.05,(z0+z1)/2,x1-x0,0.2,z1-z0); };
  const spine=-212; walk(d.x0+4,spine-1.2,d.x1-4,spine+1.2);
  for(let x=d.x0+14;x<d.x1-10;x+=26){ const top=shN(x)-1; if(top>spine-2) walk(x-1.1,top,x+1.1,spine); walk(x-1.1,spine,x+1.1,spine+52); }
  // landing: a jetty from the mainland shore to the spine
  const jx=d.x0+40; walk(jx-1.5,shN(jx)-4,jx+1.5,spine);
  for(let x=d.x0+8;x<d.x1-14;x+=13){ for(const side of [-1,1]){ const z=spine+side*eR(8,16)+(side>0?eI(0,2)*16:0); if(!isWater(x,z)) continue;
      const w=eR(5,7.5), dd=eR(5,7), h=eR(2.6,3.4), c=ePick(['#9b7a55','#8d6c4b','#a88964','#7d6448','#b89a72']);
      for(const sx of [-1,1]) for(const sz of [-1,1]) put('lam','box','#5b4630',x+sx*(w/2-0.3),-1,z+sz*(dd/2-0.3),0.25,2.2,0.25);
      put('lam','box','#7c6a55',x,1.05,z,w+0.6,0.25,dd+0.6); put('lam','box',c,x,1.2+h/2,z,w,h,dd);
      put('corr','box',ePick(['#9aa3a8','#a7623f','#8e979c']),x,1.35+h,z,w+1.2,0.18,dd+1.2,0,side*0.18);
      put('lam','box','#3a2c20',x,1.2+0.95,z+side*-(dd/2+0.01),0.9,1.9,0.06);
      walk(x-0.8,Math.min(z,spine),x+0.8,Math.max(z,spine));
      DECKS.push({x0:x-w/2-0.3,z0:z-dd/2-0.3,x1:x+w/2+0.3,z1:z+dd/2+0.3,y:1.15}); blockerC(x,z,w,dd,1.2+h+1.15); } }
  // canoes tied up along the walkways
  for(let k=0;k<14;k++){ const x=eR(d.x0+10,d.x1-10), z=spine+ePick([-1,1])*eR(3,5); const g=new T.Mesh(new T.CylinderGeometry(0.45,0.45,6,8,1),ekoLm(ePick(['#6b4a2e','#7d5735','#4f3826']))); g.rotation.set(HP,0,HP); g.scale.set(1,1,0.5); g.position.set(x,0.25,z); scene.add(g); }
}

// ---------- district planning: one list of buildings with collision, plus the low-detail shell ----------
// paint colours (the facade textures are near-white, so these are the walls' colours)
const PAINT_MAIN=['#efe3c8','#f1dc9a','#f0c9a8','#b9d3e3','#c7e0c8','#efc6c6','#e6e1d6','#d9b77e','#d6c8e0','#cfc9bd'];
const PAINT_OLD=['#f2d8a0','#e9b99a','#cde3d0','#f0e6cf','#d7a77c','#bcd2e2','#e8c9c0'];
const PAINT_OFFICE=['#e8e4dc','#d8d4cb','#cfd3d6','#e2d6c2'];
const PAINT_HOUSE=['#f4f1ea','#efe7d6','#e9dccb','#f3ead2','#e4e8e2'];
const PAINT_WORK=['#c9c2b3','#b9b2a3','#d2c6ad','#a9a59c','#c2b9a6'];
const STYLE={
  dense:     {mats:['lgApt0','lgApt1','lgApt2','lgApt0','lgApt2'], cols:PAINT_MAIN, fw:[7,12], fd:[8,13], fh:[5,13], gap:[0.4,1.6], tank:0.45},
  workshop:  {mats:['lgWork','lgWork','lgWork','lgApt2'], cols:PAINT_WORK, fw:[10,20], fd:[10,18], fh:[3.5,7], gap:[2,6], tank:0.2},
  oldres:    {mats:['lgHouse','lgApt1','lgApt0','lgHouse','lgOld0'], cols:PAINT_MAIN, fw:[10,16], fd:[10,14], fh:[6,11], gap:[3,7], tank:0.5, wall:0.35},
  commercial:{mats:['lgOffice','lgOffice','glass3','glass0','lgApt0','lgOffice'], cols:PAINT_OFFICE, fw:[16,28], fd:[14,24], fh:[12,34], gap:[3,6], tank:0.3},
  interchange:{mats:['lgApt0','lgApt2','lgOffice','lgWork','lgApt1'], cols:PAINT_MAIN, fw:[12,22], fd:[12,20], fh:[6,16], gap:[2,5], tank:0.3},
  campus:    {mats:['lgOffice','lgApt1','lgOffice'], cols:PAINT_OFFICE, fw:[24,40], fd:[14,20], fh:[8,15], gap:[8,14], tank:0.2},
  market:    {mats:['lgWork','lgApt2','lgApt0','lgWork'], cols:PAINT_MAIN, fw:[16,30], fd:[12,20], fh:[4,9], gap:[2,5], tank:0.2},
  oldmarket: {mats:['lgOld0','lgOld1','lgApt0','lgApt2','lgOld1'], cols:PAINT_OLD, fw:[7,11], fd:[9,14], fh:[8,18], gap:[0.2,1], tank:0.4},
  luxury:    {mats:['lgHouse','lgHouse','lgOffice'], cols:PAINT_HOUSE, fw:[16,24], fd:[14,20], fh:[8,12], gap:[20,30], tank:0, wall:1},
  towers:    {mats:['glass0','glass1','glass2','glass3','glass5','lgOffice'], cols:PAINT_OFFICE, fw:[22,34], fd:[22,34], fh:[40,120], gap:[16,26], tank:0},
  estate:    {mats:['lgHouse','lgHouse','lgApt1','lgHouse'], cols:PAINT_HOUSE, fw:[11,15], fd:[11,14], fh:[7,10], gap:[5,8], tank:0.2, wall:0.6, build:0.15},
  port:      {mats:['lgWork'], cols:PAINT_WORK, fw:[40,70], fd:[24,34], fh:[9,13], gap:[10,16], tank:0},
};
for(const k in STYLE) STYLE[k].id=k;
function addBuilding(st,x,z,w,d,h,matOverride){ if(isWater(x-w/2,z-d/2)||isWater(x+w/2,z+d/2)||isWater(x-w/2,z+d/2)||isWater(x+w/2,z-d/2)) return false;
  if(roadHit(x-w/2,z-d/2,x+w/2,z+d/2,1.5)||inLandmark(x-w/2,z-d/2,x+w/2,z+d/2)) return false;
  for(const [px,pz] of [[x,z],[x-w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],[x+w/2,z-d/2]]) if(nearBridge(px,pz,6)) return false;
  const mat=matOverride||ePick(st.mats), c=ePick(st.cols), tank=ekoRng()<(st.tank||0), seq=EB_SEQ++; if(inNew(x,z)){ PILOT_GHOST.push({x,z,w,d,seq,k:chunkKey(x,z)}); return true; }
  const i=EB.length; EB.push({x,z,w,d,h,mat,c,st:st.id,tank,k:chunkKey(x,z),seq});
  addBlocker(x-w/2,z-d/2,x+w/2,z+d/2,h); return true; }
// fill one block (between streets) according to the district style
function fillBlock(d,st,x0,z0,x1,z1){ const W=x1-x0, D=z1-z0; if(W<8||D<8) return;
  if(d.style==='towers'){ // one or more towers per block, each on a low podium
    const nx=Math.max(1,Math.floor(W/44)), nz=Math.max(1,Math.floor(D/44));
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const cw=W/nx, cd=D/nz, w=Math.min(cw-8,eR(...st.fw)), dd=Math.min(cd-8,eR(...st.fd)); if(w<10||dd<10) continue;
      const cx=x0+cw*(i+0.5)+eR(-2,2), cz=z0+cd*(j+0.5)+eR(-2,2); if(addBuilding(st,cx,cz,w,dd,eR(...st.fh))) addBuilding(st,cx,cz,Math.min(cw-3,w+8),Math.min(cd-3,dd+8),eR(5,8),'lgOffice'); }
    return; }
  if(d.style==='luxury'){ // walled compounds: perimeter wall with a gate gap, a big house inside
    const cx=(x0+x1)/2, cz=(z0+z1)/2; if(isWater(cx,cz)||roadHit(x0+1,z0+1,x1-1,z1-1,0)||inLandmark(x0,z0,x1,z1)) return;
    const wh=3.0, gate=7; WALLS.push([x0,z0,x1,z0+0.4,wh],[x0,z1-0.4,(x0+x1)/2-gate/2,z1,wh],[(x0+x1)/2+gate/2,z1-0.4,x1,z1,wh],[x0,z0,x0+0.4,z1,wh],[x1-0.4,z0,x1,z1,wh]);
    if(ekoRng()<0.22) addBuilding(st,cx,cz,eR(16,22),eR(16,22),eR(30,55),ePick(['glass2','lgApt1']));
    else addBuilding(st,cx+eR(-4,4),cz-eR(2,6),Math.min(W-14,eR(...st.fw)),Math.min(D-18,eR(...st.fd)),eR(...st.fh));
    LAWNS.push([x0+0.5,z0+0.5,x1-0.5,z1-0.5]); return; }
  if(d.style==='port'){ for(let z=z0+6;z<z1-20;z+=eR(...st.fd)+eR(...st.gap)){ const dd=eR(...st.fd); addBuilding(st,(x0+x1)/2,z+dd/2,Math.min(W-10,eR(...st.fw)),dd,eR(...st.fh)); }
    for(let k=0;k<10;k++){ const x=eR(x0+6,x1-6), z=eR(z0+6,z1-6); CONTAINERS.push([x,z,ekoRng()<0.5]); } return; }
  // generic: buildings in rows along each side of the block, facing the street
  const placeRow=(horiz,fixed,from,to,dir)=>{ for(let t=from;t<to;){ const w=eR(...st.fw), dd=eR(...st.fd); if(t+w>to) break; const cx=horiz?t+w/2:fixed+dir*dd/2, cz=horiz?fixed+dir*dd/2:t+w/2;
      if(!(st.build&&ekoRng()<st.build&&(CONSTRUCTION.push([cx,cz,horiz?w:dd,horiz?dd:w]),true))) addBuilding(st,cx,cz,horiz?w:dd,horiz?dd:w,eR(...st.fh)); t+=w+eR(...st.gap); } };
  const m=1.5; placeRow(true,z0+m,x0+m,x1-m,1); placeRow(true,z1-m,x0+m,x1-m,-1);
  const depth=st.fd[1]+2; if(D>2*depth+6){ placeRow(false,x0+m,z0+depth,z1-depth,1); placeRow(false,x1-m,z0+depth,z1-depth,-1); }
  if(st.wall&&ekoRng()<st.wall) WALLS.push([x0+0.5,z0+0.5,x1-0.5,z0+0.9,2.4]);
}
const WALLS=[], LAWNS=[], CONTAINERS=[], CONSTRUCTION=[];
// cut a block where a main road runs through it, so both sides still get buildings
function splitBlock(x0,z0,x1,z1){ for(const r of ROADS){ if(r.cls==='loc') continue; if(!(x1>r.x0&&x0<r.x1&&z1>r.z0&&z0<r.z1)) continue;
    const m=2.5, out=[]; if(r.horiz){ if(r.z0-m-z0>8) out.push(...splitBlock(x0,z0,x1,r.z0-m)); if(z1-(r.z1+m)>8) out.push(...splitBlock(x0,r.z1+m,x1,z1)); }
    else { if(r.x0-m-x0>8) out.push(...splitBlock(x0,z0,r.x0-m,z1)); if(x1-(r.x1+m)>8) out.push(...splitBlock(r.x1+m,z0,x1,z1)); } return out; }
  return [[x0,z0,x1,z1]]; }
function ekoPlan(){
  for(const d of DISTRICTS){ if(!d.xs) continue; const st=STYLE[d.style]; if(!st) continue;
    for(let i=0;i<d.xs.length-1;i++) for(let j=0;j<d.zs.length-1;j++){ const xa=d.xs[i]+(i?d.rw/2:0), xb=d.xs[i+1]-(i+1<d.xs.length-1?d.rw/2:0), za=d.zs[j]+(j?d.rw/2:0), zb=d.zs[j+1]-(j+1<d.zs.length-1?d.rw/2:0);
      for(const [x0,z0,x1,z1] of splitBlock(xa+1,za+1,xb-1,zb-1)) fillBlock(d,st,x0,z0,x1,z1); } }
  // port (no street grid): rows of warehouses and container yards
  { const d=DIST_BY_ID.apapa, st=STYLE.port; for(let x=d.x0+20;x<d.x1-60;x+=110) fillBlock(d,st,x,d.z0+20,x+90,d.z1-30); }
  // compound walls, lawns, containers and building sites (static)
  for(const [x0,z0,x1,z1,h] of WALLS){ if(inNew((x0+x1)/2,(z0+z1)/2)||roadHit(x0,z0,x1,z1,0.2)||isWater((x0+x1)/2,(z0+z1)/2)) continue; box('lam','#e7e1d3',(x0+x1)/2,0,(z0+z1)/2,Math.max(0.4,x1-x0),h,Math.max(0.4,z1-z0)); addBlocker(x0,z0,x1,z1,h); }
  for(const [x0,z0,x1,z1] of LAWNS) put('lam','box','#6f9a4f',(x0+x1)/2,-0.05,(z0+z1)/2,x1-x0,0.02,z1-z0);
  const CC=['#c0392b','#2e86c1','#27ae60','#d68910','#7d3c98','#566573','#a04000'];
  for(const [x,z,two] of CONTAINERS){ if(roadHit(x-7,z-2,x+7,z+2,1)||isWater(x,z)) continue; const c=ePick(CC); put('corr','box',c,x,1.3,z,12,2.6,2.5); if(two) put('corr','box',ePick(CC),x,3.9,z,12,2.6,2.5); addBlocker(x-6,z-1.25,x+6,z+1.25,two?5.2:2.6); }
  for(const [x,z,w,d] of CONSTRUCTION){ if(inNew(x,z)||roadHit(x-w/2,z-d/2,x+w/2,z+d/2,1)) continue; const fl=eI(2,4); for(let f=0;f<=fl;f++) put('lam','box','#a9a59c',x,f*3.2,z,w,0.3,d);
    for(const sx of [-1,0,1]) for(const sz of [-1,1]) put('lam','box','#a9a59c',x+sx*(w/2-0.3),fl*1.6,z+sz*(d/2-0.3),0.4,fl*3.2,0.4);
    put('lam','box','#c7a64a',x,0,z+d/2+1,w,2.2,0.15); addBlocker(x-w/2,z-d/2,x+w/2,z+d/2,fl*3.2); }
  ekoShell();
}
// all buildings as one instanced mesh (one draw call); chunks hide their own instances while detailed
let EKO_SHELL=null; const _sm=new T.Matrix4(), _sz=new T.Matrix4().makeScale(0,0,0);
function ekoShell(){ EB.sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0);
  const g=new T.BoxGeometry(1,1,1); g.translate(0,0.5,0); const m=new T.MeshLambertMaterial({}); const im=new T.InstancedMesh(g,m,EB.length); const c=new T.Color();
  EB.forEach((b,i)=>{ _sm.makeScale(b.w,b.h,b.d).setPosition(b.x,0,b.z); im.setMatrixAt(i,_sm); c.set(b.c).multiplyScalar(0.92); im.setColorAt(i,c);
    let ch=ECH.get(b.k); if(!ch){ const [ci,cj]=b.k.split(',').map(Number); ch={k:b.k,cx:ci*ECH_SIZE-1400+ECH_SIZE/2,cz:cj*ECH_SIZE-1100+ECH_SIZE/2,i0:i,i1:i,g:null}; ECH.set(b.k,ch); } ch.i1=i; });
  im.castShadow=true; im.receiveShadow=true; im.frustumCulled=false; scene.add(im); EKO_SHELL=im; }
// detailed geometry for one chunk
// same result as mergeItems (p2.js), with the matrix maths written out (it is the slowest part of building a chunk)
// merging is resumable: ekoMergeStart sets the buffers up, ekoMergeStep fills them item by item until its deadline,
// so a very full material is spread over frames and still ends as ONE mesh (one draw call, not one per part)
function ekoMergeStart(items,count){ return {items,i:0,o:0,pos:new Float32Array(count*3),nor:new Float32Array(count*3),uv:new Float32Array(count*2),ca:new Float32Array(count*3),nm:new T.Matrix3()}; }
function ekoMerge(items,count){ const st=ekoMergeStart(items,count); ekoMergeStep(st,Infinity); return ekoMergeGeo(st); }
function ekoMergeStep(st,until){ const {items,pos,nor,uv,ca,nm}=st; let o=st.o;
  while(st.i<items.length){ const it=items[st.i++]; const g=it.src, P=g.attributes.position.array, N=g.attributes.normal.array, U=g.attributes.uv&&g.attributes.uv.array, C=g.attributes.color&&g.attributes.color.array, n=g.attributes.position.count, c=it.c, e=it.m.elements;
    nm.getNormalMatrix(it.m); const q=nm.elements;
    for(let i=0;i<n;i++){ const k=(o+i)*3, i3=i*3, x=P[i3], y=P[i3+1], z=P[i3+2];
      pos[k]=e[0]*x+e[4]*y+e[8]*z+e[12]; pos[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; pos[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
      const a=N[i3], b=N[i3+1], d=N[i3+2]; let nx=q[0]*a+q[3]*b+q[6]*d, ny=q[1]*a+q[4]*b+q[7]*d, nz=q[2]*a+q[5]*b+q[8]*d; const l=Math.hypot(nx,ny,nz)||1; nor[k]=nx/l; nor[k+1]=ny/l; nor[k+2]=nz/l;
      if(c){ ca[k]=c.r; ca[k+1]=c.g; ca[k+2]=c.b; } else if(C){ ca[k]=C[i3]; ca[k+1]=C[i3+1]; ca[k+2]=C[i3+2]; } else ca[k]=ca[k+1]=ca[k+2]=1;
      if(U){ uv[(o+i)*2]=U[i*2]; uv[(o+i)*2+1]=U[i*2+1]; } }
    o+=n; if((st.i&31)===0&&performance.now()>until) break; }
  st.o=o; return st.i>=items.length; }
function ekoMergeGeo(st){ const {pos,nor,uv,ca}=st;
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('normal',new T.BufferAttribute(nor,3)); geo.setAttribute('uv',new T.BufferAttribute(uv,2)); geo.setAttribute('color',new T.BufferAttribute(ca,3));
  geo.computeBoundingSphere(); return geo; }
// building a chunk is spread over frames: each frame works on it for a few milliseconds, then it is merged and shown
function buildChunk(ch,budget=Infinity){ if(!ch.job) ch.job={B:new Batcher(0),grp:new T.Group(),i:ch.i0,extras:false}; const j=ch.job, t0=performance.now();
  while(j.i<=ch.i1){ lgBuilding(EB[j.i],j.i,j.B); j.i++; if(performance.now()-t0>budget) return false; }   // facades, roofs, shopfronts (e2b_look.js)
  if(!j.extras){ lgChunkExtras(ch,j.B,j.grp); j.extras=true; if(performance.now()-t0>budget) return false; }   // street furniture and wires
  // merge one material at a time (same as Batcher.build, spread over frames)
  if(!j.bins) j.bins=[...j.B.map.values()];
  while(j.bins.length||j.mg){ const tm=performance.now();
    // a very full material is merged over several frames (no single frame does all of it), but into one mesh
    if(!j.mg){ const b=j.bins.pop(); j.mg=ekoMergeStart(b.items,b.count); j.mg.mat=b.mat; }
    if(!ekoMergeStep(j.mg,t0+budget)){ ESTREAM.mergeMs=Math.max(ESTREAM.mergeMs||0,performance.now()-tm); return false; }
    const mat=j.mg.mat, mesh=new T.Mesh(ekoMergeGeo(j.mg),M[mat]), ns=NOSHADOW(mat); j.mg=null;
    mesh.castShadow=!ns; mesh.receiveShadow=!ns; mesh.matrixAutoUpdate=false; mesh.updateMatrix(); j.grp.add(mesh); ESTREAM.mergeMs=Math.max(ESTREAM.mergeMs||0,performance.now()-tm);
    if(j.bins.length&&performance.now()-t0>budget) return false; }
  scene.add(j.grp); ch.g=j.grp; ch.job=null;
  for(let i=ch.i0;i<=ch.i1;i++) EKO_SHELL.setMatrixAt(i,_sz); EKO_SHELL.instanceMatrix.needsUpdate=true; return true; }
function dropChunk(ch){ if(ch.job){ ch.job=null; return; } ch.g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); scene.remove(ch.g); ch.g=null;
  for(let i=ch.i0;i<=ch.i1;i++){ const b=EB[i]; _sm.makeScale(b.w,b.h,b.d).setPosition(b.x,0,b.z); EKO_SHELL.setMatrixAt(i,_sm); } EKO_SHELL.instanceMatrix.needsUpdate=true; }
// called every frame: keep building the current chunk (about 3 ms a frame), or start the nearest missing one; drop far ones
const ESTREAM={loaded:0,built:0,dropped:0,lastMs:0,frameMs:0,cur:null,t0:0};
function streamChunks(all){ const lo=quality==='low', LOAD=lo?ECH_LOAD_LOW:ECH_LOAD, DROP=lo?ECH_DROP_LOW:ECH_DROP; let best=null,bd=1e18;
  for(const ch of ECH.values()){ const d=Math.hypot(ch.cx-FX,ch.cz-FZ);
    if((ch.g||ch.job)&&d>DROP){ const was=!!ch.g; dropChunk(ch); if(ESTREAM.cur===ch) ESTREAM.cur=null; if(was){ ESTREAM.dropped++; ESTREAM.loaded--; } }
    else if(!ch.g&&!ch.job&&d<LOAD&&d<bd){ bd=d; best=ch; } }
  if(!ESTREAM.cur&&best){ ESTREAM.cur=best; ESTREAM.t0=0; }
  const ch=ESTREAM.cur; if(!ch) return;
  const t=performance.now(); const done=buildChunk(ch,all?Infinity:3); const ms=performance.now()-t; ESTREAM.frameMs=Math.max(ESTREAM.frameMs*0.98,ms); ESTREAM.t0+=ms;
  if(done){ ESTREAM.cur=null; ESTREAM.lastMs=ESTREAM.t0; ESTREAM.built++; ESTREAM.loaded++; if(all) streamChunks(true); } }

// ---------- minimap ----------
function ekoMinimap(){
  MAP.minX=-EKO.W-40; MAP.maxX=EKO.W+40; MAP.minZ=EKO.N-40; MAP.maxZ=EKO.SEA+80; MAP.s=0.7;
  const W=Math.ceil((MAP.maxX-MAP.minX)*MAP.s), H=Math.ceil((MAP.maxZ-MAP.minZ)*MAP.s), c=mkC(W,H), g=c.getContext('2d');
  const X=x=>(x-MAP.minX)*MAP.s, Z=z=>(z-MAP.minZ)*MAP.s, S=v=>v*MAP.s;
  g.fillStyle='#8c7a62'; g.fillRect(0,0,W,H);
  for(const d of DISTRICTS){ g.fillStyle=d.tint; g.fillRect(X(d.x0),Z(d.z0),S(d.x1-d.x0),S(d.z1-d.z0)); }
  g.fillStyle='#e6d29e'; g.fillRect(X(-300),Z(758),S(EKO.W+300),S(42));
  g.fillStyle='#4f9fb4'; g.beginPath(); g.moveTo(X(-300),Z(shN(-300))); for(let x=-300;x<=EKO.W+40;x+=10) g.lineTo(X(x),Z(shN(x))); for(let x=EKO.W+40;x>=-300;x-=10) g.lineTo(X(x),Z(shS(x))); g.fill();
  g.fillRect(X(-470),Z(150),S(170),S(EKO.SEA-150)); g.fillRect(0,Z(EKO.SEA),W,H);
  g.fillStyle='#7fa35d'; for(const [x0,z0,x1,z1] of LAWNS) g.fillRect(X(x0),Z(z0),S(x1-x0),S(z1-z0));
  g.fillStyle='#8b8577'; for(const b of EB) g.fillRect(X(b.x-b.w/2),Z(b.z-b.d/2),Math.max(1,S(b.w)),Math.max(1,S(b.d)));
  for(const r of ROADS){ g.fillStyle=r.cls==='exp'?'#f1d27a':r.cls==='art'?'#f4f1ea':'#dedad0'; g.fillRect(X(r.x0),Z(r.z0),Math.max(1.5,S(r.x1-r.x0)),Math.max(1.5,S(r.z1-r.z0))); }
  g.strokeStyle='#f1d27a'; for(const b of BRIDGES){ g.lineWidth=S(b.w); g.beginPath(); g.moveTo(X(b.ax),Z(b.az)); g.lineTo(X(b.bx),Z(b.bz)); g.stroke(); }
  g.fillStyle='#8a6a48'; for(const k of DECKS) g.fillRect(X(k.x0),Z(k.z0),Math.max(1,S(k.x1-k.x0)),Math.max(1,S(k.z1-k.z0)));
  MAP.c=c;
}
buildMinimap=ekoMinimap;
// district names on the full map (not on the minimap, which turns with you)
{ const _d=drawBigMap; drawBigMap=function(){ _d(); const bt=document.querySelector('#bigmap .bmbar b'); if(bt) bt.textContent='Eko City'; $('bmInfo').textContent=placeName(FX,FZ)+'   •   '+clockStr(); const c=$('bmC'), g=c.getContext('2d'), r=c.getBoundingClientRect(), z=MAPV.zoom;
    g.save(); g.font='700 12px "Chakra Petch",sans-serif'; g.textAlign='center'; g.fillStyle='rgba(30,30,30,0.8)'; g.strokeStyle='rgba(255,255,255,0.8)'; g.lineWidth=3;
    for(const d of DISTRICTS){ const x=r.width/2+((d.x0+d.x1)/2-MAPV.cx)*z, y=r.height/2+((d.z0+d.z1)/2-MAPV.cz)*z; g.strokeText(d.name,x,y); g.fillText(d.name,x,y); }
    for(const b of BRIDGES){ const x=r.width/2+((b.ax+b.bx)/2-MAPV.cx)*z, y=r.height/2+((b.az+b.bz)/2-MAPV.cz)*z; g.strokeText(b.name,x,y); g.fillText(b.name,x,y); } g.restore(); }; }

// ---------- per-frame world animation (Port Lumen's version moves its Ferris wheel, trains and boats) ----------
updateWorld=function(dt){ frameN++; M.blink.color.set((simTime%1.4)<0.25?'#ff2a2a':'#3a0808'); streamChunks(false);
  const t=simTime; for(const w of EKO_WATER){ w.position.y=-0.03+Math.sin(t*0.6)*0.015; }
  // lagoon and sea colours by time of day and weather
  const dk=Math.max(night,rainAmt*0.5); EKO_WATER_MAT.color.setRGB(lerp(0.30,0.09,dk),lerp(0.54,0.19,dk),lerp(0.52,0.22,dk)); EKO_SEA_MAT.color.setRGB(lerp(0.18,0.06,dk),lerp(0.49,0.16,dk),lerp(0.58,0.26,dk)); };
