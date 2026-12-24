// The petals, hoops and axle share one plumb datum. Depth increases towards
// the street. The two rear sockets land on the timbers of the fish house.
function* guishiWheel(work){
  const {T,geo,mat,surfaceGeometry,sides}=work;
  const {cos,sin,PI,hypot,min,max,abs}=Math,tau=2*PI;
  const {x,y,z,yaw,r}=guishiPlan.wheel,{lay}=courtBay(work,x,z,yaw);
  const p=guishiPaint,cast=courtCasting(work,'gsPetalRib');
  const bronze=[0x936137,mat.bronze],old=[0x674532,mat.bronze],iron=[p.iron,mat.iron];
  const brass=[p.brass,mat.gilt],gilt=[p.gold,mat.gilt],copper=[p.copper,mat.copper];
  const patina=[p.patina,mat.verdigris],jade=[p.celadon,mat.crackle];
  const milk=[p.china,mat.crackle],ivory=[0xd4c9ad,mat.china],glaze=[0x9eb7a7,mat.china];
  const lit=[0xffd697,mat.glass],coal=[0x44332a,mat.iron];
  const v=(...xyz)=>new T.Vector3(...xyz);
  const point=([a,b,d])=>v(a,b,d);
  const meshes=new Map();
  // Rings are cyclic in section. Close the other axis for hollow castings,
  // or cap both ends of a solid. No duplicate seam vertices.
  function loft(finish,n,m,vertex,loop=false,shell=false){
    if(!meshes.has(finish))meshes.set(finish,{xyz:[],uv:[],idx:[]});
    const {xyz,uv,idx}=meshes.get(finish),base=xyz.length/3,rows=loop?m:m+1;
    for(let i=0;i<rows;i++){
      const row=base+i*n,next=base+((i+1)%rows)*n;
      for(let j=0;j<n;j++){
        const a=j/n,b=i/m,q=(j+1)%n;
        xyz.push(...vertex(a,b,j,i));
        uv.push(a,b);
        if(i<m&&(!shell||(j!==n/2-1&&j!==n-1)))idx.push(row+j,row+q,next+q,row+j,next+q,next+j);
      }
    }
    if(shell){
      // Give each cut edge its own normal. Reusing the exact edge positions
      // keeps the ceramic watertight without averaging across a right angle.
      function edge(count,left,right){
        for(let i=0;i<=count;i++){
          const a=xyz.length/3;
          for(const k of [left(i),right(i)]){
            xyz.push(xyz[3*k],xyz[3*k+1],xyz[3*k+2]);
            uv.push(uv[2*k],uv[2*k+1]);
          }
          if(i)idx.push(a-2,a-1,a+1,a-2,a+1,a);
        }
      }
      edge(m,i=>base+i*n+n/2-1,i=>base+i*n+n/2);
      edge(m,i=>base+(i+1)*n-1,i=>base+i*n);
      edge(n/2-1,j=>base+j,j=>base+n-1-j);
      edge(n/2-1,j=>base+(m+1)*n-1-j,j=>base+m*n+j);
      return;
    }
    if(!loop)for(const end of [0,m]){
      const row=base+end*n,k=xyz.length/3,centre=v();
      for(let j=0;j<n;j++)centre.add(v().fromArray(xyz,3*(row+j)));
      xyz.push(...centre.multiplyScalar(1/n).toArray());uv.push(.5,end/m);
      for(let j=0;j<n;j++){
        const a=row+j,b=row+(j+1)%n;
        if(end)idx.push(k,a,b);else idx.push(k,b,a);
      }
    }
  }

  function turn(finish,centre,profile,n=32,upright=false){
    const [u,h,d]=centre;
    loft(finish,n,profile.length,(t,b,j,i)=>{
      const [radius,dz]=profile[i],a=t*tau;
      return upright?[u+radius*sin(a),h+dz,d+radius*cos(a)]
        :[u+radius*cos(a),h+radius*sin(a),d+dz];
    },true);
  }
  function hoop(finish,centre,R,D,w,h,n=48,upright=false){
    const b=min(w,h)*.54;
    turn(finish,centre,[[R+w-b,D-h],[R+w,D-h+b],[R+w,D+h-b],[R+w-b,D+h],
      [R-w+b,D+h],[R-w,D+h-b],[R-w,D-h+b],[R-w+b,D-h]],n,upright);
  }
  // Drawn wire follows a line on its parent casting, even around the lip.
  function wire(finish,path,radius,n=6){
    const knots=path.map(point),last=knots.length-1;
    const loop=knots[0].distanceToSquared(knots[last])<1e-10;
    let u,w;
    loft(finish,n,last,(t,b,j,i)=>{
      if(!j){
        const prev=loop&&i===0?last-1:max(0,i-1);
        const before=knots[i].clone().sub(knots[prev]).normalize();
        const normal=knots[min(i+1,last)].clone().sub(knots[i]).normalize().add(before).normalize();
        if(!u)u=abs(normal.z)<.87?v(0,0,1):v(1,0,0);
        w=v().crossVectors(normal,u).normalize();
        u=v().crossVectors(w,normal);
      }
      const a=t*tau,R=typeof radius==='function'?radius(b):radius;
      return knots[i].clone().addScaledVector(u,R*cos(a)).addScaledVector(w,R*sin(a)).toArray();
    },loop);
  }
  const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  const pin=(c,R,L,finish,roll=0)=>lay('gsPetalPin',...c,2*R,L,2*R,...finish,roll,PI/2);
  const plate=(c,w,h,d,finish,roll=0)=>lay('gsPetalBlock',...c,w,h,d,...finish,roll);
  geo.gsPetalPin=new T.CylinderGeometry(.5,.5,1,10);
  geo.gsPetalBlock=chamferedBlock(T,.043,.046,.078);
  geo.gsPetalLens=new T.SphereGeometry(.5,24,16);
  geo.gsPetalDrop=new T.SphereGeometry(.5,12,9);

  // The wheel is a pair of pierced concentric rails. Short tongues tie each
  // segment through both flanges, leaving the hooked spokes visible behind.
  const hub=[0,y,0],rho=r-.30;
  const polar=(a,R,d)=>[R*cos(a),y+R*sin(a),d];
  turn(old,hub,[[rho+.138,-.27],[rho+.208,-.201],[rho+.208,-.109],[rho+.15,-.075],
    [rho+.15,.175],[rho+.201,.196],[rho+.201,.255],[rho+.105,.324],
    [rho-.104,.324],[rho-.182,.263],[rho-.182,-.22],[rho-.1,-.27]],144);
  hoop(brass,hub,rho+.148,.289,.036,.038,144);
  hoop(copper,hub,rho-.148,-.193,.061,.084,132);
  hoop(patina,hub,rho+.145,.03,.021,.081,128);
  hoop(bronze,hub,2.426,.009,.118,.181,108);
  hoop(brass,hub,2.342,.153,.026,.047,108);
  hoop(patina,hub,2.462,.185,.049,.024,108);
  hoop(iron,hub,1.319,-.02,.105,.177,88);
  hoop(copper,hub,1.323,.17,.082,.043,88);
  const stride=tau/12;
  for(let i=0;i<12;i++){
    const a=i*stride+.084,at=(rad,offset,d)=>polar(a+offset,rad,d);
    for(let j=0;j<3;j++){
      const t=a+j*stride/3;
      plate(polar(t,r-.153,-.006),.296,j?.186:.273,.35,j?bronze:iron,t);
      if(!j){
        plate(polar(t,2.905,.017),.871,.241,.453,bronze,t);
        plate(polar(t,rho,.332),.436,.326,.091,brass,t);
        plate(polar(t,rho,-.272),.409,.255,.118,patina,t);
        pin(polar(t,rho,.381),.078,.062,old);
        pin(polar(t,rho,-.335),.084,.057,brass);
      }
    }
    // A bronze scrolled cleat braces the open web. Its return is shorter
    // than the spring on the next station.
    cast.leaf([[...at(.85,-.37,-.012),.164,.127],[...at(1.51,-.253,.034),.121,.122],
      [...at(2.07,-.078,.036),.081,.088],[...at(2.467,0,0),.167,.148]],
      ...bronze,[[.13,.027,p.gold,mat.gilt]],3);
    cast.leaf([[...at(2.22,-.043,.051),.064,.078],[...at(1.975,.069,.084),.059,.057],
      [...at(1.996,.171,.095),.048,.053],[...at(2.162,.184,.089),.04,.046],
      [...at(2.215,.127,.087),.029,.038]],
      ...brass,[],3);
    const crest=t=>at(2.498+.627*sin(t*PI)**.81,t*stride,.014);
    cast.leaf(sample(6,t=>[...crest(t),.047+.023*sin(t*PI),.063]),...patina,[],2);
    // Separate enamel plaques sit proud of the continuous structural rail.
    const inset=[[-.118,-.019],[-.103,-.041],[.103,-.041],[.118,-.019],
      [.118,.007],[.079,.034],[-.079,.034],[-.118,.007]];
    loft(i%4===0?copper:bronze,8,11,(u,t,j)=>{
      const [dr,dd]=inset[j];
      return at(rho+dr,stride-.061-(stride-.122)*t,.339+dd);
    });
    for(const dir of sides){
      wire(brass,sample(10,t=>at(rho+dir*(.064-.043*sin(t*PI)),.067+t*(stride-.134),.372)),.012);
      pin(at(2.422,dir*.037,.214),.047,.062,brass);
    }
    plate(at(rho,stride*.5,.373),.155,.155,.05,patina,a+stride*.5+PI/4);
    pin(at(rho,.5*stride,.399),.042,.037,gilt);
  }

  // Twin dovetails run behind the rotating rail. The axle steps out through
  // the bearing, its retaining ring and the raised shoulder of the bowl.
  for(const s of sides){
    const foot=[s*1.24,6.354,-.45];
    plate(foot,.658,.256,.693,old);
    plate([foot[0],6.402,-.473],.704,.104,.75,brass);
    const seat=[[-.33,-.286],[.33,-.286],[.27,-.106],[.27,.1],[.346,.28],[-.346,.28],[-.27,.1],[-.27,-.106]];
    const bearing=[[1.24,6.35,-.487,1],[1.22,6.61,-.554,1.01],[1.187,6.758,-.66,.86],
      [.594,9.82,-.67,.88],[.446,10.264,-.665,1.22],[.36,10.63,-.642,1.27]];
    loft(iron,8,5,(t,b,j,i)=>{
      const [u,h,d,w]=bearing[i],[du,dd]=seat[(8-j)%8];
      return [u*s+du*w,h,d+dd];
    });
    for(const t of [.09,.73,.941]){
      const h=6.758+t*3.062,u=s*(1.187-.593*t);
      plate([u,h,-.667],.653,.144,.631,bronze,.191*s);
      pin([u,h,-.988],.079,.07,brass);
      pin([u,h,-.347],.07,.06,old);
    }
    pin([s*1.24,6.319,-.097],.083,.092,brass);
  }
  turn(iron,hub,[[.77,-1.007],[.97,-.911],[.97,-.387],[.896,-.211],[.952,.23],
    [.81,.687],[.283,.687],[.283,-1.007]],72);
  hoop(bronze,hub,.655,-.991,.267,.094,64);
  hoop(brass,hub,.833,-1.058,.047,.05,60);
  hoop(patina,hub,1.05,-.109,.184,.146,72);
  hoop(bronze,hub,.914,.324,.202,.188,72);
  hoop(gilt,hub,1.061,.509,.043,.041,72);
  pin([0,y,-.066],.322,2.211,bronze);
  for(let i=0;i<10;i++){
    const a=tau*i/10+.04;
    pin(polar(a,.984,.524),.071,.064,gilt);
    pin(polar(a,.673,-1.09),.069,.061,copper);
  }

  // A pierced hinge has a broad rear cheek, raised thrust washer, an iron
  // pin and peened keepers. The support pins pass through the wheel.
  function bearing([u,h,d],R,mount){
    const c=[u,h,d],base=mount?-.283:d-R*.85;
    pin([u,h,(base+d)*.5],R*.59,d-base+.042,iron);
    turn(bronze,c,[[R*.76,-R*.73],[R*.94,-R*.63],[R,-R*.42],[R,R*.44],
      [R*.9,R*.62],[R*.69,R*.68],[R*.56,R*.53],[R*.56,-R*.73]],24);
    hoop(brass,c,.809*R,.606*R,.108*R,.078*R,22);
    hoop(iron,c,.511*R,.48*R,.182*R,.266*R,20);
    pin([u,h,d+R*.46],R*.43,R*.772,mount?brass:patina);
    pin([u,h,d+R*.829],R*.233,R*.143,mount?old:gilt);
    const angle=Math.atan2(h-y,u);
    for(let i=0;i<5;i++){
      const a=angle+i*tau/5;
      pin([u+R*.786*cos(a),h+R*.786*sin(a),d+R*.684],R*.077,R*.098,mount?copper:gilt);
    }
    if(mount)plate([u,h,d+R*.898],R*.352,R*.084,R*.065,coal,angle+.6);
    pin([u,h,base],R*.712,R*.181,old);
    pin([u,h,base-R*.127],R*.438,R*.15,copper);
  }

  // Local frame of a curved arm. All the coverings share the same centre
  // line, including their irregular breaks and the wire set into the glaze.
  function limb(A,B,R,bow,phase,ceramic){
    const a=point(A),b=point(B),axis=b.clone().sub(a);
    const bend=v(-axis.y,axis.x,0).normalize().multiplyScalar(bow);
    bend.z=.075*sin(phase*3.1);
    function frame(t){
      const o=a.clone().addScaledVector(axis,t).addScaledVector(bend,sin(t*PI));
      const dir=axis.clone().addScaledVector(bend,PI*cos(t*PI)).normalize();
      const side=v(-dir.y,dir.x,0).normalize();
      side.applyAxisAngle(dir,.145*sin(phase+t*3));
      const face=v().crossVectors(dir,side);
      const size=R*(1.11-.35*t+.127*sin(PI*t));
      return (angle,f=1)=>o.clone().addScaledVector(side,size*f*cos(angle))
        .addScaledVector(face,.89*size*f*sin(angle)).toArray();
    }
    function sleeve(finish,left,right,radii,n=16){
      const sections=radii.map((_,i)=>frame(left+(right-left)*i/(radii.length-1)));
      loft(finish,n,radii.length-1,(t,q,j,i)=>sections[i](tau*t,radii[i]));
    }
    sleeve(ceramic?old:brass,.012,.983,Array(15).fill(.924));
    for(const t of [.152,.824]){
      const delta=min(.053,.057/axis.length());
      sleeve(bronze,t-delta,t+delta,[1.011,1.119,1.152,1.115,1.01]);
      sleeve(gilt,t-.22*delta,t+.22*delta,[1.148,1.181,1.148]);
    }
    if(!ceramic){
      // A second narrow spring forms the open eye below the gilt bow.
      const offset=phase%2?1:-1;
      const line=sample(5,t=>{
        const f=.07+t*.87;
        return [...frame(f)(offset>0?0:PI,.62+1.184*sin(PI*t)),R*.218,R*.246];
      });
      cast.leaf(line,...bronze,[[.16,.018,p.gold,mat.gilt]],2);
      for(const s of sides){
        wire(s===1?gilt:old,sample(15,t=>frame(.19+t*.593)(PI*.5+s*.566,.92)),.016);
      }
      return;
    }
    const n=14,cut=.471+.047*sin(phase*1.35);
    const seam=sample(n,t=>cut+.022*sin(18*t+.37*phase)+.012*sin(36*t-phase));
    for(let k=0;k<2;k++){
      const rows=7,edge=sample(n,t=>.014*cos(21*t+.61*phase));
      const surface=(j,i,f=1)=>{
        const u=j/n;
        const lost=k===phase%2?max(0,1-abs(j-(4+phase%6))*.68):0;
        const left=k?seam[j]+.007+.066*lost:.162+edge[j];
        const right=k?.822+edge[j]:seam[j]-.007-.045*lost;
        const t=left+(right-left)*i/rows;
        return frame(t)(-.582+u*4.305+.072*sin(t*4.71+phase),f);
      };
      loft(k?ceramic:phase%3?milk:glaze,(n+1)*2,rows,(u,t,j,i)=>{
        const back=j>n;
        return surface(back?2*n+1-j:j,i,back?.896:1.047);
      },false,true);
      // The jagged seam is a real opening onto the copper core. Short gold
      // repairs branch at the chips rather than forming a printed pattern.
      const trace=(pairs,r,finish)=>wire(finish,pairs.map(([j,i])=>surface(j,i,1.045)),r);
      trace(sample(n,(t,j)=>[j,k?0:rows]),.011,brass);
      const j=5+(phase+k)%4;
      trace([[j,k?0:7],[j+1,k?1:6],[j,k?3:4],[j-1,k?4:3],[j,k?6:1]],.0095,gilt);
      trace([[j,k?3:4],[j+1,k?4:3],[j+2,k?4:3]],.007,copper);
      trace(sample(rows,(t,i)=>[2,i]),.015,brass);
    }
    for(const j of [0,1]){
      const a=j?3.664:-.561;
      wire(copper,sample(15,t=>frame(.163+t*.66)(a,.986)),.018);
    }
  }

  // Terminal oil cups stay upright on pins, independent of the inclination
  // of the spring. Six flutes lift the edge around a small opal wick.
  function cup(c,S,phase){
    const [u,h,d]=c;
    const edge=(a,rise,R)=>{
      const flute=.5+.5*cos(a*6+phase),rim=R*(1+.049*flute);
      return [u+S*rim*sin(a),h+S*(rise+.196*max(0,rise-.077)*flute),d+S*rim*cos(a)];
    };
    const contour=[[.083,-.115],[.113,-.102],[.153,.016],[.269,.109],[.324,.198],
      [.332,.248],[.313,.254],[.261,.187],[.187,.136],[.073,.115],[.071,-.084]];
    loft(bronze,36,contour.length,(t,b,j,i)=>edge(t*tau,contour[i][1],contour[i][0]),true);
    wire(gilt,sample(36,t=>edge(t*tau,.244,.326)),.018*S);
    hoop(brass,c,.132*S,.018*S,.036*S,.027*S,18,true);
    for(let i=0;i<6;i++){
      const a=(i*tau-phase)/6,tip=.354+.105*cos(a+PI);
      cast.leaf([[...edge(a,.041,.15),.041*S,.035*S],[...edge(a,.165,.312),.071*S,.045*S],
        [...edge(a,.231,.341),.048*S,.032*S],[...edge(a+.062,tip,.398),.011*S,.014*S]],
        ...(i%3?brass:glaze),[],2);
    }
    lay('gsPetalDrop',u,h+.328*S,d,.337*S,.501*S,.342*S,...lit);
    pin([u,h-.078*S,d],.108*S,.297*S,brass);
  }

  // The far branches clear the nearest two; the tall return passes to the
  // right of the letter rail. The two upright stems carry porcelain as well.
  const branches=[
    [[-1.36,7.77,.67],[-2.51,6.51,1.28],[-3.61,7.04,1.61],.239,.91,.162,-.171],
    [[-2.27,8.44,.45],[-2.25,7.28,.61],[-2.951,8.24,.759],.164,.69,-.189,.068],
    [[-1.99,9.78,.76],[-2.737,9.39,1.13],[-3.148,10.85,.89],.207,.885,.076,.085],
    [[-1.399,10.34,.83],[-2.089,10.067,1.465],[-1.761,11.029,1.577],.158,.693,.067,.098],
    [[1.31,11.36,.62],[2.198,11.34,1.25],[1.874,14.671,1.204],.267,.941,-.099,-.187],
    [[2.478,10.32,.596],[3.277,11.143,1.56],[3.945,13.858,1.435],.257,1.032,-.066,.093],
    [[3.19,9.93,.36],[4.12,11.37,.584],[4.438,12.58,.75],.182,.762,-.184,-.068],
    [[2.59,8.88,.563],[3.64,8.14,.91],[5.434,9.559,1.22],.267,1.014,-.163,-.156]
  ];
  for(const [i,[a,b,c,R,S,bow,spring]] of branches.entries()){
    yield;
    bearing(a,R*1.489,true);
    limb(a,b,R,bow,i,i%2?ivory:milk);
    bearing(b,R*1.309,false);
    limb(b,c,R*.783,spring,i+2,i===4?milk:i===6?glaze:null);
    cup(c,S,i*.26);
  }
  cast.leaf([[-2.39,y-.54,-.039,.111,.156],[-1.978,9.849,.061,.215,.194],
    [-1.492,9.112,-.071,.11,.082]],...bronze,[],4);

  // A cantilever from the nave cradles the lamp below its widest point.
  const bowl=[-.851,8.29,1.421];
  cast.leaf([[.34,10.451,.324,.362,.28],[.719,9.556,.68,.216,.19],
    [.548,8.873,1.133,.182,.171],[-.244,8.276,1.365,.179,.139],
    [-.85,8.231,1.407,.201,.18]],...old,[[.45,.026,p.brass,mat.gilt]],4);
  cast.leaf([[-.611,10.35,.351,.271,.25],[-1.535,9.598,.768,.197,.173],
    [-1.57,8.809,1.241,.132,.124],[-.856,8.242,1.41,.141,.119]],
    ...bronze,[[-.38,.023,p.gold,mat.gilt]],4);
  turn(bronze,bowl,[[.199,-.141],[.265,-.154],[.364,-.038],[.39,.058],[.643,.199],
    [.689,.266],[.632,.291],[.326,.188],[.111,.079],[.102,-.079]],60,true);
  hoop(gilt,bowl,.642,.257,.057,.032,54,true);
  hoop(patina,bowl,.344,-.039,.061,.061,48,true);
  const fulcrum=[1.247,9.453,1.386];
  bearing(fulcrum,.347,true);
  limb([1.764,10.383,.227],fulcrum,.246,.191,8,glaze);
  cast.leaf([[...fulcrum,.203,.169],[.957,8.961,1.816,.132,.115],
    [.031,8.657,1.947,.118,.098],[-.767,8.569,2.018,.191,.167],
    [-1.419,8.632,1.813,.087,.09],[-1.693,8.981,1.427,.024,.021]],
    ...brass,[[-.61,.028,p.copper,mat.copper],[.43,.021,p.gold,mat.gilt]],5);

  // The axis bends back under the opal. Petal edges, rolled backs,
  // veins and broken gold seams all follow the same cupped section.
  function stalk(h){
    const t=(h-bowl[1])/4;
    return [-.851+.417*sin(PI*t)-.102*t,h,1.418-.146*sin(PI*t)+.079*t*t];
  }
  const neck=[[.27,8.395],[.52,8.631],[.62,8.93],[.683,9.403],[.562,9.917],
    [.376,10.332],[.347,10.52],[.431,10.647],[.383,10.694],[.12,10.622],[.101,8.497]];
  loft(bronze,64,neck.length,(u,t,j,i)=>{
    const [R,h]=neck[i],[X,,D]=stalk(h),a=tau*u;
    const r=R*(1+.049*cos(12*a));
    return [X+r*sin(a),h,D+.873*r*cos(a)];
  },true);
  for(const [h,R]of [[10.404,.384],[10.649,.454]]){
    hoop(brass,stalk(h),R,0,.048,.045,48,true);
  }
  const pearl=stalk(11.234);
  lay('gsPetalLens',...pearl,1.206,1.426,1.175,...lit);
  for(let i=0;i<9;i++){
    const a=i*tau/9+.241;
    wire(brass,sample(18,t=>{
      const b=-1.173+2.406*t,r=cos(b),az=a+.431*sin(t*PI);
      return [pearl[0]+.606*r*sin(az),pearl[1]+.713*sin(b),pearl[2]+.591*r*cos(az)];
    }),.019);
  }
  hoop(brass,pearl,.256,.639,.069,.057,42,true);
  lay('gsPetalDrop',pearl[0],11.944,pearl[2],.273,.176,.273,...patina);

  function petal(layer,i,count,finish){
    const a0=(i+.47*layer)*tau/count-.197;
    const height=[8.493,8.721,10.071][layer];
    const front=.5+.5*cos(a0),lilt=sin(2.84*i+.493*layer);
    const length=[1.697+.37*lilt-.58*front,2.722-.614*front+.23*lilt,
      2.441-1.464*front+.132*lilt][layer];
    const rows=[19,26,23][layer],n=14;
    // Lay out all the leaves at a given elevation on the same ellipse.
    // Neighbours share the twist there, even when their tips end at
    // different heights. The outer whorl curls out to expose the next.
    function pet(j,k,back=0){
      const t=k/rows,q=j/n*2-1;
      const swell=sin(t*PI),wide=.054+.946*sin(t**1.108*PI)**.607;
      const h=height+length*t+.071*swell*q*q;
      const u=min(1,(h-height)/[1.9,3.102,2.553][layer]);
      const radius=[.407+1.287*sin(u*PI*.579)**.831,
        .516+.817*sin(u*PI*.924)**.804,
        .338+.567*sin(u*PI*.879)**.77][layer];
      const roll=(PI/count-.008)*wide;
      const a=a0+roll*q+[.513,-.478,.32][layer]*u;
      const [X,,D]=stalk(h);
      const rib=(.033*max(0,1-abs(q)*3.1)-.047*q*q-.012*cos(4.7*q))*swell;
      const R=radius+rib-back*(.044+.044*swell);
      const depth=[.737,.818,.959][layer];
      return [X+R*sin(a),h,D+depth*R*cos(a)];
    }
    loft(finish,(n+1)*2,rows,(u,t,j,k)=>j>n?pet(2*n+1-j,k,1):pet(j,k),false,true);
    // Locate the inlay on the same diagonal used to triangulate the
    // ceramic. Chords between arbitrary points on the ideal surface
    // would alternately disappear and stand proud of the glaze.
    function inlay(u,t){
      const x=u*n,y=t*rows,j=min(n-1,Math.floor(x)),k=min(rows-1,Math.floor(y));
      const f=x-j,g=y-k;
      const a=pet(j,k),b=f>=g?pet(j+1,k):pet(j,k+1),c=pet(j+1,k+1);
      return a.map((v,l)=>v*(1-max(f,g))+b[l]*abs(f-g)+c[l]*min(f,g));
    }
    const edge=layer===2?gilt:brass;
    for(const j of [0,n]){
      wire(edge,sample(rows,(t,k)=>pet(j,k,.132)),t=>.014+.009*sin(t*PI));
    }
    wire(edge,sample(6,t=>pet(t*n,rows,.133)),.013);
    wire(layer?brass:copper,sample(rows,(t,k)=>pet(n/2,k,.028)),t=>.007+.012*sin(t*PI));
    for(const s of sides){
      const h=.853+.079*sin(i*3.1+s*.87);
      wire(layer?copper:gilt,sample(24,t=>{
        const u=.5+s*(.334+.023*lilt)*sin(PI*t);
        return inlay(u,.194+(h-.194)*t);
      }),t=>.0046+.0051*sin(PI*t));
    }
    if(i%3===0){
      const line=[[0,.421],[.082,.438],[.186,.437],[.219,.49],[.397,.56],
        [.619,.608],[.763,.604],[.889,.714],[1,.738]];
      const join=(path,r)=>wire(gilt,path.flatMap(([u,t],j)=>{
        if(!j)return [inlay(u,t)];
        const [a,b]=path[j-1];
        return sample(4,f=>inlay(a+(u-a)*f,b+(t-b)*f)).slice(1);
      }),r);
      join(line,t=>.006+.0045*sin(PI*t));
      join([line[4],[.373,.62],[.315,.67],[.324,.686],[.214,.771]],t=>.006-.003*t);
    }
  }
  for(const [k,N] of [9,7,6].entries())for(let j=0;j<N;j++){
    if(!j)yield;
    const palette=[[jade,glaze,ivory],[milk,ivory,milk],[milk,glaze,milk]][k];
    petal(k,j,N,palette[j%3]);
  }

  // The key below the rim has two straps, a clevis and a captive jade tear.
  for(const s of sides){
    const X=-.433+s*.196;
    cast.leaf([[X+.136,7.672,.321,.093,.076],[X,7.318,.509,.086,.091],
      [X-.149,6.787,.712,.068,.084],[X-.266,6.49,.79,.088,.097]],
      ...bronze,[[0,.021,p.gold,mat.gilt]],3);
    pin([X+.043,7.465,.547],.07,.116,brass);
  }
  plate([-.707,6.491,.781],.651,.132,.211,brass);
  hoop(bronze,[-.711,6.268,.793],.242,0,.039,.045,27);
  lay('gsPetalDrop',-.711,6.227,.797,.227,.411,.155,...jade);
  pin([-.711,6.076,.793],.081,.11,brass);

  cast.finish(x,0,z,yaw);
  for(const [[colour,kind],{xyz,uv,idx}] of meshes){
    yield;
    const name='gsPetalCast'+kind+'_'+colour.toString(16);
    geo[name]=surfaceGeometry(xyz,uv,idx);
    lay(name,0,0,0,1,1,1,colour,kind);
  }
}
