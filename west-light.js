// Rasterise the local lanterns once at build time. The alpha channel stores
// irradiance. RGB accumulates the irradiance-weighted direction, biased by
// half the alpha so empty voxels remain zero. All lamps cost one texture tap.
function lanternVolume(T,[nx,ny,nz],step,[ox,oy,oz]){
  const data=new Uint8Array(4*nx*ny*nz);
  const volume=new T.Data3DTexture(data,nx,ny,nz);
  volume.minFilter=volume.magFilter=T.LinearFilter;
  volume.needsUpdate=true;
  const {min,max,round,floor,ceil,sqrt}=Math;
  function addLamp(x,y,z,d){
    const r=1.846+4.94*d,r2=r*r,energy=142*d*d;
    x-=ox;y-=oy;z-=oz;
    const i0=max(0,floor((x-r)/step)),i1=min(nx,ceil((x+r)/step));
    const j0=max(0,floor((y-r)/step)),j1=min(ny,ceil((y+r)/step));
    const k0=max(0,floor((z-r)/step)),k1=min(nz,ceil((z+r)/step));
    for(let k=k0;k<k1;k++)for(let j=j0;j<j1;j++){
      const dy=y-step*(j+.5),dz=z-step*(k+.5),yy=dy*dy,zz=dz*dz;
      if(yy+zz>=r2)continue;
      let cell=4*(i0+nx*(j+ny*k));
      for(let i=i0;i<i1;i++,cell+=4){
        // A saturated voxel cannot receive more light from later lamps.
        const room=255-data[cell+3];
        if(!room)continue;
        const dx=x-step*(i+.5),d2=dx*dx+yy+zz;
        if(d2>=r2)continue;
        const power=min(room,round(energy*(r2-d2)/(r2*(.237+d2))));
        if(!power)continue;
        const inv=1/sqrt(.01+d2);
        data[cell]+=round(power*(.5+.5*dx*inv));
        data[cell+1]+=round(power*(.5+.5*dy*inv));
        data[cell+2]+=round(power*(.5+.5*dz*inv));
        data[cell+3]+=power;
      }
    }
  }
  return {volume,addLamp};
}

function westLight(T){
  const signs=westSignAtlas(T),tileMap=westPantiles(T),scans=buildingFinishes(T,marketFields);
  const {volume,addLamp}=lanternVolume(T,[80,48,112],.8,[-32,0,-12]),ambient=westAmbient(T);
  const patterns=westPatterns(T);
  const environment={look:{value:0}};
  const uniforms={reflectionLevel:{value:-1000},shopSigns:{value:signs},patterns:{value:patterns},tileMap:{value:tileMap},marketMaps:{value:scans},lightField:{value:volume},daylight:{value:ambient.field}};
  const moonDir=[.447,.461,-1],dayDir=[-.977,1.064,-.389];
  function sun(dir){
    const target=[0,12,31];
    return [new T.OrthographicCamera(-79,79,71,-71,1,332),dir.map((v,i)=>v*111+target[i]),target,2048];
  }
  function focus(level,p){
    if(level===4)return Math.hypot(p.x,p.y-12,p.z-22);
    if(level===2)return Math.max(2.223,8.391-Math.abs(p.x));
    if(level===3)return Math.max(2.893,Math.hypot(p.x-westPlan.tram,p.y-10.26,p.z-.816));
    return Math.max(5.63,p.z*.651);
  }
  const environmentShader=`
    uniform float look;
    float n(vec2);
    float fBm(vec2);
    float evening(){return step(.5,look)-step(1.5,look);}
    float night(){return step(1.5,look);}
    const vec3 dayLight=vec3(${dayDir});
    vec3 skyAir(){
      return mix(mix(vec3(.429,.584,.729),vec3(.812,.426,.261),evening()),
        vec3(.024,.066,.137),night());
    }
    vec3 sunColour(){
      return mix(mix(vec3(2.243,1.864,1.454),vec3(3.117,1.497,.657),evening()),
        vec3(.206,.401,.854),night());
    }
    // Use the same ray for the last section of rail, the ground fade
    // and the terrain beyond it. Their silhouette vanishes into one haze.
    vec3 marketRidges(vec3 sky,vec3 d){
      vec2 bearing=normalize(d.xz+vec2(.00001));
      float slope=d.y/max(.001,length(d.xz));
      if(slope<.297){
        for(int i=0;i<3;i++){
          float k=float(i),farPlane=971.-k*233.;
          vec2 q=(bearing+cameraPosition.xz/farPlane)*(4.821+2.314*k)+13.22*k;
          float ridge=(.216-k*.038)*fBm(q)+.009*n(q*11.)-cameraPosition.y/farPlane;
          float wash=1.-smoothstep(.012,.111,ridge-slope);
          float stone=fBm(q*vec2(7.14,1.634)+vec2(.271,-slope*98.));
          vec3 slate=skyAir()*mix(.74-.175*k,.826,wash);
          vec3 colour=slate*mix(vec3(.729,.854,.964),vec3(1.,.957,.913),stone);
          colour+=skyAir()*.148*smoothstep(.019,.176,ridge-slope);
          sky=mix(sky,colour,1.-smoothstep(ridge-.002,ridge+.001,slope));
        }
        float heightAtHorizon=slope+cameraPosition.y/381.;
        vec2 valley=bearing*vec2(11.17,8.33)+vec2(0.,slope*36.19);
        float mist=smoothstep(.424,.796,fBm(valley)+.107*n(valley*2.92));
        sky=mix(skyAir(),sky,smoothstep(-.021,.083,heightAtHorizon));
        sky+=skyAir()*mist*.237*(1.-smoothstep(.033,.166,abs(heightAtHorizon-.106)));
      }
      return sky;
    }
  `;
  const sky=`
    if(look<.5)r=distance(d,normalize(dayLight));
    float halo=exp(-r*4.629);
    vec3 peak=mix(vec3(.062,.214,.439),vec3(.143,.114,.253),evening());
    peak=mix(peak,vec3(.004,.014,.054),night());
    vec3 sky=mix(skyAir(),peak,smoothstep(.017,.667,h));
    vec2 plane=d.xz/max(.08,.117+h);
    vec2 uv=plane*vec2(2.17,5.624)+vec2(8.61,9.524);
    float band=fBm(.691*uv);
    float veil=fBm(uv+vec2(-.471,1.228)*band);
    float whorl=fBm(uv*3.74+veil*1.45);
    float mass=.71*veil+.283*band+.094*whorl;
    float cloud=smoothstep(.491,.739,mass)*smoothstep(.008,.131,h);
    vec3 light=mix(vec3(1.539,1.451,1.321),vec3(1.717,.792,.274),evening());
    vec3 low=mix(vec3(.472,.615,.847),vec3(.302,.153,.192),evening());
    vec3 puff=mix(light,low,smoothstep(.512,.865,mass+.049*whorl));
    puff=mix(puff,vec3(.029,.078,.151)*(.413+.767*band),night());
    sky=mix(sky,puff,cloud);
    sky+=sunColour()*halo*(.498+.427*(1.-cloud));
    sky+=mix(vec3(4.4,3.94,3.171),lunar(d,cloud),night())*
      (1.-smoothstep(.028,.029,r))*(1.-cloud*.918);
    vec2 stars=plane*397.;
    sky+=step(.994,n(floor(stars)))*(1.-smoothstep(.012,.237,length(fract(stars)-.5)))*
      vec3(.347,.439,.813)*night()*(1.-cloud)*smoothstep(.074,.241,h);
  `;
  const skyline='sky=marketRidges(sky,d);';
  // The lower band receives shafts cut by roofs and leaves. Draw the same
  // shadows in both movement and the final accumulation.
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform vec3 moonLight;
    uniform float look;
    vec3 airlight(vec3 p,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(p);
      float dt=min(119.,length(p))/13.;
      vec3 q=origin+dir*(jitter*dt);
      mat4 basis=look<.5?keySpace:moonSpace;
      vec3 uv=(basis*vec4(q,1.)).xyz;
      vec3 inc=(basis*vec4(dir*dt,0.)).xyz;
      float energy=0.;
      for(int j=0;j<13;j++){
        float band=1.-smoothstep(3.5,22.,q.y);
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.)))){
          float light=look<.5?textureLod(keyMap,uv,0.):textureLod(moonMap,uv,0.);
          energy+=light*(.163+.837*band);
        }
        q+=dir*dt;uv+=inc;
      }
      vec3 lightDir=look<.5?normalize(vec3(${dayDir})):moonLight;
      float phase=.527+2.173*pow(max(dot(dir,lightDir),0.),4.);
      vec3 colour=look<.5?vec3(.831,.862,1.):look<1.5?vec3(1.,.627,.247):vec3(.096,.231,.544);
      return min(vec3(1.),colour*(dt*.011*energy*phase));
    }
  `;
  const shade=`
    vec3 grains(vec3 normal,vec2 t,vec2 slope){
      vec3 x=dFdx(P),y=dFdy(P);
      vec2 du=dFdx(t),dv=dFdy(t);
      float orientation=sign(du.x*dv.y-du.y*dv.x);
      vec3 u=x*dv.y-y*du.y,v=y*du.x-x*dv.x;
      u*=inversesqrt(max(dot(u,u),1.e-18));
      v*=inversesqrt(max(dot(v,v),1.e-18));
      return normalize(normal+orientation*(u*slope.x+v*slope.y));
    }

    bool marketFabric(){
      return (mode>42.5&&mode<44.5)||abs(mode-47.)<.25||abs(mode-58.)<.25;
    }
    // Width and pixel footprint use the same units as the local cloth cut.
    float threadLine(float offset,float width,float pixel){
      float aa=max(.0001,.57*pixel);
      return (1.-smoothstep(width-aa,width+aa,abs(offset)))*min(1.,width/aa);
    }
    float insideTea(vec3 pos){
      return smoothstep(63.5,65.81,pos.z)*(1.-smoothstep(69.,73.,pos.z))*
        (1.-smoothstep(3.183,6.679,abs(pos.x)));
    }
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
      float dark=night(),late=evening();
      bool fabric=marketFabric();
      float transmit=abs(mode-43.)<.25?.143:abs(mode-58.)<.25?.214:0.;
      vec3 a=albedo*(1.-metal*.943),f0=mix(vec3(fabric?.017:.041),albedo,metal);
      float up=smoothstep(-.879,.951,N.y);
      vec3 sun=normalize(look<.5?dayLight:moonDir);
      float incidence=dot(N,sun),nl=sat(incidence);
      // Sample the lit side of a thin sheet even when looking up from below.
      vec3 bias=P+N*((transmit>0.&&incidence<0.)?-.042:.022+.037*(1.-nl));
      float vis=look<.5?visibility(keyMap,keySpace,bias,.00076):visibility(moonMap,moonSpace,bias,.00074);
      vec3 R=reflect(-V,N);
      float outdoor=shelter(P,N);
      float floorLight=smoothstep(-.431,4.319,P.y);
      float bounce=(.701+.299*floorLight)*outdoor;
      bounce+=.127*insideTea(P)*(1.-dark);
      vec3 ground=mix(vec3(.079,.062,.057),vec3(.118,.061,.037),late);
      vec3 ambient=mix(ground,mix(vec3(.197,.272,.391),vec3(.247,.231,.358),late),up);
      ambient=mix(ambient,mix(vec3(.021,.018,.032),vec3(.062,.113,.215),up),dark);
      float rim=fifth(1.-sat(dot(N,V)));
      vec3 env=mix(ambient,skyAir(),smoothstep(-.59,.81,R.y));
      if(abs(mode-46.)<.26||mode>61.5&&mode<63.5){
        // A glazed clay body reflects the opening of the booth around
        // its belly. The unglazed ring foot stays matte.
        polish=max(polish,(1.-smoothstep(.262,.419,rough))*(1.-smoothstep(6.,22.,length(cameraPosition-P))));
        float opening=smoothstep(.37,.796,-sign(P.x)*R.x)*smoothstep(-.33,.149,R.y);
        env+=skyAir()*opening*.946;
      }
      env=surroundings(env,R,rough,polish);
      float matte=smoothstep(.234,.697,rough);
      vec3 reflectance=mix(f0,vec3(1.),rim*mix(.661,.057,matte));
      vec3 spec=env*reflectance*(1.-.791*matte)*(.456+.544*outdoor);
      vec3 c=bounce*a*ambient+spec;
      c+=insideTea(P)*a*vec3(.132,.078,.046)*(.136+.864*sat(-N.z));
      if(nl>0.&&vis>.001)c+=vis*brdf(sun,V,N,a,f0,rough)*sunColour();
      // A broad grazing lobe follows the nap and the light. Lined counter
      // cloth and wound bolts have the same fibres but no back lighting.
      vec3 nap=vec3(0.);
      if(fabric){
        nap=mix(a,sqrt(a),.41)*sq(1.-sat(dot(N,V)));
        c+=nap*(.603*bounce*ambient+.212*nl*vis*sunColour());
        c+=a*sunColour()*(transmit*vis*sat(-incidence));
      }
      vec3 fill=normalize(vec3(.636,.347,-.591));
      c+=brdf(fill,V,N,a,f0,max(.371,rough))*mix(vec3(.074,.103,.132),vec3(.034,.058,.147),dark)*outdoor;
      vec3 place=(P+vec3(32.,0.,12.))/vec3(64.,38.4,89.6);
      if(all(greaterThan(place,vec3(0.)))&&all(lessThan(place,vec3(1.)))){
        vec4 field=texture(lightField,place);
        if(field.a>.001){
          vec3 local=2.*field.rgb-vec3(field.a);
          vec3 L=local*inversesqrt(max(.000001,dot(local,local)));
          vec3 response=brdf(L,V,N,a,f0,max(.277,rough));
          if(fabric){
            float lampSide=dot(N,L);
            response+=nap*(.079+.192*sat(lampSide))+a*transmit*sat(-lampSide);
          }
          c+=(response+.081*a)*vec3(1.,.437,.122)*field.a*(2.347+4.161*late+14.65*dark);
        }
      }
      return c;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float high=smoothstep(16.,47.,cameraPosition.y);
      float rear=smoothstep(36.,166.,max(abs(P.x),abs(P.z-31.)));
      float scale=mix(.00237,.00148,high);
      float bank=smoothstep(71.,149.,dist)*(1.-smoothstep(5.,31.,P.y));
      float optical=max(dist-7.,0.)*(scale+.00137*rear+.00048*night())+
        bank*.186*smoothstep(.24,.81,n(P.xz*.027+P.y*.011));
      optical+=smoothstep(93.,292.,dist)*(.167+2.182*rear);
      float fog=1.-exp(-optical*(1.-emitter*.324));
      vec3 veil=skyAir()*mix(.513,1.,smoothstep(82.,304.,dist));
      vec3 colour=mix(c,veil,fog);
      if(dist>172.){
        vec3 end=marketRidges(skyAir(),(P-cameraPosition)/dist);
        return mix(colour,end,smoothstep(172.,227.,dist));
      }
      return colour;
    }
  `;
  const surfaces=`
        if(cameraPosition.y<0.&&P.y<.002)discard;
        if(mode<.5||abs(mode-13.)<.25||abs(mode-50.)<.25){
          // Grain follows the member, including a turned post. The old
          // colour appears through the lacquer only on exposed fibres.
          bool post=abs(mode-13.)<.25;
          bool top=abs(N.y)>.697;
          vec2 face=top?P.xz:vec2(P.x+P.z,P.y);
          if(!top&&panelSize.y>panelSize.x)face=face.yx;
          vec2 woodUv=post?vec2(P.y,st.x*panelSize.x*3.14):face;
          vec2 grainUv=woodUv*vec2(.631,.914);
          vec4 wood=texture(marketMaps,vec3(grainUv,1.));
          vec2 rb=texture(marketMaps,vec3(grainUv,5.)).ba;
          vec3 natural=vec3(rb.x,wood.r,rb.y);
          vec3 gain=clamp(natural/vec3(.365,.165,.094),.373,1.891);
          vec4 wear=texture(marketMaps,vec3(woodUv*vec2(.544,1.141),2.));
          float salt=smoothstep(.294,.629,wear.r+small*.216-.099);
          float joint=0.,exposure=.15+.179*salt;
          if(mode>49.5&&top){
            vec2 plank=woodUv*vec2(.356,3.731);
            plank.x+=.496*mod(floor(plank.y),2.);
            vec2 m=abs(fract(plank)-.5);
            vec2 seam=smoothstep(vec2(.496,.474),vec2(.499,.498),m)*
              (1.-smoothstep(vec2(.024),vec2(.244),fwidth(plank)));
            joint=max(seam.x,seam.y);
            base*=.797+.352*n(floor(plank));
            exposure+=.284*salt;
          }
          if(post)exposure+=.31*(1.-smoothstep(.29,2.941,P.y));
          float faded=sat((salt-.377)*1.77)*exposure;
          base*=mix(vec3(1.),gain*gain,mode>49.5?.614:.329);
          base=mix(base,natural*natural*1.37+vec3(.037,.017,.004),faded*.94);
          base*=.878+.189*small-.647*joint;
          relief=.00163*wear.r+.00112*wood.r-.00221*joint-.00041*salt;
          rough=clamp(.109+.483*wood.g+.247*salt+.156*exposure,.298,.777);
          nn=grains(nn,woodUv,(wood.ba-.5)*3.74+(wear.ba-.5)*2.583);
          if(post){
            float toe=min(st.y,1.-st.y);
            mask=stamp(vec2(2.,2.),vec2(st.x*5.,toe*4.3))*(1.-smoothstep(.127,.203,toe))*.671;
          }
        }else if(mode>38.5){
          vec2 uv=abs(nn.y)>.735?P.xz:vec2(P.x+P.z,P.y);
          float fine=grainFine-.5;
          float dark=night(),late=evening();
          if(mode<39.5){
            // The pavers carry real chipped edges and different heights.
            // Offset the broad stain field so the repeat never darkens
            // every joint or catchlight by exactly the same amount.
            vec2 paving=uv/vec2(3.844,3.671);
            vec4 rock=texture(marketMaps,vec3(paving,0.));
            vec2 rb=texture(marketMaps,vec3(paving,5.)).rg;
            vec3 stone=vec3(rb.x,rock.r,rb.y);
            vec3 albedo=max(vec3(.084),vec3(.51,.47,.43)+1.547*(stone-vec3(.392,.338,.294)));
            // The scanned course repeats every three stones by four.
            // Match its four joint offsets after the vertical image flip.
            vec2 course=paving*vec2(3.,4.);
            vec2 pixel=fwidth(course);
            course.y+=.028;
            vec4 offset=vec4(.129,.313,.826,.354);
            course.x-=offset[int(mod(floor(course.y),4.))];
            float block=n(floor(course)+12.);
            vec2 margin=abs(fract(course+.013*fine)-.5);
            vec2 seam=smoothstep(vec2(.469,.466)-pixel*.19,vec2(.498)+pixel*.17,margin)*
              (1.-smoothstep(vec2(.083),vec2(.466),pixel));
            float joint=max(seam.x,seam.y);
            float patchy=n(uv*vec2(.541,.314)+.373*small);
            float dirt=n(uv*vec2(5.17,2.63)+.524*patchy);
            float edge=abs(abs(P.x)-${westPlan.drain});
            float damp=(1.-smoothstep(.41,1.417,edge+.61*patchy-.243))*smoothstep(17.,22.,P.z);
            float wheel=1.-smoothstep(.018,.191,abs(abs(P.x+.166*sin(P.z*.426))-2.104));
            base=albedo*albedo*(.629+.384*patchy+.124*dirt+.077*fine-.373*damp-.05*wheel);
            base*=mix(vec3(1.),vec3(.471,.642,.53),damp*.572);
            base*=.823+.349*block-.434*joint;
            rough=clamp(.863*rock.g-.131*dirt-.272*damp-.087*wheel+.184*joint,.283,.917);
            nn=grains(nn,paving,(rock.ba-.498)*3.963);
            relief=.0027*rock.r+.00071*fine+.00089*dirt-.009*joint;
          }else if(mode<40.5){
            finishLayer=PLASTER;
            float wash=n(uv*vec2(.472,.114)+.54*small);
            float dirt=1.-smoothstep(.1,2.,P.y+.45*small);
            base*=.659+.412*wash+.116*small+.134*fine-.36*dirt;
            relief=.0028*wash+.00143*grainFine;rough=.793;
          }else if(mode<41.5||abs(mode-59.)<.25&&st.y<99.){
            vec2 co=st*.125;
            vec4 tile=texture(tileMap,co);
            vec4 age=texture(marketMaps,vec3(st*vec2(.0625,-.103),6.));
            float streak=texture(marketMaps,vec3(q*vec2(.209,.147),6.)).a;
            float ash=smoothstep(.285,.389,streak+.031*fine);
            float rain=smoothstep(.238,.505,age.g+.046*small);
            float moss=smoothstep(.141,.356,age.g-age.b)*(.134+.612*ash);
            vec3 fired=base*(.157+.872*tile.r*tile.r);
            vec3 tone=mix(vec3(.489,.723,.866),vec3(1.,.935,.794),ash);
            if(mode<41.5)tone*=vec3(.914,.717,.773);
            base=fired*tone*(.432+.673*rain+.206*small);
            base=mix(base,vec3(.148,.129,.048)*(.581+small),moss*.561);
            rough=clamp(tile.g+.214*age.r+.138*ash+.211*moss-.118*rain,.296,.919);
            metal=.027;
            nn=grains(nn,co,(tile.ba-.502)*1.624);
            relief=.00191*age.g+.00076*fine;
          }else if(mode<42.5){
            vec2 grid=st*max(vec2(1.),floor(panelSize/vec2(.46,.513)+.5));
            vec2 u=abs(fract(grid)-.5);
            float t=max(u.x,u.y),diag=u.x+u.y;
            float span=length(fwidth(grid));
            float close=1.-smoothstep(.147,.613,span);
            // Signed distance to the square border and the two crossing
            // frets. Keep some falloff on the paper behind each timber edge.
            float edge=min(.458-t,min(abs(diag-.383)-.024,abs(t-.135)-.017));
            float aa=clamp(.316*span,.003,.095);
            float bars=mix(.341,1.-smoothstep(-aa,aa,edge),close);
            float hollow=mix(.779,.391+.609*smoothstep(.0,.111,edge),close);
            vec2 moulding=min(st,1.-st)*panelSize;
            float frame=smoothstep(.0,.197,min(moulding.x,moulding.y));
            float fibre=texture(marketMaps,vec3(uv*vec2(1.315,2.811),3.)).g;
            float paper=clamp(.989+.316*fine+.231*(small-.5)+2.14*(fibre-.737),.487,1.26);
            float room=n(P.xz*.213+P.y*vec2(.157,-.273));
            float pool=n(vec2(uv.x*.741,P.y*.981)+.332*room);
            float wick=(.062+1.067*smoothstep(.234,.782,room))*(.263+1.316*pool);
            float transmit=paper*(.417+.583*frame)*hollow*(1.-bars);
            glow=vec3(1.517,.612,.137)*(.056+.239*late+1.383*dark)*wick*transmit;
            base=base*transmit*(.209+.454*room)+vec3(.093,.031,.014)*bars*(.36+.922*small);
            rough=.667-.251*bars;relief=.0087*bars+.00064*fine;
          }else if(marketFabric()){
            // The hanging strip, the tent and its scalloped valance all
            // share mode 43. Only the tent spans several metres across V.
            vec2 px=fwidth(st);
            vec2 weave;
            vec3 yarn=vec3(0.);
            float edge=min(st.y,1.-st.y);
            float layer=3.,tone=1.;
            if(mode<43.5){
              vec2 dx=dFdx(st),dy=dFdy(st);
              vec3 across=dFdy(P)*dx.x-dFdx(P)*dy.x;
              bool roof=length(across)>2.8*abs(dx.x*dy.y-dx.y*dy.x);
              weave=st*vec2(7.56,roof?6.13:.63);
              float fold;
              if(roof){
                float ridge=abs(st.y-.47);
                float overlap=threadLine(ridge,.012,px.y);
                float run=st.x*17.*PI+st.y;
                fold=sin(run+.37*sin(9.*st.y))*(1.-smoothstep(.027,.072,px.x));
                tone-=.17*overlap+.097*(1.-smoothstep(.016,.076,ridge));
                relief+=.0023*overlap;
              }else{
                float pull=1.-smoothstep(.015,.32,min(st.x,1.-st.x));
                float draw=st.y*1.53+3.74*st.x+.152*sin(15.*st.x);
                float flutter=sin(2.*PI*draw)*(.49+.58*pull);
                float gather=sin(PI*(5.3*st.y+.68*sin(PI*st.x)+.97*pull));
                fold=(flutter+.62*gather)*(1.-smoothstep(.038,.161,length(px)));
                tone-=.111*pull+.17*(1.-smoothstep(0.,.28,st.y));
              }
              tone+=.144*fold-.087*sq(fold);
              relief+=.0036*fold;
              float hem=roof?.012:.063;
              float tape=threadLine(edge-hem,.26*hem,px.y);
              float lip=threadLine(edge-1.54*hem,.079*hem,px.y);
              float stitch=.5+.5*cos(st.x*2.*PI*187.)*(1.-smoothstep(.001,.003,px.x));
              yarn.r=.841*tape+lip*(.213+.5*stitch);
              tone-=.196*(1.-smoothstep(.0,hem,edge))+.143*lip;
              relief+=.00087*tape-.00051*lip;
            }else if(mode<44.5){
              // Woven runner on the counters, table cloths and folded silk.
              vec2 repeatUV=st*max(vec2(1.),floor(panelSize/vec2(.739,.783)));
              yarn=stamp(vec2(0.,0.),repeatUV)*.629;
              float border=threadLine(edge-.056,.016,px.y);
              yarn.r=max(yarn.r,border*.773);
              vec2 selvedge=min(st,1.-st)*panelSize;
              float edgeShade=1.-smoothstep(.0,.041,min(selvedge.x,selvedge.y));
              tone-=.19*edgeShade;
              relief+=.00055*border-.00071*edgeShade;
              weave=uv*1.697;layer=4.;
            }else if(mode<47.5){
              // Rows 3 and 4 of the eight-point lathe profile delimit
              // the whole length of a silk bolt. Its cut ends show layers.
              float along=st.y*7.-3.;
              float end=abs(along-.5)*2.;
              float face=1.-smoothstep(.99,1.021,end);
              vec2 bolt=vec2(st.x*4.,along*3.);
              yarn=stamp(vec2(1.,2.),bolt)*(.712*face);
              float tape=threadLine(end-.768,.059,px.y*14.);
              yarn.r=max(yarn.r,.713*tape);
              float layers=cos(end*PI*19.)*(1.-smoothstep(.0006,.002,px.y));
              tone=mix(.671+.126*layers,1.,face);
              relief+=.00051*tape+.00027*(1.-face)*layers;
              weave=vec2(st.x*2.,along*1.79);layer=4.;
            }else{
              // Keep every silk seam on one of the 24 physical ribs. The
              // gathered centre and edge binding transmit less light.
              float sector=st.x*24.;
              float detail=1.-smoothstep(.13,.56,24.*px.x);
              float crest=cos(2.*PI*sector)*detail;
              float rib=threadLine(fract(sector+.5)-.5,.042,24.*px.x);
              float trim=threadLine(st.y-.92,.021,px.y);
              float edgeCord=threadLine(st.y-.962,.004,px.y);
              float hub=1.-smoothstep(.05,.28,st.y);
              yarn.r=max(.779*trim+.548*edgeCord,.45*rib);
              tone=.984+.102*crest-.322*rib-.283*hub-.183*trim;
              relief+=.0015*crest+.0017*rib+.00063*trim;
              weave=P.xz*1.36;
            }
            // Keep the scan and the original ornament. Silk picks up the
            // motif as dyed yarn instead of the common brass inlay.
            vec4 thread=texture(marketMaps,vec3(weave,layer));
            float dye=n(weave*vec2(1.83,1.04)+.416*small);
            float pile=thread.g-.722;
            float tooth=clamp(.787+.236*dye+.214*thread.r+.147*fine+2.38*pile,.479,1.426);
            base=mix(base,vec3(.026,.167,.148),yarn.g);
            base=mix(base,vec3(.683,.371,.119),yarn.r)*(1.-.338*yarn.b);
            base*=tone*tooth;
            rough=clamp(.756+.583*pile-.111*yarn.r-.056*dye,.567,.852);
            nn=grains(nn,weave,(thread.ba-.5)*2.731);
            relief+=.00032*fine+.00114*pile+dot(yarn,vec3(.00048,.00032,-.00036));
          }else if(mode<45.5){
            // Paper stretches over twenty reeds. Use whole repeats around
            // the shade so the scan and the shadow of the seam close up.
            vec2 px=fwidth(st);
            vec2 paperUV=st*vec2(3.,1.94);
            vec4 sheet=texture(marketMaps,vec3(paperUV,3.));
            float close=1.-smoothstep(11.,37.,dist);
            float ribPos=fract(st.x*20.+.5)-.5;
            float rib=threadLine(ribPos,.064,px.x*20.);
            float reedShadow=threadLine(ribPos,.179,px.x*20.);
            float lap=threadLine(fract(st.x*4.+.5)-.5,.015,px.x*4.);
            float winding=cos(2.*PI*(st.y*23.+.035*small))*(1.-smoothstep(.006,.024,px.y));
            float edge=min(st.y,1.-st.y);
            float cuff=1.-smoothstep(.036,.194,edge);
            float rimTape=threadLine(edge-.078,.006,px.y);
            float fibre=clamp(1.+1.97*(sheet.g-.737)+.15*(small-.5)+.181*fine,.684,1.256);
            float frame=1.-.297*rib-.122*reedShadow-.129*lap-.283*rimTape;
            float paper=fibre*frame*(1.-.047*winding);
            float facing=sat(dot(nn,V));
            float centre=sin(PI*st.y);
            float hot=sq(centre)*(.39+.61*facing);
            float pool=(.513+.684*hot)*(1.-.381*cuff)*(.792+.208*facing);
            float light=mix(.764+.286*centre,pool,close);
            vec3 warm=mix(base*vec3(1.,.833,.654),vec3(1.,.738,.369),.31*hot);
            glow=mix(base,warm,close)*paper*light*(.401+1.056*late+2.524*dark);
            base*=paper*(.35-.146*dark)*(1.-.263*cuff);
            rough=clamp(.773+.44*(sheet.g-.737),.637,.882);
            nn=grains(nn,paperUV,(sheet.ba-.5)*1.36);
            relief=.00084*rib+.00034*lap+.00041*rimTape+.00012*winding+.00019*fine;
          }else if(mode<46.5||mode>61.5&&mode<63.5){
            float band=(st.y-.361)/.307+.5;
            float glaze=n(q*14.113+small*.746);
            float detail=1.-smoothstep(.019,.093,fwidth(st.x));
            float turning=cos(st.y*143.671+glaze*.733)*detail;
            if(mode>61.5){
              vec2 tile=vec2(st.x,clamp(band,.01,.99)*.25+(mode<62.5?.25:0.));
              float ink=texture(patterns,tile).a*detail*step(abs(band-.5),.5);
              vec3 cobalt=base.r>.413?vec3(.019,.072,.179):vec3(.872,.733,.396);
              base=mix(base,cobalt,ink*(.717+.273*glaze));
            }
            base*=.794+.169*glaze+.136*small+.067*fine+.018*turning;
            float foot=1.-smoothstep(.014,.143,st.y);
            base=mix(base,vec3(.18,.103,.046),foot*.544);
            rough=.176+.106*glaze+.299*foot;metal=.061;
            relief=.00023*glaze+.000047*turning;
          }else if(mode<48.5){
            float cheek=smoothstep(-.247,.883,nn.y);
            base*=.744+.351*cheek+.193*fine;
            rough=.434+.179*small;relief=.00064*grainFine;
          }else if(mode<49.5){
            vec2 d=st-.5;
            float r=length(d);
            float petal=.5+.5*cos(atan(d.y,d.x)*12.);
            mask.r=max(smoothstep(.571,.971,petal)*smoothstep(.14,.317,r),1.-smoothstep(.016,.022,abs(.351-r)));
            mask.g=(1.-mask.r)*.571*petal;
            glow=base*(.29+.414*late+1.417*dark)*(.417+.738*petal);rough=.367;metal=.437;
          }else if(mode<51.5){
            if(st.y<0.){
              base=vec3(.092,.045,.023);
            }else{
              float h=smoothstep(.173,1.739,st.y);
              float back=sat(dot(-V,normalize(look<.5?dayLight:moonDir)));
              base*=.441+.617*h+.292*small+.164*fine;
              glow=base*(.052+.079*h+.379*back*back)*(1.-.879*dark);
            }
            rough=.749;
          }else if(mode<52.5){
            float braid=.5+.5*cos(st.x*62.8319+st.y*19.461);
            base*=.726+.391*braid+.215*fine;
            relief=.00072*braid;rough=.722;
          }else if(mode<53.5){
            vec2 reed=st*vec2(38.,12.);
            float strand=sin(reed.x*PI)*cos(reed.y*PI);
            float twill=.5+.5*strand*(1.-smoothstep(.223,.883,length(fwidth(reed))));
            base*=.469+.883*twill+.19*small;rough=.649;relief=.00253*twill+.00047*fine;
          }else if(mode<54.5){
            rough=.126;metal=.214;
            glow=base*(.31-.227*dark);
          }else if(mode<55.5){
            finishLayer=STONE;
            float wash=n(uv*3.79+small*.614);
            base*=.798+.326*wash+.193*fine;
            rough=.549+.183*small;relief=.00155*wash+.0011*grainFine;
          }else if(mode<56.5){
            float pleat=.5+.5*cos(226.195*st.x);
            float aureole=1.-smoothstep(.006,.017,abs(st.y-.718-.056*cos(st.x*75.398)));
            mask.r=max(aureole,.741*step(.958,st.y));
            base*=.761+.304*pleat+.092*fine;
            glow=base*(.176+.314*late+1.823*dark)*(.711+.33*pleat);rough=.544;
          }else if(mode<57.5){
            vec2 cell=uv/vec2(1.426,3.014);
            vec2 u=abs(fract(cell)-.5);
            float window=(1.-smoothstep(.327,.399,u.x))*(1.-smoothstep(.213,.28,u.y));
            float z=n(floor(cell)+floor(P.xz*.052));
            base*=.667+.196*small-.338*window;
            glow=vec3(1.,.467,.106)*window*smoothstep(.277,.619,z)*(.088+.882*dark+.234*late);
            rough=.68;
          }else if(mode<59.5){
            float along=fract(st.x);
            if(st.y<103.5){
              vec2 end=vec2(min(along,1.-along)*1.584,fract(st.y)-.259);
              float cap=1.-smoothstep(.267,.329,length(end));
              float edge=1.-smoothstep(.017,.059,abs(length(end)-.246));
              float joint=smoothstep(.306,.386,fract(st.y))*(1.-smoothstep(.419,.476,fract(st.y)));
              base=mix(vec3(.131,.034,.019),base*.437,cap);
              base=mix(base,vec3(.337,.16,.051),max(edge*.61,joint));
              base*=st.y>101.?.19:.637+.273*small;
              metal=.318*joint;rough=.563;
            }else{
              float rim=1.-smoothstep(.039,.083,abs(st.y-104.5));
              float seam=1.-smoothstep(.011,.068,min(along,1.-along));
              base=mix(base*.719,vec3(.414,.222,.076),rim*.492);
              base*=.632+.432*small-.329*seam;rough=.441;metal=.491*rim;
              relief=.00178*small-.0036*seam;
            }
          }else if(mode<60.5){
            float oxide=smoothstep(.312,.673,.624*small+.476*n(q*1.883));
            base=mix(vec3(.176,.089,.028),base,oxide)*(.672+.398*grainFine);
            rough=.385+.297*oxide;metal=.761-.434*oxide;relief=.00147*small;
          }else if(mode<61.5){
            vec2 sprig=st*.5+vec2(step(.313,color.g)*.5,.5);
            vec4 leaf=texture(patterns,sprig);
            if(leaf.a<.283)discard;
            float dye=leaf.r*leaf.r*(.481+st.y*.719);
            base*=dye*1.279;
            glow=base*.061*(1.-.827*dark);
            rough=.836;
          }else{
            float i=mode-64.;
            vec2 origin=vec2(mod(i,8.),3.-floor(i/8.));
            vec2 cell=vec2(.125,.25);
            vec2 texel=(origin+.008+.984*st)*cell;
            vec3 sign=textureGrad(shopSigns,texel,dFdx(st)*cell,dFdy(st)*cell).rgb;
            base=sign*sign*(.823+.191*small+.108*fine);
            glow=base*(.221+.167*late+.749*dark);rough=.417;metal=.091;relief=.00092*base.r;
          }
        }else `;
  const waterSurface=`
    vec3 reflectedLight=textureLod(roomLight,reflected,1.73).rgb;
    if(night()>.5)reflectedLight=textureLod(otherLight,reflected,1.73).rgb;
    float kerb=1.-smoothstep(.116,.352,abs(abs(P.x)-${westPlan.drain}));
    vec3 waterColour=mix(vec3(.014,.057,.061),vec3(.003,.009,.018),night());
    outColor=waterColour*(.73+.21*a+.31*kerb)+sunColour()*.227*sheen;
    outColor+=4.*reflectedLight*reflectedLight*(.081+.529*fresnel)*(.459+.541*kerb);
  `;
  return {
    title:'西市',environment,environmentShader,uniforms,sky,skyline,air,shade,surfaces,focus,moonDir,
    waterDeclarations:'uniform highp samplerCube roomLight,otherLight;',
    waterSurface,waterY:0,waterFog:'172.,319.',waterShadow:'1.',horizon:'.168,.207,.241',
    declarations:ambient.shader+'uniform float reflectionLevel; uniform sampler2D shopSigns,tileMap,patterns; uniform highp sampler3D lightField; uniform highp sampler2DArray marketMaps;',
    probes:['west','westNight'],probeBlend:'night()',reach:212,
    aperture:'(focal<4.?.0075:.0025)',scatter:'local.gba*vec3(.083,.086,.092)',
    textures:[volume,signs,tileMap,ambient.field,scans,patterns],bake:ambient.bake,moon:sun(moonDir),key:sun(dayDir),addLamp
  };
}
