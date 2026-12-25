// Only complete cells inside solid timber and masonry can hide details.
// Both the nearest possible depth and the occupied rectangle of a candidate
// are rounded in its favour. This calculation never samples the last frame.
function roomOccupancy(T,scene,skipSection,reach=38,street){
  const walls=[];
  const m=new T.Matrix4(),v=new T.Vector3();
  // Only solid rectangular sections. Measure the inset from the bevel
  // vertices, so an opening or a curved profile cannot become a wall.
  const shapes=new Set(street?['box']:['box','stile','plate','rail']);
  const cuts=(scene.userData.survey?.cuts??[]).map(([x,y,z,X,Y,Z,slope=0])=>{
    const rise=slope*(Z-z);
    return new T.Box3(new T.Vector3(x,y+Math.min(0,rise),z),new T.Vector3(X,Y+Math.max(0,rise),Z));
  });
  const bounds=new T.Box3();
  for(const mesh of scene.children){
    if(!mesh.visible||!mesh.isInstancedMesh||!shapes.has(mesh.name)||mesh.userData.section===skipSection)continue;
    const inset=new T.Vector3(.5,.5,.5),pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);
      inset.min(v.set(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)));
    }
    inset.multiplyScalar(.996);
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);
      const sizes=v.setFromMatrixScale(m).multiply(inset).multiplyScalar(2).toArray();
      if(street){
        if(Math.max(sizes[0]*sizes[1],sizes[1]*sizes[2],sizes[0]*sizes[2])<4)continue;
        // Test the entire block before moving it into the city's frame.
        // Reject even a partial intersection with a clipped wall or door.
        bounds.copy(mesh.geometry.boundingBox).applyMatrix4(m).expandByScalar(.01);
        if(cuts.some(c=>c.intersectsBox(bounds))||!street(mesh,i,bounds)||m.determinant()<=0)continue;
        m.setPosition(scene.userData.survey.global(v.setFromMatrixPosition(m)));
      }
      for(let a=0;a<3;a++){
        const b=(a+1)%3,c=(a+2)%3;
        if(sizes[b]*sizes[c]<(street?4:1.96))continue;
        // Front-facing displacement is a little inside the solid, even
        // for the bevels, so this face can never occlude its own surface.
        for(const s of [-1,1]){
          const corners=[];
          for(const [j,k]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
            const q=[];
            q[a]=s;q[b]=j;q[c]=s*k;
            corners.push(new T.Vector3(...q).multiply(inset).applyMatrix4(m));
          }
          if(!street&&cuts.length){
            bounds.setFromPoints(corners);
            if(cuts.some(c=>c.intersectsBox(bounds)))continue;
          }
          walls.push({corners,plane:new T.Plane().setFromCoplanarPoints(...corners),
            // A street blocker must also clear the near plane at its outer surface.
            near:street ? .003+.0021*sizes[a] : .003,
            bottom:Math.min(...corners.map(p=>p.y)),
            range:Math.min(reach,Math.max(38,10*Math.sqrt(sizes[b]*sizes[c])))});
        }
      }
    }
  }
  return wallMask(T,walls,72,48);
}

function wallMask(T,walls,W,H){
  const cells=new Float32Array(W*H);
  const project=Array.from({length:4},()=>new T.Vector3());
  const lines=Array.from({length:4},()=>new T.Vector3());
  const screen=projectedBoxes(cells);
  // Project each face of a large occluder. A cell must clear all four
  // edges, even at the corner nearest an edge. Store the farthest depth
  // of the entire face so sloping timbers never cover their neighbours.
  function refresh(camera,waterline=-Infinity,minSize=0){
    cells.fill(1e8);
    let active=false;
    const {x0,y0,tx,ty}=screen.refresh(camera,W,H);
    for(const {corners,plane,bottom,range,near,scale} of walls){
      if(bottom<waterline)continue;
      const distance=plane.distanceToPoint(camera.position);
      if(distance<.28||distance>range)continue;
      // A plank too small for this reflection must not hide anything.
      if(scale&&scale.span<minSize*scale.bounds.distanceToPoint(camera.position))continue;
      let l=W,r=0,b=H,t=0,z=-1e10;
      let i=0;
      for(;i<4;i++){
        const a=project[i].copy(corners[i]).applyMatrix4(camera.matrixWorldInverse);
        if(-a.z<camera.near+near)break;
        a.x=x0-tx*a.x/a.z;a.y=y0-ty*a.y/a.z;
        z=Math.max(-a.z,z);
        l=Math.min(l,a.x);b=Math.min(b,a.y);r=Math.max(r,a.x);t=Math.max(t,a.y);
      }
      if(i<4)continue;
      l=Math.max(0,Math.ceil(l));r=Math.min(W,Math.floor(r));
      b=Math.max(0,Math.ceil(b));t=Math.min(H,Math.floor(t));
      if(r<=l||t<=b)continue;
      for(let k=0;k<4;k++){
        const a=project[k],d=project[(k+1)%4],x=a.y-d.y,y=d.x-a.x;
        lines[k].set(x,y,-x*a.x-y*a.y+Math.min(0,x)+Math.min(0,y));
      }
      for(let y=b;y<t;y++)for(let x=l;x<r;x++){
        const j=y*W+x;
        if(cells[j]<z)continue;
        let k=0;
        for(;k<4;k++){
          const q=lines[k];
          if(x*q.x+y*q.y+q.z<.0001)break;
        }
        if(k===4){cells[j]=z+.013;active=true}
      }
    }
    return active;
  }
  return {refresh,hidden:screen.hidden};
}

// Project a world-space box conservatively. With an occupancy grid every
// touched cell must be solid. A single-sampled mirror needs only the cells
// whose pixel centres can be covered. Allow 0.07 px for subpixel rounding
// and a further 6 mm per eye-space axis for matrix arithmetic.
function projectedBoxes(cells){
  const inset=cells?0:.43,slack=cells?0:.006;
  let W,H,e,x0,y0,tx,ty;
  const lens={refresh,hidden};
  function refresh(camera,width,height){
    W=width;H=height;e=camera.matrixWorldInverse.elements;
    const p=camera.projectionMatrix.elements;
    lens.x0=x0=(1.-p[8])*.5*W;lens.y0=y0=(1.-p[9])*.5*H;
    lens.tx=tx=p[0]*W*.5;lens.ty=ty=p[5]*H*.5;
    return lens;
  }
  // Project an enclosing eye-space box. The most distant vertex is
  // needed for edges lying wholly to the right of, or above, the eye.
  function hidden({min,max}){
    const a=(max.x-min.x)*.5,b=(max.y-min.y)*.5,c=(max.z-min.z)*.5;
    const u=min.x+a,v=min.y+b,w=min.z+c;
    const d=-(u*e[2]+v*e[6]+w*e[10]+e[14]);
    const dz=Math.abs(e[2])*a+Math.abs(e[6])*b+Math.abs(e[10])*c+slack;
    if(d-dz<.21)return false;
    const x=u*e[0]+v*e[4]+w*e[8]+e[12],y=u*e[1]+v*e[5]+w*e[9]+e[13];
    const dx=Math.abs(e[0])*a+Math.abs(e[4])*b+Math.abs(e[8])*c+slack;
    const dy=Math.abs(e[1])*a+Math.abs(e[5])*b+Math.abs(e[9])*c+slack;
    const l=Math.max(0,Math.floor(x0+tx*(x-dx)/(x>dx?d+dz:d-dz)+inset));
    const r=Math.min(W-1,Math.floor(x0+tx*(x+dx)/(x<-dx?d+dz:d-dz)-inset));
    const n=Math.max(0,Math.floor(y0+ty*(y-dy)/(y>dy?d+dz:d-dz)+inset));
    const h=Math.min(H-1,Math.floor(y0+ty*(y+dy)/(y<-dy?d+dz:d-dz)-inset));
    if(!cells)return l>r||n>h;
    for(let j=n;j<=h;j++)for(let i=l;i<=r;i++)if(cells[W*j+i]>d-dz)return false;
    return true;
  }
  return lens;
}

function guishiSightlines(T,scene){
  const mask=roomOccupancy(T,scene,'vault');
  const site=scene.userData.survey;
  if(!site?.tunnel)return roomSightlines(T,scene,mask);
  // A view down the stairs has to pass *both* ends of the level
  // landing. The corridor is built into the street, so the market's
  // own wall mask cannot see those jambs. Bound the possible rays in
  // local X and Y per metre towards -Z. Preserve every box which
  // straddles the nearer side of the doorway, and leave flight outside
  // the stair, reflection and shadow cameras unrestricted.
  const {door,tunnel}=site;
  let x,y,z,left,right,bottom,top,active;
  function refresh(camera){
    mask.refresh(camera);
    ({x,y,z}=camera.position);
    const h=y-Math.max(0,z-tunnel.start)*tunnel.slope;
    active=z>door[2]+.35&&Math.abs(x)<door[3]-.16&&h>.47&&h<3.09;
    if(!active)return;
    const far=z-door[2],near=Math.max(.01,z-tunnel.start);
    left=(door[0]-.05-x)/far;
    right=(door[3]+.05-x)/far;
    bottom=(door[1]-.05-y)/far;
    top=(door[4]+.05-y)/(y>door[4]+.05?near:far);
  }
  function hidden(box){
    const {min,max}=box;
    if(active&&max.z<door[2]){
      const far=z-min.z;
      if(max.x<x+left*far||min.x>x+right*far||
         max.y<y+bottom*far||min.y>y+top*(top>0?far:z-max.z))return true;
    }
    return mask.hidden(box);
  }
  roomSightlines(T,scene,{refresh,hidden});
}

// The same instance packer serves the palace. Reflections clip the scene
// at the water plane, so their culler must ignore submerged occluders.
function roomSightlines(T,scene,mask){
  const before=scene.onBeforeRender,after=scene.onAfterRender;
  const solid=scene.children.filter(m=>m.isInstancedMesh&&m.boundingBox);
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),batches=[],hidden=[];
  for(const mesh of solid){
    const g=mesh.geometry;
    // A very small batch costs less to draw than to repack.
    if(mesh.count<3||mesh.count*(g.index?.count??g.attributes.position.count)<2400)continue;
    if(!mesh.boundingSphere)mesh.computeBoundingSphere();
    const bounds=[];
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      bounds.push(g.boundingBox.clone().applyMatrix4(matrix).expandByScalar(.003));
    }
    const data=[mesh.instanceMatrix,mesh.instanceColor,g.attributes.kind,g.attributes.contactStart].map(attr=>{
      attr.setUsage(T.DynamicDrawUsage);
      return {attr,source:attr.array,packed:new Float32Array(attr.array.length)};
    });
    batches.push({mesh,bounds,data,ids:new Uint32Array(mesh.count),packedCount:0});
  }
  // The CPU must always get the full survey back after a draw. The GPU
  // can keep the last visible prefix until a lens actually needs a change.
  function restore(batch){
    if(!batch.packedCount)return;
    for(const {attr} of batch.data){
      attr.clearUpdateRanges();
      attr.needsUpdate=true;
    }
    batch.packedCount=0;
  }
  // Light and contact were computed with the full set. Repack the four
  // attributes in lockstep for the visible prefix, keeping instance order.
  scene.onBeforeRender=(renderer,room,camera)=>{
    before(renderer,room,camera);
    if(room.overrideMaterial||!camera.isPerspectiveCamera){
      for(const batch of batches)restore(batch);
      return;
    }
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    mask.refresh(camera);
    for(const m of solid)if(m.visible&&mask.hidden(m.boundingBox)){m.visible=false;hidden.push(m)}
    for(const batch of batches){
      const {mesh,bounds,ids,data}=batch;
      if(!mesh.visible)continue;
      let n=0,changed=false;
      for(let j=0;j<bounds.length;j++){
        if(!frustum.intersectsBox(bounds[j])||mask.hidden(bounds[j]))continue;
        if(ids[n]!==j)changed=true;
        ids[n++]=j;
      }
      if(!n){mesh.visible=false;hidden.push(mesh);continue}
      mesh.count=n;
      if(ids[n-1]===n-1){restore(batch);continue}
      const upload=changed||n>batch.packedCount;
      for(const {attr,source,packed}of data){
        if(upload){
          const size=attr.itemSize;
          for(let j=0,k=0;j<n;j++){
            const start=ids[j]*size;
            for(let u=0;u<size;u++)packed[k++]=source[start+u];
          }
          attr.clearUpdateRanges();
          attr.addUpdateRange(0,n*size);
          attr.needsUpdate=true;
        }
        attr.array=packed;
      }
      if(upload)batch.packedCount=n;
    }
  };
  scene.onAfterRender=(...args)=>{
    for(const batch of batches){
      batch.mesh.count=batch.bounds.length;
      if(batch.packedCount)for(const {attr,source}of batch.data)attr.array=source;
    }
    for(const m of hidden)m.visible=true;
    hidden.length=0;
    after(...args);
  };
}
