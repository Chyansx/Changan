// A survey is mounted once in world metres, regardless of the URL used to
// reach it. Never infer a visitor's location from a room name. The two
// palace cameras use the same survey. The northern court and the entrance
// below the western quay are design choices, not surveyed map positions.
const citySites=(()=>{
  const sites=[],byId=new Map();
  function add(id,place,origin,extent,height,options={}){
    const [x,y,z]=origin,[left,back,right,front]=extent;
    const site={id,place,x,y,z,left,back,right,front,height,...options};
    const wing=site.overhang;
    site.frontAt=Y=>wing&&Y-y<wing.base?wing.start:front;
    site.cuts=site.door?[site.door]:[];
    if(wing)site.cuts.push([left-1,-100,wing.start,right+1,wing.base,front+1]);
    site.base=(X,Z)=>y+(site.bank?.(X-x,Z-z)??site.low??0);
    site.distance=({x:X,y:Y,z:Z})=>Math.max(-(site.margin?.(X-x,Z-z)??Infinity),
      Math.hypot(Math.max(x+left-X,0,X-x-right),Math.max(site.base(X,Z)-Y,0,Y-y-height),
        Math.max(z+back-Z,0,Z-z-site.frontAt(Y))));
    site.contains=(X,Z,Y)=>X>=x+left&&X<=x+right&&Z>=z+back&&Z<=z+site.frontAt(Y)&&
      (!site.margin||site.margin(X-x,Z-z)>=0);
    // Do not carry a hall's sky and suspended dust out onto the street.
    // These signed distances are in the same local metres as the lens.
    site.clearance=({x:u,y:h,z:v})=>Math.min(u-left,right-u,v-back,front-v,
      wing?Math.max(wing.start-v,h-wing.base):Infinity,
      height-h,site.margin?.(u,v)??Infinity,site.ceiling?.(u,h,v)??Infinity);
    site.enclosure=p=>{
      const t=Math.max(0,Math.min(1,site.clearance(p)/(site.fade??4.5)));
      return t*t*(3-2*t);
    };
    // Over an open bridge the street sky continues, while the pools of
    // lantern light extend onto the approach beyond the last pier.
    site.atmosphere=site.apron?p=>{
      const r=site.extent??22;
      const t=Math.max(0,Math.min(1,(r+site.clearance(p))/(r-site.apron)));
      return t*t*(3-2*t);
    }:site.enclosure;
    site.local=p=>p.set(p.x-x,p.y-y,p.z-z);
    site.global=p=>p.set(p.x+x,p.y+y,p.z+z);
    if(site.tunnel){
      const {start,end,width,slope,bottom,top}=site.tunnel;
      site.cuts.push([-width,bottom,start,width,top,end,slope]);
    }
    sites.push(site);byId.set(id,site);
    return site;
  }
  const axis=add('gate','gate',[0,0,CHANGAN.palaceGate],[-107,-300,107,94],149,{
    extent:60,apron:26,eye:1.88,entry:[0,90],low:palaceWharf.waterY,
    basin:palaceWharf.basin.map((v,i)=>i%2?v-CHANGAN.palaceGate:v),
    ground:(x,z)=>Math.abs(x)<6&&z> -209?gateFloor(z):-Infinity
  });
  byId.set('terrace',axis);
  const theatre=add('pavilion','stage',[245,1.09,-18],[-30.81,-28,30.81,31],27,{
    entry:[0,17],eye:1.69,extent:57,apron:14
  });
  // The pool ends under the four surrounding walks. Its waterline is
  // independent of the limit of the lodges and the hanging lights.
  theatre.basin=[-stageBanks.inner,stageBanks.north-theatre.z,stageBanks.inner,stageBanks.cross-theatre.z];
  add('quchi','quchi',[779,.025,936],[-48,-44,48,79],27,{entry:[0,68],eye:1.61});
  add('seasons','seasons',[992,1.192,947],[-23,-23,23,20],29,{entry:[0,17],eye:1.61});
  add('west','west',[-792,0,-30],[-31,-36,31,75],66,{
    entry:[0,70],eye:1.64,door:[-2,6.18,70.8,2,11,76]
  });
  // The far mountains of the standalone survey extended into the open
  // gallery of the arena. Leave a clear joint beyond its south eave at
  // Z 236.883. The same bound clips the rock, its collider and its LOD.
  const cliff=xuanduPlan.bounds.slice();
  cliff[1]=-104.66;
  add('xuandu','temple',[-98,xuanduPlan.level,342],cliff,58,{
    entry:[0,69],eye:xuanduPlan.eye,
    // The street at the foot of the northern cliff belongs to the
    // arena. The garden and the study sit more than nine metres above it.
    bank:(x,z)=>z< -51&&xuanduLand.hillDistance(x,z)<0?xuanduPlan.home.y:0
  });
  add('dali','dali',[-451,.035,-492],[-26,-29,26,110],59,{
    // The entrance is directly opposite the walk on the beacon terrace.
    extent:36,entry:[0,103],eye:1.685,ground:(x,z)=>Math.abs(x)<12&&z>=19?daliLevel(z):0
  });
  add('archive','archive',[-451,0,-552],[-31,-31,31,31],44,{
    // The corners of the enclosing box are streets beside the drum.
    margin:(x,z)=>31.28-Math.hypot(x,z),
    entry:[26,0],eye:1.672,door:[26.94,5.61,-1.78,31.1,9.63,1.78]
  });
  add('chongming','dali',[-510,.05,-500],[-31.5,-31,31.5,75.1],60,{
    entry:[0,70],eye:1.661,door:[-2.4,1.11,71,2.4,5.62,75.3],
    // The tall octagon and the two lower flights under the stepped eaves.
    ceiling:(x,y,z)=>Math.max(
      Math.min(30-Math.abs(x),30-Math.abs(z),.707107*(43.41-Math.abs(x)-Math.abs(z)),59-y),
      Math.min(19.3-Math.abs(x),z,Math.max(Math.min(40.9-z,31-y),21-y)))
  });
  add('jingwei','dali',[-405,.04,-468],[-14,-25.2,14,23.2],13,{
    entry:[0,19],eye:1.602,door:[-1.95,0,19.68,1.95,4.24,23.34]
  });
  add('yanwu','honglu',[-170.43,1.784,182.083],[-25.8,-40.3,28,54.8],41,{
    low:-1.24,entry:[17.968,41.94],eye:1.635,door:[15.88,-1.232,42.05,19.96,3.92,48.1],
    overhang:{start:48,base:14.82},sideDoor:{side:-1,bay:1,recess:1.35}
  });
  add('fanwu','honglu',[-316,.036,154],[-16.1,-22.2,16.1,22.2],27,{
    entry:[0,19.46],eye:1.62,door:[-1.93,0,19.98,1.93,4.55,22.4]
  });
  add('omen','yuheng',[400,.025,-337],[-20.5,-20.5,20.5,20.5],18,{
    entry:[0,17],eye:1.42,door:[-1.66,0,17.85,1.66,3.99,20.64],fade:3
  });
  add('council','yuheng',[499,.024,-337],[-11.3,-15.1,11.3,20.1],19,{
    entry:[0,16],eye:1.54,door:[-1.86,1.628,17.15,1.86,5.15,20.2],fade:3.7
  });
  add('yuan','yuan',[448,49.73,-249],[-16.7,-16.7,16.7,16.7],39,{
    entry:[12.44,0],eye:1.63,door:[11.36,-.075,-1.21,16.94,3.88,1.21]
  });
  add('taiji','garden',[-268,11.1,-987],[-53,-89,53,217],86,{
    low:-10.27,entry:[0,205],eye:1.62,door:[-3.52,-7.2,206,3.52,.28,217.3],
    ground:taijiLevel
  });
  add('guishi','west',[-638,-53,-16],[-70,-91,45,36],46,{
    entry:[0,0],eye:1.62,door:[-2.26,-.02,2.5,2.26,4.21,9.1],ground:guishiFloor,
    tunnel:{start:9,end:33,width:2.6,slope:.637,bottom:-1.1,top:5.26}
  });
  const shaft=[-640.6,69,-635.4,75];
  function belowStreet(x,z,y){
    return y< -1||x>shaft[0]&&x<shaft[2]&&z>shaft[1]&&z<shaft[3];
  }
  // Only surfaces specified by the construction routines have a datum
  // away from street level. In particular the lake is not a solid floor.
  function datum(x,z,y,blocks){
    if(belowStreet(x,z,y)&&z> -10)return -Infinity;
    for(const site of sites){
      if(!site.contains(x,z,y)||y<site.y+(site.low??0)-2||y>site.y+site.height)continue;
      const ground=site.ground??blocks?.get(site)?.world.elevation;
      if(!ground)continue;
      const h=ground(x-site.x,z-site.z);
      if(Number.isFinite(h))return site.y+h;
    }
    if(y< -1)return -Infinity;
  }
  function roomAt(p){
    for(const s of sites){
      if(!s.contains(p.x,p.z,p.y)||p.y<s.base(p.x,p.z)-.4||p.y>s.y+s.height)continue;
      if(s.ceiling&&s.ceiling(p.x-s.x,p.y-s.y,p.z-s.z)<0)continue;
      if(s.id==='gate'){
        if(p.z> -256&&Math.abs(p.x)>24)continue;
        if(p.z< -273)return 'terrace';
      }
      return s.id;
    }
  }
  return {sites,byId,shaft,belowStreet,datum,roomAt};
})();
