/* West market in local metres. Looking north along the market, the tea
   house is behind the viewer and the inter-ward tracks run east-west. */
const westPlan={
  street:.14,eye:1.64,steps:[
    {top:6.8,bottom:21.2,count:36,rise:.20,width:7.2},
    {top:64.4,bottom:51.6,count:32,rise:.19,width:5.6}
  ],
  stalls:[24.7,33.1,41.5,49.9,58.3],
  carts:[[-4.574,37.431],[4.553,28.894]],
  // Tower centre, supporting gallery height, bearing, crane gantry.
  towers:[[-31,-46,26,.414,false],[-1,-75,38,-.356,true],
    [-63,-64,52,.381,true],[77,-23,32,.95,false],[-76,49,46,1.92,true],
    [28,101,31,.747,false],[-28,83,26,.711,false],[99,64,44,1.43,true]],
  drain:6.15,ditch:.69,tram:11.78
};

function westOrbitFloor(x,z){
  let y=0;
  for(const [u,v,h,,crane] of westPlan.towers){
    const r=Math.hypot(u-x,v-z),width=crane?24:13;
    if(r>=width+12)continue;
    const fade=Math.min(1,(width+12-r)/12);
    // The crane jib extends beyond the roof. Stay above the spire near
    // the axis and gradually return to the chosen height out in the clear.
    const safe=h+Math.max(8,21-.475*r);
    y=Math.max(y,36+(safe-36)*fade*fade*(3-2*fade));
  }
  return y;
}

function westHeight(z){
  const {street,steps}=westPlan;
  let y=street;
  for(const {top,bottom,rise,count} of steps){
    y+=rise*count*Math.min(1,Math.max(0,(z-bottom)/(top-bottom)));
  }
  return y;
}

function walkWest(pos,dx,dz){
  const {eye,steps:[exchange,tea],stalls,carts}=westPlan;
  const x=pos.x+dx,z=pos.z+dz;
  let best=Infinity;
  // Every landing overlaps the next tread. Walk across the narrow open
  // drains only where a slab bridges them and leads up to the counters.
  function offer(x0,x1,z0,z1){
    const u=Math.min(x1,Math.max(x0,x)),v=Math.min(z1,Math.max(z0,z));
    const d=(u-x)**2+(v-z)**2;
    if(d>=best)return;
    best=d;
    pos.set(u,westHeight(v)+eye,v);
  }
  // Both sides of the column line have a clear cross aisle. The one at
  // the rail lets a visitor turn right after walking to the platform edge.
  offer(-9.058,17.68,2.94,3.115);
  offer(-9.058,17.68,5.129,5.833);
  offer(-2.826,2.826,2.94,exchange.top);
  offer(8.563,17.68,2.94,5.833);
  for(const s of westPlan.steps){
    const half=s.width*.5-.697;
    offer(-half,half,Math.min(s.top,s.bottom)-1.126,Math.max(s.top,s.bottom)+1.126);
  }
  // The loaded handcarts leave the middle lane and the four crossings
  // clear. Project against the nearest side or end instead of snapping
  // across a cart when approaching it along the kerb.
  const first=exchange.bottom+.731,last=tea.bottom-.697;
  for(const [cx,cz] of carts){
    const edge=cx<0?-5.36:5.36;
    offer(Math.min(0,edge),Math.max(0,edge),first,cz-2.583);
    offer(Math.min(0,edge),Math.max(0,edge),cz+2.583,last);
    if(cx<0)offer(cx+1.434,0,first,last);
    else offer(0,cx-1.434,first,last);
  }
  for(const station of stalls){
    if(station<tea.bottom)offer(-6.944,6.944,station-1.137,station+1.137);
  }
  offer(-.856,.856,tea.top,71.32);
  offer(-6.772,6.772,68.341,71.32);
}

// Most of the costly shading hidden behind a shop comes from another
// facade, a paved floor or the next street. Write only the depth of the
// solid box members first. A slight bias leaves their own surfaces free
// to draw. The cut-out tree crowns and the water must never be blockers.
function westDepth(T,scene,solid){
  const boxes=scene.children.filter(m=>m.isInstancedMesh&&m.name==='box');
  const count=boxes.reduce((sum,m)=>sum+m.count,0);
  // Use exactly the colour pass projection. Different matrix products
  // can otherwise cover a neighbouring pixel along thin window bars.
  const depth=new T.RawShaderMaterial({
    glslVersion:T.GLSL3,vertexShader:solid.vertexShader,
    fragmentShader:'precision highp float; out vec4 c; void main(){c=vec4(0.);}',
    colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1
  });
  const shell=new T.InstancedMesh(new T.BoxGeometry(),depth,count);
  let first=0;
  for(const mesh of boxes){
    shell.instanceMatrix.array.set(mesh.instanceMatrix.array,first);
    first+=16*mesh.count;
  }
  shell.name='marketDepth';
  shell.renderOrder=-1;
  scene.add(shell);
}

const createWest=stagedBuilding(function* (T,scene,look=0){
  const light=westLight(T),optics=createDetailOptics(T,light);
  yield;
  const materials=watersideMaterials(T,scene,optics,null,light);
  yield;
  // Regular streets run across the frustum at ground level. Break long
  // runs of mouldings into bays, but keep small unique shapes together.
  const repeated=new Set(['box','plate','rail','stile','bead','rod','pole','pin','shopRoof','hallRoof',
    'shield','orb','lampShade','postCollar','roll','roundJar','porcelain','sprig']);
  function sector(key,x,z){
    const outer=key==='wardRoof'||Math.abs(x)>25||z< -22||z>81;
    if(outer){
      const size=key==='box'||key==='wardRoof'?64:107;
      return 'far'+Math.floor(x/size)+':'+Math.floor(z/size);
    }
    return repeated.has(key)?Math.floor((x+14)/28)+':'+Math.floor((z+12)/24):0;
  }
  const kit=createArchitectureKit(T,scene,materials,sector);
  const shop=westWorkshop(kit,light);
  buildMarketSquare(kit,shop);
  yield;
  buildWestExchange(kit,shop);
  yield;
  const spans=buildWestRail(kit,shop);
  yield;
  const traders=buildWestStreet(kit,shop);
  yield;
  buildWestGoods(kit,shop,traders);
  yield;
  buildWestHorizon(kit,shop,spans);
  yield;
  yield* kit.finish.stages();
  yield;
  yield* light.bake(scene);
  yield;
  westDepth(T,scene,materials.solid);

  const {water,mirror,textures}=materials;
  const {drain,ditch}=westPlan;
  const z0=17.81,z1=61.23;
  // A deep kerb hides nearly all the opposite facade. Sample the same
  // street probe as the glaze in these two narrow channels, at every pose.
  water.userData.bakedReflection=true;
  const channels=kit.sides.map(side=>new T.Box3(
    new T.Vector3(side*drain-ditch/2,-.01,z0),new T.Vector3(side*drain+ditch/2,.01,z1)));
  const vertices=[],indices=[];
  for(const {min,max} of channels){
    const i=vertices.length/3;
    vertices.push(min.x,-min.z,0,min.x,-max.z,0,max.x,-max.z,0,max.x,-min.z,0);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  water.geometry.dispose();
  water.geometry=new T.BufferGeometry();
  water.geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  water.geometry.setIndex(indices);
  const {roomLight,otherLight}=materials.solid.uniforms;
  Object.assign(water.material.uniforms,{roomLight,otherLight});
  const world=createWaterRenderer(T,scene,water,mirror,textures,optics);
  world.setLook=i=>{light.environment.look.value=i};
  world.setLook(look);
  return world;
});
