// Run with node tools/check-yanwu-routes.cjs. This exercises the same
// swept movement as the browser, including both ends of all four stairs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const source=['yanwu-plan','yanwu-walk'].map(file=>
  fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8')).join('\n');
const {yanwuPlan:p,yanwuClear:clear,yanwuHeight:height,walkYanwu:walk}=
  vm.runInNewContext(source+'\n;({yanwuPlan,yanwuClear,yanwuHeight,walkYanwu})',{Math,Number});
const [u,v]=p.disk;
const loop=[
  [p.stairX,22.641],[p.stairX,p.landings[1]-.65],[-18.818,3.664],[-18.818,v],
  [u+p.radius-.42,v],[-18.818,v],[-18.818,p.landings[0]+.52],
  [p.stairX,p.landings[0]+.52],[p.stairX,-32.7],[-14.1,-32.7],[-14.1,-19.35],
  [p.northStair,-19.35],[p.northStair,-30.65],[16.45,-30.65],[16.45,-7.2],
  [16.45,p.front-1.08],[p.eastStair,p.front-1.08],[p.eastStair,43.2],
  [12.87,43.2],[12.87,22.641],[p.stairX,22.641]
];
let frames=0;
function route(steps,stride){
  const [[x,z]]=steps,pos={x,z,y:p.eye+height(x,z)};
  for(const [a,b] of steps.slice(1)){
    const count=Math.ceil(Math.hypot(a-pos.x,b-pos.z)/stride);
    const dx=(a-pos.x)/count,dz=(b-pos.z)/count;
    for(let i=0;i<count;i++){
      const {x,y,z}=pos;
      walk(pos,dx,dz);
      assert.ok(clear(pos.x,pos.z));
      assert.ok(Math.abs(y-pos.y)<=.54*Math.hypot(x-pos.x,z-pos.z)+1e-6,'height jump');
      frames++;
    }
    assert.ok(Math.hypot(pos.x-a,pos.z-b)<1e-5,
      'blocked en route to '+[a,b]+' at '+[pos.x,pos.z]);
  }
}
for(const stride of [.037,.128,.471]){
  route(loop,stride);
  route([...loop].reverse(),stride);
}
// Try cutting across a stair stringer, a dais rail and the pole deck.
// In each case a long oblique move must stop or slide along the obstacle.
for(const [x,z,dx,dz,limit] of [
  [p.stairX,12,6,1,p.stairX+p.stairHalf],
  [-18.818,-5,6,.16,p.stairX+p.stairHalf],
  [-12.54,4.5,25,1.5,-p.ringX],
  [p.northStair,-25,7,2,p.northStair+p.stepWidth*.5]
]){
  const pos={x,z,y:p.eye+height(x,z)};
  assert.ok(clear(x,z));
  walk(pos,dx,dz);
  assert.ok(clear(pos.x,pos.z)&&pos.x<limit,JSON.stringify(pos));
}
console.log('Yanwu loop and return passed,',frames,'steps, four diagonal obstructions');
