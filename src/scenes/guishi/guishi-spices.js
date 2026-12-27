// The tea factors use the high landing. Below the fence, weighing and
// wrapping occupy two separate counters on the stone paving.
function guishiSpices(work){
  const {T,geo,mat,put,turned,roundBeam,line,sides,surfaceGeometry}=work;
  const {PI,cos,sin,hypot,floor,max,min,sqrt}=Math,tau=2*PI;
  const p=guishiPaint,rand=guishiRandom(381741),pick=a=>a[floor(rand()*a.length)];
  const wood=[0x724b38,0x76513a,0x6a4836,0x684433,0x855b40];
  const reed=[0xa77b4c,0x916a45,0x9e784d,0xa37e56];
  const hemp=0x9f805a,rust=0x82412e,indigo=0x354854,olive=0x696b49;
  const pepper=0x99432e,cassia=0x87432c,turmeric=0xb47c36,fennel=0x877b46;
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const move=([x,y,z],h)=>[x,y+h,z];
  const station=(x,y,z,yaw)=>{
    const {at}=courtBay(work,x,z,yaw);
    return xuanduLocalKit(work,(u,v,d)=>at(u,y+v,d),yaw);
  };
  const loop='gsSpiceBinding';
  geo[loop]=new T.TorusGeometry(.5,.041,5,16);
  geo.gsSpiceWrap=new T.TubeGeometry(new T.CatmullRomCurve3(
    Array.from({length:31},(_,i)=>new T.Vector3(.51*sin(.2*PI*i),i/30-.5,.51*cos(.2*PI*i)))),42,.071,6,false);

  // The six pin positions include two ridge ends. The rear selvage
  // passes in front of the rotated pier, clear of its near corner.
  function awning(id,base,pins,tones){
    const high=base>0,cols=64,rows=30;
    const posts=[];
    for(const [j,point]of pins.entries()){
      const [x,y,z]=point,k=j%3,back=j<3;
      const X=x+(k===1?0:k===0?.285:-.247),Z=z+(back?.183:-.18);
      const H=y-.124,r=k===1?.076:.058;
      const head=[X,H,Z],foot=[X,base,Z];
      posts.push(head);
      roundBeam(foot,head,r,pick(wood),mat.ironwood,'pole');
      put('plate',X,base+.0495,Z,.205,.099,.201,p.stone,mat.ashlar,.13*j);
      put('pole',X,base+.143,Z,r*2.39,.104,r*2.39,p.iron,mat.iron);
      for(const h of [.207,H-base-.153])
        put('gsSpiceWrap',X,base+h,Z,2*r,.061,2*r,hemp,mat.cord,j);
      const tip=mix(move(head,-.204),point,1.083);
      roundBeam(move(head,-.204),tip,.033,p.teak,mat.bamboo,'pole');
      roundBeam(move(head,-.487),point,.012,hemp,mat.cord,'pin');
      put(loop,...point,.085,.081,.123,p.iron,mat.bronze,j*.76);
      const tail=t=>[x+.045*sin(t*4.86+j),y-t*(j%2?.226:.144),z+.023*sin(t*4.2)];
      line(tail,6,.007,hemp,mat.cord);
      put('silkKnot',...tail(1),.039,.091,.042,j%2?rust:p.ebony,mat.cord,j);
    }
    const bar=base+(high?1.774:2.732);
    function pole(a,h){return [posts[a][0],h,posts[a][2]]}
    for(const [a,b]of [[0,1],[1,2],[2,5],[5,4],[4,3],[3,0]]){
      const h=bar+(a===2||a===3?.094:0);
      roundBeam(pole(a,h),pole(b,h),.043,p.wood,mat.bamboo,'pole');
      roundBeam(pole(b,h-.393),mix(pole(b,h),pole(a,h),.192),.028,p.teak,mat.oak,'pole');
      put('gsSpiceWrap',...pole(b,h),.155,.079,.153,pick([hemp,0x776044]),mat.cord,b);
    }

    // One cloth pattern per awning, draped between the actual ties.
    // The seams and repairs use sampled vertices on the very same folds.
    function sag(u,v){
      const left=u<.5?0:1,t=2*u-left,across=4*t*(1-t),along=4*v*(1-v);
      const edge=i=>mix(pins[i+left],pins[i+left+1],t);
      const [x,y,z]=mix(edge(0),edge(3),v),phase=high?.69:3.72;
      const fan=sin(23.4*u+6*v+phase)*sin(11.9*v-4*u);
      const wave=sin(44*u+2.17*sin(5*v+phase))+.43*sin(72*u-4.3*v);
      const fold=.021*wave*across+.025*fan*(1-along*.73)*across;
      return [x+.186*along*(1-2*u)+.033*across*sin(4*v+phase),
        y-(high?.114:.229)*across-(high?.121:.195)*along+fold
          +.018*along*sin(32*v+phase+9*u),
        z+across*(.144*(1-2*v)+.033*sin(t*7.38+v*3.1))];
    }
    const grid=Array.from({length:rows+1},(_,j)=>
      Array.from({length:cols+1},(_,i)=>sag(i/cols,j/rows)));
    const at=(i,j,h=0)=>move(grid[j][i],h);
    // Closed fabric with separate edge normals. A change of dye shares
    // both courses of vertices but has no vertical wall inside the seam.
    function fabric(tag,i0,i1,j0,j1,rise,thick,c,repair=false){
      const xyz=[],uv=[],faces=[],w=i1-i0+1,n=w*(j1-j0+1);
      const vertex=(i,j,h)=>{
        xyz.push(...at(i,j,h));uv.push(i*4.56/cols,j*(high?3.42:4.66)/rows);
      };
      for(const h of [rise,rise-thick]){
        for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)vertex(i,j,h);
      }
      for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
        const a=(j-j0)*w+i-i0,b=a+w;
        faces.push(a,b,b+1,a,b+1,a+1,a+n,b+1+n,b+n,a+n,a+1+n,b+1+n);
      }
      function edge(a,b,steps){
        for(let k=0;k<=steps;k++){
          const [i,j]=mix(a,b,k/steps).map(Math.round),v=xyz.length/3;
          vertex(i,j,rise);vertex(i,j,rise-thick);
          if(k)faces.push(v-2,v+1,v,v-2,v-1,v+1);
        }
      }
      edge([i1,j0],[i0,j0],i1-i0);edge([i0,j1],[i1,j1],i1-i0);
      if(repair||i0===0)edge([i0,j0],[i0,j1],j1-j0);
      if(repair||i1===cols)edge([i1,j1],[i1,j0],j1-j0);
      const name='gsSpice'+id+tag;
      geo[name]=surfaceGeometry(xyz,uv,faces);
      put(name,0,0,0,1,1,1,c,mat.cloth);
    }
    const hems=high?[0,14,32,49,64]:[0,19,32,47,64];
    function sew(a,b,r,c,kind,h=0){
      const n=max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));
      line(t=>at(...mix(a,b,t).map(Math.round),h),n,r,c,kind);
    }
    for(const [i,start]of hems.entries()){
      if(i)fabric('Panel'+i,hems[i-1],start,0,rows,0,.007,tones[i-1]);
      sew([start,0],[start,rows],start%32?.009:.014,tones[4],mat.stitch);
    }
    for(const end of [0,rows])sew([0,end],[cols,end],.014,tones[4],mat.stitch);
    const patches=high?[[4,9,16,19],[38,44,6,9]]:[[9,13,22,25],[27,34,8,10],[54,59,16,21]];
    for(const [a,b,d,e]of patches){
      fabric('Darn'+a,a,b,d,e,.005,.006,a<20?0x5b625e:0x48515a,true);
      for(const j of [d,e])for(let i=a;i<b;i++){
        const A=at(i,j,.007),B=at(i+1,j,.007);
        roundBeam(mix(A,B,.064),mix(A,B,.58+rand()*.19),.0032,hemp,mat.stitch,'pin');
      }
      for(const i of [a,b])sew([i,d],[i,e],.004,tones[4],mat.stitch,.006);
    }

    // Turn the cut end over at the two exposed edges. Different hanging
    // lengths, a rolled binding and a lost corner interrupt the silhouette.
    for(const west of [true,false]){
      const n=west?rows:cols,key='gsSpice'+id+(west?'West':'Front');
      function valance(i,t){
        const q=i/n,[x,y,z]=west?at(0,i):at(i,rows);
        const fold=sin(39*q+.351*t)+.47*sin(63*q-.381*t);
        const bill=t*(.028+.017*fold+.026*t*sin(q*9));
        const cut=max(0,1-15*Math.abs(q-(high?.31:.81)));
        const drop=(west?.081:.152)+.022*fold+.039*sin(PI*q)-.054*cut;
        return [x-(west?bill:0),y-.006-t*drop,z+(west?0:bill),q*n*.09,t*.151];
      }
      work.patch(key,n,4,(s,t)=>valance(Math.round(s*n),t));
      put(key,0,0,0,1,1,1,tones[4],mat.cloth);
      line(t=>valance(Math.round(t*n),1),n,.007,tones[2],mat.stitch);
      for(const j of west?[6,8,21]:[7,19,40,52,54]){
        const a=valance(j,1).slice(0,3);
        line(t=>[a[0]+t*t*.016,a[1]-.061*t,a[2]+.025*sin(t*4)],4,.0035,tones[1],mat.cord);
      }
    }
    // Lantern suspension is measured down from a tie beam, including
    // the height of the lantern shoulder.
    for(const [a,b,t,length,w]of high?[[3,0,.673,.163,.249],[4,3,.43,.115,.213]]:
      [[3,0,.578,.389,.326],[4,3,.65,.281,.252]]){
      const h=bar+(a===3?.094:0),H=w*1.237,A=mix(pole(a,h),pole(b,h),t);
      guishiLantern(work,...move(A,-length-H/2),w,H,length,a===3?0xddaa67:0xae693c,true);
      put('bead',...move(A,-length-1.152*H),.193*w,.102*H,.193*w,p.red,mat.cord);
    }
  }
  awning('Tea',2.04,[
    [7.286,4.039,-56.841],[9.682,4.466,-56.985],[11.929,4.313,-57.04],
    [7.576,4.481,-53.491],[10.262,4.652,-53.596],[11.961,4.152,-53.747]
  ],[0x47535b,0x445157,0x414c53,0x505c5e,0x353c40]);
  awning('Quay',0,[
    [7.365,3.257,-52.747],[9.797,4.352,-52.769],[11.912,3.787,-52.585],
    [7.988,4.287,-47.71],[10.637,4.527,-47.814],[11.888,3.543,-48.023]
  ],[indigo,0x374957,0x425160,0x344653,0x2d393e]);

  // A bamboo measure has a dark liner, split vertical stakes and flat
  // cross strips. Each successive strip swaps which stakes it passes over.
  turned('gsSpiceLiner',[[.291,.008],[.372,.008],[.435,.369],[.465,.912],
    [.469,.979],[.439,.994],[.425,.882],[.351,.079],[.289,.079]],22);
  function weave(){
    const xyz=[],uv=[],faces=[],stakes=22,bands=6;
    function strip(n,point){
      for(let j=0;j<=n;j++){
        const a=xyz.length/3;
        for(const s of sides){
          const [angle,t,shift]=point(j,s);
          const radius=.384+.092*t+.027*sin(PI*t)+shift;
          xyz.push(radius*sin(angle),t,radius*cos(angle));
          uv.push(j/n,s*.5+.5);
        }
        if(j)faces.push(a-2,a-1,a,a,a-1,a+1);
      }
    }
    for(let i=0;i<stakes;i++){
      strip(2*bands,(j,s)=>[(i+.122*s)*tau/stakes,.036+.909*j/(2*bands),
        .012*sin(.5*j*PI)*(i%2?-1:1)]);
    }
    for(let i=0;i<bands;i++){
      strip(2*stakes,(j,s)=>[tau*j/(2*stakes),.036+.909*(i+.5-.367*s)/bands,
        -.013*cos(.5*j*PI)*(i%2?-1:1)]);
    }
    geo.gsSpiceSplints=surfaceGeometry(xyz,uv,faces);
    work.sheets.add('gsSpiceSplints');
  }
  weave();
  turned('gsSpiceDish',[[.206,0],[.284,0],[.301,.115],[.393,.328],[.49,.861],
    [.499,.956],[.483,1],[.463,.923],[.377,.463],[.258,.203],[.196,.203]],26);
  turned('gsSpiceJar',[[.156,.009],[.33,.009],[.352,.126],[.456,.308],[.49,.594],
    [.469,.72],[.408,.809],[.304,.876],[.312,.94],[.343,.963],[.339,.992],
    [.264,1],[.252,.954],[.246,.874],[.38,.752]],22);
  // A crest displaced from the centre and a shallow scoop mark remain
  // legible even when the small loose grains occupy less than a pixel.
  function heap(t,a){
    const r=t*(.435+.008*sin(3*a)+.006*cos(7*a));
    const wear=max(0,cos(a-.7))**8;
    const h=(1-t)*(.868+.143*cos(3*a)*t)+.132*sin(PI*t)
      -.61*t*(1-t)*wear-.116*t+.057*sin(PI*t)*sin(5*a);
    return [r*sin(a)+.057*(1-t),h,r*cos(a)-.041*(1-t)];
  }
  {
    const xyz=[.057,.868,-.041],uv=[.5,.5],faces=[],n=26;
    for(let i=1;i<=5;i++)for(let j=0;j<n;j++){
      const a=xyz.length/3,b=j===n-1?a-n+1:a+1,P=heap(i/5,tau*j/n);
      xyz.push(...P);uv.push(.5+P[0],.5+P[2]);
      if(i===1)faces.push(0,a,b);
      else faces.push(a-n,a,b,a-n,b,b-n);
    }
    geo.gsSpiceHeap=surfaceGeometry(xyz,uv,faces);
  }
  // Worn paper slips are cut at different angles and fixed to a split
  // reed. The short bookkeeping strokes are marks, not printed letters.
  work.patch('gsSpiceSlip',5,5,(u,v)=>[u-.5,.49-v-.084*u*v,
    .034*sin(PI*u)+.106*v*v-.134*v*u,u,1-v]);
  function tally(b,x,y,z,s){
    const pitch=-.154-rand()*.157;
    b.put('pin',x,y+.015*s,z,.009*s,.194*s,.009*s,p.teak,mat.bamboo);
    b.put('gsSpiceSlip',x,y+.09*s,z+.005*s,.082*s,.131*s,.071*s,0xceb68d,mat.paper,0,0,pitch);
    for(let j=0;j<3;j++){
      const v=.026-j*.021;
      b.put('box',x+.002*s,y+(.09+v)*s,z+(.008+v*sin(pitch))*s,
        (.022+.013*rand())*s,.004*s,.002*s,0x664535,mat.inkwood,0,.13*rand(),pitch);
    }
  }
  function tray(b,x,y,z,w,h,color,options={}){
    const {basket=false,tag=false,deep=.93,grip=false}=options;
    const turn=tau*rand(),d=w*deep;
    if(basket){
      b.put('gsSpiceLiner',x,y,z,w,h,d,pick(reed),mat.wicker);
      b.put('gsSpiceSplints',x,y,z,w,h,d,pick([0xb08554,0xb28b60,0xa77b4c]),mat.bamboo);
      for(const [t,size,col]of [[.066,.778,p.wood],[.884,.955,turn>PI?rust:p.patina],[.979,.964,hemp]])
        b.put(loop,x,y+h*t,z,w*size,d*size,.335*w,col,mat.cord,0,0,PI/2);
      if(grip)for(const s of sides){
        b.line(t=>[x+s*w*(.474+.092*sin(PI*t)),y+h*(.836+.325*sin(PI*t)),
          z+d*.281*(t-.5)],10,.012,p.teak,mat.bamboo);
      }
    }else{
      const pale=rand()>.72;
      b.put('gsSpiceDish',x,y,z,w,h,d,pale?0x97aaa0:pick([0x784734,0x6a4836,0xa66b47]),
        pale?mat.crackle:mat.pottery);
    }
    b.put('pole',x,y+h*.109,z,w*(basket?.71:.55),.214*h,d*(basket?.71:.55),p.ebony,mat.oak);
    if(!color)return;
    const Y=y+h*.911,H=w*(.138+.142*rand()),diameter=.974*w;
    b.put('gsSpiceHeap',x,Y,z,diameter,H,diameter,color,mat.spice,turn);
    const count=floor(21+57*w);
    for(let j=0;j<count;j++){
      const t=.921*sqrt(rand()),[X,k,Z]=heap(t,rand()*tau);
      const q=.009+.012*rand(),a=cos(turn),e=sin(turn);
      b.put(j%4?'ember':'shield',x+diameter*(a*X+e*Z),Y+k*H,z+diameter*(a*Z-e*X),
        q*(color===fennel?2.16:1.26),q*.844,q*.987,
        j%5?color:color===pepper?0xbe7041:0x9c6a37,mat.spice,rand()*tau,rand()-.5,.35);
    }
    if(tag)tally(b,x-.092*w,Y+.058*w,z+.305*d,min(1,w*2.7));
  }

  function jar(b,x,y,z,w,h,tint,covered=true){
    const pale=tint===p.celadon;
    b.put('gsSpiceJar',x,y,z,w,h,w,tint,pale?mat.crackle:mat.pottery);
    b.put('pole',x,y+h*.203,z,w*.524,h*.406,w*.524,p.soot,mat.pottery);
    if(!covered)return;
    b.put('cap',x,y+h*1.013,z,w*.766,h*.108,w*.766,pick([p.wood,hemp,olive]),mat.cloth);
    b.put(loop,x,y+h*.965,z,.708*w,.708*w,.243*w,rand()>.5?rust:p.ebony,mat.cord,0,0,PI/2);
    b.put('bead',x,y+h*1.079,z,w*.16,.096*h,w*.16,p.ebony,mat.ironwood);
  }
  function bricks(b,x,y,z,n,turn=0){
    // Paper-wrapped tea cakes shift a little within each tied stack.
    for(let j=0;j<n;j++){
      const u=x+.017*sin(6.91*j),d=z+.015*cos(8.43*j),v=y+j*.083+.04;
      const a=turn+.083*sin(8*j+z),tint=pick([0xaa875a,0xb6976d,0x926445,0xa97e53]);
      b.put('gsParcel',u,v,d,.338,.081,.217,tint,mat.paper,a);
      for(const s of sides){
        const off=s*.098;
        b.put('plate',u+off*cos(a),v,d-off*sin(a),.014,.086,.221,
          j%3?p.wood:rust,mat.cord,a);
      }
      b.put('box',u+.111*sin(a),v,d+.111*cos(a),.075,.055,.008,0xb38b58,mat.paper,a);
      b.put('panel',u+.116*sin(a),v,d+.116*cos(a),.05,.05,1,0xb99562,mat.seal,a,-.08);
    }
  }
  function measure(b,x,y,z,w){
    const h=w*.673;
    b.put('plate',x,y+.025,z,w*.799,.053,w*.779,p.teak,mat.oak);
    for(const s of sides){
      b.put('plate',x,y+h*.54,z+s*.425*w,w*.911,h,.023,p.elm,mat.oak,0,0,.175*s);
      b.put('plate',x+s*.43*w,y+h*.54,z,.022,h,w*.849,p.teak,mat.oak,0,-.175*s);
      b.put('rail',x,y+h,z+s*.486*w,w,.025,.031,p.iron,mat.iron);
      for(const t of sides)b.put('pin',x+t*.374*w,y+h,z+s*.493*w,.013,.047,.013,p.copper,mat.copper,0,0,PI/2);
    }
    b.put('gsSpiceHeap',x,y+.737*h,z,.947*w,.248*w,.933*w,fennel,mat.spice,.4);
    b.roundBeam([x,y+.837*h,z],[x+.173*w,y+1.567*h,z+.273*w],.016,p.elm,mat.bamboo,'pole');
  }

  // Steelyard. A fork on the rear stile carries the hand loop. The short
  // arm takes a three-cord pan and the marked arm a sliding brass weight.
  turned('gsSpiceWeight',[[.021,0],[.043,.003],[.048,.013],[.048,.048],
    [.036,.077],[.022,.092],[.014,.096],[.016,.108],[.009,.111]],20);
  function scale(b,x,y,z){
    const at=(u,v,d=0)=>[x+u,y+v,z+d];
    const end=-.322,hook=-.106,weight=.288;
    const beamY=u=>.642+.053*u;
    const bronze=0x8c613c;
    b.put('plate',...at(hook,.029,-.186),.297,.058,.232,p.ebony,mat.ironwood);
    b.put('stile',...at(hook,.519,-.198),.05,.975,.049,p.wood,mat.ironwood);
    b.put('rail',...at(hook,.944,-.074),.06,.049,.368,p.teak,mat.oak);
    b.roundBeam(at(hook,.772,-.186),at(hook,.946,.042),.014,p.wood,mat.oak,'pin');
    b.put('pin',...at(hook,.944,.048),.018,.084,.018,p.brass,mat.bronze,0,PI/2);
    for(const s of sides)b.roundBeam(at(hook,.95,.043*s),at(hook,beamY(hook),.009*s),.006,
      p.ebony,mat.cord,'pin');
    b.roundBeam(at(-.377,beamY(-.377)),at(.48,beamY(.48)),.014,p.ebony,mat.ironwood,'pole');
    for(const u of [-.372,end,hook,.462])
      b.roundBeam(at(u-.012,beamY(u-.012)),at(u+.012,beamY(u+.012)),.018,bronze,mat.bronze,'pole');
    for(let i=0;i<27;i++){
      const u=-.057+.0183*i;
      b.put('pin',...at(u,beamY(u),.013),i%5?.005:.009,.004,.005,
        i%5?hemp:p.brass,mat.bronze,0,0,PI/2);
    }
    const pan=.156;
    b.put('gsSpiceDish',...at(end,pan),.323,.058,.323,0x98603f,mat.copper);
    b.put('pole',...at(end,pan+.006),.144,.012,.144,0x685143,mat.bronze);
    b.put(loop,...at(end,pan+.054),.312,.312,.089,bronze,mat.bronze,0,0,PI/2);
    for(let j=0;j<3;j++){
      const a=j*tau/3+.39;
      const A=at(end+.154*sin(a),pan+.058,.154*cos(a));
      b.roundBeam(A,at(end,beamY(end)-.032),.0037,0x745839,mat.cord,'pin');
      b.put(loop,...A,.022,.026,.037,p.brass,mat.bronze,a);
    }
    for(const u of [weight,end])
      b.put(loop,...at(u,beamY(u)-.021),.052,.074,.071,p.iron,mat.bronze,PI*.5);
    b.put('gsSpiceWeight',...at(weight,.342),1,1,1,bronze,mat.bronze);
    b.put('pole',...at(weight,.361),.097,.007,.097,p.patina,mat.verdigris);
    b.put(loop,...at(weight,.455),.039,.044,.069,p.brass,mat.bronze);
    for(const s of sides)b.roundBeam(at(weight+.011*s,.458),at(weight,beamY(weight)-.041),
      .004,hemp,mat.cord,'pin');
  }

  turned('gsSpiceCenser',[[.047,.042],[.083,.042],[.113,.059],[.138,.092],
    [.149,.131],[.143,.157],[.129,.176],[.12,.181],[.127,.199],[.145,.201],
    [.148,.214],[.117,.217],[.109,.184],[.12,.14],[.085,.067],[.043,.065]],34);
  function censer(b,x,y,z){
    b.put('gsSpiceCenser',x,y,z,1,1,1,0x71503b,mat.bronze);
    b.put('pole',x,y+.068,z,.174,.022,.174,p.soot,mat.coal);
    for(let j=0;j<3;j++){
      const a=j*tau/3+.3;
      b.put('cap',x+.087*sin(a),y+.034,z+.087*cos(a),.044,.074,.044,p.iron,mat.bronze,a,0,-.303);
    }
    for(const s of sides){
      b.line(t=>[x+s*(.113+.09*sin(t*PI)),y+.127+.107*t+.04*sin(t*PI),z],
        16,t=>.009+.004*sin(PI*t),0x926443,mat.bronze,'pole');
      b.put('bead',x+s*.131,y+.223,z,.049,.035,.038,p.patina,mat.verdigris);
    }
    for(const [w,h,c]of [[.268,.091,p.patina],[.278,.167,p.iron],[.267,.22,0xa97747]]){
      b.put(loop,x,y+h,z,w,w,.142,c,c===p.patina?mat.verdigris:mat.bronze,0,0,PI/2);
    }
    // Raised ribs form an openwork cover over the deep dark bowl.
    for(let j=0;j<10;j++){
      b.line(t=>{
        const a=tau*j/10+.47*t,r=.129*(1-.919*t);
        return [x+r*sin(a),y+.217+.093*sin(t*PI/2),z+r*cos(a)];
      },7,.008,0x774e34,mat.bronze);
    }
    b.put(loop,x,y+.287,z,.126,.126,.136,p.iron,mat.bronze,0,0,PI/2);
    b.put('bead',x,y+.317,z,.057,.061,.057,p.brass,mat.bronze);
  }

  function table(x,base,z,yaw,w,d,h){
    const b=station(x,base,z,yaw);
    for(const s of sides){
      const U=s*(w/2-.117),D=s*(d/2-.099);
      for(const q of sides){
        const Z=q*(d/2-.099);
        b.put('stile',U,h*.5-.014,Z,.087,h-.028,.09,pick(wood),mat.oak);
        b.put('plate',U,.062,Z,.108,.073,.113,p.iron,mat.iron);
        b.beam(U,.47*h,Z,U-.279*s,h-.108,Z,.044,p.wood,mat.ironwood);
        b.put('pin',U,h-.124,Z+q*.055,.022,.038,.022,p.copper,mat.copper,0,0,PI/2);
      }
      b.put('rail',0,h-.106,D,w-.131,.116,.085,pick(wood),mat.ironwood);
      b.put('rail',U,.163,0,.068,.071,d-.086,p.wood,mat.oak);
      b.put('plate',U,h-.091,0,.07,.092,d-.069,p.teak,mat.oak);
    }
    b.put('rail',0,.161,0,w-.169,.076,.079,p.ebony,mat.ironwood);
    const n=Math.ceil(d/.244);
    for(let j=0;j<n;j++){
      const Z=d*((j+.5)/n-.5);
      b.put('gsCounter'+floor(5*rand()),0,h-.035,Z,w,.07,d/n-.003,pick(wood),mat.plank);
      for(const s of sides)b.put('pin',s*(w*.5-.121),h-.004,Z,.017,.012,.017,p.iron,mat.iron);
    }
    return station(x,base+h-.002,z,yaw);
  }
  function cabinet(x,base,z,yaw,w,h,tea){
    const b=station(x,base,z,yaw),n=tea?5:7;
    const top=tea?.699:1.034,span=(w-.081)/n,rows=tea?2:4;
    const gap=(top-.098)/rows;
    b.put('plate',0,h/2,-.188,w,h,.064,p.ebony,mat.ironwood);
    for(const s of sides){
      b.put('stile',s*(w/2-.027),h*.5,0,.053,h,.457,pick(wood),mat.ironwood);
      b.put('stile',s*(w/2-.038),h*.5,.221,.067,h,.066,p.wood,mat.oak);
    }
    for(const v of [.081,top,h-.041])
      b.put('rail',0,v,.021,w+.053,.068,.517,p.teak,mat.oak);
    // Drawer boxes carry their sides and bottoms out of the carcass.
    // The recess remains visible behind the lip of an open drawer.
    for(let i=0;i<n;i++){
      const U=span*(i-(n-1)/2);
      if(i)b.put('stile',U-span*.5,top/2,.006,.029,top,.411,p.ebony,mat.oak);
      for(let j=0;j<rows;j++){
        const V=.094+(j+.5)*gap,W=span-.038,H=gap-.038;
        const open=(i===1&&j===rows-1)?.169:(!tea&&i===5&&j===1)?.091:.014*rand();
        const Z=.207+open;
        b.put('rail',U,V-gap/2,.019,W+.009,.024,.401,p.wood,mat.oak);
        b.put('plate',U,V,Z,W,H,.043,pick(wood),mat.ironwood);
        b.put('box',U,V-gap/2+.023,Z-.174,W,.023,.322,p.teak,mat.oak);
        if(open>.06){
          for(const s of sides)b.put('box',U+s*(W/2-.014),V-.009,Z-.175,.025,H-.019,.326,p.wood,mat.oak);
          b.put('plate',U,V-.022,Z-.123,W-.058,H*.531,.224,tea?olive:cassia,mat.spice);
        }
        b.put('plate',U,V,Z+.029,.093,.056,.014,p.iron,mat.bronze);
        b.put('pin',U,V+.011,Z+.048,.021,.039,.021,p.brass,mat.bronze,0,0,PI/2);
        b.put(loop,U,V-.017,Z+.061,.067,.062,.105,0x92704a,mat.bronze,0,.073*rand());
        if((i+j)%3!==0)b.put('box',U-W*.31,V+.014,Z+.023,.044,.081,.006,
          pick([0xb99d73,0x98805e,0xb69775]),mat.paper,0,.067*(rand()-.5));
      }
    }
    const mid=(top+h)*.5;
    b.put('rail',0,mid,.024,w,.047,.459,p.wood,mat.oak);
    for(const i of [-1,1]){
      b.put('stile',w*.167*i,mid,.021,.043,h-top,.437,p.wood,mat.oak);
      // Slatted covers slide on two tracks. The second stops halfway.
      const U=(i<0?-.323:.241)*w,D=i<0?.248:.294;
      for(const s of sides){
        b.put('rail',U,mid+s*((h-top)*.5-.062),D,w*.234,.06,.044,pick(wood),mat.oak);
        b.put('stile',U+s*w*.109,mid,D,.041,h-top-.054,.041,p.teak,mat.ironwood);
      }
      for(let k=-2;k<=2;k++)
        b.put('stile',U+k*w*.036,mid,D,.031,h-top-.15,.032,p.wood,mat.oak);
      b.put('plate',U-.072*w,mid,D+.035,.032,.136,.047,p.iron,mat.iron);
    }
    for(const [i,V]of [top+.033,mid+.022].entries()){
      for(const [j,t]of [-.429,-.302,-.063,.061,.263,.398].entries()){
        if((j+2*i)%4===0)bricks(b,w*t,V,.017,tea?3:4,.041);
        else jar(b,w*t,V,.026,.222+.083*rand(),.253+.068*rand(),pick([p.celadon,0x695447,0x87513d]));
      }
    }
    // The cloth sign hangs from two eyes mounted under the upper rail.
    const S=tea?.267:.314,Y=h-.244;
    for(const s of sides){
      b.put('pin',s*S*.367,h-.088,.309,.014,.118,.014,p.iron,mat.iron);
      b.put('pin',s*S*.367,h-.041,.285,.017,.081,.017,p.iron,mat.iron,0,0,PI/2);
    }
    b.put('plate',0,Y,.303,S+.05,S+.058,.044,p.ebony,mat.ironwood);
    b.put('panel',0,Y,.327,S,S,1,0xb78a58,mat.script+(tea?13:11));
  }

  // A folded weighing cloth travels over the board nose. The loose end
  // pulls to one side and puckers where a broken selvedge was sewn back.
  function runner(b,x,depth,width,drop,c){
    const rows=21,cols=39;
    function point(u,v){
      const step=v*rows,run=min(1,step/9),t=max(0,(step-9)/12);
      const fold=sin(u*18+t*1.1)+.52*cos(31*u-1.9*t)+.21*sin(53*u);
      const cut=.833+.114*u+.037*fold+.055*sin(5*u)-.122*max(0,1-18*Math.abs(.236-u));
      const lip=.017*sin(.5*PI*min(1,t*6));
      return [(u-.5)+.047*t*t+.017*sin(6.23*run)*u,
        .007+.0018*fold-t*cut-.019*min(1,t*6),
        -.826+1.837*run+lip+t*(.07*fold+.052+.029*t),u,v];
    }
    if(!geo.gsSpiceRunner)work.patch('gsSpiceRunner',cols,rows,point);
    b.put('gsSpiceRunner',x,.006,0,width,drop,depth,c,mat.cloth);
    function edge(u,v){
      const [U,V,D]=point(u,v);
      return [x+U*width,.006+V*drop,D*depth];
    }
    for(const v of [18/rows,20/rows,1])
      b.line(u=>edge(u,v),cols,v===1?.006:.0038,v===1?p.ebony:hemp,mat.stitch);
    for(const u of [0,1])b.line(v=>edge(u,v),rows,.005,p.ebony,mat.stitch);
    for(const i of [3,5,8,9,10,26,34,35]){
      const A=edge(i/cols,1),len=.026+.048*rand();
      b.line(t=>[A[0]+.009*sin(t*4),A[1]-len*t,A[2]+.019*t*t],4,.0028,c,mat.cord);
    }
  }
  function scatter(b,x,z,c){
    for(let i=0;i<28;i++){
      const size=.006+.009*rand(),t=rand()**1.8;
      b.put('ember',x+.134*t,.004,z+.072*(rand()-.5)-.026*t,
        size*1.3,size*.72,size,i%5?c:0x9b713a,mat.spice,tau*rand(),.32*rand());
    }
  }
  cabinet(10.169,2.04,-56.227,-.212,2.829,1.632,true);
  const tea=table(8.989,2.04,-54.993,-.712,2.589,.918,.821);
  runner(tea,.745,.459,.833,.321,0x714338);
  for(const [x,z,n,a]of [[-1.024,-.223,4,-.067],[-.593,-.199,2,.151],[-.84,.147,1,.119],
    [.409,-.223,3,.112],[.884,-.191,5,-.076],[.99,.186,2,.154]])bricks(tea,x,0,z,n,a);
  tray(tea,-.318,0,.151,.407,.106,fennel,{tag:true});
  censer(tea,.026,0,-.196);
  tray(tea,.235,0,.184,.383,.082,cassia);
  jar(tea,.628,0,.178,.217,.254,p.celadon,false);
  const packets=table(10.972,2.04,-54.751,-.26,1.406,.793,.57);
  tray(packets,-.383,0,.051,.502,.256,olive,{basket:true,grip:true,tag:true});
  measure(packets,.102,0,.144,.316);
  bricks(packets,.412,0,-.204,3,-.08);
  jar(packets,.491,0,.153,.244,.234,0x714537);
  const landing=station(0,2.04,0,0);
  tray(landing,7.912,0,-55.072,.601,.481,fennel,{basket:true,grip:true});
  tray(landing,8.361,0,-54.536,.548,.349,cassia,{basket:true});
  jar(landing,11.316,0,-53.97,.329,.464,0x764934);

  cabinet(11.087,0,-50.412,-1.396,3.376,2.318,false);
  const spices=table(8.732,0,-50.829,-1.316,3.108,.983,.889);
  runner(spices,-1.057,.492,.928,.387,0x505d58);
  scale(spices,-.968,.006,.026);
  scatter(spices,-.219,.385,pepper);
  scatter(spices,.654,.382,fennel);
  tray(spices,-1.389,0,-.328,.173,.062,turmeric);
  measure(spices,-.511,0,-.264,.314);
  tray(spices,-.421,0,.18,.425,.084,pepper,{tag:true});
  tray(spices,.091,0,.149,.48,.116,turmeric,{tag:true});
  tray(spices,.543,0,.239,.36,.078,fennel);
  tray(spices,.018,0,-.276,.332,.093,cassia);
  tray(spices,.523,0,-.174,.426,.193,pepper,{basket:true,tag:true});
  censer(spices,1.032,0,-.213);
  jar(spices,1.357,0,-.109,.206,.263,p.celadon);
  tray(spices,1.101,0,.207,.396,.104,olive,{tag:true});
  const ground=station(0,0,0,0);
  tray(ground,7.864,0,-51.043,.602,.378,pepper,{basket:true,tag:true});
  tray(ground,8.004,0,-50.323,.637,.451,turmeric,{basket:true,grip:true});
  tray(ground,8.269,0,-49.65,.477,.316,fennel,{basket:true});
  jar(ground,8.062,0,-49.239,.29,.492,0x744638);
  const wrap=table(9.26,0,-48.486,-.353,1.734,.803,.592);
  tray(wrap,-.511,0,-.039,.542,.208,cassia,{basket:true,grip:true});
  bricks(wrap,.059,0,-.217,3,-.132);
  bricks(wrap,.444,0,-.148,2,.091);
  measure(wrap,.521,0,.167,.286);
  tray(wrap,.043,0,.177,.318,.061,fennel);
  tray(ground,10.451,0,-48.936,.664,.608,olive,{basket:true,grip:true});
  jar(ground,11.037,0,-48.473,.428,.578,0x774530);

  // LatheGeometry leaves the final ring's normals at the length of
  // the last segment, especially noticeable on the lip of a small jar.
  for(const name of ['Liner','Dish','Jar','Weight','Censer'])geo['gsSpice'+name].normalizeNormals();
}
