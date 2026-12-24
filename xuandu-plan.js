// In the detail survey +Z points out of Heming Hall, towards the round gate.
// Heights are in metres above the front court. The same grading line holds
// the reverse of the mountain, the side houses and the city approaches.
const xuanduPlan={
  bounds:[-93,-107,75,73],level:1.21,scriptorium:65.539,
  hall:{x:0,z:0,front:10,back:-10,platform:1.36,run:3.36,opening:4.24},
  gate:{x:0,z:62.82,yaw:0,wall:24.6,clear:2.385},
  west:{x:-60.8,z:-42.19,yaw:-Math.PI/2,deck:.61,opening:1.95},
  court:{x:0,z:30.42,r:5.813},
  home:{x:-33.618,z:-89.485,yaw:-.24,y:9.24,deck:.612,entry:4.89,
    left:-12.72,right:11.76,front:3.34,back:-6.34,porch:7.98,study:-8.26},
  study:{dais:.39,edge:-1.616,column:2.252,centre:-2.821,depth:.946,half:1.316,top:.708,returnWidth:.084,
    screen:-4.325,disc:1.72,radius:.819,
    slit:{offset:.938,width:.221,back:.065,low:.527,high:2.738,mullion:.982}},
  hill:{x:-2.984,z:-100.537,y:9.24,yaw:-.103,
    centre:10.135,radius:6.281,stair:13.802,run:3.817,width:2.605,platform:1.766,
    bridge:{x:4.057,z:29.938,yaw:.01989,w:3.056,d:6.864,height:.184},
    beacon:{x:-12.245,z:15,top:1.047}},
  ascent:{x:-26.9,foot:-34.19,flight:14,count:4,tread:.333,landing:1.13,width:5.48},
  crossing:{x:-36.85,z:-24.71,width:6.14,depth:16.08},
  weir:{x:-15.513,z:-57.518,width:4.08,depth:10.16},
  water:-.61,
  eye:1.618
};

const xuanduFinish={
  gilt:39,bronze:40,china:41,lacquer:43,plaster:44,ashlar:45,
  glaze:46,oak:47,inkwood:48,jade:49,rice:50,opal:51,lintel:52,
  glass:53,flame:54,reed:55,rock:56,earth:57,brush:58,reedLeaf:59,
  moss:60,blossom:61,pool:62,falls:63,tea:64,folio:65,cotton:66,
  figure:67,cedar:69,matting:70,frond:71,loam:72,
  grass:73,padLeaf:74,range:75,canopy:76,silk:77,
  paperEdge:78,cover:79,print:80,bamboo:81,bristle:82,
  washWater:83,liquidInk:84,oil:85,inkStone:86,writingMat:87,roll:88,fringe:89
};
const xuanduPaint={
  slate:0x37414b,tile:0x455460,soot:0x302723,wood:0x654333,teak:0x845b3b,
  pale:0xe1d5b9,green:0x47645a,celadon:0x69938a,patina:0x446459,
  iron:0x675037,brass:0xb98d49,gold:0xe5bd77,stone:0x847e70
};

function xuanduRandom(seed){
  return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296};
}

function xuanduHomePoint(u,y,d){
  const h=xuanduPlan.home,c=Math.cos(h.yaw),s=Math.sin(h.yaw);
  return [h.x+c*u+s*d,h.y+h.deck+y,h.z-s*u+c*d];
}

function xuanduHomeLocal(x,z){
  const h=xuanduPlan.home,c=Math.cos(h.yaw),s=Math.sin(h.yaw);
  return [c*(x-h.x)-s*(z-h.z),s*(x-h.x)+c*(z-h.z)];
}

function xuanduStudyPoint(x,y,z){
  return xuanduHomePoint(x+xuanduPlan.home.study,y,z);
}

function xuanduHomeView([x,y,z,yaw,pitch,fov],study=false){
  const at=study?xuanduStudyPoint:xuanduHomePoint;
  return [...at(x,y,z),yaw+xuanduPlan.home.yaw,pitch,fov];
}

function xuanduHillPoint(u,y,d){
  const h=xuanduPlan.hill,c=Math.cos(h.yaw),s=Math.sin(h.yaw);
  return [h.x+c*u+s*d,h.y+y,h.z-s*u+c*d];
}

function xuanduHillLocal(x,z){
  const h=xuanduPlan.hill,c=Math.cos(h.yaw),s=Math.sin(h.yaw);
  return [c*(x-h.x)-s*(z-h.z),s*(x-h.x)+c*(z-h.z)];
}

function xuanduHillView([u,y,d,yaw,pitch,fov]){
  return [...xuanduHillPoint(u,y,d),yaw+xuanduPlan.hill.yaw,pitch,fov];
}

function xuanduAscent(){
  const {foot,flight,count,tread,landing}=xuanduPlan.ascent;
  const rise=xuanduPlan.home.y/(flight*count),courses=[];
  let end=foot;
  for(let i=0;i<flight*count;i++){
    const start=end;
    const rest=i%flight===flight-1&&i<flight*count-1;
    end-=tread+(rest?landing:0);
    courses.push({front:start,back:end,y:rise*(i+1),rest});
  }
  return courses;
}

const xuanduSteps=xuanduAscent();

function xuanduMargin(x,z){
  const [west,north,east,south]=xuanduPlan.bounds;
  return Math.min(x-west,east-x,z-north,south-z);
}

function xuanduBridgeHeight(z){
  const b=xuanduPlan.crossing,t=2*(z-b.z)/b.depth;
  return Math.abs(t)>1?0:.103+.46*(1-t*t);
}

function xuanduWeirHeight(x){
  const b=xuanduPlan.weir,t=2*(x-b.x)/b.depth;
  return xuanduPlan.home.y+(Math.abs(t)>1?0:.105+.198*(1-t*t));
}

// For the desk and the stone disk the focal length is in pixels of the
// 990 by 415 active picture. Hold both edges on narrower displays too.
function xuanduFilmLens(f){
  return {fov:Math.atan(207.5/f)*360/Math.PI,span:495/f};
}

const xuanduViews=(()=>{
  const desk=xuanduFilmLens(1091.86),ridge=xuanduFilmLens(637.27532);
  return [
    {id:'gate',view:[0,1.618,78.14,0,.104,48],speed:4.62,span:.786},
    {id:'hall',view:[9.37,2.18,42.59,.23,.198,51.9],speed:4.04,span:.842},
    {id:'home',view:[-28.28,11.97,-66.119,.198,.084,44.7],speed:3.34,span:.713},
    {id:'study',view:xuanduHomeView([-1.646,1.38,.374,-.382,-.062,desk.fov],true),
      speed:1.474,span:desk.span},
    {id:'above',view:[-187,178.9,184,0,0,37.5],speed:52,span:.561,
      orbit:{y:5,z:-23,r:[76,343],height:[81,265]}},
    {id:'west',view:[-85.469,1.618,-43.927,-1.667,.126,47],speed:4.47,span:.739},
    {id:'falls',view:[-9.76,1.91,-32.2,.447,.148,50.04],speed:3.689,span:.744},
    {id:'liangyi',view:xuanduHillView([2.34643,2.32291,42.66971,.19157,.01641,ridge.fov]),
      speed:3.314,span:ridge.span}
  ];
})();
