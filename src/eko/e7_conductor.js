// =====================================================================
// Eko City: danfo conductor work
//  - At a motor park, "Work as the conductor" on the waiting danfo, to the park you choose.
//  - Loading: call the route; passengers walk over and board. The danfo leaves when it is full, or after a while.
//  - On the way: the danfo stops where people are waiting. When a passenger shouts "Owa o!", tell the driver to stop
//    (miss it and they get down further on, unhappy, with no tip). Collect every fare, and give the right change when
//    someone pays with a big note. Anyone who gets down before paying is a lost fare.
//  - At the end the driver keeps the rest; you take 40% of the fares collected, plus tips.
// Menus and prompts are plain English. The only words people say are lines already in the game
// (the park calls in TR_CALLS, and "Owa o!").
// =====================================================================
const CND_SEATS=14, CND_SHARE=0.4;
let CND=null;
const CND_VIS=[];   // people walking to or from the danfo, and people waiting at stops (a few at a time)
function cndFareN(m){ return 300+200*Math.ceil(Math.max(1,m)/1000); }   // naira, by distance, like the park fares
function cndPerson(x,z,h){ const P=makePerson({model:PED_POOL[Math.floor(Math.random()*PED_POOL.length)]}); if(P.inst&&P.inst.mesh) P.inst.mesh.castShadow=false;
  P.g.position.set(x,footY(x,z),z); P.g.rotation.y=h; scene.add(P.g); return P; }
function cndVis(P,o){ const v=Object.assign({P,t:0},o); CND_VIS.push(v); return v; }
function cndClearVis(){ for(const v of CND_VIS) scene.remove(v.P.g); CND_VIS.length=0; }

// the park's conductor: the usual menu, plus the job
trParkDialog=function(P){ const D=TRP.wait[P.idx]; if(!D){ showToast('A danfo is coming. Wait small.',1800); return; }
  const routes=TRP.parks.filter(Q=>Q!==P&&trRoute(P,Q));
  const opts=routes.map(Q=>({label:Q.name+', '+money(trFare(P,Q)),act:()=>{ const f=trFare(P,Q); if(!spend(f)) return; closeDialog(); trDepart(P,Q,false); }}));
  opts.push({label:'Doze off on the way (skip the ride)',act:()=>openDialog('Conductor','Where you dey go? Pay first.',routes.map(Q=>({label:Q.name+', '+money(trFare(P,Q)),act:()=>{ if(!spend(trFare(P,Q))) return; closeDialog(); trDepart(P,Q,true); }})).concat([{label:'Not now',act:closeDialog}]))});
  opts.push({label:'Work as the conductor',act:()=>cndOffer(P,routes)});
  opts.push({label:'Not now',act:closeDialog});
  openDialog('Conductor','Enter, enter! Where you dey go? Pay before we move.',opts); };
function cndOffer(P,routes){
  openDialog('Work as the conductor','Call passengers, collect every fare and give the right change, and tell the driver when someone wants to get down. At the end the driver keeps the rest; you take '+Math.round(CND_SHARE*100)+'% of the fares, plus tips. Which route?',
    routes.map(Q=>({label:'To '+Q.name+' (about '+(trRoute(P,Q).L/1000).toFixed(1)+' km)',act:()=>cndStart(P,Q)})).concat([{label:'Not now',act:closeDialog}])); }

function cndStart(P,Q){ if(busy()) return; if(typeof wanted!=='undefined'&&wanted>0){ showToast('Lose the police first',1600); return; }
  const D=TRP.wait[P.idx], R=trRoute(P,Q); if(!D||!R){ closeDialog(); showToast('No danfo going there now',1600); return; }
  // stops along the way: about every 300 m, not on bridges or expressways, not right at either end
  const L=trPathLen(R.path), cum=[], stops=[]; let S=0, last=0;
  R.path.forEach((p,k)=>{ cum.push(S); const E=RG.E[p.e], mid=S+E.len/2;
    if(k>0&&k<R.path.length-1&&E.len>50&&E.cls!=='exp'&&!E.br&&mid-last>300&&mid>150&&L-mid>150&&stops.length<8){ const o={x:0,z:0}; rgPt(E,p.dir,E.len/2,E.w/2+1.3,o);
      if(!insideBlocker(o.x,o.z,1)&&!(isWater(o.x,o.z)&&!bridgeAt(o.x,o.z))){ stops.push({k,s:E.len/2,S:mid,x:o.x,z:o.z,h:Math.atan2(E.uz*p.dir,-E.ux*p.dir),name:placeName(o.x,o.z),
        wait:Math.random()<0.75?1+Math.floor(Math.random()*3):0,req:false,armed:false,done:false,ppl:null}); last=mid; } }
    S+=E.len; });
  CND={P,Q,D,R,L,cum,stops,stage:'load',pax:[],pouch:0,tips:0,lost:0,complaints:0,loadT:0,callT:0,spawnT:1.5,owa:null};
  trBoard(D,'You’re the conductor to '+Q.name+'. Call passengers; the danfo leaves when it’s full.'); RIDE.cnd=true; }

// a passenger's trip: where they get down (a stop index, or -1 for the park at the end) and the fare for it
function cndPax(fromS){ const ahead=CND.stops.map((s,i)=>i).filter(i=>CND.stops[i].S>fromS+120); const dest=ahead.length&&Math.random()<0.55?ahead[Math.floor(Math.random()*ahead.length)]:-1;
  const toS=dest>=0?CND.stops[dest].S:CND.L; return {dest,fareN:cndFareN(toS-fromS),paid:false,big:Math.random()<0.3,want:false,ack:false,angry:false}; }
function cndBusS(){ const D=CND.D; return D.route?CND.cum[Math.min(D.route.k,CND.cum.length-1)]+D.s:0; }
function cndNext(){ const S=cndBusS(); for(let i=0;i<CND.stops.length;i++){ const st=CND.stops[i]; if(!st.done&&st.S>S-0.5) return i; } return -1; }

// ---- the action button while you work ----
function cndLabel(){ const C=CND; if(C.stage==='load') return 'Call passengers ('+C.pax.length+'/'+CND_SEATS+')';
  if(C.owa) return 'Tell the driver: stop at '+C.stops[C.owa.i].name;
  const u=C.pax.filter(p=>!p.paid).length; if(u) return 'Collect a fare ('+u+' to pay)';
  return 'Get down (stop working)'; }
function cndAct(){ const C=CND; sfx.tone(880,0.08,'square',0.05);
  if(C.stage==='load'){ if(simTime<C.callT) return; C.callT=simTime+1.4; C.spawnT=Math.min(C.spawnT,0.3);
    say({key:'me',fn:()=>({x:C.D.vis.x,y:2.9,z:C.D.vis.z})},pick(TR_CALLS).split('{d}').join(C.Q.name),2.2); return; }
  if(C.owa){ const st=C.stops[C.owa.i]; st.req=true; for(const p of C.pax) if(p.dest===C.owa.i) p.ack=true; C.owa=null; showToast('The driver will stop at '+st.name,1600); return; }
  const p=C.pax.find(q=>!q.paid);
  if(p){ if(!p.big){ p.paid=true; C.pouch+=p.fareN; sfx.coin(); showToast('Fare: '+money(NGN(p.fareN)),1000); return; }
    const note=p.fareN<1000?1000:2000, ok=note-p.fareN, alt=ok>200?[ok-200,ok+200]:[ok+200,ok+400], ch=[ok,...alt].sort(()=>Math.random()-0.5);
    openDialog('Change','The fare is '+money(NGN(p.fareN))+'. The passenger gives you '+money(NGN(note))+'. How much change do you give?',ch.map(c=>({label:money(NGN(c)),act:()=>{ closeDialog(); p.paid=true;
      if(c===ok){ C.pouch+=p.fareN; sfx.coin(); showToast('Right change.',1200); }
      else if(c<ok){ C.pouch+=p.fareN; C.complaints++; p.angry=true; showToast('The passenger counts it and complains. You hand over the rest.',2400); }
      else { C.pouch+=p.fareN-(c-ok); showToast('You gave '+money(NGN(c-ok))+' too much.',2000); } }}))); return; }
  openDialog('Stop working?','Get down here? You keep your share of the fares collected so far.',[{label:'Get down',act:()=>{ closeDialog(); RIDE.req=true; C.quit=true; }},{label:'Stay on',act:closeDialog}]); }
{ const _l=RIDE_INTER.label, _a=RIDE_INTER.act;
  RIDE_INTER.label=()=>RIDE&&RIDE.cnd&&CND?cndLabel():_l();
  RIDE_INTER.act=()=>{ if(RIDE&&RIDE.cnd&&CND) return cndAct(); return _a(); }; }

// ---- every frame ----
function cndTick(dt){ const C=CND, D=C.D;
  // the ride has ended (arrived, or you got down)
  if(!RIDE||RIDE.bus!==D){ cndFinish(); return; }
  RIDE.cnd=true;
  // people walking about
  for(let i=CND_VIS.length-1;i>=0;i--){ const v=CND_VIS[i]; v.t+=dt;
    if(v.tx!=null){ const dx=v.tx-v.P.g.position.x, dz=v.tz-v.P.g.position.z, d=Math.hypot(dx,dz);
      if(d<0.5||v.t>12){ if(v.then) v.then(); scene.remove(v.P.g); CND_VIS.splice(i,1); continue; }
      const st=Math.min(d,1.8*dt); v.P.g.position.x+=dx/d*st; v.P.g.position.z+=dz/d*st; v.P.g.position.y=footY(v.P.g.position.x,v.P.g.position.z); v.P.g.rotation.y=Math.atan2(dx,dz); v.P.anim(1.8,dt); }
    else v.P.anim(0,dt); }
  if(C.stage==='load'){ C.loadT+=dt; C.spawnT-=dt;
    const coming=CND_VIS.filter(v=>v.board).length;
    if(C.spawnT<=0&&C.pax.length+coming<CND_SEATS&&coming<4){ C.spawnT=R1(1.5,3);
      const P=C.P, E=P.E, side=Math.random()<0.5?-1:1, a={x:0,z:0}, b={x:0,z:0}; rgPt(E,1,P.s+side*R1(6,11),E.w/2+1.5,a); rgPt(E,1,P.s,E.w/2+0.9,b);
      cndVis(cndPerson(a.x,a.z,0),{tx:b.x,tz:b.z,board:true,then:()=>{ if(CND&&CND.stage==='load'&&CND.pax.length<CND_SEATS) CND.pax.push(cndPax(0)); }}); }
    transitHUD('Conductor: loading','To '+C.Q.name+' · '+C.pax.length+'/'+CND_SEATS+' seats');
    const n=C.pax.length; if(n>=CND_SEATS||(n>=6&&C.loadT>30)||C.loadT>60) cndDepart(); return; }
  // on the way
  const S=cndBusS(), ni=cndNext(), st=ni>=0?C.stops[ni]:null;
  // a passenger wants to get down at the next stop
  if(st&&!C.owa&&!st.req&&st.S-S<110&&C.pax.some(p=>p.dest===ni&&!p.want)){ for(const p of C.pax) if(p.dest===ni) p.want=true; C.owa={i:ni};
    say({key:'owa',fn:()=>({x:D.vis.x,y:2.9,z:D.vis.z})},'Owa o!',1.8); showToast('A passenger wants to get down at '+st.name+'. Tell the driver.',2400); }
  // waiting people appear as the danfo gets near
  for(const [i,s] of C.stops.entries()){ if(s.done||s.ppl||!s.wait) continue; if(s.S-S<170&&s.S>S){ s.ppl=[];
      for(let q=0;q<Math.min(3,s.wait);q++){ const off=(q-1)*1.1; s.ppl.push(cndVis(cndPerson(s.x+Math.cos(s.h)*off,s.z-Math.sin(s.h)*off,s.h),{})); } } }
  if(st&&D.route&&D.route.k===st.k&&D.stopAt<0&&D.dwell<=0&&!st.armed){
    if(D.s<st.s-1&&(st.req||st.wait>0)){ st.armed=true; D.stopAt=st.s; D.kerb=true; const off=C.pax.filter(p=>p.dest===ni).length, on=Math.min(st.wait,CND_SEATS-C.pax.length+off); D.dwellFor=2.5+1.0*(off+on); }
    else if(D.s>=st.s-1||!(st.req||st.wait>0)){ st.done=true;
      const missed=C.pax.filter(p=>p.dest===ni); if(missed.length){ const later=C.stops.findIndex((q,j)=>j>ni&&!q.done); for(const p of missed){ p.dest=later; p.angry=true; p.want=false; p.ack=false; } C.complaints++; C.owa=null;
        showToast('You didn’t tell the driver. The passenger shouts and gets down further on. No tip from them.',2600); } } }
  // stopped at the stop: people get down and on
  if(st&&st.armed&&!st.done&&D.dwell>0){ st.done=true; if(C.owa&&C.owa.i===ni) C.owa=null;
    const E=RG.E[D.e], door={x:0,z:0}; rgPt(E,D.dir,D.s,D.off+1.6,door);
    for(const p of C.pax.filter(q=>q.dest===ni)){ C.pax.splice(C.pax.indexOf(p),1);
      if(!p.paid){ C.lost+=p.fareN; showToast('A passenger got down before you collected the fare',2000); } else if(!p.angry&&Math.random()<0.4) C.tips+=100;
      if(CND_VIS.length<6) cndVis(cndPerson(door.x,door.z,0),{tx:st.x+Math.sin(D.vh)*(4+Math.random()*3),tz:st.z+Math.cos(D.vh)*(4+Math.random()*3)}); }
    const on=Math.min(st.wait,CND_SEATS-C.pax.length); for(let q=0;q<on;q++) C.pax.push(cndPax(st.S));
    if(st.ppl) for(const v of st.ppl){ const k=CND_VIS.indexOf(v); if(k>=0){ scene.remove(v.P.g); CND_VIS.splice(k,1); } } st.ppl=null; st.wait=0;
    if(on) showToast(on+' passenger'+(on===1?'':'s')+' on. Collect the fares.',1600); }
  if(D.dwell<=0&&D.stopAt<0) D.kerb=false;
  // stops already passed: their waiting people go
  for(const s of C.stops) if(s.ppl&&(s.done||s.S<S-30)){ for(const v of s.ppl){ const k=CND_VIS.indexOf(v); if(k>=0){ scene.remove(v.P.g); CND_VIS.splice(k,1); } } s.ppl=null; }
  const unpaid=C.pax.filter(p=>!p.paid).length;
  transitHUD('Fares '+money(NGN(C.pouch)),'Conductor to '+C.Q.name+' · '+C.pax.length+'/'+CND_SEATS+' seats'+(unpaid?' · '+unpaid+' to pay':'')); }
function cndDepart(){ const C=CND; C.stage='ride'; for(const v of CND_VIS.filter(v=>v.board)){ scene.remove(v.P.g); CND_VIS.splice(CND_VIS.indexOf(v),1); }
  trDepart(C.P,C.Q,false,'Off to '+C.Q.name+'. Collect the fares: '+C.pax.length+' passenger'+(C.pax.length===1?'':'s')+'.'); if(RIDE){ RIDE.cnd=true; } C.D.vmax=12; }
function cndFinish(){ const C=CND; CND=null; cndClearVis(); C.D.kerb=false;
  const arrived=!C.quit&&C.stage==='ride'&&Math.hypot(av.x-C.Q.kx,av.z-C.Q.kz)<40;
  for(const p of C.pax){ if(!p.paid) C.lost+=p.fareN; else if(arrived&&!p.angry&&Math.random()<0.4) C.tips+=100; }
  const share=Math.round(C.pouch*CND_SHARE/50)*50, pay=share+C.tips;
  if(C.stage==='ride') EPLAY.cnd=(EPLAY.cnd||0)+1;
  if(pay>0) addCash(NGN(pay),'Conductor pay');
  const msg=(arrived?'Arrived at '+C.Q.name+'. ':'')+'Fares collected '+money(NGN(C.pouch))+'; the driver keeps the rest and you take '+money(NGN(share))+(C.tips?', plus '+money(NGN(C.tips))+' in tips':'')+'.'+(C.lost?' Lost fares: '+money(NGN(C.lost))+'.':'')+(C.complaints?' Complaints: '+C.complaints+'.':'');
  setTimeout(()=>showToast(msg,4200),pay>0?1600:0); $('race').style.display='none'; saveSoon(); }
{ const _ur=updateRide; updateRide=function(dt){ _ur(dt); if(CND&&IS_EKO) try{ cndTick(dt); }catch(e){ console.warn('[conductor]',e); CND=null; cndClearVis(); } }; }
{ const _b=busy; busy=function(){ if(CND){ showToast('You’re working as a conductor',1600); return true; } return _b(); }; }
