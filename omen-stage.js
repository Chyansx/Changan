// The two staircases pass through breaks in the lower rail. They meet the
// same granite landing and leave the view between the listening drums open.
function omenStage(work){
  const {mat,put,joinery,patch,sides,roundBeam,turned}=work;
  const {PI,hypot,atan2}=Math;
  const {gilt,steel,china,lacquer,stoneHall}=mat;
  const {back,edge,deck,front,stair}=omenPlan;
  const {inside,outside,run,steps}=stair;
  const wood=0x57352e,dark=0x382429,brass=0xb17b47,gold=0xdcb271;
  const ash=0x827d7e,slate=0x565156,blue=0x394652;
  const span=front-back,mid=(front+back)*.5;
  put('box',0,.394,mid,edge*2-.078,.82,span-.084,0x736d6b,stoneHall);
  put('box',0,deck-.101,mid,2*edge,.175,span,0xa9a39a,stoneHall);
  // The upper floor has its own inlaid slab pattern, lit by the same
  // windows as the column feet. The ground-level slate reflects the rail.
  put('panel',0,deck,mid,2*edge,span,1,0x858783,mat.terrace,0,0,-PI/2);
  for(const s of sides){
    joinery(s*(edge-.021),deck-.075,mid,span,.136,.128,ash,stoneHall,PI/2);
    for(const i of [0,1])joinery(s*(edge-.142-i*.075),deck-.04,mid,
      span-.221,.088,.018,0xd7b67e,gilt,PI/2);
  }
  for(const z of [back,front]){
    joinery(0,deck-.123,z,edge*2,.232,.11,slate,stoneHall);
    joinery(0,deck-.193,z,edge*2+.02,.052,.145,wood,lacquer);
    joinery(0,deck-.249,z,edge*2+.021,.074,.103,blue,stoneHall);
  }
  turned('omenOrb',[[0,0],[.061,0],[.092,.021],[.102,.051],[.1,.103],
    [.091,.139],[.071,.166],[.037,.187],[0,.191]],20);
  // Paired curved haunches meet the straight hand rail. The three bevels
  // on each curved edge retain a dark channel when lit from behind.
  patch('omenRailKnee',13,8,(u,v)=>{
    const [x,z]=[[-.016,-.027],[-.013,.027],[-.008,.035],[.012,.034],[.017,.025],
      [.019,-.024],[.012,-.035],[-.01,-.035],[-.016,-.027]][Math.round(v*8)];
    return [.258*u+.11*u*u+x,.078+.421*u-.076*u*u,z,u,v];
  });
  function rail(x,z,a,y,length,n,tall=false){
    const h=tall?1.187:1;
    const {put:q,box}=turnTimber(work,x,z,a);
    const post=(u,v,d,w,b,t,c,m=lacquer)=>q('stile',x+u,y+v*h,z+d,w,b*h,t,c,m);
    for(const [dy,width,depth,color,m] of [
      [.047,.096,.201,wood,lacquer],[.111,.034,.131,brass,gilt],
      [.338,.103,.105,wood,lacquer],[.594,.119,.131,wood,lacquer],
      [.667,.042,.166,0x825338,lacquer],[.681,.013,.179,brass,gilt]
    ])box(x,y+dy*h,z,length,width*h,depth,color,m);
    const part=length/n;
    for(let i=0;i<=n;i++){
      const u=i*part-length*.5;
      post(u,.433,0,.136,.86,.147,wood);
      for(const [v,w,b,c,m] of [[.068,.178,.102,dark,lacquer],[.77,.153,.061,0x875a38,gilt],
        [.844,.187,.071,wood,lacquer],[.886,.16,.025,brass,gilt]])post(u,v,0,w,b,w,c,m);
      q('omenOrb',x+u,y+.893*h,z,.979,.918,.979,0xe5c681,china);
      for(const s of sides){
        post(u,.51,.074*s,.044,.683,.012,0xbc8b57,gilt);
        if(s<0?i===0:i===n)continue;
        q('omenRailKnee',x+u+.091*s,y+.076*h,z,1.279,h,1,0x53362b,lacquer,s===1?0:PI);
      }
      if(i<n){
        post(u+part/2,.337,0,.095,.49,.083,wood);
        post(u+part/2,.576,0,.15,.11,.123,0x8b613f,gilt);
      }
    }
  }
  rail(0,front-.011,0,deck,inside*2,2);
  rail(0,back+.117,PI,deck,2*edge-.334,7);
  for(const s of sides){
    rail(s*(edge-.138),mid,s*PI/2,deck,span-.394,6);
    rail(s*(outside+edge-.208)*.5,front-.011,0,deck,edge-outside-.208,2);
  }
  // Dark lacquer waves inlaid with pale blue-green scrolls pass behind
  // the mouldings and under the first tread, not across the walking lane.
  patch('omenCloud',31,1,(u,v)=>{
    const theta=PI*u,x=Math.cos(theta)*v,y=Math.sin(theta)*v;
    return [.5*x,.5*y,0,x,y];
  });
  const clouds=[
    [-2.46,.741],[-2.038,.503],[-1.785,.882],[-1.412,.285],[-.66,.63],
    [-.441,.856],[.694,.606],[1.161,.38],[1.483,.474],[2.106,.842],[2.647,.513]
  ];
  function wave(x,w){
    joinery(x,.427,front+.055,w,.72,.077,0x504e53,stoneHall);
    for(const h of [.122,.684])joinery(x,h,front+.104,w,.097,.102,0x463130,lacquer);
    for(const h of [.178,.644])joinery(x,h,front+.114,w,.016,.087,brass,gilt);
    let i=0;
    for(const [u,r] of clouds){
      const v=2*u/w;
      if(Math.abs(v)>1)continue;
      const size=Math.min(r,w-2*Math.abs(u));
      if(size<.055)continue;
      put('omenCloud',x+u,.131,front+.106+.004*i++,size,size*.925,1,0x254050,mat.cloud);
    }
  }
  wave(0,inside*2-.045);
  for(const s of sides){
    wave(s*(edge+outside)*.5,edge-outside-.061);
    const x=s*(inside+outside)*.5,w=outside-inside;
    const h=deck/steps,d=run/steps;
    for(let i=0;i<steps;i++){
      const top=deck-h*i,z=front+(i+.5)*d;
      put('box',x,top*.5-.017,z,w,top-.016,d+.002,0x746f70,stoneHall);
      put('rail',x,top-.027,z+.012,w+.014,.054,d+.022,0xb7ada6,stoneHall);
      put('rail',x,top-.076,z+d*.5,w-.02,.019,.038,0x8a6947,gilt);
      for(const a of sides)put('plate',x+a*(w*.5-.143),top-.025,z+.02,.083,.057,.106,
        0xb88c59,gilt,PI/4);
    }
    const L=hypot(run,deck),angle=atan2(deck,run);
    for(const offset of [inside,outside]){
      const X=s*offset;
      for(const [dy,width,depth,c,m] of [
        [.16,.14,.561,blue,stoneHall],[.391,.161,.16,0x382934,lacquer],
        [.488,.189,.089,0x80522f,lacquer],[.53,.17,.038,gold,gilt]
      ])put('rail',X,deck/2+dy,front+run/2,L+.087,depth,width,c,m,-PI/2,-angle);
      // Continuous support below the inclined cap.
      for(let i=0;i<steps;i++){
        const b=deck-h*i;
        put('box',X,b*.5,front+(i+.5)*d,.139,b+.061,d+.001,blue,stoneHall);
      }
      postEnd(X,front+run+.014,.594);
      postEnd(X,front+.058,deck+.676);
      for(const dir of sides)roundBeam([X+dir*.073,.213,front+run],[X+dir*.073,deck+.213,front],
        .014,0xb09070,gilt);
    }
  }
  function postEnd(x,z,h){
    put('stile',x,h*.5,z,.2,h,.196,wood,lacquer);
    put('plate',x,h,z,.228,.093,.21,0xb4824f,gilt);
    put('plate',x,h*.5,z+.099,.051,h-.189,.024,0xac7d50,gilt);
  }
  return rail;
}
