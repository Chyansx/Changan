// The covered row has two timber supports on stone feet. Keep the roof
// high enough to walk beneath, including the opening opposite each lane.
function marketAwning(work,x,z,s,colour){
  const {put,box,near,timber,wood,stone,brass}=work;
  const r=x-9.4*s,a=Math.PI*.5;
  put('tile',r,4.86,z,18.8,2.2,5.1,colour,3,a);
  box(r,4.704,z,4.37,.338,17.26,timber,wood);
  box(r-s*1.91,4.364,z,.454,.512,17.27,0x612526,wood);
  box(r-s*1.904,4.087,z,.485,.082,17.31,0xb27e49,brass);
  for(const t of work.sides){
    const u=r-s*1.882,v=z+t*7.52;
    box(u,2.291,v,.341,4.246,.34,0x64302a,wood);
    box(u,.211,v,.552,.444,.558,0x776463,stone);
    near(u,v,d=>{
      for(const y of [.497,3.782])d.box(u,y,v,.42,.116,.417,0xb67c46,brass);
      d.beam(u,3.451,v,u,4.383,v-1.15*t,.18,timber,wood);
      passageLantern(d,u,3.431,v-2.329*t,.719,0xffaa58,0x815134);
      d.box(u,4.035,v-2.329*t,.076,.182,.076,0x815134,brass);
    });
  }
  // Use the same seeded goods, fabric and hanging signs as the shops
  // along the adjoining streets. All stock stays behind the posts.
  near(r,z,d=>{
    const angle=-s*a,seed=Math.abs(13*x+331*z);
    const at=(u,y,l)=>[x-s*(7.154+l),y,z+s*u];
    const bar=(u,y,l,w,h,b,c,m=wood,rz=0,rx=0)=>d.box(...at(u,y,l),w,h,b,c,m,angle,rz,rx);
    const lantern=(u,y,l,w,c)=>{
      passageLantern(d,...at(u,y,l),w,c,0xa37643);
      bar(u,y+.487,l,.053,.314,.053,0xa37643,brass);
    };
    furnishCityShop(d,{at,bar,angle,wall:14.69,half:1.29,eave:4.4,y:0,limit:3.416,rand:d.random(seed),seed,lantern});
    for(let j=-12;j<=12;j++)bar(.696*j,4.681,2.467,.141,.169,4.94,timber);
  });
}

// The lantern tower and the two pagodas keep their skyline and outside
// footprints. Steps, rail openings and side passages are permanent. Only
// the small joints in the paving and eaves are built with the nearby cells.
function buildMarketCourt(work){
  const {box,level,put,near,beam,sides,building,bankStair,stone,wood,brass,jade,light,amber,halo}=work;
  const {gilt,bronze,ash,slate,lacquer,blue,beamEnd,rail,courtGallery}=waterfrontJoinery(work);
  const {x,z,rim,toe,height:h}=lanternMarket;
  const {cos,sin,PI}=Math,turn=PI/2;
  const polar=(t,r)=>[x+r*sin(t),z+r*cos(t)];
  for(const s of sides){
    const u=x+s*48;
    courtGallery(u,-50,u,27,0,5.41,{gaps:[[-1,38,5.27],[1,38,5.27]]});
  }
  // Leave the four stair axes free. The tall outer lamps flank each
  // landing instead of standing between the last tread and the pillar.
  for(const [r,y,d,c,m] of [[26,1.68,1.75,slate,stone],[26.13,.376,.253,ash,stone],
      [26.17,1.686,.235,ash,stone],[24,1.95,.42,bronze,brass],[23,h,1.51,0x746761,stone],
      [23.045,3.238,.167,blue,stone],[23.079,3.112,.069,gilt,brass]]){
    put('roundCourt',x,y-d*.5,z,r*2,d,r*2,c,m);
  }
  for(let i=0;i<4;i++){
    const a=i*turn;
    bankStair(...polar(a,toe),...polar(a,rim),0,h+.014,9.54,18);
    for(let j=1;j<7;j++){
      const b=a+j*PI/16;
      const [u,v]=polar(b,22.403),[U,V]=polar(b+PI/16,22.403);
      rail(u,h,v,U,h,V,2,j>1);
    }
    for(const s of sides){
      const [u,v]=polar(a+s*.246,21.46);
      for(const [b,w,d,c,m] of [[0,1.16,.32,slate,stone],[.32,.922,.201,ash,stone],
          [.521,.54,4.467,beamEnd,wood],[4.976,.773,.193,bronze,brass]])
        level(u,h+b,v,w,d,w,c,m,a);
      passageLantern(work,u,h+6.11,v,1.192,0xffc275,bronze);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4,[X,Z]=polar(a,17);
    level(X,h,Z,1.76,19.6,1.79,lacquer,wood,a);
    for(const [y,w,d,c,m] of [[0,2.61,.345,slate,stone],[.346,2.423,.263,ash,stone],
        [.603,2.108,.369,blue,stone],[.94,2.02,.107,bronze,brass],
        [9.951,1.959,.19,bronze,brass],[10.159,2.531,.341,blue,wood],[10.5,3.833,.344,beamEnd,wood]])
      level(X,h+y,Z,w,d,w,c,m,a);
    box(X,17.63,Z,3.89,7.11,3.84,light,2,a);
    put('tile',X,21.31,Z,15,4.31,10.4,jade,3,a);
    beam(X,22,Z,x,36,z,1.08,gilt,brass);
    near(X,Z,d=>{
      for(const s of sides)for(const t of sides){
        const at=(r,y)=>[X+(s*cos(a)+t*sin(a))*r,y,Z+(-s*sin(a)+t*cos(a))*r];
        d.box(...at(.863,h+5.646),.092,9.226,.092,beamEnd,wood,a);
        d.box(...at(1.921,17.63),.166,7.284,.166,lacquer,wood,a);
        d.beam(...at(.82,11.39),...at(1.845,13.726),.226,beamEnd,wood);
      }
      for(const [y,w,k,c,m] of [[4.648,1.852,.073,bronze,brass],[8.49,1.891,.151,beamEnd,wood],
          [8.602,1.924,.053,gilt,brass],[14.385,4.047,.09,bronze,brass],
          [20.826,4.068,.17,bronze,brass],[21.192,4.51,.357,blue,wood]])
        d.box(X,y,Z,w,k,w,c,m,a);
    });
  }
  // Laid in thirty-two radial bays. The narrow inset strips meet on
  // each mitre, following the actual polygon of the circular terrace.
  near(x,z,d=>{
    for(let j=0;j<32;j++){
      const a=j*PI/16,b=a+PI/32;
      function slab(t,r,y,w,k,l,c,m){
        const [u,v]=polar(t,r);d.box(u,y,v,w,k,l,c,m,t);
      }
      slab(a,17.389,h+.002,.028,.013,10.92,slate,stone);
      for(const r of [13.4,15,16.5,17.97,19.625,21.201,22.31]){
        const D=2*r*Math.tan(PI/32);
        slab(b,r,h+.002,D,.012,.033,slate,stone);
        if(r===19.625||r===21.201)slab(b,r+.073,h+.006,D,.013,.042,bronze,brass);
      }
      slab(a,20.437,h+.011,.48,.021,.324,blue,stone);
      slab(a,20.437,h+.023,.255,.019,.143,gilt,brass);
      slab(a,25.94,.962,.679,1.109,.514,slate,stone);
    }
  });
  building(x,h,z,24,22,4,0,jade,lacquer,light,5.84);
  put('ember',x,39,z,9.71,19,9.71,amber,1);
  for(let j=0;j<6;j++)work.ring(x,39,z,9.41,gilt,brass,j*PI/6);
  halo(x,39,z,36,0xffad44);
}

function buildPagodaCourt(work,x,z,floors){
  const {box,level,bankStair,sides,stone,wood,brass,near,jade}=work;
  const {light,rail,courtGallery,gilt,bronze,blue,ash,slate,beamEnd}=waterfrontJoinery(work);
  const {PI,sin,cos}=Math,h=3.82,trim=floors===8?blue:0x6a2922;
  // A narrow brass fillet traces the ashlar below the stone tread.
  for(const [w,b,d,c,m] of [[68,-.04,3.13,slate,stone],[68.42,.028,.453,ash,stone],
      [68.62,3.072,.54,trim,stone],[68.847,3.436,.081,gilt,brass],[69,3.561,.259,0x82736c,stone]])
    level(x,b,z,w,d,w-1,c,m);
  for(const s of sides){
    bankStair(x,z+s*46.62,x,z+s*34,0,h,19,20);
    rail(x+s*33.87,h,z-33.27,x+s*33.87,h,z+33.27,22);
    for(const t of sides){
      rail(x+s*33.87,h,z+t*33.27,x+s*9.193,h,z+t*33.27,8,true);
      for(const [u,v,b] of [[9.193,33.27,h],[33.87,33.27,h],[9.193,46.64,0]])
        light(x+s*u,b+(v>34?2.32:1.768),z+t*v);
      // The last bay meets a closed wing. Its side door opens onto
      // the street that wraps around the corner of the compound.
      courtGallery(x+s*28,z+t*51,x+s*60.91,z+t*51,0,5.8,
        {gaps:[[s*t,25,5.432]],end:false});
    }
    courtGallery(x+s*92,z-44,x+s*92,z+44,0,7.6,
      {start:false,end:false,gaps:[[-s,10,5.432],[-s,78,5.432]],roof:jade});
  }
  // Square paving follows the column grid, with a separate border at
  // the stairheads. The eave brackets sit under the original tile roofs.
  for(let side=0;side<4;side++){
    const a=PI*.5*side,c=cos(a),s=sin(a);
    const at=(u,y,r)=>[x+c*u+s*r,h+y,z-s*u+c*r];
    const [X,,Z]=at(0,0,23);
    near(X,Z,d=>{
      const bar=(u,y,r,w,k,l,col,m=wood)=>d.box(...at(u,y,r),w,k,l,col,m,a);
      for(let i=0;i<12;i++){
        const r=16.5+1.478*i;
        bar(0,.003,r,2*r,.011,.031,slate,stone);
        for(const t of sides)bar(t*r,.003,r,.11,.012,.11,bronze,brass);
      }
      for(let j=-15;j<=15;j++){
        const u=j*2.12,r=Math.max(16.3,Math.abs(u));
        bar(u,.002,(33.81+r)*.5,.031,.011,33.81-r,slate,stone);
      }
      for(const [r,w,k,col,m] of [[17.39,.36,.007,trim,stone],[17.62,.035,.011,bronze,brass],
          [31.09,.042,.009,bronze,brass],[31.41,.435,.008,trim,stone],[31.732,.049,.009,ash,stone]])
        bar(0,k,r,2*r,.018,w,col,m);
      bar(0,.219,15.981,32.55,.488,.611,slate,stone);
      bar(0,.556,16.056,32.24,.188,.415,ash,stone);
      bar(0,1.012,15.976,32.36,.223,.268,beamEnd);
      bar(0,1.155,16.063,32.26,.061,.169,bronze,brass);
      bar(0,4.74,15.994,32.42,.276,.27,trim);
      bar(0,5.63,20.045,40.19,.145,.23,trim);
      for(let j=-4;j<=4;j++){
        const u=j*3.964;
        bar(u,2.784,16.017,.424,4.641,.463,beamEnd);
        for(const [y,k,w,col,m] of [[.717,.25,.588,slate,stone],[.911,.108,.608,bronze,brass],
            [4.212,.114,.63,bronze,brass],[4.387,.203,.951,trim,wood],[4.59,.137,1.352,beamEnd,wood],
            [4.793,.197,1.792,trim,wood]])bar(u,y,16.235,w,k,w*.655,col,m);
        bar(u,5.179,18.06,.319,.456,4.55,beamEnd);
        d.beam(...at(u,3.925,16.067),...at(u,5.162,18.905),.199,trim,wood);
        if(Math.abs(j)%2)passageLantern(d,...at(u,4.365,19.334),.707,0xffbc6a,bronze);
      }
      for(let j=-34;j<=34;j++)bar(j*.594,5.921,21.18,.226,.213,2.63,beamEnd);
    });
  }
}
