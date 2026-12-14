const hongluSkyTails=[['skyTrain',-1,.766,11.531],['skyPennant',1,.683,10.277]];

// The meridians, silk windows and chased bezels follow the same cane frame.
// Dimensions in this section are for the larger, western lantern.
function hongluSkyForms(T,geo,patch,lathe){
  const {PI,sin,cos,sqrt,hypot,abs}=Math,tau=2*PI;
  const hoops=[[4.63,.39],[4.582,1.238],[4.451,2.114],[4.203,2.916],
    [3.937,3.494],[3.531,3.894],[3.053,4.12],[2.632,4.17],[1.864,4.143],
    [1.025,4.066],[.114,3.941],[-.688,3.773],[-1.619,3.551],[-2.452,3.305],
    [-3.08,3.091],[-3.42,2.964],[-3.811,2.786],[-4.113,2.629]];
  function skin(a,y,lift=0){
    let i=1;
    while(y<hoops[i][0]&&i<hoops.length-1)i++;
    const [h,r]=hoops[i-1],[H,R]=hoops[i];
    const billow=.079*sin(8*a)**2*sin(PI*(y+4.113)/8.743);
    const radius=r+(R-r)*(y-h)/(H-h)+billow+lift;
    return [radius*sin(a),y,radius*cos(a)];
  }
  const row=t=>hoops[Math.round(t*(hoops.length-1))];
  patch('skyMantle',96,hoops.length-1,(u,t)=>{
    const [h]=row(t);
    // The flame sits below the centre of the paper.
    return [...skin(tau*u,h),u,.294+.706*(h+4.113)/8.743];
  });
  patch('skyCane',8,hoops.length-1,(u,t)=>{
    const [h,r]=row(t),a=tau*u;
    return [.038*sin(a),h,r+.043*cos(a),u,t];
  });
  function pane(q,v,lift){
    const a=.316*q*(1+.156*v),h=.301+2.265*v-.218*q*q;
    return [...skin(a,h,lift),.5+a/tau,.294+.706*(h+4.113)/8.743];
  }
  patch('skyWindow',24,20,(u,t)=>{
    const q=.999*(2*u-1);
    return pane(q,(1-2*t)*sqrt(1-q*q),.036);
  });
  patch('skyBezel',56,8,(u,t)=>{
    const a=tau*u,b=tau*t;
    return pane(sin(a)*(1+.049*cos(b)),cos(a)*(1+.024*cos(b)),.038+.063*sin(b));
  });
  patch('skyCuff',64,3,(u,t)=>{
    const a=tau*u,r=.5-.052*t;
    return [r*sin(a),.5-t,r*cos(a),2*u,1-t];
  });
  // The brazier is visible through the annular mouth and the open truss.
  lathe('skyThroat',[[.061,.498],[.142,.451],[.246,.312],[.344,.13],
    [.417,-.076],[.468,-.313],[.5,-.5]],[0,3,6],[0,2,4,5,6],48,[18,48],[12,24]);

  // A gathered loop opens into a folded ribbon. Its cross-section rotates
  // about the tangent, so a strong gust can turn the hem edge-on.
  for(const [name,side,width,length] of hongluSkyTails){
    function silk(u,t,face){
      const k=side<0?5.023:6.697,drift=side<0?-.927:1.119;
      const a=7.81*t+.39*side,wave=sin(a)-sin(.39*side);
      const x=k*t*t*(2.42-1.42*t)-.776*t*wave;
      const z=drift*t*t+.796*t*sin(6.12*t);
      const dx=k*t*(4.84-4.26*t)-.776*(wave+7.81*t*cos(a));
      const dz=2*drift*t+.796*sin(6.12*t)+4.87152*t*cos(6.12*t);
      const r=hypot(length,dx),l=hypot(r,dz);
      const twist=t*(1.229*sin(8.733*t+.94*side)+.634*side)+.281*sin(4.871*t);
      const q=u-.5,spread=.426+.574*(1-(1-t)**8);
      const across=q*width*spread*(1+.078*sin(11.27*t));
      const fold=.047*spread*(sin(15.71*u+4.25*t)+.416*cos(27.3*u-5.37*t));
      const f=fold+.012*face;
      const b=across*cos(twist)-f*sin(twist),c=across*sin(twist)+f*cos(twist);
      const tip=t**7*(.579*abs(q)+.221*side*q);
      return [(x+b*length/r-c*(dz/l)*(dx/r)+tip*dx/l)/width,
        -t+(b*dx/r+c*(dz/l)*(length/r)-tip*length/l)/length,
        (z+c*r/l+tip*dz/l)/width,u,1-t];
    }
    // Both faces and the rolled sides share the same cut and centreline.
    patch(name,30,44,(u,t)=>{
      const j=Math.round(30*u)%30;
      return silk((j<=14?j:29-j)/14,t,j<=14?1:-1);
    });
    // One continuous binding runs down the left edge, around the fork,
    // and up the right. The cord enters the folded seam on both faces.
    patch(name+'Welt',6,102,(u,t)=>{
      const i=Math.round(t*102),v=i<44?0:i>58?1:(i-44)/14;
      const f=Math.min(i,44,102-i)/44,b=tau*u;
      const du=i<44?-1:i>58?1:0;
      const [x,y,z]=silk(v+.031*du*cos(b),f,2.06*sin(b));
      return [x,y-(du?0:.021*cos(b)/length),z,u,t];
    });
  }
}

function buildHongluSky(work){
  const {sin,cos,PI}=Math,turn=PI/2;
  const {brass,wood,sides}=work;
  const gold=0xe7a854,leaf=0xffcf7c,bronze=0xa45b34,sea=0x215653,green=0x358577;
  function greatLamp(x,y,z,s,yaw,dye,pearl,train,pennant){
    const point=(a,r,h)=>[x+s*r*sin(a),y+s*h,z+s*r*cos(a)];
    const body=(id,c,m,a=yaw)=>work.put(id,x,y,z,s,s,s,c,m,a);
    const disk=(d,id,h,w,b,c,m=brass,rx=0)=>
      d.put(id,x,y+h*s,z,w*s,b*s,w*s,c,m,yaw,0,rx);
    const ring=(d,id,h,w,b,c)=>
      d.put(id,x,y+h*s,z,w*s,w*s,b*s,c,brass,yaw,0,turn);
    body('skyMantle',dye,4);
    disk(work,'skyCuff',3.29,8.632,.88,sea,13,PI);
    disk(work,'skyCuff',-3.752,6.094,.731,sea,13);
    ring(work,'milled',3.729,7.913,4.581,gold);
    ring(work,'milled',2.853,8.774,5.831,leaf);
    ring(work,'milled',-3.389,6.202,5.293,gold);
    ring(work,'milled',-4.138,5.638,6.419,leaf);
    disk(work,'socket',4.713,1.124,.475,sea);
    disk(work,'finial',5.076,.717,.707,gold);

    // The horn reflector returns the heat of the central flame onto the
    // lower facets. Leave open space between the sloping carrier arms.
    disk(work,'skyThroat',-3.368,5.343,1.53,0xb4542d,5);
    disk(work,'bead',-3.768,.987,2.606,0xffae4d,5);
    disk(work,'socket',-5.028,.859,.536,bronze,brass,PI);
    disk(work,'collar',-4.866,.904,.109,gold);
    ring(work,'milled',-5.36,3.544,3.484,gold);
    ring(work,'milled',-5.698,2.936,4.724,sea);
    ring(work,'lip',-6.02,2.632,3.417,bronze);
    for(let j=0;j<8;j++){
      const a=yaw+j*PI/4;
      body('skyWindow',pearl,4,a);
      body('skyBezel',gold,brass,a);
      body('skyCane',bronze,brass,a+PI/8);
      work.beam(...point(a,2.68,-4.132),...point(a,1.21,-6.02),.117*s,gold,brass);
      if(j%2===0)
        work.beam(...point(a,.283,-5.149),...point(a,1.711,-5.36),.097*s,bronze,brass);
    }
    // Both loops are fixed to the lower ring. A shared wind pulls the
    // longer one down and the shorter one further to the east.
    for(const [name,q,w,h] of hongluSkyTails){
      const at=(r,y)=>point(yaw+q*turn,r,y);
      work.put('socket',...at(1.21,-6.217),.403*s,.399*s,.403*s,gold,brass);
      work.put(name,...at(1.21,-6.393),w*s,h*s,w*s,q<0?train:pennant,9,yaw);
    }
    work.near(x,z,d=>{
      const {put,beam}=d;
      ring(d,'wire',3.595,7.977,6.219,leaf);
      ring(d,'wire',2.982,8.623,6.471,gold);
      ring(d,'wire',-3.53,6.062,5.788,leaf);
      ring(d,'wire',-3.996,5.648,5.32,gold);
      ring(d,'wire',-4.129,5.313,7.526,bronze);
      ring(d,'milled',-5.872,2.749,2.229,leaf);
      ring(d,'milled',-6.089,2.689,2.171,gold);
      disk(d,'collar',4.643,1.238,.159,gold);
      disk(d,'collar',4.892,.74,.077,leaf);
      disk(d,'collar',-2.615,.772,.241,sea);
      disk(d,'collar',-5.254,.559,.125,gold);
      disk(d,'bead',-5.317,.296,.312,0xe27224,5);
      for(let j=0;j<16;j++){
        const a=yaw+j*PI/8,odd=j%2;
        const at=(r,h)=>point(a,r,h);
        const h=odd?-4.572:-4.778;
        beam(...at(2.692,-4.169),...at(2.692,h),.045*s,gold,brass);
        put('hongluBell',...at(2.692,h),.228*s,.277*s,.228*s,odd?green:bronze,brass,a);
        put('bead',...at(2.692,h-.156),.108*s,.146*s,.108*s,leaf,brass);
        put('hongluRay',...at(3.025,-3.431),.554*s,(odd?.564:.966)*s,.121*s,
          odd?green:sea,52,a,0,.332);
        put('bead',...at(3.058,-3.394),.156*s,.152*s,.153*s,leaf,brass,a);
        if(odd){
          put('courtScroll',...at(1.494,-5.512),.726*s,.797*s,.123*s,
            gold,brass,a,.672,.617);
          beam(...at(1.216,-6.052),...point(a+PI/8,1.707,-5.353),.057*s,green,brass);
          continue;
        }
        put('bead',...at(4.246,2.832),.284*s,.324*s,.213*s,green,15,a);
        put('collar',...at(4.244,2.832),.379*s,.124*s,.379*s,gold,brass,a,0,turn);
        put('finBlade',...at(3.819,3.745),.624*s,.667*s,.118*s,gold,brass,a,0,-1.024);
        put('bead',...at(1.199,-6.019),.213*s,.244*s,.213*s,green,15,a);
        put('bead',...at(1.723,-5.359),.19*s,.177*s,.198*s,leaf,brass,a);
        for(const q of sides)
          beam(...at(1.454,-5.687),...point(a+q*.339,2.674,-4.13),.048*s,bronze,brass);
      }
      for(const [name,q,w,h] of hongluSkyTails){
        const at=(r,y)=>point(yaw+q*turn,r,y);
        put(name+'Welt',...at(1.21,-6.393),w*s,h*s,w*s,0xe6b568,27,yaw);
        put('shaft',...at(1.21,-6.39),.116*s,.494*s,.116*s,bronze,brass,yaw,turn);
        for(const side of sides){
          const end=1.21+side*.211;
          beam(...at(end,-6.39),...at(1.21,-6.174),.057*s,gold,brass);
          put('collar',...at(end,-6.39),.157*s,.079*s,.157*s,leaf,brass,yaw,turn);
        }
      }
    });
  }
  greatLamp(-287,69,188,1,.216,0x226daa,0x59a1c4,0x209790,0x237883);
  greatLamp(-226,72,167,.871,-.165,0x227e91,0x55b2b3,0x20888a,0x269b88);

  // The smaller paper lanterns rise in loose parties. Keep their individual
  // inclinations through the rim, the eight reeds and the crossed wick seat.
  const rand=work.random(7214);
  const paper=[0xc93b1f,0xe26d2a,0xce4922,0xe28b3e,0xd25327];
  function flight(group){
    const parts=[];
    for(const [x,y,z,w] of group){
      const a=(rand()-.5)*1.148,b=-.029-.21*rand(),h=w*(1.246+.175*rand());
      const at=(t,u=0,v=0)=>{
        const dx=w*u*cos(b)-h*t*sin(b);
        return [x+cos(a)*dx+sin(a)*w*v,y+w*u*sin(b)+h*t*cos(b),z-sin(a)*dx+cos(a)*w*v];
      };
      work.put('courtShade',x,y,z,w,h,w,paper[Math.floor(rand()*paper.length)],5,a,b);
      work.put('collar',...at(.501),w*.836,w*.051,w*.836,bronze,wood,a,b);
      work.put('milled',...at(-.477),w*.821,w*.821,w*1.882,gold,brass,a+turn,0,-turn-b);
      work.put('bead',...at(-.491),w*.38,w*.172,w*.38,0xf9a043,5,a,b);
      parts.push({w,at,a,b});
    }
    const [X,,Z]=group[1];
    work.near(X,Z,d=>{
      for(const {w,at,a,b} of parts){
        for(let j=0;j<8;j++){
          const k=j*PI/4;
          const reed=(h,r)=>at(h,sin(k)*r,cos(k)*r);
          const knots=[reed(-.478,.4),reed(-.1,.482),reed(.378,.514),reed(.461,.475)];
          for(let n=1;n<knots.length;n++)
            d.beam(...knots[n-1],...knots[n],w*.02,0xae6038,wood);
          if(j===0||j===2)d.beam(...reed(-.488,.397),...reed(-.488,-.397),w*.023,bronze,brass);
        }
        d.put('milled',...at(.461),w*.983,w*.983,w*1.318,bronze,wood,a+turn,0,-turn-b);
        d.put('collar',...at(-.539),w*.262,w*.062,w*.262,bronze,brass,a,b);
      }
    });
  }
  flight([[-306.5,56.7,204,1.841],[-304,62.8,195,1.568],[-303,58.6,184,1.243],[-299,70.9,169,1.1]]);
  flight([[-274,59.7,182,1.668],[-271.3,62.2,180,1.282],[-268.1,70.4,167,.93]]);
  flight([[-262,54.84,205,2.21],[-257,58.74,198,1.74],[-249,61.3,192,1.314],[-250,66.9,183,.98]]);
  flight([[-245,56.2,166,.899],[-239,66.67,157,1.126],[-238,62.48,169,1.381]]);
  flight([[-222,55.3,206,1.86],[-215.5,63,197,1.437],[-218.1,57.8,189,1.584],
    [-212,64.73,181,1.174],[-211,73.6,157,.928]]);
}
