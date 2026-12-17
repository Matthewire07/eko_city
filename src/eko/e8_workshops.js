// Eko City: walk-in workshops.
// Workshop buildings ('work' plots in the workshop districts) get an open doorway and a painted sign over it, and you can walk in.
// There are four trades, each with one shared room built once in the interior zone, like Port Lumen's shops:
//   mechanic, tailor, carpenter and welder. The trade of each building is picked with mdlHash, never the layout rng.
// Inside: talk to the master for a short shift of fetch-and-carry jobs, paid per job, more if you are quick.
// The mechanic also fixes your car if it is parked outside; the tailor sews you an outfit (the existing outfit list).
// Open from 7:00 to 20:00. Menus and prompts are plain English; no character speech is added.
const WS_SLOT0=10;   // interior slots 10..13 (Port Lumen uses 0..9)
const WS_PAY=1500, WS_QUICK=500, WS_QUICK_T=15, WS_JOBS=5;   // naira
const WS_DOORS=[]; let WS=null, WS_RING=null;
const WS_TRADES={
  mech:{name:'Mechanic workshop',enter:'Go into the mechanic workshop',master:'mechanic',title:'Auto mechanic',sign:0,floor:'#5f5c57',wall:'#bdb6a6'},
  tailor:{name:'Tailor’s shop',enter:'Go into the tailor’s shop',master:'tailor',title:'Fashion designer',sign:1,floor:'#7a6248',wall:'#e3d5bf'},
  carp:{name:'Carpenter’s workshop',enter:'Go into the carpenter’s workshop',master:'carpenter',title:'Furniture works',sign:2,floor:'#8b7a62',wall:'#d2c3a8'},
  weld:{name:'Welder’s workshop',enter:'Go into the welder’s workshop',master:'welder',title:'Welding and iron gates',sign:3,floor:'#57544f',wall:'#aaa49a'}};
const WS_KEYS=Object.keys(WS_TRADES);
function wsTrade(h){ return h<0.4?'mech':h<0.65?'tailor':h<0.85?'carp':'weld'; }
function wsOpen(){ const h=tod*24; return h>=7&&h<20; }

// ---------- the doors: every open-fronted workshop building ----------
function wsDoors(){ for(const P of PL_PLOTS){ if(P.type!=='work'||!P.eb) continue; if(P.items.some(it=>it.k==='wall')) continue;
    const b=P.eb, s=P.s, fz=b.z-s*b.d/2, oz=fz-s*1.4;
    const clear=x=>Math.abs(x-b.x)<b.w/2-2&&!P.items.some(it=>it.k!=='tree'&&it.k!=='sign'?Math.abs(it.x-x)<2.6&&Math.abs(it.z-oz)<2.2:it.k==='sign'&&it.wall?Math.abs(it.x-x)<2.8:Math.abs(it.x-x)<1.4&&Math.abs(it.z-oz)<1.4);
    const x=[b.x,b.x-b.w/4,b.x+b.w/4].find(clear); if(x===undefined) continue;
    const t=wsTrade(mdlHash(x,fz)), D={x,fz,s,ox:x,oz,t,ry:s>0?Math.PI:0}; WS_DOORS.push(D);
    lgAddF({t:'fn',x,z:fz,fn:B=>wsDoorDraw(B,D)}); } }
function wsDoorDraw(B,D){ const {x,fz,s,ry}=D;
  pb(B,'lam','#1e1b18',x,0,fz-s*0.05,3.2,3.3,0.1);                                   // the open doorway (shutter rolled up)
  pb(B,'lam','#5a5550',x,3.3,fz-s*0.1,3.5,0.22,0.2);                                 // shutter box
  for(const k of [-1,1]) pb(B,'lam','#5a5550',x+k*1.66,0,fz-s*0.1,0.12,3.3,0.2);
  pb(B,'lam','#9a958c',x,0,fz-s*0.7,3.6,0.08,1.2);                                   // worn concrete step
  plSign(B,PL_HAND.length+PL_HAND_X.length-4+WS_TRADES[D.t].sign,x,4.05,fz-s*0.14,3.8,0.72,ry); }

// ---------- the rooms ----------
// spots: where jobs pick up and drop off; [x,z offset from the room centre, name]
const WS_SPOTS={
  mech:{car:[-3,2.9,'the car'],tools:[1,-5.4,'the tool board'],tyres:[6.5,-4.4,'the tyre stack'],drums:[-6.2,-5.3,'the oil drums'],shelf:[-7.1,2,'the parts shelf'],charger:[3.8,-5.3,'the battery charger'],bench:[6.5,-0.6,'the workbench']},
  tailor:{shelf:[-1,-5.3,'the fabric shelf'],machine:[-4.6,-0.5,'the sewing machines'],cut:[0.5,1.1,'the cutting table'],iron:[5,-5,'the ironing board'],mann:[-5,4.4,'the mannequins'],counter:[5,4.6,'the counter']},
  carp:{planks:[-5.6,-1,'the plank stack'],saw:[-1.5,-3.6,'the saw bench'],bench:[4,-4.9,'the workbench'],varnish:[6.3,0,'the varnish table'],front:[-3.6,4.6,'the finished furniture']},
  weld:{rods:[-6.2,-1,'the rod rack'],table:[0,0.2,'the welding table'],gas:[3.5,-5.2,'the gas cylinders'],grind:[6.3,-2,'the grinder'],paint:[5,4.4,'the paint corner']}};
const WS_TASKS={
  mech:[['tools','car','the spanners'],['tyres','car','a tyre'],['drums','car','engine oil'],['car','charger','the old battery'],['shelf','bench','brake pads'],['shelf','car','a fan belt'],['charger','car','a charged battery']],
  tailor:[['shelf','cut','a bolt of Ankara'],['cut','machine','the cut pieces'],['machine','iron','a sewn buba'],['iron','mann','an ironed kaftan'],['iron','counter','a finished order'],['shelf','machine','thread and buttons']],
  carp:[['planks','saw','planks'],['saw','bench','the cut wood'],['bench','varnish','a new chair'],['varnish','front','a varnished chair'],['bench','front','a stool'],['planks','bench','a board for a table top']],
  weld:[['rods','table','iron rods'],['table','grind','a gate frame'],['grind','paint','the smoothed frame'],['gas','table','a full gas cylinder'],['table','gas','an empty cylinder'],['rods','grind','flat bars']]};
const WS_MASTER={mech:[6.8,2.2,-HP],tailor:[7.6,4,-HP],carp:[2.6,3.2,Math.PI],weld:[-2.2,1.8,HP]};   // where the master stands, and which way they face
function wsRooms(){ WS_KEYS.forEach((t,i)=>{ const T_=WS_TRADES[t], I=room('ws_'+t,T_.name,WS_SLOT0+i,18,14,T_.floor,T_.wall,'lam'); I.trade=t;
    const {cx,cz}=I, bz=cz-7, lo=quality==='low', B=SB;
    pb(B,'lam','#7c766c',cx,0,bz+0.22,18,1.1,0.06); pb(B,'lam','#7c766c',cx-8.78,0,cz,0.06,1.1,14); pb(B,'lam','#7c766c',cx+8.78,0,cz,0.06,1.1,14);   // grubby lower walls
    for(const k of [-4,0,4]){ pb(B,'lam','#7a6a58',cx+k,4.7,cz,0.18,0.18,14); put('glow','box','#fff2c8',cx+k,4.5,cz-1,0.5,0.12,0.5); }   // rafters and bulbs
    if(t==='mech') wsMech(B,cx,cz,lo); else if(t==='tailor') wsTailor(B,cx,cz,lo); else if(t==='carp') wsCarp(B,cx,cz,lo); else wsWeld(B,cx,cz,lo);
    const [mx,mz,mr]=WS_MASTER[t]; if(folkOn()) folkPut(B,'stand',cx+mx,cz+mz,mr,0.37*(i+1)); else pb(B,'lam','#4a3a30',cx+mx,0,cz+mz,0.5,1.7,0.4);
    wb(cx+mx,cz+mz,0.6,0.6,2);
    addInter({where:'ws_'+t,x:cx+mx+Math.sin(mr)*1.4,z:cz+mz+Math.cos(mr)*1.4,r:1.6,label:()=>WS&&WS.t===t?'Stop helping':'Talk to the '+T_.master,act:()=>wsMasterMenu(t)}); }); }
function wsMech(B,cx,cz,lo){ const x=cx-3, z=cz-0.5;
  plCar(B,x,z,0,'#8a2b22',true); put('lam','box','#8a2b22',x,1.9,z+1.75,1.7,0.05,1.3,0,-1.0,0,B); pb(B,'lam','#2f3133',x,0.6,z+1.6,1.3,0.45,0.9); wb(x,z,2,4.5,1.6);
  pb(B,'lam','#3b2f26',cx+1,1.0,cz-6.75,3.8,1.6,0.08);                                      // tool board
  for(let k=0;k<7;k++) pb(B,'lam',k%3?'#9aa0a6':'#b03a2e',cx-0.5+k*0.5,1.25+(k%2)*0.6,cz-6.7,0.08,0.45,0.05);
  for(let k=0;k<5;k++) put('lam','cyl6','#1c1c1c',cx+6.5+(k%2)*0.2,0.14+k*0.27,cz-5.8,1.2,0.26,1.2,k,0,0,B); wb(cx+6.5,cz-5.8,1.3,1.3,2);
  if(hasMdl('drum_blue')){ mdlPut(B,'drum_blue',cx-7.6,0,cz-6.1,0.4); mdlPut(B,'drum_red',cx-7.6,0,cz-5.1,1.3); } else for(const dz of [-6.1,-5.1]) put('lam','cyl6','#2e6da4',cx-7.6,0.45,cz+dz,0.6,0.9,0.6,0,0,0,B);
  wb(cx-7.6,cz-5.6,0.8,1.8,2);
  pb(B,'lam','#5a4a3e',cx-8.4,0,cz+2,0.8,2.2,3); if(!lo) for(let k=0;k<6;k++) pb(B,'lam',['#c0392b','#d6a42b','#2e6da4'][k%3],cx-8.3,0.5+Math.floor(k/3)*0.8,cz+1+(k%3)*1,0.5,0.3,0.6); wb(cx-8.4,cz+2,0.8,3,2.5);
  pb(B,'lam','#3a3a3a',cx+3.8,0,cz-6.4,0.9,0.8,0.6); put('glow','box','#7dff6a',cx+3.8,0.65,cz-6.08,0.2,0.1,0.02); wb(cx+3.8,cz-6.4,0.9,0.6,1);
  pb(B,'lam','#6a5a4a',cx+8.1,0,cz-0.6,1.1,0.95,3.4); pb(B,'lam','#4d5257',cx+7.9,0.95,cz-1.2,0.3,0.3,0.3); wb(cx+8.1,cz-0.6,1.1,3.4,1);
  if(folkOn()){ pb(B,'lam','#3b3530',cx-4.6,0,cz+1.4,0.32,0.3,0.32); folkPut(B,'squat',cx-4.6,cz+1.4,HP,0.61); } }
function wsTailor(B,cx,cz,lo){ const A=['#d94f30','#f2c14e','#1f6b3a','#2e6da4','#8e2a6b','#e67e22','#0f6b4f','#c8102e','#6d4c8a','#f4d03f'];
  pb(B,'lam','#6b4a33',cx-1,0,cz-6.5,5.2,2.6,0.7); wb(cx-1,cz-6.5,5.2,0.8,2.6);                              // fabric shelf
  for(let r=0;r<3;r++) for(let k=0;k<(lo?4:8);k++) pb(B,'lam',A[(r*3+k)%A.length],cx-3.2+k*(lo?1.1:0.58),0.25+r*0.8,cz-6.1,lo?0.9:0.48,0.55,0.3);
  for(const dz of [-2,1]){ pb(B,'lam','#7a5a3e',cx-6,0,cz+dz,1.0,0.78,1.4); pb(B,'lam','#2b2b2b',cx-6,0.78,cz+dz,0.35,0.35,0.6); pb(B,'lam',A[(dz+5)%A.length],cx-5.7,0.79,cz+dz+0.2,0.5,0.03,0.6); wb(cx-6,cz+dz,1,1.4,1);
    if(folkOn()){ folkSeat(B,cx-7.1,cz+dz); folkPut(B,'stool',cx-7.1,cz+dz,HP,0.2+dz*0.1); } }
  pb(B,'lam','#8b6a4a',cx+0.5,0,cz-0.5,3.2,0.85,1.6); pb(B,'lam','#f2c14e',cx+0.2,0.85,cz-0.5,1.8,0.02,1.1); pb(B,'lam','#e8e6e0',cx+1.5,0.86,cz-0.2,0.3,0.02,0.05); wb(cx+0.5,cz-0.5,3.2,1.6,1);
  pb(B,'lam','#d9d4cc',cx+6.5,0.8,cz-6.2,2.4,0.06,0.7); for(const k of [-1,1]) pb(B,'lam','#6a6a6a',cx+6.5+k*0.9,0,cz-6.2,0.06,0.8,0.5); pb(B,'lam','#3a3a3a',cx+7.2,0.86,cz-6.2,0.25,0.15,0.4); wb(cx+6.5,cz-6.2,2.4,0.7,1);
  for(const k of [0,1]){ const x=cx-7.2+k*1.5, z=cz+5.2; put('lam','cyl','#5a4a3e',x,0.6,z,0.08,1.2,0.08,0,0,0,B); pb(B,'lam',A[k*4+1],x,1.2,z,0.6,0.9,0.35); put('lam','ico0','#3a2a20',x,2.25,z,0.25,0.3,0.25,0,0,0,B); pb(B,'lam',A[k*4+1],x,0.55,z,0.55,0.65,0.3); wb(x,z,0.7,0.5,2); }
  pb(B,'lam','#7a5c3f',cx+6.5,0,cz+4,1.0,1.0,3); if(!lo) for(let k=0;k<3;k++) pb(B,'lam',A[k+5],cx+6.4,1.0,cz+3.1+k*0.9,0.5,0.35,0.5); wb(cx+6.5,cz+4,1,3,1.2);
  pb(B,'lam','#9aa0a6',cx+2,1.9,cz+6.2,3.6,0.05,0.05); if(!lo) for(let k=0;k<6;k++) pb(B,'lam',A[(k*3)%A.length],cx+0.6+k*0.55,0.9,cz+6.2,0.4,1.0,0.12); }
function wsCarp(B,cx,cz,lo){ const W='#c49a6c';
  for(let k=0;k<(lo?3:6);k++) pb(B,'lam',k%2?W:'#b4885a',cx-7.2+(k%3)*0.45,Math.floor(k/3)*0.14,cz-1,0.4,0.12,4.6); pb(B,'lam',W,cx-7.6,0,cz-1,0.3,0.3,0.3); wb(cx-7.1,cz-1,1.5,4.6,1);
  pb(B,'lam','#6a5a4a',cx-1.5,0,cz-5,2.6,0.9,1.4); put('lam','cyl24','#b9bfc7',cx-1.5,1.0,cz-5,0.6,0.03,0.6,0,0,HP,B); pb(B,'lam',W,cx-2.3,0.9,cz-5,1.2,0.05,0.6); wb(cx-1.5,cz-5,2.6,1.4,1);
  pb(B,'lam','#7a5a3e',cx+4,0,cz-6.4,3.6,0.9,1.0); pb(B,'lam','#4d5257',cx+3,0.9,cz-6.4,0.25,0.12,0.6); pb(B,'lam',W,cx+4.6,0.9,cz-6.3,1.4,0.04,0.5); wb(cx+4,cz-6.4,3.6,1,1);
  pb(B,'lam','#5a4a3e',cx+7.8,0,cz,1.2,0.85,2.4); for(let k=0;k<3;k++) put('lam','cyl6',['#7a3d1e','#a0522d','#d6a42b'][k],cx+7.8,1.0,cz-0.7+k*0.7,0.3,0.3,0.3,0,0,0,B); wb(cx+7.8,cz,1.2,2.4,1);
  // finished furniture by the door: two chairs, a stool and a bed frame
  const chair=(x,z,ry)=>{ pb(B,'lam','#8b5a2b',x,0.45,z,0.55,0.06,0.55,ry); for(const a of [-1,1]) for(const c of [-1,1]) pb(B,'lam','#6b4220',x+a*0.22,0,z+c*0.22,0.06,0.45,0.06); pb(B,'lam','#8b5a2b',x+Math.sin(ry)*-0.25,0.5,z+Math.cos(ry)*-0.25,0.55,0.55,0.06,ry); };
  chair(cx-6.6,cz+4.4,0); chair(cx-5.6,cz+4.6,0.3); pb(B,'lam','#8b5a2b',cx-4.4,0,cz+5.6,0.4,0.45,0.4); wb(cx-6,cz+4.5,2.2,1,1);
  pb(B,'lam','#8b5a2b',cx-7.4,0,cz+6,2.0,0.35,0.9); pb(B,'lam','#6b4220',cx-7.4,0,cz+6.4,2.0,1.0,0.1);
  if(!lo) for(let k=0;k<8;k++) pb(B,'lam','#d8c39a',cx-3+((k*37)%60)/10,0.005,cz-3+((k*53)%70)/10,0.8,0.01,0.6);   // sawdust
  if(folkOn()) folkPut(B,'stand',cx+4,cz-5.4,Math.PI,0.83); }
function wsWeld(B,cx,cz,lo){ const S='#4d5257';
  for(let k=0;k<(lo?3:7);k++) pb(B,'lam',k%2?'#6a6f75':'#7a5a4a',cx-7.4+(k%4)*0.18,0.1+Math.floor(k/4)*0.12,cz-1,0.08,0.08,5); pb(B,'lam','#3a3a3a',cx-7.2,0,cz-3.2,0.8,0.1,0.1); pb(B,'lam','#3a3a3a',cx-7.2,0,cz+1.2,0.8,0.1,0.1); wb(cx-7.2,cz-1,1,5,1);
  pb(B,'lam',S,cx,0,cz-1.4,3,0.85,1.6); for(let k=0;k<4;k++) pb(B,'lam','#2f3133',cx-1+k*0.6,0.86,cz-1.4,0.05,0.05,1.4); put('glow','box','#cfe8ff',cx+0.6,0.95,cz-1.3,0.12,0.12,0.12); wb(cx,cz-1.4,3,1.6,1);
  for(const [dx,c] of [[3.1,'#2f6b3a'],[3.9,'#b03a2e']]) put('lam','cyl6',c,cx+dx,0.7,cz-6.3,0.45,1.4,0.45,0,0,0,B); wb(cx+3.5,cz-6.3,1.4,0.6,2);
  pb(B,'lam','#6a5a4a',cx+7.8,0,cz-2,1.2,0.9,1.6); pb(B,'lam','#2e6da4',cx+7.7,0.9,cz-2.2,0.35,0.3,0.35); wb(cx+7.8,cz-2,1.2,1.6,1);
  const gate=(x,z,ry,c)=>{ for(const a of [-1,1]) pb(B,'lam',c,x+a*Math.cos(ry)*1.2,0,z-a*Math.sin(ry)*1.2,0.08,2.1,0.08,ry); pb(B,'lam',c,x,2.0,z,2.4,0.08,0.08,ry); pb(B,'lam',c,x,0.05,z,2.4,0.08,0.08,ry);
    if(!lo) for(let k=-3;k<=3;k++) pb(B,'lam',c,x+k*0.32*Math.cos(ry),0.1,z-k*0.32*Math.sin(ry),0.05,1.9,0.05,ry); };
  gate(cx-3.6,cz-6.5,0,'#2b2b2b'); gate(cx-0.6,cz-6.5,0,'#6a6f75'); wb(cx-2.1,cz-6.5,5.6,0.4,2.2);
  gate(cx+7.2,cz+5.2,HP,'#2e5f8a'); pb(B,'lam','#7a7a7a',cx+6,0,cz+6,1,0.02,1.4); for(let k=0;k<3;k++) put('lam','cyl6',['#2e5f8a','#2b2b2b','#c0392b'][k],cx+5.6+k*0.4,0.18,cz+6.2,0.28,0.36,0.28,0,0,0,B); wb(cx+7.2,cz+5.2,0.4,2.6,2.2);
  if(folkOn()) folkPut(B,'stand',cx+0.2,cz-2.6,0,0.44); }

// ---------- going in ----------
function wsEnter(D){ if(!wsOpen()){ showToast('Closed for the night. Workshops open from 7:00 to 20:00.',2000); return; }
  const I=INTERIORS['ws_'+D.t]; WS_LAST=D;   // like enterInterior, but the door is this building's (SHOP_DOORS is for the map's shop icons)
  fade(()=>{ outdoorReturn={x:D.ox,z:D.oz,h:Math.atan2(0,-D.s)}; indoor=I; av.x=I.spawn.x; av.z=I.spawn.z; av.h=I.spawn.h; av.y=0; av.spd=0; av.vy=0; av.ground=true; setFocus(); snapAvatarCam(); $('mini').style.visibility='hidden'; $('place').textContent=I.name; }); }
let WS_LAST=null;
function wsInit(){ for(const D of WS_DOORS) addInter({x:D.ox,z:D.oz,r:2.2,cond:()=>onFoot,label:()=>WS_TRADES[D.t].enter,act:()=>wsEnter(D)}); addInter(WS_INTER); }
function ekoWorkshops(){ if(!NEWLOOK) return; wsRooms(); wsDoors(); wsInit(); }

// ---------- the master: fix, sew or help out ----------
function wsCarNear(){ return WS_LAST&&state.owned[state.car]&&!(typeof OKW!=='undefined'&&OKW)&&Math.hypot(pos.x-WS_LAST.ox,pos.z-WS_LAST.oz)<40; }
function wsMasterMenu(t){ if(WS&&WS.t===t){ openDialog(WS_TRADES[t].title,'Stop now? You’re paid for the jobs you’ve finished.',[{label:'Stop helping',act:()=>{ closeDialog(); wsEnd(false); }},{label:'Keep going',act:closeDialog}]); return; }
  const T_=WS_TRADES[t], o=[], help={label:'Help out ('+WS_JOBS+' jobs)',act:()=>{ closeDialog(); wsStart(t); }};
  if(t==='mech'){ const hurt=carHP<100||player.wrecked;
    if(hurt&&wsCarNear()) o.push({label:'Fix my car (parked outside), '+money(NGN(40000)),price:NGN(40000),act:()=>{ closeDialog(); fixCar(NGN(40000))(); }}); }
  if(t==='tailor') o.push({label:'Get an outfit sewn',act:wsSew});
  o.push(help,{label:'Not now',act:closeDialog});
  const msg={mech:'The mechanic is busy with a car and could use a hand.',tailor:'Fabric everywhere, two machines running. The tailor sews outfits to order and could use a hand with the work.',
    carp:'The carpenter is finishing a set of chairs and could use a hand.',weld:'The welder is building a gate and could use a hand.'}[t];
  openDialog(T_.title,msg+' '+money(NGN(WS_PAY))+' a job, '+money(NGN(WS_QUICK))+' more if you’re quick.'+(t==='mech'&&(carHP<100||player.wrecked)&&!wsCarNear()?' Park your car outside to get it fixed.':''),o); }
function wsSew(){ const so=state.outfit, g=(so.model||'m_casual_hoodie')[0], keys=Object.keys(CHAR_INFO).filter(k=>k[0]===g);
  const o=keys.map(k=>({label:CHAR_INFO[k]+(so.model===k?' (wearing)':''),price:so.model===k?null:OUTFIT_PRICE[k],act:()=>{ if(so.model===k) return; if(spend(OUTFIT_PRICE[k])){ so.model=k; av.p.set(so); attachWeapon(av.p,curW); showToast('Sewn and fitted: '+CHAR_INFO[k],1800); wsSew(); } }}));
  o.push({label:'Done',act:closeDialog}); openDialog('Fashion designer','Pick an outfit. It’s sewn while you wait and you change into it right away.',o); }

// ---------- a shift: fetch and carry ----------
const WS_INTER={where:'',x:0,z:0,r:1.3,label:()=>WS?(WS.carry?'Put down '+WS.job[2]:'Pick up '+WS.job[2]):'',cond:()=>!!WS&&indoor&&indoor.id===WS_INTER.where,act:()=>wsStep()};
function wsSpot(k){ const I=INTERIORS['ws_'+WS.t], s=WS_SPOTS[WS.t][k]; return [I.cx+s[0],I.cz+s[1],s[2]]; }
function wsStart(t){ if(busy()) return; const L=WS_TASKS[t].slice(); for(let i=L.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
  WS={t,list:L.slice(0,WS_JOBS),i:0,carry:false,tt:0,pay:0,quick:0}; WS_INTER.where='ws_'+t; wsNext(); }
function wsNext(){ WS.job=WS.list[WS.i]; WS.carry=false; WS.tt=0; wsAim(); }
function wsAim(){ const [x,z]=wsSpot(WS.carry?WS.job[1]:WS.job[0]); WS_INTER.x=x; WS_INTER.z=z;
  if(!WS_RING){ WS_RING=new T.Mesh(new T.RingGeometry(0.55,0.75,32),new T.MeshBasicMaterial({color:'#f6d743',transparent:true,opacity:0.85,depthWrite:false})); WS_RING.rotation.x=-HP; scene.add(WS_RING); }
  WS_RING.position.set(x,0.04,z); WS_RING.visible=true; wsHUD(); }
function wsHUD(){ const j=WS.job, from=wsSpot(j[0])[2], to=wsSpot(j[1])[2];
  transitHUD('Job '+(WS.i+1)+' of '+WS.list.length+' · '+money(NGN(WS.pay)),WS.carry?'Take '+j[2]+' to '+to:'Get '+j[2]+' from '+from); }
function wsStep(){ if(!WS) return; if(!WS.carry){ WS.carry=true; sfx.beep&&sfx.beep(660); wsAim(); return; }
  const q=WS.tt<=WS_QUICK_T, p=WS_PAY+(q?WS_QUICK:0); WS.pay+=p; if(q) WS.quick++; sfx.cp(); showToast('Done'+(q?', and quick':'')+'. +'+money(NGN(p)),1200);
  if(++WS.i>=WS.list.length){ wsEnd(true); return; } wsNext(); }
function wsEnd(all){ const W=WS; WS=null; if(WS_RING) WS_RING.visible=false; $('race').style.display='none'; hideHUD(); if(!W) return;
  if(W.pay>0){ addCash(NGN(W.pay),'Workshop pay'); EPLAY.ws=(EPLAY.ws||0)+1; }
  showToast(all?'All '+W.list.length+' jobs done. Paid '+money(NGN(W.pay))+(W.quick?' ('+W.quick+' quick).':'.'):W.pay?'Paid '+money(NGN(W.pay))+' for '+W.i+' job'+(W.i===1?'':'s')+'.':'You stopped before finishing a job. No pay.',2600); }
function wsTick(dt){ if(!WS) return; WS.tt+=dt; if(!indoor||indoor.id!=='ws_'+WS.t){ wsEnd(false); return; }
  if(WS_RING) WS_RING.material.opacity=0.6+0.3*Math.sin(simTime*5); }
{ const _up=updatePeds; updatePeds=function(dt){ _up(dt); if(IS_EKO) try{ wsTick(dt); }catch(e){ console.warn('[workshop]',e); WS=null; } }; }
{ const _b=busy; busy=function(){ if(WS){ showToast('You’re helping in the workshop. Finish or stop first.',1800); return true; } return _b(); }; }
