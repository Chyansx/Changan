// The outer slopes meet the actual court triangles. Keep the two sets of
// heights identical along the seam, including the unequal station spacing.
function xuanduRange(work){
  const {mat,courtHeight}=work,{bed,finish}=xuanduLandscape(work,'xtRange');
  const {sin,cos,PI,abs,exp,min,max,sqrt,hypot,floor}=Math;
  const {lower,ease}=xuanduLand;
  const rim=bed('Hills',mat.range,0x697258),{xyz,uv,faces}=rim;
  const {xs,zs}=xuanduGroundAxes(false);
  const [west,east,north,south]=[xs[0],xs.at(-1),zs[0],zs.at(-1)];
  const edge=(x,z)=>max(west-x,x-east,north-z,z-south);
  const scatter=xuanduRandom(57132);
  // Overlapping shoulders run in several directions. Leave a low pass
  // south of the entrance and a saddle behind the three garden summits.
  // Channels in the foothills follow the same folded strata as the peaks.
  const spurs=[
    [-183,-86,19,68,31,1.08],[-201,-173,27,42,27,.56],
    [-113,-214,21,79,31,-.54],[-21,-192,12,76,34,.21],
    [96,-207,21,58,26,-.77],[169,-132,24,66,34,-1.15],
    [203,-34,18,53,29,-.88],[158,38,12,34,22,.58],
    [117,156,15,62,29,-.68],[62,192,11,45,24,.29],
    [-94,148,18,62,26,.42],[-179,81,12,63,29,.83],
    [-267,139,36,82,35,-1.11],[-297,44,24,78,32,.32],
    [-341,-112,40,59,39,-.97],[-287,-245,20,104,40,.18],
    [-163,-328,39,73,28,.76],[-62,-357,22,82,36,-.23],
    [79,-301,32,63,39,-.43],[207,-280,44,71,35,.89],
    [313,-197,29,79,32,-.49],[312,-24,36,83,31,-1.28],
    [249,106,38,61,28,.31],[271,182,21,73,43,1.04],
    [167,265,30,65,41,-.82],[34,331,35,102,43,.32],
    [-102,269,29,63,29,-.36],[-207,244,22,85,32,.67]
  ].map(([x,z,h,w,d,a])=>({x,z,h,w,d,c:cos(a),s:sin(a)}));
  function relief(x,z){
    const t=edge(x,z),join=ease(t/22);
    const foot=t<22?lower(x,z)[0]:0;
    if(!join)return [courtHeight(x,z),0,0];
    const X=x+8.7*sin(.047*z+.021*x)+3.6*cos(.136*z-.074*x);
    const Z=z+10.2*cos(.033*x-.017*z)+3.1*sin(.142*x+.083*z);
    let ridge=0;
    for(const q of spurs){
      const dx=X-q.x,dz=Z-q.z;
      const u=(dx*q.c+dz*q.s)/q.w,v=(dz*q.c-dx*q.s)/q.d;
      const d=u*u+v*v;
      if(d<5){
        const h=q.h*(exp(-d)-.00673795);
        ridge=max(ridge,h)+.22*min(ridge,h);
      }
    }
    const swell=sin(.043*X+.078*Z)*cos(.069*X-.023*Z);
    const rock=abs(sin(.172*X+.073*Z+.64*cos(.105*x)))**.68;
    const dale=ease((z-92)/53)*ease((58-abs(x+.19*z-22))/49);
    const y=3.63+3.1*swell+1.71*sin(.109*z-.063*x)+.86*rock+
      ridge*(.854+.116*rock+.07*swell);
    return [foot*(1-join)+join*y*(1-.84*dale),
      join,join*ease((ridge-10+4*swell)/20)*(.54+.46*rock)];
  }

  const sides=[zs,xs,zs.slice().reverse(),xs.slice().reverse()];
  const rows=[0,2.1,5,8,11,14,18,22,26,30,34,38,42,46,50,54,58,62,66,
    71,76,81,86,91,96,101,106,111,116,122,128,134,140,146,153,160,167,
    175,183,191,200,209,219,229,240,251,264,278,294,314,343,389,456,545,662,797];
  function span(a,b){
    return (xyz[a*3]-xyz[b*3])**2+(xyz[a*3+2]-xyz[b*3+2])**2;
  }
  let prev;
  for(const t of rows){
    const row=[],first=xyz.length/3;
    for(let s=0;s<4;s++){
      const side=sides[s],n=t?64:side.length-1;
      const strip=row[s]=[];
      for(let j=0;j<n;j++){
        const d=j?(scatter()-.5)*.417:0;
        const u=(j+d)/n;
        const a=t?side[0]+(side.at(-1)-side[0]+(s<2?2:-2)*t)*u+(s<2?-t:t):side[j];
        const x=s===0?west-t:s===2?east+t:a;
        const z=s===1?south+t:s===3?north-t:a;
        const [y,blend,stone]=relief(x,z);
        strip.push(xyz.length/3);
        xyz.push(x,y,z);uv.push(blend,stone);
      }
    }
    for(let s=0;s<4;s++){
      const b=row[s];
      b.push(s===3?first:row[s+1][0]);
      if(!prev)continue;
      // Merge the dense surveyed boundary with the coarser slope by
      // station, sharing each of the four corners between adjacent sides.
      const a=prev[s],m=a.length-1,n=b.length-1;
      let i=0,j=0;
      while(i<m||j<n){
        const next=i<m&&(j===n||span(a[i+1],b[j])<span(a[i],b[j+1]));
        if(next)faces.push(a[i],b[j],a[++i]);
        else faces.push(a[i],b[j],b[++j]);
      }
    }
    prev=row;
  }

  // Sample the surface of each finished triangle, rather than evaluating
  // the continuous relief again. Narrow veins and hollows stay free of
  // trees. Adjacent stands break up into small groups on the upper slopes.
  const rand=xuanduRandom(71567),spots=[];
  function plot(x,y,z,steep){
    const t=edge(x,z);
    if(t>177||steep>1.17||y>32)return;
    const pass=abs(x+9*sin(.032*(z-100)));
    if(z>80&&pass<8.8||x< -102&&abs(z+41)<8.7&&x> -155)return;
    const growth=.46+.227*cos(.063*x-.119*z)+.244*sin(.117*x+.04*z)+.12*sin(.31*z+.21*x);
    const cover=(.18+growth**2)*(1-.83*ease((t-28)/130))*(1-.83*ease((y-11)/17));
    spots.push({x,y,z,score:rand()/cover,blue:sin(.027*x+.061*z)+cos(.075*x-.067*z)});
  }
  for(let i=0;i<faces.length;i+=3){
    const a=3*faces[i],b=3*faces[i+1],c=3*faces[i+2];
    const x=xyz[a],y=xyz[a+1],z=xyz[a+2];
    if(edge(x,z)>186)continue;
    const dx=xyz[b]-x,dy=xyz[b+1]-y,dz=xyz[b+2]-z;
    const X=xyz[c]-x,Y=xyz[c+1]-y,Z=xyz[c+2]-z;
    const area=dz*X-dx*Z;
    const steep=hypot(dy*Z-dz*Y,dx*Y-dy*X)/area;
    const count=floor(.033*area+rand());
    for(let j=0;j<count;j++){
      const u=sqrt(rand()),v=u*rand();
      plot(x+(u-v)*dx+v*X,y+(u-v)*dy+v*Y,z+(u-v)*dz+v*Z,steep);
    }
  }
  for(let i=0;i<5130;i++){
    const x=west+(east-west)*rand(),z=north+(south-north)*rand();
    if(edge(x,z)<-26||hypot(x,z+25)<109)continue;
    if(z< -85&&z> -153&&x> -116&&x<99)continue;
    if(z>73&&abs(x)<15||x< -84&&abs(z+40)<11)continue;
    const [,road,bank]=lower(x,z);
    if(road<5.4||bank<4.1)continue;
    if(work.xuanduTrees?.some(([u,v,r])=>(x-u)**2+(z-v)**2<(3.13+r)**2))continue;
    plot(x,courtHeight(x,z),z,0);
  }

  // Closed, irregular crowns. The skirt and shoulders differ in plan and
  // elevation on each side. Offset crowns grow into the parent canopy.
  function crown(group,x,y,z,w,h,d,yaw,grade,n,small){
    const {xyz,uv,faces}=group;
    const base=xyz.length/3,lean=(rand()-.5)*.51*w;
    const tip=small?.81:.71+rand()*.21;
    const c=cos(yaw),s=sin(yaw);
    xyz.push(x,y,z);uv.push(grade,0);
    for(let j=0;j<n;j++){
      const a=2*PI*(j+.402*(rand()-.5))/n;
      const r=.82+.335*rand(),u=w*r*cos(a),v=d*r*sin(a);
      const H=small?.38+.31*rand():.245+.238*rand();
      xyz.push(x+c*u+s*v,y+H*h,z-s*u+c*v);uv.push(grade,H);
      if(!small){
        const W=tip*(.58+.58*rand()),V=.65+.223*rand();
        xyz.push(x+(c*u+s*v)*W+.72*lean,y+V*h,z+(-s*u+c*v)*W);
        uv.push(grade,V);
      }
    }
    const last=xyz.length/3;
    xyz.push(x+lean,y+h,z-.42*lean);uv.push(grade,1);
    const step=small?1:2;
    for(let j=0;j<n;j++){
      const k=base+1+j*step,l=base+1+((j+1)%n)*step;
      faces.push(base,k,l,last,l+step-1,k+step-1);
      if(!small)faces.push(k,k+1,l+1,k,l+1,l);
    }
  }
  // The form inside a pine remains solid at a distance. Around its edge,
  // attached sprays tilt out on alternate sides at several heights. They
  // use the same local needle mask as the trees in the court.
  const twigs=xuanduRandom(33956);
  function sprays(layer,x,y,z,w,h,d,yaw){
    const {xyz,uv,faces}=layer;
    for(let i=0;i<9;i++){
      const a=yaw+i*2.39996+.437*twigs(),c=cos(a),s=sin(a);
      const k=xyz.length/3,t=i/8;
      const r=(.97+.39*twigs())*(1-.536*t**2);
      const width=(.474+.42*twigs())*w*(1-.33*t);
      const base=y+(.047+.533*t)*h;
      const rise=h*(.166+.291*twigs()+.203*t);
      const lean=(twigs()-.5)*width;
      for(const f of [0,1])for(const side of [-1,1]){
        const b=side*width*(.63+.37*f);
        xyz.push(x+c*w*(.06+r*f)-s*b,base+rise*f+side*lean,z+s*d*(.06+r*f)+c*b);
        uv.push((side+1)*.5,f);
      }
      faces.push(k,k+1,k+3,k,k+3,k+2);
    }
  }
  const stems=bed('Trunk',mat.cedar,0x443f34);
  function grove(x,y,z,blue){
    const h=5.1+6.84*rand()+1.83*ease((edge(x,z)-14)/57);
    const w=h*(.348+.218*rand()),d=w*(.659+.364*rand());
    const yaw=PI*2*rand(),tone=rand();
    const region=(x<0?'W':'E')+(z< -25?'N':'S');
    const group=bed(region,mat.canopy,blue+1.49*rand()>.42?0x34594c:0x516854);
    const {xyz,uv,faces}=stems,base=xyz.length/3;
    const X=x+.121*w*cos(yaw),Z=z+.121*w*sin(yaw);
    for(let j=0;j<3;j++){
      const a=yaw+2*PI*j/3;
      xyz.push(x+.041*h*cos(a),y-.126*h,z+.041*h*sin(a));
      uv.push(j/3,0);
    }
    xyz.push(X,y+.67*h,Z);uv.push(.5,h*.796);
    faces.push(base,base+1,base+2);
    for(let i=0;i<3;i++)faces.push(base+i,base+3,base+(i+1)%3);
    const start=.106+.227*rand();
    crown(group,X,y+h*start,Z,w*.786,h*(1-start)*.878,d*.809,yaw,tone,edge(x,z)<57?5:4,false);
    sprays(bed('Needles'+region,mat.frond,0x415f4b,true),X,y+h*start,Z,w,h*(1-start),d,yaw);
    if(rand()<.31){
      const offset=rand()<.5?-.71:.75;
      crown(group,X+offset*w*cos(yaw),y+h*(start-.055),Z+offset*w*sin(yaw),
        w*.537,h*.43,d*.61,yaw+.22,tone,5,true);
    }
  }
  const plots=new Map();
  let total=0;
  spots.sort((a,b)=>a.score-b.score);
  function tooNear(x,z,i,j){
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      const list=plots.get(u*200+v);
      if(list?.some(([X,Z])=>(x-X)**2+(z-Z)**2<16.81))return true;
    }
    return false;
  }
  for(const {x,y,z,blue} of spots){
    const i=floor(x/5),j=floor(z/5),key=i*200+j;
    if(tooNear(x,z,i,j))continue;
    if(!plots.has(key))plots.set(key,[]);
    plots.get(key).push([x,z]);
    grove(x,y,z,blue);
    if(++total===1660)break;
  }

  // Outcrops emerge from the actual slope vertices in groups of leaning
  // fins. Each fin has a broken brow, a rounded cap and a buried foot.
  const rock=bed('Crags',mat.rock,0x626e69);
  const ledges=[[0,1],[.46,.91],[.63,.746],[.727,.774],[.916,.51],[1,.205]];
  for(const {x,z,h:height,d:width,c,s} of spurs){
    if(height<21)continue;
    for(let i=-1;i<=1;i++){
      const along=i*width*(.32+.14*rand()),across=.25*width*(rand()-.5);
      const u=x+c*along-s*across,v=z+s*along+c*across;
      let root=0,best=Infinity;
      for(let j=0;j<xyz.length;j+=3){
        const dist=(xyz[j]-u)**2+(xyz[j+2]-v)**2;
        if(dist<best){best=dist;root=j}
      }
      const X=xyz[root],Y=xyz[root+1],Z=xyz[root+2];
      const rise=min(58-Y,height*(i?.19:.31)+3*rand()),h=rise*2.08;
      const w=width*(.234+.172*rand()),d=w*(.54+.35*rand());
      const n=8,base=rock.xyz.length/3,lean=.26+.33*rand();
      const ribs=Array.from({length:n},()=>.89+.224*rand());
      for(const [t,r] of ledges){
        for(let j=0;j<n;j++){
          const a=PI*2*j/n+.05*t,R=r*(ribs[j]+.055*(rand()-.5));
          const dx=w*(R*cos(a)+lean*(t*t-.24)),dz=d*(R*sin(a)+.21*(t-.5));
          const y=Y+rise+h*(t-1)+.064*h*r*cos(a+.412)+h*.012*(rand()-.5);
          rock.xyz.push(X+c*dx-s*dz,y,Z+s*dx+c*dz);
          rock.uv.push(w*a,t*h);
          if(t){
            const k=rock.xyz.length/3-1,l=j+1===n?k+1-n:k+1;
            rock.faces.push(k-n,k,l,k-n,l,l-n);
          }
        }
      }
      const top=base+n*(ledges.length-1);
      for(let j=1;j<n-1;j++){
        rock.faces.push(base,base+j,base+j+1,top,top+j+1,top+j);
      }
    }
  }
  finish();
}
