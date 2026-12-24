// The court painting shows the view from the gallery. The return stair
// behind its eastern wall is a new connection, outside that sight line.
function yanwuGallery(work){
  const {mat,sides,box,put,beam}=work;
  const {lodge,access}=yanwuPlan;
  const {at,lay}=courtBay(work,lodge.x,lodge.z,lodge.yaw);
  const stairs=yanwuFlights();
  const {a,b,lanes:[front,rear]}=access;
  const start=stairs[0].y,finish=stairs.at(-1).top;
  const inner=a-1.18,outer=b+1.18,middle=(a+b)*.5,depth=(front+rear)*.5;
  const {lacquer:wood,gilt,stoneHall:stone}=mat;
  const oak=0x6d3221,walnut=0x46251e,red=0x8b402b,lac=0x743222,teal=0x264645,
    pale=0xc0a281,metal=0xb68a4e,bronze=0x895d32,iron=0x483e35,lime=0xc9a787;
  const plank=(u,y,d,w,h,t,c,k=wood,r)=>lay('box',u,y,d,w,h,t,c,k,r);
  const sill=(u,y,d,w,h,t,c,k=wood,r)=>lay('rail',u,y,d,w,h,t,c,k,r);
  const post=(u,y,d,w,h,t,c,k=wood)=>lay('stile',u,y,d,w,h,t,c,k);
  const cross=(u,y,d,U,Y,D,w,c,k=wood)=>beam(...at(u,y,d),...at(U,Y,D),w,c,k);
  function lamp(u,y,d){
    lay('pole',u,y,d,.283,.428,.283,0xf6cd85,mat.lamp);
    for(const sign of sides){
      lay('cap',u,y+sign*.239,d,.341,.076,.341,walnut,wood);
      lay('pole',u,y+sign*.202,d,.302,.024,.302,metal,gilt);
    }
    for(let j=0;j<6;j++){
      const t=Math.PI*j/3;
      plank(u+.14*Math.sin(t),y,d+.14*Math.cos(t),.013,.41,.013,iron,mat.steel);
    }
    lay('pin',u,y+.388,d,.026,.25,.026,bronze,gilt);
    lay('bead',u,y-.307,d,.079,.081,.079,metal,gilt);
  }
  function landing(u,y){
    plank(u,y-.169,depth,1.18,.254,2.961,walnut);
    for(let k=0;k<5;k++)plank(u+(k-2)*.236,y-.023,depth,.233,.046,2.871,
      k%2?0x976240:0x895334,mat.woodEnd);
    for(const s of sides){
      sill(u,y-.175,depth+s*1.3,1.195,.214,.165,red);
      plank(u,y-.278,depth+s*1.3,1.194,.016,.184,metal,gilt);
    }
  }
  landing(b+.59,start);
  for(const [i,f] of stairs.entries()){
    const {first,last,sign,d,rise,tread,y,top,steps,length}=f;
    const direction=Math.atan2((top-y)*sign,length);
    const span=Math.hypot(length,top-y);
    landing(last+sign*.59,top);
    for(let j=0;j<steps;j++){
      const u=first+sign*(j+.5)*tread,h=y+rise*(j+1);
      plank(u,h-.5*rise,d,tread+.001,rise,1.326,j%2?oak:lac);
      plank(u,h-.024,d,tread+.017,.048,1.344,j%3?0x925836:0x825033,mat.woodEnd);
      plank(u-sign*(tread*.5+.009),h-.035,d,.016,.026,1.289,bronze,gilt);
    }
    for(const s of sides){
      const v=d+s*.629;
      for(const [h,t,w,c,k]of [[-.154,.238,.127,walnut,wood],[.176,.086,.064,oak,wood],
        [.896,.103,.093,red,wood],[.83,.021,.081,metal,gilt]])
        sill(middle,(y+top)*.5+h,v,span+.05,t,w,c,k,direction);
      for(let j=0;j<=steps;j+=3){
        const u=first+sign*tread*j,h=y+rise*j;
        post(u,h+.404,v,.088,.975,.09,red);
        if(j&&j<steps)continue;
        lay('plate',u,h+.948,v,.132,.071,.13,metal,gilt);
        lay('cap',u,h+1.012,v,.113,.082,.113,teal,mat.glaze);
      }
    }
    // There is a half-landing at every change of direction, with
    // enough headroom for a person passing below the next pair of runs.
    const edge=last+sign*1.176;
    sill(last+sign*.575,top-.38,depth,1.184,.182,.212,oak);
    if(i<stairs.length-1){
      plank(edge,top+1.69,depth,.151,3.405,2.989,lime,mat.plaster);
      plank(edge-sign*.094,top+1.994,depth,.062,1.4,1.928,0xc99963,mat.window);
      for(let k=-5;k<=5;k++)plank(edge-sign*.147,top+1.994,depth+k*.194,.056,1.452,.029,walnut);
      for(const h of [1.287,1.621,2.371,2.689])
        plank(edge-sign*.164,top+h,depth,.062,.052,2.017,red);
      for(const h of [.27,1.106,2.851,3.307])plank(edge-sign*.061,top+h,depth,.184,.145,2.886,lac);
      lamp(edge-sign*.29,top+2.765,depth);
    }
  }
  // Exterior screens admit raking light from the court. Leave a bay
  // open to enter the bottom flight and another onto the high walk.
  const roof=finish+3.24;
  for(const u of [inner,a,b,outer]){
    for(const v of [depth-1.504,depth+1.504]){
      post(u,(roof+start)*.5,v,.197,roof-start,.2,red);
      lay('plate',u,start+.177,v,.319,.41,.329,pale,stone);
      for(let j=0;j<5;j++){
        const h=start+j*(finish-start)/4;
        plank(u,h+.176,v,.216,.041,.211,metal,gilt);
        plank(u,h+3.018,v,.303,.192,.355,walnut);
      }
    }
  }
  for(const s of sides){
    const v=depth+s*1.498;
    for(let i=0;i<5;i++){
      const y=start+(finish-start)*i/4,h=i===4?3.17:(finish-start)/4;
      const right=s>0&&i===4?6.528:outer;
      const w=right-inner,u=(right+inner)*.5;
      sill(u,y+.036,v,w,.273,.144,walnut);
      plank(u,y+.47,v,w,.573,.117,teal);
      sill(u,y+.773,v,w,.093,.163,red);
      sill(u,y+h-.332,v,w,.403,.218,oak);
      plank(u,y+h-.529,v,w,.029,.239,metal,gilt);
      const n=Math.round(w/.355);
      for(let j=1;j<n;j++){
        const p=inner+j*w/n;
        if(j%3===0)plank(p,y+h*.5+.129,v,.087,h-1.264,.101,red);
        else plank(p,y+h*.5+.129,v,.044,h-1.297,.063,walnut);
      }
      for(const H of [1.146,h-1.056])plank(u,y+H,v,w,.062,.089,oak);
    }
  }
  for(const u of [inner,outer]){
    const right=u===outer;
    const low=right?start+2.67:start;
    const high=right?roof:start+2.2;
    if(!right)plank(u,(high+low)*.5,depth,.151,high-low,2.98,lime,mat.plaster);
    else plank(u,start+1.34,rear,.178,2.696,1.43,red);
    for(let k=0;k<5;k++){
      const y=low+k*(finish-start)/4,limit=Math.min(roof,y+1.042);
      if(limit>y)plank(u,(y+limit)*.5,depth,.188,limit-y,2.967,oak);
    }
    if(right)plank(u,finish+1.617,depth,.17,3.234,2.995,teal);
  }
  plank(middle,roof,depth,outer-inner+.403,.299,3.615,walnut);
  const [cx,,cz]=at(middle,roof,depth);
  yanwuHip(work,cx,roof+.229,cz,6.961,4.274,1.397,true,lodge.yaw);

  // The projecting walk is supported from both ends. No post or stair
  // reaches the pavement in the east-west through street below.
  const lip=5.217,innerEdge=6.598,join=3.27,run=-2.583;
  function deck(a,b,l,r){
    const u=(a+b)*.5,d=(l+r)*.5;
    plank(u,finish-.235,d,b-a,.379,r-l,walnut);
    const n=Math.ceil((r-l)/.326),w=(r-l)/n;
    for(let j=0;j<n;j++)plank(u,finish-.024,l+w*(j+.5),b-a,.048,w-.003,
      j%2?0x935934:0x83502c,mat.woodEnd);
    for(const v of [l+.071,r-.071])sill(u,finish-.234,v,b-a,.224,.156,red);
  }
  deck(innerEdge,outer,run,lip);
  deck(4.436,innerEdge,join,lip);
  function parapet(u,v,U,V,n){
    const w=U-u,d=V-v;
    for(let j=0;j<=n;j++){
      const x=u+w*j/n,z=v+d*j/n;
      post(x,finish+.528,z,.119,1.071,.119,red);
      lay('plate',x,finish+1.033,z,.168,.067,.162,metal,gilt);
      lay('bead',x,finish+1.117,z,.104,.124,.104,bronze,gilt);
      if(!j)continue;
      for(const h of [.146,.584,.951])
        cross(x-w/n,finish+h,z-d/n,x,finish+h,z,.088,h===.584?teal:oak);
      for(let k=1;k<5;k++)plank(x-k*w/n/5,finish+.361,z-k*d/n/5,.042,.439,.042,red);
    }
  }
  parapet(outer-.058,run,outer-.058,lip-.061,6);
  parapet(4.49,lip-.061,outer-.058,lip-.061,3);
  parapet(innerEdge+.059,run,innerEdge+.059,join+.07,4);
  parapet(4.533,join+.07,innerEdge+.059,join+.07,2);
  for(const u of [innerEdge+.15,outer-.135]){
    for(const d of [-2.13,.99,4.976]){
      post(u,finish+1.58,d,.149,3.182,.143,red);
      for(const h of [.22,2.07,2.682])plank(u,finish+h,d,.165,.071,.16,bronze,gilt);
      cross(u,finish+2.311,d,u,finish+2.964,d-.461,.082,red);
      plank(u,finish+2.957,d,.323,.174,.75,walnut);
    }
    plank(u,finish+3.137,1.28,.181,.217,8.223,oak);
    // A closed cantilever with a diagonal brace back to the stair.
    cross(u,finish-1.104,-2.01,u,finish-.424,1.536,.197,red);
    cross(u,finish-1.098,1.251,u,finish-.424,4.806,.194,walnut);
    for(const d of [-2.01,1.251,4.789])
      post(u,finish-.774,d,.18,.707,.163,red);
    plank(u,finish-.482,1.273,.239,.192,8.198,teal);
    plank(u,finish-1.107,1.273,.219,.186,8.194,oak);
    plank(u,finish-1.164,1.273,.239,.032,8.213,metal,gilt);
  }
  lamp(8.187,finish+2.447,.875);
  plank(7.536,finish+3.28,1.362,2.619,.131,8.246,walnut);
  for(let i=-6;i<=6;i++){
    const d=1.374+.643*i;
    sill(7.543,finish+3.192,d,2.647,.109,.117,red);
  }
  // Grey-green overlapping tiles keep the roof low beside the main box.
  for(const s of sides){
    plank(7.543+s*.647,finish+3.501,1.362,1.369,.128,8.339,0x34504d,mat.glaze,-s*.247);
    for(let i=0;i<5;i++)
      plank(7.543+s*(.07+.293*i),finish+3.716-.074*i,1.376,.066,.062,8.36,0x405d55,mat.glaze,-s*.247);
  }
  // The deep return ends at a real street facade below the overhang.
  // This closes the exposed ends of its masonry and the upper joists.
  const bays=9,left=-12.424,right=11.095,width=right-left,mid=(left+right)*.5,bay=width/bays;
  const plinth=-1.794;
  box(mid,6.518,47.803,width,16.624,.237,0x927362,mat.curb);
  box(right-.092,6.518,46.837,.185,16.624,2.157,0x957360,mat.curb);
  // The base of each timber sits on stone, clear of the drainage course.
  for(const [h,t,c] of [[-1.578,.43,0x644c42],[-1.251,.249,0xae8768],[-1.088,.083,0x785341],
    [1.995,.262,0x87654e],[2.193,.102,pale],[2.39,.281,teal],[2.593,.101,metal]]){
    box(mid,h,47.927,width+.016,t,.109,c,c===metal?gilt:stone);
    box(right+.002,h,46.85,.115,t,2.16,c,c===metal?gilt:stone);
  }
  for(const d of [45.879,47.687])put('stile',right,6.54,d,.235,16.65,.243,red,wood);
  for(const h of [2.917,6.287,9.592,13.27,14.539]){
    box(mid,h,47.881,width+.274,.265,.212,walnut,wood);
    box(mid,h-.127,47.978,width+.286,.047,.032,metal,gilt);
    box(right+.036,h,46.847,.162,.257,2.18,oak,wood);
  }
  for(let j=0;j<=bays;j++){
    const x=left+j*bay;
    put('stile',x,6.806,47.902,.218,15.664,.187,red,wood);
    box(x,(plinth-.74)*.5,47.893,.347,-.74-plinth,.208,0x927660,stone);
    for(const h of [-.858,-.721,1.769,2.664,13.631])
      box(x,h,47.907,.292,.073,.182,h<-.8?pale:bronze,h<-.8?stone:gilt);
    if(j===bays)continue;
    const c=x+bay*.5;
    box(c,.47,47.93,bay-.31,2.335,.039,0xb59172,mat.plaster);
    for(const k of sides){
      box(c+k*(bay*.5-.212),.47,47.96,.062,2.236,.06,0x694037,wood);
      box(c,.47+k*1.108,47.96,bay-.372,.062,.061,oak,wood);
      box(c,.47+k*.993,47.972,bay-.553,.028,.028,bronze,gilt);
      box(c+k*(bay*.5-.281),.47,47.972,.028,1.979,.029,bronze,gilt);
    }
    box(c,1.43,47.971,.459,.041,.052,walnut,wood);
    put('shield',c,1.193,47.972,.254,.302,.046,metal,gilt);
    for(const h of [2.869,6.222,9.525]){
      box(c,h+1.542,47.946,bay-.298,2.646,.049,walnut,wood);
      for(const s of sides){
        box(c+s*.572,h+1.636,47.972,1.003,1.841,.026,j%3?0xc09871:0x5b4132,mat.window);
        for(let k=-2;k<=2;k++)box(c+s*.572+k*.17,h+1.642,47.99,.031,1.879,.018,oak,wood);
      }
      for(const t of [.881,1.213,2.316])
        box(c,h+t,47.987,bay-.307,.062,.019,red,wood);
    }
    box(c,13.883,47.933,bay-.289,.609,.091,teal,wood);
    for(let i=-3;i<=3;i++)
      box(c+i*.293,13.88,47.982,.129,.449,.03,oak,wood);
  }
  const top=14.996;
  box(mid,top,47.673,width+.366,.336,1.471,walnut,wood);
  box(mid,top+.077,48.231,width+.451,.16,.413,teal,mat.glaze);
  box(mid,top-.117,48.41,width+.406,.041,.067,metal,gilt);
  for(let i=-2;i<=2;i++){
    const x=3.073+i*2.229,tip=51.319+i*.909;
    beam(x,15.009,47.667,x,15.596,tip,.225,red,wood);
    box(x,15.383,(tip+47.25)*.5,.341,.298,tip-46.778,walnut,wood);
    box(x,15.411,tip+.086,.372,.175,.251,bronze,gilt);
  }
}
