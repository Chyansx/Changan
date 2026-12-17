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
  part='street';yanwuStreet(work);
  part='skyline';yanwuSkyline(work);yanwuAlleys(work);
  part='lanterns';yanwuLanterns(work);
  work.finish();
}
