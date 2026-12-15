// ================= CONTROLS, CHARACTERS, STREET LIFE, TV & CONSOLE =================
const IN={jx:0,jy:0,carYaw:0,lastDrag:-9,zoom:1,drag:null};
let camYaw=0, camPitch=0.32;
keys.taunt=false;
// ---------- virtual joystick ----------
function makeStick(zone,base,knob,onMove){
  let id=null, ox=0, oy=0; const R=56;
  const set=(x,y)=>{ let dx=x-ox, dy=y-oy; const d=Math.hypot(dx,dy); if(d>R){ dx*=R/d; dy*=R/d; } knob.style.transform=`translate(${dx}px,${dy}px)`; onMove(dx/R,-dy/R); };
  zone.addEventListener('pointerdown',e=>{ e.preventDefault(); sfx.init(); radioInit(); id=e.pointerId; zone.setPointerCapture(e.pointerId); const r=zone.getBoundingClientRect(); ox=e.clientX; oy=e.clientY;
    base.style.left=(e.clientX-r.left)+'px'; base.style.top=(e.clientY-r.top)+'px'; base.classList.add('on'); set(e.clientX,e.clientY); });
  zone.addEventListener('pointermove',e=>{ if(e.pointerId===id) set(e.clientX,e.clientY); });
  const end=e=>{ if(e.pointerId!==id) return; id=null; knob.style.transform=''; base.classList.remove('on'); base.style.left=''; base.style.top=''; onMove(0,0); };
  zone.addEventListener('pointerup',end); zone.addEventListener('pointercancel',end);
}
makeStick($('stickZone'),$('stickBase'),$('knob'),(x,y)=>{ IN.jx=x; IN.jy=y; });
// ---------- camera drag (touch & mouse) ----------
canvas.addEventListener('pointerdown',e=>{ IN.drag={id:e.pointerId,x:e.clientX,y:e.clientY}; try{ canvas.setPointerCapture(e.pointerId); }catch(_){} });
canvas.addEventListener('pointermove',e=>{ const d=IN.drag; if(!d||d.id!==e.pointerId) return; const dx=e.clientX-d.x, dy=e.clientY-d.y; d.x=e.clientX; d.y=e.clientY; const k=coarse?0.008:0.006;
  if(onFoot) { camYaw-=dx*k; camPitch=clamp(camPitch+dy*k*0.6,0.04,1.15); } else IN.carYaw=clamp(IN.carYaw-dx*k,-Math.PI,Math.PI); IN.lastDrag=simTime; });
const endDrag=e=>{ if(IN.drag&&IN.drag.id===e.pointerId) IN.drag=null; };
canvas.addEventListener('pointerup',endDrag); canvas.addEventListener('pointercancel',endDrag);
canvas.addEventListener('wheel',e=>{ IN.zoom=clamp(IN.zoom*(1+e.deltaY*0.0012),0.6,1.9); e.preventDefault(); },{passive:false});

// ---------- speech bubbles ----------
const BUB=[];
function say(get,text,dur=2.8){ let b=BUB.find(q=>q.key===get.key); if(!b){ if(BUB.length>=7){ const o=BUB.shift(); o.el.remove(); } const el=document.createElement('div'); el.className='bub'; $('bubbles').appendChild(el); b={el,key:get.key}; BUB.push(b); }
  b.get=get.fn; b.el.textContent=text; b.t=dur; b.el.classList.toggle('me',get.key==='me'); }
const avSpeaker={key:'me',fn:()=>({x:av.x,y:av.y+2.35,z:av.z})};
const pedSpeaker=p=>({key:p,fn:()=>({x:p.x,y:SW+p.hop+2.35,z:p.z})});
function updateBubbles(dt){
  for(let i=BUB.length-1;i>=0;i--){ const b=BUB[i]; b.t-=dt; if(b.t<=0){ b.el.remove(); BUB.splice(i,1); continue; }
    const p=b.get(); const d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z); _v1.set(p.x,p.y,p.z).project(camera);
    if(_v1.z>1||d>45||indoor){ b.el.style.display='none'; continue; } b.el.style.display='block';
    b.el.style.transform=`translate(${((_v1.x*0.5+0.5)*innerWidth).toFixed(1)}px,${((-_v1.y*0.5+0.5)*innerHeight).toFixed(1)}px) translate(-50%,-100%)`; b.el.style.opacity=Math.min(1,b.t*3); }
}
// ---------- street life ----------
const INSULTS=['Nice outfit. Did your mum pick it?','You walk like a lost pigeon.','Get a job!','Bet you can’t even parallel park.','Is that a haircut or a dare?','You look like you lose at air hockey.'];
const COMEBACKS=['Excuse me?!','Wow. Rude.','Who even are you?','Say that again, I dare you.','Unbelievable.','Get lost!','My grandma has better lines.'];
const HELLOS=['Morning!','Nice day, huh?','Hey there.','Love the hat!','Is that your car? Sweet.','Don’t forget, Club Neon tonight.','Have you tried Café Orbit?','You look familiar…'];
const BUMPS=['Hey, watch it!','Excuse you!','Do you mind?','Ow!','Eyes up, buddy.'];
const MAD=['Still here?','Keep walking.','Don’t look at me.','I remember you.'];
let chatT=4, tauntT=0, lastTaunt=false;
function nearPeds(r){ const out=[]; for(const p of PEDS){ if(p.x==null) continue; const d=Math.hypot(p.x-av.x,p.z-av.z); if(d<r) out.push([d,p]); } return out.sort((a,b)=>a[0]-b[0]).map(a=>a[1]); }
function reactPed(p){ const d=Math.hypot(p.x-av.x,p.z-av.z), r=Math.random(); p.mad=14; p.P.gesture('Interact',1.2);
  if(r<0.3&&d<2.8){ say(pedSpeaker(p),'Back off!'); const nx=(av.x-p.x)/(d||1), nz=(av.z-p.z)/(d||1); av.kx=nx*7; av.kz=nz*7; av.vy=4; av.ground=false; sfx.thud(); av.p.gesture('HitRecieve',0.7); }
  else if(r<0.55){ say(pedSpeaker(p),'That’s it, I’m calling the cops!'); setTimeout(()=>addHeat(1,'Someone called the cops on you'),2600); }
  else say(pedSpeaker(p),pick(COMEBACKS)); }
function taunt(){ if(!onFoot||indoor||simTime<tauntT) return; tauntT=simTime+1.4; av.p.gesture('Interact',1.3); say(avSpeaker,pick(INSULTS),2.4);
  const p=nearPeds(7)[0]; if(p){ p.talk=false; setTimeout(()=>reactPed(p),800); } }
function updateStreet(dt){
  for(const p of PEDS) if(p.mad>0) p.mad-=dt;
  if(av.kx||av.kz){ av.x+=av.kx*dt; av.z+=av.kz*dt; av.kx*=Math.exp(-6*dt); av.kz*=Math.exp(-6*dt); if(Math.abs(av.kx)+Math.abs(av.kz)<0.05) av.kx=av.kz=0; }
  
  if(keys.taunt&&!lastTaunt) taunt(); lastTaunt=keys.taunt;
  if(indoor) return;
  if(onFoot){
    for(const p of nearPeds(0.85)){ const d=Math.hypot(p.x-av.x,p.z-av.z)||0.01; av.x+=(av.x-p.x)/d*(0.85-d); av.z+=(av.z-p.z)/d*(0.85-d); if(!p.bumpT||simTime>p.bumpT){ p.bumpT=simTime+5; say(pedSpeaker(p),p.mad>0?pick(MAD):pick(BUMPS)); } }
    chatT-=dt; if(chatT<=0){ chatT=R1(4,8); const p=nearPeds(8)[0]; if(p&&!p.talk&&Math.random()<0.55){ say(pedSpeaker(p),p.mad>0?pick(MAD):pick(HELLOS)); if(!p.mad) p.P.gesture('Wave',1.6); } }
  } else if(speedAbs>22){ for(const p of PEDS){ if(p.x==null||(p.slowT&&simTime<p.slowT)) continue; if(Math.hypot(p.x-pos.x,p.z-pos.z)<9){ p.slowT=simTime+8; if(Math.random()<0.5) say(pedSpeaker(p),pick(['Slow down!','Are you crazy?!','Whoa!','Kids live here!'])); } } }
}
const _honkOrig=honk; honk=function(){ _honkOrig(); if(indoor) return; for(const p of PEDS){ if(p.x!=null&&Math.hypot(p.x-FX,p.z-FZ)<16&&Math.random()<0.4) say(pedSpeaker(p),pick(['Watch it!','I heard you!','Rude!','Relax!'])); } };

// ---------- characters ----------
const CHARS=[
  {name:'Marco',col:'#ff4fa3',bio:'Downtown hustler',cash:250,outfit:state.outfit,owned:state.owned,car:{type:'coupe',x:SPAWN.x,z:SPAWN.z,h:SPAWN.h},onFoot:false,av:{x:SPAWN.x,z:SPAWN.z,h:0},wanted:0},
  {name:'Jade',col:'#38e8ff',bio:'Street racer',cash:600,outfit:{model:'w_punk',shirt:'#212121',pants:'#3b3b98',skin:'#8d5524',hair:'#111',hat:'cap',hatColor:'#38e8ff'},owned:{coupe:true,sports:true},car:{type:'sports',x:3.5*P+3.1,z:1.5*P-12,h:Math.PI},onFoot:false,av:{x:0,z:0,h:0},wanted:0},
  {name:'Ray',col:'#ffd34d',bio:'Beach bum',cash:120,outfit:{model:'m_beach',shirt:'#ff8fab',pants:'#c8b89a',skin:'#ffdbac',hair:'#d8b26e',hat:'none',hatColor:'#ffd34d'},owned:{coupe:true,buggy:true},car:{type:'buggy',x:-75,z:L+14,h:HP},onFoot:true,av:{x:-68,z:L+22,h:Math.PI},wanted:0}];
let ci=0;
function charCarMesh(C){ if(C.carMesh){ C.carMesh.geometry.dispose(); C.carMesh.geometry=vparts(effDef(C.car.type),state.paint[C.car.type]||PCOL[C.car.type],true,true); }
  else { C.carMesh=new T.Mesh(vparts(effDef(C.car.type),state.paint[C.car.type]||PCOL[C.car.type],true,true),M.phong); C.carMesh.castShadow=true; scene.add(C.carMesh); }
  C.carMesh.position.set(C.car.x,0,C.car.z); C.carMesh.rotation.y=C.car.h; }
function syncChars(){ const C=CHARS[ci]; if(!C) return; C.cash=state.cash; C.onFoot=onFoot; C.wanted=wanted;
  if(indoor&&outdoorReturn) C.av={x:outdoorReturn.x,z:outdoorReturn.z,h:outdoorReturn.h}; else C.av={x:av.x,z:av.z,h:av.h};
  C.car={type:player.type,x:pos.x,z:pos.z,h:heading};
  state.chars=CHARS.map(c=>({cash:c.cash,outfit:c.outfit,owned:c.owned,car:c.car,onFoot:c.onFoot,av:c.av,wanted:0})); state.ci=ci; }
function loadActive(){ const C=CHARS[ci];
  state.cash=C.cash; state.owned=C.owned; state.outfit=C.outfit; updateCash(); av.p=C.p; if(C.carMesh) C.carMesh.visible=false;
  setVehicle(C.owned[C.car.type]?C.car.type:'coupe'); placeCar(C.car.x,C.car.z,C.car.h); setWanted(C.wanted||0); stuntGoal=0;
  if(C.onFoot){ onFoot=true; av.x=C.av.x; av.z=C.av.z; av.h=C.av.h; av.y=footY(av.x,av.z); av.spd=0; av.p.g.visible=true; camYaw=av.h; }
  else { onFoot=false; av.p.g.visible=false; }
  setControlLabels(); updateCharHUD(); setFocus(); if(typeof curW!=='undefined') attachWeapon(av.p,curW); }
function initChars(){
  CHARS[0].p=av.p;
  const sv=state._chars;
  if(Array.isArray(sv)) sv.forEach((s,i)=>{ const C=CHARS[i]; if(!C||!s) return; Object.assign(C,{cash:s.cash,car:s.car,onFoot:s.onFoot,av:s.av}); Object.assign(C.outfit,s.outfit||{}); Object.assign(C.owned,s.owned||{}); });
  else CHARS[0].cash=state.cash;
  for(let i=1;i<3;i++){ CHARS[i].p=makePerson(CHARS[i].outfit); scene.add(CHARS[i].p.g); }
  CHARS.forEach((C,i)=>{ charCarMesh(C); C.p.g.position.set(C.av.x,footY(C.av.x,C.av.z),C.av.z); C.p.g.rotation.y=C.av.h; C.p.g.visible=C.onFoot; });
  ci=clamp(state._ci||0,0,2); loadActive();
}
function storeActive(){ syncChars(); const C=CHARS[ci];
  if(indoor){ indoor=null; $('mini').style.visibility='visible'; av.x=C.av.x; av.z=C.av.z; av.y=footY(av.x,av.z); }
  charCarMesh(C); C.carMesh.visible=true; C.p.g.position.set(av.x,av.y,av.z); C.p.g.rotation.y=av.h; C.p.g.visible=onFoot;
  if(!onFoot){ C.p.g.visible=false; } }
function switchChar(i){ closeWheel(); if(i===ci) return;
  if(race.active||race.count>0||mission){ showToast('Finish what you’re doing first',1800); return; } if(dialogOpen) closeDialog();
  fade(()=>{ storeActive(); ci=i; loadActive(); camPos.set(FX+8,FY+170,FZ+8); camLook.set(FX,FY,FZ); saveGame(); },`Now playing as ${CHARS[i].name}`); }
function updateCharHUD(){ const C=CHARS[ci]; $('charName').textContent=C.name; $('charDot').style.background=C.col; }
function openWheel(){ if(dialogOpen) closeDialog(); const w=$('wheelIn'); w.innerHTML=''; syncChars();
  CHARS.forEach((C,i)=>{ const b=document.createElement('button'); b.className='wchar'+(i===ci?' cur':'');
    const where=i===ci?(indoor?indoor.name:placeName(FX,FZ)):placeName(C.onFoot?C.av.x:C.car.x,C.onFoot?C.av.z:C.car.z);
    b.innerHTML=`<i style="background:${C.col}">${C.name[0]}</i><b>${C.name}</b><span>${C.bio}</span><span>${where}</span><span class="m">${money(i===ci?state.cash:C.cash)}</span>`;
    b.addEventListener('click',()=>switchChar(i)); w.appendChild(b); });
  $('wheel').classList.add('open'); }
function closeWheel(){ $('wheel').classList.remove('open'); }
$('switchBtn').addEventListener('click',()=>{ sfx.init(); $('wheel').classList.contains('open')?closeWheel():openWheel(); });
$('wheel').addEventListener('click',e=>{ if(e.target.id==='wheel') closeWheel(); });
function updateChars(dt){ CHARS.forEach((C,i)=>{ if(i===ci||!C.onFoot) return; C.p.anim(0,dt); C.p.g.rotation.y+=Math.sin(simTime*0.4+i)*0.002; }); }

// ---------- overlay: TV & console ----------
const OV={open:false,mode:'',stop:null};
function openOv(title,mode){ OV.open=true; OV.mode=mode; $('ovTitle').textContent=title; $('ovBtns').innerHTML=''; $('ovBody').innerHTML=''; $('ov').classList.add('open'); document.body.classList.add('ov-open'); closeDialog(); for(const k in keys) keys[k]=false; }
function closeOv(){ if(OV.stop) OV.stop(); OV.stop=null; OV.open=false; OV.mode=''; $('ov').classList.remove('open'); document.body.classList.remove('ov-open'); $('ovBody').innerHTML=''; if(document.pointerLockElement) document.exitPointerLock(); }
$('ovClose').addEventListener('click',closeOv);
function ovButton(label,fn){ const b=document.createElement('button'); b.textContent=label; b.addEventListener('click',fn); $('ovBtns').appendChild(b); return b; }
// TV
const TVCH=['Lumen News','Toon Time','Weather Now','Synth TV'];
let tvCh=0; const HEADLINES=['Monorail celebrates 10 years without a single delay','Club Neon voted best dance floor on Ocean Drive','Seagull steals entire pizza on the pier','Lumen Motors unveils new buggy for beach lovers','Mayor promises fewer potholes, again','Old Town clock tower still never wrong','Local arcade reports record Neon Reflex score'];
function tvDraw(g,w,h,t,ch){
  g.save(); g.clearRect(0,0,w,h); const F=(s,wt=700)=>`${wt} ${s}px "Chakra Petch", sans-serif`;
  if(ch===0){ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#14315a'); gr.addColorStop(1,'#0a1530'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='#1f4d86'; for(let i=0;i<6;i++) g.fillRect(w*0.55+i*w*0.07,h*0.12,w*0.05,h*0.5);
    const ax=w*0.3, ay=h*0.62; g.fillStyle='#2e3a4a'; g.fillRect(ax-w*0.09,ay-h*0.05,w*0.18,h*0.24); g.fillStyle='#e0ac69'; g.fillRect(ax-w*0.045,ay-h*0.2+Math.sin(t*3)*1.5,w*0.09,h*0.14); g.fillStyle='#2b1b12'; g.fillRect(ax-w*0.05,ay-h*0.22,w*0.1,h*0.04);
    g.fillStyle='#111'; g.fillRect(ax-w*0.02,ay-h*0.1,w*0.04,h*(0.005+0.012*Math.abs(Math.sin(t*9))));
    g.fillStyle='#0d1b2e'; g.fillRect(0,h*0.78,w,h*0.22); g.fillStyle='#ff4fa3'; g.fillRect(0,h*0.78,w*0.24,h*0.11); g.fillStyle='#fff'; g.font=F(h*0.06); g.fillText('PLN NEWS',w*0.02,h*0.855);
    const live=[`Time ${clockStr()}`,`Cash on hand ${money(state.cash)}`,wanted?`Police hunting a suspect, wanted level ${wanted}`:'Streets quiet tonight',state.club?'Club Neon under new ownership':'Club Neon for sale on Ocean Drive',...HEADLINES].join('   •   ');
    g.font=F(h*0.05,600); const tw=g.measureText(live).width; const x=w-((t*70)%(tw+w)); g.fillText(live,x,h*0.95); g.fillStyle='#fff'; g.font=F(h*0.055); g.fillText(HEADLINES[Math.floor(t/6)%HEADLINES.length],w*0.26,h*0.855); }
  else if(ch===1){ g.fillStyle='#8fd3ff'; g.fillRect(0,0,w,h); g.fillStyle='#ffe14d'; g.beginPath(); g.arc(w*0.85,h*0.18,h*0.09,0,TAU); g.fill();
    g.fillStyle='#5cc85c'; g.beginPath(); g.moveTo(0,h); for(let x=0;x<=w;x+=8) g.lineTo(x,h*0.72+Math.sin(x*0.02+t*0.6)*h*0.05); g.lineTo(w,h); g.fill();
    const bx=(t*90)%(w+80)-40, by=h*0.62-Math.abs(Math.sin(t*4))*h*0.25; g.fillStyle='#ff6fa8'; g.beginPath(); g.arc(bx,by,h*0.08,0,TAU); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.arc(bx+h*0.03,by-h*0.02,h*0.025,0,TAU); g.fill(); g.fillStyle='#111'; g.beginPath(); g.arc(bx+h*0.038,by-h*0.02,h*0.011,0,TAU); g.fill();
    const sx=(bx+h*0.4)%(w+40); g.fillStyle='#ffd34d'; g.save(); g.translate(sx,h*0.35+Math.sin(t*2)*h*0.05); g.rotate(t*2); g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?h*0.02:h*0.05, a=i/10*TAU; g.lineTo(Math.cos(a)*r,Math.sin(a)*r);} g.fill(); g.restore();
    g.fillStyle='rgba(0,0,0,0.5)'; g.font=F(h*0.06); g.fillText('Toon Time',w*0.03,h*0.1); }
  else if(ch===2){ g.fillStyle='#0f2a44'; g.fillRect(0,0,w,h); if(MAP.c) g.drawImage(MAP.c,w*0.05,h*0.12,h*0.8*MAP.c.width/MAP.c.height,h*0.8);
    g.fillStyle='#fff'; g.font=F(h*0.08); g.fillText('Weather Now',w*0.55,h*0.2); g.font=F(h*0.065,600);
    const wx=weather==='rain'?'Rain showers':weather==='fog'?'Thick fog':night>0.5?'Clear night':'Sunny';
    g.fillText(wx,w*0.55,h*0.38); g.fillText(`${Math.round(lerp(31,22,night))}°C`,w*0.55,h*0.52); g.fillText(clockStr(),w*0.55,h*0.66);
    g.fillStyle=weather==='rain'?'#9fb8d0':'#ffd34d'; g.beginPath(); g.arc(w*0.86,h*0.45,h*0.1+Math.sin(t*2)*2,0,TAU); g.fill(); }
  else { const gr=g.createLinearGradient(0,0,0,h*0.55); gr.addColorStop(0,'#1a0b3a'); gr.addColorStop(1,'#ff4f9a'); g.fillStyle=gr; g.fillRect(0,0,w,h*0.55);
    g.fillStyle='#ffcf5a'; g.beginPath(); g.arc(w/2,h*0.55,h*0.22,Math.PI,0); g.fill(); g.fillStyle='#1a0b3a'; for(let i=0;i<5;i++) g.fillRect(w*0.3,h*0.4+i*h*0.03,w*0.4,h*0.008*(i+1));
    g.fillStyle='#120626'; g.fillRect(0,h*0.55,w,h*0.45); g.strokeStyle='#ff4fd8'; g.lineWidth=2;
    for(let i=-10;i<=10;i++){ g.beginPath(); g.moveTo(w/2+i*w*0.02,h*0.55); g.lineTo(w/2+i*w*0.25,h); g.stroke(); }
    for(let k=0;k<8;k++){ const yy=h*0.55+Math.pow(((k+(t*0.8)%1)/8),2)*h*0.45; g.beginPath(); g.moveTo(0,yy); g.lineTo(w,yy); g.stroke(); }
    g.fillStyle='#38e8ff'; g.font=`400 ${h*0.09}px "Pacifico", cursive`; g.textAlign='center'; g.fillText('Synth TV',w/2,h*0.2); g.textAlign='left'; }
  g.restore();
}
let homeTVTex=null, homeTVC=null;
function homeTV(x,y,z){ homeTVC=mkC(320,180); homeTVTex=tex(homeTVC,false); const m=new T.Mesh(new T.PlaneGeometry(2.6,1.45),new T.MeshBasicMaterial({map:homeTVTex})); m.position.set(x,y,z); scene.add(m); }
function watchTV(){ openOv('TV','tv'); const c=document.createElement('canvas'); c.className='tvc'; $('ovBody').appendChild(c); const g=c.getContext('2d');
  const lab=document.createElement('div'); lab.className='tvlab'; $('ovBody').appendChild(lab);
  ovButton('Previous',()=>{ tvCh=(tvCh+3)%4; }); ovButton('Next channel',()=>{ tvCh=(tvCh+1)%4; });
  let run=true; OV.stop=()=>{ run=false; };
  const loop=t=>{ if(!run) return; const r=c.getBoundingClientRect(); const W=Math.round(r.width*Math.min(2,devicePixelRatio)), H=Math.round(W*9/16); if(c.width!==W){ c.width=W; c.height=H; } tvDraw(g,c.width,c.height,t/1000,tvCh); lab.textContent=`Channel ${tvCh+1}: ${TVCH[tvCh]}`; requestAnimationFrame(loop); };
  requestAnimationFrame(loop); }
function consoleMenuOld(){ openDialog('Lumen Station','Pick a game.',[{label:'Air Hockey',act:airHockey},{label:'Blockcraft',act:blockcraft},{label:'Not now',act:closeDialog}]); }
// Air hockey
function airHockey(){ openOv('Air Hockey','hockey');
  const c=document.createElement('canvas'); c.className='hockey'; $('ovBody').appendChild(c); const g=c.getContext('2d');
  const TW=1, TH=1.6, PR=0.075, BR=0.045, GW=0.34;
  const S={p:{x:.5,y:1.4,vx:0,vy:0,tx:.5,ty:1.4},a:{x:.5,y:.2,vx:0,vy:0},b:{x:.5,y:.8,vx:0,vy:0},sp:0,sa:0,over:false,serve:1};
  const score=document.createElement('div'); score.className='hscore'; $('ovBody').appendChild(score);
  const toT=(e)=>{ const r=c.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*TW,(e.clientY-r.top)/r.height*TH]; };
  const mv=e=>{ const [x,y]=toT(e); S.p.tx=clamp(x,PR,TW-PR); S.p.ty=clamp(y,TH/2+PR,TH-PR); };
  c.addEventListener('pointerdown',e=>{ c.setPointerCapture(e.pointerId); mv(e); }); c.addEventListener('pointermove',mv);
  const reset=who=>{ S.b.x=.5; S.b.y=who>0?TH*0.62:TH*0.38; S.b.vx=S.b.vy=0; };
  ovButton('Restart',()=>{ S.sp=S.sa=0; S.over=false; reset(1); });
  let run=true, lt=performance.now(); OV.stop=()=>{ run=false; };
  const hit=(pd,b)=>{ const dx=b.x-pd.x, dy=b.y-pd.y, d=Math.hypot(dx,dy); if(d<PR+BR&&d>1e-5){ const nx=dx/d, ny=dy/d; b.x=pd.x+nx*(PR+BR); b.y=pd.y+ny*(PR+BR);
      const rv=(b.vx-pd.vx)*nx+(b.vy-pd.vy)*ny; if(rv<0){ b.vx-=1.9*rv*nx; b.vy-=1.9*rv*ny; } const sp=Math.hypot(b.vx,b.vy); if(sp>3.2){ b.vx*=3.2/sp; b.vy*=3.2/sp; } sfx.tone(520,0.05,'square',0.05); } };
  const loop=t=>{ if(!run) return; const dt=clamp((t-lt)/1000,0,0.033); lt=t;
    const r=c.parentElement.getBoundingClientRect(); let H=r.height-60, W=H*TW/TH; if(W>r.width-20){ W=r.width-20; H=W*TH/TW; } const dpr=Math.min(2,devicePixelRatio);
    if(c.width!==Math.round(W*dpr)){ c.width=Math.round(W*dpr); c.height=Math.round(H*dpr); c.style.width=W+'px'; c.style.height=H+'px'; }
    if(!S.over){ const steps=4, h=dt/steps;
      for(let k=0;k<steps;k++){
        const p=S.p, nx=lerp(p.x,p.tx,Math.min(1,h*25)), ny=lerp(p.y,p.ty,Math.min(1,h*25)); p.vx=(nx-p.x)/h; p.vy=(ny-p.y)/h; p.x=nx; p.y=ny;
        const a=S.a, b=S.b; let tx=b.x, ty=b.y<TH/2?b.y-0.05:0.22; if(b.y<TH/2&&b.vy<0.2) ty=b.y-0.08; const ax=clamp(tx-a.x,-1.1*h,1.1*h), ay=clamp(ty-a.y,-1.0*h,1.0*h);
        a.vx=ax/h; a.vy=ay/h; a.x=clamp(a.x+ax,PR,TW-PR); a.y=clamp(a.y+ay,PR,TH/2-PR);
        b.x+=b.vx*h; b.y+=b.vy*h; b.vx*=Math.pow(0.995,h*60); b.vy*=Math.pow(0.995,h*60);
        if(b.x<BR){ b.x=BR; b.vx=Math.abs(b.vx); } if(b.x>TW-BR){ b.x=TW-BR; b.vx=-Math.abs(b.vx); }
        const inGoal=Math.abs(b.x-.5)<GW/2;
        if(b.y<BR&&!inGoal){ b.y=BR; b.vy=Math.abs(b.vy); } if(b.y>TH-BR&&!inGoal){ b.y=TH-BR; b.vy=-Math.abs(b.vy); }
        if(b.y<-BR){ S.sp++; sfx.coin(); reset(-1); } if(b.y>TH+BR){ S.sa++; sfx.beep(196); reset(1); }
        hit(p,b); hit(a,b);
      }
      if(S.sp>=5||S.sa>=5){ S.over=true; if(S.sp>=5) addCash(20,'Air hockey win'); } }
    const s=c.width/TW; g.setTransform(s,0,0,s,0,0);
    g.fillStyle='#e8f6ff'; g.fillRect(0,0,TW,TH); g.strokeStyle='#ff4fa3'; g.lineWidth=0.008; g.beginPath(); g.moveTo(0,TH/2); g.lineTo(TW,TH/2); g.stroke();
    g.strokeStyle='#38b8ff'; g.beginPath(); g.arc(.5,TH/2,.14,0,TAU); g.stroke();
    g.fillStyle='#1d1b2e'; g.fillRect(.5-GW/2,0,GW,0.015); g.fillRect(.5-GW/2,TH-0.015,GW,0.015);
    const disc=(o,c1,r)=>{ g.fillStyle=c1; g.beginPath(); g.arc(o.x,o.y,r,0,TAU); g.fill(); g.fillStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.arc(o.x,o.y,r*0.45,0,TAU); g.fill(); };
    disc(S.a,'#00a8e8',PR); disc(S.p,'#ff4fa3',PR); disc(S.b,'#1d1b2e',BR);
    score.textContent=S.over?(S.sp>=5?`You win ${S.sp} to ${S.sa}! +$20`:`Computer wins ${S.sa} to ${S.sp}`):`You ${S.sp}  ·  CPU ${S.sa}`;
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop); }
// Blockcraft
function blockcraftOld(){ openOv('Blockcraft','craft');
  const body=$('ovBody'); body.insertAdjacentHTML('beforeend','<div class="craft"><canvas id="bcC"></canvas><i class="xh"></i><div class="hotbar" id="hotbar"></div><div class="bchint" id="bcHint"></div><div class="bcstick stickzone" id="bcZone"><div class="stickbase" id="bcBase"><i id="bcKnob"></i></div></div><div class="bcbtns"><button data-a="jump">Jump</button><button data-a="break">Break</button><button data-a="place">Place</button></div></div>');
  const cv=$('bcC'); const R2=new T.WebGLRenderer({canvas:cv,antialias:false}); R2.setPixelRatio(Math.min(1.5,devicePixelRatio));
  const sc=new T.Scene(); sc.background=new T.Color('#8fd0ff'); sc.fog=new T.Fog('#8fd0ff',22,48);
  const cam=new T.PerspectiveCamera(72,1,0.05,200); sc.add(new T.HemisphereLight('#ffffff','#7a6a5a',0.75)); const dl=new T.DirectionalLight('#fff4e0',0.7); dl.position.set(20,40,10); sc.add(dl);
  const W=32,Dp=32,H=22, wd=new Uint8Array(W*Dp*H), I=(x,y,z)=>x+z*W+y*W*Dp;
  const get=(x,y,z)=>(x<0||z<0||y<0||x>=W||z>=Dp||y>=H)?0:wd[I(x,y,z)];
  const TYPES=[null,{n:'Grass',c:'#5fae3c'},{n:'Dirt',c:'#8a5a34'},{n:'Stone',c:'#8a8f94'},{n:'Wood',c:'#7a5230'},{n:'Leaves',c:'#3f8f3a'},{n:'Planks',c:'#c49a5a'},{n:'Sand',c:'#e6d29a'},{n:'Brick',c:'#b5523b'}];
  const pix=(base,kind)=>{ const c=mkC(16,16), g=c.getContext('2d'), b=new T.Color(base);
    for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const v=0.82+Math.random()*0.3; let col=b.clone().multiplyScalar(v);
      if(kind==='side'&&y<4) col=new T.Color('#5fae3c').multiplyScalar(v); if(kind==='brick'&&(y%4===0||(x+(Math.floor(y/4)%2)*4)%8===0)) col=new T.Color('#d8cfc2');
      if(kind==='planks'&&y%4===0) col.multiplyScalar(0.7); if(kind==='wood'&&x%5===0) col.multiplyScalar(0.75);
      col.r=Math.min(1,col.r); col.g=Math.min(1,col.g); col.b=Math.min(1,col.b); g.fillStyle='#'+col.getHexString(); g.fillRect(x,y,1,1); }
    const t=new T.CanvasTexture(c); t.magFilter=T.NearestFilter; t.minFilter=T.NearestFilter; return t; };
  const lm=m=>new T.MeshLambertMaterial({map:m});
  const MATS=[null,[lm(pix('#8a5a34','side')),lm(pix('#8a5a34','side')),lm(pix('#5fae3c')),lm(pix('#8a5a34')),lm(pix('#8a5a34','side')),lm(pix('#8a5a34','side'))],lm(pix('#8a5a34')),lm(pix('#8a8f94')),lm(pix('#7a5230','wood')),lm(pix('#3f8f3a')),lm(pix('#c49a5a','planks')),lm(pix('#e6d29a')),lm(pix('#b5523b','brick'))];
  const bg=new T.BoxGeometry(1,1,1), IMS=[null]; for(let t=1;t<TYPES.length;t++){ const im=new T.InstancedMesh(bg,MATS[t],7000); im.count=0; im.frustumCulled=false; sc.add(im); IMS.push(im); }
  for(let x=0;x<W;x++) for(let z=0;z<Dp;z++){ const h=Math.floor(7+2.2*Math.sin(x*0.23)+2*Math.cos(z*0.19)+1.4*Math.sin((x+z)*0.13));
    for(let y=0;y<=h;y++) wd[I(x,y,z)]=y<h-3?3:y<h?2:(h<6?7:1); }
  for(let k=0;k<7;k++){ const x=3+Math.floor(Math.random()*(W-6)), z=3+Math.floor(Math.random()*(Dp-6)); let y=H-1; while(y>0&&!get(x,y,z)) y--; if(get(x,y,z)!==1) continue;
    for(let i=1;i<=4;i++) wd[I(x,y+i,z)]=4; for(let a=-2;a<=2;a++) for(let b=-2;b<=2;b++) for(let c2=3;c2<=5;c2++){ if(Math.abs(a)+Math.abs(b)+(c2-4)*(c2-4)>3) continue; const yy=y+c2; if(get(x+a,yy,z+b)===0&&yy<H) wd[I(x+a,yy,z+b)]=5; } }
  const m4=new T.Matrix4();
  const rebuild=()=>{ const cnt=new Array(TYPES.length).fill(0);
    for(let y=0;y<H;y++) for(let z=0;z<Dp;z++) for(let x=0;x<W;x++){ const t=wd[I(x,y,z)]; if(!t) continue;
      if(get(x+1,y,z)&&get(x-1,y,z)&&get(x,y+1,z)&&get(x,y-1,z)&&get(x,y,z+1)&&get(x,y,z-1)&&y>0) continue;
      if(cnt[t]>=7000) continue; m4.makeTranslation(x+0.5,y+0.5,z+0.5); IMS[t].setMatrixAt(cnt[t]++,m4); }
    for(let t=1;t<TYPES.length;t++){ IMS[t].count=cnt[t]; IMS[t].instanceMatrix.needsUpdate=true; } };
  rebuild(); window.__bc={pl:null,IMS,cam:null};
  const sel=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.002,1.002,1.002)),new T.LineBasicMaterial({color:'#111'})); sc.add(sel);
  const pl={x:16,y:H,z:16,vy:0,yaw:0,pitch:-0.2,ground:false}; { let yy=H-1; while(yy>0&&!get(16,yy,16)) yy--; pl.y=yy+1.01; } window.__bc.pl=pl; window.__bc.cam=cam; let cur=1, bk={}, mv={x:0,y:0};
  const hb=$('hotbar'); for(let t=1;t<TYPES.length;t++){ const b=document.createElement('button'); b.style.background=TYPES[t].c; b.title=TYPES[t].n; b.setAttribute('aria-label',TYPES[t].n); b.addEventListener('click',()=>{ cur=t; upd(); }); hb.appendChild(b); }
  const upd=()=>{ [...hb.children].forEach((b,i)=>b.classList.toggle('on',i+1===cur)); $('bcHint').textContent=TYPES[cur].n+(coarse?'':'. Click to look around. Left click breaks, right click places, 1 to 8 picks a block.'); }; upd();
  const solid=(x,y,z)=>get(Math.floor(x),Math.floor(y),Math.floor(z))!==0;
  const collides=(x,y,z)=>{ for(const dx of [-0.3,0.3]) for(const dz of [-0.3,0.3]) for(const dy of [0.01,0.9,1.7]) if(solid(x+dx,y+dy,z+dz)) return true; return false; };
  const ray=()=>{ const dir=new T.Vector3(); cam.getWorldDirection(dir); let x=Math.floor(cam.position.x),y=Math.floor(cam.position.y),z=Math.floor(cam.position.z); let px=x,py=y,pz=z;
    for(let s=0;s<120;s++){ const p=cam.position.clone().addScaledVector(dir,s*0.05); const nx=Math.floor(p.x),ny=Math.floor(p.y),nz=Math.floor(p.z); if(nx!==x||ny!==y||nz!==z){ px=x;py=y;pz=z; x=nx;y=ny;z=nz; if(get(x,y,z)) return {x,y,z,px,py,pz}; } } return null; };
  const act=a=>{ const r=ray(); if(!r) return; if(a==='break'){ if(r.y===0) return; wd[I(r.x,r.y,r.z)]=0; sfx.tone(180,0.08,'square',0.06); rebuild(); }
    else if(a==='place'){ const {px,py,pz}=r; if(px<0||pz<0||py<0||px>=W||pz>=Dp||py>=H) return; wd[I(px,py,pz)]=cur; if(collides(pl.x,pl.y,pl.z)){ wd[I(px,py,pz)]=0; return; } sfx.tone(320,0.06,'triangle',0.08); rebuild(); } };
  const kd=e=>{ if(!OV.open) return; bk[e.code]=true; if(/^Digit[1-8]$/.test(e.code)){ cur=+e.code.slice(5); upd(); } if(e.code==='Escape'){ closeOv(); } e.preventDefault(); e.stopPropagation(); };
  const ku=e=>{ bk[e.code]=false; };
  addEventListener('keydown',kd,true); addEventListener('keyup',ku,true);
  const mm=e=>{ if(document.pointerLockElement===cv){ pl.yaw-=e.movementX*0.0025; pl.pitch=clamp(pl.pitch-e.movementY*0.0025,-1.5,1.5); } };
  document.addEventListener('mousemove',mm);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  let look=null;
  cv.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'){ if(document.pointerLockElement!==cv){ cv.requestPointerLock&&cv.requestPointerLock(); return; } act(e.button===2?'place':'break'); } else { look={id:e.pointerId,x:e.clientX,y:e.clientY}; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove',e=>{ if(look&&look.id===e.pointerId){ pl.yaw-=(e.clientX-look.x)*0.006; pl.pitch=clamp(pl.pitch-(e.clientY-look.y)*0.006,-1.5,1.5); look.x=e.clientX; look.y=e.clientY; } });
  cv.addEventListener('pointerup',()=>{ look=null; });
  makeStick($('bcZone'),$('bcBase'),$('bcKnob'),(x,y)=>{ mv.x=x; mv.y=y; });
  body.querySelectorAll('.bcbtns button').forEach(b=>b.addEventListener('pointerdown',e=>{ e.preventDefault(); const a=b.dataset.a; if(a==='jump'){ if(pl.ground){ pl.vy=8; pl.ground=false; } } else act(a); }));
  let run=true, lt=performance.now();
  OV.stop=()=>{ run=false; removeEventListener('keydown',kd,true); removeEventListener('keyup',ku,true); document.removeEventListener('mousemove',mm); R2.dispose(); try{ R2.forceContextLoss(); }catch(_){} };
  const loop=t=>{ if(!run) return; const dt=clamp((t-lt)/1000,0,0.05); lt=t;
    const r=cv.parentElement.getBoundingClientRect(); if(cv.width!==Math.round(r.width*R2.getPixelRatio())){ R2.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix(); }
    const f=(bk.KeyW?1:0)-(bk.KeyS?1:0)+mv.y, s=(bk.KeyD?1:0)-(bk.KeyA?1:0)+mv.x;
    const fx=-Math.sin(pl.yaw), fz=-Math.cos(pl.yaw), rx=Math.cos(pl.yaw), rz=-Math.sin(pl.yaw);
    let vx=(fx*f+rx*s)*4.6, vz=(fz*f+rz*s)*4.6; const m=Math.hypot(vx,vz); if(m>4.6){ vx*=4.6/m; vz*=4.6/m; }
    if(bk.Space&&pl.ground){ pl.vy=8; pl.ground=false; }
    pl.vy-=24*dt; if(pl.vy<-30) pl.vy=-30;
    const nx=pl.x+vx*dt; if(!collides(nx,pl.y,pl.z)) pl.x=nx; const nz=pl.z+vz*dt; if(!collides(pl.x,pl.y,nz)) pl.z=nz;
    const ny=pl.y+pl.vy*dt; if(!collides(pl.x,ny,pl.z)) { pl.y=ny; pl.ground=false; } else { if(pl.vy<0) pl.ground=true; pl.vy=0; }
    pl.x=clamp(pl.x,0.4,W-0.4); pl.z=clamp(pl.z,0.4,Dp-0.4); if(pl.y<-10){ pl.x=16; pl.z=16; pl.y=H; }
    cam.position.set(pl.x,pl.y+1.6,pl.z); cam.rotation.set(pl.pitch,pl.yaw,0,'YXZ');
    const h=ray(); sel.visible=!!h; if(h) sel.position.set(h.x+0.5,h.y+0.5,h.z+0.5);
    R2.render(sc,cam); requestAnimationFrame(loop); };
  requestAnimationFrame(loop); }
