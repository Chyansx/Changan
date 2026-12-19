// The lanterns hang over the west aisle, outside the suspended ring.
// Use the same bearing for the glass, its stays and the sloping carriage.
function fanwuHoist(work){
  const {T,geo,mat,put,turned,roundBeam,sides}=work;
  const {PI,sin,cos}=Math;
  const X=-8.36,Z=7.81,yaw=.55,ceiling=fanwuPlan.hall.height;
  const {at,lay}=courtBay(work,X,Z,yaw);
  const cast=courtCasting(work,'fwHoistScroll');
  const iron=0x433838,bronze=0x805639,brass=0xba945c,gold=0xe3bf7a;
  const patina=0x41776d,pewter=0xa3afa1;
  const fillet=[[0,.0054,brass]];
  // The closed sections leave space inside for the central pin.
  function turn(key,section,n=28){
    turned('fwHoist'+key,[...section,section[0]],n);
    geo['fwHoist'+key].normalizeNormals();
  }
  turn('Cup',[[.013,.032],[.192,.031],[.216,.039],[.225,.065],
    [.247,.238],[.287,.519],[.311,.634],[.316,.684],[.309,.717],
    [.292,.746],[.256,.768],[.178,.782],[.021,.787]],36);
  turn('Foot',[[.012,-.079],[.116,-.078],[.148,-.061],[.167,-.034],
    [.201,-.027],[.222,-.008],[.229,.025],[.214,.05],[.012,.049]]);
  turn('Binding',[[.208,.013],[.229,.016],[.234,.025],[.234,.042],
    [.227,.055],[.213,.054]]);
  turn('Shoulder',[[.279,.521],[.293,.521],[.298,.527],[.301,.549],
    [.299,.555],[.281,.557]]);
  turn('Thread',[[.29,.571],[.306,.573],[.307,.581],[.296,.585]]);
  turn('Button',[[.012,.771],[.086,.775],[.091,.787],[.069,.798],
    [.048,.799],[.037,.812],[.012,.815]],20);
  geo.fwHoistEye=new T.TorusGeometry(.05,.009,7,22);

  // Flatten the side shades along the depth of the bay. The wire ribs
  // and their clinched ends follow the tilted, elliptical glass.
  function shade(u,y,d,w,h,t,roll){
    function part(name,colour,kind){
      lay('fwHoist'+name,u,y,d,w,h,t,colour,kind,roll);
    }
    part('Cup',0xe5dfca,mat.glass);
    part('Foot',iron,mat.steel);
    part('Binding',bronze,mat.gilt);
    part('Shoulder',0xc6ae80,mat.gilt);
    part('Thread',0xd7bb80,mat.gilt);
    part('Button',bronze,mat.gilt);
    const p=(a,r,v)=>at(u+cos(roll)*sin(a)*r*w-sin(roll)*v*h,
      y+sin(roll)*sin(a)*r*w+cos(roll)*v*h,d+cos(a)*r*t);
    for(let i=0;i<6;i++){
      const a=.44+i*PI/3;
      roundBeam(p(a,.223,.037),p(a,.291,.533),.0049*w,0xbba781,mat.gilt);
      if(i%2)continue;
      roundBeam(p(a,.227,.039),p(a,.275,.406),.0145*w,0xb1a68c,mat.steel,'pole');
      put('bead',...p(a,.274,.403),.039*w,.036*h,.037*t,brass,mat.gilt);
    }
    lay('pole',u-.354*h*sin(roll),y+.354*h*cos(roll),d,.04*w,.93*h,.04*t,bronze,mat.steel,roll);
  }
  shade(0,8.228,0,1,1.034,1,0);
  shade(-.392,8.402,-.109,.45,.712,.331,.254);
  shade(.282,8.208,.182,.35,.594,.288,-.371);

  // A bronze bowl takes the weight of both side sockets. The second
  // branches turn back into the underside, leaving an open scroll.
  turn('Bowl',[[.013,-.177],[.06,-.176],[.067,-.148],[.113,-.141],
    [.158,-.108],[.185,-.083],[.185,-.064],[.12,-.046],[.013,-.044]],32);
  lay('fwHoistBowl',0,8.228,0,1,1,1,bronze,mat.gilt);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    put('shield',...at(.155*sin(a),8.135,.155*cos(a)),
      .071,.083,.039,i%2?brass:patina,i%2?mat.gilt:mat.jadePaint,yaw+a,0,.56);
  }
  cast.leaf([[-.105,8.143,-.012,.048,.031],[-.236,8.15,-.055,.031,.026],
    [-.327,8.227,-.104,.027,.021],[-.34,8.319,-.112,.031,.027],
    [-.385,8.377,-.109,.043,.042]],iron,mat.steel,fillet);
  cast.leaf([[.099,8.115,.023,.045,.033],[.207,8.086,.082,.031,.026],
    [.268,8.111,.145,.029,.027],[.272,8.193,.182,.041,.042]],iron,mat.steel,fillet);
  cast.leaf([[-.312,8.204,-.076,.017,.018],[-.241,8.233,-.055,.019,.018],
    [-.187,8.214,-.034,.018,.016],[-.155,8.185,-.029,.012,.014]],brass,mat.gilt);
  lay('pole',0,8.056,0,.095,.089,.095,iron,mat.steel);
  lay('fwHoistEye',0,7.971,0,1.04,1.19,1,brass,mat.gilt);
  put('fwHoistEye',...at(.032,7.887,.008),.94,1.03,1,bronze,mat.steel,yaw+1.12);

  // A single cable runs to the solid soffit between two radial timbers.
  turn('Cleat',[[.005,0],[.021,0],[.027,.019],[.027,.053],
    [.054,.075],[.066,.078],[.069,.092],[.056,.1],[.005,.1]],18);
  lay('fwHoistCleat',0,ceiling-.099,0,1.35,1,1.35,bronze,mat.gilt);
  lay('fwHoistCleat',0,9.149,0,.75,.86,.75,bronze,mat.gilt,PI);
  roundBeam(at(0,9.124,0),at(0,ceiling-.069,0),.009,0x635445,mat.rope,'pole');
  roundBeam(at(.032,7.835,.008),at(.032,7.367,.008),.0084,gold,mat.gilt,'pole');
  for(const y of [7.835,7.364])lay('pin',.032,y,.008,.032,.058,.032,brass,mat.gilt);
  lay('fwHoistEye',.032,7.328,.008,.86,.91,.9,bronze,mat.gilt);

  // Coordinates along the two rails and normal to their slope. Each
  // forged jaw turns out in depth to meet the ferrule on its own rail.
  const rake=.331,cs=cos(rake),sn=sin(rake);
  const joint=(s,h,d)=>[s*cs+h*sn,7.26-s*sn+h*cs,d];
  const pt=(...args)=>at(...joint(...args));
  function sleeve(s,h,d,length,r,colour,kind){
    lay('pole',...joint(s,h,d),r*2,length,r*2,colour,kind,-PI/2-rake);
  }
  function claw(points,colour,edge){
    cast.leaf(points.map(([s,h,d,w,t])=>[...joint(s,h,d),w,t]),
      colour,mat.steel,edge);
  }
  turn('Axle',[[.008,-.364],[.04,-.338],[.054,-.297],[.052,-.233],
    [.087,-.201],[.095,-.174],[.096,-.128],[.078,-.103],
    [.079,.132],[.061,.166],[.053,.186],[.016,.193]],20);
  lay('fwHoistAxle',...joint(0,0,0),1,1,1,iron,mat.steel,-PI/2-rake);
  sleeve(.025,0,0,.182,.081,0x987255,mat.gilt);
  for(const s of [-.226,-.112,.125]){
    sleeve(s,0,0,.031,.094,brass,mat.gilt);
  }
  roundBeam(pt(-.155,0,-.141),pt(-.155,0,.141),.057,bronze,mat.steel,'pole');
  for(const sign of sides){
    lay('bead',...joint(-.155,0,sign*.139),.093,.093,.045,gold,mat.gilt);
  }

  for(const sign of sides){
    const front=sign>0,d=.17*sign,h=front?-.225:-.267;
    const start=front?-.961:-1.273,end=front?1.506:1.22;
    const r=front?.019:.017;
    sleeve((start+end)/2,h,d,end-start,r,front?patina:0x304f48,mat.jadePaint);
    roundBeam(pt(start+.016,h+r*.75,d+r*.46),pt(end-.016,h+r*.75,d+r*.46),
      .0056,front?0x91c0ae:0x658d82,mat.steel,'pin');
    for(const s of [start+.017,end-.017])sleeve(s,h,d,.036,r+.0019,bronze,mat.steel);
    for(const s of [-.111,.309]){
      sleeve(s,h,d,.084,.036,iron,mat.steel);
      for(const t of sides)sleeve(s+t*.035,h,d,.019,.042,brass,mat.gilt);
    }
    claw([[-.155,-.014,.107*sign,.049,.031],[-.18,-.079,.144*sign,.043,.03],
      [-.147,h+.063,d,.03,.027],[-.111,h,d,.032,.022]],bronze,fillet);
    claw([[.124,-.014,.028*sign,.037,.029],[.203,-.103,.095*sign,.03,.026],
      [.275,h+.058,d,.022,.021],[.309,h,d,.036,.024]],iron,fillet);
  }
  claw([[-.121,-.209,.17,.03,.021],[-.053,-.209,.203,.034,.023],
    [.032,-.266,.227,.026,.019],[.101,-.306,.246,.009,.008]],pewter,fillet);
  claw([[.286,-.215,.18,.026,.022],[.355,-.194,.204,.028,.019],
    [.397,-.14,.217,.023,.016],[.393,-.079,.207,.008,.006]],pewter,fillet);
  claw([[-.932,-.222,.17,.028,.017],[-.899,-.151,.156,.019,.014],
    [-.91,-.088,.14,.014,.012],[-.998,-.038,.133,.02,.011],
    [-1.026,.034,.148,.006,.005]],patina,[[0,.0043,pewter,mat.steel]]);
  cast.finish(X,0,Z,yaw);
}
