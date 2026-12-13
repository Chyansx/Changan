// Changle's passenger stop occupies the lane between the lamp market and
// the performance basin. The platform shares the existing through street.
function buildChangleStation(work){
  const {put,box,beam,level,plan,halo,ring,sides,wood,stone,brass,tile,jade,wine,
    timber,gold,red,amber,light,slate,rock}=work;
  const {sin,cos,PI}=Math,turn=PI/2;
  const path=plan.inner,rail=path-5.79,teal=0x2b7270,scarlet=0xba3023,paper=0xffe5ae;
  function lamp(x,y,z,r){
    put('ball',x,y,z,r,r*1.31,r,paper,4);
    for(const s of sides)put('pole',x,y+s*r*.613,z,r*.63,r*.152,r*.63,gold,brass);
    box(x,y-r*.87,z,.071,r*.47,.071,scarlet,wood);
    halo(x,y,z,r*4.67,0xff8f32);
  }
  // Recessed guideway with two raised rails. The waiting strip is flush
  // with both approaches, so no change in eye height is needed at the stop.
  level(rail,0,-11,6.07,.14,106,timber,wood);
  for(const s of sides){
    for(const [dx,y,w,c,m] of [[1.55,.14,.27,gold,brass],[2.89,.02,.48,rock,stone]])
      level(rail+s*dx,y,-11,w,.24,106,c,m);
    level(path+s*2.41,0,-9,.116,.036,64,gold,brass);
  }
  for(let i=-15;i<11;i++)level(rail,.143,i*4,4.79,.13,.58,wine,wood);
  for(const z of [-64,42]){
    level(rail,.12,z,6.48,1.31,.96,slate,stone);
    for(const s of sides)lamp(rail+s*2.36,1.96,z,.85);
  }
  function car(z){
    const x=rail;
    for(const [w,y,h,d,c,m] of [[4.28,.36,.47,11.61,timber,wood],[5.18,.83,.26,12.4,gold,brass],
      [5.06,1.08,1.23,12.18,teal,wood],[5.13,2.28,.15,12.28,gold,brass],
      [4.56,2.4,2.99,11.83,wine,wood],[4.71,2.67,2.38,11.97,paper,2],
      [5.28,5.28,.56,12.47,scarlet,wood],[5.36,5.89,.156,12.66,gold,brass]])
      level(x,y,z,w,h,d,c,m);
    for(const s of sides){
      const X=x+s*2.41,Z=z+s*6.04;
      for(let j=-3;j<=3;j++){
        const v=z+j*1.95;
        level(X,1.19,v,.26,4.76,.29,red,wood);
        level(X,4.97,v,.39,.29,.38,gold,brass);
        if(Math.abs(j)===2){
          put('pole',x+s*1.55,1.014,v,1.28,.46,1.28,slate,stone,turn,0,turn);
          put('pole',X,1.014,v,.86,.19,.86,gold,brass,turn,0,turn);
        }
      }
      for(let k=-2;k<=2;k++){
        level(x+k*1.076,2.33,Z,.16,3.13,.19,red,wood);
        box(x+k*1.076,5.07,Z,.45,.41,.34,gold,brass,0,PI/4);
      }
      for(const d of sides){
        const U=x+d*1.91;
        put('ball',U,1.44,Z+s*.112,.74,.66,.46,paper,1);
        halo(U,1.41,Z+s*.29,3.46,0xffb84c);
        lamp(U,4.48,Z+s*.63,.76);
        beam(x,1.29,Z+s*.122,U,2.06,Z+s*.12,.098,gold,brass);
        beam(x,5.54,Z+s*.39,U,5.23,Z+s*.38,.154,gold,brass);
      }
      ring(x,1.79,Z+s*.161,.576,gold,brass);
      put('ember',x,1.8,Z+s*.161,.67,.88,.39,amber,1);
      box(x,5.62,Z+s*.39,2.27,.781,.14,teal,wood);
      work.nameBoard(x,5.62,Z+s*.479,'长乐坊',2.09,s===1?0:PI);
    }
    put('roof',x,6.08,z,13.92,1.66,6.57,jade,3,turn);
    box(x,7.76,z,.29,.17,8.49,gold,brass);
    for(const s of sides)for(const d of sides){
      const X=x+s*3.28;
      const pt=t=>[x+s*(1.69+t*1.61),6.13+.57*t*t,z+d*6.96];
      for(let i=0;i<4;i++)beam(...pt(i/4),...pt((i+1)/4),.123,gold,brass);
      put('ember',X,6.84,z+d*6.97,.22,.74,.23,gold,brass);
    }
  }
  car(-6.2);car(-21.21);
  level(rail,1.11,-13.7,2.8,.42,4.61,red,wood);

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
