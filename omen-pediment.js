// Five curled vanes turn around the boss in the gable. Each is cast
// with a narrow, polished rib above the rounded leaf and a much finer
// returning tendril. Both edges remain visible looking up from the steps.
function omenRoundel(work,x,y,z){
  const {mat,put,sides,turned,roundBeam}=work;
  const {gilt,steel,china,calibre}=mat;
  const {sin,cos,PI}=Math;
  const brass=0xa86c3e,gold=0xe9ae4c,bright=0xffdb86,old=0x79502d,core=0x3d2a2a;
  const {leaf,finish}=courtCasting(work,'omenRosette');
  turned('omenOuterSeal',[[.303,-.061],[.333,-.064],[.352,-.059],[.358,-.051],[.362,-.046],
    [.362,.022],[.36,.034],[.355,.038],[.342,.047],[.333,.048],[.327,.044],[.32,.045],
    [.313,.051],[.306,.049],[.302,.043],[.3,.025],[.3,-.051],[.303,-.061]],64);
  turned('omenSealBoss',[[0,-.074],[.072,-.074],[.078,-.012],[.064,.022],[.067,.035],
    [.079,.049],[.079,.063],[.074,.072],[.059,.081],[.051,.076],[.046,.069],[0,.068]],40);
  const coin=(name,d,r,h,c,m=gilt)=>put(name,x,y,z+d,r,h,r,c,m,0,0,PI/2);
  coin('omenOuterSeal',0,1,1,0xd6a045);
  coin('omenRim',-.043,.378,.364,0x8e5232);
  coin('omenRim',-.053,.382,.143,bright);
  coin('omenRim',-.033,.293,.131,brass);
  coin('omenRim',.044,.338,.101,0xd59843,calibre);
  coin('omenSealBoss',0,1,1,gold);
  coin('shaft',-.186,.322,.238,core,steel);
  coin('shaft',-.079,.199,.061,0x9c6335);
  coin('shaft',-.048,.179,.031,0x4a292a,steel);
  coin('omenRim',.07,.043,.082,old);
  // An eccentric spiral enters the boss, following the direction of
  // the vanes. The polished crest rolls off into the recessed centre.
  put('orb',x,y,z+.067,.077,.077,.029,old,gilt);
  leaf(Array.from({length:16},(_,j)=>{
    const t=j/15,a=.673-t*PI*2.238,r=.071-.065*t;
    return [cos(a)*r,sin(a)*r,.074+.014*t,.016-.008*t,.012-.005*t];
  }),gold,gilt,[[0,.0035,bright]],2);
  const orbit=(r,t)=>[x+r*cos(t),y+r*sin(t)];
  for(let i=0;i<5;i++){
    const a=PI*.4*i+.017,S=sin(a),C=cos(a);
    const rotate=rows=>rows.map(([u,v,...rest])=>[u*C-v*S,v*C+u*S,...rest]);
    const arm=rotate([[.019,.027,.004,.04,.029],[-.007,.081,.009,.034,.031],
      [-.022,.147,.005,.021,.022],[-.016,.218,-.003,.016,.021],
      [.022,.268,-.005,.015,.021],[.08,.279,-.004,.018,.015],
      [.123,.253,.002,.016,.014],[.134,.211,.006,.013,.01],
      [.114,.19,.009,.012,.011],[.089,.199,.008,.013,.012]]);
    leaf(arm,gold,gilt,[[-.49,.0035,bright],[.582,.0029,brass]],4);
    const last=arm.at(-1);
    put('orb',x+last[0],y+last[1],z+last[2],.034,.035,.029,bright,gilt);
    leaf(rotate([[-.014,.054,-.024,.019,.016],[-.073,.123,-.026,.015,.017],
      [-.101,.192,-.018,.01,.012],[-.091,.248,-.021,.014,.015],
      [-.048,.281,-.031,.014,.018],[.009,.294,-.026,.013,.012],[.042,.291,-.018,.005,.005]]),
      brass,gilt,[[0,.0028,bright]],3);
    // The darker openwork sits 4–6 cm behind the main leaves. The buds
    // turn outward, showing a thin line of pale metal only on the cut edge.
    leaf(rotate([[.048,.089,-.055,.013,.013],[.077,.129,-.053,.017,.011],
      [.125,.151,-.051,.012,.012],[.155,.184,-.05,.012,.014],
      [.153,.22,-.046,.011,.01],[.132,.231,-.043,.008,.01],
      [.116,.22,-.041,.005,.007]]),0xb08a72,gilt,[[.31,.0031,0xe8c283]],3);
    leaf(rotate([[.028,.075,-.055,.009,.014],[.043,.109,-.047,.022,.013,.19],
      [.072,.134,-.043,.019,.013,.46],[.081,.16,-.041,.011,.012,.31],
      [.067,.173,-.04,.012,.009,-.026],[.052,.158,-.041,.008,.009,-.44],
      [.063,.15,-.043,.004,.006,-.57]]),0xc79c78,gilt,[[.27,.0036,0xfad99b]],4);
    // A split palmette grows from the arch, turns behind the bead and
    // folds down into the ground. Leave a clear slot between its lobes.
    leaf(rotate([[.131,.221,-.056,.012,.012,.39],[.096,.237,-.048,.012,.011,.27],
      [.062,.236,-.045,.019,.013,-.14],[.039,.217,-.036,.011,.009,-.61],
      [.038,.19,-.048,.005,.009,-.88],[.048,.179,-.062,.003,.006,-.94]]),
      0xbb9884,gilt,[[.28,.0032,0xf4cf95]],3);
    leaf(rotate([[.093,.235,-.049,.005,.009,.18],[.066,.257,-.044,.012,.012,-.18],
      [.046,.259,-.038,.01,.01,-.58],[.031,.246,-.05,.003,.008,-.93]]),
      0xb08a72,gilt,[[.31,.0027,0xe8c283]],3);
    leaf(rotate([[.044,.079,-.049,.005,.005],[.073,.109,-.043,.009,.011],
      [.096,.108,-.042,.016,.012],[.12,.084,-.041,.011,.01],
      [.124,.059,-.039,.007,.008],[.105,.047,-.038,.004,.006]]),
      0xbf9872,gilt,[[-.34,.0031,0xfbd49c]],3);
    leaf(rotate([[.114,.118,-.048,.009,.011],[.143,.122,-.041,.018,.011],
      [.176,.153,-.039,.01,.013],[.185,.173,-.042,.003,.008]]),
      0xa47a59,gilt,[[-.43,.0021,0xddb884]],4);
    for(const [u,v,w] of [[.157,.178,.021],[.103,.048,.014],[.044,.105,.022]]){
      put('orb',x+u*C-v*S,y+v*C+u*S,z-.041,w,w,.03,0xd5b088,gilt);
    }
    const [u,v]=orbit(.33,a+1.284);
    put('omenBezel',u,v,z+.048,.019,.062,.019,old,gilt,0,0,PI/2);
    put('pin',u,v,z+.051,.026,.012,.026,0x502726,steel,0,0,PI/2);
    put('bead',u,v,z+.058,.012,.013,.006,0x875337,gilt);
    const [p,q]=orbit(.113,a+.43);
    put('bead',p,q,z-.029,.028,.021,.039,bright,gilt,0,a);
  }

  // The outer leaves bed directly in the side panels. Only their
  // polished ridges and curled tips stand proud of the bronze seat.
  const ridge=[[-.71,.0049,brass],[.17,.0052,bright]];
  leaf([[-.519,.29,-.051,.028,.037],[-.528,.171,-.047,.036,.047],
    [-.515,.037,-.035,.036,.042],[-.472,-.158,-.032,.031,.038],
    [-.373,-.366,-.028,.031,.039],[-.201,-.481,-.024,.033,.044],
    [-.039,-.521,-.021,.033,.043],[.172,-.49,-.017,.032,.044],
    [.362,-.38,-.012,.027,.034],[.448,-.213,-.009,.024,.03],
    [.438,-.124,-.004,.035,.034],[.398,-.074,.002,.039,.042],
    [.342,-.039,-.032,.031,.029]],gold,gilt,ridge,5);
  leaf([[.493,.299,-.052,.03,.043],[.509,.164,-.041,.038,.045],
    [.474,.015,-.039,.032,.043],[.399,-.113,-.031,.042,.043],
    [.33,-.169,-.042,.027,.037],[.232,-.202,-.049,.011,.021]],gold,gilt,ridge,5);
  leaf([[-.452,.299,-.046,.023,.034],[-.457,.175,-.041,.02,.029],
    [-.425,.084,-.032,.018,.022],[-.378,.031,-.021,.029,.031],[-.32,.022,-.034,.01,.011]],
    brass,gilt,[[0,.005,bright]]);
  for(const s of sides){
    leaf([[s*.024,-.328,-.039,.015,.019],[s*.028,-.402,-.038,.017,.019],
      [s*.055,-.456,-.031,.015,.018],[s*.116,-.489,-.027,.017,.02],
      [s*.181,-.49,-.026,.019,.02]],gold,gilt,[[.23,.004,bright]]);
    const u=s*.182,v=s<0?-.488:-.486;
    put('omenBezel',x+u,y+v,z-.021,.048,.224,.062,brass,gilt,0,-PI/2+s*.314);
    roundBeam([x+s*.236,y-.228,z-.067],[x+s*.647,y+.042,z-.061],.016,0xbc9e6a,gilt,'pole');
    // A low, chased curl in the spandrel disappears under the gold frame.
    leaf([[s*.365,-.098,-.063,.014,.012],[s*.398,.038,-.06,.014,.013],
      [s*.447,.142,-.059,.019,.016],[s*.431,.214,-.061,.011,.013],
      [s*.399,.247,-.062,.014,.011],[s*.38,.207,-.065,.008,.009]],
      0x725045,gilt,[[0,.0028,0xc29d77]],3);
  }
  put('shield',x,y-.455,z-.037,.069,.141,.057,0xa74736,china);
  finish(x,y,z);
}

// A rebated lintel and a curved lower shoe enclose the carving. Their
// openings are cut through the timbers. The bronze ground, chased inner
// tracery, main vanes and wood lip each occupy a different depth.
function omenSealPocket(work,foundry,x,y,z){
  const {T,turned,mat,patch,put,sides,joinery}=work;
  const {lacquer,gilt}=mat;
  const beam=(u,v,w,...args)=>joinery(x+u,y+v,z+w,...args);
  const sill=t=>-.554+.328*Math.abs(t)**2.43;
  const panel=new T.Shape();
  panel.moveTo(-.647,.388);
  for(let i=-22;i<=22;i++){
    const f=i/22;
    panel.lineTo(.647*f,sill(f));
  }
  panel.lineTo(.647,.388);panel.closePath();
  // Only the recessed face is metal. The plate laps a shaped timber
  // backing so a low approach sees the wood return, not a bright slab.
  foundry.cast('omenSealGround',panel,.035,.005);
  put('omenSealGround',x,y,z-.09,1,1,1,0x937877,mat.chased);
  foundry.cast('omenSealBack',panel,.162,.007);
  put('omenSealBack',x,y+.026,z-.185,1,.963,1,0x3f2521,mat.timber);
  // A dark sunken field separates the red-brown relief from the gold.
  turned('omenSeatRing',[[0,-.082],[.387,-.082],[.392,-.057],[.386,-.032],[.377,-.029],
    [.368,-.042],[.362,-.04],[.352,-.047],[.299,-.044],[.291,-.062],[0,-.062]],64);
  for(const name of ['omenSealGround','omenSeatRing']){
    const {uv,position}=work.geo[name].attributes;
    for(let j=0;j<uv.count;j++)uv.setXY(j,position.getX(j),
      name==='omenSeatRing'?-position.getZ(j):position.getY(j));
  }
  put('omenSeatRing',x,y,z,1,1,1,0x7c5756,mat.chased,0,0,Math.PI/2);
  for(const [r,d,c]of [[.758,-.03,0x724533],[.584,-.056,0xaa7651],[.41,-.061,0x926444]]){
    put('ring',x,y,z+d,r,r,.641,c,gilt);
  }
  // The shoulder sits on the two side posts. Each step recedes into the
  // same circular recess at a slightly different radius.
  for(const [profile,bottom,r,half,depth,face,c,m] of [
    ['omenSocket',.222,.385,.908,.243,.044,0x593029,lacquer],
    ['omenHood',.286,.397,.967,.152,.078,0x784631,lacquer],
    ['omenHoodRim',.275,.396,.953,.082,.081,0xb88355,gilt]
  ]){
    const cut=new T.Shape(),b=Math.asin(bottom/r);
    const h=m===gilt?bottom+.014:.405;
    cut.moveTo(-half,h);
    cut.lineTo(-half,bottom);
    cut.absarc(0,0,r,Math.PI-b,b,true);
    cut.lineTo(half,bottom);cut.lineTo(half,h);
    if(m===gilt){
      const a=Math.asin(h/(r+.014));
      cut.absarc(0,0,r+.014,a,Math.PI-a,false);
    }
    cut.closePath();
    foundry.cast(profile,cut,depth,m===gilt?.0012:.004,24);
    put(profile,x,y,z+face-depth*.5,1,1,1,c,m);
  }
  const toe=[[.074,-.215],[.053,-.04],[.022,-.009],[.003,.009],[-.008,.01],
    [-.014,-.003],[-.015,-.106],[-.009,-.127],[.045,-.237],[.074,-.215]];
  patch('omenBottomShoe',46,toe.length-1,(u,v)=>{
    const [h,w]=toe[Math.round(v*(toe.length-1))];
    return [1.293*(u-.5),sill(2*u-1)+h,w,u,v];
  });
  put('omenBottomShoe',x,y,z,1,1,1,0x512e27,mat.timber);
  for(const s of sides){
    beam(s*.589,-.032,-.132,.067,.598,.328,0x58332b,lacquer);
    beam(s*.587,.045,.026,.021,.366,.028,0xb98456,gilt);
    beam(s*.529,-.201,-.131,.126,.102,.216,0x734536,lacquer);
    beam(s*.535,-.228,-.029,.128,.029,.051,0xb7824d,gilt);
    beam(s*.519,-.235,-.333,.138,.185,.533,0x472a27,lacquer);
  }
  omenRoundel(work,x,y,z);
}

// The cross gable and its verge share the same pitch. The tile ends,
// return eaves, painted boards and the tympanum meet under the cap.
function omenPediment(work,foundry){
  const {mat,patch,put,sides,joinery,roundBeam}=work;
  const {gilt,steel,china,lacquer}=mat;
  const {PI,sin,cos,round}=Math;
  const {axis:x,z}=omenPlan.gate;
  const black=0x281c20,brown=0x51312b,cedar=0x90593c,walnut=0x67382b;
  const gold=0xe3b268,old=0x986342,brass=0xc48a4d,ivory=0xe2cfaa,green=0x4e7472;
  const half=1.98,d=1.721,centre=z+.067,base=7.402,rise=.862;
  const verge=t=>rise*(1-t)**1.069+.079*t**10;
  omenRoof(work,'omenGable',2*d,2*half,rise,0,0,.107,verge)(x,base,centre,PI/2);
  const at=u=>base+verge(u/half);
  // Both pitches share a mitre at the summit. Each return has its own
  // bearing below the outside board, so the lower pinstripe can sit on
  // solid wood all the way round the short hook at either end.
  const profiles=[
    ['omenVerge',0xa47352,lacquer,[[.064,-.058],[.066,.066],[.051,.084],
      [-.016,.085],[-.034,.071],[-.039,.035],[-.086,.033],[-.108,.015],[-.109,-.063]]],
    ['omenRake',0x462829,lacquer,[[-.045,.022],[-.037,-.32],[-.128,-.378],[-.164,-.325],
      [-.173,-.048],[-.164,-.014],[-.129,.003],[-.118,.017]]],
    ['omenRakeGold',brass,gilt,[[.049,.081],[.054,.09],[.049,.094],[.042,.092],[.04,.082]]],
    ['omenRakeInlay',0x98623f,gilt,[[-.149,-.016],[-.149,-.002],[-.157,-.004],[-.161,-.015]]]
  ];
  for(const [name,,,section] of profiles){
    patch(name,110,section.length,(t,f)=>{
      const u=2*t-1,q=Math.abs(u),[dy,dz]=section[round(f*section.length)%section.length];
      return [u*half,at(q*half)+dy*(1-.944*q**9),dz*(1-.941*q**10),q*half,f];
    });
  }
  // A broad flatter section rolls up under the rake, then tapers to
  // a point. Its reverse is cast into the darker board above.
  const roll=[[-.01,.008],[.009,.013],[.012,.02],[0,.026],[-.009,.022],[-.01,.008]];
  for(const s of sides)patch('omenRakeHook'+s,21,roll.length-1,(t,f)=>{
    const [h,w]=roll[round(f*(roll.length-1))],u=.543+t*.196;
    const r=1-.907*t**6;
    const y=at(half*u)-.091-.048*sin(PI*t)+.04*t**4+h*r;
    return [s*u*half,y,(w+.004)*r+.006*t,t,f];
  });
  // Return the ends into the eave. The face behind the sun is recessed
  // and closes under the diagonals without a paper-thin edge.
  const panel=[[0,-.536],[1,-.536],[1,-.176],[0,-.176],[0,-.536]];
  patch('omenTympanum',52,4,(t,f)=>{
    const u=(2*t-1)*1.372,[h,w]=panel[round(f*4)];
    const base=7.525+.047*(u/1.372)**6;
    return [u,base+h*(at(Math.abs(u))-.044-base),w,t,f];
  });
  for(const side of sides){
    const b=centre+side*d;
    const local=(u,v,w)=>[x+u,v,b+w*side];
    const beam=(u,y,w,width,h,depth,c,k=lacquer)=>{
      joinery(...local(u,y,w),width,h,depth,c,k);
    };
    const yaw=side>0?0:PI;
    put('omenTympanum',...local(0,0,0),1,1,1,0x55322b,lacquer,yaw);
    for(const [name,c,k] of profiles)put(name,...local(0,0,0),1,1,1,c,k,yaw);
    if(side<0){
      beam(0,7.476,-.449,1.921,.128,.545,black);
      beam(0,7.542,-.225,1.928,.119,.372,walnut);
    }
    beam(0,7.589,-.119,2.048,.048,.211,0x7b5038);
    beam(0,7.616,-.076,1.937,.018,.172,ivory,china);
    beam(0,7.678,-.154,1.562,.142,.112,0x32252b);
    beam(0,7.759,-.108,1.363,.034,.167,0x374151,steel);
    beam(0,7.781,-.108,1.323,.012,.149,old,gilt);
    // The half sun rises from a row of little blue-green post heads.
    const sunY=7.761;
    put('shaft',...local(0,sunY,-.159),.354,.053,.354,0x86352a,lacquer,0,0,PI/2);
    for(const [w,v,c]of [[.376,-.172,old],[.346,-.133,0xbcab8b]]){
      put('ring',...local(0,sunY,v),w,w,.856,c,gilt);
    }
    for(let i=-2;i<=2;i++){
      const a=.513*i;
      roundBeam(local(sin(a)*.044,sunY+cos(a)*.044,-.133),
        local(sin(a)*.157,sunY+cos(a)*.157,-.133),.0067,0xc58c61,gilt,'pin');
      const u=i*.237;
      beam(u,7.675,-.052,.056,.111,.112,0xb8694c);
      beam(u,7.711,-.047,.097,.026,.122,green,china);
      beam(u,7.734,-.052,.149,.027,.141,0x5a6d80,steel);
    }
    for(const s of sides){
      put('omenRakeHook'+s,...local(0,0,0),1,1,1,old,gilt,yaw);
      beam(s*.646,7.237,-.316,.142,.639,.471,cedar);
      beam(s*.738,7.169,-.348,.085,.421,.339,0x5c352a);
      beam(s*.741,7.218,-.267,.094,.035,.216,0x915831);
      beam(s*.657,7.254,-.112,.109,.427,.108,0x996647);
      beam(s*.661,7.245,-.061,.017,.377,.017,brass,gilt);
      for(const [j,w,h,c,k]of [[7.486,.182,.137,walnut,lacquer],
        [7.456,.159,.049,brass,gilt],[7.399,.139,.074,cedar,lacquer]]){
        beam(s*.647,j,-.199,w,h,k===gilt?.342:.332,c,k);
      }
      // Paired open mortises around each shoe expose the dark backing.
      beam(s*.688,7.076,-.321,.278,.149,.476,cedar);
      beam(s*.686,6.916,-.369,.279,.199,.376,brown);
      beam(s*.689,6.851,-.208,.351,.073,.303,cedar);
      beam(s*.688,7.093,-.171,.283,.022,.205,0x815335);
      beam(s*.689,6.864,-.088,.33,.012,.083,0xad7245,gilt);
      beam(s*.689,7.018,-.197,.335,.047,.274,0xaf7344);
      for(const j of [-1,0,1]){
        beam(s*.689+j*.121,6.941,-.112,.048,.132,.157,cedar);
        beam(s*.689+j*.121,6.911,-.033,.032,.047,.021,brass,gilt);
      }
      const pos=x+s*.689;
      const r=side===1?.927:.787;
      joinery(pos,6.788,z+side*r,.235,.16,1.62,walnut,lacquer);
      joinery(pos,6.704,z+side*(r+.009),.219,.022,1.649,0x8c5638,lacquer);
      for(const j of sides){
        joinery(pos+j*.109,6.775,z+side*r,.021,.167,1.639,cedar,lacquer);
      }
      beam(s*.689,6.803,-.143,.278,.076,.227,0x84583c);
      beam(s*.689,6.762,-.159,.219,.019,.251,brass,gilt);
      // Tongues extending down the side of the lintel. Every ledge has
      // a tenon driven back into the interior of the joint.
      for(let i=0;i<3;i++)beam(s*(.711+i*.021),6.719-.063*i,-.709-.113*i,
        .273-.038*i,.102,.406, i===1?old:brown,i===1?gilt:lacquer);
    }
    beam(0,8.377,-.091,.135,.171,.347,brass,gilt);
    beam(0,8.467,-.093,.152,.027,.361,gold,gilt);
    for(const [w,h,v,c,k]of [[.113,.193,.005,0x31262b,steel],[.093,.161,.026,brass,gilt],
      [.071,.127,.035,black,steel],[.041,.139,.044,ivory,china]]){
      put('omenBezel',...local(0,8.155,v),w,h,w,c,k,0,0,PI/2);
    }
    put('pole',...local(0,8.155,.012),.184,.058,.184,black,steel,0,0,PI/2);
    put('orb',...local(0,8.155,.048),.068,.068,.041,old,gilt);
    put('shield',...local(0,8.397,.085),.069,.105,.035,0x58342a,lacquer);
  }
  // A stepped cornice and scalloped lintel flank the seal. The cut-outs
  // are open under the eaves so the gold scrolls read from below as well.
  joinery(x,7.442,z,1.437,.244,2.989,brown,lacquer);
  joinery(x,7.515,z-.155,1.936,.137,3.109,walnut,lacquer);
  joinery(x,7.566,z-.115,1.988,.044,3.185,old,gilt);
  joinery(x,6.791,z+.034,1.344,.224,2.816,black,lacquer);
  put('shaft',x,7.121,z,.291,3.086,.291,black,steel,0,0,PI/2);
  omenSealPocket(work,foundry,x,7.168,z+1.614);
  foundry.badge(x,7.137,z-1.646,.358,PI);
}
