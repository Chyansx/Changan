/* Static lighting shared between the water plane and the built surfaces.
   RGB encodes lantern irradiance, bank shadow, and light from the runnel.
   Image v runs north, along -Z, to agree with the default texture flip. */
function quchiField(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d',{alpha:false});
  const scale=canvas.width/128;
  g.setTransform(scale,0,0,scale,64*scale,48*scale);
  g.globalCompositeOperation='lighter';
  const texture=new T.CanvasTexture(canvas);
  function pool(x,z,w,d,kind,intensity){
    g.save();g.translate(x,z);g.scale(w,d);
    const grad=g.createRadialGradient(0,0,.01,0,0,1);
    const rgb=kind==='lamp'?'255,0,0':kind==='foam'?'0,0,255':'0,255,0';
    for(const [r,a] of [[0,1],[.13,.84],[.3,.395],[.66,.092],[1,0]]){
      grad.addColorStop(r,'rgba('+rgb+','+a*intensity+')');
    }
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);
    g.restore();
  }
  function shore(points){
    g.beginPath();
    points.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));
    g.closePath();
    g.lineJoin='round';
    for(const [w,c] of [[4,'#001310'],[2.911,'#001c18'],[2.23,'#00231d'],[1.76,'#002338'],[1.24,'#00444e'],[.84,'#003550']]){
      g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
  }
  return {pool,shore,texture};
}

function quchiLighting(T){
  const field=quchiField(T),gardenMap={value:field.texture};
  const paint=quchiInk(T),pine=pineBough(T);
  const moonDir=[.366,.572,-1];
  const focus=(level,p)=>{
    if(level===0)return Math.max(9,Math.abs(p.z-quchi.gate)+1.3);
    if(level===1)return Math.hypot(p.x,p.y-2.7,p.z+1);
    if(level===2)return Math.max(5,Math.hypot(p.x+7,p.z-5,p.y-3.5)*.84);
    if(level===3)return Math.hypot(p.x,p.y-.81,p.z-quchi.cup[1]);
    return Math.hypot(p.x,p.y-4.1,p.z-quchi.stage);
  };
  const sky=`
    float twilight=0.052*exp(-abs(d.y-.09)*13.);
    float silver=exp(-r*5.38);
    vec3 sky=mix(vec3(.041,.097,.146),vec3(.007,.023,.071),smoothstep(.074,.344,h));
    sky=mix(sky,vec3(.001,.003,.017),smoothstep(.267,.87,h));
    vec2 uv=d.xz/(.244+h);
    vec2 q=uv*4.13+vec2(5.1,2.45);
    float roll=fBm(q+1.82*fBm(q*.928));
    float band=smoothstep(.475,.695,roll+.041*fBm(q*3.7));
    vec2 st=uv*485.;
    float star=step(.994,n(floor(st)))*(1.-smoothstep(.04,.387,length(fract(st)-.5)));
    sky+=star*vec3(.45,.777,1.)*(1.-band*.78)*smoothstep(.17,.48,h);
    float width=max(.00014,.71*fwidth(r));
    vec3 dark=normalize(normalize(moonDir)+vec3(-.009,.012,.0));
    float maskDistance=distance(d,dark);
    float phase=smoothstep(.046-width,.046+width,maskDistance);
    float disk=1.-smoothstep(.044-width,.044+width,r);
    vec3 col=vec3(.041,.152,.269);
    sky+=col*(silver*.437+.371*exp(-r*14.)+1.128*exp(-abs(r-.043)*97.)*smoothstep(.029,.069,maskDistance));
    sky=mix(sky,vec3(.031,.081,.143)+col*silver,band*(.29+.27*silver));
    sky+=vec3(2.23,2.92,3.31)*disk*phase*(1.-band*.237);
  `;
  // Distance-limited scattering. Only the moon-facing part of the mist
  // receives shafts. The amber pool under the arch hugs the water.
  const air=`
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    // Exact integral of a squared Lorentzian along the visible ray.
    // Even at the centre of the arch a short, near wisp cannot be missed
    // by a large step in the distant moonlight volume.
    float integral(float u){return .5*(atan(u)+u/(1.+u*u));}
    float amberMist(vec3 origin,vec3 dir,float end){
      vec3 scale=vec3(.173,.689,.281);
      vec3 along=dir*scale;
      float speed=length(along);
      along/=speed;
      vec3 a=(origin-vec3(0.,1.783,38.631))*scale;
      float start=dot(a,along);
      float stop=start+end*speed;
      vec3 point=a-start*along;
      float r2=dot(point,point);
      if(r2>53.||start>7.||stop< -7.)return 0.;
      vec3 p=point/scale;
      float t=sin(1.327*p.x+.582*p.z+sin(.636*p.x)+.821*sin(2.61*p.y));
      float h=.273*t+.133*sin(3.45*p.y+.634*p.z+.532*p.x)+.143*sin(1.751*p.x+1.193*p.z+1.76*t);
      point.y-=h;
      float r=sqrt(1.+dot(point,point));
      float mass=(integral(stop/r)-integral(start/r))/(speed*r*r*r);
      float inside=smoothstep(.06,2.97,length(a));
      return (1.-exp(-.305*mass))*(.86+.21*h)*(.524+.476*inside)*smoothstep(.0,3.,end);
    }
    vec3 airlight(vec3 eyePoint,float j){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(eyePoint);
      float end=min(length(eyePoint),95.);
      float dt=end/16.;
      vec3 p=origin+dir*dt*j;
      vec3 energy=vec3(0.);
      vec3 uv=(moonSpace*vec4(p,1.)).xyz;
      vec3 inc=(moonSpace*vec4(dir*dt,0.)).xyz;
      for(int i=0;i<16;i++){
        float layer=exp(-abs(p.y-1.62)*.27);
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.)))){
          float rad=textureLod(moonMap,uv,0.);
          energy.x+=rad*(.31+.69*layer);
        }
        vec3 s=(p-vec3(0.,5.21,-20.4))*vec3(.148,.203,.135);
        vec3 t=(p-vec3(-10.3,4.98,3.))*vec3(.17,.35,.226);
        energy.y+=.039/(1.+dot(s,s));
        energy.z+=layer/(1.+abs(p.z)*.042)+.23/(1.+dot(t,t));
        p+=dir*dt;uv+=inc;
      }
      float forward=.21+.813*pow(max(0.,dot(moonLight,dir)),6.);
      energy*=dt*vec3(.023*forward,.191,.016);
      energy.y+=amberMist(origin,dir,end);
      return clamp(energy,0.,1.);
    }
  `;
  const fieldCode=`
    uniform sampler2D gardenMap;
    vec3 lightField(vec2 point){
      return texture(gardenMap,(point*vec2(1.,-1.)+vec2(64.,80.))/128.).rgb;
    }`;
  const shade=`
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=albedo*(1.-.915*metal);
      vec3 f0=mix(vec3(.039),albedo,metal);
      vec3 R=reflect(-V,N);
      float fres=fifth(1.-sat(dot(N,V)));
      vec3 field=lightField(P.xz);
      float coast=1.-smoothstep(27.,38.,P.z);
      float moon=visibility(moonMap,moonSpace,P+N*.052,.00086);
      float key=visibility(keyMap,keySpace,P+N*.066,.00089);
      vec3 fill=normalize(keyLight-P);
      vec3 env=mix(vec3(.041,.019,.008),vec3(.076,.207,.328),smoothstep(-.39,.77,R.y));
      env+=moon*vec3(.37,.628,.776)*sq(sat(dot(R,moonLight)));
      env+=vec3(.472,.228,.068)*pow(sat(dot(R,fill)),4.);
      env=surroundings(env,R,rough,polish);
      float wide=sat(.561+.433*N.y);
      float under=mix(.544,1.,.42*moon+.58*key);
      vec3 skylight=mix(vec3(.064,.112,.204),vec3(.136,.247,.213),coast);
      vec3 c=(a*skylight*(wide+.21)+env*mix(f0,vec3(1.),fres*.86))*under;
      c+=brdf(moonLight,V,N,a,f0,rough)*vec3(.404,.817,1.29)*moon;
      c+=brdf(fill,V,N,a,f0,rough+.024)*mix(vec3(.153,.211,.371),vec3(.926,.859,.458),coast)*key;
      float height=exp(-abs(P.y-.71)*2.18);
      c*=1.-.32*field.g*height;
      c+=(a+.093*f0)*field.r*vec3(3.324,1.491,.392)*height;
      c+=(a+f0*.42)*field.b*vec3(.009,.215,.403)*height;
      vec3 court=vec3(clamp(P.x,-4.9,4.9),4.72,-19.5)-P;
      float warmth=falloff(.289*court);
      c+=brdf(normalize(court),V,N,a,f0,max(.39,rough))*vec3(1.86,.916,.214)*warmth;
      c+=(a+f0*.21)*vec3(.259,.104,.023)*warmth;
      if(P.z>24.){
        // One central lantern, two side lanterns and the row of windows.
        vec3 arch=vec3(0.,7.15,41.37)-P;
        vec3 side=vec3(sign(P.x)*4.48,7.48,41.87)-P;
        vec3 bay=vec3(sign(P.x)*9.05,3.24,clamp(P.z,45.,79.))-P;
        vec3 flare=vec3(1.,.487,.144);
        c+=brdf(normalize(arch),V,N,a,f0,max(.34,rough))*flare*4.8*falloff(.317*arch);
        c+=brdf(normalize(side),V,N,a,f0,max(.36,rough))*flare*4.15*falloff(.487*side);
        c+=brdf(normalize(bay),V,N,a,f0,max(.48,rough))*flare*.74*falloff(.87*bay);
        c+=(a+.39*f0)*flare*(.356*falloff(.256*arch)+.138*falloff(.415*bay));
      }
      return c*mix(.773,.902,coast);
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float garden=1.-smoothstep(28.,39.,P.z);
      float veil=exp(-abs(P.y-2.88)*.213);
      float density=max(0.,dist-8.)*(.00382+.00983*veil);
      density+=.0116*max(0.,dist-33.);
      vec3 air=mix(vec3(.009,.024,.072),vec3(.007,.046,.047),garden);
      air+=vec3(.051,.138,.112)*veil*garden+vec3(.021,.054,.11)*(1.-garden)*veil;
      float trans=exp(-density);
      vec3 result=c*pow(trans,1.-.27*emitter)+air*(1.-trans);
      return mix(result,horizon,smoothstep(74.,166.,dist));
    }
  `;
  const surfaces=`
    if(mode>31.5){
      if(mode<32.5||abs(mode-37.)<.5){
        float rim=abs(st.y-.48)*2.;
        float reed=pow(.5+.5*cos(50.2655*st.x),18.);
        float hot=pow(sat(dot(nn,V)),2.);
        float silk=.85+.138*grainFine+.061*cos(st.y*163.55);
        glow=vec3(2.669,1.213,.237)*(.626+.438*hot)*(1.-.381*rim)*silk;
        glow+=vec3(1.369,.937,.356)*hot*(1.-rim);
        if(mode<32.5){
          glow*=1.-.29*reed;
          glow*=1.-.61*stamp(vec2(0.,0.),st*vec2(3.,2.)).r*smoothstep(.46,.66,rim);
        }
        lit=false;
      }else if(mode<34.5){
        float w=cos(st.x*94.248+.23*sin(st.y*4.));
        float veins=pow(.5+.5*w,8.);
        base*=.55+.39*st.y+.29*veins+.19*small;
        relief=.0071*veins;rough=.357;
      }else if(mode<35.5){
        base*=.601+.375*st.y+.146*small;
        glow=base*vec3(.526,.227,.164)*(.64+.68*st.y);
        relief=.002*grainFine;rough=.443;
      }else if(mode<36.5){
        float line=abs(fract(st.x*.697+.001*grainFine)-.5);
        float grain=n(q*vec2(.57,1.034)+small*.73);
        base*=.621+.28*grain+.17*small+.096*grainFine;
        base*=1.-.44*smoothstep(.492,.498,line);
        base*=.49+.51*smoothstep(.03,.76,P.y);
        rough=.335+.114*grain;relief=.0027*small+.00071*grainFine;
      }else if(mode<39.5){
        // Mown turf and the vertical blades share their roots and lighting.
        float tufts=n(P.xz*1.54+small*2.);
        float chaff=n(P.xz*61.+small);
        base=mix(base*vec3(.52,.69,.54),base*vec3(1.02,1.18,.676),.34*tufts+.39);
        base*=.193+.256*small+.294*chaff+.536*grainFine;
        if(abs(nn.y)<.787){
          base*=.79+.483*st.y;
          nn=normalize(.31*nn+vec3(0.,1.,0.));
        }
        rough=.799;
        relief=.0029*small+.0017*grainFine+.0024*chaff;
      }else if(mode<40.5){
        // Thin blue silk-like eddies in the channel. st.x is measured in
        // metres along the curve so the whorls do not stretch on tight bends.
        vec2 u=vec2(st.x,st.y-.5);
        float bend=fBm(u*vec2(1.7,2.42));
        float a=n(u*vec2(2.17,8.186)+2.56*bend);
        float curl=fBm(u*vec2(4.17,11.3)+bend*3.+a*.533);
        float seam=pow(1.-abs(sin(15.*curl+4.9*a+3.13*bend+u.x)),3.);
        float stream=smoothstep(.468,.734,curl+.104*abs(u.y));
        float rim=smoothstep(.399,.5,abs(u.y));
        base=vec3(.003,.032,.087);
        glow=mix(vec3(.001,.019,.082),vec3(.004,.378,.702),stream);
        glow+=vec3(.062,.745,1.267)*(seam*(stream*.886+.022)+rim*.148);
        vec2 drift=P.xz-vec2(0.,14.85);
        float wake=length(drift*.98);
        glow*=smoothstep(.019,.319,wake);
        glow+=vec3(.097,.639,.83)*exp(-abs(wake-.253)*65.)*(.17+.19*a);
        glow+=vec3(.052,.158,.529)*exp(-abs(wake-.329)*76.)*a;
        rough=.193;metal=.307;
        relief=.00191*seam+.0061*bend;
      }else if(mode<41.5){
        vec2 coord=vec2(P.x+P.z*.629+.35*small,P.y);
        float groove=fBm(coord*vec2(1.369,.174));
        float rock=n(coord*vec2(8.14,.982)+small*2.);
        float wet=smoothstep(.17,.812,small+.29*groove);
        base*=.138+.829*groove+.27*rock;
        base*=vec3(.719,.931,.94);
        base+=vec3(.055,.058,.034)*sat(nn.y)*wet;
        relief=.086*groove+.014*small+.016*rock;rough=.827-.33*wet;
      }else if(mode<43.5){
        vec3 image=texture(paint,st).rgb;
        float weave=.93+.097*grainFine;
        base=image*image*weave;
        if(mode<42.5){
          float brightness=.663+.549*(1.-st.y);
          glow=base*vec3(1.318,.861,.256)*brightness;
          base*=.27;
          float ray=atan(st.x-.5,st.y+.021);
          float seam=pow(sat(.5+.5*cos(46.*ray)),27.);
          glow*=.862+.075*cos(23.*ray)-.21*seam;
          relief=.0021*grainFine+.016*seam;
        }else{
          base*=vec3(.688,.88,.827);
          glow=base*.095;
          relief=.001*grainFine;
        }
        rough=.57;
      }else if(mode<44.5){
        float core=1.-smoothstep(.0,.37,st.x);
        vec3 rose=mix(base,vec3(.98,.635,.521),.46*st.x);
        base=mix(rose,vec3(.57,.111,.064),core)*(.63+.57*st.y);
        glow=rose*vec3(.586,.268,.28)*(.341+.364*st.y+.149*small);
        nn=normalize(nn+vec3(.0,.44,.0));rough=.681;
      }else if(mode<45.5){
        vec4 greenery=texture(bough,st);
        if(greenery.a<.34)discard;
        base=mix(base*.224,greenery.rgb*greenery.rgb,.724)*(.58+.57*st.y);
        glow=base*vec3(.236,.223,.114)*st.y;
        nn=normalize(.316*nn+vec3(.0,.86,.0));rough=.719;
      }else if(mode<46.5){
        finishLayer=PLASTER;
        vec2 u=vec2(P.x+P.z*.83,P.y)*vec2(.641,1.625);
        u.x+=.5*mod(floor(u.y),2.);
        vec2 e=abs(fract(u)-.5);
        float edge=max(e.x,e.y);
        float mortar=smoothstep(.483,.499,edge);
        float block=n(floor(u)*2.);
        base*=.62+.311*block+.134*small+.103*grainFine;
        base*=1.-.369*mortar;
        relief=.0046*small+.0026*grainFine-.014*mortar;
        rough=.546+.076*block;
      }else if(mode<47.5){
        float edge=1.-sat(dot(V,nn));
        float rays=.5+.5*cos(75.398*st.x+sin(6.*st.y));
        float rib=cos(62.832*st.x);
        float through=smoothstep(.141,.889,st.y);
        base*=.152+.096*rays+.156*small+.217*through;
        glow=base*vec3(.24,.371,.377)*(.36+.57*st.y)+vec3(.096,.216,.193)*sq(edge);
        glow+=vec3(.032,.104,.099)*(.75+.25*rib)*through;
        base*=.81+.19*rib;
        rough=.159;metal=.127;
        relief=.00061*rays;
      }else if(mode<48.5){
        vec3 fabric=stamp(vec2(1.,2.),st*vec2(12.,2.));
        mask.r=fabric.r*1.14;
        base*=.83+.324*grainFine;
        glow=base*.22;rough=.62;
      }else if(mode<49.5){
        float band=sin(st.y*14.+2.7*fBm(st*vec2(42.,5.)));
        float mist=(1.-st.y)*(.66+.34*small);
        glow=mix(vec3(.001,.008,.014),vec3(.033,.158,.124),mist);
        glow+=vec3(.004,.017,.014)*(.69+.45*band)*mist;
        lit=false;
      }else if(mode<50.5){
        float occlusion=smoothstep(.151,.85,st.y);
        float vein=pow(.5+.5*cos(st.x*37.699),3.);
        base*=vec3(.46,.69,.626)*(.24+.76*occlusion)*(.732+.264*vein);
        glow=base*.142;
        metal=.18;rough=.218;
        relief=.00043*vein;
      }else if(mode<51.5){
        float line=smoothstep(.2,.76,st.y);
        vec3 veil=texture(paint,st).rgb;
        base=veil*veil*.363;
        glow=veil*vec3(.831,.463,.186)*(.681+.27*line+.091*grainFine);
        rough=.563;
      }else{
        base=vec3(.012,.052,.158);
        glow=vec3(.001,.207,.307)*(.78+.23*small);
        rough=.073;metal=.49;
      }
    }else `;
  const waterSurface=`
    vec3 drift=lightField(P.xz);
    float garden=1.-smoothstep(27.,40.,P.z);
    float floorLight=n(P.xz*.43+k*.23);
    vec3 jade=vec3(.003,.118,.097)*(.673+.51*floorLight+.236*b);
    float sun=pow(1.-abs(sin(8.*k+6.*floorLight+.72*P.x+2.7*b)),5.);
    jade+=vec3(.007,.049,.041)*sun*(1.-fresnel);
    outColor=mix(outColor,outColor*.71+jade*(1.-fresnel*.773),garden);
    outColor*=1.-.68*drift.g;
    outColor+=vec3(.007,.216,.269)*drift.b;
    float foam=max(0.,drift.b-1.41*drift.g);
    float poolRing=.5+.5*sin(sqrt(foam)*49.+4.19*k+1.63*a);
    outColor+=vec3(.312,.581,.529)*foam*(.367+.71*pow(poolRing,4.)+.68*a);
    outColor+=vec3(.396,.19,.034)*drift.r;
    float back=length((P.xz-vec2(.0,38.2))*vec2(.182,.157));
    outColor+=vec3(.421,.179,.024)*exp(-back*1.36)*(.84+a);
  `;
  return {
    probes:['quchi'],
    title:'曲池坊',sky,shade,air,surfaces,focus,moonDir,field,reach:110,aperture:'(focal<3.5?.021:.0046)',
    waterY:0,lampZ:17,waterFog:'61.,143.',horizon:'.031,.071,.124',
    waterShadow:'smoothstep(.44,2.4,abs(abs(P.x)-7.9))',
    scatter:'local.g*vec3(.017,.04,.084)+local.b*vec3(.478,.185,.035)+local.a*vec3(.009,.067,.055)',
    declarations:fieldCode+'uniform sampler2D paint,bough; uniform float reflectionLevel;',
    uniforms:{paint:{value:paint},bough:{value:pine},gardenMap,reflectionLevel:{value:0}},
    waterDeclarations:fieldCode,waterUniforms:{gardenMap},waterSurface,textures:[paint,pine,field.texture],
    moon:[new T.OrthographicCamera(-52,52,43,-43,1,210),[moonDir[0]*89,6+moonDir[1]*89,18+moonDir[2]*89],[0,6,18],2048],
    key:[new T.OrthographicCamera(-54,54,54,-54,1,224),[-39,71,56],[0,4,15],1536]
  };
}
