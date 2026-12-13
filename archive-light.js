/* A cool shaft through the overhead grille, warm pools along the flights
   and a concentrated cyan bounce from the illuminated ink landscape. */
function archiveLight(T){
  const maps=archivePrinting(T);
  const {deskZ,wallZ,radius}=archivePlan;
  const uniforms=Object.fromEntries(Object.entries(maps).map(([k,v])=>[k,{value:v}]));
  uniforms.reflectionLevel={value:-100};
  const moonDir=[.043,1,-.071];
  const focus=(level,p)=>{
    if(level===2)return Math.hypot(p.x,p.y-2.04,p.z-deskZ);
    if(level===3)return Math.hypot(p.x,p.y-14.2,p.z-wallZ);
    if(level===4)return Math.hypot(p.x,p.y-4.88,p.z+2.48);
    return Math.max(7,Math.hypot(p.x,p.y-4.178,p.z+5.916));
  };
  const environment={indexOpen:{value:1}};
  const environmentShader=`
    uniform float indexOpen;
    const float deskZ=${deskZ};
    const float wallZ=${wallZ};
    const vec3 goldBeam=vec3(1.,.543,.152);
    const vec3 pearlBeam=vec3(.46,.724,1.);
    vec3 indexHue(){
      return indexOpen>1.5?vec3(1.,.65,.283):indexOpen>.5?vec3(.326,.719,1.):vec3(.594,.694,.826);
    }
    float lightAt(vec3 p){return 1./(1.+dot(p,p));}
    float radiusFalloff(vec3 p){
      float r=length(p.xz);
      return 1.-smoothstep(3.68,11.03,r);
    }
  `;
  const sky=`
    float twilight=.0,silver=.0;
    vec3 sky=vec3(.007,.018,.051)+vec3(1.123,1.684,2.14)*smoothstep(.499,.928,h);
    sky+=vec3(1.6,2.11,2.71)*exp(-r*6.);
  `;
  const air=`
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    uniform float indexOpen;
    vec3 airlight(vec3 p,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(p);
      float dist=min(length(p),78.);
      float dt=dist/21.;
      vec3 q=origin+jitter*dir*dt;
      vec3 uv=(moonSpace*vec4(q,1.)).xyz;
      vec3 inc=(moonSpace*vec4(dir*dt,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int i=0;i<21;i++){
        float well=1.-smoothstep(3.,8.,length(q.xz));
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.)))){
          float visible=textureLod(moonMap,uv,0.);
          energy.x+=well*visible*(.316+.81*smoothstep(1.,22.,q.y));
        }
        float opening=exp(-abs(q.z+17.33)*.61-abs(q.y-8.)*.166);
        if(indexOpen>1.5){
          float ray=mod(abs(q.x)+.238,1.958)-.979;
          float fall=1.-smoothstep(7.83,8.7,abs(q.x));
          float tall=smoothstep(4.1,8.9,q.y)*(1.-smoothstep(14.,34.,q.y));
          energy.y+=fall*tall*exp(-abs(q.z+18.121)*1.949)*(1.317*exp(-ray*ray*12.)+.118);
        }
        energy.y+=opening*(.081+.383*step(1.5,indexOpen));
        vec3 f=(q-vec3(0.,2.128,${deskZ}))*vec3(.451,.719,.836);
        energy.z+=1./(1.+dot(f,f));
        q+=dir*dt;uv+=inc;
      }
      float phase=.461+.784*pow(max(0.,dot(dir,moonLight)),4.);
      return clamp(dt*energy*vec3(.038*phase,.333,.194),0.,1.);
    }
  `;
  const shade=`
    float character(vec2 u,float ordinal){
      vec2 cell=vec2(mod(ordinal,16.),15.-floor(ordinal/16.));
      return textureGrad(letters,(cell+.026+u*.948)/16.,dFdx(u)*.05925,dFdy(u)*.05925).r;
    }
    vec3 itemLight(vec3 offset,vec3 a,vec3 f0,float rough,vec3 N,vec3 V,vec3 rgb){
      vec3 L=normalize(offset);
      return (brdf(L,V,N,a,f0,max(.247,rough))+.096*a+.04*f0)*rgb;
    }
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=albedo*(1.-.928*metal);
      vec3 f0=mix(vec3(.042),albedo,metal);
      vec3 R=reflect(-V,N);
      float r=length(P.xz);
      float high=smoothstep(-8.,3.,P.y);
      float top=visibility(moonMap,moonSpace,P+N*.045,.00151);
      float key=visibility(keyMap,keySpace,P+N*.048,.00119);
      float centre=radiusFalloff(P);
      float ceiling=smoothstep(-.481,.913,N.y);
      vec3 ambient=mix(vec3(.061,.032,.019),vec3(.086,.129,.202),ceiling);
      float fade=high*(1.-.482*smoothstep(18.,36.,P.y));
      float sheen=fifth(1.-sat(dot(N,V)));
      vec3 env=mix(vec3(.042,.027,.022),vec3(.153,.261,.481),smoothstep(-.64,1.,R.y));
      float flash=pow(sat(dot(R,moonLight)),7.);
      env+=vec3(.413,.662,.88)*flash*(.339+.741*centre);
      env+=goldBeam*sq(sat(dot(R,normalize(vec3(-.144,.338,-1.)))))*.121;
      env=surroundings(env,R,rough,polish);
      vec3 c=a*ambient*(.681+.394*key+.381*centre)+mix(f0,vec3(1.),.851*sheen)*env;
      c*=.51+.489*fade;
      c+=brdf(moonLight,V,N,a,f0,rough)*vec3(1.631,2.016,2.631)*top*centre;
      // The large seal behind the steps is a diffuse second source.
      float wall=lightAt((keyLight-P)*vec3(.058,.044,.035));
      c+=itemLight(keyLight-P,a,f0,rough,N,V,indexHue()*(.126+.578*key)*wall);
      vec3 centreLight=vec3(.061,11.741,.011)-P;
      c+=itemLight(centreLight,a,f0,max(.328,rough),N,V,pearlBeam*(.104+.317*centre)*fade);
      // Repeated lights are evaluated at the nearest bay. The banded
      // falloff is strongest at the railing, then fades towards the rim.
      float phi=atan(P.x,P.z);
      float gap=3.14159265/12.;
      float nearAngle=(floor(phi/gap)+.5)*gap;
      float h=P.y>13.?19.97:7.063;
      vec3 balcony=vec3(25.01*sin(nearAngle),h,25.01*cos(nearAngle))-P;
      float lamps=lightAt(balcony*.729);
      float lift=exp(-abs(r-23.94)*.131-abs(P.y-h)*.419);
      c+=itemLight(balcony,a,f0,rough,N,V,goldBeam*(lamps*2.073+lift*.21));
      float t=clamp((abs(P.x)-14.71)/10.13,0.,1.);
      vec3 rail=vec3(sign(P.x)*(14.71+10.13*t),5.612*t+1.46,sign(P.z)*2.22)-P;
      c+=itemLight(rail,a,f0,rough,N,V,goldBeam*.619*lightAt(.36*rail));
      vec3 octagon=vec3(0.,4.294,-17.46)-P;
      vec3 candle=vec3(sign(P.x)*5.247,2.559,-17.913)-P;
      c+=itemLight(candle,a,f0,rough,N,V,goldBeam*4.8*lightAt(.827*candle));
      c+=itemLight(octagon,a,f0,rough,N,V,vec3(.091,.472,.719)*lightAt(.636*octagon));
      if(P.z< -10.2){
        float lit=indexOpen>1.5?1.:.26;
        vec3 point=vec3(clamp(P.x,-6.17,6.17),clamp(P.y,5.6,20.),-15.97)-P;
        c+=itemLight(point,a,f0,rough,N,V,indexHue()*(.301+.677*lit)*lightAt(point*.277));
        vec3 edge=vec3(sign(P.x)*6.075,2.129,-14.)-P;
        c+=itemLight(edge,a,f0,rough,N,V,goldBeam*1.981*lightAt(.681*edge));
      }
      if(P.z>3.){
        vec3 glass=vec3(.011,2.543,deskZ-.219)-P;
        float glow=lightAt(.623*glass);
        vec3 side=vec3(sign(P.x)*3.099,1.519,deskZ+.287)-P;
        c+=itemLight(side,a,f0,rough,N,V,goldBeam*2.631*lightAt(1.642*side));
        c+=itemLight(glass,a,f0,rough,N,V,vec3(.03,1.192,1.913)*glow);
        if(P.z>8.&&abs(P.x)<5.73&&P.y<4.84){
          float visible=visibility(courtShadow,courtSpace,P+.004*N,.00229);
          vec3 desk=vec3(1.837,5.481,9.151)-P;
          c+=itemLight(desk,a,f0,rough,N,V,vec3(.897,.675,.528)*(.084+.916*visible));
          c*=.314+.686*visible;
        }
      }
      float distanceToWall=smoothstep(16.74,29.34,r);
      float unlit=1.-smoothstep(5.,16.,P.y);
      float shade=mix(.453,.248,unlit);
      float lanterns=smoothstep(.004,.267,lamps);
      float background=mix(shade,.75,lanterns);
      return c*mix(1.,background,distanceToWall);
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float cloud=.0061+.0076*smoothstep(8.,39.,P.y)+.011*(1.-smoothstep(-9.,1.,P.y));
      float T=exp(-max(0.,dist-3.)*cloud);
      vec3 fog=mix(vec3(.006,.009,.019),vec3(.048,.077,.113),smoothstep(-6.,29.,P.y));
      return c*pow(T,1.-.248*emitter)+fog*(1.-T);
    }
  `;
  const surfaces=`
        if(cameraPosition.y<0.&&P.y<.006)discard;
        if(mode>38.5){
          vec2 edge=abs(st-.5)*2.;
          float frame=max(edge.x,edge.y);
          float polish=smoothstep(.836,.978,frame);
          float streak=n(vec2(1.24*q.x,72.*q.y)+.61*small);
          float speck=grainFine-.5;
          if(mode<39.5){
            float aged=.763+.432*small+.13*speck+.051*streak;
            base*=aged;
            rough=.327+.164*streak;metal=.321;
            relief=.00046*streak+.00041*small;
          }else if(mode<40.5){
            finishLayer=BRASS;
            float oxide=smoothstep(.659,.849,small);
            base=mix(base,vec3(.129,.208,.181),.571*oxide);
            base*=.823+.196*streak+.243*speck;
            rough=.244+.147*streak+.185*oxide;metal=.864;
            relief=.00022*streak-.00064*oxide;
          }else if(mode<41.5){
            finishLayer=WOOD;
            vec2 u=abs(st-vec2(.5,.718));
            float label=1.-smoothstep(.946,1.016,max(u.x/.231,u.y/.084));
            float clasp=1.-smoothstep(.891,1.,max(abs(st.x-.5)/.119,abs(st.y-.371)/.063));
            float line=1.-smoothstep(.012,.026,abs(frame-.857));
            base*=.681+.491*streak+.307*small-.477*polish;
            float brush=smoothstep(.529,.843,n(st*vec2(48.,39.)+floor(P.y)));
            base=mix(base,vec3(.621,.402,.235)*(.66-.61*brush),label);
            mask.r=line*.82+clasp*.533;
            glow=vec3(.007,.004,.002)*label;
            relief=label*.00231-.012*clasp-.003*polish;
            rough=.413;metal=.164;
          }else if(mode<42.5){
            float id=floor(color.r*255.+.5);
            float face=step(.93,panelSize.x)*(1.-step(.74,abs(nn.y)));
            float mark=character(st,id)*face;
            base.r=.123;
            float rim=1.-smoothstep(.015,.069,abs(frame-.829));
            mask.r=max(.918*mark,.71*rim);
            glow=goldBeam*(.069*mark+.007*rim);
            base*=.846+.27*small-.511*polish;
            rough=.396;metal=.548;relief=-.0018*mark;
          }else if(mode<43.5){
            mask=stamp(vec2(0.),st);
            rough=.373;metal=.733;
          }else if(mode<44.5){
            vec2 uv=st*vec2(11.,3.57);
            vec2 s=vec2(1.,1.732);
            vec2 a=mod(uv,s)-s*.5,b=mod(uv+s*.5,s)-s*.5;
            vec2 d=abs(dot(a,a)<dot(b,b)?a:b);
            float hex=max(d.x,dot(d,vec2(.5,.866)));
            mask.r=smoothstep(.373,.439,hex);
            glow=mix(vec3(.018,.054,.12),vec3(.166,.091,.037),.31+small*.33)*(1.-mask.r)*(1.-polish);
            metal=.61;rough=.321;
          }else if(mode<45.5){
            finishLayer=STONE;
            float stone=fBm(q*4.76+1.68*small);
            float vein=1.-smoothstep(.008,.036,abs(stone-.573));
            base*=.669+.469*stone+.157*vein+.198*speck;
            rough=.38+.162*stone;metal=.13;
            relief=.00194*stone+.0004*speck;
          }else if(mode<46.5){
            float bright=pow(sat(dot(V,nn)),.746);
            glow=base*(1.163+bright*2.356)*vec3(1.,.791,.511);
            lit=false;
          }else if(mode<47.5){
            glow=base*(2.451+.631*small);lit=false;
          }else if(mode<48.5){
            float glyph=character(st,floor(color.r*255.+.5))*step(.7,abs(nn.z));
            base=mix(vec3(.038,.062,.089),vec3(.136,.132,.109),small)*(1.-.521*polish);
            float border=1.-smoothstep(.006,.036,abs(frame-.86));
            mask.r=max(border*.744,glyph);
            float illumination=smoothstep(1.,2.,indexOpen);
            float lines=.5+.5*sin(3.221*floor(P.x*1.65)+P.y*.677);
            glow=mix(vec3(.131,.159,.186),goldBeam*(.319+1.013*lines),illumination)*glyph;
            glow+=vec3(.033,.023,.019)*border;
            rough=.419;metal=.386;relief=-.0051*glyph-.00161*polish;
          }else if(mode<49.5){
            float wear=fBm(q*2.72+small*.42);
            float ribs=1.-smoothstep(.017,.074,abs(edge.x-.781));
            base*=.533+.754*wear+.222*speck-.26*polish;
            mask.r=.79*ribs+.351*step(.957,frame);
            rough=.362+.144*streak;metal=.497;relief=.002*streak-.024*polish;
          }else if(mode<50.5){
            glow=base*(1.031+.934*sat(dot(V,nn))+.971*small);
            rough=.148;metal=.318;
          }else if(mode<51.5){
            float enamel=n(q*32.)*.094+.774;
            float rim=fifth(1.-sat(dot(V,nn)));
            base*=enamel;
            glow=vec3(.024,.227,.373)*(.183+.419*base.b+rim);
            rough=.164;metal=.269;
          }else if(mode<52.5){
            relief=.00031*small;
            glow=base*(.246+.529*sat(dot(nn,V)));
            rough=.397;
          }else if(mode<53.5){
            if(dist<1.312)discard;
            lit=false;glow=base*(.103+small*.74)*smoothstep(1.312,4.976,dist);
          }else if(mode<54.5){
            float fibre=.179*streak+.138*speck;
            base*=.868+fibre;
            relief=.00106*fibre;rough=.736;
          }else if(mode<55.5){
            // Correct the horizontal orientation when viewed from the north.
            vec2 uv=vec2(nn.z<0.?1.-st.x:st.x,st.y);
            vec3 print=texture(landscape,uv).rgb;
            float tear=smoothstep(.579,1.,edge.y+.137*small);
            glow=print*print*(.774+.12*streak);
            glow+=vec3(.043,1.347,2.232)*tear*tear;
            base=print*print*.33;rough=.511;
          }else if(mode<56.5){
            float yarn=sin((st.x*27.+st.y)*6.283);
            relief=.00046*yarn;rough=.581;
          }else if(mode<57.5){
            if(color.g<.01){
              float number=floor(color.r*255.+.5);
              float mark=texture(names,vec2(st.x,(8.-number+st.y)/8.)).r;
              base=vec3(.043,.054,.116);
              glow=goldBeam*(mark*2.486+.012);mask.r=mark;
              rough=.332;metal=.481;relief=.0015*mark;
            }else{
              float hill=fBm(P.xy*.577+small*.371);
              float trace=1.-smoothstep(.029,.074,abs(fract(12.*hill)-.5));
              base=mix(vec3(.019,.033,.081),vec3(.081,.208,.311),hill);
              glow=vec3(.147,.254,.337)*(.068+.135*trace);relief=.021*hill;
              metal=.176;rough=.51;
            }
          }else if(mode<58.5){
            float glyph=character(st,floor(color.r*255.+.5));
            if(glyph<.12||abs(nn.z)<.7)discard;
            lit=false;glow=vec3(3.986,2.374,.574)*glyph;
          }else{
            float density=character(1.-st,floor(color.r*255.+.5));
            if(density<.241)discard;
            base=vec3(.068,.026,.012);rough=.652;
          }
        }else `;
  const waterSurface=`
    // Direct reflection of the stone floor. Grain is fixed in world space
    // and its effect on the silvering is weaker than on rippling water.
    float radius=length(P.xz);
    if(radius>${radius})discard;
    vec2 plan=P.xz*vec2(1.,-1.)/${2*radius}+.5;
    vec3 pigment=texture2D(goldwork,plan).rgb;
    float brass=smoothstep(.24,.76,pigment.r);
    float lacquer=clamp(pigment.b-pigment.r*.47,0.,1.);
    vec3 coord=(moonSpace*vec4(P+vec3(0.,.054,0.),1.)).xyz;
    float direct=textureLod(moonMap,coord,0.)*radiusFalloff(P);
    float lightness=.258+.834*direct;
    float mineral=fBm(p*vec2(1.39,3.7)+k*1.463+.155*c);
    float vein=1.-smoothstep(.002,.016,abs(mineral-.603));
    vec2 stone=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
    stone+=vec2(c,b)*.0027;
    vec2 blur=vec2(.00223,.00376)*(.833+mineral);
    vec3 mirror=.356*texture2D(reflection,stone).rgb;
    mirror+=.161*(texture2D(reflection,stone+blur).rgb+texture2D(reflection,stone-blur).rgb);
    blur.x=-blur.x;
    mirror+=.161*(texture2D(reflection,stone+blur).rgb+texture2D(reflection,stone-blur).rgb);
    vec3 granite=vec3(.041,.057,.079)*(.763+.411*mineral+.136*c+.094*vein+lacquer*2.7);
    float skyPatch=smoothstep(.427,1.571,max(mirror.r,max(mirror.g,mirror.b)));
    outColor=granite*lightness+mirror*(.076+.287*fresnel+.048*mineral)*(1.-.678*skyPatch);
    vec3 gold=vec3(.937,.589,.246)*(.081+.154*direct+.088*mineral);
    outColor=mix(outColor,gold+.207*mirror,brass);
    vec3 beam=reflect(-v/dist,vec3(0.,1.,0.));
    outColor+=pow(clamp(dot(beam,normalize(moonDir)),0.,1.),25.)*direct*vec3(.116,.215,.253);
    outColor+=vec3(.103,.056,.021)*exp(-abs(radius-13.96)*2.16);
    outColor+=vec3(.008,.152,.237)*lightAt((P-vec3(0.,.71,deskZ))*1.18);
    outColor+=indexHue()*.116*lightAt((P-vec3(0.,1.67,-15.1))*.672);
  `;
  return {
    probes:['archive'],
    title:'案牍库',environment,environmentShader,sky,shade,air,focus,surfaces,moonDir,waterSurface,
    reach:90,aperture:'(focal<5.?.016:.0047)',waterY:0,waterFog:'70.,160.',horizon:'.007,.013,.028',
    waterShadow:'1.',
    waterDeclarations:'uniform highp sampler2DShadow moonMap; uniform mat4 moonSpace; uniform sampler2D goldwork;',
    scatter:'local.g*vec3(.09,.158,.237)+local.b*vec3(.472,.211,.062)+local.a*vec3(.003,.136,.231)',
    declarations:'uniform sampler2D names,letters,landscape; uniform float reflectionLevel; uniform highp sampler2DShadow courtShadow; uniform mat4 courtSpace;',
    uniforms,textures:Object.values(maps),
    moon:[new T.OrthographicCamera(-34,34,34,-34,1,126),
      [moonDir[0]*75,75,moonDir[2]*75],[0,0,0],2048],
    key:[new T.PerspectiveCamera(119,1,.81,68),[0,14.45,-17.07],[0,3,0],1536],
    court:[new T.PerspectiveCamera(91,1,.332,10),[1.837,5.481,9.151],[0,1.49,11.74],1024]
  };
}
