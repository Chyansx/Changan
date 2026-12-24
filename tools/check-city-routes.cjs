// Run with node tools/check-city-routes.cjs. No WebGL context required.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=['avenue','gate-precinct','city-plan','city-walk','city-surface','city-navigation']
  .map(name=>readFileSync(join(__dirname,'..',name+'.js'),'utf8')).join('\n');
const {plan,net,height,places,stops,createCitySurface}=vm.runInNewContext(source+`
  ;({plan:outerCity,net:createCityStreets(outerCity),height:cityWalkHeight,
     places:cityPlaces,stops:cityWalkStops,createCitySurface})
`);

// Every destination needs a real stopping point. Include the station
// half-way along a street, the two parallel crossings, and the bent alleys.
const start=stops.mingde;
let metres=0;
for(const {id} of places){
  const [x,z]=stops[id],closest=net.nearest(x,z);
  assert.ok(Math.hypot(x-closest.x,z-closest.z)<.001,id+' is off the road');
  const path=net.route(start[0],start[1],x,z);
  assert.ok(path,id+' is disconnected');
  const back=net.route(x,z,start[0],start[1]);
  assert.ok(Math.abs(back.at(-1).d-path.at(-1).d)<.001,id+' route is asymmetric');
}
for(const s of net.streets){
  assert.ok(net.route(start[0],start[1],s.x,s.z),'Unreachable crossing '+[s.x,s.z]);
  const length=Math.sqrt(s.lengthSq),n=Math.ceil(length*2);
  let prev=height(s.x,s.z);
  for(let i=0;i<=n;i++){
    const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n,y=height(x,z);
    assert.ok(Math.abs(y-prev)<.31,'Step in path '+[x,z,y,prev]);
    if(plan.water.some(([a,b,A,B])=>a<=x&&x<=A&&b<=z&&z<=B))
      assert.ok(y>.15,'Unbridged water '+[x,z]);
    prev=y;
  }
  metres+=length;
}
// Navigation cannot act as a collision boundary. Step across a wide open
// forecourt, onto a landing and under a real lintel. A side post stops us,
// even at a stride long enough to cross the complete post in one frame.
const T=require('../vendor/three.min.js');
const floor=createCitySurface({water:[[50,-8,74,8]]});
const group=new T.Group(),box=new T.BoxGeometry();
const tiles=[
  [11,.115,0,2,.23,9],[14,.215,0,4,.43,9],
  [13,2,2,.35,3.35,.5],[13,2,-2,.35,3.35,.5],
  [13,3,0,.45,.6,4],[62,.075,0,26,.15,2]
];
const batch=new T.InstancedMesh(box,new T.MeshBasicMaterial(),tiles.length);
for(const [i,[x,y,z,w,h,d]]of tiles.entries()){
  batch.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
}
batch.computeBoundingBox();
group.add(batch);floor.add(group);
const p=new T.Vector3();
floor.move(p,0,32);
assert.equal(p.z>31.99,true,'free walk snapped to a street');
p.set(0,0,0);floor.move(p,15,0);
assert.ok(Math.abs(p.y-.43)<.001&&p.x>14.999,'step or lintel blocked');
floor.move(p,0,2);floor.move(p,-4,0);
assert.ok(p.x>13&&p.x<13.45,'passed through a post');
p.set(49,0,0);floor.move(p,26,0);
assert.ok(p.x>74.99,'could not cross bridge');
p.set(49,0,4);floor.move(p,26,0);
assert.ok(p.x<51,'walked on open water');
floor.remove(group);
assert.equal(floor.level(62,0,0),-Infinity,'unloaded bridge left a floor');
assert.equal(floor.level(13,2,0),0,'unloaded post left a wall');
console.log(places.length+' stops, '+metres.toFixed(1)+' m of connected paths, free movement and physical barriers passed');
