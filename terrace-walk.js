// The contact field is a row index into horizontal spans of solid geometry.
// It is decoded on entering a room and released on exit. No mesh
// raycasts, duplicated furniture outlines or navmesh scans during a step.
function createTerraceWalk(cache,levelAt,eye,title,catchUp=.094){
  const {left,back,scale,width,height}=cache;
  const raw=atob(cache.data),runs=new Uint16Array(raw.length/2);
  const rows=new Uint32Array(height+1);
  let k=0;
  for(let j=0;j<height;j++){
    rows[j]=k;
    let x=0;
    while(x<width){
      x+=raw.charCodeAt(2*k)+256*raw.charCodeAt(2*k+1);
      runs[k++]=x;
    }
    if(x!==width)throw Error(title+'通行范围数据损坏');
  }
  rows[height]=k;
  if(k!==runs.length)throw Error(title+'通行范围数据不完整');
  const {min,max,ceil,floor,abs,hypot}=Math;
  const radius=.242*scale,rr=radius*radius;
  function slide(pos){
    const x=(pos.x-left)*scale,z=(pos.z-back)*scale;
    if(x<radius||z<radius||x>width-radius||z>height-radius)return false;
    let nearest=rr,X=0,Z=0;
    for(let j=floor(z-radius);j<=floor(z+radius);j++){
      const dz=z-max(j,min(j+1,z)),q=dz*dz;
      if(q>=nearest)continue;
      for(let i=rows[j];i<rows[j+1];i+=2){
        const start=i===rows[j]?0:runs[i-1];
        if(start>x+radius)break;
        const dx=x-max(start,min(x,runs[i])),d=dx*dx+q;
        if(d<nearest){nearest=d;X=dx;Z=dz}
      }
    }
    if(nearest>=rr)return true;
    if(nearest>0){
      const d=(radius/Math.sqrt(nearest)-1+1e-6)/scale;
      pos.x+=X*d;pos.z+=Z*d;
    }
    return false;
  }
  const step={x:0,z:0};
  return (pos,dx,dz)=>{
    const n=ceil(hypot(dx,dz)/.061);
    if(!n||!Number.isFinite(n))return;
    let from=levelAt(pos.x,pos.z);
    for(let i=0;i<n;i++){
      step.x=pos.x+dx/n;step.z=pos.z+dz/n;
      let pass=false;
      for(let j=0;j<6&&!pass;j++)pass=slide(step);
      if(!pass)break;
      const to=levelAt(step.x,step.z);
      if(!Number.isFinite(to)||abs(to-from)>.224)break;
      const moved=hypot(step.x-pos.x,step.z-pos.z);
      if(moved<1e-7)break;
      pos.x=step.x;pos.z=step.z;
      // Follow the slope separately from the height used to frame a stop.
      // Ease back to eye level over several strides, even when running.
      // In place or against an obstacle the composition must stay put.
      const offset=from+eye-pos.y;
      const settle=moved*(.057+catchUp*min(1,abs(offset)/.217));
      const change=to-from+min(settle,max(-settle,offset));
      const limit=moved*.736;
      pos.y+=min(limit,max(-limit,change));
      from=to;
    }
  };
}
