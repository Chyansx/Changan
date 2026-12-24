/* A term changes the same garden. Nothing is fetched or rebuilt while
   turning the dial. Values describe an artistic moment at each solar term. */
const solarTerms=[
  // name, seasonal motif, canopy, lawn, leaves, blossom, sun, cloud, rain, snow, ice, fallen
  ['立春','东风解冻',0xa4aa52,0x86a258,.084,.074,.58,.43,0,.092,.54,.13],
  ['雨水','草木萌动',0xb5d450,0x96b453,.256,.157,.31,.85,.57,0,.12,.041],
  ['惊蛰','桃始华',0xc8db57,0xa4bf46,.213,.747,.73,.49,.08,0,0,.103],
  ['春分','玄鸟至',0xb7db5a,0x95be48,.273,1,.93,.23,0,0,0,.37],
  ['清明','桐始华',0x90cf4e,0x72b345,.623,.734,.614,.54,.264,0,0,.54],
  ['谷雨','萍始生',0x68ba43,0x69b446,.826,.31,.38,.79,.656,0,0,.47],
  ['立夏','王瓜生',0x68b545,0x63b041,.971,.095,.876,.19,0,0,0,.25],
  ['小满','麦秋至',0x74b63d,0x75ac34,1,.042,.975,.16,0,0,0,.11],
  ['芒种','螳螂生',0x56a63e,0x68a73e,1,0,.391,.86,.794,0,0,.082],
  ['夏至','蝉始鸣',0x4f9938,0x6fb03e,1,0,1,.141,0,0,0,.046],
  ['小暑','温风至',0x5d9f3b,0x91b842,1,0,.771,.318,0,0,0,.091],
  ['大暑','腐草为萤',0x4d974d,0x70ac49,.982,0,.029,.14,0,0,0,.18],
  ['立秋','凉风至',0x89aa32,0x8bb240,.974,0,.863,.267,0,0,0,.143],
  ['处暑','禾乃登',0xbbba32,0x9aba45,.958,0,.631,.346,0,0,0,.191],
  ['白露','鸿雁来',0xe3ba34,0x9ebd4c,.965,0,.38,.497,0,0,0,.266],
  ['秋分','雷始收声',0xffa825,0x9abd37,.976,0,.926,.134,0,0,0,.328],
  ['寒露','菊有黄华',0xfd8026,0x94b13b,.973,0,.792,.241,0,0,0,.55],
  ['霜降','草木黄落',0xef4f19,0x94ad47,.769,0,.691,.296,0,.027,0,1],
  ['立冬','水始冰',0xc54021,0x939e5b,.335,0,.612,.418,0,.074,.183,.874],
  ['小雪','虹藏不见',0xb94223,0x929263,.156,0,.367,.782,0,.321,.447,.611],
  ['大雪','荔挺出',0xb76147,0xa79c86,0,0,.419,.763,0,1,.798,.276],
  ['冬至','水泉动',0xc68255,0x94a69c,0,0,.136,.318,0,.868,.762,.119],
  ['小寒','雁北乡',0xd98545,0x9ba979,0,0,.517,.432,0,.712,.894,.091],
  ['大寒','水泽腹坚',0xb27b58,0x8d9984,0,0,.663,.228,0,.925,1,.069]
];
const seasonPlan={
  inner:10.8,outer:15.27,deck:.988,soil:.244,tree:[-1.838,-.824],
  table:[1.048,.134],channel:[3.792,4.867],bridge:[12.84,-2.475],
  bays:16,span:3.731
};

function gardenBank(a,outer){
  return seasonPlan.channel[outer?1:0]+.216*Math.cos(2*a+.592)+.128*Math.sin(5*a-.461)
    +(outer?.097*Math.sin(4*a):0);
}
function creekBed(x){
  const t=(x-seasonPlan.bridge[0])*.546;
  return {z:seasonPlan.bridge[1]+.421*Math.sin(t),width:1.43+.629*Math.sin(.327*x-2.434)};
}
function gardenHeight(x,z){
  const r=Math.hypot(x,z),a=Math.atan2(x,z);
  const smooth=t=>Math.min(1,Math.max(0,t));
  let edge=Math.max(gardenBank(a,false)-r,r-gardenBank(a,true));
  if(x>3.72){
    const bed=creekBed(x);
    const side=Math.max(Math.abs(z-bed.z)-bed.width,x-16.697,4.179-x);
    edge=Math.min(edge,side);
  }
  const moss=.147*Math.sin(x*1.36+.24)*Math.sin(z*1.16+.061)+.127*Math.sin(x*1.1+.21*z);
  const hill=smooth((z-5.51)/3.74)*Math.exp(-.28*x*x);
  return seasonPlan.soil-.325*(1-smooth(edge*2.63))+
    smooth((r-2.422)/1.13)*smooth((edge-.171)*1.74)*moss*.694*(1-hill);
}

function seasonBridgeRise(z){
  const u=(z-seasonPlan.bridge[1])/seasonPlan.span;
  return .693*Math.max(0,1-u*u);
}

// The east bridge is the only interruption in the annulus. Each surface
// offers its nearest point to a moving eye, including both bridge landings.
function walkSeasons(pos,dx,dz){
  const {deck,bridge:[cx,cz],span,soil}=seasonPlan;
  const x=pos.x+dx,z=pos.z+dz;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  let score=Infinity;
  function offer(X,Z,Y=deck){
    const d=(x-X)**2+(z-Z)**2;
    if(d>=score)return;
    score=d;
    pos.set(X,Y+1.61,Z);
  }
  const a=Math.atan2(x,z),r=clamp(Math.hypot(x,z),11.96,13.87);
  const X=r*Math.sin(a),Z=r*Math.cos(a);
  if(X<8.7||Z<=cz-span-.24||Z>=cz+span+.24)offer(X,Z);
  for(const s of [-1,1]){
    const end=cz+s*span;
    offer(clamp(x,cx-.943,cx+.943),end+s*clamp(s*(z-end),0,.912));
  }
  const mid=clamp(z,cz-span,cz+span);
  offer(clamp(x,cx-.943,cx+.943),mid,deck+seasonBridgeRise(mid));
  offer(clamp(x,-3.1,3.1),clamp(z,11.547,19.27));
  const step=clamp(z,8.72,11.62);
  offer(clamp(x,-1.332,1.332),step,soil+(deck-soil)*clamp((step-8.92)/1.88,0,1));
  const lawn=clamp(z,5.686,8.774);
  const u=clamp(x,-1.6,2.53);
  offer(u,lawn,gardenHeight(u,lawn));
  offer(clamp(x,-.368,.63),clamp(z,3.172,5.778),soil+.064);
  const teaZ=clamp(z,1.287,3.21);
  const teaX=clamp(x,-1.03,Math.min(2.12,Math.sqrt(11.21-teaZ*teaZ)));
  offer(teaX,teaZ,gardenHeight(teaX,teaZ));
}

const createSeasonHall=stagedBuilding(function* (T,scene,term=15){
  const sequence=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const light=seasonLight(T);
  const optics=createDetailOptics(T,light);
  light.waterUniforms={moonMap:optics.lighting.moonMap,moonSpace:optics.lighting.moonSpace};
  const materials=watersideMaterials(T,scene,optics,null,light);
  yield;
  const spread=new Set(['box','pole','bead','rod','pin','needle','shield','finialRim','bambooLeaf']);
  const sector=(shape,x,z)=>spread.has(shape)?Math.floor((z+5)/12)+':'+Math.floor((x+5)/12):0;
  const kit=createArchitectureKit(T,scene,materials,sector);
  Object.assign(kit.mat,{turf:39,board:40,stoneware:41,mural:42,poem:43,blossom:44,needle:45,
    canopy:46,twig:47,rime:48,flake:49,rain:50,fish:51,wing:52,tableware:53,paperFold:54,
    seal:55,dial:56,lightWell:57,leafLitter:58,shimmer:59,backHill:60,matting:61,tea:62,train:63});
  const roofs=createHipRoofs(kit);
  buildSeasonGallery(kit,roofs);
  yield;
  const wood=createTreeBranches(kit);
  buildSeasonGarden(kit,sequence(31916),wood.limb);
  yield;
  buildSeasonTree(kit,sequence(67385),wood.limb);
  yield;
  wood.finish(0x795043);
  buildSeasonTea(kit);
  buildSeasonOrnaments(kit,sequence(1131));
  yield;
  yield* kit.finish.stages();
  yield;

  const {water,mirror,textures}=materials;
  const world=createWaterRenderer(T,scene,water,mirror,textures,optics);
  // The cluster order on each branch is interleaved. The same leaves fall
  // in reverse order as spring fills in. Bounds always cover a full crown.
  const pieces=[];
  const seasonal=['crown','springFlowers','gardenSnow','snowfall','drizzle','litter',
    'fireflies','lotusWing','lotusPad','seedHead','anther','airLeaves'];
  for(const mesh of scene.children){
    if(!seasonal.includes(mesh.name))continue;
    // Falling leaves, petals and weather are never solid, even when a
    // different solar term hides only some instances of the same batch.
    mesh.userData.skipWalking=true;
    mesh.computeBoundingSphere();
    pieces.push({mesh,count:mesh.count});
  }
  let active=-1;
  world.setTerm=index=>{
    if(index===active||!solarTerms[index])return;
    active=index;
    const [,,leaf,grass,leaves,flowers,sun,cloud,rain,snow,ice,fallen]=solarTerms[index];
    const env=light.environment;
    const night=index===11?1:index===21?.627:0;
    env.weather.value.set(sun,cloud,rain,snow);
    env.crownColor.value.setHex(leaf);
    env.mossColor.value.setHex(grass);
    env.season.value.set(ice,night,index,flowers);
    const pad=Math.min(1,Math.max(0,(index-4)*.25),Math.max(0,(18-index)*.25));
    const weights={crown:leaves,springFlowers:flowers,gardenSnow:snow>.13?snow:0,
      snowfall:snow>.24&&index!==23?snow:0,drizzle:rain,litter:fallen,airLeaves:fallen*(1-snow),
      fireflies:index===11?1:.118,lotusPad:pad,lotusWing:pad,seedHead:pad,anther:pad};
    for(const {mesh,count} of pieces){
      const groups=mesh.name==='lotusWing'?20:mesh.name==='anther'?9:1;
      mesh.count=Math.round(count/groups*weights[mesh.name])*groups;
      mesh.visible=mesh.count>0;
    }
    optics.invalidateShadows();
  };
  world.setTerm(term);
  return world;
});
