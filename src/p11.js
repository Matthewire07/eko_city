// ================= BLOCKCRAFT 2: chunked voxel world =================
function blockcraft(){
  openOv('Blockcraft','craft');
  const body=$('ovBody');
  body.insertAdjacentHTML('beforeend',`<div class="mc" id="mc"><canvas id="mcC"></canvas><i class="xh"></i>
    <div class="mchud"><div class="mcstat" id="mcStat"></div><div class="mchearts" id="mcHearts"></div><div class="mchot" id="mcHot"></div></div>
    <div class="mcmsg" id="mcMsg"></div>
    <div class="bcstick stickzone" id="mcZone"><div class="stickbase" id="mcBase"><i id="mcKnob"></i></div></div>
    <div class="mcbtns" id="mcBtns"><button data-a="jump">Jump</button><button data-a="down">Down</button><button data-a="break">Break</button><button data-a="place">Place</button><button data-a="inv">Items</button><button data-a="fly">Fly</button></div>
    <div class="mcinv" id="mcInv"></div><div class="mcmenu" id="mcMenu"></div></div>`);
  const cv=$('mcC'), R2=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'}); R2.setPixelRatio(Math.min(coarse?1.25:1.5,devicePixelRatio));
  const sc=new T.Scene(), cam=new T.PerspectiveCamera(72,1,0.05,400); sc.add(cam); sc.fog=new T.Fog('#9fd0ff',60,110);
  // ---------- blocks ----------
  const SX=192, SZ=192, SY=80, SEA=30, CS=16, NCX=SX/CS, NCZ=SZ/CS;
  const B=[ // name, [top,side,bottom] tile names, flags: s solid, o opaque, c cutout(cross/leaves/glass), w water, x cross, e emissive, h hardness
    null,
    ['Grass',['grass_top','grass_side','dirt'],'so',0.6],['Dirt',['dirt'],'so',0.5],['Stone',['stone'],'so',1.5],['Cobblestone',['cobble'],'so',1.8],['Sand',['sand'],'so',0.5],['Gravel',['gravel'],'so',0.6],
    ['Oak Log',['log_top','log_side','log_top'],'so',1.2],['Oak Leaves',['leaves'],'sc',0.2],['Oak Planks',['planks'],'so',1.0],['Glass',['glass'],'sc',0.3],['Water',['water'],'w',99],['Bedrock',['bedrock'],'so',999],
    ['Coal Ore',['coal'],'so',2],['Iron Ore',['iron'],'so',2.4],['Gold Ore',['gold'],'so',2.6],['Diamond Ore',['diamond'],'so',3],['Snowy Grass',['snow','snow_side','dirt'],'so',0.6],
    ['Birch Log',['birch_top','birch_side','birch_top'],'so',1.2],['Birch Leaves',['birch_leaves'],'sc',0.2],['Spruce Log',['spruce_top','spruce_side','spruce_top'],'so',1.2],['Spruce Leaves',['spruce_leaves'],'sc',0.2],
    ['Cactus',['cactus_top','cactus_side','cactus_top'],'so',0.4],['Bricks',['bricks'],'so',2],['Stone Bricks',['stone_bricks'],'so',1.8],['White Wool',['wool_w'],'so',0.4],['Red Wool',['wool_r'],'so',0.4],['Blue Wool',['wool_b'],'so',0.4],['Yellow Wool',['wool_y'],'so',0.4],
    ['Glowstone',['glowstone'],'soe',0.4],['Poppy',['poppy'],'x',0.05],['Dandelion',['dandelion'],'x',0.05],['Tall Grass',['tallgrass'],'x',0.05],
    ['Crafting Table',['craft_top','craft_side','planks'],'so',1.2],['Bookshelf',['planks','bookshelf','planks'],'so',1.2],['TNT',['tnt_top','tnt_side','tnt_bottom'],'so',0.1],['Snow Block',['snow'],'so',0.4],['Black Wool',['wool_k'],'so',0.4],['Green Wool',['wool_g'],'so',0.4]];
  const NB=B.length, SOLID=new Uint8Array(NB), OPAQ=new Uint8Array(NB), CUT=new Uint8Array(NB), CROSS=new Uint8Array(NB), EMI=new Uint8Array(NB);
  B.forEach((b,i)=>{ if(!b) return; const f=b[2]; SOLID[i]=f.includes('s')?1:0; OPAQ[i]=f.includes('o')?1:0; CUT[i]=f.includes('c')?1:0; CROSS[i]=f.includes('x')?1:0; EMI[i]=f.includes('e')?1:0; });
  const ID={}; B.forEach((b,i)=>{ if(b) ID[b[0]]=i; });
  // ---------- texture atlas ----------
  const TILE=16, AT=8, atlas=mkC(TILE*AT,TILE*AT), ag=atlas.getContext('2d'), TI={}; let tn=0;
  let rs=1234567; const rr=()=>{ rs=(rs*16807)%2147483647; return rs/2147483647; };
  function paint(name,fn){ const tx=(tn%AT)*TILE, ty=Math.floor(tn/AT)*TILE; TI[name]=tn++; ag.save(); ag.translate(tx,ty); ag.beginPath(); ag.rect(0,0,TILE,TILE); ag.clip(); fn((x,y,c)=>{ ag.fillStyle=c; ag.fillRect(x,y,1,1); }); ag.restore(); }
  const shade=(hex,v)=>{ const c=new T.Color(hex).multiplyScalar(v); return '#'+new T.Color(Math.min(1,c.r),Math.min(1,c.g),Math.min(1,c.b)).getHexString(); };
  const noisy=(base,a=0.18)=>px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(base,1-a+rr()*a*2)); };
  paint('grass_top',noisy('#5fa33a',0.2)); paint('dirt',noisy('#8a5d3b',0.2)); paint('stone',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade('#8b8b8b',0.85+rr()*0.25)); for(let k=0;k<5;k++){ const x=rr()*14|0,y=rr()*15|0; px(x,y,'#6d6d6d'); px(x+1,y,'#6d6d6d'); } });
  paint('grass_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const g=y<3||(y<5&&rr()<0.5); px(x,y,g?shade('#5fa33a',0.8+rr()*0.3):shade('#8a5d3b',0.8+rr()*0.35)); } });
  paint('cobble',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade('#7a7a7a',0.75+rr()*0.35)); for(let k=0;k<7;k++){ const cx=rr()*16|0, cy=rr()*16|0; for(let a=0;a<12;a++){ const ang=a/12*TAU; px((cx+Math.cos(ang)*3+16|0)%16,(cy+Math.sin(ang)*2.4+16|0)%16,'#4f4f4f'); } } });
  paint('sand',noisy('#dccf9a',0.1)); paint('gravel',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(rr()<0.5?'#857b76':'#6d6461',0.8+rr()*0.4)); });
  paint('log_top',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const d=Math.hypot(x-7.5,y-7.5); px(x,y,d>7?'#6b5132':shade((d|0)%2?'#b28a57':'#9c7646',0.9+rr()*0.15)); } });
  paint('log_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(x%4===0?'#4e3a22':'#6b5132',0.85+rr()*0.3)); });
  const leaves=(base)=>px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,rr()<0.14?'rgba(0,0,0,0)':shade(base,0.7+rr()*0.5)); };
  paint('leaves',leaves('#3f8a2a')); paint('planks',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const edge=y%4===3||((x+(y>>2)*5)%16===0); px(x,y,edge?'#7a5a32':shade('#b48a52',0.88+rr()*0.2)); } });
  paint('glass',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const b=x===0||y===0||x===15||y===15; const glint=(x-y===4||x-y===5)&&x>3&&x<10; px(x,y,b?'#d8eef5':glint?'rgba(255,255,255,0.8)':'rgba(0,0,0,0)'); } });
  paint('water',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,`rgba(${50+rr()*20|0},${100+rr()*30|0},${210+rr()*30|0},0.72)`); });
  paint('bedrock',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(rr()<0.5?'#3a3a3a':'#5b5b5b',0.7+rr()*0.6)); });
  const ore=(c)=>px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade('#8b8b8b',0.85+rr()*0.25)); for(let k=0;k<6;k++){ const x=1+rr()*12|0,y=1+rr()*12|0; px(x,y,c); px(x+1,y,c); px(x,y+1,shade(c,0.8)); px(x+1,y+1,shade(c,1.15)); } };
  paint('coal',ore('#202020')); paint('iron',ore('#d8af93')); paint('gold',ore('#f5d64a')); paint('diamond',ore('#5decf5'));
  paint('snow',noisy('#f4f8fb',0.06)); paint('snow_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const s=y<3||(y<5&&rr()<0.5); px(x,y,s?shade('#f4f8fb',0.95+rr()*0.05):shade('#8a5d3b',0.8+rr()*0.35)); } });
  paint('birch_top',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const d=Math.hypot(x-7.5,y-7.5); px(x,y,d>7?'#e8e4d8':shade((d|0)%2?'#cdb77f':'#b9a26b',0.95)); } });
  paint('birch_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade('#e8e4d8',0.92+rr()*0.1)); for(let k=0;k<7;k++){ const x=rr()*13|0,y=rr()*16|0; for(let i=0;i<3;i++) px(x+i,y,'#2b2b2b'); } });
  paint('birch_leaves',leaves('#6a9a3a')); paint('spruce_top',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const d=Math.hypot(x-7.5,y-7.5); px(x,y,d>7?'#3b2a17':shade((d|0)%2?'#7a5a32':'#6a4b28',0.95)); } });
  paint('spruce_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(x%3===0?'#2e2010':'#4a3519',0.85+rr()*0.3)); });
  paint('spruce_leaves',leaves('#2f5d3a')); paint('cactus_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,x===0||x===15?'#24561f':shade(x%4===1?'#2e7a2a':'#3f9a35',0.9+rr()*0.15)); for(let k=0;k<6;k++) px(2+rr()*12|0,rr()*16|0,'#e8e8b0'); });
  paint('cactus_top',noisy('#4fa845',0.12));
  paint('bricks',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const m=y%4===3||((x+((y>>2)%2)*4)%8===7); px(x,y,m?'#bdb4a8':shade('#a24b35',0.85+rr()*0.25)); } });
  paint('stone_bricks',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const m=y%8===7||((x+((y>>3)%2)*8)%16===15); px(x,y,m?'#5c5c5c':shade('#868686',0.88+rr()*0.2)); } });
  for(const [n,c] of [['wool_w','#ecedee'],['wool_r','#a12722'],['wool_b','#35399d'],['wool_y','#f8c527'],['wool_k','#1d1d21'],['wool_g','#546d1b']]) paint(n,px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(c,0.9+((x+y*3)%5)*0.03+rr()*0.06)); });
  paint('glowstone',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade(rr()<0.3?'#fff1a0':'#d79b46',0.85+rr()*0.3)); });
  const plant=(stem,petal)=>px=>{ for(let y=8;y<16;y++) px(7,y,stem); px(6,11,stem); px(8,12,stem); if(petal) for(const [a,b] of [[7,5],[6,6],[8,6],[7,7],[6,4],[8,4],[7,6]]) px(a,b,petal); };
  paint('poppy',plant('#2e7a2a','#d0302a')); paint('dandelion',plant('#2e7a2a','#f2d82a'));
  paint('tallgrass',px=>{ for(let k=0;k<9;k++){ const x=1+rr()*14|0, h=6+rr()*9|0; for(let y=16-h;y<16;y++) px(x,y,shade('#5fa33a',0.75+rr()*0.4)); } });
  paint('craft_top',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const g=x===0||y===0||x===15||y===15||x===8||y===8; px(x,y,g?'#5e4326':shade('#b48a52',0.9+rr()*0.15)); } });
  paint('craft_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,y<3?'#7a5a32':shade('#a07a45',0.9+rr()*0.15)); for(let x=3;x<7;x++) px(x,7,'#999'); for(let y=5;y<11;y++) px(11,y,'#6b4a2a'); });
  paint('bookshelf',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,(y%8<1||y%8>6)?'#b48a52':pick(['#a12722','#35399d','#546d1b','#8a5d3b','#d8b26e'])); });
  paint('tnt_side',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,(y>5&&y<10)?'#eeeeee':shade('#c9302c',0.85+rr()*0.2)); for(const x of [3,4,5,7,9,10,11]) px(x,7,'#222'); px(4,8,'#222'); px(8,8,'#222'); px(10,8,'#222'); });
  paint('tnt_top',px=>{ for(let y=0;y<16;y++) for(let x=0;x<16;x++) px(x,y,shade('#c9302c',0.85+rr()*0.2)); for(let y=6;y<10;y++) for(let x=6;x<10;x++) px(x,y,'#444'); });
  paint('tnt_bottom',noisy('#c9302c',0.15));
  const atex=new T.CanvasTexture(atlas); atex.magFilter=T.NearestFilter; atex.minFilter=T.NearestFilter; atex.generateMipmaps=false;
  const atlasURL=atlas.toDataURL();
  const tileOf=(id,face)=>{ const t=B[id][1]; return TI[face==='top'?t[0]:face==='bottom'?(t[2]||t[0]):(t[1]||t[0])]; };
  // ---------- noise & world ----------
  const save=(()=>{ try{ return JSON.parse(localStorage.getItem('blockcraft-v2')||'null'); }catch(e){ return null; } })();
  const W=new Uint8Array(SX*SY*SZ), I=(x,y,z)=>(y*SZ+z)*SX+x;
  const get=(x,y,z)=>(x<0||z<0||x>=SX||z>=SZ||y>=SY)?0:y<0?12:W[I(x,y,z)];
  let seed=1, mode='survival', edits=new Map();
  const hsh=(x,y,z)=>{ let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1274126177)^Math.imul(seed,2147483647); h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; return (h>>>0)/4294967296; };
  const sm=t=>t*t*(3-2*t);
  const vn2=(x,z,o)=>{ const xi=Math.floor(x), zi=Math.floor(z), u=sm(x-xi), v=sm(z-zi); const a=hsh(xi,o,zi),b=hsh(xi+1,o,zi),c=hsh(xi,o,zi+1),d=hsh(xi+1,o,zi+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; };
  const fbm=(x,z,o,n)=>{ let s=0,a=1,f=1,t=0; for(let i=0;i<n;i++){ s+=vn2(x*f,z*f,o+i*31)*a; t+=a; a*=0.5; f*=2.03; } return s/t; };
  const vn3=(x,y,z)=>{ const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),u=sm(x-xi),v=sm(y-yi),w=sm(z-zi); let r=0;
    for(let dz=0;dz<2;dz++) for(let dy=0;dy<2;dy++) for(let dx=0;dx<2;dx++) r+=hsh(xi+dx,yi+dy+500,zi+dz)*(dx?u:1-u)*(dy?v:1-v)*(dz?w:1-w); return r; };
  const HM=new Int16Array(SX*SZ), BIO=new Uint8Array(SX*SZ); // 0 plains 1 forest 2 desert 3 snow 4 beach/ocean
  function generate(){
    W.fill(0);
    for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){
      const cont=fbm(x/90,z/90,1,4), temp=fbm(x/130,z/130,2,3), mnt=fbm(x/46,z/46,3,4), det=fbm(x/14,z/14,4,3);
      let h=22+cont*24+Math.pow(Math.max(0,mnt-0.48)*2.2,1.7)*30*(cont>0.42?1:0.35)+(det-0.5)*5;
      const edge=Math.min(x,z,SX-1-x,SZ-1-z); if(edge<14) h=lerp(SEA-6,h,edge/14);
      h=clamp(Math.floor(h),3,SY-6); HM[z*SX+x]=h;
      let bio=h<=SEA+1?4:temp>0.6?2:(temp<0.38||h>58)?3:fbm(x/38,z/38,5,2)>0.53?1:0; BIO[z*SX+x]=bio;
      for(let y=0;y<=Math.max(h,SEA);y++){
        let id=0;
        if(y===0) id=12; else if(y<h-3) id=3; else if(y<h) id=(bio===2||bio===4)?5:2; else if(y===h) id=bio===4?(h>=SEA-2?5:6):bio===2?5:bio===3?17:1; else if(y<=SEA) id=11;
        if(id===3){ const r=hsh(x,y,z); if(r<0.012&&y<64) id=13; else if(r<0.019&&y<44) id=14; else if(r<0.0215&&y<28) id=15; else if(r<0.0228&&y<16) id=16; }
        W[I(x,y,z)]=id; }
      for(let y=2;y<h-3;y++){ if(vn3(x/16,y/10,z/16)*0.65+vn3(x/7,y/7,z/7)*0.35>0.66) W[I(x,y,z)]=0; }
    }
    // trees & plants
    for(let z=3;z<SZ-3;z++) for(let x=3;x<SX-3;x++){
      const h=HM[z*SX+x], top=W[I(x,h,z)], bio=BIO[z*SX+x], r=hsh(x,999,z); if(h+12>=SY) continue;
      if(top===1||top===17){
        const pr=bio===1?0.035:bio===3?0.018:0.006;
        if(r<pr){ tree(x,h+1,z,bio===3?'spruce':(bio===1&&hsh(x,7,z)<0.35)?'birch':'oak'); continue; }
        if(top===1&&r<pr+0.07&&W[I(x,h+1,z)]===0) W[I(x,h+1,z)]=r<pr+0.012?30:r<pr+0.022?31:32;
      } else if(top===5&&bio===2&&r<0.007){ const n=2+(hsh(x,3,z)*2|0); for(let i=1;i<=n;i++) W[I(x,h+i,z)]=22; }
    }
  }
  function tree(x,y,z,kind){
    const log=kind==='birch'?18:kind==='spruce'?20:7, lf=kind==='birch'?19:kind==='spruce'?21:8, th=kind==='spruce'?6+(hsh(x,1,z)*3|0):4+(hsh(x,2,z)*2|0);
    for(let i=0;i<th;i++) W[I(x,y+i,z)]=log;
    if(kind==='spruce'){ for(let i=2;i<=th+1;i++){ const r=i>th-1?0:Math.max(1,3-((i-2)>>1)%3); for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++){ if(Math.abs(a)+Math.abs(b)>r+0.5) continue; const yy=y+i; if(get(x+a,yy,z+b)===0) W[I(x+a,yy,z+b)]=lf; } } W[I(x,y+th+1,z)]=lf; W[I(x,y+th,z)]=lf; }
    else { for(let dy=th-2;dy<=th+1;dy++){ const r=dy>=th?1:2; for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++){ if(r===2&&Math.abs(a)===2&&Math.abs(b)===2&&hsh(x+a,dy,z+b)<0.6) continue; if(get(x+a,y+dy,z+b)===0) W[I(x+a,y+dy,z+b)]=lf; } } }
  }
  // ---------- meshing ----------
  const FACES=[ // n, origin, u, v, shade, kind
    [[1,0,0],[1,0,1],[0,0,-1],[0,1,0],0.62,'side'],[[-1,0,0],[0,0,0],[0,0,1],[0,1,0],0.62,'side'],
    [[0,1,0],[0,1,1],[1,0,0],[0,0,-1],1.0,'top'],[[0,-1,0],[0,0,0],[1,0,0],[0,0,1],0.5,'bottom'],
    [[0,0,1],[0,0,1],[1,0,0],[0,1,0],0.8,'side'],[[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],0.8,'side']];
  const AOL=[0.45,0.62,0.8,1.0];
  const occ=(x,y,z)=>{ const b=get(x,y,z); return OPAQ[b]?1:0; };
  const chunks=new Map(); const mats={
    o:new T.MeshBasicMaterial({map:atex,vertexColors:true}),
    c:new T.MeshBasicMaterial({map:atex,vertexColors:true,alphaTest:0.5,side:T.DoubleSide}),
    w:new T.MeshBasicMaterial({map:atex,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}),
    e:new T.MeshBasicMaterial({map:atex,vertexColors:true})};
  function buildChunk(cx,cz){
    const key=cx+','+cz, old=chunks.get(key); if(old) for(const m of old) { sc.remove(m); m.geometry.dispose(); }
    const buf={o:{p:[],u:[],c:[],i:[]},c:{p:[],u:[],c:[],i:[]},w:{p:[],u:[],c:[],i:[]},e:{p:[],u:[],c:[],i:[]}};
    const x0=cx*CS, z0=cz*CS;
    for(let y=0;y<SY;y++) for(let z=z0;z<z0+CS;z++) for(let x=x0;x<x0+CS;x++){
      const id=W[I(x,y,z)]; if(!id) continue;
      const bk=EMI[id]?'e':OPAQ[id]?'o':id===11?'w':'c', B2=buf[bk];
      if(CROSS[id]){ const t=TI[B[id][1][0]], u0=(t%AT)/AT, v0=1-(Math.floor(t/AT)+1)/AT, du=1/AT;
        for(const [ax,az,bx,bz] of [[0.15,0.15,0.85,0.85],[0.15,0.85,0.85,0.15]]){ const b0=B2.p.length/3;
          B2.p.push(x+ax,y,z+az, x+bx,y,z+bz, x+bx,y+0.9,z+bz, x+ax,y+0.9,z+az); B2.u.push(u0+0.001,v0+0.001,u0+du-0.001,v0+0.001,u0+du-0.001,v0+du-0.001,u0+0.001,v0+du-0.001);
          for(let k=0;k<4;k++) B2.c.push(0.9,0.9,0.9); B2.i.push(b0,b0+1,b0+2,b0,b0+2,b0+3); }
        continue; }
      for(let f=0;f<6;f++){
        const F=FACES[f], n=F[0], nb=get(x+n[0],y+n[1],z+n[2]);
        if(OPAQ[nb]) continue; if(nb===id&&!OPAQ[id]) continue; if(id===11&&nb&&nb!==11&&!CROSS[nb]) continue;
        const t=tileOf(id,F[5]), u0=(t%AT)/AT, v0=1-(Math.floor(t/AT)+1)/AT, du=1/AT, e=0.0008;
        const o=F[1], U=F[2], V=F[3], b0=B2.p.length/3; const ao=[];
        const px=x+n[0], py=y+n[1], pz=z+n[2];
        for(let k=0;k<4;k++){ const su=(k===1||k===2)?1:-1, sv=(k===2||k===3)?1:-1;
          const cxp=o[0]+(k===1||k===2?U[0]:0)+(k>=2?V[0]:0), cyp=o[1]+(k===1||k===2?U[1]:0)+(k>=2?V[1]:0), czp=o[2]+(k===1||k===2?U[2]:0)+(k>=2?V[2]:0);
          let yy=y+cyp; if(id===11&&f===2&&get(x,y+1,z)!==11) yy-=0.12;
          B2.p.push(x+cxp,yy,z+czp);
          let a=3; if(!EMI[id]){ const s1=occ(px+U[0]*su,py+U[1]*su,pz+U[2]*su), s2=occ(px+V[0]*sv,py+V[1]*sv,pz+V[2]*sv), c=occ(px+U[0]*su+V[0]*sv,py+U[1]*su+V[1]*sv,pz+U[2]*su+V[2]*sv); a=(s1&&s2)?0:3-(s1+s2+c); }
          ao.push(a); const l=(EMI[id]?1:F[4]*AOL[a]); B2.c.push(l,l,l); }
        B2.u.push(u0+e,v0+e,u0+du-e,v0+e,u0+du-e,v0+du-e,u0+e,v0+du-e);
        if(ao[0]+ao[2]<ao[1]+ao[3]) B2.i.push(b0+1,b0+2,b0+3,b0+1,b0+3,b0); else B2.i.push(b0,b0+1,b0+2,b0,b0+2,b0+3);
      }
    }
    const meshes=[];
    for(const k of ['o','c','w','e']){ const b=buf[k]; if(!b.i.length) continue; const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(b.p,3)); g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2)); g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
      g.setIndex(b.p.length/3>65535?new T.Uint32BufferAttribute(b.i,1):new T.Uint16BufferAttribute(b.i,1)); g.computeBoundingSphere();
      const m=new T.Mesh(g,mats[k]); m.renderOrder=k==='w'?2:0; m.matrixAutoUpdate=false; sc.add(m); meshes.push(m); }
    chunks.set(key,meshes);
  }
  const dirty=new Set();
  function markDirty(x,z){ const cx=Math.floor(x/CS), cz=Math.floor(z/CS); dirty.add(cx+','+cz); if(x%CS===0&&cx>0) dirty.add((cx-1)+','+cz); if(x%CS===CS-1&&cx<NCX-1) dirty.add((cx+1)+','+cz); if(z%CS===0&&cz>0) dirty.add(cx+','+(cz-1)); if(z%CS===CS-1&&cz<NCZ-1) dirty.add(cx+','+(cz+1)); }
  function setBlock(x,y,z,id,record=true){ if(x<0||z<0||x>=SX||z>=SZ||y<1||y>=SY) return; W[I(x,y,z)]=id; if(record) edits.set(I(x,y,z),id); markDirty(x,z);
    if(!id&&CROSS[get(x,y+1,z)]) setBlock(x,y+1,z,0,record); }
  // ---------- sky ----------
  const skyCol=new T.Color(), sun=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({color:'#fff6c8',fog:false})), moon=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:'#e8ecf5',fog:false}));
  sc.add(sun,moon);
  const starG=new T.BufferGeometry(), sp=[]; for(let i=0;i<600;i++){ const a=rr()*TAU, b=Math.acos(rr()*2-1); sp.push(Math.sin(b)*Math.cos(a)*200,Math.abs(Math.cos(b))*200,Math.sin(b)*Math.sin(a)*200); }
  starG.setAttribute('position',new T.Float32BufferAttribute(sp,3)); const stars=new T.Points(starG,new T.PointsMaterial({color:'#fff',size:1.2,fog:false,transparent:true})); sc.add(stars);
  const cloudC=mkC(64,64), cg=cloudC.getContext('2d'); for(let y=0;y<64;y++) for(let x=0;x<64;x++){ if(vn2(x/5,y/5,77)>0.62){ cg.fillStyle='#fff'; cg.fillRect(x,y,1,1); } }
  const ctex=new T.CanvasTexture(cloudC); ctex.magFilter=T.NearestFilter; ctex.wrapS=ctex.wrapT=T.RepeatWrapping; ctex.repeat.set(3,3);
  const clouds=new T.Mesh(new T.PlaneGeometry(800,800),new T.MeshBasicMaterial({map:ctex,transparent:true,opacity:0.85,depthWrite:false,fog:false})); clouds.rotation.x=-HP; clouds.position.y=SY+30; sc.add(clouds);
  // ---------- player ----------
  const pl={x:SX/2+0.5,y:SY,z:SZ/2+0.5,vx:0,vy:0,vz:0,yaw:0,pitch:-0.15,ground:false,fly:false,hp:20,fallY:0,inWater:false,lastJump:-9,hurtT:0};
  let tod=0.28, hot=[1,2,3,4,7,9,10,29,35], sel=0; const inv={};
  const DEFAULT_HOT={creative:[1,3,4,9,10,23,24,29,35],survival:[0,0,0,0,0,0,0,0,0]};
  // ---------- UI helpers ----------
  const icon=id=>{ if(!id) return ''; const t=tileOf(id,CROSS[id]?'top':'side'); return `background-image:url(${atlasURL});background-size:${AT*100}% ${AT*100}%;background-position:${(t%AT)/(AT-1)*100}% ${Math.floor(t/AT)/(AT-1)*100}%;`; };
  function drawHot(){ const h=$('mcHot'); h.innerHTML=''; hot.forEach((id,i)=>{ const b=document.createElement('button'); b.className='slot'+(i===sel?' on':''); b.innerHTML=id?`<i style="${icon(id)}"></i>${mode==='survival'&&inv[id]?`<b>${inv[id]}</b>`:''}`:''; b.addEventListener('click',()=>{ sel=i; drawHot(); }); h.appendChild(b); });
    $('mcHearts').innerHTML=mode==='survival'?Array.from({length:10},(_,i)=>`<span class="${pl.hp>=(i+1)*2?'f':pl.hp>=i*2+1?'h':'e'}">♥</span>`).join(''):'';
    const id=hot[sel]; $('mcStat').textContent=(mode==='creative'?'Creative':'Survival')+(id?' • '+B[id][0]:'')+(pl.fly?' • Flying':''); }
  let msgT=0; function msg(t,d=2){ $('mcMsg').textContent=t; $('mcMsg').style.opacity=1; msgT=d; }
  // inventory & crafting
  const RECIPES=[[[7,1],9,4,'Oak Planks'],[[18,1],9,4,'Planks from birch'],[[20,1],9,4,'Planks from spruce'],[[9,4],33,1,'Crafting Table'],[[9,6],34,1,'Bookshelf'],[[5,1],10,1,'Glass (smelt sand)'],[[4,1],3,1,'Stone (smelt cobblestone)'],[[3,4],24,4,'Stone Bricks'],[[2,2],23,1,'Bricks'],[[15,1],29,2,'Glowstone'],[[5,4],35,1,'TNT'],[[17,1],36,1,'Snow Block']];
  let invOpen=false;
  function openInv(){ invOpen=true; if(document.pointerLockElement) document.exitPointerLock(); const el=$('mcInv'); el.classList.add('open');
    const ids=mode==='creative'?B.map((b,i)=>b&&i!==11&&i!==12?i:0).filter(Boolean):Object.keys(inv).map(Number).filter(i=>inv[i]>0);
    let h=`<div class="mcpanel"><header><b>${mode==='creative'?'All blocks':'Inventory'}</b><button id="mcInvClose">Done</button></header><p>Tap a block to put it in the highlighted hotbar slot.</p><div class="mcgrid">`;
    for(const id of ids) h+=`<button class="slot" data-id="${id}" title="${B[id][0]}"><i style="${icon(id)}"></i>${mode==='survival'?`<b>${inv[id]}</b>`:''}<span>${B[id][0]}</span></button>`;
    if(!ids.length) h+='<p>Empty. Break some blocks first.</p>';
    h+='</div>';
    if(mode==='survival'){ h+='<b class="mch">Crafting</b><div class="mcrec">'; RECIPES.forEach((r,i)=>{ const ok=(inv[r[0][0]]||0)>=r[0][1]; h+=`<button class="rec" data-r="${i}" ${ok?'':'disabled'}><i style="${icon(r[0][0])}"></i>${r[0][1]} → <i style="${icon(r[1])}"></i>${r[2]} <span>${r[3]}</span></button>`; }); h+='</div>'; }
    el.innerHTML=h+'</div>';
    el.querySelector('#mcInvClose').addEventListener('click',closeInv);
    el.querySelectorAll('.mcgrid .slot').forEach(b=>b.addEventListener('click',()=>{ const id=+b.dataset.id; const j=hot.indexOf(id); if(j>=0&&j!==sel) hot[j]=hot[sel]; hot[sel]=id; drawHot(); el.querySelectorAll('.mcgrid .slot').forEach(x=>x.classList.toggle('on',x===b)); }));
    el.querySelectorAll('.rec').forEach(b=>b.addEventListener('click',()=>{ const r=RECIPES[+b.dataset.r]; if((inv[r[0][0]]||0)<r[0][1]) return; inv[r[0][0]]-=r[0][1]; inv[r[1]]=(inv[r[1]]||0)+r[2]; if(!hot.includes(r[1])){ const e=hot.indexOf(0); if(e>=0) hot[e]=r[1]; } sfx.tone(660,0.1,'triangle',0.08); openInv(); drawHot(); })); }
  function closeInv(){ invOpen=false; $('mcInv').classList.remove('open'); }
  function give(id,n=1){ if(mode!=='survival'||!id) return; inv[id]=(inv[id]||0)+n; if(!hot.includes(id)){ const e=hot.indexOf(0); if(e>=0) hot[e]=id; } drawHot(); }
  const DROP={1:2,3:4,17:2,8:0,19:0,21:0,10:0,32:0};
  // ---------- mobs ----------
  const mobs=[]; const boxM=c=>new T.MeshLambertMaterial({color:c});
  sc.add(new T.HemisphereLight('#ffffff','#556',0.9)); const dl=new T.DirectionalLight('#fff',0.5); dl.position.set(3,6,2); sc.add(dl);
  function mobMesh(kind){ const g=new T.Group(), parts={}; const bx=(w,h,d,c,x,y,z,name)=>{ const m=new T.Mesh(new T.BoxGeometry(w,h,d),boxM(c)); m.position.set(x,y,z); g.add(m); if(name) parts[name]=m; return m; };
    if(kind==='zombie'){ bx(0.5,0.75,0.25,'#2f8f9d',0,1.15,0); bx(0.5,0.5,0.5,'#5a9a46',0,1.8,0,'head'); bx(0.06,0.08,0.02,'#111',-0.12,1.82,0.26); bx(0.06,0.08,0.02,'#111',0.12,1.82,0.26);
      for(const s of [-1,1]){ const l=new T.Group(); l.position.set(s*0.13,0.78,0); const m=new T.Mesh(new T.BoxGeometry(0.24,0.78,0.24),boxM('#3a3a8a')); m.position.y=-0.39; l.add(m); g.add(l); parts[s<0?'l1':'l2']=l;
        const a=new T.Group(); a.position.set(s*0.37,1.48,0); const am=new T.Mesh(new T.BoxGeometry(0.22,0.22,0.7),boxM('#5a9a46')); am.position.z=0.3; a.add(am); g.add(a); } }
    else { const c=kind==='pig'?'#f0a5a2':'#e8e8e8'; bx(0.6,0.55,0.95,c,0,0.65,0); const hd=bx(0.5,0.5,0.45,kind==='pig'?c:'#d8c8b8',0,0.85,0.6,'head'); if(kind==='pig') bx(0.26,0.16,0.06,'#e48c8a',0,0.8,0.84);
      bx(0.06,0.06,0.02,'#111',-0.12,0.95,0.83); bx(0.06,0.06,0.02,'#111',0.12,0.95,0.83);
      let li=0; for(const [a,b] of [[-0.18,0.3],[0.18,0.3],[-0.18,-0.3],[0.18,-0.3]]){ const l=new T.Group(); l.position.set(a,0.38,b); const m=new T.Mesh(new T.BoxGeometry(0.2,0.38,0.2),boxM(kind==='pig'?'#e88f8c':'#d8c8b8')); m.position.y=-0.19; l.add(m); g.add(l); parts['l'+(li++)]=l; } }
    sc.add(g); return {g,parts}; }
  function spawnMob(kind){ for(let t=0;t<20;t++){ const a=rr()*TAU, d=18+rr()*30, x=Math.floor(pl.x+Math.cos(a)*d), z=Math.floor(pl.z+Math.sin(a)*d); if(x<2||z<2||x>=SX-2||z>=SZ-2) continue;
      let y=SY-2; while(y>0&&!SOLID[get(x,y,z)]) y--; const top=get(x,y,z); if(kind!=='zombie'&&top!==1) continue; if(get(x,y+1,z)===11) continue;
      const M=mobMesh(kind); mobs.push({kind,...M,x:x+0.5,y:y+1,z:z+0.5,vy:0,h:rr()*TAU,t:0,wander:0,hp:kind==='zombie'?6:4,hurt:0,ph:0}); return; } }
  function mobSolid(x,y,z){ return SOLID[get(Math.floor(x),Math.floor(y),Math.floor(z))]; }
  function updateMobs(dt){
    const day=Math.sin((tod-0.25)*TAU)>-0.05;
    if(mobs.filter(m=>m.kind!=='zombie').length<8&&rr()<dt*0.5) spawnMob(rr()<0.5?'pig':'sheep');
    if(mode==='survival'&&!day&&mobs.filter(m=>m.kind==='zombie').length<5&&rr()<dt*0.4) spawnMob('zombie');
    for(let i=mobs.length-1;i>=0;i--){ const m=mobs[i]; const dx=pl.x-m.x, dz=pl.z-m.z, d=Math.hypot(dx,dz);
      if(d>90||(m.kind==='zombie'&&day&&rr()<dt*0.3)||m.hp<=0){ if(m.hp<=0&&m.kind!=='zombie') give(rr()<0.5?25:9,0); sc.remove(m.g); mobs.splice(i,1); continue; }
      let sp=0; if(m.kind==='zombie'&&d<24){ m.h=Math.atan2(dx,dz); sp=2.3; if(d<1.1&&Math.abs(pl.y-m.y)<1.6&&m.t<=0){ hurt(3,m); m.t=1; } }
      else { m.wander-=dt; if(m.wander<=0){ m.wander=2+rr()*4; m.h+=(rr()-0.5)*3; m.go=rr()<0.6; } sp=m.go?1.1:0; }
      if(m.hurt>0){ m.hurt-=dt; sp=0; }
      m.t-=dt; const vx=Math.sin(m.h)*sp, vz=Math.cos(m.h)*sp, nx=m.x+vx*dt, nz=m.z+vz*dt;
      if(!mobSolid(nx,m.y+0.2,m.z)&&!mobSolid(nx,m.y+1.2,m.z)) m.x=nx; else if(m.ground) m.vy=6;
      if(!mobSolid(m.x,m.y+0.2,nz)&&!mobSolid(m.x,m.y+1.2,nz)) m.z=nz; else if(m.ground) m.vy=6;
      m.vy-=24*dt; const ny=m.y+m.vy*dt; if(mobSolid(m.x,ny,m.z)){ m.y=Math.floor(ny)+1; m.vy=0; m.ground=true; } else { m.y=ny; m.ground=false; } if(m.y<-5){ m.hp=0; }
      m.ph+=dt*sp*5; m.g.position.set(m.x,m.y,m.z); m.g.rotation.y=m.h; for(const k in m.parts) if(k[0]==='l') m.parts[k].rotation.x=Math.sin(m.ph+(+k.slice(1)%2)*Math.PI)*0.6;
      m.g.children.forEach(c=>{ if(c.material) c.material.emissive&&c.material.emissive.setRGB(m.hurt>0?0.6:0,0,0); });
      if(m.kind==='zombie'&&rr()<dt*0.08&&d<20) sfx.tone(90,0.5,'sawtooth',0.04,0.7);
      if(m.kind==='pig'&&rr()<dt*0.05&&d<16){ sfx.tone(320,0.12,'square',0.03,1.4); }
    } }
  function hurt(n,src){ if(mode!=='survival') return; pl.hp-=n; pl.hurtT=0.4; sfx.tone(220,0.15,'square',0.08,0.6); if(src){ const a=Math.atan2(pl.x-src.x,pl.z-src.z); pl.vx=Math.sin(a)*6; pl.vz=Math.cos(a)*6; pl.vy=4; } drawHot(); if(pl.hp<=0) die(); }
  function die(){ msg('You died! Respawning…',3); pl.hp=20; respawn(); }
  function respawn(){ let bx=SX/2|0, bz=SZ/2|0, by=SY-1;
    for(let r=0;r<60;r++){ let found=false; for(let k=0;k<16&&!found;k++){ const a=k/16*TAU, x=(SX/2+Math.cos(a)*r*1.5)|0, z=(SZ/2+Math.sin(a)*r*1.5)|0; let y=SY-1; while(y>0&&!SOLID[get(x,y,z)]&&get(x,y,z)!==11) y--; const t=get(x,y,z);
      if((t===1||t===5||t===17)&&get(x,y+1,z)!==11&&!SOLID[get(x,y+1,z)]&&!SOLID[get(x,y+2,z)]){ bx=x; bz=z; by=y; found=true; } } if(found) break; }
    pl.x=bx+0.5; pl.y=by+1.01; pl.z=bz+0.5; pl.vx=pl.vy=pl.vz=0; pl.fallY=pl.y; }
  // ---------- interaction ----------
  const outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.004,1.004,1.004)),new T.LineBasicMaterial({color:'#000',transparent:true,opacity:0.6})); sc.add(outline);
  const crackC=mkC(16,16), crackT=new T.CanvasTexture(crackC); crackT.magFilter=T.NearestFilter;
  const crack=new T.Mesh(new T.BoxGeometry(1.01,1.01,1.01),new T.MeshBasicMaterial({map:crackT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})); crack.visible=false; sc.add(crack);
  function drawCrack(stage){ const g=crackC.getContext('2d'); g.clearRect(0,0,16,16); g.fillStyle='rgba(0,0,0,0.65)'; let s=99; for(let i=0;i<stage*14;i++){ s=(s*16807)%2147483647; const x=s%16; s=(s*16807)%2147483647; const y=s%16; g.fillRect(x,y,1,1); } crackT.needsUpdate=true; }
  function raycast(){ const d=new T.Vector3(); cam.getWorldDirection(d); const o=cam.position; let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);
    const sx=Math.sign(d.x),sy=Math.sign(d.y),sz=Math.sign(d.z), tdx=Math.abs(1/d.x),tdy=Math.abs(1/d.y),tdz=Math.abs(1/d.z);
    let tx=(sx>0?x+1-o.x:o.x-x)*tdx, ty=(sy>0?y+1-o.y:o.y-y)*tdy, tz=(sz>0?z+1-o.z:o.z-z)*tdz, n=[0,0,0], t=0;
    while(t<6){ const b=get(x,y,z); if(b&&b!==11) return {x,y,z,n,id:b}; if(tx<ty&&tx<tz){ x+=sx; t=tx; tx+=tdx; n=[-sx,0,0]; } else if(ty<tz){ y+=sy; t=ty; ty+=tdy; n=[0,-sy,0]; } else { z+=sz; t=tz; tz+=tdz; n=[0,0,-sz]; } }
    return null; }
  const parts=[]; const pg=new T.BoxGeometry(0.12,0.12,0.12);
  function burst(x,y,z,id){ const t=tileOf(id,'side'); const c=ag.getImageData((t%AT)*TILE+8,Math.floor(t/AT)*TILE+8,1,1).data; const m=new T.MeshBasicMaterial({color:new T.Color(c[0]/255,c[1]/255,c[2]/255)});
    for(let i=0;i<10;i++){ const p=new T.Mesh(pg,m); p.position.set(x+0.2+rr()*0.6,y+0.2+rr()*0.6,z+0.2+rr()*0.6); p.userData={vx:(rr()-0.5)*4,vy:rr()*4,vz:(rr()-0.5)*4,t:0.7}; sc.add(p); parts.push(p); } }
  let breakT=0, breakKey='', actCool=0;
  function digSound(id){ const n=B[id][0]; const f=/Stone|Ore|Cobble|Brick|Bedrock/.test(n)?300:/Glass/.test(n)?900:/Log|Planks|Table|Book/.test(n)?200:/Sand|Gravel|Snow/.test(n)?500:160; sfx.tone(f,0.08,'triangle',0.06,0.6); }
  function doBreak(dt,held){ const h=raycast(); if(!h){ breakT=0; crack.visible=false; return; }
    const key=h.x+','+h.y+','+h.z; if(key!==breakKey){ breakKey=key; breakT=0; }
    const mob=hitMob(); if(mob&&held){ return; }
    if(mode==='creative'){ if(actCool>0) return; actCool=0.22; brk(h); return; }
    const hard=B[h.id][3]; if(hard>=99) return; breakT+=dt; const p=breakT/(hard*0.9);
    crack.visible=true; crack.position.set(h.x+0.5,h.y+0.5,h.z+0.5); drawCrack(Math.min(3,Math.floor(p*4))); if(((breakT*6)|0)!==(((breakT-dt)*6)|0)) digSound(h.id);
    if(p>=1){ brk(h); breakT=0; crack.visible=false; } }
  function brk(h){ if(h.id===12) return; const id=h.id; burst(h.x,h.y,h.z,id); digSound(id); setBlock(h.x,h.y,h.z,0); swing=1;
    if(mode==='survival'){ const d=DROP[id]!=null?DROP[id]:id; if(d) give(d); } }
  function hitMob(){ const d=new T.Vector3(); cam.getWorldDirection(d); let best=null,bt=3.5; for(const m of mobs){ const to=new T.Vector3(m.x-cam.position.x,m.y+0.7-cam.position.y,m.z-cam.position.z); const t=to.dot(d); if(t<0||t>bt) continue; const perp=to.clone().addScaledVector(d,-t).length(); if(perp<0.7){ bt=t; best=m; } } return best; }
  function attack(){ const m=hitMob(); if(!m) return false; m.hp-=mode==='creative'?99:2; m.hurt=0.35; const a=Math.atan2(m.x-pl.x,m.z-pl.z); m.x+=Math.sin(a)*0.6; m.z+=Math.cos(a)*0.6; m.vy=4; swing=1; sfx.tone(m.kind==='zombie'?120:360,0.12,'square',0.06,0.6); return true; }
  const tnts=[];
  function place(){ const h=raycast(); if(!h) return; if(h.id===35){ setBlock(h.x,h.y,h.z,0); const m=new T.Mesh(new T.BoxGeometry(0.98,0.98,0.98),new T.MeshBasicMaterial({map:atex,color:'#fff'})); m.position.set(h.x+0.5,h.y+0.5,h.z+0.5); sc.add(m); tnts.push({m,t:3,x:h.x,y:h.y,z:h.z}); sfx.tone(800,0.3,'sawtooth',0.04,0.3); return; }
    const id=hot[sel]; if(!id) return; if(mode==='survival'&&!(inv[id]>0)) return;
    const x=h.x+h.n[0], y=h.y+h.n[1], z=h.z+h.n[2]; const cur=get(x,y,z); if(cur&&cur!==11&&!CROSS[cur]) return;
    if(SOLID[id]&&x+1>pl.x-0.3&&x<pl.x+0.3&&z+1>pl.z-0.3&&z<pl.z+0.3&&y+1>pl.y&&y<pl.y+1.8) return;
    if(CROSS[id]&&!SOLID[get(x,y-1,z)]) return;
    setBlock(x,y,z,id); digSound(id); swing=1; if(mode==='survival'){ inv[id]--; if(inv[id]<=0){ delete inv[id]; hot[sel]=0; } drawHot(); } }
  function explode(x,y,z){ const r=3.6; for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++) for(let c=-4;c<=4;c++){ if(a*a+b*b+c*c>r*r) continue; const id=get(x+a,y+b,z+c); if(id&&id!==12&&id!==11){ if(id===35){ const m=new T.Mesh(new T.BoxGeometry(0.98,0.98,0.98),new T.MeshBasicMaterial({color:'#fff'})); m.position.set(x+a+0.5,y+b+0.5,z+c+0.5); sc.add(m); tnts.push({m,t:0.5+rr()*0.6,x:x+a,y:y+b,z:z+c}); } setBlock(x+a,y+b,z+c,0); } }
    for(let i=0;i<4;i++) burst(x+rr()*2-1,y,z+rr()*2-1,3);
    const C=sfx.ctx; if(C){ const s=C.createBufferSource(), n=C.createBuffer(1,C.sampleRate*0.8,C.sampleRate), dd=n.getChannelData(0); for(let i=0;i<dd.length;i++) dd[i]=(Math.random()*2-1)*Math.pow(1-i/dd.length,2); s.buffer=n; const g=C.createGain(); g.gain.value=0.5; s.connect(g); g.connect(sfx.master); s.start(); }
    const d=Math.hypot(pl.x-x-0.5,pl.y-y,pl.z-z-0.5); if(d<7){ hurt(Math.round((7-d)*3)); const a=Math.atan2(pl.x-x,pl.z-z); pl.vx+=Math.sin(a)*8; pl.vz+=Math.cos(a)*8; pl.vy=7; }
    for(const m of mobs){ if(Math.hypot(m.x-x,m.z-z)<6) m.hp=0; } }
  // ---------- hand ----------
  let swing=0; const hand=new T.Mesh(new T.BoxGeometry(0.32,0.32,0.32),new T.MeshBasicMaterial({map:atex})); hand.position.set(0.48,-0.42,-0.7); hand.visible=false; cam.add(hand);
  function handBlock(){ const id=hot[sel]; hand.visible=!!id; if(!id) return; const uv=hand.geometry.attributes.uv; const order=['side','side','top','bottom','side','side'];
    for(let f=0;f<6;f++){ const t=tileOf(id,CROSS[id]?'top':order[f]), u0=(t%AT)/AT, v0=1-(Math.floor(t/AT)+1)/AT, du=1/AT; const q=[[u0,v0+du],[u0+du,v0+du],[u0,v0],[u0+du,v0]]; for(let k=0;k<4;k++) uv.setXY(f*4+k,q[k][0],q[k][1]); } uv.needsUpdate=true; }
  // ---------- input ----------
  const bk={}, mv={x:0,y:0}; let lmb=false, look=null, lastSpace=0;
  const kd=e=>{ if(!OV.open) return; e.preventDefault(); e.stopPropagation();
    if(e.code==='Escape'){ if(invOpen) closeInv(); else { saveWorld(); closeOv(); } return; }
    if(e.code==='KeyE'){ invOpen?closeInv():openInv(); return; }
    if(invOpen) return; bk[e.code]=true;
    if(/^Digit[1-9]$/.test(e.code)){ sel=+e.code.slice(5)-1; drawHot(); handBlock(); }
    if(e.code==='Space'&&!e.repeat){ if(mode==='creative'&&simTime-lastSpace<0.3){ pl.fly=!pl.fly; pl.vy=0; msg(pl.fly?'Flying on':'Flying off',1); } lastSpace=simTime; }
    if(e.code==='KeyQ'&&!e.repeat){ const id=hot[sel]; if(mode==='survival'&&id&&inv[id]){ inv[id]--; if(!inv[id]){ delete inv[id]; hot[sel]=0; } drawHot(); } } };
  const ku=e=>{ bk[e.code]=false; };
  addEventListener('keydown',kd,true); addEventListener('keyup',ku,true);
  const mm=e=>{ if(document.pointerLockElement===cv){ pl.yaw-=e.movementX*0.0024; pl.pitch=clamp(pl.pitch-e.movementY*0.0024,-1.55,1.55); } };
  document.addEventListener('mousemove',mm);
  const wheel=e=>{ sel=(sel+(e.deltaY>0?1:8))%9; drawHot(); handBlock(); e.preventDefault(); }; cv.addEventListener('wheel',wheel,{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{ if(menuOpen||invOpen) return; if(e.pointerType==='mouse'){ if(document.pointerLockElement!==cv){ cv.requestPointerLock&&cv.requestPointerLock(); return; } if(e.button===0){ lmb=true; if(!attack()) breakKey=''; } else if(e.button===2) place(); }
    else { look={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mv:0}; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove',e=>{ if(look&&look.id===e.pointerId){ const dx=e.clientX-look.x, dy=e.clientY-look.y; look.mv+=Math.abs(dx)+Math.abs(dy); pl.yaw-=dx*0.006; pl.pitch=clamp(pl.pitch-dy*0.006,-1.55,1.55); look.x=e.clientX; look.y=e.clientY; } });
  cv.addEventListener('pointerup',e=>{ if(e.pointerType==='mouse') lmb=false; else if(look&&look.id===e.pointerId){ if(look.mv<8&&performance.now()-look.t<300){ if(!attack()) place(); } look=null; } });
  makeStick($('mcZone'),$('mcBase'),$('mcKnob'),(x,y)=>{ mv.x=x; mv.y=y; });
  const held={};
  $('mcBtns').querySelectorAll('button').forEach(b=>{ const a=b.dataset.a;
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); held[a]=true; if(a==='place') place(); if(a==='inv') openInv(); if(a==='fly'){ if(mode==='creative'){ pl.fly=!pl.fly; pl.vy=0; msg(pl.fly?'Flying on':'Flying off',1); } } if(a==='break'){ if(!attack()) breakKey=''; } });
    const up=()=>{ held[a]=false; }; b.addEventListener('pointerup',up); b.addEventListener('pointercancel',up); b.addEventListener('pointerleave',up); });
  // ---------- save / menu ----------
  function saveWorld(){ try{ localStorage.setItem('blockcraft-v2',JSON.stringify({seed,mode,edits:[...edits.entries()],pl:{x:pl.x,y:pl.y,z:pl.z,yaw:pl.yaw,pitch:pl.pitch,hp:pl.hp},inv,hot,tod})); }catch(e){} }
  let menuOpen=true, started=false, buildQueue=[];
  function startWorld(newMode,fresh){
    $('mcMenu').classList.remove('open'); menuOpen=false; msg('Generating world…',60);
    setTimeout(()=>{
      if(fresh||!save){ seed=(Math.random()*1e9)|0; mode=newMode; edits=new Map(); for(const k in inv) delete inv[k]; hot=DEFAULT_HOT[mode].slice(); tod=0.28; }
      else { seed=save.seed; mode=save.mode; edits=new Map(save.edits||[]); Object.assign(inv,save.inv||{}); hot=save.hot||DEFAULT_HOT[mode].slice(); tod=save.tod??0.28; }
      generate(); for(const [k,v] of edits) W[k]=v;
      if(!fresh&&save&&save.pl){ Object.assign(pl,save.pl); } else respawn();
      pl.fly=false; for(const [k] of chunks) chunks.get(k).forEach(m=>{ sc.remove(m); m.geometry.dispose(); }); chunks.clear();
      buildQueue=[]; for(let cx=0;cx<NCX;cx++) for(let cz=0;cz<NCZ;cz++) buildQueue.push([cx,cz]);
      const pcx=pl.x/CS, pcz=pl.z/CS; buildQueue.sort((a,b)=>Math.hypot(a[0]+0.5-pcx,a[1]+0.5-pcz)-Math.hypot(b[0]+0.5-pcx,b[1]+0.5-pcz));
      started=true; drawHot(); handBlock(); msg(mode==='creative'?'Creative: double-tap jump to fly':'Survival: punch trees, craft, survive the night',4);
      $('mcBtns').querySelector('[data-a="fly"]').style.display=mode==='creative'?'':'none';
    },30); }
  function showMenu(){ const el=$('mcMenu'); el.classList.add('open');
    el.innerHTML=`<div class="mcpanel title"><h2>Blockcraft</h2><p>A ${SX}×${SZ} world with biomes, caves, ores, trees, animals and a day and night cycle.</p>
      ${save?`<button id="mcCont" class="big">Continue world (${save.mode})</button>`:''}<button id="mcNewS">New Survival world</button><button id="mcNewC">New Creative world</button>
      <p class="keys">${coarse?'Joystick moves, drag to look, tap the world to place. Hold Break to mine.':'WASD move, mouse look, left click mine or hit, right click place, E items and crafting, 1 to 9 or scroll pick a block, Space jump (double-tap to fly in Creative), Shift go down, Ctrl sprint, Esc exits and saves.'}</p></div>`;
    if(save) el.querySelector('#mcCont').addEventListener('click',()=>startWorld(save.mode,false));
    el.querySelector('#mcNewS').addEventListener('click',()=>startWorld('survival',true)); el.querySelector('#mcNewC').addEventListener('click',()=>startWorld('creative',true)); }
  showMenu(); window.__mc={pl,ray:()=>raycast(),bt:()=>breakT,held,frames:0};
  // ---------- physics ----------
  const PW=0.3, PH=1.8;
  function hits(x,y,z){ for(let ix=Math.floor(x-PW);ix<=Math.floor(x+PW);ix++) for(let iy=Math.floor(y);iy<=Math.floor(y+PH-0.01);iy++) for(let iz=Math.floor(z-PW);iz<=Math.floor(z+PW);iz++) if(SOLID[get(ix,iy,iz)]) return true; return false; }
  let stepT=0, saveT=30, run=true, lt=performance.now();
  function update(dt){
    tod=(tod+dt/600)%1;
    const f=(bk.KeyW?1:0)-(bk.KeyS?1:0)+mv.y, s=(bk.KeyD?1:0)-(bk.KeyA?1:0)+mv.x;
    const sprint=bk.ControlLeft||bk.ControlRight||Math.hypot(mv.x,mv.y)>0.95;
    const fx=-Math.sin(pl.yaw), fz=-Math.cos(pl.yaw), rx=Math.cos(pl.yaw), rz=-Math.sin(pl.yaw);
    pl.inWater=get(Math.floor(pl.x),Math.floor(pl.y+0.4),Math.floor(pl.z))===11;
    const spd=(pl.fly?(sprint?16:9):sprint?5.8:4.3)*(pl.inWater?0.55:1);
    let tx=(fx*f+rx*s), tz=(fz*f+rz*s); const m=Math.hypot(tx,tz); if(m>1){ tx/=m; tz/=m; }
    const acc=pl.ground||pl.fly?12:3; pl.vx=lerp(pl.vx,tx*spd,Math.min(1,dt*acc)); pl.vz=lerp(pl.vz,tz*spd,Math.min(1,dt*acc));
    const jump=bk.Space||held.jump, down=bk.ShiftLeft||held.down;
    if(pl.fly){ pl.vy=lerp(pl.vy,(jump?8:0)-(down?8:0),Math.min(1,dt*10)); }
    else if(pl.inWater){ pl.vy-=8*dt; if(jump) pl.vy=Math.min(pl.vy+22*dt,3.2); pl.vy=Math.max(pl.vy,-3); }
    else { pl.vy-=27*dt; if(pl.vy<-50) pl.vy=-50; if(jump&&pl.ground){ pl.vy=8.4; pl.ground=false; } }
    // auto-jump on touch devices
    if(coarse&&pl.ground&&!pl.fly&&m>0.2){ const ax=pl.x+tx*0.6, az=pl.z+tz*0.6; if(SOLID[get(Math.floor(ax),Math.floor(pl.y+0.5),Math.floor(az))]&&!SOLID[get(Math.floor(ax),Math.floor(pl.y+1.5),Math.floor(az))]&&!SOLID[get(Math.floor(pl.x),Math.floor(pl.y+2.2),Math.floor(pl.z))]) { pl.vy=8.4; pl.ground=false; } }
    const nx=pl.x+pl.vx*dt; if(!hits(nx,pl.y,pl.z)) pl.x=nx; else pl.vx=0;
    const nz=pl.z+pl.vz*dt; if(!hits(pl.x,pl.y,nz)) pl.z=nz; else pl.vz=0;
    const ny=pl.y+pl.vy*dt;
    if(!hits(pl.x,ny,pl.z)){ pl.y=ny; if(pl.ground) pl.fallY=pl.y; pl.ground=false; }
    else { if(pl.vy<0){ if(!pl.ground&&!pl.fly&&!pl.inWater){ const fall=pl.fallY-pl.y; if(fall>3.5) hurt(Math.floor(fall-3)); } pl.ground=true; pl.y=Math.floor(ny)+0.0001+(pl.vy<0?1:0)-(pl.vy<0?0:0); if(hits(pl.x,pl.y,pl.z)) pl.y=Math.ceil(ny); if(pl.fly&&!down) {} pl.fallY=pl.y; if(pl.fly) pl.fly=false; } pl.vy=0; }
    if(!pl.ground&&pl.vy>0) pl.fallY=pl.y; if(pl.inWater) pl.fallY=pl.y;
    pl.x=clamp(pl.x,0.5,SX-0.5); pl.z=clamp(pl.z,0.5,SZ-0.5); if(pl.y<-20) respawn();
    if(pl.ground&&m>0.2){ stepT-=dt*(sprint?1.4:1); if(stepT<=0){ stepT=0.42; const b=get(Math.floor(pl.x),Math.floor(pl.y-0.5),Math.floor(pl.z)); if(b) sfx.tone(120+rr()*40,0.05,'triangle',0.025); } }
    if(mode==='survival'&&pl.hp<20&&rr()<dt*0.25){ pl.hp++; drawHot(); }
    cam.position.set(pl.x,pl.y+1.62+(pl.ground&&m>0.2&&!pl.fly?Math.sin(simTime*12)*0.035:0),pl.z); cam.rotation.set(pl.pitch,pl.yaw,0,'YXZ');
    cam.fov=lerp(cam.fov,sprint&&m>0.2?80:72,Math.min(1,dt*6)); cam.updateProjectionMatrix();
    // actions
    actCool-=dt;
    if(lmb||held.break) doBreak(dt,true); else { breakT=0; crack.visible=false; }
    const h=raycast(); outline.visible=!!h; if(h) outline.position.set(h.x+0.5,h.y+0.5,h.z+0.5);
    // sky & light
    const el=Math.sin((tod-0.25)*TAU), day=clamp(el*2.5+0.5,0.12,1), dusk=Math.max(0,1-Math.abs(el)*4);
    skyCol.set('#0a0f24').lerp(new T.Color('#86c3ff'),clamp(el*2.2+0.45,0,1)).lerp(new T.Color('#ff9a62'),dusk*0.35);
    if(pl.inWater&&get(Math.floor(cam.position.x),Math.floor(cam.position.y),Math.floor(cam.position.z))===11){ skyCol.set('#1f4fa8'); sc.fog.near=1; sc.fog.far=14; } else { sc.fog.near=55; sc.fog.far=105; }
    sc.background=skyCol; sc.fog.color.copy(skyCol);
    mats.o.color.setScalar(day); mats.c.color.setScalar(day); mats.w.color.setScalar(day);
    const sa=(tod-0.25)*TAU; sun.position.set(cam.position.x+Math.cos(sa)*150,cam.position.y+Math.sin(sa)*150,cam.position.z+30); sun.lookAt(cam.position);
    moon.position.set(cam.position.x-Math.cos(sa)*150,cam.position.y-Math.sin(sa)*150,cam.position.z-30); moon.lookAt(cam.position);
    stars.position.copy(cam.position); stars.material.opacity=clamp(-el*3,0,1);
    clouds.position.x=cam.position.x; clouds.position.z=cam.position.z; ctex.offset.x+=dt*0.004;
    // particles, tnt, mobs
    for(let i=parts.length-1;i>=0;i--){ const p=parts[i], u=p.userData; u.t-=dt; u.vy-=16*dt; p.position.x+=u.vx*dt; p.position.y+=u.vy*dt; p.position.z+=u.vz*dt; if(u.t<=0){ sc.remove(p); parts.splice(i,1); } }
    for(let i=tnts.length-1;i>=0;i--){ const t=tnts[i]; t.t-=dt; t.m.material.color.setScalar(((t.t*6)|0)%2?1:2); t.m.scale.setScalar(1+Math.max(0,0.4-t.t)*0.3); if(t.t<=0){ sc.remove(t.m); tnts.splice(i,1); explode(t.x,t.y,t.z); } }
    updateMobs(dt);
    swing=Math.max(0,swing-dt*5); hand.rotation.set(-swing*0.9,0.4,0.1); hand.position.y=-0.42-Math.sin(swing*Math.PI)*0.1+(pl.ground&&m>0.2?Math.abs(Math.sin(simTime*12))*0.03:0);
    if(pl.hurtT>0){ pl.hurtT-=dt; cv.style.filter=`sepia(1) saturate(4) hue-rotate(-30deg) brightness(${1-pl.hurtT*0.6})`; } else cv.style.filter='';
    if(msgT>0){ msgT-=dt; if(msgT<=0) $('mcMsg').style.opacity=0; }
    saveT-=dt; if(saveT<=0){ saveT=30; saveWorld(); }
  }
  OV.stop=()=>{ run=false; if(started) saveWorld(); removeEventListener('keydown',kd,true); removeEventListener('keyup',ku,true); document.removeEventListener('mousemove',mm); for(const [,ms] of chunks) ms.forEach(m=>m.geometry.dispose()); R2.dispose(); try{ R2.forceContextLoss(); }catch(_){} };
  const loop=t=>{ if(!run) return; const dt=clamp((t-lt)/1000,0,0.05); lt=t; window.__mc.frames++;
    const r=cv.parentElement.getBoundingClientRect(); if(cv.width!==Math.round(r.width*R2.getPixelRatio())){ R2.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix(); }
    if(started){
      const t0=performance.now(); while(buildQueue.length&&performance.now()-t0<(dirty.size?6:12)){ const [cx,cz]=buildQueue.shift(); buildChunk(cx,cz); }
      if(buildQueue.length) msg(`Building world… ${Math.round((1-buildQueue.length/(NCX*NCZ))*100)}%`,1); 
      for(const k of dirty){ const [cx,cz]=k.split(',').map(Number); buildChunk(cx,cz); } dirty.clear();
      if(!menuOpen&&!invOpen) update(dt);
    }
    R2.render(sc,cam); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
