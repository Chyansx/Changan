/* Objects at the scale of a seated visitor. A petalled bowl, its foot,
   saucer, rim and tea all have their own profiles. */
function buildPoetryCourt(kit,field,lamps,trees,banks,random){
  const {T,mat,put,box,beam,joinery,pole,disk,patch,turned,line,roundBeam,halo,sides,
    brass,bronze,gold,dark,wine,jade,vermilion}=kit;
  const {sin,cos,PI,abs}=Math,tau=2*PI;
  const {lawn,stage:Z}=quchi,{metal,celadon}=mat;
  const ivory=0xe5ead0,porphyry=0x48352e;
  const bowl=(a,t)=>{
    const r=.044+.088*(1-(1-t)**1.756)+.0052*t*cos(10*a);
    const h=.064+.125*t+.006*(t**3)*cos(10*a);
    return [r*sin(a),h,r*cos(a)];
  };
  const saucer=(a,t)=>{
    const r=(.243-.024*cos(6*a))*t;
    return [r*sin(a),.013+.035*t*t-.013*t*cos(6*a),r*cos(a)];
  };
  const porcelainProfile=(u,v)=>{
    const outer=v<.5,t=1-abs(v*2-1);
    const [x,y,z]=bowl(u*tau,t);
    return [x*(outer?1:.946),y+(outer?0:.007*(1-t)),z*(outer?1:.946),u,t];
  };
  const dish=(u,v)=>[...saucer(tau*u,v),u,v];
  patch('flowerBowl',100,24,porcelainProfile);
  patch('flowerSaucer',108,11,dish);
  patch('smallBowl',40,8,porcelainProfile);
  patch('smallSaucer',36,4,dish);
  turned('bowlFoot',[[.042,.02],[.059,.023],[.057,.033],[.048,.042],[.045,.059],[.067,.088],[0,.087]],24);
  turned('tea',[[0,-.008],[.108,-.005],[.115,.002],[.112,.004],[.105,0],[0,0]],48);
  function cup(x,y,z,s=1,detail=false){
    const at=([u,v,w])=>[x+s*u,y+s*v,z+s*w];
    put(detail?'flowerSaucer':'smallSaucer',x,y,z,s,s,s,0x78c7a4,mat.saucer);
    put('bowlFoot',x,y,z,s,s,s,0x78d3c6,celadon);
    put(detail?'flowerBowl':'smallBowl',x,y,z,s,s,s,0x97e4dd,celadon);
    put('tea',x,y+.145*s,z,s,s,s,0x6ac9db,mat.tea);
    line(t=>at(bowl(t*tau,1)),detail?100:30,.0036*s,brass,metal);
    if(detail){
      line(t=>at(saucer(t*tau,1)),84,.0029*s,gold,metal);
      for(let i=0;i<6;i++){
        const a=tau*(i+.5)/6;
        line(t=>{
          const p=saucer(a,t*.698+.216);p[1]+=.0018;
          return at(p);
        },10,.00161*s,0xded798,metal);
        const [X,Y,B]=at(saucer(a,.884));
        put('bead',X,Y+.001*s,B,.012*s,.008*s,.012*s,brass,metal);
      }
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        line(t=>at(bowl(a+PI*.1,.14+.86*t)),13,.00186*s,0xace1ce,celadon);
      }
      put('windPetal',x+.024*s,y+.149*s,z,.044*s,.026*s,.052*s,0xf7998c,mat.blush,.21);
    }
  }
  cup(quchi.cup[0],.685,quchi.cup[1],1,true);
  for(const [i,t] of [[0,.141],[0,.424],[1,.383],[1,.698],[2,.61],[2,.954],[3,.436]]){
    const [x,z]=banks[i](t);
    cup(x,.684,z,.873);
  }
  turned('cushion',[[.05,.038],[.404,.038],[.498,.087],[.519,.14],[.477,.189],
    [.286,.231],[.12,.216],[0,.205]],42);
  turned('poetStand',[[0,0],[.261,0],[.258,.063],[.211,.105],[.183,.689],[.234,.773],
    [.236,.807],[.317,.85],[.323,.892],[0,.901]],24);
  turned('inkstone',[[0,.001],[.126,.002],[.134,.027],[.113,.047],[.094,.024],[0,.024]],18);
  function seating(x,z,a,s=1,height=0){
    const at=(u,v,w)=>[x+s*(u*cos(a)+w*sin(a)),lawn+v*s,z+s*(-u*sin(a)+w*cos(a))];
    const slab=(u,v,w,L,H,W,c,k=0)=>joinery(...at(u,v,w),L*s,H*s,W*s,c,k,a);
    const round=(shape,u,v,w,r,h,c,k=0)=>put(shape,...at(u,v,w),r*s,h*s,r*s,c,k,a);
    if(height){
      round('poetStand',0,0,.918,1.89,height/.901,ivory,mat.porcelain);
      for(let j=0;j<5;j++)pole(...at(0,height*(j+1)*.157,.918),.381*s,.028*s,brass,metal);
    }
    pole(...at(0,height+.051,.918),.554*s,.101*s,porphyry);
    pole(...at(0,height+.086,.918),.561*s,.028*s,brass,metal);
    round('cushion',0,height+.071,.918,.984,1,vermilion,mat.cushion);
    for(const t of [.147,.264])pole(...at(0,height+t,.918),(t<.2?.489:.448)*s,.011*s,gold,metal);
    for(const side of sides){
      slab(.689*side,.187,0,.128,.336,.719,wine);
      slab(.592*side,.071,0,.197,.126,.728,bronze,metal);
      for(const j of sides){
        const [X,Y,B]=at(.589*side,.119,.353*j);
        put('ring',X,Y,B,.133*s,.133*s,.121*s,brass,metal,a);
      }
    }
    slab(0,.362,0,1.493,.104,.806,0x79351f);
    slab(0,.402,0,1.511,.033,.812,brass,metal);
    slab(0,.431,0,1.487,.036,.801,0x9c512d);
    slab(-.084,.455,0,.755,.011,.602,ivory,mat.porcelain);
    for(const side of sides){
      roundBeam(at(-.084+side*.363,.473,-.314),at(-.084+side*.363,.473,.314),
        .027*s,ivory,mat.porcelain,'pin');
    }
    round('inkstone',.492,.451,.165,.888,.979,dark,metal);
    for(let j=0;j<2;j++){
      const b=.406+.089*j;
      roundBeam(at(b,.478,-.228),at(b+.042,.477,.047),.014*s,bronze,metal,'pin');
      roundBeam(at(b+.043,.478,.016),at(b+.058,.471,.111),.018*s,porphyry);
    }
    cup(...at(-.579,.445,.056),.476*s);
    const [u,v,w]=at(-1.351,0,-.101);
    put('poetStand',u,v,w,s,s,s,ivory,mat.porcelain);
    for(const [h,r,d] of [[.027,.276,.054],[.773,.235,.026],[.886,.33,.042]]){
      pole(u,v+h*s,w,r*s,d*s,brass,metal);
    }
    for(let i=0;i<3;i++){
      const theta=tau*i/3+a;
      line(t=>{
        const r=.202+.041*(2*t-1)**2,q=theta+.839*sin(PI*t);
        return [u+r*s*cos(q),v+s*(.051+.79*t),w+r*s*sin(q)];
      },15,.014*s,bronze,metal);
    }
    pole(u,v+1.054*s,w,.087*s,.308*s,jade,celadon);
    for(let i=-2;i<=2;i++)roundBeam([u,v+1.147*s,w],
      [u+i*.067*s,v+(1.495+.133*random())*s,w+.035*s*sin(i)],.015*s,dark,0,'pin');
    field.pool(x,z,1.484*s,1.1*s,'shade',.732);
    const [U,,W]=at(0,0,.887);
    field.pool(U,W,.942*s,.942*s,'shade',.862);
  }
  for(const args of [[2.231,18.306,-.457,1.025],[-11.882,17.982,.315,.957],
    [-2.71,3.821,2.79,1.01],[13.52,3.876,1.217,.939],[12.241,-4.198,.372,1.04,.485],
    [-12.175,-3.76,.32,.971,.731],[-18.128,22.097,-.47,.933],[21.45,17.985,.1,.9,.21],
    [7.26,18.646,-.24,.96,.131],[21.116,4.29,.4,1.019]])seating(...args);

  // The elevated feed channel slopes continuously down to the stone bank.
  // Measure widths perpendicular to the spline, including the upper return.
  function feeder(){
    const [xb,zb]=banks[3](.477);
    const track=new T.CatmullRomCurve3([[-27.74,4.301,-10.91],[-24.94,4.138,-12.88],
      [-20.91,3.827,-13.49],[-17.74,3.355,-12.067],[-19.617,2.98,-10.557],
      [-23.277,2.561,-9.69],[-25.366,1.917,-8.661],[-23.42,1.374,-7.361],
      [xb,.697,zb]].map(p=>new T.Vector3(...p)));
    const at=(t,w=0,h=0)=>{
      const p=track.getPointAt(t),d=track.getTangentAt(t);
      const n=Math.hypot(d.x,d.z);
      return [p.x+w*d.z/n,p.y+h,p.z-w*d.x/n];
    };
    const len=track.getLength();
    patch('feederWater',139,3,(t,u)=>[...at(t,(u-.5)*.549,.039),len*t,u]);
    patch('feederTray',139,6,(t,u)=>{
      const i=Math.round(u*6),r=[-.43,-.411,-.27,0,.27,.411,.43][i];
      return [...at(t,r,[.064,.07,.023,-.098,.023,.07,.064][i]),len*t,u];
    });
    put('feederWater',0,0,0,1,1,1,0x3faad7,mat.channel);
    put('feederTray',0,0,0,1,1,1,0xdbc084,metal);
    for(const s of sides){
      line(t=>at(t,s*.428,.036),121,.046,brass,metal);
      line(t=>at(t,s*.347,-.043),121,.067,jade);
    }
    for(let j=0;j<7;j++){
      const t=.016+.139*j;
      const [x,y,z]=at(t,0,-.036);
      pole(x,y*.5,z,.094,y,bronze,metal);
      for(const h of [.284,.74])pole(x,h,z,.181,.114,brass,metal);
      pole(x,y-.111,z,.183,.151,jade,metal);
      if(j<5)cup(...at(t+.029,.03,.036),.824);
    }
    const [x,y,z]=at(0);
    for(let i=0;i<3;i++){
      put('ring',x,y-1.38,z,4.76-.54*i,4.76-.54*i,3.86,brass,metal,PI/5);
    }
    for(let j=0;j<18;j++){
      const a=tau*j/18;
      beam(x,y-1.38,z,x+1.86*cos(a),y-1.38+1.86*sin(a),z-.726*cos(a),.083,bronze,metal);
    }
    pole(x,y-.154,z,.561,.431,jade);
    lamps.lantern(x,y+.287,z,.552,.547);
  }

  function stage(){
    // Three interleaved silk fans. The texture uses a planar projection on
    // a folded radial mesh to preserve the brush strokes across each rib.
    const fan=(u,v)=>{
      const a=(u-.5)*2.809,r=.061+.939*v;
      const fold=.014*cos(u*tau*23)*v;
      return [r*sin(a),r*cos(a),fold,.5+.484*r*sin(a),.015+.969*r*cos(a)];
    };
    patch('inkFan',184,8,fan);
    for(const [x,y,z,w,h,q] of [[0,2.648,Z-2.24,8.26,10.147,0],
      [-4.251,2.766,Z-.61,4.574,5.462,.333],[4.251,2.766,Z-.61,4.574,5.462,-.333]]){
      const at=(u,v,d=0)=>{
        const [X,Y,D]=fan(u,v);
        return [x+w*X*cos(q)+(D*h+d)*sin(q),y+h*Y,z-w*X*sin(q)+(D*h+d)*cos(q)];
      };
      put('inkFan',x,y,z,w,h,h,ivory,mat.inkFan,q);
      for(const [v,r,c] of [[1,.076,brass],[.982,.031,gold],[.551,.065,bronze],[.539,.043,brass]]){
        line(t=>at(t,v,.054),87,r,c,metal);
      }
      for(let i=0;i<=23;i++){
        const u=i/23;
        const [X,Y,D]=at(u,.988,.078);
        roundBeam(at(u,.035,.04),at(u,.542,.066),.064,bronze,metal);
        roundBeam(at(u,.552,.054),at(u,1,.054),.021,brass,metal);
        put('shield',X,Y,D,.141,.216,.129,gold,metal,q,PI*(.5-u));
      }
    }
    for(const [radius,y,h,c,k] of [[6.931,.939,.501,porphyry,0],[7.039,1.173,.134,brass,metal],
      [6.725,1.527,.602,0x286359,mat.porcelain],[6.788,1.806,.067,bronze,metal],
      [6.565,2.106,.569,wine,0],[6.618,2.358,.127,brass,metal],[6.483,2.456,.161,0xae6c35,0],
      [4.602,2.646,.216,bronze,metal],[4.45,2.829,.229,0x821e17,mat.cushion],
      [4.394,2.951,.054,brass,metal],[4.261,3.029,.119,0xb46338,0]]){
      disk(0,y,Z,radius,h,c,k);
    }
    for(let i=0;i<41;i++){
      const a=i*tau/41;
      const x=6.721*sin(a),z=Z+6.721*cos(a);
      put('shield',x,1.537,z,.447,.55,.173,brass,metal,a);
      put('shield',x,1.536,z,.285,.363,.253,jade,metal,a);
    }
    for(let i=0;i<19;i++){
      const a=tau*i/19;
      line(t=>{
        const b=a+(t-.5)*tau/19;
        return [6.743*sin(b),1.516+.234*cos(t*tau),Z+6.743*cos(b)];
      },13,.044,brass,metal);
    }
    for(let i=0;i<8;i++){
      const z=Z+9.119-i*.362,h=.232*(i+1);
      joinery(0,lawn+h/2,z,4.876,h,.371,0x9d5732);
      joinery(0,lawn+h,z+.163,4.89,.048,.079,brass,metal);
    }
    // Lotus ribs in front of the screens splay on both sides of the dais.
    for(const i of [-2,-1,0,1,2]){
      const a=.437*i;
      const tilt=(u,v)=>[u*cos(a)+v*sin(a),3.16-u*sin(a)+v*cos(a),Z-.317+.051*abs(i)];
      const w=1.34,h=5.186-.53*abs(i);
      for(const s of sides){
        for(const [r,c,k,f] of [[.213,bronze,metal,1],[.051,gold,mat.light,.823]]){
          line(t=>tilt(s*w*f*sin(PI*t)**.941,h*t*f),26,r,c,k);
        }
      }
      put('shield',...tilt(0,h*.91),.487,.843,.261,gold,metal,0,-a);
      put('shield',...tilt(0,h*.752),.391,.756,.291,0x6df1e9,mat.facet,0,-a);
    }
    for(const s of sides){
      lamps.path(s*3.156,.688,Z+7.214,1.475);
      for(const [x,z,r] of [[4.763,1.41,.57],[8.433,-.171,1.127]]){
        const y=x<6?2.539:lawn;
        disk(s*x,y+.282,Z+z,1.041,.517,porphyry);
        disk(s*x,y+.502,Z+z,1.11,.127,brass,metal);
        trees.pine(s*x,y+.534,Z+z,r,s);
      }
      lamps.lantern(s*6.263,3.121,Z+2.117,.831,.871);
      field.pool(s*6.263,Z+2.117,3.7,3.42,'lamp',.918);
    }
    halo(0,5.376,Z-.55,10.891,0xffa729);
  }
  stage();
  feeder();
}
