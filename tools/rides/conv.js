// glTF -> game mesh: bake material/texture colour per vertex, orient (+Z forward, +Y up, ground at 0), scale, simplify, quantise.
// node conv.js <scene.gltf> <spec.json> <out.json>
const fs=require('fs'), path=require('path'), zlib=require('zlib'); const {PNG}=require('pngjs'), jpeg=require('jpeg-js'); const {MeshoptSimplifier:MS}=require('meshoptimizer');
const [,,F,SPECF,OUT]=process.argv; const SPEC=JSON.parse(fs.readFileSync(SPECF)); const g=JSON.parse(fs.readFileSync(F)); const dir=path.dirname(F); const bin=fs.readFileSync(path.join(dir,g.buffers[0].uri));
const lin2s=c=>c<=0.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-0.055;
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
// textures
const IMG={}; function img(i){ if(IMG[i]) return IMG[i]; const u=path.join(dir,g.images[i].uri), b=fs.readFileSync(u); let o;
  if(/\.png$/i.test(u)){ const p=PNG.sync.read(b); o={w:p.width,h:p.height,d:p.data}; } else { const j=jpeg.decode(b,{maxMemoryUsageInMB:2048}); o={w:j.width,h:j.height,d:j.data}; } return IMG[i]=o; }
function sample(t,u,v){ u=u-Math.floor(u); v=v-Math.floor(v); const x=Math.min(t.w-1,Math.floor(u*t.w)), y=Math.min(t.h-1,Math.floor(v*t.h)), k=(y*t.w+x)*4; return [t.d[k]/255,t.d[k+1]/255,t.d[k+2]/255]; }
function acc(i){ const a=g.accessors[i], bv=g.bufferViews[a.bufferView], off=(bv.byteOffset||0)+(a.byteOffset||0), n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  const cs={5126:4,5125:4,5123:2,5121:1}[a.componentType], st=bv.byteStride||n*cs, out=new Float64Array(a.count*n);
  for(let v=0;v<a.count;v++) for(let k=0;k<n;k++){ const p=off+v*st+k*cs; out[v*n+k]=a.componentType===5126?bin.readFloatLE(p):a.componentType===5125?bin.readUInt32LE(p):a.componentType===5123?bin.readUInt16LE(p):bin.readUInt8(p); }
  return out; }
function mat(n){ if(n.matrix) return n.matrix.slice(); const t=n.translation||[0,0,0], r=n.rotation||[0,0,0,1], s=n.scale||[1,1,1]; const [x,y,z,w]=r;
  const m=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0, 2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0, 2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0, t[0],t[1],t[2],1];
  for(let c=0;c<3;c++) for(let k=0;k<3;k++) m[c*4+k]*=s[c]; return m; }
function mul(a,b){ const o=new Array(16).fill(0); for(let c=0;c<4;c++) for(let r=0;r<4;r++) for(let k=0;k<4;k++) o[c*4+r]+=a[k*4+r]*b[c*4+k]; return o; }
const inst=[]; (function walk(list,M){ for(const i of list){ const n=g.nodes[i], W=mul(M,mat(n)); if(n.mesh!=null) inst.push({n,W}); walk(n.children||[],W); } })(g.scenes[g.scene||0].nodes,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
// gather triangles (world space) with colours
const P=[], C=[], part=[]; let skipped=0;
for(const {n,W} of inst){ const m=g.meshes[n.mesh]; for(const pr of m.primitives){ const mt=g.materials[pr.material]||{}, nm=mt.name||'';
    if((SPEC.drop||[]).includes(nm)){ skipped++; continue; }
    const pos=acc(pr.attributes.POSITION), uv=pr.attributes.TEXCOORD_0!=null?acc(pr.attributes.TEXCOORD_0):null, idx=pr.indices!=null?acc(pr.indices):null;
    const pb=mt.pbrMetallicRoughness||{}; let base=SPEC.col&&SPEC.col[nm]?hex(SPEC.col[nm]):pb.baseColorFactor?pb.baseColorFactor.slice(0,3).map(lin2s):[0.8,0.8,0.8];
    const tex=pb.baseColorTexture&&!(SPEC.notex||[]).includes(nm)?img(g.textures[pb.baseColorTexture.index].source):null;
    const N=idx?idx.length:pos.length/3;
    for(let t=0;t<N;t++){ const v=idx?idx[t]:t, x=pos[v*3], y=pos[v*3+1], z=pos[v*3+2];
      P.push(W[0]*x+W[4]*y+W[8]*z+W[12],W[1]*x+W[5]*y+W[9]*z+W[13],W[2]*x+W[6]*y+W[10]*z+W[14]);
      let c=base; if(tex&&uv){ const s=sample(tex,uv[v*2],uv[v*2+1]); c=SPEC.col&&SPEC.col[nm]?c:[c[0]*s[0],c[1]*s[1],c[2]*s[2]]; if(!pb.baseColorFactor&&!(SPEC.col&&SPEC.col[nm])) c=s; }
      if((SPEC.paint||[]).includes(nm)) c=[254/255,0,254/255];
      C.push(c[0],c[1],c[2]); }
    for(let t=0;t<N/3;t++) part.push(nm); } }
// orient: rotate so the model's forward axis is +Z, then scale, centre (x, z between axles or bbox), ground at y=0
const R=SPEC.fwd==='+x'?(x,y,z)=>[-z,y,x]:SPEC.fwd==='-x'?(x,y,z)=>[z,y,-x]:SPEC.fwd==='-z'?(x,y,z)=>[-x,y,-z]:(x,y,z)=>[x,y,z];
for(let i=0;i<P.length;i+=3){ const q=R(P[i],P[i+1],P[i+2]); P[i]=q[0]; P[i+1]=q[1]; P[i+2]=q[2]; }
let mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9]; for(let i=0;i<P.length;i+=3) for(let k=0;k<3;k++){ mn[k]=Math.min(mn[k],P[i+k]); mx[k]=Math.max(mx[k],P[i+k]); }
const S=SPEC.len?SPEC.len/(mx[2]-mn[2]):1, SX=S*(SPEC.widen||1), cx=(mn[0]+mx[0])/2, cz=(mn[2]+mx[2])/2;
for(let i=0;i<P.length;i+=3){ P[i]=(P[i]-cx)*SX; P[i+1]=(P[i+1]-mn[1])*S; P[i+2]=(P[i+2]-cz)*S; }
if(SPEC.ycut){ const KP=[], KC=[]; for(let t=0;t<P.length;t+=9){ if(Math.min(P[t+1],P[t+4],P[t+7])>SPEC.ycut) continue; for(let k=0;k<9;k++){ KP.push(P[t+k]); KC.push(C[t+k]); } } P.length=0; C.length=0; for(let i=0;i<KP.length;i++){ P.push(KP[i]); C.push(KC[i]); } }
// weld by position (1 mm), averaging colour
const key=new Map(), VP=[], VC=[], VN=[], I=new Uint32Array(P.length/3);
for(let v=0;v<P.length/3;v++){ const k=Math.round(P[v*3]*1000)+','+Math.round(P[v*3+1]*1000)+','+Math.round(P[v*3+2]*1000)+(C[v*3+1]===0&&C[v*3]>0.99?'p':''); let id=key.get(k);
  if(id==null){ id=VP.length/3; key.set(k,id); VP.push(P[v*3],P[v*3+1],P[v*3+2]); VC.push(0,0,0); VN.push(0); }
  VC[id*3]+=C[v*3]; VC[id*3+1]+=C[v*3+1]; VC[id*3+2]+=C[v*3+2]; VN[id]++; I[v]=id; }
for(let i=0;i<VN.length;i++) for(let k=0;k<3;k++) VC[i*3+k]/=VN[i];
(async()=>{ await MS.ready; const pos=new Float32Array(VP), col=new Float32Array(VC);
  let out, tgt=SPEC.tris*3; out=MS.simplifyWithAttributes?MS.simplifyWithAttributes(I,pos,3,col,3,[1.5,1.5,1.5],null,tgt,SPEC.err||0.02,[])[0]:MS.simplify(I,pos,3,tgt,SPEC.err||0.02)[0];
  let how='simplify'; if(out.length>tgt*1.15){ out=MS.simplifySloppy(I,pos,3,null,tgt,SPEC.err||0.02)[0]; how='sloppy'; }
  // drop unused vertices, quantise
  const remap=new Map(), q=[], qc=[], qi=[]; for(const v of out){ let r=remap.get(v); if(r==null){ r=remap.size; remap.set(v,r); q.push(Math.round(pos[v*3]*1000),Math.round(pos[v*3+1]*1000),Math.round(pos[v*3+2]*1000)); qc.push(...[0,1,2].map(k=>Math.round(Math.min(1,Math.max(0,col[v*3+k]))*255))); } qi.push(r); }
  let bmn=[1e9,1e9,1e9], bmx=[-1e9,-1e9,-1e9]; for(let i=0;i<q.length;i+=3) for(let k=0;k<3;k++){ bmn[k]=Math.min(bmn[k],q[i+k]/1000); bmx[k]=Math.max(bmx[k],q[i+k]/1000); }
  const nv=q.length/3, ni=qi.length; const buf=Buffer.alloc(nv*6+nv*3+(ni*2)+((nv*9)%2?1:0)+4);
  let o=0; for(const x of q){ buf.writeInt16LE(x,o); o+=2; } for(const c of qc){ buf.writeUInt8(c,o); o+=1; } if(o%2) o++; const io=o; for(const x of qi){ buf.writeUInt16LE(x,o); o+=2; }
  const z=zlib.deflateSync(buf.slice(0,o),{level:9}).toString('base64');
  const res={n:[nv,ni],io,bb:[bmn.map(v=>+v.toFixed(3)),bmx.map(v=>+v.toFixed(3))],z};
  fs.writeFileSync(OUT,JSON.stringify(res)); console.log(path.basename(OUT),how,'src tris',P.length/9,'welded verts',VP.length/3,'-> tris',ni/3,'verts',nv,'bytes b64',z.length,'bbox',JSON.stringify(res.bb),'scale',S.toFixed(3),'skipped prims',skipped); })();
