// ================= VICE LAYER: neon, palms, radio, police, phone, club, bloom =================
let envLit=0, photo=false;
const NEONC=['#ff4fd8','#38e8ff','#ffd34d','#ff6b3d','#a66bff','#4dffb8'];
function neonRect(x,yy,z,w,d,c,t=0.18){ put('neon','box',c,x,yy,z-d/2,w+t,0.18,t); put('neon','box',c,x,yy,z+d/2,w+t,0.18,t); put('neon','box',c,x-w/2,yy,z,t,0.18,d); put('neon','box',c,x+w/2,yy,z,t,0.18,d); }
function decoFacade(){ const a=mkC(256,256),e=mkC(256,256),g=a.getContext('2d'),ge=e.getContext('2d');
  g.fillStyle='#fbf8f2'; g.fillRect(0,0,256,256); ge.fillStyle='#000'; ge.fillRect(0,0,256,256); noise(g,256,256,500,0.04);
  for(let f=0;f<2;f++){ const y0=f*128; g.fillStyle='rgba(0,0,0,0.12)'; g.fillRect(0,y0+22,256,6); g.fillStyle='#ffffff'; g.fillRect(0,y0+14,256,9);
    for(const x of [24,96,168]){ g.fillStyle='#2f5f7a'; g.fillRect(x,y0+42,64,62); g.fillStyle='rgba(255,255,255,0.55)'; g.fillRect(x+30,y0+42,4,62); g.fillRect(x,y0+70,64,3);
      if(rng()<0.5){ ge.fillStyle=pick(['#ffd892','#ff9be8','#9fefff']); ge.fillRect(x,y0+42,64,62); } } }
  return [tex(a),tex(e)]; }
{ const [a,e]=decoFacade(); M.deco=emiMat(a,e,true,1.0); }
const DECO=['#ffd1dc','#b8f2e6','#ffe5b4','#d7c4ff','#bde0fe','#fff1a8','#ffc8a2'];
const DECO_NAMES=['The Flamingo','Hotel Coral','Starfish Inn','The Pelican','Palm Royale','Neon Tides','Hotel Marina','Sea Breeze'];
DECO_NAMES.forEach((n,i)=>signMat(n,'#160b2e',NEONC[i%NEONC.length])); signMat('Club Neon','#120a24','#ff4fd8');
function buildDeco(cx,cz){
  const spots=rng()<0.5?[[0,R1(22,27)]]:[[-9,15],[9,15]];
  for(const [ox,w] of spots){
    const x=cx+ox, d=R1(13,16), h=R1(14,30), z=cz+1.5, c=pick(DECO);
    fbox('deco',x,SW,z,w,h,d,8,8,c,0,0);
    box('lam',c,x,SW+h,z,w*0.6,3,d*0.6); box('lam','#f7f3ea',x,SW+h+3,z,w*0.6+0.3,0.4,d*0.6+0.3); box('lam','#f7f3ea',x,SW+h,z,w+0.3,0.35,d+0.3);
    for(const yy of [SW+3.7,SW+h-1.5]) box('lam',pick(['#2ec4b6','#ff6fa8','#7b6cff','#ffb84d']),x,yy,z,w+0.25,0.5,d+0.25);
    for(const s of [-1,1]) put('lam','cyl24',c,x+s*w/2,SW+h/2,z+d/2,2.2,h,2.2);
    const fin=h*0.55; put('lam','box','#f7f3ea',x+w*0.28,SW+4+fin/2,z+d/2+0.9,0.4,fin,1.8);
    const nc=pick(NEONC); put('neon','box',nc,x+w*0.28,SW+4+fin/2,z+d/2+1.82,0.5,fin,0.08);
    put('s_'+pick(DECO_NAMES),'plane',null,x,SW+4.6,z+d/2+0.2,Math.min(w*0.7,9),1.6,1,0);
    box('lam','#f7f3ea',x,SW+3.3,z+d/2+1.3,w*0.75,0.3,2.6);
    neonRect(x,SW+h+0.45,z,w+0.4,d+0.4,pick(NEONC)); neonRect(x,SW+h+3.5,z,w*0.6+0.5,d*0.6+0.5,pick(NEONC));
  }
  edgeTrees(cx,cz,0.6,(x,z)=>palm(x,z,R1(0.85,1.1),SW));
}
// ---------- instanced palms ----------
const PALMS=[];
function palmGeo(seed){ const r=mulberry32(seed), R=(a,b)=>a+r()*(b-a), items=[]; let n=0;
  const add=(g,cc,x,yy,z,sx,sy,sz,ry=0,rx=0)=>{ _e.set(rx,ry,0,'YXZ'); _q.setFromEuler(_e); _vm.compose(_p.set(x,yy,z),_q,_s.set(sx,sy,sz)); items.push({src:G[g],m:_vm.clone(),c:col(cc)}); n+=G[g].attributes.position.count; };
  const lean=R(0.03,0.07); let top=0;
  for(let k=0;k<7;k++){ add('cyl6',k%2?'#8a6a48':'#7a5c3e',k*k*lean,(k+0.5)*1.25,0,0.5-k*0.035,1.28,0.5-k*0.035); top=(k+1)*1.25; }
  const tx=49*lean;
  for(let k=0;k<9;k++){ const ry=k/9*TAU+R(-.2,.2), rx=R(0.3,0.75), len=R(4.2,5.3), [ox,oz]=rot(ry,0,Math.cos(rx)*len/2); add('box',['#3f8a3a','#4f9a43','#5aa04a','#2f7a35'][k%4],tx+ox,top-Math.sin(rx)*len/2,oz,1.0,0.08,len,ry,rx); }
  for(let k=0;k<3;k++) add('ico0','#6b4a2a',tx+R(-.4,.4),top-0.4,R(-.4,.4),0.5,0.5,0.5);
  return mergeItems(items,n); }
function buildPalms(){ const mat=new T.MeshLambertMaterial({vertexColors:true}), d=new T.Object3D();
  for(let v=0;v<3;v++){ const list=PALMS.filter(p=>p.v===v); if(!list.length) continue; const im=new T.InstancedMesh(palmGeo(77+v*13),mat,list.length);
    list.forEach((p,i)=>{ d.position.set(p.x,p.y,p.z); d.rotation.set(0,p.ry,0); d.scale.setScalar(p.s); d.updateMatrix(); im.setMatrixAt(i,d.matrix); });
    im.castShadow=true; im.receiveShadow=true; im.frustumCulled=false; scene.add(im); } }

// ---------- radio ----------
const radio={st:1,names:['Radio off','Flash 85','Lumen Chill'],g:null,nextT:0,step:0,timer:null,cur:0,buf:null};
const SONGS=[null,
  {bpm:106,chords:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],kick:[0,4,8,12],snare:[4,12],hat:2,bassPat:[0,2,4,6,8,10,12,14],arp:1,pad:'sawtooth',lead:'square',cut:1500},
  {bpm:84,chords:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],kick:[0,10],snare:[4,12],hat:4,bassPat:[0,6,8],arp:3,pad:'triangle',lead:'sine',cut:1100}];
const mid=m=>440*Math.pow(2,(m-69)/12);
function rv(type,f,t,dur,vol,cut,att=0.006){ const C=sfx.ctx,o=C.createOscillator(),g=C.createGain(); o.type=type; o.frequency.value=f; let nd=o;
  if(cut){ const fl=C.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=cut; o.connect(fl); nd=fl; } nd.connect(g); g.connect(radio.g);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.start(t); o.stop(t+dur+0.05); }
function rnoise(t,dur,vol,hp){ const C=sfx.ctx,s=C.createBufferSource(); s.buffer=radio.buf; const f=C.createBiquadFilter(); f.type='highpass'; f.frequency.value=hp; const g=C.createGain(); s.connect(f); f.connect(g); g.connect(radio.g);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.start(t,Math.random()*0.5); s.stop(t+dur+0.05); }
function rkick(t){ const C=sfx.ctx,o=C.createOscillator(),g=C.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(42,t+0.16); g.gain.setValueAtTime(0.9,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.3); o.connect(g); g.connect(radio.g); o.start(t); o.stop(t+0.32); }
function radioStep(S,step,t){
  const s16=step%16, bar=Math.floor(step/16)%4, ch=S.chords[bar], sp=60/S.bpm/4;
  if(S.kick.includes(s16)) rkick(t);
  if(S.snare.includes(s16)){ rnoise(t,S.bpm>100?0.35:0.2,0.3,1400); rv('triangle',190,t,0.12,0.15); }
  if(s16%S.hat===S.hat-1||S.hat===2&&s16%2===1) rnoise(t,0.05,0.07,7000);
  if(S.bassPat.includes(s16)) rv(S.bpm>100?'sawtooth':'triangle',mid(ch[0]-24+(S.bpm>100&&s16%4===2?12:0)),t,sp*1.8,0.22,600);
  if(s16===0) for(const nn of ch) for(const det of [-0.004,0.004]) rv(S.pad,mid(nn)*(1+det),t,sp*16,0.035,S.cut,0.35);
  if(s16%S.arp===0){ const nn=ch[(s16/S.arp)%ch.length]+12+(s16>=8&&S.bpm>100?12:0); rv(S.lead,mid(nn),t,sp*1.4,S.bpm>100?0.03:0.05,2600); }
}
function radioSched(){ if(!sfx.ctx||!radio.g) return; const C=sfx.ctx, want=indoor&&indoor.id==='club'?1:(!onFoot&&!indoor?radio.st:0);
  if(want!==radio.cur){ radio.cur=want; radio.nextT=C.currentTime+0.08; radio.step=0; }
  radio.g.gain.setTargetAtTime(sfx.muted||!want?0:(indoor?0.5:0.32),C.currentTime,0.2);
  const S=SONGS[want]; if(!S) return;
  while(radio.nextT<C.currentTime+0.15){ radioStep(S,radio.step,radio.nextT); radio.nextT+=60/S.bpm/4; radio.step=(radio.step+1)%64; }
}
function radioInit(){ if(radio.g||!sfx.ctx) return; const C=sfx.ctx; radio.g=C.createGain(); radio.g.gain.value=0; radio.g.connect(sfx.master);
  radio.buf=C.createBuffer(1,C.sampleRate,C.sampleRate); const d=radio.buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  radio.timer=setInterval(radioSched,25); }
function radioAnnounce(){ if(!onFoot) showToast('Radio: '+radio.names[radio.st],1600); }
function cycleRadio(){ radio.st=(radio.st+1)%3; showToast('Radio: '+radio.names[radio.st],1400); if(panel.classList.contains('open')) renderPanel(); }
const _enterCarOrig=enterCar; enterCar=function(){ _enterCarOrig(); radioAnnounce(); };

// ---------- police ----------
let wanted=0, heatCool=0, lostT=0, bustT=0, redCool=0, siren=null; const COPS=[];
function makeCop(){ const g=new T.Group(); const b=new T.Mesh(vparts(VEH.coupe,'#f4f4f4',true,true),M.phong); b.castShadow=true; g.add(b);
  const band=new T.Mesh(new T.BoxGeometry((VEH.coupe.bodyW||2)+0.03,0.32,2.4),new T.MeshLambertMaterial({color:'#15181d'})); band.position.set(0,VEH.coupe.model?0.62:0.78,0); g.add(band);
  const red=new T.Mesh(new T.BoxGeometry(0.62,0.2,0.4),new T.MeshBasicMaterial({color:'#ff2040'})), blue=new T.Mesh(new T.BoxGeometry(0.62,0.2,0.4),new T.MeshBasicMaterial({color:'#2a6bff'}));
  const by=(VEH.coupe.h||1.78)+0.1; red.position.set(-0.36,by,-0.3); blue.position.set(0.36,by,-0.3); g.add(red,blue); g.visible=false; scene.add(g);
  return {g,red,blue,x:0,z:0,h:0,v:0,active:false}; }
function spawnCop(c){ for(let k=0;k<40;k++){ const v=rng()<0.5, ln=pick(LINES), t=(v?FZ:FX)+R1(-170,170), x=v?ln+3.1:clamp(t,-L+5,L-5), z=v?clamp(t,-L+5,L-5):ln-3.1, d=Math.hypot(x-FX,z-FZ);
    if(d>100&&d<210){ c.x=x; c.z=z; c.h=Math.atan2(FX-x,FZ-z); c.v=8; c.active=true; c.g.visible=true; return; } } c.active=false; }
function setWanted(w){ wanted=w; $('stars').textContent=w?'★'.repeat(w)+'☆'.repeat(5-w):''; if(!w) COPS.forEach(c=>{ c.active=false; c.g.visible=false; }); }
function addHeat(n,why){ if(indoor||simTime<heatCool) return; heatCool=simTime+3; const w=Math.min(5,wanted+n); if(w>wanted){ setWanted(w); showToast(why+'. Wanted level '+w,2200); } lostT=0; }
function busted(){ const fine=Math.max(100,Math.round(state.cash*0.1/10)*10);
  fade(()=>{ state.cash=Math.max(0,state.cash-fine); updateCash(); setWanted(0); bustT=0; if(mission){ mission=null; clearWaypoint(); $('race').style.display='none'; } saveSoon(); },'Busted. You paid a '+money(fine)+' fine'); }
function updatePolice(dt){
  if(!onFoot&&!indoor&&speedAbs>12&&simTime>redCool){ let lx=null,lz=null; for(const c of LINES){ if(Math.abs(pos.x-c)<ROAD/2-1) lx=c; if(Math.abs(pos.z-c)<ROAD/2-1) lz=c; }
    if(lx!==null&&lz!==null){ const axis=Math.abs(Math.sin(heading))>Math.abs(Math.cos(heading))?'x':'z'; if(lightState(axis)==='r'){ redCool=simTime+5; if(rng()<0.45) addHeat(1,'You ran a red light'); } } }
  let nearest=1e9;
  if(wanted&&!indoor){
    while(COPS.length<Math.min(3,wanted)) COPS.push(makeCop());
    COPS.forEach((c,i)=>{ if(i>=Math.min(3,wanted)){ c.active=false; c.g.visible=false; return; } if(!c.active) spawnCop(c); if(!c.active) return;
      const dx=FX-c.x, dz=FZ-c.z, dist=Math.hypot(dx,dz); if(dist>330){ spawnCop(c); return; }
      const want=Math.atan2(dx,dz), dh=((want-c.h+Math.PI)%TAU+TAU)%TAU-Math.PI; c.h+=clamp(dh,-1.9*dt,1.9*dt);
      const vmax=dist<12?Math.max(3,dist*1.4):29+wanted*3; c.v=lerp(c.v,Math.abs(dh)>1.2?vmax*0.4:vmax,Math.min(1,dt*0.9));
      c.x+=Math.sin(c.h)*c.v*dt; c.z+=Math.cos(c.h)*c.v*dt;
      for(const off of [1.2,-1.2]){ const list=near(c.x+Math.sin(c.h)*off,c.z+Math.cos(c.h)*off,1.8); for(let k=0;k<list.length;k++){ const hh=pushOut(c.x+Math.sin(c.h)*off,c.z+Math.cos(c.h)*off,1.15,list[k]); if(hh){ c.x+=hh.x; c.z+=hh.z; c.v*=0.96; } } }
      c.x=clamp(c.x,-L+1.5,L-1.5); c.z=clamp(c.z,-L+1.5,SHORE-1.5);
      if(!onFoot){ const ex=pos.x-c.x, ez=pos.z-c.z, d2=Math.hypot(ex,ez); if(d2<3.3&&d2>1e-3){ pos.x+=ex/d2*(3.3-d2)*0.6; pos.z+=ez/d2*(3.3-d2)*0.6; c.x-=ex/d2*(3.3-d2)*0.4; c.z-=ez/d2*(3.3-d2)*0.4; vel.multiplyScalar(0.9); c.v*=0.6; } }
      c.g.position.set(c.x,0,c.z); c.g.rotation.y=c.h; const on=((simTime*7)|0)%2===0; c.red.visible=on; c.blue.visible=!on;
      nearest=Math.min(nearest,dist); });
    if(nearest>95){ lostT+=dt; if(lostT>4+wanted*4){ setWanted(0); showToast('You lost the cops',1800); } } else lostT=0;
    if(nearest<7&&(onFoot||speedAbs<2.5)){ bustT+=dt; if(bustT>2.5&&!fading) busted(); } else bustT=Math.max(0,bustT-dt);
  }
  if(sfx.ctx&&!siren){ const C=sfx.ctx,o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain(); o.type='square'; f.type='lowpass'; f.frequency.value=1800; g.gain.value=0; o.connect(f); f.connect(g); g.connect(sfx.master); o.start(); siren={o,g}; }
  if(siren){ const t=sfx.ctx.currentTime; siren.o.frequency.setTargetAtTime(760+260*Math.sin(simTime*5),t,0.02); siren.g.gain.setTargetAtTime(wanted&&!indoor&&!sfx.muted?clamp(1-nearest/160,0,1)*0.05:0,t,0.1); }
}

// ---------- phone & photo mode ----------
const PLACES=()=>[...Object.keys(SHOP_DOORS).map(k=>[SHOP_INFO[k].name,SHOP_DOORS[k].x,SHOP_DOORS[k].z]),['Dot (courier jobs)',NPCS[0]?NPCS.find(n=>n.name==='Dot').x:0,5],['Rex (cargo runs)',HARBOR_X+52,L+22],['Sal (stunts)',4*P-17,2*P+8],['The Pier',PIER_X,PLAT_Z0+10],['Sunset Beach',-150,L+20]];
function clockStr(){ const hh=Math.floor(tod*24), mm=Math.floor((tod*24-hh)*60); return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm; }
function phone(){ openDialog('Phone',`${clockStr()}. ${money(state.cash)} in the bank`+(state.club?`, ${money(Math.floor(state.clubBank))} waiting at Club Neon.`:'.')+(wanted?` Wanted level ${wanted}.`:''),[
  {label:'Big map',act:()=>{ closeDialog(); openMap(); }},{label:'Secrets',act:secretsApp},
  {label:'Places',act:()=>openDialog('Map','Where to? I’ll mark it for you.',[...PLACES().map(([n,x,z])=>({label:n,act:()=>{ setWaypoint(x,z,n); closeDialog(); }})),{label:'Back',act:phone}])},
  {label:'Call Dot',act:talkDot},{label:'Call Rex',act:talkRex},
  {label:'Radio',act:()=>openDialog('Radio','Pick a station. Q switches stations while driving.',[...radio.names.map((n,i)=>({label:n+(radio.st===i?' (playing)':''),act:()=>{ radio.st=i; closeDialog(); radioAnnounce(); }})),{label:'Back',act:phone}])},
  {label:'Camera',act:()=>{ closeDialog(); photo=true; document.body.classList.add('photo'); showToast('Photo mode. Tap or press any key to exit.',2200); }},
  {label:'Call my car',act:()=>{ closeDialog(); callCar(); }},
  {label:'Close',act:closeDialog}]); }
let photoA=0;
function photoCam(dt){ photoA+=dt*0.18; const r=onFoot?6:13; _v2.set(FX+Math.sin(photoA)*r,FY+(onFoot?2.2:4),FZ+Math.cos(photoA)*r);
  if(indoor){ const I=indoor; _v2.x=clamp(_v2.x,I.cx-I.W/2+0.6,I.cx+I.W/2-0.6); _v2.z=clamp(_v2.z,I.cz-I.D/2+0.6,I.cz+I.D/2-0.6); }
  camPos.lerp(_v2,1-Math.exp(-3*dt)); camLook.lerp(_v3.set(FX,FY+1.2,FZ),1-Math.exp(-6*dt)); camera.position.copy(camPos); camera.lookAt(camLook); sky.position.copy(camera.position); }
function endPhoto(){ if(!photo) return false; photo=false; document.body.classList.remove('photo'); return true; }
addEventListener('pointerdown',e=>{ if(photo&&!e.target.closest('.dlg')) { endPhoto(); e.stopPropagation(); } },true);
$('phoneBtn').addEventListener('click',()=>{ sfx.init(); dialogOpen?closeDialog():phone(); });

// ---------- Club Neon ----------
SHOP_INFO.club={name:'Club Neon',col:'#ff4fd8',ic:'N'};
const SEARCH=[];
SHOP_BUILD.club=(cx,cz)=>{ const D=SHOP_DOORS.club=shopFront(cx,cz,0,1,26,14,9,'deco','#4a2c7a','s_Club Neon','#ff4fd8','#ff9be8');
  neonRect(D.bx,SW+9.45,D.bz,26.5,14.5,'#ff4fd8'); neonRect(D.bx,SW+5.4,D.bz,26.3,14.3,'#38e8ff');
  for(const s of [-1,1]) put('neon','box','#ff4fd8',cx+s*13.15,SW+4.6,D.bz+7.15,0.2,9,0.2);
  for(const x of [-15,-7,7,15]) palm(cx+x,cz-12,R1(0.9,1.1),SW);
  const bm=new T.MeshBasicMaterial({color:'#e9dcff',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
  for(const s of [-1,1]){ const piv=new T.Group(); piv.position.set(cx+s*10,SW+9.7,D.bz); const tilt=new T.Group(); tilt.rotation.x=0.38; const cone=new T.Mesh(new T.ConeGeometry(4,140,16,1,true),bm); cone.position.y=70; cone.rotation.x=Math.PI; tilt.add(cone); piv.add(tilt); scene.add(piv); SEARCH.push({piv,m:bm,ph:s}); }
};
let CLUB=null;
function buildClubInterior(){
  const I=room('club','Club Neon',5,22,18,'#140d24','#1f1238'), {cx,cz,D,W}=I, bz=cz-D/2;
  put('neon','box','#ff4fd8',cx,4.2,bz+0.25,W-1,0.15,0.06); put('neon','box','#38e8ff',cx-W/2+0.25,4.2,cz,0.06,0.15,D-1); put('neon','box','#a66bff',cx+W/2-0.25,4.2,cz,0.06,0.15,D-1); put('neon','box','#ffd34d',cx,1.0,bz+0.25,W-1,0.08,0.06);
  box('lam','#0d0a18',cx,0,bz+1.7,5.2,1.2,1.4); put('neon','box','#38e8ff',cx,0.9,bz+2.42,4.8,0.12,0.04); wb(cx,bz+1.7,5.2,1.4);
  for(const s of [-1,1]) box('lam','#0b0b12',cx+s*4,0,bz+1.2,1.4,3,1.2);
  box('lam','#2a1a44',cx+W/2-2.2,0,cz+2,1.2,1.1,7); put('neon','box','#ff4fd8',cx+W/2-2.8,1.12,cz+2,0.06,0.06,7); wb(cx+W/2-2.2,cz+2,1.2,7);
  const tiles=new T.InstancedMesh(new T.BoxGeometry(1.85,0.05,1.85),new T.MeshBasicMaterial({color:'#8c8c8c'}),36), d=new T.Object3D();
  for(let i=0;i<36;i++){ d.position.set(cx-5+(i%6)*2,0.03,cz-3+Math.floor(i/6)*2); d.updateMatrix(); tiles.setMatrixAt(i,d.matrix); tiles.setColorAt(i,col(NEONC[i%6])); } tiles.frustumCulled=false; scene.add(tiles);
  npc({name:'DJ Vibe',model:'m_punk',where:'club',x:cx,z:bz+0.9,h:0,shirt:'#ff4fd8',pants:'#212121',skin:'#8d5524',hair:'#111',hat:'cap',hatColor:'#38e8ff'});
  npc({name:'Bartender',model:'w_formal',where:'club',x:cx+W/2-1.2,z:cz+2,h:-HP,shirt:'#ecf0f1',pants:'#212121',skin:'#f1c27d',hair:'#2b1b12'});
  addInter({where:'club',x:cx+W/2-3.5,z:cz+2,r:2,label:()=>'Bar',act:clubBar});
  addInter({where:'club',x:cx,z:cz+1,r:2.3,label:()=>'Dance',act:()=>{ av.dance=6; showToast('Dancing',1200); }});
  const dancers=[]; for(let k=0;k<8;k++){ const n=npc({model:pick(PED_POOL),name:'',where:'club',x:cx-5+R1(0,10),z:cz-3+R1(0,9),h:R1(0,TAU),shirt:pick(['#ff4fd8','#38e8ff','#ffd34d','#a66bff','#ecf0f1','#ff6b3d']),pants:pick(['#212121','#3b3b98','#ecf0f1']),skin:pick(['#f1c27d','#c68642','#8d5524','#ffdbac']),hair:pick(['#111','#d8b26e','#7a4a2a']),stat:true}); n.ph=R1(0,TAU); dancers.push(n); }
  CLUB={I,tiles,dancers,beat:0};
}
function clubBar(){ const o=[{label:'Neon Fizz',price:6,act:()=>{ if(spend(6)){ av.buff=120; av.st=1; showToast('Neon Fizz: full of energy',1600); } }}];
  if(state.club){ const b=Math.floor(state.clubBank); o.push({label:'Collect club earnings',act:()=>{ if(b<1){ showToast('Nothing to collect yet',1400); return; } state.clubBank-=b; addCash(b,'Club Neon'); clubBar(); }}); }
  else o.push({label:'Buy Club Neon',price:5000,act:()=>{ if(spend(5000)){ state.club=true; state.clubBank=0; saveGame(); showToast('You own Club Neon. It earns money while you play.',3000); clubBar(); } }});
  o.push({label:'Leave the bar',act:closeDialog});
  openDialog('Bartender',state.club?`Welcome back, boss. ${money(Math.floor(state.clubBank))} is waiting for you.`:'What are you drinking? The owner’s selling up, by the way. $5,000 and this place is yours. It pays for itself.',o); }
function updateClub(dt){
  if(state.club) state.clubBank=Math.min(3000,state.clubBank+dt*1.5);
  for(const s of SEARCH){ s.piv.rotation.y=Math.sin(simTime*0.5+s.ph)*0.9; s.m.opacity=envLit*0.12; }
  if(av.dance>0){ av.dance-=dt; const t=simTime*7.5; if(av.p.ges<=0.05) av.p.gesture(Math.floor(simTime/2.2)%2?'Wave':'Interact',2.2); av.p.g.position.y=av.y+Math.abs(Math.sin(t))*0.12; av.p.g.rotation.y=av.h+Math.sin(t*0.25)*0.6; }
  if(!CLUB||!indoor||indoor.id!=='club') return;
  const beat=Math.floor(simTime*106/60);
  if(beat!==CLUB.beat){ CLUB.beat=beat; for(let i=0;i<36;i++) CLUB.tiles.setColorAt(i,col(NEONC[(i+beat*(1+(i%3)))%6])); CLUB.tiles.instanceColor.needsUpdate=true; }
  for(const n of CLUB.dancers){ const t=simTime*7+n.ph; if(n.p.ges<=0.05) n.p.gesture(Math.random()<0.5?'Wave':'Interact',R1(1.6,3)); n.p.anim(0,dt); n.p.g.position.y=Math.abs(Math.sin(t))*0.12; n.p.g.rotation.y+=dt*0.4; }
}

// ---------- bloom ----------
let composer=null, bloom=null;
function initBloom(){ if(LITE) return; if(!T.EffectComposer){ const U='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/'; const list=['shaders/CopyShader.js','shaders/LuminosityHighPassShader.js','postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/ShaderPass.js','postprocessing/UnrealBloomPass.js']; let i=0; const nx=()=>{ if(i>=list.length){ initBloom(); return; } const s=document.createElement('script'); s.src=U+list[i++]; s.onload=nx; s.onerror=()=>{}; document.head.appendChild(s); }; nx(); return; }
  if(!T.EffectComposer||!T.RenderPass||!T.UnrealBloomPass) return; if(quality!=='high') return;   // made when High is on (renderFrame), so Low and Medium don't hold its screen-sized buffers
  try{ composer=new T.EffectComposer(renderer); composer.addPass(new T.RenderPass(scene,camera)); bloom=new T.UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),0.6,0.55,0.8); composer.addPass(bloom); sizeBloom(); }catch(e){ console.warn(e); composer=null; initBloom.failed=true; } }
function sizeBloom(){ if(composer){ composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth,innerHeight); } }
addEventListener('resize',sizeBloom);
function dropBloom(){ if(!composer) return; try{ composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); if(bloom&&bloom.dispose) bloom.dispose(); }catch(e){} composer=null; bloom=null; }
function renderFrame(){ if(!LITE){ if(quality==='high'&&!composer&&T.UnrealBloomPass&&!initBloom.failed) initBloom(); else if(quality!=='high'&&composer) dropBloom(); }
  if(composer&&quality==='high'){ bloom.strength=indoor?0.25:lerp(0.22,0.95,envLit); bloom.threshold=indoor?0.88:lerp(0.9,0.5,envLit); bloom.radius=0.55; composer.render(); } else renderer.render(scene,camera); }
