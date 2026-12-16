// ---------------- world travel (Port Lumen <-> Eko City) ----------------
// Each world is its own page. Travelling saves, shows a loading screen and opens the other page,
// so the world you leave is unloaded completely. Shared progress (cash, cars, outfits, weapons)
// goes through PROFILE_KEY; each world keeps its own save. Port Lumen's save format is unchanged.
var WORLD=window.PL_WORLD||'portlumen';
const TRAVEL_KEY='world-travel', PROFILE_KEY='shared-profile-v1', PL_TIME_KEY='portlumen-save-time', PL_PAGE_KEY='portlumen-page';
const WORLD_INFO={portlumen:{name:'Port Lumen',verb:'Flying back to Port Lumen'},eko:{name:'Eko City',verb:'Flying to Eko City',page:'eko-city.html'}};
const PROFILE_OBJ=['owned','paint','upg','outfit','weapons','ammo'];
function lsGet(k){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ console.warn('[travel] unreadable data in '+k+':',e&&e.message); return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ console.warn('[travel] could not write '+k+':',e&&e.message); return false; } }
function writeProfile(){ const p={t:Date.now(),from:WORLD,cash:state.cash,car:state.car}; for(const f of PROFILE_OBJ) p[f]=state[f]; return lsSet(PROFILE_KEY,p); }
function applyProfile(){ const p=lsGet(PROFILE_KEY); if(!p||typeof p!=='object') return false;
  if(typeof p.cash==='number'&&isFinite(p.cash)) state.cash=p.cash;
  for(const f of PROFILE_OBJ) if(p[f]&&typeof p[f]==='object'&&state[f]) Object.assign(state[f],p[f]);
  if(p.car&&state.owned[p.car]) state.car=p.car; return true; }
function travelRecord(){ const r=lsGet(TRAVEL_KEY); return r&&typeof r==='object'&&Date.now()-(r.t||0)<10*60*1000?r:null; }
function pageFor(to){ if(to==='portlumen'){ const p=lsGet(PL_PAGE_KEY); return typeof p==='string'&&/^[\w.-]+\.html?$/.test(p)?p:'index.html'; } return WORLD_INFO[to].page; }
function travelScreen(to,msg){ const d=document.createElement('div'); d.className='loading'; d.id='travelScreen'; d.style.zIndex=30;
  d.innerHTML='<h1></h1><p></p><div class="lbar"><i style="width:35%"></i></div>'; d.querySelector('h1').textContent=WORLD_INFO[to].name; d.querySelector('p').textContent=msg; document.body.appendChild(d); return d; }
let travelling=false;
async function travelTo(to){
  if(travelling||!WORLD_INFO[to]||to===WORLD) return;
  if(typeof wanted!=='undefined'&&wanted>0){ showToast('Lose the police before you travel',1800); return; }
  if(RIDE){ showToast('Get off first',1400); return; }
  const url=pageFor(to);
  // if the page is missing, stay here (file:// pages cannot be checked, so those just go)
  if(location.protocol!=='file:'){ try{ const r=await fetch(url,{method:'HEAD',cache:'no-store'}); if(!r.ok){ showToast(WORLD_INFO[to].name+' isn’t available here ('+r.status+')',2600); console.error('[travel] page '+url+' answered '+r.status); return; } }catch(e){ console.warn('[travel] could not check '+url+', trying anyway:',e&&e.message); } }
  travelling=true; try{ closePanel(); }catch(e){} try{ closeDialog(); }catch(e){}
  try{ saveGame(); }catch(e){ console.error('[travel] save failed',e); }
  writeProfile();
  lsSet(TRAVEL_KEY,{to,from:WORLD,t:Date.now()});
  travelScreen(to,WORLD_INFO[to].verb+'…');
  setTimeout(()=>{ location.href=url+location.search; },650);
}
// --- Port Lumen side: remember this page's name, keep the profile in step, travel desk and menu entry ---
if(WORLD==='portlumen'){
  try{ const pg=location.pathname.split('/').pop()||'index.html'; if(/^[\w.-]+\.html?$/.test(pg)) lsSet(PL_PAGE_KEY,pg); }catch(e){}
  { const _s=saveGame; saveGame=function(show){ _s(show); lsSet(PL_TIME_KEY,Date.now()); writeProfile(); }; }
  { const _l=loadGame; loadGame=function(){ _l();
      // progress made in Eko City after Port Lumen last saved wins (cash, cars, outfits, weapons)
      const p=lsGet(PROFILE_KEY), t=lsGet(PL_TIME_KEY)||0;
      if(p&&p.from!=='portlumen'&&(p.t||0)>t&&applyProfile()){
        // Port Lumen keeps cash, cars and outfit per character and restores them in initChars, so hand them to the active one too
        const sv=state._chars, i=clamp(state._ci||0,0,2);
        if(Array.isArray(sv)&&sv[i]){ sv[i].cash=state.cash; sv[i].owned=Object.assign({},sv[i].owned,state.owned); sv[i].outfit=Object.assign({},sv[i].outfit,state.outfit); }
      } }; }
  var TRAVEL_DESK={x:PIER_X-16,z:L+15};
  function buildTravelDesk(){ const d=TRAVEL_DESK, g=new T.Group();
    const c=mkC(256,96), x=c.getContext('2d'); x.fillStyle='#0f6b4f'; x.fillRect(0,0,256,96); x.fillStyle='#f6d743'; x.fillRect(0,78,256,18);
    x.fillStyle='#fff'; x.font='700 30px "Chakra Petch",sans-serif'; x.textAlign='center'; x.fillText('✈ EKO CITY',128,42); x.font='600 18px "Chakra Petch",sans-serif'; x.fillText('Flights · Travel desk',128,68);
    const tex=new T.CanvasTexture(c); const sign=new T.Mesh(new T.PlaneGeometry(3.2,1.2),new T.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.35}));
    sign.position.set(0,2.9,0.62); g.add(sign);
    const lm=c=>new T.MeshLambertMaterial({color:c});
    const counter=new T.Mesh(new T.BoxGeometry(3.2,1.05,1.1),lm('#e9e2d0')); counter.position.y=0.52; g.add(counter);
    const top=new T.Mesh(new T.BoxGeometry(3.4,0.08,1.3),lm('#0f6b4f')); top.position.y=1.09; g.add(top);
    for(const s of [-1,1]){ const p=new T.Mesh(new T.BoxGeometry(0.14,3.5,0.14),lm('#2b2f36')); p.position.set(s*1.55,1.75,0.5); g.add(p); }
    const roof=new T.Mesh(new T.BoxGeometry(3.8,0.16,1.9),lm('#f6d743')); roof.position.set(0,3.55,0.2); g.add(roof);
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
    g.position.set(d.x,0,d.z); scene.add(g); blockerC(d.x,d.z,3.4,1.2,1.2);
    addInter({x:d.x,z:d.z+1.6,r:2.4,label:()=>'Travel to Eko City',act:()=>openDialog('Travel desk','Flights to Eko City leave whenever you’re ready. Your cash, cars, outfits and weapons come with you, and your Port Lumen game is saved first.',[{label:'Fly to Eko City',act:()=>travelTo('eko')},{label:'Not now',act:closeDialog}])});
  }
  { const _b=buildJobSpots; buildJobSpots=function(){ _b(); try{ buildTravelDesk(); }catch(e){ console.error('[travel] travel desk failed to build',e); } }; }
  // arriving back from Eko City: start on foot at the travel desk
  var ARRIVE=null;
  { const r=travelRecord(); if(r&&r.to==='portlumen') ARRIVE=r; }
  // (after initChars, which puts the active character back where they last were)
  { const _i=initChars; initChars=function(){ _i(); if(!ARRIVE) return; lsSet(TRAVEL_KEY,null);
      try{ const d=TRAVEL_DESK; placeCar(d.x+9,d.z+3,0); exitCar(); av.x=d.x; av.z=d.z+2.6; av.h=Math.PI; av.y=footY(av.x,av.z); camYaw=av.h; snapAvatarCam(); setTimeout(()=>showToast('Welcome back to Port Lumen',2400),900); }
      catch(e){ console.error('[travel] could not place you at the travel desk',e); } }; }
}
GROUPS.push({label:'Travel',opts:[['go',()=>WORLD==='portlumen'?'Fly to Eko City':'Fly to Port Lumen']],set:v=>{ if(v==='go') travelTo(WORLD==='portlumen'?'eko':'portlumen'); }});
