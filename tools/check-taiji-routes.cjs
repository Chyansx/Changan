// Exercise the shipped stair functions with the actual collision data.
// The large strides include the maximum keyboard frame after a short stall.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const files=['terrace-walk','taiji-plan','taiji-walk','vendor/taiji-paths'];
const source=files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n');
const {views,eye,level,walk}=vm.runInNewContext(source+
  '\n;({views:taijiViews,eye:taijiPlan.eye,level:taijiLevel,walk:createTerraceWalk(taijiPaths,taijiLevel,taijiPlan.eye,"太极宫")})',{atob});
const ground=views.filter(v=>!v.x);
const starts=Object.fromEntries(ground.map(({id,view:[x,,z]})=>[id,[x,z]]));
const make=([x,z])=>({x,y:level(x,z)+eye,z});
const {hall,seat,steps,gallery,court}=starts;
const paths=[
  ['axis',[[0,207.737],[0,164.371],[0,154.271],court,[0,67.447],[0,52.682],hall,
    [0,4.884],[0,-1.141],[0,-11.412],[0,-19.171],starts.return]],
  ['dais',[hall,steps,[4.721,5.977],[3.117,-1.028],[2.831,-7.137],
    [2.934,-12.573],[2.888,-18.792],seat,[-4.678,-24.041],[-4.773,-27.176]]],
  ['side door',[hall,[6.85,36.722],[17.41,36.741],gallery,[20.873,33.191],
    [25.161,33.191],[25.161,36.722],[32.309,36.722],[35.713,36.722],[35.713,-6.738]]],
  ['outer aisle',[hall,[0,33.573],[15.427,33.573],[16.11,44.22],[15.247,57.161],[17.161,63.733]]],
  ['return steps',[[10.71,59.852],[27.042,60.397],[39.793,63.173],[38.772,60.191],
    [27.131,59.726],[25.429,57.341]]],
  ['wing',[[1.14,10.991],[9.852,10.991],[10.462,.931],[10.064,-4.214],[10.393,-7.512]]],
  ['water edge',[court,[1.924,114.98],[7.247,114.872],[19.047,114.871],
    [21.427,110.111],[19.993,118.796],[13.003,128.028],[6.74,131.226],[6.17,133.172],[3.323,133.268],[2.83,138.664]]],
  ['off axis',[[13.361,65.8],[12.469,87.431],[12.721,106.686],[15.747,113.287]]]
];
let stepsRun=0,journeys=0;
function trace(label,points,pace){
  const pos=make(points[0]);
  for(const [x,z] of points.slice(1)){
    const n=Math.ceil(Math.hypot(x-pos.x,z-pos.z)/pace);
    const dx=(x-pos.x)/n,dz=(z-pos.z)/n;
    for(let j=0;j<n;j++){
      const y=pos.y;
      walk(pos,dx,dz);
      assert(Math.abs(pos.y-y)<=.737*Math.hypot(dx,dz)+1e-6,label+' step height');
      assert(Math.abs(pos.y-level(pos.x,pos.z)-eye)<.012,label+' eye height');
      stepsRun++;
    }
    assert(Math.hypot(pos.x-x,pos.z-z)<.003,label+' blocked at '+JSON.stringify(pos)+' approaching '+[x,z]);
  }
  journeys++;
}
for(const [name,pathway]of paths){
  for(const s of name==='axis'?[1]:[-1,1]){
    const points=pathway.map(([x,z])=>[s*x,z]);
    for(const pace of [.029,.289,1.138]){
      trace(name,points,pace);
      trace(name,points.slice().reverse(),pace);
    }
  }
}
for(const {view:[x,y,z,a],id}of ground){
  const pos={x,y,z};
  walk(pos,0,0);
  assert.deepEqual(pos,{x,y,z},id+' drift at rest');
  walk(pos,-.31*Math.sin(a),-.31*Math.cos(a));
  assert(Math.abs(.31-Math.hypot(x-pos.x,z-pos.z))<1e-5,id+' first step');
}
function push(a,dx,dz){
  const pos=make(a);
  walk(pos,dx,dz);
  return pos;
}
assert(push([0,-22],0,-17).z> -26.13,'throne');
assert(push([0,199],0,39).z<209.51,'south threshold');
assert(push([4.23,51],0,7).z<53.74,'silk');
assert(push([26,31],10,0).x<28.58,'window');
assert(push([18.311,36.721],14,0).x<22.72,'low hanging');
assert(push([33,9.811],8,0).x<37.829,'gallery rail');
assert(push([13,83],15,.913).x<18.57,'outer stair edge');
assert(push([3.32,-13],5,0).x<6.52,'dais parapet');
assert(push([0,142],24,-4).x<6.761,'bridge rail');
assert(push([14.882,114],31,3).x<25.3,'inner shore');
console.log(ground.length,'walking presets,',journeys,'directed routes,',stepsRun,'steps and 10 barriers passed');
