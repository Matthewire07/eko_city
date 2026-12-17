// =====================================================================
// GPS (both worlds): when you mark a place on the map, or take a job, the route along the roads
// is drawn on the minimap and the big map, with the distance left under the minimap.
//  - Port Lumen: the street grid. Eko City: the road graph RG (bridges included; main roads slightly preferred).
//  - The route is worked out again as you move (A*), so a wrong turn gives a new route.
//  - The last stretch, from the nearest road to the place itself, is a straight line (beach, pier, compounds).
// =====================================================================
const GPS={g:null,path:null,len:0,t:0,fx:1e9,fz:1e9,tx:1e9,tz:1e9,el:null};
function gpsGraph(){ if(GPS.g) return GPS.g; const N=[],E=[];
  if(IS_EKO){ if(typeof RG==='undefined'||!RG.N.length) return null;
    for(const n of RG.N) N.push({x:n.x,z:n.z,e:[]});
    for(const e of RG.E) E.push({a:e.a,b:e.b,len:e.len,k:e.cls==='loc'?1.25:e.cls==='exp'?0.85:1}); }
  else { const id=(i,j)=>i*NL+j;
    for(let i=0;i<NL;i++) for(let j=0;j<NL;j++) N.push({x:LINES[i],z:LINES[j],e:[]});
    for(let i=0;i<NL;i++) for(let j=0;j<NL;j++){ if(i+1<NL) E.push({a:id(i,j),b:id(i+1,j),len:P,k:1}); if(j+1<NL) E.push({a:id(i,j),b:id(i,j+1),len:P,k:1}); } }
  const C=new Map(), CS=60;
  E.forEach((e,k)=>{ N[e.a].e.push(k); N[e.b].e.push(k); const A=N[e.a], B=N[e.b];
    for(let i=Math.floor(Math.min(A.x,B.x)/CS);i<=Math.floor(Math.max(A.x,B.x)/CS);i++) for(let j=Math.floor(Math.min(A.z,B.z)/CS);j<=Math.floor(Math.max(A.z,B.z)/CS);j++){ const q=i+','+j; if(!C.has(q)) C.set(q,[]); C.get(q).push(k); } });
  GPS.g={N,E,C,CS}; return GPS.g; }
// the nearest point on any road: {k (edge), s (metres from its start node), x, z}
function gpsSnap(G,x,z){ const ci=Math.floor(x/G.CS), cj=Math.floor(z/G.CS); let best=null, bd=1e18;
  for(let r=0;r<=8;r++){ for(let i=ci-r;i<=ci+r;i++) for(let j=cj-r;j<=cj+r;j++){ if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!==r) continue; const L=G.C.get(i+','+j); if(!L) continue;
      for(const k of L){ const e=G.E[k], A=G.N[e.a], B=G.N[e.b], dx=B.x-A.x, dz=B.z-A.z, t=clamp(((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1),0,1), px=A.x+dx*t, pz=A.z+dz*t, d=(px-x)**2+(pz-z)**2;
        if(d<bd){ bd=d; best={k,s:t*e.len,x:px,z:pz}; } } }
    if(best&&Math.sqrt(bd)<(r-0.5)*G.CS) break; }
  return best; }
function gpsRoute(fx,fz,tx,tz){ const G=gpsGraph(); if(!G) return null; const S=gpsSnap(G,fx,fz), T2=gpsSnap(G,tx,tz); if(!S||!T2) return null;
  const head=[[fx,fz],[S.x,S.z]], tail=[[T2.x,T2.z],[tx,tz]];
  if(S.k===T2.k) return head.concat(tail);
  const es=G.E[S.k], et=G.E[T2.k], n=G.N.length, g=new Float64Array(n).fill(Infinity), from=new Int32Array(n).fill(-1), done=new Uint8Array(n);
  const H=[], push=(c,i)=>{ H.push([c,i]); let k=H.length-1; while(k>0){ const p=(k-1)>>1; if(H[p][0]<=H[k][0]) break; [H[p],H[k]]=[H[k],H[p]]; k=p; } },
    pop=()=>{ const top=H[0], last=H.pop(); if(H.length){ H[0]=last; let k=0; for(;;){ const l=2*k+1, r=l+1; let m=k; if(l<H.length&&H[l][0]<H[m][0]) m=l; if(r<H.length&&H[r][0]<H[m][0]) m=r; if(m===k) break; [H[m],H[k]]=[H[k],H[m]]; k=m; } } return top; },
    h=i=>Math.hypot(G.N[i].x-T2.x,G.N[i].z-T2.z)*0.85;
  g[es.a]=S.s*es.k; g[es.b]=(es.len-S.s)*es.k; from[es.a]=from[es.b]=-2; push(g[es.a]+h(es.a),es.a); push(g[es.b]+h(es.b),es.b);
  const endA=T2.s*et.k, endB=(et.len-T2.s)*et.k; let best=Infinity, bestN=-1, it=0;
  while(H.length&&it++<200000){ const [f,i]=pop(); if(done[i]) continue; done[i]=1; if(f>=best) break;
    if(i===et.a&&g[i]+endA<best){ best=g[i]+endA; bestN=i; } if(i===et.b&&g[i]+endB<best){ best=g[i]+endB; bestN=i; }
    for(const k of G.N[i].e){ const e=G.E[k], o=e.a===i?e.b:e.a, c=g[i]+e.len*e.k; if(c<g[o]){ g[o]=c; from[o]=i; push(c+h(o),o); } } }
  if(bestN<0) return null;   // not joined up by road (an island of road): no route
  const mid=[]; for(let i=bestN;i>=0;i=from[i]) mid.push([G.N[i].x,G.N[i].z]); mid.reverse();
  return head.concat(mid,tail); }
function gpsTarget(){ if(typeof ring!=='undefined'&&ring.visible) return null; if(indoor) return null; return mission||wp||null; }
function gpsUpdate(){ const t=gpsTarget(), now=performance.now();
  if(!t){ GPS.path=null; gpsLabel(null); return; }
  const moved=Math.hypot(FX-GPS.fx,FZ-GPS.fz), changed=t.x!==GPS.tx||t.z!==GPS.tz;
  if(changed||(moved>10&&now-GPS.t>700)||now-GPS.t>4000){ GPS.t=now; GPS.fx=FX; GPS.fz=FZ; GPS.tx=t.x; GPS.tz=t.z;
    let p=null; try{ p=gpsRoute(FX,FZ,t.x,t.z); }catch(e){ p=null; } GPS.path=p||[[FX,FZ],[t.x,t.z]]; GPS.direct=!p; }
  else if(GPS.path) GPS.path[0]=[FX,FZ];
  let L=0; const p=GPS.path; for(let i=1;i<p.length;i++) L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]); GPS.len=L;
  gpsLabel(t); }
function gpsDist(m){ return m<1000?Math.max(10,Math.round(m/10)*10)+' m':(m/1000).toFixed(m<10000?1:0)+' km'; }
function gpsLabel(t){ if(!GPS.el){ const p=$('place'); if(!p) return; const d=document.createElement('div'); d.className='card place gps'; d.id='gps';
    d.style.cssText='margin-top:6px;display:none;color:#0b2a33;background:#38e8ff;border:2px solid #fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px'; p.parentNode.insertBefore(d,p.nextSibling); GPS.el=d; }
  if(!t){ if(GPS.el.style.display!=='none') GPS.el.style.display='none'; return; }
  const txt='◆ '+gpsDist(GPS.len)+(t.label?' · '+t.label:''); if(GPS.el.textContent!==txt) GPS.el.textContent=txt;
  const col=mission?'#ffd34d':'#38e8ff'; if(GPS.el.style.background!==col) GPS.el.style.background=col; GPS.el.style.display=''; }
// the route line: a dark edge under a bright line, like a sat-nav
function gpsStroke(g,toS,w){ const p=GPS.path; if(!p||p.length<2) return; g.lineJoin='round'; g.lineCap='round';
  g.beginPath(); p.forEach((q,i)=>{ const [a,b]=toS(q[0],q[1]); i?g.lineTo(a,b):g.moveTo(a,b); });
  g.strokeStyle='rgba(11,42,51,0.85)'; g.lineWidth=w+3; g.stroke(); g.strokeStyle=mission?'#ffd34d':'#38e8ff'; g.lineWidth=w; g.stroke(); }
function gpsDrawMini(g,toS,R){ gpsUpdate(); if(!GPS.path) return; g.save(); g.beginPath(); g.arc(R,R,R-2,0,TAU); g.clip(); gpsStroke(g,toS,5); g.restore(); }
function gpsDrawBig(g,toS){ if(!GPS.path) gpsUpdate(); gpsStroke(g,toS,Math.max(3,Math.min(7,MAPV.zoom*5))); }
// the big map's info bar also says how far it is
{ const _d=drawBigMap; drawBigMap=function(){ _d(); const t=gpsTarget(); if(t&&GPS.path){ const el=$('bmInfo'); el.textContent+='   •   ◆ '+gpsDist(GPS.len)+(t.label?' to '+t.label:''); } }; }
