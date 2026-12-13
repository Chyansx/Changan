/* Gold contours for the outdoor panels, and hanging paper in the entry.
   Both materials are generated locally and share one texture between terms. */
function seasonScreens(T){
  const {sin,cos,PI}=Math;
  const panel=document.createElement('canvas');
  panel.width=2048;panel.height=1024;
  const g=panel.getContext('2d');
  g.scale(2,1);
  const sky=g.createLinearGradient(0,0,0,1024);
  sky.addColorStop(0,'#26415b');sky.addColorStop(1,'#142744');
  g.fillStyle=sky;g.fillRect(0,0,1024,1024);
  const gold=g.createLinearGradient(0,0,1024,0);
  gold.addColorStop(0,'#a2743b');gold.addColorStop(.51,'#f6dc81');gold.addColorStop(1,'#c28c47');
  g.lineJoin='round';
  g.strokeStyle=gold;g.lineWidth=4;g.strokeRect(12,12,1000,1000);
  g.fillStyle=gold;g.beginPath();g.ellipse(674,354,27.5,55,0,0,PI*2);g.fill();
  for(let j=0;j<4;j++){
    for(let k=0;k<3;k++){
      g.beginPath();
      for(let i=0;i<=1024;i+=2){
        const x=i+2*k,a=x*.0091+3.15*j;
        const y=633+93*j+8*k-(184-j*32)*cos(a)-94*cos(a*2.07)-16*cos(a*5.1)-7*sin(a*15);
        g.lineTo(i,y+7*k*cos(a*6.2));
      }
      if(!k){
        g.fillStyle=['#214251','#19384c','#102a43','#0c2534'][j];
        g.lineTo(1024,1024);g.lineTo(0,1024);g.closePath();g.fill();
      }
      g.strokeStyle=gold;g.lineWidth=k?.916:3.51;g.stroke();
    }
  }
  for(let j=0;j<5;j++){
    g.save();g.translate(267+58*j,300+63*sin(j));g.rotate(.186*j);
    g.beginPath();g.moveTo(-17,-10);g.quadraticCurveTo(-1,-12,2,2);g.quadraticCurveTo(12,-8,27,-3);
    g.lineWidth=3;g.strokeStyle=gold;g.stroke();g.restore();
  }
  const scroll=document.createElement('canvas');
  scroll.width=1024;scroll.height=1024;
  const p=scroll.getContext('2d');
  p.fillStyle='#e5d4b0';p.fillRect(0,0,1024,1024);
  const poems=[
    ['春水新生浮碧盞','夏雲初度落簷花','秋聲一葉隨風去','冬雪無言白石橋'],
    ['曲廊回處聽溪聲','隔岸疏燈照竹明','欲問花開何日好','一輪轉盡四時情']
  ];
  for(const [side,poem] of poems.entries()){
    p.save();p.translate(side*512,0);
    for(let i=0;i<4;i++){
      p.strokeStyle=i%2?'#ad9368':'#756045';p.lineWidth=i%2?3:1;
      const v=14+i*6;p.strokeRect(v,v,512-2*v,1024-2*v);
    }
    p.fillStyle='#332f2d';p.font='66px KaiTi, STKaiti, serif';p.textAlign='center';
    for(let i=0;i<poem.length;i++){
      for(let j=0;j<poem[i].length;j++){
        p.save();p.translate(413-97*i+5*sin(j*5+i),173+99*j+7*cos(j*4+i));p.rotate(.082*sin(i*3+j));
        p.fillText(poem[i][j],0,0);p.restore();
      }
    }
    p.fillStyle='#b43a22';p.fillRect(81,827,61,64);
    p.fillStyle='#ebd8ad';p.font='26px SimSun, serif';
    p.fillText('四時',111,856);p.fillText('同庭',111,882);
    p.restore();
  }
  const mural=new T.CanvasTexture(panel),paper=new T.CanvasTexture(scroll);
  mural.anisotropy=paper.anisotropy=4;
  return {mural,paper};
}

function seasonLight(T){
  const {mural,paper}=seasonScreens(T),pine=pineBough(T);
  const environment={weather:{value:new T.Vector4()},season:{value:new T.Vector4()},
    crownColor:{value:new T.Color()},mossColor:{value:new T.Color()}};
  const moonDir=[.571,1,-.704];
  const environmentShader=`
    uniform vec4 weather,season;
    uniform vec3 crownColor,mossColor;
    vec3 daylight(){
      vec3 key=mix(vec3(1.,.715,.421),vec3(.793,.887,1.),max(weather.y,weather.w));
      return mix(key,vec3(.231,.543,1.),season.y);
    }
    vec3 airColor(){
      vec3 haze=mix(vec3(.389,.532,.684),vec3(.741,.752,.763),weather.y);
      return mix(haze,vec3(.037,.067,.146),season.y);
    }
  `;
  const focus=(i,p)=>{
    if(i===2)return Math.hypot(p.x-1.045,p.y-.805,p.z-.192);
    if(i===3)return Math.max(3.81,Math.hypot(p.x-12.84,p.y-1.57,p.z+2.475));
    if(i===4)return Math.hypot(p.x,p.y-5.67,p.z);
    return Math.max(2.31,Math.hypot(p.x+.466,p.y-2.665,p.z)*.793);
  };
  const sky=`
    float twilight=.38*(1.-season.y);
    float silver=exp(-r*4.);
    vec2 uv=d.xz/(.326+h);
    vec2 q=uv*3.83+vec2(8.23,4.56);
    float vapour=fBm(q+.993*fBm(q*1.931));
    float cloud=smoothstep(.429,.71,vapour+.058*fBm(q*3.21)+(weather.y-.421)*.47);
    vec3 clear=mix(vec3(.241,.516,.926),vec3(.071,.237,.487),h);
    vec3 night=mix(vec3(.082,.138,.192),vec3(.004,.012,.032),smoothstep(.07,.46,h));
    vec2 st=uv*391.;
    night+=step(.994,n(floor(st)))*(1.-smoothstep(.041,.397,length(fract(st)-.5)))*vec3(.412,.866,1.);
    vec3 sky=mix(mix(clear,vec3(.569,.662,.708),weather.y),night,season.y);
    vec3 high=mix(vec3(.99,.972,.914),vec3(.072,.112,.17),season.y);
    sky=mix(sky,high*(.734+.383*vapour),cloud);
    float orb=1.-smoothstep(.029,.033,r);
    sky+=daylight()*(silver+.867*exp(-18.*r)+2.2*orb)*(1.-.712*cloud);
  `;
  const air=`
    uniform mat4 observer,moonSpace;
    uniform highp sampler2DShadow moonMap;
    uniform vec3 moonLight;
    uniform vec4 weather,season;
    vec3 airlight(vec3 eyePoint,float j){
      vec3 ray=mat3(observer)*normalize(eyePoint);
      float end=min(length(eyePoint),45.);
      float dt=end/18.;
      vec3 p=observer[3].xyz+ray*dt*j;
      vec3 uv=(moonSpace*vec4(p,1.)).xyz;
      vec3 inc=(moonSpace*vec4(ray*dt,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int i=0;i<18;i++){
        float layer=exp(-abs(p.y-2.)*.203);
        float garden=1.-smoothstep(8.,12.,length(p.xz));
        if(all(greaterThan(uv,vec3(0.)))&&all(lessThan(uv,vec3(1.)))){
          float direct=textureLod(moonMap,uv,0.);
          energy.x+=direct*layer*garden;
        }
        vec3 a=p-vec3(4.714,3.2,3.627);
        vec3 b=p-vec3(-4.472,4.34,4.572);
        energy.y+=1./(1.+dot(a,a))+.771/(1.+dot(b,b));
        energy.z+=garden*layer;
        p+=ray*dt;uv+=inc;
      }
      float forward=.335+.861*pow(max(0.,dot(moonLight,ray)),3.);
      float shafts=.041*weather.x*forward*(1.-.63*weather.y);
      energy*=dt*vec3(shafts,.097,.008+weather.z*.032);
      return clamp(energy,0.,1.);
    }
  `;
  const shade=`
    // Reflections of the sky opening, gilded frieze and two broad windows.
    // They track the reflected ray, even when the visitor bends over a cup.
    vec3 glazeLight(vec3 r,float gloss){
      float h=r.y;
      float a=atan(r.x,r.z);
      float fine=n(r.xz*11.+r.y*7.)-.5;
      float rim=.284+.056*sin(3.*a)+.07*fine;
      float slit=smoothstep(.89,.984,.5+.5*cos(16.*a+1.181));
      float roof=1.-smoothstep(.021,.06,abs(h-rim));
      float window=smoothstep(.148,.331,h)*(1.-smoothstep(.419,.479,h));
      vec3 sky=airColor()*(.293+.61*smoothstep(.173,.491,h));
      vec3 band=vec3(.721,.399,.144)*(roof*.68+window*slit*.62);
      float leaf=smoothstep(.018,.147,fine+.217*sin(a*6.+h*6.));
      sky*=1.-leaf*.73*smoothstep(.45,.711,h);
      float softbox=exp(-52.*abs(h-.611-.113*r.x))*.719;
      softbox+=smoothstep(.982,.999,dot(r,normalize(vec3(-.79,.51,.276))))*.813;
      return (sky+band+vec3(1.31,1.241,.912)*softbox*gloss)*(.52+.48*weather.x);
    }
    vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
      float radius=length(P.xz);
      float garden=1.-smoothstep(8.46,12.724,radius);
      float night=season.y,day=1.-night;
      float up=sat(.42+.58*N.y);
      float winter=weather.w;
      float sky=visibility(keyMap,keySpace,P+N*.041,.00126);
      float sun=visibility(moonMap,moonSpace,P+N*.023,.000823);
      float snow=winter*smoothstep(.211,.712,N.y)*(.43+.57*sky);
      if(abs(mode-24.)<.5)snow*=1.557;
      if(mode<38.5||abs(mode-47.)<.5||abs(mode-41.)<.5||abs(mode-45.)<.5||abs(mode-39.)<.5){
        snow=smoothstep(.117,.813,snow+.118*n(P.xz*5.));
        albedo=mix(albedo,vec3(.818,.908,.992),snow);
        rough=mix(rough,.811,snow);
        metal*=1.-snow;
      }
      vec3 a=albedo*(1.-.94*metal);
      vec3 f0=mix(vec3(.041),albedo,metal);
      vec3 R=reflect(-V,N);
      float fres=fifth(1.-sat(dot(N,V)));
      vec3 lit=daylight();
      vec3 ambient=mix(vec3(.157,.216,.33),vec3(.054,.111,.218),night);
      ambient*=mix(.633,1.18,weather.y)+winter*.238;
      vec3 below=mix(vec3(.145,.077,.029),mossColor*.353+.044,garden);
      below*=.372+day*.683;
      vec3 sh=mix(below,ambient,up);
      float clearSky=.272+.419*sky+.309*garden;
      vec3 c=a*sh*clearSky;
      vec3 reflected=mix(below,ambient,smoothstep(-.36,.84,R.y));
      reflected+=lit*weather.x*sun*pow(sat(dot(R,moonLight)),3.);
      reflected=surroundings(reflected,R,rough,polish);
      c+=reflected*mix(f0,vec3(.932),fres*.778)*clearSky;
      vec3 key=lit*(2.036*weather.x+.521*night);
      c+=brdf(moonLight,V,N,a,f0,rough)*key*sun;
      c+=brdf(normalize(keyLight-P),V,N,a,f0,max(.341,rough))*ambient*sky*.628;
      if(garden>.001&&(abs(mode-24.)<.5||abs(mode-39.)<.5||abs(mode-41.)<.5)){
        // A second, soft component is transmitted through small gaps in
        // the canopy. Project it in the same direction as the direct sun.
        vec2 lightPlane=P.xz-moonLight.xz*P.y/moonLight.y;
        float branches=fBm(lightPlane*1.4+fBm(lightPlane*.769)*2.);
        float penumbra=smoothstep(.364,.634,branches);
        float shaft=exp(-.25*sq(lightPlane.x-.122*lightPlane.y)-.081*sq(lightPlane.y-1.2));
        float diffuse=sat(dot(N,normalize(vec3(.723,1.,.389))));
        float scatter=shaft*(.062+.938*penumbra)*garden*diffuse;
        c+=a*vec3(1.77,1.284,.638)*scatter*weather.x*(1.-.71*weather.y)*(1.-winter);
        if(abs(mode-39.)<.5){
          float roots=length((P.xz-vec2(-1.838,-.824))*vec2(.956,1.193));
          float mat=length(max(abs(P.xz-vec2(1.048,.134))-vec2(1.51,.696),vec2(0.)));
          c*=.457+.543*smoothstep(.0,.293,mat);
          c*=.34+.66*smoothstep(.62,1.92,roots);
        }
      }
      // Subsurface transmission at backlit leaves and pale flower tips.
      if(mode>43.5&&mode<47.5){
        float scatter=pow(sat(dot(-V,moonLight)),3.);
        c+=a*lit*(.251+1.369*scatter)*(.091+.755*sun)*weather.x;
      }
      vec3 copper=vec3(1.,.498,.169);
      vec3 paper=vec3(sign(P.x)*3.662,1.539,10.81)-P;
      vec3 koi=vec3(P.x>0.?4.714:-4.472,P.x>0.?3.2:4.34,P.x>0.?3.627:4.572)-P;
      float warmth=falloff(.719*koi);
      float stepLight=falloff(1.176*paper);
      c+=brdf(normalize(koi),V,N,a,f0,max(rough,.211))*vec3(1.,.636,.372)*2.943*warmth;
      c+=(a+.19*f0)*vec3(1.,.695,.433)*.686*warmth;
      c+=brdf(normalize(paper),V,N,a,f0,max(rough,.311))*copper*3.273*stepLight;
      c+=(a+.39*f0)*copper*.721*stepLight;
      // Warm paper at the abutments and a strip of sky reflected under
      // the eaves. Both balusters and planks pick up the same highlights.
      vec3 bridge=P-vec3(12.84,1.46,-2.475);
      if(abs(bridge.x)<5.4&&abs(bridge.z)<8.9){
        vec3 lamp=vec3(sign(bridge.x)*1.461,-.08,sign(bridge.z)*3.974)-bridge;
        float edge=falloff(1.039*lamp);
        float corridor=1.-smoothstep(2.96,5.4,abs(bridge.x));
        corridor*=1.-smoothstep(4.9,8.9,abs(bridge.z));
        c+=brdf(normalize(lamp),V,N,a,f0,max(.312,rough))*copper*edge*3.611;
        c+=(a+.18*f0)*edge*vec3(.651,.211,.061);
        c+=brdf(normalize(vec3(-.612,.44,.384)),V,N,a,f0,rough)*corridor*lit*(.187+.561*weather.x);
        c+=a*vec3(.251,.296,.292)*corridor*(.193+.722*day);
      }
      vec3 diffuse=vec3(.536,.245,.117);
      float rail=exp(-abs(radius-11.51)*1.162-abs(P.y-1.523)*1.143);
      c+=(a+f0*.19)*diffuse*(.053+.362*rail);
      // The local soft key has a much smaller shadow frustum than the
      // garden. The light can reach under the bough and between the cups.
      vec3 distanceToTea=P-vec3(1.048,.719,.134);
      if(dot(distanceToTea,distanceToTea)<4.){
        float around=1.-smoothstep(.536,1.579,length(distanceToTea));
        vec3 local=normalize(vec3(1.87,2.941,-1.32)-distanceToTea);
        float seen=visibility(courtShadow,courtSpace,P+.0018*N,.003741);
        float softness=.113+.736*seen;
        float keyPower=.53+weather.x*.681-.32*night;
        vec3 keyColor=mix(vec3(1.1,.831,.562),vec3(.903,.967,1.114),weather.y);
        if(abs(mode-53.)<.5){
          float upper=smoothstep(.717,.802,P.y);
          vec3 env=glazeLight(R,1.);
          c+=env*(.091+.632*fres)*(.446+.554*upper);
          c+=vec3(1.244,1.017,.768)*pow(sat(dot(R,local)),49.)*seen;
          c+=vec3(.586,.863,.928)*pow(sat(dot(R,normalize(vec3(-.464,.773,.411)))),64.);
          c+=a*vec3(.014,.103,.117)*upper;
        }
        if(mode>61.5){
          c+=glazeLight(R,.049)*.021;
          c*=vec3(.876,.436,.157);
        }
        vec3 closeLight=brdf(local,V,N,a,f0,max(.181,rough))*keyColor;
        c+=closeLight*keyPower*around*softness*(mode>61.5?.182:1.);
        c+=(a+f0*.14)*around*vec3(.116,.149,.134)*sat(dot(N,vec3(-.255,.426,.833)));
        if(abs(mode-40.)<.5&&N.y>.82&&abs(P.y-.719)<.005){
          float pot=length(P.xz-vec2(.891,.01));
          float cup=min(length(P.xz-vec2(.654,.09)),length(P.xz-vec2(1.442,.178)));
          float disk=length(P.xz-vec2(1.274,-.048));
          float contact=min(min(pot-.068,cup-.087),disk-.116);
          c*=.267+.733*smoothstep(-.008,.074,contact);
          c+=glazeLight(R,.51)*(.008+.047*fres)*softness;
        }
        c*=mix(1.,.627+.373*seen,around);
      }
      return c;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float height=exp(-abs(P.y-2.33)*.253);
      float mist=.00092+.0013*height+weather.z*.005+weather.w*.0023;
      float density=mist*max(0.,dist-5.)+.0132*max(0.,dist-24.);
      vec3 sky=mix(airColor()*.248,airColor(),smoothstep(21.,62.,dist));
      float trans=exp(-density);
      return c*pow(trans,1.-.339*emitter)+sky*(1.-trans);
    }
  `;
  const surfaces=`
    if(abs(mode-24.)<.5){
      vec2 bark=st*vec2(4.43,1.187);
      float drift=fBm(bark+.71*small);
      bark.x+=.713*drift+.197*sin(st.y*12.37);
      float groove=n(bark*vec2(4.17,1.72));
      float furrow=n(bark*vec2(13.193,3.27)+groove*1.371);
      float ridge=pow(1.-abs(2.*groove-1.),4.);
      float knots=smoothstep(.27,.683,drift+.121*small);
      base*=.201+.511*knots+.462*groove+.293*furrow-.129*ridge;
      base=mix(base,vec3(.09,.134,.046),.531*(1.-smoothstep(.26,.82,P.y))*knots);
      relief=.018*drift+.012*groove+.0041*furrow+.0018*grainFine;
      rough=.71-.209*weather.z;
    }else if(mode>32.5){
      if(abs(mode-34.)<.5){
        float vein=pow(.5+.5*cos(94.247*st.x),7.);
        base*=.523+.421*st.y+.311*vein+.136*small;rough=.411;
        relief=.0022*vein;
      }else if(mode<35.5){
        base*=.627+.312*st.y+.311*small;
        glow=base*vec3(.281,.135,.136)*(.59+.53*st.y);
        rough=.491;
      }else if(mode<39.5){
        float tuft=n(q*1.26+1.79*small);
        float blade=n(P.xz*74.131+tuft*1.35);
        base=mossColor*mix(vec3(.427,.677,.328),vec3(1.317,1.231,.621),tuft);
        base*=.338+.212*small+.33*grainFine+.317*blade;
        if(abs(nn.y)<.69){
          base*=.73+.459*st.y;
          nn=normalize(nn*.217+vec3(.0,.92,.0));
        }
        rough=.872-.246*weather.z;
        relief=.0031*blade+.0071*tuft+.0021*grainFine;
      }else if(mode<40.5){
        finishLayer=WOOD;
        // Parallel wood fibres follow each beam or the unfolding annulus.
        bool deck=abs(P.y-.988)<.003&&nn.y>.94;
        vec2 g=deck?st:st*panelSize;
        if(!deck&&panelSize.y>panelSize.x)g=g.yx;
        float course=g.y*3.76;
        float stagger=n(vec2(floor(course),1.72));
        float grain=n(g*vec2(1.772,64.)+.91*small+stagger*6.);
        float fine=n(g*vec2(3.581,174.)+grain*1.23);
        float wash=n(g*vec2(.811,5.37)+stagger*3.);
        float seam=smoothstep(.472,.498,abs(fract(course)-.5));
        float lap=smoothstep(.495,.499,abs(fract(g.x*.242+stagger)-.5));
        base*=.317+.312*wash+.361*grain+.246*fine;
        if(deck)base*=(.463+.328*stagger)*(1.-.817*seam)*(1.-.543*lap);
        rough=.202+.171*grain+.083*fine;
        relief=.00071*grain+.00031*fine-(deck?.0029*seam:0.);
        if(deck)glow=vec3(.047,.026,.009)*falloff(vec3(P.x*.17,0.,(P.z-10.8)*.47));
      }else if(mode<41.5){
        vec2 stone=vec2(P.x+P.z*.41,P.y-.41*P.z);
        float grain=fBm(stone*vec2(2.1,5.7)+small*.73);
        float seam=smoothstep(.421,.613,grain+.107*n(stone*19.));
        base*=.251+.836*grain+.297*grainFine;
        base=mix(base,base*mossColor,seam*sat(nn.y)*.563);
        relief=.045*grain+.0064*grainFine;
        rough=.757-.27*weather.z;
      }else if(mode<43.5){
        vec3 image=mode<42.5?texture(mural,st).rgb:texture(paper,st).rgb;
        base=image*image*(.86+.235*grainFine);
        if(mode<42.5){
          metal=.815*smoothstep(.44,.775,image.r);
          glow=base*.203;
        }else{
          glow=base*vec3(.112,.077,.049);
        }
        relief=.0006*grainFine;rough=.604;
      }else if(mode<44.5){
        base=mix(base,vec3(1.,.638,.702),st.y)*st.x;
        glow=base*vec3(.521,.101,.178)*(.58+.379*st.y+.134*small);
        nn=normalize(.619*nn+vec3(.0,.773,.0));rough=.576;
      }else if(mode<45.5){
        vec4 pine=texture(bough,st);
        if(pine.a<.32)discard;
        base=mix(base*.211,pine.rgb*pine.rgb,.746)*(.593+.506*st.y);
        nn=normalize(.277*nn+vec3(0.,.88,.0));rough=.739;
      }else if(mode<46.5){
        float autumn=smoothstep(11.6,14.3,season.z);
        float pigment=.58+.35*st.x+.281*st.y;
        base=crownColor*mix(vec3(.766+.377*color.g,.589+.54*color.g,.947),
          vec3(.791+.328*color.r,.147+.848*color.g*color.g,.383+1.41*color.b),autumn);
        base*=pigment*(.827+.413*small);
        float rim=smoothstep(.016,.242,st.y);
        glow=base*vec3(.214,.119,.043)*(.383+rim*.771)*(.29+.785*weather.x);
        nn=normalize(nn*.536+vec3(0.,.819,.0));rough=.613;
      }else if(mode<47.5){
        base*=.693+.387*small+.172*grainFine;
        rough=.408;relief=.0031*small;
      }else if(mode<49.5){
        base=vec3(.83,.916,.974);
        glow=base*(mode<48.5?.108:.673);
        rough=.879;
      }else if(mode<50.5){
        glow=vec3(.281,.431,.581)*(.478+.342*small);
        lit=false;
      }else if(mode<51.5){
        float rib=.5+.5*cos(75.398*st.x);
        float rim=pow(1.-sat(dot(nn,V)),.517);
        glow=base*vec3(1.147,.961,.745)*(.398+.431*st.y+.11*rim-.327*rib);
        glow+=vec3(.241,.343,.354)*(.079+.636*rim);
        glow+=vec3(.557,.439,.274)*exp(-abs(st.y-.774)*10.)*(1.-rim);
        glow*=.822+.324*grainFine;
        relief=.0023*rib;rough=.397;
      }else if(mode<52.5){
        float edge=smoothstep(.73,.994,st.y);
        float vein=.5+.5*cos(30.*st.x-2.3*st.y);
        base=mix(vec3(.036,.447,.478),vec3(.628,1.,.964),st.y);
        base=mix(base,vec3(.009,.217,.252),edge*(.37+.492*vein));
        glow=base*(.361+.374*st.y+.379*pow(vein,4.));
        rough=.208;metal=.174;
      }else if(mode<53.5){
        float milky=.5+.5*cos(st.y*18.+1.71*small);
        float crack=n(q*136.7+.53*grainFine);
        base*=.78+.142*milky+.17*crack+.042*grainFine;
        base=mix(base,vec3(.211,.737,.592),.088*milky);
        glow=base*vec3(.017,.055,.039)*(.328+.283*st.y);
        rough=.127+.037*crack;relief=.000014*grainFine;
      }else if(mode<54.5){
        base*=.79+.26*grainFine+.123*small;rough=.772;
        glow=base*.061;relief=.00017*grainFine;
      }else if(mode<55.5){
        base*=.716+.356*grainFine+.127*small;rough=.273;
        glow=base*vec3(.291,.098,.043);
      }else if(mode<56.5){
        vec2 pos=P.xz-vec2(1.274,-.048);
        float r=length(pos),a=atan(pos.x,pos.y)-season.z*PI/12.;
        float dial=cos(a);
        float ring=smoothstep(.031,.038,r)*(1.-smoothstep(.081,.085,r));
        float index=smoothstep(.9911,.993,dial);
        float ticks=smoothstep(.69,.991,cos(a*24.));
        base*=.343+.491*ring*ticks+.689*index;
        glow=vec3(1.,.668,.123)*ring*(index*1.82+.051*ticks);
        rough=.236;metal=.343;
      }else if(mode<57.5){
        float band=abs(st.y-.51)*2.;
        glow=vec3(2.356,1.331,.552)*(1.-.692*band)*(.866+.247*grainFine);
        glow+=vec3(1.147,.782,.448)*sq(1.-band);
        lit=false;
      }else if(mode<58.5){
        base=mix(crownColor*vec3(1.,color.g,.812),vec3(1.,.53,.561),season.w);
        base*=.533+.556*st.y+.236*grainFine;
        glow=.089*base;rough=.557;
      }else if(mode<59.5){
        glow=mix(vec3(2.286,1.413,.589),vec3(1.684,2.941,.818),season.y);
        lit=false;
      }else if(mode<60.5){
        float ridges=sin(19.*st.y+6.*fBm(st*vec2(4.19,2.)));
        glow=airColor()*(.121+.178*(1.-st.y)+.033*ridges);
        lit=false;
      }else if(mode<61.5){
        float grain=cos(P.z*692.+.14*grainFine);
        float braid=cos(P.x*242.+.81*grain);
        mask=stamp(vec2(1.,2.),st*vec2(7.,3.))*.351;
        base*=.785+.113*grain+.101*braid+.244*grainFine;
        relief=.00063*grain+.00049*braid;rough=.711;
      }else if(mode<62.5){
        glow=vec3(.038,.013,.001);rough=.113;metal=.224;
      }else{
        float veins=pow(.5+.5*cos(46.13*st.x+1.713*st.y),8.);
        float tip=smoothstep(.742,.989,st.y);
        float side=pow(abs(st.x-.5)*2.,4.);
        vec3 silk=mix(base,vec3(.721,.521,.557),.51*tip);
        glow=silk*(.873+.663*(1.-st.y)-.449*veins);
        glow+=vec3(.592,.424,.293)*side;
        glow+=vec3(.136,.29,.261)*tip;
        base*=.147;rough=.348;relief=.0021*veins;
      }
    }else `;
  const waterSurface=`
    float day=1.-season.y;
    vec3 coord=(moonSpace*vec4(P+vec3(.0,.061,.0),1.)).xyz;
    float visible=textureLod(moonMap,coord,0.);
    float sunlit=visible*(1.-.72*weather.y);
    float shade=.192+.319*sunlit+.489*(1.-smoothstep(6.3,12.,length(P.xz)));
    float beds=fBm(P.xz*2.897+k*1.916);
    float caustic=pow(1.-abs(sin(13.*beds+5.62*k+9.3*a)),5.);
    float noon=weather.x*day;
    vec3 deep=vec3(.005,.128,.149)*(.412+.592*beds+.47*noon)*shade;
    deep+=vec3(.041,.218,.236)*caustic*(.183+noon)*(.197+.803*sunlit);
    outColor=outColor*(1.076+.313*fresnel)+deep*(1.-fresnel*.773)*(.219+.781*day);
    outColor+=vec3(.217,.152,.081)*sheen*noon*sunlit;
    if(weather.z>.001){
      vec2 tile=P.xz*3.612;
      float random=n(floor(tile));
      float drop=length(fract(tile)-.5);
      float ring=abs(drop-random*.43);
      outColor+=vec3(.127,.179,.241)*exp(-ring*107.)*weather.z;
    }
    if(season.x>.001){
      float ice=smoothstep(beds-.16,beds+.16,season.x);
      float fault=1.-smoothstep(.0,.041,abs(sin(7.43*k+4.32*beds+1.27*P.x)));
      vec3 frost=mix(vec3(.077,.239,.287),vec3(.544,.697,.773),beds);
      frost+=(.129*caustic+.271*fault)*vec3(.697,.825,1.);
      vec3 freeze=.187*texture2D(reflection,vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y)).rgb;
      freeze+=frost*(.363+day*.581);
      outColor=mix(outColor,freeze,ice);
    }
  `;
  return {
    waterDeclarations:'uniform highp sampler2DShadow moonMap; uniform mat4 moonSpace;',
    probes:['seasons','summerNight'],probeBlend:'season.y',
    title:'四季回廊',environment,environmentShader,sky,shade,air,focus,surfaces,moonDir,waterSurface,
    reach:42,aperture:'(focal<2.3?.024:.0051)',waterY:0,waterFog:'30.,95.',horizon:'.128,.188,.253',
    waterShadow:'1.-smoothstep(8.,14.,length(P.xz))',
    scatter:'local.g*vec3(.652,.453,.237)+local.b*vec3(.206,.112,.051)+local.a*vec3(.027,.052,.073)',
    declarations:'uniform sampler2D mural,paper,bough; uniform float reflectionLevel; uniform highp sampler2DShadow courtShadow; uniform mat4 courtSpace;',
    uniforms:{mural:{value:mural},paper:{value:paper},bough:{value:pine},reflectionLevel:{value:0}},
    textures:[mural,paper,pine],
    moon:[new T.OrthographicCamera(-18,18,16,-16,1,124),
      [moonDir[0]*52,3+moonDir[1]*52,moonDir[2]*52],[0,3,0],2048],
    court:[new T.OrthographicCamera(-1.48,1.48,1.33,-1.33,1.2,5.6),[2.918,3.66,-1.186],[1.048,.719,.134],1024],
    key:[new T.OrthographicCamera(-22,22,22,-22,1,130),[-23,62,26],[0,3,0],1536]
  };
}
