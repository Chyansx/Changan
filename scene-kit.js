/* Shared build-time geometry batching and horizontal water reflection for both scales.
   The builder emits instance matrices in world space, keeping camera work independent
   of the number of trim pieces. A compact local scene needs one batch per primitive. */
function createBatches(T,scene,geo,surface,glow,local=false){
  const origin=new T.Vector3();
  const batches=new Map(), transform=new T.Object3D();
  const up=new T.Vector3(0,1,0), axis=new T.Vector3();
  function put(shape,x,y,z,w,h,d,color,mode=0,ry=0,rz=0,rx=0,align=null) {
    x+=origin.x;
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    if(align)transform.quaternion.setFromUnitVectors(up,align);
    else transform.rotation.set(rx,ry,rz,'YXZ');
    transform.updateMatrix();
    // Spatial batches keep geometry behind the viewer out of the draw list.
    const key=local?shape:shape+':'+Math.floor((z+45)/140)+':'+Math.floor((x+72)/144);
    if(!batches.has(key))batches.set(key,{shape,matrices:[],colors:[],modes:[]});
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
  function finish(){
    for(const {shape,matrices,colors,modes} of batches.values()){
      const g=local?geo[shape]:geo[shape].clone();
      g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(modes),1));
      const mesh=new T.InstancedMesh(g,shape==='glow'?glow:surface,modes.length);
      mesh.instanceMatrix.array.set(matrices);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3);
      scene.add(mesh);
    }
    batches.clear();
    if(!local)Object.values(geo).forEach(g=>g.dispose());
  }

  return {put,box,beam,halo,finish,origin};
}

function createGlowMaterial(T){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st; varying vec3 tint;
      void main(){
        vec4 mv=viewMatrix*instanceMatrix*vec4(0,0,0,1);
        mv.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        mv.z+=.09; st=uv*2.-1.;
        tint=instanceColor*exp(-length(mv.xyz)*.0019);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec2 st; varying vec3 tint;
      void main(){
        float r=length(st);
        gl_FragColor=vec4(tint,(exp(-r*r*6.)*.53+exp(-r*10.))*(1.-smoothstep(.78,1.,r)));
      }`
  });
}

function createWaterRenderer(T,scene,ground,mirror,textures=[]){
  const reflected=new T.PerspectiveCamera();
  ground.rotation.x=-Math.PI/2;scene.add(ground);
  return {
    draw(renderer,camera){
      renderer.getDrawingBufferSize(ground.material.uniforms.size.value);
      reflected.copy(camera);
      reflected.position.y*=-1;
      reflected.rotation.x*=-1;
      ground.visible=false;
      renderer.setRenderTarget(mirror);
      renderer.render(scene,reflected);
      renderer.setRenderTarget(null);
      ground.visible=true;
      renderer.render(scene,camera);
    },
    dispose(){
      mirror.dispose();textures.forEach(texture=>texture.dispose());
      const resources=new Set();
      scene.traverse(o=>{
        if(o.isInstancedMesh)o.dispose();
        if(o.isMesh){resources.add(o.geometry);resources.add(o.material);}
      });
      for(const r of resources)r.dispose();
    }
  };
}
