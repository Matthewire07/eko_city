// ---------------- waterfront ----------------
function lifeguard(x,z){
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) box('lam','#f4f4f0',x+a*1.2,0,z+b*1.2,0.2,3,0.2);
  box('lam','#d63031',x,3,z,3,2.2,3); put('lam','prism','#f4f4f0',x,5.2,z,3.6,1,3.6);
  put('lam','box','#f4f4f0',x,1.5,z-2.4,1,0.12,3.6,0,-0.9);
  blockerC(x,z,3,3,5.4);
}
function buildBeach(){
  addRamp(-125,L+26,12,6,2.6,HP);
  addRamp(30,L+22,10,5,2.0,-HP);
  for(let x=-L+6;x<HARBOR_X-6;x+=13){ if(Math.abs(x-PIER_X)<9) continue; palm(x,L+3.5); }
  for(let k=0;k<48;k++){ const x=R1(-L+10,HARBOR_X-12), z=R1(L+13,SHORE-7);
    if(Math.abs(x-PIER_X)<12||RAMPS.some(r=>Math.hypot(r.x-x,r.z-z)<13)||(x<-L+60&&z<L+14)||Math.abs(x+185)<9) continue;
    umbrella(x,z,pick(['#ff6b6b','#ffd93d','#4ecdc4','#ffffff','#a29bfe','#ff9f43'])); }
  for(const x of [-205,-95,58]) lifeguard(x,SHORE-12);
  for(let k=0;k<6;k++){ const x=-L+12+k*7.5, z=L+9; box('lam',pick(PASTEL),x,0,z,4.2,3,4); put('lam','prism',pick(['#2e86ab','#e74c3c','#f4f4f4']),x,3,z,4.6,1.4,4.4); blockerC(x,z,4.2,4,4.4); }
  for(const s of [-5,5]){ box('lam','#f4f4f0',-185+s,0,L+28,0.2,2.6,0.2); blockerC(-185+s,L+28,0.4,0.4,2.6); }
  box('lam','#ecf0f1',-185,1.6,L+28,10,1,0.05);
  const kx=PIER_X+16, kz=L+12;
  box('lam','#fff4e6',kx,0,kz,6,3.2,4); box('lam','#ff8fab',kx,3.2,kz,6.4,0.4,4.4);
  put('lam','box','#ff8fab',kx,2.6,kz-2.6,6.2,0.08,1.6,Math.PI,0.3);
  put('s_Ice Cream','plane',null,kx,3.6,kz-2.43,4.6,1.0,1,Math.PI); blockerC(kx,kz,6,4,4);
  for(let k=0;k<26;k++){ const x=R1(-L-100,HARBOR_X-5); if(Math.abs(x-PIER_X)<10) continue; put('lam','ico0',pick(['#8a8c8d','#7d7f80','#9a9c9d']),x,-0.6,SHORE+R1(1,6),R1(1.5,4),R1(1,2.4),R1(1.5,4),R1(0,TAU)); }
}
function buildPier(){
  const z0=SHORE-3, z1=PLAT_Z0;
  box('lam','#8b6a4a',PIER_X,-0.5,(z0+z1)/2,PIER_W,0.52,z1-z0);
  box('lam','#8b6a4a',PIER_X,-0.5,(PLAT_Z0+PIER_END)/2,PLAT_HW*2,0.52,PIER_END-PLAT_Z0);
  for(let z=z0+1;z<z1;z+=2.4) box('lam','#7a5c3f',PIER_X,0.02,z,PIER_W-0.3,0.015,0.12);
  for(let z=PLAT_Z0+1;z<PIER_END;z+=2.4) box('lam','#7a5c3f',PIER_X,0.02,z,PLAT_HW*2-0.3,0.015,0.12);
  for(let z=z0+4;z<z1;z+=8) for(const s of [-1,1]) put('lam','cyl6','#5a4634',PIER_X+s*(PIER_W/2-0.5),-3,z,0.7,6,0.7);
  for(let x=-PLAT_HW+3;x<PLAT_HW;x+=10) for(let z=PLAT_Z0+4;z<PIER_END;z+=10) put('lam','cyl6','#5a4634',PIER_X+x,-3,z,0.8,6,0.8);
  const rail=(x,z,len,alongZ)=>{ box('lam','#f0ebe0',x,1.0,z,alongZ?0.12:len,0.1,alongZ?len:0.12); for(let t=-len/2;t<=len/2+0.01;t+=3) box('lam','#f0ebe0',x+(alongZ?0:t),0,z+(alongZ?t:0),0.12,1.05,0.12); };
  for(const s of [-1,1]) rail(PIER_X+s*(PIER_W/2-0.1),(z0+4+z1)/2,z1-z0-4,true);
  rail(PIER_X,PIER_END-0.1,PLAT_HW*2,false);
  for(const s of [-1,1]){ rail(PIER_X+s*(PLAT_HW-0.1),(PLAT_Z0+PIER_END)/2,PIER_END-PLAT_Z0,true); const sl=PLAT_HW-PIER_W/2; rail(PIER_X+s*(PIER_W/2+sl/2),PLAT_Z0+0.1,sl,false); }
  for(let z=z0+12;z<z1;z+=24) for(const s of [-1,1]) streetLight(PIER_X+s*(PIER_W/2-0.4),z,s>0?-HP:HP,0);
  for(const [x,z,name] of [[PIER_X-24,PLAT_Z0+10,'Taco Wave'],[PIER_X+24,PLAT_Z0+10,'Ice Cream']]){
    box('lam','#f4efe6',x,0,z,6,3,4); box('lam',pick(AWN),x,3,z,6.4,0.35,4.4);
    put('lam','box',pick(AWN),x,2.6,z-2.6,6.2,0.08,1.6,Math.PI,0.3);
    put('s_'+name,'plane',null,x,3.4,z-2.23,5,1.0,1,Math.PI); blockerC(x,z,6,4,4); }
  for(const x of [-8,8]) bench(PIER_X+x,PLAT_Z0+22,x>0?-HP:HP,0.02);
}
let FERRIS=null, CAROUSEL=null; const GONDOLAS=[];
function buildFerris(){
  const x=PIER_X+16, z=PIER_END-14, y=20, r=16;
  for(const s of [-1,1]) for(const sx of [-1,1]) put('lam','box','#d9dde3',x+sx*3.5,10,z+s*2.6,0.7,21.3,0.7,0,0,Math.atan2(7,20)*sx);
  box('lam','#b9bcc2',x,0,z,18,0.8,8); blockerC(x,z,18,8,40);
  box('lam','#c0392b',x+11,0,z-3,3,2.6,2.6); blockerC(x+11,z-3,3,2.6,3);
  const grp=new T.Group(); grp.position.set(x,y,z); scene.add(grp);
  const B=new Batcher(0);
  for(const s of [-1.3,1.3]){
    for(let k=0;k<40;k++){ const a=k/40*TAU, len=TAU*r/40*1.06; put('lam','box','#eef0f4',Math.cos(a)*r,Math.sin(a)*r,s,len,0.4,0.4,0,0,a+HP,B);
      put('glow','box',['#ff5a5a','#ffd25a','#5ad1ff','#9dff7a'][k%4],Math.cos(a)*(r+0.32),Math.sin(a)*(r+0.32),s,0.32,0.32,0.32,0,0,0,B); }
    for(let k=0;k<32;k++){ const a=k/32*TAU, rr=r*0.7, len=TAU*rr/32*1.06; put('lam','box','#eef0f4',Math.cos(a)*rr,Math.sin(a)*rr,s,len,0.25,0.25,0,0,a+HP,B); }
    for(let k=0;k<16;k++){ const a=k/16*TAU; put('lam','box','#cfd4da',Math.cos(a)*r/2,Math.sin(a)*r/2,s,0.16,r,0.16,0,0,a-HP,B); }
  }
  for(let k=0;k<16;k++){ const a=k/16*TAU; put('lam','box','#cfd4da',Math.cos(a)*r,Math.sin(a)*r,0,0.2,0.2,2.8,0,0,0,B); }
  put('lam','cyl','#c0c4ca',0,0,0,2.4,3.4,2.4,0,HP,0,B);
  B.build(grp); FERRIS={grp,x,y,z,r,a:0};
  const gm=['#e74c3c','#3498db','#f1c40f','#2ecc71','#9b59b6','#e67e22'];
  for(let k=0;k<16;k++){
    const items=[]; let c=0;
    const add=(cc,px,py,pz,sx,sy,sz)=>{ _vm.compose(_p.set(px,py,pz),_q.identity(),_s.set(sx,sy,sz)); items.push({src:G.box,m:_vm.clone(),c:col(cc)}); c+=G.box.attributes.position.count; };
    add(gm[k%6],0,-2.1,0,2.0,1.6,1.8); add('#f4f4f4',0,-1.2,0,2.2,0.2,2.0); add('#22344a',0,-1.9,0,2.06,0.7,1.86); add('#9aa0a6',0,-0.55,0,0.12,1.1,0.12);
    const m=new T.Mesh(mergeItems(items,c),M.lam); m.castShadow=true; scene.add(m); GONDOLAS.push(m);
  }
  const cxr=PIER_X-18, czr=PIER_END-24;
  put('lam','cyl24','#e8e1d6',cxr,0.3,czr,15,0.6,15); blockerC(cxr,czr,14,14,9);
  const g2=new T.Group(); g2.position.set(cxr,0.6,czr); scene.add(g2);
  const B2=new Batcher(0);
  put('lam','cyl24','#c0392b',0,0.15,0,14,0.3,14,0,0,0,B2);
  put('lam','cyl','#f1c40f',0,3,0,1.2,6,1.2,0,0,0,B2);
  put('lam','cone','#f4f4f4',0,6.8,0,16.4,2.4,16.4,0,0,0,B2); put('lam','cone','#c0392b',0,8.4,0,9,1.6,9,0,0,0,B2);
  put('lam','cyl24','#c0392b',0,5.4,0,15.8,0.6,15.8,0,0,0,B2);
  for(let k=0;k<24;k++){ const a=k/24*TAU; put('glow','box',k%2?'#ffd25a':'#ffffff',Math.sin(a)*7.95,5.4,Math.cos(a)*7.95,0.3,0.3,0.3,0,0,0,B2); }
  for(let k=0;k<8;k++){ const a=k/8*TAU, hx=Math.sin(a)*5, hz=Math.cos(a)*5, ry=a+HP, cc=pick(['#f4f4f4','#8b5a2b','#2c3e50','#e8c39e']);
    put('lam','cyl6','#d4ac0d',hx,2.9,hz,0.12,5.2,0.12,0,0,0,B2);
    put('lam','box',cc,hx,1.9,hz,0.5,0.6,1.5,ry,0,0,B2); const [ox,oz]=rot(ry,0,0.85); put('lam','box',cc,hx+ox,2.4,hz+oz,0.35,0.7,0.5,ry,0.3,0,B2); }
  B2.build(g2); CAROUSEL=g2;
}
let BEAM=null;
function buildLighthouse(){
  const x=-3.2*P, z=SHORE+95;
  put('lam','ico1','#7d7f80',x,-2,z,34,12,30); put('lam','ico1','#8a8c8d',x+8,-2,z+6,18,9,16);
  for(let k=0;k<6;k++) put('lam','taper',k%2?'#d63031':'#f4f4f4',x,4+k*4,z,9.6-k*0.9,4.02,9.6-k*0.9);
  put('lam','cyl24','#2c2f33',x,26.3,z,6.4,0.5,6.4);
  put('glow','cyl','#fff3c4',x,27.8,z,3.2,2.6,3.2);
  put('lam','cone','#d63031',x,30.4,z,4.2,2.6,4.2);
  const g=new T.Group(); g.position.set(x,27.8,z); scene.add(g);
  const bm=new T.MeshBasicMaterial({color:'#fff4c8',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
  for(const s of [-1,1]){ const c=new T.Mesh(new T.ConeGeometry(7,90,20,1,true),bm); c.rotation.z=s*HP; c.position.x=s*45; g.add(c); }
  BEAM={g,m:bm};
}
let SHIP=null;
function buildDock(){
  for(const o of [28,76,124]){ const cx=HARBOR_X+o, yc='#e3b22c';
    for(const sx of [-6,6]) for(const zz of [SHORE-14,SHORE-3]){ box('lam',yc,cx+sx,0,zz,1.2,26,1.2); blockerC(cx+sx,zz,1.6,1.6,26); box('lam','#3a3d42',cx+sx,0,zz,1.8,0.8,2.6); }
    for(const sx of [-6,6]) box('lam',yc,cx+sx,25,SHORE-8.5,1.4,1.4,12.4);
    for(const zz of [SHORE-14,SHORE-3]) box('lam',yc,cx,25,zz,13.4,1.4,1.4);
    box('lam',yc,cx,27,SHORE+6,3,2,58);
    box('lam','#c0392b',cx,26.2,SHORE-6,6,2.4,6);
    box('lam','#22344a',cx+1.8,24.6,SHORE+2,2.4,2,2.6);
    const trz=SHORE+14; box('lam','#3a3d42',cx,26.2,trz,2.6,0.8,3);
    box('lam','#9aa0a6',cx-0.5,12,trz,0.08,14.2,0.08); box('lam','#9aa0a6',cx+0.5,12,trz,0.08,14.2,0.08);
    box('lam',yc,cx,11.4,trz,2.8,0.6,7);
    put('blink','box',null,cx,29,SHORE+34.5,.5,.5,.5);
  }
  for(let x=HARBOR_X+12;x<L-6;x+=7){ if([28,76,124].some(o=>Math.abs(x-(HARBOR_X+o))<10)) continue;
    for(const zz of [L+10,L+13]){ if(rng()<0.3) continue; const h=RI(1,3); for(let k=0;k<h;k++) container(x,0,zz,pick(CONTC)); blockerC(x,zz,6.2,2.5,h*2.6); } }
  const ship=new T.Group(); ship.position.set(HARBOR_X+95,0,SHORE+27); scene.add(ship);
  const B=new Batcher(0);
  box('lam','#9b2f2a',0,-5,0,130,4.4,22,0,B); box('lam','#1f2a36',0,-0.6,0,130,5.6,22,0,B);
  box('lam','#9b2f2a',65,-5,0,15.5,4.4,15.5,Math.PI/4,B); box('lam','#1f2a36',65,-0.6,0,15.5,5.6,15.5,Math.PI/4,B);
  box('lam','#f4f4f4',0,4.95,0,131,0.2,22.2,0,B);
  for(let x=-42;x<=56;x+=6.4) for(let z=-8.4;z<=8.5;z+=2.6){ if(rng()<0.1) continue; const h=RI(1,3); for(let k=0;k<h;k++) container(x,5.1+k*2.6,z,pick(CONTC),0,B); }
  fbox('mid8',-56,5,0,12,15,20,16,16,null,0,0,B); box('lam','#e8e4dc',-56,20,0,13,0.6,22,0,B);
  put('lam','cyl','#c0392b',-61,24,0,4.4,8,4.4,0,0,0,B); put('lam','cyl','#1f2a36',-61,28.5,0,4.6,1,4.6,0,0,0,B);
  B.build(ship); SHIP=ship;
}
const BOATS=[];
function buildBoats(){
  for(let k=0;k<7;k++){
    let x,z,t=0; do{ x=R1(-L-150,40); z=R1(SHORE+60,SHORE+320); t++; } while(t<50&&(Math.abs(x-PIER_X)<50||Math.hypot(x+3.2*P,z-SHORE-95)<45));
    const g=new T.Group(); g.position.set(x,-0.9,z); g.rotation.y=R1(0,TAU); scene.add(g);
    const B=new Batcher(0), hc=pick(['#f4f4f4','#1f4e79','#c0392b','#f4f4f4']);
    box('lam',hc,0,-0.6,0,2.6,1.4,7,0,B); box('lam',hc,0,-0.6,3.5,1.84,1.4,1.84,Math.PI/4,B);
    box('lam','#8b6a4a',0,0.8,0,2.4,0.08,6.6,0,B);
    put('lam','cyl6','#d0d0d0',0,5.8,0.6,0.18,10,0.18,0,0,0,B);
    put('lam','wedge',pick(['#ffffff','#f6e7c1','#ffd6d6']),0,1.2,-1.0,0.08,8.4,3.6,0,0,0,B);
    B.build(g); BOATS.push({g,ph:R1(0,TAU),ry:g.rotation.y});
  }
  const g=new T.Group(); scene.add(g); const B=new Batcher(0);
  box('lam','#f4f4f4',0,-0.5,0,2.2,1.0,6,0,B); box('lam','#f4f4f4',0,-0.5,3,1.56,1.0,1.56,Math.PI/4,B); box('lam','#e74c3c',0,0.45,0,2.22,0.15,6.02,0,B); box('lam','#22344a',0,0.5,0.6,1.8,0.8,1.4,0,B);
  B.build(g); BOATS.push({g,ph:0,speed:true,cx:-2.6*P,cz:SHORE+130,r:70});
  const pb=[];
  for(let k=0;k<3;k++){ const items=[]; let c=0; const add=(cc,px,py,pz,sx,sy,sz)=>{ _vm.compose(_p.set(px,py,pz),_q.identity(),_s.set(sx,sy,sz)); items.push({src:G.box,m:_vm.clone(),c:col(cc)}); c+=G.box.attributes.position.count; };
    const cc=['#f4f4f4','#ff8fab','#ffd93d'][k]; add(cc,0,0.3,0,1.4,0.5,2.2); add(cc,0,0.9,0.9,0.5,0.9,0.4); add('#e67e22',0,1.4,1.05,0.3,0.15,0.3);
    const m=new T.Mesh(mergeItems(items,c),M.lam); scene.add(m); pb.push(m); }
  BOATS.push({paddle:pb});
}
const RAIL={pts:[],cum:[],len:0,Y:11};
function buildMonorail(){
  const x0=-1.5*P, x1=1.5*P, z0=-2.5*P, z1=1.5*P, rr=12, Y=RAIL.Y, pts=[];
  const seg=(ax,az,bx,bz)=>{ const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/3)); for(let i=0;i<n;i++) pts.push([lerp(ax,bx,i/n),lerp(az,bz,i/n)]); };
  const arc=(cx,cz,a0,a1)=>{ for(let i=0;i<12;i++){ const a=lerp(a0,a1,i/12); pts.push([cx+Math.cos(a)*rr,cz+Math.sin(a)*rr]); } };
  seg(x0+rr,z0,x1-rr,z0); arc(x1-rr,z0+rr,-HP,0); seg(x1,z0+rr,x1,z1-rr); arc(x1-rr,z1-rr,0,HP); seg(x1-rr,z1,x0+rr,z1); arc(x0+rr,z1-rr,HP,Math.PI); seg(x0,z1-rr,x0,z0+rr); arc(x0+rr,z0+rr,Math.PI,Math.PI*1.5);
  RAIL.pts=pts; let c=0; RAIL.cum=[0];
  for(let i=1;i<=pts.length;i++){ const a=pts[i-1], b=pts[i%pts.length]; c+=Math.hypot(b[0]-a[0],b[1]-a[1]); RAIL.cum.push(c); } RAIL.len=c;
  for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    put('lam','box','#d5d8dc',(a[0]+b[0])/2,Y+0.6,(a[1]+b[1])/2,1.6,1.2,l+0.12,Math.atan2(b[0]-a[0],b[1]-a[1])); }
  const ps=[];
  for(let z=z0+20;z<z1-12;z+=13.5) for(const x of [x0,x1]) ps.push([x,z,z]);
  for(let x=x0+20;x<x1-12;x+=13.5) for(const z of [z0,z1]) ps.push([x,z,x]);
  for(const [x,z,t] of ps){ if(LINES.some(c=>Math.abs(t-c)<ROAD/2+2.5)) continue; box('lam','#bfc3c8',x,0,z,1.3,Y,1.3); box('lam','#aeb2b7',x,Y-0.6,z,3,0.6,2); blockerC(x,z,1.5,1.5,Y); }
}
const TRAIN=[];
function buildTrain(){
  for(let k=0;k<3;k++){ const items=[]; let c=0; const add=(cc,x,y,z,sx,sy,sz)=>{ _vm.compose(_p.set(x,y,z),_q.identity(),_s.set(sx,sy,sz)); items.push({src:G.box,m:_vm.clone(),c:col(cc)}); c+=G.box.attributes.position.count; };
    add('#f4f6f8',0,1.6,0,2.8,2.6,10); add('#1f8a8a',0,0.55,0,2.86,0.4,10.02); add('#22344a',0,2.2,0,2.86,0.8,9.2); add('#3a3d42',0,0.1,0,1.8,0.5,8);
    if(k===0) add('#22344a',0,2.0,5.0,2.4,1.2,0.2); if(k===2) add('#22344a',0,2.0,-5.0,2.4,1.2,0.2);
    const m=new T.Mesh(mergeItems(items,c),M.phong); m.castShadow=true; scene.add(m); TRAIN.push(m); }
}
function railPoint(s,out){
  s=((s%RAIL.len)+RAIL.len)%RAIL.len; let lo=0,hi=RAIL.cum.length-1;
  while(hi-lo>1){ const mid=(lo+hi)>>1; if(RAIL.cum[mid]<=s) lo=mid; else hi=mid; }
  const a=RAIL.pts[lo], b=RAIL.pts[(lo+1)%RAIL.pts.length], t=(s-RAIL.cum[lo])/((RAIL.cum[lo+1]-RAIL.cum[lo])||1);
  out[0]=lerp(a[0],b[0],t); out[1]=lerp(a[1],b[1],t); return out;
}
const TURBINES=[];
function buildOutskirts(){
  for(let k=0;k<(LITE?22:48);k++){ const a=R1(0,TAU), r=R1(560,840), x=Math.sin(a)*r, z=Math.cos(a)*r; if(z>SHORE-80) continue;
    put('lam','ico1',pick(['#7f9a6a','#6f8c5c','#8aa576','#76925f']),x,-6,z,R1(130,240),R1(40,110),R1(130,240),R1(0,TAU)); }
  for(let k=0;k<(LITE?140:520);k++){ const x=R1(-640,640), z=R1(-640,L-10); if(Math.abs(x)<L+14&&z>-L-14) continue; pine(x,z,R1(1,2.2),0); }
  for(let k=0;k<7;k++) box('lam',pick(['#c9b45a','#a9c25a','#b8a04a','#8fb04a']),-L-55-k*36,0,R1(-200,140),32,0.06,R1(50,110));
  for(let k=0;k<7;k++){ const x=-L-90-k*46, z=-220+k*70+R1(-15,15);
    put('lam','taper','#f4f4f4',x,30,z,3.2,60,3.2); box('lam','#eaeaea',x,59,z,2.6,2.6,5.2);
    const rg=new T.Group(); rg.position.set(x,60.3,z+2.9); scene.add(rg); const B=new Batcher(0);
    for(let b=0;b<3;b++){ const a=b/3*TAU; put('lam','box','#f8f8f8',Math.cos(a)*10.5,Math.sin(a)*10.5,0,20,1.2,0.3,0,0,a,B); }
    put('lam','cone','#eaeaea',0,0,0.8,1.6,1.8,1.6,0,HP,0,B); B.build(rg); TURBINES.push({g:rg,sp:R1(0.6,1.0)}); }
  const rx=60, rz=-L-170;
  for(let k=0;k<8;k++) put('lam','taper',k%2?'#f4f4f4':'#d63031',rx,k*12+6,rz,4.2-k*0.42,12.05,4.2-k*0.42);
  put('blink','box',null,rx,97,rz,1,1,1);
}
const CLOUDS=[]; const cloudMat=new T.MeshLambertMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:0.15});
function buildClouds(){ for(let k=0;k<(LITE?10:24);k++){ const items=[]; let c=0, n=RI(4,7);
  for(let i=0;i<n;i++){ const s=R1(14,30); _vm.compose(_p.set(R1(-25,25),R1(-3,5),R1(-12,12)),_q.identity(),_s.set(s*R1(1.2,1.8),s*0.65,s)); items.push({src:G.ico1,m:_vm.clone(),c:null}); c+=G.ico1.attributes.position.count; }
  const m=new T.Mesh(mergeItems(items,c),cloudMat); m.position.set(R1(-1300,1300),R1(230,330),R1(-1300,900)); scene.add(m); CLOUDS.push(m); } }
let PLANE=null, PLANE_BLINK=null, HELI=null, ROTOR=null; const BALLOONS=[];
function buildAir(){
  { const g=new T.Group(), B=new Batcher(0);
    put('phong','cyl','#f4f6f8',0,0,0,4,30,4,0,HP,0,B); put('phong','cone','#f4f6f8',0,0,16.5,4,3,4,0,HP,0,B); put('phong','cone','#f4f6f8',0,0.4,-17,3.6,4,3.6,0,-HP,0,B);
    put('phong','box','#dfe3e8',0,-0.6,1,34,0.5,5,0,0,0,B); put('phong','box','#1f4e79',0,4,-14,0.4,6,4,0,0,0,B); put('phong','box','#dfe3e8',0,1,-15,12,0.35,3,0,0,0,B);
    put('phong','box','#1f4e79',0,-0.2,0,4.05,0.6,28,0,0,0,B);
    for(const s of [-1,1]) put('phong','cyl','#9aa0a6',s*7,-1.6,3,1.6,4,1.6,0,HP,0,B);
    B.build(g); const bl=new T.Mesh(new T.BoxGeometry(0.7,0.7,0.7),new T.MeshBasicMaterial({color:'#ff3030'})); bl.position.set(0,7.2,-15); g.add(bl);
    scene.add(g); PLANE=g; PLANE_BLINK=bl; }
  { const g=new T.Group(), B=new Batcher(0);
    put('phong','ico1','#c0392b',0,0,0,3.4,3,5.2,0,0,0,B); put('phong','box','#c0392b',0,0.4,-5,0.6,0.6,6,0,0,0,B); put('phong','box','#c0392b',0,1.2,-7.8,0.2,2,1.2,0,0,0,B);
    put('phong','box','#22344a',0,0.3,1.7,2.4,1.3,1.4,0,0,0,B);
    for(const s of [-1,1]) put('lam','box','#2a2d31',s*1.2,-2,0,0.15,0.15,4,0,0,0,B);
    for(const s of [-1,1]) put('lam','box','#2a2d31',s*1.2,-1.6,0,0.12,0.8,0.12,0,0,0,B);
    B.build(g); const rm=new T.MeshLambertMaterial({color:'#222'}); const r=new T.Mesh(new T.BoxGeometry(11,0.1,0.5),rm), r2=r.clone(); r2.rotation.y=HP;
    const rg=new T.Group(); rg.add(r,r2); rg.position.y=1.9; g.add(rg); scene.add(g); HELI=g; ROTOR=rg; }
  for(let k=0;k<3;k++){ const g=new T.Group(), B=new Batcher(0), cs=[['#e74c3c','#f1c40f'],['#3498db','#ecf0f1'],['#9b59b6','#2ecc71']][k];
    put('lam','ico1',cs[0],0,9,0,14,16,14,0,0,0,B); put('lam','cyl24',cs[1],0,9,0,14.3,3,14.3,0,0,0,B); put('lam','cone',cs[0],0,2.4,0,7,4,7,0,Math.PI,0,B);
    box('lam','#8b6a4a',0,-2.4,0,2.2,1.4,2.2,0,B); for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]) put('lam','box','#5a4634',a*1,-0.2,b*1,0.06,3.2,0.06,0,0,0,B);
    B.build(g); g.position.set(R1(-700,700),R1(110,170),R1(-400,150)); scene.add(g); BALLOONS.push({g,ph:R1(0,TAU),sp:R1(1.5,3)}); }
}
let WATER=null;
function buildWater(){
  const g=new T.PlaneGeometry(1600,520,150,48); g.rotateX(-HP); g.translate(-200,0,SHORE+260);
  const mat=new T.MeshPhongMaterial({color:'#2d7fa6',shininess:110,specular:'#cfeeff',flatShading:true,transparent:true,opacity:0.92});
  WATER=new T.Mesh(g,mat); WATER.position.y=-0.9; WATER.receiveShadow=true; WATER.frustumCulled=false; scene.add(WATER);
  WATER.userData.base=Float32Array.from(g.attributes.position.array);
  const far=new T.Mesh(new T.PlaneGeometry(7000,3000),mat); far.rotation.x=-HP; far.position.set(0,-0.96,SHORE+520+1500); scene.add(far);
  for(const s of [-1,1]){ const sd=new T.Mesh(new T.PlaneGeometry(2400,520),mat); sd.rotation.x=-HP; sd.position.set(-200+s*(800+1200),-0.96,SHORE+260); scene.add(sd); }
}
let LAMPHEADS=null, POOLS=null; const TLIGHT={mesh:null,axes:[]};
function buildInstanced(){
  const trunk=new T.MeshLambertMaterial({color:'#6b4a33'}), white=new T.MeshLambertMaterial({color:'#ffffff'});
  instanced(new T.CylinderGeometry(0.22,0.32,2.2,6),trunk,TREES.map(t=>({x:t.x,y:t.y+1.1*t.s,z:t.z,s:t.s})),true);
  instanced(new T.IcosahedronGeometry(1.9,0),white,TREES.map(t=>({x:t.x,y:t.y+t.s*3.5,z:t.z,s:t.s,ry:rng()*6,c:t.c})),true);
  instanced(new T.CylinderGeometry(0.2,0.3,1.6,6),trunk,PINES.map(t=>({x:t.x,y:t.y+0.8*t.s,z:t.z,s:t.s})),true);
  instanced(new T.ConeGeometry(1.8,5,7),white,PINES.map(t=>({x:t.x,y:t.y+t.s*3.9,z:t.z,s:t.s,c:t.c})),true);
  const poleMat=new T.MeshLambertMaterial({color:'#4a5058'});
  instanced(new T.CylinderGeometry(0.11,0.15,6,6),poleMat,SL.map(s=>({x:s.x,y:s.y+3,z:s.z})),true);
  instanced(new T.BoxGeometry(0.12,0.12,1.7),poleMat,SL.map(s=>{const [a,b]=rot(s.ry,0,0.85); return {x:s.x+a,y:s.y+5.95,z:s.z+b,ry:s.ry};}),true);
  LAMPHEADS=instanced(new T.BoxGeometry(0.42,0.16,0.7),new T.MeshBasicMaterial({color:'#9a978c'}),SL.map(s=>{const [a,b]=rot(s.ry,0,1.55); return {x:s.x+a,y:s.y+5.85,z:s.z+b,ry:s.ry};}));
  const pg=new T.PlaneGeometry(1,1); pg.rotateX(-HP);
  POOLS=instanced(pg,new T.MeshBasicMaterial({map:POOL_TEX,color:'#ffcf86',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),SL.map(s=>{const [a,b]=rot(s.ry,0,2.8); return {x:s.x+a,y:0.06,z:s.z+b,s:11};}));
  POOLS.renderOrder=2;
  const poles=[], heads=[], lamps=[];
  for(let a=0;a<NL;a++) for(let b=0;b<NL;b++){
    const nx=LINES[a], nz=LINES[b];
    for(const [sx,sz] of [[1,1],[-1,-1]]){
      const px=nx+sx*(ROAD/2+1.3), pz=nz+sz*(ROAD/2+1.3), i=Math.round(px/P), j=Math.round(pz/P);
      if(Math.abs(i)>N||Math.abs(j)>N||SPECIAL[i+','+j]==='stunt') continue;
      poles.push({x:px,y:SW+2.6,z:pz});
      heads.push({x:px-sx*0.45,y:SW+4.95,z:pz}); lamps.push({x:px-sx*0.45,y:SW+4.95,z:pz,axis:'z'});
      heads.push({x:px,y:SW+4.95,z:pz-sz*0.45}); lamps.push({x:px,y:SW+4.95,z:pz-sz*0.45,axis:'x'});
    }
  }
  instanced(new T.CylinderGeometry(0.12,0.14,5.2,6),new T.MeshLambertMaterial({color:'#2f3338'}),poles,true);
  instanced(new T.BoxGeometry(0.5,0.5,0.5),new T.MeshLambertMaterial({color:'#22252a'}),heads,false);
  TLIGHT.mesh=instanced(new T.SphereGeometry(0.29,10,8),new T.MeshBasicMaterial({color:'#ffffff'}),lamps.map(l=>({x:l.x,y:l.y,z:l.z,c:'#ff3b30'})));
  TLIGHT.axes=lamps.map(l=>l.axis);
  instanced(new T.ConeGeometry(0.3,0.75,8),new T.MeshLambertMaterial({color:'#ff6a1a'}),CONES.map(c=>({x:c.x,y:0.375,z:c.z})),true);
}
function buildParked(){
  let n=0, tries=0;
  const taken=[];
  while(n<44&&tries<900){ tries++;
    const vertical=rng()<0.5, li=RI(0,NL-1), k=RI(0,NL-2), c=LINES[li], t=lerp(LINES[k],LINES[k+1],R1(0.28,0.72)), side=rng()<0.5?-1:1;
    const x=vertical?c+side*5.4:t, z=vertical?t:c+side*5.4;
    if(Math.abs(x)>L-3||Math.abs(z)>L-3) continue;
    if(taken.some(p=>Math.hypot(p[0]-x,p[1]-z)<8)) continue;
    if(Math.hypot(x-SPAWN.x,z-SPAWN.z)<30) continue;
    const ry=vertical?(side>0?Math.PI:0):(side>0?HP:-HP);
    staticCar(pick(['coupe','coupe','coupe','offroad','van','pickup','taxi','sports']),pick(CARCOL),x,z,ry); taken.push([x,z]); n++;
  }
}
const SPAWN={x:0.5*P+3.1,z:14,h:Math.PI};
