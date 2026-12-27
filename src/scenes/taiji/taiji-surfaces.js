// The old surface scans carry local variations, not a uniform layer of
// colour. The geometry supplies the plane of a joint, wood fibre and nap.
const taijiCraft=`
  float leafMask(vec2 pt){
    return texture(ornament,pt/2048.).r;
  }
  float piping(float d,float r){
    float e=max(.00053,.57*fwidth(d));
    return (1.-smoothstep(r-e,r+e,abs(d)))*min(1.,r/e+.22);
  }
  float wovenRepeat(vec2 uv){
    vec2 t=vec2(uv.x,clamp(uv.y,0.,1.));
    return textureGrad(ornament,(vec2(1024.,1858.)+vec2(1024.,188.)*vec2(fract(t.x),t.y))/2048.,
      dFdx(t)*vec2(.5,.092),dFdy(t)*vec2(.5,.092)).r;
  }
  float brocade(vec2 field){
    vec2 repeat=mat2(.7071,.7071,-.7071,.7071)*field;
    vec2 p=vec2(9.,457.)+182.*fract(repeat+.5);
    return textureGrad(ornament,p/2048.,dFdx(repeat)*.089,dFdy(repeat)*.089).r;
  }
  float chasedVine(vec2 uv){
    vec2 p=vec2(9.,1218.)+vec2(182.,796.)*vec2(clamp(uv.x,0.,1.),fract(uv.y));
    vec2 grad=uv*vec2(.0889,.3887);
    return textureGrad(ornament,p/2048.,dFdx(grad),dFdy(grad)).r;
  }
  // Longitudinal motion out of the wall is the genuine grain of a
  // swept post. A sawn beam instead carries its own stock coordinates.
  vec2 fibrePlane(vec3 axis){
    vec2 w=vec2(stock.x,stock.z-.806*stock.y);
    if(all(lessThan(abs(panelSize-1.),vec2(.0001)))){
      float x=axis.x*axis.z<=0.?P.x+P.z:P.x-P.z;
      w=abs(axis.y)>.66?P.xz:vec2(P.y,x);
    }
    return w+stockOrigin;
  }
  vec3 lacquerWood(vec3 pigment,bool painted,float worn,float cut,
                   float scale,float pore,float ray,float roughFibre){
    vec3 heart=vec3(.197,.091,.039)*(.482+ray+.263*roughFibre);
    vec3 colour=pigment*(1.+scale-.153*pore);
    colour=mix(colour,heart,(painted?.347:.224)*worn);
    if(cut>.001){
      vec2 centre=stock.yz-vec2(.094,-.073);
      float band=length(centre*vec2(1.072,.96));
      float ring=lampRib(band*62.+n(centre*7.)*1.45,.148);
      colour*=1.-cut*(.114+.241*ring);
    }
    return colour;
  }
  float pavingLine(vec2 p){
    float x=abs(p.x);
    float end=max(0.,min(p.y-2.794,67.73-p.y));
    vec2 t=vec2(x,clamp(end,.032,20.344))*100.;
    float gold=leafMask(t)*smoothstep(2.03,2.2,x)*(1.-smoothstep(9.8,10.19,x))*smoothstep(.02,.839,end);
    float porch=smoothstep(49.8,52.4,p.y)*(1.-smoothstep(65.61,65.669,p.y));
    float bands=max(piping(x-5.86,.074),max(piping(x-6.391,.044),piping(x-6.929,.105)));
    gold=max(gold,bands*porch);
    float outside=max(piping(x-14.677,.063),piping(x-14.87,.02));
    outside=max(outside,piping(x-19.665,.044));
    float line=piping(x-26.872,.069)+piping(x-27.101,.023);
    float transverse=abs(p.y-36.75);
    float bay=piping(transverse-2.939,.061)+piping(transverse-3.143,.021);
    float sill=piping(p.y-55.99,.082)+piping(p.y-56.312,.041);
    // The two wires on each side of the runner converge with the inner
    // fillets on the stair. The outer line branches to the porch band.
    float bend=smoothstep(65.613,68.748,p.y);
    float throat=1.-smoothstep(65.611,65.671,p.y);
    gold*=max(throat,smoothstep(2.58,2.71,x));
    float inner=piping(x-mix(2.403,.61,bend),mix(.031,.046,bend));
    inner=max(inner,piping(x-mix(2.548,.86,bend),mix(.015,.063,bend)));
    float outer=piping(x-mix(5.86,2.83,bend),mix(.074,.043,bend));
    float turn=smoothstep(65.612,67.28,p.y);
    float hook=piping(x-mix(6.391,4.31,turn),.044);
    hook=max(hook,piping(x-mix(6.929,4.31,turn),.106-.065*turn));
    outer=max(outer,hook*(1.-smoothstep(67.26,67.31,p.y)));
    gold=max(gold,max(inner,outer)*(1.-throat));
    return sat(max(gold,max(line,outside))+smoothstep(9.62,10.06,x)*(bay+sill));
  }
  float islandLine(vec2 p){
    float x=abs(p.x);
    vec2 t=vec2(x+.21,p.y-101.64)*36.;
    float g=leafMask(vec2(1024.,0.)+clamp(t,vec2(3.),vec2(1020.,1300.)));
    float bridge=max(piping(x-.61,.034),piping(x-.86,.069));
    bridge=max(bridge,max(piping(x-2.171,.061),piping(x-1.97,.032)));
    bridge=max(bridge,piping(x-2.837,.088));
    return mix(g,bridge,smoothstep(134.5,137.7,p.y));
  }
`;

function taijiSurfaces(){
  const m=taijiFinish,pad=taijiPlan.cushion;
  const common=`
    ${yuhengAge}
    float coverage=1.;
    float pixel=max(length(fwidth(P)),.0001);
    float curvature=length(fwidth(N))/pixel;
    float crown=smoothstep(1.93,23.,curvature)*(1.-hollows);
    vec2 face=abs(N.y)>.639?P.xz:vec2(P.x+(N.x*N.z<=0.?1.:-1.)*P.z,P.y);
  `;
  const fittings=`
    if(mode==${m.inscription}.){
      float glyph=leafMask(vec2(8.,8.)+vec2(st.x,1.-st.y)*vec2(186.,414.));
      float rebate=max(piping(abs(st.x-.5)-.431,.007),piping(abs(st.y-.5)-.462,.0036));
      float ink=sat(glyph+rebate);
      float tarnish=texture(buildingMaps,vec3(face*.56,5.)).r;
      base=mix(base,vec3(.098,.019,.016),ink)*(.684+.385*tarnish+.253*small);
      rough=.42-.104*ink+.115*age+.133*pit;
      metal=.735-.634*ink;
      relief=.000372*grainFine-.0071*glyph-.0041*rebate;
    }else if(mode==${m.rosewood}.||mode==${m.handrail}.||mode==${m.veneer}.){
      // One cut of heartwood per member. Grain sweeps along the palm
      // rest, ascends the splat and runs across the two horizontal frames.
      bool arm=mode==${m.handrail}.,back=mode==${m.veneer}.;
      vec2 wood=arm?vec2(P.z,P.x+.277*P.y):back?vec2(P.y,P.x):
        vec2(P.x,P.z+.742*P.y);
      float bend=n(wood*vec2(2.161,3.641)+.26*small);
      wood.y+=.0162*bend+.0076*sin(3.67*wood.x+2.146*wood.y)+.00063*small;
      vec4 ray=texture(buildingMaps,vec3(wood*vec2(.628,1.24),7.));
      float ripple=n(wood*vec2(4.321,89.431)+2.33*bend);
      float lines=n(wood*vec2(16.47,314.76)+ripple*1.471);
      float vessel=n(wood*vec2(43.1,571.)+.67*lines);
      float pore=smoothstep(.63,.938,.33*lines+.82*vessel);
      float cut=lampRib(wood.y*72.+1.73*ripple+.482*bend,.115);
      float rake=.274*(bend-.5)+.437*(ripple-.5)+.243*(lines-.5);
      float layer=clamp(.846+rake-.317*pore-.141*cut+2.14*(ray.r-.161),.271,1.516);
      base*=layer;
      float touch=arm?smoothstep(.64,.957,nn.y)*(1.-smoothstep(.14,.49,abs(st.y-.689))):.0;
      float wear=sat(.236*crown+.449*touch+.12*small-.28*hollows);
      base=mix(base,base*vec3(1.46,1.742,1.47),wear);
      float ink=0.,routed=0.;
      if(arm){
        vec2 pos=vec2(st.x*.754+.5,(.962-st.y)*2.642);
        float tail=leafMask(vec2(8.,672.)+clamp(pos,0.,1.)*vec2(184.,512.));
        float inside=1.-smoothstep(.481,.499,max(abs(pos.x-.5),abs(pos.y-.5)));
        ink=tail*inside*smoothstep(.683,.94,nn.y);
        routed=piping(abs(st.x)-.667,.014)*smoothstep(.721,.921,nn.y);
      }
      if(back){
        float t=(st.y-.043)*22.727;
        float shown=smoothstep(.657,.96,nn.z);
        float band=1.-smoothstep(.41,.511,abs(t-.5));
        ink=chasedVine(vec2(t,abs(st.x)*3.17))*band*shown;
        routed=(piping(st.y-.128,.0054)+piping(st.y-.143,.0022))*shown;
      }
      float gold=ink*sat(.512+.372*small+.247*lines-.173*pore);
      base*=1.-.483*routed;
      base=mix(base,vec3(.624,.323,.086)*(.618+.59*lines),gold);
      metal=.822*gold;
      rough=clamp(.351+.273*(ray.g-.57)+.143*pore+.051*cut+.089*(lines-.51)+
        .164*hollows-.143*wear+.043*routed,.187,.698);
      relief=.00087*ray.r+.000139*lines-.000327*pore-.000157*cut-.00123*routed+.000452*gold;
      finishStrength=.143;
      finishLayer=WOOD;
    }else if(mode==${m.repousse}.){
      // The nib follows the midrib of each raised petal. The tiny cuts
      // are recessed, the outer turned lip remains free to catch light.
      float along=st.y,across=abs(st.x-.3125);
      float tilt=smoothstep(.013,.212,across);
      float cutter=lampRib(along*23.67-tilt*2.631+.132*small,.147);
      float cut=cutter*smoothstep(.019,.047,across)*(1.-smoothstep(.118,.163,across));
      float spine=piping(across-.144,.008);
      float trim=piping(across-.201,.009);
      float patina=sat(.71*spine+.31*cut+.382*hollows+.147*age);
      vec2 surface=vec2(P.x+.227*P.z,P.y+.381*P.x);
      float hammer=n(surface*153.+.417*small);
      base=mix(base,vec3(.164,.071,.017),patina);
      base*=.771+.143*hammer+.211*small+.17*trim+.112*pit;
      rough=.277+.128*patina+.079*(hammer-.4)+.11*hollows-.053*trim;
      metal=.948-.142*patina;
      relief=.000156*hammer-.000718*spine-.000521*cut+.000284*trim;
      finishLayer=BRASS;
      finishStrength=.167;
    }else if(mode==${m.gilt}.||mode==${m.inlay}.||mode==${m.bronze}.||mode==${m.chased}.||
       mode==${m.burnished}.||mode==${m.copper}.||mode==${m.iron}.){
      bool leaf=mode==${m.gilt}.||mode==${m.inlay}.;
      bool rubbed=mode==${m.burnished}.||mode==${m.inlay}.;
      vec4 satin=texture(buildingMaps,vec3(face*.937+stockOrigin*.125,5.))-.502;
      float abrasion=n(face*vec2(12.4,278.83)+streak*.919+3.143*stockOrigin);
      // Gold leaf holds on the high parts. The underlying copper shows at
      // cuts, while the hand-polished rim largely loses its tarnish.
      float recess=sat(.14+.71*hollows+.41*age-.65*crown);
      float rim=sat(crown+.172*streak+.23*float(rubbed));
      float spot=smoothstep(.089,.386,satin.g-.456*satin.r+.21*recess-.12*rim);
      float green=spot*(leaf?.102:.264)*recess*(1.-.733*rim);
      float beaten=n(face*vec2(35.133,31.61)+.797*small+1.239*stockOrigin);
      float dimple=smoothstep(.569,.93,beaten)*(1.-smoothstep(.006,.032,pixel));
      vec3 oxide=mode==${m.iron}.?vec3(.111,.052,.027):vec3(.046,.115,.107);
      base*=.679+.191*streak+.321*small+.114*pit+.547*satin.r+.108*beaten-.053*dimple;
      base=mix(base,oxide,green+.118*age*hollows);
      base=mix(base,vec3(.873,.535,.239),.158*rim*(leaf?.572:.882));
      rough=clamp((leaf?.306:.417)+.091*streak+.097*age+.183*spot*recess+.187*satin.g-
        (rubbed?.041:0.)-.078*rim+.13*(abrasion-.5)+.115*(beaten-.5),.218,.759);
      metal=(leaf?.94:.873)-.273*spot*recess-.116*hollows;
      relief=.000134*abrasion+.000296*satin.r-.000256*spot-.000234*dimple-.000064*age;
      finishLayer=BRASS;
      finishStrength=mix(leaf?.233:rubbed?.36:.551,.93,recess)*(1.-.49*rim);
      if(mode==${m.chased}.){
        // Punched ground between the polished wires, with two staggered
        // rows of dimples. Suppress detail smaller than a pixel.
        vec2 ground=mat2(.89,.456,-.456,.89)*face*vec2(163.,186.);
        ground.x+=.5*floor(ground.y);
        float stamp=length(fract(ground+.191*small+.083*pit)-.5);
        float cut=(1.-smoothstep(.101,.327,stamp))*(1.-smoothstep(.0011,.005,pixel));
        base*=.863-.316*cut+.111*rim;
        rough+=.132*cut-.099*rim;
        relief-=.000368*cut;
      }
    }else if(mode==${m.lacquer}.||mode==${m.oak}.||mode==${m.ebony}.||
      mode==${m.sandal}.||mode==${m.polychrome}.||mode==${m.reed}.){
      bool painted=mode==${m.polychrome}.||mode==${m.lacquer}.;
      vec2 w=fibrePlane(N);
      float swirl=n(w*vec2(1.736,4.147)+.233*small);
      w.y+=.0135*swirl+.004*small;
      vec4 timber=texture(buildingMaps,vec3(w*vec2(.382,.747),7.));
      vec4 chip=texture(buildingMaps,vec3(w*vec2(.267,.492)+.112*swirl,8.));
      float ray=n(w*vec2(2.547,61.7)+swirl*2.356+streak*.538);
      float hair=n(w*vec2(13.957,279.)+ray*1.549);
      float pore=smoothstep(.573,.922,.618*ray+.452*hair+.141*pit);
      float cut=smoothstep(.76,.975,stock.w);
      float pick=smoothstep(.328,.681,chip.r+.107*age+.176*pit+.106*crown);
      float wear=sat(.19*crown+pick);
      float split=smoothstep(.069,.177,.208-timber.r+.036*pore);
      float scale=.198*(ray-.5)+.16*(hair-.5)+.154*(swirl-.5)+.146*(small-.5)+
        2.69*(timber.r-.153)+.137*(chip.r-.279)-.203*split;
      base=lacquerWood(base,painted,wear,cut,clamp(scale,-.51,.682)*(painted?.653:1.),pore,ray,hair);
      base*=.951-.137*hollows;
      rough=clamp((painted?.437:.533)+.384*(timber.g-.628)+.108*pore+.1*split+.164*age+
        .076*pick-.081*crown+.086*(hair-.5),.327,.89);
      relief=.000361*ray+.000246*hair+.00216*timber.r+.00141*chip.r-
        .0013*split-.000454*pore-.000693*pick;
      if(painted)relief*=.716;
      finishLayer=WOOD;
    }`;
  const stones=`
    if(mode==${m.nephrite}.){
      // Veins continue through adjoining facets. The suspended pale
      // mineral is below the polish, so it never dents the upper surface.
      vec2 block=vec2(P.x+.471*P.z-.419*P.y,P.y-.318*P.z+.344*P.x);
      float slab=fBm(block*vec2(8.27,17.61)+small*.762);
      float curl=fBm(block*vec2(19.622,51.)+.926*slab);
      float vein=1.-smoothstep(.004,.037,abs(slab+.292*curl-.734));
      float cloud=smoothstep(.472,.923,slab+.293*curl+.121*pit);
      float dark=smoothstep(.173,.462,slab+.192*curl);
      base*=vec3(.219,.346,.327)*(.327+.631*dark+.916*cloud+.171*curl);
      base=mix(base,vec3(.251,.382,.301),.199*cloud+.106*vein);
      base*=1.-.473*hollows;
      rough=.188+.078*cloud+.061*age+.129*hollows+.037*pit;
      relief=.000033*grainFine+.000038*curl;
    }else if(mode==${m.celadon}.||mode==${m.china}.||mode==${m.amber}.){
      // A dark matrix inside the glass, patches of colour in the middle
      // layer and a milky satin skin. Only the actual light wells emit.
      float quartz=fBm(vec2(face.x*.744+face.y*.336,face.y*3.51)+small*.886);
      float thread=fBm(face*9.32+quartz*2.15);
      float vein=1.-smoothstep(.004,.039,abs(quartz+.142*thread-.694));
      float ice=smoothstep(.39,.907,quartz+.286*thread+.073*pit);
      base*=.418+.541*ice+.413*small+.238*thread+.077*pit;
      base=mix(base,vec3(.273,.361,.342),.168*vein+.093*ice);
      rough=.218+.126*ice+.073*thread+.091*age-.071*crown-.034*vein;
      relief=.000081*vein+.000063*thread;
      if(mode==${m.amber}.){
        if(P.z< -30.||P.y>26.){
          float gap=1.-smoothstep(.231,3.844,abs(P.x));
          float beam=smoothstep(5.213,10.683,P.y);
          glow=base*vec3(1.893,1.625,1.454)*(.063+gap*(.458+1.572*beam));
          if(P.y>26.){
            float z=P.z-(${taijiPlan.lantern.z.toFixed(3)});
            float edge=1.-smoothstep(3.53,5.147,abs(z));
            float crossbar=piping(abs(z)-2.61,.043);
            float fibre=n(P.xz*vec2(8.716,113.97)+.154*small);
            glow*=mix(.36,.974,edge)*(.726+.136*fibre-.214*crossbar);
          }
          lit=false;
        }else glow=base*(.351+.274*ice);
      }
    }`;
  const textiles=`
    if(mode==${m.runner}.){
      float across=abs(st.x-.5)*4.,lengthwise=st.y;
      float selvedge=1.-smoothstep(.013,.078,abs(across-1.702));
      float warp=piping(across-1.679,.071);
      float tie=piping(across-1.991,.022)+piping(across-1.561,.009);
      float braid=wovenRepeat(vec2(lengthwise*.327,(across-1.781)*5.384));
      braid*=smoothstep(1.781,1.827,across)*(1.-smoothstep(1.918,1.962,across));
      vec2 tex=vec2(4.*st.x,lengthwise);
      vec4 pile=texture(buildingMaps,vec3(tex*vec2(.548,.438),9.));
      vec4 silk=texture(buildingMaps,vec3(tex*.902,10.));
      float dye=fBm(tex*vec2(4.611,1.196)+.661*small);
      float nap=dot(pile.ba-.502,vec2(.41,.847));
      float fibre=wovenSilk(tex*vec2(295.,324.));
      float loose=n(tex*vec2(248.23,98.17)+streak*.52);
      // Pile changes direction in small patches. Nap catches a grazing
      // light in the direction of the warp, not like a metal thread.
      float comb=n(tex*vec2(8.121,1.942)+vec2(.24*dye,.56*small));
      float tuft=n(tex*vec2(46.732,21.431)+.683*comb);
      float pressed=smoothstep(.836,1.539,across)+.421*age;
      float binding=lampRib(lengthwise*68.4,.203)*piping(across-1.969,.009);
      float brushed=(comb-.5)*(.84*V.z+.16)+.29*(tuft-.5);
      float edge=sat(warp+tie+.122*selvedge+.52*binding);
      base*=vec3(.931,.729,.703);
      base=mix(base,vec3(.692,.379,.185),.703*edge+.218*braid);
      base*=max(.31,.721+.231*dye+.258*small+.623*(pile.r-.482)+.428*nap+.245*brushed+
        .567*(silk.r-.364)+.16*fibre+.277*(loose-.5)+.187*(tuft-.5)-.104*pressed);
      rough=.796+.108*dye-.168*edge-.066*pressed+.094*brushed;
      metal=.171*edge+.082*braid;
      relief=.000681*loose+.00181*pile.r+.00051*fibre+.00058*edge+.000684*braid+
        .000723*silk.r+.000643*tuft+.000692*binding;
    }else if(mode==${m.gauze}.||mode==${m.damaskSilk}.||mode==${m.standard}.||
        mode==${m.velvet}.||mode==${m.quilt}.||mode==${m.cord}.){
      bool sheer=mode==${m.gauze}.;
      bool flag=mode==${m.standard}.;
      bool heavy=mode==${m.damaskSilk}.&&P.z> -19.;
      vec2 uv=sheer||heavy?st*(heavy?1.52:abs(P.x)<9.?2.57:P.z<4.?2.692:4.23):flag?st*vec2(1.41,7.92):face;
      float selvage=min(st.x,1.-st.x);
      float couch=0.,seam=0.;
      if(sheer||heavy){
        vec2 pt=vec2(sat(st.x),clamp(st.y,.001,.498));
        couch=leafMask(vec2(1024.,1344.)+pt*1024.);
        seam=1.-smoothstep(.006,.021,selvage);
        float straight=.882*piping(selvage-.139,.0036)+.459*piping(selvage-.146,.0012)
                      +.639*piping(selvage-.027,.00155);
        couch=mix(couch,straight,smoothstep(.379,.477,st.y));
      }
      if(flag){
        float a=abs(2.*st.x-1.);
        float notch=st.y-.126*a;
        float fern=a-.697+.211*cos(3.74*st.y);
        float tip=1.-smoothstep(.187,.41,st.y);
        couch=piping(a-.897,.019)+piping(a-.804,.008)+piping(notch-.058,.004)
          +piping(fern,.018)*tip+piping(a-(1.-st.y)*2.24,.031)*smoothstep(.68,.747,st.y);
        float band=st.y-.523;
        couch+=wovenRepeat(vec2(st.y*.713,st.x))*.122;
        couch+=piping(abs(band)+a*.121-.112,.004);
        seam=1.-smoothstep(.012,.031,selvage);
      }
      bool seatSilk=mode==${m.quilt}.||mode==${m.velvet}.;
      if(seatSilk)uv=P.xz+vec2(.122*P.y,.235*P.y);
      vec4 damask=texture(buildingMaps,vec3(uv*.647,10.));
      vec4 linen=texture(buildingMaps,vec3(uv*vec2(.869,.476),9.));
      float warp=n(uv*vec2(291.4,2.81)+.365*small);
      float silk=wovenSilk(uv*vec2(431.,477.));
      float bias=n(uv*vec2(22.3,3.26)+.77*warp);
      float yarn=.461*(damask.r-.36)+.526*(linen.r-.51)+.241*(warp-.5)+.087*silk;
      float satin=1.-smoothstep(.258,.928,abs(dot(V,nn)));
      if(seatSilk){
        bool pad=mode==${m.quilt}.;
        vec2 textile=P.xz+vec2(0.,pad?${-(taijiPlan.throne+pad.offset)}:25.999);
        vec2 span=pad?vec2(${pad.half},${pad.depth}):vec2(1.033,.168);
        float pressure=1.-smoothstep(.126,.941,length(textile*vec2(.902,1.783)));
        float slope=1.-abs(nn.y);
        float radius=pad?${pad.radius}:.038;
        vec2 edge=abs(textile)-span+radius;
        float border=length(max(edge,0.))+min(0.,max(edge.x,edge.y))-radius;
        // Weave around the roll of the lip. The narrow stitched band runs
        // between the main repeat and the brushed silk of the side panel.
        vec2 field=textile+sign(textile)*smoothstep(span-.12,span,abs(textile))*.046*slope;
        field+=.00148*vec2(bias-.5,warp-.5)+.034*pressure*vec2(textile.y,-textile.x);
        float bloom=brocade(field*(pad?3.517:5.42));
        float nap=n(field*vec2(17.02,4.717)+.421*small);
        float spun=lampRib(256.36*field.x-64.09*field.y+.118*warp,.164);
        float floss=lampRib(106.74*field.y+26.69*field.x+.217*warp,.191);
        float along=dot(textile,vec2(1.519,1.697));
        float drift=.0017*(bias-.5)+.00086*(warp-.5);
        float sel=border+(pad?.081:.044)+drift;
        float borderWidth=pad?.049:.027;
        float outer=sel/borderWidth+.5;
        float framed=1.-smoothstep(.48,.527,abs(outer-.5));
        float vine=chasedVine(vec2(outer,along*1.526))*framed;
        float cord=piping(abs(outer-.5)-.512,.041);
        float dart=piping(abs(outer-.5)-.667,.016);
        float stabs=lampRib(along*62.71+.136*warp,.297);
        float trim=sat(.722*vine+.661*cord+.481*dart*stabs);
        float motif=bloom*(1.-smoothstep(-.941,-.732,outer))*(1.-.728*slope);
        float stitch=pad?1.-smoothstep(.0014,.0069,abs(border+drift+${pad.seam})):
          1.-smoothstep(.031,.169,abs(outer+.997));
        float glint=dot(V.xz,vec2(.627,.779))*(.184+.209*pressure);
        float caught=smoothstep(.311,.867,nap+.326*glint);
        yarn+=.66*(damask.r-.421)-.092*pressure+.122*motif-.187*framed;
        yarn+=.136*(floss-.412)+.32*(nap-.47)+.077*pit+glint*(nap-.37);
        float lifted=.538+.337*spun+.282*floss+.284*caught-.089*pressure;
        couch+=sat(.379*motif+.679*trim)*lifted;
        seam+=.366*stitch+.421*slope;
        base*=vec3(.536,.477,.576)*(.879+.181*pit+.316*caught);
        base*=1.-.327*cord-.23*framed-.261*stitch;
      }
      if(mode==${m.cord}.)yarn+=.129*(silkFibre(st,grainFine)-.826);
      base*=max(.34,.861+.169*bias+.144*small+yarn-.198*seam);
      vec3 giltThread=seatSilk?vec3(.478,.237,.082):vec3(.881,.516,.198);
      base=mix(base,giltThread*clamp(.942+yarn,.32,1.92),.932*sat(couch));
      rough=.688+.123*bias-.274*couch+.049*age-.058*satin;
      metal=.471*sat(couch);
      relief=.000246*silk+.000161*warp+.00136*couch+.00023*seam+.00097*linen.r+.00051*damask.r;
      if(sheer){
        // Yarn bundles make narrow irregular slubs. A low-frequency
        // rib survives at distance, the individual filaments do not.
        float reed=lampRib(uv.x*86.3+.177*bias+.072*small,.127);
        float pick=lampRib(uv.y*156.7+.196*warp,.118);
        float slub=n(uv*vec2(86.1,9.73)+.248*bias);
        float grain=.61*(slub-.5)+.39*(warp-.5)+.243*(reed-.254)+.194*(pick-.236);
        float pleat=sat(1.-abs(abs(P.x)<9.?nn.z:nn.x));
        float twill=piping(selvage-.018,.0013)*(.46+.54*lampRib(uv.y*101.,.21));
        float stitch=piping(st.y-.004,.0016)*lampRib(uv.x*137.,.31);
        float binder=lampRib(uv.y*87.84+uv.x*63.25+.117*warp,.173);
        float gilt=sat(couch);
        float heart=sat(.46-.532*grain+.18*pleat+.13*(1.-bias));
        base*=mix(vec3(.641,.452,.477),vec3(.693,.562,.533),gilt)*
          (1.132-.327*heart+.288*grain-.277*pleat+.231*gilt*(binder-.35));
        base+=vec3(.097,.032,.016)*(twill+stitch);
        rough+=.037+.12*heart-.073*gilt*binder;
        metal*=.519+.323*binder;
        relief+=.00067*(twill+stitch)+.000298*grain+.00028*binder*gilt;
        float thickness=2.125+.949*heart+.526*bias+1.93*pleat+1.42*satin+.181*grain;
        coverage=1.-exp(-thickness-2.17*gilt-1.81*seam);
      }
    }`;
  const glazes=`
    else if(mode==${m.paper}.||mode==${m.glass}.||mode==${m.lamp}.){
      vec4 cloth=texture(buildingMaps,vec3(face*vec2(.736,.784)+stockOrigin,9.));
      float reed=n(face*vec2(117.94,24.3)+small);
      float thread=wovenSilk(face*vec2(273.,334.));
      float yarn=.641+.254*small+.273*reed+.158*thread+.574*(cloth.r-.499);
      rough=.731;relief=.000436*cloth.r+.000142*reed;
      base*=yarn;
      if(mode==${m.glass}.)glow=base*vec3(.121,.185,.227)*(.391+small);
      if(mode==${m.lamp}.){
        if(color.g>.48){
          vec2 uv=st-.5;
          float hot=1./(1.+4.72*dot(uv,uv));
          float join=smoothstep(.34,.5,max(abs(uv.x),abs(uv.y)));
          float rib=lampRib(uv.y*7.123+.022*small,.031);
          glow=base*vec3(1.594,.944,.517)*(.229+1.441*hot)*(1.-.45*join-.187*rib);
          base*=.177;
        }else{
          float red=1.-smoothstep(.18,1.895,abs(P.y-5.84));
          float band=lampRib(6.*st.x,.04);
          float slub=n(vec2(st.x*177.21,P.y*13.738)+.373*small);
          float rib=lampRib(P.y*11.26+.031*slub,.032);
          float seam=smoothstep(.323,.459,abs(st.y-.252));
          base*=vec3(.682,.631,.681)*(.812+.327*slub-.184*band-.107*rib-.279*seam);
          relief+=.000186*slub+.000349*band+.000276*rib;
          glow=base*vec3(.174,.118,.082)*(.138+.321*red)*(1.-.48*band-.26*rib);
        }
      }
    }else if(mode==${m.glaze}.){
      vec4 firing=texture(buildingMaps,vec3(face*.269,12.));
      vec2 spread=fwidth(st);
      float tile=textureGrad(grain,(floor(st)+.5+stockOrigin)/256.,
        dFdx(st)/256.,dFdy(st)/256.).r;
      float channel=lampRib(st.x,.12)-.24;
      float seam=lampRib(st.y,.056)-.112;
      float dust=smoothstep(.508,.85,firing.a+.272*small+.112*age);
      base*=.462+.301*small+.319*tile+.538*firing.g+
        .18*channel-.231*seam+.058*(1.-smoothstep(.04,.3,spread.x));
      base=mix(base,vec3(.098,.104,.075),dust*.362);
      rough=.399+.19*age+.241*(tile-.41)+.099*dust;
      relief=.00113*firing.r+.000717*streak+.000516*pit+.0012*channel-.00059*seam;
      finishLayer=STONE;
    }else if(mode==${m.skyWall}.||mode==${m.roofSlate}.){
      base*=.812+.298*small+.176*pit;
      if(mode==${m.roofSlate}.){
        // Tile shadows in the lower wards follow the run of each
        // individual hip. Reject frequencies smaller than a pixel.
        float halfHip=abs(N.z)>abs(N.x)?P.x:P.z;
        float flute=lampRib(halfHip*2.394,.149);
        float course=lampRib(st.y*18.6,.091);
        float drip=1.-smoothstep(.012,.128,st.y);
        float cut=lampRib(halfHip*.81,.147);
        base*=.819+.43*flute-.299*course+.139*cut-.361*drip+.174*small;
        base=mix(base,vec3(.114,.067,.046),.418*piping(st.y-.004,.018));
      }else if(P.y>0.){
        // These window leaves sit in the shadow of a deep projecting
        // eave. Their own rails and posts interrupt the paper at each bay.
        float edge=(1.-smoothstep(.47,1.,st.y))*(.62+.38*smoothstep(.0,.21,st.y));
        float count=max(1.,floor(panelSize.x/(P.y>20.?6.23:7.29)+.5));
        float pane=st.x*count;
        float bay=textureLod(grain,(vec2(floor(2.*pane),1.)+.5+floor(stockOrigin))/256.,0.).r;
        float mullion=lampRib(st.y*panelSize.y*.458,.032);
        float light=smoothstep(-.11,.27,st.y)*(1.-smoothstep(.524,.942,st.y));
        float post=lampRib(pane,.18);
        float lattice=lampRib(pane*8.,.083)*smoothstep(.551,.72,st.y);
        vec3 tint=mix(vec3(.519,.644,.733),vec3(1.063,.911,.766),bay*bay);
        base*=tint*max(.09,.136+.426*edge+.381*bay+.397*light-.26*mullion-.355*post-.26*lattice);
      }else if(abs(N.y)<.467&&panelSize.y<4.31){
        float bay=lampRib(st.x*panelSize.x*.611,.137);
        float dark=lampRib(st.y*panelSize.y*1.177,.13);
        float light=smoothstep(.129,.84,st.y);
        base*=.786+.361*light-.208*bay-.178*dark;
        base+=vec3(.084,.059,.031)*light*(1.-bay)*(1.-dark)*smoothstep(.32,.73,small);
      }
      rough=.788;
    }`;
  const masonry=`
    {
      bool court=mode==${m.porphyry}.;
      bool paved=mode==${m.pavement}.;
      bool plaster=mode==${m.plaster}.||mode==${m.wallBlue}.;
      bool stepStone=mode==${m.stoneStep}.;
      vec2 uv=face;
      float grout=0.,joint=0.,stone=small,grainCut=.5;
      if(paved||court){
        vec2 slab=court?vec2(1.876,1.266):vec2(2.347,1.564);
        vec2 b=P.xz/slab;
        b.x+=.5*mod(floor(b.y),2.);
        vec2 rim=(.5-abs(fract(b)-.5))*slab;
        float s=min(rim.x,rim.y);
        float footprint=.5*max(fwidth(P.x),fwidth(P.z));
        float d=s+.0029*(grainFine-.5);
        grout=piping(d,.0032);
        joint=1.-smoothstep(.002-1.27*footprint,.012+1.27*footprint,d);
        joint*=min(1.,.02/max(.017,footprint));
        vec2 cell=floor(b);
        stone=textureLod(grain,(cell+.5)/256.,0.).r;
        grainCut=textureLod(grain,(cell+vec2(86.5,123.5))/256.,0.).r;
        uv=mat2(.943,.333,-.333,.943)*face+.316*stone;
      }
      float wash=fBm(uv*vec2(1.473,3.57)+small*1.113);
      float cloud=fBm(uv*vec2(4.734,9.56)+wash*2.779);
      float vein=1.-smoothstep(.006,.036,abs(wash+.186*cloud-.674));
      float mark=smoothstep(.548,.789,cloud+.093*pit+.067*streak);
      float traffic=smoothstep(2.,2.9,abs(P.x))*(1.-smoothstep(4.6,7.729,abs(P.x)));
      base*=max(.284,.573+.346*wash+.264*cloud+.173*stone+.117*pit-.18*mark+.069*vein);
      base*=1.-.247*joint-.551*grout;
      finishLayer=plaster?PLASTER:STONE;
      relief=.00127*cloud-.00111*mark+.00073*wash;
      rough=plaster?.587+.176*wash:.479+.18*wash;
      if(paved||court||stepStone){
        float gold=0.;
        if(paved)gold=pavingLine(P.xz)*smoothstep(.78,.979,nn.y);
        if(court&&nn.y>.68){
          gold=islandLine(P.xz)*smoothstep(.78,.979,nn.y);
          // A band of pale stone turns from the bridge towards each
          // wing of the stair. Its brass margins follow the curve.
          float x=abs(P.x);
          vec2 offset=max(vec2(0.),vec2(16.42-x,118.38-P.z));
          float d=length(offset)-11.415;
          float width=1.232+.576*smoothstep(4.7,17.42,x);
          float extent=smoothstep(102.67,104.51,P.z)*(1.-smoothstep(127.27,134.58,P.z));
          float stripe=1.-smoothstep(width-.052,width+.021,abs(d));
          float braid=piping(abs(d)-width,.12)+piping(abs(d)-width-.197,.035);
          float fine=piping(d-.737*width,.034);
          float ivory=extent*stripe;
          base=mix(base,vec3(.641,.571,.493)*(.579+.331*wash+.137*small+.246*stone-.13*mark),ivory);
          gold=sat(gold*(1.-ivory)+extent*(braid+fine));
        }
        if(stepStone){
          // Cut all courses in world space so the brass flows continuously
          // from each tread, around the worn nose and down its riser.
          float x=abs(P.x);
          gold=max(piping(x-.61,.046),max(piping(x-.86,.063),piping(x-2.83,.043)));
          float row=floor(.5-P.y/.18);
          float depth=69.74+.58*row-P.z;
          float fp=max(.003,fwidth(P.z));
          float intoRise=1.-smoothstep(.0,.183+.25*fp,abs(.575-depth));
          float occlusion=1.-smoothstep(.013,.071+.45*fp,abs(.575-depth));
          float arris=1.-smoothstep(.006,.056+.327*fp,abs(depth-.002));
          float visible=1.-smoothstep(.083,.302,fp);
          float top=smoothstep(.56,.91,N.y);
          // The riser hides the back of the next block in a steep view.
          // A narrow, rubbed nose breaks the pale surface on the front.
          float soft=1.-smoothstep(.015,.176,abs(depth-.005));
          float bed=top*visible*(.156*intoRise+.345*occlusion+.359*arris+.051*soft);
          float under=1.-smoothstep(.008,.066,abs(P.y+.18*row));
          base*=max(.146,.518+.065*small+.083*cloud-bed-.109*(1.-top)*under);
          base*=mix(vec3(.693,.862,1.092),vec3(1.063,.953,.854),smoothstep(-6.84,-2.56,P.y));
          gold*=1.-.491*bed;
        }
        float tarnish=smoothstep(.583,.774,.73*wash+.35*small+.136*pit);
        float edge=1.-smoothstep(.371,1.117,abs(abs(P.x)-2.421));
        base*=paved?vec3(.726,.776,.851):vec3(1.);
        base=mix(base,vec3(.719,.421,.136)*(.694+.246*small+.271*cloud-.203*tarnish),gold);
        metal=(.824-.145*tarnish)*gold;
        rough=.468+.132*wash+.106*mark-.069*traffic+.186*joint;
        rough+=.116*(stone-.5)+.139*(grainCut-.5);
        if(stepStone)rough+=.092;
        if(court)rough+=.111;
        rough=mix(rough,.299+.193*tarnish+.086*streak,gold);
        // Honed marble retains pores but has much lower slopes than the
        // quarried faces in the wall. Brass is set in separate narrow cuts.
        finishStrength=mix(stepStone?.68:court?.526:.439,.202,gold);
        relief=relief*(stepStone?.61:.234)-.00172*joint-.00122*grout+.00072*gold;
        relief+=.00017*gold*(streak-.5);
        base*=1.-.169*grout-.067*joint;
        if(paved){
          float stitch=smoothstep(1.96,2.099,abs(P.x))*(1.-smoothstep(65.891,66.029,P.z));
          float tuck=1.-smoothstep(65.92,65.972,P.z);
          base*=1.-.527*edge*(tuck-stitch)*(1.-smoothstep(2.003,2.071,abs(P.x)));
        }
      }else if(mode==${m.stoneWhite}.)rough-=.109;
    }`;
  // In taijiFamily order. All four variants use the same lighting,
  // reflection probes, texel scale and contact atlas.
  return [fittings,stones+glazes,textiles,masonry].map(body=>
    common+body+'\n    rough=clamp(rough,.163,.939);\n');
}
