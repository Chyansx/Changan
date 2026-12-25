// Plan in metres, origin at the first stair landing. +Z points towards the terrace.
// The chamber has its own survey. Its location on the city grid is unknown.
const taijiPlan={
  eye:1.62,half:12.22,aisle:22.72,wall:28.84,head:20.86,soffit:22.92,
  rows:[-5.22,5.46,17.98,30.5,43.02,55.54],
  window:[-11.48,-5.22,5.46,17.98,30.5,43.02,55.54],
  porch:55.54,apron:69.74,back:-29.88,sideEnd:-11.48,
  carpet:2,end:65.91,step:.16,
  flights:[
    {z:0,y:1.76,n:11,run:.426,half:6.2},
    {z:-10.26,y:2.72,n:6,run:.462,half:4.85},
    {z:-17.42,y:3.68,n:6,run:.438,half:4.26}
  ],
  edge:{face:56.946,side:20.89,half:41.81,count:3,run:.445,rise:.18,balcony:38.26},
  throne:-26.81,screen:-28.3,top:3.68,
  // The panel seam runs inside the braid, at a fixed distance from the piping.
  cushion:{half:1.222,depth:.606,radius:.126,offset:-.099,seam:.108},
  // Shared limits of the aperture, baffles and upper floor cut-out.
  lantern:{
    z:-22.665,width:7.735,depth:10.621,top:27.566,
    get edge(){return this.z+this.depth/2+.16;},
    get soffit(){return this.top+.088;}
  },
  // Four drops across the opening with an uninterrupted passage in the centre.
  entry:{z:53.74,inside:3.07,width:2.57,gap:.175,y:.28,high:11.83},
  rail:8.61,stage:6.52
};

// The landing below the broad stair is visible from both ends of the run.
// Only this part of the outer precinct is located by the interior survey.
const taijiCourt={
  steps:57,rise:.18,run:.58,half:18.64,foot:102.22,level:-10.26,
  island:26.44,basin:33.92,bank:109.38,passage:7.13,
  flags:[[23.512,107.74],[19.85,124.827],[9.871,132.05]],
  water:-10.802,landing:155.24,
  bridge:{count:17,run:.474,rise:.18,gate:209.61},
  get bridgeEnd(){return this.landing+this.bridge.count*this.bridge.run;},
  get bridgeTop(){return this.level+this.bridge.count*this.bridge.rise;},
  lights:[[8.13,105.84],[4.19,110.971],[4.23,118.036],[4.34,125.72],[4.53,131.74]],
  get throat(){return this.bank+Math.sqrt(this.island**2-this.passage**2);}
};

// Each return is a single low wall. The stone courses and the walking
// boundary share its centreline, including the flare at the foot.
const taijiBalustrades=(()=>{
  const {flights,rail,stage,back}=taijiPlan;
  const wall=(first,last,end)=>{
    const heel=first?flights[first-1].y:0;
    const width=first?stage:rail,points=[];
    let level=heel+.192;
    for(let i=first;i<=last;i++){
      const {z,y,n,run}=flights[i];
      const base=z-.46,from=z+n*run+.86,top=y+(i?.634:.754);
      for(let j=0;j<=32;j++){
        const t=j/32,e=t*t*(3-2*t);
        const rise=t+.22*(e-t);
        let high=level+(top-level)*rise+.056*Math.sin(2*Math.PI*t);
        if(i===1)high=level+(top-level)*(1.48*t-.48*t*t);
        if(i===2)high=top-.524*(1-t)*(1-t);
        const x=width+(i===first?(i?.18:1.04)*(1-e)**1.37:0);
        points.push([from+(base-from)*t,x,high]);
      }
      level=top;
    }
    if(first>0){
      // Ease the two upper runs into a single cap across the landing.
      const [z0,x0,h0]=points[32],[z1,x1,h1]=points[33];
      const between=[];
      for(let j=1;j<10;j++){
        const u=j/10;
        between.push([z0+(z1-z0)*u,x0+(x1-x0)*u,h0+(h1-h0)*u]);
      }
      points.splice(33,0,...between);
    }
    points.push([end,width,level]);
    return {points,heel,width};
  };
  return [wall(0,0,-8.77),wall(1,2,back)];
})();

const taijiLamps=taijiPlan.rows.flatMap((z,i)=>[-1,1].map(side=>
  [side*taijiPlan.half,z+(i===5?-2.104:2.079)]));

const taijiDrapes=(()=>{
  const {rows,half,aisle,head,entry:a}=taijiPlan,panels=[];
  for(const s of [-1,1]){
    for(const i of [0,1]){
      const x=a.inside+a.width/2+(a.width+a.gap)*i;
      panels.push([s*x,a.z,0,a.width,a.y,a.high,0]);
    }
    for(let i=0;i<rows.length-1;i++){
      const z=(rows[i]+rows[i+1])/2;
      if(i!==3){
        const porch=i===4;
        const w=i===0?2.692:porch?4.364:4.162;
        panels.push([s*half,z,-s*Math.PI/2,w,porch?1.071:2.217,porch?11.796:head-.42,1]);
      }
      if(i===3||i===4)panels.push([s*aisle,z,-s*Math.PI/2,4.323,.412,11.68,1]);
    }
  }
  return panels;
})();

const taijiFinish={
  gilt:39,bronze:40,china:41,celadon:42,lacquer:43,plaster:44,ashlar:45,
  lamp:46,oak:47,ebony:48,pavement:49,stoneWhite:50,iron:51,paper:52,
  gauze:53,glass:54,glaze:55,cord:56,wallBlue:57,polychrome:58,
  inlay:59,velvet:60,reed:61,damaskSilk:62,openwork:63,runner:64,
  copper:65,amber:66,burnished:67,sandal:68,quilt:69,porphyry:71,stoneStep:72,standard:73,roofSlate:74,skyWall:75,inscription:76,
  rosewood:77,handrail:78,nephrite:79,chased:80,veneer:81,repousse:82
};

// Keep the material IDs stable. Only the program used by each batch
// changes. The unlisted finishes are the paved and plastered surfaces.
const taijiFamily=(()=>{
  const m=taijiFinish;
  const families=[
    [m.inscription,m.rosewood,m.handrail,m.veneer,m.repousse,
      m.gilt,m.inlay,m.bronze,m.chased,m.burnished,m.copper,m.iron,
      m.lacquer,m.oak,m.ebony,m.sandal,m.polychrome,m.reed],
    [m.nephrite,m.celadon,m.china,m.amber,m.paper,m.glass,m.lamp,m.glaze,m.skyWall,m.roofSlate],
    [m.runner,m.gauze,m.damaskSilk,m.standard,m.velvet,m.quilt,m.cord]
  ];
  const index=new Map();
  families.forEach((modes,i)=>modes.forEach(mode=>index.set(mode,i)));
  return mode=>index.get(mode)??families.length;
})();

const taijiPaint={
  red:0x89332d,oxide:0x712529,vermilion:0xad4333,umber:0x482325,
  leaf:0xd9ad65,wire:0xeac88b,ochre:0xbc8848,brass:0x946335,
  bronze:0x714431,patina:0x39716a,ink:0x253137,pine:0x35505a,
  stone:0x969493,ivory:0xd9cdb5,clay:0xc2ad93,verdigris:0x376f6d,
  cinnabar:0xa23233,madder:0x8c2936,wine:0x682130,teak:0x603329,
  ebony:0x402827,paper:0xffdd9d,jade:0x519385
};
