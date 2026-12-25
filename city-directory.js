// The guide groups visits by place, independent of the map coordinates.
// A building can have a map view, exterior details and interior photographs.
// Walking destinations attach to the same entries and retain their parents.
function buildCityDirectory(areas,cityLabels,cityPresets=cityCameras().cityPresets){
  const waiting={state:'waiting',label:'近景待建'},partial={state:'partial',label:'部分近景'};
  const pages=[],routes=new Map(),rooms=new Map(),streets=[],exteriors=new Map();
  const places=new Map(cityPlaces.map(p=>[p.id,p]));
  const aliases={
    '西侧斜望':'明德门西侧 西侧俯瞰','验关案':'验关桌 过关 查验','过所与印':'路引 通关文牒 印章','铜铺首':'门环 门钉',
    '东榭看莲':'明德门东水榭 水榭回廊','西堤重檐':'明德门西水榭 西堤水榭','东堤栈桥':'明德门栈桥',
    '篷下望城':'明德门船舱 篷船 登船','码头系舟':'南岸码头 南埠 船埠','西舟灯影':'西船头',
    '明德门':'南门','朱雀大道':'中轴','上元楼船':'皇家巡游 花船 悬浮楼船','宝相天枢':'天枢塔 广场 万国盛会',
    '大道双鼓楼':'鼓楼 鼓院 南段鼓楼 大道鼓楼 南段双鼓楼','仰望天枢花冠':'仰望花冠 天枢仰望 宝相天枢仰望 折瓣',
    '西市市楼':'钟面 钟楼 市楼','西市货运线':'高架运输 西市高架 货运轨道 铁轨','西仓卸货场':'货场 货仓 仓库',
    '地下诡市入口':'诡市入口 鬼市入口 诡市大门 地下入口 西市东口 地下诡市阶口',
    '灯廊长阶':'诡市长阶 地下楼梯 地下诡市楼梯','客栈楼下':'客栈地面 客栈下层','茶楼木台':'茶市木台 茶楼上层',
    '河港货站':'河运线 码头货站','酒坊支线':'郢酒坊货运线 酒坊高架','西码头':'港口 西港 河港','西码头泊船':'港口泊船 港口码头',
    '北苑水榭':'北苑湖心亭 北苑小岛','长街红楼':'柳荫长街门楼 红色门楼','水街廊桥':'东水街廊桥 东水街小船',
    '东桥望虞衡司':'护城河东桥 宫墙东桥','西桥看机关塔':'护城河西桥 宫墙西桥','长街东桥':'柳荫长街东桥',
    '外郭门楼':'外围门楼 城墙 城门 外城门 外郭城','北墙中门':'北门 北城门','西墙中门':'西门 西城门','东墙中门':'东门 东城门',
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
    '南堤水榭':'朱雀门南岸 御桥水榭 护城河','宫墙水门':'朱雀门北岸 宫城水榭 护城河 水门',
    '翼楼穿廊':'翼楼侧门 西翼楼','双池侧亭':'重华台侧亭 东亭 西亭',
    '侧门':'竹林','大明宫':'宫门 台基','重华台':'双池 圆台','莲台':'舞台',
    '上层':'楼上 二层 二楼','下层':'楼下 一层 一楼','站台':'高架站台','檐上':'长乐街屋檐 屋顶',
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
  function page(category,id,name,intro){
    site={category,id,name,intro,sections:[],links:[],home:null};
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
  function lenses(place,kind,path,views){
    const id=place.place.id;
    const list=views.map(view=>entry(kind,view.name,place.href+'/'+view.id,path,{up:place,view,section:path.at(-1)}));
    if(!exteriors.has(id))exteriors.set(id,[]);
    exteriors.get(id).push(...list);
    return list;
  }
  function views(place,name,ids,parent=null){
    const all=cityCloseups.get(place.place.id).filter(v=>v.kind!=='scenic');
    const selected=ids?ids.split(' ').map(id=>all.find(c=>c.id===id)):all;
    const list=lenses(place,'近看',[place.name,parent,name],selected);
    const overview=!parent&&(!ids||(name===place.name&&place!==site.home));
    group(name,list,overview?place:null,parent);
    return list[0];
  }
  // Preserve the four night routes and their original return destination
  // while making them available from the corresponding neighbourhoods.
  function nightViews(...indices){
    const items=indices.map(i=>scenes[i]);
    for(const item of items){
      item.site=site;
      item.path.unshift(site.name);
    }
    group('上元夜游',items);
  }
  // The words below identify levels or approaches that can actually be
  // chosen. Camera names and key order still come from the room presets.
  const levels={
    quchi:{曲水庭:[0,1,2,3,4],游船:[5,6,7]},
    seasons:{庭院:[0,1,2,3],上层:[5],上空:[4]},
    taiji:{圣殿:[0,1,2,3,5],庭院:[4,6,7]},
    guishi:{长阶入市:[8,0,2],客栈:[9,10,11],后巷:[3,15,12],茶市上层:[13,14,16],地下码头:[17,19,6,18,7],上空:[1,4,5]},
    yanwu:{看台:[0,3,5],场内:[1,2,6,7],上空:[4]},
    archive:{下层:[0,2],上层:[1,3],上空:[4]},
    west:{茶楼上层:[0],长街:[1,2],站台:[3],上空:[4]},
    xuandu:{前院:[0,1],后山:[2,3,5,6,7],上空:[4]}
  };
  function room(id,name,overlook=null){
    const area=areas[id],title=name||area.name;
    const main=entry('进入',title,'#'+id,[],{area:id,key:area.key,up:site.home??map});
    if(!site.home)site.home=main;
    const zones=Object.entries(levels[id]??{});
    const items=area.labels.map((label,index)=>{
      const suffix=area.presets[index].id||String(index+1);
      const level=zones.find(([,indices])=>indices.includes(index))?.[0];
      return entry('取景',label,main.href+'/'+suffix,[title,level],{area:id,index,up:main,level});
    });
    if(overlook)overlook.interior=main;
    // Keep keyboard order in items. A large survey has a separate walking
    // order for browsing, and only the current section in the bottom bar.
    main.grouped=items.length>8&&zones.length>1;
    const display=main.grouped?zones.flatMap(([,indices])=>indices.map(i=>items[i])):items;
    rooms.set(id,{main,items});
    group(title,overlook?[...display,overlook]:display,main);
    return main;
  }

  const avenue='宫城中轴',offices='三座官署',markets='坊市与道观';
  page(avenue,'mingde','明德门','沿引桥穿门入城，过门前可在东侧验关案近看过所与印。');
  const gate=street('mingde',true);
  const start=entry('步行','从明德门步行',gate.href+'/walk',[],{up:gate});
  group('入城',[start,tour]);
  const passage=views(gate,'引桥与门楼','overlook bridge lotus eaves silk');
  const threshold=views(gate,'城门内外','arch leaf vault north');
  const customs=views(gate,'入关查验','desk pass');
  const bank=views(gate,'沿堤水榭','arcade double jetty');
  const dock=views(gate,'南岸船埠','wharf ferry prow');
  site.links.push(passage,threshold,customs,bank,dock,tour);

  page(avenue,'axis','朱雀大道','穿鼓楼，过楼船，从四面石阶登上天枢环台。两侧机关塔可以登台绕行，塔顶只供远观。');
  street('axis',true);
  const barge=street('barge'),tower=street('tianshu'),drums=street('south');
  drums.progress=partial;
  const stair=views(drums,'南段双鼓楼');
  const prow=views(barge,'上元楼船');
  views(tower,'宝相天枢');
  const beacons=festivalTowers.map(({id})=>street(id));
  group('两侧机关塔',beacons);
  for(const beacon of beacons){
    beacon.progress=partial;
    views(beacon,beacon.name,null,'两侧机关塔');
  }
  site.links.push(stair,prow,tower,tour);
  nightViews(0);

  page(avenue,'gate','朱雀门','桥头两侧通往南堤水榭。过门后，沿翼楼穿廊可到宫墙下的水门。');
  const bridge=street('gate',true);
  site.links.push(room('gate'),views(bridge,'南堤水榭','maple veranda moon'),views(bridge,'宫墙水门','passage pier bank coffer'));
  nightViews(1);

  page(avenue,'palace','大明宫','重华台和宫门可以近看，朝堂内部待建。');
  street('palace',true).progress=partial;
  const terrace=street('terrace');
  site.links.push(room('terrace','重华台',terrace));
  views(terrace,'双池侧亭',null,'重华台');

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

  page(offices,'honglu','鸿胪寺','从天井绕过西侧副鼓，登两层回廊。东楼折梯和南阶分别通向门廊与南台。');
  const office=street('honglu',true);
  const counter=views(office,'典客署','field court kiosk desk tally accord writ lamps');
  views(office,'西楼双层回廊','stair tile eavelamps sun upper','典客署');
  views(office,'东楼与南台','turn door side apron podium','典客署');
  const drum=views(office,'海日鸿胪鼓','drum birds crown flight gaze plume rim rib');
  site.links.push(counter,drum,room('yanwu'),room('fanwu'));
  views(office,'街门与看台','yard arm posts arch sky flags','演武场');
  views(office,'东西副鼓','west east sentry mallet wheels dais','海日鸿胪鼓');

  page(markets,'changle','长乐坊','灯市南口有木梯通往乐楼。从候车台穿过两节坊车，北台下车后可沿街进站廊，登高桥或去舞榭。');
  const lane=street('changle',true),platformStop=street('station');
  const south=views(lane,'长乐街','cross wings grip canopy pipe little sign');
  views(lane,'馄饨摊','wonton steam counter','长乐街');
  views(lane,'灯桥与八音盒','koi street lantern bridge lookout chimes box gear','长乐街');
  views(lane,'乐楼外梯与上廊','toe music return link','长乐街');
  const stage=street('stage'),pavilion=room('pavilion','长乐舞榭',stage);
  views(stage,'水上桥廊','west east under landing steps north','长乐舞榭');
  views(stage,'泊舟','cabin bow reed','长乐舞榭');
  const arrival=views(platformStop,'长乐坊车站','arrival lantern window bridge axle');
  views(platformStop,'双厢坊车','seat joint coach north','长乐坊车站');
  views(platformStop,'站廊与高桥','porch portico arcade upstairs crossing downstairs','长乐坊车站');
  site.links.push(south,pavilion,arrival);
  nightViews(2,3);

  page(markets,'quchi','曲池坊','过曲池桥看曲水流觞。沿水上长廊绕过四座角楼，循西梯上楼看四季。');
  const pool=street('quchi',true),seasons=street('seasons');
  site.links.push(room('quchi','曲水流觞'),room('seasons',null,seasons));
  views(seasons,'水上外廊',null,'四季回廊');
  site.links.push(views(pool,'湖中六榭','willow decks screen eastbank'),views(pool,'东埠客舟','jetty ferry bow'));
  views(pool,'沿堤客舍','west east');

  page(markets,'brewery','郢酒坊','折梯通酒车，栈板通篷舟。向东过桥能到货站，也能从南埠和西巷下街。');
  const market=street('brewery',true);
  site.links.push(views(market,'流动酒车','cart counter wheel jars'),
    views(market,'郢酒街','pour scale supper moon gauze store crocks'),views(market,'猜酒大会','hall still spout brewing'),
    views(market,'载酒篷舟','boat brow cabin'));
  views(market,'码头与街巷','west south walkway');
  views(market,'水岸与吊梁','bridge planks hoist dock wharf');
  views(market,'临水货站','depot casks-steps casks casks-goods');
  views(market,'酿酒作坊','gauge works stacks');

  page(markets,'west','西市','市楼站台后有楼梯，沿高架可走到西仓、河港、内街和郢酒坊。从街口向东到地下诡市入口。');
  const west=street('west',true);
  site.links.push(room('west','西市街道'),views(west,'通往地下诡市','underpass descent'),
    views(west,'市楼转运廊','berth transfer-steps transfer split'),
    views(west,'西仓卸货场','stores-steps stores stores-goods'),
    views(west,'内街高架','inner-steps inner inner-goods'));

  page(markets,'temple','玄都观','从崇业坊进山门，沿溪行至两仪门。');
  street('temple',true);
  site.links.push(room('xuandu'));

  page(markets,'guishi','地下诡市','从西市东口下长阶。炉前向左走栈道可到码头，右手是客栈。穿过后巷，沿木阶上茶市，过北门可回望长街。');
  group('从地面出发',exteriors.get('west').filter(e=>e.section==='通往地下诡市'));
  room('guishi','地下诡市');

  page('更多去处','wards','街巷与水岸','这些位置由项目推定，可飞抵或沿街前往。');
  function districts(name,ids){
    const locations=ids.map(id=>street(id));
    group(name,locations);
    for(const location of locations){
      const id=location.place.id;
      if(!cityCloseups.get(id)?.some(v=>v.kind!=='scenic'))continue;
      views(location,location.name,null,name);
      if(id!=='canal')location.progress=partial;
    }
  }
  districts('街巷市集',['core','willows','east']);
  districts('园林水岸',['port','canal','lake','garden']);
  districts('塔院',['westtower','easttower']);

  // Derive coverage from actual rooms and close-ups before adding scenic
  // stops. The atlas can cycle both kinds of camera on arrival.
  for(const page of pages){
    site=page;
    const stops=streets.filter(item=>item.site===page);
    if(!stops.length)continue;
    for(const place of stops){
      const id=place.place.id;
      const direct=place.interior||exteriors.has(id);
      const children=page.home===place&&page.links.some(e=>e.area||e.view);
      if(!direct&&!children)place.progress=waiting;
      const scenic=cityCloseups.get(id)?.filter(v=>v.kind==='scenic');
      if(!scenic?.length)continue;
      const name=id==='core'?'外郭门楼':place.name;
      const list=lenses(place,'沿线观景',[name,'沿线观景'],scenic);
      if(!site.sections.some(s=>s.name==='沿线观景'))group('沿线观景',[]);
      group(name,list,null,'沿线观景');
    }
    if(stops.every(e=>e.progress===waiting))page.progress=waiting;
    else if(stops.some(e=>e.progress))page.progress=partial;
    if(page.home&&!page.home.progress)page.home.progress=page.progress;
  }

  const walks=cityDestinations(areas,rooms,streets,exteriors,scenes,cityPresets);
  for(const page of pages){
    // A street entrance may also be listed with the place below it.
    // Show it to walkers in both places without duplicating a destination.
    const own=walks.filter(e=>e.site===page);
    const local=new Set(own.filter(e=>e.place||e.key!=null));
    for(const section of page.sections)for(const group of [section,...section.children])
      for(const e of group.items)if(e.goal)local.add(e);
    for(const e of own)local.add(e);
    page.walks=[...local];
  }
  const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·，、/›>。]+/g,'');
  const index=[...routes.values()].map(item=>{
    const {name,path}=item;
    const direct=clean(name);
    const full=clean([...path.filter(part=>part!==item.level&&part!==item.kind&&!name.startsWith(part)),name].join(''));
    const alias=[name,...path].flatMap(p=>(aliases[p]||'').split(' ')).filter(Boolean).map(clean);
    const parents=path.map(clean);
    const fields=[full,direct,...parents,...alias,clean(item.site?.category??''),item.progress?.label??''];
    return {item,full,direct,fields,parents};
  });
  function find(text,walk=false){
    const words=text.trim().split(/[\s·，、/›>。]+/).map(clean).filter(Boolean);
    if(!words.length)return [];
    const query=words.join(''),scores=[];
    for(const {item,full,direct,fields,parents} of index){
      if(walk&&!item.goal)continue;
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
  return {pages,routes,rooms,streets,walks,exteriors,scenes,map,night,start,tour,find};
}
