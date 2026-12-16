// The stone and timber share their section lines. The two feather panels
// are handed, so the tips of the front vanes turn away from the passage.
function jingweiPiers(work){
  const {T,geo,put,mat,surfaceGeometry}=work;
  const {piers,deskLevel,beam}=jingweiPlan;
  const {PI,sign,hypot,atan2}=Math;
  const stone=[0x38343a,mat.stoneHall],slate=[0x454047,mat.stoneHall];
  const iron=[0x27232a,mat.steel],bronze=[0x795637,mat.gilt],gold=[0xb68e55,mat.gilt];
  const timber=[0x452628,mat.lacquer],ebony=[0x291e23,mat.lacquer];
  const root=1.608,neck=beam-.451;
  const taper=y=>.038*(y-root)/(neck-root);
  const castings=new Map();

  // A cut on each corner leaves eight real faces for the bronze bands.
  // Keep the bevel normals separate from the wide polished landings.
  function rim([y,w,d,c,,x=0,z=0]){
    return [[c-w,d],[w-c,d],[w,d-c],[w,c-d],[w-c,-d],[c-w,-d],[-w,c-d],[-w,d-c]]
      .map(([u,v])=>[x+u,y,z+v]);
  }
  function face(finish,points){
    if(!castings.has(finish))castings.set(finish,{xyz:[],uv:[],idx:[]});
    const {xyz,uv,idx}=castings.get(finish),k=xyz.length/3;
    const [x0,y0,z0]=points[0],[x1,,z1]=points[1],a=x1-x0,b=z1-z0,len=hypot(a,b);
    for(const [x,y,z] of points){
      xyz.push(x,y,z);
      uv.push(((x-x0)*a+(z-z0)*b)/len,y-y0+((z-z0)*a-(x-x0)*b)/len);
    }
    for(let i=2;i<points.length;i++)idx.push(k,k+i-1,k+i);
  }
  // Each row gives the elevation, half sizes, corner cut and finish of
  // the band rising to it. The optional last pair shifts a tapered post.
  function courses(rows){
    let bottom=rim(rows[0]);
    face(rows[0][4],bottom.slice().reverse());
    for(const row of rows.slice(1)){
      const top=rim(row);
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face(row[4],[bottom[i],bottom[j],top[j],top[i]]);
      }
      bottom=top;
    }
    face(rows[rows.length-1][4],bottom);
  }

  // Recess the belt by the depth of the buckle, so that even its studs
  // stay inside the outer step when walking between the desk and pier.
  const belt=[.628,1.331,1.285,.595,stone];
  courses([
    [deskLevel,1.316,1.27,.589,iron],[.497,1.316,1.27,.589,iron],
    [.512,1.331,1.285,.595,stone],belt,[.636,1.346,1.3,.602,bronze],
    [.674,1.346,1.3,.602,gold],[.682,1.331,1.285,.595,bronze],
    [.825,1.331,1.285,.595,stone],[.87,1.382,1.336,.618,slate],
    [.893,1.382,1.336,.618,bronze],[.907,1.364,1.318,.61,gold],
    [.907,1.233,1.187,.549,slate],[.928,1.208,1.162,.537,stone],
    [.952,1.208,1.162,.537,iron],[.973,1.236,1.19,.55,stone],
    [1.041,1.236,1.19,.55,stone],[1.058,1.218,1.172,.54,bronze],
    [1.058,1.113,1.067,.49,slate],[1.087,1.082,1.036,.475,iron],
    [1.18,1.082,1.036,.475,iron],[1.212,1.118,1.072,.492,stone],
    [1.229,1.168,1.122,.515,bronze],[1.257,1.168,1.122,.515,gold],
    [1.273,1.156,1.11,.51,bronze],[1.351,1.156,1.11,.51,stone],
    [1.37,1.179,1.133,.521,slate],[1.398,1.179,1.133,.521,bronze],
    [1.457,1.179,1.133,.521,stone],[1.488,1.151,1.105,.507,slate],
    [1.488,.511,.487,.133,stone],[1.578,.511,.487,.133,iron],
    [root,.55,.526,.104,bronze],[neck,.512,.488,.104,timber],
    [neck+.062,.579,.555,.119,ebony],[neck+.091,.605,.581,.131,bronze],
    [neck+.132,.605,.581,.131,gold],[neck+.157,.572,.548,.117,bronze],
    [neck+.25,.572,.548,.117,ebony],[beam-.089,.68,.656,.155,timber],
    [beam-.049,.692,.668,.161,bronze],[beam+.243,.692,.668,.161,ebony]
  ]);

  for(const a of [-1,1])for(const b of [-1,1]){
    // The corner shoes socket into the landing. The two thin returns
    // sit on either side of the arris and continue to the head ferrule.
    courses([
      [1.475,.147,.147,.06,iron,a*.49,b*.466],
      [1.684,.147,.147,.06,iron,a*.49,b*.466],
      [1.717,.155,.155,.062,bronze,a*.49,b*.466],
      [1.746,.155,.155,.062,gold,a*.49,b*.466],
      [1.788,.132,.132,.049,bronze,a*.49,b*.466],
      [neck+.078,.132,.132,.049,ebony,a*.452,b*.428]
    ]);
    function rib(x,z,w,d,c,finish){
      courses([[1.757,w,d,c,finish,a*x,b*z],
        [neck+.084,w,d,c,finish,a*(x-.038),b*(z-.038)]]);
    }
    rib(.464,.597,.049,.016,.009,bronze);
    rib(.621,.44,.016,.049,.009,bronze);
    rib(.442,.612,.014,.009,.006,gold);
    rib(.636,.418,.009,.014,.006,gold);
  }
  for(const [[rgb,mode],{xyz,uv,idx}] of castings){
    const shape='jwPillarSection'+rgb.toString(16);
    geo[shape]=surfaceGeometry(xyz,uv,idx);
    for(const [x,z] of piers)put(shape,x,0,z,1,1,1,rgb,mode);
  }

  // Open the saddles underneath their arches. A returned gold lip on
  // each arch is seated in the dark bracket, clear of the vertical flutes.
  function relief(name,outline,depth,bevel){
    const path=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
    geo[name]=new T.ExtrudeGeometry(path,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
  }
  for(const s of [-1,1]){
    const handed=points=>points.map(([x,y])=>[x*s,y]);
    relief('jwPillarShoe'+s,handed([
      [.145,1.477],[.212,1.477],[.212,1.567],[.242,1.567],[.271,1.618],
      [.403,1.618],[.432,1.567],[.462,1.567],[.462,1.477],[.556,1.477],
      [.556,1.773],[.403,1.773],[.359,1.717],[.259,1.689],[.145,1.689]
    ]),.114,.008);
    relief('jwPillarLip'+s,handed([
      [.147,1.487],[.173,1.487],[.173,1.656],[.522,1.656],[.522,1.487],
      [.548,1.487],[.548,1.681],[.147,1.681]
    ]),.008,.003);
  }
  geo.jwPillarFrame=chamferedBlock(T,.021,.082,.14);
  geo.jwPillarStud=new T.SphereGeometry(.5,8,4,0,PI*2,0,PI/2).rotateX(PI/2);
  const corners=rim(belt);
  for(const [x,z] of piers){
    for(let i=0;i<8;i++){
      const [u,,v]=corners[i],[r,,q]=corners[(i+1)%8];
      const yaw=atan2(v-q,r-u),w=i%2?.523:.785;
      function mount(name,dx,d,width,height,depth,finish){
        const X=(u+r)/2+dx*Math.cos(yaw)+d*Math.sin(yaw);
        const Z=(v+q)/2-dx*Math.sin(yaw)+d*Math.cos(yaw);
        put(name,x+X,.655,z+Z,width,height,depth,...finish,yaw);
      }
      mount('jwPillarFrame',0,.014,w,.229,.035,gold);
      mount('jwPillarFrame',0,.033,w-.054,.171,.014,iron);
      mount('jwPillarFrame',0,.042,w-.113,.092,.017,bronze);
      for(const s of [-1,1])mount('jwPillarStud',s*(w*.5-.041),.039,.028,.028,.021,gold);
    }
    for(let i=0;i<4;i++){
      const yaw=i*PI/2,d=i%2?.562:.538;
      const at=(name,t,finish)=>put(name,x+t*Math.sin(yaw),0,z+t*Math.cos(yaw),1,1,1,...finish,yaw);
      for(const s of [-1,1]){
        at('jwPillarShoe'+s,d,iron);
        at('jwPillarLip'+s,d+.12,gold);
      }
    }
  }

  // Set a dark shield into the timber. Its upper shoulders close behind
  // the last gilded point, leaving the full timber above for the lamp arm.
  relief('jwPillarRecess',[
    [-.323,1.619],[.323,1.619],[.323,5.646],[.283,5.971],[.182,6.197],
    [0,6.448],[-.182,6.197],[-.283,5.971],[-.323,5.646]
  ],.024,.007);
  const back=geo.jwPillarRecess.attributes.position;
  for(let i=0;i<back.count;i++)back.setZ(i,back.getZ(i)+.51-taper(back.getY(i)));
  geo.jwPillarRecess.computeVertexNormals();

  for(const s of [-1,1]){
    const plume=courtCasting(work,'jwPillarQuill'+s+'_');
    // Heights above the sloping wood surface are common to the stem,
    // the swept vanes and the enamel laid into the three upper sockets.
    function feather(points,finish,wire=[],steps=3){
      const path=points.map(([x,y,h,w,d,a=0])=>[s*x,y,.526-taper(y)+h,w,d,s*a]);
      plume.leaf(path,...finish,wire.map(([p,...rest])=>[p*s,...rest]),steps);
    }
    feather([
      [-.147,1.614,.014,.108,.031],[-.158,2.273,.024,.094,.046],
      [-.156,3.376,.021,.079,.045],[-.122,4.181,.026,.067,.039],
      [-.037,4.894,.026,.048,.036],[.104,5.508,.026,.042,.028],
      [.224,5.901,.009,.026,.014],[.204,6.12,.005,.006,.005]
    ],bronze,[[-.56,.014,gold[0]],[.32,.009,iron[0],mat.steel]]);
    feather([
      [-.241,1.629,.008,.043,.018],[-.255,2.477,.019,.036,.023],
      [-.244,3.324,.018,.031,.023],[-.211,4.107,.018,.025,.02],
      [-.115,4.906,.013,.024,.013],[.003,5.411,.004,.004,.004]
    ],bronze);
    const vanes=[
      [-.137,1.69,.294,2.224,.117],[-.143,2.082,.318,2.684,.099],
      [-.143,2.511,.269,3.148,.084],[-.138,2.954,.319,3.657,.081],
      [-.127,3.425,.312,4.041,.071],[-.114,3.837,.323,4.407,.062],
      [-.081,4.216,.308,4.723,.054],[-.045,4.551,.302,4.991,.077],
      [.004,4.851,.324,5.343,.078],[.069,5.183,.269,5.766,.069]
    ];
    for(const [x,y,X,Y,w] of vanes){
      const dx=X-x,dy=Y-y,jade=y>4.5;
      const at=(u,v,...r)=>[x+dx*u,y+dy*v,...r];
      feather([
        at(0,0,.026,w*.35,.021,-.08),at(.339,.657,.036,w,.036,-.17),
        at(.766,.938,.026,w*.567,.023,-.11),at(1,1,.005,.006,.004)
      ],bronze,[[-.52,.012,gold[0]]]);
      if(jade)feather([
        at(.125,.337,.048,.007,.006),at(.339,.657,.069,w*.552,.012,-.15),
        at(.596,.863,.059,w*.439,.012,-.12),at(.833,.959,.039,.005,.005)
      ],[0x207d7d,mat.china],[[.067,.008,0x3bc3c6,mat.aqua]],2);
    }
    for(const [x,z] of piers){
      if(sign(x)!==s)continue;
      for(const yaw of [0,-s*PI/2]){
        const X=yaw===0?x:x-s*.024;
        put('jwPillarRecess',X,0,z,1,1,1,0x2d2023,mat.lacquer,yaw);
        plume.finish(X,0,z,yaw);
      }
    }
  }
}
