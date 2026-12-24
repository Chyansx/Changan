// Changle's passenger stop occupies the lane between the lamp market and
// the performance basin. The platform shares the existing through street.
const stationPlan=(()=>{
  const path=outerCity.inner,rail=path-5.79,cars=[-6.2,-21.21];
  const transfer=(cars[0]+cars[1])*.5,toe=4.34,lip=.57,rearToe=2*transfer-toe;
  // The two stair centres lie between the existing posts on the lamp
  // gallery and the open crossing. Both stay east of the through street.
  const lower=path+4.43+1.931*2.5,upper=path+1.44+11.26*3/8;
  return {path,rail,cars,transfer,toe,lip,rearToe,rearEdge:rearToe-3.2,kerb:path-2.49,paving:.035,
    lower,upper,foot:-15.11,landing:-6.655,turn:-3.89,head:3.427,first:5.624,top:10.74,
    gates:[-16.6,11],corridor:-5.31,bridge:6.55};
})();

function buildChangleStation(work){
  const {put,box,beam,level,halo,sides,wood,stone,brass,tile,jade,wine,
    timber,gold,red,amber,slate,rock}=work;
  const turn=Math.PI/2;
  const {path,rail,cars,transfer,toe,rearToe,rearEdge,lower,upper,foot,landing,head,first,top,gates}=stationPlan;
  const teal=0x2b7270,scarlet=0xba3023,paper=0xffe5ae;
  function lamp(x,y,z,r){
    put('ball',x,y,z,r,r*1.31,r,paper,4);
    for(const s of sides)put('pole',x,y+s*r*.613,z,r*.63,r*.152,r*.63,gold,brass);
    box(x,y-r*.87,z,.071,r*.47,.071,scarlet,wood);
    halo(x,y,z,r*4.67,0xff8f32);
  }
  // Both roofs end beside the open bridge. The fascia follows the
  // same lifted corners as the tiled hip, down to a closed soffit.
  work.patch('stationFascia',20,1,(u,t)=>[u-.5,-.033*(1-t)+t*.32*Math.abs(u*2-1)**5,0,u,t]);
  work.patch('stationFillet',20,1,(u,t)=>[u-.5,.32*Math.abs(u*2-1)**5-.021+t*.014,0,u,t]);
  function roof(x,y,z,w,h,d,c,rot=0){
    put('roof',x,y,z,rot?d:w,h,rot?w:d,c,3,rot);
    box(x,y-.116,z,w,.238,d,timber,wood);
    for(const q of sides){
      put('stationFascia',x,y,z+q*d*.5,w,h,1,wine,wood,q>0?0:Math.PI);
      put('stationFascia',x+q*w*.5,y,z,d,h,1,wine,wood,q*turn);
      put('stationFillet',x,y,z+q*(d*.5+.009),w,h,1,gold,brass,q>0?0:Math.PI);
      put('stationFillet',x+q*(w*.5+.009),y,z,d,h,1,gold,brass,q*turn);
      box(x,y-.181,z+q*d*.5,w+.067,.043,.064,0xae713b,brass);
      box(x+q*w*.5,y-.181,z,.064,.043,d+.067,0xae713b,brass);
      for(const s of sides){
        const X=x+q*w*.5,Z=z+s*d*.5;
        put('pole',X,y+.133*h,Z,.1,.361*h,.1,timber,wood);
        put('collar',X,y+.286*h,Z,.144,.114,.144,gold,brass);
        put('finial',X,y+.322*h+.07,Z,.141,.28,.141,gold,brass);
        for(let i=1;i<=3;i++){
          const t=.5-.043*i,H=h*.32*(2*t)**5;
          box(x+w*q*t,y+.423*H,Z,.064,H*.905,.057,0x335052,wood);
          box(X,y+.423*H,z+d*s*t,.057,H*.905,.064,0x335052,wood);
        }
      }
    }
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
  work.timberFlight(lower,foot,lower,landing,0,first,2.075,28);
  work.timberFlight(upper,stationPlan.turn,upper,head,first,top,2.213,26);

  // A covered hall, two bays of the waiting arcade and an open footbridge
  // whose bottom cord rises over the roof of the first carriage.
  const bays=[-34,-24,-14,-4,6,16,26];
  for(const x of [path-9.76,path+4.43,path+12.61]){
    const edge=x===path+12.61,inside=x===path+4.43;
    for(const z of bays){
      const pier=inside&&z===6;
      level(x,0,z,1.22,.64,1.29,slate,stone);
      const length=pier?9.616:10.69;
      put('pole',x,.475+length*.5,z,.85,length,.85,red,wood);
      for(const y of [.74,1.15,8.43,10.13])put('pole',x,y,z,1.02,.19,1.02,gold,brass);
      level(x,pier?9.139:10.25,z,1.56,1.12,1.64,wine,wood);
      for(const s of sides)beam(x,8.66,z,x,pier?10.033:10.79,z+s*1.87,.46,red,wood);
      if(!edge){
        const lx=inside&&z===-4?x-.591:x;
        beam(x,8.429,z,lx,8.683,z+.97,.121,timber,wood);
        box((lx+x)*.5,8.683,z+.97,Math.abs(lx-x)+.159,.139,.169,timber,wood);
        put('pole',lx,8.412,z+.97,.067,.624,.067,gold,brass);
        lamp(lx,7.48,z+.97,1.15);
      }
    }
    // At the middle post the longitudinal purlins bear on two headers
    // below the bridge. They must not run across the bridge floor.
    const spans=inside?[[-36,-.79],[10.28,28]]:[[-36,28]];
    for(const [a,b] of spans)for(const y of [10.71,11.56]){
      level(x,y,(a+b)*.5,1.59,y>11?.231:.59,b-a,wine,wood);
      level(x,y,(a+b)*.5,1.77,.092,b-a,gold,brass);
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
    if(z<1){
      box(path+1.5,11.36,z,24,.61,9.83,0x482335,wood);
      for(const i of [-3,0,3])box(path+1.5,10.95,z+i,24,.34,.44,scarlet,wood);
    }
    // Turn the ceiling around the stair well instead of burying the
    // upper flight and lanterns in a continuous roof.
    if(z===1){
      for(const [a,b] of [[path-10.5,upper-1.58],[upper+1.58,path+13.5]]){
        box((a+b)*.5,11.36,-1.094,b-a,.61,5.697,0x482335,wood);
        for(const v of [-2,1.454])box((a+b)*.5,10.95,v,b-a,.34,.44,scarlet,wood);
      }
      box(upper,11.36,-2.417,3.16,.61,3.1,timber,wood);
      box(upper,10.95,-1.053,3.182,.342,.39,scarlet,wood);
    }else{
      const a=z===11?10.19:z-5.065,b=z+5.065;
      box(path+8.7,10.58,(a+b)*.5,8.39,.45,b-a,wine,wood);
    }
    const lx=z===1?path+9.559:path+5.64;
    put('pole',lx,10,z,.11,1.2,.11,gold,brass);
    box(lx,8.43,z,1.12,2.26,1.19,teal,wood);
    for(const y of [7.31,9.52])level(lx,y,z,1.27,.16,1.32,gold,brass);
    lamp(lx,6.48,z,.87);
    const gap=gates.find(v=>Math.abs(v-z)<5);
    const ranges=gap?[[z-5,gap-1.27],[gap+1.27,z+5]]:[[z-5,z+5]];
    for(const [a,b] of ranges)level(path+4.48,.89,(a+b)*.5,.39,.216,b-a+.01,red,wood);
    const positions=[z-2.46,z,z+2.46].filter(v=>!gap||Math.abs(v-gap)>1.853);
    if(gap)positions.push(gap-1.27,gap+1.27);
    for(const Z of positions){
      level(path+4.48,0,Z,.42,1.19,.42,red,wood);
      level(path+4.48,1.19,Z,.52,.14,.52,gold,brass);
      if(gap&&Math.abs(Z-gap)<1.5){
        const x=path+4.48;
        lamp(x,1.715,Z,.551);
        put('filet',x,2.121,Z,.719,.093,.719,jade,wood);
        put('roof',x,2.161,Z,.758,.297,.768,tile,3);
        put('finial',x,2.485,Z,.162,.241,.162,gold,brass);
      }
    }
  }
  roof(path+1.51,12.192,-18,28.89,7.04,40,tile,turn);
  box(path+1.51,11.79,-17.34,24.082,.342,37.43,wine,wood);
  roof(path+8.6,11.82,19.41,11.89,4.19,17.85,jade,turn);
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
    const ext=path+1.44;
    for(const y of [10.37,11.51]){
      const spans=z<6&&y>11?[[ext-11.315,upper-1.4075],[upper+1.4075,ext+11.315]]:[[ext-11.315,ext+11.315]];
      for(const [a,b] of spans)box((a+b)*.5,y,z,b-a,.31,.45,red,wood);
    }
  }
  box(path+1.44,10.43,6.55,23.2,.62,6.31,timber,wood);
  box(path+1.44,10.21,11.37,6.12,2.09,.34,timber,wood);
  for(const s of sides)box(path+1.44+s*1.93,10.43,10.51,.38,.43,1.5,wine,wood);
  work.nameBoard(path+1.44,10.21,11.58,'坊车站',5.92);
  for(const q of [-1,1]){
    const x=path+1.44+q*9.43;
    level(x,10.716,6.61,6.56,5.784,5.68,wine,wood);
    level(x,12.31,6.61,6.67,2.9,5.92,amber,2);
    roof(x,16.49,6.59,9.37,3.63,9.61,jade);
    for(const s of sides){
      level(x+s*2.87,10.74,9.71,.54,5.81,.56,red,wood);
      lamp(x+s*3.67,15.42,10.02,1.09);
    }
  }
  stationBridgeJoinery(work,path+1.44);
}

// The bridge is seen at eye height from the new stair. Keep the
// original lantern rhythm with the stair opening between two posts.
function stationBridgeJoinery(work,x){
  const {upper,top,bridge:z}=stationPlan;
  const {put,box,beam,sides,wood,brass,red,timber,wine,jade}=work;
  const bronze=0xac733f,leaf=0xd9a65a,green=0x27514e;
  for(const q of sides){
    const end=x+q*9.43,face=end-q*3.332;
    box(end,20.139,6.59,5.618,.197,.254,green,wood);
    for(const t of sides){
      box(end,16.377,6.59+t*3.326,7.242,.256,.394,red,wood);
      box(end+q*2.801*t,20.294,6.59,.109,.406,.118,bronze,brass);
    }
    for(const y of [11.126,12.192,15.261,16.137]){
      box(face,y,z,.322,.197,6.282,timber,wood);
      box(face-q*.161,y+.041,z,.066,.036,6.294,bronze,brass);
    }
    box(face,15.719,z,5.692,.563,.234,jade,81,Math.PI/2);
    for(const t of [-3,-1,1,3]){
      const v=z+t*.966;
      put('pole',face-q*.031,13.497,v,.236,5.631,.236,red,wood);
      for(const y of [11.037,12.312,15.113])put('collar',face-q*.031,y,v,.292,.143,.292,bronze,brass);
      box(face-q*.184,15.962,v,1.053,.228,.231,wine,wood);
      beam(face,15.233,v,face-q*.641,16.094,v,.16,red,wood);
    }
  }
  work.near(x,z,d=>{
    // Staggered decking between two narrow brass wear strips.
    for(let j=-17;j<=17;j++){
      const X=x+j*.344;
      d.box(X,top+.004,z,.336,.023,6.229,j%3?0x5f382d:0x54312d,wood);
    }
    for(const q of sides){
      const Z=q<0?3.34:9.79;
      for(const [v,w] of [[1.827,.053],[1.96,.016]])d.box(x,top+.019,z+q*v,12.021,.014,w,bronze,brass);
      for(let j=-2;j<=2;j++){
        const X=x+j*2.815;
        for(const y of [10.977,11.833])d.put('filet',X,y,Z,.528,.087,.524,bronze,brass);
        d.put('collar',X,11.969,Z,.587,.112,.587,timber,wood);
        if(j===2||q<0&&Math.abs(X+1.4075-upper)<.01)continue;
        const u=X+1.4075;
        d.box(u,11.693,Z,2.732,.037,.35,bronze,brass);
        d.box(u,10.999,Z,2.616,.162,.181,wine,wood);
        for(const s of sides){
          d.beam(u,11.012,Z,u+s*.923,11.473,Z,.106,red,wood);
          d.put('bead',u,11.132,Z+s*.106,.112,.112,.039,leaf,brass);
        }
      }
      const X=x+q*5.976;
      for(const k of [-2,0,2]){
        const v=z+.966*k;
        d.box(X,11.655,v,.157,.744,1.635,green,wood);
        d.box(X-q*.073,11.661,v,.038,.513,1.413,wine,wood);
        d.put('milled',X-q*.119,11.664,v,.517,.479,.65,bronze,brass,-q*Math.PI/2);
      }
    }
  });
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
    // The north return bay opens between the first pair of posts.
    const cut=z===Z?0:span*.25;
    box(mid+cut*.5,6.279,z,span+.187-cut,.129,.155,red,wood);
    box(mid+cut*.5,6.347,z,span+.209-cut,.032,.171,leaf,brass);
    for(const i of [-1,1]){
      const x=mid+i*span*.25;
      const arc=t=>[x+t*span*.25,5.241-.534*t*t,z+.012];
      for(let k=-6;k<6;k++)beam(...arc(k/6),...arc((k+1)/6),.122,red,wood);
      for(const k of [-1,1])beam(x+k*span*.25,4.562,z,x+k*span*.176,5.297,z,.133,elm,wood);
      box(x,5.431,z+.149,span*.483,.229,.043,mint,81);
    }
  }
  box(mid,5.448,Z-1.26,span,.331,2.443,timber,wood);
  for(const y of [5.975,6.351])box(left,y,Z-1.26,.131,.114,2.543,elm,wood);
  for(let j=0;j<8;j++){
    const x=left+span*(j+.5)/8;
    put('bead',x,6.036,Z+.281,.437,.553,.437,0xffdb96,5);
    halo(x,6.036,Z+.33,1.646,0xf59840);
  }
  // The landing turns along the outside of the pedestrian path. Balusters
  // set back into the gallery remain clear of the street below.
  box(right+4,5.414,Z-1.223,8.26,.42,2.829,wine,wood);
  box(right+4,5.629,Z-1.246,7.91,.023,1.359,0x425950,84);
  for(const v of [-.682,.682])box(right+4,5.642,Z-1.246+v,7.946,.012,.034,bronze,brass);
  for(const z of [Z,Z-2.528]){
    const gate=z===Z?stationPlan.upper:stationPlan.lower;
    const half=z===Z?1.18:.9655;
    for(const [a,b] of [[right,gate-half],[gate+half,right+7.86]]){
      if(b<=a+.12)continue;
      box((a+b)/2,6.223,z,b-a,.161,.17,red,wood);
      box((a+b)/2,6.309,z,b-a,.037,.183,bronze,brass);
      box((a+b)/2,5.867,z,b-a,.114,.136,wine,wood);
      const count=Math.ceil((b-a)/2.05);
      for(let i=0;i<=count;i++){
        const x=a+(b-a)*i/count;
        box(x,5.981,z,.18,1.027,.181,red,wood);
        put('collar',x,6.467,z,.253,.092,.253,bronze,brass);
        put('finial',x,6.618,z,.171,.238,.171,leaf,brass);
      }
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
