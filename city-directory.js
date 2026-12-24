// The guide groups visits by place, independent of the map coordinates.
// A building can have a map view, exterior details and an interior with
// its own coordinate system. Entries link to those existing views.
function buildCityDirectory(areas,cityLabels){
  const waiting={state:'waiting',label:'近景待建'},partial={state:'partial',label:'部分近景'};
  const pages=[],routes=new Map(),rooms=new Map(),streets=[],exteriors=new Map();
  const places=new Map(cityPlaces.map(p=>[p.id,p]));
  const aliases={
    '明德门':'南门 船埠 引桥','朱雀大道':'中轴 鼓楼','上元楼船':'皇家巡游 花船 悬浮楼船','宝相天枢':'天枢塔 广场 万国盛会',
    '长乐街':'长乐坊','长乐舞榭':'长乐水榭 莲台','长乐坊车站':'坊车站 长乐车站',
    '长乐花牌':'长乐牌匾','云纹馄饨摊':'混沌 馄饨铺 馄饨牌匾','持盖木像':'华盖雕塑',
    '太极宫':'太极圣殿 皇宫','圆庭':'太极圆庭','御座':'座椅 宝座 龙椅 皇座 王座 金屏',
    '大理寺外院':'如镜之墙','如镜':'如镜之墙 镜墙','案牍库':'藏书楼 档案库',
    '经纬堂':'经纬厅','烛案':'书案','虞衡司':'机关司',
    '机关月门':'虞衡司大门','西岸收核台':'机关核 回收台','机关核内芯':'机关芯',
    '征兆阁':'征兆','会议厅':'议事厅 会议室','机关开合口':'鸢台开合口',
    '典客署取号案':'取号 取号台 拿号案','典客署调停案':'调解台','海日鸿胪鼓':'大鼓 主鼓',
    '鼓顶立鸟':'金鸡 锦鸡','鼓皮与铜钉':'鼓面','锦鸡鼓架':'主鼓架','演武场':'高低桩','蕃武库':'番武库 武器库 兵器库','领取处':'领取台',
    '入坊':'曲池桥','流觞':'曲水流觞 诗会','诗杯':'琉璃杯','四季回廊':'二十四节气',
    '郢酒坊':'郢酒街 酒肆','称酒铜秤':'称酒铺','卷叶铜轮':'酒车轮','盲壶陈列':'酒壶','铜轮':'机关轮','坊车':'坊车站 车站',
    '玄都观':'崇业坊 道观','两仪门':'太极图','鱼灯铜冠':'鱼灯','绞盘':'地下码头 机关码头','轮徽':'谛听门徽 轮盘','地下诡市':'地下世界 鬼市 诡市',
    '朱雀门':'御桥 门洞','立鼓':'桥鼓','上元夜游':'夜景 盛会','中轴巡览':'沿线巡览 南北巡览',
    '侧门':'竹林','大明宫':'宫门 台基','重华台':'双池 圆台','莲台':'舞台',
    '街巷与水岸':'里坊 推定街区','上元灯市':'长乐街南口 灯会','窗下':'莲纹',
    '全城图':'全城鸟瞰 地图 鸟瞰图'
  };
  let site;
  function entry(kind,name,href,parents=[],extra={}){
    if(routes.has(href))throw Error('重复的游览入口 '+href);
    const path=[...new Set([site?.name,...parents].filter(t=>t&&t!==name))];
    const item={kind,name,href,path,site,up:site?.home??null,...extra};
    routes.set(href,item);
    return item;
  }
  const map=entry('全城','全城图','#city');
  const tour=entry('巡览','中轴巡览','#tour',[],{up:map});
  const night=entry('夜游','上元夜游','#night',[],{up:map});
  const scenes=cityLabels.map((label,i)=>entry('夜游',label,'#night/'+(i+1),[night.name],{up:night,index:i}));
  function page(category,id,name,intro,cover=id){
    site={category,id,name,intro,cover,sections:[],links:[],home:null};
    pages.push(site);
  }
  function street(id,root=false){
    const place=places.get(id);
    const item=entry('全景',place.name,'#city/'+id,[],{place,up:root?map:site.home??map});
    streets.push(item);
    if(root)site.home=item;
    return item;
  }
  function group(name,items,main=null,parent=null){
    const sections=parent?site.sections.find(s=>s.name===parent).children:site.sections;
    sections.push({name,items,main,children:[]});
  }
  function views(place,name,ids,parent=null){
    const all=cityCloseups.get(place.place.id);
    const selected=ids?ids.split(' ').map(id=>all.find(c=>c.id===id)):all;
    const list=selected.map(view=>entry('近看',view.name,place.href+'/'+view.id,[place.name,parent,name],
      {up:place,view}));
    if(!exteriors.has(place.place.id))exteriors.set(place.place.id,[]);
    exteriors.get(place.place.id).push(...list);
    group(name,list,ids||parent?null:place,parent);
    return list[0];
  }
  function room(id,name,overlook=null){
    const area=areas[id],title=name||area.name;
    const main=entry('进入',title,'#'+id,[],{area:id,key:area.key,up:site.home??map});
    if(!site.home)site.home=main;
    const items=area.labels.map((label,index)=>{
      const suffix=area.presets[index].id||String(index+1);
      return entry('取景',label,main.href+'/'+suffix,[title],{area:id,index,up:main});
    });
    if(overlook)overlook.interior=main;
    rooms.set(id,{main,items});
    group(title,overlook?[...items,overlook]:items,main);
    return main;
  }

  const avenue='宫城中轴',offices='三座官署',markets='坊市与道观';
  page(avenue,'mingde','明德门','可从门前步行入城，城门近景待建。');
  const gate=street('mingde',true);
  const start=entry('步行','从明德门步行',gate.href+'/walk',[],{up:gate});
  group('入城',[start,tour]);
  site.links.push(tour);

  page(avenue,'axis','朱雀大道','楼船可以近看。大道南段、天枢和两侧机关塔的近景待建。','barge');
  street('axis',true);
  const barge=street('barge'),tower=street('tianshu');
  group('大道与广场',[street('south'),tower,street('westlight'),street('eastlight')]);
  const prow=views(barge,'上元楼船');
  site.links.push(tower,prow,tour);

  page(avenue,'gate','朱雀门','由御桥穿过门洞，登上重华台。');
  street('gate',true);
  site.links.push(room('gate'));

  page(avenue,'palace','大明宫','重华台和宫门可以近看，朝堂内部待建。');
  street('palace',true).progress=partial;
  site.links.push(room('terrace','重华台',street('terrace')));

  page(avenue,'taiji','太极宫','穿过绢帘，登丹陛看御座。殿外长阶通向圆庭。');
  room('taiji','太极圣殿');

  page(offices,'dali','大理寺','从林间双阙入院，穿过镜庭到各处堂室。');
  street('dali',true);
  site.links.push(room('dali','大理寺外院'),room('chongming'),room('jingwei'),room('archive',null,street('archive')));

  page(offices,'yuheng','虞衡司','去尚方阁看机关核，或登上鸢台。');
  const bureau=street('yuheng',true);
  const platform=street('yuan');
  site.links.push(room('omen'),room('council'),room('yuan',null,platform));
  views(platform,'外檐',null,'鸢台');
  site.links.push(views(bureau,'尚方阁','shangfang core spindle sockets case'));
  views(bureau,'门庭与池廊','water curls landing gate lotus gallery');

  page(offices,'honglu','鸿胪寺','从典客署的海日鼓，到演武场与蕃武库。');
  const office=street('honglu',true);
  const counter=views(office,'典客署','field court kiosk desk tally accord writ lamps');
  const drum=views(office,'海日鸿胪鼓','drum birds crown flight gaze plume rim rib');
  site.links.push(counter,drum,room('yanwu'),room('fanwu'));
  views(office,'街门与看台','yard arm posts arch sky flags','演武场');
  views(office,'东西副鼓','west east sentry mallet wheels dais','海日鸿胪鼓');

  page(markets,'changle','长乐坊','走过上元灯市，在街口看木像与馄饨摊。');
  const lane=street('changle',true),platformStop=street('station');
  const south=views(lane,'长乐街','cross wings grip canopy pipe little sign');
  views(lane,'馄饨摊','wonton steam counter','长乐街');
  views(lane,'灯桥与八音盒','koi street lantern bridge lookout chimes box gear','长乐街');
  const pavilion=room('pavilion','长乐舞榭',street('stage'));
  const arrival=views(platformStop,'长乐坊车站');
  site.links.push(south,pavilion,arrival);

  page(markets,'quchi','曲池坊','过曲池桥看曲水流觞，入回廊换节气。');
  street('quchi',true);
  site.links.push(room('quchi','曲水流觞'),room('seasons',null,street('seasons')));

  page(markets,'brewery','郢酒坊','沿郢酒街看酒坊，再往水岸看船和货站。');
  const market=street('brewery',true);
  site.links.push(views(market,'流动酒车','cart wheel jars'),
    views(market,'郢酒街','scale supper gauze'),views(market,'猜酒大会','hall still spout'),
    views(market,'水岸与货站','boat bridge wharf planks depot'));
  views(market,'酿酒作坊','gauge works stacks');

  page(markets,'west','西市','穿过茶楼和瓷摊，沿长街走到坊车站。');
  street('west',true);
  site.links.push(room('west','西市街道'));

  page(markets,'temple','玄都观','从崇业坊进山门，沿溪行至两仪门。');
  street('temple',true);
  site.links.push(room('xuandu'));

  page(markets,'guishi','地下诡市','从街口穿过茶市，沿栈道前往地下码头。');
  room('guishi','地下诡市');

  page('更多去处','wards','街巷与水岸','这些位置由项目推定，可飞抵或沿街前往。');
  group('街巷市集',['core','willows','east'].map(id=>street(id)));
  group('园林水岸',['port','canal','lake','garden'].map(id=>street(id)));
  group('塔院',['westtower','easttower'].map(id=>street(id)));

  // Walking past a facade or stopping the axial tour is not an inspection
  // camera. Derive coverage from actual room and close-up destinations.
  for(const page of pages){
    const stops=streets.filter(item=>item.site===page);
    if(!stops.length)continue;
    for(const item of stops){
      const direct=item.interior||exteriors.has(item.place.id);
      const children=page.home===item&&page.links.some(e=>e.area||e.view);
      if(!direct&&!children)item.progress=waiting;
    }
    if(stops.every(e=>e.progress===waiting))page.progress=waiting;
    else if(stops.some(e=>e.progress))page.progress=partial;
    if(page.home&&!page.home.progress)page.home.progress=page.progress;
  }

  const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·，、/›>。]+/g,'');
  const index=[...routes.values()].map(item=>{
    const {name,path}=item;
    const direct=clean(name);
    const full=clean([...path.filter(part=>!name.startsWith(part)),name].join(''));
    const alias=[name,...path].flatMap(p=>(aliases[p]||'').split(' ')).filter(Boolean).map(clean);
    const fields=[full,direct,...alias,clean(item.site?.category??''),item.progress?.label??''];
    const parents=path.map(clean);
    return {item,full,direct,fields,parents};
  });
  function find(text,walk=false){
    const words=text.trim().split(/[\s·，、/›>。]+/).map(clean).filter(Boolean);
    if(!words.length)return [];
    const query=words.join(''),scores=[];
    for(const {item,full,direct,fields,parents} of index){
      if(walk&&!item.place)continue;
      // Also accept a location plus a detail without the intermediate
      // building name, e.g. 鸿胪寺取号案 or 虞衡司轮徽.
      const matches=w=>fields.some(f=>f.includes(w))||
        parents.some(p=>w.startsWith(p)&&fields.some(f=>f.includes(w.slice(p.length))));
      if(!words.every(matches))continue;
      const score=direct===query?0:full.endsWith(query)?1:direct.includes(query)?2:
        (aliases[item.name]||'').includes(query)?3:full.includes(query)?4:5;
      scores.push({item,score});
    }
    const rank=e=>e.key!=null?0:e.place?1:2;
    scores.sort((a,b)=>a.score-b.score||rank(a.item)-rank(b.item));
    return scores.map(s=>s.item);
  }
  return {pages,routes,rooms,streets,exteriors,scenes,map,night,start,tour,find};
}
