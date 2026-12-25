// The hall and terrace share a local frame. The northern approach and
// inferred world placement are defined in city-sites.
const taijiModel=stagedBuilding(function* (T,scene,materials){
  let part;
  const work=createArchitectureKit(T,scene,materials,()=>part,taijiFamily);
  Object.assign(work.mat,taijiFinish,{inkwood:taijiFinish.ebony});
  part='floor';taijiFloor(work);
  yield;
  taijiRunner(work);
  yield;
  part='veils';taijiSilks(work);
  yield;
  part='lamps';taijiLanterns(work);
  part='beams';taijiBeams(work);
  yield;
  part='seat';yield* taijiSeat(work);
  yield;
  part='screen';yield* taijiSeat(work,true);
  yield;
  part='wings';taijiWings(work);
  yield;
  part='apse';taijiApse(work);
  yield;
  part='soffit';taijiSoffit(work);
  yield;
  part='aisles';taijiAisles(work);
  yield;
  part='eaves';yield* taijiEaves(work);
  yield;
  part='crown';taijiCrown(work);
  yield;
  part='porch';taijiPorch(work);
  yield;
  part='descent';taijiDescent(work);
  yield;
  part='forecourt';taijiForecourt(work);
  yield;
  part='bridge';taijiBridge(work);
  yield;
  part='standards';
  const flag=taijiStandards(work);
  for(const s of work.sides){
    for(const [i,[x,z]]of taijiCourt.flags.entries()){
      flag(s*x,taijiCourt.level,z,Math.PI+s*(.217+.261*(2-i)),[8.477,9.047,9.274][i],i);
    }
    for(const [i,x]of [19.49,33.73].entries()){
      flag(s*x,i?-taijiPlan.edge.count*taijiPlan.edge.rise:0,68.32,-s*.228,i?8.392:8.897,i+3);
    }
  }
  part='horizon';taijiHorizon(work);
  yield;
  yield* work.finish.stages();
});

const createTaiji=stagedBuilding(function* (T,scene){
  const profile=taijiLight(T);
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  const {solid,water,mirror,textures}=materials;
  const {sheet}=materials.variants[taijiFamily(taijiFinish.gauze)];
  solid.uniforms.buildingMaps.value.anisotropy=4;
  yield* taijiModel.stages(T,scene,materials);
  yield;
  attachRoomContact(T,scene,materials,taijiContact);
  yield;
  // The drops are separate, non-intersecting surfaces. They blend in
  // depth order, then stop the lens' air integration at the near fold.
  // Without this depth the illuminated floor shines through twice.
  const silk=new T.RawShaderMaterial({
    vertexShader:sheet.vertexShader,fragmentShader:sheet.fragmentShader,
    uniforms:sheet.uniforms,glslVersion:sheet.glslVersion,side:T.DoubleSide,
    transparent:true,depthWrite:true,defaultAttributeValues:sheet.defaultAttributeValues
  });
  silk.forceSinglePass=true;
  profile.shadowRoots=new Set();
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh)continue;
    if(mesh.name.startsWith('tjVeil')&&mesh.geometry.attributes.kind.getX(0)===taijiFinish.gauze){
      mesh.material=silk;
    }else if(mesh.name!=='tjApseSkylight'&&!['crown','horizon'].includes(mesh.userData.section)){
      profile.shadowRoots.add(mesh);
    }
  }
  const lamps=yield* roomLanternField.stages(T,scene,{
    cells:[140,35,295],origin:[-16.8,-1.2,-7.2],step:.24,
    range:(y,size,name)=>name==='tjLampGlass'?3.918:0
  });
  const feet=taijiFootings(T);
  profile.environment.lanterns.value=lamps;
  profile.environment.footings.value=feet;
  profile.environment.vapour.value=materials.grain;
  textures.push(lamps,feet);
  const view=taijiWater(T,scene,water,mirror,textures,optics,profile);
  taijiSightlines(T,scene);
  return view;
});
