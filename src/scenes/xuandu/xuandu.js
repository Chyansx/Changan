// Each assembly is a contact-baking unit. The small objects on the reading
// desk use their own exposure map, independent of the size of the mountain.
const xuanduModel=stagedBuilding(function* (T,scene,materials){
  let part='hall';
  // Keep the moon shadow and contact data independent of the lens.
  // A single batch of grass used to span both ponds and the whole hill.
  function sector(shape,x,z){
    if(part!=='trees'&&part!=='meadow')return part;
    return part+':'+Math.floor((x+87)/59)+':'+Math.floor((z+112)/57);
  }
  const work=createArchitectureKit(T,scene,materials,sector);
  Object.assign(work.mat,xuanduFinish);
  xuanduProfiles(work);
  xuanduHall(work);
  yield;
  part='wings';xuanduWings(work);
  yield;
  part='gate';xuanduGate(work);
  yield;
  part='west';xuanduWest(work);
  yield;
  part='home';xuanduHome(work);
  yield;
  const study=xuanduHomeKit(work,true);
  part='study';xuanduStudy(study);
  part='desk';xuanduDesk(study);
  yield;
  part='screen';xuanduScreen(study);
  yield;
  part='censer';xuanduCenser(work);
  yield;
  part='cabinets';xuanduCabinets(study);
  yield;
  const house=xuanduHomeKit(work);
  part='parlour';xuanduParlour(house);
  part='tea';xuanduTea(house);
  yield;
  const mount=xuanduHillKit(work);
  part='cliff';yield* xuanduCliff(mount);
  yield;
  part='crossing';xuanduCrossing(mount);
  yield;
  part='grove';xuanduGrove(mount);
  yield;
  // Plants, bridges and banks must read the triangulated surfaces, in
  // particular where a grid cell straddles the two edges of a stream.
  part='garden';yield* xuanduGround.stages(work,false);
  yield;
  part='mountain';yield* xuanduGround.stages(work,true);
  yield;
  part='stairs';xuanduStairs(work);
  yield;
  part='falls';xuanduFalls(work);
  yield;
  part='rocks';xuanduBoulders(work);
  yield;
  part='houses';xuanduOutbuildings(work);
  yield;
  part='walls';xuanduWalls(work);
  yield;
  part='parvis';xuanduParvis(work);
  yield;
  for(const site of ['gate','west','home']){
    part='garden'+site;
    xuanduPinery(work,site);
    yield;
  }
  part='trees';yield* xuanduTrees(work);
  yield;
  part='spur';xuanduSpur(work);
  yield;
  part='ledge';xuanduLedge(work);
  yield;
  part='pond';xuanduPond(work);
  yield;
  part='meadow';yield* xuanduMeadow(work);
  yield;
  part='verge';yield* xuanduVerge(work);
  yield;
  part='range';xuanduRange(work);
  yield;
  yield* work.finish.stages();
  for(const mesh of scene.children){
    const key=mesh.userData.section;
    if(key?.includes(':'))mesh.userData.section=key.split(':')[0];
  }
  return {upper:work.mountHeight,lower:work.courtHeight};
});

// Sort small instances once. At the distance where a blade of grass takes
// less than one sample, the patch is already represented by the ground
// material. Keep the lamp/shadow passes intact and the lens independent of
// the pixel ratio used while panning.
function xuanduDetailBands(T,scene){
  const result=[],matrix=new T.Matrix4(),scale=new T.Vector3(),extent=new T.Vector3();
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh||!mesh.boundingBox)continue;
    const {section}=mesh.userData,g=mesh.geometry,name=mesh.name;
    // The stalks and gravel in these patches are merged geometry.
    const sample=section==='verge'?.052:section==='ledge'?.091:name.startsWith('xtChuteSpray')?.041:0;
    if(sample){
      result.push({mesh,largest:sample});
      continue;
    }
    const meadow=section==='meadow';
    if(mesh.count<6&&!meadow)continue;
    const unit=name.startsWith('xtSedge')?.103:/^xt(Water|Bell|Sprout)/.test(name)?.337:.882;
    if(!g.boundingBox)g.computeBoundingBox();
    g.boundingBox.getSize(extent);
    const groups=new Map();
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      scale.setFromMatrixScale(matrix);
      let size=unit*scale.x;
      if(!meadow){
        const {x,y,z}=scale.multiply(extent);
        size=Math.sqrt(x*z+y*(x+z));
      }
      const bin=Math.ceil(4*Math.log2(size));
      if(!groups.has(bin))groups.set(bin,[]);
      groups.get(bin).push(i);
    }
    const order=[],bands=[];
    for(const [bin,ids] of [...groups].sort((a,b)=>b[0]-a[0])){
      order.push(...ids);
      bands.push({size:2**(bin/4),count:order.length});
    }
    if(bands.at(-1).size>.74)continue;
    if(!mesh.boundingSphere)mesh.computeBoundingSphere();
    // Contact offsets, colours and material IDs belong to the same instance.
    if(bands.length>1)for(const attr of [mesh.instanceMatrix,mesh.instanceColor,g.attributes.kind,g.attributes.contactStart]){
      if(!attr)continue;
      const {array,itemSize:n}=attr,copy=array.slice();
      for(let j=0;j<order.length;j++)for(let k=0;k<n;k++)array[j*n+k]=copy[order[j]*n+k];
    }
    result.push({mesh,bands,largest:bands[0].size});
  }
  return result;
}

// Interior light comes through the paper panes, but the only line of
// sight between rooms and garden passes through the front door. Test
// the enlarged opening in both directions. Keep the whole transition
// zone, all shadow cameras and the moving and stationary lenses alike.
function xuanduSightlines(T,scene){
  const h=xuanduPlan.home;
  const interior=new Set(['study','desk','screen','cabinets','parlour','tea']);
  const inside=[],outside=[],hidden=[],adjusted=[];
  const details=xuanduDetailBands(T,scene);
  for(const o of scene.children){
    if(!o.isInstancedMesh||o.userData.section==='home'||!o.boundingBox)continue;
    (interior.has(o.userData.section)?inside:outside).push(o);
  }
  const corners=[[-1,-.13],[1,-.13],[1,3.54],[-1,3.54]].map(([s,y])=>
    new T.Vector3(...xuanduHomePoint(h.entry+s*1.421,y,h.front)));
  const opening=new T.Box3().setFromPoints(corners).expandByScalar(.18);
  const centre=opening.getCenter(new T.Vector3());
  const cone=new T.Frustum(),frustum=new T.Frustum(),matrix=new T.Matrix4();
  // Only the four side planes of the cone are needed. Leave the near
  // and far cutoffs to the camera. The two unused planes admit the site.
  cone.planes[4].constant=cone.planes[5].constant=2000;
  function throughDoor(camera){
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!frustum.intersectsBox(opening))return false;
    for(let i=0;i<4;i++){
      const plane=cone.planes[i].setFromCoplanarPoints(camera.position,corners[i],corners[(i+1)%4]);
      if(plane.distanceToPoint(centre)<0)plane.negate();
    }
    return true;
  }
  const before=scene.onBeforeRender,after=scene.onAfterRender;
  scene.onBeforeRender=(renderer,room,camera)=>{
    before(renderer,room,camera);
    if(room.overrideMaterial||!camera.isPerspectiveCamera)return;
    const {x,y,z}=camera.position,[u,d]=xuanduHomeLocal(x,z);
    if(Math.abs(d-h.front)>=.48){
      const eye=y-h.y-h.deck;
      const indoors=u>h.left+.117&&u<h.right-.117&&d>h.back+.117&&d<h.front&&eye>.26&&eye<3.742;
      const open=(indoors||d>h.front)&&throughDoor(camera);
      for(const o of indoors?outside:inside)if(o.visible&&(!open||!cone.intersectsBox(o.boundingBox))){
        o.visible=false;hidden.push(o);
      }
    }
    const footprint=1/(512*camera.projectionMatrix.elements[5]);
    for(const {mesh,largest,bands}of details){
      if(!mesh.visible)continue;
      const sample=footprint*mesh.boundingBox.distanceToPoint(camera.position);
      if(largest<sample){
        mesh.visible=false;hidden.push(mesh);
      }else if(bands&&sample>bands.at(-1).size){
        for(const band of bands){
          if(band.size<sample)break;
          mesh.count=band.count;
        }
        adjusted.push(mesh);
      }
    }
  };
  scene.onAfterRender=(...args)=>{
    for(const o of hidden)o.visible=true;
    for(const o of adjusted)o.count=o.userData.surfaceInstances??o.instanceMatrix.count;
    hidden.length=adjusted.length=0;
    after(...args);
  };
}

const createXuandu=stagedBuilding(function* (T,scene){
  const books=yield* xuanduBookArt(T);
  const profile=xuanduLight(T,books);
  yield;
  const sprays=xuanduSprays(T);
  yield;
  profile.ornament=()=>sprays;
  profile.shadowDepth=xuanduDepth(T,sprays);
  profile.extraFinishes=[courtFields,xuanduFields];
  const optics=createDetailOptics(T,profile);
  const materials=watersideMaterials(T,scene,optics,null,profile);
  yield;
  // Keep the grass and exposed gravel legible at grazing angles.
  materials.solid.uniforms.buildingMaps.value.anisotropy=4;
  const survey=yield* xuanduModel.stages(T,scene,materials);
  yield;
  // The surface interpolator below already reads the exact triangles of
  // these two banks. Water and merged grasses are not solid barriers.
  for(const mesh of scene.children){
    if(['garden','mountain','verge','meadow'].includes(mesh.userData.section))mesh.userData.skipWalking=true;
  }
  profile.shadowRoots=new Set(scene.children.filter(o=>o.isInstancedMesh&&o.name!=='glow'
    &&!o.geometry.attributes.kind.array.every(k=>xuanduTranslucent.has(k)||k===xuanduFinish.range)));
  attachRoomContact(T,scene,materials,xuanduContact);
  yield;
  // Do not resample the entire 220 m site at the spacing needed to light
  // the lip of a cup. The house has its own densely sampled volume.
  const emitters=[xuanduFinish.glass,xuanduFinish.flame];
  const lamps=yield* roomLanternField.stages(T,scene,{
    emitters,cells:[240,24,232],origin:[-90,-1.5,-93],step:.75,
    range:(y,size,name)=>name.startsWith('xtIncLamp')?7.6:name==='box'?6.9:4.82
  });
  const reading=yield* roomLanternField.stages(T,scene,{
    emitters,cells:[216,36,156],origin:[-50,8.7,-100],step:.15,
    range:(y,size,name)=>name==='xtInFire'?1.73:name==='cap'?1.82:name==='xtHouseShade'?4.48:2.26
  });
  const {water,mirror,textures}=materials;
  profile.environment.vapour.value=materials.grain;
  profile.environment.lanterns.value=lamps;
  profile.environment.reading.value=reading;
  textures.push(lamps,reading);
  water.visible=false;
  water.userData.bakedReflection=true;
  xuanduSightlines(T,scene);
  const view=createWaterRenderer(T,scene,water,mirror,textures,optics);
  view.elevation=(x,z)=>xuanduFloor(survey,x,z);
  return view;
});
