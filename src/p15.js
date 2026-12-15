// ================= NEON DASH: endless runner =================
function neonDash(){ openOv('Neon Dash','runner'); const S=brickStage('ndR'), {sc,cam}=S; OV.stop=()=>{ S.dispose(); };
  S.R.toneMappingExposure=1.1; sc.background=new THREE.Color('#2a1445'); sc.fog=new THREE.Fog('#3a1a55',40,190); sc.children.filter(o=>o.isMesh).forEach(o=>o.visible=false);
  const sunsetG=new THREE.PlaneGeometry(900,300), sg=mkC(4,256), sgx=sg.getContext('2d'), gr=sgx.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#1a0b3a'); gr.addColorStop(0.55,'#ff4f9a'); gr.addColorStop(1,'#ffb35c'); sgx.fillStyle=gr; sgx.fillRect(0,0,4,256);
  const backdrop=new THREE.Mesh(sunsetG,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sg),fog:false})); sc.add(backdrop);
  const sunD=new THREE.Mesh(new THREE.CircleGeometry(38,40),new THREE.MeshBasicMaterial({color:'#ffcf5a',fog:false})); sc.add(sunD);
  const LANE=2.6, lanes=[-LANE,0,LANE];
  const M2=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:0.5,metalness:0.1,emissive:e||'#000',emissiveIntensity:e?1:0});
  // ground: repeated track segments
  const SEG=40, NSEG=6, segs=[];
  const ballast=M2('#4a3f4f'), rail=M2('#c9ced6'), sleeper=M2('#5b3a24'), side=M2('#2f2a3a');
  for(let k=0;k<NSEG;k++){ const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.BoxGeometry(LANE*3+2,0.4,SEG),ballast); b.position.y=-0.2; b.receiveShadow=true; g.add(b);
    for(const lx of lanes){ for(const s of [-0.7,0.7]){ const r=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.14,SEG),rail); r.position.set(lx+s,0.07,0); g.add(r); } for(let z=-SEG/2+1;z<SEG/2;z+=1.6){ const sl=new THREE.Mesh(new THREE.BoxGeometry(1.9,0.08,0.35),sleeper); sl.position.set(lx,0.02,z); sl.receiveShadow=true; g.add(sl); } }
    for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.BoxGeometry(3,0.6,SEG),side); w.position.set(s*(LANE*1.5+2.5),0.3,0); g.add(w);
      for(let q=0;q<3;q++){ const h=R1(8,30), bw=R1(5,9); const bd=new THREE.Mesh(new THREE.BoxGeometry(bw,h,R1(8,12)),M2(pick(['#2b1f4a','#3a1f3f','#1f2b4a']))); bd.position.set(s*(LANE*1.5+8+bw/2),h/2,-SEG/2+6+q*13); bd.castShadow=true; g.add(bd);
        const strip=new THREE.Mesh(new THREE.BoxGeometry(0.2,h*0.9,0.2),M2('#000',pick(['#ff4fd8','#38e8ff','#ffd34d']))); strip.position.set(s*(LANE*1.5+8)-s*0.05,h*0.48,-SEG/2+6+q*13); g.add(strip); }
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(0.15,5,0.15),M2('#555')); lamp.position.set(s*(LANE*1.5+1.4),2.5,0); const lh=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.2,0.4),M2('#000','#fff2c4')); lh.position.set(s*(LANE*1.5+1.1),5,0); g.add(lamp,lh); }
    g.position.z=k*SEG; sc.add(g); segs.push(g); }
  // player
  const runner=makePerson({model:state.outfit.model||'m_casual_hoodie'}); sc.add(runner.g);
  const guard=makePerson({model:'m_swat'}); sc.add(guard.g);
  const P2={lane:1,x:0,z:0,y:0,vy:0,slide:0,speed:14,dist:0,coins:0,mult:1,alive:true,stumble:0,magnet:0,x2:0,boots:0,ground:0,onTop:false};
  // obstacles
  const OB=[], COINS=[], POW=[]; let nextZ=40;
  const trainM=[M2('#c0392b'),M2('#2e6da4'),M2('#27ae60'),M2('#e67e22')], winM=M2('#111','#9fe8ff'), stripeM=M2('#f4f4f4');
  function train(lane,z,len,moving){ const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(2.3,3,len),pick(trainM)); body.position.y=1.7; body.castShadow=true; g.add(body);
    const st=new THREE.Mesh(new THREE.BoxGeometry(2.32,0.3,len),stripeM); st.position.y=0.8; g.add(st); for(let q=-len/2+2;q<len/2-1;q+=2.2){ for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.9,1.4),winM); w.position.set(s*1.16,2.3,q); g.add(w); } }
    const front=new THREE.Mesh(new THREE.BoxGeometry(1.8,1,0.06),winM); front.position.set(0,2.4,-len/2-0.01); g.add(front);
    g.position.set(lanes[lane],0,z+len/2); sc.add(g); OB.push({type:'train',g,lane,z0:z,len,top:3.2,moving,ramp:false}); }
  function ramp(lane,z){ const g=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.2,7),M2('#8d8f94')); g.rotation.x=-Math.atan2(3.2,7); g.position.set(lanes[lane],1.6,z+3.5); sc.add(g); OB.push({type:'ramp',g,lane,z0:z,len:7,top:3.2,ramp:true}); }
  function barrier(lane,z,low){ const g=new THREE.Group(); if(low){ const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.9,0.3),M2('#f4f4f4')); b.position.y=0.75; const s1=new THREE.Mesh(new THREE.BoxGeometry(2.22,0.25,0.32),M2('#e0262b')); s1.position.y=0.85; g.add(b,s1); for(const s of [-1,1]){ const l=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.75,0.12),M2('#333')); l.position.set(s*0.9,0.37,0); g.add(l); } }
    else { const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.6,0.3),M2('#ffd34d','#553300')); b.position.y=2.0; g.add(b); for(const s of [-1,1]){ const l=new THREE.Mesh(new THREE.BoxGeometry(0.15,2.3,0.15),M2('#333')); l.position.set(s*1.15,1.15,0); g.add(l); } }
    g.traverse(o=>o.castShadow=true); g.position.set(lanes[lane],0,z); sc.add(g); OB.push({type:low?'low':'high',g,lane,z0:z,len:0.4}); }
  const coinG=new THREE.CylinderGeometry(0.38,0.38,0.08,16), coinM=new THREE.MeshStandardMaterial({color:'#ffd23c',metalness:0.8,roughness:0.25,emissive:'#7a5200',emissiveIntensity:0.5});
  function coin(lane,z,y=1){ const m=new THREE.Mesh(coinG,coinM); m.rotation.x=HP; m.position.set(lanes[lane],y,z); sc.add(m); COINS.push(m); }
  function power(lane,z,kind){ const c={magnet:'#ff4fd8',x2:'#38e8ff',boots:'#7dff6a'}[kind]; const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.55),M2(c,c)); m.position.set(lanes[lane],1.2,z); sc.add(m); POW.push({m,kind}); }
  function genChunk(){ const z=nextZ, r=Math.random(), L3=RI(0,2);
    if(r<0.35){ const blocked=[0,1,2].sort(()=>Math.random()-0.5).slice(0,RI(1,2)); for(const l of blocked){ const len=RI(14,26); if(Math.random()<0.35){ ramp(l,z-7); } train(l,z,len,Math.random()<0.25&&P2.dist>200); for(let k=0;k<len;k+=3) coin(l,z+k,4.2); } const free=[0,1,2].find(l=>!blocked.includes(l)); if(free!=null) for(let k=0;k<6;k++) coin(free,z+k*3); nextZ=z+R1(30,42); }
    else if(r<0.62){ barrier(L3,z,true); if(Math.random()<0.6) barrier((L3+RI(1,2))%3,z,Math.random()<0.5); for(let k=-2;k<3;k++) coin(L3,z+k*1.6,k===0?2.6:1.6); nextZ=z+R1(18,26); }
    else if(r<0.8){ barrier(L3,z,false); barrier((L3+1)%3,z+R1(10,14),true); for(let k=0;k<8;k++) coin((L3+2)%3,z+k*3); nextZ=z+R1(24,32); }
    else { for(let k=0;k<10;k++) coin(Math.floor(1+Math.sin(k*0.6)*1.4),z+k*2.6); if(Math.random()<0.45) power(RI(0,2),z+30,pick(['magnet','x2','boots'])); nextZ=z+R1(28,36); } }
  for(let k=0;k<8;k++) genChunk();
  // input: keys + swipes
  let sx=null, sy=null, action=null; const sw=S.cv;
  sw.addEventListener('pointerdown',e=>{ sx=e.clientX; sy=e.clientY; }, true);
  sw.addEventListener('pointerup',e=>{ if(sx==null) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.max(Math.abs(dx),Math.abs(dy))>28){ action=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'); } sx=null; }, true);
  S.root.querySelector('.bgzone').style.display='none'; S.root.querySelector('.bgbtns').style.display='none';
  let best=0; try{ best=+localStorage.getItem('neondash-best')||0; }catch(e){}
  S.msg(coarse?'Swipe to dodge, jump and slide':'Arrows or WASD: dodge, jump, slide',3);
  let lastK={}, deadT=0, t=0;
  function crash(){ if(!P2.alive) return; P2.alive=false; runner.gesture('Death',99); sfx.thud(); sfx.tone(120,0.6,'sawtooth',0.08,0.4); setTimeout(gameOver,1600); }
  function gameOver(){ const score=Math.floor(P2.dist*P2.mult)+P2.coins*10; const nb=score>best; if(nb){ best=score; try{ localStorage.setItem('neondash-best',String(score)); }catch(e){} }
    const cash=Math.floor(P2.coins/2); if(cash) addCash(cash,'Neon Dash');
    S.panel.innerHTML=`<div class="mcpanel"><h2>${nb?'New high score!':'Busted by the guard'}</h2><p>Score ${score.toLocaleString('en-US')}. Coins ${P2.coins} (worth ${money(cash)} in Port Lumen). Best ${best.toLocaleString('en-US')}.</p><button id="ndAgain">Run again</button><button id="ndQuit">Back to the couch</button></div>`; S.panel.classList.add('open');
    $('ndAgain').onclick=()=>{ closeOv(); setTimeout(neonDash,50); }; $('ndQuit').onclick=closeOv; }
  S.loop(dt=>{ t+=dt; const kb=S.keysB;
    const press=k=>{ const v=!!kb[k]; const r=v&&!lastK[k]; lastK[k]=v; return r; };
    if(press('ArrowLeft')||press('KeyA')) action='left'; if(press('ArrowRight')||press('KeyD')) action='right'; if(press('ArrowUp')||press('KeyW')||press('Space')) action='up'; if(press('ArrowDown')||press('KeyS')) action='down';
    if(P2.alive){
      P2.speed=Math.min(34,14+P2.dist/120); const sp=P2.speed;
      if(action==='left'&&P2.lane>0){ P2.prevLane=P2.lane; P2.lane--; sfx.tone(500,0.05,'triangle',0.04); } if(action==='right'&&P2.lane<2){ P2.prevLane=P2.lane; P2.lane++; sfx.tone(500,0.05,'triangle',0.04); }
      if(action==='up'&&P2.y<=P2.ground+0.05){ P2.vy=P2.boots>0?15:11; P2.slide=0; sfx.tone(620,0.08,'triangle',0.05,1.5); }
      if(action==='down'){ if(P2.y>P2.ground+0.1) P2.vy=-22; P2.slide=0.75; runner.gesture('Roll',0.75); sfx.tone(300,0.12,'triangle',0.04,0.6); }
      action=null;
      P2.z+=sp*dt; P2.dist+=sp*dt;
      const tx=lanes[P2.lane]; P2.x=lerp(P2.x,tx,Math.min(1,dt*14));
      // ground height from train tops / ramps
      let ground=0; for(const o of OB){ if(o.lane!==Math.round((P2.x+LANE)/LANE)) continue; const z0=o.z0, z1=o.z0+o.len; if(P2.z>=z0&&P2.z<=z1){ if(o.ramp) ground=Math.max(ground,(P2.z-z0)/o.len*3.2); else if(o.type==='train'&&P2.y>=o.top-0.6) ground=Math.max(ground,o.top); } }
      P2.ground=ground; P2.vy-=(P2.vy>0?30:40)*dt; P2.y+=P2.vy*dt; if(P2.y<=ground){ if(P2.vy<-8&&P2.y<ground-0.01) sfx.tone(140,0.05,'triangle',0.04); P2.y=ground; P2.vy=0; }
      if(P2.slide>0) P2.slide-=dt;
      // collisions
      for(const o of OB){ const sameLane=Math.abs(lanes[o.lane]-P2.x)<1.25; if(!sameLane) continue; const z0=o.z0, z1=o.z0+Math.max(o.len,0.4);
        if(o.type==='train'){ if(P2.z+0.4>z0&&P2.z<z1&&P2.y<o.top-0.6){ const fromSide=P2.z>z0+0.8; if(fromSide&&P2.prevLane!=null&&P2.stumble<=0){ P2.lane=P2.prevLane; P2.stumble=4; runner.gesture('HitRecieve',0.5); sfx.thud(); S.msg('Careful!',0.8); } else crash(); } }
        else if(o.type==='low'){ if(Math.abs(P2.z-o.z0)<0.5&&P2.y<1.0){ if(P2.stumble>0) crash(); else { P2.stumble=4; runner.gesture('HitRecieve',0.5); sfx.thud(); o.g.rotation.x=-1.2; o.type='hit'; } } }
        else if(o.type==='high'){ if(Math.abs(P2.z-o.z0)<0.5&&P2.slide<=0&&P2.y<2.4) crash(); } }
      if(P2.stumble>0) P2.stumble-=dt;
      for(const o of OB) if(o.moving&&o.type==='train'){ o.z0-=sp*0.45*dt; o.g.position.z=o.z0+o.len/2; }
      // coins & power-ups
      for(let i=COINS.length-1;i>=0;i--){ const c=COINS[i]; c.rotation.z+=dt*5; if(P2.magnet>0&&Math.abs(c.position.z-P2.z)<14){ c.position.x=lerp(c.position.x,P2.x,dt*8); c.position.y=lerp(c.position.y,P2.y+1,dt*8); c.position.z=lerp(c.position.z,P2.z,dt*6); }
        if(Math.abs(c.position.z-P2.z)<0.8&&Math.abs(c.position.x-P2.x)<1&&Math.abs(c.position.y-(P2.y+1))<1.3){ P2.coins+=P2.x2>0?2:1; sc.remove(c); COINS.splice(i,1); sfx.tone(1300,0.05,'square',0.03); continue; }
        if(c.position.z<P2.z-10){ sc.remove(c); COINS.splice(i,1); } }
      for(let i=POW.length-1;i>=0;i--){ const p=POW[i]; p.m.rotation.y+=dt*3; if(Math.abs(p.m.position.z-P2.z)<1&&Math.abs(p.m.position.x-P2.x)<1.2&&P2.y<2.5){ P2[p.kind]=10; S.msg({magnet:'Coin magnet!',x2:'Double coins!',boots:'Super jump!'}[p.kind],1.2); sfx.cp(); sc.remove(p.m); POW.splice(i,1); } else if(p.m.position.z<P2.z-10){ sc.remove(p.m); POW.splice(i,1); } }
      for(const k of ['magnet','x2','boots']) if(P2[k]>0) P2[k]-=dt;
      P2.mult=1+Math.floor(P2.dist/500);
      while(nextZ<P2.z+180) genChunk();
      for(let i=OB.length-1;i>=0;i--){ const o=OB[i]; if(o.z0+o.len<P2.z-20){ sc.remove(o.g); OB.splice(i,1); } }
      for(const s of segs) if(s.position.z+SEG/2<P2.z-20) s.position.z+=SEG*NSEG;
      runner.anim(P2.slide>0||!P2.alive?0:(P2.y>P2.ground+0.2?0.2:sp*0.42),dt); if(P2.y>P2.ground+0.2&&runner.ges<=0) runner.play('Idle',0.1);
    } else { runner.anim(0,dt); deadT+=dt; }
    runner.g.position.set(P2.x,P2.y,P2.z); runner.g.rotation.y=0;
    const gd=P2.stumble>0||!P2.alive?2.2:7; guard.g.position.set(lerp(guard.g.position.x,P2.x,dt*3),0,lerp(guard.g.position.z,P2.z-gd,dt*4)); guard.anim(P2.alive?P2.speed*0.42:0,dt); guard.g.visible=P2.stumble>0||!P2.alive;
    cam.position.lerp(new THREE.Vector3(P2.x*0.6,P2.y*0.5+4.6,P2.z-7.2),Math.min(1,dt*8)); cam.lookAt(P2.x*0.8,P2.y*0.4+1.6,P2.z+8);
    backdrop.position.set(0,90,P2.z+260); sunD.position.set(0,60,P2.z+258);
    S.sun.position.set(P2.x+20,40,P2.z-10); S.sun.target.position.set(P2.x,0,P2.z+10); S.sun.target.updateMatrixWorld();
    const sc2=Math.floor(P2.dist*P2.mult)+P2.coins*10;
    S.hud.innerHTML=`<b>${sc2.toLocaleString('en-US')}</b><span>Coins ${P2.coins}</span><span>x${P2.mult}${P2.x2>0?'  2× coins':''}${P2.magnet>0?'  Magnet':''}${P2.boots>0?'  Super jump':''}</span><span>Best ${best.toLocaleString('en-US')}</span>`;
  });
}
// console menu with all games
function consoleMenu(){ openDialog('Lumen Station','Pick a game.',[{label:'Neon Dash',act:neonDash},{label:'Brick Racers',act:brickRacers},{label:'Brick Heroes',act:brickHeroes},{label:'Blockcraft',act:blockcraft},{label:'Air Hockey',act:airHockey},{label:'Not now',act:closeDialog}]); }
