/* The approach, double stair, freestanding mirror and high hall share one
   axis. The north direction is local to this courtyard, in metres. */
const daliPlan={
  mirrorZ:18.44,mirrorWidth:21.38,mirrorHeight:11.564,
  stepEdges:[[24.114,27.313],[29.444,32.643]],rise:1.096,
  gateZ:60.51,approach:116.2,towerX:9.62,screenX:13.47,
  // Centre X, distance down the approach, scale. A single row of data
  // locates both the stone footings and the pools of light on the paving.
  lamps:[[13.637,22.792,1.164],[11.677,28.438,1.037],[10.961,33.646,1.118],
    [7.578,46.276,1.14],[7.578,52.418,.947],[7.578,67.144,.947],
    [7.578,77.578,.947],[7.578,88.012,.947],[7.578,98.446,.947],[7.578,108.88,.947]]
};

function daliLevel(z){
  const {stepEdges,rise}=daliPlan;
  return stepEdges.reduce((y,[a,b])=>y+rise*Math.max(0,Math.min(1,(b-z)/(b-a))),0);
}

function walkDali(pos,dx,dz){
  const {gateZ,mirrorZ,approach,stepEdges}=daliPlan;
  const z=Math.max(mirrorZ+1.134,Math.min(approach,pos.z+dz));
  const t=Math.max(0,Math.min(1,(z-stepEdges[1][1]-.991)*.131));
  const end=Math.max(0,Math.min(1,(Math.abs(z-gateZ)-4.96)*.137));
  // The gate opening and lamp rows narrow the path. Keep the full width
  // of the two flights so the visitor can inspect the mirror from either end.
  const limit=Math.min(9.6-2.949*t,4.786+4.818*end);
  const x=Math.min(limit,Math.max(-limit,pos.x+dx));
  pos.set(x,1.685+daliLevel(z),z);
}

const createDali=stagedBuilding(function* (T,scene,look=0){
  const profile=daliLight(T);
  const optics=createDetailOptics(T,profile);
  const {moonMap,moonSpace,keyMap,keySpace}=optics.lighting;
  profile.waterUniforms={moonMap,moonSpace,keyMap,keySpace};
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  profile.environment.vapourMap.value=materials.grain;
  const spatial=new Set(['box','plate','rail','stile','rod','pin','bead','pole','needle',
    'hipFront','hipWing','clump','grove','pineTrunk']);
  const sector=(name,x,z)=>{
    if(!spatial.has(name))return 0;
    return Math.floor((x+28)/56)+':'+Math.floor((z+7)/43);
  };
  const kit=createArchitectureKit(T,scene,materials,sector);
  Object.assign(kit.mat,{ashlar:39,copper:40,slab:41,stucco:42,lapis:43,railPanel:44,
    burnished:45,wick:46,gilding:47,azure:48,needle:49,leaves:50,grass:51,
    pinLight:52,silkFlag:53,skyPane:54});
  let seed=171842;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const roof=createHipRoofs(kit);
  const workshop=daliWorkshop(kit,roof);
  buildDaliHall(kit,workshop);
  yield;
  buildDaliGate(kit,workshop);
  yield;
  buildDaliMirror(kit,workshop);
  buildDaliRoad(kit,workshop);
  yield;
  buildDaliForest(kit,roof,random);
  yield;
  yield* kit.finish.stages();
  yield;
  const {water,mirror,textures}=materials;
  // Only this strip of paving samples the live reflection. In particular,
  // the east and west lanes can see the roof without seeing the wet road.
  water.userData.bounds=new T.Box3(new T.Vector3(-17.312,0,32.638),
    new T.Vector3(17.312,0,Math.min(144.36,scene.userData.survey?.front??Infinity)));
  const lens=daliMirrorLens(T,scene,materials,profile,optics);
  const world=createWaterRenderer(T,scene,water,mirror,textures,lens);
  world.setLook=i=>{profile.environment.look.value=i};
  world.setLook(look);
  return world;
});
