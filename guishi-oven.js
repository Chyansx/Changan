// The firebox, striker, lamp arms and saddle share the foundry's face datum.
// Below the saddle the posts stand square to the boards.
function* guishiOven(work){
  const {T,mat:m,geo,sides}=work,p=guishiPaint,{x,z,yaw}=guishiPlan.oven;
  const {at,lay}=courtBay(work,x,z,yaw),rand=guishiRandom(932874);
  const {PI,sin,cos,abs,min,max}=Math,tau=PI*2;
  const prefix='gsFurnace',draws=new Map(),relief=courtCasting(work,prefix+'Chased');
  const bronze=[0x865337,m.bronze],russet=[0x804531,m.copper],umber=[0x59372d,m.bronze],
    copper=[p.copper,m.copper],old=[0x88613d,m.bronze],brass=[p.brass,m.gilt],
    gold=[p.gold,m.gilt],oxide=[0x48615a,m.verdigris],steel=[p.iron,m.iron],
    char=[0x3e302c,m.iron],iron=[0x514139,m.iron],soot=[p.soot,m.coal],
    brick=[0x7d4835,m.pottery],hot=[0xd46e3b,m.emberHot],light=[p.light,m.glass],
    flame=[0xe9944b,m.flame],wood=[p.wood,m.oak],ebony=[0x614334,m.inkwood];
  const vec=a=>new T.Vector3(...a);
  const mix=(a,b,t)=>a+(b-a)*t;
  function shape(key){
    const id=prefix+key;
    if(!geo[id])geo[id]=geo[key];
    return id;
  }
  const block=(u,h,d,w,b,l,finish,roll=0,pitch=0)=>
    lay(shape(w>3*b?'rail':b>3*w?'stile':'plate'),u,h,d,w,b,l,...finish,roll,pitch);
  const stud=(q,r,finish)=>lay(shape('bead'),...q,r,r,r,...finish);
  const bar=(a,b,r,finish)=>work.roundBeam(at(...a),at(...b),r,...finish,shape('pole'));

  // Use one index buffer per finish. A closed section can return down its
  // inside wall, meet the next metal, or terminate in a solid end face.
  function loft(finish,n,rows,point,ends=3,loop=false){
    const [tint,kind]=finish,key=prefix+kind+'_'+tint.toString(16);
    if(!draws.has(key))draws.set(key,{pos:[],uv:[],idx:[],finish});
    const {pos,uv,idx}=draws.get(key),start=pos.length/3;
    for(let i=0;i<rows;i++){
      const row=start+i*n,prev=i?row-n:start+(rows-1)*n;
      for(let j=0;j<n;j++){
        const [u,h,d]=point(tau*j/n,i);
        pos.push(u,h,d);uv.push(j/n,i/(rows-1));
        if(i||loop){
          const k=(j+1)%n;
          idx.push(prev+j,prev+k,row+k,prev+j,row+k,row+j);
        }
      }
    }
    for(let i=0;i<2;i++){
      if(ends==='fold'){
        // A folded roof section is concave. Join each tile to its matching
        // lining segment instead of spanning the crown with a centre fan.
        const row=start+i*(rows-1)*n;
        for(let j=0;j<n/2-1;j++){
          const a=row+j,b=row+n-1-j;
          if(i)idx.push(a,a+1,b-1,a,b-1,b);
          else idx.push(a,b-1,a+1,a,b,b-1);
        }
        continue;
      }
      if(!(ends&(1<<i)))continue;
      const row=start+i*(rows-1)*n,id=pos.length/3,centre=new T.Vector3();
      for(let j=0;j<n;j++){
        const a=row+j,b=row+(j+1)%n;
        centre.add(new T.Vector3().fromArray(pos,3*a));
        if(i)idx.push(id,a,b);else idx.push(id,b,a);
      }
      pos.push(...centre.multiplyScalar(1/n).toArray());uv.push(.5,i);
    }
  }
  function turn(finish,u,h,d,profile,n=32,loop=false){
    loft(finish,n,profile.length,(a,i)=>{
      const [r,b]=profile[i];
      return [u+r*sin(a),h+b,d+r*cos(a)];
    },loop?0:3,loop);
  }
  // Round stock follows the curve's moving normal. Closed loops use one
  // shared row at the weld so the hanging links also read from below.
  function wire(finish,path,r,count=16,n=7,loop=false){
    const c=new T.CatmullRomCurve3(Array.from({length:loop?count:count+1},(_,i)=>vec(path(i/count))),loop);
    const frame=c.computeFrenetFrames(count,loop),points=c.getSpacedPoints(count);
    loft(finish,n,loop?count:count+1,(a,i)=>{
      const s=typeof r==='number'?r:r(i/count);
      return points[i].clone().addScaledVector(frame.normals[i],s*cos(a))
        .addScaledVector(frame.binormals[i],s*sin(a)).toArray();
    },loop?0:3,loop);
  }
  function bend(finish,knots,r,count=16,n=8){
    const c=new T.CatmullRomCurve3(knots.map(vec));
    wire(finish,t=>c.getPoint(t).toArray(),r,count,n);
  }
  const hoop=(finish,fn,r,count=28,n=7)=>wire(finish,t=>fn(t*tau),r,count,n,true);

  // The generatrices run from the ash hatch to the fire door. All chased
  // plates, scale edges and rivets are located on this same casting.
  const stations=[
    [-1.132,3.349,.485,.461,0,0],[-1.097,3.35,.612,.559,0,0],
    [-.975,3.36,.837,.745,0,0],[-.733,3.364,1.022,.911,0,0],
    [-.422,3.371,1.141,1.005,0,0],[-.084,3.361,1.188,1.043,0,0],
    [.231,3.339,1.183,1.025,0,0],[.501,3.293,1.123,.985,.007,0],
    [.728,3.236,1.041,.924,.031,.013],[.925,3.182,.956,.851,.063,.029],
    [1.068,3.095,.886,.747,.082,.046],[1.159,3.005,.829,.647,.103,.071],
    [1.233,2.878,.784,.488,.123,.103],[1.296,2.767,.74,.306,.145,.131],
    [1.34,2.713,.711,.215,.159,.143]
  ];
  const last=stations.length-1;
  function hull(a,t,lift=0){
    const i=min(last-1,Math.floor(t)),f=t-i;
    const [D,H,W,B,back,grin]=stations[i].map((v,k)=>{
      const w=stations[i+1][k],v0=stations[max(0,i-1)][k],w1=stations[min(last,i+2)][k];
      return mix(v,w,f*f*(3-2*f))+.5*f*(1-f)*((1-f)*(w-v0)-f*(w1-v));
    });
    const X=cos(a),Y=sin(a),side=X*X;
    const fluting=(.009*cos(12*a+.26*t)+.004*sin(23*a-.6*t))*sin(PI*t/last);
    const r=lift+fluting;
    return [(W+r)*X,H+(B+r)*Y+grin*side,D-back*side+lift*max(0,(t-8)/6)];
  }
  loft(bronze,128,last*5+1,(a,i)=>hull(a,i/5),1);
  yield;
  // A return flange inside the lower lip seats the refractory tiles. The
  // throat is open all the way to the bed, including between the teeth.
  function door(a,w,b,d,up=0){
    const X=cos(a),k=X*X;
    return [w*X,2.713+up+b*sin(a)+.143*k,d-.159*k];
  }
  const tileProfile=[[.711,.215,1.34],[.706,.206,1.368],[.698,.195,1.382],
    [.685,.183,1.373],[.678,.175,1.349],[.665,.171,1.277]];
  loft(copper,128,tileProfile.length,(a,i)=>door(a,...tileProfile[i]),0);
  const liner=(a,i)=>door(a,.665-i*.022,.171+i*.017,1.277-.115*i);
  loft(brick,128,6,liner,0);
  loft(soot,128,2,(a,i)=>door(a,.555,.256,.702-.134*i),2);
  hoop(brass,a=>door(a,.697,.194,1.38),.009,88);
  hoop(umber,a=>door(a,.721,.24,1.334),.023,96,10);
  hoop(iron,a=>door(a,.667,.172,1.252),.013,72);
  for(let j=0;j<20;j++){
    const a=tau*(j+.5)/20;
    wire(umber,t=>liner(a,.26+4.49*t),.008,4,6);
    if(j%2)stud(door(a,.718,.239,1.352),.032,old);
  }
  for(const s of sides){
    // Worn furnace teeth are keyed into the rim at two different levels.
    for(const upper of [true,false]){
      const root=upper?.454:.571,sgn=upper?-1:1;
      const h=upper?2.945:2.687;
      const tooth=(a,t)=>{
        const r=(.077-.044*t-.024*t*t)*(1+.051*cos(5*a+.28*t));
        return [s*(root-.043*t+.028*sin(PI*t))+r*sin(a),h+sgn*t*(upper?.302:.173),
          1.261+.108*sin(t*2.35)-.092*(upper?0:1)+sgn*.83*r*cos(a)];
      };
      loft(old,24,12,(a,i)=>tooth(a,i/11));
      for(const q of [.09,.17,.252])hoop(q===.17?brass:umber,a=>tooth(a,q),.008,20,6);
    }
    for(let j=0;j<4;j++){
      const u=.053+.098*j;
      const ht=.054+.023*rand();
      block(s*u,2.533+.136*(u/.643)**2,1.327-.153*(u/.64)**2,.082,ht,.079,old,s*.08);
    }
  }
  for(let j=0;j<9;j++){
    const u=.124*(j-4),h=2.537+.129*(u/.63)**2;
    bar([u,h,1.308-.153*(u/.63)**2],[u*.83,h-.034,.64],.019,hot);
  }
  // Distort the charcoal in object space so the faces follow the split
  // grain even where several chunks reuse the same triangulation.
  const chunk=geo[prefix+'Coal']=new T.IcosahedronGeometry(.5,1);
  const pts=chunk.attributes.position;
  for(let k=0;k<pts.count;k++){
    const a=pts.getX(k),b=pts.getY(k),d=pts.getZ(k);
    const r=1+.184*sin(11.45*a+9.32*b)+.16*cos(8.13*d+6.827*b);
    pts.setXYZ(k,a*r+.086*sin(9*d),b*r+.056*d,d*r);
  }
  chunk.computeVertexNormals();
  yield;
  for(let row=0;row<3;row++)for(let j=0;j<11;j++){
    const u=(j-5)*.099+.038*(rand()-.5),h=2.545+.115*(u/.58)**2+.041*(2-row);
    const d=.777+.169*row-.12*u*u;
    lay(prefix+'Coal',u,h,d,.151+rand()*.067,.14+rand()*.068,.239,
      ...(row===2&&j%3?[0x726057,m.coal]:row?soot:hot),rand(),rand());
    lay(prefix+'Coal',u,h+.063,d+.04,.07+rand()*.044,.042,.076,
      ...(j%3?hot:[p.ash,m.coal]),rand(),rand());
  }
  // Broken charcoal sits proud of the grate. Flecks of clinker hang in
  // the draught. The actual luminous gas is integrated through the throat.
  for(let i=0;i<42;i++){
    const u=rand()*1.135-.568,d=1.094+.157*rand()-.232*u*u;
    const h=2.549+.391*u*u+.058*rand(),s=.023+.064*rand();
    lay(prefix+'Coal',u,h,d,s*1.41,s,s*.863,...(i%4?soot:hot),rand(),rand());
  }
  for(let i=0;i<39;i++){
    const u=rand()*1.141-.57,h=2.607+.252*rand()+u*u*.244;
    const d=.858+.424*rand()-.215*u*u,r=.0013+.0049*rand();
    lay(shape('ember'),u,h,d,r,r*(1.34+4.5*rand()),r,...flame,rand()-.56,rand()-.52);
  }

  // Recessed fire-watch cups. The rim rises toward the temple while the
  // cup itself recedes beneath a separate chased brow.
  for(const s of sides){
    function cup(a,r,d){
      const U=r*cos(a),V=r*sin(a);
      return [.423*s+.253*U,3.271+.171*V*(1-.287*U*U)+s*.062*U,
        d-.104*s*U-.033*V*V];
    }
    function cupMetal(finish,rows,ends=0){
      loft(finish,56,rows.length,(a,i)=>cup(a,...rows[i]),ends);
    }
    cupMetal(umber,[[1.21,.893],[1.33,1.119],[1.24,1.218],[1.14,1.286],
      [1.035,1.321],[.944,1.316],[.896,1.292]],1);
    cupMetal(char,[[.896,1.292],[.776,1.241],[.637,1.221],[.538,1.228],[.414,1.242]]);
    cupMetal(copper,[[.414,1.242],[.368,1.259],[.269,1.267],[.178,1.246]]);
    cupMetal(light,[[.178,1.246],[.106,1.262]],2);
    hoop(brass,a=>cup(a,1.034,1.32),.012,48);
    hoop(old,a=>cup(a,.682,1.232),.009,40);
    wire(copper,t=>cup(s*t*PI*3.4,.719-.463*t,1.24+.031*t),.013,52);
    for(let i=0;i<7;i++){
      const a=PI*(1.106+.119*i);
      stud(cup(a,1.168,1.278),.024,i===3?brass:old);
    }
    // A hollow rebated nozzle set into each side of the nasal shield.
    function nostril(a,r,d){
      const U=r*cos(a),V=r*sin(a);
      return [.177*s+.131*U,3.003+.088*V+s*.041*U,
        d-s*.041*U+.012*V];
    }
    const nozzle=[[1.41,1.092],[1.56,1.304],[1.404,1.416],[1.221,1.513],
      [1.096,1.534],[.944,1.538],[.839,1.519],[.798,1.489]];
    loft(russet,48,nozzle.length,(a,i)=>nostril(a,...nozzle[i]),1);
    loft(char,48,5,(a,i)=>nostril(a,.798-i*.075,1.489-.051*i),0);
    loft(hot,48,2,(a,i)=>nostril(a,.498-.191*i,1.285-.021*i),2);
    hoop(copper,a=>nostril(a,1.092,1.539),.014,36,8);
    hoop(old,a=>nostril(a,1.262,1.499),.008,36);
  }
  const inlay=[[0,.009,p.brass,m.gilt]],fillets=[[-.62,.007,p.copper,m.copper],[.62,.007,p.copper,m.copper]];
  relief.leaf([[0,3.88,.938,.083,.086],[0,3.652,1.103,.134,.138],
    [0,3.419,1.178,.083,.11],[0,3.286,1.273,.069,.077],[0,3.136,1.362,.118,.121],
    [0,3.013,1.402,.103,.119],[0,2.911,1.428,.042,.062]],...bronze,fillets,6);
  relief.pair([[.049,3.224,1.289,.019,.028],[.113,3.419,1.26,.084,.085],
    [.293,3.517,1.222,.123,.141],[.587,3.569,1.078,.104,.15],
    [.807,3.641,.829,.093,.134],[.938,3.771,.559,.034,.079],[.884,3.854,.403,.009,.025]],
    ...russet,[...inlay,...fillets],6);
  relief.pair([[.207,3.439,1.289,.013,.024],[.377,3.463,1.285,.03,.046],
    [.653,3.516,1.169,.044,.059],[.819,3.581,.941,.044,.067],[.947,3.675,.589,.016,.028]],
    ...old,inlay,5);
  relief.pair([[.104,3.12,1.363,.022,.032],[.248,3.139,1.401,.048,.067],
    [.365,3.074,1.346,.068,.092],[.443,2.978,1.231,.059,.112],[.608,3.013,1.118,.072,.089],
    [.771,3.139,.998,.084,.103],[.876,3.276,.859,.036,.091],[.958,3.311,.805,.009,.041]],
    ...bronze,inlay,5);
  relief.pair([[.39,2.471,1.216,.024,.035],[.583,2.562,1.152,.061,.092],
    [.776,2.674,.962,.076,.073],[.918,2.887,.781,.079,.102],[1.033,3.019,.62,.03,.067],
    [1.074,3.044,.472,.009,.021]],...umber,fillets,5);
  for(let i=0;i<4;i++){
    const t=i/3;
    bend(old,[[-.079,3.17+.072*i,1.408-.143*t],[0,3.145+.072*i,1.463-.112*t],
      [.079,3.17+.072*i,1.408-.143*t]],.014,10);
  }

  // The ridged horn and its ferrules turn on the same curved mandrel.
  // Increasing the forward reach keeps both swept tips below the lamps.
  for(const s of sides){
    const path=new T.CatmullRomCurve3([
      [.441*s,3.599,.848],[.453*s,3.707,1.126],[.46*s,3.764,1.348],
      [.45*s,3.792,1.617],[.449*s,3.867,1.919],[.504*s,4.018,2.226]
    ].map(vec),false,'catmullrom',.489);
    function shank(t){
      const C=path.getPoint(t),axis=path.getTangent(t);
      const U=new T.Vector3(1,0,0).addScaledVector(axis,-axis.x).normalize();
      const V=new T.Vector3().crossVectors(axis,U);
      return (a,d=0)=>{
        const q=a+s*t*.451,r=d+(.226-.104*t-.116*t*t)*(1+.054*cos(7*a)+.019*cos(14*a));
        return C.clone().addScaledVector(U,r*cos(q)).addScaledVector(V,r*sin(q)*.941).toArray();
      };
    }
    const core=Array.from({length:39},(_,i)=>shank(i/38));
    loft(old,56,core.length,(a,i)=>core[i](a));
    for(const [t,h,finish] of [[.147,.072,russet],[.248,.053,umber],[.336,.026,brass],
      [.384,.018,copper],[.582,.009,brass],[.615,.007,umber]]){
      const band=[[-.036,-.006],[-.031,.54],[-.016,.972],[.012,1],[.032,.5],[.036,-.006]]
        .map(([b,v])=>[shank(t+b*min(1,h*32)),v*h-.002]);
      loft(finish,56,band.length,(a,i)=>band[i][0](a,band[i][1]),0);
    }
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      wire(i%2?copper:brass,t=>shank(.353+t*.601)(a,.001),t=>.0075-.0053*t,22,6);
      stud(shank(.245)(a,.051),.035,i%2?old:oxide);
    }
    relief.leaf([[s*.278,3.642,1.19,.027,.063],[s*.226,3.768,1.132,.068,.098],
      [s*.273,3.921,.997,.071,.104],[s*.449,4.015,.823,.055,.098],
      [s*.552,4.034,.671,.008,.031]],...bronze,inlay,5);
  }

  // Segment seams continue round the back. The two wide bands are clamped
  // by folded bosses, with narrow copper edges and tarnish in the recesses.
  for(const t of [2.28,5.55,8.24]){
    yield;
    const widths=[[-.218,-.016],[-.188,.013],[-.104,.026],[.107,.026],[.181,.016],[.211,-.014]];
    loft(t===5.55?umber:old,104,widths.length,(a,i)=>hull(a,t+widths[i][0],widths[i][1]),0);
    for(const s of sides)hoop(t===5.55?copper:brass,a=>hull(a,t+s*.121,.025),.009,80);
    for(let j=0;j<28;j++)stud(hull(tau*(j+.5)/28,t,.026),.043,j%3?old:oxide);
  }
  for(const s of sides){
    const flank=(a,t,h)=>hull(s>0?a:PI-a,t,h);
    // Stagger the fish-scale joints. Their hems stand proud of the shell,
    // tapering into an engraved line at each corner.
    for(let col=0;col<4;col++)for(let row=0;row<8;row++){
      const t=2.62+col*1.386,a=-1.108+.292*row+.096*(col%2);
      const hem=(v,offset)=>flank(a+v*.146,t+.781*(1-v*v)+offset,.015);
      wire(row%3===0?oxide:umber,q=>hem(q*2-1,0),.014,12,6);
      wire(old,q=>hem(q*1.79-.895,.151),.007,10,5);
    }
    for(const [b,t,W,R] of [[-.26,7.144,.314,1.03],[.286,6.707,.173,.695],
      [.566,8.842,.184,.871],[-.62,8.583,.178,.831],[-.16,3.927,.298,1.11]]){
      const scroll=(v,h)=>{
        const a=v*PI*3.44+b*3.65,r=1.003-.912*v;
        return flank(b+W*r*cos(a),t+R*r*sin(a),h);
      };
      wire(umber,v=>scroll(v,.032),v=>.036-.018*v,58,8);
      wire(brass,v=>scroll(v,.061-.017*v),v=>.009-.004*v,58,6);
      stud(scroll(1,.044),.053,oxide);
    }
    // Repoussé cheek plates cover the front seam. Their scalloped returns
    // enter the casting below the thin raised bead, even at the temples.
    function cheek(a,r,lift){
      const q=r*(1+.085*cos(4*a+.57)-.044*cos(3*a));
      const u=q*cos(a),v=q*sin(a)*s;
      return flank(-.058+.225*u-.082*v,10.048+1.229*v+.267*u,lift);
    }
    const reliefRows=[[.956,-.018],[1,.006],[.938,.026],[.835,.029],[.755,.013],
      [.584,.012],[.391,.027],[.267,.047],[.196,.048],[.14,.033],[.09,.031]];
    loft(umber,56,reliefRows.length,(a,i)=>cheek(a,...reliefRows[i]));
    hoop(old,a=>cheek(a,.902,.029),.008,52);
    hoop(copper,a=>cheek(a,.259,.048),.007,32);
    for(let i=0;i<8;i++){
      const a=i/8*tau;
      wire(i%2?old:oxide,t=>cheek(a+.27*t,.386+.369*t,.027-.015*t),
        t=>.005+.008*sin(PI*t),12,6);
      stud(cheek(a,.919,.031),.022,brass);
    }
    for(let i=0;i<3;i++){
      wire(i?old:copper,t=>flank(.202+.063*i+.136*sin(t*PI),8.83+t*1.806,.006),
        t=>.004+.008*sin(t*PI),21,7);
    }
  }
  for(const t of [10.429,12.421]){
    yield;
    wire(t<11?umber:old,v=>hull(-PI/2+(v-.5)*1.107,t+.112*cos(PI*12*v),.007),
      v=>.006+.012*sin(PI*v),48,8);
  }
  for(let i=-5;i<=5;i++){
    const a=-PI/2+i*.092;
    wire(i%2?old:copper,t=>hull(a+.037*sin(PI*t),10.53+1.91*t,.004),
      t=>.005+.007*sin(PI*t),13,7);
  }
  // The removable rear ash hatch and its sliding keep.
  for(let i=0;i<3;i++)lay(shape('shaft'),0,3.349,-1.13-.035*i,.961-.104*i,.066,.921-.104*i,
    ...[iron,old,char][i],0,-PI/2);
  for(let i=0;i<14;i++){
    const a=i/14*tau;
    stud([.446*cos(a),3.35+.426*sin(a),-1.159],.047,copper);
  }
  for(const s of sides){
    block(.27*s,3.349,-1.254,.064,.305,.079,steel);
    for(let j=0;j<3;j++){
      const U=.595*s,V=3.349+(j-1)*.119;
      block(U,V,-1.093,.261,.079,.077,umber);
      stud([U+.072*s,V,-1.131],.041,old);
      bar([U-.09*s,V-.057,-1.142],[U-.09*s,V+.057,-1.142],.049,j===1?old:iron);
    }
    for(let j=0;j<3;j++){
      const V=3.349+s*(.121+j*.061),w=.221-.041*j;
      block(0,V,-1.231,w*2,.031,.023,steel,0,-.423);
    }
  }
  for(let k=0;k<16;k++){
    const a=k*tau/16;
    if(abs(sin(a))<.32)continue;
    const rib=t=>hull(a+.151*t,.18+t*1.892,.015);
    wire(k%3?umber:oxide,rib,t=>.014+.014*sin(PI*t),18,7);
    stud(rib(.317),.048,old);
  }
  hoop(copper,a=>[.373*cos(a),3.349+.354*sin(a),-1.228],.012,50,7);
  block(0,3.349,-1.286,.723,.069,.052,old);


  // The posts terminate in ashlar shoes. Their waist rails and knee braces
  // are square to the quay, clear of the stair below the diagonal grate.
  const X=x-.022,D=z-.173;
  function timber(q,w,h,d,finish){
    work.put(shape(w>h*3?'rail':h>w*3?'stile':'plate'),...q,w,h,d,...finish);
  }
  function strut(A,B,w,finish){
    const v=vec(B).sub(vec(A)),l=v.length();
    work.put(shape('stile'),...vec(A).lerp(vec(B),.5).toArray(),w,l,w,...finish,0,0,0,v.normalize());
  }
  for(const s of sides){
    const U=X+s*.598;
    for(const k of sides){
      const V=D+k*.459;
      timber([U,.066,V],.414,.132,.397,[p.stone,m.ashlar]);
      timber([U,.151,V],.347,.063,.346,iron);
      timber([U,1.008,V],.204,1.686,.208,wood);
      for(const h of [.223,.389,1.347,1.766]){
        timber([U,h,V],.232,.057,.237,steel);
        work.put(shape('pin'),U,h,V,.035,.267,.035,...old,0,0,PI/2);
      }
      timber([U,1.839,V],.313,.113,.309,ebony);
      strut([U,1.299,V],[U-.512*s,1.92,V],.096,wood);
      strut([U,1.137,V],[U,1.824,V-.446*k],.092,ebony);
    }
    timber([U,.417,D],.099,.123,1.247,ebony);
    timber([U,1.763,D],.126,.133,1.265,wood);
    timber([X,1.949,D+s*.459],1.785,.164,.174,wood);
    timber([X,.54,D+s*.459],1.489,.117,.103,ebony);
    strut([U,.574,D-s*.459],[U,1.286,D+s*.459],.063,steel);
  }
  for(const s of sides){
    block(s*.662,2.079,-.014,.133,.122,2.583,char);
    block(s*.662,2.061,-.012,.154,.032,2.602,old);
    for(const k of sides){
      block(s*.662,2.083,k*1.201,.166,.14,.054,steel);
      stud([s*.662,2.091,k*1.299],.061,copper);
      const strap=t=>[s*(.662+.504*t),2.095-.089*sin(PI*t)+.078*t,k*.458];
      wire(iron,strap,.025,16);
    }
    block(0,2.174,s*.921,2.383,.091,.11,iron);
    block(0,2.22,s*.921,2.393,.027,.119,old);
  }
  for(let i=-3;i<=3;i++){
    const d=.229*i,l=2.664-.036*i*i;
    block(0,2.167,d,l,.085,.097,i%2?steel:char);
    for(const s of sides){
      block(s*(l/2-.055),2.175,d,.044,.108,.122,old);
      stud([s*.66,2.217,d],.046,copper);
    }
  }
  for(const s of sides){
    block(s*1.03,2.246,0,.079,.081,2.134,iron);
    for(let i=0;i<5;i++){
      const d=(i-2)*.409;
      block(s*1.03,2.273,d,.114,.079,.069,old);
      stud([s*1.03,2.321,d],.042,steel);
    }
  }
  // These curved cradles transfer the belly load to three cross rails.
  for(const d of [-.458,0,.458]){
    const cross=t=>[1.69*(t-.5),2.299+.465*(t*2-1)**2+.084*abs(d),d];
    wire(char,cross,.069,26,12);
    wire(old,t=>{
      const [u,h,v]=cross(t);return [u,h,v+.056];
    },.018,24,7);
    for(const s of sides){
      block(.317*s,2.284,d,.183,.192,.147,steel);
      strut(at(.57*s,2.219,d),at(.77*s,2.697,d),.078,old);
      stud([.317*s,2.265,d+.075],.052,copper);
    }
  }

  // Twin saddle clamps carry the smoke return around the vessel's shoulder.
  // A continuous collar rolls back into the single open mouth of the flue.
  const flueU=.51,flueD=-.83;
  for(const s of sides){
    const path=new T.CatmullRomCurve3([
      [s*.966,3.546,-.371],[s*1.115,3.683,-.424],[s*1.111,3.878,-.519],
      [s*.915,4.114,-.64],[s*.719,4.27,-.741],[.437*s,4.319,-.827],
      [s>0?.388:.141,4.301,-.832]
    ].map(vec));
    wire(umber,t=>path.getPoint(t).toArray(),.116,32,28);
    for(const t of [.151,.312,.507,.708,.832]){
      const normal=path.getTangent(t),C=path.getPoint(t);
      const U=new T.Vector3().crossVectors(normal,new T.Vector3(0,0,1)).normalize();
      const V=new T.Vector3().crossVectors(normal,U);
      for(const k of sides)hoop(k===1?old:oxide,a=>C.clone().addScaledVector(normal,.021*k)
        .addScaledVector(U,.119*cos(a)).addScaledVector(V,.119*sin(a)).toArray(),.014,22,6);
    }
    bend(iron,[[s*1.03,3.117,-.456],[s*1.223,3.407,-.454],[s*1.211,3.693,-.464],
      [s*1.053,3.831,-.531]],.031,18);
  }
  bar([-.194,4.309,-.829],[.501,4.309,-.829],.124,iron);
  turn(char,flueU,0,flueD,[[.207,3.892],[.205,4.132],[.176,4.322],[.158,4.497],
    [.155,4.691],[.162,4.831],[.181,4.879],[.189,4.918],[.179,4.93],[.139,4.93],
    [.134,4.91],[.129,4.823],[.116,4.491],[.128,4.156],[.152,3.892]],48,true);
  turn(soot,flueU,0,flueD,[[.153,3.981],[.152,4.06]],32);
  for(const [h,r] of [[4.176,.199],[4.405,.175],[4.672,.161],[4.892,.187]]){
    turn(old,flueU,h,flueD,[[r-.01,-.029],[r+.008,-.021],[r+.013,.012],
      [r+.005,.022],[r-.012,.028],[r-.014,-.018]],32,true);
    for(let i=0;i<10;i++){
      const a=i/10*tau;
      stud([flueU+(r+.013)*sin(a),h,flueD+(r+.013)*cos(a)],.027,i%3?iron:copper);
    }
  }
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    wire(i%2?oxide:bronze,t=>{
      const q=a+.214*sin(PI*t),r=.154+.009*t;
      return [flueU+r*sin(q),4.681+.187*t,flueD+r*cos(q)];
    },t=>.006+.012*sin(PI*t),9,7);
  }


  // A folded, ribbed copper canopy is thin enough to clear the lamp yoke.
  // Its lining, returned edges and upper skin share the same rolled section.
  function canopy(u,h,d,w,b,rise,lift){
    const ridge=(f,v)=>h+rise*(1-abs(v))**1.65+lift*f**4*(.52+.48*abs(v));
    const pt=(f,v,dh)=>[u+w*f,ridge(f,v)+dh,d+b*v];
    const section=[];
    for(let i=-9;i<=9;i++)section.push([i/9,.011]);
    for(let i=9;i>=-9;i--)section.push([i/9,-.027]);
    loft([p.slate,m.iron],section.length,41,(a,i)=>pt(i/20-1,...section[Math.round(a*section.length/tau)]),'fold');
    for(const k of sides){
      wire(old,t=>pt(t*2-1,k,-.009),.021,32,8);
      wire(iron,t=>pt(k,t*2-1,.012),.027,24,9);
      wire(ebony,t=>pt(t*1.91-.955,k*.79,-.062),.041,23);
      bend(brass,[pt(k*.799,k,0),pt(k,k,.013),[u+k*(w+.057),h+lift+.064,d+k*(b+.022)]],
        t=>.021-.018*t,9);
    }
    for(let i=-6;i<=6;i++){
      const f=i/6.81;
      wire(i%3?steel:oxide,t=>pt(f,t*2-1,.015),.013,22);
      for(const s of sides){
        const [U,H,V]=pt(f,s,.014);
        bar([U,H,V-.013*s],[U,H,V+.015*s],.021,old);
        stud([U,H,V+.016*s],.021,copper);
      }
    }
    wire(umber,t=>pt(2*t-1,0,.022),.032,22,10);
    wire(old,t=>pt(2*t-1,0,.048),.011,22);
  }
  canopy(-.036,4.608,-.172,.777,.326,.124,.086);
  yield;
  for(const s of sides){
    for(const k of sides){
      block(s*.396,4.389,-.172+k*.183,.061,.356,.062,iron);
      block(s*.396,4.511,-.172+k*.183,.108,.053,.133,old);
    }
    block(s*.396,4.559,-.172,.084,.071,.582,ebony);
    block(0,4.382,-.172+s*.199,.864,.038,.049,old);
    block(0,4.543,-.172+s*.198,.936,.034,.054,copper);
    for(let j=-3;j<=3;j++){
      const a=j*.104;
      for(const k of sides)for(const l of sides){
        bar([a,4.463+k*.078,-.172+s*.203],[a+.053*l,4.463,-.172+s*.203],.009,old);
      }
      stud([a+.053,4.463,-.172+s*.207],.026,oxide);
    }
  }
  // The hand-forged yoke hangs a little lower at the outer end.
  const arm=u=>4.809-.09*u+.036*(u/.748)**4;
  wire(char,t=>{
    const u=-.776+1.481*t;
    return [u,arm(u),.382];
  },.018,32,10);
  for(const s of sides){
    const u=.333*s;
    bend(old,[[u,4.491,.028],[u,4.599,.179],[u,4.752,.241],
      [u,arm(u),.382]],.021,17);
    bend(copper,[[u,4.551,.063],[u,4.649,.263],[u*1.29,arm(u)-.013,.387]],.012,13);
    const U=s<0?-.776:.705;
    stud([U,arm(U),.382],.049,brass);
  }

  // Alternating long and transverse eyes touch at the shoulders, allowing
  // the striker to hang vertically even though the carrier is oblique.
  function link(u,h,d,a,w,b,r){
    hoop(iron,t=>[u+w*cos(t)*cos(a),h+b*sin(t),d+w*cos(t)*sin(a)],r,20,7);
  }
  function lamp(u,h,d,top){
    const bell=[[.073,-.115],[.084,-.103],[.091,-.071],[.095,.035],[.088,.095],[.073,.113]];
    turn(light,u,h,d,bell,8);
    for(const s of sides){
      const q=h+s*.11;
      turn(umber,u,q,d,[[.064,-.024],[.096,-.019],[.099,-.005],[.096,.013],[.057,.023]],8);
      turn(brass,u,q,d,[[.095,-.006],[.102,-.003],[.102,.003],[.095,.007]],8,true);
    }
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      wire(i%2?old:iron,t=>{
        const r=.084+.013*sin(PI*t);
        return [u+r*sin(a),h+(t-.5)*.212,d+r*cos(a)];
      },.008,6);
      if(i%2)continue;
      for(const s of sides){
        const U=u+.092*sin(a),V=d+.092*cos(a);
        bend(old,[[U,h+s*.078,V],[U+.021*cos(a),h+.094*s,V-.021*sin(a)],
          [U+.044*cos(a),h+s*.069,V-.044*sin(a)]],.005,6,6);
      }
    }
    turn(old,u,h,d,[[.019,.113],[.033,.135],[.016,.154],[.014,.166]],14);
    bar([u,h+.148,d],[u,top,d],.009,iron);
    link(u,top,d,0,.025,.031,.006);
    turn(copper,u,h,d,[[.016,-.182],[.026,-.157],[.014,-.142],[.032,-.122]],12);
  }
  for(const u of [-.526,.464])lamp(u,arm(u)-.217,.382,arm(u));
  const armU=1.443;
  bend(iron,[[.891,3.719,-.354],[1.218,3.631,-.227],[1.307,3.514,.014],
    [armU,3.473,.027],[1.517,3.513,.037]],.027,21);
  bend(old,[[1.111,3.234,-.048],[1.283,3.377,.031],[1.327,3.521,.021]],.021,14);
  lamp(armU,3.12,.027,3.473);

  // The flint wheel hangs from the outer truss. Rounded saw cuts, a fixed
  // cheek plate and the dark flint between the jaws distinguish it from a bell.
  canopy(-1.492,3.832,.347,.575,.336,.128,.097);
  for(const k of sides){
    const d=.341+.183*k;
    block(-1.301,3.736,d,1.036,.078,.073,ebony);
    block(-1.36,3.774,d,1.207,.024,.088,old);
    strut(at(-1.002,3.41,d),at(-1.533,3.72,d),.071,ebony);
    bar([-1.044,3.527,d],[-1.714,3.755,d],.017,iron);
    for(const u of [-1.503,-1.749]){
      block(u,3.749,d,.048,.118,.089,iron);
      stud([u,3.744,d+.046*k],.036,copper);
    }
  }
  for(const u of [-1.221,-1.717])block(u,3.793,.347,.062,.047,.573,ebony);
  const wu=-1.284,wh=2.77,wd=.524;
  block(wu,3.725,.341,.118,.087,.536,iron);
  for(let i=0;i<9;i++)link(wu,3.639-i*.082,wd,i%2?PI/2:0,.031,.052,.011);
  link(wu,2.904,wd,PI/2,.037,.052,.011);
  turn(iron,wu,wh,wd,[[.043,.089],[.045,.112],[.032,.129],[.022,.146]],14);
  const teeth=[[-.067,.106],[-.049,.135],[-.026,.144],[.026,.144],[.049,.135],[.067,.106]];
  loft(steel,88,teeth.length,(a,i)=>{
    const [v,r]=teeth[i],R=r+.028*max(0,sin(11*a+.38*i))**1.479;
    return [wu+R*cos(a),wh+R*sin(a),wd+v];
  });
  for(const s of sides){
    lay(shape('pole'),wu,wh,wd+s*.073,.207,.026,.207,...umber,0,PI/2);
    hoop(brass,a=>[wu+.08*cos(a),wh+.08*sin(a),wd+s*.086],.008,24);
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      stud([wu+.055*cos(a),wh+.055*sin(a),wd+s*.086],.022,old);
    }
  }
  bar([wu,wh,wd-.099],[wu,wh,wd+.099],.03,old);
  bend(iron,[[wu,wh,wd-.093],[wu+.126,wh+.066,wd-.092],
    [wu+.161,wh+.075,wd-.046],[wu+.182,wh+.041,wd]],.018,14);
  block(wu+.159,wh+.037,wd,.054,.045,.043,[p.ash,m.ashlar],-.334);
  block(wu+.193,wh+.042,wd,.026,.077,.061,old,-.219);

  relief.finish(x,0,z,yaw);
  for(const [key,{pos,uv,idx,finish}] of draws){
    yield;
    geo[key]=work.surfaceGeometry(pos,uv,idx);
    lay(key,0,0,0,1,1,1,...finish);
  }
}
