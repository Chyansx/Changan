// Offsets along the face of the bay, then up, then out into the room.
// Holding all three at the same station keeps the seams closed at mitres.
function courtBay(work,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
  const lay=(shape,u,y,d,w,h,t,color,kind,roll=0,pitch=0)=>
    work.put(shape,...at(u,y,d),w,h,t,color,kind,yaw,roll,pitch);
  return {at,lay};
}

// Coloured ribs and flush inlays follow the same curved casting. Width,
// thickness and twist are measured across the spine, not in screen space.
// Branches of one finish share a mesh, including the bevels on the reverse.
function courtCasting(work,prefix){
  const {T,geo,mat,put,surfaceGeometry}=work;
  const {sin,cos,hypot,abs,min,PI}=Math;
  const batches=new Map();
  const round=Array.from({length:12},(_,i)=>[cos(i*PI/6),sin(i*PI/6)]);
  const crest=[[1,0],[.956,.33],[.83,.55],[.279,.921],[.072,.916],[0,1],[-.072,.916],
    [-.279,.921],[-.83,.55],[-.956,.33],[-1,0],[-.87,-.52],[-.337,-.913],[0,-1],[.337,-.913],[.87,-.52]];
  const shoulder=[[.072,.916],[.279,.921],[.83,.55],[.956,.33],[1,0]];
  function height(t){
    const u=abs(t);
    let a=0,b=1;
    for(const [x,y]of shoulder){
      if(u<=x)return b+(y-b)*(u-a)/(x-a);
      a=x;b=y;
    }
    return 0;
  }
  function cast(rows,section,color,kind){
    const key=prefix+kind+'_'+color.toString(16);
    if(!batches.has(key))batches.set(key,{positions:[],uv:[],faces:[],color,kind});
    const {positions,uv,faces}=batches.get(key);
    const n=section.length,base=positions.length/3;
    for(let i=0;i<rows.length;i++){
      const {c,u,v,w,d}=rows[i],k=positions.length/3;
      for(let j=0;j<n;j++){
        const [x,y]=section[j],a=w*x,b=d*y;
        positions.push(c.x+u.x*a+v.x*b,c.y+u.y*a+v.y*b,c.z+u.z*a+v.z*b);
        uv.push(j/n,i/(rows.length-1));
        if(i){
          const p=k+j,q=k+(j+1)%n;
          faces.push(p-n,p,q,p-n,q,q-n);
        }
      }
    }
    for(const i of [0,rows.length-1]){
      const {c}=rows[i],k=positions.length/3;
      positions.push(c.x,c.y,c.z);uv.push(.5,i===0?0:1);
      for(let j=0;j<n;j++){
        const a=base+n*i+j,b=base+n*i+(j+1)%n;
        if(i===0)faces.push(k,a,b);
        else faces.push(k,b,a);
      }
    }
  }
  // Each station is [x,y,z,half width,half depth,roll]. Adjacent stations
  // share the tangent, so the dark and gold faces meet along a smooth rim.
  function leaf(points,color,kind=mat.steel,edges=[],segments=4){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.379);
    const rows=[],end=points.length-1,count=end*segments;
    for(let i=0;i<=count;i++){
      const f=i/count,j=min(end-1,Math.floor(i/segments)),t=i/segments-j;
      const c=path.getPoint(f),tangent=path.getTangent(f);
      const tween=k=>(1-t)*(points[j][k]??0)+t*(points[j+1][k]??0);
      const w=tween(3),d=tween(4);
      const u=hypot(tangent.x,tangent.y)>.0001?
        new T.Vector3(tangent.y,-tangent.x,0).normalize():new T.Vector3(1,0,0);
      u.applyAxisAngle(tangent,tween(5));
      const v=new T.Vector3().crossVectors(u,tangent).normalize();
      rows.push({c,u,v,w,d});
    }
    cast(rows,crest,color,kind);
    for(const [offset,r,tint,metal=mat.gilt]of edges){
      const h=height(offset);
      const wire=rows.map(({c,u,v,w,d})=>{
        const radius=min(r,.229*w,.337*d);
        const p=c.clone().addScaledVector(u,w*offset).addScaledVector(v,d*h-.122*radius);
        return {c:p,u,v,w:radius,d:.791*radius};
      });
      cast(wire,round,tint,metal);
    }
  }
  // Turn the right half over the centre line without negative mesh scales.
  function pair(points,color,kind,edges=[],segments){
    leaf(points,color,kind,edges,segments);
    leaf(points.map(([x,y,z,w,d,a=0])=>[-x,y,z,w,d,-a]),color,kind,
      edges.map(([t,...rest])=>[-t,...rest]),segments);
  }
  function finish(x=0,y=0,z=0,yaw=0,scale=1){
    for(const [name,{positions,uv,faces,color,kind}]of batches){
      if(!geo[name])geo[name]=surfaceGeometry(positions,uv,faces);
      put(name,x,y,z,scale,scale,scale,color,kind,yaw);
    }
  }
  return {leaf,pair,finish};
}
