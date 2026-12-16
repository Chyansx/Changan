// The columns carry the gallery back to the wall. Only its upper brackets
// and the hanging silk project out over the path behind the bird.
function chongmingLodge(work){
  const {T,geo,put,mat,sides,joinery,roundBeam,turned,patch}=work;
  const {sin,cos,PI}=Math,tau=PI*2;
  const x=.844,front=-25.8,rear=-28.37,mid=(front+rear)/2,span=3.48,floor=2.147;
  const ink=0x202533,iron=0x303a4a,teal=0x354953,bronze=0x56483d;
  const copper=0x976637,brass=0xb88c51,gold=0xdeb877,jade=0x338898;
  const slate=0x555d69,ash=0x707783;
  function relief(key,shape,depth,bevel){
    geo[key]=new T.ExtrudeGeometry(shape,{depth,curveSegments:5,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:1}).translate(0,0,-depth/2);
  }

  // Broad carved stone feet narrow to a bronze socket. Each lotus tip
  // emerges out of the sloping shoulder and returns into the upper lip.
  turned('birdLodgeFoot',[[.33,0],[.665,0],[.701,.039],[.701,.14],
    [.662,.181],[.598,.205],[.586,.258],[.596,.348],[.634,.385],
    [.636,.449],[.584,.496],[.512,.657],[.48,.719],[.48,.796],[.361,.817]],32);
  turned('birdLodgeSocket',[[.39,0],[.491,.017],[.518,.051],[.518,.106],
    [.463,.162],[.446,.314],[.463,.338],[.463,.389],[.412,.419],[.37,.422]],24);
  turned('birdLodgeTrunk',[[.408,0],[.421,.87],[.424,2.56],[.403,9.29],
    [.382,17.68],[.374,20.68],[.406,21.911]],32);
  patch('birdLodgePetals',96,6,(u,v)=>{
    const a=-tau*u,lobe=(1+cos(12*a))*.5;
    const t=v*(.46+.54*lobe),r=.599-.133*t+.058*sin(t*PI)*lobe;
    return [r*sin(a),.473+.261*t,r*cos(a),u,v];
  });
  for(const s of sides)for(const z of [front,rear]){
    const X=x+s*span;
    put('plate',X,floor+.131,z,1.548,.262,1.548,z===front?slate:0x505969,mat.stoneHall);
    put('birdLodgeFoot',X,2.379,z,1,1,1,s===1?ash:0x6d7582,mat.stoneHall);
    put('birdLodgePetals',X,2.379,z,1,1,1,0x83888e,mat.stoneHall);
    put('birdLodgeTrunk',X,3.096,z,1,1,1,z===front?0x444c58:0x373f4c,mat.lacquer);
    for(const d of sides){
      const y=d>0?3.133:24.74;
      put('birdLodgeSocket',X,y,z,1,1,1,bronze,mat.steel,0,d>0?0:PI);
      put('shaft',X,y+d*.107,z,1.039,.041,1.039,brass,mat.gilt);
      put('pole',X,y+d*.492,z,.873,.056,.873,copper,mat.gilt);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        put('shield',X+.445*sin(a),y+d*.231,z+.445*cos(a),.123,.175,.087,brass,mat.gilt,a);
      }
    }
    put('plate',X,24.856,z,1.046,.301,1.036,iron,mat.steel);
    put('plate',X,25.03,z,1.202,.121,1.166,copper,mat.gilt);
  }

  // A recessed pair of lattice leaves under a semicircular fanlight.
  // The springing of the stone arch and the horizontal door head coincide.
  const gate=-27.29,spring=4.5,r=1.285,R=1.648;
  joinery(x,2.226,-26.961,6.914,.158,3.545,slate,mat.stoneHall);
  joinery(x,2.318,gate+.192,3.363,.105,.754,ash,mat.stoneHall);
  joinery(x,2.366,gate+.433,2.662,.043,.166,bronze,mat.steel);
  const spandrel=new T.Shape();
  spandrel.moveTo(-3.51,0);
  spandrel.lineTo(-R,0);
  spandrel.absarc(0,0,R,PI,0,true);
  spandrel.lineTo(3.51,0);
  spandrel.lineTo(3.51,1.753);
  spandrel.lineTo(-3.51,1.753);
  spandrel.closePath();
  relief('birdLodgeSpandrel',spandrel,.565,.018);
  put('birdLodgeSpandrel',x,spring,gate-.054,1,1,1,slate,mat.stoneHall);
  function arc(key,inner,outer,sweep,depth,bevel){
    const a=PI/2-sweep,b=PI/2+sweep;
    const p=new T.Shape();
    p.absarc(0,0,inner,a,b,false);
    p.absarc(0,0,outer,b,a,true);
    p.closePath();
    relief(key,p,depth,bevel);
  }
  arc('birdLodgeWedge',r,R,PI/26-.009,.822,.01);
  arc('birdLodgeReveal',1.219,1.296,PI/2,.357,.009);
  put('birdLodgeReveal',x,spring,gate+.078,1,1,1,bronze,mat.steel);
  for(let i=-6;i<=6;i++){
    put('birdLodgeWedge',x,spring,gate,1,1,i===0?1.154:1,
      i===0?0x808893:i%2?0x686f7b:ash,mat.stoneHall,0,i*PI/13);
  }
  put('shield',x,5.955,gate+.474,.263,.405,.13,copper,mat.gilt);
  put('shield',x,5.955,gate+.523,.127,.22,.064,jade,mat.china);
  joinery(x,spring,gate,2.605,.143,.479,iron,mat.lacquer);
  joinery(x,spring+.03,gate+.243,2.493,.034,.045,brass,mat.gilt);
  for(let i=-5;i<=5;i++){
    const a=PI*i/12;
    roundBeam([x,spring,gate],[x+1.27*sin(a),spring+1.27*cos(a),gate],.032,
      i%2?teal:bronze,mat.steel,'pole');
  }
  put('pole',x,spring+.03,gate,.372,.39,.372,bronze,mat.steel,0,0,PI/2);
  put('bead',x,spring+.102,gate+.193,.17,.163,.079,brass,mat.gilt);
  geo.birdLodgePull=new T.TorusGeometry(.091,.015,8,24);
  for(const s of sides){
    const X=u=>x+s*u;
    joinery(X(2.567),3.39,gate-.081,1.844,2.275,.608,slate,mat.stoneHall);
    joinery(X(1.467),3.399,gate,.371,2.208,.83,ash,mat.stoneHall);
    for(const y of [2.474,4.419]){
      put('plate',X(1.467),y,gate,.518,.192,.967,slate,mat.stoneHall);
      put('plate',X(1.467),y+.057,gate,.529,.035,.983,copper,mat.gilt);
    }
    joinery(X(1.235),3.4,gate,.116,2.082,.346,bronze,mat.steel);
    joinery(X(.617),3.394,gate-.107,1.216,2.068,.116,ink,mat.lacquer);
    joinery(X(.62),3.853,gate-.019,1.015,1.124,.076,0x445361,mat.plaster);
    for(const u of [.066,1.164])joinery(X(u),3.399,gate+.073,.116,2.068,.208,iron,mat.lacquer);
    for(const y of [2.438,3.28,4.389]){
      joinery(X(.617),y,gate+.069,1.185,.126,.186,iron,mat.lacquer);
      joinery(X(.617),y+.032,gate+.164,1.138,.021,.028,copper,mat.gilt);
    }
    for(let i=1;i<=5;i++){
      const u=.125+i*.164;
      joinery(X(u),3.823,gate+.053,.037,1.014,.094,bronze,mat.steel);
      for(const y of [3.512,4.151]){
        put('plate',X(u),y,gate+.097,.086,.086,.052,brass,mat.gilt,0,PI/4);
      }
    }
    for(const y of [3.512,4.151])joinery(X(.617),y,gate+.064,1.036,.04,.084,iron,mat.lacquer);
    for(const y of [2.609,3.245,4.245]){
      put('pole',X(1.211),y,gate+.199,.085,.241,.085,brass,mat.gilt);
      joinery(X(1.077),y,gate+.177,.267,.081,.048,bronze,mat.steel);
      put('bead',X(.994),y,gate+.206,.059,.058,.031,gold,mat.gilt);
    }
    const u=X(.185);
    put('plate',u,3.521,gate+.155,.189,.189,.07,brass,mat.gilt,0,PI/4);
    put('bead',u,3.531,gate+.206,.123,.127,.134,bronze,mat.steel);
    put('birdLodgePull',u,3.446,gate+.248,1,1,1,gold,mat.gilt);
    // Narrow recessed fields to either side of the arch.
    joinery(X(2.354),4.106,gate+.233,1.17,3.451,.127,iron,mat.steel);
    for(const u of [1.827,2.881])joinery(X(u),4.109,gate+.315,.079,3.424,.121,bronze,mat.steel);
    for(const y of [2.518,5.7])joinery(X(2.354),y,gate+.312,1.131,.158,.107,bronze,mat.steel);
  }
  const wing=courtCasting(work,'birdLodgeWing');
  for(let i=0;i<3;i++){
    const u=.151+i*.216;
    wing.pair([[u,2.521,.002,.02,.069],[u+.049,2.735,.011,.097,.092],
      [u+.285,2.966,.017,.083,.079],[u+.429,3.205,.009,.013,.027]],
      i===1?bronze:teal,mat.steel,[[.27,.013,brass]],3);
    const h=2.627+i*.648;
    wing.pair([[2.013,h,.307,.025,.014],[2.143,h+.447,.336,.143,.083],
      [2.471,h+.858,.347,.182,.111,.175],[2.679,h+1.233,.332,.104,.072],
      [2.774,h+1.624,.311,.014,.015]],i===1?teal:bronze,mat.steel,[[.32,.022,brass]],3);
  }
  wing.finish(x,0,gate);

  // The short stone landing has two bronze handrails, each dovetailed
  // into the jamb return and carried on a pair of turned balusters.
  turned('birdLodgeNewel',[[.062,0],[.154,0],[.162,.069],[.132,.107],
    [.092,.15],[.066,.237],[.064,.729],[.087,.803],[.114,.825],
    [.117,.892],[.096,.913],[.069,.971],[.034,1.013]],16);
  for(const s of sides){
    const X=x+s*1.938;
    for(const z of [-25.413,-26.708]){
      put('birdLodgeNewel',X,2.299,z,1,1,1,iron,mat.steel);
      put('pole',X,3.156,z,.246,.047,.246,brass,mat.gilt);
      put('bead',X,3.332,z,.145,.196,.145,jade,mat.china);
    }
    joinery(X,3.169,-26.211,1.661,.107,.116,bronze,mat.steel,PI/2);
    joinery(X,3.222,-26.211,1.656,.024,.081,brass,mat.gilt,PI/2);
    joinery(X,2.544,-26.056,1.31,.088,.105,iron,mat.steel,PI/2);
    for(let i=-2;i<=2;i++){
      const z=-26.056+i*.213;
      joinery(X,2.844,z,.038,.557,.061,teal,mat.steel,PI/2);
      put('plate',X,2.87,z,.129,.129,.091,i?copper:brass,mat.gilt,PI/2,PI/4);
    }
  }

  // Cross ties box the four columns. Long recessed panels in the back
  // register with the openings above, leaving the side reveals in shade.
  for(const z of [front,rear]){
    joinery(x,6.292,z,7.837,.434,.624,slate,mat.stoneHall);
    joinery(x,6.429,z,7.961,.091,.695,bronze,mat.steel);
    joinery(x,24.884,z,7.734,.459,.602,iron,mat.lacquer);
    joinery(x,24.751,z,7.796,.07,.641,copper,mat.gilt);
  }
  joinery(x,6.193,mid,6.858,.179,2.662,slate,mat.stoneHall);
  joinery(x,15.524,-28.709,6.935,18.46,.373,0x616b75,mat.plaster);
  // Long recessed lancets are visible past the silk from either aisle.
  // The bronze quill divides into two shallow shoulders below the head.
  const panel=courtCasting(work,'birdLodgeQuill');
  panel.leaf([[0,7.151,0,.049,.027],[0,8.269,0,.086,.054],
    [0,13.41,0,.027,.031],[0,20.387,0,.047,.035],
    [0,21.456,0,.104,.064],[0,23.986,0,.027,.022]],bronze,mat.steel,[],2);
  panel.pair([[.021,20.791,0,.023,.019],[.139,21.702,0,.088,.038],
    [.307,22.239,0,.066,.034],[.412,23.855,0,.018,.017]],
    0x4b5054,mat.steel,[[.31,.009,copper]],2);
  for(let i=-2;i<=2;i++){
    const X=x+1.163*i;
    joinery(X,15.538,-28.476,1.019,17.885,.167,i%2?0x505b69:slate,mat.stoneHall);
    panel.finish(X,0,-28.395);
    for(const y of [7.107,24.035]){
      joinery(X,y,-28.321,1.043,.206,.174,teal,mat.lacquer);
      put('shield',X,y,-28.194,.192,.313,.09,brass,mat.gilt);
    }
    for(const s of sides)joinery(X+s*.481,15.535,-28.367,.063,17.942,.134,bronze,mat.steel);
  }
  for(const s of sides){
    const X=x+s*span;
    for(const y of [6.305,24.872])joinery(X,y,mid,2.705,.352,.531,iron,mat.lacquer,PI/2);
    for(let i=-2;i<=2;i++){
      joinery(X,15.558,mid+i*.327,.113,18.192,.166,i?teal:bronze,mat.steel,PI/2);
    }
    for(const y of [7.168,23.917])joinery(X,y,mid,2.322,.203,.226,bronze,mat.steel,PI/2);
  }

  // Curved cantilevers fan out from the front tie to the sill. Their
  // tails reach back past the front column line, into the transverse ties.
  const arm=new T.Shape();
  arm.moveTo(-.446,.126);
  arm.lineTo(2.244,.126);
  arm.lineTo(2.244,-.098);
  arm.quadraticCurveTo(2.072,-.267,1.903,-.105);
  arm.bezierCurveTo(1.428,-.094,1.442,-.446,1.023,-.452);
  arm.bezierCurveTo(.723,-.44,.661,-.745,.271,-.745);
  arm.lineTo(-.446,-.745);
  arm.closePath();
  relief('birdLodgeArm',arm,.35,.025);
  for(let i=-2;i<=2;i++){
    const X=x+span*i/2;
    put('birdLodgeArm',X,25.37,front,1,1,1,teal,mat.lacquer,-PI/2);
    joinery(X,25.433,-26.172,5.076,.312,.401,iron,mat.lacquer,PI/2);
    put('plate',X,25.24,-23.588,.446,.224,.291,bronze,mat.steel);
    put('shield',X,25.235,-23.435,.237,.156,.074,brass,mat.gilt);
    joinery(X,29.003,-26.135,5.149,.288,.347,iron,mat.lacquer,PI/2);
  }
  const grille=-23.932;
  for(let j=-4;j<=4;j++){
    joinery(x,25.588,-26.151+j*.485,7.796,.148,.479,j%2?0x3b393a:0x383638,mat.lacquer);
  }
  for(const z of [grille,rear]){
    joinery(x,25.62,z,8.266,.344,.665,iron,mat.lacquer);
    joinery(x,25.547,z,8.297,.064,.711,brass,mat.gilt);
    joinery(x,26.078,z,7.937,.714,.402,slate,mat.stoneHall);
    joinery(x,26.45,z,8.176,.147,.553,bronze,mat.steel);
    joinery(x,28.938,z,8.094,.429,.48,teal,mat.lacquer);
    joinery(x,28.783,z,8.156,.074,.545,brass,mat.gilt);
  }
  for(const s of sides){
    const X=x+s*3.798;
    joinery(X,25.62,-26.141,4.586,.332,.564,iron,mat.lacquer,PI/2);
    joinery(X,26.069,-26.141,4.498,.762,.339,slate,mat.stoneHall,PI/2);
    for(const y of [26.45,28.94])joinery(X,y,-26.141,4.576,.249,.384,bronze,mat.steel,PI/2);
  }
  // Deep uprights flanked by shorter stepped returns form a continuous
  // openwork clerestory. Its three exposed sides use the same cut.
  function screen(cx,cz,yaw,count,pitch){
    function bar(u,y,z,w,h,d,c,k){
      joinery(cx+cos(yaw)*u+sin(yaw)*z,y,cz-sin(yaw)*u+cos(yaw)*z,w,h,d,c,k,yaw);
    }
    for(let i=0;i<=count;i++){
      const a=(i-count/2)*pitch;
      // Front and rear frames already own the common corner posts.
      const corner=i===0||i===count;
      if(!yaw||!corner){
        bar(a,27.596,0,corner?.224:i%2?.091:.135,2.311,.249,iron,mat.lacquer);
        bar(a,28.479,0,corner?.258:.172,.233,.296,bronze,mat.steel);
      }
      if(i===count)break;
      const b=a+pitch/2;
      bar(b,28.321,.014,pitch,.097,.158,teal,mat.lacquer);
      bar(b,26.816,.014,pitch,.077,.164,bronze,mat.steel);
      bar(b,28.516,.025,.055,.414,.128,brass,mat.gilt);
      bar(b,26.648,.029,.056,.357,.129,copper,mat.gilt);
      if(i%2===0){
        bar(a+pitch,26.071,.214,1.826*pitch,.451,.092,0x434c59,mat.stoneHall);
        bar(a+pitch,26.072,.261,1.551*pitch,.283,.076,slate,mat.stoneHall);
      }
    }
  }
  screen(x,grille,0,14,3.798/7);
  for(const s of sides)screen(x+s*3.798,-26.151,s*PI/2,8,(grille-rear)/8);
  for(let i=-7;i<=7;i++)joinery(x+3.798*i/7,27.584,rear,
    Math.abs(i)===7?.224:.133,2.311,.232,iron,mat.lacquer);

  // Turn the upper edge around a spindle clear of the canopy soffit.
  // Embroidery stays in the silk shader, on the original full-width UVs.
  const centre=.827,z=-23.26,spindle=29.005,length=4.134,diameter=.104;
  put('shaft',centre,spindle,z,diameter,length,diameter,brass,mat.gilt,0,PI/2);
  for(const s of sides){
    const X=centre+s*1.92;
    joinery(X,29.022,z,.176,.262,.317,bronze,mat.steel);
    put('bead',centre+s*2.08,spindle,z,.216,.26,.258,gold,mat.gilt);
  }
  function silk(u,v){
    const a=tau*u,t=1-v,f=4.8*a+.214*sin(6*v+2*a)+.22*t;
    const bend=.034*sin(3*a+.4)+.052*cos(a+1.22);
    const fold=.065*sin(f)+.024*sin(2*f+.69)+bend;
    const hem=.07*cos(2*a)+.026*sin(f+.5);
    return [(u-.5)*3.554+.027*t*sin(7*v+a)*sin(PI*u),28.94-22.718*t+hem*t*t,
      (.26+.74*t**.37)*fold+.061*sin(7.36*t)*t,u,v];
  }

  // Every return starts on the actual boundary vertices. Interpolating
  // the neighbouring row follows even the tightest pleat on the reverse.
  const xyz=[],uv=[],idx=[],cols=120,rows=48;
  function stitch(previous,points){
    const row=points.map(([X,Y,Z,u,v])=>{
      uv.push(u,v);
      return xyz.push(X,Y,Z)/3-1;
    });
    if(previous)for(let i=0;i<row.length-1;i++){
      idx.push(previous[i],row[i],row[i+1],previous[i],row[i+1],previous[i+1]);
    }
    return row;
  }
  const body=[];
  for(let j=0;j<=rows;j++){
    body.push(stitch(body[j-1],Array.from({length:cols+1},(_,i)=>silk(i/cols,1-j/rows))));
  }
  function inset(a,b,t,depth){
    const p=k=>xyz[3*a+k]+t*(xyz[3*b+k]-xyz[3*a+k]);
    const q=k=>uv[2*a+k]+t*(uv[2*b+k]-uv[2*a+k]);
    return [p(0),p(1),p(2)-depth,q(0),q(1)];
  }
  let edge=body[rows];
  // A broad double turn at the weighted hem and smaller side folds.
  for(const [t,d] of [[.001,.003],[.008,.008],[.132,.008],[.145,.006],[.144,.004],[.072,.004]]){
    edge=stitch(edge,body[rows].map((a,i)=>inset(a,body[rows-1][i],t,d)));
  }
  for(const s of sides){
    const i=s<0?0:cols,line=s<0?body:body.slice().reverse();
    edge=line.map(row=>row[i]);
    for(const [t,d] of [[.013,.0015],[.091,.0034],[.64,.0034],[.687,.0023],[.433,.0016]]){
      edge=stitch(edge,line.map((row,j)=>{
        // Mitre the ends into the thicker head and foot seams.
        const p=inset(row[i],row[i-s],t,d);
        if(j===0||j===rows){
          const next=line[j===0?1:rows-1];
          const q=inset(next[i],next[i-s],t,d);
          return p.map((value,k)=>value+(q[k]-value)*.24*t);
        }
        return p;
      }));
    }
  }
  const head=body[0].slice().reverse();
  edge=stitch(head,head.map(a=>[xyz[3*a],28.951,.047,uv[2*a],.9999]));
  // The pocket rests on the crown of the tapered spindle. Its upper
  // end points toward negative X after the quarter turn.
  const {radiusTop,radiusBottom}=geo.shaft.parameters;
  for(let j=0;j<=16;j++){
    const a=PI*(j/12-1/6);
    edge=stitch(edge,head.map(i=>{
      const X=xyz[3*i],r=diameter*(radiusTop+(radiusBottom-radiusTop)*(.5+X/length));
      return [X,spindle+Math.min(r,.057*sin(a)),.057*cos(a),uv[2*i],.9998-j*.0001];
    }));
  }
  edge=stitch(edge,head.map(a=>[xyz[3*a],28.951,-.047,uv[2*a],.9981]));
  for(const t of [.004,.164]){
    edge=stitch(edge,head.map((a,i)=>inset(a,body[1][cols-i],t,.005)));
  }
  geo.birdLodgeSilk=work.surfaceGeometry(xyz,uv,idx);
  work.sheets.add('birdLodgeSilk');
  put('birdLodgeSilk',centre,0,z,1,1,1,0x437ba4,mat.curtainHall);
}
