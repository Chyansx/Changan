// Follow only real centre lines. Heading looks a few metres ahead of a
// bend. The eye itself stays on the bridge / path even while turning.
function createStreetTour(T,camera,places,reduced,arrive,getWorld){
  const network=createCityStreets(outerCity),pos=camera.position;
  const panel=document.querySelector('#walk-route'),label=panel.querySelector('output');
  const control=panel.querySelector('button');
  const chart=document.querySelector('#walk-chart'),ctx=chart.getContext('2d');
  const {clamp}=T.MathUtils;
  let travel=null,paused=false;
  function land(place,here=false,target=null){
    const world=getWorld(),at=pos.clone();
    let [x,z,yaw,pitch]=cityWalkStops[place.id];
    let found=here&&world.descend(at);
    if(here&&!found){
      const p=network.nearest(...(target??[pos.x,pos.z]));
      at.set(p.x,0,p.z);
      found=world.land(at,cityWalkHeight(p.x,p.z),1.72,7);
    }
    if(found){
      yaw=camera.rotation.y;
      pitch=clamp(camera.rotation.x,-.4,.4);
    }else{
      at.set(x,0,z);
      if(!world.land(at,cityWalkHeight(x,z),1.72,6))return false;
    }
    pos.copy(at);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.fov=camera.aspect<.85?89:68;
    return true;
  }
  function cancel(){
    travel=null;panel.hidden=true;
  }
  function start(place){
    const [x,z]=cityWalkStops[place.id];
    const route=network.route(pos.x,pos.z,x,z);
    if(!route)return;
    travel={place,route,d:0,length:route.at(-1).d,segment:1};
    paused=false;control.textContent='暂停';panel.hidden=false;
    label.textContent='前往'+place.name;
  }
  function pause(){
    if(!travel)return;
    paused=!paused;
    control.textContent=paused?'继续':'暂停';
  }
  function sample(d){
    const {route}=travel;
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i];
      if(d>b.d)continue;
      const t=clamp((d-a.d)/(b.d-a.d),0,1);
      return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
    }
    return route.at(-1);
  }
  function transit(dt,fast){
    if(!travel||paused)return false;
    const {place,length,d}=travel,remaining=length-d;
    const [,,yaw,pitch]=cityWalkStops[place.id];
    const look=sample(d+4.2),dx=look.x-pos.x,dz=look.z-pos.z;
    const heading=remaining>.02?Math.atan2(-dx,-dz):yaw;
    const delta=heading-camera.rotation.y;
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
    const angle=remaining>.02?.065:pitch;
    const k=1-Math.exp(-dt*9);
    camera.rotation.y+=clamp(turn*k,-dt*2.75,dt*2.75);
    camera.rotation.x+=(angle-camera.rotation.x)*k;
    const speed=(fast?39:reduced.matches?9:16)*clamp(remaining*.08,.27,1);
    const {route,segment}=travel;
    const stop=route[segment];
    if(stop){
      const to=Math.min(stop.d,d+dt*speed*clamp(1.22-Math.abs(turn),0,1));
      const next=sample(to);
      getWorld().walk(pos,next.x-pos.x,next.z-pos.z);
      const gap=Math.hypot(next.x-pos.x,next.z-pos.z);
      if(gap<.14){
        travel.d=to;
        if(to===stop.d)travel.segment++;
      }else{
        pause();label.textContent='前方有障碍，可手动绕行';
        return false;
      }
    }
    const message=remaining>.02?'去往'+place.name+' · '+Math.ceil(remaining)+' 米':'抵达'+place.name;
    if(label.textContent!==message)label.textContent=message;
    if(remaining<=.02&&Math.abs(turn)<.014&&Math.abs(angle-camera.rotation.x)<.014){
      cancel();arrive(place);
      return false;
    }
    return true;
  }
  function move(dx,dz){
    cancel();getWorld().walk(pos,dx,dz);
  }
  // North-up local chart. Only simple paths are drawn, without a second
  // WebGL scene, render target or external map tile requests.
  let previousDraw=-Infinity;
  function drawChart(current,force=false){
    const now=performance.now();
    if(!force&&now-previousDraw<70)return;
    previousDraw=now;
    const r=chart.width*.5;
    const scale=r/213;
    ctx.setTransform(1,0,0,1,r,r);
    ctx.fillStyle='#111729';ctx.fillRect(-r,-r,2*r,2*r);
    ctx.save();ctx.scale(scale,scale);ctx.translate(-pos.x,-pos.z);
    ctx.fillStyle='#264560';
    for(const [x,z,X,Z] of outerCity.water)ctx.fillRect(x,z,X-x,Z-z);
    ctx.strokeStyle='#ad7560';ctx.lineWidth=4.4;ctx.beginPath();
    for(const {x,z,dx,dz} of network.streets){
      if(Math.max(x,x+dx)<pos.x-214||Math.min(x,x+dx)>pos.x+214||
         Math.max(z,z+dz)<pos.z-214||Math.min(z,z+dz)>pos.z+214)continue;
      ctx.moveTo(x,z);ctx.lineTo(x+dx,z+dz);
    }
    ctx.stroke();
    if(travel){
      ctx.lineWidth=8;ctx.strokeStyle='#ffcf76';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(pos.x,pos.z);
      for(const p of travel.route)if(p.d>=travel.d)ctx.lineTo(p.x,p.z);
      ctx.stroke();
    }
    ctx.font='bold 26px SimSun,serif';ctx.lineWidth=5;ctx.textAlign='center';
    ctx.fillStyle='#fff1d1';ctx.strokeStyle='#101225';
    const printed=[];
    // Adjacent looks at the same site share an anchor. Prioritise the
    // destination, and shift nearby type off the position arrow.
    const priority=travel?.place??current;
    function labelPlace(place){
      const {name,id,point:[x,,z]}=place;
      const w=name.length*13.6;
      if(id==='core'||Math.hypot(x-pos.x,z-pos.z)>174)return;
      const y=Math.abs(x-pos.x)<w+19&&Math.abs(z-pos.z)<39?pos.z-43:z;
      if(printed.some(p=>Math.abs(p.x-x)<p.w+w+5&&Math.abs(p.y-y)<34))return;
      printed.push({x,y,w});
      ctx.strokeText(name,x,y);ctx.fillText(name,x,y);
    }
    labelPlace(priority);
    for(const place of places)if(place!==priority)labelPlace(place);
    ctx.restore();
    ctx.fillStyle='#ebc78b';ctx.textAlign='center';ctx.font='bold 23px SimSun,serif';ctx.fillText('北',0,30-r);
    ctx.rotate(-camera.rotation.y);
    ctx.strokeStyle='#09192e';ctx.lineWidth=4;ctx.fillStyle='#9cfcff';
    ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(-14,16);ctx.lineTo(0,9);ctx.lineTo(14,16);
    ctx.closePath();ctx.stroke();ctx.fill();
  }
  return {land,start,move,transit,cancel,pause,drawChart,control,
    get following(){return !!travel}};
}
