// The hull, cap rail, frames and the deck all share the same sheer line.
// The ends rise above the cargo well. Coordinates are local metres.
function sampanBeam(u){
  return 1.413*(.223+.777*Math.pow(Math.max(0,1-u*u),.714));
}
function sheer(u){return 1.287+.512*u**4}
function skiffPoint(u,h){
  const k=.66+.34*(1-(1-h)**2);
  return [u*(4.224+.545*h),-.26*(1-h)+sheer(u)*h,sampanBeam(u)*k];
}
function canopyBow(u,v){
  return [3.866*(u-.5),2.677+.579*(1-v*v)+.108*(2*u-1)**4,
    1.539*v*(.974+.026*Math.cos(Math.PI*2*u))];
}
function quayForms(T,geo,patch){
  const {PI,sin,cos}=Math;
  geo.dockBoard=chamferedBlock(T,.004,.085,.044);
  // The vertical timber tapers towards the sawn face. Its edge carries
  // scars from loading and the split end is deliberately not circular.
  patch('dockPiling',24,8,(u,t)=>{
    const a=u*2*PI;
    const q=Math.round(t*8);
    const lift=[0,.31,.474,.654,.704,.89,.985,1,1][q];
    const radius=[.495,.485,.489,.486,.472,.479,.476,.406,0][q];
    const nick=.025*cos(5*a+lift*.582)+.018*sin(3*a)+.013*sin(8*a-lift);
    const r=radius*(1.+nick);
    return [r*sin(a),lift-.5+(q>4&&q<8?.005*sin(a*3):0),r*cos(a),u,lift];
  });
  // Lower lapstrake boards overlap the garboard plank. The same section
  // turns through the stem and the transom.
  patch('sampanHull',32,16,(u,t)=>{
    const f=(2*u-1),[x,y,z]=skiffPoint(f,t);
    return [x,y,z+.021*(Math.round(16*t)%4)/3,u,t];
  });
  patch('sampanDeck',32,4,(u,v)=>{
    const s=2*u-1;
    return [4.686*s,1.076+.383*s**6,sampanBeam(s)*(2*v-1)*.989,u,v];
  });
  patch('sampanStern',6,8,(u,v)=>{
    const [x,y,z]=skiffPoint(1,v);
    return [x,y,z*(2*u-1),u,v];
  });
  patch('sampanShade',20,20,(u,t)=>{
    const [x,y,z]=canopyBow(u,2*t-1);
    return [x,y+.019*sin(8*PI*u),z,u,t];
  });
  patch('sampanBlade',8,10,(u,t)=>{
    const w=.082+.112*Math.sin(t*PI*.8);
    return [(u-.5)*2*w,-1.192*t,.035*(2*u-1)**2+.17*t*t,u,t];
  });
  // Keep the strand pitch continuous through the bends. TubeGeometry's
  // default U runs along the path, while the piling ropes need U around it.
  function dockRope(name,segments,radius,curve){
    const knots=Array.from({length:segments+1},(_,i)=>new T.Vector3(...curve(i/segments)));
    const path=new T.CatmullRomCurve3(knots);
    const tube=new T.TubeGeometry(path,segments,radius,8);
    const uv=tube.attributes.uv,len=path.getLength();
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),len*uv.getX(i));
    geo[name]=tube;
  }
  dockRope('mooring',24,.038,t=>[1.931*(t-.5),-.891*t*(1-t),.08*sin(t*PI)]);
  for(const laps of [4,6])dockRope('wrap'+laps,laps*20,.0285,t=>{
    const a=2*PI*laps*t;
    const tuck=Math.max(0,1-Math.min(t,1-t)*laps*8);
    const r=.231-.066*tuck*tuck;
    return [r*cos(a),-.0087*a+.011*sin(2*a),r*sin(a)];
  });
  const rope=Array.from({length:128},(_,i)=>{
    const t=i/127,a=2*PI*6*t,r=.125+.219*t;
    return new T.Vector3(r*sin(a),.021+.008*sin(3*a),r*cos(a));
  });
  geo.hawser=new T.TubeGeometry(new T.CatmullRomCurve3(rope),140,.019,5);
  patch('broadPad',22,6,(u,t)=>{
    const a=2*PI*(.031+.938*u),r=t*(.449+.036*sin(7*a));
    return [r*sin(a),.069*t**3*(1+.511*cos(5*a)),r*cos(a),u,t];
  });
}

function wineSampan(work,stock,quay,rail){
  const PI=Math.PI,turn=PI/2;
  const {wood,brass,sides}=work;
  const dark=0x291e26,brown=0x69341d,green=0x245257,red=0x8a2a22,raw=0x97582d,
    gold=0xbd773a,leaf=0xf1c66c,rope=0xa97742,black=0x21232d,clay=0x5b291d;
  const x=-448.14,z=138.73,a=-1.33,at=stock.frame(x,z,a);
  const yaw=s=>s<0?a+PI:a,house=-1.41;
  // Align the brow to the oblique hull. Both mooring lines terminate
  // at real posts on either side of the loading bay.
  const quayX=-453.8,board=1.23,lip=1.198;
  const head=(quayX-.154-x-board*Math.cos(a))/Math.sin(a);
  const [,,centre]=at(board,0,head),north=centre-1.26,south=centre+1.26;
  rail(quayX,131.47,quayX,north,false);
  rail(quayX,south,quayX,149.5);
  const turnDeck=d=>turnTimber(d,x,z,a);
  const near=(u,v,draw)=>{
    const [X,,Z]=at(u-x,0,v-z);
    work.near(X,Z,d=>draw(turnDeck(d)));
  };
  ferryBrow({...work,...turnDeck(work),near,bronze:gold},x+board,z+head,z+lip,quay,1.385,1.45);
  for(const s of sides){
    work.put('sampanHull',x,0,z,1,1,1,brown,wood,yaw(s));
    work.put('sampanStern',x,0,z,1,1,1,red,wood,yaw(s));
  }
  work.put('sampanDeck',x,0,z,1,1,1,0x895035,30,a);
  work.put('sampanShade',...at(house,0),1,1,1,green,9,a);
  work.near(x,z,d=>{
    const {put,beam}=d;
    const bar=(u,h,v,w,H,l,c,m=wood)=>put('filet',...at(u,h,v),w,H,l,c,m,a);
    const panel=(u,h,v,w,H,c,m,angle=a)=>put('brocade',...at(u,h,v),w,H,1,c,m,angle);
    const rod=(u,h,v,D,H,c,m=wood)=>put('shaft',...at(u,h,v),D,H,D,c,m,a);
    for(const s of sides){
      // Sweep each wale from bow to stern instead of approximating the
      // boat with a scaled ellipsoid. Small plates cover the plank ends.
      for(let j=0;j<24;j++){
        const t=j/12-1,u=t+1/12;
        const pt=(t,k,dy=0)=>{
          const [x,y,z]=skiffPoint(t,k);
          return at(x,y+dy,s*(z+.036));
        };
        for(const k of [.391,.631,.867,1]){
          beam(...pt(t,k),...pt(u,k),k===1?.128:.057,k===1?gold:k===.867?red:dark,k===1?brass:wood);
        }
        if(j%2===0){
          beam(...pt(t,.423),...pt(t,1),.083,clay,wood);
          put('bead',...pt(t,.921),.073,.069,.139,leaf,brass,a);
        }
      }
      for(const k of sides){
        const u=k*4.729;
        bar(u,1.639,s*.317,.147,.477,.137,dark);
        put('finial',...at(u,1.966,s*.317),.171,.279,.171,gold,brass);
        beam(...at(u,1.859,s*.32),...at(k*4.43,1.617,s*.636),.084,gold,brass);
      }
      bar(s*4.732,1.798,0,.142,.139,.841,green);
      bar(s*4.732,1.677,0,.151,.059,.816,gold,brass);
      const u=house+s*1.503;
      for(const k of sides){
        rod(u,1.943,k*1.061,.122,1.724,red);
        for(const h of [1.276,2.489,2.71])rod(u,h,k*1.061,.173,.112,gold,brass);
        beam(...at(u,2.377,k*1.067),...at(u-.404*s,2.757,k*1.067),.087,brown,wood);
      }
      bar(house,2.754,s*1.109,3.566,.144,.144,dark);
      bar(house,2.669,s*1.125,3.641,.035,.148,gold,brass);
      bar(house,1.384,s*1.122,3.258,.169,.138,brown);
      panel(house,1.368,s*1.202,2.926,.129,green,13,yaw(s));
      for(let j=0;j<3;j++){
        const t=house+.936*(j-1);
        put('wineCurtain',...at(t,2.651,s*1.131),.919,j===1?.338:.447,.473,j===1?red:green,j===1?9:10,yaw(s));
      }
      const u0=house+s*1.187;
      bar(u0,2.738,1.297,.087,.102,.615,dark);
      stock.lamp(d,...at(u0,2.263,1.412),.509,0xffbc62);
      bar(u0,2.669,1.4,.032,.197,.042,gold,brass);
      // The painter is tied to an actual rail post. Its own weight pulls
      // the free section below the straight chord.
      const x1=3.912*s,anchor=at(x1,1.731,.61);
      const target=[quayX,quay+.611,s>0?south:131.47+(north-131.47)/3];
      rod(x1,1.555,.61,.13,.539,dark);
      for(const h of [1.499,1.728,1.803])rod(x1,h,.61,.185,.073,rope);
      const line=t=>anchor.map((v,j)=>v+(target[j]-v)*t-(j===1?2.08*t*(1-t):0));
      for(let j=0;j<10;j++)beam(...line(j/10),...line((j+1)/10),.038,rope,wood);
      for(let j=0;j<3;j++)
        put('lip',target[0],target[1]+.038*j,target[2],.379,.379,.423,rope,wood,0,0,turn);
    }
    // Split-bamboo bows keep the awning in tension.
    for(let j=0;j<=6;j++){
      const bow=v=>{
        const [u,h,w]=canopyBow(j/6,v);
        return at(u+house,h+.014,w);
      };
      for(let k=-6;k<6;k++)beam(...bow(k/6),...bow((k+1)/6),j%3?.055:.082,j%3?brown:gold,j%3?wood:brass);
    }
    for(const k of sides){
      bar(house,2.696,1.524*k,3.909,.077,.069,gold,brass);
      for(let j=0;j<6;j++)bar(house+.52*(j-2.5),1.368,k*.95,.058,.477,.066,red);
    }
    // A caged window, travel chests, bowls and the trade cargo.
    const cap=a-turn;
    stock.lattice(d,...at(house-1.572,1.958,0),2.051,1.356,cap,0xffc668);
    bar(house-1.592,2.702,0,.204,.181,2.34,brown);
    bar(house-.321,1.271,-.471,1.949,.414,.729,brown);
    for(const h of [1.203,1.456])bar(house-.321,h,-.471,1.982,.051,.754,gold,brass);
    put('brocade',...at(house-.311,1.492,-.472),1.824,.68,1,green,8,a,0,-turn);
    for(let j=0;j<3;j++)stock.cup(d,...at(house-.899+j*.44,1.505,-.341),.277);
    stock.jar(d,...at(house+.51,1.084,.346),.825,0x286061,a,1);
    // Tighten the cargo rack toward the bow. Leave one full bay at
    // midships for a person to step down between the cargo and awning.
    const rack=2.755;
    bar(rack,1.136,0,1.873,.159,1.783,brown);
    for(const k of sides){
      bar(rack,1.372,k*.817,1.878,.353,.087,red);
      bar(rack,1.571,k*.817,1.925,.073,.114,gold,brass);
      for(let i=0;i<=3;i++)bar(rack+(i-1.5)*.596,1.398,k*.867,.059,.454,.058,green,brass);
      panel(rack,1.349,.873*k,1.831,.213,black,13,yaw(k));
      for(let i=0;i<3;i++){
        const u=rack+(i-1)*.606,b=i+(k>0?0:1),c=[0x274854,0x73412a,0x2a5f60,0xbdaf85][b];
        stock.jar(d,...at(u,1.219,k*.355),[.739,.63,.831,.62][b],c,a+.251*i,b%3);
      }
    }
    put('hawser',...at(4.023,1.232,-.043),.79,.93,.79,rope,wood,a);
    // Sweeping oar lashed to the outboard thole.
    rod(3.116,1.413,-.959,.103,.771,green,brass);
    beam(...at(1.993,2.079,-.18),...at(5.022,.178,-2.273),.079,raw,wood);
    put('sampanBlade',...at(4.319,.619,-1.785),1,1,1,raw,wood,a,1.015,.495);
    wineLotuses(d);
  });
}

function wineLotuses(d){
  const {sin,cos,PI}=Math;
  const random=d.random(93561);
  for(const [X,Z] of [[-451.31,131.31],[-444.9,145.8],[-451.36,145.43],[-441.6,135.69]]){
    for(let j=0;j<9;j++){
      const a=2.39*j,r=.64+.085*j,w=.36+.664*random();
      d.put('broadPad',X+r*sin(a),.043+.009*j,Z+r*cos(a),w,.713,w,0x245946,0,a,.036);
    }
    for(let j=0;j<2;j++)for(let k=0;k<8;k++){
      const a=(k+.5*j)*PI/4,r=.043+.066*j;
      d.put('lotusBlade',X+r*sin(a),.124,Z+r*cos(a),j?.244:.152,j?.249:.312,j?.352:.168,
        j?0xfa8268:0xffdc9e,22,a,0,.23+j*.318);
    }
    d.put('bead',X,.283,Z,.179,.221,.179,0xffde9b,1);
    d.halo(X,.374,Z,2.247,0xe88726);
  }
}

// A post light is a cased octagonal lamp, with opaque caps. Keep it small
// on the quay and tall on the humpback bridge above the cargo landing.
function dockLantern(d,x,y,z,r){
  const {put,wood,brass}=d;
  const brown=0x452027,gold=0xc48540,jade=0x25454b;
  put('octBase',x,y,z,.786*r,1.143*r,.786*r,0xedb771,5);
  for(const [h,D,H,c,shape] of [[-.751,.667,.199,gold,'socket'],
    [-.612,1.084,.177,brown,'octBase'],[-.508,.911,.079,gold,'octBase'],
    [.538,.913,.102,gold,'octBase'],[.642,1.019,.155,brown,'octBase'],
    [.706,1.221,.084,gold,'octBase'],[.819,1.362,.247,jade,'octRoof'],
    [1.017,.257,.371,gold,'finial']])
    put(shape,x,y+h*r,z,r*D,r*H,r*D,c,c===brown?wood:brass);
  for(let j=0;j<8;j++){
    const a=Math.PI*(j+.5)/4;
    put('box',x+.392*r*Math.sin(a),y,z+.392*r*Math.cos(a),.064*r,1.104*r,.062*r,brown,wood,a);
  }
  d.halo(x,y,z,r*3.647,0xf78c27);
}

function dockRail(d,x,z,X,Z,y,n,startLamp=true,long=false,between=false){
  const {brass,wood,stone,sides,box,beam,put}=d;
  const {at,bar,L,a}=d.span(x,z,X,Z);
  const pitch=L/n,red=0x862c1e,dark=0x45202a,patina=0x26535a,leaf=0xc4884a;
  const pos=(u,h,v=0)=>at(u,y+h,v);
  if(long){
    bar(y+.103,.454,.214,0x504a4a,stone);
    bar(y+1.026,.243,.174,red,wood);
    bar(y+1.138,.168,.055,leaf,brass);
  }
  bar(y+.43,.15,.132,red,wood);
  bar(y+.347,.184,.039,leaf,brass);
  for(let i=0;i<=n;i++){
    const u=i*pitch;
    // A return between two existing rails shares both corner posts.
    if(!between||i!==0&&i!==n){
      if(long)box(...pos(u,.701),.246,1.286,.246,dark,wood,a);
      put('filet',...pos(u,.24),.369,.27,.369,0x786158,stone,a);
      for(const h of [.361,1.224])box(...pos(u,h),.314,.12,.314,leaf,brass,a);
      if(i===0&&startLamp||i===n||long&&i%4===0)dockLantern(d,...pos(u,1.724),.608);
      else put('finial',...pos(u,1.508),.246,.478,.246,leaf,brass);
    }
    if(i===n)continue;
    for(const s of sides){
      const j=u+pitch*(.5+.261*s),mid=u+pitch*.5;
      box(...pos(j,.731),.108,.518,.108,red,wood,a);
      box(...pos(j,.739),.156,.124,.158,leaf,brass,a);
      beam(...pos(mid,.927),...pos(mid+.273*s,.707),.067,dark,wood);
      beam(...pos(mid+.273*s,.707),...pos(mid,.498),.067,dark,wood);
    }
    put('octBase',...pos(u+.5*pitch,.712),.292,.128,.292,patina,brass,a,0,Math.PI/2);
    for(const s of sides)put('petalDisc',...pos(u+.5*pitch,.712,s*.069),.228,.228,1,dark,7,s<0?a+Math.PI:a);
  }
}

function winePier(work,x,z,X,Z,height,openings=[]){
  const {L,at,a,bar}=work.span(x,z,X,Z);
  const {sides,stone,wood,brass}=work;
  const red=0x732924,timber=0x402028,rock=0x625354,gilt=0xb27638;
  bar(height-.69,9,1.269,rock,stone);
  bar(height-.116,9.075,.229,0x7a6e69,16);
  const n=Math.ceil(L/3.928);
  for(const s of sides){
    bar(height-.284,.322,.507,timber,wood,4.477*s);
    bar(height-.349,.28,.083,gilt,brass,4.536*s);
    work.railBays(L,s,openings,(from,to)=>{
      const [x,,z]=at(from,0,4.199*s),[X,,Z]=at(to,0,4.199*s);
      const count=Math.ceil((to-from)/3.928);
      work.near((X+x)/2,(z+Z)/2,d=>dockRail(d,x,z,X,Z,height,count,true,true));
    });
    work.near((X+x)/2,(z+Z)/2,d=>{
      for(const k of [2.836,3.026])d.box(...at(L/2,height+.013,k*s),L,.033,.056,gilt,brass,a);
      for(let j=0;j<n;j+=2){
        const u=(j+.5)*L/n,v=4.116*s;
        d.disc(...at(u,.747,v),.428,1.62,red,wood);
        for(const k of sides){
          d.beam(...at(u,.337,v),...at(u+k*1.659,height-.286,v),.231,timber,wood);
        }
        d.box(...at(u,height-.547,v),.311,.198,1.425,timber,wood,a);
        d.disc(...at(u,.649,v),.497,.163,gilt,brass);
      }
    });
  }
}

// Shallow timber arches spring from the stone piers. The tread, inlay
// and top rails use the same evenly spaced stations along the camber.
function wineBridge(work,stock){
  const {PI}=Math,turn=PI/2;
  const {sides,wood,brass,stone}=work;
  const brown=0x48242a,deep=0x232232,gold=0xc08646,leaf=0xe6b463,green=0x214c52,
    red=0x922d20,stoneGrey=0x6e6260,slate=0x47404a;
  const arch=t=>[-453.5+55.5*t,2.22+2.64*4*t*(1-t),154];
  const n=14;
  for(let i=0;i<n;i++){
    const [x,y,z]=arch(i/n),[X,Y]=arch((i+1)/n);
    const pitch=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y);
    const pos=(u,h,v)=>[x+(X-x)*u,y+(Y-y)*u+h,z+v];
    const mid=(h,v=0)=>pos(.5,h,v);
    work.box(...mid(-.584),L+.143,1.031,8.91,slate,stone,0,pitch);
    work.box(...mid(-.047),L+.017,.144,8.97,0x86766a,16,0,pitch);
    for(const s of sides){
      const v=4.189*s;
      work.beam(...pos(0,1.19,v),...pos(1,1.19,v),.241,red,wood);
      work.beam(...pos(0,1.343,v),...pos(1,1.343,v),.121,gold,brass);
      work.level(...pos(0,-.047,v),.379,1.581,.379,brown,wood);
      if(i===n-1)work.level(...pos(1,-.047,v),.379,1.581,.379,brown,wood);
    }
    work.near(x,z,d=>{
      const {put,beam,box}=d;
      const plank=(h,v,H,w,c,m)=>box(...mid(h,v),L+.022,H,w,c,m,0,pitch);
      // Four courses, joint protectors and a cut-in centre seal.
      for(const s of sides){
        for(const v of [2.628,2.871])plank(.039,v*s,.027,.063,gold,brass);
        plank(.031,2.743*s,.019,.174,deep,stone);
        plank(.066,3.439*s,.086,.894,0x6c625c,stone);
        plank(.156,4.201*s,.326,.651,stoneGrey,stone);
        plank(.334,4.201*s,.059,.711,gold,brass);
        plank(-.213,4.463*s,.367,.187,brown,wood);
        plank(-.421,4.488*s,.092,.214,gold,brass);
        plank(-.701,4.449*s,.492,.244,red,wood);
        plank(-.989,4.448*s,.153,.356,green,brass);
        put('brocade',...mid(-.692,4.582*s),L-.124,.379,1,green,8,s<0?PI:0,pitch*s);
        const v=4.189*s;
        for(const h of [.503,1.017])beam(...pos(0,h,v),...pos(1,h,v),.137,red,wood);
        for(const k of [-1,1]){
          const start=.5+k*.421;
          beam(...pos(start,.497,v),...pos(start-k*.203,.837,v),.101,brown,wood);
          beam(...pos(start-k*.203,.837,v),...pos(.5,.982,v),.078,gold,brass);
          for(const t of [.169,.338]){
            const u=.5+k*t;
            put('filet',...pos(u,.763,v),.093,.582,.094,red,wood);
            box(...pos(u,.723,v),.137,.082,.14,gold,brass);
          }
        }
        put('octBase',...mid(.743,v),.467,.165,.467,green,brass,0,0,turn);
        put('petalDisc',...mid(.743,4.278*s),.387,.387,1,deep,7,s>0?0:PI);
        for(const edge of i===n-1?[0,1]:[0]){
          for(const [h,w,H,c,m] of [[.286,.627,.53,stoneGrey,stone],[.558,.526,.15,gold,brass],
            [1.087,.455,.104,green,brass],[1.479,.484,.169,gold,brass]]){
            put('filet',...pos(edge,h,v),w,H,w,c,m);
          }
          if((i+edge)%3===1){
            put('shaft',...pos(edge,1.774,v),.245,.559,.245,brown,wood);
            put('collar',...pos(edge,1.874,v),.426,.211,.426,gold,brass);
            dockLantern(d,...pos(edge,2.664,v),.903);
          }else put('finial',...pos(edge,1.761,v),.311,.464,.311,gold,brass);
          const C=pos(edge,-.427,s*4.618);
          put('tablet',...C,.651,1.115,.324,brown,wood);
          put('octBase',...pos(edge,-.462,4.856*s),.517,.273,.517,gold,brass,0,0,turn);
          put('petalDisc',...pos(edge,-.462,5.001*s),.429,.429,1,deep,7,s>0?0:PI);
        }
        for(const u of [.27,.727])
          put('filet',...pos(u,.077,s*2.749),.256,.065,.256,gold,brass,PI/4,pitch*.707,pitch*.707);
      }
      for(let j=0;j<4;j++){
        const u=(j+.5)*.25;
        put('filet',...pos(u,.041,0),.977,.041,5.116,j%2?0x756454:0x7e6a5e,16,0,pitch);
      }
      if(i%3===1){
        put('octBase',...mid(.064),2.075,.037,2.075,gold,brass,0,pitch);
        put('octBase',...mid(.076),1.944,.046,1.944,deep,stone,0,pitch);
        put('petalDisc',...mid(.106),1.823,1.823,1,green,7,-turn,0,pitch-turn);
      }
    });
  }
  const left=-445.5,right=-406;
  for(const X of [left,right]){
    const p=X===left?1:-1;
    for(const [y,w,H,D,c,m] of [[.349,3.779,.751,9.953,slate,stone],
      [1.164,3.033,1.484,9.126,stoneGrey,stone],[1.913,3.294,.224,9.467,deep,stone],
      [2.113,3.618,.243,9.528,gold,brass],[2.426,4.148,.436,9.157,brown,wood]])
      work.box(X,y,154,w,H,D,c,m);
    work.near(X,154,d=>{
      for(const s of sides){
        for(const H of [.654,1.034,1.452])d.box(X,H,154+s*4.553,2.927,.047,.072,0x332e32,stone);
        d.put('octBase',X,1.299,154+s*4.633,1.417,.322,1.417,gold,brass,0,0,turn);
        d.put('petalDisc',X,1.299,154+s*4.817,1.171,1.171,1,deep,7,s>0?0:PI);
        d.beam(X,.661,154+s*3.92,X-p*5.22,1.471,154+s*3.92,.314,brown,wood);
      }
    });
  }
  work.near((left+right)/2,154,d=>{
    for(const s of sides){
      const pt=(f,h=0,v=4.34)=>[left+(right-left)*f,.899+2.659*4*f*(1-f)+h,154+s*v];
      for(let i=0;i<24;i++){
        const f=i/24,g=(i+1)/24;
        d.beam(...pt(f),...pt(g),.518,red,wood);
        d.beam(...pt(f,-.194,4.57),...pt(g,-.194,4.57),.091,gold,brass);
        if(i%2===0){
          const [X,H,Z]=pt(f);
          const top=arch((X+453.5)/55.5)[1]-.929;
          if(top>H)d.level(X,H,Z,.197,top-H,.197,brown,wood);
          if(s>0)d.box(X,H+.023,154,.174,.228,8.946,brown,wood);
        }
      }
    }
  });
  cargoLanding(work,stock);
  wineBank(work,stock);
}

// A narrow service gallery on the dry bank between the old house and
// the side canal. Its projecting end faces the hoist, across the water.
function wineBank(work,stock){
  const {wood,stone,brass,sides}=work;
  const oak=0x563024,red=0x702d24,dark=0x301f27,teal=0x21494c,gold=0xae743e,grey=0x5d5852;
  const X=-385.64,z=140.026;
  work.box(-384.31,.116,141.154,28.17,.294,9.47,0x585253,16);
  work.box(-384.31,.143,145.955,28.31,.45,.463,grey,stone);
  work.box(-384.31,.408,145.924,28.33,.098,.522,0x817464,stone);
  work.put('roof',X,4.184,z,14.49,1.228,5.35,0x233839,3);
  work.box(X,.417,z,13.529,.323,5.116,0x6c4831,30);
  work.box(X,3.978,z,13.535,.35,4.787,oak,wood);
  for(let i=-2;i<=2;i++){
    for(const s of sides)work.put('shaft',X+i*3.196,2.259,z+s*2.056,.247,3.518,.247,red,wood);
  }
  work.near(X,z,d=>{
    const {put,beam}=d;
    const board=(x,y,z,w,h,l,c,m=wood)=>put('filet',x,y,z,w,h,l,c,m);
    stock.eaves(d,X,4.184,z,14.49,1.228,5.35,0);
    board(X,3.768,z+2.115,13.617,.237,.339,dark);
    board(X,3.652,z+2.287,13.678,.079,.069,gold,brass);
    board(X,.661,z+2.41,13.412,.216,.281,oak);
    for(let j=-2;j<=2;j++){
      const x=X+j*3.196;
      stock.bracket(d,x,4.02,z+2.056,0,.849);
      board(x,.768,z+2.056,.521,.351,.522,grey,stone);
      for(const h of [.943,1.321,3.186])put('collar',x,h,z+2.056,.316,.137,.316,gold,brass);
      if(j===2)continue;
      const c=x+1.598;
      put('brocade',c,3.765,z+2.296,2.986,.179,1,dark,13);
      const cloth=j<0?0x984031:0x215f61;
      if(j===-2){
        // Visible shelves through an open hatch at one end.
        for(const s of sides)board(c+s*1.296,1.988,z+.67,.144,2.803,.686,red);
        for(let i=0;i<3;i++){
          const y=.769+i*.82;
          board(c,y,z+.724,2.644,.115,.691,oak);
          for(let k=-1;k<=1;k++)stock.jar(d,c+.756*k,y+.061,z+.68,.586+(k-i%2)*.062,
            [teal,0xab7045,0xddba88][(k+i+1)%3],.21*k,(k+i+1)%3);
        }
      }else if(j===0){
        for(const k of [-1,0,1])stock.lattice(d,c+k*.956,2.034,z+1.036,.902,2.78,0,0xffb467,false);
      }else{
        board(c,1.079,z+1.308,2.901,1.01,.975,dark);
        board(c,1.617,z+1.311,2.954,.126,1.068,oak);
        for(let k=-2;k<=2;k++)board(c+.531*k,1.081,z+1.813,.483,.813,.092,red);
        for(let k=0;k<3;k++)stock.jar(d,c-.948+.72*k,1.686,z+1.36,.888-.122*k,0x947553,.13*k,k);
      }
      for(let k=-1;k<=1;k++)
        put('wineCurtain',c+k*.961,3.651,z+1.924,.966,.511+.249*((k+j+3)%2),1.148,cloth,j%2?10:9);
      const lx=c-.993;
      board(lx,3.742,z+2.629,.127,.109,1.214,oak);
      board(lx,3.473,z+2.946,.048,.628,.047,gold,brass);
      stock.lamp(d,lx,2.799,z+2.946,.54,j%2?0xff9958:0xf9bf74);
    }
    // Fitted doors on the upper balcony. The house behind is the original
    // last plot of the east row, looking down the canal to the south.
    const b=-383.43;
    board(b,5.989,137.01,10.385,.287,2.167,oak,30);
    for(const h of [6.31,6.951,7.043])
      board(b,h,138.034,10.376,.118,.194,h>7?gold:red,h>7?brass:wood);
    for(let k=-12;k<=12;k++){
      const u=b+.419*k;
      board(u,6.54,138.023,.083,.798,.081,oak);
      if(k%6===0){
        board(u,8.428,137.217,.233,4.729,.247,red);
        stock.bracket(d,u,10.731,137.258,0,.621);
        beam(u,5.207,136.271,u,5.916,137.871,.186,oak,wood);
        if(Math.abs(k)<12){
          board(u,10.281,137.781,.127,.159,1.263,oak);
          stock.lamp(d,u,9.273,138.14,.58,0xffaf71);
          board(u,9.957,138.119,.062,.601,.069,gold,brass);
        }
      }
    }
    for(const q of sides){
      for(const x of [b+q*3.491,b+q*.481])stock.lattice(d,x,8.459,136.419,.887,2.587,0,0xe8a152,false);
      const x=q>0?-376.319:-395.425;
      for(let i=0;i<4;i++){
        const u=x+q*(i%2)*1.437,v=143.63-1.389*(i>>1);
        put('wineCrock',u,.281,v,1.624,1.417,1.624,i%2?0x834d34:0x5b4036,26,.238*i);
        put('wineSeal',u,.281,v,1.624,1.417,1.624,i%2?red:teal,27,.238*i);
      }
      board(x,1.777,145.513,.217,3.048,.238,red);
      board(x,3.297,145.513,.43,.122,.43,gold,brass);
      dockLantern(d,x,4.025,145.513,.85);
    }
    // Raised revetment on the near bank. Stop the stone course at
    // the start of the wider basin, leaving the water uninterrupted.
    for(let j=0;j<15;j++){
      const x=-398.89+j*1.966;
      board(x,.033,163.066,1.936,.597,.744,j%2?0x726052:0x78695f,stone);
      board(x,.358,163.027,1.971,.113,.846,0x625144,stone);
      board(x,.143,163.548,1.941,.329,.32,0x55494b,stone);
      if(j%3===0){
        put('dockPiling',x,.434,162.607,.412,1.156,.402,0x684837,36);
        put('collar',x,.816,162.607,.484,.138,.482,0x665245,brass);
      }
    }
    for(let i=0;i<=12;i++){
      const u=-397.731+i*2.243;
      board(u,.444,146.303,.423,.949,.406,grey,stone);
      if(i===12)break;
      for(const h of [.603,.788])
        board(u+1.122,h,146.214,2.262,.084,.134,h>.7?oak:dark);
      if(i%3===1)put('lip',u,.557,146.554,.433,.433,.974,0x85603a,brass);
    }
    for(const x of [-387.36,-383.41]){
      for(let i=0;i<2;i++)board(x,.324+i*.174,143.124-.373*i,2.615,.179,.436,grey,stone);
    }
  });
}

// Short joints are offset a full bearer between successive courses. The
// planks meet at the centres of the piles so neither end hangs free.
function pierJoinery(d,at){
  const {put,sides,brass,stone,beam}=d;
  const {PI,cos,sin}=Math,turn=PI/2;
  const rand=d.random(265309);
  const grey=0x675d4c,umber=0x5c3d31,brassEdge=0x8c603d,
    fibre=0xab8352,iron=0x47453e;
  const board=(u,y,v,L,h,w,c=grey)=>put('dockBoard',...at(u,y,v),L,h,w,c,35,-turn);
  function boards(y,center,L,W,rows){
    const spacing=W/rows,bays=L>9?6:4;
    for(let i=0;i<rows;i++){
      const v=center+(i-(rows-1)*.5)*spacing;
      const split=(1+(i*5+(i%7===1?1:0))%3);
      for(let j=0;j<bays;){
        const k=Math.min(bays,j===0?split:j+2+(i%3===0?0:1));
        const u=L*((j+k)/(bays*2)-.5),l=L*(k-j)/bays;
        const height=y+.011*(rand()-.5);
        const oak=[0x746a54,0x8a6c59,0x67493e,0x674738,0x89705a,0x816044,0x766450][Math.floor(rand()*7)];
        board(u,height-.063,v,l-.014,.126,spacing-.009-rand()*.006,oak);
        for(const s of sides){
          const along=u+s*(l*.5-.079-.019*rand());
          put('octBase',...at(along,height-.001,v+.074*s),.038,.009,.038,iron,brass);
        }
        j=k;
      }
    }
  }
  boards(2.224,0,13.263,13.505,36);
  boards(1.517,-11.46,8.345,7.812,21);
  const cable=(a,b,r,c=fibre)=>{
    const axis=new d.T.Vector3().fromArray(b).sub(new d.T.Vector3().fromArray(a));
    const m=a.map((q,i)=>(q+b[i])*.5);
    put('pole',...m,r,axis.length()+.008,r,c,37,0,0,0,axis.normalize());
  };
  for(let k=-1;k<=1;k++){
    put('dockBoard',...at(k*4.131,1.175,-11.46),8.067,.428,.229,0x4a3427,35);
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      const v=s*6.652;
      board(0,1.227+.319*i,v,12.983,.275,.34,umber);
    }
    board(0,1.151,-11.46+s*3.773,8.475,.457,.381,umber);
    put('dockBoard',...at(s*6.42,1.783,0),13.569,.49,.379,umber,35);
    // Skirt beams over the gauge of the trestles. Between them a fender
    // takes the boat before it strikes the stone abutment.
    for(let j=-2;j<=2;j++){
      const u=j*2.986,v=s*6.829;
      const h=1.07+.024*rand();
      put('dockBoard',...at(u,h,v),.346,2*h,.398,0x593b2d,35,-turn);
      for(const h of [.577,1.82])put('filet',...at(u,h,v),.397,.123,.423,iron,brass,-turn);
      if(j===2)continue;
      beam(...at(u,.511,v),...at(u+1.397,1.965,v),.252,0x49332b,35);
      beam(...at(u+1.397,1.965,v),...at(u+2.986,.511,v),.252,0x573d32,35);
      for(const x of [.438,1.498,2.558])
        put('bead',...at(u+x,1.869,s*6.822),.111,.108,.098,brassEdge,brass);
    }
    for(let j=0;j<=4;j++){
      const v=-7.576-1.931*j,u=s*3.841;
      const lamp=j===1||j===4;
      const top=lamp?2.758:2.288+.185*rand();
      const D=.427+.062*rand();
      put('dockPiling',...at(u,top*.5-.168,v),D,top+.336,D,0x705145,36,rand());
      for(const [y,w,h] of [[.743,1.085,.147],[1.192,1.1,.149],[1.578,1.08,.154],[top-.163,1.108,.107]]){
        put('collar',...at(u,y,v),D*w,h,D*w,iron,brass);
        put('collar',...at(u,y+.441*h,v),D*(w+.021),.026,D*(w+.021),brassEdge,brass);
      }
      if(lamp)dockLantern(d,...at(u,top+.585,v),.734);
      else{
        put('tileCap',...at(u,top+.028,v),1.102*D,.081,1.102*D,0x796450,36);
        put('octBase',...at(u,top+.08,v),.112,.054,.112,iron,brass);
      }
      if(j===0)continue;
      put(j===2?'wrap6':'wrap4',...at(u,2.053,v),D/.45,1,D/.45,0x937044,37,turn*s);
      if(j>1)put('mooring',...at(u+.209*s,2.025,v+.9655),1,1,1,0xa27b4e,37,s<0?PI:0);
      if(j===3){
        const p=t=>at(s*(3.64-.733*t),1.55+.421*(1.-t)**3,v+.838*t+.29*sin(t*PI));
        for(let k=0;k<13;k++)cable(p(k/13),p((k+1)/13),.054);
        put('hawser',...at(s*2.556,1.517,v+.748),1.51,1.43,1.27,0x987148,37,.89);
        put('hawser',...at(s*2.549,1.567,v+.724),1.34,1.26,1.174,0x826145,37,.431);
      }
    }
    for(let j=0;j<3;j++){
      const u=s*3.898,v=-10.322-1.919*j;
      const anchor=at(u,.668,v);
      const rim=at(u+.461*s,.637,v);
      cable(anchor,rim,.183,0x322729);
      cable(at(u,1.281,v-.434),rim,.072);
      cable(at(u,1.281,v+.434),rim,.072);
      put('shaft',...at(u+.381*s,.777,v),.324,1.117,.324,0x745343,36);
      for(let i=-3;i<=3;i++)put('lip',...at(u+.381*s,.807+.079*i,v),
        .461,.461,.955,i%2?0x846844:0x957144,37,0,0,turn);
    }
  }
  for(const side of sides)for(const u of [-3.717,3.717]){
    const v=1+2.079*side;
    const foot=(w,y,h,c,m)=>put('filet',...at(u,y,v),w,h,w,c,m,-turn);
    foot(.942,2.299,.149,0x453d42,stone);
    foot(.891,2.388,.053,0x857156,stone);
  }
}

// Planks sit in shallow rebates. Where a sling passes under a crate
// the ends of the battens are capped and the top ferrules take the load.
function dockCrate(d,at,angle,u,y,v,w,H,L){
  const {put,wood,brass,sides}=d,dark=0x33202a,green=0x205059,gold=0xc38a44;
  const atCrate=(x,h,z,b,t,l,c,m=wood)=>d.box(...at(u+x,y+h,v+z),b,t,l,c,m,angle);
  put('filet',...at(u,y,v),w-.128,H-.091,L-.128,0x45232a,wood,angle);
  for(const s of sides){
    for(let j=-2;j<=2;j++){
      const h=j*(H-.138)/5,span=(H-.138)/5-.012;
      const c=[0x713925,0x894526,0x7e3e20,0x744128,0x834323][j+2];
      atCrate(s*(w*.5-.054),h,0,.051,span,L-.082,c);
      atCrate(0,h,s*(L*.5-.054),w-.074,span,.051,c);
    }
    for(const k of sides){
      atCrate(0,k*(H*.5-.064),s*.5*L,w+.048,.129,.086,0x613223);
      atCrate(s*.5*w,k*(H*.5-.064),0,.085,.128,L-.037,0x613223);
      atCrate(k*(w*.5-.051),0,s*(L*.5-.054),.117,H-.037,.113,dark);
      atCrate(s*w*.349,0,k*(L*.5+.009),.106,H+.045,.093,green,brass);
      atCrate(k*w*.349,s*(H*.5+.009),0,.109,.068,L+.097,green,brass);
      for(const p of sides)put('bead',...at(u+k*w*.349,y+p*(H*.5-.067),v+s*(L*.5+.056)),
        .058,.062,.049,gold,brass);
    }
    put('brocade',...at(u+w*.5*s,y,v),.383,.45,1,dark,7,angle+s*Math.PI*.5);
  }
  atCrate(0,H*.5-.042,0,w-.046,.094,L-.082,0x86472e,30);
}

// The arch lands at a working dock where the side canal continues east.
// A short flight descends to the water. The beam hoist swings over it.
function cargoLanding(work,stock){
  const {brass,wood,stone,sides}=work;
  const {PI}=Math,turn=PI/2;
  const x=-391.28,z=154,at=stock.frame(x,z,-turn);
  const dark=0x33202a,red=0x7c2921,brown=0x673323,gold=0xc38a44,green=0x205059;
  const postA=3.717;
  const deck=(y,v,w,H,l,c,m=wood)=>work.box(...at(0,y,v),w,H,l,c,m,-turn);
  deck(.813,0,12.367,1.712,12.421,0x443d42,stone);
  deck(1.723,0,12.713,.127,12.874,0x533d2b,wood);
  deck(1.911,0,13.056,.292,13.462,0x402a23,wood);
  deck(2.065,0,13.273,.103,13.515,0x3f2921,wood);
  deck(1.209,-11.46,8.425,.447,7.783,brown);
  deck(1.375,-11.46,8.356,.106,7.811,0x483125,wood);
  // A stone apron begins beyond the east waterline. Return the wet
  // wooden landing to street level without extending the crane's load.
  work.box(-369.54,.029,z,1.79,.246,6.482,0x84736a,stone);
  work.bankStair(-370.397,z,-376.03,z,.152,1.512,6.44,8);
  for(const s of sides){
    work.box(-373.15,.119,z+s*2.914,5.86,.331,.569,0x4d4648,stone);
    for(const X of [-370.397,-373.213,-376.03]){
      work.box(X,.19,z+s*2.93,.555,.434,.581,0x675348,stone);
      work.box(X,.409,z+s*2.93,.613,.078,.626,0x968272,stone);
    }
  }
  for(const k of sides)for(const s of sides){
    work.disc(...at(k*5.986,.719,s*6.163),.44,1.497,brown,wood);
    work.disc(...at(k*2.087,.603,-11.46+s*3.68),.22,1.432,brown,wood);
    work.put('shaft',...at(k*postA,5.493,1+s*2.079),.529,6.636,.529,red,wood);
  }
  const [cx,,cz]=at(0,0,1);
  work.put('roof',cx,8.679,cz,10.537,2.14,7.917,green,3,-turn);
  work.near(x,z,d=>{
    const {put,beam}=d;
    const bar=(u,y,v,w,H,l,c,m=wood)=>put('filet',...at(u,y,v),w,H,l,c,m,-turn);
    pierJoinery(d,at);
    // A ledge at the splash line is in smaller staggered courses. The
    // black joints and stepped copings continue round the two returns.
    for(const s of sides)for(let i=-2;i<=2;i++){
      const u=i*3.;
      beam(...at(u,1.818,s*6.614),...at(u,.303,s*6.237),.241,0x543628,35);
      put('dockBoard',...at(s*6.572,.99,u),.33,2.057,.43,0x573829,35);
    }
    for(const s of sides)for(let row=0;row<3;row++)for(let j=0;j<7;j++){
      const h=.286+.482*row,k=(j-3)*1.759+(row===1?.136:0);
      const grey=(j+row)%2?0x695e57:0x584e47;
      bar(k,h,6.22*s,1.74,.46,.24,grey,stone);
      bar(6.197*s,h,k,.226,.462,1.74,grey,stone);
    }
    stock.eaves(d,cx,8.679,cz,10.537,2.14,7.917,-turn);
    const crate=(...pieces)=>dockCrate(d,at,-turn,...pieces);
    for(let i=0;i<5;i++){
      const h=2.151-.145*i;
      put('dockBoard',...at(0,h,-6.799-.33*i),7.181,.148,.333,0x926644,35,-turn);
      bar(0,h+.071,-6.959-.33*i,7.19,.043,.061,gold,brass);
    }
    for(const s of sides){
      dockRail(d,x-6.429,z+s*6.262,x+6.345,z+s*6.262,2.221,4,true,true);
      bar(0,8.216,1+2.233*s,9.652,.351,.539,brown);
      bar(0,8.461,1+2.511*s,9.937,.119,.258,gold,brass);
      put('brocade',...at(0,8.214,1+2.524*s),9.564,.251,1,green,8,-turn*s);
      for(const k of sides){
        const u=k*postA,v=1+2.079*s;
        for(const [h,D,H,c] of [[2.424,.838,.347,dark],[2.713,.673,.187,gold],[3.133,.558,.164,gold],
          [6.992,.578,.216,gold],[7.477,.682,.217,brown]])
          put('collar',...at(u,h,v),D,H,D,c,c===gold?brass:wood);
        stock.bracket(d,...at(u,8.628,v),-turn*s,1.207);
        beam(...at(u,6.985,v),...at(k*2.277,8.301,v),.204,gold,brass);
        bar(u,8.211,v+s*.783,.144,.161,1.799,red);
        bar(u,7.863,v+s*1.454,.062,.571,.062,brown);
        stock.lamp(d,...at(u,6.991,v+s*1.454),.911,0xffc572);
        put('wineCurtain',...at(k*2.867,7.978,1+s*2.254),1.627,1.806,.886,k>0?green:red,9,-turn*s);
      }
      for(let i=0;i<3;i++){
        const u=s*5.361,v=2.923-i*2.068;
        crate(u,2.948,v,1.476,1.364,1.768);
        if(i!==1)stock.jar(d,...at(u,3.635,v),1.188,0x9e663d,-turn,i);
      }
    }
    // A rope runs from the winding drum over the sheave to the crate.
    bar(0,7.832,-3.086,.299,.504,10.792,brown);
    for(const s of sides){
      bar(0,7.567,1+s*1.939,7.766,.209,.26,brown);
      beam(...at(s*3.49,5.461,-1.11),...at(0,7.592,-6.806),.157,gold,brass);
      put('pipeEnd',...at(.197*s,7.817,-8.388),.893,.244,.893,green,brass,-turn,-turn);
      put('milled',...at(.314*s,7.817,-8.388),.911,.911,1.73,gold,brass);
      put('petalDisc',...at(.326*s,7.817,-8.388),.765,.765,1,dark,7,s>0?0:PI);
      put('collar',...at(.353*s,7.817,-8.388),.294,.139,.294,gold,brass,-turn,-turn);
      put('socket',...at(.437*s,7.817,-8.388),.211,.135,.211,red,wood,-turn,-turn);
      bar(s*.824,7.396,-1.163,.142,1.219,1.039,dark);
      put('collar',...at(.724*s,6.997,-1.163),1.247,.149,1.247,gold,brass,-turn,-turn);
      put('collar',...at(.941*s,6.997,-1.163),.421,.341,.421,green,brass,-turn,-turn);
      bar(s*.16,7.863,-3.637,.058,.074,8.734,gold,brass);
    }
    put('pipeEnd',...at(0,6.997,-1.163),.97,1.643,.97,red,wood,-turn,-turn);
    const hemp=0xad804d;
    for(let j=-8;j<=8;j++)put('lip',...at(j*.074,6.997,-1.163),1.087,1.087,.918,hemp,wood,turn);
    // Lift the reeved line around the *upper* rim. A narrow split between
    // the two wheel cheeks keeps it at the centre of the boom.
    const rim=t=>at(0,7.817+.458*Math.cos(t),-8.388-.458*Math.sin(t));
    beam(...at(0,6.522,-1.23),...rim(-.236),.068,hemp,wood);
    for(let j=0;j<10;j++){
      const t=j*(turn+.236)/10-.236;
      beam(...rim(t),...rim(t+(turn+.236)/10),.066,hemp,wood);
    }
    beam(...rim(turn),...at(0,4.76,-8.846),.067,hemp,wood);
    put('lip',...at(0,4.675,-8.846),.277,.277,.702,gold,brass);
    crate(0,3.184,-8.846,1.566,1.647,1.486);
    for(const s of sides)for(const k of sides)
      beam(...at(0,4.62,-8.846),...at(.546*s,4.031,-8.846+k*.567),.046,hemp,wood);
  });
}

// The brow lands on the gunwale, one step above the planked lower deck.
// A berth can be approached from either bank. Keep the opposite bench,
// mooring lines and posts on the same side as their physical fastenings.
const ferrySill={offset:1.524,high:1.494,deck:1.1955};
function wardFerry(work,x,z,index,level,start,post,across=false,cabin=null){
  // The fore and aft axis of the boats in the eastern channel runs
  // north. Rotate the light, rigging cells and the brow with the hull.
  if(across){
    const kit=work,turn=d=>turnTimber(d,x,z,Math.PI/2);
    const near=(u,v,draw)=>kit.near(x+v-z,z+x-u,d=>draw(turn(d)));
    const halo=(u,h,v,...args)=>kit.halo(x+v-z,h,z+x-u,...args);
    work={...kit,...turn(kit),near,halo};
    start+=z-x;post+=z-x;
  }
  const bronze=0x996036;
  const lantern=(u,y,v,w,drop,c)=>{
    passageLantern(work,u,y,v,w,c,bronze);
    work.box(u,y+.686*w+drop*.5,v,.032,drop,.032,bronze,work.brass);
  };
  moorFerry({...work,dark:work.timber,bronze,lantern,plank:work.wood,cabin},x,z,index,level,start,post);
}

function ferryBrow(k,x,start,tip,level,high,width=2.216){
  const {sides,box,beam,near,red,wine,wood,brass,bronze}=k;
  const side=Math.sign(start-tip),len=Math.abs(start-tip),dh=high-level;
  const rail=width*.5-.091;
  const rise=side*Math.atan2(dh,len),plank=Math.hypot(len,dh);
  // Offset the centre by the projected thickness. Both ends meet
  // their supports, even on the shortest brow next to the bridge.
  box(x,(level+high)*.5-.085/Math.cos(rise),(start+tip)*.5,
    width,.17,plank+.056,0x563022,k.plank??30,0,0,rise);
  near(x,(start+tip)*.5,d=>{
    const count=Math.ceil(plank/.312),pitch=plank/count;
    const boards=[0x78513a,0x75513b,0x724835,0x764a33,0x714834];
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,y=level+t*dh,v=start-side*t*len;
      d.box(x,y-.019,v,width-.022,.054,pitch-.011,boards[i%5],wood,0,0,rise);
    }
    for(const s of sides){
      const X=x+s*(rail-.166);
      d.beam(X,level+.011,start,X,high+.011,tip,.032,bronze,brass);
    }
  });
  for(const f of sides){
    const X=x+rail*f;
    for(const h of [.347,.975])beam(X,level+h,start,X,high+h,tip+side*.298,.121,wine,wood);
    const n=Math.ceil(len/2.235);
    for(let j=0;j<=n;j++){
      const h=level+dh*j/n,v=start-side*(len-.298)*j/n;
      box(X,h+.511,v,.128,1.122,.133,red,wood);
      box(X,h+1.061,v,.169,.091,.173,bronze,brass);
    }
  }
}
function moorFerry(k,x,z,index,level,start,post){
  const {sides,put,near,wood,brass,dark,bronze}=k;
  const side=Math.sign(start-z),tip=z+side*ferrySill.offset,extra=level-.246;
  ferryBrow(k,x,start,tip,level,ferrySill.high);
  for(const f of sides){
    const u=x+f*1.517;
    put('dockPiling',u,.713+extra*.5,post,.367,1.82+extra,.367,dark,wood);
    for(const h of [1.348,1.497])put('pole',u,h+extra,post,.39,.066,.39,bronze,brass);
    near(u,post,d=>{
      for(let j=0;j<3;j++)d.put('lip',u,1.17+extra+j*.054,post,.436,.436,.483,
        0x98754c,wood,0,0,Math.PI/2);
    });
  }
  ferryHull(k,x,z,index,side,post,1.214+extra);
}

function ferryHull(k,x,z,index,side,post,tie){
  const {sides,near,put,box,beam,lantern,wood,brass,red,wine,bronze,gold,dark}=k;
  const {PI}=Math,scale=1.41,lift=1.111,beamScale=1.366;
  const cloth=[0x224d52,0x793329,0x394856,0x365345,0x773a2b][index];
  const woodTone=index%2?0x753322:0x573427;
  const rope=0x896847,seat=0x68432e;
  for(const f of sides){
    const a=f===1?0:PI;
    put('sampanHull',x,0,z,scale,lift,beamScale,woodTone,wood,a);
    put('sampanStern',x,0,z,scale,lift,beamScale,wine,wood,a);
  }
  put('sampanDeck',x,0,z,scale,lift,beamScale,0x77513c,30);
  if(k.cabin)k.cabin(k,x,z);
  else put('sampanShade',x,.437,z,1.53,1.12,1.268,cloth,9);

  for(const f of sides){
    // Posts sit just clear of the raked entrance and the open bow.
    const X=x+f*2.368;
    for(const t of sides){
      put('shaft',X,2.357,z+1.332*t,.145,2.339,.145,red,wood);
      put('collar',X,1.417,z+1.332*t,.208,.171,.208,bronze,brass);
      beam(X,3.127,z+1.332*t,X-.452*f,3.412,z+1.332*t,.083,wine,wood);
    }
    box(X,3.472,z,.167,.173,3.746,dark,wood);
    box(x,3.501,z+1.75*f,5.868,.149,.174,red,wood);
    box(x,3.364,z+1.75*f,5.903,.126,.128,bronze,brass);
    // Seat at one rail only. The opposite side is the open boarding bay.
    box(x+f*1.072,1.434,z-1.185*side,2.139,.488,.482,seat,wood);
    box(x+f*1.072,1.703,z-1.185*side,2.168,.091,.52,red,wood);
    const U=x+f*5.847;
    put('shaft',U,1.858,z,.184,1.124,.184,wine,wood);
    box(U-.368*f,2.381,z,.873,.101,.137,red,wood);
    lantern(U-.638*f,1.972,z,.434,.113,0xffb869);
    for(const t of sides){
      const u=x+f*6.637,v=z+t*.417;
      box(u,1.878,v,.135,.529,.122,dark,wood);
      put('finial',u,2.244,v,.182,.279,.182,bronze,brass);
    }
    box(x+f*6.682,2.002,z,.161,.183,1.064,bronze,brass);
  }
  // Wale, lashing, mooring lines and the bent bamboo of the canopy
  // never take the weight of the visitor. They stream as a single cell.
  near(x,z,d=>{
    const cap=index<2?16:8;
    for(const f of sides){
      const pt=(u,h)=>{
        const [a,b,c]=skiffPoint(u,h);
        return [x+scale*a,b*lift,z+f*(c*beamScale+.039)];
      };
      for(let n=0;n<cap;n++){
        const u=2*n/cap-1,next=u+2/cap;
        d.beam(...pt(u,1),...pt(next,1),.096,bronze,brass);
        d.beam(...pt(u,.692),...pt(next,.692),.062,wine,wood);
      }
      for(const h of [1.633,1.694,1.761])d.put('pole',x+f*5.847,h,z,.223,.059,.223,rope,wood);
      const a=[x+f*5.847,1.684,z],b=[x+f*1.517,tie,post];
      const line=t=>a.map((v,j)=>v+(b[j]-v)*t-(j===1?3.84*t*(1-t):0));
      for(let j=0;j<8;j++)d.beam(...line(j/8),...line((j+1)/8),.039,rope,wood);
      d.put('hawser',x+f*3.789,1.211,z-.55*side,.813,.813,.813,rope,wood);
    }
    if(k.cabin)return;
    for(let j=0;j<=4;j++){
      const rib=v=>{
        const [u,h,w]=canopyBow(j/4,v);
        return [x+1.53*u,.461+1.12*h,z+1.268*w];
      };
      for(let n=-4;n<4;n++)d.beam(...rib(n/4),...rib((n+1)/4),.057,j%2?seat:gold,j%2?wood:brass);
    }
  });
}
