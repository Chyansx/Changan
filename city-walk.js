// Street-level arrival points in the main city. Some sites are seen from
// the opposite bank. Their detailed interiors have separate local cameras.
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
  west:[-792,45,0,.309],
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
  // Match the fifteen steps outside the tribunal, then its courtyard.
  if(Math.abs(x+451)<8&&z<=-408&&z>=-449)return 6.26*fraction((-408.4-z)/17.1);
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

function createCityStreets(plan){
  const streets=plan.segments.filter(s=>s.walk);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  // Project into a union of actual strips, not a bounding box around a
  // whole district. At a junction either direction can be taken freely.
  function nearest(x,z,curbs=false){
    let best=Infinity,point;
    for(const s of streets){
      const t=streetProjection(s,x,z);
      let X=s.x+s.dx*t,Z=s.z+s.dz*t;
      if(curbs&&s.dx&&s.dz&&(t===0||t===1)){
        // Round the inside of a bend so forward motion slides between
        // neighbouring segments instead of catching on the end of a strip.
        const k=Math.min(1,s.half/Math.max(.0001,Math.hypot(x-X,z-Z)));
        X+=(x-X)*k;Z+=(z-Z)*k;
      }else if(curbs){
        const length=Math.sqrt(s.lengthSq);
        const side=clamp(((z-Z)*s.dx-(x-X)*s.dz)/length,-s.half,s.half);
        X-=side*s.dz/length;Z+=side*s.dx/length;
      }
      const d=(X-x)**2+(Z-z)**2;
      if(d<best){
        best=d;point={x:X,z:Z,s,t};
        if(d<1e-12)break;
      }
    }
    return point;
  }
  function move(pos,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.42));
    for(let i=0;i<n;i++){
      const p=nearest(pos.x+dx/n,pos.z+dz/n,true);
      pos.x=p.x;pos.z=p.z;
    }
  }
  // Break each road at the crossings once. Footbridges carry the street
  // elevation, so there are no fictitious connections to the canal below.
  const cuts=new Map(streets.map(s=>[s,[0,1]]));
  for(let i=0;i<streets.length;i++)for(let j=0;j<i;j++){
    const a=streets[i],b=streets[j],det=a.dx*b.dz-b.dx*a.dz;
    if(!det)continue;
    const x=b.x-a.x,z=b.z-a.z;
    const t=(x*b.dz-z*b.dx)/det,u=(x*a.dz-z*a.dx)/det;
    if(t<0||t>1||u<0||u>1)continue;
    cuts.get(a).push(t);cuts.get(b).push(u);
  }
  function route(x,z,X,Z){
    // Temporary start and end vertices let a walk start halfway along a
    // street. The next request cannot retain any of this walk's shortcuts.
    const from=nearest(x,z),to=nearest(X,Z),nodes=new Map();
    function vertex(x,z){
      const id=Math.round(x*1000)+','+Math.round(z*1000);
      if(!nodes.has(id))nodes.set(id,{x,z,links:new Set(),distance:Infinity});
      return nodes.get(id);
    }
    const start=vertex(from.x,from.z),target=vertex(to.x,to.z);
    for(const [s,values] of cuts){
      const times=values.slice();
      if(s===from.s)times.push(from.t);
      if(s===to.s)times.push(to.t);
      let prev;
      for(const t of times.sort((a,b)=>a-b)){
        const n=vertex(s.x+t*s.dx,s.z+t*s.dz);
        if(prev&&n!==prev){n.links.add(prev);prev.links.add(n)}
        prev=n;
      }
    }
    start.distance=0;
    const open=new Set([start]);
    while(open.size){
      let v;
      for(const n of open)if(!v||n.distance<v.distance)v=n;
      if(v===target)break;
      open.delete(v);
      for(const n of v.links){
        const d=v.distance+Math.hypot(v.x-n.x,v.z-n.z);
        if(d>=n.distance)continue;
        n.distance=d;n.prev=v;open.add(n);
      }
    }
    if(!Number.isFinite(target.distance))return null;
    const points=[],approach=Math.hypot(from.x-x,from.z-z);
    for(let n=target;n;n=n.prev)points.push({x:n.x,z:n.z,d:n.distance+approach});
    if(approach>.001)points.push({x,z,d:0});
    return points.reverse();
  }
  return {nearest,move,route,streets};
}
