// The level of the grille is the datum. The two return stairs end at a
// low gallery over the channel. The centre run crosses it on a stone bridge.
const chongmingPlan={
  eye:1.661,entry:1.119,top:61.36,foot:55.926,front:74.23,
  apron:40.148,threshold:41.05,bridge:38.75,ramp:36.94,deck:.679,
  landing:25.713,level:2.147,side:32.06,lip:28.64,mid:.766,
  rail:4.14,parapet:3.511,walkway:16.94,back:-29.25,width:29.65,chamfer:43.41,
  base:3.715,altar:9.05,step:12.75,stair:1.88,
  seal:15.26,sealZ:14.86,post:7.79,postZ:22.5
};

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

function chongmingModel(T,scene,materials){
  let part='axis';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,{gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,
    stoneHall:45,lamp:46,felt:47,glyph:48,pavingHall:49,carpetHall:50,silkHall:51,
    reliefHall:52,doorHall:53,wallHall:54,roofHall:55,shellHall:56});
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
  work.finish();
}
