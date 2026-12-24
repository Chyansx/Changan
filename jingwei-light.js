function jingweiLanterns(T,scene){
  return roomLanternField.stages(T,scene,{
    emitters:[jingweiFinish.lamp,jingweiFinish.aisleLamp,jingweiFinish.flame,jingweiFinish.pearl],
    cells:[144,48,256],origin:[-14.4,-.4,-25.6],step:.2,
    range:(y,size,name)=>{
      if(name==='jwDeskFlame')return 1.495;
      if(name==='jwScreenPearl')return 5.538;
      if(name==='jwClerkCup')return 2.682;
      if(name==='jwAislePaper')return 2.013;
      return y>5?3.381:2.724;
    }
  });
}

// Both suns look through real openings in the room. One crosses the west
// gallery, the second is a softer shaft from the end of the left arcade.
function jingweiLight(T){
  const moonDir=[-1,.662,.301],end=[-.854,.309,-1];
  const beam=(v,span,size)=>[new T.OrthographicCamera(-span,span,span,-span,.5,98),
    [37*v[0],37*v[1]+5,37*v[2]-1],[0,5,-1],size];
  const environment={lanterns:{value:null},vapour:{value:null},footings:{value:null}};
  const sky=`
    vec3 sky=mix(vec3(.453,.331,.222),vec3(1.73,1.56,1.348),smoothstep(-.36,.71,d.y));
  `;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform sampler2D vapour;
    uniform vec3 moonLight;
${interiorMist}
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz,dir=mat3(observer)*normalize(p);
      float farT=min(52.,length(p)),dt=farT/21.;
      vec3 stepV=dt*dir,q=eye+jitter*stepV;
      vec3 side=(moonSpace*vec4(q,1.)).xyz,ds=(moonSpace*vec4(stepV,0.)).xyz;
      vec3 rear=(keySpace*vec4(q,1.)).xyz,dr=(keySpace*vec4(stepV,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<21;j++){
        float gallery=1.-smoothstep(.2,7.77,q.z);
        float west=1.-smoothstep(-11.36,2.38,q.x);
        float lower=1.-smoothstep(3.66,8.01,q.y);
        float apse=1.-smoothstep(-19.1,-3.38,q.z);
        float sun=textureLod(moonMap,side,0.);
        float end=textureLod(keyMap,rear,0.);
        energy.x+=sun*west*gallery*(.411+.589*lower);
        energy.y+=end*lower*apse;
        energy.z+=lower*apse*(1.-smoothstep(2.44,7.26,abs(q.x-.38)));
        q+=stepV;side+=ds;rear+=dr;
      }
      energy*=dt*vec3(.062,.035,.0065);
      // A low drift enters at the paired lights and crosses the dark path.
      energy.y+=.276*wisp(eye,dir,farT,vec3(-.72,.934,-.27),vec3(2.01,.36,1.081),vec2(-.149,.384));
      energy.y+=.149*wisp(eye,dir,farT,vec3(.613,1.297,-1.62),vec3(1.386,.777,2.436),vec2(-.373,.408));
      return clamp(energy,0.,1.);
    }
  `;
  const shade=`
    uniform highp sampler3D lanterns;
    uniform sampler2D footings;
    vec3 roomReflection(vec3 R,float rough,float polish){
      vec3 sky=mix(vec3(.072,.048,.052),vec3(.176,.149,.158),.5+.5*R.y);
      // Evaluate the broad return from the windows at the point where
      // the reflected ray meets the wall, then add the measured interior.
      float t=(-13.33-P.x)/min(-.013,R.x);
      vec2 side=P.zy+t*R.zy;
      float west=1.-smoothstep(1.684,3.396,abs(side.y-5.01));
      float clear=1.-smoothstep(2.238,5.21,abs(side.x+1.619));
      clear+=1.-smoothstep(3.178,6.42,abs(side.x+20.228));
      sky+=vec3(1.417,1.183,.827)*west*clear*smoothstep(.031,.467,-R.x);
      t=(-24.54-P.z)/min(-.013,R.z);
      vec2 end=P.xy+t*R.xy;
      float pane=1.-smoothstep(2.311,4.522,abs(end.y-4.516));
      pane*=1.-smoothstep(1.616,3.94,abs(abs(end.x)-10.684));
      sky+=vec3(1.781,1.632,1.339)*pane*smoothstep(.137,.566,-R.z);
      return surroundings(sky,R,rough,.481*polish);
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=base*(1.-.932*metal),f0=mix(vec3(.036),base,metal);
      vec3 R=reflect(-V,N),L=normalize(keyLight-vec3(0.,5.,-1.));
      float up=smoothstep(-.524,.862,N.y),high=smoothstep(3.64,9.52,P.y);
      float west=1.-smoothstep(-10.74,2.066,P.x);
      float apse=1.-smoothstep(-21.,-9.,P.z);
      float back=1.-smoothstep(-12.436,3.134,P.z);
      float hall=1.-smoothstep(.271,8.877,P.z);
      float mid=1.-smoothstep(1.412,6.486,abs(P.z+1.437));
      float aisle=1.-smoothstep(1.591,6.991,abs(P.x));
      float wash=1.-smoothstep(1.071,5.055,length(vec3(P.x-.382,(P.y-2.526)*.844,P.z+22.958)));
      float east=smoothstep(.839,3.911,P.x)*(1.-smoothstep(6.383,9.279,P.x));
      float lamps=1.-smoothstep(.75,4.52,abs(P.z+.3));
      float rails=1.-smoothstep(1.48,4.73,abs(P.x+.113));
      float bench=1.-smoothstep(.781,5.72,abs(P.z+6.641));
      float volume=.174+.164*back+.176*apse+.117*west+.166*mid+.108*aisle;
      volume*=1.-.271*high;
      float ao=.287+.713*smoothstep(.036,.774,skyAccess);
      bool floor=(mode==49.||mode==50.||mode==64.||mode==45.)&&N.y>.5&&P.y<1.175;
      float contact=floor?texture(footings,(P.xz+vec2(14.,25.))/vec2(28.,50.)).r:1.;
      float front=.027+.973*hall;
      float side=P.y<7.92?visibility(moonMap,moonSpace,P+N*.051,.00131)*front:0.;
      float gable=P.y<8.51?visibility(keyMap,keySpace,P+N*.064,.00167)*(.21+.79*back):0.;
      vec3 env=roomReflection(R,rough,polish);
      float edge=fifth(1.-sat(dot(V,N)));
      vec3 ambient=mix(vec3(.298,.284,.344),vec3(.458,.456,.499),up);
      vec3 colour=a*ambient*volume;
      float shine=volume*1.169+.189*side+.231*gable+.611*wash;
      colour+=env*mix(f0,vec3(1.),.589*edge)*shine;
      // Reflected paper light from the nearest bay has a broad lobe
      // that still picks out the dull side of a metal corner or hoop.
      vec3 window=normalize(vec3(-12.932,5.257,-1.662)-P);
      vec3 wall=normalize(vec3(-4.787,6.948,-22.659)-P);
      float strength=.042+.647*west*mid+.169*west*back+.102*aisle*hall;
      colour+=brdf(window,V,N,a,f0,max(.461,rough))*vec3(.836,.737,.541)*strength;
      colour+=brdf(wall,V,N,a,f0,max(.473,rough))*vec3(.667,.674,.722)*(.059+.237*back+.326*apse);
      float bounce=(.084*back+.052*mid+.143*apse)*(1.-.658*high);
      colour+=vec3(1.,.772,.537)*(a+.381*f0)*bounce*(.543+.457*sat(.594+.387*N.z-.66*N.y));
      colour+=vec3(1.,.892,.682)*(a+.788*f0)*wash*(.417+.438*sat(.582+.481*N.z));
      // Diffuse return from the lit aisle and from the high paper along
      // the west rack. These broad lobes reach below the solid transoms.
      vec3 centre=normalize(vec3(.23,4.17,-2.681)-P);
      float eastWash=east*(.421*lamps+.807*bench+.14*apse);
      float desks=1.-smoothstep(1.68,4.92,abs(P.x+4.062));
      float row=1.-smoothstep(1.03,3.681,abs(P.z-3.41));
      float table=(.187*desks+.107*east)*row*smoothstep(.72,1.228,P.y);
      table+=.269*desks*row*(1.-smoothstep(.11,.687,abs(P.z-4.137)))
        *(1.-smoothstep(.061,.443,abs(P.y-1.281)));
      // The broad return falls diagonally from the high paper, across
      // the west case, the rush bank and the landing beside the lower lamp.
      float cut=P.z+.56*(P.x+9.4)-.44+.344*(P.y-.56);
      float pool=1.-smoothstep(.49,1.357,abs(cut));
      float windowFloor=pool*(1.-smoothstep(-2.884,.194,P.x))*(1.-smoothstep(1.264,3.063,P.y));
      colour+=vec3(.942,.911,.819)*brdf(centre,V,N,a,f0,max(.474,rough))
        *(.51*eastWash+.119*lamps+.209*bench+.18*wash);
      colour+=vec3(1.,.911,.731)*(a+.301*f0)*(1.407*windowFloor+table)*up;
      // Warm spill from the two porcelain lenses and the light returned
      // by the stair across the court. Keep the beam soffits cool.
      float floorLevel=1.-smoothstep(.47,3.037,P.y);
      float litStair=apse*floorLevel*rails;
      colour+=vec3(.921,.834,.723)*(a+.504*f0)*(.334*litStair+.152*eastWash);
      if(mode==39.){
        float turn=sat(.317+.642*dot(N,centre)+.24*N.z);
        vec3 paper=vec3(.812,.736,.562);
        colour+=paper*f0*turn*(.13+.467*lamps+.159*apse+.26*wash);
      }
      if(mode==53.){
        float silk=1.-smoothstep(4.787,6.874,P.y);
        colour+=a*vec3(.927,1.008,1.04)*(.721*silk+.092);
      }
      if(mode==50.)colour+=a*vec3(1.,.974,.891)*(.046+.227*eastWash+.128*lamps+.171*bench);
      if(mode==49.&&floor){
        vec2 spot=P.xz+R.xz*max(0.,(3.148-P.y)/max(.071,R.y));
        float stripe=1.-smoothstep(.363,2.117,abs(spot.x-.273));
        float pane=1.-smoothstep(.91,6.739,abs(spot.y+23.824));
        colour+=vec3(.301,.272,.211)*pane*stripe*apse;
      }
      // The southern cross-beam cuts the spill across the near rows.
      float eaves=smoothstep(.694,6.716,P.z)*(1.-smoothstep(2.84,7.83,P.y));
      colour*=ao*contact*(1.-.523*eaves);
      // Account for paper transmission between the actual wood muntins.
      if(side>0.)colour+=brdf(moonLight,V,N,a,f0,max(.334,rough))*vec3(2.813,2.692,2.117)*side;
      if(gable>0.)colour+=brdf(L,V,N,a,f0,max(.412,rough))*vec3(1.786,1.679,1.452)*gable;
      if(mode==50.)colour*=.698;
      if(mode==49.&&floor)colour*=vec3(1.,.962,.893)*(.622+.338*apse);
      if(P.y<9.13){
        vec4 lamp=texture(lanterns,(P+vec3(14.4,.4,25.6))/vec3(28.8,9.6,51.2));
        if(lamp.a>.001){
          vec3 toLamp=normalize(lamp.rgb-vec3(128./255.)+vec3(.0,.0001,.0));
          vec3 spot=brdf(toLamp,V,N,a,f0,max(.414,rough));
          vec3 warm=vec3(3.076,2.203,.853);
          colour+=warm*(spot+.181*a+.037*f0)*lamp.a*ao*contact;
        }
      }
      if(mode==41.)colour+=vec3(.075,.346,.414)*base*ao;
      return colour;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float rear=1.-smoothstep(-22.671,-4.024,P.z);
      float west=1.-smoothstep(-11.426,1.962,P.x);
      float upper=smoothstep(2.674,9.446,P.y);
      float mist=dist*smoothstep(2.472,22.,dist)*(.0046+.0088*rear+.0028*west);
      vec3 air=mix(vec3(.183,.168,.148),vec3(.094,.093,.132),upper);
      float soffit=upper*smoothstep(1.3,9.,dist);
      float edge=smoothstep(3.2,6.7,P.x)*(1.-smoothstep(-2.,12.,-P.z));
      c*=1.-.66*upper*rear;
      c+=vec3(.028,.028,.036)*soffit*(.524+.476*smoothstep(3.,16.,dist))+vec3(.004,.003,.008)*edge;
      return mix(air,c,exp(-mist*(1.-.51*emitter)));
    }
  `;
  function focus(i,p){
    if(i===0)return 21.684;
    if(i===2)return 2.109;
    if(i===3)return 2.773;
    if(i===4)return Math.max(2.14,Math.hypot(p.x-.382,p.y-3.871,p.z+23.211));
    if(i===5)return 4.28;
    return 8.44;
  }
  return {
    title:'经纬堂',moonDir,moon:beam(moonDir,26.984,2048),key:beam(end,26.84,1536),
    environment,sky,skyline:'',horizon:'.167,.143,.122',
    uniforms:{reflectionLevel:{value:-1}},declarations:'uniform float reflectionLevel;',
    shade,air,customSurface:jingweiSurfaces(),waterY:0,waterShadow:'1.',reach:56,
    contactAtlas:true,probes:['jingwei','jingweiBench'],probeBlend:'1.-smoothstep(-19.732,-7.416,P.z)',
    focus,aperture:'(focal<4.?.0053:.0034)',
    scatter:'local.g*vec3(.509,.422,.301)+local.b*vec3(.278,.298,.387)+local.a*vec3(.426,.337,.212)',
    compose:'c=clamp(mix(vec3(luminance(c)),c,.899)*vec3(.993,.999,.986)-vec3(.004,.01,.012)+vec3(.019,.007,.063)*smoothstep(.413,1.642,dot(p,p))*(1.-c),0.,1.);'
  };
}
