// =====================================================================
CH_TONES=true;   // Eko City: townspeople get Lagos skin tones (see chToneGeo in p10)
// Naira. The wallet is shared with Port Lumen and kept in dollars; Eko City shows it, and sets its prices, in naira
// at a fixed game rate. NGN(n) turns a naira price into wallet dollars.
const NGN_RATE=1500, NGN=n=>n/NGN_RATE;
CUR_FMT=n=>{ const v=Math.round(n*NGN_RATE); return (v<0?'-₦':'₦')+Math.abs(v).toLocaleString('en-US'); };
// EKO CITY: world layout (geography, districts, roads, bridges, landmarks)
// Only included in eko-city.html. Overrides the few Port Lumen functions
// that have Port Lumen's map built in (bounds, footBounds, surfaceAt,
// groundH, footY, placeName, resetCar, callCar).
// Coordinates: +x east, +z south (toward the ocean), metres.
// =====================================================================
const EKO={W:1250,N:-950,SEA:800};
const ekoRng=mulberry32(20260415); const eR=(a,b)=>a+ekoRng()*(b-a), eI=(a,b)=>Math.floor(a+ekoRng()*(b-a+1)), ePick=a=>a[Math.floor(ekoRng()*a.length)];

// ---- water: ocean to the south, the lagoon between mainland and island, the harbour channel to the west ----
function shN(x){ return -260+22*Math.sin(x*0.011)+10*Math.sin(x*0.031+2); }   // lagoon's north shore (mainland side)
function shS(x){ return 330+18*Math.sin(x*0.009+1)+8*Math.sin(x*0.027); }      // lagoon's south shore (island side)
function isWater(x,z){ if(z>EKO.SEA) return true; if(x>-300) return z>shN(x)&&z<shS(x); if(x>-470) return z>150; return false; }

// ---- districts (checked in order; Water Town sits in the lagoon so it comes first) ----
const DISTRICTS=[
  {id:'makoko',  name:'Water Town',       x0:60,   x1:380,  z0:-300, z1:-150, style:'stilts',     tint:'#8fb2b8'},
  {id:'agege',   name:'Workshop Quarter', x0:-1250,x1:-500, z0:-950, z1:-470, style:'workshop',   sp:54, rw:10, tint:'#8f7258'},
  {id:'mushin',  name:'Mushin Lanes',     x0:-500, x1:250,  z0:-950, z1:-470, style:'dense',      sp:46, rw:9,  tint:'#93765c'},
  {id:'ikeja',   name:'Gadget Village',   x0:250,  x1:720,  z0:-950, z1:-470, style:'commercial', sp:64, rw:13, tint:'#8d877c'},
  {id:'airport', name:'Eko International',x0:720,  x1:1250, z0:-950, z1:-470, style:'airport',    tint:'#7f8a66'},
  {id:'surulere',name:'Masha Park',       x0:-1250,x1:-700, z0:-470, z1:150,  style:'oldres',     sp:58, rw:11, tint:'#8b7d62'},
  {id:'oshodi',  name:'Interchange',      x0:-700, x1:-120, z0:-470, z1:150,  style:'interchange',sp:62, rw:12, tint:'#8e7860'},
  {id:'yaba',    name:'Sabo Heights',     x0:-120, x1:450,  z0:-470, z1:-150, style:'campus',     sp:62, rw:12, tint:'#7d8661'},
  {id:'oyingbo', name:'Oyingbo Market',   x0:450,  x1:1250, z0:-470, z1:-150, style:'market',     sp:50, rw:10, tint:'#92765b'},
  {id:'ajegunle',name:'Ajeg Town',        x0:-1250,x1:-820, z0:150,  z1:800,  style:'dense',      sp:44, rw:9,  tint:'#94775c'},
  {id:'apapa',   name:'Port of Eko',      x0:-820, x1:-470, z0:150,  z1:800,  style:'port',       tint:'#86847e'},
  {id:'isale',   name:'Isale Market',     x0:-300, x1:150,  z0:330,  z1:800,  style:'oldmarket',  sp:44, rw:9,  tint:'#957a5f'},
  {id:'ikoyi',   name:'Royal Ikoyi',      x0:150,  x1:520,  z0:330,  z1:800,  style:'luxury',     sp:96, rw:12, tint:'#6f8a5a'},
  {id:'vi',      name:'Marina Towers',    x0:520,  x1:900,  z0:330,  z1:800,  style:'towers',     sp:82, rw:16, tint:'#8a8882'},
  {id:'lekki',   name:'Lekki Strip',      x0:900,  x1:1250, z0:330,  z1:800,  style:'estate',     sp:70, rw:12, tint:'#8c8268'},
];
const DIST_BY_ID={}; for(const d of DISTRICTS) DIST_BY_ID[d.id]=d;
function districtAt(x,z){ for(const d of DISTRICTS) if(x>=d.x0&&x<d.x1&&z>=d.z0&&z<d.z1) return d; return null; }

// ---- bridges: deck height rises over the ramp length at each end ----
const BRIDGES=[
  {name:'Lagoon Bridge', ax:-120,az:-330,bx:240, bz:420,w:24,h:7.5,ramp:85},
  {name:'Apapa Bridge',  ax:-600,az:470, bx:-230,bz:470,w:16,h:6,  ramp:55},
  {name:'Carter Bridge', ax:-360,az:40,  bx:-180,bz:420,w:15,h:6,  ramp:55},
];
for(const b of BRIDGES){ b.len=Math.hypot(b.bx-b.ax,b.bz-b.az); b.ux=(b.bx-b.ax)/b.len; b.uz=(b.bz-b.az)/b.len; b.ry=Math.atan2(b.ux,b.uz); }
function bridgeProfile(b,s){ const t=Math.min(1,s/b.ramp,(b.len-s)/b.ramp); return b.h*t*t*(3-2*t); }
function bridgeAt(x,z,pad=0){ for(const b of BRIDGES){ const dx=x-b.ax, dz=z-b.az, s=dx*b.ux+dz*b.uz; if(s<0||s>b.len) continue; const d=dx*b.uz-dz*b.ux; if(Math.abs(d)<=b.w/2+pad) return {b,s,d,h:bridgeProfile(b,s)}; } return null; }

// ---- walkable stilt decks in Water Town (foot only) ----
const DECKS=[]; // {x0,z0,x1,z1,y}
function deckAt(x,z){ for(const k of DECKS) if(x>=k.x0&&x<=k.x1&&z>=k.z0&&z<=k.z1) return k; return null; }

// ---- main roads (axis-aligned; bridges are separate) ----
const MAIN_ROADS=[
  {n:'Eko Expressway',   ax:-1250,az:-470,bx:1250,bz:-470,w:24,cls:'exp'},
  {n:'Mainland Road',    ax:-120, az:-950,bx:-120,bz:-330,w:22,cls:'exp'},
  {n:'Apapa Road',       ax:-700, az:-470,bx:-700,bz:470, w:18,cls:'art'},
  {n:'Port Link',        ax:-700, az:470, bx:-600,bz:470, w:16,cls:'art'},
  {n:'Carter Approach',  ax:-360, az:-470,bx:-360,bz:40,  w:16,cls:'art'},
  {n:'Island Way',       ax:-300, az:560, bx:1250,bz:560, w:20,cls:'art'},
  {n:'Coastal Road',     ax:-300, az:745, bx:1250,bz:745, w:14,cls:'art'},
  {n:'Bridge Link',      ax:240,  az:420, bx:240, bz:560, w:18,cls:'art'},
  {n:'Apapa Bridge Link',ax:-230, az:470, bx:-230,bz:560, w:16,cls:'art'},
  {n:'Carter Link',      ax:-180, az:420, bx:-180,bz:560, w:15,cls:'art'},
  {n:'Airport Road',     ax:980,  az:-470,bx:980, bz:-748,w:18,cls:'art'},
  {n:'Airport Forecourt',ax:880,  az:-741,bx:1090,bz:-741,w:12,cls:'art'},
  {n:'Ikorodu-style Road',ax:560, az:-950,bx:560, bz:-470,w:16,cls:'art'},
  {n:'Agege Motor Road', ax:-820, az:-950,bx:-820,bz:-470,w:16,cls:'art'},
];
// every road piece as an axis-aligned rectangle {x0,z0,x1,z1,cls,w,horiz}
const ROADS=[];
function addRoadRect(x0,z0,x1,z1,cls,w,horiz){ if(x1-x0<1||z1-z0<1) return; ROADS.push({x0,z0,x1,z1,cls,w,horiz}); }
// add a straight axis-aligned road, cut where it would run over water
function layRoad(ax,az,bx,bz,w,cls){ const horiz=Math.abs(bz-az)<Math.abs(bx-ax), L0=horiz?Math.min(ax,bx):Math.min(az,bz), L1=horiz?Math.max(ax,bx):Math.max(az,bz), c=horiz?az:ax;
  let st=null; for(let s=L0;s<=L1+0.01;s+=3){ const x=horiz?s:c, z=horiz?c:s, wet=isWater(x,z)&&!bridgeAt(x,z,2);
    if(!wet&&st===null) st=s; if((wet||s+3>L1+0.01)&&st!==null){ const e=wet?s-1.5:L1; if(e-st>4){ if(horiz) addRoadRect(st,c-w/2,e,c+w/2,cls,w,true); else addRoadRect(c-w/2,st,c+w/2,e,cls,w,false); } st=null; } } }
function roadHit(x0,z0,x1,z1,m=0){ for(const r of ROADS) if(x1>r.x0-m&&x0<r.x1+m&&z1>r.z0-m&&z0<r.z1+m) return r; return null; }
function nearBridge(x,z,m){ return !!bridgeAt(x,z,m); }

// ---- landmarks: named places that also keep generic buildings out ----
const LANDMARKS=[
  {n:'Eko International Airport',x:985,z:-760,w:520,d:380,r:170},
  {n:'Masha Stadium',x:-980,z:-150,w:190,d:150,r:110},
  {n:'Arts Roundabout Theatre',x:-860,z:70,w:110,d:110,r:70},
  {n:'Interchange Terminal',x:-430,z:-385,w:170,d:120,r:90},
  {n:'University of Sabo',x:160,z:-385,w:150,d:110,r:80},
  {n:'Gadget Village',x:430,z:-700,w:120,d:110,r:70},
  {n:'Oyingbo Market',x:760,z:-330,w:170,d:110,r:90},
  {n:'Port of Eko',x:-640,z:520,w:340,d:560,r:230},
  {n:'Isale Market',x:-100,z:650,w:130,d:100,r:80},
  {n:'Lekki Gate',x:960,z:560,w:60,d:40,r:40},
  {n:'Marina Promenade',x:710,z:780,w:380,d:30,r:60},
  {n:'Water Town',x:220,z:-215,w:320,d:110,r:150},
];
function inLandmark(x0,z0,x1,z1){ for(const l of LANDMARKS) if(x1>l.x-l.w/2&&x0<l.x+l.w/2&&z1>l.z-l.d/2&&z0<l.z+l.d/2) return l; return null; }

// ---- spawn and the travel desk (at the airport forecourt) ----
const EKO_SPAWN={x:1010,z:-722,h:Math.PI}, EKO_DESK={x:1010,z:-729}, EKO_CARSPOT={x:975,z:-741,h:HP};

// ================= overrides of Port Lumen's map-specific functions =================
surfaceAt=function(x,z){ const d=districtAt(x,z); if(z>758&&z<=EKO.SEA&&x>-300&&!(x>520&&x<900)) return 'sand'; return 'road'; };
groundH=function(x,z){ const r=bridgeAt(x,z); return r?r.h:0; };
footY=function(x,z){ if(indoor) return indoor.fy||0; const r=bridgeAt(x,z); if(r) return r.h; const k=deckAt(x,z); return k?k.y:0; };
// car: map edge, water and bridge barriers
bounds=function(){ const r=1.2;
  if(pos.x<-EKO.W+r){pos.x=-EKO.W+r; vel.x=Math.abs(vel.x)*0.3;} if(pos.x>EKO.W-r){pos.x=EKO.W-r; vel.x=-Math.abs(vel.x)*0.3;}
  if(pos.z<EKO.N+r){pos.z=EKO.N+r; vel.z=Math.abs(vel.z)*0.3;}
  // the car's centre keeps 1.2 m inside the bridge rails, and its nose (2 m ahead) must stay on land
  const onB=bridgeAt(pos.x,pos.z,-1.2), wasB=bridgeAt(_old.x,_old.z,-1.2), nx=pos.x+Math.sin(heading)*2, nz=pos.z+Math.cos(heading)*2;
  const intoWater=(isWater(pos.x,pos.z)&&!onB)||(isWater(nx,nz)&&!bridgeAt(nx,nz)&&!isWater(_old.x,_old.z)&&(pos.x-_old.x)*Math.sin(heading)+(pos.z-_old.z)*Math.cos(heading)>0), offDeck=wasB&&!onB&&wasB.h>1.2;
  if(intoWater||offDeck){ const sp=Math.hypot(vel.x,vel.z); pos.x=_old.x; pos.z=_old.z;
    if(onB===null&&wasB){ const nx=wasB.b.uz*Math.sign(wasB.d||1), nz=-wasB.b.ux*Math.sign(wasB.d||1), vn=vel.x*nx+vel.z*nz; if(vn>0){ vel.x-=nx*vn*1.4; vel.z-=nz*vn*1.4; } }
    else vel.multiplyScalar(-0.2);
    if(sp>9) impact(sp*0.5); }
};
footBounds=function(ox,oz){
  av.x=clamp(av.x,-EKO.W+0.5,EKO.W-0.5); if(av.z<EKO.N+0.5) av.z=EKO.N+0.5;
  const onB=bridgeAt(av.x,av.z), wasB=bridgeAt(ox,oz);
  if((isWater(av.x,av.z)&&!onB&&!deckAt(av.x,av.z))||(wasB&&!onB&&wasB.h>1.2)){ av.x=ox; av.z=oz; }
};
placeName=function(x,z){
  const b=bridgeAt(x,z,4); if(b) return b.b.name;
  for(const l of LANDMARKS) if(Math.abs(x-l.x)<l.w/2&&Math.abs(z-l.z)<l.d/2) return l.n;
  if(isWater(x,z)) return z>EKO.SEA?'Atlantic Ocean':(x<-300?'Harbour Channel':'Eko Lagoon');
  const d=districtAt(x,z); return d?d.name:'Eko City';
};
// nearest point on any road (used by car reset and "call my car")
function nearestRoad(x,z){ let best=null,bd=1e18; for(const r of ROADS){ if(r.cls==='plaza') continue; const cx=clamp(x,r.x0+2,r.x1-2), cz=clamp(z,r.z0+2,r.z1-2), d=(cx-x)**2+(cz-z)**2; if(d<bd){ bd=d; best={x:cx,z:cz,h:r.horiz?HP:0}; } } return best; }
resetCar=function(){ const p=bridgeAt(pos.x,pos.z); if(p){ const s=clamp(p.s,0,p.b.len); pos.x=p.b.ax+p.b.ux*s; pos.z=p.b.az+p.b.uz*s; heading=p.b.ry; y=p.h; }
  else { const r=nearestRoad(pos.x,pos.z)||EKO_SPAWN; pos.x=r.x; pos.z=r.z; heading=r.h; y=0; }
  vel.set(0,0,0); vy=0; grounded=true; showToast('Car reset',1000); };
callCar=function(){ if(!onFoot){ showToast('You’re already in your car',1400); return; } if(indoor){ showToast('Head outside first',1400); return; }
  const r=nearestRoad(av.x,av.z); if(!r||Math.hypot(r.x-av.x,r.z-av.z)>120){ showToast('No road close enough for your car',1800); return; }
  placeCar(r.x,r.z,r.h); closePanel(); showToast('Your car is parked nearby',1800); };
