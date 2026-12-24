// The last riser is part of the stair, its lower tread belongs to the court.
function taijiDescent(work){
  const {T,geo,put,box,mat:m,sides}=work,p=taijiPlan,c=taijiCourt,b=taijiPaint;
  const {PI,abs,sin}=Math;
  const run=c.run,rise=c.rise,first=p.apron,heel=c.level-.09;
  const stone=[0xd4cdc0,0xccc6bb,0xcac6bd,0xd1cdc3,0xcecbbf,0xcec8bd,0xd4d0c4];
  geo.tjSlopeStep=chamferedBlock(T,.0039,.058,.021);
  // A single sloping bedding closes the staggered joints under the blocks.
  const length=c.foot-first;
  const profile=new T.Shape();
  profile.moveTo(first,heel-.34);profile.lineTo(c.foot,heel-.34);
  profile.lineTo(c.foot,c.level-.028);profile.lineTo(first,-rise-.028);
  profile.closePath();
  const bed=new T.ExtrudeGeometry(profile,{depth:2*c.half,bevelEnabled:false});
  bed.translate(0,0,-c.half);bed.rotateY(-PI/2);geo.tjSlopeBed=bed;
  put('tjSlopeBed',0,0,0,1,1,1,0x756963,m.ashlar);
  for(let i=0;i<c.steps;i++){
    const front=first+i*run,y=-i*rise;
    const seam=i%2?.538:-.151;
    const breaks=[-c.half];
    for(let j=-7;j<=7;j++){
      const gap=.176*sin(2.513*j+i*.186);
      const x=j*2.35+seam+gap;
      if(abs(x)<c.half-.54)breaks.push(x);
    }
    breaks.push(c.half);
    for(let j=1;j<breaks.length;j++){
      const w=breaks[j]-breaks[j-1],x=breaks[j]-.5*w;
      const tint=stone[(i*3+j*13+Math.floor(i*.271+j*.473))%stone.length];
      const depth=i===0?.172:run;
      const h=rise+.041;
      put('tjSlopeStep',x,y-.5*h,front-.5*depth+.006,w-.004,h,depth+.005,tint,m.stoneStep);
    }
  }
  // The head is rebated into the apron. The small thickness above the
  // bedding is hidden by the top course, never coplanar with the paving.
  const points=[];
  for(let i=0;i<=84;i++){
    const t=i/84,z=c.foot+.263-t*(length+.287);
    const y=c.level+.382+(t*length+.092)*rise/run;
    const flare=.041*(1.-t)**15+.023*t**13;
    points.push([z,c.half+.52+flare,y+.142*t**9+.238*(1-t)**14]);
  }
  const cover=(name,cut,col,kind)=>taijiCoping(work,'tjSlope'+name,[{points,heel}],cut,col,kind);
  cover('Flank',[[-.564,null],[.717,null],[.717,-.141],[-.563,-.141]],0x892832,m.lacquer);
  cover('Band',[[-.547,-.292],[.721,-.292],[.735,-.26],[.735,-.171],
    [-.559,-.171],[-.559,-.254]],b.bronze,m.bronze);
  cover('Ledging',[[-.56,-.224],[.752,-.224],[.752,-.188],[-.56,-.188]],b.leaf,m.inlay);
  cover('Coping',[[-.569,-.172],[.747,-.172],[.783,-.131],[.783,-.053],
    [.734,0],[-.561,0],[-.598,-.048],[-.598,-.14]],0xd7d1ca,m.stoneWhite);
  cover('Beading',[[-.432,-.027],[-.393,-.027],[-.393,.008],[-.432,.008]],b.leaf,m.burnished);
  for(const s of sides){
    const [z,x,y]=points[0];
    const end=s*(x+.087);
    put('plate',end,c.level+.128,z+.009,1.716,.301,.566,0x914033,m.lacquer);
    put('rail',end,c.level+.27,z+.029,1.773,.063,.583,b.ochre,m.burnished);
    put('plate',end,y-.125,z+.081,1.51,.504,.331,0xc3bbad,m.stoneWhite);
    put('plate',end,y-.136,z+.253,.42,.421,.079,b.brass,m.bronze,0,PI/4);
    put('plate',end,y-.136,z+.287,.336,.332,.06,b.ochre,m.gilt,0,PI/4);
    put('orb',end,y-.136,z+.304,.294,.312,.156,b.patina,m.celadon);
    for(const t of sides){
      put('rail',end+t*.45,y-.132,z+.247,.353,.054,.03,b.ochre,m.burnished);
      put('shield',end+t*.652,y-.132,z+.253,.148,.142,.074,b.brass,m.bronze);
    }
  }
  taijiGables(work);
}

// Transverse tile-crowned walls. Both views of the gold ridge end meet at
// |x| 22 m, z 89 m. The upturn belongs to the verge, not to the whole wall.
function taijiGables(work){
  const {put,patch,sides,mat:m}=work,b=taijiPaint;
  const {sin,cos,PI,max,min,abs,round}=Math;
  const {key,steps,rect,circle,sweep,mount}=taijiMouldings(work,'tjSlope');
  const z=89.07,inside=21.93,outside=41.72,reach=5.173;
  const courses=49,span=outside-inside;
  const height=(x,t)=>{
    const turn=max(0,1-min(abs(x-inside),abs(outside-x))/3.514);
    return -2.332+3.696*(1-t)**1.831+turn**2.67*(.351+.651*t*t);
  };
  const n=20;
  // Share the two faces, their cut rafter ends and all the underlay between
  // the buildings on the two banks by turning a complete gable through pi.
  for(const f of sides){
    for(const tile of [0,1]){
      const name=key((tile?'Tiles':'Sarking')+(f>0?'S':'N'));
      patch(name,tile?courses*8:courses,tile?n:10,(u,v)=>{
        const t=tile?v:1-v,q=(f>0?u:1-u)*courses;
        const x=inside+q*span/courses;
        const roll=[.126,.091,.012,-.021,-.035,-.021,.012,.091][round(q*8)%8];
        const dy=tile?roll+.019*cos(PI*t*n):-.241;
        return [x,height(x,t)+dy,reach*f*t,q,t*reach/.392];
      },false);
      for(const s of sides)put(name,0,0,z,1,1,1,tile?0x344452:0x55272b,tile?m.glaze:m.ebony,s>0?0:PI);
    }
    // A splayed timber verge finishes each slope. The last row of roll
    // tiles projects past it and the copper runs all the way to the peak.
    const stations=steps(24,t=>f>0?1-t:t);
    for(const end of [0,1]){
      const x=end?outside:inside,dir=end?1:-1;
      const slope=(tag,section,dy,dx)=>sweep(tag,section,stations,(t,u,v)=>
        [x+(dx+.281*t**2.43)*dir+u,height(x,t)+dy+v,f*reach*t]);
      slope('Verge',rect(.202,.215,.039),-.117,.004);
      slope('Crest',rect(.159,.102,.037),.134,.026);
      slope('Chase',rect(.032,.041,.013),.224,.117);
      slope('Hip',rect(.113,.136,.037),.073,-.379);
      for(let j=0;j<16;j++){
        const a=j/16,t=(j+1)/16;
        sweep('Roll',rect(.156,.093,.027),f>0?[t,a]:[a,t],(k,u,v)=>
          [x+(u-.379*dir)+.281*k**2.43*dir,height(x,k)+.115+v+.048*(k-a)*16,f*reach*k]);
      }
    }
    const edge=(tag,section,dy,offset)=>sweep(tag,section,steps(56,t=>inside+span*(f>0?t:1-t)),
      (x,u,v)=>[x,height(x,1)+dy+v,f*(reach+offset+u)]);
    edge('Fascia',rect(.155,.185,.021),-.184,-.106);
    edge('Lip',rect(.043,.051,.013),-.279,.05);
    edge('Undercut',rect(.092,.091,.018),-.393,-.174);
    for(let i=0;i<=courses;i++){
      const x=inside+span*i/courses,y=height(x,1);
      const cap=steps(5,(q,j)=>[[.152,.113],[.145,.136],[.126,.147],[.067,.154],[-.136,.135],[-.225,.116]][j]);
      sweep('Round',circle(10),cap,([d,r],h,k)=>[x+f*h*r,y-.002+k*r,f*(reach+d)]);
      sweep('Seal',circle(8),[.183,.148],(d,h,k)=>[x+f*h*.071,y+k*.073,f*(reach+d)]);
      if(i<courses){
        const q=x+span/(2*courses);
        sweep('Drip',[[-.131,.013],[0,-.183],[.131,.013],[0,.078]],[.071,-.147],
          (d,u,v)=>[q+f*u,height(q,1)-.087+v,f*(reach+d)]);
      }
      if(i%2===0){
        sweep('Rafter',rect(.081,.126,.024),steps(8,u=>1-u*.852),(t,h,k)=>
          [x+f*h,height(x,t)-.349+k,f*(reach*t-.287)]);
      }
    }
  }
  const crown=t=>inside+span*t;
  for(const [tag,w,h,dy] of [['Crown',.243,.244,.138],['Fillet',.178,.076,.368]]){
    sweep(tag,rect(w,h,.031),steps(48,crown),(x,u,v)=>[x,height(x,0)+dy+v,u]);
  }
  // The fluted cast cap wraps both faces of the timber ridge. Its inner
  // edge folds back like a leaf, leaving the hooked throat open to the sky.
  const horn=[
    [1.01,1.137,.383,.169],[.741,1.193,.401,.221],[.343,1.267,.45,.282],
    [.123,1.431,.501,.338],[-.096,1.747,.509,.344],[-.157,2.139,.478,.29],
    [-.08,2.441,.434,.233],[.098,2.595,.316,.144],[.417,2.648,.189,.044]
  ];
  for(const end of [0,1]){
    const x=end?outside:inside,s=end?-1:1;
    const path=end?horn.slice().reverse():horn;
    const face=path.map((q,i)=>{
      const a=path[max(0,i-1)],d=path[min(path.length-1,i+1)];
      const l=Math.hypot(d[0]-a[0],d[1]-a[1]);
      return [...q,(d[1]-a[1])/l,s*(a[0]-d[0])/l];
    });
    const row=(q,d,r,w,h)=>[x+s*q[0]+q[4]*(r+h),q[1]+q[5]*(r+h),-d*q[2]-w];
    sweep('Gilt',rect(1,1,.137),face,(q,u,v)=>row(q,u,v*q[3],0,0));
    for(let j=-4;j<=4;j++){
      sweep(j%2?'Chase':'Fillet',circle(7),face,(q,u,v)=>
        row(q,j*.215,q[3]+.025*v,.014*u,.016));
    }
  }
  for(const [name,col,mode] of [
    ['Verge',b.ink,m.ebony],['Crest',b.ochre,m.gilt],['Chase',b.wire,m.burnished],
    ['Hip',b.pine,m.glaze],['Roll',0x43575c,m.glaze],['Fascia',b.oxide,m.lacquer],
    ['Lip',b.brass,m.bronze],['Undercut',b.patina,m.polychrome],['Round',0x33444b,m.glaze],
    ['Seal',b.brass,m.bronze],['Drip',0x354854,m.glaze],['Rafter',b.umber,m.oak],
    ['Crown',0x354452,m.glaze],['Fillet',b.leaf,m.inlay],['Gilt',b.ochre,m.gilt]
  ]){
    mount(name);
    for(const s of sides)put(key(name),0,0,z,1,1,1,col,mode,s>0?0:PI);
  }

  for(const s of sides){
    const X=s*31.481;
    const {lay}=courtBay(work,X,z,s<0?PI:0);
    lay('box',0,-6.839,0,16.627,8.409,7.624,0x822d29,m.plaster);
    for(const [y,h,w,d,col,mode]of [
      [-10.294,.763,17.177,8.263,0x686461,m.ashlar],[-9.816,.209,17.404,8.467,b.stone,m.stoneWhite],
      [-9.637,.194,16.984,8.031,b.umber,m.oak],[-3.72,.231,16.974,7.943,b.oxide,m.lacquer],
      [-3.491,.203,17.342,8.419,b.red,m.lacquer],[-3.313,.126,17.705,8.772,b.brass,m.bronze],
      [-3.054,.42,18.16,9.197,b.oxide,m.lacquer]
    ])lay('box',0,y,0,w,h,d,col,mode);
    for(let j=-2;j<=2;j++){
      const u=j*3.989;
      for(const f of sides){
        lay('stile',u,-6.627,f*3.806,.418,6.182,.372,b.red,m.lacquer);
        lay('plate',u,-3.901,f*3.889,.596,.388,.429,b.umber,m.oak);
        lay('plate',u,-3.726,f*3.927,.735,.108,.47,b.ochre,m.burnished);
        lay('plate',u,-9.376,f*3.84,.591,.514,.518,b.stone,m.ashlar);
        lay('plate',u,-9.126,f*3.87,.521,.063,.434,b.brass,m.bronze);
      }
    }
    for(const end of sides){
      const ext=end>0?39.804:23.161;
      const local=courtBay(work,s*ext,z,s*end*PI/2);
      local.lay('stile',0,-6.644,.061,.478,6.171,.409,0x582128,m.lacquer);
      local.lay('stile',0,-6.644,.271,.068,6.128,.054,b.brass,m.inlay);
      for(const f of sides){
        const ridge=t=>local.at(f*t*4.378,height(ext,t*4.378/reach)-.256,.112);
        const corner=local.at(f*4.378,-2.829,.112);
        const name=key('Tympanum'+s+'_'+end+'_'+f);
        patch(name,20,1,(t,h)=>{
          const [x,y,z]=ridge(t);
          return [x,h?y:corner[1],z,t,h];
        });
        put(name,0,0,0,1,1,1,0x53252b,m.sandal);
        work.line(t=>ridge(t),16,.11,b.oxide,m.lacquer);
        for(let i=1;i<=9;i++){
          const t=i/10,h=ridge(t)[1]+2.821;
          local.lay('stile',f*t*4.378,-2.823+h/2,.157,.143,h,.146,b.oxide,m.lacquer);
        }
      }
      local.lay('rail',0,-2.804,.171,9.241,.224,.258,b.red,m.lacquer);
      local.lay('rail',0,-2.921,.239,9.479,.064,.185,b.brass,m.gilt);
    }
    // The wing wall carries the eave and connects to the apron retaining wall.
    const wing=(x,y,d,w,h,l,color,kind)=>put('box',s*x,y,d,w,h,l,color,kind);
    wing(31.23,-6.28,77.628,16.78,9.67,15.92,0x742728,m.plaster);
    wing(31.23,-1.276,77.628,17.089,.523,16.126,b.oxide,m.lacquer);
    wing(31.23,-.99,77.628,17.28,.116,16.214,b.brass,m.bronze);
    for(let i=0;i<5;i++){
      wing(22.84,-5.368,70.13+i*3.644,.383,8.132,.48,b.red,m.lacquer);
    }
    wing(21.532,-9.1,81.248,3.737,4.218,23.052,0x712629,m.plaster);
    wing(21.532,-6.887,81.248,3.762,.234,23.14,b.brass,m.bronze);
  }
}
