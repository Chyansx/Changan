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
  const brow=new T.Shape();
  brow.moveTo(-.5,-.031);
  brow.bezierCurveTo(-.14,-.014,-.239,.267,0,.294);
  brow.bezierCurveTo(.239,.267,.14,-.014,.5,-.031);
  brow.lineTo(.5,.035);
  brow.bezierCurveTo(.16,.022,.239,.346,0,.36);
  brow.bezierCurveTo(-.239,.346,-.16,.022,-.5,.035);
  hongluPlate(T,geo,'changleArchBrow',brow,.974,.008);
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
    const over=wide?3.344:2.065;
    if(cap>0)roof(x,top,z,dz+over,cap,dx+over,PI/2,cap>.89,work);
    for(let side=0;side<4;side++){
      const a=PI*side/2;
      const w=side%2?dz:dx,r=(side%2?dx:dz)*.5;
      const f=elevation(x,z,a),{lights,bar,at}=f;
      const count=max(2,round(w/1.08));
      for(let k=0;k<rows;k++){
        const h=y+(k+.494)*rise;
        lights(0,h,r+.079,w-.532,rise*(wide?.306:.373),count,side===3,side+3*k+round(x));
        if(k){
          bar(0,h-rise*.533,r+.148,w+1.223,.271,1.019,iron);
          bar(0,h-rise*.496,r+.627,w+1.341,.066,.139,red);
          bar(0,h-rise*.482,r+.72,w+.961,.031,.083,gold,brass);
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
  const {put,box,wood,stone,brass,sides}=work;
  const {elevation,groove,wallPier,room}=changleTowerJoinery(work,roof);
  const {PI}=Math;
  const west=-PI/2,iron=0x273346,cut=0x282136,dark=0x3b3447;
  const stoneCap=0x564351,gold=0x966944,red=0x652d32;
  // North. A broad lower plinth, a high narrow lantern and a second
  // stair-stepped building behind the spine, with slots of sky between.
  wallPier(101,85,0,22.46,13.6,13.8);
  const front=elevation(94.2,85,west);
  for(const s of sides){
    groove(front,s*2.11,1.36,.071,2.42,20.919,s);
    front.bar(s*5.94,9.763,.087,.522,19.526,.617,iron);
    front.bracket(s*5.947,17.142,.328,.892,5.286,2.726);
    for(const k of [-1,0,1])front.bar(s*3.156+k*.216,6.45,.096,.083,6.664,.157,stoneCap,stone);
    const side=elevation(101,85+s*6.901,s>0?0:PI);
    for(let j=-1;j<=1;j++){
      const u=j*5.346;
      side.bar(u,11.203,.112,.721,22.126,.637,iron);
      side.bracket(u,14.506,.278,1.065,7.88,2.863);
      for(let k=0;k<5;k++)
        side.bar(u,6.571+2.009*k,.434,.208,.281,.055,k%2?0xc4885c:0xefbd78,2);
    }
    for(const j of sides)groove(side,j*1.731,.109,.072,2.271,21.929,j);
    side.bar(0,22.432,1.085,12.592,.342,2.581,cut);
  }
  front.bar(-.836,22.368,.745,11.303,.236,1.581,iron);
  front.lights(-.861,23.022,1.347,8.91,.694,14,true,1);
  front.bar(-.862,23.107,.367,9.428,1.533,1.428,cut);
  front.bar(-.784,23.725,1.096,10.373,.225,1.638,red);
  put('roof',93.361,23.843,84.229,11.147,.568,2.191,0x1c2a3b,3,PI/2);
  // A narrow outer pilaster supports its own casting. Leave the slot
  // between it and the tall shaft open all the way to the sky.
  wallPier(100.935,84.43,22.451,36.541,6.372,5.942);
  wallPier(99.928,79.534,22.452,32.763,4.537,1.481);
  wallPier(104.383,88.025,22.424,34.729,5.612,4.195);
  const spine=elevation(97.749,84.43,west);
  spine.bar(-.49,29.353,.053,.857,12.936,.377,cut);
  for(let i=-3;i<=3;i++)
    spine.bar(-.477+i*.119,29.093,.248,.038,4.016,.073,i%3?dark:gold,i%3?wood:brass);
  for(const s of sides){
    spine.bar(1.957*s,29.534,.103,.434,13.198,.399,iron);
    const side=elevation(100.935,84.43+s*2.971,s<0?PI:0);
    for(const j of sides)side.bracket(2.187*j,26.489,.052,.643,6.763,s<0?5.012:4.297);
  }
  const watch=elevation(97.586,79.543,west);
  watch.bracket(.012,25.158,.227,.954,7.445,3.18);
  watch.bar(0,32.631,1.449,1.545,.309,4.254,iron);
  for(const q of sides){
    watch.bar(q*.654,32.847,1.733,.148,.192,3.781,red);
    watch.bar(q*.654,32.927,1.816,.115,.045,3.994,gold,brass);
    watch.bar(q*.66,32.975,3.604,.277,.562,.267,iron);
  }
  watch.lights(0,29.642,.106,1.073,.451,2,false,3);
  const flank=elevation(101.577,88.025,west);
  for(const s of sides)for(let j=0;j<4;j++)
    flank.bar(1.109*s,24.562+j*1.661,.042,.168,.227,.158,j%2?0xc58655:0xffcf7d,2);
  room(100.935,84.43,36.539,5.568,5.183,1.841,3,.705);
  room(100.989,88.978,31.396,1.832,2.049,1.54,1,.673);
  box(101.392,27.32,89.072,1.362,7.934,1.683,dark,stone);
  wallPier(110.063,92.462,0,36.195,5.028,5.668);
  room(110.063,92.462,36.188,4.249,4.31,1.713,2,.593);
  for(const s of sides){
    const rear=elevation(110.063,92.462+s*2.834,s>0?0:PI);
    for(const u of [-1.713,1.713])rear.bracket(u,26.811,.121,.681,8.118,4.834);
  }
  for(let i=0;i<3;i++){
    const x=102.537+i*1.995,z=91.263+.906*i,y=27.484-i*1.014;
    if(i<2)wallPier(x,z,0,y,2.37,2.111);
    else box(x,y*.5,z,2.151,y,2.061,dark,stone);
    room(x,z,y,1.727,1.544,1.288,i===0?3:2,.517);
  }
  // South. Three tall blades straddle the earlier house. Their feet are
  // continuous within the walls downstairs, not balanced on the tiles.
  // Double haunches carry the wider, stepped room over the two voids.
  for(const i of [-1,0,1]){
    const x=126.855+i*1.537,z=119.19+i*6.338,dx=i===0?9.668:7.697;
    const w=i===0?3.357:2.311;
    wallPier(x,z,0,44.747,dx,w);
    const outside=elevation(x-dx*.5,z,west);
    outside.bar(0,21.324,.077,w*.537,27.682,.256,cut);
    outside.bar(0,19.741,.206,w*.247,25.98,.076,iron);
    for(const s of sides){
      const wing=elevation(x,z+s*w*.5,s>0?0:PI);
      for(const sign of sides){
        wing.bracket(sign*(dx*.5-.294),29.883,.121,1.281,13.607,2.812);
        wing.bar(sign*(dx*.5-.294),18.224,.206,1.181,23.761,.632,iron);
      }
      if(i!==-1)groove(wing,s*1.326,7.171,.095,1.437,36.143,s);
      outside.bracket(s*w*.287,31.389,.133,.852,12.642,i===0?3.794:2.906);
    }
    if(i===-1){
      outside.bar(0,43.925,1.904,2.493,.567,4.92,iron);
      outside.bar(0,44.245,1.895,2.647,.132,5.027,stoneCap,stone);
    }
  }
  box(126.89,41.529,119.373,7.628,6.366,14.108,cut,stone);
  for(const [y,w,h,d,c] of [[44.333,12.772,.743,16.279,iron],[44.728,13.562,.19,16.756,stoneCap],
      [45.713,12.652,1.87,15.99,dark],[46.694,13.234,.207,16.22,iron]]){
    box(127,y,119,w,h,d,c,stone);
  }
  const face=elevation(120.674,119,west);
  for(let i=-3;i<=3;i++){
    const u=i*2.475;
    face.bar(u,45.623,.247,.377,1.914,.486,iron);
    face.bar(u,46.405,.398,.619,.263,.858,red);
    if(i%2)face.lights(u+.051,45.498,.507,.641,.477,1,false,i+4);
  }
  room(127.145,113.535,46.843,9.172,5.419,2.394,2,.857);
  room(126.342,122.376,46.845,10.386,10.944,2.69,3,1.081,true);
  // A darker storey under the uppermost tier is drawn back from the edge.
  wallPier(129.153,121.755,54.801,58.416,6.57,7.678);
  for(const s of sides){
    const elbow=elevation(129.153,121.755+s*3.839,s>0?0:PI);
    for(const j of [-1,0,1])elbow.bracket(j*2.835,55.273,.04,.671,3.148,2.806);
  }
  room(129.153,121.755,58.496,8.639,8.912,2.079,3,.937,true);
  // A small watch-room pierces the rear half of the ridge.
  box(131.422,65.179,118.978,2.715,1.177,1.786,iron,wood);
  box(130.019,65.327,118.978,.121,.457,1.382,0xd39153,2);
  put('roof',131.422,65.761,118.978,3.693,.576,2.609,0x1d283e,3);
}

// The northern abutment shares the last stair-tower. Its partner to the
// south rests between the two older houses, leaving the turn open below.
function changleLanternPass(work,roof){
  const {put,box,beam,wood,brass,sides,stone}=work;
  const {room,elevation,wallPier}=changleTowerJoinery(work,roof);
  const {PI}=Math;
  const red=0x833831,ink=0x412331,blue=0x293547,gold=0xbe8848;
  const x=111.266,z=99.581;
  wallPier(x,106.397,0,22.216,3.138,4.91);
  const abutment=elevation(x-1.569,106.397,-PI/2);
  abutment.bar(0,11.112,.113,3.727,21.443,.375,red);
  for(let j=0;j<4;j++){
    const y=2.562+3.791*j;
    abutment.lights(0,y,.278,2.766,1.971,3,true,j);
    abutment.bar(0,y+1.361,.472,3.864,.286,.998,blue);
    abutment.bar(0,y+1.524,.522,3.969,.076,1.107,gold,brass);
  }
  const margin=elevation(x,103.941,PI);
  for(let j=0;j<3;j++){
    const h=2.883+j*3.949;
    margin.lights(0,h,.126,2.145,2.286,3,true,j+1);
    for(const s of sides)margin.bar(.861*s,h,.231,.136,2.775,.167,red);
  }
  for(const s of sides){
    margin.bracket(s*1.127,9.917,.112,.529,5.934,2.769,red);
    abutment.bar(s*1.82,10.929,.323,.264,21.858,.521,ink);
    abutment.bracket(s*1.818,15.573,.442,.654,6.328,2.595,red);
  }
  // Two parallel carved arch heads close the gap. The bronze drip
  // mouldings spring from the same shoulders, above the hanging lights.
  put('changleArchHead',x,15.526,z,9.041,6.251,3.981,0x723e3a,wood,-PI/2);
  box(x,20.472,z,4.036,2.89,10.583,0x613338,wood);
  for(const s of sides){
    const u=x+s*2.034;
    put('changleArchBrow',u,15.644,z,9.682,6.656,.487,ink,wood,PI*s/2);
    put('changleArchBrow',u+s*.231,15.738,z,9.697,6.653,.097,gold,brass,PI*s/2);
    const front=elevation(u,z,s*PI/2);
    for(const q of sides){
      const Z=z+q*4.694;
      box(u,8.874,Z,.587,17.748,.628,red,wood);
      box(u+s*.318,8.319,Z,.192,16.334,.158,gold,brass);
      box(u,.686,Z,.981,1.343,.98,0x776066,stone);
      for(const h of [1.424,10.823,15.061,15.463])
        box(u,h,Z,.834,.187,1.056,blue,wood);
      for(let k=0;k<4;k++){
        const y=14.822+.198*k;
        box(u+s*k*.112,y,Z,.954+.208*k,.198,.823+.484*k,k%2?ink:red,wood);
        box(u+s*(.472+k*.213),y,Z,.163,.176,.45+.494*k,gold,brass);
      }
      front.lights(q*3.276,20.832,.113,2.011,1.379,2,true,3);
    }
    box(u,21.809,z,.752,.331,10.323,ink,wood);
    box(u,22.013,z,.791,.088,10.47,gold,brass);
    box(u,17.673,z,1.75,.224,.396,ink,wood);
    beam(u,18.031,z,u+s*.788,17.642,z,.094,gold,brass);
    changleLamp(work,u+s*.801,16.324,z,1.251,1.967,0xffc171,17.609);
    put('wineTassel',u+s*.801,15.218,z,.277,.931,.271,0x852e26,42);
  }
  room(x,z,22.02,4.033,3.725,1.906,1,1.154);
  put('finial',x,25.406,z,.412,.748,.415,gold,brass);
  room(x,106.424,22.201,3.672,4.817,2.164,1,1.275);
  // Secondary passage continues over the lower side street to the
  // southern tower. Thin rails recede beyond the lantern bridge.
  const a=111.312,b=122.353,c=(a+b)*.5;
  box(c,18.285,109.975,b-a,5.382,4.379,0x793e39,wood);
  for(const s of sides){
    const Z=109.975+s*2.173;
    for(const h of [15.721,20.754]){
      box(c,h,Z,b-a+.742,.334,.695,ink,wood);
      box(c,h+.192,Z,b-a+.787,.09,.752,gold,brass);
    }
    const f=elevation(c,Z,s>0?0:PI);
    for(let i=-2;i<=2;i++){
      const dx=2.033*i;
      f.bar(dx,18.266,.157,.308,5.066,.381,red);
      if(i!==2)f.lights(dx+1.018,19.119,.084,1.386,1.34,2,false,i+3);
    }
    f.bracket(s*4.059,17.173,.368,.55,3.398,1.17,blue);
    const U=s>0?121.8:112.536;
    box(U,11.629,Z,.524,8.994,.658,ink,wood);
    box(U,12.033,Z,.579,.444,.823,gold,brass);
    beam(U,13.673,Z,U-s*2.353,15.632,Z,.469,red,wood);
  }
  // The two ends pass through the ridge to the masonry below.
  box(121.757,3.195,110.172,2.614,6.39,4.432,0x563340,stone);
  box(121.757,10.931,110.172,2.825,9.957,4.663,0x64373a,wood);
  box(121.757,6.657,110.172,3.417,.827,5.261,blue,wood);
  box(112.167,7.923,110.38,1.528,15.846,3.949,0x54394b,stone);
  roof(c,20.972,109.975,12.098,1.422,6.762,0,true,work);
  room(116.824,109.227,21.092,2.734,4.153,2.675,1,1.36);
  // A little projecting room on the near pier. The face below the
  // transom has two tall lights behind a lattice, like the one at ground.
  const f=elevation(107.552,92.561,-PI/2);
  f.bar(0,15.658,.141,3.877,19.542,.884,ink);
  for(const s of sides){
    f.bar(s*1.773,15.056,.417,.367,20.341,.655,red);
    f.bracket(s*1.702,18.534,.617,.616,5.257,2.845,blue);
    f.bar(s*1.362,22.13,.712,.313,3.032,.442,gold,brass);
    f.lights(s*.511,21.787,.731,.628,1.92,1,true,1);
    put('pole',...f.at(s*.51,21.799,1.088),.153,2.216,.153,red,wood);
  }
  f.bar(0,20.476,.926,2.895,.337,.982,red);
  f.bar(0,20.332,1.012,2.994,.077,1.109,gold,brass);
  f.bar(0,24.572,1.311,4.646,1.806,2.838,ink);
  f.lights(0,24.494,2.763,3.969,.962,6,true,4);
  f.bar(0,25.485,1.562,4.943,.239,3.257,red);
  f.bar(0,25.664,1.582,5.172,.124,3.314,gold,brass);
  for(let j=0;j<3;j++){
    const h=5.816+2.578*j;
    for(let i=-1;i<=1;i++)
      f.bar(i*.884,h,.683,.348,1.138,.277,(j+i)%2?0xffbf72:0xc0733f,2);
    f.bar(0,h+.88,.634,3.782,.184,.453,blue);
  }
  changleHornSign(work);
}
