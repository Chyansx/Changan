// The study and entrance have perpendicular ridges. The short east pavilion
// shares a wall with the vestibule but has its own eaves and ceiling.
function xuanduHome(work){
  const h=xuanduPlan.home,p=xuanduPaint,a=xuanduHomeKit(work);
  const {mat,put,box,at,post,sides,roundBeam}=a,{PI,sin,cos}=Math;
  const {entry:X,study:S,deck:H,front:F,back:B,porch:P,left:L,right:R}=h;
  const roof=(id,x,y,z,turn,...args)=>xuanduRoof(work,'Lodge'+id,...at(x,y,z),h.yaw+turn,...args);
  const rail=(x,y,z,w,t,d,c=p.wood,k=mat.oak)=>put('rail',x,y,z,w,t,d,c,k);
  const postTop=3.967,gallery=6.381,front=F+.11;
  // Dressed lower courses, a timber curb and individual porch boards.
  const centre=(L+R)/2;
  box(centre,-H/2-.06,-1.526,R-L,H+.08,9.96,0x6c685b,mat.ashlar);
  box(centre,-.061,-1.502,R-L+.063,.092,9.738,p.soot,mat.inkwood);
  const boards=[0x805941,0x805738,0x765139,0x76523b,0x7d5841];
  for(let i=0;i<34;i++){
    const z=F-(i+.5)*(F-B)/34;
    const x0=L+3.161+i%3*1.621,x1=x0+8.053;
    for(const [j,[l,r]]of [[L,x0],[x0,x1],[x1,R]].entries()){
      rail((l+r)*.5,-.024,z,r-l-.003,.048,(F-B)/34-.003,boards[(i+2*j)%5],mat.oak);
    }
  }
  for(const z of [F+.109,B-.092]){
    for(let j=0;j<13;j++)rail(L+(j+.5)*(R-L)/13,-.31,z,(R-L)/13-.012,.357,.239,
      [0x8f8879,0x8e8271,0x897f71][j%3],mat.ashlar);
    rail(centre,-.138,z,R-L+.322,.134,.34,p.stone,mat.ashlar);
    rail(centre,-.537,z,R-L+.459,.156,.403,0x736f64,mat.ashlar);
  }
  for(const x of [L,R]){
    rail(x,-.537,-1.5,.39,.156,9.683,0x736f66,mat.ashlar);
    rail(x,-.138,-1.5,.32,.134,9.69,p.stone,mat.ashlar);
  }
  function galleryFloor(l,r,z,d){
    const w=r-l,x=(r+l)/2;
    const count=Math.ceil(w/.263);
    for(let i=0;i<count;i++){
      const u=l+w*(i+.5)/count;
      rail(u,-.052,z,w/count-.003,.104,d,[0x825a41,0x72513c,0x79523c,0x78553f,0x74513e][i%5]);
    }
    rail(x,-.186,z+.5*d-.109,w,.241,.204,p.wood);
    rail(x,-.104,z+.5*d-.027,w,.039,.119,p.teak);
    rail(x,-.194,z-.5*d+.105,w,.207,.204,p.wood);
    for(let i=0;i<Math.ceil(w/1.27);i++){
      const u=l+.113+i*(w-.226)/(Math.ceil(w/1.27)-1);
      rail(u,-.253,z,.142,.196,d-.211,p.wood);
      box(u,-.455,z+d/2-.23,.184,.314,.192,p.soot,mat.inkwood);
      put('cap',u,-.579,z+d/2-.23,.358,.188,.351,p.stone,mat.ashlar);
    }
  }
  const pl=X-3.101,pr=X+3.101;
  galleryFloor(L,pl,4.911,2.94);
  galleryFloor(pl,pr,(P+3.451)*.5,P-3.451);
  for(let i=0;i<4;i++){
    const y=-H*(i+.5)/4,z=P+.164+i*.328;
    rail(X,y-.037,z,5.736,.224,.354,0x99907f,mat.ashlar);
    rail(X,y+.03,z+.149,5.642,.044,.072,0xb2a78d,mat.ashlar);
  }
  for(const s of sides){
    const x=X+s*2.989;
    put('stile',x,-.316,P+.66,.273,.285,1.544,0x827b68,mat.ashlar,0,0,.437);
    for(const z of [P-.121,front+.422]){
      post(x,z>P-1?-H:0,z,z>P-1?3.886:3.516,.186);
      rail(x,3.067,z,.702,.182,.472);
      rail(x,3.204,z,.329,.173,.863,p.teak);
      for(const q of sides)roundBeam([x+.055*q,2.596,z],[x+.516*q,3.101,z],.066,p.wood,mat.oak,'pin');
    }
    rail(x,3.11,5.98,.243,.266,5.029);
    rail(x,2.894,5.98,.199,.194,4.784,0x46676a,mat.jade);
    rail(x,2.815,5.98,.223,.037,4.791,p.brass,mat.gilt);
    if(s>0){
      for(const d of [.24,.682,.748])rail(x,d,5.838,.152,.082,3.892);
      for(let i=0;i<=14;i++)box(x,.369,4.181+i*.24,.055,.631,.071,p.teak,mat.oak);
    }
  }
  for(let j=0;j<=8;j++){
    const u=L+.17+(pl-L-.39)*j/8;
    put('stile',u,.407,gallery-.093,.128,.907,.123,p.teak,mat.oak);
    put('cap',u,.859,gallery-.093,.183,.106,.183,p.brass,mat.gilt);
    if(j<8){
      const w=(pl-L-.39)/8;
      for(const y of [.192,.368,.723,.797])rail(u+w/2,y,gallery-.094,w-.078,y===.797?.077:.052,.085);
      for(let k=1;k<7;k++)box(u+w*k/7,.282,gallery-.094,.047,.267,.055,p.wood,mat.oak);
    }
  }
  for(const j of [0,1,2,3,4])box(L+.103,.355,3.687+.624*j,.099,.749,.099,p.wood,mat.oak);
  for(const y of [.246,.716])rail(L+.103,y,4.885,.147,.083,2.72);
  // West reading room, main chamber and tea pavilion.
  for(const x of [L,R]){
    if(x===L)xuanduStudyLights(a,x);
    else{
      box(x,2.024,-1.5,.244,4.048,9.584,p.pale,mat.plaster);
      xuanduGablePanel(a,x);
    }
    rail(x,.594,-1.5,.297,1.188,9.64,0x544037,mat.inkwood);
    for(const y of [.147,1.133,3.165,3.58])rail(x,y,-1.5,.341,.121,9.758);
  }
  const leftBays=[L,-10.442,-6.08,-3.869,-.889,1.76,4.895,8.03,R];
  for(const z of [F,B]){
    for(let i=0;i<leftBays.length;i++){
      const u=leftBays[i];
      if(!(z===F&&u===4.895))post(u,0,z,4.076,.177);
      if(!i)continue;
      const v=leftBays[i-1];
      if(z===F&&((v===-10.442)||(v>=1.76&&u<=8.03)))continue;
      const w=u-v,x=(u+v)*.5;
      const paper=z===B||i>3;
      if(paper){
        const start=z===B?.698:.742,end=z===B?3.459:2.811;
        box(x,start/2,z,w,start,.168,0x685043,mat.inkwood);
        box(x,(start+end)/2,z,w,end-start,.053,0xdfdfc8,mat.rice);
        box(x,(postTop+end)/2,z,w,postTop-end,.168,p.wood,mat.oak);
        for(const y of [.148,start,start+.19,end-.185,end,3.373])rail(x,y,z,w,.086,.233,p.teak);
        for(let k=0,n=Math.ceil(w/.181);k<n;k++){
          const U=v+(k+.5)*w/n;
          box(U,(start+end)/2,z,.041,end-start,.138,p.wood,mat.inkwood);
          for(const y of [start+.091,end-.089])if(k%2)put('plate',U,y,z,.091,.099,.158,p.iron,mat.bronze,0,PI/4);
        }
      }else{
        box(x,1.99,z,w,3.98,.21,p.pale,mat.plaster);
        for(const y of [.19,.35,2.865,3.038])rail(x,y,z,w,.109,.264);
      }
    }
    for(const y of [3.529,3.81])rail(centre,y,z,R-L+.534,.245,.419,p.wood);
    rail(centre,3.669,z,R-L+.537,.042,.428,p.brass,mat.gilt);
  }
  // Fold the paired doors back against the side lights.
  for(const s of sides){
    const u=X+s*2.135;
    box(u,1.694,F,1.891,3.388,.157,p.soot,mat.inkwood);
    rail(u,.813,F+.118,1.842,1.606,.109,0x395e58,mat.jade);
    box(u,2.349,F+.112,1.83,1.431,.076,p.pale,mat.rice);
    for(let j=0;j<=8;j++)box(u-.844+j*.211,2.343,F+.194,.04,1.524,.082,p.teak,mat.oak);
    for(const y of [.158,1.473,1.609,2.965,3.107])rail(u,y,F+.186,1.898,.09,.124);
    const jamb=X+s*1.204;
    post(jamb,0,F,3.53,.147);
    const a=s*.313,d=F+.311,mid=X+s*1.687;
    const handle=(shape,u,v,q,w,t,l,col,k)=>put(shape,mid+cos(a)*u+sin(a)*q,v,
      d-sin(a)*u+cos(a)*q,w,t,l,col,k,a);
    const door=(...args)=>handle('box',...args);
    door(0,1.621,0,1.08,3.193,.083,p.wood,mat.oak);
    door(0,2.133,.049,.854,1.608,.032,0x98a89a,mat.rice);
    for(let j=-3;j<=3;j++)door(j*.115,2.135,.084,.039,1.617,.058,0x503c30,mat.oak);
    for(const y of [.193,1.18,1.333,2.885,3.041])door(0,y,.062,1.09,.082,.091,p.iron,mat.bronze);
    const off=.354*s;
    handle('plate',off,1.126,.047,.138,.269,.047,p.iron,mat.bronze);
    handle('bead',off,1.169,.091,.062,.062,.118,p.brass,mat.gilt);
    handle('ring',off,1.106,.132,.125,.125,.832,p.brass,mat.gilt);
  }
  rail(X,3.337,F,6.255,.323,.34,p.green,mat.jade);
  rail(X,3.025,P-.153,6.129,.332,.281,0x534030,mat.oak);
  rail(X,2.857,P-.152,6.147,.051,.317,p.brass,mat.gilt);
  for(const s of sides){
    const x=X+s*2.948;
    for(const z of [4.913,7.073])xuanduLamp(a,x,2.696,z,.877);
  }
  // A clerestory under the short transverse ridge, with solid partitions
  // down to the eaves. The plaster roundel is a cut opening on both sides.
  for(const z of [3.26,-5.912]){
    box(X,5.17,z,5.77,2.941,.233,p.wood,mat.oak);
    for(const s of sides){
      const u=X+s*1.38;
      box(u,5.347,z,2.367,1.164,.316,p.pale,mat.rice);
      for(let i=-6;i<=6;i++)box(u+i*.181,5.35,z,.045,1.25,.389,p.wood,mat.oak);
    }
    for(const y of [4.719,4.953,5.926,6.238,6.465])rail(X,y,z,5.826,.111,.498);
  }
  for(const s of sides)box(X+s*2.849,5.186,-1.31,.226,3.028,9.116,p.wood,mat.oak);
  // Lay the ceiling from the same bearings as the clerestory. Inferring
  // each width separately left daylight between the tea room and the hall.
  const bearings=[L-.047,X-2.849,X+2.849,R+.047];
  for(let i=1;i<bearings.length;i++){
    const w=bearings[i]-bearings[i-1],x=bearings[i]-.5*w;
    box(x,3.984,-1.432,w,.13,9.882,0x624633,mat.inkwood);
    for(let j=0;j<=9;j++)rail(x,3.864,-6.048+.985*j,w,.112,.127,p.wood);
  }
  const teeth=(x,w,z,y)=>{
    for(let i=0,n=Math.floor(w/.261);i<n;i++){
      const u=x-w/2+(i+.5)*w/n;
      rail(u,y,z,.119,.123,.671,p.teak);
      put('pin',u,y,z+.345,.08,.022,.08,p.brass,mat.gilt,0,0,PI/2);
    }
  };
  teeth(-5.415,15.44,4.47,3.714);
  teeth(X,5.677,3.959,6.209);
  teeth(X,6.139,8.161,3.24);
  // Where the subsidiary roofs enter the higher central bay the tiles run
  // up to the abutment. Neither exposed drip edge dips through the ceiling.
  const ease=xuanduLand.ease;
  roof('Study',-5.77,3.916,-1.152,0,18.138,13.537,2.39,.769,
    {ridge:13.45,grade:2,tilt:.368,finials:9,abut:x=>.681*ease((x-7.08)/1.88)});
  roof('Lantern',X,6.433,-.641,PI/2,11.347,7.938,2.443,.675,{ridge:8.027,grade:1});
  roof('Tea',10.721,3.71,-1.944,PI/2,12.814,5.678,3.896,.628,
    {ridge:4.213,abut:(x,z)=>.726*ease((-z-1.29)/1.393)});
  roof('Entry',X,3.322,6.177,0,7.221,5.668,1.148,.441,{ridge:3.938,wave:.71,span:3.491,grade:2,finials:3});
  roof('Brow',S,3.584,4.924,0,3.866,2.814,.825,.242,{ridge:1.686,wave:.682,span:1.783,finials:3});
  xuanduMoonWindow(xuanduHomeKit(work,true));
  xuanduVestibule(a);
}

// A continuous band of grilles on the west wall. Four bays frame the
// hanging silk. The window paper is set back from both faces of the lattice.
function xuanduStudyLights(a,x){
  const {put,box,mat,sides}=a,p=xuanduPaint;
  const lo=-5.79,hi=2.728,span=(hi-lo)/4;
  const board=(y,z,w,h,d,c=p.wood,k=mat.oak)=>box(x,y,z,w,h,d,c,k);
  for(const [y,h]of [[.613,1.226],[3.423,1.25]])board(y,-1.5,.244,h,9.584,p.pale,mat.plaster);
  board(2.012,-6.041,.244,1.572,.502,p.pale,mat.plaster);
  board(2.012,3.01,.244,1.572,.564,p.pale,mat.plaster);
  for(const y of [1.236,2.798])board(y,(hi+lo)/2,.312,.13,hi-lo+.291);
  for(let j=0;j<=4;j++){
    const d=lo+span*j;
    board(2.012,d,.295,1.512,.133);
    if(j===4)break;
    board(2.012,d+.5*span,.037,1.497,span-.118,0xb9c9bd,mat.rice);
    for(const y of [1.455,2.597])board(y,d+.5*span,.145,.052,span-.107,p.teak);
    for(let i=1;i<=10;i++){
      const z=d+i*span/11;
      board(2.012,z,.112,1.432,.038,p.wood,mat.inkwood);
      if(i%3===0)for(const s of sides)
        put('plate',x,2.021+.642*s,z,.161,.091,.086,p.brass,mat.bronze,0,0,Math.PI/4);
    }
  }
}

// The umber timber skirt rises to meet the sill in a long compound curve.
function xuanduGablePanel(a,x){
  const {put,mat,patch,line}=a,{sin,cos,PI}=Math,p=xuanduPaint;
  const height=t=>1.108+.184*sin(PI*t)+1.478*xuanduLand.ease((t-.174)/.928);
  const z=t=>3.231-t*9.434;
  patch('xtGableSkirt',52,2,(u,t)=>[x+.13,1.064+t*(height(u)-1.064),z(u),u*8,t]);
  put('xtGableSkirt',0,0,0,1,1,1,0x67402d,mat.oak);
  for(const [d,r,col,k]of [[-.071,.043,p.wood,mat.oak],[.002,.021,p.brass,mat.bronze]])
    line(t=>[x+.143,height(t)+d,z(t)],43,r,col,k);
  for(let j=0;j<3;j++){
    const y=1.679+j*.148,d=.829-1.04*j,S=1-j*.186;
    line(t=>[x+.137,y+.137*sin(t*PI*1.293)*S,d+1.437*S*(t-.5)],21,.014,p.iron,mat.bronze);
    line(t=>{
      const a=t*PI*1.894-.321,r=.181*(1-.758*t)*S;
      return [x+.138,y+.056+r*sin(a),d-.419*S-r*cos(a)];
    },24,.015,p.brass,mat.bronze);
  }
}
