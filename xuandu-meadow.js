// The meadow grows from the same triangulated banks as the paths. Local
// prototypes retain separate front and back normals along their thin rims.
function* xuanduMeadow(work){
  const {put,geo,mat,surfaceGeometry,mountHeight,courtHeight}=work;
  const {sin,cos,PI,sqrt,floor,min,max,hypot,abs}=Math,tau=2*PI;
  const {upper,lower}=xuanduLand,{hill,water}=xuanduPlan;
  const grass=[0x526940,0x697d4a,0x577448,0x426744,0x6a8143,0x475f3c];
  const blue=[0x6c80b9,0x7895bd,0x8183bd,0x6485b7,0xb7c9d2,0x7178ac,0x6083b4];
  const pads=[0x426647,0x547446,0x44633f,0x597c4f,0x536e3c];
  const form=xuanduRandom(4981),vary=()=>form()-.5;
  const mesh=()=>({xyz:[],uv:[],faces:[]});
  function vertex(g,x,y,z,u,v){
    g.xyz.push(x,y,z);
    g.uv.push(u,v);
    return g.xyz.length/3-1;
  }
  function plant(name,{xyz,uv,faces}){
    geo[name]=surfaceGeometry(xyz,uv,faces);
  }

  // A pointed ribbon has one or two panels across its face. The underside
  // has an extra keel. Split the two skins where they meet so their normals
  // never cancel, even on a blade only a few millimetres across.
  function skin(g,rows){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=1;j<max(a.length,b.length);j++){
        if(a.length>1)g.faces.push(a[j-1],a[j],b.length>1?b[j-1]:b[0]);
        if(b.length>1)g.faces.push(a.length>1?a[j]:a[0],b[j],b[j-1]);
      }
    }
  }
  function leaf(g,p,a,span,lift,arch,width,count,petal=false){
    const c=cos(a),s=sin(a),face=[],back=[];
    const roll=vary()*(petal?.32:1.04),drift=span*vary()*.171;
    for(let i=0;i<=count+1;i++){
      const t=i/(count+1),f=4*t*(1-t);
      const r=span*(.42+.58*t)*t,h=lift*t+arch*f;
      const dx=span*(.42+1.16*t),dy=lift+4*arch*(1-2*t),len=hypot(dx,dy);
      const twist=roll*(t+.152),w=width*sqrt(f)*(petal?.54+.93*t:1.209-.652*t);
      function point(u,v){
        const across=w*u+drift*t*t;
        const bend=w*(v+u*twist);
        const radial=r-dy*bend/len;
        return vertex(g,p[0]+c*radial-s*across,p[1]+h+dx*bend/len,
          p[2]+s*radial+c*across,.5+u*.5,t);
      }
      if(!i||i===count+1){
        face.push([point(0,0)]);
        back.push([point(0,0)]);
      }else{
        face.push(petal?[point(-1,0),point(0,-.178),point(1,0)]:[point(-1,0),point(1,0)]);
        back.push([point(1,0),point(0,petal?-.279:-.164),point(-1,0)]);
      }
    }
    skin(g,face);
    skin(g,back);
  }

  // Small closed, tapered sections serve as stalks, calyces and anthers.
  // The poles of each shoot are inside its parent or its seed head.
  function shoot(g,n,path){
    const start=g.xyz.length/3;
    for(let i=0;i<path.length;i++){
      const [x,y,z,r]=path[i],v=i/(path.length-1);
      const k=g.xyz.length/3;
      if(!r){
        vertex(g,x,y,z,.5,v);
        if(i)for(let j=0;j<n;j++)g.faces.push(k,k-n+(j+1)%n,k-n+j);
      }else for(let j=0;j<n;j++){
        const a=tau*j/n,b=k+j,d=k+(j+1)%n;
        vertex(g,x+r*cos(a),y,z+r*sin(a),.5+.5*cos(a),v);
        if(i===1)g.faces.push(start,b,d);
        else g.faces.push(b-n,b,d,b-n,d,d-n);
      }
    }
  }

  // Dry ground, a low shoulder and the more open, long-leaved wet tussocks.
  // Outer leaves arch down. The centre has slender new growth above them.
  for(const [id,[count,rows]] of [[3,1],[4,1],[4,2],[5,2],[5,3],[6,3]].entries()){
    const g=mesh();
    for(let k=0;k<count;k++){
      const f=(k+.5)/count,a=k*2.39996+.74*vary(),scale=.823+.34*form();
      const long=id>=3;
      const w=(long?.019:.025)+.016*form();
      const span=(.096+f*(long?.791:.594))*scale;
      const lift=(.892-.763*f+.151*vary())*scale;
      leaf(g,[.018*cos(a),-.069,.018*sin(a)],a,span,lift,
        (.07+.261*f+.061*vary())*scale,w,rows+(rows===1&&k<id+1?1:0));
    }
    plant('xtSedge'+id,g);
  }

  // Each flower has a continuous, lobed rim. The valleys meet above the
  // calyx and the rounded tips turn back a little above a hollow throat.
  for(let id=0;id<3;id++){
    yield;
    const sprout=mesh(),bell=mesh(),heart=mesh();
    const x=[-.105,.069,.132][id],z=.107*vary(),y=[.867,.921,.824][id];
    const tilt=[.236,-.173,-.341][id],wide=[.154,.137,.161][id];
    const socket=[x,y,z];
    shoot(sprout,3,[[0,-.093,0],[0,-.05,0,.012],[.24*x,.419,.53*z,.009],
      [x,y-.053,z,.008],[x,y-.017,z,.04],socket]);
    for(let k=0;k<(id===2?3:2);k++){
      const dir=2.4*k+.471*vary();
      leaf(sprout,[0,-.051,0],dir,.19+.128*form(),.174+.25*form(),
        .102+.037*form(),.034+.019*form(),k===0?2:1);
    }
    function cup(g,a,rise,r,t){
      const u=cos(a)*r,d=sin(a)*r;
      return vertex(g,x+u,y+rise+tilt*u+.127*d,z+d,.5+.48*sin(a),t);
    }
    const root=cup(bell,0,.008,0,0),heel=cup(bell,0,-.029,0,0);
    const rim=[],under=[],throat=[];
    for(let j=0;j<5;j++){
      const a=tau*j/5,r=wide*(1+.131*vary()),h=.079+.021*vary();
      throat.push(cup(bell,a,.042,r*.404,.34));
      for(const [turn,height,radius,t] of [
        [-PI/5,.056,.622,.62],[-.317,h, .906,.91],[0,h-.006,1,1],[.327,h+.003,.914,.92]
      ]){
        rim.push(cup(bell,a+turn,height,r*radius,t));
        under.push(cup(bell,a+turn,height,r*radius,t));
      }
    }
    for(let j=0;j<5;j++){
      const i=4*j,k=throat[j],prev=throat[(j+4)%5];
      bell.faces.push(root,k,prev,prev,k,rim[i]);
      for(let l=i;l<i+4;l++){
        const b=(l+1)%20;
        bell.faces.push(k,rim[b],rim[l],heel,under[l],under[b]);
      }
    }
    for(let j=0;j<3;j++){
      const a=j*tau/3,u=x+.019*cos(a),d=z+.019*sin(a);
      shoot(heart,3,[[x,y-.003,z],[u,y+.053+.006*vary(),d,.011],[u,y+.066,d]]);
    }
    plant('xtSprout'+id,sprout);
    plant('xtBell'+id,bell);
    plant('xtBellHeart'+id,heart);
  }

  // A floating leaf has a low, undulating margin that folds under the water.
  // Leave the notch centred on +X for the emerging flower stalk. Planar UVs
  // keep the existing radial veins continuous across the curved surface.
  for(let id=0;id<2;id++){
    const g=mesh(),n=id?28:24,gap=id?.124:.163;
    const hub=vertex(g,0,.005,0,.5,.5),bottom=vertex(g,0,-.024,0,.5,.5);
    function padPoint(i,j){
      const a=gap+(tau-gap*2)*i/n;
      const shape=.939+.032*sin(3*a+id)+.019*cos(5*a)+.008*sin(9*a);
      const r=[.885,1,.982][j]*shape;
      const u=r*cos(a),v=r*sin(a)*(id?.873:.961);
      const edge=.021+.012*sin(3*a+.29)+.009*cos(5*a+id)+.007*sin(a);
      const h=[.01+.202*edge,.009+edge,-.012][j];
      return vertex(g,u,h,v,.5+.5*u,.5+.5*v);
    }
    // Split the return at the rim. The sharp change of slope must not
    // darken the upper side. The two edges of the notch are concave.
    for(let i=0;i<=n;i++){
      const k=padPoint(i,0),b=padPoint(i,1),lip=padPoint(i,1),low=padPoint(i,2),z=padPoint(i,2);
      if(!i)continue;
      g.faces.push(hub,k,k-5,k-5,k,b-5,k,b,b-5,lip-5,lip,low-5,lip,low,low-5,bottom,z-5,z);
    }
    for(const i of [0,n]){
      const h=vertex(g,0,.005,0,.5,.5),base=vertex(g,0,-.024,0,.5,.5);
      const a=padPoint(i,0),b=padPoint(i,1),c=padPoint(i,2);
      if(i)g.faces.push(a,c,b,a,base,c,a,h,base);
      else g.faces.push(a,b,c,a,c,base,a,base,h);
    }
    plant(id?'xtPad1':'xtPad',g);
  }
  for(let id=0;id<2;id++){
    const bloom=mesh(),seed=mesh();
    const open=id?.761:1;
    for(const [ring,count] of [8,6,4].entries())for(let j=0;j<count;j++){
      const a=tau*j/count+.477*ring+.15*vary();
      const p=[.047*cos(a),.108+.019*ring,.047*sin(a)];
      const spread=open*(.926-.229*ring+.097*vary());
      const height=(.326+.199*ring+.173*vary())/open;
      leaf(bloom,p,a,spread,height,.079-.052*ring,.184-.024*ring,3,true);
    }
    plant(id?'xtWaterlily1':'xtWaterlily',bloom);
    // The receptacle rises from a narrow, submerged stem. Stagger the
    // filaments around it in two rows of different height.
    shoot(seed,8,[[0,-.37,0],[0,-.26,0,.03],[0,.058,0,.036],[0,.134,0,.144],
      [0,.329,0,.119],[0,.362,0]]);
    for(let j=0;j<13;j++){
      const a=tau*j/13,r=j%2?.147:.193,h=(j%2?.466:.391)+.067*vary();
      const x=r*cos(a),z=r*sin(a);
      shoot(seed,3,[[.43*x,.158,.43*z],[x,h-.044,z,.027],[x,h,z]]);
    }
    plant('xtWaterlilyHeart'+id,seed);
  }

  const rand=xuanduRandom(36219),signed=()=>rand()-.5,pick=a=>a[floor(rand()*a.length)];
  // The footprint includes the outermost leaf, not just the stem. Both stone
  // roundels and the heavy sills beside the crossing need an open margin.
  function clear(x,z,r){
    if(xuanduMargin(x,z)<r+.1)return false;
    if(hypot(x-35.536,z-20.962)<3.15+r||hypot(x-56.723,z+5.917)<2.47+r)return false;
    if(abs(x)<27+r&&z<11.85+r&&z>-12.86-r||abs(x+36.85)<3.448+r&&abs(z+24.71)<9.484+r)return false;
    if(abs(x)<15.23+r&&z>11.8-r&&z<45.94+r||abs(x+26.9)<4.89+r&&z<-32.19+r)return false;
    if(abs(x+60.8)<10.516+r&&abs(z+42.19)<14.956+r||abs(x)<26.52+r&&abs(z-62.82)<6.21+r)return false;
    for(const q of work.xuanduHouses||[]){
      const dx=x-q.x,dz=z-q.z,c=cos(q.yaw),s=sin(q.yaw);
      if(abs(dx*c-dz*s)<q.w*.5+r+.39&&abs(dx*s+dz*c)<q.d*.5+r+.39)return false;
    }
    for(const {points,radius} of work.xuanduWalls||[]){
      const margin=radius+r+.34;
      if(points.some(([u,v])=>abs(u-x)<margin&&abs(v-z)<margin))return false;
    }
    return true;
  }
  function sedge(x,y,z,size,wet=false,close=false){
    const type=close?(wet?5:4):wet?(rand()<.61?2:3):(rand()<.47?1:0);
    const w=size*(.81+.241*rand());
    put('xtSedge'+type,x,y,z,w,size,w*(.833+.16*rand()),pick(grass),mat.grass,rand()*tau);
  }
  function bell(x,y,z,size){
    const id=floor(rand()*3),a=rand()*tau,w=size*(.894+.244*rand());
    const base=[x,y,z,w,size,w];
    put('xtSprout'+id,...base,pick(grass),mat.grass,a);
    put('xtBell'+id,...base,pick(blue),mat.blossom,a);
    put('xtBellHeart'+id,...base,id===1?0xe1c488:0xd9cfac,mat.blossom,a);
  }

  // The last course of flags ends 5.953 m down from the stair datum. Keep
  // a close-cropped edge outside the whole nine-course stone apron.
  function apron(u,d){
    return max(4.009-u,u-9.155,hill.stair-4.545-d,d-hill.stair-5.953);
  }
  function hillPlant(u,d,size,flower,wet=false){
    const edge=apron(u,d);
    // At d=14 the footway widens abruptly. Clear both sides of that corner.
    const landing=max(abs(u)-5.08,d-14);
    if(edge<.087||abs(u)<1.76&&d<18.08||landing<.034)return;
    if(abs(u-hill.beacon.x)<1.716&&abs(d-hill.beacon.z)<1.81)return;
    if(abs(u-hill.bridge.x)<1.97&&abs(d-hill.bridge.z)<3.64)return;
    const [x,,z]=xuanduHillPoint(u,0,d),[,road,bank,limit]=upper(x,z);
    if(limit>-.842||bank<(flower?.341:.149)||road<.054)return;
    const y=mountHeight(x,z);
    if(y<9.083)return;
    const clipped=edge<1.416;
    if(clipped)size=min(size,.035+.037*rand());
    size=min(size,.88*road,landing,.91*(clipped?edge:edge-1.34));
    if(size<.033)return;
    if(flower&&!clipped)bell(x,y,z,size);
    else sedge(x,y,z,size,wet&&!clipped,clipped||wet&&abs(u)<8.7&&rand()<.23);
  }

  // Blue drifts sit between the stone steps and the stream, with a second
  // broken fringe below the bridge. Leave the tread and water gaps intact.
  for(const [u,d,w,l,n]of [
    [-6.39,23.07,4.16,3.393,345],[-2.206,24.642,4.21,1.68,214],
    [-4.671,19.417,5.347,1.688,173],[3.91,18.613,2.484,2.353,123],
    [7.122,22.245,2.343,4.34,138],[-8.1,13.21,2.267,1.673,67],
    [.255,34.176,2.322,1.364,51],[8.084,35.176,2.047,2.369,93],
    [-2.448,36.683,3.927,1.145,99],[7.628,10.693,1.328,2.884,68]
  ]){
    for(let i=0;i<n;i++){
      const a=i*2.3999,r=sqrt(rand());
      const X=u+w*cos(a)*r,Z=d+l*sin(a)*r;
      const s=.156+rand()*.131+.052*sin(X+Z)*sin(.817*X-1.39*Z);
      hillPlant(X,Z,s,true);
      if(i%4===0)hillPlant(X+.139*cos(a),Z+.139*sin(a),.093+.143*rand(),false);
    }
  }
  for(let i=0;i<3570;i++){
    if(!(i%768))yield;
    const u=signed()*29.042,d=3.29+rand()*38.142;
    const large=abs(u)>6.4;
    hillPlant(u,d,(large?.584:.239)*(.384+rand()**2),false,large&&i%3!==0);
  }
  for(const [U,D,w,l,H,n] of [
    [-11.816,23.67,2.573,2.029,2.864,89],[-9.403,25.018,1.483,1.021,1.992,73],
    [-7.719,34.982,1.981,1.124,1.562,84],[10.371,35.188,2.761,1.964,1.593,53],
    [11.031,23.07,2.121,3.167,2.513,96],[-9.37,8.693,1.55,3.594,1.708,56]
  ])for(let j=0;j<n;j++){
    hillPlant(U+2*w*signed(),D+2*l*signed(),H*(.184+rand()*.532),false,true);
  }

  for(const [high,x,z,w,d,n]of [
    [1,-39,-68,13.52,9.3,827],[1,-20,-66,11.6,8.13,292],
    [0,-39,-23.75,18,9.667,718],[0,-15,-42,8.473,7.557,451],
    [0,45,14,16.486,28,1360],[0,87,26,10.7,12.52,393],
    [0,-34,11,21.75,18,356],[0,0,19.54,26.22,9.43,631],
    [0,-16,53.86,10.63,6.87,296],[0,17,54.37,8.85,6.97,288],
    [0,0,37,28.4,16.14,528],[0,11,-28,26.4,19.63,438]
  ]){
    for(let i=0;i<n;i++){
      const X=x+w*2*signed(),Z=z+d*2*signed();
      if(high&&(Z<-73.81&&X<-37.18||abs(Z+57.518)<2.424||Z>-56.633))continue;
      const [,r,b,e]=(high?upper:lower)(X,Z);
      if(b<.011||e>-.92||r<.094||r>2.594&&b>2.483&&i%7)continue;
      const y=high?mountHeight(X,Z):courtHeight(X,Z);
      if(y<(high?9.018:-.528))continue;
      const size=min(.133+.261*rand()+(b<1.231?.437*rand():0),.88*r);
      if(!high&&!clear(X,Z,size))continue;
      const close=b<1.48&&(high||x===45||x===-15);
      sedge(X,y,Z,size,size>.417,close);
      if(i%5===0&&size<.48)bell(X,y,Z,min(size,.298));
    }
  }

  // Scatter independently of the tree-builder's choice of branch variants.
  for(const [x,z,r,,h]of work.xuanduTrees||[]){
    if(abs(x)>85||z>72||z< -58||xuanduLand.hillDistance(x,z)<3.2)continue;
    for(let i=0;i<5;i++){
      const w=r+.949*rand(),X=x+w*cos(i*2.399),Z=z+w*sin(i*2.399);
      const [,road,bank,edge]=lower(X,Z),size=.221+rand()*.047*h;
      if(road<size+.094||bank<.174||edge>-.92||!clear(X,Z,size))continue;
      const y=courtHeight(X,Z);
      if(y>water+.092)sedge(X,y,Z,size,i%3!==0);
    }
  }

  const pool=xuanduRandom(77431);
  for(const [x,z,w,d,amount,high]of [
    [41.74,29.22,13.09,6.4,141,0],[43.115,.236,6.714,6.872,69,0],
    [84.634,25.02,5.468,9.79,62,0],[-49.817,-24.736,6.72,4.886,52,0],
    [-39.141,-68.66,8.87,6.11,65,1],[-28.813,-23.84,2.867,3.741,21,0]
  ]){
    const leaves=[],bed=high?mountHeight:courtHeight;
    const level=high?hill.y-.314:water;
    for(let j=0;j<amount;j++){
      const X=x+(2*pool()-1)*w,Z=z+(2*pool()-1)*d,r=.186+.305*pool();
      if((high?upper:lower)(X,Z)[2]>-r-.242)continue;
      if(!high&&!clear(X,Z,r))continue;
      if(leaves.some(([u,v,s])=>(X-u)**2+(Z-v)**2<(.932*(s+r))**2))continue;
      if(bed(X,Z)>level-.179)continue;
      leaves.push([X,Z,r]);
      const a=pool()*tau,y=level+.001+r*.003*pool(),id=j%2;
      put(id?'xtPad1':'xtPad',X,y,Z,r,r,r,pick(pads),mat.padLeaf,a);
      if(j%5)continue;
      const scale=r*(.406+.141*pool());
      const base=[X+.29*r*cos(a),y,Z-.29*r*sin(a),scale,scale,scale];
      put(id?'xtWaterlily1':'xtWaterlily',...base,j%3?0xe2d6c6:0xd9b1aa,mat.blossom,a);
      put('xtWaterlilyHeart'+id,...base,0xceab68,mat.blossom,a);
    }
  }
}
