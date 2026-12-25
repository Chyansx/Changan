// Static samples are taken at the height of the counter, furnace, bridge
// and gallery. Nearby surfaces blend the local fields in linear light.
// Each row has a unique key, the sample position and the size of its room.
const cityProbes={
  buildMingde:[
    ['mingdeBridge',-2.63,3.12,CHANGAN.southGate+37,18],
    ['mingdeLeaf',-5.78,4.61,CHANGAN.southGate+8.89,6.31],
    ['mingdePass',5.83,1.81,CHANGAN.southGate+15.62,3.81],
    ['mingdeCourt',-.61,18.54,CHANGAN.southGate+2.19,11.32]
  ],
  buildChangleMarket:[
    ['changleCross',65,3,91,10],
    ['changleKoi',64.64,6.73,95.23,5.3],
    ['changleMusic',74.806,1.61,36.15,3.4],
    ['changleLane',70,3,-20,32]
  ],
  buildFestivalBarge:[
    ['bargeProw',0,11.51,CHANGAN.barge+16.49,7.92],
    ['bargePorch',.36,13.18,CHANGAN.barge+5.76,5.81],
    ['bargeWing',6.46,12.72,CHANGAN.barge-2.69,6.22],
    ['bargeStern',0,11.62,CHANGAN.barge-16.28,7.89]
  ],
  buildChangleStation:[
    ['stationApron',141.21,3.34,2.46,4.61],
    ['stationHall',144.25,2.93,8.3,4.62],
    ['stationBridge',146.77,4.42,-6.38,6.73]
  ],
  buildHonglu:[
    ['hongluSun',-252,16.3,126,16.5],
    ['hongluDesk',-262.944,5.16,112.67,4.6],
    ['hongluInk',-241.056,5.16,112.67,4.6],
    ['hongluField',-239,3,165,10]
  ],
  buildBrewery:[
    ['wineCounter',-453.92,5.17,116.64,4.35],
    ['wineHall',-450.55,6.56,126.94,5.2],
    ['wineQuay',-451.56,5.42,141,13.3],
    ['wineWharf',-386.84,4.62,153.63,10.47]
  ],
  buildYuheng:[
    ['yuhengScroll',442.87,8.13,-151,14.2],
    ['yuhengLotus',450.341,8.71,-207,16.8],
    ['yuhengTower',461.3,60.76,-228,23.7],
    ['shangfang',453.35,9.12,-240.7,16.6]
  ]
};

// The public street turns into the eastern yard. Both are open to a
// wider patch of sky than the enclosed drum court. Coordinates are metres
// (including the high lanterns); the rest of the city keeps its dusk sky.
const hongluOpenSky=`
  vec2 openSky(vec3 p){
    vec2 yard=abs(p.xz-vec2(-168.,178.));
    vec2 fair=abs(p.xz-vec2(-252.,207.));
    vec2 a=1.-smoothstep(vec2(20.,34.),vec2(46.,58.),yard);
    vec2 b=1.-smoothstep(vec2(41.,47.),vec2(76.,93.),fair);
    b.y*=smoothstep(174.,192.,p.z);
    float altitude=1.-smoothstep(68.,144.,p.y);
    return vec2(a.x*a.y,b.x*b.y)*altitude;
  }
`;

// Only the large lamp nearest the viewing axis needs its own shadow.
const courtLight={
  buildMingde:{height:60,lightRect:[-79,CHANGAN.southGate-13,79,CHANGAN.southGate+68],
    near:[7.21,2.33,CHANGAN.southGate+14.61],aim:[6.54,1.26,CHANGAN.southGate+15.61],power:3.8,
    key:[.39,.45,-.71],moon:[-.63,.76,.51],windowSpill:.73,
    labels:['明德門','驗關','鴻臚寺'],print:mingdePrint,patterns:mingdeRunner,finish:mingdeFinishes,
    accents:[[6.54,1.42,CHANGAN.southGate+15.61],[-7.13,5.3,CHANGAN.southGate+8.6],[0,21,CHANGAN.southGate]]},
  buildChangleMarket:{height:47,inset:61,footprint:changleDistance,print:changlePrint,air:changleAir,
    // Keep the inner street's original lamp grid and shadow projection.
    // The field extends 23 m past the last shop on each side.
    lightRect:[59.826,-79,95.47,102.645],
    near:[75.55,1.28,37.05],aim:[75.67,1.23,36],power:2.43,
    subject:[75.67,1.34,36],key:[-.43,.523,.741],moon:changleMoon,
    labels:['長樂','霓裳曲','機關八音盒'],windowSpill:1.16,
    accents:[[75.67,1.38,36],[66.2,6.24,96.64],[70,3,55]],finish:changleFinishes},
  buildFestivalBarge:{height:23,inset:34,near:[4.59,11.57,CHANGAN.barge+2.59],
    aim:[0,12.88,CHANGAN.barge+2.2],power:29,subject:[0,12.65,CHANGAN.barge+10.51],
    key:[.71,.31,.487],moon:[-.648,.56,.29],
    accents:[[0,11.6,CHANGAN.barge+14],[0,13.6,CHANGAN.barge+1],[0,11.6,CHANGAN.barge-14]],
    finish:bargeFinishes},
  buildChangleStation:{height:17,inset:53,near:[143.7,5.28,.32],aim:[141.3,2.7,.18],power:16,
    subject:[141.21,3.62,.21],key:[.44,.36,.76],moon:[-.37,.85,-.21],
    accents:[[141.2,3,.36],[144,2.3,7.63],[147,4.6,-6]],finish:stationInlays},
  buildHonglu:{near:[-244.4,5.543,124.7],aim:[-246.8,11.1,120.65],power:61,
    moon:[-.217,.857,.498],key:[-.17,.673,-.594],subject:[-252,17.33,121.3],sunwell:true,
    accents:[[-252,9,123],[-262.944,5,112],[-241.056,5,112]]},
  buildBrewery:{near:[-458.7,8.53,119.8],aim:[-451.4,3.77,115.6],power:32,accents:[[-382,3,154],[-464,4,114],[-465,4,141]]},
  buildYuheng:{near:[442,16.5,-211],aim:[448,8,-210.5],power:58,
    accents:[[448,10,-249],[448,8,-237],[448,8,-260]]}
};

// Share the lens and the large surface atlases. A shadow belongs to the
// street that casts it, even when another landmark is a little closer.
function cityNightLens(T,skin,noise,panes,request){
  const courts=new Map(),strength={value:0};
  let shared=null,lens=null,timer=0,parked=null;
  // Only the narrow strip shared by two courts needs a second air
  // integration. Reuse the main depth and a single half-size texture.
  let neighbour=null,haze=null;
  const weight={value:0},mist={value:null},otherTint={value:new T.Matrix3()};
  function sampleNeighbour(renderer,target,view){
    if(!neighbour)return;
    haze??=new T.WebGLRenderTarget(target.width,target.height,{depthBuffer:false});
    haze.setSize(target.width,target.height);
    neighbour.optics.sampleAir(renderer,haze,view);
    mist.value=haze.texture;
  }
  const linking=new Set();
  const air=`
    ${hongluOpenSky}
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    vec3 airlight(vec3 p,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(p);
      float L=min(182.,length(p));
      float forward=pow(max(0.,dot(dir,moonLight)),3.);
      float dt=L/8.;
      vec3 q=origin+dir*(jitter*dt);
      float energy=0.,well=0.;
      for(int i=0;i<8;i++){
        vec3 uv=(moonSpace*vec4(q,1.)).xyz;
        float visible=1.;
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.))))
          visible=textureLod(moonMap,uv,0.);
        energy+=visible*(.28+.72*exp2(-max(0.,q.y)*.068));
        // Trace the same opening used by the direct light.
        vec2 offset=(q.xz-vec2(-243.,119.)-(q.y-18.)*moonLight.xz/moonLight.y)*vec2(.061,.061);
        well+=visible*max(0.,1.-dot(offset,offset))*smoothstep(1.,37.,q.y)*(1.-smoothstep(34.,53.,q.y));
        q+=dir*dt;
      }
      float lobe=forward*min(1.,L*.019);
      #ifdef HONG_LU_AIR
      vec2 outskirts=openSky(origin);
      float reach=max(outskirts.x,outskirts.y);
      float fog=reach*smoothstep(23.,175.,L)*(.332+.456*smoothstep(-.141,.226,dir.y));
      lobe=min(1.,lobe*.165+fog);
      #endif
      return vec3(min(1.,energy*dt*.011),min(1.,L*.0019+well*dt*.062),lobe);
    }`;
  function lightField(roots,bounds,source){
    const near=new T.Vector3(...source.near),light=new T.Vector3(),p=new T.Vector3();
    let closest=Infinity;
    const nearbyLamps=[],cores=new Float32Array(8);
    let coreCount=0;
    const modes=new Set();
    const accents=source.accents??[];
    const min=bounds.min.clone().addScalar(-23);
    min.y=-2;
    const span=bounds.getSize(new T.Vector3()).addScalar(46);
    span.y=108;
    const step=1.22,dim=span.divideScalar(step).ceil();
    const {volume,addLamp:paint}=lanternVolume(T,dim.toArray(),step,min.toArray());
    // Capture positions in geometry order. Saturation makes this order
    // significant. Paint the voxels in short slices while ANGLE links
    // the program. A non-rendering bake has no callback or frame loop.
    const lamps=[];
    const addLamp=request&&typeof setTimeout==='function'?
      (x,y,z,d)=>lamps.push(x,y,z,d):paint;
    let next=0;
    function illuminate(budget=Infinity){
      if(!lamps.length)return true;
      const end=performance.now()+budget;
      do{
        const stop=Math.min(next+128,lamps.length);
        for(;next<stop;next+=4)paint(lamps[next],lamps[next+1],lamps[next+2],lamps[next+3]);
      }while(next<lamps.length&&performance.now()<end);
      if(next<lamps.length)return false;
      lamps.length=0;
      return true;
    }
    span.multiplyScalar(step);
    // Read the real lamp positions, including lamps oriented along bridges.
    for(const group of roots)for(const mesh of group.children){
      const kind=mesh.geometry.attributes.kind.array;
      const m=mesh.instanceMatrix.array,col=mesh.instanceColor.array;
      for(let i=0;i<kind.length;i++){
        modes.add(kind[i]);
        const j=16*i;
        if(kind[i]===39&&coreCount<cores.length){
          // Read only the charged stones, at their true radius and position.
          cores.set([m[j+12],m[j+13],m[j+14],.5*Math.hypot(m[j],m[j+1],m[j+2])],coreCount);
          coreCount+=4;
          continue;
        }
        if(mesh.name==='wineGauze'){
          // One half of a diffused lantern per side of the timber frame.
          addLamp(m[j+12],m[j+13],m[j+14],.48);
          continue;
        }
        // Diffuse light from paper windows in the market. A sill is
        // dimmer and broader than a bare flame of the same width.
        if(source.windowSpill&&kind[i]===2){
          const k=Math.max(Math.hypot(m[j],m[j+2]),Math.hypot(m[j+8],m[j+10]));
          addLamp(m[j+12],m[j+13],m[j+14],Math.min(source.windowSpill,.29+k*.221)*col[3*i]);
          continue;
        }
        if(!(kind[i]===4||kind[i]===5||kind[i]===1&&mesh.name!=='box')||
          col[3*i+2]>col[3*i])continue;
        const width=Math.hypot(m[j],m[j+1],m[j+2]);
        if(width<.19)continue;
        p.fromArray(m,j+12);
        if(kind[i]===5){
          if(accents.length&&width>.39)
            nearbyLamps.push(new T.Vector4(p.x,p.y,p.z,width));
          const dist=near.distanceToSquared(p);
          if(dist<closest){closest=dist;light.copy(p)}
        }
        addLamp(p.x,p.y,p.z,Math.min(1.62,.449+width*.784));
      }
    }
    // Resolve the closest real fixtures in each room. Keep the set fixed
    // in world space, including when the camera crosses a shop threshold.
    const pinLights=new Float32Array(3*8*4),benches=new Float32Array(3*4);
    // Limit the shader loop to the longest populated row. A uniform also
    // lets drivers keep one loop instead of expanding eight BRDF calls.
    let lightCount=0;
    accents.forEach(([x,y,z],i)=>{
      benches.set([x,y,z,1],4*i);
      const range=l=>(l.x-x)**2+(l.y-y)**2+(l.z-z)**2;
      const lamps=nearbyLamps.filter(l=>range(l)<200).sort((a,b)=>range(a)-range(b));
      lightCount=Math.max(lightCount,Math.min(8,lamps.length));
      lamps.slice(0,8).forEach((l,j)=>l.toArray(pinLights,(i*8+j)*4));
    });
    return {volume,min,span,light,modes,pinLights,lightCount,benches,cores,illuminate};
  }
  function finishes(){
    const tiles=westPantiles(T),ornament=cityInlays(T),fibre=buildingFinishes(T,marketFields,courtFields);
    fibre.anisotropy=2;
    const glow=createGlowMaterial(T,.063),buffers=createLensBuffers();
    return {glow,buffers,uniforms:{...skin.uniforms,panes:{value:panes},marketMaps:{value:fibre},
      tileMap:{value:tiles},ornament:{value:ornament}},
      dispose(){for(const resource of [glow,tiles,ornament,fibre,buffers])resource.dispose()}};
  }
  function focus(level,p){
    let distance=Infinity;
    for(const {center,subject,blend} of courts.values()){
      if(!blend.value)continue;
      // From the stands the subject is the membrane, not the centre of
      // the empty floor directly under the camera. Keep the desks sharp.
      const floor=Math.hypot(p.x-center.x,p.z-center.z)*.54;
      const depth=subject?T.MathUtils.lerp(floor,p.distanceTo(subject)*.86,
        T.MathUtils.smoothstep(p.z-subject.z,-4,6)):floor;
      distance=Math.min(distance,depth);
    }
    return Math.max(5.2,Math.min(133,Math.max(p.y*.71,distance)));
  }
  function commission(zone,entries,connectMaterial){
    const roots=new Set([zone.base]);
    for(const key of zone.tiles.values())roots.add(entries.get(key).group);
    const local=courtLight[zone.base.name];
    let bounds=zone.bounds;
    if(local.lightRect){
      const [x,z,X,Z]=local.lightRect;
      bounds=new T.Box3(new T.Vector3(x,0,z),new T.Vector3(X,local.height,Z));
    }
    const {volume,min,span,light,modes,pinLights,lightCount,benches,cores,illuminate}=lightField(roots,bounds,local);
    const center=bounds.getCenter(new T.Vector3());
    const viewer={value:new T.Vector3()};
    const width=Math.max(82,Math.max(span.x,span.z)*.58);
    const source=(vec,size,spread)=>{
      const w=width*spread;
      const pos=center.clone().add(new T.Vector3(...vec).normalize().multiplyScalar(223));
      return [new T.OrthographicCamera(-w,w,w,-w,1,456),pos.toArray(),center.toArray(),size];
    };
    const rim=local.key??[.46,.29,-.71];
    const subject=local.subject&&new T.Vector3(...local.subject);
    const atmosphere=local.air?.(T,volume,min,span);
    const tint=new T.Matrix3().fromArray(atmosphere?.tint??(local.sunwell?
      [.009,.014,.026, .077,.076,.089, .459,.491,.56]:
      [.018,.031,.059, .034,.044,.079, .014,.026,.055]));
    const optics=createDetailOptics(T,{
      moon:source(local.moon??[-.44,.81,.31],2048,1.12),
      key:source(rim,1280,1.15),
      court:[new T.PerspectiveCamera(103,1,1.07,29),light.toArray(),local.aim,1024],
      air:atmosphere?.air??(local.sunwell?'\n#define HONG_LU_AIR\n'+air:air),
      shadowRoots:roots,fixedMirror:true,reach:191,
      environment:atmosphere?.environment,sampleNeighbour,buffers:shared.buffers,
      atmosphere:`
        vec3 here=throughAir(c,local,airTint);
        if(airWeight>0.){
          vec4 beyond=.4*texture2D(mist,uv0)+.15*(
            texture2D(mist,uv0+t)+texture2D(mist,uv0-t)+
            texture2D(mist,uv0+vec2(t.x,-t.y))+texture2D(mist,uv0+vec2(-t.x,t.y)));
          here=mix(here,throughAir(c,beyond,otherTint),airWeight);
        }
        c=here;`,
      aperture:'(focal>27.?.00182:.0038)',
      focus,
      developUniforms:`
        uniform float districtBlend,airWeight;
        uniform sampler2D mist;
        uniform mat3 airTint,otherTint;
        vec3 throughAir(vec3 c,vec4 light,mat3 tint){
          return c*(1.-min(.12,.141*light.g+.189*light.b))+tint*light.gba;
        }`+
        (local.sunwell?'uniform vec3 eyePoint;'+hongluOpenSky:''),
      decode:'c=max(c,vec3(0.));c*=c*.49;',
      compose:`
        // The distant wards are seen through a thicker layer of air.
        float veilDistance=smoothstep(113.,417.,depth)*(1.-smoothstep(690.,1070.,depth));
        ${local.sunwell?`
        vec2 localSky=openSky(eyePoint);
        float fair=max(localSky.x,localSky.y);
        vec3 tint=mix(vec3(.256,.297,.434),vec3(.768,.804,.851),fair);
        c=mix(c,tint,veilDistance*(.477+.335*fair));
        c=mix(c,vec3(.804,.826,.852),.517*fair*smoothstep(80.,345.,depth));`:
        'c=mix(c,vec3(.256,.297,.434),veilDistance*.477);'}
        c=mix(texture2D(plate,uv0).rgb,c,districtBlend);`,
      display:{districtBlend:strength,eyePoint:viewer,airTint:{value:tint},otherTint,airWeight:weight,mist}
    });
    const reflections={},rooms=[];
    for(const [i,[name,x,y,z,r]] of cityProbes[zone.base.name].entries()){
      const index='ABCD'[i],room=buildingReflection(T,name);
      reflections['room'+index]={value:room};
      reflections['anchor'+index]={value:new T.Vector4(x,y,z,r)};
      rooms.push(room);
    }
    if(rooms.length===3){
      // A fourth sample is only needed when the room has a separate
      // interior or a second landing. It shares a sampler otherwise.
      reflections.roomD=reflections.roomC;
      reflections.anchorD={value:new T.Vector4(0,-5000,0,1)};
    }
    // The court has no shop plaques. Reuse that sampler for the drum.
    const calligraphy=zone.base.name==='buildHonglu'?hongluDrumSkin(T,1536,true):
      (local.print??architecturalPlaque)(T,local.labels??['虞衡司','郢酒坊','猜酒大會']);
    const blend={value:0};
    const uniforms={...shared.uniforms,...optics.lighting,
      lightCount:{value:lightCount},pinLights:{value:pinLights},benches:{value:benches},cores:{value:cores},
      rimLight:{value:new T.Vector3(...rim).normalize()},
      courtLamp:{value:new T.Vector4(...light.toArray(),local.power)},
      ...reflections,
      calligraphy:{value:calligraphy},
      districtBlend:blend,field:{value:volume},minPoint:{value:min},span:{value:span}};
    const surface=cityNightMaterial(T,uniforms,noise,local,modes);
    // Counters and lacquered halls often cover several more lit surfaces.
    const depth=new T.ShaderMaterial({
      side:surface.side,colorWrite:false,polygonOffset:true,polygonOffsetUnits:1,
      vertexShader:surface.vertexShader,
      fragmentShader:'void main(){gl_FragColor=vec4(0.);}'
    });
    primeCityDepth(surface,depth,Infinity,camera=>blend.value>=.95&&bounds.distanceToPoint(camera.position)<=28);
    const originals=new Map();
    for(const root of roots)for(const mesh of root.children){
      if(mesh.name==='broadleaf'||mesh.name==='willow'||mesh.name==='shingle')continue;
      originals.set(mesh,mesh.material);
    }
    // The linear-output wrapper changes the program key. Install it before
    // submitting the shader, including for a court seen through a doorway.
    connectMaterial?.(surface);
    connectMaterial?.(shared.glow);
    let ready=false,mounted=false;
    function apply(active){
      if(!ready||mounted===active)return;
      mounted=active;
      for(const [mesh,mat] of originals)mesh.material=active?(mesh.name==='glow'?shared.glow:surface):mat;
    }
    function mount(active=true){
      illuminate();
      ready=true;
      if(active&&(!request||blend.value>0))apply(true);
    }
    function compile(renderer){
      const sample=originals.keys().next().value;
      const probe=new T.InstancedMesh(sample.geometry,[surface,depth,shared.glow],1);
      probe.instanceColor=sample.instanceColor;
      const materials=compileCityLayer(T,renderer,probe,new T.PerspectiveCamera());
      probe.dispose();
      for(const m of optics.compile(renderer))materials.add(m);
      return cityCompilation(renderer,materials);
    }
    if(!request)mount();
    return {
      zone,optics,center,blend,tint,subject,viewer,mount,compile,apply,illuminate,
      get ready(){return ready},
      get mounted(){return mounted},
      dispose(){
        apply(false);
        for(const resource of [optics,surface,...rooms,calligraphy,volume])resource.dispose();
      }
    };
  }
  function nearest(zones,p){
    let best=Infinity;
    for(const zone of zones)best=Math.min(best,zone.distance(p));
    return best;
  }
  function follow(p,best=nearest(courts.keys(),p)){
    strength.value=1-T.MathUtils.smoothstep(best,78,109);
    for(const court of courts.values()){
      const {zone,blend,viewer,apply}=court;
      viewer.value.copy(p);
      const d=court.distance=zone.distance(p);
      blend.value=(1-T.MathUtils.smoothstep(d,78,109))*(1-T.MathUtils.smoothstep(d-best,26,56));
      apply(blend.value>0);
    }
  }
  function select(zones=[],entries,p,connectMaterial,keep){
    const best=nearest(zones,p);
    // Keep at most one unmounted court for a short reversal. Its meshes
    // must still belong to the same resident tiles. Never use a parked
    // lens, shadow root or focus when drawing another part of the city.
    function retire(court){
      if(court&&!linking.has(court))court.dispose();
    }
    if(parked&&(!p||parked.zone.distance(p)>keep)){
      retire(parked);parked=null;
    }
    for(const zone of zones){
      // A one-metre update margin covers the whole 78–109 m fade.
      const d=zone.distance(p);
      if(courts.has(zone)||d>110||d-best>67)continue;
      if(parked?.zone===zone){
        courts.set(zone,parked);parked=null;
        continue;
      }
      shared??=finishes();
      courts.set(zone,commission(zone,entries,connectMaterial));
    }
    for(const [zone,court] of courts){
      if(zones.includes(zone)&&zone.distance(p)-best<77)continue;
      if(p&&zone.distance(p)<=keep&&(!parked||zone.distance(p)<parked.zone.distance(p))){
        retire(parked);parked=court;court.apply(false);
      }else retire(court);
      courts.delete(zone);
    }
    releaseShared();
    follow(p,best);
  }
  function releaseShared(){
    if(courts.size<2){
      neighbour=null;
      haze?.dispose();haze=null;mist.value=null;
    }
    if(!courts.size&&!linking.size&&!parked){shared?.dispose();shared=null}
  }
  // Never draw a pending program or destroy it mid-link. A visitor may
  // leave and return to a new instance of the same court before this runs.
  function complete(){
    timer=0;
    let refresh=false;
    for(const court of linking){
      const active=courts.get(court.zone)===court;
      if((active||court===parked)&&!court.illuminate(4))continue;
      if(!court.done(active||court===parked))continue;
      linking.delete(court);
      court.done=null;
      if(active||court===parked){court.mount(active);refresh||=active}
      else court.dispose();
    }
    releaseShared();
    if(linking.size)timer=setTimeout(complete,32);
    if(refresh)request();
  }
  function closer(a,b){
    return !b||a.distance<b.distance||a.distance===b.distance&&a.zone.base.name<b.zone.base.name;
  }
  function warm(renderer){
    let first=null;
    neighbour=null;weight.value=0;
    for(const court of courts.values()){
      if(!court.blend.value)continue;
      if(!court.ready&&!linking.has(court)){
        if(renderer.extensions.has('KHR_parallel_shader_compile')){
          // A neighbouring court at the outer edge of the blend can
          // contribute less than one display level. Wait until it matters.
          if(court.blend.value<1/255)continue;
          court.done=court.compile(renderer);
          linking.add(court);
          if(!timer)timer=setTimeout(complete,16);
        }else court.mount();
      }
      if(!court.ready)continue;
      if(closer(court,first)){neighbour=first;first=court}
      else if(closer(court,neighbour))neighbour=court;
    }
    // Position determines the result, even after a reversal. Interpolate
    // the two light fields up to equal contributions at the bisector.
    lens=first?.optics;
    if(neighbour){
      const gap=neighbour.distance-first.distance;
      weight.value=.5*(1-T.MathUtils.smoothstep(gap,0,20))*neighbour.blend.value/first.blend.value;
      if(weight.value>0)otherTint.value.copy(neighbour.tint);
      else neighbour=null;
    }
    if(!lens)strength.value=0;
  }
  return {
    select,strength,follow,warm,
    get hasLens(){return !!lens},
    get warming(){
      for(const court of courts.values())if(court.blend.value&&linking.has(court))return true;
      return false;
    },
    prepareShadows(renderer,scene){
      warm(renderer);
      for(const {optics,mounted} of courts.values())if(mounted)optics.prepareShadows(renderer,scene);
    },
    begin(renderer,scene,camera,moving,level,mirror,sample){
      warm(renderer);
      // The same shoreline should reflect the same roof after a drag.
      const w=lens?736:384;
      if(mirror.width!==w)mirror.setSize(w,w*9/16);
      for(const {optics,mounted} of courts.values())if(mounted&&optics!==lens)optics.prepareShadows(renderer,scene);
      return lens?.begin(renderer,scene,camera,moving,level,mirror,sample);
    },
    finish(renderer,sample){return lens?.finish(renderer,sample)},
    dispose(){
      if(timer)clearTimeout(timer);
      for(const court of linking)if(courts.get(court.zone)!==court)court.dispose();
      linking.clear();
      select();
    }
  };
}

function cityNightMaterial(T,uniforms,noise,local,modes){
  const {sunwell}=local;
  // Each court owns one program. Keep its real mix of materials, including
  // every instance in a batch even when the current camera hides some.
  const uses=(...ids)=>ids.some(id=>modes.has(id));
  const condition=ids=>ids.filter(id=>modes.has(id)).map(id=>'mode=='+id+'.').join('||');
  function finish(ids,body){
    const test=condition(ids);
    return test?'else if('+test+'){'+body+'}':'';
  }
  const crystal=condition([23,39,44]);
  const lamps=uniforms.lightCount.value>0;
  const localFinish=local.finish?.()??'';
  const labelWidth=local.print?1024/uniforms.calligraphy.value.image.width:1;
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms,defines:sunwell?{SUNWELL:1}:{},
    vertexShader:`
      attribute float kind;
      varying vec3 P,n,paint;
      varying vec2 st,joinery;
      flat varying vec3 size,centre;
      flat varying float mode,seed;
      void main(){
        vec4 point=instanceMatrix*vec4(position,1.);
        mat3 b=mat3(instanceMatrix);
        vec3 lengths=vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]));
        n=normalize(b*(normal/max(lengths,vec3(.000001))));
        P=point.xyz;paint=instanceColor;size=sqrt(lengths);mode=kind;st=uv;
        centre=instanceMatrix[3].xyz;
        seed=fract(dot(centre,vec3(.1681,.368,.3816)));
        vec3 v=position*size;
        vec3 side=abs(normal);
        if(side.y>max(side.x,side.z)){
          joinery=size.x>=size.z?v.xz:v.zx;
        }else{
          bool front=side.z>=side.x;
          joinery=front?v.xy:v.zy;
          if(size.y>(front?size.x:size.z))joinery=joinery.yx;
        }
        // Spun vessels keep a continuous horizontal grain across every
        // quadrant, including the transition into the flared shoulder.
        if(mode==33.)joinery=vec2(uv.x*5.186*size.x,v.y);
        // Decay and cracks follow the grain around round pier timbers.
        if(mode==36.&&side.y<.92)joinery=vec2(v.y,uv.x*3.14159*size.x);
        if(mode==52.)joinery=v.xy;
        if(mode==55.)joinery=v.xz;
        if(mode==73.)joinery=v.xz;
        if(mode==86.)joinery=vec2(v.x+.46*v.z,v.y+.38*v.z);
        if(mode==60.){
          if(side.y>.89){joinery=v.xz;st.x+=2.;}
          else joinery=vec2(uv.x*3.14159*size.x,v.y);
        }
        if(mode==2.)st.x*=clamp(floor(.5+max(size.x,size.z)/max(2.73,1.769*size.y)),1.,8.);
        gl_Position=projectionMatrix*viewMatrix*point;
      }`,
    fragmentShader:noise+districtFinish+finishShader+`
      uniform sampler2D panes,tileMap,ornament,calligraphy;
      uniform highp sampler3D field;
      uniform highp sampler2DArray marketMaps;
      uniform vec3 minPoint,span,moonLight,rimLight;
      uniform mat4 moonSpace,keySpace;
      uniform highp sampler2DShadow moonMap,keyMap,courtShadow;
      uniform mat4 courtSpace;
      uniform vec4 courtLamp,pinLights[24],benches[3],cores[2];
      uniform int lightCount;
      uniform float districtBlend;
      varying vec3 P,n,paint;
      varying vec2 st,joinery;
      flat varying vec3 size,centre;
      flat varying float mode,seed;
      float sat(float v){return clamp(v,0.,1.);}
      float sq(float v){return v*v;}
      float fifth(float v){return sq(sq(v))*v;}
      ${buildingBRDF}
      ${local.patterns??''}
      ${sunwell?`
      ${hongluOpenSky}
      ${hongluCastFinish}
      ${hongluSideShade}
      `:''}
      uniform highp samplerCube roomA,roomB,roomC,roomD;
      uniform vec4 anchorA,anchorB,anchorC,anchorD;
      // The lanterns reflected in a cup must move across the glaze when
      // the viewer takes a step. Parallax-correct inside a local box and
      // gently return to the distant direction outside its walls.
      vec3 fetchRoom(highp samplerCube tex,vec4 anchor,vec3 ray,float mip){
        vec3 d=(P-anchor.xyz)/anchor.w;
        float reach=max(max(abs(d.x),abs(d.y)),abs(d.z));
        vec3 side=(sign(ray)-d)/mix(ray,vec3(.0001),lessThan(abs(ray),vec3(.0001)));
        float t=min(min(side.x,side.y),side.z);
        vec3 corrected=mix(d+ray*max(.1,t),ray,smoothstep(.41,.953,reach));
        vec3 colour=textureLod(tex,corrected,mip).rgb;
        return 4.*colour*colour;
      }
      vec3 districtReflection(vec3 broad,vec3 ray,float rough,float amount){
        if(amount<=.003)return broad;
        vec4 distanceToRoom=vec4(distance(P,anchorA.xyz),distance(P,anchorB.xyz),
          distance(P,anchorC.xyz),distance(P,anchorD.xyz));
        vec4 radii=vec4(anchorA.w,anchorB.w,anchorC.w,anchorD.w);
        float nearest=min(min(distanceToRoom.x,distanceToRoom.y),min(distanceToRoom.z,distanceToRoom.w));
        vec4 blend=1.-smoothstep(vec4(0.),radii*.61,distanceToRoom-nearest);
        blend/=dot(blend,vec4(1.));
        float local=dot(blend,1.-smoothstep(radii*1.19,radii*3.2,distanceToRoom));
        if(local<.01)return broad;
        float mip=clamp(rough*5.81-.91,0.,4.);
        vec3 glow=vec3(0.);
        if(blend.x>.001)glow+=blend.x*fetchRoom(roomA,anchorA,ray,mip);
        if(blend.y>.001)glow+=blend.y*fetchRoom(roomB,anchorB,ray,mip);
        if(blend.z>.001)glow+=blend.z*fetchRoom(roomC,anchorC,ray,mip);
        if(blend.w>.001)glow+=blend.w*fetchRoom(roomD,anchorD,ray,mip);
        return mix(broad,glow*1.354,min(.789,amount*local));
      }
      float cover(highp sampler2DShadow tex,mat4 lightSpace,vec3 point,float r){
        vec3 t=(lightSpace*vec4(point,1.)).xyz;
        #ifdef SUNWELL
        // The two high galleries cast broad, crossing shadows onto the
        // paving. Move each depth comparison along the receiving plane so
        // a wider kernel does not introduce diagonal self-shadow stripes.
        vec3 plane=cross(dFdx(t),dFdy(t));
        #endif
        if(any(lessThan(t,vec3(0.)))||any(greaterThan(t,vec3(1.))))return 1.;
        t.z-=.000118;
        vec3 u=vec3(1.,0.,0.),w=vec3(0.,1.,0.);
        #ifdef SUNWELL
        if(abs(plane.z)>1.e-13){
          vec2 slope=clamp(-plane.xy/plane.z,vec2(-1.85),vec2(1.85));
          u.z=slope.x;
          w.z=slope.y;
          // The depth sampler bilinearly compares four neighbouring
          // texels before filtering. Account for their footprints too.
          t.z-=r*max(0.,.553*length(slope)-.129);
        }
        #endif
        float v=textureLod(tex,t,0.);
        if(cameraPosition.y<0.)return v;
        #ifdef SUNWELL
        if(mode==16.&&abs(n.y)>.94&&P.y<3.4){
          float width=.0039*(1.-.47*smoothstep(1.5,3.4,P.y));
          // Zero gradients keep this single-level shadow comparison
          // independent of neighbouring fragments inside the branch.
          for(int i=0;i<6;i++){
            float angle=2.39996*float(i);
            vec3 offset=(u*cos(angle)+w*sin(angle))*sqrt((float(i)+.5)/6.)*width;
            v+=textureGrad(tex,t+offset,vec2(0.),vec2(0.))+textureGrad(tex,t-offset,vec2(0.),vec2(0.));
          }
          return v/13.;
        }
        #endif
        v+=textureLod(tex,t+(.52*u-.31*w)*r,0.);
        v+=textureLod(tex,t-(.62*u+.47*w)*r,0.);
        v+=textureLod(tex,t+(.22*u+.7*w)*r,0.);
        return v*.25;
      }
      vec3 relief(vec3 N,vec2 t,vec2 slope){
        vec3 x=dFdx(P),y=dFdy(P);
        vec2 du=dFdx(t),dv=dFdy(t);
        float orientation=sign(du.x*dv.y-du.y*dv.x);
        vec3 u=x*dv.y-y*du.y,v=y*du.x-x*dv.x;
        u*=inversesqrt(max(dot(u,u),1.e-18));
        v*=inversesqrt(max(dot(v,v),1.e-18));
        return normalize(N+orientation*(u*slope.x+v*slope.y));
      }
      // Coordinates follow the long grain of the actual rotated member.
      // The weathering layer only shows raw timber through breaks in paint.
      void timberFinish(float detail, inout vec3 c, inout vec3 N, inout float rough){
        vec2 uv=joinery+vec2(1.87,3.97)*seed;
        vec2 growth=uv*vec2(.517,.828);
        vec4 tree=texture(marketMaps,vec3(growth,1.));
        vec2 rb=texture(marketMaps,vec3(growth,5.)).ba;
        vec4 paintFilm=texture(marketMaps,vec3(uv*vec2(.476,.938),2.));
        vec3 bark=vec3(rb.x,tree.r,rb.y);
        vec3 grain=clamp(bark/vec3(.365,.165,.094),.3,1.8);
        float streak=noise(uv*vec2(.75,12.9)+seed*24.);
        float rub=smoothstep(.241,.529,paintFilm.r+.15*streak-.075);
        float chip=smoothstep(.41,.542,paintFilm.r+.081*streak-.042);
        float wear=.043+.163*rub+.581*chip;
        vec3 raw=bark*bark*vec3(1.08,1.27,1.43)+vec3(.04,.023,.014);
        vec3 dye=c*mix(vec3(1.),grain*grain,.471+.174*wear);
        // Strong red lead fades toward brown. Recessed raw grain is
        // diffuse, very different from the remaining strips of lacquer.
        dye=mix(dye,vec3(dot(dye,vec3(.38,.48,.14))),.081+.086*rub);
        c=mix(c,mix(dye,raw,wear)*(.674+.309*streak),detail);
        rough=mix(.58,clamp(.075+.704*tree.g+.165*rub+.09*chip,.339,.863),detail);
        vec2 slope=(tree.ba-.498)*8.428+(paintFilm.ba-.502)*(1.42+1.622*rub);
        N=relief(N,uv,clamp(slope,vec2(-.517),vec2(.517))*detail);
      }
      // Quayside oak. The grain and shakes stay local to the sawn plank.
      // Wet areas cross the boards and catch the sky and lamps at grazing
      // angles. Sapwood on the sides of a piling stays fibrous above water.
      ${uses(35,36)?`
      void quayTimber(float detail,float age,float fine,inout vec3 c,inout vec3 N,inout float rough){
        vec2 uv=joinery+vec2(3.751,7.391)*seed;
        vec2 t=uv*vec2(.431,.871);
        vec4 oak=texture(marketMaps,vec3(t,1.));
        vec2 rb=texture(marketMaps,vec3(t,5.)).ba;
        vec4 scuff=texture(marketMaps,vec3(t*vec2(.95,1.38),2.));
        vec3 colour=vec3(rb.r,oak.r,rb.g);
        float cut=clamp(1.64*scuff.r+.371*fine,0.,1.);
        float years=smoothstep(.34,.718,age+.069*seed);
        float opening=clamp(2.173*(oak.r-.129),-.19,.53);
        float face=max(N.y,0.);
        float knot=noise(uv*vec2(.591,12.414)+seed*24.);
        vec3 heart=colour*colour*vec3(1.16,2.224,2.593)+vec3(.013,.008,.006);
        vec3 grey=vec3(.166,.137,.102)*(.47+.711*cut+opening);
        float soften=.31*years+.231*cut;
        c=mix(c,mix(heart,grey,soften)*(.421+1.849*c)*(.72+.391*knot),detail);
        float salt=noise(P.xz*.69+P.y*.271);
        float wet=smoothstep(.393,.578,.71*salt+.298*age+.085*(fine-.5)-.058*cut)*face;
        float tide=1.-smoothstep(.219,.94,P.y+.158*(fine-.5)+.351*(age-.5));
        wet=max(tide,wet);
        c*=mix(vec3(1.),vec3(.31,.413,.476),wet);
        c*=.886+.215*fine;
        rough=clamp(.27+.622*oak.g+.162*cut-.57*wet,.156,.884);
        vec2 slope=(oak.ba-.498)*10.74+(scuff.ba-.503)*2.137;
        slope*=detail*(1.-.645*wet);
        N=relief(N,uv,clamp(slope,vec2(-.508),vec2(.508)));
      }
      `:''}
      // Brass is burnished on the proud edges and dark in the etched cuts.
      // Oxygen and moisture turn the pits into a diffuse verdigris.
      void foundryFinish(float age,float grain,float detail, inout vec3 c,
                         inout vec3 N, inout float rough, inout float metal){
        vec2 uv=joinery+vec2(.14,.79)*seed;
        vec4 casting=texture(buildingMaps,vec3(uv*1.19,BRASS))-.502;
        float pits=casting.g-.608*casting.r;
        float marks=noise(uv*vec2(7.96,47.)+age*1.147);
        float patina=smoothstep(.533,.81,.71*age+.16*grain+.181*marks+.94*pits);
        float rub=smoothstep(.248,.636,.7*marks+.173*grain+casting.r-.423*pits);
        c*=max(.21,1.+1.68*casting.r)*(.613+.472*age+.238*marks);
        vec3 oxide=mix(vec3(.04,.036,.029),vec3(.024,.103,.079),patina);
        c=mix(c,oxide,patina*.774);
        rough=clamp(.423+.137*marks+.62*pits+.211*patina-.191*rub,.213,.859);
        metal=.933-.588*patina;
        N=relief(N,uv,(casting.ba*.26+vec2(.021,-.023)*(marks-.5))*detail);
      }
      ${uses(16,avenuePaint.approach)?`
      void pavingFinish(float detail,float age,float grain, inout vec3 c,
                        inout vec3 N, inout float rough){
        vec2 uv=P.xz;
        vec2 paving=uv/vec2(3.942,3.719);
        vec4 stone=texture(marketMaps,vec3(paving,0.));
        vec2 rb=texture(marketMaps,vec3(paving,5.)).rg;
        vec3 scan=vec3(rb.x,stone.r,rb.y);
        vec3 tint=clamp((scan-vec3(.392,.338,.294))*2.614+.926,.24,1.63);
        vec2 row=paving*vec2(3.,4.);
        // The four courses of the scanned slab have staggered joints.
        vec2 pixel=fwidth(row);
        row.y+=.028;
        row.x-=vec4(.129,.313,.826,.354)[int(mod(floor(row.y),4.))];
        float variation=hash(floor(row));
        vec2 margin=abs(fract(row+.012*(grain-.5))-.5);
        vec2 edge=smoothstep(vec2(.47,.469)-pixel*.163,vec2(.498)+pixel*.184,margin)*
          (1.-smoothstep(vec2(.093),vec2(.417),pixel));
        float joint=max(edge.x,edge.y);
        float dirt=noise(uv*vec2(3.412,4.99)+age*.511);
        float wet=smoothstep(.369,.659,clouds(uv*vec2(.368,.718))+.168*age-.073);
        c*=mix(vec3(1.),tint*tint,detail*.739)*(.756+.329*variation+.161*grain);
        c*=mix(vec3(1.),vec3(.482,.542,.608),wet)*(.922+.131*dirt-.593*joint);
        rough=clamp(.889*stone.g-.087*dirt-.426*wet+.163*joint,.179,.968);
        N=relief(N,paving,(stone.ba-.498)*3.937*detail);
      }
      `:''}
      ${uses(42)?tasselFinish:''}
      ${hongluLettering+cityWeave}
      ${crystal?cityCrystal:''}
      ${uses(27,37)?`
      vec3 textile(vec3 c,vec2 uv,float fabric,float detail,inout vec3 N,inout float rough){
        vec4 yarn=texture(marketMaps,vec3(uv,fabric));
        float pile=clamp(.964+2.77*(yarn.g-.733)+.316*(yarn.r-.63),.336,1.38);
        rough=clamp(yarn.g+.041,.542,.926);
        N=relief(N,uv,(yarn.ba-.5)*3.01*detail);
        return c*mix(1.,pile,detail);
      }
      `:''}
      ${lamps?`
      // Only the eight fixtures over this table can produce sharp
      // reflections. More distant lamps are in the diffuse light field.
      vec3 highlights(int offset,vec3 V,vec3 N,vec3 R,vec3 k,vec3 f0,float rough,bool woodTop,bool crystal){
        vec3 sheen=vec3(0.);
        float soak=1.-smoothstep(.282,.748,rough);
        for(int i=0;i<lightCount;i++){
          vec4 lamp=pinLights[offset+i];
          vec3 d=lamp.xyz-P;
          float r=dot(d,d);
          float power=lamp.w*lamp.w*(1.-smoothstep(18.,104.,r))/(r+.68);
          if(power>0.){
            vec3 L=d*inversesqrt(max(.001,r));
            float size2=lamp.w*lamp.w/(r+.85);
            vec3 spec=brdf(L,V,N,k*(woodTop?.121:.337),f0,max(.244,rough));
            float softness=.009+size2*.161+.134*rough*rough;
            float core=exp2((dot(R,L)-1.)/softness*1.91);
            float pool=core*soak*(.119+.664*fifth(1.-sat(dot(V,N))));
            if(woodTop)sheen+=spec*power*3.47+vec3(pool)*smoothstep(0.,.034,power);
            else if(crystal){
              // Resolve the elongated lantern and its dark ribs in a
              // polished stone. Integrate to a soft spot as it recedes.
              vec3 miss=(R-L)*inversesqrt(size2);
              float blur=.15+3.7*rough*rough;
              float wick=1.-smoothstep(.51-blur,.51+blur,length(miss*vec3(1.,.61,1.)));
              float bars=.843+.157*cos(23.*dot(miss.xz,vec2(-L.z,L.x)));
              float spot=exp2((dot(R,L)-1.)/(.001+.115*size2+.026*rough*rough));
              sheen+=spec*power*2.6+(1.42*wick*bars+.244*spot)*smoothstep(.0,.012,power);
            }
            else{
              float spot=exp2((dot(R,L)-1.)/(.003+size2*.094+.035*rough*rough));
              sheen+=spec*power*4.418+spot*smoothstep(0.,.031,power)*sqrt(f0)*1.529;
            }
          }
        }
        return sheen*vec3(1.,.516,.245);
      }
      `:''}
      ${sunwell?`
      // Integrate light in a patch of dust between the viewer and the
      // first visible surface. A post in front of the shaft stays dark.
      float atriumDust(vec3 center,vec3 falloff,vec3 V,float dist){
        vec3 q=(P-center)*falloff;
        vec3 drift=V*falloff;
        float t=-dot(q,drift)/max(.00001,dot(drift,drift));
        vec3 axis=q+drift*clamp(t,0.,dist);
        float path=smoothstep(-8.,10.,t)*(1.-smoothstep(dist-11.,dist+4.,t));
        return exp2(-1.691*dot(axis,axis))*path;
      }
      `:''}
      vec3 radiance(vec3 base,vec3 N,vec3 V,float rough,float metal,float dist){
        bool crystal=${crystal||'false'};
        bool glaze=crystal||mode==15.||mode==56.||mode>=24.&&mode<=26.;
        vec3 k=base*(1.-metal*.941),f0=mix(vec3(crystal?.061:glaze?.047:.032),base,metal);
        vec3 b=P+normalize(n)*sign(dot(n,V))*.073;
        float moon=cover(moonMap,moonSpace,b,.00082);
        float rim=cover(keyMap,keySpace,b,.00121);
        float open=.221+.528*moon+.251*rim;
        float rise=smoothstep(-.7,.94,N.y);
        vec3 env=mix(vec3(.046,.028,.021),vec3(.129,.192,.303),rise);
        vec3 c=k*env*open;
        // Cool light returned by the open water reaches sheltered verticals.
        c+=k*vec3(.053,.074,.122)*(1.-abs(N.y))*(1.-.68*moon);
        vec3 R=reflect(-V,N);
        vec3 reflected=mix(vec3(.126,.071,.041),vec3(.193,.32,.516),smoothstep(-.41,.7,R.y));
        float clarity=1.-smoothstep(.231,.764,rough);
        // A softened reflection in the canal has no resolvable second bounce.
        vec3 room=cameraPosition.y<0.?reflected:
          districtReflection(reflected,R,rough,.922*clarity*(1.-smoothstep(31.,119.,dist)));
        vec3 F=mix(f0,vec3(1.),fifth(1.-sat(dot(V,N)))*(.053+clarity*.63));
        c+=F*room*(.119+.881*clarity)*(.346+.654*open);
        ${sunwell?`
        // Natural skylight on the outer square, with a warm sun and
        // late reflected light on the underside of timber galleries.
        vec2 outside=openSky(P);
        float reach=max(outside.x,outside.y);
        if(reach>.001){
          float archRoof=1.-smoothstep(12.8,19.2,P.y);
          vec2 westStand=abs(P.xz-vec2(-187.,175.));
          float lee=(1.-smoothstep(1.,6.1,westStand.x))*(1.-smoothstep(23.,30.,westStand.y));
          float shade=1.-.719*lee*archRoof;
          float zenith=.22+.78*smoothstep(-.57,.972,N.y);
          vec3 veil=mix(vec3(.913,.753,.657),vec3(.526,.764,.977),zenith);
          vec3 bounce=(.79*k+.234*F)*(.68+.52*zenith)*(.447+.553*open)*veil;
          vec3 diff=brdf(moonLight,V,N,k,f0,max(.288,rough));
          vec3 side=brdf(rimLight,V,N,k,f0,max(.333,rough));
          vec3 skylit=F*vec3(.79,.881,1.03)*smoothstep(-.037,.773,R.y)*clarity;
          float slab=.877-.477*max(0.,N.y);
          c+=reach*shade*(.78*bounce+skylit*(.294+.424*open)+
            diff*vec3(2.468,1.826,1.223)*moon*slab+
            side*vec3(.781,.703,.643)*rim);
          c+=k*vec3(.219,.152,.103)*reach*max(0.,-N.y);
        }
        // The shaft comes through the gap above the east bird. A clear
        // core falls on the raised work, with a much softer outer edge on
        // the stretched hide. Project along the same ray as the shadow map.
        vec2 opening=(P.xz-vec2(-242.4,119.35)-(P.y-18.)*moonLight.xz/moonLight.y)*vec2(.062,.081);
        float sunR=dot(opening,opening);
        float well=1.-smoothstep(.032,.817,sunR);
        float shaft=1.-smoothstep(.006,.553,sunR);
        vec3 sun=mix(vec3(.107,.139,.205),vec3(3.536,2.974,2.348),shaft);
        c+=brdf(moonLight,V,N,k,f0,max(.217,rough))*sun*moon;
        // The secondary drum close to the east pier sits deep inside its
        // shade. Cool reflected light still picks out the metal lip.
        vec3 eastPier=(P-vec3(-234.,6.,130.))*vec3(.167,.145,.283);
        float shelter=1.-smoothstep(.297,1.167,dot(eastPier,eastPier));
        c*=1.-.591*shelter;
        c+=(k+F*.094)*vec3(.194,.173,.152)*well*(.39+.61*open);
        // Project the reflection onto a rectangular opening in the roof.
        // As roughness increases the opening broadens and loses intensity.
        float sky=0.;
        if(R.y>.13){
          float blur=.082+rough*rough*.917;
          float lightHeight=max(3.,38.-P.y);
          vec2 litRoof=abs((P.xz-vec2(-251.,137.))/lightHeight*R.y+R.xz);
          vec2 slot=R.y*vec2(12.6,16.81)/lightHeight;
          vec2 window=1.-smoothstep(-vec2(blur),vec2(blur),litRoof-slot);
          sky=window.x*window.y*smoothstep(.13,.68,R.y);
        }
        c+=F*vec3(2.681,2.801,3.052)*sky*(.106+.894*clarity)*(.069+well)*(.18+.82*open);
        // Reflections from the illuminated court make narrow, travelling
        // highlights on curved surfaces. Dust and oxide break their edges.
        float floorBounce=1.-smoothstep(6.,18.,P.y);
        if(well>0.&&clarity>0.){
          float porch=smoothstep(.41,.83,-R.y)*smoothstep(-.38,.16,R.z);
          float apronFlash=exp2(-sq(.46*R.x-.179+R.z)*(.93+7.*clarity));
          c+=F*vec3(2.543,1.752,.877)*well*floorBounce*porch*(.19+.81*apronFlash)*clarity;
          vec3 warmDoor=normalize(vec3(-.27,-.118,1.));
          float glazeSpot=exp2((dot(R,warmDoor)-1.)/(.0038+.032*rough*rough));
          c+=sqrt(f0)*vec3(2.369,1.821,1.062)*glazeSpot*clarity*well;
        }
        // Skylight reflected off the high gallery fades towards the
        // recessed desks. This second bounce is cool on the shaded wall.
        vec2 wellPlan=(P.xz-vec2(-247.,121.))*vec2(.028,.029);
        float court=1.-smoothstep(.63,1.32,dot(wellPlan,wellPlan));
        c+=(.56*k+.292*F)*vec3(.751,.814,.923)*court*smoothstep(13.,44.,P.y)*(.521+.479*open);
        // At the height of the upper gallery the sunlit rail opposite
        // becomes visible over the eaves. A broad reflection brings out
        // the small bevels in the bronze without lighting the recesses.
        vec2 upperWell=(P.xz-vec2(-250.4,121.))*vec2(.088,.102);
        float upper=smoothstep(21.,30.,P.y)*(1.-smoothstep(.23,1.19,dot(upperWell,upperWell)));
        // The two open galleries overlook the same courtyard. The eaves
        // screen the lower tier from the sun, but not from the bright
        // opposite arcade. Reflections turn inward on either side.
        vec2 tiers=(vec2(abs(P.x+252.),P.z)-vec2(17.8,129.2))*vec2(.153,.174);
        float balcony=smoothstep(8.7,13.2,P.y)*(1.-smoothstep(17.6,23.3,P.y))
          *(1.-smoothstep(.084,1.176,dot(tiers,tiers)));
        if(balcony>.001){
          vec3 gallery=normalize(vec3(-252.-P.x,13.,143.-P.z));
          float band=exp2((dot(R,gallery)-1.)/(.019+.116*rough*rough));
          float edge=smoothstep(.11,.85,R.y)*smoothstep(-.4,.47,dot(gallery.xz,R.xz));
          c+=(brdf(gallery,V,N,k,f0,max(.386,rough))*vec3(2.176,1.701,1.352)
            +F*(vec3(1.988,1.737,1.21)*band+vec3(.936,1.143,1.452)*edge)*clarity)
            *balcony*(.581+.419*open);
        }
        if(upper>.001){
          vec3 rail=normalize(vec3(.863,.488,.511));
          float strip=exp2(-sq(dot(R,vec3(-.431,.892,-.106)))/(.009+.132*rough*rough));
          strip*=smoothstep(.12,.89,dot(rail,R));
          c+=(brdf(rail,V,N,k,f0,max(.348,rough))*vec3(1.416,1.131,.867)
            +F*vec3(1.54,1.249,.909)*clarity*strip)*upper*(.363+.637*open);
        }
        // Reflected daylight from the pale paving below the opening.
        // It spills towards the steps and stops at the gallery walls.
        vec2 apron=(P.xz-vec2(-251.,130.))*vec2(.043,.086);
        float spill=(1.-smoothstep(.026,1.34,dot(apron,apron)))*(1.-smoothstep(3.,12.,P.y));
        c+=(k+.213*F)*vec3(.561,.421,.292)*spill*(.74+.26*N.y);
        vec2 courtSide=(P.xz-vec2(-251.,136.))*vec2(.028,.029);
        float paving=(1.-smoothstep(.153,1.026,dot(courtSide,courtSide)))*(1.-smoothstep(2.,4.,P.y));
        c+=k*vec3(.119,.105,.116)*paving*max(0.,N.y)*(1.09-.61*open);
        float bounced=(1.-smoothstep(.496,1.458,dot(courtSide,courtSide)))*smoothstep(3.,13.,P.y);
        c+=(k+.34*F)*vec3(.144,.147,.186)*bounced*(1.-abs(N.y)*.615);
        float east=smoothstep(-262.,-228.,P.x)*(1.-smoothstep(-223.,-205.,P.x));
        float landing=smoothstep(121.,143.,P.z)*(1.-smoothstep(174.,192.,P.z));
        c+=(k+.249*F)*vec3(.822,.778,.721)*east*landing*smoothstep(3.,32.,P.y);
        // The east stair sees the sky across the well. Its projecting
        // nosing catches the light, the riser below remains shaded.
        vec3 skylight=normalize(vec3(-.62,.72,-.34));
        float stepLight=east*landing*smoothstep(2.,16.,P.y)*(1.-smoothstep(31.,48.,P.y));
        if(stepLight>0.)c+=brdf(skylight,V,N,k,f0,max(.462,rough))*vec3(.813,.876,.988)*stepLight;
        // Daylight picks up the green glaze and raised leaf on the eaves.
        // Modulate the existing material response so the shadowed spans
        // of timber and the red lacquer keep their subdued colour.
        float day=max(court,east*landing)*smoothstep(1.8,12.,P.y)*(.32+.68*open);
        float edgeSun=smoothstep(-.21,.82,dot(N,skylight));
        float jade=smoothstep(.046,.164,paint.g-paint.r);
        c+=(k+.514*F)*vec3(.074,.657,.502)*jade*day*(.344+1.348*edgeSun);
        if(mode==-4.||mode==69.||mode==78.){
          float leaf=smoothstep(.192,.41,paint.r-paint.b)*metal;
          float gleam=(.28+.72*clarity)*(.17+.83*smoothstep(-.21,.83,R.y));
          c+=F*vec3(3.22,2.36,1.049)*leaf*day*gleam*(.292+.708*edgeSun);
        }else if(mode==43.){
          // Transmitted light on the pale tails under the upper windows.
          c+=k*vec3(.882,.683,.402)*day*smoothstep(.51,.86,min(paint.r,paint.g));
        }
        // The high windows spill diffuse daylight onto the projecting
        // timber and the pale face of the drum. Keep the eaves in shade.
        vec2 lanternBay=(P.xz-vec2(-231.,141.))*vec2(.068,.061);
        float lanternSky=(1.-smoothstep(.128,1.46,dot(lanternBay,lanternBay)))*smoothstep(17.,39.,P.y);
        vec3 portalLight=normalize(vec3(-.303,.228,.926));
        if(lanternSky>0.)c+=(brdf(portalLight,V,N,k,f0,max(.38,rough))*vec3(4.883,4.109,3.288)
           +(.333*k+.104*F)*vec3(.84,.924,1.12))*lanternSky*(.267+.733*open);
        // The face of the hip turned towards the open well reflects the
        // sky. Keep the return towards the little lantern tower in shade.
        float highSky=lanternSky*smoothstep(40.,51.,P.y)*smoothstep(.17,.84,-N.x);
        c+=(k+.164*F)*vec3(1.942,2.508,2.713)*highSky;
        vec2 atrium=(P.xz-vec2(-253.,121.))*vec2(.065,.104);
        float returnLight=(1.-smoothstep(.063,1.67,dot(atrium,atrium)))*smoothstep(4.,19.,P.y);
        c+=k*vec3(.747,.632,.591)*returnLight*(.267+.733*sat(dot(N,portalLight)));
        // The reflection of the east window moves across the convex
        // hide. A rough or scuffed surface sees a much broader window.
        float lintelSun=returnLight*smoothstep(.16,.965,N.z);
        float eastWindow=exp2((dot(R,normalize(vec3(.349,.236,.91)))-1.)/(.018+.058*rough*rough));
        c+=(k*vec3(.281,.161,.089)+F*vec3(2.386,1.721,.891)*eastWindow*(.491+.509*clarity))*lintelSun;
        // Daylight enters through the south aisle and is reflected by
        // its stone screen. The eastern return catches it edge-on.
        vec2 aisle=abs(P.xz-vec2(-249.,158.))*vec2(.022,.034);
        float lowFill=(1.-smoothstep(.641,1.161,max(aisle.x,aisle.y)))*(1.-smoothstep(7.,31.,P.y));
        vec3 entryLight=normalize(vec3(-.385,.326,.864));
        float sideWall=smoothstep(159.,165.,P.z)*smoothstep(-231.,-222.,P.x);
        c+=(k*vec3(.327,.344,.437)+F*vec3(.086,.077,.1))*
          lowFill*(.179+.821*open)*(.524+.476*max(0.,N.y));
        if(lowFill>0.)c+=brdf(entryLight,V,N,k,f0,max(.499,rough))*vec3(1.043,.883,.826)*
          lowFill*(.164+sideWall*2.82);
        // A sunlit landing returns a little warm light onto the steps.
        vec3 soffit=(P-vec3(-227.,10.8,156.))*vec3(.109,.122,.083);
        float stepBounce=exp2(-dot(soffit,soffit));
        c+=(.558*k+.164*F)*vec3(.789,.796,.911)*stepBounce;
        // Pick out the raised edges above the high blind windows. The
        // recesses remain cool and the gilded window surrounds stay warm.
        float northFace=(1.-smoothstep(110.,125.,P.z))*smoothstep(21.,55.,P.y)*
          (1.-smoothstep(27.,43.,abs(P.x+252.)));
        c+=northFace*(k+.343*F)*vec3(2.261,2.376,2.503)*(.169+.831*open);
        vec3 clearWest=(P-vec3(-270.8,21.5,125.6))*vec3(.099,.046,.082);
        float openWest=exp2(-dot(clearWest,clearWest));
        c+=(k+.276*F)*openWest*vec3(.745,.682,.619)*(.226+.774*open);
        // Light transmitted through the roll of pale paper over the
        // record booth. It fades above the gallery and below the canopy.
        vec3 windowBay=(P-vec3(-273.1,11.58,164.26))*vec3(.293,.373,.289);
        float clerestory=exp2(-dot(windowBay,windowBay));
        c+=(k+.18*F)*vec3(1.464,1.512,1.683)*clerestory;
        // Light reflected from the white paving under the western arch
        // strikes the small western membrane, with the east one sheltered.
        vec3 pier=P-vec3(-267.89,8.921,130.52);
        vec3 footprint=(pier-vec3(.181,1.,.518)*pier.y)*vec3(.176,0.,.213);
        float pour=(1.-smoothstep(.05,1.027,dot(footprint,footprint)))*(1.-smoothstep(7.,19.,abs(pier.y)));
        vec3 glass=normalize(vec3(.242,.666,.704));
        if(pour>0.)c+=(brdf(glass,V,N,k,f0,max(.253,rough))+.18*F)*pour*vec3(.961,.782,.52);
        // An oblique strip of reflected sunlight skims the feather lips.
        // The highlight follows the casting and strengthens at grazing angles.
        float returnRay=exp2(-sq(2.07*R.x+R.y*.31+.244)*2.617);
        float bounceWidth=1.-smoothstep(.16,.569,rough);
        float gilt=metal*max(0.,base.r-base.b);
        c+=F*vec3(6.771,5.17,2.721)*returnRay*bounceWidth*gilt*well*floorBounce;
        // Short, soft radiance from the stone at the foot of the stairs.
        vec3 ground=P-vec3(-251.,2.88,127.507);
        ground*=vec3(.093,.113,.129);
        float stepPool=1.-smoothstep(.032,1.065,dot(ground,ground));
        c+=(k+.336*F)*vec3(.873,.634,.426)*stepPool*(.612+.388*N.y);
        rim*=1.-.63*paving;
        `:`
        c+=brdf(moonLight,V,N,k,f0,rough)*vec3(.361,.507,.723)*moon;
        `}
        c+=brdf(rimLight,V,N,k,f0,max(.29,rough))*vec3(.749,.418,.206)*rim;
        vec3 coord=(P-minPoint)/span;
        vec4 power=texture(field,coord);
        if(power.a>.001&&all(greaterThan(coord,vec3(0.)))&&all(lessThan(coord,vec3(1.)))){
          vec3 local=2.*power.rgb-vec3(power.a);
          vec3 L=local*inversesqrt(max(.00001,dot(local,local)));
          // A broad field represents several light sources. Opposing
          // lamps cancel direction but still deliver soft diffuse light.
          float directional=min(1.,length(local)/power.a);
          vec3 lit=brdf(L,V,N,k,f0,max(glaze?.226:.316,rough));
          c+=mix(.276*k,lit+.027*k,.413+.587*directional)*vec3(1.,.466,.183)*power.a*5.033;
        }
      ${uses(39)?`
        if(cores[0].w>0.&&!crystal){
          // Finite emitters soften their own reflected highlights. Fade
          // before the light could cross the court to a different room.
          for(int i=0;i<2;i++){
            vec3 delta=cores[i].xyz-P;
            float r2=dot(delta,delta),radius2=sq(cores[i].w);
            if(r2>0.&&r2<45.*radius2){
              float atten=radius2/(r2+radius2);
              vec3 L=delta*inversesqrt(r2);
              vec3 lit=brdf(L,V,N,k,f0,min(1.,sqrt(sq(rough)+.62*atten)));
              float glint=exp2((dot(R,L)-1.)/(.008+.25*atten+.091*rough*rough));
              c+=vec3(.126,.776,.821)*(lit+.045*k+glint*sqrt(f0)*.65)
                 *atten*3.46*(1.-smoothstep(20.*radius2,45.*radius2,r2));
            }
          }
        }
      `:''}
      ${lamps?`
        bool woodTop=${uses(35)?'mode==35.&&N.y>.23':'false'};
        if(cameraPosition.y>0.&&benches[0].w>0.&&dist<(woodTop?48.:19.)&&(woodTop||glaze||mode==-4.)){
          float nearest=256.;
          int offset=0;
          for(int j=0;j<3;j++){
            vec3 v=P-benches[j].xyz;
            float dd=dot(v,v);
            if(benches[j].w>0.&&dd<nearest){nearest=dd;offset=8*j;}
          }
          if(nearest<256.){
            float fade=1.-(woodTop?smoothstep(21.,48.,dist):smoothstep(11.,19.,dist));
            c+=highlights(offset,V,N,R,k,f0,rough,woodTop,crystal)*fade*(1.-smoothstep(128.,256.,nearest));
          }
        }
      `:''}
        vec3 delta=courtLamp.xyz-P;
        float range=dot(delta,delta);
        if(range<676.&&cameraPosition.y>0.){
          vec4 h=courtSpace*vec4(P+N*.021,1.);
          if(h.w>1.1){
            vec3 uv=h.xyz/h.w;
            vec2 edge=abs(uv.xy-.5);
            float cone=1.-smoothstep(.216,.49,max(edge.x,edge.y));
            if(cone>0.){
              uv.z-=.00038;
              vec2 o=vec2(.00107,.00051);
              float vis=textureLod(courtShadow,uv,0.);
              vis+=textureLod(courtShadow,uv+vec3(o,0.),0.);
              vis+=textureLod(courtShadow,uv-vec3(o,0.),0.);
              vis+=textureLod(courtShadow,uv+vec3(-o.y,o.x,0.),0.);
              vis+=textureLod(courtShadow,uv-vec3(-o.y,o.x,0.),0.);
              float power=.2*vis*cone*courtLamp.w*(1.-smoothstep(266.,676.,range))/(range+2.47);
              c+=brdf(normalize(delta),V,N,k,f0,max(.224,rough))*vec3(1.,.553,.264)*power;
            }
          }
        }
        return c;
      }
      void main(){
        float dist=length(cameraPosition-P);
        vec3 V=normalize(cameraPosition-P);
        vec3 N=normalize(n);
        if(dot(N,V)<0.)N=-N;
        vec3 albedo=paint*paint;
        vec3 distant=paint;
        float rough=.585,metal=0.;
        vec2 extent=vec2(max(size.x,size.z),size.y);
        float scale=1.-smoothstep(61.,150.,dist);
        vec2 q=P.xz+P.y*vec2(.729,.386);
        float grainFine=noise(q*28.);
        float aged=clouds(q*.532);
        vec3 emission=vec3(0.);
        float cavity=1.;
        if(mode<.5){
          if(mode==-1.){
            if(scale>0.)timberFinish(scale,albedo,N,rough);
            if(size.y>1.1)albedo*=1.-.265*(1.-abs(N.y))*smoothstep(.68,.989,st.y);
          }else if(mode==-4.){
            rough=.41;metal=.83;
            if(scale>0.)foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
          }else if(mode<0.){
            rough=.736;
            if(scale>0.)surfaceFinish(P,n,extent,-1.-mode,scale,N,albedo,rough);
          }
          albedo*=.747+.298*aged+.161*grainFine;
        }else if(mode==1.){
          emission=albedo*(paint.b>paint.r?1.125:1.694);
          albedo*=.31;
        }else if(mode==2.){
          vec3 s=texture2D(panes,st).rgb;
          if(districtBlend<1.){
            float offset=dot(centre,vec3(.572,1.65,.365));
            distant=paperBay(paint*(.861+.146*sin(offset)),s,st,N.y);
          }
          float warmth=paint.r>paint.b?1.:0.;
          emission=mix(vec3(.266,.694,.883),vec3(1.,.51,.17),warmth);
          float lintel=1.-smoothstep(.621,1.,st.y)*.596;
          vec2 page=abs(n.x)>abs(n.z)?P.zy:P.xy;
          vec4 fibre=texture(marketMaps,vec3(page*vec2(1.418,1.783),3.));
          float pulp=clamp(.971+1.964*(fibre.g-.733)+.21*(grainFine-.5),.531,1.293);
          float pool=noise(page*.587+seed);
          float rear=noise(vec2(P.x+.399*P.z,P.y*.759)*.828);
          float level=.083+.821*smoothstep(.239,.796,pool*.68+.32*rear);
          float band=.589+.411*sin(3.14159*st.y);
          // Each paper leaf backs a different bay. Closed shutters,
          // crossbeams and the occasional unlit room break up a long block.
          float pane=floor(st.x*3.);
          float lit=hash(vec2(pane+seed*16.51,floor(seed*145.)));
          float shade=1.-smoothstep(.461,.5,abs(fract(st.x*3.)-.5))*.619;
          float rooms=smoothstep(3.4,7.6,extent.x);
          float fall=smoothstep(.08,.27,st.y)*(1.-smoothstep(.762,.987,st.y));
          level*=mix(1.,(.17+.79*smoothstep(.198,.634,lit))*shade*(.338+.682*fall),rooms);
          emission*=mix(vec3(1.),mix(vec3(.36,.321,.298),vec3(1.,.931,.83),lit),rooms);
          emission*=s*s*mix(.304,.745,warmth)*(.382+1.287*seed)*lintel*pulp*(.269+level)*band;
          #ifdef SUNWELL
          emission*=mix(.57,.179,smoothstep(9.,21.,P.y));
          #endif
          albedo=vec3(.117,.058,.029)*(.471+.81*s);
          rough=.622;
        }else if(mode==3.||mode==18.){
          vec2 co=st*.125;
          if(mode==3.)co*=floor(max(size.x,size.z)*vec2(1.978,.912)+.5);
          vec4 tile=texture(tileMap,co);
          float stain=noise(q*vec2(.482,.189));
          float rain=smoothstep(.19,.75,aged+.162*grainFine);
          albedo*=(.204+1.813*tile.r*tile.r)*(.782+.372*stain+.216*grainFine);
          rough=clamp(tile.g+.164*stain-.159*rain,.283,.861);
          N=relief(N,co,(tile.ba-.502)*1.631);
          metal=.04;
        }else if(mode<5.5){
          // Light is attenuated by paper and by the split bamboo ribs.
          // The wick stays in the lamp when viewed from the other bank.
          float end=abs(st.y-.5);
          float pole=1.-smoothstep(.057,.482,end);
          float rib=pow(.5+.5*cos(st.x*100.531),6.)*(1.-smoothstep(.01,.058,fwidth(st.x)));
          float reed=pow(.5+.5*cos(st.y*169.646),5.)*(1.-smoothstep(.007,.044,fwidth(st.y)));
          vec2 uv=st*vec2(2.617,1.38)+seed;
          vec4 paper=texture(marketMaps,vec3(uv,3.));
          float pulp=clamp(.964+2.74*(paper.g-.737)+.274*(paper.r-.631),.363,1.416);
          float wick=clamp(.696+.267*grainFine+.356*aged,.53,1.165)*(.567+.433*pole);
          vec3 dye=texture(ornament,(vec2(1.,1.)+clamp(st,.005,.995))/3.).rgb;
          float transmit=wick*pulp*(1.-.417*rib-.138*reed)*(1.-.579*dye.b);
          float view=sat(dot(N,V));
          float edge=.487+.513*smoothstep(.0,.79,view);
          float pulpShade=.825+.223*noise(uv*vec2(8.,4.));
          emission=(albedo*(.338+1.194*pole)+vec3(.277,.134,.047)*pole*pole)*transmit*pulpShade*edge;
          albedo*=.231;rough=.753;
        }
        ${finish([9,10,41,43,45,67,68],`
          wovenSilk(V,scale,albedo,N,emission,rough);
        `)}
        ${finish([62,63,64,65,74,75],`
          timberFinish(scale,albedo,N,rough);
          float gilding=goldLetters(mode<74.?mode-62.:mode-70.,vec2(st.x,1.-st.y));
          albedo=mix(albedo,vec3(1.,.608,.222)*(.574+.776*grainFine),gilding);
          metal=.62*gilding;
          rough=mix(rough,.384,gilding);
          emission=albedo*gilding*.256;
        `)}
        ${finish([66],`
          vec2 uv=st*size.xy;
          vec2 reeds=uv*vec2(2.024,23.42);
          vec2 ribs=cos(6.283185*reeds)*(1.-smoothstep(vec2(.16),vec2(.62),fwidth(reeds)));
          float cord=smoothstep(.872,.994,ribs.x);
          float age=noise(vec2(uv.x*.42,floor(reeds.y)));
          albedo*=max(.14,.591+.117*ribs.y+.352*age-.381*cord);
          N=relief(N,uv,vec2(cord*.16,ribs.y*.182));
          rough=.622+.136*aged;
        `)}
        else if(mode<14.5){
          ${cityEnamels}
        }
        ${finish([15],`
          float speck=noise(q*71.);
          albedo*=.683+.498*aged+.213*speck;
          rough=.185+.151*aged;
          N=normalize(N+.018*(grainFine-.5));
        `)}
        ${finish([16],`
          pavingFinish(scale,aged,grainFine,albedo,N,rough);
        `)}
        ${finish([17],`
          // Carved limestone panel. Mask is relief, with no metallic fill.
          vec2 uv=(vec2(0.,2.)+.008+.984*st)/3.;
          vec3 marks=texture(ornament,uv).rgb;
          float carve=dot(marks,vec3(.812,-.279,-.742));
          vec2 k=vec2(.00093,0.);
          vec2 slope=vec2(texture(ornament,uv+k).r-texture(ornament,uv-k).r,
                          texture(ornament,uv+k.yx).r-texture(ornament,uv-k.yx).r);
          N=relief(N,st,-.46*slope);
          rough=.72;
          surfaceFinish(P,n,extent,STONE,scale,N,albedo,rough);
          albedo*=max(.104,.67+.38*aged+.53*carve-.31*length(slope));
        `)}
        ${finish([19,20,21],`
          vec3 letters=texture(calligraphy,vec2(st.x*${labelWidth.toFixed(9)},(st.y+21.-mode)/3.)).rgb;
          float gold=smoothstep(.28,.71,letters.r);
          albedo=letters*letters;
          rough=.589-.241*gold;
          metal=.859*gold;
          emission=vec3(.329,.153,.039)*gold;
        `)}
        ${finish([22],`
          // Pale fired porcelain diffuses light through the rim of a petal.
          float f=pow(1.-sat(dot(N,V)),2.);
          albedo*=.66+.547*aged;
          rough=.287;
          emission=paint*vec3(.077,.167,.211)*(.23+.858*st.y+.541*f);
        `)}
        ${finish([23,39,44],`
          mineral(V,albedo,N,emission,rough,${uses(39,44)?'mode==23.':'true'},${uses(39)?'mode==39.':'false'});
        `)}
        ${finish([24,25,26],`
          // Oxide painting fired under the clear glaze. Paint two facing
          // roundels and let the individual runs of glaze pool at the foot.
          float flow=noise(vec2(st.x*41.,st.y*3.1)+seed*47.);
          float speck=noise(q*85.);
          float wheel=.5+.5*cos(189.*st.y+1.57*flow);
          vec2 mark=vec2(fract(st.x*2.+.5)-.5,st.y-.439)*vec2(2.83,3.019);
          float edge=1.-smoothstep(.477,.492,length(mark));
          vec3 flower=texture(ornament,(vec2(1.5,.5)+clamp(mark*vec2(1.,-1.),-.49,.49))/3.).rgb;
          vec3 dye=paint.r>.72?vec3(.019,.071,.127):vec3(.588,.335,.162);
          ${uses(25)?`
          if(mode==25.){
            // Sharpen the darker cobalt strokes within a wash of pigment.
            float rise=.43*clouds(vec2(st.x*13.,seed*47.))+.31+.036*flow;
            float wash=max(0.,rise-st.y);
            float vein=smoothstep(.51,.789,clouds(vec2(st.x*22.,st.y*8.69)+seed*21.));
            float pigment=.441*smoothstep(.0,.167,wash)*(.36+vein);
            pigment+=.73*(1.-smoothstep(.003,.017,abs(rise-st.y)));
            albedo=mix(albedo,vec3(.018,.079,.143),min(1.,pigment));
            edge=0.;
          }
          `:''}
          ${uses(26)?`
          if(mode==26.){
            edge=0.;
            albedo*=.622+.427*flow+.081*wheel;
          }
          `:''}
          albedo*=.627+.224*flow+.372*aged+.163*speck;
          albedo*=.68+.32*smoothstep(.06,.316,st.y+.023*flow);
          float ink=edge*max(flower.r,flower.g);
          float t=abs(st.y-.431);
          float w=min(.026,fwidth(st.y)*.65);
          ink=max(ink,1.-smoothstep(.006-w,.009+w,min(abs(t-.218),abs(t-.25))));
          albedo=mix(albedo,dye,ink*.91);
          float foot=1.-smoothstep(.038,.224,st.y);
          albedo=mix(albedo,vec3(.098,.046,.019),foot*.708);
          rough=.119+.123*aged+.021*flow+.416*foot;
          float spiral=cos(st.y*189.+1.77*flow);
          N=relief(N,st,vec2(.002*(speck-.5),.009*spiral+flow*.009)*scale);
          N=normalize(N+.011*(grainFine-.5));
        `)}
        ${finish([27],`
          albedo=textile(albedo,st*size.xy*vec2(1.67,.539),3.,scale,N,rough);
          albedo*=.719+.281*aged;
        `)}
        ${finish([28,29,32],`
          // Light sandwiched between paper and thin horn. Each upper
          // tablet alternates between the shop's seal and an open flower.
          float rim=max(abs(st.x-.5),abs(st.y-.5));
          float pulp=texture(marketMaps,vec3(st*1.12+seed,3.)).g;
          float seal=0.;
          float cell=1.;
          if(mode==29.){
            float bars=abs(fract(96.*st.x)-.5);
            cell=.384+.616*(1.-smoothstep(.408,.477,bars));
            rim=abs(st.y-.5);
          }else{
            vec2 uv=(st-.5)*vec2(1.,1.27);
            vec2 sampleAt=(vec2(1.5,.5)+clamp(uv,-.49,.49))/3.;
            vec3 ink=texture(ornament,sampleAt).rgb;
            seal=max(ink.r,ink.g)*(1.-smoothstep(.414,.48,length(uv)));
            seal*=mode==32.?1.263:.443;
            seal+=.39*(1.-smoothstep(.001,.014,abs(rim-.413)));
          }
          float shade=(1.-smoothstep(.232,.497,rim)*.749)*(1.-.846*seal);
          float wick=clamp(.917+.213*grainFine+2.244*(pulp-.73),.47,1.3);
          emission=albedo*shade*cell*wick*(mode==29.?.739:.274);
          albedo*=.513;rough=.69;
        `)}
        ${finish([40],`
          gauze(albedo,N,emission);
          rough=.761;
        `)}
        ${finish([42],`
          albedo*=silkFibre(st,grainFine);
          rough=.758;
        `)}
        ${finish([30],`
          vec2 planks=joinery*vec2(.336,3.84);
          planks.x+=.5*mod(floor(planks.y),2.);
          vec2 cut=abs(fract(planks)-.5);
          float seam=max(smoothstep(.494,.5,cut.x),smoothstep(.451,.499,cut.y));
          timberFinish(scale,albedo,N,rough);
          albedo*=(.68+.461*hash(floor(planks)))*(1.-.743*seam);
          rough=clamp(rough-.163+.375*seam,.271,.791);
        `)}
        ${finish([52],`
          // Cloisonne strips follow the cut edge, not the enclosing rectangle.
          vec2 uv=st*size.xy;
          float arc=pow(max(.0,sin(3.14159*st.y)),.734);
          float across=abs(st.x-.5)*size.x*arc;
          float edge=(.5-abs(st.x-.5))*size.x*arc;
          float feather=max(.001,.61*fwidth(edge));
          float binding=1.-smoothstep(.025-feather,.025+feather,edge);
          float wire=1.-smoothstep(.004-feather,.009+feather,abs(edge-.053));
          float stem=1.-smoothstep(.004,.014+feather,across);
          float spine=smoothstep(.07,.28,st.y)*(1.-smoothstep(.66,.954,st.y));
          float lobe=abs(st.x-.5);
          // Fine paired leaves in the border follow a raised centre rib.
          float repeatY=st.y*3.4-.13;
          float sprig=abs(fract(repeatY-lobe*.89+.61*lobe*lobe)-.5);
          float tendril=1.-smoothstep(.012,.041+feather,sprig);
          tendril*=spine*(1.-smoothstep(.21,.356,lobe))*(1.-smoothstep(.015,.064,feather));
          float eye=length((st-vec2(.5,.517))*vec2(1.,1.61));
          float dotRim=1.-smoothstep(.006,.012+feather,abs(eye-.089));
          float gem=1.-smoothstep(.031,.059+feather,eye);
          float rim=max(max(binding,wire),max(dotRim,max(tendril,stem*spine)));
          vec4 granules=texture(marketMaps,vec3(P.xz*1.517,0.));
          float polish=clamp(.667+.881*(granules.r-.31)+.621*(aged-.4)+.347*grainFine,.33,1.44);
          vec3 enamel=mix(albedo,vec3(.55,.24,.04),gem)*polish;
          vec3 copper=vec3(.826,.421,.138);
          foundryFinish(aged,grainFine,scale,copper,N,rough,metal);
          float bed=1.-smoothstep(.018,.083+feather,edge);
          float seat=1.-smoothstep(.003,.038+feather,across);
          albedo=mix(enamel*(1.-.72*bed-.35*seat*spine),copper,rim);
          metal=mix(.171,metal,rim);
          rough=mix(.226+.194*aged+.162*granules.g,rough,rim);
          vec2 slope=vec2(sign(st.x-.5)*(.28*bed-.19*seat+.052*arc),.037*(aged-.5));
          N=relief(N,uv,slope+scale*(granules.ba-.5)*.526);
        `)}
        ${finish([46,47,53,54,58,60],hongluPaper)}
        ${finish([55,56,57,59],hongluInk)}
        ${sunwell?finish([69,70,71,72,73,76,77,78,79,80],`
          cavity=castFinish(grainFine,aged,albedo,N,rough,metal);
        `):''}
        ${finish([34,61],`
          // Short radial creases under tension, the grain of the hide
          // and the paint film each have a different physical scale.
          vec3 dye=mode==34.?texture(calligraphy,vec2(st.x,.2+.8*st.y)).rgb:paint;
          distant=dye*.91;
          vec2 uv=(st-.5)*size.xy;
          float r=length(st-.5);
          float border=smoothstep(.419,.502,r);
          vec4 hide=texture(marketMaps,vec3(uv*2.36,7.))-.502;
          vec4 pores=texture(marketMaps,vec3(uv*.46+seed,7.))-.502;
          float polar=atan(uv.y,uv.x+.00001);
          float wrinkle=polar*32.+1.813*pores.r+.316*sin(7.*polar+26.*r);
          float fade=1.-smoothstep(.16,.83,length(fwidth(uv)));
          vec2 tangent=vec2(-uv.y,uv.x)/max(.001,length(uv));
          float tension=border*fade*(.129*sin(wrinkle)+.079*sin(wrinkle*3.));
          float grain=clamp(.931+.317*hide.r+.673*pores.r+.289*(aged-.42),.617,1.271);
          float ink=mode==34.?smoothstep(-.101,.186,dye.b-dye.r):0.;
          float stain=clouds(uv*vec2(.694,.585)+pores.bb*.342);
          float rub=1.-smoothstep(.02,.216,r);
          // The rim compresses the hide in short, unequally spaced fans.
          // Use a third, larger scale to interrupt the fine leather grain.
          float scar=clamp(.982+.846*pores.r+.682*(stain-.47)+.253*hide.r,.592,1.319);
          float pigment=1.-.094*ink*stain;
          vec3 yellowing=mix(vec3(.471,.238,.101),vec3(.768,.475,.216),stain);
          vec3 skin=mix(dye*dye*vec3(.952,.819,.693),dye*dye,ink*.93);
          float fadeInk=.233*border+.078*rub+.072*smoothstep(.087,.279,pores.r);
          skin=mix(skin,yellowing,fadeInk*(1.-.84*ink));
          float power=mode==34.?.678:.534;
          albedo=skin*scar*grain*pigment*(1.-.542*border)*power;
          vec2 slope=hide.ba*.484+.464*pores.ba+tangent*tension;
          rough=clamp(.738+.539*hide.g+.268*pores.g-.127*ink-.051*rub,.424,.942);
          if(mode==34.){
            // A raking view reveals the radial brushwork above the sun.
            // The mineral wash sits slightly proud of the undyed leather.
            float field=smoothstep(.176,.226,r)*smoothstep(-.027,.032,st.y-.5);
            float rays=smoothstep(-.18,.93,cos(32.*polar+pores.r*.259));
            float glint=(.096+.44*max(0.,-V.x))*(1.-ink)*field;
            albedo*=1.+rays*glint;
            rough-=.098*rays*glint;
            float paintRelief=ink*(.467+dye.g)+.237*(dye.r-dye.g);
            vec2 edge=vec2(dFdx(paintRelief),dFdy(paintRelief));
            vec3 dx=dFdx(P),dy=dFdy(P);
            N=normalize(N-.0024*(dx*edge.x/max(1.e-5,dot(dx,dx))+dy*edge.y/max(1.e-5,dot(dy,dy)))*fade);
          #ifdef SUNWELL
            // Keep the warm sun wash separate from the azurite waves.
            // The worn outer roll still shows the undyed hide.
            vec3 dyeGain=mix(vec3(1.293,1.083,.869),vec3(.809,1.099,1.414),ink);
            albedo*=mix(dyeGain,vec3(1.),border);
          }else{
            cavity=sideShade(uv);
            float strike=(1.-smoothstep(.121,.447,length(uv)+.137*(stain-.49)))*step(0.,n.z);
            albedo*=.946+.289*(stain-.482)+.149*strike;
            rough-=.101*strike;
          #endif
          }
          // Slant the waxed thread over the rolled edge and recess the
          // two ends into the skin. Fade both when they are subpixel.
          float phase=polar*(mode==34.?40.743665:20.371832);
          vec2 stitch=vec2(fract(phase)-.5,(r-.481)*size.x*8.);
          stitch.y-=stitch.x*.193;
          float stitchPx=max(.001,length(fwidth(uv)));
          float detail=1.-smoothstep(.018,.072,stitchPx);
          float seam=length(vec2(max(0.,abs(stitch.x)-.297),stitch.y));
          float hole=1.-smoothstep(.049,.119+stitchPx,length(vec2(abs(stitch.x)-.318,stitch.y)));
          float thread=(1.-smoothstep(.031,.066+stitchPx,seam))*detail;
          float roll=1.-smoothstep(.001,.003+stitchPx*.082,abs(r-.475));
          albedo*=1.-detail*(.62*hole+.42*roll);
          albedo=mix(albedo,vec3(.583,.348,.142)*grain,thread*(1.-hole));
          slope+=vec2(tangent.y,-tangent.x)*thread*stitch.y*7.;
          N=relief(N,uv,slope);
          emission=albedo*(.019-.014*border);
        `)}
        ${finish([33],`
          rough=.461;metal=.853;
          if(scale>0.)foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
          float stripe=fract(16.*st.x+.5);
          float beaten=noise(joinery*vec2(2.344,12.828));
          float rivulet=clouds(joinery*vec2(1.723,.327)+.104*beaten);
          float wash=smoothstep(.512,.738,.77*rivulet+.238*aged+.086*beaten);
          vec3 oxide=vec3(.021,.105,.093);
          albedo*=.729+.268*beaten+.174*hash(vec2(floor(16.*st.x+.5),seed));
          albedo=mix(albedo,oxide,wash*.743);
          float seam=1.-smoothstep(.0,.012+16.*fwidth(st.x),min(stripe,1.-stripe));
          albedo*=1.-.491*seam;
          metal*=1.-.519*wash;
          rough=clamp(rough+.138*wash+.09*seam,.259,.815);
        `)}
        ${finish([35,36],`
          quayTimber(scale,aged,grainFine,albedo,N,rough);
          if(mode==36.&&N.y>.84){
            vec2 uv=st-vec2(.483,.593);
            float ring=length(uv)+.021*(grainFine-.5)+.064*aged;
            albedo*=.837+.161*sin(226.194*ring);
            float a=atan(uv.y,uv.x);
            float split=1.-smoothstep(.001,.012,abs(sin(3.*a+.036*grainFine))*ring);
            albedo*=1.-.557*split*smoothstep(.13,.47,ring);
          }
        `)}
        ${finish([37],`
          // A tarred three-strand hawser, with the high frequency twist
          // filtered away before it can flicker on the distant bank.
          vec2 cord=st*vec2(3.,size.y*12.36);
          float across=cord.x-cord.y;
          vec2 grain=vec2(across*1.72,(cord.x+cord.y)*.45);
          float fuzz=noise(grain*vec2(11.7,2.6));
          float strand=across+.056*fuzz;
          float twist=.5+.5*sin(6.283185*strand);
          float fibre=1.-smoothstep(.142,.743,fwidth(across));
          float shadow=mix(.724,.268+.732*smoothstep(.0,.604,twist),fibre);
          albedo*=shadow*(.33+.468*aged+.217*grainFine+.556*fuzz);
          albedo=textile(albedo,grain*.274,3.,fibre,N,rough);
          N=relief(N,cord,vec2(.31,-.144)*cos(6.283185*strand)*fibre);
          rough=.81;
        `)}
        ${finish([38],`
          // Fast vertical flow, warm glints on the lip and entrained
          // air at the foot. A folded ribbon needs a different response
          // from the small, still pools in the tea service.
          vec2 uv=st*vec2(48.,3.);
          float folds=noise(uv+vec2(st.y*.84,0.));
          float jet=noise(uv*vec2(.466,2.23));
          float air=smoothstep(.56,1.,st.y)*(.25+.75*jet);
          N=relief(N,st,vec2(.463*(folds-.5),.135*(jet-.5)));
          vec3 through=fetchRoom(roomD,anchorD,refract(-V,N,.75),1.06);
          float glint=pow(1.-sat(dot(V,N)),2.);
          albedo=vec3(.009,.051,.048)*(.283+.717*folds);
          emission=vec3(.025,.048,.059)*(.251+folds)+through*.391;
          emission+=vec3(.243,.4,.439)*(glint*.341+air*.483+pow(folds,6.)*.423);
          rough=.112+.082*jet;
        `)}
        ${finish([31],`
          bool basin=size.x>2.;
          vec2 flow=basin?P.xz*vec2(14.,37.):st*vec2(13.,4.928);
          float wave=noise(flow)-.5;
          N=normalize(N+vec3(wave,.37*(aged-.5),grainFine-.5)*(basin?.104:.259));
          rough=.16+.042*grainFine;
          float fresnel=fifth(1.-sat(dot(N,V)));
          // Surroundings transmitted through a thin stream and brilliant
          // narrow glints along its silhouette. No extra transparent pass.
          vec3 light=vec3(.16,.204,.255);
          if(!basin)light=districtReflection(light,refract(-V,N,.751),.178,.834);
          albedo*=basin?.084:.241;
          emission=light*(basin?.061:.214+.72*fresnel);
          if(!basin)emission+=vec3(.214,.167,.103)*(.209+.741*fresnel);
          metal=basin?.062:.284;
        `)}
        ${localFinish}
      ${sunwell?`
        // Muted mineral reds and oxidised lacquer. Adjust the dyed
        // substrate only. Gilt, drum paint and lamps retain their colour.
        if(mode==-1.||mode==30.||mode==41.||mode==42.||mode==67.||mode==68.){
          float oxide=smoothstep(.026,.194,paint.r-max(paint.g,paint.b));
          float luma=dot(albedo,vec3(.274,.62,.106));
          albedo=mix(albedo,vec3(1.026,.998,1.067)*luma,oxide*(.522+.132*aged));
          rough=min(.893,rough+.079*oxide);
        }
      `:''}
        if(P.y<1.34&&mode<0.){
          vec2 bank=vec2(P.x+.734*P.z,P.y*1.78);
          float silt=texture(marketMaps,vec3(bank*.351,6.)).a;
          float mark=P.y+.36*(aged-.5)+1.57*(silt-.364)+.107*(grainFine-.5);
          float moss=1.-smoothstep(.026,.337,mark);
          float salt=1.-smoothstep(.0,.123,abs(mark-.418));
          float wet=1.-smoothstep(.162,.961,mark);
          albedo=mix(albedo,vec3(.038,.059,.032)*(.37+aged),moss*.728);
          albedo*=1.-.639*wet;
          albedo+=salt*vec3(.048,.043,.036);
          rough=clamp(rough-.319*wet+.114*salt,.211,.941);
        }
        vec3 c=radiance(albedo,N,V,clamp(rough,.159,.962),metal,dist)*cavity+emission;
        // Carbon black absorbs warm scatter in the pool. Keep the
        // specular response and the moving glint on the meniscus.
        if(mode==56.&&paint.b>paint.r)c*=vec3(.209,.362,.517);
        float depth=max(0.,dist-12.);
        float bank=(1.-smoothstep(8.,48.,P.y))*.00081;
        float haze=1.-exp(-depth*(.00093+bank));
        c=mix(c,vec3(.059,.082,.153),haze);
      ${sunwell?`
        // Cool light from the far eaves. Recessed panels return a
        // fraction of the light from the adjoining open balconies.
        vec3 highAir=(P-vec3(-245.,42.,106.))*vec3(.031,.032,.039);
        float scatter=(1.-smoothstep(.017,1.46,dot(highAir,highAir)))*smoothstep(7.,79.,dist);
        // Most of the bright haze sits between the casting and the
        // north wall. Stop the integral before the bright rear bay.
        scatter*=1.-.69*smoothstep(114.,121.,P.z)*smoothstep(17.,28.,P.y);
        vec3 entry=(cameraPosition-vec3(-252.,14.,148.))*vec3(.019,.021,.016);
        float throughWell=1.-smoothstep(.657,2.716,dot(entry,entry));
        vec3 sideAir=(P-vec3(-222.,39.,150.))*vec3(.033,.027,.038);
        float sideFalloff=(1.-smoothstep(.051,1.527,dot(sideAir,sideAir)))*smoothstep(9.,65.,dist);
        c+=vec3(.172,.183,.218)*scatter*(.283+.717*throughWell);
        c+=vec3(.042,.036,.045)*sideFalloff*(.127+.873*throughWell)*smoothstep(8.,31.,P.y);
        vec2 roofCourt=(P.xz-vec2(-257.,105.))*vec2(.024,.067);
        float northAir=(1.-smoothstep(.162,1.272,dot(roofCourt,roofCourt)))*
          smoothstep(22.,64.,P.y)*smoothstep(24.,77.,dist);
        c+=vec3(.152,.201,.236)*northAir*throughWell;
        // Light in the lane comes through the open end of the court.
        // Looking back out from a gallery, the east wall is in shade.
        // Taper the scatter towards its southern edge, where the sky
        // beyond the corner is already in twilight.
        vec3 passage=(P-vec3(-204.,12.,170.))*vec3(.064,.043,.088);
        float backlight=exp2(-dot(passage,passage))*smoothstep(24.,64.,dist)*smoothstep(-214.,-207.,P.x);
        float skyward=smoothstep(-.386,.158,V.z);
        float endShade=smoothstep(152.,181.,P.z);
        float bounce=mix(.118,1.,skyward)*(1.-endShade*(1.-skyward)*.81);
        c=mix(c,vec3(.526,.607,.659),backlight*throughWell*bounce);
        vec2 basin=abs(P.xz-vec2(-253.,144.))*vec2(.027,.031);
        float mist=(1.-smoothstep(.717,1.123,max(basin.x,basin.y)))*
          (1.-smoothstep(10.,26.,P.y))*smoothstep(19.,59.,dist);
        c+=vec3(.017,.013,.021)*mist*throughWell;
        float northDust=atriumDust(vec3(-247.1,23.,111.54),vec3(.046,.038,.136),V,dist);
        // The narrow shaft follows the north-south aisle. A ray
        // crossing the aisle only sees a short section of lit air.
        vec3 aisleScale=vec3(.259,.049,.071);
        float westDust=atriumDust(vec3(-273.13,15.72,136.8),aisleScale,V,dist);
        float column=min(1.,.065/max(.001,length(V*aisleScale)));
        c+=(vec3(.206,.196,.258)*northDust+vec3(.412,.409,.453)*westDust*column*column)*throughWell;
        // Across the high eastern wall, cool skylight silhouettes the
        // near posts. Preserve the value range in the shadowed ground floor.
        float distanceEast=smoothstep(-233.,-204.,P.x);
        float wallLight=smoothstep(6.,43.,P.y)*distanceEast*smoothstep(13.,77.,dist);
        vec2 wallRect=abs(P.xz-vec2(-204.,142.))*vec2(.028,.02);
        wallLight*=1.-smoothstep(.67,1.35,max(wallRect.x,wallRect.y));
        c+=vec3(.109,.127,.161)*wallLight*(.2+.8*throughWell)*(.32+.68*bounce);
        // A patch of direct sky above the east stairs, visible between
        // the upper rooms, falls off before reaching the recessed offices.
        vec3 hazeGap=(P-vec3(-204.,41.,135.))*vec3(.055,.032,.056);
        c+=vec3(.122,.151,.196)*exp2(-dot(hazeGap,hazeGap))*throughWell*smoothstep(29.,66.,dist)*(.39+.61*bounce);
      `:''}
        vec3 colour=sqrt(max(vec3(0.),c)/.49);
        if(districtBlend<1.){
          vec3 baseNormal=faceforward(normalize(n),-V,normalize(n));
          if(mode==3.||mode<=0.||mode>=6.&&mode!=34.){
            float shade=.69+.31*dot(baseNormal,normalize(vec3(-.5,.8,.3)))+.017*sin(P.x+P.z);
            distant=distant*shade+vec3(.17,.062,.02)*max(0.,-baseNormal.y);
            if(mode==3.){
              vec2 courses=floor(clamp(max(size.x,size.z)*vec2(2.87,1.03),vec2(24.,10.),vec2(181.,58.))+.5);
              distant=rooftop(distant,st,courses,P,baseNormal,V);
            }else{
              distant*=.91+.149*noise(P.xz*4.+P.y*vec2(3.,17.));
              if((mode==-1.||mode==-3.)&&size.y>1.7)
                distant*=1.-.39*(1.-abs(baseNormal.y))*smoothstep(.57,1.,st.y);
            }
          }
          colour=mix(distantAir(distant,dist,P,mode),colour,districtBlend);
        }
        gl_FragColor=vec4(colour,1.);
      }`
  });
}
