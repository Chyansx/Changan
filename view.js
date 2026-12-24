(() => {
  const canvas=document.querySelector('canvas'),status=document.querySelector('#status');
  const main=document.querySelector('main'),dialog=document.querySelector('dialog');
  const sources=document.querySelector('#city-sources'),directory=document.querySelector('#city-directory');
  const modalOpen=()=>dialog.open||sources.open||directory.open;
  const buttons=[...document.querySelectorAll('nav button')];
  const tour=document.querySelector('#tour'),route=document.querySelector('#route');
  const progress=document.querySelector('#progress'),stops=[...document.querySelectorAll('#stops button')];
  const heading=document.querySelector('header p'),hint=document.querySelector('.keys');
  const normalHint=hint.textContent,district=document.querySelector('#district');
  const gate=document.querySelector('#gate'),terrace=document.querySelector('#terrace');
  const quchiLink=document.querySelector('#quchi'),seasonLink=document.querySelector('#seasons');
  const westLink=document.querySelector('#west'),indexModes=document.querySelector('#indexModes');
  const courtRooms=['dali','archive','chongming','jingwei'];
  const courtLinks=courtRooms.map(id=>document.getElementById(id));
  const embassyRooms=['yanwu','fanwu'];
  const bureauGroups=[['yuan','omen','council'],embassyRooms];
  const keyedRooms=[...courtRooms,...bureauGroups.flat(),'xuandu','guishi','taiji'];
  const bureauLinks=[...document.querySelectorAll('.locations [data-bureau]')];
  const modes=[...indexModes.querySelectorAll('button')];
  const displays={
    west:{title:'西市光照',labels:['晴昼','斜阳','灯市'],index:0,apply:(w,i)=>w.setLook(i)},
    archive:{title:'案牍库北墙',labels:['字阵','城图','诗光'],index:1,apply:(w,i)=>w.setIndex(i)},
    dali:{title:'大理寺光照',labels:['晨雾','夜巡','映心'],index:0,apply:(w,i)=>w.setLook(i)}
  };
  function selectIndex(i){
    const display=displays[detail];
    if(!display)return;
    display.index=i;
    modes.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)));
    if(world)display.apply(world,i);
    request();
  }
  const almanac=document.querySelector('#almanac'),term=document.querySelector('#term');
  const motif=document.querySelector('#motif');
  let selectedTerm=15;
  for(const [i,[name]] of solarTerms.entries())term.add(new Option(name,String(i)));
  function selectTerm(index){
    selectedTerm=(index+solarTerms.length)%solarTerms.length;
    term.selectedIndex=selectedTerm;
    motif.textContent=solarTerms[selectedTerm][1];
    if(detail==='seasons'){
      world?.setTerm(selectedTerm);
      request();
    }
  }
  const cityLabels=buttons.map(b=>b.textContent);
  const gateLabels=['桥首','桥影','立鼓','门前','俯瞰'];
  const terraceLabels=['全景','曲池','御阶','宫门','回望'];
  const pavilionLabels=['临水','莲台','回廊','飞檐','台后'];
  const cityDescription=canvas.getAttribute('aria-label');
  const full=document.querySelector('#full');
  const quality=document.querySelector('#quality'),pixels=document.querySelector('#resolution');
  const qualityKey='changan.quality';
  try{
    if(localStorage.getItem(qualityKey)==='light')quality.value='light';
  }catch{/* Some local files and private windows have no storage. */}
  const {marketX, aerial}=CHANGAN;
  const cityPresets=[
    {view:aerial, span:.36, speed:20, x:[-65,81], z:[97,200]},
    {view:[0,29,-106,0,.052,49], speed:13, x:[-35,35], z:[-190,-50]},
    {view:[marketX,1.88,37,0,.155,68], speed:5, x:[marketX-3.9,marketX+3.9], z:[-73,73]},
    {view:[marketX-4,16,18,-.093,.12,70], speed:8, x:[marketX-18,marketX+18], z:[-67,67]}
  ];
  // Each orbit tracks a point on the vertical centreline. Bounds keep the
  // camera in clear air, with a smaller arc for inspecting the folding screens.
  const pavilionPresets=[
    {view:[16.7,5.17,44.7,0,0,34.5],span:.397,speed:10,orbit:{y:6.67,z:2,r:[28,46.4],height:[1.25,28]}},
    {view:[0,3.95,25.6,0,0,44],span:.449,speed:6,orbit:{y:4.7,z:6,r:[10.8,26.3],height:[2.1,13],arc:1.08}},
    {view:[-9.35,3.05,4.25,-1.738,.039,68],speed:3.2,x:[-10.1,10.1],z:[3.88,4.53]},
    {view:[-21,18,18.5,0,0,49],span:.498,speed:9,orbit:{y:9.57,z:1.24,r:[18.6,37.5],height:[13,36]}},
    {view:[0,3.05,4.25,Math.PI,.068,80],span:.671,speed:2.1,x:[-2.18,2.18],z:[3.91,7.27]}
  ];
  // Both sets of presets share one continuous floor from bridge to palace.
  const onFoot={speed:10,onFoot:true};
  const gatePresets=[
    {...onFoot,view:[0,4.22,108,0,.213,48.5],span:.617},
    {view:[45,1.784,85,.569,.165,50],x:[21.2,61.68],z:[14.14,89.5],speed:8,span:.526},
    {...onFoot,view:[1.06,4.44,36.17,-.687,.469,58],speed:6.74,span:.536},
    {...onFoot,view:[0,4.26,14.917,0,.221,54],span:.639},
    {view:[45.6,58.2,116,.314,-.168,55.1],x:[-72,72],z:[40,137],speed:14,span:.606}
  ];
  const terracePresets=[
    {view:[36.8,96,-87.08,0,0,69.2],span:.746,speed:9,orbit:{y:15,z:gateAxis.terrace,r:[37,60],height:[77,142],arc:1.17}},
    {...onFoot,view:[36.36,17.21,-104.37,-.777,-.246,54],speed:5.2,span:.513},
    {...onFoot,view:[0,15.82,-90,0,.291,63],span:.569},
    {...onFoot,view:[-3.42,22.83,-198.56,-.214,.408,69],speed:5.7,span:.529},
    {...onFoot,view:[15.42,21.07,-184,Math.PI-.185,-.111,60],span:.585}
  ];
  const quchiPresets=[
    {view:[.17,1.947,68.146,.006,.176,48.2],speed:5.918,walk:walkQuchi,span:.558},
    {view:[8.472,10.784,26.102,0,0,56.4],speed:5.5,span:.609,
      orbit:{y:3.543,z:-1,r:[15.66,29.053],height:[7.834,18.38],arc:.481}},
    {view:[-7,2.295,21.38,0,.072,63],speed:3.41,walk:walkQuchi,span:.551},
    {view:[.746,1.189,15.747,.69,-.324,39.8],speed:.46,x:[-1.2,1.657],z:[15.172,16.892],span:.374},
    {view:[2.891,2.215,-6.894,.197,.184,60.1],speed:3.224,x:[-.92,3.927],z:[-11.119,-5.852],span:.655}
  ];
  const seasonPresets=[
    {view:[0,2.598,17.867,0,.083,48.6],speed:3.71,walk:walkSeasons,span:.553},
    {view:[2.41,1.207,7.525,.321,.143,43.3],speed:2.05,x:[-2.71,4.55],z:[5.992,8.72],span:.524},
    {view:[1.323,1.248,1.117,.271,-.43,34.3],speed:.297,x:[.478,1.824],z:[.786,1.624],span:.348},
    {view:[12.84,2.598,4.721,0,-.094,58.7],speed:3.23,walk:walkSeasons,span:.512},
    {view:[4.58,18.02,5.023,0,0,62.1],speed:4.08,span:.748,
      orbit:{y:2.823,z:0,r:[3.9,8.923],height:[13.9,22.51]}}
  ];
  function westView(x,z,yaw,pitch,fov,speed,span){
    return {view:[x,westHeight(z)+westPlan.eye,z,yaw,pitch,fov],speed,walk:walkWest,span};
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
      orbit:{y:19.51,z:19.6,r:[87.27,167.54],height:[49.16,114.221],arc:1.19}},
    {view:[.754,1.685,103.412,.006,.194,52.7],speed:6.77,walk:walkDali,span:.532},
    {view:[0,1.685,46.939,0,.131,55.84],speed:4.337,walk:walkDali,span:.61},
    {view:[6.582,3.877,24.106,.787,.461,63.1],speed:2.027,walk:walkDali,span:.59},
    {view:[31.157,58.036,16.621,0,0,62.8],speed:5.52,span:.633,
      orbit:{y:43.684,z:-9.2,r:[26.43,55.71],height:[55.873,76.42],arc:1.491}}
  ];
  const archivePresets=[
    {view:[0,1.672,9.764,0,.321,68.2],speed:4.626,walk:walkArchive,span:.61},
    {view:[25.781,7.284,0,Math.PI/2,-.079,64.8],speed:5.311,walk:walkArchive,span:.646},
    {view:[1.375,2.521,6.312,2.891,-.082,41.7],speed:1.103,x:[-3.344,3.344],z:[6.11,10.042],span:.504},
    {view:[0,22.617,-3.642,0,.054,69.61],speed:3.53,x:[-7.434,7.434],z:[-16.419,-.176],span:.567},
    {view:[3.856,12.441,-15.771,0,0,69.2],speed:4.08,span:.746,
      orbit:{y:2.473,z:0,r:[8.3,16.978],height:[8.479,28.12]}}
  ];
  const yuanPresets=[
    {view:[0,yuanPlan.eye,9.2,.236,.29,46.2856],speed:2.67,walk:walkYuan,span:.619},
    {view:[-2.555,5.123,-2.893,0,0,69.52],speed:1.63,span:.781,
      orbit:{y:3.205,z:0,r:[3.031,3.893],height:[2.782,5.461],clearance:()=>0}},
    {view:[3.127,6.318,-1.637,0,0,43.61],speed:1.242,span:.497,
      orbit:{y:6.197,z:-.273,r:[2.08,3.706],height:[5.472,8.801],clearance:()=>0}},
    {view:[5.391,yuanPlan.eye,-7.292,-1.289,.671,47.6],speed:2.125,walk:walkYuan,span:.561},
    {view:[1.406,10.428,3.277,0,0,67.2],speed:1.853,span:.718,
      orbit:{y:3.426,z:0,r:[1.46,3.614],height:[8.67,12.367]}}
  ];
  const omenPresets=[
    {view:[2.52,omenPlan.eye,17.42,.354,.191,41.20112815165],speed:2.796,walk:walkOmen,span:.693},
    {view:[3.819,4.221,4.998,0,0,44.9],speed:1.068,span:.489,
      orbit:{x:2.917,y:4.418,z:2.604,r:[1.691,3.43],height:[3.47,4.884],arc:.916,clearance:()=>0}},
    {view:[-2.106,omenPlan.eye,13.223,.583,.035,50.5],speed:1.726,walk:walkOmen,span:.517},
    {view:[3.4615,omenPlan.eye,10.726,0,.216,54.68],speed:1.872,walk:walkOmen,span:.597},
    {view:[5.461,9.178,4.125,0,0,78.5],speed:1.442,span:.818,
      orbit:{y:4.373,z:-.2,r:[5.94,7.021],height:[7.46,9.192],arc:1.312,clearance:()=>0}},
    {id:'crest',view:[.749,6.278,6.894,0,0,46.3],speed:.962,span:.568,
      orbit:{x:omenPlan.gate.axis,y:7.392,z:4.22,r:[1.24,4.158],height:[5.516,8.731],arc:1.102,clearance:()=>0}}
  ];
  const councilPresets=[
    {view:[5.733,3.17,16.31,.37,.068,37.08733867334],speed:2.374,walk:walkCouncil,span:.637},
    {view:[councilPlan.pulpit,1.54,4.863,0,.134,54.2],speed:1.413,walk:walkCouncil,span:.521},
    {view:[.4,1.54,-5.24,.059,.157,55.1],speed:1.583,walk:walkCouncil,span:.55},
    {view:[-9.276,2.772,councilPlan.cross,-1.56,-.116,63.65],speed:1.873,walk:walkCouncil,span:.615},
    {view:[-4.015,6.121,3.756,0,0,76.25],speed:1.043,span:.725,
      orbit:{y:2.399,z:0,r:[4.36,5.782],height:[4.19,6.967],arc:1.28,clearance:()=>0}}
  ];
  const chongmingPresets=[
    {view:[5.55,2.78,67,.209,.206,40.156459],speed:6.85,walk:walkChongming,span:.681},
    {id:'steps',view:[0,1.661,44.76,0,.162,54.61],speed:5.271,walk:walkChongming,span:.658},
    {id:'bird',view:[-2.713,5.376,7.296,-.566,.622,59.71],speed:1.974,walk:walkChongming,span:.666},
    {id:'seals',view:[-10.32,3.808,19.64,.829,.418,63.47],speed:3.741,walk:walkChongming,span:.66},
    {id:'above',view:[6.281,26.644,12.436,0,0,76.94],speed:3.378,span:.797,
      orbit:{y:9.351,z:0,r:[10.24,14.234],height:[19.52,28.997],arc:1.496,clearance:()=>0}}
  ];
  const jingweiPresets=[
    {view:[4.613,9.009,17.412,.27584058837045,-.28820676435064,39.953591438],speed:1.97,span:.705,
      x:[-4.1,4.78],z:[14.32,20.86]},
    {id:'aisle',view:[.202,1.602,11.734,0,.129,64.6],speed:4.06,walk:walkJingwei,span:.67},
    {id:'ink',view:[4.911,2.066,2.061,2.704,-.472,49.615],speed:1.569,walk:walkJingwei,span:.594},
    {id:'shelf',view:[-9.035,2.635,1.947,.514,-.14,56.82],speed:1.812,walk:walkJingwei,span:.669},
    {id:'screen',view:[-.986,1.602,-15.705,-.151,.297,61.74],speed:2.512,walk:walkJingwei,span:.691},
    {id:'pendant',view:[-2.512,5.862,3.431,0.66494,0.1303,53.42],speed:1.482,span:.614,
      x:[-3.881,-2.015],z:[1.5,5.4]}
  ];
  // The lodge camera is fixed to the full 2068 by 1060 composition.
  // The four routes on foot share one floor, including the raised walks.
  const yanwuPresets=[
    {view:[6.32602800879,19.1,50.1599367224,.2923151738,-.12727438986,48.37470703348],
      speed:.981,span:.746,x:[6.05,6.6],z:[49.58,50.74]},
    {id:'steps',view:[-17.51,.403,22.641,0,.372,69.197],speed:4.064,walk:walkYanwu,span:.67},
    {id:'dais',view:[-18.818,6.235,3.664,-.6523292,-.1388528,61.97],speed:2.753,walk:walkYanwu,span:.731},
    {id:'booth',view:[-.687,23.434,4.186,.584,-.173,53.749],speed:1.034,span:.821,
      x:[-1.189,-.182],z:[3.553,4.913]},
    {id:'above',view:[4.5,39.172,27.8,0,0,66.278],speed:4.527,span:.823,
      orbit:{y:5.51,z:0,r:[21.4,34.1],height:[31.7,44.1]}},
    {id:'gongs',view:[3,18.03,48.48,.541932,-.1031937,64.23],speed:.926,span:.663,
      x:[2.542,3.426],z:[47.958,48.809]},
    {id:'standards',view:[16.634,5.091,-22.537,2.7130488,.253399,65.27],speed:2.846,walk:walkYanwu,span:.679},
    {id:'posts',view:[-6.264,.403,19.77,-.3182214,.1955492,59.42],speed:3.413,walk:walkYanwu,span:.783}
  ];
  const fanwuPresets=[
    {view:fanwuPlan.hallLens,speed:3.52,walk:walkFanwu,span:.683},
    {id:'counter',view:fanwuCounterView(fanwuPlan.counterLens),speed:1.904,walk:walkFanwu,span:.551},
    {id:'bird',view:fanwuPlan.birdLens,speed:1.123,walk:walkFanwu,span:.476},
    {id:'ledger',view:fanwuPlan.ledgerLens,speed:.854,walk:walkFanwu,span:.427},
    {id:'above',view:[-7.61,12.85,11.21,-.69339,-.635564,67],speed:1.431,span:.841,
      x:[-8.15,-6.3],z:[10.36,11.78]},
    {id:'arm',view:fanwuPlan.armLens,speed:2.127,walk:walkFanwu,span:.72},
    {id:'candles',view:fanwuPlan.candlesLens,speed:1.628,walk:walkFanwu,span:.609},
    {id:'rack',view:fanwuPlan.rackLens,speed:2.435,walk:walkFanwu,span:.663}
  ];
  const walkRoom=(pos,dx,dz)=>world.walk(pos,dx,dz);
  const roomPreset=p=>p.orbit||p.x?p:{...p,walk:walkRoom};
  // Each area owns its cameras and text. The gate and terrace share one world.
  const areas={
    taiji:{build:createTaiji,key:'P',presets:taijiViews.map(roomPreset),labels:['殿中','丹陛','御座','回望','阶顶','东廊','圆庭','宫阙'],
      place:'太极宫 · 太极圣殿',name:'太极宫',seal:'圣殿',alt:'太极宫，沿红毯登上丹陛，从御座前回望两列朱柱，穿绢帘下长阶，沿圆庭过桥到南端的朱门'},
    guishi:{build:createGuishi,key:'N',presets:guishiViews.map(roomPreset),labels:['街口','莲灯','兽炉','后巷','茶市','悬车','绞盘','飞舟'],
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
    quchi:{build:createQuchi,key:9,presets:quchiPresets,labels:['入坊','流觞','花桥','诗杯','金屏'],
      place:'曲池坊与曲水流觞',name:'曲池坊',seal:'诗会',alt:'曲池坊，可沿水路进园，在花树下过桥或近看水道中的琉璃杯'},
    seasons:{build:createSeasonHall,key:0,presets:seasonPresets,labels:['廊下','树影','茶案','小桥','俯瞰'],
      place:'四季回廊',name:'四季回廊',seal:'物候',alt:'四季回廊，从木廊走向树下或沿廊过桥，选择节气切换庭院景色'}
  };
  // Station, east, elevation, south, yaw, pitch. Free look never changes the path.
  const path=[
    [0,37,35,CHANGAN.southGate+74,.38,-.275],
    [80,0,8,CHANGAN.southGate,0,.045],
    [96,0,10,CHANGAN.southGate-62,0,.061],
    [118,-3,29,822,-.03,-.128],
    [142,0,34,595,0,-.15],
    [164,2,19,369,.023,-.061],
    [185,-3,12,211,-.04,.016],
    [200,-12,16.8,CHANGAN.barge+30,-.40,-.24],
    [253,-10,11.5,CHANGAN.barge,-.72,.116],
    [300,-3,10,109,-.04,.22],
    [400,-4,5,CHANGAN.plaza+74,-.036,.286],
    [433,-10,10,47,-.28,.38],
    [455,-21,11,32,-.62,.44],
    [493,-26,12,7,-1.1,.47],
    [520,-26,14,-12,-.77,.29],
    [555,-17,19,-32,-.09,.09],
    [600,0,18,-68,0,.06],
    [705,0,12,-138,0,.116],
    [800,0,4.6,CHANGAN.palaceGate+55,0,.21],
    [872,0,7,CHANGAN.palaceGate,0,.115],
    [915,0,9,-254,0,.245],
    [969,0,19,-297,0,.27],
    [1000,0,21,CHANGAN.platform+23,0,.342]
  ];
  let position=0;
  const keys=new Set();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let renderer,camera,world,atlas,frame=0,last=0,drag,walk=0,lift=0,level=0,lost=false;
  let presets=cityPresets,detail=null,previousLevel=0,radius=0,tilt=0;
  let settling=0,compact=false,sample=0;
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  const notice=message=>{status.textContent=message;status.hidden=!message};
  function scheduleFrame(){
    if(world&&!frame&&!lost&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  // Every fresh camera input invalidates any subpixel samples still pending.
  function request(){
    sample=0;
    scheduleFrame();
  }
  function stop(){
    drag=null;walk=lift=0;keys.clear();
    clearTimeout(settling);settling=0;
    cancelAnimationFrame(frame);frame=last=0;
  }
  // Use the display's physical pixels up to the selected budget. Round the
  // viewport and the backing store together, including fractional Windows DPI.
  function drawingSize(moving){
    const fine=quality.value==='fine';
    const budget=fine?(moving?1920*1080:2560*1440):(moving?805000:1900000);
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
    const scale=Math.min(devicePixelRatio,fine?2:1.5,Math.sqrt(budget/(w*h)));
    return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];
  }
  function resolution(moving){
    const [w,h]=drawingSize(moving);
    if(canvas.width!==w||canvas.height!==h)renderer.setDrawingBufferSize(w,h,1);
    compact=moving;
    if(!moving)pixels.textContent='静止 '+w+' × '+h+'　近景移动 '+drawingSize(true).join(' × ');
  }
  quality.onchange=()=>{
    try{localStorage.setItem(qualityKey,quality.value)}catch{/* Session only. */}
    if(!lost){resolution(false);request()}
  };
  function pointerMotion(){
    if(!detail)return;
    clearTimeout(settling);
    settling=setTimeout(()=>{settling=0;request()},140);
  }
  function size(){
    resolution(false);
    camera.aspect=innerWidth/innerHeight;
    if(atlas.active){atlas.resize();request();return}
    camera.fov=framing();camera.updateProjectionMatrix();request();
  }
  const onAxis=view=>view==='gate'||view==='terrace';
  function framing(){
    if(!route.hidden)return camera.aspect<.85?82:65;
    const {view,span=0}=presets[level];
    const limit=onAxis(detail)?112:detail?102:78;
    return Math.min(limit,Math.max(view[5],2*Math.atan(span/camera.aspect)*180/Math.PI));
  }
  function routePosition(value){
    position=clamp(value,0,1000);
    const end=path.findIndex((p,i)=>i>0&&p[0]>=position);
    const a=path[end-1],b=path[end],t=(position-a[0])/(b[0]-a[0]);
    const [,x,y,z,yaw,pitch]=a.map((v,i)=>v+(b[i]-v)*t);
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
    progress.value=Math.round(position);
    const south=z>CHANGAN.festivalEnd&&z<CHANGAN.southGate-70;
    const nearest=south?-1:Math.round(position/200);
    const name=south?'大道南段':stops[nearest].textContent;
    heading.textContent=name;
    progress.setAttribute('aria-valuetext',name+'附近');
    stops.forEach((button,i)=>{
      if(i===nearest)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
    request();
  }
  // Keep the original six slider stops, but limit travel in metres per
  // second on the much longer approach. The same rate applies in reverse.
  function advanceTour(delta){
    const dir=Math.sign(delta);
    let next=position,remaining=Math.abs(delta);
    while(remaining>0){
      const end=path.findIndex((p,i)=>i>0&&(dir>0?p[0]>next:p[0]>=next));
      if(end<0||next===0&&dir<0)break;
      const a=path[end-1],b=path[end],limit=dir>0?b[0]:a[0];
      const rate=Math.min(46,72*(b[0]-a[0])/Math.abs(b[3]-a[3]));
      const duration=Math.abs(next-limit)/rate;
      if(remaining<duration){next+=dir*remaining*rate;break}
      remaining-=duration;next=limit;
    }
    routePosition(next);
  }
  function setTour(active){
    stop();
    route.hidden=!active;
    tour.setAttribute('aria-pressed',String(active));
    tour.textContent=active?'返回机位':'沿线巡览';
    hint.textContent=active?'拖动进度条或按 W / S 前后巡览　·　拖动画面环顾':normalHint;
    if(active){
      camera.fov=framing();camera.updateProjectionMatrix();
      routePosition(position);
    }
  }
  function orbitTo(yaw,pitch,distance){
    const orbit=presets[level].orbit;
    radius=clamp(distance,...orbit.r);
    if(orbit.arc)yaw=clamp(yaw,-orbit.arc,orbit.arc);
    const x=(orbit.x??0)+Math.sin(yaw)*radius,z=orbit.z+Math.cos(yaw)*radius;
    const y=clamp(orbit.y-radius*Math.tan(clamp(pitch,-1.3,1.3)),...orbit.height);
    tilt=Math.atan2(orbit.y-y,radius);
    // Lift smoothly over the lantern posts when crossing either side bridge.
    const clearance=orbit.clearance?.(x,z)??7.2*clamp((10-Math.abs(z))/6,0,1);
    camera.position.set(x,Math.max(y,clearance),z);
    camera.rotation.set(Math.atan2(orbit.y-camera.position.y,radius),yaw,0,'YXZ');
  }
  function choose(i){
    stop();
    if(atlas.active){
      atlas.leave();
      history.replaceState(null,'','#');
    }
    if(!route.hidden)setTour(false);
    level=i;
    const {view,orbit,fit}=presets[i];
    camera.fov=framing();camera.updateProjectionMatrix();
    const [x,y,z,yaw,pitch]=fit?fit(camera.aspect*Math.tan(camera.fov*Math.PI/360)):view;
    if(orbit){
      const dx=x-(orbit.x??0),r=Math.hypot(dx,z-orbit.z);
      orbitTo(Math.atan2(dx,z-orbit.z),Math.atan2(orbit.y-y,r),r);
    }else{
      camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
    }
    const travelHint=detail==='gate'&&(i===0||i===3)?'按 W 穿门登台　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='terrace'&&i===2?'按 W 登阶至宫门　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='quchi'&&i===0?'按 W 入坊　·　靠岸后按 A 到花桥　·　H 隐藏界面':
      detail==='quchi'&&i===2?'按 W 过桥　·　到树下按 D 过第二座桥　·　H 隐藏界面':
      detail==='seasons'&&i===0?'按 W 下阶到树前　·　[ ] 换节气　·　H 隐藏界面':
      detail==='seasons'&&i===3?'按 W 过桥　·　拖动沿廊转向　·　[ ] 换节气':
      detail==='west'&&i<2?'按 W 穿过长街登上站台　·　按 F 切换光照　·　H 隐藏界面':
      detail==='west'?'WASD 移动　·　拖动环顾　·　按 F 切换光照　·　H 隐藏界面':
      detail==='dali'&&i===1?'按 W 穿过双阙　·　Shift 加速　·　按 F 切换光照　·　H 隐藏界面':
      detail==='dali'&&i===2?'按 W 上阶至镜前　·　按 F 切换光照　·　H 隐藏界面':
      detail==='chongming'&&i===1?'按住 W 过桥登台　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='chongming'?'按 2 沿水阶进殿　·　按 3 近看重明鸟　·　L 返回长安　·　H 隐藏界面':
      detail==='jingwei'&&i===1?'按住 W 穿过双灯登上台阶　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='jingwei'?'按 2 走入中廊　·　按 F 看柱灯与绣幡　·　I 返回长安　·　H 隐藏界面':
      detail==='yanwu'&&i===1?'按住 W 登西阶　·　到鼓前向左绕行　·　向右可上圆台　·　H 隐藏界面':
      detail==='yanwu'&&presets[i].walk?'WASD 绕场行走　·　Shift 加速　·　1 回楼座　·　U 返回长安':
      detail==='yanwu'?'2 登西阶　·　F 看乐架　·　G 看金幢　·　R 到桩下　·　U 返回长安　·　H 隐藏界面':
      detail==='fanwu'&&i===4?'拖动俯瞰环轨　·　1 回库厅　·　2 到领取处　·　B 返回长安':
      detail==='fanwu'?'WASD 行走　·　2 到领取处　·　F 看悬臂　·　B 返回长安　·　H 隐藏界面':
      detail==='taiji'&&(i===4||i===7)?'拖动环顾　·　WASD 移动机位　·　G 到圆庭步行　·　P 返回长安':
      detail==='taiji'&&i===6?'按 W 登阶入殿　·　转身过桥到南门　·　Shift 加速　·　P 返回长安':
      detail==='taiji'&&i===0?'按 W 沿红毯登阶　·　3 看御座　·　G 到圆庭　·　P 返回长安':
      detail==='taiji'?'WASD 行走　·　5 俯看圆庭　·　F 到东廊　·　R 望宫阙　·　P 返回长安':
      detail==='guishi'&&i===0?'按 W 入市　·　炉前左转去码头　·　4 到后巷　·　N 返回长安':
      detail==='guishi'&&i===3?'按 W 入巷　·　沿左侧长阶上茶市　·　从右侧石阶下楼　·　N 返回长安':
      detail==='guishi'&&(i===4||i===5)?'拖动环顾　·　WASD 微调机位　·　4 到后巷　·　G 到码头　·　N 返回长安':
      detail==='guishi'?'WASD 行走　·　F 看悬车　·　R 看飞舟　·　N 返回长安　·　H 隐藏界面':
      detail==='xuandu'&&i===0?'按 W 进山门　·　绕炉穿殿　·　Shift 加速　·　T 返回长安':
      detail==='xuandu'&&i===3?'按 A 左移到阶前，转向台阶再按 W 登台　·　3 回到院中　·　T 返回长安':
      detail==='xuandu'&&i===7?'向右上木桥　·　过桥后向左转上石阶　·　T 返回长安':
      detail==='xuandu'?'WASD 行走　·　G 看瀑布　·　R 到两仪门　·　T 返回长安　·　H 隐藏界面':
      detail==='archive'&&i===1?'按 W 下阶穿过圆台　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='yuan'?'WASD 在莲座间行走　·　拖动环顾　·　Y 返回长安　·　H 隐藏界面':
      detail==='omen'&&i===3?'按住 W 上阶　·　左转可穿过谛听门　·　H 隐藏界面':
      detail==='omen'?'WASD 移动　·　按 F 看门顶轮徽　·　按 4 到台阶前　·　Z 返回长安':
      detail==='council'&&i===1?'按住 W 登台　·　抬头看天灯　·　按 S 退下台阶':
      detail==='council'&&i===3?'按 W 从书案间下阶　·　拖动环顾　·　按 2 到发言台前':
      detail==='council'?'按 2 到发言台前　·　按 4 走入席间　·　V 返回长安　·　H 隐藏界面':
      detail==='archive'&&i===3?'按 F 切换北墙　·　WASD 移动　·　滚轮变焦　·　H 隐藏界面':normalHint;
    hint.textContent=orbit?'拖动绕看　·　W / S 远近　·　滚轮变焦　·　H 隐藏界面':travelHint;
    heading.textContent=buttons[i].textContent;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    request();
  }
  function look(yaw,pitch){
    if(atlas.active)atlas.interrupt();
    if(!atlas.active&&presets[level].orbit){
      orbitTo(camera.rotation.y-yaw,tilt+pitch,radius);
    }else{
      camera.rotation.y+=yaw;
      camera.rotation.x=clamp(camera.rotation.x+pitch,-1.49,1.49);
    }
    request();
  }
  function draw(time){
    frame=0;
    const dt=last?Math.min((time-last)*.001,.08):.016;
    last=time;
    const axis=(pos,neg)=>Number(keys.has(pos))-Number(keys.has(neg));
    const f=axis('KeyW','KeyS')+walk,s=route.hidden?axis('KeyD','KeyA'):0;
    const vertical=atlas.active&&!atlas.walking?axis('KeyE','KeyQ')+lift:0;
    const yaw=camera.rotation.y, pos=camera.position;
    const step=dt*(reduced.matches?.55:1);
    const pace=step*(keys.has('ShiftLeft')?2.25:1);
    let flying=false;
    if(atlas.active){
      if(f||s||vertical)atlas.move(f,s,vertical,pace);
      else if(!modalOpen())flying=atlas.transit(dt,keys.has('ShiftLeft'));
    }else if(presets[level].orbit){
      if(f||s)orbitTo(yaw+s*pace*.84,tilt,radius-f*pace*presets[level].speed);
    }else if(route.hidden){
      const preset=presets[level];
      const distance=pace*preset.speed/Math.max(1,Math.hypot(s,f));
      const dx=distance*(s*Math.cos(yaw)-f*Math.sin(yaw));
      const dz=-distance*(f*Math.cos(yaw)+s*Math.sin(yaw));
      if(preset.walk){
        preset.walk(pos,dx,dz);
      }else if(preset.onFoot){
        walkPalaceAxis(pos,dx,dz);
        pos.y=preset.view[1]+gateFloor(pos.z)-gateFloor(preset.view[2]);
      }else{
        pos.x+=dx;pos.z+=dz;
        if(!detail&&level===2)world.avoidVisitors(pos);
        pos.x=clamp(pos.x,...preset.x);
        pos.z=clamp(pos.z,...preset.z);
      }
    }else if(f && ((f>0&&position<1000)||(f<0&&position>0))){
      advanceTour(f*pace);
    }
    const x=axis('ArrowLeft','ArrowRight'),y=axis('ArrowUp','ArrowDown');
    if(x||y)look(x*step*1.45,y*step*1.1);
    if(atlas.active)atlas.updateLabels();
    const moving=!!detail&&!!(f||s||x||y||settling);
    if(moving!==compact)resolution(moving);
    const refine=world.draw(renderer,camera,moving,detail==='terrace'?gatePresets.length+level:level,sample);
    if(refine){sample++;scheduleFrame()}
    if((route.hidden&&(f||s))||x||y||flying||vertical)request();else last=0;
  }
  function releaseWorld(){
    if(!world)return;
    world.dispose();
    world=null;
    renderer.renderLists.dispose();
  }
  function buildWorld(){
    const build=areas[detail]?.build??createCity;
    const initial=detail==='seasons'?selectedTerm:displays[detail]?.index;
    if(!lost)world=build(THREE,new THREE.Scene(),initial);
  }
  function loadLocation(landmark){
    const name=location.hash.slice(1);
    const next=Object.prototype.hasOwnProperty.call(areas,name)?name:null;
    const place=atlas.read(name),returning=!!detail;
    const fromAtlas=atlas.active?atlas.href:null;
    if(fromAtlas&&!place)atlas.leave(!!next);
    if(!world||detail!==next){
      stop();
      if(next&&!detail){
        previousLevel=level;
        district.href=fromAtlas??(route.hidden?'#':'#tour');
      }else if(!next)district.href='#pavilion';
      if(!route.hidden)setTour(false);
      // Switching between the two ends of the approach only changes cameras.
      if(!(onAxis(detail)&&onAxis(next)))releaseWorld();
      detail=next;
      const area=areas[detail];
      presets=area?.presets??cityPresets;
      const labels=area?.labels??cityLabels;
      if(!world)buildWorld();
      main.classList.toggle('pavilion',detail==='pavilion');
      main.classList.toggle('gate',onAxis(detail));
      main.classList.toggle('quchi',detail==='quchi');
      main.classList.toggle('seasons',detail==='seasons');
      main.classList.toggle('west',detail==='west');
      main.classList.toggle('honglu',embassyRooms.includes(detail));
      main.classList.toggle('xuandu',detail==='xuandu');
      main.classList.toggle('guishi',detail==='guishi');
      main.classList.toggle('taiji',detail==='taiji');
      westLink.hidden=!!detail;
      for(const link of courtLinks){
        main.classList.toggle(link.id,detail===link.id);
        link.hidden=detail?!courtRooms.includes(detail)||link.id===detail:link.id!=='archive';
      }
      const nearby=bureauGroups.find(group=>group.includes(detail))?.filter(id=>id!==detail)??[];
      bureauLinks.forEach((link,i)=>{
        const to=nearby[i];
        link.hidden=!to;
        if(!to)return;
        link.href='#'+to;
        link.textContent=areas[to].name;
        link.title='进入'+areas[to].name+'（'+areas[to].key+'）';
      });
      const display=displays[detail];
      indexModes.hidden=!display;
      if(display){
        indexModes.setAttribute('aria-label',display.title);
        modes.forEach((button,i)=>{
          button.textContent=display.labels[i];
          button.setAttribute('aria-pressed',String(i===display.index));
        });
      }
      almanac.hidden=detail!=='seasons';
      main.classList.toggle('detail',!!detail);
      tour.hidden=!!detail;
      gate.hidden=!!detail&&detail!=='terrace';
      terrace.hidden=!!detail&&detail!=='gate';
      quchiLink.hidden=!!detail&&detail!=='seasons';
      seasonLink.hidden=detail!=='quchi';
      district.querySelector('span').textContent=detail?'返回长安':'长乐水榭';
      district.title=area?'返回长安（'+area.key+'）':'进入长乐水榭（6）';
      document.title='长安 · '+(area?.place??'上元夜游');
      document.querySelector('h1').textContent=area?.name??'长安';
      document.querySelector('header span').textContent=area?.seal??'盛会';
      document.querySelector('#heading').textContent=area?.place??'夜游长安';
      for(const id of Object.keys(areas))document.querySelector('#'+id+'-help').hidden=detail!==id;
      document.querySelector('#city-help').hidden=!!detail;
      canvas.setAttribute('aria-label',area?.alt??cityDescription);
      buttons.forEach((b,i)=>{
        b.hidden=i>=presets.length;
        b.textContent=labels[i];
      });
      hint.textContent=normalHint;
      const initial=landmark?presets.findIndex(p=>p.id===landmark):0;
      choose(detail?Math.max(0,initial):previousLevel);
    }
    if(place){
      stop();
      if(!route.hidden)setTour(false);
      atlas.enter(place,returning);
    }else if(location.hash==='#tour')setTour(true);
    else if(!route.hidden||fromAtlas&&!detail)choose(level);
    if(!lost)notice('');
  }
  function loadError(error){
    console.error(error);
    const reason=error instanceof ReferenceError?'缺少场景组件。':'场景初始化失败。';
    sceneStartup.fail(reason+' '+error.message);
  }
  // A fragment link can reuse a tab that predates the room. Shared room
  // URLs request the current document, then join normal in-page navigation.
  function openRoomLink(){
    const url=new URL(location.href);
    const id=url.searchParams.get('room');
    if(!id||!Object.hasOwn(areas,id))return;
    if(!url.hash)url.hash=id;
    const landmark=url.hash==='#'+id?url.searchParams.get('view'):null;
    if(landmark)url.searchParams.delete('view');
    url.searchParams.delete('room');
    history.replaceState(history.state,'',url);
    return landmark;
  }
  try{
    const landmark=openRoomLink();
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
    if(!gl){
      sceneStartup.fail('浏览器无法启动 WebGL 2。请检查硬件加速或关闭多余的三维页面后重试。');
      return;
    }
    renderer=new THREE.WebGLRenderer({canvas,context:gl});
    camera=new THREE.PerspectiveCamera(65,1,.12,1200);
    atlas=createCityAtlas(THREE,camera,request,reduced);
    selectTerm(selectedTerm);size();loadLocation(landmark);
  }catch(error){
    loadError(error);
    return;
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;stop();
    // Remove the old Three.js disposal listeners before the browser
    // replaces the underlying GL context. Keep the current camera and path.
    releaseWorld();
    notice('图形设备连接中断，正在等待恢复…');
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;
    try{buildWorld();resolution(false);request();notice('')}catch(error){loadError(error)}
  });
  window.addEventListener('pagehide',e=>{
    stop();
    if(!e.persisted){releaseWorld();renderer.dispose()}
  });
  window.addEventListener('pageshow',size);
  window.addEventListener('hashchange',()=>{
    try{loadLocation()}catch(error){loadError(error)}
  });
  window.addEventListener('resize',size);
  window.addEventListener('blur',()=>{stop();if(compact)request()});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():request());
  canvas.addEventListener('pointerdown',e=>{
    if(drag)return;
    canvas.setPointerCapture(e.pointerId);drag=e;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pointerId)return;
    pointerMotion();
    const k=camera.fov*.019/innerHeight;
    look((e.clientX-drag.clientX)*k,(e.clientY-drag.clientY)*k);drag=e;
  });
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId)drag=null});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(atlas.active&&!atlas.walking){
      atlas.move(0,0,Math.sign(e.deltaY),.14);request();return;
    }
    pointerMotion();
    camera.fov=clamp(camera.fov+Math.sign(e.deltaY)*3,22,Math.max(90,framing()));
    camera.updateProjectionMatrix();request();
  },{passive:false});
  document.querySelectorAll('#walk button').forEach((b,i)=>{
    b.addEventListener('pointerdown',e=>{
      b.setPointerCapture(e.pointerId);
      if(i<2)walk=i?-1:1;
      else lift=i===2?1:-1;
      request();
    });
    b.addEventListener('lostpointercapture',()=>{if(i<2)walk=0;else lift=0});
  });
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  tour.onclick=()=>route.hidden?setTour(true):choose(level);
  progress.oninput=()=>routePosition(Number(progress.value));
  stops.forEach((b,i)=>b.onclick=()=>routePosition(i*200));
  modes.forEach((button,i)=>button.onclick=()=>selectIndex(i));
  term.onchange=()=>selectTerm(term.selectedIndex);
  document.querySelector('#earlier').onclick=()=>selectTerm(selectedTerm-1);
  document.querySelector('#later').onclick=()=>selectTerm(selectedTerm+1);
  document.addEventListener('keydown',e=>{
    if(modalOpen()||e.ctrlKey||e.altKey||e.metaKey)return;
    if((e.target===progress||e.target.tagName==='SELECT')&&e.code.startsWith('Arrow'))return;
    if(e.code==='KeyM'){
      if(!e.repeat){
        if(atlas.active)atlas.home();
        else location.hash='#city';
      }
      return;
    }
    if(atlas.active){
      if(e.code==='Digit5'){location.hash='#tour';return}
      if(e.code==='KeyG'){
        if(!e.repeat){stop();atlas.toggleWalk()}
        return;
      }
      if(e.code==='KeyQ'||e.code==='KeyE'){
        e.preventDefault();keys.add(e.code);request();return;
      }
      if(e.code==='BracketLeft'||e.code==='BracketRight'){
        if(!e.repeat)atlas.step(e.code==='BracketRight'?1:-1);
        return;
      }
    }
    if(detail==='seasons'&&['BracketLeft','BracketRight'].includes(e.code)){
      e.preventDefault();
      if(!e.repeat)selectTerm(selectedTerm+(e.code==='BracketRight'?1:-1));
      return;
    }
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();keys.add(e.code);request();
    }else if(!e.repeat){
      if(e.code==='KeyX')(detail==='west'?district:westLink).click();
      for(const id of keyedRooms){
        if(e.code==='Key'+areas[id].key)location.hash=detail===id?district.hash:'#'+id;
      }
      if(displays[detail]&&e.code==='KeyF')selectIndex((displays[detail].index+1)%modes.length);
      if(detail&&presets.length>5){
        const extra=['KeyF','KeyG','KeyR'].indexOf(e.code);
        if(extra>=0&&extra+5<presets.length)choose(extra+5);
      }
      if(e.code==='KeyH')main.classList.toggle('hidden');
      if(e.code==='Digit5')detail?choose(4):tour.click();
      if(e.code==='Digit6')district.click();
      if(e.code==='Digit7')(detail==='gate'?district:gate).click();
      if(e.code==='Digit8')(detail==='terrace'?district:terrace).click();
      if(e.code==='Digit9')(detail==='quchi'?district:quchiLink).click();
      if(e.code==='Digit0')(detail==='seasons'?district:seasonLink).click();
      if(/^Digit[1234]$/.test(e.code))choose(Number(e.code.slice(-1))-1);
    }
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  function showDialog(element){
    stop();if(compact)request();
    element.showModal();
  }
  document.querySelector('#help').onclick=()=>showDialog(dialog);
  const directoryList=createCityDirectory(directory,cityPlaces,atlas.go);
  document.querySelector('#map-directory').onclick=()=>{
    directoryList(atlas.walking);showDialog(directory);
  };
  for(const id of ['map-sources','directory-sources'])
    document.getElementById(id).onclick=()=>showDialog(sources);
  for(const element of [dialog,sources,directory])element.addEventListener('close',request);
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.addEventListener('fullscreenchange',()=>{
    full.title=document.fullscreenElement?'退出全屏':'全屏';full.setAttribute('aria-label',full.title);
  });
})();
