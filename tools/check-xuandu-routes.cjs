// Reuse the two rendered height fields and the shipped collision data. No
// need to construct the furniture, trees, roofs or full lighting rig here.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const T=require('../vendor/three.min.js');
const files=['scene-kit','architecture','pavilion-ornament','court-casting',
  'xuandu-plan','xuandu-terrain','terrace-walk','xuandu-walk','vendor/xuandu-paths'];
const source=files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n');
const api=vm.runInNewContext(source+
  '\n;({createArchitectureKit,xuanduGround,xuanduFinish,xuanduPlan,xuanduFloor,'+
  'createXuanduWalk,xuanduPaths,xuanduViews,xuanduHomePoint,xuanduStudyPoint,xuanduHillPoint})',
  {Math,Number,T,atob});
const work=api.createArchitectureKit(T,new T.Scene(),{},()=>0);
Object.assign(work.mat,api.xuanduFinish);
api.xuanduGround(work,false);
api.xuanduGround(work,true);
const survey={upper:work.mountHeight,lower:work.courtHeight};
const walk=api.createXuanduWalk(survey,api.xuanduPaths);
const floor=(x,z)=>api.xuanduFloor(survey,x,z);
const local=f=>(u,d)=>{const [x,,z]=f(u,0,d);return [x,z]};
const home=local(api.xuanduHomePoint),hill=local(api.xuanduHillPoint),study=local(api.xuanduStudyPoint);
const poses=api.xuanduViews.filter(v=>!v.orbit);
const stop=Object.fromEntries(poses.map(({id,view:[x,,z]})=>[id,[x,z]]));
const court=[0,42],rear=[-1,-26.44],foot=[-26.9,-34.19],top=[-27.76,-62.456];
const entry=home(4.89,.71),approach=[[-31,-36],[-31,-32.75],[-26.9,-32.75],foot];
const routes={
  main:[stop.gate,court,[-4.7,35],[-4.7,25],[0,17],[0,-19.79],rear,[-14,-28.11],foot,
    [-26.9,-56.4],top,[-29.43,-69.207],home(4.89,10.5),home(4.89,5.1),entry,study(3.43,.71),stop.study],
  desk:[stop.study,study(-3.11,.34),study(-3.11,-2.61),study(-3,-4.13),study(-3,-2.431)],
  ravine:[top,[-21.191,-57.518],[-9,-57.518],stop.liangyi,hill(4.057,37.87),
    hill(4.057,23.89),hill(0,18.232),hill(0,12.112),hill(0,4.52)],
  gallery:[[0,14.18],[0,7.22],[14.62,7.22],[14.62,7.25],[23.25,7.25],[23.25,-7.25],
    [15.77,-7.25],[15.77,-8.99],[17.76,-9.075],[17.76,-18.54],[0,-19]],
  west:[stop.west,[-73.81,-42.19],[-45,-42.19],[-37.874,-41.292],...approach],
  bridge:[court,[-4.7,46],[-23.11,38.354],[-37.75,33.781],[-35.41,12.76],[-36.85,-19.67],[-36.85,-34.71],...approach],
  falls:[rear,[-8.1,-33.06],stop.falls],
  pond:[court,stop.hall,court,[0,46],[18.156,42.648],[25.16,22.435],[30.306,8.52],
    [30.852,-4.273],[30.23,-16.377],[31.651,-25.17],[18.863,-30.33],[1.498,-26.44],rear],
  tea:[entry,home(6.51,.71),home(6.51,-2.2),home(7.43,-2.2)],
  lodge:[top,stop.home]
};
let frames=0;
function trace(name,points,pace){
  const [[x,z]]=points;
  const p={x,y:floor(x,z)+api.xuanduPlan.eye,z};
  for(const [a,b]of points.slice(1)){
    const n=Math.max(1,Math.ceil(Math.hypot(a-p.x,b-p.z)/pace));
    const dx=(a-p.x)/n,dz=(b-p.z)/n;
    for(let i=0;i<n;i++){
      const y=p.y;
      walk(p,dx,dz);
      assert(Math.abs(p.y-y)<=Math.hypot(dx,dz)+1e-6,name+' abrupt rise');
      frames++;
    }
    assert(Math.hypot(a-p.x,b-p.z)<.002,name+' blocked at '+JSON.stringify(p));
  }
}
for(const [name,route]of Object.entries(routes)){
  for(const pace of [.028,.16,Infinity]){
    trace(name,route,pace);
    trace(name,[...route].reverse(),pace);
  }
}
for(const {id,view:[x,y,z]}of poses){
  const p={x,y,z};
  walk(p,0,0);
  assert.deepEqual(p,{x,y,z});
  walk(p,0,-.17);
  assert(Math.abs(p.z-z+.17)<1e-6&&Math.abs(p.y-y)<=.17,id+' spawn obstructed');
  if(id==='home'){
    walk(p,0,-1.11);
    assert(y-p.y>0&&y-p.y<.21,'lodge view drops too quickly');
    walk(p,0,-7.42);
    assert(Math.abs(p.y-floor(p.x,p.z)-api.xuanduPlan.eye)<.01,'lodge still above eye level');
  }
}
// Approach the steps from the framed desk shot, then face straight up them.
const [x,y,z,angle]=poses.find(v=>v.id==='study').view,desk={x,y,z};
const shift=(3.11-1.646)/Math.cos(angle-api.xuanduPlan.home.yaw);
walk(desk,-Math.cos(angle)*shift,Math.sin(angle)*shift);
const [u,v]=study(-3.11,-2.61);
walk(desk,u-desk.x,v-desk.z);
assert(Math.hypot(desk.x-u,desk.z-v)<.002,'desk steps from camera');
const slide={x:6,y:1.618,z:67};
walk(slide,-1,-11);
assert(slide.z>62.3&&slide.z<63&&Math.abs(slide.x-5)<.01,'slide along gate');
const centre={x:0,y:1.618,z:41};
walk(centre,0,-23);
assert(centre.z>32&&centre.z<33,'must go around the censer');
console.log(poses.length,'walkable stops,',Object.keys(routes).length,
  'two-way routes at 3 speeds,',frames,'steps, gate and censer OK');
