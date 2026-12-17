// ---------- Christmas, in both cities ----------
// On from 1 December to 6 January by the device's clock. ?xmas=1 or ?xmas=0 in the address overrides it.
//  - decorated Christmas trees: Port Lumen's plaza; in Eko City by the airport, the motor parks and the big markets,
//    each with a "Compliments of the season" or "Merry Christmas" sign (Lagos street banners say both)
//  - Eko City: strings of coloured bulbs under some shop awnings (not on Low, to keep phones inside the budget)
//  - a small tree in your house with a present under it, once a season
//  - fireworks in the sky after dark, with the bangs arriving late from far away
// Nothing here draws from the layout's random numbers: spots come from scans, variety from mdlHash.
function xmasOn(){ if(xmasOn.v===undefined){ const q=/[?&]xmas=([01])/.exec(location.search), d=new Date(), m=d.getMonth();
    xmasOn.v=q?q[1]==='1':(m===11||(m===0&&d.getDate()<=6)); } return xmasOn.v; }
function xmasYear(){ const d=new Date(); return d.getMonth()===0?d.getFullYear()-1:d.getFullYear(); }
const XMAS_COL=['#ff3b3b','#ffd34d','#3bd16f','#4da6ff','#ff8fd8','#ffffff'];

// a decorated tree, s = scale (1 is about 6 m tall). On Low the lights are plain colours (no extra glow batch) and fewer.
function xmasTree(B,x,z,s,lo,Y=0){ const G=lo?'lam':'glow';
  put('lam','cyl6','#5a3d2b',x,Y+0.7*s,z,0.45*s,1.4*s,0.45*s,0,0,0,B);
  put('lam','cyl6','#b8282b',x,Y+0.3*s,z,1.5*s,0.6*s,1.5*s,0,0,0,B);                           // wrapped base
  for(const [y,w,h] of [[1.0,3.7,2.2],[2.1,3.0,1.9],[3.1,2.3,1.6],[4.0,1.5,1.4]]) put('lam','cone8','#1f6b3a',x,Y+(y+h/2)*s,z,w*s,h*s,w*s,y,0,0,B);
  put(G,'ico0','#ffd34d',x,Y+5.65*s,z,0.6*s,0.6*s,0.6*s,0,0,0,B);                               // star
  const n=lo?10:30; for(let k=0;k<n;k++){ const t=(k+0.5)/n, y=1.2+t*4.0, r=(1.75-t*1.55)*0.98, a=k*2.399;
    put(G,'ico0',XMAS_COL[k%XMAS_COL.length],x+Math.cos(a)*r*s,Y+y*s,z+Math.sin(a)*r*s,0.2*s,0.2*s,0.2*s,0,0,0,B); }
  const P=[['#c8102e','#ffd34d'],['#1f6b3a','#ffffff'],['#2e6da4','#ff8fd8'],['#f4d03f','#c8102e'],['#8e2a6b','#ffd34d']];
  for(let k=0;k<(lo?2:5);k++){ const a=k*1.3+0.4, r=1.25*s, w=(0.35+(k%3)*0.1)*s, px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r;
    put('lam','box',P[k][0],px,Y+w/2,pz,w,w,w,a,0,0,B); if(!lo) put('lam','box',P[k][1],px,Y+w/2,pz,w*1.02,w*1.02,w*0.18,a,0,0,B); } }

// ---------- Eko City: trees by the airport, the motor parks and the markets ----------
const XMAS_TREES=[];
function xmasSpot(ax,az,rMax){ for(let r=8;r<=rMax;r+=4) for(let k=0;k<20;k++){ const a=k/20*Math.PI*2+r*0.37, x=ax+Math.cos(a)*r, z=az+Math.sin(a)*r;
    if(!ekoFree(x-3.2,z-3.2,x+3.2,z+3.2,0.3,true)) continue; let ok=true; for(const [dx,dz] of [[0,0],[-2.5,-2.5],[2.5,-2.5],[-2.5,2.5],[2.5,2.5]]) if(insideBlocker(x+dx,z+dz,1)){ ok=false; break; }
    if(ok&&!XMAS_TREES.some(t=>Math.hypot(t.x-x,t.z-z)<60)) return [x,z]; } return null; }
function xmasEko(){ if(!xmasOn()||!NEWLOOK) return; const lo=quality==='low';
  const anchors=[[EKO_SPAWN.x,EKO_SPAWN.z]].concat(TRP.parks.map(P=>[P.x,P.z]),['Isale Market','Oyingbo Market','Marina Promenade','Interchange Terminal','Arts Roundabout Theatre','Lekki Gate','University of Sabo'].map(n=>{ const l=LANDMARKS.find(l=>l.n===n); return l?[l.x,l.z]:null; }).filter(Boolean));
  for(const [ax,az] of anchors){ const p=xmasSpot(ax,az,70); if(!p) continue; const [x,z]=p, sg=PL_HAND.length+6+(mdlHash(x,z)<0.5?0:1);
    XMAS_TREES.push({x,z}); blockerC(x,z,1.6,1.6,8); cellAdd(PL_OCC,x-3,z-3,x+3,z+3,[x-3,z-3,x+3,z+3]);
    lgAddF({t:'fn',x,z,fn:B=>{ xmasTree(B,x,z,1.15,lo); pb(B,'lam','#5a4a3e',x+3.0,0,z+0.4,0.12,2.4,0.12); pb(B,'lam','#5a4a3e',x+3.0,0,z-2.6,0.12,2.4,0.12);
      plSign(B,sg,x+3.0,2.75,z-1.1,3.4,0.75,HP); plSign(B,sg,x+3.0,2.75,z-1.1,3.4,0.75,-HP); }}); }
  for(const k of FCH.keys()) if(!ECH.has(k)){ const [ci,cj]=k.split(',').map(Number); ECH.set(k,{k,cx:ci*ECH_SIZE-1400+ECH_SIZE/2,cz:cj*ECH_SIZE-1100+ECH_SIZE/2,i0:0,i1:-1,g:null}); } }
// bulbs strung along the front of a shop awning (called from lgPilotBuilding)
function xmasBulbs(B,x,y,z,w,i){ const n=Math.max(3,Math.floor(w/0.7)); for(let k=0;k<n;k++){ const u=(k+0.5)/n-0.5;
    put('glow','box',XMAS_COL[(k+i)%XMAS_COL.length],x+u*w,y-0.12*Math.abs(Math.sin(k*1.7)),z,0.13,0.13,0.13,0,0,0,B); } }

// ---------- Port Lumen: a tree on the plaza, with a banner ----------
{ const _bp=buildPlaza; buildPlaza=function(cx,cz){ _bp(cx,cz); if(!xmasOn()||IS_EKO) return; const x=cx+9.9, z=cz-9.9;   // between a bench and a plaza tree
  xmasTree(SB,x,z,1.0,quality==='low',SW); wb(x,z,1.6,1.6,8);
  const c=mkC(512,96), g=c.getContext('2d'); g.fillStyle='#b8282b'; g.fillRect(0,0,512,96); g.fillStyle='#ffd34d'; g.fillRect(0,0,512,8); g.fillRect(0,88,512,8);
  g.fillStyle='#ffffff'; g.textAlign='center'; g.font='700 40px "Chakra Petch",sans-serif'; g.fillText('MERRY CHRISTMAS',256,48); g.font='600 22px "Chakra Petch",sans-serif'; g.fillText('and a happy new year from Port Lumen',256,80);
  const tex=new T.CanvasTexture(c), m=new T.Mesh(new T.PlaneGeometry(4.6,0.86),new T.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.35,side:T.DoubleSide}));
  m.position.set(x-3.6,SW+3.0,z+0.2); m.rotation.y=Math.PI/4; scene.add(m); for(const k of [-1,1]) box('lam','#5a4a3e',x-3.6+k*1.6*Math.cos(Math.PI/4),SW,z+0.2-k*1.6*Math.sin(Math.PI/4),0.12,2.6,0.12); }; }

// ---------- your house: a small tree and a present, once a season ----------
{ const _bh=buildHomeInterior; buildHomeInterior=function(){ _bh(); if(!xmasOn()) return; const I=INTERIORS.home; if(!I) return; const x=I.cx-7.0, z=I.cz+1.25;
  xmasTree(SB,x,z,0.36,quality==='low'); wb(x,z,1.1,1.1,3);
  addInter({where:'home',x:x+1.4,z,r:1.4,label:()=>'Open your present',cond:()=>state.xmasGift!==xmasYear(),act:()=>{ state.xmasGift=xmasYear(); sfx.cp(); addCash(50,'Merry Christmas! A present'); try{ saveGame(false); }catch(e){} }}); }; }

// ---------- fireworks after dark ----------
const XF={pts:null,n:600,p:[],next:3,greet:8};
function xmasFwInit(){ const g=new T.BufferGeometry(), pos=new Float32Array(XF.n*3), col=new Float32Array(XF.n*3);
  g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('color',new T.BufferAttribute(col,3));
  XF.pts=new T.Points(g,new T.PointsMaterial({size:5,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})); XF.pts.frustumCulled=false; scene.add(XF.pts);
  for(let i=0;i<XF.n;i++) XF.p.push({t:0,life:0,x:0,y:-999,z:0,vx:0,vy:0,vz:0,c:new T.Color()}); }
function xmasBurst(){ const a=Math.random()*Math.PI*2, d=170+Math.random()*180, cx=FX+Math.cos(a)*d, cz=FZ+Math.sin(a)*d, cy=75+Math.random()*45;
  const c0=new T.Color(XMAS_COL[Math.floor(Math.random()*XMAS_COL.length)]), c1=new T.Color(XMAS_COL[Math.floor(Math.random()*XMAS_COL.length)]), sp=16+Math.random()*10; let k=0;
  for(const q of XF.p){ if(q.t<q.life) continue; const u=Math.random()*2-1, ph=Math.random()*Math.PI*2, r=Math.sqrt(1-u*u), v=sp*(0.85+Math.random()*0.3);
    Object.assign(q,{t:0,life:1.4+Math.random()*0.9,x:cx,y:cy,z:cz,vx:r*Math.cos(ph)*v,vy:u*v,vz:r*Math.sin(ph)*v}); q.c.copy(k%3?c0:c1); if(++k>=70) break; }
  const dist=Math.hypot(cx-FX,cz-FZ), vol=Math.max(0.03,0.16-dist/3000);
  sfx.tone(95,0.5,'sine',vol,0.6,dist/340); sfx.tone(1400,0.25,'square',vol*0.15,0.8,dist/340+0.25); }
function xmasFw(dt){ const h=tod*24, night=h>=19||h<1.5, newYear=h>=23.9||h<0.6;
  if(!XF.pts){ if(!night) return; xmasFwInit(); }
  XF.pts.visible=!indoor;
  if(night&&!indoor&&(XF.next-=dt)<=0){ XF.next=newYear?0.4+Math.random()*0.8:2.5+Math.random()*5; xmasBurst(); }
  const P=XF.pts.geometry.attributes.position, C=XF.pts.geometry.attributes.color, damp=Math.exp(-1.6*dt);
  for(let i=0;i<XF.n;i++){ const q=XF.p[i]; if(q.t<q.life){ q.t+=dt; q.vx*=damp; q.vy=q.vy*damp-7*dt; q.vz*=damp; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; }
    const f=q.t<q.life?Math.max(0,1-q.t/q.life):0; P.setXYZ(i,q.x,f>0?q.y:-999,q.z); C.setXYZ(i,q.c.r*f,q.c.g*f,q.c.b*f); }
  P.needsUpdate=true; C.needsUpdate=true; }
{ const _ue=updateEnv; updateEnv=function(dt){ _ue(dt); if(!xmasOn()||!dt) return; try{ xmasFw(dt);
    if(XF.greet>0&&(XF.greet-=dt)<=0) showToast(IS_EKO?'Merry Christmas! Eko is dressed up for the season. Fireworks after dark.':'Merry Christmas! Port Lumen is dressed up for the season. Fireworks after dark.',3600);
  }catch(e){ if(!XF.err){ XF.err=1; console.warn('[xmas]',e); } } }; }
