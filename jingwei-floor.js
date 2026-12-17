// A section follows a polygonal edge. Each station carries the direction
// of the inward offset and the point where its slab disappears under the
// next floor. Corners are shared at the mitre, never overlapping boxes.
function jingweiCourse({geo,put,surfaceGeometry},name,paths,section,c,k){
  const pos=[],uv=[],faces=[];
  for(const path of paths){
    let u=0;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const next=u+Math.hypot(b[0]-a[0],b[1]-a[1]);
      let v=0;
      const point=([x,z,dx,dz,bx,bz],[r,y])=>r===null?[bx,y,bz]:[x+dx*r,y,z+dz*r];
      for(let j=0;j<section.length;j++){
        const s=section[j],t=section[(j+1)%section.length],n=pos.length/3;
        const w=v+Math.hypot(t[1]-s[1],(t[0]??1)-(s[0]??1));
        pos.push(...point(a,s),...point(b,s),...point(b,t),...point(a,t));
        uv.push(u,v,next,v,next,w,u,w);
        faces.push(n,n+1,n+2,n,n+2,n+3);
        v=w;
      }
      u=next;
    }
  }
  geo[name]=surfaceGeometry(pos,uv,faces);
  put(name,0,0,0,1,1,1,c,k);
}

function jingweiFloor(work){
  const p=jingweiPlan,{deskLevel,sideLevel,outerRises,deskRises,deskRun}=p;
  const {sides,box,mat,put,joinery,pole}=work;
  const {steel,gilt,stoneHall:stone,pavement,matting,lacquer}=mat;
  const gold=0xb88a52,honey=0xd6ac65,iron=0x373741;
  const course=(key,...args)=>jingweiCourse(work,'jwCourse'+key,...args);
  box(0,-.214,(p.back+p.front)/2,2*p.width+.44,.428,p.front-p.back+.44,0x514849,pavement);
  const ledges=[],banks=[];
  for(const s of sides){
    const stations=s===1?jingweiEdges:[...jingweiEdges].reverse();
    ledges.push(stations.map(([z,a,b])=>[s*(s===1?b:a),z,s,0,s*(p.side+.142),z]));
    banks.push([stations[0],stations.at(-1)].map(([z])=>[s*p.side,z,s,0,s*(p.width+.16),z]));
  }
  // The head of the hall has clipped corners. A constant offset of its
  // steps keeps the diagonal returns as broad as the straight treads.
  const a=p.daisHalf,b=p.daisWide;
  const slope=p.bevel/(b-a),length=Math.hypot(1,slope);
  const foot=(length-1)/slope,hip=length-slope;
  const z=p.fore-p.bevel;
  const stage=[
    [p.head-b,p.back-.1,1,0],[p.head-b,z,1,-hip],
    [p.head-a,p.fore,foot,-1],[p.head+a,p.fore,-foot,-1],
    [p.head+b,z,-1,-hip],[p.head+b,p.back-.1,-1,0]
  ];
  // Build just a narrow return on the dais. Its uninterrupted top is a
  // single plan cut from stone; the covered edge of the treads meets it.
  function steps(tag,paths,base,top,count,run,face){
    const rise=(top-base)/count;
    for(let i=0;i<count;i++){
      const x=(i+1-count)*run,y=base+i*rise,t=y+rise,last=i===count-1;
      const end=last&&tag!=='Dais'?null:x+run+.063;
      const name=tag+i;
      const band=tag==='Dais'&&i%2===1;
      // The light rush covering continues over the treads to the edge of
      // the passage. Leave the red riser and brass nosing exposed.
      const rush=tag==='Inner';
      const tint=rush?0xc2b499:last?0x706058:i%2?0x81766b:0x736962;
      course(name,paths,[[x,y-.025],[x,t-.049],[x+.053,t-.034],[end,t-.034],[end,base-.029],[x+.056,base-.029]],
        band?0xe9b35c:face,band?gilt:!rush&&i%2?stone:lacquer);
      course(name+'Tread',paths,[[x-.013,t-.055],[x-.025,t-.044],[x-.025,t-.014],
        [x-.012,t],[end,t],[end,t-.055]],tint,rush?matting:tag==='Dais'?stone:pavement);
      course(name+'Slip',paths,[[x-.009,t-.091],[x-.009,t-.079],[x+.013,t-.077],[x+.013,t-.092]],
        tag==='Dais'?honey:0xac7745,gilt);
      if(last||tag==='Dais'&&i===0)course(name+'Cadence',paths,
        [[x-.027,t-.042],[x-.027,t-.021],[x-.019,t-.021],[x-.019,t-.042]],gold,gilt);
    }
  }
  steps('Inner',ledges,0,deskLevel,deskRises,p.tread,0x984542);
  steps('Outer',banks,deskLevel,sideLevel,outerRises,p.outerTread,0x534038);
  steps('Dais',[stage],0,p.high,p.highRises,p.highTread,0x543a2e);
  // The points retreat together with the faces, so there is no coplanar
  // overlap between the tablet and the last nosing.
  const inset=p.highTread+.063;
  const plan=stage.map(([x,z,dx,dz])=>new work.T.Vector2(x+inset*dx,-z-inset*dz));
  const top=new work.T.ExtrudeGeometry(new work.T.Shape(plan),{depth:p.high+.011,bevelEnabled:false});
  top.rotateX(-Math.PI/2);
  work.geo.jwBenchSlab=top;
  put('jwBenchSlab',0,-.011,0,1,1,1,0x635046,pavement);
  // Turquoise lozenges are let into the red returns, just below the top
  // nosing. They follow the mitre, including its change of angle and hand.
  const feather=new work.T.Shape();
  feather.moveTo(-.074,-.028);
  feather.quadraticCurveTo(-.053,.017,.066,.029);
  feather.quadraticCurveTo(.047,-.021,-.074,-.028);
  const chip=work.geo.jwStairJade=new work.T.ExtrudeGeometry(feather,
    {depth:.008,curveSegments:4,bevelThickness:.001,bevelSize:.001,bevelSegments:1});
  chip.translate(0,0,-.004);
  for(const path of ledges){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z;
      if(Math.abs(dx)<.3)continue;
      const len=Math.hypot(dx,dz),n=Math.floor(len/.196);
      // The visible face is on the passage side of each flight.
      const bay=courtBay(work,(x+a)/2,(z+b)/2,Math.atan2(-dz,dx));
      for(let j=0;j<n;j++){
        const w=(j+.5-n/2)*len/n;
        bay.lay('jwStairJade',w,deskLevel-.117,.002,1,1,1,0x488a96,mat.china);
      }
    }
  }
  // A separate rush mat is bound around each bank of desks. The warp runs
  // the length of the room and is aligned across the two facing places.
  for(const [first,last]of [[0,1],[2,3],[4,6],[7,9]]){
    const [x,z0]=p.desks[first],z1=p.desks[last][1];
    const centre=(z0+z1)/2,d=z1-z0+deskRun+.386,w=4.687;
    box(x,deskLevel+p.matRise/2,centre,w,p.matRise,d,0xcac0a4,matting);
    for(const s of sides){
      box(x+s*(w/2-.039),deskLevel+.011,centre,.078,.018,d+.019,0x876142,mat.felt);
      box(x+s*(w/2-.099),deskLevel+.014,centre,.012,.005,d-.143,0x866144,mat.felt);
      box(x,deskLevel+.011,centre+s*(d/2-.039),w-.156,.018,.078,0x91694c,mat.felt);
    }
  }
  // Bridle rails are interrupted for the entrances to the desk banks.
  const finial=[[0,.206],[.059,.206],[.062,.236],[.052,.247],[.049,.276],[.036,.291],[0,.297]];
  work.turned('jwRailTip',finial,8);
  function pin(x,y,z){
    joinery(x,y+.213,z,.086,.429,.084,iron,steel);
    joinery(x,y+.028,z,.116,.067,.117,0x433532,lacquer);
    for(const h of [.066,.329,.407])pole(x,y+h,z,.059,.013,gold,gilt);
    put('jwRailTip',x,y+.185,z,1,1,1,0xb58a52,gilt,Math.PI/8);
  }
  for(const {points,y}of jingweiRailRuns){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],u=points[i][0]-x,v=points[i][1]-z;
      const length=Math.hypot(u,v),n=Math.ceil(length/1.53);
      if(i===1)pin(x,y,z);
      for(let j=1;j<=n;j++)pin(x+j*u/n,y,z+j*v/n);
      const bay=courtBay(work,x+.5*u,z+.5*v,Math.atan2(-v,u));
      bay.lay('rail',0,y+.397,0,length+.025,.081,.093,0x26232a,steel);
      bay.lay('rail',0,y+.423,0,length,.019,.099,0x76513a,gilt);
    }
  }
}
