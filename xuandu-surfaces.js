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
      bright+=1.392*window;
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
    }else if(mode==${m.washWater}.||mode==${m.liquidInk}.||mode==${m.oil}.){
      float rim=sat(length(st));
      float fresnel=fifth(1.-sat(dot(nn,V)));
      float beading=smoothstep(.924,1.,rim);
      rough=.113+.032*small+.078*beading;
      if(mode==${m.washWater}.){
        // Refract the view through clear water to the pale foot of the
        // washer. Ink diffuses across the bottom and hangs in the return.
        vec3 ray=refract(-V,nn,.75);
        vec2 axis=housePlan(P.xz+ray.xz)-housePlan(P.xz);
        vec2 foot=st+axis*(.187-.114*rim*rim)/max(.21,-ray.y);
        float radius=length(foot);
        float lip=smoothstep(.621,1.012,radius);
        float celadon=1.-smoothstep(.007,.026,abs(radius-.724));
        vec2 swirl=foot+vec2(.132,.162);
        float a=2.416*exp(-2.37*dot(swirl,swirl));
        vec2 ink=mat2(cos(a),sin(a),-sin(a),cos(a))*swirl;
        float bleed=fBm(ink*vec2(4.79,1.82)+fBm(ink*4.82)*1.69);
        float haze=exp(-2.97*dot(swirl,swirl));
        float tail=smoothstep(.461,.738,bleed+.111*haze)*(.254+.728*haze);
        float depth=exp(-3.39*dot(foot,foot));
        float pigment=.095+.246*depth+.379*tail;
        vec3 bed=mix(vec3(.318,.484,.413),vec3(.017,.044,.048),pigment);
        base=bed*(.849+.127*small+.045*pit-.482*lip-.101*celadon);
        base*=1.-.517*smoothstep(.695,.874,rim);
        relief=.000028*bleed+.000062*small;
      }else if(mode==${m.liquidInk}.){
        float stain=n(st*vec2(11.,4.7)+.63*grainFine);
        float edge=smoothstep(.839,1.,rim);
        base*=.69+.247*stain;
        rough=.147+.037*small+.167*stain*edge;
        relief=.000067*stain*edge;
      }else{
        base*=.611-.328*rim;
        glow=vec3(.758,.309,.051)*exp(-9.67*rim);
      }
      base*=1.-.912*fresnel;
    }else if(mode==${m.inkStone}.){
      vec2 p=housePlan(P.xz);
      float seam=fBm(p*vec2(12.,38.)+.26*grainFine);
      float grain=n(p*vec2(88.,217.)+seam*2.);
      float spark=smoothstep(.895,.99,grain+.147*pit);
      float dry=smoothstep(.037,.133,length(p-vec2(${xuanduPlan.home.study+.541},-3.054)));
      float fleck=n(p*vec2(324.,241.)+.379*seam);
      float ray=1.-smoothstep(.007,.031,abs(.74*seam+.184*small+.071*grain-.439));
      float streaks=n(p*vec2(83.,17.)+.879*seam);
      float stain=smoothstep(.55,.716,streaks+.117*pit+.27*(1.-dry));
      base*=.421+.223*seam+.188*grain+.191*dry+.268*fleck-.31*stain;
      base+=vec3(.043,.031,.027)*(spark*1.231+ray*.451);
      rough=.319+.226*dry+.154*grain-.052*stain;
      relief=.00036*seam+.000162*grain+.000092*spark+.000091*fleck;
    }else if(mode==${m.tea}.){
      float edge=fifth(1.-sat(dot(nn,V)));
      float radius=sat(st.y);
      float depth=1.-.78*radius*radius;
      float shade=1.-.378*smoothstep(.932,1.,radius);
      vec3 brew=mix(vec3(.497,.207,.043),vec3(.119,.034,.007),depth);
      base=brew*shade*(.818+.138*small-.68*edge);
      relief=.000028*small;
      rough=.132+.032*small;
    }else if(mode==${m.roll}.){
      float tooth=n(q*vec2(67.,342.)+small*.46);
      base*=.784+.217*tooth+.117*small+.128*pit;
      rough=.837+.09*tooth;
      if(st.x>1.5){
        vec2 face=st-vec2(2.5,.5);
        float rad=length(face);
        // Fine paper layers merge at a distance. Wider gaps between
        // compressed folds are still visible when the thin lines fade.
        float turn=atan(face.y,face.x+.00001)*.15915;
        float r=rad+.0047*sin(31.*rad+7.6*face.y)+.0023*sin(27.*face.x+4.*face.y);
        float spiral=lampRib(77.*r-turn+.066*tooth,.136);
        float layers=17.64*r+1.946*r*r-turn+.113*sin(47.*r);
        float gap=lampRib(layers,.082);
        float curl=sin(2.*PI*layers)*(1.-smoothstep(.23,.52,fwidth(layers)));
        base*=.993-.32*spiral-.286*gap+.062*curl-.276*(1.-smoothstep(.091,.324,rad));
        relief=-.000133*spiral-.000247*gap+.000113*curl;
      }else{
        float crease=lampRib(st.x+.002*tooth,.0067);
        base*=1.-.327*crease;
        relief=.000132*tooth-.000564*crease;
      }
    }else if(mode==${m.folio}.||mode==${m.print}.||mode==${m.paperEdge}.){
      vec2 f=vec2(P.x+.684*P.z+.409*P.y,P.y-.49*P.z+.344*P.x);
      float cloud=n(f*21.619+.219*small);
      float tooth=n(f*vec2(131.32,487.14)+cloud*.659);
      float speck=smoothstep(.746,.978,.264*cloud+.691*tooth+.102*grainFine);
      float stain=smoothstep(.49,.88,cloud+.121*age+.157*pit);
      base*=vec3(1.,.992,.957)*(.924+.13*tooth+.082*pit-.192*speck);
      base*=1.-vec3(.07,.119,.182)*stain;
      rough=.829+.104*tooth;
      relief=.000099*tooth+.00016*cloud-.000099*speck;
      if(mode==${m.print}.){
        vec2 ink=texture(bookArt,st).rg;
        float dry=.934+.069*tooth-.119*speck;
        base=mix(base,vec3(.008,.015,.013),sat(ink.r*dry));
        base=mix(base,vec3(.52,.037,.012),sat(ink.g*dry));
        relief+=.000048*ink.r+.000079*ink.g;
        rough-=.173*ink.r+.086*ink.g;
      }else{
        float grain=P.y*1241.+.179*cloud+.028*tooth;
        float deckle=lampRib(grain,.118);
        float group=lampRib(grain*.253+.408*cloud,.058);
        float leaves=1.-abs(nn.y);
        float edge=mode==${m.paperEdge}.?1.:.618;
        base*=1.-(.318*deckle+.213*group+.109)*edge*leaves;
        relief-=.000114*deckle*leaves;
      }
    }else if(mode==${m.cover}.||mode==${m.writingMat}.){
      bool felt=mode==${m.writingMat}.;
      vec2 cloth=housePlan(P.xz)+vec2(.91,.18)*P.y;
      float slub=n(cloth*vec2(48.,392.)+.284*small);
      float row=n(cloth*vec2(236.,19.)+.14*slub);
      float thread=wovenSilk(cloth*vec2(743.,912.)+.084*slub);
      float fade=n(cloth*vec2(8.7,11.4)+.47*small);
      float rim=1.-smoothstep(.0,.043,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
      float nap=sq(1.-sat(dot(nn,V)));
      base*=.654+.239*slub+.269*fade+.167*row+.143*thread+.151*pit;
      if(felt){
        float scar=n(cloth*vec2(23.,5.)+fade*.71);
        base*=.917+.123*scar;
      }
      base+=vec3(.021,.017,.007)*rim*(.46+.76*row);
      base=mix(base,vec3(.033,.023,.014),.139*smoothstep(.577,.862,fade+.117*pit+.172*age));
      base+=sqrt(base)*nap*(felt?.086:.218);
      rough=.861+.076*row;
      relief=.000103*thread+.000162*slub+.000071*row-.000141*rim;
    }else if(mode==${m.fringe}.){
      float strand=silkFibre(st,grainFine);
      float rim=sq(1.-sat(dot(nn,V)));
      base*=.69*strand+.399*small+.311*grainFine;
      base+=.14*sqrt(base)*rim;
      rough=.671+.078*age;
      relief=.000091*strand;
    }else if(mode==${m.bamboo}.||mode==${m.bristle}.){
      float tip=st.y;
      float hair=n(vec2(st.x*231.+.539*tip,2.1*tip));
      float bunch=n(vec2(st.x*41.51+tip*.659,tip*2.9));
      float centre=1.-sat(dot(nn,V));
      if(mode==${m.bristle}.){
        float soak=smoothstep(.362,.792,tip+.267*(bunch-.5)+.117*(hair-.5));
        float loose=n(vec2(st.x*103.+1.871*tip,7.6*tip));
        float dry=lampRib(161.*st.x+tip*(1.09+.224*bunch),.112);
        base*=.241+.536*hair+.351*bunch+.358*loose+.29*centre-.216*dry;
        base=mix(base,vec3(.009,.013,.012)*(.637+.691*hair),soak);
        rough=.824-.428*soak+.132*(hair-.48);
        relief=.000026*hair+.000047*bunch-.000015*dry;
      }else{
        base*=.692+.34*hair+.272*bunch+.168*small;
        float varnish=1.-smoothstep(.221,.791,bunch+.127*pit);
        rough=.356+.094*varnish+.076*hair;
        relief=.000029*hair+.000052*bunch;
      }
    }else if(mode==${m.cotton}.||mode==${m.matting}.){
      bool straw=mode==${m.matting}.;
      vec2 fabric=vec2(P.x+.933*P.z+.127*P.y,P.y+.337*P.x-.612*P.z);
      float slub=n(fabric*vec2(74.82,364.24)+small*.372);
      float spin=wovenSilk(fabric*(straw?vec2(126.,225.):vec2(548.,793.))+.082*slub);
      float binding=lampRib((straw?P.x+.248*P.z:P.y)*(straw?74.:864.)+.143*slub,.141);
      float nap=sq(1.-sat(dot(nn,V)));
      base*=.8+.148*spin+.231*slub+.166*small+.152*pit+.095*binding;
      base+=sqrt(base)*nap*.149;
      rough=.807+.111*age;
      relief=.00024*slub+.000147*spin+(straw?.0019:.000073)*binding;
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
      // Fine iron staining inside the glaze. The cracks colour the clay
      // without embossing the reflected window on its glossy surface.
      vec2 p=vec2(P.x+.572*P.z-.283*P.y,P.y-.452*P.z+.389*P.x);
      float cloud=fBm(p*18.6+.847*small);
      float throwing=lampRib(P.y*429.+.081*cloud,.147);
      float freckles=smoothstep(.907,.994,n(p*192.)+.066*age);
      float footprint=max(.00001,length(fwidth(P)));
      float vein=.0;
      if(footprint<.006){
        float panel=.0;
        vec2 cell=p*66.1+vec2(.471*cloud+.106*pit,.337*small+.161*grainFine);
        ${porcelainCrazing}
        vein*=(1.-smoothstep(.00087,.006,footprint))*(.146+.517*cloud);
      }
      float thickness=smoothstep(.214,.948,.492*cloud+.218*small+.452*hollows-.34*nn.y);
      float thin=smoothstep(.739,.988,nn.y)*(.053+.224*cloud);
      base=mix(color*color,vec3(.62,.589,.441),thin);
      base*=.721+.33*cloud+.117*small-.398*freckles-.023*throwing;
      base*=1.-vec3(.524,.298,.219)*thickness;
      base=mix(base,vec3(.046,.027,.014),vein);
      metal=.0;rough=.177+.061*age+.102*cloud+.104*freckles+.028*thickness;
      glow=vec3(0.);
      relief=.000028*throwing-.000045*freckles+.000067*cloud-.000011*vein;
    }else if(mode==${m.lacquer}.){
      vec2 along=housePlan(P.xz);
      if(abs(nn.y)<.64)along=vec2(along.x+along.y,P.y);
      if(panelSize.y>panelSize.x)along=along.yx;
      float rub=n(along*vec2(4.22,17.41)+.331*small);
      float scuff=smoothstep(.725,.91,n(along*vec2(26.,593.)+.41*streak)+.119*pit);
      float wear=smoothstep(.319,.837,.681*rub+.293*age+.181*hollows+.158*small);
      base*=.898+.189*rub;
      base+=vec3(.038,.025,.014)*scuff*(.29+.749*wear);
      rough=.334+.131*wear+.086*small+.073*scuff;
      relief=.164*relief-.000073*scuff+.000071*rub;
    }`;
}
