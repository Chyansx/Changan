// Two differently loaded spans share the socket on the dyer's umbrella.
// The other two ends are clamped to existing uprights, outside the stairs.
function guishiFestoons(work){
  const {T,geo,mat,put,roundBeam,surfaceGeometry,sides}=work,p=guishiPaint;
  const {PI,sin,cos,abs,max}=Math,tau=2*PI;
  const offset=([x,y,z],h,u=0,v=0)=>[x+u,y+h,z+v];
  const mix=(A,B,t)=>A.map((a,i)=>a+(B[i]-a)*t);
  const pin=(a,b,r,c,k)=>roundBeam(a,b,r,c,k,'pin');
  const timber=(a,b,r,c=p.wood,k=mat.ironwood)=>roundBeam(a,b,r,c,k,'pole');

  // Keep the continuous cords, small lashings and forged eyes in a
  // handful of batches. Each section shares its edge with the next.
  const blank=()=>({xyz:[],uv:[],idx:[]});
  const stock=[];
  function part(tag,color,kind){
    const g={...blank(),tag,color,kind};
    stock.push(g);
    return g;
  }
  const main=part('Hawser',0x604231,mat.hawser),bast=part('Lashing',0xa07d56,mat.cord);
  const braid=part('Braid',0x88392b,mat.stitch),metal=part('Hook',0x544943,mat.iron);
  const wire=part('Wire',0x96643e,mat.bronze);
  const install=(key,g)=>geo['gsFest'+key]=surfaceGeometry(g.xyz,g.uv,g.idx);

  // Close the section around the axis. For a hollow turning, the last
  // station meets the first along the inside lip, leaving a true bore.
  function rings(g,n,count,point,loop){
    const {xyz,uv,idx}=g,start=xyz.length/3;
    for(let j=0;j<count;j++){
      for(let i=0;i<n;i++){
        const [x,y,z,u=i/n,v=j/(count-1)]=point(i,j);
        xyz.push(x,y,z);uv.push(u,v);
        if(!j&&!loop)continue;
        const a=start+n*j+i,b=start+n*j+(i+1)%n;
        const d=j?-n:n*(count-1);
        idx.push(a+d,b+d,a,b+d,b,a);
      }
    }
    return start;
  }
  // Transport the cross-section along each bend. At the two cut ends
  // use fresh vertices to keep the end grain out of the side normals.
  function sweep(g,pts,r,n=6){
    const path=pts.map(q=>new T.Vector3(...q)),last=path.length-1;
    const axis=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3(1,0,0);
    const start=rings(g,n,path.length,(i,j)=>{
      if(i===0){
        axis.subVectors(path[Math.min(j+1,last)],path[max(0,j-1)]).normalize();
        if(!j&&abs(axis.x)>.88)u.set(0,0,1);
        u.addScaledVector(axis,-u.dot(axis)).normalize();
        v.crossVectors(axis,u);
      }
      const a=i*tau/n,t=j/last,s=typeof r==='function'?r(t):r;
      const q=path[j].clone().addScaledVector(u,s*cos(a)).addScaledVector(v,s*sin(a));
      return [q.x,q.y,q.z,i/n,t];
    },false);
    if(g===main)guishiRopeUV(g.uv,start*2,path,n,r);
    for(const j of [0,last]){
      const mid=g.xyz.length/3,base=3*(start+j*n);
      g.xyz.push(...pts[j],...g.xyz.slice(base,base+3*n));g.uv.push(.5,.5);
      for(let i=0;i<n;i++){
        const a=mid+1+i,b=mid+1+(i+1)%n;
        g.uv.push(.5+.5*cos(i*tau/n),.5+.5*sin(i*tau/n));
        if(j)g.idx.push(mid,a,b);else g.idx.push(mid,b,a);
      }
    }
  }
  function curl(g,points,r,count,n=6){
    const line=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)));
    sweep(g,line.getPoints(count).map(v=>v.toArray()),r,n);
  }
  function bind(g,A,B,R,r,turns){
    const axis=new T.Vector3(...B).sub(new T.Vector3(...A)).normalize();
    const u=new T.Vector3(0,1,0);
    if(abs(axis.y)>.9)u.set(1,0,0);
    const v=new T.Vector3().crossVectors(axis,u).normalize();
    u.crossVectors(v,axis);
    const count=turns*11;
    sweep(g,Array.from({length:count+1},(_,i)=>{
      const t=i/count,a=tau*turns*t;
      return new T.Vector3(...mix(A,B,t)).addScaledVector(u,R*cos(a)).addScaledVector(v,R*sin(a)).toArray();
    }),r,5);
  }
  function spin(key,profile,n=28){
    const g=blank();
    rings(g,n,profile.length,(i,j)=>{
      const [r,h]=profile[j],a=tau*i/n;
      return [r*sin(a),h,r*cos(a)];
    },true);
    install(key,g);
  }

  // Twelve split-cane ribs. Wet paper draws in between the splints and
  // gathers at the two unequal hoops. The reverse lies just inside it.
  const form=[[.246,-.488],[.312,-.459],[.384,-.404],[.44,-.337],
    [.472,-.247],[.49,-.13],[.494,-.012],[.491,.112],[.476,.229],
    [.448,.322],[.395,.398],[.321,.456],[.248,.485]];
  const shell=blank(),cane=blank(),N=form.length;
  function skin(i,j,extra=0){
    const a=tau*i/48,[r,h]=form[j],gather=sin(PI*j/(N-1));
    const wear=.0034*cos(5*a+2.7*h)+.0018*sin(9*a-4*h);
    const size=r+extra+gather*(wear+.008*(cos(12*a)-1));
    return [sin(a)*size,h+.0031*gather*cos(4*a+3*h),cos(a)*size,i/48,h+.5];
  }
  rings(shell,48,N*2,(i,j)=>j<N?skin(i,j):skin(i,2*N-1-j,-.009),true);
  install('Shade',shell);
  for(let k=0;k<12;k++){
    const pts=form.map((_,j)=>skin(4*k,j,.0017).slice(0,3));
    sweep(cane,pts,.0092,5);
  }
  install('Splints',cane);
  spin('Head',[[.205,.449],[.308,.45],[.321,.46],[.318,.487],
    [.298,.498],[.215,.498],[.205,.483]]);
  spin('Heel',[[.171,-.534],[.243,-.534],[.294,-.509],[.323,-.478],
    [.317,-.452],[.269,-.445],[.175,-.484]]);
  // A rolled rain cap carries the bail. A gap at the crown vents heat,
  // and a narrow crosspiece below the lower ring carries the silk knot.
  spin('Hood',[[.076,.567],[.182,.534],[.278,.499],[.321,.486],
    [.348,.489],[.353,.504],[.328,.513],[.253,.528],[.12,.576],
    [.097,.597],[.092,.615],[.076,.615]],32);
  spin('Lip',[[.202,-.541],[.251,-.54],[.274,-.523],[.271,-.511],
    [.256,-.508],[.213,-.517]]);
  // A shallow metal cup sits on the crosspiece, leaving intake gaps
  // on either side. From below the lamp should not look like a bare tube.
  spin('Saucer',[[.022,-.516],[.061,-.513],[.087,-.485],[.106,-.438],
    [.114,-.434],[.114,-.421],[.096,-.421],[.078,-.462],[.022,-.473]],20);
  // A repair on the unlit lamp follows the existing panel grid. The
  // edges tuck back into the overlapping fibre at both ends.
  const patch=blank();
  rings(patch,10,5,(i,j)=>{
    const col=i<5?i:9-i;
    const a=2+col,b=3+j;
    return skin(a,b,i<5?.0057:-.001);
  },false);
  for(const row of [0,4])for(let i=0;i<4;i++){
    const a=row*10+i,b=row*10+9-i;
    if(row)patch.idx.push(a,a+1,b,b,a+1,b-1);
    else patch.idx.push(a,b,a+1,b,b-1,a+1);
  }
  install('Mend',patch);

  // A forged S has a rolled tip and a broader neck at the lower turn.
  // Its lower eye lies across the bail, the upper one through the sling.
  function hook(q,angle,s=1){
    const at=(u,h)=>offset(q,h*s,s*u*cos(angle),-s*u*sin(angle));
    const shape=[[.023,.024],[.021,.001],[.006,-.009],[-.016,-.004],
      [-.024,.019],[-.009,.041],[.021,.063],[.021,.09],[.001,.102],
      [-.019,.091],[-.021,.07]];
    curl(metal,shape.map(a=>at(...a)),t=>s*(.0052+.0027*sin(PI*t)),24,7);
    put('bead',...at(.023,.024),.014*s,.016*s,.014*s,p.copper,mat.copper);
    return at(0,.098);
  }
  function silk(q,w,h,yaw,color){
    for(const shape of ['silkKnot','silkThreads'])
      put(shape,...q,w,h,w,color,mat.stitch,yaw);
    put('pin',...offset(q,-.218*h),.511*w,.109*h,.511*w,p.brass,mat.bronze);
  }
  // The actual drop is measured to the centre of each paper body.
  function lantern(point,along,[,drop,w,h,color,yaw,lit]){
    const [x,y,z]=offset(point,-drop),bay=courtBay(work,x,z,yaw);
    const at=(u,v,d=0)=>bay.at(u,y+v,d);
    const emit=(key,c,k)=>bay.lay('gsFest'+key,0,y,0,w,h,w,c,k);
    emit('Shade',color,lit?mat.glass:mat.paper);
    emit('Splints',lit?0x986039:0x71442d,mat.bamboo);
    emit('Head',p.wood,mat.bamboo);
    emit('Heel',p.wood,mat.bamboo);
    emit('Hood',0x805336,mat.bronze);
    emit('Lip',p.copper,mat.copper);
    emit('Saucer',p.iron,mat.iron);
    put('pin',...at(0,-.478*h),.056*w,.084*h,.056*w,p.wood,mat.cord);
    put('bead',...at(0,-.424*h),.041*w,.048*h,.041*w,
      lit?0xd28248:p.soot,lit?mat.emberHot:mat.coal);
    if(!lit)emit('Mend',0x965340,mat.paper);
    const top=.615*h+.078,eye=at(0,top);
    curl(wire,[at(-.218*w,.519*h),at(-.184*w,.61*h),at(-.041,top-.021),
      eye,at(.041,top-.021),at(.184*w,.61*h),at(.218*w,.519*h)],.0058,16);
    for(const s of sides){
      put('bead',...at(s*.218*w,.521*h),.023,.019,.023,p.brass,mat.bronze);
    }
    const sling=hook(eye,yaw+PI/2);
    const run=along.clone().multiplyScalar(.042).toArray();
    const end=s=>point.map((v,k)=>v+s*run[k]);
    bind(bast,end(-1),end(1),.023,.008,4);
    // The loop turns up again on the far side of the iron.
    const bottom=offset(sling,-.005);
    curl(main,[end(-.52),offset(point,-.04),at(-.012,top+.121),
      bottom,at(.012,top+.119),offset(point,-.048,.01),end(.49)],.0067,12);
    bind(braid,offset(point,-.063),offset(point,-.037),.013,.0057,2);
    pin(at(-.211*w,-.515*h),at(.211*w,-.515*h),.008,p.wood,mat.bamboo);
    const q=at(0,-.534*h-.033);
    pin(at(0,-.51*h),offset(q,-.031),.006,p.red,mat.cord);
    put('bead',...q,.037,.039,.037,p.patina,mat.verdigris);
    silk(offset(q,-.008),.141*w,.368*h,yaw+.21,lit?p.red:p.wood);
  }

  // The mast clamps land below the moving edge of the awning. The
  // short offset past the fascia keeps the upright out of the cloth.
  const west=courtBay(work,-3.915,-40.95,1.44);
  function outrigger(base,tip,r,yaw){
    const at=h=>offset(base,h),end=h=>offset(tip,h);
    timber(at(0),end(0),.058);
    timber(at(-.671),end(-.062),.043,p.teak,mat.oak);
    timber(at(-.254),end(-.254),.036);
    for(const h of [0,-.254,-.671]){
      if(yaw)put('plate',...at(h),.155,.108,.16,p.iron,mat.iron,yaw);
      else put('pole',...at(h),.229,.115,.229,p.iron,mat.iron);
      const side=yaw?.083:.117;
      pin(offset(at(h),0,-side*cos(yaw),side*sin(yaw)),
        offset(at(h),0,side*cos(yaw),-side*sin(yaw)),.018,p.brass,mat.bronze);
    }
    timber(end(-.351),end(.071),r+.004);
    bind(bast,end(-.181),end(-.095),r+.012,.011,4);
  }
  function mast(heel,tip,r){
    timber(heel,offset(tip,.116),r,0x76513b,mat.bamboo);
    for(const t of [.271,.528,.769]){
      const q=mix(heel,tip,t);
      put('pole',...q,2.184*r,.024,2.184*r,p.wood,mat.bamboo);
    }
    for(const h of [-.088,.074]){
      put('pole',...offset(tip,h),2.37*r,.038,2.37*r,p.iron,mat.iron);
    }
    const cap=offset(tip,.122);
    put('cap',...cap,2.453*r,.072,2.453*r,p.copper,mat.bronze);
    put('bead',...offset(cap,.044),1.56*r,.061,1.56*r,p.iron,mat.iron);
  }
  const left=west.at(2.072,3.094,.502),outer=west.at(2.072,3.094,1.021);
  const north=[.6608,4.773,-52.8021],bracket=[.22,4.773,-52.102];
  outrigger(left,outer,.061,1.44);
  outrigger(north,bracket,.058,0);
  const A=offset(outer,2.748),C=[.22,6.968,-52.102];
  mast(offset(outer,.05),A,.061);
  mast(offset(bracket,.05),C,.058);
  const B=[6.53,7.144,-43.34],D=offset(B,.273);
  const foot=[6.53,5.658,-43.34];
  mast(foot,D,.077);
  put('pole',...offset(foot,.041),.212,.101,.212,p.iron,mat.iron);
  put('pole',...offset(foot,.094),.184,.032,.184,p.copper,mat.bronze);
  // Two backstays finish at the projecting ends of actual umbrella
  // ribs. Both stays rise outside the cloth before they cross the hem.
  for(const [x,h,z,H]of [[1.29,4.292,4.82,.129],[.76,3.985,-3.68,.22]]){
    const t=1.011;
    const end=[6.53+x*t,5.56+(h-5.56)*t-.049,-43.34+z*t];
    const start=offset(foot,1.428-H);
    const eye=offset(end,.104,.014*x,.014*z);
    pin(end,eye,.013,p.iron,mat.iron);
    put('bead',...eye,.043,.039,.042,p.brass,mat.bronze);
    sweep(main,Array.from({length:21},(_,i)=>offset(mix(start,eye,i/20),-.061*sin(PI*i/20))),.012);
    bind(bast,offset(start,-.021),offset(start,.021),.08,.0074,3);
  }
  // The cable is a funicular under discrete lamp loads. Each weight
  // changes the slope once at its hitch. The fibre's own weight adds a
  // shallow parabola between loads. Include every hitch in the mesh.
  function span(a,b,r,load,lamps){
    const point=t=>{
      let sag=.47*t*(1-t);
      for(const [s,,,h]of lamps)sag+=load*h*(t<s?t*(1-s):s*(1-t));
      return offset(mix(a,b,t),-sag);
    };
    const ts=[0,...lamps.map(l=>l[0]),1],chain=[a];
    for(let i=1;i<ts.length;i++){
      const delta=ts[i]-ts[i-1],m=Math.ceil(delta*32);
      for(let j=1;j<=m;j++)chain.push(point(ts[i-1]+delta*j/m));
    }
    sweep(main,chain,.018,8);
    for(const [q,R,t]of [[a,r,0],[b,.077,1]]){
      bind(bast,offset(q,-.048),offset(q,.048),R+.009,.0125,4);
      const neck=point(t===0?.016:.984),tail=point(t===0?.024:.976);
      bind(bast,neck,tail,.022,.009,3);
      curl(main,[neck,offset(neck,-.038),offset(neck,-.096,.013,.024),
        offset(neck,-.168,-.013,.047)],.011,7);
    }
    for(const lamp of lamps){
      const [t]=lamp;
      const along=new T.Vector3(...point(t+.001)).sub(new T.Vector3(...point(t-.001))).normalize();
      lantern(point(t),along,lamp);
    }
  }
  // station, drop to centre, width, height, paper dye, rotation, lit
  span(C,D,.058,1.96,[
    [.062,.538,.424,.402,0x913f31,-.432,false],
    [.155,.706,.533,.439,0xd89a55,.372,true],
    [.241,.543,.397,.407,0xc45c41,-.172,true]
  ]);
  span(A,B,.061,1.52,[
    [.507,.666,.581,.495,0xc55a40,-.372,true],
    [.571,.522,.474,.424,0xd8a25f,.591,true]
  ]);

  // An old string of cash. Cast the square hole, relieved faces, raised
  // circular rim and the bevel on the back in one continuous turning.
  const cash=blank();
  const rim=[[.121,-.034],[.146,-.044],[.182,-.044],[.195,-.027],
    [.439,-.027],[.455,-.046],[.484,-.046],[.5,-.029],[.5,.029],
    [.484,.046],[.455,.046],[.439,.027],[.195,.027],[.182,.044],
    [.146,.044],[.121,.034]];
  rings(cash,24,rim.length,(i,j)=>{
    const a=tau*i/24,[r,h]=rim[j];
    const R=r<.2?r/max(abs(sin(a)),abs(cos(a))):r;
    return [R*sin(a),-R*cos(a),h];
  },true);
  install('Cash',cash);
  const rail=u=>west.at(u,5.134-.896*(u+2.445)/4.629,.502);
  const from=rail(-.32),to=rail(1.133);
  const yoke=t=>offset(mix(from,to,t),-1.153*t*(1-t),-.048*sin(PI*t),-.007*sin(PI*t));
  sweep(main,Array.from({length:25},(_,i)=>yoke(i/24)),.0126,7);
  for(const [t,count,length,yaw]of [[4/24,4,.292,.806],[20/24,3,.195,1.073]]){
    const anchor=yoke(t);
    bind(bast,yoke(t-.023),yoke(t+.023),.016,.008,3);
    const hand=offset(anchor,-.123);
    const lip=hook(hand,yaw,.974);
    pin(anchor,lip,.008,p.ebony,mat.cord);
    const first=offset(hand,-length);
    const bay=courtBay(work,first[0],first[2],yaw);
    const at=(u,h,d=0)=>bay.at(u,first[1]+h,d);
    const coins=[];
    for(let i=0;i<count;i++){
      const s=i%2?-1:1,diam=i===count-1?.132:.096+.009*i;
      const h=-.115*i-.004*i*i,u=.004*s;
      const green=i===1||i===count-1&&count===3;
      bay.lay('gsFestCash',u,first[1]+h,0,diam,diam,diam,
        green?0x597366:i===2?p.copper:0xac8857,green?mat.verdigris:mat.bronze,
        .21*sin(5*i+count),.063*s);
      coins.push([u,h-.121*diam+.002,s]);
    }
    const low=coins[count-1][1]-.107;
    // The thread reverses through every hole. Keep the two return
    // strands apart where they pass through the same casting.
    for(const dir of sides){
      const path=[hand,at(dir*.013,length-.024),at(dir*.006,length-.055)];
      for(const [u,h,s]of coins){
        const d=dir*s*.019;
        path.push(at(u+dir*.004,h+.046,d),at(u+dir*.004,h+.013,d),
          at(u+dir*.004,h-.013,-d),at(u+dir*.004,h-.048,-d));
      }
      path.push(at(.001,low));
      curl(braid,path,.0039,path.length*2,5);
    }
    bind(bast,offset(hand,-.081),offset(hand,-.044),.008,.0047,4);
    put('bead',...at(0,low),.038,.041,.039,p.brass,mat.bronze);
    silk(at(0,low-.014),.049,.132,yaw,count===3?p.red:p.green);
  }
  for(const g of stock){
    install(g.tag,g);
    put('gsFest'+g.tag,0,0,0,1,1,1,g.color,g.kind);
  }
}
