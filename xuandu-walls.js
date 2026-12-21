// Centre lines are in world metres. Each gap is left out of the ground
// collision list, including the space below the two covered wickets.
function xuanduWalls(work){
  const {T,geo,mat,put,sides,surfaceGeometry,roundBeam}=work;
  const {PI,sin,abs,min,max,round,ceil,atan2}=Math;
  const p=xuanduPaint,{gate,west}=xuanduPlan,{lower,ease}=xuanduLand;
  const mix=(a,b,t)=>a+(b-a)*t;
  const routes=work.xuanduWalls=[];
  function boundary(name,radius,points){
    routes.push({name,radius,points});
  }
  const fabrics=[];
  function finish(name,colour,mode){
    const fabric={name:'xtCloudwall'+name,colour,mode,xyz:[],uv:[],indices:[]};
    fabrics.push(fabric);
    return fabric;
  }
  const granite=finish('Granite',0x706e66,mat.ashlar),stone=finish('Stone',0x92968f,mat.ashlar);
  const lime=finish('Lime',p.pale,mat.plaster),slate=finish('Tile',p.slate,mat.glaze);
  const dark=finish('Lining',p.soot,mat.inkwood),oak=finish('Oak',p.wood,mat.oak);
  const metal=finish('Copper',p.iron,mat.bronze),brass=finish('Fillet',p.brass,mat.gilt);
  const jade=finish('Lattice',p.green,mat.jade);

  // A row of a sweep is a section in (up, out), counterclockwise when
  // viewed from its far end. Seams between unlike finishes stay sharp.
  function strip(f,n,m,sample,flip=false){
    const {xyz,uv,indices}=f;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const [x,y,z,u=i/n,v=j/m]=sample(i,j),b=xyz.length/3;
      xyz.push(x,y,z);uv.push(u,v);
      if(i&&j){
        const a=b-m-2;
        if(flip)indices.push(a,b,a+1,a,b-1,b);
        else indices.push(a,a+1,b,a,b,b-1);
      }
    }
  }
  const rect=(lo,hi,d)=>[[lo,-d],[hi,-d],[hi,d],[lo,d]];
  function run(f,n,profile,point,caps=true){
    const rows=Array.from({length:n+1},(_,i)=>profile.map(([a,b])=>point(i/n,a,b)));
    for(let k=0;k<profile.length;k++){
      strip(profile[k][2]||f,n,1,(i,j)=>rows[i][(k+j)%profile.length]);
    }
    if(!caps)return;
    const triangles=T.ShapeUtils.triangulateShape(profile.map(([h,d])=>new T.Vector2(h,d)),[]);
    for(const i of [0,n]){
      if(Array.isArray(caps)&&!caps[i?1:0])continue;
      const start=f.xyz.length/3;
      for(const [j,xyz] of rows[i].entries()){
        f.xyz.push(xyz[0],xyz[1],xyz[2]);f.uv.push(profile[j][0],profile[j][1]);
      }
      for(const [a,b,c] of triangles)f.indices.push(start+a,start+(i?b:c),start+(i?c:b));
    }
  }

  // The two pitches and their folded lower lining close on the same drip.
  // Tile coordinates count courses round the bend, including at the joints.
  function cover(length,place,half,rise,thick,hood=false){
    const tiles=round(length/(hood?.338:.38)),n=tiles*3,r=hood?5:2;
    const slope=q=>rise*(1-abs(q))**1.7;
    const skin=(i,j,top)=>{
      const t=i/n,q=(j-r)/r,a=abs(q);
      const tile=.013+(i%3===0?.051*(.74+.26*a):0);
      return [...place(t,slope(q)+(top?tile:-thick),q*half),i/3,a*half/.308];
    };
    for(const j of [0,r]){
      strip(slate,n,r,(i,k)=>skin(i,j+k,true));
      strip(oak,tiles,r,(i,k)=>skin(i*3,j+k,false),true);
    }
    // Three intervals above share a single timber span below. Keep their
    // common boundary indexed as a fan, without a crack at tight corners.
    for(const k of [0,1]){
      const row=k*2*r;
      for(let i=0;i<tiles;i++){
        const a=dark.xyz.length/3;
        for(const q of [skin(i*3,row,false),skin(i*3,row,true),skin(i*3+1,row,true),
          skin(i*3+2,row,true),skin(i*3+3,row,true),skin(i*3+3,row,false)]){
          dark.xyz.push(q[0],q[1],q[2]);dark.uv.push(q[3],q[4]);
        }
        for(const [b,c,d] of [[0,1,2],[0,2,5],[2,3,5],[3,4,5]]){
          dark.indices.push(a+b,a+(k?d:c),a+(k?c:d));
        }
      }
      strip(dark,r*2,1,(i,j)=>skin(k*n,i,j),k===0);
    }
    const count=ceil(length/.71),c=hood?1.53:1;
    run(metal,count,[[-.025,-.099],[.061,-.099],[.11,-.057,brass],[.11,.057],[.061,.099],[-.025,.099]],
      (t,y,d)=>place(t,rise+y*c,d*c));
    for(const s of sides){
      strip(brass,tiles,2,(i,j)=>place(i/tiles,-.08+(j-1)*.029,s*(half+(j===1?.037:-.022))),s>0);
    }
  }

  // The lattice follows the masonry rather than an inserted flat pane.
  // The bevel returns from each face into the clear, octagonal reveal.
  function flower(mid,frame,plaster){
    const a=.78,b=.355;
    const loop=[[b,a],[a,b],[a,-b],[b,-a],[-b,-a],[-a,-b],[-a,b],[-b,a],[b,a]];
    const place=(x,y,d)=>{
      const f=frame(mid+x);
      return f.at(f.g+1.389+y,d);
    };
    for(const [x,X,h,H] of [[-a,-b,b,a],[-b,b,a,a],[b,a,a,b]]){
      const lip=(f,t)=>f.g+1.389+mix(h,H,t),sill=(f,t)=>f.g+1.389-mix(h,H,t);
      plaster(mid+x,mid+X,null,sill);
      plaster(mid+x,mid+X,lip,null);
    }
    for(const s of sides)strip(lime,1,1,(i,j)=>place(s*a,(2*i-1)*b,(2*j-1)*.322),s<0);
    const rim=(t,r,d)=>{
      const j=min(7,Math.floor(t*8)),v=t*8-j;
      const [x,y]=loop[j],[X,Y]=loop[j+1];
      return place(mix(x,X,v)*(1+r),mix(y,Y,v)*(1+r),d);
    };
    run(oak,8,[[-.107,-.328],[-.067,-.37],[.08,-.37],[.116,-.328],
      [.116,.328],[.08,.37],[-.067,.37],[-.107,.328]],rim,false);
    run(jade,8,rect(-.135,-.082,.19),rim,false);
    for(const s of sides)run(brass,8,rect(-.018,.023,.017),
      (t,y,d)=>rim(t,y,s*.376+d),false);
    const loom=(a,b)=>roundBeam(place(...a),place(...b),.033,p.green,mat.jade,'pin');
    for(let i=-2;i<=2;i++){
      const x=.218*i,h=min(.696,1.009-abs(x));
      loom([x,-h,0],[x,h,0]);
    }
    for(const s of sides){
      loom([-.704,s*.238,0],[.704,s*.238,0]);
      for(const k of sides){
        loom([0,k*.479,.018*s],[k*s*.44,0,.018*s]);
        const f=frame(mid+k*.218);
        put('shield',...f.at(f.g+1.389+s*.238,0),.129,.139,.114,p.brass,mat.bronze,f.yaw);
      }
    }
  }

  function wall(name,points,{start=false,end=false,water=false,north=false,windows=[]}={}){
    const path=new T.CurvePath(),v=(x,z)=>new T.Vector3(x,0,z);
    let a=v(...points[0]);
    for(const row of points.slice(1)){
      const b=v(...row.slice(-2));
      path.add(row.length===2?new T.LineCurve3(a,b):
        new T.CubicBezierCurve3(a,v(...row),v(...row.slice(2)),b));
      a=b;
    }
    const length=path.getLength(),cache=new Map(),n=ceil(length/.624);
    const along=u=>path.getPoint(min(1,max(0,u/length)));
    const grade=u=>{const {x,z}=along(u);return max(0,lower(x,z)[0])};
    function frame(u){
      if(cache.has(u))return cache.get(u);
      const {x,z}=along(u),q=along(u+.001).sub(along(u-.001)).normalize();
      const yaw=-atan2(q.z,q.x),at=(y,d)=>[x-q.z*d,y,z+q.x*d];
      const r=length-u;
      // Average a course over a few metres to avoid carrying small bumps
      // in the turf up into the eaves. Bury both toes below the crossfall.
      let g=(grade(u-1.4)+2*grade(u)+grade(u+1.4))*.25;
      if(water)g=mix(.424,g,ease((r-6.45)/3.25));
      const h=g+(north?3.04:3.24)+.133*sin(u*.41)*sin(u*.149)
        +.276*((start?ease((2.65-u)/2.65):0)+(end?ease((2.65-r)/2.65):0));
      const low=min(...[-.436,0,.436].map(d=>lower(x-q.z*d,z+q.x*d)[0]))-.176;
      const f={x,z,g,h,low,yaw,at};
      cache.set(u,f);
      return f;
    }
    const line=Array.from({length:n+1},(_,j)=>{
      const {x,z}=frame(j*length/n);
      return [x,z];
    });
    boundary(name,.47,line);
    const ground=water?length-6.443:length;
    run(granite,ceil(ground/.624),rect(0,1,.397),(t,k,d)=>{
      const f=frame(ground*t);
      return f.at(k?f.g+.231:f.low,d);
    });
    const bed=(t,y,d)=>{const f=frame(t*length);return f.at(f.g+y,d)};
    const crown=(t,y,d)=>{const f=frame(t*length);return f.at(f.h+y,d)};
    run(stone,n,[[.183,-.433],[.271,-.433],[.316,-.373],[.316,.373],[.271,.433],[.183,.433]],bed);
    run(oak,n,[[-.776,-.399],[-.403,-.399],[-.204,0],[-.403,.399],[-.776,.399]],crown);
    for(const s of sides){
      strip(metal,n,2,(i,j)=>crown(i/n,-.678+(j-1)*.061,s*(j===1?.43:.384)),s>0);
      strip(brass,n,2,(i,j)=>crown(i/n,-.678+(j-1)*.017,s*(j===1?.443:.405)),s>0);
    }
    cover(length,(t,y,d)=>crown(t,y-.419,d),.917,.309,.152);
    // The rafter ends land on a projecting tie and penetrate the soffit.
    const count=round(length/.765);
    for(let i=0;i<count;i++){
      const f=frame(length*(i+.5)/count);
      for(const s of sides){
        roundBeam(f.at(f.h-.44,s*.327),f.at(f.h-.596,s*.847),.046,p.teak,mat.oak);
      }
    }
    function plaster(a,b,lo,hi){
      run(lime,ceil((b-a)/.57),rect(0,1,.322),(t,k,d)=>{
        const f=frame(mix(a,b,t));
        return f.at(k?(hi?hi(f,t):f.h-.712):(lo?lo(f,t):f.g+.265),d);
      },[a===0,b===length]);
    }
    const offset=start?.18:1.39,limit=water?ground-.09:length-(end?.18:1.39);
    const panels=round((limit-offset)/4.33);
    const post=i=>mix(offset,limit,i/panels);
    let left=0;
    for(const j of windows){
      const u=post(j+.5);
      plaster(left,u-.78);
      flower(u,frame,plaster);
      left=u+.78;
    }
    plaster(left,length);
    for(let i=0;i<=panels;i++){
      const {x,z,g,h,yaw}=frame(post(i)),{lay}=courtBay(work,x,z,yaw);
      lay('stile',0,(g+h-.282)*.5,0,.217,h-g-.626,.771,p.wood,mat.oak);
      lay('plate',0,g+.256,0,.378,.318,.904,p.stone,mat.ashlar);
      lay('box',0,g+.454,0,.264,.109,.818,p.iron,mat.bronze);
      lay('box',0,h-.808,0,.397,.164,.853,p.teak,mat.oak);
      lay('rail',0,h-.65,0,.188,.156,1.414,p.wood,mat.oak);
      for(const s of sides){
        lay('shield',0,h-.65,.71*s,.102,.113,.048,p.brass,mat.gilt);
        lay('box',0,g+.521,s*.38,.267,.036,.038,p.brass,mat.gilt);
      }
    }
    for(const s of sides){
      if(!(s<0?start:end))continue;
      const {x,z,g,h,yaw}=frame(s<0?0:length),{lay,at}=courtBay(work,x,z,yaw);
      lay('plate',0,g+.26,0,.533,.556,1.055,p.stone,mat.ashlar);
      lay('stile',0,(g+h-.18)*.5,0,.321,h-g-.76,.894,p.wood,mat.oak);
      lay('rail',0,h-.649,0,.201,.175,1.848,p.teak,mat.oak);
      for(const k of sides){
        run(metal,6,rect(-.047,.067,.063),(t,y,d)=>at(-k*d,h-.419+.309*(1-t)**1.7+y,t*.941*k));
      }
    }
  }

  // Segmental water arches, springing from the bank and sharing a single
  // stone cutwater at the turn. The low western arch shores the old return.
  const X=west.x+7.057,Z=west.z+18.427;
  function arch(x,z,yaw,width,head,rise,depth){
    const {at}=courtBay(work,x,z,yaw),span=width*.5;
    const vault=(t,h,d)=>{
      const a=2*t-1;
      return at(span*a,head-.265-rise*a*a+h,d);
    };
    run(granite,24,rect(0,1,depth),(t,k,d)=>k?at(width*(t-.5),head,d):vault(t,0,d));
    for(let i=0;i<13;i++){
      const f=i===6?granite:stone;
      run(f,2,[[0,-depth-.06],[.228,-depth-.06],[.228,depth+.06],[0,depth+.06]],
        (t,y,d)=>vault((i+.011+.978*t)/13,y-.039,d));
    }
    for(const s of sides){
      run(stone,24,rect(.183,.257,.061),(t,y,d)=>vault(t,y,d+s*(depth+.032)));
    }
  }
  function footing(x,z,w,d,h){
    const y=-2.194;
    put('plate',x,(y+h)*.5,z,w,h-y,d,0x706e66,mat.ashlar);
    put('plate',x,h-.102,z,w+.082,.233,d+.071,p.stone,mat.ashlar);
  }
  const stop=Z+6.443;
  footing(X,Z,1.372,1.482,.61);
  footing(X,stop-.352,1.156,.823,.615);
  footing(-59.177,Z,1.525,1.381,.012);
  arch(-56.421,Z,0,4.091,-.044,1.051,.574);
  arch(X,Z+3.21,-PI/2,5.02,.632,1.236,.478);
  boundary('poolFoot',.73,[[X,Z],[-59.67,Z]]);

  // The twin leaves fold on the side of each jamb, keeping even the outer
  // hinges clear of the walk. The low gabled cap spans the entire road.
  function wicket(name,x,z,yaw,half){
    const {lay,at}=courtBay(work,x,z,yaw),w=half+1.023,d=1.589;
    const axis=(u,f=0)=>{const [x,,z]=at(u,0,f);return [x,z]};
    const eave=4.079,rise=.989;
    const cap=(t,h,v)=>{
      const m=2*t-1,q=abs(v/d),tip=abs(m)**8;
      return at(w*m,eave+h+(.137+.311*q*q)*tip,v);
    };
    cover(w*2,cap,d,rise,.189,true);
    lay('rail',0,3.672,0,2*half+.829,.514,.593,p.wood,mat.oak);
    lay('rail',0,3.48,0,2*half+.741,.087,.683,p.green,mat.jade);
    for(const s of sides){
      lay('box',0,3.541,.342*s,2*half+.696,.044,.037,p.brass,mat.gilt);
      lay('box',0,3.826,.315*s,2*half+.726,.084,.083,p.iron,mat.bronze);
      lay('rail',0,4.062,.711*s,2*half+1.4,.234,.238,p.wood,mat.oak);
    }
    lay('rail',0,4.346,0,2*half+1.433,.922,.277,p.wood,mat.oak);
    const joists=round(w/.395);
    for(let i=-joists;i<=joists;i++){
      for(const s of sides){
        const t=.5+.471*i/joists;
        roundBeam(cap(t,-.223,d*.958*s),cap(t,.194,d*.428*s),.053,p.teak,mat.oak);
        roundBeam(cap(t,.194,d*.428*s),cap(t,.792,0),.056,p.wood,mat.oak);
      }
    }
    for(const s of sides){
      const u=half*s,end=(s+1)/2;
      boundary(name+'Pier',.428,[axis(u,-.813),axis(u,.813)]);
      lay('plate',u,.16,0,.816,.572,1.853,p.stone,mat.ashlar);
      lay('stile',u,1.916,0,.318,3.13,.559,p.wood,mat.oak);
      for(const k of sides){
        const v=.647*k;
        lay('pole',u,2.031,v,.365,3.554,.365,p.wood,mat.oak);
        lay('cap',u,.525,v,.511,.241,.511,p.iron,mat.bronze);
        for(const y of [.657,3.166])lay('pole',u,y,v,.396,.046,.396,p.brass,mat.gilt);
        lay('rail',u,3.583,v,.971,.246,.359,p.teak,mat.oak);
        lay('plate',u,3.752,v,.587,.169,.511,p.green,mat.jade);
        lay('rail',u,3.878,v,.305,.204,1.624,p.wood,mat.oak);
        lay('plate',u,3.91,k*1.431,.249,.198,.084,p.iron,mat.bronze);
        lay('shield',u,3.91,k*1.481,.119,.127,.069,p.brass,mat.gilt);
        roundBeam(at(u,3.139,v),at(u-.963*s,3.583,v),.111,p.wood,mat.oak,'pole');
        lay('rail',u-s*.701,3.538,v,1.183,.211,.253,p.wood,mat.oak);
        lay('rail',u-s*.413,3.371,v,.693,.134,.281,p.green,mat.jade);
        const crest=(t,h,b)=>cap(end-k*b/(2*w),h+rise*(1-t)**1.7,k*d*t);
        run(metal,10,rect(-.048,.098,.088),crest);
        run(brass,10,rect(.083,.126,.037),crest);
      }
      run(oak,16,rect(0,1,.118),(t,h,b)=>{
        const v=d*(2*t-1)*.81;
        const y=cap(.5+s*(half+.078)/(2*w),rise*(1-abs(v/d))**1.7-.131,v)[1];
        return at(u+.078*s-b,mix(3.862,y,h),v);
      });
      run(brass,8,[[-.1,-.052],[.031,-.107],[.137,0],[.031,.107],[-.1,.052]],
        (t,h,v)=>cap(end+s*(t*.613-.174)/(2*w),rise+.118+.458*t*t+h*(1-.951*t),v*s*(1-.951*t)));
      const hinge=(half-.421)*s,width=(half-.414)*.5;
      const [a,b]=axis(hinge,-width*.5);
      const door=courtBay(work,a,b,yaw+PI/2);
      boundary(name+'Leaf',.231,[axis(hinge,0),axis(hinge,-width)]);
      door.lay('plate',0,1.921,0,width,2.864,.281,p.wood,mat.oak);
      for(const k of sides){
        door.lay('stile',k*(width/2-.074),1.922,0,.161,2.913,.363,p.wood,mat.oak);
        door.lay('box',0,1.925,k*.141,width-.261,2.49,.057,p.teak,mat.oak);
        for(let i=-2;i<=2;i++){
          door.lay('box',i*(width-.292)/6,1.925,k*.17,.028,2.569,.019,p.wood,mat.oak);
        }
        for(const y of [.686,1.203,2.826,3.219]){
          door.lay('box',0,y,k*.186,width-.037,.127,.041,p.iron,mat.bronze);
          for(let j=-2;j<=2;j++)door.lay('shield',j*width*.219,y,k*.211,.078,.078,.034,p.brass,mat.gilt);
        }
        door.lay('plate',width*.317,1.863,k*.196,.259,.259,.051,p.iron,mat.bronze,PI/4);
        door.lay('pin',width*.317,1.863,k*.256,.126,.09,.126,p.brass,mat.gilt,0,PI/2);
      }
      for(const y of [.683,2.825]){
        lay('rail',s*(half-.273),y,-.182,.543,.151,.132,p.iron,mat.bronze);
        lay('pin',hinge,y,0,.163,.278,.163,p.brass,mat.bronze);
      }
    }
    return axis;
  }

  const W=5.847,E=4.779;
  const westGate=wicket('west',-44,36.74,PI/2+.347,W);
  const eastGate=wicket('east',54.4,47.27,PI/2,E);
  wall('sunset',[
    [-gate.wall,gate.z],[-gate.wall,66.28,-26.031,68.252,-29.012,68.252],
    [-34.766,68.252,-33.421,60.269,-36.683,56.008],
    [-38.752,53.305,-42,52.66,-42,49.942],
    [-42,47.924,...westGate(-W-2.22),...westGate(-W)]
  ],{windows:[3]});
  wall('westBank',[
    westGate(W),[...westGate(W+3.644),-43.45,24.275,-43.45,17.687],
    [-43.45,10.578,-43.451,5.373,-48.156,2.727],
    [-52.337,.376,X,-3.827,X,-9.355],[X,Z]
  ],{water:true,windows:[1,5,9]});
  wall('sunrise',[
    [gate.wall,gate.z],[gate.wall,63.742,25.347,64.489,26.269,64.489],
    [27.191,64.489,27.938,63.742,27.938,gate.z],
    [27.938,59.644,29.718,53.82,32.9,53.82],
    [38.194,53.82,40.214,55.659,46.423,55.659],
    [50.654,55.659,...eastGate(-E-2.716),...eastGate(-E)]
  ],{windows:[2,6]});
  wall('eastBank',[
    eastGate(E),[...eastGate(E+2.335),56.614,39.84,57.878,38.357],
    [59.43,36.52,60.745,35.618,60.745,33.052]
  ],{end:true,windows:[1]});
  wall('cascade',[
    [-7.243,-46.661],[-4.02,-44.865,-2.871,-37.392,-7.861,-35.391]
  ],{start:true,end:true,north:true,windows:[1]});
  wall('bamboo',[
    [11.875,-43.153],[13.66,-37.492,22.305,-35.828,26.536,-39.713]
  ],{start:true,end:true,north:true,windows:[1]});
  for(const {name,colour,mode,xyz,uv,indices} of fabrics){
    geo[name]=surfaceGeometry(xyz,uv,indices);
    put(name,0,0,0,1,1,1,colour,mode);
  }
  return routes;
}
