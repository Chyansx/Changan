// Daylight down the lantern and a second, lower wash through the grilles.
// Both depth maps are static. Movement uses the same lights and finishes.
function yuanLight(T){
  const moonDir=[-.067,1,-.088],side=[1,.267,-.386];
  const sun=(dir,size)=>[new T.OrthographicCamera(-15,15,15,-15,.5,78),
    [46*dir[0],46*dir[1]+2,46*dir[2]],[0,2,0],size];
  const environment={vapour:{value:null}};
  const sky=`
    vec2 uv=d.xz/(.273+abs(d.y))*4.6;
    float w=fBm(uv+.796*fBm(uv*2.32));
    float cloud=smoothstep(.482,.714,w+.091*fBm(uv*7.72));
    float zenith=smoothstep(.018,.396,d.y);
    vec3 sky=mix(vec3(.327,.424,.65),vec3(.144,.373,.824),zenith);
    sky+=vec3(1.826,1.771,1.566)*cloud;
    sky+=vec3(3.816,3.49,2.76)*exp(-5.8*r);
    sky+=vec3(1.371,1.179,.883)*exp(-5.9*distance(d,normalize(vec3(.73,.18,-.57))));
    // Banks of sunlit clouds below the high balcony soften the horizon.
    float bank=fBm(bearing*18.1+vec2(d.y*12.,d.y*42.1)+.84*fBm(uv));
    float distant=1.-smoothstep(.06,.168,d.y);
    vec3 valley=mix(vec3(.109,.162,.288),vec3(.61,.685,.897),smoothstep(.284,.681,bank));
    sky=mix(valley,sky,1.-distant*smoothstep(.202,.396,bank));
  `;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform sampler2D vapour;
    uniform vec3 moonLight;
    // Integrate a thin, sloping bank around the nearest point on the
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
    }
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(p);
      float farT=min(length(p),25.);
      float dt=farT/14.;
      vec3 v=dir*dt,q=eye+jitter*v;
      vec3 uv=(moonSpace*vec4(q,1.)).xyz,du=(moonSpace*vec4(v,0.)).xyz;
      vec3 ray=(keySpace*vec4(q,1.)).xyz,dr=(keySpace*vec4(v,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<14;j++){
        float r=length(q.xz),inside=1.-smoothstep(10.5,12.41,r);
        float skylight=textureLod(moonMap,uv,0.);
        float side=textureLod(keyMap,ray,0.);
        vec2 shaft=q.xz+moonLight.xz*(12.-q.y);
        float dist=length(shaft);
        float well=1.-smoothstep(1.94,5.648,dist);
        float nearWall=smoothstep(-2.5,9.2,q.x);
        float path=smoothstep(1.7,5.3,q.y)*(1.-smoothstep(10.6,13.,q.y));
        // The more distant half of the shaft is visible against the shade
        // behind the flight. Keep the air in front of the metal clear.
        float beam=1.-smoothstep(.671,3.949,length(shaft-vec2(-.626,-3.749)));
        energy.x+=(.418*well+3.461*beam)*path*(.256+.744*skylight);
        energy.y+=inside*(.024+.976*nearWall)*side;
        float mist=1.-smoothstep(.18,1.413,abs(q.y-1.419));
        energy.z+=mist*inside*(.062+.3*side+.087*skylight)*smoothstep(2.62,6.1,r);
        q+=v;uv+=du;ray+=dr;
      }
      float phase=.441+.228*max(0.,dot(dir,moonLight));
      energy*=dt*vec3(.067*phase,.023,.075);
      if(min(eye.y,eye.y+dir.y*farT)<3.98){
        energy.z+=.206*wisp(eye,dir,farT,vec3(-4.249,2.216,4.09),vec3(2.656,.123,.527),vec2(.123,.41));
        energy.z+=.211*wisp(eye,dir,farT,vec3(-3.259,2.106,2.314),vec3(2.493,.218,.711),vec2(.114,-.05));
        energy.z+=.247*wisp(eye,dir,farT,vec3(-.796,2.043,.782),vec3(2.291,.129,.564),vec2(-.116,.472));
        energy.z+=.582*wisp(eye,dir,farT,vec3(3.427,2.466,.349),vec3(2.035,.452,1.334),vec2(-.647,.545));
        energy.z+=.745*wisp(eye,dir,farT,vec3(1.609,1.356,4.317),vec3(1.906,.117,.696),vec2(-.084,-.818));
        energy.z+=.211*wisp(eye,dir,farT,vec3(3.837,1.55,1.638),vec3(3.427,.367,2.175),vec2(.039,.503));
        energy.z+=.347*wisp(eye,dir,farT,vec3(-4.878,.854,.411),vec3(3.37,.376,1.132),vec2(-.172,-.06));
      }
      return clamp(energy,0.,1.);
    }
  `;
  const shade=`
    // Intersect a reflected ray with the surrounding windows and lantern.
    // The sampled room supplies fine colour, the analytic openings retain
    // a sharp moving highlight along the bevels of the cast metal.
    vec3 hallLight(vec3 R,float rough,float polish,float well){
      float b=dot(R.xz,P.xz),q=dot(R.xz,R.xz)+.0001;
      float t=(sqrt(max(0.,b*b+q*(153.76-dot(P.xz,P.xz))))-b)/q;
      vec3 wall=P+R*t;
      float h=wall.y;
      float window=1.-smoothstep(1.57,2.294+rough,abs(h-4.49));
      float trim=cos(8.*atan(wall.x,wall.z)-.741);
      window*=.024+.976*(1.-smoothstep(.383,.811,abs(trim)));
      vec2 opening=P.xz+R.xz*(11.8-P.y)/max(.012,R.y);
      float sky=smoothstep(.05,.46,R.y)*(1.-smoothstep(4.725,6.233+rough,length(opening)));
      float bright=smoothstep(-9.4,7.,wall.x);
      vec3 env=mix(vec3(.026,.016,.008),vec3(.051,.091,.098),.5+.5*R.y);
      env+=vec3(.951,1.117,1.192)*window*(.138+1.148*bright);
      env+=vec3(2.648,2.653,2.462)*sky;
      env+=vec3(3.441,3.276,2.92)*pow(sat(dot(R,moonLight)),26.);
      env+=vec3(.585,.31,.076)*well*(1.-smoothstep(.015,.218,abs(R.y+.27)));
      return surroundings(env,R,rough,polish*.347);
    }
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=albedo*(1.-metal*.917),f0=mix(vec3(.041),albedo,metal);
      vec3 R=reflect(-V,N),side=normalize(keyLight-vec3(0.,2.,0.));
      float r=length(P.xz);
      float central=1.-smoothstep(1.92,3.29,r);
      float well=1.-smoothstep(4.537,6.224,length(P.xz+moonLight.xz*(12.-P.y)));
      float top=well>0.?visibility(moonMap,moonSpace,P+.014*N,.00091)*well:0.;
      float sideLight=well>0.?visibility(keyMap,keySpace,P+.016*N,.00109):
        textureLod(keyMap,(keySpace*vec4(P+.021*N,1.)).xyz,0.);
      float edge=fifth(1.-sat(dot(N,V)));
      float high=smoothstep(1.63,9.91,P.y);
      float upper=smoothstep(-.48,.827,N.y);
      float litSide=smoothstep(-8.,8.,P.x);
      float bounce=.213+.451*well+.317*litSide+.186*high;
      vec3 ambient=mix(vec3(.213,.183,.136),vec3(.332,.386,.443),upper);
      vec3 env=hallLight(R,rough,polish,well);
      float local=.092+.499*top+.241*well+.173*sideLight+.101*litSide;
      float cavities=.297+.703*smoothstep(.016,.772,skyAccess);
      vec3 c=a*ambient*bounce;
      c+=env*mix(f0,vec3(1.),edge*.852)*local;
      c*=cavities;
      if(top>0.)c+=brdf(moonLight,V,N,a,f0,rough)*vec3(2.921,2.937,2.723)*top;
      if(sideLight>0.)c+=brdf(side,V,N,a,f0,rough)*vec3(1.494,1.623,1.84)*sideLight*(.272+.727*litSide);
      // A large open sky supplies light softer than the direct sun. Its
      // reflection is particularly visible on the underside of the feathers.
      vec3 aperture=normalize(vec3(-.46,10.94,-1.219)-P);
      c+=brdf(aperture,V,N,a,f0,max(.374,rough))*vec3(.63,.649,.671)*(.069+well);
      // Sun glancing across the upper gallery, travelling through the
      // open sides of the lantern and the translucent jade struts.
      float shaft=(1.-smoothstep(.31,4.12,abs(P.x-.778)))*smoothstep(1.32,4.62,-P.z);
      c+=shaft*smoothstep(2.7,7.966,P.y)*(a+.41*f0)*vec3(.758,.785,.702);
      float reflectedSky=smoothstep(4.86,8.644,r)*smoothstep(.312,7.867,-P.z)*smoothstep(1.6,8.09,P.y);
      c+=reflectedSky*(a+.548*f0)*vec3(.138,.217,.264);
      // Patinated posts scatter green light low down on the shaft. Paint
      // and the dark between the flutes pick up much less of this light.
      if(mode>39.5&&mode<40.5){
        float tint=smoothstep(.0,.034,albedo.g-albedo.r);
        float glaze=1.-smoothstep(.07,.197,albedo.r);
        c+=f0*tint*glaze*reflectedSky*vec3(1.162,1.321,1.154);
      }
      if(r<3.56){
        float heart=smoothstep(1.65,3.79,P.y)*(1.-smoothstep(4.52,5.88,P.y));
        vec3 axis=vec3(.013,4.815,.372)-P;
        vec3 warm=vec3(1.,.878,.531)*(.216+1.371*heart);
        c+=brdf(normalize(axis),V,N,a,f0,max(.305,rough))*warm*falloff(axis*.618);
        float seat=exp(-abs(P.y-2.311)*3.14);
        c+=vec3(.067,.044,.129)*seat*central*(.238+.623*a+.442*f0);
        // A wide ring of reflected sun lights the downturned shoulders
        // of the gold leaves. The undersides see the cool silver cups.
        float petal=1.-smoothstep(3.718,4.806,P.y);
        float rim=1.-smoothstep(.031,.165+rough*.17,abs(R.y-.181));
        float mirror=1.-smoothstep(.046,.38,abs(R.y+.544));
        vec3 returnLight=vec3(.243,.212,.151)*heart+vec3(.067,.057,.053)*seat;
        returnLight+=vec3(2.322,2.237,1.817)*rim*heart;
        returnLight+=vec3(.376,.387,.395)*mirror;
        float downward=1.-smoothstep(-.35,.408,N.y);
        c+=central*petal*cavities*returnLight*(.157*a+f0)*(.236+.764*downward);
        c+=central*heart*vec3(.496,.538,.34)*(.182*f0+.127*a);
        if(mode==46.){
          float crest=1.-smoothstep(.013,.204,abs(abs(2.*st.x-1.)-.718));
          float lip=crest*smoothstep(.174,.718,upper+edge);
          c*=1.-.309*smoothstep(3.314,4.139,P.y)*(1.-lip);
          float glint=crest*edge+.497*rim*downward;
          float outer=step(1.5,st.y);
          c+=vec3(.672,.711,.683)*lip*top*heart*cavities*(.437+.563*outer);
          c+=vec3(.439,.502,.498)*glint*heart*cavities;
          c+=vec3(.193,.222,.224)*outer*heart*cavities*(.391+crest);
        }
      }
      if(r>2.635&&P.y<2.41){
        float mist=1.-smoothstep(1.693,2.408,P.y);
        c+=mist*vec3(.093,.076,.069)*(.074+.824*f0+.269*a)*cavities;
      }
      float shadow=1.-smoothstep(2.14,4.652,r);
      float under=smoothstep(.118,1.682,P.y);
      float occlusion=mix(.705,.993,under);
      float reflected=.154+.451*litSide+.395*high;
      float cup=mix(.443+.369*reflected,1.,shadow);
      float floorBounce=.415+.585*smoothstep(.68,2.39,P.y);
      // Large polished areas hold a softer reflection than the small
      // burnished edges. Cap diffuse spill onto the upper silver feathers.
      if(mode>39.5&&mode<41.5){
        float pearl=smoothstep(.171,.633,albedo.r);
        c*=1.-.274*upper*pearl;
        c+=vec3(.09,.121,.181)*pearl*smoothstep(1.1,3.65,P.x)*smoothstep(2.64,4.97,P.y);
      }
      return c*mix(.497,1.,cavities)*occlusion*mix(cup,1.,smoothstep(2.9,6.6,P.y))*floorBounce;
    }
    // The small stations use the room probe in place of tracing a second
    // window outline per fragment. The same metal is used at rest and in
    // motion. The narrow bevel still follows the actual two light sources.
    vec3 smallBronze(vec3 base,vec3 N,vec3 V,float grain){
      vec3 R=reflect(-V,N);
      float edge=abs(st.x*2.-1.);
      float crest=1.-smoothstep(.015,.193,abs(edge-.727));
      vec3 metal=base*(.641+.428*grain+.428*crest);
      vec3 p=P+.023*N;
      float sun=textureLod(moonMap,(moonSpace*vec4(p,1.)).xyz,0.);
      float side=textureLod(keyMap,(keySpace*vec4(p,1.)).xyz,0.);
      float reflection=fifth(1.-sat(dot(N,V)));
      vec3 window=textureLod(roomLight,R,1.129).rgb;
      vec3 env=4.*window*window+vec3(.071,.053,.048);
      float access=.244+.756*smoothstep(.02,.739,skyAccess);
      float well=1.-smoothstep(2.41,6.318,length(P.xz));
      float east=smoothstep(-7.66,7.92,P.x);
      float rough=.251+.095*grain-.045*crest;
      vec3 f0=metal*.916;
      vec3 c=env*mix(f0,vec3(1.),.667*reflection)*(.108+.184*sun+.142*well+.1*side);
      c+=metal*vec3(.077,.062,.047)+vec3(.007,.006,.012);
      if(sun>0.)c+=brdf(moonLight,V,N,metal*.156,f0,rough)*sun*well*vec3(2.56,2.64,2.19);
      if(side>0.)c+=brdf(normalize(keyLight-vec3(0.,2.,0.)),V,N,metal*.142,f0,rough)*side*
        (.236+east)*vec3(1.105,1.22,1.345);
      // The inner course sits above a bright silver reflector. Its return
      // fades before the second row, keeping the two silhouettes separate.
      float returnLight=1.-smoothstep(3.18,4.45,length(P.xz));
      float card=sat(dot(N,normalize(vec3(-P.x,3.02,-P.z))));
      c+=returnLight*(.346+.831*card+.586*reflection)*
        (metal*vec3(.437,.424,.336)+vec3(.041,.047,.053)*crest);
      return c*access*(.429+.237*east+.276*well)*smoothstep(.023,1.867,P.y);
    }
    // Soft reflections on honed slate do not resolve engraved relief or
    // individual window bars. Use the two real shadow maps for the image.
    vec3 floorImage(vec3 base,vec3 N,vec3 V){
      float sun=textureLod(moonMap,(moonSpace*vec4(P+.023*N,1.)).xyz,0.);
      float side=textureLod(keyMap,(keySpace*vec4(P+.027*N,1.)).xyz,0.);
      float lit=sun*sat(dot(N,moonLight));
      vec3 env=textureLod(roomLight,reflect(-V,N),1.619).rgb;
      vec3 c=base*(.116+.687*lit+.306*side);
      c+=env*env*(.31+.616*lit+.211*side)*base;
      if(mode==48.||mode==50.||mode==42.)c+=base;
      return c*(.274+.726*skyAccess);
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float air=(.0072+.0037*smoothstep(4.,11.,P.y))*max(0.,dist-4.);
      vec3 fog=mix(vec3(.193,.203,.289),vec3(.224,.215,.199),smoothstep(3.,12.,P.y));
      float depth=smoothstep(11.06,19.417,dist);
      return mix(fog,c,exp(-air*(.18+.82*depth)*(1.-.28*emitter)));
    }
  `;
  const customSurface=`
        if(cameraPosition.y<0.){
          surfaceColor=vec4(haze(floorImage(base,nn,V),dist,0.),1.);
          return;
        }
        if(mode==53.){
          surfaceColor=vec4(haze(smallBronze(base,nn,V,small),dist,0.),1.);
          return;
        }
        float streak=n(vec2(q.x*4.2,q.y*136.)+.811*small);
        float pit=grainFine-.5;
        float age=smoothstep(.583,.872,small+.095*pit);
        if(mode<0.){
          base*=silkFibre(st,grainFine);
          rough=.78;relief=.00062*streak;
        }else if(mode<39.5){
          finishLayer=BRASS;
          base*=.791+.253*streak+.169*pit;
          rough=.216+.113*small+.097*age;metal=.913;
          relief=.000219*streak-.000367*age;
        }else if(mode<40.5){
          finishLayer=BRASS;
          float thread=st.x*105.+st.y;
          float line=cos(thread)*(1.-smoothstep(.878,3.14,fwidth(thread)));
          base*=.757+.319*small+.07*line+.118*pit;
          rough=.278+.133*streak+.093*age;metal=.734;
          relief=.000351*streak-.000557*age+.00008*line;
        }else if(mode<41.5){
          float rim=fifth(1.-sat(dot(nn,V)));
          float fibres=sin(76.*st.x)*(1.-smoothstep(.021,.057,fwidth(st.x)));
          float glaze=.892-.207*smoothstep(.5,.958,base.r);
          base*=glaze*(.85+.207*small+.105*pit+.071*fibres);
          rough=.221+.083*small;metal=.182;
          glow=base*(.018+.135*rim);
          relief=.000093*fibres+.000136*pit;
        }else if(mode<42.5){
          float exposure=1.-smoothstep(1.673,6.5,length(P.xz));
          glow=base*(.092+exposure*(2.563+.434*streak));rough=.17;metal=.24;
        }else if(mode<43.5){
          finishLayer=WOOD;
          vec2 x=vec2(P.x+P.z,P.y);
          float grain=n((panelSize.y>panelSize.x?x.yx:x)*vec2(2.41,52.1)+small*2.);
          base*=.607+.472*grain+.29*small;
          rough=.371+.157*grain;metal=.054;
          relief=.000667*grain+.00019*pit;
        }else if(mode<44.5){
          finishLayer=PLASTER;
          float chalk=fBm(q*2.);
          base*=.759+.365*chalk-.135*age+.065*pit;
          rough=.753;relief=.000848*chalk;
        }else if(mode<45.5){
          finishLayer=STONE;
          float flint=fBm(q*3.351+small*1.58);
          float vein=1.-smoothstep(.013,.045,abs(flint-.633));
          base*=.663+.588*flint+.145*vein+.136*pit;
          rough=.445+.204*flint;metal=.056;
          relief=.00214*flint-.0016*vein;
        }else if(mode<46.5){
          // Scars and burnished ridges stay attached to the curved web.
          finishLayer=BRASS;
          float edge=abs(2.*st.x-1.);
          float crest=1.-smoothstep(.039,.245,abs(edge-.72));
          float line=n(st*vec2(91.,8.)+.314*small);
          float scratch=n(q*vec2(12.,241.)+.82*line);
          float oxide=smoothstep(.471,.821,age+.187*scratch)*(1.-crest);
          float channel=(1.-smoothstep(.01,.113,edge))*(1.-smoothstep(.12,.382,fwidth(st.x)));
          base*=vec3(1.,1.028,.914)*(.703+.311*line+.271*pit+.654*crest-.421*channel);
          base=mix(base,vec3(.147,.081,.023),.517*oxide);
          rough=.18+.086*scratch+.152*oxide+.095*channel-.039*crest+.092*(1.-step(1.5,st.y));
          metal=.946-.217*oxide;
          relief=.000091*line+.000188*scratch-.000391*channel;
        }else if(mode<47.5){
          float milk=fBm(2.18*q+small*1.68);
          float vein=1.-smoothstep(.012,.071,abs(milk-.612));
          float rim=1.-sat(dot(nn,V));
          base*=.51+.653*milk+.277*vein;
          float litCore=smoothstep(1.76,4.79,P.y);
          glow=base*(.059+.697*litCore+.98*rim*rim+.489*vein)*(.226+.774*litCore);
          float inner=1.-smoothstep(3.281,4.237,length(P.xz));
          float facing=sat(dot(nn,vec3(-.663,.726,.181)));
          float returnLight=.386+1.263*facing+.571*rim*rim+.479*vein;
          glow+=base*(.194+inner*returnLight*(1.49+1.091*milk))*(1.-smoothstep(2.6,3.24,P.y));
          rough=.196+.148*milk;metal=.166;
          relief=.000231*grainFine;
        }else if(mode<48.5){
          float charge=smoothstep(.491,.867,small+.176*streak);
          glow=base*(.017+1.18*charge*charge);rough=.292;metal=.41;
        }else if(mode<49.5){
          base*=.35+.228*streak;rough=.513+.167*streak;metal=.713;
        }else if(mode<50.5){
          glow=base*(2.49+1.7*small);lit=false;
        }else if(mode<51.5){
          float marble=fBm(q*vec2(1.245,.38)+.384*small);
          float rim=1.-smoothstep(.018,.087,min(st.x,1.-st.x));
          float gloss=1.-smoothstep(.004,.018,abs(marble-.517));
          base*=.673+.662*marble+.148*gloss-.271*rim;
          glow=base*(.632+.267*gloss);
          rough=.31+.117*small;metal=.195;
          relief=.00021*streak+.00024*gloss;
        }else if(mode<52.5){
          float yarn=wovenSilk(st*vec2(221.,314.));
          float edge=min(min(st.x,1.-st.x),st.y-${pennonCut}*abs(2.*st.x-1.));
          float hem=1.-smoothstep(.041,.052,edge);
          float stripe=1.-smoothstep(.002,.01,abs(edge-.074));
          // The tower's embroidery shows through from the back, with
          // the V of the hem still registered to the hanging cloth.
          vec3 stitch=stamp(vec2(0.,1.),1.-st);
          base*=.724+.164*yarn+.177*small;
          base=mix(base,vec3(.079,.247,.253),.542*stitch.g);
          base=mix(base,vec3(.338,.151,.045),.68*stitch.r);
          base*=1.-.416*stitch.b;
          base=mix(base,vec3(.069,.042,.024),hem);
          base=mix(base,vec3(.753,.412,.173),stripe);
          rough=.848;metal=.318*stripe;relief=.000441*yarn+.000824*stitch.r;
          glow=base*(.311+.185*nn.z)*(1.-.357*hem);
        }else{
          finishLayer=BRASS;
          mask=stamp(vec2(0.),st)*.761;
          base*=.715+.418*small;
          rough=.459;metal=.641;
        }`;
  const waterSurface=`
    // Slate slabs radiate out from the receiver. The joints and bronze
    // key lines stay in world space, independent of the reflected image.
    float range=length(P.xz);
    float bearing=atan(P.x,P.z)/6.2831853+.5;
    float band=floor(range/1.056);
    float count=8.+8.*floor(.527*band);
    vec2 local=vec2(bearing*count+.5*mod(band,2.),range/1.056);
    vec2 joints=abs(fract(local+.5)-.5)*vec2(range*6.2831853/count,1.056);
    float px=clamp(length(fwidth(P.xz))*.51,.004,.082);
    float gap=1.-smoothstep(.002,.012+px,min(joints.x,joints.y));
    float block=n(floor(local)+.126);
    float stripe=min(abs(range-2.975),min(abs(range-6.336),abs(range-8.937)));
    float race=abs(range-4.23);
    float brass=1.-smoothstep(.008,.014+px,abs(min(stripe,race)-.054));
    float raised=1.-smoothstep(.014,.025+px,race);
    vec2 wind=vec2(8.*bearing,abs(range-8.937));
    float rosette=abs(fract(wind.x+.5)-.5);
    float dentil=abs(abs(wind.y-.309)-.186*cos(6.2831853*rosette)*cos(25.13274*rosette));
    brass=max(brass,(1.-smoothstep(.004,.009+px,dentil))*(1.-smoothstep(.009,.03,px)));
    float tooth=abs(fract(bearing*176.+.16)-.5);
    float notch=(1.-smoothstep(.067,.176+px,tooth))*(1.-smoothstep(.069,.134,race));
    brass=max(brass,notch);
    float vein=fBm(p*vec2(1.87,3.46)+c*.343+.743*k);
    float segment=mod(band,2.);
    vec3 stone=mix(vec3(.047,.071,.084),vec3(.178,.192,.187),.577*vein+.436*block);
    stone*=mix(vec3(.74,.853,.883),vec3(1.018,.946,.863),segment);
    stone*=1.+.389*exp(-114.*abs(vein-.581))-.704*gap;
    stone=mix(stone,vec3(.019,.021,.023),1.-smoothstep(.062,.087+px,min(stripe,race)));
    stone=mix(stone,vec3(.554,.39,.193)*(.58+.703*vein),brass);
    vec3 sun=(moonSpace*vec4(P+vec3(0.,.023,0.),1.)).xyz;
    float light=textureLod(moonMap,sun,0.);
    vec2 coord=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y)+vec2(a,b)*.00227;
    vec2 spread=vec2(.00186,.0043)*(1.+vein);
    vec3 image=.392*texture2D(reflection,coord).rgb;
    image+=.152*(texture2D(reflection,coord+spread).rgb+texture2D(reflection,coord-spread).rgb+
      texture2D(reflection,coord+spread*vec2(1.,-1.)).rgb+texture2D(reflection,coord-spread*vec2(1.,-1.)).rgb);
    // The pavilion's nearest-lamp field here stores the actual feet of
    // the sockets. Only the local contact patch is used, never the wake.
    float contact=step(.01,lamp.z)*(1.-smoothstep(.896,1.434,r));
    float channel=raised*(.391+.609*cos(6.2831853*tooth));
    outColor=stone*(.293+.59*light)+image*(.042+.217*fresnel+.058*brass)*(1.-gap*.66);
    outColor+=vec3(.125,.17,.251)*light*sheen+vec3(.051,.046,.193)*channel;
    outColor*=1.-.738*contact;
  `;
  function focus(level,p){
    if(level===2)return Math.hypot(p.x,p.y-6.207,p.z);
    if(level===3)return 3.86;
    return (level===0?.907:1)*Math.hypot(p.x,p.y-3.36,p.z);
  }
  return {
    title:'鸢台',moonDir,moon:sun(moonDir,2048),key:sun(side,1536),environment,sky,skyline:'',
    uniforms:{reflectionLevel:{value:-1}},declarations:'uniform float reflectionLevel;',
    customSurface,shade,air,waterSurface,waterY:0,waterShadow:'1.',reach:43,focus,probes:['yuan'],bakedContact:true,
    waterDeclarations:'uniform highp sampler2DShadow moonMap; uniform mat4 moonSpace;',
    aperture:'(focal<5.?.0091:depth<focal?mix(.043,.0046,smoothstep(.266,.365,depth/focal)):.0081)',
    horizon:'.073,.089,.115',waterFog:'36.,82.',
    scatter:'local.g*vec3(.411,.431,.406)+local.b*vec3(.151,.177,.209)+local.a*vec3(.413,.444,.528)',
    compose:'c=clamp(c*vec3(1.019,1.014,1.033)-vec3(.005,.01,.038),0.,1.);'
  };
}
