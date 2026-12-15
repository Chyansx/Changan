// Run with node tools/check-city-routes.cjs. No WebGL context required.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=['avenue','gate-precinct','city-plan','city-walk','city-navigation']
  .map(name=>readFileSync(join(__dirname,'..',name+'.js'),'utf8')).join('\n');
const {plan,net,height,places,stops}=vm.runInNewContext(source+`
  ;({plan:outerCity,net:createCityStreets(outerCity),height:cityWalkHeight,
     places:cityPlaces,stops:cityWalkStops})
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
// A forward key held from either end must slide around the plinth.
for(const dir of [1,-1]){
  const pos={x:0,z:dir>0?start[1]:-420};
  for(let i=0;i<1750;i++){
    net.move(pos,0,-dir);
    assert.ok(Math.hypot(pos.x,pos.z)>24.65,'Entered the tower base');
  }
  assert.ok(dir>0?pos.z< -420:pos.z>start[1],'Caught on a bend');
}
// Through the market gate a graph route alone is insufficient. A short,
// wider landing between two bends can catch a returning pedestrian.
for(const [x,z,dir] of [[70,91,1],[130,79,-1]]){
  const pos={x,z};
  for(let i=0;i<280;i++)net.move(pos,dir*.27,0);
  assert.ok(dir>0?pos.x>130:pos.x<70,'Caught under the Changle lantern passage');
}
console.log(places.length+' viewpoints, '+metres.toFixed(1)+' m of connected paths');
