// Pair a view with a verified sight line on the walkable surface. A
// camera can be over water, above a roof or out over a railing.
function cityDestinations(areas,rooms,streets,exteriors){
  const byId=new Map(streets.map(e=>[e.place.id,e.place]));
  const goals=[];
  function add(entry,place,point,yaw,pitch,note,fov){
    const {name,href}=entry;
    entry.goal={name,href,place,point:point.slice(0,3),yaw,pitch,note,fov};
    goals.push(entry);
  }
  for(const e of streets){
    const {id}=e.place;
    const [x,z,yaw,pitch]=cityWalkStops[id];
    add(e,e.place,[x,z,cityWalkHeight(x,z)],yaw,pitch,'街道');
    const landings=new Map();
    for(const path of cityLanes[id]??[]){
      for(const p of path)if(p[3])landings.set(p[3],p);
    }
    for(const item of exteriors.get(id)??[]){
      const p=landings.get(item.view.id);
      if(!p)continue;
      const [,,,,yaw,pitch,fov,note]=p;
      add(item,e.place,p,yaw,pitch,note??'近看',fov);
      // A ground portrait is already over the tested support. The rest
      // (e.g. a camera outside a railing) have a separate landing.
      const {view:[x,y,z],foot}=item.view;
      item.goal.ground=Math.hypot(x-p[0],z-p[1])<.005&&
        (foot||y-p[2]>.9&&y-p[2]<2.5);
    }
  }
  for(const [id,{main,items}] of rooms){
    const site=citySites.byId.get(id),place=byId.get(id==='terrace'?id:site.place);
    const path=cityAccess[id].path,door=path.at(-1),before=path.at(-2);
    add(main,place,door,Math.atan2(before[0]-door[0],before[1]-door[1]),.105,'进门');
    const points=[...path,...cityAisles[id].flat()];
    for(const item of items){
      const {view,onFoot}=areas[id].presets[item.index];
      if(!onFoot){
        const p=cityLookouts[id]?.[item.index];
        if(p)add(item,place,p,p[3],p[4],p[5],view[5]);
        continue;
      }
      const [x,y,z,yaw,pitch]=view;
      // Cinematic eye heights vary. If several floors coincide, prefer
      // the support nearest this lens without projecting through a storey.
      const base=site.y+y-site.eye;
      const [p]=points.filter(([a,b])=>Math.hypot(a-site.x-x,b-site.z-z)<.004)
        .sort((a,b)=>Math.abs(a[2]-base)-Math.abs(b[2]-base));
      if(p)add(item,place,p,yaw,pitch,item.level??'室内',view[5]);
    }
  }
  return goals;
}
