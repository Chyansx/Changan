// Batch neighbouring members together. Keep the instruments separate:
// their contact detail is measured in millimetres, the square in metres.
function yanwuModel(T,scene,materials){
  let part='yard';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,yanwuFinish);
  yanwuYard(work);
  part='platform';yanwuDeck(work);yanwuPoles(work);yanwuSignal(work);
  part='lodge';yanwuLodge(work);yanwuShades(work);yanwuGongs(work);yanwuSpandrel(work);
  part='reeds';yanwuReeds(work);
  part='chimes';yanwuChimes(work);
  part='west';yanwuTowers(work);yanwuTiers(work);
  part='stair';yanwuWalkway(work);
  part='drums';yanwuDrums(work);
  part='arm';yanwuArm(work);
  part='booth';yanwuBooth(work);
  part='north';yanwuTerrace(work);yanwuNorth(work);yanwuBelfry(work);
  part='silk';yanwuPennons(work);
  part='east';yanwuEast(work);yanwuGate(work);yanwuWatch(work);
  part='standards';yanwuStandards(work);
  part='return';yanwuReturn(work);
  part='gallery';yanwuGallery(work);
  part='street';yanwuStreet(work);
  part='skyline';yanwuSkyline(work);
  part='lanterns';yanwuLanterns(work);
  work.finish();
}

function createYanwu(T,scene){
  const profile=yanwuLight(T);
  profile.ornament=yanwuInlay;
  profile.extraFinishes=courtFields;
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yanwuModel(T,scene,materials);
  const distant=new Set(['skyline','lanterns']);
  profile.shadowRoots=new Set(scene.children.filter(o=>o.isInstancedMesh&&!distant.has(o.userData.section)));
  attachRoomContact(T,scene,materials,yanwuContact);
  const {water,mirror,textures}=materials;
  water.userData.bakedReflection=true;
  water.visible=false;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
}
