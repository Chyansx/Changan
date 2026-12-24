// The southern chord of the stone island is the exact edge of the bridge.
// Neither deck extends over the other. The pool is a real open annulus.
function taijiForecourt(work){
  const {T,geo,put,box,mat:m,sides,surfaceGeometry}=work,b=taijiPaint,c=taijiCourt;
  const {sin,cos,PI,asin,sqrt}=Math;
  const {island:r,bank:z,level:y,basin:R,passage:w,throat,landing}=c;
  const {steps,rect,sweep,mount}=taijiMouldings(work,'tjLake');
  const top=asin(w/r),lip=asin(w/R),stop=PI-asin(19.768/r);
  const arc=(a,b,n)=>steps(n,t=>a+(b-a)*t);
  const disk=arc(top,2*PI-top,256);
  const rail=arc(top-.003,stop,80),rim=arc(lip-.003,PI-asin(21.54/R),96);
  const loc=(radius,t,h=0)=>[radius*sin(t),y+h,z+radius*cos(t)];
  const drain=c.water-y;
  const xyz=[0,0,0],uv=[.5,.5],idx=[];
  for(const [i,t] of disk.entries()){
    const X=sin(t),Z=cos(t);
    xyz.push(r*X,0,r*Z);uv.push(.5+.5*X,.5+.5*Z);
    if(i>0)idx.push(0,i,i+1);
  }
  idx.push(0,disk.length,1);
  geo.tjLakeCourt=surfaceGeometry(xyz,uv,idx);
  put('tjLakeCourt',0,y,z,1,1,1,0x84292d,m.porphyry);
  // A continuous drum below the colour paving. Trim its southern face
  // under the decking, allowing the ring of water to remain visible.
  sweep('Drum',[[r-2.197,-5.924],[r-.362,-2.678],[r+.033,-.473],[r+.033,-.313],
    [r-.031,-.299],[r-.031,-.027],[r,0],[r-.462,-.002],[r-2.197,-.372]],disk,
    (t,u,v)=>loc(u,t,v));
  mount('Drum',0x746966,m.ashlar);
  const radius=R+1.528;
  geo.tjLakeBowl=new T.CylinderGeometry(radius,radius-3.1,4.23,152);
  put('tjLakeBowl',0,y-4.348,z,1,1,1,b.pine,m.wallBlue);
  put('drum',0,y-8.144,z,2*(R-1.42),3.612,2*(R-1.42),0x6a6865,m.ashlar);
  // Each rail terminates in a return at the bridge. The north ends
  // disappear under the wing walls, keeping the foot of the stair clear.
  function courses(path,outer,profile){
    for(const [name,section,col,kind] of profile){
      for(const s of sides)sweep(name,section,s===1?path:path.slice().reverse(),(t,x,h)=>
        loc((outer?R:r)+x,s*t,h));
      mount(name,col,kind);
    }
  }
  courses(rail,false,[
    ['Curb',[[-.877,-.054],[.096,-.054],[.096,.034],[.053,.091],[-.83,.091],[-.877,.035]],0xbeb3a2,m.stoneWhite],
    ['Base',[[-.561,.077],[.042,.077],[.077,.104],[.077,.218],[.004,.263],[-.478,.263],[-.565,.208]],0x434b50,m.ashlar],
    ['Lip',[[-.572,.143],[.074,.143],[.087,.171],[.07,.2],[-.572,.2]],b.brass,m.bronze],
    ['Band',[[-.457,.246],[-.034,.246],[-.034,.436],[-.09,.506],[-.394,.506],[-.457,.462]],0x39464d,m.iron],
    ['Cap',[[-.49,.472],[-.016,.472],[.012,.536],[-.002,.569],[-.041,.609],[-.418,.609],
      [-.491,.556]],0x989d99,m.stoneWhite],
    ['Run',[[-.348,.604],[-.139,.604],[-.152,.619],[-.332,.619]],b.leaf,m.inlay],
    ['Waterline',[[-.04,drain-.19],[.128,drain-.048],[.146,-.239],[.024,-.168],[-.056,-.168]],0x315553,m.celadon],
    ['Reed',[[.006,-.186],[.151,-.241],[.157,-.206],[.039,-.149],[.006,-.153]],b.brass,m.bronze]
  ]);
  courses(rim,true,[
    ['Wall',[[-.15,-3.137],[1.121,-3.137],[1.229,-1.632],[1.229,.897],[.002,.897],
      [-.088,.043],[-.088,drain]],b.oxide,m.lacquer],
    ['PoolEdge',[[-.218,drain-.31],[.248,drain-.31],[.248,.122],[-.149,.122],[-.236,.026]],0xb4b6b2,m.stoneWhite],
    ['Tile',[[-.154,.821],[1.357,.821],[1.357,.936],[1.217,1.017],[-.024,1.017],[-.134,.987]],b.ink,m.glaze],
    ['Wire',[[-.091,.647],[.14,.647],[.14,.707],[-.091,.707]],b.ochre,m.burnished],
    ['Bank',[[-.031,1.001],[1.251,1.001],[1.233,1.074],[1.166,1.133],[.041,1.133],
      [-.053,1.097]],0xb0b9ba,m.stoneWhite]
  ]);
  // Complete the hidden northern arc below the tile-crowned walls, which
  // are narrower than the basin here. No full circular wall across the bridge.
  const cut=rim.at(-1),north=arc(cut,2*PI-cut,60);
  sweep('Abutment',[[-.131,-2.51],[1.303,-2.51],[1.303,.481],[-.131,.481]],north,
    (t,u,v)=>loc(R+u,t,v));
  mount('Abutment',b.umber,m.ashlar);

  // The deck continues the gilded joints through the opening. The parallel
  // cheek walls form shallow arches with a real soffit above water level.
  const dist=landing-throat,mid=(landing+throat)*.5;
  box(0,y-.103,mid,2*w,.206,dist,0x7d282c,m.porphyry);
  box(0,y-.25,mid,2*w+.104,.105,dist,0x3c4651,m.iron);
  const band=steps(36,t=>t);
  for(const s of sides){
    const skew=s===1?band.slice().reverse():band;
    const edge=(name,profile)=>sweep(name,profile,skew,(t,u,v)=>[
      s*(w+u+.268*(1-t)**7),y+v,throat+dist*t]);
    // For z increasing at negative x the outward direction is reversed.
    edge('CurbStone',[[-.811,-.162],[.077,-.162],[.161,-.029],[.098,.089],[-.713,.089],[-.814,.021]]);
    edge('Return',[[-.621,.082],[.112,.082],[.169,.151],[.086,.272],[-.015,.272],
      [-.041,.649],[-.46,.649],[-.518,.291],[-.65,.239]]);
    edge('DeckGilt',[[-.564,.257],[.093,.257],[.117,.287],[-.564,.317]]);
    edge('Handrail',[[-.609,.593],[.031,.593],[.086,.647],[.079,.717],[-.003,.772],
      [-.533,.772],[-.611,.697]]);
    edge('Banding',[[-.433,.758],[-.314,.758],[-.314,.784],[-.433,.784]]);
    const span=c.bank+sqrt(R*R-w*w)-throat;
    for(const x of [1.961,w-.282]){
      sweep('Arch',rect(.336,.188,.052),skew,(t,u,v)=>[
        s*(x+u),y-.345-.946*(2*t-1)**2+v,throat+span*t]);
      box(s*x,y-1.594,landing-(dist-span)/2,.844,2.594,dist-span,b.stone,m.ashlar);
    }
    const l=dist-span;
    box(s*(w-.629),y-1.546,landing-l*.5,1.236,2.58,l,b.oxide,m.lacquer);
    for(let i=0;i<5;i++){
      const dz=throat+i*dist/4,px=s*(w-.268+.263*(1-i/4)**7);
      taijiBaluster(work,px,y,dz,0,1.064);
    }
  }
  for(const [name,tint,kind]of [['CurbStone',0xc7c5b9,m.stoneWhite],['Return',0x394b54,m.wallBlue],
    ['DeckGilt',b.brass,m.bronze],['Handrail',0x839396,m.stoneWhite],['Banding',b.ochre,m.burnished],
    ['Arch',0x7b5842,m.bronze]])mount(name,tint,kind);

  const gargoyle=courtCasting(work,'tjLakeSpout');
  gargoyle.pair([[.146,.089,-.201,.049,.048],[.118,.128,.018,.063,.071],
    [.091,.137,.133,.043,.039],[.072,.053,.364,.019,.013]],b.brass,m.bronze,[],3);
  gargoyle.pair([[.068,.022,.001,.024,.021],[.129,-.014,.131,.037,.019],
    [.151,-.012,.26,.02,.018],[.107,.018,.341,.007,.006]],b.leaf,m.gilt,[],3);
  for(const s of sides){
    for(let i=1;i<=13;i++){
      const t=s*(top+(stop-top)*i/13);
      const [x,,a]=loc(r-.239,t);
      taijiBaluster(work,x,y,a,t,.86);
      const angle=t-s*(stop-top)/26;
      const stone=courtBay(work,sin(angle)*r,z+cos(angle)*r,angle);
      for(const u of [-.833,.833]){
        stone.lay('plate',u,y+.363,-.457,.193,.18,.048,b.ochre,m.gilt,PI/4);
        stone.lay('shield',u,y+.363,-.482,.136,.14,.074,b.patina,m.celadon);
      }
      stone.lay('rail',0,y+.363,-.467,1.528,.04,.034,b.brass,m.bronze);
      if(i%2!==0){
        const spout=courtBay(work,r*sin(t),z+r*cos(t),t);
        spout.lay('plate',0,y-.139,.11,.43,.34,.298,b.ink,m.iron);
        spout.lay('cap',0,y-.197,.276,.297,.318,.183,b.brass,m.bronze,0,PI/2);
        spout.lay('boss',0,y-.197,.437,.131,.129,1,0x171f23,m.iron);
        for(const a of sides)spout.lay('bead',a*.087,y-.071,.303,.065,.067,.067,b.jade,m.celadon);
        gargoyle.finish(...spout.at(0,y-.139,.148),t);
      }
    }
    for(let i=1;i<20;i++){
      const t=s*(lip+(cut-lip)*i/20);
      const [x,,a]=loc(R+.477,t);
      put('plate',x,y+.428,a,1.037,1.47,1.261,b.oxide,m.lacquer,t);
      put('plate',x,y+1.191,a,1.254,.149,1.437,b.pine,m.glaze,t);
      put('plate',x,y+1.287,a,.904,.103,1.108,b.brass,m.bronze,t);
    }
  }
  taijiLakeLanterns(work);
}

function taijiBaluster(work,x,y,z,yaw,scale){
  const {lay}=courtBay(work,x,z,yaw),b=taijiPaint,m=work.mat;
  if(!work.geo.tjParapetStone){
    // A shallow cabochon recessed into a bronze bezel. Keep its
    // equator and the lip tangent even on the smaller water posts.
    work.turned('tjParapetStone',[[.097,-.023],[.118,-.009],[.119,.002],[.112,.028],
      [.096,.047],[.076,.061],[.046,.073],[.016,.079],[.001,.0796]],16);
    work.turned('tjParapetLip',[[.113,-.034],[.144,-.019],[.142,-.007],[.133,-.004],
      [.137,.004],[.128,.012],[.114,.013],[.106,.002]],16);
  }
  function set(shape,dh,w,h,d,col,kind,turn=0){
    lay(shape,0,y+dh*scale,0,w*scale,h*scale,d*scale,col,kind,turn);
  }
  set('plate',.166,.829,.348,.827,0x5d6260,m.ashlar);
  set('plate',.346,.741,.092,.742,b.ochre,m.bronze);
  set('stile',.612,.496,.529,.501,0x374850,m.iron);
  set('plate',.84,.666,.119,.659,b.brass,m.bronze);
  set('plate',.925,.596,.116,.592,0x888f8e,m.stoneWhite);
  set('plate',1.033,.509,.143,.511,0x566268,m.ashlar);
  set('plate',1.098,.377,.039,.384,b.ochre,m.burnished);
  set('cap',1.168,.339,.136,.337,b.ink,m.glaze);
  set('tjParapetLip',1.239,1,1,1,b.ochre,m.burnished);
  set('tjParapetStone',1.239,1,1,1,0x448577,m.celadon);
  for(const f of work.sides){
    lay('plate',0,y+.61*scale,f*.261*scale,.188*scale,.184*scale,.037*scale,b.ochre,m.gilt,.7854);
    lay('shield',0,y+.61*scale,f*.288*scale,.124*scale,.141*scale,.054*scale,b.verdigris,m.celadon);
  }
}

function taijiLakeLanterns(work){
  const {PI,sin,cos}=Math;
  const {mat:m,turned,put,sides}=work,c=taijiCourt,b=taijiPaint;
  turned('tjLakeFoot',[[.35,.007],[.431,.034],[.449,.102],[.431,.164],[.357,.176],
    [.333,.246],[.214,.358],[.224,.418],[.329,.453],[.317,.484],[.083,.485]],16);
  turned('tjLakeLanternCap',[[.162,-.061],[.312,-.033],[.438,-.07],[.444,-.012],
    [.388,.028],[.279,.044],[.164,.106],[.116,.201],[.043,.238],[.014,.268]],32);
  turned('tjLakeLanternEave',[[.422,-.066],[.444,-.064],[.451,-.054],[.451,-.042],
    [.447,-.032],[.439,-.031]],32);
  turned('tjLakeLanternNeck',[[.056,.191],[.104,.188],[.129,.194],[.13,.206],
    [.087,.222],[.082,.236],[.093,.243],[.09,.253],[.045,.257]],20);
  for(const [x,z]of c.lights)for(const s of sides){
    const a=PI*.25;
    const {lay}=courtBay(work,s*x,z,a);
    const y=c.level;
    lay('plate',0,y+.064,0,.941,.137,.949,b.stone,m.ashlar);
    lay('tjLakeFoot',0,y+.118,0,1,1,1,0x453e3b,m.bronze);
    lay('pole',0,y+.298,0,.767,.034,.767,b.ochre,m.gilt);
    lay('pole',0,y+.609,0,.649,.073,.649,b.brass,m.bronze);
    lay('pole',0,y+.803,0,.487,.348,.487,0xffd393,m.lamp);
    for(let j=0;j<8;j++){
      const k=j*PI/4;
      lay('pin',.249*sin(k),y+.799,.249*cos(k),.035,.379,.035,b.ink,m.iron);
    }
    lay('tjLakeLanternCap',0,y+.989,0,1,1,1,b.ink,m.glaze);
    lay('tjLakeLanternEave',0,y+.989,0,1,1,1,b.brass,m.bronze);
    lay('tjLakeLanternNeck',0,y+.989,0,1,1,1,b.ochre,m.burnished);
    lay('pole',0,y+.961,0,.692,.033,.692,b.ochre,m.inlay);
    put('orb',s*x,y+1.292,z,.117,.138,.117,b.leaf,m.gilt);
  }
}
