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
  // platform room
  const I=room('metro','Lumen Metro',7,44,16,'#9aa0a6','#d6d0c4'), {cx,cz,W,D}=I, bz=cz-D/2;
  box('lam','#1d1f22',cx,-0.6,bz+3,W-0.8,0.5,5.6); for(const s of [-0.7,0.7]) box('lam','#c9ced6',cx,-0.1,bz+3+s,W-0.8,0.12,0.1);
  box('lam','#f2c230',cx,0.02,bz+5.95,W-0.8,0.02,0.3); wb(cx,bz+3,W,5.7);
  for(const s of [-1,1]) box('lam','#050505',cx+s*(W/2-0.25),0,bz+3,0.1,4,5);
  for(let k=-2;k<=2;k++) box('lam','#c9ced6',cx+k*8,0,cz+3,0.6,4.6,0.6);
  metroSignC=mkC(512,96); metroSignT=new T.CanvasTexture(metroSignC); const sm=new T.Mesh(new T.PlaneGeometry(8,1.5),new T.MeshBasicMaterial({map:metroSignT})); sm.position.set(cx,3.6,bz+0.23); scene.add(sm);
  const g=new T.Group(); for(let c=0;c<3;c++){ const car=new T.Group(); const b=new T.Mesh(new T.BoxGeometry(11.6,3.0,2.8),new T.MeshPhongMaterial({color:'#c9ced6',shininess:80})); b.position.y=1.4; car.add(b); const st=new T.Mesh(new T.BoxGeometry(11.62,0.35,2.82),new T.MeshLambertMaterial({color:'#0f9d58'})); st.position.y=0.6; car.add(st);
    const win=new T.Mesh(new T.BoxGeometry(10.6,0.9,2.84),new T.MeshBasicMaterial({color:'#fff3c8'})); win.position.y=2.0; car.add(win); for(const dx of [-3,3]){ const dr=new T.Mesh(new T.BoxGeometry(1.4,2.2,2.86),new T.MeshLambertMaterial({color:'#8d9298'})); dr.position.set(dx,1.3,0); car.add(dr); car.userData.doors=(car.userData.doors||[]).concat(dr); }
    car.position.x=c*12-12; g.add(car); }
  g.position.set(cx-80,-0.3,bz+3); scene.add(g); mtrain={g,I};
  addInter({where:'metro',x:cx,z:bz+7,r:9,label:()=>MT.ph==='stop'?'Board the train, $3':'Wait for the train',cond:()=>!RIDE,act:()=>{ if(MT.ph!=='stop'){ showToast('The next train is arriving soon',1600); return; } openDialog('Lumen Metro','Where to? Every ride is $3.',[...METRO.map((s,i)=>i===metroAt?null:{label:s.name,price:3,act:()=>{ if(spend(3)){ closeDialog(); metroRide(i); } }}).filter(Boolean),{label:'Stay here',act:closeDialog}]); }});
  // carriage interior for the ride
  const C2=room('metrocar','Metro carriage',8,12,4,'#8d9298','#e8eaee'); const ccx=C2.cx, ccz=C2.cz;
  for(const s of [-1,1]){ box('lam','#2e6da4',ccx,0,ccz+s*1.5,10,0.5,0.7); put('glow','box','#111',ccx,2.2,ccz+s*1.98,10,1,0.04); }
  for(const q of [-3,0,3]) box('lam','#c9ced6',ccx+q,0,ccz,0.08,3,0.08);
  const strips=[]; for(let k=0;k<12;k++){ const m=new T.Mesh(new T.BoxGeometry(0.6,0.15,0.1),new T.MeshBasicMaterial({color:'#ffe9b0'})); m.position.set(ccx-6+k,2.3,ccz+(k%2?2.4:-2.4)); scene.add(m); strips.push(m); } mtrain.strips=strips; mtrain.C2=C2;
}
function drawMetroSign(){ const g=metroSignC.getContext('2d'); g.fillStyle='#0f9d58'; g.fillRect(0,0,512,96); g.fillStyle='#fff'; g.font='700 52px "Chakra Petch",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(METRO[metroAt].name,256,50); metroSignT.needsUpdate=true; }
function enterMetro(i){ metroAt=i; const st=METRO[i]; fade(()=>{ outdoorReturn={x:st.x,z:st.z+st.fz*0.8,h:Math.atan2(0,st.fz)}; const I=INTERIORS.metro; indoor=I; av.x=I.cx+R1(-6,6); av.z=I.cz+I.D/2-3; av.h=Math.PI; av.y=0; setFocus(); snapAvatarCam(); $('mini').style.visibility='hidden'; $('place').textContent='Metro, '+st.name; drawMetroSign(); MT.ph='away'; MT.t=6; },'Lumen Metro, '+st.name); }
function metroRide(dest){ fade(()=>{ const C2=INTERIORS.metrocar; indoor=C2; av.x=C2.cx; av.z=C2.cz-1.2; av.h=0; av.y=0; RIDE={kind:'metro',dest,t:0}; snapAvatarCam(); transitHUD('Next: '+METRO[dest].name,'Riding the Lumen Metro'); }); }
function updateMetro(dt){ if(!mtrain) return; const I=INTERIORS.metro, g=mtrain.g;
  MT.t-=dt; if(MT.ph==='away'&&MT.t<=0){ MT.ph='in'; g.position.x=I.cx-80; sfx.tone(90,1.5,'sawtooth',indoor===I?0.05:0,0.7); }
  if(MT.ph==='in'){ g.position.x=lerp(g.position.x,I.cx,Math.min(1,dt*1.1)); if(Math.abs(g.position.x-I.cx)<0.05){ MT.ph='stop'; MT.t=10; } }
  if(MT.ph==='stop'){ g.children.forEach(c=>(c.userData.doors||[]).forEach(d=>d.material.color.set('#2a2d31'))); if(MT.t<=0){ MT.ph='out'; g.children.forEach(c=>(c.userData.doors||[]).forEach(d=>d.material.color.set('#8d9298'))); } }
  if(MT.ph==='out'){ g.position.x+=dt*(4+Math.abs(g.position.x-I.cx)*0.8); if(g.position.x>I.cx+90){ MT.ph='away'; MT.t=12; } }
  if(RIDE&&RIDE.kind==='metro'){ RIDE.t+=dt; for(const m of mtrain.strips){ m.position.x-=dt*34; if(m.position.x<mtrain.C2.cx-6) m.position.x+=12; } av.p.anim(0,dt);
    if(RIDE.t>7){ const d=RIDE.dest; RIDE=null; hideHUD(); metroAt=d; fade(()=>{ const I2=INTERIORS.metro; indoor=I2; av.x=I2.cx+R1(-4,4); av.z=I2.cz-I2.D/2+7; av.h=Math.PI; const st=METRO[d]; outdoorReturn={x:st.x,z:st.z+st.fz*0.8,h:Math.atan2(0,st.fz)}; $('place').textContent='Metro, '+st.name; drawMetroSign(); g.position.x=I2.cx; MT.ph='stop'; MT.t=5; snapAvatarCam(); },'Arrived at '+METRO[d].name); } }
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
