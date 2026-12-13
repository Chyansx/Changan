/* Three light settings for the same architecture. The sun and the cold
   night key use the same shadow direction and static depth maps. */
function daliLight(T){
  const {mirrorZ,mirrorHeight,rise,gateZ,lamps}=daliPlan;
  const mid=rise*2+.5*mirrorHeight;
  const environment={look:{value:0},vapourMap:{value:null}};
  const needle=pineBough(T),sprig=daliSprig(T);
  const focus=(level,p)=>{
    const range=(x,y,z)=>Math.hypot(p.x-x,p.y-y,p.z-z);
    if(level===0||level===4)return range(0,level===0?17.1:39.4,level===0?12:-3.7);
    if(level===3)return Math.max(3.183,range(0,mid,mirrorZ));
    if(level===2)return Math.max(7.334,range(0,mid*.76,mirrorZ));
    return Math.max(11.5,.832*range(0,7.433,p.z>gateZ+4?gateZ:mirrorZ));
  };
  const uniforms={reflectionLevel:{value:-1000},
    needle:{value:needle},sprig:{value:sprig}};
  const moonDir=[-.897,.916,.64];
  const environmentShader=`
    uniform float look;
    float night(){return step(.5,look);}
    float illuminated(){return step(1.5,look);}
    const vec3 goldDust=vec3(1.,.542,.133);
    const float courtZ=${mirrorZ};
    const float archZ=${gateZ};
    const vec3 wallCentre=vec3(0.,${mid},${mirrorZ+.861});
    vec3 sunColour(){return mix(vec3(3.171,2.486,1.823),vec3(.281,.479,.816),night());}
    vec3 airColour(){return mix(vec3(.432,.549,.626),vec3(.017,.043,.091),night());}
    float channel(vec3 d){return 1./(1.+dot(d,d));}
    vec3 lampOffset(vec3 q){
      float Z=q.z;
      vec3 p;
      ${lamps.map(([x,z,size],i)=>{
        const a=i?'else ':'';
        const test=i<lamps.length-1?'if(Z<'+(.5*z+.5*lamps[i+1][1]).toFixed(5)+')':'';
        const y=(daliLevel(z)+.105+.948*size).toFixed(4);
        return a+test+'p=vec3('+x+'*sign(q.x),'+y+','+z+');';
      }).join('\n      ')}
      return p-q;
    }
  `;
  const sky=`
    float silver=exp(-r*4.71);
    vec3 day=mix(vec3(.482,.692,.878),vec3(.039,.123,.239),smoothstep(.0,.412,h));
    vec3 blue=mix(vec3(.021,.079,.131),vec3(.003,.017,.056),smoothstep(.08,.775,h));
    vec3 sky=mix(day,blue,night());
    vec2 uv=d.xz/(.121+h);
    vec2 drift=uv*2.844+vec2(21.079,8.649);
    float strata=fBm(drift*.631+fBm(drift*.473)*1.61);
    float clouds=fBm(drift*1.76+strata*2.211);
    float density=smoothstep(.479,.721,.814*strata+.272*clouds);
    vec3 cloudColour=mix(vec3(1.131,1.273,1.434),vec3(.374,.429,.493),smoothstep(.428,.91,strata));
    cloudColour+=.63*silver*vec3(1.9,1.743,1.236);
    cloudColour=mix(cloudColour,vec3(.023,.073,.136)+silver*vec3(.123,.285,.512),night());
    sky=mix(sky,cloudColour,density);
    sky+=mix(vec3(2.611,1.93,1.117),vec3(.041,.147,.247),night())*silver;
    float disk=1.-smoothstep(.026,.028,r);
    sky+=mix(vec3(3.64,2.751,2.182),lunar(d,density),night())*disk*(1.-density*.836);
    float spark=step(.993,n(floor(uv*286.)));
    sky+=spark*night()*(1.-density)*smoothstep(.108,.391,h)*
      (1.-smoothstep(.0,.224,length(fract(uv*286.)-.5)))*vec3(.473,.644,.991);
  `;
  // Use the angular elevation from this camera, including the view over
  // the roofs. Higher ridges are farther away and lose more contrast.
  const skyline=`
    vec3 mist=airColour();
    float slope=d.y/max(.001,length(d.xz));
    if(slope<.28){
      for(int i=0;i<3;i++){
        float f=float(i);
        float distanceM=1330.-f*358.;
        vec2 foot=bearing+cameraPosition.xz/distanceM;
        vec2 q=foot*(4.733+f*1.653)+34.677*f;
        float ridge=(.084-.021*f)*(.041+.922*fBm(q)+.073*n(q*18.));
        ridge-=cameraPosition.y/distanceM;
        float trough=1.-smoothstep(0.,.053,ridge-slope);
        vec3 tint=mix(vec3(.056,.137,.184),vec3(.004,.012,.027),night());
        vec3 land=mix(tint,mist,.738-.214*f+.267*trough);
        sky=mix(sky,land,1.-smoothstep(ridge-.0019,ridge+.001,slope));
      }
      // The river plain extends to the haze plane. The ray-plane hit
      // moves with the viewer so it meets the skyline without a box edge.
      sky=mix(mist,sky,smoothstep(-.026,.043,slope+cameraPosition.y/718.));
      if(d.y<-.001&&cameraPosition.y>0.){
        float t=(-1.328-cameraPosition.y)/d.y;
        vec2 land=cameraPosition.xz+d.xz*t;
        float wash=fBm(.043*land);
        float water=abs(land.y+228.+27.41*sin(.021*land.x)+13.35*sin(.067*land.x)+21.13*wash);
        // Small fields follow the valley instead of a world-aligned grid.
        vec2 bank=land+vec2(17.3,12.611)*wash+7.83*sin(land.yx*.018);
        vec2 field=bank*mat2(.027,.014,-.009,.052);
        float crop=n(floor(field))*.31+.69*wash;
        vec3 meadow=mix(vec3(.032,.081,.056),vec3(.221,.254,.109),crop);
        meadow*=.212+1.048*wash;
        float canal=1.-smoothstep(27.,32.+3.*wash,water);
        vec3 glaze=vec3(.267,.544,.687)*(.283+1.043*wash+.206*n(land*vec2(.3,4.)));
        vec3 valley=mix(meadow,glaze,canal)*mix(vec3(1.),vec3(.041,.127,.191),night());
        float haze=.179+.821*smoothstep(281.,737.,t);
        sky=mix(valley,sky,haze);
      }
    }
  `;
  const air=`
    uniform mat4 observer,moonSpace;
    uniform sampler2D vapourMap;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    uniform float look;
    vec3 airlight(vec3 p,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(p);
      float dist=min(227.,length(p));
      float dt=dist/17.;
      vec3 q=origin+jitter*dir*dt;
      vec3 uv=(moonSpace*vec4(q,1.)).xyz;
      vec3 inc=(moonSpace*vec4(dir*dt,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<17;j++){
        float low=1.-smoothstep(1.,16.,q.y);
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.)))){
          float visible=textureLod(moonMap,uv,0.);
          energy.x+=visible*(.096+.862*low);
        }
        vec3 f=(q-vec3(0.,6.111,${mirrorZ+.415}))*vec3(.098,.176,.316);
        float contact=1./(1.+dot(f,f));
        float rays=pow(max(0.,.5+.5*cos(2.266*f.x+1.376*f.y)),11.);
        energy.y+=contact*(.575+.563*rays)*smoothstep(.5,2.47,q.y);
        // Banks of mist sit among the trunks. Do not wash out the crown,
        // the high facade, or the clear strip in front of the stone steps.
        if(q.y<35.&&q.y>-.9){
          vec2 st=q.xz+vec2(.156*q.y,-.458*q.y);
          float mass=textureLod(vapourMap,(st*vec2(.052,.079)+15.46)/256.,0.).r;
          float curl=textureLod(vapourMap,(st*.164+mass*1.717)/256.,0.).r;
          float band=exp2(-.262*abs(q.y-3.41-10.75*mass-curl));
          float forest=smoothstep(23.,63.,max(abs(q.x),abs(q.z-34.)*.725));
          energy.z+=band*forest*smoothstep(.247,.814,.827*mass+.443*curl);
        }
        q+=dir*dt;uv+=inc;
      }
      float phase=.413+1.326*pow(max(0.,dot(dir,moonLight)),3.);
      return clamp(energy*dt*vec3(.00581*phase,.0021+.116*step(1.5,look),.146-.107*step(.5,look)),0.,1.);
    }
  `;
  const shade=`
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
      float dark=night();
      vec3 a=albedo*(1.-.934*metal),f0=mix(vec3(.043),albedo,metal);
      float up=smoothstep(-.83,.963,N.y);
      float height=smoothstep(0.,45.,P.y);
      float open=mix(.617,1.,height);
      vec3 sun=normalize(moonDir);
      vec3 push=P+N*(.054+.041*(1.-sat(dot(N,sun))));
      float visible=visibility(moonMap,moonSpace,push,.00084);
      if(abs(P.x)<27.&&P.z>11.&&P.z<46.&&P.y<21.){
        float t=1.-smoothstep(.63,1.,max(abs(P.x)/27.,abs(P.z-28.5)/17.5));
        float high=visibility(courtShadow,courtSpace,P+N*.022,.00116);
        visible=mix(visible,high,t);
      }
      vec3 dayAmbient=mix(vec3(.114,.092,.089),vec3(.324,.417,.489),up);
      vec3 ambient=mix(dayAmbient,mix(vec3(.014,.019,.037),vec3(.058,.093,.144),up),dark);
      float recess=(1.-smoothstep(4.,6.6,abs(P.z-archZ)))*(1.-smoothstep(8.1,11.46,P.y));
      ambient*=1.-.573*recess;
      vec3 R=reflect(-V,N);
      float edge=fifth(1.-sat(dot(N,V)));
      vec3 env=mix(ambient,airColour(),smoothstep(-.53,.919,R.y));
      env+=vec3(.369,.398,.409)*visible*pow(sat(dot(R,sun)),6.);
      env=surroundings(env,R,rough,polish);
      vec3 c=open*(a*ambient+env*mix(f0,vec3(1.),edge*.683));
      float gap=smoothstep(15.,41.,P.y+.057*P.x);
      float shaft=.584+.416*smoothstep(-13.,15.,P.x-.313*(P.z-19.));
      float canopy=mix(.17+.43*shaft,1.,gap);
      c+=visible*brdf(sun,V,N,a,f0,rough)*sunColour()*mix(canopy,1.,dark);
      vec3 fill=normalize(vec3(.854,.453,-.819));
      c+=brdf(fill,V,N,a,f0,max(.37,rough))*mix(vec3(.167,.219,.256),vec3(.069,.125,.234),dark);
      if(abs(P.x)<38.&&P.z>11.&&P.y<21.){
        vec3 offset=wallCentre-P;
        float beam=illuminated();
        float key=visibility(keyMap,keySpace,P+N*.033,.00112);
        float strength=channel(offset*vec3(.076,.107,.084))*(.083+3.415*beam);
        vec3 L=normalize(offset);
        vec3 facing=brdf(L,V,N,a,f0,max(.319,rough))+.163*a+.09*f0;
        c+=facing*goldDust*strength*(.323+.677*key);
        float lateral=abs(P.x);
        float side=abs(lateral-10.519)+.584*abs(P.z-courtZ);
        float stripe=exp(-side*.526)*smoothstep(.3,3.,P.y)*(1.-smoothstep(12.,15.,P.y));
        c+=goldDust*stripe*(.064+beam*1.938)*(f0+a);
        vec3 lamp=lampOffset(P);
        float u=channel(lamp*.881);
        c+=(brdf(normalize(lamp),V,N,a,f0,max(.241,rough))+.079*a)*goldDust*(1.913+2.186*dark)*u;
      }
      return c;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float height=smoothstep(19.,51.,cameraPosition.y);
      float outer=smoothstep(124.,224.,max(abs(P.x),abs(P.z-18.)));
      float rate=mix(.00127,.000454,height)+.00114*night();
      float optical=max(0.,dist-8.)*rate;
      optical+=smoothstep(156.,774.,dist)*(.098+1.233*outer);
      float veil=1.-exp(-optical*(1.-emitter*.276));
      vec3 bank=mix(.654*airColour(),airColour(),smoothstep(116.,291.,dist));
      return mix(c,bank,veil);
    }
  `;
  const surfaces=`
        if(cameraPosition.y<0.&&P.y<.006)discard;
        if(mode>38.5){
          vec2 flatUv=abs(nn.y)>.694?P.xz:vec2(P.x+P.z,P.y);
          float grain0=grainFine-.5;
          float border=max(abs(st.x-.5),abs(st.y-.5))*2.;
          float streak=n(flatUv*vec2(1.3,52.7)+.783*small);
          if(mode<39.5){
            finishLayer=STONE;
            float wear=fBm(flatUv*3.216+small*3.);
            float chip=pow(sat(.313+wear*.823),4.);
            base*=.621+.351*small+.155*grain0+.273*wear;
            rough=.536+.248*chip;relief=.011*chip+.00081*grainFine;
          }else if(mode<40.5){
            finishLayer=BRASS;
            float oxide=smoothstep(.653,.88,small+.059*streak);
            base=mix(base,vec3(.041,.188,.156),oxide*.573)*(.741+.263*streak+.164*small);
            metal=.841;rough=.263+.126*small+.064*streak;
            relief=.00034*grainFine-.00086*oxide;
          }else if(mode<41.5){
            finishLayer=STONE;
            vec2 tile=flatUv/vec2(2.313,1.399);
            tile.x+=mod(floor(tile.y),2.)*.5;
            vec2 delta=abs(fract(tile)-.5)*2.;
            float crack=smoothstep(.961,.997,max(delta.x,delta.y));
            float quartz=fBm(q*3.277+small*2.171);
            base*=.662+.336*n(floor(tile))+.16*quartz+.113*grain0-.443*crack;
            metal=.147;rough=.32+.168*quartz;
            relief=.0031*quartz+.00057*grainFine-.00432*crack;
          }else if(mode<42.5){
            finishLayer=PLASTER;
            vec2 uv=flatUv*vec2(1.131,.473);
            float age=fBm(uv*.351)+.124*n(uv*8.81);
            float rain=n(uv*vec2(8.41,.298)+small*.873);
            float salt=1.-smoothstep(0.,2.179,P.y);
            base*=.739+.274*age+.114*rain+.132*grain0-.313*salt;
            relief=.0027*rain+.00153*grainFine+.0021*age;rough=.762;
          }else if(mode<43.5){
            float grain=n(q*vec2(.77,22.1));
            base*=.83+.294*grain+.186*grain0;
            metal=.286;rough=.283+.204*small;relief=.000914*grain;
          }else if(mode<44.5){
            float repeatX=max(1.,floor(panelSize.x/max(.25,panelSize.y)+.46));
            float repeatY=max(1.,floor(panelSize.y/max(.25,panelSize.x)+.46));
            mask=stamp(vec2(0.),st*vec2(repeatX,repeatY))*.651;
            metal=.395;rough=.347;
          }else if(mode<45.5){
            finishLayer=BRASS;
            float wear=smoothstep(.561,.853,small);
            base*=.824+.243*streak+.134*grain0;
            rough=.228+.177*wear;metal=.614;
            relief=.00032*streak-.00042*wear;
          }else if(mode<46.5){
            vec2 a=abs(st-.5);
            float detail=min(abs(a.x*.922-a.y),abs(a.y-.326));
            float wick=smoothstep(.019,.042,detail)*(1.-smoothstep(.869,1.,border));
            glow=vec3(1.691,.903,.241)*(.417+night()*1.37)*(.32+.681*wick);
            base*=.25;
          }else if(mode<47.5){
            finishLayer=BRASS;
            mask=stamp(vec2(1.,0.),st);
            base*=.762+.324*small;rough=.31;metal=.592;
          }else if(mode<48.5){
            float edge=fifth(1.-sat(dot(nn,V)));
            glow=vec3(.04,.183,.214)*(.42+1.827*edge);
            glow+=goldDust*illuminated()*(.927+.326*small);
            metal=.353;rough=.158;
          }else if(mode<50.5){
            vec4 leaf=mode<49.5?texture(needle,st):texture(sprig,st);
            if(leaf.a<.346)discard;
            float hit=sat(dot(nn,moonLight));
            vec3 pigment=leaf.rgb*leaf.rgb*(.374+base*3.41);
            if(mode>49.5){
              float altitude=smoothstep(2.,23.,P.y);
              float side=smoothstep(.074,.951,st.y);
              float patchLight=fBm(P.xz*.171+.076*P.y);
              float sunlit=.12+.69*hit+.5*side;
              float sky=(.123+.381*altitude)*(.231+1.118*patchLight);
              vec3 canopy=mix(vec3(.29,.48,.526),vec3(.842,.984,.864),sunlit*.693);
              glow=pigment*canopy*(.227+.51*side)*sky*mix(vec3(.971,1.,.86),vec3(.063,.123,.226),night());
              lit=false;
            }else{
              base=pigment;
              glow=vec3(.149,.178,.073)*(1.-night())*base*(1.-hit);
              rough=.742;
            }
          }else if(mode<51.5){
            float tuft=fBm(q*.451+.891*small);
            base*=.394+.737*tuft+.371*grain0;
            rough=.826;
          }else if(mode<52.5){
            glow=goldDust*(.137+2.93*illuminated());
            rough=.285;metal=.647;
          }else if(mode<53.5){
            float thread=cos((st.y*496.+sin(st.x*18.391))*.391);
            float x=abs(st.x-.5)*2.;
            float edge=smoothstep(.821,.864,x)*(1.-smoothstep(.911,.946,x));
            float hem=smoothstep(.109,.119,st.y)*(1.-smoothstep(.149,.156,st.y));
            vec2 motif=vec2(st.x,(st.y-.734)*3.369+.5);
            if(motif.y>.0&&motif.y<1.)mask=stamp(vec2(0.,2.),motif);
            mask.r=max(mask.r,.87*max(edge,hem));
            base*=.796+.132*thread+.218*small;
            rough=.627;relief=.00029*thread;
          }else{
            vec2 uv=st*max(vec2(1.),floor(panelSize/vec2(.386,.648)));
            vec2 d=abs(fract(uv)-.5);
            float line=smoothstep(.416,.469,max(d.x,d.y));
            float fret=1.-smoothstep(.02,.059,abs(d.x+d.y-.451));
            float bars=max(line,.564*fret);
            float amber=.51+.315*n(floor(P.xz*.171+P.y*.38))+.138*small;
            glow=vec3(1.,.64,.28)*(.109+.627*night())*amber*(1.-bars);
            base=mix(base*.566,vec3(.091,.042,.031),bars);rough=.556;
          }
        }else `;
  const waterSurface=`
    float along=abs(P.x);
    float width=P.z<55.314?17.312:P.z<65.728?5.47:8.546;
    if(P.z<32.638||P.z>144.36||along>width)discard;
    vec2 tile=P.xz/vec2(1.779,2.281);
    vec2 edge=abs(fract(tile)-.5)*2.;
    float crack=smoothstep(.969,.998,max(edge.x,edge.y));
    float pattern=fBm(p*vec2(2.117,4.162)+.437*k);
    float coarse=n(floor(tile));
    float wear=1.-smoothstep(.001,.021,abs(pattern-.562));
    float lane=abs(along-3.536);
    float brass=max(1.-smoothstep(.009,.032,abs(lane-.163)),1.-smoothstep(.041,.058,lane));
    float diamond=abs(fract(P.z/4.562)-.5)*2.;
    brass=max(brass,1.-smoothstep(.027,.049,abs(abs(along-5.332)+4.562*diamond-.247)));
    float puddle=smoothstep(.392,.658,pattern+.021*coarse);
    vec3 coord=(moonSpace*vec4(P+vec3(0.,.111,0.),1.)).xyz;
    float sunlit=textureLod(moonMap,coord,0.);
    float cover=1.-smoothstep(4.824,6.172,abs(P.z-archZ));
    float shine=(.277+.474*night()+.287*puddle)*(1.-.387*crack);
    vec2 polished=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
    vec2 shift=vec2(a*.0041,c*.0093)*(1.24-puddle*.821);
    polished+=shift;
    vec2 blur=vec2(.00191,.00451)*(.817+.918*pattern);
    vec3 bounce=.49*texture2D(reflection,polished).rgb;
    bounce+=.1275*(texture2D(reflection,polished-blur).rgb+texture2D(reflection,polished+blur).rgb);
    blur.x=-blur.x;
    bounce+=.1275*(texture2D(reflection,polished-blur).rgb+texture2D(reflection,polished+blur).rgb);
    vec3 pigment=mix(vec3(.128,.145,.157),vec3(.052,.079,.101),night());
    pigment*=.629+.286*pattern+.196*coarse+.098*wear+.116*c-.429*crack;
    pigment=mix(pigment,vec3(.576,.353,.109),brass);
    vec3 light=mix(vec3(.314,.401,.546),vec3(.081,.133,.219),night());
    light+=sunColour()*.197*sunlit;
    vec3 lampOffset0=lampOffset(P);
    light+=goldDust*(.741+night()*1.92)*channel(lampOffset0*.918);
    vec4 projected=keySpace*vec4(P,1.);
    float lit=textureLod(keyMap,projected.xyz/projected.w,0.);
    light+=goldDust*illuminated()*(.347+.881*lit)*channel((P-wallCentre)*.06);
    outColor=light*pigment*(1.-.488*cover)+bounce*shine*(.168+.629*fresnel+.119*brass);
    outColor=mix(outColor,airColour(),1.-exp(-.00136*dist));
  `;
  return {
    probes:['dali','nightCourt'],probeBlend:'night()',
    title:'大理寺',environment,environmentShader,uniforms,sky,skyline,air,shade,surfaces,focus,moonDir,waterSurface,
    reach:280,waterY:0,waterFog:'260.,381.',waterShadow:'1.',horizon:'.089,.137,.224',
    aperture:'(focal<6.?.012:.004)',
    declarations:'uniform float reflectionLevel; uniform sampler2D needle,sprig; uniform highp sampler2DShadow courtShadow; uniform mat4 courtSpace;',
    waterDeclarations:'uniform highp sampler2DShadow moonMap,keyMap; uniform mat4 moonSpace,keySpace;',
    scatter:'local.g*vec3(.116,.124,.148)+local.b*vec3(.471,.224,.065)+local.a*vec3(.101,.138,.147)',
    textures:[needle,sprig],
    moon:[new T.OrthographicCamera(-96,96,91,-91,1,367),
      [moonDir[0]*119,moonDir[1]*119+16,moonDir[2]*119+28],[0,16,28],2048],
    court:[new T.OrthographicCamera(-33,33,28,-28,1,228),
      [moonDir[0]*82,moonDir[1]*82+6,moonDir[2]*82+26],[0,6,26],1536],
    key:[new T.PerspectiveCamera(134,1,.714,158),[0,mid,mirrorZ+1.326],[0,1.2,37.4],1024]
  };
}
