// One viewport shared by both layers. Only this tool fetches the published
// reference plates. Paired captures can also be inspected entirely offline.
const screenshot=id=>'../docs/screenshots/'+id.split('-')[0]+'/'+id+'.jpg';
function plate(id,title,key,route='?room='+id,date='20221121'){
  const base='https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/'+date+'/'+key+'.jpg';
  return {id,title,route,base,shot:screenshot(id),labels:['原画','实拍'],official:true};
}
const plates=[
  plate('jingwei','经纬堂','16690219833839'),
  plate('guishi','地下诡市 · 街口','17429619838424','?room=guishi','20250326'),
  {...plate('xuandu-plate','玄都观 · 总图与四座建筑','16739381063537','?room=xuandu','20230117'),
    labels:['原画','中性光正投影'],link:'进玄都观后按 5 俯瞰'},
  plate('yanwu','鸿胪寺 · 演武场','16690224644435'),
  plate('fanwu','蕃武库 · 库厅','16690224908498'),
  plate('fanwu-counter','蕃武库 · 领取处','16690225407087','?room=fanwu&view=counter'),
  plate('chongming','办事大堂','16690219213749'),
  plate('omen','征兆阁','16690221987868'),
  plate('yuan','鸢台','16690221211695'),
  plate('council','会议厅','16690222205392'),
  plate('changle-cross','长乐街南口','16690230172672','#city/changle/cross'),
  {id:'west',title:'西市 · 屋顶',route:'?room=west',link:'进西市后按 5 俯瞰',
    base:screenshot('west-aerial-before'),shot:screenshot('west-aerial'),labels:['初版','新版']},
  {id:'terrace',title:'重华台 · 清晰优先',route:'?room=terrace',
    base:screenshot('terrace-motion'),shot:screenshot('terrace-still'),labels:['移动','静止']},
  {id:'terrace-fixed',title:'重华台 · 固定分辨率',route:'?room=terrace',
    base:screenshot('terrace-motion-fixed'),shot:screenshot('terrace-still'),labels:['移动','静止']}
];
const byId=id=>document.getElementById(id);
const scene=byId('scene'),stage=byId('stage'),layers=byId('layers'),notice=byId('notice');
const reference=byId('reference'),photo=byId('photo'),source=byId('source'),tour=byId('tour');
const ratio=byId('ratio'),amount=byId('amount'),scale=byId('scale'),size=byId('size');
const down=byId('minus'),up=byId('plus'),buttons=document.querySelectorAll('[data-value]');
let zoom=1,x=0,y=0,drag=null,loadId=0,labels;

function blend(value){
  ratio.value=Math.round(value);
  const v=ratio.valueAsNumber;
  if(layers.lastElementChild)layers.lastElementChild.style.opacity=v/100;
  amount.value=labels[0]+' '+(100-v)+'%　'+labels[1]+' '+v+'%';
  ratio.setAttribute('aria-valuetext',amount.value);
  for(const b of buttons){
    b.setAttribute('aria-pressed',String(+b.dataset.value===(v===0||v===100?v:50)));
  }
}
function pan(u,v){
  x=Math.max(1-zoom,Math.min(0,u));
  y=Math.max(1-zoom,Math.min(0,v));
  layers.style.transform='translate('+100*x+'%,'+100*y+'%) scale('+zoom+')';
}
function magnify(value,u=.5,v=.5){
  const before=zoom;
  zoom=Math.min(8,Math.max(1,value));
  pan(u-(u-x)*zoom/before,v-(v-y)*zoom/before);
  stage.classList.toggle('enlarged',zoom>1);
  scale.textContent=Math.round(100*zoom)+'%';
  scale.setAttribute('aria-label',scale.textContent+'，还原全图');
  down.disabled=zoom===1;
  up.disabled=zoom===8;
}

async function readImage(file,path,title){
  const img=new Image();
  img.alt=title;
  img.draggable=false;
  const url=file?URL.createObjectURL(file):path;
  try{
    img.src=url;
    await img.decode();
    return img;
  }catch{
    throw Error(title+'未能打开。请检查图片，或在下方选择本地文件。');
  }finally{
    if(file)URL.revokeObjectURL(url);
  }
}
async function loadPair(){
  const job=++loadId;
  const pair=plates[scene.selectedIndex];
  const local=reference.files.length||photo.files.length;
  labels=local?['底图','上图']:pair.labels;
  buttons[0].textContent=labels[0];
  buttons[2].textContent=labels[1];
  ratio.setAttribute('aria-label',labels[1]+'占比');
  source.href=pair.base;
  tour.href='../index.html'+pair.route;
  tour.textContent=pair.link||'进入三维场景';
  source.hidden=!!local||!pair.official;
  tour.hidden=!!local;
  stage.classList.remove('ready');
  layers.hidden=true;
  notice.hidden=false;
  notice.textContent='正在加载'+labels.join('和')+'…';
  size.textContent='';
  drag=null;
  layers.replaceChildren();
  magnify(1);
  blend(50);
  try{
    const [base,shot]=await Promise.all([
      readImage(reference.files[0],pair.base,labels[0]),
      readImage(photo.files[0],pair.shot,labels[1])
    ]);
    if(job!==loadId)return;
    const w=base.naturalWidth,h=base.naturalHeight;
    const sizes=[base,shot].map((img,i)=>labels[i]+' '+img.naturalWidth+' × '+img.naturalHeight).join('，');
    if(!w||!h||!shot.naturalWidth||!shot.naturalHeight||w*shot.naturalHeight!==h*shot.naturalWidth){
      throw Error('画幅不同，已暂停叠加。'+sizes+'。');
    }
    const label=local?'本地对照':pair.title;
    size.textContent=w===shot.naturalWidth?w+' × '+h:sizes;
    stage.setAttribute('aria-label',label+' · '+labels.join('与')+'叠加');
    stage.style.setProperty('--aspect',w/h);
    stage.style.aspectRatio=w+'/'+h;
    layers.replaceChildren(base,shot);
    blend(ratio.valueAsNumber);
    notice.hidden=true;
    layers.hidden=false;
    stage.classList.add('ready');
  }catch(err){
    if(job===loadId)notice.textContent=err.message;
  }
}
function selectScene(){
  const i=plates.findIndex(({id})=>id===location.hash.slice(1));
  scene.selectedIndex=Math.max(0,i);
  reference.value=photo.value='';
  document.title=scene.selectedOptions[0].text+' · 同机位叠加';
  loadPair();
}
for(const {id,title} of plates)scene.add(new Option(title,id));
scene.onchange=()=>{location.hash=scene.value};
window.addEventListener('hashchange',selectScene);
reference.onchange=photo.onchange=loadPair;
byId('reset').onclick=selectScene;
for(const b of buttons)b.onclick=()=>blend(+b.dataset.value);
ratio.oninput=()=>blend(ratio.valueAsNumber);
up.onclick=()=>magnify(zoom*2);
down.onclick=()=>magnify(zoom/2);
scale.onclick=()=>magnify(1);

function point(event){
  const r=stage.getBoundingClientRect();
  return [(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height];
}
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||layers.hidden)return;
  const [u,v]=point(e);
  stage.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:u-x,y:v-y};
  if(zoom===1)blend(100*u);
};
stage.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const [u,v]=point(e);
  if(zoom===1)blend(100*u);
  else pan(u-drag.x,v-drag.y);
};
stage.onlostpointercapture=()=>{drag=null};
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY||layers.hidden)return;
  e.preventDefault();
  magnify(zoom*(e.deltaY<0?1.25:.8),...point(e));
},{passive:false});
stage.onkeydown=e=>{
  const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
  const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
  if(!dx&&!dy)return;
  e.preventDefault();
  if(zoom===1)blend(ratio.valueAsNumber+5*(dx-dy));
  else pan(x-.1*dx,y-.1*dy);
};
selectScene();
