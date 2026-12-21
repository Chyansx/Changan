// The metal below the eaves is darkened by smoke. On the kiln lid the
// thinnest oxide is on the rubbed rims, the thicker crust in sheltered cuts.
function guishiMetal(m){
  return `if(mode==${m.gilt}.||mode==${m.bronze}.||mode==${m.copper}.||
      mode==${m.iron}.||mode==${m.verdigris}.||mode==${m.pewter}.||mode==2.){
    bool iron=mode==${m.iron}.;
    float gold=mode==${m.gilt}.?1.:0.;
    vec2 uv=vec2(.773*P.x+.605*P.z-.221*P.y,P.y-.391*P.z+.287*P.x);
    vec4 scar=texture(buildingMaps,vec3(uv*.634,5.))-.502;
    vec4 patina=texture(buildingMaps,vec3(uv*.511+stockOrigin*.333,15.))-.502;
    float crest=smoothstep(.957,16.,curvature);
    float hammered=n(uv*vec2(26.,39.)+.9*scar.ba);
    float runs=n(uv*vec2(12.,2.3)+.849*hammered+.554*small);
    float bright=sat((.37*gold+.55*crest+.19*nn.y+.42*skyAccess-.59*patina.g)*(1.-hollows));
    float corrosion=scar.g-.375*scar.r+.16*age+.148*hollows+.114*runs-.146*bright+.72*patina.g-.264*patina.r;
    float oxide=smoothstep(.028,.356,corrosion);
    if(mode==${m.verdigris}.)oxide=.51+.49*oxide;
    if(mode==${m.pewter}.)oxide*=.268;
    oxide*=1.-.602*gold;
    float scratch=n(uv*vec2(17.,352.)+.631*streak+.173*runs);
    vec3 crust=iron?vec3(.113,.039,.013):vec3(.038,.106,.091);
    base*=max(.25,.62+.162*scratch+.189*hammered+.209*small+.106*pit+.991*scar.r+1.531*patina.r);
    base=mix(base,crust*(.683+.62*runs),oxide*(.701+.219*hollows));
    float ash=1.-smoothstep(.21,1.93,length(P-vec3(2.81,4.594,-12.37)));
    float soot=1.-smoothstep(.263,1.57,length((P-vec3(1.957,2.805,-10.865))*vec3(.722,1.36,.814)));
    ash=max(ash,soot*(1.-.451*bright))*(.456+.613*runs+.392*age);
    base=mix(base,vec3(.046,.036,.027),.481*ash);
    base*=.852+.341*bright-.163*ash;
    metal=clamp(.806+.141*gold+.095*bright-.528*oxide-.21*ash,.253,.97);
    rough=(iron?.541:.459)+.12*hammered+.229*oxide+.212*ash-.149*bright-.052*gold+.574*patina.g;
    relief=.00016*scratch+.00042*hammered+.0017*scar.r-.0011*oxide+.00121*patina.r;
    finishLayer=BRASS;
  }`;
}

// Coarse splitting and flaking are sampled separately from the fibres.
// The long axis of a piece is preserved, including on the skew stair.
function guishiSurfaces(){
  const m=guishiFinish;
  return `
    ${yuhengAge}
    float footprint=max(length(fwidth(P)),.0001);
    float curvature=length(fwidth(N))/footprint;
    vec2 plane=abs(N.y)>.68?P.xz:vec2(P.x+(N.x*N.z<=0.?1.:-1.)*P.z,P.y);
    ${yuhengSurfaces(false,guishiMetal(m))}else if(mode==${m.oak}.||mode==${m.inkwood}.||
        mode==${m.ironwood}.||mode==0.||mode==${m.jade}.||mode==${m.bamboo}.||
        mode==${m.boards}.||mode==${m.plank}.||mode==${m.endgrain}.){
      bool bamboo=mode==${m.bamboo}.;
      bool beam=mode==${m.ironwood}.||mode==${m.jade}.;
      bool block=mode==${m.endgrain}.;
      vec2 w=vec2(stock.x,stock.z-.84*stock.y)+stockOrigin;
      if(block)w=vec2(stock.y,(st.x-.35*st.y)*.71)+.211;
      vec4 scuff=texture(buildingMaps,vec3(w*vec2(.71,1.08),13.))-.502;
      float knot=n(w*vec2(1.23,4.7)+.461*small+.148*scuff.r);
      w.y+=.018*knot+.008*small;
      vec2 tex=w*vec2(.402,.647);
      vec4 plank=texture(buildingMaps,vec3(tex,7.));
      vec4 peel=texture(buildingMaps,vec3(w*vec2(.47,.821)+knot*.048,8.));
      float ray=n(w*vec2(3.21,88.3)+2.21*knot+.431*streak);
      float thread=n(w*vec2(17.4,331.)+1.5*ray);
      float pore=smoothstep(.612,.943,.618*ray+.461*thread+.109*pit);
      float edge=(1.-hollows)*smoothstep(3.,39.,curvature);
      float worn=sat(.19*edge+smoothstep(.334,.608,peel.r+.143*age+.169*pit+.274*scuff.r));
      float split=smoothstep(.037,.184,.198-plank.r+.072*pore);
      float grit=smoothstep(.415,.849,small+.148*pit+.129*hollows);
      base*=clamp(.529+.21*ray+.174*thread+.167*knot+.099*small+
        2.62*(plank.r-.153)+.183*peel.r-.244*split-.12*pore+1.37*scuff.r,.218,1.89);
      vec3 heart=vec3(.269,.143,.068)*(.561+.712*plank.r+.613*ray);
      base=mix(base,heart,worn*(beam?.533:bamboo?.164:.386));
      base=mix(base,vec3(.132,.103,.071),.091*grit*max(.0,nn.y));
      base*=1.005-.224*hollows;
      rough=clamp((beam?.5:.605)+.813*(plank.g-.628)+.127*grit+.151*split+
        .18*(thread-.5)+.086*age-.13*edge+.603*scuff.g,.411,.941);
      relief=.00041*ray+.00019*thread+.00221*plank.r+.00141*peel.r-
        .00146*split-.00052*pore-.00073*worn+.00153*scuff.r;
      // The chopping block and the ends of pilasters are crosscuts.
      // Growth rings continue into the worn rim, scratches run across it.
      float cut=block?smoothstep(.22,.945,nn.y):bamboo?0.:smoothstep(.76,.975,stock.w);
      if(block&&cut<1.){
        float bark=n(vec2((stock.x-.41*stock.z)*74.,stock.y*4.)+.149*small);
        base*=.43+.409*bark;
        rough=.737-.079*bark;
        relief+=.00188*bark;
      }
      if(cut>.0){
        vec2 face=block?(st-.5)*.624:stock.yz;
        vec2 centre=face-vec2(.061,-.044);
        vec4 cutgrain=texture(buildingMaps,vec3(face*1.52+.176,13.))-.502;
        float band=length(centre*vec2(1.043,.97))+.009*small+.0039*cutgrain.r;
        float grain=n(face*vec2(51.,48.)+.17*small);
        float growth=71.*band+1.615*n(vec2(12.*band,.14))+.12*grain;
        float ring=lampRib(growth,.138)*(.18+.82*small);
        float scratch=smoothstep(.621,.884,n(91.*face+cutgrain.gb)*.62+.49*n(vec2(26.,412.)*vec2(face.x,face.y-.32*face.x)+.314*small));
        float wet=block?1.-smoothstep(.082,.27,length(face+vec2(.075,.019))+.084*cutgrain.r+.109*grain):.0;
        vec3 end=color*color*(.73+.249*grain+.201*small-.248*ring-.243*scratch+.993*cutgrain.r);
        base=mix(base,end*vec3(1.13,1.076,.923)*(1.-.411*wet),cut);
        rough=mix(rough,.693+.316*cutgrain.g-.315*wet,cut);
        relief=mix(relief,.0018*cutgrain.r-.00041*ring-.00063*scratch,cut);
      }
      if(mode==${m.plank}.||mode==${m.boards}.){
        float stain=n(P.xz*vec2(1.11,2.77)+.569*small);
        float damp=smoothstep(.372,.814,.308*stain+.219*split+.217*small+.356*knot);
        float fibres=smoothstep(.689,.916,.523*ray+.618*knot+.109*pit);
        float traffic=1.-smoothstep(.26,1.58,abs(P.x+.163+.191*stain));
        // The handcart turns across the grain where the wharf meets
        // the lane. Wear is interrupted by splits and by raised fibres.
        if(mode==${m.boards}.&&P.x<-.5){
          float path=P.z+8.412-.125*P.x+.007*sq(P.x+8.)+.422*stain;
          float lane=(1.-smoothstep(.86,3.54,abs(path)))*smoothstep(.5,6.42,-P.x);
          float wheel=1.-smoothstep(.073,.612,abs(abs(path+.21*knot)-.71));
          float track=lane*sat(.537+.516*wheel+.399*stain-.457*split-.314*pore);
          float leak=smoothstep(.524,.817,.289*stain+.248*small+.371*n(P.xz*.776)+.379*split);
          float water=leak*smoothstep(3.,16.,-P.x)*(.41+.59*stain);
          base*=1.-.354*water-.137*track;
          rough-=.178*water+.087*track;
          traffic=max(traffic,track);
        }
        base*=.872+.179*fibres-.283*damp+.153*traffic;
        base=mix(base,vec3(.183,.128,.081),.18*traffic+.134*stain);
        rough=clamp(rough-.071*traffic-.247*damp+.047*fibres,.36,.933);
        relief+=.00049*fibres-.00055*damp;
      }
      // The wear map already includes timber fibres in local coordinates.
      // A second, world-axis wood grain would cut across angled stringers.
      rough=clamp(rough,.334,.936);
    }else if(mode==${m.glaze}.||mode==${m.shingle}.||mode==3.){
      vec2 smoothness=1.-smoothstep(vec2(.142),vec2(.531),fwidth(st));
      float x=abs(fract(st.x+.5)-.5);
      float crown=1.-smoothstep(.107,.231,x);
      float fluting=1.-smoothstep(.022,.082,abs(x-.246));
      float channel=floor(st.x+.5*step(x,.19));
      float tile=st.y+.31*crown+.127*n(vec2(7.46,channel));
      float lip=lampRib(tile,.047),ridge=lampRib(tile+.077,.021);
      float stagger=n(vec2(channel+.413*crown,floor(tile))*1.461);
      float fired=mix(.5,stagger,smoothness.y*smoothness.x);
      vec4 salt=texture(buildingMaps,vec3(q*.69,12.));
      vec4 clay=texture(buildingMaps,vec3(q*.98,1.))-.502;
      float drip=n(st*vec2(10.871,1.192)+.717*small);
      float dirt=smoothstep(.438,.961,small+.273*hollows+clay.r+.127*pit);
      base*=.398+.448*fired+.274*drip+.196*small+.63*(salt.g-.19)+.92*clay.r;
      base*=1.+(.209*crown-.326*fluting-.057)*smoothness.x-.561*lip+.192*ridge;
      base=mix(base,vec3(.113,.101,.076),(.117+.222*fluting)*dirt);
      rough=clamp(.628-.229*crown*smoothness.x+.18*fired+.17*dirt+.231*clay.g,.46,.91);
      relief=.0034*ridge-.0053*lip+.0029*clay.r-.0026*fluting*smoothness.x;
    }else if(mode==${m.scaleIce}.){
      // A silver scale grows from the socket of the previous row.
      // Its lip is thin, darker and tilted toward the tail. The cheek
      // and the iris share the geometry of the enclosing bony plate.
      float side=sin(2.*PI*st.y);
      float mottling=n(st*vec2(65.,94.)+.193*streak+stockOrigin);
      float fleck=n(st*vec2(297.,311.)+.411*streak);
      float joint=st.x-.236+.094*side*side-.029*side+.013*(mottling-.5);
      float scaly=smoothstep(-.004,.041,joint);
      float tail=smoothstep(.61,.979,st.x);
      float detail=1.-smoothstep(.0029,.0081,footprint);
      vec2 scales=vec2(31.*st.x+2.7*tail,st.y*32.)+.141*mottling+.379*small;
      float band=floor(scales.y);
      float height=fract(scales.y)-.5;
      float u=scales.x+.5*mod(band,2.)+.418*sq(height*2.)+.055*small;
      float lip=lampRib(u,.092)*detail*scaly;
      float edge=lampRib(u+.228,.16)*detail*scaly;
      float variance=mix(.5,textureLod(grain,(vec2(floor(u),band)+floor(stockOrigin*21.)+.5)/256.,0.).r,detail);
      float back=1.-smoothstep(-.79,.187,side+.13*streak);
      float lateral=1.-smoothstep(.012,.061,abs(side+.071+.023*pit));
      float bars=n(st*vec2(16.1,3.8)+.4*small+stockOrigin);
      float tarnish=n(stockOrigin+.791)*.33;
      vec3 belly=mix(vec3(.303,.278,.219),vec3(.366,.258,.128),tarnish);
      vec3 pigment=mix(vec3(.081,.109,.115),belly,smoothstep(.018,.694,side));
      pigment=mix(pigment,vec3(.007,.018,.021)+vec3(.018,.021,.015)*bars,back);
      float pearl=sq(1.-sat(dot(nn,V)));
      vec3 sheen=mix(vec3(.476,.273,.126),vec3(.191,.343,.464),sat(.23+pearl+.648*variance));
      base=mix(pigment,sheen,.036+.133*lateral+.136*pearl);
      base*=.534+.343*mottling+.197*fleck+.12*pit+scaly*(.82*variance-.284*lip+.165*edge-.223);
      base*=1.-.477*back*smoothstep(.666,.81,bars+.184*pit);
      float cheek=1.-smoothstep(.013,.072,abs(joint+.046));
      float gill=(1.-smoothstep(.0009,.006,abs(joint-.009)))*(1.-smoothstep(.49,.914,abs(side)));
      float jaw=1.-smoothstep(.0,.017,abs(joint+.048+.019*sin(8.*side)));
      base=mix(base,vec3(.203,.161,.097)*(.386+.93*mottling),.473*cheek*(1.-back));
      base*=.96-.42*gill+.36*cheek-.069*(1.-scaly)-.18*jaw;
      base*=1.-.477*smoothstep(.727,.956,.657*mottling+.513*fleck);
      metal=.201+.173*variance+.131*lateral;
      rough=.239+.156*fleck+.048*lip+.073*age;
      relief=.000184*scaly*variance+.0001*edge-.00028*lip-.00017*gill+.00041*mottling+.00011*fleck;
      float orbit=length(vec2(.437*(st.x-.109),.055*(side+.245)));
      if(orbit<.019){
        float iris=smoothstep(.005,.0072,orbit)*(1.-smoothstep(.009,.0113,orbit));
        vec3 eye=mix(vec3(.004,.008,.01),vec3(.21,.158,.087),iris*(.297+fleck));
        base=mix(eye,base,smoothstep(.0121,.0182,orbit));
        rough=.172+.181*smoothstep(.009,.017,orbit);
        relief=.00017*iris+.00006*fleck;
        metal=.069;
      }
    }else if(mode==${m.fin}.||mode==${m.rush}.){
      bool fin=mode==${m.fin}.;
      float ray=lampRib(st.y*(fin?109.:185.),.087);
      float vein=n(st*vec2(21.,478.)+.136*small);
      base*=vec3(1.09,1.,.876)*(.47+.41*small+.21*vein+.16*pit+.184*ray);
      rough=(fin?.337:.461)+.116*small-.082*ray;
      relief=.00019*ray+.0001*streak+.00017*vein;
    }else if(mode==${m.paper}.||mode==${m.seal}.){
      // Short and long fibres catch the light very differently from the
      // translucent windows. Tea wrappers never contribute radiance.
      vec2 pulp=plane+stockOrigin;
      vec4 fleck=texture(buildingMaps,vec3(pulp*3.19,13.))-.502;
      float curl=n(pulp*vec2(64.,91.)+1.57*fleck.ba);
      float fibre=n(pulp*vec2(116.,681.)+1.24*curl+.237*streak);
      float grain=n(pulp*vec2(431.,137.)-.77*curl);
      float foxing=smoothstep(.689,.918,.56*grain+.493*curl+.189*pit-.32*fleck.r);
      base*=max(.34,.634+.243*fibre+.189*grain+.247*curl+1.37*fleck.r-.392*foxing);
      base*=vec3(1.,.972,.929)*(1.-.168*hollows);
      rough=.83+.093*grain+.072*age;
      relief=.000172*fibre+.000168*curl+.00047*fleck.r-.000151*foxing;
      if(mode==${m.seal}.){
        vec2 uv=st+.009*(vec2(grain,fibre)-.5);
        float ink=texture(ornament,(vec2(1.,3.)+clamp(uv,.009,.991))*.25).r;
        float frame=max(abs(uv.x-.5),abs(uv.y-.5));
        float spread=clamp(fwidth(frame)*.58,.007,.063);
        float line=1.-smoothstep(.017-spread,.018+spread,abs(frame-.446));
        float reliefInk=max(line,ink)*(1.-.59*foxing)*(.611+.361*fibre);
        base=mix(base,vec3(.243,.028,.011)*(.552+.719*curl),reliefInk);
        rough-=.145*reliefInk;
        relief-=.000104*reliefInk;
      }
    }else if(mode==${m.tea}.){
      // Refract the view into an ellipsoid fitted to the inside of
      // the turning. A glancing view sees the lit glaze on the far side.
      vec3 ray=refract(-V,nn,.751);
      float bowl=max(.001,panelSize.x);
      vec3 scale=vec3(.481*bowl,.923*stock.y/.753,.481*bowl);
      vec3 centre=vec3(.0,1.125*stock.y/.753,.0);
      vec3 s=(stock.xyz-centre)/scale;
      vec3 stepRay=ray/scale;
      float d=dot(s,stepRay),b=dot(stepRay,stepRay);
      float reach=max(.0,sqrt(max(.0,d*d+b*(1.-dot(s,s))))-d)/b;
      float depth=reach*(20.71+6.37*n(stockOrigin*4.238));
      vec3 tint=exp(-vec3(1.531,3.231,5.247)*depth);
      float dust=n(P.xz*493.22+.43*small);
      base=vec3(.398,.189,.051)*tint*(.923+.16*dust);
      base+=vec3(.011,.0059,.0019);
      rough=.126+.027*dust;
      relief=.0000031*dust;
    }else if(mode==${m.water}.){
      float rings=length(st-.5);
      float film=n(q*8.367+.31*small);
      float rim=fifth(1.-sat(dot(nn,V)));
      base*=.31+.257*film;
      base+=.03*vec3(.63,.758,.744)*rim;
      rough=.166+.154*film;
      relief=.00097*film+.0018*smoothstep(.446,.49,rings);
    }else if(mode==${m.cup}.||mode==${m.crackle}.||mode==${m.pottery}.||mode==${m.sienna}.){
      float striation=n(vec2((P.x+P.z)*1.726,P.y*139.)+.37*small);
      vec2 pot=vec2(P.x+.431*P.z-.215*P.y,P.y+.31*P.x-.236*P.z);
      float grain=n(pot*94.8+striation*.238);
      float spot=smoothstep(.852,.979,grain+.113*pit);
      base*=.813+.153*grain+.165*small+.081*striation-.187*spot;
      rough=.488+.109*age+.084*grain+.101*spot;
      relief=.00011*striation+.000109*grain;
    }else if(mode==${m.cloth}.||mode==${m.linen}.||mode==${m.stitch}.||mode==${m.leather}.){
      bool hide=mode==${m.leather}.;
      // Thread follows the cut of each panel, dirt collects along the
      // low folds irrespective of turning or mirroring of the fabric.
      vec2 grainUV=st+stockOrigin;
      vec4 nap=texture(buildingMaps,vec3(grainUV*(hide?1.19:2.147),hide?4.:9.));
      vec4 stain=texture(buildingMaps,vec3(q*vec2(.45,.637)+.037*small,13.))-.502;
      float thread=wovenSilk(st*vec2(249.,177.)+.183*streak);
      float warp=n(vec2(138.,12.)*grainUV+streak*.569);
      float slub=n(vec2(32.,161.)*grainUV+.532*warp);
      float clear=1.-smoothstep(.004,.019,footprint);
      float pile=hide?nap.r-.502:clamp((nap.r-.569)*8.74,-.31,.31);
      float strength=hide?nap.g-.5:nap.g-.717;
      float rain=n(vec2(P.x+.724*P.z,P.y)*vec2(17.,1.98)+.43*small);
      float crease=smoothstep(.62,.974,.38*small+.413*rain+.297*warp+.242*pit+.186*hollows);
      float rim=fifth(1.-sat(dot(nn,V)));
      float grime=smoothstep(.16,.42,.217*age+stain.g-.532*stain.r+.12*crease);
      float worn=smoothstep(.17,.457,stain.r+.128*rain-.16*hollows);
      base=mix(base,vec3(.272,.221,.153),.274*worn);
      base*=max(.24,.56+.244*slub+.22*warp+.291*small+.126*thread+pile-.23*crease+.703*stain.r);
      base*=1.-.179*hollows+.122*rim-.297*grime;
      rough=clamp((hide?.562:.847)+strength*.83-.055*thread+.077*age+.061*grime,.438,.973);
      relief=.00051*clear*(.67*thread+.717*pile)+.00049*warp-.00035*crease+.000741*stain.r;
      if(!hide)glow=base*(.054*rim+.011*skyAccess);
    }else if(mode==${m.cord}.||mode==${m.hawser}.){
      // Three strands turn together. Each is made from finer yarns
      // wound the other way. Both scales fade into the fibre colour.
      float fibres=n(q*vec2(151.,229.)+.721*small);
      float twist=.0,groove=.234,yarn=.0;
      if(mode==${m.hawser}.){
        vec2 axis=stock.xy*inversesqrt(max(.001,dot(stock.xy,stock.xy)));
        float arc=atan(axis.y,axis.x+.00001)*.15915494;
        float phase=3.*arc-st.y+.036*small;
        float span=.481*length(fwidth(axis))+fwidth(st.y);
        float resolved=1.-smoothstep(.21,.57,span);
        twist=cos(2.*PI*phase)*resolved;
        groove=mix(.234,1.-smoothstep(.021,.224,abs(fract(phase)-.5)),resolved);
        float strand=4.*phase+7.*st.y+.17*streak;
        yarn=cos(2.*PI*strand)*(1.-smoothstep(.14,.46,span*4.));
      }
      float dirt=smoothstep(.486,.936,.431*small+.354*pit+.384*hollows+.141*streak);
      float nap=smoothstep(.462,.88,.731*fibres+.372*grainFine);
      base*=max(.181,.694+.36*fibres+.18*nap+.221*streak-.341*dirt+
        .196*twist-.456*groove+.124*yarn);
      rough=.802+.114*dirt-.069*nap-.046*twist;
      relief=.000274*fibres+.00084*twist-.00111*groove+.00023*yarn;
      glow=base*skyAccess*(.063+.17*nap)*sq(1.-sat(dot(nn,V)));
    }else if(mode==${m.reed}.||mode==${m.wicker}.){
      vec2 count=mode==${m.wicker}.?vec2(72.,32.):vec2(10.,46.);
      vec2 cycle=st*count+.097*small;
      float weave=wovenSilk(cycle);
      float knot=lampRib(cycle.y,.093);
      float reed=lampRib(cycle.x,.082);
      base*=.662+.311*small+.228*grainFine+.113*streak+.193*weave-.219*reed-.167*knot;
      rough=.742-.118*weave+.084*age;
      relief=.00077*weave-.000863*knot-.00071*reed;
    }else if(mode==${m.glass}.||mode==${m.window}.||mode==${m.rice}.||mode==${m.pulse}.){
      float edge=sat(dot(nn,V)),wick=sq(edge);
      float rib=lampRib(st.x*12.,.039);
      float thread=n(q*vec2(112.,36.)+.431*small);
      float paper=.789+.252*thread+.162*small+.103*pit;
      float fine=wovenSilk(st*vec2(136.,181.));
      if(mode==${m.glass}.){
        float bulb=smoothstep(.0,.936,sin(PI*clamp(st.y,0.,1.)));
        float warm=.782+.36*n(stockOrigin*4.);
        float light=(.257+1.141*wick)*(.243+.949*bulb);
        float winding=lampRib(st.y*22.,.087);
        float blotch=n(st*vec2(8.,4.)+.312*thread+stockOrigin);
        glow=base*vec3(2.631,1.661,.774)*light*warm*paper*
          (.826-.241*rib+.117*fine+.226*blotch-.159*winding);
        base*=.173;rough=.693;
      }else if(mode==${m.pulse}.){
        vec3 heart=vec3(1.08,.783,.743)*(.442+.276*small+.193*thread);
        glow=base*heart*(.521+.847*wick)*paper;base*=.421;rough=.376;
      }else{
        vec2 inset=min(st,1.-st);
        float frame=smoothstep(.024,.199,min(inset.x,inset.y));
        float light=n(vec2(P.x+P.z,P.y)*vec2(.96,.53)+small*.324);
        glow=base*paper*(.887+.15*fine)*(.263+.268*light+.522*frame);
        glow*=(.337+.663*skyAccess)*(mode==${m.window}.?.643:.158);
        base*=.529;rough=.793;
      }
      relief=.000225*thread-.00027*rib;
    }else if(mode==${m.bedrock}.){
      vec2 seam=vec2(P.x+.731*P.z,P.y-.087*P.x+.047*P.z);
      float cleft=n(seam*vec2(.34,2.38)+.71*small);
      float rib=n(seam*vec2(2.44,.311)+cleft*.416);
      float knot=n(seam*.384+vec2(.512*cleft,.339*rib));
      vec4 chip=texture(buildingMaps,vec3(seam*.147+.019*small,14.))-.502;
      float mark=smoothstep(.327,.78,.41*cleft+.313*rib+.36*chip.g-.241*chip.r);
      base*=max(.181,.273+.264*cleft+.206*small+.193*rib+.413*knot+1.47*chip.r-.349*mark);
      rough=.931-.192*rib;
      relief=.018*cleft+.036*chip.r-.04*mark;
    }else if(mode==${m.shutter}.){
      vec2 cells=st*max(vec2(1.),floor(panelSize*vec2(3.1,2.4)));
      float beam=max(lampRib(cells.x,.083),lampRib(cells.y,.049));
      float lamp=n(floor(cells*vec2(.333,1.))+.413*stockOrigin);
      float light=.331+.61*lamp+.137*small;
      glow=base*(1.-.88*beam)*light;
      base*=.057;rough=.774;
    }else if(mode==${m.flame}.||mode==${m.emberHot}.||mode==${m.coal}.){
      float fissure=n(plane*vec2(23.,31.)+.782*grainFine);
      float heat=smoothstep(.238,.87,.688*fissure+.418*small+.193*pit);
      if(mode==${m.coal}.){
        base*=.283+.816*heat;rough=.929;
        relief=.0032*heat+.0023*small+.00135*grainFine;
        glow=vec3(.539,.041,.002)*sq(heat)*age;
      }else{
        glow=mix(vec3(.114,.004,.001),vec3(4.611,.783,.016),sq(heat));
        if(mode==${m.flame}.)glow+=vec3(4.7,1.61,.193);
        lit=false;
      }
    }else if(mode>=${m.script}.&&mode<${m.script+16}.){
      vec2 cell=vec2(mod(mode-${m.script}.,4.),floor((mode-${m.script}.)*.25));
      vec4 ink=texture(ornament,(cell+clamp(st,.009,.991))*.25);
      float crack=smoothstep(.707,.919,.632*small+.46*streak+.183*pit);
      float print=ink.r*(1.-.347*crack);
      float burn=ink.g;
      base*=.736+.34*small+.169*streak-.167*crack;
      base=mix(base,mode==${m.script+5}.?vec3(.849,.712,.458):vec3(.216,.026,.008),print);
      base=mix(base,vec3(.426,.226,.069),burn);
      glow=base*(.024+.047*skyAccess+.074*burn);
      rough=.689-.14*print-.231*burn;metal=.691*burn;
      relief=.00184*print+.00351*burn+.00029*pit;
      if(mode<${m.script+5}.){
        // Old sizing darkens under the rim. Pigment wears through at
        // the creases and raised fibre instead of glowing like the lamps.
        vec2 paper=st+stockOrigin;
        float crease=n(paper*vec2(12.,74.)+.52*small);
        vec4 salt=texture(buildingMaps,vec3(.629*paper,13.))-.502;
        float grime=smoothstep(.167,.39,salt.g-.827*salt.r+.147*age+.157*pit);
        float rim=smoothstep(.316,.508,length(st-.5)+.013*crease);
        float stain=.33*rim+.274*grime+.13*crack;
        base*=max(.36,.873-.863*stain+1.23*salt.r+.17*crease);
        base=mix(base,vec3(.276,.106,.027),stain*(1.-print)*.21);
        rough+=.139*stain;
        relief+=.000637*salt.r+.00029*crease;
        glow=base*(.009+.047*burn);
      }
      if(mode==${m.script+5}.){
        float pools=n(vec2(P.x+.61*P.z,P.y)*vec2(13.13,4.3)+.781*streak);
        float vein=n(plane*vec2(3.43,116.)+.611*small);
        float drips=smoothstep(.609,.834,pools+.154*vein+.177*pit);
        vec4 salt=texture(buildingMaps,vec3(st*1.326,15.))-.502;
        float stain=smoothstep(.11,.38,salt.g-.58*salt.r+.12*age);
        float scratches=lampRib(P.y*26.+.61*small,.069);
        base*=max(.242,.693+.24*vein+.274*pools-.318*drips+1.33*salt.r-.087*scratches);
        base=mix(base,vec3(.384,.218,.092),.315*stain*(1.-print));
        glow=base*(.021+.042*print);
        rough=.284+.253*drips+.163*age+.24*print+.174*stain+.13*salt.g;
        relief+=.000578*vein+.00116*drips+.000283*streak+.001413*salt.r;
      }
    }else{
      float detail=n(plane*33.1+.73*small);
      base*=.617+.331*detail+.32*small+.224*pit;
      rough=.643+.23*detail;
      relief=.00138*detail+.001619*small+.00084*pit;
      if(mode==${m.rock}.||mode==${m.mortar}.||mode==6.)finishLayer=STONE;
    }
    if(mode==${m.cup}.||mode==${m.china}.||mode==${m.crackle}.||mode==${m.pottery}.||mode==${m.sienna}.){
      // The large and fine lines are two firings of glaze on the same
      // body. Both absorb pigment below a nearly uninterrupted reflection.
      bool china=mode==${m.china}.;
      bool cup=mode==${m.cup}.;
      bool glazed=cup||china||mode==${m.crackle}.;
      vec2 p=vec2(P.x+.431*P.z-.215*P.y,P.y+.31*P.x-.236*P.z);
      float panel=1.-smoothstep(4.21,6.176,distance(P,vec3(${guishiPlan.wheel.x},${guishiPlan.wheel.y},${guishiPlan.wheel.z})));
      float pooling=n(p*vec2(12.,5.)+stockOrigin+.371*small);
      float body=n(p*vec2(61.,21.)+.451*pooling);
      float vein=.0;
      if(glazed&&footprint<.012+.017*panel){
        vec2 cell=(p+stockOrigin)*mix(59.7,9.82,panel);
        cell+=.258*vec2(pooling,body)+.11*small+.014*pit;
        for(int firing=0;firing<2;firing++){
          vec2 offset=fract(cell),tile=floor(cell);
          float nearest=3.,next=3.;
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            vec2 id=vec2(i,j);
            float value=textureLod(grain,(id+tile+.5)/256.,0.).r;
            vec2 seed=vec2(value,fract(value*31.37));
            vec2 to=id+.092+.819*seed-offset;
            float d=dot(to,to);
            next=min(next,max(nearest,d));nearest=min(nearest,d);
          }
          float line=1.-smoothstep(.002,.031+.023*panel,next-nearest);
          vein+=line*(firing==0?.386:.111);
          cell=mat2(1.631,1.912,-1.912,1.631)*cell;
        }
        vein*=(1.-smoothstep(.0012+.004*panel,.012+.017*panel,footprint))*
          mix(china?.314:.589,.86,panel)*(.177+1.076*body);
      }
      float worn=smoothstep(.692,.913,.371*age+.26*hollows+.418*streak+.188*pit);
      float tint=n(p*vec2(7.7,2.6)+.391*small);
      float rim=1.-sat(dot(nn,V));
      base*=vec3(.911,1.,1.014)*(.789+.169*tint+.128*small-.181*worn);
      base=mix(base,vec3(.04,.023,.013),vein);
      base*=1.-.148*hollows;
      if(glazed){
        float thick=smoothstep(.217,.933,.638*pooling+.218*body+.256*age+.337*hollows);
        float stain=smoothstep(.466,.851,.363*streak+.177*pit+.37*hollows+.268*body);
        base=mix(base,vec3(.072,.194,.169),.247*thick+.118*rim);
        base*=vec3(.96,.969,.971)*(.933-.258*stain+.063*body);
        rough=.174+.078*tint+.028*pit+.132*worn+.093*stain;
        metal=.0;
        glow=vec3(0.);
        relief=.000038*body+.000061*pooling-.000024*vein;
        if(panel>0.){
          // A large fired panel darkens near the rim and in the hollows
          // by the bronze seams. The glaze runs down the convex face.
          float run=n(p*vec2(22.7,1.12)+.483*pooling);
          float deposit=smoothstep(.419,.814,.411*run+.327*age+.393*hollows+.158*body);
          float burn=smoothstep(.641,.957,.533*run+.497*small+.193*pit);
          vec3 enamel=mix(base,vec3(.113,.191,.157),.347*deposit);
          enamel=mix(enamel,vec3(.278,.127,.053),burn*(.209+.194*thick));
          base=mix(base,enamel*(.703+.194*body+.077*run-.079*rim),panel);
          rough+=panel*(.059*run+.112*deposit+.084*burn);
          relief+=panel*(.000331*body-.00019*vein+.000389*run);
        }
        if(cup){
          // Two hand-drawn lines below a pale, wiped lip. The oxide sits
          // beneath the glaze. Only the exposed clay of the foot is matte.
          float h=st.y+.0039*body;
          float width=clamp(fwidth(h)*.537,.001,.04);
          float a=min(abs(h-.412),abs(h-.448)*1.76);
          float mark=(1.-smoothstep(.006-width,.007+width,a))*(1.-smoothstep(.011,.036,width));
          float lip=1.-smoothstep(.016,.054,abs(h-.584));
          float biscuit=1.-smoothstep(.177,.202,h);
          base=mix(base,vec3(.017,.048,.052),mark*(.571+.359*body));
          base=mix(base,vec3(.613,.492,.298),lip*.735);
          base=mix(base,vec3(.267,.176,.108),biscuit);
          rough=mix(rough,.771,biscuit);
        }
      }else{
        float wheel=n(vec2((P.x-.48*P.z)*3.1,P.y*233.)+.101*small);
        base*=.826+.22*wheel+.17*tint;
        relief+=.00024*wheel-.00031*worn;
        rough+=.096*wheel;
      }
    }
    if(mode==${m.ashlar}.||mode==${m.mortar}.||mode==${m.rock}.||mode==${m.slate}.||mode==${m.paving}.){
      vec4 stone=texture(buildingMaps,vec3(plane*.407+.047*small,14.))-.502;
      float fracture=smoothstep(.084,.346,stone.g-.76*stone.r+.077*hollows);
      float damp=smoothstep(.261,.714,small+.161*stone.r)*(1.-smoothstep(-.3,1.08,P.y));
      base*=max(.277,1.+1.473*stone.r-.223*fracture-.229*damp);
      rough=clamp(.689+.422*stone.g+.114*age-.254*damp,.349,.938);
      metal=.0;
      relief+=.00673*stone.r-.0025*fracture;
      finishLayer=STONE;
    }
    rough=clamp(rough,.126,.982);`;
}
