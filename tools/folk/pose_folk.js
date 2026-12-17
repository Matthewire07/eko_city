// node pose_folk.js <page url> <out.json>
// Poses game characters in Eko City's ?dev page (chSeat / clip frames from src/p18_rides.js), with Lagos skin tones and
// bright clothing, and bakes each figure with chBake. Output: {kind:[{pos,col}]}, one figure per kind; see bake_folk.js.
const { chromium } = require('playwright'); const fs=require('fs'); const [,,URL,OUT]=process.argv;
const POSES={
  stool:{hip:[0,0.50,0], foot:[0.16,0.09,0.40], hand:[0.20,0.60,0.30], lean:0.14},
  bench:{hip:[0,0.48,0], foot:[0.18,0.09,0.44], hand:[0.24,0.56,0.20], lean:0.04},
  cheer:{hip:[0,0.48,0], foot:[0.18,0.09,0.44], hand:[0.34,1.30,0.18], lean:-0.05},
  squat:{hip:[0,0.40,0], foot:[0.24,0.09,0.26], hand:[0.16,0.48,0.62], lean:0.55}};
// [kind, model, pose ('stand' = idle frame, 'buy' = the Interact clip half way), tone index]
const FIG=[
 ['stool_0','w_formal','stool',0],['stool_1','w_casual','stool',2],['stool_2','w_formal','stool',4],['stool_3','w_worker','stool',3],['stool_4','m_casual_2','stool',1],['stool_5','w_casual','stool',5],
 ['bench_0','m_casual_2','bench',2],['bench_1','m_casual_hoodie','bench',0],['bench_2','w_formal','bench',3],['bench_3','m_beach','bench',4],['bench_4','m_farmer','bench',6],['bench_5','w_casual','bench',1],
 ['cheer_0','m_casual_2','cheer',3],['cheer_1','m_beach','cheer',0],['cheer_2','m_casual_hoodie','cheer',2],['cheer_3','m_worker','cheer',4],
 ['squat_0','m_worker','squat',2],['squat_1','m_worker','squat',3],['squat_2','m_farmer','squat',0],['squat_3','m_casual_2','squat',6],
 ['stand_0','w_formal','stand',1],['stand_1','m_casual_2','stand',3],['stand_2','w_casual','stand',0],['stand_3','m_suit','stand',2],['stand_4','m_worker','stand',4],['stand_5','w_worker','stand',5],
 ['buy_0','w_formal','buy',2],['buy_1','m_casual_hoodie','buy',4],['buy_2','w_casual','buy',3],['buy_3','m_beach','buy',0]];
// clothing: bright Ankara-style colours instead of the pack's muted ones (skin, hair and dark shoes stay)
const CLOTH=['#d35400','#1f4e9c','#c0392b','#7d3c98','#e1a10b','#127a5a','#0e6b8c','#b8336a','#f0f0e8','#2d6a2d'];
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage(); p.on('pageerror',e=>console.log('PE',e.message));
  await p.goto(URL); await p.waitForFunction(()=>window.__pl&&!document.getElementById('loading'),null,{timeout:180000});
  const out=await p.evaluate(([FIG,POSES,CLOTH])=>__pl.ev(`(function(){ const FIG=${JSON.stringify(FIG)}, POSES=${JSON.stringify(POSES)}, CLOTH=${JSON.stringify(CLOTH)}, R={};
    const keep=c=>chIsSkin(c[0],c[1],c[2],0.02)||Math.max(c[0],c[1],c[2])<0.3;
    FIG.forEach(([kind,model,pose,ti],n)=>{ const V=new THREE.Group(); scene.add(V); const P=makePerson({model,tone:SKIN_TONES[ti]}); V.add(P.g); V.updateMatrixWorld(true);
      if(pose==='buy'){ P.play('Interact',0); P.inst.mixer.update(0.55); } else { P.play('Idle',0); P.inst.mixer.update(0.3+n*0.37); }
      if(POSES[pose]){ chRest(P); P.anim(0,0); chSeat(P,POSES[pose]); }
      const B=chBake(P), pal=chModel(model).J.palette, map=new Map(); let k=n*3;
      for(let i=0;i<B.col.length;i+=3){ const c=[B.col[i],B.col[i+1],B.col[i+2]], key=c.join(',');
        let m=map.get(key); if(m===undefined){ const isPal=pal.some(q=>Math.abs(q[0]-c[0])<0.01&&Math.abs(q[1]-c[1])<0.01&&Math.abs(q[2]-c[2])<0.01);
          m=(!isPal||keep(c)||Math.min(...c)>0.66)?null:new THREE.Color(CLOTH[(k++)%CLOTH.length]); map.set(key,m); }
        if(m){ B.col[i]=+m.r.toFixed(3); B.col[i+1]=+m.g.toFixed(3); B.col[i+2]=+m.b.toFixed(3); } }
      R[kind]=[B]; scene.remove(V); });
    return JSON.stringify(R); })()`),[FIG,POSES,CLOTH]);
  fs.writeFileSync(OUT,out); console.log('figures',Object.keys(JSON.parse(out)).length, Math.round(out.length/1024)+'KB'); await b.close(); })();
