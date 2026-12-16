// The level of the grille is the datum. The two return stairs end at a
// low gallery over the channel. The centre run crosses it on a stone bridge.
const chongmingPlan={
  eye:1.661,entry:1.119,top:61.36,foot:55.926,front:74.23,foyer:18.55,doorSpan:3.065,
  apron:40.148,threshold:41.05,bridge:38.75,ramp:36.94,deck:.679,
  landing:25.713,level:2.147,side:32.06,lip:28.64,mid:.766,
  toe:35.33,bed:-.68,lowerSteps:9,water:-.5995,
  rail:4.14,parapet:3.511,walkway:16.94,back:-29.25,width:29.65,chamfer:43.41,
  base:3.715,altar:9.05,step:12.75,stair:1.88,
  seal:15.26,sealZ:14.86,post:7.79,postZ:22.5
};

// The east leaf turns into the recess. The forged barrels and their two
// masonry anchors use the same pivot, measured from the free stile.
function chongmingDoor(side){
  const left=side<0,plane=40.28;
  const start=left?-11.265:10.425;
  const pivot=left?-14.286:12.894,z=left?plane:38.884;
  const dx=side*(pivot-start),dz=plane-z;
  const swing=Math.atan2(dz,dx),stretch=Math.hypot(dx,dz)/chongmingPlan.doorSpan;
  const yaw=left?Math.PI:swing;
  return {start,plane,stretch,yaw,pivot,z};
}

function chongmingHeight(x,z){
  const p=chongmingPlan;
  const rise=(a,b)=>Math.max(0,Math.min(1,(z-a)/(b-a)));
  if(z>=p.threshold)return p.entry*rise(p.foot,p.top);
  if(z>p.landing){
    if(Math.abs(x)<p.rail)return p.deck*rise(p.threshold,p.bridge)+(p.level-p.deck)*rise(p.ramp,p.landing);
    if(z>=p.apron)return 0;
    return p.mid+(p.level-p.mid)*rise(p.lip,p.landing);
  }
  // The stair meets a straight facet. Along its edges the landing starts
  // outside the inscribed circle, but it is already at full height.
  if(Math.abs(x)<p.stair&&z>0)return p.level+(p.base-p.level)*rise(p.step,p.altar);
  return Math.hypot(x,z)<p.altar?p.base:p.level;
}

function chongmingClear(x,z){
  const u=Math.abs(x),p=chongmingPlan;
  if(z>p.front-1.9)return false;
  if(z>p.landing-.456){
    if(z>p.foot-1.014)return u<13.029;
    if(z>p.threshold+.477)return u<13.029&&Math.abs(u-p.rail)>.328;
    if(z>p.apron+.666&&u>p.rail+.328)return u<9.781;
    if(u<2.219)return true;
    return u>p.rail+.447&&u<p.walkway-.452&&z<p.side-.399;
  }
  if(z<p.back+4.85||u>p.width-3.785||u+Math.abs(z)>p.chamfer-4.831)return false;
  if(Math.hypot(u-p.seal,z-p.sealZ)<4.423)return false;
  if(Math.abs(u-p.post)<1.727&&Math.abs(z-p.postZ)<1.778)return false;
  if(z>p.landing-1.16&&u>=2.219&&u<=p.rail+.34)return false;
  const r=Math.hypot(x,z);
  if(r<5.223)return false;
  if(r<p.altar-.386)return true;
  if(z>0&&z<p.step+.376&&u<p.stair-.361)return true;
  if(r<p.altar+.88)return false;
  return z>=p.step+.376||u>p.stair+.793||z<0;
}

function walkChongming(pos,dx,dz){
  const steps=Math.ceil(Math.hypot(dx,dz)/.055);
  for(let i=0;i<steps;i++){
    const x=pos.x+dx/steps,z=pos.z+dz/steps;
    if(chongmingClear(x,pos.z))pos.x=x;
    if(chongmingClear(pos.x,z))pos.z=z;
  }
  pos.y=chongmingPlan.eye+chongmingHeight(pos.x,pos.z);
}

// Turn a stepped square section with eight flat faces. Adjacent courses
// retain their own normal at each arris and close across both end planes.
function chongmingCourse(work,name,cut,profile){
  const {geo,surfaceGeometry}=work;
  const xyz=[],uv=[],idx=[];
  function ring([r,y]){
    return [[-cut,1],[cut,1],[1,cut],[1,-cut],[cut,-1],[-cut,-1],[-1,-cut],[-1,cut]]
      .map(([u,v])=>[u*r,y,v*r]);
  }
  // Each change in slope is a hard cast edge, including the returns.
  const rings=profile.map(ring);
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],b=rings[j];
    for(let i=0;i<8;i++){
      const k=xyz.length/3,l=(i+1)%8;
      xyz.push(...a[i],...a[l],...b[l],...b[i]);
      uv.push(0,0,1,0,1,1,0,1);
      idx.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  for(const end of [0,rings.length-1]){
    const k=xyz.length/3;
    for(const [x,y,z] of rings[end]){xyz.push(x,y,z);uv.push(x,z)}
    for(let i=1;i<7;i++){
      if(end)idx.push(k,k+i,k+i+1);else idx.push(k,k+i+1,k+i);
    }
  }
  geo[name]=surfaceGeometry(xyz,uv,idx);
}


// Offsets along the face of the bay, then up, then out into the room.
// Holding all three at the same station keeps the seams closed at mitres.
function chongmingBay(work,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
  const lay=(shape,u,y,d,w,h,t,color,kind,roll=0,pitch=0)=>
    work.put(shape,...at(u,y,d),w,h,t,color,kind,yaw,roll,pitch);
  return {at,lay};
}

function chongmingModel(T,scene,materials){
  let part='axis';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,{gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,
    stoneHall:45,lamp:46,felt:47,glyph:48,pavingHall:49,carpetHall:50,silkHall:51,
    reliefHall:52,curtainHall:53,wallHall:54,roofHall:55,shellHall:56,channelHall:57,sash:58,sapphire:59});
  chongmingApproach(work);
  part='court';chongmingPlatform(work);
  part='bird';chongmingBird(work);
  part='stacks';chongmingStacks(work);
  part='leaves';chongmingLeaves(work);
  part='posts';chongmingPosts(work);
  part='lamps';chongmingLights(work);
  part='lintel';chongmingScale(work);
  part='shrines';chongmingShrines(work);
  part='canopy';chongmingCanopy(work);
  part='damask';chongmingDamask(work);
  part='panels';chongmingPanels(work);
  part='portal';chongmingPortal(work);
  part='bents';chongmingBents(work);
  part='aisles';chongmingAisles(work);
  part='lodge';chongmingLodge(work);
  part='entry';chongmingEntry(work);
  part='frieze';chongmingFrieze(work);
  part='walls';chongmingWalls(work);
  part='sconces';chongmingSconces(work);
  part='gallery';chongmingGallery(work);
  part='trusses';chongmingTrusses(work);
  part='lantern';chongmingLantern(work);
  work.finish();
}

function createChongming(T,scene){
  const profile=chongmingLight(T);
  profile.ornament=chongmingInlay;
  profile.extraFinishes=courtFields;
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  profile.environment.vapour.value=materials.grain;
  chongmingModel(T,scene,materials);
  attachRoomContact(T,scene,materials,chongmingContact);
  const lamps=roomLanternField(T,scene,chongmingField);
  profile.environment.lanterns.value=lamps;
  const {water,mirror,textures}=materials;
  textures.push(lamps);
  // The two shallow pools are part of the stairs. Their rippled surface
  // samples the baked room instead of rendering an extra full mirror.
  water.userData.bakedReflection=true;
  water.visible=false;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
}
