// Offline survey. Run with node --expose-gc tools/check-world-routes.cjs
// [--all] [directory page ids]. --all follows both directions of every
// road and aisle in one continuous walk before testing the guided visits.
const assert=require('node:assert/strict');
const {T,loadCity}=require('./city-runtime.cjs');
const run=loadCity();
const {areas,cityPresets,sites,access,places,stops,makeCity,makeGuide,makeTour,roadHeight,cityPresetLens,cityOrbit}=run(`(()=>{
  // A real camera and real solids, with only the tour controls stubbed.
  const panel={querySelector:()=>({})};
  document.querySelector=id=>id==='#walk-route'?panel:{getContext(){}};
  return {...cityCameras(),cityPresetLens,cityOrbit,sites:citySites,access:cityAccess,
    places:cityPlaces,stops:cityWalkStops,makeCity:createConnectedCity,
    makeGuide:buildCityDirectory,makeTour:createStreetTour,roadHeight:cityWalkHeight};
})()`);
const catalogue=makeGuide(areas,['朱雀大道','宫城中轴','长乐街','檐上'],cityPresets);
const world=makeCity(T,areas),network=world.network;
const camera=new T.PerspectiveCamera(68,1.56),p=camera.position;
let arrived,steps=0,distance=0;
const tour=makeTour(T,camera,places,{matches:false},(_,goal)=>arrived=goal,()=>world);
const round=n=>Math.round(n*1000)/1000;
const xyz=()=>[p.x,p.z,world.stance(p)?.y??NaN].map(round).join(',');
function start([x,z,y=roadHeight(x,z)]){
  world.reset();p.set(x,y+1.72,z);
  assert(world.land(p,y,1.72,0),'No support at '+[x,z,y]);
}
function checkPoint([x,z,y],description,tolerance=.42){
  const feet=world.stance(p);
  if(!feet||Math.hypot(p.x-x,p.z-z)>.005||Math.abs(feet.y-y)>tolerance)
    assert.fail(description+' expected '+[x,z,y]+' got '+xyz());
}
function go([X,Z,Y],stride=.432){
  const {x,z}=p,len=Math.hypot(x-X,z-Z),n=Math.max(1,Math.ceil(len/stride));
  distance+=len;
  for(let j=1;j<=n;j++){
    const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
    if(!(steps++%3))world.sync(p);
    if(!world.walk(p,a-p.x,b-p.z)||Math.hypot(p.x-a,p.z-b)>.001)
      assert.fail('Obstruction at '+xyz()+' on '+[x,z]+' → '+[X,Z]);
  }
  world.sync(p);checkPoint([X,Z,Y],'Wrong storey from '+[x,z]);
}
function checkGraph(){
  const edges=new Map();
  for(const e of network.edges)for(const v of [e.a,e.b]){
    if(!edges.has(v))edges.set(v,[]);
    edges.get(v).push(e);
  }
  const seen=new Set(),[X,Z]=stops.mingde;
  const from=[...edges.keys()].find(v=>v.x===X&&v.z===Z);
  const coords=q=>[q.x,q.z,q.y];
  assert(from,'No path at the entrance');
  start(coords(from));
  function tourNode(a){
    for(const edge of edges.get(a)){
      if(seen.has(edge))continue;
      seen.add(edge);
      const b=edge.a===a?edge.b:edge.a;
      go(coords(b));
      tourNode(b);
      go(coords(a));
    }
  }
  tourNode(from);
  assert.equal(seen.size,network.edges.length,'Disconnected paths');
  console.log(edges.size,'nodes,',seen.size*2,'directed edges walked,',round(distance),'metres');
}
function doors(id){
  const {path,from}=access[id];
  assert.deepEqual(Array.from(path[0].slice(0,2)),Array.from(stops[from].slice(0,2)),id+' street');
  start(path[0]);
  for(const q of path.slice(1))go(q);
  assert.strictEqual(sites.roomAt(p),id,id+' room behind door');
  assert.strictEqual(world.site,sites.byId.get(id),id+' model behind door');
  for(const q of path.slice(0,-1).reverse())go(q);
  checkPoint(path[0],id+' return');
  if(id==='yanwu'){
    // Start at rest on the overhanging corner, not a stride before it.
    // The northern cliff used to take over the last four centimetres.
    const elbow=[-159.492,235.043,17.864];
    start(elbow);
    assert.strictEqual(sites.roomAt(p),id);
    go([-163.334,233.396,17.864],.047);go(elbow,.047);
    assert.strictEqual(world.site,sites.byId.get(id));
  }
  if(id==='archive'){
    // Both bounding boxes reach this alley, neither hall does.
    start([-480,-525,0]);assert(!sites.roomAt(p));
    go([-478,-523,0],.06);go([-480,-525,0],.06);
  }
  if(id==='guishi'){
    // Walk out from the avenue over both the vault and its stairs.
    // A single E frame used to let Space drop through 53 m of street.
    const home=catalogue.routes.get('#city/'+from);
    function drop([x,z,y],height){
      world.reset();p.set(x,height,z);world.sync(p);
      assert(tour.land(home.goal.place,true,null,true),'No landing at '+[x,z]);
      world.sync(p);
      if(y!==undefined)checkPoint([x,z,y],'Flight to foot',.04);
    }
    for(const z of [-43,-27.25,7,21.75]){
      const road=[-638,z,0];
      start([-684,z,0]);go(road,46/536);
      drop(road,p.y+.016*4.6);
      assert(!sites.roomAt(p)&&world.site?.id!==id,'Vault above its roof');
      go([-638.25,z,0],.06);
    }
    follow(home);
    // A hollow post and the inside of a closed shop both have level
    // floors. Land on nearby pavement with a way out to the avenue.
    for(const [x,z] of [[-653,46],[-604.5,-52]]){
      drop([x,z],1.82);
      assert(Math.hypot(p.x-x,p.z-z)<4&&world.stance(p).y>=0,'Missed adjacent pavement');
      follow(home);
    }
    drop([-639.8,-58,0],1.82);
    for(const height of [1.82,6.7,70]){
      drop([-638,68,0],height);
      drop([-638,72.5,-2.207],height);
    }
    for(const a of path.slice(4))drop(a,a[2]+1.79);
    go(path.at(-2));go(path.at(-1));
    // An 8 cm break between wood and stone blocked the upper landing.
    // On the lower level a 15 mm break only caught very small steps.
    const {x,y,z}=sites.byId.get(id);
    for(const [v,h] of [[-57.5,2.04],[-55.3,2.04],[-44.85,0],[-46.25,0]]){
      const lane=[x+11.5,z+v,y+h],sill=[x+12.6,z+v,y+h+.11];
      start(lane);
      for(const stride of [.01,.055,.432]){
        go(sill,stride);go(lane,stride);
      }
    }
  }
  if(id==='omen'){
    // The register arm above the west flight used to catch a visitor
    // one shoe off centre. Use the same clearance on both flights.
    for(const [x,side] of [[396.539,-1],[403.462,1]])for(const hz of [30,60,144]){
      const lane=[x,-326.274,0],base=[x+side*.22,lane[1],0];
      start(lane);go(base);go([base[0],-332.354,1.005],3.8/hz);
      go(base,3.8/hz);go(lane);
    }
  }
  if(id==='council'){
    // A fixed heading, not a succession of corrections to the centre
    // line. The same tread must be usable beside either handrail.
    for(const hz of [30,60,75,85,165])for(const side of [-1,1]){
      start([498.363,-333.809,.024]);
      const a=side*Math.PI/36,pace=3.8/hz;
      for(let i=0;i<hz*1.1&&world.stance(p).y<.93;i++){
        const {x,z}=p;
        assert(world.walk(p,Math.sin(a)*pace,-Math.cos(a)*pace));
        steps++;distance+=Math.hypot(x-p.x,z-p.z);
      }
      assert(Math.abs(world.stance(p).y-.964)<.03&&p.z< -336.35,
        'Lectern rail at '+hz+' Hz, side '+side+' at '+xyz());
    }
  }
  if(id==='jingwei'){
    // At the inside corners of the asymmetric reading steps a foot
    // spans the doorway and the uncut brass trim at once.
    for(const x of [-406.2,-403.58])for(const stride of [3.8/60,5.15/30,.264]){
      start([-405,-439,0]);go([x,-439,0]);
      go([x,-450.5,.04],stride);go([x,-439,0],stride);
    }
  }
  if(id==='pavilion'){
    // A route down the centre alone misses water gaps at the curved
    // stage and cut-off rails at a turn. Cross on both sides of each.
    for(const s of [-1,1]){
      for(const t of [-1.5,1.5]){
        start([245+24*s,-18+t,4.025]);
        go([245+32*s,-18+t,4.30],.08);
        go([245+24*s,-18+t,4.025],.08);
      }
      const x=245+4*s;
      start([x,4,2.465]);go([x,-3.65,2.68],.08);go([x,4,2.465],.08);
      const lower=245+27.15*s;
      start([lower,-7,1.63]);go([lower,-18,1.63]);go([lower,-30,1.63]);
      go([245+32*s,-30,1.76]);go([245+32*s,-18,4.3]);go([lower,-18,4.33]);
      // Rise slightly under a bridge, then release free flight. A
      // difference of one input frame used to put us on top of it.
      for(const height of [3.66,3.76,3.96,4.61,5.92,12,160]){
        world.reset();p.set(lower,height,-18);
        assert(world.descend(p));
        checkPoint([lower,-18,height<4.03?1.63:4.31],'Bridge landing',.04);
      }
    }
  }
  if(id==='west'){
    // The through street, tram stop and freight transfer share XZ.
    // A clock support above the stop cannot be used as a landing.
    for(const [height,level,z] of [[4.5,0,-41],[12.15,7.336,-35.97],
      [18.86,7.336,-35.97],[37.74,23.138,-36.826],[160,23.138,-36.826]]){
      world.reset();p.set(-792,height,-36.621);
      assert(world.descend(p),'No transfer landing');
      checkPoint([-792,-36.621,level],'Wrong transfer deck',.05);
      go([-792,z,level],.057);
    }
  }
  if(id==='yuan'){
    // The lower gallery lies under the lotus. First load the elevated
    // room, then find a way around the central mechanism to its door.
    world.reset();p.set(448,120,-249);
    assert(world.descend(p)&&sites.roomAt(p)==='yuan','Missed upper hall');
    follow(catalogue.rooms.get(id).main);
  }
}
function cameras(id){
  const site=sites.byId.get(id),items=catalogue.rooms.get(id).items;
  let standing=0;
  for(const [i,shot]of areas[id].presets.entries()){
    const {fit,onFoot,orbit}=shot;
    const {pose,radius,tilt}=cityPresetLens(shot,id,camera.aspect);
    const name=items[i].href;
    function see([x,y,z,yaw,pitch]){
      p.set(x,y,z);
      camera.rotation.set(pitch,yaw,0,'YXZ');
      world.sync(p,undefined,camera.quaternion);
      assert.strictEqual(world.site,site,'Wrong site at '+name+' '+xyz());
    }
    world.reset();
    if(orbit){
      // Follow the lens through the whole arc, including the two extremes
      // of its tilt, before handing the original pose over to the walker.
      const arc=orbit.arc??Math.PI;
      for(const angle of [tilt,-1.3,1.3])for(let j=-8;j<=8;j++){
        const [x,y,z,yaw,pitch]=cityOrbit(orbit,arc*j/8,angle,radius).pose;
        see([x+site.x,y+site.y,z+site.z,yaw,pitch]);
      }
    }
    see(pose);
    const target=items[i].goal;
    assert(target,'Missing landing for '+name);
    if(onFoot||target.ground){
      assert(target.ground,'Missing ground handover at '+name);
      takeOver(target,name,!!fit);
      const {x,z}=p;
      assert(world.descend(p)&&Math.hypot(p.x-x,p.z-z)<.01,'Moved while landing '+name);
      if(fit){
        see(cityPresetLens(shot,id,.49).pose);
        takeOver(target,name+' portrait',true);
      }
      standing++;
    }
    assert(world.atGoal(p,target),'No physical floor at '+name);
    checkPoint(target.point,name);
  }
  return standing;
}
function shopThresholds(){
  // The customer path can pass either side of a hanging lantern. Test
  // the ends of the loading sills too, where the top planks taper off.
  for(const z of [108.9,115.97,119.1,135.9,139,146.1,162.96,173.08]){
    const street=[-458,z,2.22];
    start(street);
    go([-463.32,z,2.339],.051);go(street,.051);
  }
  start([-453,110.333,2.22]);go([-453,109.69,2.22],.044);
  // The sloped brow meets a tilted boat. Walk both edges, including
  // the last short step off the plank, and skirt both sides of the cargo.
  for(const side of [-1,1]){
    const deck=[-458,141.424+.29*side,2.22];
    const top=[-453.954+.073*side,141.424+.29*side,2.22];
    const end=[-447.893+.073*side,139.936+.29*side,1.076];
    start(deck);go(top);go(end,.057);go(top,.057);go(deck);
    const z=154+2.2*side,bridge=[-386,z,2.12];
    start(bridge);go([-362,z,0],.061);go(bridge,.061);
  }
}
function marketSteps(){
  // Sample both ends of the street. The edges of the tables and the
  // undersides of low signs must clear a person climbing the last step.
  for(const [side,z] of [[1,-70.42],[-1,-9.58],[1,54.42],[-1,41.58]]){
    for(const offset of [-.49,0,.49]){
      const street=[70,z+offset,0];
      start(street);
      go([70+side*7.49,z+offset,.531],.057);
      go(street,.057);
    }
  }
}
function wardApproaches(){
  // An extra metre of flight must not turn the parapet or a lantern
  // cap into a separate, inescapable floor. Return to the bridge axis.
  for(const [x,z,y,X,Z] of [
    [1066,430.2,5.5,1066,426],[1066,430.2,6.5,1066,426],
    [369.4,-233,6.5,362,-233],[-369.4,-233,6.5,-362,-233]
  ]){
    world.reset();p.set(x,y,z);
    assert(world.descend(p),'No bridge landing');
    assert(Math.abs(world.stance(p).y-1.055)<.02,'Isolated support on bridge');
    if(x===1066)checkPoint([x,z,1.055],'Shifted from open deck',.02);
    go([X,Z,1.055],.052);
  }
  // Enter the quay from either end and walk across both edges of
  // a gangplank. The east stair fits between a shop and the road ramp.
  for(const t of [-.62,.62]){
    const bridge=[-370.87,-121+t,0];
    start(bridge);go([-382,-121+t,2.335],.05);go(bridge,.05);
    const pier=[-474,-154+t,2.305];
    start(pier);go([-464,-154+t,1.195],.05);go(pier,.05);
  }
  // The transparent parts of the willow sprays used to form a wall.
  for(const x of [-19,-18,-16]){
    const street=[x,-763.32,0];
    start(street);go([x,-753.42,0],.061);go(street,.061);
  }
  assert(!Number.isFinite(world.floor.level(-17,-758.37,0)),'Walked through willow trunk');
  // A square landing can end just short of the circular paving at
  // either rail even when the whole centre line is sound.
  for(const dx of [-3.83,3.83]){
    const street=[793+dx,22,0];
    start(street);go([793+dx,7.689,3.4],.049);go(street,.049);
  }
}
function takeOver(goal,name,responsive=false){
  const original=p.clone();
  assert(world.bindView(p,goal.point[2]),'No direct handover at '+name);
  checkPoint(responsive?[original.x,original.z,goal.point[2]]:goal.point,'Handover at '+name);
  assert(p.equals(original),'Moved the lens at '+name);
  world.reset();
}
function follow(entry){
  const {goal,href}=entry;
  let n=0;
  arrived=null;
  const frames=[.02,.016,.034,.074,.04,.026];
  tour.start(goal.place,goal);
  while(tour.following){
    world.sync(p);
    const {x,y,z}=p;
    const active=tour.transit(frames[n%frames.length],true);
    if(!active&&tour.following||++n>28000)
      assert.fail('Lost route to '+href+' at '+xyz());
    distance+=Math.hypot(x-p.x,y-p.y,z-p.z);
  }
  steps+=n;
  assert.equal(arrived?.href,href,'Did not arrive at '+href);
  checkPoint(arrived.point,'Arriving at '+href);
  assert(Math.abs(camera.rotation.y-arrived.yaw)<.001&&Math.abs(camera.rotation.x-arrived.pitch)<.001,
    'Aim at '+href);
  if(goal.ground){
    const [x,y,z,yaw,pitch,fov]=goal.lens(camera.aspect);
    assert(Math.hypot(p.x-x,p.y-y,p.z-z)<.001&&Math.abs(camera.rotation.y-yaw)<.00001&&
      Math.abs(camera.rotation.x-pitch)<.00001&&Math.abs(camera.fov-fov)<.00001,'Walk and view disagree at '+href);
  }
}
// Follow the real turn, in both directions. A disconnected crossing can
// take the visitor all the way out of the building and back inside.
function adjoiningViews(page){
  const pairs={
    honglu:[['#city/honglu/gaze','#city/honglu/plume',2.5],['#city/honglu/eavelamps','#city/honglu/west',61]],
    taiji:[['#taiji/seat','#taiji/return',2.5],['#taiji/steps','#taiji/return',37]],
    yuheng:[['#city/yuheng/case','#city/yuheng/core',19],['#city/yuheng/gallery','#city/yuheng/core',80]]
  }[page.id];
  for(const [from,to,limit] of pairs??[]){
    const origin=catalogue.routes.get(from);
    start(origin.goal.point);
    const entered=distance;
    follow(catalogue.routes.get(to));follow(origin);
    assert(distance-entered<2*limit,'Unnecessary detour between '+from+' and '+to);
  }
}
// A hand-controlled walk can end behind the gallery screens or beside
// the archive lanterns. The guide must also cross the narrow timber
// joints in reverse, with the much shorter steps it takes while turning.
function leaveAisle(page){
  const sample={
    quchi:['#seasons',Math.PI*2*10.123/16,.422,46],
    dali:['#archive/1',4.750759446274288,.279,41],
    // On these short returns a different, much longer aisle is closer
    // than the original route around the counter or the mast.
    honglu:['#city/honglu/desk',3.1154098457754915,.422,21,4,7],
    changle:['#city/station/porch',2.547341037181172,.113,122,10,16],
    axis:['#city/barge/side',5.783611825536686,.422,21,3,6],
    brewery:['#city/brewery/works',3.6490502417277306,.113,59,3,6]
  }[page.id];
  if(!sample)return;
  const [href,angle,pace,count,reach=9,limit=Infinity]=sample,entry=catalogue.routes.get(href);
  const [x,z]=entry.goal.point;
  start(entry.goal.point);
  for(let i=0;i<count;i++){
    if(i%2===0)world.sync(p);
    const turn=angle+.32*Math.sin(i*.146);
    world.walk(p,pace*Math.sin(turn),pace*Math.cos(turn));
  }
  world.sync(p);
  assert(Math.hypot(p.x-x,p.z-z)>reach,'Did not reach the far side of '+href);
  const before=distance;
  follow(entry);
  assert(distance-before<limit,'Walked out of the area before returning to '+href);
}
const requested=process.argv.slice(2).filter(s=>!s.startsWith('--'));
const pages=catalogue.pages.filter(page=>!requested.length||requested.includes(page.id));
assert(pages.length,'Unknown page name');
let shots=0,walkable=0,entries=0,rooms=0,streetViews=0;
try{
  if(process.argv.includes('--all'))checkGraph();
  for(const page of pages){
    const items=catalogue.walks.filter(e=>e.site===page);
    if(page.id==='brewery')shopThresholds();
    if(page.id==='changle')marketSteps();
    if(page.id==='wards')wardApproaches();
    adjoiningViews(page);
    leaveAisle(page);
    for(const [id,room]of catalogue.rooms)if(room.main.site===page){
      doors(id);
      walkable+=cameras(id);
      shots+=room.items.length;
      rooms++;
    }
    for(const e of catalogue.routes.values())if(e.site===page&&(e.view||e.up===catalogue.night)){
      if(e.up===catalogue.night){
        const lens=cityPresets[e.index];
        if(!lens.onFoot){
          assert(!e.goal,'Aerial view offered as a walking stop '+e.href);
          continue;
        }
        p.set(...lens.view);
        takeOver(e.goal,e.href);
        streetViews++;
        continue;
      }
      if(e.goal?.ground){
        const [x,y,z]=e.view.view;
        p.set(x,e.view.foot?roadHeight(x,z)+1.91:y,z);
        takeOver(e.goal,e.href);
        streetViews++;
      }
      assert(e.goal&&tour.land(e.goal.place,true,e.goal),'Missing '+e.href);
      checkPoint(e.goal.point,'Landing at '+e.href);
    }
    const origin=items[0].area?access[items[0].area].from:items[0].goal.place.id;
    start(stops[origin].slice(0,2));
    for(const item of items)follow(item);
    // A narrow screen changes the actual position of the winch view.
    // Walk to the new point, then back to the landscape camera.
    const responsive=items.find(e=>e.area&&areas[e.area].presets[e.index]?.fit&&e.goal.ground);
    if(responsive){
      const aspect=camera.aspect;
      camera.aspect=.49;follow(responsive);
      camera.aspect=aspect;follow(responsive);
    }
    if(process.argv.includes('--all')){
      // Leave an aisle under manual control, including narrow seats and
      // a long return that streams a building in on the way back.
      for(const [id,origin,heading,metres] of [
        ['stage',stops.stage.slice(0,2),5.594,44],
        ['west',stops.west.slice(0,2),1.993,65],
        ['seasons',access.seasons.path.at(-1),3.926,16]
      ]){
        const home=items.find(e=>e.href==='#city/'+id);
        if(!home)continue;
        start(origin);
        for(let j=0;j<metres/.422;j++){
          if(j%2===0)world.sync(p);
          const x=p.x,z=p.z,a=heading+.32*Math.sin(j*.146);
          world.walk(p,.422*Math.sin(a),.422*Math.cos(a));
          const d=Math.hypot(p.x-x,p.z-z);
          steps++;distance+=d;
          if(d<.002)break;
        }
        world.sync(p);
        assert(Math.hypot(p.x-origin[0],p.z-origin[1])>4,'Did not leave '+id);
        follow(home);
      }
    }
    entries+=items.length;
    console.log(page.name,items.length,'guided visits,',round(distance),'m total');
    if(global.gc&&process.memoryUsage().rss>980*1048576)global.gc();
  }
  console.log({rooms,shots,walkable,streetViews,entries,steps,metres:round(distance)});
}finally{world.dispose()}
