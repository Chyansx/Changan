// Local metres. Behind the gate the shaft is independently centred, and
// the outer gallery and the freestanding front columns form two more planes.
const omenPlan={
  eye:1.42,deck:.98,front:6.23,back:-10.14,edge:8.63,wall:19.43,bays:16,
  turn:4.8*Math.PI/180,
  balcony:16.074,pier:16.305,
  gate:{axis:.092,z:2.604,inner:1.42,outer:2.825},
  screen:{z:-2.2,foot:3.32,first:1.478,count:17},
  stair:{inside:2.763,outside:4.16,run:2.198,steps:7},
  portal:[[-7.29,7.68,.59],[5.636,7.796,.408]],
  candles:[[-7.186,8.541,.304],[5.561,8.484,-.41]],
  // Centre, roof scale, supporting level. The nearest small dial stands
  // under the front gallery, one full flight below the other three.
  notices:[[-7.13,4.167,1,.98],[5.107,-3.39,1,.98],[6.56,.947,2.372,.98],[-7.481,10.24,1,0]]
};

// The upper gallery is rotated relative to the landing. Derive its
// street-level supports from the same bays as the architecture.
const omenPiers=Array.from({length:omenPlan.bays},(_,i)=>{
  const {bays,turn,balcony,pier}=omenPlan;
  const a=turn+i*2*Math.PI/bays,u=balcony*Math.tan(Math.PI/bays)-.041;
  return [u*Math.cos(a)-pier*Math.sin(a),-pier*Math.cos(a)-u*Math.sin(a)];
}).filter(([x,z])=>z>omenPlan.front&&Math.abs(x)<omenPlan.edge+.72);

function omenHeight(x,z){
  const {deck,front,stair}=omenPlan;
  if(z<=front)return deck;
  if(Math.abs(x)<stair.inside||Math.abs(x)>stair.outside)return 0;
  return deck*Math.max(0,(front+stair.run-z)/stair.run);
}

function omenClear(x,z){
  const {front,back,edge,stair,gate,notices,screen}=omenPlan;
  const X=Math.abs(x);
  if(X>edge-.41||z<back+.45)return false;
  for(const [a,b,k] of notices)if(Math.abs(a-x)<.265+.531*k&&Math.abs(b-z)<.265+.514*k)return false;
  if(z>front-.364){
    const stairs=X>stair.inside+.29&&X<stair.outside-.29;
    if(!stairs&&z<front+.423)return false;
    if(!stairs&&z<front+stair.run+.296&&X>stair.inside-.307&&X<stair.outside+.314)return false;
    // Include the near wheel pins, the swinging tip and both feet.
    if(x> -6.06&&x< -3.583&&z>7.432&&z<10.652)return false;
    if(x< -6.331&&z<9.04||x>4.837&&z<9.028)return false;
    if(Math.hypot(x,z)>18.23)return false;
    for(const [u,v] of omenPiers)if(Math.hypot(x-u,z-v)<.741)return false;
    return true;
  }
  const r=Math.hypot(x,z-screen.z);
  // Keep a clear ring between the relay and its backing. The two banks
  // of stepped stone keys project a little beyond the screen on the sides.
  if(r<2.081||z<screen.z+.981&&Math.abs(r-screen.foot)<.696)return false;
  const offset=Math.abs(x-gate.axis);
  if(offset>gate.inner-.468&&offset<gate.outer+.466&&Math.abs(z-gate.z)<.493)return false;
  if(z<.856&&z> -1.448&&X>2.257&&X<5.116)return false;
  return true;
}

// Both landings are part of the same walk. Small swept steps prevent
// crossing a cheek wall while moving diagonally with Shift held down.
function walkOmen(pos,dx,dz){
  const n=Math.ceil(Math.hypot(dx,dz)/.063);
  for(let i=0;i<n;i++){
    const x=pos.x+dx/n,z=pos.z+dz/n;
    if(omenClear(x,pos.z))pos.x=x;
    if(omenClear(pos.x,z))pos.z=z;
  }
  pos.y=omenPlan.eye+omenHeight(pos.x,pos.z);
}

const omenModel=stagedBuilding(function* (T,scene,materials){
  let part='stage';
  // Separate the nearest mechanical assemblies from the gallery. The
  // same partitions determine culling and the scale of the contact bake.
  const section=(shape,x,z)=>{
    if(part==='hall'&&x*x+z*z>100)return part+Math.floor(2*Math.atan2(x,z)/Math.PI);
    if(part==='foyer'||part==='dials')return part+(x<0?'W':'E');
    return part;
  };
  const work=createArchitectureKit(T,scene,materials,section);
  Object.assign(work.mat,{gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,stoneHall:45,
    terrace:46,cloud:47,rib:48,blind:49,veil:50,leather:51,cast:52,calibre:53,chased:54,alabaster:55});
  const foundry=omenBronze(work),banner=omenBanners(work);
  const rail=omenStage(work);
  part='gate';omenGate(work,foundry);
  yield;
  part='clerk';omenClerk(work);
  yield;
  part='relay';omenRelay(work);
  yield;
  part='crown';omenCrown(work);
  yield;
  part='dials';omenDials(work);
  yield;
  part='foyer';omenFoyer(work,foundry,banner,rail);
  yield;
  part='hall';omenHall(work,rail,banner);
  yield;
  yield* work.finish.stages();
});

const createOmen=stagedBuilding(function* (T,scene){
  const profile=omenLight(T);
  profile.ornament=omenSilkMap;
  profile.extraFinishes=courtFields;
  const {wall,bays,turn}=omenPlan;
  profile.groundGeometry=new T.CircleGeometry(wall/Math.cos(Math.PI/bays),bays,
    turn+Math.PI/2+Math.PI/bays);
  const optics=createDetailOptics(T,profile);
  const {moonMap,moonSpace,keyMap,keySpace}=optics.lighting;
  profile.waterUniforms={moonMap,moonSpace,keyMap,keySpace};
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  profile.environment.vapour.value=materials.grain;
  yield* omenModel.stages(T,scene,materials);
  yield;
  attachRoomContact(T,scene,materials,omenContact);
  yield;
  const {water,mirror,textures}=materials;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
});
