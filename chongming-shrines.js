// Freestanding screens in the two rear bays. The crown sets the datum for
// the casting; the splayed stone foot takes up the difference at the floor.
function chongmingShrines(work){
  const {geo,mat,put,surfaceGeometry}=work;
  const floor=2.147,iron=0x292f3d,blue=0x2d4259,ink=0x192436;
  const bronze=0x895e37,brass=0xbc8d51,gold=0xdab576;
  const sides=[-1,1];

  // Loft closed, clipped sections. Each course gives its elevation, half
  // span, rear and front planes. The last column lifts the cornice ends.
  function courses(name,rows,outline=[[-.85,1],[-.91,1],[-1,.61],[-1,-.61],[-.91,-1],[-.85,-1],
      [.85,-1],[.91,-1],[1,-.61],[1,.61],[.91,1],[.85,1]]){
    const xyz=[],uv=[],idx=[],n=outline.length;
    for(const [y,w,back,front,rise=0] of rows){
      const start=xyz.length/3;
      for(const [u,v] of outline){
        const a=xyz.length/3,b=start+(a-start+1)%n;
        xyz.push(u*w,y+rise*u**4,back+(v+1)*.5*(front-back));
        uv.push((a-start)/n,y);
        if(start)idx.push(a-n,a,b,a-n,b,b-n);
      }
    }
    for(const i of [0,rows.length-1]){
      const [y,,back,front]=rows[i],center=xyz.length/3;
      xyz.push(0,y,(back+front)/2);uv.push(.5,y);
      for(let j=0;j<n;j++){
        const a=i*n+j,b=i*n+(j+1)%n;
        if(i)idx.push(center,b,a);
        else idx.push(center,a,b);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,idx);
  }
  courses('wallPlumeFoot',[
    [0,2.08,-.736,.72],[.05,2.16,-.771,.764],[.23,2.16,-.771,.764],
    [.29,2.13,-.75,.741],[.41,1.98,-.636,.62],[.47,1.94,-.627,.61],
    [.63,1.94,-.627,.61],[.74,2.01,-.685,.673],[.86,2.01,-.685,.673],
    [1,1.79,-.584,.53]
  ]);
  courses('wallPlumeSill',[
    [.455,1.942,-.633,.623],[.483,1.982,-.661,.654],
    [.564,1.982,-.661,.654],[.594,1.939,-.632,.617]
  ]);
  courses('wallPlumeBack',[
    [0,1.83,-.549,.135],[.025,1.83,-.549,.135],[.09,1.71,-.51,.09],
    [.23,1.665,-.492,.075],[.7,1.665,-.492,.075],[.91,1.728,-.51,.09],
    [.97,1.818,-.541,.133],[1,1.818,-.541,.133]
  ]);
  courses('wallPlumeLintel',[
    [-.84,1.81,-.58,.414],[-.72,1.88,-.615,.51,.02],[-.624,1.88,-.615,.51,.02],
    [-.51,2.118,-.675,.603,.062],[-.394,2.118,-.675,.603,.062],
    [-.31,2.04,-.632,.56,.048],[-.203,2.307,-.709,.697,.084],
    [.048,2.4,-.727,.731,.139],[.129,2.395,-.71,.719,.145],[.18,2.293,-.625,.645,.131]
  ]);
  courses('wallPlumeLip',[
    [0,2.272,-.708,.696,.078],[.019,2.35,-.74,.738,.091],
    [.079,2.366,-.74,.738,.102],[.097,2.34,-.708,.715,.101]
  ]);

  // The jade has a broad table and a narrow ridge at the girdle. Flat
  // facets keep the cut visible in the light down the central shaft.
  const octagon=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  courses('wallPlumeJade',[
    [-.49,.028],[-.32,.293],[.075,.5],[.129,.5],[.398,.312],[.494,.117],[.508,.029]
  ].map(([y,r])=>[y,r,-r,r]),octagon);
  const jewel=geo.wallPlumeJade.toNonIndexed();
  jewel.computeVertexNormals();
  geo.wallPlumeJade=jewel;

  function screen(tall,sites){
    const h=tall?23.4:18,cap=h-(tall?1.654:1.858),fork=tall?16.14:10.978;
    const {pair,leaf,finish}=courtCasting(work,tall?'wallPlumeHigh':'wallPlumeLow');
    const feather=(profile,color,edges=[],detail=2)=>pair(profile,color,mat.steel,edges,detail);
    const gilt=(profile,color,detail=2)=>pair(profile,color,mat.gilt,[],detail);

    // Three overlapping vanes turn out at the heel. Their ridges roll
    // toward the viewer in succession, leaving a channel between folds.
    for(let i=0;i<3;i++){
      const k=i*.389,root=1.46-k*.91,c=1.331-k;
      feather([
        [root,.821+i*.334,.184+i*.051,.031,.022,-.38],
        [root-.206,1.736+i*.561,.224+i*.062,.136,.082,-.19],
        [c-.182,3.216+i*.489,.203+i*.068,.248,.143,-.087],
        [c-.148,fork*.627,.198+i*.073,.239,.147,.083],
        [c-.124,fork-.709,.201+i*.074,.236,.139,.161],
        [c+.035,fork+.918,.206+i*.071,.221,.123,.061],
        [1.452-i*.193,cap-3.259-i*.37,.215+i*.065,.119,.087,-.17],
        [1.53-i*.119,cap-1.095-i*.414,.197+i*.05,.026,.017,-.27]
      ],[ink,blue,0x22324a][i],[[.719,.027,i===1?bronze:0x53647b,i===1?mat.gilt:mat.steel]]);
    }
    feather([
      [.271,.773,.316,.119,.103],[.631,1.345,.348,.244,.157,-.25],
      [1.182,2.387,.321,.217,.143,-.27],[1.375,3.848,.269,.164,.11,-.11],
      [1.411,5.66,.158,.028,.022]
    ],blue,[[.38,.043,brass]],3);

    feather([
      [.157,.715,.368,.09,.065],[.325,1.314,.34,.185,.121,.212],
      [.524,2.053,.281,.217,.138,.256],[.655,2.972,.237,.138,.095,.233],
      [.774,4.154,.194,.018,.023]
    ],ink,[[-.47,.035,bronze]]);

    // A single raised quill forks into the two borders of the upper fan.
    leaf([[0,.673,.359,.137,.136],[0,2.1,.408,.122,.133],
      [0,4.73,.432,.086,.109],[0,fork*.714,.438,.085,.098],
      [0,fork-.936,.456,.119,.138],[0,fork+.198,.48,.175,.13],
      [0,fork+.675,.435,.047,.047]],brass,mat.gilt,[[0,.038,gold]],2);
    const spread=tall?.9:1;
    gilt([
      [.056,fork-.49,.469,.07,.081],[.148,fork+.23,.47,.122,.113],
      [.518*spread,fork+1.583,.467,.155,.138,.11],
      [1.051*spread,cap-2.531,.403,.132,.123,.21],
      [1.367,cap-1.558,.351,.092,.087,.18],[1.413,cap-.723,.265,.013,.014]
    ],gold,3);
    feather([
      [.072,fork+.17,.299,.054,.089],[.336,fork+1.858,.298,.262,.186,-.123],
      [.594,cap-2.08,.276,.388,.155,-.22],[.984,cap-1.296,.221,.303,.132,-.29],
      [1.204,cap-.568,.164,.027,.047,-.38]
    ],blue,[[-.62,.058,brass]],3);
    leaf([[0,fork+.822,.296,.047,.052],[0,cap-2.79,.342,.184,.156],
      [0,cap-1.809,.317,.378,.163],[0,cap-1.322,.263,.293,.129],
      [0,cap-.573,.186,.037,.036]],bronze,mat.gilt,[[0,.052,gold]],3);

    // Turned-up end leaves, then the smaller petals which hold the gem.
    // The rolled outer edge rises a few millimetres above the centreline.
    const tip=tall?2.284:2.375,tipY=h-(tall?.007:.0086);
    feather([
      [1.481,cap-.33,.061,.359,.336],[1.848,cap+.184,.089,.371,.268,-.25],
      [1.995,cap+.697,.13,.237,.213,-.327],[2.089,h-.284,.194,.173,.142,-.381],
      [tip,tipY,.228,.012,.011,-.21]
    ],iron,[[.338,.061,brass]],3);
    gilt([[1.178,cap-.105,.302,.19,.154],[1.539,cap+.307,.316,.196,.128],
      [1.72,cap+.806,.315,.126,.096],[tip-.278,h-.323,.282,.021,.018]],bronze,3);
    const bud=tall?.564:.653;
    feather([[.05,cap+.034,.017,.292,.349],[.382,cap+.364,.012,.247,.36],
      [bud,cap+.77,.019,.137,.225],[bud+.123,cap+1.146,.036,.031,.04]],
    iron,[[.336,.049,brass]],3);
    gilt([[.023,cap-.074,.479,.076,.122],[.139,cap+.302,.399,.124,.135],
      [.367,cap+.541,.341,.104,.112],[.556,cap+.919,.239,.026,.032]],brass,3);

    gilt([[.046,cap-.049,-.483,.079,.122],[.174,cap+.293,-.391,.139,.144],
      [.377,cap+.538,-.312,.092,.112],[.527,cap+.847,-.234,.021,.031]],bronze);
    if(tall){
      feather([[.833,cap+.099,.068,.209,.189],[1.211,cap+.361,.122,.212,.156,-.138],
        [1.446,cap+.722,.17,.122,.107,-.212],[1.501,cap+1.13,.201,.017,.021]],
      blue,[[.31,.037,brass]]);
    }

    // An iron fan and a raised spine stiffen the closed back of each bay.
    feather([[.158,1.073,-.51,.17,.099],[.572,2.828,-.506,.241,.135],
      [.899,fork*.669,-.49,.216,.134],[1.101,fork,-.494,.111,.087],
      [1.329,cap-1.251,-.504,.024,.03]],iron);
    feather([[.104,cap-.617,-.543,.088,.08],[.536,cap-1.635,-.529,.23,.159],
      [.711,cap-2.953,-.509,.164,.098],[.372,fork-.913,-.496,.093,.077],
      [.126,fork-2.942,-.489,.026,.031]],bronze);

    for(const [x,z,top,width,yaw] of sites){
      const s=width/4.8,y=top-s*h,cos=Math.cos(yaw),sin=Math.sin(yaw);
      function add(shape,u,v,d,w,height,depth,color,kind,roll=0){
        put(shape,x+(cos*u+sin*d)*s,y+v*s,z+(cos*d-sin*u)*s,
          w*s,height*s,depth*s,color,kind,yaw,roll);
      }
      const base=(y-floor)/s;
      add('wallPlumeFoot',0,-base,0,1,.889+base,1,x<0?0x535967:0x505967,mat.stoneHall);
      add('wallPlumeSill',0,-base,0,1,.889+base,1,bronze,mat.gilt);
      add('wallPlumeBack',0,.659,0,1,cap-1.288,1,0x414757,mat.stoneHall);
      add('stile',0,.5*cap,.108,3.066,cap-1.343,.187,ink,mat.steel);
      add('stile',0,.5*cap,.199,.851,cap-1.395,.33,iron,mat.steel);
      add('stile',0,.5*cap,-.542,.364,cap-1.34,.246,0x42424a,mat.steel);
      for(const sign of sides){
        // Wrap the bezel around the edge so the side view has a deep reveal.
        const u=sign*1.623;
        add('stile',u,.5*cap,-.087,.285,cap-1.43,.948,iron,mat.steel);
        add('stile',u,.5*cap,.353,.124,cap-1.586,.185,0x82878b,mat.steel);
        add('stile',u-sign*.122,.5*cap,.305,.071,cap-1.724,.144,bronze,mat.gilt);
        add('stile',u+sign*.134,.5*cap,-.154,.078,cap-1.624,.192,bronze,mat.gilt);
        add('stile',u-sign*.132,.5*cap,-.533,.103,cap-1.824,.112,bronze,mat.gilt);
        for(const v of [1.352,fork+.636,cap-1.418]){
          add('plate',u,v,-.045,.432,.277,1.137,0x565561,mat.steel);
          add('bead',u+sign*.214,v,-.154,.131,.185,.185,brass,mat.gilt);
          add('shield',u,v,.526,.25,.368,.103,brass,mat.gilt);
          add('shield',u,v,-.616,.213,.309,.086,bronze,mat.gilt);
        }
      }
      add('wallPlumeLintel',0,cap,0,1,1,1,iron,mat.steel);
      add('wallPlumeLip',0,cap-.222,0,1,1,1,bronze,mat.gilt);
      add('plate',0,cap-.015,0,1.211,.639,1.482,0x454147,mat.steel);
      add('wallPlumeJade',0,cap+.815,.041,2*bud,1.33,.944,tall?0x2c8393:0x327682,mat.china);
      for(const sign of sides){
        add('shield',0,cap-.074,sign*.737,.508,.512,.061,brass,mat.gilt);
        add('shield',0,cap-.074,sign*.754,.304,.309,.044,ink,mat.steel);
        add('shield',0,cap-.074,sign*.771,.136,.137,.019,gold,mat.gilt);
      }
      for(const v of [2.038,fork,cap-1.889]){
        add('shield',0,v,-.671,.614,1.416,.137,bronze,mat.gilt);
        add('shield',0,v,-.702,.437,1.051,.094,blue,mat.steel);
        add('bead',0,v,-.746,.16,.172,.062,brass,mat.gilt);
      }
      add('shield',0,fork+.107,.557,.423,.967,.188,gold,mat.gilt);
      add('wallPlumeJade',0,fork+.132,.619,.257,.613,.165,0x286478,mat.china);
      finish(x,y,z,yaw,s);
    }
  }
  screen(false,[[-11.96,-26.82,20.412,4.863,.28],[14.46,-26.21,20.159,4.796,-.56]]);
  screen(true,[[-6.612,-27.77,25.19,4.722,0],[8.316,-27.77,25.334,4.712,0]]);
}
