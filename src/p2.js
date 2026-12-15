(async function(){
'use strict';
if(!window.THREE){ document.getElementById('loadTxt').textContent='The 3D engine couldn’t load. Check your connection and reload.'; return; }
const T=THREE, $=id=>document.getElementById(id);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const rng=mulberry32(424242);
const R1=(a,b)=>a+rng()*(b-a), RI=(a,b)=>Math.floor(a+rng()*(b-a+1)), pick=a=>a[Math.floor(rng()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};
const TAU=Math.PI*2, HP=Math.PI/2;
const angLerp=(a,b,t)=>{let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t;};

// ---------------- layout ----------------
const BLK=40, ROAD=14, P=54, N=4, SW=0.3;
const LINES=[]; for(let k=-N-1;k<=N;k++) LINES.push((k+0.5)*P);
const NL=LINES.length;
const L=(N+0.5)*P+ROAD/2;
const SHORE=L+46;
const HARBOR_X=1.5*P+ROAD/2;
const PIER_X=-P, PIER_W=12, PIER_END=SHORE+150, PLAT_Z0=PIER_END-56, PLAT_HW=35;
const SPECIAL={'-1,4':'club','-1,-1':'cafe','-2,-2':'clothes','1,2':'dealer','2,-1':'garage','-3,2':'home','1,-3':'arcade','0,0':'plaza','0,2':'lake','3,-2':'stadium','-3,-3':'market','-3,1':'gas','-2,3':'playground','4,2':'stunt'};
function districtOf(i,j){
  if(i>=2&&j>=1) return 'harbor';
  if(j===4) return 'beachfront';
  if(i<=-2&&j<=-1) return 'old';
  if(i<=-2) return 'suburb';
  if(i>=-1&&i<=1&&j>=-2&&j<=1) return 'downtown';
  return 'midtown';
}
const DNAME={downtown:'Downtown',midtown:'Midtown',old:'Old Town',suburb:'Maple Heights',harbor:'Harbor District',beachfront:'Beachfront'};
const SNAME={plaza:'Lumen Plaza',lake:'Lakeside Park',stadium:'Lumen Arena',market:'Old Town Market',gas:'Sunstop Fuel',playground:'Maple Playground',stunt:'Stunt Yard',cafe:'Café Orbit',clothes:'Threads',dealer:'Lumen Motors',garage:'Turbo Mods',home:'Your House',arcade:'Pixel Arcade',club:'Club Neon'};
function placeName(x,z){
  if(z>L){
    if(z>SHORE-4&&Math.abs(x-PIER_X)<PLAT_HW+2) return 'The Pier';
    return x>HARBOR_X?'Harbor Docks':'Sunset Beach';
  }
  if(Math.abs(x)>L||z<-L) return 'City Limits';
  const i=clamp(Math.round(x/P),-N,N), j=clamp(Math.round(z/P),-N,N);
  const s=SPECIAL[i+','+j];
  if(s&&Math.abs(x-i*P)<BLK/2+4&&Math.abs(z-j*P)<BLK/2+4) return SNAME[s];
  return DNAME[districtOf(i,j)];
}

// ---------------- renderer ----------------
const canvas=$('c');
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const coarse=matchMedia('(pointer: coarse)').matches;
const LITE=coarse||/[?&]lite/i.test(location.search);
let quality=LITE?'low':'high';
renderer.shadowMap.enabled=quality!=='low';
renderer.shadowMap.type=T.PCFSoftShadowMap;
const maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(62,1,0.4,2600);
let baseFov=62;
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, quality==='high'?2:quality==='medium'?1.5:1));
  renderer.setSize(w,h,false);
  camera.aspect=w/h; baseFov=w<h?76:62; camera.updateProjectionMatrix();
}
addEventListener('resize',resize); resize();

// sky dome
const skyU={top:{value:new T.Color('#4f93d6')},hor:{value:new T.Color('#cfe3f2')},sunDir:{value:new T.Vector3(0,1,0)},sunCol:{value:new T.Color('#fff2dc')},stars:{value:0},sunVis:{value:1},moonVis:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1800,32,16),new T.ShaderMaterial({
  uniforms:skyU, side:T.BackSide, depthWrite:false, fog:false,
  vertexShader:'varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:`uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float stars; uniform float sunVis; uniform float moonVis; varying vec3 vDir;
  float hash(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  void main(){ vec3 d=normalize(vDir); float h=d.y;
    vec3 c=mix(hor,top,pow(clamp(h,0.0,1.0),0.55));
    if(h<0.0) c=mix(hor,hor*0.8,clamp(-h*5.0,0.0,1.0));
    vec3 sd=normalize(sunDir); float s=max(dot(d,sd),0.0);
    c+=sunCol*(smoothstep(0.9992,0.9996,s)*1.5+pow(s,60.0)*0.35+pow(s,8.0)*0.12)*sunVis;
    float m=max(dot(d,-sd),0.0);
    c+=vec3(0.92,0.95,1.0)*(smoothstep(0.9994,0.9997,m)+pow(m,300.0)*0.15)*moonVis;
    if(h>0.0){ vec3 q=floor(d*300.0); float r=hash(q); c+=vec3(step(0.9972,r))*stars*(0.5+0.5*hash(q+3.1))*smoothstep(0.0,0.25,h); }
    gl_FragColor=vec4(c,1.0); }`
}));
sky.frustumCulled=false; sky.renderOrder=-1; scene.add(sky);
scene.fog=new T.Fog('#cfe3f2',200,950);

const hemi=new T.HemisphereLight('#cfe6ff','#6b5a48',0.7); scene.add(hemi);
const sun=new T.DirectionalLight('#fff1dc',0.95);
sun.castShadow=true;
function shadowSize(){ return quality==='high'?2048:1024; }
sun.shadow.mapSize.set(shadowSize(),shadowSize());
Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,near:1,far:500});
sun.shadow.bias=-0.0007; sun.shadow.normalBias=0.02;
scene.add(sun); scene.add(sun.target);

// ---------------- textures ----------------
function mkC(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c,rep=true){const t=new T.CanvasTexture(c); if(rep) t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=maxAniso; return t;}
function noise(g,w,h,n,a){ for(let i=0;i<n;i++){ g.fillStyle=`rgba(0,0,0,${rng()*a})`; g.fillRect(rng()*w,rng()*h,2,2);} }
const LITC=['#ffd892','#ffe7b8','#fff3d6','#cfe6ff','#ffc978'];

function midFacade(base){
  const a=mkC(256,256), e=mkC(256,256), g=a.getContext('2d'), ge=e.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,256,256); ge.fillStyle='#000'; ge.fillRect(0,0,256,256);
  noise(g,256,256,500,0.06);
  for(let r=0;r<4;r++){
    g.fillStyle='rgba(0,0,0,0.13)'; g.fillRect(0,r*64+56,256,5);
    for(let c=0;c<8;c++){
      const x=c*32+7,y=r*64+12;
      g.fillStyle=rng()<0.5?'#2d3f52':'#3b5167'; g.fillRect(x,y,18,36);
      g.fillStyle='rgba(255,255,255,0.16)'; g.fillRect(x,y,18,7);
      g.fillStyle='rgba(0,0,0,0.2)'; g.fillRect(x,y+36,18,3);
      if(rng()<0.38){ ge.fillStyle=pick(LITC); ge.fillRect(x,y,18,36); }
    }
  }
  return [tex(a),tex(e)];
}
function glassFacade(c1,c2,frame){
  const a=mkC(256,256), e=mkC(256,256), g=a.getContext('2d'), ge=e.getContext('2d');
  const gr=g.createLinearGradient(0,0,256,256); gr.addColorStop(0,c1); gr.addColorStop(1,c2);
  g.fillStyle=gr; g.fillRect(0,0,256,256); ge.fillStyle='#000'; ge.fillRect(0,0,256,256);
  g.fillStyle='rgba(255,255,255,0.08)';
  for(let i=0;i<3;i++){ g.beginPath(); const o=rng()*256; g.moveTo(o,0); g.lineTo(o+60,0); g.lineTo(o-40,256); g.lineTo(o-100,256); g.fill(); }
  for(let r=0;r<4;r++) for(let c=0;c<8;c++){
    if(rng()<0.42){ ge.fillStyle=rng()<0.6?'#e6f2ff':'#ffe2a8'; ge.globalAlpha=0.6+rng()*0.4; ge.fillRect(c*32+2,r*64+4,28,52); ge.globalAlpha=1; }
  }
  g.fillStyle=frame;
  for(let c=0;c<=8;c++) g.fillRect(c*32-1,0,3,256);
  for(let r=0;r<4;r++){ g.fillRect(0,r*64+56,256,8); }
  return [tex(a),tex(e)];
}
function oldFacade(){
  const a=mkC(256,256), e=mkC(256,256), g=a.getContext('2d'), ge=e.getContext('2d');
  g.fillStyle='#f6f2ea'; g.fillRect(0,0,256,256); ge.fillStyle='#000'; ge.fillRect(0,0,256,256);
  noise(g,256,256,900,0.05);
  for(let f=0;f<2;f++) for(const x of [40,168]){
    const y=f*128+30;
    g.fillStyle='#8f9a86'; g.fillRect(x-18,y,16,70); g.fillRect(x+50,y,16,70);
    g.fillStyle='#ffffff'; g.fillRect(x-3,y-3,54,76);
    g.fillStyle='#34475a'; g.fillRect(x,y,48,70);
    g.fillStyle='#ffffff'; g.fillRect(x+22,y,4,70); g.fillRect(x,y+30,48,4);
    g.fillStyle='rgba(0,0,0,0.15)'; g.fillRect(x-6,y+73,60,6);
    if(rng()<0.5){ ge.fillStyle='#ffcf7a'; ge.fillRect(x,y,48,70); }
  }
  g.fillStyle='rgba(0,0,0,0.08)'; g.fillRect(0,122,256,6);
  return [tex(a),tex(e)];
}
function houseFacade(){
  const a=mkC(256,256), e=mkC(256,256), g=a.getContext('2d'), ge=e.getContext('2d');
  g.fillStyle='#f4f3ee'; g.fillRect(0,0,256,256); ge.fillStyle='#000'; ge.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=8){ g.fillStyle='rgba(0,0,0,0.07)'; g.fillRect(0,y,256,2); }
  for(const y of [26,152]) for(const x of [38,150]){
    g.fillStyle='#ffffff'; g.fillRect(x-5,y-5,74,74);
    g.fillStyle='#3a4d61'; g.fillRect(x,y,64,64);
    g.fillStyle='#ffffff'; g.fillRect(x+30,y,4,64); g.fillRect(x,y+30,64,4);
    if(rng()<0.55){ ge.fillStyle='#ffd08a'; ge.fillRect(x,y,64,64); }
  }
  return [tex(a),tex(e)];
}
function corrTex(){
  const a=mkC(64,64), g=a.getContext('2d');
  for(let x=0;x<64;x+=8){ const gr=g.createLinearGradient(x,0,x+8,0); gr.addColorStop(0,'#c4c4c4'); gr.addColorStop(0.5,'#f2f2f2'); gr.addColorStop(1,'#b4b4b4'); g.fillStyle=gr; g.fillRect(x,0,8,64); }
  noise(g,64,64,60,0.08);
  return tex(a);
}
function signTex(text,bg,fg,w=256,h=64,size=30){
  const a=mkC(w,h), g=a.getContext('2d');
  g.fillStyle=bg; g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=3; g.strokeRect(4,4,w-8,h-8);
  g.fillStyle=fg; g.font=`700 ${size}px "Chakra Petch", "Trebuchet MS", sans-serif`; g.textAlign='center'; g.textBaseline='middle';
  g.fillText(text,w/2,h/2+2);
  const t=tex(a,false); return t;
}
function billTex(kind){
  const a=mkC(512,256), g=a.getContext('2d');
  const F=(s,w=700)=>`${w} ${s}px "Chakra Petch", "Trebuchet MS", sans-serif`;
  g.textBaseline='alphabetic';
  if(kind===0){ const gr=g.createLinearGradient(0,0,512,256); gr.addColorStop(0,'#d7263d'); gr.addColorStop(1,'#7a0f2b'); g.fillStyle=gr; g.fillRect(0,0,512,256);
    g.fillStyle='#ffd166'; g.beginPath(); g.arc(410,128,70,0,TAU); g.fill(); g.strokeStyle='#fff'; g.lineWidth=8; g.beginPath(); g.ellipse(410,128,110,26,-0.35,0,TAU); g.stroke();
    g.fillStyle='#fff'; g.font=F(72); g.fillText('Orbit Cola',30,130); g.font=F(30,600); g.fillText('Taste the stars',34,180); }
  else if(kind===1){ g.fillStyle='#0f6e7a'; g.fillRect(0,0,512,256);
    for(let i=0;i<6;i++){ g.fillStyle=pick(['#ffb43a','#ff7a59','#9be7ff']); const x=300+rng()*180,y=40+rng()*170; g.beginPath(); g.ellipse(x,y,26,14,0,0,TAU); g.fill(); g.beginPath(); g.moveTo(x-22,y); g.lineTo(x-42,y-12); g.lineTo(x-42,y+12); g.fill(); }
    g.fillStyle='#fff'; g.font=F(58); g.fillText('Aquarium',30,120); g.font=F(28,600); g.fillText('Now open at the harbor',32,168); }
  else if(kind===2){ g.fillStyle='#16233a'; g.fillRect(0,0,512,256);
    g.fillStyle='#ffb43a'; g.fillRect(0,206,512,14); g.fillStyle='#fff'; g.font=F(64); g.fillText('Drive safe.',30,110); g.fillStyle='#9fd3ff'; g.fillText('Arrive happy.',30,180); }
  else if(kind===3){ const gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#5b2a86'); gr.addColorStop(0.6,'#f46a4e'); gr.addColorStop(1,'#ffc15e'); g.fillStyle=gr; g.fillRect(0,0,512,256);
    g.fillStyle='#ffe08a'; g.beginPath(); g.arc(400,200,60,Math.PI,0); g.fill(); g.fillStyle='#2a1640'; g.fillRect(0,200,512,56);
    g.fillStyle='#fff'; g.font=F(62); g.fillText('Beach Fest',30,110); g.font=F(30,600); g.fillText('Friday to Sunday',32,158); }
  else { g.fillStyle='#1f7a3f'; g.fillRect(0,0,512,256); g.strokeStyle='rgba(255,255,255,0.4)'; g.lineWidth=6; g.strokeRect(20,20,472,216); g.beginPath(); g.moveTo(256,20); g.lineTo(256,236); g.stroke(); g.beginPath(); g.arc(256,128,40,0,TAU); g.stroke();
    g.fillStyle='#fff'; g.font=F(50); g.textAlign='center'; g.fillText('Hawks vs Rovers',256,112); g.font=F(28,600); g.fillText('Tonight at Lumen Arena',256,160); }
  return tex(a,false);
}
function clockTex(){ const a=mkC(128,128), g=a.getContext('2d'); g.fillStyle='#3d4a3f'; g.fillRect(0,0,128,128); g.fillStyle='#f6f1e4'; g.beginPath(); g.arc(64,64,58,0,TAU); g.fill(); g.strokeStyle='#2b2b2b'; g.lineWidth=4; g.stroke();
  for(let i=0;i<12;i++){ const a2=i/12*TAU; g.lineWidth=i%3?3:6; g.beginPath(); g.moveTo(64+Math.sin(a2)*44,64-Math.cos(a2)*44); g.lineTo(64+Math.sin(a2)*54,64-Math.cos(a2)*54); g.stroke(); } return tex(a,false); }
function pitchTex(){ const a=mkC(256,512), g=a.getContext('2d'); for(let i=0;i<8;i++){ g.fillStyle=i%2?'#3f9a45':'#4aa84f'; g.fillRect(0,i*64,256,64);} g.strokeStyle='#fff'; g.lineWidth=5; g.strokeRect(14,14,228,484); g.beginPath(); g.moveTo(14,256); g.lineTo(242,256); g.stroke(); g.beginPath(); g.arc(128,256,40,0,TAU); g.stroke(); g.strokeRect(68,14,120,70); g.strokeRect(68,428,120,70); return tex(a,false); }
function radialTex(inner,outer){ const a=mkC(64,64), g=a.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,inner); gr.addColorStop(1,outer); g.fillStyle=gr; g.fillRect(0,0,64,64); return tex(a,false); }
function helipadTex(){ const a=mkC(128,128), g=a.getContext('2d'); g.fillStyle='#3a3f46'; g.fillRect(0,0,128,128); g.strokeStyle='#ffc83a'; g.lineWidth=7; g.beginPath(); g.arc(64,64,52,0,TAU); g.stroke(); g.fillStyle='#fff'; g.fillRect(40,32,12,64); g.fillRect(76,32,12,64); g.fillRect(40,58,48,12); return tex(a,false); }
function asphaltTex(){ const a=mkC(128,128), g=a.getContext('2d'); g.fillStyle='#454950'; g.fillRect(0,0,128,128); for(let i=0;i<1400;i++){ const v=rng(); g.fillStyle=v<0.5?`rgba(0,0,0,${rng()*0.18})`:`rgba(255,255,255,${rng()*0.08})`; g.fillRect(rng()*128,rng()*128,1+rng()*2,1+rng()*2);} return tex(a); }
function sandTex(){ const a=mkC(128,128), g=a.getContext('2d'); g.fillStyle='#ead6a4'; g.fillRect(0,0,128,128); for(let i=0;i<1600;i++){ g.fillStyle=rng()<0.5?`rgba(120,90,40,${rng()*0.12})`:`rgba(255,255,255,${rng()*0.2})`; g.fillRect(rng()*128,rng()*128,1.5,1.5);} return tex(a); }
function grassTex(){ const a=mkC(128,128), g=a.getContext('2d'); g.fillStyle='#7fa05a'; g.fillRect(0,0,128,128); for(let i=0;i<1600;i++){ g.fillStyle=rng()<0.5?`rgba(40,70,20,${rng()*0.18})`:`rgba(220,240,160,${rng()*0.12})`; g.fillRect(rng()*128,rng()*128,1.5,3);} return tex(a); }

// ---------------- materials ----------------
const M={};
const emissiveMats=[]; // {m,k,base}
M.lam=new T.MeshLambertMaterial({vertexColors:true});
M.phong=new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x555555});
M.glow=new T.MeshBasicMaterial({vertexColors:true});
M.blink=new T.MeshBasicMaterial({color:'#ff2a2a'});
M.neon=new T.MeshBasicMaterial({vertexColors:true});
M.corr=new T.MeshLambertMaterial({vertexColors:true,map:corrTex()});
function emiMat(map,emi,vc,k,base=0,phong=false){
  const o={map,emissiveMap:emi,emissive:0xffffff,emissiveIntensity:base,vertexColors:vc};
  const m=phong?new T.MeshPhongMaterial(Object.assign(o,{shininess:90,specular:0x8899aa})):new T.MeshLambertMaterial(o);
  emissiveMats.push({m,k,base}); return m;
}
const MID_COLORS=['#cdbb9e','#b0644a','#8796a8','#6f9a93','#e2d6bd','#5d6676','#c98f5e','#9aa58a','#f1e6d8','#e9cfc4','#cfe3da'];
MID_COLORS.forEach((c,i)=>{ const [a,e]=midFacade(c); M['mid'+i]=emiMat(a,e,false,1.0); });
const GLASS=[['#6fb6c9','#1f4a6c','#2a3a48'],['#c79ad8','#3a2556','#352a44'],['#7fb4b0','#244b52','#2f3d40'],['#9aa8b8','#3c4656','#444c56'],['#b89a74','#4a3a2a','#3a3128'],['#4b6c9e','#141f36','#1a2230']];
GLASS.forEach((g,i)=>{ const [a,e]=glassFacade(g[0],g[1],g[2]); M['glass'+i]=emiMat(a,e,false,0.9,0,true); });
{ const [a,e]=oldFacade(); M.old=emiMat(a,e,true,1.0); }
{ const [a,e]=houseFacade(); M.house=emiMat(a,e,true,1.0); }
const SIGNS=[['Noodle Bar','#c8332f','#fff'],['Café Orbit','#2a6f97','#fff'],['Books & Beans','#3d5a40','#f6e7c1'],['Pharmacy','#1f8a5b','#fff'],['Pixel Arcade','#5b2a86','#9ff'],['Fresh Market','#e07a1f','#fff'],['Barber','#22313f','#ffd166'],['Taco Wave','#f2b134','#3a1d00'],['Bakery','#f1d6b8','#6b3a1f'],['Flowers','#e86a92','#fff'],['Sunstop','#f28a1e','#fff'],['Hotel Marina','#1f4e79','#fff'],['Sea Breeze','#2aa198','#fff'],['Ice Cream','#ff8fab','#fff'],['Lumen Tower','#111827','#9fd3ff'],['Hotel Lumen','#7a1f3d','#ffe7a8'],['Stunt Yard','#16181c','#ffc83a'],['Lumen Arena','#2e6da4','#ffffff']];
SIGNS.forEach((s,i)=>{ const t=signTex(s[0],s[1],s[2]); M['sign'+i]=new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0.25}); emissiveMats.push({m:M['sign'+i],k:0.9,base:0.25}); });
const SIGN_IDX=n=>SIGNS.findIndex(s=>s[0]===n);
for(let i=0;i<5;i++){ const t=billTex(i); M['bill'+i]=new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0.3}); emissiveMats.push({m:M['bill'+i],k:0.8,base:0.3}); }
M.clock=new T.MeshLambertMaterial({map:clockTex(),emissive:0xfff2d0,emissiveIntensity:0}); emissiveMats.push({m:M.clock,k:0.6,base:0});
M.pitch=new T.MeshLambertMaterial({map:pitchTex()});
M.helipad=new T.MeshLambertMaterial({map:helipadTex()});
const POOL_TEX=radialTex('rgba(255,255,255,1)','rgba(255,255,255,0)');
const PUFF_TEX=radialTex('rgba(255,255,255,0.9)','rgba(255,255,255,0)');
const NOSHADOW=k=>k==='glow'||k==='blink'||k==='neon';

// ---------------- geometry templates ----------------
function ni(g){ return g.index?g.toNonIndexed():g; }
function polyGeo(tris,cen){
  const pos=[], A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),t=new T.Vector3(),c=new T.Vector3(...cen);
  for(const [a,b,cc] of tris){ A.set(...a);B.set(...b);C.set(...cc); n.subVectors(B,A).cross(t.subVectors(C,A));
    const mid=new T.Vector3().add(A).add(B).add(C).multiplyScalar(1/3).sub(c);
    if(n.dot(mid)<0) pos.push(...a,...cc,...b); else pos.push(...a,...b,...cc); }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); return g;
}
const quad=(a,b,c,d)=>[[a,b,c],[a,c,d]];
const G={
  box:ni(new T.BoxGeometry(1,1,1)),
  cyl:ni(new T.CylinderGeometry(0.5,0.5,1,14)),
  cyl6:ni(new T.CylinderGeometry(0.5,0.5,1,6)),
  cyl24:ni(new T.CylinderGeometry(0.5,0.5,1,24)),
  taper:ni(new T.CylinderGeometry(0.33,0.5,1,10)),
  cone:ni(new T.ConeGeometry(0.5,1,14)),
  cone8:ni(new T.ConeGeometry(0.5,1,8)),
  pyr:ni((()=>{const g=new T.ConeGeometry(Math.SQRT1_2,1,4); g.rotateY(Math.PI/4); return g;})()),
  ico0:ni(new T.IcosahedronGeometry(0.5,0)),
  ico1:ni(new T.IcosahedronGeometry(0.5,1)),
  plane:ni(new T.PlaneGeometry(1,1)),
  prism:polyGeo([
    ...quad([-.5,0,-.5],[-.5,0,.5],[0,1,.5],[0,1,-.5]),
    ...quad([.5,0,-.5],[.5,0,.5],[0,1,.5],[0,1,-.5]),
    [[-.5,0,.5],[.5,0,.5],[0,1,.5]],[[-.5,0,-.5],[.5,0,-.5],[0,1,-.5]]],[0,.33,0]),
  wedge:polyGeo([
    ...quad([-.5,0,-.5],[.5,0,-.5],[.5,1,.5],[-.5,1,.5]),
    ...quad([-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5]),
    [[-.5,0,-.5],[-.5,0,.5],[-.5,1,.5]],[[.5,0,-.5],[.5,0,.5],[.5,1,.5]],
    ...quad([-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5])],[0,.3,.15]),
};
function sideBox(w,h,d,tw,th,uo=0,vo=0){
  const g=new T.BoxGeometry(w,h,d), uv=g.attributes.uv;
  for(let f=0;f<6;f++){ if(f===2||f===3) continue; const su=(f<2?d:w)/tw, sv=h/th; for(let v=0;v<4;v++){const i=f*4+v; uv.setXY(i,uv.getX(i)*su+uo,uv.getY(i)*sv+vo);} }
  const idx=g.index.array, keep=[]; for(let f=0;f<6;f++){ if(f===2||f===3) continue; for(let k=0;k<6;k++) keep.push(idx[f*6+k]); }
  g.setIndex(keep); return g.toNonIndexed();
}
function cylSide(r,h,tw,th,seg=20){
  const g=new T.CylinderGeometry(r,r,h,seg,1,true), uv=g.attributes.uv, su=TAU*r/tw, sv=h/th;
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);
  return g.toNonIndexed();
}

// ---------------- batcher ----------------
const WHITE=new T.Color(1,1,1);
const colCache=new Map();
function col(h){ if(h==null) return null; if(h.isColor) return h; let c=colCache.get(h); if(!c){c=new T.Color(h);colCache.set(h,c);} return c; }
function mergeItems(items,count){
  const pos=new Float32Array(count*3), nor=new Float32Array(count*3), uv=new Float32Array(count*2), ca=new Float32Array(count*3);
  const v=new T.Vector3(), nm=new T.Matrix3(); let o=0;
  for(const it of items){
    const g=it.src, Pa=g.attributes.position, Na=g.attributes.normal, Ua=g.attributes.uv, Ca=g.attributes.color, n=Pa.count, c=it.c;
    nm.getNormalMatrix(it.m);
    for(let i=0;i<n;i++){
      const k=(o+i)*3;
      v.set(Pa.getX(i),Pa.getY(i),Pa.getZ(i)).applyMatrix4(it.m); pos[k]=v.x;pos[k+1]=v.y;pos[k+2]=v.z;
      v.set(Na.getX(i),Na.getY(i),Na.getZ(i)).applyMatrix3(nm).normalize(); nor[k]=v.x;nor[k+1]=v.y;nor[k+2]=v.z;
      if(c){ ca[k]=c.r;ca[k+1]=c.g;ca[k+2]=c.b; } else if(Ca){ ca[k]=Ca.getX(i);ca[k+1]=Ca.getY(i);ca[k+2]=Ca.getZ(i); } else { ca[k]=ca[k+1]=ca[k+2]=1; }
      if(Ua){ uv[(o+i)*2]=Ua.getX(i); uv[(o+i)*2+1]=Ua.getY(i); }
    }
    o+=n;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(nor,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setAttribute('color',new T.BufferAttribute(ca,3));
  geo.computeBoundingSphere(); return geo;
}
class Batcher{
  constructor(chunk=220){ this.map=new Map(); this.chunk=chunk; }
  push(mat,src,m,c){
    const ch=this.chunk, key=mat+'|'+(ch?Math.floor((m.elements[12]+4000)/ch)+','+Math.floor((m.elements[14]+4000)/ch):'0');
    let b=this.map.get(key); if(!b){ b={mat,items:[],count:0}; this.map.set(key,b); }
    b.items.push({src,m:m.clone(),c}); b.count+=src.attributes.position.count;
  }
  build(parent){
    for(const b of this.map.values()){
      const mesh=new T.Mesh(mergeItems(b.items,b.count),M[b.mat]);
      const ns=NOSHADOW(b.mat); mesh.castShadow=!ns && !b.mat.startsWith('sign'); mesh.receiveShadow=!ns;
      mesh.matrixAutoUpdate=false; mesh.updateMatrix(); parent.add(mesh);
    }
    this.map.clear();
  }
}
let SB=new Batcher();
const _m=new T.Matrix4(), _q=new T.Quaternion(), _e=new T.Euler(), _p=new T.Vector3(), _s=new T.Vector3();
function put(mat,g,color,x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0,batch=SB){
  _e.set(rx,ry,rz,'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));
  batch.push(mat,typeof g==='string'?G[g]:g,_m,col(color));
}
// box with bottom at y
function box(mat,color,x,y,z,w,h,d,ry=0,batch=SB){ if(batch===SB) regWall(x,y,z,w,h,d,ry); put(mat,'box',color,x,y+h/2,z,w,h,d,ry,0,0,batch); }
function fbox(mat,x,y,z,w,h,d,tw,th,color=null,ry=0,uo=null,batch=SB){
  if(batch===SB) regWall(x,y,z,w,h,d,ry);
  put(mat,sideBox(w,h,d,tw,th,uo==null?Math.floor(rng()*8)/8:uo,0),color,x,y+h/2,z,1,1,1,ry,0,0,batch);
}
// local helper: rotate offset by ry
function rot(ry,lx,lz){ const c=Math.cos(ry),s=Math.sin(ry); return [lx*c+lz*s,-lx*s+lz*c]; }

// ---------------- collision ----------------
const CELL=40, grid=new Map(), wgrid=new Map(), EMPTY=[];
function addBlocker(x0,z0,x1,z1,h=99,kind=''){
  const b={x0,z0,x1,z1,h,kind};
  for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++) for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){
    const k=i*10007+j;
    if(kind!=='wall'){ let a=grid.get(k); if(!a){a=[];grid.set(k,a);} a.push(b); }
    if(kind!=='slab'){ let a=wgrid.get(k); if(!a){a=[];wgrid.set(k,a);} a.push(b); } }
  return b;
}
// camera-only obstacles (shelter roofs, awnings): the on-foot camera arm stops before these
var CAMBLK=[];
function camBlk(x,z,w,d,y0,y1,ry=0){ if(Math.abs(Math.sin(ry))>0.5){ const t=w; w=d; d=t; } CAMBLK.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1}); }
function blockerC(x,z,w,d,h=99,kind=''){ return addBlocker(x-w/2,z-d/2,x+w/2,z+d/2,h,kind); }
function regWall(x,yb,z,w,h,d,ry){ if(yb>1.2||h<2.2||w<0.45||d<0.45) return; const s=Math.abs(Math.sin(ry)), c=Math.abs(Math.cos(ry)); if(s>0.03&&c>0.03) return; const sw=s>0.5; addBlocker(x-(sw?d:w)/2,z-(sw?w:d)/2,x+(sw?d:w)/2,z+(sw?w:d)/2,yb+h,'wall'); }
const _near=[];
function near(x,z,r){
  _near.length=0;
  const i0=Math.floor((x-r)/CELL),i1=Math.floor((x+r)/CELL),j0=Math.floor((z-r)/CELL),j1=Math.floor((z+r)/CELL);
  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const a=grid.get(i*10007+j); if(a) for(const b of a) _near.push(b); }
  return _near;
}
function pushOut(cx,cz,r,b){
  const nx=clamp(cx,b.x0,b.x1), nz=clamp(cz,b.z0,b.z1);
  const dx=cx-nx, dz=cz-nz, d2=dx*dx+dz*dz;
  if(d2>=r*r) return null;
  if(d2<1e-8){
    const o=[[cx-b.x0,-1,0],[b.x1-cx,1,0],[cz-b.z0,0,-1],[b.z1-cz,0,1]].sort((a,c)=>a[0]-c[0])[0];
    return {x:o[1]*(o[0]+r),z:o[2]*(o[0]+r),nx:o[1],nz:o[2]};
  }
  const d=Math.sqrt(d2); return {x:dx/d*(r-d),z:dz/d*(r-d),nx:dx/d,nz:dz/d};
}
function insideBlocker(x,z,y){ for(const b of near(x,z,0.5)) if(y<b.h&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1) return true; return false; }

// ramps
const RAMPS=[];
function addRamp(x,z,len,wid,h,ry,color='#e3b13a'){
  RAMPS.push({x,z,len,wid,h,ry,c:Math.cos(ry),s:Math.sin(ry)});
  put('lam','wedge',color,x,0.02,z,wid,h,len,ry);
  const [ox,oz]=rot(ry,0,len/2-0.3);
  put('lam','box','#2a2c30',x+ox,h-0.02,z+oz,wid+0.05,0.06,0.5,ry);
}
function groundH(x,z){
  let h=0;
  for(const r of RAMPS){
    const dx=x-r.x, dz=z-r.z, lx=dx*r.c-dz*r.s, lz=dx*r.s+dz*r.c;
    if(Math.abs(lx)<r.wid/2&&Math.abs(lz)<r.len/2){ const v=r.h*(lz+r.len/2)/r.len; if(v>h) h=v; }
  }
  return h;
}
