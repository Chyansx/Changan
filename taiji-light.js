// High plateau in broken weather. The skyline returns to the same blue
// haze as the lowest roofs. Cloud openings are fixed in the world frame.
const taijiSky=`
  vec2 plane=d.xz/(.251+abs(d.y));
  vec2 air=mat2(.846,.532,-.532,.846)*plane;
  float warp=fBm(air*vec2(.849,1.138)+7.66);
  float lower=fBm(air*vec2(1.331,1.627)+warp*2.166);
  float upper=fBm(air*vec2(3.616,5.17)-lower*1.863);
  float fold=fBm(air*vec2(9.136,15.683)+lower*2.514+warp*1.37);
  float mist=lower*.51+upper*.331+fold*.159;
  float depth=smoothstep(.327,.639,mist+.083*warp);
  vec3 clear=mix(vec3(.176,.301,.553),vec3(.012,.031,.071),smoothstep(.0,.452,h));
  vec3 cloud=mix(vec3(.126,.218,.369),vec3(.008,.018,.039),depth);
  float warm=exp(-2.87*r);
  float silver=smoothstep(.319,.79,1.-depth)*(.58+.42*upper);
  float meridian=smoothstep(.004,.371,h);
  vec3 sky=mix(clear,cloud,(.267+.733*meridian)*(.589+.376*warp));
  sky*=.698+.473*fold+.142*(upper-.5);
  // Thin patches in the cloud carry the light. The sun itself is
  // behind its upper bank and has no hard disc through the overcast.
  float breakUp=.114+.886*silver*(.43+.57*fold);
  sky+=vec3(.594,.717,.879)*warm*(.106+.674*breakUp);
  sky+=vec3(.831,.863,.937)*exp(-6.4*r)*breakUp*.83;
  float rim=smoothstep(.051,.431,d.y);
  vec3 mistLine=horizon*(.686+.474*lower+.243*fold);
  mistLine+=vec3(.157,.236,.275)*warm*(1.-rim);
  sky=mix(mistLine,sky,smoothstep(-.041,.151,d.y));
`;

// Use the same two light spaces as the surface pass. The integrator sees
// openings in the grilles and skylight, stopping on the first visible face.
function taijiAir(){
  return `
  uniform mat4 observer,moonSpace,keySpace;
  uniform highp sampler2DShadow moonMap,keyMap;
  uniform sampler2D vapour;
  ${interiorMist}
  // Integrate an elongated shaft along the view ray in the sun's frame.
  // Unlike low-lying mist, the aperture does not vary with the ground
  // point under it. This keeps distant shafts smooth when orbiting.
  float shaft(vec3 origin,vec3 ray,float end,vec3 opening,vec3 radius){
    vec2 slope=vec2(.682,.387)/.86;
    vec3 v=origin-opening;
    v.yz+=slope*v.x;
    ray.yz+=slope*ray.x;
    ray/=radius;v/=radius;
    float scale=inversesqrt(max(.000001,dot(ray,ray)));
    vec3 axis=ray*scale;
    float t=-dot(v,axis);
    vec3 r=v+axis*t;
    float span=smoothstep(-1.5,1.5,t)*smoothstep(-1.5,1.5,end/scale-t);
    return exp(-dot(r,r))*span*min(1.45,scale/radius.z);
  }
  vec3 airlight(vec3 p,float jitter){
    vec3 eye=observer[3].xyz,dir=mat3(observer)*normalize(p);
    // Shafts over the west eave use the sun vector of the court. Measure
    // their actual length up to the first roof, even from the pavement.
    vec3 daylight=vec3(0.);
    float exterior=smoothstep(51.,69.,eye.z)*smoothstep(.095,.44,-dir.z);
    if(exterior>.001){
      float limit=min(412.,length(p));
      float ray=.119*shaft(eye,dir,limit,vec3(-28.,52.1,80.97),vec3(49.,4.47,5.38));
      ray+=.064*shaft(eye,dir,limit,vec3(-27.,63.1,78.64),vec3(37.,2.08,2.71));
      ray+=.036*shaft(eye,dir,limit,vec3(-44.2,54.,88.74),vec3(60.,2.87,6.42));
      ray+=.061*shaft(eye,dir,limit,vec3(-32.,57.,82.14),vec3(68.,16.09,13.44));
      daylight=vec3(.578,.273,.521)*ray*exterior;
    }
    float farT=min(99.,length(p));
    if(eye.z>72.&&dir.z>-.062)return daylight;
    float start=max(.0,(eye.z-62.)/max(.001,-dir.z));
    float stop=min(farT,(63.-eye.z)/max(.001,dir.z));
    if(dir.z<.0)stop=farT;
    if(stop<=start)return daylight;
    float dt=(stop-start)/22.;
    vec3 ds=dir*dt,q=eye+start*dir+jitter*ds;
    vec3 side=(moonSpace*vec4(q,1.)).xyz,dside=(moonSpace*vec4(ds,0.)).xyz;
    vec3 top=(keySpace*vec4(q,1.)).xyz,dtop=(keySpace*vec4(ds,0.)).xyz;
    vec3 sum=vec3(0.);
    // Force level-zero comparisons on ANGLE even when adjacent rays
    // have already left the hall before the shadow loop.
    for(int i=0;i<22;i++){
      float hall=smoothstep(-11.7,-6.14,q.z)*(1.-smoothstep(32.7,44.1,q.z));
      float west=smoothstep(-34.,-26.7,q.x)*(1.-smoothstep(-17.6,4.11,q.x));
      float low=1.-smoothstep(3.3,14.7,q.y);
      float chamber=1.-smoothstep(-21.,-14.3,q.z);
      float well=1.-smoothstep(1.7,4.17,abs(q.x+.044*q.y));
      float back=1.-smoothstep(.33,6.2,abs(q.z+26.42-.174*(q.y-4.)));
      sum.x+=textureGrad(moonMap,side,vec2(0.),vec2(0.))*hall*west*(.164+.836*low);
      float high=smoothstep(3.911,8.66,q.y)*(1.-.807*smoothstep(8.283,16.271,q.y));
      sum.y+=textureGrad(keyMap,top,vec2(0.),vec2(0.))*well*back*chamber*(.023+.977*high);
      sum.z+=high*well*chamber*back;
      q+=ds;side+=dside;top+=dtop;
    }
    sum*=dt*vec3(.023,.046,.0044);
    float forward=1.-smoothstep(-.894,.193,dir.z);
    sum.y*=.126+.874*forward;
    sum.z*=.14+.86*forward;
    sum.x*=.744+.357*smoothstep(.13,.91,-dir.x);
    sum.z+=.232*wisp(eye,dir,farT,vec3(-1.72,.837,55.12),vec3(8.249,1.04,4.95),vec2(.053,.282));
    sum.z+=.147*wisp(eye,dir,farT,vec3(2.801,.263,48.41),vec3(4.111,.42,6.877),vec2(-.022,-.214));
    return clamp(sum+daylight,0.,1.);
  }
`;
}

function taijiShade(){
  const m=taijiFinish;
  return `
  uniform highp sampler3D lanterns;
  uniform sampler2D footings;
  uniform highp sampler2DShadow courtShadow;
  uniform mat4 courtSpace;
  ${taijiCraft}

  vec3 galleryLight(vec3 R,float rough,float metal,float polish,float hall,float open){
    // Analytic parallax at the sliding door and the clerestory. Near the
    // floor these broad shapes break up an otherwise uniform grazing sheen.
    float blur=.391+5.468*rough*rough;
    float t=(55.58-P.z)/max(.016,R.z);
    vec2 gate=P.xy+R.xy*t;
    float door=1.-smoothstep(9.367-blur,11.861+blur,abs(gate.x));
    door+=.528*(1.-smoothstep(3.399-blur,4.167+blur,abs(abs(gate.x)-17.42)));
    door*=smoothstep(0.,.487,R.z)*(1.-smoothstep(4.72-blur,7.132+blur,abs(gate.y-5.74)));
    float curtain=smoothstep(2.96-blur,3.27+blur,abs(gate.x))*
      (1.-smoothstep(8.173-blur,8.603+blur,abs(gate.x)));
    vec3 aperture=mix(vec3(.677,.951,1.377),vec3(.269,.057,.036),.913*curtain)*door;
    float w=(28.851-sign(R.x)*P.x)/max(.01,abs(R.x));
    vec2 outside=P.zy+w*R.zy;
    float mullion=abs(mod(outside.x-5.46+6.26,12.52)-6.26);
    float pane=smoothstep(.119-blur*.177,.697+blur,mullion);
    pane*=1.-smoothstep(4.327-blur,6.849+blur,abs(outside.y-6.71));
    pane*=smoothstep(-10.82,-6.883,outside.x)*(1.-smoothstep(30.1,32.61,outside.x));
    pane*=smoothstep(.012,.361,abs(R.x));
    float west=1.-smoothstep(-.37,.39,R.x);
    aperture+=pane*mix(vec3(.156,.241,.416),vec3(1.306,1.129,.917),west);
    float u=(-29.82-P.z)/min(-.013,R.z);
    vec2 window=P.xy+u*R.xy;
    float well=1.-smoothstep(2.035,4.751,abs(window.x));
    well*=(1.-smoothstep(3.488,5.681,abs(window.y-9.662)))*smoothstep(.121,.781,-R.z);
    vec3 inside=mix(vec3(.062,.043,.027),vec3(.078,.101,.157),sat(.722+.348*R.y));
    inside+=(aperture+well*vec3(1.267,.809,.343))*(.157+.842*hall)*(1.-.52*rough);
    vec3 sky=mix(vec3(.059,.047,.051),vec3(.391,.543,.792),smoothstep(-.21,.651,R.y));
    if(open>.01){
      float crown=smoothstep(-.057,.363,-R.z)*(1.-smoothstep(.043,.417,R.y));
      float side=smoothstep(.45,.84,abs(R.x))*(1.-smoothstep(-.162,.24,R.y));
      sky=mix(sky,vec3(.111,.046,.039),max(.776*crown,.513*side));
      sky+=vec3(.861,.664,.391)*pow(max(0.,dot(R,normalize(vec3(-.86,.682,.387)))),7.7);
    }
    inside=mix(inside,sky,open);
    float weight=(1.-open)*max(polish,.284*metal);
    return surroundings(inside,R,rough,.395*weight);
  }
  vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
    float ax=abs(P.x);
    float up=smoothstep(-.643,.921,N.y);
    float dark=smoothstep(6.82,21.91,P.y);
    float west=1.-smoothstep(-25.3,2.984,P.x);
    float interior=smoothstep(-.361,.013,P.y)*(1.-smoothstep(23.42,27.64,P.y))*
      (1.-smoothstep(29.12,33.274,ax));
    float windows=interior*smoothstep(-11.84,-3.671,P.z)*(1.-smoothstep(29.47,42.58,P.z));
    float apse=interior*smoothstep(-31.78,-30.68,P.z)*(1.-smoothstep(-22.2,-9.,P.z));
    // Light entering the porch falls away on both sides of the threshold.
    // An unbounded strip here would also light the distant bridge deck.
    float gate=interior*smoothstep(38.8,56.78,P.z)*(1.-smoothstep(7.87,14.6,P.y))*
      (1.-smoothstep(56.83,73.716,P.z));
    float balcony=smoothstep(26.87,30.12,ax)*(1.-smoothstep(37.,45.,P.z));
    float outsideWall=max(max(smoothstep(32.,43.,ax),smoothstep(25.1,29.4,P.y)),
      1.-smoothstep(-36.5,-30.92,P.z));
    float open=max(outsideWall,max(max(smoothstep(54.416,61.421,P.z),balcony),
      smoothstep(15.8,21.1,P.y)*smoothstep(42.41,48.,P.z)));
    float back=1.-smoothstep(.462,7.94,abs(P.z+26.1));
    float nearSeat=1.-smoothstep(1.01,5.113,length(vec3(P.x,(P.y-5.803)*.713,(P.z+26.844)*.847)));
    float dais=nearSeat*(1.-smoothstep(5.151,6.684,P.y));
    float hall=1.-smoothstep(13.,21.,ax);
    float edge=fifth(1.-sat(dot(V,N)));
    float ao=.251+.749*smoothstep(.018,.862,skyAccess);
    float joint=1.;
    if(P.y<3.891&&N.y>.253&&P.z<213.&&ax<41.92){
      float depth=(P.z<70.?P.z+30.:100.+.5*(P.z-70.));
      float occlusion=texture(footings,vec2(P.x+42.,depth)/vec2(84.,173.)).r;
      if(mode==71.){
        float rim=26.44-length(P.xz-vec2(0.,109.38));
        float inlet=max(1.-smoothstep(134.12,134.79,P.z),smoothstep(6.77,7.23,ax));
        occlusion*=1.-.637*inlet*(1.-smoothstep(.774,1.612,rim));
      }
      joint=mix(1.,occlusion,smoothstep(.431,.878,N.y));
    }
    if(mode==49.||mode==64.||mode==71.)ao=mix(ao,1.,.831);
    // Night-blue diffuse return from the opposite aisle. The coffered
    // ceiling picks up warmer light off the gilt wall below the cornice.
    vec3 sky=mix(vec3(.107,.107,.151),vec3(.192,.229,.318),up);
    vec3 bounce=mix(vec3(.102,.058,.039),vec3(.038,.033,.031),up);
    float vault=1.-.592*dark;
    vec3 room=(sky+bounce)*(.586+.283*windows+.289*west)*vault;
    room+=windows*west*vec3(.142,.097,.062)*(.219+.781*up);
    room+=mix(vec3(.083,.046,.031),vec3(.188,.292,.424),up)*gate;
    room*=1.-.481*apse;
    room*=1.-.332*hall*(1.-west);
    room+=windows*vec3(.042,.063,.071)*west*up;
    room+=vec3(.287,.183,.118)*(nearSeat+.113*back)*(.415+.585*up)*(1.-.551*dais);
    vec3 exterior=mix(vec3(.084,.092,.146),vec3(.177,.272,.479),up);
    float broad=smoothstep(68.,84.,P.z);
    exterior*=1.-.301*broad;
    if(P.z>68.&&P.z<140.){
      float pool=smoothstep(101.81,102.91,P.z);
      float sideShade=smoothstep(13.,24.,ax);
      exterior*=1.-(.219*sideShade+.187*pool);
    }
    // The portal looks north. It receives a cool open sky above the
    // planks and warm light reflected from the paving below the knockers.
    if(P.z>202.){
      float leaf=smoothstep(202.,208.,P.z)*sat(.63-.37*N.z);
      float low=1.-smoothstep(-6.69,-1.31,P.y);
      float overhang=1.-smoothstep(-2.853,.893,P.y);
      exterior+=leaf*(vec3(.162,.196,.277)*overhang+vec3(.224,.092,.046)*low);
    }
    // Pale return from the cloud bank reaches the lower edges of the
    // brackets. Successive courses recede to a much cooler shadow.
    if(P.y<-.26&&P.z<72.){
      float chamber=smoothstep(31.,43.,ax)*(1.-smoothstep(-37.,-12.,P.z));
      float shoulder=smoothstep(-32.,-9.,P.z)*smoothstep(31.,43.,ax);
      vec3 low=vec3(.119,.152,.216)*sat(.523+.279*N.z-.201*N.x);
      exterior=exterior*(1.-.537*chamber)+low*shoulder;
    }
    room=mix(room,exterior,open);
    vec3 a=base*(1.-.931*metal),f0=mix(vec3(.033),base,metal);
    bool seatSilk=mode==${m.quilt}.||mode==${m.velvet}.;
    float weak=mode==64.||mode==53.||mode==62.||mode==73.||seatSilk?1.:0.;
    float marble=mode==49.||mode==45.||mode==71.||mode==72.?1.:0.;
    vec3 R=reflect(-V,N);
    vec3 env=galleryLight(R,rough,metal,polish,hall,open);
    if(nearSeat>.001){
      // Project the reflected ray to the floor. Below the arms and at
      // the sides of the splat it hits wood or stone before the runner.
      // Without this correction the central probe paints red across
      // every downward-facing brass lip in the apse.
      float depth=(P.y-${taijiPlan.top})/max(.015,-R.y);
      vec2 hit=P.xz+depth*R.xz;
      float rug=smoothstep(-25.997,-24.716,hit.y)*(1.-smoothstep(1.417,2.531,abs(hit.x)));
      float wood=1.-smoothstep(.927,1.526,length((hit-vec2(0.,-26.946))*vec2(.647,1.24)));
      vec3 floor=mix(vec3(.191,.147,.108),vec3(.089,.048,.032),wood);
      floor=mix(floor,vec3(.264,.058,.036),rug);
      env=mix(env,floor,nearSeat*smoothstep(.018,.319,-R.y)*.814);
    }
    float gloss=(1.-.872*rough*rough)*(1.-weak*.611);
    float stone=marble*(1.-metal);
    float grazing=mix(.508,.387,stone)*(1.-.612*rough*rough*stone);
    vec3 coat=mix(f0,vec3(1.),edge*grazing*(1.-.751*metal));
    vec3 c=a*room+env*coat*gloss*(.697+.049*open+.327*nearSeat)*mix(vault,1.,open);
    if(open>.156){
      float trace=metal*open;
      float bounceLight=sat(.392+.565*N.y-.171*N.x);
      float gilt=(mode==71.||mode==72.)?.86:.224;
      c+=f0*trace*vec3(.418,.291,.146)*(.351+.649*bounceLight)*gilt;
      if(mode==71.){
        c*=vec3(1.089,.806,.818);
        float glow=1.-smoothstep(.08,.723,length(vec2(R.x,R.y-.194)));
        c+=mix(vec3(.062,.084,.129),f0*.341,metal)*glow*(.182+.818*edge);
      }
    }
    float spill=windows*(.23+.77*west);
    vec3 window=normalize(vec3(-29.1,6.168,clamp(P.z+3.12,-7.38,30.3))-P);
    vec3 opposite=normalize(vec3(27.1,6.373,clamp(P.z,-7.1,36.2))-P);
    c+=brdf(window,V,N,a,f0,max(.54,rough))*vec3(.508,.419,.316)*spill*vault;
    c+=brdf(opposite,V,N,a,f0,max(.58,rough))*vec3(.098,.154,.246)*windows*vault;
    vec3 portico=normalize(vec3(.13,7.264,56.46)-P);
    c+=brdf(portico,V,N,a,f0,max(.521,rough))*vec3(.263,.386,.577)*gate*(.283+.717*hall);
    vec3 reflected=normalize(vec3(.363,8.4,-22.912)-P);
    float glow=(.047+.214*back)*apse+.558*nearSeat;
    c+=brdf(reflected,V,N,a,f0,max(.394,rough))*vec3(1.,.688,.351)*glow*(1.-.646*dais);
    if(apse>.0){
      float glint=(1.-smoothstep(2.016,5.346,ax))*(1.-smoothstep(1.,5.421,abs(P.z+27.126)));
      float fan=glint*smoothstep(4.272,8.346,P.y);
      c+=f0*vec3(.578,.392,.194)*(.129*glint+.614*fan)*(.216+.784*sat(.39+.537*N.z+.381*N.y));
      if(nearSeat>.001){
        // The rim sees the silk-lined grille. Only a narrow part of
        // polished metal reflects it towards the nave at any one angle.
        float width=.114+.543*rough;
        vec3 grille=normalize(vec3(.0,9.341,-30.31)-P);
        float frame=1.-smoothstep(width*.14,width*2.73,length(R-grille));
        float slit=1.-smoothstep(.13*width,.629*width,abs(R.x+.106));
        float occ=smoothstep(.069,.896,skyAccess);
        // The matte silk scatters the window. Only the gold weft catches
        // a distinct reflection, even when the eye grazes the cushion.
        if(seatSilk)frame*=.082+.738*smoothstep(.013,.222,metal);
        c+=f0*nearSeat*frame*(.513+.953*slit)*vec3(2.272,1.862,1.327)*(.182+.818*occ);
        vec3 crossRay=normalize(vec3(-5.649,6.436,-22.447)-P);
        c+=brdf(crossRay,V,N,a,f0,max(.287,rough))*vec3(.168,.235,.36)*nearSeat;
        if(mode==${m.nephrite}.){
          float soak=.31+.69*sat(dot(N,grille)*.5+.5);
          c+=sqrt(base)*vec3(.121,.187,.153)*soak*(.242+.758*occ);
        }
        if(seatSilk){
          float nap=1.-sat(dot(N,V));
          c+=sqrt(base)*vec3(.117,.063,.061)*nap*nap*(.193+.807*occ);
          if(mode==${m.velvet}.)c+=base*vec3(.371,.261,.176)*occ;
        }
        // A small reflection of the high eastern opening travels across
        // the polish with the viewer. It is lost on worn and dull faces.
        vec3 highPane=normalize(vec3(3.14,8.326,-21.143)-P);
        float pane=length((R-highPane)*vec3(1.83,.756,1.));
        float mark=1.-smoothstep(.017,.153+rough*.409,pane);
        c+=mark*nearSeat*occ*(1.-smoothstep(.218,.58,rough))*f0*vec3(2.18,2.22,2.32);
      }
    }
    if(mode==53.||mode==73.){
      float backlight=gate*hall+.55*spill+.363*open;
      float hem=abs(dot(N,V));
      float spread=.578+.422*hem;
      c+=base*vec3(.367,.238,.182)*(.167+backlight)*spread*(1.-metal);
      c+=sqrt(base)*vec3(.039,.012,.013)*(1.-hem)*(.38+backlight);
    }
    float wings=interior*(1.-smoothstep(.41,3.693,abs(P.z+9.247)))*smoothstep(3.77,6.799,ax);
    if(wings>.001){
      vec3 softbox=normalize(vec3(-1.71,10.231,.336)-P);
      c+=wings*vec3(.818,.584,.367)*(.197*f0+.624*brdf(softbox,V,N,a,f0,max(.447,rough)));
    }
    if(mode==42.){
      float body=.249+.312*sat(dot(N,-window))+.232*edge;
      c+=base*vec3(.674,.968,.832)*body*(.266*windows+.294*west+.372*open+.28*nearSeat+.407*wings);
    }
    if(mode==64.){
      float sheen=1.-sat(dot(N,V));
      c+=base*vec3(.182,.103,.071)*(.32+.68*sheen)*(.73+.42*gate+.61*nearSeat);
      c+=sqrt(base)*vec3(.044,.031,.028)*sheen*sheen*(.87+.92*gate);
    }
    if(P.y>-.12&&P.y<6.83&&P.z<63.&&P.z> -14.&&ax<17.){
      vec4 lamp=texture(lanterns,(P+vec3(16.8,1.2,7.2))/vec3(33.6,8.4,70.8));
      if(lamp.a>.001){
        vec3 L=normalize(lamp.rgb-vec3(128./255.)+vec3(.0,.0001,.0));
        vec3 lit=brdf(L,V,N,a,f0,max(.424,rough))+.136*a+.037*f0;
        c+=vec3(2.648,1.384,.427)*lit*lamp.a;
      }
    }
    c*=ao*joint;
    // The cross light, vertical shaft and terrace are sampled in metres,
    // with fixed penumbrae. No light is switched off while the eye moves.
    if(P.z<60.1&&P.z> -12.42&&P.y<16.25&&ax<43.){
      float openBay=windows+.614*gate+.413*balcony;
      float penumbra=.00128+.00082*smoothstep(-13.,10.,P.x);
      float sun=visibility(moonMap,moonSpace,P+N*.057,penumbra);
      float cut=1.-smoothstep(2.32,15.29,P.x);
      float fog=.427+.573*west;
      float floorLight=sun*min(1.,openBay)*(.133+.867*cut)*(.762+.238*fog);
      if(mode==53.)floorLight*=.413;
      c+=brdf(moonLight,V,N,a,f0,max(.383,rough))*vec3(4.48,3.739,2.757)*floorLight;
    }
    // The chamber's light ends at the silk lining of its roof lantern.
    if(P.z< -12.28&&P.z> -30.91&&P.y>-.06&&P.y<${taijiPlan.lantern.top}&&ax<8.429){
      vec3 key=normalize(keyLight-P);
      float light=visibility(keyMap,keySpace,P+N*.027,.00136);
      float ray=1.-smoothstep(1.196,3.591,abs(P.x+.0443*(P.y-4.)));
      ray*=1.-smoothstep(2.231,6.544,abs(P.z+24.683-.1785*(P.y-4.)));
      float skirt=smoothstep(3.72,4.757,P.y);
      float density=(.691+.309*skirt)*(1.-.397*dais);
      if(seatSilk)density*=.519;
      if(mode==${m.lamp}.)density*=.372;
      if(mode==64.)density=1.081;
      // Diffuse light from the deep roof well reaches beyond the hard
      // shaft. Fade it across the landing and into the first folds below.
      if(P.y<3.811){
        float cone=1.-smoothstep(.137,1.043,length(vec2(P.x/3.917,(P.z+23.962)/6.154)));
        float reach=cone*(1.-smoothstep(3.718,3.809,P.y))*sat(.31+.69*N.y);
        vec3 velvet=mode==64.?sqrt(base)*vec3(.316,.433,.364):vec3(.0);
        c+=(a*vec3(1.981,1.727,1.376)+velvet)*reach*ao*joint;
      }
      float cover=mix(1.,.333+.667*ao,dais);
      c+=brdf(key,V,N,a,f0,max(.358,rough))*vec3(3.867,2.994,1.74)*light*ray*density*cover*(.148+.852*joint);
    }
    if(P.z>50.12||ax>28.42||P.y>16.){
      vec3 sun=normalize(vec3(-.86,.682,.387));
      float court=visibility(courtShadow,courtSpace,P+N*.081,.00113);
      // A broken shaft strikes the stair diagonally. Its penumbra
      // widens towards the distant towers and the shaded side of the court.
      float rippled=n(P.xz*.096+n(P.xz*.338)*.511)-.5;
      float cloud=smoothstep(-1.12,1.01,5.544+.143*P.x+P.y+1.321*rippled);
      float chink=smoothstep(.21,.563,rippled+.22*sin(P.z*.163+.021*P.x));
      float clear=.041+.958*sat(cloud+.127*rippled+.314*chink);
      float siding=smoothstep(15.,21.,P.y)*smoothstep(42.,46.,P.z);
      float lit=max(outsideWall,max(max(smoothstep(54.37,60.18,P.z),balcony),siding))*court*clear;
      // Only the stair and the porch fit the court shadow camera. The
      // closed upper floors have a deep reveal under each overhang.
      float highBay=max(smoothstep(25.94,32.14,P.y),
        smoothstep(35.3,43.2,ax)*(1.-smoothstep(-11.73,-4.26,P.z)));
      float soffit=(1.-smoothstep(.11,.77,N.y))*(1.-.677*metal);
      lit*=1.-.729*highBay*soffit;
      lit*=1.-.857*smoothstep(204.,208.,P.z)*(1.-smoothstep(-1.262,1.372,P.y));
      if(mode==75.)lit*=.267;
      c+=brdf(sun,V,N,a,f0,max(.413,rough))*vec3(2.414,1.78,1.112)*lit;
      float north=smoothstep(-.17,.71,N.z);
      c+=north*a*vec3(.091,.077,.073)*sat(.58*outsideWall+.714*siding);
      if(mode==72.){
        // Diffuse return from the red paving in the last courses and the
        // cool flank of the open court. Keep the leading edges readable.
        float bottom=smoothstep(98.57,102.23,P.z);
        float flank=1.-smoothstep(-8.38,-4.74,P.y);
        c+=a*(vec3(.043,.117,.219)*flank+vec3(.361,.172,.116)*bottom)*sat(.21+.79*N.z);
      }
    }
    return c;
  }
  vec3 haze(vec3 c,float dist,float emitter){
    float outside=max(smoothstep(54.,84.,P.z),smoothstep(31.,54.,abs(P.x)));
    float high=smoothstep(14.,42.,P.y);
    outside=max(outside,high);
    float city=smoothstep(67.,198.,dist);
    float down=1.-smoothstep(-51.,-14.,P.y);
    float depth=smoothstep(88.,387.,dist);
    float shelf=0.;
    if(P.y< -11.2){
      vec2 uv=vec2(P.x*.0184+P.z*.0071,P.z*.0389-P.x*.0096);
      float warp=fBm(uv+P.y*.0177);
      float foam=fBm(uv*vec2(1.512,2.184)+warp*1.836);
      float bank=smoothstep(5.,63.,P.z);
      float altitude=P.y-(foam-.487)*17.4-(warp-.469)*17.1;
      shelf=1.-smoothstep(-52.+9.*bank,-30.+10.*bank,altitude);
      shelf=max(shelf,1.-smoothstep(-50.,-42.,P.y));
      if(mode==74.||mode==75.)c*=vec3(1.571,1.163,1.017)*(.614+.867*warp);
    }
    float cloud=max(shelf,max(down*.202,city*outside*.227));
    float density=mix(.0037,.00182,outside)+.00311*cloud;
    float trans=exp(-dist*smoothstep(1.842,17.4,dist)*density);
    trans*=1.-max(.956*shelf,.749*depth*depth);
    vec3 air=mix(vec3(.051,.071,.107),vec3(.056,.089,.143),outside);
    air=mix(air,horizon,.427*cloud+.549*depth);
    vec3 outHaze=mix(air,c,pow(trans,1.-.28*emitter));
    float horizonBlend=smoothstep(265.,409.,dist);
    return mix(outHaze,horizon,horizonBlend);
  }
`;
}

// The masonry and standards in the reflection use the same light as the
// scene. A second, refracted coordinate measures depth at the two banks.
const taijiPool=`
  vec2 pool=P.xz-vec2(0.,109.38);
  vec2 ray=refract(-v/dist,normalize(vec3(waves.x*.34,1.,waves.y*.34)),.752).xz;
  float r0=length(pool);
  float nearEdge=max(0.,min(r0-26.481,33.761-r0));
  float deep=smoothstep(.04,1.58,nearEdge);
  vec2 bed=pool+ray*(.49+.69*deep);
  float field=fBm(bed*1.1+k*.938);
  float line=abs(field-.51+.14*b-.057*a);
  float glimmer=1.-smoothstep(.0,.034,line);
  float rim=1.-smoothstep(.011,.081,nearEdge+.024*crosswind);
  float boundary=1.-smoothstep(.128,.526,nearEdge);
  float under=smoothstep(6.831,7.672,abs(P.x));
  vec3 teal=mix(vec3(.026,.174,.148),vec3(.006,.078,.099),deep);
  vec3 absorption=teal*(.703+.434*field+.239*glimmer+.199*crosswind);
  absorption*=1.-.52*boundary;
  vec3 sheenColor=max(vec3(.004),spec)*vec3(.893,1.03,1.047);
  float edge=smoothstep(.01,.074,min(min(uv.y,uv.x),min(1.-uv.y,1.-uv.x)));
  sheenColor=mix(vec3(.116,.224,.36),sheenColor,edge);
  float reflectionWeight=clamp(.104+.768*fresnel+.224*waves.y+.062*boundary,.046,.936);
  outColor=mix(absorption,sheenColor,reflectionWeight)+vec3(.07,.137,.121)*rim;
  outColor*=.354+.646*under;
  outColor+=vec3(.371,.398,.347)*sheen;
`;

function taijiLight(T){
  const moonDir=[-1,.307,.236];
  const ortho=(w,h,eye,target,size)=>[new T.OrthographicCamera(-w,w,h,-h,.6,291),eye,target,size];
  const environment={footings:{value:null},lanterns:{value:null},vapour:{value:null}};
  return {
    title:'太極宮',moonDir,environment,
    moon:ortho(49.44,27.67,[-94,34.858,45.684],[0,6,23.5],2048),
    key:ortho(10.231,15.93,[-1.24,32,-21],[0,4,-26],1024),
    court:ortho(79.1,62.3,[-103.2,81.84,135.44],[0,0,89],2048),
    sky:taijiSky,skyline:'',horizon:'.099,.172,.303',
    uniforms:{reflectionLevel:{value:-105}},declarations:'uniform float reflectionLevel;',
    shade:taijiShade(),air:taijiAir(),surfaceVariants:taijiSurfaces(),surfaceAlpha:'coverage',
    // Shader threshold lies just below the pool. The mirror itself is
    // placed on the exact waterline when installing the circular ground.
    groundGeometry:new T.RingGeometry(taijiCourt.island-.156,taijiCourt.basin+.522,288,1),
    waterY:-11,waterShadow:'1.',waterSurface:taijiPool,waterFog:'48.,214.',
    reach:228,stockCoordinates:true,contactAtlas:true,depthVertices:160,
    probes:['taiji','taijiSeat'],probeBlend:'1.-smoothstep(-23.2,-2.39,P.z)',
    ornament:taijiInlay,extraFinishes:[courtFields,marketFields],
    focus:(i,pos)=>pos.z< -20.?(i===2?Math.max(1.38,-taijiPlan.throne+pos.z+.261):6.3):
      pos.z<0.?11.374:pos.z>64.?29.7:18.471,
    aperture:'(focal<9.?.0046:.00287)',
    scatter:'local.g*vec3(.537,.414,.284)+local.b*vec3(.722,.487,.271)+local.a*vec3(.323,.395,.556)',
    compose:'c=clamp(mix(vec3(luminance(c)),c,.917)*vec3(1.018,.998,.992)-vec3(.012,.011,.008),0.,1.);'
  };
}
