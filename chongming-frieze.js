function chongmingFrieze(work){
  const {T,geo,mat,put,sides}=work;
  const {PI,cos,sin}=Math,level=25.42;
  const courses=[];

  // Sweep the actual stone section along each wall. The upper lip doubles
  // back over a recessed bronze bed, leaving a shadow under the coping.
  function moulding(name,profile,color,kind){
    const key='plumageCornice'+name;
    const shape=new T.Shape(profile.map(([y,d])=>new T.Vector2(-d,y)));
    geo[key]=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
      .rotateY(PI/2).translate(-.5,0,0);
    courses.push([key,color,kind]);
  }
  moulding('Stone',[
    [-.996,-.131],[-.996,.137],[-.956,.216],[-.894,.248],
    [-.867,.332],[-.843,.359],[-.791,.359],[-.762,.334],
    [-.739,.229],[-.685,.174],[-.613,.133],[.621,.133],
    [.684,.184],[.738,.295],[.771,.396],[.805,.431],
    [.839,.431],[.862,.53],[.884,.553],[.969,.553],
    [1.014,.495],[1.036,.294],[1.077,.246],[1.077,-.131]
  ],0x494f5a,mat.stoneHall);
  moulding('Bed',[
    [-.714,.111],[-.714,.212],[-.684,.239],[-.658,.239],
    [-.617,.176],[.584,.176],[.653,.242],[.691,.242],
    [.716,.221],[.716,.111]
  ],0x343437,mat.steel);
  moulding('Drip',[
    [.788,.391],[.788,.438],[.801,.456],[.837,.456],
    [.85,.441],[.85,.391]
  ],0x816041,mat.gilt);
  moulding('LowerFillet',[
    [-.857,.321],[-.85,.369],[-.837,.381],[-.805,.381],
    [-.792,.369],[-.781,.321]
  ],0x59493a,mat.steel);

  // The two hands start at the back axis and turn the corners in opposite
  // directions. Reverse the roll and the chased edge along with the outline.
  function spray(sign){
    const cast=courtCasting(work,sign<0?'plumageCorniceWest':'plumageCorniceEast');
    function vane(rows,tint,edges=[],kind=mat.gilt){
      cast.leaf(rows.map(([x,y,d,w,h,a])=>[x*sign,y,d,w,h,a*sign]),tint,kind,edges,1);
    }
    // The dark return is let into the bed at both ends. Three blades
    // spring from its heel, each with a different amount of forward curl.
    vane([
      [.038,-.272,.12,.028,.03,.1],[.192,-.489,.218,.075,.086,.03],
      [.532,-.522,.267,.118,.09,-.26],[1.087,-.403,.292,.091,.075,-.34],
      [1.535,-.373,.256,.064,.047,-.14],[1.97,-.501,.136,.012,.017,.18]
    ],0x614d39,[],mat.steel);
    vane([
      [.204,-.337,.124,.022,.027,.13],[.245,-.055,.23,.065,.067,-.12],
      [.399,.199,.281,.101,.079,-.47],[.63,.399,.33,.094,.081,-.29],
      [.78,.493,.369,.053,.042,.17],[.877,.617,.416,.009,.012,.43]
    ],0x956637);
    vane([
      [.141,-.41,.152,.027,.035,.1],[.333,-.371,.272,.065,.056,.03],
      [.658,-.251,.352,.082,.068,-.14],[.989,-.149,.401,.117,.091,-.42],
      [1.323,-.094,.417,.125,.082,-.28],[1.664,.009,.446,.069,.058,.23],
      [1.938,.175,.486,.011,.013,.49]
    ],0xa4733e);
    vane([
      [.119,-.399,.115,.019,.028,.07],[.231,-.336,.222,.062,.061,-.08],
      [.438,-.168,.317,.101,.087,-.21],[.662,.04,.385,.145,.121,-.36],
      [.95,.205,.402,.168,.13,-.41],[1.261,.302,.418,.147,.113,-.28],
      [1.517,.372,.44,.099,.082,.07],[1.721,.46,.478,.054,.047,.32],
      [1.886,.594,.521,.009,.012,.51]
    ],0xb8884b,[[-.47*sign,.026,0xe6c27e]]);
    return cast.finish;
  }
  const west=spray(-1),east=spray(1);
  function wall(x,z,yaw,length,hand,count){
    const c=cos(yaw),s=sin(yaw);
    for(const [key,color,kind] of courses)put(key,x,level,z,length-.004,1,1,color,kind,yaw);
    // Scale each complete spray to its share of the run. Shorter casts
    // close each end against the jamb without cutting through a feather.
    const run=hand?length:length/2;
    const beats=Array.from({length:count},(_,i)=>
      i===0||i===count-1 ? .924 : [1.042,.97,1.076,1.012][i%4]);
    const pitch=(run-.056)/beats.reduce((a,b)=>a+b,0);
    for(const dir of hand?[hand]:sides){
      const cast=dir<0?west:east;
      let u=hand?-dir*(length/2-.028):0;
      for(const beat of beats){
        const span=beat*pitch;
        cast(x+c*u,level+.28*(beat-1),z-s*u,yaw,span/2);
        u+=dir*span;
      }
    }
  }
  wall(0,-29.25,0,26.75,0,7);
  for(const side of sides){
    wall(side*21.905,-21.505,-side*PI/4,20.188,side,10);
    wall(side*29.65,0,-side*PI/2,25.93,side,13);
  }
}
