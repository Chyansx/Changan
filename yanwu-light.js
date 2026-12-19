// A single afternoon sun, with three fixed shadow scales. The fine maps
// are anchored to the lodge and the square and never move with the eye.
function yanwuLight(T){
  const sun=[1,.923,-.814];
  const beam=(span,size,aim,distance)=>{
    const source=aim.map((x,i)=>x+distance*sun[i]);
    return [new T.OrthographicCamera(-span,span,span,-span,.5,2.732*distance),source,aim,size];
  };
  const environment={};
  const sky=`
    float t=smoothstep(-.05,.132,d.y);
    vec3 clear=mix(vec3(1.64,1.851,1.726),vec3(.224,.518,.898),t);
    clear=mix(clear,vec3(.046,.154,.339),smoothstep(.109,.85,d.y));
    // Sample a shallow dome rather than an infinite flat ceiling. The
    // cloud banks keep their volume all the way down to the tiled roofs.
    vec2 uv=d.xz/(.304+max(-.111,d.y));
    vec2 drift=vec2(uv.x*2.764-uv.y*.394,uv.y*2.228);
    float base=fBm(drift+vec2(2.17,6.573)+.319*fBm(drift*2.74));
    float edge=fBm(drift*3.788+base*2.741);
    float cloud=smoothstep(.512,.718,base+.189*edge);
    float rim=smoothstep(.521,.722,.748*base+.433*edge);
    vec3 smoke=mix(vec3(.517,.664,.771),vec3(1.974,2.073,1.954),rim);
    vec3 sky=mix(clear,smoke,cloud*.951*smoothstep(-.035,.037,d.y));
    float beam=exp(-r*3.956);
    sky+=vec3(1.941,1.327,.786)*(beam+5.41*exp(-r*29.31));
    sky+=vec3(.071,.061,.041)*smoothstep(-.262,.655,d.x);
    sky=mix(horizon,sky,smoothstep(-.092,.014,d.y));
  `;
  // Long bands of illuminated dust follow the real shadows of the slats.
  // Limit the integration to the arena so the empty sky stays clean.
  const air=`
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz,dir=mat3(observer)*normalize(p);
      float farT=min(89.,length(p)),dt=farT/19.;
      vec3 ray=dir*dt,q=eye+ray*jitter;
      vec3 uv=(moonSpace*vec4(q,1.)).xyz,stepUV=(moonSpace*vec4(ray,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<19;j++){
        float wall=1.-smoothstep(15.,22.5,abs(q.x));
        float low=1.-smoothstep(1.7,16.9,q.y);
        float mask=wall*(1.-smoothstep(27.,41.,abs(q.z)));
        float sun=textureLod(moonMap,uv,0.);
        float dust=mask*low;
        energy.x+=sun*dust*(.576+.424*smoothstep(-14.,13.,q.x));
        energy.y+=dust*(.207+.214*sun);
        energy.z+=mask*sun*smoothstep(7.,19.,q.y)*(1.-smoothstep(17.,29.,q.y));
        q+=ray;uv+=stepUV;
      }
      float flare=.657+1.407*pow(max(0.,dot(dir,moonLight)),3.);
      return clamp(energy*dt*vec3(.0192*flare,.012,.0079),0.,1.);
    }
  `;
  const shade=`
    uniform mat4 courtSpace;
    uniform highp sampler2DShadow courtShadow;
    float sunLight(vec3 N,float nl,float inside){
      if(nl<=0.)return 0.;
      float skirt=1.-nl;
      vec3 n=normalize(N);
      if(inside>.998){
        return visibility(keyMap,keySpace,P+n*(.0047+.0078*skirt),.00092);
      }
      float pad=max(abs(P.x)*.986,abs(P.z)*.973);
      float cut=smoothstep(13.71,17.74,pad);
      float sharp=0.,wide=0.;
      if(cut<1.)sharp=visibility(courtShadow,courtSpace,P+n*(.011+.014*skirt),.00121);
      if(cut>0.)wide=visibility(moonMap,moonSpace,P+n*(.022+.027*skirt),.00134);
      float light=mix(sharp,wide,cut);
      if(inside>0.)light=mix(light,visibility(keyMap,keySpace,P+n*(.0047+.0078*skirt),.00092),inside);
      return light;
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 a=base*(1.-.94*metal),f0=mix(vec3(.032),base,metal);
      vec3 L=moonLight,R=reflect(-V,N);
      float nl=sat(dot(N,L)),up=smoothstep(-.93,.904,N.y);
      float height=smoothstep(.52,15.2,P.y);
      float gap=length((P.xz-vec2(3.215,48.69))*vec2(.884,1.));
      float upper=smoothstep(13.67,16.03,P.y)*(1.-smoothstep(20.847,22.72,P.y));
      float room=upper*(1.-smoothstep(5.35,7.36,gap));
      float sunlight=sunLight(N,nl,room);
      float open=dot(vec2(.394,-.919),P.xz-vec2(5.67,46.085));
      float recess=smoothstep(.127,4.942,-open);
      float hood=room*(.653+.347*recess);
      float exposed=smoothstep(.074,.801,skyAccess);
      float ao=.287+.713*exposed;
      float dust=smoothstep(-.5,2.674,P.y);
      float north=smoothstep(18.,34.,-P.z);
      float foot=1.-smoothstep(-1.12,-.521,P.y);
      float sky=.332+.668*up;
      float arcade=smoothstep(18.9,22.113,-P.x)*(1.-smoothstep(12.135,16.864,P.y));
      float shadows=(1.-.438*arcade)*(1.-.747*hood);
      vec3 dome=mix(vec3(.323,.396,.497),vec3(.454,.551,.706),height);
      vec3 bounce=vec3(.232,.142,.094)*(1.-.694*up)*(.701+.299*dust);
      vec3 ground=vec3(.173,.113,.082)*(.319+.681*sunlight);
      vec3 refl=mix(ground,dome,smoothstep(-.117,.81,R.y))*shadows;
      refl+=vec3(.219,.176,.124)*smoothstep(.552,.956,dot(R,L))*(1.-hood);
      refl=surroundings(refl,R,rough,polish*.893);
      float glint=fifth(1.-sat(dot(N,V)));
      vec3 fresnel=mix(f0,vec3(1.),glint*(.842-.577*rough));
      vec3 colour=(a*(dome*sky*.747+bounce)*shadows+refl*fresnel*.81)*ao;
      // The ochre stone walk reflects daylight into the lower gallery
      // and the vertical faces of the lifts. Fade it above the galleries.
      float court=(1.-smoothstep(10.,17.,P.y))*(1.-smoothstep(17.,31.,abs(P.x)))
        *(1.-smoothstep(19.,33.,abs(P.z)));
      float gallery=arcade*smoothstep(3.,7.,P.y)*(1.-smoothstep(15.,18.,P.y));
      colour+=ao*(a+.18*f0)*vec3(.264,.164,.099)
        *(.77*court*(1.-.691*up)+gallery*(.413+.399*N.x)*(1.-.56*north));
      // The inclined opening and the pale window on the side of the
      // musicians' box give a soft return underneath the rolled blinds.
      if(room>0.){
        float portal=sat(.49+dot(N,vec3(.316,.132,-.703)));
        float west=sat(.41-.53*N.x-.232*N.z);
        vec3 warm=vec3(.196,.109,.063)*(1.-.652*recess);
        vec3 cool=vec3(.056,.076,.083)*west;
        colour+=room*ao*(a+.427*f0)*(cool*(1.-.71*recess)+warm*portal);
        float beam=smoothstep(19.63,20.24,P.y);
        colour*=1.-.297*room*beam;
      }
      vec3 sun=vec3(3.28,2.847,2.146);
      vec3 direct=brdf(L,V,N,a,f0,max(.219,rough));
      colour+=direct*sun*sunlight*(.684+.316*ao)*(1.-.298*room);
      if(mode==39.||mode==40.){
        float warm=.232+.558*sat(N.x*.34+N.y*.76+.33*N.z+.341);
        colour+=f0*vec3(.224,.152,.093)*ao*warm*(.551+.449*exposed)*(1.-.216*room);
      }
      if(mode==41.||mode==55.)colour+=base*ao*vec3(.043,.09,.087);
      if(mode==49.){
        float cover=max(abs(P.x)-11.16,abs(P.z)-14.7);
        float side=abs(P.x)+abs(P.z)-17.861;
        float seat=smoothstep(.091,.809,max(cover,.7071*side));
        colour*=.57+.43*seat;
      }
      float wall=max(abs(P.x)-12.,abs(P.z-1.6)-24.);
      colour*=1.-.169*foot*smoothstep(.5,3.,wall);
      return colour*(1.-.115*north);
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float top=smoothstep(6.6,29.,P.y);
      float court=1.-smoothstep(27.,58.,max(abs(P.x),abs(P.z)));
      float east=smoothstep(4.,24.,P.x);
      float far=smoothstep(71.,145.,dist);
      float warm=smoothstep(-.11,.833,normalize(P-cameraPosition).x);
      vec3 dusty=mix(vec3(.157,.118,.089),vec3(.246,.211,.186),east);
      vec3 air=mix(dusty,vec3(.351,.537,.678),top*(1.-court*.521));
      float density=.00374+.00074*east+.00128*top-.00118*far;
      float fog=max(0.,dist-8.)*density;
      fog*=.411+.589*smoothstep(8.,45.,dist);
      vec3 col=mix(air,c,exp(-fog*(1.-.419*emitter)));
      float veil=smoothstep(134.,219.,dist)*(1.-.548*emitter);
      vec3 sky=mix(vec3(.41,.583,.709),horizon,.32*warm+.33*far);
      // Fade the last courses of the outer streets into the sky before
      // a high, oblique view can expose the edge of the ground plane.
      vec3 distant=mix(col,sky,veil*.81);
      return mix(distant,horizon,smoothstep(149.,192.,dist));
    }
  `;
  function focus(i,p){
    if(i===0)return 21.32;
    if(i===1)return 10.1;
    if(i===2)return Math.max(2.564,Math.hypot(p.x-yanwuPlan.disk[0],p.z-yanwuPlan.disk[1]));
    if(i===3)return 4.12;
    if(i===4)return Math.hypot(p.x,p.y-5.51,p.z);
    if(i===5)return 3.018;
    return i===6?8.07:14.81;
  }
  return {
    title:'演武场',moonDir:sun,moon:beam(57.7,2560,[0,8.7,7.4],63),
    key:beam(8.261,1536,[3.215,18.216,48.69],16),
    court:beam(26.63,1792,[0,5.62,0],39),
    environment,sky,skyline:'',horizon:'1.189,1.446,1.556',
    uniforms:{reflectionLevel:{value:-5}},declarations:'uniform float reflectionLevel;',
    shade,air,customSurface:yanwuSurfaces(),waterY:-5,waterShadow:'1.',reach:296,
    contactAtlas:true,probes:['yanwu','yanwuLodge'],
    probeBlend:'smoothstep(36.827,45.181,P.z)*smoothstep(10.474,15.621,P.y)',
    focus,aperture:'(focal<4.?.00283:.00187)',
    scatter:'local.g*vec3(.094,.079,.062)+local.b*vec3(.046,.036,.03)+local.a*vec3(.032,.039,.056)',
    compose:'c=clamp(mix(vec3(luminance(c)),c,.921)*vec3(1.002,.993,.974)-vec3(.009,.014,.015),0.,1.);'
  };
}
