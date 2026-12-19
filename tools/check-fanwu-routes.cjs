// Run with node tools/check-fanwu-routes.cjs. The roof view is not a floor stop.
const {readFileSync}=require('node:fs'),{join}=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const source=['fanwu-plan','fanwu-walk'].map(f=>readFileSync(join(__dirname,'..',f+'.js'),'utf8')).join('\n');
const {p,clear,walk,counter}=vm.runInNewContext(source+`
  ;({p:fanwuPlan,clear:fanwuClear,walk:walkFanwu,counter:fanwuCounterView(fanwuPlan.counterLens)})
`,{Math,Number});

// Find trapped pockets at 10 cm spacing, starting just inside the entrance.
// The outer row and column on each side lie beyond the walls.
const w=Math.ceil(p.hall.half*10),h=Math.ceil(p.hall.bay*30),stride=2*w+1;
const cells=new Uint8Array(stride*(2*h+1)),queue=new Uint32Array(cells.length);
let open=0,head=0,tail=0;
for(let z=-h;z<=h;z++)for(let x=-w;x<=w;x++){
  if(!clear(x/10,z/10))continue;
  cells[(z+h)*stride+x+w]=1;
  open++;
}
function visit(i){
  if(cells[i]!==1)return;
  cells[i]=2;
  queue[tail++]=i;
}
visit((Math.round(p.hallLens[2]*10)+h)*stride+Math.round(p.hallLens[0]*10)+w);
while(head<tail){
  const i=queue[head++];
  visit(i-stride);visit(i-1);visit(i+1);visit(i+stride);
}
assert.equal(tail,open,'disconnected patch on the floor');

// Trace a continuous circuit in both directions using real steps. In particular
// the west passage between the two racks must lead around the back of the drum.
const floor=([x,,z])=>[x,z];
const loop=[floor(p.hallLens),[0,9.716],floor(p.armLens),floor(p.rackLens),
  [-6.86,8.211],[-6.86,-6.48],[6.44,-6.48],[6.44,4.002],floor(p.birdLens),
  floor(p.ledgerLens),[6.44,10.16],[5.7,8.07],floor(p.candlesLens),floor(counter),
  floor(p.candlesLens),[0,9.716],floor(p.hallLens)];
let frames=0;
function tour(points,step){
  const [[x,z]]=points,pos={x,y:p.hallLens[1],z};
  for(const [a,b] of points.slice(1)){
    const n=Math.ceil(Math.hypot(a-pos.x,b-pos.z)/step);
    const dx=(a-pos.x)/n,dz=(b-pos.z)/n;
    for(let i=0;i<n;i++){
      walk(pos,dx,dz);
      assert.ok(clear(pos.x,pos.z));
      frames++;
    }
    assert.ok(Math.hypot(pos.x-a,pos.z-b)<1e-5,'blocked near '+[pos.x,pos.z]);
  }
}
for(const step of [.037,.128,.471]){
  tour(loop,step);
  tour([...loop].reverse(),step);
}
for(const [x,y,z] of [p.hallLens,counter,p.birdLens,p.ledgerLens,p.armLens,p.candlesLens,p.rackLens]){
  const pos={x,y,z};
  assert.ok(clear(x,z));
  walk(pos,.025,-.025);
  assert.equal(pos.y,y,'eye jumps on first step');
  assert.ok(Math.hypot(pos.x-x,pos.z-z)>.03);
}
// Large diagonal moves should slide, without crossing the counter, long rack,
// door shoe or freestanding low rail. Test tangent travel as well as the stop.
for(const [x,z,dx,dz,safe] of [
  [6,8,7,1.5,q=>q.x>7.4&&q.x<p.desk.x&&q.z>9.4],
  [-10.5,10,1,-14,q=>q.z>7.2&&q.z<7.6&&q.x<-10],
  [-6.1,19.3,1,-11,q=>q.z>17&&q.z<18&&q.x<-6.3],
  [6.1,15,5.8,2.1,q=>q.x>7&&q.x<8&&q.z>16]
]){
  const pos={x,y:p.rackLens[1],z};
  assert.ok(clear(x,z));
  walk(pos,dx,dz);
  assert.ok(clear(pos.x,pos.z)&&safe(pos),JSON.stringify(pos));
}
console.log('Fanwu:',tail,'connected floor samples,',frames,'steps, seven starts, four angled barriers');
