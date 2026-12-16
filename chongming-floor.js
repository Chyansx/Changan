// All the walking surfaces share the station heights in chongmingPlan.
// The runner stops short of both stair nosings. Its two inlaid borders
// turn up each slope with the stone edge, including the shallow first run.
function chongmingApproach(work){
  const p=chongmingPlan;
  const {put,box,roundBeam,pole,mat,sides,joinery}=work;
  const {gilt,steel,stoneHall:stone,pavingHall:paving,carpetHall:carpet,lamp}=mat;
  const slate=0x414756,dark=0x252a32,ash=0x656565,edge=0x777878,
    gold=0xb68c52,umber=0x806544,brass=0xd4b477;
  const {hypot,atan2,cos,sin}=Math;
  const up=(x,y,a,b,w,h,c,k)=>box(x,y-h*.5,(a+b)*.5,w,h,a-b,c,k);
  function incline(x,a,b,y,v,w,h,c,k,offset=0){
    const t=atan2(v-y,a-b);
    box(x,(y+v)*.5+offset-.5*h*cos(t),(a+b)*.5-.5*h*sin(t),w,h,hypot(a-b,v-y),c,k,0,0,t);
  }
  function run(a,b,y,v,width){
    incline(0,a,b,y,v,width,.418,slate,paving);
    incline(0,a,b,y,v,3.459,.024,0x8c4340,carpet,.018);
    for(const s of sides)for(const [x,w,c,k]of [[1.764,.03,gold,gilt],[1.837,.051,dark,steel],
      [1.896,.014,brass,gilt],[width*.5-.15,.2,ash,stone],[width*.5-.274,.027,umber,gilt]]){
      incline(s*x,a,b,y,v,w,.045,c,k,.011);
    }
  }
  // The first landing includes a pair of open bypasses outside the rails.
  const foyer=p.foyer*2;
  run(p.front+.3,p.top,p.entry,p.entry,foyer);
  run(p.top,p.foot,p.entry,0,foyer);
  run(p.foot,p.threshold,0,0,foyer);
  up(0,-.004,p.threshold,p.apron,foyer,1.792,slate,paving);
  run(p.bridge,p.ramp,p.deck,p.deck,p.rail*2);
  run(p.ramp,p.landing,p.deck,p.level,p.rail*2);
  up(0,p.deck-.093,p.bridge,p.landing,p.rail*2-1,2.36,dark,stone);
  up(0,-1.084,p.apron,p.landing,59.55,.726,0x28405b,paving);
  const walkHalf=(p.walkway-p.rail)*.5;
  for(const s of sides){
    const centre=s*(walkHalf+p.rail);
    chongmingFlight(work,centre,p.lip,p.landing,p.mid,p.level,2*walkHalf,9);
    up(centre,p.mid,p.side,p.lip,2*walkHalf,2.026,0x636973,paving);
    chongmingFlight(work,centre,p.toe,p.side,p.bed,p.mid,2*walkHalf,p.lowerSteps);
    up(centre,p.bed,38.981,p.toe,2*walkHalf,.57,0x4b535f,paving);
    up(s*23.4,p.level,p.apron,p.landing,46.8-2*p.walkway,3.417,dark,stone);
    for(const [x,w,c]of [[p.walkway-.195,.21,ash],[p.rail+.234,.151,slate]]){
      for(const [a,b,y,v]of [[p.toe,p.side,p.bed,p.mid],[p.side,p.lip,p.mid,p.mid],[p.lip,p.landing,p.mid,p.level]]){
        incline(s*x,a,b,y,v,w,.203,c,stone,.1);
        incline(s*x,a,b,y,v,.044,.065,gold,gilt,.119);
      }
    }
    up(centre,.038,p.apron+.131,p.apron-.247,walkHalf*2,.223,edge,stone);
    up(centre,.046,p.apron+.041,p.apron-.026,walkHalf*2,.101,umber,gilt);
    // A low rail across the lip of the water, interrupted by the bridge.
    for(const [z,y]of [[p.apron+.031,.026],[38.92,p.bed]]){
      const a=p.rail+.051,b=p.walkway-.047;
      for(const h of [.151,.312])roundBeam([s*a,y+h,z],[s*b,y+h,z],.016,umber,gilt);
      for(let i=0;i<=9;i++){
        const x=s*(a+(b-a)*i/9);
        pole(x,y+.19,z,.034,.405,dark,steel);
        put('cap',x,y+.419,z,.103,.074,.103,gold,gilt);
      }
    }
    // Solid parapets with a shaped coping and two cast falcon heads.
    const x=s*p.parapet;
    up(x,1.11,p.threshold+.177,p.ramp,1.252,2.363,dark,stone);
    up(x,1.107,p.ramp,p.landing,1.252,2.376,slate,stone);
    incline(x,p.ramp,p.landing,1.127,p.level+.124,1.248,1.239,slate,stone);
    for(const [w,h,dy,c,k]of [[1.386,.126,-.08,ash,stone],[1.262,.054,-.196,umber,gilt],
      [1.218,.032,-.264,gold,gilt],[1.339,.057,.002,slate,stone]]){
      up(x,1.127+dy,p.threshold+.22,p.ramp,w,h,c,k);
      incline(x,p.ramp,p.landing,1.127,p.level+.124,w,h,c,k,dy);
    }
    for(const n of sides)for(const [width,tint]of [[.081,umber],[.019,brass]]){
      const X=x+n*.59,dy=width<.05?.031:.022;
      up(X,1.127+dy,p.threshold+.171,p.ramp,width,.027,tint,gilt);
      incline(X,p.ramp,p.landing,1.127,p.level+.124,width,.027,tint,gilt,dy);
    }
    for(const z of [p.threshold+.221,p.ramp,34,31,28,p.landing+.331]){
      const y=1.127+(p.level+.124-1.127)*Math.max(0,(p.ramp-z)/(p.ramp-p.landing));
      joinery(x,y-1.275,z,1.367,2.267,.236,0x37393d,stone);
      joinery(x,y-.228,z,1.391,.045,.237,0xa78952,gilt);
    }
    // Rail fittings and very small wick cups, alternating with plain pins.
    const X=s*p.rail;
    const start=p.threshold+.35,end=p.foot-1.51;
    for(const h of [.287,.339])roundBeam([X,h,start],[X,h,end],.0165,h>.3?gold:umber,gilt);
    for(let i=0;i<=14;i++){
      const z=start+i*(end-start)/14;
      pole(X,.171,z,.031,.356,dark,steel);
      pole(X,.043,z,.068,.091,umber,gilt);
      if(i%2===0){
        pole(X,.364,z,.059,.061,gold,gilt);
        pole(X,.426,z,.051,.081,0xffd385,lamp);
        put('cap',X,.476,z,.122,.031,.122,brass,gilt);
      }
    }
    const L=s<0?-3.015:2.877;
    joinery(L,1.009,40.066,.756,.25,.877,ash,stone);
    chongmingOilLight(work,L,1.129,40.066,1);
    chongmingOilLight(work,s*2.831,p.level,25.267,.873);
  }
  chongmingFlight(work,0,p.threshold,p.bridge,0,p.deck,5.801,5);
  // A shallow moulding sweeps out and rolls back in over each cheek.
  const wing=courtCasting(work,'bridgeHorn');
  wing.pair([[3.516,1.953,27.9,.3,.342],[3.647,2.442,26.967,.383,.449],
    [3.731,2.882,26.078,.371,.39],[3.752,3.311,25.58,.316,.278],
    [3.87,3.616,25.412,.217,.19],[3.951,3.837,25.116,.016,.021]],
    dark,steel,[[-.807,.065,gold],[.055,.047,umber],[.829,.05,gold]]);
  wing.pair([[3.462,2.223,27.207,.331,.321],[3.488,2.74,26.628,.349,.352],
    [3.332,3.144,26.137,.27,.301],[3.119,3.298,25.847,.18,.148],[2.826,3.459,25.422,.017,.026]],
    0x64523f,gilt,[[0,.034,brass]]);
  wing.finish();
}

// Cut back the riser behind each strip of worn stone. Even the lowest
// tread has a closed face against the much darker foundation beneath it.
function chongmingFlight({box,put,mat},x,a,b,y,v,w,count){
  const d=(a-b)/count,h=(v-y)/count;
  box(x,y-.294,.5*(a+b),w,.608,a-b,0x353842,mat.stoneHall);
  for(let i=0;i<count;i++){
    const z=a-(i+.5)*d,H=y+h*(i+1);
    const c=[0x525764,0x494f59,0x484952,0x595a61][i%4];
    box(x,(y+H)*.5-.023,z,w-.023,H-y+.005,d,0x383b45,mat.stoneHall);
    put('rail',x,H-.033,z+.015,w,.066,d+.026,c,mat.stoneHall);
    box(x,H-.041,z+d*.5+.026,w-.061,.009,.008,0x9b855f,mat.gilt);
  }
}

function chongmingOilLight(work,x,y,z,s){
  const {T,geo,mat,put,roundBeam,turned}=work;
  const {gilt,steel,lamp}=mat;
  const {cos,sin,PI}=Math;
  if(!geo.jadeCage){
    geo.jadeCage=new T.CylinderGeometry(.159,.213,.606,8);
    turned('jadeFinial',[[0,0],[.231,0],[.241,.029],[.186,.045],[.182,.084],[0,.084]],8);
  }
  const gold=0xba955b;
  const place=(shape,h,w,l,c,k)=>put(shape,x,y+h*s,z,w*s,l*s,w*s,c,k,PI/8);
  place('jadeFinial',-.014,1,1,gold,gilt);
  place('jadeCage',.367,1,1,0xffdf8c,lamp);
  place('jadeCage',.836,.816,.525,0xffe39e,lamp);
  place('pole',.679,.369,.053,0x61452a,steel);
  place('jadeFinial',.98,.697,.591,gold,gilt);
  const pt=(i,h)=>[x+s*(.219-.081*h)*sin(i*PI/4+PI/8),y+h*s,z+s*(.219-.081*h)*cos(i*PI/4+PI/8)];
  for(let i=0;i<8;i++){
    roundBeam(pt(i,.057),pt(i,1.001),.008*s,gold,gilt);
    for(const h of [.113,.397])for(const d of [-1,1]){
      roundBeam(pt(i,h),pt(i+d*.5,h+.137),.006*s,0x986d38,gilt);
    }
  }
}

// Keep the upper court clear around the statue. In section the trim
// alternates projecting stone, a recessed row of tablets and bronze lips.
// Its sixteen facets have a flat face on the axis of the stair.
function chongmingPlatform(work){
  const p=chongmingPlan;
  const {box,put,turned,sides,roundBeam,mat}=work;
  const {stoneHall:stone,pavingHall:paving,steel,gilt,china}=mat;
  const {sin,cos,PI}=Math;
  const ink=0x282b35,stoneGrey=0x67666b,gold=0xc6a462,old=0x846139,cool=0x454b58;
  box(0,p.level-.621,(p.landing+p.back)*.5,59.4,1.242,p.landing-p.back,0x5a606c,paving);
  const turn=PI/16,scale=1/cos(turn),floor=p.level-.016;
  for(const [name,colour,k,rows]of [
    ['shoe',cool,stone,[[0,0],[9.434,0],[9.434,.182],[9.329,.238],[9.11,.291],[9.032,.358],[8.966,.584],[0,.584]]],
    ['socle',ink,steel,[[0,.387],[8.937,.387],[8.942,1.103],[9.081,1.183],[9.094,1.236],[0,1.236]]],
    ['coping',stoneGrey,stone,[[0,1.188],[9.084,1.188],[9.096,1.311],[9.196,1.396],[9.249,1.489],[9.211,1.545],
      [p.altar,p.base-floor],[0,p.base-floor]]],
    ['plinthGold',old,gilt,[[8.885,.336],[9.063,.336],[9.067,.359],[9.004,.418],[8.875,.435],[8.885,.336]]],
    ['plinthLip',gold,gilt,[[8.84,1.138],[9.102,1.167],[9.126,1.211],[9.096,1.249],[8.879,1.249],[8.84,1.138]]]
  ]){
    turned(name,rows.map(([r,v])=>[r*scale,v]),16);
    put(name,0,floor,0,1,1,1,colour,k,turn);
  }
  for(let i=0;i<16;i++){
    const a=PI*i/8,S=sin(a),C=cos(a);
    const place=(u,r,y)=>[u*C+r*S,y+floor,r*C-u*S];
    for(const x of [-1.172,0,1.172]){
      if(i===0)continue;
      put('plate',...place(x,8.97,.773),1.084,.572,.134,0x474448,mat.glyph,a);
      for(const n of sides){
        roundBeam(place(x+n*.483,8.99,.439),place(x+n*.483,8.99,1.115),.036,old,gilt);
        put('shield',...place(x+n*.463,9.012,.768),.12,.203,.12,gold,gilt,a);
      }
    }
    // Gold inlays follow the flare of feathers in the main casting.
    for(const s of sides)for(const [r,t,w]of [[5.242,.483,.012],[5.191,.997,.019],[5.238,1.376,.015]]){
      const start=place(.185*s,r,p.base-floor-.006),end=place(t*s,8.299,p.base-floor-.006);
      roundBeam(start,end,w,0x97815b,gilt);
    }
    for(const [r,w,c]of [[5.124,.03,gold],[5.236,.055,ink],[8.346,.027,old],[8.528,.068,ink],[8.727,.018,gold]]){
      const u=r*Math.tan(turn);
      roundBeam(place(-u,r,p.base-floor-.005),place(u,r,p.base-floor-.005),w,c,c===ink?steel:gilt);
    }
    put('plate',...place(0,7.749,p.base-floor-.011),.277,.041,.689,0x364953,china,a);
    put('shield',...place(0,7.748,p.base-floor+.009),.183,.042,.591,gold,gilt,a);
  }
  chongmingFlight(work,0,p.step,p.altar,p.level,p.base,2*p.stair,10);
  const d=p.step-p.altar,h=p.base-p.level,t=Math.atan2(h,d),span=Math.hypot(h,d);
  for(const s of sides){
    const x=s*(p.stair+.167);
    for(const [w,b,dy,c,k]of [[.401,.451,-.184,stoneGrey,stone],[.418,.047,.049,0xaba497,stone],
      [.063,.018,.078,old,gilt],[.022,.012,.087,gold,gilt]]){
      box(x,p.level+h*.5+dy,p.step-d*.5,w,b,span,c,k,0,0,t);
    }
    for(let i=0;i<10;i++){
      const height=.146*(i+1);
      box(x,p.level+height*.5-.05,p.step-(i+.5)*d*.1,.369,height,d*.102,ink,stone);
    }
    for(const [y,z]of [[p.level,p.step-.064],[p.base,p.altar+.1]]){
      box(x,y+.034,z,.446,.222,.488,cool,stone);
      put('plate',x,y+.151,z,.413,.05,.425,old,gilt);
    }
  }
}
