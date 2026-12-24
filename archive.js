/* Public concept art and the episode establish the round reading floor,
   two radial flights and an axial index. The dimensions are local estimates. */
const archivePlan={
  radius:14.71,inner:24.84,outer:29.47,balcony:5.612,deskZ:11.74,
  wallZ:-18.982,landing:2.157,steps:[10.482,15.941],
  screen:{width:14.512,height:18.14,y:14.032,columns:24,rows:30},
  depth:-12.5,top:38.74
};

function archiveFloor(x,z){
  const {radius,inner,balcony,steps,landing}=archivePlan;
  const clamp=v=>Math.min(1,Math.max(0,v));
  if(Math.abs(x)>radius)return balcony*clamp((Math.abs(x)-radius)/(inner-radius));
  return landing*clamp((-z-steps[0])/(steps[1]-steps[0]));
}

function walkArchive(pos,dx,dz){
  const {radius,inner,balcony,landing,deskZ,steps,wallZ}=archivePlan;
  const x=pos.x+dx,z=pos.z+dz,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  let score=Infinity;
  function offer(X,Z,Y){
    const d=(X-x)**2+(Z-z)**2;
    if(d>=score)return;
    score=d;pos.set(X,Y+1.672,Z);
  }
  const r=Math.hypot(x,z),s=Math.min(1,(radius-.834)/Math.max(r,.01));
  const X=x*s,Z=z*s;
  const south=deskZ-1.418;
  // The desk and raised sill interrupt the otherwise clear circular floor.
  offer(X,clamp(Z,-steps[0]+.487,south),0);
  if(Math.abs(X)>4.727&&Z>0)offer(X,Z,0);
  if(Math.abs(X)>7.765&&Z<0)offer(X,Z,0);
  for(const side of [-1,1]){
    const stairX=side*clamp(side*x,12.458,inner+1.661);
    offer(stairX,clamp(z,-1.532,1.532),archiveFloor(stairX,0));
    const stairZ=clamp(z,-16.635,-9.634);
    offer(side*clamp(side*x,2.151,5.681),stairZ,archiveFloor(0,stairZ));
  }
  offer(clamp(x,-6.031,6.031),clamp(z,wallZ+1.763,-steps[1]-.479),landing);
  // The gallery opens towards the centre. It stops either side of the
  // tall index, rather than running through its support masonry.
  const angle=clamp(Math.atan2(x,z),-2.543,2.543);
  const R=clamp(r,inner/Math.cos(Math.PI/24)+.634,27.792);
  offer(R*Math.sin(angle),R*Math.cos(angle),balcony);
}

const createArchive=stagedBuilding(function* (T,scene,index=1){
  const profile=archiveLight(T);
  const optics=createDetailOptics(T,profile);
  profile.waterUniforms={moonMap:optics.lighting.moonMap,moonSpace:optics.lighting.moonSpace,
    goldwork:profile.uniforms.goldwork};
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  const large=new Set(['box','rod','pole','pin','bead','drawer','clasp','tablet','backing','shelf','stile','plate','rail']);
  const sector=(shape,x,z)=>large.has(shape)?Math.floor((x+8.5)/17)+':'+Math.floor((z+8.5)/17):0;
  const kit=createArchitectureKit(T,scene,materials,sector);
  Object.assign(kit.mat,{iron:39,brushed:40,drawer:41,inscribed:42,gilded:43,
    vault:44,slate:45,glass:46,trace:47,glyph:48,plate:49,glacier:50,
    prism:51,bloom:52,thread:53,page:54,ink:55,cord:56,reliefMap:57,letter:58,sealInk:59});
  let seed=287375;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const workshop=archiveWorkshop(kit);
  buildArchiveDrum(kit,workshop,random);
  yield;
  buildArchivePlatform(kit,workshop);
  yield;
  buildArchiveIndex(kit,workshop);
  buildArchiveDesk(kit,workshop,random);
  yield;
  yield* kit.finish.stages();
  yield;
  const {water,mirror,textures}=materials;
  const r=archivePlan.radius;
  water.userData.bounds=new T.Box3(new T.Vector3(-r,-.001,-r),new T.Vector3(r,.001,r));
  const world=createWaterRenderer(T,scene,water,mirror,textures,optics);
  const layers=['verse','map','rays'].map(name=>scene.children.filter(m=>m.name.startsWith(name)));
  let current;
  world.setIndex=mode=>{
    if(mode===current)return;
    current=mode;
    layers.forEach((group,i)=>{
      for(const m of group)m.visible=i===mode||i===0&&mode===2;
    });
    profile.environment.indexOpen.value=mode;
    optics.invalidateShadows();
  };
  world.setIndex(index);
  return world;
});
