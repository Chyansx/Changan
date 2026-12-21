// The exposed crest of a fillet, sheltered pockets of cast metal and the
// wide bronze body lose their polish at different rates. Work in metres
// so the fretting follows a casting through the seams of its sections.
const xuanduMetal=`if(mode==39.||mode==40.){
      finishLayer=BRASS;
      vec2 uv=vec2(P.x+.566*P.z+.392*P.y,P.y-.283*P.z+.213*P.x);
      vec4 pitting=texture(buildingMaps,vec3(uv*.588,5.))-.502;
      float gilded=mode==39.?1.:0.;
      float hammer=n(uv*43.2+pitting.ba*.613);
      float line=n(uv*vec2(12.,231.)+streak*.895);
      float reliefEdge=smoothstep(4.,59.,length(fwidth(N))/max(.0001,length(fwidth(P))));
      float drip=n(uv*vec2(18.47,2.01)+hammer*.441);
      float oxide=smoothstep(.059,.36,pitting.g-.36*pitting.r+.123*age+.133*hollows+.116*(drip-.54));
      oxide*=.85-.494*gilded;
      float burnish=sat(.26*gilded+.438*reliefEdge+.44*max(0.,nn.y))*(1.-oxide);
      base*=.664+.134*line+.192*hammer+.193*small+.124*pit+.923*pitting.r;
      base=mix(base,vec3(.041,.114,.103)*(.69+.54*drip),oxide*(.478+.28*hollows));
      base*=.936+.241*burnish;
      rough=.442+.111*hammer+.093*pitting.g+.179*oxide-.066*gilded-.168*burnish;
      metal=clamp(.809+.115*gilded-.369*oxide,.371,.977);
      relief=.00024*line+.00061*hammer+.00148*pitting.r-.000637*oxide;
    }`;

// All fine relief is in world units. The grooves in the roofs, the margins
// of the pool and the long fibres of a board each have a different datum.
function xuanduSurfaces(){
  const m=xuanduFinish;
  return `
    ${yuhengAge}
    ${yuhengSurfaces(false,xuanduMetal)}else if(mode==${m.glaze}.){
      // Round cover tiles lap the pan tiles. Stagger the butt joints
      // between the two runs and keep the dark reveal below each lip.
      vec2 span=fwidth(st),resolve=1.-smoothstep(vec2(.13),vec2(.62),span);
      float roll=abs(fract(st.x+.5)-.5);
      float crown=1.-smoothstep(.14,.226,roll);
      float gutter=1.-smoothstep(.015,.083,abs(roll-.214));
      float column=floor(st.x+.5*step(roll,.19));
      float start=n(vec2(column+.37*crown,52.13))-.5;
      float cap=st.y+.397*crown+.109*start-.054*crown*cos(11.6*roll);
      float row=fract(cap);
      vec2 cycle=vec2(column+.52*crown,floor(cap));
      float variation=n(cycle*1.827+3.17);
      float edge=clamp(.63*span.y,.015,.29);
      float lip=1.-smoothstep(.046-edge,.046+edge,abs(row-.061));
      float arris=1.-smoothstep(.017-edge,.017+edge,abs(row-.974));
      float kiln=mix(.516,variation,resolve.x*resolve.y);
      float run=n(st*vec2(13.13,.97)+.252*small);
      vec4 clay=texture(buildingMaps,vec3(q*1.198,1.))-.502;
      float dust=smoothstep(.417,.852,.567*small+.43*run+clay.r+.14*hollows);
      float weather=(.11+.47*dust+.09*pit)*(.39+.61*gutter)*resolve.x;
      base*=.529+.577*kiln+.17*run+.131*small+.797*clay.r;
      base*=1.+(.15*crown-.271*gutter-.05)*resolve.x-(.55*lip-.197*arris)*resolve.y;
      base=mix(base,vec3(.072,.076,.056),.467*weather);
      base+=vec3(.022,.016,.01)*arris*dust*resolve.y;
      rough=clamp(.546+.16*kiln+.23*weather+.176*clay.g-.13*crown*resolve.x,.38,.899);
      relief=(.0028*arris-.0052*lip)*resolve.y+.0019*clay.r-.0033*gutter*resolve.x;
    }else if(mode==${m.oak}.||mode==${m.inkwood}.){
      finishLayer=WOOD;
      // Follow the diagonal of the residence. A rail has grain along the
      // span, while the grain on a post runs continuously up through its foot.
      vec2 g=P.xz;
      if(P.y>8.3&&P.z< -72.&&P.x< -16.)g=housePlan(P.xz);
      if(abs(nn.y)<.61)g=vec2(g.x+g.y,P.y);
      if(panelSize.y>panelSize.x)g=g.yx;
      float turn=n(g*vec2(.782,5.48)+.24*small);
      float ray=n(g*vec2(2.4,42.7)+turn*2.377);
      float fibre=n(g*vec2(7.03,177.)+ray*.914);
      float pore=smoothstep(.527,.818,ray+.22*fibre+.07*pit);
      float wear=smoothstep(.492,.891,turn+.167*age);
      float split=smoothstep(.698,.883,.78*ray+.36*fibre+.121*pit);
      base*=.502+.345*ray+.262*turn+.252*fibre+.149*pit-.277*pore-.17*split;
      base=mix(base,base.g*vec3(1.532,1.092,.86),.354*wear);
      rough=.437+.128*pore+.078*wear+.057*age+.074*split;
      relief=.00084*ray+.00031*fibre-.00077*pore-.00049*split;
      if(mode==${m.inkwood}.)rough+=.061;
    }else if(mode==${m.jade}.){
      vec2 xy=vec2(.81*P.x+.693*P.z,P.y+.347*P.z);
      float swirl=fBm(xy*vec2(1.687,4.274));
      float grain=fBm(xy*vec2(5.41,12.74)+swirl*4.43+small*.518);
      float band=1.-smoothstep(.005,.032,abs(grain+.316*swirl-.762+pit*.017));
      float cloud=smoothstep(.461,.742,.547*swirl+.47*grain+.095*small);
      float edge=fifth(1.-sat(dot(nn,V)));
      base*=.518+.379*grain+.174*cloud+.312*swirl+.103*pit;
      base+=vec3(.013,.023,.019)*band*(.26+.73*cloud);
      glow=(.006+.14*edge)*base*(.53+.68*cloud);
      rough=.325+.122*age+.108*cloud-.059*grain;metal=.036;
      relief=.000138*grain+.000056*band+.000047*pit;
    }else if(mode==${m.silk}.){
      float height=(P.y-${xuanduPlan.home.y+xuanduPlan.home.deck+xuanduPlan.study.slit.low})/
        ${xuanduPlan.study.slit.high-xuanduPlan.study.slit.low};
      float reed=lampRib(height*146.+.147*pit,.155);
      float shine=smoothstep(.04,.31,height)*(1.-smoothstep(.897,1.,height));
      float west=step(housePlan(P.xz).x,${xuanduPlan.home.study});
      float power=mix(.326,3.321,shine)*(.261+.739*west);
      glow=vec3(1.116,1.05,.882)*power*(.919+.148*small+.072*pit-.043*reed);
      lit=false;
    }else if(mode==${m.rice}.||mode==${m.opal}.){
      bool shell=mode==${m.opal}.;
      float pulp=n(q*vec2(14.,61.)+.831*small)-.5;
      float seam=lampRib(P.y*46.+.082*pulp,.124);
      float paper=1.+.107*pit+.135*pulp+.116*(small-.5)-.071*seam;
      float centre=1.-.429*sq(1.-sat(dot(nn,V)));
      float cloud=.737+.455*n(P.xz*.537+P.y*.491);
      vec2 h=housePlan(P.xz);
      float room=houseInside(housePlan(P.xz+.094*nn.xz),P.y);
      float bay=1.-smoothstep(.19,2.57,abs(h.x+8.26));
      float window=room*bay*smoothstep(1.62,3.16,h.y);
      float back=room*(1.-smoothstep(-6.411,-5.411,h.y));
      float head=smoothstep(11.98,13.267,P.y);
      float reading=room*(1.-smoothstep(-5.4,-3.71,h.x));
      vec3 sky=shell?vec3(.531,.842,.879):vec3(1.16,.778,.415);
      sky=mix(sky,vec3(.432,.791,.888),max(window,room*.739));
      float bright=shell?.343:.186;
      bright+=.089*smoothstep(5.,11.,P.y);
      bright=mix(bright,.132+.149*head,room);
      bright*=1.-.311*reading;
      bright=mix(bright,.027+.296*head,reading*back);
      bright+=.887*window;
      // Framed panes receive less light at the rebate. Reflected warmth
      // sits low in the bays with a lamp. The blue moon window remains
      // the brightest opening in the study.
      vec2 inset=min(st,1.-st);
      float frame=smoothstep(.011,.231,min(inset.x,inset.y));
      float shadow=fBm(vec2((P.x+P.z)*.982,P.y*.672)+.32*small);
      float bounce=smoothstep(.31,.861,shadow+.069*age);
      float litPane=mix(.381+.461*frame+.378*bounce,1.,max(room,window));
      float lamp=1.-smoothstep(.261,1.,abs(st.y-.341)*1.739);
      sky=mix(sky,vec3(1.06,.799,.466),(.181+.428*lamp)*bounce*(1.-room));
      glow=base*sky*paper*cloud*centre*bright*(.535+.465*skyAccess)*litPane;
      base*=(shell?.171:.381)*(1.-.82*room);
      rough=shell?.39:.72;
      relief=.00019*seam+.00017*pulp;
    }else if(mode==${m.lintel}.){
      vec3 signboard=texture(plaque,st).rgb;
      float gold=smoothstep(.43,.67,signboard.r);
      base=signboard*signboard*(.781+.294*small+.146*streak);
      glow=base*(.201+.353*gold);
      finishLayer=BRASS;
      metal=.226+.651*gold;rough=.459-.15*gold;
      relief=gold*.00156+.00012*pit;
    }else if(mode==${m.glass}.||mode==${m.flame}.){
      float wick=sat(dot(nn,V));
      float core=sin(PI*clamp(st.y,0.,1.));
      float slub=n(q*vec2(138.,17.)+.772*small);
      float laid=lampRib(P.y*59.+slub*.147,.082);
      float silk=.836+.139*slub+.116*small+.081*pit-.077*laid;
      glow=mix(vec3(.993,.367,.089),vec3(3.112,1.539,.413),wick*wick);
      glow*=silk*(.703+.34*core)*(.491+.741*base);
      if(mode==${m.flame}.)glow=mix(vec3(5.7,3.51,1.613),vec3(4.168,1.523,.213),st.y);
      lit=false;
    }else if(mode==${m.reed}.||mode==${m.brush}.||mode==${m.cedar}.){
      bool bark=mode==${m.cedar}.;
      vec2 fibre=vec2(P.x+P.z,P.y);
      float twist=n(fibre*vec2(3.61,1.842)+small*.557);
      float fissure=n(fibre*vec2(31.63,3.826)+twist*2.184);
      float split=n(fibre*vec2(120.,12.41)+fissure*.625);
      float cut=1.-smoothstep(.137,.365,fissure+.131*pit);
      base*=.549+.483*twist+.278*split+.231*small-(bark?.447:.198)*cut;
      if(bark){
        // Project the bark along the grain. Blend through forks using
        // the geometric normal. A darker cork layer shows in the scars.
        vec3 w=nn*nn;w*=w;w/=dot(w,vec3(1.));
        vec3 t=P*vec3(.718,.532,.718);
        t.y+=.034*twist;
        vec4 side=texture(buildingMaps,vec3(t.zy,9.))-.502;
        vec4 top=texture(buildingMaps,vec3(t.xz,9.))-.502;
        vec4 front=texture(buildingMaps,vec3(t.xy,9.))-.502;
        vec4 wood=side*w.x+top*w.y+front*w.z;
        vec3 bumps=vec3(0.,side.a,side.b)*w.x+vec3(top.b,0.,top.a)*w.y+
          vec3(front.b,front.a,0.)*w.z;
        float scars=1.-smoothstep(-.181,.037,wood.r-.068*cut);
        float bloom=smoothstep(.452,.797,.42*twist+.34*small+.32*age-.469*wood.g);
        base*=clamp(1.086+2.886*wood.r-.349*scars,.179,2.113);
        base+=vec3(.026,.037,.019)*bloom;
        nn=normalize(nn+bumps*1.364);
        rough=clamp(.827+.297*wood.g+.054*fissure,.543,.968);
        relief=.0061*wood.r+.0032*fissure-.0049*scars;
      }else{
        float stain=n(fibre*vec2(7.84,.619)+twist*.294);
        base*=.626+.127*fract(st.y)+.324*stain;
        base=mix(base,vec3(.102,.116,.064),.124*cut);
        rough=.631+.193*age-.094*twist;
        relief=.000673*(fissure+.33*split-.67*cut);
      }
    }else if(mode==${m.earth}.||mode==${m.loam}.||mode==${m.range}.){
      // Ground normals follow the slope at the water's edge. A smoothed
      // vertex normal can face away from the eye on a grazing triangle.
      bool pot=mode==${m.loam}.,farSlope=mode==${m.range}.;
      if(!pot)nn=normalize(N);
      float wet=pot||farSlope?0.:1.-smoothstep(-.24,1.26,st.y+.47*(small-.5));
      float steep=1.-smoothstep(.352,.892,nn.y);
      float drift=fBm(P.xz*.389+.136*small);
      float trail=pot?1.:farSlope?0.:1.-smoothstep(-.568,.181,
        st.x+.964*(small-.5)+1.081*(drift-.5)+.361*pit);
      float path=trail*(1.-steep);
      float thaw=smoothstep(.267,.728,drift+.156*(small-.5)+.166*pit);
      float steps=smoothstep(.21,.764,n(P.xz*.817+drift*.491));
      // Two headings for the same scan share a broad, stationary mask.
      // Rotate the packed tangent normals back before combining them.
      mat2 turn=mat2(.8,.6,-.6,.8);
      vec2 uv=P.xz+.107*vec2(drift,small);
      vec4 grainA=texture(buildingMaps,vec3(uv*.218,6.))-.502;
      vec4 grainB=texture(buildingMaps,vec3(turn*uv*.291,6.))-.502;
      vec4 dustA=texture(buildingMaps,vec3(uv*.263,7.))-.502;
      vec4 dustB=texture(buildingMaps,vec3(turn*uv*.329,7.))-.502;
      grainB.ba=grainB.ba*turn;dustB.ba=dustB.ba*turn;
      vec4 sod=mix(grainA,grainB,steps);
      vec4 loam=mix(dustA,dustB,steps);
      // Fray the shoulders where grass pokes through. Leave the packed
      // centre light and pick out the pale aggregate in the scan.
      float turf=smoothstep(.138,.392,-loam.r+.69*loam.g+.037*small);
      float shoulder=1.-smoothstep(.2,2.66,abs(st.x));
      path=smoothstep(.02,.98,path+.463*sod.r+.102*pit)*(1.-.663*turf*shoulder);
      vec4 dirt=mix(sod,loam,max(path,.63*wet));
      vec3 grass=mix(vec3(.041,.062,.032),vec3(.117,.147,.053),thaw);
      grass=mix(grass,vec3(.084,.082,.051),sat(.628*wet+.68*steep));
      vec3 sand=mix(vec3(.121,.098,.067),vec3(.258,.213,.157),drift);
      if(!pot)base=mix(grass,sand,path);
      if(farSlope){
        float woods=smoothstep(.19,.835,fBm(P.xz*.044+drift*.57));
        vec3 hillside=mix(vec3(.031,.063,.051),vec3(.079,.116,.067),woods);
        base=mix(base,mix(hillside,vec3(.121,.126,.118),sat(st.y+.37*steep)),st.x);
      }
      float grit=dirt.r*(3.28-.682*path);
      base*=max(.328,.651+.426*drift+.239*small+.212*pit+grit)*(1.-.47*wet);
      float shard=smoothstep(.126,.316,loam.r+.073*small+.162*pit)*path;
      if(!pot)base=mix(base,vec3(.317,.285,.237)*(.51+.91*small)+vec3(.09,.073,.06)*pit,shard);
      rough=clamp(.839+.31*dirt.g-.301*wet,.399,.946);
      nn=normalize(nn+vec3(dirt.b,0.,dirt.a)*(1.412-.382*path));
      relief=.0037*shard+.0072*drift+.00117*pit+.0098*dirt.r+.00163*small;
    }else if(mode==${m.rock}.||mode==${m.moss}.||mode==${m.figure}.){
      vec3 face=cross(dFdx(P),dFdy(P));
      face/=max(.0000001,length(face));
      nn=normalize((dot(N,face)<0.?-N:N)+.248*face);
      // Unwrap the same scan across the horizontal shelves and the steep
      // faults. Weight by the fourth power so no projection dominates a seam.
      vec3 w=nn*nn;w*=w;w/=dot(w,vec3(1.));
      vec3 block=P*vec3(.427,.546,.427);
      block.y+=.089*P.x-.119*P.z;
      vec4 side=texture(buildingMaps,vec3(block.zy,8.))-.502;
      vec4 top=texture(buildingMaps,vec3(block.xz,8.))-.502;
      vec4 front=texture(buildingMaps,vec3(block.xy,8.))-.502;
      vec4 bed=side*w.x+top*w.y+front*w.z;
      vec3 chips=vec3(0.,side.a,side.b)*w.x+vec3(top.b,0.,top.a)*w.y+
        vec3(front.b,front.a,0.)*w.z;
      vec2 slope=vec2(P.x+.64*P.z+.31*P.y,P.y-.377*P.x+.453*P.z);
      float fold=fBm(slope*vec2(.684,.247)+small*.102);
      float shard=n(slope*vec2(4.617,1.54)+fold*2.91);
      float strata=fBm(slope*vec2(2.132,5.831)+2.746*fold+.359*shard);
      float vein=1.-smoothstep(.003,.026,abs(strata+.328*fold-.703));
      float split=1.-smoothstep(.059,.163,strata+.226*shard+.096*pit-.171);
      float plane=smoothstep(.313,.798,fold+.273*shard+.137*pit);
      float green=smoothstep(.479,.84,.341*nn.y+.583*fold+.308*small+.132*pit+.32*bed.g-.144);
      float water=P.y<4.?-.61:8.926;
      float damp=1.-smoothstep(.04,1.46,abs(P.y-water)+.612*(small-.5)+.42*bed.r);
      vec3 moss=mix(vec3(.023,.055,.033),vec3(.117,.163,.069),shard*.6+.4*small);
      if(mode==${m.moss}.){
        float matting=fBm(q*14.294+fold+.317*shard);
        float tufts=smoothstep(.268,.716,matting+.147*pit+.227*bed.r);
        green=max(green,.421+.559*tufts);
        moss*=.372+.647*tufts+.213*small;
      }
      else if(mode==${m.figure}.)green*=.18;
      vec3 stone=base*(.354+.418*strata+.49*plane+.177*shard+.146*pit-.336*split);
      stone+=vec3(.026,.023,.019)*vein*(.434+.46*plane);
      base=mix(stone,moss,.914*green)*(1.-.483*damp)*max(.31,1.+2.39*bed.r);
      rough=clamp(.781+.184*green-.362*damp-.081*vein+.34*bed.g,.319,.952);
      relief=.0148*strata+.0061*shard+.0029*pit-.024*split+.0079*green+.0071*bed.r;
      nn=normalize(nn+chips*1.438);
      if(mode==${m.figure}.){
        float quartz=step(color.r,color.b);
        glow=mix(vec3(.236,.089,.017),vec3(.021,.071,.114),quartz)*(.122+.31*shard);
        metal=.381;rough=.354+.193*shard;relief*=.11;
      }
    }else if(mode==${m.pool}.){
      glow=stillPool(nn,V,dist);
      lit=false;
    }else if(mode==${m.falls}.){
      float speed=smoothstep(-.106,.513,st.y);
      float impact=smoothstep(.792,1.034,st.y);
      float wash=1.-smoothstep(1.12,1.98,st.y);
      float t=st.y;
      float wind=fBm(st*vec2(3.2,9.24)+.511*small);
      float u=st.x+.164*wind+.138*impact*small+.024*speed*sin(11.71*t+14.32*st.x);
      float wave=n(vec2(u*5.313,t*5.63));
      float string=n(vec2(u*21.6,t*8.39)+wave*1.426);
      float thread=n(vec2(u*73.3,t*17.17)+.86*string);
      float spray=fBm(P.xz*8.46+P.y*6.38+.311*thread);
      float strand=mix(.294*wave+.307*string+.164*thread+.261*wind,spray,impact);
      float airy=smoothstep(.316,.791,strand+.089*speed+.136*color.r-.127);
      float froth=sat(airy+.269*impact+.373*max(0.,color.r-.484))*wash;
      vec3 stream=mix(vec3(.027,.073,.086),vec3(.403,.601,.659),froth);
      base=stream*(.28+1.161*strand+.276*pit);
      // Scattering builds with entrained air. The surface turns from a
      // nearly horizontal sheet at the lip to a downward jet at impact.
      vec3 axis=normalize(vec3(.036*(wave-.5),1.,max(.0,t)*2.97));
      vec3 face=dot(V,axis)<0.?-axis:axis;
      nn=normalize(mix(nn,face,(.438+.33*speed)*(1.-impact)));
      vec3 R=reflect(-V,nn);
      float glint=pow(sat(dot(R,moonLight)),97.);
      float rim=fifth(1.-sat(dot(nn,V)));
      glow=base*vec3(.112,.177,.201)*(.49+.623*froth);
      glow+=vec3(.141,.246,.321)*(glint+.23*rim)*(1.-.72*froth);
      float pond=max(1.-smoothstep(-.274,.062,st.y),1.-wash);
      if(pond>0.){
        glow=mix(glow,stillPool(vec3(0.,1.,0.),V,dist),pond);
        base*=1.-pond;
      }
      rough=.279+.529*froth;
      relief=(.005*thread+.013*wave+.022*spray)*(1.-pond);
    }else if(mode==${m.tea}.){
      float edge=fifth(1.-sat(dot(nn,V)));
      base*=.327+.52*small;
      glow=vec3(.228,.134,.063)*edge;
      rough=.185;metal=.046;
    }else if(mode==${m.folio}.){
      float tooth=n(q*vec2(17.57,66.23)+small*.492);
      float deckle=lampRib(P.y*246.+.299*tooth,.13);
      base*=.801+.281*tooth+.137*pit-.188*deckle*(1.-abs(nn.y));
      rough=.786+.091*tooth;
      relief=.000182*tooth-.000218*deckle;
    }else if(mode==${m.cotton}.||mode==${m.matting}.){
      bool straw=mode==${m.matting}.;
      vec2 fabric=st*panelSize;
      float slub=n(q*vec2(15.76,86.83)+small*.372);
      float spin=wovenSilk(fabric*vec2(98.,134.)+.133*slub);
      float binding=lampRib((straw?P.x+.248*P.z:P.y)*74.+.143*slub,.214);
      float nap=sq(1.-sat(dot(nn,V)));
      base*=.753+.153*spin+.237*slub+.138*small+.163*pit+.127*binding;
      glow=sqrt(base)*nap*.065;
      rough=.8+.1*age;
      relief=.00067*slub+.0005*spin+(straw?.0019:.000163)*binding;
    }else{
      // The far pines are textured in the frame of each branch. Bamboo
      // leaves and the blue bells by the stream have actual curled edges.
      if(mode==${m.canopy}.){
        vec2 X=vec2(P.x+.673*P.z+.333*P.y,P.y-.467*P.z+.138*P.x);
        float branch=fBm(X*1.684+st.x*17.14);
        float needles=n(X*5.67+2.17*branch);
        base*=.359+.713*st.y+.164*st.x;
        base*=max(.15,.193+1.042*branch+.476*needles);
        nn=normalize(nn+vec3(branch-.5,needles-.4,.5-small)*1.61);
      }else if(mode==${m.frond}.){
        vec4 leaf=texture(ornament,st);
        if(leaf.a<.326)discard;
        base*=.343+.986*leaf.r+.183*st.y;
      }else if(mode==${m.padLeaf}.){
        vec2 pt=st-.5;
        float rad=length(pt);
        float arc=atan(pt.y,pt.x)*2.864+.369*rad+.091*small;
        float spoke=lampRib(arc,.039)*smoothstep(.029,.157,rad);
        float vein=lampRib(arc+rad*12.04,.048);
        float stain=smoothstep(.489,.801,n(q*19.68)+.271*small-.164*pit);
        base*=.513+.294*spoke+.192*vein+.538*rad+.237*stain;
        base+=vec3(.036,.024,.004)*stain*smoothstep(.324,.487,rad);
        relief=.00107*spoke-.000381*vein+.00042*stain;
      }else if(mode==${m.grass}.||mode==${m.reedLeaf}.){
        float rib=1.-smoothstep(.013,.098,abs(st.x-.5));
        base*=.457+.546*st.y+.413*small+.342*rib;
        relief=.000391*rib+.000181*pit;
      }
      base*=.712+.49*small+.191*pit;
      rough=mode==${m.padLeaf}.?.39+.32*small:.676+.138*small;
      float back=sat(-dot(nn,moonLight));
      glow=base*(.028+.179*back);
      if(mode==${m.blossom}.)glow=base*vec3(.252,.281,.397)*(.41+.807*st.y);
    }
    if(mode==${m.ashlar}.||mode==${m.plaster}.){
      bool stone=mode==${m.ashlar}.;
      float weather=smoothstep(.386,.76,.696*small+.259*hollows+.278*grainFine);
      float baseLine=1.-smoothstep(.12,1.21,max(0.,P.y-.137*small));
      base*=.904-.138*weather-.138*baseLine+.093*pit;
      rough=stone?.736+.141*weather:.823+.073*weather;
      metal=.0;
      relief+=stone?.00223*weather:.000931*weather;
      // The stair abutments retain water below the joints. Lichen follows
      // weathered seams and runoff, leaving dry handrails and nosings.
      if(stone&&P.z< -30.&&P.z> -59.&&P.x> -43.&&P.x< -18.){
        vec2 face=vec2(P.x+P.z,P.y);
        vec4 grit=texture(buildingMaps,vec3(face*vec2(.385,.674),8.))-.502;
        float rain=n(face*vec2(4.38,.276)+grit.a*.31+small*.168);
        float wash=fBm(face*vec2(.523,.197)+.336*rain);
        float drip=smoothstep(.414,.874,.628*rain+.397*wash+.13*pit+grit.r);
        float wet=sat(.237*drip+.649*hollows+.539*baseLine+.179*wash);
        wet*=1.-.644*abs(nn.y);
        float lichen=smoothstep(.393,.748,wet+.237*small-.461*grit.r-.235*grit.g);
        base*=max(.284,.864+.217*rain+1.288*grit.r-.269*drip);
        base=mix(base,vec3(.068,.086,.038)*(.418+.683*small),.672*lichen);
        rough=clamp(rough-.242*wet+.166*lichen,.426,.928);
        relief+=.0053*grit.r+.00232*lichen;
      }
    }else if(mode==${m.china}.){
      float throwing=lampRib(P.y*153.+.083*small,.135);
      float freckles=smoothstep(.859,.987,n(q*192.)+.071*age);
      // Celadon pools on the lower shoulder and thins on upturned rims.
      float heel=smoothstep(.041,.734,-nn.y);
      float cloud=fBm(q*18.6+1.23*small);
      float thin=smoothstep(.35,.884,nn.y)*(.079+.23*cloud);
      base=mix(base,vec3(.681,.627,.431),thin);
      base*=.679+.463*cloud+.164*small-.231*freckles-.036*throwing;
      base*=1.-vec3(.431,.233,.195)*heel;
      metal=.0;rough=.161+.064*age+.106*cloud+.046*freckles;
      relief+=.000049*throwing-.000108*freckles+.000156*cloud;
    }else if(mode==${m.lacquer}.){
      rough=.252+.121*age+.093*small;
      relief*=.331;
    }`;
}
