/* Record one repeating bay as the joinery is assembled. Both the wood and
   the suspended particles use the same oblique projection of its openings. */
function pavilionWindowLight(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  const map=new T.CanvasTexture(canvas);
  map.wrapS=T.RepeatWrapping;
  const plane=new T.Vector4(),posts=new T.Vector2();
  function beginBay(z,y,w,h,row,radius){
    plane.set(z,y,1/w,1/h);
    posts.set(row,radius);
    ctx.setTransform(512/w,0,0,-512/h,256,512);
    return (x,y,w,h,angle,paper)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.fillStyle=paper?'#fff':'#000';
      ctx.fillRect(-w/2,-h/2,w,h);
      ctx.restore();
    };
  }
  const shader=`
    uniform sampler2D windowMap;
    uniform vec4 windowPlane;
    uniform vec2 windowPosts;
    const vec3 beamAxis=vec3(.716,-1.447,1.);
    float transmitted(vec3 p,float softness){
      float travel=p.z-windowPlane.x;
      vec2 uv=(p.xy-beamAxis.xy*travel-vec2(0.,windowPlane.y))*windowPlane.zw;
      if(travel<=0.||travel>2.92||abs(uv.x)>3.||uv.y<=0.||uv.y>=1.)return 0.;
      float open=textureLod(windowMap,uv,softness+log2(1.+travel)).r;
      float pool=.587+.237*cos(6.2832*(uv.x-.5))+.176*sin(uv.x*8.371+1.);
      float penumbra=smoothstep(.064,.381,travel)*(1.-smoothstep(1.764,2.734,travel));
      // Intersect the light ray with the nearest round post. The centre
      // bay opens into the portico, so no column occludes that opening.
      float crossing=p.x-(p.z-windowPosts.x)*beamAxis.x;
      float post=floor(crossing*windowPlane.z+.5)/windowPlane.z;
      vec2 v=p.xz-vec2(post,windowPosts.x);
      float t=dot(v,beamAxis.xz)/dot(beamAxis.xz,beamAxis.xz);
      float r=windowPosts.y;
      float gap=length(v-t*beamAxis.xz)-r;
      float blur=.028+.102*max(t,0.);
      if(abs(post)>.01)penumbra*=1.-smoothstep(.03,.221,t)*(1.-smoothstep(-blur,blur,gap));
      return open*pool*penumbra*(1.-smoothstep(2.64,3.,abs(uv.x)));
    }
  `;
  return {map,plane,posts,beginBay,shader};
}

const interiorMist=`    // Integrate a thin, sloping bank around the nearest point on the
    // visible part of the ray. These are in room space, so the trailing
    // ends move behind the pedestals as one walks through the aisle.
    float wisp(vec3 eye,vec3 dir,float farT,vec3 center,vec3 width,vec2 drift){
      vec3 q=eye-center;
      q.yz+=q.x*drift;
      vec3 d=vec3(dir.x,dir.yz+dir.x*drift)/width;
      q/=width;
      float k=1./max(.0001,dot(d,d));
      float t=clamp(-dot(q,d)*k,0.,farT);
      vec3 a=q+d*t;
      float r=dot(a.xz,a.xz);
      if(r>5.4||abs(a.y)>3.1)return 0.;
      vec2 p=eye.xz+dir.xz*t;
      float swirl=textureLod(vapour,(p*vec2(.827,1.229)+26.5)/256.,0.).r-.5;
      float air=textureLod(vapour,(p*vec2(1.32,3.724)+swirl)/256.,0.).r;
      float h=a.y+1.038*swirl+.416*air;
      float trace=.64*exp(-2.171*h*h)+.29*exp(-.765*a.y*a.y);
      float lengthScale=sqrt(k);
      float segment=smoothstep(-.744,.95,min(t,farT-t)/lengthScale);
      return trace*exp(-.941*r)*(.371+air)*min(1.47,lengthScale*1.46)*segment;
    }`;

// Prime only opaque batches Three already chose for this pass. Use
// identical positions, sidedness and openings, with one depth unit of
// room for the colour draw. Dense carvings can cost more to submit
// twice than they save in shading, so each survey sets a vertex limit.
function primeCityDepth(surface,depth,limit=Infinity,active){
  let frame=-1;
  surface.userData.depthPass=depth;
  surface.addEventListener('dispose',()=>depth.dispose());
  surface.onBeforeRender=(renderer,room,camera)=>{
    if(frame===renderer.info.render.frame||room.overrideMaterial||
      !renderer.getRenderTarget()?.depthTexture||active&&!active(camera))return;
    frame=renderer.info.render.frame;
    for(const {material,object,geometry,group} of renderer.renderLists.get(room,0).opaque){
      if(material!==surface||!object.isInstancedMesh||!camera.layers.test(object.layers)||
        geometry.attributes.position.count>limit)continue;
      renderer.renderBufferDirect(camera,room,geometry,depth,object,group);
    }
  };
}

// Three keys a program by output colour space as well as shader source.
// Queue the linear variants without allocating the room's full buffers.
function compileCityLayer(T,renderer,subject,camera){
  const saved=renderer.getRenderTarget();
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  try{
    renderer.setRenderTarget(target);
    if(subject.isScene){
      // The city repeats the same material across thousands of sectors.
      // Compile it once per vertex layout, borrowing meshes for traversal
      // only. Their parents and the live scene never change.
      const samples=new T.Group(),plain=new Set(),instanced=new Set();
      subject.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const seen=mesh.isInstancedMesh?instanced:plain;
        if(seen.has(mesh.material))return;
        seen.add(mesh.material);
        samples.children.push(mesh);
        const depth=mesh.material.userData?.depthPass;
        if(depth){
          const probe=new T.InstancedMesh(mesh.geometry,depth,1);
          probe.instanceColor=mesh.instanceColor;
          samples.children.push(probe);
        }
      });
      return renderer.compile(samples,camera,subject);
    }
    return renderer.compile(subject,camera);
  }finally{
    renderer.setRenderTarget(saved);
    target.dispose();
  }
}

// Programs can have distinct linear and display variants. Keep both alive
// until the driver has finished linking, even if a second visit interrupts
// the first. Disposing in-flight programs can leave ANGLE polling stale IDs.
function cityCompilation(renderer,materials){
  const programs=new Set();
  for(const m of materials){
    const props=renderer.properties.get(m);
    if(props.programs)for(const program of props.programs.values())programs.add(program);
    else if(props.currentProgram)programs.add(props.currentProgram);
  }
  return (active=true)=>{
    if(renderer.getContext().isContextLost())return true;
    for(const program of programs){
      if(program.program&&program.isReady&&!program.isReady())return false;
    }
    // On ANGLE the first uniform lookup waits for earlier draws in the
    // same queue. Resolve every linked variant before submitting shadows,
    // reflections or street geometry, and skip any program being retired.
    if(active)for(const program of programs)if(program.program)program.getUniforms();
    programs.clear();
    return true;
  };
}

// Adjacent street lenses never expose two full frames at once. Keep a
// single set of display-sized buffers for them, separate from their maps.
function createLensBuffers(){
  return {travel:[],dispose(){
    this.full?.dispose();this.small?.dispose();
    for(const target of this.travel)target.dispose();
    this.travel.length=0;
    this.full=this.small=this.owner=null;
  }};
}

/* All light is accumulated in scene-linear space. Only the final lens pass
   converts to display values. The city continues to use its own direct pass. */
function createDetailOptics(T,profile){
  const lattice=profile?null:pavilionWindowLight(T);
  const bias=new T.Matrix4().set(
    .5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1
  );
  function shadow(camera,pos,aim,size){
    camera.position.fromArray(pos);
    camera.lookAt(...aim);camera.updateMatrixWorld();
    const transform=bias.clone().multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    const depth=new T.DepthTexture(size,size,T.UnsignedIntType);
    depth.minFilter=depth.magFilter=T.LinearFilter;
    depth.compareFunction=T.LessEqualCompare;
    const map=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:depth});
    return {camera,map,transform};
  }
  const moon=shadow(...(profile?.moon??[new T.OrthographicCamera(-22,22,20,-20,1,90),[-31,39,-24],[0,4,3],2048]));
  const key=shadow(...(profile?.key??[new T.PerspectiveCamera(107,1,3,48),[-6.4,11.7,19.6],[0,3,6],1536]));
  const court=profile?.court?shadow(...profile.court):null;
  const sources=court?[moon,key,court]:[moon,key];
  const depthOnly=profile?.shadowDepth??new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide});
  const lighting={
    ...(lattice&&{windowMap:{value:lattice.map},windowPlane:{value:lattice.plane},windowPosts:{value:lattice.posts}}),
    ...(court&&{courtShadow:{value:court.map.depthTexture},courtSpace:{value:court.transform}}),
    moonMap:{value:moon.map.depthTexture},moonSpace:{value:moon.transform},
    keyMap:{value:key.map.depthTexture},keySpace:{value:key.transform},
    moonLight:{value:moon.camera.position.clone().sub(new T.Vector3(...(profile?.moon[2]??[0,4,3]))).normalize()},
    keyLight:{value:key.camera.position},
    moving:{value:false}
  };
  let baked=false;
  function bake(renderer,scene){
    const hidden=profile?.shadowRoots?scene.children.filter(o=>o.visible&&!profile.shadowRoots.has(o)):
      scene.children.filter(m=>m.visible&&(!m.isInstancedMesh||m.material.transparent));
    if(profile?.shadowRoots)for(const root of profile.shadowRoots)
      for(const mesh of root.children)if(mesh.visible&&mesh.material.transparent)hidden.push(mesh);
    hidden.forEach(o=>o.visible=false);
    scene.overrideMaterial=depthOnly;
    try{
      for(const source of sources){
        renderer.setRenderTarget(source.map);
        renderer.render(scene,source.camera);
      }
      baked=true;
    }finally{
      scene.overrideMaterial=null;
      hidden.forEach(o=>o.visible=true);
      renderer.setRenderTarget(null);
    }
  }

  // A rotated subpixel grid covers a still pixel in four interruptible frames.
  // Resolve after exposure to limit the contribution of subpixel glints.
  // This takes one RGBA8 history buffer instead of multisampled HDR and depth.
  const offsets=[[.125,-.375],[-.125,.375],[.375,.125],[-.375,-.125]];
  const lens=new T.PerspectiveCamera();
  const size=new T.Vector2();
  const uniform={
    plate:{value:null},depthMap:{value:null},texel:{value:new T.Vector2()},
    clip:{value:new T.Vector2()},rayScale:{value:new T.Vector2()},
    jitter:{value:new T.Vector2()},weight:{value:1},
    focal:{value:1},moving:lighting.moving,enclosure:{value:1}
  };
  const camera2D=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const triangle=new T.BufferGeometry();
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const quad=new T.Mesh(triangle,null);
  quad.frustumCulled=false;
  const materials=[];
  function pass(fragment,more={},blend=false){
    const material=new T.ShaderMaterial({
      uniforms:{...uniform,...more},depthTest:false,depthWrite:false,transparent:blend,
      vertexShader:`varying vec2 uv0;
        void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position,1.);}`,
      fragmentShader:`
        varying vec2 uv0;
        uniform sampler2D plate,depthMap;
        uniform vec2 texel,clip,rayScale,jitter;
        uniform float focal,weight;
        uniform bool moving;
        float luminance(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
        float viewZ(vec2 uv){
          float z=textureLod(depthMap,uv,0.).r;
          return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
        }
        vec3 eye(vec2 uv){return vec3((uv*2.-1.+jitter)*rayScale,-1.)*viewZ(uv);}
      `+fragment
    });
    materials.push(material);
    return (renderer,dest)=>{
      quad.material=material;
      renderer.setRenderTarget(dest);
      renderer.render(quad,camera2D);
    };
  }

  // The same depth reconstruction also bounds scattering in the night air.
  // Store contact, moonlight, lantern light and the lotus in one RGBA8 pass.
  const observer={value:null};
  const air=profile?.air??`
    ${lattice.shader}
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform vec3 moonLight,keyLight;
    // Integrate only the part of the ray that actually crosses the arcade.
    // It is much thinner than the bank of mist and needs a separate step.
    float windowGlow(vec3 origin,vec3 dir,float limit,float jitter){
      vec3 inv=mix(vec3(-1.),vec3(1.),step(vec3(0.),dir))/max(abs(dir),vec3(.00001));
      vec3 a=(vec3(-10.5,windowPlane.y,windowPlane.x)-origin)*inv;
      vec3 b=(vec3(10.5,5.09,windowPlane.x+2.74)-origin)*inv;
      vec3 lo=min(a,b),hi=max(a,b);
      float start=max(max(lo.x,lo.y),max(0.,lo.z));
      float end=min(min(hi.x,hi.y),min(limit,hi.z));
      if(end<=start)return 0.;
      float dt=(end-start)/12.,total=0.;
      for(int j=0;j<12;j++){
        vec3 p=origin+dir*(start+dt*(float(j)+jitter));
        total+=transmitted(p,1.73);
      }
      return total*dt;
    }
    vec3 airlight(vec3 eyePoint,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(eyePoint);
      // Intersect the view ray with the pavilion's bank of mist. Stop at
      // the nearest solid surface, including the water, even for sky pixels.
      vec3 offset=vec3(0.,5.,3.)-origin;
      float mid=dot(dir,offset);
      float disc=mid*mid+676.-dot(offset,offset);
      if(disc<=0.)return vec3(0.);
      float root=sqrt(disc);
      float start=max(mid-root,0.),end=min(mid+root,length(eyePoint));
      if(end<=start)return vec3(0.);
      float dt=(end-start)/20.;
      vec3 stepWorld=dir*dt;
      vec3 p=origin+dir*(start+jitter*dt);
      vec3 l=(moonSpace*vec4(p,1.)).xyz;
      vec3 dl=(moonSpace*vec4(stepWorld,0.)).xyz;
      vec4 k=keySpace*vec4(p,1.),dk=keySpace*vec4(stepWorld,0.);
      vec3 energy=vec3(0.);
      float forward=.13+.87*pow(max(0.,dot(dir,moonLight)),4.);
      // Some ANGLE drivers lower comparison sampling to an implicit
      // gradient instruction. Keep the iteration count static after lowering.
      #pragma unroll_loop_start
      for(int i=0;i<20;i++){
       {
        float layer=exp2(-.157*abs(p.y-1.92));
        float mist=(.215+layer)*clamp(2.9-dot(p.xz,p.xz)*.00448,0.,1.);
        float moon=textureLod(moonMap,l,0.);
        float rim=1.-smoothstep(.42,.498,max(abs(l.x-.5),abs(l.y-.5)));
        energy.x+=mix(1.,moon,rim)*mist;
        // Work in homogeneous light space until the perspective divide.
        if(k.w>3.){
          vec3 uv=k.xyz/k.w;
          float cone=1.-smoothstep(.074,.401,length(uv.xy-.5));
          vec3 key=keyLight-p;
          float radiance=cone*min(1.,117./(dot(key,key)+1.));
          energy.y+=textureLod(keyMap,uv,0.)*layer*mist*radiance*.181;
        }
        vec3 shade=p-vec3(0.,5.073,6.943);
        vec3 petal=p-vec3(0.,3.052,11.185);
        vec3 lamp=vec3(mod(p.x+1.75,3.5)-1.75,p.y-4.568,abs(p.z)-6.6);
        float arc=1.-smoothstep(10.73,12.3,abs(p.x));
        energy.y+=1.94/(1.+1.37*dot(shade,shade))+arc*.691/(1.+3.87*dot(lamp,lamp));
        energy.z+=1./(1.+2.36*dot(petal,petal));
        p+=stepWorld;l+=dl;k+=dk;
       }
      }
      #pragma unroll_loop_end
      energy*=dt;
      energy.y+=1.827*windowGlow(origin,dir,end,jitter);
      return clamp(energy*vec3(.031*forward,.043,.184),0.,1.);
    }
  `;
  const airOnly={value:false};
  const occlusion=pass(`
    ${air}
    ${profile?.sampleNeighbour?'uniform bool airOnly;':''}
    uniform float enclosure;
    // Choose the least discontinuous tangent and search for neighbours
    // above its plane. Dither both integrations to avoid regular banding.
    void main(){
      // Depth samples are nearest-filtered. Reconstruct each point at its
      // texel centre, including taps that land on the same sloping surface.
      // Otherwise changing the AO scale makes flat walls shadow themselves.
      vec2 uv=(floor(uv0/texel)+.5)*texel;
      vec3 p=eye(uv);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))+.25/weight);
      vec3 air=enclosure>0.?airlight(p,noise)*enclosure:vec3(0.);
      if(${profile?.sampleNeighbour?'airOnly||':''}-p.z>${profile?.reach??66}.){gl_FragColor=vec4(1.,air);return;}
      vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
      vec3 w=p-eye(uv-dx),e=eye(uv+dx)-p,s=p-eye(uv-dy),n=eye(uv+dy)-p;
      vec3 N=normalize(cross(abs(w.z)<abs(e.z)?w:e,abs(s.z)<abs(n.z)?s:n));
      float a=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)))*6.283185;
      vec2 d=vec2(cos(a),sin(a));
      vec2 span=min(vec2(.105),.47/(rayScale*(-p.z)))/texel;
      float sum=0.;
      for(int i=0;i<14;i++){
        float f=(float(i)+.7)/14.;
        vec2 tap=uv+floor(d*(.036+f*f)*span+.5)*texel;
        vec3 v=eye(clamp(tap,.5*texel,1.-.5*texel))-p;
        float l=dot(v,v);
        float cosine=(dot(N,v)-.005)*inversesqrt(.000019+l);
        sum+=max(cosine-.074,0.)*max(1.-l,0.)/(1.+3.6*l);
        d=mat2(-.73737,.67549,-.67549,-.73737)*d;
      }
      gl_FragColor=vec4(max(.28,1.-sum*.245),air);
    }
  `,{...lighting,observer,airOnly,...profile?.environment});
  const airView={...uniform,observer};
  // A second atmosphere can be sampled over exactly the same depth,
  // jitter and projection. Borrow only the camera uniforms. Lighting,
  // shadow maps and shader inputs remain those of the neighbouring court.
  function sampleAir(renderer,target,view){
    const saved={};
    for(const key in airView){
      saved[key]=airView[key].value;
      airView[key].value=view[key].value;
    }
    airOnly.value=true;
    try{occlusion(renderer,target)}
    finally{
      airOnly.value=false;
      for(const key in airView)airView[key].value=saved[key];
    }
  }

  // Four scales of bright radiance spread through the lens. A soft threshold
  // lets a window glow without lifting the black level around the whole frame.
  const source={value:null},delta={value:new T.Vector2()},threshold={value:false};
  const blur=pass(`
    uniform sampler2D source;
    uniform vec2 delta;
    uniform bool threshold;
    void main(){
      vec2 x=vec2(delta.x,delta.y),y=vec2(-delta.x,delta.y);
      vec3 c=.25*(texture2D(source,uv0+x).rgb+texture2D(source,uv0-x).rgb+
                    texture2D(source,uv0+y).rgb+texture2D(source,uv0-y).rgb);
      if(threshold){
        ${profile?.decode??''}
        float peak=max(c.r,max(c.g,c.b));
        c*=smoothstep(.22,1.48,peak)*min(1.,7./max(peak,.01));
      }
      gl_FragColor=vec4(c,1.);
    }`,{source,delta,threshold});


  const bloom=Array.from({length:4},()=>({value:null})),contact={value:null};
  const develop=pass(`
    ${profile?.developUniforms??''}
    uniform float enclosure;
    uniform sampler2D b0,b1,b2,b3,contact;
    vec3 film(vec3 x){
      // A smooth shoulder retains hue across the transition to hot highlights.
      vec3 a=x*(2.51*x+.03);
      vec3 b=x*(2.43*x+.59)+.14;
      return clamp(a/b,0.,1.);
    }
    vec3 focus(vec3 center,float depth){
      float radius=clamp(abs(1.-focal/depth)-.33,0.,.69);
      if(depth<focal)radius*=.38;
      // Keep the focal plane sharp. Blur the distant
      // banks and very close foreground, rejecting samples across silhouettes.
      if(depth>clip.y*.94||radius<.012)return center;
      // Preserve the shallow focus of a close-up without losing distant
      // roof tiles and lettering to a screen-sized blur on wide shots.
      float aperture=${profile?.aperture??.0079}*mix(.84,.61,smoothstep(2.5,9.,focal));
      vec2 span=radius*aperture*vec2(rayScale.y/rayScale.x,1.);
      float a=fract(dot(gl_FragCoord.xy,vec2(.52941,.11488)))*6.283185;
      vec2 dir=vec2(cos(a),sin(a));
      vec3 c=center;float total=1.;
      for(int i=0;i<14;i++){
        vec2 uv=uv0+dir*span*sqrt((float(i)+.7)/14.);
        vec3 v=textureLod(plate,uv,0.).rgb;
        float wt=smoothstep(.80,.99,viewZ(uv)/depth);
        wt*=1.+min(1.,luminance(v)*.32);
        c+=v*wt;total+=wt;
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      return c/total;
    }
    void main(){
      float depth=viewZ(uv0);
      vec4 pixel=texture2D(plate,uv0);
      vec3 c=focus(pixel.rgb,depth);
      ${profile?.decode??''}
      ${profile?.resolveSurface??''}
      {
        vec2 t=texel*1.36;
        vec4 local=.4*texture2D(contact,uv0)+.15*(
          texture2D(contact,uv0+t)+texture2D(contact,uv0-t)+
          texture2D(contact,uv0+vec2(t.x,-t.y))+texture2D(contact,uv0+vec2(-t.x,t.y)));
        c*=mix(local.r,1.,smoothstep(.35,1.4,luminance(c)));
        ${profile?.atmosphere??`
        c*=1.-min(.12,.141*local.g+.189*local.b);
        c+=${profile?.scatter??'local.g*vec3(.016,.05,.101)+local.b*vec3(.141,.048,.009)+local.a*vec3(.012,.136,.192)'};`}
      }
      vec3 veil=.069*texture2D(b0,uv0).rgb+.091*texture2D(b1,uv0).rgb+
                .104*texture2D(b2,uv0).rgb+.109*texture2D(b3,uv0).rgb;
      vec2 p=uv0*2.-1.;
      c=(c+veil*vec3(.63,.607,.566))*(1.-.32*smoothstep(.32,1.68,dot(p,p)));
      c=mix(vec3(luminance(c)),c,.93);
      c=film(max(c,0.)*.91);
      c=pow(c,vec3(.458));
      c=c*vec3(.99,.989,.985)+vec3(.012,.022,.043)*(1.-c)*(1.-c);
      c+=.008*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
      ${profile?.compose??''}
      // Street RGB was decoded into the linear plate before this pass.
      // Restore its own exposure beyond the building instead of changing
      // the whole street when another hall becomes the closest one.
      if(enclosure<1.&&(abs(pixel.a-.75)<.003||depth>=clip.y*.94))
        c=mix(sqrt(max(vec3(0.),pixel.rgb/.49)),c,enclosure);
      gl_FragColor=vec4(c,weight);
    }
  `,{b0:bloom[0],b1:bloom[1],b2:bloom[2],b3:bloom[3],contact,observer,...profile?.display},true);

  // In motion, reuse detail only where the previous
  // camera saw the same surface. Newly exposed pixels use the live image.
  const history={value:null},prior={value:null},priorDepth={value:null};
  const motion={value:new T.Matrix4()},priorKind={value:0},upscale={value:0};
  const shift={value:new T.Vector2()},priorShift={value:new T.Vector2()};
  const priorCenter={value:new T.Vector2()};
  const reconstruct=pass(`
    uniform sampler2D history,prior,priorDepth;
    uniform mat4 motion;
    uniform vec2 shift,priorShift,priorCenter;
    uniform int priorKind;
    uniform float upscale;
    float encodeZ(float z){return (log2(max(z,.015625))+6.)/20.;}
    // Five taps of a separable cubic kernel. Repeated bilinear resampling
    // otherwise softens every cornice with each successive turn.
    vec3 resample(vec2 uv,vec2 sz){
      vec2 grid=uv*sz-.5,u=fract(grid),p=floor(grid)+.5;
      vec2 a=-.5*u*(1.-u)*(1.-u),d=-.5*u*u*(1.-u),b=1.-a-d;
      vec2 mid=(p+(u+.5*u*(1.-u)*(3.*u-1.))/b)/sz;
      vec2 l=(p-1.)/sz,h=(p+2.)/sz;
      return (texture2D(prior,mid).rgb*b.x*b.y+
        texture2D(prior,vec2(l.x,mid.y)).rgb*a.x*b.y+texture2D(prior,vec2(h.x,mid.y)).rgb*d.x*b.y+
        texture2D(prior,vec2(mid.x,l.y)).rgb*a.y*b.x+texture2D(prior,vec2(mid.x,h.y)).rgb*d.y*b.x)/
        (b.x+b.y-b.x*b.y);
    }
    void main(){
      vec2 p=uv0-shift;
      float d=texture2D(depthMap,p).r;
      float z=clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
      vec2 f=fract(p/texel-.5);
      vec2 sampleAt=p+.57*upscale*texel*(smoothstep(0.,1.,f)-f);
      vec3 c=texture2D(history,sampleAt).rgb;
      vec2 x=vec2(texel.x,0.),y=vec2(0.,texel.y);
      vec3 l=texture2D(history,sampleAt-x).rgb,r=texture2D(history,sampleAt+x).rgb;
      vec3 t=texture2D(history,sampleAt+y).rgb,b=texture2D(history,sampleAt-y).rgb;
      vec3 fresh=c+clamp(.46*upscale*(c-.25*(l+r+t+b)),-.055,.055);
      vec4 q=motion*vec4(p*2.-1.,d*2.-1.,1.);
      if(priorKind!=0&&q.w>.25&&all(lessThan(abs(q.xy),vec2(q.w)))){
        vec2 uv=q.xy*(.5/q.w)+.5;
        ivec2 sz=textureSize(prior,0);
        vec3 prev=resample(uv-priorCenter,vec2(sz));
        float test;
        if(priorKind==1){
          float depth=texture2D(priorDepth,uv-priorShift).r;
          test=encodeZ(clip.x*clip.y/(clip.y-depth*(clip.y-clip.x)));
        }else{
          test=texelFetch(prior,min(ivec2(uv*vec2(sz)),sz-1),0).a;
        }
        float trust=1.-smoothstep(.0025,.006,abs(encodeZ(z*q.w)-test));
        // Clip history to the colours actually present around this sample.
        // This also bounds the lifetime of old water and glass highlights.
        vec3 lo=min(c,min(min(l,r),min(t,b))),hi=max(c,max(max(l,r),max(t,b)));
        vec3 pad=.018+.12*(hi-lo);
        vec3 old=clamp(prev,lo-pad,hi+pad);
        trust*=1.-.60*smoothstep(.014,.065,length(uv-uv0));
        // The still exposure carries more detail when the live pass is
        // smaller. At native size the new pixel deserves equal priority.
        float reuse=priorKind==1?mix(.45,.86,upscale):.71;
        fresh=mix(fresh,old,trust*reuse);
      }
      gl_FragColor=vec4(fresh,encodeZ(z));
    }
  `,{history,prior,priorDepth,motion,priorKind,shift,priorShift,priorCenter,upscale});
  const stopped={value:null},remaining={value:0};
  const present=pass(`
    uniform sampler2D history,stopped;
    uniform float remaining;
    void main(){
      vec2 x=vec2(texel.x,0.),y=vec2(0.,texel.y);
      vec3 c=texture2D(history,uv0).rgb;
      vec3 local=.25*(texture2D(history,uv0+x).rgb+texture2D(history,uv0-x).rgb+
                        texture2D(history,uv0+y).rgb+texture2D(history,uv0-y).rgb);
      vec3 lift=clamp(.192*(c-local),-.021,.021);
      c+=lift;
      if(remaining>0.)c=mix(c,texture2D(stopped,uv0).rgb,remaining);
      gl_FragColor=vec4(c,1.);
    }
  `,{history,stopped,remaining});

  const lastCamera=new T.PerspectiveCamera(),lastTransform=new T.Matrix4();
  let current,retained=null,previousTime=0,sequence=0;
  const buffers=profile?.buffers??createLensBuffers(),{travel}=buffers;
  function motionTarget(w,h){
    const k=retained===travel[0]?1:0;
    const next=travel[k]??=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
    next.setSize(w,h);
    return next;
  }
  function lastMotionImage(renderer){
    if(travel.includes(retained))return retained.texture;
    if(!retained||retained!==buffers.small?.target)return null;
    // Light mode draws straight to the canvas. On release the canvas
    // has been resized, but all lighting inputs still exist. Resolve
    // them once before the next frame replaces the previous uniforms.
    const next=motionTarget(retained.width,retained.height);
    const saved=renderer.getRenderTarget();
    try{develop(renderer,next)}finally{renderer.setRenderTarget(saved)}
    return next.texture;
  }
  function accumulate(renderer){
    renderer.getDrawingBufferSize(size);
    const next=motionTarget(size.x,size.y);
    upscale.value=Math.max(0,Math.min(1,(next.width/current.target.width-1)*3.125));
    motion.value.copy(lastTransform).multiply(lens.matrixWorld).multiply(lens.projectionMatrixInverse);
    prior.value=priorKind.value?retained.texture:null;
    priorDepth.value=priorKind.value===1?buffers.full.target.depthTexture:null;
    reconstruct(renderer,next);
    retained=next;
    return next.texture;
  }
  function targets(w,h,hdr,direct){
    const type=hdr?T.HalfFloatType:T.UnsignedByteType;
    const target=new T.WebGLRenderTarget(w,h,{
      type,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)
    });
    const scaled=(divider,options)=>new T.WebGLRenderTarget(Math.ceil(w/divider),
      Math.ceil(h/divider),{depthBuffer:false,...options});
    const levels=[2,4,8,16].map(f=>scaled(f,{type}));
    // Keep contact shadows, window shafts and lantern scatter in motion.
    const ao=scaled(2),resolve=direct?null:scaled(1);
    return {target,levels,ao,resolve,dispose(){for(const r of [target,ao,resolve,...levels])r?.dispose()}};
  }
  return {
    lighting,lattice,sampleAir,
    compile(renderer){
      const plane=new T.Mesh(triangle,materials.slice(0,-1));
      const depth=new T.InstancedMesh(triangle,depthOnly,1);
      depth.setColorAt(0,new T.Color());
      plane.add(depth);
      const warm=compileCityLayer(T,renderer,plane,camera2D);
      depth.dispose();
      // Warm both the colour resolve and the final presentation.
      plane.remove(depth);
      plane.material=materials.slice(-3);
      for(const m of renderer.compile(plane,camera2D))warm.add(m);
      return warm;
    },
    invalidateShadows(){baked=false;retained=null},
    // A neighbouring court needs its own static shadows without allocating
    // a second screen-sized colour, depth, bloom or accumulation buffer.
    prepareShadows(renderer,scene,mirror){
      if(baked)return;
      if(mirror&&!profile?.fixedMirror&&renderer.extensions.has('EXT_color_buffer_float'))mirror.texture.type=T.HalfFloatType;
      bake(renderer,scene);
    },
    begin(renderer,scene,camera,moving,level,mirror,sample){
      this.prepareShadows(renderer,scene,mirror);
      if(moving&&camera.userData.motionSize)size.fromArray(camera.userData.motionSize);
      else renderer.getDrawingBufferSize(size);
      const {x:w,y:h}=size;
      const direct=moving&&!camera.userData.temporal;
      // The previous owner's history is not a sample of this lens.
      if(buffers.owner!==lastCamera){
        retained=null;stopped.value=null;
        buffers.owner=lastCamera;
      }
      current=moving?buffers.small:buffers.full;
      if(!current||current.target.width!==w||current.target.height!==h||direct!==(current.resolve===null)){
        current?.dispose();
        current=targets(w,h,renderer.extensions.has('EXT_color_buffer_float'),direct);
        if(moving)buffers.small=current;else buffers.full=current;
      }
      const {target,levels,ao}=current;
      lens.copy(camera);
      const now=performance.now();
      const sameLens=camera.projectionMatrix.equals(lastCamera.projectionMatrix);
      const linked=moving&&!direct&&retained&&(retained===buffers.full?.resolve||travel.includes(retained)&&now-previousTime<320)
        &&sameLens
        &&camera.position.distanceToSquared(lastCamera.position)<2.25
        &&Math.abs(camera.quaternion.dot(lastCamera.quaternion))>.991;
      priorKind.value=linked?(retained===buffers.full?.resolve?1:2):0;
      if(!moving||!linked)sequence=0;
      const changed=!camera.position.equals(lastCamera.position)||!camera.quaternion.equals(lastCamera.quaternion);
      // The first single, off-centre still sample flickers more than the
      // completed exposure. Present it gradually over the last live frame
      // only when that frame has exactly the same pose and lens. Keep the
      // accumulation itself independent, including after an interruption.
      if(moving||changed||!sameLens)stopped.value=null;
      else if(!sample)stopped.value=now-previousTime<600?lastMotionImage(renderer):null;
      remaining.value=stopped.value?1-(sample+1)/offsets.length:0;
      if(!remaining.value)stopped.value=null;
      const [x,y]=!moving?offsets[sample]:priorKind.value===2&&changed?offsets[sequence++%offsets.length]:[0,0];
      priorShift.value.copy(shift.value);
      shift.value.set(x/w,y/h);
      lastCamera.copy(camera);
      previousTime=now;
      const offset=uniform.jitter.value.set(2*x/w,2*y/h);
      lens.projectionMatrix.elements[8]+=offset.x;
      lens.projectionMatrix.elements[9]+=offset.y;
      // Reconstruct eye-space rays from the actual principal point,
      // including the physical lens shift as well as the sample jitter.
      offset.set(lens.projectionMatrix.elements[8],lens.projectionMatrix.elements[9]);
      lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
      observer.value=lens.matrixWorld;
      uniform.weight.value=1/(sample+1);
      uniform.moving.value=moving;
      uniform.texel.value.set(1/w,1/h);
      uniform.clip.value.set(camera.near,camera.far);
      const slope=Math.tan(camera.fov*Math.PI/360);
      uniform.rayScale.value.set(slope*camera.aspect,slope);
      const pos=camera.position;
      const site=scene.userData.survey;
      uniform.enclosure.value=site?.atmosphere(pos)??1;
      const subjectZ=level===1||level===4?11.185:3.8;
      uniform.focal.value=profile?profile.focus(level,pos):
        level===2?2.64:Math.hypot(pos.x,pos.y-5,pos.z-subjectZ)*(level===3?.81:.957);
      uniform.plate.value=target.texture;
      uniform.depthMap.value=target.depthTexture;
      contact.value=ao.texture;
      for(let i=0;i<levels.length;i++)bloom[i].value=levels[i].texture;
      return {target,lens};
    },
    finish(renderer,sample){
      const {target,levels,ao}=current;
      occlusion(renderer,ao);
      profile?.sampleNeighbour?.(renderer,ao,airView);
      let last=target;
      for(const next of levels){
        threshold.value=last===target;
        source.value=last.texture;
        const k=threshold.value?.61:1.17;
        delta.value.set(k/last.width,k/last.height);
        blur(renderer,next);
        last=next;
      }
      if(!current.resolve){retained=target;develop(renderer,null);return false}
      const clear=renderer.autoClear;
      renderer.autoClear=sample===0;
      try{develop(renderer,current.resolve)}finally{renderer.autoClear=clear}
      history.value=current.resolve.texture;
      if(lighting.moving.value){
        history.value=accumulate(renderer);
        priorCenter.value.set(0,0);
      }else{
        // A second drag can start after any one of the four samples.
        // Colour follows their average offset. Depth belongs to the
        // last sample alone and still uses priorShift on the next draw.
        retained=current.resolve;
        priorCenter.value.lerp(shift.value,uniform.weight.value);
      }
      lastTransform.multiplyMatrices(lastCamera.projectionMatrix,lens.matrixWorldInverse);
      present(renderer,null);
      return !lighting.moving.value&&sample+1<offsets.length;
    },
    dispose(){
      for(const light of sources)light.map.dispose();
      lattice?.map.dispose();
      if(!profile?.buffers)buffers.dispose();
      depthOnly.dispose();
      triangle.dispose();materials.forEach(m=>m.dispose());
    }
  };
}
