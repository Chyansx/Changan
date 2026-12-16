// All offsets are measured from the top of the woven floor mat.
function jingweiReeds(work){
  const {put,mat,geo,sheets,patch,surfaceGeometry,turned,sides}=work;
  const {PI,sin,cos,atan2,round,abs}=Math;
  const p=jingweiPlan,floor=p.deskLevel+p.matRise,board=.038;
  const wine=0x5c2d26,ebony=0x361f1d,russet=0x874432,brass=0xb5824e;
  const corner=[[.91,1],[-.91,1],[-1,.91],[-1,-.91],[-.91,-1],[.91,-1],[1,-.91],[1,.91],[.91,1]];

  // A folded edge on all four sides. The return is visible inside the mouth.
  const hoop=[[.969,-.5],[1,-.33],[1,.32],[.975,.5],[.86,.5],[.86,-.5],[.969,-.5]];
  patch('jwReedHoop',8,6,(u,v)=>{
    const [x,z]=corner[round(u*8)],[r,y]=hoop[round(v*6)];
    return [x*r,y,z*r,u,v];
  },false);
  const flare=.071,radius=y=>.135+flare*y;
  patch('jwReedMat',1,1,(u,v)=>{
    const y=.034+.392*v,r=radius(y);
    return [(1-2*u)*r,y,r,u,v];
  });

  // Independent wefts, with the warp showing through their narrow gaps.
  // Preserve continuous face UVs for the finer strands in the basket finish.
  const xyz=[],uv=[],idx=[];
  for(let row=0;row<12;row++){
    for(let edge=0;edge<2;edge++)for(let col=0;col<=16;col++){
      const y=.047+.0305*row+.027*edge,r=radius(y),u=col/16;
      const relief=.007+.006*cos(PI*(row+col*.5));
      const k=xyz.length/3;
      xyz.push((1-2*u)*r,y,r+relief);
      uv.push(u,(y-.034)/.392);
      if(edge&&col)idx.push(k-18,k-1,k,k-18,k,k-17);
    }
  }
  geo.jwReedWeft=surfaceGeometry(xyz,uv,idx);
  sheets.add('jwReedWeft');

  // A hollow rolled edge, with planar UVs centred on the axis of the paper.
  patch('jwReedSheet',16,1,(u,v)=>[-sin(2*PI*u),v,cos(2*PI*u),u,v]);
  const lip=[[1,0],[.955,.082],[.35,.082],[.303,-.47]];
  patch('jwReedEnd',16,3,(u,v)=>{
    const [r,y]=lip[round(v*3)],x=-r*sin(2*PI*u),z=r*cos(2*PI*u);
    return [x,y,z,.5+.5*x,.5+.5*z];
  },false);
  turned('jwReedTie',[[.979,-.5],[1.063,-.39],[1.063,.39],[.979,.5]],16);
  geo.jwReedTie.normalizeNormals();
  patch('jwReedLeaf',12,5,(u,v)=>{
    const a=2.79*(.5-u),r=1.02+v*v*(.32+.54*u+.09*sin(2*PI*u));
    return [r*sin(a),v+v*v*(.044-.07*u+.014*sin(PI*u)),r*cos(a),u,v];
  });
  const paper=[0xd5b98c,0xecdcb7,0xbca17d,0xe3cda9,0xcbb492];
  const cords=[0x743c2e,0x57494a,0x976138,0x494c45];
  // Each roll fans away from the others. The bottom rim rests on the board.
  const rolls=[[-.078,-.069,.033],[.005,-.083,.028],[.084,-.041,.032],
    [-.079,.032,.029],[0,.077,.031],[.085,.065,.028],[0,0,.026]];
  function papers(x,z,id){
    const turn=(id%4)*PI/2,count=5+id%3;
    for(let i=0;i<count;i++){
      const [a,b,r]=rolls[i],j=i+id*3;
      const X=x+a*cos(turn)+b*sin(turn),Z=z+b*cos(turn)-a*sin(turn);
      const yaw=turn+atan2(a,b),tilt=i===6 ? .006 : i===4 ? .029 : .028+.025*(.5+.5*sin(j*2.7));
      const h=.883+.204*((i*5+id*3)%11)/10;
      const y=floor+board+r*sin(tilt),tie=h*(.68+.037*(j%3));
      function add(shape,t,w,length,color,finish){
        const d=t*sin(tilt);
        put(shape,X+d*sin(yaw),y+t*cos(tilt),Z+d*cos(yaw),w,length,w,color,finish,yaw,0,tilt);
      }
      add('jwReedSheet',0,r,h,paper[j%5],mat.sheet);
      add('jwReedEnd',h,r,r,0xe7d2ab,mat.folio);
      if(j%3===1)add('pin',h-.006,.66*r,.045,wine,mat.lacquer);
      add('jwReedTie',tie,r,.015+.004*(j%4),cords[j%4],mat.felt);
      if(j%3===0)add('jwReedTie',tie-.024,r,.007,0x9d754b,mat.felt);
      if(i===4)add('jwReedLeaf',tie,r,h-tie,paper[(j+1)%5],mat.sheet);
    }
  }
  p.hampers.forEach(([index,hand,dz],id)=>{
    const [cx,cz]=p.desks[index],x=cx+1.562*hand,z=cz+dz;
    for(const s of sides)put('rail',x,floor+.007,z+s*.102,.277,.014,.042,ebony,mat.lacquer);
    put('plate',x,floor+.025,z,.295,.026,.295,0x614332,mat.lacquer);
    for(const [y,h,tint]of [[.034,.029,wine],[.143,.016,0x69402f],[.282,.021,wine],
      [.424,.025,0x69402f],[.482,.034,0x723b29]]){
      const r=radius(y)+.019;
      put('jwReedHoop',x,floor+y,z,r,h,r,tint,mat.lacquer);
    }
    for(let face=0;face<4;face++){
      const yaw=face*PI/2,{lay}=courtBay(work,x,z,yaw);
      lay('jwReedMat',0,floor,0,1,1,1,0x633f2c,mat.basket);
      lay('jwReedWeft',0,floor,0,1,1,1,id%2?0xa5744b:0x9b6946,mat.basket);
      // One corner upright belongs to each side. All seven intermediate
      // splints run up to the lip, leaving open slots above the upper hoop.
      const mid=.252,r=radius(mid);
      lay('stile',r+.001,floor+mid,r+.001,.021,.455,.021,0x74432f,mat.lacquer,
        -Math.atan(flare),Math.atan(flare));
      for(let j=-3;j<=3;j++){
        const f=j/4;
        lay('box',f*r,floor+mid,r+.007,.011,.455,.004,0xbb8652,mat.lacquer,
          -Math.atan(flare*f),Math.atan(flare));
      }
      for(const s of sides)lay('box',s*.084,floor+.481,.174,.014,.039,.033,0xab7747,mat.felt);
    }
    papers(x,z,id);
  });

  // The feet splay slightly below a narrow waist. Both long and short
  // aprons are cut to the same ogee and tenon into the square shoulders.
  const leg=[[.016,.031,.011],[.045,.031,.011],[.067,.023,.009],[.22,.019,.003],
    [.394,.021,0],[.523,.026,0],[.571,.032,0],[.638,.032,0]];
  patch('jwReedLeg',8,leg.length-1,(u,v)=>{
    const [x,z]=corner[round(u*8)],[y,r,d]=leg[round(v*(leg.length-1))];
    return [x*r+d,y,z*r+d,u,v];
  },false);
  const section=[[.003,.015],[.01,.019],[.017,.015],[.071,.015],[.078,.011],[.078,-.015],[.003,-.015],[.003,.015]];
  patch('jwReedApron',20,section.length-1,(u,v)=>{
    const x=1-2*u,[h,z]=section[round(v*(section.length-1))];
    const drop=.076*abs(x)**6+.008*cos(PI*3*x);
    return [x,.56+h-drop*(1-h/.078),z,u,v];
  },false);

  function bundle(x,z,top,id){
    const {at,lay}=courtBay(work,x+.018,z-.009,id ? .074 : -.103);
    const cover=id?0xa98c69:0x696651;
    lay('plate',0,top+.003,0,.543,.006,.326,cover,mat.book);
    for(let i=0;i<4;i++){
      lay('plate',.002*sin(i*3),top+.012+.012*i,.002*cos(i*4),
        .531-.004*(i%2),.012,.314,paper[(i+id)%5],mat.sheet);
    }
    lay('plate',0,top+.057,0,.543,.006,.326,cover,mat.book);
    // Cloth tapes turn down over the paper edges. The narrower cross-tape
    // passes over them at the knot.
    const string=0x65342b;
    for(const s of sides){
      lay('box',s*.157,top+.061,0,.016,.004,.33,string,mat.felt);
      for(const side of sides)lay('box',s*.157,top+.031,.163*side,.016,.062,.004,string,mat.felt);
      lay('box',.271*s,top+.032,-.008,.004,.064,.012,string,mat.felt);
    }
    lay('box',0,top+.063,-.008,.546,.004,.012,string,mat.felt);
    lay('bead',-.157,top+.066,-.008,.037,.016,.027,0x784736,mat.felt);
    for(const s of sides)work.roundBeam(at(-.157,top+.067,-.008),
      at(-.157+s*.048,top+.062,s*.054),.0035,string,mat.felt,'pin');
  }
  p.trays.forEach(([index,hand,dz],id)=>{
    const [cx,cz]=p.desks[index],x=cx+hand*1.791,z=cz+dz;
    for(let face=0;face<4;face++){
      const yaw=face*PI/2,{lay}=courtBay(work,x,z,yaw);
      const w=face%2 ? .188 : .302,d=face%2 ? .302 : .188;
      lay('jwReedLeg',w,floor,d,1,1,1,wine,mat.lacquer);
      lay('plate',w+.011,floor+.01,d+.011,.066,.02,.066,ebony,mat.lacquer);
      lay('plate',w+.011,floor+.042,d+.011,.064,.009,.064,brass,mat.gilt);
      lay('jwReedApron',0,floor,d,w,1,1,russet,mat.lacquer);
      lay('rail',0,floor+.196,d+.004,w*2,.03,.025,ebony,mat.lacquer);
      lay('rail',0,floor+.614,d+.018,w*2-.052,.006,.006,brass,mat.gilt);
    }
    put('plate',x,floor+.644,z,.706,.016,.48,ebony,mat.lacquer);
    put('plate',x,floor+.667,z,.734,.032,.51,0x7d3929,mat.lacquer);
    bundle(x,z,floor+.683,id);
  });
}
