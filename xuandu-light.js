// Paper lights and water pass light even when the joinery around them
// shares the same instance batch. Cast only the needles on a pine spray.
const xuanduTranslucent=new Set(['glass','flame','rice','opal','silk','pool','falls','grass','blossom']
  .map(name=>xuanduFinish[name]));
function xuanduDepth(T,sprays){
  return new T.ShaderMaterial({
    side:T.DoubleSide,colorWrite:false,uniforms:{sprays:{value:sprays}},
    vertexShader:`
      attribute float kind;
      varying float layer;
      varying vec2 uv0;
      void main(){
        layer=kind;uv0=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D sprays;
      varying float layer;
      varying vec2 uv0;
      void main(){
        if(${[...xuanduTranslucent].map(k=>'layer=='+k+'.').join('||')})discard;
        if(layer==${xuanduFinish.frond}.&&texture2D(sprays,uv0).a<.326)discard;
        gl_FragColor=vec4(1.);
      }`
  });
}

// One moon, a tighter shadow map for the high terrace, and a soft local
// light passing through the north window of the reading room. Both outdoor
// maps share the same direction and overlap by several metres.
function xuanduLight(T){
  const h=xuanduPlan.home,moonDir=[-.735,1.,.492];
  const vector=(x,y,z)=>new T.Vector3(x,y,z);
  function beam(aim,extent,count,dist,dir=moonDir){
    const at=vector(...aim).addScaledVector(vector(...dir).normalize(),dist);
    return [new T.OrthographicCamera(-extent,extent,extent,-extent,.3,dist*2),at.toArray(),aim,count];
  }
  const waterLight=buildingReflection(T,'xuanduPool');
  const ridgeLight=buildingReflection(T,'xuanduCreek');
  const books=xuanduBookArt(T);
  const environment={lanterns:{value:null},reading:{value:null},vapour:{value:null},
    waterLight:{value:waterLight},ridgeLight:{value:ridgeLight}};
  const sky=`
    vec2 world=d.xz/(.218+max(.0,h));
    float billow=fBm(world*3.65+19.71);
    float wisp=fBm(world*vec2(7.72,16.24)+2.726*billow+8.611);
    float veil=smoothstep(.416,.689,.726*wisp+.274*billow);
    float afterglow=pow(max(0.,dot(bearing,vec2(-.823,.568))),4.);
    float white=exp(-2.8*r)+1.69*exp(-10.8*r);
    vec3 sky=mix(vec3(.137,.262,.312),vec3(.012,.051,.13),smoothstep(.0,.42,h));
    sky=mix(sky,vec3(.0026,.011,.041),smoothstep(.31,.945,h));
    vec3 haze=vec3(.207,.109,.051)*afterglow*exp(-3.36*h);
    vec3 bank=mix(vec3(.073,.126,.19),vec3(.027,.056,.117),smoothstep(.117,.582,h));
    sky=mix(sky+haze,bank+haze*1.62,veil*.766);
    sky+=vec3(.144,.223,.346)*white*(1.-.61*veil);
    sky=mix(sky,lunar(d,veil)*1.95,1.-smoothstep(.0363,.038,r));
    float speck=n(floor(world*219.));
    vec2 dotUV=fract(world*219.)-.5;
    sky+=vec3(.291,.376,.466)*step(.993,speck)*exp(-116.*dot(dotUV,dotUV))
      *smoothstep(.121,.467,h)*(1.-veil);`;
  const skyline=`
    // The hills and stands of pine are geometry. A softer pair of crests
    // carries the last of the horizon light above the distant saddle.
    float ridge=.079+.137*fBm(bearing*4.86+31.431);
    float fold=.051+.108*fBm(bearing*7.33+19.78);
    vec3 mist=horizon+haze*.47+vec3(.038,.063,.071);
    sky=mix(mist,sky,smoothstep(ridge-.008,ridge+.012,d.y));
    sky=mix(horizon+haze*.214+vec3(.011,.026,.031),sky,smoothstep(fold-.004,fold+.007,d.y));
    sky=mix(horizon,sky,smoothstep(-.014,.098,d.y));`;
  const centre=xuanduStudyPoint(0,1.426,-2.926);
  const key=xuanduStudyPoint(-.93,2.427,-6.14);
  const studyDir=key.map((v,i)=>v-centre[i]);
  const focusDepth=[27,24,16,3.92,312,16.68,17,32];
  function focus(i,pos){
    // The lens approaches the hand-worked surfaces as the visitor does.
    if(pos.y>50)return 294;
    const [u,d]=xuanduHomeLocal(pos.x,pos.z);
    if(u>-12.83&&u<11.8&&d>-6.45&&d<3.69&&pos.y>9.24){
      if(u>7)return 1.92;
      return u< -3.96?Math.max(1.28,Math.min(4.3,Math.hypot(u-h.study,d+2.804))):4.71;
    }
    return focusDepth[i]??11.47;
  }
  return {
    title:'玄都觀',moonDir,moon:beam([0,8,-21],156,3072,238),
    key:beam([-21,12,-78],48,2048,103),
    court:beam(centre,6.27,1536,12.8,studyDir),
    environment,sky,skyline,horizon:'.047,.091,.133',
    textures:[waterLight,ridgeLight,books],
    uniforms:{reflectionLevel:{value:-1000},bookArt:{value:books}},
    declarations:'uniform float reflectionLevel; uniform sampler2D bookArt;',
    waterY:-3,waterShadow:'1.',reach:470,contactAtlas:true,
    probes:['xuandu','xuanduStudy'],
    probeBlend:'1.-smoothstep(8.43,22.36,length(P.xz-vec2(-36.4,-90.2)))',
    shade:xuanduShade(),air:xuanduAir(),customSurface:xuanduSurfaces(),
    surfaceAlpha:'mode=='+xuanduFinish.pool+'.?0.:1.',
    display:{vapour:environment.vapour},developUniforms:xuanduPoolRays,
    resolveSurface:'if(depth<64.&&textureLod(plate,uv0,0.).a<.5)c=bankReflection(c,depth);',
    focus,aperture:'mix(.0051,.0012,smoothstep(4.11,17.31,focal))',
    scatter:'local.g*vec3(.037,.129,.229)+local.b*vec3(.087,.189,.292)+local.a*vec3(.468,.398,.246)',
    compose:'c=clamp(mix(vec3(luminance(c)),c,.955)*vec3(.979,1.,.989)-vec3(.005,.006,.011),0.,1.);'
  };
}

function xuanduAir(){
  const {slit,screen}=xuanduPlan.study;
  const [x,y,z]=xuanduStudyPoint(-slit.offset,1.92,screen-slit.back);
  return `
    uniform mat4 observer,moonSpace,keySpace,courtSpace;
    uniform highp sampler2DShadow moonMap,keyMap,courtShadow;
    uniform sampler2D vapour;
    ${interiorMist}
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz,dir=mat3(observer)*normalize(p);
      vec3 energy=vec3(0.);
      float farT=min(257.,length(p));
      if(eye.y>56.||farT<.711)return energy;
      // The sky shafts are only integrated for the short ravine and the
      // lodge, where a tree or an actual muntin can interrupt the ray.
      if(eye.z< -38.&&eye.x<37.&&eye.x> -67.){
        vec3 centre=vec3(${x},${y},${z});
        float sun=min(farT,53.)/18.;
        vec3 stepV=dir*sun,q=eye+jitter*stepV;
        vec3 key=(keySpace*vec4(q,1.)).xyz,dk=(keySpace*vec4(stepV,0.)).xyz;
        vec3 slot=(courtSpace*vec4(q,1.)).xyz,ds=(courtSpace*vec4(stepV,0.)).xyz;
        // Avoid implicit comparison gradients inside a varying loop on ANGLE.
        #pragma unroll_loop_start
        for(int i=0;i<18;i++){
         {
          vec3 r=q-vec3(-11.38,15.14,-86.91);
          float ridge=1.-smoothstep(4.,15.43,length(r.xz*vec2(1.27,.632)));
          float beam=1.-smoothstep(1.18,8.33,abs(r.y));
          float ray=1.-smoothstep(.347,6.43,abs(r.x+.753*r.y-1.364));
          energy.r+=ridge*beam*(.067+.631*ray)*textureLod(keyMap,key,0.);
          vec3 w=q-centre;
          float desk=1.-smoothstep(1.,3.813,length(w*vec3(1.47,1.34,.82)));
          energy.b+=desk*textureLod(courtShadow,slot,0.)*(1.-smoothstep(.281,1.663,abs(w.x-.34*w.z)));
          q+=stepV;key+=dk;slot+=ds;
         }
        }
        #pragma unroll_loop_end
        energy*=sun*vec3(.031,0.,.06);
        // Backlight is strongest at the left hinge of the screen and
        // disperses along the low beam from the eastern paper panes.
        energy.b+=.812*wisp(eye,dir,farT,centre+vec3(-.033,.207,.316),
          vec3(.299,.923,.444),vec2(.221,-.212));
        energy.g+=.202*wisp(eye,dir,farT,vec3(${xuanduStudyPoint(2.904,1.861,-3.176)}),
          vec3(1.226,.84,1.161),vec2(-.324,.018));
        energy.g+=.249*wisp(eye,dir,farT,vec3(${xuanduStudyPoint(0,1.16,2.867)}),
          vec3(1.411,.717,1.346),vec2(-.217,.25));
      }
      energy.g+=.089*wisp(eye,dir,farT,vec3(-9.24,11.81,-91.56),
        vec3(12.351,1.953,3.162),vec2(-.165,.13));
      energy.g+=.116*wisp(eye,dir,farT,vec3(-8.881,9.722,-75.067),
        vec3(6.42,.78,1.348),vec2(.034,.116));
      energy.g+=.591*wisp(eye,dir,farT,vec3(-15.15,.537,-45.176),
        vec3(4.77,1.436,2.269),vec2(.057,-.27));
      energy.g+=.361*wisp(eye,dir,farT,vec3(-14.97,-.21,-44.824),
        vec3(3.156,.681,1.527),vec2(-.108,.041));
      energy.g+=.093*wisp(eye,dir,farT,vec3(41.033,.274,28.663),
        vec3(12.558,.821,2.436),vec2(.027,.177));
      energy.b+=.139*wisp(eye,dir,farT,vec3(.04,4.259,30.42),
        vec3(.714,2.177,.611),vec2(.436,.073));
      energy.b+=.088*wisp(eye,dir,farT,vec3(.478,5.29,30.61),
        vec3(.918,.716,.862),vec2(.341,.19));
      return clamp(energy,0.,1.);
    }`;
}
