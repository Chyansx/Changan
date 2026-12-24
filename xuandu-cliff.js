// The face, the cuts through it and the reverse of the outcrop form one solid.
// Points on the face are laid out about the carving centre in stone metres.
function* xuanduCliff(a){
  const {T,geo,mat,put,surfaceGeometry}=a,{centre,radius}=xuanduPlan.hill;
  const {PI,sin,cos,abs,sqrt,hypot,atan2,min,max,floor,imul}=Math;
  const tau=2*PI,random=xuanduRandom(21427),limit=9,steps=208;
  const mix=(x,y,t)=>x+(y-x)*t;
  function smooth(t){
    t=max(0,min(1,t));
    return t*t*(3-2*t);
  }
  function hash(i,j){
    const n=imul(i,1597334677)^imul(j,3812015801);
    const k=imul(n^(n>>>16),2246822519);
    return ((k^(k>>>13))>>>0)/2147483648-1;
  }
  function stone(x,y){
    const u=floor(x),v=floor(y),t=smooth(x-u);
    return mix(mix(hash(u,v),hash(u+1,v),t),mix(hash(u,v+1),hash(u+1,v+1),t),smooth(y-v));
  }

  // Closely spaced rows follow both lips of each incision. Keep room for
  // their bevels when filling the uncut field and when two splits converge.
  const nodes=[],cells=new Map();
  function sample(x,y,z=0,channel=null,band=0,finish='',clear=.015){
    const u=floor(6*x),v=floor(6*y);
    for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
      const bin=cells.get(i*256+j);
      if(bin)for(const k of bin){
        const p=nodes[k];
        if((x-p.x)**2+(y-p.y)**2<clear*clear)return;
      }
    }
    const k=nodes.length,key=u*256+v;
    nodes.push({x,y,z,channel,band,finish});
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(k);
    return k;
  }

  // Brush-like ends narrow in width and depth together. The middle bed
  // occasionally carries a sliver of quartz between the exposed dark faces.
  function carve(path,width,depth,finish='',runs=[],fault=false){
    const curve=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',fault?.22:.45);
    const count=Math.ceil(curve.getLength()/(fault?.079:.064));
    const section=fault?[[-1.4,.13],[-.56,.21],[0,-1],[.32,-.61],[1,.09]]:
      [[-1.74,0],[-1.09,.32],[-.76,.28],[-.39,-.56],[-.22,-1],
        [0,-.9],[.24,-.96],[.48,-.42],[.77,.14],[1.2,.19],[1.65,0]];
    const phase=random()*100,channel={fault};
    for(let i=0;i<=count;i++){
      const t=i/count,p=curve.getPointAt(t),n=curve.getTangentAt(t);
      const tip=.08+.92*sin(PI*t)**(fault?.43:.62),drift=stone(phase,i*.096);
      const w=width*tip*(1+.17*drift+.15*stone(i*.56,phase));
      const d=depth*tip*(1+.18*stone(i*.16,phase));
      const chip=stone(i*.36,phase-3),offset=width*(.16*drift+(fault?.38:.055)*chip);
      const vein=chip>-.83&&runs.some(([lo,hi])=>t>=lo&&t<hi)?finish:'';
      for(const [s,h] of section){
        const shift=w*s*(.94+.13*random())+offset;
        const l=(random()-.5)*.022;
        sample(p.x+n.y*shift+n.x*l,p.y-n.x*shift+n.y*l,
          d*(h+.102*(random()-.5)),channel,s,vein);
      }
    }
  }

  // Unequal sweeps around the eyes leave a broad twisting ridge between them.
  carve([[-5.33,2.56],[-4.1,3.91],[-2.32,4.79],[-.75,4.77],[.59,4.29],
    [.98,3.34],[.64,2.31],[-.62,1.37],[-1.86,.52],[-2.58,-.91],[-2.63,-2.46],
    [-2.1,-4.09],[-.98,-5.22],[.93,-5.92]],.27,.205,'Honey',[[.22,.31],[.34,.57],[.592,.804],[.89,.95]]);
  carve([[-.42,5.83],[.89,5.04],[1.81,3.79],[2.11,2.38],[1.93,.88],
    [1.18,-.19],[-.28,-1.34],[-.56,-2.37],[-.27,-3.53],[.77,-4.42],
    [2.42,-5.01],[3.63,-4.59],[5.05,-3.19],[5.95,-1.52]],.222,.196,
    'Quartz',[[.146,.225],[.28,.461],[.503,.568],[.712,.755],[.8,.948]]);
  carve([[-3.33,5.08],[-1.34,5.48],[.42,4.88],[1.37,3.86],[1.46,2.88],
    [.82,2.04],[-.42,1.7]],.099,.105);
  carve([[-1.43,.97],[-2.58,.09],[-3.19,-1.67],[-3.09,-2.99],[-2.47,-4.46]],.101,.116,
    'Honey',[[.3,.51],[.66,.77]]);
  carve([[-2.63,1.99],[-3.94,.14],[-4.5,-1.53],[-4.09,-3.33],[-2.57,-5.56]],.205,.17,
    'Quartz',[[.41,.57],[.65,.84]]);
  carve([[-2.9,3.2],[-4.68,1.83],[-5.52,-.35],[-5.33,-2.07],[-4.7,-3.28]],.164,.135);
  carve([[1.97,5.47],[3.64,3.79],[4.17,2.19],[4.18,.91],[3.73,-.67],[2.85,-1.8]],
    .231,.171,'Quartz',[[.21,.25],[.63,.78]]);
  carve([[3.7,4.52],[4.84,3.01],[5.42,1.48],[5.34,.27],[4.62,-1.01],[3.98,-1.49]],.16,.196);
  carve([[1.01,-4.02],[2.31,-4.34],[3.62,-3.99],[4.44,-3.27]],.095,.106);
  for(const [lo,hi,w,d] of [[.01,1.23,.18,.127],[1.33,2.85,.168,.154],[2.87,4.27,.181,.156],
    [4.42,5.23,.143,.137],[5.34,6.21,.15,.116]]){
    const arc=[];
    for(let i=0;i<=10;i++){
      const q=mix(lo,hi,i/10),r=radius-.082+.065*sin(6*q)+.082*stone(13*q,4);
      arc.push([r*cos(q),r*sin(q)]);
    }
    carve(arc,w,d,'Quartz',[[.21,.35],[.72,.779]]);
  }

  const eyes=[[-1.332,13.031-centre,.767,'Honey'],[1.639,7.347-centre,.674,'Quartz']];
  for(const eye of eyes){
    const [x,y,r,inset]=eye;
    sample(x,y,.068,eye,-1);
    for(const [s,h] of [[.19,.063],[.43,.04],[.69,.01],[.84,-.028],[.93,-.12],
      [1,-.19],[1.08,-.181],[1.16,-.05],[1.26,.053],[1.47,.023]]){
      const count=Math.ceil(s*63);
      for(let i=0;i<count;i++){
        const q=tau*(i+.17*s)/count,u=r*s*(1+.022*sin(3*q)+.019*sin(9*q)+.018*random());
        const rim=sin(q*2+1.6)<.61&&cos(q*5)>.05;
        sample(x+u*cos(q),y+u*sin(q),h+.022*s*stone(6*cos(q),3*sin(q)),eye,s-1,rim?inset:'');
      }
    }
  }

  // Jointing runs obliquely across the beds, with short splinters branching
  // off the longer faults. A few fine splits continue into the carved stone.
  const joints=[
    [[-8.48,.61],[-7.5,1.2],[-7.27,2.57],[-6.39,3.17],[-6.13,4.19],[-5.09,5.33],[-4.85,6.91]],
    [[-7.36,1.37],[-6.53,.62],[-5.9,.41],[-5.28,-.54],[-5.22,-1.16]],
    [[-8.43,-1.75],[-7.48,-.96],[-6.79,-1.17],[-6.34,-.8]],
    [[-7.34,-4.21],[-6.02,-3.43],[-5.36,-3.62],[-4.06,-3.11],[-3.82,-2.39]],
    [[-4.94,-6.94],[-4.38,-5.67],[-4.31,-5.13],[-3.84,-4.9],[-3.13,-4.01]],
    [[-1.93,-8.36],[-1.31,-7.08],[-1.47,-6.37],[-.97,-5.57],[-.99,-4.38],[-.67,-3.83]],
    [[1.3,-8.41],[1.9,-7.5],[3.23,-6.88],[3.49,-6.17],[4.51,-5.7],[4.59,-4.66]],
    [[4.24,-7.15],[4.61,-6.24],[5.62,-5.66],[6.03,-4.74],[6.81,-4.13],[7.88,-3.99]],
    [[7.98,-2.91],[7.41,-1.72],[7.48,-.31],[6.9,.68],[6.98,1.03],[6.52,2.16]],
    [[7.62,.31],[8.26,.83],[8.53,1.76]],
    [[3.67,7.56],[4.11,6.75],[3.74,5.97],[4.81,4.98],[4.99,4.11],[5.82,3.63],[6.33,2.41]],
    [[.34,8.61],[1.12,7.66],[.96,7.26],[1.7,6.08],[1.67,5.48],[1.95,4.59]],
    [[-4.33,7.58],[-2.94,7.02],[-2.63,6.91],[-2.23,6.1],[-1.97,5.99],[-1.56,5.17]],
    [[-2.61,3.51],[-2.56,3.22],[-2.84,2.94],[-2.85,2.34],[-3.19,1.36]],
    [[1.88,-1.39],[2.22,-1.17],[2.81,-.89],[2.92,-.51],[3.63,-.01]]
  ];
  for(const line of joints){
    yield;
    const fine=hypot(...line[0])<5;
    carve(line,fine?.041:.078+random()*.076,fine?.066:.14+random()*.124,'',[],true);
    for(let j=1;j<line.length-1;j++){
      const [x,y]=line[j],s=(random()>.5?1:-1)*(fine?.36:.72);
      if(hypot(x,y)>7.75)continue;
      carve([[x,y],[x+.22*s,y+.31*s],[x+.61*s,y+.28*s],[x+.86*s,y+.58*s]],
        .025+.035*random(),fine?.041:.087,'',[],true);
    }
  }
  sample(0,0);
  for(let i=-65;i<=65;i++)for(let j=-65;j<=65;j++){
    const x=(i+.84*random())*.14,y=(j+.84*random())*.14;
    if(eyes.some(([u,v,d])=>hypot(x-u,y-v)<1.28*d))continue;
    if(hypot(x,y)<limit-.08)sample(x,y,0,null,0,'',.079);
  }
  const rim=Array.from({length:steps},(_,j)=>sample(limit*cos(tau*j/steps),limit*sin(tau*j/steps)));

  // Planar Delaunay sweep. The uneven spacing of an eroded stroke can be
  // far finer than the wall around it. Keep only circles ahead of the sweep.
  function* triangulate(){
    const n=nodes.length,open=[],closed=[],edges=new Map(),stride=n+3;
    const order=nodes.map((_,i)=>i).sort((i,j)=>nodes[i].x-nodes[j].x);
    nodes.push({x:-180,y:-90},{x:180,y:-90},{x:0,y:180});
    function join(i,j,k){
      const p=nodes[i],b=nodes[j],c=nodes[k],x=b.x-p.x,y=b.y-p.y,u=c.x-p.x,v=c.y-p.y;
      const D=2*(x*v-y*u),s=x*x+y*y,t=u*u+v*v;
      const dx=(s*v-t*y)/D,dy=(t*x-s*u)/D,r2=dx*dx+dy*dy;
      open.push({i,j,k,x:p.x+dx,y:p.y+dy,r2,right:p.x+dx+sqrt(r2)});
    }
    function side(i,j){
      if(!edges.delete(j*stride+i))edges.set(i*stride+j,[i,j]);
    }
    join(n,n+1,n+2);
    let count=0;
    for(const k of order){
      if(++count%1024===0)yield;
      const p=nodes[k];
      edges.clear();
      for(let m=open.length-1;m>=0;m--){
        const q=open[m];
        if(p.x>q.right)closed.push(q);
        else if((p.x-q.x)**2+(p.y-q.y)**2>q.r2)continue;
        else{side(q.i,q.j);side(q.j,q.k);side(q.k,q.i)}
        open[m]=open[open.length-1];open.pop();
      }
      for(const [i,j] of edges.values())join(i,j,k);
    }
    nodes.length=n;
    return closed.concat(open).filter(({i,j,k})=>i<n&&j<n&&k<n);
  }
  yield;
  const face=yield* triangulate();
  yield;

  // Sections through the brows and the ridge. The left slab hangs forward
  // over the foot of the wall. On the right, the shoulder runs back under
  // the higher peak, exposing a much narrower edge from the approach.
  function contour(points){
    return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),true,'catmullrom',.39);
  }
  const brow=contour([
    [7.52,-.31,-1.31],[6.87,2.83,-1.72],[5.48,6.36,-2.08],[3.81,9.64,-2.67],
    [.65,11.93,-2.95],[-3.17,8.22,-1.97],[-6.78,7.68,.59],[-8.44,3.45,-.32],
    [-10.91,.41,1.73],[-9.37,-3.52,1.24],[-8.76,-8.41,.84],[-4.65,-11.57,1.72],
    [0,-11.84,1.94],[4.52,-11.62,1.77],[7.74,-7.98,1.36],[7.86,-3.86,-.16]
  ]);
  const crest=contour([
    [11.61,-.39,-8.86],[10.83,3.79,-8.23],[8.69,8.61,-8.28],[6.81,14.97,-8.85],
    [3.36,15.73,-9.78],[-1.73,13.51,-9.26],[-6.83,12.63,-8.44],[-8.26,5.42,-7.38],
    [-11.84,2.19,-6.71],[-11.74,-4.41,-5.17],[-11.48,-9.52,-4.91],[-5.94,-12.68,-4.63],
    [0,-12.67,-6.86],[6.29,-12.73,-5.58],[11.51,-9.18,-5.71],[11.67,-3.07,-8.27]
  ]);
  const xyz=[],uv=[],index=[],tones=[];
  function vertex(x,y,z,exposure,side=0){
    // Bent planes of bedding with one abrupt broken edge and one worn
    // edge. The same strata wrap round the shoulders and across the crown.
    const u=x-.35*y+.57*z,v=y-.38*z+.28*x;
    const fold=stone(.36*u,.194*v),grain=stone(2.87*u,1.67*v);
    const bed=u*.67+.52*fold+.081*stone(1.63*u,.71*v);
    const shelf=stone(.46*u,.51*v)+.36*stone(1.34*u,.93*v);
    const seam=abs(sin(3.37*bed+.184*grain));
    const fracture=abs(sin(.81*bed+.096*shelf));
    const lip=.42*fold+.37*shelf+.34*min(.83,seam*2.1)-.05+.073*grain
      -.56*(1-smooth((fracture-.08)*3.7));
    const scale=exposure*lip,k=xyz.length/3;
    // Keep the full depth of the carved face, both lips of every cut
    // and the quartz inlays. Only the closed back of the outcrop folds
    // into the mountain. Do this before computing shared normals.
    const depth=z+scale*(1+z*.11);
    xyz.push(x+side*scale*x*.043,y+centre+side*scale*y*.057,
      depth< -2.33?-2.33+(depth+2.33)*.182:depth);
    uv.push(.31*x+.19*z,.31*y-.11*z);
    return k;
  }
  function triangle(i,j,k,tone){
    index.push(i,j,k);tones.push(tone);
  }
  let count=0;
  for(const p of nodes){
    if(++count%4096===0)yield;
    const {x,y,z}=p,r=hypot(x,y),t=atan2(y,x);
    const raw=stone(.49*x,.51*y)*.091+.034*stone(x*1.32,y*1.79)+.017*stone(x*4.26,y*4.59);
    const joint=abs(stone(.62*x-.22*y,.36*y));
    let field=(raw-.029*max(0,1-5*joint))*smooth(r*1.64);
    for(const [u,v,d] of eyes)field*=smooth((hypot(x-u,y-v)/d-.27)*1.26);
    const flank=max(0,(r-radius)/(limit-radius));
    const exposure=smooth((r-radius+.23)*.87);
    if(!flank)vertex(x,y,z+field,exposure);
    else{
      const b=brow.getPoint((t+tau)/tau%1);
      const X=mix(radius*cos(t),b.x,flank),Y=mix(radius*sin(t),b.y,flank);
      vertex(X,Y,z+field*(1-flank)+b.z*flank**1.35,exposure);
    }
  }

  function finish(i,j,k){
    const a=nodes[i],b=nodes[j],c=nodes[k],ch=a.channel;
    if(ch&&ch===b.channel&&ch===c.channel){
      const s=(a.band+b.band+c.band)/3;
      if(Array.isArray(ch)){
        if(s<-.112)return ch===eyes[0]?'Moon':'Pool';
        if(s<-.04)return 'Cut';
        if(s<.085)return a.finish||b.finish||c.finish||'Core';
        if(s<.17)return 'Cut';
        if(s<.295)return 'Rim';
      }else{
        if(abs(s)<.224)return a.finish||b.finish||c.finish||'Core';
        if(abs(s)<.56)return 'Cut';
        if(s<-.72&&s>-1.21&&!ch.fault)return 'Rim';
      }
    }
    const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3;
    return hypot(x,y)<radius+.12*stone(x,y)?'Carved':'Wall';
  }
  for(const {i,j,k} of face){
    triangle(i,j,k,finish(i,j,k));
    if(++count%4096===0)yield;
  }

  // Shared perimeter indices turn the carved face into the sides, then
  // close the reverse at a single pole within the mountain.
  let last=rim;
  const rings=49,shoulder=32;
  for(let m=1;m<=rings;m++){
    const row=[];
    for(let j=0;j<steps;j++){
      const u=j/steps,b=brow.getPoint(u),c=crest.getPoint(u);
      if(m<=shoulder){
        const t=m/shoulder,s=sin(t*PI*.5);
        row.push(vertex(mix(b.x,c.x,s),mix(b.y,c.y,s),mix(b.z,c.z,t),1,s));
      }else{
        const phi=.5*PI*(m-shoulder)/(rings+1-shoulder),s=cos(phi);
        row.push(vertex(c.x*s,c.y*s,mix(c.z,-14.28,sin(phi)),1,1));
      }
    }
    for(let j=0;j<steps;j++){
      const n=(j+1)%steps;
      triangle(last[j],row[j],row[n],'Wall');
      triangle(last[j],row[n],last[n],'Wall');
    }
    last=row;
  }
  const back=vertex(0,0,-14.28,1);
  for(let j=0;j<steps;j++)triangle(last[j],back,last[(j+1)%steps],'Wall');

  // Compute the normal across the entire solid before separating finishes.
  // A hairline mineral vein shares the edges of its socket, with no overlap.
  const whole=surfaceGeometry(xyz,uv,index),normal=whole.attributes.normal.array;
  const palette={
    Wall:[0x5b6662],Carved:[0x696f69],Rim:[0x807f72],Core:[0x27373c],
    Cut:[0x424f51],Moon:[0x777d73],Pool:[0x32494c],
    Honey:[0xb38b53,mat.figure],Quartz:[0x85aaa1,mat.figure],
    Moss:[0x465c4b,mat.moss],Lichen:[0x607159,mat.moss]
  };
  const parts=new Map(),edge=new T.Vector3(),faceNormal=new T.Vector3(),pt=new T.Vector3();
  for(let f=0;f<tones.length;f++){
    if(!(f%8192))yield;
    const i=index[3*f],j=index[3*f+1],k=index[3*f+2];
    let tone=tones[f];
    if(tone==='Wall'){
      const x=xyz[3*i],y=xyz[3*i+1],z=xyz[3*i+2];
      const damp=stone(.58*x-.35*z,.62*y)+.42*stone(1.93*x,1.45*y)+.27*stone(5*x+z,5*y);
      const up=(normal[3*i+1]+normal[3*j+1]+normal[3*k+1])/3;
      if(y>.01&&damp+up*.55+.24*smooth((5-y)/3)>1.01)tone=up>.43?'Lichen':'Moss';
    }
    if(!parts.has(tone))parts.set(tone,{mapped:new Map(),v:[],n:[],st:[],tri:[]});
    const {mapped,v,n,st,tri}=parts.get(tone);
    pt.fromArray(xyz,3*i);
    faceNormal.fromArray(xyz,3*j).sub(pt).cross(edge.fromArray(xyz,3*k).sub(pt)).normalize();
    for(const q of [i,j,k]){
      // Break the smooth normal at a sharp return in a chisel cut, while
      // keeping both sides on exactly the same physical edge.
      const sharp=faceNormal.dot(edge.fromArray(normal,3*q))<.26;
      if(!sharp&&mapped.has(q)){
        tri.push(mapped.get(q));
        continue;
      }
      if(!sharp)mapped.set(q,v.length/3);
      tri.push(v.length/3);
      v.push(xyz[3*q],xyz[3*q+1],xyz[3*q+2]);
      st.push(uv[2*q],uv[2*q+1]);
      if(sharp)edge.copy(faceNormal);
      n.push(edge.x,edge.y,edge.z);
    }
  }
  whole.dispose();
  for(const [tone,{v,n,st,tri}] of parts){
    const shape='xtStone'+tone,[tint,kind=mat.rock]=palette[tone];
    const g=geo[shape]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(st,2));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setIndex(tri);
    put(shape,0,0,0,1,1,1,tint,kind);
  }
}
