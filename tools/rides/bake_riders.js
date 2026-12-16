// Baked traffic riders: posed characters (from the game, see README) -> simplified, quantised meshes, same format as conv.js.
// node bake_riders.js <riders.json> <out dir> <tris per rider hi> <tris per rider lo>
const fs=require('fs'), path=require('path'), zlib=require('zlib'); const {MeshoptSimplifier:MS}=require('meshoptimizer');
const [,,F,OUTD,THI,TLO]=process.argv; const RD=JSON.parse(fs.readFileSync(F));
function enc(pos,col,out){ const remap=new Map(), q=[], qc=[], qi=[]; for(const v of out){ let r=remap.get(v); if(r==null){ r=remap.size; remap.set(v,r); q.push(Math.round(pos[v*3]*1000),Math.round(pos[v*3+1]*1000),Math.round(pos[v*3+2]*1000)); for(let k=0;k<3;k++) qc.push(Math.round(Math.min(1,Math.max(0,col[v*3+k]))*255)); } qi.push(r); }
  let bmn=[1e9,1e9,1e9], bmx=[-1e9,-1e9,-1e9]; for(let i=0;i<q.length;i+=3) for(let k=0;k<3;k++){ bmn[k]=Math.min(bmn[k],q[i+k]/1000); bmx[k]=Math.max(bmx[k],q[i+k]/1000); }
  const nv=q.length/3, ni=qi.length, buf=Buffer.alloc(nv*9+ni*2+4); let o=0; for(const x of q){ buf.writeInt16LE(x,o); o+=2; } for(const c of qc){ buf.writeUInt8(c,o); o+=1; } if(o%2) o++; const io=o; for(const x of qi){ buf.writeUInt16LE(x,o); o+=2; }
  return {n:[nv,ni],io,bb:[bmn.map(v=>+v.toFixed(3)),bmx.map(v=>+v.toFixed(3))],z:zlib.deflateSync(buf.slice(0,o),{level:9}).toString('base64')}; }
(async()=>{ await MS.ready;
  for(const kind in RD){ const riders=RD[kind];
    for(const [lod,per] of [['hi',+THI],['lo',+TLO]]){ const AP=[], AC=[], AI=[];
      for(const R of riders){ // weld each rider on its own (2 mm, colour-aware), simplify, then append
        const key=new Map(), VP=[], VC=[], I=[]; for(let v=0;v<R.pos.length/3;v++){ const k=Math.round(R.pos[v*3]*500)+','+Math.round(R.pos[v*3+1]*500)+','+Math.round(R.pos[v*3+2]*500)+'|'+Math.round(R.col[v*3]*20)+','+Math.round(R.col[v*3+1]*20)+','+Math.round(R.col[v*3+2]*20);
          let id=key.get(k); if(id==null){ id=VP.length/3; key.set(k,id); VP.push(R.pos[v*3],R.pos[v*3+1],R.pos[v*3+2]); VC.push(R.col[v*3],R.col[v*3+1],R.col[v*3+2]); } I.push(id); }
        const pos=new Float32Array(VP), col=new Float32Array(VC), Iu=new Uint32Array(I), tgt=per*3;
        let out=MS.simplifyWithAttributes(Iu,pos,3,col,3,[1,1,1],null,tgt,0.05,[])[0]; if(out.length>tgt*1.2) out=MS.simplifySloppy(Iu,pos,3,null,tgt,0.05)[0];
        const base=AP.length/3; for(let i=0;i<VP.length;i++){ AP.push(VP[i]); AC.push(VC[i]); } for(const v of out) AI.push(v+base); }
      const res=enc(AP,AC,AI), name='r_'+kind+(lod==='lo'?'_lo':'');
      fs.writeFileSync(path.join(OUTD,name+'.out.json'),JSON.stringify(res)); console.log(name,'tris',res.n[1]/3,'verts',res.n[0],'b64',res.z.length); } } })();
