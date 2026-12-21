// The front lane crosses a drainage channel on a skew, with the dry
// landing in front of the fish house opposite the stone stair.
function guishiTreads(work,bay,u,y,d,w,thick,depth,rand,boards=1,overhang=0){
  const {mat}=work;
  const strips=[0x865f4a,0x966948,0x895f44,0x724d38,0x83573b,0x926348];
  const span=depth/boards;
  for(let i=0;i<boards;i++){
    const h=y-.5*thick+.004*(rand()-.5);
    const f=d-depth*.5+(i+.5)*span;
    const chip=Math.floor(rand()*5);
    bay.lay('gsBoard'+chip,u,h,f,w,thick,span-.005,strips[Math.floor(rand()*strips.length)],mat.boards);
    if(overhang){
      for(const s of [-1,1]){
        const x=u+s*(w*.5-overhang+.017*rand());
        bay.lay('pin',x,y-.005,f,.027,.02,.027,0x594a41,mat.iron);
      }
    }
  }
}

// A splayed gap opens between the ferry wharf and the market. Both
// banks are cut to the same two lines used for the guardrails.
function guishiDeck(work){
  const {box,put,beam,mat,sides}=work,p=guishiPaint,g=guishiPlan;
  const rand=guishiRandom(417),bay=courtBay(work,0,0,0);
  const [a,b]=g.rail,edgeZ=guishiFlight(12).front;
  const timber=[p.wood,0x76513b,p.teak,0x725441];
  const xAt=(z,start)=>b[0]+(a[0]-b[0])*(z-b[1])/(start-b[1]);
  // The posts transmit the weight of the inn through pairs of deep
  // ties directly into the lower landing.
  const {left:landingX,right:landingEnd,depth}=g.landing,deck=g.inn.deck;
  for(let j=0;j<=4;j++){
    const z=edgeZ-.143-j*3.14;
    for(let i=0;i<5;i++){
      const x=landingX+.134+i*2.628;
      put('stile',x,.897,z,.3,1.797,.324,p.wood,mat.oak);
      put('plate',x,.179,z,.395,.358,.431,p.stone,mat.ashlar);
      for(const h of [.391,.452,1.575])box(x,h,z,.346,.041,.37,p.iron,mat.iron);
      put('plate',x,1.682,z,.421,.226,.44,p.teak,mat.ironwood);
      for(const s of sides){
        if(i+s>=0&&i+s<5)beam(x,.889,z,x+.921*s,1.763,z,.153,p.wood,mat.oak);
        if(j+s>=0&&j+s<5)beam(x,1.05,z,x,1.744,z-.634*s,.137,p.wood,mat.oak);
      }
    }
    put('rail',10.56,1.774,z,11.038,.252,.363,p.ebony,mat.oak);
    for(const x of [landingX-.053,15.92]){
      box(x,1.784,z,.087,.291,.441,p.iron,mat.iron);
      put('pin',x,1.782,z,.054,.128,.054,p.copper,mat.copper,0,0,Math.PI*.5);
    }
  }
  for(let j=0;j<=8;j++)box(landingX+.024+1.334*j,1.885,edgeZ-depth*.5,.266,.143,depth,p.teak,mat.oak);
  const landing=(landingX+landingEnd)*.5;
  box(landing,1.85,edgeZ-depth*.5,landingEnd-landingX,.048,depth,p.soot,mat.inkwood);
  for(let i=0;i<39;i++){
    const z=edgeZ-(i+.5)*depth/39,mid=landingX+2.789+i%3*2.631-.083*rand();
    for(const [x,X]of [[landingX,mid-.005],[mid,landingEnd]])
      guishiTreads(work,bay,(x+X)*.5,deck,z,X-x,.135,depth/39,rand,1,.131);
  }
  // A low rail returns around the two exposed edges of the gallery.
  for(const [A,B,n]of [
    [[landingX+.031,edgeZ-.025],[landingX+.031,edgeZ-depth+.057],7],
    [[10.932,edgeZ-.058],[15.954,edgeZ-.058],3],
    [[landingX+.084,edgeZ-depth+.057],[7.863,edgeZ-depth+.057],2]
  ])guishiFence(work,A,B,deck+.918,deck+.918,n,false);
  // The stringers follow the rake and skew of the stairs. Each tread
  // is two planks with a replaceable lip and a dark recessed riser.
  const {width,rise,tread,skew,count}=g.stair;
  for(let i=0;i<count;i++){
    const {left,front,y}=guishiFlight(i),x=left+width*.5+skew*tread*.451;
    const top=y+rise;
    guishiTreads(work,bay,x,top,front-.168,width+.138,.104,tread,rand,2,.217);
    put('rail',x,top-.134,front-.068,width-.071,.142,.118,timber[i%4],mat.oak);
    put('rail',x,top-.056,front-.218,width+.163,.054,.375,p.soot,mat.inkwood);
    put('rail',x,top-.079,front-.019,width+.116,.046,.057,p.teak,mat.oak);
    if(i>1){
      for(const s of sides)box(x+s*(width*.5-.07),.5*(y-.016),front-.211,.147,y+.008,.421,p.wood,mat.oak);
    }
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*1.702;
      box(u,top-.072,front-.008,.11,.087,.063,p.iron,mat.bronze);
      put('pin',u,top-.07,front+.029,.026,.014,.026,p.brass,mat.bronze,0,0,Math.PI*.5);
    }
  }
  const first=guishiFlight(0),last=guishiFlight(count);
  for(const k of ['left','right']){
    beam(first[k],.011,first.front,last[k],deck-.021,last.front,.204,p.ebony,mat.ironwood);
    guishiFence(work,[first[k],first.front],[last[k],last.front],.914,deck+.914,6,false,true);
  }
  // Cut planks over a dark, ventilated well. A second undercourse keeps
  // daylight from bleeding through the joints on the solid quay.
  const sharp=[a[0],g.wharf.corner];
  const {east:mainEnd,north:N,south:S}=g.wharf;
  const zones=[[S,b[1],43],[b[1],sharp[1],5],[sharp[1],a[1],21],[a[1],N,37]];
  let j=0;
  for(const [south,north,count] of zones){
    const step=(south-north)/count;
    for(let i=0;i<count;i++,j++){
      const z=south-(i+.5)*step;
      const spans=z>b[1]||z<a[1]?[[a[0],mainEnd]]:
        [[xAt(z,a[1]),mainEnd],...(z>sharp[1]?[[a[0],xAt(z,sharp[1])]]:[])];
      for(const [l,r]of spans){
        // Front boards run in shorter, staggered lengths where individual
        // fasteners and changes of grain are visible from the path.
        const low=z< -22.2||z>1.92;
        const seam=-3.784+3.263*(j%3)+.21*rand();
        const joints=low?[l,r]:[l,...[seam-7.5,seam,seam+7.5].filter(x=>x>l+.72&&x<r-.7),r];
        for(let k=1;k<joints.length;k++){
          const x=(joints[k-1]+joints[k])*.5,w=joints[k]-joints[k-1]-.008;
          if(low||x>9.96||x< -7.46)
            box(x,-.088,z,w,.176,step-.007,timber[j%4],mat.boards);
          else guishiTreads(work,bay,x,0,z,w,.174,step,rand,1,.135);
        }
        box((l+r)*.5,-.232,z,r-l,.115,step,p.ebony,mat.inkwood);
      }
    }
  }
  for(let j=0;j<10;j++){
    const z=-10.853-j*.902;
    beam(a[0],-3.854,z,xAt(z,a[1])+.74,-1.45,z,.183,p.wood,mat.ironwood);
  }
  // The sloping cap on the market side is a single unbroken timber.
  // The opposite rail is rope, held lower for unloading boats.
  guishiFence(work,a,b,1.121,.741,6,true);
  guishiFence(work,sharp,b,.751,.741,5,true,false,true);
  guishiFence(work,a,sharp,1.121,.751,3,true,false,true);
  for(const [A,B]of [[a,b],[sharp,b],[a,sharp]]){
    for(const h of [-.182,-.46,-1.411,-2.194])
      beam(A[0],h,A[1],B[0],h,B[1],h>-.4?.386:.267,p.wood,mat.ironwood);
  }
  const gap=courtBay(work,-6.035,-14.307,-Math.PI*.5);
  gap.lay('box',0,-3.276,0,9.981,.239,11.261,0x344442,mat.jade);
  for(let i=0;i<31;i++){
    const x=-2.51-8.704*rand(),z=-11.773+(x+1.13)*(.149+.461*rand());
    const r=rand()*.122+.064;
    put('ember',x,-3.146,z,r*1.49,r,r,p.ash,mat.rock,rand()*3);
  }
}

function guishiFence(work,A,B,y,Y,count,bridge=false,incline=false,rope=false){
  const {put,mat,beam,line}=work,p=guishiPaint;
  const dx=B[0]-A[0],dz=B[1]-A[1],h=Y-y,d=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
  const width=bridge?.211:.103;
  const point=(t,k=0)=>[A[0]+t*dx,y+t*h+k,A[1]+t*dz];
  const rand=guishiRandom(448);
  for(let i=0;i<=count;i++){
    const t=i/count,[x,a,z]=point(t),foot=bridge?-3.51:incline?h*t-.184:y-1.096;
    if(i===count&&incline)continue;
    if(bridge&&(i===count||i===0)&&rope)continue;
    put('stile',x,(a+foot)*.5,z,width,a-foot,width,p.wood,mat.oak,yaw);
    if(!incline||i%3===0){
      for(const k of [-.776,-.251,-.132]){
        put('plate',x,a+k,z,1.216*width,.052,1.223*width,p.iron,mat.iron,yaw);
        put('pin',x,a+k,z,.027,1.286*width,.027,p.copper,mat.copper,yaw,0,Math.PI*.5);
      }
    }
    if(!bridge){
      put('plate',x,a+.076,z,.157,.068,.157,p.ebony,mat.inkwood,yaw);
      put('plate',x,a+.127,z,.108,.042,.108,p.brass,mat.bronze,yaw);
    }else if(!rope){
      for(const s of [-1,1]){
        if(i+s>=0&&i+s<=count)beam(x,a-.679,z,...point(t+s*.042,-.13),.139,p.teak,mat.oak);
      }
      if(i%2!==0){
        for(let j=0;j<7;j++){
          const [u,v,w]=point(t+(j-3)*.0022);
          put('gsLoop',u,v+.031*rand(),w,.421,.371,.523,0x7e5439,mat.cord,yaw+Math.PI*.5+.09*rand(),0,.07);
        }
      }
    }
  }
  if(rope){
    for(let i=0;i<count;i++){
      const sag=.07+.077*rand();
      line(t=>point((i+t)/count,-.046-sag*4*t*(1-t)),10,.029,p.teak,mat.cord);
    }
    return;
  }
  if(bridge){
    for(let i=0;i<3;i++){
      const mid=(i+.5)/3,L=Math.hypot(d,h)/3;
      put('gsBoard'+i,...point(mid),L-.006,.312,.239,p.teak,mat.oak,yaw,Math.atan2(h,d));
      for(const s of [-1,1]){
        const [u,a,z]=point(mid+s*.1411);
        put('pin',u,a,z,.044,.252,.044,p.copper,mat.bronze,yaw,0,Math.PI*.5);
      }
    }
  }else{
    for(const [k,size]of [[0,.118],[-.342,.049],[-.653,.061]]){
      beam(...point(0,k),...point(1,k),size,k?p.wood:p.teak,mat.oak);
    }
  }
}
