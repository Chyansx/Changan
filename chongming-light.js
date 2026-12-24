// One compact light field follows the actual cages, desk-height lamps
// and low rail wicks. No screen-space sprites or lights follow the lens.
const chongmingField={
  cells:[120,56,208],origin:[-30,-1,-29],step:.5,
  range:(y,size,name)=>{
    if(name==='qingLampPaper')return size.x*6.39;
    if(name==='courtLumen')return 4.12;
    if(name==='jadeCage')return 3.76*size.x;
    return y<1?1.269:2.195;
  }
};

function chongmingLight(T){
  // Both oblique beams pass through the real opening. Their two fixed
  // frusta cover the octagon from the floor to the upper lantern.
  const sunDir=[.247,1,-.162],fillDir=[-.218,1,.26];
  const sunlight=(axis,size)=>[new T.OrthographicCamera(-47,47,47,-47,1,113),
    [58*axis[0],83,58*axis[2]],[0,25,0],size];
  const environment={lanterns:{value:null},vapour:{value:null}};
  const sky=`
    float cloud=fBm(d.xz*3.417+.539*fBm(d.xz*19.116));
    float corona=exp(-4.74*distance(d,normalize(moonDir)));
    vec3 sky=vec3(2.172,2.068,1.788)*(.481+.851*cloud)+corona*vec3(5.52,5.17,4.14);
    sky=mix(vec3(.424,.506,.571),sky,smoothstep(-.237,.926,d.y));
  `;
  const octagon=`
    float courtRadius(vec2 p){
      vec2 a=abs(p);
      return max(max(a.x,a.y),.70710678*(a.x+a.y));
    }`;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform sampler2D vapour;
    uniform vec3 moonLight;
${interiorMist}
${octagon}
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz,ray=mat3(observer)*normalize(p);
      float dist=min(length(p),127.);
      // Integrate over only the part of the ray in the tall chamber.
      // This keeps the lamp gallery dark when the near wall occludes it.
      float nearT=0.,farT=dist;
      if(ray.z<-.0001)nearT=clamp((30.2-eye.z)/ray.z,0.,dist);
      else if(ray.z>.0001)farT=min(dist,max(0.,(30.2-eye.z)/ray.z));
      if(ray.y>.0001)farT=min(farT,(52.-eye.y)/ray.y);
      vec3 energy=vec3(0.);
      if(farT>nearT){
        float dt=(farT-nearT)/20.;
        vec3 stepV=ray*dt,q=eye+ray*nearT+stepV*jitter;
        vec3 uv=(moonSpace*vec4(q,1.)).xyz,du=(moonSpace*vec4(stepV,0.)).xyz;
        vec3 uv2=(keySpace*vec4(q,1.)).xyz,du2=(keySpace*vec4(stepV,0.)).xyz;
        for(int i=0;i<20;i++){
          float h=clamp(q.y/48.,0.,1.);
          float r=courtRadius(q.xz);
          float mask=1.-smoothstep(15.5,30.,r);
          float light=textureLod(moonMap,uv,0.);
          float east=textureLod(keyMap,uv2,0.);
          // Wall and lantern-glass boundaries stop the lit vapour. Outside
          // the shadow map a clear texel is not sunlight in the next street.
          float volume=(1.-smoothstep(27.,30.,r))*(1.-smoothstep(50.,52.,q.y));
          float sun=.13*mask+volume*(.68*light+.19*east);
          float fill=.0044+.0163*h+.023*h*h;
          energy.x+=sun*fill;
          // A lower bank catches the returning light from the paving.
          // It fades before the upper grille so the fret stays legible.
          float lower=1.-smoothstep(.24,.68,h);
          energy.y+=mask*((.0038+.011*h)*(.63+.37*east)+lower*.0129);
          float rim=1.-smoothstep(9.,19.,r);
          energy.z+=rim*smoothstep(.611,1.,h)*(.113+.323*sun);
          q+=stepV;uv+=du;uv2+=du2;
        }
        float forward=.869+.307*pow(max(0.,dot(ray,moonLight)),3.);
        float bank=smoothstep(.7,31.,farT-nearT);
        energy*=dt*vec3(.487*forward,.496,.171)*(.627+.373*bank);
      }
      // A few thin, cool wisps hang beside the lower steps. They end
      // behind the actual parapets and never bleed onto the foreground.
      if(max(eye.z,eye.z+dist*ray.z)>29.){
        energy.y+=.242*wisp(eye,ray,dist,vec3(-13.744,.252,36.85),
          vec3(3.131,.442,2.638),vec2(.054,.137));
        energy.y+=.226*wisp(eye,ray,dist,vec3(11.812,.029,37.22),
          vec3(3.624,.386,2.456),vec2(-.034,-.088));
      }
      return clamp(energy,0.,1.);
    }
  `;
  const p=chongmingPlan;
  const shade=`
    uniform highp sampler3D lanterns;
${octagon}
${chongmingNeedle}
    vec3 ceiling(vec3 R,float rough,float polish){
      // A bright ring of reflected sky crosses the bent plates at
      // grazing angles. The two probes return the darker room beyond it.
      float y=max(.026,R.y);
      float t=(48.-P.y)/y;
      float radial=courtRadius(P.xz+R.xz*t);
      float blur=rough*13.;
      float edge=1.-smoothstep(17.6-blur,18.3+blur,radial);
      float neck=smoothstep(.021,.351,R.y)*edge;
      float window=(74.-P.z)/max(.037,R.z);
      vec2 paper=P.xy+R.xy*window;
      float glazing=(1.-smoothstep(10.,14.,abs(paper.x)))*
        (1.-smoothstep(2.11,8.97,abs(paper.y-9.4)))*smoothstep(.04,.62,R.z);
      float landing=1.-smoothstep(27.,40.,P.z);
      vec3 light=mix(vec3(.079,.059,.044),vec3(.181,.196,.208),.5+.5*R.y);
      light*=.72+.41*landing;
      light+=vec3(.189,.174,.128)*glazing;
      vec3 room=surroundings(light,R,rough,.551*polish);
      return room+vec3(1.78,1.704,1.441)*neck*landing;
    }
    float nearFoot(vec2 p){
      vec2 q=vec2(abs(p.x),p.y);
      float seal=courtRadius(q-vec2(15.26,14.86));
      float plinth=max(abs(q.x-7.79),abs(q.y-22.5));
      float pad=length(p);
      return (.236+.764*smoothstep(3.393,5.132,seal))*
        (.292+.708*smoothstep(1.316,2.572,plinth))*
        (.38+.62*smoothstep(9.247,11.196,pad));
    }
    // Project the reflected ray onto the stepped bank. On a regular
    // stair the ray gains a fixed height per tread, so the first visible
    // riser and the distance from its copper lip need no search.
    vec3 channel(vec3 R,vec3 V,vec3 N,vec3 env){
      const float tread=${((p.toe-p.side)/p.lowerSteps).toFixed(7)};
      const float rise=${((p.mid-p.bed)/p.lowerSteps).toFixed(7)};
      float y=max(.017,R.y);
      vec2 lip=P.xz+R.xz*((${p.mid}-P.y)/y);
      float run=max(.012,-R.z);
      float slope=y/run;
      float reach=P.z-${p.toe};
      float gain=rise-tread*slope;
      float index=max(0.,ceil((P.y+reach*slope+(${-p.bed}-rise))/max(.0001,gain)));
      float hit=reach+tread*min(index,${p.lowerSteps}.);
      float h=P.y+hit*slope+${-p.bed}-rise*index;
      float x=abs(P.x+R.x*(hit/run));
      float bank=step(.001,gain)*step(index,${p.lowerSteps-1}.)*
        smoothstep(4.1,4.238,x)*(1.-smoothstep(16.793,16.94,x));
      float moulding=smoothstep(.086,.136,h);
      float line=1.-smoothstep(.004,.024,abs(h-(rise-.041)));
      vec3 stair=vec3(.019,.025,.037)+vec3(.081,.092,.115)*moulding
        +vec3(.204,.134,.051)*line;
      float slot=smoothstep(4.05,4.846,abs(P.x))*(1.-smoothstep(15.72,16.969,abs(P.x)));
      float sky=smoothstep(.105,.614,y)*(1.-smoothstep(28.3,36.7,lip.y));
      float glint=1.-smoothstep(.061,.506,abs(abs(lip.x)-2.957));
      float gate=1.-smoothstep(.4,1.581,abs(lip.y-32.734));
      vec3 pool=.921*env+vec3(.077,.121,.179)*(sky+.33*gate);
      pool+=vec3(.88,.616,.221)*glint*gate;
      pool=mix(pool,stair,bank);
      float ripples=n(P.xz*vec2(1.71,8.96));
      vec3 tint=vec3(.021,.068,.097)*(.327+.227*ripples);
      float f=.166+.731*fifth(1.-sat(dot(V,N)));
      float shore=smoothstep(-.07,.422,min(reach,${p.apron}-P.z));
      return mix(tint,pool,f)*(.449+.551*slot)*(.591+.409*shore);
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 R=reflect(-V,N);
      vec3 diffuse=base*(1.-.891*metal),f0=mix(vec3(.036),base,metal);
      vec3 env=ceiling(R,rough,mode==57.?.854:polish);
      float rim=fifth(1.-sat(dot(N,V)));
      float h=smoothstep(3.23,37.4,P.y);
      float r=courtRadius(P.xz);
      float high=1.-smoothstep(21.3,30.,r);
      float core=1.-smoothstep(3.7,17.6,r);
      float well=1.-smoothstep(29.,46.,P.z);
      float floorBounce=1.-smoothstep(.41,12.7,P.y);
      float upward=sat(.463+.574*N.y);
      float occlusion=.242+.758*smoothstep(.019,.731,skyAccess);
      float sun=0.,key=0.;
      vec3 fill=normalize(keyLight-vec3(0.,25.,0.));
      if(P.z<30.5){
        sun=visibility(moonMap,moonSpace,P+N*.051,.00112);
        key=visibility(keyMap,keySpace,P+N*.056,.00154);
      }
      float room=.294+.051*well+.122*high+.117*h+.062*core;
      vec3 air=mix(vec3(.211,.191,.143),vec3(.279,.322,.391),upward);
      vec3 colour=diffuse*air*room;
      colour+=env*mix(f0,vec3(.957),.731*rim)*(.793*room+.219*sun+.103*key);
      colour*=occlusion;
      float top=.319+.681*smoothstep(2.86,23.19,P.y);
      top*=1.-smoothstep(17.,27.,P.z);
      if(sun>0.)colour+=brdf(moonLight,V,N,diffuse,f0,max(.27,rough))*
        vec3(1.894,1.714,1.347)*sun*top;
      if(key>0.)colour+=brdf(fill,V,N,diffuse,f0,max(.32,rough))*
        vec3(.585,.661,.84)*key*top;
      // The upper window has a finite angular size. A broad highlight
      // reaches faces hidden from the two directional shafts.
      if(well>0.){
        vec3 L=normalize(vec3(-1.416,48.,1.917)-P);
        vec3 over=brdf(L,V,N,diffuse,f0,max(.424,rough));
        float amount=well*(.073+.129*core+.227*high+.29*h);
        colour+=vec3(.851,.859,.768)*amount*over*occlusion;
        float against=1.-smoothstep(1.83,6.397,P.y);
        vec3 returnLight=normalize(vec3(0.,3.13,2.47)-P);
        vec3 reflected=brdf(returnLight,V,N,diffuse,f0,max(.521,rough));
        colour+=vec3(.326,.321,.309)*reflected*occlusion*well*(.197+.396*core+.272*against);
      }
      // Light from the white court seen through the grille, and a much
      // weaker wash from the translucent upper windows in the other direction.
      vec3 window=normalize(vec3(.17,17.339,9.318)-P);
      vec3 front=brdf(window,V,N,diffuse,f0,max(.417,rough));
      float entry=1.-smoothstep(3.697,32.388,abs(P.z-36.615));
      colour+=vec3(.461,.422,.315)*front*occlusion*(.17+.728*entry+.32*core);
      // Reflected sky on the inward-facing seal dies and at the
      // top of the paired posts below them. Keep the returns darker.
      float glancing=1.-smoothstep(13.58,23.7,abs(P.z-14.72));
      if(glancing>.0){
        vec3 opposite=normalize(vec3(-2.611,42.26,6.132)-P);
        vec3 plane=brdf(opposite,V,N,diffuse,f0,max(.34,rough));
        colour+=plane*vec3(.811,.674,.424)*glancing*occlusion*(.233+.895*h);
        colour+=vec3(.134,.113,.074)*glancing*occlusion*f0*(.196+.637*h);
        // Broad return of the lit gallery. An inward-facing die sees
        // the whole strip, while the side and rear faces see dark walls.
        vec3 fromHall=normalize(vec3(.73,25.938,31.948)-P);
        float strip=smoothstep(.38,.947,dot(fromHall,N))*occlusion;
        float shoulder=smoothstep(5.8,13.771,abs(P.x))*glancing;
        float facing=1.-smoothstep(17.,26.,abs(P.x));
        float band=shoulder*facing*strip*(.184+1.473*h);
        colour+=band*(diffuse+f0)*vec3(.533,.436,.295);
        // The chamfers and the raised lips of each stamp see a longer
        // reflection of the clerestory than the flat, recessed dies.
        float glint=smoothstep(-.093,.246,N.y)*smoothstep(.51,.87,skyAccess);
        colour+=vec3(.874,.766,.563)*shoulder*facing*occlusion*
          (.112*diffuse+(.044+.852*glint)*h*(diffuse+f0));
      }
      if(P.z>19.){
        vec3 paper=normalize(vec3(-1.627,11.416,74.453)-P);
        colour+=vec3(.295,.297,.333)*occlusion*brdf(paper,V,N,diffuse,f0,max(.427,rough))
          *smoothstep(19.,66.,P.z);
        float door=smoothstep(62.,74.44,P.z);
        colour+=vec3(.357,.289,.196)*occlusion*door*(diffuse+.396*f0)*(.576-.349*N.z);
      }
      vec3 rebound=vec3(.161,.141,.112)*(diffuse+.484*f0)*occlusion;
      colour+=rebound*(.209+.36*well+.191*floorBounce+.419*h)*(.732-.491*N.y);
      if(P.y<27.){
        vec4 lamp=texture(lanterns,(P+vec3(30.,1.,29.))/vec3(60.,28.,104.));
        if(lamp.a>.002){
          vec3 L=normalize(lamp.rgb-vec3(128./255.)+vec3(0.,.0001,0.));
          vec3 copper=brdf(L,V,N,diffuse,f0,max(.364,rough));
          colour+=vec3(2.079,1.168,.348)*lamp.a*occlusion*(.251*diffuse+copper+.093*f0);
        }
      }
      if(mode==49.&&N.y>.45){
        if(P.z<26.)colour*=nearFoot(P.xz);
        float stain=1.-smoothstep(.34,1.517,abs(abs(P.x)-3.478));
        float bridge=1.-smoothstep(37.4,41.97,P.z);
        colour*=1.-.348*stain*bridge*smoothstep(25.6,27.3,P.z);
        colour+=vec3(.022,.028,.039)*rim*occlusion*entry;
      }
      if(P.z>24.2&&P.z<42.){
        float water=smoothstep(2.189,6.941,abs(P.x))*(1.-smoothstep(1.24,4.196,P.y));
        float bank=smoothstep(24.3,31.2,P.z)*(1.-smoothstep(39.,42.,P.z));
        // Side walls close off most of the light returning from the
        // channel. The outer end sees a broken reflection of the grille.
        float lip=smoothstep(30.68,32.712,P.z)*(1.-smoothstep(.69,1.09,P.y));
        float slot=smoothstep(9.87,13.971,abs(P.x+.018*P.z)+.731*n(P.xz*1.623));
        float pool=water*bank*occlusion;
        colour*=1.-.297*lip*water*bank*(1.-.64*slot);
        colour+=vec3(.016,.028,.052)*pool*(.632+.489*upward)*mix(1.,.078+.754*slot,lip);
      }
      if(mode==50.){
        colour*=.613;
      }
      // The pale sill opposite the brasswork returns a narrow wash
      // of warm light. The lead and the jade remain comparatively dark.
      if(mode==39.){
        float polished=smoothstep(.219,.841,base.r)*occlusion;
        float white=smoothstep(.29,.519,base.b);
        vec3 sheen=mix(vec3(1.,.821,.433),vec3(1.,.968,.844),white);
        float feather=smoothstep(.172,.96,dot(N,vec3(.186,.448,.874)));
        float altar=core*smoothstep(4.411,9.341,P.y);
        colour+=sheen*polished*(.026+.52*h+.266*altar)*(.274+.726*feather);
        colour+=sheen*white*occlusion*.536*altar;
      }
      if(mode==41.)colour+=base*occlusion*vec3(.032,.097,.121);
      return mode==57.?channel(R,V,N,env):colour;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float high=smoothstep(2.,42.,P.y);
      float court=1.-smoothstep(7.,49.,P.z);
      vec3 air=mix(vec3(.152,.138,.116),vec3(.178,.173,.147),court);
      air+=vec3(.119,.113,.092)*high;
      float depth=min(46.,dist)*.00676+max(0.,dist-46.)*.00209;
      depth+=smoothstep(12.,45.,dist)*.141*court*(1.-.365*high);
      float transmission=exp(-depth*(1.-.588*emitter));
      return mix(air,c,transmission);
    }
  `;
  function focus(i,p){
    if(i===3)return Math.max(2.26,Math.hypot(Math.abs(p.x)-15.26,p.y-8.535,p.z-14.86)-2.871);
    return Math.max(2.394,Math.hypot(p.x,p.y-9.624,p.z)*.811);
  }
  return {
    title:'大理寺',moonDir:sunDir,moon:sunlight(sunDir,2048),key:sunlight(fillDir,1536),
    environment,sky,skyline:'',horizon:'.149,.134,.107',
    uniforms:{reflectionLevel:{value:-3}},declarations:'uniform float reflectionLevel;',
    shade,air,customSurface:chongmingSurfaces(),waterY:-2,waterShadow:'1.',reach:116,
    contactAtlas:true,probes:['chongming','chongmingGate'],probeBlend:'smoothstep(16.68,43.66,P.z)',
    focus,aperture:'.00187',
    scatter:'local.g*vec3(.517,.506,.415)+local.b*vec3(.221,.253,.283)+local.a*vec3(1.131,1.118,1.063)',
    compose:'c=clamp(c*vec3(.98,.976,.959)-vec3(.004,.009,.027),0.,1.);'
  };
}
