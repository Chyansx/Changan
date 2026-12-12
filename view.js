(() => {
  const canvas=document.querySelector('canvas'),status=document.querySelector('#status');
  const main=document.querySelector('main'),dialog=document.querySelector('dialog');
  const buttons=[...document.querySelectorAll('nav button')];
  const full=document.querySelector('#full');
  const {marketX, aerial}=CHANGAN;
  const presets=[
    {view:aerial, speed:20, x:[-65,81], z:[97,200]},
    {view:[0,29,-106,0,.052,49], speed:13, x:[-35,35], z:[-190,-50]},
    {view:[marketX,1.88,37,0,.155,68], speed:5, x:[marketX-3.9,marketX+3.9], z:[-73,73]},
    {view:[marketX-4,16,18,-.093,.12,70], speed:8, x:[marketX-18,marketX+18], z:[-67,67]}
  ];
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
    const base=presets[level].view[5];
    return level===0 ? Math.min(78,Math.max(base,2*Math.atan(.36/camera.aspect)*180/Math.PI)) : base;
  }
  function choose(i){
    level=i;
    const [x,y,z,yaw,pitch]=presets[i].view;
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.fov=framing();camera.updateProjectionMatrix();
    document.querySelector('header p').textContent=buttons[i].textContent;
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
    const f=axis('KeyW','KeyS')+walk,s=axis('KeyD','KeyA');
    const yaw=camera.rotation.y, pos=camera.position;
    const step=dt*(reduced.matches?.55:1);
    const preset=presets[level];
    const distance=step*(keys.has('ShiftLeft')?2.25:1)*preset.speed/Math.max(1,Math.hypot(s,f));
    pos.x+=distance*(s*Math.cos(yaw)-f*Math.sin(yaw));
    pos.z-=distance*(f*Math.cos(yaw)+s*Math.sin(yaw));
    if(level===2)city.avoidVisitors(pos);
    pos.x=clamp(pos.x,...preset.x);
    pos.z=clamp(pos.z,...preset.z);
    const x=axis('ArrowLeft','ArrowRight'),y=axis('ArrowUp','ArrowDown');
    if(x||y)look(x*step*1.45,y*step*1.1);
    city.draw(renderer,camera);
    if(f||s||x||y)request();else last=0;
  }
  try{
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
    if(!gl)throw Error('WebGL 2 unavailable');
    renderer=new THREE.WebGLRenderer({canvas,context:gl});
    camera=new THREE.PerspectiveCamera(65,1,.12,1200);
    city=createCity(THREE,new THREE.Scene());
    size();choose(0);notice('');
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
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();keys.add(e.code);request();
    }else if(!e.repeat){
      if(e.code==='KeyH')main.classList.toggle('hidden');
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
