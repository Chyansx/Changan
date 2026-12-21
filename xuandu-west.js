// Xuandu west gate. u runs along the entrance face and d points out of the court.
function xuanduWest(work){
  const {T,geo,mat,put,sides,turned,roundBeam,line,surfaceGeometry}=work;
  const {PI,sin,cos,abs,max,min,sqrt,ceil}=Math;
  const {x,z,yaw,deck,opening}=xuanduPlan.west,p=xuanduPaint;
  const {at,lay}=courtBay(work,x,z,yaw);
  const bay=(u,d,angle=0)=>{
    const [a,,b]=at(u,0,d);
    return courtBay(work,a,b,yaw+angle);
  };
  const block=(...args)=>lay('box',...args);
  const stroke=(fn,n,r,c,k)=>line(t=>at(...fn(t)),n,r,c,k);
  const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const darkStone=0x686a67,granite=0xaea593;
  const bronze=p.iron,brass=p.brass;

  // The platform is a U with an open light well between the two side ranges.
  // Set the joint of every tread at the same level as the platform nosing.
  function terrace(left,right,back,front){
    const u=(left+right)/2,d=(front+back)/2,w=right-left,l=front-back;
    block(u,.233,d,w-.05,.538,l-.05,darkStone,mat.ashlar);
    block(u,.51,d,w-.014,.084,l-.014,p.stone,mat.ashlar);
    block(u,.573,d,w,.074,l,granite,mat.ashlar);
  }
  terrace(-2.82,5.97,-9.6,8.4);
  terrace(-14.47,-2.82,1.27,7.98);
  terrace(-14.47,-2.82,-9.46,-4.58);
  function stairs(u,d,angle,half){
    const {lay}=bay(u,d,angle);
    for(let i=0;i<4;i++){
      const h=deck*(1-i/4),t=.32*(i+.5);
      lay('box',0,h/2-.064,t,2*half,h+.008,.32,p.stone,mat.ashlar);
      lay('rail',0,h-.038,t,2*half+.025,.076,.32,granite,mat.ashlar);
    }
    for(const s of sides){
      lay('rail',s*(half+.146),.342,.624,.266,.207,1.52,p.stone,mat.ashlar,0,.441);
      lay('plate',s*(half+.146),.102,1.256,.292,.228,.302,granite,mat.ashlar);
      lay('box',s*(half+.146),.267,.215,.254,.56,.436,darkStone,mat.ashlar);
    }
  }
  stairs(0,8.4,0,opening);
  stairs(0,-9.6,PI,opening);
  stairs(5.97,-1.01,PI/2,1.34);
  stairs(-2.82,-1.68,-PI/2,1.26);

  // A split screen on each side of the through passage leaves the post bases
  // outside the walking envelope. The two central bays open into the gardens.
  const posts=[8.107,4.63,.61,-3.84,-9.26];
  function pier(u,d,h,full=false){
    if(full)xuanduPost(work,...at(u,deck,d),h-deck,.207);
    else{
      lay('pole',u,(h+deck)/2,d,.327,h-deck,.327,p.wood,mat.oak);
      lay('plate',u,.703,d,.527,.186,.527,p.stone,mat.ashlar);
      lay('cap',u,.874,d,.433,.182,.433,bronze,mat.bronze);
      for(const h0 of [.985,h-.286])lay('pole',u,h0,d,.364,.045,.364,brass,mat.gilt);
    }
    lay('plate',u,h-.034,d,.46,.224,.484,p.wood,mat.oak);
    block(u,h+.113,d,.817,.143,.347,p.green,mat.jade);
    block(u,h+.231,d,.371,.132,.824,p.teak,mat.oak);
    for(const s of sides){
      block(u+s*.318,h+.241,d,.184,.143,.407,p.wood,mat.oak);
      block(u+s*.318,h+.341,d,.228,.097,.532,p.teak,mat.oak);
    }
  }
  for(const s of sides){
    for(const d of posts)pier(2.442*s,d,4.008,d===posts[0]||d===posts[4]);
    block(s*2.442,4.415,-.573,.353,.249,18.194,p.soot,mat.inkwood);
    block(s*2.442,4.535,-.573,.378,.045,18.225,brass,mat.gilt);
  }
  for(const d of posts){
    block(0,4.157,d,5.523,.246,.345,p.teak,mat.oak);
    block(0,4.025,d,4.908,.061,.362,p.green,mat.jade);
    for(const s of sides)block(2.137*s,4.318,d,.362,.124,1.107,p.wood,mat.oak);
  }
  for(let i=0;i<18;i++){
    const d=7.87-i*.969;
    block(0,4.584,d,5.11,.124,.168,p.teak,mat.oak);
  }
  block(0,4.675,-.571,5.052,.107,17.792,p.wood,mat.oak);
  for(const u of [-2.057,-.676,.676,2.057])block(u,4.509,-.571,.059,.056,17.791,p.green,mat.jade);

  function panel(u,d,angle,w,h,paper=true){
    const {lay}=bay(u,d,angle);
    const top=2.942,base=1.651;
    lay('box',0,(base+deck)/2,0,w,base-deck,.213,p.pale,mat.plaster);
    lay('box',0,(h+top)/2,0,w,h-top,.214,p.pale,mat.plaster);
    if(paper)lay('box',0,(top+base)/2,0,w,top-base,.048,0xc4d3bf,mat.rice);
    for(const y of [deck+.137,base,top,h-.086])
      lay('rail',0,y,0,w+.039,.137,.286,p.wood,mat.oak);
    for(const y of [base+.121,top-.121])lay('box',0,y,0,w,.041,.13,p.teak,mat.oak);
    const n=ceil(w/.279);
    for(let i=1;i<n;i++){
      const x=w*(i/n-.5),major=i%4===0;
      lay('box',x,(top+base)/2,0,major?.078:.041,top-base,major?.155:.104,
        major?p.wood:p.teak,mat.oak);
    }
    for(const s of sides)lay('stile',s*(w*.5-.063),(deck+h)*.5,0,.145,h-deck,.261,p.wood,mat.oak);
  }
  panel(4.154,8.115,0,3.424,4.109);
  panel(4.154,-9.26,PI,3.424,4.115);
  for(const [start,end] of [[8.114,4.63],[4.63,1.213],[-3.818,-6.461],[-6.461,-9.258]]){
    panel(5.812,(start+end)*.5,PI/2,start-end,4.093,end>0);
  }
  for(const d of [8.107,4.63,1.213,-3.818,-6.461,-9.26])pier(5.812,d,4.019);
  block(5.812,4.446,-.57,.304,.208,17.969,p.wood,mat.oak);
  for(const d of [8.104,4.63,.61,-3.84,-9.26])
    block(4.232,4.223,d,3.928,.248,.273,p.teak,mat.oak);

  // Open two-board doors are stowed along the aisle. Hinges, bronze straps,
  // round pulls and nail rows are visible from the stair and inside the gate.
  for(const s of sides){
    const {lay}=bay(s*2.24,7.128,-s*PI/2);
    lay('plate',0,2.185,0,2.039,3.063,.152,p.wood,mat.oak);
    for(let i=0;i<6;i++)lay('stile',(i-2.5)*.292,2.18,.086,.287,2.716,.05,
      i%2?p.teak:0x775139,mat.oak);
    for(const dir of sides)lay('stile',dir*.955,2.185,0,.147,3.097,.219,p.wood,mat.oak);
    for(const y of [.811,1.203,2.946,3.548]){
      lay('rail',0,y,.114,2.059,.117,.035,bronze,mat.bronze);
      for(let i=-2;i<=2;i++)lay('bead',i*.419,y,.146,.078,.078,.055,brass,mat.gilt);
    }
    lay('plate',.65*s,1.969,.143,.27,.317,.057,bronze,mat.bronze,PI/4);
    lay('bead',.65*s,1.991,.185,.127,.127,.136,brass,mat.gilt);
    lay('ring',.65*s,1.864,.217,.278,.278,1.264,brass,mat.bronze,0,-.168);
  }
  // A painted insert fits within the brass return on each face.
  for(const s of sides){
    const {lay}=bay(0,s>0?8.4:-9.546,s>0?0:PI);
    lay('rail',0,3.913,0,5.524,.316,.371,p.wood,mat.oak);
    lay('rail',0,3.768,.103,4.854,.063,.257,p.teak,mat.oak);
    lay('plate',0,4.191,.318,2.687,.732,.124,p.soot,mat.inkwood);
    lay('panel',0,4.191,.386,2.536,.616,1,p.soot,mat.lintel);
    for(const k of sides){
      lay('stile',.942*k,4.156,.176,.138,.586,.247,p.wood,mat.oak);
      lay('rail',0,4.191+.329*k,.379,2.614,.046,.045,brass,mat.gilt);
      lay('stile',1.282*k,4.191,.379,.045,.628,.045,brass,mat.gilt);
      lay('plate',1.89*k,4.155,.205,.536,.46,.137,p.green,mat.jade);
      lay('plate',1.89*k,4.155,.291,.294,.294,.072,bronze,mat.bronze,PI/4);
      lay('bead',1.89*k,4.155,.335,.142,.142,.095,brass,mat.gilt);
      lay('rail',2.449*k,4.409,.427,.287,.217,1.494,p.teak,mat.oak);
      lay('plate',2.449*k,4.423,1.176,.253,.176,.062,bronze,mat.bronze);
      lay('pin',2.449*k,4.425,1.218,.102,.056,.102,brass,mat.gilt,0,PI/2);
    }
  }

  // One deep plaster reveal, with the circular opening cut right through.
  const moonU=-8.416,moonD=7.805,moonY=2.329,moonR=1.177;
  const moon=new T.Shape();
  moon.moveTo(-5.904,deck-moonY);
  moon.lineTo(5.904,deck-moonY);
  moon.lineTo(5.904,3.956-moonY);
  moon.lineTo(-5.904,3.956-moonY);
  moon.closePath();
  const hole=new T.Path(Array.from({length:64},(_,i)=>
    new T.Vector2(cos(i*PI/32)*moonR,-sin(i*PI/32)*moonR)));
  hole.closePath();
  moon.holes.push(hole);
  geo.xtSideReveal=new T.ExtrudeGeometry(moon,{depth:.291,bevelEnabled:false,curveSegments:32});
  lay('xtSideReveal',moonU,moonY,moonD-.1455,1,1,1,p.pale,mat.plaster);
  turned('xtSideRevealRim',[[1.081,-.166],[1.081,.166],[1.129,.194],[1.219,.194],
    [1.238,.169],[1.238,.126],[1.172,.123],[1.172,-.126],[1.238,-.127],
    [1.238,-.169],[1.219,-.194],[1.129,-.194],[1.081,-.166]].reverse(),56);
  geo.xtSideRevealRim.normalizeNormals();
  lay('xtSideRevealRim',moonU,moonY,moonD,1,1,1,p.wood,mat.oak,0,PI/2);
  for(const s of sides){
    lay('ring',moonU,moonY,moonD+s*.197,2.313,2.313,2.41,brass,mat.gilt);
    lay('ring',moonU,moonY,moonD+s*.151,2.577,2.577,2.119,p.green,mat.jade);
    const h=2*sqrt(1.1**2-.374**2);
    block(moonU,moonY+s*.374,moonD,h,.058,.079,p.wood,mat.oak);
  }
  for(let i=-3;i<=3;i++){
    const u=.267*i,h=2*sqrt(1.102**2-u*u);
    block(moonU+u,moonY,moonD,.061,h,.091,p.green,mat.jade);
    for(const s of sides)lay('plate',moonU+u,moonY+s*.374,moonD,.093,.093,.108,
      i%2?brass:p.teak,i%2?mat.bronze:mat.oak,PI/4);
  }
  for(const d of [moonD,1.455,-4.781,-9.261]){
    const front=d===moonD||d===-4.781,h=d===moonD?3.904:3.681;
    for(const u of [-14.249,-10.319,-6.388,-2.627]){
      block(u,(h+deck)*.5,d,.21,h-deck,.354,p.wood,mat.oak);
      block(u,.794,d,.337,.368,.396,p.stone,mat.ashlar);
      block(u,h-.134,d,.701,.173,.56,p.teak,mat.oak);
      block(u,h-.017,d+(front?.193:-.193),.251,.124,1.061,p.green,mat.jade);
    }
    for(const y of d===moonD?[deck+.201,h-.274,h-.03]:[h-.03]){
      block(moonU,y,d,11.991,y<1?.165:.139,.336,p.wood,mat.oak);
    }
    if(d!==moonD)for(const u of [-12.292,-8.36,-4.505])
      panel(u,d,front?0:PI,3.84,h-.119,false);
  }
  for(const [d,w] of [[4.626,6.357],[-7.024,4.48]]){
    panel(-14.273,d,-PI/2,w,3.867);
    for(const u of [-14.194,-10.319,-6.388,-2.667])
      block(u,3.887,d,.261,.252,w+.955,p.teak,mat.oak);
    block(-8.416,3.994,d,11.972,.134,w+.43,p.wood,mat.oak);
  }

  // Each strip shares its stations with the adjacent face. Along a roof the
  // first coordinate runs down the ridge, the second across both pitches.
  // The curved enclosure uses the same orientation, with the outer face at +q.
  const strips=new Map(),casting=courtCasting(work,'xtSideInlay');
  function strip(key,c,k,n,m,point,reverse=false){
    if(!strips.has(key))strips.set(key,{xyz:[],uv:[],index:[],c,k});
    const {xyz,uv,index}=strips.get(key);
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [u,y,d,s,t]=point(i/n,j/m),b=xyz.length/3;
      xyz.push(u,y,d);
      uv.push(s??i/n,t??j/m);
      if(i&&j){
        const a=b-n-2;
        if(reverse)index.push(a,b,b-1,a,b-n-1,b);
        else index.push(a,b-1,b,a,b,b-n-1);
      }
    }
  }
  const raised=([u,y,d],dy)=>[u,y+dy,d];
  function horn(start,du,dd,size){
    const [u,h,d]=start;
    const tip=[[0,0,.149],[.202,.054,.155],[.444,.253,.133],[.782,.498,.077],[.976,.816,.009]];
    casting.leaf(tip.map(([a,b,r])=>[u+a*du*size,h+b*size,d+a*dd*size,r*size,.73*r*size]),
      brass,mat.bronze,[],3);
  }
  function roof(path,length,halfDepth,rows,thickness,tipScale,ornate=true){
    const rolls=ceil(length/(ornate?.346:.421)),n=rolls*(ornate?3:2),m=rows*2;
    const skin=(t,q,f)=>{
      const rib=max(0,cos(2*PI*t*rolls));
      const h=mix(.011+.048*rib,-thickness,f);
      return [...raised(path(t,q),h),t*rolls,abs(q)*halfDepth/.334];
    };
    strip('Tile',p.slate,mat.glaze,n,m,(t,v)=>skin(t,v*2-1,0));
    strip('Soffit',p.wood,mat.oak,n,m,(t,v)=>skin(t,v*2-1,1),true);
    for(const s of sides){
      const end=(s+1)/2;
      strip('Barge',p.soot,mat.inkwood,n,1,(t,v)=>skin(t,s,v),s===-1);
      strip('Barge',p.soot,mat.inkwood,m,1,(v,h)=>skin(end,v*2-1,h),s===1);
      const edge=t=>path(t,s);
      stroke(t=>raised(edge(t),-.018),max(12,ceil(length*1.6)),.053,brass,mat.gilt);
      stroke(t=>raised(edge(t),-thickness+.006),max(12,ceil(length*1.6)),.066,p.teak,mat.oak);
      for(const q of sides){
        const corner=path(end,q);
        const [x0,,z0]=path(end,.95*q),[x1,,z1]=path(end-.023*s,q);
        const dx=corner[0]-x0,dz=corner[2]-z0,l=Math.hypot(dx,dz);
        const ax=corner[0]-x1,az=corner[2]-z1,a=Math.hypot(ax,az);
        horn(corner,.35*dx/l+.49*ax/a,.35*dz/l+.49*az/a,tipScale*.723);
        stroke(t=>raised(path(end,q*t),.036),rows,.106,brass,mat.bronze);
        stroke(t=>raised(path(end,q*t),-thickness+.023),rows,.074,p.teak,mat.oak);
      }
      for(let i=1;i<rolls;i++){
        const t=i/rolls,[u,y,d]=edge(t),[a,,b]=path(t,s*.946);
        const len=Math.hypot(u-a,d-b);
        const U=(u-a)/len,D=(d-b)/len;
        const origin=at(u-.143*U,y-.078,d-.143*D),face=at(u+.059*U,y-.078,d+.059*D);
        roundBeam(origin,face,.081,bronze,mat.bronze,'pin');
        if(ornate&&i%2===0){
          const [x,,z]=path(t,s*.844);
          roundBeam(at(u-.112*U,y-thickness-.029,d-.112*D),
            at(x,y-thickness+.064,z),.058,p.teak,mat.oak,'pin');
        }
      }
      const peak=path(end,0),next=path(end-.02*s,0);
      const du=peak[0]-next[0],dd=peak[2]-next[2],len=Math.hypot(du,dd);
      horn(raised(peak,.108),du/len,dd/len,tipScale);
    }
    const segments=max(14,ceil(length*1.93));
    stroke(t=>raised(path(t,0),.081),segments,.158,brass,mat.bronze);
    stroke(t=>raised(path(t,0),.206),segments,.067,p.gold,mat.gilt);
  }

  // The long western ridge rises as it passes over the gate. Its curved verge
  // closes back onto the chamber above the central aisle.
  const wing=(t,q)=>{
    const f=abs(q),bend=ease((t-.388)/.61),lip=abs(2*t-1)**10;
    const u=-17.12+18.93*t+(1-f)**1.647*(1.479-2.643*t)-3.768*bend*f**2.54;
    const d=5.317-.713*bend+q*4.766;
    const y=4.043+2.394*(1-f)**1.81+3.437*bend*(1-.876*f**1.47)+lip*(.23+.506*f*f);
    return [u,y,d];
  };
  roof(wing,18.93,4.766,10,.237,1.034);
  const rear=(t,q)=>{
    const f=abs(q),lip=abs(2*t-1)**9;
    return [-16.241+13.628*t+(1-2*t)*.651*(1-f),
      4.015+1.216*(1-f)**1.767+lip*(.109+.247*f*f),-7.036+3.489*q];
  };
  roof(rear,13.628,3.489,7,.196,.51,false);
  const front=(t,q)=>{
    const f=abs(q),lip=abs(2*t-1)**7;
    return [q*(q<0?3.347:7.263),4.727+1.592*(1-f)**1.825+.434*ease(t)+.731*lip*f*f,
      8.957-9.414*t+.629*f**1.46*(1-2*t)];
  };
  roof(front,9.414,5.246,10,.224,.726);
  const east=(t,q)=>{
    const f=abs(q),tip=abs(2*t-1)**9;
    return [.464+q*(q<0?5.292:6.121),5.057+2.724*(1-f)**1.693+.317*(1-t)+
      tip*(.103+.863*f*f),1.283-12.029*t-.953*(1-2*t)*f**1.282];
  };
  roof(east,12.029,5.716,10,.246,1.064);
  const hood=(t,q)=>[q*2.771,4.518+1.371*(1-abs(q))**1.563+.22*q**6+.21*t,
    10.312-2.907*t-.191*q*q];
  roof(hood,2.907,2.771,8,.166,.535);

  // A gable is a closed timber cheek with a raked plank on either face.
  // Both long returns and the narrow entrance canopy can be seen from below.
  function gable(path,t,base,dir,span,depth){
    const face=(q,v,f)=>{
      const [u,y,d]=path(t,q*span),shift=(f-.5)*depth;
      return [u+dir[0]*shift,mix(base,y-.093,v),d+dir[1]*shift];
    };
    for(const side of [0,1]){
      strip('Pediment',p.wood,mat.oak,20,1,(q,v)=>face(q*2-1,v,side),side===1);
      const verge=q=>raised(face(q,.999,side),-.174);
      stroke(a=>verge(a*2-1),20,.066,p.teak,mat.oak);
    }
    strip('Pediment',p.wood,mat.oak,20,1,(q,v)=>face(q*2-1,0,v),true);
    strip('Pediment',p.wood,mat.oak,20,1,(q,v)=>face(q*2-1,1,v));
    for(const s of sides)strip('Pediment',p.wood,mat.oak,1,1,(q,v)=>face(s,v,q),s===-1);
  }
  gable(wing,.058,3.964,[-1,0],.767,.197);
  gable(wing,.94,4.337,[-1,0],.787,.269);
  gable(rear,.083,3.902,[-1,0],.715,.202);
  gable(rear,.894,3.902,[-1,0],.715,.202);
  gable(front,.08,4.436,[0,1],.842,.193);
  gable(east,.87,4.409,[0,1],.924,.239);
  gable(east,.092,4.62,[0,1],.909,.204);
  gable(hood,.167,4.45,[0,1],.921,.157);
  for(const s of sides){
    block(s*2.214,5.063,4.688,.301,1.284,.342,p.wood,mat.oak);
    block(s*2.214,5.049,-8.995,.325,1.341,.369,p.wood,mat.oak);
    block(s*2.177,4.861,-4.357,.26,.369,10.312,p.teak,mat.oak);
    block(s*2.15,4.54,9.21,.22,.214,1.391,p.wood,mat.oak);
  }
  block(0,4.506,9.806,5.329,.139,.201,p.green,mat.jade);
  block(0,4.426,9.814,5.184,.048,.236,brass,mat.gilt);
  block(0,5.056,9.837,.173,1.092,.173,p.teak,mat.oak);
  for(const s of sides){
    const k=s*PI/2;
    lay('bead',.239*s,4.799,9.87,.133,.146,.104,brass,mat.gilt);
    lay('pin',.645*s,4.672,9.83,.112,.19,.112,bronze,mat.bronze,0,k);
  }
  casting.pair([[.034,5.526,9.902,.043,.029],[.237,5.101,9.943,.082,.046],
    [.677,4.828,9.932,.071,.038],[1.141,4.659,9.914,.039,.026],
    [1.478,4.632,9.906,.008,.009]],p.green,mat.jade,[[.57,.021,brass]],4);
  casting.pair([[.033,4.595,9.922,.031,.034],[.328,4.628,9.937,.054,.035],
    [.436,4.762,9.948,.047,.033],[.326,4.889,9.945,.034,.029],
    [.231,4.79,9.922,.011,.014]],brass,mat.gilt,[],3);

  // The wall centre line is a tangent, a quarter circle and a second tangent.
  // Measure each course on its own radius so that both drips follow the bend.
  const radius=6.542,cornerU=11.885,cornerD=-3.285;
  const first=cornerU-5.764,arc=radius*PI/2,tail=3.772,total=first+arc+tail;
  function wall(t,q,y){
    const a=t*total;
    if(a<=first)return [5.764+a,y,cornerD+radius+q];
    if(a>=first+arc)return [cornerU+radius+q,y,cornerD-(a-first-arc)];
    const theta=(a-first)/radius;
    return [cornerU+(radius+q)*sin(theta),y,cornerD+(radius+q)*cos(theta)];
  }
  function course(key,c,k,under,height,half,top=half){
    const profile=[[-half,under],[-top,height],[top,height],[half,under]];
    for(let i=0;i<4;i++){
      const [q,y]=profile[i],[Q,Y]=profile[(i+1)%4];
      strip(key,c,k,48,1,(t,v)=>[...wall(t,mix(q,Q,v),mix(y,Y,v)),t*total*.5,v]);
    }
    for(const end of [0,1])strip(key,c,k,1,1,(u,v)=>
      wall(end,(u*2-1)*mix(half,top,v),mix(under,height,v)),end===0);
  }
  course('Curb',darkStone,mat.ashlar,-.064,.394,.532,.461);
  course('String',p.stone,mat.ashlar,.39,.547,.508,.502);
  course('Wall',p.pale,mat.plaster,.543,2.912,.422,.401);
  course('Beam',p.wood,mat.oak,2.904,3.096,.503,.542);
  course('Fillet',p.teak,mat.oak,3.093,3.222,.655,.656);
  function coping(t,q){
    const f=abs(q);
    return wall(t,1.992*q,3.144+1.376*(1-f)**1.756+.659*ease((t-.48)/.52)+
      .889*t**13+.081*cos(2*PI*t));
  }
  roof(coping,total,1.992,7,.178,1.177);
  for(let i=0;i<31;i++){
    const t=(i+.5)/31,rise=coping(t,1)[1]-3.144;
    const theta=min(PI/2,max(0,(t*total-first)/radius));
    const [u,,d]=wall(t,0,0);
    const {lay}=bay(u,d,theta);
    lay('rail',0,2.987+rise*.54,0,.127,.171,3.438,p.wood,mat.oak);
    lay('box',0,3.284+rise*.5,0,.228,.329+rise,.485,p.teak,mat.oak);
    for(const s of sides){
      lay('box',0,3.083+rise*.36,.776*s,.163,.144+rise*.71,.22,p.green,mat.jade);
      lay('plate',0,3.005,.762*s,.186,.168,.257,bronze,mat.bronze);
    }
    if(i%5===0){
      for(const s of sides){
        lay('stile',0,1.722,.403*s,.172,2.39,.119,p.teak,mat.oak);
        lay('plate',0,2.832,.499*s,.309,.217,.278,p.wood,mat.oak);
      }
    }
  }
  const endFace=bay(cornerU+radius,cornerD-tail,PI);
  endFace.lay('stile',0,1.931,.026,1.124,3.914,.423,p.stone,mat.ashlar);
  endFace.lay('plate',0,3.807,.041,1.41,.341,.614,darkStone,mat.ashlar);
  endFace.lay('box',0,4.482,-.113,.53,1.21,.61,p.wood,mat.oak);
  gable(coping,.974,3.902,[0,1],.801,.17);

  // Layered outcrops, with a separate broken skyline for each mass. The
  // strata meet below the soil and turn back into the foot of the wall.
  const rand=xuanduRandom(1669);
  const crags=[p.stone,granite].map(c=>({xyz:[],uv:[],faces:[],c}));
  function rock(u,d,w,h,l,angle,index){
    const {xyz,uv,faces}=crags[index%2],count=9,offset=xyz.length/3;
    const irregular=Array.from({length:count},()=>.67+rand()*.395);
    const slope=rand()*.664-.34;
    for(const [row,[height,scale,drift]] of
      [[-.14,1,0],[.198,.97,.047],[.673,.589,.167],[.884,.424,.229],[1,.173,.27]].entries()){
      for(let j=0;j<count;j++){
        const a=j*2*PI/count+.063*row;
        const r=irregular[j]*scale*(.882+.136*rand());
        const X=r*cos(a)*.54+drift*slope,Z=r*sin(a)*.526;
        const y=height+(.103*rand()-.045)+X*.105;
        xyz.push(u+cos(angle)*X*w+sin(angle)*Z*l,y*h-.017,d-sin(angle)*X*w+cos(angle)*Z*l);
        uv.push((1+X)*w,y*h);
        if(row){
          const i=offset+row*count+j,b=offset+row*count+(j+1)%count;
          faces.push(i-count,i,b,i-count,b,b-count);
        }
      }
    }
    for(let j=1;j<count-1;j++){
      const top=offset+4*count;
      faces.push(offset,offset+j,offset+j+1,top,top+j+1,top+j);
    }
  }
  for(const [i,a] of [
    [-15.391,8.179,2.49,1.33,1.64,-.395],[-14.379,8.701,2.86,1.87,1.636,.18],
    [-13.141,8.93,1.837,.87,1.293,.72],[7.369,4.451,2.24,1.05,1.354,-.314],
    [8.683,4.731,2.713,.855,1.531,-.207],[10.15,4.442,2.652,1.26,1.625,-.076],
    [11.56,4.54,2.94,1.077,1.83,.466],[13.318,4.169,4.753,2.447,1.824,.258],
    [14.509,3.783,3.162,1.526,1.889,.311],[15.828,3.053,2.917,1.27,1.803,.605],
    [16.615,2.908,1.996,.824,1.562,.38],[7.677,-6.91,1.233,1.02,1.22,1.019],
    [10.769,-7.672,1.747,1.583,1.651,-.391],[10.84,-6.666,1.731,.719,1.215,.542]
  ].entries())rock(...a,i);
  for(const [i,{xyz,uv,faces,c}] of crags.entries()){
    const key='xtSideCrag'+i;
    const indexed=surfaceGeometry(xyz,uv,faces);
    geo[key]=indexed.toNonIndexed();
    geo[key].computeVertexNormals();
    indexed.dispose();
    lay(key,0,0,0,1,1,1,c,mat.rock);
  }

  // The stone basin has a rolled lip and a recessed planting bed. Its centre
  // at (9.3, .43, -7.1) is left clear for the garden's pine.
  const bed=bay(9.3,-7.1);
  turned('xtSideBasin',[[1.84,.042],[2.03,.054],[2.107,.111],[2.051,.183],[1.961,.222],
    [1.943,.28],[2.176,.524],[2.243,.545],[2.261,.633],[2.187,.693],[1.991,.682],
    [1.903,.587],[1.813,.39],[1.712,.287],[1.84,.042]],48);
  geo.xtSideBasin.normalizeNormals();
  bed.lay('xtSideBasin',0,0,0,1,1,1,granite,mat.ashlar);
  bed.lay('drum',0,.244,0,3.803,.372,3.803,p.wood,mat.loam);
  bed.lay('ring',0,.63,0,4.441,4.441,3.26,darkStone,mat.ashlar,0,PI/2);
  bed.lay('drum',0,.006,0,5.893,.114,5.893,p.stone,mat.ashlar);
  for(let i=0;i<5;i++){
    const t=i/4;
    put('plate',...at(7.781+.971*sin(PI*t),.017,-1.263-2.263*t),
      1.187,.125,.524,i%2?p.stone:granite,mat.ashlar,yaw+.184-.436*t);
  }
  for(const [key,{xyz,uv,index,c,k}] of strips){
    const name='xtSide'+key;
    geo[name]=surfaceGeometry(xyz,uv,index);
    lay(name,0,0,0,1,1,1,c,k);
  }
  casting.finish(x,0,z,yaw);
}
