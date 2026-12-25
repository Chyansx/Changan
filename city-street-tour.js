// Follow only real centre lines. Heading looks a few metres ahead of a
// bend. The eye itself stays on the bridge / path even while turning.
function createStreetTour(T,camera,places,reduced,arrive,getWorld,request){
  const pos=camera.position;
  const panel=document.querySelector('#walk-route'),label=panel.querySelector('output');
  const control=panel.querySelector('button');
  const {clamp}=T.MathUtils;
  let travel=null,paused=false;
  function framing(goal){
    if(goal?.lens)return goal.lens(camera.aspect)[5];
    // A wide pair of towers still fits when turning the device upright.
    const fov=Math.max(49,goal?.fov??68);
    return Math.min(94,Math.atan(Math.tan(fov*Math.PI/360)/Math.min(1,camera.aspect))*360/Math.PI);
  }
  function land(place,here=false,goal=null,keepLook=false){
    const world=getWorld(),at=pos.clone();
    let [x,z,yaw,pitch]=cityWalkStops[place.id];
    if(goal&&world.atGoal(at,goal)){
      yaw=keepLook?camera.rotation.y:goal.yaw;
      pitch=keepLook?camera.rotation.x:goal.pitch;
    }else if(here){
      if(!world.descend(at)){
        const p=world.network.nearest(pos.x,pos.z);
        if(!p)return false;
        at.set(p.x,p.y+1.72,p.z);
        if(!world.land(at,p.y,1.72,2))return false;
      }
      yaw=camera.rotation.y;
      pitch=clamp(camera.rotation.x,-.66,.66);
    }else{
      at.set(x,0,z);
      if(!world.land(at,cityWalkHeight(x,z),1.72,2))return false;
    }
    pos.copy(at);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.fov=framing(goal);
    camera.updateProjectionMatrix();
    return true;
  }
  function cancel(){
    if(travel?.timer)clearTimeout(travel.timer);
    travel=null;panel.hidden=true;
  }
  function start(place,goal){
    cancel();
    const [x,z,yaw,pitch]=cityWalkStops[place.id];
    goal??={name:place.name,point:[x,z,cityWalkHeight(x,z)],yaw,pitch};
    travel={place,original:goal,retries:0};
    frameGoal();
    plan();
    paused=false;control.textContent='暂停';panel.hidden=false;
  }
  function frameGoal(){
    const {original}=travel;
    travel.aspect=camera.aspect;
    travel.pose=original.lens?.(camera.aspect);
    travel.goal=original;
    if(travel.pose){
      const [x,,z,yaw,pitch,fov]=travel.pose,[X,Z,y]=original.point;
      // A portrait lens can have a different endpoint. Approach it on
      // the measured floor instead of shifting sideways at the end.
      if(Math.hypot(x-X,z-Z)>.001)
        travel.goal={...original,point:[x,z,y],yaw,pitch,fov};
    }
  }
  function plan(){
    const world=getWorld();
    const feet=world.stance(pos);
    const y=feet?.y??world.floor.level(pos.x,pos.z,pos.y-1.72);
    const origin={x:pos.x,z:pos.z,y:Number.isFinite(y)?y:pos.y-1.72};
    travel.site=world.site;
    travel.planner=world.network.directions(origin,travel.goal.point,world.floor,travel.retries===0);
    travel.route=[];travel.d=0;travel.segment=1;
    label.textContent='寻找通路 · '+travel.goal.name;
  }
  function advancePlan(trip){
    if(trip.timer)return;
    const next=trip.planner.next();
    if(next.done){
      trip.planner=null;
      if(!next.value?.length)return blocked();
      trip.route=next.value;trip.length=trip.route.at(-1).d;
    }else if(request){
      // The scene hasn't changed. Let the route search yield to input
      // without rendering the entire street after each batch.
      trip.timer=setTimeout(()=>{
        trip.timer=0;
        if(travel!==trip||paused)return;
        advancePlan(trip);
        if(!trip.timer)request();
      },0);
    }
  }
  function blocked(){
    travel.blocked=paused=true;
    label.textContent='前方不通，可手动绕行后重新带路';
    control.textContent='结束';
    return false;
  }
  function pause(){
    if(!travel)return;
    if(travel.blocked){cancel();return}
    paused=!paused;
    control.textContent=paused?'继续':'暂停';
  }
  function sample(d){
    const {route}=travel;
    for(let i=travel.segment;i<route.length;i++){
      const a=route[i-1],b=route[i];
      if(d>b.d)continue;
      const t=clamp((d-a.d)/(b.d-a.d),0,1);
      return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t};
    }
    return route.at(-1);
  }
  function transit(dt,fast){
    if(!travel||paused)return false;
    const world=getWorld();
    if(travel.aspect!==camera.aspect){
      const before=travel.goal.point;
      frameGoal();
      if(before!==travel.goal.point)plan();
    }
    if(travel.site!==world.site){
      // New solids may have streamed in on a free approach. Recheck
      // the connection before reaching them. Surveyed aisles are stable.
      travel.site=world.site;
      const q=world.network.nearest(pos.x,pos.z,world.stance(pos)?.y);
      if(q&&Math.hypot(q.x-pos.x,q.z-pos.z)>.15)plan();
    }
    if(travel.planner){
      advancePlan(travel);
      if(paused)return false;
      if(travel.planner)return !request;
    }
    const {place,length,d,route,segment,goal}=travel,remaining=length-d;
    const {yaw,pitch}=goal;
    const a=route[segment-1],stop=route[segment];
    const slope=stop?(stop.y-a.y)/(stop.d-a.d):0;
    const stairs=Math.abs(slope)>.13;
    const indoors=!!citySites.roomAt(pos);
    // Look round a corner without looking across to the next switchback.
    const advance=stairs?1.25:indoors?1.9:4.2;
    const look=sample(Math.min(d+advance,(stop?.d??length)+advance*.24));
    const dx=look.x-pos.x,dz=look.z-pos.z;
    const heading=remaining>.02?Math.atan2(-dx,-dz):yaw;
    const delta=heading-camera.rotation.y;
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
    const angle=remaining>.02?clamp(Math.atan(slope)*.68+(stairs?-.16:.025),-.65,.41):pitch;
    const k=1-Math.exp(-dt*9);
    camera.rotation.y+=clamp(turn*k,-dt*2.75,dt*2.75);
    camera.rotation.x+=(angle-camera.rotation.x)*k;
    const target=remaining<3?travel.pose?.[5]??framing(goal):framing(null);
    if(Math.abs(camera.fov-target)>.08){
      camera.fov+=(target-camera.fov)*Math.min(1,dt*5);
      camera.updateProjectionMatrix();
    }
    const pace=stairs?3.8:indoors?5.4:16;
    const speed=pace*(fast?2.4:reduced.matches?.6:1)*clamp(remaining*.13,.38,1);
    if(stop){
      const to=Math.min(stop.d,d+dt*speed*clamp(1.22-Math.abs(turn),0,1));
      const next=sample(to);
      world.walk(pos,next.x-pos.x,next.z-pos.z);
      const gap=Math.hypot(next.x-pos.x,next.z-pos.z);
      if(gap<.14){
        travel.d=to;
        if(to===stop.d)travel.segment++;
      }else if(travel.retries++<2){
        plan();return true;
      }else return blocked();
    }
    const message=remaining>.02?'去往'+goal.name+' · '+Math.ceil(remaining)+' 米':'抵达'+goal.name;
    if(label.textContent!==message)label.textContent=message;
    if(!stop&&travel.pose){
      const [x,y,z]=travel.pose,dx=x-pos.x,dz=z-pos.z;
      if(Math.hypot(dx,dz)>.000001){
        world.walk(pos,dx,dz);
        if(Math.hypot(x-pos.x,z-pos.z)>.001)return blocked();
      }
      if(world.frameEye(pos,y,dt))return true;
    }
    if(!stop&&Math.abs(turn)<.014&&Math.abs(angle-camera.rotation.x)<.014&&Math.abs(camera.fov-target)<.26){
      camera.fov=target;camera.updateProjectionMatrix();
      camera.rotation.set(pitch,yaw,0,'YXZ');
      cancel();arrive(place,goal);
      return false;
    }
    return true;
  }
  function move(dx,dz){
    cancel();getWorld().walk(pos,dx,dz);
  }
  return {land,framing,start,move,transit,cancel,pause,control,
    get direction(){return travel},get following(){return !!travel}};
}
