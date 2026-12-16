function councilSeating(work){
  const {inner,outer,first,last,cross,gap,side,landing}=councilPlan;
  const north=cross-gap*.5,south=cross+gap*.5;
  const seat=councilDesks(work);
  const width=(outer-inner)/4,depth=(landing-last)/3;
  let index=0;
  for(const sign of work.sides){
    for(let i=0;i<4;i++){
      const x=sign*(inner+width*(i+.5));
      // Six seats before the transverse stair and two between it and
      // the return. Their table fronts face the centre of the assembly.
      for(const [a,b,n] of [[first,north,6],[south,last,2]]){
        for(let j=0;j<n;j++)seat(x,side*(i+1)/4,a+(b-a)*(j+.5)/n,-sign*Math.PI/2,index++);
      }
      for(let j=0;j<3;j++)seat(x,.421*(j+1),last+depth*(j+.5),Math.PI,index++);
    }
  }
}

function councilFloor(work,fittings){
  const {put,mat,sides,joinery,roundBeam}=work;
  const {gilt,steel,lacquer,boards}=mat;
  const {entry,wall,front,inner,outer,first,last,landing,cross,gap,side,descent,stair,sideFoot,bench,
    rearRise,returnRun}=councilPlan;
  const {lamp,rail,pine,oak,ink,brass,green}=fittings;
  const {PI,abs,hypot,atan2}=Math;
  const north=cross-gap*.5,south=cross+gap*.5;
  function platform(x1,x2,z1,z2,y,c=0x976139,m=boards){
    const b=Math.min(x1,x2),l=abs(x2-x1),mid=.5*(z1+z2);
    put('box',b+.5*l,(y-.112)*.5,mid,l,y+.112,z2-z1,c,m);
  }
  function trim(x,z,w,y,axis,decorated){
    const c=axis?0:PI*.5;
    for(const [h,b,d,col,m] of [[-.146,.235,.037,oak,lacquer],[-.032,.054,.091,pine,lacquer],
      [-.055,.019,.102,brass,gilt],[-.263,.044,.073,ink,lacquer]]){
      joinery(x,y+h,z,w,b,d,col,m,c);
    }
    if(!decorated)return;
    const count=Math.max(1,Math.round(w/1.476)),bay=w/count;
    const dx=Math.cos(c),dz=-Math.sin(c);
    for(let j=0;j<count;j++){
      const t=bay*(j+.5)-.5*w;
      const u=x+t*dx,v=z+t*dz;
      joinery(u,y-.15,v,bay-.172,.151,.054,0x412727,lacquer,c);
      joinery(u,y-.15,v,bay-.241,.118,.058,0x99613e,lacquer,c);
      joinery(u,y-.149,v,bay*.53,.083,.069,0x57372e,steel,c);
      put('plate',u,y-.15,v,.094,.094,.08,brass,gilt,c,PI/4);
      for(const k of sides){
        const t=k*(bay*.5-.133);
        put('plate',u+t*dx,y-.15,v+t*dz,.126,.126,.071,brass,gilt,c,PI/4);
        put('plate',u+t*dx,y-.15,v+t*dz,.077,.077,.078,green,steel,c,PI/4);
      }
    }
  }
  // Orient the local depth of a flight uphill. Each lip slightly
  // overlaps the riser. The view walks on a smooth line over the nosings.
  function flight(x,z,angle,length,width,base,high,n){
    const {part}=fittings.piece(x,base,z,angle);
    const rise=(high-base)/n,run=length/n;
    for(let j=0;j<n;j++){
      const d=run*(j+.5),h=rise*(j+1),color=j%2?0xb67547:0xaa693f;
      part('box',0,(h-base-.108)*.5,d,width,h+base+.108,run,0x653c2d,lacquer);
      part('rail',0,h-.027,d-.011,width+.002,.053,run+.015,color,boards);
      part('rail',0,h-.044,d-run*.5-.013,width+.003,.013,.026,brass,gilt);
      for(const s of sides)part('plate',s*(width*.5-.083),h-.028,d-run*.5+.033,
        .08,.058,.086,brass,gilt);
    }
  }
  const flankWidth=(outer-inner)/4,returnDepth=(landing-last)/3;
  platform(-wall,wall,landing,front,entry,0x815236);
  platform(-inner,inner,first,descent,0,0xb6814d);
  flight(0,descent,0,landing-descent,2*stair,0,entry,10);
  for(const s of sides){
    const lane=s*(wall+outer)*.5;
    platform(s*outer,s*wall,bench,sideFoot,side,0x7f4934);
    flight(lane,sideFoot,0,landing-sideFoot,wall-outer,side,entry,3);
    for(const x of [outer+.151,outer+.207,wall-.943]){
      joinery(s*x,side-.005,(bench+sideFoot)*.5,sideFoot-bench,.016,.018,brass,gilt,PI/2);
    }
    for(let i=0;i<4;i++){
      const lo=inner+flankWidth*i,hi=lo+flankWidth,y=side*(i+1)/4;
      for(const [a,b] of [[first,north],[south,last]]){
        platform(s*lo,s*hi,a,b,y,i%2?0xab7853:0xa57551);
        trim(s*lo,.5*(a+b),b-a,y,false,true);
        const z=a===first?b:a;
        trim(s*(lo+hi)*.5,z,flankWidth,y,true,false);
      }
    }
    // An aisle continues through the tiers, up to the side windows.
    flight(inner*s,cross,PI*.5*s,outer-inner,gap,0,side,8);
    flight(inner*s,(bench+first)*.5,PI*.5*s,outer-inner,first-bench,rearRise,side,6);
    for(let j=0;j<3;j++){
      const z=last+j*returnDepth,level=.421*(j+1);
      platform(s*inner,s*outer,z,z+returnDepth,level,0x986744);
      trim(s*(inner+outer)*.5,z,outer-inner,level,true,true);
      trim(s*inner,z+returnDepth*.5,returnDepth,level,false,false);
    }
    // Short panels at the sides of the entrance stair take up the
    // return between front-facing and inward-facing seats.
    const len=landing-descent,delta=inner-stair;
    for(let j=0;j<10;j++){
      const y=entry*(j+1)/10;
      platform(s*stair,s*inner,descent+j*len/10,descent+(j+1)*len/10,y,0x71432e);
    }
    platform(s*stair,s*inner,last,descent,.121,0x74432b);
    for(const [h,thick,w,col,m] of [[.157,.371,delta-.059,oak,lacquer],
      [.368,.087,delta-.017,pine,lacquer],[.382,.027,delta,brass,gilt]]){
      put('rail',s*(stair+inner)*.5,entry*.5+h,(landing+descent)*.5,
        hypot(len,entry)+.028,thick,w,col,m,-PI/2,atan2(entry,len));
    }
    const sx=s*(stair+inner)*.5;
    lamp(sx,0,descent-.138,1.157);
    put('plate',sx,entry+.154,landing-.045,delta-.003,.327,.391,pine,lacquer);
    put('plate',sx,entry+.304,landing-.045,delta+.023,.058,.429,brass,gilt);
    trim(s*(outer+inner)*.5,landing,outer-inner,entry,true,true);
    // The front of the rostrum stays open. The lamps sit off its steps.
    rail(s*1.638,0,5.259,2.194,2,s*PI/2,.785);
    lamp(s*1.638,0,4.091,1.079);
    lamp(s*1.638,0,6.441,1.079);
    lamp(s*1.416,0,2.261,1.021);
    for(const x of [1.762,1.839]){
      joinery(s*x,-.003,(first+last)*.5,last-first,.018,.031,x>1.8?brass:green,x>1.8?gilt:steel,PI/2);
    }
    // Timber posts on the narrow raised return have rings inset flush
    // with the edge. Two threads of dull brass meet each corner cap.
    for(const x of [stair+.099,inner-.11]){
      roundBeam([x*s,.388,descent],[x*s,entry+.388,landing],.018,brass,gilt);
    }
  }
  for(const z of [landing+.317,landing+.407,front-1.27]){
    joinery(0,entry-.001,z,wall*2,.013,.037,brass,gilt);
  }
  // Join the transverse steps in front of the two-seat writing bench.
  flight(0,first,PI,returnRun,inner*2,0,rearRise,2);
  platform(-inner,inner,bench+returnRun,first-returnRun,rearRise);
  flight(0,bench+returnRun,PI,returnRun,inner*2,rearRise,.592,2);
}
