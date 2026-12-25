(() => {
  const canvas=document.querySelector('canvas'),status=document.querySelector('#status');
  const main=document.querySelector('main'),dialog=document.querySelector('#settings');
  const sources=document.querySelector('#city-sources'),directory=document.querySelector('#city-directory');
  const modalOpen=()=>dialog.open||sources.open||directory.open;
  const buttons=[...document.querySelectorAll('nav button')];
  const tour=document.querySelector('#tour'),route=document.querySelector('#route');
  const progress=document.querySelector('#progress'),stops=[...document.querySelectorAll('#stops button')];
  const heading=document.querySelector('header p'),hint=document.querySelector('.keys');
  const normalHint=hint.textContent,district=document.querySelector('#district');
  const indexModes=document.querySelector('#indexModes');
  const modes=[...indexModes.querySelectorAll('button')];
  const displays={
    west:{title:'西市光照',labels:['晴昼','斜阳','灯市'],index:2,method:'setLook'},
    archive:{title:'案牍库北墙',labels:['字阵','城图','诗光'],index:1,method:'setIndex'},
    dali:{title:'大理寺光照',labels:['晨雾','夜巡','映心'],index:1,method:'setLook'}
  };
  let localRoom=null;
  // Walking through a door and choosing a photograph expose the same
  // controls. Changing the room in the header never rebuilds a survey.
  function roomControls(id){
    id??=null;
    if(localRoom===id)return;
    localRoom=id;
    const display=displays[id];
    indexModes.hidden=!display;
    if(display){
      indexModes.setAttribute('aria-label',display.title);
      modes.forEach((button,i)=>{
        button.textContent=display.labels[i];
        button.setAttribute('aria-pressed',String(i===display.index));
      });
    }
    almanac.hidden=id!=='seasons';
    document.querySelector('#heading').textContent=areas[id]?.place??'长安漫游';
    for(const key in areas)document.querySelector('#'+key+'-help').hidden=id!==key;
    document.querySelector('#city-help').hidden=!!id;
  }
  function selectIndex(i){
    const display=displays[localRoom];
    if(!display)return;
    display.index=i;
    modes.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)));
    world?.setting(localRoom,display.method,i);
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
    if(localRoom==='seasons'){
      world?.setting('seasons','setTerm',selectedTerm);
      request();
    }
  }
  const cityLabels=buttons.map(b=>b.textContent);
  const cityDescription=canvas.getAttribute('aria-label');
  const full=document.querySelector('#full');
  const quality=document.querySelector('#quality'),pixels=document.querySelector('#resolution');
  const qualityKey='changan.quality';
  // A dedicated GPU launch can suggest native rendering on first use.
  // The visitor's later choice takes precedence, even after a restart.
  let preferred=new URLSearchParams(location.search).get('defaultQuality');
  try{
    preferred=localStorage.getItem(qualityKey)??preferred;
  }catch{/* Some local files and private windows have no storage. */}
  if(['fine','fixed','light'].includes(preferred))quality.value=preferred;
  const {areas,cityPresets}=cityCameras();
  const maxViews=Math.max(...Object.values(areas).map(area=>area.labels.length));
  while(buttons.length<maxViews){
    const button=document.createElement('button');
    button.hidden=true;
    buttons[0].parentElement.append(button);
    buttons.push(button);
  }
  // Station, east, elevation, south, yaw, pitch. Free look never changes the path.
  const path=[
    [0,37,35,CHANGAN.southGate+74,.38,-.275],
    [32,13,21,CHANGAN.southGate+44,.235,-.202],
    [56,2.8,13.6,CHANGAN.southGate+22,.053,-.034],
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
  let catalogue,controls,tourReturn=null,origin=null;
  let presets=cityPresets,detail=null,radius=0,tilt=0,shot=null;
  let settling=0,compact=false,sample=0,linkTimer=0;
  const initialPixels=784000;
  let motionBudget=initialPixels,rollingTime=31,measured=0,lastMotion=0,refining=null;
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  const notice=message=>{status.textContent=message;status.hidden=!message};
  let waiting=false;
  function loading(){
    const message=world.pending?'正在准备'+areas[world.site.id].name+'…':world.warming?'正在点亮灯火…':'';
    if(waiting===!!message&&(!waiting||status.textContent===message))return;
    waiting=!!message;
    canvas.setAttribute('aria-busy',String(waiting));
    status.classList.toggle('preparing',waiting);
    notice(message);
  }
  function scheduleFrame(){
    if(world&&!frame&&!lost&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function cancelRefinement(){
    if(refining&&!lost)renderer.getContext().deleteSync(refining);
    refining=null;
  }
  // Every fresh camera input invalidates any subpixel samples still pending.
  function request(){
    cancelRefinement();
    if(linkTimer){clearTimeout(linkTimer);linkTimer=0}
    sample=0;
    scheduleFrame();
  }
  function stop(){
    cancelRefinement();
    drag=null;walk=lift=0;keys.clear();
    clearTimeout(settling);settling=0;
    clearTimeout(linkTimer);linkTimer=0;
    cancelAnimationFrame(frame);frame=last=lastMotion=0;
  }
  // Use the display's physical pixels up to the selected budget. Round the
  // viewport and the backing store together, including fractional Windows DPI.
  function drawingSize(moving,present=false){
    const fine=quality.value!=='light';
    const adaptive=moving&&quality.value!=='fixed';
    let budget=adaptive?(fine?motionBudget:Math.min(595000,motionBudget*.76)):(fine?2560*1440:1900000);
    // Changing the canvas reallocates both the browser surface and the
    // history buffers. Keep them steady as expensive lighting scales down.
    // Above the city's detail range the streets draw straight to the canvas.
    if(adaptive&&fine&&present)budget=Math.max(budget,camera.position.y>155?1012000:1310000);
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
    const scale=Math.min(devicePixelRatio,fine?2:1.5,Math.sqrt(budget/(w*h)));
    return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];
  }
  function resolution(moving){
    const [w,h]=drawingSize(moving,true);
    camera.userData.temporal=quality.value!=='light';
    camera.userData.detailHeight=moving?drawingSize(false)[1]:h;
    camera.userData.motionSize=moving&&quality.value==='fine'?drawingSize(true):null;
    if(canvas.width!==w||canvas.height!==h)renderer.setDrawingBufferSize(w,h,1);
    compact=moving;
    if(!moving)pixels.textContent=quality.value==='fixed'?
      '移动和静止均为 '+w+' × '+h+'，复杂场景可能降帧。':
      '静止 '+w+' × '+h+'　移动采样 '+drawingSize(true).join(' × ')+'（自适应）';
  }
  quality.onchange=()=>{
    try{localStorage.setItem(qualityKey,quality.value)}catch{/* Session only. */}
    if(!lost){resolution(false);request()}
  };
  function pointerMotion(){
    clearTimeout(settling);
    settling=setTimeout(()=>{settling=0;request()},140);
  }
  function size(){
    resolution(false);
    camera.aspect=innerWidth/innerHeight;
    if(atlas.active){atlas.resize();request();return}
    camera.fov=framing();camera.updateProjectionMatrix();request();
  }
  function framing(){
    if(!route.hidden)return camera.aspect<.85?82:65;
    return cityViewFov(presets[level],detail,camera.aspect);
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
    tour.querySelector('span').textContent=active?'退出巡览':'中轴巡览';
    tour.title=active?'退出中轴巡览（5）':'沿中轴巡览（5）';
    hint.textContent=active?'拖动进度条或按 W / S 前后巡览　·　拖动画面环顾':normalHint;
    if(active){
      camera.fov=framing();camera.updateProjectionMatrix();
      routePosition(position);
      shot=null;
      controls.camera(catalogue.tour);
    }
  }
  function orbitTo(yaw,pitch,distance){
    const lens=cityOrbit(presets[level].orbit,yaw,pitch,distance);
    const [x,y,z,azimuth,elevation]=lens.pose;
    radius=lens.radius;tilt=lens.tilt;
    camera.position.set(x,y,z);
    camera.rotation.set(elevation,azimuth,0,'YXZ');
    citySites.byId.get(detail)?.global(camera.position);
  }
  function choose(i){
    stop();world?.reset();
    level=i;
    const {orbit}=presets[i],lens=cityPresetLens(presets[i],detail,camera.aspect);
    const [x,y,z,yaw,pitch,fov]=lens.pose;
    if(orbit){radius=lens.radius;tilt=lens.tilt}
    camera.fov=fov;camera.updateProjectionMatrix();
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
    const travelHint=detail==='gate'&&(i===0||i===3)?'按 W 穿门登台　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='terrace'&&i===2?'按 W 登阶至宫门　·　拖动环顾　·　Shift 加速　·　H 隐藏界面':
      detail==='quchi'&&i===0?'按 S 退到栈桥路口　·　从两岸石道进园　·　H 隐藏界面':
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
      detail==='yanwu'&&presets[i].onFoot?'WASD 绕场行走　·　Shift 加速　·　1 回楼座　·　U 返回长安':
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
    hint.textContent=orbit?'拖动绕看　·　滚轮变焦　·　空格步行　·　WASD 自由飞行':travelHint;
    heading.textContent=buttons[i].textContent;
    const entry=(detail?catalogue.rooms.get(detail).items:catalogue.scenes)[i];
    const local=detail&&catalogue.rooms.get(detail);
    buttons.forEach((b,n)=>{
      b.setAttribute('aria-pressed',String(n===i));
      if(local?.main.grouped)b.hidden=local.items[n]?.level!==entry.level;
    });
    shot=entry.goal?{goal:entry.goal,at:camera.position.clone(),look:camera.rotation.clone()}:null;
    controls.camera(entry,areas[detail]);
    if(!buttons[i].parentElement.hidden)buttons[i].scrollIntoView({block:'nearest',inline:'nearest'});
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
  function joinCity(onFoot,land=false){
    const atShot=onFoot&&shot&&shot.at.distanceToSquared(camera.position)<.0001;
    let goal=atShot?shot.goal:null;
    if(land&&!world.stance(camera.position)){
      const bound=goal?.ground&&world.bindView(camera.position,goal.point[2]);
      if(!bound){
        if(goal&&world.atGoal(camera.position,goal)){
          if(shot.look.equals(camera.rotation))camera.rotation.set(goal.pitch,goal.yaw,0,'YXZ');
        }else{
          if(!world.descend(camera.position))return false;
          goal=null;
        }
      }
    }
    shot=null;
    if(!onFoot)world.reset();
    detail=null;presets=cityPresets;level=0;
    main.classList.remove('detail');
    buttons.forEach((b,i)=>{
      b.hidden=i>=cityLabels.length;b.textContent=cityLabels[i]??'';
    });
    atlas.join(onFoot,goal);
    roomControls(atlas.room);
    return true;
  }
  // Selecting a result closes the dialog and restores its opener's focus.
  // Send Space to the new view instead of immediately reopening the guide.
  // Keep native Space activation when tabbing through other controls.
  function focusView(){
    if(document.activeElement?.matches('[aria-haspopup="dialog"],button:not(:focus-visible),a:not(:focus-visible)'))
      canvas.focus({preventScroll:true});
  }
  function walkFromHere(){
    if(!world)return;
    focusView();
    stop();
    if(!route.hidden)setTour(false);
    if(atlas.overview&&origin?.walking){
      // Leaving the overview on foot, including a route picked on the
      // map, must resume the walk before starting the route in this tick.
      history.replaceState(history.state,'',origin.href);
      restoreVisit({saved:origin,origin:null,tourReturn});
      return;
    }
    if(atlas.active)atlas.toggleWalk();
    else if(!joinCity(true,true)){
      notice('脚下暂时没有落脚处，请移向附近的路面。');
      setTimeout(()=>{if(!lost)notice('')},2400);
    }
  }
  function draw(time){
    frame=0;
    // Leave at most one expensive still sample in the GPU queue. Dragging
    // can then interrupt the refinement without waiting for three more.
    if(refining){
      const gl=renderer.getContext();
      if(gl.clientWaitSync(refining,0,0)===gl.TIMEOUT_EXPIRED){scheduleFrame();return}
      cancelRefinement();
    }
    const elapsed=time-lastMotion;
    const dt=last?Math.min((time-last)*.001,.08):.016;
    last=time;
    const axis=(pos,neg)=>Number(keys.has(pos))-Number(keys.has(neg));
    const f=axis('KeyW','KeyS')+walk,s=route.hidden?axis('KeyD','KeyA'):0;
    const vertical=route.hidden?axis('KeyE','KeyQ')+lift:0;
    const pos=camera.position;
    const step=dt*(reduced.matches?.55:1);
    const pace=step*(keys.has('ShiftLeft')?2.25:1);
    let flying=false;
    if(atlas.active){
      // A cold link may still be waiting on its first visible frame.
      // Never advance through an unseen door while that frame is pending.
      if(atlas.walking&&world.waitingForView&&!vertical){
        if(f||s)atlas.interrupt();
        flying=!!atlas.direction;
      }else if(f||s||vertical)atlas.move(f,s,vertical,pace);
      else if(!modalOpen())flying=atlas.transit(dt,keys.has('ShiftLeft'));
    }else if(route.hidden){
      if(vertical||f||s){
        const ground=!vertical&&!presets[level].orbit&&!!shot?.goal.ground;
        if(joinCity(ground,ground))atlas.move(f,s,vertical,pace);
      }
    }else if(f && ((f>0&&position<1000)||(f<0&&position>0))){
      advanceTour(f*pace);
    }
    const x=axis('ArrowLeft','ArrowRight'),y=axis('ArrowUp','ArrowDown');
    if(x||y)look(x*step*1.45,y*step*1.1);
    if(atlas.active){
      atlas.updateLabels();
      roomControls(atlas.room);
    }
    const stepping=!f&&!s&&!vertical&&!flying&&world.settle(pos,dt);
    const moving=!!(f||s||vertical||flying||x||y||settling||stepping);
    lastMotion=moving?time:0;
    // Resizing the drawing buffer also clears the last visible frame.
    // Do not treat a shader poll as a movement frame for the pixel budget.
    if(!world.waitingForView&&moving!==compact){measured=0;resolution(moving)}
    else if(moving&&quality.value!=='fixed'&&!world.pending&&elapsed>2&&elapsed<230){
      // A few slow input frames should not repeatedly resize the GL
      // targets. Change the pixel budget only after a sustained trend.
      rollingTime+=.16*(elapsed-rollingTime);
      if(++measured>=12){
        measured=0;
        const before=motionBudget;
        if(rollingTime>43)motionBudget=Math.max(414000,Math.round(motionBudget*(rollingTime>60?.64:.77)));
        if(rollingTime<23)motionBudget=Math.min(2560*1440,Math.round(motionBudget*1.18));
        if(before!==motionBudget)resolution(true);
      }
    }
    const refine=world.draw(renderer,camera,moving,detail==='terrace'?areas.gate.presets.length+level:level,sample,atlas.direction);
    loading();
    if(world.pending){
      // A static camera waiting only on the GPU need not spin the city
      // at the screen refresh rate. Any input resumes it immediately.
      if(world.assembling||moving&&!world.waitingForView)request();
      else linkTimer=setTimeout(request,32);
      return;
    }
    if(moving!==compact){request();return}
    if(refine&&!world.warming){
      const gl=renderer.getContext();
      refining=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      sample++;scheduleFrame();
    }
    if((route.hidden&&(f||s))||x||y||flying||vertical||stepping)request();
    else{
      last=0;
      if(compact&&!settling&&!f)request();
    }
  }
  function releaseWorld(){
    if(!world)return;
    world.dispose();
    world=null;
    renderer.renderLists.dispose();
  }
  function buildWorld(){
    if(!lost)world=createConnectedCity(THREE,areas,id=>id==='seasons'?selectedTerm:displays[id]?.index,request);
  }
  function visit(entry,walk=false){
    focusView();
    if(walk&&entry.goal){
      if(!atlas.walking)walkFromHere();
      if(atlas.walking)atlas.go(entry.goal.place,entry.goal);
      return;
    }
    if(location.hash!==entry.href)location.hash=entry.href;
    else{
      try{loadLocation()}catch(error){loadError(error)}
    }
  }
  function selectCamera(i){
    const item=(localRoom?catalogue.rooms.get(localRoom).items:catalogue.scenes)[i];
    if(item)visit(item);
  }
  // Fragments stay short and shareable. A history entry, not a place name,
  // identifies a visit: two walks on the same street may be on different
  // floors. Only small camera snapshots live here, never scenes or meshes.
  const visits=new Map();
  let sequence=0,ticket=null,address='',requested=null;
  function snapshot(){
    if(!ticket||!world)return null;
    const atlasState=atlas.snapshot(),{x,y,z}=camera.position;
    const floor=world.stance(camera.position)?.y;
    return {href:atlasState?.href??address,atlas:atlasState,level,position,radius,tilt,floor,
      walking:atlasState?.walking??(floor!=null),
      pose:[x,y,z,camera.rotation.y,camera.rotation.x,camera.fov]};
  }
  function remember(target,next){
    const before=snapshot();
    if(before)visits.set(ticket,{saved:before,origin,tourReturn});
    const id=history.state?.visit,hash=location.hash;
    const found=id!==ticket?visits.get(id):null;
    const recall=found??(requested?.saved.href===hash?requested:null);
    requested=null;
    if(recall){
      origin=recall.origin;
      tourReturn=recall.tourReturn;
    }else if(before&&before.href!==hash){
      if(target===catalogue.tour){
        tourReturn={saved:before,origin,tourReturn:null};
        origin=null;
      }else if(before.walking||!route.hidden&&next){
        origin=before;
      }else if(!origin?.walking){
        if(!next)origin=null;
        else if(!detail)origin=before;
      }
    }
    if(!found&&(!ticket||id!==ticket)){
      ticket=performance.timeOrigin+'-'+(++sequence);
      history.replaceState({...history.state,visit:ticket},'');
    }else if(found)ticket=id;
    address=hash||catalogue.scenes[0].href;
    district.dataset.origin=origin?.walking?'walk':origin?.atlas?.manual?'moved':origin?'view':'';
    district.href=origin?.href??catalogue.scenes[0].href;
    return recall?.saved;
  }
  function restoreVisit(record){
    requested=record;
    if(location.hash!==record.saved.href)location.hash=record.saved.href;
    else try{loadLocation()}catch(error){loadError(error)}
  }
  district.onclick=event=>{
    if(!origin||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    restoreVisit({saved:origin,origin:null,tourReturn});
  };
  function loadLocation(landmark){
    const target=catalogue.routes.get(location.hash);
    const next=target?.area??null,place=atlas.read(location.hash.slice(1));
    const restore=remember(target,next);
    stop();
    // A wide aerial can be cheap to shade. Don't carry its pixel budget
    // into a densely lit hall before that hall has had a chance to adapt.
    motionBudget=initialPixels;rollingTime=31;
    if(atlas.active&&!place)atlas.leave();
    if(!route.hidden)setTour(false);
    if(!world||detail!==next){
      detail=next;
      const area=areas[detail];
      presets=area?.presets??cityPresets;
      const labels=area?.labels??cityLabels;
      level=0;
      if(!world)buildWorld();
      main.classList.toggle('detail',!!detail);
      canvas.setAttribute('aria-label',area?.alt??cityDescription);
      buttons.forEach((b,i)=>{
        b.hidden=i>=presets.length;
        b.textContent=labels[i]??'';
        const key='12345FGR'[i];
        b.title=(labels[i]??'')+(key?'（'+key+'）':'');
      });
      hint.textContent=normalHint;
    }
    if(!place)roomControls(detail);
    if(place){
      atlas.enter(place,restore,origin);
      roomControls(atlas.room);
    }
    else if(target===catalogue.tour){
      world.reset();
      if(restore)position=restore.position;
      setTour(true);
    }
    else{
      const lens=landmark??history.state?.roomView;
      const index=restore?.level??target?.index??(lens?presets.findIndex(p=>p.id===lens):0);
      choose(Math.max(0,index));
    }
    if(restore){
      const [x,y,z,yaw,pitch,fov]=restore.pose;
      if(!place){
        camera.position.set(x,y,z);
        camera.rotation.set(pitch,yaw,0,'YXZ');
        camera.fov=fov;camera.updateProjectionMatrix();
        radius=restore.radius;tilt=restore.tilt;
      }
      if(restore.floor!=null)world.bindView(camera.position,restore.floor);
    }
    if(!lost&&!waiting)notice('');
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
    history.replaceState(landmark?{roomView:landmark}:null,'',url);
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
    camera=new THREE.PerspectiveCamera(65,1,streetLens.near,streetLens.far);
    catalogue=buildCityDirectory(areas,cityLabels,cityPresets);
    controls=createCityControls(catalogue,showDialog,visit);
    atlas=createCityAtlas(THREE,camera,request,reduced,controls,()=>world);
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
    waiting=false;
    canvas.setAttribute('aria-busy','true');
    status.classList.remove('preparing');
    notice('图形设备连接中断，正在等待恢复…');
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;
    try{buildWorld();resolution(false);request();canvas.setAttribute('aria-busy','false');notice('')}catch(error){loadError(error)}
  });
  window.addEventListener('pagehide',e=>{
    stop();
    if(!e.persisted){releaseWorld();renderer.dispose()}
  });
  window.addEventListener('pageshow',size);
  window.addEventListener('hashchange',()=>{
    for(const panel of [sources,directory,dialog])if(panel.open)panel.close();
    try{loadLocation()}catch(error){loadError(error)}
  });
  window.addEventListener('resize',size);
  window.addEventListener('blur',()=>{stop();if(compact||waiting)request()});
  // A short dwell while reading the directory can hide compilation behind
  // the panel. Never prepare a list of rooms while the pointer crosses it.
  let hover;
  function approach(event){
    clearTimeout(hover);
    const a=event.target.closest('[data-to]');
    const id=catalogue.routes.get(a?.dataset.to)?.area;
    if(id)hover=setTimeout(()=>{
      if(directory.open&&a.isConnected&&!document.hidden)world?.approach(id,renderer,camera);
    },310);
  }
  for(const type of ['pointerover','focusin'])directory.addEventListener(type,approach);
  for(const type of ['close','pointerleave'])directory.addEventListener(type,()=>clearTimeout(hover));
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
    pointerMotion();
    if(atlas.active&&!atlas.walking&&!atlas.groundView()){
      atlas.move(0,0,Math.sign(e.deltaY)*.44,.14);request();return;
    }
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
    b.addEventListener('lostpointercapture',()=>{if(i<2)walk=0;else lift=0;request()});
  });
  document.querySelector('#enter-walk').onclick=walkFromHere;
  document.querySelector('#map-walk').onclick=walkFromHere;
  buttons.forEach((b,i)=>b.onclick=()=>selectCamera(i));
  tour.onclick=()=>{
    if(route.hidden)location.hash=catalogue.tour.href;
    else if(tourReturn)restoreVisit(tourReturn);
    else location.hash=catalogue.night.href;
  };
  progress.oninput=()=>{pointerMotion();routePosition(Number(progress.value))};
  stops.forEach((b,i)=>b.onclick=()=>routePosition(i*200));
  modes.forEach((button,i)=>button.onclick=()=>selectIndex(i));
  term.onchange=()=>selectTerm(term.selectedIndex);
  document.querySelector('#earlier').onclick=()=>selectTerm(selectedTerm-1);
  document.querySelector('#later').onclick=()=>selectTerm(selectedTerm+1);
  document.addEventListener('keydown',e=>{
    if(modalOpen()||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='/'||e.code==='Slash'){
      e.preventDefault();
      if(!e.repeat)controls.search();
      return;
    }
    if((e.target===progress||e.target.tagName==='SELECT')&&e.code.startsWith('Arrow'))return;
    if(e.code==='KeyM'){
      if(!e.repeat){
        if(atlas.active)atlas.home();
        else location.hash='#city';
      }
      return;
    }
    // A room keeps its camera keys when the visitor starts walking or
    // arrives through the doorway. G only flies outside a seventh view.
    if(localRoom){
      if(displays[localRoom]&&e.code==='KeyF'){
        if(!e.repeat)selectIndex((displays[localRoom].index+1)%modes.length);
        return;
      }
      const i=['Digit1','Digit2','Digit3','Digit4','Digit5','KeyF','KeyG','KeyR'].indexOf(e.code);
      if(i>=0&&i<catalogue.rooms.get(localRoom).items.length){
        if(!e.repeat)selectCamera(i);
        return;
      }
    }
    if(e.code==='Space'&&!e.target.closest('button,a,input,select,textarea')||e.code==='KeyG'){
      e.preventDefault();
      if(!e.repeat)walkFromHere();
      return;
    }
    if(atlas.active){
      if(e.code==='Digit5'){location.hash='#tour';return}
      if(localRoom!=='seasons'&&(e.code==='BracketLeft'||e.code==='BracketRight')){
        if(!e.repeat)atlas.step(e.code==='BracketRight'?1:-1);
        return;
      }
    }
    if(localRoom==='seasons'&&['BracketLeft','BracketRight'].includes(e.code)){
      e.preventDefault();
      if(!e.repeat)selectTerm(selectedTerm+(e.code==='BracketRight'?1:-1));
      return;
    }
    if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();keys.add(e.code);request();
    }else if(!e.repeat){
      const room=controls.keys.get(e.code);
      if(room){
        // 6 was also the return key from every independent scene.
        const back=room.area===localRoom&&(detail||origin);
        if(back||detail&&e.code==='Digit6')district.click();
        else visit(room);
        return;
      }
      if(e.code==='KeyH'){
        main.classList.toggle('hidden');
        request();
      }else if(e.code==='Digit5')tour.click();
      else if(/^Digit[1234]$/.test(e.code))selectCamera(Number(e.code.slice(-1))-1);
    }
  });
  document.addEventListener('keyup',e=>{if(keys.delete(e.code))request()});
  function showDialog(element){
    stop();if(compact||waiting)request();
    element.showModal();
  }
  document.querySelector('#help').onclick=()=>{
    // The browser may ignore powerPreference. Query the context that is
    // actually drawing the city, if the browser provides that information.
    const label=document.querySelector('#adapter');
    const gl=renderer.getContext(),info=!lost&&gl.getExtension('WEBGL_debug_renderer_info');
    const name=info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
    label.hidden=!name;
    if(name){
      const model=/^ANGLE \([^,]+,\s*([^,]+)/.exec(name)?.[1]??name;
      label.textContent='当前显卡　'+model.replace(/\s+\(0x[\da-f]+\).*$/i,'');
    }
    showDialog(dialog);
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
    full.textContent=document.fullscreenElement?'退出全屏':'全屏';
  });
})();
