// Run with node tools/check-city-routes.cjs. No WebGL context required.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
// Load the platform and music house dimensions referenced by street lenses.
const source=['avenue','gate-precinct','city-plan','city-changle-eaves','city-station',
  'city-walk','city-surface','city-navigation']
  .map(name=>readFileSync(join(__dirname,'..',name+'.js'),'utf8')).join('\n');
const {plan,net,height,places,stops,createCitySurface,cityTerrain,terrainLevel}=vm.runInNewContext(source+`
  ;({plan:outerCity,net:createCityStreets(outerCity),height:cityWalkHeight,
     places:cityPlaces,stops:cityWalkStops,createCitySurface,cityTerrain,terrainLevel})
`);

// Every destination needs a real stopping point. Include the station
// half-way along a street, the two parallel crossings, and the bent alleys.
const start=stops.mingde;
const floor=createCitySurface({water:[[50,-8,74,8]]});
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
    assert.ok(Math.abs(y-prev)<=floor.step,'Step in path '+[x,z,y,prev]);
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
// On the hills the surface is the two rendered triangles, not an
// evaluation of the continuous hill function at the observer.
const terrain=new T.Mesh(cityTerrain(T),new T.MeshBasicMaterial());
terrain.rotation.x=-Math.PI/2;terrain.updateMatrixWorld(true);
const ray=new T.Raycaster();ray.ray.direction.set(0,-1,0);
for(const [x,z]of [[0,1101],[28,1445.6],[-310,1479.8],[1716,730],[-1852,-2254],[3284.9,-381.4]]){
  ray.ray.origin.set(x,480,z);
  const point=ray.intersectObject(terrain)[0]?.point;
  assert.ok(point&&Math.abs(point.y-terrainLevel(terrain.geometry,x,z))<.001,'Terrain at '+[x,z]);
}
assert.equal(terrainLevel(terrain.geometry,terrain.geometry.parameters.width/2+1,3),-Infinity);
terrain.geometry.dispose();terrain.material.dispose();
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
// Step along the high side of a ramp. A visitor who steps off here
// must never get stuck inside the side of the ramp on the next frame.
p.set(15,.43,0);floor.move(p,3,0);
assert.equal(floor.level(p.x,p.z,p.y),p.y,'invalid stance at ramp edge');
floor.move(p,-6,0);
assert.ok(p.x<11&&p.y<.24,'cannot walk back down steps');
p.set(49,0,0);floor.move(p,26,0);
assert.ok(p.x>74.99,'could not cross bridge');
p.set(49,0,4);floor.move(p,26,0);
assert.ok(p.x<51,'walked on open water');
floor.remove(group);
assert.equal(floor.level(62,0,0),-Infinity,'unloaded bridge left a floor');
assert.equal(floor.level(13,2,0),0,'unloaded post left a wall');
// The same joint cannot stop a short step but let a long one through.
// A shoe bridges two real supports, never a free edge or a wider gap.
const pier=new T.Group(),boards=new T.InstancedMesh(box,batch.material,3);
for(const [i,x] of [55,57.051,59.25].entries()){
  boards.setMatrixAt(i,new T.Matrix4().makeScale(2,.2,1.6).setPosition(x,.7+i*.08,4));
}
boards.computeBoundingBox();pier.add(boards);floor.add(pier);
for(const stride of [.007,.059,.43]){
  p.set(55,.8,4);
  for(let i=0;i*stride<4;i++)floor.move(p,stride,0);
  assert(p.x>=58&&p.x<58.06,'crossed the broken end or stopped at a board seam');
  floor.move(p,-2.5,0);
  assert(p.x<56&&Math.abs(p.y-.8)<.001,'one-way board seam');
}
assert.equal(floor.level(56.02,4.88,.8),-Infinity,'balanced on open water');
assert.equal(floor.level(58.14,4,.88),-Infinity,'gap wider than the sole');
floor.remove(pier);
// Enter a cut through a continuous wall, move sideways into the jamb,
// back away, then exit. A clipped shell with an open side fails this.
const wall=new T.InstancedMesh(box,batch.material,1);
wall.setMatrixAt(0,new T.Matrix4().makeScale(12,6,2).setPosition(0,3,0));
wall.computeBoundingBox();
const hall=new T.Group();
hall.add(wall);
floor.add(hall,{x:6,y:0,z:11,left:-5,back:-4,right:5,front:4,cuts:[[-1.5,-.01,-2,1.5,3.8,2]]});
p.set(7.25,0,15);floor.move(p,0,-4);
assert.ok(Math.abs(p.z-11)<.001,'trimmed wall blocks doorway');
floor.move(p,3,0);
assert.ok(p.x>7.25&&p.x<7.31,'walked sideways inside the wall');
floor.move(p,-1,0);floor.move(p,0,7-p.z);
assert.ok(Math.abs(p.z-7)<.001,'trapped beside jamb');
floor.remove(hall);
// A ring has both a rounded sill and an overhanging lintel in one
// indexed mesh. Compare the walking shortcut with the full column on
// both slopes, at the shoulders and across the top of the arch.
const ring=new T.InstancedMesh(new T.TorusGeometry(1.62,.195,12,96),batch.material,1);
ring.setMatrixAt(0,new T.Matrix4().makeTranslation(12,1.6,0));
ring.computeBoundingBox();
const arch=new T.Group();
arch.add(ring);floor.add(arch);
for(const y of [0,.183,.39,.625,2.92,3.41]){
  for(let i=-26;i<=26;i++)for(const z of [-.31,-.2,.01,.18,.29]){
    const x=12+i*.078;
    assert.equal(floor.level(x,z,y),floor.level(x,z,y,false,[]),'Arch clearance '+[x,z,y]);
  }
}
p.set(12,0,-2);floor.move(p,0,4);
assert(p.z>1.99&&p.y===0,'arch opening rejected');
p.set(13.55,0,-2);floor.move(p,0,4);
assert(p.z<-.17&&p.z>-.5,'passed through curved side of arch');
floor.remove(arch);ring.geometry.dispose();
console.log(places.length+' stops, '+metres.toFixed(1)+' m of connected paths, free movement and physical barriers passed');
