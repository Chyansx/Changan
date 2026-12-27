// The wall lies at -apothem in each bay. All mouldings face the well (+Z).
function yuanLattice(work,angle,apothem){
  const {T,geo,mat,sides,surfaceGeometry}=work;
  const {PI,cos,sin}=Math;
  const half=apothem*Math.tan(PI/8),span=2*(half-.157);
  const dark=0x293236,cedar=0x374343,green=0x455751,shadow=0x292728;
  const bronze=0x885939,brass=0xb78a51,oxblood=0x75382e,ivory=0xd6d3c7;
  const {lacquer,steel,gilt,china,plaster,stoneHall}=mat;

  // Sweep a low ridged carving, keeping the back below its mounting face.
  // The transverse normal follows the curve, including the opposite fork.
  function carving(name,draw){
    const xyz=[],uv=[],idx=[];
    function sweep(path,n,section){
      const points=Array.from({length:n+1},(_,i)=>path(i/n));
      const tangent=new T.Vector2();
      for(let i=0;i<=n;i++){
        const t=i/n,p=points[i],base=xyz.length/3;
        tangent.subVectors(points[Math.min(i+1,n)],points[Math.max(i-1,0)]).normalize();
        const [r,h,root=0]=section(t);
        const bevel=Math.min(.01,r*.59);
        const profile=[[-1,root],[-1,h-bevel],[-.74,h-.34*bevel],[0,h],
          [.74,h-.34*bevel],[1,h-bevel],[1,root]];
        const count=profile.length;
        for(let j=0;j<count;j++){
          const [u,z]=profile[j],k=base+j;
          xyz.push(p.x+u*r*tangent.y,p.y-u*r*tangent.x,z);
          uv.push(.5+.5*u,t);
          if(i&&j)idx.push(k-count-1,k-count,k,k-count-1,k,k-1);
        }
        if(i===0||i===n)for(let j=2;j<count;j++){
          if(i)idx.push(base,base+j-1,base+j);
          else idx.push(base,base+j,base+j-1);
        }
      }
    }
    draw(sweep);
    geo[name]=surfaceGeometry(xyz,uv,idx);
  }
  const point=(x,y)=>new T.Vector2(x,y);
  function bend(a,b,c,d){
    const curve=new T.CubicBezierCurve(a,point(...b),point(...c),d);
    return t=>curve.getPoint(t);
  }

  // The crown terminates in the two jade leaves. The offshoots start on
  // their parent curves. Those reaching the arch keep a wider tenon.
  const rim=a=>point(1.083*sin(a),1.083*cos(a));
  carving('latticeBoughs',sweep=>{
    sweep(t=>rim((t*2-1)*2.06),80,t=>[.022+.005*cos(PI*t)**2,.041]);
    for(const s of sides){
      function twig(start,b,c,end,r,tip,h,n=8){
        const path=bend(start,b,c,end),flip=point(s,1);
        sweep(t=>path(t).multiply(flip),n,t=>[
          r+(tip-r)*t+.006*(1-t)**6,h-.014*t
        ]);
        return path;
      }
      const trunk=twig(point(.16,-.217),[.731,.22],[.216,.562],rim(.522),.046,.013,.066,18);
      const fork=twig(trunk(.301),[.234,.329],[.043,.218],point(0,.462),.029,.015,.052,10);
      twig(fork(1),[.03,.744],[.159,.796],rim(.09),.021,.014,.044,10);
      twig(fork(.32),[.19,.437],[.323,.504],point(.233,.74),.017,.009,.041);
      const fan=twig(trunk(.53),[.571,.188],[.822,.254],rim(1.154),.028,.012,.055);
      twig(fan(.55),[.829,.354],[.78,.48],rim(.922),.019,.013,.044);
      const top=twig(trunk(.74),[.537,.702],[.649,.53],rim(.781),.021,.013,.048);
      twig(top(.568),[.634,.709],[.551,.769],rim(.614),.016,.012,.037);
      const root=twig(point(.319,-.407),[.598,-.066],[.748,-.35],rim(1.678),.038,.013,.058,13);
      const sprig=twig(root(.426),[.495,-.085],[.572,.09],point(.685,.166),.021,.009,.046);
      twig(sprig(.22),[.659,-.072],[.761,-.022],rim(1.376),.018,.013,.039);
      twig(root(.728),[.901,-.166],[.851,.051],rim(1.521),.018,.013,.045);
      twig(root(.251),[.598,-.413],[.734,-.517],rim(1.887),.019,.013,.042);
    }
  });
  carving('latticeLobe',sweep=>{
    sweep(t=>point(0,.032+t*.412),12,t=>[
      .005+.087*sin(PI*t**1.13)**.84,.012+.012*sin(PI*t)
    ]);
  });
  // The two blades have different cambers. The gilt midrib follows the
  // taller blade down into the point where it meets its other half.
  function wing(s,lower){
    return lower
      ?bend(point(s*.026,-1.101),[s*.262,-.751],[s*.596,-.893],point(s*.837,-.654))
      :bend(point(s*.015,-1.092),[s*.169,-.601],[s*.653,-.762],rim(s*2.06));
  }
  carving('latticeCalyx',sweep=>{
    sweep(t=>point(0,-.876-.25*t),10,t=>[.005+.062*sin(PI*t)**.81,.122+.018*sin(PI*t)]);
    for(const s of sides){
      sweep(wing(s,true),14,t=>[.007+.054*sin(PI*t)**.81,.093+.021*sin(PI*t)]);
      sweep(wing(s,false),19,t=>[.009+.093*sin(PI*t)**.87,.11+.022*sin(PI*t)]);
    }
  });
  carving('latticeVeins',sweep=>{
    for(const s of sides){
      const blade=wing(s,false);
      sweep(blade,19,t=>[.004+.009*sin(PI*t),.116+.022*sin(PI*t),.094]);
    }
  });
  function crest(put){
    const z=.087-apothem,y=4.81,hub=y-.475;
    put('latticeBoughs',0,y,z,1,1,1,oxblood,lacquer);
    put('latticeCalyx',0,y,z,1,1,1,0xa5c9be,china);
    put('latticeVeins',0,y,z,1,1,1,0xc09c63,gilt);
    // Recess the enamel in its toothed bronze seat. The foot of the
    // wheel disappears behind the upward sweep of the pale blades.
    put('shaft',0,hub,z+.035,1.015,.074,1.015,0x59392e,steel,0,0,PI/2);
    put('shaft',0,hub,z+.071,.935,.022,.935,0x348bb0,china,0,0,PI/2);
    for(let j=-3;j<=3;j++){
      const a=j*PI/6,x=.504*sin(a),b=hub+.504*cos(a);
      put('plate',x,b,z+.042,.098,.12,.073,0x3a4851,steel,0,-a);
      put('bead',x,b,z+.082,.044,.044,.023,brass,gilt);
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      put('latticeLobe',0,hub,z+.078,1,1,1,0x522e29,steel,0,a);
      put('latticeLobe',0,hub,z+.094,.744,.916,1,j%2?0x4eafca:0x75c5d7,china,0,a);
    }
    put('pole',0,hub,z+.116,.194,.04,.194,bronze,gilt,0,0,PI/2);
    put('bead',0,hub,z+.142,.122,.122,.058,0x24567c,china);
  }

  // A single casting alternates upright and inverted along the lintel.
  const key=new T.Shape();
  const outline=[[-.5,-.4],[.37,-.4],[.37,.4],[-.31,.4],[-.31,-.114],
    [.09,-.114],[.09,.019],[-.196,.019],[-.196,.267],[.256,.267],[.256,-.267],[-.5,-.267]];
  key.moveTo(...outline[0]);
  for(const p of outline.slice(1))key.lineTo(...p);
  key.closePath();
  geo.latticeKey=new T.ExtrudeGeometry(key,{depth:.032,bevelSize:.008,bevelThickness:.006,bevelSegments:1});
  geo.latticeCorner=new T.CylinderGeometry(.5,.5,1,8);

  const post=1.347,jamb=half-.281,start=post+.125,end=jamb-.105;
  const leafWidth=(end-start)*.5;
  function bay(put,open,offset){
    const z=-apothem;
    function band(bottom,top,d,c,m=lacquer,offset=0){
      put('rail',0,(bottom+top)/2,z+offset,span,top-bottom,d,c,m);
    }
    // The left return is also the next bay's right return. A flat of its
    // octagonal section is parallel to each incoming wall.
    put('latticeCorner',-half,4.43,z,.543,8.51,.543,dark,lacquer,-PI/8);
    for(const [y,d,h,c,m] of [[.128,.683,.356,0x72827f,stoneHall],[.36,.61,.108,bronze,steel],
      [1.961,.623,.286,green,lacquer],[2.122,.635,.042,brass,gilt],[7.306,.627,.254,green,lacquer],
      [7.472,.607,.064,bronze,steel],[8.764,.636,.292,dark,lacquer]]){
      put('latticeCorner',-half,y,z,d,h,d,c,m,-PI/8);
    }
    band(-.05,.174,.441,0x697675,stoneHall);
    band(.174,.255,.382,0x98a19a,stoneHall);
    band(.255,.446,.348,dark);
    band(.446,.505,.306,bronze,steel);
    put('box',0,1.14,z,span,1.27,.213,0xbabdb6,plaster);
    band(1.775,1.849,.297,green);
    band(1.849,2.05,.365,dark);
    band(2.05,2.14,.424,green);
    band(2.001,2.028,.032,brass,gilt,.18);
    function lower(x,width){
      for(const y of [.567,1.713]){
        put('rail',x,y,z+.113,width,.124,.073,green,lacquer);
      }
      for(const s of sides){
        put('stile',x+s*(width/2-.048),1.14,z+.12,.096,1.022,.054,green,lacquer);
      }
    }

    lower(offset,2*post-.205);
    put('box',offset,4.66,z-.029,2.49,5.04,.25,ivory,plaster);
    for(const s of sides){
      const w=2*leafWidth-s*offset,mid=end-w*.5;
      lower(s*mid,w+.021);
      for(const [x,d] of [[offset+s*post,.25],[s*jamb,.21]]){
        put('stile',x,1.14,z,d,1.27,.339,dark,lacquer);
        put('stile',x,4.66,z,d,5.04,.341,cedar,lacquer);
        put('stile',x,4.66,z+.168,.119,5.012,.051,dark,lacquer);
        put('stile',x,4.66,z+.194,.034,4.82,.019,0x8e774e,steel);
        for(const y of [.69,1.595,2.353,6.967]){
          put('plate',x,y,z+.189,.158,.241,.049,0x534839,steel);
          put('bead',x,y,z+.216,.071,.071,.045,brass,gilt);
        }
      }
      put('stile',offset+s*1.221,4.66,z+.109,.04,5.04,.056,bronze,steel);

      // A pair of leaves opens onto the west gallery. The jamb pins stay
      // fixed while the entire sash, including the latch, turns on them.
      if(open&&s>0){
        for(const side of sides){
          const at=mid+side*(w*.5-.045),yaw=side<0?.752:-1.876;
          const leaf=turnTimber({put},at,z,yaw).put;
          const centre=at-side*(w*.25-.045);
          for(const y of [2.408,4.66,6.914]){
            put('pole',at,y,z,.15,.238,.15,bronze,steel);
            put('cap',at,y+.129,z,.153,.049,.153,brass,gilt);
          }
          for(let i=0;i<=5;i++){
            const width=i===0||i===5?.123:.103;
            const x=at-side*i*(w*.5-.106)/5;
            leaf('stile',x,4.66,z,width,4.966,i===0||i===5?.199:.171,dark,lacquer);
          }
          for(const y of [2.229,7.091])leaf('rail',centre,y,z,w*.5-.016,.151,.238,cedar,lacquer);
          for(let i=0;i<8;i++){
            leaf('rail',centre,2.49+i*.62,z,w*.5-.016,i===0||i===7?.106:.093,.136,cedar,lacquer);
          }
          for(const y of [2.49,6.83]){
            const x=at-side*(w*.5-.106);
            leaf('plate',x,y,z+.106,.121,.263,.047,bronze,steel);
            leaf('bead',x,y,z+.139,.071,.071,.045,brass,gilt);
          }
        }
        continue;
      }
      // Closed leaves share a deep meeting stile. Through tenons run
      // behind the vertical bars so there are no coincident front faces.
      for(const y of [2.213,7.107]){
        put('rail',s*mid,y,z,w+.021,.146,.252,cedar,lacquer);
      }
      const bars=5*Math.round(w/leafWidth);
      for(let i=1;i<bars;i++){
        const x=s*(end-w+i*w/bars),meeting=i%5===0;
        put('stile',x,4.66,z+.012,meeting?.153:.103,4.79,meeting?.224:.171,
          meeting?cedar:dark,lacquer);
      }
      for(let i=0;i<8;i++){
        const y=2.49+i*.62;
        put('rail',s*mid,y,z,w+.026,i===0||i===7?.106:.093,.136,cedar,lacquer);
      }
      for(let i=5;i<bars;i+=5)for(const y of [2.49,6.83]){
        const x=s*(end-w+i*w/bars);
        put('plate',x,y,z+.125,.131,.146,.036,bronze,steel);
        put('bead',x,y,z+.146,.059,.059,.033,brass,gilt);
      }
    }
    crest((shape,x,...args)=>put(shape,x+offset,...args));

    band(7.18,7.245,.403,green);
    band(7.245,7.408,.361,dark);
    band(7.296,7.328,.034,bronze,gilt,.183);
    band(7.408,7.874,.248,0xc7c4b5,plaster);
    band(7.874,7.966,.346,cedar);
    band(7.966,8.025,.318,bronze,steel);
    band(8.025,8.615,.252,0x91745a);
    const repeat=14,pitch=(span-.205)/repeat;
    for(let i=0;i<repeat;i++){
      const x=(i-repeat*.5)*pitch;
      put('latticeKey',x+pitch*.5,8.32,z+.124,pitch,.587,1,0x51372e,lacquer,0,i%2?PI:0);
      if(i)put('box',x,8.32,z+.151,.067,.59,.057,0x50362c,lacquer);
    }
    band(8.615,8.688,.337,bronze,steel);
    band(8.688,8.91,.437,shadow);
  }
  // The two side bays divide into three leaves and one. The mural,
  // lower frame and flanking posts move together by one sash width.
  for(let i=0;i<8;i++){
    const offset=i%4===2?leafWidth:0;
    bay(turnTimber(work,0,0,angle+i*PI/4).put,i===1,offset);
  }
}
