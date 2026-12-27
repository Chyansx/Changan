// Large objects have their own contact bake. Small details share the
// coordinate frame and shadow maps of the timberwork that supports them.
const guishiModel=stagedBuilding(function* (T,scene,materials){
  let part;
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,guishiFinish);
  guishiProfiles(work);
  part='deck';guishiDeck(work);
  part='fish';guishiFish(work);
  yield;
  part='canopy';guishiCanopy(work);
  yield;
  part='lamp';yield* guishiWheel(work);
  yield;
  guishiLetters(work);
  yield;
  part='oven';yield* guishiOven(work);
  yield;
  part='inn';guishiInn(work);
  yield;
  part='corner';guishiCorner(work);
  yield;
  part='goods';guishiGoods(work);
  yield;
  part='gallery';guishiGallery(work);
  yield;
  part='town';guishiTown(work);
  yield;
  part='rig';guishiOverhead(work);
  yield;
  part='tram';guishiTram(work);
  yield;
  part='gear';guishiGear(work);
  yield;
  part='ship';guishiShip(work);
  yield;
  part='trestle';guishiStairs(work);
  part='relics';guishiRelics(work);
  yield;
  part='weaver';guishiWeaver(work);
  yield;
  part='spices';guishiSpices(work);
  yield;
  part='parasol';guishiParasol(work);
  yield;
  part='teahouse';guishiTeahouse(work);
  yield;
  part='davit';guishiDavit(work);
  part='quay';guishiQuay(work);
  yield;
  part='wells';guishiWells(work);
  part='vault';guishiVault(work);
  yield;
  part='north';guishiNorth(work);
  part='aerie';guishiAerie(work);
  yield;
  part='carving';guishiCarving(work);
  yield;
  part='haul';yield* guishiHaul(work);
  yield;
  part='festoons';guishiFestoons(work);
  part='belfry';guishiBelfry(work);
  yield;
  part='lofts';guishiLofts(work);
  part='wicks';guishiWicks(work);
  yield;
  yield* work.finish.stages();
});

const createGuishi=stagedBuilding(function* (T,scene){
  const profile=guishiLight(T);
  profile.extraFinishes=[courtFields,marketFields,guishiFields];
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  materials.solid.uniforms.buildingMaps.value.anisotropy=4;
  yield* guishiModel.stages(T,scene,materials);
  yield;
  attachRoomContact(T,scene,materials,guishiContact);
  yield;
  const {glass,window,pulse}=guishiFinish;
  const lamps=yield* roomLanternField.stages(T,scene,{
    emitters:[glass,window,pulse],...guishiLamps,centreMeshes:true,
    range:(y,size,name)=>name==='gsLantern'?Math.min(4.68,1.92+5.34*size.x):name==='box'?2.84:
      name.startsWith('gsScript')||name==='gsWindBloom'||name==='gsRelicLight'?0:
      name.startsWith('gsFurnace')?1.749:3.17
  });
  const {water,mirror,textures}=materials;
  profile.environment.lanterns.value=lamps;
  profile.environment.vapour.value=materials.grain;
  textures.push(lamps,profile.uniforms.deckShade.value);
  water.visible=false;
  water.userData.bakedReflection=true;
  const view=createWaterRenderer(T,scene,water,mirror,textures,optics);
  guishiSightlines(T,scene);
  return view;
});
