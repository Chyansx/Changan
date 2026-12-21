// Follow the shipped deck, steps and projected obstacles without loading
// the meshes, material fields or shadow atlases.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const files=['guishi-plan','guishi-walk','terrace-walk','vendor/guishi-paths'];
const source=files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n');
const {eye,views,floor,walk}=vm.runInNewContext(source+
  '\n;({eye:guishiPlan.eye,views:guishiViews,floor:guishiFloor,walk:createGuishiWalk(guishiPaths)})',{atob});
const foot=views.filter(p=>!p.orbit&&!p.x);
const {street,kiln,alley,gear,ship}=Object.fromEntries(foot.map(({id,view:[x,,z]})=>[id,[x,z]]));
const rail=[-2.23,-10.33],tea=[-1.446,-54.113],gate=[5.167,-54.214],cups=[1.839,-47.562];
const routes={
  wharf:[street,[-.21,-6.314],kiln,[-.26,-10.12],rail,[-13.072,-9.843],[-17.486,-10.378],
    ship,[-19.412,-14.455],gear,[-25.317,-20.3],[-25.118,-25.419]],
  teahouse:[street,kiln,[.152,-10.165],[.496,-13.741],[.875,-15.473],[1.745,-24.473],
    [1.536,-31.457],alley,[.892,-38.82],[-3.156,-53.071],[-3.168,-54.112],tea],
  stairs:[tea,[.421,-54.122],[2.414,-55.461],[5.167,-55.46],gate,[5.167,-49.226],[5.143,-47.277],
    cups,[.977,-47.803]],
  cart:[ship,[-16.4,-12.45],gear,[-23.74,-8.961],[-22.471,-6.358],[-22.733,-3.026],[-19.876,-2.671]],
  inn:[kiln,[-.063,-5.67],[5.261,-5.631],[5.854,-8.725],[5.967,-9.29],[8.045,-14.082],[8.465,-15.819]],
  market:[alley,[3.498,-38.087],[3.41,-42.571],[2.773,-46.832],cups,[5.13,-47.06],[6.953,-46.91],[7.027,-48.753]],
  relics:[alley,[.295,-37.631],[-1.761,-38.171],[-1.937,-40.189]]
};
let steps=0;
function trace(name,points,pace){
  const [[x,z]]=points;
  const p={x,y:floor(x,z)+eye,z};
  for(const [a,b]of points.slice(1)){
    const n=Math.max(1,Math.ceil(Math.hypot(a-p.x,b-p.z)/pace));
    const dx=(a-p.x)/n,dz=(b-p.z)/n;
    for(let i=0;i<n;i++){
      const y=p.y;
      walk(p,dx,dz);
      assert(Math.abs(p.y-y)<=Math.hypot(dx,dz)+1e-6,name+' abrupt rise');
      assert(Math.abs(p.y-eye-floor(p.x,p.z))<.127,name+' lost floor');
      steps++;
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
// Include the intermediate starts between the two ends of the narrow
// screen adjustment. Each must clear the derrick and reach deck height.
const starts=foot.flatMap(p=>p.fit?Array.from({length:25},(_,i)=>({...p,view:p.fit(p.span-.019*i)})):[p]);
for(const {id,view:[x,y,z,yaw]}of starts){
  const p={x,y,z},forward=d=>walk(p,-Math.sin(yaw)*d,-Math.cos(yaw)*d);
  forward(0);
  assert.deepEqual(p,{x,y,z},id+' moved at rest');
  forward(.21);
  assert(Math.abs(Math.hypot(p.x-x,p.z-z)-.21)<1e-6&&Math.abs(p.y-y)<.12,id+' first step');
  forward(5.47);
  assert(Math.abs(p.y-floor(p.x,p.z)-eye)<.042,id+' still above walk height');
  if(id==='alley'){
    forward(23);
    assert(p.z<-55.1&&p.z>-55.8&&Math.abs(p.y-eye-3.264)<.01,'stairs to tea counter');
  }
}
function push([x,z],dx,dz){
  const p={x,y:floor(x,z)+eye,z};
  walk(p,dx,dz);
  return p;
}
assert(push(rail,0,-12).z>-10.7,'crossed railing over open shaft');
assert(push(street,0,12).z<3,'fell behind street entrance');
assert(push(gear,-20,0).x>-28.9,'crossed quay edge');
assert(push(tea,0,-10).z>-55.7,'passed through counter');
assert(Math.abs(push(gate,0,8).y-eye)<.01,'descending stair did not meet deck');
console.log(foot.length,'walkable stops,',Object.keys(routes).length,'two-way routes at 3 speeds,',
  steps,'steps, height transitions, well, quay and counter OK');
