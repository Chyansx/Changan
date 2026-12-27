// The rooms are built from the inside out. These outer courses stay in the
// street's box batches when a room replaces its distant shell. All dimensions
// below are measured from its finished wall, with +d facing the street.
function buildCityFacades(work,plan=citySites){
  const {wood,brass,stone}=work,{sin,cos,PI}=Math;
  const both=[-1,1],gold=0xbe8e56,bronze=0x885e3d,slate=0x555165,
        ink=0x242435,walnut=0x402532,green=0x25524e;
  function face(site,x,z,yaw){
    const {lay}=courtBay(work,site.x+x,site.z+z,yaw);
    return (u,y,d,w,h,t,c,m=wood,r=0,p=0)=>lay('box',u,y+site.y,d,w,h,t,c,m,r,p);
  }
  // The raised lattice casts a second shadow across the paper. A pair of
  // crossed rails on each leaf encloses the brass lozenge at its centre.
  function lattice(lay,u,y,w,h,light,frame,crest=false){
    lay(u,y,.061,w+.24,h+.28,.19,walnut);
    lay(u,y,.167,w,h,.082,light,2);
    for(const s of both){
      lay(u+s*w*.5,y,.193,.123,h+.18,.162,frame);
      lay(u,y+s*h*.5,.218,w+.29,.135,.172,frame);
      lay(u+s*w*.234,y,.221,.075,h,.091,walnut);
    }
    lay(u,y,.23,w,.104,.092,frame);
    if(!crest)return;
    const q=Math.min(w*.14,h*.239);
    for(const a of both)for(const b of both)
      lay(u+a*q*.5,y+b*q*.5,.26,q*Math.SQRT2+.05,.086,.109,frame,wood,-a*b*PI/4);
    lay(u,y,.307,q*.56,q*.56,.127,gold,brass,PI/4);
  }
  // Beam ends step out over each pier. Narrow, pitched tile courses follow
  // the perimeter and leave the original lantern roof or oculus uncovered.
  function cornice(lay,span,y,beam,cap){
    lay(0,y-.51,.169,span,.408,.499,beam);
    lay(0,y-.359,.428,span+.072,.068,.065,gold,brass);
    lay(0,y-.154,.426,span+.473,.219,1.087,cap,wood,0,.25);
    lay(0,y-.303,.931,span+.512,.153,.158,ink);
    for(const s of both)lay(s*(span*.5-.195),y-.037,.504,.89,.186,1.064,cap,wood,s*.193,.239);
  }
  function house(id,half,backHalf,front,back,H,first,top,beam,cap,paper){
    const site=plan.byId.get(id),gate=site.door[3]+1.21;
    for(const side of both){
      const south=side>0,edge=south?half:backHalf;
      const lay=face(site,0,south?front:back,south?0:PI);
      const councilEnds=south&&id==='council';
      const cols=councilEnds?[-8.645,-gate,gate,8.645]:edge>12?[-edge,-(edge+gate)/2,-gate,gate,(edge+gate)/2,edge]:[-edge,-gate,gate,edge];
      for(const u of cols){
        lay(u,.5*H,.179,.463,H-.274,.437,beam);
        lay(u,.389,.184,.756,.778,.623,slate,stone);
        lay(u,.826,.234,.69,.117,.614,bronze,brass);
        for(const y of [first,H-.575]){
          lay(u,y-.43,.309,.746,.443,.534,cap);
          lay(u,y-.214,.383,1.207,.193,.686,beam);
          lay(u,y+.021,.554,.393,.363,.736,cap);
          lay(u,y+.021,.929,.226,.224,.046,gold,brass,PI/4);
        }
      }
      for(let i=1;i<cols.length;i++){
        const u=.5*(cols[i]+cols[i-1]),w=cols[i]-cols[i-1]-.651;
        // The threshold, reveal, entrance lamps and projecting frame have
        // their own geometry. Nothing crosses the door below the transom.
        if(!south||u!==0){
          lay(u,.353,.106,w+.367,.706,.37,slate,stone);
          lay(u,.786,.158,w+.362,.173,.418,bronze,brass);
          const sill=first*.313;
          lay(u,(sill+.84)*.5,.055,w+.23,sill-.84,.158,cap);
          lay(u,(sill+.84)*.5,.157,w-.274,sill-1.11,.081,beam);
          lattice(lay,u,(first+sill-.61)*.5,w-.348,first-sill-1.148,paper,beam,true);
        }
        const bottom=first+.692;
        lattice(lay,u,(top+bottom)*.5,w-.376,top-bottom,
          id==='fanwu'?0xc6a778:paper,cap,u===0);
        if(H-top>3){
          lay(u,top+.732,.203,w+.356,.429,.457,cap);
          lattice(lay,u,.5*(top+H-.44),w-.346,H-top-3.04,0xb28462,beam);
        }
      }
      // The gallery joists project 83 cm past the council wall at the
      // outer two posts. House their ends in the flanking timber cheeks.
      if(councilEnds)for(const s of both){
        const x=s*9.528;
        lay(x,H*.5,.373,2.173,H-.172,1.039,cap);
        for(const u of [-.881,.881]){
          lay(x+u,.5*H,.892,.344,H-.256,.242,beam);
          lay(x+u,.5*H,1.021,.069,H-.541,.064,bronze,brass);
        }
        for(const h of [3.899,9.937]){
          lay(x,h,.927,1.273,4.746,.123,walnut);
          lay(x,h,1.042,.876,.876,.132,gold,brass,PI/4);
          lay(x,h,1.136,.598,.598,.096,cap,wood,PI/4);
          for(const t of both)lay(x,h+t*1.404,1.037,.123,1.509,.162,bronze,brass);
        }
        for(const h of [.502,first,H-.579]){
          lay(x,h,.61,2.379,.626,1.052,beam);
          lay(x,h+.294,.944,2.413,.083,.524,gold,brass);
        }
      }
      lay(0,first,.189,2*edge+.49,.588,.571,cap);
      for(const s of both)lay(0,first+s*.215,.478,2*edge+.58,.058,.084,gold,brass);
      cornice(lay,edge*2+.53,H,beam,cap);
    }
    for(const s of both){
      const sideX=id==='council'?11.16:id==='jingwei'?13.76:15.582;
      const lay=face(site,s*sideX,.5*(front+back),s*PI/2);
      if(id==='council'){
        for(let i=-2;i<=2;i++){
          const x=i*6.625;
          lay(x,10.155,.025,6.482,5.728,.206,cap);
          lattice(lay,x,10.155,5.514,4.581,0xc8945e,beam);
        }
        lay(0,first,.199,front-back,.421,.514,cap);
      }
      if(id==='jingwei'){
        lay(0,8.956,.135,front-back,.398,.384,cap);
        for(const z of [-15.49,-5.525,2.387,7.811,16.944]){
          const x=s*(.5*(front+back)-z);
          lay(x,H*.5,.164,.373,H-.382,.372,beam);
          for(const h of [1.029,8.975,H-.501])lay(x,h,.186,.663,.293,.516,bronze,brass);
        }
      }
      cornice(lay,front-back,H,beam,cap);
      lay(0,.286,.053,front-back,.562,.338,slate,stone);
    }
  }
  house('jingwei',13.32,8.2,23.07,-25.01,11.77,5.571,9.941,0x794337,0x364442,0xf8c282);
  house('council',10.831,10.831,19.16,-15.02,14.55,6.48,12.48,0x8b4f32,0x522a27,0xffbc6a);
  house('fanwu',15,15,21.45,-21.45,19.46,5.922,12.068,0x82382c,green,0xefb776);

  // The sixteen panels follow the original skewed gallery. Each pair has
  // a different cast trigram on a recessed green ground. Leave the existing
  // open upper windows and the entrance bay clear.
  const omen=plan.byId.get('omen'),R=omenPlan.wall+.26;
  const pitch=2*PI/omenPlan.bays,W=2*R*Math.tan(pitch*.5);
  for(let i=0;i<omenPlan.bays;i++){
    const a=omenPlan.turn+i*pitch,lay=face(omen,R*sin(a),R*cos(a),a);
    for(const h of [6.248,7.241,12.501,14.558]){
      lay(0,h,.138,W+.151,.351,.564,green);
      lay(0,h-.181,.347,W+.218,.078,.198,gold,brass);
    }
    lay(0,15.214,.251,W+.263,.397,.944,ink);
    for(const t of [-1,0,1])lay(t*2.57,13.51,.245,.597,.597,.557,bronze,brass,PI/4);
    const east=W/2-(i===omenPlan.bays-1?.821:.18);
    lay(east,3.622,.112,.443,7.326,.54,walnut);
    lay(east,.393,.171,.769,.751,.668,slate,stone);
    lay(east,5.847,.252,.894,.419,.705,green);
    lay(east,5.653,.368,.952,.089,.547,gold,brass);
    if(!i){
      // The arch is on the city axis, offset from the centre of this bay.
      lay(2.277,3.269,.093,2.251,5.339,.334,green);
      lay(2.277,3.269,.293,1.962,4.969,.186,ink);
      lay(2.277,3.269,.427,.154,4.715,.165,bronze,brass);
      lay(2.277,.452,.133,2.318,.892,.465,slate,stone);
      for(const h of [1.663,3.271,4.899]){
        lay(2.277,h,.477,.827,.827,.169,gold,brass,PI/4);
        lay(2.277,h,.597,.53,.53,.117,green,wood,PI/4);
      }
      continue;
    }
    const w=i===omenPlan.bays-1?W-.755:W+.057;
    const u=(w-W)*.5;
    lay(u,.388,.111,w,.782,.492,slate,stone);
    lay(u,.836,.16,w,.136,.518,bronze,brass);
    lay(u,3.437,.077,w-1.16,4.556,.209,0x4a5558,stone);
    lay(u,3.437,.201,w-1.47,4.205,.125,0x273c42);
    for(const s of both){
      lay(u+s*(w*.5-.966),3.437,.294,.129,4.005,.127,bronze,brass);
      lay(u,3.437+s*1.918,.307,w-1.876,.137,.159,bronze,brass);
      lay(u+s*2.013,3.437,.36,.618,.618,.135,gold,brass,PI/4);
      lay(u+s*2.013,3.437,.445,.385,.385,.099,ink,wood,PI/4);
    }
    for(let j=0;j<3;j++){
      const h=2.737+j*.7;
      if((i>>1)&(1<<j))lay(u,h,.381,2.457,.287,.271,gold,brass);
      else for(const s of both)lay(u+s*.711,h,.381,1.041,.287,.271,gold,brass);
    }
  }

  // Paired book lights, bronze clasps and stone string courses run round
  // the twenty-four facets of the drum. The east door sits below the lights.
  const drum=plan.byId.get('archive');
  for(let i=0;i<24;i++){
    const a=i*PI/12,lay=face(drum,30.89*sin(a),30.89*cos(a),a);
    const w=8.164;
    lay(-w*.5,19.223,.073,.479,38.491,.377,0x474859,stone);
    for(const y of [1.061,4.855,18.534,27.247,36.927,38.377]){
      lay(0,y,.121,w+.162,.524,.473,slate,stone);
      if(y>5)lay(0,y-.21,.349,w+.143,.092,.113,bronze,brass);
    }
    for(const s of both){
      lay(s*2.763,11.71,.124,.236,12.798,.296,0x424c5e,stone);
      lay(s*2.763,17.933,.229,.489,.481,.386,gold,brass,PI/4);
      lay(s*1.082,14.987,.071,1.683,4.036,.181,i%3?0xb58654:0xe5b374,2);
      lay(s*1.082,14.987,.192,.098,4.073,.102,ink);
    }
    if(i!==6){
      lay(0,8.708,.094,4.731,5.689,.259,0x384456,stone);
      lay(0,8.708,.241,4.388,5.287,.115,0x26364b,stone);
      for(const s of both){
        lay(s*1.826,8.708,.346,.096,4.617,.127,bronze,brass);
        lay(0,8.708+s*2.206,.358,3.636,.098,.14,bronze,brass);
        lay(0,8.708+s*.501,.361,.917,.917,.148,bronze,brass,PI/4);
        lay(0,8.708+s*.501,.434,.724,.724,.112,ink,wood,PI/4);
      }
    }
    lay(0,12.884,.148,4.748,.236,.338,bronze,brass);
    lay(0,17.084,.153,4.748,.286,.423,ink);
    lay(0,22.835,.094,4.022,4.022,.264,0x394256,stone,PI/4);
    lay(0,22.835,.257,3.146,3.146,.108,bronze,brass,PI/4);
    lay(0,22.835,.337,2.852,2.852,.084,0x24354a,stone,PI/4);
    lay(0,22.835,.422,.967,.967,.124,gold,brass,PI/4);
    lay(0,32.081,.071,6.481,5.131,.16,i%2?0x936948:0xc1905e,2);
    for(const x of [-3.239,-1.074,1.074,3.239])lay(x,32.081,.157,.176,5.346,.198,ink);
    for(const h of [29.46,34.697])lay(0,h,.213,6.872,.296,.332,slate,stone);
  }

  // The reading hall is an irregular octagon. Its entry gallery interrupts
  // the south facets at stair level, but the upper clerestory is continuous.
  const court=plan.byId.get('chongming');
  // Align the bronze quills with the paired outer wickets. The entrance
  // and the full width of the existing barred lights stay unobstructed.
  const entry=face(court,0,75.061,0);
  cornice(entry,38.813,19.713,0x653335,ink);
  for(const y of [16.04,18.538]){
    entry(0,y,.192,38.45,.476,.829,0x563035);
    entry(0,y-.216,.611,38.478,.098,.121,gold,brass);
  }
  for(let i=-6;i<=6;i++){
    const x=i*2.881;
    entry(x,17.297,.134,2.558,1.746,.373,0x383849);
    entry(x,17.297,.351,1.102,1.102,.213,bronze,brass,PI/4);
    entry(x,17.297,.486,.836,.836,.138,ink,wood,PI/4);
    entry(x,17.297,.584,.327,.327,.086,gold,brass,PI/4);
  }
  for(const s of both){
    const x=15.627*s;
    entry(x,8.192,.088,5.697,15.247,.271,0x4c4855,stone);
    entry(x,8.192,.254,4.977,14.639,.249,0x302c3b);
    entry(x,8.192,.422,.232,13.903,.212,gold,brass);
    for(const t of both){
      const u=x+t*2.706;
      entry(u,8.194,.367,.395,15.293,.589,0x713035);
      for(const h of [1.144,7.328,15.274]){
        entry(u,h,.435,.682,.524,.814,slate,stone);
        entry(u,h+.261,.465,.776,.099,.866,gold,brass);
      }
      for(let j=0;j<6;j++){
        const h=5.234+j*1.423;
        entry(x+t*1.067,h,.487,.419,3.206,.205,j%2?bronze:gold,brass,-t*.642);
      }
    }
    for(const h of [3.106,13.893]){
      entry(x,h,.574,1.612,1.612,.223,bronze,brass,PI/4);
      entry(x,h,.709,1.321,1.321,.178,0x59262e,wood,PI/4);
      entry(x,h,.842,.562,.562,.133,gold,brass,PI/4);
    }
    const sill=face(court,s*8.423,74.51,0);
    sill(0,1.601,.112,7.932,2.432,.497,0x48303a);
    for(const h of [.488,2.799])sill(0,h,.349,7.993,.201,.239,bronze,brass);
    for(const u of [-2.866,0,2.866])sill(u,1.621,.384,1.073,1.073,.198,gold,brass,PI/4);
  }
  const gallery=face(court,0,40.94,0);
  cornice(gallery,38.12,30.065,slate,ink);
  for(let i=-3;i<=3;i++){
    const x=i*5.253;
    gallery(x,25.214,-.379,5.264,8.194,1.136,slate,stone);
    gallery(x,25.214,.214,4.715,7.659,.13,0x393d4c,stone);
    gallery(x,25.214,.293,4.069,6.925,.112,0x87725d,2);
    for(const s of both)gallery(x+s*.849,25.214,.366,.125,6.925,.131,ink);
    gallery(x,25.214,.362,4.205,.283,.182,bronze,brass);
  }
  for(const [x,z,yaw,width,kind] of chongmingFacets()){
    const a=yaw+PI,lay=face(court,x+sin(a)*1.383,z+cos(a)*1.383,a);
    const span=width+1.218,n=width>24?4:3;
    for(const y of [29.51,36.811,46.966]){
      lay(0,y,.087,span,.651,.661,0x414353,stone);
      lay(0,y+.331,.377,span,.103,.181,gold,brass);
    }
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*span;
      lay(u,41.71,.104,span/n-.928,6.676,.317,ink);
      lay(u,41.71,.287,span/n-1.513,6.063,.114,i%2?0xa49377:0x736e67,2);
      lay(u,41.71,.343,.215,6.46,.147,ink);
    }
    if(kind==='south'||kind==='fore')continue;
    for(const s of both){
      lay(s*(span*.5-1.13),15.039,.187,.831,28.532,.669,0x505462,stone);
      lay(s*(span*.5-1.13),15.039,.561,.168,24.519,.128,bronze,brass);
      lay(s*span*.224,14.876,.106,span*.364,19.963,.254,0x62616b,stone);
      lay(s*span*.224,14.876,.267,span*.342,19.438,.092,0x807a76,stone);
    }
    for(const h of [2.247,25.662])lay(0,h,.173,span,.718,.619,slate,stone);
  }
  for(const s of both){
    const lay=face(court,s*19.56,57.234,s*PI/2);
    cornice(lay,34.474,19.48,slate,ink);
    for(const y of [1.121,5.701,14.983])lay(0,y,.164,34.521,.474,.564,0x535362,stone);
    for(let i=-2;i<=2;i++){
      const u=i*6.871;
      lattice(lay,u,10.394,5.205,7.062,0xb1a18a,ink);
      lay(u,3.304,.054,5.326,3.041,.228,0x434658,stone);
      lay(u,3.304,.193,1.678,1.678,.163,0xa18254,brass,PI/4);
      lay(u,3.304,.316,1.368,1.368,.127,ink,wood,PI/4);
    }
  }
}
