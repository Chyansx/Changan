// Freestanding tally machine. Local +Z follows the descending face of the feed.
function omenClerk(work){
  const {T,geo,put,mat,sides,turned,patch}=work;
  const {sin,cos,PI,hypot,atan2,abs}=Math, tau=2*PI, half=PI/2;
  const timber=mat.lacquer,iron=mat.steel,metal=mat.gilt;
  const wood=0x653f30,ebony=0x34252a,oxblood=0x4a3029,heart=0x895338;
  const patina=0x434d50,steel=0x697074,slate=0x38383e;
  const bronze=0x946037,brass=0xcb904f,gold=0xf3c06d,bone=0xdfd3b2;
  const at=(x,y,z)=>[x-4.87,y,z+8.65];
  const add=(shape,x,y,z,...args)=>put(shape,...at(x,y,z),...args);
  const bar=(a,b,r,c,k=metal,shape=r<.02?'pin':'pole')=>work.roundBeam(at(...a),at(...b),r,c,k,shape);
  const trace=(path,n,r,c,k=metal,shape)=>work.line(t=>at(...path(t)),n,r,c,k,shape);
  const disk=(x,y,z,r,h,c,k=metal,pitch=0,roll=0)=>
    add(r>.14?'shaft':r<.025?'pin':'pole',x,y,z,2*r,h,2*r,c,k,0,roll,pitch);

  // Closed cast profiles. Frame sections are drawn in the side elevation
  // (z,y) so the axle and pins stay concentric on both cheeks.
  function casting(name,points,depth,lip=.008,side=true){
    const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
    const g=new T.ExtrudeGeometry(outline,{depth,bevelSize:lip,bevelThickness:lip,bevelSegments:1});
    g.translate(0,0,-depth/2);
    if(side)g.rotateY(-half);
    geo[name]=g;
  }
  turned('clerkCollar',[[.331,-.5],[.435,-.5],[.5,-.325],[.5,.305],[.45,.5],[.331,.5],[.331,-.5]],16);
  turned('clerkRim',[[.427,-.5],[.473,-.5],[.5,-.346],[.5,.336],[.473,.5],[.427,.5],
    [.414,.373],[.414,-.373],[.427,-.5]],32);
  function pin(x,y,z,r,s){
    disk(x,y,z,.99*r,.31*r,bronze,metal,0,-half);
    disk(x+s*.15*r,y,z,.70*r,.25*r,steel,iron,0,-half);
    add('pin',x+s*.31*r,y,z,.72*r,.331*r,.72*r,brass,metal,0,-half);
  }

  // Recessed cheeks are pierced before the bevel is cut. The brass
  // follows the bearing arms over both openings in the side elevation.
  const guard=new T.Shape();
  guard.moveTo(.512,.791);
  guard.bezierCurveTo(.687,.755,.879,.682,1.063,.846);
  guard.bezierCurveTo(1.104,.897,1.173,.908,1.2,.84);
  guard.bezierCurveTo(1.26,.547,1.557,.642,1.693,.226);
  guard.lineTo(1.637,.158);
  guard.lineTo(1.47,.171);
  guard.bezierCurveTo(1.024,.312,.878,.44,.691,.453);
  guard.bezierCurveTo(.592,.473,.507,.624,.512,.791);
  const eye=new T.Path();
  eye.moveTo(1.146,.748);eye.bezierCurveTo(1.044,.676,.933,.636,.851,.587);
  eye.bezierCurveTo(.914,.47,1.068,.476,1.33,.413);
  eye.bezierCurveTo(1.281,.544,1.19,.537,1.146,.748);
  const notch=new T.Path();
  notch.moveTo(1.339,.525);
  notch.quadraticCurveTo(1.472,.466,1.56,.316);
  notch.quadraticCurveTo(1.422,.352,1.339,.525);
  guard.holes.push(eye,notch);
  const fin=geo.clerkHeel=new T.ExtrudeGeometry(guard,{depth:.072,
    bevelSize:.0057,bevelThickness:.006,bevelSegments:2,curveSegments:8});
  fin.translate(0,0,-.036).rotateY(-half);
  const heelTrim=courtCasting(work,'clerkFillet');
  heelTrim.leaf([[.527,.728,0,.02,.013],[.644,.708,0,.034,.022],
    [.766,.679,0,.019,.017],[.897,.687,0,.016,.019],[1.049,.781,0,.014,.018],
    [1.103,.839,0,.027,.023],[1.168,.818,0,.015,.014],[1.253,.654,0,.012,.014],
    [1.424,.541,0,.009,.011],[1.532,.442,0,.004,.006]],
    0xae7b45,metal,[[-.22,.004,0xe4c488]],4);
  heelTrim.leaf([[.641,.564,0,.012,.019],[.83,.556,0,.023,.016],
    [.984,.666,0,.024,.017],[1.11,.819,0,.018,.018]],bronze,metal,[[.462,.005,brass]],3);
  // Two splayed wooden beds, with separate pads and a cast, scalloped
  // shoe under each end. The through-ties carry the load across the gap.
  casting('clerkShoe',[[-.31,0],[-.305,.105],[-.219,.123],[-.135,.189],[-.109,.321],
    [.105,.321],[.136,.228],[.178,.182],[.267,.131],[.303,.123],[.312,.051],[.301,0]],.227);
  casting('clerkCheek',[[-.42,1.973],[.592,1.973],[.566,1.84],[.435,1.732],
    [.321,1.546],[.305,1.432],[.447,1.335],[.45,1.236],[.327,1.123],[.16,1.171],
    [.094,1.291],[.06,1.551],[-.112,1.716],[-.281,1.75],[-.362,1.845]],.123,.012);
  casting('clerkBow',[[.245,1.301],[.309,1.416],[.44,1.396],[.493,1.306],[.526,1.176],
    [.644,.97],[.847,.779],[1.074,.563],[1.263,.408],[1.389,.337],[1.49,.29],
    [1.502,.144],[1.194,.152],[1.17,.252],[1.026,.389],[.774,.609],[.534,.844],
    [.403,.91],[.286,.91],[.18,.83],[-.025,.472],[-.097,.262],[-.084,.182],
    [-.355,.182],[-.307,.298],[-.07,.658],[.115,.961],[.211,1.197]],.109,.011);
  for(const z of [-.42,.258,1.302]){
    add('rail',0,.197,z,1.67,.158,.169,oxblood,timber);
    add('rail',0,.257,z,1.716,.043,.187,bronze,metal);
  }
  for(const s of sides){
    const x=s*.716;
    add('rail',x,.181,.445,1.945,.192,.191,wood,timber,half);
    add('rail',x,.209,.459,1.964,.028,.204,bronze,metal,half);
    for(const z of [-.432,1.353]){
      add('clerkShoe',x,.048,z,1,1,1,oxblood,timber);
      add('rail',x,.033,z,.657,.066,.293,patina,iron,half);
      add('rail',x,.089,z,.622,.032,.286,bronze,metal,half);
      for(const j of sides){
        add('plate',x+s*.14,.071,z+.212*j,.055,.101,.102,brass,metal);
        add('pin',x,.179,z+.249*j,.054,.055,.054,brass,metal);
      }
    }
    add('stile',x,1.036,-.308,.182,1.65,.206,wood,timber);
    for(const y of [.375,1.654,1.835]){
      add('plate',x,y,-.308,.224,.106,.229,patina,iron);
      add('plate',x,y+.052,-.308,.238,.019,.246,brass,metal);
    }
    add('clerkCheek',x,0,0,1,1,1,oxblood,timber);
    add('clerkBow',x,0,0,1,1,1,steel,iron);
    const outside=x+s*.068;
    add('clerkHeel',s*.386,0,0,1,1,1,0x694c3a,iron);
    heelTrim.finish(...at(s*.428,0,0),-half);
    for(const [y,z,r] of [[.791,1.119,.053],[.554,.833,.047],[.314,1.473,.096]]){
      disk(s*.508,y,z,r*.57,.491,steel,iron,0,-half);
      pin(s*.435,y,z,r,s);
    }
    trace(t=>[outside, .25+1.035*t+.079*sin(PI*t),1.359-1.013*t-.089*sin(PI*t)],11,.014,brass);
    bar([outside,.29,-.232],[outside,1.258,.318],.013,bronze);
    bar([outside,1.294,.307],[outside,1.71,.191],.014,brass);
    for(const [y,z,r] of [[.313,1.315,.079],[.345,-.23,.09],[.969,.342,.053],[1.692,.198,.102]]){
      pin(outside,y,z,r,s);
    }
    add('clerkCollar',outside,1.691,.198,.271,.041,.271,brass,metal,0,-half);
  }
  // The rear sill and crossed struts also read from the walkway behind.
  for(const s of sides){
    bar([s*.657,.27,-.422],[-s*.65,1.875,-.422],.047,wood,timber);
    add('rail',0,1.342+s*.456,-.377,1.421,.095,.121,wood,timber);
  }
  disk(0,1.081,-.46,.12,.073,patina,iron,half);
  disk(0,1.081,-.509,.073,.029,brass,metal,half);

  // Broad wooden flywheels flank the leather apron. Cast spokes carry
  // the separate toothed rims. The chain follows the outer tangent.
  const axleY=1.276,axleZ=.329;
  disk(0,axleY,axleZ,.103,1.725,slate,iron,0,-half);
  for(const s of sides){
    const x=s*.489;
    add('clerkRim',x,axleY,axleZ,1.249,.285,1.249,wood,timber,0,-half);
    for(const j of sides){
      add('clerkRim',x+j*.136,axleY,axleZ,1.262,.041,1.262,patina,iron,0,-half);
      add('ring',x+j*.157,axleY,axleZ,1.171,1.171,1.08,bronze,metal,half);
    }
    disk(x,axleY,axleZ,.194,.304,oxblood,timber,0,-half);
    for(let j=0;j<32;j++){
      const a=j*tau/32;
      const pos=r=>[x,axleY+r*cos(a),axleZ+r*sin(a)];
      add('plate',...pos(.633),.198,.046,.059,bronze,metal,0,0,a);
      const [,y,z]=pos(.58);
      add('pin',x+s*.159,y,z,.035,.029,.035,brass,metal,0,-half);
      if(j%4===0){
        add('stile',...pos(.352),.16,.389,.091,heart,timber,0,0,a);
        add('stile',x+s*.082,axleY+.36*cos(a),axleZ+.36*sin(a),.021,.316,.027,brass,metal,0,0,a);
      }
    }
    add('clerkCollar',s*.768,axleY,axleZ,.353,.097,.353,patina,iron,0,-half);
    pin(s*.825,axleY,axleZ,.132,s);
  }

  // A rolled cover wraps each broad wheel. The gap between the dark
  // wood and the two metal lips stays open on the return side, so the
  // teeth and the through-pins can still be seen through the frame.
  const folds=[[0,.658],[.002,.684],[.033,.701],[.086,.703],[.12,.694],
    [.148,.69],[.254,.698],[.582,.715],[.811,.708],[.906,.699],
    [.947,.701],[.991,.691],[1,.683],[1,.659],[.946,.654],[.836,.666],
    [.369,.669],[.147,.66],[0,.658]];
  const shell=(u,f,r)=>{
    const theta=.343+2.118*u;
    const span=.319-.093*u**3;
    const x=.338+.098*u**4+f*span;
    return [x,axleY+r*cos(theta),axleZ+r*sin(theta),f,u];
  };
  const band=[[0,-.003],[0,.006],[.009,.01],[.025,.01],[.034,.007],[.034,-.003],[0,-.003]];
  const skins=[['clerkCowl',folds,0x705043,timber,0,0],
    ['clerkYoke',band,0x45302e,iron,.114,.694],
    ['clerkLip',band,0xbb8550,metal,.922,.699]];
  for(const s of sides){
    for(const [tag,shape,c,k,edge,rad]of skins){
      patch(tag+s,26,shape.length-1,(u,v)=>{
        const [f,d]=shape[Math.round(v*(shape.length-1))];
        const [x,y,z]=shell(u,edge+f,rad+d);
        return [x*s,y,z,f,u];
      });
      add(tag+s,0,0,0,1,1,1,c,k);
    }
    for(let j=0;j<14;j++){
      const a=.509+j*.138;
      const y=axleY+.679*cos(a),z=axleZ+.679*sin(a);
      add('pin',s*.659,y,z,.024,.022,.024,brass,metal,0,-half);
      if(!(j%4))bar([s*.641,y,z],[s*.631,axleY+.587*cos(a),axleZ+.587*sin(a)],
        .012,bronze,metal,'pin');
    }
    const [x,y,z]=shell(1,.538,.68);
    add('plate',s*x,y,z,.261,.073,.075,0x594037,iron,0,0,2.461);
    bar([s*.382,.749,.68],[s*.698,y,z],.036,patina,iron);
    for(const [v,r]of [[.174,.089],[1.316,.084]]){
      const h=v<.2?.294:.266;
      add('clerkCollar',s*.824,h,v,r*2,.05,r*2,bronze,metal,0,-half);
      pin(s*.852,h,v,r*.714,s);
      disk(s*.748,h,v,r*.627,.232,steel,iron,0,-half);
    }
  }

  const head=[1.682,.632],foot=[.318,1.474],radius=.177;
  const run=hypot(head[0]-foot[0],foot[1]-head[1]),arc=PI*radius;
  const angle=atan2(foot[1]-head[1],foot[0]-head[0]);
  const circuit=2*(run+arc);
  // Return position and tangent angle in the side elevation, including
  // both wraps. The same distance parameter spaces the links and shoes.
  function route(d,r=radius){
    let [y,z]=head,a=angle;
    if(d<run){
      y+=d*cos(a);z+=d*sin(a);
    }else if(d<run+arc){
      [y,z]=foot;a-=(d-run)/radius;
    }else if(d<2*run+arc){
      a-=PI;y=foot[0]+(d-run-arc)*cos(a);z=foot[1]+(d-run-arc)*sin(a);
    }else a-=(d-2*run-arc)/radius+PI;
    return [y+r*sin(a),z-r*cos(a),a];
  }
  for(const [y,z] of [head,foot]){
    disk(0,y,z,.139,.603,oxblood,timber,0,-half);
    disk(0,y,z,.072,y===head[0] ? .698 : 1.62,steel,iron,0,-half);
    for(const s of sides){
      disk(s*.288,y,z,.148,.049,bronze,metal,0,-half);
      if(y===head[0]){
        add('stile',s*.32,1.799,z,.041,.249,.122,patina,iron);
        pin(s*.336,y,z,.064,s);
      }else{
        add('clerkRim',s*.421,y,z,.478,.119,.478,wood,timber,0,-half);
        add('clerkCollar',s*.419,y,z,.211,.147,.211,bronze,metal,0,-half);
        add('rail',s*.536,y,z,.414,.172,.183,oxblood,timber);
        for(let i=0;i<6;i++){
          const a=tau*i/6;
          add('stile',s*.428,y+.151*cos(a),z+.151*sin(a),.05,.149,.046,steel,iron,0,0,a);
        }
      }
    }
  }
  const section=[[-.297,0],[.297,0],[.313,-.009],[.313,-.031],
    [.3,-.043],[-.3,-.043],[-.313,-.031],[-.313,-.009],[-.297,0]];
  patch('clerkApron',section.length-1,72,(u,v)=>{
    const [x,off]=section[Math.round(u*(section.length-1))];
    const [y,z]=route(v*circuit,radius+off);
    return [x,y,z,x,v*circuit];
  },false);
  add('clerkApron',0,0,0,1,1,1,ebony,mat.leather);

  // Alternate link planes interlock. The drive bars divide the chain
  // into equal bays while the apron turns uninterrupted under the pins.
  for(const s of sides){
    const name='clerkLink'+s;
    patch(name,16,6,(u,v)=>{
      const X=cos(tau*u),Y=sin(tau*u),W=cos(tau*v)*.0088;
      const h=hypot(.056*X,.037*Y);
      return [X*(.037+W*.056/h),Y*(.056+W*.037/h),sin(tau*v)*.0088,u,v];
    });
    geo[name].rotateY(s*.768);
  }
  const links=40;
  for(let i=0;i<links;i++){
    const d=circuit*i/links;
    const [y,z,a]=route(d,radius+.027);
    for(const s of sides){
      add('clerkLink'+(i%2?1:-1),s*.274,y,z,1,1,1,i%2?0xac713c:0xcb8e47,metal,0,0,a);
      if(i%5===0){
        add('plate',s*.294,y,z,.146,.071,.042,patina,iron,0,0,a);
        const [Y,Z]=route(d,radius+.055);
        add('clerkCollar',s*.269,Y,Z,.086,.031,.086,0xb9864e,metal,0,0,a+half);
        disk(s*.269,Y,Z,.033,.028,steel,iron,a+half);
        const [U,V]=route(d,radius+.068);
        disk(s*.269,U,V,.012,.022,gold,metal,a+half);
        const [A,B]=route(d,radius+.026);
        disk(s*.198,A,B,.009,.022,brass,metal,a+half);
      }
    }
    if(i%5===0){
      const [Y,Z]=route(d,radius+.009);
      add('rail',0,Y,Z,.483,.025,.018,0x724727,metal,0,0,a);
    }
  }
  // A pair of shaped guides and brass stays back the front of the apron.
  casting('clerkGuide',[[.637,1.633],[.723,1.692],[1.489,.427],[1.528,.333],[1.474,.255],
    [1.355,.391],[1.336,.543],[1.204,.796],[1.096,.928],[.998,.974],[.869,1.018],
    [.803,1.113],[.827,1.233],[.903,1.325],[.845,1.456]],.014,.003);
  for(const s of sides){
    const x=s*.323;
    add('clerkGuide',x,0,0,1,1,1,wood,timber);
    for(const [d,z,y] of [[.208,.837,1.14],[.692,.841,1.137],[1.207,1.113,.84]]){
      const [Y,Z]=route(d,radius-.034);
      bar([x,y,z],[x,Y,Z],.014,brass);
      pin(x,Y,Z,.054,s);
    }
    bar([x,.317,1.475],[x,.816,1.128],.035,steel,iron);
  }

  for(const s of sides){
    // The ribs on the curved apron are keyed into the drive-bar clips.
    const guide=(d,off)=>{
      const [y,z]=route(d,radius+off);
      return [s*.357,y,z];
    };
    for(let i=0;i<3;i++){
      const a=guide(circuit*i/8,.034),b=[s*.359,.708+.027*i,.622+.114*i];
      bar(a,b,.0147,0x875739);
      bar([a[0]+s*.012,a[1],a[2]-.016],[b[0]+s*.012,b[1],b[2]-.019],.0062,0xe5bd79);
      pin(...a,.056,s);
      pin(...b,.043,s);
    }
  }

  // Curved bronze runners protect each foot roller. The top returns
  // under the guide and leaves the lower hub visible from the side.
  const boot=[[.341,.171],[.343,.215],[.366,.234],[.394,.241],[.482,.241],
    [.516,.222],[.521,.197],[.507,.17],[.341,.171]];
  for(const s of sides){
    patch('clerkRoller'+s,24,boot.length-1,(t,u)=>{
      const [x,r]=boot[Math.round(u*(boot.length-1))];
      const a=t*2.718-.714;
      const R=r+.038+.011*sin(PI*t);
      return [s*x,foot[0]+R*cos(a),foot[1]+R*sin(a),t,u];
    });
    add('clerkRoller'+s,0,0,0,1,1,1,0x5b4032,timber);
    for(const a of [-.684,1.963]){
      add('plate',s*.433,foot[0]+.248*cos(a),foot[1]+.248*sin(a),
        .176,.086,.038,bronze,metal,0,0,a);
    }
    trace(t=>[s*.514,foot[0]+.257*cos(t*2.658-.681),foot[1]+.257*sin(t*2.658-.681)],
      17,.009,0x926139);
  }

  // Raised desk and stringers above the feed. The first ledge clears
  // the bend around the head roller and rests on the two side cheeks.
  for(const [y,w,h,d,z,c,k] of [
    [1.963,1.571,.094,1.193,.156,wood,timber],
    [2.024,1.477,.063,1.152,.16,oxblood,timber],
    [2.069,1.592,.033,1.226,.174,bronze,metal],
    [2.098,1.547,.037,1.184,.165,wood,timber],
    [2.134,1.101,.044,1.048,.03,ebony,timber]
  ])add('rail',0,y,z,w,h,d,c,k);
  for(let i=-7;i<=7;i++){
    add('plate',i*.097,2.027,.742,.046,.065,.048,patina,iron,0,-.423);
    if(!(i%2))add('pin',i*.097,2.026,.77,.023,.021,.023,brass,metal,0,0,half);
  }
  const lip=courtCasting(work,'clerkTongue');
  lip.pair([[.014,.006,.003,.018,.014],[.058,-.013,.008,.022,.016],
    [.122,.017,.006,.026,.019],[.111,.044,.001,.015,.014],
    [.074,.044,.002,.01,.012],[.071,.024,.002,.004,.007]],
    0xbe844b,metal,[[.391,.004,0xf3c577]],4);
  lip.pair([[.061,-.04,0,.009,.009],[.18,-.044,0,.013,.011],
    [.3,-.038,0,.015,.011],[.353,-.068,0,.011,.012],[.371,-.123,-.008,.007,.012]],
    0xae7c4b,metal);
  lip.finish(...at(0,1.903,.803));
  add('rail',0,1.905,.744,.778,.091,.111,ebony,timber);
  add('rail',0,1.911,.712,1.324,.023,.075,brass,metal);
  add('plate',0,1.912,.795,.129,.077,.021,patina,iron);
  add('shield',0,1.914,.812,.073,.053,.024,brass,metal);
  for(const s of sides){
    trace(t=>[s*.788,1.975+.032*sin(t*tau*1.5),.694-.427*t],10,.012,brass);
    add('shield',s*.805,1.976,.508,.034,.081,.09,0xd8a356,metal);
    add('plate',s*.781,1.98,.508,.049,.092,.092,ebony,timber);
  }

  // Front dial wound on a fore-and-aft spindle. Its fine suspension and
  // the pulley barrels behind it can be seen through the open bays.
  const dx=.033,dy=2.401,dz=.616;
  disk(dx,dy,.097,.041,1.12,patina,iron,half);
  for(const s of sides){
    const z=s*.382;
    add('rail',0,dy,z,.748,.069,.071,ebony,timber);
    disk(dx,dy,z,.076,.125,bronze,metal,half);
    for(const x of [-.197,.218]){
      bar([x,2.172,z],[x,2.672,z],.021,steel,iron);
      for(let i=0;i<6;i++){
        disk(x,2.235+i*.063,z,.061,.026,i%2?bronze:brass,metal);
      }
    }
  }
  for(const z of [-.246,.139,.301]){
    add('clerkRim',dx,dy,z,.417,.046,.417,bronze,metal,0,0,half);
    disk(dx,dy,z,.064,.097,steel,iron,half);
    for(let i=0;i<8;i++){
      const a=tau*i/8+z;
      add('stile',dx+.119*cos(a),dy+.119*sin(a),z,.023,.141,.032,brass,metal,0,a-half);
    }
  }
  disk(dx,dy,dz-.031,.167,.056,oxblood,timber,half);
  add('clerkRim',dx,dy,dz,.372,.071,.372,brass,metal,0,0,half);
  add('ring',dx,dy,dz+.036,.328,.328,.617,gold,metal);
  disk(dx,dy,dz+.011,.117,.022,bronze,metal,half);
  disk(dx,dy,dz+.031,.086,.023,wood,timber,half);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    trace(t=>{
      const r=.036+.106*t,b=a+t*.842;
      return [dx+r*cos(b),dy+r*sin(b),dz+.04];
    },6,.009,brass);
    add('bead',dx+.129*cos(a+.72),dy+.129*sin(a+.72),dz+.038,.026,.026,.021,gold,metal);
  }
  for(const s of sides){
    bar([dx+s*.087,2.231,.617],[dx+s*.045,2.11,.511],.012,0xd0a566);
    disk(dx+s*.087,2.224,.601,.017,.041,bronze,metal,half);
  }
  disk(dx,dy,dz+.064,.043,.046,gold,metal,half);
  disk(dx,dy,dz+.092,.026,.017,patina,iron,half);
  for(const s of sides){
    const x=dx+s*.112;
    bar([x,dy+.135,dz],[x+s*.039,2.698,dz-.106],.01,brass);
    for(let j=0;j<2;j++){
      const X=x-s*.069*j;
      bar([X,2.143,.576],[X,dy-.098,.598],.008,brass);
      add('bead',X,2.227,.593,.026,.047,.026,bone,mat.china);
      add('pin',X,2.151,.566,.033,.061,.033,bronze,metal);
    }
  }

  // Column shoes, forked capitals and a low run of boarded shutters.
  for(const s of sides)for(const q of sides){
    const x=.366*s,z=.404*q;
    add('plate',x,2.195,z,.157,.089,.165,wood,timber);
    add('plate',x,2.244,z,.135,.026,.139,bronze,metal);
    add('stile',x,2.432,z,.093,.37,.094,s===q?0xa5a5a0:0x8f9392,iron);
    add('plate',x,2.607,z,.13,.052,.123,patina,iron);
    add('plate',x,2.644,z,.161,.041,.15,brass,metal);
    add('rail',x,2.672,z,.275,.047,.115,wood,timber);
    add('rail',x,2.711,z,.327,.066,.097,oxblood,timber,half);
    for(const j of sides){
      add('plate',x+j*.087,2.699,z,.059,.094,.082,heart,timber,0,-j*.376);
      add('plate',x,2.724,z+j*.131,.109,.038,.08,bronze,metal);
    }
    // Four suspended chimes hang clear of the posts.
    const bx=.492*s,bz=.509*q;
    bar([bx,2.637,bz],[bx,2.742,bz],.008,bronze);
    add('chime',bx,2.726,bz,.191,.243,.191,brass,metal);
    disk(bx,2.566,bz,.043,.009,bronze,metal);
    add('bead',bx,2.551,bz,.033,.036,.033,bone,mat.china);
  }
  for(const [y,w,h,d,c,k] of [
    [2.745,1.131,.046,1.234,wood,timber],[2.772,1.167,.015,1.248,bronze,metal],
    [2.853,.955,.157,1.079,ebony,timber],[2.941,1.124,.044,1.206,wood,timber],
    [2.968,1.203,.022,1.272,bronze,metal]
  ])add('rail',0,y,0,w,h,d,c,k);
  for(const s of sides){
    for(let i=-3;i<=3;i++){
      const z=i*.151;
      add('plate',s*.483,2.849,z,.055,.136,.128,i%2?heart:wood,timber);
      add('plate',s*.512,2.858,z-.056,.023,.148,.019,bronze,metal);
      add('plate',s*.509,2.921,z,.038,.031,.064,patina,iron);
      add('pin',s*.532,2.922,z,.025,.018,.025,0x76a4a3,mat.china,0,half);
    }
    add('rail',0,2.836,s*.548,.857,.049,.028,wood,timber);
    for(let i=-2;i<=2;i++){
      add('plate',i*.149,2.859,s*.561,.054,.105,.048,patina,iron,0,.414);
      add('bead',i*.149,2.857,s*.589,.031,.031,.022,brass,metal);
    }
  }

  // Hip-and-gable canopy. Both slopes inherit the same rising hip
  // curve. The valleys run in metres so their pitch is constant all the
  // way to the pointed ends, including the short apron below each gable.
  const eave=.752,corner=.873,shoulder=.461,gable=.619;
  const lift=t=>2.952+.463*(1-t)**1.62;
  function roofPoint(end,u,v){
    const hip=end?v:Math.max(0,(v*eave-shoulder)/(eave-shoulder));
    const across=end?shoulder+(eave-shoulder)*hip:gable+(corner-gable)*hip;
    const x=end?across*u:v*eave,z=end?gable+(corner-gable)*v:across*u;
    const y=lift((end?across:x)/eave)+.053*hip**2*abs(u)**5;
    return [x,y,z];
  }
  for(const end of [false,true]){
    const key=end?'clerkHip':'clerkPitch';
    const rows=end?6:14,channels=end?10:12;
    function tile(u,v){
      const [x,y,z]=roofPoint(end,u*2-1,v);
      const channel=(end?x/eave:z/corner)*channels;
      const cap=cos(tau*channel),h=.006+.004*cap+.016*Math.max(cap,0)**.708;
      return [x,y+h,z,channel,v*(end?3:7)];
    }
    patch(key,channels*12,rows,tile);
    patch(key+'Lining',20,rows,(u,v)=>[...roofPoint(end,u*2-1,v),u,v]);
    patch(key+'Edge',channels*12,1,(u,v)=>{
      const [x,y,z]=roofPoint(end,u*2-1,1);
      return [x,v?tile(u,1)[1]:y-.046,z,u,v];
    });
    for(const s of sides){
      const turn=s===1?0:PI;
      add(key,0,0,0,1,1,1,0x446d71,mat.tile,turn);
      add(key+'Lining',0,-.046,0,1,1,1,oxblood,timber,turn);
      add(key+'Edge',0,0,0,1,1,1,ebony,timber,turn);
      const edge=(u,dy=0)=>{
        const [x,y,z]=roofPoint(end,u,1);
        return [s*x,y+dy,s*z];
      };
      trace(t=>edge(t*2-1,-.029),20,.024,wood,timber);
      trace(t=>edge(t*2-1,-.008),20,.009,brass);
      for(let i=1-channels;i<channels;i++){
        const [x,y,z]=edge(i/channels,.005);
        disk(x,y,z,.019,.04,patina,iron,end?half:0,end?0:half);
        if(i%2===0){
          const [u,v,w]=roofPoint(end,i/channels,.44);
          bar([x*.964,y-.063,z*.964],[s*u,v-.056,s*w],.018,wood,timber);
        }
      }
    }
  }
  casting('clerkGable',[[-.45,2.984],[-.423,3.063],[-.32,3.122],[-.184,3.214],
    [0,3.393],[.184,3.214],[.32,3.122],[.423,3.063],[.45,2.984]],.051,.005,false);
  add('rail',0,3.432,0,1.336,.077,.076,patina,iron,half);
  add('rail',0,3.473,0,1.354,.017,.066,bronze,metal,half);
  for(const s of sides){
    add('clerkGable',0,0,s*.578,1,1,1,oxblood,timber);
    add('rail',0,3.013,s*.615,.817,.044,.042,heart,timber);
    add('shield',0,3.169,s*.625,.161,.248,.054,brass,metal);
    add('shield',0,3.167,s*.648,.089,.157,.041,patina,iron);
    add('bead',0,3.199,s*.672,.042,.052,.028,bone,mat.china);
    add('finial',0,3.455,s*.644,.064,.069,.228,0x345e65,iron,-s*half);
    for(const j of sides){
      const hip=(t,h)=>{
        const [x,y,z]=roofPoint(true,1,t);
        return [j*x,y+h,s*z];
      };
      trace(t=>hip(t,.017),11,.032,wood,timber);
      trace(t=>hip(t,.04),11,.012,brass);
      trace(t=>[j*(.745+.049*t),3.019+.026*t*t,s*(.863+.059*t)],4,t=>.03-.022*t,gold,metal,'pole');
      for(const [offset,r,c,k] of [[-.042,.035,wood,timber],[.009,.024,oxblood,timber],[.031,.009,brass,metal]]){
        trace(t=>[j*shoulder*t,lift(shoulder*t/eave)+offset,s*.627],11,r,c,k);
      }
      bar([j*.121,3.029,s*.617],[j*.087,3.246,s*.617],.018,heart,timber);
      disk(j*.213,3.079,s*.619,.028,.026,bronze,metal,half);
    }
  }

  // Seat the shoe on the rear upright, clear of the stair below.
  // The arm reaches out to the original elbow above head height.
  const pivot=.768;
  add('rail',.679,1.791,-.397,.334,.144,.219,wood,timber);
  add('rail',.679,1.867,-.397,.36,.035,.242,brass,metal);
  bar([.651,1.512,-.355],[pivot,1.784,-.41],.049,patina,iron);
  const elbow=[1.126,2.209,-.43];
  turned('clerkSwivel',[[.05,0],[.129,.006],[.129,.035],[.111,.04],[.097,.054],
    [.089,.092],[.091,.121],[.108,.132],[.106,.148],[.068,.157]],20);
  add('clerkSwivel',pivot,1.872,-.418,1,1,1,patina,iron);
  for(const y of [1.921,2.003])disk(pivot,y,-.418,.109,.017,brass,metal);
  bar([pivot,2.015,-.418],elbow,.079,wood,timber);
  const [ex,ey,ez]=elbow;
  disk(...elbow,.163,.142,slate,iron,half);
  for(const s of sides){
    add('clerkRim',ex,ey,ez+s*.068,.345,.043,.345,brass,metal,0,0,half);
    disk(ex,ey,ez+s*.098,.102,.046,steel,iron,half);
    disk(ex,ey,ez+s*.124,.055,.034,bronze,metal,half);
    add('pin',ex,ey,ez+s*.15,.067,.021,.067,gold,metal,0,0,half);
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      disk(ex+.123*cos(a),ey+.123*sin(a),ez+s*.079,.012,.021,brass,metal,half);
    }
  }
  const path=new T.CatmullRomCurve3([
    elbow,[1.05,2.323,-.431],[.928,2.391,-.416],[.828,2.398,-.362],
    [.774,2.349,-.277],[.731,2.285,-.171],[.691,2.279,-.079],
    [.674,2.321,.005],[.65,2.318,.112],[.621,2.306,.237],[.59,2.283,.358]
  ].map(p=>new T.Vector3(...p)));
  const span=30,frame=path.computeFrenetFrames(span,false),nodes=path.getSpacedPoints(span);
  const radii=[.082,.079,.086,.074,.041,.028,.033,.036,.019,.011,.003];
  patch('clerkFeeler',12,span,(u,t)=>{
    const i=Math.round(t*span),j=Math.min(9,Math.floor(t*10));
    const r=radii[j]+(radii[j+1]-radii[j])*(t*10-j);
    const p=nodes[i].clone().addScaledVector(frame.normals[i],cos(tau*u)*r)
      .addScaledVector(frame.binormals[i],sin(tau*u)*r*.846);
    return [...p.toArray(),u,t];
  });
  add('clerkFeeler',0,0,0,1,1,1,wood,timber);
  for(const [t,r,c] of [[.183,.1,bronze],[.374,.064,brass],[.412,.049,gold],[.678,.049,brass],[.727,.043,brass]]){
    bar(path.getPointAt(t-.014).toArray(),path.getPointAt(t+.014).toArray(),r,c);
  }
  bar(path.getPointAt(.74).toArray(),path.getPointAt(.917).toArray(),.019,brass);
  bar(path.getPointAt(.907).toArray(),path.getPointAt(1).toArray(),.009,gold);
}
