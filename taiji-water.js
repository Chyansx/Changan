// Project the entire ring on the level of the court. The south chord
// meets a bridge of the same width, so the deck and bridge together
// cover a full inscribed disc, even at the corners of the opening.
function taijiPoolOccluded(camera,frustum,matrix,arcs){
  const c=taijiCourt;
  const eye=camera.position;
  if(eye.y<=c.level+.51)return false;
  const k=(eye.y-c.level)/(eye.y-c.water);
  const x=eye.x*(1-k),z=eye.z*(1-k);
  if(Math.hypot(x,z-(1-k)*c.bank)+k*(c.basin+.54)<c.island-.048)return true;
  // A view along the bridge can include the *bounds* of both pools
  // while every sightline hits the causeway, deck or a solid parapet.
  // The cap test uses a height within the uninterrupted stone course.
  const h=(eye.y-c.level-.423)/(eye.y-c.water);
  const u=eye.x*(1-h),v=eye.z*(1-h);
  camera.updateMatrixWorld();
  matrix.copy(camera.projectionMatrix);
  // Include the sub-pixel offsets of all four still samples.
  matrix.elements[0]*=.98;matrix.elements[5]*=.98;
  frustum.setFromProjectionMatrix(matrix.multiply(camera.matrixWorldInverse));
  for(const box of arcs){
    const poly=visibleRectangle(frustum,box,c.water);
    if(!poly)continue;
    let floor=true,deck=true,curb=true,rail=true;
    for(const [a,b] of poly){
      const X=x+a*k,Z=z+b*k,U=u+a*h,V=v+b*h;
      if(X*X+(Z-c.bank)**2>(c.island-.048)**2)floor=false;
      if(Math.abs(X)>c.passage-.036||Z<c.bank||Z>c.landing-.04)deck=false;
      // The radial wall has openings at the stair and bridge. Require
      // the entire segment from cap to paving to miss those openings.
      const lo=Math.min(Z,V),hi=Math.max(Z,V);
      if(U*U+(V-c.bank)**2>(c.island-.48)**2||lo<92.69||hi>134.03)curb=false;
      if(Math.abs(U)>c.passage-.597||lo<c.throat+.039||hi>c.landing-.04)rail=false;
    }
    // A single convex test must hold over the whole clipped polygon.
    if(!floor&&!deck&&!curb&&!rail)return false;
  }
  return true;
}

// Reuse the common planar reflection pass. Limit it to the arcs visible
// beside the stair and bridge, and skip it entirely behind the stone deck.
function taijiWater(T,scene,water,mirror,textures,optics,profile){
  const c=taijiCourt,p=taijiPlan,y=c.water;
  water.position.set(0,y,c.bank);
  mirror.setSize(592,344);
  const shore=[],arcs=[],frustum=new T.Frustum(),matrix=new T.Matrix4();
  const point=new T.Vector3(),start=Math.asin((c.passage-.3)/c.basin);
  const finish=Math.PI-Math.asin(18.63/c.basin);
  function arc(a,b,pad){
    const box=new T.Box3();
    for(const j of [0,.5,1]){
      const t=a+j*(b-a);
      for(const r of [c.island-.18,c.basin+.53]){
        box.expandByPoint(point.set(r*Math.sin(t),y,c.bank+r*Math.cos(t)));
      }
    }
    return box.expandByScalar(pad);
  }
  const step=(finish-start)/16;
  for(const s of [-1,1])for(let i=0;i<16;i++)shore.push(arc(s*(start+i*step),s*(start+(i+1)*step),.04));
  for(let i=0;i<96;i++)arcs.push(arc(i*Math.PI/48,(i+1)*Math.PI/48,.09));
  water.userData.reflectors=shore;
  const before=scene.onBeforeRender;
  scene.onBeforeRender=(renderer,room,camera)=>{
    const below=camera.position.y<y;
    profile.uniforms.reflectionLevel.value=below?y-.014:-105;
    before(renderer,room,camera);
  };
  const pass=createWaterRenderer(T,scene,water,mirror,textures,optics);
  const draw=pass.draw;
  pass.draw=(renderer,camera,moving,level,sample=0,surroundings)=>{
    if(!sample){
      const eye=camera.position;
      // Intersect every sightline bound with the actual horizontal slabs.
      // Only a completely covered annulus can skip the reflection.
      const k=(eye.y+.038)/(eye.y-y);
      const x=Math.abs(eye.x)*(1-k)+(c.basin+.56)*k;
      const front=eye.z*(1-k)+(c.bank+c.basin+.56)*k;
      const closed=k>0&&k<1&&eye.z>=p.back&&(
        (x<29.14&&front<p.edge.face-.04)||(x<p.edge.side-.07&&front<p.apron-.21))
        ||taijiPoolOccluded(camera,frustum,matrix,arcs);
      water.visible=!closed;water.userData.bakedReflection=closed;
    }
    return draw(renderer,camera,moving,level,sample,surroundings);
  };
  return pass;
}
