// Smooth the flights along their true runs. At a mitre the two adjacent
// planes meet at the same height as the mitred stone nosings.
function jingweiHeight(x,z){
  const p=jingweiPlan,u=Math.abs(x);
  const rise=(d,n,t,nose=.034-t/2)=>Math.max(0,Math.min(1,1+(d+nose)/(n*t)));
  const banks=p.deskLevel*rise(u-jingweiLimit(x,z),p.deskRises,p.tread)
    +(p.sideLevel-p.deskLevel)*rise(u-p.side,p.outerRises,p.outerTread);
  const v=Math.abs(x-p.head),slope=p.bevel/(p.daisWide-p.daisHalf);
  const front=z-p.fore,corner=(front+(v-p.daisHalf)*slope)/Math.hypot(1,slope);
  const cut=Math.max(front,v-p.daisWide,corner);
  // The foot table leaves little space at the centre. Reach the full
  // landing height at the outer lip of the top stone, even with a long stride.
  return Math.max(banks,p.high*rise(-cut,p.highRises,p.highTread,.025));
}

// Link the rail posts in plan. A radius around the ends leaves the
// openings free without letting a diagonal stride cross the corner.
const jingweiRailsPlan=jingweiRailRuns.flatMap(({points})=>points.slice(1).map(([a,b],i)=>{
  const [x,z]=points[i],u=a-x,v=b-z;
  return {x,z,u,v,len2:u*u+v*v};
}));

function jingweiClear(x,z){
  const p=jingweiPlan,r=.26,u=Math.abs(x);
  if(u>p.width-1.534||z<p.back+.876||z>p.front-1.22)return false;
  const rect=(a,b,w,d)=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r;
  const disk=(a,b,w)=>(x-a)**2+(z-b)**2<(w+r)**2;
  for(const q of jingweiRailsPlan){
    const dx=x-q.x,dz=z-q.z;
    const t=Math.max(0,Math.min(1,(dx*q.u+dz*q.v)/q.len2));
    if((dx-t*q.u)**2+(dz-t*q.v)**2<(r+.064)**2)return false;
  }
  for(const [a,b] of p.piers){
    const dx=Math.abs(x-a),dz=Math.abs(z-b);
    if(dx<1.382+r&&dz<1.336+r&&dx+dz<2.1+Math.SQRT2*r)return false;
  }
  for(const [a,b] of p.sentries)if(disk(a,b,.608))return false;
  for(const [a,b] of p.readingPoles)if(disk(a,b,.171))return false;
  for(const [a,b] of p.lowLights)if(rect(a,b,.355,.351))return false;
  if(u>p.side){
    for(const [a,b] of p.shelves)if(rect(a+.24,b,1.505,.832))return false;
    for(const [a,b] of p.sideDesks){
      const side=Math.sign(a);
      if(rect(a,b,.676,1.606)||rect(a+side*.68,b-2.067,.28,.274))return false;
      // The occupied space behind the bench ends at its folding screen.
      if(rect(side*10.854,b-.884,.812,1.416))return false;
    }
  }
  const wing=Math.abs(x-p.head);
  if(wing>p.wingTip-.051-r&&wing<p.wingOuter+.066+r&&Math.abs(z-p.wingZ)<.375+r)return false;
  if(rect(p.head,p.clerkZ,1.838,.46)||rect(p.head,p.clerkZ+.699,.662,.222)
    ||rect(p.head,-22.99,.471,.43))return false;
  for(const [a,b] of p.desks){
    // The inside chairs back directly onto a rail or the lip of a step.
    // On the outside the chair backs and loose boxes can be passed.
    const side=Math.sign(a),w=x*side<Math.abs(a)?p.chairReach+.434:p.deskWidth+p.seam/2;
    if(rect(a,b,w,p.deskRun/2)||rect(a+side*p.chairReach,b+.044,.434,.539))return false;
  }
  for(const [i,s,v] of p.hampers){
    const [a,b]=p.desks[i];
    if(disk(a+s*1.562,b+v,.2))return false;
  }
  for(const [i,s,v] of p.trays){
    const [a,b]=p.desks[i];
    if(rect(a+s*1.791,b+v,.367,.255))return false;
  }
  return true;
}

function walkJingwei(pos,dx,dz){
  const steps=Math.ceil(Math.hypot(dx,dz)/.052);
  for(let i=0;i<steps;i++){
    const x=pos.x+dx/steps,z=pos.z+dz/steps;
    if(jingweiClear(x,pos.z))pos.x=x;
    if(jingweiClear(pos.x,z))pos.z=z;
  }
  pos.y=jingweiPlan.eye+jingweiHeight(pos.x,pos.z);
}

const jingweiModel=stagedBuilding(function* (T,scene,materials){
  let part='floor';
  const work=createArchitectureKit(T,scene,materials,()=>part);
  Object.assign(work.mat,jingweiFinish);
  jingweiFloor(work);
  part='piers';jingweiPiers(work);
  part='lamps';jingweiLamps(work);
  yield;
  part='desks';jingweiDesks(work);
  yield;
  part='reeds';jingweiReeds(work);
  part='writing';jingweiWriting(work);
  part='shelves';jingweiShelves(work);
  yield;
  part='sides';jingweiSides(work);
  part='bench';jingweiBench(work);
  part='screen';jingweiScreen(work);
  part='frame';jingweiFrame(work);
  yield;
  part='standards';jingweiStandards(work);
  part='walls';jingweiWalls(work);
  yield;
  part='wings';jingweiWings(work);
  part='readers';jingweiReaders(work);
  yield;
  part='entry';jingweiEntry(work);
  part='chests';jingweiChests(work);
  yield;
  yield* work.finish.stages();
});

const createJingwei=stagedBuilding(function* (T,scene){
  const profile=jingweiLight(T);
  profile.ornament=jingweiInlay;
  profile.extraFinishes=courtFields;
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  profile.environment.vapour.value=materials.grain;
  yield* jingweiModel.stages(T,scene,materials);
  yield;
  // Admit light through the translucent paper. The solid fretwork casts
  // a shadow without requiring transparent panes or an extra colour pass.
  profile.shadowRoots=new Set(scene.children.filter(o=>o.isInstancedMesh&&o.name!=='jwMica'&&o.name!=='glow'));
  attachRoomContact(T,scene,materials,jingweiContact);
  yield;
  const lamps=yield* jingweiLanterns(T,scene);
  const footings=jingweiFootings(T);
  yield;
  profile.environment.lanterns.value=lamps;
  profile.environment.footings.value=footings;
  const {water,mirror,textures}=materials;
  textures.push(lamps,footings);
  water.userData.bakedReflection=true;
  water.visible=false;
  return createWaterRenderer(T,scene,water,mirror,textures,optics);
});
