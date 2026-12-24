// Parent sites from the official regional guide, plus the model's own
// orientation points. Interior spaces are listed under their parent site,
// never projected onto a made-up independent city coordinate.
const cityDirectory=[
  ['宫城中轴',[
    ['mingde','明德门','南门、引桥和门外船埠'],
    ['axis','朱雀大道','主干道、鼓楼和干道广场，东侧通长乐街'],
    ['barge','上元楼船','皇家巡游的悬浮楼船，节庆取景点'],
    ['tianshu','宝相天枢','万国盛会期间的临时建筑'],
    ['gate','朱雀门','御桥、立鼓与门洞'],
    ['terrace','重华台','宫前圆台与双池、御阶'],
    ['palace','大明宫','宫门、正面台基与两翼','朝堂内部'],
    [null,'太极宫','按 P 或点「进入」。从太极圣殿登丹陛，穿过绢帘下长阶，沿圆庭走到桥南。宫城内的具体方位尚未确定',null,'taiji']
  ]],
  ['三座官署',[
    ['dali','大理寺','「看近景」到外院与如镜之墙。点「入内」或按 L 进办事大堂，沿水阶看重明鸟和印柱。再点「经纬堂」或按 I，可沿中廊走过两排书案，登上主案前的台阶'],
    ['archive','案牍库','大理寺后院，近景可进藏书楼'],
    ['yuheng','虞衡司','近景有长桥卷铜悬灯、三叠石阶、金莲、机关月门、主楼和尚方阁发放台、水池与回廊。点「入内」或按 Z 到征兆阁，再点「会议厅」或按 V，可从书案间登上发言台'],
    ['yuan','鸢台','「看近景」可看八角重檐、织幡和六角开合板。点「入内」或按 Y，到天井下看镂空金莲、悬索与机关鸢'],
    ['honglu','鸿胪寺','「看近景」可看典客署天井、海日鼓与双锦鸡、副鼓、取筹亭、取号与调停两案、悬廊、看台和街门。点「入内」或按 U 到演武场，看高低桩和悬臂飞阁。再点「蕃武库」或按 B，沿巨型环轨下的烛案、兵架走到领取处']
  ]],
  ['坊市道观',[
    ['stage','长乐坊 · 长乐舞榭','坊心临水舞台、莲台与回廊'],
    ['station','长乐坊车站','长乐坊专属坊车、候车廊和廊桥，车辆停靠展示'],
    ['changle','长乐街','上元灯市、持盖木雕、云纹馄饨摊与机关八音盒'],
    ['quchi','曲池坊','曲池桥、曲水流觞与诗会庭院'],
    ['seasons','四季回廊','曲池坊内可切换节气的庭院'],
    ['temple','崇业坊 · 玄都观','点「看近景」或按 T 进入山门。绕过香炉，穿鹤鸣殿，沿瀑布旁的石阶上山。左边通往后院居所和书案，右边过两座木桥到两仪门'],
    ['brewery','郢酒坊','郢酒街的称酒铺、月窗酒席、分酒铺和货栈，流动酒车的卷叶铜轮与盲壶、猜酒大会悬炉和承露池、酿酒铜罐、临水货站、载酒篷舟、拱桥、水运吊梁、临水铺廊和湿木栈台，酒车和机关为静态展示'],
    ['west','西市','街道、市楼、货轨与坊车站']
  ]],
  ['地下世界',[
    [null,'地下诡市','按 N 或点「进入」。从莲灯下的鱼铺走进后巷，登长梯到茶市，往西沿木栈道可到机关码头。诡市在地表图上没有固定坐标',null,'guishi']
  ]],
  ['推定街区',[
    ...festivalTowers.map(({id,name})=>[id,name,'朱雀大道鸟瞰两翼的发光塔。位置、名称和构造为推定']),
    ['core','中心城区','近看宫城、内河和盛会街段'],
    ['south','大道南段','南段鼓楼、灯廊与横街'],
    ['willows','柳荫长街','横街上的垂柳、红墙坊门、灯架和高台'],
    ['east','东市','借用唐城相对方位的商贸街区'],
    ['canal','东水街','东侧支渠和临水商铺'],
    ['port','西码头','内河货栈和船埠'],
    ['garden','北苑','北面湖岸与岛亭'],
    ['lake','东南水苑','曲池坊以北的园林水面'],
    ['westtower','西南塔院','西南里坊高塔'],
    ['easttower','东北塔院','东北里坊高塔']
  ]]
];

function createCityDirectory(panel,places,go){
  const search=panel.querySelector('input'),filter=panel.querySelector('select');
  const body=panel.querySelector('.directory-body'),summary=panel.querySelector('output');
  const byId=new Map(places.map(place=>[place.id,place]));
  const groups=[];
  const add=(parent,tag,text)=>{
    const el=document.createElement(tag);
    el.textContent=text;parent.append(el);return el;
  };
  for(const [title,entries] of cityDirectory){
    filter.add(new Option(title,title));
    const section=add(body,'section',''),rows=[];
    add(section,'h3',title);
    for(const [id,name,description,pending,room] of entries){
      const place=byId.get(id);
      const row=add(section,'div',''),data=add(row,'div','');
      const heading=add(data,'strong',name);
      if(place?.area||room)add(heading,'small','有近景');
      add(data,'p',description);
      if(pending)add(data,'em','待建 · '+pending);
      const action=place||room?add(row,'button',''):null;
      if(action){
        action.type='button';
        action.onclick=()=>{
          panel.close();
          if(room)location.hash='#'+room;
          else go(place);
        };
      }
      rows.push({row,action,name,room,content:[title,name,description,pending].join('')});
    }
    groups.push({section,title,rows});
  }
  function update(){
    const query=search.value.trim().replace(/\s+/g,'');
    let count=0;
    for(const {section,title,rows} of groups){
      let visible=0;
      for(const {row,content} of rows){
        row.hidden=!!filter.value&&filter.value!==title||!content.includes(query);
        if(!row.hidden)visible++;
      }
      section.hidden=!visible;
      count+=visible;
    }
    body.scrollTop=0;
    summary.textContent=!count?'没找到，试试坊名或所在官署':query||filter.value?count+' 条相关记录':
      places.length+' 处地表取景点';
  }
  search.oninput=filter.onchange=update;
  return walking=>{
    for(const {rows} of groups)for(const {action,name,room} of rows){
      if(!action)continue;
      action.textContent=room?'进入':walking?'沿街前往':'飞往';
      action.setAttribute('aria-label',action.textContent+name);
    }
    update();
  };
}
