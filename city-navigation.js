// Pins, preset cameras and free movement share metre-based world coordinates.
const cityPlaces=[
  // Link, name, centre, camera, label priority. The guide owns interior links.
  ['core','中心城区',[0,0,-166],[0,725,372,0,-.91,65],9],
  ['mingde','明德门',[0,30,CHANGAN.southGate],[61,71,CHANGAN.southGate+97,.535,-.36,56],1],
  ['south','大道南段',[0,27,575],[-84,102,738,-.42,-.35,57],2],
  ['willows','柳荫长街',[455,26,outerCity.boulevard],[570,46,452,1.35,-.237,54],2],
  ['axis','朱雀大道',[0,8,CHANGAN.barge-50],CHANGAN.aerial,1],
  ['barge','上元楼船',[0,23,CHANGAN.barge],[27.6,40,CHANGAN.barge+47,.506,-.408,45],5],
  ['tianshu','宝相天枢',[0,67,CHANGAN.plaza],[39,67,65,.551,-.35,57],3],
  ['changle','长乐街',[CHANGAN.marketX,12,53],[87,46,138,.165,-.344,54],1],
  ['station','长乐坊车站',[outerCity.inner,14,-4],[179,46,54,.465,-.516,52],4],
  ['stage','长乐舞榭',[245,23,-18],[297,58,82,.48,-.398,52],4],
  ['canal','东水街',[422,10,-24],[417,37,74,-.051,-.232,51],2],
  ['east','东市',[793,42,-12],[871,85,96,.611,-.441,56],2],
  ['lake','东南水苑',[925,21,801],[1005,76,922,.64,-.364,55],3],
  ['quchi','曲池坊',[245,30,168],[316,85,278,.491,-.58,55],1],
  ['seasons','四季回廊',[458,23,159],[514,68,232,.654,-.53,56],4],
  ['brewery','郢酒坊',[-443,32,157],[-346,81,231,.854,-.466,57],1],
  ['honglu','鸿胪寺',[-252,37,143],[-263,52.62,270,-.118,-.318,52],1],
  ['west','西市',[-252,66,-33],[-180,74,81,.53,-.356,55],1],
  ['port','西码头',[-453,25,-157],[-364,74,-83,.773,-.46,59],2],
  ['westtower','西南塔院',[-793,75,654],[-691,89,797,.622,-.275,55],2],
  ['dali','大理寺',[-451,54,-487],[-371,79,-342,.514,-.311,51],1],
  ['archive','案牍库',[-451,36,-551],[-516,78,-611,-2.35,-.462,58],4],
  ['gate','朱雀门',[0,35,CHANGAN.palaceGate],[41,69,-94,.274,-.227,53],1],
  ['terrace','重华台',[0,22,CHANGAN.platform],[84,86,-234,.674,-.458,55],3],
  ['palace','大明宫',[0,106,CHANGAN.palace],[154,148,-219,.572,-.332,57],1],
  ...festivalTowers.map(({id,name,x,z,crown},i)=>{
    const dx=i?52:-44,dz=i?63:70;
    return [id,name,[x,crown,z],[x+dx,59,z+dz,Math.atan2(dx,dz),-.249,58],3];
  }),
  ['garden','北苑',[-143,29,-853],[-25,111,-705,.659,-.429,55],2],
  ['easttower','东北塔院',[793,92,-853],[863,110,-697,.386,-.301,54],2],
  ['temple','玄都观',[447,23,-465],[524,79,-345,.517,-.377,55],1],
  ['yuheng','虞衡司',[448,48,-249],[391,62,-105,-.358,-.18,56],1],
  ['yuan','鸢台',[448,89,-249],[513,103,-215,1.088,-.431,49],4]
].map(([id,name,point,view,priority=2])=>{
  const district=id==='seasons'?'quchi':id;
  return {id,name,point:districtPosition(district,point),view:districtPosition(district,view),priority};
});

// Sight lines into the existing street model. These are scenic stops, not
// new walk destinations or evidence of a detailed interior.
function cityVista(id,name,[x,y,z],[X,Y,Z],fov=49){
  const yaw=Math.atan2(x-X,z-Z),pitch=Math.atan2(Y-y,Math.hypot(x-X,z-Z));
  return {id,name,kind:'scenic',target:[X,Z],view:[x,y,z,yaw,pitch,fov],width:.48};
}
function cityWallViews({edge,north,south,crossing,sideGates}){
  // Use the same openings as buildCityPerimeter. Names only describe
  // their position along this model's wall.
  const views=[cityVista('north','北墙中门',[14,26,north+58],[0,15,north])];
  for(const s of [-1,1]){
    const side=s<0?'west':'east',name=s<0?'西':'东',x=crossing*s;
    views.push(cityVista('north-'+side,'北墙'+name+'门',[x+s*23,32,north+63],[x,16,north]),
      cityVista('south-'+side,'南墙'+name+'门',[x-s*31,24,south+55],[x,15,south]));
    sideGates.forEach((z,i)=>views.push(cityVista(side+'-'+(i+1),name+'墙'+'北中南'[i]+'门',
      [s*(edge+61),24,z+23],[s*edge,16,z])));
  }
  return views;
}

function freightCameras({id,name,a,at,y,inner,toe,half,level,runs}){
  const prefix=name.slice(0,2);
  return [
    {id:id+'-steps',name:prefix+'折梯',view:[...at(inner,level(runs-1)+1.72,toe-half),a+Math.PI,.291,74]},
    {id,name,view:[...at(7.42,y+1.72,0),a+Math.PI/2,.072,72]},
    {id:id+'-goods',name:prefix+'货架',view:[...at(4.53,y+1.72,3.27),a+1.891,.016,67]}
  ];
}
function beaconCameras(plot){
  const {at,west,front,road,bend,aisle,top}=beaconCourt(plot);
  function lens(id,name,u,v,yaw,pitch,fov,y=top){
    const [x,z]=at(u,v);
    return {id,name,view:[x,y+1.72,z,yaw,pitch,fov]};
  }
  return [
    lens('light',west?'西塔花冠':'东塔花冠',0,road,front,west?.712:.63,west?83:76,0),
    lens('stairs',west?'西塔七级石阶':'东塔七级石阶',0,21,front,.185,66,0),
    lens('court',west?'西塔铜饰':'东塔铜座',-bend,aisle,front-.999,.274,69),
    west?lens('gallery','廊外望大理寺',-aisle,bend,.099,.17,51):
      lens('gallery','石阶回望',1.372,aisle,-2.385,-.143,68)
  ];
}
const cityCloseups=new Map([
  ...festivalTowers.map(plot=>[plot.id,beaconCameras(plot)]),
  ['mingde',[
    {id:'overlook',name:'西侧斜望',view:[-72.373,69.136,1175.555,-.63934,-.35246,28.183],width:.51},
    {id:'bridge',name:'引桥入城',foot:true,view:[-3.81,0,1097,-.057,.337,57]},
    {id:'lotus',name:'莲灯与水榭',view:[7.95,5.97,1076,-.644,-.167,49]},
    {id:'eaves',name:'飞檐重阁',view:[-15.1,36.8,1072.81,-.421,.052,38]},
    {id:'silk',name:'墙楼垂幡',view:[28.3,18.36,1074,-.563,-.041,42]},
    {id:'arch',name:'门下仰望',foot:true,view:[-2.91,0,1061.5,-.042,.587,71]},
    {id:'leaf',name:'铜铺首',view:[-3.741,4.22,1044.77,1.181,.181,45]},
    {id:'vault',name:'门道藻井',view:[2.1,15.57,1041,.358,.884,61]},
    {id:'desk',name:'验关案',foot:true,view:[4.913,0,1051.6,-.918,-.387,58]},
    {id:'pass',name:'过所与印',view:[5.684,1.953,1050.957,-1.169,-.72,37],width:.519},
    {id:'north',name:'门内回望',foot:true,view:[4.587,0,991,3.029,.341,65]},
    {id:'arcade',name:'东榭看莲',view:[19.92,3.875,1061.919,2.338,.104,61]},
    {id:'double',name:'西堤重檐',view:[-51,3.07,1052.6,Math.PI,.427,68]},
    {id:'jetty',name:'东堤栈桥',view:[76,2.94,1047.415,Math.PI,.158,65]},
    {id:'wharf',name:'码头系舟',view:[22.1,1.966,1099.45,-.541,.144,66]},
    {id:'ferry',name:'篷下望城',view:[26,2.916,1091,.396,.019,67]},
    {id:'prow',name:'西舟灯影',view:[-43.553,2.921,1091,-.541,.246,69]},
    cityVista('approach','明德门引桥',[6,10,CHANGAN.southGate+80],[0,19,CHANGAN.southGate],55),
    cityVista('boats','门外船埠',[87,14,CHANGAN.southGate+68],[46,2,CHANGAN.southGate+49])
  ]],
  ['south',[
    {id:'steps',name:'灯道登阶',view:[11,1.72,654,-1.57,.335,70]},
    {id:'hide',name:'东楼朱雀鼓',view:[22.58,5.72,666.438,-.832,.448,71]},
    {id:'passage',name:'双鼓夹道',view:[22.58,5.72,654,-1.571,.347,72]},
    {id:'rim',name:'西楼北廊',view:[-35.42,5.72,641.562,-2.201,.321,68]},
    cityVista('drums','大道双鼓楼',[0,14,714],[0,14,654],54),
    cityVista('court','鼓楼正面',[24,10,672],[29,10.23,660.7],56)
  ]],
  ['tianshu',[
    {id:'festival',name:'灯廊望天枢',view:[0,1.72,80,-.125,.373,47.53]},
    {id:'ascent',name:'宝相南阶',view:[0,1.72,30.5,0,.292,72]},
    {id:'lantern',name:'环台铜灯',view:[22.009,4.162,4.378,.732,.104,68]},
    {id:'petal',name:'莲瓣下',view:[0,4.078,19.35,-1.349,.276,74]},
    {id:'bridge',name:'北台望御桥',view:[0,4.073,-21.55,0,.04,57]},
    cityVista('crown','仰望天枢花冠',[-1.6,3.4,44],[0,43,CHANGAN.plaza],62),
    cityVista('silk','天枢绸带',[-24,27,37],[0,33,CHANGAN.plaza],57)
  ]],
  ['gate',[
    {id:'maple',name:'东堤望御桥',view:[56,4.035,-128.2,.935,.216,66]},
    {id:'veranda',name:'西榭看立鼓',view:[-65,4.08,-147.42,-.79,.195,63]},
    {id:'moon',name:'檐下望月',view:[-183,4.08,-148,-.869,.19,68]},
    {id:'passage',name:'翼楼穿廊',view:[-33.18,4.86,-248.93,1.58,.163,65]},
    {id:'pier',name:'东塔水门',view:[92,4.045,-245.6,-3.09,.08,64]},
    {id:'bank',name:'西岸灯影',view:[-167,4.11,-218.8,-1.707,.201,60]},
    {id:'coffer',name:'重檐藻井',view:[-245,4.045,-234,Math.PI,.255,63]}
  ]],
  ['terrace',[
    {id:'pavilion',name:'东亭花窗',view:[23.7,15.377,-376,-1.738,.312,68]},
    {id:'lotus',name:'东池望莲',view:[32.675,15.837,-374.1,3.423,.069,67]},
    {id:'porch',name:'西亭回望',view:[-33.18,15.837,-375.194,-1.27,.125,65]}
  ]],
  ['stage',[
    {id:'west',name:'西桥灯亭',view:[221,5.745,-18,Math.PI/2,.092,68]},
    {id:'east',name:'东桥回望',view:[277,6.02,-18,Math.PI/2,.073,62]},
    {id:'under',name:'桥下栈道',view:[217.85,3.35,-7,.028,-.043,71]},
    {id:'landing',name:'南桥望莲台',view:[257,3.367,28,.304,.057,51]},
    {id:'steps',name:'西侧廊阶',view:[213,3.48,-5,0,.148,67]},
    {id:'north',name:'北堤回望',view:[245,3.35,-38,Math.PI,.185,69]},
    {id:'cabin',name:'西舟篷下',view:[230,2.916,39,-.376,.051,69]},
    {id:'bow',name:'东舟灯影',view:[256.553,2.921,39,.246,.108,64]},
    {id:'reed',name:'北泊望桥',view:[245,2.916,-53,Math.PI,.085,66]}
  ]],
  ['west',[
    {id:'underpass',name:'地下诡市入口',view:[-638,1.72,83,0,.034,65]},
    {id:'descent',name:'灯廊长阶',view:[-638,-12.412,53.917,0,-.534,71]},
    {id:'berth',name:'市楼后站台',view:[-792,9.056,-35.97,1.164,.14,74]},
    {id:'transfer-steps',name:'市楼转运梯',view:[...freightHub.at(freightHub.inner,
      freightHub.level(4)+1.72,freightHub.toe-freightHub.half),-Math.PI/2,.365,76]},
    {id:'transfer',name:'市楼上廊',view:[-792,24.858,-36.826,-1.348,.083,76]},
    {id:'split',name:'高架分岔口',view:[-785.26,25.01,-36.826,-1.21,-.059,74]},
    ...freightCameras(freightYards[0]),...freightCameras(freightYards[2]),
    cityVista('clock','西市市楼',[-782,40,20],[-792,47,-33],52),
    cityVista('freight','西市货运线',[-901,66,13],[-745,20,-41],45),
    cityVista('yard','西仓卸货场',[-1068,46,-12],[-1128,18,-36]),
    cityVista('inland','内街高架',[-137,36,-60],[-211,23,-71],44),
    cityVista('siding','酒坊支线',[-493,47,137],[-558,25,96],42)
  ]],
  ['port',[
    ...freightCameras(freightYards[1]),
    cityVista('quay','西码头泊船',[-488,25,-198],[-468,3,-157],48),
    cityVista('freight','河港货站',[-422,35,-181],[-453,23,-149]),
    {id:'planks',name:'西埠跳板',view:[-506,4.03,-154,-1.43,.007,72]},
    {id:'cabin',name:'货舟篷下',view:[-464,2.914,-154,.154,.067,66]},
    {id:'bow',name:'船头望栈桥',view:[-389,2.914,-133.553,.637,.029,72]},
    {id:'eaves',name:'埠头歇脚亭',view:[-474,4.03,-184.41,3.02,.275,75]},
    {id:'store',name:'北仓夹巷',view:[-457,3.96,-234,-1.43,.145,67]},
    {id:'north',name:'北岸望货港',view:[-457,3.96,-216.7,2.96,.17,68]}
  ]],
  ['quchi',[
    {id:'west',name:'西堤客舍',view:[698.942,1.744,1003,.212,.142,74]},
    {id:'east',name:'东堤客舍',view:[872.342,2.769,1003,.308,.13,71]},
    {id:'willow',name:'北岸入榭',view:[713,1.71,874,Math.PI,.158,74]},
    {id:'decks',name:'西榭连桥',view:[713,3.505,934,.006,.023,71]},
    {id:'screen',name:'隔水望画屏',view:[724.338,3.486,956,-1.408,.258,71]},
    {id:'eastbank',name:'东榭望阁',view:[856.338,3.449,956,-1.197,.109,77]},
    {id:'jetty',name:'东埠望舟',view:[865,2.81,947,.038,.068,67]},
    {id:'ferry',name:'篷下望水榭',view:[865,2.932,935.4,1.627,.019,69]},
    {id:'bow',name:'船头望三桥',view:[861.553,2.924,935.4,-1.761,.049,65]}
  ]],
  ['seasons',[
    {id:'crossing',name:'三桥望廊',view:[915,2.806,947,-1.571,.055,62]},
    {id:'west',name:'西廊登楼',view:[955.938,3.91,944.054,-1.571,.315,71]},
    {id:'turn',name:'半梯望秋阁',view:[968.1,6.61,944.054,.381,.036,67]},
    {id:'summer',name:'夏阁穿廊',view:[955.938,3.899,983.062,-1.408,.058,75]},
    {id:'winter',name:'冬阁望檐',view:[1028.062,3.872,910.938,.169,.104,73]},
    {id:'spring',name:'廊下望春阁',view:[1011,3.907,983.062,-1.694,.062,76]}
  ]],
  ['garden',[
    cityVista('islands','北苑水榭',[-44,24,-793],[-76,8,-857]),
    cityVista('halls','北苑殿廊',[35,50,-616],[94,13,-681]),
    {id:'entry',name:'苑门穿廊',view:[14,1.742,-677,-1.58,.183,72]},
    {id:'court',name:'殿前望重檐',view:[94,5.24,-677,.053,.285,80]},
    {id:'arcade',name:'北苑东廊',view:[151,5.79,-686,0,.05,68]},
    {id:'north',name:'北苑长阶',view:[94,1.731,-1093,Math.PI,.134,64]},
    {id:'moon',name:'月下水榭',view:[-76,3.115,-789,.003,.144,70]},
    {id:'west',name:'西屿回望',view:[-51.612,4.041,-856.651,2.624,.062,69]},
    {id:'rock',name:'西池叠石',view:[-143,3.108,-802,0,.398,72]},
    {id:'breeze',name:'花屿看塔',view:[220,4.09,-811.047,-1.112,.104,66]},
    {id:'pine',name:'东屿灯桥',view:[305,3.112,-826,.007,.184,65]}
  ]],
  ['willows',[
    {id:'lane',name:'柳下石街',view:[489,1.72,420,1.728,.124,60]},
    {id:'west',name:'西段门楼',view:[-975,1.72,422,1.699,.314,71]},
    {id:'approach',name:'长街东桥',view:[1047.88,1.72,432,-1.273,.037,74]},
    {id:'crossing',name:'桥头望灯架',view:[1066.5,2.775,419.65,1.653,.091,58]},
    cityVista('gate','长街红楼',[499,5,outerCity.boulevard],[455,12,outerCity.boulevard],55)
  ]],
  ['canal',[
    cityVista('boats','水街廊桥',[418,11,29],[422,4,-15]),
    {id:'entry',name:'南岸登桥',view:[422,3.44,47,0,.079,72]},
    {id:'gallery',name:'西岸长廊',view:[405,3.28,29,.012,.002,65]},
    {id:'cross',name:'北桥望楼',view:[422,3.44,-11,.087,.123,69]},
    {id:'willow',name:'南泊看廊',view:[422,2.921,9.447,1.794,.127,68]},
    {id:'canopy',name:'东楼篷下',view:[422,2.916,-59,-1.624,.082,68]},
    {id:'lock',name:'北渠舟头',view:[422,2.921,-100.553,3.017,.092,61]},
    {id:'arm',name:'支河灯舟',view:[463.12,1.72,40,-2.551,.052,64]}
  ]],
  ['lake',[
    cityVista('isles','水苑花屿',[919,33,852],[958,10,796]),
    {id:'south',name:'花桥上岛',view:[959,4.08,853,.021,.171,66]},
    {id:'pink',name:'花下看楼',view:[738,4.08,843,.093,.155,66]},
    {id:'moon',name:'花窗步月',view:[803,4.08,800.594,-.824,.192,69]},
    {id:'turn',name:'西池回廊',view:[829,4.126,801.5,1.005,.039,68]},
    {id:'eaves',name:'东池连廊',view:[991,4.126,802,-1.756,.032,68]},
    {id:'bank',name:'水榭回望',view:[1023,4.08,822.916,2.831,-.061,68]}
  ]],
  ['east',[
    cityVista('lantern','东市灯楼',[793,10,41],[793,22,-12],58),
    {id:'approach',name:'灯楼南阶',view:[793,1.82,32,0,.37,76]},
    {id:'circle',name:'环台望灯',view:[793,5.12,7.63,-1.059,.313,73]},
    {id:'gallery',name:'东市西廊',view:[745,2.28,-35,Math.PI,.006,65]},
    {id:'tea',name:'檐下茶铺',view:[845.43,1.812,-12,-2.472,.093,68]},
    {id:'street',name:'东市长街',view:[867,1.739,33,.163,.079,67]}
  ]],
  ['easttower',[
    {id:'rise',name:'八层塔南阶',view:[793,1.721,-794,0,.462,79]},
    {id:'under',name:'八层塔檐下',view:[818,5.536,-828,1.035,.173,73]},
    {id:'wing',name:'南廊转角',view:[827,2.268,-802,-1.575,.003,66]}
  ]],
  ['westtower',[
    {id:'rise',name:'六层塔南阶',view:[-801,1.827,710,-.15,.443,73]},
    {id:'under',name:'绕塔看灯',view:[-818,5.54,679,-.218,.306,74]},
    {id:'wing',name:'林间西廊',view:[-885,2.275,686,0,.016,67]}
  ]],
  ['core',[
    {id:'eastbank',name:'东桥望虞衡司',view:[368.65,2.775,-154,-.566,.216,71]},
    {id:'westbank',name:'西桥看机关塔',view:[-367.66,2.775,-152,.311,.142,63]},
    ...cityWallViews(outerCity)
  ]],
  ['barge',[
    {id:'prow',name:'皇家巡游',view:[-4.45,14.69,181.46,-.18,-.039,32.1],width:.346},
    {id:'side',name:'舷灯重檐',view:[-12,16.25,177,-.387,-.092,37.81],width:.48},
    {id:'porch',name:'绣帷廊窗',view:[-.71,12.38,157.31,-.064,.175,48]},
    {id:'wing',name:'卷翎铜翼',view:[4.72,12.13,168.81,.413,-.14,36.5],width:.47},
    {id:'keel',name:'街心仰望',foot:true,view:[-2.1,0,154.08,-.288,.583,57]},
    {id:'stern',name:'船尾回望',view:[8.421,11.81,126,2.436,.074,51]}
  ]],
  ['changle',[
    {id:'cross',name:'上元灯市',view:[55.2,1.56,94.796,-1.27393,.3079,46],width:.828},
    {id:'wings',name:'街口双像',view:[59.457,4.36,94.88,-.75844,.08029,72]},
    {id:'grip',name:'持盖木像',view:[64.362,5.76,90.177,.62022,.07841,25],width:.44},
    {id:'canopy',name:'华盖垂穗',view:[58.884,4.156,88.225,-1.426,.625,56]},
    {id:'pipe',name:'吹奏木像',view:[68.876,5.725,90.393,-.70223,.4462,37],width:.529},
    {id:'little',name:'青鲤灯楼',view:[57.798,2.254,91.424,-.561,.02265,47],width:.744},
    {id:'wonton',name:'云纹馄饨摊',view:[61.864,2.11,92.131,-.56234,.144,60]},
    {id:'steam',name:'双印云牌',view:[62.163,5.397,89.728,-.92088,-.03041,27],width:.38},
    {id:'counter',name:'食案与竹屉',view:[63.451,1.81,88.197,-.59142,-.1817,52],width:.512},
    {id:'sign',name:'长乐花牌',view:[71.261,6.425,87.796,-1.12921,.07888,37],width:.461},
    {id:'koi',name:'鱼灯铜冠',view:[63.102,7.775,94.822,-2.11813,-.05795,26],width:.437},
    {id:'street',name:'过街灯楼',view:[79.223,2,90.237,-1.724,.377,60]},
    {id:'lantern',name:'凌空灯廊',view:[96.4,13.391,91.052,-1.58095,.40653,69],width:1.034},
    {id:'bridge',name:'跨街灯桥',view:[69.31,2.685,90.292,-.115,.247,57]},
    {id:'lookout',name:'桥头望楼',view:[69.45,11.264,81.908,-1.03169,.00911,41],width:.51},
    {id:'chimes',name:'檐下编钟',view:[66.84,1.854,40.285,.921,.279,51]},
    {id:'box',name:'机关八音盒',view:[74.41,1.824,36.39,-1.327,-.303,43]},
    {id:'gear',name:'音梳与齿轮',view:[75.08,1.834,36.181,-1.459,-.714,35],width:.51},
    {id:'toe',name:'灯下木梯',view:[musicStair.x,1.72,96,Math.PI,.548,70]},
    {id:'music',name:'乐楼上廊',view:[musicStair.x,6.458,musicStair.aisle,-1.58,.043,72]},
    {id:'return',name:'隔檐望街',view:[74.38,6.458,musicStair.aisle,1.14,-.023,76]},
    {id:'link',name:'曲廊灯窗',view:[78.41,6.539,102.98,1.434,-.053,72]}
  ]],
  ['station',[
    {id:'arrival',name:'长乐坊候车台',view:[143.47,2.244,13.43,.013,.096,41.6]},
    {id:'window',name:'弧窗与彩漆',view:[143.21,3.196,4.68,.412,.191,55]},
    {id:'bridge',name:'灯桥下的站廊',foot:true,view:[147.51,0,5.22,.178,.311,59]},
    {id:'lantern',name:'亭式站灯',view:[142.41,1.72,10.18,-.761,-.122,46]},
    {id:'seat',name:'车中看座',view:[141.28,3.793,-1.054,.056,.013,66]},
    {id:'axle',name:'站廊转轮',view:[147.62,1.264,3.46,-1.011,-.166,31],width:.484},
    {id:'joint',name:'两厢过板',view:[stationPlan.rail,4.392,-11.74,0,-.486,76]},
    {id:'coach',name:'后厢窗座',view:[140.23,4.392,-25.45,-2.21,-.315,76]},
    {id:'north',name:'北台下车处',view:[stationPlan.rail,2.126,-33.35,Math.PI,.374,72]},
    {id:'porch',name:'候车廊折梯',view:[155.35,7.36,stationPlan.corridor,1.612,-.114,76]},
    {id:'portico',name:'灯桥俯望',view:[146.92,7.334,stationPlan.corridor,2.849,-.434,76]},
    {id:'arcade',name:'檐边回廊',view:[145.655,7.32,-10.91,-2.932,-.043,74]},
    {id:'upstairs',name:'穿檐登桥',view:[stationPlan.upper,10.886,1.13,Math.PI,.278,77]},
    {id:'crossing',name:'双亭高桥',view:[153.21,12.476,stationPlan.bridge,1.563,-.045,72]},
    {id:'downstairs',name:'回看梯口',view:[stationPlan.upper,12.476,4.52,.004,-.634,79]}
  ]],
  ['brewery',[
    {id:'cart',name:'流动酒车',foot:true,view:[-458.79,0,122.18,-.863,.142,57]},
    {id:'wheel',name:'卷叶铜轮',foot:true,view:[-456.34,0,115.894,-1.198,-.187,54]},
    {id:'jars',name:'盲壶陈列',foot:true,view:[-456.26,0,115.14,-1.075,.387,39]},
    {id:'counter',name:'登车望街',view:[-451.205,5.334,115.556,1.14,-.204,66]},
    {id:'hall',name:'猜酒大会',foot:true,view:[-458.7,0,129.24,-1.293,.277,62]},
    {id:'still',name:'悬炉与铜槽',foot:true,view:[-456.34,0,128.54,-1.293,.214,47]},
    {id:'spout',name:'承露池',view:[-453.28,4.74,127.65,-1.293,.003,57]},
    {id:'brewing',name:'炉前铜饰',view:[-449.547,4.56,129.038,-.713,.213,64]},
    {id:'boat',name:'载酒篷舟',view:[-453.07,4.98,144.17,-.748,-.387,62]},
    {id:'brow',name:'登舟口',view:[-453.954,4.396,141.424,-1.315,-.273,78]},
    {id:'cabin',name:'篷下酒盏',view:[-447.893,2.548,139.936,.261,-.28,65]},
    {id:'bridge',name:'灯影拱桥',view:[-449.47,5.81,166,-1.098,.018,57]},
    {id:'wharf',name:'水运吊梁',view:[-376.78,5.68,166.2,.909,.024,58]},
    {id:'planks',name:'湿木栈台',view:[-378.95,3.85,161.07,.397,-.427,55]},
    {id:'hoist',name:'吊箱与绞盘',view:[-376.783,3.173,155.68,1.798,.221,69]},
    {id:'dock',name:'东埠石阶',view:[-370,1.856,154,1.571,.134,72]},
    {id:'walkway',name:'北岸酒廊',view:[-378.63,1.968,144.83,1.152,.185,65]},
    {id:'west',name:'西巷望炉',view:[-490.69,1.74,139.92,3.128,.17,65]},
    {id:'south',name:'南巷登埠',view:[-446.59,1.72,212.68,1.53,.22,65]},
    {id:'scale',name:'称酒铜秤',foot:true,view:[-459.29,0,113.64,1.65,-.011,51]},
    {id:'pour',name:'斟酒铺',view:[-451.997,3.9,110.333,-.917,-.06,67]},
    {id:'supper',name:'月窗酒席',foot:true,view:[-459.78,0,140.72,1.634,-.044,51]},
    {id:'moon',name:'席后月窗',view:[-467,3.758,141,1.426,.124,67]},
    {id:'gauze',name:'酒幌纱灯',foot:true,view:[-459.935,0,140.389,1.19,.18,33.5]},
    {id:'store',name:'南埠库铺',view:[-458.744,3.935,168,1.571,.04,59]},
    {id:'crocks',name:'库中封坛',view:[-467.45,3.923,168,-1.261,-.216,64]},
    {id:'gauge',name:'酿酒铜盘',view:[-452.15,17.27,143.34,-.868,-.098,38]},
    {id:'works',name:'炉顶回管',view:[-410,33,145,.822,-.116,65]},
    {id:'stacks',name:'酿造坊群',view:[-398,58.63,200,.851,-.46,67]},
    {id:'depot',name:'临水货站',view:[-368.6,25.5,204,1.306,.066,61]},
    ...freightCameras(freightYards[3])
  ]],
  ['yuheng',[
    {id:'water',name:'临水长桥',view:[390,27,-126,-.531,.04,64]},
    {id:'curls',name:'卷铜悬灯',foot:true,view:[445.54,0,-145,.611,.52,59]},
    {id:'landing',name:'三叠石阶',foot:true,view:[448,0,-190,0,.216,61]},
    {id:'gate',name:'机关月门',foot:true,view:[448,0,-203,0,.374,69]},
    {id:'lotus',name:'金莲托灯',foot:true,view:[450.77,0,-206.3,-.491,.505,56]},
    {id:'shangfang',name:'尚方阁',view:[448,8.62,-230,0,.194,56]},
    {id:'core',name:'机关核发放台',view:[449,8.59,-241.8,.167,.176,62]},
    {id:'gallery',name:'临池回廊',view:[433.55,14.25,-237.9,-.901,-.149,56]},
    {id:'spindle',name:'机关核内芯',view:[448.78,11.28,-244.39,.157,.262,41]},
    {id:'sockets',name:'核座近看',view:[448.37,8.695,-243.62,.25,-.17,42]},
    {id:'case',name:'西岸收核台',view:[439.3,8.96,-236.05,-.53,-.374,53]}
  ]],
  ['honglu',[
    {id:'drum',name:'海日鸿胪鼓',view:[-239.6,4.51,166.9,.436,.271,45.97],width:.827},
    {id:'court',name:'典客署东楼',view:[-269.24,3.42,174.48,-.438,.084,75.15],shift:[-.11447,.178175]},
    {id:'birds',name:'锦鸡鼓架',view:[-240.54,12.73,135.94,.296,.191,51]},
    {id:'crown',name:'鼓顶立鸟',view:[-247.32,29.68,124.96,.648,-.051,55.5]},
    {id:'flight',name:'立鸟覆羽',view:[-247.465,31.861,115.201,2.231,-.487,47]},
    {id:'gaze',name:'锦鸡冠饰',view:[-242.541,18.75,127.61,-.25,.09,49]},
    {id:'plume',name:'肩盘与金羽',view:[-242.805,12.266,128.386,.161,.067,54.5]},
    {id:'rim',name:'鼓皮与铜钉',view:[-246.06,17.86,125.66,.094,-.137,41]},
    {id:'rib',name:'鼓腹垂环',view:[-252.23,9.93,127.85,.012,.161,58]},
    {id:'west',name:'西侧副鼓',view:[-264.68,7.116,137.218,.516,-.06,57]},
    {id:'sentry',name:'副鼓立鸟',view:[-266.696,13.336,133.096,.59,-.038,51.2]},
    {id:'mallet',name:'花钉与鼓槌',view:[-268.24,7.551,133.06,.279,-.091,63]},
    {id:'east',name:'东侧副鼓',view:[-239.288,7.365,137.719,-.474,-.071,53]},
    {id:'wheels',name:'鼓车轮与斜撑',view:[-237,6.8,121.2,1.3311,-.1032,39]},
    {id:'dais',name:'鼓座与副鼓',view:[-238.77,7.25,138.1,.527,.3,70]},
    {id:'kiosk',name:'取筹亭',view:[-247,3.8,140.2,.35,.059,54]},
    {id:'desk',name:'木筹与签案',view:[-252.12,3.872,135.8,-.074,-.388,43]},
    {id:'tally',name:'典客署取号案',view:[-263.67,5.549,114.76,-.117,-.31,52]},
    {id:'accord',name:'典客署调停案',view:[-240.61,5.729,114.64,.148,-.331,53]},
    {id:'writ',name:'和议书近看',view:[-241.056,5.5,113.116,0,-.617,44]},
    {id:'lamps',name:'悬廊纸灯',view:[-266.453,22.9,147.1,.745,.438,48]},
    {id:'field',name:'典客署天井',view:[-247.7,29.1,186.42,.045,-.515,66]},
    {id:'yard',name:'演武场看台',view:[-166.12,15.984,204.63,.361,-.208,64]},
    {id:'arm',name:'金梁悬灯',view:[-177.72,12.769,187.961,-.003,.105,51]},
    {id:'posts',name:'演武场高台',view:[-164.16,11.732,188.637,.756,-.492,58]},
    {id:'arch',name:'演武场街门',view:[-138.73,3.921,193.282,1.209,.178,60]},
    {id:'sky',name:'青绢天灯',view:[-276.389,65.78,209.72,.387,-.09,54]},
    {id:'flags',name:'塔下街幡',foot:true,view:[-251.8,0,218,.002,.188,62]},
    {id:'stair',name:'副鼓后西梯',view:[-275.835,2.9,127.677,Math.PI,.567,68]},
    {id:'tile',name:'西楼看飞檐',view:[-275.835,11.38,144.77,-.669,.057,76]},
    {id:'eavelamps',name:'西楼灯廊',view:[-279.38,11.388,129.01,-3.01,.085,76]},
    {id:'sun',name:'楼上望海日鼓',view:[-275.835,18.9,160.55,-.743,-.221,59]},
    {id:'upper',name:'上廊俯瞰',view:[-279.38,18.908,148.82,-1.087,-.118,75]},
    {id:'turn',name:'东楼折梯',view:[-230.65,7.309,146.3,.919,.164,73]},
    {id:'door',name:'东楼门廊',view:[-227.47,12.842,158.5,.588,-.102,70]},
    {id:'side',name:'副鼓侧廊',view:[-231.21,7.308,136.75,1.274,.153,71]},
    {id:'apron',name:'东楼南阶',view:[-237.05,5.406,166.5,.461,.201,67]},
    {id:'podium',name:'南台望院',view:[-226.95,12.039,166.5,1.183,-.111,73]}
  ]],
  ['yuan',[
    {id:'eaves',name:'八角回廊',view:[486,59,-197,.627,-.097,42]},
    {id:'silk',name:'檐下织幡',view:[466,54,-221,.54,-.08,51]},
    {id:'shutters',name:'机关开合口',view:[468,74,-223,.63,-.09,42]}
  ]]
]);

// Fit the south and north wall to the usable height. At narrow aspect ratios
// the two southern corners, closer to the camera, determine the distance.
function cityOverview(aspect){
  const {edge,north,south}=outerCity;
  const portrait=aspect<1;
  const pitch=portrait?1.33:1.055,target=(south+north)/2+(portrait?.055:.144)*(south-north);
  const half=portrait?.92:.619,s=Math.sin(pitch),c=Math.cos(pitch);
  const front=south-target+18,back=target-north+18;
  const depth=Math.max((edge+27)/(.91*aspect*half)+front*c,
    front*s/(.724*half)+front*c,back*s/(.74*half)-back*c);
  return [0,depth*s,target+depth*c,0,-pitch,Math.atan(half)*360/Math.PI];
}

// Keep the marker at its projected coordinate. The label can sit on another
// side of that point if two major locations share a few screen pixels.
const cityPinOffsets=[14,16].map(halfHeight=>{
  const offsets=[];
  for(const x of [0,10,22,35,48,60,74])for(const y of [0,10,halfHeight+6,36,52,68]){
    if(x<32&&y<17||x*x+y*y>7600)continue;
    offsets.push([x,-y]);
    if(y)offsets.push([x,y]);
    if(x)offsets.push([-x,-y]);
    if(x&&y)offsets.push([-x,y]);
  }
  offsets.sort(([x,y],[u,v])=>x*x+y*y-u*u-v*v);
  return offsets;
});

function arrangeCityPins(points,width,height,reserved,origin){
  const small=width<=680||height<=570;
  const offsets=cityPinOffsets[small?0:1];
  const important=points.filter(p=>p.place.priority===1);
  const occupied=reserved.slice(),visible=[];
  const secondary=[[0,-20],[0,20],[-22,-21],[22,-21],[-22,21],[22,21],
    [-48,0],[48,0],[-45,-21],[45,-21],[-45,21],[45,21]];
  function contains(box,x,y,pad){
    return x>box.left-pad&&x<box.right+pad&&y>box.top-pad&&y<box.bottom+pad;
  }
  for(const point of points){
    const {x,y,place}=point,primary=place.priority===1;
    if(x<3||x>width-3||y<4||y>height-5||occupied.some(b=>contains(b,x,y,1)))continue;
    if(!primary&&visible.some(p=>(p.x-x)**2+(p.y-y)**2<121))continue;
    const n=place.name.length;
    const halfHeight=primary?(small?14:16):(small?12:13);
    const half=primary?(small?8+6.65*n:12+8.4*n):(small?7+6.1*n:9+6.85*n);
    const options=primary?offsets:secondary;
    let choice;
    for(const [dx,dy] of options){
      const cx=x+dx,cy=y+dy;
      const box={left:cx-half,right:cx+half,top:cy-halfHeight,bottom:cy+halfHeight};
      if(origin&&contains(box,origin.x,origin.y,19))continue;
      if(box.left<4||box.right>width-4||box.top<5||box.bottom>height-5)continue;
      if(occupied.some(b=>b.left<box.right+5&&b.right>box.left-5&&b.top<box.bottom+6&&b.bottom>box.top-6))continue;
      if(important.some(p=>contains(box,p.x,p.y,5)))continue;
      if(occupied.some(b=>contains(b,x+dx*.5,y+dy*.5,1)))continue;
      if(visible.some(p=>contains(box,p.x,p.y,5)||contains(box,(p.x+p.cx)/2,(p.y+p.cy)/2,2)))continue;
      // Leave neighbouring anchors clear if there is a comparably close
      // option. A compact view can still use the first valid position.
      choice??={cx,cy,box};
      if(primary&&!small&&points.some(p=>contains(box,p.x,p.y,4)))continue;
      choice={cx,cy,box};
      break;
    }
    if(choice){
      visible.push({...point,cx:choice.cx,cy:choice.cy});
      occupied.push(choice.box);
    }
  }
  return visible;
}

function createCityAtlas(T,camera,request,reduced,controls,getWorld){
  const main=document.querySelector('main'),heading=document.querySelector('header p');
  const hint=document.querySelector('.keys'),bar=document.querySelector('#city-bar');
  const pins=document.querySelector('#city-pins'),toggle=document.querySelector('#show-pins');
  const tools=document.querySelector('.tools'),footer=document.querySelector('footer');
  const header=document.querySelector('header'),pad=document.querySelector('#walk');
  const shortcuts=pins.querySelector('#site-shortcuts');
  const stems=pins.querySelector('.stems'),marks=pins.querySelector('.marks');
  const home=document.querySelector('#open-city');
  const label=document.querySelector('canvas').getAttribute('aria-label');
  const {clamp}=T.MathUtils,projection=new T.Vector3();
  const all={id:'',name:'全城鸟瞰'},list=[all,...cityPlaces];
  const link=place=>place.id?'#city/'+place.id:'#city';
  const pinList=[];
  for(const place of cityPlaces){
    const a=document.createElement('a');
    a.className='city-pin';a.href=link(place);a.textContent=place.name;
    a.title='前往'+place.name;
    controls.pin(a,place);
    pins.append(a);pinList.push({a,place});
  }
  const progress=new Set(pinList.map(({a})=>a.dataset.progress));
  for(const key of document.querySelectorAll('#pin-key [data-progress]'))
    key.hidden=!progress.has(key.dataset.progress);
  // The two approaches are project placements. Pin their actual entrances
  // on a full-size chart and keep the same controls grouped on compact maps.
  const entrances=[...shortcuts.querySelectorAll('button')].map(a=>{
    const [x,z,y]=controls.goal(a.dataset.entrance).point;
    const place={name:a.textContent.trim(),point:[x,y,z],priority:1};
    pinList.push({a,place,entrance:true});
    return a;
  });
  pinList.sort((a,b)=>a.place.priority-b.place.priority);
  const footing=document.querySelector('#map-walk'),chart=document.querySelector('#walk-chart');
  const walker=createStreetTour(T,camera,cityPlaces,reduced,arrive,getWorld,request);
  const drawChart=createCityChart(chart,camera,getWorld,controls.walks);
  const resume=pins.querySelector('#resume-pin');
  resume.onclick=()=>document.querySelector('#district').click();
  let current=null,journey=null,manual=false,walking=false,close=null;
  const byId=id=>list.find(p=>p.id===id);
  const href=()=>link(current??all)+(close?'/'+close.id:walking?'/walk':'');
  function read(name){
    if(name==='city')return all;
    if(!name.startsWith('city/'))return null;
    const [,id,part,extra]=name.split('/');
    if(extra||part&&part!=='walk'&&!cityCloseups.get(id)?.some(c=>c.id===part))return all;
    return byId(id)??all;
  }
  function pose(){
    const {x,y,z}=camera.position;
    return [x,y,z,camera.rotation.y,camera.rotation.x,camera.fov];
  }
  function frame([x,y,z,yaw,pitch,fov]){
    camera.position.set(x,y,z);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.fov=fov;camera.updateProjectionMatrix();
  }
  function destination(){
    if(current===all)return cityOverview(camera.aspect);
    return cityStreetLens(close??{view:current.view},camera.aspect);
  }
  let inside=null,lastPins=null,arrival=null,origin=null;
  const past=new T.Vector3(Infinity,Infinity,Infinity);
  function replaceAddress(){
    const next=href();
    if(location.hash!==next)history.replaceState({visit:history.state?.visit},'',next);
  }
  function groundView(){
    return close&&controls.goal(href())?.ground&&
      camera.position.distanceToSquared(projection.set(...destination()))<.0001;
  }
  function describe(){
    inside=walking?citySites.roomAt(camera.position):null;
    past.copy(camera.position);
    lastPins=null;
    const grounded=walking||groundView();
    const description=grounded?'长安街道，W A S D 步行，可沿街带路进入建筑':
      '长安全城，点金色地名选建筑与取景，点小地名看全景，W A S D 平移，Q 降低，E 升高，G 步行';
    document.title='长安 · '+current.name+(close?' · '+close.name:walking?' · 步行':'');
    document.querySelector('canvas').setAttribute('aria-label',description);
    hint.textContent=walking&&inside?'WASD 行走　·　1 – 5 室内取景　·　Shift 加速　·　空格飞行':
      walking?'拖动环顾　·　WASD 行走　·　Shift 加速　·　G 飞行':
      grounded?'拖动环顾　·　WASD 从这里走　·　滚轮变焦　·　E / Q 飞行':
      '拖动环顾　·　WASD 平移　·　滚轮升降　·　G 步行　·　H 隐藏界面';
    main.classList.toggle('walking',walking);
    main.classList.remove('away');
    chart.hidden=!walking;
    footing.querySelector('span').textContent=walking?'飞行':'步行';
    const goal=close&&controls.goal(href());
    footing.title=(walking?'切换飞行':grounded?'从此处步行':goal?'步行 · '+goal.note:
      current===all&&!manual?(origin?'返回原步行位置':'从明德门步行'):'在附近落地')+'（空格）';
    controls.atlas({current,close,walking,inside,arrival});
    camera.near=walking||close||manual?streetLens.near:.6;
    camera.far=grounded?streetLens.far:Math.max(8500,cityOverview(camera.aspect)[1]+3500);
    // Architectural lens shift, in fractions of the frame. Preserve the
    // entire frustum and a low pitch while looking up the tall galleries.
    if(close?.shift){
      const [u,v]=close.shift,w=camera.aspect;
      camera.setViewOffset(w,1,-u*w,-v,w,1);
    }else if(camera.view?.enabled)camera.clearViewOffset();
    else camera.updateProjectionMatrix();
  }
  function neighborhood(room=citySites.roomAt(camera.position)){
    const p=camera.position;
    if(room)return byId(room==='terrace'?room:citySites.byId.get(room).place);
    let nearest=null,best=Infinity;
    for(const place of cityPlaces){
      if(place.id==='core')continue;
      const [x,z]=cityWalkStops[place.id];
      const d=Math.min(Math.hypot(p.x-x,p.z-z),Math.hypot(p.x-place.point[0],p.z-place.point[2]));
      // Prevent street labels oscillating around the halfway line.
      const score=place===current?d-3:d;
      if(score<best){best=score;nearest=place}
    }
    return best<91?nearest:null;
  }
  function updateLabels(){
    if(!current)return;
    let message;
    if(walking){
      const p=camera.position;
      const room=citySites.roomAt(p);
      const left=arrival&&(room!==inside||Math.hypot(p.x-arrival.point[0],p.z-arrival.point[1])>4);
      if(left)arrival=null;
      if((manual||walker.following)&&!arrival&&(left||room!==inside||past.distanceToSquared(p)>1)){
        past.copy(p);
        const local=neighborhood(room);
        if(left||room!==inside||local&&local!==current){
          if(local)current=local;
          replaceAddress();describe();
        }
      }
      const [x,z]=cityWalkStops[current.id];
      const nearView=!!arrival;
      const far=!nearView&&Math.hypot(p.x-x,p.z-z)>55;
      const away=!inside&&far||walker.following;
      main.classList.toggle('away',away);
      const subject=arrival?.name===current.name||arrival?.note==='进门'?null:arrival?.name;
      message=walker.following?'沿街步行':subject??(away?'沿街步行':'步行');
      drawChart(current,walker.direction);
    }else message=close?.name??(manual?'自由飞行':current===all?'全城鸟瞰':'全景');
    if(heading.textContent!==message)heading.textContent=message;
    home.hidden=current!==all||!manual;
    pins.hidden=current!==all||!!journey||walking||toggle.getAttribute('aria-pressed')==='false';
    if(pins.hidden)return;
    const w=innerWidth,h=innerHeight,key=pose().join('/')+'/'+w+'/'+h;
    if(key===lastPins)return;
    lastPins=key;
    camera.updateMatrixWorld();
    const projected=w>=940&&h>=584;
    if(projected!==shortcuts.classList.contains('projected')){
      shortcuts.classList.toggle('projected',projected);
      for(const a of entrances){
        a.classList.toggle('city-pin',projected);
        a.classList.toggle('primary',projected);
      }
    }
    const points=[];
    for(const pin of pinList){
      if(pin.entrance&&!projected)continue;
      projection.set(...pin.place.point).project(camera);
      if(projection.z< -1||projection.z>1)continue;
      const x=(projection.x+1)*w/2,y=(1-projection.y)*h/2;
      if(x>=0&&x<=w&&y>=0&&y<=h)points.push({x,y,...pin});
    }
    const reserved=[header,tools,footer,pad,shortcuts].map(node=>node.getBoundingClientRect()).filter(b=>b.width);
    let marker;
    if(origin){
      const [x,y,z,angle]=origin;
      projection.set(x,y,z).project(camera);
      const u=(projection.x+1)*w/2,v=(1-projection.y)*h/2;
      if(Math.abs(projection.z)<=1&&u>=15&&u<w-15&&v>=15&&v<h-15){
        marker={x:u,y:v};
        resume.style.left=u+'px';resume.style.top=v+'px';
        projection.set(x-Math.sin(angle),y,z-Math.cos(angle)).project(camera);
        const turn=Math.atan2((projection.x+1)*w/2-u,v-(1-projection.y)*h/2);
        resume.firstElementChild.style.transform='rotate('+turn+'rad)';
      }
    }
    resume.hidden=!marker;
    const shown=arrangeCityPins(points,w,h,reserved,marker);
    const labels=new Set(shown.map(p=>p.a));
    for(const {a,entrance} of pinList)a.hidden=(!entrance||projected)&&!labels.has(a);
    let lines='',tips='';
    for(const {a,x,y,cx,cy,place} of shown){
      a.style.left=cx+'px';a.style.top=cy+'px';
      lines+='M'+x+' '+y+'L'+cx+' '+cy;
      const r=place.priority===1?4.5:2.8;
      tips+='M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z';
    }
    stems.setAttribute('d',lines);
    marks.setAttribute('d',tips);
  }
  function snapshot(){
    return current?{href:href(),walking,manual,arrival}:null;
  }
  function enter(place,restore,from){
    origin=from?.walking?from.pose:null;
    getWorld()?.reset();
    const saved=restore?.atlas;
    const previous=close;
    close=cityCloseups.get(place.id)?.find(v=>location.hash===link(place)+'/'+v.id)??null;
    const fly=current&&!walking&&!saved&&!reduced.matches&&!close&&!previous;
    walker.cancel();
    walking=saved?saved.walking:place!==all&&location.hash.endsWith('/walk');
    current=place;
    main.classList.add('atlas');bar.hidden=false;
    manual=!!saved?.manual;
    arrival=saved?.arrival??null;
    journey=null;
    if(saved)frame(restore.pose);
    else if(walking)walker.land(current,false);
    else if(fly){
      const target=destination();
      const start=pose(),d=camera.position.distanceTo(projection.set(...target));
      const angle=target[3]-start[3];
      target[3]=start[3]+Math.atan2(Math.sin(angle),Math.cos(angle));
      journey={start,target,time:0,duration:clamp(.46+d*.00094,.51,1.54),
        lift:Math.min(206,d*.34)};
    }else frame(destination());
    describe();updateLabels();request();
  }
  function arrive(place,goal){
    current=place;manual=true;close=null;arrival=goal;
    replaceAddress();describe();
  }
  function toggleWalk(){
    if(!current)return;
    const here=!!close||manual||walker.following;
    const atView=close&&camera.position.distanceToSquared(projection.set(...destination()))<.0001;
    const goal=atView?controls.goal(href()):null;
    walker.cancel();journey=null;arrival=null;
    if(walking){
      // Begin a free flight at the same point and retain the direction.
      walking=false;
      manual=true;
    }else{
      if(current===all)current=manual?neighborhood()??byId('core'):byId('mingde');
      const world=getWorld();
      const bound=goal?.ground?world.bindView(camera.position,goal.point[2]):manual&&world.stance(camera.position);
      if(!bound&&!walker.land(current,here,goal,manual))return;
      if(goal)arrival=goal;
      walking=manual=true;
    }
    close=null;
    replaceAddress();
    describe();updateLabels();request();
  }
  function join(onFoot,goal=null){
    current=goal?.place??neighborhood()??byId('core');
    // A portrait layout may frame the same object from farther down
    // the aisle. Leaving a view is measured from the actual handover,
    // without changing the shared destination for the next visit.
    const {x,z}=camera.position;
    close=journey=null;
    arrival=goal?{...goal,point:[x,z,goal.point[2]]}:null;
    manual=true;
    walking=onFoot;
    main.classList.add('atlas');bar.hidden=false;
    replaceAddress();
    describe();updateLabels();request();
  }
  function go(place,goal){
    if(walking&&place!==all){
      if(arrival){arrival=null;describe()}
      walker.start(place,goal);request();
    }else if(place===current&&!close)enter(place);
    else location.hash=link(place);
  }
  function step(direction){
    const i=cityPlaces.indexOf(current);
    go(cityPlaces[((i<0&&direction<0?0:i)+direction+cityPlaces.length)%cityPlaces.length]);
  }
  home.onclick=event=>{
    event.preventDefault();
    go(all);
  };
  toggle.onclick=()=>{
    toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true'));
    lastPins=null;updateLabels();
  };
  walker.control.onclick=()=>{walker.pause();request()};
  function leave(){
    if(!current)return;
    current=journey=close=inside=arrival=null;
    walking=false;walker.cancel();
    pins.hidden=bar.hidden=home.hidden=chart.hidden=true;
    main.classList.remove('atlas','walking','away');
    document.querySelector('canvas').setAttribute('aria-label',label);
    document.title='长安 · 上元夜游';
    camera.near=streetLens.near;camera.far=streetLens.far;
    if(camera.view?.enabled)camera.clearViewOffset();
    else camera.updateProjectionMatrix();
  }
  function resize(){
    if(walking){
      camera.fov=walker.framing(arrival);
      camera.updateProjectionMatrix();
    }else if(!manual){journey=null;frame(destination())}
    else camera.updateProjectionMatrix();
    updateLabels();
  }
  function interrupt(){
    if(walking&&walker.following)walker.cancel();
    if(!manual&&!walking){camera.near=streetLens.near;camera.updateProjectionMatrix()}
    journey=null;manual=true;
  }
  function transit(dt,fast){
    if(walking)return walker.transit(dt,fast);
    if(!journey)return false;
    journey.time+=dt;
    const {start,target,lift,duration,time}=journey;
    const t=clamp(time/duration,0,1),u=t*t*(3-2*t);
    const v=start.map((b,i)=>b+(target[i]-b)*u);
    v[1]+=4*lift*u*(1-u);
    frame(v);
    if(t===1)journey=null;
    return !!journey;
  }
  function move(f,s,vertical,pace){
    if(!vertical&&!walking&&groundView())toggleWalk();
    interrupt();
    const p=camera.position,yaw=camera.rotation.y;
    if(vertical&&walking)toggleWalk();
    const speed=pace*(walking?(inside?3.8:5.15):clamp(.73*Math.max(p.y,0),4.7,560))/Math.max(1,Math.hypot(f,s));
    const dx=speed*(s*Math.cos(yaw)-f*Math.sin(yaw));
    const dz=-speed*(f*Math.cos(yaw)+s*Math.sin(yaw));
    if(walking){walker.move(dx,dz);return}
    getWorld().reset();
    // Free flight has no per-view box or exclusion ring. Only constrain
    // the lens to the extent of the terrain mesh.
    const limit=cityTerrainSize*.5;
    p.x=clamp(p.x+dx,-limit,limit);
    p.z=clamp(p.z+dz,-limit,limit);
    const bottom=p.y<0||citySites.roomAt(p)==='guishi'?-67:getWorld().terrain(p.x,p.z)+.39;
    p.y=clamp(p.y+vertical*pace*clamp(p.y*.82,4.6,1530),bottom,
      Math.max(850,cityOverview(camera.aspect)[1]));
  }
  return {
    get active(){return !!current},get href(){return href()},get walking(){return walking},
    get overview(){return current===all&&!manual},
    get room(){return inside},get direction(){return walker.direction},
    read,enter,join,leave,resize,move,transit,interrupt,updateLabels,step,toggleWalk,snapshot,groundView,
    go,home:()=>go(all)
  };
}
