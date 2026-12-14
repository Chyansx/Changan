// Tangential positions (arc length on a 7.3 m reference circle) and
// radii describe the silhouette of one half of the five upper castings.
function hongluBarrelForms(T,geo){
  const {PI,cos,sin}=Math;
  const panels=[
    [[1.286,6.913],[1.286,7.793],[1.394,7.793],[1.394,8.814],
      [2.331,8.814],[2.331,8.301],[2.106,8.301],[2.106,7.793],
      [3.071,7.793],[3.071,8.157],[4.113,8.157],[4.113,6.913],
      [3.488,6.913],[3.488,7.122],[2.408,7.122],[2.408,6.913]],
    [[4.221,7.164],[4.221,8.173],[5.462,8.173],[5.462,8.042],
      [5.94,8.042],[5.94,6.902],[4.786,6.902],[4.786,7.164]],
    [[6.038,6.968],[6.038,7.975],[6.504,7.975],[6.504,8.127],
      [7.764,8.127],[7.764,7.185],[7.137,7.185],[7.137,6.968]],
    [[7.862,6.922],[7.862,8.028],[9.323,8.028],[9.323,7.205],
      [9.033,7.205],[9.033,6.922]],
    [[9.421,7.106],[9.421,8.091],[10.58,8.091],[10.58,7.914],
      [10.903,7.914],[10.903,6.886],[10.266,6.886],[10.266,7.106]]
  ];
  // Gilded square spirals return into the background. The raised
  // strip joins its own border without crossing the slot to the next.
  const steps=[
    [[1.508,7.724],[1.508,8.642],[2.155,8.642],[2.155,8.448],[1.926,8.448],
      [1.926,8.284],[1.704,8.284],[1.704,7.724]],
    [[1.734,6.954],[1.734,7.218],[1.972,7.218],[1.972,7.358],[1.585,7.358],[1.585,6.954]],
    [[2.157,7.782],[2.157,7.49],[2.71,7.49],[2.71,7.372],[3.574,7.372],
      [3.574,7.772],[3.254,7.772],[3.254,7.63],[3.43,7.63],[3.43,7.511],
      [2.857,7.511],[2.857,7.625],[2.301,7.625],[2.301,7.782]],
    [[4.716,7.209],[4.716,7.681],[5.334,7.681],[5.334,7.293],[5.025,7.293],
      [5.025,7.438],[5.206,7.438],[5.206,7.543],[4.86,7.543],[4.86,7.209]],
    [[6.101,7.436],[6.714,7.436],[6.714,7.818],[7.417,7.818],[7.417,7.405],
      [7.045,7.405],[7.045,7.541],[7.269,7.541],[7.269,7.676],[6.858,7.676],
      [6.858,7.299],[6.101,7.299]],
    [[8.239,7.968],[8.239,7.381],[8.798,7.381],[8.798,7.752],[8.493,7.752],
      [8.493,7.606],[8.656,7.606],[8.656,7.515],[8.38,7.515],[8.38,7.968]],
    [[9.811,7.154],[9.811,7.797],[10.311,7.797],[10.311,7.403],
      [10.034,7.403],[10.034,7.543],[10.176,7.543],[10.176,7.664],
      [9.949,7.664],[9.949,7.154]]
  ];
  function arc(points,padding=0){
    const loop=padding?hongluInset(points,padding):points,outline=[];
    for(let i=0;i<loop.length;i++){
      const [u,r]=loop[i],[v,R]=loop[(i+1)%loop.length];
      const n=Math.max(1,Math.ceil(Math.abs(u-v)/.29));
      for(let j=0;j<n;j++){
        const a=(u+(v-u)*j/n)/7.3,b=r+(R-r)*j/n;
        outline.push(new T.Vector2(b*sin(a),b*cos(a)));
      }
    }
    return new T.Shape(outline);
  }
  hongluPlate(T,geo,'hongluThunder',panels.map(p=>arc(p)),3.366,.038);
  hongluPlate(T,geo,'hongluThunderLip',panels.map(p=>arc(p)),.164,.019);
  hongluPlate(T,geo,'hongluThunderField',panels.map(p=>arc(p,.094)),.123,.016);
  hongluPlate(T,geo,'hongluThunderKey',steps.map(p=>arc(p)),.093,.012);
  // The beaded edge returns over the broad top of the guard. Interrupt
  // it at each joint so that the five pieces still read separately.
  const crowns=[];
  for(const loop of panels)for(const [i,[u,r]] of loop.entries()){
    const [v,h]=loop[(i+1)%loop.length];
    if(h===r&&r>7.7&&v>u+.21)crowns.push(arc([[u+.048,r-.026],[v-.048,r-.026],
      [v-.048,r+.028],[u+.048,r+.028]]));
  }
  hongluPlate(T,geo,'hongluThunderCord',crowns,.084,.013);

  // The convex timber planks share a narrow seam. Roll off their long
  // edges before they vanish beneath the lip and the two hoop seats.
  const plank=[],half=PI/32-.0021;
  for(const [z,r] of [[-1.852,6.898],[-1.481,7.125],[-1.064,7.254],[-.541,7.369],
    [0,7.416],[.541,7.369],[1.064,7.254],[1.481,7.125],[1.852,6.898]]){
    plank.push(new T.Vector2(r,z));
  }
  const board=geo.hongluStave=new T.LatheGeometry(plank,8,PI-half,half*2);
  const pos=board.attributes.position;
  for(let i=0;i<pos.count;i++){
    const column=Math.floor(i/plank.length);
    if(column===0||column===8)pos.setZ(i,pos.getZ(i)+.168);
    if(column===1||column===7){
      const r=plank[i%plank.length].x;
      const a=(column===1?-1:1)*(half-.006);
      pos.setXYZ(i,-r*sin(a),pos.getY(i),-r*cos(a));
    }
  }
  board.computeVertexNormals();
  // One central eye between the two cheeks of a swivel. The top bar
  // of the long, hollow link passes through the eye, with play inside it.
  function roundRect(w,b,t,r){
    const outline=[],x=w*.5-r;
    for(const [i,h,k] of [[0,x,t-r],[1,-x,t-r],[2,-x,b+r],[3,x,b+r]]){
      for(let j=0;j<=3;j++){
        const a=(i+j/3)*PI/2;
        outline.push(new T.Vector2(h+r*cos(a),k+r*sin(a)));
      }
    }
    return outline;
  }
  const swivel=new T.Shape(roundRect(.393,-.191,.429,.17));
  swivel.holes.push(new T.Path().absarc(0,0,.135,0,PI*2,true));
  hongluPlate(T,geo,'hongluSwivel',swivel,.141,.016);
  const link=new T.Shape(roundRect(.399,-.777,.057,.084));
  link.holes.push(new T.Path(roundRect(.218,-.681,-.039,.041)));
  hongluPlate(T,geo,'hongluPendant',link,.129,.014);
  // Keep the middle bevel even at a distance. It is the bearing
  // surface between the loop and the pierced eye.
  for(const part of [geo.hongluSwivel,geo.hongluPendant])part.userData.profiles.shift();
  hongluPlate(T,geo,'hongluClamp',[[-.345,.196],[-.213,.352],[.213,.352],[.345,.196],
    [.345,-.136],[.218,-.242],[.166,-.377],[-.166,-.377],[-.218,-.242],[-.345,-.136]],.927,.034);
}

function buildHongluBarrel(work,x,D,cy){
  const {PI,sin,cos}=Math,turn=PI/2;
  const {sides,put,wood,brass}=work;
  const sea=0x235e54,gold=0xde9d52,leaf=0xffce70,bronze=0x935032,
    dark=0x502c24,red=0x773024;
  put('hongluShell',x,cy,D,14.656,4.157,14.656,dark,wood,0,0,turn);
  put('hongluDais',x,cy,D,14.91,.613,14.91,sea,76,0,0,turn);
  for(const s of sides){
    const a=s>0?0:PI;
    put('hongluThunder',x,cy,D,1,1,1,0x316355,76,a);
    for(const q of sides){
      put('hongluThunderLip',x,cy,D+q*1.724,1,1,1,0xcb8744,78,a);
      put('hongluThunderField',x,cy,D+q*1.817,1,1,1,sea,76,a);
      put('hongluThunderKey',x,cy,D+q*1.895,1,1,1,gold,78,a);
    }
    put('shaft',x+s*7.23,cy-1.1,D,1.977,2.364,1.977,bronze,79,0,turn);
  }
  for(const q of sides){
    const a=q>0?0:PI;
    put('hongluRim',x,cy,D+1.886*q,14.14,.96,14.14,0x427e75,73,a,0,turn);
    put('hongluSkin',x,cy,D+2.273*q,11.952,11.952,1,0xf4c692,34,a);
    put('wire',x,cy,D+2.356*q,12.172,12.172,10.619,leaf,brass);
    put('wire',x,cy,D+2.353*q,13.51,13.51,14.782,gold,brass);
    put('milled',x,cy,D+.752*q,14.976,14.976,8.767,bronze,79);
    for(let i=0;i<32;i++){
      const t=i*PI/16;
      put('hongluStud',x+6.392*sin(t),cy+6.392*cos(t),D+2.354*q,.471,.354,.471,
        i%2?0xbc7942:0xc78950,80,a,0,turn);
    }
  }

  work.near(x,D,d=>{
    const {put}=d;
    for(let j=0;j<32;j++)
      put('hongluStave',x,cy,D,1,1,1,[red,0x702f20,0x843721,0x7e3023][j%4],wood,0,-j*PI/16,turn);
    for(const q of sides){
      const face=q>0?0:PI;
      const point=(a,r,k)=>[x+sin(a)*r,cy+cos(a)*r,D+k*q];
      put('wire',x,cy,D+.279*q,15.076,15.076,11.36,0xb0733a,78);
      for(const s of sides){
        put('hongluThunderCord',x,cy,D+q*1.342,1,1,1,0xc08749,78,s>0?0:PI);
        for(const [u,r] of [[1.874,8.814],[3.562,8.157],[4.842,8.173],
          [7.111,8.127],[8.589,8.028],[9.973,8.091]]){
          const t=s*u/7.3;
          put('hongluStud',...point(t,r-.009,.985),.237,.159,.237,0xbd8449,80,0,-t);
        }
      }
      for(let j=0;j<32;j++){
        const a=(j+.5)*PI/16;
        // Each dog clamps a stave to the central band. They are omitted
        // underneath the overhanging castings and shoulder pivots.
        if(cos(a)>-.268||cos(a)<-.991)continue;
        put('tablet',...point(a,7.423,.394),.342,.133,.566,bronze,79,0,-a);
        put('hongluStud',...point(a,7.485,.445),.182,.121,.182,gold,80,0,-a);
      }
      for(const s of sides)for(const [j,theta] of [.373,.637,.889].entries()){
        const a=s*(PI-theta);
        const [u,y]=point(a,7.273,0);
        const yaw=s*q*(.088+.027*j),tilt=s*(j===1?-.132:.074);
        const z=D+q*2.137,Y=y-.468;
        put('hongluClamp',u,y,D+q*1.353,1,1,1,0x286955,76,0,s*theta);
        put('collar',u,y-.113,D+q*1.874,.502,.214,.502,bronze,79,face,0,turn);
        put('shaft',u,y-.113,D+q*2.079,.262,.501,.262,dark,79,face,0,turn);
        put('hongluSwivel',u,Y,z,1,1,1,bronze,79,yaw+turn);
        put('hongluStud',u,y-.113,D+q*2.326,.328,.214,.328,0xc48646,80,face,0,turn);
        // Seat the tilted top bar on the inside radius of its eye.
        const rest=[.0534,.0454,.0445][j];
        put('hongluPendant',u,Y-rest,z,1,.93+.084*j,1,0x975238,79,yaw,tilt);
      }
    }
  });
}
