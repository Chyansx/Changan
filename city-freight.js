// A span uses the same two points for its bed, guard, grain direction
// and bearing. The ties follow the cross section through the two rails.
function freightSpan(d,p,q,pier,full){
  const {box,beam,put,brass,wood,stone,sides}=d;
  const {at,L,a}=d.span(p.x,p.z,q.x,q.z);
  const slope=Math.atan2(q.y-p.y,L),Y=u=>p.y+(q.y-p.y)*u/L;
  const end=Math.hypot(L,q.y-p.y);
  const plum=0x502126,ink=0x272230,green=0x245359,red=0x973021,brown=0x633823,
    gilt=0xc58847,lip=0xe8aa60,patina=0x316c65,iron=0x4f3832;
  const bar=(u,y,v,w,h,l,c,m=wood)=>box(...at(u,Y(u)+y,v),w,h,l,c,m,a,slope);
  const strip=(v,y,h,l,c,m)=>bar(L*.5,y,v,end+.079,h,l,c,m);
  // Separate dark sleepers, rails, ties and fishplates. Leave the two
  // original illuminated guide lines visible between the metal lips.
  const count=Math.ceil(end/.715);
  strip(0,-.163,.079,.673,green,wood);
  for(let j=0;j<count;j++){
    const u=L*(j+.5)/count;
    bar(u,-.152,0,.32,.132,4.562,j%3?brown:iron);
    if(j%3===0)bar(u,-1.341,0,.381,.258,5.386,ink);
  }
  for(const s of sides){
    strip(s*2.276,-.248,.159,.581,brown,wood);
    strip(s*2.267,-.102,.131,.352,gilt,brass);
    strip(s*2.361,-.943,.176,.422,green,brass);
    strip(s*2.38,-1.191,.145,.547,gilt,brass);
    strip(s*1.35,-.069,.172,.147,iron,brass);
    strip(s*1.795,-.077,.16,.137,gilt,brass);
    strip(s*1.683,-1.376,.271,.323,red,wood);
    const face=a+(s<0?Math.PI:0);
    if(full)put('brocade',...at(L*.5,Y(L*.5)-.582,s*2.532),
      end-.112,.412,1,plum,13,face,slope*s);
    for(let j=0;j<4;j++){
      const u=j*L/4;
      bar(u,-.681,s*2.536,.219,1.102,.234,j?iron:green,brass);
      bar(u,-.296,s*2.563,.361,.196,.212,gilt,brass);
      bar(u,-1.078,s*2.573,.356,.184,.229,gilt,brass);
      if(full){
        put('octBase',...at(u,Y(u)-.671,s*2.679),.238,.108,.238,red,wood,face,0,Math.PI/2);
        put('bead',...at(u,Y(u)-.671,s*2.74),.117,.117,.091,lip,brass,face);
      }
      if(j%2)bar(u,-.211,s*1.588,.417,.393,.743,brown);
    }
    for(let j=0;j<2;j++){
      // Segmented discharging arches, with a visible keystone and pendant.
      const u=L*(.25+.5*j),z=s*2.328;
      const point=t=>{
        const b=u+t*L*.249;
        return at(b,Y(b)-1.333-.594*t*t,z);
      };
      for(let i=0;i<6;i++)beam(...point(i/3-1),...point((i+1)/3-1),.178,red,wood);
      bar(u,-1.397,z,.344,.416,.421,patina,brass);
      bar(u,-1.597,z,.289,.106,.364,gilt,brass);
      bar(u-L*.25,-1.567,z,.256,.97,.272,plum);
    }
  }
  if(!pier)return;
  // The broad footing is visible from the quay. The square posts retain
  // the old load path, with curved knee braces beneath the rail bed.
  const y=p.y;
  const base=(h,w,H,l,c,m)=>put('filet',...at(0,h),w,H,l,c,m,a);
  for(const [h,w,H,c,m] of [[.419,4.568,.866,0x413b43,stone],
    [1.17,4.219,.87,0x71615c,stone],[1.66,3.948,.253,ink,stone],
    [1.849,3.784,.135,gilt,brass],[2.178,3.638,.564,green,brass],
    [2.53,3.544,.156,gilt,brass],[3.035,3.264,.811,plum,wood],
    [3.446,3.441,.183,gilt,brass],[y-7.83,3.384,.312,gilt,brass],
    [y-7.366,3.637,.752,green,brass],[y-6.918,3.797,.161,gilt,brass]]){
    base(h,w,H,w,c,m);
  }
  for(const [v,w,H,l,c] of [[-2.224,4.986,.438,6.114,plum],[-2.479,4.842,.186,6.233,gilt],
    [-2.681,4.411,.237,5.686,brown],[-5.293,3.628,.163,5.393,gilt]]){
    base(y+v,w,H,l,c,c===gilt?brass:wood);
  }
  for(const s of sides){
    const angle=a+(s<0?Math.PI:0);
    const tag=(h,u,v,w,H,l,c,m)=>put('filet',...at(u,h,s*v),w,H,l,c,m,a);
    for(const k of sides){
      tag((y-4.32)*.5,k*1.471,1.466,.318,y-10.995,.333,red,wood);
      tag((y-4.32)*.5,k*1.521,1.628,.167,y-11.027,.083,gilt,brass);
      tag(y-3.62,k*.743,2.693,.144,2.084,.141,ink,brass);
      tag(y-3.653,k*.604,2.736,.046,1.989,.044,gilt,brass);
      const curve=t=>at(k*(1.491+3.956*t),y-6.964+5.499*(1-(1-t)**1.947),s*1.201);
      for(let i=0;i<7;i++)beam(...curve(i/7),...curve((i+1)/7),.322,red,wood);
      beam(...at(k*1.656,y-4.331,s*1.434),...at(3.993*k,y-1.811,s*1.442),.164,gilt,brass);
      for(const dy of [-2.681,-4.548])
        tag(y+dy,k*1.192,2.237,1.116,.212,.578,brown,wood);
    }
    for(const dy of [-2.746,-4.459,-4.713])
      tag(y+dy,0,2.692,1.71,.139,.174,gilt,brass);
    if(full){
      put('brocade',...at(0,y-7.364,s*1.829),3.397,.544,1,green,8,angle);
      put('brocade',...at(0,2.227,s*1.838),3.349,.381,1,ink,13,angle);
      for(const rot of [0,Math.PI/2]){
        const b=angle+rot,co=Math.cos(b),si=Math.sin(b);
        const plane=(h,r)=>[p.x+r*si,h,p.z+r*co];
        put('tablet',...plane(y-10.253,1.542),1.668,5.524,.201,plum,wood,b);
        put('brocade',...plane(y-10.188,1.661),1.365,5.175,1,green,9,b);
        put('octBase',...plane(5.18,1.574),1.328,.241,1.328,iron,brass,b,0,Math.PI/2);
        put('petalDisc',...plane(5.18,1.705),1.15,1.15,1,ink,7,b);
      }
    }
  }
}

// The freight junction passes behind the clock, above the through-tram.
// Leave its face and the platform's existing street stair unobstructed.
function buildFreightHub(work){
  const {box,beam,wood,brass,gold,timber,wine,jade,put,red,near}=work;
  const {x,y,point,level,inner,toe,half}=freightHub;
  const [foot,back,h]=point(inner,toe-half,level(0));
  const front=back+half;
  freightStairs(work,freightHub);
  function slab(x0,x1,z0,z1,H){
    box((x0+x1)/2,H-.167,(z0+z1)/2,x1-x0,.334,z1-z0,0x644331,wood);
    box((x0+x1)/2,H-.417,(z0+z1)/2,x1-x0+.084,.183,z1-z0+.084,wine,wood);
    box((x0+x1)/2,H-.493,(z0+z1)/2,x1-x0+.117,.058,z1-z0+.117,gold,brass);
  }
  function rail(x,z,X,Z,H){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.824);
    for(let j=0;j<=n;j++){
      const u=x+(X-x)*j/n,v=z+(Z-z)*j/n;
      box(u,H+.484,v,.137,1.144,.137,j%3?wine:jade,wood);
      if(j%3===0)put('collar',u,H+1.028,v,.257,.107,.257,gold,brass);
    }
    for(const [dy,b,c,m] of [[.314,.083,timber,wood],[.91,.148,red,wood],[.997,.04,gold,brass]])
      beam(x,H+dy,z,X,H+dy,Z,b,c,m);
  }
  slab(foot-half,foot+half,front-.067,-36.753,h-.014);
  for(const u of [foot-half+.1,foot+half-.1])rail(u,front,u,-36.841,h);
  rail(foot-half+.1,back-half+.08,foot-half+.1,front,h);
  slab(-801.97,-782.89,-38.067,-35.526,y);
  slab(-785.947,-783.339,-35.59,-24.15,y+.021);
  // Allow each branch to fan out past its own bank of posts.
  rail(x-5.859,-35.629,x+5.907,-35.629,y);
  rail(x+1.192,-37.932,x+4.144,-37.932,y);
  rail(-801.85,-37.932,x-1.192,-37.932,y);
  rail(-801.85,-37.932,-801.85,-35.69,y);
  rail(-785.819,-31.609,-785.819,-27.519,y);
  near(x,-36,d=>{
    const {lamp}=breweryStock(d);
    for(const u of [-797.859,-793.35,-790.65,-786.093]){
      d.put('pole',u,y+.74,-35.63,.183,1.54,.183,wine,wood);
      lamp(d,u,y+1.741,-35.63,.567,0xffbd7f);
    }
    for(let j=0;j<48;j++)d.box(-801.791+j*.397,y+.004,-36.796,.019,.012,2.448,timber,wood);
  });
}

// The two crosswalks overlap the sleepers but remain below the rail
// head. Their outer balusters return to the edge of the original bridge.
function freightBypass(work,{point,length:L,a,grade}){
  const {box,beam,sides,wood,brass,red,wine,jade,gold,timber}=work;
  const at=(u,h,v)=>{
    const [x,z,y]=point(u,v,h);
    return [x,y,z];
  };
  const slope=Math.atan(grade),stretch=Math.hypot(grade,1);
  const span=(u,v,w,h,d,b,c,m)=>box(...at(u,h,v),w*stretch,b,d,c,m,a,slope);
  for(const u of [-1.396,L+1.396])span(u,0,2.853,-.167,5.23,.247,0x68452c,wood);
  for(const s of sides){
    span(L/2,s*3.602,L+5.659,-.215,2.341,.365,0x724235,wood);
    span(L/2,s*4.721,L+5.692,-.167,.155,.284,jade,wood);
    const n=Math.ceil((L+5.44)/2.56);
    for(let j=0;j<=n;j++){
      const u=-2.72+(L+5.44)*j/n;
      box(...at(u,.466,s*4.64),.191,1.243,.191,wine,wood,a);
      box(...at(u,1.06,s*4.64),.264,.119,.264,gold,brass,a);
      beam(...at(u,-.296,s*4.517),...at(u,-1.31,s*2.315),.195,timber,wood);
      if(j%2===1)box(...at(u,-.429,s*4.65),.467,.508,.277,0xffb06a,5,a);
    }
    for(const [h,b,c,m] of [[-.051,.133,gold,brass],[.36,.086,wine,wood],[.938,.139,red,wood]]){
      span(L/2,s*4.643,L+5.513,h,b,b,c,m);
      for(const u of [-2.715,L+2.715])
        box(...at(u,h,s*3.461),b,b,2.39,c,m,a);
    }
  }
  const [x,z]=point(L/2,0);
  work.near(x,z,d=>{
    const n=Math.ceil((L+5.4)/.398);
    for(let j=0;j<n;j++)for(const s of sides){
      const u=-2.7+(j+.5)*(L+5.4)/n;
      d.box(...at(u,-.035,s*3.56),.022,.013,2.221,timber,wood,a,slope);
      if(j%2)d.box(...at(u,.614,s*4.64),.067,.566,.078,j%6===1?jade:red,wood,a);
    }
  });
}

// The stair bents straddle the landings. They stop short of the rails
// at both turns so a visitor can pass in either direction. Each flight
// is open below, like the gallery stairs in the adjoining markets.
function freightStairs(work,yard){
  const {id,a,at,point,level,flight,inner,outer,width,half,toe,lip,runs,steps}=yard;
  const {box,beam,wood,stone,brass,slate,timber,red,wine,gold,jade}=work;
  const L=inner-half,R=outer+half,C=(L+R)*.5;
  const wet=id==='river',foot=level(0),top=level(runs);
  const block=(u,h,v,w,H,d,c,m=wood)=>box(...at(u,h,v),w,H,d,c,m,a);
  for(const u of [L+.075,R-.075])for(const v of [toe-2*half+.107,toe+.085,lip-.085,lip+2*half-.107]){
    const cap=v<(toe+lip)*.5?level(runs-1):top;
    // Cantilever the upper landings off the inside posts. A second
    // footing under the overhang would close the alley below it.
    const over=v>lip;
    const sill=over?level(1)-.427:foot+.448;
    if(over)beam(...at(u,sill,v),...at(u,foot+.844,lip-.085),.266,red,wood);
    else{
      block(u,foot*.5+.27,v,.472,foot+.684,.472,slate,stone);
      block(u,foot+.571,v,.394,.103,.394,0xc58a52,brass);
    }
    block(u,(cap+sill+1.032)*.5,v,.266,cap+1.032-sill,.266,wine);
    block(u,cap+1.035,v,.362,.12,.362,jade);
  }
  // The treads bear on the two beams even outside the range of
  // individual treads. Do not close the open space under the first run.
  for(let i=0;i<runs;i++){
    const [u,v,V]=flight(i);
    for(const s of work.sides){
      const line=u+s*width*.337;
      beam(...at(line,level(i)-.193,v),...at(line,level(i+1)-.193,V),.289,timber,wood);
    }
  }
  for(let i=0;i<=runs;i++){
    const h=level(i),v=i%2?lip+half:toe-half;
    const lo=i===runs?9.744:L;
    block((lo+R)/2,h-.134,v,R-lo,.268,2*half+.024,i?0x75442e:0x735d51,i||wet?wood:stone);
    if(!i&&!wet)continue;
    block((lo+R)/2,h-.337,v,R-lo+.08,.227,2*half-.13,timber);
    block((lo+R)/2,h-.241,v,R-lo+.128,.045,2*half+.057,gold,brass);
    // Keep the link to the quay open at the foot, and the aperture
    // between the two rail buffers open at the top.
    const edge=v+(i%2?1:-1)*1.236;
    const rails=[[[lo,edge],[R,edge]]];
    if(i<runs)rails.push([[L+.08,v-half],[L+.08,v+half]]);
    if(i>0)rails.push([[R-.08,v-half],[R-.08,v+half]]);
    if(i===runs)rails.push([[C,v-half+.05],[R,v-half+.05]]);
    if(i===runs&&L-lo>1)rails.push([[lo,v-half+.05],[L,v-half+.05]]);
    for(const [from,to] of rails){
      for(const [y,r,c,m] of [[.392,.081,wine,wood],[.963,.117,red,wood],[1.038,.036,gold,brass]])
        beam(...at(from[0],h+y,from[1]),...at(to[0],h+y,to[1]),r,c,m);
      for(let k=1;k<6;k++){
        const u=from[0]+(to[0]-from[0])*k/6,z=from[1]+(to[1]-from[1])*k/6;
        block(u,h+.491,z,.078,.953,.078,k===3?jade:red);
      }
    }
    if(i>0)for(const u of [L+.074,R-.074]){
      for(const s of work.sides)
        beam(...at(u,h-1.48,v+s*1.215),...at(u,h-.337,v),.155,red,wood);
    }
  }
  const [x,z]=point(C,(toe+lip)/2,0);
  work.near(x,z,d=>{
    const {lamp}=breweryStock(d);
    for(let i=0;i<runs;i++){
      const [u,v,V]=flight(i);
      const [x,z]=point(u,v),[X,Z]=point(u,V);
      d.timberFlight(x,z,X,Z,level(i),level(i+1),width,steps);
      const h=level(i+1),end=V+(i%2?-half:half);
      for(const q of [L+.075,R-.075]){
        for(const s of d.sides){
          d.put('collar',...at(q,h+.116,end+s*1.22),.398,.162,.398,gold,brass);
          d.put('collar',...at(q,h-.416,end+s*1.22),.418,.219,.418,jade,wood);
        }
        if(i===runs-1&&q<C)continue;
        lamp(d,...at(q,h+1.519,end+(i%2?-1:1)*1.221),.519,0xffc57f);
      }
    }
  });
}

// The four sidings end in covered transshipment decks. Leave the
// middle lane open and set the crates and pottery against the two sides.
function freightStation(d,x,y,z,a,stock){
  const {PI}=Math,turn=PI/2,at=stock.frame(x,z,a);
  const {put,beam,sides,wood,brass,stone}=d;
  const ink=0x241f29,green=0x245456,plum=0x532224,brown=0x593321,
    red=0x8b301b,gilt=0xc58847,amber=0xffc97d;
  const bar=(u,h,v,w,H,l,c,m=wood)=>put('filet',...at(u,y+h,v),w,H,l,c,m,a);
  const panel=(u,h,v,w,H,c,m,b=a)=>put('brocade',...at(u,y+h,v),w,H,1,c,m,b);
  stock.eaves(d,x,y+6.7,z,24,4.5,19,a);
  // The top of the deck meets the rail at both ends. Keep the carrier
  // corridor clear even where the sloping approach meets the station.
  bar(0,-.079,0,19.579,.14,18.47,0x614634,30);
  for(const s of sides){
    const b=a+(s<0?PI:0),v=s*6.8;
    bar(0,.057,1.601*s,19.463,.177,.233,gilt,brass);
    bar(0,.041,s*2.791,19.457,.092,.201,green,brass);
    bar(0,.08,s*9.142,19.679,.227,.31,plum);
    bar(0,1.007,s*9.154,19.683,.149,.166,gilt,brass);
    bar(0,.363,s*9.153,19.611,.108,.139,red);
    for(let j=-14;j<=14;j++)
      bar(.677*j,.61,9.144*s,.118,j%7?.867:1.216,.153,red);
    bar(0,-.821,9.051*s,19.321,.641,.198,ink);
    panel(0,-.811,9.164*s,19.115,.48,green,8,b);
    for(const [h,H,l,c] of [[-1.303,.145,9.468,gilt],[-1.749,.496,8.885,brown],
      [-2.126,.149,8.816,green],[5.961,.511,8.327,red],[6.474,.243,8.849,plum]]){
      bar(0,h,l*s,19.774,H,.497,c,c===gilt?brass:wood);
    }
    panel(0,5.969,s*8.59,19.568,.364,green,13,b);
    for(let i=-2;i<=2;i++){
      const u=i*3.92;
      stock.bracket(d,...at(u,y+6.474,v),b,1.337);
      for(const h of [.321,1.094,3.313,5.563])
        bar(u,h,v,1.068,.244,1.121,h===.321?ink:gilt,h===.321?stone:brass);
      if(s>0)bar(u,6.323,0,.283,.336,17.636,brown);
      for(const k of sides){
        beam(...at(u,y+4.379,v),...at(u+k*1.875,y+6.287,v),.22,gilt,brass);
        beam(...at(u,y-1.506,s*8.848),...at(u*.388,y-5.603,s*6.012),.374,brown,wood);
      }
      if(i%2)for(const k of sides){
        bar(u+.518*k,4.464,7.351*s,.109,1.996,.126,ink,brass);
        bar(u,4.464+.929*k,7.351*s,1.206,.143,.136,gilt,brass);
      }
      if(i===2)continue;
      const cx=u+1.96;
      bar(cx,5.96,s*8.683,.163,.236,1.726,brown);
      bar(cx,5.684,s*9.254,.059,.491,.059,gilt,brass);
      stock.lamp(d,...at(cx,y+4.868,s*9.254),.826,amber);
      put('wineCurtain',...at(cx,y+5.626,s*7.431),3.174,1.437,1.437,
        i%2?green:plum,10,b);
    }
    // Pier windows are recessed into the hoist housing below the floor.
    for(const h of [-6.333,-5.821,-2.643])
      bar(0,h,s*6,7.57,.312,4.194,h===-6.333?plum:gilt,h===-6.333?wood:brass);
    for(const k of sides){
      bar(k*3.346,-5.941,s*7.79,.446,9.425,.456,red);
      bar(k*2.997,-y*.5,s*7.679,.387,y-1.336,.357,green,brass);
      for(const h of [1.361,2.673,5.336,y-10.114,y-6.672])
        bar(k*2.997,h-y,s*7.679,.649,.212,.669,gilt,brass);
    }
    for(let j=-1;j<=1;j++)
      stock.lattice(d,...at(2.088*j,y-4.201,s*8.018),1.958,3.169,b,amber);
    bar(0,1.079-y,s*6,7.384,2.121,4.34,0x655762,stone);
    bar(0,2.156-y,s*6,7.576,.267,4.538,brown);
    bar(0,3.191-y,s*6,6.851,1.872,4.137,ink,stone);
    bar(0,4.198-y,s*6,7.063,.194,4.285,gilt,brass);
    for(const k of sides)for(let j=0;j<3;j++){
      const u=(1.638+2.129*j)*k;
      if(j===0){
        bar(u,5.719,4.072*s,.063,1.254,.063,gilt,brass);
        stock.lamp(d,...at(u,y+4.571,s*4.072),.815,amber);
      }
      bar(u,.161,s*5.343,2.035,.344,1.814,ink);
      if(j===1&&s!==k){
        for(let m=0;m<2;m++)
          stock.jar(d,...at(u+.79*(m-.5),y+.351,s*5.338),1.032,m?green:0xb47a42,b,m);
      }else{
        const H=k===s?1.53:.994;
        bar(u,.363+H/2,s*5.34,1.918,H,1.616,brown);
        for(const m of sides){
          bar(u+.647*m,.361+H/2,s*5.34,.101,H+.04,1.679,green,brass);
          bar(u,.361+H/2+.393*m*H,s*5.34,1.97,.11,1.644,red);
        }
        panel(u,.36+H/2,s*4.515,.526,.463,ink,7,b+PI);
        if(s===k){
          for(let l=-1;l<=1;l++){
            const h=H+.678;
            put('pipeEnd',...at(u+l*.511,y+h,s*5.377),.432,1.446,.432,
              [red,green,0x996031][l+1],27,a,0,turn);
            for(const q of sides)
              put('pipeEnd',...at(u+l*.511,y+h,s*5.377+q*.472),.45,.075,.45,gilt,brass,a,0,turn);
          }
        }
      }
    }
    const face=a+s*turn;
    // The approach is still sloping where it passes the end beam.
    bar(9.446*s,6.453,0,.697,.481,17.173,plum);
    panel(9.806*s,6.447,0,16.519,.373,green,8,face);
    bar(9.719*s,6.238,0,.294,.091,17.34,gilt,brass);
    for(const H of [-1.293,-.401]){
      bar(9.517*s,H,0,.207,.157,18.063,brown);
      bar(9.641*s,H+.013,0,.074,.066,18.091,gilt,brass);
    }
    panel(9.516*s,-.842,0,17.826,.582,green,13,face);
    for(const k of sides){
      bar(9.348*s,3.166,7.196*k,.292,6.339,.346,red);
      beam(...at(s*9.335,y+4.502,k*7.194),...at(s*9.335,y+6.397,k*4.586),.224,plum,wood);
      beam(...at(s*9.474,y+4.498,k*7.194),...at(s*9.474,y+6.397,k*4.586),.083,gilt,brass);
      // Cased sides of the stone hoist piers, seen from either bank.
      for(const h of [5.426,12.249,y-7.12]){
        bar(s*3.095,h-y,6*k,.369,.233,3.769,green,brass);
        bar(s*3.114,h+.19-y,6*k,.398,.091,3.814,gilt,brass);
      }
      panel(s*3.024,9.008-y,k*6,2.386,5.913,plum,9,face);
      for(const v of [4.342,7.658])bar(3.092*s,9.869-y,k*v,.365,11.984,.389,brown);
      bar(3.136*s,10.678-y,k*6,.147,1.98,2.181,plum);
      panel(s*3.224,10.678-y,k*6,1.876,1.843,green,7,face);
      stock.lamp(d,...at(10.139*s,y+5.039,6.831*k),1.021,amber);
      bar(9.652*s,5.827,6.831*k,1.548,.214,.236,ink);
      for(const h of [.274,.492,1.302,4.082,5.47])
        bar(9.359*s,h,7.189*k,.478,.166,.492,gilt,brass);
    }
  }
  // The rails terminate at padded abutments on the river side.
  for(const s of sides){
    bar(8.819,.308,s*1.602,.857,.713,.648,brown);
    bar(8.379,.522,s*1.602,.214,.514,.778,ink,brass);
    bar(8.921,.714,s*1.602,.747,.141,.704,gilt,brass);
    beam(...at(7.864,y+.115,s*1.611),...at(8.791,y+.809,s*1.611),.134,red,wood);
    for(let i=0;i<4;i++){
      const v=s*(3.611+i*1.27);
      bar(9.356,.641,v,.146,1.392,.134,red);
      bar(9.356,1.286,v,.248,.154,.258,gilt,brass);
      put('finial',...at(9.356,y+1.487,v),.139,.28,.139,gilt,brass);
    }
    for(const h of [.278,1.171])bar(9.356,h,s*5.492,.137,.158,3.941,plum);
  }
  for(let j=-10;j<=10;j++){
    bar(j*.913,6.486,0,.13,.283,17.723,brown);
    if(j%2)for(const s of sides)bar(j*.913,6.218,s*8.202,.152,.326,2.181,green);
  }
}
