// The two festival sculptures are carved in the round. Positions here
// are in the figure's own frame, +Z forwards. The same section carries
// the raised arm, its bronze sleeve and the fingers around the shaft.
function changleCarving(T,geo){
  const {PI,cos,sin,hypot}=Math;
  const material={
    Cedar:[0xaa5931,100],Mask:[0xbf7748,100],Hair:[0x251c28,100],
    Gilt:[0xc28a43,101],Rim:[0xe3b65c,101],Ink:[0x392128,100],
    Lip:[0x852c23,100],Red:[0x80352c,100],Teal:[0x215257,100],
    Sun:[0xba6c32,102],Leaf:[0x678045,102]
  };
  const plates=new Map();
  // Merge parts by finish. Adjacent longitudes use the same vertices,
  // including the forehead and palm seams. Only the index lists change
  // between the full sculpture and its smaller reflections.
  const {surfaceGeometry}=surfaceBuilder(T,geo);
  function shell(id,n,rows){
    if(!plates.has(id))plates.set(id,{p:[],uv:[],full:[],mid:[],far:[]});
    const {p,uv,full,mid,far}=plates.get(id);
    const end=rows.length-1,indices=[];
    function vertex(point,u,t){
      const i=p.length/3;
      p.push(...point);uv.push(u,t);
      return i;
    }
    for(let j=0;j<=end;j++){
      const ring=rows[j],a=ring(0),b=ring(PI);
      if(hypot(...add(a,b,-1))<.000001){
        indices.push(Array(n).fill(vertex(a,.5,j/end)));
      }else indices.push(Array.from({length:n},(_,i)=>vertex(ring(2*PI*i/n),i/n,j/end)));
    }
    const caps=[0,end].map(j=>indices[j][0]===indices[j][1]?-1:vertex(mix(rows[j](0),rows[j](PI),.5),.5,j/end));
    function level(out,stride){
      const nx=Math.max(4,Math.ceil(n/stride)),ny=end<=4?end:Math.ceil(end/stride);
      const at=(i,j)=>indices[Math.round(j*end/ny)][Math.round(i*n/nx)%n];
      for(let i=0;i<nx;i++){
        for(let j=0;j<ny;j++){
          const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
          if(c!==d)out.push(a,d,c);
          if(a!==b)out.push(a,c,b);
        }
        if(caps[0]>=0)out.push(caps[0],at(i,0),at(i+1,0));
        if(caps[1]>=0)out.push(caps[1],at(i+1,ny),at(i,ny));
      }
    }
    level(full,1);level(mid,2);level(far,3);
  }
  // Rows [height, lateral radius, depth, forward offset, lateral offset].
  function turn(id,rows,n=24,relief){
    shell(id,n,rows.map(([y,w,d,z=0,x=0],i)=>a=>{
      const p=[x-w*sin(a),y,z+d*cos(a)];
      return relief?relief(p,a,i):p;
    }));
  }
  function oval(id,[x,h,z],w,y,d){
    const rows=[];
    for(let i=0;i<=10;i++){
      const a=(i/10-.5)*PI;
      rows.push([h+y*sin(a),w*cos(a),d*cos(a),z,x]);
    }
    turn(id,rows,16);
  }
  const unit=p=>{const d=hypot(...p);return p.map(v=>v/d)};
  const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  // The minor and major axes travel with the centre line, including at
  // the turn of a finger. The radii need not be the same at each joint.
  function cut(id,rows,n=10,guide=[1,0,0]){
    const last=rows.length-1,u=new T.Vector3(...guide);
    const tangent=new T.Vector3(),v=new T.Vector3();
    const sections=rows.map(([x,y,z,w,d=w],i)=>{
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(last,i+1)];
      tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(Math.abs(tangent.dot(u))>.984)u.set(0,Math.abs(tangent.y)<.91?1:0,Math.abs(tangent.y)<.91?0:1);
      v.crossVectors(u,tangent).normalize();u.crossVectors(tangent,v);
      const A=u.toArray(),B=v.toArray();
      return t=>add(add([x,y,z],A,w*cos(t)),B,d*sin(t));
    });
    shell(id,n,sections);
    return sections;
  }
  function line(id,p,q,shape,n,guide){
    cut(id,shape.map(([t,w,d])=>[...mix(p,q,t),w,d??w]),n,guide);
  }
  function wire(id,points,w,count=10,n=7){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    cut(id,curve.getPoints(count).map((p,k)=>[...p.toArray(),typeof w==='function'?w(k/count):w]),n);
  }
  function ring(id,p,q,t,width,r,n=16){
    line(id,p,q,[[t-width,r*.91],[t-width*.73,r],[t+width*.73,r],[t+width,r*.91]],n);
  }
  function finish(prefix,x,h,z,scale,yaw){
    const names=[];
    for(const [id,{p,uv,full,mid,far}] of plates){
      const name='changle'+prefix+id;
      const g=geo[name]=surfaceGeometry(p,uv,full);
      g.userData.profiles=[[7,far],[24,mid]];
      names.push([name,...material[id]]);
    }
    plates.clear();
    return work=>{
      for(const [name,colour,mode] of names)work.put(name,x,h,z,scale,scale,scale,colour,mode,yaw);
    };
  }
  return {turn,oval,cut,wire,line,ring,unit,add,finish};
}

function changleStatues(T,geo){
  const c=changleCarving(T,geo);
  const canopy=changleCanopyStatue(c),pipe=changleWindPlayer(c);
  for(const [id,encoded] of Object.entries(changleContact)){
    const uv=geo['changle'+id].attributes.uv,ao=materialBytes(encoded);
    if(uv.count!==ao.length)throw Error('Rebuild the street sculptures with tools/bake-changle.cjs');
    for(let i=0;i<ao.length;i++)uv.setY(i,ao[i]/255);
  }
  return work=>{canopy(work);pipe(work)};
}

// Layered hair, carved eyelids and a folded lotus comb. The hairline
// follows the temples; the back of the bun can be seen from the bridge.
function changleHeaddress(c,flute){
  const {turn,wire,oval,cut}=c;
  const {PI,cos,sin,abs,exp}=Math;
  const leftRight=[-1,1],arch=(v,w)=>exp(-v*v/(w*w));
  const face=[
    [5.372,.058,.081,.184],[5.394,.121,.136,.14],[5.421,.161,.177,.115],
    [5.463,.204,.231,.081],[5.491,.232,.266,.042],[5.522,.253,.278,.028],
    [5.548,.264,.279,.027],[5.582,.275,.277,.032],[5.614,.28,.281,.033],
    [5.648,.284,.287,.03],[5.69,.286,.291,.026],[5.743,.291,.293,.021],
    [5.78,.286,.3,.012],[5.822,.284,.302,.007],[5.884,.283,.302,-.004],
    [5.971,.276,.289,-.019],[6.051,.241,.253,-.025],[6.134,.14,.161,-.044]
  ];
  const relief=([x,y,z],a)=>{
    if(cos(a)<.12)return [x,y,z];
    const d=abs(x),nose=arch(x,.048),ridge=arch(x,.061);
    z+=ridge*(.029*arch(y-5.687,.12)+.028*arch(y-5.609,.048));
    z+=.017*nose*arch(y-5.607,.025)+.016*arch(d-.043,.022)*arch(y-5.591,.026);
    z-=.031*arch(d-.126,.082)*arch(y-5.683,.045);
    z+=.027*arch(d-.143,.083)*arch(y-5.775,.043);
    z+=.017*arch(d-.175,.078)*arch(y-5.593,.055);
    z+=.021*arch(d,.089)*arch(y-5.512,.024);
    return [x,y,z];
  };
  turn('Mask',face,56,relief);
  for(const s of leftRight){
    oval('Cedar',[s*.28,5.62,-.01],.047,.113,.064);
    oval('Rim',[s*.296,5.539,.007],.038,.041,.033);
    wire('Gilt',[[s*.297,5.53,.012],[s*.317,5.431,.024],[s*.307,5.36,.045]],.008,5);
    oval('Teal',[s*.307,5.346,.048],.025,.057,.028);
    wire('Hair',[[s*.058,5.777,.307],[s*.116,5.805,.299],[s*.186,5.81,.254],
      [s*.227,5.789,.19]],t=>.004+.012*sin(PI*t),11);
    wire('Ink',[[s*.057,5.68,.304],[s*.117,5.665,.27],[s*.181,5.67,.229],
      [s*.209,5.69,.197]],t=>.002+.009*sin(PI*t),11);
    wire('Mask',[[s*.068,5.694,.302],[s*.128,5.689,.272],[s*.184,5.696,.226]],.011,9);
    oval('Cedar',[s*.034,5.588,.339],.011,.006,.007);
    wire('Lip',[[0,5.516,.331],[s*.034,5.521,.331],[s*.087,5.514,.299]],t=>.002+.013*(1.-t*t),8);
  }
  oval('Lip',[0,5.497,.319],.066,.016,.012);
  cut('Gilt',[[0,5.821,.317,.008],[0,5.849,.314,.023],[0,5.907,.302,.003]],8);
  // Separate waves across the brow, with the side hair pulled high
  // behind the ear. A tilted knot sits in its own chased bronze socket.
  turn('Hair',[[5.62,.275,.279,-.061],[5.779,.341,.362,-.063],
    [5.922,.36,.389,-.041],[6.057,.349,.366,-.036],
    [6.145,.312,.308,-.066],[6.208,.191,.232,-.079],[6.227,.07,.081,-.087]],36,
    ([x,y,z],a,i)=>{
      const w=Math.max(0,cos(a)),t=1.-i/6;
      const rise=(.291*w**.58+.043*sin(3*a)*w)*t**2.3;
      return [x*(1.-.18*t*t*w),y+rise,z+.087*t*t*w];
    });
  for(let i=-6;i<=6;i++){
    const a=i*.226,w=cos(a);
    wire(i%4?'Hair':'Ink',[[.344*sin(a),5.782+.19*w,.381*w-.041],
      [.348*sin(a-.048),6.026+.056*w,.381*w-.059],
      [.283*sin(a-.141),6.13,.315*w-.092],
      [.146*sin(a-.18),6.213,.189*w-.108]],t=>.008+.014*sin(t*PI),9);
  }
  turn('Gilt',[[6.138,.224,.229,-.09],[6.193,.252,.268,-.09],[6.219,.189,.203,-.09]]);
  turn('Hair',[[6.202,.142,.152,-.108],[6.255,.222,.227,-.127],
    [6.317,.262,.237,-.158],[6.474,.246,.208,-.18],
    [6.546,.196,.153,-.18],[6.573,.12,.085,-.181],[6.582,.027,.022,-.16]],24,
    ([x,y,z])=>[x,y+x*(flute?-.293:.201),z]);
  for(const s of leftRight){
    const X=s*.372;
    cut('Gilt',[[0,6.186,-.095,.018],[X,6.247,-.092,.027],[1.22*X,6.263,-.083,.006]]);
    oval('Teal',[X,6.246,-.091],.057,.054,.054);
  }
  const n=flute?2:4;
  for(let j=-n;j<=n;j++){
    const t=j/n,a=t*.993,r=.328-.041*abs(t),rise=(flute?.214:.416)*(1.-.45*abs(t));
    const base=[r*sin(a),6.007-.03*abs(t),r*cos(a)];
    cut(j%2?'Gilt':'Rim',[[...base,.028,.014],
      [base[0]*1.1,base[1]+rise*.26,base[2]+.026,.069,.03],
      [base[0]*1.21,base[1]+rise*.61,base[2]+.036,.084,.043],
      [base[0]*1.32,base[1]+rise,base[2]+.008,.004,.009]],10,[cos(a),0,-sin(a)]);
    oval('Teal',base,.043,.052,.034);
  }
}

// Painted wooden panels hang from a narrow high waist. The skirt is
// closed into a bronze lotus plinth. The panel ribs follow the folds.
function changleCarvedRobe(c,flute){
  const {turn,wire,oval,cut}=c;
  const {sin,cos,PI}=Math;
  turn('Ink',[[0,1.063,.886],[.129,1.054,.884],[.224,.973,.824],[.306,.946,.818]],24);
  turn('Gilt',[[.118,1.063,.895],[.147,1.082,.909],[.173,1.067,.898]],24);
  turn('Teal',[[.232,1.011,.84],[.362,1.058,.885],[.444,.94,.816]],24);
  for(let i=0;i<16;i++){
    const a=2*PI*i/16;
    const bud=(y,r,w,d)=>[-r*sin(a),y,r*.824*cos(a),w,d];
    cut(i%2?'Gilt':'Red',[bud(.195,.96,.064,.056),bud(.352,1.01,.185,.067),
      bud(.477,1.031,.141,.055),bud(.62,1.109,.007,.005)],10,[cos(a),0,sin(a)]);
  }
  const rows=[[.434,.923,.764,-.009],[.524,.95,.799,-.009],[.594,.938,.787,-.006],
    [.78,.874,.7,-.006],[1.26,.791,.619,-.034],[2.2,.702,.536,-.05],
    [2.91,.639,.489,-.033],[3.579,.518,.422,-.011],[4.017,.422,.349,.017],[4.283,.414,.337,.018]];
  const pleat=(a,y)=>(.034+.034*(1.-y/4.283))*cos(a*14+.49*y)+.012*sin(a*28-.421*y);
  turn(flute?'Leaf':'Sun',rows,84,([x,y,z],a)=>{
    const q=1.+pleat(a,y);
    return [x*q,y,z*q];
  });
  const panel=(a,[y,w,d,offset],lip=0)=>{
    const r=1.+pleat(a,y)+lip;
    return [-sin(a)*w*r,y,(offset+cos(a)*d)*r];
  };
  for(let j=0;j<14;j++){
    const a=PI*j/7;
    cut(j%2?'Gilt':'Teal',rows.map(row=>[...panel(a,row,.02),.023,.018]),7,[cos(a),0,sin(a)]);
    const h=j%2?3.713:3.521;
    const petal=(q,row,k)=>[...panel(a+q,row,.033),k,.015];
    cut('Gilt',[petal(0,[h,.514,.419,-.008],.004),petal(.036,[3.766,.488,.398,.003],.094),
      petal(.019,rows[8],.074),petal(0,rows[9],.028)],9,[cos(a),0,sin(a)]);
    for(const s of [-1,1]){
      const tip=a+s*.1;
      cut('Red',[petal(tip-a,[.749,.891,.724,-.008],.007),
        petal(tip-a,[.92,.879,.695,-.008],.094),petal(s*.07,[1.14,.829,.652,-.028],.04),
        petal(0,[1.171,.806,.644,-.03],.004)],7,[cos(a),0,sin(a)]);
    }
  }
  for(const [y,r,d] of [[.62,.981,.824],[4.117,.461,.386],[4.277,.474,.371]])
    turn('Gilt',[[y-.048,r-.031,d-.031],[y-.019,r,d],[y+.014,r,d],[y+.037,r-.02,d-.018]],36);
  turn('Red',[[4.126,.47,.371],[4.32,.464,.354],[4.551,.49,.32],
    [4.78,.553,.347,.013],[4.976,.582,.321,.011],[5.106,.521,.241],
    [5.182,.349,.221],[5.219,.243,.196]],32);
  turn('Cedar',[[5.144,.176,.15],[5.346,.154,.141],[5.558,.173,.178]],24);
  turn('Gilt',[[5.184,.312,.231],[5.24,.303,.22],[5.278,.218,.178]],24);
  // The stole crosses at the sash. Its gilt rim is a separate, thin
  // strip and not a painted highlight on the wood.
  for(const s of [-1,1]){
    const edge=[[s*.412,5.095,-.183],[s*.369,5.19,.048],[s*.305,5.076,.219],
      [s*.138,4.835,.344],[-s*.101,4.538,.34],[-s*.334,4.284,.27]];
    if(s===1)for(let j=3;j<5;j++)edge[j][2]+=.048;
    cut('Teal',edge.map(p=>[...p,.109,.044]),10,[1,0,0]);
    wire('Gilt',edge.map(([x,y,z])=>[x-s*.085,y+.029,z+.031]),.019,16);
    wire('Rim',[[s*.4,4.82,.245],[s*.299,4.57,.304],[0,4.335,.369]],.011,14);
  }
  oval('Gilt',[0,4.244,.376],.154,.157,.078);
  oval('Teal',[0,4.242,.414],.102,.109,.065);
  for(let i=-1;i<=1;i++)wire('Rim',[[i*.061,4.179,.409],[i*.079,4.078,.423],
    [i*.097,3.88+.061*i*i,.437]],.014,8);
}

// Rounded tenons, rivets and two bands of worn gilding around a carved
// forearm. Shoulder and elbow are sockets in the same local frame.
function changleSculptedArm(c,shoulder,elbow,wrist){
  const {line,oval,ring}=c;
  line('Red',shoulder,elbow,[[0,.211],[.094,.243],[.18,.254],[.336,.225],[.747,.158],[.853,.165],[.919,.163]],16);
  line('Cedar',elbow,wrist,[[.024,.107],[.094,.148],[.25,.157],[.416,.147],[.871,.101],[.956,.091],[1,.085]],16);
  for(const [a,b,t,w,r,id] of [[shoulder,elbow,.697,.021,.183,'Rim'],[shoulder,elbow,.841,.063,.185,'Teal'],
    [shoulder,elbow,.918,.017,.17,'Gilt'],[elbow,wrist,.142,.022,.162,'Gilt'],
    [elbow,wrist,.812,.012,.114,'Rim'],[elbow,wrist,.922,.042,.109,'Gilt']])ring(id,a,b,t,w,r);
  oval('Cedar',elbow,.138,.136,.138);
  oval('Ink',wrist,.09,.09,.09);
  for(const p of [shoulder,elbow]){
    const r=p===shoulder?.237:.148;
    oval('Gilt',p,r,r,r);
    const [x,y,z]=p,s=Math.sign(x);
    oval('Ink',[x+r*.856*s,y,z],r*.216,r*.541,r*.541);
    oval('Rim',[x+1.003*r*s,y,z],r*.141,r*.311,r*.311);
  }
}

// The fingers curl around a common spindle. Contact, wrist and the
// collars above and below the grip all use the shaft's actual axis.
function changleStaff(c,point,axis,side,length,tail){
  const {add,unit,cut,line,oval,ring,wire}=c;
  const u=unit(axis),b=unit([u[1],-u[0],0]);
  const v=[-u[2]*b[1],u[2]*b[0],u[0]*b[1]-u[1]*b[0]];
  const at=(a,h,d)=>add(add(add(point,b,a*side),u,h),v,d);
  const wrist=at(.106,-.146,.09),top=at(0,length,0),end=at(0,-tail,0);
  line('Ink',end,top,[[0,.051],[.034,.061],[.084,.056],[.943,.055],[1,.067]],16);
  for(const t of [.016,.071,.906,.972])ring('Gilt',end,top,t,.014,.069);
  oval('Gilt',end,.064,.053,.064);
  cut('Mask',[[...wrist,.079,.083],[...at(.104,-.077,.09),.094,.087],
    [...at(.109,-.017,.04),.106,.066],[...at(.106,.113,.017),.085,.044],
    [...at(.084,.132,.029),.07,.029]],12,v);
  for(let j=0;j<4;j++){
    const h=.108-.065*j,r=.034-j*.0017;
    cut('Mask',[[...at(.128,h,.058),r*.91],[...at(.094,h,-.064),r*1.08],
      [...at(.039,h+.004,-.091),r],[...at(-.047,h+.008,-.084),r*.984],
      [...at(-.083,h+.012,-.019),r*.917],[...at(-.078,h+.009,.041-.012*j),r*.71],
      [...at(-.066,h+.008,.058-.012*j),.011]],10,u);
    wire('Cedar',[at(.02,h+.027,-.106),at(-.044,h+.032,-.09),at(-.093,h+.03,-.033)],.004,6);
  }
  cut('Mask',[[...at(.14,-.076,.087),.054],[...at(.076,-.037,.102),.067],
    [...at(.014,.048,.104),.055],[...at(-.072,.09,.074),.043],[...at(-.111,.076,.03),.034],
    [...at(-.116,.069,.013),.011]],10);
  for(const h of [-.211,.222])ring('Gilt',end,top,(h+tail)/(tail+length),.007,.071);
  return wrist;
}

// Only the raised wrist and part of the second staff are exposed in
// the street painting. The reverse, pedestal and lower robe are inferred.
function changleCanopyStatue(c){
  const {PI,cos,sin}=Math;
  const x=61.858,z=85.426,yaw=.54;
  const grip=[-.437,6.364,.771],wheel=8.538;
  const X=x+cos(yaw)*grip[0]+sin(yaw)*grip[2],Z=z-sin(yaw)*grip[0]+cos(yaw)*grip[2];
  const plinth=.342;
  const statueHeight=p=>[p[0],p[1]-plinth,p[2]];
  const high=changleStaff(c,statueHeight(grip),[0,1,0],-1,wheel-grip[1],.32);
  const lower=statueHeight([.893,5.213,.933]),tilt=c.unit([-.109,1,-.367]);
  const low=changleStaff(c,lower,tilt,1,.873,1.62);
  for(let i=0;i<4;i++){
    const turn=Array.from({length:11},(_,j)=>{
      const a=i*Math.PI*.5+j*.235;
      const radius=.061+.041*Math.sin(Math.PI*j/10);
      return c.add(c.add(lower,tilt,.287+j*.053),[radius*cos(a),0,radius*sin(a)]);
    });
    c.wire(i%2?'Rim':'Gilt',turn,.012,17);
  }
  const foot=c.add(lower,tilt,-1.611);
  c.oval('Teal',foot,.088,.123,.083);
  c.wire('Gilt',[foot,c.add(foot,[.036,-.106,0]),c.add(foot,[.015,-.198,-.018])],.015,6);
  for(let j=-3;j<=3;j++){
    const origin=c.add(foot,[.015,-.19,-.018]);
    const tip=c.add(origin,[-.072-.008*j,.012*j-.476,.016*j]);
    c.line(j===0?'Gilt':'Red',origin,tip,[[0,.008],[.21,.014],[1,.016]],6);
  }
  changleCarvedRobe(c,false);
  changleHeaddress(c,false);
  const up=statueHeight([-1.143,5.031,.527]);
  changleSculptedArm(c,[-.567,5.005,0],up,high);
  changleSculptedArm(c,[.567,5.005,0],statueHeight([1.007,4.469,.615]),low);
  const {cut}=c;
  // A folded sash hangs over the raised elbow, below its metal pin.
  const fold=[up,[-1.183,4.482,.548],[-1.139,3.553,.512],
    [-1.004,2.481,.429],[-.926,2.148,.237],[-.899,2.055,.14],
    [-.866,2.081,.031],[-.824,2.258,-.065],[-.701,3.414,-.241],[-.56,4.78,-.126]];
  const ribbon=cut('Red',fold.map(p=>[...p,.201,.048]),16,[0,0,1]);
  // Use the same transported frame for every welt, including the return
  // where the silk rolls under the elbow. A free spline would lift off.
  for(const a of [-.49,PI+.49,-1.23,PI+1.23]){
    cut('Gilt',ribbon.map(f=>[...f(a),.012]),7);
  }
  cut('Teal',ribbon.map(f=>[...f(-PI/2),.032,.011]),10,[0,0,1]);
  for(let i=-2;i<=2;i++){
    const q=i*.37;
    const leaf=t=>[up[0]-.151-.139*t,up[1]+.446*t*cos(q),up[2]+.581*t*sin(q)];
    cut(i%2?'Gilt':'Rim',[[...leaf(0),.042,.051],[...leaf(.29),.104,.069],
      [...leaf(.645),.093,.049],[...leaf(1),.006,.009]],9,[0,-sin(q),cos(q)]);
  }
  const draw=c.finish('Bearer',x,plinth,z,1,yaw);
  return work=>{
    draw(work);
    changleProcessionalCanopy(work,X,Z,wheel);
    changleFestivalPlinth(work,x,z,yaw,plinth);
  };
}

function changleFestivalPlinth(work,x,z,yaw,h){
  const {put,stone,brass}=work;
  put('octBase',x,h*.214,z,2.531,h*.428,2.471,0x584551,stone,yaw);
  put('frustum',x,h*.603,z,2.491,h*.35,2.386,0x745d5c,stone,yaw);
  put('octBase',x,h*.889,z,2.338,h*.222,2.173,0x8c6244,brass,yaw);
}

// The wind player's right hand is below the left. A pair of opposed
// thumbs holds the pipe against the curled fingers. Coordinates along
// the pipe are shared by the holes, pads, binding rings and mouthpiece.
function changleWindPlayer(c){
  const x=72.912,z=83.901,yaw=.264,h=1.617,scale=1.706;
  const {add,unit,cut,oval,ring,wire,line}=c;
  changleCarvedRobe(c,true);
  changleHeaddress(c,true);
  const mouth=[0,5.513,.324],axis=unit([.026,-.61,.792]);
  const point=(t,w=0,v=0)=>add(add(mouth,axis,t),[w,.792*v,.61*v]);
  const end=point(2.733);
  line('Ink',mouth,end,[[0,.031],[.032,.044],[.074,.047],[.924,.052],[.983,.054],[1,.048]],16);
  for(const t of [.063,.239,1.044,1.733,2.36,2.437,2.667,2.718])
    ring('Gilt',mouth,end,t/2.733,.006,t>2.4?.063:.052);
  cut('Ink',[[...point(2.714),.036],[...point(2.738),.035]],12);
  for(const s of [-1,1]){
    const t=s>0?.71:1.315;
    const hand=(u,k,d)=>point(t+u,k*s,d);
    const wrist=hand(.158,.199,-.103);
    const elbow=s>0?[.792,4.08,.362]:[-.966,4.222,.549];
    changleSculptedArm(c,[.558*s,5.003,.01],elbow,wrist);
    cut('Mask',[[...wrist,.083,.08],[...hand(.097,.141,-.057),.098,.084],
      [...hand(.007,.134,.029),.136,.066],[...hand(-.023,.119,.082),.127,.041],
      [...hand(-.042,.091,.103),.086,.022]],12,axis);
    for(let j=0;j<4;j++){
      const d=(j-1.5)*.074;
      // Keep the outer finger lifted free of the last stopped note.
      const lift=s===-1&&j===3?.102:0;
      const k=d+(j-1.33)*.035;
      oval('Ink',hand(k,0,.047),.019,.018,.018);
      wire('Mask',[hand(d,.129,.027),hand(d,.117,.104),hand(k,.063,.136+lift*.59),
        hand(k,.017,.119+lift),hand(k,-.006,.084+lift),hand(k,-.008,.061+lift)],
        u=>.035-.008*u-.015*u**14,12,10);
    }
    cut('Mask',[[...hand(.041,.157,-.051),.067],[...hand(.01,.091,-.103),.056],
      [...hand(-.041,.013,-.089),.041],[...hand(-.064,-.038,-.077),.038],
      [...hand(-.071,-.06,-.046),.017]],10,axis);
    const shoulder=[s*.487,5.127,-.043];
    const outside=[s*.913,5.207,-.097];
    const cusp=[s*.769,4.756,.147];
    const pauldron=cut('Teal',[[...shoulder,.11,.073],[s*.713,5.173,-.018,.195,.081],
      [...outside,.093,.047],[s*.834,4.975,.08,.139,.052],[...cusp,.061,.026]],12,[0,0,1]);
    for(const a of [-.241,2.925])cut('Gilt',pauldron.map(f=>[...f(a),.016]),8);
  }
  const draw=c.finish('Flautist',x,h,z,scale,yaw);
  return work=>{
    draw(work);
    changleWindPlinth(work,x,z);
  };
}

function changleWindPlinth(work,x,z){
  // This pedestal fits in the return behind the lights, outside both
  // the street crossing and the paved path under the lantern bridge.
  const {put,stone,brass}=work;
  put('octBase',x,.193,z,3.617,.386,3.326,0x564354,stone);
  put('frustum',x,.576,z,3.551,.38,3.177,0x866962,stone);
  put('octBase',x,1.104,z,3.244,.688,2.823,0x54352d,work.wood);
  put('octBase',x,1.516,z,3.684,.203,3.274,0x927348,brass);
  for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4;
    put('filet',x+Math.sin(a)*1.521,1.104,z+Math.cos(a)*1.315,.382,.382,.078,0xc48747,brass,a,Math.PI/4);
  }
}
