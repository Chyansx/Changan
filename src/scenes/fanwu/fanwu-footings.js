// The floor is one continuous slab. Its four corner samples cannot resolve
// the feet of a table. Project the low joinery into one 32 px/m mask at
// entry. The last 128 rows cover just the writing surface at 128 px/m.
function* fanwuFootings(T,scene){
  const width=1024,rows=1408,height=rows+128;
  const data=new Uint8Array(width*height).fill(255);
  const pos=new T.Vector3(),ext=new T.Vector3(),world=new T.Vector3(),mat=new T.Matrix4();
  const {max,abs,sqrt}=Math;
  let samples=0;
  function cast(a,b,c,s,w,d,spread,depth,round=0,desk=false){
    const rate=desk?128:32;
    const U=(a+(desk?4:16))*rate-.5,V=(b+(desk?1:22))*rate+(desk?rows:0)-.5;
    const dx=(Math.abs(c)*w+Math.abs(s)*d+spread)*rate;
    const dz=(Math.abs(s)*w+Math.abs(c)*d+spread)*rate;
    const left=Math.max(0,Math.ceil(U-dx)),right=Math.min(width-1,Math.floor(U+dx));
    const low=Math.max(desk?rows:0,Math.ceil(V-dz)),high=Math.min((desk?height:rows)-1,Math.floor(V+dz));
    samples+=max(0,right-left+1)*max(0,high-low+1);
    for(let j=low;j<=high;j++){
      const z=(j-V)/rate;
      for(let i=left;i<=right;i++){
        const x=(i-U)/rate;
        const u=abs(c*x-s*z)-w+round,v=abs(s*x+c*z)-d+round;
        const dist=(u>0&&v>0?sqrt(u*u+v*v):max(u,v))-round;
        if(dist>=spread)continue;
        const t=max(0,dist/spread);
        const value=255-depth*(1-t)*(1-t)*(1+2*t);
        const k=j*width+i;
        // A cap, rail and corner fitting can share the same volume.
        // Taking the darkest imprint avoids multiplying their shadows.
        if(value<data[k])data[k]=value;
      }
    }
  }
  const D=fanwuPlan.desk;
  for(const o of scene.children){
    if(!o.isInstancedMesh||o.name==='glow')continue;
    const section=o.userData.section;
    const desk=section==='paper'||section==='heads';
    if(section==='floor'||o.boundingBox.min.y>(desk?D.top+.092:.81))continue;
    const box=o.geometry.boundingBox;
    box.getCenter(pos);box.getSize(ext).multiplyScalar(.5);
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,mat);world.copy(pos).applyMatrix4(mat);
      const m=mat.elements;
      const bottom=world.y-Math.abs(m[1])*ext.x-Math.abs(m[5])*ext.y-Math.abs(m[9])*ext.z;
      const gap=Math.max(0,bottom-(desk?D.top:0));
      if(gap>(desk?.092:.81))continue;
      const len=Math.hypot(m[0],m[2]);
      const c=len>.0001?m[0]/len:1,s=len>.0001?-m[2]/len:0;
      // Project all three local axes (including the tilted foot braces)
      // onto the two horizontal axes of the footprint.
      const span=(x,z)=>Math.abs(m[0]*x+m[2]*z)*ext.x+Math.abs(m[4]*x+m[6]*z)*ext.y
        +Math.abs(m[8]*x+m[10]*z)*ext.z;
      const w=span(c,-s),d=span(s,c);
      if(desk){
        // Multiple curved leaves share one mesh. The bindings and the
        // press bed carry their contact instead of the leaves' union box.
        if(o.name.startsWith('fwPageLeaf')||w>.48||d>.48)continue;
        cast(world.z-D.z,D.x-world.x,-s,c,w,d,.039+gap*.77,156/(1+gap*62),.007,true);
      }else{
        const {x,z}=world;
        const cut=o.name==='fwDrumPlinth'||o.name==='fwBayFoot'?Math.min(w,d):Math.min(w,d,.07);
        if(gap<.25)cast(x,z,c,s,w,d,.17+gap*.88,214/(1+gap*5),cut);
        cast(x,z,c,s,w,d,.64+gap*.71,112/(1+gap*1.61),cut);
      }
      if(samples>=280000){samples=0;yield}
    }
  }
  const tex=new T.DataTexture(data,width,height,T.RedFormat);
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}
