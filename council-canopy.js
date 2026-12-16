// A real opening in the ceiling, stepped concentric ledges below it,
// and four open bays between the folded metal shades. Sunlight can
// pass through all three levels to the floor and the rostrum.
function councilCanopy(work,f){
  const {put,patch,turned,roundBeam,mat,sides}=work;
  const {PI,sin,cos,abs,max,sqrt}=Math;
  const {gilt,steel,lacquer,plaster}=mat;
  const {ink,oak,brass,honey,pine,iron}=f;
  const {wall,front,back}=councilPlan;
  const full=2*PI,crown=.34;
  const gold=0xe9af50,aged=0x936338,lining=0x874f2f;
  const block=(...args)=>put('box',...args);
  const at=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  function rim(tag,profile,c,m,n=80){
    turned(tag,[...profile,profile[0]],n);
    put(tag,0,0,0,1,1,1,c,m);
  }
  // Each of four vault segments runs from a circular curb to one plain
  // side of the surrounding square. The long rafters rest on its corners.
  patch('ceilingCone',36,6,(u,v)=>{
    const a=PI*(u*.5-.25);
    const h=14.499+1.56*(1-v)**1.43,r=4.231+(5.741/cos(a)-4.231)*v;
    return [r*sin(a),h,r*cos(a),u,v];
  });
  for(let j=0;j<4;j++)put('ceilingCone',0,0,0,1,1,1,0xb6844d,plaster,j*PI/2);
  for(const s of sides){
    const w=wall-5.709;
    block(s*(5.709+w*.5),14.636,.5*(front+back),w+.12,.317,front-back+.03,0x68452c,lacquer);
    const end=s<0?back:front;
    block(0,14.636,.5*(5.732*s+end),11.416,.317,abs(end)-5.732,0x785135,lacquer);
    for(const u of [5.632,7.876,9.94]){
      put('rail',s*u,14.213,(front+back)/2,front-back,.608,.397,oak,lacquer,PI*.5);
      block(s*u,13.901,(front+back)/2,.346,.053,front-back,brass,gilt);
    }
    for(const z of [5.632,8.614,11.754,14.261,...(s>0?[16.833]:[])]){
      block(0,14.009,s*z,20.33,.559,.387,ink,lacquer);
      block(0,13.706,s*z,20.33,.068,.341,brass,gilt);
    }
    for(let j=-5;j<=5;j++){
      const u=j*1.107;
      block(s*7.256,14.319,u,4.062,.338,.161,pine,lacquer);
      block(u,14.336,(end+s*5.491)*.5,.172,.348,abs(end)-5.49,0x6f422c,lacquer);
    }
  }
  rim('ceilingLip',[[4.122,15.806],[4.103,16.803],[4.229,16.863],[4.581,16.765],
    [4.644,15.761],[4.481,15.663],[4.379,15.783]],ink,lacquer);
  rim('ceilingLipTrim',[[4.157,15.842],[4.049,15.738],[3.985,15.62],[4.24,15.586],
    [4.542,15.807],[4.49,16.083]],gold,gilt);
  for(let i=0;i<24;i++){
    const a=(i+.5)*full/24;
    const r=5.733/max(abs(cos(a)),abs(sin(a)));
    roundBeam(at(a,4.118,15.794),at(a,5.04,14.974),.118,brass,gilt,'pole');
    roundBeam(at(a,5.03,14.983),at(a,r+.057,14.226),.154,oak,lacquer,'pole');
    roundBeam(at(a,4.118,15.784),at(a,4.163,16.881),.087,honey,gilt,'pole');
  }
  rim('openworkCurb',[[3.756,10.024],[3.724,10.201],[3.784,10.294],[4.067,10.302],
    [4.166,10.09],[4.057,9.898],[3.803,9.911]],0x90552e,steel);
  rim('curbInlay',[[3.73,10.042],[3.663,10.031],[3.731,9.859],[4.056,9.848],
    [4.108,9.961],[3.915,10.047]],gold,gilt);
  rim('curbGlow',[[3.946,9.856],[3.957,9.912],[3.739,9.914],[3.768,9.778],
    [3.852,9.756]],0xffcd78,mat.lamp);
  rim('lightTrack',[[2.425,9.332],[2.377,9.405],[2.446,9.517],[2.696,9.521],
    [2.762,9.429],[2.697,9.326],[2.631,9.28],[2.528,9.308]],0xc88739,gilt);
  rim('lightChannel',[[2.502,9.314],[2.553,9.221],[2.665,9.237],[2.681,9.341]],
    0xffd477,mat.lamp);
  rim('lampHub',[[1.198,9.58],[1.193,9.757],[1.441,9.746],[1.505,9.529],
    [1.427,9.419],[1.277,9.402]],0xd99d55,gilt);
  rim('hubFilament',[[1.371,9.424],[1.342,9.371],[1.212,9.346],[1.208,9.587],[1.399,9.648]],
    0xffda84,mat.lamp);
  // Fold the wings along vertical flutes of real metal. Two independent
  // sweeps meet at the downward point, the thinner return faces inward.
  function wing(which,u,v){
    const outer=which%2===0,reverse=which>1;
    const a=(reverse?-1:1)*(outer?.757*u:reverse?-.563*u:-.181*u);
    const r=outer?3.888+(.414+.129*cos(PI*u))*sin(u*PI*.5):
      3.899-(reverse?1.344:.405)*sin(u*PI*.5);
    const y=7.592+(outer?1.418:.693)*sqrt(u+.003)+.093*sin(PI*u);
    const flute=.022*cos(PI*u*(outer?35:22));
    const b=r+flute+.098*v*v*(outer?1:-1);
    return [...at(a,b,y+v*(9.794-y+.208*sin(u*PI))),u,v];
  }
  for(let i=0;i<4;i++){
    const n=i%2?66:105;
    patch('slottedWing'+i,n,5,(u,v)=>wing(i,u,v));
    patch('foldedEdge'+i,n,3,(u,v)=>{
      const [x,y,z]=wing(i,u,0);
      return [x*(.995+.008*sin(v*PI)),y-.03+.099*v,z*(.995+.008*sin(v*PI)),u,v];
    });
    patch('wingCornice'+i,n,2,(u,v)=>{
      const [x,y,z]=wing(i,u,1);
      return [x*(.993+.016*v),y+.039-.091*v,z*(.993+.016*v),u,v];
    });
  }
  // Secondary plates between the large folds are set high enough for
  // their returns to remain visible when standing beneath the light.
  patch('innerFoil',28,7,(u,v)=>{
    const a=(u-.5)*1.196,h=9.026+.31*u-.385*sin(u*PI);
    const r=1.683+.028*cos(19*u*PI)+.412*v+.112*sin(PI*v);
    return [...at(a,r,h+v*(9.487-h)),u,v];
  });
  for(let j=0;j<4;j++){
    const a=crown-PI*.25+j*PI*.5,turn=j%2?1:-1;
    const k=j<2?1:.527,dy=9.868*(1-k);
    for(const i of turn<0?[2,3]:[0,1]){
      put('slottedWing'+i,0,dy,0,1,k,1,i%2?0xb78b5a:lining,mat.lining,a);
      put('foldedEdge'+i,0,dy,0,1,k,1,i%2?0x97673c:aged,gilt,a);
      put('wingCornice'+i,0,dy,0,1,k,1,brass,gilt,a);
    }
    put('innerFoil',0,0,0,1,1,1,0xb57135,gilt,a+.71);
    const [x,y,z]=at(a,3.881,7.618*k+dy);
    put('shield',x,y,z,.123,.315,.111,iron,steel,a);
    roundBeam(at(a,3.855,y+.05),at(a,3.875,10.198),.046,brass,gilt,'pin');
    for(const b of [a+.234*turn,a+.604*turn,a+.749*turn]){
      put('rail',...at(b,3.978,9.889),.868,.173,.147,brass,gilt,b-PI*.5);
    }
  }
  for(let i=0;i<12;i++){
    const a=(i+.5)*full/12;
    const p=at(a,3.857,10.135),q=at(a,4.414,15.851);
    roundBeam(p,q,i%3?.049:.081,aged,steel,'pin');
    for(const t of [.09,.14,.534,.913]){
      const r=3.857+t*.557,h=10.135+t*5.716;
      put('pole',...at(a,r,h),.181,.15,.181,honey,gilt);
      put('pole',...at(a,r,h+.073),.193,.042,.193,ink,steel);
    }
    roundBeam(at(a,3.883,10.034),at(a,2.57,9.392),.082,brass,gilt,'pole');
    roundBeam(at(a,2.557,9.411),at(a,1.318,9.593),.069,honey,gilt,'pole');
    roundBeam(at(a,1.304,9.584),at(a+.12,2.208,9.467),.041,aged,gilt,'pole');
    put('plate',...at(a,2.557,9.4),.176,.284,.288,iron,steel,a);
    put('orb',...at(a,2.557,9.247),.139,.113,.139,honey,gilt);
  }
  // Paired ties span the room behind and beside the canopy and carry
  // the other suspended tablets well clear of the public passages.
  for(const [x,,z] of councilPlan.hanging){
    const s=Math.sign(x);
    block(x,13.831,z,3.291,.302,.315,ink,lacquer);
    block(x,13.673,z,3.132,.041,.313,brass,gilt);
    put('plate',x,13.551,z,.842,.321,.634,oak,lacquer);
    put('plate',x,13.394,z,.661,.079,.614,brass,gilt);
    roundBeam([x+s*1.118,13.928,z],[x+.342*s,13.385,z],.067,aged,gilt);
  }
}
