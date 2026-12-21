// The survey locates the round terrace. Its paving pattern and the cast
// ornament of the vessel are a conjectural design for the axial approach.
function xuanduCenser(work){
  const {T,mat:m,geo,put,sides,surfaceGeometry}=work;
  const {PI,sin,cos}=Math,turn=2*PI;
  const {x,z,r:R}=xuanduPlan.court,c=xuanduPaint;
  const basalt=0x5c645e,granite=0x929185,lightStone=0xa5a294;
  const dark=0x413931,copper=0x88643f,verdigris=0x38574e;
  const polar=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  const around=(n,fn,offset=0)=>{
    for(let j=0;j<n;j++)fn(turn*(j+offset)/n,j);
  };

  // Each course has a closed radial section. A full turn welds the seam
  // and the poles. Cut stones and embossed petals have two solid end faces.
  // Their edge vertices are separate so the arrises stay crisp at eye level.
  function foundry(prefix){
    const parts=new Map();
    function sweep(tint,kind,n,section,point=polar,cut=false){
      const key='xtInc'+prefix+kind+'_'+tint.toString(16);
      if(!parts.has(key))parts.set(key,{p:[],uv:[],f:[],tint,kind});
      const {p,uv,f}=parts.get(key),rows=[];
      const vertex=(v,u,t)=>{
        const k=p.length/3;
        p.push(...v);uv.push(u,t);
        return k;
      };
      const count=section.length;
      for(let i=0;i<(cut?n+1:n);i++){
        const row=section.map(([r,h,...aux],j)=>r===0&&i?rows[0][j]:
          vertex(point(turn*i/n,r,h,...aux),i/n,j/count));
        rows.push(row);
      }
      // Split the normals at undercuts. In particular a broad horizontal
      // seat must not pull the normals of its narrow return over the edge.
      const edges=section.map(([r,h],j)=>{
        const [r0,y0]=section[(j+count-1)%count],[r1,y1]=section[(j+1)%count];
        const dot=(r-r0)*(r1-r)+(h-y0)*(y1-h);
        if(r===0||dot>.236*Math.hypot(r-r0,h-y0)*Math.hypot(r1-r,h-y1))return null;
        return rows.map((row,i)=>vertex(p.slice(3*row[j],3*row[j]+3),i/n,j/count));
      });
      for(let i=0;i<n;i++)for(let j=0;j<count;j++){
        const u=rows[i],v=rows[(i+1)%rows.length],k=(j+1)%count;
        const a=edges[j]?.[i]??u[j],b=edges[j]?.[(i+1)%rows.length]??v[j];
        if(a!==b)f.push(a,b,v[k]);
        if(u[k]!==v[k])f.push(a,v[k],u[k]);
      }
      if(cut){
        const tris=T.ShapeUtils.triangulateShape(section.map(([r,h])=>new T.Vector2(r,h)),[]);
        for(const i of [0,n]){
          const cap=rows[i].map((k,j)=>vertex(p.slice(k*3,k*3+3),i/n,j/count));
          for(const [a,b,d] of tris)f.push(cap[a],cap[i?d:b],cap[i?b:d]);
        }
      }
    }
    function place(X,Z,yaw=0){
      for(const [key,{p,uv,f,tint,kind}] of parts){
        // The lantern field reads the centre of the emitting instance.
        const y=kind===m.glass?3:0;
        if(!geo[key])geo[key]=surfaceGeometry(p,uv,f).translate(0,-y,0);
        put(key,X,y,Z,1,1,1,tint,kind,yaw);
      }
    }
    return {sweep,place};
  }

  const deck=foundry('Step'),rise=.153,tread=.369,top=2*rise;
  const inner=R-2*tread;
  deck.sweep(basalt,m.ashlar,128,[[0,0],[R-.029,0],[R-.029,.084],
    [R-tread-.046,.084],[R-tread-.046,.248],[0,.248]]);
  // All courses use the same angular grid, even where the joints stagger.
  function flags(lo,hi,h,n,shift,stones){
    const section=[[lo+.004,h-.082],[hi-.015,h-.082],[hi,h-.069],
      [hi,h-.017],[hi-.014,h],[lo+.013,h],[lo+.004,h-.01]];
    around(n,(a,i)=>{
      const span=turn/n-.008/hi;
      deck.sweep(stones[(i*7+Math.floor(i/3))%stones.length],m.ashlar,192/n,
        section,(t,r,y)=>polar(a+(t/turn-.5)*span,r,y),true);
    },shift);
  }
  flags(R-tread-.045,R,rise,48,0,[c.stone,granite,granite]);
  flags(inner,R-tread,top,48,.5,[lightStone,granite,lightStone]);
  flags(4.674,inner,top,48,0,[basalt,0x636961]);
  flags(3.751,4.674,top,32,.5,[granite,0x999588,granite]);
  flags(2.778,3.751,top,24,0,[0x999588,granite,lightStone]);
  flags(2.534,2.778,top,24,.5,[basalt,0x636961]);
  flags(1.794,2.534,top,16,0,[granite,0x999588]);
  deck.sweep(c.stone,m.ashlar,96,[[0,.228],[1.79,.228],[1.79,.297],[1.78,top],[0,top]]);
  for(const r of [2.574,2.735,4.734,5.018]){
    deck.sweep(c.iron,m.bronze,128,[[r-.014,.289],[r+.014,.289],
      [r+.01,.31],[r-.01,.31]]);
  }
  // Bronze and slate inlays in the two dark stone borders.
  // The width dimension is an angle, so the inlay stays concentric.
  function petal(batch,a,profile,tint,mode,n=4){
    batch.sweep(tint,mode,n,profile,(u,r,h,w)=>polar(a+(u/PI-1)*w,r,h),true);
  }
  around(16,(a,i)=>{
    petal(deck,a,[[1.918,.289,.008],[2.21,.289,.124],[2.454,.289,.004],
      [2.454,.31,.004],[2.21,.31,.124],[1.918,.31,.008]],verdigris,m.ashlar,6);
    petal(deck,a,[[1.957,.298,.003],[2.213,.298,.036],[2.423,.298,.002],
      [2.423,.313,.002],[2.213,.313,.036],[1.957,.313,.003]],c.brass,m.bronze);
    petal(deck,a,[[4.762,.29,.003],[4.881,.29,.036],[4.981,.29,.003],
      [4.981,.31,.003],[4.881,.31,.036],[4.762,.31,.003]],i%2?c.patina:c.brass,m.bronze);
  });
  deck.place(x,z);

  // Four sockets rise from separate lotus shoes. A jade bead lies captive
  // between the lower cup and a three-pronged, recurved bronze arm.
  const shoe=foundry('Shoe'),arm=courtCasting(work,'xtIncArm');
  shoe.sweep(dark,m.bronze,24,[[0,.304],[.327,.304],[.36,.326],[.36,.367],
    [.337,.391],[.278,.406],[.233,.453],[.072,.485],[0,.485]]);
  shoe.sweep(c.brass,m.gilt,24,[[.261,.394],[.304,.396],[.286,.424],
    [.216,.484],[.153,.496],[.14,.467]]);
  around(8,a=>{
    petal(shoe,a,[[.153,.435,.31],[.238,.437,.358],[.256,.506,.313],
      [.241,.579,.204],[.226,.634,.027],[.189,.515,.263]],c.patina,m.bronze);
  });
  arm.pair([[1.311,.741,0,.115,.146],[1.322,.882,0,.117,.2],
    [1.257,1.043,0,.131,.152],[1.203,1.219,0,.163,.209],
    [1.218,1.409,0,.242,.268],[1.151,1.6,0,.193,.207]],
    copper,m.bronze,[[0,.019,c.brass]],3);
  arm.pair([[1.369,.837,0,.093,.093],[1.519,.748,0,.062,.082],
    [1.562,.604,0,.046,.052],[1.49,.531,0,.016,.029]],c.brass,m.bronze,[],4);
  for(const s of sides){
    arm.pair([[1.31,.908,s*.109,.101,.06],[1.32,.797,s*.18,.089,.061],
      [1.309,.668,s*.206,.049,.043],[1.278,.557,s*.186,.014,.021]],
      c.brass,m.bronze,[],2);
  }
  arm.pair([[1.283,.889,0,.066,.058],[1.456,1.127,0,.067,.064],
    [1.533,1.375,0,.073,.084],[1.461,1.511,0,.043,.043],
    [1.349,1.493,0,.023,.026],[1.343,1.402,0,.013,.017]],
    c.patina,m.bronze,[[0,.012,c.brass]],3);
  around(4,a=>{
    const [X,,Z]=courtBay(work,x,z,a).at(0,0,1.311);
    shoe.place(X,Z,a);
    put('orb',X,.652,Z,.428,.432,.428,c.celadon,m.china,a);
  },.5);
  for(const s of sides)arm.finish(x,0,z,s*PI/4);

  const bowl=foundry('Vessel');
  // The inner wall turns right back to the fire bed, visible through
  // both courses of pierced metal in the cover.
  const belly=[[.664,1.157],[.893,1.232],[1.108,1.337],[1.302,1.486],
    [1.444,1.658],[1.538,1.838],[1.572,1.994],[1.569,2.057]];
  bowl.sweep(copper,m.bronze,96,[[0,1.093],[.466,1.093],[.54,1.119],...belly,
    [1.546,2.119],[1.466,2.212],[1.37,2.317],[1.32,2.509],[1.333,2.644],
    [1.412,2.702],[1.553,2.761],[1.611,2.818],[1.595,2.873],[1.554,2.889],
    [1.301,2.889],[1.241,2.84],[1.197,2.56],[1.207,2.331],[1.332,2.123],
    [1.384,1.991],[1.352,1.856],[1.244,1.659],[1.027,1.493],[.654,1.347],[0,1.347]]);
  bowl.sweep(dark,m.bronze,48,[[0,1.319],[.698,1.333],[.752,1.391],[.644,1.407],[0,1.401]]);
  // Petals share their heel and toe stations with the bowl. Narrower ribs
  // follow the same generating curve, including the turn under the lip.
  const widths=[.052,.104,.146,.171,.171,.132,.069,.008];
  function fluting(a,scale,relief,tint,kind,samples){
    const wrap=(lift,i)=>{
      const [r,h]=belly[i],s=i/(belly.length-1);
      return [r+lift*sin(1.54*s),h-lift*cos(1.54*s),widths[i]*scale];
    };
    const shell=belly.map((v,i)=>wrap(relief*(.53+.47*sin(PI*i/7)),i));
    const seat=belly.map((v,i)=>wrap(-.012,i)).reverse();
    petal(bowl,a,[...shell,...seat],tint,kind,samples);
  }
  around(16,(a,i)=>{
    fluting(a,1,.041,i%2?c.iron:0x76583b,m.bronze,6);
    fluting(a,.749,.052,verdigris,m.bronze,4);
    fluting(a,.101,.069,c.brass,m.gilt,2);
  });
  function fillet(r,y,w,h,tint,kind=m.gilt,n=72){
    bowl.sweep(tint,kind,n,[[r-w,y-h],[r+.49*w,y-h],[r+w,y-.39*h],
      [r+w,y+.44*h],[r+.47*w,y+h],[r-w,y+h]]);
  }
  fillet(.643,1.152,.048,.034,c.brass,m.bronze,48);
  fillet(1.567,2.064,.052,.046,c.brass);
  fillet(1.516,2.165,.028,.018,c.gold);
  bowl.sweep(verdigris,m.bronze,80,[[1.353,2.268],[1.431,2.278],[1.388,2.36],
    [1.36,2.482],[1.369,2.59],[1.405,2.677],[1.3,2.666],[1.291,2.38]]);
  fillet(1.42,2.281,.039,.026,c.brass);
  fillet(1.387,2.661,.039,.03,c.brass);
  fillet(1.591,2.83,.045,.028,c.gold);
  fillet(1.474,2.904,.054,.041,dark,m.bronze);
  around(32,(a,i)=>{
    const {lay}=courtBay(work,x,z,a),broad=i%4===0;
    lay('plate',0,2.47,1.376,broad?.251:.153,broad?.251:.153,.075,c.brass,m.bronze,PI/4);
    lay('box',0,2.47,1.417,broad?.191:.102,broad?.191:.102,.028,dark,m.bronze,PI/4);
    lay('shield',0,2.47,1.441,broad?.141:.082,broad?.205:.119,.083,
      broad?c.celadon:c.gold,broad?m.china:m.gilt);
  },.5);

  // Mirrored ears frame the axis of the gate. The patinated leaf on each
  // cheek is cast separately and fixed on both faces of the wide grip.
  const ears=courtCasting(work,'xtIncEar'),cheek=courtCasting(work,'xtIncCheek');
  const bead=[[0,.017,c.gold]],edge=[[.68,.015,c.brass]];
  ears.pair([[1.316,2.344,0,.121,.229],[1.638,2.374,0,.154,.196],
    [1.956,2.609,0,.133,.171],[2.153,2.961,0,.112,.146],
    [2.143,3.316,0,.103,.135],[1.931,3.505,0,.093,.119],
    [1.691,3.446,0,.086,.105],[1.627,3.239,0,.059,.076],
    [1.749,3.122,0,.045,.069],[1.85,3.181,0,.025,.039],
    [1.863,3.284,0,.016,.027]],copper,m.bronze,edge,4);
  ears.pair([[1.481,2.808,0,.086,.155],[1.66,2.872,0,.097,.133],
    [1.813,3.008,0,.069,.081],[1.808,3.128,0,.043,.046]],
    c.patina,m.bronze,bead,4);
  ears.pair([[1.804,2.549,0,.064,.173],[2.143,2.723,0,.113,.188],
    [2.291,3.067,0,.098,.156],[2.268,3.506,0,.118,.142],
    [2.296,3.788,0,.063,.094],[2.391,3.971,0,.01,.016]],
    c.brass,m.bronze,[],4);
  cheek.pair([[1.994,2.737,.103,.039,.05],[2.224,3.056,.106,.073,.071],
    [2.221,3.455,.114,.072,.07],[2.302,3.793,.066,.019,.031]],
    verdigris,m.bronze,bead,4);
  ears.pair([[1.964,3.497,0,.046,.082],[2.018,3.68,0,.089,.107],
    [2.162,3.833,0,.052,.094],[2.214,4.02,0,.009,.013]],
    c.patina,m.bronze,bead,4);
  for(const s of sides){
    ears.pair([[1.438,2.346,s*.119,.078,.088],[1.671,2.454,s*.169,.11,.082],
      [1.835,2.647,s*.165,.086,.064],[1.852,2.847,s*.116,.016,.029]],
      c.brass,m.bronze,[],4);
  }
  ears.finish(x,0,z);
  around(2,a=>{
    cheek.finish(x,0,z,a);
    const {lay}=courtBay(work,x,z,a);
    for(const s of sides){
      lay('bead',1.662,2.472,s*.22,.157,.173,.094,c.celadon,m.china);
    }
  });

  // Two independent pierced courses seat in rebates above the rolled rim.
  // The lower ogees carry the ring from which the larger cloud scrolls rise.
  bowl.sweep(copper,m.bronze,80,[[1.304,2.872],[1.456,2.872],[1.489,2.932],
    [1.427,2.983],[1.361,3.002],[1.3,2.997],[1.269,2.939]]);
  fillet(1.431,2.965,.036,.016,c.brass);
  bowl.sweep(copper,m.bronze,80,[[1.226,3.202],[1.364,3.202],[1.383,3.23],
    [1.366,3.287],[1.307,3.318],[1.196,3.308],[1.193,3.264]]);
  fillet(1.356,3.276,.038,.021,c.brass);
  bowl.sweep(c.iron,m.bronze,240,[[1.306,2.953],[1.398,2.953],[1.415,2.995],
    [1.398,3.035],[1.306,3.035],[1.291,2.995]],(a,r,h)=>{
    const arc=1-Math.abs(cos(12*a))**1.46;
    return polar(a,r-.066*arc,h+.201*arc);
  });
  around(24,a=>{
    courtBay(work,x,z,a).lay('shield',0,3.023,1.411,.079,.151,.056,c.gold,m.gilt);
  });

  const cloud=courtCasting(work,'xtIncCloud');
  function rib(path,tint,inlay=[],segments=3){
    // Coordinates are longitude and height. The depth of each cast ribbon
    // is measured from the same domed surface, including its return curl.
    const mapped=path.map(([t,h,w,d])=>{
      const q=(h-3.28)/.96,r=1.277-.268*q-.61*q*q;
      return [r*sin(t),h,r*cos(t),w,d];
    });
    cloud.leaf(mapped,tint,m.bronze,inlay,segments);
  }
  rib([[0,3.283,.068,.078],[.006,3.493,.071,.073],[.084,3.709,.068,.069],
    [.185,3.921,.064,.058],[.124,4.079,.059,.063],[0,4.19,.047,.059]],
    copper,bead,2);
  rib([[.019,3.558,.041,.051],[.137,3.466,.056,.063],[.257,3.493,.055,.066],
    [.321,3.612,.048,.062],[.282,3.749,.041,.056],[.162,3.774,.039,.042],
    [.124,3.687,.026,.035],[.195,3.639,.015,.026]],c.brass);
  rib([[-.007,3.411,.045,.046],[-.176,3.524,.048,.061],[-.31,3.709,.046,.074],
    [-.301,3.865,.048,.069],[-.138,3.927,.051,.064],[-.061,3.819,.038,.056],
    [-.142,3.723,.023,.041],[-.222,3.736,.015,.027]],c.patina,[[0,.012,c.brass]]);
  rib([[-.291,3.872,.033,.052],[-.269,4.036,.055,.057],[-.094,4.141,.034,.053],
    [-.036,4.187,.022,.043]],c.brass,[],2);
  rib([[-PI/8,3.262,.044,.067],[-PI/8,3.51,.048,.073],[-PI/8,3.781,.046,.064],
    [-PI/8,4.027,.039,.063],[-PI/8,4.189,.033,.057]],dark,[],2);
  around(8,a=>{
    cloud.finish(x,0,z,a);
    const {lay}=courtBay(work,x,z,a);
    lay('bead',0,3.403,1.298,.135,.185,.081,c.celadon,m.china);
  });

  // A lotus socket, an inset celadon bud and a folded bronze flame.
  bowl.sweep(copper,m.bronze,48,[[0,4.188],[.381,4.167],[.534,4.136],
    [.591,4.159],[.602,4.196],[.532,4.255],[.352,4.305],[.302,4.344],
    [.314,4.379],[.351,4.424],[.332,4.457],[.192,4.448],[0,4.419]]);
  fillet(.581,4.198,.032,.021,c.brass,m.gilt,48);
  fillet(.316,4.373,.032,.018,c.brass,m.gilt,40);
  bowl.sweep(c.celadon,m.china,40,[[0,4.402],[.158,4.406],[.236,4.49],
    [.245,4.577],[.207,4.673],[.12,4.769],[.061,4.826],[0,4.864]]);
  bowl.sweep(c.brass,m.bronze,32,[[0,4.743],[.113,4.763],[.14,4.819],
    [.113,4.894],[.06,4.978],[.022,5.086],[0,5.15]],
    (a,r,h)=>polar(a+.81*(h-4.74),r*(1+.134*cos(8*a)),h));
  around(8,a=>{
    petal(bowl,a,[[.183,4.421,.339],[.325,4.422,.367],[.379,4.499,.313],
      [.354,4.583,.192],[.391,4.694,.021],[.313,4.598,.153],[.201,4.507,.29]],
      c.iron,m.bronze,6);
    petal(bowl,a,[[.32,4.44,.025],[.341,4.45,.033],[.392,4.498,.079],
      [.367,4.584,.059],[.388,4.676,.013],[.339,4.552,.069]],
      c.brass,m.gilt,3);
  });
  bowl.place(x,z);

  // Twin stone lamps. The stem, lotus bracket, glazing and hood all turn
  // on the same arrises, leaving the central axis clear from the gate.
  const lamp=foundry('Lamp'),oct=(a,r,h)=>polar(a+PI/8,r,h);
  lamp.sweep(basalt,m.ashlar,8,[[0,0],[.771,0],[.808,.044],[.808,.147],
    [.76,.183],[.735,.196],[.712,.238],[0,.238]],oct);
  lamp.sweep(granite,m.ashlar,8,[[0,.211],[.699,.211],[.743,.241],[.73,.306],
    [.614,.337],[.536,.409],[.498,.519],[.451,.584],[.393,.606],[.383,.687],
    [.322,.726],[.29,.819],[.24,2.073],[.271,2.149],[.323,2.182],
    [.328,2.263],[.401,2.302],[.473,2.361],[.511,2.435],[0,2.435]],oct);
  lamp.sweep(lightStone,m.ashlar,8,[[0,2.398],[.493,2.398],[.585,2.444],
    [.617,2.486],[.617,2.537],[.546,2.586],[.509,2.62],[0,2.62]],oct);
  for(const [h,r] of [[.66,.399],[.822,.303],[2.116,.271],[2.241,.341],[2.575,.579]]){
    lamp.sweep(c.iron,m.bronze,8,[[r-.06,h-.023],[r-.006,h-.023],[r+.008,h-.013],
      [r+.008,h+.012],[r-.005,h+.024],[r-.06,h+.024]],oct);
  }
  around(8,a=>{
    petal(lamp,a,[[.274,2.252,.293],[.373,2.284,.362],[.477,2.319,.277],
      [.554,2.406,.066],[.472,2.416,.292],[.347,2.366,.344]],granite,m.ashlar);
    petal(lamp,a,[[.356,.362,.282],[.57,.352,.344],[.578,.404,.337],
      [.52,.533,.253],[.411,.602,.025],[.37,.519,.161]],lightStone,m.ashlar);
  });
  lamp.sweep(0xe4c38c,m.glass,8,[[0,2.604],[.362,2.604],[.362,3.396],[0,3.396]],oct);
  lamp.sweep(basalt,m.ashlar,8,[[0,3.359],[.482,3.359],[.522,3.381],
    [.524,3.484],[.559,3.522],[0,3.522]],oct);
  // A scalloped return under the hood and a raised stone seam over each hip.
  function hood(a,r,h,lift){
    const t=8*a/turn-Math.floor(8*a/turn),u=2*t-1;
    const px=u*r*sin(PI/8),pz=r*cos(PI/8),angle=a-(1+u)*PI/8;
    return [px*cos(angle)+pz*sin(angle),h+lift*u**4,pz*cos(angle)-px*sin(angle)];
  }
  lamp.sweep(granite,m.ashlar,48,[[0,3.467,0],[.518,3.467,.008],[.748,3.443,.098],
    [.784,3.471,.107],[.771,3.531,.116],[.668,3.567,.08],[.512,3.609,.042],
    [.382,3.683,.019],[.268,3.806,.005],[.224,3.901,0],[0,3.901,0]],hood);
  lamp.sweep(lightStone,m.ashlar,24,[[0,3.873],[.224,3.873],[.254,3.912],
    [.24,3.966],[.162,4.01],[.148,4.054],[.176,4.101],[.169,4.191],
    [.119,4.255],[.056,4.347],[0,4.471]]);
  lamp.sweep(c.brass,m.bronze,24,[[.129,3.992],[.188,4.012],[.183,4.041],
    [.151,4.069],[.113,4.051]]);
  const hip=courtCasting(work,'xtIncHip');
  hip.leaf([[.201,3.891,0,.033,.031],[.309,3.778,0,.038,.034],
    [.489,3.663,0,.033,.037],[.681,3.646,0,.034,.044],
    [.763,3.683,0,.016,.018]],lightStone,m.ashlar,[],2);
  for(const s of sides){
    const X=x+s*10.14,Z=20.57;
    lamp.place(X,Z);
    around(8,a=>{
      const {lay}=courtBay(work,X,Z,a);
      const hipYaw=a+PI/8;
      hip.finish(X,0,Z,hipYaw-PI/2);
      const corner=courtBay(work,X,Z,hipYaw);
      corner.lay('stile',0,2.991,.413,.085,.775,.114,lightStone,m.ashlar);
      for(const h of [2.67,3.301])corner.lay('plate',0,h,.411,.109,.081,.135,basalt,m.ashlar);
      for(const h of [2.685,3.294])lay('rail',0,h,.349,.294,.031,.044,c.iron,m.bronze);
      lay('box',0,2.996,.343,.023,.752,.032,c.iron,m.bronze);
      for(const j of sides){
        lay('box',j*.049,3.067,.364,.02,.175,.028,c.brass,m.bronze,j*.604);
        lay('box',j*.049,2.923,.364,.02,.175,.028,c.brass,m.bronze,-j*.604);
      }
      lay('shield',0,2.995,.368,.083,.146,.039,c.patina,m.bronze);
      lay('stile',0,1.466,.245,.052,1.102,.021,basalt,m.ashlar,0,-.037);
      for(const h of [1.124,1.814]){
        lay('shield',0,h,.26-.037*(h-1.466),.122,.224,.036,c.iron,m.bronze);
      }
    });
  }
}
