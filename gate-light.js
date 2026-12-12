/* The gate is seen against the last light above the northern hills. Its
   shadow volumes cover the bridge and the open doors, in local metres. */
function gateLight(T){
  const hide=gateDrumSkin(T);
  const moonDir=[.457,.501,-.935];
  const focus=(level,p)=>{
    if(level===1)return Math.hypot(p.x-15,p.y,p.z-55)*.89;
    if(level===2)return Math.max(8,Math.hypot(p.x-11,p.y-12,p.z-25));
    if(level===4)return Math.hypot(p.x,p.y-13,p.z);
    return p.z<10?18+Math.max(0,-p.z)*1.67:Math.max(14,p.z*.73);
  };
  const sky=`
    // Two layers of rolled cloud. The lower layer catches the sunset and
    // breaks up the moon scattering at the edges of the higher, colder bank.
    float twilight=exp(-abs(d.y-.095)*12.);
    float silver=exp(-r*5.4);
    vec3 dusk=normalize(vec3(-.55,.104,-1.));
    float west=exp(-distance(d,dusk)*4.61);
    vec3 sky=mix(vec3(.638,.182,.108),vec3(.019,.055,.155),smoothstep(.029,.265,h));
    sky=mix(sky,vec3(.003,.007,.03),smoothstep(.19,.67,h));
    sky+=vec3(.677,.194,.085)*(twilight*.24+west*.589);
    vec2 q=d.xz/(.146+h)*3.07+vec2(4.55,12.3);
    vec2 curl=vec2(fBm(q*1.4),fBm(q*.92+62.7))-.5;
    float upper=fBm(q+curl*1.12);
    float edge=fBm(q*3.06+upper*1.6);
    float lower=fBm(q*1.68+vec2(16.71,11.31)+curl*1.072);
    float bank=smoothstep(.468,.708,upper+.112*(edge-.44));
    float drift=smoothstep(.505,.703,lower+.124*(upper-.4));
    float lightLine=exp(-abs(upper+.11*edge-.564)*27.);
    vec3 low=mix(vec3(.173,.066,.088),vec3(.013,.023,.064),smoothstep(.033,.291,h));
    vec3 high=vec3(.058,.111,.219)+west*vec3(.735,.267,.13);
    float corona=exp(-abs(r-.061)*86.);
    float moonlight=silver*1.25+.42*corona+1.72*exp(-r*24.);
    sky+=vec3(.057,.161,.299)*moonlight;
    sky=mix(sky,high+vec3(.076,.173,.298)*silver,bank*.575);
    sky=mix(sky,low+(.28+.93*edge)*vec3(.066,.143,.271)*silver,drift*.723);
    sky+=vec3(.441,.153,.057)*lightLine*(west+.41*twilight)*(.78-.53*drift);
    vec2 uv=d.xz/(.24+h);
    float stars=n(floor(uv*326.));
    sky+=vec3(.47,.711,1.)*step(.9931,stars)*(1.-bank)*(1.-drift)*
      (1.-smoothstep(.05,.309,length(fract(uv*326.)-.5)))*smoothstep(.24,.48,h);
    float width=max(.00023,.65*fwidth(r));
    float disk=1.-smoothstep(.061-width,.061+width,r);
    vec3 face=lunar(normalize(d+normalize(moonDir)*.627),drift)*vec3(1.5,1.56,1.59);
    sky=mix(sky,face,disk*(1.-.43*drift));
  `;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform vec3 moonLight;
    vec3 airlight(vec3 eyePoint,float j){
      vec3 origin=observer[3].xyz;
      vec3 dir=mat3(observer)*normalize(eyePoint);
      vec3 offset=vec3(0.,11.,18.)-origin;
      float mid=dot(dir,offset);
      float disc=mid*mid+4624.-dot(offset,offset);
      if(disc<=0.)return vec3(0.);
      float root=sqrt(disc);
      float start=max(mid-root,0.),end=min(mid+root,length(eyePoint));
      if(end<=start)return vec3(0.);
      float dt=(end-start)/16.;
      vec3 p=origin+dir*(start+dt*j);
      vec3 ds=dir*dt;
      vec3 l=(moonSpace*vec4(p,1.)).xyz,dl=(moonSpace*vec4(ds,0.)).xyz;
      vec3 k=(keySpace*vec4(p,1.)).xyz,dk=(keySpace*vec4(ds,0.)).xyz;
      vec3 sum=vec3(0.);
      float forward=.22+.78*pow(max(0.,dot(dir,moonLight)),4.);
      #pragma unroll_loop_start
      for(int i=0;i<16;i++){
       {
        float mist=exp2(-.122*abs(p.y-3.1));
        float depth=1.-smoothstep(44.,68.,length(p-vec3(0.,11.,18.)));
        float shaft=textureLod(moonMap,l,0.);
        float direct=textureLod(keyMap,k,0.);
        float throat=1.-smoothstep(6.,14.,abs(p.x));
        vec3 lamp=vec3(abs(p.x)-5.68,p.y-7.84,abs(p.z)-5.91);
        vec3 hook=vec3(abs(p.x)-10.45,p.y-14.,abs(p.z)-12.7);
        sum.x+=shaft*(.12+mist)*depth*(.79+throat*1.2);
        sum.y+=direct*mist*.18*depth+1.8/(1.+.39*dot(lamp,lamp))+2.69/(1.+.41*dot(hook,hook));
        sum.z+=mist*throat*smoothstep(7.,26.,-p.z)*depth;
        p+=ds;l+=dl;k+=dk;
       }
      }
      #pragma unroll_loop_end
      return clamp(sum*dt*vec3(.0113*forward,.019,.017),0.,1.);
    }
  `;
  const shade=`
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal){
      vec3 base=albedo*(1.-metal*.91),f0=mix(vec3(.041),albedo,metal);
      vec3 p=vec3(abs(P.x),P.y,abs(P.z));
      float rim=fifth(1.-sat(dot(N,V)));
      vec3 R=reflect(-V,N);
      vec3 sunset=vec3(1.,.486,.224);
      vec3 K=normalize(vec3(-.858,.769,.835));
      vec3 sky=vec3(.041,.072,.173)*(.742+.544*N.y);
      vec3 env=vec3(.073,.19,.357)*(.139+.517*smoothstep(-.19,.74,R.y));
      env+=sunset*exp(-abs(R.y-.05)*5.53)*.226;
      vec3 ambient=sky*base+env*mix(f0,vec3(1.),rim*.869);
      vec3 silver=brdf(moonLight,V,N,base,f0,rough)*vec3(.242,.586,1.28);
      vec3 amber=brdf(K,V,N,base,f0,rough+.029)*sunset;
      // The palace catches the last sun above the city shadow. Its lowest
      // terraces are lit from the inner courtyard at the head of the stairs.
      vec3 c=vec3(0.);
      float beyond=smoothstep(0.,1.,max((p.x-54.)/15.,max((-P.z-49.)/26.,(P.z-102.)/17.)));
      if(beyond>0.){
        float royal=(1.-smoothstep(34.,86.,p.x))*smoothstep(151.,182.,-P.z);
        float height=smoothstep(11.,96.,P.y);
        vec3 foot=vec3(0.,23.,-181.)-P;
        c=ambient+silver*(.137+.614*height)+amber*(.061+.215*height);
        c+=(base+f0*.54)*flame*royal*(.02+1.284*falloff(foot*.064));
        c+=royal*brdf(normalize(foot),V,N,base,f0,rough+.13)*vec3(1.471,.536,.217)*falloff(foot*.049);
      }
      vec3 distant=c;
      if(beyond<1.){
        float arcade=(1.-smoothstep(8.6,11.9,p.z))*(1.-smoothstep(7.1,10.,p.x))*(1.-smoothstep(28.,30.,p.y));
        float ceiling=smoothstep(22.6,34.9,p.y)*(1.-smoothstep(34.8,36.5,p.y));
        float eave=(1.-smoothstep(10.2,13.8,p.z))*(1.-smoothstep(20.,25.,p.x))*ceiling;
        float river=1.-smoothstep(-3.8,1.89,p.y);
        float recess=max(arcade,max(eave*.73,river*.834));
        float moon=visibility(moonMap,moonSpace,P+N*(.068+.039*(1.-sat(dot(N,moonLight)))),.00094);
        float key=visibility(keyMap,keySpace,P+N*.109,.00113);
        float lift=.074+.247*smoothstep(2.,28.,p.y);
        c=ambient*(1.-.743*recess)+silver*moon*.689+amber*key*lift;
        c+=base*flame*.023*(1.-N.y);
        // Paired rows are mirrored about the centre of the road. Between
        // adjacent piers blend both pools rather than snapping the highlight.
        if(P.z>4.&&P.z<102.&&p.y<16.&&p.x<29.){
          float bay=clamp(floor((P.z-12.)*.1),-1.,8.);
          for(int i=0;i<2;i++){
            float z=12.+10.*(bay+float(i));
            vec3 lamp=vec3(sign(P.x)*15.65,5.72,z)-P;
            float mask=step(11.,z)*step(z,93.)*step(.5,abs(z-22.));
            float spread=(1.-smoothstep(9.,12.,length(lamp)))*mask;
            float pool=falloff(lamp*.562)*spread;
            c+=brdf(normalize(lamp),V,N,base,f0,max(rough,.366))*flame*pool*5.039;
            c+=(base+f0*.26)*flame*.414*pool;
          }
        }
        if(p.z<44.&&p.x<34.){
          vec3 reflectSide=vec3(sign(P.x),1.,sign(P.z));
          vec3 festival=vec3(sign(P.x)*7.6,11.5,31.6)-P;
          float bounce=falloff(festival*.22)*smoothstep(11.,24.,P.z);
          c+=brdf(normalize(festival),V,N,base,f0,max(rough,.357))*vec3(1.027,.439,.137)*bounce;
          vec3 lamp=vec3(10.45,14.,12.7)*reflectSide-P;
          vec3 sconce=vec3(5.68,7.84,5.91)*reflectSide-P;
          vec3 windowLit=vec3(clamp(p.x,10.,18.),31.27,10.7)*reflectSide-P;
          float facade=falloff(lamp*.312);
          float passage=falloff(sconce*.495)*(.12+.88*(1.-smoothstep(6.78,8.33,p.x)));
          float gallery=falloff(windowLit*.448);
          c+=flame*brdf(normalize(lamp),V,N,base,f0,max(rough,.376))*facade*3.87;
          c+=flame*brdf(normalize(sconce),V,N,base,f0,max(rough,.36))*passage*3.719;
          c+=flame*brdf(normalize(windowLit),V,N,base,f0,max(rough,.427))*gallery*2.76;
          c+=flame*(base+f0*.33)*(.31*facade+.318*passage+.389*gallery+.076*arcade);
          float arch=falloff(vec3(P.x*.198,(P.y-28.)*.18,(p.z-10.85)*.242));
          c+=vec3(.147,.571,1.02)*(base+f0*.571)*arch;
          vec3 exitLight=vec3(0.,11.,-20.)-P;
          c+=brdf(normalize(exitLight),V,N,base,f0,rough)*vec3(.083,.186,.429)*arcade;
        }
        // Cool reflected light enters the five vaulted archways from the river.
        c+=vec3(.035,.081,.128)*(base+.46*f0)*river*(.37+.55*sq(1.-N.y));
      }
      if(P.z>79.&&P.z<100.&&p.x>3.&&p.x<14.){
        vec3 uplight=vec3(sign(P.x)*8.49,4.3,92.8)-P;
        float fall=falloff(uplight*.64)*(1.-smoothstep(4.6,6.2,length(uplight)));
        c+=vec3(.817,.437,.159)*brdf(normalize(uplight),V,N,base,f0,rough+.07)*fall;
      }
      if(P.z< -24.&&P.z> -87.&&p.x<26.){
        // Matching pairs at the sides of the first flight of steps.
        float station=clamp(floor((-P.z-29.)/10.),0.,4.);
        vec3 source=vec3(sign(P.x)*18.573,5.133+2.9*station,-34.-10.*station)-P;
        float pool=falloff(source*.351)*(1.-smoothstep(7.,11.,length(source)));
        c+=flame*brdf(normalize(source),V,N,base,f0,max(rough,.427))*3.821*pool;
        c+=flame*(base+.136*f0)*.246*pool;
      }
      return mix(c,distant,beyond);
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float high=smoothstep(18.,95.,P.y);
      float density=max(0.,dist-10.)*(.00327-high*.00148);
      float layer=exp2(-abs(P.y-4.)*.112);
      float dusk=smoothstep(28.,180.,-P.z);
      vec3 air=vec3(.024,.051,.128)+layer*vec3(.043,.031,.046);
      air+=dusk*(vec3(.071,.027,.021)+vec3(.113,.054,.029)*layer);
      vec3 color=c*exp(-density*(1.-.36*emitter))+air*(1.-exp(-density));
      return mix(color,horizon,smoothstep(346.,491.,dist));
    }
  `;
  const surfaces=`
    if(mode>24.5){
      float mottling=fBm(q*.57);
      if(mode<25.5){
        // Eight metres of silk. Use road coordinates so the gold borders
        // pass continuously from one slab to the next and under the gate.
        float x=abs(P.x),z=-P.z;
        vec2 tile=vec2(x,z)*.854;
        vec3 silk=stamp(vec2(2.,2.),tile)*.184;
        float selvedge=smoothstep(3.08,3.13,x);
        vec2 border=vec2(z*.622,(x-3.18)*1.45);
        vec3 braid=stamp(vec2(0.,0.),border);
        float wire=1.-smoothstep(.026,.043,min(abs(x-3.09),abs(x-3.914)));
        wire+=.74*(1.-smoothstep(.009,.027,min(abs(x-3.02),abs(x-3.964))));
        vec2 roundel=vec2(P.x/5.6+.5,z/9.55+.49);
        vec2 disc=vec2(roundel.x-.5,(fract(roundel.y)-.5)*1.7054);
        vec3 petal=stamp(vec2(0.,2.),disc+.5)*(1.-smoothstep(.46,.49,length(disc)));
        mask=mix(silk,braid*.875,selvedge);
        mask.r=max(mask.r,.645*petal.r+.273*petal.g);
        mask.r=max(mask.r,sat(wire));mask.g*=.48;
        mask.b+=.41*petal.b;
        base*=mix(1.,.386,selvedge)*(.624+.48*mottling+.22*grainFine);
        base+=vec3(.093,.012,.002)*petal.r;
        float weft=n(P.xz*vec2(26.,152.));
        relief=.00156*weft+.002*grainFine+.003*mask.r;
        rough=.689-.242*mask.r;
        glow=base*(.079+.133*sq(1.-sat(dot(nn,V))));
      }else if(mode<26.5){
        float vein=n(q*1.72+3.8*mottling);
        float polish=smoothstep(.316,.727,mottling);
        float joint=min(min(st.x,1.-st.x)*panelSize.x,min(st.y,1.-st.y)*panelSize.y);
        float bevel=1.-smoothstep(.001,.031,joint);
        base*=.635+.291*small+.124*grainFine+.268*vein;
        base*=1.-.27*polish-.345*bevel;
        rough=.47-.239*polish;
        relief=.0038*small+.00132*grainFine-.009*bevel;
      }else if(mode<27.5){
        vec3 painted=texture(drumSkin,st).rgb;
        float stain=smoothstep(.38,.69,mottling);
        float gilt=smoothstep(.519,.664,painted.g)*(1.-smoothstep(.3,.4,painted.b));
        base=painted*painted*(.738+.23*small+.13*grainFine+.112*stain);
        rough=.516-.203*gilt+.093*small;
        metal=.033+.56*gilt;
        float edge=length(st-.5);
        relief=.0028*grainFine+.0053*small+.0041*gilt-.018*smoothstep(.45,.49,edge);
        glow=base*vec3(.128,.062,.026);
      }else if(mode<28.5){
        // Stagger the large limestone courses and darken the damp corners.
        vec2 uv=vec2(abs(nn.x)>.67?P.z:P.x,abs(nn.y)>.7?P.z:P.y);
        float unit=abs(P.z)<11.37&&abs(P.x)<24.1?2.145:1.137;
        vec2 grout=uv/(unit*vec2(2.49,1.38));
        grout.x+=floor(grout.y)*.5;
        float limestone=n(floor(grout)+vec2(8.41,2.82));
        vec2 joint=.5-abs(fract(grout)-.5);
        float gap=min(joint.x*2.49,joint.y*1.38);
        float seam=1.-smoothstep(.002,.022+.014*small,gap);
        float crust=n(uv*3.288+small);
        float wet=1.-smoothstep(-3.97,-2.624,P.y-.419*crust);
        float streak=n(uv*vec2(4.22,.17)+.29*small);
        base*=(.418+.41*mottling+.257*limestone+.248*crust+.144*streak);
        base*=1.-.49*seam-.32*wet;
        rough=.649-.291*wet;
        relief=.016*crust+.008*small+.003*grainFine-.025*seam;
      }else if(mode<29.5){
        // A double-sided hanging banner with a woven band and bird device.
        vec2 uv=vec2(st.x,(st.y-.66)*3.37+.5);
        float edge=min(st.x,1.-st.x);
        float shield=1.-smoothstep(.442,.449,length(uv-.5));
        vec3 bird=texture(drumSkin,clamp(uv,0.,1.)).rgb;
        float ink=1.-smoothstep(.51,.841,bird.g);
        vec3 fringe=stamp(vec2(1.,2.),vec2(st.x,st.y*5.3));
        mask.r=(1.-smoothstep(.017,.03,edge))+.78*shield*ink;
        mask.r+=.59*fringe.r*(1.-smoothstep(.154,.18,st.y));
        mask.r=max(mask.r,1.-smoothstep(.006,.016,abs(edge-.071)));
        mask=clamp(mask,0.,1.);
        base*=.729+.253*grainFine+.171*small;
        glow=base*(.165+.245*sq(1.-sat(dot(nn,V))));
        rough=.646;relief=.0042*grainFine;
      }else if(mode<30.5){
        mask=stamp(vec2(1.,0.),st);
        base*=.594+.656*mottling;metal=.672;rough=.328;
        relief=dot(mask,vec3(.029,.016,-.016))+.0034*small;
      }else if(mode<31.5){
        // The bronze border of the portal in the throne hall catches light
        // bounced from the terraces below it.
        glow=base*vec3(1.,.69,.26)*(.037+.269*(1.-smoothstep(26.,68.,P.y)));
        rough=.333;metal=.396;
      }else if(mode<32.5){
        float heat=(1.-smoothstep(.03,.92,st.y))*(.42+.64*sq(sat(dot(nn,V))));
        float seam=pow(.5+.5*cos(st.x*37.699),14.);
        vec3 flower=stamp(vec2(2.,0.),vec2(st.x*3.,st.y));
        glow=(base*vec3(.89,.676,.336)+vec3(1.96,.524,.084)*heat)*
          (1.-.164*seam-.497*flower.r)*(.837+.293*grainFine);
        lit=false;
      }else if(mode<33.5){
        vec2 pos=st-.5;
        float radius=length(pos)*85.37;
        float angle=atan(pos.y,pos.x);
        float petal=cos(6.*angle+radius*.091);
        float fret=abs(radius-25.61-7.414*petal);
        vec3 central=stamp(vec2(0.,2.),pos*2.61+.5)*(1.-smoothstep(14.7,16.02,radius));
        vec3 band=stamp(vec2(1.,2.),vec2(angle*7.64,(radius-35.1)*.15625));
        float edge=min(min(abs(radius-34.923),abs(radius-41.42)),abs(radius-16.67));
        mask=(band*.88)*smoothstep(35.01,35.66,radius)*(1.-smoothstep(40.7,41.5,radius));
        mask+=central;
        mask.r=max(mask.r,1.-smoothstep(.094,.187,edge));
        mask.r=max(mask.r,1.-smoothstep(.267,.376,fret));
        mask.r=max(mask.r,1.-smoothstep(.046,.096,abs(fret-.738)));
        float line=smoothstep(.365,.817,petal)*(1.-smoothstep(.06,.17,abs(fret-1.864)));
        vec2 p=abs(fract(P.xz/2.863+.5)-.5);
        base*=mix(.689,1.18,smoothstep(.79,.86,petal));
        base=mix(base,vec3(.722,.532,.361),line+.63*smoothstep(40.96,42.6,radius));
        base*=.666+.422*small+.189*grainFine;
        base*=1.-.472*smoothstep(.493,.5,max(p.x,p.y));
        rough=.342+.13*mottling;
        relief=.0041*small+.0182*mask.r;
      }else{
        // The shallow ornamental channels are above the reflecting moat.
        vec3 R=reflect(-V,nn);
        float wave=n(P.xz*vec2(1.13,5.38)+small*.94);
        float sparkle=pow(sat(dot(R,normalize(moonDir))),8.);
        float lip=smoothstep(.349,.488,abs(st.y-.5));
        glow=vec3(.019,.209,.207)*(.322+.736*wave)*(1.-.58*lip);
        glow+=vec3(.174,.536,.519)*(.219*smoothstep(.518,.871,wave)+sparkle);
        base*=.294;
        rough=.231;metal=.514;
        relief=.025*wave;
      }
    }else `;
  return {
    title:'朱雀門',sky,shade,air,surfaces,focus,reach:410,aperture:.0027,moonDir,
    waterY:-4,lampZ:52,waterFog:'106.,281.',horizon:'.081,.086,.172',
    waterShadow:'smoothstep(-2.,11.,abs(P.x)-14.5)',
    scatter:'local.g*vec3(.019,.061,.144)+local.b*vec3(.193,.066,.014)+local.a*vec3(.057,.092,.187)',
    declarations:'uniform sampler2D drumSkin;',uniforms:{drumSkin:{value:hide}},textures:[hide],
    moon:[new T.OrthographicCamera(-75,75,64,-64,1,295),
      [moonDir[0]*144,10+moonDir[1]*144,27+moonDir[2]*144],[0,10,27],2048],
    key:[new T.OrthographicCamera(-81,81,67,-67,1,290),[-85.8,82.9,118.5],[0,6,35],1536]
  };
}
