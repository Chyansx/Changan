// A shaft through the slotted crown and a second, warmer light through
// the high windows. Opaque screens and every individual sash cast shadows.
function omenLight(T){
  const moonDir=[-.252,1,.106],side=[1,.472,-.613];
  const sun=(dir,span,resolution)=>[new T.OrthographicCamera(-span,span,span,-span,.5,91),
    [44*dir[0],44*dir[1]+5.6,44*dir[2]],[0,5.6,0],resolution];
  const environment={vapour:{value:null}};
  const sky=`
    vec2 uv=d.xz*4.2/(.339+abs(d.y));
    float soft=fBm(uv+.82*fBm(uv*2.46));
    float east=smoothstep(-.39,.86,d.x);
    float clouds=smoothstep(.281,.68,soft+.12*n(uv*5.7));
    vec3 sky=mix(vec3(.617,.817,1.473),vec3(.173,.332,.691),smoothstep(.077,.651,d.y));
    sky+=vec3(1.653,1.574,1.423)*clouds;
    sky+=vec3(3.47,2.92,2.36)*east*(1.-smoothstep(.23,.66,d.y));
    sky+=vec3(6.63,5.616,4.612)*exp(-6.1*distance(d,normalize(vec3(.64,.243,-.828))));
    sky+=vec3(2.772,2.812,3.082)*exp(-6.16*r);
    sky*=mix(vec3(.524,.553,.662),vec3(1.),smoothstep(-.713,-.043,d.x));
  `;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform sampler2D vapour;
    uniform vec3 moonLight;
${interiorMist}
    // Steam issuing from the side spindle is much narrower than the
    // ground vapour. Its broken edges stay fixed in the room on a pan.
    float plume(vec3 eye,vec3 dir,float dist){
      vec3 lead=vec3(-2.816,3.54,2.994);
      float t=clamp(dot(lead-eye,dir),0.,dist);
      vec3 q=eye+t*dir-lead;
      if(dot(q,q)>6.32)return 0.;
      vec2 uv=vec2(q.x-q.y*.23+q.z*.379,q.y+q.z*.511);
      float swell=textureLod(vapour,uv*.038+vec2(.224,.387),0.).r-.5;
      float w=textureLod(vapour,uv*.107+swell*.009,0.).r;
      float motes=textureLod(vapour,uv*.29+.051*w,0.).r;
      float fog=smoothstep(.151,.912,.044+.613*w+.373*motes+.584*swell);
      vec3 curl=vec3(.008,.177,.174)*swell;
      float cloud=wisp(eye+curl,dir,dist,lead-vec3(.217,-.152,0.),vec3(.477,.168,.341),vec2(.51,.156));
      float thread=wisp(eye+.784*curl,dir,dist,lead+vec3(.181,-.061,-.038),vec3(.509,.082,.242),vec2(.232,-.162));
      float tip=wisp(eye+.276*curl,dir,dist,lead+vec3(.728,-.115,-.122),vec3(.231,.068,.146),vec2(-.074,.261));
      return fog*(2.872*cloud+2.274*thread+3.316*tip);
    }
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz,dir=mat3(observer)*normalize(p);
      float dist=min(length(p),40.);
      float dt=dist/14.;
      vec3 stepV=dir*dt,q=eye+jitter*stepV;
      vec3 uv=(moonSpace*vec4(q,1.)).xyz,du=(moonSpace*vec4(stepV,0.)).xyz;
      vec3 ray=(keySpace*vec4(q,1.)).xyz,dr=(keySpace*vec4(stepV,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<14;j++){
        float range=length(q.xz);
        float inside=1.-smoothstep(16.3,19.45,range);
        float crown=length(q.xz+moonLight.xz*(15.1-q.y));
        float side=textureLod(keyMap,ray,0.);
        float lane=smoothstep(4.721,7.946,crown)*(1.-smoothstep(9.78,11.47,crown));
        float top=textureLod(moonMap,uv,0.);
        float east=smoothstep(-2.427,11.589,q.x);
        float canopy=smoothstep(.82,4.2,q.y)*(1.-smoothstep(11.71,15.3,q.y));
        energy.x+=lane*inside*canopy*(.193+.807*top);
        energy.y+=inside*(.093+.907*east)*(.791*side+.169*east*canopy);
        float layer=1.-smoothstep(.06,1.279,abs(q.y-1.382));
        float floorMist=1.-smoothstep(2.52,6.39,q.z);
        energy.z+=layer*inside*(.136+.414*side+.123*top+.117*east)*floorMist;
        q+=stepV;uv+=du;ray+=dr;
      }
      energy*=dt*vec3(.024,.036,.031);
      // Narrow vapour above the counterweights opens into a second,
      // lower curl behind the rail. Each terminates at the first solid.
      if(min(eye.y,eye.y+dir.y*dist)<4.962){
        energy.z+=plume(eye,dir,dist);
        energy.z+=.253*wisp(eye,dir,dist,vec3(-1.418,2.735,3.289),vec3(.726,.134,.296),vec2(.495,-.541));
        energy.z+=.277*wisp(eye,dir,dist,vec3(-.931,2.457,3.483),vec3(.384,.145,.314),vec2(.787,-.24));
        energy.z+=.431*wisp(eye,dir,dist,vec3(4.413,1.352,.816),vec3(2.31,.373,1.244),vec2(.098,.473));
        energy.z+=.272*wisp(eye,dir,dist,vec3(-4.833,1.67,1.997),vec3(2.798,.221,1.394),vec2(.081,-.441));
        energy.z+=.357*wisp(eye,dir,dist,vec3(1.363,1.278,3.29),vec3(3.58,.126,1.176),vec2(-.061,.167));
      }
      return clamp(energy,0.,1.);
    }
  `;
  const shade=`
    vec3 innerReflection(vec3 R,float rough,float polish){
      // Project the high windows onto the reflected sight line. The low
      // frequency part comes from two probes within the actual timberwork.
      float u=dot(R.xz,R.xz)+.0001,b=dot(R.xz,P.xz);
      float t=(sqrt(max(.0,b*b+u*(380.4-dot(P.xz,P.xz))))-b)/u;
      vec3 shell=P+R*t;
      float strip=abs(sin(16.*atan(shell.x,shell.z)-1.34));
      float bars=smoothstep(.062,.316+rough*.12,strip);
      float band=1.-smoothstep(1.849,2.498+1.143*rough,abs(shell.y-9.782));
      float east=smoothstep(-14.,12.8,shell.x);
      vec3 env=mix(vec3(.036,.029,.024),vec3(.047,.056,.067),.5+.5*R.y);
      env+=vec3(1.13,1.189,1.237)*band*(.148+.852*bars)*(.43+1.87*east);
      float ring=length(P.xz+R.xz*(15.25-P.y)/max(.018,R.y));
      float top=smoothstep(.18,.49,R.y)*(1.-smoothstep(1.673,2.77+1.388*rough,abs(ring-8.139)));
      env+=vec3(2.122,2.389,2.858)*top;
      env+=vec3(2.767,2.32,1.648)*pow(sat(dot(R,normalize(vec3(1.,.421,-.528)))),23.);
      return surroundings(env,R,rough,.452*polish);
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      // Broaden glints when a bevel falls below one screen pixel.
      vec3 dx=dFdx(N),dy=dFdy(N);
      float variance=min(.056,.044*(dot(dx,dx)+dot(dy,dy)));
      rough=sqrt(rough*rough+variance);
      vec3 R=reflect(-V,N),a=base*(1.-.935*metal),f0=mix(vec3(.041),base,metal);
      vec3 east=normalize(keyLight-vec3(0.,5.6,0.));
      vec3 pos=P+N*.021;
      float range=length(P.xz);
      float inside=1.-smoothstep(10.,17.92,range);
      float cove=length(P.xz+moonLight.xz*(15.2-P.y));
      float t=1.-smoothstep(1.943,2.587,abs(cove-8.15));
      float top=t>0.?visibility(moonMap,moonSpace,pos,.00123)*t:0.;
      float key=visibility(keyMap,keySpace,pos,.00129);
      float upper=smoothstep(1.661,8.26,P.y);
      float glazing=smoothstep(-6.5,9.912,P.x);
      float window=smoothstep(4.15,9.89,P.y)*smoothstep(10.4,17.52,range);
      float aisle=smoothstep(5.663,11.139,P.z);
      float back=1.-smoothstep(-11.52,1.831,P.z);
      float high=smoothstep(-.51,.843,N.y);
      float shadow=.283+.717*smoothstep(.021,.771,skyAccess);
      float local=mix(.24,.519,inside)*(.755+.421*glazing)+.082*upper+.163*window;
      local*=1.-.387*aisle*(1.-.528*upper);
      vec3 ambient=mix(vec3(.234,.184,.156),vec3(.308,.364,.457),high);
      vec3 env=innerReflection(R,rough,polish);
      float edge=fifth(1.-sat(dot(N,V)));
      float reflection=.59*local+.207*key+.138*top+.152*window;
      vec3 result=(a*ambient*local+env*mix(f0,vec3(1.),edge*.808)*reflection)*shadow;
      if(key>0.)result+=brdf(east,V,N,a,f0,rough)*vec3(2.258,2.042,1.812)*key;
      if(top>0.)result+=brdf(moonLight,V,N,a,f0,rough)*vec3(1.261,1.57,1.914)*top;
      // Several diffuse sky returns are much wider than the hard sun.
      // The hem of the upper gallery masks the low part of each opening.
      vec3 skylight=normalize(vec3(11.612,10.317,-11.514)-P);
      vec3 ambientSpec=f0*shadow;
      vec3 bounced=brdf(skylight,V,N,a,ambientSpec,max(.348,rough));
      result+=bounced*vec3(.432,.471,.506)*(.312+.496*glazing+.628*window)*shadow;
      vec3 facing=normalize(vec3(-2.19,9.782,14.287)-P);
      result+=brdf(facing,V,N,a,ambientSpec,max(.426,rough))*vec3(.356,.294,.235)*local*shadow;
      // Return from the broad pale wall under the southern windows.
      // The lower machinery catches the return along its edges, while
      // the unpolished apron shows a much wider, dimmer reflection.
      float gate=1.-smoothstep(3.911,8.526,range);
      float desk=(1.-smoothstep(1.29,3.017,length(P.xz-vec2(-4.87,8.761))))*
        (1.-smoothstep(3.41,4.706,P.y));
      float pool=.184*gate+.407*desk;
      float edgeLight=smoothstep(-.346,.989,N.z+.639*N.x);
      vec3 returnLight=mix(vec3(.762,.693,.618),vec3(.769,.781,.817),desk);
      result+=returnLight*pool*(.214+.786*edgeLight)*shadow*(a+.491*f0);
      result+=returnLight*pool*shadow*env*f0*.349;
      result+=vec3(.064,.072,.087)*(.123+gate+desk)*shadow*(a+.252*f0);
      // Window returns seen on the front of the seal and the ends of
      // the turned parts. The lintel shades the gap above the wheel.
      if(gate+desk>.01&&metal>.32){
        vec3 windowDir=normalize(vec3(12.11,10.41,11.56)-P);
        float aim=smoothstep(-.46,.71,N.z);
        float shaft=smoothstep(5.681,6.975,P.y)*(1.-smoothstep(7.523,7.779,P.y));
        float neck=shaft*(1.-smoothstep(.538,1.245,abs(P.x-.092)))*smoothstep(3.641,4.274,P.z);
        float reach=(.254*gate+.166*desk+.431*neck)*(.491+.509*aim);
        vec3 warm=brdf(windowDir,V,N,a,f0,max(.281,rough))*vec3(1.055,.982,.891);
        vec3 cool=brdf(normalize(vec3(-12.78,8.838,10.23)-P),V,N,a,f0,max(.389,rough));
        result+=reach*(warm+cool*vec3(.374,.408,.483)+.188*f0)*shadow;
        result+=neck*f0*vec3(.106,.107,.084)*shadow*(.437+.563*aim);
      }
      if(mode==54.){
        // Broad daylight reaches the chased ground through the open vanes.
        result+=base*vec3(.289,.318,.366)*(.468+.532*shadow);
      }
      if(mode==51.)result+=vec3(.024,.016,.011)*(.473+.527*high)*shadow;
      float clearSky=(.113+.351*glazing)*smoothstep(.03,5.423,range);
      float frontShade=1.-smoothstep(6.047,11.716,P.z);
      vec3 bounce=vec3(.227,.231,.251)*clearSky+vec3(.094,.12,.154)*back;
      result+=bounce*(a+f0*.471)*shadow*(.299+.701*frontShade);
      float foundation=(1.-smoothstep(1.071,2.113,P.y))*frontShade*inside;
      result+=vec3(.096,.107,.129)*foundation*(a+.814*f0)*shadow;
      if(P.y<2.43&&P.z>5.46){
        float steps=1.-smoothstep(.733,1.17,abs(abs(P.x)-3.461));
        result+=vec3(.125,.13,.152)*(a+.317*f0)*steps*shadow;
      }
      if(mode==3.||mode==41.||mode==55.)result+=vec3(.077,.146,.153)*gate*shadow*base;
      if(mode==48.){
        // Chalk returns light to the deep flutes on the wall of the drum.
        float rim=.058+.463*smoothstep(-.48,.51,dot(N,skylight));
        result+=a*vec3(.329,.408,.467)*rim*shadow*(.384+.616*glazing);
        float sideShade=abs(dot(normalize(P.xz+vec2(0.,2.2)),N.xz));
        result*=.53+.47*smoothstep(.152,.905,sideShade);
      }
      if(P.z>6.1&&P.y<5.37){
        vec3 lamp=(P.x<0.?vec3(-7.186,2.897,8.541):vec3(5.561,2.897,8.484))-P;
        result+=brdf(normalize(lamp),V,N,a,f0,max(.347,rough))*vec3(.511,.212,.081)*falloff(3.1*lamp);
      }
      float foot=mode==46.?1.:.694+.306*smoothstep(.022,1.12,P.y);
      float shade=1.-.539*smoothstep(7.893,8.483,abs(P.x))*smoothstep(6.87,9.708,P.z)*
        smoothstep(4.511,5.63,P.y)*(1.-smoothstep(7.87,8.281,P.y));
      return result*foot*shade;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float zone=smoothstep(10.483,25.438,dist);
      float thickness=zone*max(0.,dist-8.)*(.011+.009*smoothstep(2.1,14.,-P.z));
      float y=smoothstep(1.732,12.,P.y);
      vec3 fog=mix(vec3(.247,.248,.283),vec3(.167,.184,.259),y);
      return mix(fog,c,exp(-thickness*(1.-.371*emitter)));
    }
    vec3 floorImage(vec3 base,vec3 N,vec3 V){
      float sun=textureLod(moonMap,(moonSpace*vec4(P+.026*N,1.)).xyz,0.);
      float side=textureLod(keyMap,(keySpace*vec4(P+.027*N,1.)).xyz,0.);
      float lambert=sun*sat(dot(N,moonLight));
      vec3 env=textureLod(roomLight,reflect(-V,N),2.2).rgb;
      vec3 c=base*(.119+.23*lambert+.313*side+.387*env*env);
      if(mode==23.||mode==42.)c+=base;
      return c*(.316+.684*skyAccess);
    }
  `;
  // The rubbed edges are bright, while a thin oxide sits in low areas.
  // The side plates carry an engraved fillet, and the graduated marks
  // run around the turned rims, independent of the camera and screen.
  const metalSurface=`if(mode==39.||mode==40.||mode==52.||mode==53.){
          bool steel=mode==40.;
          bool onShell=mode==52.;
          vec2 brush=onShell?vec2(st.x*2.71,st.y*.166):vec2(P.x+.672*P.z,P.y-.317*P.z);
          vec4 bronze=texture(buildingMaps,vec3(q*1.577,BRASS))-.502;
          vec4 patina=texture(buildingMaps,vec3(q*.673,5.))-.502;
          float chafe=n(brush*vec2(24.,521.)+patina.r*.821+small*1.352);
          float rubbed=smoothstep(.432,.879,base.r+.281*bronze.r-.121*hollows);
          float worn=smoothstep(.148,.492,patina.g-.371*patina.r+.135*hollows+.111*age);
          float cut=0.,lip=0.;
          if(onShell){
            float along=st.x*5.19+.053;
            float across=abs(st.y-.526);
            float width=clamp(fwidth(across),.004,.16);
            float groove=min(abs(across-.231),abs(across-.173));
            float key=abs(fract(along)-.5)+.613*across;
            float seam=1.-smoothstep(.009,.026+width,abs(key-.169));
            cut=1.-smoothstep(.009,.024+width,groove);
            cut=max(cut,seam*.665)*(1.-smoothstep(.035,.15,width));
            lip=smoothstep(.296,.452,across);
            chafe=mix(chafe,n(vec2(st.x*10.2,st.y*98.)+small),.591);
          }
          if(mode==53.){
            float hash=lampRib(st.x*80.,.053);
            float tick=lampRib(st.x*20.,.027);
            float high=smoothstep(.464,.581,st.y);
            float run=1.-smoothstep(.697,.772,st.y);
            cut=high*(.75*hash*run+tick*.682);
            lip=(1.-smoothstep(.019,.066,abs(st.y-.728)))*.81;
          }
          float burnish=clamp(rubbed+.45*lip,0.,1.);
          float pitShade=clamp(.772+chafe*.141+.128*small+.096*pit+.052*age+
            .666*bronze.r+.447*patina.r+.154*lip-.61*cut,.176,1.38);
          base*=pitShade;
          base=mix(base,vec3(.043,.085,.078),worn*(.082+.152*hollows+.094*age));
          rough=(steel?.394:.344)+.263*bronze.g+.168*patina.g+.078*age
            +.083*worn-.09*burnish+.063*(chafe-.5)+.158*cut;
          metal=(steel?.788:.931)-worn*.104-.091*cut;
          relief=.000061*chafe+.000183*bronze.r+.000101*patina.r-.000172*worn
            -.00017*cut+.000095*lip;
        }`;
  const customSurface=`
        if(cameraPosition.y<0.){
          surfaceColor=vec4(haze(floorImage(base,nn,V),dist,0.),1.);
          return;
        }
${yuhengAge}
        if(mode==3.){
          float row=floor(st.y),channel=floor(st.x+.5);
          float pan=cos(st.x*2.*PI)*(1.-smoothstep(.19,.51,fwidth(st.x)));
          float joint=lampRib(st.y,.036);
          float pool=n(vec2(channel,row)+.08);
          float glaze=.628+.412*pool+.25*small+.125*pan;
          base*=glaze*(1.-.484*joint);
          base=mix(base,vec3(.087,.176,.184),.282*age);
          rough=.247+.136*streak+.195*joint+.101*age;metal=.174;
          relief=.000509*streak-.00197*joint;
        }else if(mode==5.){
          float tooth=wovenSilk(st*vec2(116.,187.));
          rough=.794;relief=.000343*tooth;
          glow=base*(.431+.059*tooth);
        }else if(mode==23.){
          vec3 core=mix(vec3(1.,.265,.031),vec3(1.,.872,.584),1.-smoothstep(.084,.643,st.y));
          glow=core*5.693;lit=false;
        }else ${yuhengSurfaces(true,metalSurface)}else if(mode==46.){
          finishLayer=STONE;
          vec2 tile=P.xz*vec2(.652,.829);
          tile.x+=.5*mod(floor(tile.y),2.);
          vec2 joint=abs(fract(tile+.5)-.5);
          float pixel=clamp(.483*length(fwidth(P.xz)),.002,.073);
          float gap=1.-smoothstep(.002,.009+pixel,min(joint.x,joint.y));
          float stone=n(floor(tile)+.032);
          float ring=length(P.xz+vec2(0.,2.2));
          float roll=abs(ring-2.661);
          float hem=min(abs(abs(P.x)-7.986),abs(abs(P.x)-3.461));
          float border=1.-smoothstep(.071,.091+pixel,roll);
          float trace=min(abs(roll-.156),abs(hem-.436));
          float trim=1.-smoothstep(.006,.018+pixel,trace);
          float vein=fBm(P.xz*2.618+small*.81);
          float stain=1.-smoothstep(.003,.051,abs(vein-.621));
          base*=.738+.791*stone+.329*stain+.33*pit;
          base=mix(base,vec3(.052,.067,.073),border);
          base=mix(base,vec3(.69,.38,.151),trim);
          base*=1.-gap*.539;
          vec2 delta=vec2(abs(P.x-.092),P.z-2.604);
          float seat=length(vec2(min(abs(delta.x-1.42),abs(delta.x-2.825)),delta.y));
          float root=min(min(seat-.376,ring-1.61),min(8.49-abs(P.x),6.186-P.z));
          base*=.37+.63*smoothstep(-.047,.484,root);
          relief=.000367*stain+.000536*vein-.00129*gap;
          rough=.389+.181*stone+.093*gap-.12*trim;metal=.089+.673*trim;
        }else if(mode==47.){
          // Cartesian UVs keep the arcs smooth all the way to the bottom.
          // Several sizes of the shell share one inlaid, crossing design.
          float radius=length(st);
          vec2 uv=st;
          uv.x*=sin(31.6*panelSize.x)>.0?1.:-1.;
          float width=clamp(length(fwidth(st))*.54,.007,.25);
          float lip=abs(radius-.914);
          float curl=length(uv-vec2(-.385,.059))-.421;
          float scallop=length(uv-vec2(.324,1.012))-.569;
          float shortArc=abs(length(uv-vec2(.474,.163))-.496);
          float chord=min(abs(curl),abs(scallop));
          chord=min(chord,max(shortArc,max(-curl,-scallop)));
          float arch=1.-smoothstep(.012,.031+width,min(lip,chord));
          float rim=1.-smoothstep(.009,.033+width,1.-radius);
          base=mix(vec3(.019,.031,.043),vec3(.138,.243,.268),arch);
          base=mix(base,vec3(.274,.19,.113),rim)*(.71+.544*small+.126*pit);
          metal=.361+.34*rim;rough=.422-.121*arch;
          relief=.00038*streak+.00113*arch;
        }else if(mode==49.){
          float slat=lampRib(st.y*panelSize.y*12.2,.071);
          float braid=lampRib(st.x*6.+.187,.032);
          float fibres=n(st*vec2(12.,243.)+small*.544);
          float straw=.768+.297*fibres+.127*pit-.473*slat-.332*braid;
          base*=straw;
          glow=base*(.058+.34*smoothstep(7.27,12.18,P.y))*(.396+.629*smoothstep(-11.78,8.317,P.x));
          rough=.738;relief=.000347*streak-.00119*slat+.000958*braid;
        }else if(mode==50.){
          vec3 sigil=texture(ornament,st).rgb;
          float yarn=wovenSilk(st*vec2(177.,1028.));
          float weft=n(st*vec2(21.,561.)+.412*small);
          float hem=1.-smoothstep(.014,.024,min(st.x,1.-st.x));
          base*=.7+.187*weft+.262*small+.127*yarn+.131*pit;
          base=mix(base,vec3(.149,.073,.031),.725*sigil.r);
          base=mix(base,vec3(.091,.141,.162),.882*sigil.g);
          base*=1.-.836*sigil.b-.151*hem;
          rough=.736+.139*small;metal=.398*sigil.r;
          relief=.000368*yarn+.00031*weft+.001236*sigil.g;
          glow=base*(.02+.147*smoothstep(-1.1,7.891,P.x));
        }else if(mode==54.){
          // Chisel the five recessed fields under the curls. The narrow
          // rings, pointed leaf and border punches fade with distance.
          float r=length(st);
          float angle=atan(st.y,st.x+.000001);
          float a=mod(angle+.048,.4*PI)-.2*PI;
          vec2 c=r*vec2(cos(a),sin(a));
          vec2 l=c;
          l.y=abs(l.y+.015*sin(24.*r));
          float cut=abs(length(l-vec2(.182,-.071))-.138);
          float band=min(abs(r-.148),abs(r-.254));
          float d=min(cut,band);
          if(r>.383){
            vec2 p=vec2(abs(st.x),st.y);
            float arc=abs(length((p-vec2(.013,.071))*vec2(.94,1.))-.466);
            float hook=abs(length(p-vec2(.383,.155))-.049);
            float edge=abs(length(p-vec2(.413,.121))-.063);
            d=min(arc,min(hook,edge));
          }
          float w=clamp(length(fwidth(st))*.48,.0004,.035);
          float arch=1.-smoothstep(.001,.0026+w,d);
          float lip=1.-smoothstep(.0006,.0022+w,abs(d-.005));
          float studs=lampRib(45.*angle/(2.*PI),.113);
          float dots=studs*(1.-smoothstep(.001,.005+w,abs(r-.273)));
          float fade=1.-smoothstep(.003,.014,w);
          float stepUp=fade*(lip+.72*dots),channel=fade*arch;
          vec4 oxide=texture(buildingMaps,vec3(q*1.573,5.))-.502;
          base*=.939+.261*small+.736*oxide.r+.193*pit-.471*channel;
          base=mix(base,vec3(.557,.413,.274),.736*stepUp);
          metal=.387+.254*stepUp;
          relief=.00051*oxide.r+.00054*stepUp-.000459*channel;
          rough=.466+.142*age-.162*stepUp;
        }else if(mode==55.){
          // Diffuse return through the thin edge of a pale stone knob.
          float fog=fBm(q*14.42+1.13*small);
          float cloud=fBm(q*4.05+.777*fog);
          float seam=1.-smoothstep(.011,.053,abs(cloud+.175*fog-.64));
          float rim=fifth(1.-sat(dot(nn,V)));
          float low=1.-smoothstep(.14,.39,st.y);
          base=mix(base,vec3(.36,.294,.189),.168*seam);
          base*=.631+.381*cloud+.284*fog+.084*pit-.168*low;
          rough=.443+.12*cloud-.062*seam;
          relief=.000086*pit-.000111*seam;
          float thin=.086+.092*rim+.051*sat(nn.y);
          glow=base*thin*(.273+.727*skyAccess);
        }else if(mode==51.){
          vec4 hide=texture(buildingMaps,vec3(st*1.938,4.))-.502;
          float scuff=smoothstep(.433,.71,small+.573*hide.r);
          float edge=1.-smoothstep(.017,.053,abs(abs(st.x)-.254));
          float pull=cos(st.x*125.+small*7.)*edge;
          float cut=abs(abs(st.x)-.217+.0013*streak);
          float seam=1.-smoothstep(.002,.005+fwidth(st.x),cut);
          float burnish=1.-smoothstep(.004,.012+fwidth(st.x),abs(cut-.008));
          float wear=n(st*vec2(46.,2.34)+.716*small);
          float px=clamp(fwidth(st.x),.0003,.013);
          float walk=fract(56.*st.y+.149*streak);
          float hole=abs(abs(st.x)-.203+.002*(walk-.5));
          float thread=(1.-smoothstep(.001,.0025+.23*px,hole))*
            lampRib(st.y*56.,.32)*(1.-smoothstep(.004,.01,px));
          float join=abs(fract(st.y*1.852+.5)-.5);
          float crease=1.-smoothstep(.013,.036+px,join);
          float gloss=1.-smoothstep(.003,.019,abs(join-.056));
          float pullRidge=n(vec2(st.x*26.,st.y*7.4)+small*.627);
          base*=vec3(1.392,1.173,.986)*(.673+1.357*hide.r+.463*scuff+.147*pit+.114*pull+.287*wear);
          base*=1.-.548*seam+.187*burnish-.45*crease+.224*gloss;
          base=mix(base,vec3(.252,.137,.06)*(.768+.461*wear),.761*thread);
          relief=.00123*hide.r+.000193*streak+.000232*pull-.00116*seam
            +.000811*thread-.00142*crease+.000719*gloss+.00047*pullRidge;
          rough=.659-.152*edge+.427*hide.g+.214*hide.r-.115*gloss;
          nn=normalize(nn+vec3(hide.b,hide.a,-hide.a)*.274);
        }
        if(mode==43.){
          base*=vec3(.952,1.033,1.094);
          rough=.33+.483*rough;
        }
        rough=clamp(rough,.211,.921);
  `;
  const waterSurface=`
    // Wave-cut blue slate. Offset the reflection by the fixed stone
    // grooves. Only the reflected point of view moves when walking.
    float heave=.56*cos(2.273*P.x+.628*P.z)+.33*sin(3.827*P.x-.672*P.z);
    float bank=.175*sin(P.x*1.46+P.z*2.353);
    float sweep=P.z+.112*heave+bank+.328*k;
    float ridge=sweep*6.737+.427*cos(1.592*sweep+1.45*heave);
    float branch=1.-smoothstep(.19,.506,abs(fract(.51*sweep+.12*heave)-.5));
    float fade=1.-smoothstep(.186,.701,fwidth(ridge));
    float line=abs(fract(ridge+.5)-.5);
    float fork=abs(line-.411*branch);
    float feather=.417*min(.32,fwidth(ridge));
    float groove=(1.-smoothstep(.009,.074+feather,min(line,fork+.033)))*fade;
    float lip=(1.-smoothstep(.011,.073+feather,abs(line-.099)))*fade;
    float haze=fBm(P.xz*vec2(3.245,1.882)+.45*k);
    float scratch=n(P.xz*vec2(25.15,141.6)+haze*2.58);
    vec2 slab=P.xz*vec2(.436,.637);
    slab.x+=.5*mod(floor(slab.y),2.);
    vec3 stone=mix(vec3(.029,.039,.058),vec3(.075,.091,.112),haze);
    stone*=.591+.353*scratch+.448*n(floor(slab)+.05)+.212*c-.413*groove+.171*lip;
    vec2 seam=abs(fract(slab+.5)-.5);
    float px=clamp(.463*length(fwidth(P.xz)),.002,.085);
    float joint=1.-smoothstep(.001,.005+.223*px,min(seam.x,seam.y));
    float trim=1.-smoothstep(.011,.026+px,abs(abs(P.x)-6.41));
    stone=mix(stone,vec3(.387,.271,.113),trim);
    vec3 xyz=vec3(P.x,.033,P.z);
    float daylight=textureLod(moonMap,(moonSpace*vec4(xyz,1.)).xyz,0.);
    float sideLight=textureLod(keyMap,(keySpace*vec4(xyz,1.)).xyz,0.);
    float light=.201+.283*daylight+.487*sideLight;
    vec2 screen=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
    vec2 shift=.0061*vec2(a,b)+vec2(-.0012*heave,.0035)*(groove-lip);
    vec2 spread=vec2(.00351,.00845)*(.57+haze+.217*scratch);
    screen+=shift+.003*vec2(c,2.*scratch-1.);
    vec3 reflectedRoom=texture2D(reflection,screen).rgb*.214;
    reflectedRoom+=.093*(texture2D(reflection,screen-spread).rgb+texture2D(reflection,screen+spread).rgb+
      texture2D(reflection,screen+spread*vec2(1.,-1.)).rgb+texture2D(reflection,screen-spread*vec2(1.,-1.)).rgb);
    vec2 gap=spread*vec2(.51,1.792);
    reflectedRoom+=.1035*(texture2D(reflection,screen-gap).rgb+texture2D(reflection,screen+gap).rgb+
      texture2D(reflection,screen+gap*vec2(1.,-1.)).rgb+texture2D(reflection,screen-gap*vec2(1.,-1.)).rgb);
    vec2 chair=abs(P.xz-vec2(-4.893,9.074))-vec2(.699,1.196);
    float contact=length(max(chair,0.));
    float foot=length(max(vec2(abs(P.x)-8.63,P.z-6.29),0.));
    float stairs=length(max(vec2(abs(abs(P.x)-3.462)-.781,P.z-8.453),0.));
    float column=min(length(P.xz-vec2(-7.29,7.68))-.705,length(P.xz-vec2(5.636,7.796))-.451);
    float nearBase=min(min(contact,foot),min(stairs,column));
    float shade=.227+.773*smoothstep(-.069,.572,nearBase);
    vec3 reflectedSlate=reflectedRoom*(.014+.171*fresnel+.061*trim)*(.694+.37*haze-.628*groove+.526*lip);
    outColor=(light*stone+reflectedSlate+vec3(.036,.059,.081)*lip*(.227+.693*fresnel))*shade;
    outColor*=1.-.408*joint;
  `;
  function focus(i,p){
    if(i===1)return Math.hypot(p.x-2.917,p.y-4.48,p.z-2.604);
    if(i===2)return Math.hypot(p.x+4.78,p.y-1.92,p.z-8.912);
    if(i===3)return Math.hypot(p.x,p.y-3.541,p.z+2.2);
    if(i===5)return Math.hypot(p.x-omenPlan.gate.axis,p.y-7.183,p.z-4.236);
    return Math.max(2.53,Math.hypot(p.x,p.y-4.916,p.z-2.47)*.904);
  }
  return {
    title:'征兆阁',moonDir,moon:sun(moonDir,21.5,1536),key:sun(side,21.3,2048),environment,sky,skyline:'',
    uniforms:{reflectionLevel:{value:0}},declarations:'uniform float reflectionLevel;',
    shade,air,customSurface,waterSurface,waterY:0,waterShadow:'1.',reach:48,depthVertices:160,
    waterDeclarations:'uniform highp sampler2DShadow moonMap,keyMap; uniform mat4 moonSpace,keySpace;',
    contactAtlas:true,probes:['omen','omenClerk'],probeBlend:'smoothstep(3.61,8.26,P.z)',focus,
    aperture:'(focal<5.?.0031:.0041)',horizon:'.077,.086,.116',waterFog:'39.,85.',
    scatter:'local.g*vec3(.193,.228,.291)+local.b*vec3(.371,.354,.343)+local.a*vec3(.375,.395,.459)',
    compose:'c=clamp(c*vec3(.986,.992,1.02)-vec3(.008,.012,.026),0.,1.);'
  };
}
