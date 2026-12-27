// The gate lodge faces west. Its floor follows the landing datum, while
// the three returns of its apron leave the skew flight open to the north.
function guishiCorner(work){
  const {T,geo,mat:m,sides,put,beam,roundBeam,surfaceGeometry}=work;
  const {PI,cos,sin,abs,min,max,hypot,ceil}=Math,turn=PI*2,p=guishiPaint;
  const oak=0x77523e,dark=0x53392f,smoke=0x392a26,sap=0xa77850;
  const ferrous=0x55453d,brass=0xaa7744,aged=0x846044,green=0x466359;
  const rand=guishiRandom(5397);
  const deck=guishiFlight(guishiPlan.stair.count).y,loft=6.28,head=9.51;
  const wallX=12.40,backX=16.22,midZ=-10.725,west=-PI/2;
  const front=courtBay(work,wallX,midZ,west),{lay,at}=front;
  const posts=[-2.49,-.92,.92,2.49];
  const rail=(...args)=>lay('rail',...args),stile=(...args)=>lay('stile',...args);
  const pin=(u,y,v,r,c=brass)=>lay('pin',u,y,v,r,.035,r,c,m.bronze,0,PI/2);

  // The return timbers are laid end-on, over a continuous masonry curb.
  // Leave the far edge flush for the adjoining inn's raised walk.
  const ledges=[[-13.54,-12.07,11.39],[-12.07,-10.82,10.74],[-10.82,-7.91,10.32]];
  for(const [a,b,x]of ledges){
    const l=16.36-x,d=b-a,X=(16.36+x)/2,Z=(a+b)/2,n=ceil(d/.227);
    put('box',X+.048,.806,Z,l-.135,1.612,d,0x645346,m.ashlar);
    put('rail',X+.02,1.748,Z,l-.045,.282,d-.008,dark,m.inkwood);
    for(let i=0;i<n;i++){
      const z=a+d*(i+.5)/n;
      put('rail',X,deck-.081,z,l,.162,d/n-.003,i%3?oak:p.teak,m.oak);
      for(const inset of [.132,.65]){
        put('pin',x+inset,deck-.004,z,.019,.016,.019,ferrous,m.iron);
      }
    }
    const bay=courtBay(work,x,Z,west);
    for(const h of [.115,1.516,1.814])
      bay.lay('rail',0,h,-.108,d-.007,h>1.6?.182:.162,.206,
        h>1.6?p.teak:p.stone,h>1.6?m.oak:m.ashlar);
    const stones=ceil(d/.737);
    for(let i=0;i<4;i++)for(let j=0;j<stones;j++){
      const u=(j+.5)*d/stones-d*.5;
      bay.lay('plate',u,.345+i*.311,-.093,d/stones-.008,.302,.13+.023*rand(),
        [0x807065,0x716054,0x776a5d][(i+j)%3],m.ashlar);
    }
  }

  // The guard's door has a pair of through straps. The pin of each ring
  // projects past the face of the escutcheon so the ring clears the leaf.
  function door(){
    rail(0,deck+.073,.023,1.74,.146,.364,p.teak,m.oak);
    rail(0,deck+.155,.055,1.69,.035,.25,sap,m.oak);
    rail(0,4.97,.012,1.784,.195,.242,dark,m.inkwood);
    guishiWindow(work,front,0,5.439,0,1.638,.568,4,0,1);
    lay('box',0,3.54,-.076,1.705,2.796,.088,smoke,m.inkwood);
    for(const s of sides){
      const u=.405*s;
      stile(.846*s,3.59,.033,.128,2.878,.222,oak,m.oak);
      for(let j=-2;j<=2;j++)
        stile(u+.159*j,3.542,.014,.157,2.711,.131,
          [p.wood,oak,0x724737,0x683f31,dark][2+j],m.ironwood);
      for(const y of [2.398,3.225,4.622]){
        rail(u,y,.094,.788,.121,.064,oak,m.oak);
        lay('plate',s*.616,y,.139,.37,.09,.04,ferrous,m.iron);
        lay('pole',s*.798,y,.132,.071,.245,.071,aged,m.bronze);
        for(let j=0;j<4;j++)pin(s*(.103+j*.183),y,j<2?.13:.163,.042);
      }
      for(const y of [2.684,3.879,4.348])for(let i=0;i<3;i++)
        lay('bead',s*(.121+i*.27),y,.079,.049,.05,.033,brass,m.bronze);
      const h=3.538,v=.146*s;
      lay('plate',v,h,.099,.206,.298,.055,aged,m.bronze);
      lay('plate',v,h,.134,.159,.159,.031,p.copper,m.copper,PI/4);
      lay('pole',v,h,.177,.076,.102,.076,brass,m.bronze,0,PI/2);
      lay('gsLoop',v,h-.079,.201,.18,.195,.187,brass,m.bronze);
      for(const t of sides)pin(v,h+t*.119,.13,.021);
    }
    stile(-.02,3.538,.132,.047,2.653,.049,p.teak,m.oak);
  }

  // Inset plaster panels run behind the woodwork. The window sills line up
  // with the girts on the short walls and turn the two corners together.
  function face(bay,divisions,y,top,level,entry=false){
    const {lay}=bay,h=top-y,a=divisions[0],b=divisions[divisions.length-1];
    lay('rail',(b+a)*.5,top-.161,0,b-a+.084,.322,.292,dark,m.inkwood);
    lay('rail',(b+a)*.5,top-.292,.091,b-a+.09,.051,.157,p.teak,m.oak);
    for(let i=0;i<divisions.length;i++){
      const u=divisions[i];
      if(!entry)lay('stile',u,(top+y)/2,-.019,.174,h,.183,oak,m.oak);
      if(!i||entry&&i===2&&!level)continue;
      const span=u-divisions[i-1],centre=u-span/2;
      const sill=level?.633:.982,W=span-.194,H=h-sill-.527;
      lay('box',centre,y+h*.5,-.106,span-.071,h,.142,0x795b47,m.plaster);
      const boards=ceil(W/.205);
      for(let j=0;j<boards;j++)
        lay('box',centre+W*((j+.5)/boards-.5),y+sill*.5,.014,W/boards-.004,
          sill,.098,j%3?oak:dark,m.oak);
      for(const b of [.121,sill-.067])
        lay('rail',centre,y+b,.064,W+.094,.119,.132,p.wood,m.oak);
      const mid=y+sill+.1+H*.5;
      guishiWindow(work,bay,centre,mid,.099,W,H,
        span>1.75?4:3,entry&&!level?2:level&&i!==1?1:0,entry?2:1);
      // The deep grille seats its brass squares on a second pair of
      // glazing bars, let into the stiles behind the applied fretwork.
      if(entry)for(const s of sides){
        lay('rail',centre,mid+s*.417*H,.14,W+.033,.063,.078,dark,m.ironwood);
        lay('rail',centre,mid+s*.21*H,.131,W+.028,.048,.066,dark,m.ironwood);
      }
    }
  }
  door();
  for(const [base,top,level]of [[deck,loft,0],[loft,head,1]]){
    face(front,posts,base,top,level,true);
    for(const s of sides){
      const side=courtBay(work,(backX+wallX)/2,midZ+2.49*s,s===1?0:PI);
      face(side,[-1.91,0,1.91],base,top,level);
    }
    face(courtBay(work,backX,midZ,PI/2),[-2.49,0,2.49],base,top,level);
    put('box',(wallX+backX)/2,top-.089,midZ,backX-wallX,.178,4.98,smoke,m.inkwood);
    for(const u of posts){
      lay('pole',u,(base+top)/2,.04,.235,top-base,.235,oak,m.oak);
      guishiCorbel(work,front,u,top-.566,.073,level?.841:.708);
    }
  }
  for(const u of posts){
    const z=midZ+u;
    xuanduPost(work,11.7,deck,z,3.982,.147,oak);
    guishiCorbel(work,front,u,5.61,.709,.824);
    rail(u,5.998,.702,.587,.211,.591,p.wood,m.oak);
    for(const s of sides)pin(u+.19*s,5.984,.998,.052);
  }
  for(const [v,y,w,h,t]of [[.675,6.027,5.396,.336,.284],[.699,6.203,5.522,.089,.321],
    [.515,9.522,5.466,.232,.255],[.515,9.662,5.683,.079,.295]])
    rail(0,y,v,w,h,t,h>.2?dark:p.teak,m.oak);
  geo.gsGargFerrule=geo.gsBuckle.clone();
  geo.gsGargFerrule.normalizeNormals();
  const lamp={mat:m,sides,put:(shape,...args)=>put(shape==='gsBuckle'?'gsGargFerrule':shape,...args)};
  for(const u of [-1.665,1.665]){
    lay('rail',u,5.799,.49,.108,.103,1.049,dark,m.inkwood);
    guishiLantern(lamp,...at(u,5.251,.837),.368,.593,.274,0xb36a40);
  }

  // Keep the roof kit's cached surfaces in this module's namespace.
  const cover={...work,geo:{},sheets:new Set(),put(shape,...args){
    if(cover.geo[shape]){
      const key=shape.slice('xtRoof'.length);
      geo[key]=cover.geo[shape];
      if(cover.sheets.has(shape))work.sheets.add(key);
      put(key,...args);
    }else put(shape,...args);
  }};
  xuanduRoof(cover,'gsGargHip',14.25,9.673,midZ,west,6.51,5.32,1.066,.73,
    {ridge:2.435,grade:2,colour:0x484848,trim:aged});
  for(const x of [wallX,backX])
    put('rail',x,9.565,midZ,5.205,.23,.295,oak,m.oak,west);
  for(const s of sides){
    const a=midZ+2.49*s;
    put('rail',14.31,9.591,a,3.669,.246,.287,p.wood,m.oak);
    for(let j=0;j<3;j++){
      const x=12.4+j*1.91;
      beam(x,9.169,a,x,9.637,a+.583*s,.153,p.wood,m.oak);
      put('plate',x,9.371,a+.206*s,.31,.217,.55,oak,m.oak);
    }
  }

  // Both the shed roof and the hanging cloth have two skins and a closed
  // selvage. Edge vertices are split so the bevel can catch its own light.
  function skin(name,n,k,point,reverse,c,material){
    const xyz=[],uv=[],faces=[];
    for(let i=0;i<=k;i++)for(let j=0;j<=n;j++){
      const [x,y,z,u,v]=point(j/n,i/k),a=xyz.length/3;
      xyz.push(x,y,z);uv.push(u,v);
      if(i&&j){
        const b=a-n-2;
        if(reverse)faces.push(b,a-1,a,b,a,b+1);
        else faces.push(b,b+1,a,b,a,a-1);
      }
    }
    const key='gsGarg'+name;
    geo[key]=surfaceGeometry(xyz,uv,faces);
    put(key,0,0,0,1,1,1,c,material);
  }
  function shell(name,n,k,shape,front,back,border){
    skin(name,n,k,(u,v)=>shape(u,v,0),false,...front);
    skin(name+'Back',n,k,(u,v)=>shape(u,v,1),true,...back);
    for(let i=0;i<4;i++){
      const long=i<2,b=i%2;
      skin(name+'Edge'+i,long?n:k,2,(u,t)=>{
        const [x,y,z]=long?shape(u,b,t):shape(b,u,t);
        return [x,y,z,u,t];
      },long?!b:!!b,...border);
    }
  }
  const spans=21;
  function shed(u,t,r=0){
    const v=2*u-1,z=midZ+v*2.813;
    const lip=7.526+.491*v**2-.147*sin(PI*u);
    const x=lip+(12.417-lip)*t;
    const y=6.747+.683*v**4*(1-.873*t)**2+.99*t**1.76+.182*(1-t)**4;
    const wave=cos(u*spans*turn);
    const clay=.027+.019*wave+.061*max(0,wave)**.68;
    return [x,y+clay*(1-r)-.168*r,z,u*spans,t*14.39];
  }
  shell('Shed',spans*8,17,shed,[0x514b44,m.glaze],[dark,m.oak],[p.ebony,m.inkwood]);
  for(let i=0;i<=spans;i++){
    const u=i/spans,[x,y,z]=shed(u,0,1);
    const last=i===0||i===spans;
    const end=courtBay(work,x,z,west).lay;
    end('gsAxle',0,y+.151,.042,.168,.132,.168,p.slate,m.glaze,0,PI/2);
    end('pole',0,y+.151,.114,.11,.025,.11,aged,m.bronze,0,PI/2);
    end('bead',0,y+.151,.131,.054,.054,.027,brass,m.bronze);
    if(!last){
      const [a,b,c]=shed((i+.5)/spans,0,1);
      put('shield',a-.045,b+.057,c,.169,.174,.071,0x53504c,m.glaze,west);
    }
    end('plate',0,y-.046,.027,.146,.151,.093,dark,m.inkwood);
    end('plate',0,y-.046,.077,.089,.092,.025,p.teak,m.oak);
    end('pin',0,y-.046,.099,.042,.032,.042,aged,m.bronze,0,PI/2);
    // The short tail rises towards the street before the rafter climbs
    // towards the shoe set into the upper storey.
    const steps=last?11:5;
    for(let j=0;j<steps;j++){
      const a=shed(u,j/steps,1),b=shed(u,(j+1)/steps,1);
      a[1]-=.031;b[1]-=.031;
      beam(...a.slice(0,3),...b.slice(0,3),last?.211:.114,last?dark:i%3?oak:p.teak,m.oak);
      if(last){
        a[1]+=.294;b[1]+=.294;
        roundBeam(a,b,.092,p.slate,m.glaze,'pole');
      }
    }
  }
  for(const [t,h,r,c]of [[0,-.015,.082,p.teak],[.246,-.115,.117,dark],[.7,-.106,.102,oak]]){
    work.line(u=>{
      const a=shed(u,t,1);a[1]+=h;return a;
    },spans,r,c,m.oak,'pole');
  }

  // The head is a tenoned terminal of the centre beam. Diagonal knees
  // carry its weight to the outer posts above the free walking height.
  const axis=-11.4;
  for(const [z,x,y]of [[-13.215,8.52,6.632],[-11.645,7.54,6.217],[-9.805,7.81,6.242],[-8.235,8.52,6.643]]){
    const u=(z-midZ)/5.626+.5;
    const [a,b]=shed(u,.199,1);
    const run=11.721-x,dy=y-4.779,angle=-Math.atan2(dy,run);
    put('rail',(11.721+x)*.5,4.779+dy*.5,z,hypot(run,dy)+.121,.249,.221,oak,m.oak,0,angle);
    for(const f of [.058,.829,.945]){
      const X=11.721-f*run,Y=4.779+dy*f;
      put('plate',X,Y,z,.148,.277,.251,ferrous,m.iron,0,angle);
      for(const s of sides)put('pin',X,Y,z+.13*s,.064,.033,.064,brass,m.bronze,0,0,PI/2);
    }
    put('rail',(12.595+x)*.5,y+.072,z,12.595-x,.302,.286,dark,m.oak);
    put('plate',x+.108,y+.066,z,.24,.358,.321,aged,m.bronze);
    put('stile',a,(b+y)*.5+.035,z,.245,b-y+.046,.263,oak,m.oak);
    for(const s of sides)beam(a,y,z,a,b-.049,z+s*.348,.123,p.teak,m.oak);
    put('stile',11.689,4.957,z,.366,.644,.324,dark,m.ironwood);
  }
  put('rail',9.457,6.211,axis,6.034,.485,.627,p.wood,m.oak);
  put('rail',10.686,5.741,axis,3.717,.51,.51,dark,m.inkwood);
  put('rail',10.328,5.126,axis,3.871,.339,.329,oak,m.oak,0,.183);
  for(const x of [9.08,9.477,11.44]){
    put('plate',x,5.921,axis,.155,1.108,.663,ferrous,m.iron);
    for(const s of sides)for(const y of [5.558,6.243])
      put('bead',x,y,axis+s*.333,.068,.071,.036,brass,m.bronze);
  }

  // Cross sections follow the spine of each carving. The width and depth
  // vary independently. Close both end-grain faces with their own normals.
  function carve(name,stations,cols,steps,tint,material,cut){
    const pts=stations.map(([x,y,d])=>new T.Vector3(x,y,axis+d));
    const spine=new T.CatmullRomCurve3(pts,false,'catmullrom',.42);
    const radii=new T.CatmullRomCurve3(stations.map(a=>new T.Vector3(a[3],a[4],0)),false,'catmullrom',.396);
    const xyz=[],uv=[],faces=[],rows=steps*(pts.length-1);
    for(let i=0;i<=rows;i++){
      const t=i/rows,c=spine.getPoint(t),q=spine.getTangent(t),r=radii.getPoint(t);
      const n=new T.Vector3(-q.y,q.x,0).normalize(),b=q.clone().cross(n).normalize();
      const base=xyz.length/3;
      for(let j=0;j<cols;j++){
        const a=turn*j/cols,k=base+j,l=base+(j+1)%cols;
        const [u,v]=cut(a,t);
        const point=c.clone().addScaledVector(n,r.x*u).addScaledVector(b,r.y*v);
        xyz.push(point.x,point.y,point.z);uv.push(j/cols,t);
        if(i)faces.push(k-cols,l-cols,l,k-cols,l,k);
      }
    }
    for(const i of [0,rows]){
      const c=spine.getPoint(i/rows),k=xyz.length/3;
      xyz.push(c.x,c.y,c.z);uv.push(.5,.5);
      for(let j=0;j<cols;j++){
        const v=3*(i*cols+j),a=k+j+1,b=k+(j+1)%cols+1;
        xyz.push(xyz[v],xyz[v+1],xyz[v+2]);uv.push(.5+.5*cos(turn*j/cols),.5+.5*sin(turn*j/cols));
        if(i)faces.push(k,a,b);else faces.push(k,b,a);
      }
    }
    const key='gsGarg'+name;
    geo[key]=surfaceGeometry(xyz,uv,faces);
    put(key,0,0,0,1,1,1,tint,material);
  }
  function hewn(a,t){
    const edge=.986+.018*cos(8*a+.6*sin(9*t))+.008*cos(17*a+5*t);
    const nick=max(0,sin(23*a+8*t))**7*max(0,sin(39*t-3*a))**4;
    const r=edge-.037*nick+.013*sin(5*a-2*t);
    return [r*cos(a)*1.047,r*sin(a)*(1+.114*cos(a))];
  }
  const fluted=(a,t)=>{
    const r=1-.018*cos(8*a+2.03*t)+.009*cos(16*a+4*t);
    return [cos(a)*r,sin(a)*r];
  };
  carve('Lintel',[
    [6.231,6.232,0,.136,.178],[6.369,6.208,0,.337,.399],
    [6.707,6.139,0,.452,.554],[7.139,6.175,0,.533,.626],
    [7.552,6.314,0,.682,.714],[8.043,6.343,0,.752,.779],
    [8.463,6.254,0,.739,.73],[8.809,6.114,0,.602,.564],
    [9.18,6.029,0,.43,.341],[9.579,6.018,0,.391,.297]
  ],48,6,oak,m.oak,hewn);
  carve('Maw',[
    [6.702,5.724,0,.047,.263],[7.105,5.575,0,.207,.456],
    [7.67,5.522,0,.301,.538],[8.119,5.546,0,.46,.577],
    [8.712,5.692,0,.454,.491],[9.16,5.942,0,.234,.283]
  ],28,4,smoke,m.inkwood,hewn);
  carve('Keel',[
    [6.64,5.35,0,.061,.159],[6.807,5.273,0,.161,.267],
    [7.247,5.13,0,.186,.377],[7.798,5.077,0,.259,.524],
    [8.189,5.111,0,.339,.596],[8.695,5.245,0,.415,.586],
    [9.293,5.401,0,.377,.468],[9.809,5.533,0,.251,.245]
  ],36,5,0x684433,m.ironwood,hewn);

  // The single recurved horn has an octagonal root, an oxide-filled
  // rebate and a stretched, lightly fluted tip. Its socket seats in oak.
  carve('HornSeat',[
    [7.934,6.591,.013,.412,.493],[7.676,6.996,.023,.47,.441],
    [7.441,7.236,.05,.391,.384],[7.279,7.367,.059,.343,.302]
  ],44,6,dark,m.inkwood,hewn);
  carve('Horn',[
    [7.44,7.22,.056,.346,.318],[7.187,7.401,.06,.349,.308],
    [6.986,7.598,.054,.299,.236],[6.878,7.833,.036,.204,.163],
    [6.853,8.062,.019,.132,.102],[6.886,8.259,.01,.068,.054],
    [6.925,8.457,0,.016,.012]
  ],48,7,0x94613c,m.bronze,fluted);
  for(const [name,x,y,r,w,c,k]of [
    ['Collar',7.391,7.267,.416,.132,aged,m.bronze],
    ['Oxide',7.305,7.329,.398,.066,green,m.verdigris],
    ['Lip',7.258,7.364,.393,.051,brass,m.gilt]
  ]){
    const section=[[-.59,.841],[-.475,.973],[-.324,1],[.345,1],[.474,.965],[.6,.849]];
    carve(name,section.map(([u,f])=>[x-.817*u*w,y+.576*u*w,.058,r*f,.91*r*f]),
      40,2,c,k,fluted);
  }
  for(let i=0;i<14;i++){
    const a=turn*i/14;
    put('bead',7.39-.234*cos(a),7.268-.339*cos(a),axis+.058+.377*sin(a),
      .056,.058,.056,i%4?brass:green,i%4?m.bronze:m.verdigris);
  }
  for(const s of sides){
    const id=s>0?'Near':'Far';
    carve('Fang'+id,[
      [7.235,5.919,.476*s,.239,.181],[7.232,5.733,.521*s,.225,.169],
      [7.166,5.498,.539*s,.186,.142],[7.016,5.297,.54*s,.122,.091],
      [6.85,5.174,.532*s,.068,.054],[6.694,5.071,.512*s,.012,.014]
    ],32,5,0xad8156,m.bronze,fluted);
    for(const j of [0,1,2]){
      const x=7.654+j*.276,y=5.774-.022*j,h=[.433,.312,.362][j];
      carve('Peg'+id+j,[
        [x,y,.499*s,.154,.122],[x+.013,y-.128,.528*s,.142,.103],
        [x-.031,y-.7*h,.549*s,.105,.068],[x-.119,y-h,.55*s,.014,.017]
      ],20,4,0x93643f,m.oak,hewn);
    }
  }

  // The pierced hook under the nose, the brow and the cheek returns are
  // cut through from both cheeks. A fading metal fillet stops short of
  // the exposed end grain rather than covering the whole ornament.
  const relief=courtCasting(work,'gsGargCarving');
  for(const s of sides){
    function scroll(points,tint=oak,kind=m.oak,edge=brass,segments=4){
      const inlay=edge?[[.126*s,.016,edge,edge===green?m.verdigris:m.bronze]]:[];
      relief.leaf(points.map(([x,y,d,w,r])=>[x,y,s*d,w,r,s<0?PI:0]),
        tint,kind,inlay,segments);
    }
    scroll([[6.991,6.237,.419,.142,.197],[6.699,6.455,.405,.159,.178],
      [6.433,6.632,.339,.136,.164],[6.213,6.599,.251,.119,.135],
      [6.006,6.407,.184,.076,.109],[5.957,6.163,.165,.066,.094],
      [6.039,6.042,.193,.063,.083],[6.16,6.062,.22,.059,.069],
      [6.197,6.153,.221,.038,.047],[6.126,6.211,.218,.009,.012]],dark,m.inkwood,sap);
    scroll([[6.563,6.192,.325,.182,.198],[6.34,6.12,.305,.149,.153],
      [6.212,5.959,.239,.088,.087],[6.071,5.851,.163,.052,.065],
      [5.915,5.894,.141,.009,.015]],oak,m.oak,aged);
    scroll([[6.653,6.357,.398,.113,.113],[6.403,6.437,.357,.066,.11],
      [6.27,6.356,.329,.065,.067],[6.306,6.236,.342,.031,.048],
      [6.39,6.25,.354,.009,.012]],aged,m.bronze,green);
    scroll([[6.532,5.96,.325,.067,.088],[6.867,6.022,.506,.122,.151],
      [7.164,6.009,.579,.157,.157],[7.514,5.855,.58,.122,.133],
      [7.912,5.806,.626,.142,.114],[8.237,5.792,.647,.063,.076],
      [8.405,5.863,.622,.016,.017]],oak,m.oak,green);
    scroll([[7.337,7.284,.205,.152,.162],[7.649,7.232,.312,.221,.145],
      [7.938,7.003,.412,.245,.178],[8.296,6.933,.475,.187,.163],
      [8.694,6.972,.44,.121,.129],[9.151,7.142,.349,.017,.024]],dark,m.inkwood,brass);
    for(let i=0;i<3;i++){
      const v=.092*i,d=.054*i;
      scroll([[7.374,7.435-v,.223+d,.044,.058],[7.613,7.371-v,.398+d,.05,.056],
        [7.857,7.157-v,.517+d,.053,.065],[8.117,7.074-v,.574+d,.039,.037],
        [8.494,7.033-v,.586+d,.009,.016]],i===2?aged:oak,i===2?m.bronze:m.oak,null);
    }
    scroll([[6.671,6.402,.451,.062,.107],[6.981,6.522,.551,.124,.139],
      [7.219,6.64,.627,.142,.172],[7.644,6.745,.695,.163,.146],
      [8.016,6.638,.768,.119,.142],[8.294,6.614,.758,.091,.103],
      [8.494,6.774,.692,.022,.031]],oak,m.oak,brass);
    scroll([[7.156,6.287,.608,.067,.053],[7.446,6.116,.652,.079,.095],
      [7.681,6.05,.702,.061,.067],[7.994,6.131,.758,.096,.107],
      [8.362,6.403,.774,.151,.156],[8.752,6.402,.678,.161,.136],
      [9.167,6.192,.463,.081,.099],[9.692,6.371,.296,.009,.012]],dark,m.inkwood,aged);
    scroll([[7.683,5.858,.577,.069,.076],[8.163,5.807,.65,.102,.127],
      [8.523,5.891,.673,.136,.148],[8.78,6.094,.614,.096,.109],
      [8.658,6.235,.728,.076,.092],[8.486,6.182,.775,.064,.073],
      [8.484,6.081,.781,.022,.028]],aged,m.bronze,green);
    scroll([[6.837,5.316,.223,.071,.089],[7.228,5.115,.359,.127,.106],
      [7.697,5.047,.497,.151,.128],[8.021,5.129,.56,.11,.142],
      [8.311,5.367,.58,.107,.116],[8.621,5.52,.526,.056,.055],
      [8.97,5.498,.441,.014,.017]],oak,m.oak,sap);
    scroll([[7.839,4.994,.368,.094,.108],[8.111,4.781,.338,.118,.141],
      [8.469,4.751,.292,.121,.147],[8.646,4.895,.31,.108,.13],
      [8.906,5.16,.313,.066,.095],[9.541,5.257,.36,.011,.016]],dark,m.inkwood,brass);
    // Laminated cheek bosses. The dark core is recessed inside a cast
    // bronze socket, with the original rivet head still visible.
    const eye=(shape,x,y,d,w,h,b,c,k,roll=0,pitch=0)=>
      put(shape,x,y,axis+s*d,w,h,b,c,k,s<0?PI:0,roll*s,pitch);
    eye('orb',7.633,6.367,.642,.821,.613,.306,dark,m.inkwood,-.241);
    eye('gsAxle',7.632,6.365,.762,.499,.124,.499,aged,m.bronze,0,PI/2);
    eye('gsLoop',7.632,6.365,.829,.426,.418,.374,brass,m.bronze);
    eye('orb',7.631,6.366,.826,.334,.328,.119,smoke,m.inkwood);
    eye('gsHoop',7.628,6.363,.877,.231,.232,.304,green,m.verdigris);
    eye('orb',7.617,6.358,.872,.161,.163,.098,aged,m.bronze);
    eye('bead',7.596,6.392,.912,.046,.048,.023,p.brass,m.gilt);
    for(let i=0;i<7;i++){
      const a=i*.347+2.682;
      eye('bead',7.631+.274*cos(a),6.365+.242*sin(a),.75,.034,.037,.039,aged,m.bronze);
    }
  }
  relief.finish(0,0,axis);

  // The shackles turn a quarter turn on alternate links. The last ring
  // passes through a slotted brass weight above the highest landing.
  geo.gsGargLink=new T.TorusGeometry(.049,.011,7,18);
  for(const [x,z,y,n]of [[8.917,-12.638,6.543,15],[9.136,-9.232,6.125,11]]){
    const mount=z<axis?-13.215:-9.805;
    put('plate',x,y+.096,(z+mount)/2,.172,.158,abs(z-mount)+.206,dark,m.oak);
    put('plate',x,y+.013,z,.138,.059,.175,ferrous,m.iron);
    put('pin',x,y-.016,z,.047,.124,.047,aged,m.bronze);
    for(let i=0;i<n;i++)
      put('gsGargLink',x,y-.086-.106*i,z,1,1.385,1,
        i%6===4?aged:ferrous,i%6===4?m.bronze:m.iron,(i%2)*PI/2-.224+.048*sin(i));
    const a=y-.086-.106*n;
    put('gsLoop',x,a,z,.112,.129,.19,brass,m.bronze,PI/2-.217);
    put('plate',x,a-.127,z,.132,.132,.046,aged,m.bronze,-.217,PI/4);
    put('bead',x,a-.127,z+.023,.062,.063,.029,green,m.verdigris,-.217);
  }

  // A short ochre valance is hung clear of the casting. The lower seam
  // follows the same folds as the returned back of the fabric.
  const rodY=8.615,rodZ=-9.742;
  roundBeam([7.109,rodY,rodZ],[12.409,rodY,rodZ],.044,oak,m.oak,'pole');
  beam(8.572,7.011,rodZ,7.996,rodY,rodZ,.078,dark,m.oak);
  put('bead',7.107,rodY,rodZ,.108,.122,.123,aged,m.bronze);
  const folds=(u,v,r)=>{
    const x=7.268+.923*u+.057*(1-v)*sin(2.2*v+.419);
    const y=rodY-.028-(1-v)*1.362+(1-v)**3*(.094*cos(4.139*u)+.059*sin(10.27*u)+.012*sin(79*u));
    const f=1-v,phase=turn*u+.32*f*sin(7*u+2*v);
    const z=rodZ+.035+.022*f*f+(.034+.06*f)*sin(phase*2.99)
      +.027*f*cos(phase*5.96-.83*v)+.012*sin(phase*7.9)*f*f;
    return [x,y,z-.012*r,u,v];
  };
  shell('Drape',52,24,folds,[0xab673a,m.cloth],[0x916039,m.cloth],[sap,m.stitch]);
  for(const v of [.047,.083,.941]){
    work.line(u=>folds(u,v,0),52,v===.047?.011:.007,v===.047?dark:brass,m.stitch,'pin');
  }
  for(let i=0;i<=7;i++){
    const [x,y,z]=folds(i/7,1,0);
    put('gsLoop',x,y+.02,rodZ,.116,.156,.121,aged,m.cord,PI/2);
    roundBeam([x,y+.011,z],[x,y-.126,z],.019,aged,m.stitch,'pin');
  }
}
