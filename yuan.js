// Local metres. The principal lens uses the 2068 x 1060 interior study.
// Everything behind that view is a continuation of the eight bays.
const yuanPlan={
  apothem:12.4,pier:12.43,angle:50.3*Math.PI/180,drum:4.23,eye:1.62,
  centre:{x:0,z:0,y:2.049,scale:1,main:true},
  bill:[0,5.65,0],cables:88
};

const yuanCables=Array.from({length:yuanPlan.cables},(_,i)=>{
  const a=(i+.17)*2*Math.PI/yuanPlan.cables;
  const lowered=i>=21&&i<=35||i>=53&&i<=73;
  return {i,a,x:yuanPlan.drum*Math.sin(a),z:yuanPlan.drum*Math.cos(a),lowered};
});

// Three interrupted rings leave crossing aisles on the floor. The small
// receivers are seated at different heights, with some buds still closed.
const yuanStations=[
  [3.263,12,1.445,.292],[3.292,54,.973,.265],[3.281,92,1.126,.222],
  [3.262,139,1.344,.237],[3.289,177,1.169,.263],[3.265,222,1.237,.286],
  [3.254,264,1.164,.239],[3.247,307,.915,.237,false],
  [5.789,.68,1.351,.196],[5.044,24.36,.951,.303],[5.084,52,1.118,.284],
  [4.984,91,.911,.243],[5.079,130,1.24,.281],[4.974,161,1.115,.281],
  [4.906,190,1.194,.23,false],[4.998,224,1.597,.271],[5.182,262,.966,.249],
  [4.964,282,.706,.185],[5.115,317,.739,.251],[4.288,341.75,1.087,.344,false],
  [7.933,323,1.83,.383,false],[7.481,-17.25,.861,.339],[7.48,39,1.176,.286],[7.48,101,1.012,.294,false],
  [7.48,163,1.022,.303],[7.48,219,.994,.299],[7.48,283,.857,.301]
].map(([r,degrees,y,scale,bud=true])=>{
  const a=degrees*Math.PI/180;
  return {x:r*Math.sin(a),z:r*Math.cos(a),y,scale,angle:a*.616,bud};
});
const yuanObstacles=[
  {x:0,z:0,r:2.991},
  ...yuanStations.map(({x,z,scale})=>({x,z,r:scale*2.674+.276})),
  ...yuanCables.filter(p=>p.lowered).map(({x,z})=>({x,z,r:.252}))
];

function walkYuan(pos,dx,dz){
  // Sweep to the first rim before sliding. Resolving overlapping stations
  // one at a time could otherwise push the eye back through the first rim.
  const steps=Math.ceil(Math.hypot(dx,dz)/.105);
  for(let i=0;i<steps;i++){
    let vx=dx/steps,vz=dz/steps;
    for(let contact=0;contact<3;contact++){
      const length2=vx*vx+vz*vz;
      if(length2<1e-12)break;
      let t=1,hit;
      for(const station of yuanObstacles){
        const x=pos.x-station.x,z=pos.z-station.z;
        const b=x*vx+z*vz;
        if(b>=-1e-10)continue;
        const d=b*b-length2*(x*x+z*z-station.r*station.r);
        if(d<=0)continue;
        const entry=Math.max(0,(-b-Math.sqrt(d))/length2);
        if(entry<t){t=entry;hit=station}
      }
      pos.x+=vx*t;pos.z+=vz*t;
      if(!hit)break;
      const nx=(pos.x-hit.x)/hit.r,nz=(pos.z-hit.z)/hit.r;
      const along=(vz*nx-vx*nz)*(1-t);
      vx=-nz*along;vz=nx*along;
    }
    const distance=Math.hypot(pos.x,pos.z);
    if(distance>10.761){pos.x*=10.761/distance;pos.z*=10.761/distance}
  }
  pos.y=yuanPlan.eye;
}

function yuanFlight(work){
  const bird=yuanKites(work);
  const {put,halo,mat,line,T}=work;
  bird(...yuanPlan.bill);
  // One fine upright sprouts five feelers, each starting on the trunk.
  line(t=>[-.091+.027*t,4.973+.312*t,.006*t],1,.0058,0xffdc91,mat.trace);
  for(const [i,[x,y,z]] of [[-.156,5.413,.036],[-.088,5.524,-.028],[.028,5.55,.007],
    [.097,5.48,-.048],[.012,5.389,.094]].entries()){
    const f=.314+i*.17;
    const stem=new T.CatmullRomCurve3([[-.091+.027*f,4.973+.312*f,.006*f],
      [-.073,5.091+i*.051,.004],[x,5.163+i*.05,z],[x,y,z]].map(p=>new T.Vector3(...p)));
    line(t=>stem.getPoint(t).toArray(),16,.0038,0xffda83,mat.trace);
    put('bead',x,y,z,.026,.043,.026,0xffecac,mat.trace);
    halo(x,y,z,.216,0xffda71);
  }
  put('bead',0,5.643,0,.025,.029,.026,0xbdffff,mat.trace);
  halo(0,5.643,0,.136,0x9edbfe);
  // Near silhouettes frame the well, while the outer flights sit beyond
  // the coloured shafts. All birds are fixed, full three-dimensional forms.
  bird(-2.368,2.953,7.254,.719,.5,.59,2.024);
  bird(3.217,3.683,5.865,.979,-.188,1.382,.878);
  for(const pose of [
    [-9.571,5.613,1.262,.409,-.521,-.227,.062],[-9.557,4.394,1.77,.332,-.68,.27,.148],
    [-9.816,3.322,1.33,.247,.533,-.512,.096],[-7.25,3.336,-.553,.278,.37,.542,-.231],
    [-8.505,2.945,-3.023,.4,.104,.358,.183],[5.324,6.171,-1.641,.415,-2.504,.876,.049],
    [4.911,2.671,-3.06,.274,-1.679,.139,.186],[5.898,3.116,-2.87,.258,-1.401,.057,.079],
    [8.029,5.367,2.387,.386,-2.097,-.399,.161],[5.891,6.126,4.743,.49,-1.452,.456,.189],
    [6.924,3.612,6.989,.541,-.367,.195,.637],[-6.904,5.278,-7.105,.482,.864,.398,.153],
    [-7.493,4.764,-7.531,.366,.384,-.477,.13],[-7.975,4.284,-7.892,.311,.296,-.182,.03],
    [.391,6.623,7.331,.442,1.812,.235,.076],[-3.534,4.966,7.824,.429,1.683,.17,.042]
  ])bird(...pose,false);
  // Out beyond the eaves the small silhouettes cross several panes,
  // following an upward arc toward the daylight opening in the lantern.
  for(let i=0;i<15;i++){
    const r=16.81+i*.496,a=-1.827-.018*i+.187*Math.sin(i*3.25);
    bird(r*Math.sin(a),3.057+.128*i+.204*Math.sin(i*2.64),r*Math.cos(a),.153+.064*Math.sin(i),
      .34+.144*i,.372*Math.sin(i*2.62),-.333+.22*Math.sin(i*1.76),false);
  }
  for(let i=0;i<8;i++){
    const a=i*1.362;
    bird(3.368*Math.sin(a),13.237+.921*i,3.368*Math.cos(a),.433-.023*i,
      a+.911,.271*Math.sin(a)-.187,-.394,false);
  }
}

const createYuan=stagedBuilding(function* (T,scene){
  const profile=yuanLight(T);
  profile.ornament=cityInlays;
  // Terminate the slate at the eight sills. The same octagon bounds the
  // reflected camera, keeping the sky and the lower gallery out of the floor.
  profile.groundGeometry=new T.CircleGeometry(yuanPlan.apothem/Math.cos(Math.PI/8),
    8,yuanPlan.angle+5*Math.PI/8);
  const optics=createDetailOptics(T,profile);
  profile.waterUniforms={moonMap:optics.lighting.moonMap,moonSpace:optics.lighting.moonSpace};
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  profile.environment.vapour.value=materials.grain;
  const groups=new Set(['box','plate','stile','rail','bead','skein','wheelRim','wheelPetal','pin']);
  const sector=(shape,x,z)=>groups.has(shape)||shape.endsWith('Small')?
    Math.floor((x+4)/8)+':'+Math.floor((z+4)/8):0;
  const kit=createArchitectureKit(T,scene,materials,sector);
  Object.assign(kit.mat,{gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,stoneHall:45,
    chased:46,celadon:47,vein:48,cord:49,trace:50,jadePanel:51,linenBack:52,smallCast:53,slide:54});
  yuanHall(kit);
  yield;
  yuanCrown(kit);
  yuanRigging(kit);
  yield;
  const receiver=yuanLotus(kit);
  for(const station of [yuanPlan.centre,...yuanStations]){
    receiver(station);
    materials.registerLamp(station.x,station.z,station.scale*1.406,0);
  }
  yuanFlight(kit);
  yield;
  // Reuse one byte per vertex across every rotated instance. Neither the
  // chased channel UVs nor the material of an adjacent part are affected.
  for(const [name,encoded] of Object.entries(yuanContact)){
    const mesh=kit.geo[name],bytes=materialBytes(encoded);
    if(mesh?.attributes.position.count!==bytes.length)throw Error('Rebuild with tools/bake-yuan.cjs');
    mesh.setAttribute('openness',new T.Uint8BufferAttribute(bytes,1,true));
  }
  yield* kit.finish.stages();
  yield;
  // Establish depth at the receivers before shading the long sightlines
  // through the windows. This ordering holds for the reflected view too.
  for(const mesh of scene.children){
    if(mesh.name.endsWith('Cast')||mesh.name.endsWith('Small'))mesh.renderOrder=-1;
  }
  const {water,mirror,textures}=materials;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
});
