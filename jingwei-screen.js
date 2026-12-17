function jingweiScreen(work){
  const {T,geo,mat,put,sides}=work;
  const {head,high,back}=jingweiPlan;
  const {pair,finish}=courtCasting(work,'jwScreenFillet');
  const ebony=0x302427,ink=0x211c23,black=0x302e32,slate=0x40393a;
  const bronze=0x855536,ochre=0xb47c40,gold=0xd7a550,light=0xeec47b;
  const jade=0x236363,blue=0x26a6ae;

  // Section depths are measured out from the plaster. Both returns of
  // a cut panel are solid, including the reveal around each opening.
  const lay=(name,x,y,z,w,h,d,color,kind)=>
    put('jwScreen'+name,head+x,y,back+z,w,h,d,color,kind);
  function panel(name,outline,a,b,bevel,color,kind,mirror=true){
    const paths=(mirror?sides:[1]).map(s=>new T.Shape(outline.map(([x,y])=>new T.Vector2(s*x,y))));
    geo['jwScreen'+name]=new T.ExtrudeGeometry(paths,{
      depth:b-a-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2
    });
    lay(name,0,0,a+bevel,1,1,1,color,kind);
  }
  const whole=half=>half.concat(half.slice().reverse().map(([x,y])=>[-x,y]));
  geo.jwScreenStep=chamferedBlock(T,.014,.15,.035);
  geo.jwScreenPost=chamferedBlock(T,.041,.005,.081);
  geo.jwScreenTrim=chamferedBlock(T,.085,.014,.13);

  // The tenoned spine and the two wing backs bear on the wall. The
  // aperture under each wing follows the outside of its lamp socket.
  lay('Post',0,(high+9.326)/2,.118,.518,9.326-high,.26,ebony,mat.lacquer);
  lay('Step',0,high+.093,.391,1.51,.186,.797,ink,mat.lacquer);
  lay('Step',0,high+.196,.388,1.426,.032,.774,ochre,mat.gilt);
  lay('Step',0,high+.253,.383,1.38,.096,.76,ebony,mat.lacquer);
  panel('Pedestal',whole([[.642,1.397],[.532,1.557],[.381,1.824],[.359,2.067]]),
    .08,.731,.024,black,mat.lacquer,false);
  panel('Wing',[
    [.345,1.339],[.299,2.064],[.781,2.153],[.984,2.355],[1.04,2.659],
    [.955,2.921],[.661,3.257],[.53,3.607],[.709,4.163],[.968,4.461],
    [1.32,5.988],[1.456,7.237],[1.428,8.008],[2.125,7.219],[2.103,3.341],
    [1.375,2.648],[.939,2.138],[.619,1.339]
  ],-.011,.204,.023,ebony,mat.lacquer);
  panel('Flight',[
    [.805,3.455],[.956,4.213],[1.587,6.835],[2.116,6.131],[2.114,3.421],
    [1.262,2.689],[1.069,2.854]
  ],.177,.271,.016,black,mat.steel);
  panel('Shoulder',[
    [1.601,6.944],[1.454,7.927],[2.117,7.182],[2.113,6.243]
  ],.182,.269,.012,ochre,mat.gilt);
  panel('Quill',[
    [1.014,4.244],[1.617,6.672],[2.036,6.085],[1.341,4.404]
  ],.251,.305,.011,slate,mat.lacquer);
  panel('Vane',[
    [1.012,3.443],[1.486,4.248],[2.055,5.448],[2.073,4.792],[1.16,3.353]
  ],.255,.295,.009,slate,mat.steel);

  // The angular flight feathers fold towards the smooth scrolls at the
  // waist. A chased ridge on the longest stem catches side light.
  pair([[.859,3.773,.294,.023,.022],[1.008,4.303,.326,.047,.044],
    [1.346,5.698,.327,.038,.039],[1.611,6.894,.302,.044,.042],
    [1.556,7.319,.268,.021,.022],[1.465,7.892,.263,.008,.013]],
    gold,mat.gilt,[[0,.009,light]],3);
  pair([[1.595,6.885,.295,.043,.036],[1.76,6.697,.297,.036,.034],
    [2.089,6.185,.282,.022,.023],[2.115,5.903,.262,.011,.014]],gold,mat.gilt);
  pair([[1.548,7.618,.264,.006,.012],[1.741,7.149,.276,.037,.024],
    [1.971,6.78,.277,.024,.021],[2.074,6.485,.268,.009,.012]],bronze,mat.gilt,
    [[0,.01,light]]);
  pair([[1.557,6.468,.3,.012,.014],[1.689,6.558,.318,.018,.02],
    [1.928,6.266,.313,.01,.015],[2.043,6.093,.305,.004,.009]],ochre,mat.gilt);
  pair([[.591,4.62,.251,.017,.024],[.844,4.557,.248,.028,.03],
    [1.12,4.572,.272,.017,.026]],ochre,mat.gilt);
  pair([[.83,4.221,.296,.024,.021],[1.05,4.262,.327,.027,.027],
    [1.399,4.309,.323,.021,.022],[1.557,4.661,.32,.022,.022],
    [2.083,6.143,.286,.011,.015]],gold,mat.gilt,[],3);
  for(const [x,y,bend,tip,w]of [
    [1.015,3.556,4.656,5.574,.029],
    [1.069,3.426,4.383,4.944,.015],
    [1.194,3.267,3.997,4.606,.027],
    [1.168,3.134,3.696,3.991,.012],
    [1.155,3.012,3.392,3.816,.025]
  ]){
    pair([[x,y,.318,w*.58,.017],[1.322,y+.204,.321,w,.025],
      [2.016,bend,.313,w*.79,.021],[2.064,tip,.276,w*.27,.009]],
      gold,mat.gilt,[],3);
  }
  pair([[.47,1.424,.206,.014,.02],[.787,2.035,.224,.029,.028],
    [1.105,2.549,.238,.052,.044],[1.511,2.94,.26,.062,.047],
    [2.103,3.414,.261,.029,.022]],jade,mat.china,[[.28,.013,blue,mat.aqua]]);

  // A gilt back with two recessed bronze beds. The cyan cores follow
  // the narrowing channels up to their separate turned-out finials.
  panel('Stile',whole([[.207,3.027],[.619,3.671],[.637,8.739],[.549,9.273]]),
    .039,.291,.027,ink,mat.lacquer,false);
  panel('Gilt',whole([[.163,3.143],[.543,3.68],[.57,8.703],[.478,9.206]]),
    .263,.367,.018,gold,mat.gilt,false);
  for(const s of sides){
    lay('Trim',s*.593,6.253,.308,.038,5.052,.065,ochre,mat.gilt);
    lay('Trim',s*.356,6.143,.371,.024,4.744,.022,ochre,mat.gilt);
  }
  pair([[.189,3.143,.373,.052,.04],[.204,3.746,.375,.097,.045],
    [.187,4.91,.376,.083,.045],[.178,7.777,.375,.071,.043],
    [.178,8.398,.375,.069,.041],[.238,8.706,.371,.063,.039],
    [.371,8.878,.366,.016,.02]],bronze,mat.steel,
    [[-.81,.012,light],[.81,.012,light]]);
  pair([[.19,3.174,.412,.018,.02],[.202,3.705,.412,.056,.031],
    [.188,4.926,.414,.048,.03],[.178,7.835,.412,.038,.03],
    [.178,8.407,.412,.037,.028],[.239,8.703,.407,.031,.023],
    [.357,8.852,.385,.01,.012]],blue,mat.aqua,[[-.6,.01,jade,mat.china]]);
  pair([[.31,7.017,.366,.011,.014],[.27,7.247,.38,.032,.022],
    [.332,7.436,.374,.009,.014]],jade,mat.china,[[.25,.007,gold]]);
  pair([[.058,8.254,.362,.006,.009],[.085,8.611,.375,.024,.021],
    [.063,8.866,.365,.011,.014]],ochre,mat.gilt);
  lay('Step',0,9.273,.212,1.323,.112,.44,ebony,mat.lacquer);
  lay('Step',0,9.202,.21,1.247,.042,.424,ochre,mat.gilt);

  // The porcelain lenses sit in stepped bezels carried directly by the
  // wall, behind the open space between the inner and outer scrolls.
  geo.jwScreenPearl=new T.SphereGeometry(.5,40,22);
  geo.jwScreenSocket=new T.CylinderGeometry(.5,.477,1,44).rotateX(Math.PI/2);
  geo.jwScreenRim=new T.TorusGeometry(.5,.031,8,44);
  for(const s of sides){
    const x=s*.601,y=2.633;
    lay('Socket',x,y,.084,.783,.783,.185,ink,mat.lacquer);
    lay('Socket',x,y,.174,.724,.724,.076,bronze,mat.gilt);
    lay('Rim',x,y,.214,.664,.664,.621,light,mat.gilt);
    lay('Pearl',x,y,.224,.647,.647,.214,0xfff1cf,mat.pearl);
  }

  panel('Yoke',[
    [.144,2.786],[.336,3.746],[.458,3.768],[.977,3.191],[.837,2.995],[.536,3.069]
  ],.143,.373,.012,jade,mat.china);
  pair([[.283,2.952,.391,.021,.022],[.412,3.101,.399,.031,.035],
    [.665,3.088,.397,.022,.025],[.922,2.941,.365,.013,.024]],light,mat.gilt);
  pair([[.19,3.116,.429,.027,.029],[.354,3.402,.426,.041,.039],
    [.588,3.692,.391,.022,.025]],ochre,mat.gilt);
  // A small gilt boss locks each triangular enamel cheek to its back.
  for(const s of sides){
    lay('Socket',s*.501,3.266,.38,.123,.123,.044,ochre,mat.gilt);
    lay('Rim',s*.501,3.266,.402,.106,.106,.239,light,mat.gilt);
    lay('Socket',s*.501,3.266,.404,.068,.068,.024,jade,mat.china);
  }
  pair([[.448,3.164,.374,.009,.014],[.593,3.237,.388,.019,.022],
    [.55,3.397,.379,.013,.017],[.569,3.514,.368,.006,.012]],gold,mat.gilt);
  pair([[.373,1.438,.392,.019,.023],[.515,1.885,.393,.063,.047],
    [.743,2.217,.404,.058,.043],[1.074,2.417,.444,.032,.036]],
    ochre,mat.gilt,[[0,.013,light]]);
  pair([[.383,3.562,.393,.022,.029],[.519,4.118,.374,.108,.073],
    [.652,4.552,.348,.084,.058],[.591,5.161,.264,.021,.029]],
    jade,mat.china,[[.612,.016,light]]);
  pair([[.378,4.473,.385,.017,.024],[.654,4.284,.398,.044,.031],
    [.861,4.09,.399,.046,.039],[1.084,3.796,.382,.018,.025]],light,mat.gilt);

  // One continuous curved casting forms the cupped foot, broad gold
  // blade and return of each scroll. The shoulder turns in section as
  // it rises, carrying the dark incision between the two bright edges.
  pair([[.213,2.22,.475,.042,.049], [.418,2.148,.483,.097,.083],
    [.774,2.172,.484,.085,.081],[1.082,2.347,.498,.078,.079],
    [1.213,2.68,.507,.105,.092,.057],[1.111,3.041,.51,.225,.137,.121],
    [.979,3.432,.487,.323,.162,.217],[.884,3.682,.473,.315,.153,.212],
    [.819,3.906,.452,.211,.125,.186],
    [.737,4.127,.431,.091,.092,.098],[.594,4.399,.419,.072,.062],
    [.495,4.762,.388,.046,.043],[.492,5.063,.36,.011,.026]],
    gold,mat.gilt,[[-.812,.017,ochre],[-.661,.014,light],[.759,.021,light]],5);
  pair([[1.175,2.695,.584,.006,.014],[1.07,3.012,.639,.019,.024],
    [.863,3.397,.648,.038,.03],[.773,3.673,.623,.021,.022],
    [.792,3.908,.577,.008,.014]],ochre,mat.gilt,[[.59,.009,light]]);

  // The two chased halves of the lower plaque are keyed into a raised
  // black frame. Its foot sits in the socket of the stepped plinth.
  lay('Post',0,2.52,.439,.657,1.486,.567,ebony,mat.lacquer);
  lay('Post',0,2.528,.71,.595,1.378,.083,bronze,mat.steel);
  for(const s of sides){
    lay('Trim',s*.329,2.585,.631,.018,1.247,.026,ochre,mat.gilt);
    lay('Trim',s*.139,2.533,.75,.255,1.307,.049,gold,mat.gilt);
    lay('Trim',s*.305,2.526,.722,.047,1.37,.083,ink,mat.lacquer);
    lay('Trim',s*.277,2.526,.765,.015,1.342,.021,light,mat.gilt);
  }
  for(const y of [1.852,3.211])
    lay('Step',0,y,.728,.652,.044,.123,ebony,mat.lacquer);
  for(let i=0;i<5;i++){
    const y=1.928+i*.211;
    pair([[.027,y,.776,.009,.009],[.117,y+.079,.781,.029,.016],
      [.204,y+.17,.78,.023,.014],[.235,y+.237,.774,.006,.007]],
      i%2?light:ochre,mat.gilt,[],3);
  }
  lay('Socket',0,1.537,.736,.181,.181,.035,bronze,mat.gilt);
  lay('Rim',0,1.537,.757,.156,.156,.237,light,mat.gilt);
  lay('Socket',0,1.537,.755,.119,.119,.022,jade,mat.china);
  pair([[.044,1.473,.728,.022,.023],[.258,1.557,.739,.034,.027],
    [.408,1.772,.731,.024,.021],[.389,1.838,.708,.012,.017]],ochre,mat.gilt);

  finish(head,0,back);
}
