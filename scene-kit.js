// Scene pigments belong to the material. A change of menu theme must
// never let a canvas reuse its last lettering colour as the next ground.
const signPigment={
  indigo:'#16273b',lacquer:'#8f2418',leaf:'#efac52',gold:'#ffd98b',ivory:'#ffe0a1'
};

// Centre the painted strokes within a sign's cell. The em box includes
// font-dependent leading, especially noticeable on a one-character lamp.
function signCharacter(pen,char,x,y,maxWidth){
  const ink=pen.measureText(char);
  const fit=maxWidth&&ink.width>maxWidth?maxWidth/ink.width:1;
  x+=(ink.actualBoundingBoxLeft-ink.actualBoundingBoxRight)*.5*fit;
  y+=(ink.actualBoundingBoxAscent-ink.actualBoundingBoxDescent)*.5;
  pen.fillText(char,x,y,maxWidth);
}

// A survey has one assembly order. Baking, collision queries and direct
// landings drain it synchronously. A renderer approaching on foot can
// pause between the same operations without mounting a partial building.
function advanceBuilding(steps,until){
  do{
    const step=steps.next();
    if(step.done)return step.value;
  }while(until===undefined||performance.now()<until);
  return null;
}
function stagedBuilding(stages){
  const build=(...args)=>advanceBuilding(stages(...args));
  build.stages=stages;
  return build;
}

/* Shared build-time geometry batching and horizontal water reflection for both scales.
   The builder emits instance matrices in world space, keeping camera work independent
   of the number of trim pieces. A compact local scene needs one batch per primitive. */
function createBatches(T,scene,geo,surface,glow,local=false,sector,finishGroup){
  const origin=new T.Vector3();
  const batches=new Map(), transform=new T.Object3D();
  const materialFor=typeof surface==='function'?surface:()=>surface;
  const up=new T.Vector3(0,1,0), axis=new T.Vector3();
  function put(shape,x,y,z,w,h,d,color,mode=0,ry=0,rz=0,rx=0,align=null) {
    x+=origin.x;z+=origin.z;
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    if(align)transform.quaternion.setFromUnitVectors(up,align);
    else transform.rotation.set(rx,ry,rz,'YXZ');
    transform.updateMatrix();
    // Spatial batches keep geometry behind the viewer out of the draw list.
    const section=sector?.(shape,x,z,ry);
    const spatial=sector?shape+':'+section:
      local?shape:shape+':'+Math.floor((z+45)/140)+':'+Math.floor((x+72)/144);
    // Only a building with several surface programs splits mixed batches.
    // Use this same order for visibility baking, contact and collision.
    const group=finishGroup?.(mode);
    const key=group?spatial+':'+group:spatial;
    if(!batches.has(key))batches.set(key,{shape,section,group,matrices:[],colors:[],modes:[]});
    const b=batches.get(key);
    b.matrices.push(...transform.matrix.elements);
    b.colors.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255);
    b.modes.push(mode);
  }
  const box=(...args)=>put('box',...args);
  const halo=(x,y,z,r,c=0xff6b1b)=>put('glow',x,y,z,r,r,1,c);
  function beam(x,y,z,X,Y,Z,r,c,mode=0){
    axis.set(X-x,Y-y,Z-z);const len=axis.length();
    put('box',(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,c,mode,0,0,0,axis.normalize());
  }
  function* assemble(){
    const solidBatches=[];
    let count=0;
    for(const {shape,section,group,matrices,colors,modes} of batches.values()){
      // The kind attribute is instanced. Sectors can share topology but
      // must never overwrite another sector's material IDs.
      const source=geo[shape];
      const g=local&&!source.attributes.kind?source:source.clone();
      g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(modes),1));
      const mesh=new T.InstancedMesh(g,shape==='glow'?glow:materialFor(shape,group),modes.length);
      mesh.name=shape;
      if(section!==undefined)mesh.userData.section=section;
      mesh.instanceMatrix.array.set(matrices);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3);
      scene.add(mesh);
      // The matrices are static, even for the season-dependent subsets.
      // Bound the whole group once, before any instances are hidden.
      if(shape!=='glow'){
        mesh.computeBoundingBox();
        solidBatches.push(mesh);
      }
      count+=modes.length+44;
      if(count>=2800){count=0;yield}
    }
    // A roof can be very wide but only a metre deep. The default bounding
    // sphere still intersects the camera when the entire eave is behind it.
    // Cull by the world-space box for each lens, including shadow cameras.
    function clipBatches(planes,cover,hidden,omit){
      for(const mesh of solidBatches){
        if(mesh.visible&&(!planes.intersectsBox(mesh.boundingBox)||cover?.hidden(mesh.boundingBox)||omit?.(mesh))){
          mesh.visible=false;
          hidden.push(mesh);
        }
      }
    }
    // Three calls the scene hooks only on the root Scene. Street cells
    // and landmarks are Groups with their instances already in city space.
    // Use the root's frustum and restore visibility after each pass.
    if(scene.isGroup)scene.userData.clipBatches=clipBatches;
    else{
      const planes=new T.Frustum(),matrix=new T.Matrix4(),hidden=[];
      scene.onBeforeRender=(renderer,room,camera)=>{
        planes.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        const cover=room.userData.cover;
        const omit=room.userData.prepareDetail?.(renderer,camera);
        clipBatches(planes,cover,hidden,omit);
        if(!local)for(const child of scene.children){
          if(child.isGroup&&child.visible)child.userData.clipBatches?.(planes,cover,hidden,omit);
        }
      };
      scene.onAfterRender=()=>{
        for(const mesh of hidden)mesh.visible=true;
        hidden.length=0;
      };
    }
    batches.clear();
    if(!local)Object.values(geo).forEach(g=>g.dispose());
  }

  return {put,box,beam,halo,finish:stagedBuilding(assemble),origin};
}

// A repeatable one-channel field for plaster, lamps, water and sky.
// Sampling four neighbours in hardware keeps the distant city inexpensive.
function createSurfaceGrain(T){
  const field = new Uint8Array(256 * 256);
  let state = 771;
  for (let i = 0; i < field.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    field[i] = state >>> 24;
  }
  const grain = new T.DataTexture(field, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.needsUpdate = true;
  return grain;
}

function createGlowMaterial(T,intensity=1){
  return new T.ShaderMaterial({
    uniforms:{intensity:{value:intensity}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st; varying vec3 tint;
      void main(){
        vec4 mv=viewMatrix*instanceMatrix*vec4(0,0,0,1);
        mv.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        mv.z+=.09; st=uv*2.-1.;
        tint=instanceColor*exp(-length(mv.xyz)*.0019);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec2 st; varying vec3 tint;uniform float intensity;
      void main(){
        float r=length(st);
        gl_FragColor=vec4(tint,intensity*(exp(-r*r*6.)*.53+exp(-r*10.))*(1.-smoothstep(.78,1.,r)));
      }`
  });
}

// Intersect a rectangular surface with the camera frustum in its own
// plane. U follows world X. The second axis runs along Z for water or
// along Y for a standing mirror. The vertices remain in world metres.
function visibleRectangle(frustum,box,plane,vertical=false){
  if(!frustum.intersectsBox(box))return null;
  const {min,max}=box,lo=vertical?min.y:min.z,hi=vertical?max.y:max.z;
  let poly=[[min.x,lo],[max.x,lo],[max.x,hi],[min.x,hi]];
  for(const {normal:n,constant} of frustum.planes){
    const bias=(vertical?n.z:n.y)*plane+constant;
    const v=vertical?n.y:n.z;
    const next=[];
    let [ax,ay]=poly[poly.length-1],a=ax*n.x+ay*v+bias;
    for(const p of poly){
      const [x,y]=p,d=x*n.x+y*v+bias;
      if((a<0)!==(d<0)){
        const t=a/(a-d);
        next.push([ax+(x-ax)*t,ay+(y-ay)*t]);
      }
      if(d>=0)next.push(p);
      ax=x;ay=y;a=d;
    }
    if(!next.length)return null;
    poly=next;
  }
  return poly;
}

function createWaterRenderer(T,scene,ground,mirror,textures=[],optics,upper){
  const reflected=new T.PerspectiveCamera();
  const survey=scene.userData.survey;
  if(survey?.basin){
    const [x,z,X,Z]=survey.basin,{width,height}=ground.geometry.parameters;
    ground.scale.set((X-x)/width,(Z-z)/height,1);
    ground.position.x=(X+x)*.5;ground.position.z=(Z+z)*.5;
  }
  ground.rotation.x=-Math.PI/2;scene.add(ground);
  const bounds=ground.userData.bounds??new T.Box3().setFromObject(ground);
  const basins=[{water:ground,mirror,bounds}];
  const outlines=scene.children.map(o=>o.geometry).filter(g=>g?.userData.reflectionStart);
  const frustum=new T.Frustum(),viewProjection=new T.Matrix4();
  // The reflection is sampled in screen space with Y reversed. Clip the
  // water polygon against the main frustum, then map just that part of the
  // reflected frustum into the same pixels. Leave room for ripples and blur.
  const point=new T.Vector3(),screen=new T.Box2(),uv=new T.Vector2();
  function projectWater(b,y){
    const poly=visibleRectangle(frustum,b,y);
    if(!poly)return;
    for(const [x,z] of poly){
      point.set(x,y,z).applyMatrix4(viewProjection);
      screen.expandByPoint(uv.set(.5+.5*point.x,.5-.5*point.y));
    }
  }
  function cropReflection({bounds,water,mirror:target},y){
    screen.makeEmpty();
    // Wet street sections and the moat occupy a smaller area than the
    // geometry. Other basins use their full extent.
    const areas=water.userData.reflectors;
    if(areas)for(const box of areas)projectWater(box,y);
    else projectWater(bounds,y);
    if(screen.isEmpty())return false;
    const {min:{x:left,y:bottom},max:{x:right,y:top}}=screen;
    const {width:w,height:h}=target;
    const x0=Math.max(0,Math.floor((left-.041)*w)),x1=Math.min(w,Math.ceil((right+.041)*w));
    const y0=Math.max(0,Math.floor((bottom-.082)*h)),y1=Math.min(h,Math.ceil((top+.082)*h));
    const dx=x1-x0,dy=y1-y0;
    target.viewport.set(x0,y0,dx,dy);
    const m=reflected.projectionMatrix.elements;
    m[0]*=w/dx;m[8]=(m[8]*w+x0+x1-w)/dx;
    // Water is sampled at 1 - screen.y. Mirror the lens shift too.
    m[5]*=h/dy;m[9]=(-m[9]*h+y0+y1-h)/dy;
    reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert();
    return true;
  }
  if(upper){
    basins.push(upper);
    scene.add(upper.water);
  }
  if(survey)fitCityBuilding(T,scene,survey,ground);
  // A basin can be drawn by its own room, a neighbouring room or the
  // street. Its screen UVs must match the current pass, even when the
  // lighting buffer is smaller than the displayed image.
  for(const {water} of basins){
    const size=water.material.uniforms.size.value;
    water.onBeforeRender=renderer=>{
      const target=renderer.getRenderTarget();
      if(target)size.set(target.width,target.height);
      else renderer.getDrawingBufferSize(size);
    };
  }
  function reflect(renderer,camera){
    if(ground.userData.bakedReflection)return;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(upper)upper.mirror.texture.type=mirror.texture.type;
    for(const basin of basins)basin.water.visible=false;
    for(const g of outlines)g.setDrawRange(g.userData.reflectionStart,Infinity);
    try{
      for(const basin of basins){
        const y=basin.water.position.y;
        // A basin entirely outside the lens (or above the viewer) has no
        // visible reflection. Never sample a texture while writing to it.
        reflected.copy(camera);
        basin.inView=camera.position.y>y&&(!basin.range||basin.range.distanceToPoint(camera.position)<34)&&cropReflection(basin,y);
        if(!basin.inView)continue;
        if(upper?.clip)upper.clip.value=y;
        reflected.position.y=2*y-camera.position.y;
        reflected.rotation.x*=-1;
        renderer.setRenderTarget(basin.mirror);
        renderer.render(scene,reflected);
      }
    }finally{
      for(const g of outlines)g.setDrawRange(0,g.userData.reflectionStart);
      if(upper?.clip)upper.clip.value=-1000;
      for(const basin of basins)basin.water.visible=basin.inView||!!basin.water.userData.reflectors;
    }
  }
  return {
    compile(renderer,camera){
      // Submit the long surface programs before the first shadow draw or
      // uniform lookup can force the driver to wait for their compilation.
      const materials=compileCityLayer(T,renderer,scene,camera);
      for(const m of optics?.compile?.(renderer)??[])materials.add(m);
      return materials;
    },
    prepare(renderer,moving,camera){
      optics?.prepareShadows?.(renderer,scene,mirror);
      if(optics?.lighting)optics.lighting.moving.value=moving;
      if(camera)reflect(renderer,camera);
    },
    draw(renderer,camera,moving=false,level=0,sample=0,surroundings){
      const output=optics?.begin(renderer,scene,camera,moving,level,mirror,sample);
      // Subpixel refinements share the unjittered reflection of this pose.
      if(sample===0)reflect(renderer,camera);
      renderer.setRenderTarget(output?.target??null);
      const lens=output?.lens??camera;
      renderer.render(scene,lens);
      if(surroundings){
        const previous=renderer.autoClear;
        renderer.autoClear=false;
        try{surroundings(lens)}finally{renderer.autoClear=previous}
      }
      return optics?.finish(renderer,sample);
    },
    dispose(){
      optics?.dispose();basins.forEach(b=>b.mirror.dispose());textures.forEach(texture=>texture.dispose());
      const resources=new Set();
      scene.traverse(o=>{
        if(o.isInstancedMesh)o.dispose();
        if(o.isMesh){resources.add(o.geometry);resources.add(o.material);}
      });
      for(const r of resources)r.dispose();
    }
  };
}

function createFishLantern({put,beam,halo},sphere='ball'){
  const {sin}=Math,ink=0x13162a,light=0xffce73;
  // Goldfish festival lanterns over the roofs, built from ellipsoids and trailing silk.
  return function fish(x,y,z,size,dir){
    function piece(a,b,d,w,h,l,color,tilt){
      put(sphere,x+dir*a*size,y+b*size,z+d*size,w*size,h*size,l*size,color,4,0,dir*tilt);
    }
    piece(0,0,0,2.15,1.23,.85,0xffac30,.12);
    piece(.52,.066,0,1.18,1.18,.91,0xff7330,.12);
    for(const side of [-1,1]){
      piece(.75,.17,.36*side,.21,.21,.079,0xffe891,0);
      put(sphere,x+dir*.78*size,y+.18*size,z+.402*side*size,.113*size,.113*size,.069*size,ink);
      piece(-.27,-.16,.4*side,.89,.33,.13,0xff6129,.53);
      piece(-1.32,.41*side,0,1.4,.4,.16,0xff7b28,-side*.65);
      for(let i=0;i<16;i++){
        const t=i/16,u=t+1/16;
        const pt=f=>[x-dir*(1.47+2.2*f)*size,y+(.46*side+.36*sin(5*f)*side-.46*f)*size,z+size*.48*f];
        beam(...pt(t),...pt(u),size*.039,light,1);
      }
    }
    piece(-.14,.55,0,1.04,.3,.15,0xff5c16,.29);
    halo(x,y,z,size*5.6,0xff951e);
  };
}
