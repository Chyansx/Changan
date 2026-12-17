// Coordinates are in metres. The platform and furniture heights are
// measured from the centre passage. Each pair faces across its own joint.
const jingweiPlan={
  eye:1.602,deskLevel:.464,sideLevel:1.033,top:.806,matRise:.014,
  seam:.116,deskWidth:1.238,deskRun:2.516,chairReach:1.698,
  piers:[[-5.97,-.04],[6.14,-.04],[-5.97,-13.02],[6.14,-13.02],[-5.97,17.948],[6.14,17.948]],
  desks:[[-4.078,-7.861],[-4.078,-5.012],[4.044,-8.512],[4.044,-5.657],
    [-4.103,4.013],[-4.103,6.854],[-4.103,9.633],
    [4.04,4.013],[4.04,6.854],[4.04,9.633]],
  sentries:[[-1.322,.84],[2.053,.796]],
  shelves:[[-10.617,-.433],[10.617,-.433],[-10.617,-14.113],[10.617,-14.113],
    [-10.617,17.83],[10.617,17.83]],
  // Outer scribes sit between the long table and the window.
  sideDesks:[[-9.35,6.232],[9.35,6.232],[-9.35,-7.244],[9.35,-7.244]],
  sideTop:1.858,clerkTop:1.914,clerkZ:-21.847,
  // Index of the corresponding desk pair, hand, and longitudinal offset.
  hampers:[[1,1,.928],[2,1,-.925],[3,-1,.949],[3,1,.919],[4,1,-.971],
    [4,-1,-.915],[5,1,.983],[6,-1,.922],[8,1,.936],[9,-1,-.924]],
  trays:[[5,-1,-.986],[7,-1,.953]],
  readingPoles:[[-2.062,3.102],[-1.765,-10.397]],
  lowLights:[[-2.683,-20.397],[3.506,-20.397]],
  chests:[[-12.494,1.297],[12.494,1.297],[-12.494,-18.635],[12.494,-18.635],
    [-12.494,11.413],[12.494,11.413]],
  wingTip:2.52,wingOuter:5.544,wingZ:-19.584,
  side:8.337,width:13.328,back:-24.538,front:22.538,beam:10.425,
  tread:.219,outerTread:.236,deskRises:3,outerRises:3,
  head:.382,high:1.123,fore:-20.616,daisHalf:1.632,daisWide:3.568,
  bevel:1.25,highTread:.207,highRises:6
};

const jingweiFinish={
  gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,stoneHall:45,lamp:46,
  felt:47,pavement:49,matting:50,flag:51,sheet:52,curtain:53,
  window:54,glaze:55,basket:57,book:58,woodEnd:59,register:60,wickWax:61,shade:62,folio:63,rug:64,
  aisleLamp:65,flame:66,pearl:67
};

// Read each edge from the high desk towards the entrance. The landing
// opens into a cross aisle between the two pairs of piers.
const jingweiEdges=[
  [-24.68,6.311,6.48],[-17.732,6.311,6.48],
  [-14.814,3.54,3.852],[-13.124,1.469,1.641],
  [-3.133,1.469,1.641],[-1.331,3.45,3.853],
  [1.124,3.45,3.853],[2.975,1.354,1.578],
  [16.162,1.354,1.578],[17.263,2.943,3.284],
  [18.681,2.943,3.284],[19.76,1.354,1.578],
  [22.671,1.354,1.578]
];

function jingweiLimit(s,z){
  const k=s<0?1:2;
  for(let i=1;i<jingweiEdges.length;i++){
    const a=jingweiEdges[i-1],b=jingweiEdges[i];
    if(z<=b[0])return a[k]+(b[k]-a[k])*Math.max(0,(z-a[0])/(b[0]-a[0]));
  }
  return jingweiEdges.at(-1)[k];
}

// Each rail records the positions of its post centres, in plan. Collision
// and fabrication use the very same returns, including open stair landings.
function jingweiRails(){
  const p=jingweiPlan,rails=[];
  for(const s of [-1,1]){
    for(const run of [[-16.842,-14.814,-13.124,-11.63],[-4.578,-3.133,-1.331,1.124,2.975,4.676],
      [15.205,16.162,17.263,18.681,19.76,21.133]]){
      const points=run.map(z=>[s*(jingweiLimit(s,z)+.124),z]);
      rails.push({y:p.deskLevel,points});
    }
    for(const run of [[-23.117,-20.061],[-15.019,-11.082],[-3.974,3.732],[11.017,13.347],[16.512,20.571]]){
      rails.push({y:p.sideLevel,points:run.map(z=>[s*(p.side+.114),z])});
    }
  }
  return rails;
}
const jingweiRailRuns=jingweiRails();
