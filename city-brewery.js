// The walk comes up the north ramp onto the long quay. Keep its centre
// level and put the shop counters, cart and tasting hall on the shoulders.
function buildBrewery(work){
  const {sides,stone,wood,brass,timber,wine,red,slate,gold,jade,tile,ink,light}=work;
  const {PI,sin,cos}=Math,turn=PI/2;
  const copper=0xb76538,bronze=0x80402b,leaf=0xf4b95b,verdigris=0x277174,
    fire=0xff7826,cream=0xffdfa4;
  const quay=2.22;
  const stock=breweryStock(work);
  const {frame,lamp:lantern}=stock;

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
    return {east:x+w*.5};
  }
  landing(-458,129.775,9,57.55);
  const northQuay=landing(-450,115.75,7,11.5);
  for(const z of [112,123,134,145,155])for(const s of sides){
    work.disc(-458+s*3.83,.58,z,.454,1.16,timber,wood);
    work.disc(-458+s*3.83,.863,z,.562,.182,copper,brass);
  }
  // Both arms of the pier face existing houses. Turn the stairs along
  // the narrow streets instead of running them into the shop walls.
  const west=-490.69,south=212.68;
  winePier(work,-492,154,-462.5,154,quay,[[-1,west+492,3.31]]);
  winePier(work,-458,158.55,-458,214.585,quay,[[1,168-158.55,12.45],[-1,south-158.55,3.71]]);
  work.bankStair(west,143.62,west,149.56,0,2.219,2.44,12);
  work.bankStair(-448.134,south,-453.556,south,0,2.219,3,12);
  work.near(-491.76,154,d=>dockRail(d,-491.76,149.56,-491.76,158.199,quay,3,false,true,true));
  function rail(x,z,X,Z,startLamp=true){
    const {bar,L,at}=work.span(x,z,X,Z);
    const n=Math.ceil(L/3.25);
    bar(quay+.12,.41,.24,ink,stone);
    bar(quay+1.02,.2,.145,red,wood);
    bar(quay+1.11,.176,.052,gold,brass);
    for(let i=0;i<=n;i++)work.box(...at(L*i/n,quay+.69),.225,1.29,.225,wine,wood);
    work.near((x+X)/2,(z+Z)/2,d=>dockRail(d,x,z,X,Z,quay,n,startLamp));
  }
  for(const [x,a,b] of [[-462.2,101,108],[-462.2,120,135],[-462.2,147,149.5],
    [-453.8,101,109],[-446.76,110.4,121]])rail(x,a,x,b);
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

  wineBridge(work,stock);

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

  wineShops(work,stock,landing,northQuay);
  work.near(-458,118,d=>{
    festoon(d,-463.18,10.27,109.82,-449.53,12.65,109.29,2.25,9);
    festoon(d,-463.26,10.438,117.98,...hall(-3.95,10.714,3.49),1.324,8);
  });

  wineSampan(work,stock,quay,rail);
}
