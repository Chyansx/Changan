/* 曲池坊. The garden has its own local origin. The canal enters from +Z
   through the arch, the two footbridges are perpendicular to one another. */
const quchi={
  lawn:.685,gate:39,stage:-21.5,cup:[0,14.85],
  screen:{z:4,r:41.92,bays:42,bearing:t=>(.126+.748*t)*Math.PI*2},
  // Each short crossing sits beyond the awning and clear of the two
  // bollards on the quay. Its axis rotates with the moored boat.
  boats:[[-3.04,55.33,-.107,1,-2.665],[3.648,47.68,.047,.83,2.773],[3.637,69.32,.116,.92,-2.839]]
    .map(([x,z,angle,s,along])=>{
      const side=Math.sign(x),c=Math.cos(angle),t=Math.sin(angle);
      const p=(u,v,w)=>[x+s*(u*c+w*t),s*v,z+s*(w*c-u*t)];
      const [X,,Z]=p(0,0,along);
      const bank=(side*5.24-X)/c,point=(d,h,l=0)=>[X+c*d+t*l,h,Z-t*d+c*l];
      const level=s*(.854+.808*(Math.abs(along)/4.177)**4.23);
      return {x,z,angle,s,p,side,bank,point,level,along};
    }),
  bridges:[
    {x:-7,z:16.54,dx:0,dz:-1,length:9.48,rise:.955},
    {x:.33,z:0,dx:1,dz:0,length:9.88,rise:1.044}
  ]
};

function archRise(bridge,t){
  return 4*bridge.rise*t*(1-t);
}

// Project the visitor onto linked lawns or the clear space inside each rail.
// The camera and the curved deck evaluate the same rise, even at a landing.
function walkQuchi(pos,dx,dz){
  const {bridges,lawn}=quchi;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const x=pos.x+dx,z=pos.z+dz;
  let error=Infinity;
  function offer(a,b,h=0){
    const score=(a-x)**2+(b-z)**2;
    if(score>=error)return;
    error=score;
    pos.set(a,lawn+1.61+h,b);
  }
  // A low mooring platform leads up to the landing, then left to the
  // first bridge. Taper both approaches to the width of the rail openings.
  const canalZ=clamp(z,22.34,78.22);
  const ramp=clamp((canalZ-30.03)/2.154,0,1);
  offer(clamp(x,-1.387,1.387),canalZ,-.348*ramp);
  offer(clamp(x,-7.72,.867),clamp(z,21.87,25.24));
  offer(clamp(x,-7.72,-5.843),clamp(z,16.54,26.45));
  offer(clamp(x,-8.82,-5.87),clamp(z,-.664,7.06));
  offer(clamp(x,-6.81,.33),clamp(z,-.664,1.69));
  offer(clamp(x,10.21,16.85),clamp(z,-1.96,2.3));
  for(const b of bridges){
    const t=clamp(((x-b.x)*b.dx+(z-b.z)*b.dz)/b.length,0,1);
    const k=clamp((x-b.x)*b.dz-(z-b.z)*b.dx,-.848,.848);
    offer(b.x+t*b.dx*b.length+k*b.dz,b.z+t*b.dz*b.length-k*b.dx,archRise(b,t));
  }
}

const createQuchi=stagedBuilding(function* (T,scene){
  let seed=82314;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const light=quchiLighting(T);
  const optics=createDetailOptics(T,light);
  const materials=watersideMaterials(T,scene,optics,null,light);
  yield;
  // Split only widely scattered, expensive primitives. A single batch
  // retains the shared trees and stonework of an entire visible sector.
  const spread=new Set(['needle','rod','pole','pin','bead','box','postBud','lampCap',
    'gardenLantern','hipFront','hipWing','crag0','crag1','crag2','plate','orb']);
  const sector=(shape,x,z)=>{
    if(!spread.has(shape))return 0;
    const side=shape==='needle'||shape==='rod'||shape.startsWith('crag')?Math.floor((x+9)/18):0;
    return side+':'+Math.floor((z+8)/22);
  };
  const kit=createArchitectureKit(T,scene,materials,sector);
  Object.assign(kit.mat,{turf:39,channel:40,cliff:41,inkFan:42,scroll:43,blush:44,
    needle:45,stucco:46,celadon:47,cushion:48,cloud:49,saucer:50,moonWindow:51,tea:52});
  const trees=quchiTrees(kit,random);
  const roofs=createHipRoofs(kit);
  const lamps=quchiLamps(kit,light.field);
  buildQuays(kit,light.field,lamps,trees,roofs,materials.registerLamp);
  yield;
  const banks=buildGarden(kit,light.field,lamps,trees,random);
  yield;
  buildPoetryCourt(kit,light.field,lamps,trees,banks,random);
  yield;
  buildGardenHills(kit,light.field,trees,random,lamps);
  yield;
  gardenWaterfalls(kit,scene,materials,light.field);
  yield;
  trees.finish();
  yield* kit.finish.stages();
  yield;
  const {water,mirror,textures}=materials;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
});

// Warm oil light behind thin paper. Rail profiles, hinges and brass caps
// are real geometry, including the underside seen from a boat.
function quchiLamps(kit,field){
  const {mat,put,box,halo,pole,roundBeam,turned,sides,brass,gold,bronze,dark,jade}=kit;
  const {sin,cos,PI}=Math,{metal}=mat;
  turned('gardenLantern',[[.01,-.489],[.355,-.459],[.414,-.421],[.458,-.351],
    [.478,.305],[.443,.393],[.375,.458],[.011,.487]],32);
  turned('lampCap',[[.015,0],[.419,0],[.496,.036],[.493,.065],[.337,.097],[.323,.127],
    [.257,.138],[.211,.151],[.143,.197],[.129,.252],[.055,.264],[0,.268]],16);
  function lantern(x,y,z,s,h=s,free=false){
    put('gardenLantern',x,y,z,s,h,s,0xffd570,mat.skyLantern);
    for(const side of sides){
      const H=y+side*.429*h;
      put('lampCap',x,H,z,s,.63*s,s,free?bronze:dark,metal,0,0,side<0?PI:0);
      pole(x,H+side*.023*s,z,.506*s,.034*s,gold,metal);
      pole(x,H-side*.039*h,z,.466*s,.022*s,brass,metal);
    }
    for(let i=0;i<8;i++){
      const a=PI*i/4;
      roundBeam([x+.429*s*sin(a),y-.431*h,z+.429*s*cos(a)],
        [x+.469*s*sin(a),y+.416*h,z+.469*s*cos(a)],s*.013,bronze,metal);
    }
    halo(x,y,z,4.2*s,0xffa236);
  }
  function path(x,y,z,s,angle=0){
    const at=(a,b,c)=>[x+s*(a*cos(angle)+c*sin(angle)),y+b*s,z+s*(-a*sin(angle)+c*cos(angle))];
    for(const [h,w,height,c,k] of [[.044,.444,.079,dark,0],[.085,.403,.029,brass,metal],
      [.253,.331,.313,0xffd484,mat.lanternGlass],[.418,.433,.048,dark,0],[.445,.471,.026,brass,metal]]){
      box(...at(0,h,0),w*s,height*s,w*s,c,k,angle);
    }
    for(const a of sides)for(const b of sides){
      box(...at(.167*a,.255,.167*b),.034*s,.34*s,.034*s,bronze,metal,angle);
      roundBeam(at(.222*a,.454,.222*b),at(.065*a,.526,.065*b),.014*s,brass,metal);
    }
    put('cap',...at(0,.482,0),.496*s,.089*s,.496*s,jade,metal,angle);
    put('bead',...at(0,.55,0),.066*s,.151*s,.066*s,brass,metal);
    halo(...at(0,.28,0),2.28*s,0xffa43b);
    field.pool(x,z,2.06*s,2.06*s,'lamp',1);
  }
  return {path,lantern};
}
