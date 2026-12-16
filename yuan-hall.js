// The overhanging gallery follows the eight flats of the window wall.
// Above the cornice it steps back to a circular, open hoist drum.
function yuanHall(work){
  const {T,mat,geo,put,turned,patch,sides}=work;
  const {cos,sin,tan,PI}=Math;
  const {gilt,steel,lacquer,plaster,stoneHall}=mat;
  const {angle,apothem}=yuanPlan,turn=PI/4,taper=tan(turn/2);
  const ink=0x263335,deep=0x213638,cedar=0x354d49,timber=0x524139,
    ash=0x88877e,pearl=0xddd7bf,jade=0x54756e,taupe=0x716862,
    bronze=0x735539,brass=0xb68e51,ochre=0x927048;
  yuanLattice(work,angle,apothem);
  // Mitred circular gallery and the splayed underside of its cornice.
  function mould(name,profile,c,m,segments=72){
    turned(name,profile,segments);
    work.sheets.add(name);
    put(name,0,0,0,1,1,1,c,m);
  }
  mould('lanternSill',[[8.44,8.86],[8.256,8.86],[8.23,8.97],[8.096,9.041],
    [8.09,9.246],[8.182,9.302],[8.22,9.489],[8.357,9.518],[8.843,9.53],
    [8.843,8.86],[8.44,8.86]].reverse(),taupe,stoneHall,96);
  mould('lanternLip',[[8.4,9.27],[8.187,9.27],[8.023,9.293],[7.979,9.33],
    [7.979,9.434],[8.01,9.459],[8.151,9.495],[8.4,9.495]].reverse(),pearl,stoneHall,96);
  mould('wellCollar',[[6.787,11.467],[6.736,11.467],[6.723,11.298],[6.591,11.303],
    [6.524,11.066],[6.429,11.042],[6.373,11.13],[6.37,11.273],[6.197,11.488],
    [6.166,11.53],[6.141,11.622],[6.723,11.687],[6.787,11.467]].reverse(),pearl,stoneHall,96);
  mould('lanternCeil',[[8.62,11.443],[7.87,11.45],[7.802,11.53],
    [6.627,11.52]].reverse(),0xc5bda7,plaster);
  mould('lanternReturn',[[8.61,11.427],[8.618,11.523],[8.957,11.601],[9.42,11.568],
    [9.42,11.493],[13.52,11.493]],timber,lacquer);
  mould('lanternBack',[[13.54,9.302],[13.54,11.62]].reverse(),0xbdb29b,plaster,32);
  mould('upperNeck',[[6.237,11.498],[6.165,11.703],[6.214,11.845],
    [6.155,11.951],[6.156,12.063],[6.371,12.178]].reverse(),ash,steel);
  geo.galleryBead=new T.TorusGeometry(.5,.0025,6,96).rotateX(PI/2).scale(1,200,1);
  for(const [r,h,d,c,m] of [[8.153,8.988,.028,brass,gilt],[8.102,9.198,.052,bronze,steel],
    [8.291,9.639,.093,ochre,gilt],[7.164,11.514,.054,brass,gilt],[6.433,11.049,.061,brass,gilt],
    [6.317,11.324,.064,bronze,steel],[6.146,11.549,.045,brass,gilt],
    [6.186,11.793,.072,jade,steel],[6.179,12.096,.047,ochre,gilt]]){
    // The profile of a turned ring stays the same width even at the well.
    put('galleryBead',0,h,0,2*r,d,2*r,c,m);
  }
  // A single trapezoidal soffit panel is repeated between adjacent hips.
  patch('baySoffit',1,1,(u,v)=>{
    const r=7.748+v*(apothem-7.389);
    return [(2*u-1)*r*taper,8.93,-r,u,v];
  });
  patch('bayFloor',1,1,(u,v)=>{
    const r=7.97+5.691*v;
    return [(2*u-1)*r*taper,9.474,-r,u,v];
  });
  // Fluted shafts, each wider at the foot. The flutes are modelled in the
  // section, preserving the modulation of the silhouette under side light.
  patch('wellPier',128,6,(u,t)=>{
    const a=u*2*PI,b=.5+.5*cos(16*a);
    const r=.921+.089*(1-t)**2-.058*b*b;
    return [r*sin(a),.375+7.66*t,r*cos(a),u,t];
  });
  turned('pierShoe',[[1.183,.003],[1.193,.093],[1.173,.219],[1.098,.297],
    [1.094,.355],[1.011,.42],[.923,.507],[.871,.53]],16);
  turned('pierRing',[[.963,0],[1.02,.027],[1.021,.101],[.983,.126],
    [.982,.257],[1.042,.279],[1.045,.365],[.955,.419],[.862,.419]],24);
  const stepProfile=[[.934,0],[.967,.231],[1.241,.621],[1.276,.78],[1.267,.898],
    [1.159,.959],[1.203,1.119],[1.515,1.354],[1.551,1.54]];
  patch('pierFlare',96,stepProfile.length-1,(u,v)=>{
    const a=u*2*PI,[size,y]=stepProfile[Math.round(v*(stepProfile.length-1))];
    const r=size*(1-.053*cos(a*16));
    return [r*sin(a),y,r*cos(a),u,v];
  });
  // The deep exterior eaves interrupt the reflected sky at the upper
  // transom. Leave a view out between the window mullions and the fascia.
  patch('outerEaves',1,1,(u,v)=>{
    const r=12.458+3.532*v;
    return [(2*u-1)*r*taper,7.48-.275*v,-r,u,v];
  });
  // The sill, balcony floor and fascia meet on the same mitre. Set the
  // floor down one step, below the slate and under the railing feet.
  const ledge=[[12.36,-.04],[15.492,-.04],[15.59,-.103],[15.59,-.26],[15.364,-.36],[12.36,-.36]];
  patch('outerWalk',1,ledge.length-1,(u,v)=>{
    const [r,h]=ledge[Math.round(v*(ledge.length-1))];
    return [(2*u-1)*r*taper,h,-r,u,v];
  });
  patch('awningBack',24,10,hangingBanner);
  const corbel=new T.Shape();
  corbel.moveTo(-.71,-.751);
  corbel.lineTo(.639,-.751);
  corbel.bezierCurveTo(.988,-.751,.971,-.456,1.176,-.328);
  for(const p of [[1.385,-.303],[1.412,-.182],[1.332,-.098],[1.496,.071],[1.758,.078],
    [1.801,.204],[1.769,.356],[1.591,.392],[1.591,.596],[-.71,.596]])corbel.lineTo(...p);
  corbel.closePath();
  geo.shoulder=new T.ExtrudeGeometry(corbel,{depth:.46,bevelThickness:.024,
    bevelSize:.028,bevelSegments:2,curveSegments:8}).translate(0,0,-.23);

  for(let j=0;j<8;j++){
    const a=angle+turn*j,hip=a+turn*.5;
    const bay=turnTimber(work,0,0,a),corner=turnTimber(work,0,0,hip);
    bay.put('baySoffit',0,0,0,1,1,1,0x928370,lacquer);
    bay.put('bayFloor',0,0,0,1,1,1,ash,stoneHall);
    bay.put('outerEaves',0,0,0,1,1,1,timber,lacquer);
    bay.put('outerWalk',0,0,0,1,1,1,0x797d77,stoneHall);
    bay.put('rail',0,.018,-15.183,30.366*taper,.147,.384,ash,stoneHall);
    bay.put('rail',0,-.212,-15.59,31.18*taper,.063,.101,ochre,steel);
    // The reverse of the same pointed cloth seen from the upper street.
    // Two deep brackets and a hem weight stand out through the grille.
    for(const u of [-4.882,1.635]){
      const w=2.317,h=2.682;
      bay.put('awningBack',u,6.473,-15.737,w,h,w,0xb8b5a6,mat.linenBack);
      bay.put('pole',u,6.476,-15.737,.103,w+.452,.103,brass,gilt,0,PI/2);
      for(const s of sides){
        bay.put('stile',u+s*w*.459,6.675,-15.737,.075,.416,.063,bronze,steel);
        bay.put('bead',u+s*(w*.5+.218),6.476,-15.737,.151,.167,.154,brass,gilt);
      }
      const [px,py,pz]=hangingBanner(.5,1);
      const x=u+px*w,y=6.473+py*h,z=-15.737+pz*w;
      bay.put('bead',x,y-.053,z,.119,.174,.122,brass,gilt);
      bay.put('pole',x,y-.13,z,.088,.061,.088,ochre,gilt);
      for(const shape of ['silkKnot','silkThreads'])
        bay.put(shape,x,y-.147,z,.142,.349,.142,0xa3773d,mat.tassel);
    }
    for(let i=-9;i<=9;i++){
      const u=i/9*taper;
      bay.put('rail',u*14.2,7.224,-14.2,.121,.257,3.478*Math.hypot(1,u),timber,lacquer,
        -Math.atan(u),0,-.077);
    }
    for(const [y,h,c] of [[6.713,.197,bronze],[6.98,.341,cedar],[7.241,.195,timber]]){
      bay.put('rail',0,y,-15.75,2*15.75*taper,h,.337,c,lacquer);
    }
    for(const s of sides){
      bay.put('stile',s*5.684,3.61,-15.1,.309,6.718,.44,timber,lacquer);
      bay.put('plate',s*5.684,.143,-15.1,.47,.333,.549,ash,stoneHall);
      bay.put('plate',s*5.684,.329,-15.1,.394,.122,.511,bronze,steel);
      for(let i=0;i<7;i++){
        bay.put('plate',s*(i+.5)*.798,6.581,-15.755,.569,.116,.418,bronze,steel);
      }
    }
    for(const y of [.546,1.334]){
      bay.put('rail',0,y,-15.183,30.366*taper,.147,.216,timber,lacquer);
      bay.put('rail',0,y+.083,-15.183,30.366*taper,.032,.231,brass,steel);
    }
    for(let i=-9;i<=9;i++){
      const step=i%3===0;
      bay.put('stile',i*.639,.806,-15.183,step?.193:.091,step?1.724:1.05,.126,timber,lacquer);
      if(step)bay.put('cap',i*.639,1.681,-15.183,.226,.193,.226,bronze,gilt);
    }
    for(let i=-5;i<=5;i++){
      const u=i/5*taper,r=10.39,thick=i%5===0;
      bay.put('stile',r*u,8.897,-r,thick?.224:.078,thick?.276:.117,
        4.402*Math.hypot(1,u),thick?timber:0x67553e,lacquer,-Math.atan(u));
    }
    for(let i=0;i<=6;i++){
      const r=8.331+.647*i;
      bay.put('rail',0,8.873,-r,2*r*taper,.124,.092,i===6?timber:bronze,lacquer);
    }
    for(const [r,y,h,d,c,m] of [[12.4,8.868,.19,.552,deep,lacquer],[8.427,8.837,.211,.253,ink,lacquer],
      [8.596,8.817,.177,.093,brass,gilt],[8.781,8.749,.284,.235,timber,lacquer],
      [8.784,8.597,.046,.294,ochre,gilt],[9.243,9.158,.52,.237,0x66584b,lacquer]]){
      bay.put('rail',0,y,-r,2*taper*r,h,d,c,m);
    }
    const r=yuanPlan.pier;
    corner.put('wellPier',0,0,-r,1.065,1,1.065,0x405747,steel);
    corner.put('pierShoe',0,0,-r,1,1,1,0x656760,stoneHall);
    corner.put('pierFlare',0,6.793,-r,1,1.014,1,0x39524a,steel);
    for(const [y,s,c] of [[.419,1.037,0x4b5448],[.863,.997,bronze],[7.42,.967,0x47635c],
      [7.809,1.08,bronze]])corner.put('pierRing',0,y,-r,s,s,s,c,steel);
    for(let i=-5;i<=5;i++){
      const t=i*PI/8,u=sin(t),v=cos(t);
      corner.put('stile',u*.993,4.147,-r+v*.993,i%4?.134:.241,6.32,.131,
        i%4?0x375349:0x21372f,steel,t);
      if(i%4===0)corner.put('stile',u*1.059,4.047,-r+v*1.059,.037,6.097,.025,ochre,steel,t);
      if(i%2)continue;
      corner.put('plate',u*1.014,.733,-r+v*1.014,.16,.192,.082,brass,gilt,t,PI/4);
      corner.put('bead',u*1.052,.733,-r+v*1.052,.116,.116,.063,0x2e5750,steel,t);
    }
    for(const s of sides){
      corner.put('shoulder',s*.323,8.171,-r+.152,1.26,.898,1.073,cedar,steel,-PI/2);
      corner.put('shoulder',s*.323,8.244,-r+.394,1.301,.729,1.145,0x50695d,steel,-PI/2);
      // The carving runs along local +X. Turn the opposite end all the
      // way round so each return actually carries the block above it.
      const yaw=-s*turn/2;
      corner.put('shoulder',s*.537,8.099,-r+.063,1.19,.799,.779,ink,lacquer,s>0?yaw:PI+yaw);
      corner.put('plate',s*1.965,8.536,-r+.711,.512,.311,.767,0x4d594c,steel,yaw);
      corner.put('rail',s*1.965,8.76,-r+.711,2.065,.219,.519,cedar,lacquer,yaw);
      corner.put('plate',s*1.965,8.657,-r+.711,.562,.057,.798,bronze,steel,yaw);
      corner.put('bead',s*.344,8.346,-r+2.717,.188,.196,.123,bronze,gilt);
    }
    corner.put('plate',0,8.724,-r+1.348,1.928,.271,3.692,deep,lacquer);
    corner.put('rail',0,8.566,-r+2.983,1.724,.148,.281,bronze,steel);
    // The eight jade hangers project inward from the gallery to the hub.
    // Their stepped returns leave open sky between the drum and the cornice.
    for(const s of sides){
      corner.put('stile',s*.407,10.313,-8.645,.814,2.514,.927,jade,steel);
      corner.put('shoulder',s*.417,10.814,-8.527,1.486,1.04,1.412,cedar,steel,-PI/2);
      corner.put('plate',s*.446,9.657,-7.37,.891,.454,2.296,jade,steel);
      corner.put('plate',s*.474,9.943,-6.718,.944,.173,1.508,0x60796b,steel);
      corner.put('stile',s*.449,11.649,-6.328,.902,3.527,.69,jade,steel);
      corner.put('stile',s*.452,11.718,-5.964,.793,3.481,.134,0x97bbaa,mat.jadePanel);
      for(const d of [-.341,.344])corner.put('stile',s*(.452+d),11.699,-5.876,
        .076,3.497,.093,cedar,steel);
      corner.put('stile',s*.363,12.166,-5.857,.068,2.771,.061,0x48695c,steel);
      corner.put('rail',s*.492,10.768,-5.851,.352,.083,.053,jade,steel);
      corner.put('stile',s*.632,11.122,-5.849,.052,.723,.051,cedar,steel);
      corner.put('rail',s*.537,11.471,-5.85,.223,.061,.055,cedar,steel);
      corner.put('plate',s*.443,13.402,-6.26,.898,.239,1.026,cedar,steel);
      corner.put('rail',s*.34,11.849,-5.132,.137,.135,1.836,bronze,steel);
    }
    corner.put('plate',0,11.779,-5.206,.512,.172,2.021,ash,stoneHall);
    corner.put('plate',0,11.743,-4.38,.771,.318,.332,bronze,gilt);
    corner.put('rail',0,9.964,-6.045,1.902,.133,.231,0x91ab9a,mat.jadePanel);
    corner.put('plate',0,9.383,-8.448,1.926,.353,1.441,jade,steel);
    corner.put('plate',0,9.167,-8.531,1.773,.173,1.273,deep,lacquer);
  }
  // Stone screens above the open gallery, then the narrower lantern ring.
  for(let j=0;j<64;j++){
    const a=angle+2*PI*j/64;
    const place=turnTimber(work,0,0,a);
    const post=j%4===0;
    place.put('plate',0,9.873,-8.43,.841,.702,.219,j%3?0xbdb69f:0xc9c6b0,stoneHall);
    place.put('rail',0,10.24,-8.394,.849,.113,.384,pearl,stoneHall);
    place.put('rail',0,9.929,-8.306,.617,.267,.041,0xb2ad9d,stoneHall);
    place.put('rail',0,9.925,-8.282,.562,.204,.017,0xd6d1bc,stoneHall);
    if(post){
      place.put('stile',0,9.977,-8.28,.238,1.076,.357,pearl,stoneHall);
      place.put('plate',0,10.493,-8.276,.289,.188,.404,ash,stoneHall);
      place.put('stile',0,10.517,-10.395,.333,2.179,.399,cedar,lacquer);
    }
    place.put('stile',0,11.719,-6.29,j%4?.19:.361,.863,.398,j%4?ash:taupe,steel);
    if(j%2===0){
      place.put('stile',0,11.817,-6.066,.183,1.026,.144,pearl,stoneHall);
      place.put('plate',0,11.443,-5.984,.249,.152,.181,brass,gilt);
      place.put('stile',0,11.414,-7.59,.157,.194,1.858,0xaf9e7f,stoneHall);
    }
  }
}

// The view up the lantern sees the backs of the sliding panels, their
// guide shoes and the narrower vent above. The lower course is raised for
// day flight. A daylight gap remains between the panels and the cornice.
function yuanCrown(work){
  const {T,geo,mat,turned,put,sides}=work;
  const {cos,sin,PI}=Math,{gilt,steel}=mat;
  const copper=0xb8773c,bronze=0x795542,green=0x43635b,slate=0x44565a;
  const axis=yuanPlan.angle-PI/4;
  geo.hexSlide=new T.CylinderGeometry(.5,.5,1,6).rotateX(-PI/2);
  geo.hexNave=new T.TorusGeometry(.5,.022,5,24);
  turned('sleeve',[[5.955,-.314],[5.782,-.352],[5.682,-.234],[5.689,-.105],
    [5.843,-.066],[5.848,.19],[5.773,.231],[5.819,.34],[6.285,.34],[6.285,-.314],
    [5.955,-.314]].reverse(),8);
  for(const [h,r] of [[29.34,1],[34.58,.862],[38.11,.584]]){
    put('sleeve',0,h,0,r,1,r,green,steel,axis+PI/8);
  }
  for(let i=0;i<8;i++){
    const yaw=axis+i*PI/4;
    const track=turnTimber(work,0,0,yaw);
    const guide=turnTimber(work,0,0,yaw+PI/8);
    for(const s of sides){
      guide.put('stile',s*.331,21.053,-6.198,.617,16.996,.546,green,steel);
      guide.put('stile',s*.357,21.075,-5.873,.093,16.984,.137,copper,gilt);
      for(const y of [13.46,15.982,20.13,24.29,28.519]){
        guide.put('plate',s*.326,y,-5.923,.659,.141,.297,slate,steel);
        guide.put('bead',s*.17,y,-5.782,.093,.091,.082,copper,gilt);
      }
      for(const [y0,r0,y1,r1] of [[29,6.1,34.68,5.193],[34.42,5.193,38.19,3.508]]){
        guide.beam(s*.281,y0,-r0,s*.281,y1,-r1,.314,slate,steel);
        guide.beam(s*.229,y0,.155-r0,s*.229,y1,.155-r1,.09,copper,gilt);
      }
    }
    for(const [radius,height,w] of kiteShutters(i)){
      const y=height-47.93,z=-radius;
      const center=track.put;
      center('hexSlide',0,y,z,w,w,.257,0x7a4932,mat.lacquer);
      center('hexSlide',0,y,z+.147,.974*w,.974*w,.092,bronze,mat.slide);
      center('hexNave',0,y,z+.244,.592*w,.592*w,1.83,copper,gilt);
      center('hexNave',0,y,z+.242,.384*w,.384*w,2.12,green,steel);
      center('shaft',0,y,z+.261,.241*w,.353,.241*w,slate,steel,0,0,PI/2);
      center('pole',0,y,z+.411,.154*w,.29,.154*w,copper,gilt,0,0,PI/2);
      for(let k=0;k<6;k++){
        const a=k*PI/3;
        const at=(t,r)=>[sin(t)*r*w,y+cos(t)*r*w,z+.234];
        track.beam(...at(a,.085),...at(a,.466),.126,green,steel);
        track.beam(...at(a,.466),...at(a+PI/3,.466),.109,copper,gilt);
        center('pin',...at(a,.441),.196,.269,.196,copper,gilt,0,0,PI/2);
      }
      for(const s of sides){
        const u=s*w*.121;
        center('stile',u,y,z+.353,.321,1.738,.36,slate,steel);
        const arm=height>81?-5.006:-6.087;
        center('plate',u,y,arm,.388,1.954,.603,green,steel);
        for(const v of sides){
          const p=[u,y+v*.61,z+.423],q=[u,y+v*.768,arm];
          track.beam(...p,...q,.147,bronze,steel);
          for(const anchor of [p,q])center('pole',...anchor,.292,.61,.292,copper,gilt,0,PI/2);
        }
        // A collar bridges the outboard ram and the upright at the hip.
        const h=y>33?5.019:5.684;
        track.beam(u,y,arm,s*h*.414,y,-h,.244,slate,steel);
      }
    }
  }
}

// Each sliding cable has a pierced bronze bobbin. Offset lengths form a
// travelling curve around the drum and leave the central flight path clear.
// At the right-hand return the falling course ends and the lifted one
// starts. They share the track, but the individual lines turn independently.
function yuanRigging(work){
  const {T,geo,put,turned,mat}=work;
  const {sin,cos,PI}=Math;
  const brass=0x99754a,bronze=0x75563b,old=0x554639,light=0xe3be73;
  geo.skein=new T.CylinderGeometry(.5,.5,1,6,1,true);
  geo.wheelRim=new T.TorusGeometry(.07,.0083,5,20).rotateX(PI/2);
  geo.wheelPetal=new T.TorusGeometry(.5,.084,4,9).rotateX(PI/2);
  turned('bobbin',[[.009,-.024],[.027,-.023],[.027,-.005],[.019,.003],[.018,.026],
    [.028,.032],[.029,.041],[.014,.052],[.013,.123],[.009,.127]],8);
  turned('drumRail',[[4.32,11.712],[4.177,11.711],[4.14,11.675],[4.108,11.731],
    [4.116,11.81],[4.311,11.865],[4.334,11.781],[4.32,11.712]].reverse(),96);
  put('drumRail',0,0,0,1,1,1,bronze,mat.steel);
  for(const {i:j,a,x,z,lowered} of yuanCables){
    const course=(j-31+yuanPlan.cables)%yuanPlan.cables;
    const lift=3.263*Math.max(0,1-course/13)**1.76;
    const drop=3.065*Math.max(0,(course-66)/21)**1.53;
    const h=6.01-.894*cos(a-.145)+.423*cos(2*a+.7)-.197*cos(3*a+.818)+lift-drop;
    const d=j%4?.026:.033;
    put('skein',x,(11.737+h)*.5,z,d,11.737-h,d,j%4?bronze:light,mat.cord,a);
    put('pin',x,11.681,z,.071,.123,.071,old,mat.steel);
    put('bobbin',x,h,z,1,1,1,brass,mat.gilt);
    put('wheelRim',x,h-.01,z,1,1,1,brass,mat.gilt,a);
    for(let k=0;k<4;k++){
      const b=a+PI/2*k;
      put('wheelPetal',x+.041*sin(b),h-.009,z+.041*cos(b),.032,.061,.055,light,mat.gilt,b);
    }
    if(j%4===0){
      put('bead',x,h-.021,z,.031,.024,.031,light,mat.gilt);
      put('pin',x,h+.163,z,.033,.068,.033,brass,mat.gilt);
    }
    if(lowered){
      put('skein',x,(h+.23)/2,z,.016,h-.23,.016,brass,mat.cord);
      put('pin',x,h-.028,z,.037,.057,.037,bronze,mat.steel);
      put('pin',x,.186,z,.057,.301,.057,bronze,mat.steel);
      put('pin',x,.062,z,.126,.124,.126,old,mat.gilt);
      put('pin',x,.244,z,.079,.041,.079,light,mat.gilt);
      put('bead',x,.307,z,.048,.08,.048,brass,mat.gilt);
    }
  }
}
