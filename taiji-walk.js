// Smooth from the midpoint before the first nose to the midpoint after
// the last one. Solid obstacles, including posts and hems, are projected
// from the same geometry used for the contact bake.
function taijiLevel(x,z){
  const p=taijiPlan,c=taijiCourt,e=p.edge;
  const u=Math.abs(x),{min,max}=Math;
  const steps=(d,n,run)=>min(n,max(0,d/run+.5));
  if(z>c.foot){
    const a=z-c.bank;
    if(z>=c.throat){
      if(u>c.passage||z>c.bridge.gate)return NaN;
      const t=c.bridge;
      return c.level+t.rise*steps(z-c.landing,t.count,t.run);
    }
    if(x*x+a*a>c.island*c.island)return NaN;
    if(u>c.half)return c.level;
  }
  if(z>p.apron-.5*c.run&&u<=c.half)return -c.rise*steps(z-p.apron,c.steps,c.run);
  if(z>p.apron||z<p.back)return NaN;
  if(z>=e.face-.5*e.run){
    if(u>e.half)return NaN;
    return -e.rise*steps(min(u-e.side,z-e.face),e.count,e.run);
  }
  if(u>(z<40.283?e.balcony:e.half))return NaN;
  if(z<p.sideEnd&&u>p.stage)return NaN;
  let y=0;
  for(const [i,t]of p.flights.entries()){
    const limit=i?p.stage:p.rail;
    if(z>t.z+(t.n-.5)*t.run||u>limit)break;
    if(u>t.half&&z>=t.z-.417)return NaN;
    y+=p.step*steps(t.z+(t.n-1)*t.run-z,t.n,t.run);
  }
  return y;
}

const taijiViews=(()=>{
  const foot=(id,x,z,yaw,pitch,fov,speed,span)=>({
    id,view:[x,taijiLevel(x,z)+taijiPlan.eye,z,yaw,pitch,fov],speed,span
  });
  return [
    foot('hall',0,30.2,0,.0776,54,5.54,.758),
    foot('steps',6.681,8.471,.224,.107,52,3.19,.741),
    foot('seat',-1.296,-23.589,-.392,-.068,52,1.383,.783),
    foot('return',.127,-24.291,Math.PI,-.114,46,3.74,.741),
    {id:'stairhead',view:[0,5.09375,66.2,Math.PI,-.58236,57.4454],speed:1.81,
      x:[-3.31,3.31],z:[63.549,69.043],span:.931},
    foot('gallery',18.314,40.644,.964,.062,55,4.371,.782),
    foot('court',0,109.282,0,.105,68,6.217,1.033),
    {id:'palace',view:[62.419,47.353,172.37,.435,-.217,58.5],speed:8.24,
      x:[32,91],z:[136,192],span:.888}
  ];
})();
