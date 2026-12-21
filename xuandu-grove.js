// Bamboo on the two banks of the Liangyi approach. All stations are local
// to the hill, including the underground part of each culm.
function xuanduGrove(a){
  const {T,mat,geo,put,surfaceGeometry}=a;
  const {cos,sin,PI,min,round}=Math;
  const random=xuanduRandom(380217),range=(low,high)=>low+(high-low)*random();
  const pick=list=>list[Math.floor(random()*list.length)];
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const batches=new Map();
  function batch(kind,colour){
    const key='xtCane'+kind+'_'+colour.toString(16);
    if(!batches.has(key))batches.set(key,{xyz:[],uv:[],idx:[],kind,colour});
    return batches.get(key);
  }

  // The straight part of an internode and its flared node meet on the
  // same ring, so even the pale bands are part of the continuous stem.
  function tube(points,radii,sides,bark,collar){
    const u=vec(1,0,0),v=vec(0,0,-1);
    const start=points[0],end=points[points.length-1];
    if(!collar){
      const axis=end.clone().sub(start).normalize();
      u.set(-axis.z,0,axis.x).normalize();
      v.crossVectors(axis,u);
    }
    let previous;
    for(let i=1;i<points.length;i++){
      const target=collar&&i%3===2?collar:bark;
      const {xyz,uv,idx}=target;
      function ring(k){
        const p=points[k],base=xyz.length/3;
        for(let j=0;j<sides;j++){
          const theta=j*PI*2/sides,x=radii[k]*cos(theta),y=radii[k]*sin(theta);
          xyz.push(p.x+x*u.x+y*v.x,p.y+x*u.y+y*v.y,p.z+x*u.z+y*v.z);
          uv.push(j/sides,collar?k/3:k/(points.length-1));
        }
        return base;
      }
      const b=target===previous?xyz.length/3-sides:ring(i-1),t=ring(i);
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        idx.push(b+j,b+k,t+k,b+j,t+k,t+j);
      }
      for(let j=1;j<sides-1;j++){
        if(i===1)idx.push(b,b+j+1,b+j);
        if(i===points.length-1)idx.push(t,t+j,t+j+1);
      }
      previous=target;
    }
  }

  // The margins meet at a knife edge. Separate upper and lower normals
  // keep both faces readable in raking light. The rib tapers to each end.
  function blade(target,base,theta,length,elevation,fine){
    const {xyz,uv,idx}=target;
    const c=cos(theta),s=sin(theta),width=length*range(.076,.119);
    const curl=range(.16,.42),sway=range(-.17,.17);
    const tilt=range(-.86,.86),twist=range(-.58,.58);
    function station(t,w,back){
      const bend=sway*length*t*t;
      const x=base.x+length*c*t-s*bend,y=base.y+length*t*(elevation-curl*t);
      const z=base.z+length*s*t+c*bend;
      const angle=tilt+twist*t;
      for(let j=-1;j<=1;j++){
        if(back&&!fine&&j===0)continue;
        const fold=j===0?(back ? .056:.14):0;
        const side=w*(j*cos(angle)-fold*sin(angle)),up=w*(j*sin(angle)+fold*cos(angle));
        xyz.push(x-s*side,y+up,z+c*side);
        uv.push(.5+.5*j,t);
      }
    }
    for(let side=0;side<2;side++){
      const b=xyz.length/3;
      xyz.push(base.x,base.y,base.z);uv.push(.5,0);
      station(fine ? .307:.404,width,side);
      if(fine)station(.701,width*.624,side);
      const e=xyz.length/3;
      xyz.push(base.x+length*(c-s*sway),base.y+length*(elevation-curl),base.z+length*(s+c*sway));
      uv.push(.5,1);
      const tri=(i,j,k)=>side?idx.push(i,k,j):idx.push(i,j,k);
      if(side&&!fine){tri(b,b+2,b+1);tri(b+1,b+2,e);continue}
      for(let j=0;j<2;j++){
        const p=b+1+j,q=e-3+j;
        tri(b,p+1,p);
        if(fine){tri(p,p+1,q+1);tri(p,q+1,q)}
        tri(q,q+1,e);
      }
    }
  }

  const shade=[0x294e44,0x356454,0x3e7057];
  const sun=[0x416e5a,0x558562,0x709772];
  const stalk=[0x2d5048,0x375c4e,0x486b54];
  const nodes=[0x668269,0x53735f];
  function bough(base,theta,span,radius,bark,lit,detail){
    const length=span*range(.83,1.12);
    const rise=range(.3,.72),bend=range(.17,.48),sweep=range(-.24,.24);
    const point=t=>vec(base.x+length*t*cos(theta+t*sweep),
      base.y+length*t*(rise+bend*(1-t)),base.z+length*t*sin(theta+t*sweep));
    const arm=[base,point(.32),point(.58),point(.8),point(1)];
    tube(arm,[radius,radius*.79,radius*.53,radius*.35,radius*.16],3,bark);
    const sign=random()<.5?1:-1;
    const leafSize=range(.405,.581)*min(1.1,.86+.26*span);
    for(let j=1;j<=4;j++){
      const p=arm[j],angle=theta+sweep*j*.25+(j===4?0:sign*(j%2?1:-1)*range(.57,1.21));
      const reach=range(.37,.63)*min(1,.2+span*.71),lift=range(-.31,.45);
      const middle=vec(p.x+.53*reach*cos(angle),p.y+reach*(.52*lift+.123),p.z+.53*reach*sin(angle));
      const tip=vec(p.x+reach*cos(angle),p.y+reach*lift,p.z+reach*sin(angle));
      tube([p,middle,tip],[radius*.43,radius*.29,.0017],3,bark);
      const colour=batch(mat.reedLeaf,pick(lit?sun:shade));
      const count=pick([6,7,8,9]);
      for(let n=0;n<count;n++){
        const t=.14+.86*n/(count-1);
        const root=t<.53?p.clone().lerp(middle,t/.53):middle.clone().lerp(tip,(t-.53)/.47);
        const yaw=angle+(n%2?1:-1)*(1-t)*range(.82,1.52)+range(-.23,.23);
        const size=leafSize*range(.66,1.2);
        blade(colour,root,yaw,size,lift*.38+range(-.48,.57),detail&&n%5===2);
      }
    }
  }

  // Shoots have low fans, and the tall canes at the cliff carry their
  // branches well above the path. New growth is paler at the crown.
  function cane(x,z,h,dx,dz,fans,skirt){
    const juvenile=h<3.2,detail=z>19.9&&Math.abs(x)<10.4;
    const radius=range(.86,1.11)*(juvenile ? .022:.027+h*.0034);
    const bark=batch(mat.reed,pick(stalk)),collar=batch(mat.brush,pick(nodes));
    const bow=range(-.15,.15),curve=range(-.34,.34);
    function axis(y){
      const t=y/h,f=t*(.64+.36*t),b=t*(1-t);
      return vec(x+dx*f+bow*b,y,z+dz*f+curve*b);
    }
    const points=[axis(range(-.61,-.4))],radii=[radius*1.08],buds=[];
    for(let y=range(.09,.32);y<h-.23;y+=range(.45,.72)*(juvenile ? .72:1)){
      const r=radius*(1-.31*y/h-.46*(y/h)**3);
      points.push(axis(y-.37*r),axis(y),axis(y+.19*r));
      radii.push(r*1.01,r*1.117,r*.982);
      buds.push(axis(y));
    }
    points.push(axis(h));radii.push(.004);
    tube(points,radii,detail?7:5,bark,collar);
    fans=min(buds.length,fans);
    const first=min(buds.length-fans,round(skirt*buds.length));
    const azimuth=range(0,PI*2);
    for(let j=0;j<fans;j++){
      const t=j/(fans-1),k=round(first+(buds.length-1-first)*t);
      const sprawl=(juvenile ? .53:1.31)*range(.84,1.21)*(1-.44*t**3);
      const angle=azimuth+j*2.74+range(-.34,.34);
      bough(buds[k],angle,sprawl,min(.016,radius*.28),bark,random()<.22+.56*t,detail||juvenile);
    }
  }

  // Planted in clumps, with an open notch between the two on the west
  // riverbank for the stone beacon. Neither bank is mirrored.
  for(const [fans,skirt,stand]of [
    [3,.57,[[-13.72,6.18,10.4,.27,-.42],[-13.21,7.24,11.3,-.26,-.43],
      [-12.54,7.68,10.1,.59,.63],[-13.83,9.55,9.24,-.62,.08],[-12.9,10.57,7.72,.18,-.64],
      [-12.19,12.43,11.86,.81,-.25],[-13.75,16.96,10.34,-.53,-.75],[-13.82,17.45,8.24,.29,.28]]],
    [6,.32,[[-13.66,19.04,7.73,.63,-.56],[-13.09,19.43,6.48,-.81,.17],
      [-12.23,20.69,8.23,.49,.43],[-11.36,21.14,9.16,-.64,.37],
      [-10.84,22.52,7.58,.86,-.64],[-10.47,24.15,6.62,.25,-.39],
      [-9.53,24.05,7.24,.77,-.49],[-8.61,25.23,8.83,-.49,.74],
      [-8.95,26.29,7.54,.61,-.35],[-10.79,25.92,6.77,-.32,.48]]],
    [6,.14,[[-13.54,23.63,6.42,-.53,.59],[-13.72,24.77,7.64,-.46,.38],
      [-12.95,25.04,5.88,.51,-.67],[-12.1,25.66,6.13,.78,-.29],
      [-11.84,24.31,6.93,-.22,.51],[-11.38,26.17,5.78,-.55,.22],
      [-10.13,25.46,5.72,.91,.49],[-9.49,26.22,4.43,-.45,.69],
      [-7.12,33.66,5.28,1.13,-.41],[-6.52,34.17,6.64,1.36,-.41],
      [-7.38,34.71,7.15,1.23,-.57],[-7.49,33.61,6.16,.92,.14]]],
    [3,.5,[[-8.68,35.41,9.28,.63,-.42],[-10.51,36.16,7.73,-.54,.42],
      [-11.48,35.27,8.43,.17,-.43],[-12.03,36.74,9.53,-.34,-.64],[-12.64,37.02,7.32,.27,.38],
      [9.12,34.77,8.55,.73,-.87],[9.54,35.34,7.34,-.38,-.52],
      [10.47,35.01,9.32,-.34,.61],[11.26,36.67,7.73,.55,-.38],
      [12.43,38.35,9.55,-.73,.62],[13.53,38.86,8.27,.48,-.37],
      [13.13,40.28,7.48,-.16,-.45]]],
    [4,.54,[[11.22,5.74,8.21,.63,-.07],[11.77,6.12,10.41,-.54,-.57],
      [12.23,6.57,9.12,.27,-.37],[13.05,7.11,7.14,-.53,.64],
      [13.73,7.02,8.54,-.42,.11],[14.22,8.47,8.37,.19,-.66],
      [11.26,8.27,7.77,.38,-.26],[12.53,9.17,8.69,-.74,.67],
      [12.97,9.82,9.86,.66,.58],[13.67,10.26,7.82,-.17,.63],
      [11.16,11.43,8.67,.69,-.52],[11.67,12.03,7.45,-.77,-.45],
      [13.22,12.57,9.72,.52,.38],[13.97,13.17,7.29,-.22,-.83]]],
    [4,.46,[[10.68,14.69,9.15,.43,-.52],[11.24,15.24,7.33,-.28,.62],
      [12.11,15.37,8.18,.34,.66],[12.81,16.46,10.74,-.56,.74],
      [13.73,16.17,9.14,.12,-.49],[11.37,17.15,7.49,-.43,-.53],
      [10.52,17.67,7.75,.58,-.39],[10.26,18.53,8.85,-.53,.36],
      [11.73,19.23,8.38,-.43,.73],[12.64,19.62,7.32,.26,-.66]]],
    [4,.33,[[10.13,20.64,7.53,.67,.39],[11.52,21.79,8.36,-.28,.59],
      [11.27,22.38,6.23,.58,-.17],[10.39,22.91,8.47,.83,-.29],
      [9.98,23.37,7.75,-.56,-.35],[9.51,24.69,7.38,.57,.47],
      [9.24,25.53,9.35,-.46,.84],[10.18,26.27,7.54,-.23,-.57]]],
    [2,.25,[[-13.69,20.13,2.86,.18,.17],[-12.62,22.63,2.32,.54,.12],
      [-11.27,23.82,2.94,-.46,-.17],[-9.71,25.89,2.78,.49,-.23],
      [-8.72,25.74,2.32,-.28,.14],[-8.28,26.29,1.75,.32,.18],
      [-6.71,33.82,2.19,.65,-.15],[-7.16,34.15,1.66,.31,.17],
      [-7.04,35.12,2.83,.35,-.34],[10.74,20.24,2.24,.31,.27],
      [11.07,23.16,2.73,-.42,-.33],[9.58,25.46,2.16,.38,-.14],
      [9.06,26.19,2.42,.29,.33],[9.15,34.24,1.84,.28,.18],
      [10.53,36.36,2.24,-.27,.22],[11.67,38.42,2.37,.34,-.34]]],
    [6,.12,[[-6.54,33.61,4.54,1.49,-.08],[-7.72,33.86,4.8,.76,-.29],
      [-12.72,26.23,4.52,.42,.18],[-11.07,24.98,6.14,-.78,.21]]],
    [4,.23,[[9.06,24.24,6.38,.48,.26],[9.57,26.13,8.23,-.12,.34]]]
  ])for(const p of stand)cane(...p,fans,skirt);

  for(const [name,{xyz,uv,idx,kind,colour}]of batches){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    put(name,0,0,0,1,1,1,colour,kind);
  }
}
