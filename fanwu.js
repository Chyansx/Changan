// Section membership is also the contact-baking unit. A drawer and its
// trim share one set of rays without tracing the entire roof in millimetres.
function fanwuModel(T,scene,materials){
  let part='store';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,fanwuFinish);
  fanwuStore(work);
  part='wheels';fanwuRings(work);
  part='roof';fanwuRoof(work);
  part='ends';fanwuEnds(work);
  part='west';fanwuGallery(work,-1);
  part='east';fanwuGallery(work,1);
  part='cradle';fanwuCrane(work);
  part='hoist';fanwuHoist(work);
  part='racks';fanwuRacks(work);
  part='lights';fanwuVotive(work);
  part='porch';fanwuPorch(work);fanwuReturn(work);
  part='cases';fanwuCases(work);
  part='aisles';fanwuCarousels(work);
  part='records';fanwuArchives(work);
  part='screens';fanwuScreens(work);
  const desk=fanwuDeskKit(work);
  part='register';fanwuCounter(desk);fanwuPulls(desk);
  part='heads';fanwuHeads(desk);
  part='paper';fanwuLedger(desk);
  part='screen';fanwuScreen(desk);
  part='floor';
  work.box(0,-.062,0,30.42,.124,42.71,0x674e46,work.mat.pavement);
  work.finish();
}

function createFanwu(T,scene){
  const profile=fanwuLight(T);
  profile.ornament=fanwuInlay;
  profile.extraFinishes=courtFields;
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  fanwuModel(T,scene,materials);
  const panes=new Set(['glow','fwGauze','fwEndWindow','fwSlit','fwDome','fwHighPaper']);
  profile.shadowRoots=new Set(scene.children.filter(o=>o.isInstancedMesh&&!panes.has(o.name)));
  attachRoomContact(T,scene,materials,fanwuContact);
  const footings=fanwuFootings(T,scene);
  const lamps=roomLanternField(T,scene,{
    emitters:[fanwuFinish.flame,fanwuFinish.lamp],
    cells:[160,36,220],origin:[-16,-.4,-22],step:.2,
    range:(y,size,name)=>name==='fwWaxFlame'?1.46:name==='bead'?1.257:2.371
  });
  profile.environment.vapour.value=materials.grain;
  profile.environment.footings.value=footings;
  profile.environment.lanterns.value=lamps;
  const {water,mirror,textures}=materials;
  textures.push(footings,lamps);
  water.visible=false;
  water.userData.bakedReflection=true;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
}
