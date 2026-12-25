// All buildings have a fixed transform in one metre-based world. A translated
// lens keeps the original light fields, texel densities and baked contacts in
// their surveyed frames. The colour and depth targets are shared. In particular
// the surroundings are rendered through the actual opening in the wall.
function surveyClip({left,right,front,back,cuts}){
  const number=x=>Number(x).toFixed(5);
  const vec=values=>'vec'+values.length+'('+values.map(number).join(',')+')';
  let clip='if(any(lessThan(P.xz,'+vec([left,back])+'))||any(greaterThan(P.xz,'+vec([right,front])+')))discard;';
  for(const cut of cuts){
    const [,,start,,,,slope]=cut;
    const q=slope?'(P-vec3(0.,(P.z-('+number(start)+'))*'+number(slope)+',0.))':'P';
    clip+='if(all(greaterThan('+q+','+vec(cut.slice(0,3))+'))&&all(lessThan('+q+','+vec(cut.slice(3,6))+')))discard;';
  }
  return source=>source.replace(/void main\s*\(\s*\)\s*\{/,s=>s+'\n'+clip+'\n');
}

function fitCityBuilding(T,scene,site,ground){
  const {left,right,front,back}=site;
  const materials=new Set(),limit=new T.Box3(
    new T.Vector3(left,-Infinity,back),new T.Vector3(right,site.height+2,front));
  const matrix=new T.Matrix4(),box=new T.Box3();
  const clipped=surveyClip(site);
  for(const mesh of scene.children){
    if(!mesh.isMesh||site.basin&&mesh===ground)continue;
    const {geometry:g,material:material,name}=mesh;
    const section=mesh.userData.section;
    if(['range','horizon','skyline'].includes(section)||String(section).startsWith('far')||
       /^(marketDepth|highLine|distantRoof|ridge[012]$)/.test(name)){
      mesh.visible=false;mesh.userData.skipWalking=true;continue;
    }
    if(mesh.isInstancedMesh){
      if(!g.boundingBox)g.computeBoundingBox();
      // Preserve the baked per-vertex offsets: move each instance with
      // every one of its attributes, not just its transform.
      if(!mesh.boundingBox||!limit.containsBox(mesh.boundingBox)){
        const fields=[mesh.instanceMatrix,mesh.instanceColor,...Object.values(g.attributes).filter(a=>a.isInstancedBufferAttribute)].filter(Boolean);
        const total=mesh.instanceMatrix.count;
        let n=0;
        for(let i=0;i<total;i++){
          mesh.getMatrixAt(i,matrix);
          box.copy(g.boundingBox).applyMatrix4(matrix);
          if(!box.intersectsBox(limit))continue;
          if(i!==n)for(const {array,itemSize:s} of fields)array.copyWithin(n*s,i*s,(i+1)*s);
          n++;
        }
        mesh.count=Math.min(mesh.count,n);
        mesh.userData.surfaceInstances=n;
        if(!n){mesh.visible=false;mesh.userData.skipWalking=true;continue}
        mesh.computeBoundingBox();
        mesh.boundingSphere=null;
      }
    }
    if(material?.fragmentShader&&!materials.has(material)&&
       /(?:in|varying) vec3 P[,;]/.test(material.fragmentShader)){
      materials.add(material);
      material.fragmentShader=clipped(material.fragmentShader);
    }
  }
}

// Reuse the solid-face test only in surveys with substantial street views.
// Large static boxes can cover street batches without guessing which side
// of an opening the visitor is on. Leave the garden's clipped sections,
// textured foliage, lettering and the moving archive index out of the mask.
function cityStreetCover(T,scene,site){
  if(!['archive','west','fanwu','xuandu'].includes(site.id))return;
  return roomOccupancy(T,scene,null,60,(mesh,i,{min,max})=>{
    if(mesh.material.transparent||!mesh.material.depthWrite||
      min.x<site.left||max.x>site.right||min.z<site.back||max.z>site.front||
      min.y<mesh.material.uniforms.reflectionLevel.value)return false;
    if(site.id==='xuandu'&&mesh.userData.section!=='home')return false;
    // The storehouse renders its entire stock as opaque. The other three
    // include perforated finishes and animated layers above this range.
    return site.id==='fanwu'||mesh.geometry.attributes.kind.getX(i)<53;
  });
}

function createConnectedCity(T,areas,initial,request){
  const city=new T.Scene(),{sites,byId}=citySites;
  const blocks=new Map(),lens=new T.PerspectiveCamera();
  const floor=createCitySurface({water:outerCity.water,datum:(x,z,y)=>
    citySites.datum(x,z,y,blocks)??(terrain(x,z)||undefined)});
  const town=createCity(T,city,floor,request);
  const terrain=(x,z)=>terrainLevel(town.ground.geometry,x,z);
  const views=citySilhouettes(T,city,sites);
  for(const mesh of views.values())town.connectMaterial(mesh.material);
  const eye=new T.Vector3(),feet=new T.Vector3();
  const orbits=[],portraits=new Map();
  // A wide orbit can leave the approach radius even when its subject
  // fills the frame. Index the swept views, not just their starting points.
  for(const [id,area] of Object.entries(areas)){
    const site=byId.get(id);
    if(!portraits.has(site))portraits.set(site,[]);
    for(const {view,orbit} of area.presets){
      if(!view)continue;
      portraits.get(site).push(site.global(new T.Vector3(...view)));
      if(!orbit)continue;
      const {x=0,y,z,r,height}=orbit;
      if(height[1]<=site.height&&r[1]<=Math.min(x-site.left,site.right-x,z-site.back,site.front-z))continue;
      orbits.push({site,orbit,centre:site.global(new T.Vector3(x,y,z))});
    }
  }
  const forward=new T.Vector3(),toward=new T.Vector3();
  function subject(p,rotation){
    // Use the optical axis before any subpixel jitter. An identical pose
    // in free flight and in a directory view selects the same geometry.
    forward.set(0,0,-1).applyQuaternion(rotation);
    let best=Math.cos(Math.PI/9),match=null;
    for(const {site,centre,orbit} of orbits){
      const {r,height,arc}=orbit,pad=Math.min(13,r[0]*.2);
      const h=p.y-site.y;
      if(h<height[0]-pad||h>height[1]+pad)continue;
      toward.subVectors(centre,p);
      const range=Math.hypot(toward.x,toward.z);
      if(range<r[0]-pad||range>r[1]+pad)continue;
      if(arc&&Math.abs(Math.atan2(-toward.x,-toward.z))>arc+pad/range)continue;
      const alignment=toward.normalize().dot(forward);
      if(alignment>best){best=alignment;match=site}
    }
    return match;
  }
  function* assemble(site,scene){
    const id=site.id;
    // Bake contact against the original instance order, then trim before
    // occlusion tables capture immutable copies of the instance bounds.
    scene.userData.survey=site;
    const world=yield* areas[id].build.stages(T,scene,initial?.(id));
    return {site,scene,world,cover:cityStreetCover(T,scene,site)};
  }
  // One geometry job, shared by a directory preview, a physical approach
  // and the final landing. Until complete it contributes neither a depth
  // sample nor a collision surface.
  let queued=null,assembling=null,preface=null;
  function begin(site){
    const scene=new T.Scene();
    return {site,scene,steps:assemble(site,scene),settings:new Map()};
  }
  function cancelBuild(){
    queued?.steps.return();
    queued=null;
  }
  function start(site){
    if(queued?.site===site)return queued;
    cancelBuild();
    if(preface?.site===site){queued=preface;preface=null}
    else queued=begin(site);
    retain(primary);
    return queued;
  }
  function holdBriefly(slot){
    if(slot.expiry||!request)return;
    slot.expiry=setTimeout(()=>{
      slot.expiry=0;
      retain(primary);
    },12000);
  }
  function load(site,until){
    if(blocks.has(site))return blocks.get(site);
    // A rapid return can beat the driver's link fence. The original
    // scene is still intact, including its compile poll and settings.
    const job=start(site),slot=retiring.get(site)??advanceBuilding(job.steps,until);
    if(!slot)return null;
    retiring.delete(site);
    queued=null;
    if(job.preview)holdBriefly(slot);
    for(const [method,value] of job.settings)slot.world[method](value);
    blocks.set(site,slot);
    return slot;
  }
  function drop(slot){
    if(slot.expiry){clearTimeout(slot.expiry);slot.expiry=0}
    if(slot.timer){clearTimeout(slot.timer);slot.timer=0}
    floor.remove(slot.scene);
    blocks.delete(slot.site);
    if(!closed&&slot.ready&&!slot.ready(false)){
      retiring.set(slot.site,slot);
      if(!releaseTimer)releaseTimer=setTimeout(collect,120);
    }else slot.world.dispose();
  }
  const retiring=new Map();
  let releaseTimer=0;
  function collect(){
    releaseTimer=0;
    for(const [site,slot] of retiring){
      if(!closed&&!slot.ready(false))continue;
      retiring.delete(site);
      slot.world.dispose();
    }
    if(retiring.size)releaseTimer=setTimeout(collect,120);
  }
  let primary=null,near=null,ahead=null;
  const lead=site=>(site.extent??22)+64;
  const outside=(site,p)=>site!==ahead&&site.distance(p)>Math.max(118,lead(site)+25);
  function retain(active){
    // Keep the room just left, or one approaching room. A camera looking
    // through an opening never retains a whole chain of earlier interiors.
    for(const b of blocks.values()){
      if(b===primary||b===active)continue;
      if(blocks.size+(queued?1:0)>2||near&&outside(b.site,near)&&!b.expiry)drop(b);
    }
  }
  function nearest(p,skip){
    let best=null,distance=Infinity;
    for(const s of sites){
      if(s===skip)continue;
      if(s.id==='guishi'?p.y> -5:p.y< -6)continue;
      // On the bank, the observer can be closer to the end of a
      // surveyed volume than to the actual bridge.
      let d=s.distance(p);
      if(s.id==='gate'&&p.z> -245)d=Math.max(d,Math.abs(p.x)-50);
      if(d<distance){distance=d;best=s}
    }
    return {site:best,distance};
  }
  function siteAt(p,rotation){
    const {site,distance}=nearest(p);
    // Never substitute a distant subject for the room under a walker's
    // feet, a physical landing, or an occupied building.
    if(rotation&&!stance(p)){
      const focus=subject(p,rotation);
      if(focus&&(distance>0||!citySites.roomAt(p)))return focus;
    }
    return distance<=(site?.extent??22)?site:null;
  }
  function sync(p,until,rotation){
    const next=siteAt(p,rotation);
    assembling=null;
    near=p;
    if(queued&&queued.site!==next&&!queued.preview&&outside(queued.site,p))cancelBuild();
    if((primary?.site??null)!==next){
      if(primary){
        floor.remove(primary.scene);
        if(views.has(primary.site.id))views.get(primary.site.id).visible=true;
        // A link can move hundreds of metres in a single frame. Allow
        // an immediate Back without reassembling the view just left,
        // subject to the same spare slot and timeout as a preview.
        if(outside(primary.site,p))holdBriefly(primary);
        // The last occupied room gets the remaining slot before a
        // speculative preview. Map order drives eviction in retain().
        blocks.delete(primary.site);
        blocks.set(primary.site,primary);
        primary=null;
      }
      if(next){
        // Even an accelerated guided step must meet the actual building
        // before crossing its perimeter. Explicit landings have no budget.
        primary=load(next,stance(p)&&next.distance(p)<5?undefined:until);
        if(primary){
          if(primary.expiry){clearTimeout(primary.expiry);primary.expiry=0}
          floor.add(primary.scene,primary.site);
          if(views.has(next.id))views.get(next.id).visible=false;
        }else assembling=next;
      }
    }
    retain(primary);
    town.update({position:p});
    return primary;
  }
  // Work ahead along the actual path, including its bends and changes of
  // storey. The next doorway may be around a corner, or below street level.
  // Only that one survey can take the spare slot. Nothing from a prediction
  // is ever added to the floor or chosen in place of the current building.
  const probe=new T.Vector3();
  const horizon=236;
  let lastRoute,lastBuilding,checkAt;
  function upcoming(trip,active,p){
    if(!trip?.route.length){
      lastRoute=null;
      const [x,z,X,Z]=citySites.shaft;
      // The western stair is a long descent. Start while the top landing
      // is still visible, before a free walker reaches the first turn.
      if(!active&&p.y<7&&p.x>x-9&&p.x<X+9&&p.z>z-10&&p.z<Z+12)return byId.get('guishi');
      return null;
    }
    const {route,segment,d}=trip;
    if(route===lastRoute&&active===lastBuilding&&d<checkAt)return ahead;
    lastRoute=route;lastBuilding=active;checkAt=d+4;
    // About six seconds of the fastest street pace. Check the path, not
    // an enlarged loading radius around unrelated buildings.
    const end=d+horizon;
    for(let i=segment;i<route.length;i++){
      const a=route[i-1],b=route[i];
      if(a.d>=end)break;
      const lo=Math.max(d,a.d),hi=Math.min(end,b.d);
      const n=Math.max(1,Math.ceil((hi-lo)/6));
      for(let j=1;j<=n;j++){
        const t=(lo+(hi-lo)*j/n-a.d)/(b.d-a.d);
        probe.set(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+1.72,a.z+(b.z-a.z)*t);
        const site=siteAt(probe);
        if(site&&site!==active)return site;
      }
    }
    return null;
  }
  let pending=null,obscured=false,closed=false,streetPrograms;
  // A short walk can trade the second geometry slot several times.
  // Hold surface programs for only the last four sites, with no references
  // to the original uniforms, texture atlases or geometry.
  const finishes=new Map();
  function keepFinish(renderer,camera,room,clipped){
    const {site,scene}=room,surfaces=scene.userData.surfaces;
    if(!surfaces)return;
    let hold=finishes.get(site);
    if(hold)finishes.delete(site);
    else{
      if(finishes.size===4){
        const [oldest,entry]=finishes.entries().next().value;
        if(!entry.done(false))return;
        for(const pin of entry.pins)pin.dispose();
        finishes.delete(oldest);
      }
      const clip=surveyClip(site);
      const pins=surfaces.map(({glslVersion,vertexShader,fragmentShader})=>
        new T.RawShaderMaterial({glslVersion,vertexShader,fragmentShader:clipped?fragmentShader:clip(fragmentShader)}));
      const mesh=new T.Mesh(new T.BufferGeometry(),pins);
      const done=cityCompilation(renderer,renderer.compile(mesh,camera));
      mesh.geometry.dispose();
      hold={pins,done};
    }
    finishes.set(site,hold);
  }
  // The first material stage precedes the geometry and the contact bake.
  // Link it during assembly. The cache owns this lightweight copy even
  // if a second destination cancels the pending generator.
  function startFinish(renderer,camera,job){
    if(!finishes.has(job.site)&&job.scene.userData.surfaces&&
      renderer.extensions.has('KHR_parallel_shader_compile'))keepFinish(renderer,camera,job,false);
  }
  // When the next court is already assembled, begin just the material
  // stage of the destination. Its generator resumes normally when the
  // geometry slot opens. Nothing is drawn or attached to the floor here.
  function previewFinish(renderer,camera,trip){
    const route=trip?.route,goal=route?.at(-1);
    if(preface&&route!==preface.route){
      preface.steps.return();
      preface=null;
    }
    if(preface||queued||!goal||goal.d-trip.d>horizon||!blocks.get(ahead)?.compiled||
       !renderer.extensions.has('KHR_parallel_shader_compile'))return;
    const site=siteAt(probe.set(goal.x,goal.y+1.72,goal.z));
    if(!site||blocks.has(site)||retiring.has(site)||finishes.has(site))return;
    const job=preface=begin(site);
    job.route=route;
    const prepare=()=>{
      if(preface!==job||closed||renderer.getContext().isContextLost())return;
      // Each room yields before constructing the batches. Builders that
      // yield even earlier will simply compile at the normal stage.
      job.steps.next();
      startFinish(renderer,camera,job);
    };
    if(typeof requestIdleCallback==='function')requestIdleCallback(prepare,{timeout:90});
    else setTimeout(prepare,24);
  }
  function ready(block,renderer,camera){
    if(block.compiled){
      if(block.lit)return true;
      // Upload the shadow casters in their own frame. No temporary
      // colour target or mirror is needed for this static pass.
      block.world.prepare(renderer,true,null);
      block.lit=true;
      return false;
    }
    if(!block.ready){
      if(!renderer.extensions.has('KHR_parallel_shader_compile')||!block.world.compile)return true;
      const materials=block.world.compile(renderer,camera);
      // The city beyond a room is drawn into its linear target. Submitting
      // only the room would still synchronously compile the sky during
      // the first reflection. Share this one warm-up across all surveys.
      streetPrograms??=cityCompilation(renderer,compileCityLayer(T,renderer,city,camera));
      block.ready=cityCompilation(renderer,materials);
    }
    // Poll while the owner is present. Three r160 compileAsync keeps
    // dereferencing disposed materials if the visitor leaves mid-compile.
    if(!block.ready()||!streetPrograms())return false;
    keepFinish(renderer,camera,block,true);
    block.compiled=true;block.ready=null;
    return false;
  }
  function warm(site,renderer,camera,preview=false){
    if(!site||closed||assembling||blocks.has(site))return;
    // A directory dwell must not evict the other half of a visible
    // street or displace work already needed by the walking route.
    if(preview&&(adjacentSite||ahead||blocks.size>1||queued&&!queued.preview))return;
    const needed=site===adjacentSite||site===ahead;
    if(!needed&&(retiring.size||!preview&&queued?.preview))return;
    const job=start(site);
    job.preview=preview;
    if(job.scheduled)return;
    job.scheduled=true;
    const schedule=()=>{
      if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:site===ahead?17:48});
      else setTimeout(run,15);
    };
    const run=idle=>{
      if(job!==queued||closed)return;
      if(assembling){job.scheduled=false;return}
      if(renderer.getContext().isContextLost()){cancelBuild();return}
      const budget=idle?Math.min(8,Math.max(site===ahead?5:2,idle.timeRemaining())):6;
      const slot=load(site,performance.now()+budget);
      if(!slot){startFinish(renderer,camera,job);schedule();return}
      retain(slot);
      // Geometry can be prepared even without parallel shader support.
      // Poll completed rooms off the walking path while they are nearby.
      function prime(){
        slot.timer=0;
        if(closed||primary===slot||blocks.get(site)!==slot||renderer.getContext().isContextLost())return;
        if(!ready(slot,renderer,camera))slot.timer=setTimeout(prime,48);
      }
      prime();
    };
    schedule();
  }
  // A lane may be closer to one building at one end and to its
  // neighbour a few centimetres farther on. Draw both into the same
  // depth buffer in that overlap. Only the primary owns a sky and
  // full-screen effects. Keep the two-building memory limit.
  const adjacent=new T.PerspectiveCamera(),bounds=new T.Box3(),volume=new T.Box3();
  const corner=new T.Vector3();
  const sight=new T.Frustum(),clip=new T.Matrix4();
  let retry=0,adjacentSite=null;
  function visiblePortal(site){
    const door=site.door;
    if(!door)return;
    bounds.min.fromArray(door);
    bounds.max.fromArray(door,3);
    site.global(bounds.min);site.global(bounds.max);
    return sight.intersectsBox(bounds)?door:null;
  }
  // The only view of the street from underground is through the top
  // landing. Even the lowest ray to its far edge has to clear the lintel
  // below. The daylight slots in the vault have their own sky.
  function visibleShaft(site,p){
    const [x,z,X,Z]=citySites.shaft,end=site.z+site.tunnel.start;
    if(p.z<end&&p.y*(Z-end)/(Z-p.z)>site.y+site.door[4])return false;
    bounds.min.set(x,-.12,z);
    bounds.max.set(X,.12,Z);
    return sight.intersectsBox(bounds);
  }
  function secondCourt(renderer,camera,block,moving,sample){
    if(camera.position.y<0)return;
    const {site:s,distance}=nearest(camera.position,block.site);
    if(!s||distance>42)return;
    bounds.min.set(s.x+s.left,s.y+(s.low??0),s.z+s.back);
    bounds.max.set(s.x+s.right,s.y+s.height,s.z+s.front);
    if(!sight.intersectsBox(bounds))return;
    // The six frustum planes alone can accept a wide compound behind
    // the viewer at an oblique angle. Check the building's axes too
    // before asking the main thread to assemble its close geometry.
    clip.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
    volume.makeEmpty().expandByPoint(camera.position);
    for(let x=-1;x<=1;x+=2)for(let y=-1;y<=1;y+=2)
      volume.expandByPoint(corner.set(x,y,1).applyMatrix4(clip));
    if(!volume.intersectsBox(bounds))return;
    let other=blocks.get(s);
    if(distance<=25||!ahead){
      adjacentSite=s;
      if(!other)warm(s,renderer,camera);
    }
    if(distance>25)return;
    if(!other||!ready(other,renderer,camera)){
      if(!retry)retry=setTimeout(()=>{retry=0;if(!closed)request?.()},54);
      return;
    }
    adjacent.copy(camera);
    s.local(adjacent.position);
    adjacent.updateMatrixWorld();
    other.world.prepare(renderer,moving,sample===0?adjacent:null);
    return other;
  }
  const preview=new T.PerspectiveCamera();
  let previewWidth=0,previewHeight=0;
  function draw(renderer,camera,moving,level,sample,trip){
    const block=sync(camera.position,performance.now()+10,camera.quaternion);
    if(assembling)startFinish(renderer,camera,queued);
    ahead=upcoming(trip,block?.site,camera.position);
    adjacentSite=null;
    obscured=false;
    const previous=pending;
    pending=assembling??(block&&!ready(block,renderer,camera)?block.site:null);
    if(pending){
      // The street is already selected. Start the light coming through
      // the door now, alongside the interior, without rendering shadows.
      if(pending!==previous&&renderer.extensions.has('KHR_parallel_shader_compile'))town.warmLighting(renderer);
      const mesh=views.get(pending.id);
      const {width,height}=renderer.domElement;
      // A second bookmark in the same precinct may change the lens even
      // when neither the pointer nor the keyboard is in motion.
      obscured=!mesh||pending.distance(camera.position)<=3;
      if(!obscured&&(moving||pending!==previous||
        width!==previewWidth||height!==previewHeight||!preview.position.equals(camera.position)||
        !preview.quaternion.equals(camera.quaternion)||!preview.projectionMatrix.equals(camera.projectionMatrix))){
        previewWidth=width;previewHeight=height;
        preview.copy(camera);
        const visible=mesh.visible;
        mesh.visible=true;
        try{town.draw(renderer,camera,true,level,0)}
        finally{mesh.visible=visible}
      }
      return false;
    }
    previewFinish(renderer,camera,trip);
    if(!block){
      // Start a single nearby survey while the street and its measured
      // silhouette are still on screen. Do not stream the flight path.
      if(camera.position.y<45){
        const {site,distance}=nearest(camera.position);
        if(ahead)warm(ahead,renderer,camera);
        else if(site&&distance<lead(site))warm(site,renderer,camera);
      }
      return town.draw(renderer,camera,moving,level,sample);
    }
    const {site,world}=block;
    lens.copy(camera);
    site.local(lens.position);
    lens.updateMatrixWorld();
    const enclosure=site.enclosure(lens.position);
    // The exterior water can still be seen from a path on the rim of
    // an open pool. Deep inside the pavilion the parapets screen it.
    let shelter=enclosure;
    if(site.basin){
      const [x,z,X,Z]=site.basin,p=lens.position;
      const depth=Math.min(p.x-x,X-p.x,p.z-z,Z-p.z);
      if(depth<6)shelter=0;
    }
    town.prepare(renderer,camera,moving,sample,shelter);
    camera.updateMatrixWorld();
    sight.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const door=visiblePortal(site);
    const other=(enclosure<1||door)&&secondCourt(renderer,camera,block,moving,sample);
    if(!adjacentSite&&ahead)warm(ahead,renderer,camera);
    const surround=local=>{
      // Match the sub-pixel sample as well as yaw, pitch, FOV and clipping.
      lens.copy(local);
      site.global(lens.position);
      lens.updateMatrixWorld();
      const silhouette=other&&views.get(other.site.id);
      if(other){
        adjacent.projectionMatrix.copy(local.projectionMatrix);
        adjacent.projectionMatrixInverse.copy(local.projectionMatrixInverse);
        const {sky}=other.scene.userData;
        sky.visible=false;
        try{renderer.render(other.scene,adjacent)}
        finally{sky.visible=true}
        silhouette.visible=false;
      }
      // A high daylight dome belonging to an enclosed hall must not
      // change the hour on the street as the visitor approaches its door.
      town.skyOutside(1-enclosure,door,local.position);
      town.linear.value=true;
      // Only this pass follows the room's opaque depth in the same buffer.
      // In particular, never apply the mask to a mirror or shadow camera.
      const cover=block.cover;
      try{
        if(cover&&enclosure===1&&lens.position.y>site.y&&cover.refresh(lens))city.userData.cover=cover;
        town.moat.visible=views.get('gate').visible;
        if(site.tunnel&&!visibleShaft(site,lens.position))lens.layers.set(town.vaultLayer);
        renderer.render(city,lens);
      }finally{
        town.moat.visible=true;
        if(silhouette)silhouette.visible=true;
        city.userData.cover=null;town.skyOutside(1);town.linear.value=false;
      }
    };
    const spots=portraits.get(site);
    let best=Infinity;
    for(let i=0;i<spots.length;i++){
      const d=spots[i].distanceToSquared(camera.position);
      if(d<best){level=i;best=d}
    }
    return world.draw(renderer,lens,moving,level,sample,surround);
  }
  function setting(id,method,value){
    const site=byId.get(id);
    if(queued?.site===site)queued.settings.set(method,value);
    else if(preface?.site===site)preface.settings.set(method,value);
    else (blocks.get(site)??retiring.get(site))?.world[method](value);
  }
  function nearby(x,z,search,candidate){
    if(candidate(x,z))return true;
    for(let r=.32;r<search;r+=r<2?.32:.7){
      const n=Math.ceil(r*8);
      for(let i=0;i<n;i++){
        const a=i*(Math.PI*2/n);
        if(candidate(x+r*Math.sin(a),z+r*Math.cos(a)))return true;
      }
    }
    return false;
  }
  function stand(x,z,hint,search=2,maximum){
    return nearby(x,z,search,(x,z)=>{
      let y=floor.level(x,z,hint,false,null,maximum);
      if(!Number.isFinite(y))y=floor.level(x,z,hint,true,null,maximum);
      if(!Number.isFinite(y))return false;
      feet.set(x,y,z);
      return true;
    });
  }
  let standing=false,eyeHeight=1.65,restHeight=eyeHeight;
  let streets;
  const network=()=>streets??=createCityStreets(outerCity,cityPaths);
  function stance(pos){
    if(!standing||Math.abs(feet.x-pos.x)+Math.abs(feet.z-pos.z)>.01||Math.abs(feet.y+eyeHeight-pos.y)>.15)return null;
    return feet;
  }
  function land(pos,base,stepHeight=1.65,search=3,maximum){
    eye.set(pos.x,base+stepHeight,pos.z);
    sync(eye);
    if(!stand(pos.x,pos.z,base,search,maximum))return false;
    floor.clearSteps();
    standing=true;eyeHeight=restHeight=stepHeight;
    pos.set(feet.x,feet.y+eyeHeight,feet.z);
    return true;
  }
  // Take over a photographic lens in place. Its original eye may be
  // crouched or raised. Ease toward normal height only as the feet move.
  function bindView(pos,y){
    // Responsive framing can move along a clear lane. The catalogue
    // supplies a floor hint, while the current lens supplies X and Z.
    sync(pos);
    if(!stand(pos.x,pos.z,y,0)||Math.abs(feet.y-y)>.4){standing=false;return false}
    floor.clearSteps();
    standing=true;
    eyeHeight=pos.y-feet.y;
    restHeight=primary?.site.eye??1.72;
    return true;
  }
  // The last step is complete. Raise or lower just the lens, on the
  // same support, until it meets the view selected in the directory.
  function frameEye(pos,y,dt){
    if(!stance(pos))return false;
    const gap=y-pos.y;
    const moving=Math.abs(gap)>.001;
    pos.y=moving?pos.y+gap*(1-Math.exp(-dt*11)):y;
    eyeHeight=pos.y-feet.y;
    restHeight=primary?.site.eye??1.72;
    return moving;
  }
  // A catalogue landing has already been approached on foot. Use its
  // actual storey, including when an upper floor shares its X and Z.
  function atGoal(pos,goal,height=1.72){
    const [x,z,y]=goal.point,q=new T.Vector3(x,y+height,z);
    if(!land(q,y,height,0)||Math.abs(feet.y-y)>.4){
      standing=false;
      return false;
    }
    pos.copy(q);
    return true;
  }
  // Do not accept an isolated support simply because the lens is near
  // its height. Approach from the same connected floors used for walking.
  // Preset handovers already know their exact support and skip this search.
  function descend(pos){
    const {x,z,y:ceiling}=pos;
    const road=terrain(x,z)||cityWalkHeight(x,z);
    // Collect the storeys under the lens in plan first. Ranking by the
    // altitude of a flying camera would favour distant upper galleries.
    // The street covers the vault except at its stairwell. Discard
    // buried aisles before limiting the search to the nearest twenty.
    const overStreet=ceiling>=0&&!citySites.belowStreet(x,z,ceiling);
    const minimum=overStreet?-floor.step:-Infinity;
    const anchors=network().approaches({x,z},20,ceiling,42,minimum);
    let level=ceiling>=road?road:ceiling-1.72;
    // Load an elevated hall even when its nearest aisle runs around a
    // wide centrepiece. Otherwise the empty shell admits a path straight
    // through the centre that disappears on arrival.
    for(const s of sites){
      if(!s.contains(x,z,ceiling))continue;
      const base=s.base(x,z);
      if(base<=ceiling)level=Math.max(level,base);
    }
    for(const a of anchors)if(a.score<=36)level=Math.max(level,a.y);
    eye.set(x,Math.min(ceiling,level+1.72),z);
    sync(eye);
    const height=primary?.site.eye??1.72;
    const top=floor.below(x,z,ceiling,level);
    const target=new T.Vector3(x,Number.isFinite(top)?top:level,z);
    // An open street can be wider than the search radius. Check its
    // actual tread before a distant aisle across a wall or overhead
    // viaduct can pull the visitor away from this column.
    // A paving-height surface may also be the inside of a hollow post
    // or a raised plinth. Require a clear stride out at street height.
    function pavement(x,z){
      const y=floor.level(x,z,road,false,null,ceiling);
      if(!Number.isFinite(y))return null;
      // Resolve a second riser within a step of the first, as land does.
      const a=new T.Vector3(x,floor.level(x,z,y,false,null,ceiling),z);
      if(!Number.isFinite(a.y))return null;
      for(const stride of [-.8,.8]){
        if(cityFootLine(floor,a,{x:x+stride,z,y:road},null,ceiling)||
           cityFootLine(floor,a,{x,z:z+stride,y:road},null,ceiling))return a;
      }
      return null;
    }
    if(overStreet&&Math.abs(top-road)<=floor.step*2){
      const street=pavement(x,z);
      if(street&&Math.abs(top-street.y)<=floor.step&&land(pos,street.y,height,0,ceiling))return pos;
    }
    // A roof, clock hand or lantern can be higher than any connected
    // floor. Prefer the highest reachable point directly below the lens,
    // then the nearest reachable edge if the column is obstructed.
    for(const a of anchors)a.score+=.25*(target.y-a.y)**2;
    anchors.sort((a,b)=>a.score-b.score);
    let best=null,score=Infinity,direct=false;
    const end=new T.Vector3(),start=new T.Vector3();
    for(const a of anchors){
      const d=Math.hypot(a.x-x,a.z-z);
      if(direct&&a.y+d*1.25+.39<best.y||best&&d>Math.sqrt(score)+9)continue;
      const y=floor.level(a.x,a.z,a.y,false,null,ceiling);
      if(!Number.isFinite(y)||Math.abs(y-a.y)>.38)continue;
      end.set(a.x,y,a.z);
      cityFootLine(floor,start.copy(end),target,end,ceiling);
      if(end.y<minimum)continue;
      const exact=Math.hypot(end.x-x,end.z-z)<.005,gap=end.distanceToSquared(target);
      if(direct&&!exact||direct===exact&&gap>=score||!cityFootLine(floor,end,a))continue;
      best=end.clone();score=gap;direct=exact;
      if(exact&&end.y>=target.y-.38)break;
    }
    // Over a solid facade the closest through street can be an entire
    // block away. Look for the adjacent pavement before going that far.
    if(overStreet&&!direct&&(!best||Math.abs(best.y-road)<=floor.step*2)){
      const limit=best?Math.min(8,Math.hypot(x-best.x,z-best.z)):8;
      nearby(x,z,limit,(u,v)=>{
        const street=pavement(u,v);
        if(!street)return false;
        best=street;
        return true;
      });
    }
    if(best&&land(best,best.y,height,0,ceiling))return pos.copy(best);
    // Above a roof, a deep pond or an unloaded building, a surveyed
    // point is safer than a radius search onto an isolated decoration.
    for(const a of anchors){
      end.set(a.x,a.y,a.z);
      if(land(end,a.y,height,0,ceiling)&&Math.abs(feet.y-a.y)<.38)return pos.copy(end);
    }
    standing=false;
    return false;
  }
  function walk(pos,dx,dz){
    if(!stance(pos)){
      const site=nearest(pos).site;
      const height=site?.distance(pos)<2?site.eye:1.72;
      if(!land(pos,pos.y-height,height,1.7))return false;
    }
    floor.move(feet,dx,dz);
    const distance=Math.hypot(pos.x-feet.x,pos.z-feet.z);
    if(distance>0)eyeHeight+=(restHeight-eyeHeight)*(1-Math.exp(-distance*.83));
    // Smooth the eye over consecutive risers, keeping support and head
    // clearance tied to the actual floor even during a slow frame.
    const gap=feet.y+eyeHeight-pos.y;
    const k=Math.min(1,1-Math.exp(-Math.hypot(dx,dz)*6));
    pos.set(feet.x,feet.y+eyeHeight-T.MathUtils.clamp(gap*(1-k),-.14,.14),feet.z);
    return true;
  }
  return {draw,sync,land,bindView,frameEye,atGoal,descend,walk,floor,terrain,setting,stance,
    get network(){return network()},
    get pending(){return !!pending},
    get waitingForView(){return obscured},
    get assembling(){return !!assembling},
    // Finish the last fraction of a riser even if movement stops on it.
    settle(pos,seconds){
      if(!stance(pos))return false;
      const gap=feet.y+eyeHeight-pos.y;
      if(Math.abs(gap)<.001){pos.y+=gap;return false}
      pos.y+=gap*(1-Math.exp(-seconds*28));
      return true;
    },
    get warming(){return town.warming||!!retry},
    approach(id,renderer,camera){warm(byId.get(id),renderer,camera,true)},
    get site(){return primary?.site??assembling},
    reset(){standing=false;floor.clearSteps()},
    dispose(){
      closed=true;cancelBuild();preface?.steps.return();preface=null;
      if(retry)clearTimeout(retry);
      if(releaseTimer)clearTimeout(releaseTimer);
      collect();
      for(const b of blocks.values())drop(b);
      for(const {pins} of finishes.values())for(const pin of pins)pin.dispose();
      finishes.clear();
      town.dispose();
    }
  };
}
