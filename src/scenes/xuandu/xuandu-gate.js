// The mouth of the gate, its back and the soffit share one spring line.
// All dimensions are local metres. The paths terminate at the two survey pins.
function xuanduGate(work){
  const {T,mat,geo,put,sides,roundBeam,line,surfaceGeometry}=work;
  const {PI,sin,cos,sqrt,abs,max,min,round,ceil}=Math;
  const site=xuanduPlan.gate,c=xuanduPaint,Z=-1.04;
  const {at,lay}=courtBay(work,site.x,site.z,site.yaw);
  const beam=(a,b,...rest)=>roundBeam(at(...a),at(...b),...rest);
  const trace=(fn,...rest)=>line(t=>at(...fn(t)),...rest);
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;

  // Group custom surfaces by finish. Retain the sharp arrises of stone
  // mouldings while sharing normals along the full run of each curved face.
  const batches=new Map();
  function batch(colour,kind){
    const key='xtMoon'+kind+'_'+colour.toString(16);
    if(!batches.has(key))batches.set(key,{key,colour,kind,xyz:[],uv:[],idx:[]});
    return batches.get(key);
  }
  const plaster=batch(c.pale,mat.plaster),stone=batch(0x92968f,mat.ashlar);
  const base=batch(0x706e66,mat.ashlar),rim=batch(0xb1b1a2,mat.ashlar);
  const slate=batch(c.slate,mat.glaze),wood=batch(c.wood,mat.oak);
  const dark=batch(c.soot,mat.inkwood),bronze=batch(c.iron,mat.bronze);
  const glint=batch(c.brass,mat.gilt),green=batch(c.patina,mat.jade);
  function grid(mesh,n,m,point,reverse=false){
    const {xyz,uv,idx}=mesh;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,a=x,b=y]=point(i/n,j/m),k=xyz.length/3;
      xyz.push(x,y,z);uv.push(a,b);
      if(i&&j){
        const l=k-n-2;
        if(reverse)idx.push(l,k,l+1,l,k-1,k);
        else idx.push(l,l+1,k,l,k,k-1);
      }
    }
  }
  // A counterclockwise section is swept about a right-handed moving frame.
  // End faces are triangulated independently so even the eave returns close.
  function sweep(mesh,n,section,place,reverse=false,cap=true){
    for(let j=0;j<section.length;j++){
      const [a,b]=section[j],[d,e]=section[(j+1)%section.length];
      grid(mesh,n,1,(t,v)=>place(t,v?d:a,v?e:b),!reverse);
    }
    if(!cap)return;
    const faces=T.ShapeUtils.triangulateShape(section.map(p=>new T.Vector2(...p)),[]);
    for(const t of [0,1]){
      const k=mesh.xyz.length/3;
      for(const [u,v] of section){
        mesh.xyz.push(...place(t,u,v).slice(0,3));mesh.uv.push(u,v);
      }
      for(const [a,b,d] of faces){
        if((t===0)!==reverse)mesh.idx.push(k+a,k+d,k+b);
        else mesh.idx.push(k+a,k+b,k+d);
      }
    }
  }
  const rect=(a,b,d)=>[[a,-d],[b,-d],[b,d],[a,d]];
  // Extrude a cut elevation, including the reveals of every opening.
  function pier(mesh,outline,holes,depth,place){
    const contours=[outline,...holes].map((path,i)=>{
      const points=path.map(([x,y])=>new T.Vector2(x,y));
      if(T.ShapeUtils.isClockWise(points)!==(i>0))points.reverse();
      return points;
    });
    const faces=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1));
    for(const s of sides){
      const k=mesh.xyz.length/3;
      for(const {x,y} of contours.flat()){
        mesh.xyz.push(...place(x,y,s*depth));mesh.uv.push(x,y);
      }
      for(const [a,b,d] of faces){
        if(s>0)mesh.idx.push(k+a,k+b,k+d);
        else mesh.idx.push(k+a,k+d,k+b);
      }
    }
    for(const path of contours)for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length];
      grid(mesh,1,1,(u,v)=>place(u?b.x:a.x,u?b.y:a.y,(2*v-1)*depth));
    }
  }

  const radius=site.clear,spring=4.95-radius;
  const wave=x=>max(0,1-(x/3.58)**2)**2;
  // The lower quadrant changes curvature before the ground. The heel
  // broadens out again below ankle height, leaving a level, sill-free walk.
  function arch(t,u,d){
    const s=t<0?-1:1,v=abs(t),r=radius+.615*u,a=min(1,v/.75)*2.034;
    let x=r*sin(a),y=spring+r*cos(a);
    if(v>.75){
      const f=(v-.75)*4,g=1-f;
      x=g**3*x+3*g*g*f*(x-.241)+3*g*f*f*(1.831+.64*u)+f**3*(2.439+.952*u);
      y=g**3*y+3*g*g*f*(y-.482)+3*g*f*f*(.294-.102*u);
    }
    return [s*x,y,Z+d];
  }
  const along=(t,u,d)=>arch(2*t-1,u,d);
  const opening=[[-3.76,0]];
  for(let i=0;i<=96;i++)opening.push(along(i/96,.872,0).slice(0,2));
  opening.push([3.76,0]);
  for(let i=0;i<=48;i++){
    const x=3.76-i*7.52/48;
    opening.push([x,4.043+1.955*wave(x)]);
  }
  pier(plaster,opening,[],.414,(x,y,d)=>[x,y,Z+d]);
  sweep(stone,96,[[0,-.684],[.085,-.746],[.905,-.746],[1,-.685],
    [1,.685],[.905,.746],[.085,.746],[0,.684]],along);
  // Twin raised stone rolls and recessed bronze fillets wrap both reveals.
  for(const s of sides){
    const face=(t,u,d)=>along(t,u,s*d);
    sweep(rim,96,[[.065,.734],[.225,.734],[.225,.783],[.166,.824],[.116,.824],[.065,.782]],face,s<0);
    sweep(base,96,[[.696,.723],[.904,.723],[.935,.766],[.854,.795],[.712,.795]],face,s<0);
    sweep(glint,96,[[.292,.735],[.345,.735],[.337,.77],[.302,.77]],face,s<0);
    sweep(green,96,[[.562,.736],[.624,.736],[.624,.761],[.562,.761]],face,s<0);
    for(let j=-8;j<=8;j++){
      const t=j*.098;
      const band=(v,u,d)=>arch(t+(2*v-1)*(j===0?.036:.00138),u,s*d);
      if(j===0){
        sweep(bronze,6,[[.047,.712],[.932,.712],[.932,.818],[.806,.847],[.106,.847]],band,s<0);
        lay('plate',0,5.241,Z+s*.865,.204,.204,.058,c.brass,mat.gilt,PI/4);
        lay('bead',0,5.241,Z+s*.913,.134,.15,.098,c.celadon,mat.china);
      }else{
        sweep(base,1,[[.23,.74],[.684,.74],[.684,.752],[.23,.752]],band,s<0);
        if(j%2===0)lay('shield',...arch(t,.45,s*.753),.081,.103,.034,c.brass,mat.gilt);
      }
    }
  }
  for(const s of sides){
    lay('plate',s*3.012,.071,Z,1.155,.142,1.742,c.stone,mat.ashlar);
    lay('plate',s*3.012,.181,Z,1.017,.091,1.591,0x9b9c8f,mat.ashlar);
  }

  // One inflected line cuts each solid cheek. The timber screen on the
  // west is above its line, while the eastern one rises from the plinth.
  const cheek=t=>3.736+t*5.489;
  function sill(t,s){
    return s<0?.841+1.653*ease((t+.09)/1.02):.498+2.401*ease((t-.023)/1.163);
  }
  function jamb(x,z,y,h,w=.284){
    lay('stile',x,(y+h)/2,z,w,h-y,w,c.wood,mat.oak);
    lay('plate',x,y+.096,z,w*1.59,.192,w*1.59,c.stone,mat.ashlar);
    lay('plate',x,y+.233,z,w*1.36,.104,w*1.36,c.iron,mat.bronze);
    for(const dy of [y+.323,h-.277]){
      lay('plate',x,dy,z,w*1.105,.047,w*1.105,c.brass,mat.gilt);
    }
    lay('plate',x,h-.116,z,w*1.48,.216,w*1.49,c.teak,mat.oak);
  }
  for(const s of sides){
    const cheekAt=(t,h,d)=>[s*cheek(t),h,Z+d];
    sweep(base,1,rect(0,.273,.442),cheekAt,s<0);
    sweep(rim,1,rect(.269,.361,.473),cheekAt,s<0);
    sweep(plaster,32,rect(0,1,.358),(t,v,d)=>
      cheekAt(t,s<0?mix(.354,sill(t,s),v):mix(sill(t,s),4.027,v),d),s<0);
    sweep(wood,32,rect(-.081,.081,.416),(t,y,d)=>cheekAt(t,sill(t,s)+y,d),s<0);
    sweep(dark,1,rect(3.696,4.086,.495),cheekAt,s<0);
    for(let j=0;j<18;j++){
      const t=(j+.5)/18,lo=s<0?sill(t,s):.348,hi=s<0?3.696:sill(t,s),x=s*cheek(t);
      lay('stile',x,(lo+hi)/2,Z,.113,hi-lo+.044,.273,c.teak,mat.oak);
      if(hi-lo>.54)for(const z of sides){
        lay('box',x,hi-.18,Z+z*.14,.052,.142,.021,c.iron,mat.bronze);
        lay('shield',x,hi-.18,Z+z*.158,.058,.083,.028,c.brass,mat.gilt);
      }
    }
    for(const f of sides){
      sweep(glint,32,rect(-.017,.017,.016),(t,y,d)=>cheekAt(t,sill(t,s)+y,f*.424+d),s<0);
      for(const x of [3.711,6.47,9.165])jamb(s*x,Z+f*.45,0,4.058);
    }
  }

  // Equal-width tile courses are cut by the hips. The front and back
  // bridge arches ease up into the much narrower saddle of the ridge.
  const W=11.245,D=2.292,R=7.485;
  const corners=[[-W,D],[W,D],[W,-D],[-W,-D]];
  const crest=x=>6.314+2.578*(1-ease((abs(x)-2.637)/3.62))
    +.242*max(0,1-(x/3.117)**2)**2+.292*(x/R)**8;
  function roof(j,u,t,dy=0){
    const [x0,z0]=corners[j],[x1,z1]=corners[(j+1)%4];
    const X=mix(x0,x1,u),B=mix(z0,z1,u);
    const x=X*mix(1,R/W,t),z=B*mix(1,.021/D,t);
    const tip=max(0,1-max(W-abs(X),D-abs(B))/1.893)**2.67;
    const eave=4.452+1.936*wave(x);
    const h=mix(eave,crest(min(R,abs(x))),t*(.288+.712*t**1.47));
    return [x,h+.496*tip*(1-t)**2.31+dy,Z+z];
  }
  // A tapered casting needs shared cross-sections at every change of
  // angle. Disjoint open rods would leave hairline gaps at the tips.
  const octagon=Array.from({length:8},(_,i)=>[cos(i*PI/4),sin(i*PI/4)]);
  function terminal(path,length,radius){
    sweep(glint,12,octagon,(t,u,v)=>{
      const a=path(max(0,t-.001)*length),b=path((t+.001)*length);
      const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const side=new T.Vector3(-axis.z,0,axis.x).normalize();
      const up=new T.Vector3().crossVectors(side,axis);
      const r=radius*(1-.882*t**1.52);
      return new T.Vector3(...path(t*length)).addScaledVector(up,u*r)
        .addScaledVector(side,v*r).toArray();
    });
  }
  const tile=(q,f)=>.013+.051*max(0,cos(2*PI*q))**.69*(1-.26*f);
  for(let j=0;j<4;j++){
    const end=j%2,rolls=end?14:66,n=rolls*5;
    const course=(u,t)=>{
      const [x,y,z]=roof(j,u,t);
      const q=rolls*(.5+(end?z-Z:x)/(end?2*D:2*W));
      return [x,y+tile(q,t),z,q,t*7.31];
    };
    grid(slate,n,9,course);
    grid(wood,rolls*2,5,(u,t)=>roof(j,u,t,-.217),true);
    grid(dark,n,1,(u,v)=>v?roof(j,u,0,-.217):course(u,0),true);
    const span=end?13:51;
    trace(t=>roof(j,t,0,-.161),span,.074,c.teak,mat.oak);
    trace(t=>roof(j,t,0,-.052),span,.038,c.brass,mat.gilt);
    trace(t=>roof(j,0,t,.059),18,.108,c.iron,mat.bronze);
    trace(t=>roof(j,0,t,.126),18,.058,c.brass,mat.gilt);
    const yaw=j*PI/2;
    for(let i=1;i<rolls;i++){
      const u=i/rolls,[x,y,z]=roof(j,u,0,-.012);
      const dx=sin(yaw),dz=cos(yaw);
      put('pin',...at(x+.013*dx,y,z+.013*dz),.144,.121,.144,c.slate,mat.glaze,yaw,0,PI/2);
      put('shield',...at(x+.078*dx,y,z+.078*dz),.087,.089,.038,c.brass,mat.bronze,yaw);
      // Split each bent rafter beneath the slope and lap into the purlin.
      const A=roof(j,u,.012,-.247),B=roof(j,u,.271,-.28),C=roof(j,u,.642,-.282);
      beam(A,B,.059,c.teak,mat.oak);
      beam(B,C,.059,c.wood,mat.oak);
    }
    const [x,y,z]=roof(j,0,0,.092);
    const horn=t=>[x+Math.sign(x)*t*.536,y+.277*t**1.98,z+Math.sign(z-Z)*.312*t];
    terminal(horn,1.18,.091);
  }
  // An upturned bronze ridge with a narrow highlighted arris.
  const ridgeAt=(t,y,d)=>{
    const x=(t*2-1)*R;
    return [x,crest(x)+y,Z+d];
  };
  sweep(bronze,88,[[-.072,-.153],[.131,-.153],[.202,-.089],
    [.202,.089],[.131,.153],[-.072,.153]],ridgeAt);
  sweep(glint,88,rect(.179,.236,.081),ridgeAt);
  for(const s of sides){
    const fin=t=>[s*(R-.34+.979*t),crest(R)+.111+.511*t**2.71,Z];
    terminal(fin,1.038,.136);
    const a=t=>[s*(2.632+.888*t),crest(2.632)+.143+.428*t**1.862,Z];
    terminal(a,1.087,.127);
  }

  // Tie the projecting arch to a matching pair of curved lintels.
  for(const f of sides){
    const lintel=(t,y,d)=>{
      const x=(2*t-1)*9.655;
      return [x,4.014+1.949*wave(x)+y,Z+.708*f+d];
    };
    // Fit the rising blocking between lintel and roof. Measuring at the
    // actual bearing depth avoids a gap where the two curves diverge.
    sweep(dark,64,rect(0,1,.118),(t,v,d)=>{
      const x=(2*t-1)*9.271,q=.679+f*d;
      const k=min((D-q)/(D-.021),(W-abs(x))/(W-R));
      const u=.5+x/(2*mix(W,R,k));
      const underside=roof(0,u,k,-.157)[1];
      return [x,mix(4.253+1.949*wave(x),underside,v),Z+f*q];
    });
    sweep(wood,72,rect(-.329,.173,.186),lintel);
    sweep(dark,72,rect(.153,.323,.226),lintel);
    sweep(glint,72,rect(-.281,-.229,.198),lintel);
    sweep(green,72,rect(-.161,.028,.199),lintel);
    sweep(bronze,72,rect(.066,.138,.205),lintel);
    for(let j=0;j<=22;j++){
      const x=(j-11)*.836,y=4.014+1.949*wave(x);
      lay('shield',x,y-.059,Z+f*.911,.163,.121,.054,c.brass,mat.gilt);
    }
    for(const x of [-9.165,-6.47,-3.711,3.711,6.47,9.165]){
      lay('rail',x,3.871,Z+f*.86,.269,.187,1.326,c.wood,mat.oak);
      lay('rail',x,4.013,Z+f*1.34,1.149,.161,.333,c.teak,mat.oak);
      lay('plate',x,3.858,Z+f*1.53,.244,.193,.058,c.iron,mat.bronze);
      lay('shield',x,3.847,Z+f*1.565,.114,.112,.051,c.brass,mat.gilt);
      beam([x,3.39,Z+f*.51],[x,3.844,Z+f*1.327],.084,c.teak,mat.oak,'pole');
      for(const s of sides){
        lay('plate',x+s*.372,4.159,Z+f*1.346,.253,.172,.337,c.green,mat.jade);
        lay('rail',x+s*.372,4.279,Z+f*1.46,.146,.274,.751,c.wood,mat.oak);
      }
    }
    trace(t=>roof(f>0?0:2,t,.309,-.272),50,.103,c.wood,mat.oak);
  }
  // Cast scrolls follow the raised bridge, with fine metal wires on both
  // approach faces. Their heels sink into the rail and the stone keystone.
  const casting=courtCasting(work,'xtMoonScroll');
  casting.pair([[.033,5.65,.908,.096,.078],[.386,5.785,.924,.112,.091],
    [.914,5.71,.947,.127,.079],[1.519,5.191,.939,.144,.104],
    [1.932,4.771,.934,.095,.076],[2.193,4.724,.944,.07,.05],
    [2.321,4.881,.94,.051,.041],[2.187,4.982,.941,.024,.026]],
    c.iron,mat.bronze,[[.27,.02,c.gold],[-.55,.012,c.brass]],2);
  casting.pair([[.149,5.718,.938,.048,.039],[.278,5.922,.973,.071,.047],
    [.518,6.008,.945,.053,.036],[.831,5.92,.926,.017,.021]],
    c.brass,mat.gilt,[],3);
  for(const f of sides)casting.finish(...at(0,0,Z),f>0?0:PI);

  // A wall is measured along its centre line, so the coping, tile lips,
  // ashlar footing and rails bend around each return at the same stations.
  const A=site.wall;
  const runs=[
    [[-9.06,Z],[-10.87,Z,-10.223,-4.25,-13.678,-4.25],
      [-22.95,-4.25],[-23.861,-4.25,-A,-3.511,-A,-2.6],[-A,0]],
    [[9.06,Z],[13.67,Z,14.57,-.38,17.079,1.574],
      [19.247,3.263,21.361,2.619,21.361,.671],[21.361,-1.097],
      [21.361,-3.283,A,-3.283,A,-1.097],[A,0]],
    [[-8.811,Z],[-8.811,1.044,-9.481,2.13,-11.921,2.13],[-14.6,2.13]],
    [[8.811,Z],[8.811,.98],[8.811,3.594,9.956,5.15,12.497,5.15],[15.6,5.15]]
  ];
  function wall([start,...curves],id){
    const route=new T.CurvePath(),pt=(x,z)=>new T.Vector3(x,0,z);
    let p=pt(...start);
    for(const row of curves){
      const q=pt(...row.slice(-2));
      route.add(row.length===2?new T.LineCurve3(p,q):
        new T.CubicBezierCurve3(p,pt(...row),pt(...row.slice(2)),q));
      p=q;
    }
    const L=route.getLength(),wing=id>=2;
    const n=ceil(L/.312),N=round(L/.325),frames=new Map();
    function frame(t){
      if(frames.has(t))return frames.get(t);
      const p=route.getPoint(t);
      const u=route.getPoint(min(1,t+.0001)).sub(route.getPoint(max(0,t-.0001))).normalize();
      const h=3.24+.238*(1-ease(t*L/2.73))+.173*sin(PI*t)**2*cos(t*8+id)
        +(wing?.245*ease((t-.84)/.16):0);
      const value={x:p.x,z:p.z,h,dx:u.x,dz:u.z};
      frames.set(t,value);
      return value;
    }
    const pos=(t,y,d)=>{
      const {x,z,dx,dz}=frame(t);
      return [x-dz*d,y,z+dx*d];
    };
    const cap=(t,y,d)=>pos(t,frame(t).h+y,d);
    const bay=t=>{
      const {x,z,dx,dz}=frame(t);
      return courtBay(work,site.x+x,site.z+z,-Math.atan2(dz,dx));
    };
    sweep(base,n,rect(0,.246,.397),pos);
    sweep(stone,n,[[.184,-.433],[.271,-.433],[.316,-.373],
      [.316,.373],[.271,.433],[.184,.433]],pos);

    // The curved diagonal in the long west run leaves a real opening
    // above the stone course. Stop the plaster at the round-window bay.
    const end=id===0?1-2.6/L:1;
    const cut=t=>id===0?.297+1.401*ease((t-.083)/.178)*(1-ease((t-.256)/.267)):.297;
    sweep(plaster,n,rect(0,1,.322),(u,v,d)=>{
      const t=u*end;
      return pos(t,mix(cut(t),frame(t).h-.752,v),d);
    });
    if(id===0){
      const transom=(u,y,d)=>{
        const t=.075+u*.453;
        return pos(t,cut(t)+y,d);
      };
      sweep(wood,39,rect(-.052,.065,.363),transom);
      for(let i=0;i<26;i++){
        const t=.075+.453*(i+.5)/26,h=cut(t)-.301;
        if(h>.079)bay(t).lay('stile',0,.29+.5*h,0,.101,h+.059,.299,c.teak,mat.oak);
      }
    }

    sweep(wood,n,rect(-.776,-.424,.399),cap);
    sweep(dark,n,rect(-.446,-.284,.236),cap);
    sweep(bronze,n,rect(-.723,-.663,.415),cap);
    sweep(glint,n,rect(-.644,-.621,.413),cap);
    // The upper cover tiles follow the arc length. The wood underneath
    // returns to the edge even at the free tips of the two wings.
    const y=v=>-.419+.309*(1-abs(v))**1.64;
    const cover=(t,u)=>{
      const v=2*u-1;
      return [...cap(t,y(v)+tile(t*N,1-abs(v)),.917*v),t*N,abs(v)*3];
    };
    const lining=(t,u)=>cap(t,y(2*u-1)-.152,(2*u-1)*.917);
    grid(slate,N*4,6,cover,true);
    grid(wood,n,6,lining);
    for(const j of [0,1]){
      grid(dark,N*4,1,(t,v)=>v?cover(t,j):lining(t,j),j===0);
      grid(wood,6,1,(u,v)=>v?cover(j,u):lining(j,u),j===1);
      const f=2*j-1;
      trace(t=>cap(t,-.499,f*.921),n,.031,c.brass,mat.bronze);
      trace(t=>cap(t,-.566,f*.869),n,.049,c.teak,mat.oak);
    }
    sweep(bronze,n,[[-.135,-.099],[-.049,-.099],[-.011,-.057],
      [-.011,.057],[-.049,.099],[-.135,.099]],cap);
    sweep(glint,n,rect(-.029,0,.047),cap);
    for(let i=0;i<N;i++){
      const t=(i+.5)/N;
      for(const f of sides){
        beam(cap(t,-.459,f*.305),cap(t,-.612,f*.826),.048,c.teak,mat.oak);
      }
    }
    const panels=round(L/3.51);
    for(let j=0;j<=panels;j++){
      const t=mix(.142/L,1-.142/L,j/panels),h=frame(t).h;
      if(id===0&&t>end&&j!==panels)continue;
      const {lay}=bay(t);
      lay('stile',0,(h-.474)/2,0,.228,h-.474,.781,c.wood,mat.oak);
      lay('plate',0,.192,0,.402,.347,.896,c.stone,mat.ashlar);
      lay('plate',0,.419,0,.29,.094,.816,c.iron,mat.bronze);
      lay('plate',0,h-.806,0,.378,.127,.887,c.teak,mat.oak);
      lay('rail',0,h-.684,0,.194,.124,1.398,c.wood,mat.oak);
      for(const f of sides){
        lay('box',0,.489*(h-.38),f*.399,.029,h-1.341,.025,c.brass,mat.gilt);
        lay('shield',0,h-.686,f*.701,.109,.113,.047,c.brass,mat.gilt);
      }
    }
    if(wing){
      const {lay}=bay(1),h=frame(1).h;
      lay('rail',0,h-.598,0,.189,.157,1.835,c.wood,mat.oak);
      lay('plate',0,h-.533,0,.241,.172,.464,c.iron,mat.bronze);
      for(const f of sides){
        // A chased cloud on the limewashed return. Its raised wire is
        // turned back into the wall at both ends.
        const cloud=(u,y,d)=>pos(1-u/L,y,f*d);
        for(const side of sides){
          trace(t=>{
            const a=PI*(1.68*t-.352),r=.213*(1-.79*t);
            return cloud(1.714+side*(.247+r*cos(a)),h-1.284+side*r*sin(a),.334);
          },15,.016,c.brass,mat.bronze);
        }
        trace(t=>cloud(1.103+1.213*t,h-1.274+.083*sin(t*2*PI),.334),15,.021,c.iron,mat.bronze);
      }
    }
  }
  runs.forEach(wall);

  // The short return faces west. Its round window has a cut reveal,
  // a timber grille suspended in it, and separate inner and outer rims.
  const windowBay=courtBay(work,site.x-A,site.z-1.3,-PI/2);
  const windowPoint=(u,y,d)=>[-A-d,y,-1.3+u];
  const ring=(t,r,d)=>windowPoint(r*sin(2*PI*t),1.416+r*cos(2*PI*t),d);
  const hole=Array.from({length:64},(_,i)=>{
    const a=i*PI/32;
    return [.762*sin(a),1.416+.762*cos(a)];
  });
  pier(plaster,[[-1.306,.297],[1.3,.297],[1.3,2.533],[-1.306,2.533]],[hole],.322,windowPoint);
  sweep(wood,64,rect(.691,.798,.366),ring,false,false);
  windowBay.lay('drum',0,1.416,0,1.404,.043,1.404,c.celadon,mat.opal,0,PI/2);
  for(const s of sides){
    const face=(t,r,d)=>ring(t,r,d*s);
    sweep(bronze,64,[[.689,.333],[.886,.311],[.866,.375],[.806,.397],
      [.721,.397],[.689,.381]],face,s<0,false);
    sweep(glint,64,[[.741,.389],[.778,.389],[.771,.414],[.748,.414]],face,s<0,false);
    for(let j=-3;j<=3;j++){
      const u=.181*j,h=sqrt(.705**2-u*u);
      windowBay.lay('stile',u,1.416,s*.066,.054,2*h,.083,c.teak,mat.oak);
      if(j!==0)windowBay.lay('plate',u,1.416,s*.118,.084,.084,.034,c.brass,mat.gilt,PI/4);
    }
    for(const e of sides){
      windowBay.lay('rail',0,1.416+e*.153,s*.104,1.386,.043,.058,c.wood,mat.oak);
      windowBay.lay('stile',e*1.066,1.411,s*.334,.101,2.301,.119,c.wood,mat.oak);
    }
    windowBay.lay('plate',0,1.416,s*.111,.216,.216,.048,c.iron,mat.bronze,PI/4);
    windowBay.lay('bead',0,1.416,s*.141,.113,.113,.087,c.gold,mat.gilt);
  }
  for(const {key,colour,kind,xyz,uv,idx} of batches.values()){
    if(!geo[key])geo[key]=surfaceGeometry(xyz,uv,idx);
    lay(key,0,0,0,1,1,1,colour,kind);
  }
}
