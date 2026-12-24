// The parapet ends exactly at the two long walls of the outer city.
// The gate does not expand into the transverse street behind it.
function mingdeWalls(k){
  const {sides,box,put,beam,near,eaves,bracket,lantern,wood,stone,brass,red,wine,
    dark,jade,bronze,gold,iron,slate,ash,roof}=k;
  const {PI}=Math;
  for(const s of sides){
    const mid=s*114;
    box(mid,7.652,0,192,15.301,11.91,slate,111);
    // Stone batters on the flanks swell towards the footing. Their coping
    // ties the tall central abutments to the much smaller wall pavilions.
    for(const f of sides){
      box(mid,7.43,f*6.036,192,14.881,.829,0x707483,111,0,0,-f*.114);
      for(const [h,t,r,c] of [[1.16,2.31,7.39,slate],[2.41,.234,7.434,ash],
        [12.9,.315,6.102,iron],[13.42,.32,6.346,ash],[14.036,.655,6.462,wine],
        [14.467,.202,6.55,bronze],[14.971,.787,6.92,slate],[15.392,.215,7.102,ash]])
        box(mid,h,r*f,192,t,.53,c,c===bronze?brass:stone);
      box(mid,15.93,6.271*f,192,.981,1.064,red,wood);
      box(mid,16.462,6.273*f,192,.176,1.264,bronze,brass);
    }
    box(mid,15.169,0,192,.571,13.995,slate,stone);
    for(let i=0;i<24;i++){
      const x=(23.1+i*7.883)*s;
      if(mingdeTowers.some(n=>Math.abs(n-Math.abs(x))<8))continue;
      box(x,7.594,6.493,.183,10.416,.163,bronze,brass,0,0,-.114);
      box(x,16.17,6.25,.743,1.733,1.169,wine,wood);
      box(x,17.058,6.25,.862,.134,1.376,bronze,brass);
      if(i%2===0&&i<11){
        beam(x,16.897,6.367,x,21.879,6.513,.142,dark,wood);
        box(x,21.73,7.304,.157,.207,2.115,bronze,brass);
        beam(x,20.425,6.456,x,21.741,7.888,.084,bronze,brass);
        for(let j=0;j<3;j++)lantern(x,20.874-j*1.247,8.124,.664,j?.242:.362,0xef7851);
      }
    }
    for(const u of mingdeTowers){
      const x=s*u;
      put('mingdeScarp',x,0,0,15.92,18.51,19.772,0x646573,111);
      for(const [h,t,c] of [[1.41,2.836,slate],[2.94,.226,ash],[14.42,.574,iron],
        [14.81,.142,bronze],[17.38,1.179,slate],[18.06,.286,bronze],[18.438,.484,wine]])
        box(x,h,0,h<4?16.31:15.428,t,h<4?20.041:19.446,c,c===bronze?brass:stone);
      box(x,20.224,0,14.713,3.752,15.667,dark,wood);
      box(x,20.498,0,14.838,1.882,15.757,0xc67b4a,2);
      eaves(x,22.281,0,21.813,21.46,4.436);
      box(x,19.115,10.597,10.418,.639,5.967,red,wood);
      eaves(x,20.046,9.24,13.066,9.616,3.247);
      for(const t of sides){
        box(x+t*6.179,9.47,9.511,.484,14.516,.642,iron,stone,0,0,-.065);
        box(x+t*4.027,18.624,10.99,.635,2.806,.728,red,wood);
        beam(x+t*4.092,17.173,9.417,x+t*4.092,19.517,12.766,.356,red,wood);
        put(t===s?'mingdeSash':'mingdeTail',x+t*1.283,18.447,12.216,2.449,14.763,1.54,t===s?0xa94730:0x953624,67);
      }
      box(x,18.475,12.194,6.227,.18,.248,gold,brass);
      if(u!==mingdeTowers[0])continue;
      near(x,9,d=>{
        for(let j=-3;j<=3;j++)for(const f of sides){
          d.box(x+j*2.272,20.47,f*7.955,.449,3.717,.456,red,wood);
          if(f===1)bracket(d,x+j*2.272,20.842,8.119,.712);
        }
        for(const t of sides){
          bracket(d,x+t*3.947,18.384,11.967,.803);
          d.put('finial',x+t*3.177,18.478,12.188,.343,.538,.344,bronze,brass,0,-t*PI*.5);
          d.box(x+t*5.783,7.543,9.382,.151,9.614,.398,bronze,brass,0,0,-.071);
          d.put('brocade',x+t*5.777,9.364,9.616,1.805,1.805,1,0x723d2b,6,0,PI/4,-.05);
        }
        d.put('brocade',x,19.09,13.597,9.53,.491,1,0x2a3f40,11);
        for(const h of [14.136,15.653,16.165])
          d.box(x,h,9.781,15.42,.117,.214,bronze,brass);
      });
      for(const t of sides)lantern(x+t*4.661,17.779,12.55,.884,1.057);
    }
    // The long shelf returns to grade at the end of the moat so the
    // through path past the pavilions connects to the outer towpath.
    box(mid,.526,11.272,192,1.063,8.839,0x45474f,111);
    box(mid,mingdeBank.level-.1055,11.43,192,.211,8.917,ash,16);
    for(let j=0;j<6;j++){
      const h=mingdeBank.level*(6-j)/7;
      box(s*(210+.48*j+.24),h*.5,12.441,.48,h,5.617,ash,stone);
    }
    near(s*210,12.441,d=>{
      for(let j=0;j<6;j++){
        const h=mingdeBank.level*(6-j)/7;
        d.box(s*(210+.48*j+.483),h-.036,12.441,.022,.051,5.598,slate,stone);
      }
    });
    for(let i=0;i<14;i++){
      const x=s*(28.322+i*13.039);
      box(x,1.438,15.571,1.073,1.53,1.36,slate,stone);
      box(x,2.129,15.57,1.257,.186,1.531,ash,stone);
      if(i<6&&i%3!==1){
        box(x,2.385,15.57,.81,.423,.879,bronze,brass);
        put('pole',x,2.925,15.57,.726,.81,.726,0xe5a75e,5);
        put('octRoof',x,3.479,15.57,1.489,.43,1.489,jade,brass);
      }
    }
  }
}

function mingdePortal(k){
  const {sides,put,box,beam,near,patch,eaves,bracket,lantern,wood,stone,brass,
    red,wine,dark,jade,bronze,gold,iron,slate,ash,lime,roof}=k;
  const {PI,cos,sin,abs}=Math;
  // An open central throat below a shallow observation gallery. The
  // returns of the ashlar piers stop short of the back street at -12.8.
  for(const s of sides){
    const x=15.9*s;
    put('mingdeScarp',x,0,.565,14.211,39.627,23.62,0x596277,111);
    box(s*9.771,13.128,-.14,1.745,26.213,21.692,0x51424a,111);
    for(const [h,w,t,D,c] of [[1.147,14.731,2.296,24.079,slate],
      [2.39,14.844,.271,24.362,ash],[36.208,13.441,.942,22.265,slate],
      [36.926,13.674,.594,22.63,iron],[37.312,13.791,.182,22.747,bronze],
      [38.633,14.172,2.247,22.97,dark],[39.736,14.98,.239,23.51,red]])
      box(x,h,.559,w,t,D,c,c===bronze?brass:stone);
    for(const f of sides){
      const a=f===1?0:PI,v=f===1?12.361:-10.61;
      const post=9.563*s;
      put('mingdeDais',post,.325,v,4.349,4.132,4.16,0xb8a898,111);
      for(const [y,w,h,c] of [[.559,4.571,.497,slate],[.929,4.44,.258,ash],[4.217,3.857,.34,wine],
        [4.41,3.923,.141,bronze],[4.691,3.557,.457,red],[5.044,3.661,.26,gold]]){
        box(post,y,v,w,h,w*.957,c,c===bronze||c===gold?brass:stone);
      }
      put('shaft',post,16.406,v,2.446,22.74,2.446,red,36);
      put('shaft',post,16.263,v-f*1.396,1.713,22.74,1.713,dark,wood);
      for(const [y,r,t,c] of [[5.49,2.893,.708,iron],[5.932,2.787,.267,bronze],
        [6.21,2.563,.324,wine],[22.839,2.524,.279,bronze],[23.528,2.615,1.053,jade],[24.178,2.726,.247,gold]])
        put('collar',post,y,v,r,t,r,c,c===wine?wood:brass);
      box(s*13.137,21.11,v-f*.852,1.143,32.334,1.662,dark,wood,a,0,-.038);
      box(s*20.762,20.26,v-f*1.062,.863,34.648,1.527,slate,stone,a,0,-.044);
      beam(s*11.499,18.72,v,s*6.183,25.07,v,1.379,red,wood);
      beam(s*9.924,17.796,v+f*.411,s*5.311,24.884,v+f*.411,.26,bronze,brass);
      near(post,v,d=>{
        bracket(d,post,24.449,v+f*.861,1.81,a);
        bracket(d,post,24.537,v-f*.707,1.369,a+PI);
        d.put('brocade',post,2.547,v+f*1.974,2.738,2.114,1,0xc6b19a,17,a,0,-.106);
        for(const t of sides){
          d.box(post+t*1.531,2.628,v+f*1.906,.145,2.73,.121,slate,stone,a,0,-.106);
          d.put('filet',post+t*1.169,4.697,v+1.716*f,.852,.323,.143,bronze,brass,a);
        }
        for(let j=0;j<16;j++){
          const A=PI*j/8;
          d.put('bead',post+1.367*sin(A),5.531,v+1.367*cos(A),.186,.204,.186,gold,brass,A);
        }
        for(let j=0;j<3;j++){
          const X=s*(9.39-1.206*j),h=20.247+j*1.611;
          d.box(X,h,v+f*.784,.804,.804,.273,gold,brass,a,PI/4);
          d.box(X,h,v+f*.916,.512,.512,.166,jade,wood,a,PI/4);
        }
      });
    }

    // Hanging streamers are sewn to a brass crosspiece, with a folded
    // reverse and a free lower edge. They clear the guard's windows.
    const pole=16.83*s;
    box(pole,32.119,13.081,5.943,.197,.211,bronze,brass);
    for(const f of sides){
      const X=pole+f*2.36;
      beam(X,33.947,11.307,X,32.119,13.081,.188,bronze,brass);
      box(X,32.269,12.31,.323,.288,2.357,wine,wood);
      put(f<0?'mingdeSash':'mingdeTail',pole+f*1.127,32.077,13.072,2.13,27.452,2.875,
        f===s?0x9f462e:0x8d382b,68);
    }
    lantern(12.39*s,21.01,14.826,1.414,5.643);
    for(const f of sides){
      const z=f*7.243;
      box(21.658*s,29.82,z,1.439,17.852,1.563,wine,wood);
      box(21.841*s,21.104,z,1.938,.681,1.936,bronze,brass);
      beam(21.719*s,30.614,z,26.443*s,38.911,z,1.16,wine,wood);
      near(x,z,d=>bracket(d,23.563*s,36.397,z,2.184,PI*.5*s));
    }
    for(const y of [18.729,19.095,35.247]){
      box(22.497*s,y,0,.353,.206,21.966,bronze,brass);
    }
  }

  // The central plaque is inset between the carrying beams. The upper
  // balcony, projecting gable and broad hipped roof have separate depths.
  box(0,32.989,.376,21.945,14.483,21.562,0x483335,wood);
  for(const f of sides){
    const z=f===1?13.172:-10.842,a=f>0?0:PI;
    for(const [y,w,t,b,c] of [[24.752,21.39,.743,2.249,jade],[25.318,22.38,.397,2.623,bronze],
      [25.738,23.669,.664,2.926,red],[28.113,24.496,.534,3.388,wine],
      [29.227,25.631,1.773,4.347,red]])
      box(0,y,z-f*.873,w,t,b,c,c===bronze?brass:wood);
    box(0,27.096,z-f*1.192,19.838,2.654,2.976,dark,wood);
    box(0,27.226,z+f*.699,10.841,3.034,.961,bronze,brass);
    box(0,27.226,z+f*1.178,10.657,2.853,.279,jade,wood);
    put('plaque',0,27.226,z+f*1.327,10.313,2.712,1,0xffffff,avenuePaint.south,a);
    for(const s of sides){
      box(7.226*s,26.771,z+f*.641,3.966,1.679,.612,jade,wood);
      near(s*6,z,d=>{
        d.put('brocade',s*7.273,26.772,z+f*.963,3.72,1.464,1,0xac7545,11,a);
        for(const h of [25.713,28.731])
          d.box(2.82*s,h,z+1.318*f,5.437,.116,.21,gold,brass);
      });
    }
    eaves(0,29.618,z-.893*f,29.446,12.13,4.786,1);
    put('mingdeSwag',0,29.114,z+f*4.789,13.949,3.27,1.456,0x975538,67,a);
    for(const s of sides)lantern(6.872*s,26.174,z+4.114*f,1.132,2.372);
    const edge=z+f*1.276;
    box(0,34.186,z-f*2.513,20.751,1.209,10.038,dark,wood);
    box(0,34.719,z-f*2.512,21.624,.297,10.462,red,wood);
    box(0,37.675,z-2.71*f,19.84,5.689,4.991,dark,wood);
    box(0,37.323,z-.194*f,18.314,3.238,.243,0xe0a36b,2);
    for(const side of sides)box(8.967*side,37.876,edge-f*.651,.619,6.11,.868,red,wood);
    for(const y of [35.19,36.037])box(0,y,edge,20.013,.168,.216,y>36?bronze:wine,wood);
    near(0,z,d=>{
      for(let i=-8;i<=8;i++){
        d.box(i*1.218,35.486,edge,.149,1.217,.194,red,wood);
        if(!(i%2)){
          d.box(i*1.125,37.597,z+.341*f,.494,5.398,.559,wine,wood);
          bracket(d,i*1.124,38.199,z+.674*f,1.11,a);
          d.put('bead',i*1.218,36.232,edge,.224,.336,.224,gold,brass);
        }
      }
      for(let i=-4;i<=4;i++){
        if(!i||Math.abs(i)===3)continue;
        bracket(d,i*2.361,27.742,z+1.605*f,.859,a);
      }
    });
    mingdeGable(k,z,f);
  }
  // A shadowed walk beneath the upper hip. In silhouette the two eaves
  // read as a long, low pair, carried by an array of exposed cantilevers.
  box(0,40.418,0,46.831,1.532,22.656,dark,wood);
  for(const f of sides){
    for(let j=-5;j<=5;j++){
      const x=j*4.223;
      if(abs(j)<3)continue;
      box(x,38.102,10.969*f,1.028,4.134,1.373,red,wood);
      beam(x,35.272,10.22*f,x,40.381,15.421*f,.732,wine,wood);
      near(x,11*f,d=>bracket(d,x,37.152,11.784*f,1.784,f===1?0:PI));
    }
  }
  eaves(0,41.383,0,72.826,37.591,8.573,2);
  box(0,48.247,0,33.489,5.727,17.313,wine,wood);
  box(0,49.491,0,33.502,2.354,17.32,0xd5975d,2);
  for(const f of sides){
    box(0,50.818,f*8.88,36.572,.616,1.237,dark,wood);
    for(let j=-5;j<=5;j++)box(j*3.283,49.124,8.867*f,.824,4.192,.736,red,wood);
  }
  eaves(0,51.314,.093,47.456,26.78,7.837,2);
  for(const s of sides)put('finial',s*13.954,60.03,.094,1.127,2.35,1.091,bronze,brass);
}

function mingdeGable(k,z,f){
  const {put,box,beam,near,patch,sides,wine,bronze,dark,wood,brass,gold,roof}=k;
  const a=f>0?0:Math.PI;
  if(f===1){
    patch('mingdeGableTiles',28,6,(u,v)=>{
      const d=Math.abs(2*u-1);
      return [u-.5,1-1.47*d+.47*d*d+v**4*.046*(.6+d),v-.5,u,v];
    });
  }
  for(const tier of [0,1]){
    const w=tier?25.181:18.64,h=tier?4.772:3.896;
    const y=40.413+3.069*tier,front=z+f*(6.029-1.351*tier);
    put('mingdeGableTiles',0,y,front-6*f,w,h,12,roof,3,a);
    for(const s of sides){
      const at=(t,lift=0,r=0)=>[s*w*.5*t,y+h*(1.0276-1.424*t+.47*t*t)+lift,front+r*f];
      for(let j=0;j<5;j++){
        beam(...at(j*.2,-.494),...at((j+1)*.2,-.494),.971,wine,wood);
        beam(...at(j*.2,-.061,.406),...at((j+1)*.2,-.061,.406),.179,bronze,brass);
      }
      near(0,z,d=>{
        for(let j=0;j<21;j++){
          const u=(j+.5)/21;
          d.put('bead',...at(u,-.49,.494),.141,.138,.123,gold,brass);
          d.box(...at(u,-.986,-1.623),.253,.213,3.296,dark,wood);
        }
        for(let j=1;j<12;j++){
          const t=j/12,D=h*(1-1.47*t+.47*t*t);
          d.box(s*w*.5*t,y-.869+.5*D,front-1.897*f,.894*w/24,D+.188,.37,wine,wood);
        }
      });
    }
    box(0,y-.476,front-3.582*f,w*.947,.941,5.664,dark,wood);
    box(0,y+h+.175,front-5.972*f,.483,.49,12.617,bronze,brass);
    put('finial',0,y+h+.483,front+.223*f,.819,1.376,.891,gold,brass);
  }
}
