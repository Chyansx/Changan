// Changle's passenger stop occupies the lane between the lamp market and
// the performance basin. The platform shares the existing through street.
const stationPlan=(()=>{
  const path=outerCity.inner,rail=path-5.79,cars=[-6.2,-21.21];
  const transfer=(cars[0]+cars[1])*.5,toe=4.34,lip=.57,rearToe=2*transfer-toe;
  return {path,rail,cars,transfer,toe,lip,rearToe,rearEdge:rearToe-3.2,kerb:path-2.49,paving:.035};
})();

function buildChangleStation(work){
  const {put,box,beam,level,halo,sides,wood,stone,brass,tile,jade,wine,
    timber,gold,red,amber,slate,rock}=work;
  const turn=Math.PI/2;
  const {path,rail,cars,transfer,toe,rearToe,rearEdge}=stationPlan;
  const teal=0x2b7270,scarlet=0xba3023,paper=0xffe5ae;
  function lamp(x,y,z,r){
    put('ball',x,y,z,r,r*1.31,r,paper,4);
    for(const s of sides)put('pole',x,y+s*r*.613,z,r*.63,r*.152,r*.63,gold,brass);
    box(x,y-r*.87,z,.071,r*.47,.071,scarlet,wood);
    halo(x,y,z,r*4.67,0xff8f32);
  }
  // The rails terminate at the apron instead of crossing its sloped edge.
  for(const [a,b] of [[-64,toe],[15.3,42]]){
    const z=(a+b)/2;
    level(rail,0,z,6.07,.14,b-a,timber,wood);
    for(const s of sides){
      level(rail+s*1.55,.14,z,.27,.24,b-a,gold,brass);
      const ranges=s>0&&a<rearEdge?[[a,rearEdge],[rearToe,b]]:[[a,b]];
      for(const [v,V] of ranges)level(rail+s*2.89,.02,(v+V)/2,.48,.24,V-v,rock,stone);
    }
    for(let i=Math.ceil((a+.3)/4);i*4<b-.29;i++)level(rail,.143,i*4,4.79,.13,.58,wine,wood);
  }
  for(const s of sides)level(path+s*2.41,0,-9,.116,.044,64,gold,brass);
  for(const z of [-64,42]){
    level(rail,.12,z,6.48,1.31,.96,slate,stone);
    for(const s of sides)lamp(rail+s*2.36,1.96,z,.85);
  }
  for(const z of cars)stationCoach(work,rail,z);
  level(rail,.677,transfer,1.03,.334,3.108,slate,brass);
  stationGangway(work,rail,transfer);
  stationLanding(work,path,rail);
  stationForecourt(work,path,rail);

  // A covered hall, two bays of the waiting arcade and an open footbridge
  // whose bottom cord rises over the roof of the first carriage.
  const bays=[-34,-24,-14,-4,6,16,26];
  for(const x of [path-9.76,path+4.43,path+12.61]){
    const edge=x===path+12.61;
    for(const z of bays){
      level(x,0,z,1.22,.64,1.29,slate,stone);
      put('pole',x,5.82,z,.85,10.69,.85,red,wood);
      for(const y of [.74,1.15,8.43,10.13])put('pole',x,y,z,1.02,.19,1.02,gold,brass);
      level(x,10.25,z,1.56,1.12,1.64,wine,wood);
      for(const s of sides)beam(x,8.66,z,x,10.79,z+s*1.87,.46,red,wood);
      if(!edge)lamp(x,7.48,z+.97,1.15);
    }
    for(const y of [10.71,11.56]){
      level(x,y,-4,1.59,.59,64,wine,wood);
      level(x,y,-4,1.77,.092,64,gold,brass);
    }
  }
  for(const x of [path-9.74,path+12.7]){
    for(let j=0;j<bays.length-1;j++){
      const z=bays[j]+5;
      level(x,0,z,.45,1.45,9.53,teal,wood);
      level(x,1.47,z,.59,6.17,9.28,0xeea560,2);
      level(x,7.61,z,.54,2.78,9.62,timber,wood);
      for(const y of [1.21,7.52,8.23])level(x,y,z,.68,.17,9.44,gold,brass);
      if(j!==3)level(x+(x<path?.91:-.91),0,z,1.34,.81,7,red,wood);
    }
  }
  for(const z of [-29,-19,-9,1,11,21]){
    if(z<=1){
      box(path+1.5,11.36,z,24,.61,9.83,0x482335,wood);
      for(const i of [-3,0,3])box(path+1.5,10.95,z+i,24,.34,.44,scarlet,wood);
    }
    box(path+8.7,10.58,z,8.39,.45,10.13,wine,wood);
    put('pole',path+5.64,10,z,.11,1.2,.11,gold,brass);
    box(path+5.64,8.43,z,1.12,2.26,1.19,teal,wood);
    for(const y of [7.31,9.52])level(path+5.61,y,z,1.27,.16,1.32,gold,brass);
    lamp(path+5.62,6.48,z,.87);
    for(let i=-1;i<=1;i++){
      const Z=z+i*2.46;
      level(path+4.48,0,Z,.42,1.19,.42,red,wood);
      level(path+4.48,1.19,Z,.52,.14,.52,gold,brass);
    }
    level(path+4.48,.89,z,.39,.216,10.11,red,wood);
  }
  put('roof',path+1.51,12.02,-14,48,7.04,28.89,tile,3,turn);
  put('tile',path+8.6,11.82,16.41,23.85,4.19,11.89,jade,3,turn);
  for(const z of [3.34,9.79]){
    const arc=t=>[path+1.44+11.26*t,9.99-2.37*t*t,z];
    for(let j=-8;j<8;j++){
      const [x,y]=arc(j/8);
      beam(x,y,z,...arc((j+1)/8),.623,wine,wood);
      const Y=10.55;
      level(x,y,z,.29,Y-y,.29,red,wood);
      if(j%2===0){
        level(x,Y,z,.49,1.42,.48,scarlet,wood);
        lamp(x,12.27,z,.66);
      }
    }
    for(const y of [10.37,11.51])box(path+1.44,y,z,22.63,.31,.45,red,wood);
  }
  box(path+1.44,10.43,6.55,23.2,.62,6.31,timber,wood);
  box(path+1.44,10.21,11.37,6.12,2.09,.34,timber,wood);
  for(const s of sides)box(path+1.44+s*1.93,10.43,10.51,.38,.43,1.5,wine,wood);
  work.nameBoard(path+1.44,10.21,11.58,'坊车站',5.92);
  for(const q of [-1,1]){
    const x=path+1.44+q*9.43;
    level(x,10.79,6.61,6.56,5.71,5.68,wine,wood);
    level(x,12.31,6.61,6.67,2.9,5.92,amber,2);
    put('tile',x,16.49,6.59,9.37,3.63,9.61,jade,3);
    for(const s of sides){
      level(x+s*2.87,10.74,9.71,.54,5.81,.56,red,wood);
      lamp(x+s*3.67,15.42,10.02,1.09);
    }
  }
}

// A lower gallery links the two waiting rooms above the footway. The
// independent high crossing still clears both cars on the track to the west.
function stationLanding(work,path,rail){
  const {put,box,beam,halo,sides,wood,brass,red,wine,timber,gold,ink}=work;
  const {sin,cos,PI}=Math,right=path+4.43,left=rail+3.735;
  const mint=0x327675,leaf=0xf7bd6e,elm=0x722423,bronze=0x995c35;
  const Z=-4.06,mid=(left+right)/2,span=right-left;
  // The paving meets both ramp toes flush. A gap even beneath a brass
  // joint lets the foot drop to grade beside the raised wooden kerb.
  const {kerb,paving}=stationPlan;
  const end=path+2.316;
  box((kerb+end)*.5,paving*.5,-6.5,end-kerb,paving,60,0x8e7461,16);
  for(const s of sides){
    box(path+s*2.232,.041,-2,.084,.018,50.902,gold,brass);
    box(path+s*2.126,.041,-2,.022,.016,50.902,elm,wood);
  }
  for(const z of [Z,Z-2.528]){
    put('shaft',left,3.684,z,.344,7.206,.344,red,wood);
    for(const [y,w,h] of [[.213,.488,.426],[.607,.45,.36],[4.439,.437,.28],[6.876,.416,.24]])
      put('collar',left,y,z,w,h,w,wine,brass);
    box(mid,5.401,z,span+.23,.317,.298,elm,wood);
    box(mid,5.637,z,span+.248,.218,.338,red,wood);
    for(let i=0;i<=4;i++){
      const x=left+span*i/4;
      put('filet',x,6.065,z,.177,1.031,.191,red,wood);
      put('collar',x,6.518,z,.205,.161,.203,gold,brass);
      put('finial',x,6.755,z,.193,.348,.193,gold,brass);
    }
    box(mid,6.279,z,span+.187,.129,.155,red,wood);
    box(mid,6.347,z,span+.209,.032,.171,leaf,brass);
    for(const i of [-1,1]){
      const x=mid+i*span*.25;
      const arc=t=>[x+t*span*.25,5.241-.534*t*t,z+.012];
      for(let k=-6;k<6;k++)beam(...arc(k/6),...arc((k+1)/6),.122,red,wood);
      for(const k of [-1,1])beam(x+k*span*.25,4.562,z,x+k*span*.176,5.297,z,.133,elm,wood);
      box(x,5.431,z+.149,span*.483,.229,.043,mint,81);
    }
  }
  box(mid,5.448,Z-1.26,span,.331,2.443,timber,wood);
  for(let j=0;j<8;j++){
    const x=left+span*(j+.5)/8;
    put('bead',x,6.036,Z+.281,.437,.553,.437,0xffdb96,5);
    halo(x,6.036,Z+.33,1.646,0xf59840);
  }
  // The landing turns along the outside of the pedestrian path. Balusters
  // set back into the gallery remain clear of the street below.
  box(right+4,5.414,Z-1.223,8.26,.42,2.829,wine,wood);
  for(const z of [Z,Z-2.528]){
    box(right+3.9,6.223,z,7.98,.161,.17,red,wood);
    for(let i=1;i<=4;i++){
      box(right+i*1.931,5.981,z,.18,1.027,.181,red,wood);
    }
  }
  for(const z of [Z-.11,Z-2.481]){
    beam(right+.11,3.971,z,right+1.917,5.351,z,.29,elm,wood);
    beam(right+7.902,4.119,z,right+6.18,5.352,z,.29,elm,wood);
  }
  // A lit return bay and a passage underneath it. Repeated narrow folding
  // screens stop short of the floor so that the through street stays open.
  box(mid,7.479,-13.95,span+.24,4.466,2.17,timber,wood);
  box(mid,7.643,-12.798,span-.07,2.55,.165,0xffbe77,83);
  for(const y of [5.482,5.937,8.986]){
    box(mid,y,-12.702,span+.331,.224,.521,red,wood);
    box(mid,y+.112,-12.682,span+.393,.042,.602,gold,brass);
  }
  for(let i=-2;i<=2;i++){
    const x=mid+i*span*.25;
    put('shaft',x,7.562,-12.593,.213,4.342,.213,elm,wood);
    if(Math.abs(i)===2)put('shaft',x,2.736,-12.594,.36,5.472,.36,red,wood);
    if(Math.abs(i)<2)put('bead',x,8.387,-12.138,.544,.823,.544,0xffbd65,5);
  }
  put('roof',mid,9.38,-13.803,span+1.275,1.168,4.029,0x193846,3);
  box(left+.71,5.428,Z-7.344,1.588,.344,9.701,timber,wood);
  for(const y of [5.252,6.328]){
    box(left,y,Z-5.535,.172,.167,10.962,red,wood);
    box(left+1.461,y,Z-7.344,.124,.141,9.701,elm,wood);
  }

  // A carved beam runs from the outer column across the rail recess to
  // the wider waiting gallery. Only the rail bay takes a drooping curtain.
  const z=6.268,ax=rail-.099;
  for(const y of [5.699,5.998]){
    box((rail-4+right)/2,y,z,right-rail+4.13,.287,.504,timber,wood);
    box(ax,y-.126,z+.262,7.46,.056,.044,gold,brass);
  }
  put('stationValance',ax,5.672,z+.091,6.947,.934,1,0x1a5863,82);
  put('shaft',rail+3.058,2.954,z,.361,5.815,.361,0x80231f,wood);
  box(rail+3.067,5.41,z,.783,.233,.79,red,wood);
  box(rail+3.067,5.567,z,.939,.146,.942,timber,wood);
  // Stacked destination boards suspended by a through spindle.
  const sx=path+.279,sz=z+.171;
  put('shaft',sx,4.704,sz,.163,2.054,.163,bronze,brass);
  for(const [y,w,h] of [[4.706,1.416,.691],[4.065,1.106,.484]]){
    put('shaft',sx,y,sz,w,h,w,0x992f27,wood);
    for(const t of sides){
      put('shaft',sx,y+t*h*.428,sz,w+.063,.073,w+.063,gold,brass);
      put('shaft',sx,y+t*h*.563,sz,w+.105,.063,w+.105,ink,wood);
    }
  }
  const yaw=-.58;
  box(sx+.675*sin(yaw),4.706,sz+.675*cos(yaw),1.265,.461,.149,timber,wood,yaw);
  work.nameBoard(sx+.755*sin(yaw),4.706,sz+.755*cos(yaw),'长乐坊',1.145,yaw);
  put('finial',sx,3.699,sz,.276,.397,.276,gold,brass,0,PI);

  work.near(mid,Z,d=>{
    for(const y of [4.652,5.303,6.296]){
      d.put('collar',left,y,Z,.441,.111,.441,leaf,brass);
    }
    for(let i=0;i<8;i++){
      const x=left+span*(i+.5)/8;
      d.box(x,6.306,Z+.134,.055,.066,.333,timber,wood);
      for(const s of sides)d.put('collar',x,6.036+s*.253,Z+.281,.226,.068,.22,gold,brass);
      d.put('finial',x,5.68,Z+.281,.087,.217,.087,gold,brass,0,PI);
      for(const s of sides)d.beam(x,6.26,Z,x+s*span/16,5.767,Z,.074,elm,wood);
      d.box(x,5.23,Z-1.269,.134,.182,2.427,red,wood);
      d.box(x,7.606,-12.682,.063,2.554,.07,timber,wood);
    }
    for(let j=-2;j<=2;j++){
      const x=mid+j*span*.25;
      d.box(x,9.223,-12.495,.561,.191,.614,elm,wood);
      d.box(x,9.119,-12.427,.343,.095,.638,gold,brass);
      if(Math.abs(j)<2)d.box(x,8.802,-12.123,.044,.524,.051,gold,brass);
      if(Math.abs(j)<2)d.box(x,9.165,-12.258,.188,.151,.613,timber,wood);
    }
    for(const t of [-1,0,1]){
      const y=5.143+t*.198;
      d.box(mid,y,Z,.488-.093*t,.175,.511,red,wood);
      d.box(mid,y,Z+.263,.294,.064,.082,leaf,brass);
    }
    for(let k=1;k<=6;k++){
      const v=Z-2.45-1.41*k;
      for(const x of [left,left+1.461]){
        d.put('shaft',x,5.787,v,.093,1.104,.093,red,wood);
        d.put('collar',x,6.391,v,.131,.11,.131,gold,brass);
      }
      d.box(left+.71,5.181,v,1.716,.188,.161,elm,wood);
      if(k%2===1){
        d.box(left+1.416,4.814,v,.06,.748,.068,bronze,brass);
        d.put('bead',left+1.416,4.197,v,.457,.621,.457,0xffc27d,5);
        d.put('collar',left+1.416,3.91,v,.212,.082,.212,gold,brass);
      }
    }
    for(const q of sides){
      const u=mid+q*span*.25;
      for(let j=-5;j<5;j++){
        const F=t=>[u+t*span*.25,5.241-.534*t*t,Z+.083];
        d.beam(...F(j/5),...F((j+1)/5),.036,gold,brass);
      }
    }
  });
  work.near(rail,z,d=>{
    for(const x of [ax-3.478,ax,ax+3.478]){
      const y=4.731;
      for(const i of [-1,0,1]){
        const X=x+i*.108,h=y+.044*Math.abs(i);
        d.put('shaft',X,h-.131,z+.137,.019,.322,.019,leaf,brass);
        d.put('bead',X,h-.296,z+.137,.057,.081,.057,gold,brass);
        d.put('frustum',X,h-.433,z+.137,.086,.246,.086,0xe19b46,66);
      }
    }
    for(const v of [.595,.872,4.765,5.131]){
      d.put('collar',rail+3.058,v,z,.451,.105,.451,bronze,brass);
    }
    for(const q of sides){
      d.beam(rail+3.058,4.91,z,rail+3.058+q*.734,5.523,z,.136,red,wood);
      d.box(sx+.516*q,5.36,sz,.061,.651,.085,gold,brass);
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      for(let k=0;k<3;k++)d.box(sx+sin(a)*.556,3.946+.123*k,sz+cos(a)*.556,.196,.046,.022,leaf,brass,a);
    }
  });
  work.near(path,-16,d=>{
    for(const v of [-18,-27]){
      d.box(mid,6.621,v,span+.41,.286,.378,timber,wood);
      d.box(mid,6.467,v,span+.44,.052,.399,gold,brass);
      for(const s of sides){
        const X=mid+s*span*.5;
        d.put('shaft',X,3.266,v,.324,6.512,.324,red,wood);
        d.put('collar',X,.519,v,.481,.331,.481,bronze,brass);
        d.beam(X,5.33,v,X-s*1.036,6.614,v,.189,red,wood);
        d.put('shaft',mid+s*2.167,5.439,v,.043,2.143,.043,gold,brass);
        d.put('bead',mid+s*2.167,4.138,v,.812,.997,.812,0xffc474,5);
        for(const q of sides)d.put('collar',mid+s*2.167,4.138+q*.458,v,.383,.138,.383,bronze,brass);
        d.put('stationValance',mid+s*span*.25,6.502,v+.054,span*.5,.786,1.1,0x2c6773,82);
      }
    }
  });
  // Tall translucent screens: each medallion belongs to one bay.
  for(const v of [-9,1,11]){
    const wall=path-9.434;
    work.near(wall,v,d=>{
      for(const t of [-1,0,1]){
        const q=v+2.946*t;
        d.box(wall,4.463,q,.124,5.907,2.88,0xffcc9e,83);
        for(const r of [.764,.677])d.put('milled',wall+.077,4.3,q,r*2,r*2,.75,bronze,brass,PI/2);
        d.put('milled',wall+.079,4.209,q,.581,.919,.73,gold,brass,PI/2);
        d.put('ember',wall+.088,4.711,q,.24,.411,.082,red,wood,PI/2);
        d.box(wall+.079,2.513,q,.083,2.089,.049,timber,wood);
        d.box(wall+.079,6.281,q,.083,2.478,.049,timber,wood);
        for(const n of sides){
          d.box(wall+.079,2.234,q+n*.112,.079,1.506,.026,bronze,brass);
          d.box(wall+.079,6.659,q+n*.112,.079,1.631,.026,bronze,brass);
          d.beam(wall+.08,2.963,q+n*.112,wall+.08,3.161,q,.029,bronze,brass);
          d.beam(wall+.08,5.846,q+n*.112,wall+.08,5.633,q,.029,bronze,brass);
        }
        for(const n of [-5,-4,4,5])d.box(wall+.083,4.461,q+n*.238,.073,5.946,.057,timber,wood);
      }
    });
  }
}
