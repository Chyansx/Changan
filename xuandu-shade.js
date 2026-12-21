// The HDR plate already has a depth attachment. Only the two water
// surfaces mark their pixels with zero alpha. At the edges of the plate,
// behind foreground objects and in the whitewater, defer to the static
// probes. This avoids drawing the valley twice per pond on integrated GPUs.
const xuanduPoolRays=`
  uniform mat4 observer;
  uniform sampler2D vapour;
  vec2 onPlate(vec3 p){
    return .5*(1.-jitter-p.xy/(p.z*rayScale));
  }
  float drift(vec2 v){return textureLod(vapour,(v+.5)/256.,0.).r;}
  vec3 bankReflection(vec3 pool,float depth){
    vec3 p=vec3((uv0*2.-1.+jitter)*rayScale,-1.)*depth;
    mat3 axes=mat3(observer);
    vec3 dir=axes*normalize(p);
    if(dir.y>-.018||dir.y<-.831)return pool;
    vec2 x=(observer[3].xyz+axes*p).xz;
    float reach=smoothstep(.86,5.63,length(x+vec2(15.04,46.017)));
    if(reach<=.001)return pool;
    vec2 k=x*vec2(.866,3.129);
    float swell=drift(k+.644*drift(x*1.416));
    float fine=drift(k*2.13+swell*3.12);
    float grain=drift(k*5.97+1.471*fine);
    float crease=drift(k.yx*vec2(.912,4.158)+swell);
    vec2 tilt=vec2(crease+.477*grain-.7385,swell+.622*fine+.293*grain-.9575);
    vec3 up=normalize(vec3(.068*tilt.x,1.,.068*tilt.y));
    vec3 ray=reflect(dir,up)*axes;
    float jump=.042+.006*depth,lo=0.,hi=.0;
    for(int j=0;j<21;j++){
      hi+=jump;
      vec3 q=p+ray*hi;
      if(q.z>=-.18)return pool;
      vec2 uv=onPlate(q);
      if(any(greaterThan(abs(uv-.5),vec2(.5))))return pool;
      float gap=-q.z-viewZ(uv);
      if(gap>0.){
        // A coarse ray step brackets the far bank. Refine in perspective
        // along the ray and reject a discontinuity at a nearer silhouette.
        for(int i=0;i<5;i++){
          float t=.5*(lo+hi);
          vec3 test=p+ray*t;
          if(-test.z>viewZ(onPlate(test)))hi=t;
          else lo=t;
        }
        q=p+ray*hi;uv=onPlate(q);
        gap=abs(-q.z-viewZ(uv));
        float error=gap/(.067+.036*hi+.007*depth);
        float edge=max(abs(uv.x-.5),abs(uv.y-.5));
        float confidence=(1.-smoothstep(.404,.495,edge))*(1.-smoothstep(.261,1.,error));
        confidence*=smoothstep(.041,.15,hi)*(1.-smoothstep(38.,64.,depth));
        vec4 reflected=textureLod(plate,uv,0.);
        float fresnel=pow(1.-clamp(-dot(dir,up),0.,1.),5.);
        float strength=(.199+.65*fresnel)*reach*confidence*reflected.a;
        return mix(pool,min(reflected.rgb,vec3(2.4))*vec3(.764,.912,.971),clamp(strength,0.,.877));
      }
      lo=hi;
      jump*=1.246;
    }
    return pool;
  }`;

// Shading shared by the stone banks, the residence and the lower court.
// Positions used for the narrow windows are calculated from the same
// survey as the standing screens, never from the position of the lens.
function xuanduShade(){
  const {home,study,hill}=xuanduPlan;
  const {slit}=study,lightZ=study.screen-slit.back;
  const c=Math.cos(home.yaw),s=Math.sin(home.yaw);
  const point=(x,y,z)=>'vec3('+xuanduStudyPoint(x,y,z).join(',')+')';
  return `
    uniform highp sampler3D lanterns,reading;
    uniform highp samplerCube waterLight,ridgeLight;
    uniform highp sampler2DShadow courtShadow;
    uniform mat4 courtSpace;
    vec2 housePlan(vec2 X){
      return mat2(${c},${s},${-s},${c})*(X-vec2(${home.x},${home.z}));
    }
    float houseInside(vec2 p,float y){
      vec2 q=abs(p+vec2(.48,1.5))-vec2(12.24,4.84);
      float dy=abs(y-11.876)-2.025;
      return 1.-smoothstep(-.078,.082,max(dy,max(q.x,q.y)));
    }
    float inGrove(vec2 p){
      return 1.-smoothstep(12.31,22.93,length((p+vec2(3.98,82.52))*vec2(1.,.614)));
    }
    // The tea service stands between two banks of paper windows. Trace the
    // reflected direction into the last bay on each wall. Blur the muntins
    // into the paper as the reflected footprint grows across the glaze.
    vec3 teaWindows(vec2 h,vec3 R,float rough){
      vec2 dir=mat2(${c},${s},${-s},${c})*R.xz;
      bool south=dir.y>0.;
      float travel=((south?${home.front}:${home.back})-h.y)/max(.08,abs(dir.y));
      float t=abs(travel);
      vec2 q=vec2(h.x,P.y-${home.y+home.deck})+vec2(dir.x,R.y)*t;
      float v0=south?.742:.698,v1=south?2.811:3.459;
      vec2 rim=min(q-vec2(8.03,v0),vec2(${home.right},v1)-q);
      float blur=.037+.863*rough*rough*t;
      float pane=smoothstep(-blur,blur,min(rim.x,rim.y));
      float frame=abs(fract((q.x-8.03)*${21/(home.right-8.03)})-.5);
      float bars=1.-smoothstep(.046,.179,frame);
      float mask=mix(1.-bars,.77,smoothstep(.04,.31,blur));
      return (south?vec3(.923,.672,.395):vec3(.534,.818,1.))*
        pane*mask*smoothstep(.09,.33,abs(dir.y))*(.48+.419*sat(q.y-1.11));
    }
    float sunshine(vec3 normal){
      float high=1.-smoothstep(31.67,43.77,length(P.xz+vec2(21.,78.)));
      float moon=high==1.?0.:visibility(moonMap,moonSpace,P+.115*normal,.000873);
      float pale=high==0.?0.:visibility(keyMap,keySpace,P+.059*normal,.000937);
      return mix(moon,pale,high);
    }
    // Oblique ripples, a dark bed and the local bank reflected at a
    // grazing angle. The two cube maps are sampled in their own basins.
    vec3 stillPool(vec3 normal,vec3 V,float dist){
      vec2 x=P.xz;
      float fade=1.-smoothstep(33.,93.,dist);
      vec2 k=x*vec2(.866,3.129);
      float swell=n(k+.644*n(x*1.416));
      float fine=n(2.13*k+3.12*swell);
      float ripple=n(5.97*k+1.471*fine);
      float crease=n(vec2(k.y,k.x)*vec2(.912,4.158)+swell);
      bool high=P.y>6.;
      vec2 offsetJet=x-vec2(-15.04,-46.017);
      float impact=length(offsetJet*vec2(.748,1.));
      float tumble=1.-smoothstep(.497,6.716,impact);
      vec2 tilt=vec2(crease+.477*ripple-.7385,swell+.622*fine+.293*ripple-.9575);
      tilt*=.026+fade*(.084+.294*tumble);
      float froth=0.;
      if(tumble>0.){
        // Shells of entrained air at different radii wind around one
        // another. Distort both the normal and the breaking crest in the
        // same coordinate system to keep them attached at grazing angles.
        vec2 drift=x+.41*vec2(swell-.5,crease-.5);
        float twist=fBm(drift*1.467);
        float surf=n(4.31*drift+twist*2.841);
        float crest=impact+1.143*twist+.241*surf+.133*ripple;
        float front=sin(9.74*crest+2.231*swell+1.107*crease);
        float filaments=n(13.71*drift+surf*2.19);
        float bubble=n(x*73.22+1.271*filaments);
        vec2 outward=offsetJet/max(.174,length(offsetJet));
        tilt+=tumble*outward*(.162*front+.218*(surf-.5));
        float line=smoothstep(.689,.984,front+.237*(filaments-.5));
        float jet=length(vec2(max(0.,abs(offsetJet.x)-2.07),offsetJet.y+.197*offsetJet.x*offsetJet.x));
        float bed=1.-smoothstep(.129,1.113,jet+.331*twist-.451*surf);
        float broken=.377*surf+.347*filaments+.242*bubble+.154*line+.175*twist;
        froth=sat(.48*bed+.96*tumble*smoothstep(.581,.843,broken+.19*bed));
      }
      vec3 N=normalize(normal+vec3(tilt.x,0.,tilt.y));
      vec3 R=reflect(-V,N);
      float edge=fifth(1.-sat(dot(N,V)));
      vec3 centre=high?vec3(-5.86,9.084,-70.687):vec3(42.17,-.392,24.37);
      vec3 offset=P-centre;
      float local=1.-smoothstep(8.,high?22.:27.,length(offset.xz));
      vec3 sampleDir=normalize(R*(high?20.4:31.97)+offset*local);
      vec3 env=high?textureLod(ridgeLight,sampleDir,1.07).rgb:textureLod(waterLight,sampleDir,1.19).rgb;
      vec3 sky=mix(vec3(.011,.026,.032),vec3(.128,.234,.317),smoothstep(.003,.287,R.y));
      vec3 reflection=mix(sky,4.*env*env,.21+.714*local);
      float silver=sat(dot(R,moonLight));
      float light=sunshine(normal);
      reflection+=vec3(.481,.738,.936)*light*(.66*pow(silver,22.)+6.73*pow(silver,288.));
      float bottom=fBm(x*1.645+tilt*5.31);
      vec3 depth=mix(vec3(.008,.028,.03),vec3(.023,.081,.072),bottom);
      depth*=.39+.551*light+.277*fine;
      if(high)reflection*=vec3(.521,.604,.756);
      vec3 pool=mix(depth,reflection,.129+.708*edge);
      vec3 foam=vec3(.392,.573,.648)*(.396+.317*light+.478*ripple);
      return mix(pool,foam,froth);
    }
    vec3 localLight(vec4 data,vec3 V,vec3 normal,vec3 a,vec3 f0,float rough){
      if(data.a<.001)return vec3(0.);
      vec3 L=normalize(data.rgb-vec3(128./255.)+vec3(.0,.0001,.0));
      vec3 light=brdf(L,V,normal,a,f0,max(.312,rough));
      return vec3(2.431,1.231,.476)*data.a*(light+.113*a+.032*f0);
    }
    vec3 studyLight(vec2 p,vec3 N,vec3 V,vec3 a,vec3 f0,float rough,vec3 R){
      // North paper, the narrow lights beside the hinge straps, the round
      // opening to the south and a lower, softer bounce off the timber floor.
      vec3 paper=${point(-.954,2.677,-6.314)}-P;
      vec3 window=${point(0,1.874,3.332)}-P;
      vec3 sill=${point(-4.417,2.186,-1.711)}-P;
      float rim=1.-smoothstep(1.62,4.017,abs(p.x));
      float screen=1.-smoothstep(.219,1.124,abs(p.y-(${study.screen})));
      float table=1.-smoothstep(.794,2.934,length((p+vec2(0.,2.891))*vec2(.726,1.)));
      // The window on the east wall illuminates the body through the
      // glaze. Keep specular reflection independent of pigment lighting.
      vec3 east=normalize(${point(3.49,1.46,-1.543)}-P);
      bool china=mode==${xuanduFinish.china}.;
      vec3 clay=a;
      if(china)a*=1.-table*.91;
      float shaft=visibility(courtShadow,courtSpace,P+.014*N,.002316);
      float edge=1.-smoothstep(.023,.391,abs(abs(p.x)-.967));
      float north=(.071+.37*edge+.171*table)*(.243+.757*shaft);
      float cool=.052+.474*falloff(sill*.532);
      vec3 colour=brdf(normalize(paper),V,N,a,f0,max(.29,rough))*vec3(1.189,1.095,.726)*north;
      colour+=brdf(normalize(sill),V,N,a,f0,max(.381,rough))*vec3(.583,.935,1.293)*cool;
      vec3 key=normalize(window);
      float pane=.046+.301*falloff(window*.733)+.091*rim*table;
      colour+=brdf(key,V,N,a,f0,max(.312,rough))*vec3(.491,.848,1.044)*pane;
      // The paper at the hinge is also a broad side light. Its reach
      // falls off sharply across the table and along the inset screen.
      vec3 join=${point(-slit.offset,1.64,lightZ)}-P;
      float reach=falloff(join*.746)*(.25+.75*shaft);
      float silkSource=table*(.093+1.174*reach)+screen*.171;
      colour+=brdf(normalize(join),V,N,a,f0,max(.461,rough))*vec3(1.054,.912,.621)*silkSource;
      // The blue shoulder on a celadon vessel faces the side lights.
      // A face turned away from both receives only the room bounce.
      if(china){
        float blue=smoothstep(-.431,1.,dot(N,east));
        float white=smoothstep(.62,1.,dot(N,normalize(sill)))*smoothstep(.18,.95,N.y);
        colour+=clay*vec3(.338,.666,.958)*table*smoothstep(-.714,.52,N.y)*
          (.271+.729*skyAccess)*(blue+.279*white);
      }
      colour+=(a+.361*f0)*vec3(.12,.154,.181)*(.071*screen+.046*rim+.27*table);
      // Intersect reflected rays with the two silk lights. As the polish
      // wears away the reflection spreads over a larger solid angle.
      vec2 dir=mat2(${c},${s},${-s},${c})*R.xz;
      float t=(p.y-(${lightZ}))/max(.001,-dir.y);
      vec2 at=vec2(p.x,P.y-${home.y+home.deck})+t*vec2(dir.x,R.y);
      // The clear topcoat on lacquer preserves a narrow reflection.
      // Worn floorboards spread the same light over a much wider area.
      bool lacquer=mode==${xuanduFinish.lacquer}.;
      float finish=rough*(lacquer?.379:1.);
      float cone=sq(finish)*clamp(t,.0,3.8);
      float blur=.004+.562*cone;
      float strip=1.-smoothstep(${slit.width*.5}-blur,${slit.width*.5}+blur,abs(abs(at.x)-${slit.offset}));
      // The paper is recessed: the outer part cannot reflect through
      // the hinge stiles. Test at the timber face, ahead of the silk.
      float opening=abs(at.x-${slit.back}*dir.x/max(.001,-dir.y));
      strip*=1.-smoothstep(${slit.mullion-.0165}-blur,${slit.mullion-.0165}+blur,opening);
      strip*=smoothstep(${slit.low},${slit.low+.281},at.y)*(1.-smoothstep(${slit.high-.121},${slit.high},at.y));
      strip*=smoothstep(0.,.32,t)*smoothstep(.0,.47,-dir.y)*(1.-smoothstep(.311,.593,finish));
      strip*=${slit.width}/(${slit.width}+.84*cone);
      vec3 fresnel=mix(f0,vec3(1.),fifth(1.-sat(dot(N,V))));
      float plane=smoothstep(.71,.957,N.y);
      vec3 silk=vec3(3.14,3.044,2.781)*fresnel*strip*(.34+.66*step(at.x,0.));
      float coat=1.-smoothstep(.342,.591,finish);
      bool wet=mode==${xuanduFinish.washWater}.||mode==${xuanduFinish.liquidInk}.||mode==${xuanduFinish.oil}.;
      float clarity=wet?1.:(mode==${xuanduFinish.china}.?.837:.381);
      if(lacquer)clarity=mix(1.619,.453,smoothstep(.329,.612,rough));
      // Below the desk, a reflected ray that meets the board first
      // cannot pick up the bright hinge light through the wood.
      float rise=${home.y+home.deck+study.top} - P.y;
      if(rise>.003&&R.y>.001){
        float distance=rise/R.y;
        vec2 d=abs(p+dir*distance-vec2(0.,${study.centre}))-vec2(${study.half},${study.depth/2});
        float shade=1.-smoothstep(-.04,.043,max(d.x,d.y));
        silk*=1.-shade*smoothstep(0.,.071,t-distance);
      }
      colour+=silk*(.065+plane*(.063+.832*table))*(.16+.84*coat)*clarity;
      // The window makes a broader, cooler band on the opposite side.
      float b=(${home.front}-p.y)/max(.001,dir.y);
      vec2 aperture=vec2(p.x,P.y-${home.y+home.deck+1.912})+b*vec2(dir.x,R.y);
      float paneReflection=1.-smoothstep(.952,1.43+rough*1.416,length(aperture));
      colour+=vec3(.524,1.153,1.578)*paneReflection*fresnel*smoothstep(.05,.4,dir.y)*(1.-smoothstep(.22,.524,rough));
      // The tall panes in the west wall leave a cooler rim on the glaze.
      if(wet||mode==${xuanduFinish.china}.){
        float west=(-4.37-p.x)/min(-.001,dir.x);
        vec2 get=vec2(p.y+1.83,P.y-${home.y+home.deck+2.344})+west*vec2(dir.y,R.y);
        vec2 side=1.-smoothstep(vec2(.73,.41),vec2(1.231,1.713),abs(get));
        colour+=vec3(.838,1.477,2.392)*fresnel*side.x*side.y*smoothstep(.05,.44,-dir.x);
        float rake=sat(dot(R,east));
        float rimLight=pow(rake,214.)+.18*pow(rake,44.);
        colour+=vec3(2.84,5.32,6.94)*rimLight*fresnel*table;
      }
      return colour;
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=base*(1.-.921*metal),f0=mix(vec3(.031),base,metal);
      bool water=mode==${xuanduFinish.washWater}.||mode==${xuanduFinish.liquidInk}.||
        mode==${xuanduFinish.oil}.||mode==${xuanduFinish.tea}.;
      if(water)f0=vec3(.021);
      if(water||mode==${xuanduFinish.china}.)polish=water?.84:.68;
      vec3 R=reflect(-V,N);
      float up=smoothstep(-.863,.949,N.y);
      float edge=fifth(1.-sat(dot(V,N)));
      vec2 h=housePlan(P.xz);
      float room=houseInside(housePlan(P.xz+.094*N.xz),P.y+.078*N.y);
      float ravine=inGrove(P.xz)*(1.-room);
      float ao=.217+.783*smoothstep(.031,.858,skyAccess);
      float low=1.-smoothstep(.319,3.781,P.y);
      float tower=smoothstep(1.714,16.,P.y);
      float path=1.-smoothstep(2.981,14.63,abs(P.x));
      float porch=1.-smoothstep(1.293,5.77,abs(P.z-9.184));
      float front=porch*(1.-smoothstep(12.758,26.013,abs(P.x)));
      float lantern=1.-smoothstep(1.36,6.72,length(P.xz-vec2(.0,30.42)));
      float mist=1.-smoothstep(4.14,14.564,length(P.xz-vec2(-15.46,-47.69)));
      vec3 ambient=mix(vec3(.106,.079,.062),vec3(.093,.155,.237),up);
      ambient=mix(ambient,vec3(.027,.079,.149)*(.29+.78*up),ravine);
      ambient=mix(ambient,vec3(.064,.074,.093)*(.451+.589*up),room);
      vec3 env=mix(vec3(.023,.018,.016),vec3(.161,.253,.371),smoothstep(-.042,.724,R.y));
      env*=1.-.596*room-.527*ravine;
      env=surroundings(env,R,rough,.853*polish);
      if(water)env*=.81;
      float admittance=1.-.257*ravine-.114*low;
      vec3 colour=a*ambient*admittance;
      colour+=env*mix(f0,vec3(1.),edge*sq(1.-rough)*.618)*(.053+.329*(1.-rough)+.315*metal);
      if(room<1.){
        float shadow=sunshine(N);
        vec3 moon=mix(vec3(.506,.683,.889),vec3(.081,.279,.609),ravine);
        float crown=1.-smoothstep(1.317,4.621,abs(P.z+72.364));
        float reach=1.-.653*crown*ravine;
        colour+=brdf(moonLight,V,N,a,f0,max(rough,.291))*moon*shadow*reach*(1.-room);
        vec3 east=normalize(vec3(.762,.376,-.48));
        vec3 fill=brdf(east,V,N,a,f0,max(rough,.493));
        colour+=fill*vec3(.206,.362,.563)*(.126+.167*tower+.322*mist)*(1.-room)*(1.-.678*ravine);
        // Light returned by the hall and by the lamp-lit stone of the
        // platform. Keep the metal trim bright without colouring the lawn.
        float arch=1.-smoothstep(.71,5.178,abs(P.z-61.783));
        vec3 silk=normalize(vec3(.171,.447,.611));
        float band=(.088*front+.027*path+.149*lantern+.072*arch)*(1.-ravine);
        colour+=brdf(silk,V,N,a,f0,max(rough,.412))*vec3(1.453,.974,.527)*band;
        if(ravine>0.){
          vec3 point=vec3(-13.156,18.424,-87.039)-P;
          float wash=falloff(point*vec3(.137,.131,.105));
          float wall=1.-smoothstep(3.52,12.671,length(P.xz-vec2(${hill.x},${hill.z})));
          vec3 sun=normalize(point);
          colour+=brdf(sun,V,N,a,f0,max(rough,.461))*vec3(.112,.541,.819)*ravine*(.741*wash+.084*wall);
        }
      }
      if(room>0.){
        vec2 p=h-vec2(${home.study},0.);
        float study=1.-smoothstep(3.747,4.62,p.x);
        if(study>0.)colour+=studyLight(p,N,V,a,f0,rough,R)*study*room;
        float tea=smoothstep(6.43,8.21,h.x);
        vec3 source=mix(${point(11.19,2.562,-6.262)},${point(9.893-home.study,2.516,home.back+.082)},tea);
        vec3 paper=normalize(source-P);
        colour+=brdf(paper,V,N,a,f0,max(rough,.327))*vec3(.614,.752,.847)*(1.-study)*room*.48;
        if(tea>0.){
          vec3 warm=normalize(${point(9.527-home.study,2.087,home.front-.112)}-P);
          colour+=brdf(warm,V,N,a,f0,max(rough,.38))*vec3(.466,.284,.154)*tea*room*.431;
          if(mode==${xuanduFinish.china}.||mode==${xuanduFinish.tea}.||mode==${xuanduFinish.lacquer}.){
            vec3 fresnel=mix(f0,vec3(1.),edge);
            colour+=teaWindows(h,R,rough)*fresnel*tea*room*1.36;
          }
        }
      }
      vec2 bound=abs(h+vec2(.48,.412));
      if(bound.x<15.21&&bound.y<10.464&&P.y>8.784&&P.y<13.96){
        vec3 uv=(P-vec3(-50.,8.7,-100.))/vec3(32.4,5.4,23.4);
        vec4 lamps=texture(reading,uv);
        colour+=localLight(lamps,V,N,a,f0,rough);
      }else if(P.y<14.92&&P.z> -93.&&P.z<81.&&abs(P.x)<90.){
        vec3 uv=(P+vec3(90.,1.5,93.))/vec3(180.,18.,174.);
        colour+=localLight(texture(lanterns,uv),V,N,a,f0,rough);
      }
      float bookRoom=room*(1.-smoothstep(-5.02,-3.051,h.x));
      float wall=max(smoothstep(2.84,3.3,h.y),1.-smoothstep(-6.42,-5.36,h.y));
      float panel=1.-smoothstep(.782,1.441,abs(h.x-(${home.study})));
      float fold=1.-smoothstep(.121,.74,abs(h.y-(${study.screen})));
      colour*=1.-bookRoom*(.097+.51*wall+.318*panel*fold);
      return colour*ao;
    }
    vec3 haze(vec3 colour,float dist,float emitter){
      float lodge=houseInside(housePlan(cameraPosition.xz),cameraPosition.y);
      float grove=inGrove(cameraPosition.xz);
      float aerial=smoothstep(31.,132.,cameraPosition.y);
      float density=.0051+.0097*grove+.013*lodge;
      float thinned=dist*mix(density,.00046,aerial);
      vec3 air=mix(horizon,vec3(.0056,.043,.103),grove);
      air=mix(air,vec3(.049,.084,.093),lodge);
      float fog=thinned*smoothstep(1.5,17.4,dist)*(1.-.79*emitter);
      float d=length(P.xz+vec2(0.,25.));
      float foothills=smoothstep(122.,293.,d)*(1.-smoothstep(8.,39.,P.y));
      float valley=mix(.612*foothills,1.,smoothstep(187.,436.,d));
      return mix(mix(air,colour,exp(-fog)),horizon,valley);
    }`;
}
