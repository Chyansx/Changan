// The entrance faces -Z. Every joint in the enclosure laps across z=74.23,
// including the meeting rebate between the two separately boarded doors.
function chongmingEntry(work){
  const {T,geo,put,box,mat,sides,turned,joinery,patch}=work;
  const {PI,cos,sin}=Math;
  const ink=0x1e2531,blue=0x303d4c,bronze=0x564738,brass=0xb78850,gold=0xe1ba76;
  const basalt=0x404650,ash=0x606671,jade=0x357e82;
  const {steel,gilt,lacquer,stoneHall,china}=mat;

  // A continuous stone threshold, with a lower nosing at the carpet.
  box(0,1.18,74.119,25.52,.282,.914,basalt,stoneHall);
  joinery(0,1.188,73.666,25.5,.156,.462,ash,stoneHall);
  joinery(0,1.313,73.821,8.42,.071,.696,bronze,steel);
  joinery(0,1.312,73.483,8.32,.034,.045,brass,gilt);
  box(0,15.681,74.14,25.52,.526,.912,ink,lacquer);
  joinery(0,15.505,73.767,25.51,.161,.449,bronze,steel);
  joinery(0,15.454,73.567,25.482,.037,.072,brass,gilt);
  box(0,11.428,74.105,24.8,.778,.871,ink,lacquer);
  for(const y of [11.066,11.789]){
    joinery(0,y,73.835,24.39,.166,.597,blue,steel);
    joinery(0,y,73.54,24.35,.038,.068,brass,gilt);
  }
  joinery(0,11.418,73.671,24.37,.46,.292,0x263448,lacquer);

  // Cut stone piers with a narrow cast channel, returned capitals and a
  // wider splayed shoe. The bronze fillets sit inside the projecting arrises.
  for(const s of sides){
    for(const [x,w,z,d] of [[4.67,1.064,74.106,.982],[12.421,.678,74.144,.836]]){
      const X=s*x;
      joinery(X,8.44,z,w,14.51,d,basalt,stoneHall);
      for(const a of sides){
        joinery(X+a*w*.373,6.49,73.696,w*.188,8.96,.325,ash,stoneHall);
        joinery(X+a*w*.203,6.48,73.596,.041,8.867,.218,bronze,steel);
        joinery(X+a*w*.203,6.48,73.49,.015,8.8,.028,brass,gilt);
      }
      joinery(X,13.593,z-.394,w*.58,3.687,.346,blue,steel);
      for(const a of sides){
        joinery(X+a*w*.288,13.592,z-.555,.046,3.666,.095,bronze,steel);
        put('shield',X,13.592+a*1.131,z-.566,w*.227,.682,.098,brass,gilt);
      }
      joinery(X,6.464,73.647,w*.372,8.926,.256,0x2f3740,steel);
      for(const [y,h,scale,depth,c,k] of [
        [1.49,.412,1.224,1.263,basalt,stoneHall],[1.716,.134,1.19,1.204,ash,stoneHall],
        [1.897,.277,1.095,1.115,blue,steel],[1.918,.042,1.11,1.16,brass,gilt],
        [2.08,.123,1.06,1.177,basalt,stoneHall],[10.793,.196,1.061,1.154,bronze,steel],
        [10.921,.118,1.094,1.201,brass,gilt],[11.082,.229,1.199,1.248,blue,steel],
        [11.445,.529,1.28,1.191,ink,steel],[11.798,.183,1.212,1.23,bronze,steel]
      ]){
        joinery(X,y,74.04,Math.min(scale*w,2*(12.76-x)),h,depth,c,k);
      }
      put('plate',X,11.442,73.468,.33,.33,.11,brass,gilt,0,PI/4);
      put('shield',X,11.442,73.407,.284,.321,.071,jade,china);
      for(const y of [2.314,10.487]){
        put('shield',X,y,73.516,w*.239,.39,.121,brass,gilt);
        put('shield',X,y,73.489,w*.159,.26,.112,blue,steel);
      }
    }
    box(8.6*s,2.179,74.137,7.16,1.918,.849,basalt,stoneHall);
    for(const [y,h,d,c,k] of [
      [1.454,.317,.983,ash,stoneHall],[1.664,.118,.927,ink,steel],
      [2.912,.112,.948,bronze,steel],[3.089,.255,1.062,ash,stoneHall],
      [3.211,.091,1.098,brass,gilt]
    ])joinery(8.6*s,y,74.029,7.14,h,d,c,k);
  }

  const sill=courtCasting(work,'birdEntrySill');
  for(const i of [0,1]){
    sill.pair([
      [.155,.041-i*.116,.004,.014,.023],[.355,.083-i*.164,.014,.061,.038],
      [.692,.131-i*.175,.018,.057,.043],[.911-i*.113,.304-i*.181,.004,.008,.019]
    ],i?bronze:0x826243,steel,[],2);
  }
  // The paper fits between two sets of staves. The plain outer lattice
  // supports its reverse while the bronze lozenges face the hall.
  function lights(x,width,bays,upper){
    const low=upper?11.711:3.041,high=upper?15.56:11.146;
    const y=(low+high)/2,h=high-low,pitch=width/bays;
    box(x,y,74.246,width+.296,h,.26,upper?0xd0d3d3:0xc1ccd5,mat.light);
    for(const Y of [low+.172,high-.2]){
      joinery(x,Y,73.967,width+.09,.163,.443,ink,lacquer);
      joinery(x,Y,73.762,width+.066,.041,.069,brass,gilt);
    }
    for(let i=0;i<=bays;i++){
      const X=x-width/2+i*pitch;
      box(X,y,74.421,.14,h,.163,ink,lacquer);
      joinery(X,y,73.955,.177,h,.433,ink,lacquer);
      joinery(X,y,73.741,.044,h-.28,.061,bronze,steel);
      if(i===bays)break;
      const center=X+pitch*.5;
      for(let j=1;j<8;j++){
        const main=j===4;
        box(X+pitch*j/8,y,74.393,main?.076:.053,h-.117,.079,blue,steel);
        put('stile',X+pitch*j/8,y,74.044,main?.078:.051,h-.22,.194,main?bronze:blue,steel);
      }
      const eye=upper?y:5.03;
      for(const Y of [low+.17,eye,high-.2])box(center,Y,74.439,pitch,.113,.083,ink,lacquer);
      for(const a of sides){
        const top=a>0;
        joinery(center,top?high-.619:low+.628,73.997,pitch,.057,.224,blue,steel);
        joinery(center,eye+a*.586,73.943,pitch,.074,.246,bronze,steel);
        // Paired mitred returns make a narrow, elongated open diamond.
        const dx=pitch*.25,dy=.569;
        for(const b of sides){
          joinery(center+b*dx*.5,eye+a*dy*.5,73.899,.067,Math.hypot(dx,dy)+.032,.169,
            bronze,steel,0,a*b*Math.atan2(dx,dy));
        }
      }
      joinery(center,eye,73.86,pitch,.086,.188,ink,lacquer);
      put('plate',center,eye,73.759,.179,.179,.096,brass,gilt,0,PI/4);
      put('shield',center,eye,73.705,.161,.19,.072,jade,china);
      if(!upper){
        joinery(center,9.968,73.966,pitch,.084,.237,bronze,steel);
        joinery(center,2.29,73.741,pitch-.078,1.146,.275,ink,steel);
        joinery(center,2.29,73.65,pitch-.244,.941,.172,0x414955,stoneHall);
        sill.finish(center,2.29,73.567,PI);
        put('plate',center,2.29,73.548,.334,.334,.081,bronze,steel,0,PI/4);
        put('shield',center,2.29,73.518,.316,.316,.129,brass,gilt);
      }
    }
  }
  for(const s of sides){
    lights(8.61*s,6.86,3,false);
    lights(8.61*s,6.86,3,true);
  }
  lights(0,8.21,4,true);

  // A forged scroll-shouldered escutcheon. The pull passes through the
  // swivel in the nose, standing clear of the recessed lacquer panelling.
  const plate=new T.Shape();
  plate.moveTo(0,-.383);
  plate.bezierCurveTo(.118,-.254,.328,-.244,.328,-.018);
  plate.bezierCurveTo(.328,.193,.124,.272,.094,.418);
  plate.quadraticCurveTo(.061,.57,0,.704);
  plate.quadraticCurveTo(-.061,.57,-.094,.418);
  plate.bezierCurveTo(-.124,.272,-.328,.193,-.328,-.018);
  plate.bezierCurveTo(-.328,-.244,-.118,-.254,0,-.383);
  geo.birdEntryPlate=new T.ExtrudeGeometry(plate,{
    depth:.083,bevelThickness:.014,bevelSize:.013,curveSegments:8,bevelSegments:2
  });
  geo.birdEntryEye=new T.TorusGeometry(.083,.024,10,28);
  turned('birdEntrySocket',[
    [.098,0],[.166,.019],[.17,.042],[.141,.059],[.136,.077],
    [.095,.091],[.079,.126],[.067,.169],[.012,.177]
  ],24);
  patch('birdEntryPull',12,56,(u,t)=>{
    const a=PI*2*t,b=PI*2*u,weight=(1-sin(a))*.5;
    const gauge=.029+.014*weight**2,r=.212+.029*weight+gauge*cos(b);
    return [r*cos(a),1.081*r*sin(a),gauge*sin(b),u,t];
  },false);
  turned('birdEntryKnuckle',[
    [.069,-.267],[.11,-.255],[.114,-.219],[.095,-.193],[.095,-.084],
    [.111,-.071],[.111,.071],[.095,.084],[.095,.193],[.114,.219],[.11,.255],[.069,.267]
  ],16);

  // Short repoussé vanes fan out behind the central stone of the escutcheon.
  const fan=courtCasting(work,'birdEntryFan');
  for(let i=0;i<3;i++){
    const h=.306-.111*i;
    const vane=[
      [.109+.078*i,h,0,.018,.028],[.192+.084*i,h+.146,.021,.058,.051],
      [.291+.086*i,h+.241,.014,.065,.042],[.358+.112*i,h+.532-.047*i,.004,.012,.021]
    ];
    fan.pair(vane.map(([x,...row])=>[.794*x,...row]),i===1?0x75604a:0x424648,steel,[[.16,.009,brass]],3);
  }
  function pull(x){
    const y=3.022;
    fan.finish(x,y,73.824,PI);
    put('birdEntryPlate',x,y,73.754,1,1,1,bronze,steel);
    put('birdEntryPlate',x,y,73.724,.864,.88,.798,brass,gilt);
    put('birdEntryPlate',x,y,73.709,.795,.821,.685,blue,steel);
    put('shield',x,y+.315,73.688,.139,.3,.073,jade,china);
    put('birdEntrySocket',x,y,73.746,1,1,1,0x9a7046,gilt,0,0,-PI/2);
    put('birdEntryEye',x,y,73.505,1,1,1,gold,gilt,PI/2);
    put('birdEntryPull',x,y-.229,73.505,1,1,1,brass,gilt);
    for(const a of sides){
      put('bead',x+a*.224,y,73.694,.055,.055,.056,gold,gilt);
      put('pole',x+a*.079,y-.474,73.505,.107,.032,.105,0xe3ba78,gilt,0,-PI/2+a*.36);
    }
  }

  turned('birdEntryStud',[
    [.061,0],[.081,.012],[.082,.023],[.072,.031],[.057,.036],
    [.039,.055],[.016,.067],[.002,.068]
  ],12);

  // The black astragal is recessed behind two raised meeting stiles. The
  // three through-straps turn over the edge and seat in the stone jamb.
  box(0,6.213,74.334,8.406,9.91,.468,0x111722,lacquer);
  for(const s of sides){
    const x=dir=>s*dir;
    const boards=[0x253444,0x243542,0x243443,0x273746,0x253341];
    for(let j=0;j<9;j++){
      const X=x(.026+(j+.5)*.458);
      put('stile',X,6.21,74.044+(j%3)*.003,.453,9.812,.423,boards[j%5],lacquer);
      put('stile',X,6.209,74.568,.451,9.736,.078,boards[j%5],lacquer);
    }
    for(const X of [.166,3.852]){
      joinery(x(X),6.202,74.612,.252,9.72,.107,ink,lacquer);
      joinery(x(X),6.206,73.765,X<1?.277:.389,9.729,.253,ink,lacquer);
      for(const a of sides){
        joinery(x(X+a*(X<1?.108:.148)),6.214,73.655,.038,9.704,.082,bronze,steel);
      }
    }
    for(const X of [.346,3.61]){
      joinery(x(X),6.214,73.812,.042,9.646,.103,brass,gilt);
    }
    for(const Y of [1.568,10.934]){
      joinery(x(2.066),Y,73.747,4.067,.331,.236,blue,steel);
      joinery(x(2.066),Y,73.641,4.024,.062,.057,brass,gilt);
    }
    for(const Y of [2.193,5.03,10.548]){
      joinery(x(2.076),Y,74.663,4.074,.249,.136,bronze,steel);
      joinery(x(2.076),Y,73.743,3.851,.326,.285,bronze,steel);
      joinery(x(2.09),Y,73.61,3.806,.231,.083,blue,steel);
      for(const a of sides){
        joinery(x(2.11),Y+a*.132,73.605,3.762,.025,.045,brass,gilt);
        joinery(x(4.19),Y+a*.159,73.605,.412,.092,.197,bronze,steel);
        put('bead',x(4.319),Y+a*.159,73.519,.078,.078,.075,brass,gilt);
        put('pole',x(4.006),Y+a*.193,73.58,.202,.032,.202,brass,gilt);
      }
      put('birdEntryKnuckle',x(4.006),Y,73.58,1,1,1,bronze,steel);
      put('pole',x(4.006),Y,73.58,.16,.585,.16,brass,gilt);
      for(let i=0;i<7;i++){
        const X=x(.31+i*.568);
        put('pole',X,Y,73.567,.154,.043,.154,bronze,steel,0,0,-PI/2);
        put('birdEntryStud',X,Y,73.565,.875,1,.875,brass,gilt,0,0,-PI/2);
      }
    }
    pull(x(.856));
  }

  // A pair of rising, folded pinions. Each vane is bedded in the boards
  // along its length. Only the leading edge takes a thin line of gold.
  const flight=courtCasting(work,'birdEntryWing');
  for(let i=0;i<5;i++){
    const root=5.39+.542*i,tip=6.359+.87*i,end=3.423-.18*i;
    flight.pair([
      [.78,root,.011,.022,.035],[1.426,root+.246,.027,.149,.081],
      [end-.578,tip-.617,.037,.231,.083],[end-.17,tip-.365,.023,.139,.065],
      [end,tip,.002,.016,.029]
    ],i%2?0x364452:0x35434c,steel,[[.446,.015,i===4?gold:0x946d43]],3);
  }
  flight.pair([
    [.64,5.316,.005,.031,.052],[.798,6.067,.062,.156,.121],
    [.829,7.341,.051,.144,.118],[1.243,8.813,.031,.107,.089],
    [1.529,10.159,.005,.015,.031]
  ],0x795734,steel,[[-.45,.025,brass],[.425,.014,gold]],4);
  flight.pair([
    [.88,5.354,.004,.024,.032],[1.52,5.378,.019,.056,.052],
    [2.59,5.723,.021,.068,.052],[3.403,5.915,.004,.009,.023]
  ],0x946a39,gilt,[],3);
  flight.pair([
    [.516,6.23,.008,.016,.032],[.518,7.54,.031,.077,.066],
    [.751,8.96,.023,.088,.058],[.765,9.827,.008,.012,.026]
  ],bronze,steel,[[0,.014,brass]],3);
  for(const a of sides){
    flight.pair([
      [.718,5.315,.011,.017,.042],[.718+a*.172,5.556,.089,.052,.076],
      [.718+a*.166,5.861,.096,.068,.082],[.803+a*.045,6.227,.067,.012,.031]
    ],0x986c40,gilt,[],3);
  }
  flight.finish(0,0,73.827,PI);
  for(const s of sides){
    put('shield',s*.746,5.726,73.691,.303,.656,.206,brass,gilt);
    put('shield',s*.746,5.726,73.622,.199,.448,.154,jade,china);
  }

  // A smaller crest on the lintel carries the colour of the central jade.
  const crest=courtCasting(work,'birdEntryCrest');
  for(let i=0;i<3;i++){
    const y=11.372+i*.121;
    crest.pair([
      [.171,y-.052,.006,.014,.023],[.608,y-.071,.018,.064,.054],
      [1.329-i*.215,y+.088,.022,.055,.052],[2.356-i*.588,y+.156,.006,.012,.022]
    ],i===1?brass:bronze,i===1?gilt:steel,[],3);
  }
  crest.finish(0,0,73.525,PI);
  put('plate',0,11.439,73.522,.411,.411,.107,brass,gilt,0,PI/4);
  put('shield',0,11.439,73.469,.468,.524,.155,jade,china);
}
