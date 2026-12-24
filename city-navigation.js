// Markers refer to world positions. Viewpoints are also in city coordinates,
// never the independent coordinate systems used inside the detailed buildings.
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
  ['temple','玄都观',[447,23,-470],[524,79,-350,.517,-.377,55],1],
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
  return {id,name,kind:'scenic',view:[x,y,z,yaw,pitch,fov],width:.48};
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

const cityCloseups=new Map([
  ['mingde',[
    cityVista('approach','明德门引桥',[6,10,CHANGAN.southGate+80],[0,19,CHANGAN.southGate],55),
    cityVista('boats','门外船埠',[87,14,CHANGAN.southGate+68],[46,2,CHANGAN.southGate+49])
  ]],
  ['south',[
    cityVista('drums','大道双鼓楼',[0,14,714],[0,14,654],54),
    cityVista('court','鼓楼正面',[24,10,672],[29,10.23,660.7],56)
  ]],
  ['tianshu',[
    cityVista('crown','仰望天枢花冠',[-1.6,3.4,44],[0,43,CHANGAN.plaza],62),
    cityVista('silk','天枢绸带',[-24,27,37],[0,33,CHANGAN.plaza],57)
  ]],
  ['west',[
    cityVista('clock','西市市楼',[-782,40,20],[-792,47,-33],52),
    cityVista('freight','西市货运线',[-901,66,13],[-745,20,-41],45),
    cityVista('yard','西仓卸货场',[-1068,46,-12],[-1128,18,-36]),
    cityVista('inland','内街高架',[-137,36,-60],[-211,23,-71],44),
    cityVista('siding','酒坊支线',[-493,47,137],[-558,25,96],42)
  ]],
  ['port',[
    cityVista('quay','西码头泊船',[-488,25,-198],[-468,3,-157],48),
    cityVista('freight','河港货站',[-422,35,-181],[-453,23,-149])
  ]],
  ['garden',[
    cityVista('islands','北苑水榭',[-44,24,-793],[-76,8,-857]),
    cityVista('halls','北苑殿廊',[35,50,-616],[94,13,-681])
  ]],
  ['willows',[cityVista('gate','长街红楼',[499,5,outerCity.boulevard],[455,12,outerCity.boulevard],55)]],
  ['canal',[cityVista('boats','水街廊桥',[418,11,29],[422,4,-15])]],
  ['lake',[cityVista('isles','水苑花屿',[919,33,852],[958,10,796])]],
  ['east',[cityVista('lantern','东市灯楼',[793,10,41],[793,22,-12],58)]],
  ['core',cityWallViews(outerCity)],
  ['barge',[
    {id:'prow',name:'皇家巡游',view:[-4.45,14.69,181.46,-.18,-.039,32.1],width:.346,bounds:[-8,8,9,23,166,196]},
    {id:'side',name:'舷灯重檐',view:[-12,16.25,177,-.387,-.092,37.81],width:.48,bounds:[-15,1,9,23,164,192]},
    {id:'porch',name:'绣帷廊窗',view:[-.71,12.38,157.31,-.064,.175,48],bounds:[-3.31,3.31,11.43,18,152.49,157.83]},
    {id:'wing',name:'卷翎铜翼',view:[4.72,12.13,168.81,.413,-.14,36.5],width:.47,bounds:[-9,9,8,19,164,178]},
    {id:'keel',name:'街心仰望',foot:true,view:[-2.1,0,154.08,-.288,.583,57]},
    {id:'stern',name:'船尾回望',view:[8.421,11.81,126,2.436,.074,51],bounds:[-11,12,7,19,117,129]}
  ]],
  ['changle',[
    {id:'cross',name:'上元灯市',view:[55.2,1.56,94.796,-1.27393,.3079,46],width:.828,bounds:[53.37,59.46,1.2,3.89,90.1,96.73]},
    {id:'wings',name:'街口双像',view:[59.457,4.36,94.88,-.75844,.08029,72],bounds:[57.31,62.18,2.08,5.88,90.34,96.05]},
    {id:'grip',name:'持盖木像',view:[64.362,5.76,90.177,.62022,.07841,25],width:.44,bounds:[62.978,65.432,4.282,6.65,89.559,91.707]},
    {id:'canopy',name:'华盖垂穗',view:[58.884,4.156,88.225,-1.426,.625,56],bounds:[57.72,59.92,2.96,5.13,87.024,89.904]},
    {id:'pipe',name:'吹奏木像',view:[68.876,5.725,90.393,-.70223,.4462,37],width:.529,bounds:[67.414,70.566,4.471,8.285,88.993,91.99]},
    {id:'little',name:'青鲤灯楼',view:[57.798,2.254,91.424,-.561,.02265,47],width:.744,bounds:[56.65,59.41,1.26,4.4,89.74,93.79]},
    {id:'wonton',name:'云纹馄饨摊',view:[61.864,2.11,92.131,-.56234,.144,60],bounds:[60.608,64.667,1.234,4.011,89.21,93.78]},
    {id:'steam',name:'双印云牌',view:[62.163,5.397,89.728,-.92088,-.03041,27],width:.38,bounds:[61.646,64.09,4.278,6.062,89.087,90.78]},
    {id:'counter',name:'食案与竹屉',view:[63.451,1.81,88.197,-.59142,-.1817,52],width:.512,bounds:[63.174,66.538,1.192,2.527,87.224,89.836]},
    {id:'sign',name:'长乐花牌',view:[71.261,6.425,87.796,-1.12921,.07888,37],width:.461,bounds:[70.04,73.5,4.607,8.233,86.798,90.565]},
    {id:'koi',name:'鱼灯铜冠',view:[63.102,7.775,94.822,-2.11813,-.05795,26],width:.437,bounds:[61.8,64.65,5.3,8.32,93.11,95.746]},
    {id:'street',name:'过街灯楼',view:[79.223,2,90.237,-1.724,.377,60],bounds:[76,83,1.33,3.92,88.74,94.21]},
    {id:'lantern',name:'凌空灯廊',view:[96.4,13.391,91.052,-1.58095,.40653,69],width:1.034,bounds:[94.163,100.777,11.486,16.954,87.782,94.32]},
    {id:'bridge',name:'跨街灯桥',view:[69.31,2.685,90.292,-.115,.247,57],bounds:[68.47,71.49,2.11,6.87,86.24,92.67]},
    {id:'lookout',name:'桥头望楼',view:[69.45,11.264,81.908,-1.03169,.00911,41],width:.51,bounds:[67.14,71.76,9.24,13.41,79.84,83.83]},
    {id:'chimes',name:'檐下编钟',view:[66.84,1.854,40.285,.921,.279,51],bounds:[65.49,68.36,1.33,3.4,38.41,40.98]},
    {id:'box',name:'机关八音盒',view:[74.41,1.824,36.39,-1.327,-.303,43],bounds:[73.45,74.95,1.18,2.61,35.11,37.22]},
    {id:'gear',name:'音梳与齿轮',view:[75.08,1.834,36.181,-1.459,-.714,35],width:.51,bounds:[74.4,75.35,1.55,2.42,35.66,36.94]}
  ]],
  ['station',[
    {id:'arrival',name:'长乐坊候车台',view:[143.47,2.244,13.43,.013,.096,41.6],bounds:[138.36,143.75,1.65,4.4,9.11,14.39]},
    {id:'window',name:'弧窗与彩漆',view:[143.21,3.196,4.68,.412,.191,55],bounds:[138.93,143.93,1.83,5.34,1.73,4.79]},
    {id:'bridge',name:'灯桥下的站廊',foot:true,view:[147.51,0,5.22,.178,.311,59]},
    {id:'lantern',name:'亭式站灯',view:[142.41,1.72,10.18,-.761,-.122,46],bounds:[141.77,143.55,1.33,3.43,8.32,10.86]},
    {id:'seat',name:'车中看座',view:[141.28,3.793,-1.054,.056,.013,66],bounds:[140.88,141.57,3.31,4.34,-1.93,-.11]},
    {id:'axle',name:'站廊转轮',view:[147.62,1.264,3.46,-1.011,-.166,31],width:.484,bounds:[146.11,149.32,.791,2.73,2.97,4.74]}
  ]],
  ['brewery',[
    {id:'cart',name:'流动酒车',foot:true,view:[-458.79,0,122.18,-.863,.142,57]},
    {id:'wheel',name:'卷叶铜轮',foot:true,view:[-456.34,0,115.894,-1.198,-.187,54]},
    {id:'jars',name:'盲壶陈列',foot:true,view:[-456.26,0,115.14,-1.075,.387,39]},
    {id:'hall',name:'猜酒大会',foot:true,view:[-458.7,0,129.24,-1.293,.277,62]},
    {id:'still',name:'悬炉与铜槽',foot:true,view:[-456.34,0,128.54,-1.293,.214,47]},
    {id:'spout',name:'承露池',view:[-453.28,4.74,127.65,-1.293,.003,57],bounds:[-455,-451.2,3.96,8.8,126.1,129.6]},
    {id:'boat',name:'载酒篷舟',view:[-453.07,3.38,144.17,-.748,-.15,62],bounds:[-453.29,-451.15,2.19,7,134,147]},
    {id:'bridge',name:'灯影拱桥',view:[-449.47,5.81,166,-1.098,.018,57],bounds:[-451,-432,2.45,9.1,161,176]},
    {id:'wharf',name:'水运吊梁',view:[-376.78,5.68,166.2,.909,.024,58],bounds:[-380,-372,3.51,11,162,172]},
    {id:'planks',name:'湿木栈台',view:[-378.95,3.85,161.07,.397,-.427,55],bounds:[-381,-376,3.36,6.9,159.15,162.91]},
    {id:'scale',name:'称酒铜秤',foot:true,view:[-459.29,0,113.64,1.65,-.011,51]},
    {id:'supper',name:'月窗酒席',foot:true,view:[-459.78,0,140.72,1.634,-.044,51]},
    {id:'gauze',name:'酒幌纱灯',foot:true,view:[-459.935,0,140.389,1.19,.116,33.5]},
    {id:'gauge',name:'酿酒铜盘',view:[-452.15,17.27,143.34,-.868,-.098,38],bounds:[-456,-448,15.8,23.7,140.8,147.6]},
    {id:'works',name:'炉顶回管',view:[-410,33,145,.822,-.116,65],bounds:[-414,-400,32,56,141,151]},
    {id:'stacks',name:'酿造坊群',view:[-398,58.63,200,.851,-.46,67],bounds:[-437,-370,55.3,93,179,221]},
    {id:'depot',name:'临水货站',view:[-368.6,25.5,204,1.306,.066,61],bounds:[-375,-346,20.6,44,192,222]}
  ]],
  ['yuheng',[
    {id:'water',name:'临水长桥',view:[390,27,-126,-.531,.04,64],bounds:[354,424,12,51,-173,-111]},
    {id:'curls',name:'卷铜悬灯',foot:true,view:[445.54,0,-145,.611,.52,59]},
    {id:'landing',name:'三叠石阶',foot:true,view:[448,0,-190,0,.216,61]},
    {id:'gate',name:'机关月门',foot:true,view:[448,0,-203,0,.374,69]},
    {id:'lotus',name:'金莲托灯',foot:true,view:[450.77,0,-206.3,-.491,.505,56]},
    {id:'shangfang',name:'尚方阁',view:[448,8.62,-230,0,.194,56],bounds:[445.5,450.5,8.24,11.21,-234.8,-229.1]},
    {id:'core',name:'机关核发放台',view:[449,8.59,-241.8,.167,.176,62],bounds:[446.6,449.4,8.18,10.74,-242.88,-237.2]},
    {id:'gallery',name:'临池回廊',view:[433.55,14.25,-237.9,-.901,-.149,56],bounds:[431.3,435.42,13.8,16.56,-239.1,-236.4]},
    {id:'spindle',name:'机关核内芯',view:[448.78,11.28,-244.39,.157,.262,41],bounds:[446.67,449.85,10.83,12.97,-244.67,-242.03]},
    {id:'sockets',name:'核座近看',view:[448.37,8.695,-243.62,.25,-.17,42],bounds:[446.81,449.19,8.4,9.48,-243.83,-242.37]},
    {id:'case',name:'西岸收核台',view:[439.3,8.96,-236.05,-.53,-.374,53],bounds:[438.76,439.89,8.52,9.71,-236.27,-235.08]}
  ]],
  ['honglu',[
    {id:'drum',name:'海日鸿胪鼓',view:[-239.6,4.51,166.9,.436,.271,45.97],width:.827,bounds:[-265,-237,3.37,10.5,142,169]},
    {id:'court',name:'典客署东楼',view:[-269.24,3.42,174.48,-.438,.084,75.15],shift:[-.11447,.178175],bounds:[-271.24,-266.5,3,10,173.68,175.6]},
    {id:'birds',name:'锦鸡鼓架',view:[-240.54,12.73,135.94,.296,.191,51],bounds:[-265,-236,7.19,19.96,128,142]},
    {id:'crown',name:'鼓顶立鸟',view:[-247.32,29.68,124.96,.648,-.051,55.5],bounds:[-255,-242.38,25.03,32.62,122.87,131.53]},
    {id:'flight',name:'立鸟覆羽',view:[-247.465,31.861,115.201,2.231,-.487,47],bounds:[-248.85,-246.06,29.44,33.91,114.21,116.64]},
    {id:'gaze',name:'锦鸡冠饰',view:[-242.541,18.75,127.61,-.25,.09,49],bounds:[-245.93,-238.28,15.13,22.87,123.27,130.29]},
    {id:'plume',name:'肩盘与金羽',view:[-242.805,12.266,128.386,.161,.067,54.5],bounds:[-245.75,-239.13,9.28,16.44,123.19,130.86]},
    {id:'rim',name:'鼓皮与铜钉',view:[-246.06,17.86,125.66,.094,-.137,41],bounds:[-258.6,-244.1,11.67,23.8,122.61,130.14]},
    {id:'rib',name:'鼓腹垂环',view:[-252.23,9.93,127.85,.012,.161,58],bounds:[-257.41,-246.59,8.35,13.75,123.89,130.42]},
    {id:'west',name:'西侧副鼓',view:[-264.68,7.116,137.218,.516,-.06,57],bounds:[-268.72,-264.08,5.18,9.83,132.12,140.4]},
    {id:'sentry',name:'副鼓立鸟',view:[-266.696,13.336,133.096,.59,-.038,51.2],bounds:[-268.81,-265.23,12.48,16.88,132.44,135.76]},
    {id:'mallet',name:'花钉与鼓槌',view:[-268.24,7.551,133.06,.279,-.091,63],bounds:[-269.47,-266.96,5.82,9.58,131.94,134.81]},
    {id:'east',name:'东侧副鼓',view:[-239.288,7.365,137.719,-.474,-.071,53],bounds:[-239.95,-235.68,5.18,9.83,132.12,140.4]},
    {id:'wheels',name:'鼓车轮与斜撑',view:[-237,6.8,121.2,1.3311,-.1032,39],bounds:[-238.6,-236.2,4.29,9.3,119.36,122.93]},
    {id:'dais',name:'鼓座与副鼓',view:[-238.77,7.25,138.1,.527,.3,70],bounds:[-248.2,-236.15,5.24,13.28,134.61,144.21]},
    {id:'kiosk',name:'取筹亭',view:[-247,3.8,140.2,.35,.059,54],bounds:[-256,-245.19,2.78,5.68,136.91,142.81]},
    {id:'desk',name:'木筹与签案',view:[-252.12,3.872,135.8,-.074,-.388,43],bounds:[-252.56,-251.54,3.41,4.31,135.52,136.17]},
    {id:'tally',name:'典客署取号案',view:[-263.67,5.549,114.76,-.117,-.31,52],bounds:[-265.28,-262.57,5.06,5.98,113.35,116.2]},
    {id:'accord',name:'典客署调停案',view:[-240.61,5.729,114.64,.148,-.331,53],bounds:[-242.89,-238.83,5.07,6.21,113.18,116.12]},
    {id:'writ',name:'和议书近看',view:[-241.056,5.5,113.116,0,-.617,44],bounds:[-241.39,-240.72,5.26,5.83,113.086,113.9]},
    {id:'lamps',name:'悬廊纸灯',view:[-266.453,22.9,147.1,.745,.438,48],bounds:[-268.57,-263.31,21,25.5,145,150]},
    {id:'field',name:'典客署天井',view:[-247.7,29.1,186.42,.045,-.515,66],bounds:[-264.6,-238.1,21.5,42,181.7,193.2]},
    {id:'yard',name:'演武场看台',view:[-166.12,15.984,204.63,.361,-.208,64],bounds:[-167.21,-165.63,14.76,16.46,204.24,206.18]},
    {id:'arm',name:'金梁悬灯',view:[-177.72,12.769,187.961,-.003,.105,51],bounds:[-180,-174,10.19,16.42,185.95,191.67]},
    {id:'posts',name:'演武场高台',view:[-164.16,11.732,188.637,.756,-.492,58],bounds:[-168.77,-161.38,10.57,14.29,185.15,192.62]},
    {id:'arch',name:'演武场街门',view:[-138.73,3.921,193.282,1.209,.178,60],bounds:[-145.83,-137,1.91,7.29,188.44,198.24]},
    {id:'sky',name:'青绢天灯',view:[-276.389,65.78,209.72,.387,-.09,54],bounds:[-292,-270,54.5,79,197,212]},
    {id:'flags',name:'塔下街幡',foot:true,view:[-251.8,0,218,.002,.188,62]}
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

function arrangeCityPins(points,width,height,reserved){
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

function createCityAtlas(T,camera,request,reduced,controls){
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
  pinList.sort((a,b)=>a.place.priority-b.place.priority);
  const footing=document.querySelector('#map-walk'),chart=document.querySelector('#walk-chart');
  const walker=createStreetTour(T,camera,cityPlaces,reduced,arrive);
  let current=null,journey=null,saved=null,manual=false,walking=false,close=null;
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
    const view=(close?.view??current.view).slice();
    if(close?.foot)view[1]=cityWalkHeight(view[0],view[2])+1.91;
    view[5]=Math.min(91,Math.max(view[5],Math.atan((close?.width??.61)/camera.aspect)*360/Math.PI));
    return view;
  }
  function describe(){
    const description=walking?'长安街道，W A S D 步行，选择地点自动沿街前往，G 升空':
      '长安全城，点金色地名选建筑与取景，点小地名看全景，W A S D 平移，Q 降低，E 升高，G 步行';
    document.title='长安 · '+current.name+(close?' · '+close.name:walking?' · 步行':'');
    document.querySelector('canvas').setAttribute('aria-label',description);
    hint.textContent=walking?'拖动环顾　·　WASD 行走　·　Shift 加速　·　G 升空':
      '拖动环顾　·　WASD 平移　·　滚轮升降　·　G 步行　·　H 隐藏界面';
    main.classList.toggle('walking',walking);
    main.classList.remove('away');
    chart.hidden=!walking;
    footing.querySelector('span').textContent=walking?'升空':'步行';
    controls.atlas({current,close,walking});
    camera.near=walking||close ? .11 : .6;
    camera.far=walking?1200:Math.max(8500,cityOverview(camera.aspect)[1]+3500);
    // Architectural lens shift, in fractions of the frame. Preserve the
    // entire frustum and a low pitch while looking up the tall galleries.
    if(close?.shift){
      const [u,v]=close.shift,w=camera.aspect;
      camera.setViewOffset(w,1,-u*w,-v,w,1);
    }else if(camera.view?.enabled)camera.clearViewOffset();
    else camera.updateProjectionMatrix();
  }
  function updateLabels(){
    if(!current)return;
    let message;
    if(walking){
      const [x,z]=cityWalkStops[current.id];
      const nearView=close?.foot&&Math.hypot(camera.position.x-close.view[0],camera.position.z-close.view[2])<18;
      const far=!nearView&&Math.hypot(camera.position.x-x,camera.position.z-z)>55;
      const away=far||walker.following;
      main.classList.toggle('away',away);
      message=away?'沿街步行':nearView?close.name:'步行';
      walker.drawChart(current);
    }else message=close?.name??(manual?'自由飞行':current===all?'全城鸟瞰':'全景');
    if(heading.textContent!==message)heading.textContent=message;
    home.hidden=current!==all||!manual;
    pins.hidden=current!==all||!!journey||walking||toggle.getAttribute('aria-pressed')==='false';
    if(pins.hidden)return;
    camera.updateMatrixWorld();
    const points=[],w=innerWidth,h=innerHeight;
    for(const pin of pinList){
      projection.set(...pin.place.point).project(camera);
      if(projection.z< -1||projection.z>1)continue;
      const x=(projection.x+1)*w/2,y=(1-projection.y)*h/2;
      if(x>=0&&x<=w&&y>=0&&y<=h)points.push({x,y,...pin});
    }
    const reserved=[header,tools,footer,pad,shortcuts].map(node=>node.getBoundingClientRect()).filter(b=>b.width);
    const shown=arrangeCityPins(points,w,h,reserved);
    const labels=new Set(shown.map(p=>p.a));
    for(const {a} of pinList)a.hidden=!labels.has(a);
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
  function enter(place,returning=false){
    const restore=returning&&saved?.place===place&&saved.href===location.hash;
    const previous=close;
    close=cityCloseups.get(place.id)?.find(v=>location.hash===link(place)+'/'+v.id)??null;
    const fly=current&&!walking&&!returning&&!reduced.matches&&!close&&!previous;
    walker.cancel();
    walking=restore?saved.walking:!!close?.foot||place!==all&&location.hash.endsWith('/walk');
    current=place;
    main.classList.add('atlas');bar.hidden=false;
    manual=restore&&saved.manual;
    journey=null;
    if(restore)frame(saved.pose);
    else if(close?.foot)frame(destination());
    else if(walking)walker.land(current,false);
    else if(fly){
      const target=destination();
      const start=pose(),d=camera.position.distanceTo(projection.set(...target));
      const angle=target[3]-start[3];
      target[3]=start[3]+Math.atan2(Math.sin(angle),Math.cos(angle));
      journey={start,target,time:0,duration:clamp(.46+d*.00094,.51,1.54),
        lift:Math.min(206,d*.34)};
    }else frame(destination());
    saved=null;
    describe();updateLabels();request();
  }
  function arrive(place){
    current=place;manual=false;close=null;
    history.replaceState(null,'',href());
    describe();
  }
  function toggleWalk(){
    if(!current)return;
    const here=!close&&(manual||walker.following);
    close=null;
    walker.cancel();journey=null;
    if(walking){
      if(here){
        const {x,z}=camera.position;
        frame([x,135,z,camera.rotation.y,-.79,63]);
        manual=true;
      }else frame(destination());
      walking=false;
    }else{
      if(current===all)current=byId('mingde');
      walker.land(current,here);
      walking=true;
    }
    history.replaceState(null,'',href());
    describe();updateLabels();request();
  }
  function go(place){
    if(walking&&place!==all){
      if(close){
        close=null;
        history.replaceState(null,'',href());
        describe();
      }
      walker.start(place);request();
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
    updateLabels();
  };
  footing.onclick=toggleWalk;
  walker.control.onclick=()=>{walker.pause();request()};
  function leave(remember=false){
    if(!current)return;
    saved=remember?{place:current,href:href(),pose:pose(),manual,walking}:null;
    current=journey=close=null;
    walking=false;walker.cancel();
    pins.hidden=bar.hidden=home.hidden=chart.hidden=true;
    main.classList.remove('atlas','walking','away');
    document.querySelector('canvas').setAttribute('aria-label',label);
    document.title='长安 · 上元夜游';
    camera.near=.12;camera.far=1200;
    if(camera.view?.enabled)camera.clearViewOffset();
    else camera.updateProjectionMatrix();
  }
  function resize(){
    if(walking&&(!close||manual)){
      camera.fov=camera.aspect<.85?89:68;
      camera.updateProjectionMatrix();
    }else if(!manual){journey=null;frame(destination())}
    else camera.updateProjectionMatrix();
    updateLabels();
  }
  function interrupt(){
    if(walking&&walker.following)walker.cancel();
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
    interrupt();
    const p=camera.position,yaw=camera.rotation.y;
    const {edge,north,south}=outerCity;
    const speed=pace*(walking?6.7:close?8.9:clamp(.88*p.y,46,560))/Math.max(1,Math.hypot(f,s));
    const dx=speed*(s*Math.cos(yaw)-f*Math.sin(yaw));
    const dz=-speed*(f*Math.cos(yaw)+s*Math.sin(yaw));
    if(walking){walker.move(dx,dz);return}
    p.x=clamp(p.x+dx,-edge-144,edge+144);
    p.z=clamp(p.z+dz,north-144,south+460);
    // Keep the inspection camera outside the projecting roof and
    // extended carriage, even if the visitor descends beside the shaft.
    if(close?.bounds){
      const [left,right,bottom,top,back,front]=close.bounds;
      p.x=clamp(p.x,left,right);p.z=clamp(p.z,back,front);
      p.y=clamp(p.y+vertical*pace*8.2,bottom,top);
      return;
    }
    if(close){
      const [x,,z]=current.point;
      p.y=clamp(p.y+vertical*pace*8.2,49,119);
      const r=Math.hypot(p.x-x,p.z-z);
      const reach=clamp(r,28-12*clamp((p.y-58)/5,0,1),91);
      if(r>0){p.x=x+(p.x-x)*reach/r;p.z=z+(p.z-z)*reach/r}
      return;
    }
    // Clear elevated structures on the same approach used by a fly-to.
    let floor=39;
    for(const {point:[x,y,z]} of cityPlaces){
      floor=Math.max(floor,y+19-.48*Math.max(0,Math.hypot(x-p.x,z-p.z)-35));
    }
    p.y=clamp(p.y+vertical*pace*clamp(p.y*.87,34,1530),floor,
      Math.max(850,cityOverview(camera.aspect)[1]));
  }
  return {
    get active(){return !!current},get href(){return href()},get walking(){return walking},
    read,enter,leave,resize,move,transit,interrupt,updateLabels,step,toggleWalk,
    go,home:()=>go(all)
  };
}
