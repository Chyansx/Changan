// Camera coordinates are local to each measured building. The directory,
// walkthrough and offline route tests use this same list of lenses.
// Use identical depth precision when a portrait becomes a walking view.
const streetLens={near:.095,far:1200};

// A preset and the end of a guided walk use the very same projection.
// Keep FOV fitting and orbit clearance independent of any active camera.
function cityStreetLens({view,foot,width=.61},aspect){
  const pose=view.slice();
  if(foot)pose[1]=cityWalkHeight(view[0],view[2])+1.91;
  pose[5]=Math.min(91,Math.max(view[5],Math.atan(width/aspect)*360/Math.PI));
  return pose;
}
function cityViewFov({view,span=0},area,aspect){
  const limit=area==='gate'||area==='terrace'?112:area?102:78;
  return Math.min(limit,Math.max(view[5],Math.atan(span/aspect)*360/Math.PI));
}
function cityOrbit(orbit,yaw,pitch,distance){
  const {clamp}=THREE.MathUtils;
  const radius=clamp(distance,...orbit.r);
  if(orbit.arc)yaw=clamp(yaw,-orbit.arc,orbit.arc);
  const x=(orbit.x??0)+Math.sin(yaw)*radius,z=orbit.z+Math.cos(yaw)*radius;
  const base=clamp(orbit.y-radius*Math.tan(clamp(pitch,-1.3,1.3)),...orbit.height);
  // The drag angle stays continuous while lifting over bridge lanterns.
  const clearance=orbit.clearance?.(x,z,orbit,base)??7.2*clamp((10-Math.abs(z))/6,0,1);
  const y=Math.max(base,clearance);
  return {pose:[x,y,z,yaw,Math.atan2(orbit.y-y,radius)],radius,tilt:Math.atan2(orbit.y-base,radius)};
}
function cityPresetLens(preset,area,aspect){
  const {view,fit,orbit}=preset;
  const fov=cityViewFov(preset,area,aspect);
  const position=fit?fit(aspect*Math.tan(fov*Math.PI/360)):view;
  const [x,y,z]=position;
  let lens;
  if(orbit){
    const dx=x-(orbit.x??0),r=Math.hypot(dx,z-orbit.z);
    lens=cityOrbit(orbit,Math.atan2(dx,z-orbit.z),Math.atan2(orbit.y-y,r),r);
  }else lens={pose:position.slice(0,5)};
  const site=citySites.byId.get(area),p=lens.pose;
  if(site){p[0]+=site.x;p[1]+=site.y;p[2]+=site.z}
  p[5]=fov;
  return lens;
}

// The west lantern and the octagonal hall stand across two of the
// court's original camera arcs. Lift the lens as the sightline nears
// either roof, without limiting a visitor's free flight or floor.
function daliOrbitFloor(x,z,orbit,base){
  const {smoothstep,lerp}=THREE.MathUtils;
  const court=citySites.byId.get('dali'),hall=citySites.byId.get('chongming');
  const X=x+court.x,Z=z+court.z,eye=court.y+base;
  const u=Math.abs(X-hall.x),v=Math.abs(Z-hall.z);
  const rim=Math.max(u,v,(u+v)*Math.SQRT1_2);
  // The crown rises above the ceiling. Allow extra height to see
  // over the facing lip when the lens is directly above the lantern.
  const roof=hall.y+hall.height+5+.55*Math.max(0,25-rim);
  let y=lerp(roof,eye,smoothstep(rim,26,48));
  for(const tower of festivalTowers){
    const dx=tower.x-court.x,dz=tower.z-court.z-orbit.z;
    const range=Math.hypot(dx,dz);
    if(range>orbit.r[1]+80)continue;
    const a=X-tower.x,b=Z-tower.z;
    const behind=Math.max(0,(a*dx+b*dz)/range);
    const offset=Math.hypot(a-behind*dx/range,b-behind*dz/range);
    // The translucent petals reach 25 m above the crown. Behind the
    // tower the downward sightline has to clear them as well.
    y=Math.max(y,lerp(tower.crown+30+.65*behind,eye,smoothstep(offset,15,80)));
  }
  return Math.min(y-court.y,orbit.height[1]);
}

function cityCameras(){
  const gateLabels=['桥首','桥影','立鼓','门前','俯瞰'];
  const terraceLabels=['全景','曲池','御阶','宫门','回望'];
  const pavilionLabels=['临水','莲台','回廊','飞檐','台后'];
  const {marketX, aerial}=CHANGAN;
  const cityPresets=[
    {view:aerial, span:.36, speed:20},
    {view:[0,29,-106,0,.052,49], speed:13},
    {view:[marketX,1.88,37,0,.155,68], speed:5,onFoot:true},
    {view:[marketX-4,16,18,-.093,.12,70], speed:8}
  ];
  // Each orbit tracks a point on the vertical centreline. Bounds keep the
  // camera in clear air, with a smaller arc for inspecting the folding screens.
  const pavilionPresets=[
    {view:[16.7,5.17,44.7,0,0,34.5],span:.397,speed:10,orbit:{y:6.67,z:2,r:[28,46.4],height:[1.25,28]}},
    {view:[0,3.95,25.6,0,0,44],span:.449,speed:6,orbit:{y:4.7,z:6,r:[10.8,26.3],height:[2.1,13],arc:1.08}},
    {view:[-9.35,3.05,4.25,-1.738,.039,68],speed:3.2,onFoot:true},
    {view:[-21,18,18.5,0,0,49],span:.498,speed:9,orbit:{y:9.57,z:1.24,r:[18.6,37.5],height:[13,36]}},
    {view:[0,3.05,4.25,Math.PI,.068,80],span:.671,speed:2.1,onFoot:true}
  ];
  // Both sets of presets share one continuous floor from bridge to palace.
  const onFoot={speed:10,onFoot:true};
  const gatePresets=[
    {...onFoot,view:[0,4.22,108,0,.213,48.5],span:.617},
    {view:[45,1.784,85,.569,.165,50],speed:8,span:.526},
    {...onFoot,view:[1.06,4.44,36.17,-.687,.469,58],speed:6.74,span:.536},
    {...onFoot,view:[0,4.26,14.917,0,.221,54],span:.639},
    {view:[45.6,58.2,116,.314,-.168,55.1],speed:14,span:.606}
  ];
  const terracePresets=[
    {view:[36.8,96,-87.08,0,0,69.2],span:.746,speed:9,orbit:{y:15,z:gateAxis.terrace,r:[37,60],height:[77,142],arc:1.17}},
    {...onFoot,view:[36.36,17.21,-104.37,-.777,-.246,54],speed:5.2,span:.513},
    {...onFoot,view:[0,15.82,-90,0,.291,63],span:.569},
    {...onFoot,view:[-3.42,22.83,-198.56,-.214,.408,69],speed:5.7,span:.529},
    {...onFoot,view:[15.42,21.07,-184,Math.PI-.185,-.111,60],span:.585}
  ];
  const quchiPresets=[
    {view:[.17,1.947,68.146,.006,.176,48.2],speed:5.918,onFoot:true,span:.558},
    {view:[8.472,10.784,26.102,0,0,56.4],speed:5.5,span:.609,
      orbit:{y:3.543,z:-1,r:[15.66,29.053],height:[7.834,18.38],arc:.481}},
    {view:[-7,2.295,21.38,0,.072,63],speed:3.41,onFoot:true,span:.551},
    {view:[.746,1.189,15.747,.69,-.324,39.8],speed:.46,span:.374},
    {view:[2.891,2.215,-6.894,.197,.184,60.1],speed:3.224,span:.655},
    ...quchi.boats.map(({x,z,s,angle},i)=>({
      view:[x,.618*s+1.518,z,angle+(i===1?Math.PI:0),i===1?-.073:.056,74],
      speed:1.46,onFoot:true,span:.621
    }))
  ];
  const seasonPresets=[
    {view:[0,2.598,17.867,0,.083,48.6],speed:3.71,onFoot:true,span:.553},
    {view:[2.41,1.207,7.525,.321,.143,43.3],speed:2.05,span:.524},
    {view:[1.323,1.248,1.117,.271,-.43,34.3],speed:.297,span:.348},
    {view:[12.84,2.598,4.721,0,-.094,58.7],speed:3.23,onFoot:true,span:.512},
    {view:[4.58,18.02,5.023,0,0,62.1],speed:4.08,span:.748,
      orbit:{y:2.823,z:0,r:[3.9,8.923],height:[13.9,22.51]}},
    {view:[0,8.011,12.8,-.643,-.115,74],speed:3.2,onFoot:true,span:.61}
  ];
  function westView(x,z,yaw,pitch,fov,speed,span){
    return {view:[x,westHeight(z)+westPlan.eye,z,yaw,pitch,fov],speed,onFoot:true,span};
  }
  const westPresets=[
    westView(0,69.312,0,.048,55.36,5.272,.563),
    westView(-1.621,49.861,-.082,.201,61.73,4.632,.571),
    westView(4.421,43.193,-1.066,.046,56.191,2.239,.491),
    westView(8.766,5.334,-.634,.244,51.546,2.234,.592),
    {view:[-38.181,43.714,84.927,0,0,52.96],speed:10.58,span:.611,
      orbit:{y:12.47,z:22.168,r:[46.421,88.391],height:[36.246,79.813],arc:1.198,clearance:westOrbitFloor}}
  ];
  const daliPresets=[
    {view:[-82.32,64.58,145.141,0,0,38.442],speed:19.22,span:.49,
      orbit:{y:19.51,z:19.6,r:[87.27,167.54],height:[49.16,114.221],arc:1.19,clearance:daliOrbitFloor}},
    {view:[.754,1.685,103.412,.006,.194,52.7],speed:6.77,onFoot:true,span:.532},
    {view:[0,1.685,46.939,0,.131,55.84],speed:4.337,onFoot:true,span:.61},
    {view:[6.582,3.877,24.106,.787,.461,63.1],speed:2.027,onFoot:true,span:.59},
    {view:[31.157,58.036,16.621,0,0,62.8],speed:5.52,span:.633,
      orbit:{y:43.684,z:-9.2,r:[26.43,55.71],height:[55.873,76.42],arc:1.491,clearance:daliOrbitFloor}}
  ];
  const archivePresets=[
    {view:[0,1.672,9.764,0,.321,68.2],speed:4.626,onFoot:true,span:.61},
    {view:[25.781,7.284,0,Math.PI/2,-.079,64.8],speed:5.311,onFoot:true,span:.646},
    {view:[1.375,2.521,6.312,2.891,-.082,41.7],speed:1.103,span:.504},
    {view:[0,22.617,-3.642,0,.054,69.61],speed:3.53,span:.567},
    {view:[3.856,12.441,-15.771,0,0,69.2],speed:4.08,span:.746,
      orbit:{y:2.473,z:0,r:[8.3,16.978],height:[8.479,28.12]}}
  ];
  const yuanPresets=[
    {view:[0,yuanPlan.eye,9.2,.236,.29,46.2856],speed:2.67,onFoot:true,span:.619},
    {view:[-2.555,5.123,-2.893,0,0,69.52],speed:1.63,span:.781,
      orbit:{y:3.205,z:0,r:[3.031,3.893],height:[2.782,5.461],clearance:()=>0}},
    {view:[3.127,6.318,-1.637,0,0,43.61],speed:1.242,span:.497,
      orbit:{y:6.197,z:-.273,r:[2.08,3.706],height:[5.472,8.801],clearance:()=>0}},
    {view:[5.391,yuanPlan.eye,-7.292,-1.289,.671,47.6],speed:2.125,onFoot:true,span:.561},
    {view:[1.406,10.428,3.277,0,0,67.2],speed:1.853,span:.718,
      orbit:{y:3.426,z:0,r:[1.46,3.614],height:[8.67,12.367]}}
  ];
  const omenPresets=[
    {view:[2.52,omenPlan.eye,17.42,.354,.191,41.20112815165],speed:2.796,onFoot:true,span:.693},
    {view:[3.819,4.221,4.998,0,0,44.9],speed:1.068,span:.489,
      orbit:{x:2.917,y:4.418,z:2.604,r:[1.691,3.43],height:[3.47,4.884],arc:.916,clearance:()=>0}},
    {view:[-2.106,omenPlan.eye,13.223,.583,.035,50.5],speed:1.726,onFoot:true,span:.517},
    {view:[3.4615,omenPlan.eye,10.726,0,.216,54.68],speed:1.872,onFoot:true,span:.597},
    {view:[5.461,9.178,4.125,0,0,78.5],speed:1.442,span:.818,
      orbit:{y:4.373,z:-.2,r:[5.94,7.021],height:[7.46,9.192],arc:1.312,clearance:()=>0}},
    {id:'crest',view:[.749,6.278,6.894,0,0,46.3],speed:.962,span:.568,
      orbit:{x:omenPlan.gate.axis,y:7.392,z:4.22,r:[1.24,4.158],height:[5.516,8.731],arc:1.102,clearance:()=>0}}
  ];
  const councilPresets=[
    {view:[5.733,3.17,16.31,.37,.068,37.08733867334],speed:2.374,onFoot:true,span:.637},
    {view:[councilPlan.pulpit,1.54,4.863,0,.134,54.2],speed:1.413,onFoot:true,span:.521},
    {view:[.4,1.54,-5.24,.059,.157,55.1],speed:1.583,onFoot:true,span:.55},
    {view:[-9.276,2.772,councilPlan.cross,-1.56,-.116,63.65],speed:1.873,onFoot:true,span:.615},
    {view:[-4.015,6.121,3.756,0,0,76.25],speed:1.043,span:.725,
      orbit:{y:2.399,z:0,r:[4.36,5.782],height:[4.19,6.967],arc:1.28,clearance:()=>0}}
  ];
  const chongmingPresets=[
    {view:[5.55,2.78,67,.209,.206,40.156459],speed:6.85,onFoot:true,span:.681},
    {id:'steps',view:[0,1.661,44.76,0,.162,54.61],speed:5.271,onFoot:true,span:.658},
    {id:'bird',view:[-2.713,5.376,7.296,-.566,.622,59.71],speed:1.974,onFoot:true,span:.666},
    {id:'seals',view:[-10.32,3.808,19.64,.829,.418,63.47],speed:3.741,onFoot:true,span:.66},
    {id:'above',view:[6.281,26.644,12.436,0,0,76.94],speed:3.378,span:.797,
      orbit:{y:9.351,z:0,r:[10.24,14.234],height:[19.52,28.997],arc:1.496,clearance:()=>0}}
  ];
  const jingweiPresets=[
    {view:[4.613,9.009,17.412,.27584058837045,-.28820676435064,39.953591438],speed:1.97,span:.705,
      x:[-4.1,4.78],z:[14.32,20.86]},
    {id:'aisle',view:[.202,1.602,11.734,0,.129,64.6],speed:4.06,onFoot:true,span:.67},
    {id:'ink',view:[4.911,2.066,2.061,2.704,-.472,49.615],speed:1.569,onFoot:true,span:.594},
    {id:'shelf',view:[-9.035,2.635,1.947,.514,-.14,56.82],speed:1.812,onFoot:true,span:.669},
    {id:'screen',view:[-.986,1.602,-15.705,-.151,.297,61.74],speed:2.512,onFoot:true,span:.691},
    {id:'pendant',view:[-2.512,5.862,3.431,0.66494,0.1303,53.42],speed:1.482,span:.614,
      x:[-3.881,-2.015],z:[1.5,5.4]}
  ];
  // The lodge camera is fixed to the full 2068 by 1060 composition.
  const [mat,gongs]=yanwuPlan.access.portraits;
  const yanwuPresets=[
    {view:[...mat,.2923151738,-.12727438986,48.37470703348],onFoot:true,span:.746},
    {id:'steps',view:[-17.51,.403,22.641,0,.372,69.197],speed:4.064,onFoot:true,span:.67},
    {id:'dais',view:[-18.818,6.235,3.664,-.6523292,-.1388528,61.97],speed:2.753,onFoot:true,span:.731},
    {id:'booth',view:[-.687,23.434,4.186,.584,-.173,53.749],speed:1.034,span:.821,
      x:[-1.189,-.182],z:[3.553,4.913]},
    {id:'above',view:[4.5,39.172,27.8,0,0,66.278],speed:4.527,span:.823,
      orbit:{y:5.51,z:0,r:[21.4,34.1],height:[31.7,44.1]}},
    {id:'gongs',view:[...gongs,.541932,-.1031937,64.23],onFoot:true,span:.663},
    {id:'standards',view:[16.634,5.091,-22.537,2.7130488,.253399,65.27],speed:2.846,onFoot:true,span:.679},
    {id:'posts',view:[-6.264,.403,19.77,-.3182214,.1955492,59.42],speed:3.413,onFoot:true,span:.783}
  ];
  const fanwuPresets=[
    {view:fanwuPlan.hallLens,speed:3.52,onFoot:true,span:.683},
    {id:'counter',view:fanwuCounterView(fanwuPlan.counterLens),speed:1.904,onFoot:true,span:.551},
    {id:'bird',view:fanwuPlan.birdLens,speed:1.123,onFoot:true,span:.476},
    {id:'ledger',view:fanwuPlan.ledgerLens,speed:.854,onFoot:true,span:.427},
    {id:'above',view:[-7.61,12.85,11.21,-.69339,-.635564,67],speed:1.431,span:.841,
      x:[-8.15,-6.3],z:[10.36,11.78]},
    {id:'arm',view:fanwuPlan.armLens,speed:2.127,onFoot:true,span:.72},
    {id:'candles',view:fanwuPlan.candlesLens,speed:1.628,onFoot:true,span:.609},
    {id:'rack',view:fanwuPlan.rackLens,speed:2.435,onFoot:true,span:.663}
  ];
  const roomPreset=p=>p.orbit||p.x?p:{...p,onFoot:true};
  // Keep the original eight keys and their link suffixes. Additional
  // lenses stand on the same post-supported floors as the walker.
  const marketPresets=[
    ...guishiViews,
    {id:'vault',view:[0,1.72,9.092,0,.19,71],span:.81},
    {id:'inn',view:[2,1.67,-16,-.54,.213,66],span:.72},
    {id:'balcony',view:[8.465,3.71,-15.819,1.75,.21,66],span:.68},
    {id:'porch',view:[8.45,3.71,-18.1,2.756,-.036,66],span:.7},
    {id:'tea-steps',view:[5.4,1.67,-48,.97,.102,66],span:.72},
    {id:'tea-terrace',view:[-4.255,4.934,-53.8,-2.593,-.157,66],span:.81},
    {id:'tea-arch',view:[5.85,3.855,-64.35,3.105,-.088,66],span:.74},
    {id:'east-walk',view:[10.5,1.67,-44.85,1.382,.086,66],span:.67},
    {id:'east-door',view:[11.5,3.71,-57.5,-1.593,-.025,66],span:.76},
    {id:'pier',view:[-22,1.67,.5,.117,.245,66],span:.69},
    {id:'bow',view:[-22,1.67,-22,2.13,.241,66],span:.77},
    {id:'freight',view:[-22,1.67,-20,.605,-.026,66],span:.69}
  ];
  // Each area owns only names, cameras and controls. Its model is
  // mounted by distance in the shared city.
  const areas={
    taiji:{build:createTaiji,key:'P',presets:taijiViews.map(roomPreset),labels:['殿中','丹陛','御座','回望','阶顶','东廊','圆庭','宫阙'],
      place:'太极宫 · 太极圣殿',name:'太极宫',seal:'圣殿',alt:'太极宫，沿红毯登上丹陛，从御座前回望两列朱柱，穿绢帘下长阶，沿圆庭过桥到南端的朱门'},
    guishi:{build:createGuishi,key:'N',presets:marketPresets.map(roomPreset),
      labels:['街口','莲灯','兽炉','后巷','茶市','悬车','绞盘','飞舟','长阶下口','客栈楼下','楼栏望莲灯','客栈门前',
        '茶摊石阶','茶楼木台','茶市北门','东廊下街','东廊门扇','码头栈道','船首仰望','货栈转角'],
      place:'地下诡市',name:'诡市',seal:'地下',alt:'地下诡市，从铜轮莲灯与兽首炉之间走到后巷，沿长阶登上茶市，向西的栈道通往悬车下的码头'},
    xuandu:{build:createXuandu,key:'T',presets:xuanduViews.map(roomPreset),labels:['山门','鹤鸣殿','居所','书案','俯瞰','侧门','观瀑','两仪门'],
      place:'崇业坊 · 玄都观',name:'玄都观',seal:'崇业坊',alt:'玄都观，穿过山门和鹤鸣殿，沿瀑布旁的石阶上山，向左进后院书房，向右过桥到竹林中的两仪门'},
    west:{build:createWest,key:'X',presets:westPresets,labels:['茶楼','街口','瓷摊','坊车','俯瞰'],
      place:'西市与坊车站',name:'西市',seal:'百货',alt:'西市，沿茶楼木梯下到街市，经过商摊和明沟，登上市楼前的坊车站'},
    dali:{build:createDali,key:'J',presets:daliPresets,labels:['林上','双阙','庭中','如镜','瓦脊'],
      place:'大理寺与如镜之墙',name:'大理寺',seal:'镜庭',alt:'大理寺外院，可沿旗幡石道穿门走到镜墙，在晨雾和月色下观察院落'},
    archive:{build:createArchive,key:'K',presets:archivePresets,labels:['圆台','长阶','残卷','北墙','俯瞰'],
      place:'大理寺案牍库',name:'案牍库',seal:'大理寺',alt:'圆形藏书楼，可下阶行至案前，切换北墙上的字砖、浮雕城图和金色诗文'},
    chongming:{build:createChongming,key:'L',presets:chongmingPresets,labels:['门廊','水阶','重明鸟','印柱','俯瞰'],
      place:'大理寺 · 办事大堂',name:'办事大堂',seal:'大理寺',alt:'大理寺办事大堂，从长灯下的门廊沿红毯跨过水渠，在两座印柱间登上重明鸟座，回望格窗和羽屏'},
    jingwei:{build:createJingwei,key:'I',presets:jingweiPresets,labels:['俯瞰','中廊','烛案','卷架','主案','柱灯'],
      place:'大理寺 · 经纬堂',name:'经纬堂',seal:'大理寺',alt:'经纬堂，从高处俯瞰两列书案，沿中廊穿过落地灯走到主案，可近看烛火、卷架和绣幡'},
    yanwu:{build:createYanwu,key:'U',presets:yanwuPresets,labels:['楼座','西阶','圆台','飞阁','俯瞰','乐架','金幢','桩下'],
      place:'鸿胪寺 · 演武场',name:'演武场',seal:'鸿胪寺',alt:'鸿胪寺演武场，从楼座的竹帘下看飞阁和高低桩。可以沿西阶、圆台、北面鼓台和东侧街门绕场行走'},
    fanwu:{build:createFanwu,key:'B',presets:fanwuPresets,labels:['库厅','领取处','鸟首','簿册','俯瞰','悬臂','烛案','兵架'],
      place:'鸿胪寺 · 蕃武库',name:'蕃武库',seal:'鸿胪寺',alt:'蕃武库，天井下有巨型环轨、悬臂和烛案。穿过兵架可到东侧领取处，查看案上领器簿和铜印'},
    yuan:{build:createYuan,key:'Y',presets:yuanPresets,labels:['天井','金莲','机关鸢','窗下','俯瞰'],
      place:'虞衡司 · 鸢台',name:'鸢台',seal:'虞衡司',alt:'虞衡司鸢台，八面格窗围着镂空金莲，天井下方有银翼机关鸢和环形悬索'},
    omen:{build:createOmen,key:'Z',presets:omenPresets,labels:['谛听门','铜轮','链轮台','登阶','俯瞰','轮徽'],
      place:'虞衡司 · 征兆阁',name:'征兆阁',seal:'虞衡司',alt:'虞衡司征兆阁，走过前厅链轮台，从两侧台阶登上谛听门高台，可在檐下近看铜轮与门后的圆阁'},
    council:{build:createCouncil,key:'V',presets:councilPresets,labels:['入厅','发言台','轮屏','案间','俯瞰'],
      place:'虞衡司 · 会议厅',name:'会议厅',seal:'虞衡司',alt:'虞衡司会议厅，天灯下垂着四座铭文屏。可从层层书案间穿过，沿中间的踏步走上发言台，回望两层楼廊'},
    gate:{build:createGate,key:7,presets:gatePresets,labels:gateLabels,place:'朱雀门与御桥',name:'朱雀门',seal:'御桥',
      alt:'朱雀门与御桥，拖动环顾，桥首、立鼓与门前可沿中轴行走'},
    terrace:{build:createGate,key:8,presets:terracePresets,labels:terraceLabels,place:'重华台与大明宫',name:'重华台',seal:'宫阙',
      alt:'重华台与大明宫，拖动环顾，可到曲池边看莲花，或沿御阶行至宫门'},
    pavilion:{build:createPavilion,key:6,presets:pavilionPresets,labels:pavilionLabels,place:'长乐水榭',name:'长乐',seal:'水榭',
      alt:'长乐水榭三维近景，拖动绕看，在回廊里可沿窗行走'},
    quchi:{build:createQuchi,key:9,presets:quchiPresets,labels:['入坊','流觞','花桥','诗杯','金屏','西舟望桥','东舟回望','南舟灯影'],
      place:'曲池坊与曲水流觞',name:'曲池坊',seal:'诗会',alt:'曲池坊，可沿水路进园，在花树下过桥或近看水道中的琉璃杯'},
    seasons:{build:createSeasonHall,key:0,presets:seasonPresets,labels:['廊下','树影','茶案','小桥','俯瞰','上层环廊'],
      place:'四季回廊',name:'四季回廊',seal:'物候',alt:'四季回廊，从木廊走向树下或沿廊过桥，选择节气切换庭院景色'}
  };
  return {areas,cityPresets};
}
