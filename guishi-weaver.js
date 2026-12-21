// The awning is cut to the lane. The short northern ribs clear the tea
// seller's roof, while the two longer western ribs shade the timber steps.
function guishiWeaver(work){
  const {geo,mat,put,surfaceGeometry,roundBeam,line,sides}=work;
  const {sin,cos,hypot,PI,min,max,floor}=Math,turn=2*PI;
  const p=guishiPaint,rand=guishiRandom(421017),cx=6.53,cz=-43.34;
  const bay=courtBay(work,cx,cz,-.47),{at,lay}=bay;
  function turned(name,profile,sides){
    work.turned(name,profile,sides);
    geo[name].normalizeNormals();
  }
  const hemp=0x9b7756,flax=0xc9a879,indigo=0x41536a;
  const timber=[p.teak,0x80614a,0x76513a,0x825c40,p.wood];
  const dyes=[0xb68b53,0xab6443,0x7d4637,0x455b67,0x667f75,0x6b4c47,0xd3b78c,0x8e744d];
  const wood=()=>timber[floor(rand()*timber.length)];
  const mix=(a,b,t)=>a+(b-a)*t;
  const strut=(a,b,r,c=wood(),k=mat.bamboo)=>roundBeam(at(...a),at(...b),r,c,k,'pole');
  const trace=(fn,n,r,c,k=mat.cord)=>line(t=>at(...fn(t)),n,r,c,k);

  // Join separate cuts of the same cloth into a single draw. Normals break
  // at selvages. Both skins and each exposed return have their own vertices.
  const cuts=new Map();
  function piece(id,col,kind,n,m,point,reverse=false){
    if(!cuts.has(id))cuts.set(id,{xyz:[],uv:[],idx:[],col,kind});
    const {xyz,uv,idx}=cuts.get(id);
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,s,v]=point(i/n,j/m,i,j),b=xyz.length/3,a=b-n-2;
      xyz.push(x,y,z);uv.push(s,v);
      if(i&&j){
        if(reverse)idx.push(a,b,b-1,a,a+1,b);
        else idx.push(a,b-1,b,a,b,a+1);
      }
    }
  }
  function sew(){
    for(const [id,{xyz,uv,idx,col,kind}]of cuts){
      const key='gsWeaver'+id;
      geo[key]=surfaceGeometry(xyz,uv,idx);
      put(key,0,0,0,1,1,1,col,kind);
    }
  }

  // Rib stations measured from the mast, starting at the west and travelling
  // round the south face. The longer ribs bow more near their scarf joints.
  const ribs=[
    [-5.91,4.145,.32],[-5.47,4.174,2.29],[-4.48,4.279,3.55],
    [-2.88,4.385,4.83],[-.71,4.409,5.35],[1.29,4.292,4.82],
    [3.035,4.224,3.49],[4.58,4.197,2.42],[5.16,4.09,.84],
    [5.33,4.037,-1.03],[4.32,4.084,-2.16],[2.67,4.036,-3.15],
    [.76,3.985,-3.68],[-1.28,3.938,-3.57],[-3.22,4.025,-3.16],
    [-4.61,4.022,-2.19],[-5.63,4.091,-1.22]
  ];
  const dye=[indigo,0x475970,0x38485e,0x485565,0x536076];
  const shade=[1,3,0,4,0,2,1,0,1,2,0,2,1,3,2,0,3];
  function rib(i,t){
    const [x,h,z]=ribs[i%ribs.length],wave=sin(PI*t);
    const y=mix(5.56,h,t)-wave*(.176+.046*sin(i*3.23));
    return [cx+x*t,y,cz+z*t];
  }
  const along=[0,.012,.029,.054,.09,.139,.196,.262,.334,.416,.5,
    .582,.663,.738,.805,.863,.911,.95,.972,.988,1];
  const rows=32,start=.044;
  for(let i=0;i<ribs.length;i++){
    const [x,,z]=ribs[i],length=hypot(x,z);
    const colour=dye[shade[i]],weight=.117+.055*rand(),phase=i*2.914;
    // The slack gathers in the middle of a gore. Both sides come back to
    // the same rib line, including on the underside of the turned binding.
    function canvas(q,t,lift=0){
      const a=rib(i,t),b=rib(i+1,t),bill=sin(PI*q);
      const curl=sin(19*q+2.7*t+phase)+.466*sin(33*q-4*t+.2*phase);
      const stress=.023*sin(PI*t)*curl+.019*sin(9*q+phase+5*t);
      const sag=bill*t*(weight*(.57+.43*t)-stress);
      const pull=.043*t**5*bill*(1.15+.37*sin(17*q+i));
      const kink=.016*t**9*bill*sin(q*29+phase);
      return [mix(a[0],b[0],q)-x*pull/length,mix(a[1],b[1],q)-sag+kink+lift,
        mix(a[2],b[2],q)-z*pull/length,q*1.93,t*length];
    }
    const radial=j=>mix(start,1,j/rows);
    const n=along.length-1,cloth='Gore'+shade[i];
    piece(cloth,colour,mat.cloth,n,rows,(_,v,k)=>canvas(along[k],mix(start,1,v)));
    piece('Facing',0x514b49,mat.cloth,n,rows,(_,v,k)=>canvas(along[k],mix(start,1,v),-.018),true);
    for(const t of [start,1]){
      piece('Welt',0x7a7263,mat.stitch,n,1,(_,v,k)=>canvas(along[k],t,-v*.018),t===start);
    }
    // A doubled band rolls back over the last course. Run the edges on
    // the very same rows as the cloth to keep the piping seated on folds.
    for(const q of [0,.972]){
      const k=q===0?0:n-2;
      piece('Binding',0x354459,mat.cloth,2,rows,(_,v,l)=>canvas(along[k+l],mix(start,1,v),[-.001,.013,-.001][l]));
    }
    piece('Skirt',0x586371,mat.cloth,n,2,(_,v,l)=>canvas(along[l],radial(rows-1+v),.004+.005*sin(PI*v)));
    function hem(u,v=1,h=0){
      const j=min(n-1,floor(n*u));
      return canvas(mix(along[j],along[j+1],n*u-j),v,h);
    }
    line(t=>hem(t,1,-.005),n,.0135,0x897969,mat.stitch);
    line(t=>hem(t,radial(rows-1),.005),n,.0067,0x8e8772,mat.stitch);
    // Faded darning and the folded corner of a salvaged sail. The seam
    // jumps across the repair with a few almost buried transverse stitches.
    if([1,2,4,12,13,16].includes(i)){
      const l=i===2?6:11,j=i===1?27:i===2?19:23;
      const span=i===2?6:4,depth=i===1?3:5;
      const patch=(u,v,h=0)=>hem((l+span*u)/n,radial(j+depth*v),h);
      const pale=i===1||i===13;
      piece(pale?'Darn':'Inset',pale?0x5e6a76:0x344256,mat.cloth,span,depth,(u,v)=>patch(u,v,.0045));
      for(const side of [0,1]){
        line(t=>patch(t,side,.005),span,.007,0x928979,mat.stitch);
        line(t=>patch(side,t,.005),depth,.007,0x968876,mat.stitch);
        for(let l=0;l<8;l++){
          const v=(l+.19+.29*rand())/8;
          roundBeam(patch(side-.036,v,.006),patch(side+.043,v+.03,.005),.0037,flax,mat.stitch,'pin');
        }
      }
    }
    const spar=(t,h=0)=>{
      const [a,y,b]=rib(i,t);
      return [a,y-.068+.018*t+h,b];
    };
    line(t=>spar(.035+.975*t),16,t=>.055-.022*t,wood(),mat.bamboo);
    // Stays bear against the lower collar. Only two long diagonal braces
    // come down below it, where they remain above the stall itself.
    const brace=i===3||i===6;
    const foot=brace?3.388:4.151,reach=brace?.776:.534;
    const end=spar(reach);
    roundBeam([cx+.143*x/length,foot,cz+.143*z/length],end,brace?.085:.037,
      brace?p.wood:p.iron,brace?mat.oak:mat.bamboo,'pole');
    for(const t of [reach,.984]){
      const r=t>.9?.041:.053;
      line(u=>{
        const a=turn*3*u,pt=spar(t+(u-.5)*.11/length);
        return [pt[0]+r*cos(a)*z/length,pt[1]+r*sin(a),pt[2]-r*cos(a)*x/length];
      },24,.0092,hemp,mat.cord);
    }
    const tip=spar(1.011);
    put('bead',...tip,.072,.077,.072,p.ebony,mat.ironwood);
    if(i%3!==1){
      const fall=.064+.111*rand();
      for(const s of sides)line(t=>[tip[0]+s*.033*t,tip[1]-fall*t,tip[2]+s*.022*sin(4*t)],4,.0064,hemp,mat.cord);
    }
  }

  // Iron shoes and a split oak hub retain the ribs. The little ceramic
  // rain cap laps the cut ends of all seventeen panels.
  put('shaft',cx,2.723,cz,.273,5.446,.273,p.wood,mat.ironwood);
  put('foot',cx,0,cz,.914,.925,.914,p.stone,mat.ashlar);
  for(const [h,w,d,k]of [[.334,.389,.132,mat.iron],[.481,.326,.065,mat.iron],
    [3.387,.433,.196,mat.iron],[4.148,.408,.206,mat.oak],[5.306,.663,.202,mat.oak],
    [5.423,.704,.058,mat.iron]]){
    put('gsAxle',cx,h,cz,w,d,w,k===mat.iron?p.iron:p.ebony,k);
    for(const s of sides)put('gsBuckle',cx,h+s*d*.407,cz,w*1.041,.162,w*1.041,p.copper,mat.bronze);
  }
  turned('gsWeaverCrown',[[.105,5.371],[.289,5.411],[.421,5.445],[.43,5.464],
    [.394,5.492],[.245,5.55],[.161,5.56],[.124,5.609],[.111,5.653],[.062,5.667]],36);
  put('gsWeaverCrown',cx,0,cz,1,1,1,0x475451,mat.verdigris);
  put('gsAxle',cx,5.653,cz,.158,.044,.158,p.iron,mat.iron);
  for(const [i,u,d]of [[2,-1.79,1.04],[5,1.09,1.04],[13,-1.987,-1.293]]){
    const [x,h,z]=rib(i,i===2?.661:.875),[X,Y,Z]=at(u,3.311,d);
    line(t=>[mix(x,X,t),mix(h-.054,Y,t)-.128*sin(PI*t),mix(z,Z,t)],12,.015,hemp,mat.cord);
  }


  // The counter and the tall sample press belong to one angled bay.
  // Leave the gap between them open on the west for the shopkeeper.
  const rail=(u,y,d,w,h,b,c=wood(),k=mat.oak)=>lay('rail',u,y,d,w,h,b,c,k);
  function upright(u,d,h,w){
    lay('stile',u,h*.5,d,w,h,w,wood(),mat.ironwood);
    lay('plate',u,.06,d,w*1.22,.12,w*1.21,p.iron,mat.iron);
    for(const y of [.169,h-.178]){
      lay('plate',u,y,d,w*1.12,.052,w*1.13,p.soot,mat.iron);
      lay('pin',u,y,d+w*.562,.027,.02,.027,p.copper,mat.copper,0,PI*.5);
    }
  }
  for(const u of [-1.987,1.479])upright(u,-1.293,3.376,.134);
  for(const u of [-1.79,1.09]){
    upright(u,1.04,3.397,.127);
    lay('plate',u,3.289,.309,.139,.126,3.571,p.wood,mat.oak);
    strut([u,2.788,1.04],[u,3.276,1.793],.061,p.teak,mat.oak);
    strut([u,2.65,1.04],[u,3.266,.295],.061,p.wood,mat.oak);
  }
  rail(-.254,3.291,-1.293,3.882,.151,.133);
  rail(-.354,3.311,1.034,3.411,.107,.145,p.ebony);
  strut([-1.973,3.277,1.912],[1.312,3.277,1.912],.041,p.wood);
  for(const u of [-1.79,1.09]){
    trace(t=>[u+.107*(t-.5),3.29+.082*cos(turn*4*t),1.912+.081*sin(turn*4*t)],31,.013,hemp);
    strut([u,3.299,1.905],[u,3.361,1.037],.016,hemp,mat.cord);
  }
  // Old boards retain their nicks on the front and back edges. Different
  // widths are used for the cutting board, the drawers and the display.
  function boards(u,y,d,w,b,count){
    const step=b/count;
    for(let i=0;i<count;i++){
      const v=d-b*.5+(i+.5)*step;
      lay('gsCounter'+floor(5*rand()),u,y-.038,v,w,.076,step-.004,wood(),mat.plank);
      for(const s of sides)lay('pin',u+s*(w*.5-.098),y-.005,v,.023,.017,.023,p.iron,mat.iron);
    }
  }
  const front=1.892;
  for(const u of [-1.83,-.31,.793]){
    upright(u,1.803,.871,.112);
    if(u!==-1.83)upright(u,1.106,.866,.1);
  }
  for(const u of [-1.815,.785]){
    lay('plate',u,.485,1.47,.079,.724,.747,p.wood,mat.oak);
    for(const y of [.171,.817])lay('plate',u,y,1.464,.142,.094,.838,wood(),mat.oak);
  }
  rail(-.518,.452,1.118,2.65,.628,.088,p.ebony);
  rail(-.518,.511,1.182,2.639,.657,.066,p.soot,mat.inkwood);
  for(const y of [.146,.441,.811])rail(-.518,y,1.816,2.807,.073,.12);
  for(const [u,w]of [[-1.074,1.371],[.24,.941]]){
    lay('plate',u,.295,1.784,w,.258,.079,p.wood,mat.ironwood);
    for(const s of sides)rail(u,.295+s*.085,1.836,w-.084,.023,.036,p.teak);
    for(const s of sides){
      const offset=s*w*.249,x=u+offset,open=offset<0&&u<0?.066:0,d=1.839+open;
      lay('plate',x,.626,d-.039,w*.491,.265,.123,wood(),mat.oak);
      lay('plate',x,.503,d-.357,w*.446,.042,.537,p.ebony,mat.oak);
      for(const edge of sides){
        lay('plate',x+edge*w*.214,.603,d-.361,.027,.175,.544,p.wood,mat.oak);
        rail(x+edge*w*.214,.478,1.479,.048,.045,.582,p.ebony);
      }
      lay('plate',x,.654,d+.032,.096,.112,.027,p.iron,mat.bronze);
      lay('bead',x,.671,d+.059,.049,.043,.049,p.brass,mat.bronze);
      lay('gsLoop',x,.624,d+.067,.082,.107,.091,p.copper,mat.bronze,0,.139);
    }
  }
  boards(-.519,.927,1.461,2.938,.927,4);
  // A sliding paper screen behind the samples catches a little of the
  // lamplight. Most of it is hidden by the rolls, dividers and shadows.
  guishiWindow(work,bay,-.398,1.779,-1.482,2.973,1.809,5,2,1);
  for(const h of [.236,.864,2.582,2.803])rail(-.254,h,-1.153,3.428,.086,.636,wood(),mat.oak);
  for(const u of [-1.714,-.654,.397,1.204]){
    lay('stile',u,1.374,-.871,.075,2.459,.094,wood(),mat.ironwood);
    lay('plate',u,.528,-1.174,.059,.565,.551,p.wood,mat.oak);
  }
  for(const [x,w,h]of [[-1.187,1.05,1.418],[-1.187,1.05,1.998],[-.124,1.05,1.606],
    [.789,.804,1.238],[.789,.804,1.989]]){
    rail(x,h,-1.131,w,.058,.552);
    rail(x,h-.014,-.852,w+.021,.055,.048,p.elm);
  }
  for(let i=0;i<11;i++){
    const u=-1.795+.304*i;
    lay('stile',u,.517,-1.409,.3,.575,.047,wood(),mat.oak);
  }

  // The section folds back into the open edge of the bolt. The end grain
  // of the fold is closed separately so the long face stays rounded.
  const fold=[
    [-.478,.181],[-.458,.398],[-.402,.468],[-.107,.488],[.346,.484],
    [.459,.428],[.491,.32],[.502,.172],[.482,.041],[.414,-.049],
    [.465,-.094],[.481,-.254],[.464,-.393],[.398,-.456],
    [-.349,-.48],[-.448,-.413],[-.49,-.232],[-.492,.016]
  ];
  for(let variant=0;variant<2;variant++){
    const xyz=[],uv=[],idx=[],count=fold.length,n=12;
    for(let i=0;i<=n;i++){
      const edge=i===0||i===n,flare=sin(PI*i/n);
      const x=edge?i/n-.5:(i-1)/10*.95-.475;
      for(let j=0;j<count;j++){
        const [z,y]=fold[j],a=xyz.length/3,b=i*count+(j+1)%count;
        const ripple=sin(x*21+z*2+variant)*.012+cos(x*9-y*2)*.012;
        xyz.push(x+.006*sin(4*z+y*2+variant),y*(edge?.772:1)+ripple,z*(.96+.04*flare)+.007*cos(19*x+y));
        uv.push(x+.5,j/count);
        if(i)idx.push(a-count,b-count,a,b-count,b,a);
      }
    }
    for(const i of [0,n]){
      const mid=xyz.length/3;
      xyz.push(i/n-.5,0,0);uv.push(.5,.5);
      for(let j=0;j<count;j++){
        const a=i*count+j,b=i*count+(j+1)%count;
        if(i)idx.push(mid,a,b);else idx.push(mid,b,a);
      }
    }
    geo['gsWeaverFold'+variant]=surfaceGeometry(xyz,uv,idx);
  }
  function stack(x,y,d,w,b,scheme,h){
    for(const [i,tint]of scheme.entries()){
      const a=x+.065*(rand()-.5),v=d+.051*(rand()-.5);
      const width=w*(.902+.118*rand()),depth=b*(.932+.109*rand());
      const t=h*(.913+.19*rand());
      const yaw=-.47+.159*(rand()-.5);
      put('gsWeaverFold'+i%2,...at(a,y+t*.472,v),width,t,depth,dyes[tint],mat.cloth,yaw);
      // A few wrapped pieces still carry the plain bast packing bands.
      if(i%3===1){
        const [X,,Z]=at(a,0,v),local=courtBay(work,X,Z,yaw);
        for(const s of sides){
          const u=width*s*.301;
          local.lay('plate',u,y+t*.493,depth*.487,.022,t*.946,.011,flax,mat.stitch);
          local.lay('plate',u,y+t*.959,0,.022,.009,depth*.979,flax,mat.stitch);
        }
      }
      y+=.928*t;
    }
  }
  stack(-1.164,.927,1.511,.804,.656,[3,4,0,6],.085);
  stack(.287,.927,1.486,.847,.618,[2,0,1,7,6,0],.098);
  stack(-1.183,.907,-1.113,.851,.456,[1,7,0,6],.114);
  stack(-1.186,1.447,-1.123,.797,.439,[4,3,7],.128);
  stack(.777,2.018,-1.11,.646,.414,[5,6,0,2],.109);
  stack(-.092,.908,-1.132,.821,.444,[7,3,6,1,2],.113);


  // The short tail, half turn over a bamboo rod, and hanging length form
  // one continuous textile. The folds gather below the weight of the rod.
  function hanging(id,x,y,d,w,h,col,seed){
    const n=28,m=30,rad=.038;
    function textile(u,t,inset=0){
      const theta=PI*max(0,min(1,(t-.2)*5)),r=rad-inset;
      const back=max(0,1-t*5),v=max(0,(t-.4)/.6),f=back*.4+v;
      const a=turn*u+.32*sin(4*f+seed)*sin(PI*u);
      const bend=(.051*sin(2.16*a+seed)+.019*sin(4.23*a+2.01*seed)+.008*cos(6.39*a))*w;
      const wave=sin(PI*v);
      const X=x+(u-.5)*w+.024*f*sin(3*v+seed)+.03*wave*(u-.5);
      const Y=y+r*sin(theta)-.36*back*h-v*h+v**3*(.029*sin(7*u+seed)+.019*cos(11*u+seed));
      const D=d-r*cos(theta)+bend*f+.04*wave+.013*f*f*sin(8*a+seed);
      return [...at(X,Y,D),u*w,(.8*h+PI*r)*t];
    }
    const cut=(a,b,pt,reverse)=>piece('Silk'+id,col,mat.cloth,a,b,pt,reverse);
    for(const s of [0,1]){
      cut(n,m,(u,t)=>textile(u,t,s*.008),!!s);
      cut(1,m,(v,t)=>textile(s,t,v*.008),!s);
      cut(n,1,(u,v)=>textile(u,s,v*.008),!s);
    }
    for(const j of [m-2,m]){
      line(t=>textile(t,j/m),n,.007,j===m?hemp:flax,mat.stitch);
    }
    for(let i=0;i<16;i++){
      const u=(i+.45+.27*rand())/16,len=.018+.033*rand(),q=textile(u,1);
      roundBeam(q,[q[0]+.007*sin(i),q[1]-len,q[2]+.006*cos(i)],.0037,flax,mat.stitch,'pin');
    }
  }
  strut([-1.823,2.786,.369],[1.174,2.786,.369],.034,p.elm);
  for(const u of [-1.79,1.09])strut([u,2.75,.369],[u,3.319,.369],.019,hemp,mat.cord);
  hanging(0,-.477,2.786,.369,.487,1.471,0xb47c48,1);
  hanging(1,.038,2.786,.369,.456,1.145,0xb4976d,3);
  hanging(2,.65,2.786,.369,.654,1.809,0x535f68,0);
  strut([-.846,.946,front+.066],[.036,.946,front+.066],.035,p.teak);
  for(const u of [-.817,.009])rail(u,.918,front+.032,.068,.071,.168,p.iron,mat.iron);
  hanging(3,-.416,.946,front+.066,.559,.566,0x47736e,2.2);

  // Narrow rods through dyed cloth. Each spiral ends at a cut bamboo
  // core, with a binding a short way below the uneven outer lip.
  function bolt(a,b,r,c,twist){
    const start=at(...a),end=at(...b);
    const dir=end.map((x,j)=>x-start[j]),l=hypot(...dir);
    const [dx,dy,dz]=dir.map(x=>x/l),k=hypot(dy,dz);
    const basis=(v,R,t)=>[start[0]+dx*v+k*R*cos(t),
      start[1]+dy*v-R*(dy*dx*cos(t)+dz*sin(t))/k,
      start[2]+dz*v+R*(dy*sin(t)-dz*dx*cos(t))/k];
    roundBeam(start,end,r,c,mat.cloth,'gsAxle');
    roundBeam(start,basis(l+.041,0,0),r*.224,p.elm,mat.bamboo,'pole');
    roundBeam(basis(l+.04,0,0),basis(l+.042,0,0),r*.148,p.soot,mat.inkwood,'pin');
    line(t=>basis(l+.0015,r*(.249+.737*t),turn*2.83*t+twist),46,.0038,hemp,mat.stitch);
    line(t=>basis(.77*l+.028*t,r,turn*2*t+twist),30,.008,flax,mat.cord);
    const tail=basis(.77*l+.028,r,twist);
    roundBeam(tail,[tail[0]-.018,tail[1]-.072,tail[2]+.022],.008,flax,mat.cord,'pin');
  }
  function hamper(u,d,r,h){
    const profile=[[.04,.002],[.735,0],[.792,.025],[.811,.171],[.99,.949],[.979,.995],
      [.925,1],[.892,.937],[.736,.116],[.698,.091],[.04,.087]];
    if(!geo.gsWeaverHamper)turned('gsWeaverHamper',profile,30);
    lay('gsWeaverHamper',u,0,d,r,h,r,0x96714d,mat.wicker);
    lay('gsAxle',u,.051*h,d,1.414*r,.083*h,1.414*r,p.teak,mat.wicker);
    for(const v of [.069,.182,.84,.964]){
      const size=2*r*(.798+.21*v);
      lay('gsHoop',u,v*h,d,size,size,.546,0x7f5238,mat.bamboo,0,PI*.5);
    }
    for(let i=0;i<17;i++){
      const t=turn*i/17,a=sin(t)*r,b=cos(t)*r;
      strut([u+a*.79,.04*h,d+b*.79],[u+a*.99,.956*h,d+b*.99],.009,hemp);
    }
    for(const s of sides)trace(t=>[u+s*.957*r,.865*h+.209*sin(PI*t),d+.294*r*cos(PI*t)],
      14,.016,hemp);
  }
  for(const [u,d,r,h]of [[1.429,1.591,.407,.642],[-2.176,.068,.334,.487]]){
    hamper(u,d,r,h);
    for(let i=0;i<5;i++){
      const a=i*turn/5+.34,x=r*cos(a),z=r*sin(a),v=.89+.56*rand();
      bolt([u+x*.439,h*.082,d+z*.439],[u+x*.832,v,d+z*.832],r*(.204+.049*rand()),dyes[(i+(r>.4?1:3))%8],a);
    }
  }
  for(const [i,[x,y]]of [[-1.44,2.139],[-1.207,2.143],[-.968,2.143],[-1.316,2.331],[-1.079,2.338]].entries()){
    bolt([x,y,-1.353],[x,y,-.801-.036*rand()],.114,dyes[[1,3,7,5,0][i]],i*1.7);
  }

  // Paper lamps are tied to the same projecting pole. Two are lit and
  // the closed one keeps the natural, darker tint of the oiled paper.
  function lamp(u,y,d,s,h,tint,lit){
    const [x,,z]=at(u,y,d);
    guishiLantern(work,x,y,z,s,h,3.282-y-h*.5,tint,lit);
    put('pole',x,y-.652*h,z,.191*s,.077*h,.191*s,0x864531,mat.cord);
    const edge=(t,a)=>{
      const k=2*t-1;
      const r=s*(.327+.157*(1-k*k)**.532)*(1+.018*cos(12*a));
      return [x-r*sin(a),y+k*h*.5,z+r*cos(a)];
    };
    for(let j=0;j<8;j++){
      const a=j*PI*.25+.214*u;
      line(t=>edge(t,a),12,.0057,0x875934,mat.bamboo);
    }
    for(const v of [.143,.83])line(t=>edge(v,t*turn),26,.005,0xa06b43,mat.stitch);
  }
  lamp(-1.438,2.759,1.912,.406,.337,0xe29d55,true);
  lamp(-.873,2.864,1.912,.514,.427,0xf5c580,true);
  lamp(-.137,2.681,1.912,.447,.379,0x845341,false);
  lamp(.697,2.809,1.912,.346,.529,0xb47c4c,false);
  // One short stamped ticket per consignment, pinned through a cord.
  for(const [u,y,d]of [[-1.365,1.212,1.822],[.437,1.222,1.793],[-1.493,1.419,-.811]]){
    const pitch=.115+.16*rand();
    lay('plate',u,y-.103,d+.037,.103,.179,.008,0xd1ae7c,mat.paper,0,-pitch);
    lay('plate',u+.015,y-.15,d+.043+.047*sin(pitch),.04,.039,.005,p.red,mat.cloth,0,-pitch);
    strut([u,y+.03,d-.045],[u,y-.05,d+.044],.006,hemp,mat.cord);
  }


  // A lower lean-to keeps the dye stove out of the rain. Its sail turns
  // down over the front pole, pulling taut at the three rope fastenings.
  const eave=1.298;
  for(const u of [1.971,3.409])upright(u,eave,2.669,.102);
  upright(3.409,-1.293,3.335,.109);
  rail(2.46,3.227,-1.293,2.202,.113,.124);
  strut([1.711,2.63,eave],[3.59,2.63,eave],.053,p.teak);
  for(const x of [1.971,3.409]){
    strut([x,3.24,-1.293],[x,2.641,eave],.049,p.wood,mat.oak);
    strut([x,2.123,eave],[x,2.769,.62],.043,p.teak);
  }
  const cover=(u,v,h=0)=>{
    const t=min(v*1.1,1),flap=max(0,11*v-10);
    const slack=sin(PI*t),ripple=sin(2*PI*u)**2;
    const dx=.017*sin(17*u+v)*slack;
    const lift=.022*ripple*sin(21*u+v)*t-.089*ripple*slack;
    const y=3.314-.621*t+lift-flap*(.173+.064*ripple)-h;
    const d=-1.396+2.787*t+.048*flap-.019*h;
    return [...at(1.727+1.825*u+dx,y,d),u*1.825,v*3];
  };
  for(const s of [0,1]){
    piece('Awning',0x455b60,mat.cloth,28,22,(u,v)=>cover(u,v,s*.014),!!s);
    piece('Awning',0x455b60,mat.cloth,1,22,(t,v)=>cover(s,v,t*.014),!s);
    piece('Awning',0x455b60,mat.cloth,28,1,(u,t)=>cover(u,s,t*.014),!s);
  }
  for(const v of [10/11,1])line(t=>cover(t,v),28,.012,0x89765a,mat.stitch);
  for(const u of [.14,.519,.92]){
    line(t=>cover(u,t*10/11),19,.009,0x506969,mat.stitch);
    roundBeam(cover(u,1),at(1.727+1.825*u,2.63,eave),.014,hemp,mat.cord,'pin');
  }
  for(const x of [1.754,3.287]){
    upright(x,-.885,1.304,.083);
    upright(x,-.405,1.302,.083);
  }
  boards(2.529,1.363,-.645,1.823,.675,3);
  rail(2.526,.431,-.645,1.589,.059,.543);
  stack(2.092,1.362,-.629,.764,.531,[2,7,5],.115);
  stack(2.93,1.362,-.624,.673,.488,[4,3,6,0],.114);
  strut([1.814,2.868,.178],[3.498,2.868,.178],.033);
  for(const x of [1.971,3.409])strut([x,2.868,.178],[x,2.988,.178],.017,hemp,mat.cord);
  hanging(4,3.168,2.868,.178,.479,1.577,0x735147,1.26);
  hanging(5,2.039,2.868,.178,.391,1.119,0x5b7369,.717);

  // The brazier has a clay liner and an iron dye pot. A dark floating
  // skin of indigo below the rim leaves the inside wall exposed.
  const tub=2.647,depth=.607;
  turned('gsWeaverStove',[[.055,.019],[.342,0],[.362,.037],[.359,.123],[.331,.148],
    [.329,.445],[.353,.481],[.347,.524],[.298,.532],[.275,.454],[.267,.079],[.055,.075]],32);
  turned('gsWeaverVat',[[.044,.532],[.185,.565],[.299,.659],[.353,.774],[.357,.857],
    [.384,.925],[.381,.944],[.343,.942],[.329,.902],[.329,.784],[.281,.69],[.182,.597],[.046,.564]],36);
  lay('gsWeaverStove',tub,0,depth,1,1,1,0x7d4833,mat.pottery);
  lay('gsWeaverVat',tub,0,depth,1,1,1,p.iron,mat.iron);
  lay('gsAxle',tub,.826,depth,.676,.038,.676,0x2d3e50,mat.jade);
  lay('gsAxle',tub,.468,depth,.581,.049,.581,p.soot,mat.coal);
  for(let i=0;i<8;i++){
    const a=turn*i/8,r=.182+.079*rand();
    lay('ember',tub+r*sin(a),.505+.019*rand(),depth+r*cos(a),.119,.09,.121,
      i%3===0?0xc57143:p.soot,i%3===0?mat.emberHot:mat.coal);
  }
  for(const s of sides){
    strut([tub+s*.251,.496,depth],[tub+s*.243,.673,depth],.032,p.soot,mat.iron);
    trace(t=>[tub+s*(.345+.119*sin(PI*t)),.859+.049*sin(PI*t),depth+.096*cos(PI*t)],12,.017,p.iron,mat.iron);
  }
  strut([tub-.103,.775,depth-.025],[tub+.443,1.447,depth-.207],.025,p.elm);
  sew();
}
