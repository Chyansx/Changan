// The walk comes up the north ramp onto the long quay. Keep its centre
// level and put the shop counters, cart and tasting hall on the shoulders.
function buildBrewery(work){
  const {sides,stone,wood,brass,timber,wine,red,slate,rock,gold,jade,tile,ink,light}=work;
  const {PI,sin,cos}=Math,turn=PI/2;
  const copper=0xb76538,bronze=0x80402b,leaf=0xf4b95b,verdigris=0x277174,
    vermilion=0xc43b24,fire=0xff7826,cream=0xffdfa4;
  const quay=2.22;
  const stock=breweryStock(work);
  const {frame,jar,lamp:lantern,eaves,bracket}=stock;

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
    work.box(x,quay-.113,z,w,.226,l,0x7a6e69,16);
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
  function rail(x,z,X,Z,startLamp=true){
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
        if(i===0&&startLamp||i===n){
          d.disc(...at(u,quay+1.59),.243,.63,cream,5);
          d.put('cone',...at(u,quay+2),.74,.31,.74,jade);
          d.halo(...at(u,quay+1.65),2.6,0xec7021);
        }else d.put('finial',...at(u,quay+1.514),.246,.478,.246,leaf,brass);
        if(i===n)continue;
        for(let j=1;j<4;j++)d.box(...at(u+L*j/(4*n),quay+.74),.083,.515,.083,red,wood);
      }
    });
  }
  for(const [x,a,b] of [[-462.2,101,108],[-462.2,120,135],[-462.2,147,149.5],
    [-453.8,101,109],[-446.76,110.4,121]])rail(x,a,x,b);
  rail(-453.8,131.47,-453.8,149.5,false);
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
  // The freight line passes above the north-west cap and comes within
  // 13.17 m of the south-east axis at the outer edge of the upper gallery.
  const stills=[[-480,125,15.6,7.8],[-429,123,24,12.1],[-419,187,29.4,11.04],[-482,190,27,10]];
  buildDistillery(work,stock,stills);
  // Cylinders follow the local X direction of the span. The bright fine
  // return runs at a different level, with paired cast collars at the joints.
  const hx=-446.8,hz=125.8,ha=-1.293,hall=frame(hx,hz,ha);
  for(let i=0;i<stills.length;i++){
    const [x,z,,r]=stills[i],[X,Z,,R]=stills[(i+1)%4];
    // The northern run passes on the far side of the freight pier at
    // (-469,124.4). A short branch returns to the centre of the hall.
    const offset=i===0?-4.32:0;
    const {L,a,at}=work.span(x,z+offset,X,Z+offset);
    const start=(i===0?.271:.626)*r,end=L-.546*R,y=i===0?15.55:10.1+i*.52;
    if(i===0){
      const tap=z+offset+(Z-z)*(hx-x)/(X-x);
      const arc=1.498,len=hz-tap-arc;
      work.put('pipeEnd',hx,y,tap+len*.5,1.07,len,1.07,copper,brass,0,0,turn);
      work.put('conduitBend',hx,y,hz-arc,arc,arc,arc,copper,brass,-turn,0,PI);
      work.put('ball',hx,y,tap,1.537,1.534,1.537,bronze,brass);
      work.near(hx,hz,d=>{
        for(const v of [tap+.743,hz-arc-.123]){
          d.put('collar',hx,y,v,1.415,.355,1.415,bronze,brass,0,0,turn);
          for(const k of sides)d.put('pipeEnd',hx,y,v+k*.18,1.468,.123,1.468,gold,brass,0,0,turn);
        }
        d.put('collar',hx,y-arc,hz,1.412,.456,1.412,bronze,brass);
        d.put('socket',hx,14.06,hz,1.971,.537,1.971,verdigris,brass);
      });
    }
    const lines=[[y,0,.586,copper],[y+.84,1.19,.264,verdigris],[y-.63,-1.09,.18,gold]];
    for(const [h,v,radius,c] of lines){
      work.put('pipeEnd',...at((start+end)/2,h,v),2*radius,end-start,2*radius,c,brass,a,-turn);
    }
    const n=Math.ceil((end-start)/6);
    for(let j=1;j<n;j++){
      const u=start+(end-start)*j/n;
      work.put('pipeEnd',...at(u,y),1.52,.72,1.52,bronze,brass,a,-turn);
    }
    const [mx,,mz]=at((start+end)/2,y);
    work.near(mx,mz,d=>{
      for(let j=1;j<n;j++){
        const u=start+(end-start)*j/n;
        for(const s of sides){
          d.beam(...at(u+s*.269,y-.63,-1.09),...at(u+s*.269,y+.84,1.19),.114,ink,wood);
          d.beam(...at(u+s*.396,y-.679,-1.209),...at(u+s*.396,y+.919,1.294),.073,bronze,brass);
        }
        if(j===Math.floor(n/2))pipeWheel(d,at,u,y,a,i%2?1:-1);
        for(const [h,v,radius] of lines){
          for(const s of sides)d.put('pipeEnd',...at(u+s*.34,h,v),radius*2.79,.15,radius*2.79,leaf,brass,a,-turn);
          if(v)d.put('pipeEnd',...at(u,h,v),radius*2.41,.63,radius*2.41,bronze,brass,a,-turn);
        }
        if(j%2===0){
          d.disc(...at(u,y-.94),.145,.86,bronze,brass);
          lantern(d,...at(u,y-1.76),.8,cream);
        }else{
          for(let k=0;k<10;k++){
            const t=k*PI/5;
            d.put('octBase',...at(u,y+.758*cos(t),.758*sin(t)),.139,.91,.139,bronze,brass,a,-turn);
          }
        }
      }
    });
  }

  breweryHall(work,stock,hx,hz,ha);
  breweryCart(work,stock);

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
              [cream,vermilion,jade][b+1],a,b+1);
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
      for(let k=0;k<4;k++)jar(d,...boat(.887+k*.683,1.136,s*.378),.679+(k%2)*.178,jade,ba,k%3);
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
