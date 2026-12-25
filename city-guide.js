// One browser for the map, street navigation, the tour and all rooms.
function createCityDirectory(panel,catalogue,show,visit){
  const {pages,routes,night,tour,start,map,scenes}=catalogue;
  const index=panel.querySelector('#guide-pages'),content=panel.querySelector('#guide-content');
  const input=panel.querySelector('input'),summary=panel.querySelector('output');
  const back=panel.querySelector('#guide-back');
  const direct=panel.querySelector('#guide-view-mode'),along=panel.querySelector('#guide-walk-mode');
  const narrow=matchMedia('(max-width:680px)');
  const tabs=new Map(),recent=[];
  let current,selected,walk=false;
  function add(node,tag,text,style){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(style)el.className=style;
    node.append(el);
    return el;
  }
  function badge(node,entry){
    if(!entry?.progress)return;
    const tag=add(node,'span',entry.progress.label,'view-badge');
    tag.dataset.progress=entry.progress.state;
  }
  function tab(node,page,name){
    const button=add(node,'button',name);
    button.setAttribute('aria-controls','guide-content');
    badge(button,page);
    button.onclick=()=>browse(page,true);
    tabs.set(page,button);
  }
  tab(index,null,'初游长安');
  let section;
  for(const page of pages){
    if(section?.dataset.category!==page.category){
      section=add(index,'section');
      section.dataset.category=page.category;
      add(section,'h3',page.category);
    }
    tab(section,page,page.name);
  }
  const pathOf=e=>[...e.path,e.name].join(' › ');
  const isLookout=e=>e.goal&&!e.goal.ground&&(e.view||e.index!=null);
  const landing=e=>e.goal.ground?'原机位':e.goal.note;
  function action(parent,e,text,style){
    const a=add(parent,'a',text,style);
    a.href=e.href;
    a.dataset.to=e.href;
    const title=pathOf(e)+(e.progress?' · '+e.progress.label:'');
    const where=walk?'沿街前往 · '+landing(e):e.kind+(e.goal?.ground?' · 可原地步行':'');
    a.setAttribute('aria-label',title+' · '+where);
    a.title=title+' · '+where;
    if(e===current)a.setAttribute('aria-current','location');
    if(!style&&text){
      if(walk&&isLookout(e))add(a,'small',e.goal.note);
      badge(a,e);
    }
    return a;
  }
  function cover(to,title,caption,label,site){
    const box=to?action(content,to,'','guide-cover'):add(content,'div','','guide-cover');
    box.append(document.getElementById('guide-skyline').content.cloneNode(true));
    const copy=add(box,'div');
    badge(add(copy,'h3',title),site);
    add(copy,'p',caption);
    if(to)add(copy,'span',label,'go-text');
  }
  function list(parent,entries){
    if(walk)entries=entries.filter(e=>e.goal);
    if(!entries.length)return;
    if(entries.some(e=>e.level)){
      const levels=new Map();
      for(const entry of entries){
        const level=walk&&entry.level==='上空'?'地面远眺':entry.level??(walk?'外围':'全景');
        if(!levels.has(level)){
          const row=add(parent,'div','','view-level');
          add(row,'h5',level);
          levels.set(level,add(row,'div','','view-list'));
        }
        action(levels.get(level),entry,entry.name);
      }
      return;
    }
    const items=add(parent,'div','','view-list');
    for(const e of entries){
      const title=e.place&&!walk?e.name+'全景':e.name;
      action(items,e,title);
    }
  }
  function home(){
    cover(night,'上元夜游','去朱雀大道看天枢和满城灯火。','看夜景');
    const quick=add(content,'div','','ways');
    for(const [target,title,sub] of [[map,'全城图','从高空选地点'],[start,'沿街步行','从明德门出发'],[tour,'中轴巡览','沿途六处停靠']]){
      const a=action(quick,target);
      add(a,'strong',title,'go-text');
      add(a,'small',sub);
    }
    add(content,'h3','值得一看','guide-kicker');
    const picks=add(content,'div','','picks');
    for(const [mark,name,title,id]of [
      ['市','长乐坊','上元灯市','#city/changle/cross'],
      ['鼓','鸿胪寺','海日鸿胪鼓','#city/honglu/drum'],
      ['宫','太极宫','御座','#taiji/seat'],
      ['莲','地下诡市','莲灯',catalogue.rooms.get('guishi').items[1].href]
    ]){
      const target=routes.get(id);
      const a=action(picks,target);
      add(a,'span',mark).setAttribute('aria-hidden','true');
      const text=add(a,'div');
      add(text,'small',name);add(text,'strong',title);
    }
    if(recent.length){
      add(content,'h3','刚去过','guide-kicker');
      for(const e of recent)row(e);
    }
    add(content,'h3','夜游取景','guide-kicker');
    list(content,scenes);
  }
  function sitePage(site){
    const {name,home,intro}=site;
    const sections=walk?site.sections.filter(s=>s.main?.goal||s.items.some(e=>e.goal)||
      s.children.some(sub=>sub.items.some(e=>e.goal))):site.sections;
    const label=home?.place?(walk?'走到'+home.name:'看'+home.name+'全景'):'';
    cover(home?.place?home:null,name,intro,label,site);
    // On long pages the first screen should still reveal every building.
    const jumps=sections.length>1?add(content,'div','','building-links'):null;
    for(const group of sections){
      const block=add(content,'section','','guide-group');
      if(jumps){
        const button=add(jumps,'button',group.name);
        button.onclick=()=>{
          block.scrollIntoView({block:'start'});
          block.querySelector('a')?.focus({preventScroll:true});
        };
      }
      const label=add(block,'h4');
      const {main}=group;
      if(main&&(!walk||main.goal)){
        const a=action(label,main);
        badge(add(a,'strong',group.name),main);
        if(main.area&&!walk)add(a,'kbd',String(main.key));
        add(a,'span',walk?(main.place?'沿街前往':'走到入口'):(main.place?'看全景':'进入'),'go-text');
      }else label.textContent=group.name;
      list(block,group.items);
      for(const sub of group.children){
        if(walk&&!sub.items.some(e=>e.goal))continue;
        const child=add(block,'div','','secondary');
        add(child,'h5',sub.name);
        list(child,sub.items);
      }
    }
  }
  function row(e){
    const a=action(content,e,'','guide-row');
    const title=add(a,'div');
    badge(add(title,'strong',e.name),e);
    add(title,'small',e.path.join(' › ')||e.site?.category||'长安');
    add(a,'span',walk?landing(e):e.kind,'go-text');
  }
  function showPlaces(){
    add(content,'p','选街道或建筑开始带路，点取景数可细选落脚处。拖动或按移动键随时接管。','walk-note');
    let category;
    for(const site of pages){
      const entries=site.walks.filter(e=>e.place||e.key!=null);
      if(!entries.length)continue;
      if(category!==site.category){
        category=site.category;
        add(content,'h3',category,'guide-kicker');
      }
      const block=add(content,'section','','guide-group');
      const head=add(block,'h4',site.name);
      const n=site.walks.length-entries.length;
      if(n){
        const more=add(head,'button',n+' 处取景 ›');
        more.setAttribute('aria-label',site.name+' · '+n+' 处可步行取景');
        more.onclick=()=>browse(site,true);
      }
      const row=add(block,'div','','view-list');
      for(const e of entries){
        const a=action(row,e,e.name,'walk-goal');
        if(!e.place||e.site.home!==e||e.interior)add(a,'small',e.goal.note);
      }
    }
  }
  function state(text){
    content.replaceChildren();
    content.scrollTop=0;
    input.setAttribute('aria-label',walk?'搜索沿街目的地':'搜索全城地点、建筑或取景');
    summary.textContent=text;
  }
  function browse(page,focus=false,openPage=!!page||focus){
    input.value='';
    selected=page;
    panel.classList.remove('searching');
    panel.classList.toggle('site-open',openPage);
    for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(key===page));
    state(walk?'步行 · '+(page?.name??'全城')+'　'+(page?.walks??catalogue.walks).length+' 项可步行前往':'当前 · '+pathOf(current));
    if(page)sitePage(page);
    else if(walk)showPlaces();
    else home();
    if(focus){
      content.focus({preventScroll:true});
      content.scrollTop=0;
    }
    const found=content.querySelector('[aria-current]');
    if(found&&page&&!focus)found.scrollIntoView({block:'nearest'});
  }
  function search(){
    const query=input.value.trim();
    if(!query){browse(selected,false,panel.classList.contains('site-open'));return}
    const matches=catalogue.find(query,walk);
    panel.classList.add('searching');
    state(matches.length+' 个结果 · '+(walk?'沿街目的地':'全城搜索'));
    const group=add(content,'div','','search-heading');
    add(group,'h3',walk?'沿街目的地':'全城搜索');
    const reset=add(group,'button','清空');
    reset.onclick=()=>{input.value='';search();input.focus()};
    if(!matches.length){
      const empty=add(content,'div','','nothing');
      add(empty,'h4','没找到“'+query+'”');
      add(empty,'p',walk?'部分空中取景仅可直接查看。':'可以试试所在的坊名、官署或建筑名。');
      const all=add(empty,'button',walk?'改搜全城':'浏览所有地点');
      all.onclick=()=>{
        if(walk){changeMode(false);input.focus()}
        else back.click();
      };
    }else matches.forEach(row);
  }
  function openMode(on){
    walk=on;
    direct.setAttribute('aria-pressed',String(!on));
    along.setAttribute('aria-pressed',String(on));
    tabs.get(null).textContent=walk?'全部步行地点':'初游长安';
    panel.classList.toggle('walking-guide',walk);
    input.placeholder=walk?'搜索沿街目的地':'搜地点、建筑或取景，如「会议厅」';
  }
  function changeMode(on){
    if(walk===on)return;
    // Preserve the section being read, even on a long gallery page.
    const top=content.getBoundingClientRect().top;
    const query=input.value.trim();
    const first=!query&&selected&&[...content.querySelectorAll('[data-to]')].find(a=>a.getBoundingClientRect().top>=top);
    const offset=first?first.getBoundingClientRect().top-top:0;
    openMode(on);
    if(query){search();return}
    browse(selected,false,!!selected);
    const anchor=first&&content.querySelector('[data-to="'+first.hash+'"]');
    if(anchor)content.scrollTop+=anchor.getBoundingClientRect().top-top-offset;
  }
  direct.onclick=()=>changeMode(false);
  along.onclick=()=>changeMode(true);
  content.addEventListener('click',event=>{
    const link=event.target.closest('a[data-to]');
    if(!link||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();
    const e=routes.get(link.dataset.to);
    panel.close();
    visit(e,walk);
  });
  back.onclick=()=>{browse(null);(walk?content:tabs.get(null)).focus()};
  input.oninput=search;
  panel.addEventListener('keydown',event=>{
    if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey)return;
    const {key,target}=event;
    if(key==='Escape'){
      event.preventDefault();panel.close();return;
    }
    if(key==='Enter'&&target===input&&input.value.trim()){
      event.preventDefault();content.querySelector('a[data-to]')?.click();return;
    }
    if(!['ArrowDown','ArrowUp'].includes(key))return;
    if(target!==input&&!target.matches('a[data-to]'))return;
    event.preventDefault();
    const entries=[input,...content.querySelectorAll('a[data-to]')].filter(el=>el.getClientRects().length);
    const i=entries.indexOf(target)+(key==='ArrowDown'?1:-1);
    entries[(i+entries.length)%entries.length].focus();
  });
  return {
    remember(entry){
      if(!entry||entry===map)return;
      const i=recent.findIndex(e=>e===entry||(entry.area&&entry.area===e.area)||
        (entry.view&&entry.up===e.up));
      if(i>=0)recent.splice(i,1);
      recent.unshift(entry);
      if(recent.length>4)recent.pop();
    },
    open(entry,mode,page){
      current=entry;
      openMode(mode==='walk');
      show(panel);
      // Preview a pin without changing the actual location, recent visits
      // or the fragment that will be restored after entering a building.
      const local=!walk&&(!!page||mode==='local'||!narrow.matches);
      browse(local?page??current.site??null:null,false,local);
      tabs.get(selected)?.scrollIntoView({block:'nearest'});
      if(page)content.focus({preventScroll:true});
      else if(mode==='search'||!narrow.matches)input.focus({preventScroll:true});
    }
  };
}

// The persistent controls describe one location. The full list, its labels,
// shortcuts and the destinations on the map all come from the same catalogue.
function createCityControls(catalogue,showDialog,visit){
  const get=id=>document.getElementById(id);
  const {map,tour,night,rooms,routes,exteriors}=catalogue;
  const directory=createCityDirectory(get('city-directory'),catalogue,showDialog,visit);
  const name=get('place-guide'),seal=get('seal'),trail=get('trail'),up=get('level-up');
  const district=get('district'),nearby=get('nearby');
  const cycle=get('close-views'),here=get('current-view'),viewAll=get('all-views');
  const nav=document.querySelector('nav'),travel=get('tour');
  let current=map;
  function open(mode){directory.open(current,mode)}
  function browse(site){
    const page=typeof site==='string'?catalogue.pages.find(p=>p.id===site):site;
    if(page)directory.open(current,'local',page);
  }
  for(const button of get('site-shortcuts').querySelectorAll('button')){
    button.onclick=()=>browse(button.dataset.site);
  }
  get('map-directory').onclick=()=>open();
  get('walk-to').onclick=()=>open('walk');
  const roomViews=get('room-views');
  for(const b of [here,viewAll,roomViews,name])b.onclick=()=>open('local');
  const keys=new Map();
  for(const {main} of rooms.values()){
    keys.set((typeof main.key==='number'?'Digit':'Key')+main.key,main);
    for(const [tag,text] of [['dt',main.key],['dd',main.name]]){
      const el=document.createElement(tag);
      el.textContent=text;get('room-keys').append(el);
    }
  }
  function link(node,entry,text=entry.name){
    const a=document.createElement('a');
    a.href=entry.href;
    a.textContent=text;
    a.title=[...entry.path,entry.name].join(' › ')+(entry.key!=null?'（'+entry.key+'）':'');
    node.append(a);
  }
  function locate(entry,heading,stamp,parent,at=entry){
    // The breadcrumb follows the occupied building. The directory can
    // also highlight the precise lens or lookout reached inside it.
    current=at;
    directory.remember(at);
    name.textContent=heading;
    const local=at.site;
    name.title=local?'查看'+local.name+'的全部取景':'打开长安导览';
    seal.textContent=stamp;
    seal.hidden=!stamp||entry.path.includes(stamp);
    up.hidden=!parent;
    if(parent){
      up.href=parent.href;
      up.title='上一级 · '+parent.name;
      up.setAttribute('aria-label',up.title);
    }
    const back=district.hash;
    const walking=district.dataset.origin==='walk';
    district.hidden=!walking&&district.dataset.origin!=='moved'&&
      (!entry.area||!district.dataset.origin||back===parent?.href||back===map.href);
    if(!district.hidden){
      const from=routes.get(back);
      const key=entry.area?rooms.get(entry.area).main.key:null;
      district.title='回到'+(walking?'原步行位置':from?.name??'原位置')+(key!=null?'（'+key+'）':'');
      district.setAttribute('aria-label',district.title);
    }
    trail.replaceChildren();
    if(parent){
      link(trail,map);
      const site=entry.site;
      if(site&&site.home!==parent&&site.name!==heading&&site.name!==parent.name){
        const b=document.createElement('button');
        b.textContent=site.name;b.onclick=()=>open('local');
        trail.append(b);
      }
      if(parent!==map&&parent.name!==heading)link(trail,parent);
    }
    trail.hidden=!parent;
    nav.hidden=!(entry.area||entry.up===night);
    roomViews.hidden=true;
    travel.hidden=!!entry.area||!!entry.site&&entry.up!==night;
  }
  function atlas({current:place,close,walking,inside,arrival}){
    get('enter-walk').hidden=true;
    const base=place.id?routes.get('#city/'+place.id):map;
    const entry=close?routes.get(base.href+'/'+close.id):base;
    const overview=base===map;
    const scenic=close?.kind==='scenic';
    const title=close?entry.path.at(scenic?-2:-1):overview?'长安':place.name;
    const room=inside&&!close?rooms.get(inside)?.main:null;
    const portrait=arrival&&routes.get(arrival.href);
    if(room){
      locate(room,room.name,'步行',room.up,portrait??room);
      nav.hidden=true;
      document.title='长安 · '+room.name+' · 步行';
    }else locate(entry,title,overview?'全城':scenic?'沿线':null,entry.up,portrait??entry);
    get('show-pins').hidden=!overview;
    get('city-exit').hidden=!overview;
    get('walk-to').hidden=!walking;
    const status=get('view-progress'),progress=close||room?null:base.progress;
    status.hidden=!progress;
    if(progress){
      status.textContent=progress.label;
      status.dataset.progress=progress.state;
      status.title=progress.state==='partial'?base.site.intro:'可飞抵或步行到附近，尚无单独近景。';
    }
    const waiting=progress?.state==='waiting';
    viewAll.hidden=overview||!!close;
    viewAll.textContent=waiting&&!exteriors.has(place.id)?'同区地点':'全部取景';
    cycle.hidden=!close;
    nearby.replaceChildren();
    const matching=!!(portrait&&(portrait.view||portrait.index!=null));
    nearby.classList.toggle('at-view',matching);
    if(matching)link(nearby,portrait,'看取景');
    else if(close){
      const list=exteriors.get(place.id),i=list.indexOf(entry);
      get('map-prev').hidden=get('map-next').hidden=list.length<2;
      here.textContent=entry.name;
      const count=document.createElement('small');
      count.textContent=(i+1)+' / '+list.length;
      if(list.length>1)here.append(count);
      here.title='查看'+entry.site.name+'的全部取景';
      for(const [id,step] of [['map-prev',-1],['map-next',1]]){
        const next=list[(i+step+list.length)%list.length];
        get(id).title=next.name;
        get(id).onclick=()=>visit(next);
      }
    }else if(room){
      const {items}=rooms.get(inside);
      for(const item of items.slice(0,2))link(nearby,item);
    }else if(!overview){
      const choices=base.site.home===base?base.site.links:[base.interior,exteriors.get(place.id)?.[0]].filter(Boolean);
      for(const e of choices)link(nearby,e,e.area&&(e===base.interior||e.name===base.name)?'进入'+e.name:e.name);
    }
    nearby.hidden=!nearby.childElementCount;
  }
  function camera(entry,area){
    get('enter-walk').hidden=false;
    get('enter-walk').title=entry.goal?.ground?'从此处步行（空格）':
      entry.goal?'步行 · '+entry.goal.note+'（空格）':'在附近落地（空格）';
    if(entry===tour)locate(tour,'中轴巡览',null,map);
    else if(!area)locate(entry,'长安','上元',location.hash===entry.href?entry.up:map);
    else{
      const {main}=rooms.get(entry.area);
      locate(entry,main.name,area.seal,main.up);
      roomViews.hidden=!main.grouped;
    }
    document.title='长安 · '+(area?.place??(entry===tour?tour.name:night.name))+
      (entry.index!=null?' · '+entry.name:'');
  }
  function pin(a,place){
    const {site,progress}=routes.get(a.hash);
    const primary=place.priority===1;
    a.classList.add(primary?'primary':'secondary-pin');
    if(progress)a.dataset.progress=progress.state;
    a.title=place.name+(progress?' · '+progress.label:'')+(primary?' · 选择建筑与取景':' · 看全景');
    a.setAttribute('aria-label',a.title);
    if(primary){
      a.setAttribute('aria-haspopup','dialog');
      a.setAttribute('aria-controls','city-directory');
      a.onclick=event=>{
        if(event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
        event.preventDefault();
        browse(site);
      };
    }
  }
  return {atlas,camera,keys,pin,browse,walks:catalogue.walks,search:()=>open('search'),
    goal:href=>routes.get(href)?.goal};
}
