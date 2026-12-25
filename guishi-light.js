// Project openings in the upper frame along the direction of daylight.
// The walls, rafters and the undersides of both galleries still cast
// shadows inside the openings. The long slot lights the hanging tram.
const guishiDaylight=[.146,1,.254];
const guishiSlots=`
  float marketSun(vec3 p){
    vec2 k=p.xz-vec2(${guishiDaylight[0]},${guishiDaylight[2]})*p.y;
    vec2 mouth=vec2(k.x+.31*(k.y+22.),k.y);
    vec2 rim=abs(mouth-vec2(-1.41,-22.8))-vec2(5.18,7.89);
    float well=1.-smoothstep(-.86,1.56,max(rim.x,rim.y));
    float slot=abs(k.y-.143*k.x+10.84);
    float stepLight=(1.-smoothstep(.735,1.44,slot))*smoothstep(2.26,4.41,k.x);
    float cut=1.-smoothstep(1.36,5.97,abs(k.y+.098*k.x+40.76));
    float tram=1.-smoothstep(2.94,7.14,abs(k.x+.179*k.y+37.14));
    float shaft=1.-smoothstep(2.4,6.9,length((k+vec2(1.21,29.3))*vec2(.64,1.)));
    float transom=1.-smoothstep(.41,1.16,abs(k.x-.638*k.y-7.1));
    return max(max(max(.821*well,shaft),.42*transom),max(1.17*stepLight,max(.438*cut,.92*tram)));
  }`;

function guishiLight(T){
  const moonDir=guishiDaylight,environment={lanterns:{value:null},vapour:{value:null}};
  function beam(target,radius,resolution){
    const c=new T.OrthographicCamera(-radius,radius,radius,-radius,.12,181);
    const at=new T.Vector3(...target).addScaledVector(new T.Vector3(...moonDir),71);
    return [c,at.toArray(),target,resolution];
  }
  const m=guishiFinish;
  const clear=[m.pulse,m.flame,m.emberHot,m.glass,m.window,m.rice];
  const shadowDepth=new T.ShaderMaterial({
    side:T.DoubleSide,colorWrite:false,
    vertexShader:`
      attribute float kind;
      varying float layer;
      void main(){
        layer=kind;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float layer;
      void main(){
        if(${clear.map(k=>'layer=='+k+'.').join('||')})discard;
        gl_FragColor=vec4(1.);
      }`
  });
  return {
    title:'百工夜市',moonDir,environment,shadowDepth,
    moon:beam([-11,4,-21],57.4,3072),key:beam([-.78,5,-18],19.15,2048),
    sky:`float layer=fBm(bearing*3.47+d.y*4.2);
      float roof=smoothstep(-.226,.819,d.y+.297*layer);
      float well=exp(-2.39*length(d-normalize(vec3(.113,.579,-.718))));
      vec3 sky=mix(vec3(.013,.029,.031),vec3(.192,.244,.261),roof);
      sky+=vec3(.897,.726,.541)*well*(.81+.51*layer);`,
    skyline:'sky=mix(vec3(.011,.013,.024),sky,smoothstep(-.27,.06,d.y));',
    horizon:'.128,.109,.115',waterY:-62,waterShadow:'1.',reach:143,
    contactAtlas:true,stockCoordinates:true,depthVertices:160,
    // Interpolate a direction around each section. This keeps the lay
    // continuous over the welded seam without duplicating AO vertices.
    stockMapping:`if(kind==${m.hawser}.){
      stock.xy=vec2(cos(6.2831853*uv.x),sin(6.2831853*uv.x));
    }`,
    uniforms:{reflectionLevel:{value:-1000},deckShade:{value:guishiGroundContact(T,guishiPaths)}},
    declarations:'uniform float reflectionLevel;',
    probes:['guishi','guishiStalls'],
    probeBlend:'smoothstep(14.5,26.4,length((P.xz+vec2(2.,16.))*vec2(.768,1.)))',
    shade:guishiShade(),air:guishiAir(),customSurface:guishiSurfaces(),
    ornament:guishiSigns,
    focus:(i,pos)=>{
      if(pos.y>8)return 24;
      const {x,z}=pos,oven=Math.hypot(x-2.59,z+11.93);
      if(oven<5.4&&i===2)return Math.max(1.2,oven-1.09);
      return [16.3,12,4.2,6.64,24,7.44,7.8,11][i]??8;
    },
    aperture:'mix(.0031,.0011,smoothstep(2.46,12.72,focal))',
    scatter:'local.g*vec3(.549,.481,.382)+local.b*vec3(.428,.147,.044)+local.a*vec3(.22,.211,.205)',
    compose:`c=clamp(mix(vec3(luminance(c)),c,.929)*vec3(1.009,.99,1.)-vec3(.005,.007,.011),0.,1.);`
  };
}

function guishiShade(){
  const m=guishiFinish;
  const {origin,cells,step}=guishiLamps;
  const {left,back,scale,width,height}=guishiPaths;
  const xyz=row=>row.map(v=>v.toFixed(5)).join(',');
  return `
    uniform highp sampler3D lanterns;
    uniform highp sampler2D deckShade;
    ${guishiSlots}
    float directLight(vec3 N){
      float near=1.-smoothstep(13.46,18.3,distance(P,vec3(-.78,5.,-18.)));
      float wide=near==1.?0.:visibility(moonMap,moonSpace,P+.052*N,.000752);
      float sharp=near==0.?0.:visibility(keyMap,keySpace,P+.024*N,.000979);
      return mix(wide,sharp,near);
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      float rim=fifth(1.-sat(dot(V,N)));
      float woven=mode==${m.cloth}.||mode==${m.linen}.||mode==${m.cord}.||mode==${m.hawser}.||
        mode==${m.paper}.||mode==${m.seal}.?1.:0.;
      float matte=smoothstep(.454,.793,rough);
      float ceramic=mode==${m.china}.||mode==${m.crackle}.||mode==${m.cup}.?1.:0.;
      bool liquid=mode==${m.tea}.||mode==${m.water}.;
      vec3 f0=mix(vec3((.034-.021*matte)*(1.-.67*woven)+.009*ceramic),base,metal);
      if(liquid)f0=vec3(.021);
      vec3 a=base*(1.-metal*.918);
      vec3 R=reflect(-V,N);
      float ao=.131+.869*smoothstep(.011,.964,skyAccess);
      if(mode==${m.boards}.||mode==${m.paving}.){
        // The boards and their loads are separate contact bakes. Gather
        // shadows from the survey across their common horizontal plane.
        vec2 uv=(P.xz-vec2(${left.toFixed(5)},${back.toFixed(5)}))/
          vec2(${(width/scale).toFixed(5)},${(height/scale).toFixed(5)});
        float foot=textureLod(deckShade,uv,.74).r;
        float baseShadow=textureLod(deckShade,uv,2.38).r;
        float overhang=textureLod(deckShade,uv,4.27).r;
        ao*=1.-(.421*foot+.249*baseShadow+.236*overhang)*smoothstep(.261,.83,N.y);
      }
      float top=smoothstep(-.49,.914,N.y);
      float under=smoothstep(1.,9.,P.y);
      float open=1.-smoothstep(.72,15.414,distance(P.xz,vec2(-1.78,-21.54)));
      float aisle=smoothstep(27.,38.,-P.z);
      float deep=smoothstep(14.,25.,-P.x);
      float well=max(deep,aisle);
      vec3 upper=mix(vec3(.209,.249,.338),vec3(.159,.247,.302),well);
      vec3 reflected=mix(vec3(.112,.087,.079),vec3(.079,.095,.113),well);
      vec3 ambient=mix(reflected,upper,.131+.869*top);
      float fill=.603+.298*under+.202*open;
      vec3 colour=a*ambient*fill;
      float smear=max(.0,1.-rough);
      float wet=liquid||mode==${m.scaleIce}.?1.:0.;
      float coat=max(max(max(.94*ceramic,.92*wet),.504*metal)*smear,polish);
      vec3 env=mix(reflected*.561,upper*1.644,smoothstep(-.164,.513,R.y));
      env=surroundings(env,R,rough,coat*.818);
      vec3 foil=mix(f0,vec3(1.),rim*smear*smear*.889);
      if(mode==${m.tea}.){
        // The rim blocks part of the reflected room, especially when
        // looking across the counter. Solve where the reflection exits
        // the turned lip, in metres relative to the axis of this bowl.
        float rise=max(.001,.512*panelSize.x-stock.y);
        float radius=.472*panelSize.x;
        vec2 exitPoint=stock.xz*R.y+R.xz*rise;
        float gap=radius*R.y-length(exitPoint);
        float width=.0061*panelSize.x+.18*rough*rise+.64*fwidth(gap);
        float clear=smoothstep(-width,width,gap);
        float lip=1.-smoothstep(.0,.00191+width,abs(gap+.00173));
        float tip=smoothstep(-.019,-.002,gap);
        vec3 wall=mix(vec3(.107,.073,.039),vec3(.411,.389,.297),tip);
        wall+=vec3(.794,.761,.643)*lip;
        colour+=foil*wall*(1.-clear);
        // Reflect the broken line of the drying rack and its narrow
        // upright supports. They mask the open sky above the counter.
        vec3 rack=vec3(2.114,1.383,-49.111)-P;
        vec2 opening=R.xz*rack.y-rack.xz*R.y;
        float slat=1.-smoothstep(.086,.145,abs(opening.y)/max(.003,R.y));
        float crossbar=1.-smoothstep(.019,.046,abs(abs(opening.x)-.554*R.y));
        float frame=max(slat,crossbar)*smoothstep(.07,.34,R.y)*
          (1.-smoothstep(.548,.687,abs(opening.x)/max(.003,R.y)));
        float light=smoothstep(.204,.485,R.y)*smoothstep(.118,.513,-R.z);
        env=mix(env,vec3(.56,.673,.711),.889*light);
        env=mix(env,vec3(.119,.067,.039),frame);
        foil*=clear;
        a*=1.-.912*rim;
      }
      colour+=env*foil*(.126+.345*smear+.411*metal+.421*(wet+ceramic));
      // The cubemap holds the soft, distant room. Preserve the solid
      // angle of the roof opening and of the lamp by the kettle as
      // separate sources on the glazed and hammered surfaces.
      if(coat>.049){
        // Project the reflected ray through a rectangular skylight.
        // The glancing reflection wraps around a pot and breaks on
        // the rafters. The bore of a rough glaze softens this division.
        vec3 wellDir=mix(vec3(-.72,18.42,-20.71),vec3(.172,13.119,-44.376),aisle)-P;
        vec2 halfSpan=mix(vec2(4.54,2.687),vec2(2.964,1.874),aisle);
        vec2 gap=(R.xz*wellDir.y-wellDir.xz*R.y)/(halfSpan*max(.057,R.y));
        float blur=min(1.7,.053+sq(rough)*3.11);
        float edge=max(abs(gap.x),abs(gap.y));
        float slot=min(abs(gap.y+.133),abs(abs(gap.x-.029)-.379));
        float lattice=smoothstep(.011,.09+.48*blur,slot);
        float gleam=(1.-smoothstep(1.-blur,1.+blur,edge))*smoothstep(.069,.43,R.y)
          *smoothstep(.12,2.22,wellDir.y)*mix(.177+.823*lattice,.81,smoothstep(.17,.61,blur));
        float pane=smoothstep(.076,.631,R.y)*(.534+.466*sat(2.2*R.z));
        float reflectance=coat*(.16+.84*smear);
        colour+=foil*vec3(.91,1.044,1.156)*reflectance*(.249*pane+4.831*gleam/(1.+blur));
        if(aisle>.0){
          vec3 bulb=vec3(2.276,2.082,-48.282)-P;
          float angle=1.-dot(R,normalize(bulb));
          float size=.009+.157*rough*rough;
          float lit=1.-smoothstep(.383*size,size,angle);
          colour+=vec3(9.827,5.716,2.041)*foil*reflectance*lit*falloff(bulb*.644)*aisle;
        }
      }
      float sun=marketSun(P);
      if(sun>0.){
        float access=directLight(N);
        float strength=sun*access;
        vec3 beam=mix(vec3(4.179,3.297,2.166),vec3(1.472,1.604,1.426),well);
        colour+=brdf(moonLight,V,N,a,f0,max(.275,rough))*beam*strength;
        float skin=sat(-dot(N,moonLight))*(woven*.31+ceramic*.097);
        colour+=base*beam*skin*strength;
      }
      // Grazing light from the well gives shoulders of mouldings a thin
      // edge. Its centre stays above the roof opening when the eye turns.
      vec3 skylight=vec3(2.1,19.5,-25.1)-P;
      float sky=falloff(skylight*vec3(.116,.037,.077))*(.91-.33*well);
      colour+=brdf(normalize(skylight),V,N,a,f0,max(.426,rough))*vec3(.357,.472,.576)*sky;
      // Narrow apertures behind the signs break up the full wash of
      // daylight, including on the undersides of the brasswork.
      vec3 wellLight=vec3(1.24,7.15,-24.937)-P;
      float portal=falloff(wellLight*vec3(.269,.182,.262));
      vec3 hour=vec3(2.734,1.963,1.251);
      colour+=brdf(normalize(wellLight),V,N,a,f0,max(.384,rough))*hour*portal;
      colour+=a*hour*(.049+.041*sat(-dot(N,normalize(wellLight))))*portal;
      // Side light through the tall opening between the hanging wheel
      // and the bell tower. It catches the cut edges of both assemblies.
      vec3 lintel=vec3(-9.917,14.119,-16.295)-P;
      float spillway=falloff(lintel*vec3(.217,.116,.173));
      colour+=brdf(normalize(lintel),V,N,a,f0,max(.357,rough))*vec3(2.57,2.186,1.83)*spillway;
      colour+=a*vec3(.139,.102,.084)*spillway;
      if(deep>0.){
        vec3 high=vec3(-30.318,19.354,-2.636)-P;
        colour+=brdf(normalize(high),V,N,a,f0,max(.358,rough))*vec3(2.518,2.587,1.986)
          *falloff(high*vec3(.146,.057,.167))*deep;
        // The narrow gaps between the shafts light the edges of the
        // upright gears and cast a cool reflection into the winch well.
        vec3 gap=vec3(-16.717,4.019,-19.783)-P;
        vec3 back=vec3(-34.27,5.037,-24.978)-P;
        float shaft=falloff(gap*vec3(.618,.51,.547));
        float edge=falloff(back*vec3(.419,.435,.301));
        vec3 ice=vec3(5.916,7.896,8.52)*deep;
        colour+=brdf(normalize(gap),V,N,a,f0,max(.391,rough))*ice*shaft;
        colour+=brdf(normalize(back),V,N,a,f0,max(.391,rough))*ice*edge;
        colour+=a*ice*(.026*edge+.031*shaft);
      }
      vec3 bounce=normalize(vec3(-.342,.385,.794));
      colour+=brdf(bounce,V,N,a,f0,max(.571,rough))*vec3(.142,.106,.091)*(.46+.54*open);
      vec3 uvw=(P-vec3(${xyz(origin)}))/vec3(${xyz(cells.map(v=>v*step))});
      if(all(greaterThan(uvw,vec3(.0)))&&all(lessThan(uvw,vec3(1.)))){
        vec4 lamps=texture(lanterns,uvw);
        vec3 delta=lamps.rgb-vec3(128./255.);
        float energy=length(delta);
        vec3 l=delta/max(.000981,energy);
        vec3 dye=vec3(1.412,.717,.304)*(1.+1.258*aisle+.427*deep);
        colour+=brdf(l,V,N,a,f0,max(.288,rough))*dye*(1.868*energy+.469*lamps.a);
        colour+=(a*.209+f0*.033)*dye*lamps.a;
      }
      if(aisle>0.){
        vec3 coals=vec3(.851,.538,-48.849)-P;
        float ember=falloff(coals*vec3(7.31,6.641,7.31))*
          (1.-smoothstep(.28,.65,length(coals)))*smoothstep(.236,.547,P.y);
        if(ember>0.){
          colour+=brdf(normalize(coals),V,N,a,f0,max(.383,rough))*vec3(6.411,1.793,.217)*ember;
          colour+=a*vec3(.77,.14,.012)*ember;
        }
        vec3 opening=vec3(1.117,7.018,-44.671)-P;
        colour+=brdf(normalize(opening),V,N,a,f0,max(.316,rough))*vec3(.467,.709,.836)
          *falloff(opening*vec3(.211,.124,.184))*aisle;
        vec3 court=vec3(6.519,7.819,-51.791)-P;
        float light=falloff(court*vec3(.276,.106,.243))*aisle;
        colour+=brdf(normalize(court),V,N,a,f0,max(.4,rough))*vec3(1.87,1.63,1.24)*light;
        colour+=a*vec3(.167,.157,.129)*light;
        vec3 violet=vec3(-3.938,1.498,-39.288)-P;
        float spill=falloff(violet*3.713)*(1.-smoothstep(.77,2.57,length(violet)));
        colour+=brdf(normalize(violet),V,N,a,f0,max(.339,rough))*vec3(1.026,.317,2.719)*spill;
        // Secondary bounce from the open fabric cabinet lights the rolled
        // goods and the path at its foot.
        vec3 cloth=vec3(4.843,2.214,-42.297)-P;
        float amber=falloff(cloth*vec3(.833,.972,.798))*aisle;
        colour+=brdf(normalize(cloth),V,N,a,f0,max(.437,rough))*vec3(1.589,.851,.267)*amber;
        colour+=a*vec3(.142,.073,.018)*amber;
      }
      vec3 fire=vec3(1.978,2.72,-10.942)-P;
      float heat=falloff(fire*vec3(1.95,3.951,2.01));
      if(heat>.006){
        vec3 red=vec3(5.41,1.146,.092)*smoothstep(.006,.021,heat);
        colour+=brdf(normalize(fire),V,N,a,f0,max(.391,rough))*red*heat;
        colour+=heat*red*(a*.129+f0*.103);
      }
      return colour*ao*1.142;
    }
    // Work in the casting's own coordinate system. Integrate only
    // between the visible bed and the eye, so teeth, ash and bars occlude
    // the luminous gas without any sorted surfaces or view-facing cards.
    float flicker(vec2 p){
      return textureLod(grain,(p+.5)/256.,0.).r;
    }
    vec3 combustion(vec3 colour,float dist){
      const mat2 turn=mat2(${Math.cos(guishiPlan.oven.yaw)},${Math.sin(guishiPlan.oven.yaw)},
                          ${-Math.sin(guishiPlan.oven.yaw)},${Math.cos(guishiPlan.oven.yaw)});
      vec3 p=P-vec3(${guishiPlan.oven.x},2.618,${guishiPlan.oven.z});
      p.xz=turn*p.xz;
      if(p.z>1.376||p.z<.279||p.y<-.107||p.y>.523||abs(p.x)>.779)return colour;
      vec3 v=(cameraPosition-P)/max(dist,.001);
      v.xz=turn*v.xz;
      float stepD=min(.067,max(0.,(1.348-p.z)/max(v.z,.29))*.0625);
      vec3 ds=v*stepD;
      p+=.5*ds;
      for(int i=0;i<16;i++){
        float h=p.y-.347*p.x*p.x;
        float mask=1.-smoothstep(.063,.302,abs(p.z-1.014));
        mask*=smoothstep(-.09,-.002,h)*(1.-smoothstep(.376,.644,abs(p.x)));
        vec2 q=vec2(8.843*p.x+1.611*p.z,5.02*h-1.234*p.z);
        float outer=flicker(q+vec2(1.216,1.71));
        q.x+=2.78*h+.71*outer;
        float tongues=flicker(q*vec2(1.72,.68));
        float thin=flicker(q*vec2(4.71,3.98)+1.346*outer);
        float t=.717*tongues+.463*outer+.297*thin-3.97*h-.371;
        float heat=smoothstep(-.047,.661,t);
        float layer=mask*stepD*(heat*3.23+smoothstep(.229,.51,t)*2.141);
        vec3 radiance=mix(vec3(2.939,.149,.004),vec3(7.21,1.472,.083),sq(heat));
        colour=mix(colour,radiance,layer);
        p+=ds;
      }
      return colour;
    }
    // Approximate the integral of a Gaussian along the *visible* ray.
    // The daylight wells have a finite height and start behind the
    // foreground, so the deck, the shopfronts and the tower keep contrast.
    float litAir(vec3 along,float dist,vec3 centre,vec3 size){
      vec3 q=cameraPosition-centre;
      q.xz-=moonLight.xz*q.y/moonLight.y;
      along.xz-=moonLight.xz*along.y/moonLight.y;
      q/=size;
      vec3 d=along/size;
      float inv=inversesqrt(max(.0000001,dot(d,d)));
      float v=dot(q,d)*inv;
      float r2=max(.0,dot(q,q)-v*v);
      if(r2>6.13)return 0.;
      float slice=smoothstep(-1.372,1.372,v+dist/inv)-smoothstep(-1.372,1.372,v);
      return inv*max(slice,0.)*exp(-r2)*(1.-smoothstep(4.5,6.13,r2));
    }
    vec3 haze(vec3 colour,float dist,float emitter){
      if(abs(P.y-2.812)<.318&&abs(P.x-2.)<1.177&&abs(P.z+11.)<1.349)
        colour=combustion(colour,dist);
      float open=smoothstep(1.,23.,P.y);
      float falloff=smoothstep(13.9,37.,dist);
      float fog=(.00065+.0138*falloff)*max(.0,dist-4.1)*(.716+.524*open);
      vec3 air=mix(vec3(.067,.068,.071),vec3(.079,.129,.167),open);
      vec3 path=(P-cameraPosition)/max(.001,dist);
      float hall=litAir(path,dist,vec3(.371,10.578,-26.173),vec3(6.7,14.4,6.426));
      float lantern=litAir(path,dist,vec3(-13.327,11.967,-21.102),vec3(3.639,9.79,4.109));
      float bright=.071*hall+.041*lantern;
      colour=mix(air,colour,exp(-fog*(1.-.621*emitter)));
      vec3 sun=mix(vec3(.721,.542,.414),vec3(.878,.937,1.103),open);
      float density=1.-.711*emitter;
      colour=mix(sun,colour,exp(-bright*density));
      // Each beam has a finite world-space section. A roof, the edge
      // of a car and a railing all interrupt the integral independently.
      float west=smoothstep(8.5,13.4,-min(P.x,cameraPosition.x));
      if(west>0.){
        float port=litAir(path,dist,vec3(-29.83,15.77,2.96),vec3(3.72,10.631,4.783));
        float track=litAir(path,dist,vec3(-39.52,21.49,-11.173),vec3(3.683,5.018,2.77));
        float edge=litAir(path,dist,vec3(-35.144,5.952,-26.189),vec3(2.251,7.121,3.82));
        float wheel=litAir(path,dist,vec3(-16.518,4.739,-22.033),vec3(.971,5.242,2.191));
        float low=litAir(path,dist,vec3(-27.315,6.571,-12.078),vec3(10.21,6.237,6.419));
        float glow=(.098*edge+.126*wheel+.0029*low)*west;
        colour=mix(vec3(.634,.961,1.063),colour,exp(-glow*density));
        float line=(.036*port+.048*track)*west;
        colour=mix(vec3(1.214,1.358,.937),colour,exp(-line*density));
      }
      float north=smoothstep(32.,39.,-min(P.z,cameraPosition.z));
      if(north>0.){
        float haze=litAir(path,dist,vec3(2.11,6.97,-53.371),vec3(9.71,5.281,4.431));
        colour=mix(vec3(.193,.227,.268),colour,exp(-.025*haze*density*north));
      }
      // Scattered light softens the transition from the high braces
      // into the roof. Leave the nearby timber edges and cables sharp.
      float roof=smoothstep(19.8,37.45,P.y)*smoothstep(22.,43.,dist);
      colour=mix(colour,vec3(.462,.437,.419),.52*roof*density);
      return colour;
    }`;
}

function guishiAir(){
  return `
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    uniform sampler2D vapour;
    ${guishiSlots}
    ${interiorMist}
    vec3 airlight(vec3 eyePoint,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(eyePoint);
      float reach=min(length(eyePoint),58.);
      float dt=reach/18.;
      vec3 delta=dir*dt;
      vec3 at=origin+delta*jitter;
      vec3 uv=(moonSpace*vec4(at,1.)).xyz,stepUV=(moonSpace*vec4(delta,0.)).xyz;
      float dust=0.,hot=0.;
      for(int j=0;j<18;j++){
        float light=textureLod(moonMap,uv,0.);
        float mask=marketSun(at)*light;
        float height=smoothstep(-7.4,1.63,at.y)*(1.-smoothstep(14.,27.,at.y));
        float side=1.-smoothstep(21.,41.,abs(at.x));
        dust+=mask*height*side;
        vec3 kiln=at-vec3(1.97,2.734,-10.97);
        hot+=1./(1.+11.*dot(kiln,kiln));
        uv+=stepUV;at+=delta;
      }
      float forward=.44+.56*pow(max(0.,dot(dir,moonLight)),3.);
      float mist=wisp(origin,dir,reach,vec3(3.414,5.269,-12.388),vec3(.204,.569,.23),vec2(.67,.147));
      mist+=wisp(origin,dir,reach,vec3(3.227,5.892,-12.426),vec3(.379,.78,.339),vec2(.83,.19));
      mist+=wisp(origin,dir,reach,vec3(-3.21,2.9,-17.29),vec3(1.17,.339,.84),vec2(-.33,.16));
      float tea=1.-smoothstep(4.7,7.73,length(origin-vec3(1.134,1.101,-48.663)));
      if(tea>0.){
        mist+=wisp(origin,dir,reach,vec3(1.134,1.101,-48.663),vec3(.024,.087,.028),vec2(-1.11,-.36))*.917*tea;
        mist+=wisp(origin,dir,reach,vec3(1.151,1.26,-48.66),vec3(.051,.139,.043),vec2(.831,-.37))*.813*tea;
        mist+=wisp(origin,dir,reach,vec3(1.103,1.442,-48.651),vec3(.082,.161,.064),vec2(1.17,.23))*.429*tea;
      }
      return clamp(vec3(dust*dt*forward*.0096,hot*dt*.109,mist*.361),0.,1.);
    }`;
}
