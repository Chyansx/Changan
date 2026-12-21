// Scan triangles from both sides of each row. Occupancy spans are used
// for walking, and an optional height mask for soft shadows on the deck.
// A closed rim makes the first span of each row solid.
const T=require('../vendor/three.min.js');

module.exports=function projectTerraces({scene,floor,left,back,scale,width,height,
  low,high,skip,skipSection,contact}){
  const {min,max,abs}=Math;
  const levels=new Float32Array(width*height),occupied=new Uint8Array(levels.length);
  for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++,k++){
    const y=floor(left+(i+.5)/scale,back+(j+.5)/scale);
    levels[k]=y;
    if(!Number.isFinite(y)||!i||!j||i===width-1||j===height-1)occupied[k]=1;
    // Both sides of an unrailed drop. Treads and bridges meet the path
    // within a step. Rock faces, steep banks and floor edges do not.
    if(i&&abs(levels[k-1]-y)>.224)occupied[k-1]=occupied[k]=1;
    if(j&&abs(levels[k-width]-y)>.224)occupied[k-width]=occupied[k]=1;
  }
  function span(j,l,r,y,Y){
    if(l>r)return span(j,r,l,Y,y);
    const start=max(0,Math.floor(l)),end=min(width-1,Math.floor(r)),d=r-l;
    if(start>end)return;
    const slope=d>1e-8?(Y-y)/d:0;
    for(let i=start,k=j*width+start;i<=end;i++,k++){
      if(occupied[k]&&!contact)continue;
      const a=y+slope*max(0,i-l),b=d>1e-8?y+slope*min(d,i+1-l):Y;
      const h=levels[k];
      const top=max(a,b)-h,bottom=min(a,b)-h;
      if(top>.222&&bottom<1.94)occupied[k]=1;
      if(contact&&top>.116&&bottom<1.7)
        contact[k]=max(contact[k],bottom<.196?255:bottom<.51?163:bottom<1.04?97:43);
    }
  }
  // Scan both limits of every row. Faces almost perpendicular to the ground
  // (notably railings and sliding doors) can be narrower than a single cell.
  function triangle(a,b,c){
    if(min(a.y,b.y,c.y)>high||max(a.y,b.y,c.y)<low)return;
    if(a.z>b.z)[a,b]=[b,a];
    if(b.z>c.z)[b,c]=[c,b];
    if(a.z>b.z)[a,b]=[b,a];
    const first=max(0,Math.floor(a.z)),last=min(height-1,Math.floor(c.z));
    if(last<first)return;
    if(c.z-a.z<1e-7){
      span(first,a.x,b.x,a.y,b.y);span(first,b.x,c.x,b.y,c.y);span(first,c.x,a.x,c.y,a.y);
      return;
    }
    const inv=1/(c.z-a.z);
    for(let j=first;j<=last;j++){
      const near=max(j,a.z),far=min(j+1,c.z);
      for(let edge=0;edge<3;edge++){
        if(edge===2&&(b.z<near||b.z>far))continue;
        const z=edge===0?near:edge===1?far:b.z,t=(z-a.z)*inv;
        const p=z<b.z?a:c,d=p.z-b.z,f=d?(z-b.z)/d:0;
        span(j,a.x+t*(c.x-a.x),b.x+f*(p.x-b.x),a.y+t*(c.y-a.y),b.y+f*(p.y-b.y));
      }
    }
  }
  const matrix=new T.Matrix4(),vertices=[];
  for(const obj of scene.children){
    if(!obj.isInstancedMesh||obj.name==='glow'||obj.boundingBox.min.y>high)continue;
    if(skipSection&&obj.userData.section===skipSection)continue;
    const g=obj.geometry,{position,kind}=g.attributes,idx=g.index?.array;
    const count=g.userData.reflectionStart??idx?.length??position.count;
    while(vertices.length<position.count)vertices.push(new T.Vector3());
    for(let i=0;i<obj.count;i++){
      if(skip?.has(kind.getX(i)))continue;
      obj.getMatrixAt(i,matrix);
      for(let k=0;k<position.count;k++){
        const p=vertices[k].fromBufferAttribute(position,k).applyMatrix4(matrix);
        p.x=(p.x-left)*scale;p.z=(p.z-back)*scale;
      }
      if(idx)for(let k=0;k<count;k+=3)triangle(vertices[idx[k]],vertices[idx[k+1]],vertices[idx[k+2]]);
      else for(let k=0;k<count;k+=3)triangle(vertices[k],vertices[k+1],vertices[k+2]);
    }
  }
  const runs=[];
  for(let j=0;j<height;j++){
    let start=0;
    for(let i=1;i<=width;i++){
      const k=j*width+i;
      if(i<width&&occupied[k]===occupied[k-1])continue;
      const n=i-start;
      runs.push(n&255,n>>8);start=i;
    }
  }
  return {left,back,scale,width,height,data:Buffer.from(runs).toString('base64')};
};
