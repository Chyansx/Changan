// The assembly hall has two independent axes of symmetry. The long runs
// of desks face each other across the rostrum. Shorter rows at the entrance
// face the back bench, with a flight between them and a stair in each wing.
const councilPlan={
  eye:1.54,entry:1.63,head:1.024,wall:10.829,back:-14.62,front:18.75,
  bench:-8.155,first:-6.395,last:6.948,landing:11.687,
  side:1.232,inner:1.926,outer:8.266,cross:3.191,gap:1.489,
  descent:7.492,stair:1.412,sideFoot:10.216,
  rearRise:.296,returnRun:.528,pulpit:-.637,
  gables:[-8.155,-5.94,-.452,5.036,10.524,16.012,18.75],
  hanging:[[-6.313,3.768,7.38,.317,9.966,.94],[-4.823,3.562,5.49,-.047,9.711,.798],
    [5.349,3.743,-.472,1.552,9.977,.768],[6.17,3.825,1.875,-1.536,9.778,.84]]
};

function councilHeight(x,z){
  const {entry,inner,outer,cross,gap,landing,side,sideFoot,descent,first,returnRun,rearRise}=councilPlan;
  const t=(q,a,b)=>Math.max(0,Math.min((q-a)/(b-a),1));
  if(z>=landing)return entry;
  const u=Math.abs(x);
  if(u>=outer)return side+(entry-side)*t(z,sideFoot,landing);
  if(Math.abs(z-cross)<gap*.5)return side*t(u,inner,outer);
  if(z<first)return rearRise*t(first-z,0,returnRun)+(side-rearRise)*t(u,inner,outer);
  if(x>-.85&&x<.31&&z>-.128&&z<1.658)return .94*t(1.658-z,0,1.175);
  return entry*t(z,descent,landing);
}

function councilClear(x,z){
  const {inner,outer,wall,stair,landing,first,cross,gap,front,bench,returnRun}=councilPlan;
  const u=Math.abs(x);
  if(z>front-1.412||u>wall-1.265)return false;
  if(z>=landing+.423)return true;
  if(u>outer+.369&&z>bench+.588)return true;
  if(z<first-returnRun&&z>bench+.686)return true;
  if(Math.abs(z-cross)<gap*.5-.306)return true;
  if(z>councilPlan.last-.364)return u<stair-.311;
  if(z<bench+.686||u>inner-.288)return false;
  if(Math.abs(x-councilPlan.pulpit)<.143&&z>.42&&z<1.868)return true;
  if(z>.42&&z<.501&&x>-.779&&x<.205)return true;
  if(u<.205&&z>-.012&&z<.476)return true;
  if(z> -1.042&&z<.92&&u<1.422)return false;
  if(z>.85&&z<1.79&&x> -1.223&&x<.799)return false;
  // The short rail and two approach lamps stand inside the first tier.
  if(Math.hypot(u-1.416,z-2.261)<.446)return false;
  if(z>3.67&&z<6.584&&u>1.194)return false;
  return true;
}

function walkCouncil(pos,dx,dz){
  const steps=Math.ceil(Math.hypot(dx,dz)/.052);
  for(let i=0;i<steps;i++){
    const x=pos.x+dx/steps,z=pos.z+dz/steps;
    if(councilClear(x,pos.z))pos.x=x;
    if(councilClear(pos.x,z))pos.z=z;
  }
  pos.y=councilPlan.eye+councilHeight(pos.x,pos.z);
}

const councilModel=stagedBuilding(function* (T,scene,materials){
  let part='floor';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,{gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,stoneHall:45,
    lamp:46,felt:47,ink:48,boards:49,glyph:50,scroll:51,curtain:52,paint:53,
    vellum:54,shutter:55,lining:56});
  const furniture=councilJoinery(work);
  councilFloor(work,furniture);
  part='seating';councilSeating(work);
  yield;
  part='back';councilBench(work,furniture);
  part='chair';councilScreen(work);
  yield;
  part='rostrum';councilLectern(work);
  part='recess';councilWall(work,furniture);
  yield;
  for(const side of work.sides){
    part=side<0?'window':'balcony';
    councilGallery(work,furniture,side);
  }
  part='canopy';councilCanopy(work,furniture);
  yield;
  part='scrolls';councilTablets(work,furniture);
  yield;
  yield* work.finish.stages();
});

const createCouncil=stagedBuilding(function* (T,scene){
  const profile=councilLight(T);
  profile.ornament=councilInlay;
  profile.extraFinishes=courtFields;
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  profile.environment.vapour.value=materials.grain;
  yield* councilModel.stages(T,scene,materials);
  yield;
  attachRoomContact(T,scene,materials,councilContact);
  yield;
  // Paper diffuses the window light. The muntins remain opaque in both
  // shadow maps. Gauze draws over the paper, with the same shader program.
  const {glslVersion,uniforms,vertexShader,fragmentShader}=materials.sheet;
  const filter=new T.RawShaderMaterial({glslVersion,uniforms,vertexShader,fragmentShader,
    side:T.DoubleSide,transparent:true,forceSinglePass:true});
  for(const mesh of scene.children){
    if(mesh.name==='galleryPaper'||mesh.name==='gallerySilk'){
      mesh.material=filter;
      mesh.renderOrder=mesh.name==='gallerySilk'?2:1;
    }
  }
  const lanterns=yield* councilLanterns(T,scene);
  profile.environment.lanterns.value=lanterns;
  materials.textures.push(lanterns);
  // Every floor surface is in the static timber assembly. There is no
  // polished pool to draw or to allocate a second view for in this hall.
  const {water,mirror,textures}=materials;
  water.userData.bakedReflection=true;
  water.visible=false;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
});
