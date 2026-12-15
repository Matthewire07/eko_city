const CHARLIB=(()=>{
  function unpack(buf){ const dv=new DataView(buf); const jl=dv.getUint32(0,true); const J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,jl))); const base=4+jl; return {J,at:(i,Ty,n)=>new Ty(buf,base+J.blobs[i],n)}; }
  function model(buf){ const {J,at}=unpack(buf), nv=J.nv;
    const p16=at(0,Int16Array,nv*3), ci=at(1,Uint8Array,nv), sI=at(2,Uint8Array,nv*4), sW=at(3,Uint8Array,nv*4), ind=at(4,Uint16Array,J.ni);
    const pos=new Float32Array(nv*3), col=new Float32Array(nv*3), w=new Float32Array(nv*4);
    for(let i=0;i<nv;i++){ for(let a=0;a<3;a++) pos[i*3+a]=J.mn[a]+((p16[i*3+a]+32768)/65535)*(J.mx[a]-J.mn[a]); const c=J.palette[ci[i]]; col[i*3]=c[0]; col[i*3+1]=c[1]; col[i*3+2]=c[2]; }
    for(let i=0;i<nv*4;i++) w[i]=sW[i]/255;
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Uint16Array.from(sI),4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4)); g.setIndex(new THREE.BufferAttribute(Uint16Array.from(ind),1)); g.computeVertexNormals();
    return {J,g}; }
  function clips(buf){ const {J,at}=unpack(buf); let bi=0;
    return J.clips.map(c=>new THREE.AnimationClip(c.name,c.dur,c.tracks.map(t=>{ if(t.b==='Root'){ bi+=2; return null; } const tt=at(bi++,Uint16Array,t.n), times=Float32Array.from(tt,v=>v/65535*c.dur);
      if(t.k==='q'){ const q=at(bi++,Int16Array,t.n*4); return new THREE.QuaternionKeyframeTrack(t.b+'.quaternion',times,Float32Array.from(q,v=>v/32767)); }
      return new THREE.VectorKeyframeTrack(t.b+'.position',times,Float32Array.from(at(bi++,Float32Array,t.n*3))); }).filter(Boolean))); }
  const _m=new THREE.Matrix4();
  function instance(M,mat){ const J=M.J, root=new THREE.Group(), arm=new THREE.Object3D(); _m.fromArray(J.arm); _m.decompose(arm.position,arm.quaternion,arm.scale); root.add(arm);
    const bones=J.bones.map(b=>{ const o=new THREE.Bone(); o.name=b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); o.scale.fromArray(b.s); return o; });
    J.bones.forEach((b,i)=>{ (b.p>=0?bones[b.p]:arm).add(bones[i]); });
    const mesh=new THREE.SkinnedMesh(M.g,mat); _m.fromArray(J.mesh); _m.decompose(mesh.position,mesh.quaternion,mesh.scale); root.add(mesh);
    root.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones,J.bones.map(b=>new THREE.Matrix4().fromArray(b.inv))),new THREE.Matrix4().fromArray(J.bind));
    mesh.frustumCulled=false; mesh.castShadow=true; return {root,mesh,arm}; }
  return {model,clips,instance};
})();
