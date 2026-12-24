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
  const {rail,steps,light,covered,lacquer,beamEnd,gilt,bronze,slate,board}=waterfrontJoinery(work);
  const [middle,south]=covers,[lock,street]=bridges;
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
