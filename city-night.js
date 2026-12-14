// A single set of shadow maps, local lantern volume and film buffers follows
// the visitor. Switching districts releases it before building the next one.
// Existing city materials are display-referred: decode just before the same
// exposure and contact shading used in the close views.
function cityNightLens(T,skin,noise,panes){
  let active=null;
  const strength={value:0};
  const air=`
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    vec3 airlight(vec3 p,float jitter){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(p);
      float L=min(182.,length(p));
      float forward=pow(max(0.,dot(dir,moonLight)),3.);
      float dt=L/8.;
      vec3 q=origin+dir*(jitter*dt);
      float energy=0.;
      for(int i=0;i<8;i++){
        vec3 uv=(moonSpace*vec4(q,1.)).xyz;
        float visible=1.;
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.))))
          visible=textureLod(moonMap,uv,0.);
        energy+=visible*(.28+.72*exp2(-max(0.,q.y)*.068));
        q+=dir*dt;
      }
      return vec3(min(1.,energy*dt*.011),min(1.,L*.004),forward*min(1.,L*.019));
    }`;
  function lightField(roots,bounds){
    const min=bounds.min.clone().addScalar(-23);
    min.y=-2;
    const span=bounds.getSize(new T.Vector3()).addScalar(46);
    span.y=108;
    const step=1.22,dim=span.divideScalar(step).ceil();
    const {volume,addLamp}=lanternVolume(T,dim.toArray(),step,min.toArray());
    span.multiplyScalar(step);
    // Read the real lamp positions, including lamps oriented along bridges.
    for(const group of roots)for(const mesh of group.children){
      const kind=mesh.geometry.attributes.kind.array;
      const m=mesh.instanceMatrix.array,col=mesh.instanceColor.array;
      for(let i=0;i<kind.length;i++){
        if(!(kind[i]===4||kind[i]===5||kind[i]===1&&mesh.name!=='box')||
          col[3*i+2]>col[3*i])continue;
        const j=16*i;
        const width=Math.hypot(m[j],m[j+1],m[j+2]);
        if(width<.19)continue;
        addLamp(m[j+12],m[j+13],m[j+14],Math.min(1.62,.449+width*.784));
      }
    }
    return {volume,min,span};
  }
  function commission(zone,entries){
    const roots=new Set([zone.base]);
    for(const key of zone.tiles.values())roots.add(entries.get(key).group);
    const {volume,min,span}=lightField(roots,zone.bounds);
    const center=zone.bounds.getCenter(new T.Vector3());
    const width=Math.max(82,Math.max(span.x,span.z)*.58);
    const source=(vec,size,spread)=>{
      const w=width*spread;
      const pos=center.clone().add(new T.Vector3(...vec).normalize().multiplyScalar(223));
      return [new T.OrthographicCamera(-w,w,w,-w,1,456),pos.toArray(),center.toArray(),size];
    };
    const optics=createDetailOptics(T,{
      moon:source([-.44,.81,.31],2048,1.12),
      key:source([.46,.29,-.71],1280,1.15),
      air,shadowRoots:roots,fixedMirror:true,reach:191,
      scatter:'vec3(.018,.031,.059)*local.g+vec3(.034,.044,.079)*local.b+vec3(.014,.026,.055)*local.a',
      aperture:'(focal>27.?.00182:.0038)',
      focus:(level,p)=>Math.max(5.2,Math.min(133,Math.max(p.y*.71,Math.hypot(p.x-center.x,p.z-center.z)*.54))),
      developUniforms:'uniform float districtBlend;',
      decode:'c=max(c,vec3(0.));c*=c*.49;',
      compose:`
        // The distant wards are seen through a thicker layer of air.
        float veilDistance=smoothstep(113.,417.,depth)*(1.-smoothstep(690.,1070.,depth));
        c=mix(c,vec3(.256,.297,.434),veilDistance*.477);
        c=mix(texture2D(plate,uv0).rgb,c,districtBlend);`,
      display:{districtBlend:strength}
    });
    const tiles=westPantiles(T),sky=buildingReflection(T,'westNight');
    const ornament=cityInlays(T);
    const calligraphy=architecturalPlaque(T,['虞衡司','郢酒坊','猜酒大會']);
    const uniforms={...skin.uniforms,...optics.lighting,panes:{value:panes},
      rimLight:{value:new T.Vector3(.46,.29,-.71).normalize()},
      roomLight:{value:sky},tileMap:{value:tiles},ornament:{value:ornament},
      calligraphy:{value:calligraphy},
      districtBlend:strength,field:{value:volume},minPoint:{value:min},span:{value:span}};
    const surface=cityNightMaterial(T,uniforms,noise);
    const originals=new Map();
    const glow=createGlowMaterial(T,.101);
    for(const root of roots)for(const mesh of root.children){
      if(mesh.name==='broadleaf'||mesh.name==='willow'||mesh.name==='shingle')continue;
      originals.set(mesh,mesh.material);
      mesh.material=mesh.name==='glow'?glow:surface;
    }
    return {
      zone,optics,
      dispose(){
        for(const [mesh,mat] of originals)mesh.material=mat;
        for(const resource of [optics,surface,glow,tiles,sky,ornament,calligraphy,volume])resource.dispose();
      }
    };
  }
  function blend(distance){
    strength.value=1-T.MathUtils.smoothstep(distance,78,109);
  }
  function select(zone,entries,distance){
    if(active?.zone!==zone){
      active?.dispose();
      active=zone?commission(zone,entries):null;
    }
    if(zone)blend(distance);
    else strength.value=0;
  }
  return {
    select,strength,
    follow(p){
      if(active)blend(active.zone.bounds.distanceToPoint(p));
    },
    begin(renderer,scene,camera,moving,level,mirror,sample){
      const w=active?736:384;
      if(mirror.width!==w)mirror.setSize(w,w*9/16);
      return active?.optics.begin(renderer,scene,camera,moving,level,mirror,sample);
    },
    finish(renderer,sample){return active?.optics.finish(renderer,sample)},
    dispose(){select(null)}
  };
}

function cityNightMaterial(T,uniforms,noise){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms,
    vertexShader:`
      attribute float kind;
      varying vec3 P,n,paint;
      varying vec2 st;
      flat varying vec3 size;
      flat varying float mode,seed;
      void main(){
        vec4 point=instanceMatrix*vec4(position,1.);
        mat3 b=mat3(instanceMatrix);
        vec3 lengths=vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]));
        n=normalize(b*(normal/max(lengths,vec3(.000001))));
        P=point.xyz;paint=instanceColor;size=sqrt(lengths);mode=kind;st=uv;
        seed=fract(dot(instanceMatrix[3].xyz,vec3(.1681,.368,.3816)));
        if(mode==2.)st.x*=clamp(floor(.5+max(size.x,size.z)/max(2.73,1.769*size.y)),1.,8.);
        if(mode==3.)st*=floor(max(size.x,size.z)*vec2(1.978,.912)+.5);
        gl_Position=projectionMatrix*viewMatrix*point;
      }`,
    fragmentShader:noise+finishShader+reflectedFinish()+`
      uniform sampler2D panes,tileMap,ornament,calligraphy;
      uniform highp sampler3D field;
      uniform vec3 minPoint,span,moonLight,rimLight;
      uniform mat4 moonSpace,keySpace;
      uniform highp sampler2DShadow moonMap,keyMap;
      uniform float districtBlend;
      varying vec3 P,n,paint;
      varying vec2 st;
      flat varying vec3 size;
      flat varying float mode,seed;
      float sat(float v){return clamp(v,0.,1.);}
      float sq(float v){return v*v;}
      float fifth(float v){return sq(sq(v))*v;}
      ${buildingBRDF}
      float cover(highp sampler2DShadow tex,mat4 lightSpace,vec3 point,float r){
        vec3 t=(lightSpace*vec4(point,1.)).xyz;
        if(any(lessThan(t,vec3(0.)))||any(greaterThan(t,vec3(1.))))return 1.;
        t.z-=.000118;
        float v=textureLod(tex,t,0.);
        if(cameraPosition.y<0.)return v;
        v+=textureLod(tex,t+vec3(.52,-.31,0.)*r,0.);
        v+=textureLod(tex,t+vec3(-.62,-.47,0.)*r,0.);
        v+=textureLod(tex,t+vec3(.22,.7,0.)*r,0.);
        return v*.25;
      }
      vec3 relief(vec3 N,vec2 t,vec2 slope){
        vec3 x=dFdx(P),y=dFdy(P);
        vec2 du=dFdx(t),dv=dFdy(t);
        float orientation=sign(du.x*dv.y-du.y*dv.x);
        vec3 u=x*dv.y-y*du.y,v=y*du.x-x*dv.x;
        u*=inversesqrt(max(dot(u,u),1.e-18));
        v*=inversesqrt(max(dot(v,v),1.e-18));
        return normalize(N+orientation*(u*slope.x+v*slope.y));
      }
      vec3 radiance(vec3 base,vec3 N,vec3 V,float rough,float metal,float dist){
        vec3 k=base*(1.-metal*.886),f0=mix(vec3(.039),base,metal);
        vec3 b=P+normalize(n)*sign(dot(n,V))*.073;
        float moon=cover(moonMap,moonSpace,b,.00082);
        float rim=cover(keyMap,keySpace,b,.00121);
        float open=.34+.49*moon+.17*rim;
        float rise=smoothstep(-.7,.94,N.y);
        vec3 env=mix(vec3(.085,.048,.041),vec3(.168,.243,.382),rise);
        vec3 c=k*env*open;
        // Cool light returned by the open water reaches sheltered verticals.
        c+=k*vec3(.061,.092,.149)*(1.-abs(N.y))*(1.-.68*moon);
        vec3 R=reflect(-V,N);
        vec3 reflected=mix(vec3(.184,.098,.046),vec3(.256,.421,.632),smoothstep(-.41,.7,R.y));
        float clarity=1.-smoothstep(.231,.764,rough);
        vec3 room=surroundings(reflected,R,rough,.68*clarity*(1.-smoothstep(44.,121.,dist)));
        vec3 F=mix(f0,vec3(1.),fifth(1.-sat(dot(V,N)))*(.084+clarity*.73));
        c+=F*room*(.2+.8*clarity)*(.41+.59*open);
        c+=brdf(moonLight,V,N,k,f0,rough)*vec3(.516,.711,.965)*moon;
        c+=brdf(rimLight,V,N,k,f0,max(.29,rough))*vec3(.787,.413,.197)*rim;
        vec3 coord=(P-minPoint)/span;
        vec4 power=texture(field,coord);
        if(power.a>.001&&all(greaterThan(coord,vec3(0.)))&&all(lessThan(coord,vec3(1.)))){
          vec3 local=2.*power.rgb-vec3(power.a);
          vec3 L=local*inversesqrt(max(.00001,dot(local,local)));
          c+=(brdf(L,V,N,k,f0,max(.287,rough))+.109*k)*vec3(1.,.383,.104)*power.a*6.18;
        }
        return c;
      }
      void main(){
        float dist=length(cameraPosition-P);
        vec3 V=normalize(cameraPosition-P);
        vec3 N=normalize(n);
        if(dot(N,V)<0.)N=-N;
        vec3 albedo=paint*paint;
        float rough=.585,metal=0.;
        vec2 extent=vec2(max(size.x,size.z),size.y);
        float scale=1.-smoothstep(61.,150.,dist);
        vec2 q=P.xz+P.y*vec2(.729,.386);
        float grainFine=noise(q*28.);
        float aged=clouds(q*.532);
        vec3 emission=vec3(0.);
        if(mode<.5){
          if(mode<0.){
            float layer=-1.-mode;
            metal=layer==BRASS?.843:0.;
            rough=layer==BRASS?.347:layer==WOOD?.487:.716;
            if(scale>0.)surfaceFinish(P,n,extent,layer,scale,N,albedo,rough);
            if(layer==BRASS){
              float oxide=smoothstep(.603,.834,aged+.17*grainFine);
              albedo=mix(albedo,vec3(.038,.114,.128),.506*oxide);
              rough+=.11*oxide;
              metal-=.21*oxide;
            }
            if(layer==WOOD&&size.y>1.1)albedo*=1.-.34*(1.-abs(N.y))*smoothstep(.68,.98,st.y);
          }
          albedo*=.716+.344*aged+.183*grainFine;
        }else if(mode==1.){
          emission=albedo*(paint.b>paint.r?1.125:1.694);
          albedo*=.31;
        }else if(mode==2.){
          vec3 s=texture2D(panes,st).rgb;
          float warmth=paint.r>paint.b?1.:0.;
          emission=mix(vec3(.266,.694,.883),vec3(1.,.51,.17),warmth);
          float lintel=1.-smoothstep(.67,1.,st.y)*.412;
          emission*=s*s*mix(.269,.73,warmth)*(.36+1.09*seed)*lintel;
          albedo=vec3(.112,.053,.037)*s;
          rough=.42;
        }else if(mode==3.||mode==18.){
          vec2 co=st*.125;
          vec4 tile=texture(tileMap,co);
          float stain=noise(q*vec2(.482,.189));
          float rain=smoothstep(.19,.75,aged+.162*grainFine);
          albedo*=(.204+1.813*tile.r*tile.r)*(.782+.372*stain+.216*grainFine);
          rough=clamp(tile.g+.164*stain-.159*rain,.283,.861);
          N=relief(N,co,(tile.ba-.502)*1.631);
          metal=.04;
        }else if(mode<5.5){
          float rim=smoothstep(.36,.498,abs(st.y-.5));
          float seam=pow(.5+.5*cos(st.x*50.2655),7.);
          float rib=pow(.5+.5*cos(st.y*100.531),6.);
          float front=sat(dot(N,V));
          emission=albedo*(.57+1.82*front*front)*(1.-.414*rim-.21*seam-.134*rib)*(.872+.237*grainFine);
          emission+=vec3(.69,.328,.093)*pow(front,5.)*(1.-rim);
          vec3 motif=texture(ornament,(vec2(1.,1.)+clamp(st,.005,.995))/3.).rgb;
          emission*=.82+.26*st.y-.532*motif.b;
          emission*=1.-.193*smoothstep(.279,.497,abs(st.y-.5));
          albedo*=.32;
        }else if(mode<14.5){
          ${cityEnamels}
        }else if(mode==15.){
          float speck=noise(q*71.);
          albedo*=.683+.498*aged+.213*speck;
          rough=.185+.151*aged;
          N=normalize(N+.018*(grainFine-.5));
        }else if(mode==16.){
          vec2 grid=P.xz*vec2(.608,.952);
          grid.x+=.5*mod(floor(grid.y),2.);
          vec2 s=fract(grid)-.5;
          vec2 edge=(.5-abs(s))*vec2(1.644,1.05);
          float w=min(.21,.483*fwidth(grid.y));
          vec2 cut=1.-smoothstep(vec2(.002-w),vec2(.024+w),edge);
          float split=max(cut.x,cut.y);
          float wear=noise(q*.473);
          float damp=smoothstep(.348,.618,clouds(q*.244)+grainFine*.077);
          albedo*=.576+.31*hash(floor(grid))+.31*grainFine+.267*wear;
          albedo*=mix(vec3(1.),vec3(.653,.681,.749),damp);
          albedo*=1.-split*.713;
          N.xz+=sign(s)*cut*.263;
          rough=.652-.179*wear+.231*split-.298*damp;
          surfaceFinish(P,n,extent,STONE,scale,N,albedo,rough);
        }else if(mode==17.){
          // Carved limestone panel. Mask is relief, with no metallic fill.
          vec2 uv=(vec2(0.,2.)+.008+.984*st)/3.;
          vec3 marks=texture(ornament,uv).rgb;
          float carve=dot(marks,vec3(.812,-.279,-.742));
          vec2 k=vec2(.00093,0.);
          vec2 slope=vec2(texture(ornament,uv+k).r-texture(ornament,uv-k).r,
                          texture(ornament,uv+k.yx).r-texture(ornament,uv-k.yx).r);
          N=relief(N,st,-.46*slope);
          rough=.72;
          surfaceFinish(P,n,extent,STONE,scale,N,albedo,rough);
          albedo*=max(.104,.67+.38*aged+.53*carve-.31*length(slope));
        }else if(mode>=19.&&mode<=21.){
          vec3 letters=texture(calligraphy,vec2(st.x,(st.y+21.-mode)/3.)).rgb;
          float gold=smoothstep(.28,.71,letters.r);
          albedo=letters*letters;
          rough=.589-.241*gold;
          metal=.859*gold;
          emission=vec3(.329,.153,.039)*gold;
        }else if(mode==22.){
          // Pale fired porcelain diffuses light through the rim of a petal.
          float f=pow(1.-sat(dot(N,V)),2.);
          albedo*=.66+.547*aged;
          rough=.287;
          emission=paint*vec3(.077,.167,.211)*(.23+.858*st.y+.541*f);
        }else if(mode==23.){
          // Deep glass, with an irregular translucent core under the glaze.
          float edge=pow(1.-sat(dot(N,V)),2.);
          float scaleCloud=clouds(q*4.8);
          albedo*=.312+.68*scaleCloud;
          rough=.191;
          metal=.164;
          emission=albedo*(.579+.871*scaleCloud+edge*.378);
        }
        vec3 c=radiance(albedo,N,V,clamp(rough,.159,.962),metal,dist)+emission;
        float depth=max(0.,dist-12.);
        float bank=(1.-smoothstep(8.,48.,P.y))*.00081;
        float haze=1.-exp(-depth*(.00093+bank));
        c=mix(c,vec3(.059,.082,.153),haze);
        vec3 approx=paint*(.682+.309*dot(N,moonLight));
        if(mode==1.||mode==2.||mode==4.||mode==5.)approx=paint;
        gl_FragColor=vec4(mix(approx,sqrt(max(vec3(0.),c)/.49),districtBlend),1.);
      }`
  });
}
