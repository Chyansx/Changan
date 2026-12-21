// Large objects have their own contact bake. Small details share the
// coordinate frame and shadow maps of the timberwork that supports them.
function guishiModel(T,scene,materials){
  let part;
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,guishiFinish);
  guishiProfiles(work);
  part='deck';guishiDeck(work);
  part='fish';guishiFish(work);
  part='canopy';guishiCanopy(work);
  part='lamp';guishiWheel(work);guishiLetters(work);
  part='oven';guishiOven(work);
  part='inn';guishiInn(work);
  part='corner';guishiCorner(work);
  part='goods';guishiGoods(work);
  part='gallery';guishiGallery(work);
  part='town';guishiTown(work);
  part='rig';guishiOverhead(work);
  part='tram';guishiTram(work);
  part='gear';guishiGear(work);
  part='ship';guishiShip(work);
  part='trestle';guishiStairs(work);
  part='relics';guishiRelics(work);
  part='weaver';guishiWeaver(work);
  part='spices';guishiSpices(work);
  part='parasol';guishiParasol(work);
  part='teahouse';guishiTeahouse(work);
  part='davit';guishiDavit(work);
  part='quay';guishiQuay(work);
  part='wells';guishiWells(work);
  part='vault';guishiVault(work);
  part='north';guishiNorth(work);
  part='aerie';guishiAerie(work);
  part='carving';guishiCarving(work);
  part='haul';guishiHaul(work);
  part='festoons';guishiFestoons(work);
  part='belfry';guishiBelfry(work);
  part='lofts';guishiLofts(work);
  part='wicks';guishiWicks(work);
  work.finish();
}

function createGuishi(T,scene){
  const profile=guishiLight(T);
  profile.extraFinishes=[courtFields,marketFields,guishiFields];
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  materials.solid.uniforms.buildingMaps.value.anisotropy=4;
  guishiModel(T,scene,materials);
  attachRoomContact(T,scene,materials,guishiContact);
  const {glass,window,pulse}=guishiFinish;
  const lamps=roomLanternField(T,scene,{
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
  view.walk=createGuishiWalk(guishiPaths);
  return view;
}
