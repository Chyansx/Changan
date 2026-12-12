(() => {
  const canvas=document.querySelector('canvas'),status=document.querySelector('#status');
  const main=document.querySelector('main'),dialog=document.querySelector('dialog');
  const buttons=[...document.querySelectorAll('nav button')];
  const tour=document.querySelector('#tour'),route=document.querySelector('#route');
  const progress=document.querySelector('#progress'),stops=[...document.querySelectorAll('#stops button')];
  const heading=document.querySelector('header p'),hint=document.querySelector('.keys');
  const normalHint=hint.textContent;
  const full=document.querySelector('#full');
  const {marketX, aerial}=CHANGAN;
  const presets=[
    {view:aerial, speed:20, x:[-65,81], z:[97,200]},
    {view:[0,29,-106,0,.052,49], speed:13, x:[-35,35], z:[-190,-50]},
    {view:[marketX,1.88,37,0,.155,68], speed:5, x:[marketX-3.9,marketX+3.9], z:[-73,73]},
    {view:[marketX-4,16,18,-.093,.12,70], speed:8, x:[marketX-18,marketX+18], z:[-67,67]}
  ];
  // Station, east, elevation, south, yaw, pitch. Free look never changes the path.
  const path=[
    [0,37,35,CHANGAN.southGate+74,.38,-.275],
    [80,0,8,CHANGAN.southGate,0,.045],
    [140,-3,12,211,-.04,.016],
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
  let renderer,camera,city,frame=0,last=0,drag,walk=0,level=0,lost=false;
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  const notice=message=>{status.textContent=message;status.hidden=!message};
  function request(){
    if(!frame&&!lost&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function stop(){
    drag=null;walk=0;keys.clear();
    cancelAnimationFrame(frame);frame=last=0;
  }
  function size(){
    const w=innerWidth,h=innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1900000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=framing();camera.updateProjectionMatrix();request();
  }
  function framing(){
    if(!route.hidden)return camera.aspect<.85?82:65;
    const base=presets[level].view[5];
    return level===0 ? Math.min(78,Math.max(base,2*Math.atan(.36/camera.aspect)*180/Math.PI)) : base;
  }
  function routePosition(value){
    position=clamp(value,0,1000);
    const end=path.findIndex((p,i)=>i>0&&p[0]>=position);
    const a=path[end-1],b=path[end],t=(position-a[0])/(b[0]-a[0]);
    const [,x,y,z,yaw,pitch]=a.map((v,i)=>v+(b[i]-v)*t);
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
    progress.value=Math.round(position);
    const nearest=Math.round(position/200);
    const name=stops[nearest].textContent;
    heading.textContent=name;
    progress.setAttribute('aria-valuetext',name+'附近');
    stops.forEach((button,i)=>{
      if(i===nearest)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
    request();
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
  function choose(i){
    if(!route.hidden)setTour(false);
    level=i;
    const [x,y,z,yaw,pitch]=presets[i].view;
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.fov=framing();camera.updateProjectionMatrix();
    heading.textContent=buttons[i].textContent;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    request();
  }
  function look(yaw,pitch){
    camera.rotation.y+=yaw;
    camera.rotation.x=clamp(camera.rotation.x+pitch,-1.49,1.49);
    request();
  }
  function draw(time){
    frame=0;
    const dt=last?Math.min((time-last)*.001,.08):.016;
    last=time;
    const axis=(pos,neg)=>Number(keys.has(pos))-Number(keys.has(neg));
    const f=axis('KeyW','KeyS')+walk,s=route.hidden?axis('KeyD','KeyA'):0;
    const yaw=camera.rotation.y, pos=camera.position;
    const step=dt*(reduced.matches?.55:1);
    const pace=step*(keys.has('ShiftLeft')?2.25:1);
    if(route.hidden){
      const preset=presets[level];
      const distance=pace*preset.speed/Math.max(1,Math.hypot(s,f));
      pos.x+=distance*(s*Math.cos(yaw)-f*Math.sin(yaw));
      pos.z-=distance*(f*Math.cos(yaw)+s*Math.sin(yaw));
      if(level===2)city.avoidVisitors(pos);
      pos.x=clamp(pos.x,...preset.x);
      pos.z=clamp(pos.z,...preset.z);
    }else if(f && ((f>0&&position<1000)||(f<0&&position>0))){
      routePosition(position+f*pace*46);
    }
    const x=axis('ArrowLeft','ArrowRight'),y=axis('ArrowUp','ArrowDown');
    if(x||y)look(x*step*1.45,y*step*1.1);
    city.draw(renderer,camera);
    if((route.hidden&&(f||s))||x||y)request();else last=0;
  }
  try{
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
    if(!gl)throw Error('WebGL 2 unavailable');
    renderer=new THREE.WebGLRenderer({canvas,context:gl});
    camera=new THREE.PerspectiveCamera(65,1,.12,1200);
    city=createCity(THREE,new THREE.Scene());
    size();choose(0);notice('');
    if(location.hash==='#tour')setTour(true);
  }catch(error){
    console.error(error);
    notice('三维场景加载失败。请确认项目文件齐全，并在支持 WebGL 2 的浏览器中开启硬件加速后重试。');
    return;
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;stop();notice('图形设备连接中断，正在等待恢复…');
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;size();notice('')});
  window.addEventListener('pagehide',e=>{
    stop();
    if(!e.persisted){city.dispose();renderer.dispose()}
  });
  window.addEventListener('pageshow',size);
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#tour')setTour(true);
    else if(!route.hidden)choose(level);
  });
  window.addEventListener('resize',size);
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():request());
  canvas.addEventListener('pointerdown',e=>{
    if(drag)return;
    canvas.setPointerCapture(e.pointerId);drag=e;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pointerId)return;
    const k=camera.fov*.019/innerHeight;
    look((e.clientX-drag.clientX)*k,(e.clientY-drag.clientY)*k);drag=e;
  });
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId)drag=null});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    camera.fov=clamp(camera.fov+Math.sign(e.deltaY)*3,22,90);
    camera.updateProjectionMatrix();request();
  },{passive:false});
  document.querySelectorAll('#walk button').forEach((b,i)=>{
    b.addEventListener('pointerdown',e=>{
      b.setPointerCapture(e.pointerId);walk=i?-1:1;request();
    });
    b.addEventListener('lostpointercapture',()=>walk=0);
  });
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  tour.onclick=()=>route.hidden?setTour(true):choose(level);
  progress.oninput=()=>routePosition(Number(progress.value));
  stops.forEach((b,i)=>b.onclick=()=>routePosition(i*200));
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.target===progress&&e.code.startsWith('Arrow'))return;
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();keys.add(e.code);request();
    }else if(!e.repeat){
      if(e.code==='KeyH')main.classList.toggle('hidden');
      if(e.code==='Digit5')tour.click();
      if(/^Digit[1234]$/.test(e.code))choose(Number(e.code.slice(-1))-1);
    }
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  document.querySelector('#help').onclick=()=>{stop();dialog.showModal()};
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.addEventListener('fullscreenchange',()=>{
    full.title=document.fullscreenElement?'退出全屏':'全屏';full.setAttribute('aria-label',full.title);
  });
})();
