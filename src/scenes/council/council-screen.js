// A freestanding tribunal front. All distances are in hall metres.
function councilScreen(work){
  const {T,put,geo,mat,turned,patch,surfaceGeometry,sides,joinery,roundBeam}=work;
  const {sin,cos,PI}=Math, tau=2*PI;
  const wood=mat.lacquer, metal=mat.gilt, patina=mat.steel;
  const dark=0x3a2221, oxblood=0x682824, red=0x913923, cedar=0x915033;
  const bronze=0x995d33, honey=0xcd9047, gold=0xe9b360, rim=0xf3c271;
  const iron=0x352a29, green=0x3f594b, jade=0x287565, glaze=0x70cbc3;
  const cy=2.21, cz=-11.348;
  const panel=(x,y,z,w,h,d,c,k=wood,ry=0,rz=0)=>joinery(x,y,z,w,h,d,c,k,ry,rz);
  const bead=(x,y,z,d,c,k=metal)=>put('bead',x,y,z,d,d,d*.72,c,k);

  // The face of each casting sweeps between two bevelled edges. Collect the
  // different outlines by finish so the openwork doesn't cost a draw per leaf.
  const castings=new Map();
  function curve(points,steps,z){
    const spline=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',.45);
    return spline.getPoints(steps).map(({x,y,z:w},i)=>[x,y,
      typeof z==='function'?z(i/steps):z,Math.max(.001,w)]);
  }
  function cast(path,depth,c,k=metal){
    if(!castings.has(c))castings.set(c,{xyz:[],uv:[],idx:[],k});
    const {xyz,uv,idx}=castings.get(c);
    // Local coordinates across the strip. The first and last edges are
    // duplicated for a sharp shoulder where the flat back meets the sides.
    const section=[[-1,-1],[1,-1],[1,-.34],[.81,-.09],[0,.055],[-.81,-.09],[-1,-.34],[-1,-1]];
    const n=section.length,base=xyz.length/3;
    for(let i=0;i<path.length;i++){
      const [x,y,z,w]=path[i],a=path[i-1]||path[i],b=path[i+1]||path[i];
      const dx=b[0]-a[0],dy=b[1]-a[1],s=w/Math.hypot(dx,dy);
      for(let j=0;j<n;j++){
        const [u,v]=section[j],p=xyz.length/3;
        xyz.push(x-u*dy*s,y+u*dx*s-cy,z+v*depth-cz);
        uv.push(i/(path.length-1),u*.5+.5);
        if(i&&j)idx.push(p-n-1,p-n,p,p-n-1,p,p-1);
      }
    }
    const end=base+n*(path.length-1);
    for(let i=1;i<n-2;i++)idx.push(base,base+i+1,base+i,end,end+i,end+i+1);
  }
  function edging(path,fraction,width,c,k=metal){
    cast(path.map(([x,y,z,w],i)=>{
      const a=path[i-1]||path[i],b=path[i+1]||path[i],dx=b[0]-a[0],dy=b[1]-a[1];
      const d=fraction*w/Math.hypot(dx,dy);
      return [x-d*dy,y+d*dx,z+.006,Math.min(width,w*.3)];
    }),.017,c,k);
  }

  // Three deep pierced sickle-shaped leaves grow out of the axle at
  // different heights. The tips and the short return ribs embrace a void.
  function blade(roll,reach,crown,offset){
    function spin([x,y,z,w]){
      return [cos(roll)*x-sin(roll)*y,cy+sin(roll)*x+cos(roll)*y,z,w];
    }
    const face=cz+.054+offset;
    const stem=curve([[-.169,.587,.035],[.078,.629,.063],[.333,.735,.077],
      [.424,.911,.068],[.365,1.049,.095],[.187,1.171,.079],[-.053,1.208,.021]],
      30,t=>face+.023*sin(PI*t)-.017*t).map(spin);
    cast(stem,.085,bronze);
    edging(stem,.64,.013,glaze,mat.aqua);
    edging(stem,-.71,.009,gold);
    const arc=[];
    for(let i=0;i<=48;i++){
      const f=i/48,a=.69+reach*f;
      const lobe=Math.exp(-(((f-.32)*6)**2));
      const w=.017+.057*sin(PI*f)**.68+.066*lobe+.018*sin(PI*f*3.2)**2;
      const r=1.329-w+.018*sin(4*PI*f)+crown*sin(PI*f)+.024*lobe*cos(29*f);
      arc.push(spin([r*cos(a),r*sin(a),face+.007+.02*sin(tau*f+.32),w]));
    }
    cast(arc,.093,honey);
    edging(arc,-.71,.014,glaze,mat.aqua);
    edging(arc,.69,.011,glaze,mat.aqua);
    const returnLeaf=curve([[1.003,.821,.012],[.816,.798,.05],[.607,.763,.043],
      [.474,.802,.029],[.393,.928,.01]],22,t=>face-.015-.029*t).map(spin);
    cast(returnLeaf,.06,bronze);
    edging(returnLeaf,.54,.01,glaze,mat.aqua);
    const spur=curve([[.558,.758,.009],[.724,.732,.034],[.829,.753,.034],
      [.922,.799,.005]],12,t=>face-.007+.019*sin(t*PI)).map(spin);
    cast(spur,.049,green,patina);
    edging(spur,.31,.006,gold);
    const claw=curve([[-.009,1.263,.009],[.13,1.19,.046],[.279,1.179,.069],
      [.39,1.133,.055],[.514,1.106,.007]],19,t=>face+.035+.016*sin(t*PI)).map(spin);
    cast(claw,.064,bronze);
    edging(claw,.56,.009,rim);
    const [x,y]=spin([.269,1.18]);
    put('pin',x,y,face+.049,.121,.043,.121,gold,metal,0,0,PI/2);
    bead(x,y,face+.071,.069,jade,mat.china);
    for(let j=0;j<3;j++){
      const [x,y,z]=arc[23+j*3];
      bead(x,y,z+.006,.033+j*.004,bronze);
    }
    const channel=arc.slice(31,46).map(([x,y,z,w],i)=>[x,y,z+.005,.25*w*sin(PI*(i+.5)/15)]);
    cast(channel,.017,bronze);
    edging(channel,0,.004,rim);
    // Dowels terminate inside the red panel. Bearings on the lower leaf
    // are set above the plinth so the free edge can overhang the dais.
    for(const i of [7,34]){
      const [x,y,z]=arc[i];
      if(y>1.17)roundBeam([x,y,-11.55],[x,y,z-.029],.057,iron,patina,'pole');
    }
  }
  blade(0,1.77,.007,0);
  blade(2.075,1.616,-.009,-.009);
  blade(4.21,1.37,0,.009);

  // The axle is turned about Z. Recessed enamel, toothed washers and a
  // sprigged sunburst sit at distinct depths inside its dark bronze collar.
  function collar(name,profile,c,k=metal,segments=72){
    turned(name,profile,segments);
    put(name,0,cy,cz,1,1,1,c,k,0,0,PI/2);
  }
  put('drum',0,cy,cz-.057,1.219,.153,1.219,iron,patina,0,0,PI/2);
  collar('daisCarrier',[[.504,-.06],[.627,-.064],[.649,-.039],[.655,.026],
    [.648,.063],[.622,.077],[.591,.079],[.564,.062],[.517,.062],[.498,.041],[.504,-.06]],bronze);
  collar('daisRace',[[.416,-.009],[.536,-.006],[.543,.031],[.525,.061],
    [.509,.069],[.483,.062],[.466,.038],[.417,.029],[.416,-.009]],honey);
  collar('daisHub',[[.113,-.036],[.269,-.024],[.311,.027],[.3,.069],
    [.278,.082],[.24,.076],[.223,.053],[.118,.042],[.113,-.036]],gold,metal,56);
  collar('daisNave',[[.057,.01],[.128,.014],[.145,.049],[.136,.073],
    [.101,.088],[.062,.076],[.057,.01]],bronze,metal,40);
  const polar=(a,r,z,w)=>[r*cos(a),cy+r*sin(a),cz+z,w];
  for(const [r,z,count,width] of [[.629,.082,3,.014],[.559,.066,3,.009],[.258,.085,1,.009]]){
    for(let i=0;i<count;i++){
      const length=60/count+12;
      const stripe=Array.from({length:length+1},(_,j)=>{
        const a=(i+.024+.952*j/length)*tau/count+.183;
        return polar(a,r,z,width);
      });
      cast(stripe,.021,glaze,mat.aqua);
    }
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32+.053;
    const [x,y,z]=polar(a,.453,.052);
    put('plate',x,y,z,.094,.044,.056,i%4===0?gold:bronze,metal,0,a);
    if(i%4===0){
      const [x,y,z]=polar(a,.579,.07);
      bead(x,y,z,.041,rim);
    }
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    const petal=Array.from({length:10},(_,j)=>{
      const t=j/9;
      return polar(a+.365*t,.265+.154*t,.062+.015*sin(PI*t),.005+.037*sin(PI*t)**.81);
    });
    cast(petal,.06,i%2?bronze:honey);
    if(i%2===0)edging(petal,.28,.006,gold);
    const [x,y,z]=polar(a,.189,.043);
    put('shield',x,y,z,.087,.042,.089,honey,metal,0,a+.32);
  }
  put('orb',0,cy,cz+.066,.158,.158,.101,jade,mat.china);
  put('bead',0,cy,cz+.111,.061,.061,.032,glaze,mat.aqua);

  // The deck behind the front panel continues the upper seating floor.
  // The rear 75 cm of the table has no skirting at the knee.
  panel(0,1.078,-12.004,4.18,.108,1.112,dark);
  panel(0,1.155,-12.005,4.146,.052,1.089,bronze,metal);
  panel(0,2.097,-12.024,4.048,1.89,.998,oxblood);
  put('box',0,3.051,-12.008,4.174,.13,1.12,cedar,wood);
  panel(0,3.03,-12.009,4.195,.022,1.116,honey,metal);
  panel(0,2.412,-11.597,2.889,2.505,.158,dark);
  panel(0,2.393,-11.503,1.316,2.477,.126,oxblood);
  panel(0,1.5,-11.501,2.733,.68,.074,red);
  panel(0,1.798,-11.474,2.757,.064,.051,bronze,metal);
  for(const side of sides){
    panel(side*.976,2.704,-11.511,.725,1.78,.069,0x4f201e);
    panel(side*1.653,2.089,-11.504,.649,1.877,.088,red);
    panel(side*1.363,2.405,-11.48,.093,2.48,.093,cedar);
    panel(side*1.308,2.598,-11.459,.036,1.955,.067,honey,metal);
    panel(side*1.82,2.111,-11.459,.042,1.88,.043,bronze,metal);
    panel(side*1.636,1.299,-11.451,.422,.141,.042,oxblood);
    panel(side*1.638,1.38,-11.438,.376,.025,.04,honey,metal);
    panel(side*1.635,2.867,-11.446,.388,.039,.039,honey,metal);
    panel(side*1.631,2.952,-11.474,.48,.124,.076,cedar);
    // The narrow lacquered wing is incised around its raised centre boss.
    const X=side*1.694;
    for(const v of sides){
      const Y=2.177+v*.512;
      panel(X,Y,-11.451,.218,.222,.041,oxblood,wood,0,PI/4);
      panel(X,Y,-11.427,.124,.124,.022,bronze,metal,0,PI/4);
      put('shield',X,Y,-11.413,.07,.107,.036,gold,metal);
      for(const u of sides){
        panel(X+.073*u,2.177+.264*v,-11.451,.021,.388,.038,bronze,metal);
        panel(X+.051*u,2.177+.053*v,-11.448+.0012*u+.0025*v,.016,.136,.034,bronze,metal,0,-u*v*.75);
      }
    }
    put('bead',X,2.177,-11.427,.046,.057,.039,honey,metal);
    // Recessed end panels are framed all the way back to the step.
    const yaw=side*PI/2;
    panel(side*2.028,2.09,-12.092,.738,1.67,.041,red,wood,yaw);
    for(const z of [-12.463,-11.729]){
      panel(side*2.05,2.083,z,.076,1.849,.089,dark,wood,yaw);
      panel(side*2.092,2.083,z,.022,1.696,.021,honey,metal,yaw);
    }
    for(const y of [1.294,2.103,2.905]){
      panel(side*2.063,y,-12.093,.682,.074,.067,cedar,wood,yaw);
      panel(side*2.092,y,-12.093,.623,.017,.025,bronze,metal,yaw);
    }
    for(const y of [1.693,2.507]){
      panel(side*2.053,y,-12.097,.392,.392,.046,bronze,metal,yaw,PI/4);
      panel(side*2.075,y,-12.097,.317,.317,.026,oxblood,wood,yaw,PI/4);
      put('shield',side*2.091,y,-12.097,.124,.218,.064,gold,metal,yaw);
    }
    for(const z of [-11.737,-12.439]){
      panel(side*1.964,3.349,z,.112,.536,.102,dark);
      panel(side*1.964,3.153,z,.17,.084,.148,bronze,metal);
      panel(side*1.964,3.58,z,.184,.096,.178,cedar);
    }
    panel(side*1.964,3.676,-12.058,.16,.205,.987,cedar);
    panel(side*2.043,3.696,-12.097,.808,.052,.032,bronze,metal,yaw);
    panel(side*1.964,3.302,-12.075,.073,.525,.738,cedar);
    // Relief on both returns of the table, above the seating floor.
    for(let j=0;j<3;j++){
      const z=-12.31+.224*j;
      panel(side*2.008,3.35,z,.157,.157,.031,honey,metal,yaw,PI/4);
      panel(side*2.024,3.35,z,.116,.116,.02,green,patina,yaw,PI/4);
      put('bead',side*2.039,3.35,z,.052,.052,.052,gold,metal);
    }
  }
  for(const x of [-1.35,0,1.35]){
    panel(x,2.113,-12.528,1.227,1.711,.049,cedar);
    panel(x,2.113,-12.546,1.163,1.626,.034,oxblood);
    for(const s of sides){
      panel(x+.558*s,2.107,-12.561,.022,1.543,.014,bronze,metal);
      panel(x,2.107+.769*s,-12.562,1.11,.022,.014,bronze,metal);
      for(const u of sides){
        panel(x+.461*u,2.107+.674*s,-12.56,.122,.122,.016,honey,metal,0,PI/4);
        panel(x+.461*u,2.107+.674*s,-12.564,.077,.077,.011,green,patina,0,PI/4);
      }
    }
  }
  for(const x of [-.89,0,.89]){
    panel(x,3.38,-11.703,.868,.401,.061,oxblood);
    for(const yy of [3.191,3.563])panel(x,yy,-11.741,.818,.022,.031,honey,metal);
  }

  // Pierced sprays. The ribbons of foliage grow out of the stiles and
  // bridge the dark recessed field, with airy gaps between adjoining curls.
  for(const s of sides){
    function spray(points,n,d,c,front,lip=false){
      const path=curve(points,n,t=>front+.009*sin(t*PI)).map(([x,y,z,w])=>[s*x,cy+y,z,w]);
      cast(path,d,c);
      if(lip)edging(path,.17,.0055,rim);
    }
    spray([[1.313,-.556,.028],[1.223,-.347,.041],[.99,-.209,.033],[.817,-.211,.026],
      [.734,-.106,.029],[.836,-.012,.025],[.929,-.09,.024],[.878,-.131,.014]],
      34,.055,honey,-11.389,true);
    spray([[1.301,-.448,.018],[1.232,-.148,.03],[1.128,.043,.047],[.899,.182,.028],
      [.851,.345,.026],[.99,.417,.037],[1.081,.316,.031],[1.017,.236,.029],[.954,.28,.015]],
      38,.065,honey,-11.383,true);
    spray([[1.301,.479,.031],[1.2,.547,.043],[1.075,.563,.026],[.933,.546,.039],
      [.812,.629,.026],[.805,.797,.034],[.967,.843,.037],[1.008,.727,.025],[.928,.687,.026],[.916,.745,.011]],
      38,.05,honey,-11.397,true);
    spray([[1.326,.077,.019],[1.215,.155,.027],[1.158,.354,.035],[1.245,.621,.041],
      [1.202,.884,.054],[1.054,1.012,.037],[.958,1.007,.014]],
      29,.06,bronze,-11.392,true);
    spray([[1.294,1.333,.025],[1.144,1.158,.027],[.938,1.114,.029],[.787,1.223,.03],
      [.844,1.318,.023],[.928,1.283,.02],[.924,1.235,.009]],27,.055,honey,-11.396);
    spray([[.644,.128,.028],[.843,.287,.03],[.754,.508,.034],[.631,.478,.027],[.642,.37,.01]],
      19,.045,bronze,-11.377);
    for(const [x,y,a,r] of [[1.201,-.324,3.1,.216],[1.109,.046,2.89,.19],[1.169,.236,1.12,.18],
      [.925,.521,2.72,.187],[1.214,.62,2.37,.211],[1.13,1.124,.92,.166],[.827,.69,2.29,.153],
      [.863,.208,1.9,.125],[1.157,.846,3,.157],[.973,-.214,-2.62,.143]]){
      const leaf=[];
      for(let j=0;j<=8;j++){
        const t=j/8,bend=t*(1-t)*.78;
        leaf.push([s*(x+r*(cos(a)*t-sin(a)*bend)),cy+y+r*(sin(a)*t+cos(a)*bend),
          -11.375+.014*sin(PI*t),.004+r*.24*sin(PI*t)**.81]);
      }
      cast(leaf,.046,gold);
      edging(leaf,0,.005,bronze);
    }
    for(const [x,y] of [[1.226,-.335],[1.204,.549],[1.231,.877],[1.158,.271],[1.152,1.156]]){
      roundBeam([s*x,cy+y,-11.509],[s*x,cy+y,-11.408],.026,bronze,metal,'pin');
      bead(s*x,cy+y,-11.367,.056,gold);
    }
    // Above the roundel the screen stays dark under the oversailing beam.
    panel(s*.981,3.574,-11.454,.679,.048,.053,bronze,metal);
    panel(s*.981,3.62,-11.54,.71,.066,.173,cedar);
    panel(s*1.665,3.327,-11.575,.054,.62,.086,green,patina,0,s*.544);
    panel(s*1.665,3.327,-11.523,.023,.599,.032,bronze,metal,0,s*.544);
    panel(s*1.706,3.419,-11.558,.038,.382,.064,green,patina,0,-s*.852);
    panel(s*1.628,3.355,-11.519,.087,.087,.052,honey,metal,0,PI/4);
  }

  // Flared bronze bases, crossed bracket arms and folded gilded corner straps.
  const foot=[[.124,0],[.15,.012],[.15,.062],[.128,.083],[.116,.092],
    [.102,.141],[.107,.157],[.115,.164],[.114,.185],[.078,.217]];
  turned('daisShoe',foot,20);
  turned('daisBand',[[.074,0],[.097,.01],[.097,.023],[.092,.031],
    [.092,.091],[.101,.099],[.101,.117],[.078,.129]],18);
  panel(0,3.645,-11.618,4.084,.148,.239,dark);
  panel(0,3.722,-11.545,4.267,.096,.23,cedar);
  panel(0,3.765,-12.003,4.271,.049,1.089,dark);
  panel(0,3.824,-12.004,4.32,.092,1.128,cedar);
  panel(0,3.797,-11.44,4.226,.029,.021,gold,metal);
  panel(0,3.695,-11.43,4.15,.021,.025,honey,metal);
  panel(0,3.653,-11.504,3.801,.068,.035,green,patina);
  panel(0,3.799,-12.565,4.168,.02,.009,bronze,metal);
  for(const s of sides){
    const x=s*1.963,z=-11.579;
    put('shaft',x,2.269,z,.171,2.373,.171,0x793120,wood);
    put('daisShoe',x,1.024,z,1,1,1,bronze,metal);
    for(const y of [1.227,2.958,3.277])put('daisBand',x,y,z,1,1,1,honey,metal);
    panel(x,3.428,z,.222,.112,.191,green,patina);
    panel(s*1.906,3.512,z,.439,.076,.141,red);
    panel(s*1.91,3.482,z,.381,.027,.163,honey,metal);
    for(const b of sides){
      const X=s*(1.906+b*.152);
      panel(X,3.569,-11.55,.105,.078,.334,cedar);
      panel(X,3.57,-11.384,.078,.058,.028,honey,metal);
      panel(X,3.615,-11.46,.136,.064,.164,bronze,metal);
      bead(X,3.614,-11.382,.032,gold);
    }
    panel(s*2.043,3.748,-11.432,.203,.137,.048,bronze,metal);
    panel(s*2.126,3.744,-11.615,.029,.13,.38,bronze,metal);
    for(const u of [-.061,.061])bead(s*(2.043+u),3.748,-11.405,.037,gold);
    for(const u of [.027,.193,.336])bead(s*2.141,3.748,-11.446-u,.034,gold);
    for(let i=0;i<6;i++){
      const u=.128+.198*i;
      panel(s*u,3.625,-11.459,.117,.082,.102,cedar);
      panel(s*u,3.628,-11.404,.084,.043,.024,bronze,metal);
    }
  }
  // Woven hangings share the same fold line along the field, piping and
  // bottom fitting. Their weight is carried by the pins through the top.
  function silk(u,t){
    const f=u*2-1,w=.117+.015*sin(t*4.66)+.007*cos(15*t);
    return [f*w+.015*sin(6.32*t),-.05*f*f-1.666*t-.107*t**5*(1-f*f),
      .018*cos(f*4.9+t*.56)+.021*sin(t*6.95)+.013*t*t,u,1-t];
  }
  patch('daisSash',12,18,silk);
  const braids=['daisBraid','daisBraidR'];
  for(const [i,name] of braids.entries())patch(name,2,18,(u,t)=>{
    const p=silk(.035+.893*i+.037*u,t);
    return [p[0],p[1],p[2]+.004,u,t];
  });
  for(const s of sides){
    const x=s*1.444,y=3.642,z=-11.354;
    put('daisSash',x,y,z,1,1,1,0x426748,mat.felt);
    for(const key of braids)put(key,x,y,z,1,1,1,honey,metal);
    for(const [v,scale] of [[0,1],[-1.661,.849]]){
      const Y=y+v,Z=z+(v?.044:.009);
      panel(x,Y,Z,.22*scale,.22*scale,.096,bronze,metal,0,PI/4);
      panel(x,Y,Z+.044,.168*scale,.168*scale,.037,green,patina,0,PI/4);
      for(const sign of sides){
        panel(x+.081*sign*scale,Y-.098*scale,Z+.051+sign*.001,.04*scale,.19*scale,.033,honey,metal,0,-sign*.78);
        bead(x+.082*sign*scale,Y+.031*scale,Z+.059,.029,gold);
      }
      put('shield',x,Y,Z+.072,.088*scale,.129*scale,.062,gold,metal);
      bead(x,Y,Z+.094,.052,jade,mat.china);
    }
    roundBeam([x,3.682,-11.567],[x,3.682,z+.032],.059,bronze,metal,'pole');
    panel(x,3.692,-11.391,.257,.108,.148,green,patina);
    bead(x,3.686,-11.312,.073,gold);
    put('shield',x,1.817,-11.303,.065,.137,.049,gold,metal);
  }

  // Writing surfaces face the three seats on the gallery side. The centre
  // memorial rises into its two rollers, with the ink following the paper.
  const paper=0xedcd90;
  patch('daisScroll',28,2,(u,t)=>{
    const curl=Math.max(0,(Math.abs(u-.5)-.38)/.12);
    return [(u-.5)*.568,.037*curl**2.56,(t-.5)*.334,1-u,t];
  });
  for(const s of sides){
    panel(s*1.319,3.875,-12.158,.893,.012,.595,0x493329,mat.felt);
    panel(s*1.32,3.888,-12.186,.292,.021,.399,0x243d38,mat.felt,s*.062);
    panel(s*1.32,3.901,-12.186,.273,.008,.384,paper,mat.paper,s*.062);
    panel(s*1.32,3.908,-12.186,.292,.007,.399,green,mat.felt,s*.062);
    panel(s*1.236,3.913,-12.251,.052,.005,.186,paper,mat.paper,s*.062);
    put('box',s*1.236,3.916,-12.251,.039,.153,.002,iron,mat.ink,PI+s*.062,0,-PI/2);
    panel(s*1.731,3.894,-12.028,.167,.029,.211,iron,patina);
    panel(s*1.731,3.913,-12.027,.142,.018,.181,dark,wood);
    panel(s*1.731,3.921,-12.027,.133,.006,.169,honey,metal);
    panel(s*1.731,3.929,-12.027,.129,.012,.165,oxblood);
    put('pin',s*1.731,3.945,-12.027,.048,.022,.048,gold,metal);
  }
  panel(0,3.876,-12.127,1.046,.014,.703,0x343832,mat.felt);
  put('daisScroll',0,3.885,-12.233,1,1,1,paper,mat.paper);
  put('box',0,3.8865,-12.233,.412,.267,.0035,iron,mat.ink,PI,0,-PI/2);
  panel(.224,3.887,-12.351,.03,.005,.03,red,wood,.116);
  for(const s of sides){
    const x=s*.299;
    put('pole',x,3.908,-12.233,.051,.336,.051,paper,mat.paper,0,0,PI/2);
    put('pin',x,3.908,-12.233,.021,.392,.021,dark,wood,0,0,PI/2);
    for(const v of sides)put('pin',x,3.908,-12.233+v*.181,.036,.016,.036,honey,metal,0,0,PI/2);
  }
  turned('daisInkstone',[[.009,0],[.066,.001],[.077,.008],[.078,.026],
    [.069,.032],[.055,.029],[.05,.016],[.009,.016]],24);
  put('daisInkstone',-.408,3.883,-12.193,1,1,1.34,0x38413c,mat.stoneHall);
  put('pole',-.408,3.895,-12.193,.108,.015,.142,0x211d1b,patina);
  for(const x of [-.137,.137]){
    panel(x,3.897,-11.951,.034,.031,.112,jade,mat.china);
    for(const s of sides)bead(x,3.916,-11.951+s*.038,.041,green,mat.china);
  }
  roundBeam([-.211,3.921,-11.953],[.172,3.921,-11.951],.009,cedar,wood,'pole');
  roundBeam([.159,3.921,-11.951],[.184,3.921,-11.951],.011,honey,metal,'pole');
  put('cap',.198,3.921,-11.951,.02,.04,.02,iron,mat.felt,0,-PI/2);

  for(const [color,{xyz,uv,idx,k}] of castings){
    const name='daisRelief'+color.toString(16);
    geo[name]=surfaceGeometry(xyz,uv,idx);
    put(name,0,cy,cz,1,1,1,color,k);
  }
}
