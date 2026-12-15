// ================= PUBLIC TRANSPORT: buses, metro, monorail =================
let RIDE=null; const BUSES=[], BUS_STOPS=[], METRO=[], MONO_ST=[];
const transitHUD=(t,s)=>{ $('race').style.display='block'; $('raceTime').textContent=t; $('raceCp').textContent=s; };
const hideHUD=()=>{ if(!mission&&!ROB&&!race.active) $('race').style.display='none'; };
signMat('BUS','#1e88e5','#ffffff'); signMat('M','#0f9d58','#ffffff'); signMat('Monorail','#22b3b3','#ffffff');
// ---------- bus line ----------
const BUS_ROUTE=[[1,2],[5,2],[5,8],[1,8]]; let busPath=[], busCum=[], busLen=0;
function buildBusLine(){
  const segs=BUS_ROUTE.map((n,i)=>{ const m=BUS_ROUTE[(i+1)%4]; const dx=Math.sign(m[0]-n[0]), dz=Math.sign(m[1]-n[1]); return {a:n,b:m,dx,dz,rx:-dz,rz:dx}; });
  busPath=segs.map((s,i)=>{ const pv=segs[(i+3)%4]; return [LINES[s.a[0]]+(s.rx+pv.rx)*3.3,LINES[s.a[1]]+(s.rz+pv.rz)*3.3]; });
  busCum=[0]; for(let i=0;i<4;i++){ const a=busPath[i], b=busPath[(i+1)%4]; busCum.push(busCum[i]+Math.hypot(b[0]-a[0],b[1]-a[1])); } busLen=busCum[4];
  segs.forEach((s,i)=>{ const L0=busCum[i], L1=busCum[i+1], len=L1-L0;
    for(const f of [0.3,0.72]){ const sp=L0+len*f, p=busAt(sp); const sx=p.x+s.rx*5.3, sz=p.z+s.rz*5.3, ry=Math.atan2(-s.rx,-s.rz);
      if(Math.abs(sx)>L-3||Math.abs(sz)>L-3) continue;
      const [ax,az]=rot(ry,0,-0.9); box('lam','#d5d8dc',sx+ax,SW+2.6,sz+az,4.2,0.12,1.9,ry);
      const [bx,bz]=rot(ry,0,-1.75); put('phong','box','#bfe3ff',sx+bx,SW+1.35,sz+bz,4,2.3,0.06,ry);
      for(const q of [-1.9,1.9]){ const [px,pz]=rot(ry,q,-1.6); box('lam','#3a3d42',sx+px,SW,sz+pz,0.12,2.6,0.12,ry); }
      const [cx2,cz2]=rot(ry,0,-1.3); box('lam','#8a6040',sx+cx2,SW+0.45,sz+cz2,3,0.1,0.5,ry);
      const [gx,gz]=rot(ry,2.6,-0.2); box('lam','#3a3d42',gx+sx,SW,gz+sz,0.12,2.8,0.12,ry); put('s_BUS','plane',null,gx+sx,SW+3.0,gz+sz,1.2,0.6,1,ry);
      { const [rx2,rz2]=rot(ry,0,-0.9); camBlk(sx+rx2,sz+rz2,4.6,2.3,SW+2.3,SW+3.1,ry); const [bx2,bz2]=rot(ry,0,-1.75); camBlk(sx+bx2,sz+bz2,4.2,0.5,SW+0.2,SW+2.7,ry); }
      // stand at the curb side of the shelter, looking up the street toward the oncoming bus (angled a little toward the road, keeping curb poles out of shot), so the camera trails along the sidewalk
      const name=placeName(sx,sz)+' stop'; const st={x:sx,z:sz,s:sp,name,ry,fh:Math.atan2(-s.dx-0.4*s.rx,-s.dz-0.4*s.rz),wx:sx-s.rx*0.9,wz:sz-s.rz*0.9}; BUS_STOPS.push(st);
      addInter({x:sx,z:sz,r:2.6,label:()=>busReady(st)?'Board bus, $2':'Wait for the bus',cond:()=>!RIDE,act:()=>{ const b=busReady(st); if(b) board('bus',b,st); else { const eta=busETA(st); showToast(`Next bus in about ${Math.max(5,Math.round(eta))} s`,2200); } }}); } });
  BUS_STOPS.sort((a,b)=>a.s-b.s);
  for(let k=0;k<2;k++){ const mesh=new T.Mesh(vparts(VEH.bus,'#1e88e5',true,true),M.phong); mesh.castShadow=true; scene.add(mesh); const b={mesh,s:k*busLen/2,v:0,dwell:0,lastStop:null,vis:new T.Vector3(),cur:new T.Vector3(),vh:0,wid:VEH.bus.wid,len:VEH.bus.len,circ:[-4,-1.3,1.3,4],req:false}; const p=busAt(b.s); b.vis.set(p.x,0,p.z); b.cur.copy(b.vis); b.vh=p.h; BUSES.push(b); }
}
function busAt(s){ s=((s%busLen)+busLen)%busLen; let i=0; while(i<3&&busCum[i+1]<=s) i++; const a=busPath[i], b=busPath[(i+1)%4], t=(s-busCum[i])/(busCum[i+1]-busCum[i]); return {x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),h:Math.atan2(b[0]-a[0],b[1]-a[1])}; }
const fwdDist=(from,to)=>((to-from)%busLen+busLen)%busLen;
function busReady(st){ return BUSES.find(b=>b.dwell>0&&b.lastStop===st&&Math.hypot(b.vis.x-av.x,b.vis.z-av.z)<12); }
function busETA(st){ let best=1e9; for(const b of BUSES){ best=Math.min(best,fwdDist(b.s,st.s)/11+BUS_STOPS.filter(q=>fwdDist(b.s,q.s)<fwdDist(b.s,st.s)).length*7); } return best; }
function updateBuses(dt){
  for(const b of BUSES){
    const next=BUS_STOPS.reduce((m,q)=>{ const d=fwdDist(b.s,q.s); return (q!==b.lastStop||b.dwell<=0)&&d>0.05&&d<m.d?{q,d}:m; },{q:null,d:1e9});
    if(b.dwell>0){ b.dwell-=dt; b.v=0; if(b.dwell<=0){ sfx.tone(220,0.2,'sine',0.03); } }
    else { let tgt=12; if(next.q&&next.d<26) tgt=Math.max(1.5,next.d*0.55);
      const f={x:Math.sin(b.vh),z:Math.cos(b.vh)}; const chk=(x,z)=>{ const ex=x-b.vis.x, ez=z-b.vis.z, al=ex*f.x+ez*f.z; return al>0&&al<16&&Math.abs(ex*f.z-ez*f.x)<2.6; };
      if((!onFoot||RIDE)&&!RIDE&&chk(pos.x,pos.z)) tgt=0; for(const o of AIS) if(chk(o.vis.x,o.vis.z)) tgt=Math.min(tgt,3);
      b.v=lerp(b.v,tgt,Math.min(1,dt*1.5)); b.s+=b.v*dt;
      if(next.q&&next.d<0.3){ b.s=next.q.s; b.lastStop=next.q; b.dwell=7; sfx.tone(160,0.25,'sine',0.04); } }
    const p=busAt(b.s); b.cur.set(p.x,0,p.z); b.vis.lerp(b.cur,1-Math.exp(-6*dt)); b.vh=angLerp(b.vh,p.h,1-Math.exp(-4*dt)); b.mesh.position.set(b.vis.x,0,b.vis.z); b.mesh.rotation.y=b.vh;
  }
}
// ---------- monorail stations ----------
let monoDwell=0, monoV=14; const MONO_TARGETS=[];
function buildMonoStations(){
  const want=[[-1.5*P,-P,'West Station'],[1.5*P,-P,'East Station'],[0,1.5*P,'South Station']];
  for(const [wx,wz,name] of want){ let bi=0,bd=1e9; RAIL.pts.forEach((p,i)=>{ const d=Math.hypot(p[0]-wx,p[1]-wz); if(d<bd){ bd=d; bi=i; } });
    const sP=RAIL.cum[bi], p0=RAIL.pts[bi], p1=RAIL.pts[(bi+1)%RAIL.pts.length]; const tl=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]), tx=(p1[0]-p0[0])/tl, tz=(p1[1]-p0[1])/tl; let nx=-tz, nz=tx;
    const Y=RAIL.Y+1.25, cx=p0[0]+nx*3.6, cz=p0[1]+nz*3.6, ry=Math.atan2(tx,tz);
    box('lam','#cfd3d8',cx,Y-0.3,cz,4,0.3,26,ry); box('lam','#f2c230',p0[0]+nx*1.75,Y+0.002,p0[1]+nz*1.75,0.25,0.01,26,ry);
    put('phong','box','#bfe3ff',p0[0]+nx*5.55,Y+0.55,p0[1]+nz*5.55,0.06,1.1,26,ry);
    for(const e of [-13,13]){ put('phong','box','#bfe3ff',cx+tx*e,Y+0.55,cz+tz*e,4,1.1,0.06,ry); }
    box('lam','#eef0f2',cx,Y+3.2,cz,4.4,0.2,18,ry); for(const q of [-8,0,8]){ box('lam','#9aa0a6',cx+nx*1.8+tx*q,Y,cz+nz*1.8+tz*q,0.15,3.2,0.15,ry); box('lam','#bfc3c8',p0[0]+nx*5.3+tx*q*1.2,0,p0[1]+nz*5.3+tz*q*1.2,0.6,Y-0.3,0.6,ry); blockerC(p0[0]+nx*5.3+tx*q*1.2,p0[1]+nz*5.3+tz*q*1.2,0.8,0.8,Y-0.3); }
    put('s_Monorail','plane',null,cx-nx*0.1,Y+2.6,cz-nz*0.1+0,5,1,1,ry+HP);
    const twx=p0[0]+nx*9.6+tx*11, twz=p0[1]+nz*9.6+tz*11; fbox('glass1',twx,SW,twz,3.2,Y+3-SW,3.2,16,16,null,0,0); box('lam','#cfd3d8',(twx+cx+tx*11)/2,Y-0.3,(twz+cz+tz*11)/2,Math.abs(nx)>0.5?6:2.4,0.3,Math.abs(nx)>0.5?2.4:6,0);
    const st={name,sP,tgt:(sP+10.6)%RAIL.len,cx,cz,tx,tz,nx,nz,Y,ry,gx:twx+nx*2.4,gz:twz+nz*2.4,px:cx+tx*9,pz:cz+tz*9}; MONO_ST.push(st);
    addInter({x:st.gx,z:st.gz,r:2.4,label:()=>'Take the stairs to the monorail',cond:()=>!av.onPlat,act:()=>fade(()=>{ av.onPlat=st; av.x=st.px; av.z=st.pz; av.y=st.Y; av.h=Math.atan2(-st.tx,-st.tz); snapAvatarCam(); },'Monorail, '+name)});
    addInter({x:st.px,z:st.pz,r:2.2,label:()=>'Take the stairs down',cond:()=>av.onPlat===st,act:()=>fade(()=>{ av.onPlat=null; av.x=st.gx; av.z=st.gz; av.y=footY(av.x,av.z); snapAvatarCam(); })});
    addInter({x:cx,z:cz,r:6,label:()=>monoReady(st)?'Board the monorail, $2':'Wait for the monorail',cond:()=>av.onPlat===st&&!RIDE,act:()=>{ if(monoReady(st)) board('mono',null,st); else showToast('The monorail is on its way',1800); }});
  }
}
const monoReady=st=>monoDwell>0&&MONO_TARGETS.cur===st;
function monoSpeed(dt){ if(monoDwell>0){ monoDwell-=dt; return 0; } const sNow=((trainS%RAIL.len)+RAIL.len)%RAIL.len;
  let best=null,bd=1e9; for(const st of MONO_ST){ if(st===MONO_TARGETS.last&&((st.tgt-sNow+RAIL.len)%RAIL.len)>RAIL.len-5) continue; const d=((st.tgt-sNow)%RAIL.len+RAIL.len)%RAIL.len; if(d<bd){ bd=d; best=st; } }
  let v=14; if(best&&bd<34) v=Math.max(1.2,bd*0.45); if(best&&bd<0.25){ trainS+=bd; monoDwell=8; MONO_TARGETS.cur=best; MONO_TARGETS.last=best; sfx.tone(523,0.25,'sine',0.04); return 0; } monoV=lerp(monoV,v,Math.min(1,dt*2)); return monoV; }
// ---------- metro station dressing ----------
let routeC=null, routeT=null, metroPostersDone=false;
function tiledPlane(w,h,tw,th){ const g=new T.PlaneGeometry(w,h), uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*w/tw,uv.getY(i)*h/th); return ni(g); }
function metroTextures(){ if(M.mtile) return;
  const tc=mkC(256,128), t=tc.getContext('2d'); t.fillStyle='#c9cdd0'; t.fillRect(0,0,256,128);
  for(let r=0;r<8;r++) for(let c=-1;c<9;c++){ const x=c*32+(r%2?16:0), l=93+Math.random()*4; t.fillStyle=`hsl(45,22%,${l}%)`; t.fillRect(x+1,r*16+1,30,14); t.fillStyle='rgba(255,255,255,0.55)'; t.fillRect(x+2,r*16+2,27,2); }
  M.mtile=new T.MeshLambertMaterial({map:tex(tc),emissive:0x1a1a18});
  const fc=mkC(256,256), f=fc.getContext('2d'); f.fillStyle='#bdb6aa'; f.fillRect(0,0,256,256); const chips=['#8f877b','#d9d3c7','#a69a86','#6f7a76','#c7b9a0','#ece7dc'];
  for(let i=0;i<1400;i++){ f.fillStyle=chips[i%chips.length]; const s=1+Math.random()*2.5; f.fillRect(Math.random()*256,Math.random()*256,s,s); }
  f.fillStyle='#9e978b'; f.fillRect(0,0,256,2); f.fillRect(0,0,2,256); f.fillRect(0,127,256,2); f.fillRect(127,0,2,256);
  M.mfloor=new T.MeshLambertMaterial({map:tex(fc)});
  const ac=mkC(64,64), a=ac.getContext('2d'); a.fillStyle='#f2c230'; a.fillRect(0,0,64,64); a.fillStyle='#d6a51c'; for(const x of [16,48]) for(const y of [16,48]){ a.beginPath(); a.arc(x,y,9,0,TAU); a.fill(); }
  M.mtact=new T.MeshLambertMaterial({map:tex(ac)});
  for(let i=0;i<6;i++){ const c=mkC(256,384); const tx=new T.CanvasTexture(c); tx.anisotropy=maxAniso; M['mpost'+i]=new T.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.45}); M['mpost'+i].userData.c=c; }
  drawPosters(); }
function drawPosters(){ const F='"Chakra Petch",sans-serif';
  const P=[
    g=>{ const gr=g.createLinearGradient(0,0,0,384); gr.addColorStop(0,'#1a0633'); gr.addColorStop(1,'#ff4fa3'); g.fillStyle=gr; g.fillRect(0,0,256,384);
      g.strokeStyle='#5ef2ff'; g.lineWidth=4; for(let i=0;i<6;i++){ g.beginPath(); g.moveTo(0,250+i*22); g.lineTo(256,250+i*22); g.stroke(); }
      g.fillStyle='#fff'; g.shadowColor='#ff4fa3'; g.shadowBlur=18; g.font='700 50px '+F; g.fillText('CLUB',128,90); g.fillText('NEON',128,145); g.shadowBlur=0; g.font='600 20px '+F; g.fillText('Tonight · Ocean Drive',128,200); },
    g=>{ const gr=g.createLinearGradient(0,0,0,384); gr.addColorStop(0,'#ff7e5f'); gr.addColorStop(0.6,'#feb47b'); gr.addColorStop(1,'#2b1055'); g.fillStyle=gr; g.fillRect(0,0,256,384);
      g.fillStyle='#ffd34d'; g.beginPath(); g.arc(128,230,70,Math.PI,0); g.fill(); g.fillStyle='#2b1055'; for(let i=0;i<5;i++) g.fillRect(58,180+i*11,140,3+i);
      g.fillStyle='#2b1055'; g.font='700 46px '+F; g.fillText('FLASH 85',128,80); g.font='600 22px '+F; g.fillText('Hits all night',128,118); g.fillStyle='#fff'; g.fillText('85.0 FM',128,330); },
    g=>{ g.fillStyle='#22b3b3'; g.fillRect(0,0,256,384); g.fillStyle='#e8433a'; g.fillRect(40,200,176,44); g.fillRect(78,172,100,34); g.fillStyle='#bfe3ff'; g.fillRect(88,178,80,24);
      g.fillStyle='#1d1f22'; for(const x of [78,178]){ g.beginPath(); g.arc(x,246,18,0,TAU); g.fill(); }
      g.fillStyle='#fff'; g.font='700 40px '+F; g.fillText('LUMEN',128,80); g.fillText('MOTORS',128,122); g.font='600 22px '+F; g.fillText('Drive the dream',128,320); },
    g=>{ g.fillStyle='#f3e6cf'; g.fillRect(0,0,256,384); g.fillStyle='#6b3e26'; g.fillRect(84,180,88,80); g.beginPath(); g.arc(172,215,20,-HP,HP); g.lineWidth=10; g.strokeStyle='#6b3e26'; g.stroke();
      g.strokeStyle='#b08968'; g.lineWidth=4; for(const x of [108,128,148]){ g.beginPath(); g.moveTo(x,165); g.bezierCurveTo(x-10,150,x+10,140,x,125); g.stroke(); }
      g.fillStyle='#6b3e26'; g.font='700 40px '+F; g.fillText('CAFÉ',128,62); g.fillText('ORBIT',128,102); g.font='600 21px '+F; g.fillText('Out of this world',128,320); },
    g=>{ const gr=g.createLinearGradient(0,0,0,240); gr.addColorStop(0,'#5ec8ff'); gr.addColorStop(1,'#ffd6a5'); g.fillStyle=gr; g.fillRect(0,0,256,240); g.fillStyle='#1e88e5'; g.fillRect(0,240,256,60); g.fillStyle='#f5deb3'; g.fillRect(0,300,256,84);
      g.strokeStyle='#6b4a2e'; g.lineWidth=8; g.beginPath(); g.moveTo(190,320); g.quadraticCurveTo(200,240,180,170); g.stroke(); g.fillStyle='#2e8b57'; for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(180,170,48,12,i*0.63,0,TAU); g.fill(); }
      g.fillStyle='#fff'; g.font='700 30px '+F; g.fillText('VISIT',128,60); g.fillText('SUNSET BEACH',128,96); },
    g=>{ g.fillStyle='#140c2e'; g.fillRect(0,0,256,384); const px=(x,y,c)=>{ g.fillStyle=c; g.fillRect(x,y,10,10); }; const inv=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];
      inv.forEach((r,y)=>[...r].forEach((v,x)=>{ if(v==='1') px(73+x*10,150+y*10,'#7cff6b'); }));
      g.fillStyle='#ffd34d'; g.font='700 40px '+F; g.fillText('PIXEL',128,70); g.fillText('ARCADE',128,112); g.fillStyle='#fff'; g.font='600 22px '+F; g.fillText('Insert coin',128,320); } ];
  P.forEach((fn,i)=>{ const m=M['mpost'+i], c=m.userData.c, g=c.getContext('2d'); g.save(); g.textAlign='center'; g.textBaseline='middle'; fn(g); g.restore(); m.map.needsUpdate=true; }); }
function metroDeco(I){ metroTextures(); const {cx,cz,W,D}=I, bz=cz-D/2, fz=cz+D/2, pe=bz+5.8, FY=I.fy;
  // terrazzo platform floor
  box('lam','#8e8a82',cx,0,(pe+fz-0.2)/2,W-0.4,FY,fz-pe-0.2); put('mfloor',tiledPlane(W-0.4,fz-pe-0.2,2,2),'#ffffff',cx,FY+0.008,(pe+fz-0.2)/2,1,1,1,0,-HP);
  // tiled walls with a green band and a white pinstripe
  const wall=(x,z,len,ry)=>{ const th=Math.abs(Math.sin(ry))>0.5; put('mtile',sideBox(len,4.7-FY,0.04,2.4,1.2),'#ffffff',x,(4.7+FY)/2,z,1,1,1,ry);
    box('lam','#0f9d58',x,3.2,z,Math.abs(Math.sin(ry))>0.5?0.06:len,0.24,Math.abs(Math.sin(ry))>0.5?len:0.06); box('lam','#ffffff',x,3.12,z,Math.abs(Math.sin(ry))>0.5?0.07:len,0.05,Math.abs(Math.sin(ry))>0.5?len:0.07);
    box('lam','#2b2f35',x,FY,z,Math.abs(Math.sin(ry))>0.5?0.07:len,0.35,Math.abs(Math.sin(ry))>0.5?len:0.07); };
  wall(cx,bz+0.23,W-0.4,0); const sl=fz-0.2-pe; for(const s of [-1,1]) wall(cx+s*(W/2-0.23),pe+sl/2,sl,HP);
  const fl=W/2-0.2-1.3; for(const s of [-1,1]) wall(cx+s*(1.3+fl/2),fz-0.23,fl,0);
  // lightbox ads across the track
  box('lam','#3a3633',cx,-0.36,bz+0.24,W-0.4,FY+0.36,0.08);
  [-18,-10.5,-5,5,10.5,18].forEach((x,i)=>{ box('lam','#1d1f22',cx+x,FY+0.15,bz+0.28,1.5,2.15,0.06); put('mpost'+i,'plane','#ffffff',cx+x,FY+1.22,bz+0.32,1.3,1.95,1,0); });
  // ceiling, beams and strip lights
  box('lam','#33373d',cx,5.0,cz,W,0.25,D); for(let x=-W/2+2;x<W/2;x+=4) box('lam','#26292e',cx+x,4.72,cz,0.3,0.28,D-0.4);
  for(let x=-W/2+4;x<W/2-1;x+=4) for(const z of [bz+3,pe+1.6,cz+3,fz-2]) put('glow','box',z===bz+3?'#cfe3ff':'#f4fbff',cx+x,4.66,z,2.6,0.06,0.22);
}
function drawRouteMap(){ if(!routeC) return; const g=routeC.getContext('2d'), F='"Chakra Petch",sans-serif'; g.fillStyle='#f7f7f2'; g.fillRect(0,0,512,256); g.fillStyle='#0f9d58'; g.fillRect(0,0,512,46);
  g.fillStyle='#fff'; g.font='700 26px '+F; g.textAlign='left'; g.textBaseline='middle'; g.fillText('Lumen Metro · Green Line',18,24);
  const xs=METRO.map((_,i)=>70+i*(372/Math.max(1,METRO.length-1))); g.fillStyle='#0f9d58'; g.fillRect(xs[0],128,xs[xs.length-1]-xs[0],14);
  g.textAlign='center'; METRO.forEach((s,i)=>{ const here=i===metroAt; g.fillStyle='#fff'; g.strokeStyle=here?'#e53935':'#0f9d58'; g.lineWidth=here?8:6; g.beginPath(); g.arc(xs[i],135,here?17:13,0,TAU); g.fill(); g.stroke();
    g.fillStyle='#1d1f22'; g.font=(here?'700 ':'600 ')+'22px '+F; g.fillText(s.name,xs[i],185); if(here){ g.fillStyle='#e53935'; g.font='700 18px '+F; g.fillText('You are here',xs[i],95); } });
  g.fillStyle='#5f6368'; g.font='600 16px '+F; g.fillText('Every ride $3 · Mind the gap',256,232); routeT.needsUpdate=true; }
function drawMetroBoard(){ const B=mtrain.board, g=B.c.getContext('2d'); let line, k;
  if(MT.ph==='away'){ const s=Math.max(1,Math.ceil(MT.t+4)); line='Next train  '+s+' s'; k='a'+s; } else if(MT.ph==='in'){ line='Train arriving'; k='i'; } else if(MT.ph==='stop'){ line='Boarding · all stations'; k='s'; } else { line='Stand back please'; k='o'; }
  if(k===B.k) return; B.k=k; g.fillStyle='#0b0b0c'; g.fillRect(0,0,512,128); g.fillStyle='#ffb000'; g.textBaseline='middle'; g.textAlign='left'; g.font='700 26px monospace';
  g.fillText('GREEN LINE',18,30); g.textAlign='right'; g.fillText(METRO[metroAt]?METRO[metroAt].name.toUpperCase():'',494,30); g.textAlign='left'; g.font='700 40px monospace'; g.fillText(line,18,86); B.t.needsUpdate=true; }
// ---------- metro (underground) ----------
const METRO_DEF=[['Central',1,-1,0,-1],['Old Town',-3,-2,0,1],['Beachfront',-2,4,0,1],['Harbor',2,1,0,1]];
let metroSignC=null, metroSignT=null, mtrain=null, MT={x:-60,ph:'away',t:8}, metroAt=0;
function buildMetro(){
  for(const [name,i,j,fx,fz] of METRO_DEF){ const cx=i*P+4, cz=j*P+fz*(BLK/2-1.7);
    box('lam','#2b2f35',cx,SW,cz,3.2,0.05,2.2); for(const s of [-1,1]) put('phong','box','#bfe3ff',cx+s*1.6,SW+0.55,cz,0.06,1.1,2.2,0); put('phong','box','#bfe3ff',cx,SW+0.55,cz-fz*1.1,3.2,1.1,0.06,0);
    for(let k=0;k<4;k++) box('lam','#555',cx,SW-0.2-k*0.25,cz-fz*0.6+fz*k*0.35,3,0.05,0.35);
    box('lam','#3a3d42',cx+1.9,SW,cz,0.15,3,0.15); put('s_M','plane',null,cx+1.9,SW+3.3,cz+0.09,0.9,0.9,1,0); put('s_M','plane',null,cx+1.9,SW+3.3,cz-0.09,0.9,0.9,1,Math.PI);
    const st={name,x:cx,z:cz+fz*1.6,fz}; METRO.push(st);
    addInter({x:st.x,z:st.z,r:2.2,label:()=>'Enter the metro ('+name+')',act:()=>enterMetro(METRO.indexOf(st))}); }
  // platform room: the back 5.8 m is the track pit, so the room floor only covers the platform
  const PIT=5.8, I=room('metro','Lumen Metro',7,44,16,'#9aa0a6','#d6d0c4','lam',PIT), {cx,cz,W,D}=I, bz=cz-D/2, fz=cz+D/2, pe=bz+PIT, FY=0.9; I.ceil=4.15; I.fy=FY;
  metroDeco(I);
  // track pit: ballast, sleepers, rails, live rail, the platform edge face and the wall below platform level
  box('lam','#2b2724',cx,-0.36,bz+PIT/2,W-0.4,0.06,PIT);
  for(let x=-W/2+0.6;x<W/2-0.4;x+=0.9) box('lam','#5b4a3c',cx+x,-0.3,bz+3,0.24,0.08,2.3);
  for(const s of [-0.72,0.72]) box('lam','#b8bec6',cx,-0.22,bz+3+s,W-0.4,0.1,0.08);
  box('lam','#c9a94a',cx,-0.16,bz+4.55,W-0.4,0.07,0.12); for(let x=-W/2+2;x<W/2;x+=4) box('lam','#3a3d42',cx+x,-0.3,bz+4.55,0.14,0.14,0.14);
  box('lam','#8e8a82',cx,-0.36,pe-0.05,W-0.4,FY+0.36,0.1);
  box('lam','#eef0f2',cx,FY,pe+0.2,W-0.4,0.035,0.4); box('lam','#f2c230',cx,FY,pe+0.5,W-0.4,0.04,0.16);
  put('mtact',tiledPlane(W-0.4,0.6,0.3,0.3),'#ffffff',cx,FY+0.032,pe+0.9,1,1,1,0,-HP);
  wb(cx,bz+3,W,5.7).noCam=true; // keeps walkers (and jumpers) off the track; the camera may hang over it
  // tunnel mouths with portals and signals
  const sig=[]; for(const s of [-1,1]){ const tx=cx+s*(W/2-0.25);
    box('lam','#050505',tx,-0.36,bz+3,0.1,3.9,5.2); box('lam','#6f6a64',cx+s*(W/2-0.4),3.55,bz+3,0.35,0.6,5.9); box('lam','#6f6a64',cx+s*(W/2-0.4),-0.36,pe-0.15,0.35,4.5,0.3);
    box('lam','#1d1f22',cx+s*(W/2-0.75),2.4,pe-0.35,0.3,0.75,0.12); const L=new T.Mesh(new T.BoxGeometry(0.16,0.16,0.04),new T.MeshBasicMaterial({color:'#ff3b30'})); L.position.set(cx+s*(W/2-0.75),2.9,pe-0.28); scene.add(L); sig.push(L); }
  // pillars: tiled, green base, brass collar, roundels
  for(let k=-2;k<=2;k++){ const x=cx+k*8, z=cz+3; box('lam','#c9ced6',x,0,z,0.6,4.6,0.6);
    put('mtile',sideBox(0.78,4.7-FY,0.78,0.6,1.2),'#ffffff',x,(4.7+FY)/2,z); box('lam','#0f9d58',x,FY,z,0.9,1.0,0.9); box('lam','#d9b44a',x,4.4,z,0.95,0.2,0.95);
    for(const r of [0,Math.PI]) put('s_M','plane',null,x,FY+2.3,z+(r?-0.4:0.4),0.76,0.24,1,r); }
  // benches between the pillars, bins beside them
  for(const k of [-1.5,-0.5,0.5,1.5]){ const x=cx+k*8, z=cz+3; box('lam','#2e6da4',x,FY+0.42,z,2.6,0.08,0.55); box('lam','#2e6da4',x,FY+0.5,z+0.26,2.6,0.5,0.07);
    for(const s of [-1.1,1.1]) box('lam','#3a3d42',x+s,FY,z,0.08,0.42,0.5); wb(x,z,2.6,0.7,FY+1.1); }
  for(const k of [-2,0,2]){ put('lam','cyl','#3a3d42',cx+k*8+0.85,FY+0.45,cz+3,0.5,0.9,0.5); wb(cx+k*8+0.85,cz+3,0.5,0.5,FY+1); }
  // station name along the track wall (all three share the live sign texture)
  metroSignC=mkC(512,96); metroSignT=new T.CanvasTexture(metroSignC); const smm=new T.MeshBasicMaterial({map:metroSignT});
  for(const x of [-14,0,14]){ const sm=new T.Mesh(new T.PlaneGeometry(6,1.05),smm); sm.position.set(cx+x,4.1,bz+0.3); scene.add(sm); box('lam','#1d1f22',cx+x,3.5,bz+0.27,6.3,1.2,0.05); }
  // hanging departure boards and the route map
  const bc=mkC(512,128), bt=new T.CanvasTexture(bc), bm=new T.MeshBasicMaterial({map:bt}); mtrain={board:{c:bc,t:bt,k:-1}};
  for(const x of [-10,10]){ const bd=new T.Mesh(new T.PlaneGeometry(3.2,0.8),bm); bd.position.set(cx+x,3.5,pe+1.4); scene.add(bd); box('lam','#1d1f22',cx+x,3.05,pe+1.36,3.4,0.95,0.06);
    for(const s of [-1.3,1.3]) box('lam','#3a3d42',cx+x+s,3.98,pe+1.36,0.05,0.75,0.05); }
  routeC=mkC(512,256); routeT=new T.CanvasTexture(routeC); const rm=new T.Mesh(new T.PlaneGeometry(4.2,2.1),new T.MeshBasicMaterial({map:routeT})); rm.position.set(cx-12,FY+1.5,fz-0.26); rm.rotation.y=Math.PI; scene.add(rm);
  box('lam','#1d1f22',cx-12,FY+0.38,fz-0.23,4.4,2.25,0.04);
  put(signMat('Way out','#ffd34d','#1d1f22'),'plane',null,cx,3.55,fz-0.24,2.4,0.6,1,Math.PI);
  // a few commuters waiting for the train
  for(const [x,z,m] of [[-14.5,pe+2.6,'w_formal'],[6.5,pe+3.4,'m_suit'],[15,cz+4.6,'w_casual']]) { npc({model:m,x:cx+x,z,y:FY,h:Math.PI,where:'metro'}); wb(cx+x,z,0.6,0.6,FY+1.9); }
  const g=new T.Group(); for(let c=0;c<3;c++){ const car=new T.Group(); const b=new T.Mesh(new T.BoxGeometry(11.6,3.0,2.8),new T.MeshPhongMaterial({color:'#c9ced6',shininess:80})); b.position.y=1.4; car.add(b); const st=new T.Mesh(new T.BoxGeometry(11.62,0.35,2.82),new T.MeshLambertMaterial({color:'#0f9d58'})); st.position.y=0.6; car.add(st);
    const win=new T.Mesh(new T.BoxGeometry(10.6,0.9,2.84),new T.MeshBasicMaterial({color:'#fff3c8'})); win.position.y=2.0; car.add(win); for(const dx of [-3,3]){ const dr=new T.Mesh(new T.BoxGeometry(1.4,2.2,2.86),new T.MeshLambertMaterial({color:'#8d9298'})); dr.position.set(dx,1.3,0); car.add(dr); car.userData.doors=(car.userData.doors||[]).concat(dr); }
    car.position.x=c*12-12; g.add(car); }
  g.position.set(cx-80,-0.2,bz+3); scene.add(g); mtrain.g=g; mtrain.I=I; mtrain.sig=sig;
  addInter({where:'metro',x:cx,z:bz+7,r:9,label:()=>MT.ph==='stop'?'Board the train, $3':'Wait for the train',cond:()=>!RIDE,act:()=>{ if(MT.ph!=='stop'){ showToast('The next train is arriving soon',1600); return; } openDialog('Lumen Metro','Where to? Every ride is $3.',[...METRO.map((s,i)=>i===metroAt?null:{label:s.name,price:3,act:()=>{ if(spend(3)){ closeDialog(); metroRide(i); } }}).filter(Boolean),{label:'Stay here',act:closeDialog}]); }});
  // carriage interior for the ride
  const C2=room('metrocar','Metro carriage',8,12,4,'#8d9298','#e8eaee'); const ccx=C2.cx, ccz=C2.cz;
  for(const s of [-1,1]){ box('lam','#2e6da4',ccx,0,ccz+s*1.5,10,0.5,0.7); put('glow','box','#111',ccx,2.2,ccz+s*1.98,10,1,0.04); }
  for(const q of [-3,0,3]) box('lam','#c9ced6',ccx+q,0,ccz,0.08,3,0.08);
  const strips=[]; for(let k=0;k<12;k++){ const m=new T.Mesh(new T.BoxGeometry(0.6,0.15,0.1),new T.MeshBasicMaterial({color:'#ffe9b0'})); m.position.set(ccx-6+k,2.3,ccz+(k%2?2.4:-2.4)); scene.add(m); strips.push(m); } mtrain.strips=strips; mtrain.C2=C2;
}
function drawMetroSign(){ const g=metroSignC.getContext('2d'); g.fillStyle='#0f9d58'; g.fillRect(0,0,512,96); g.fillStyle='#fff'; g.font='700 52px "Chakra Petch",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(METRO[metroAt].name,256,50); metroSignT.needsUpdate=true; drawRouteMap(); if(mtrain&&mtrain.board) mtrain.board.k=-1; if(!metroPostersDone){ metroPostersDone=true; drawPosters(); } }
function enterMetro(i){ metroAt=i; const st=METRO[i]; fade(()=>{ outdoorReturn={x:st.x,z:st.z+st.fz*0.8,h:Math.atan2(0,st.fz)}; const I=INTERIORS.metro; indoor=I; av.x=I.cx+R1(-6,6); av.z=I.cz+I.D/2-3; av.h=Math.PI; av.y=I.fy||0; setFocus(); snapAvatarCam(); $('mini').style.visibility='hidden'; $('place').textContent='Metro, '+st.name; drawMetroSign(); MT.ph='away'; MT.t=6; },'Lumen Metro, '+st.name); }
function metroRide(dest){ fade(()=>{ const C2=INTERIORS.metrocar; indoor=C2; av.x=C2.cx; av.z=C2.cz-1.2; av.h=0; av.y=0; RIDE={kind:'metro',dest,t:0}; snapAvatarCam(); transitHUD('Next: '+METRO[dest].name,'Riding the Lumen Metro'); }); }
function updateMetro(dt){ if(!mtrain) return; const I=INTERIORS.metro, g=mtrain.g;
  if(indoor===I){ drawMetroBoard(); const go=MT.ph==='in'||MT.ph==='out'; for(const L of mtrain.sig) L.material.color.set(go?'#34c759':'#ff3b30'); }
  MT.t-=dt; if(MT.ph==='away'&&MT.t<=0){ MT.ph='in'; g.position.x=I.cx-80; sfx.tone(90,1.5,'sawtooth',indoor===I?0.05:0,0.7); }
  if(MT.ph==='in'){ g.position.x=lerp(g.position.x,I.cx,Math.min(1,dt*1.1)); if(Math.abs(g.position.x-I.cx)<0.05){ MT.ph='stop'; MT.t=10; } }
  if(MT.ph==='stop'){ g.children.forEach(c=>(c.userData.doors||[]).forEach(d=>d.material.color.set('#2a2d31'))); if(MT.t<=0){ MT.ph='out'; g.children.forEach(c=>(c.userData.doors||[]).forEach(d=>d.material.color.set('#8d9298'))); } }
  if(MT.ph==='out'){ g.position.x+=dt*(4+Math.abs(g.position.x-I.cx)*0.8); if(g.position.x>I.cx+90){ MT.ph='away'; MT.t=12; } }
  if(RIDE&&RIDE.kind==='metro'){ RIDE.t+=dt; for(const m of mtrain.strips){ m.position.x-=dt*34; if(m.position.x<mtrain.C2.cx-6) m.position.x+=12; } av.p.anim(0,dt);
    if(RIDE.t>7){ const d=RIDE.dest; RIDE=null; hideHUD(); metroAt=d; fade(()=>{ const I2=INTERIORS.metro; indoor=I2; av.x=I2.cx+R1(-4,4); av.z=I2.cz-I2.D/2+7; av.h=Math.PI; av.y=I2.fy||0; const st=METRO[d]; outdoorReturn={x:st.x,z:st.z+st.fz*0.8,h:Math.atan2(0,st.fz)}; $('place').textContent='Metro, '+st.name; drawMetroSign(); g.position.x=I2.cx; MT.ph='stop'; MT.t=5; snapAvatarCam(); },'Arrived at '+METRO[d].name); } }
}
// ---------- boarding & riding ----------
function board(kind,bus,st){ if(!spend(2)) return; closeDialog(); if(carry){ carry.awake=true; carry=null; }
  RIDE={kind,bus,st,req:false}; av.p.g.visible=false; for(const k in keys) keys[k]=false; showToast(kind==='bus'?'Bus line 1. Tap the button to request your stop':'Monorail. Tap the button to get off at the next station',2600); }
function rideNext(){ if(!RIDE) return null; if(RIDE.kind==='bus'){ const b=RIDE.bus; return BUS_STOPS.reduce((m,q)=>{ const d=fwdDist(b.s,q.s); return q!==b.lastStop&&d<m.d?{q,d}:m; },{q:null,d:1e9}).q; }
  if(RIDE.kind==='mono'){ const sNow=((trainS%RAIL.len)+RAIL.len)%RAIL.len; return MONO_ST.filter(s=>s!==MONO_TARGETS.cur||monoDwell<=0).reduce((m,s)=>{ const d=((s.tgt-sNow)%RAIL.len+RAIL.len)%RAIL.len; return d>0.3&&d<m.d?{s,d}:m; },{s:null,d:1e9}).s; } return null; }
function alight(){ const R2=RIDE; RIDE=null; hideHUD(); av.p.g.visible=true;
  if(R2.kind==='bus'){ const st=R2.bus.lastStop; av.x=st.wx; av.z=st.wz; av.y=footY(st.wx,st.wz); av.h=st.fh; showToast('Arrived: '+st.name,1800); }
  else { const st=MONO_TARGETS.cur; av.onPlat=st; av.x=st.cx; av.z=st.cz; av.y=st.Y; av.h=Math.atan2(st.nx,st.nz); showToast('Arrived: '+st.name,1800); }
  snapAvatarCam(); }
function updateRide(dt){ if(!RIDE||RIDE.kind==='metro') return;
  if(RIDE.kind==='bus'){ const b=RIDE.bus, nx=rideNext(); transitHUD(RIDE.req?'Stop requested':'Bus line 1','Next stop: '+(nx?nx.name:'…'));
    av.x=b.vis.x; av.z=b.vis.z; if(b.dwell>0&&RIDE.req&&b.lastStop&&RIDE.leftAt!==b.lastStop) alight(); else if(b.dwell<=0) RIDE.leftAt=null; }
  else { const nx=rideNext(), mid=_rp; railPoint(trainS-10.6,mid); av.x=mid[0]; av.z=mid[1]; transitHUD(RIDE.req?'Getting off next':'Monorail','Next: '+(nx?nx.name:'…'));
    if(monoDwell>0&&RIDE.req&&MONO_TARGETS.cur!==RIDE.st){ alight(); } }
}
function rideCam(dt){ let x,yy,z,h; if(RIDE.kind==='bus'){ const b=RIDE.bus; x=b.vis.x; z=b.vis.z; yy=0; h=b.vh; } else { railPoint(trainS-10.6,_rp); railPoint(trainS-9.6,_rp2); x=_rp[0]; z=_rp[1]; yy=RAIL.Y+1.2; h=Math.atan2(_rp2[0]-_rp[0],_rp2[1]-_rp[1]); }
  _v2.set(x-Math.sin(h)*14,yy+6,z-Math.cos(h)*14); armClip(x,yy+3,z,_v2); camPos.lerp(_v2,1-Math.exp(-4*dt)); camera.position.copy(camPos); camera.lookAt(x+Math.sin(h)*6,yy+2,z+Math.cos(h)*6); sky.position.copy(camera.position); return true; }
const RIDE_INTER={label:()=>RIDE&&RIDE.req?'Stay on':(RIDE&&RIDE.kind==='bus'?'Request stop':'Get off at next station'),act:()=>{ if(RIDE) RIDE.req=!RIDE.req; sfx.tone(880,0.12,'square',0.05); }};
function updateTransit(dt){ updateBuses(dt); updateMetro(dt); updateRide(dt); }
// ---------- render zones: draw the city or the interiors, never both ----------
// Interiors are built ~2.3 km north of the city, inside the camera's 2.6 km view, so without this the GPU drew every
// shop, the club and the metro whenever you looked north, and the whole city behind the walls whenever you were inside.
// Layer 1 = static city (merged chunks, instanced trees/palms), layer 2 = everything built in the interior zone.
const ZONE_Z=-1500; let zoneState=-1;
function buildZones(){ const bb=new T.Box3(), skip=new Set([av.p.g]);
  for(const o of scene.children){ if(skip.has(o)||o.isLight||o===sky) continue; bb.setFromObject(o); if(bb.isEmpty()) continue;
    if(bb.max.z<ZONE_Z) o.traverse(c=>c.layers.set(2));
    else if(bb.min.z>ZONE_Z&&((o.isMesh&&!o.matrixAutoUpdate)||o.isInstancedMesh)) o.layers.set(1); }
  sun.shadow.camera.layers.enableAll(); }
function zoneLayers(){ const inside=indoor?1:0; if(inside===zoneState) return; zoneState=inside;
  camera.layers.set(0); camera.layers.enable(inside?2:1); }
{ const _rf=renderFrame; renderFrame=function(){ zoneLayers(); _rf(); }; }
