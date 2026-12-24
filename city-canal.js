// Keep the two tall waterfronts and covered crossings of the old canal.
// At an intersection only one floor and one handrail own the threshold.
function canalBerth({bank,z}){
  const {centre,quay,walk,bridges}=eastCanal;
  const side=Math.sign(bank-centre),outer=z<bridges[1];
  const start=bank-side*(outer?eastCanal.width*.5:2.85);
  return {side,start,level:outer?quay:walk,post:start-side*.4};
}

// The long channel's covered launches had a swept jade roof. Reuse the
// four cabin posts on the working boat, with clear space down its centre.
function canalRoof(k,x,z){
  const {box,put,beam,wood,brass,bronze,gold,jade,sides,near}=k;
  const beamEnd=0x45252a,lacquer=0x792922;
  box(x,3.642,z,7.83,.146,4.29,beamEnd,wood);
  put('roof',x,3.729,z,8.996,1.956,5.875,jade,3);
  box(x,5.67,z,5.453,.163,.214,lacquer,wood);
  box(x,5.775,z,5.517,.068,.228,bronze,brass);
  for(const s of sides){
    put('finial',x+2.659*s,5.984,z,.28,.563,.28,gold,brass);
    box(x,3.675,z+s*2.109,7.889,.105,.187,bronze,brass);
    for(const t of sides){
      const u=x+3.18*s,v=z+t*1.693;
      beam(x+s*2.368,3.13,z+t*1.33,u,3.596,v,.124,lacquer,wood);
      k.lantern(u,2.833,v,.548,.379,0xffae4a);
    }
  }
  near(x,z,d=>{
    for(let i=-11;i<=11;i++){
      d.box(x+i*.345,3.531,z,.115,.105,5.007,lacquer,wood);
      for(const s of sides)d.box(x+i*.345,3.527,z+s*2.49,.11,.109,.053,gold,brass);
    }
    for(const s of sides)for(const t of sides){
      const corner=f=>[x+s*(2.608+1.89*f),3.741+1.956*((1-f)**2+.32*f**3),z+t*f*2.937];
      for(let j=0;j<8;j++)d.beam(...corner(j/8),...corner((j+1)/8),.113,bronze,brass);
      d.put('spire',...corner(1),.121,.544,.121,gold,brass);
      d.box(x+2.368*s,3.286,z+t*1.332,.391,.126,.424,lacquer,wood);
      d.box(x+2.368*s,3.191,z+t*1.332,.275,.067,.281,bronze,brass);
    }
  });
}

function buildCanalWalks(work){
  const {banks,centre,deck,walk,quay,boats,covers,bridges,side,width}=eastCanal;
  const {put,box,near,wood,stone,brass,sides,jade}=work;
  const {rail,steps,light,lacquer,beamEnd,gilt,bronze,ash,slate,board}=waterfrontJoinery(work);
  const {ceil}=Math;
  const [middle,south]=covers,[lock,street]=bridges;
  function lamp(x,y,z){
    passageLantern(work,x,y,z,.604,0xffb561,bronze);
    box(x,y+.744,z,.055,.563,.055,bronze,brass);
  }
  function covered(x,z,X,Z,h,w,gaps){
    const {at,L,a,bar}=work.span(x,z,X,Z);
    const apron=w*.417,n=ceil(L/20),count=3*n,d=L/count;
    work.gallery(x,z,X,Z,h-.56,w,jade,gaps,lamp);
    // The masonry stops just under the woodwork. Through-piers below
    // each red post carry the corridor and its projecting balconies.
    bar(h-.582,w+.15,.192,beamEnd,wood);
    for(const s of sides){
      const v=s*apron;
      const omitted=work.railBays(L,s,gaps,(p,q)=>{
        bar(h+.124,.235,.237,lacquer,wood,v,p,q);
        bar(h+.289,.131,.09,bronze,brass,v,p,q);
      });
      for(let i=0;i<=count;i++){
        const u=i*d;
        if(omitted(u))continue;
        put('pole',...at(u,(h-.747)*.5,v),.67,h-.341,.67,slate,stone);
        box(...at(u,h-.716,v),.967,.358,.814,ash,stone,a);
        box(...at(u,h+.109,v),.575,.234,.566,beamEnd,wood,a);
      }
      for(const [side,u,width] of gaps)if(s===side){
        for(const t of sides){
          const edge=u+t*(width*.5-.192);
          box(...at(edge,h+1.765,v),.263,3.53,.263,lacquer,wood,a);
          box(...at(edge,h+.186,v),.364,.392,.364,ash,stone,a);
          box(...at(edge,h+.417,v),.361,.08,.367,bronze,brass,a);
        }
      }
      bar(h+.012,.151,.029,beamEnd,wood,v*.831);
      bar(h+.017,.035,.039,gilt,brass,v*.773);
      bar(h+4.088,.197,.122,beamEnd,wood,s*w*.641);
    }
    for(let i=0;i<n;i++){
      const u=(i+.5)*L/n;
      box(...at(u,h+6.236),.593*L/n,.246,.236,beamEnd,wood,a);
      for(const s of sides)put('spire',...at(u+s*.288*L/n,h+6.517),.263,.724,.263,bronze,brass,a);
    }
    // Short cells let the far end of the street drop its rafter ends
    // without dropping a column, rail or other load-bearing surface.
    for(let i=0;i<count;i++){
      const u=i*d;
      const [px,,pz]=at(u+d*.5);
      near(px,pz,b=>{
        b.box(...at(u,h+3.51),.242,.239,w+.58,lacquer,wood,a);
        b.box(...at(u,h+3.375),.265,.048,w+.51,gilt,brass,a);
        b.box(...at(u+d*.5,h+3.49),.214,.21,w+.36,lacquer,wood,a);
        for(const s of sides){
          const v=s*apron;
          b.box(...at(u+d*.5,h+3.629,v*.63),d+.016,.119,.148,beamEnd,wood,a);
          b.beam(...at(u,h+2.932,v),...at(u,h+3.495,v*.683),.197,lacquer,wood);
          for(const [y,width,c,m] of [[2.946,.547,bronze,brass],[3.098,.653,lacquer,wood],
            [3.234,.944,beamEnd,wood],[3.336,1.239,bronze,brass]])
            b.box(...at(u,h+y,v),width,.123,width*.84,c,m,a);
          for(let k=0;k<10;k++)
            b.box(...at(u+(k+.5)*d/10,h+3.981,s*w*.564),.17,.161,w*.183,beamEnd,wood,a);
        }
        for(let j=1;j<=6;j++){
          b.box(...at(u+(j-.5)*d/6,h+.004),.033,.012,w*.686,slate,stone,a);
          b.box(...at(u+(j-.5)*d/6,h+.012),.027,.018,.098,bronze,brass,a);
        }
      });
    }
  }
  for(const x of banks){
    const outer=lock+4.1,inner=street-4.1,end=street+4.1;
    const gaps=(from,to)=>boats.filter(b=>b.bank===x&&b.z>from&&b.z<to)
      .map(b=>[canalBerth(b).side,b.z-from,2.99]);
    work.deck(x,outer,x,inner,width,quay-.005,lacquer,false,gaps(outer,inner));
    for(const Z of [outer+4,inner-4])light(x+Math.sign(x-centre)*(width*.5-.29),quay+1.691,Z);
    steps(x,walk,-76,x,quay,end,4.55,3);
    for(const [from,to] of [[-76,middle-3.215],[middle+3.215,south-3.215]]){
      covered(x,from,x,to,walk,5.7,gaps(from,to));
    }
    for(const z of [-56,21])tower(x,z);
  }
  function tower(x,z){
    work.building(x,4.3,z,13.3,12,3,0,jade,work.red,work.light);
    // Project the shop over the canal on real trestles. The coffered
    // soffit leaves more than two metres over the footway and brow.
    for(const s of sides){
      const v=z+4.96*s;
      box(x,4.109,v,12.418,.311,.404,beamEnd,wood);
      box(x,3.935,v,12.527,.055,.423,bronze,brass);
      for(const t of sides){
        const u=x+5.351*t;
        put('pole',u,1.986,v,.465,4.281,.465,lacquer,wood);
        put('pole',u,.752,v,.693,1.842,.693,slate,stone);
        for(const h of [1.614,1.78,3.073,3.238])put('pole',u,h,v,.547,.088,.547,bronze,brass);
        work.beam(u,3.066,v,u-.809*t,3.982,v,.183,beamEnd,wood);
        box(u,3.847,v,.915,.215,.642,lacquer,wood);
      }
    }
    near(x,z,d=>{
      for(let i=-3;i<=3;i++){
        const v=z+i*1.467;
        d.box(x,4.165,v,11.687,.206,.173,lacquer,wood);
        d.box(x,4.046,v,11.723,.039,.196,bronze,brass);
      }
      for(let i=-4;i<=4;i++){
        const u=x+i*1.419;
        d.box(u,4.122,z,.152,.257,11.653,beamEnd,wood);
        d.box(u,3.977,z,.181,.044,11.679,bronze,brass);
        if(i===4)break;
        for(let j=-3;j<=2;j++){
          const v=z+(j+.5)*1.467,c=u+1.419*.5;
          d.box(c,4.244,v,1.241,.077,1.287,(i+j)%2?0x3d2224:0x233238,wood);
          d.put('honey',c,4.168,v,.434,.095,.434,bronze,brass);
          d.put('skirt',c,4.068,v,.28,.134,.28,beamEnd,wood);
          d.put('bead',c,3.993,v,.176,.12,.176,gilt,brass);
        }
      }
    });
  }
  for(const z of covers){
    const gaps=banks.map(x=>[-1,x-401,5.314]);
    if(z===middle)gaps.push(...banks.map(x=>[1,x-401,5.314]));
    else gaps.push([1,centre-401,5.683]);
    covered(401,z,444,z,deck,6.43,gaps);
    steps(401,deck,z,396.52,0,z,4.54,10);
    steps(444,deck,z,448.48,0,z,4.54,10);
  }
  // Come off the old south street at grade. The last riser is on dry
  // land. There is water under the planks all the way up to the bridge.
  const end=south+3.215,foot=53.61,n=34,pitch=(foot-end)/n;
  steps(centre,deck,foot,centre,0,58.25,5.64,10);
  box(centre,deck-.372,(foot+end)*.5,5.62,.638,foot-end,beamEnd,wood);
  for(let i=0;i<n;i++)box(centre,deck-.027,end+pitch*(i+.5),5.64,.054,pitch-.009,board[i%5],wood);
  for(const s of sides){
    const x=centre+s*2.68;
    rail(x,deck,end,x,deck,foot,4);
    for(const z of [foot,end,(foot+end)*.5]){
      put('pole',x,.569,z,.502,1.528,.502,slate,stone);
      if(z!==end)light(x,deck+1.69,z);
    }
  }
  for(const [i,b] of boats.entries()){
    const {level,start,post}=canalBerth(b);
    wardFerry(work,centre,b.z,i,level,start,post,true,b.roof?canalRoof:null);
  }
  wardFerry(work,side.x,side.z,4,0,side.start,side.start+.4);
}
