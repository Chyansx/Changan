// The walk comes up the north ramp onto the long quay. Keep its centre
// level and put the shop counters, cart and tasting hall on the shoulders.
function buildBrewery(work){
  const {sides,stone,wood,brass,timber,wine,red,slate,rock,gold,jade,tile,ink,amber,light}=work;
  const {PI,sin,cos}=Math,turn=PI/2;
  const copper=0xb76538,bronze=0x80402b,leaf=0xf4b95b,verdigris=0x277174,
    vermilion=0xc43b24,coal=0x342130,fire=0xff7826,honey=0xffac47,cream=0xffdfa4;
  const quay=2.22;
  const frame=(x,z,a)=>(u,y,v=0)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
  const band=(d,x,y,z,r,c,m=brass)=>d.put('hoop',x,y,z,2*r,2*r,1.5*r,c,m,0,0,turn);

  function lantern(d,x,y,z,r,c=amber){
    d.put('ball',x,y,z,r,1.21*r,r,c,5);
    for(const s of sides)d.disc(x,y+s*.56*r,z,.29*r,.14*r,gold,brass);
    d.disc(x,y-.86*r,z,.061*r,.53*r,vermilion,wood);
    d.halo(x,y,z,3.25*r,c===cream?0xdf812d:0xe85613);
  }
  function jar(d,x,y,z,s,c){
    d.disc(x,y+.055*s,z,.256*s,.11*s,bronze,brass);
    d.put('bead',x,y+.42*s,z,.76*s,.835*s,.76*s,c);
    d.disc(x,y+.8*s,z,.168*s,.23*s,c);
    d.disc(x,y+.896*s,z,.218*s,.08*s,leaf,brass);
    d.put('skirt',x,y+.99*s,z,.48*s,.14*s,.48*s,c===vermilion?jade:vermilion,wood);
  }
  // Build the curved fascia on the same section as the city's hip roof.
  function eaves(d,x,y,z,w,h,depth,a){
    const p=frame(x,z,a);
    d.box(x,y+h,z,.603*w,.15,.23,bronze,brass,a);
    for(const s of sides){
      d.beam(...p(.287*s*w,y+h),...p(.341*s*w,y+h*1.16),.126,leaf,brass);
      const v=s*depth*.5;
      for(const [drop,t,c,m] of [[.111,.172,timber,wood],[.008,.056,leaf,brass]]){
        const edge=u=>p(u*w*.5,y+.32*h*Math.abs(u)**5-drop,v);
        d.box(...p(0,y-drop,v),.62*w,t,t,c,m,a);
        for(const q of sides)for(const [l,r] of [[.62,.82],[.82,1]])
          d.beam(...edge(q*l),...edge(q*r),t,c,m);
      }
      for(const q of sides){
        const tip=t=>p(q*w*(.29+.21*t),y+h*((1-t)**2+.32*t**3)+.045,v*t);
        for(let i=0;i<5;i++)d.beam(...tip(i/5),...tip((i+1)/5),.091,copper,brass);
        d.beam(...tip(1),...p(q*.52*w,y+.49*h,v*1.04),.105,leaf,brass);
      }
    }
  }
  function bracket(d,x,y,z,a,s){
    const p=frame(x,z,a);
    for(let i=0;i<3;i++){
      const h=y-s*(.71-.269*i);
      d.box(...p(0,h,i*.164*s),s*(.54+.39*i),s*.247,s*(.7+.195*i),[red,jade,wine][i],wood,a);
      d.box(...p(0,h,(.36+i*.262)*s),s*(.34+.12*i),s*.124,.06,leaf,brass,a);
    }
    for(const side of sides)d.beam(...p(0,y-.93*s),...p(side*.77*s,y-.14*s,.44*s),.124*s,red,wood);
  }
  function festoon(d,x,y,z,X,Y,Z,dip,n){
    const point=t=>[x+(X-x)*t,y+(Y-y)*t-dip*4*t*(1-t),z+(Z-z)*t];
    for(let i=0;i<n;i++){
      d.beam(...point(i/n),...point((i+1)/n),.062,timber,wood);
      if(!i)continue;
      const [u,h,v]=point(i/n),r=i%3?.51:.71;
      d.disc(u,h-.22,v,.02,.46,gold,brass);
      lantern(d,u,h-.41-.57*r,v,r,i%3?cream:fire);
    }
  }
  const rand=work.random(32691);
  for(const [x,z,X,Z,depth] of [[-519,98,-519,219,16],[-497,97,-497,214,10],
    [-383,93,-383,139,15],[-478,219,-390,219,11],[-482,97,-465,97,13],[-451,97,-414,97,13]])
    work.row(rand,x,z,X,Z,depth,3,jade);
  work.building(-398,0,111,24,20,3,0,tile,wine,light,5.7);
  work.copse(rand,-525,214,-495,224,11,8);

  // Leave gaps in the rails at each landing. The short return at the
  // crossing keeps the rails of the side bridge off the long deck.
  function landing(x,z,w,l){
    work.box(x,quay-.65,z,w,1.19,l,slate,stone);
    work.box(x,quay-.113,z,w,.226,l,rock,stone);
    for(const s of sides)for(const t of sides)
      work.disc(x+s*(w/2-.54),.64,z+t*(l/2-.57),.4,1.28,timber,wood);
  }
  landing(-458,129.775,9,57.55);
  landing(-450,115.75,7,11.5);
  for(const z of [112,123,134,145,155])for(const s of sides){
    work.disc(-458+s*3.83,.58,z,.454,1.16,timber,wood);
    work.disc(-458+s*3.83,.863,z,.562,.182,copper,brass);
  }
  work.deck(-492,154,-462.5,154,9,2,red);
  work.deck(-458,158.55,-458,215,9,quay,wine);
  function rail(x,z,X,Z){
    const {bar,L,at}=work.span(x,z,X,Z);
    const n=Math.ceil(L/3.25);
    bar(quay+.12,.41,.24,ink,stone);
    bar(quay+1.02,.2,.145,red,wood);
    bar(quay+1.11,.176,.052,gold,brass);
    for(let i=0;i<=n;i++)work.box(...at(L*i/n,quay+.69),.225,1.29,.225,wine,wood);
    work.near((x+X)/2,(z+Z)/2,d=>{
      const {at,bar}=d.span(x,z,X,Z);
      bar(quay+.43,.15,.132,red,wood);
      for(let i=0;i<=n;i++){
        const u=L*i/n;
        d.box(...at(u,quay+.24),.354,.27,.354,rock,stone);
        d.box(...at(u,quay+1.24),.306,.136,.306,gold,brass);
        if(i===0||i===n){
          d.disc(...at(u,quay+1.59),.243,.63,cream,5);
          d.put('cone',...at(u,quay+2),.74,.31,.74,jade);
          d.halo(...at(u,quay+1.65),2.6,0xec7021);
        }else d.put('ember',...at(u,quay+1.435),.219,.38,.219,leaf,brass);
        if(i===n)continue;
        for(let j=1;j<4;j++)d.box(...at(u+L*j/(4*n),quay+.74),.083,.515,.083,red,wood);
      }
    });
  }
  for(const [x,a,b] of [[-462.2,101,108],[-462.2,120,135],[-462.2,147,149.5],
    [-453.8,101,109],[-453.8,130,149.5],[-446.76,110.4,121]])rail(x,a,x,b);
  for(const [x,z] of [[-458,117],[-458,141]])work.near(x,z,d=>{
    for(const s of sides){
      for(const dx of [2.8,3.01])d.box(x+s*dx,quay+.009,z,.058,.017,24,gold,brass);
      for(let i=-5;i<=5;i++){
        const Z=z+2*i;
        d.box(x+s*2.906,quay+.023,Z,.224,.018,.224,bronze,brass,PI/4);
        d.box(x+s*2.906,quay+.035,Z,.122,.018,.122,leaf,brass,PI/4);
      }
    }
  });

  // The east branch is a service bridge. Its arch rises clear of the
  // channel, while the playable north-south walk remains at quay height.
  const arch=t=>[-453.5+55.5*t,2.17+2.64*4*t*(1-t),154];
  for(let i=0;i<14;i++){
    const [x,y,z]=arch(i/14),[X,Y]=arch((i+1)/14),pitch=Math.atan2(Y-y,X-x);
    work.box((x+X)/2,(y+Y)/2-.52,z,Math.hypot(X-x,Y-y)+.19,1.03,8.9,rock,stone,0,pitch);
    for(const s of sides){
      const p=z+s*4.19;
      work.beam(x,y+1.19,p,X,Y+1.19,p,.245,red,wood);
      work.beam(x,y+1.34,p,X,Y+1.34,p,.096,leaf,brass);
      work.level(x,y-.04,p,.38,1.58,.38,wine,wood);
      if(i%3===1)work.lamp(x,y+.64,p,2.26);
    }
  }
  for(let k=0;k<2;k++)work.near(arch((k+.5)/2)[0],154,d=>{
    for(let i=k*7;i<(k+1)*7;i++){
      const [x,y,z]=arch(i/14),[X,Y]=arch((i+1)/14);
      for(const s of sides){
        const p=z+4.19*s;
        d.beam(x,y+.47,p,X,Y+.47,p,.163,red,wood);
        d.beam(x,y-.75,p+s*.29,X,Y-.75,p+s*.29,.193,gold,brass);
        for(let j=1;j<4;j++)d.level(x+(X-x)*j/4,y+(Y-y)*j/4+.51,p,.118,.67,.118,red,wood);
        d.put('ember',x,y+1.62,p,.337,.516,.337,gold,brass);
      }
    }
  });
  for(const x of [-445.5,-406]){
    work.level(x,0,154,2.93,2.6,8.6,slate,stone);
    for(const q of sides)for(const s of sides)
      work.beam(x,.44,154+s*3.9,x+q*4,2.31+q*(x< -430?.55:-.55),154+s*3.9,.48,timber,wood);
  }

  // The copper necks sit above a band of warm, recessed lattice windows.
  // The north-west still is lower and slimmer under the west freight line.
  const stills=[[-480,125,15.6,7.8],[-429,123,24,12.1],[-419,187,29.4,12.7],[-482,190,27,10]];
  for(const [x,z,h,r] of stills){
    const cap=h*1.22;
    work.disc(x,1,z,r+1.85,2,slate,stone);
    work.disc(x,2.12,z,r+1.97,.28,rock,stone);
    work.disc(x,h*.54,z,r*.765,h*.95,bronze,brass);
    work.put('skirt',x,h*.71,z,2*r,.69*h,2*r,copper,brass,0,0,PI);
    work.disc(x,h*.368,z,.791*r,h*.171,0xe58137,2);
    for(const [v,k] of [[.275,.85],[.473,.86],[.814,.868],[1.045,1.046],[1.202,1.049]]){
      work.disc(x,h*v,z,r*k,.75,coal,wood);
      work.disc(x,h*v+.435,z,r*k+.063,.148,gold,brass);
    }
    work.disc(x,h*1.122,z,.955*r,.124*h,amber,2);
    work.put('skirt',x,h*1.327,z,2.19*r,.214*h,2.19*r,jade);
    work.disc(x,h*1.491,z,.382*r,.174*h,ink,wood);
    work.disc(x,h*1.533,z,.388*r,.055*h,honey,2);
    work.disc(x,h*1.58,z,.443*r,.47,gold,brass);
    work.put('cone',x,h*1.609,z,.89*r,.055*h,.89*r,verdigris);
    for(let i=0;i<10;i++){
      const a=i*PI/5,p=frame(x,z,a);
      work.beam(...p(0,cap,1.098*r),...p(0,h*1.434,.46*r),.172,gold,brass);
      work.beam(...p(0,h*.482,.775*r),...p(0,h*.82,.796*r),.39,bronze,brass);
      work.beam(...p(0,h*.82,.796*r),...p(0,h*1.045,r),.415,bronze,brass);
      work.box(...p(0,h*1.12,.965*r),.535,h*.163,.55,red,wood,a);
    }
    work.near(x,z,d=>{
      for(let i=0;i<10;i++){
        const a=i*PI/5,p=frame(x,z,a);
        d.beam(...p(0,h*1.584,.442*r),...p(0,h*1.638),.1,copper,brass);
        d.beam(...p(0,2.2,.87*r),...p(0,h*.48,.81*r),.465,timber,wood);
        d.beam(...p(0,h*.894,.84*r),...p(0,h*1.023,1.038*r),.245,wine,wood);
        d.box(...p(0,h*1.019,1.037*r),.97,.649,.58,verdigris,wood,a);
        d.put('ember',...p(0,h*1.019,1.071*r),.468,.455,.288,leaf,brass,a);
        const panel=frame(x,z,a+PI/10);
        d.box(...panel(0,h*.654,r*.742),.17,h*.25,.107,copper,brass,a+PI/10);
        for(const v of [.482,.811]){
          const R=(v===.482?.86:.868)*r;
          d.put('bead',...p(0,h*v,R),.282,.29,.282,leaf,brass);
        }
        if(i%2===0){
          const v=r*1.064;
          d.beam(...panel(0,cap-.26,r*.95),...panel(0,cap-.52,v),.13,bronze,brass);
          lantern(d,...panel(0,cap-1.22,v),1.07,fire);
        }
      }
      band(d,x,cap,z,r*1.073,gold);
      band(d,x,h*1.577,z,r*.444,leaf);
      // Large brass gauge facing the channel.
      const a=Math.atan2(-458-x,148-z),p=frame(x,z,a),r0=.792*r;
      d.put('pole',...p(0,.646*h,r0),3.96,.55,3.96,verdigris,brass,a,0,turn);
      d.put('pole',...p(0,.646*h,r0+.32),3.33,.17,3.33,coal,wood,a,0,turn);
      d.ring(...p(0,.646*h,r0+.45),1.69,leaf,brass,a,4);
      for(let j=0;j<12;j++){
        const t=j*PI/6;
        d.box(...p(1.332*sin(t),.646*h+1.332*cos(t),r0+.47),.123,.397,.13,amber,1,a,-t);
      }
      d.beam(...p(-.58,.646*h-.43,r0+.52),...p(.99,.646*h+.762,r0+.52),.142,leaf,brass);
      d.put('bead',...p(0,.646*h,r0+.59),.46,.46,.34,vermilion,brass,a);
    });
  }
  // Cylinders follow the local X direction of the span. The bright fine
  // return runs at a different level, with paired cast collars at the joints.
  const hx=-446.8,hz=125.8,ha=-1.293,hall=frame(hx,hz,ha);
  for(let i=0;i<stills.length;i++){
    const [x,z,,r]=stills[i],[X,Z,,R]=stills[(i+1)%4];
    // The northern run passes on the far side of the freight pier at
    // (-469,124.4). A short branch returns to the centre of the hall.
    const offset=i===0?-4.32:0;
    const {L,a,at}=work.span(x,z+offset,X,Z+offset);
    const start=(i===0?.425:.69)*r,end=L-.69*R,y=i===0?15.55:10.1+i*.52;
    if(i===0){
      const tap=z+offset+(Z-z)*(hx-x)/(X-x);
      work.put('pole',hx,y,(hz+tap)/2,1.07,hz-tap,1.07,copper,brass,0,0,turn);
      work.put('ball',hx,y,tap,1.42,1.42,1.42,gold,brass);
      work.put('ball',hx,y,hz,1.3,1.3,1.3,gold,brass);
    }
    const lines=[[y,0,.586,copper],[y+.84,1.19,.264,verdigris],[y-.63,-1.09,.18,gold]];
    for(const [h,v,radius,c] of lines){
      work.put('pole',...at((start+end)/2,h,v),2*radius,end-start,2*radius,c,brass,a,-turn);
    }
    const n=Math.ceil((end-start)/6);
    for(let j=1;j<n;j++){
      const u=start+(end-start)*j/n;
      work.put('pole',...at(u,y),1.52,.72,1.52,bronze,brass,a,-turn);
    }
    const [mx,,mz]=at((start+end)/2,y);
    work.near(mx,mz,d=>{
      for(let j=1;j<n;j++){
        const u=start+(end-start)*j/n;
        d.beam(...at(u,y-.63,-1.09),...at(u,y+.84,1.19),.23,ink,wood);
        for(const [h,v,radius] of lines){
          for(const s of sides)d.put('pole',...at(u+s*.34,h,v),radius*2.79,.15,radius*2.79,leaf,brass,a,-turn);
          if(v)d.put('pole',...at(u,h,v),radius*2.41,.63,radius*2.41,bronze,brass,a,-turn);
        }
        if(j%2===0){
          d.disc(...at(u,y-.94),.145,.86,bronze,brass);
          lantern(d,...at(u,y-1.76),.8,cream);
        }
      }
    });
  }

  // An open tasting room projects from the north-east still. Its axis
  // faces the arrival on the bridge, between the two front columns.
  work.box(-452.04,quay-.305,126.9,3.68,.56,6.26,timber,wood);
  work.box(hx,quay-.53,hz,9.84,.75,8.73,timber,wood,ha);
  work.box(hx,quay-.088,hz,10,.176,8.85,copper,wood,ha);
  for(const s of sides)for(const q of sides){
    const p=hall(s*3.95,5.65,q*3.49);
    work.disc(...p,.297,11.3,red,wood);
    work.disc(...hall(s*3.95,.92,q*3.49),.5,1.84,slate,stone);
  }
  work.box(hx,11.4,hz,9.89,.46,8.93,wine,wood,ha);
  work.put('roof',hx,11.63,hz,11.64,2.62,10.78,jade,3,ha);
  work.disc(hx,13,hz,.53,5.28,copper,brass);
  work.disc(hx,2.6,hz,2.49,.76,coal,stone);
  work.disc(hx,3.37,hz,1.78,1.09,fire,5);
  work.put('skirt',hx,4.44,hz,4.39,1.72,4.39,bronze,brass,0,0,PI);
  work.disc(hx,5.39,hz,2.27,.28,gold,brass);
  work.disc(hx,5.54,hz,2.055,.06,amber,1);
  work.disc(hx,10.48,hz,2.834,1.49,verdigris,brass);
  work.put('skirt',hx,8.49,hz,5.15,2.89,5.15,copper,brass,0,0,PI);
  work.disc(hx,6.82,hz,.627,.69,gold,brass);
  for(const [h,r] of [[3,2.08],[5.26,2.32],[7.09,1.17],[9.97,2.84],[10.96,2.89]])
    band(work,hx,h,hz,r,honey,1);
  work.near(hx,hz,d=>{
    eaves(d,hx,11.63,hz,11.64,2.62,10.78,ha);
    for(const s of sides){
      d.box(...hall(0,11.02,3.51*s),9.88,.386,.52,red,wood,ha);
      d.box(...hall(0,10.8,3.51*s),9.96,.091,.546,leaf,brass,ha);
      d.box(...hall(4.01*s,10.87),.47,.57,8.78,red,wood,ha);
      for(const q of sides){
        const u=3.95*s,v=3.49*q;
        for(const y of [2.47,2.83,9.96,10.26])d.disc(...hall(u,y,v),.368,.159,gold,brass);
        bracket(d,...hall(u,11.2,v),ha+(q===1?0:PI),1.38);
        const outer=v*1.24;
        d.beam(...hall(u,11.4,outer),...hall(u,10.09,outer),.071,bronze,brass);
        lantern(d,...hall(u,9.44,outer),1.09,cream);
        d.box(...hall(u,8.42,outer),.086,1,.086,vermilion,wood,ha);
      }
      // Side screens stop short of the front, framing the hanging copper bowl.
      for(let i=0;i<3;i++){
        const v=-2.42+i*1.84;
        d.box(...hall(s*4.043,6.44,v),.158,6.8,1.78,wine,wood,ha);
        d.box(...hall(s*4.043,6.66,v),.19,5.27,1.55,i%2?amber:0xe18538,2,ha);
      }
      d.box(...hall(s*4.043,3.07),.49,1.66,7.33,red,wood,ha);
      d.box(...hall(s*4.043,3.94),.6,.124,7.36,gold,brass,ha);
    }
    d.box(...hall(0,6.54,-3.64),7.88,8.6,.22,coal,wood,ha);
    for(let j=-2;j<=2;j++)d.box(...hall(j*1.5,6.56,-3.47),1.31,6.44,.18,0xf49143,2,ha);
    for(let j=0;j<10;j++){
      const a=j*PI/5,p=frame(hx,hz,a);
      d.beam(...p(0,7.11,1.118),...p(0,9.89,2.58),.141,leaf,brass);
      d.beam(...p(0,3.68,1.023),...p(0,5.24,2.19),.128,gold,brass);
      d.box(...p(0,3.39,1.814),.41,.847,.39,bronze,brass,a);
      d.box(...p(0,10.48,2.8),.74,.783,.182,coal,wood,a);
      d.put('ember',...p(0,10.48,2.936),.575,.61,.286,leaf,brass,a);
      d.put('bead',...p(0,5.404,2.254),.148,.148,.148,leaf,brass);
      const q=frame(hx,hz,a+PI/10);
      d.put('ember',...q(0,8.622,1.831),.829,1.678,.22,jade,brass,a+PI/10,0,.476);
      d.put('ember',...q(0,8.622,1.961),.482,.997,.137,leaf,brass,a+PI/10,0,.476);
      if(j%2===0){
        d.beam(...p(0,11.26,3.61),...p(0,9.91,2.57),.217,bronze,brass);
        d.beam(...p(0,9.84,2.743),...p(0,8.006,2.743),.05,leaf,brass);
        lantern(d,...p(0,7.681,2.743),.551,fire);
      }
    }
    for(const [y,r,h,c] of [[2.39,2.56,.16,gold],[2.82,2.431,.14,verdigris],
      [3.82,1.992,.21,coal],[4.91,2.019,.152,verdigris],[6.5,.651,.132,verdigris],
      [7.28,1.262,.19,coal],[9.61,2.524,.253,bronze],[10.073,2.925,.122,gold]])
      d.disc(hx,y,hz,r,h,c,brass);
    for(const y of [5.76,6.13,6.36])d.put('bead',hx,y,hz,.121,.195,.121,honey,1);
    d.halo(...hall(0,5.58,1.8),5.2,0xf66313);
    d.halo(...hall(0,3.43,2.01),4.8,0xf55012);
  });

  // A parked cart, turned slightly towards the visitor. The two tracks of
  // wheels straddle a central fold-down stair on the selling side.
  const cx=-451.35,cz=115.6,ca=-1.14,cart=frame(cx,cz,ca);
  work.box(cx,3.39,cz,7.29,.44,2.74,timber,wood,ca);
  for(const s of sides)work.box(...cart(s*2.15,4.02),2.81,.89,2.43,wine,wood,ca);
  work.box(...cart(0,5.67,-1.136),6.92,2.44,.144,amber,2,ca);
  work.put('roof',cx,6.86,cz,8.62,1.412,4.27,tile,3,ca);
  for(const s of sides)for(const q of sides){
    work.disc(...cart(s*3.248,5.154,q*1.176),.128,3.422,red,wood);
    work.ring(...cart(s*2.442,3.244,q*1.554),.97,timber,wood,ca,11);
  }
  work.near(cx,cz,d=>{
    const block=(u,y,v,w,h,l,c,m=wood)=>d.box(...cart(u,y,v),w,h,l,c,m,ca);
    eaves(d,cx,6.86,cz,8.62,1.412,4.27,ca);
    block(0,6.736,0,7.72,.263,3.43,wine);
    block(0,6.568,1.62,7.735,.094,.181,leaf,brass);
    for(const s of sides){
      block(s*2.219,4.536,0,2.932,.164,2.95,copper);
      block(s*2.219,4.59,1.49,2.99,.059,.073,leaf,brass);
      block(s*2.219,3.776,1.219,2.804,.301,.099,verdigris);
    }
    for(const s of sides){
      const u=s*2.442;
      d.put('pole',...cart(u,3.244),.248,3.722,.248,timber,wood,ca,0,turn);
      for(const q of sides){
        const v=q*1.554;
        d.ring(...cart(u,3.244,v),.874,bronze,wood,ca,10);
        d.ring(...cart(u,3.244,v+q*.126),.924,leaf,brass,ca,3.27);
        d.ring(...cart(u,3.244,v+q*.071),.728,gold,brass,ca,3.46);
        for(let k=0;k<16;k++){
          const a=PI*k/8;
          const pt=(r,off=0)=>cart(u+r*sin(a),3.244+r*cos(a),v+q*off);
          d.beam(...pt(.126),...pt(.879),.078,leaf,brass);
          d.put('bead',...pt(.923,.155),.079,.082,.079,gold,brass);
        }
        d.put('pole',...cart(u,3.244,v),.549,.454,.549,bronze,brass,ca,0,turn);
        d.put('pole',...cart(u,3.244,v+q*.24),.392,.066,.392,leaf,brass,ca,0,turn);
        d.put('ember',...cart(u,3.244,v+q*.305),.265,.265,.226,vermilion,brass,ca);
        bracket(d,...cart(3.248*s,6.757,1.176*q),ca+(q===1?0:PI),.716);
        for(const y of [4.759,6.07])d.disc(...cart(3.248*s,y,1.176*q),.159,.099,gold,brass);
        d.disc(...cart(3.47*s,6.35,1.821*q),.024,.605,gold,brass);
        lantern(d,...cart(3.47*s,5.55,1.821*q),.785,fire);
      }
      block(2*s,5.413,-.49,2.84,.11,1.143,bronze);
      block(2*s,5.443,.087,2.872,.063,.082,leaf,brass);
      for(let k=0;k<4;k++){
        const u=(.96+.627*k)*s;
        jar(d,...cart(u,5.468,-.33),.51+.067*((k+1)%3),[cream,jade,vermilion,verdigris][k]);
        jar(d,...cart(u,4.619,.88),.593+.101*(k%3),[verdigris,leaf,cream,vermilion][k]);
      }
      d.beam(...cart(.728*s,3.619,1.338),...cart(.728*s,2.283,2.752),.12,timber,wood);
      d.beam(...cart(.728*s,4.425,1.338),...cart(.728*s,3.14,2.752),.086,gold,brass);
      block(.728*s,2.741,2.727,.094,.999,.091,red);
      d.put('bead',...cart(.728*s,3.226,2.727),.172,.174,.172,leaf,brass);
      block(.776*s,5.509,1.23,.111,1.848,.116,red);
      d.beam(...cart(3.447,3.571,.851*s),...cart(4.973,3.053,.851*s),.121,bronze,wood);
    }
    for(let j=0;j<5;j++){
      block(0,3.458-j*.26,1.495+j*.282,1.46,.14,.303,copper);
      block(0,3.496-j*.26,1.65+j*.282,1.47,.061,.044,leaf,brass);
    }
    for(let j=-4;j<=4;j++){
      const u=.67*j;
      block(u,6.309,1.514,.657,.423,.078,j%2?vermilion:red);
      block(u,6.123,1.563,.66,.047,.044,leaf,brass);
      d.put('ember',...cart(u,6.096,1.516),.65,.183,.079,vermilion,wood,ca);
    }
    // Enamel trade medallion with a raised 酒 mark, in the existing batches.
    const badge=(u,v)=>cart(u,7.469+v,1.923);
    d.put('pole',...cart(0,7.469,1.815),1.764,.173,1.764,jade,brass,ca,0,turn);
    d.ring(...badge(0,0),.844,leaf,brass,ca,3.66);
    for(const [a,b,c,e] of [[-.52,.446,-.366,.331],[-.581,.151,-.409,.062],
      [-.565,-.402,-.36,-.108],[-.239,.483,.517,.483],[-.184,.248,.433,.248],
      [-.184,.248,-.184,-.429],[.433,.248,.433,-.453],[-.184,-.386,.433,-.386],
      [-.024,.478,-.024,.109],[-.024,.109,-.144,-.059],[.223,.477,.223,.009],
      [.223,.009,.424,.009],[-.182,-.168,.414,-.168]])
      d.beam(...badge(a,b),...badge(c,e),.063,cream,1);
    for(const s of sides)d.beam(...cart(.46*s,6.704,1.369),...cart(.46*s,7.479,1.786),.091,gold,brass);
  });

  // Recessed drinking shops on piles. The street-facing posts carry both
  // the balcony beams and the hanging lanterns, clear of the ramp.
  for(const [x,z,a,w,l,floors] of [[-467,114,turn,10.86,8.67,2],[-467,141,turn,10.86,8.67,1],
    [-467,168,turn,10.86,8.67,1],[-448.24,106.43,0,10.08,6.8,3]]){
    const p=frame(x,z,a);
    const pitch=4.407;
    landing(x,z,a?l:w,a?w:l);
    for(let j=0;j<floors;j++){
      const y=quay+j*pitch,span=w-j*.48,depth=l-j*.37,top=j===floors-1;
      work.box(x,y+1.95,z,span*.825,3.92,depth*.784,wine,wood,a);
      work.box(x,y+1.986,z,span*.834,2.334,depth*.791,j%2?0xff9b42:cream,2,a);
      work.box(x,y+3.73,z,span*.946,.48,depth*.991,red,wood,a);
      work.put('roof',x,y+3.951,z,span*1.106,top?2.227:1.067,depth*1.245,jade,3,a);
      if(j)work.box(x,y-.11,z,span,.23,depth*1.17,timber,wood,a);
      work.near(x,z,d=>{
        const v=depth*.49;
        eaves(d,x,y+3.951,z,span*1.106,top?2.227:1.067,depth*1.245,a);
        for(const u of [-.426,-.142,.142,.426]){
          const t=u*span;
          d.disc(...p(t,y+1.959,v),.186,3.934,red,wood);
          bracket(d,...p(t,y+3.882,v),a,.856);
          for(const dy of [.177,.422,2.99])d.disc(...p(t,y+dy,v),.217,.119,leaf,brass);
          if(j)d.level(...p(t,y,v+.64),.17,1.194,.17,red,wood,a);
        }
        for(let k=-1;k<=1;k++){
          const u=k*span*.284;
          d.beam(...p(u,y+3.717,v+.686),...p(u,y+3.118,v+.686),.048,bronze,brass);
          lantern(d,...p(u,y+2.817,v+.686),k?.569:.744,j%2?cream:fire);
          if(!j){
            d.box(...p(u,y+.534,v+.12),span*.267,1.03,1.18,verdigris,wood,a);
            d.box(...p(u,y+1.085,v+.14),span*.274,.126,1.26,bronze,wood,a);
            d.box(...p(u,y+1.075,v+.783),span*.274,.055,.075,gold,brass,a);
            for(let b=-1;b<=1;b++)jar(d,...p(u+b*.621,y+1.148,v+.331),.551+.121*((b+k+4)%3),
              [cream,vermilion,jade][b+1]);
          }
        }
        if(j){
          for(const h of [.357,1.036])d.box(...p(0,y+h,v+.64),span*.89,.138,.14,h<1?red:gold,wood,a);
          for(let k=-7;k<=7;k++)d.box(...p(k*span*.056,y+.63,v+.64),.09,.81,.09,wine,wood,a);
        }
      });
    }
  }
  work.near(-458,118,d=>{
    festoon(d,-463.18,10.27,109.82,-449.53,12.65,109.29,2.25,9);
    festoon(d,-463.26,10.438,117.98,...hall(-3.95,10.714,3.49),1.324,8);
  });

  // A low laden sampan is tied alongside, below the sightline to the stills.
  const bx=-448.14,bz=138.73,ba=-1.33,boat=frame(bx,bz,ba);
  work.put('skirt',bx,.447,bz,9.4,1.06,2.91,bronze,wood,ba,0,PI);
  work.put('pole',bx,.967,bz,9.471,.16,2.985,timber,wood,ba);
  work.put('pole',bx,1.086,bz,9.316,.095,2.83,copper,wood,ba);
  work.near(bx,bz,d=>{
    for(const s of sides){
      const point=t=>boat(4.644*sin(t),1.261+.39*sin(t)**6,s*1.435*cos(t));
      for(let i=-5;i<5;i++)d.beam(...point(i*PI/10),...point((i+1)*PI/10),.138,gold,brass);
      for(const q of sides)d.disc(...boat(-1.08+q*1.29,1.934,s*1.124),.07,1.731,red,wood);
      for(let k=0;k<4;k++)jar(d,...boat(.887+k*.683,1.136,s*.378),.679+(k%2)*.178,jade);
      d.beam(...boat(s*3.82,1.352,.65),-453.8,quay+.548,s>0?143:133.25,.046,bronze,wood);
    }
    d.put('roof',...boat(-1.08,2.8),3.594,.789,3.31,jade,3,ba);
    eaves(d,...boat(-1.08,2.8),3.594,.789,3.31,ba);
    lantern(d,...boat(-1.08,2.138,1.293),.623,cream);
    d.beam(...boat(1.61,1.643,-.81),...boat(4.974,.176,-2.32),.102,timber,wood);
    const random=d.random(93561);
    for(const [X,Z] of [[-451.31,131.31],[-444.9,145.8],[-451.36,145.43],[-441.6,135.69]]){
      for(let j=0;j<7;j++){
        const a=2.39*j,r=.64+.11*j,w=.36+.54*random();
        d.put('pole',X+r*sin(a),.089+.014*j,Z+r*cos(a),w,.054,w*.88,j%2?0x257361:0x317563,0,a,.089);
      }
      for(let k=0;k<8;k++){
        const a=k*PI/4;
        d.put('bead',X+.18*sin(a),.243,Z+.18*cos(a),.24,.46,.177,k%2?cream:0xff8d77,1,a,0,.91);
      }
      d.halo(X,.29,Z,1.86,0xe88726);
    }
  });
}
