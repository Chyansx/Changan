// Elevated workrooms frame the eastward view. Use one carved section
// for wall brackets, arch haunches and the projecting gallery returns.
function changleTowerForms(T,geo){
  const arm=new T.Shape();
  arm.moveTo(.022,0);
  arm.lineTo(-.127,.013);
  arm.bezierCurveTo(-.133,.485,-.246,.797,-.986,.85);
  arm.lineTo(-1,.916);
  arm.lineTo(-.51,.928);
  arm.lineTo(-.486,.974);
  arm.lineTo(-.301,.976);
  arm.lineTo(-.281,1);
  arm.lineTo(.022,1);
  hongluPlate(T,geo,'changleHaunch',arm,.982,.016);
  const lintel=new T.Shape();
  lintel.moveTo(-.5,0);
  lintel.bezierCurveTo(-.216,.004,-.274,.294,0,.382);
  lintel.bezierCurveTo(.274,.294,.216,.004,.5,0);
  lintel.lineTo(.5,.614);
  lintel.lineTo(-.5,.614);
  hongluPlate(T,geo,'changleArchHead',lintel,.993,.008);
  // The timber moulding and its fine bronze fillet are parallel offsets
  // of the same curve. The fillet sits proud of the face of the wood.
  function archBand(name,t,bevel){
    const band=new T.Shape();
    band.moveTo(-.5,-t);
    band.bezierCurveTo(-.144,.009-t,-.238,.306-t,0,.327-t);
    band.bezierCurveTo(.238,.306-t,.144,.009-t,.5,-t);
    band.lineTo(.5,t);
    band.bezierCurveTo(.144,.009+t,.238,.306+t,0,.327+t);
    band.bezierCurveTo(-.238,.306+t,-.144,.009+t,-.5,t);
    hongluPlate(T,geo,name,band,.974,bevel);
  }
  archBand('changleArchBrow',.044,.008);
  archBand('changleArchLine',.006,.002);
}

// Dimensions below are wall spans along X and Z. Local +Z is out
// from each wall, so the same sliver of sky remains under every lip.
function changleTowerJoinery(work,roof){
  const {put,box,beam,sides,brass,wood,stone}=work;
  const {frame}=breweryStock(work);
  const {PI,round,max}=Math;
  const wall=0x393449,recess=0x211e30,ink=0x252336,stoneCap=0x554357;
  const iron=0x233244,red=0x612b31,gold=0x956941,lamp=0xffcd84;
  function elevation(x,z,angle){
    const at=frame(x,z,angle);
    const bar=(u,h,b,w,r,d,c,m=wood)=>box(...at(u,h,b),w,r,d,c,m,angle);
    function bracket(u,y,v,w,h,d,c=iron){
      put('changleHaunch',...at(u,y,v),d,h,w,c,wood,angle+PI/2);
      bar(u,y+h*.956,v+d*.504,w*1.111,.108*h,d*1.074,ink);
      bar(u,y+h*.998,v+d*.573,w*1.147,.027*h,d*.974,gold,brass);
    }
    // The lamps behind the shutters vary by bay. On the two long
    // elevations the upper third is separated by a narrow transom.
    function lights(u,h,v,width,rise,n,dense,offset){
      const step=width/n;
      bar(u,h,v,width+.274,rise+.288,.181,recess);
      for(let i=0;i<n;i++){
        const X=u+(i+.5)*step-width*.5;
        const shade=(offset+i*7+Math.floor(i*.5))%13;
        const tint=shade===0?0x603739:shade<4?0xc2824f:shade>10?0xffdb9f:0xffad5e;
        bar(X,h,v+.101,step-.115,rise,.081,tint,2);
        if(i%3===0||dense){
          bar(X-step*.5,h,v+.195,.092,rise+.314,.216,red);
          bar(X-step*.5,h+rise*.508,v+.287,.223,.184,.481,gold,brass);
        }
      }
      for(const s of sides){
        bar(u,h+s*(rise*.5+.089),v+.133,width+.511,.151,.396,red);
        bar(u,h+s*(rise*.5+.136),v+.328,width+.574,.045,.079,gold,brass);
      }
      if(dense)bar(u,h+rise*.156,v+.174,width+.012,.056,.066,iron);
    }
    return {at,bar,bracket,lights};
  }
  // Lantern rooms sit on a projecting beam course. Each builds all four
  // faces for the reverse view from the station and the overhead route.
  function room(x,z,y,dx,dz,rise,rows,cap,wide=false){
    const top=y+rise*rows;
    box(x,y+rise*rows*.5,z,dx,rise*rows,dz,ink,wood);
    for(const [H,e,t,c] of [[y-.227,.963,.465,iron],[y-.037,1.226,.09,gold],
      [top-.314,1.057,.246,red],[top-.129,1.667,.231,iron]]){
      box(x,H,z,dx+e,t,dz+e,c,c===gold?brass:wood);
    }
    const over=wide?2.664:Math.min(2.065,Math.min(dx,dz)*.837);
    if(cap>0)roof(x,top,z,dz+over,cap,dx+over,PI/2,cap>.89,work);
    for(let side=0;side<4;side++){
      const a=PI*side/2;
      const w=side%2?dz:dx,r=(side%2?dx:dz)*.5;
      const f=elevation(x,z,a),{lights,bar,at}=f;
      const count=max(2,round(w/1.08));
      for(let k=0;k<rows;k++){
        const h=y+(k+.494)*rise;
        // Let the window face the viewer past the projecting sill,
        // including from the road well below this floor.
        lights(0,h,r+.128,w-.422,rise*(wide?.373:.414),count,side===3,side+3*k+round(x));
        if(k){
          bar(0,h-rise*.536,r+.108,w+.971,.234,.788,iron);
          bar(0,h-rise*.501,r+.524,w+1.046,.057,.136,red);
          bar(0,h-rise*.483,r+.617,w+.962,.033,.073,gold,brass);
        }
      }
      for(const s of sides){
        const U=(w*.5-.096)*s;
        bar(U,top-rise*rows*.5,r+.216,.26,rows*rise,.304,red);
        for(let j=0;j<3;j++)
          bar(U,top-.674+.176*j,r+.375+j*.106,.344+j*.17,.164,.826+j*.537,j===1?red:iron);
        put('bead',...at(U,top-.541,r+.845),.24,.357,.24,lamp,5);
        if(wide){
          beam(...at(U,y-1.746,r-.682),...at(U,y-.266,r+1.026),.324,iron,wood);
          bar(U,y-.347,r+.386,.548,.283,2.225,red);
          bar(U,y-.194,r+.493,.578,.068,2.285,gold,brass);
        }
      }
    }
    return top;
  }
  // Recessed panel between ribs, turning out to meet the short platform
  // above. The bottom and upper portions do not share a flat normal.
  function groove(face,u,y,v,r,h,side){
    const {bar,at}=face;
    const lower=y+h*.496,upper=y+h*.69;
    const tip=u+side*r;
    bar(u,(y+lower)*.5,v,.303,lower-y,.226,recess);
    beam(...at(u,lower-.069,v),...at(tip,upper+.064,v),.296,recess,wood);
    bar(tip,(upper+y+h)*.5,v,.303,y+h-upper,.226,recess);
    bar(u-.164*side,(y+lower)*.5,v+.057,.073,lower-y,.132,stoneCap,stone);
    bar(tip-.164*side,(upper+y+h)*.5,v+.067,.073,y+h-upper,.138,stoneCap,stone);
    bar(tip,y+h-.371,v+.121,.474,.457,.277,iron);
    bar(tip,y+h-.361,v+.261,.214,.136,.051,gold,brass);
  }
  function wallPier(x,z,bottom,top,dx,dz){
    const h=top-bottom;
    box(x,bottom+h/2,z,dx,h,dz,wall,stone);
    for(const s of sides){
      for(const j of sides){
        const X=x+s*(dx*.5-.078),Z=z+j*(dz*.5-.094);
        box(X,bottom+.5*h,Z,.386,h,.432,iron,wood);
        box(X,bottom+.1*h,Z,.622,.178*h,.706,stoneCap,stone);
        box(X,bottom+.193*h,Z,.664,.063,.734,gold,brass);
        box(X,top-.726,Z,.536,1.378,.614,ink,wood);
      }
    }
    box(x,top-.284,z,dx+.663,.53,dz+.673,iron,wood);
    box(x,top-.062,z,dx+.788,.136,dz+.782,stoneCap,stone);
    box(x,bottom+.398,z,dx+.585,.914,dz+.606,stoneCap,stone);
  }
  return {elevation,groove,wallPier,room};
}

function changleUpperWorks(work,roof){
  changleNorthTower(changleStreetFrame(work,101,78.3),roof);
  changleSouthTower(changleStreetFrame(work,127,100.22),roof);
  changleEastReturn(work,roof);
}

// The low shoulder looks west along the street. Behind its glowing slit
// the main shaft steps back in both plan directions. The stretcher arms
// project across the road axis and leave sky between the two spines.
function changleNorthTower(work,roof){
  const {put,box,beam,wood,stone,brass,sides}=work;
  const {elevation,groove,wallPier,room}=changleTowerJoinery(work,roof);
  const {PI}=Math;
  const west=-PI/2,iron=0x273346,cut=0x282136,dark=0x3b3447;
  const stoneCap=0x564351,gold=0x966944,red=0x652d32;
  const deck=19.34,top=32.664;
  // The foot stops before the window projecting from the rear pier.
  // The stepped shoulder overhangs it on three corbels, well above the
  // lantern room. This leaves a narrow vertical gap where the towers turn.
  const north=-6.208,south=3.237,back=3.342,span=back+6.8;
  wallPier(back-span/2,(south+north)/2,0,deck,span,south-north);
  const front=elevation(-6.8,0,west);
  for(const s of sides){
    const v=s<0?north:south;
    groove(front,v*.333,1.36,.071,Math.abs(v)*.322,deck-1.45,s);
    front.bar(v*.881,8.282,.087,.522,16.564,.617,iron);
    front.bracket(v*.88,14.124,.328,.892,5.192,1.228);
    for(const k of [-1,0,1])front.bar(v*.55+k*.216,6.45,.096,.083,6.664,.157,stoneCap,stone);
    const side=elevation(back-span/2,v,s>0?0:PI);
    for(let j=-1;j<=1;j++){
      const u=j*3.977;
      side.bar(u,9.632,.112,.721,19.264,.637,iron);
      const outer=s>0&&j===1;
      const reach=s<0?2.449:outer?.384:1.124;
      side.bracket(u,12.506,outer?.157:.278,1.065,6.803,reach);
      for(let k=0;k<5;k++)
        side.bar(u,6.571+2.009*k,.434,.208,.281,.055,k%2?0xc4885c:0xefbd78,2);
    }
    for(const j of sides)groove(side,j*1.431,.109,.072,1.738,deck-.26,j);
    if(s>0){
      // The ledge stops at the last pilaster, where the path turns.
      side.bar(-1.621,deck,.814,6.383,.342,1.754,cut);
      side.bar(3.197,deck,.259,3.253,.342,.524,cut);
    }else side.bar(0,deck,1.18,span-.517,.342,2.581,cut);
  }
  front.bar(.543,deck-.083,.635,9.392,.236,1.381,iron);
  front.bar(.543,deck+.575,.523,8.582,1.386,1.721,cut);
  front.lights(.543,deck+.686,1.479,7.757,.481,15,true,1);
  front.bar(.543,deck+1.16,1.096,8.785,.225,1.638,red);
  put('roof',-7.639,deck+1.259,.543,9.173,.43,2.191,0x1c2a3b,3,PI/2);
  // Thin dark inlays continue down the stone, leaving the middle of
  // the pier in shadow. The lights are separate inset casements.
  for(const q of sides){
    const u=q<0?-3.932:2.933;
    front.bar(u,10.388,.044,.291,16.728,.214,cut);
    for(let j=0;j<5;j++){
      const h=5.207+j*2.771;
      front.bar(u,h,.171,.187,.225,.093,j===2?gold:0xf9bf73,j===2?brass:2);
    }
  }
  const centre=-.27,depth=1.887;
  wallPier(-.065,centre,deck-.009,top,6.372,depth*2);
  const spine=elevation(-3.251,centre,west);
  for(const s of sides){
    spine.bar(1.567*s,26.04,.103,.234,13.197,.399,iron);
    spine.bar(1.36*s,26.04,.11,.073,13.197,.148,cut);
    spine.bar(s*.492,24.268,.065,.041,7.515,.151,cut);
  }
  for(let i=-2;i<=2;i++)
    spine.bar(-.069+i*.118,26.548,.096,.057,2.156,.122,i%2?dark:gold,i%2?wood:brass);
  spine.bar(-.062,27.899,.133,1.02,.123,.173,gold,brass);

  // The slender ribs stand clear of the main shaft. Only the curved
  // bearer under the rails crosses this gap above the window band.
  wallPier(-2.469,-4.562,deck-.011,30.321,1.705,.975);
  wallPier(-3.692,-3.29,deck-.018,32.282,1.204,.592);
  const throat=elevation(-3.021,-2.157,PI);
  throat.bracket(0,26.675,.019,.671,5.273,.981);
  throat.bar(.124,32.057,.472,.967,.326,1.108,iron);
  const watch=elevation(-3.769,-3.297,PI);
  for(const q of sides){
    const u=q*.284;
    watch.bracket(u,27.163,.123,.226,4.978,1.269);
    watch.bar(u,32.294,.875,.226,.221,5.486,iron);
    watch.bar(u,32.414,.895,.186,.051,5.502,gold,brass);
    watch.bar(u,32.272,3.605,.244,.261,.23,cut);
    for(const v of [.737,2.724,3.413]){
      watch.bar(u,32.286,v,.244,.268,.102,gold,brass);
      put('filet',...watch.at(u,32.431,v),.117,.037,.074,cut,wood);
    }
  }
  const slim=elevation(-3.322,-4.562,west);
  slim.lights(0,29.491,.104,.633,.386,2,false,1);
  const outer=elevation(-2.681,-5.023,PI);
  outer.bracket(.319,21.885,.043,.554,3.636,3.091);
  outer.bar(.319,25.451,1.43,.684,.212,3.419,iron);
  for(let i=0;i<4;i++)slim.bar(0,21.452+1.635*i,.19,.124,.182,.146,i===3?0xffda8e:gold,i===3?2:brass);

  // The south side steps back to expose the lower tower behind it.
  // The two upper ledges end in free air above the narrow watch room.
  wallPier(1.941,2.044,deck-.018,34.426,3.924,1.373);
  const ledge=elevation(1.941,2.688,0);
  for(const s of sides){
    const h=s<0?34.326:34.931;
    ledge.bracket(s*1.354,h-4.186,.027,.519,4.193,2.774);
    ledge.bar(s*1.354,h+.014,1.967,.739,.139,3.394,iron);
  }
  box(-.971,24.763,2.258,1.488,10.868,1.172,dark,stone);
  const flank=elevation(-1.713,2.258,west);
  for(const s of sides){
    flank.bar(.519*s,25.203,.085,.088,9.907,.162,cut);
    for(let j=0;j<4;j++)
      flank.bar(.327*s,24.241+j*1.371,.122,.107,.163,.164,j%2?0xea9954:0xffda93,2);
  }
  room(-.971,2.258,30.128,1.438,1.196,1.017,1,.54);
  room(-.065,centre,top-.002,5.568,3.461,1.461,3,.616);

  // Two piers under the rear tower leave daylight behind the windowed
  // return. The narrow north pier stops short of the southern abutment.
  const landing=24.691;
  wallPier(7.407,1.454,0,landing,1.716,.976);
  wallPier(9.063,5.171,0,landing,5.028,2.198);
  wallPier(9.063,3.618,landing-.011,32.571,5.028,5.304);
  // A solid stair enclosure fills only the foot of the slot. A lower
  // return at its north corner leaves the sky visible beside the sill.
  wallPier(4.941,4.318,0,17.168,2.873,2.224);
  const stair=elevation(3.505,4.318,west);
  const sill=elevation(4.978,4.133,PI);
  box(4.996,17.92,4.783,2.714,1.762,1.318,dark,stone);
  sill.bar(0,18.895,.061,2.671,.206,.518,iron);
  for(const q of sides){
    sill.bracket(.971*q,17.171,.029,.33,1.702,.433);
    stair.bar(.835*q,12.711,.164,.246,6.142,.367,iron);
    for(let j=0;j<4;j++){
      const y=12.483+.751*j;
      stair.bar(.835*q,y,.371,.198,.238,.083,0xffaf68,2);
      stair.bar(.835*q,y-.157,.371,.282,.066,.182,gold,brass);
    }
  }
  stair.bar(0,14.17,.148,1.286,3.116,.249,cut);
  for(let j=-2;j<=2;j++)
    stair.bar(j*.216,14.054,.291,.089,2.867,.129,j%2?dark:stoneCap,stone);
  for(const y of [12.522,15.656])stair.bar(0,y,.368,1.328,.101,.127,gold,brass);
  const knee=elevation(7.407,1.942,0);
  for(const s of sides)knee.bracket(.526*s,22.947,.018,.397,1.719,2.347);
  room(9.063,3.618,32.564,4.249,3.911,1.346,2,.537);
  const rear=elevation(9.063,6.254,0);
  rear.bracket(-1.606,26.218,.082,.745,4.719,2.899);
  // Floor beams climb one step to meet the rear wall. Brace the
  // first tread into the near pier, leaving daylight below the second.
  for(const [x,y,width] of [[4.172,22.976,2.567],[6.615,23.629,2.372]]){
    box(x,y,3.389,width,1.157,2.494,dark,stone);
    for(const q of sides)
      box(x,y+.61,3.371+q*1.189,width+.149,.198,.379,iron,wood);
  }
  for(const z of [2.474,3.191])
    beam(3.014,19.218,z,4.596,22.52,z,.259,iron,wood);
  for(const [x,z,base,y,n] of [[1.42,3.845,22.118,23.58,3],[4.052,4.143,23.383,27.729,2],
    [6.574,5.07,24.067,26.861,1]]){
    wallPier(x,z,base,y,1.776,1.312);
    const support=elevation(x,z-1.436,0);
    support.bar(0,base-.057,.683,1.894,.202,2.913,iron);
    for(const s of sides)support.bracket(s*.591,base-1.352,.073,.297,1.237,1.974);
    room(x,z,y,1.432,1.284,1.051,n,.469);
  }
}

// Three tall blades straddle the side gallery. The central one has
// deeper consoles. Two voids run up to the underside of the lower rooms.
function changleSouthTower(work,roof){
  const {put,box,wood,stone,brass,sides}=work;
  const {elevation,groove,wallPier,room}=changleTowerJoinery(work,roof);
  const {PI}=Math;
  const west=-PI/2,iron=0x273346,cut=0x282136,dark=0x3b3447;
  const stoneCap=0x564351,red=0x652d32;
  for(const i of [-1,0,1]){
    const x=-.145+i*1.537,z=i<0?-6.027:i*5.624,dx=i===0?9.668:7.697;
    const w=i===0?2.686:i<0?1.182:1.746;
    wallPier(x,z,0,36.188,dx,w);
    const outside=elevation(x-dx*.5,z,west);
    outside.bar(0,17.266,.077,w*.537,22.477,.256,cut);
    outside.bar(0,15.971,.206,w*.247,21.024,.076,iron);
    for(const s of sides){
      const wing=elevation(x,z+s*w*.5,s>0?0:PI);
      for(const sign of sides){
        const inner=i===-1&&s>0;
        wing.bracket(sign*(dx*.5-.294),inner?29.164:24.26,.121,1.037,
          inner?6.297:11.202,inner?.642:2.326);
        wing.bar(sign*(dx*.5-.294),14.761,.206,1.181,19.246,.632,iron);
      }
      if(i!==-1)groove(wing,s*1.326,5.866,.095,1.437,29.247,s);
      outside.bracket(s*w*.296,25.475,.133,i<0?.448:.852,10.256,i===0?3.794:2.721);
    }
    if(i===-1){
      outside.bar(0,35.568,1.904,1.952,.567,4.92,iron);
      outside.bar(0,35.891,1.895,2.182,.132,5.027,stoneCap,stone);
      const spur=elevation(x-dx*.5,z,PI);
      spur.bracket(.482,30.037,.411,.662,3.596,1.566);
      spur.bar(.482,33.638,1.646,.694,.402,3.577,iron);
      spur.bar(.482,33.873,1.942,.727,.104,3.083,stoneCap,stone);
      outside.lights(0,36.917,2.38,1.231,.572,2,false,5);
    }
  }
  // A lower enclosed walkway ties the two piers behind the short arch.
  // Its sill is above the entrance. Leave both the ground-level opening
  // and the long vertical slit of sky above the roof unobstructed.
  const passage=-3.39,passageWidth=4.118;
  box(-2.38,16.014,passage,3.074,5.127,passageWidth,0x763430,wood);
  for(const q of sides){
    const f=elevation(-2.38+q*1.537,passage,q*PI/2);
    for(const [y,h,c] of [[13.553,.231,iron],[14.673,.187,red],[16.778,.139,red],[18.452,.275,iron]]){
      f.bar(0,y,.084,passageWidth,h,.463,c);
      f.bar(0,y+.063,.325,passageWidth,.048,.093,0xca863e,brass);
    }
    f.lights(0,17.537,.047,passageWidth-.487,.829,4,false,8);
    for(let j=-2;j<=2;j++){
      f.bar(.933*j,15.689,.083,.091,1.938,.184,red);
      if(j<2)f.bar(.933*j+.466,15.696,.043,.761,1.851,.065,j?0xbc673b:0x8e4333,2);
    }
  }
  box(-2.38,18.683,passage,3.773,.232,passageWidth,cut,stone);
  // Keep the sky visible between the north blade and the central
  // pier. The crown is carried on two opposed haunches, not a slab
  // descending between their feet.
  box(-.11,34.982,.184,7.628,2.382,12.432,cut,stone);
  for(const q of sides){
    const x= q<0?-3.648:3.294;
    const span=elevation(x,-1.373,PI);
    span.bracket(0,25.318,.155,.827,8.544,3.557);
  }
  for(const [y,w,h,d,c] of [[35.856,12.772,.643,14.027,iron],[36.226,13.562,.175,14.496,stoneCap],
      [37.118,12.652,1.633,13.848,dark],[37.981,13.234,.185,14.203,iron]]){
    box(0,y,0,w,h,d,c,stone);
  }
  const face=elevation(-6.326,0,west);
  for(let i=-3;i<=3;i++){
    const u=i*2.127;
    face.bar(u,37.12,.247,.377,1.713,.486,iron);
    face.bar(u,37.753,.398,.619,.263,.858,red);
    if(i%2)face.lights(u+.051,36.966,.507,.641,.477,1,false,i+4);
  }
  room(.146,-4.783,38.097,8.754,4.349,1.654,2,.728);
  const shoulder=room(-.176,1.914,38.099,9.406,7.653,1.731,3,.788,true);
  wallPier(2.153,1.863,shoulder-.192,46.478,6.57,5.338);
  const watch=elevation(-1.132,1.863,west);
  for(const s of sides){
    watch.bar(2.435*s,44.796,.213,.383,2.911,.635,iron);
    const elbow=elevation(2.153,1.863+s*2.669,s>0?0:PI);
    for(const j of [-1,0,1])elbow.bracket(j*2.835,43.876,.04,.671,2.609,2.243);
    elbow.bar(-1.689,46.524,1.117,5.472,.234,2.688,iron);
    elbow.bar(-1.689,46.683,1.332,5.839,.094,2.842,stoneCap,stone);
  }
  room(-2.667,-1.266,shoulder+.194,2.161,1.724,1.115,1,.526);
  const crown=room(2.153,1.611,46.481,8.639,5.513,1.659,3,.71);
  // Set the small lookout into the near end of the ridge. Its gable
  // and raised caps must be legible against the sky from street level.
  box(-1.243,crown+.936,-.378,1.656,2.287,1.432,iron,wood);
  const light=elevation(-2.074,-.378,west);
  light.lights(0,crown+1.526,.097,.962,.476,2,false,4);
  put('roof',-1.243,crown+2.101,-.378,2.186,.343,1.839,0x1d283e,3,PI/2);
  for(const s of sides)
    put('finial',-2.063,crown+2.462,-.378+s*.883,.135,.55,.134,stoneCap,stone);
}

// The street turns north-east immediately after the arch. Looking
// through it, the return wall of the southern tower screens the bend.
// Pilasters and narrow shuttered rooms wrap its three exposed sides.
function changleEastReturn(work,roof){
  const {box,put,beam,wood,brass,stone,sides}=work;
  const {PI}=Math;
  const {elevation,wallPier,room}=changleTowerJoinery(work,roof);
  const red=0x693039,slate=0x343248,night=0x2a2637,gold=0xaa7448;
  const x=130.238,z=88.205,w=5.572,d=8.621;
  wallPier(x,z,0,18.279,w,d);
  for(let i=0;i<4;i++){
    const a=i*PI/2,{at,bar,bracket,lights}=elevation(x,z,a);
    const n=i%2?3:2,span=i%2?d:w,r=(i%2?w:d)/2,step=span/n;
    for(const h of [1.173,5.467,13.67,17.982]){
      bar(0,h,r+.183,span+.629,.319,.698,night);
      bar(0,h+.174,r+.292,span+.771,.068,.581,gold,brass);
    }
    for(let j=0;j<=n;j++){
      const u=j*step-span*.5;
      bar(u,9.718,r+.199,.312,16.913,.384,slate,stone);
      bar(u,7.987,r+.418,.227,12.261,.261,red);
      bracket(u,14.056,r+.289,.473,3.872,1.117,night);
      if(j===n)continue;
      const m=u+.5*step;
      lights(m,3.741,r+.037,step-.641,1.451,3,true,2*j+i);
      lights(m,16.963,r+.047,step-.791,.758,3,false,j+1);
      if(i===3&&j===0){
        for(const s of sides){
          beam(...at(m+s*.724,5.582,r+.265),...at(m-s*.694,13.478,r+.275),.096,red,wood);
          bar(m+s*.987,9.447,r+.131,.128,7.854,.241,red);
        }
      }else{
        bar(m,9.58,r+.072,step-.807,6.756,.128,night);
        for(const s of sides)bar(m+s*.436,9.893,r+.162,.267,5.696,.103,red);
        if(i===3||i===2)for(let k=-1;k<=1;k++){
          put('bead',...at(m,10.383+k*1.741,r+.294),.243,.358,.245,0xffce7a,5);
          bar(m,10.608+k*1.741,r+.204,.377,.105,.448,gold,brass);
        }
      }
    }
  }
  room(x,z,18.267,w-.557,d-.583,1.732,2,.938);
}

// The gate and the side arcade meet at a single pier. The two openings
// have different spring lines, one lamp per opening and a stepped parapet.
function changleLanternPass(city,roof,peak){
  const [centreX,centreZ]=changleArchway;
  const work=changleStreetFrame(city,centreX,centreZ);
  const {put,box,beam,wood,brass,sides,stone}=work;
  const {room,elevation,wallPier}=changleTowerJoinery(work,roof);
  const {PI}=Math;
  const red=0x833831,ink=0x412331,blue=0x293547,gold=0xbe8848;
  const half=4.694;
  for(const [z,top,depth] of [[half,18.113,1.496],[3*half,18.935,1.717]]){
    wallPier(0,z,0,top,3.524,depth);
    const f=elevation(0,z-depth*.5,PI);
    for(let j=0;j<3;j++){
      const h=2.883+j*3.949;
      f.lights(0,h,.126,2.145,2.286,3,true,j+1);
      for(const s of sides)f.bar(.861*s,h,.231,.136,2.775,.167,red);
    }
    for(const s of sides)f.bracket(s*1.127,10.818,.112,.529,3.672,1.92,red);
  }
  for(const s of sides){
    const u=s*2.034;
    for(const q of [-1,1,3]){
      const Z=q*half;
      const spring=q===-1?15.224:14.436;
      box(u,8.874,Z,.587,17.748,.628,red,wood);
      box(u+s*.318,8.319,Z,.192,16.334,.158,gold,brass);
      box(u,.686,Z,.981,1.343,.98,0x776066,stone);
      for(const h of [1.424,10.823,spring-.506,spring-.104])
        box(u,h,Z,.834,.187,1.056,blue,wood);
      for(let k=0;k<4;k++){
        const y=spring-.684+.198*k;
        box(u+s*k*.112,y,Z,.954+.208*k,.198,.823+.484*k,k%2?ink:red,wood);
        box(u+s*(.472+k*.213),y,Z,.163,.176,.45+.494*k,gold,brass);
      }
    }
  }
  for(const [z,spring,rise,top,lamp] of [[0,15.224,6.175,20.461,16.116],
    [2*half,14.436,4.823,18.176,15.106]]){
    const sill=spring+.601*rise;
    put('changleArchHead',0,spring,z,9.24,rise,3.981,0x633231,wood,-PI/2);
    box(0,(sill+top)*.5,z,4.036,top-sill,9.377,0x612c2e,wood);
    for(const s of sides){
      const u=s*2.034,a=s*PI/2;
      const f=elevation(u,z,a),{at,bar}=f;
      put('changleArchBrow',u,spring+.16,z,9.682,rise*1.058,.491,red,wood,a);
      for(const q of sides){
        put('changleArchLine',u+s*.259,spring+.16+q*.035*rise,z,9.661,rise*1.058,.042,gold,brass,a);
        // Corbels at the shoulders turn up under the two short eaves.
        const x=q*3.682;
        bar(x,spring+.212,.26,.228,.683,.314,ink);
        bar(x,spring+.203,.45,.141,.25,.128,gold,brass);
        bar(x,spring+1.7,.139,.203,2.518,.333,red);
        beam(...at(x,spring+1.218,.336),...at(q*4.368,spring+.343,.346),.109,ink,wood);
        if(!z||q*s<0){
          f.lights(q*3.226,top-.714,.244,1.639,.661,3,false,q+7);
          bar(q*2.245,top-.76,.265,.148,1.64,.71,red);
        }
      }
      // Light reaches the shutters above the peak of the arch, set out
      // on their own sill rather than embedded in the thick arch head.
      f.lights(0,top-.731,.282,z?2.571:1.145,z?.801:.628,z?4:2,true,6);
      for(let j=-2;j<=2;j++){
        const dx=j*2.182;
        bar(dx,top-.377,.241,.427,.153,.799,red);
        bar(dx,top-.252,.329,.593,.12,.93,ink);
        put('bead',...at(dx,top-.38,.646),.154,.17,.138,gold,brass);
      }
      bar(0,top-.096,.163,9.331,.222,.832,ink);
      bar(0,top+.041,.201,9.355,.064,.904,gold,brass);
    }
    const hook=spring+rise*.356;
    box(-2.034,hook,z,1.75,.224,.396,ink,wood);
    beam(-2.034,hook+.408,z,-2.822,hook,z,.094,gold,brass);
    changleLamp(work,-2.835,lamp,z,.843,1.267,0xffcf83,hook-.018);
    put('wineTassel',-2.835,lamp-.744,z,.211,.558,.219,0x852e26,42);
    // Both roofs sit towards the street face. Their peaks must rise
    // above the near tile edge for a pedestrian looking up the street.
    const roomX=-.894;
    const eave=z?top+.192:room(roomX,z,top+.174,2.112,1.799,1.162,1,0);
    if(z)box(roomX,top+.059,z,3.216,.217,3.462,ink,wood);
    peak(centreX+roomX,eave,centreZ+z,z?3.644:4.004,z?1.27:1.366,
      z?4.057:3.294,z?.201:.26,false);
  }

  // The small projecting bay spans the wider pier, behind the high
  // lantern. The projecting floor beams transfer its weight to the pier.
  const bay=elevation(-2.012,3.531,-PI/2);
  bay.bar(0,17.777,.936,3.379,1.098,2.136,ink);
  bay.lights(0,17.866,2.07,2.93,.593,6,true,6);
  for(const q of sides){
    const k=q*1.292;
    bay.bar(k,17.153,1.075,.261,.204,2.549,red);
    bay.bar(k,17.035,1.002,.29,.071,2.614,gold,brass);
    beam(...bay.at(k,q<0?16.813:16.141,-.117),...bay.at(k,17.119,2.241),.18,ink,wood);
    bay.bar(k,17.789,2.239,.142,1.204,.209,red);
    for(let j=0;j<3;j++)
      bay.bar(k,18.133+.144*j,2.266+.107*j,.238+.109*j,.138,.526+.186*j,j===1?ink:red);
  }
  roof(-3.086,18.53,3.531,4.229,.368,3.143,PI/2,false,work);
  room(.513,3*half,18.935,3.262,2.721,1.771,1,.947);

  // A narrow gallery runs east to the three-bladed tower. It carries a
  // single watch room and rests on the last pier of the lower arch.
  const a=.046,b=11.087,c=(a+b)*.5,sideZ=3*half-.326;
  box(c,15.807,sideZ,b-a,4.511,3.827,0x793e39,wood);
  for(const s of sides){
    const Z=sideZ+s*1.89;
    for(const h of [13.652,17.931]){
      box(c,h,Z,b-a+.742,.334,.695,ink,wood);
      box(c,h+.192,Z,b-a+.787,.09,.752,gold,brass);
    }
    const f=elevation(c,Z,s>0?0:PI);
    for(let i=-2;i<=2;i++){
      const dx=2.033*i;
      f.bar(dx,15.742,.157,.308,4.321,.381,red);
      if(i!==2)f.lights(dx+1.018,16.557,.084,1.386,1.129,2,false,i+3);
    }
    f.bracket(s*4.059,14.672,.368,.55,3.246,1.17,blue);
    const U=s>0?10.534:1.27;
    box(U,10.482,Z,.524,7.864,.658,ink,wood);
    box(U,10.618,Z,.579,.444,.823,gold,brass);
    beam(U,11.647,Z,U-s*2.353,13.661,Z,.469,red,wood);
  }
  box(10.491,3.195,sideZ,2.614,6.39,4.182,0x563340,stone);
  box(10.491,9.966,sideZ,2.825,7.917,4.303,0x64373a,wood);
  box(10.491,6.657,sideZ,3.417,.827,4.767,blue,wood);
  box(.901,6.784,sideZ,1.528,13.568,3.949,0x54394b,stone);
  roof(c,18.099,sideZ,12.098,1.27,5.593,0,true,work);
  room(c,sideZ,18.323,2.734,3.779,2.262,1,1.284);

  // The paired tall lights belong to the projecting west room. A
  // recessed lantern box above them turns the corner towards the sign.
  const f=elevation(-3.714,-4.158,-PI/2);
  f.bar(0,13.893,.141,3.877,17.334,.884,ink);
  for(const s of sides){
    f.bar(s*1.773,13.342,.417,.367,18.244,.655,red);
    f.bracket(s*1.702,16.248,.617,.616,4.786,s<0?1.573:2.422,blue);
    f.bar(s*1.362,19.863,.712,.313,2.897,.442,gold,brass);
    f.lights(s*.503,19.624,.871,.606,1.625,1,false,7);
    put('pole',...f.at(s*.988,19.615,1.092),.149,2.133,.149,red,wood);
    for(const q of sides)f.bar(s*.503+.206*q,19.624,1.036,.042,1.632,.128,gold,brass);
    for(let j=-2;j<=2;j++)
      f.bar(s*.503,19.624+j*.298,1.073,.563,.029,.052,ink);
    f.bar(s*1.506,2.393,.274,.473,4.786,.569,ink);
    f.bar(s*1.506,.724,.271,.783,1.448,.817,blue,stone);
    f.bracket(s*1.506,3.09,.55,.452,2.118,.812);
  }
  f.bar(0,19.604,1.005,.11,2.248,.242,red);
  f.bar(0,18.394,.926,2.895,.337,.982,red);
  f.bar(0,18.257,1.012,2.994,.077,1.109,gold,brass);
  f.bar(0,21.472,1.263,3.487,1.34,2.641,ink);
  f.lights(0,21.481,2.693,3.094,.757,6,true,4);
  f.bar(0,22.21,1.552,3.769,.213,3.257,red);
  f.bar(0,22.373,1.572,3.923,.115,3.314,gold,brass);
  for(let j=0;j<3;j++){
    const h=5.816+2.578*j;
    for(let i=-1;i<=1;i++)
      f.bar(i*.884,h,.683,.348,1.138,.277,(j+i)%2?0xffbf72:0xc0733f,2);
    f.bar(0,h+.88,.634,3.782,.184,.453,blue);
  }
  changleHornSign(work);
}
