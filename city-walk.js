// Surveyed departure points. These are wayfinding aids only: the walker's
// footprint and height are resolved against the live model.
const cityWalkStops={
  core:[0,-158,0,.132],
  mingde:[0,CHANGAN.southGate+66,0,.206],
  south:[0,845,0,.108],
  willows:[522,outerCity.boulevard,Math.PI*.5,.151],
  axis:[0,65,0,.39],
  barge:[0,CHANGAN.barge+35,0,.347],
  tianshu:[0,-66,Math.PI,.44],
  changle:[CHANGAN.marketX,58,0,.12],
  station:[outerCity.inner,23,.148,.248],
  stage:[245,49,0,.139],
  canal:[422,64,0,.099],
  east:[793,37,0,.26],
  lake:[959,866,0,.109],
  quchi:[779,1016,0,.289],
  seasons:[992,1003,0,.079],
  brewery:[-458,129,-.79,.347],
  honglu:[-252,191,0,.17],
  west:[-792,62,0,.309],
  port:[-453,-119,0,.062],
  westtower:[-793,733,0,.33],
  dali:[-464,-373,-.133,.285],
  archive:[-451,-587,Math.PI,.304],
  gate:[0,-170,0,.263],
  terrace:[0,CHANGAN.platform,0,.367],
  palace:[0,CHANGAN.palace+56,0,.532],
  westlight:[-464,-305,-.544,.556],
  eastlight:[232,-382,0,.664],
  garden:[-140,-766,0,.108],
  easttower:[793,-766,0,.315],
  temple:[-98,411,0,.137],
  yuheng:[448,-138,0,.284],
  yuan:[outerCity.crossing,-155,-.743,.426]
};

function cityWalkHeight(x,z,plan=outerCity){
  const {bridges,ramps,ramp,south}=plan;
  const fraction=t=>Math.max(0,Math.min(1,t));
  if(Math.abs(x)<=16&&z<=CHANGAN.firstLampZ&&z>=CHANGAN.palace+30)
    return gateFloor(z-CHANGAN.palaceGate);
  if(z>=south+mingdeDeck.north&&z<=south+mingdeDeck.south&&Math.abs(x)<=mingdeDeck.width*.5)
    return mingdeDeck.height;
  for(const [cx,a,b,h,w,end] of ramps){
    if(Math.abs(x-cx)>w*.5||z<Math.min(a,end)||z>Math.max(a,end))continue;
    return h*fraction((z-a)/(b-a));
  }
  for(const [a,b,A,B,width] of bridges){
    const across=a===A?Math.abs(x-a):Math.abs(z-b);
    if(across>width*.5)continue;
    const distance=a===A?Math.max(b-z,z-B):Math.max(a-x,x-A);
    if(distance<=ramp)return 1.05*fraction(1-distance/ramp);
  }
  return 0;
}

// Both street routing and the short detour around nearby furniture need
// the cheapest next turn. Keep that choice logarithmic on long walks.
function cityFrontier(){
  const heap=[];
  function add(value,priority){
    let i=heap.length;
    while(i){
      const up=(i-1)>>1;
      if(heap[up].priority<=priority)break;
      heap[i]=heap[up];i=up;
    }
    heap[i]={value,priority};
  }
  function take(){
    const {value}=heap[0],last=heap.pop();
    if(heap.length){
      let i=0;
      while(i*2+1<heap.length){
        let j=i*2+1;
        if(j+1<heap.length&&heap[j+1].priority<heap[j].priority)j++;
        if(heap[j].priority>=last.priority)break;
        heap[i]=heap[j];i=j;
      }
      heap[i]=last;
    }
    return value;
  }
  return {add,take,get size(){return heap.length}};
}

function createCityStreets(plan,paths=[]){
  const {hypot,abs,round,min,max,floor}=Math;
  const streets=plan.segments.filter(s=>s.walk);
  const vertices=new Map(),edges=[],lines=[];
  // A short aisle only needs the landings in its own cells. Keep all
  // storeys in the same stack and use the exact line test after lookup.
  const cells=new Map(),size=16,key=(i,j)=>i*65536+j;
  function* junctions({x,z,dx,dz}){
    const i0=floor((min(x,x+dx)-.0006)/size),i1=floor((max(x,x+dx)+.0006)/size);
    const j0=floor((min(z,z+dz)-.0006)/size),j1=floor((max(z,z+dz)+.0006)/size);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
      const group=cells.get(key(i,j));
      if(group)yield* group;
    }
  }
  function vertex(x,z,y=cityWalkHeight(x,z,plan)){
    const name=round(x*1000)+','+round(z*1000);
    let stack=vertices.get(name);
    if(!stack){
      vertices.set(name,stack=[]);
      const id=key(floor(x/size),floor(z/size));
      if(!cells.has(id))cells.set(id,[]);
      cells.get(id).push(stack);
    }
    // Endpoints are shared only on the same storey. Six pairs of flights
    // on the tower have identical X and Z coordinates.
    const previous=stack.find(n=>abs(n.y-y)<.34);
    if(previous)return previous;
    const p={x,z,y,links:new Set()};
    stack.push(p);
    return p;
  }
  function edge(a,b,road){
    if(a===b||a.links.has(b))return;
    const dx=b.x-a.x,dz=b.z-a.z,lengthSq=dx*dx+dz*dz;
    if(lengthSq<1e-8)return;
    edges.push({x:a.x,z:a.z,dx,dz,lengthSq,a,b,road});
    a.links.add(b);b.links.add(a);
  }
  function onLine(s,p){
    const t=streetProjection(s,p.x,p.z);
    if(abs(s.x+s.dx*t-p.x)<.0006&&abs(s.z+s.dz*t-p.z)<.0006)return t;
  }
  // The actual entrances can start part-way along a main road. Include
  // every such junction, so a route need not double back to a map marker.
  for(const [x,z] of Object.values(cityWalkStops))vertex(x,z);
  for(const path of paths){
    let a;
    for(const [x,z,y] of path){
      const b=vertex(x,z,y);
      if(a&&a!==b){
        const dx=b.x-a.x,dz=b.z-a.z;
        lines.push({x:a.x,z:a.z,dx,dz,lengthSq:dx*dx+dz*dz,a,b});
      }
      a=b;
    }
  }
  // Aisles cross halfway through a court as often as streets do.
  // Sweep the overlapping spans once. A bridge above another path is
  // a different storey, even when both go through the same plan point.
  const spans=[...streets,...lines].map(s=>({
    s,left:min(s.x,s.x+s.dx),right:max(s.x,s.x+s.dx),
    back:min(s.z,s.z+s.dz),front:max(s.z,s.z+s.dz)
  })).sort((a,b)=>a.left-b.left);
  for(let i=0;i<spans.length;i++){
    const {s:a,right,back,front}=spans[i];
    for(let j=i+1;j<spans.length&&spans[j].left<=right;j++){
      const {s:b,back:B,front:F}=spans[j];
      if(back>F||front<B)continue;
      const det=a.dx*b.dz-b.dx*a.dz;
      if(abs(det)<1e-8)continue;
      const dx=b.x-a.x,dz=b.z-a.z;
      const t=(dx*b.dz-dz*b.dx)/det,u=(dx*a.dz-dz*a.dx)/det;
      if(t<0||t>1||u<0||u>1)continue;
      const x=a.x+a.dx*t,z=a.z+a.dz*t;
      if(a.walk&&b.walk){vertex(x,z);continue}
      // An endpoint is already registered. Resolve only true crossings
      // whose two measured profiles agree to within one shallow step.
      if(t<.0001||t>.9999||u<.0001||u>.9999)continue;
      const h=a.walk?cityWalkHeight(x,z,plan):a.a.y+(a.b.y-a.a.y)*t;
      const H=b.walk?cityWalkHeight(x,z,plan):b.a.y+(b.b.y-b.a.y)*u;
      if(abs(h-H)<.25)vertex(x,z,(h+H)*.5);
    }
  }
  for(const s of streets){
    const values=[0,1];
    for(const stack of junctions(s)){
      const t=onLine(s,stack[0]);
      if(t!=null)values.push(t);
    }
    let prev;
    for(const t of values.sort((a,b)=>a-b)){
      const p=vertex(s.x+t*s.dx,s.z+t*s.dz);
      if(prev)edge(prev,p,true);
      prev=p;
    }
  }
  for(const s of lines){
    const {a,b}=s,via=[];
    // Some paths share only part of an aisle.
    if(s.lengthSq>1e-8)for(const stack of junctions(s)){
      const t=onLine(s,stack[0]);
      if(t==null||t<.0001||t>.9999)continue;
      const p=stack.find(n=>abs(n.y-(a.y+(b.y-a.y)*t))<.25);
      if(p)via.push({t,p});
    }
    let prev=a;
    for(const {p} of via.sort((u,v)=>u.t-v.t)){edge(prev,p,false);prev=p}
    edge(prev,b,false);
  }
  function project(s,x,z,y){
    const t=streetProjection(s,x,z),X=s.x+s.dx*t,Z=s.z+s.dz*t;
    const Y=s.road?cityWalkHeight(X,Z,plan):s.a.y+(s.b.y-s.a.y)*t;
    const score=(X-x)**2+(Z-z)**2+(y==null?0:4*(y-Y)**2);
    return {x:X,y:Y,z:Z,score,s,t};
  }
  function outside(s,x,z,reach){
    const u=x-s.x,v=z-s.z;
    return u>reach&&u-s.dx>reach||u< -reach&&u-s.dx< -reach||
      v>reach&&v-s.dz>reach||v< -reach&&v-s.dz< -reach;
  }
  function nearest(x,z,y){
    let best,reach=Infinity;
    for(const s of edges){
      if(y==null&&!s.road||outside(s,x,z,reach))continue;
      const p=project(s,x,z,y);
      if(!best||p.score<best.score){best=p;reach=Math.sqrt(p.score)}
      if(p.score<1e-10)break;
    }
    return best;
  }
  function clean(points){
    const out=[];
    let d=0;
    for(const {x,y,z} of points){
      const p=out.at(-1);
      if(p){
        const gap=hypot(x-p.x,z-p.z);
        if(gap<.0001)continue;
        d+=gap;
      }
      out.push({x,z,y,d});
    }
    return out;
  }
  function follow(approach,to){
    const from=approach.at(-1);
    if(from.s===to.s)return clean([...approach,to]);
    const distances=new Map([[from,0]]),parents=new Map(),open=cityFrontier(),closed=new Set();
    open.add(from,0);
    const link=(a,b)=>{
      const d=distances.get(a)+hypot(b.x-a.x,b.z-a.z);
      if(d>=(distances.get(b)??Infinity))return;
      distances.set(b,d);parents.set(b,a);
      open.add(b,d+hypot(b.x-to.x,b.z-to.z));
    };
    while(open.size){
      const v=open.take();
      if(v===to)break;
      if(closed.has(v))continue;
      closed.add(v);
      if(v===from){
        link(v,v.s.a);link(v,v.s.b);
      }else{
        if(v===to.s.a||v===to.s.b)link(v,to);
        for(const n of v.links)link(v,n);
      }
    }
    if(!distances.has(to))return null;
    const path=[];
    for(let n=to;n!==from;n=parents.get(n))path.push(n);
    return clean([...approach,...path.reverse()]);
  }
  function route(x,z,X,Z,y,Y){
    const from=nearest(x,z,y),to=nearest(X,Z,Y);
    return follow([{x,z,y:y??from.y},from],to);
  }
  function approaches(p,count=40,ceiling=Infinity,range=Infinity,minimum=-Infinity){
    const ranked=[];
    let reach=range;
    for(const s of edges){
      // The nearest eligible projection sets an upper bound for the
      // whole search, including when a flight crosses above the street.
      if(outside(s,p.x,p.z,reach))continue;
      const a=project(s,p.x,p.z,p.y);
      if(a.y<minimum||a.y>ceiling+.23||(a.x-p.x)**2+(a.z-p.z)**2>range*range)continue;
      ranked.push(a);
      reach=min(reach,Math.sqrt(a.score)+52);
    }
    ranked.sort((a,b)=>a.score-b.score);
    const near=[];
    for(const a of ranked){
      if(near.length&&(a.score>(Math.sqrt(near[0].score)+52)**2||near.length>=count))break;
      if(near.some(b=>hypot(b.x-a.x,b.y-a.y,b.z-a.z)<.23))continue;
      near.push(a);
    }
    return near;
  }
  function* directions(p,goal,floor,direct=true){
    const to=nearest(...goal);
    if(!to||to.score>.2)return null;
    const search={until:performance.now()+4,line:(a,b)=>cityProbeSteps(floor,a,b,search)};
    // A viewpoint can be a step away on the same platform even if
    // separate surveyed routes lead up to it. Check the actual surface
    // before snapping either visitor to an aisle. A failed attempt on
    // newly loaded geometry must take the measured route on retry.
    if(direct&&hypot(p.x-to.x,p.z-to.z)<22){
      if(yield* search.line(p,to))return clean([p,to]);
      const back=yield* cityRetrace(floor,p,to,search.line);
      if(back)return clean(back);
    }
    const near=approaches(p);
    if(near[0].score<1e-8)return follow([near[0]],to);
    const approach=yield* cityJoinPath(floor,p,near,project,search);
    return approach&&follow(approach,to);
  }
  return {nearest,approaches,route,directions,streets,edges};
}

// A level query alone also accepts the tops of lamps and balustrades.
// When dropping from a free lens, approach its XZ from a known aisle.
// Keep the last supported point before an actual obstacle. The same
// segment test is used in reverse by the street guide.
function cityFootLine(floor,a,b,end,ceiling=Infinity){
  // Landing needs the last safe foot position in the current frame.
  return cityProbeSteps(floor,a,b,null,end,ceiling).next().value;
}
function* cityProbeSteps(floor,a,b,search,end,ceiling=Infinity){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
  if(!end&&Math.abs(a.y-b.y)>d*1.18+.39)return false;
  const n=Math.max(1,Math.ceil(d/.045));
  let y=a.y;
  for(let j=1;j<=n;j++){
    if(search&&j%8===1&&performance.now()>=search.until){
      yield;search.until=performance.now()+4;
    }
    const x=a.x+dx*j/n,z=a.z+dz*j/n;
    y=floor.level(x,z,y,false,null,ceiling);
    if(!Number.isFinite(y))return false;
    if(end){end.x=x;end.z=z;end.y=y}
  }
  return Math.abs(y-b.y)<.38;
}

// A step made while sliding around a round post may graze its edge
// when sampled in reverse at a different stride. Try a small bend to
// either side of that single step, on real tread with body clearance.
function* cityStepBend(floor,a,b,clear){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
  if(d<.001||d>.063)return null;
  for(const side of [.035,-.035,.067,-.067]){
    const x=a.x+dx*.5+dz*side/d,z=a.z+dz*.5-dx*side/d;
    const y=floor.level(x,z,a.y);
    if(!Number.isFinite(y))continue;
    const p={x,z,y};
    if((yield* clear(a,p))&&(yield* clear(p,b)))return p;
  }
  return null;
}

// When walking back to a nearby view, the closest aisle might loop
// around the whole pavilion. Look for the destination in recent steps
// first. A lap, a different storey or a break in the trail is not a
// shortcut. No position is replayed without testing current geometry.
function* cityRetrace(floor,origin,to,clear){
  const {hypot,abs}=Math;
  const trail=[origin],path=[origin];
  const limit=1.6*hypot(origin.x-to.x,origin.z-to.z)+2;
  let walked=0,last=0,best=2;
  for(const p of floor.footprints()){
    const prev=trail.at(-1),d=hypot(p.x-prev.x,p.z-prev.z);
    walked+=d;
    if(d>.1||walked>limit)break;
    // A doorway can trigger a fresh plan midway through this very
    // return. Cut off the round trip already completed at the threshold.
    if(walked>.25&&hypot(p.x-origin.x,p.z-origin.z,p.y-origin.y)<.08){
      trail.length=1;walked=last=0;best=2;
    }
    trail.push(p);
    const gap=hypot(p.x-to.x,p.z-to.z);
    if(gap>=best||abs(p.y-to.y)>.38)continue;
    best=gap;last=trail.length-1;
    if(gap<=.001)break;
  }
  if(!last)return null;
  if(best>.001)last++;
  trail[last]=to;
  // Keep a turn only when the chord would leave the walkable surface.
  // Split at the widest bend instead of retesting every pair of steps.
  function* join(i,j){
    const a=trail[i],b=trail[j];
    if((i||j!==last)&&(yield* clear(a,b))){path.push(b);return true}
    if(j===i+1){
      const bend=yield* cityStepBend(floor,a,b,clear);
      if(!bend)return false;
      path.push(bend,b);
      return true;
    }
    const dx=b.x-a.x,dz=b.z-a.z;
    let split=Math.floor((i+j)/2),offset=.001*hypot(dx,dz);
    for(let k=i+1;k<j;k++){
      const p=trail[k],side=abs((p.x-a.x)*dz-(p.z-a.z)*dx);
      if(side>offset){offset=side;split=k}
    }
    return (yield* join(i,split))&&(yield* join(split,j));
  }
  return (yield* join(0,last))?path:null;
}

// When a visitor leaves an aisle, find a physical way back to it. Test a
// straight connection first. A local search can round the edge of a counter
// or a screen. It yields between batches for camera input and cancellation.
function* cityJoinPath(floor,origin,goals,project,search){
  const {hypot,min,ceil,round}=Math;
  const clear=search.line;
  for(const g of goals){
    if(yield* clear(origin,g))return [origin,g];
  }
  // A projection can be on the other side of a railing. Allow a nearby
  // junction farther along the same aisle after rounding the corner.
  function* connect(p,reach){
    for(const g of goals){
      if(hypot(p.x-g.x,p.z-g.z)>reach+min(28,p.d))continue;
      const q=project(g.s,p.x,p.z,p.y);
      if(q.score<reach*reach&&(yield* clear(p,q)))return q;
    }
  }
  function* approach(v,g){
    const line=[g];
    for(let a=v;a;a=a.parent)line.push(a);
    const path=[origin];
    // Shortcuts are legal only where the same visitor can walk the chord.
    for(let i=line.length-1;i>0;){
      let k=i-1;
      for(let j=0;j<k;j++)if(yield* clear(line[i],line[j])){k=j;break}
      path.push(line[k]);i=k;
    }
    return path;
  }
  // Prefer a known exit from a narrow gap. Keep corners only where a
  // straight return is obstructed, then rejoin the nearest surveyed aisle.
  let previous=origin,corner=origin,d=0,probe=0;
  for(const foot of floor.footprints()){
    const gap=hypot(foot.x-previous.x,foot.z-previous.z);
    if(gap>.1)break;
    if(yield* clear(previous,foot)){
      d+=gap;
      if(hypot(foot.x-corner.x,foot.z-corner.z)>.65||!(yield* clear(corner,foot)))corner=previous;
    }else{
      const bend=yield* cityStepBend(floor,previous,foot,clear);
      if(!bend)break;
      d+=hypot(bend.x-previous.x,bend.z-previous.z);
      corner={...bend,d,parent:previous};
      d+=hypot(bend.x-foot.x,bend.z-foot.z);
    }
    previous={...foot,d,parent:corner};
    if(d<probe)continue;
    probe=d+.37;
    const g=yield* connect(previous,2.4);
    if(g)return yield* approach(previous,g);
  }
  // A small grid first gets the visitor out from behind a post or a
  // narrow counter. A separate coarser pass can round an entire building.
  for(const [grid,budget] of [[.27,950],[.035,3800],[.61,3400],[1.46,4600]]){
    const open=cityFrontier(),cost=new Map();
    const key=(i,j,y)=>(i*4096+j)*1024+round(y*2);
    function offer(i,j,x,z,y,d,parent){
      const id=key(i,j,y);
      if((cost.get(id)??Infinity)<=d)return;
      cost.set(id,d);
      let best=Infinity;
      for(const g of goals)best=min(best,(x-g.x)**2+(z-g.z)**2+(y-g.y)**2);
      open.add({i,j,x,z,y,d,parent,id},d+1.18*Math.sqrt(best));
    }
    offer(0,0,origin.x,origin.z,origin.y,0,null);
    if(previous!==origin){
      const i=round((previous.x-origin.x)/grid),j=round((previous.z-origin.z)/grid);
      const x=origin.x+i*grid,z=origin.z+j*grid;
      const y=floor.level(x,z,previous.y);
      if(Number.isFinite(y)&&(yield* clear(previous,{x,y,z})))
        offer(i,j,x,z,y,previous.d+hypot(x-previous.x,z-previous.z),previous);
    }
    for(let n=0;n<budget&&open.size;n++){
      if(performance.now()>=search.until){yield;search.until=performance.now()+4}
      const v=open.take();
      if(v.d>cost.get(v.id))continue;
      const g=yield* connect(v,grid*2+1.35);
      if(g)return yield* approach(v,g);
      for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++){
        if(!(u||w))continue;
        const i=v.i+u,j=v.j+w,x=origin.x+i*grid,z=origin.z+j*grid;
        const d=v.d+grid*(u&&w?Math.SQRT2:1);
        if((cost.get(key(i,j,v.y))??Infinity)<=d)continue;
        const m=ceil((d-v.d)/.069);
        let y=v.y;
        for(let k=1;k<=m;k++){
          y=floor.level(v.x+(x-v.x)*k/m,v.z+(z-v.z)*k/m,y);
          if(!Number.isFinite(y))break;
        }
        if(Number.isFinite(y))offer(i,j,x,z,y,d,v);
      }
    }
  }
  return null;
}
