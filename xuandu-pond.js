// The two roundels belong to the same water garden. The southern one
// retains a raised bed; the northern one is inset in the library path.
function xuanduPond(work){
  const {T,mat,geo,surfaceGeometry}=work;
  const {sin,cos,PI,min,max,floor,sqrt,hypot}=Math,tau=PI*2;
  const rand=xuanduRandom(86913),vary=()=>rand()-.5;
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const polar=(r,a)=>[r*cos(a),r*sin(a)];
  const batches=new Map();
  function finishAt(label,x,z,yaw){
    const {lay}=courtBay(work,x,z,yaw);
    for(const [key,b] of batches){
      const id='xtPoolside'+label+key;
      let g=surfaceGeometry(b.xyz,b.uv,b.tri);
      if(b.flat){
        const facets=g.toNonIndexed();
        facets.computeVertexNormals();
        g.dispose();
        g=facets;
      }
      geo[id]=g;
      lay(id,0,0,0,1,1,1,b.col,b.kind);
    }
    batches.clear();
  }
  function bed(kind,col,flat=true){
    const key=kind+'_'+col.toString(16);
    if(!batches.has(key))batches.set(key,{kind,col,flat,xyz:[],uv:[],tri:[]});
    return batches.get(key);
  }
  function vertex(b,x,y,z,u=x+.392*z,v=z+.784*y){
    b.xyz.push(x,y,z);
    b.uv.push(u,v);
    return b.xyz.length/3-1;
  }
  function join(b,k,l,n){
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      b.tri.push(k+i,l+i,l+j,k+i,l+j,k+j);
    }
  }
  // A solid with closed ends, from buried heel to crown. Ring order is
  // clockwise looking back down the axis from the growing end.
  function solid(b,n,count,point){
    let previous;
    for(let i=0;i<count;i++){
      const k=b.xyz.length/3;
      let X=0,Y=0,Z=0;
      for(let j=0;j<n;j++){
        const p=point(i,j,tau*j/n);
        vertex(b,...p);
        X+=p[0];Y+=p[1];Z+=p[2];
      }
      if(i)join(b,previous,k,n);
      previous=k;
      if(i&&i<count-1)continue;
      const c=vertex(b,X/n,Y/n,Z/n);
      for(let j=0;j<n;j++){
        const a=k+j,d=k+(j+1)%n;
        if(i)b.tri.push(c,d,a);
        else b.tri.push(c,a,d);
      }
    }
  }
  function triangles(points){
    return T.ShapeUtils.triangulateShape(points.map(([u,v])=>new T.Vector2(u,v)),[]);
  }
  // Sweep the dressed cross section through each voussoir. Both radial
  // ends are cut through the mouldings so the joints go all the way down.
  function course(b,profile,blocks=1,steps=96,shift=0){
    const n=profile.length,gap=blocks>1?.002:0,cut=blocks>1?triangles(profile):[];
    for(let i=0;i<blocks;i++){
      const base=b.xyz.length/3,span=tau/blocks;
      for(let j=0;j<steps+(blocks>1?1:0);j++){
        const a=shift+i*span+gap+(span-2*gap)*j/steps;
        const k=b.xyz.length/3;
        for(const [r,y] of profile)vertex(b,r*cos(a),y,r*sin(a));
        if(j)join(b,k,k-n,n);
      }
      const end=base+n*steps;
      if(blocks===1)join(b,base,end-n,n);
      else for(const [p,q,r] of cut)b.tri.push(base+p,base+r,base+q,end+p,end+q,end+r);
    }
  }
  function band(b,r,R,y,depth){
    course(b,[[r,y-depth],[R,y-depth],[R,y],[r,y]]);
  }
  function insert(b,outline,bottom,top){
    if(T.ShapeUtils.isClockWise(outline.map(([x,z])=>new T.Vector2(x,z))))outline.reverse();
    const i=b.xyz.length/3,j=i+outline.length;
    for(const y of [bottom,top])for(const [x,z] of outline)vertex(b,x,y,z);
    join(b,i,j,outline.length);
    for(const [a,c,d] of triangles(outline))b.tri.push(i+a,i+c,i+d,j+a,j+d,j+c);
  }

  function library(){
    const grout=bed(mat.ashlar,0x485b57),patina=bed(mat.bronze,0x769b8d);
    const rim=bed(mat.ashlar,0x999c90),border=bed(mat.bronze,0x938b6c);
    // The short outer bevel meets the verge. All the ornamental work fits
    // inside seven centimetres above the path, including the rolled wire.
    const foot=[[2.457,-.153],[2.457,.042],[2.421,.047]];
    solid(grout,96,foot.length,(i,j,a)=>[foot[i][0]*cos(a),foot[i][1],foot[i][0]*sin(a)]);
    course(rim,[[2.087,.013],[2.46,.013],[2.46,.043],[2.417,.063],
      [2.111,.063],[2.087,.052]],24,4);
    band(border,2.021,2.074,.065,.026);
    band(patina,1.879,2.014,.061,.024);
    band(border,1.822,1.889,.066,.02);

    // Opposed arcs bound both fields. The halves share a single S curve
    // and a thin metal seam, leaving a level surface between the two eyes.
    const R=1.832,line=[],outside=[];
    for(let i=0;i<=48;i++){
      const a=PI*i/48;
      line.push([R*.5*(1+cos(a)),R*.5*sin(a)]);
      outside.push(polar(R,a));
    }
    const opposite=([x,z])=>[-x,-z];
    const spine=[...line,...line.slice(0,48).reverse().map(opposite)];
    function wire(sign){
      return spine.map(([x,z],i)=>{
        const [u,v]=spine[max(0,i-1)],[U,V]=spine[min(96,i+1)];
        const t=sign*.023/hypot(U-u,V-v);
        return [x+(V-v)*t,z-(U-u)*t];
      });
    }
    // End the taper under the rim before the two offset arcs cross.
    const field=[...outside.slice(2),...wire(.16).slice(3,-1).reverse()];
    insert(bed(mat.ashlar,0x5b817a),field,.018,.058);
    insert(bed(mat.ashlar,0x84a298),field.map(opposite),.019,.058);
    insert(border,[...wire(1),...wire(-1).reverse()],.034,.068);
    for(const s of [-1,1]){
      const ring=r=>Array.from({length:36},(_,i)=>[s*R*.5+r*cos(tau*i/36),r*sin(tau*i/36)]);
      insert(border,ring(.309),.029,.064);
      insert(s>0?grout:patina,ring(.252),.032,.069);
      // Curved water-grass incisions sweep around the small discs.
      for(let k=0;k<3;k++){
        const p=[],q=[];
        for(let i=0;i<=24;i++){
          const t=i/24,a=PI*(.193+.197*k+1.09*t);
          const r=.401+.126*k+.141*t,w=.004+.019*sin(t*PI);
          for(const [edge,d] of [[p,r-w],[q,r+w]])
            edge.push([s*(R*.5+d*cos(a)),s*d*sin(a)]);
        }
        insert(patina,[...p,...q.reverse()],.023,.063);
      }
    }
    finishAt('Path',56.723,-5.917,-.56);
  }

  function masonry(){
    const core=bed(mat.ashlar,0x525c59),base=bed(mat.ashlar,0x737b73);
    const curb=bed(mat.ashlar,0xa39f90),face=bed(mat.ashlar,0x908f82);
    const inset=bed(mat.ashlar,0x536860);
    // Narrow the battered revetment at the waterline to clear the nearest
    // lotus pad. Its toe goes below the lowest point of the lake bed.
    const body=[[2.87,-2.127],[2.873,-1.27],[2.647,-.866],[2.626,.177],
      [2.989,.424],[3.072,.548],[2.489,.554],[2.464,.862]];
    solid(core,96,body.length,(i,j,a)=>[body[i][0]*cos(a),body[i][1],body[i][0]*sin(a)]);
    for(let i=0;i<3;i++){
      const y=-.941+i*.369,r=2.768-i*.039;
      course(base,[[2.573,y],[r-.021,y],[r,y+.034],[r-.032,y+.339],
        [r-.057,y+.362],[2.573,y+.362]],18,5,i%2*PI/18);
    }
    course(face,[[2.553,.158],[2.708,.158],[2.757,.242],[2.934,.295],
      [2.96,.349],[2.96,.388],[2.553,.388]],18,5,PI/18);
    course(curb,[[2.401,.382],[3.018,.382],[3.129,.447],[3.13,.552],
      [3.09,.595],[2.424,.595],[2.401,.563]],24,4);
    band(inset,2.694,3.041,.6,.021);
    // Each meander is a single bent piece of light stone, let into the
    // dark bed without overlapping strips at the right-angle turns.
    const key=[[0,0],[.96,0],[.96,1],[.246,1],[.246,.417],[.68,.417],
      [.68,.579],[.333,.579],[.333,.812],[.874,.812],[.874,.184],[0,.184]];
    for(let i=0;i<32;i++){
      const outline=key.map(([t,h])=>polar(2.729+h*.278,tau*(t+i)/32));
      insert(curb,outline,.567,.606);
    }
    course(face,[[2.149,.54],[2.563,.54],[2.603,.608],[2.535,.676],
      [2.499,.695],[2.499,.816],[2.149,.816]],20,5);
    band(inset,2.464,2.513,.772,.052);
    course(curb,[[2.094,.812],[2.541,.812],[2.617,.867],[2.617,.905],
      [2.581,.948],[2.143,.948],[2.094,.917]],20,5,PI/20);
  }

  function ground(x,z){
    const t=max(0,1-(x*x+z*z)/4.7);
    return .881+t*(.233+.058*sin(3.3*x-2*z)+.046*cos(4.9*z+x));
  }
  function garden(){
    const soil=bed(mat.loam,0x63523e,false),moss=bed(mat.moss,0x647047,false);
    const crags=[bed(mat.rock,0x686e69,false),bed(mat.rock,0x838479,false)];
    solid(soil,56,10,(i,j,a)=>{
      const [x,z]=polar(i?2.144-(i-1)*.243:2.123,a);
      return [x,i?ground(x,z):.716,z];
    });
    // Split crests share the same bedding angle. Offset only the flanks
    // above the submerged part, leaving the toe against the basin floor.
    function stone(x,z,w,d,y,top,shear,tint){
      const section=[[0,.91],[.39,1],[.594,.862],[.636,.934],[.812,.684],[.93,.503],[1,.211]];
      const ribs=Array.from({length:13},()=>1+.228*vary()),phase=tau*rand();
      solid(crags[tint],13,section.length,(i,j,a)=>{
        const [q,s]=section[i],r=s*(ribs[j]+.11*cos(a*3+phase)+.04*sin(a*7+q*6));
        const u=r*cos(a+.188*q),v=r*sin(a+.188*q);
        return [x+w*u+q*shear,y+(top-y)*(q+s*(.064*u-.053*v+.049*vary())),z+d*v-.064*q];
      });
    }
    stone(-1.196,-.433,.501,.42,.736,1.943,-.154,0);
    stone(-1.581,-.138,.342,.391,.787,1.532,.053,1);
    stone(-1.081,.178,.441,.341,.791,1.437,.112,0);
    stone(.969,.571,.559,.374,.802,1.501,.154,1);
    stone(1.387,.274,.395,.426,.781,1.361,-.066,0);
    stone(.848,.981,.278,.261,.796,1.303,-.052,0);
    stone(3.13,-1.51,.548,.561,-2.149,.433,-.163,0);
    stone(3.492,-1.18,.421,.339,-2.162,.073,-.052,1);
    stone(3.151,-.802,.379,.463,-2.14,-.038,.142,0);
    // Moss gathers against the feet of the larger stones and the roots.
    for(const [X,Z,size] of [[-.93,.42,.49],[-1.317,.651,.374],[1.294,.86,.399],
      [.735,-.668,.473],[.537,1.08,.354],[-.262,-1.303,.352],[-.43,1.442,.271]]){
      for(let k=0;k<6;k++){
        const r=size*(k?.288+rand()*.28:1),x=X+size*.81*sin(2.4*k)*(k?1:0);
        const z=Z+size*.577*cos(2.4*k)*(k?1:0);
        solid(moss,8,4,(i,j,a)=>{
          const l=r*[.86,1,.674,.259][i]*(1+.192*vary());
          const u=x+l*cos(a),v=z+l*.66*sin(a);
          return [u,ground(u,v)+r*[-.316,.043,.115,.213][i],v];
        });
      }
    }
  }

  function tree(){
    const bark=bed(mat.cedar,0x584236,false),old=bed(mat.cedar,0x79604a,false);
    const foliage=[0x724534,0x924931,0xa26637,0xb38244].map(c=>bed(mat.reedLeaf,c,false));
    const bloom=[0xdec89e,0xc08d60].map(c=>bed(mat.blossom,c,false));
    const heart=bed(mat.blossom,0xa87842);
    // Carry the section along the limb using the preceding normal. Slowly
    // turning the flutes gives the old bark its grain through the bends.
    function wood(path,n=7,sub=2,b=bark){
      const line=new T.CatmullRomCurve3(path.map(([x,y,z])=>vec(x,y,z)));
      const count=(path.length-1)*sub,phase=rand()*tau;
      let centre,side,across,r,len=0;
      solid(b,n,count+1,(i,j,a)=>{
        if(!j){
          const axis=line.getTangent(i/count),point=line.getPoint(i/count);
          if(i)len+=point.distanceTo(centre);
          else side=Math.abs(axis.x)<.83?vec(1,0,0):vec(0,0,1);
          centre=point;
          side.addScaledVector(axis,-side.dot(axis)).normalize();
          across=vec().crossVectors(side,axis);
          const k=min(path.length-2,floor(i/sub));
          r=path[k][3]+(path[k+1][3]-path[k][3])*(i/sub-k);
        }
        const turn=len*1.257+phase;
        const w=r*(1+.113*sin(a*3+turn)+.057*cos(a*5-turn)+.042*sin(7*a-1.62*turn));
        const p=centre.clone().addScaledVector(side,w*cos(a)).addScaledVector(across,w*sin(a));
        return [p.x,p.y,p.z,a*path[0][3],len];
      });
      return path;
    }
    // Transport the blade through a softly twisted fold. The dark lower
    // keel and the raised upper midrib meet along the thin outer margin.
    function blade(b,p,a,length,width,lift,curl,roll){
      const c=cos(a),s=sin(a),k=b.xyz.length/3,petal=b.kind===mat.blossom;
      function point(u,v,h){
        const bow=sin(PI*u);
        const span=width*(v+.131*bow);
        vertex(b,p[0]+c*length*u-s*span,
          p[1]+u*lift+v*roll*(1.9*u-.47)+curl*bow+h,
          p[2]+s*length*u+c*span,.5+.5*v,u);
      }
      point(0,0,0);
      for(const u of [.253,.513,.8]){
        const w=(petal?.56+.62*u:1.26-.531*u)*sin(PI*u)**.623;
        const t=width*w;
        point(u,-w,petal?.287*t:-.186*t);
        point(u,0,.074*t);
        point(u,w,petal?.193*t:-.118*t);
        point(u,0,-.116*t);
      }
      point(1,0,0);
      for(let i=0;i<4;i++){
        const a=k+1+i,d=k+1+(i+1)%4;
        b.tri.push(k,d,a,k+13,a+8,d+8);
        for(const y of [0,4])b.tri.push(a+y,d+y,d+y+4,a+y,d+y+4,a+y+4);
      }
    }
    function flower(p,s,a){
      const tint=bloom[rand()<.39?1:0];
      for(let j=0;j<5;j++){
        const theta=a+tau*j/5;
        blade(tint,p,theta,s*(1+.24*vary()),.47*s,s*(.348+.318*cos(theta)),
          s*.066,s*.114*vary());
      }
      solid(heart,5,2,(i,j,t)=>[p[0]+cos(t)*s*.268,p[1]+s*(i?.451:-.098),p[2]+sin(t)*s*.268]);
    }
    // Secondary twigs take turns rising and trailing, with individual
    // bronze leaves and apricot blossom attached to actual nodes.
    function spray([x,y,z],reach){
      const offset=rand()*tau;
      for(let i=0;i<7;i++){
        const a=offset+2.4*i,f=sqrt((i+.475)/7);
        const l=reach*f*(.856+.223*rand()),u=l*cos(a),v=l*sin(a);
        const lift=reach*(.47-.442*f*f+.318*vary());
        const tip=[x+u,y+lift,z+v,.005];
        const mid=[x+.62*u-.094*v,y+.57*lift-.066,z+.62*v+.074*u,.013];
        const twig=wood([[x,y,z,.019],mid,tip],5,1);
        for(let k=0;k<6;k++){
          const t=k/5;
          const p=mid.slice(0,3).map((val,j)=>val+(tip[j]-val)*t);
          const length=.09+rand()*.088;
          const col=foliage[min(3,floor(rand()*3.11+.93*(1-f)))];
          blade(col,p,a+k*2.399,length,.236*length,length*(1.24*vary()+.081),
            length*.166,length*.463*vary());
        }
        flower(twig[2],.047+.026*rand(),a);
        if(i%2===0)flower(mid,.039+.024*rand(),a+1.711);
      }
    }
    function bough(from,r,rest,reach){
      const path=wood([[...from.slice(0,3),r],...rest],r>.1?10:7,r>.1?3:2);
      spray(path.at(-1),reach);
      return path;
    }
    for(let i=0;i<8;i++){
      const a=tau*i/8+.316*vary(),span=.873+rand()*.522,twist=.616*vary();
      function root(f,y,r,turn=0){
        const [u,d]=polar(f*span,a+f*twist+turn);
        return [u,ground(u,d)+y,d,r];
      }
      wood([root(.083,.154,.149),root(.341,.085,.121),root(.618,.039,.073),
        root(.822,.008,.043),root(1,-.114,.014)],9,2);
      if(i%2)wood([root(.618,.039,.044),root(.814,.012,.029,-.181),root(.964,-.091,.009,-.324)],5);
    }

    const trunk=wood([[.024,.922,0,.364],[.201,1.433,-.062,.312],[.113,1.823,-.161,.264],
      [-.423,2.109,-.084,.213],[-.807,2.418,.066,.191],[-.716,2.814,.086,.151],
      [-.308,3.042,-.081,.128],[-.116,3.374,-.274,.113],[-.286,3.709,-.297,.09],
      [-.837,3.881,-.176,.067],[-1.063,4.219,-.032,.047],[-.913,4.512,.091,.022]],16,4);
    spray(trunk.at(-1),.563);
    const left=bough(trunk[4],.127,[[-1.203,2.614,.304,.099],[-1.639,2.501,.436,.087],
      [-2.096,2.691,.471,.062],[-2.293,3.038,.244,.044],[-2.273,3.362,.146,.023]],.471);
    bough(left[2],.069,[[-1.823,2.942,.803,.038],[-1.659,3.276,.951,.02]],.437);
    bough(left[3],.044,[[-2.435,2.831,.731,.029],[-2.524,3.011,.811,.015]],.311);
    const right=bough(trunk[2],.161,[[.614,1.972,-.246,.133],[.867,2.329,-.268,.109],
      [.804,2.709,-.166,.084],[1.062,2.934,-.042,.072],[1.562,3.043,.094,.054],
      [1.814,3.358,.088,.026]],.542);
    bough(right[3],.077,[[.599,2.993,.218,.053],[.827,3.274,.521,.028]],.481);
    bough(right[4],.061,[[1.319,3.232,-.427,.046],[1.225,3.562,-.727,.023]],.459);
    bough(right[5],.039,[[1.981,3.094,.412,.027],[2.179,3.252,.524,.014]],.382);
    bough(trunk[5],.081,[[-1.125,3.067,-.291,.067],[-1.556,3.144,-.434,.042],
      [-1.668,3.509,-.523,.019]],.524);
    bough(trunk[6],.074,[[-.164,3.369,.298,.054],[-.372,3.627,.713,.027]],.522);
    bough(trunk[7],.073,[[.294,3.724,-.522,.048],[.422,3.958,-.993,.021]],.481);
    bough(trunk[8],.057,[[.004,4.011,-.181,.039],[.348,4.074,.042,.027],
      [.531,4.384,.309,.018]],.514);
    bough(trunk[9],.053,[[-1.231,3.969,.036,.041],[-1.661,4.187,.122,.021]],.468);
    bough(trunk[10],.039,[[-.698,4.378,-.482,.026],[-.338,4.567,-.561,.019]],.49);
    wood([[-.423,2.109,-.084,.08],[-.543,2.352,-.456,.051],[-.451,2.799,-.684,.014]],7,3,old);
    wood([[.867,2.329,-.268,.07],[1.21,2.437,-.581,.048],[1.559,2.692,-.591,.024],
      [1.662,2.714,-.819,.009]],7,2,old);
    wood([[-.837,3.881,-.176,.045],[-.917,4.006,.336,.028],[-.794,4.297,.471,.009]],6,2,old);

    // Spent leaves in the shallow soil and a few at the lip of the pot.
    // Use the surface of the same low mound as the roots and moss.
    for(let i=0;i<174;i++){
      const a=tau*rand(),r=.787+rand()*1.283;
      const [x,z]=polar(r,a);
      const leaf=foliage[i%4],size=.063+rand()*.087;
      blade(leaf,[x,ground(x,z)+.004,z],a+PI/2+.63*vary(),size,.223*size,.006,.013,.007*vary());
    }
    for(let i=0;i<49;i++){
      const rim=i<32,a=rand()*tau;
      const [x,z]=polar(rim?2.225+.244*rand():2.658+.013*vary(),a);
      const size=.037+.039*rand();
      blade(bloom[i%2],[x,rim?.946:.593,z],a+PI*.5+.589*vary(),
        size,.462*size,.009,.008,.002*vary());
    }
  }

  library();
  masonry();
  garden();
  tree();
  finishAt('Bed',35.536,20.962,-.56);
}
