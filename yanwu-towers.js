// The ridge breaks on the two tall hipped roofs are narrow and level.
// Below them the green rolls flare progressively out to four lifted tips.
function yanwuSpire(work,name,x,y,z,w,d,height,neck,lift,rolls){
  const {mat,put,geo,roundBeam}=work;
  const {cos,pow,PI,abs}=Math;
  const jade=0x326257,green=0x275048,brass=0xc39357;
  const corners=[[-w,d],[w,d],[w,-d],[-w,-d]];
  const ends=neck.map(r=>Math.max(r,.09));
  function point(edge,u,t,dx=0){
    const [a,b]=corners[edge],[c,e]=corners[(edge+1)%4];
    const v=(a+(c-a)*u)/w,k=(b+(e-b)*u)/d;
    const spread=1-Math.pow(t,.37);
    const lip=lift*pow(abs(v*k),5.5)*pow(1-t,4.7);
    return [v*(ends[0]+(w-ends[0])*spread+dx),
      height*t+lip+dx*.53,k*(ends[1]+(d-ends[1])*spread+dx)];
  }
  const pos=[],uv=[],faces=[];
  for(let edge=0;edge<4;edge++){
    const count=Math.round(rolls*(edge%2?d/w:1)),cols=4*count,steps=15;
    for(let i=0;i<=steps;i++){
      const t=pow(i/steps,1.951);
      for(let j=0;j<=cols;j++){
        const s=j/cols,index=pos.length/3,flute=.046*(1+cos(s*count*2*PI))*(1-.65*t);
        pos.push(...point(edge,s,t,flute));uv.push(s*count,(1-t)*height);
        if(i&&j)faces.push(index-cols-2,index-cols-1,index,index-cols-2,index,index-1);
      }
    }
    const p=(s,t)=>point(edge,s,t).map((v,i)=>v+[x,y,z][i]);
    for(let j=0;j<count;j++){
      const a=p(j/count,0),b=p((j+1)/count,0);
      roundBeam(a,b,.137,0x602f20,mat.lacquer);
      const h=point(edge,j/count,0,.052);
      put('pin',x+h[0],y+h[1],z+h[2],.163,.126,.163,brass,mat.gilt,edge*PI/2,0,PI/2);
    }
    for(let j=0;j<steps;j++){
      const at=i=>point(edge,0,(i/steps)**1.951,.111).map((v,k)=>v+[x,y,z][k]);
      roundBeam(at(j),at(j+1),.115,green,mat.glaze,'pin');
    }
    const tip=p(0,0);
    const [sx,sz]=corners[edge];
    roundBeam([tip[0]-.06*sx,tip[1]-.17,tip[2]-.06*sz],
      [tip[0]+.072*sx,tip[1]+.386,tip[2]+.072*sz],.109,brass,mat.gilt,'cap');
  }
  geo[name]=work.surfaceGeometry(pos,uv,faces);
  work.sheets.add(name);
  put(name,x,y,z,1,1,1,jade,mat.glaze);
  const [a,b]=ends;
  put('plate',x,y+height,z,a*2+.228,.184,b*2+.228,green,mat.glaze);
  put('plate',x,y+height+.086,z,a*2+.2,.087,b*2+.2,brass,mat.gilt);
  for(const s of [-1,1])put('cap',x+s*a,y+height+.188,z,.167,.525,.183,brass,mat.gilt,0,-s*.59);
}

function yanwuTowers(work){
  const {mat,put,box,sides}=work;
  const {stand,track}=yanwuPlan;
  const stone=mat.stoneHall,brick=mat.curb,plaster=mat.plaster,wood=mat.lacquer;
  const warm=0xd6bca3,white=0xf6dfbd,base=0xa57d63,shade=0x895f46;
  const dark=0x643424,red=0x8c412b,bronze=0xb57d46;
  const rear=-27.442,x=-23.638;
  // A continuous stone spine receives the arches and the two intermediate
  // rows of brackets. Its lower arcade can be seen below the stair flights.
  const length=72.958,mid=-2.65;
  box(-24.173,(track+stand-.246)*.5,mid,6.538,stand-track-.246,length,base,brick);
  box(-24.183,stand-.125,mid,6.681,.25,length,white,stone);
  for(const h of [track+.31,stand-.589])box(-20.925,h,mid,.13,.281,length,warm,stone);
  for(let i=0;i<17;i++){
    const z=mid+(i-8)*4.228;
    put('stile',-20.865,1.648,z,.223,5.023,.362,warm,stone);
    put('stile',rear-.113,1.594,z,.339,5.419,.566,shade,stone);
  }
  for(const [j,z]of yanwuPylons.entries()){
    const top=[17.634,20.916,17.886,18.442,18.126][j],width=4.29;
    const length=top-track;
    box(x,(track+top)*.5,z,7.53,length,width,warm,brick);
    for(const s of sides){
      const offset=x+s*3.679;
      box(offset,stand+.47*(top-stand),z,.236,.925*(top-stand),3.667,0x88614c,plaster);
      for(const d of sides){
        const edge=z+d*1.77;
        put('stile',offset+s*.143,stand+(top-stand)*.49,edge,.256,top-stand,.562,white,stone);
        put('stile',offset+s*.222,(stand+top)*.5,edge+d*.138,.202,top-stand,.094,base,stone);
        put('stile',offset+s*.145,stand+(top-stand)*.488,edge-d*.343,.162,top-stand,.108,shade,stone);
        put('stile',x+s*3.48,stand+(top-stand)*.49,z+d*2.087,.424,top-stand,.171,0x9d5234,wood);
      }
      put('stile',offset+s*.104,(stand+top)*.5,z,.211,top-stand-.427,2.426,red,wood);
      for(const t of sides)box(offset+s*.221,(stand+top)*.5,z+1.046*t,.047,top-stand-.434,.042,bronze,mat.gilt);
    }
    for(const [dy,w,d,h,c,k] of [[-.795,7.822,4.596,.381,base,stone],[-.493,8.1,4.77,.237,warm,stone],
      [-.276,8.339,4.964,.212,0x93664b,stone],[-.19,8.502,5.13,.089,bronze,mat.gilt],
      [-.06,8.63,5.176,.199,white,stone],[.142,8.85,5.315,.214,warm,stone]]){
      put('plate',x,top+dy,z,w,h,d,c,k);
    }
    for(const s of sides){
      put('plate',x+s*4.221,top-.24,z,1.545,1.578,.236,white,stone,Math.PI/2,.785);
      put('plate',x+s*4.351,top-.24,z,1.233,1.303,.094,bronze,mat.gilt,Math.PI/2,.785);
      put('plate',x+s*4.421,top-.24,z,.977,1.06,.142,warm,stone,Math.PI/2,.785);
      put('plate',x+s*4.505,top-.24,z,.47,.474,.083,base,stone,Math.PI/2,.785);
    }
    const balcony=top+.238;
    for(const s of sides){
      for(const h of [.223,.842]){
        box(x,balcony+h,z+s*2.356,8.114,.114,.131,red,wood);
        box(x+s*4.013,balcony+h,z,.137,.116,4.708,dark,wood);
      }
      for(let i=-4;i<=4;i++)put('stile',x+i,balcony+.497,z+s*2.356,.142,1.019,.131,dark,wood);
      for(let i=-2;i<=2;i++)box(x+s*4.016,balcony+.446,z+.88*i,.109,.901,.121,red,wood);
    }
    if(j!==2&&j!==0&&j!==4)continue;
    const eave=top+3.46;
    for(const s of sides)for(const d of sides){
      const a=x+s*2.836,b=z+d*1.741;
      put('pole',a,top+1.825,b,.298,3.239,.298,red,wood);
      for(const h of [.442,2.887,3.28])put('pole',a,top+h,b,.364,.127,.364,bronze,mat.gilt);
      put('plate',a,eave-.36,b,.629,.247,.537,dark,wood);
      put('plate',a,eave-.157,b,.935,.212,.719,red,wood);
    }
    put('plate',x,eave-.029,z,8.723,.305,5.79,dark,wood);
    for(const s of sides){
      box(x,eave-.22,z+s*2.163,7.819,.318,.261,red,wood);
      box(x+s*3.63,eave-.216,z,.362,.267,4.928,dark,wood);
    }
    if(j===2){
      yanwuSpire(work,'ywWestPeak',x,eave,z,4.823,3.519,6.326,[2.252,.225],.629,37);
      for(const s of sides){
        const a=x+4.005,b=z+s*2.605;
        put('shade',a,eave-.969,b,1.058,1.317,1.058,0xf7a46b,mat.lamp);
        put('pole',a,eave-.144,b,.064,.566,.064,bronze,mat.gilt);
        for(const t of sides){
          put('pole',a,eave-.969+t*.692,b,.589,.079,.589,bronze,mat.gilt);
        }
        put('pole',a,eave-1.737,b,.496,.121,.496,red,wood);
        work.tassel(a,eave-1.788,b,.235,.556,0xc45c33,.03);
      }
    }else{
      // Lower pavilions carry gentler roofs and leave the central peak clear.
      yanwuSpire(work,'ywEndPeak'+j,x,eave,z,4.622,3.302,2.212,[2.554,.121],.467,27);
    }
  }
}
