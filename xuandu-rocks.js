// Natural forms share a small set of colour batches, split by location so
// the mountain behind the residence can be culled from the lower court.
function xuanduLandscape(work,prefix){
  const palette=new Map();
  function bed(region,kind,colour,both=false){
    const id=prefix+region+'_'+kind+'_'+colour.toString(16);
    if(!palette.has(id))palette.set(id,{xyz:[],uv:[],faces:[],colour,kind,both});
    return palette.get(id);
  }
  function finish(){
    for(const [id,{xyz,uv,faces,colour,kind,both}] of palette){
      if(!faces.length)continue;
      work.geo[id]=work.surfaceGeometry(xyz,uv,faces);
      if(both)work.sheets.add(id);
      work.put(id,0,0,0,1,1,1,colour,kind);
    }
    palette.clear();
  }
  return {bed,finish};
}

function xuanduBoulders(work){
  const {sin,cos,PI,abs,floor,min,max}=Math,{mat}=work;
  const {bed,finish}=xuanduLandscape(work,'xtSchist');
  const rand=xuanduRandom(2475745),{lower,upper}=xuanduLand;
  const stone=[0x626961,0x6b7169,0x505c59,0x74796b],slate=[0x555d5a,0x5e6968,0x6b756d];
  const pick=a=>a[floor(rand()*a.length)],vary=()=>rand()-.5;
  // The bands denote elevation, width and horizontal displacement. A single
  // fold bends the ribs all the way from the talus to the broken summit.
  const spur=[[-.09,.94,0],[.047,1,.02],[.217,.926,.043],[.297,.83,.074],
    [.323,.89,.112],[.52,.743,.187],[.669,.723,.222],[.782,.63,.259],
    [.824,.544,.302],[.856,.52,.33],[.939,.382,.377],[.982,.226,.409],[1,.092,.42]];
  const shelf=[[-.16,.885,0],[.091,1,.015],[.428,.875,.059],[.472,.97,.036],
    [.766,.951,.086],[.882,.781,.131],[.964,.564,.201],[1,.278,.267]];
  const block=[[-.197,.765,0],[.099,1,.04],[.62,.92,.094],[.911,.653,.18],[1,.308,.24]];
  const chip=[[-.32,.863,0],[.307,1,.047],[.912,.693,.173],[1,.286,.227]];
  // Fit each entire peak, including its back face, *before* it joins a
  // material batch. Clipping the combined surface left peaks hanging
  // over the road with no rock below them. Retain the original skyline.
  function summit(xyz,start,x,z){
    const [west,north,east]=xuanduPlan.bounds;
    let a=Infinity,b=Infinity,A=-Infinity,B=-Infinity;
    for(let k=start;k<xyz.length;k+=3){
      a=min(a,xyz[k]);A=max(A,xyz[k]);
      b=min(b,xyz[k+2]);B=max(B,xyz[k+2]);
    }
    const edge=.913+.465*sin(.73*x)+.324*cos(.54*z);
    const left=min(east-3,max(a,west+edge)),right=max(left+1,min(A,east-edge));
    const back=max(b,north+edge),front=max(B,back+3.22+.62*edge);
    const sw=(right-left)/(A-a),sd=(front-back)/(B-b);
    for(let k=start;k<xyz.length;k+=3){
      xyz[k]=left+(xyz[k]-a)*sw;
      xyz[k+2]=back+(xyz[k+2]-b)*sd;
    }
  }
  function mass(region,x,y,z,w,h,d,angle,tilt,profile=block,colour=pick(stone),n=10,lean=.43){
    const {xyz,uv,faces}=bed(region,mat.rock,colour);
    const offset=xyz.length/3,c=cos(angle),s=sin(angle);
    const vertical=profile===spur,slope=vertical?.081:tilt;
    const seed=rand()*2*PI,F=vary()*.27,phase=rand()*5.667;
    const ribs=Array.from({length:n},(_,j)=>{
      const a=2*PI*(j+vary()*.31)/n;
      const r=1+.111*sin(a*3+seed)+.063*cos(5*a-seed)+.137*vary();
      return [a,r,.038*vary(),vary()*.025];
    });
    const polygon=t=>Math.sign(t)*abs(t)**(vertical?.88:.721);
    for(let i=0;i<profile.length;i++){
      const [level,width,drift]=profile[i];
      const twist=F*level+.082*sin(level*5.7+phase);
      for(let j=0;j<n;j++){
        const [a,r,skew,bend]=ribs[j];
        const beta=a+twist+bend*i*.55;
        const scale=width*(r+.048*vary()+skew*sin(level*16.628));
        const u=scale*polygon(cos(beta)),v=scale*polygon(sin(beta));
        const dx=(u+drift*lean)*w,dz=(v+drift*F)*d;
        const Y=level+slope*(u+.29*v)+(.018*vary()+skew)*width+.013*sin(seed+a*4.3);
        xyz.push(x+c*dx+s*dz,y+h*Y,z-s*dx+c*dz);
        uv.push(a*w,Y*h);
        if(i){
          const k=offset+i*n+j,l=offset+i*n+(j+1)%n;
          faces.push(k-n,k,l,k-n,l,l-n);
        }
      }
    }
    if(region==='Summit')summit(xyz,offset*3,x,z);
    // Centre fans preserve the individual rock's irregular plan at both ends.
    for(const top of [false,true]){
      const k=top?offset+(profile.length-1)*n:offset,mid=xyz.length/3;
      let X=0,Y=0,Z=0;
      for(let j=k*3;j<(k+n)*3;j+=3){X+=xyz[j];Y+=xyz[j+1];Z+=xyz[j+2]}
      xyz.push(X/n,Y/n+(top?.009:-.013)*h,Z/n);uv.push(0,top?h:0);
      for(let j=0;j<n;j++){
        const a=k+j,b=k+(j+1)%n;
        if(top)faces.push(mid,b,a);
        else faces.push(mid,a,b);
      }
    }
  }
  // Read the skyline from west to east. The two main summits have separate
  // shoulders, with the carved face standing in front of the central one.
  const ranges=[
    [-93,-99,13,25,12,.4,.82],[-83,-104,15,33,14,-.16,.97],
    [-73,-105,15,26,13,.42,.48],[-64,-109,8,16,9,.024,.85],
    [-56,-113,17,18,12,-.26,1.44],[-45,-115,12,25,15,.247,1.25],
    [-36,-119,13,32,17,-.29,1.51],[-26.6,-121,15,43,18,.026,1.66],
    [-17.45,-125,18.3,54.7,21.35,-.312,1.102],[-11.7,-121.7,19.36,58.4,18.745,-.273,.901],
    [-4.23,-115.3,16.247,53.29,13.95,-.192,.913],[3.857,-111.543,17.318,47.696,11.745,-.084,.572],
    [13.584,-111,13.99,34.1,11.784,.172,.69],[22.17,-104.329,10.862,23,10.638,.782,1.34],
    [36.747,-96.895,14.41,25.762,9.602,.318,.866],[49.418,-97.782,17.21,35.356,12.96,.879,-.581],
    [55.317,-94.519,14.17,40.167,12.03,.243,-.463],[62.189,-97.793,13.32,31.71,13.25,.49,-.81],
    [69.421,-99.439,17.37,23.34,14.87,.167,-.772],[78.38,-101.126,13.62,16.922,11.338,.126,-1.095]
  ];
  for(const [x,z,w,h,d,a,l]of ranges){
    const north=z-(abs(x)<22?3.682:0),summit=h-(x<-60?1.892:6.187);
    mass('Summit',x,-1.7,north,w,summit+1.7,d,a,0,spur,pick(slate),42,l);
    for(let i=0;i<5;i++){
      const dx=vary()*1.397*w,dz=Math.sqrt(d*d*(1-(dx/w)**2))*.81;
      if(north+dz>-100&&x+dx>-55&&x+dx<-16)continue;
      if(north+dz>-91&&x+dx>30&&x+dx<53)continue;
      mass('Summit',x+dx,-1,north+dz,w*(.136+.226*rand()),summit*(.46+rand()*.44),d*.291,
        a+vary()*.351,0,spur,pick(slate),15,l*(1+rand()));
    }
  }
  function high(u,z,y,w,h,d,a=0,t=0,shape=block,n=13){
    const [x,Y,Z]=xuanduHillPoint(u,y,z);
    mass('Garden',x,Y,Z,w,h,d,a+xuanduPlan.hill.yaw,t,shape,pick(stone),n);
  }
  // East and west escarpments. The edge of the carving and both eyes remain
  // clear of the scree, even when seen from the foot of the ten steps.
  for(const a of [
    [-12.8,2.32,-1.82,4.51,12.8,6.31,.59,-.14],
    [-11.43,6.21,-.91,3.92,6.36,3.49,.17,-.23],
    [-8.76,5.724,-.3,3.461,4.59,4.882,-.35,-.124],
    [-6.69,2.87,.2,3.4,3.24,2.73,.287,-.174],
    [6.79,3.39,-.7,3.17,4.53,2.72,-.92,.23],
    [9.543,5.098,-.64,3.127,4.131,2.813,.18,-.117],
    [11.132,1.55,-.73,4.197,6.514,3.983,.427,-.136],
    [14.112,5.95,-.39,3.814,3.348,3.361,.087,-.184],
    [-13.018,10.196,-.884,1.101,6.349,3.831,.048,-.114],
    [-13.591,14.613,-.792,1.036,4.014,3.095,.108,-.215],
    [-14.096,19.18,-.757,1.16,3.726,3.776,.018,.238],
    [-15.193,22.41,-.36,1.594,2.361,2.474,.219,.152]
  ])high(...a,shelf,27);
  for(const a of [
    [-12.21,14.93,-.58,2.61,1.557,1.84,.028,.023],
    [-10.34,15.214,-.29,1.33,1.249,1.21,.572,-.116],
    [-9.53,13.017,-.186,2.817,1.93,1.327,.831,.12],
    [-6.646,14.416,-.302,2.067,2.827,1.731,.027,.178],
    [-4.669,14.047,-.372,1.705,2.893,1.029,.281,-.254],
    [-3.251,14.667,-.183,1.313,1.883,1.464,.715,-.29],
    [-2.359,14.712,-.148,.856,1.372,1.694,-.003,-.208],
    [2.672,14.187,-.21,1.142,2.003,1.503,.071,.179],
    [3.653,15.04,-.29,1.397,2.146,1.61,.436,.032],
    [5.817,20.78,-.31,1.736,1.912,1.257,.125,-.143],
    [8.19,20.464,-.36,1.653,1.824,1.317,-.072,-.123],
    [9.978,16.531,-.31,1.17,1.903,1.266,.174,-.141],
    [11.678,13.285,-.59,1.849,2.534,1.716,.292,-.101],
    [-2.017,33.851,-.341,1.718,.973,1.152,-.227,-.127],
    [-.829,33.212,-.572,1.597,1.02,1.045,.213,-.096],
    [.833,33.24,-.402,.971,1.173,.812,-.101,.191],
    [1.678,33.477,-.681,.654,1.176,1.054,.204,.029],
    [7.55,32.962,-.711,1.34,1.829,1.33,.222,.188]
  ])high(...a,block,19);
  for(let i=0;i<187;i++){
    const near=i<126,sign=i%2?1:-1;
    const u=sign*(near?2.091+rand()*10.91:4.794+rand()*6.849);
    const z=near?14.581+rand()**1.6*3.264:6.12+rand()*5.49;
    const r=(.128+rand()**2*.684)*min(1,abs(u)-1.579);
    const [x,base,d]=xuanduHillPoint(u,0,z);
    const y=near?-.104:work.mountHeight(x,d)-base-.163;
    high(u,z,y,r,.18+r*(.6+rand()*1.166),r*(.684+.37*rand()),rand()*PI,vary()*.361,chip,7);
  }
  // The landing beside the upper pool is built into a continuous broken
  // cliff. The western stair and the stream's lip occupy two separate cuts.
  for(let i=0;i<71;i++){
    const turn=i>47;
    const x=turn?-56.4+vary()*2.739:-57.873+i*1.398;
    if(!turn&&(abs(x+26.9)<4.98||abs(x+15.31)<3.65))continue;
    const z=turn?-62.86-(i-48)*1.819:-52.63+vary()*.92;
    const edge=xuanduLand.hillDistance(x,z);
    const X=turn?x+edge:x,Z=turn?z:z-edge;
    const w=min(3.063,1.4+rand()*1.964,abs(x+26.9)-3.237),h=9.285+1.339*rand();
    mass('Flank',X,-1.336,Z,w,h,1.44+rand()*1.279,turn?PI/2:0,vary()*.117,shelf,pick(stone),16,vary());
    mass('Flank',X+.45*Math.sign(x+26.9),-.794,Z+.778,1.44,2.931+rand()*4.28,1.89,.182,.164,shelf,pick(stone),11);
  }
  for(const a of [
    [-19.248,-1.623,-52.12,1.983,10.571,2.241,.317,.084],
    [-18.841,-1.642,-50.69,1.874,7.182,2.123,-.319,-.169],
    [-17.286,-1.81,-50.967,1.462,5.891,1.091,.038,-.035],
    [-11.557,-1.588,-52.343,1.698,10.872,2.094,.17,-.068],
    [-10.714,-1.722,-50.423,2.527,8.557,2.841,.339,-.103],
    [-12.724,-1.765,-49.612,1.553,4.489,1.741,.176,.177],
    [-20.049,-1.64,-48,2.672,4.814,2.246,-.194,-.231]
  ])mass('Flank',...a,shelf,pick(slate),19);
  // The axis-aligned and curved escarpments meet here. Follow the bend
  // around the corner with overlapping split faces down to the court.
  for(const a of [
    [7.749,-1.34,-54.279,2.597,10.38,1.512,-.324,.068],
    [9.78,-1.319,-55.407,2.281,10.723,1.732,-.601,-.077],
    [11.796,-1.481,-57.056,2.651,10.637,2.026,-.713,.056],
    [12.431,-1.662,-58.753,1.965,10.367,1.827,-1.207,-.069],
    [11.391,-1.204,-54.014,2.391,5.142,1.802,-.594,.137],
    [13.832,-1.092,-56.091,1.557,4.963,1.185,-.83,-.081],
    [8.903,-1.42,-52.716,1.365,3.861,1.711,-.241,.075]
  ])mass('Flank',...a,shelf,pick(slate),17);
  for(const a of [
    [3.478,17.704,-.449,1.193,1.929,2.469,-.21,.089],
    [4.075,20.213,-.271,1.318,1.928,1.344,.483,.084],
    [9.899,19.368,-.183,1.338,1.559,2.136,.376,-.133],
    [10.421,17.342,-.366,1.389,1.747,1.527,.492,.164]
  ])high(...a,shelf,17);
  for(const highBank of [false,true]){
    const sample=highBank?upper:lower;
    // Separate deterministic scatter from the peaks. Moving one buttress
    // should not rearrange the rocks at the other end of the garden.
    const r=xuanduRandom(highBank?8927:35676);
    for(let i=0;i<(highBank?2440:5924);i++){
      const x=highBank?-53+r()*62:-89+r()*183;
      const z=highBank?-81+r()*26:-50+r()*91;
      if(highBank){
        const [u,d]=xuanduHillLocal(x,z);
        if(abs(u-4.057)<2.46&&abs(d-29.94)<6)continue;
        if(abs(z+57.52)<2.724||z>-55.291)continue;
      }else if((abs(x+36.85)<3.83&&abs(z+24.71)<9)||abs(x+54)<4.05)continue;
      const [,road,bank,edge]=sample(x,z);
      if(road<.742||edge>-.51||abs(bank)>(highBank?.847:1.383))continue;
      const L=highBank?8.926:-.61;
      const rad=(.117+r()**2*(highBank?.673:1.248));
      const Y=highBank?work.mountHeight(x,z):work.courtHeight(x,z);
      if(Y<L-.163)continue;
      const height=.145+rad*(.612+r()*.864),width=rad*(.61+.446*r());
      const angle=r()*PI,tilt=.43*(r()-.5),colour=stone[floor(r()*stone.length)];
      if(!highBank&&Math.hypot(x-35.536,z-20.962)<3.28)continue;
      mass(highBank?'Stream':'Lake',x,Y-rad*.578-.152,z,rad,height,width,angle,tilt,chip,colour,8);
    }
  }
  finish();
}
