// Batch neighbouring members together. Keep the instruments separate:
// their contact detail is measured in millimetres, the square in metres.
const yanwuModel=stagedBuilding(function* (T,scene,materials){
  let part='yard';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,yanwuFinish);
  yanwuYard(work);
  part='platform';yanwuDeck(work);yanwuPoles(work);yanwuSignal(work);
  yield;
  part='lodge';yanwuLodge(work);yanwuShades(work);yanwuGongs(work);yanwuSpandrel(work);
  yield;
  part='reeds';yanwuReeds(work);
  part='chimes';yanwuChimes(work);
  yield;
  part='west';yanwuTowers(work);yanwuTiers(work);
  yield;
  part='stair';yanwuWalkway(work);
  part='drums';yanwuDrums(work);
  yield;
  part='arm';yanwuArm(work);
  part='booth';yanwuBooth(work);
  yield;
  part='north';yanwuTerrace(work);yanwuNorth(work);yanwuBelfry(work);
  yield;
  part='silk';yanwuPennons(work);
  part='east';yanwuEast(work);yanwuGate(work);yanwuWatch(work);
  yield;
  part='standards';yanwuStandards(work);
  part='return';yanwuReturn(work);
  part='gallery';yanwuGallery(work);
  yield;
  part='street';yanwuStreet(work);
  part='skyline';yanwuSkyline(work);
  yield;
  part='lanterns';yanwuLanterns(work);
  yield;
  yield* work.finish.stages();
});

const createYanwu=stagedBuilding(function* (T,scene){
  const profile=yanwuLight(T);
  profile.ornament=yanwuInlay;
  profile.extraFinishes=courtFields;
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  yield* yanwuModel.stages(T,scene,materials);
  yield;
  const distant=new Set(['skyline','lanterns']);
  profile.shadowRoots=new Set(scene.children.filter(o=>o.isInstancedMesh&&!distant.has(o.userData.section)));
  attachRoomContact(T,scene,materials,yanwuContact);
  yield;
  const {water,mirror,textures}=materials;
  water.userData.bakedReflection=true;
  water.visible=false;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
});
