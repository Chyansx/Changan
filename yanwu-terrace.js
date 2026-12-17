// The return walls and stair stringers share the same top elevation.
// Local +Z points out into the court and the return extends behind it.
function yanwuPlinth(work,x,z,yaw,w,d,top,face=0xa98c71){
  const {mat}=work;
  const {lay}=courtBay(work,x,z,yaw);
  const {track}=yanwuPlan;
  const height=top-track,stone=mat.stoneHall;
  lay('box',0,(track+top-.237)*.5,-d*.5,w,height-.185,d,face,mat.curb);
  lay('box',0,top-.119,-d*.5,w+.008,.238,d+.072,0xe2c69f,stone);
  for(const [h,t,e,c,k=stone] of [[track+.221,.436,.307,0x765544],
    [track+.537,.208,.216,0x9f795e],[top-1.11,.291,.107,0x90725b],
    [top-.771,.421,.069,0x336863,mat.china],[top-.47,.159,.124,0xb98551,mat.gilt],
    [top-.277,.164,.204,0xddb98d]]){
    lay('box',0,h,.269*e,w-.021,t,e,c,k);
  }
  const spans=Math.max(1,Math.round(w/3.05));
  for(let i=0;i<=spans;i++){
    const u=(i/spans-.5)*(w-.286);
    lay('stile',u,track+.5*height-.096,.057,.266,height-.584,.193,0x907059,stone);
    lay('plate',u,top-.815,.132,.402,.854,.216,0xc3a17b,stone);
    lay('shield',u,top-.797,.246,.226,.261,.071,0x92603e,mat.gilt);
  }
}

function yanwuParapet(work,x,z,yaw,w,top){
  const {mat}=work;
  const {lay}=courtBay(work,x,z,yaw);
  const sand=0xe0c5a5,ochre=0xb88e6c,cap=0xae7342,stone=mat.stoneHall;
  const n=Math.max(1,Math.round(w/1.94)),span=(w-.239)/n;
  for(const h of [.181,.527,.771])lay('rail',0,top+h,0,w-.203,h>.7?.106:.084,.132,
    h>.5?sand:ochre,stone);
  for(let i=0;i<=n;i++){
    const u=(i-n*.5)*span;
    lay('stile',u,top+.444,0,.159,.909,.151,sand,stone);
    lay('plate',u,top+.126,0,.242,.262,.256,ochre,stone);
    lay('plate',u,top+.867,0,.202,.144,.209,ochre,stone);
    lay('pole',u,top+.959,0,.138,.074,.138,cap,mat.gilt);
    lay('bead',u,top+1.016,0,.104,.125,.104,0xd49d62,mat.gilt);
    if(i===n)continue;
    for(const dir of work.sides){
      lay('box',u+span*(.5+dir*.265),top+.352,0,.071,.326,.089,ochre,stone);
      lay('plate',u+span*(.5+dir*.05),top+.354,0,.232,.228,.076,ochre,stone,Math.PI/4);
    }
  }
}

function yanwuFlight(work,x,z){
  const {put,mat,box,sides}=work;
  const {track,terrace:y,stepWidth:w,stepCount:n,run}=yanwuPlan;
  const {hypot}=Math;
  const stone=mat.stoneHall,lime=0xd7b794,cream=0xe5c9a0,teal=0x40746b;
  const ramp=n*run,rise=(y-track)/n;
  for(let i=0;i<n;i++){
    const c=z+(i+.5)*run,top=y-i*rise;
    box(x,(track+top-.026)*.5,c,w,top-track-.026,run+.002,0xb28c69,stone);
    put('rail',x,top-.047,c+.01,w+.01,.095,run+.034,i%5?lime:cream,stone);
  }
  for(const d of sides){
    const u=x+d*(w*.5+.171),angle=Math.atan2(y-track,ramp);
    const length=hypot(ramp,y-track),centre=z+.5*ramp;
    put('plate',u,(track+y)*.5-.195,centre,.354,.572,length+.18,0x97795f,stone,0,0,angle);
    put('plate',u,(track+y)*.5+.107,centre,.462,.153,length+.254,cream,stone,0,0,angle);
    put('box',u,(track+y)*.5+.161,centre,.081,.069,length,teal,mat.china,0,0,angle);
    for(let i=0;i<=n;i+=10){
      const zz=z+i*run,t=y-i*rise;
      put('plate',u,t-.119,zz,.462,.826,.448,lime,stone);
      put('plate',u,t+.278,zz,.497,.126,.481,cream,stone);
      put('shield',u,t+.337,zz,.296,.203,.286,0x98683d,mat.gilt);
    }
  }
}

function yanwuTerrace(work){
  const {mat,put,box,sides}=work;
  const {track,terrace:y,apron:z,northStair:x,stepWidth:w,outer:east}=yanwuPlan;
  const {PI}=Math;
  const west=x-w*.5-.392;
  const span=east-west,mid=(east+west)*.5,depth=z-yanwuPlan.back+.316;
  const stone=mat.stoneHall,teal=0x40746b;
  yanwuPlinth(work,mid,z,0,span,depth,y);
  yanwuFlight(work,x,z);
  // The drum feet sit in a shallow recess in the platform, leaving the
  // coloured fascia one course below the surface on which the visitor walks.
  for(const [i,[u,,v]] of yanwuDrumStands.slice(3).entries()){
    put('plate',u,y-.089,v,3.535,.192,2.954,i?0x9e542d:0x36605b,mat.china);
    box(u,y-.772,z+.145,3.314,1.467,.357,0x8c6b58,stone);
    put('plate',u,y-.582,z+.241,3.642,.996,.295,teal,mat.china);
    put('plate',u,y-.598,z+.391,3.046,.661,.084,0xdab183,stone);
    for(const dx of sides){
      put('stile',u+dx*1.517,(y+track)*.5-.134,z+.147,.232,y-track-.292,.382,0x87644a,stone);
      put('plate',u+dx*1.508,y-1.267,z+.196,.297,.562,.338,0x477560,mat.china);
    }
  }
  // Keep the head of the north flight clear of the first rail post.
  for(const [a,b] of [[x+w*.5+.504,-6.432],[-6.381,4.841],[4.897,8.398],[8.46,15.151]]){
    yanwuParapet(work,(a+b)*.5,z-.138,0,b-a,y);
  }
  yanwuParapet(work,west+.181,z-.5*depth,-PI*.5,depth-.61,y);
}
