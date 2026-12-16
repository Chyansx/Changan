// The stone behind the wheel recedes farther than the two painted bays.
// The end wall behind the viewer is a reconstruction of the unseen return.
function councilWall(work,f){
  const {put,turned,patch,mat,sides,joinery}=work;
  const {wall,back,front,bench,entry}=councilPlan;
  const {gilt,steel,lacquer,china,stoneHall,plaster}=mat;
  const {piece,column,corbel,lamp,pine,oak,ink,brass,iron,honey,green}=f;
  const {PI,sin,cos,abs}=Math;
  const edge=0xb1814d,marble=0xa38b64,sand=0xc9ac74,schist=0x655040,slate=0x41554b;
  const width=2*wall+.382,high=14.552;
  const block=(...args)=>put('box',...args);
  const rib=(...args)=>put('stile',...args);
  block(0,high*.5,back-.198,width,high,.401,0x68503b,plaster);
  block(0,high*.5,front+.201,width,high,.423,0x614031,lacquer);
  const rear=-14.286;
  for(const s of sides){
    block(s*(wall+.162),high*.5,(back+bench)/2,.34,high,bench-back+.09,0x71563d,plaster);
    for(let j=0;j<3;j++){
      const u=1.77-.244*j,c=j===1?marble:schist;
      rib(s*u,8.428,rear+.148*j,.366,11.733,1.066,c,stoneHall);
      rib(s*(u-.065),8.428,rear+.523+.148*j,.072,11.773,.073,brass,gilt);
    }
    const X=s*.569;
    block(X,8.41,rear-.164,1.127,11.872,.453,0x664931,lacquer);
    for(const a of sides){
      rib(X+.443*a,8.137,rear+.121,.144,9.981,.216,oak,lacquer);
      rib(X+.413*a,8.149,rear+.231,.048,9.933,.027,edge,gilt);
    }
    for(const y of [3.537,5.167,9.229,12.969]){
      joinery(X,y,rear+.127,.991,.135,.162,0x724632,lacquer);
      joinery(X,y-.049,rear+.221,.873,.057,.029,brass,gilt);
    }
    put('plate',s*.239,5.897,rear+.107,.105,.966,.251,brass,gilt);
    put('shield',s*.239,5.368,rear+.19,.213,.247,.186,brass,gilt);
    for(const [u,v,t,b,col] of [[2.162,-13.332,.615,2.755,marble],
      [2.673,-13.962,.311,1.466,sand],[5.997,-13.291,.585,2.632,schist],
      [6.437,-13.536,.513,2.263,marble],[6.931,-13.798,.638,1.719,schist],
      [7.477,-14.009,.587,1.311,marble],[8.013,-14.128,.591,1.14,schist]]){
      rib(s*u,8.378,v,t,12.162,b,col,stoneHall);
      rib(s*(u-.145),8.062,v+.486*b,.086,11.138,.082,0xc59754,gilt);
      for(const [h,w,k]of [[3.345,.33,.1],[9.108,.41,.126],[9.676,.118,.19],[12.427,.359,.109]]){
        put('plate',s*u,h,v,t+k,w,b+.148,h===9.676?brass:schist,h===9.676?gilt:stoneHall);
      }
    }
  }
  for(const y of [3.356,12.941,13.67,14.419]){
    const w=y<4?4.872:width;
    joinery(0,y,-13.861,w,.376,1.664,0x513a2a,lacquer);
    joinery(0,y-.142,-13.027,w,.062,.066,brass,gilt);
  }
  // Deep, open return-fret work, assembled from short beams on top of
  // the pierced stiles. The gaps show the older murals in the next bay.
  function fret(x,z,yaw,s,scale){
    const {block,part}=piece(x,2.47,z,yaw,scale);
    for(const [x,y,w,h] of [[-1.043,5.56,.318,11.293],[1.043,5.56,.318,11.293],
      [0,.513,2.217,.293],[0,3.04,2.21,.282],[0,4.839,2.309,.288],
      [0,6.93,2.298,.324],[0,9.376,2.298,.366],[0,10.675,2.298,.317],
      [-.362,3.951,.292,1.681],[.387,5.972,.247,2.039],
      [-.276,7.496,.265,1.151],[.144,8.065,1.044,.276],
      [.678,8.346,.237,.832],[.471,8.777,.647,.222],
      [-.576,5.735,.831,.293],[-.2,5.394,.239,.851],[-.457,4.32,1.024,.242]]){
      block(s*x,y,0,w,h,.315,schist,stoneHall);
      if(h>3){
        block(s*x,y,.159,.127,h,.066,ink);
        block(s*x,y,.193,.025,h,.011,brass,gilt);
      }
    }
    for(const y of [3.058,4.823,6.91,9.395,10.667]){
      for(const a of sides){
        part('plate',1.039*a,y,.163,.411,.411,.083,0x705331,steel,0,PI/4);
        part('plate',1.039*a,y,.22,.233,.233,.05,brass,gilt,0,PI/4);
        part('shield',1.039*a,y,.266,.157,.169,.053,green,china);
      }
    }
    for(const a of sides){
      for(const y of [2.07,6.836,10.561])block(a*1.05,y,-1.264,.179,.232,2.562,ink);
    }
  }
  // The outer strips sit proud of the painted plaster.
  function mural(x,y,z,w,h,a=0){
    const {block,part}=piece(x,y,z,a);
    block(0,0,-.148,w+.153,h+.199,.29,0x845f3b,plaster);
    part('panel',0,0,.006,w,h,1,0xcdab79,mat.paint);
    for(const s of sides){
      block(.5*w*s,0,.009,.09,h+.166,.142,ink);
      block(.5*w*s,0,.092,.038,h+.017,.024,brass,gilt);
      block(0,.5*h*s,.021,w,.088,.179,oak);
    }
  }
  turned('tribunePad',[[0,-.078],[.954,-.071],[.992,-.012],[.948,.026],
    [.836,.043],[.818,.021],[.771,.019],[.707,.075],[0,.075]],56);
  turned('tribuneBezel',[[.685,.019],[.782,.012],[.801,.036],[.767,.099],
    [.721,.103],[.686,.057],[.685,.019]],56);
  // The inner leaves spiral around the pivot, with a separate raised
  // stripe bending back into each volute.
  const spiral=(u,v,d)=>{
    const r=.58-.397*u+.111*u*u;
    const a=3.22-5.93*u;
    const k=.093+.21*u;
    const x=.366+r*cos(a),y=.095+r*sin(a);
    const w=sin(PI*(.003+.993*u))**.483*k;
    return [x+w*v*cos(a),y+w*v*sin(a),.116+d,u,(v+1)/2];
  };
  patch('tribuneScroll',36,6,(u,v)=>spiral(u,2*v-1,.072*sin(PI*v)));
  patch('tribuneLip',36,2,(u,v)=>spiral(u,.163*v-.806,.033+.048*v));
  const pitch=u=>.486/(1+6.458*(u-.5)**2*4)+.115*abs(2*u-1)**9;
  patch('tribuneEave',38,6,(u,v)=>{
    const [h,z]=[[-.344,-2.029],[-.344,.304],[-.211,.452],[-.141,.376],
      [-.093,.368],[.034,-.113],[.133,-2.029]][Math.round(v*6)];
    return [(u-.5)*3.874,pitch(u)+h,z,u,v];
  });
  patch('tribuneGold',38,2,(u,v)=>[(u-.5)*3.878,pitch(u)-.295+.105*v,.344+.132*v,u,v]);
  function altar(side){
    const x=4.107*side,z=-11.839;
    const {part,block}=piece(x,0,z);
    const fore=.432;
    block(.297*side,4.531,-.82,1.584,4.178,1.594,ink);
    block(.269*side,4.547,-.143,1.675,4.152,.806,oak);
    block(.012*side,5.064,.115,2.636,2.94,.532,0x765032);
    part('panel',0,4.962,.387,2.537,2.811,1,0xbca571,mat.scroll);
    for(const k of sides){
      block(k*1.177,5.013,.362,.227,2.797,.252,pine);
      block(k*1.11,5.014,.484,.041,2.853,.04,brass,gilt);
      part('shield',1.172*k,3.598,.397,.321,.542,.293,brass,gilt);
      corbel(x+k*1.023,5.701,z+.137,0,.867);
    }
    for(const [v,h,w,d,c,m] of [[2.608,.289,1.743,1.107,0x765744,stoneHall],
      [2.803,.112,1.652,1.052,brass,gilt],[3.413,.206,2.757,.852,mossColor,china],
      [3.526,.068,2.887,.932,edge,gilt],[6.434,.27,3.379,1.147,pine,lacquer],
      [6.605,.067,3.626,1.259,brass,gilt]]){
      block(v<3?.27*side:0,v,-.129,w,h,d,c,m);
    }
    part('tribunePad',0,4.738,fore,1.18,1,1.18,0x9a9a60,china,0,0,PI/2);
    part('tribuneBezel',0,4.738,fore+.041,1.296,1.683,1.296,edge,gilt,0,0,PI/2);
    part('shaft',0,4.738,fore+.103,1.799,.1,1.799,0x6a5241,steel,0,0,PI/2);
    for(let j=0;j<3;j++){
      const a=2.094395*j+side*.441;
      part('tribuneScroll',0,4.738,fore+.062,.931,.931,1,j===1?mossColor:0x977739,china,0,a);
      part('tribuneLip',0,4.738,fore+.065,.931,.931,1,honey,gilt,0,a);
      const u=cos(a+.045)*1.015,v=sin(a+.045)*1.015;
      part('pole',u,4.738+v,fore+.127,.316,.133,.316,brass,gilt,0,0,PI/2);
      part('pole',u,4.738+v,fore+.201,.233,.028,.233,slate,steel,0,0,PI/2);
      part('bead',u,4.738+v,fore+.239,.136,.126,.077,sand,gilt);
    }
    part('orb',0,4.738,fore+.13,.338,.338,.262,mossColor,china);
    part('tribuneEave',0,6.733,.463,1,1,1,0x50402c,lacquer);
    part('tribuneGold',0,6.733,.463,1,1,1,edge,gilt);
    for(let i=0;i<25;i++){
      const u=(i+.5)/25;
      block(3.82*(u-.5),6.383+pitch(u),.731,.089,.099,.151,0xb88c4e,gilt);
      block(3.82*(u-.5),6.34+pitch(u),.52,.113,.126,.412,oak);
    }
  }
  const mossColor=0x586542;
  for(const s of sides){
    const a=-s*PI*.5;
    mural(s*4.262,9.674,-12.572,3.203,6.126);
    mural(s*9.196,8.255,-14.418,2.819,7.836);
    mural(s*10.673,7.912,-11.312,5.569,8.487,a);
    // Carved frame spanning the end of the window gallery.
    fret(s*9.563,-9.017,.293*s,s,.942);
    fret(s*7.426,-11.88,0,-s,.889);
    for(const u of [3.432,4.923])block(s*u,8.25,-13.697,.281,9.466,1.969,schist,stoneHall);
    for(const u of [8.779,10.362]){
      column(s*u,-9.728,2.471,13.682,1.228);
      corbel(s*u,12.769,-9.728,0,1.161);
    }
    for(const h of [3.455,12.341,13.945])joinery(s*5.921,h,-12.347,9.916,.287,1.19,oak,lacquer);
    joinery(s*9.264,13.848,-10.881,6.656,.914,3.157,ink,lacquer,PI/2);
    altar(s);
    lamp(s*7.654,2.471,-11.784,1.658);
  }

  // Four leaves of the entrance door, with an unbroken walk in front
  // of them and a narrow light above the old wood and iron transom.
  const entryPlane=front-.208;
  for(const s of sides){
    const x=s*5.998;
    mural(x,4.029,front-.274,4.195,4.213,PI);
    mural(x,9.986,front-.25,4.281,5.408,PI);
    for(const u of [3.253,8.716,10.279]){
      column(u*s,front-.471,entry,13.67,1.064);
      for(const h of [5.731,12.723])corbel(u*s,h,front-.471,PI,1.088);
    }
    for(const u of [1.683,4.083,6.643,8.971]){
      rib(u*s,9.727,front-.593,.169,6.558,.411,pine,lacquer);
      rib(u*s,9.731,front-.805,.055,6.576,.042,brass,gilt);
    }
    for(const y of [4.023,10.05])block(s*9.572,y,entryPlane,2.673,5.715,.318,oak,lacquer);
    fret(s*9.523,front-.897,PI,s,.839);
    for(const u of [1.524,2.923]){
      lamp(u*s,entry,front-.829,1.428);
    }
    const {part,block:leaf}=piece(s*1.515,entry,entryPlane,PI);
    for(const j of [-1,1]){
      const u=j*.748;
      leaf(u,2.432,0,1.487,4.786,.294,0x70392a);
      for(const v of [.23,1.044,3.63,4.591]){
        leaf(u,v,.162,1.471,.148,.118,ink);
        leaf(u,v-.047,.221,1.423,.021,.028,brass,gilt);
      }
      for(const t of sides){
        leaf(u+.634*t,2.43,.122,.152,4.732,.166,pine);
        leaf(u+.592*t,2.433,.216,.02,4.651,.02,brass,gilt);
      }
      for(let i=0;i<5;i++){
        leaf(u+(i-2)*.203,4.117,.161,.037,.89,.062,green);
        for(let k=0;k<4;k++){
          const X=u+(k-1.5)*.243,Y=1.389+i*.468;
          part('bead',X,Y,.162,.068,.072,.052,brass,gilt);
        }
      }
    }
    part('plate',1.114*s,1.688,.17,.418,.447,.095,iron,steel,0,PI/4);
    part('orb',1.114*s,1.671,.221,.188,.179,.132,brass,gilt);
    part('ring',1.114*s,1.49,.264,.387,.389,2.103,honey,gilt);
    part('panel',0,8.207,.01,2.901,5.547,1,0xa48457,mat.shutter);
  }
  for(const [y,h,d,c,m]of [[1.679,.138,.967,marble,stoneHall],[6.446,.356,1.272,oak,lacquer],
    [6.667,.088,1.632,brass,gilt],[6.963,.577,1.515,pine,lacquer],
    [12.874,.327,1.2,ink,lacquer],[13.291,.577,1.412,oak,lacquer],[14.089,.911,1.825,ink,lacquer]]){
    joinery(0,y,entryPlane,width,h,d,c,m);
  }
}
