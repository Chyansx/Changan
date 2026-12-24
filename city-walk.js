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
  if(z>=south-25.5&&Math.abs(x)<12)return .32*fraction((11.7-Math.abs(x))/1.2);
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

function createCityStreets(plan,paths=[]){
  const {hypot,abs,round}=Math;
  const streets=plan.segments.filter(s=>s.walk);
  const vertices=new Map(),edges=[],lines=[];
  function vertex(x,z,y=cityWalkHeight(x,z,plan)){
    const key=round(x*1000)+','+round(z*1000);
    let stack=vertices.get(key);
    if(!stack)vertices.set(key,stack=[]);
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
  const cuts=new Map(streets.map(s=>[s,[0,1]]));
  for(let i=0;i<streets.length;i++)for(let j=0;j<i;j++){
    const a=streets[i],b=streets[j],det=a.dx*b.dz-b.dx*a.dz;
    if(!det)continue;
    const x=b.x-a.x,z=b.z-a.z;
    const t=(x*b.dz-z*b.dx)/det,u=(x*a.dz-z*a.dx)/det;
    if(t<0||t>1||u<0||u>1)continue;
    cuts.get(a).push(t);cuts.get(b).push(u);
  }
  function onLine(s,p){
    const t=streetProjection(s,p.x,p.z);
    if(abs(s.x+s.dx*t-p.x)<.0006&&abs(s.z+s.dz*t-p.z)<.0006)return t;
  }
  // The actual entrances can start part-way along a main road. Include
  // every such junction, so a route need not double back to a map marker.
  for(const [x,z] of Object.values(cityWalkStops))vertex(x,z);
  for(const path of paths)lines.push(path.map(([x,z,y])=>vertex(x,z,y)));
  for(const [s,values] of cuts){
    for(const stack of vertices.values()){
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
  for(const line of lines)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    if(a===b)continue;
    const dx=b.x-a.x,dz=b.z-a.z,lengthSq=dx*dx+dz*dz;
    const s={x:a.x,z:a.z,dx,dz,lengthSq},via=[];
    // Older paths can share only part of an aisle. A junction needs an
    // actual measured landing. Crossing lines alone cannot imply stairs.
    if(lengthSq>.25)for(const stack of vertices.values()){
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
  function nearest(x,z,y){
    let best;
    for(const s of edges){
      if(y==null&&!s.road)continue;
      const p=project(s,x,z,y);
      if(!best||p.score<best.score)best=p;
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
    const distances=new Map([[from,0]]),parents=new Map(),open=new Set([from]);
    const link=(a,b)=>{
      const d=distances.get(a)+hypot(b.x-a.x,b.z-a.z);
      if(d>=(distances.get(b)??Infinity))return;
      distances.set(b,d);parents.set(b,a);open.add(b);
    };
    while(open.size){
      let v;
      for(const n of open)if(!v||distances.get(n)<distances.get(v))v=n;
      if(v===to)break;
      open.delete(v);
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
  function* directions(p,goal,floor){
    const to=nearest(...goal);
    if(!to||to.score>.2)return null;
    const ranked=edges.map(s=>project(s,p.x,p.z,p.y)).sort((a,b)=>a.score-b.score);
    const near=[];
    for(const a of ranked){
      if(a.score>(Math.sqrt(ranked[0].score)+42)**2||near.length>=20)break;
      if(near.some(b=>hypot(b.x-a.x,b.y-a.y,b.z-a.z)<.23))continue;
      near.push(a);
    }
    const approach=yield* cityJoinPath(floor,p,near);
    return approach&&follow(approach,to);
  }
  return {nearest,route,directions,streets,edges};
}

// When a visitor leaves an aisle, find a physical way back to it. Test a
// straight connection first. A local search can round the edge of a counter
// or a screen. It yields between batches for camera input and cancellation.
function* cityJoinPath(floor,origin,goals){
  const {abs,hypot,min,max,ceil,round}=Math;
  const trace=(a,x,z)=>{
    const dx=x-a.x,dz=z-a.z,n=max(1,ceil(hypot(dx,dz)/.14));
    let y=a.y;
    for(let j=1;j<=n;j++){
      y=floor.level(a.x+dx*j/n,a.z+dz*j/n,y);
      if(!Number.isFinite(y))break;
    }
    return y;
  };
  function connection(v,reach){
    for(const g of goals){
      const d=hypot(v.x-g.x,v.z-g.z);
      if(d>reach||abs(v.y-g.y)>d*1.18+.63)continue;
      const y=trace(v,g.x,g.z);
      if(Number.isFinite(y)&&abs(y-g.y)<.6)return g;
    }
  }
  const start=connection(origin,90);
  if(start)return [origin,start];
  const grid=.54,open=[],cost=new Map();
  const estimate=p=>{
    let best=Infinity;
    for(const g of goals)best=min(best,hypot(p.x-g.x,p.z-g.z,p.y-g.y));
    return best;
  };
  function offer(i,j,x,z,y,d,parent){
    const key=(i*4096+j)*1024+round(y*2);
    if((cost.get(key)??Infinity)<=d)return;
    const p={i,j,x,z,y,d,parent,key};
    cost.set(key,d);
    p.priority=d+1.15*estimate(p);open.push(p);
  }
  offer(0,0,origin.x,origin.z,origin.y,0,null);
  let limit=performance.now()+5;
  for(let n=0;n<2600&&open.length;n++){
    if(performance.now()>limit){yield;limit=performance.now()+5}
    let best=0;
    for(let i=1;i<open.length;i++)if(open[i].priority<open[best].priority)best=i;
    const [v]=open.splice(best,1);
    if(v.d>cost.get(v.key))continue;
    const g=connection(v,3.6);
    if(g){
      const line=[g];
      for(let a=v;a;a=a.parent)line.push(a);
      // Skip redundant grid points only across a checked line of sight.
      const approach=[origin];
      for(let i=line.length-1;i>0;){
        let k=i-1;
        for(let j=0;j<k;j++){
          const a=line[j];
          if(abs(trace(line[i],a.x,a.z)-a.y)<.32){k=j;break}
        }
        approach.push(line[k]);i=k;
      }
      return approach;
    }
    for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++){
      if(!(u||w))continue;
      const i=v.i+u,j=v.j+w,x=origin.x+i*grid,z=origin.z+j*grid;
      const y=trace(v,x,z);
      if(Number.isFinite(y))offer(i,j,x,z,y,v.d+hypot(x-v.x,z-v.z),v);
    }
  }
  return null;
}
