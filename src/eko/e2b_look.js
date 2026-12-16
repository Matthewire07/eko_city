// =====================================================================
// EKO CITY: the look (Phase 3)
// Lagos building kits drawn on canvases (apartment blocks with burglar-proof
// bars and balconies, Afro-Brazilian old-town houses, 1970s offices with sun
// fins, duplexes, workshops), shopfront bands with signboards and awnings,
// gable / hip / flat roofs with water tanks, street furniture (electric poles
// and wires, gutters, kiosks, umbrellas, billboards, street lights), bridge
// direction signs, windows on the far skyline, and the harmattan haze.
// Shop and billboard names are invented; the developer reviews them.
// =====================================================================
const lgR=mulberry32(77031); const lr=(a,b)=>a+lgR()*(b-a), lp=a=>a[Math.floor(lgR()*a.length)];
// stable per-building randomness (independent of the order chunks are built in)
function lgHash(i,k){ let h=(Math.imul(i+1,374761393)+Math.imul(k+1,668265263))>>>0; h=Math.imul(h^(h>>>13),1274126177)>>>0; return ((h^(h>>>16))>>>0)/4294967296; }
const lgPick=(a,i,k)=>a[Math.floor(lgHash(i,k)*a.length)];

// ---------- facade textures (near-white, so each building's paint colour tints them) ----------
const LG_LIT=['#fff4d8','#e9f4ff','#ffe0a0','#f2fff0','#e9f4ff'];
function lgCanvas(w=256,h=256){ const a=mkC(w,h), e=mkC(w,h), g=a.getContext('2d'), ge=e.getContext('2d'); g.fillStyle='#f4f0e7'; g.fillRect(0,0,w,h); ge.fillStyle='#000'; ge.fillRect(0,0,w,h); return [a,e,g,ge]; }
function lgNoise(g,w,h,n,a){ for(let i=0;i<n;i++){ g.fillStyle=`rgba(50,40,30,${lgR()*a})`; g.fillRect(lgR()*w,lgR()*h,2,2); } }
function lgStain(g,x,y,w,len,a){ const gr=g.createLinearGradient(0,y,0,y+len); gr.addColorStop(0,`rgba(60,50,40,${a})`); gr.addColorStop(1,'rgba(60,50,40,0)'); g.fillStyle=gr; g.fillRect(x,y,w,len); }
// window with burglar-proof bars
function lgWindow(g,ge,x,y,w,h,lit=true){
  g.fillStyle='#55524c'; g.fillRect(x-2,y-2,w+4,h+4); g.fillStyle=lp(['#33414a','#3d4f57','#4a5f55','#2f3a40']); g.fillRect(x,y,w,h);
  g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(x,y,w,h*0.3);
  if(lit&&lgR()<0.4){ ge.fillStyle=lp(LG_LIT); ge.fillRect(x,y,w,h); }
  g.fillStyle='#24231f'; ge.fillStyle='#000'; for(let bx=x+3;bx<x+w;bx+=5){ g.fillRect(bx,y,1.4,h); ge.fillRect(bx,y,1.4,h); } g.fillRect(x,y+h*0.5,w,1.4); ge.fillRect(x,y+h*0.5,w,1.4); }
// apartment block, 4 floors per tile (13 m). v=0 plain, v=1 balconies, v=2 narrow windows and AC units
function lgApt(v){ const [a,e,g,ge]=lgCanvas(); lgNoise(g,256,256,700,0.07);
  for(let r=0;r<4;r++){ const y0=r*64;
    g.fillStyle='rgba(0,0,0,0.10)'; g.fillRect(0,y0+58,256,6); g.fillStyle='rgba(255,255,255,0.25)'; g.fillRect(0,y0+57,256,1.5);
    for(let b=0;b<4;b++){ const x0=b*64;
      if(v===1&&b%2===1){ g.fillStyle='#8f8a80'; g.fillRect(x0+4,y0+8,56,50); lgWindow(g,ge,x0+10,y0+12,18,34); lgWindow(g,ge,x0+34,y0+14,20,22);
        g.fillStyle='#e9e4da'; g.fillRect(x0+2,y0+40,60,3); g.fillStyle='#3b3a36'; for(let k=x0+4;k<x0+60;k+=4) g.fillRect(k,y0+43,1.5,14); g.fillRect(x0+2,y0+55,60,2);
        if(lgR()<0.5){ g.fillStyle=lp(['#d94f30','#3aa0d8','#f2c14e','#7bc043','#ffffff']); for(let k=0;k<4;k++) g.fillRect(x0+8+k*12,y0+30,8,9); } }   // washing on the line
      else { const w=v===2&&b%2===0?22:36; lgWindow(g,ge,x0+14,y0+16,w,28); lgStain(g,x0+14,y0+46,w,12,0.16);
        if(v===2&&b===3){ g.fillStyle='#dcdcd6'; g.fillRect(x0+40,y0+47,18,9); g.fillStyle='#9a9a94'; g.fillRect(x0+42,y0+50,14,1); g.fillRect(x0+42,y0+53,14,1); } } } }
  for(let k=0;k<10;k++) lgStain(g,lr(0,256),0,lr(3,10),lr(60,250),0.07);
  return [tex(a),tex(e)]; }
// Afro-Brazilian old-town house, 2 floors per tile (8 m): cornices, arched windows, louvred shutters
function lgOld(shut){ const [a,e,g,ge]=lgCanvas(); lgNoise(g,256,256,900,0.09);
  for(let r=0;r<2;r++){ const y0=r*128;
    g.fillStyle='rgba(255,255,255,0.55)'; g.fillRect(0,y0,256,8); g.fillStyle='rgba(0,0,0,0.18)'; g.fillRect(0,y0+8,256,4);
    for(let c=0;c<3;c++){ const cx=c*85+42, x=cx-20, top=y0+42, bot=y0+116;
      g.fillStyle='rgba(0,0,0,0.12)'; g.beginPath(); g.arc(cx,top,27,Math.PI,0); g.fill();
      g.fillStyle='#ece5d4'; g.beginPath(); g.arc(cx,top,24,Math.PI,0); g.lineTo(cx+24,bot+4); g.lineTo(cx-24,bot+4); g.fill();
      g.fillStyle='#2b2a27'; g.beginPath(); g.arc(cx,top,20,Math.PI,0); g.lineTo(cx+20,bot); g.lineTo(cx-20,bot); g.fill();
      if(lgR()<0.4){ if(lgR()<0.5){ ge.fillStyle=lp(LG_LIT); ge.fillRect(x+3,top,34,bot-top); } g.fillStyle=shut; g.fillRect(x-15,top-6,12,bot-top+6); g.fillRect(x+43,top-6,12,bot-top+6); }
      else { g.fillStyle=shut; g.beginPath(); g.arc(cx,top,20,Math.PI,0); g.lineTo(cx+20,bot); g.lineTo(cx-20,bot); g.fill(); g.fillStyle='rgba(0,0,0,0.3)'; for(let k=top-14;k<bot;k+=5) g.fillRect(x+2,k,36,1.5); g.fillRect(cx-0.75,top-20,1.5,bot-top+20); }
      lgStain(g,x-4,bot+4,48,10,0.2); } }
  for(let k=0;k<14;k++) lgStain(g,lr(0,256),0,lr(3,12),lr(80,256),0.09);
  return [tex(a),tex(e)]; }
// 1970s office block, 4 floors per tile (13 m): strip windows behind vertical sun fins
function lgOffice(){ const [a,e,g,ge]=lgCanvas(); lgNoise(g,256,256,500,0.06);
  for(let r=0;r<4;r++){ const y0=r*64; g.fillStyle='#2e3a44'; g.fillRect(0,y0+16,256,32); g.fillStyle='rgba(255,255,255,0.1)'; g.fillRect(0,y0+16,256,8);
    for(let c=0;c<16;c++) if(lgR()<0.35){ ge.fillStyle=lp(LG_LIT); ge.fillRect(c*16,y0+16,16,32); }
    g.fillStyle='#4a4f52'; for(let c=0;c<=16;c++) g.fillRect(c*16,y0+16,1.5,32); g.fillStyle='rgba(0,0,0,0.15)'; g.fillRect(0,y0+48,256,4); }
  for(let c=0;c<8;c++){ const x=c*32+12; g.fillStyle='#f6f2ea'; g.fillRect(x,0,7,256); g.fillStyle='rgba(0,0,0,0.22)'; g.fillRect(x+7,0,4,256); ge.fillStyle='#000'; ge.fillRect(x,0,11,256); }
  for(let k=0;k<8;k++) lgStain(g,lr(0,256),0,lr(3,8),lr(60,256),0.06);
  return [tex(a),tex(e)]; }
// duplex / bungalow, 2 floors per tile (8 m): windows with crossed security grilles under small hoods
function lgHouse(){ const [a,e,g,ge]=lgCanvas(); lgNoise(g,256,256,500,0.05);
  for(let r=0;r<2;r++){ const y0=r*128; g.fillStyle='rgba(0,0,0,0.12)'; g.fillRect(0,y0+120,256,8);
    for(let c=0;c<2;c++){ const x=c*128+30, y=y0+38, w=68, h=52;
      g.fillStyle='rgba(0,0,0,0.22)'; g.fillRect(x-6,y-12,w+12,8); g.fillStyle='#ffffff'; g.fillRect(x-4,y-4,w+8,h+8);
      g.fillStyle=lp(['#33414a','#3c4c44','#40372f']); g.fillRect(x,y,w,h); if(lgR()<0.35){ ge.fillStyle=lp(LG_LIT); ge.fillRect(x,y,w,h); }
      g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.strokeStyle='#d8d3c8'; g.lineWidth=2;
      for(let k=-h;k<w;k+=12){ g.beginPath(); g.moveTo(x+k,y); g.lineTo(x+k+h,y+h); g.stroke(); g.beginPath(); g.moveTo(x+k+h,y); g.lineTo(x+k,y+h); g.stroke(); } g.restore(); } }
  return [tex(a),tex(e)]; }
// workshop / warehouse, 2 floors per tile (8 m): roller shutters below, high windows above
function lgWork(){ const [a,e,g,ge]=lgCanvas(); lgNoise(g,256,256,1200,0.1);
  for(let c=0;c<4;c++) lgWindow(g,ge,c*64+16,40,32,20);
  g.fillStyle='rgba(0,0,0,0.15)'; g.fillRect(0,120,256,8);
  for(let c=0;c<2;c++){ const x=c*128+14, y=150, w=100, h=106; g.fillStyle='#8d9196'; g.fillRect(x,y,w,h); g.fillStyle='rgba(0,0,0,0.25)'; for(let k=y;k<y+h;k+=5) g.fillRect(x,k,w,1.5); g.fillStyle='#5f6368'; g.fillRect(x-4,y-8,w+8,8); }
  for(let k=0;k<10;k++) lgStain(g,lr(0,256),0,lr(3,10),lr(60,250),0.1);
  return [tex(a),tex(e)]; }
// shopfront band: three shops per 12 m, each with a painted signboard over a roller shutter or an open front full of goods
const LG_SHOPS=[['MAMA T PROVISIONS','#c8332f','#fff'],['GOD’S GRACE PHONES','#1f5fa8','#fff'],['BLESSED HANDS SALON','#d0478a','#fff'],['CHEMIST & STORES','#1f8a5b','#fff'],
  ['ADE SPARE PARTS','#222831','#f3c623'],['FINE TOUCH TAILORING','#6a3d9a','#fff'],['COLD DRINKS','#e07a1f','#fff'],['BUKA · HOT FOOD','#a8321e','#ffe9a8'],
  ['PRINTING & BINDING','#2b5d7a','#fff'],['FABRICS & LACE','#b8860b','#fff'],['POS · BANKING','#0f6b4f','#fff'],['VULCANIZER','#2d2d2d','#ff9f1c'],
  ['BARBING SALON','#14213d','#fca311'],['ELECTRICALS','#003f88','#ffd60a'],['AMALA SPOT','#5c3d2e','#ffe8c2']];
function lgShop(k){ const [a,e,g,ge]=lgCanvas(512,128); g.fillStyle='#e8e2d6'; g.fillRect(0,0,512,128);
  for(let u=0;u<3;u++){ const x=u*171+6, w=159, s=LG_SHOPS[(k*3+u)%LG_SHOPS.length];
    g.fillStyle=s[1]; g.fillRect(x,6,w,34); g.fillStyle=s[2]; g.textAlign='center'; g.textBaseline='middle';
    let fs=16; g.font=`700 ${fs}px "Chakra Petch",sans-serif`; while(g.measureText(s[0]).width>w-10&&fs>8){ fs--; g.font=`700 ${fs}px "Chakra Petch",sans-serif`; } g.fillText(s[0],x+w/2,24);
    ge.fillStyle='#3a3a3a'; ge.fillRect(x,6,w,34);
    if((k+u)%3===0){ g.fillStyle='#9a9ea3'; g.fillRect(x,46,w,82); g.fillStyle='rgba(0,0,0,0.22)'; for(let y=46;y<128;y+=4) g.fillRect(x,y,w,1.2); }
    else { g.fillStyle='#2c2722'; g.fillRect(x,46,w,82); ge.fillStyle='#2f2a22'; ge.fillRect(x,46,w,82); ge.fillStyle='#8a8578'; ge.fillRect(x+8,48,w-16,3);
      for(let y=54;y<112;y+=14) for(let gx=x+4;gx<x+w-6;gx+=7){ g.fillStyle=lp(['#d94f30','#f2c14e','#3aa0d8','#7bc043','#e6e6e6','#9b5de5','#f15bb5']); g.fillRect(gx,y,5,8); }
      g.fillStyle='#5a4b3c'; g.fillRect(x+w*0.35,100,w*0.3,28); } }
  g.fillStyle='#cfc8ba'; for(let u=0;u<=3;u++) g.fillRect(u*171-3,0,8,128); ge.fillStyle='#000'; for(let u=0;u<=3;u++) ge.fillRect(u*171-3,0,8,128);
  return [tex(a),tex(e)]; }
// billboards (one atlas, four invented adverts) and bridge direction signs (one atlas)
const LG_ADS=[['EKO LAGOON FERRIES','Beat the traffic. Take the water.','#0e6e8c','#fff'],['SUNNY MALT','Drink the sunshine','#e9a41e','#3a1d00'],
  ['KEEP EKO CLEAN','Your city. Your gutter. Your pride.','#1f7a3a','#fff'],['MEGA NOODLES','Ready in 3 minutes','#c8332f','#ffe08a']];
function lgAdAtlas(){ const [a,e,g,ge]=lgCanvas(512,1024);
  LG_ADS.forEach((ad,k)=>{ const y=k*256; g.fillStyle=ad[2]; g.fillRect(0,y,512,256); g.fillStyle='rgba(255,255,255,0.12)'; g.beginPath(); g.arc(420,y+60,140,0,TAU); g.fill();
    g.fillStyle=ad[3]; g.textAlign='center'; g.textBaseline='middle'; g.font='800 54px "Chakra Petch",sans-serif'; g.fillText(ad[0],256,y+100,480); g.font='600 28px "Chakra Petch",sans-serif'; g.fillText(ad[1],256,y+170,470);
    g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(0,y+246,512,10); ge.fillStyle='#8a8a8a'; ge.fillRect(0,y,512,246); });
  return [tex(a,false),tex(e,false)]; }
const LG_SIGNS=[];   // filled in by lgBridgeSigns (text for each sign)
function lgSignAtlas(){ const n=Math.max(1,LG_SIGNS.length), [a,e,g,ge]=lgCanvas(512,128*n);
  LG_SIGNS.forEach((s,k)=>{ const y=k*128; g.fillStyle='#1f6b3a'; g.fillRect(0,y,512,128); g.strokeStyle='#fff'; g.lineWidth=5; g.strokeRect(8,y+8,496,112);
    g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'; g.font='800 40px "Chakra Petch",sans-serif'; g.fillText('↑ '+s[0].toUpperCase(),256,y+50,470); g.font='600 24px "Chakra Petch",sans-serif'; g.fillText(s[1],256,y+94,470);
    ge.fillStyle='#777'; ge.fillRect(0,y,512,128); });
  return [tex(a,false),tex(e,false)]; }
// a plane whose UVs show one row of an atlas
function lgAtlasPlane(k,n){ const g=new T.PlaneGeometry(1,1), uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setY(i,1-(k+1-uv.getY(i))/n); return g.toNonIndexed(); }

{ for(let v=0;v<3;v++){ const [a,e]=lgApt(v); M['lgApt'+v]=emiMat(a,e,true,1.0); }
  ['#3f6b4a','#6b4a2e'].forEach((c,i)=>{ const [a,e]=lgOld(c); M['lgOld'+i]=emiMat(a,e,true,1.0); });
  { const [a,e]=lgOffice(); M.lgOffice=emiMat(a,e,true,0.9); }
  { const [a,e]=lgHouse(); M.lgHouse=emiMat(a,e,true,1.0); }
  { const [a,e]=lgWork(); M.lgWork=emiMat(a,e,true,0.8); }
  for(let k=0;k<5;k++){ const [a,e]=lgShop(k); M['lgShop'+k]=emiMat(a,e,true,0.7); }
  { const [a,e]=lgAdAtlas(); M.lgBill=emiMat(a,e,true,0.7,0.05); } }
const LG_TILE={lgApt0:13,lgApt1:13,lgApt2:13,lgOffice:13,lgOld0:8,lgOld1:8,lgHouse:8,lgWork:8};
function lgTile(m){ return LG_TILE[m]||(m.startsWith('glass')?16:m.startsWith('mid')?13:8); }
const LG_WIRE=new T.LineBasicMaterial({color:'#1c1c1c'});
const LG_RUST=['#8a5a3c','#9aa3a8','#7d6b5a','#a7623f','#8e979c','#6f7a80'], LG_TILES=['#8c3b2a','#6f3a2c','#3f5d6e','#2f5a45','#7a2e2e','#5b4a3f'];
const LG_SHOP_P={dense:0.65,oldmarket:0.85,market:0.5,interchange:0.6,commercial:0.25,oldres:0.2,workshop:0.15,campus:0.1};

// ---------- one detailed building ----------
function lgRoofType(b,i){ if(b.h>22) return 'flat';
  if(b.mat==='lgHouse') return 'hip'; if(b.mat.startsWith('lgOld')) return lgHash(i,1)<0.7?'gable':'flat';
  if(b.st==='workshop'||b.st==='market'||b.st==='port') return 'gable';
  if(b.st==='oldres') return lgHash(i,1)<0.45?'hip':'flat';
  return 'flat'; }
function lgBuilding(b,i0,B){ const i=b.hid!=null?b.hid:i0; if(b.pilot) return lgPilotBuilding(b,i,B);
  fbox(b.mat,b.x,0,b.z,b.w,b.h,b.d,lgTile(b.mat),lgTile(b.mat),b.c,0,(i%8)/8,B);
  const rt=lgRoofType(b,i), H=b.h;
  if(rt==='flat'){
    put('lam','box','#bdb7aa',b.x,H+0.35,b.z,b.w+0.2,0.7,b.d+0.2,0,0,0,B); put('lam','box','#8f8a80',b.x,H+0.3,b.z,b.w-0.8,0.62,b.d-0.8,0,0,0,B);
    if(b.tank||lgHash(i,2)<0.35){ const n=1+Math.floor(lgHash(i,6)*3); for(let k=0;k<n;k++){ const tx=b.x+b.w*(0.3-k*0.18), tz=b.z-b.d*0.22, c=lgHash(i,7+k)<0.8?'#1d1f22':'#2a5d8f';
        put('lam','box','#6a6d72',tx,H+0.9,tz,2.0,1.2,2.0,0,0,0,B); put('lam','cyl6',c,tx,H+2.2,tz,1.6,1.6,1.6,0,0,0,B); } }
    if(lgHash(i,10)<0.18) put('lam','cyl6','#e9e8e3',b.x-b.w*0.3,H+1.4,b.z+b.d*0.3,1.3,0.12,1.3,0.7,0.6,0,B);           // satellite dish
    if((b.st==='dense'||b.st==='oldmarket'||b.st==='market')&&lgHash(i,11)<0.14){                                       // next floor not built yet: columns with rebar
      for(const sx of [-1,0,1]) for(const sz of [-1,1]){ const px=b.x+sx*(b.w/2-0.4), pz=b.z+sz*(b.d/2-0.4); put('lam','box','#a9a59c',px,H+0.9,pz,0.45,1.2,0.45,0,0,0,B); put('lam','box','#5a4a3e',px,H+2.2,pz,0.08,1.5,0.08,0,0,0,B); } }
  } else if(rt==='gable'){ const ang=0.3, along=b.w>=b.d, span=along?b.d:b.w, rise=span/2*Math.tan(ang), col=lgPick(LG_RUST,i,12), sl=span/2/Math.cos(ang)+0.4;
    if(along){ put('lam','prism',b.c,b.x,H,b.z,b.d,rise,b.w,HP,0,0,B); for(const s of [-1,1]) put('corr','box',col,b.x,H+rise/2+0.1,b.z+s*span/4,b.w+0.8,0.12,sl,0,s*ang,0,B); }
    else { put('lam','prism',b.c,b.x,H,b.z,b.w,rise,b.d,0,0,0,B); for(const s of [-1,1]) put('corr','box',col,b.x+s*span/4,H+rise/2+0.1,b.z,sl,0.12,b.d+0.8,0,0,-s*ang,B); }
  } else { const rise=Math.min(b.w,b.d)*0.32; put('lam','pyr',lgPick(LG_TILES,i,13),b.x,H+rise/2,b.z,b.w+1.2,rise,b.d+1.2,0,0,0,B); }
  // shopfronts on the ground floor, under a corrugated awning
  const sp=LG_SHOP_P[b.st]||0;
  if(sp&&lgHash(i,3)<sp&&b.mat!=='lgHouse'&&H>=5.5&&Math.min(b.w,b.d)>=5){
    fbox('lgShop'+Math.floor(lgHash(i,4)*5),b.x,0,b.z,b.w+0.3,3.6,b.d+0.3,12,3.6,'#ffffff',0,Math.floor(lgHash(i,5)*3)/3,B);
    put('corr','box',lgPick(['#9aa3a8','#a7623f','#3c7a5a','#2e5f8a','#8e979c'],i,14),b.x,3.72,b.z,b.w+1.8,0.1,b.d+1.8,0,0,0,B);
    if(lgHash(i,15)<0.35) put('lam','box',lgHash(i,16)<0.5?'#3f6e3a':'#b03a2e',b.x+b.w/2+0.8,0.5,b.z+lgHash(i,17)*b.d/2,0.8,1.0,1.3,0,0,0,B);   // generator
  }
  if(H<20&&i%3===0) put('lam','box','#d8d8d4',b.x-b.w/2-0.3,H*0.55,b.z+(lgHash(i,18)-0.5)*b.d/2,0.6,0.7,1.1,0,0,0,B);   // AC unit
}

// ---------- street furniture (planned once, built with each chunk) ----------
const FCH=new Map();   // chunk key -> [{t,...}]
function lgAddF(o){ const k=chunkKey(o.x,o.z); let l=FCH.get(k); if(!l){ l=[]; FCH.set(k,l); } l.push(o); }
// buildings on a 20 m grid, to keep furniture out of them
const LG_BG=new Map(); function lgIndexBuildings(){ EB.forEach((b,i)=>{ for(let x=Math.floor((b.x-b.w/2)/20);x<=Math.floor((b.x+b.w/2)/20);x++) for(let z=Math.floor((b.z-b.d/2)/20);z<=Math.floor((b.z+b.d/2)/20);z++){ const k=x+','+z; let l=LG_BG.get(k); if(!l){ l=[]; LG_BG.set(k,l); } l.push(i); } }); }
function lgBHit(x0,z0,x1,z1){ for(let x=Math.floor(x0/20);x<=Math.floor(x1/20);x++) for(let z=Math.floor(z0/20);z<=Math.floor(z1/20);z++){ const l=LG_BG.get(x+','+z); if(l) for(const i of l){ const b=EB[i]; if(x1>b.x-b.w/2&&x0<b.x+b.w/2&&z1>b.z-b.d/2&&z0<b.z+b.d/2) return true; } } return plOccHit(x0,z0,x1,z1); }
function lgFree(x,z,r){ return !isWater(x,z)&&!nearBridge(x,z,3)&&!roadHit(x-r,z-r,x+r,z+r,0.1)&&!lgBHit(x-r,z-r,x+r,z+r)&&!inLandmark(x-r,z-r,x+r,z+r); }
// where the new street rules apply, check against the buildings the old rules would have placed there, so the random sequence (and the rest of the city) stays the same
function lgFreeP(x,z,r){ if(!inNew(x,z)) return lgFree(x,z,r); if(isWater(x,z)||nearBridge(x,z,3)||roadHit(x-r,z-r,x+r,z+r,0.1)||inLandmark(x-r,z-r,x+r,z+r)) return false;
  return !plGhostHit(x-r,z-r,x+r,z+r); }
const LG_GUTTER=new Set(['dense','workshop','market','oldmarket','interchange','oldres']);
const LG_KIOSK=new Set(['dense','workshop','market','oldmarket','interchange','oldres','campus']);
function lgFurniture(){ lgIndexBuildings();
  for(const r of ROADS){ if(r.cls==='plaza') continue; const d=districtAt((r.x0+r.x1)/2,(r.z0+r.z1)/2), st=d&&d.style;
    const len=r.horiz?r.x1-r.x0:r.z1-r.z0, a0=r.horiz?r.x0:r.z0, half=(r.horiz?r.z1-r.z0:r.x1-r.x0)/2, c=r.horiz?(r.z0+r.z1)/2:(r.x0+r.x1)/2;
    const at=(t,off)=>r.horiz?[a0+t,c+off]:[c+off,a0+t];
    // electric poles with wires along one side of local and arterial roads
    if((r.cls==='loc'||r.cls==='art')&&st&&st!=='towers'&&st!=='airport'){ let prev=null; const side=r.cls==='art'?-1:1;
      for(let t=6;t<len-4;t+=29){ const [x,z]=at(t,side*(half+(r.cls==='art'?1.4:0.9))); if(!lgFreeP(x,z,0.35)){ prev=null; continue; }
        const tr=ekoRng()<0.08; if(inNew(x,z)&&(r.cls==='loc'||lgBHit(x-0.35,z-0.35,x+0.35,z+0.35))){ prev=null; continue; } lgAddF({t:'pole',x,z,horiz:r.horiz,tr}); blockerC(x,z,0.4,0.4,9);
        if(prev) lgAddF({t:'wire',x:prev[0],z:prev[1],bx:x,bz:z,horiz:r.horiz}); prev=[x,z]; } }
    // street lights on expressways (both sides) and arterial roads (the other side from the poles)
    if(r.cls==='exp'||r.cls==='art') for(const side of r.cls==='exp'?[-1,1]:[1]) for(let t=10;t<len-6;t+=38){ const [x,z]=at(t,side*(half+1.0)); if(!lgFree(x,z,0.3)) continue;
      lgAddF({t:'light',x,z,horiz:r.horiz,side}); blockerC(x,z,0.35,0.35,9); }
    // billboards beside the big roads
    if(r.cls==='exp'||r.cls==='art') for(let t=60,n=0;t<len-40;t+=170,n++){ const side=n%2?1:-1, [x,z]=at(t,side*(half+7)); const hw=6.5;
      if(!lgFree(x,z,1)||lgBHit(x-(r.horiz?1:hw),z-(r.horiz?hw:1),x+(r.horiz?1:hw),z+(r.horiz?hw:1))) continue;
      lgAddF({t:'bill',x,z,horiz:r.horiz,ad:(n+Math.floor(t))%LG_ADS.length}); for(const s of [-1,1]){ const [px,pz]=r.horiz?[x,z+s*4.5]:[x+s*4.5,z]; blockerC(px,pz,0.5,0.5,13); } }
    // open concrete gutters beside local roads in the older, busier districts (static), with gaps where other roads cross
    if(r.cls==='loc'&&LG_GUTTER.has(st)){ const cuts=[]; for(const o of ROADS){ if(o===r) continue; const lo=r.horiz?o.x0:o.z0, hi=r.horiz?o.x1:o.z1;
        const ov=r.horiz?(o.z1>r.z0-2&&o.z0<r.z1+2):(o.x1>r.x0-2&&o.x0<r.x1+2); if(ov&&hi>a0&&lo<a0+len) cuts.push([lo-a0-1.2,hi-a0+1.2]); }
      cuts.sort((p,q)=>p[0]-q[0]); let s=0; const segs=[]; for(const [lo,hi] of cuts){ if(lo>s+2) segs.push([s,lo]); s=Math.max(s,hi); } if(len>s+2) segs.push([s,len]);
      for(const [s0,s1] of segs) for(const side of [-1,1]){ const m=(s0+s1)/2, L2=s1-s0, [x,z]=at(m,side*(half+0.35)), [lx,lz]=at(m,side*(half+0.78));
        if(isWater(x,z)) continue;
        if(r.horiz){ flat('#34322d',x,0.004,z,L2,0.7); put('lam','box','#a9a497',lx,0.02,lz,L2,0.16,0.16); }
        else { flat('#34322d',x,0.004,z,0.7,L2); put('lam','box','#a9a497',lx,0.02,lz,0.16,0.16,L2); } } }
  }
  // kiosks with umbrellas at street corners
  for(const d of DISTRICTS){ if(!d.xs||!LG_KIOSK.has(d.style)) continue;
    for(let i=1;i<d.xs.length-1;i++) for(let j=1;j<d.zs.length-1;j++){ if(ekoRng()>0.32) continue; const sx=ePick([-1,1]), sz=ePick([-1,1]), o=d.rw/2+2.3, x=d.xs[i]+sx*o, z=d.zs[j]+sz*o;
      if(!lgFreeP(x,z,1.6)) continue; const kc=ePick(['#f2c14e','#2e86c1','#27ae60','#c0392b','#ecf0f1','#8e44ad','#e67e22']), ku=ePick([['#c0392b','#f4f1ea'],['#2e86c1','#f2c14e'],['#27ae60','#f4f1ea'],['#e67e22','#2c3e50']]); if(inNew(x,z)) continue; lgAddF({t:'kiosk',x,z,c:kc,u:ku,sx,sz});
      blockerC(x,z,2.4,2.2,2.6); } }
  // furniture in places with no buildings still needs a chunk
  for(const k of FCH.keys()) if(!ECH.has(k)){ const [ci,cj]=k.split(',').map(Number); ECH.set(k,{k,cx:ci*ECH_SIZE-1400+ECH_SIZE/2,cz:cj*ECH_SIZE-1100+ECH_SIZE/2,i0:0,i1:-1,g:null}); }
}
const LG_ADGEO=LG_ADS.map((_,k)=>lgAtlasPlane(k,LG_ADS.length));
function lgChunkExtras(ch,B,grp){ const l=FCH.get(ch.k); if(!l) return; const wires=[];
  for(const f of l){ const {x,z}=f;
    if(f.t==='fn'){ f.fn(B,wires); continue; }
    if(f.t==='pole'){ put('lam','cyl6','#9d9a92',x,4.5,z,0.28,9,0.28,0,0,0,B); put('lam','box','#6d6a63',x,8.4,z,f.horiz?0.14:1.6,0.14,f.horiz?1.6:0.14,0,0,0,B);
      if(f.tr) put('lam','cyl6','#7b7f84',x+(f.horiz?0:0.5),7.2,z+(f.horiz?0.5:0),0.7,1.0,0.7,0,0,0,B); }
    else if(f.t==='wire'){ for(const o of [-0.65,0.65]){ const ox=f.horiz?0:o, oz=f.horiz?o:0; let px=x+ox, pz=z+oz, py=8.5;
        for(let s=1;s<=5;s++){ const t=s/5, nx=x+(f.bx-x)*t+ox, nz=z+(f.bz-z)*t+oz, ny=8.5-0.9*4*t*(1-t); wires.push(px,py,pz,nx,ny,nz); px=nx; py=ny; pz=nz; } } }
    else if(f.t==='light'){ const ax=f.horiz?0:-f.side*1.8, az=f.horiz?-f.side*1.8:0;
      put('lam','cyl6','#5b5e63',x,4.6,z,0.22,9.2,0.22,0,0,0,B); put('lam','box','#5b5e63',x+ax/2,9.1,z+az/2,f.horiz?0.12:1.9,0.12,f.horiz?1.9:0.12,0,0,0,B);
      put('glow','box','#fff3c8',x+ax,9.0,z+az,f.horiz?0.45:0.9,0.14,f.horiz?0.9:0.45,0,0,0,B); }
    else if(f.t==='bill'){ const ry=f.horiz?HP:0, s=[-1,1];
      for(const k of s){ const [px,pz]=f.horiz?[x,z+k*4.5]:[x+k*4.5,z]; put('lam','box','#4a4d52',px,4.5,pz,0.45,9,0.45,0,0,0,B); }
      put('lam','box','#3b3e44',x,10.5,z,f.horiz?0.5:13.4,6.4,f.horiz?13.4:0.5,0,0,0,B);
      for(const k of s){ const [px,pz]=f.horiz?[x+k*0.27,z]:[x,z+k*0.27]; put('lgBill',LG_ADGEO[f.ad],'#ffffff',px,10.5,pz,12.8,6,1,ry+(k<0?Math.PI:0),0,0,B); } }
    else if(f.t==='kiosk'){ put('lam','box',f.c,x,1.2,z,2.4,2.4,2.2,0,0,0,B); put('lam','box','#e9e5dc',x,2.5,z,2.8,0.18,2.6,0,0,0,B);
      put('lam','box','#2a2a2a',x-f.sx*1.21,1.45,z,0.04,0.9,1.5,0,0,0,B);
      const ux=x-f.sx*2.6, uz=z+f.sz*0.4; put('lam','cyl6','#d9d9d4',ux,1.3,uz,0.08,2.6,0.08,0,0,0,B); put('lam','cone8',f.u[0],ux,2.85,uz,3.4,0.7,3.4,0,0,0,B); put('lam','cone8',f.u[1],ux,2.86,uz,1.4,0.72,1.4,0,0,0,B);
      for(const k of [-1,1]) put('lam','box','#e8e6e0',ux+k*0.9,0.25,uz+0.7,0.45,0.5,0.45,0,0,0,B); }
  }
  if(wires.length){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(wires,3)); const m=new T.LineSegments(g,LG_WIRE); grp.add(m); }
}

// ---------- bridge direction signs ----------
function lgBridgeSigns(){ const items=[];
  for(const b of BRIDGES){ for(const end of [0,1]){ const s=end?b.len-28:28, far=end?[b.ax-b.ux*40,b.az-b.uz*40]:[b.bx+b.ux*40,b.bz+b.uz*40], dd=districtAt(far[0],far[1]);
      LG_SIGNS.push([dd?dd.name:'City',b.name.toUpperCase()]); items.push({b,s,end,k:LG_SIGNS.length-1}); } }
  const [a,e]=lgSignAtlas(); M.lgSigns=emiMat(a,e,true,0.6,0.05);
  for(const {b,s,end,k} of items){ const h=bridgeProfile(b,s), x=b.ax+b.ux*s, z=b.az+b.uz*s;
    for(const sd of [-1,1]){ const [ox,oz]=rot(b.ry,sd*(b.w/2+0.3),0); put('lam','box','#6d7076',x+ox,h+3.5,z+oz,0.35,7,0.35,b.ry); }
    put('lam','box','#6d7076',x,h+7.1,z,b.w+0.8,0.4,0.4,b.ry);
    const [fx,fz]=rot(b.ry,0,end?0.25:-0.25); put('lgSigns',lgAtlasPlane(k,LG_SIGNS.length),'#ffffff',x+fx,h+5.6,z+fz,9,2.25,1,b.ry+(end?0:Math.PI)); }
}

// ---------- far skyline: windows on the low-detail shell, mapped from world position ----------
{ const _es=ekoShell; ekoShell=function(){ _es();
    const m=new T.MeshLambertMaterial({map:M.lgApt0.map,emissiveMap:M.lgApt0.emissiveMap,emissive:0xffffff,emissiveIntensity:0}); emissiveMats.push({m,k:0.9,base:0});
    m.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n  { vec4 ekw=modelMatrix*instanceMatrix*vec4(position,1.0); if(abs(normal.y)>0.5) vUv=vec2(0.02,0.985); else if(abs(normal.x)>0.5) vUv=vec2(ekw.z,ekw.y)/13.0; else vUv=vec2(ekw.x,ekw.y)/13.0; }'); };
    m.customProgramCacheKey=()=>'ekoShell'; EKO_SHELL.material=m; }; }

// ---------- weather: harmattan haze (Eko City only) ----------
let hAmt=0; const LG_DUST=new T.Color('#cdb994'), _lgc=new T.Color();
{ const _u=updateEnv; updateEnv=function(dt){ const hm=weather==='harmattan'; if(hm) weather='clear'; _u(dt); if(hm) weather='harmattan';
    hAmt=lerp(hAmt,hm?1:0,Math.min(1,dt*0.8)); if(hAmt<0.01||indoor) return;
    _lgc.copy(LG_DUST).multiplyScalar(1-night*0.85);
    skyU.hor.value.lerp(_lgc,hAmt*0.85); skyU.top.value.lerp(_lgc,hAmt*0.6); skyU.sunVis.value*=1-0.5*hAmt; skyU.stars.value*=1-hAmt;
    scene.fog.color.copy(skyU.hor.value); renderer.setClearColor(scene.fog.color);
    scene.fog.near=lerp(scene.fog.near,45,hAmt); scene.fog.far=lerp(scene.fog.far,520,hAmt);
    sun.intensity*=1-0.35*hAmt; if(night<0.5) sun.color.lerp(_lgc.set('#ffd2a0'),0.5*hAmt); }; }
{ const wg=GROUPS.find(g=>g.label==='Weather'); if(wg&&!wg.opts.some(o=>o[0]==='harmattan')) wg.opts.push(['harmattan','Harmattan haze']); }
