// =====================================================================
// Eko City Phase 6: things to do
//  - food and shops: roadside stalls (suya after dark), bukas, pure water, provisions, chemists, hawkers, viewing centres
//  - mechanic yards and vulcanisers fix your car (Turbo Mods is in Port Lumen)
//  - jobs: deliveries from bukas, okada work from the mainland motor parks, market errands at Isale and Oyingbo
//  - football: the Ajeg community pitch (kickabout any time, or a timed shooting challenge against a keeper)
//  - discovery: every district and landmark, once each
// Progress is kept in Eko's own save (EPLAY in ekocity-save-v1). Cash is shared with Port Lumen as before.
// Menus and prompts are plain English; character speech stays behind EKO_LINES (docs/EKO_PHASE5_DIALOGUE.md).
// =====================================================================
const EPLAY={found:{},deliveries:0,trips:0,errands:0,goals:0,best:0,meals:0};
const EPLAY_RT={d:0,err:0,counts:null};   // run-time only, not saved
function ekoPlayRestore(p){ if(!p||typeof p!=='object') return; for(const k of ['deliveries','trips','errands','goals','best','meals','cnd','ws']) if(typeof p[k]==='number') EPLAY[k]=p[k];
  if(p.found&&typeof p.found==='object') for(const k in p.found) EPLAY.found[k]=1; }
let OKW=null;   // okada work in progress
function okwSaveGuard(fn){ if(!OKW) return fn(); const c=state.car; state.car=OKW.prev; try{ return fn(); } finally{ state.car=c; } }   // a hired okada is never saved as your vehicle

// ---------- eating ----------
function ekoEat(hp,st,buff,msg){ return ()=>{ HPS.hp=Math.min(100,HPS.hp+hp); av.st=Math.min(1,av.st+st); if(buff) av.buff=Math.max(av.buff||0,buff); if(typeof updateHealthHUD==='function') updateHealthHUD(); showToast(msg,1800); }; }
const EF={
  water:['Pure water',NGN(100),ekoEat(5,0.3,0,'Cold pure water. That’s better.')], zobo:['Zobo',NGN(300),ekoEat(6,0.4,0,'Zobo: cold and sweet')], malt:['Malt drink',NGN(700),ekoEat(6,0.5,0,'A cold malt')],
  chapman:['Chapman',NGN(1500),ekoEat(8,0.6,0,'Chapman, with ice')], gala:['Gala',NGN(300),ekoEat(10,0.4,0,'Gala: still warm')], chips:['Plantain chips',NGN(300),ekoEat(8,0.4,0,'Plantain chips')],
  puff:['Puff-puff',NGN(300),ekoEat(10,0.5,0,'Puff-puff, hot from the oil')], boli:['Boli and groundnut',NGN(1000),ekoEat(15,0.6,0,'Roasted plantain and groundnut')],
  bread:['Agege bread',NGN(1000),ekoEat(12,0.5,0,'Soft Agege bread')], agoyin:['Bread and ewa agoyin',NGN(1500),ekoEat(25,0.8,0,'Bread and ewa agoyin. Filling.')], biscuit:['Biscuits',NGN(200),ekoEat(4,0.2,0,'Biscuits')],
  suya:['Suya',NGN(2000),ekoEat(25,0.8,60,'Suya with yaji and onions. You can run for longer.')], kilishi:['Kilishi',NGN(2500),ekoEat(18,0.6,0,'Kilishi')],
  para:['Paracetamol',NGN(500),ekoEat(25,0,0,'Paracetamol: +25 health')], aid:['First aid kit',NGN(10000),ekoEat(100,0.5,0,'Patched up: full health')]};
const efMenu=keys=>keys.map(k=>EF[k]);
// a sit-down meal at a buka: time passes, full health and stamina, and you can run for longer
function ekoMeal(name){ return ()=>{ closeDialog(); tod=(tod+25/1440)%1; HPS.hp=100; av.st=1; av.buff=Math.max(av.buff||0,180); EPLAY.meals++; if(typeof updateHealthHUD==='function') updateHealthHUD(); sfx.cp(); showToast(name+'. Full health, and you can run for longer.',2600); saveSoon(); }; }
function bukaMenu(name){ openDialog(name,'Sit down and eat, or take food out for delivery.',[
  ...[['Amala, ewedu and gbegiri',2500],['Eba and egusi',2500],['Jollof rice and chicken',4000],['Pounded yam and efo riro',3500]].map(([n,p])=>(p=NGN(p),{label:n,price:p,act:()=>{ if(spend(p)) ekoMeal(n)(); }})),
  {label:'Take a delivery job',act:startDelivery},{label:'Nothing, thanks',act:closeDialog}]); }
function stallMenu(it){ const h=tod*24, k=mdlHash(it.x,it.z);
  if(k<0.35&&(h>=18||h<1)) return food('Suya spot',efMenu(['suya','kilishi','malt']));
  const all=['water','gala','chips','puff','zobo','boli'], pickN=all.filter((_,i)=>mdlHash(it.x+i,it.z)>0.35||i===0).slice(0,4); food('Roadside stall',efMenu(pickN)); }

// ---------- mechanics ----------
function fixCar(price){ return ()=>{ if(carHP>=100&&!player.wrecked){ showToast('Nothing to fix',1400); return; } if(spend(price)){ carHP=100; player.wrecked=false; sfx.cp(); showToast('Fixed. Good as new.',1600); } }; }
{ const _im=impact; impact=function(h){ const w=player.wrecked; _im(h); if(!w&&player.wrecked) showToast('Your car is wrecked. Any mechanic yard (the open sheds on the mainland) or mechanic workshop can fix it.',3000); }; }

// ---------- discovery ----------
const EKO_PLACES=()=>DISTRICTS.map(d=>d.name).concat(LANDMARKS.map(l=>l.n));
function ekoPlaceAt(x,z){ for(const l of LANDMARKS) if(Math.abs(x-l.x)<l.w/2&&Math.abs(z-l.z)<l.d/2) return l.n; const d=districtAt(x,z); return d?d.name:null; }
function discoverTick(){ if(indoor) return; const names=[]; const l=LANDMARKS.find(l=>Math.abs(FX-l.x)<l.w/2&&Math.abs(FZ-l.z)<l.d/2), d=districtAt(FX,FZ); if(d) names.push(d.name); if(l) names.push(l.n);
  for(const n of names) if(!EPLAY.found[n]){ EPLAY.found[n]=1; const N=EKO_PLACES().length, k=Object.keys(EPLAY.found).length; sfx.cp(); addCash(NGN(5000),'Discovered: '+n+' ('+k+'/'+N+')'); } }

// ---------- deliveries (from the bukas) ----------
function okadaOK(x,z){ const d=districtAt(x,z); if(!d||['isale','ikoyi','vi','lekki','airport'].includes(d.id)) return false; return !bridgeAt(x,z)&&!isWater(x,z); }   // mainland, off the bridges
function pavementSpot(nx,nz,dmin,dmax,ok){ for(let k=0;k<60;k++){ const E=RG.E[Math.floor(Math.random()*RG.E.length)]; if(!E||!EKO_WALK(E)) continue;
    const s=ekoSa(E)+Math.random()*(ekoSb(E)-ekoSa(E)), side=Math.random()<0.5?1:-1, p=rgPt(E,1,s,ekoPedOff(E,side),{x:0,z:0}), d=Math.hypot(p.x-nx,p.z-nz);
    if(d<dmin||d>dmax||(ok&&!ok(p.x,p.z))||!ekoPedFree(p.x,p.z)) continue; const c=rgPt(E,1,s,0,{x:0,z:0}); return {x:p.x,z:p.z,h:Math.atan2(c.x-p.x,c.z-p.z)}; }
  return null; }
function startDelivery(){ if(busy()) return; const p=pavementSpot(FX,FZ,150,450,okadaOK)||pavementSpot(FX,FZ,100,600); if(!p){ showToast('No orders right now',1600); return; }
  const d=Math.hypot(p.x-FX,p.z-FZ); EDEL={x:p.x,z:p.z}; startJob('Food delivery',p.x,p.z,NGN(Math.round((3000+d*8)/100)*100),Math.round(clamp(d/9+40,60,140))); }
let EDEL=null;
{ const _um=updateMission; updateMission=function(dt){ const m=mission; _um(dt); if(m&&!mission&&EDEL&&m.title==='Food delivery'){ if(Math.hypot(m.x-FX,m.z-FZ)<7) EPLAY.deliveries++; EDEL=null; } }; }

// ---------- okada work ----------
function okwStart(P){ if(busy()) return; if(!onFoot){ showToast('Get off first',1400); return; } if(!spend(NGN(3000))) return; closeDialog();
  OKW={prev:player.type,prevColor:player.color,park:P.name,stage:'board',pax:null,dest:null,earn:0,trips:0,t:0};
  setVehicle('bike','#b03a2e'); const r=nearestRoad(av.x,av.z)||{x:av.x,z:av.z,h:av.h}; pos.x=r.x; pos.z=r.z; heading=r.h; y=0; if(typeof vel!=='undefined'&&vel.set) vel.set(0,0,0); carHP=100; player.wrecked=false; syncCar();
  setWaypoint(pos.x,pos.z,'Your okada',true); showToast('Your okada is by the road. Get on, then pick up passengers. No expressways, bridges or the island.',3600); }
function okwEnd(why){ if(!OKW) return; const O=OKW; if(O.pax) okwDropPax(false); OKW=null; clearWaypoint(); $('race').style.display='none';
  setVehicle(O.prev,O.prevColor); syncCar(); showToast((why||'Shift over.')+' '+O.trips+' trip'+(O.trips===1?'':'s')+', '+money(O.earn)+' in fares. The okada goes back to the park.',3200); saveSoon(); }
function okwNewPax(){ const p=pavementSpot(FX,FZ,40,160,okadaOK); if(!p) return false; const P=makePerson({model:PED_POOL[Math.floor(Math.random()*12)]}); if(P.inst&&P.inst.mesh) P.inst.mesh.castShadow=false;
  P.g.position.set(p.x,footY(p.x,p.z),p.z); P.g.rotation.y=p.h; scene.add(P.g); OKW.pax={P,x:p.x,z:p.z,on:false,wave:0}; OKW.stage='pickup'; setWaypoint(p.x,p.z,'Passenger',true); return true; }
function okwDropPax(paid){ const O=OKW, X=O.pax; if(!X) return; if(X.P.g.parent===player.body){ chUnseat(X.P); }
  const s=Math.sin(heading), c=Math.cos(heading); X.P.g.position.set(pos.x+c*1.2,footY(pos.x,pos.z),pos.z-s*1.2); X.P.g.rotation.set(0,heading,0); scene.add(X.P.g);
  const P=X.P; setTimeout(()=>scene.remove(P.g),4000); O.pax=null; O.dest=null; }
function okwTick(dt){ const O=OKW; if(!O) return; O.t+=dt; const onOkada=!onFoot&&player.type==='bike';
  if(onFoot&&Math.hypot(av.x-pos.x,av.z-pos.z)>80){ okwEnd('You walked away from the okada.'); return; }
  if(O.stage==='board'){ if(onOkada){ okwNewPax()||(O.stage='find'); } return; }
  if(O.stage==='find'){ if(onOkada&&okwNewPax()) return; return; }
  const X=O.pax; if(!X) { O.stage='find'; return; }
  $('race').style.display='block'; $('raceTime').textContent=money(O.earn); $('raceCp').textContent=O.stage==='pickup'?'Okada: pick up the passenger':'Okada: take them to '+O.dest.label;
  if(O.stage==='pickup'){ X.P.anim(0,dt); if((X.wave-=dt)<=0&&Math.hypot(X.x-pos.x,X.z-pos.z)<25){ X.wave=4; X.P.gesture&&X.P.gesture('Wave',1.2); }
    if(onOkada&&Math.hypot(X.x-pos.x,X.z-pos.z)<5&&speedAbs<2.5){ player.body.add(X.P.g); X.P.g.rotation.set(0,0,0); X.on=true;
      const d=pavementSpot(pos.x,pos.z,220,650,okadaOK); if(!d){ okwDropPax(false); O.stage='find'; return; }
      d.label=ekoPlaceAt(d.x,d.z)||'the stop'; O.dest=d; O.d0=Math.hypot(d.x-pos.x,d.z-pos.z); O.t0=O.t; O.stage='ride'; setWaypoint(d.x,d.z,d.label,true); showToast('Passenger on. Take them to '+d.label+'.',2200); } return; }
  if(O.stage==='ride'){ if(X.P.g.parent===player.body){ try{ chRest(X.P); X.P.anim(0,dt); if(!chSeat(X.P,SEATS.hondaPax)) X.P.g.position.set(0,0.4,-0.7); }catch(e){ X.P.g.position.set(0,0.4,-0.7); } }
    if(!onOkada) return;
    if(Math.hypot(O.dest.x-pos.x,O.dest.z-pos.z)<7&&speedAbs<2.5){ const fare=NGN(Math.round((500+O.d0*3)/100)*100), quick=O.t-O.t0<O.d0/9+20, tip=quick?NGN(500):0;
      okwDropPax(true); O.earn+=fare+tip; O.trips++; EPLAY.trips++; addCash(fare+tip,tip?'Fare and a tip':'Fare'); clearWaypoint(); O.stage='find'; saveSoon(); } } }

// ---------- market errands ----------
// prices in naira
const ERR_GOODS={'Isale Market':[['ankara fabric',15000],['lace',25000],['thread and buttons',1500],['a bag of rice',20000],['palm oil',3000],['crayfish',2000],['tomatoes',2000],['scotch bonnet pepper',1000]],
  'Oyingbo Market':[['tomatoes',2000],['onions',1500],['scotch bonnet pepper',1000],['yam',4000],['garri',3000],['palm oil',3000],['plantain',2000],['smoked fish',5000]]};
const ERR_GIVER={'Isale Market':'Mama Titi','Oyingbo Market':'Mama Ngozi'};
let ERR=null; const ERR_NPC={};
function errGiverSpot(m){ const L=LANDMARKS.find(l=>l.n===m); return L?{x:L.x,z:L.z+L.d/2-2,h:0}:null; }
function errStart(m){ if(busy()) return; if(ERR){ showToast('Finish the shopping you already have',1600); return; } closeDialog();
  const sheds=EKO_MSHEDS.filter(s=>s.m===m); if(sheds.length<3){ showToast('The market is quiet today',1600); return; }
  const G=ERR_GOODS[m].slice().sort(()=>Math.random()-0.5).slice(0,3), used=new Set();
  ERR={m,items:G.map(([n,p])=>{ let s; do{ s=sheds[Math.floor(Math.random()*sheds.length)]; } while(used.has(s)&&used.size<sheds.length); used.add(s); return {n,p:NGN(p),s}; }),i:0};
  errMark(); showToast('Errand for '+ERR_GIVER[m]+': '+ERR.items.map(q=>q.n).join(', ')+'.',3200); }
function errMark(){ const q=ERR.items[ERR.i]; if(q){ setWaypoint(q.s.x,q.s.z+q.s.d/2+0.8,q.n,true); ERR_BUY.x=q.s.x; ERR_BUY.z=q.s.z+q.s.d/2+0.8; } else { const g=errGiverSpot(ERR.m); setWaypoint(g.x,g.z,ERR_GIVER[ERR.m],true); } }
const ERR_BUY={x:0,z:0,r:3.2,label:()=>{ const q=ERR&&ERR.items[ERR.i]; return q?'Buy '+q.n+', '+money(q.p):''; },cond:()=>!!(ERR&&ERR.items[ERR.i]),act:()=>{ const q=ERR.items[ERR.i]; if(spend(q.p)){ ERR.i++; showToast('Bought '+q.n+(ERR.items[ERR.i]?'. Next: '+ERR.items[ERR.i].n:'. Take it all back to '+ERR_GIVER[ERR.m]),2200); errMark(); } }};
function errGiverInter(m){ const g=errGiverSpot(m); if(!g) return; addInter({x:g.x,z:g.z,r:2.6,label:()=>ERR&&ERR.m===m&&ERR.i>=ERR.items.length?'Hand over the shopping':'Talk to '+ERR_GIVER[m],cond:()=>onFoot,act:()=>{
    if(ERR&&ERR.m===m&&ERR.i>=ERR.items.length){ const cost=ERR.items.reduce((s,q)=>s+q.p,0); ERR=null; clearWaypoint(); EPLAY.errands++; sfx.cp(); addCash(cost+NGN(5000),'Errand done: paid back, plus'); saveSoon(); return; }
    if(ERR&&ERR.m===m){ showToast('Still to buy: '+ERR.items.slice(ERR.i).map(q=>q.n).join(', '),2200); return; }
    openDialog(ERR_GIVER[m]+'’s errand','Buy three things for her in '+m+' and bring them back. You pay at the stalls; she pays you back, plus '+money(NGN(5000))+'.',[{label:'Do the errand',act:()=>errStart(m)},{label:'Not now',act:closeDialog}]); }}); }
function errNpcTick(){ for(const m in ERR_GIVER){ const g=errGiverSpot(m); if(!g) continue; const d=Math.hypot(g.x-FX,g.z-FZ); let N=ERR_NPC[m];
    if(d<70&&!indoor&&!N){ const P=makePerson({model:m==='Isale Market'?'w_formal':'w_casual',tone:m==='Isale Market'?'#5c3820':'#7b4a2c'}); if(P.inst&&P.inst.mesh) P.inst.mesh.castShadow=false; P.g.position.set(g.x,0,g.z); P.g.rotation.y=Math.PI; scene.add(P.g); ERR_NPC[m]=N={P}; }
    else if(N&&(d>90||indoor)){ scene.remove(N.P.g); delete ERR_NPC[m]; N=null; }
    if(N) N.P.anim(0,0.05); } }

// ---------- football: the Ajeg community pitch ----------
const PITCH={ok:false,L:36,W:22,ball:null,mesh:null,keeper:null,game:null,cd:0,rest:0,kt:0};
function pAt(lx,lz){ const c=Math.cos(PITCH.ry), s=Math.sin(PITCH.ry); return [PITCH.x+lx*c+lz*s, PITCH.z-lx*s+lz*c]; }
function pLocal(wx,wz){ const c=Math.cos(PITCH.ry), s=Math.sin(PITCH.ry), dx=wx-PITCH.x, dz=wz-PITCH.z; return [dx*c-dz*s, dx*s+dz*c]; }
function ekoPitch(){ if(!NEWLOOK) return; const tries=[['ajegunle',36,22],['ajegunle',30,18],['surulere',36,22],['agege',30,18]];
  for(const [id,L,W] of tries){ const d=DIST_BY_ID[id]; if(!d) continue; const cx=(d.x0+d.x1)/2, cz=(d.z0+d.z1)/2, C=[];
    for(let z=d.z0+30;z<d.z1-30;z+=4) for(let x=d.x0+30;x<d.x1-30;x+=4) C.push([x,z,Math.hypot(x-cx,z-cz)]); C.sort((a,b)=>a[2]-b[2]);
    for(const [x,z] of C) for(const ry of [0,Math.PI/2]){ const side=ry!==0, hw=(side?W:L)/2+2, hd=(side?L:W)/2+2; if(!ekoFree(x-hw,z-hd,x+hw,z+hd,0.5)) continue;
      Object.assign(PITCH,{ok:true,x,z,ry,L,W,district:d.name}); occ(x,z,2*hw,2*hd,0);
      const bl=(lx,lz,w,dd,h)=>{ const [bx,bz]=pAt(lx,lz); blockerC(bx,bz,side?dd:w,side?w:dd,h); };
      for(const sx of [-1,1]) for(const sz of [-1,1]) bl(sx*(L/2),sz*2.5,0.14,0.14,2.3);                 // goalposts
      for(const sz of [-1,1]) bl(0,sz*(W/2+0.9),L*0.6,0.12,0.8);                                          // boards along the sides
      lgAddF({t:'fn',x,z,fn:B=>pitchDraw(B)}); return; } } }
function pitchDraw(B){ const {L,W,ry}=PITCH, lo=quality==='low', P=(c,lx,y0,lz,w,h,d)=>{ const [x,z]=pAt(lx,lz); pb(B,'lam',c,x,y0,z,w,h,d,ry); };
  P('#a5714a',0,-0.02,0,L+4,0.05,W+4);                                                                       // laterite
  P('#7c8a46',0,0.02,0,L-2,0.02,W-4);                                                                         // worn grass in the middle
  const line=(lx,lz,w,d)=>P('#efece4',lx,0.035,lz,w,0.02,d);
  line(0,-W/2,L,0.12); line(0,W/2,L,0.12); line(-L/2,0,0.12,W); line(L/2,0,0.12,W); line(0,0,0.12,W);
  for(let k=0;k<12;k++){ const a=k/12*Math.PI*2, r=3; line(Math.cos(a)*r,Math.sin(a)*r,0.9,0.12); }
  for(const sx of [-1,1]){ line(sx*(L/2-4),0,0.12,10); line(sx*(L/2-2),-5,4,0.12); line(sx*(L/2-2),5,4,0.12);
    for(const sz of [-1,1]) P('#f2f2f2',sx*L/2,0,sz*2.5,0.12,2.25,0.12); P('#f2f2f2',sx*L/2,2.2,0,0.12,0.12,5.12);       // posts and bar
    if(!lo){ for(const sz of [-1,1]) P('#8a8a86',sx*(L/2+1),0,sz*2.5,0.06,1.5,0.06); P('#bdbdb6',sx*(L/2+0.5),1.9,0,1.0,0.03,5); } }   // net frame
  for(const sz of [-1,1]) for(let k=-2;k<=2;k++) P(['#1f6b3a','#c8102e','#f4d03f','#2e6da4','#e8e6e0'][(k+2+(sz>0?2:0))%5],k*L*0.12,0,sz*(W/2+0.9),L*0.115,0.8,0.1);   // painted boards
  // people watching from a bench, and the sign
  { const [bx,bz]=pAt(-4,-(W/2+2)); folkBench(B,bx,bz,ry,6); for(let q=0;q<4;q++){ const h=mdlHash(bx+q,bz); if(lo&&q>1) break; const [fx,fz]=pAt(-6.2+q*1.4,-(W/2+2)); folkPut(B,h>0.7?'cheer':'bench',fx,fz,ry,h); } }
  { const [sx,sz]=pAt(L/2-4,-(W/2+1.6)); pb(B,'lam','#5a4a3e',sx,0,sz,0.12,2.2,0.12); plSign(B,PL_HAND.length+5,sx,2.6,sz-0.05*Math.cos(ry),3.2,0.8,ry+Math.PI); } }
function pitchInit(){ if(!PITCH.ok||PITCH.mesh) return; const g=new T.IcosahedronGeometry(0.11,1), n=g.attributes.position.count, col=new Float32Array(n*3);
  for(let i=0;i<n;i+=3){ const dark=(i/3)%5===0; for(let k=0;k<3;k++){ col[(i+k)*3]=col[(i+k)*3+1]=col[(i+k)*3+2]=dark?0.12:0.96; } } g.setAttribute('color',new T.BufferAttribute(col,3));
  PITCH.mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})); PITCH.mesh.castShadow=true; scene.add(PITCH.mesh); PITCH.ball={x:0,z:0,y:0.11,vx:0,vz:0,vy:0}; }
function pitchReset(lx,lz){ const b=PITCH.ball; b.x=lx; b.z=lz; b.y=0.11; b.vx=b.vz=b.vy=0; PITCH.rest=0; }
function pitchGame(){ if(busy()) return; closeDialog(); if(!PITCH.keeper){ const P=makePerson({model:'m_casual_2',tone:'#4a2c1a'}); scene.add(P.g); PITCH.keeper={P,z:0}; }
  PITCH.game={t:60,goals:0,shots:0}; pitchReset(PITCH.L/2-11,(Math.random()-0.5)*8); showToast('60 seconds. Run into the ball to shoot; run harder for a stronger shot.',2600); }
function pitchEnd(){ const G=PITCH.game; PITCH.game=null; $('race').style.display='none'; if(PITCH.keeper){ scene.remove(PITCH.keeper.P.g); PITCH.keeper=null; }
  const best=G.goals>EPLAY.best; if(best) EPLAY.best=G.goals; EPLAY.goals+=G.goals; if(G.goals) addCash(G.goals*NGN(2000),G.goals+' goal'+(G.goals===1?'':'s')+(best?', a new best':'')); else showToast('No goals this time',1800); saveSoon(); pitchReset(0,0); }
function pitchGoal(end){ const G=PITCH.game; sfx.cp(); if(G&&end>0){ G.goals++; showToast('Goal! '+G.goals,1000); } else showToast('Goal!',1000); EPLAY.goals+=G?0:1; PITCH.rest=1.3; PITCH.after=G?'spot':'centre'; }
function pitchTick(dt){ if(!PITCH.ok) return; const d=Math.hypot(PITCH.x-FX,PITCH.z-FZ); if(d>90||indoor){ if(PITCH.mesh) PITCH.mesh.visible=false; if(PITCH.game&&d>90) pitchEnd(); return; }
  pitchInit(); const b=PITCH.ball, {L,W}=PITCH, G=PITCH.game; PITCH.mesh.visible=true; PITCH.cd-=dt;
  if(G){ G.t-=dt; $('race').style.display='block'; $('raceTime').textContent=fmtTime(Math.max(0,G.t)); $('raceCp').textContent='Shooting challenge: '+G.goals+' goal'+(G.goals===1?'':'s')+(EPLAY.best?' (best '+EPLAY.best+')':''); if(G.t<=0){ pitchEnd(); return; } }
  if(PITCH.rest>0){ PITCH.rest-=dt; if(PITCH.rest<=0){ if(PITCH.after==='spot'&&G) pitchReset(L/2-11,(Math.random()-0.5)*8); else if(PITCH.after==='centre') pitchReset(0,0); PITCH.after=null; } }
  // the kick: run into the ball
  if(onFoot&&PITCH.cd<=0&&PITCH.rest<=0){ const [px,pz]=pLocal(av.x,av.z); if(Math.hypot(px-b.x,pz-b.z)<0.75&&b.y<0.6&&av.spd>0.4){ const hl=av.h-PITCH.ry, run=av.spd>5, pw=run?6+av.spd*2.2:1.5+av.spd*1.4, a=hl+(Math.random()-0.5)*(run?0.08:0.02);
      b.vx=Math.sin(a)*pw; b.vz=Math.cos(a)*pw; b.vy=run?pw*0.16:0; PITCH.cd=0.35; PITCH.kt=0.25; sfx.tone(140,0.06,'sine',0.12,0.6); if(G) G.shots++; } }
  // flight, bounce, roll
  b.vy-=9.8*dt; b.x+=b.vx*dt; b.z+=b.vz*dt; b.y+=b.vy*dt; if(b.y<0.11){ b.y=0.11; b.vy=Math.abs(b.vy)>1.2?-b.vy*0.45:0; }
  if(b.y<=0.12){ const f=Math.exp(-0.45*dt); b.vx*=f; b.vz*=f; }
  // the keeper (shooting challenge only): watches the ball, dives toward where it is going
  if(G&&PITCH.keeper){ const K=PITCH.keeper, aim=b.vx>1?b.z+b.vz*Math.max(0,(L/2-0.5-b.x)/b.vx):b.z*0.4; if((PITCH.kt-=dt)<=0) K.z+=clamp(clamp(aim,-2.3,2.3)-K.z,-3.2*dt,3.2*dt);   // a moment to react, then a dive: corners beat him, the middle does not
    const [kx,kz]=pAt(L/2-0.5,K.z); K.P.g.position.set(kx,0,kz); const c=Math.cos(PITCH.ry), s=Math.sin(PITCH.ry); K.P.g.rotation.y=Math.atan2(-c,s); K.P.anim(Math.abs(aim-K.z)>0.3?2:0,dt);
    if(b.vx>0&&b.x>L/2-0.6&&b.x-b.vx*dt<=L/2-0.6&&Math.abs(b.z-K.z)<0.85&&b.y<2.0){ b.vx=-Math.abs(b.vx)*0.35; b.vz+=(b.z-K.z)*2; showToast('Saved!',900); PITCH.rest=1.4; PITCH.after='spot'; } }
  // goals and the edges of the pitch
  if(PITCH.rest<=0||!PITCH.after){ for(const end of [1,-1]) if(b.x*end>L/2){ if(Math.abs(b.z)<2.45&&b.y<2.2){ b.x=end*(L/2+0.5); b.vx=b.vz=0; if(!PITCH.after) pitchGoal(end); } else { b.x=end*L/2; b.vx=-b.vx*0.5; if(G&&!PITCH.after){ PITCH.rest=1.0; PITCH.after='spot'; } } } }
  if(Math.abs(b.z)>W/2+0.8){ b.z=Math.sign(b.z)*(W/2+0.8); b.vz=-b.vz*0.5; }
  if(G&&!PITCH.after&&Math.hypot(b.vx,b.vz)<0.2&&b.x>-L/2+2){ const [px,pz]=pLocal(av.x,av.z); if(Math.hypot(px-b.x,pz-b.z)>12){ PITCH.rest=0.5; PITCH.after='spot'; } }
  const [wx,wz]=pAt(b.x,b.z); PITCH.mesh.position.set(wx,b.y,wz); PITCH.mesh.rotation.x+=b.vz*dt*8; PITCH.mesh.rotation.z-=b.vx*dt*8; }

// ---------- the places, as interactions ----------
let EPLAY_INIT=false; const HAWK_BUY={x:0,z:0,r:2.4,label:()=>'Buy from the hawker',cond:()=>!!hawkNear(),act:()=>food('Hawker',efMenu(['water','gala','chips']))};
const HAWK_BUY_CAR={x:0,z:0,r:6,mode:'car',label:()=>'Buy through the window',cond:()=>!!hawkAtWindow(),act:()=>food('Hawker',efMenu(['water','gala','chips']))};
function hawkNear(){ if(typeof HAWK==='undefined') return null; for(const q of HAWK.list) if(Math.hypot(q.x-av.x,q.z-av.z)<2.4) return q; return null; }
function hawkAtWindow(){ if(typeof HAWK==='undefined') return null; for(const q of HAWK.list) if(q.st==='sell'&&q.tgt&&q.tgt.kind==='player') return q; return null; }
function ekoPlayInit(){ if(EPLAY_INIT||!TRP.parks.length) return; EPLAY_INIT=true; let n={stall:0,buka:0,shop:0,mech:0};
  for(const P of PL_PLOTS) for(const it of P.items){ const s=P.s;
    if(it.k==='stall'){ addInter({x:it.x,z:s>0?it.z-0.9:it.z+1.7,r:2.2,label:()=>{ const h=tod*24; return mdlHash(it.x,it.z)<0.35&&(h>=18||h<1)?'Buy suya':'Buy from the stall'; },act:()=>stallMenu(it)}); n.stall++; }
    else if(it.k==='cont'){ const fx=it.x, fz=it.z-s*2.0;
      if(it.sign===7){ addInter({x:fx,z:fz,r:2.6,label:()=>'Eat at the buka',act:()=>bukaMenu('Buka')}); n.buka++; }
      else if(it.sign===0){ addInter({x:fx,z:fz,r:2.6,label:()=>'Buy drinks',act:()=>food('Drinks',efMenu(['water','zobo','malt','chapman']))}); n.shop++; }
      else if(it.sign===3){ addInter({x:fx,z:fz,r:2.6,label:()=>'Buy provisions',act:()=>food('Provisions',efMenu(['bread','agoyin','biscuit','malt','water']))}); n.shop++; }
      else if(it.sign===6){ addInter({x:fx,z:fz,r:2.6,label:()=>'Buy medicine',act:()=>food('Patent medicine store',efMenu(['para','aid']))}); n.shop++; }
      else if(it.sign===1){ addInter({x:fx,z:it.z-s*3.2,r:4.5,mode:'car',label:()=>'Fix the car, '+money(NGN(20000)),cond:()=>speedAbs<2&&(carHP<100||player.wrecked),act:fixCar(NGN(20000))}); n.mech++; } }
    else if(it.k==='shed'){ addInter({x:it.x,z:it.z-s*3.5,r:6,mode:'car',label:()=>'Fix the car at the yard, '+money(NGN(50000)),cond:()=>speedAbs<2&&(carHP<100||player.wrecked),act:fixCar(NGN(50000))}); n.mech++; } }
  for(const v of EKO_VC){ const [x,z]=vcAt(v,0,v.D/2+0.6); addInter({x,z,r:3,label:()=>'Watch the match, '+money(NGN(300)),act:()=>{ if(!spend(NGN(300))) return; const T2=PL_HAND_X[v.match-PL_HAND.length][0].split(' · ')[0].split(' vs '), a=Math.floor(Math.random()*4), b=Math.floor(Math.random()*3);
    tod=(tod+45/1440)%1; av.st=1; showToast('Full time: '+T2[0]+' '+a+', '+T2[1]+' '+b+'.'+(a===b?' A draw.':''),3000); }}); }
  for(const P of TRP.parks){ if(!okadaOK(P.kx,P.kz)) continue; addInter({x:P.kx+2.5,z:P.kz,r:3,label:()=>OKW?'End okada work':'Okada work',cond:()=>onFoot,act:()=>{ if(OKW){ okwEnd(); return; }
    openDialog('Okada work, '+P.name,'Hire an okada for '+money(NGN(3000))+' and carry passengers around the mainland. Fares are paid when you drop them off. Okadas are banned on expressways, bridges and the island. Your own vehicle comes back when the shift ends.',[{label:'Hire an okada',price:NGN(3000),act:()=>okwStart(P)},{label:'Not now',act:closeDialog}]); }}); }
  addInter({x:0,z:0,r:4,label:()=>'End okada work',cond:()=>!!OKW&&onFoot&&Math.hypot(av.x-pos.x,av.z-pos.z)<4,act:()=>okwEnd(),_okw:true});
  for(const m in ERR_GIVER) errGiverInter(m);
  addInter(ERR_BUY); addInter(HAWK_BUY); addInter(HAWK_BUY_CAR);
  if(PITCH.ok){ const [x,z]=pAt(PITCH.L/2-4,-(PITCH.W/2+0.6)); addInter({x,z,r:3,label:()=>PITCH.game?'Stop the challenge':'Shooting challenge',cond:()=>onFoot,act:()=>{ if(PITCH.game){ pitchEnd(); return; }
    openDialog('Ajeg community pitch','60 seconds to score as many as you can past the keeper. Run into the ball to shoot. '+money(NGN(2000))+' a goal.'+(EPLAY.best?' Your best: '+EPLAY.best+'.':''),[{label:'Start',act:pitchGame},{label:'Not now',act:closeDialog}]); }}); }
  EPLAY_RT.counts=n; }
function ekoPlayTick(dt){ ekoPlayInit(); if((EPLAY_RT.d-=dt)<=0){ EPLAY_RT.d=1; discoverTick(); errNpcTick(); }
  const hq=hawkNear(); if(hq){ HAWK_BUY.x=av.x; HAWK_BUY.z=av.z; } const hw=hawkAtWindow(); if(hw){ HAWK_BUY_CAR.x=pos.x; HAWK_BUY_CAR.z=pos.z; }
  for(const it of INTER) if(it._okw){ it.x=pos.x; it.z=pos.z; break; }
  okwTick(dt); pitchTick(dt); }
{ const _up=updatePeds; updatePeds=function(dt){ _up(dt); if(IS_EKO) try{ ekoPlayTick(dt); }catch(e){ if(!EPLAY_RT.err){ EPLAY_RT.err=1; console.warn('[play]',e); } } }; }
// one thing at a time: okada work and the shooting challenge count as being busy, like a job or a race
{ const _b=busy; busy=function(){ if(OKW){ showToast('You’re on okada work. End it at a motor park or by the okada.',2000); return true; } if(PITCH.game){ showToast('Finish the shooting challenge first',1600); return true; } return _b(); }; }
