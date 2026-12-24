// The flying galleries and successive eaves are visible in the distant
// view only. Upper rooms are closed shells. The lower nave and light well
// remain independent of this part of the survey.
function taijiCrown(work){
  const {put,box,mat:m,sides}=work,b=taijiPaint;
  const {PI,round,abs,min,max}=Math;
  const slate=0x2e3c4a,glass=0x73838a;
  // A short, upturned end is seated on a much longer, shallow sweep.
  // Tile, lining and drip edge all sample the same compound curvature.
  const finial=courtCasting(work,'tjRidgeCloud');
  finial.leaf([[-1.21,-.046,0,.182,.198],[-.437,.202,0,.543,.567],
    [.063,.814,0,.478,.468],[.164,1.668,0,.309,.292],[.921,2.343,0,.034,.058]],
    b.ochre,m.burnished,[[.37,.099,b.wire],[-.761,.066,b.leaf]],4);
  finial.leaf([[-1.36,.038,.048,.094,.186],[-.945,.351,.037,.284,.378],
    [-.524,1.263,.029,.166,.204],[-.892,1.837,0,.029,.043]],
    b.leaf,m.gilt,[],4);
  const roof=(id,x,y,z,w,d,rise,lift,grade=0)=>{
    const ridge=max(w*.36,w-.612*d),l=min(22.18,.297*w),q=min(21.742,.483*d);
    const abut=(X,Z)=>lift*.829*max(0,1-(w*.5-abs(X))/l)**2.213*
      max(0,1-(d*.5-abs(Z))/q)**1.736;
    xuanduRoof(work,'Taiji'+id,x,y,z,0,w,d,rise,lift*.171,
      {grade,colour:slate,trim:b.brass,ridge,abut,rimSegments:56});
    const h=y+rise,t=min(1.254,.152*rise);
    put('rail',x,h-.237,z,ridge+.533,.713,1.138,b.ink,m.ebony);
    put('rail',x,h+.103,z,ridge+.713,.321,1.264,b.ochre,m.burnished);
    for(const s of sides){
      finial.finish(x+s*ridge*.5,h+.094,z,s===1?0:PI,t);
      put('plate',x+s*(ridge*.5-.397),h+.109,z,2.037*t,.746*t,1.839*t,b.brass,m.bronze);
    }
  };
  // The light well rises through the north edge of both the ceiling
  // deck and the room above. Return the deck on either side of its lining.
  const well=taijiPlan.lantern;
  function aroundWell(z,w,d,bottom,top,tint,finish){
    const back=z-d*.5,front=z+d*.5,edge=well.edge;
    const half=well.width*.5+.19,span=w*.5-half;
    const y=(top+bottom)*.5,h=top-bottom;
    box(0,y,(edge+front)*.5,w,h,front-edge,tint,finish);
    for(const s of sides)box(s*(half+span*.5),y,(back+edge)*.5,span,h,edge-back,tint,finish);
  }
  function storey(x,z,base,top,w,d,pitch,wood,window,overWell=false){
    const gallery=base<1,upper=base>36;
    const deck=overWell?well.soffit:base;
    if(overWell)aroundWell(z,w,d,base,deck,wood,m.lacquer);
    box(x,(top+deck)*.5,z,w,top-deck,d,wood,m.lacquer);
    for(let i=0;i<4;i++){
      const sill=i===2?deck:base,h=top-sill,mid=sill+h*.5;
      const W=i%2?d:w,D=(i%2?w:d)*.5;
      const n=round(W/pitch),span=W/n;
      const {lay}=courtBay(work,x,z,i*PI/2);
      const high=top-.87,low=sill+h*.236;
      lay('box',0,(low+high)*.5,D+.064,W-.283,high-low,.228,window,m.skyWall);
      lay('box',0,high+.11,D+.293,W+.41,.942,.896,b.umber,m.ebony);
      lay('box',0,high-.453,D+.252,W,.306,.601,b.ochre,m.bronze);
      lay('box',0,low-.187,D+.12,W+.428,.438,.68,b.ink,m.ebony);
      lay('box',0,low-.417,D+.18,W+.354,.156,.814,b.brass,m.bronze);
      lay('box',0,low+.976,D+.217,W,.216,.147,b.umber,m.sandal);
      lay('box',0,high-1.341,D+.229,W,.288,.217,b.umber,m.ebony);
      lay('box',0,sill+.437,D+.296,W+.861,.386,1.025,b.ink,m.iron);
      lay('box',0,sill+.728,D+.281,W+.791,.141,.87,b.ochre,m.burnished);
      // Successive purlins project beyond the head of the window.
      // The brackets below carry the weight back to the pier, leaving
      // a dark reveal between window paper and eaves.
      lay('box',0,top-.248,D+1.714,W+3.821,.614,2.417,b.umber,m.oak);
      lay('box',0,top-.371,D+2.887,W+5.441,.217,.371,b.pine,m.polychrome);
      lay('box',0,top-.228,D+3.084,W+5.912,.149,.283,b.brass,m.bronze);
      for(let j=0;j<n;j++){
        const u=(j-n*.5)*span;
        const wide=gallery?1.203:upper?.932:.849;
        lay('box',u,mid,D+.183,wide,h,.784,wood,m.oak);
        lay('box',u,low+.079,D+.227,wide+.298,.499,1.031,b.ink,m.iron);
        lay('box',u,low+.319,D+.268,wide+.225,.148,1.048,b.brass,m.bronze);
        lay('box',u,top-1.916,D+.451,wide+.139,.511,1.284,b.ochre,m.bronze);
        lay('box',u,top-1.437,D+.673,1.313,.623,1.913,b.oxide,m.polychrome);
        lay('box',u,top-1.044,D+1.217,3.184,.451,1.584,b.ink,m.ebony);
        lay('box',u,top-.764,D+1.917,1.027,.416,2.657,b.oxide,m.oak);
        lay('box',u,top-.765,D+3.194,1.132,.388,.316,b.brass,m.burnished);
        for(const t of [.265,.5,.735]){
          const center=t===.5;
          lay('box',u+span*t,(low+high)/2,D+.208,center?.329:.129,high-low,.117,b.umber,m.ebony);
        }
        for(const t of [-1,1]){
          lay('box',u+t*1.113,top-.68,D+1.817,.597,.393,1.836,b.oxide,m.sandal);
          lay('box',u+t*.654,top-1.487,D+1.112,.471,1.079,.631,b.oxide,m.lacquer,-t*.707);
        }
      }
    }
  }
  // The side aisle has its own pitch, low enough to keep the upper strip
  // of windows free. A taller weather hood encloses the end of the nave.
  for(const s of sides){
    const x=s*22.11;
    box(x,16.367,14.54,18.483,2.751,53.561,b.oxide,m.lacquer);
    box(x,17.963,14.54,19.372,.54,54.017,b.ink,m.ebony);
    xuanduRoof(work,'TaijiAisle',x,18.47,14.842,PI/2,60.911,23.475,3.994,1.95,
      {grade:0,colour:slate,trim:b.brass});
    box(s*13.438,19.926,13.021,.651,8.926,59.86,b.red,m.lacquer);
    for(let j=0;j<=4;j++){
      const z=taijiPlan.rows[j];
      put('box',s*30.05,16.174,z,1.26,2.596,1.032,b.red,m.lacquer);
      put('box',s*30.707,17.393,z,1.914,.567,1.655,b.brass,m.bronze);
    }
  }
  // The perimeter of the first storey bears on the main struts.
  aroundWell(11.115,67.427,62.648,23.1895,24.0365,b.umber,m.oak);
  storey(0,8.489,23.84,33.033,74.514,62.83,6.127,b.oxide,glass,true);
  box(0,32.892,8.489,80.881,.733,67.394,b.umber,m.oak);
  roof('Hall',0,33.504,10.03,105.731,74.128,10.005,5.264,1);
  // Distant rear tower on a closed base. Its mass is terraced towards
  // the south, so the two roof lines do not collapse into one silhouette.
  box(0,10.871,-51.632,68.527,43.372,40.93,0x732f2c,m.lacquer);
  box(0,-12.529,-49.782,75.471,4.608,50.807,b.stone,m.ashlar);
  for(const s of sides){
    box(s*22.199,10.497,-21.722,27.23,21.103,19.65,b.oxide,m.lacquer);
    box(s*29.514,20.468,-21.721,12.737,4.736,19.68,b.umber,m.ebony);
    put('plate',s*22.194,-1.686,-21.569,28.733,3.105,20.127,b.stone,m.ashlar);
  }
  storey(0,-48.18,30.183,45.66,68.641,44.501,6.647,b.oxide,0x747775);
  roof('TowerLower',0,45.886,-48.18,96.456,68.312,9.12,4.47);
  storey(0,-51.334,51.631,63.85,66.758,46.368,6.024,b.oxide,0x959b96);
  box(0,63.489,-51.334,73.157,1.128,51.716,b.umber,m.ebony);
  roof('Tower',0,64.298,-51.334,96.741,72.83,14.033,5.912);
  // The stone fascia has breaks in height where the curved brackets rise
  // to meet it. The eave above it reads as a continuous timber gallery.
  for(const s of sides){
    const X=s*81.51;
    box(X,-1.691,-30.898,96.623,3.912,42.898,0x77797a,m.ashlar);
    box(X,-.162,-30.566,98.462,.782,44.412,0x90918c,m.stoneWhite);
    box(X,-.724,-30.746,97.762,.367,43.917,b.brass,m.bronze);
    box(X,-4.858,-30.749,90.547,2.482,40.311,b.ink,m.iron);
    box(X,-7.42,-30.814,84.32,2.953,38.43,0x666a70,m.ashlar);
    // Keep the solid back wall behind the returns. The three projecting
    // shelves each land on an elbow, leaving its lower radius exposed.
    box(s*69.628,-13.21,-40.264,76.45,9.427,19.613,0x37404d,m.wallBlue);
    for(const [x,length,depth] of [[68.741,65.17,14.41],[84.25,49.863,19.68],[101.327,33.187,23.714]]){
      const a=-10.47-(depth-14.41)*.562;
      put('plate',s*x,a,-depth-3.602,length,3.318,6.313,0x575c69,m.ashlar);
      put('plate',s*x,a-.884,-depth-2.33,length-.437,.574,4.377,b.ink,m.iron);
    }
    for(const u of [46.92,64.61,80.17,94.51,108.21,121.795]){
      put('plate',s*u,-5.538,-13.19,10.554,2.945,5.932,0x818389,m.ashlar);
      put('plate',s*u,-7.191,-13.46,7.929,1.146,5.372,b.brass,m.bronze);
    }
    storey(X,-20.221,.221,10.213,93.72,14.184,7.27,b.oxide,0xa4a59e);
    roof('Gallery',X,10.489,-20.221,107.33,21.265,4.368,2.352);
    storey(s*91.77,-42.009,.231,18.719,37.18,18.327,6.125,b.red,glass);
    roof('Annex',s*91.77,18.944,-42.009,51.267,27.45,6.855,2.912);
  }
  taijiCorbels(work);
  taijiSubstructure(work);
  taijiBasinSupports(work);
}

// Broad stone elbows in the plane of the gallery. The spring and the
// half-round rebate follow a common centre line, so their offsets remain
// constant around the turn. Successive ribs sit farther back in the wall.
function taijiCorbels(work){
  const {sides,put,mat:m}=work,b=taijiPaint;
  const {sin,cos,PI}=Math;
  const {steps,rect,sweep,mount}=taijiMouldings(work,'tjElbow');
  for(const s of sides){
    const mirror=path=>s===1?path:path.slice().reverse();
    // Double drip under the stone coping. The low fork at each end
    // receives the two smaller outer knees of the flying gallery.
    const rim=mirror([[32.91,-10.84],[42.562,-10.84],[44.372,-10.42],[51.57,-3.668],
      [53.3,-3.322],[68.24,-3.322],[70.138,-3.641],[73.367,-6.163],[77.343,-6.163],
      [80.345,-3.57],[81.976,-3.322],[97.372,-3.322],[102.364,-6.891],[111.79,-6.891],
      [115.912,-3.327],[123.168,-3.327],[126.517,-3.891],[130.135,-7.843]]);
    const lip=(name,cut,offset,z)=>sweep(name,cut,rim,([x,y],u,v)=>[s*x,y+offset-u,z+v]);
    lip('Coping',rect(1.283,2.128,.236),0,-10.572);
    lip('Drip',rect(.178,.236,.057),.973,-8.399);
    lip('Joint',rect(.497,1.572,.127),-1.492,-11.21);
    lip('Skirt',rect(.382,1.694,.093),-2.258,-11.362);
    const curved=(track,z,width,depth)=>{
      const path=mirror(track);
      const cast=(name,cut,u0,v0)=>sweep(name,cut,path,([x,y,dx,dy],u,v)=>
        [s*(x+(u0+u)*dy),y-(u0+u)*dx,z+v0+v]);
      cast('Block',rect(width,depth,.451),0,0);
      cast('Face',rect(width-.476,.523,.182),0,depth+.251);
      cast('Joint',rect(.283,.112,.069),width-1.591,depth+.812);
      cast('Edge',rect(.213,.182,.071),width-.817,depth+.91);
      cast('Edge',rect(.279,.214,.088),.942-width,depth+.889);
      cast('Drip',rect(.069,.063,.027),width-.872,depth+1.097);
    };
    for(const [end,y,r,z,width,depth] of [
      [63.381,-42.126,14.659,-16.663,6.17,3.331],
      [78.177,-32.139,11.252,-23.498,4.744,3.751],
      [94.316,-23.584,9.126,-26.741,4.953,3.57],
      [114.417,-38.417,16.031,-37.644,5.942,4.336]
    ]){
      const x=end-r;
      const path=steps(16,t=>{
        const a=t*PI*.5;
        return [x+r*sin(a),y+r*(1-cos(a)),cos(a),sin(a)];
      });
      path.unshift([24.31,y,1,0]);
      path.push([end,-6.622,0,1]);
      curved(path,z,width,depth);
      put('plate',s*end,-8.261,z,2*width+2.237,2.248,2*depth+2.287,0x6f7379,m.ashlar);
      put('plate',s*end,-9.783,z,2*width+.491,.929,2*depth+.983,0x393e47,m.iron);
    }
    // An ogee pier stands in front of the first elbow. It turns once
    // into the lower radius and again under the long offset sill.
    const path=[[32.947,-48.581,0,1],[32.947,-30.524,0,1]];
    for(let i=1;i<=9;i++){
      const a=i*PI/18;
      path.push([40.572-7.625*cos(a),-30.524+7.625*sin(a),sin(a),cos(a)]);
    }
    for(let i=0;i<=9;i++){
      const a=i*PI/18;
      path.push([44.163+7.367*sin(a),-15.532-7.367*cos(a),cos(a),sin(a)]);
    }
    path.push([51.53,-5.318,0,1]);
    curved(path,-12.37,3.423,2.387);
    for(let j=0;j<3;j++){
      const x=s*(31.297+j*5.968);
      put('stile',x,-33.818,-25.366,5.467,36.298,12.362,0x585c68,m.ashlar);
      put('plate',x,-18.817,-24.386,6.215,3.132,12.824,b.ink,m.iron);
    }
  }
  mount('Coping',0xb2b1a7,m.stoneWhite);mount('Drip',b.ochre,m.bronze);
  mount('Joint',0x303846,m.wallBlue);mount('Skirt',0x929694,m.ashlar);
  mount('Block',0x666a77,m.ashlar);mount('Face',0xa1a1a1,m.ashlar);
  mount('Edge',0xb8b7aa,m.stoneWhite);
}

// Curved corbels connect the long gallery to the main mass below the
// clouds. Sweeping a cast shoe follows the change of slope into its stem.
function taijiSubstructure(work){
  const {box,put,sides,mat:m}=work,b=taijiPaint;
  const {sin,cos,PI}=Math;
  const {rect,sweep,mount}=taijiMouldings(work,'tjCorbel');
  box(0,-29.164,7.144,53.877,36.732,117.12,b.pine,m.wallBlue);
  box(0,-23.271,55.753,47.545,31.61,21.981,b.oxide,m.lacquer);
  box(0,-28.343,72.501,36.01,33.928,58.303,0x535b63,m.ashlar);
  for(const s of sides){
    const lower=[[-6,0],[-8,.07],[-11,.384],[-14,.933],[-17,2.597],[-19.17,4.996],
      [-20.25,8.514],[-21.811,13.255],[-23.048,15.391],[-25.641,17.332],
      [-28.417,18.085],[-31.14,18.27],[-37.91,18.281]];
    const rings=lower.map(([y,x],i)=>{
      const [y0,x0]=lower[Math.max(0,i-1)], [y1,x1]=lower[Math.min(i+1,lower.length-1)];
      const l=Math.hypot(y0-y1,x0-x1);
      return [y,x,(y0-y1)/l,(x1-x0)/l];
    });
    for(let i=0;i<7;i++){
      const origin=122.661-i*12.438;
      const z=-19.793-i*.797;
      const track=s<0?rings.slice().reverse():rings;
      const at=([y,d,n,t],u,v)=>[s*(origin+u),y+v*t,z-d+v*n];
      // +X crossed with +Z points down. Sweep the moulding from its
      // lower end up to the underside of the gallery on the east side.
      const path=track.slice().reverse();
      sweep('Shoulder',rect(3.632,2.247,.371),path,at);
      sweep('Shade',rect(2.959,.634,.19),path,(q,u,v)=>at(q,u,v+2.641));
      sweep('Fillet',rect(.41,.202,.064),path,(q,u,v)=>at(q,u,v+3.338));
      for(const q of sides)sweep('Band',rect(.321,.272,.048),path,(p,u,v)=>at(p,u+2.724*q,v+3.177));
      put('box',s*origin,-21.732,-38.301,8.372,28.456,7.633,0x36464e,m.iron);
    }
    for(let j=0;j<4;j++){
      const x=s*(25.199+j*4.22),z=69.603-j*.42;
      put('stile',x,-17.628,z,3.719,27.28,5.756,0x85352c,m.lacquer);
      put('plate',x,-12.982,z+.163,4.139,1.08,6.617,b.brass,m.bronze);
      put('stile',x,-27.967,z+.472,3.654,24.709,5.961,0xb6b8b2,m.stoneWhite);
      put('plate',x,-14.876,z+.739,3.733,1.536,5.999,b.ink,m.ebony);
      put('plate',x,-15.682,z+3.56,2.38,2.413,.639,b.ochre,m.burnished,0,PI/4);
    }
    // The central bridge is carried from the bottom. The outlines vanish
    // through the cloud layer, so no support finishes abruptly in mid-air.
    for(let i=0;i<4;i++){
      box(s*(20.582+2.432*i),-22.368,7.497,4.241,36.957,75.341,0x404c59,m.iron);
    }
  }
  mount('Shoulder',0x939392,m.ashlar);mount('Shade',b.pine,m.wallBlue);
  mount('Fillet',b.brass,m.bronze);mount('Band',b.stone,m.stoneWhite);
  put('drum',0,-27.117,taijiCourt.bank,52.61,18.451,52.61,0x572a2c,m.lacquer);
  put('drum',0,-34.469,taijiCourt.bank,46.317,19.384,46.317,b.pine,m.wallBlue);
  for(let i=0;i<18;i++){
    const a=PI*i/9;
    put('stile',25.547*sin(a),-27.841,taijiCourt.bank+25.547*cos(a),
      2.73,19.304,3.723,b.stone,m.ashlar,a);
    put('plate',25.84*sin(a),-20.711,taijiCourt.bank+25.84*cos(a),
      3.92,1.819,4.715,b.brass,m.bronze,a);
  }
}

// The trough bears on radial stone consoles. The upper rim stops below
// the waterline and can be seen only from outside the balustrade.
function taijiBasinSupports(work){
  const {mat:m}=work,b=taijiPaint,{bank:z,basin:r,level:y}=taijiCourt;
  const {steps,rect,sweep,mount}=taijiMouldings(work,'tjBasin');
  const {PI,sin,cos}=Math;
  const ring=steps(152,t=>2*PI*t);
  const band=(name,radius,h,w,d,q)=>sweep(name,rect(w,d,q),ring,(a,u,v)=>
    [(radius+u)*sin(a),y+h+v,z+(radius+u)*cos(a)],true);
  band('Crown',r+1.282,-2.373,.657,.359,.142);
  band('Rim',r+1.528,-2.852,.361,.153,.073);
  band('Seal',r+1.298,-3.231,.426,.293,.162);
  band('Lower',r-.903,-6.546,.947,.437,.153);
  band('Rim',r-.984,-7.107,.714,.142,.092);
  band('Lower',r-1.637,-9.454,.799,.437,.154);
  band('Seal',r-2.046,-10.124,.828,.293,.107);
  const curve=[[-16.486,26.019],[-13.677,26.237],[-12.736,26.866],[-11.854,28.043],
    [-11.663,29.415],[-11.492,31.428],[-10.744,32.731],[-9.635,33.281],[-7.442,33.39],
    [-6.07,33.538],[-4.472,34.614],[-3.232,34.857]];
  for(let i=0;i<18;i++){
    const a=PI*i/9,c=cos(a),s=sin(a);
    const rib=(name,profile,off)=>sweep(name,profile,curve,([h,d],u,v)=>
      [u*c+(d+off+v)*s,y+h,z+(d+off+v)*c-u*s]);
    rib('Bracket',rect(1.675,.893,.361),0);
    rib('Relief',rect(.956,.217,.136),.964);
    rib('Fillet',rect(.161,.097,.053),1.247);
  }
  mount('Crown',0x969992,m.stoneWhite);mount('Rim',b.ochre,m.burnished);
  mount('Seal',b.ink,m.iron);mount('Lower',0x868985,m.ashlar);
  mount('Bracket',0x74727b,m.ashlar);mount('Relief',0x384350,m.wallBlue);
  mount('Fillet',b.brass,m.bronze);
}
