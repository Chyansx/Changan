function xuanduHall(work){
  const {T,mat:m,geo,put,box,beam,line,turned,surfaceGeometry,sides}=work;
  const {PI,min,max,sin,cos,sqrt,hypot,ceil}=Math;
  const c=xuanduPaint,{platform,opening,front,run}=xuanduPlan.hall;
  const limestone=0x999588,basalt=0x6b6c66,linen=0xd4c7ab,ice=0xaccabd;
  const oak=(x,y,z,w,h,d,tint=c.wood)=>box(x,y,z,w,h,d,tint,m.oak);
  const metal=(x,y,z,w,h,d,tint=c.brass)=>box(x,y,z,w,h,d,tint,m.bronze);
  const stone=(x,y,z,w,h,d,tint=c.stone)=>box(x,y,z,w,h,d,tint,m.ashlar);
  const arch=(x,a)=>max(0,1-(x/a)**2)**2;
  const wheelY=98/7.5;
  const arrivals=[0,PI].map(yaw=>({yaw,...courtBay(work,0,0,yaw)}));

  // One set of courses and one lining for each pair of opposing slopes.
  // At both ends of a course the cover tile dies under the rounded hip.
  const roofParts=new Map();
  function strip(name,n,rows,point,reverse=false){
    if(!roofParts.has(name))roofParts.set(name,{p:[],u:[],i:[]});
    const {p,u,i}=roofParts.get(name);
    for(let j=0;j<=rows;j++)for(let k=0;k<=n;k++){
      const [x,y,z,s,t]=point(k/n,j/rows),a=p.length/3;
      p.push(x,y,z);u.push(s,t);
      if(j&&k){
        const b=a-n-2;
        if(reverse)i.push(b,a,b+1,b,a-1,a);
        else i.push(b,b+1,a,b,a,a-1);
      }
    }
  }
  function covering(a,b,y,ridge,rise,lift,wave,span,depth,b0=.022,porch=false){
    const sweep=min(5.4,a*.48);
    const swell=x=>wave*arch(x,span);
    // Both hips use the same stations as the front. The middle eave
    // rises almost to ridge height at the centre to leave the oculus open.
    function station(u,t,side){
      const A=a+(ridge-a)*t,B=b+(b0-b)*t;
      const x=side?A:(2*u-1)*A;
      const z=side?B*(1-2*u):B;
      const margin=side?2*b*min(u,1-u):2*a*min(u,1-u);
      const tip=lift*max(0,1-margin/sweep)**2.48*(1-t)**2.1;
      const f=t*(.354+.646*t);
      const h=y+rise*f+swell(x)*(1-(porch?.31:1)*f)+tip;
      return [x,h,z];
    }
    const pitch=porch?.314:.408;
    function slope(side){
      const width=2*(side?b:a);
      const rolls=ceil(width/pitch),n=rolls*(side||y>9?2:3);
      const top=(u,t)=>{
        const [x,h,z]=station(u,t,side);
        const channel=(side?b-z:a+x)*rolls/width;
        const ridgelet=max(0,cos(PI*2*channel))**.65;
        const tile=.021+.044*ridgelet*min(1,n*u,n*(1-u))*(1-.55*t);
        return [x,h+tile,z,channel,t*(side?a-ridge:b-b0)/.338];
      };
      strip('Tile',n,porch?5:y>16?8:6,top);
      strip('Under',n,porch?3:2,(u,t)=>{
        const [x,h,z]=station(u,t,side);
        return [x,h-depth,z,u*width,t*(b-b0)];
      },true);
      strip('Lip',n,1,(u,t)=>{
        const [x,h,z,ch]=top(u,0);
        return [x,t?h:station(u,0,side)[1]-depth,z,ch,t];
      });
      if(b0>.1)strip('Lip',n,1,(u,v)=>{
        const [x,h,z]=top(u,1);
        return [x,v?h:station(u,1,side)[1]-depth,z,u,v];
      },true);
      const edge=(t,dy,out=0)=>{
        const [x,h,z]=station(t,0,side);
        return [x+(side?out:0),h+dy,z+(side?0:out)];
      };
      const count=max(24,ceil(width*1.85));
      // A straight run between the wave and the corner needs just one rail.
      const heights=Array.from({length:count+1},(_,j)=>edge(j/count,0)[1]);
      const knots=[];
      for(let j=0;j<=count;j++){
        if(heights[j]!==heights[j-1]||heights[j]!==heights[j+1])knots.push(j/count);
      }
      const steps=knots.length-1,along=t=>knots[Math.round(t*steps)];
      for(const {at,lay,yaw} of arrivals){
        line(t=>at(...edge(along(t),-.049,.024)),steps,.046,c.brass,m.gilt);
        line(t=>at(...edge(along(t),-depth,.014)),steps,.073,c.teak,m.oak);
        for(let k=1;k<rolls;k++){
          const [x,h,z]=edge(k/rolls,-.087,.042);
          put('pin',...at(x,h,z),.137,.147,.137,c.iron,m.bronze,yaw+(side?PI/2:0),0,PI/2);
          if(!side&&(porch||y<7)){
            lay('shield',x,h,z+.074,.084,.09,.035,c.gold,m.gilt);
          }
        }
        for(let k=1;k<rolls;k+=2){
          const u=k/rolls,[x,h,z]=station(u,0,side);
          const [X,H,Z]=station(u,porch?.56:.18,side);
          beam(...at(x,h-depth-.026,z),...at(X,H-depth-.02,Z),.119,c.wood,m.oak);
        }
      }
    }
    slope(false);
    if(!porch)slope(true);
    for(const sign of sides){
      const edge=t=>station((sign+1)/2,t,false);
      for(const {at} of arrivals){
        line(t=>{
          const [x,h,z]=edge(t);
          return at(x,h+.082,z);
        },14,.109,c.brass,m.gilt);
        line(t=>at(sign*(a+.337*t),y+lift+.069+.361*t*t,b+.263*t),5,
          t=>.112-.082*t,c.brass,m.gilt);
      }
      if(porch){
        strip('Lip',5,1,(t,v)=>{
          const [x,h,z]=edge(t);
          return [x,h-depth+v*(depth+.021),z,t,v];
        },sign<0);
      }
    }
    if(b0<.1){
      // A wide timber core seals the two roof halves.
      put('rail',0,y+rise-depth*.38,0,2*ridge,.84*depth,.291,c.wood,m.oak);
      put('pole',0,y+rise+.041,0,.314,2*ridge,.314,c.iron,m.bronze,0,PI/2);
      put('pole',0,y+rise+.192,0,.083,2*ridge,.083,c.gold,m.gilt,0,PI/2);
    }
  }
  // The horizontal extent is defined at the soffit, before the tips.
  covering(11.61,9.17,16.87,4.59,4.921,.49,1.259,3.23,.287);
  covering(18.49,9.72,13.36,8.946,3.25,.471,3.386,4.95,.289,6.013);
  covering(10.53,8.24,9.66,7.82,.351,.427,0,1,.228);
  covering(12.16,9.58,6.04,8.49,2.563,.462,2.548,6.27,.273,5.927);
  covering(8.82,10.73,4.99,8.19,.804,.365,1.885,5.72,.192,7.14,true);
  for(const [name,{p,u,i}] of roofParts){
    const key='xtHe'+name;
    geo[key]=surfaceGeometry(p,u,i);
    const [tint,mode]=name==='Tile'?[c.slate,m.glaze]:name==='Lip'?[c.soot,m.inkwood]:[c.wood,m.oak];
    for(const {lay} of arrivals)lay(key,0,0,0,1,1,1,tint,mode);
  }

  // The granite courses stop at the exact pier line used by both galleries.
  stone(0,.097,0,31.72,.194,20,basalt);
  stone(0,.635,0,31.43,.882,19.71);
  stone(0,1.114,0,31.646,.076,19.89,basalt);
  const bay=31.72/16;
  for(let j=0;j<10;j++)for(let i=0;i<16;i++){
    stone((i-7.5)*bay,platform-.104,(j-4.5)*2,bay-.007,.208,1.993,
      (i+3*j)%7===0?0x918e84:limestone);
  }
  for(const s of sides){
    for(let i=0;i<16;i++)stone((i-7.5)*bay,.656,9.886*s,bay-.013,.739,.125);
    for(let j=0;j<8;j++){
      const step=platform*(8-j)/8,z=s*(front+run*(j+.5)/8);
      stone(0,(step-.084)*.5,z,2*opening,step-.084,run/8-.002,basalt);
      put('rail',0,step-.049,z,2*opening,.098,run/8-.001,limestone,m.ashlar);
    }
    for(const q of sides){
      const x=q*(opening+.188);
      for(let j=0;j<8;j++){
        const h=platform*(8-j)/8+.162;
        stone(x,h/2,s*(front+run*(j+.5)/8),.37,h,run/8);
      }
      const length=hypot(run-.092,platform-.038);
      put('rail',x,.98,s*(front+run/2),length,.179,.363,limestone,m.ashlar,
        -s*PI/2,-Math.atan2(platform-.038,run-.092));
      put('plate',x,.209,s*13.14,.373,.417,.409,basalt,m.ashlar);
      put('plate',x,.464,s*13.14,.423,.106,.428,c.stone,m.ashlar);
    }
  }

  // Smaller piers use a compact stone shoe. The full turned base remains
  // on the arrival columns, where its mouldings sit at hand height.
  turned('xtHeShoe',[[.312,0],[.314,.084],[.267,.117],[.247,.18],[.264,.213],
    [.263,.242],[.187,.278]],14);
  function pier(x,y,z,top,dia=.393){
    const k=dia/.393;
    put('pole',x,(y+top)/2,z,dia,top-y,dia,c.wood,m.oak);
    put('xtHeShoe',x,y,z,k,k,k,c.stone,m.ashlar);
    for(const h of [y+.318*k,top-.235]){
      put('pole',x,h,z,dia*1.111,.127,dia*1.111,c.iron,m.bronze);
      put('pole',x,h+.063,z,dia*1.121,.027,dia*1.121,c.brass,m.gilt);
    }
  }
  function bracket({at,lay},x,y,d,k=1){
    const block=(u,h,v,w,l,e,col,mode=m.oak)=>
      lay('box',x+u*k,y+h*k,d+v*k,w*k,l*k,e*k,col,mode);
    block(0,0,0,.61,.205,.633,c.iron,m.bronze);
    for(let level=0;level<2;level++){
      const v=.345*level,h=.27*level,w=.544+.345*level;
      block(0,h+.16,v,2*w,.173,.276,level?c.wood:c.green,level?m.oak:m.jade);
      block(0,h+.182,v+.251,.214,.193,.927,c.teak);
      for(const s of sides){
        const u=s*(w-.129);
        block(u,h+.216,v+.21,.187,.139,.666,c.teak);
        block(u,h+.292,v+.411,.244,.142,.212,c.green,m.jade);
        block(u,h+.212,v+.545,.132,.091,.029,c.brass,m.bronze);
      }
    }
    beam(...at(x,y-.141*k,d-.037*k),...at(x,y+.584*k,d+1.215*k),.154*k,c.wood,m.oak);
  }

  // The same mortises accept paper, opal and lattice at different depths.
  function lights({lay},x,y,d,w,h,glass=false){
    lay('box',x,y,d,w,h,.082,glass?ice:linen,glass?m.opal:m.rice);
    for(const s of sides){
      lay('rail',x,y+s*h*.5,d,w+.138,.129,.191,c.teak,m.oak);
      lay('box',x,y+s*(h*.5-.186),d+.059,w,.037,.061,c.iron,m.bronze);
      lay('stile',x+s*w*.5,y,d,.135,h,.173,c.wood,m.oak);
    }
    const n=ceil(w/.339);
    for(let j=1;j<n;j++){
      lay('box',x+w*(j/n-.5),y,d+.051,j%3?.037:.065,h,.073,c.wood,m.oak);
    }
    for(const s of sides){
      lay('box',x+s*w*.208,y,d+.091,.477,.477,.036,c.green,m.jade,PI/4);
      lay('box',x+s*w*.208,y,d+.111,.348,.348,.032,c.brass,m.bronze,PI/4);
      lay('box',x+s*w*.208,y,d+.131,.261,.261,.031,c.wood,m.oak,PI/4);
    }
  }
  function rail({lay},x,y,d,w,count){
    for(const [h,a,b] of [[.133,.127,.18],[.604,.047,.088],[.863,.115,.151]]){
      lay('rail',x,y+h,d,w,a,b,c.wood,m.oak);
    }
    lay('box',x,y+.922,d,w,.033,.145,c.brass,m.bronze);
    for(let j=0;j<=count;j++){
      const u=x+w*(j/count-.5);
      lay('stile',u,y+.487,d,.107,.974,.116,c.teak,m.oak);
      lay('box',u,y+.978,d,.142,.079,.15,c.iron,m.bronze);
      if(j===count)break;
      const middle=u+.5*w/count;
      for(const s of sides){
        lay('box',middle+s*.235*w/count,y+.379,d,.057,.434,.064,c.wood,m.oak);
        lay('box',middle+s*.172*w/count,y+.392,d,.29*w/count,.046,.058,c.teak,m.oak);
      }
      lay('box',middle,y+.392,d,.264,.264,.076,c.green,m.jade,PI/4);
      lay('shield',middle,y+.392,d,.224,.224,.123,c.brass,m.gilt);
    }
  }
  geo.xtHeShoe.normalizeNormals();
  const stations=[-6.156,-2.052,2.052,6.156];
  for(const z of stations){
    oak(0,5.472,z,10.78,.469,.384);
    metal(0,5.245,z,9.996,.053,.412,c.iron);
  }
  for(const s of sides){
    const aisle=courtBay(work,0,0,-s*PI/2),outer=courtBay(work,0,0,s*PI/2);
    const x=s*4.956;
    box(s*7.621,3.502,0,4.909,4.284,12.97,c.pale,m.plaster);
    for(const z of stations){
      pier(x,platform,z,5.274,.457);
      pier(s*10.19,platform,z,5.534,.483);
      beam(x,4.78,z,x,5.31,z,.35,c.teak,m.oak);
      oak(x,5.281,z,1.047,.257,1.13,c.teak);
    }
    for(const j of [-1,0,1]){
      const u=j*4.104;
      lights(aisle,u,3.493,-5.127,3.476,1.825);
      lights(outer,u,3.476,10.134,3.437,1.848);
      for(const h of [1.611,2.369,4.681]){
        aisle.lay('rail',u,h,-5.055,4.101,.18,.192,c.wood,m.oak);
        outer.lay('rail',u,h,10.155,4.101,.175,.212,c.wood,m.oak);
      }
      for(const t of [-1,0,1]){
        aisle.lay('plate',u+t*1.123,1.985,-5.115,.966,.52,.151,c.teak,m.oak);
        aisle.lay('box',u+t*1.123,1.985,-5.024,.812,.381,.054,c.wood,m.oak);
      }
      // A framed hanging glass, its suspension fixed to the side beam.
      const d=-4.627;
      aisle.lay('pin',u,4.89,d,.047,.61,.047,c.brass,m.bronze);
      aisle.lay('box',u,4.285,d,.323,.602,.32,0xd8bf8a,m.glass);
      for(const t of sides){
        aisle.lay('plate',u,4.293+t*.311,d,.448,.092,.444,c.iron,m.bronze);
        for(const v of sides)aisle.lay('box',u+.164*t,4.293,d+.166*v,.035,.609,.032,c.wood,m.oak);
      }
    }
    oak(x,5.019,0,.835,.379,16.943);
    oak(s*10.204,5.492,0,.468,.488,16.833);
  }
  // Coffers sit above the through route. The floor slab also carries
  // the small gabled room between the arrival roofs and the balcony.
  oak(0,5.837,0,20.54,.388,14.375,c.soot);
  for(let i=-2;i<=2;i++){
    oak(i*1.841,5.554,0,.186,.231,12.352,c.teak);
    for(let j=-1;j<=1;j++){
      const z=4.104*j;
      box(i*1.841,5.62,z,1.608,.09,3.756,c.green,m.jade);
      metal(i*1.841,5.556,z,.562,.065,.562,c.iron);
      put('shield',i*1.841,5.508,z,.501,.114,.501,c.brass,m.gilt,0,0,PI/2);
    }
  }

  // Deep eaves over two porches. The opening spans a complete centre bay.
  for(const face of arrivals){
    const {lay,at}=face;
    for(const s of sides){
      for(const [u,r] of [[5.04,.326],[8.343,.247]]){
        xuanduPost(work,...at(s*u,platform,8.94),3.151,r,c.teak);
        bracket(face,s*u,4.41,8.94,.745);
      }
      pier(...at(s*10.17,platform,8.14),5.126,.419);
      bracket(face,s*10.17,5.093,8.14,.998);
      lay('rail',6.896*s,4.694,8.978,4.211,.257,.424,c.wood,m.oak);
      lay('rail',6.667*s,4.81,9.727,4.128,.124,.237,c.teak,m.oak);
      lay('rail',7.721*s,5.544,8.457,5.64,.477,.486,c.wood,m.oak);
      lay('rail',7.712*s,5.693,9.079,5.477,.224,.262,c.teak,m.oak);
      for(const u of [6.398,8.77]){
        lights(face,u*s,3.392,6.519,2.172,1.672);
        lay('plate',u*s,1.974,6.543,2.132,.788,.168,c.wood,m.oak);
        lay('plate',u*s,1.976,6.634,1.913,.582,.084,c.teak,m.oak);
      }
      for(const h of [1.516,2.395,4.469,5.048]){
        lay('rail',7.661*s,h,6.559,5.019,.167,.223,c.wood,m.oak);
      }
      rail(face,12.954*s,platform,9.573,5.214,4);
      // Open lattice in the reveal below the roof of the upper storey.
      for(const u of [4.866,7.65]){
        lights(face,u*s,12.027,6.366,2.569,2.359,true);
      }
      for(const u of [3.427,6.257,9.11]){
        pier(...at(u*s,10.224,6.564),13.058,.347);
        bracket(face,u*s,12.767,6.564,.883);
      }
      rail(face,6.289*s,10.227,7.673,5.785,4);
      lay('rail',6.375*s,13.157,7.071,5.997,.29,.448,c.wood,m.oak);
      lay('rail',6.243*s,16.486,7.235,5.967,.319,.754,c.wood,m.oak);
      lay('rail',6.277*s,16.613,7.949,5.973,.116,.732,c.teak,m.oak);
      for(const u of [4.054,6.345,8.629])bracket(face,s*u,16.289,7.578,.68);
      lay('rail',6.513*s,13.311,7.76,6.168,.188,.25,c.teak,m.oak);
      lay('rail',6.066*s,9.311,6.361,5.406,.243,.364,c.wood,m.oak);
      lay('rail',6.052*s,8.446,6.375,5.484,.177,.229,c.teak,m.oak);
      for(const u of [3.566,6.011,8.552])bracket(face,u*s,8.784,6.51,.862);
      for(let i=0;i<7;i++){
        const u=(3.772+.76*i)*s;
        lay('box',u,8.79,6.342,.145,.929,.209,c.wood,m.oak);
        lay('box',u,8.974,6.399,.375,.375,.176,c.teak,m.oak,PI/4);
      }
      // The projecting gable cheeks return to the windowed room.
      lay('box',s*3.366,13.065,7.568,.24,6.663,3.242,c.wood,m.oak);
      for(const y of [10.284,12.986,15.993])lay('rail',s*3.365,y,7.587,.398,.172,3.393,c.teak,m.oak);
      lay('stile',s*3.368,13.122,9.023,.196,6.81,.421,c.teak,m.oak);
    }
    // The lower transom follows both vaults. Short mullions are captured
    // between their heads and sills instead of penetrating the tile faces.
    const transom=(x,head)=>head?5.778+2.445*arch(x,6.27):5.441+1.733*arch(x,5.72);
    for(let j=-14;j<=14;j++){
      const u=j*.359,t=transom(u,true),b=transom(u,false);
      lay('stile',u,(t+b)/2,9.314,.068,t-b+.063,.139,c.wood,m.oak);
      if(j<14){
        const x=u+.1795,h=transom(x,true),l=transom(x,false);
        lay('box',x,(h+l)/2,9.232,.361,h-l,.063,ice,m.opal);
      }
    }
    for(const top of [false,true]){
      line(t=>{const u=10.411*(t-.5);return at(u,transom(u,top),9.353)},36,.106,c.teak,m.oak);
    }
    lay('rail',0,5.182,8.893,10.326,.437,.55,c.wood,m.oak);
    lay('rail',0,5.072,9.177,9.765,.086,.054,c.brass,m.bronze);
    for(let j=-5;j<=5;j++){
      const u=j*.887;
      lay('box',u,5.618,8.578,.142,.767,1.767,c.teak,m.oak);
    }
    lay('rail',0,5.87,8.109,10.242,.321,1.975,c.wood,m.oak);
    for(let i=-2;i<=2;i++){
      lay('rail',i*1.844,5.498,7.506,.182,.238,2.74,c.teak,m.oak);
    }
  }

  // Above the corridor the two rooms stop short of the wheel. No hidden
  // wall crosses its opening, even deep inside the upper roof.
  oak(0,7.739,0,17.67,3.484,12.485);
  oak(0,9.486,0,19.572,.277,14.328,c.soot);
  oak(0,10.075,0,19.797,.317,15.829,c.teak);
  for(const s of sides){
    const side=courtBay(work,0,0,s*PI/2);
    for(const z of [-4.161,0,4.161]){
      lights(side,z,11.869,9.23,3.674,2.254,true);
    }
    // Free-standing corner posts and crossed cantilever brackets carry
    // the wide flared eaves past the outer reveal.
    for(const z of [-6.239,-2.08,2.08,6.239]){
      pier(s*9.508,10.228,z,13.042,.378);
      bracket(side,z,12.719,9.554,1.039);
      beam(9.61*s,10.873,z,13.672*s,13.007,z,.269,c.teak,m.oak);
      beam(9.61*s,11.624,z,12.782*s,13.078,z,.223,c.wood,m.oak);
      side.lay('box',z,13.07,12.392,.262,.252,6.522,c.wood,m.oak);
      side.lay('box',z,13.285,13.663,.175,.226,7.356,c.teak,m.oak);
    }
    for(const d of [11.82,13.65,15.322]){
      side.lay('rail',0,12.954,d,13.847,.274,.313,c.wood,m.oak);
    }
    oak(s*6.282,13.365,0,5.778,6.311,12.538);
    oak(s*9.271,13.188,0,.441,.38,14.616,c.wood);
    oak(s*8.479,16.415,0,.509,.358,15.726,c.teak);
    for(const z of [-6.45,0,6.45]){
      pier(8.833*s,13.296,z,16.583,.374);
      bracket(side,z,16.146,8.836,.802);
    }
  }
  oak(0,16.581,0,17.109,.447,15.171,c.soot);

  // The two inset windows are fitted into an actual mortised opening.
  // A turned bronze reveal encloses the grille and the cast S-shaped ribs.
  const surround=new T.Shape();
  surround.moveTo(-3.371,-3.373);
  surround.lineTo(3.371,-3.373);surround.lineTo(3.371,3.373);
  surround.lineTo(-3.371,3.373);surround.closePath();
  const eye=new T.Path();
  for(let i=0;i<80;i++){
    const t=-i*PI/40;
    const x=3.049*cos(t),y=3.049*sin(t);
    if(i===0)eye.moveTo(x,y);
    else eye.lineTo(x,y);
  }
  eye.closePath();
  surround.holes.push(eye);
  geo.xtHeSpandrel=new T.ExtrudeGeometry(surround,{depth:.321,curveSegments:40,
    bevelThickness:.027,bevelSize:.024,bevelSegments:1});
  turned('xtHeReveal',[[3.03,-.346],[3.115,-.344],[3.119,-.133],[3.221,-.094],
    [3.227,.021],[3.172,.075],[3.093,.091],[3.049,.136],[2.984,.136],[2.897,.063],
    [2.881,-.036],[2.893,-.122],[2.918,-.339],[3.03,-.346]],80);
  geo.xtHeReveal.normalizeNormals();
  const casting=courtCasting(work,'xtHeScroll');
  const edge=[[0,.029,c.gold]];
  const branch=[[0,.018,c.brass]];
  casting.leaf([[-2.944,.485,-.074,.041,.052],[-2.281,-.063,.037,.151,.086],
    [-1.488,-.263,.045,.246,.125],[-.741,-.203,.023,.275,.163],
    [.741,.203,.023,.275,.163],[1.488,.263,.045,.246,.125],
    [2.281,.063,.037,.151,.086],[2.944,-.485,-.074,.041,.052]],c.celadon,m.jade,
    [[-.74,.025,c.brass],[.74,.025,c.gold]],3);
  for(const s of sides){
    const scroll=(points,tint,mode,edges)=>casting.leaf(points.map(([x,y,z,w,d])=>
      [s*x,s*y,z,w,d]),tint,mode,edges,3);
    scroll([[-2.936,.021,-.071,.052,.061],[-2.191,-.629,.049,.193,.094],
      [-1.084,-.769,.069,.266,.136],[.293,-.389,.069,.283,.119],
      [1.384,-.251,.065,.258,.129],[2.086,-.798,.047,.229,.101],
      [2.062,-1.755,.032,.169,.083],[1.251,-2.451,-.012,.092,.056],
      [.561,-2.915,-.062,.024,.028]],c.green,m.jade,edge);
    scroll([[1.984,-1.748,.054,.039,.055],[1.531,-.939,.047,.143,.077],
      [.717,-.839,.092,.145,.094],[.141,-1.323,.124,.117,.071],
      [.304,-1.956,.097,.099,.068],[.933,-2.119,.063,.041,.067],
      [1.354,-1.908,.036,.021,.041]],c.brass,m.bronze,branch);
  }
  for(const face of arrivals){
    const {at,lay}=face;
    lay('xtHeSpandrel',0,wheelY,8.773,1,1,1,c.wood,m.oak);
    lay('xtHeReveal',0,wheelY,9.296,1,1,1,c.iron,m.bronze,0,PI/2);
    for(const [d,z] of [[6.377,9.348],[5.982,9.422]]){
      lay('fine',0,wheelY,z,d,d,6,c.gold,m.gilt);
    }
    for(let i=-10;i<=10;i++){
      const x=.269*i;
      const h=sqrt(2.997**2-x*x);
      lay('stile',x,wheelY,9.122,.084,2*h,.082,i%3?c.celadon:c.teak,i%3?m.jade:m.oak);
      if(i<10){
        const u=x+.1345;
        const l=sqrt(2.958**2-u*u);
        // Individual slats leave light gaps right through the twin windows.
        lay('box',u,wheelY,9.063,.107,2*l,.039,ice,m.opal);
      }
    }
    for(let j=0;j<32;j++){
      const a=j*PI/16;
      lay('shield',3.104*cos(a),wheelY+3.104*sin(a),9.392,.097,.137,.065,c.brass,m.gilt,a);
    }
    for(const s of sides){
      const x=.816*s,h=wheelY-s*1.478;
      lay('pole',x,h,9.246,.514,.347,.514,c.iron,m.bronze,0,PI/2);
      lay('bead',x,h,9.414,.376,.376,.173,s>0?ice:c.gold,s>0?m.opal:m.gilt);
    }
    casting.finish(...at(0,wheelY,9.287),face.yaw);
  }

  // Paired leaf castings grow out of the ridge shoes. Their return edges
  // and raised beads read from the rear court as well as from the stairs.
  const crown=courtCasting(work,'xtHeCrown');
  crown.pair([[4.413,21.756,0,.23,.242],[4.924,21.979,0,.284,.292],
    [5.441,22.686,.004,.253,.225],[5.992,23.025,.013,.165,.179],
    [6.996,23.286,.059,.039,.043]],c.brass,m.bronze,edge,4);
  crown.pair([[4.718,21.699,.145,.128,.131],[5.369,21.963,.132,.149,.177],
    [5.75,22.459,.106,.089,.091],[6.433,22.757,.067,.027,.069]],c.gold,m.gilt,[],4);
  crown.pair([[.09,21.985,.093,.061,.076],[.96,22.375,.086,.119,.121],
    [1.509,22.199,.067,.104,.114],[1.375,21.929,.076,.06,.057],
    [.92,21.971,.048,.025,.056]],c.brass,m.bronze,branch,4);
  crown.pair([[1.789,21.82,0,.144,.134],[1.464,22.492,0,.156,.111],
    [.826,22.975,0,.131,.132],[.426,23.146,0,.046,.048]],c.brass,m.bronze,edge,3);
  crown.finish();
  put('bead',0,22.433,0,.681,.715,.633,c.green,m.jade);
  put('shield',0,22.499,0,.539,1.285,.412,c.gold,m.gilt);
  const gable=new T.Shape();
  gable.moveTo(0,0);gable.lineTo(-1,-1);gable.lineTo(1,-1);gable.closePath();
  geo.xtHeGable=new T.ExtrudeGeometry(gable,{depth:1,bevelEnabled:false});
  geo.xtHeGable.translate(0,0,-.5).rotateY(PI/2);
  for(const s of sides){
    for(const [x,y,z,size] of [[10.094,18.718,.168,.513],[12.628,16.181,0,.523]]){
      put('finial',s*x,y,z,size,size,size,c.brass,m.bronze,s===1?0:PI);
    }
    for(const [u,h,w,fall,b] of [[10.09,18.717,2.768,1.43,2.89],[12.628,16.167,3.74,1.31,2.918]]){
      const center=s*(u-w*.5);
      put('rail',center,h,0,w+.177,.166,.337,c.brass,m.bronze);
      const pitch=Math.atan2(fall,b);
      for(const t of sides){
        put('box',center,h-fall*.5-.06,t*b*.5,w,.219,hypot(b,fall),c.slate,m.glaze,0,0,pitch*t);
        beam(s*u,h,0,s*u,h-fall,t*b,.095,c.brass,m.gilt);
        beam(s*(u-.11),h-.194,0,s*(u-.11),h-fall-.177,t*b,.146,c.wood,m.oak);
      }
      put('xtHeGable',center,h-.073,0,w-.094,fall+.45,b,c.soot,m.inkwood);
    }
    for(const q of sides){
      put('pin',4.511*s,21.201,1.98*q,.051,1.391,.051,c.iron,m.bronze);
      put('cap',4.511*s,20.414,1.98*q,.328,.414,.328,c.brass,m.bronze);
      put('bead',4.511*s,20.182,1.98*q,.128,.141,.128,c.gold,m.gilt);
      beam(4.539*s,21.783,0,4.511*s,21.866,1.98*q,.084,c.brass,m.gilt);
    }
  }
}
