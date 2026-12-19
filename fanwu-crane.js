// The inspection cradle is fixed to the drum on two different bearings.
// Its counterpoise spreads into a brass fan. The jaw above the bench has
// two separate pivots and a hollow socket at the end of the horizontal ram.
function fanwuCrane(work){
  const {geo,T,put,sides,mat,turned,roundBeam,orb,line}=work;
  const {PI,sin,cos}=Math;
  const brass=0xc39044,gold=0xf2cc81,bronze=0x84542a,iron=0x51402c,jet=0x292431;
  const green=0x285952,azurite=0x48827d,steel=0x849697,silver=0xbec4ac,red=0x89382a;
  const cast=courtCasting(work,'fwCradle');
  const point=(a,b,t)=>a.map((p,i)=>p+t*(b[i]-p));
  function cylinder(a,b,r,c,k=mat.steel,name='pole'){
    roundBeam(a,b,r,c,k,name);
  }
  function collar(a,b,t,span,r,c,k=mat.gilt,n='pole'){
    cylinder(point(a,b,t-span*.5),point(a,b,t+span*.5),r,c,k,n);
  }
  function hinge(p,r){
    const [x,y,z]=p;
    orb(x,y,z,r,iron,mat.steel);
    const a=[x,y,z-r],b=[x,y,z+r];
    cylinder(a,b,r*.739,brass,mat.gilt);
    for(const s of sides){
      const z0=z+s*r;
      cylinder([x,y,z0],[x,y,z0+s*.024],r*.539,green);
      put('bead',x,y,z0+s*.029,r*.794,r*.794,.079,0xffce73,mat.gilt);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        put('bead',x+.618*r*sin(a),y+.618*r*cos(a),z0,.038,.038,.042,bronze,mat.steel);
      }
    }
  }
  // Top trunnion and collar. The reach is carried through the drum wall
  // into the pier instead of terminating against the fascia.
  const root=[-1.643,5.126,3.725],pivot=[-2.956,4.527,4.984];
  const boss=[-4.23,4.301,5.596],nose=[-5.464,4.306,5.981];
  const bay=courtBay(work,0,0,-.414);
  for(const [y,w,h,d,c,k]of [[4.359,.741,1.377,4.128,iron,mat.steel],
    [4.967,.981,.434,4.239,green,mat.steel],[5.348,1.067,.424,4.315,bronze,mat.gilt]]){
    bay.lay('plate',0,y,d,w,h,.497,c,k);
  }
  hinge(root,.292);
  cylinder(root,pivot,.133,jet,mat.steel,'shaft');
  for(const s of sides){
    const A=[root[0]+s*.147,root[1],root[2]+s*.099];
    const B=[pivot[0]+s*.126,pivot[1],pivot[2]+s*.084];
    cylinder(A,B,.061,brass,mat.gilt);
    cylinder(point(A,B,.236),point(A,B,.618),.081,red,mat.lacquer);
  }
  for(const t of [.237,.292,.826])collar(root,pivot,t,.033,.208,bronze);
  hinge(pivot,.219);
  cylinder(pivot,boss,.153,green,mat.steel,'shaft');
  cast.leaf([[-2.989,4.527,5.064,.152,.165],[-3.295,4.427,5.252,.197,.162],
    [-3.62,4.339,5.395,.137,.129],[-4.182,4.301,5.617,.211,.204]],
    red,mat.lacquer,[[.824,.024,silver,mat.steel],[-.846,.024,brass]]);
  for(const t of [.084,.715,.819])collar(pivot,boss,t,.047,.194,brass);
  // The green curved jacket, thin gold lips and silver spacers are
  // individual turnings. Their common axis is inclined in plan.
  turned('fwCapstan',[[.197,-.549],[.251,-.521],[.384,-.477],
    [.493,-.419],[.531,-.345],[.532,-.232],[.456,-.191],[.354,-.106],
    [.344,.286],[.337,.408],[.267,.461],[.148,.491]],44);
  turned('fwSleeve',[[.303,-.5],[.415,-.492],[.46,-.452],[.486,-.298],
    [.474,-.224],[.434,-.174],[.419,-.049],[.412,.067],[.373,.263],
    [.358,.414],[.321,.481],[.134,.5]],44);
  cylinder(boss,nose,.507,azurite,mat.steel,'fwCapstan');
  collar(boss,nose,.331,.604,.693,green,mat.steel,'fwSleeve');
  for(const [t,width,r,c]of [[-.111,.137,.311,iron],[-.043,.062,.471,brass],
    [.021,.071,.637,jet],[.059,.042,.683,gold],[.161,.078,.696,brass],
    [.214,.019,.693,gold],[.285,.028,.628,0x8d7248],[.419,.031,.577,steel],
    [.517,.026,.495,gold],[.611,.128,.431,green],[.684,.04,.39,brass],[.74,.029,.369,bronze],
    [.819,.055,.317,gold],[.888,.041,.264,green],[.964,.021,.239,brass]]){
    collar(boss,nose,t,width,r,c,c===gold||c===brass?mat.gilt:mat.steel,'shaft');
  }
  geo.fwGaugeHoop=new T.TorusGeometry(.266,.027,9,36);
  const gauge=courtBay(work,-5.096,6.134,.164);
  gauge.lay('pole',0,4.339,0,.62,.238,.62,brass,mat.gilt,0,PI/2);
  gauge.lay('fwGaugeHoop',0,4.339,.126,1,1,1,bronze,mat.steel);
  gauge.lay('boss',0,4.339,.129,.483,.483,1,0x81b8a0,mat.roundel);
  gauge.lay('bead',0,4.339,.146,.152,.152,.087,gold,mat.gilt);
  gauge.lay('rail',.026,4.39,.169,.28,.017,.016,green,mat.steel,1.078);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    gauge.lay('plate',sin(a)*.226,4.339+cos(a)*.226,.15,.019,j%3?.033:.058,.012,gold,mat.gilt,-a);
  }
  // Curved gauge leaves at the outboard end.
  for(const s of sides){
    cast.leaf([[-5.082,4.51,5.944+s*.114,.094,.089],[-5.116,4.881,5.938+s*.134,.078,.056],
      [-5.125,5.138,5.91+s*.149,.042,.035],[-5.03,5.375,5.887+s*.164,.049,.022],
      [-4.947,5.468,5.856+s*.168,.008,.008]],s>0?brass:green,mat.gilt,[[.154,.012,gold]]);
  }
  // Two side links bring the clamp down to the inspection rail. The
  // polished sliding parts are nested inside the broader cast shells.
  const A=[-3.954,4.291,5.598],B=[-3.485,3.064,5.667],C=[-4.112,3.393,6.184];
  const L=[-5.037,3.996,5.782],M=[-5.485,2.864,5.893],W=[-6.114,2.703,6.01];
  function link(a,b,r){
    cylinder(a,b,r*.535,silver,mat.steel,'pole');
    const tail=point(a,b,.236);
    cast.leaf([[...tail,r*.722,r*.659],[...point(a,b,.407),r*.679,r*.718],
      [...point(a,b,.762),r,r*.894],[...point(a,b,.913),r*.734,r*.736]],
      steel,mat.steel,[[.676,.02,gold],[-.724,.015,iron,mat.steel]]);
    for(const t of [.2,.892])collar(a,b,t,.066,r*.871,brass);
    const side=a[0]>-5?1:-1;
    const wire=t=>{
      const p=point(a,b,t);
      return [p[0]+side*(.055+r*sin(PI*t)),p[1]+.053*cos(PI*t),p[2]-.061];
    };
    line(wire,11,.032,jet,mat.steel);
  }
  for(const [a,b,r]of [[A,B,.214],[B,C,.155],[L,M,.17],[M,W,.13]])link(a,b,r);
  for(const [p,r]of [[A,.227],[B,.215],[C,.101],[L,.134],[M,.191],[W,.099]])hinge(p,r);
  for(const s of sides){
    const q=C[2]+s*.113;
    cast.leaf([[C[0],C[1],C[2],.057,.063],[-4.272,3.468+.021*s,q,.077,.048],
      [-4.564,3.515+.053*s,q,.043,.042],[-4.727,3.404+.077*s,q,.024,.022]],
      silver,mat.steel,[[.302,.01,brass]]);
    cylinder([-4.295,3.415,q],[-4.568,3.314+s*.143,q],.029,gold,mat.gilt);
  }
  const a=[-6.138,2.522,6.01],b=[-6.138,3.479,6.01];
  cylinder(a,b,.049,iron,mat.steel);
  for(const q of [.17,.246,.341,.862,.94])collar(a,b,q,.041,.086,brass);
  for(const s of [-1,0,1]){
    cast.leaf([[-6.138,3.418,6.018,.051,.057],[-6.14+s*.064,3.543,6.011,.067,.037],
      [-6.166+s*.119,3.759,6.019,.047,.024],[-6.164+s*.182,s?3.92:4.102,6.02,.006,.005]],
      s?steel:silver,mat.steel,[[0,.015,brass]]);
  }

  // A pinion carries the fan on a second pivot below the cylindrical
  // jacket. The graded spacing follows the sweep of the hinge.
  const fan=[-3.271,2.861,4.575],bearing=[-2.614,2.787,3.027];
  cylinder(bearing,fan,.289,iron,mat.steel,'shaft');
  collar(bearing,fan,.832,.147,.456,green,mat.steel,'shaft');
  collar(bearing,fan,1,.204,.391,bronze,mat.gilt,'shaft');
  hinge(fan,.322);
  cylinder(fan,pivot,.109,jet,mat.steel);
  for(let i=0;i<13;i++){
    const t=i/12,turn=t*1.481;
    const length=2.628-.426*t+.146*cos(PI*i);
    const reach=q=>{
      const a=turn-.089*sin(PI*q);
      return [fan[0]+q*length*sin(a),fan[1]+q*length*cos(a),fan[2]+.124*q+.014*i];
    };
    const flare=i%2?.058:.084;
    cast.leaf([[...reach(.082),.045,.046],[...reach(.316),.071,.053],
      [...reach(.632),.043,.027],[...reach(.812),.033,.031],[...reach(.903),flare,.032],
      [...reach(.951),.038,.017],[...reach(1),.005,.004]],i%2?bronze:brass,mat.gilt,
      [[-.28,.013,gold]],3);
    if(i%2===0)put('bead',...reach(.402),.092,.081,.076,green,mat.steel);
  }
  cast.finish();
  // Hanging square weights, linked at both corners to the same chain.
  const from=[-4.511,2.733,5.618],to=[-3.298,2.676,4.862];
  const weight=t=>{
    const [x,y,z]=point(from,to,t);
    return [x,y-.285*sin(PI*t),z];
  };
  line(weight,18,.027,brass,mat.gilt);
  cylinder(from,boss,.032,bronze,mat.gilt);
  cylinder(to,fan,.052,iron,mat.steel);
  for(let i=0;i<5;i++){
    const t=(i+.5)/5;
    const [x,y,z]=weight(t);
    put('plate',x,y-.142,z,.244,.251,.095,brass,mat.gilt,.434,.82-.184*i);
    put('plate',x+.023,y-.142,z+.048,.161,.166,.016,i%2?bronze:iron,mat.steel,.434,.82-.184*i);
    put('bead',x+.035,y-.142,z+.059,.054,.054,.038,gold,mat.gilt);
  }
}
