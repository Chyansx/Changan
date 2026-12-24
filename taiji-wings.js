// The rising apron, jade corbels and dado on the two returns of the dais.
// Distances are local metres. The matching wall and the stair are separate.
function taijiWings(work){
  const {T,geo,mat,put,sides,surfaceGeometry}=work;
  const {sin,cos,PI,min}=Math;
  const {ink,pine,umber,ebony,oxide,bronze,brass,ochre,leaf,wire,
    verdigris,jade}=taijiPaint;
  const casting=courtCasting(work,'tjWingChase');
  const mix=(a,b,t)=>a+(b-a)*t;
  const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  function spline(knots){
    const c=new T.CatmullRomCurve3(knots.map(p=>new T.Vector3(...p)),false,'catmullrom',.44);
    return t=>c.getPoint(t).toArray();
  }
  // Loft between two surveyed arrises. A front can be crowned without
  // bending the rear tenon out of the flat bed cut into the masonry.
  function loft(low,high,crown=0){
    const a=spline(low),b=spline(high);
    return (t,v)=>{
      const p=blend(a(t),b(t),v);
      p[2]+=crown*sin(PI*v);
      return p;
    };
  }
  // Cross section goes from the heel up the back, then back down over
  // the face. The two sides share a mesh, with opposite triangle winding.
  // End grain uses separate normals so a closed end cannot dent the face.
  function course(key,spine,count,profile,color,kind){
    const xyz=[],uv=[],idx=[],n=profile.length,stride=n+2;
    const rings=[];
    for(let i=0;i<=count;i++){
      const row=profile.map(([v,d])=>{
        const p=spine(i/count,v);
        p[2]=d===null?-11.283:p[2]+d;
        return p;
      });
      rings.push(row);
    }
    for(const sign of sides){
      const tri=sign>0?(a,b,c)=>idx.push(a,b,c):(a,b,c)=>idx.push(a,c,b);
      const add=(p,u,v)=>{xyz.push(sign*p[0],p[1],p[2]);uv.push(u,v)};
      for(let i=0;i<=count;i++){
        const start=xyz.length/3;
        // The rear arrises form sharp corners, unlike the rolled front.
        for(let j=0;j<stride;j++)add(rings[i][j%n],i/count,profile[j%n][0]);
        if(!i)continue;
        for(let j=1;j<=n;j++){
          const a=start+j,b=j===n-1?start:a+1;
          tri(a-stride,b-stride,b);tri(a-stride,b,a);
        }
      }
      for(const i of [0,count]){
        const row=rings[i],start=xyz.length/3;
        const centre=blend(blend(row[0],row[1],.5),blend(row[2],row[n-1],.5),.5);
        for(let j=0;j<n;j++)add(row[j],profile[j][0],row[j][2]);
        add(centre,(profile[0][0]+profile[1][0])*.5,centre[2]);
        for(let j=0;j<n;j++){
          const a=start+j,b=start+(j+1)%n;
          if(i)tri(start+n,a,b);
          else tri(start+n,b,a);
        }
      }
    }
    const name='tjWing'+key;
    if(!geo[name])geo[name]=surfaceGeometry(xyz,uv,idx);
    put(name,0,0,0,1,1,1,color,kind);
  }
  // The face of each band rolls back into its seat. Small polished lands
  // either side of the bevel catch the light separately from the broad face.
  function band(spine,count){
    return (key,lo,hi,back,front,color,kind,bevel=.024,divisions=2,bow=0)=>{
      const r=min(bevel,(hi-lo)*.205),d=back===null?bevel:min(bevel,(front-back)*.42);
      const rim=[[lo,back],[hi,back],[hi,front-d],[hi-.25*r,front-.32*d]];
      for(let i=0;i<=divisions;i++){
        const s=i/divisions;
        rim.push([mix(hi-r,lo+r,s),front+4*bow*s*(1-s)]);
      }
      rim.push([lo+.25*r,front-.32*d],[lo,front-d]);
      course(key,spine,count,rim,color,kind);
    };
  }

  // At the inner end the heel drops below the wing and the lip curls up.
  // Outboard, the face gets deeper as it rises to the terminal stile.
  const apron=loft([
    [7.71,4.24,-9.98],[8.31,4.076,-9.76],[9.22,4.12,-9.62],
    [11.47,4.402,-9.49],[15.48,4.507,-9.42],[19.17,4.57,-9.36],
    [22.94,4.719,-9.31],[26.24,5.107,-9.395]
  ],[
    [7.095,7.39,-10.416],[7.81,6.943,-10.02],[8.92,7.062,-9.684],
    [11.42,8.118,-9.245],[15.5,9.738,-8.963],[19.28,11.06,-8.734],
    [23.07,12.148,-8.575],[26.24,13.412,-8.514]
  ],.122);
  const gold=band(apron,84);
  gold('Heart',0,1,null,-.116,ebony,mat.ebony,.021,12);
  gold('Undercut',.004,.095,-.177,.018,0x684433,mat.bronze,.019,4,.012);
  gold('HeelWire',.019,.039,-.013,.058,ochre,mat.inlay,.01);
  gold('Heel',.091,.221,-.152,-.013,0xb88955,mat.burnished,.016,5,.018);
  gold('Reed',.205,.239,-.143,.047,leaf,mat.gilt,.013,4,.021);
  gold('Quirk',.24,.261,-.144,-.027,0x795133,mat.bronze,.008);
  gold('Gilding',.259,.794,-.154,.019,0xd1a464,mat.gilt,.012,16,.061);
  gold('UpperWire',.772,.79,.002,.058,wire,mat.inlay,.006,3,.01);
  gold('Shade',.795,.858,-.16,-.026,0x845d39,mat.bronze,.013,4,-.01);
  gold('Cove',.849,.953,-.15,.011,0xbc905b,mat.burnished,.011,6,.034);
  gold('Lip',.935,1.017,-.186,.088,0x5b3931,mat.sandal,.013,5,.029);
  gold('LipFillet',.95,.968,.06,.147,ochre,mat.inlay,.006,3,.009);
  gold('LipEdge',.996,1.028,-.118,.129,0x92704a,mat.bronze,.01,4,.012);

  // The load from the gilded plate spreads out along a cranked lintel.
  // Its broad tenon enters the stonework behind both bands of brass.
  const elbow=loft([
    [9.47,1.61,-9.205],[9.872,2.305,-9.028],[10.61,3.187,-8.937],
    [11.133,3.763,-8.873],[11.52,3.944,-8.879],[12.88,3.984,-8.902],
    [16.98,4.019,-8.971],[21.52,4.084,-9.011],[24.514,4.113,-9.007],[26.225,4.14,-8.99]
  ],[
    [8.14,2.122,-9.148],[8.624,2.856,-8.991],[9.468,3.84,-8.883],
    [10.178,4.525,-8.828],[10.929,4.688,-8.829],[12.827,4.634,-8.852],
    [17.02,4.692,-8.89],[21.50,4.8,-8.921],[24.53,4.986,-8.902],[26.225,5.285,-8.818]
  ]);
  const knee=band(elbow,81);
  knee('Bracket',0,1,-1.28,-.102,ink,mat.ebony,.045);
  knee('Beak',.006,.17,-.18,.023,0x45535a,mat.ashlar,.031);
  knee('BottomKey',.155,.217,-.123,.042,brass,mat.bronze,.022);
  knee('Face',.236,.694,-.161,.035,0xb88b52,mat.burnished,.039,4,.008);
  knee('Key',.312,.368,.013,.061,leaf,mat.gilt,.018);
  knee('Check',.558,.592,.009,.057,0x946435,mat.bronze,.012);
  knee('Shoulder',.724,.971,-.164,.007,0x57443a,mat.oak,.028);
  knee('TopKey',.85,.927,-.038,.053,ochre,mat.inlay,.024);
  knee('Drip',.933,1.023,-.201,.055,bronze,mat.bronze,.022,4,.012);

  // Stone courses below the lintel, with the wider vertical joints offset
  // between the two lifts. No daylight through the joints at the return.
  const blocks={
    tjWingStone:[.011,.019,.066],tjWingSill:[.002,.097,.027],
    tjWingPanel:[.012,.003,.087],tjWingPlinth:[.037,.091,.045]
  };
  for(const [name,cut] of Object.entries(blocks)){
    if(!geo[name])geo[name]=chamferedBlock(T,...cut);
  }
  // Opposite faces of the same block are specified as absolute dimensions
  // so courses of different thickness can terminate in one wall rebate.
  function block(shape,x0,x1,y0,y1,z0,z1,tint,kind){
    for(const s of sides)put(shape,s*(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,
      x1-x0,y1-y0,z1-z0,tint,kind);
  }
  const sill=(...args)=>block('tjWingSill',...args);
  const pier=(...args)=>block('tjWingPlinth',...args);
  const upright=(...args)=>block('stile',...args);
  const basalt=0x465059,shadow=0x303940,silt=0x736f6b;
  block('tjWingStone',8.4,28.797,0,4.264,-11.316,-9.736,shadow,mat.ashlar);
  for(const [lo,hi,z,tint,k] of [
    [0,.187,-9.074,shadow,mat.ashlar],[.183,.382,-9.193,basalt,mat.ashlar],
    [.375,.465,-9.276,silt,mat.ashlar],[.448,.517,-9.345,ink,mat.iron],
    [1.71,1.844,-9.384,shadow,mat.ashlar],[1.84,1.948,-9.297,silt,mat.ashlar],
    [1.941,2.088,-9.258,0x956e47,mat.bronze],[2.08,2.135,-9.23,leaf,mat.inlay],
    [2.127,2.274,-9.329,0x5e5955,mat.ashlar],[3.745,3.862,-9.34,ink,mat.ashlar],
    [3.856,3.966,-9.238,0xa27b4f,mat.burnished],[3.949,4.169,-9.197,basalt,mat.ashlar]
  ])sill(8.552,28.784,lo,hi,-9.921,z,tint,k);
  function stones(xs,y0,y1,depth,colors){
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1]+.006,b=xs[i]-.006;
      block('tjWingStone',a,b,y0,y1,-9.828,depth+.005*sin(4*i),colors[i%colors.length],mat.ashlar);
    }
  }
  stones([8.528,10.82,13.835,16.912,19.875,22.641,25.607,28.742],.484,1.739,-9.522,
    [0x545353,0x595757,0x535356,0x585656]);
  const bays=[8.496,12.158,15.573,18.915,22.406,25.964,28.743];
  stones(bays,2.235,3.82,-9.558,[0x48515a,0x4c555c,0x485258]);
  for(let i=1;i<bays.length;i++){
    const a=bays[i-1],b=bays[i],w=b-a;
    const edge=(x,y)=>sill(a+.115,b-.115,x,y,-9.619,-9.471,0x796042,mat.bronze);
    edge(2.42,2.462);edge(3.545,3.587);
    for(const x of [a+.137,b-.137]){
      upright(x-.022,x+.022,2.45,3.562,-9.61,-9.476,0x826849,mat.bronze);
    }
    // Shallow foliate spandrels, cut from the same dark bed as the stone.
    // The stems occupy the corners, leaving most of each panel uncarved.
    if(i===1||i===6)continue;
    for(const [x,dir] of [[a+.15,1],[b-.15,-1]]){
      const f=dir*w/3.5;
      const sprig=knots=>knots.map(([dx,y,r])=>[x+dx*f,y,-9.562,r,.012+.32*r]);
      casting.pair(sprig([[.009,3.02,.024],[.054,3.297,.053],[.146,3.409,.067],
        [.33,3.448,.065],[.61,3.394,.039],[.841,3.398,.004]]),
        0x5a6364,mat.ashlar,[],5);
      casting.pair(sprig([[.128,3.353,.018],[.246,3.226,.042],[.404,3.212,.053],
        [.596,3.301,.004]]),0x6a6b63,mat.ashlar,[],5);
      casting.pair(sprig([[.012,2.506,.014],[.124,2.605,.065],[.24,2.645,.037],
        [.406,2.625,.004]]),0x79705e,mat.ashlar,[],4);
    }
  }

  // The toe of the S-shaped shoe is let into the high platform. Its rear
  // half is bedded in the wall and its front lip clears the rail return.
  pier(6.719,9.614,0,1.859,-11.305,-8.712,basalt,mat.ashlar);
  pier(6.633,9.622,1.812,1.985,-11.275,-8.626,silt,mat.ashlar);
  pier(6.713,9.43,1.973,2.165,-11.283,-8.7,shadow,mat.ashlar);
  pier(6.812,9.283,2.149,2.229,-11.25,-8.771,brass,mat.bronze);
  pier(6.786,9.18,2.21,2.401,-11.256,-8.76,0x37484c,mat.ashlar);
  pier(6.712,9.143,2.369,2.466,-11.213,-8.668,ochre,mat.burnished);
  pier(6.77,9.073,2.439,2.601,-11.21,-8.699,0x4b3931,mat.bronze);
  block('tjWingStone',7.266,8.731,2.372,4.14,-11.29,-10.433,0x37464c,mat.ashlar);

  // Tongues, recessed panels and the bronze tread on the tops of the
  // uprights remain visible when looking back along the wall from above.
  const posts=[7.475,9.116,11.632,14.585,17.521,20.443,23.383,26.279,28.548];
  for(let i=0;i<posts.length;i++){
    const x=posts[i];
    const y=14.136+.073*cos(i*2.7),foot=4.025;
    upright(x-.172,x+.172,foot,y,-11.274,-10.65,0x422f2c,mat.ebony);
    upright(x-.127,x+.127,foot+.043,y-.097,-10.741,-10.576,i%3===0?oxide:umber,mat.lacquer);
    for(const d of [-.094,.094]){
      upright(x+d-.012,x+d+.012,foot+.14,y-.167,-10.61,-10.558,brass,mat.inlay);
    }
    pier(x-.228,x+.228,y-.135,y+.023,-11.24,-10.535,0x715235,mat.bronze);
    pier(x-.205,x+.205,y+.006,y+.127,-11.223,-10.57,ebony,mat.oak);
    if(i===0)continue;
    const a=posts[i-1]+.14,b=x-.14;
    block('tjWingPanel',a,b,foot+.032,y-.047,-11.247,-10.983,
      i%3===0?0x505664:0x434e58,mat.wallBlue);
    for(const u of [a+.116,b-.116]){
      upright(u-.062,u+.062,foot+.113,y-.11,-11.036,-10.852,ink,mat.oak);
      upright(u-.018,u+.018,foot+.12,y-.135,-10.91,-10.835,0x705238,mat.bronze);
    }
    sill(a,b,y-.276,y-.132,-11.025,-10.824,pine,mat.polychrome);
    sill(a,b,y-.159,y-.111,-10.912,-10.807,0x926947,mat.inlay);
  }

  // The flared end post keys into all three structural levels.
  const stop=loft([
    [27.434,.309,-8.542],[27.442,1.723,-8.408],[27.071,3.578,-8.53],
    [26.975,5.812,-8.587],[26.972,9.332,-8.501],[27.03,12.432,-8.366],[27.253,14.233,-8.202]
  ],[
    [25.196,.309,-8.54],[25.262,1.723,-8.406],[25.731,3.578,-8.502],
    [25.822,5.812,-8.541],[25.834,9.332,-8.468],[25.768,12.432,-8.337],[25.556,14.233,-8.2]
  ]);
  const end=band(stop,48);
  end('Jamb',0,1,null,-.022,ink,mat.oak,.045);
  end('JambCentre',.24,.76,-.105,.03,oxide,mat.lacquer,.022,6,.053);
  for(const [side,v] of [['Outer',.136],['Inner',.864]]){
    end('Flute'+side,v-.131,v+.131,-.064,.121,pine,mat.polychrome,.043,5,.021);
    end('Thread'+side,v-.069,v-.042,.097,.166,0xb4844d,mat.burnished,.012);
    end('Lace'+side,v+.03,v+.083,.093,.162,brass,mat.inlay,.021);
  }
  pier(25.043,27.602,0,.261,-11.316,-8.165,shadow,mat.ashlar);
  pier(25.081,27.556,.239,.412,-11.309,-8.187,0x6e6254,mat.ashlar);
  pier(25.124,27.509,.395,.464,-11.278,-8.174,brass,mat.bronze);
  pier(25.41,27.405,14.118,14.308,-11.31,-8.012,0x744f38,mat.bronze);
  pier(25.493,27.32,14.274,14.395,-11.267,-8.047,ink,mat.ebony);

  // Two mortise covers on the red stile. The lips turn back into the
  // lacquer and each raised leaf ends in the shoulder of a square peg.
  for(const t of [.346,.845]){
    const [x,y,z]=stop(t,.5);
    for(const dir of [-1,1]){
      const tip=dir*(t<.5?.96:1.04);
      casting.pair([
        [x,y+.017*tip,z+.081,.122,.042],[x,y+.165*tip,z+.097,.129,.052],
        [x,y+.303*tip,z+.107,.071,.037],[x,y+.457*tip,z+.083,.012,.02]
      ],0x835738,mat.bronze,[],6);
      casting.pair([
        [x,y+.048*tip,z+.132,.059,.022],[x,y+.154*tip,z+.142,.079,.026],
        [x,y+.263*tip,z+.141,.038,.019],[x,y+.354*tip,z+.123,.006,.014]
      ],0xa67842,mat.burnished,[[0,.009,0xe3bd7a,mat.gilt]],5);
    }
    for(const sign of sides){
      put('plate',sign*x,y,z+.124,.211,.211,.083,0x604733,mat.bronze,0,PI/4);
      put('plate',sign*x,y,z+.165,.143,.143,.062,0xaf864d,mat.inlay,0,PI/4);
      put('plate',sign*x,y,z+.197,.086,.086,.025,0x4e6760,mat.celadon,0,PI/4);
    }
  }

  // Jade corbel. The broad shoe turns out, thins at the neck and turns
  // back into the rebate at the end of the apron. The raised bronze edge
  // shares the same stations so its highlights continue around both bends.
  const shoe=[
    [7.718,2.284,-9.803,.782,.795,-.057],
    [7.873,2.963,-9.631,.701,.788,-.009],
    [7.887,3.535,-9.563,.603,.774,.042],
    [7.745,4.022,-9.565,.515,.749,.072],
    [7.467,4.514,-9.647,.399,.687,.12],
    [7.182,5.013,-9.804,.301,.538,.13],
    [7.049,5.662,-9.978,.244,.453,.101],
    [7.011,6.338,-10.217,.228,.391,.061],
    [6.943,6.92,-10.394,.253,.367,.028],
    [6.94,7.42,-10.53,.302,.39,0],
    [7.144,7.908,-10.606,.279,.33,-.073],
    [7.594,8.398,-10.628,.177,.227,-.212],
    [7.896,8.88,-10.588,.027,.059,-.32]
  ];
  casting.pair(shoe,0x29625d,mat.celadon,[
    [-.872,.037,leaf],[-.762,.019,bronze,mat.bronze],
    [.041,.016,jade,mat.celadon],[.746,.019,brass,mat.inlay],[.895,.049,ochre,mat.burnished]
  ],9);
  // A return flange closes the joint behind the jade. The gilt fillet
  // emerges from the shoe, then disappears into the lower edge of the lip.
  casting.pair([
    [8.263,2.295,-10.039,.591,.976],[8.49,3.062,-9.831,.527,.878],
    [8.544,3.653,-9.769,.502,.857],[8.365,4.155,-9.74,.458,.802],
    [7.965,4.715,-9.91,.413,.734],[7.648,5.403,-10.032,.388,.664],
    [7.448,6.066,-10.212,.371,.584],[7.338,6.729,-10.393,.34,.517],
    [7.262,7.164,-10.437,.25,.44],[7.177,7.485,-10.492,.116,.173]
  ],0x745038,mat.bronze,[[-.48,.041,wire],[.31,.069,ochre,mat.burnished]],7);
  casting.pair([
    [7.356,2.431,-9.324,.286,.217,-.12],[7.487,2.942,-9.135,.24,.214,-.061],
    [7.593,3.54,-8.984,.199,.204,.023],[7.554,3.954,-8.928,.157,.15,.079],
    [7.343,4.372,-9.055,.129,.15,.107],[7.158,4.78,-9.241,.086,.129,.081],
    [7.042,5.222,-9.482,.059,.093,.055],[6.991,5.651,-9.586,.016,.047,.021]
  ],0x39817a,mat.celadon,[[-.579,.018,brass,mat.inlay],[.216,.026,jade,mat.celadon]],7);
  // Asymmetric leaf tips fold towards the centre and up into the light.
  casting.pair([
    [7.22,7.032,-10.427,.161,.184],[7.093,7.409,-10.261,.211,.263,-.029],
    [7.166,7.782,-10.184,.265,.224,-.131],[7.446,8.068,-10.182,.243,.208,-.259],
    [7.842,8.238,-10.123,.162,.135,-.392],[8.341,8.554,-10.037,.021,.034,-.48]
  ],verdigris,mat.celadon,[[-.7,.029,ochre,mat.inlay],[.19,.024,jade,mat.celadon]],8);
  casting.pair([
    [7.192,7.228,-10.553,.126,.184,-.085],[7.051,7.516,-10.428,.203,.224,-.14],
    [6.894,7.691,-10.395,.134,.161,-.235],[6.721,7.763,-10.401,.092,.122,-.264],
    [6.59,7.822,-10.418,.012,.035,-.372]
  ],0x417c71,mat.celadon,[[-.27,.022,leaf]],8);
  casting.pair([
    [7.043,7.24,-10.438,.101,.148],[7.284,7.458,-10.207,.167,.177],
    [7.622,7.559,-10.076,.125,.129],[7.991,7.727,-9.945,.077,.102],
    [8.331,8.056,-9.801,.009,.023]
  ],0x294e4d,mat.celadon,[[.5,.023,brass,mat.inlay]],7);

  // The chasing dies into the gold field before the first full bay.
  // Each tendril is cut along the actual curved surface of the apron.
  function field(t,v){
    const p=apron(t,v),s=(v-.271)/.511;
    p[2]+=.018+4*.061*s*(1-s);
    return p;
  }
  function chase(from,to,points,color,kind,wireEdge=false){
    const path=points.map(([u,v,r,depth])=>[...field(mix(from,to,u),v),r,depth]);
    casting.pair(path,color,kind,wireEdge?[[.482,.012,leaf]]:[],5);
  }
  chase(.013,.429,[
    [0,.694,.047,.038],[.135,.604,.097,.046],[.278,.524,.105,.054],
    [.405,.469,.082,.046],[.531,.434,.062,.032],[.676,.414,.038,.023],
    [.825,.388,.024,.016],[1,.357,.006,.009]
  ],0xba8a4c,mat.burnished,true);
  chase(.121,.36,[
    [0,.539,.018,.024],[.184,.578,.063,.029],[.399,.582,.068,.035],
    [.625,.564,.052,.025],[.785,.55,.033,.019],[1,.553,.004,.008]
  ],0xc79655,mat.gilt,true);
  chase(.063,.266,[
    [0,.617,.041,.016],[.249,.664,.056,.03],[.467,.67,.062,.023],
    [.752,.65,.028,.017],[1,.639,.004,.007]
  ],0xc59655,mat.burnished);
  chase(.04,.299,[
    [0,.519,.019,.016],[.198,.43,.042,.026],[.424,.382,.036,.027],
    [.663,.364,.023,.016],[1,.37,.004,.009]
  ],0xe3bb7b,mat.inlay);
  // Flush scarf joints in the long metal sheets. Fixing tabs are tucked
  // under the arrises, leaving the broad illuminated middle unornamented.
  for(const t of [.472,.641,.796,.926]){
    const seam=v=>field(t+.016*(v-.5),v);
    casting.pair(Array.from({length:13},(_,i)=>[...seam(.272+.502*i/12),.006,.007]),
      0xb7864f,mat.burnished,[],3);
    for(const [v,dir] of [[.274,1],[.772,-1]]){
      casting.pair([
        [...seam(v),.047,.015],[...seam(v+.011*dir),.033,.013],
        [...seam(v+.028*dir),.009,.008]
      ],0xc89b5b,mat.gilt,[],4);
    }
  }
  casting.finish();
}
