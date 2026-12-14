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

function wineSampan(work,stock,quay){
  const PI=Math.PI,turn=PI/2;
  const {wood,brass,sides}=work;
  const dark=0x291e26,brown=0x69341d,green=0x245257,red=0x8a2a22,raw=0x97582d,
    gold=0xbd773a,leaf=0xf1c66c,rope=0xa97742,black=0x21232d,clay=0x5b291d;
  const x=-448.14,z=138.73,a=-1.33,at=stock.frame(x,z,a);
  const yaw=s=>s<0?a+PI:a,house=-1.17;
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
      const target=[-453.8,quay+.611,131.47+(149.5-131.47)*(s>0?4:1)/6];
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
    bar(2.018,1.136,0,2.817,.159,1.862,brown);
    for(const k of sides){
      bar(2.031,1.372,k*.851,2.841,.353,.087,red);
      bar(2.031,1.571,k*.851,2.911,.073,.114,gold,brass);
      for(let i=0;i<=4;i++)bar(.664+i*.691,1.398,k*.905,.059,.454,.058,green,brass);
      panel(2.031,1.349,.909*k,2.736,.213,black,13,yaw(k));
      for(let i=0;i<4;i++){
        const u=.982+i*.678,b=i+(k>0?0:1),c=[0x274854,0x73412a,0x2a5f60,0xbdaf85,0x6a2d22][b];
        stock.jar(d,...at(u,1.219,k*.374),[.825,.671,.981,.643,.798][b],c,a+.251*i,b%3);
      }
    }
    put('hawser',...at(3.842,1.192,-.043),1,1,1,rope,wood,a);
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

function dockRail(d,x,z,X,Z,y,n,startLamp=true,long=false){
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
    if(long)box(...pos(u,.701),.246,1.286,.246,dark,wood,a);
    put('filet',...pos(u,.24),.369,.27,.369,0x786158,stone,a);
    for(const h of [.361,1.224])box(...pos(u,h),.314,.12,.314,leaf,brass,a);
    if(i===0&&startLamp||i===n||long&&i%4===0)dockLantern(d,...pos(u,1.724),.608);
    else put('finial',...pos(u,1.508),.246,.478,.246,leaf,brass);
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

function winePier(work,x,z,X,Z,height){
  const {L,at,a,bar}=work.span(x,z,X,Z);
  const {sides,stone,wood,brass}=work;
  const red=0x732924,timber=0x402028,rock=0x625354,gilt=0xb27638;
  bar(height-.69,9,1.269,rock,stone);
  bar(height-.116,9.075,.229,0x7a6e69,16);
  const n=Math.ceil(L/3.928);
  for(const s of sides){
    bar(height-.284,.322,.507,timber,wood,4.477*s);
    bar(height-.349,.28,.083,gilt,brass,4.536*s);
    const [x,,z]=at(0,0,4.199*s),[X,,Z]=at(L,0,4.199*s);
    work.near((X+x)/2,(z+Z)/2,d=>{
      dockRail(d,x,z,X,Z,height,n,true,true);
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
  deck(1.523,0,13.056,1.173,13.462,0x504453,stone);
  deck(2.121,0,13.273,.204,13.515,0x766052,30);
  deck(1.209,-11.46,8.425,.447,7.783,brown);
  deck(1.424,-11.46,8.356,.182,7.811,0x83512e,30);
  for(const k of sides)for(const s of sides){
    work.disc(...at(k*5.986,.719,s*6.163),.44,1.497,brown,wood);
    work.disc(...at(k*3.917,.877,-11.26+s*3.91),.417,1.816,brown,wood);
    work.put('shaft',...at(k*postA,5.493,1+s*2.079),.529,6.636,.529,red,wood);
  }
  const [cx,,cz]=at(0,0,1);
  work.put('roof',cx,8.679,cz,10.537,2.14,7.917,green,3,-turn);
  work.near(x,z,d=>{
    const {put,beam}=d;
    const bar=(u,y,v,w,H,l,c,m=wood)=>put('filet',...at(u,y,v),w,H,l,c,m,-turn);
    stock.eaves(d,cx,8.679,cz,10.537,2.14,7.917,-turn);
    // Planks sit in shallow rebates. Where a sling passes under a crate
    // the ends of the battens are capped and the top ferrules take the load.
    function crate(u,y,v,w,H,L){
      const atCrate=(x,h,z,b,t,l,c,m=wood)=>d.box(...at(u+x,y+h,v+z),b,t,l,c,m,-turn);
      bar(u,y,v,w-.128,H-.091,L-.128,0x45232a);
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
        put('brocade',...at(u+w*.5*s,y,v),.383,.45,1,dark,7,s>0?0:PI);
      }
      atCrate(0,H*.5-.042,0,w-.046,.094,L-.082,0x86472e,30);
    }
    for(let i=0;i<5;i++){
      const h=2.151-.145*i;
      bar(0,h,-6.799-.33*i,7.181,.148,.371,brown);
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
      for(let j=0;j<4;j++){
        const v=-8.732-j*1.966;
        d.disc(...at(s*3.828,1.303,v),.192,2.636,brown,wood);
        put('collar',...at(s*3.828,2.626,v),.454,.291,.454,gold,brass);
        if(j%3===0)dockLantern(d,...at(s*3.828,3.287,v),.772);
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
