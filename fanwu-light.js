// Project the skylight through the physical gap between the second and
// third tracks. The lower, warm source crosses the slats of the east bay.
function fanwuLight(T){
  const moonDir=[.518,1,.102],east=[1,.823,.231];
  const desk=fanwuPlan.desk;
  function beam(dir,centre,span,size){
    const eye=centre.map((v,i)=>v+dir[i]*38);
    return [new T.OrthographicCamera(-span,span,span,-span,.5,96),eye,centre,size];
  }
  const environment={lanterns:{value:null},vapour:{value:null},footings:{value:null}};
  const sky=`
    vec3 sky=mix(vec3(.149,.153,.194),vec3(1.158,1.731,1.871),smoothstep(-.18,.66,d.y));`;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform sampler2D vapour;
    uniform vec3 moonLight;
${interiorMist}
    vec3 airlight(vec3 p,float jitter){
      vec3 from=observer[3].xyz,dir=mat3(observer)*normalize(p);
      float farT=min(length(p),53.),dt=farT/22.;
      vec3 stepV=dir*dt,q=from+stepV*jitter;
      vec3 sun=(moonSpace*vec4(q,1.)).xyz,ds=(moonSpace*vec4(stepV,0.)).xyz;
      vec3 bay=(keySpace*vec4(q,1.)).xyz,db=(keySpace*vec4(stepV,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<22;j++){
        vec2 r=q.xz+(19.46-q.y)*moonLight.xz/moonLight.y;
        float well=1.-smoothstep(8.84,9.67,length(r));
        float beam=1.-smoothstep(.62,6.437,length(r-vec2(2.639,7.177)));
        float sunray=textureLod(moonMap,sun,0.);
        energy.r+=sunray*well*(.148+.852*beam);
        float edge=smoothstep(7.552,10.283,q.x)*(1.-smoothstep(2.954,9.46,abs(q.z-10.48)));
        float high=1.-smoothstep(3.416,8.423,q.y);
        float transom=smoothstep(1.286,4.14,q.y)*(1.-smoothstep(1.178,4.161,abs(q.z-8.964)));
        energy.g+=edge*high*(.376+.646*textureLod(keyMap,bay,0.)+.819*transom);
        float crown=smoothstep(5.338,10.77,q.y)*(1.-smoothstep(7.733,12.151,length(q.xz)));
        energy.b+=beam*(.244+.331*well)+crown*.693;
        q+=stepV;sun+=ds;bay+=db;
      }
      energy*=dt*vec3(.061,.076,.048);
      // Two thin banks catch the light at floor level. Their depth is
      // clipped by the furniture and the end of each actual viewing ray.
      energy.b+=.372*wisp(from,dir,farT,vec3(-7.566,.287,10.87),
        vec3(3.673,.316,.957),vec2(.017,.09));
      energy.b+=.37*wisp(from,dir,farT,vec3(.944,.107,8.764),
        vec3(1.221,.258,1.738),vec2(-.092,.367));
      return clamp(energy,0.,1.);
    }`;
  const shade=`
    uniform highp sampler3D lanterns;
    uniform sampler2D footings;
    // The projected shape of the openings shifts across convex metal.
    // Rougher patches merge the ribs, while the probes supply the hall.
    vec3 roomReflection(vec3 R,float rough,float polish){
      vec3 ambient=mix(vec3(.058,.041,.038),vec3(.12,.151,.196),.5+.5*R.y);
      vec2 opening=P.xz+R.xz*max(0.,19.46-P.y)/max(.021,R.y);
      float well=(1.-smoothstep(6.51,9.66+rough*4.,length(opening)))*smoothstep(.093,.483,R.y);
      float t=(14.998-P.x)/max(.013,R.x);
      vec2 sill=P.zy+t*R.zy;
      float pane=(1.-smoothstep(1.129,6.342,abs(sill.x-10.51)))
        *(1.-smoothstep(1.689,5.936,abs(sill.y-5.15)))*smoothstep(.018,.386,R.x);
      float screen=smoothstep(3.5,9.003,P.x)*(1.-smoothstep(.553,5.211,abs(P.z-9.611)));
      vec3 sky=ambient+vec3(1.12,1.434,1.86)*well+vec3(1.138,1.054,1.113)*pane;
      sky+=vec3(.183,.153,.096)*screen*max(.12,1.-R.x);
      return surroundings(sky,R,rough,.487*polish);
    }
    // A reflection stretches into a broken band on rubbed stone at a low
    // viewing angle. Each source is evaluated in metres, in its own plane.
    float reflectedLight(vec3 R,vec3 lamp,float width){
      vec3 d=lamp-P;
      float reach=length(d.xz);
      vec2 dir=d.xz/max(.01,reach);
      float side=dot(vec2(-dir.y,dir.x),R.xz);
      float vertical=R.y-d.y/max(.01,length(d));
      vec2 e=vec2(side/(.021+width/(reach+1.43)),vertical/.089);
      return smoothstep(.14,.68,dot(dir,R.xz))/sq(1.+dot(e,e));
    }
    vec3 pavement(vec3 R,float rough){
      float fleck=n(P.xz*vec2(18.52,37.84)+1.737*n(P.xz*7.21));
      float wax=reflectedLight(R,vec3(-.32,2.174,5.567),.247)
        +reflectedLight(R,vec3(1.705,2.133,5.536),.447)
        +.522*reflectedLight(R,vec3(3.192,1.837,9.962),.181)
        +.346*reflectedLight(R,vec3(-13.073,1.183,9.655),.541);
      float gleam=reflectedLight(R,vec3(-4.624,4.65,5.96),.823)
        +.491*reflectedLight(R,vec3(-8.331,7.295,7.811),.349)
        +.264*reflectedLight(R,vec3(-4.77,2.193,7.147),.85);
      float window=reflectedLight(R,vec3(11.318,4.32,8.829),2.067);
      float polish=sat(1.664-rough*2.491);
      float sweep=smoothstep(.267,.881,fleck)*polish;
      return (vec3(2.276,.914,.315)*wax+vec3(.535,.894,1.354)*gleam
        +vec3(.516,.371,.286)*window)*(.043+1.13*sweep);
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=base*(1.-.926*metal),f0=mix(vec3(.036),base,metal);
      vec3 R=reflect(-V,N);
      float up=smoothstep(-.74,1.,N.y);
      float edge=fifth(1.-sat(dot(V,N)));
      bool floor=mode==${fanwuFinish.pavement}.;
      float radial=length(P.xz);
      float west=1.-smoothstep(-13.778,-4.639,P.x);
      float high=smoothstep(4.28,15.729,P.y);
      float low=1.-smoothstep(.249,3.683,P.y);
      float zone=smoothstep(2.894,8.151,P.x);
      float east=zone*(1.-smoothstep(3.476,10.946,abs(P.z-9.404)))*(1.-high);
      float counter=east*(1.-smoothstep(1.743,5.473,abs(P.x-8.433)));
      float baseRing=1.-smoothstep(3.93,8.419,radial);
      float lower=1.-smoothstep(.827,3.709,P.y);
      float foot=floor?texture(footings,(P.xz+vec2(16.,22.))/vec2(32.,48.)).r:1.;
      vec2 leaf=vec2(P.z-${desk.z},${desk.x}-P.x);
      if(abs(P.y-${desk.top})<.0006&&leaf.y<.003&&leaf.y>-${desk.depth}&&abs(leaf.x)<${desk.half+.076}){
        foot=texture(footings,(leaf+vec2(4.,12.))/vec2(8.,12.)).r;
      }
      float ao=foot*(.297+.703*smoothstep(.046,.851,skyAccess));
      float admittance=1.-smoothstep(8.842,9.43,length(P.xz+(19.46-P.y)*moonLight.xz/moonLight.y));
      float zenith=admittance*visibility(moonMap,moonSpace,P+N*.039,.001314);
      float side=visibility(keyMap,keySpace,P+N*.046,.001629)*east;
      float pool=1.-smoothstep(.827,3.669,length(vec3(P.x+4.616,P.y-4.237,P.z-5.891)));
      float rake=1.-smoothstep(1.12,4.774,abs(P.z-8.811));
      float ambient=.38+.235*(1.-baseRing)+.125*east+.181*west+.429*pool;
      ambient*=1.-.176*high;
      vec3 cool=vec3(.176,.246,.368),warm=vec3(.277,.263,.206);
      vec3 hemi=mix(cool,warm,east)*mix(.571,1.37,up);
      vec3 colour=a*hemi*ambient;
      vec3 env=roomReflection(R,rough,polish);
      float coat=ambient*.541+.142*side+.487*pool;
      float gallery=west*(1.-smoothstep(3.916,10.141,abs(P.z-6.534)))*(1.-high);
      coat+=gallery*.138;
      colour+=env*mix(f0,vec3(1.),.61*edge)*coat;
      // Directional return from the skylight, silver-blue on the steel
      // above the tray, and from the gauze lining the west gallery.
      vec3 skylight=normalize(vec3(2.189,19.46,6.947)-P);
      vec3 screen=normalize(vec3(-14.981,5.89,6.227)-P);
      vec3 paper=normalize(vec3(11.33,4.93,8.741)-P);
      colour+=brdf(skylight,V,N,a,f0,max(.437,rough))*vec3(.592,.828,1.093)
        *(.073+.239*high+.292*west+.868*pool);
      colour+=brdf(screen,V,N,a,f0,max(.421,rough))*vec3(.549,.524,.517)
        *(.061+.208*west+.375*pool);
      colour+=brdf(normalize(vec3(1.,.866,.31)),V,N,a,f0,max(.372,rough))
        *vec3(.508,.532,.618)*gallery;
      colour+=brdf(paper,V,N,a,f0,max(.396,rough))*vec3(1.161,1.094,1.131)
        *(.023+.169*east+.364*counter);
      // Broad diffuse bounce below the paper transom, including the
      // front-facing wood carving and the folded edge of the ticket.
      vec3 fill=normalize(vec3(6.521,3.685,9.558)-P);
      float bar=1.-smoothstep(.743,2.981,abs(P.y-1.364));
      colour+=brdf(fill,V,N,a,f0,max(.433,rough))*vec3(1.,.812,.531)
        *counter*bar*(.149+.385*rake);
      colour+=(a+.236*f0)*vec3(.869,.647,.247)*(.062*east+.062*counter+.046*low*east);
      // Interreflection on the jambs of the high translucent screen.
      float arch=smoothstep(9.62,11.17,P.x)*(1.-smoothstep(11.49,13.274,P.x));
      float frame=arch*smoothstep(2.28,3.754,P.y)*(1.-smoothstep(5.1,6.65,P.y))
        *(1.-smoothstep(2.173,4.494,abs(P.z-8.814)));
      colour+=(a+.448*f0)*vec3(.997,1.151,1.457)*frame*.631;
      // Warmth visible on the doors behind the upper tiers of candles.
      vec3 toWax=vec3(.795,2.444,5.3)-P;
      float fire=falloff(toWax*vec3(.674,.601,.816));
      colour+=vec3(1.269,.714,.273)*fire*(brdf(normalize(toWax),V,N,a,f0,max(.492,rough))+.073*a);
      // Light on the pavement is broader than the sharply defined slot
      // above the arm. Keep the nearest floor on the entrance side dark.
      float slit=P.z+.121*(P.x+7.196)-10.918;
      float fan=(1.-smoothstep(.334,1.459,abs(slit)))*(1.-smoothstep(2.633,5.47,abs(P.x+6.649)));
      float crossZ=P.z-.387*(P.x-6.)-10.826;
      float crossing=1.-smoothstep(.563,1.565,abs(crossZ));
      float stripe=1.-.321*smoothstep(.133,.338,abs(sin(3.37*crossZ)));
      float windowFoot=crossing*stripe*(1.-smoothstep(.586,1.932,abs(P.x-6.131)));
      colour+=(a+.097*f0)*lower*up*(vec3(.914,1.254,1.691)*fan*2.916
        +vec3(4.21,2.086,.982)*windowFoot);
      if(floor)colour+=pavement(R,rough);
      colour*=ao;
      // Both sources are filtered identically at rest and while walking.
      if(zenith>0.){
        float shaft=.431+4.86*pool+.642*high+.259*west;
        colour+=brdf(moonLight,V,N,a,f0,max(.238,rough))*vec3(1.66,2.43,3.373)*shaft*zenith*foot;
      }
      if(side>0.){
        vec3 direction=normalize(keyLight-vec3(6.,5.,7.));
        colour+=brdf(direction,V,N,a,f0,max(.301,rough))*vec3(1.816,1.645,1.321)*side*foot;
      }
      if(P.y<6.63){
        vec4 light=texture(lanterns,(P+vec3(16.,.4,22.))/vec3(32.,7.2,44.));
        if(light.a>.001){
          vec3 L=normalize(light.rgb-vec3(128./255.)+vec3(0.,.0001,0.));
          vec3 spot=brdf(L,V,N,a,f0,max(.337,rough));
          colour+=vec3(2.041,1.037,.403)*light.a*ao*(spot+.112*a+.032*f0);
        }
      }
      return colour;
    }
    vec3 haze(vec3 colour,float dist,float emitter){
      float west=1.-smoothstep(-13.732,-4.641,P.x);
      float east=smoothstep(8.57,11.743,P.x)*(1.-smoothstep(3.717,11.956,abs(P.z-9.64)));
      float spill=.55*smoothstep(6.22,10.164,P.x)*smoothstep(12.7,16.622,P.z);
      east*=1.-.51*smoothstep(12.26,17.715,P.z);
      east=max(east,spill);
      float layer=smoothstep(1.03,11.434,P.y);
      float farRoom=smoothstep(4.111,26.308,dist);
      float density=(.0115+.0024*west+.037*east)*dist*smoothstep(1.337,10.726,dist);
      vec3 air=mix(vec3(.078,.104,.159),vec3(.047,.075,.124),layer);
      air=mix(air,vec3(.223,.231,.202),east*(1.-layer));
      return mix(air,colour,exp(-density*(1.-.71*emitter)*(.751+.249*farRoom)));
    }`;
  const focalPlanes=[17.86,6.34,2.104,1.486,13.33,4.786,3.576,3.54];
  function focus(i,p){
    const start=focalPlanes[i]??4.172;
    // Close the aperture gradually on leaving either of the macro views.
    // Position, rather than motion state, keeps the final frame in focus.
    if(i!==2&&i!==3)return start;
    const [x,,z]=i===2?fanwuPlan.birdLens:fanwuPlan.ledgerLens;
    return Math.min(7.4,Math.hypot(start,p.x-x,p.z-z));
  }
  return {
    title:['蕃武庫','領取處'],moonDir,moon:beam(moonDir,[0,6,0],24.23,2048),
    key:beam(east,[6,5,7],21.72,1536),environment,sky,skyline:'',horizon:'.113,.127,.138',
    uniforms:{reflectionLevel:{value:-1}},declarations:'uniform float reflectionLevel;',
    shade,air,customSurface:fanwuSurfaces(),waterY:0,waterShadow:'1.',reach:59,
    contactAtlas:true,probes:['fanwu','fanwuDesk'],
    probeBlend:'smoothstep(3.57,8.536,P.x)*(1.-smoothstep(3.443,9.696,abs(P.z-9.343)))',
    focus,aperture:'mix(.0063,.0031,smoothstep(2.15,3.54,focal))',
    scatter:'local.g*vec3(.116,.224,.395)+local.b*vec3(.363,.368,.352)+local.a*vec3(.098,.184,.347)',
    compose:'c=clamp(mix(vec3(luminance(c)),c,.912)*vec3(.986,1.,.988)-vec3(.006,.006,.011),0.,1.);'
  };
}
