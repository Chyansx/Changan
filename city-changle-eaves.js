// The south balcony above the street. Its returning edge aligns with
// the existing house at (75,114). None of the posts extend onto the road.
function changleEaveShops(work,roof){
  const {box,put,beam,sides,wood,stone,brass}=work;
  const {sin,cos,PI,abs}=Math;
  const {elevation}=changleTowerJoinery(work,roof);
  const red=0x802f28,umber=0x43202a,gilt=0xb6793c,jade=0x234040,tile=0x233344;
  const x=62.437,z=102.645;
  const front=100.926,top=4.103;
  box(x,.137,z,6.669,.274,3.91,0x776161,stone);
  box(x,.346,z,6.583,.173,3.84,0x9e7b5d,stone);
  box(x,2.445,z,6.39,4.083,3.438,umber,wood);
  // Windows wrap the two returns. Deep hoods between the lintels cast
  // a tapered shadow over the transoms even when viewed from below.
  for(let i=0;i<4;i++){
    const f=elevation(x,z,i*PI/2);
    const {at,bar}=f,n=i%2?2:4,w=i%2?3.438:6.39,r=i%2?3.195:1.719;
    for(let j=0;j<n;j++){
      const mid=w*((j+.5)/n-.5),span=w/n;
      const door=(j===1||j===2)&&i===2;
      if(door){
        for(const s of sides){
          const u=mid+s*span*.225;
          bar(u,1.717,r+.064,span*.437,2.602,.127,red);
          bar(u,1.18,r+.137,span*.312,1.134,.052,umber);
          bar(u,2.351,r+.142,span*.347,1.065,.052,j===1?0xffc78b:0xe39753,2);
          bar(u,2.408,r+.201,.052,1.044,.067,jade);
          put('milled',...at(mid+s*.124,1.496,r+.196),.108,.139,.427,gilt,brass,i*PI/2);
          put('bead',...at(mid+s*.122,1.554,r+.181),.048,.048,.096,gilt,brass,i*PI/2);
        }
      }else{
        bar(mid,.862,r+.113,span-.089,.853,.247,red);
        bar(mid,.906,r+.253,span-.261,.574,.047,jade);
        bar(mid,1.327,r+.218,span+.027,.122,.446,umber);
        bar(mid,1.421,r+.241,span+.055,.061,.475,gilt,brass);
        f.lights(mid,2.24,r+.123,span-.219,1.531,2,true,j*2+i);
      }
      for(let k=-2;k<=2;k++){
        const u=mid+.156*k*span;
        bar(u,3.233,r+.126,span*.125,.371,.146,j%2?0xea8946:0xffca89,2);
        bar(u,3.212,r+.227,.041,.498,.057,red);
      }
      bar(mid,3.527,r+.273,span+.046,.21,.64,jade);
      bar(mid,3.412,r+.304,span+.013,.047,.637,gilt,brass);
      if(i===1||i===2)bar(mid,3.598,r+.554,span-.173,.112,.421,red);
    }
  }
  for(const q of sides){
    const Z=z+1.887*q;
    box(x,3.669,Z,6.971,.238,.237,red,wood);
    box(x,3.797,Z,6.986,.069,.274,gilt,brass);
    box(x,3.955,Z,7.29,.249,.38,jade,wood);
    for(let j=-2;j<=2;j++){
      const X=x+1.604*j;
      put('shaft',X,2.077,Z,.239,3.619,.239,red,wood);
      put('socket',X,.425,Z,.392,.425,.388,0x564a50,stone);
      for(const h of [.701,2.922,3.47])put('collar',X,h,Z,.312,.114,.312,gilt,brass);
      for(const s of sides){
        beam(X,2.994,Z,X+s*.517,3.631,Z,.155,red,wood);
        box(X+s*.18,3.343,Z,.281,.119,.292,umber,wood);
      }
      if(q>0)continue;
      for(let k=0;k<4;k++){
        const h=3.284+.167*k,b=.235+.211*k;
        box(X,h,Z-b,.39-.024*k,.158,.716+k*.407,k%2?jade:red,wood);
        box(X,h+.048,Z-b*2-.086,.617+k*.182,.095,.191,umber,wood);
        box(X,h-.006,Z-b*2-.177,.197,.124,.081,gilt,brass);
        for(const s of sides)box(X+s*(.196+k*.087),h+.124,Z-b*2-.026,.164,.127,.28,red,wood);
      }
      put('changleHaunch',X,2.867,Z-.121,1.03,.696,.172,umber,wood,-PI/2);
      put('ember',X,3.526,Z-.932,.183,.259,.434,gilt,brass);
    }
  }
  for(const [X,Z] of [[62.518,99.437],[65.958,99.514]]){
    box(X,3.85,Z+.621,.163,.141,1.657,jade,wood);
    beam(X,3.317,Z+1.221,X,3.864,Z+.314,.129,red,wood);
    changleLamp(work,X,3.244,Z,.593,.781,0xffbe65,3.79);
    put('wineTassel',X,2.837,Z,.133,.466,.138,0xab3024,42);
    work.near(X,Z,d=>d.put('wineThreads',X,2.837,Z,.133,.466,.138,0xe2964b,42));
  }
  // A curved lean-to, with actual projecting end tiles. The eave,
  // purlins, drip line and rafters follow the same rise along the return.
  const length=9.08,depth=2.146,over=62.978;
  const edge=(u,t,h=0)=>{
    const v=u*2-1;
    const bend=.196*abs(v)**5+.241*(1.-u);
    const rise=.279*t+.583*t*t+bend*(1.-t)**2;
    return [over+v*(length*.5-.549*t),top+rise+h,99.312+t*depth+.09*u];
  };
  const n=62;
  work.patch('changleEaveTiles',n*4,8,(u,v)=>{
    const t=1.-v,[X,Y,Z]=edge(u,t);
    const roll=.037*(.5+.5*cos(n*u*2*PI));
    return [(X-over)/length,Y-top+roll,(Z-99.312)/depth,u,v];
  });
  put('changleEaveTiles',over,top,99.312,length,1,depth,tile,3);
  for(let j=0;j<22;j++)for(const [t,h,w,c] of [[0,-.109,.173,umber],[0,-.205,.056,gilt],
    [.23,-.254,.181,red],[.49,-.278,.203,jade],[.8,-.227,.19,red]]){
    beam(...edge(j/22,t,h),...edge((j+1)/22,t,h),w,c,c===gilt?brass:wood);
  }
  work.near(over,z,d=>{
    for(let j=0;j<=n;j++){
      const u=j/n;
      const [X,Y,Z]=edge(u,0);
      d.put('pole',X,Y-.012,Z-.02,.128,.156,.128,tile,stone,0,0,-1.422);
      d.put('collar',X,Y-.013,Z-.102,.108,.024,.108,0x81634a,brass,0,0,-1.422);
      d.put('bead',X,Y-.016,Z-.123,.044,.05,.025,gilt,brass);
      if(j<n)d.beam(...edge((j+.5)/n,.027,-.156),...edge((j+.5)/n,.556,-.16),.071,red,wood);
    }
    for(const u of [0,1]){
      for(let j=0;j<8;j++){
        d.beam(...edge(u,j/8,.049),...edge(u,(j+1)/8,.049),.166,tile,stone);
        d.beam(...edge(u,j/8,.125),...edge(u,(j+1)/8,.125),.048,gilt,brass);
      }
      d.put('finial',...edge(u,.031,.213),.166,.441,.168,gilt,brass);
    }
  });
  // The upper rooms are set back from the eave. Through the open
  // balcony the windows continue around the corner facing the fish lamp.
  const cx=62.026,cz=103.026,floor=5.038;
  box(x,floor-.327,cz,6.856,.521,3.883,umber,wood);
  box(cx,6.641,cz,4.466,3.478,2.588,umber,wood);
  box(cx,floor-.094,cz-.214,6.522,.246,4.139,jade,wood);
  for(let i=0;i<4;i++){
    const {bar,at,lights}=elevation(cx,cz,i*PI/2);
    const w=i%2?2.588:4.466,r=i%2?2.233:1.294;
    lights(0,6.83,r+.077,w-.292,2.034,i%2?3:5,true,i+1);
    for(const h of [5.391,5.773,7.96,8.245]){
      bar(0,h,r+.187,w+.39,.143,.497,h<7?red:jade);
      bar(0,h+.079,r+.444,w+.424,.042,.058,gilt,brass);
    }
    for(const q of [-1,0,1]){
      const u=q*w*.473;
      put('pole',...at(u,6.727,r+.198),.213,3.429,.216,red,wood);
      for(const h of [5.264,7.795])put('collar',...at(u,h,r+.198),.321,.143,.317,gilt,brass);
      bar(u,8.102,r+.691,.423,.217,1.549,red);
      bar(u,8.265,r+.774,.689,.121,1.773,jade);
    }
  }
  // Pin the top of each clamp into the paper parasol. The same
  // transformed frame defines the ribs and both ends of the bamboo.
  for(const h of [floor,floor+.338,floor+.904]){
    const width=h===floor?.289:.089,c=h===floor?umber:red;
    box(cx,h,front-.187,6.714,width,.157,c,wood);
    box(cx,h+.049,front-.195,6.758,.044,.189,gilt,brass);
    for(const s of sides){
      box(cx+s*3.24,h,cz-.218,.132,width,4.132,c,wood);
      box(cx+s*3.24,h+.052,cz-.213,.145,.032,4.139,gilt,brass);
    }
  }
  for(let i=-5;i<=5;i++){
    const X=cx+i*.647;
    box(X,5.537,front-.18,.087,1.039,.093,red,wood);
    put('socket',X,6.037,front-.18,.143,.158,.151,gilt,brass);
    if(i%2){
      put('pole',X,6.737,front-.18,.149,3.426,.153,red,wood);
      for(const s of sides)beam(X,7.464,front-.18,X+.441*s,8.155,front-.62,.107,umber,wood);
      box(X,8.24,front-.852,.267,.291,1.653,red,wood);
    }
    for(const s of sides){
      const U=cx+s*3.24,Z=cz-.182+.408*i;
      box(U,5.527,Z,.098,1.013,.097,umber,wood);
      put('socket',U,6.022,Z,.136,.127,.139,gilt,brass);
    }
  }
  roof(cx,8.442,cz-.741,7.471,1.782,6.207,0,true,work);
  for(const X of [60.098,64.338]){
    const Z=99.219;
    box(X,8.174,Z+.768,.189,.169,1.978,umber,wood);
    for(const j of [0,1]){
      const H=7.488-.673*j;
      changleLamp(work,X,H,Z,.499,.568,j?0xffcf71:0xffab4d,j?7.16:8.1);
      if(j)put('wineTassel',X,H-.351,Z,.107,.491,.106,0xa33625,42);
    }
    work.halo(X,7.207,Z,2.735,0xff9941);
  }
  // The end bay bridges the seam between two houses. It carries the
  // lowest sunshade, which can be seen from the far end of the street.
  for(const Z of [100.513,102.248]){
    box(66.399,4.025,Z,2.07,.341,.521,umber,wood);
    put('shaft',66.848,2.067,Z,.214,4.102,.214,red,wood);
    put('socket',66.848,.241,Z,.516,.482,.516,0x73615b,stone);
    beam(66.848,3.09,Z,67.301,4.087,Z-.639,.171,jade,wood);
    put('collar',66.848,3.442,Z,.309,.118,.31,gilt,brass);
  }
  box(66.289,5.028,101.881,2.289,.182,1.747,jade,wood);
  for(let j=0;j<4;j++){
    const X=65.513+j*.557;
    box(X,5.38,101.094,.086,.809,.081,red,wood);
    put('bead',X,5.808,101.094,.112,.125,.108,gilt,brass);
  }
  box(66.357,5.738,101.094,1.893,.097,.113,gilt,brass);
  box(66.357,5.282,101.094,1.892,.086,.097,red,wood);
  changleBalconyShade(work,62.178,8.187,99.292,-.156,2.966,0x832c27,96,[cx+.647,front-.18,6.152,6.578]);
  changleBalconyShade(work,65.243,10.471,100.199,.227,1.989,0x5f6d3c,89,[cx+3.235,front-.18,7.827,8.218]);
  changleBalconyShade(work,65.749,6.375,100.144,.163,1.994,0x38725f,89,[65.749,101.094,5.282,5.738]);
}

// The wall clamp, suspension rod and bamboo all follow the inclination
// of the canopy. This fitting is only used on the two south balconies.
function changleBalconyShade(work,x,y,z,slope,width,dye,mode,[post,anchor,base,head]){
  const {put,beam,wood,brass}=work;
  const {sin,cos,PI}=Math;
  const bronze=0xae7644,frame=0x51252a;
  const at=(u,v,w)=>[x+u,y+cos(slope)*v+sin(slope)*w,z-sin(slope)*v+cos(slope)*w];
  const len=(y-base)/cos(slope),h=width*.178;
  put('changlePaper',x,y,z,width,h,width,dye,mode,0,0,-slope);
  put('finial',...at(0,.058,0),.127,.187,.128,bronze,brass,0,0,-slope);
  beam(...at(0,.063,0),...at(0,-len,0),.061,frame,wood);
  for(const h of [base,head]){
    const pivot=at(0,(h-y)/cos(slope),0);
    beam(...pivot,post,h,anchor,.078,bronze,brass);
    put('bead',post,h,anchor,.113,.127,.117,bronze,brass);
    put('collar',...pivot,.114,.094,.113,bronze,brass,0,0,-slope);
  }
  const polar=(a,t)=>at(.5*width*t*sin(a),(-.756*t-.244*t*t)*h-.022,.5*width*t*cos(a));
  for(let j=0;j<24;j++){
    const a=PI*j/12;
    beam(...polar(a,0),...polar(a,.572),.022,frame,wood);
    beam(...polar(a,.572),...polar(a,1),.018,bronze,brass);
    if(j%3===0)beam(...at(0,-.414,0),...polar(a,.569),.019,frame,wood);
  }
}
