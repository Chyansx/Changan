// Two splayed jambs face the opening. The pier above each capital steps
// back to the square grid of the roof, leaving seats for the curtain hooks.
function chongmingPortal(work){
  const {put,mat,sides,patch,joinery,turned}=work;
  const {gilt,steel,stoneHall:stone,lacquer}=mat;
  const {PI,sin,cos,pow}=Math;
  const slate=0x535966,pale=0x7e8081,ink=0x252934,blue=0x354053,iron=0x454649;
  const bronze=0x745435,brass=0xb8854b,gold=0xe2b775,black=0x23242a;
  const beds=[
    ['portalPlinth',.825,ink,stone,[[1.626,-1.148],[1.626,.261],[1.599,.354],
      [1.453,.451],[1.397,.466],[1.382,.714],[1.491,.818],[1.506,.923],
      [1.447,.953],[1.381,.974],[1.32,1.088],[1.32,1.231]]],
    ['portalClasp',.825,bronze,gilt,[[1.443,.433],[1.482,.464],[1.482,.494],
      [1.417,.546],[1.388,.546]]],
    ['portalShaft',.861,slate,stone,[[1.28,1.216],[1.29,1.311],[1.263,1.381],
      [1.263,1.638],[1.296,1.674],[1.296,1.742],[1.226,1.796],[1.226,8.834],
      [1.272,8.859],[1.289,8.986],[1.367,9.017],[1.367,9.105]]],
    ['portalFanSeat',.846,0x434650,stone,[[1.284,9.063],[1.534,9.124],[1.544,9.201],
      [1.544,10.392],[1.617,10.429],[1.631,10.528],[1.577,10.601],[1.396,10.641],
      [1.283,10.773],[1.252,10.961]]],
    ['portalFillet',.846,bronze,gilt,[[1.478,9.109],[1.563,9.186],[1.56,9.219],
      [1.54,9.24]]],
    ['portalNeck',.889,black,lacquer,[[1.098,10.945],[1.174,11.003],[1.174,11.183],
      [1.059,11.268],[.876,11.369],[.876,14.62],[1.028,14.703],[1.036,14.908],
      [1.139,14.971],[1.139,15.213],[1.047,15.235],[1.047,17.921]]]
  ];
  for(const [name,cut,,,profile]of beds)chongmingCourse(work,name,cut,profile);

  // The pleats of the seven-lobed fan are beaten up from a recessed bronze
  // field. The outer lip rolls into the stone and leaves a thin dark reveal.
  function fan(u,v,accent){
    const a=(2*u-1)*1.303;
    const turn=14*PI*u;
    const fold=pow(.5-.5*cos(turn),.72);
    const radius=.094+v*(.728+.117*fold+.064*cos(2*a));
    const relief=.018+(.032+.123*fold)*sin(PI*pow(v,1.84))+.041*v;
    return [1.311*radius*sin(a),.961*radius*cos(a),relief+accent,u,v];
  }
  patch('portalPleats',84,11,(u,v)=>fan(u,v,0));
  patch('portalSkirt',84,3,(u,t)=>{
    const [x,y,z]=fan(u,1,0);
    return [x*(1+.023*t),y*(1+.022*t),z-.126*t,u,t];
  });
  patch('portalChase',84,6,(u,t)=>fan(u,.884+.078*t,.044*sin(t*PI)-.022));
  // Close off the cut ends and bring the rays up along the changing relief.
  for(const end of [0,1])patch('portalReturn'+end,1,11,(u,v)=>{
    const [x,y,z]=fan(end,v,0);
    return [x,y,z-.151*u,u,v];
  });
  for(let i=0;i<7;i++){
    patch('portalRay'+i,4,11,(u,v)=>{
      const a=(u-.5)*(.048-.031*v);
      const [x,y,z]=fan((i+.5)/7+a,.041+.791*v,.041*sin(PI*u)-.017);
      return [x,y,z,u,v];
    });
  }
  turned('portalSeal',[[0,-.019],[.168,-.019],[.186,-.008],[.19,.025],
    [.172,.046],[.164,.032],[.152,.034],[.145,.054],[.132,.057],[.124,.044],[0,.044]],24);

  // The stem bends from side to side. The small paired blades are nested in
  // the vertical bronze strip, so only their ridges catch the window light.
  const sprig=courtCasting(work,'portalScroll');
  const spine=[];
  for(let i=0;i<=12;i++){
    const t=i/12;
    spine.push([.061*sin(PI*2*t),1.609*t,.011,.011+.014*t,.015]);
  }
  sprig.leaf(spine,bronze,gilt,[],2);
  for(let j=0;j<6;j++){
    const s=j%2?1:-1,y=.115+.223*j,u=.061*sin(PI*2*y/1.609);
    const height=j===5?.268:.326+.05*sin(j*7);
    sprig.leaf([[u,y,.011,.016,.011],[u*.41+s*.081,y+.091,.013,.045,.027,s*.23],
      [s*.128,y+.137,.017,.039,.026,-s*.37],[s*.161,y+height*.804,.016,.018,.018],
      [s*.142,y+height,.006,.003,.008]],j%3?0xac804b:brass,gilt,[],2);
    sprig.leaf([[u,y+.018,.011,.011,.009],[u*.46-s*.056,y+.136,.022,.022,.021],
      [-s*.036,y+.194,.012,.007,.008]],0xd5a764,gilt,[],2);
  }

  function trim(x,z,yaw,ornate){
    const {at,lay}=chongmingBay(work,x,z,yaw);
    // A shadowed groove between the two dressed shoulders runs down to a
    // circular openwork seal at the foot of the column.
    lay('stile',0,5.024,1.264,.508,8.052,.109,black,steel);
    lay('stile',0,5.018,1.32,.421,8.02,.032,0x4b3b31,mat.reliefHall);
    for(const s of sides){
      lay('stile',s*.686,5.326,1.251,.831,7.131,.136,pale,stone);
      lay('stile',s*1.059,5.326,1.316,.038,7.158,.029,iron,steel);
      lay('stile',s*.235,5.028,1.326,.019,7.962,.033,bronze,gilt);
      lay('rail',s*.669,1.518,1.271,.834,.288,.076,0x65686b,mat.glyph);
      for(const y of [1.334,1.69])lay('rail',s*.669,y,1.292,.874,.034,.059,slate,steel);
    }
    lay('plate',0,.703,1.42,.54,.341,.178,bronze,gilt);
    lay('plate',0,.667,1.519,.436,.261,.057,0x735c41,mat.glyph);
    lay('portalSeal',0,1.517,1.338,1.207,1,1.377,0x896240,gilt,0,PI/2);
    lay('pole',0,1.517,1.383,.302,.012,.325,0x433332,mat.glyph,0,PI/2);
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      lay('shield',.092*sin(a),1.517+.102*cos(a),1.391,.041,.119,.032,brass,gilt,-a);
    }
    lay('shield',0,1.517,1.405,.099,.131,.042,gold,gilt);
    if(ornate)for(let i=0;i<4;i++)sprig.finish(...at(0,1.904+i*1.609,1.33),yaw);
    for(const [name,color,mode]of [['portalPleats',0x906336,gilt],['portalSkirt',bronze,steel],
      ['portalChase',brass,gilt]]){
      lay(name,0,9.251,1.54,1,1,1,color,mode);
    }
    for(const end of [0,1])lay('portalReturn'+end,0,9.251,1.54,1,1,1,bronze,gilt);
    for(let i=0;i<7;i++){
      lay('portalRay'+i,0,9.251,1.54,1,1,1,i===3?gold:brass,gilt);
    }
    lay('portalSeal',0,9.365,1.567,.717,1.81,.613,bronze,gilt,0,PI/2);
    lay('shield',0,9.367,1.659,.109,.161,.057,gold,gilt);
  }
  for(const s of sides){
    const [x,z,yaw,upper]=s<0?[-16.084,40.29,.724,-15.98]:[14.236,39.839,-1.619,15.206];
    for(const [name,,color,kind]of beds){
      const top=name==='portalNeck';
      put(name,top?upper:x,0,top?40.28:z,1,1,1,color,kind,top?0:yaw);
    }
    trim(x,z,yaw,true);
    trim(x,z,yaw+s*PI/2,s>0);
    trim(x,z,yaw-s*PI/2,false);
    // Pins arrive in the narrow side of each square pier. The crossing
    // through the stone is concealed by a separate cast strap.
    const {pivot,z:depth}=chongmingDoor(s);
    for(const y of [3.549,6.939]){
      joinery(pivot+s*.193,y,depth,.239,.362,.371,0x383a41,steel);
      joinery(pivot+s*.131,y,depth,.067,.302,.394,0x694936,gilt);
    }
    for(const [u,y,b] of s<0?[[-14.69,11.85,41.45],[-14.88,11.39,39.68]]:
      [[13.91,11.81,41.45],[14.1,11.39,39.68]]){
      const X=u+s*.411;
      joinery(X,y,b-.277,.452,.377,.814,iron,steel);
      joinery(X,y,b,.433,.437,.256,bronze,gilt);
      joinery(X-s*.189,y,b,.14,.333,.194,blue,steel);
      put('shield',X,y,b+.132,.216,.238,.067,brass,gilt);
    }
    for(const h of [11.076,14.861,15.126]){
      joinery(upper,h,40.28,2.362,.083,2.362,bronze,gilt);
    }
    // Corbels under the full-depth tie beam.
    for(let i=0;i<3;i++){
      const h=15.553+i*.769;
      joinery(upper-s*i*.396,h,40.748,2.186+i*.997,.781,2.963+i*.292,ink,lacquer);
      joinery(upper-s*i*.396,h-.277,40.748,2.24+i*1.015,.115,3.035+i*.28,bronze,gilt);
    }
    joinery(upper-s*.947,17.617,40.931,4.974,.417,3.733,blue,steel);
  }
}
