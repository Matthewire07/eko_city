// node pack.js <spec.json> <soup dir> <out dir>
// Per entry: rotate so the front faces +Z, scale to metres, centre on the footprint (or as told), ground at y=0,
// weld, simplify to the hi and lo triangle targets, quantise (int16 mm, uint8 RGB, uint16 indices). Same format as tools/rides.
const fs=require('fs'), path=require('path'), zlib=require('zlib'); const {MeshoptSimplifier:MS}=require('meshoptimizer');
const [,,SPECF,SOUP,OUT]=process.argv; const SPEC=JSON.parse(fs.readFileSync(SPECF)); fs.mkdirSync(OUT,{recursive:true});
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function enc(pos,col,out){ const remap=new Map(), q=[], qc=[], qi=[]; for(const v of out){ let r=remap.get(v); if(r==null){ r=remap.size; remap.set(v,r); q.push(Math.round(pos[v*3]*1000),Math.round(pos[v*3+1]*1000),Math.round(pos[v*3+2]*1000)); for(let k=0;k<3;k++) qc.push(Math.round(Math.min(255,Math.max(0,col[v*3+k])))); } qi.push(r); }
  if(remap.size>65535) throw new Error('too many vertices');
  let bmn=[1e9,1e9,1e9], bmx=[-1e9,-1e9,-1e9]; for(let i=0;i<q.length;i+=3) for(let k=0;k<3;k++){ if(Math.abs(q[i+k])>32767) throw new Error('model bigger than +-32.7 m'); bmn[k]=Math.min(bmn[k],q[i+k]/1000); bmx[k]=Math.max(bmx[k],q[i+k]/1000); }
  const nv=q.length/3, ni=qi.length, buf=Buffer.alloc(nv*9+ni*2+4); let o=0; for(const x of q){ buf.writeInt16LE(x,o); o+=2; } for(const c of qc){ buf.writeUInt8(c,o); o+=1; } if(o%2) o++; const io=o; for(const x of qi){ buf.writeUInt16LE(x,o); o+=2; }
  return {n:[nv,ni],io,bb:[bmn.map(v=>+v.toFixed(3)),bmx.map(v=>+v.toFixed(3))],z:zlib.deflateSync(buf.slice(0,o),{level:9}).toString('base64')}; }
(async()=>{ await MS.ready;
  for(const s of SPEC){ const f=path.join(SOUP,s.key+'.soup.json'); if(!fs.existsSync(f)){ console.log('skip',s.key); continue; }
    const {P,C}=JSON.parse(fs.readFileSync(f)); const sc=s.scale||1, rot=s.fwd||'+z';
    const R=rot==='+x'?(x,y,z)=>[-z,y,x]:rot==='-x'?(x,y,z)=>[z,y,-x]:rot==='-z'?(x,y,z)=>[-x,y,-z]:(x,y,z)=>[x,y,z];
    for(let i=0;i<P.length;i+=3){ const q=R(P[i],P[i+1],P[i+2]); P[i]=q[0]*sc; P[i+1]=q[1]*sc; P[i+2]=q[2]*sc; }
    let mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9]; for(let i=0;i<P.length;i+=3) for(let k=0;k<3;k++){ mn[k]=Math.min(mn[k],P[i+k]); mx[k]=Math.max(mx[k],P[i+k]); }
    const cx=(mn[0]+mx[0])/2, cz=(mn[2]+mx[2])/2; for(let i=0;i<P.length;i+=3){ P[i]-=cx; P[i+1]-=mn[1]; P[i+2]-=cz; }
    // recolour: [[from hex, to hex, tolerance]] or paint marker colours -> sentinel (254,0,254)
    for(let i=0;i<C.length;i+=3){ for(const [a,b,tol] of (s.recol||[])){ const A=hex(a); if(Math.abs(C[i]-A[0])+Math.abs(C[i+1]-A[1])+Math.abs(C[i+2]-A[2])<=(tol||24)){ const B=b==='paint'?[254,0,254]:hex(b); C[i]=B[0]; C[i+1]=B[1]; C[i+2]=B[2]; break; } } }
    // warm: Kenney's cool lavender greys -> warm concrete and render (keeps light and dark apart)
    if(s.warm) for(let i=0;i<C.length;i+=3){ const r=C[i],g=C[i+1],b=C[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b); if(mx-mn>70&&!(b>r+40&&b>g+20&&mx<200)) continue;
      const L=0.3*r+0.59*g+0.11*b, l=Math.min(245,L*1.32+14); C[i]=Math.round(Math.min(255,l*1.02)); C[i+1]=Math.round(l*0.96); C[i+2]=Math.round(l*0.86); }
    // weld by position (1 mm) and colour, so colour edges stay sharp
    const key=new Map(), VP=[], VC=[], I=[]; for(let v=0;v<P.length/3;v++){ const k=Math.round(P[v*3]*1000)+','+Math.round(P[v*3+1]*1000)+','+Math.round(P[v*3+2]*1000)+'|'+C[v*3]+','+C[v*3+1]+','+C[v*3+2];
      let id=key.get(k); if(id==null){ id=VP.length/3; key.set(k,id); VP.push(P[v*3],P[v*3+1],P[v*3+2]); VC.push(C[v*3],C[v*3+1],C[v*3+2]); } I.push(id); }
    const pos=new Float32Array(VP), colf=new Float32Array(VC.map(c=>c/255)), Iu=new Uint32Array(I);
    let hiOut=null; for(const [lod,tris] of [['hi',s.hi],['lo',s.lo]]){ if(!tris) continue; let out, how='full';
      if(tris*3<Iu.length){ out=MS.simplifyWithAttributes(Iu,pos,3,colf,3,[1,1,1],null,tris*3,s.err||0.02,[])[0]; how='simplify';
        if(out.length>tris*3*1.25){ if(lod==='hi'&&Iu.length<=tris*3*2.5){ out=Iu; how='full'; }
          else if(lod==='lo'&&hiOut){ out=hiOut; how='same as hi'; }   // sloppy clustering mangles these flat-coloured models
          else { let e=0.005; do { out=MS.simplifySloppy(Iu,pos,3,null,tris*3,e)[0]; e*=1.5; } while(out.length>tris*3*1.25&&e<2); how='sloppy'; } } } else out=Iu;
      if(lod==='hi') hiOut=out;
      const res=enc(pos,VC,out); fs.writeFileSync(path.join(OUT,s.key+(lod==='lo'?'_lo':'')+'.out.json'),JSON.stringify(res));
      console.log(s.key,lod,how,'src',I.length/3,'->',res.n[1]/3,'b64',res.z.length,'size',res.bb[1].map((v,k)=>(v-res.bb[0][k]).toFixed(2)).join('x')); } } })();
