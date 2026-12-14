// Turned metal, chased bands and cast pipework, in metres from the quay.
// The receiving vessel and the suspended head share the same vertical axis.
function tastingForms(T,geo,patch){
  const {PI,sin,cos}=Math,tau=2*PI;
  function copper(name,section){
    geo[name]=new T.LatheGeometry(section.map(p=>new T.Vector2(...p)),72);
  }
  copper('receiver',[[0,3.217],[1.749,3.217],[1.903,3.258],[1.943,3.343],
    [1.921,3.444],[1.867,3.511],[1.871,3.57],[1.926,3.658],[2.002,3.744],
    [2.329,4.934],[2.458,5.093],[2.533,5.137],[2.562,5.286],[2.487,5.362],
    [2.473,5.422],[2.581,5.474],[2.623,5.656],[2.549,5.779],[2.34,5.824],
    [2.07,5.794],[1.858,5.527],[1.616,5.436],[1.394,5.362],[0,5.362]]);
  copper('suspendedStill',[[0,6.742],[.168,6.742],[.186,6.86],[.161,6.969],
    [.26,7.063],[.779,7.139],[.901,7.214],[.973,7.348],[.892,7.419],
    [1.263,7.531],[1.573,7.662],[1.785,7.858],[1.869,8.038],[1.881,8.231],
    [2.022,8.333],[2.12,8.432],[2.103,8.523],[1.981,8.643],[1.954,9.342],
    [2.097,9.442],[2.174,9.56],[2.167,9.671],[2.037,9.756],[2.127,9.824],
    [2.289,10.162],[2.517,10.369],[2.662,10.382],[2.831,10.469],[2.974,10.611],
    [2.954,10.742],[2.563,10.832],[1.172,11.143],[0,11.143]]);
  // Folded rims with a low point between each pair of lotus lobes.
  const crest=t=>.5+.5*cos(8*t),edge=t=>5.812+.412*crest(t)-.213*Math.max(0,cos(t))**28;
  function wave(name,section){
    patch(name,144,section.length-1,(u,t)=>{
      const a=tau*u,[r,h]=section[Math.round(t*(section.length-1))];
      const radius=r+.052*crest(a);
      return [radius*sin(a),edge(a)+h,radius*cos(a),16*u,t];
    });
  }
  wave('flutedCrown',[[2.039,-.352],[2.326,-.371],[2.509,-.318],[2.593,-.228],
    [2.667,-.082],[2.679,-.017],[2.633,.023],[2.59,.021],[2.524,-.071],
    [2.391,-.19],[2.227,-.227],[2.039,-.352]]);
  wave('flutedBinding',[[2.636,-.149],[2.684,-.08],[2.7,-.046],[2.681,-.024],[2.624,.046],[2.59,.037]]);
  patch('potLight',10,10,(s,t)=>{
    const a=(s-.5)*.413,bend=.491+.509*cos((s-.5)*PI);
    const y=3.649+t*(.94+.424*bend)+.219*(1-bend);
    const r=2.013+.279*(y-3.718)+.031*sin(PI*t);
    return [sin(a)*r,y,cos(a)*r,s,t];
  });
  // A continuous strip follows the barrel and closes behind the spout.
  patch('boilerBand',80,3,(u,t)=>{
    const a=u*tau;
    return [.5*sin(a),t-.5,.5*cos(a),u,t];
  });
  function tube(name,points,r){
    geo[name]=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),23,r,9);
  }
  tube('boilerReturn',[[0,8.241,1.73],[0,8.034,2.056],[0,7.98,2.59],
    [0,7.82,2.845],[0,7.51,2.963],[0,7.243,2.862],[0,7.062,2.527],
    [0,6.766,2.261],[0,6.334,2.263],[0,5.73,2.141]],.108);
  tube('rainLip',[[0,4.289,2.147],[0,4.259,2.369],[0,4.21,2.574],
    [0,4.126,2.693],[0,4.018,2.711]],.135);
  // A sheet of liquid narrows as it falls and widens again on impact.
  patch('runoff',22,29,(u,t)=>{
    const a=u*tau+.73*t,w=.058/Math.sqrt(1+5.92*t)+.063*t**25;
    const r=w*(1+.135*sin(5*a-9*t)+.068*cos(7*a+37*t));
    return [sin(a)*r+.006*sin(t*12),4.018-.799*t,2.712+r*cos(a)+.111*Math.sqrt(t+.001),u,t];
  });
  // A narrow scroll chased into the valve housing. Curl the tip back onto
  // itself while the root passes under the oval enamel boss.
  function swirl(t){
    const b=2*PI*t;
    return [1.128*t+.114*sin(1.741*b),-.361*t+.138*sin(1.116*b)+.077*sin(1.77*b),-.447*t*t];
  }
  for(const s of [-1,1])patch(s>0?'rightVolute':'leftVolute',34,8,(t,u)=>{
    const [x,y,z]=swirl(t),[X,Y]=swirl(t+.0001);
    const arc=tau*u,w=(.056+.062*sin(PI*t)**2)*(1-.39*t);
    const r=w*cos(arc)/Math.hypot(X-x,Y-y);
    return [s*(x+(y-Y)*r),y+(X-x)*r,z+.049*sin(arc),t,u];
  });
  patch('vaultRibbon',9,36,(u,t)=>{
    const k=u-.5,arc=PI*(t-.5);
    const r=1.44+4.327*t;
    return [k*(.57+.31*t),10.722+.426*t-.512*cos(arc)+.148*k*k,r+.116*sin(k*5.),u,t];
  });
}

function tastingVessel(d,stock,x,z,yaw){
  const {sin,cos,PI}=Math,turn=PI/2;
  const {put,beam,halo,sides,brass,stone,jade}=d;
  const leaf=0xeabc68,gold=0xc5863f,aged=0x75412a,patina=0x1c5756,
    iron=0x272437,white=0xffdc93,turquoise=0x37b8b9;
  const at=stock.frame(x,z,yaw);
  const front=(shape,u,y,v,w,h,c,m)=>put(shape,...at(u,y,v),w,h,1,c,m,yaw);
  // Rims graduate from blackened bronze to the exposed lip. The broad
  // turned bodies remain in the skyline mesh when this detail is unloaded.
  function rim(y,r,h,c,mode=brass,shape='milled'){
    put(shape,x,y,z,r*2,r*2,h,c,mode,0,0,turn);
  }
  function belt(y,r,h,c,mode){
    put('boilerBand',x,y,z,r*2,h,r*2,c,mode,yaw);
  }
  put('moonBack',x,3.109,z,6.213,.209,6.213,0x242c36,stone);
  rim(3.214,3.082,2.846,aged);
  rim(3.271,3.116,2.347,gold,brass,'wire');
  put('petalDisc',x,3.228,z,6.087,6.087,1,0x325658,31,0,0,-turn);
  for(const [h,r,t,c] of [[3.441,1.918,3.17,aged],[3.61,1.971,4.77,gold],
    [5.079,2.539,2.979,gold],[5.222,2.584,4.041,iron],[5.351,2.615,2.636,gold],
    [5.627,2.713,3.62,gold],[5.781,2.592,3.983,iron],[5.794,2.242,3.12,gold],
    [5.867,1.966,3.24,aged],[5.922,1.788,3.152,gold],[7.223,.873,2.9,gold],
    [7.434,1.097,2.293,aged],[8.211,1.995,4.356,patina],[8.416,2.187,3.564,gold],
    [8.563,2.143,3.132,iron],[9.461,2.193,3.17,gold],[9.588,2.297,5.472,iron],
    [9.736,2.257,3.901,gold],[10.177,2.39,5.291,patina],[10.324,2.594,3.328,gold],
    [10.653,3.064,5.341,aged],[10.764,3.14,2.149,leaf]])
    rim(h,r,t,c);
  belt(5.49,2.637,.236,white,29);
  belt(5.191,2.577,.159,patina,13);
  belt(5.804,1.945,.171,iron,8);
  belt(8.493,2.137,.124,jade,11);
  belt(9.657,2.209,.151,jade,13);
  belt(10.041,2.317,.363,iron,8);
  put('shaft',x,5.699,z,4.352,.179,4.352,aged,brass);
  put('shaft',x,5.771,z,3.824,.251,3.824,iron,brass);
  put('moonBack',x,5.865,z,3.484,.103,3.484,0x995728,15);
  rim(5.918,1.268,2.596,white,1,'wire');
  put('flutedCrown',x,0,z,1,1,1,0x3e2c38,brass,yaw);
  put('flutedBinding',x,0,z,1,1,1,gold,brass,yaw);
  // Each enamel window is framed by its own foot and rising bronze rib.
  for(let j=0;j<12;j++){
    const a=yaw+j*PI/6,p=stock.frame(x,z,a),b=a+PI/12,q=stock.frame(x,z,b);
    if(j)put('potLight',x,0,z,1,1,1,j%3?0xf4cf94:0xffb974,28,a);
    put('filet',...q(0,4.311,2.187),.214,1.547,.221,aged,brass,b,0,.278);
    put('filet',...q(0,4.381,2.311),.07,1.43,.077,gold,brass,b,0,.278);
    put('collar',...q(0,3.672,2.082),.356,.193,.356,gold,brass,b,0,.278);
    for(const [h,r] of [[3.738,2.253],[4.922,2.56]]){
      put('octBase',...q(0,h,r),.309,.145,.309,aged,brass,b,0,turn);
      put('bead',...q(0,h,r+.107),.156,.155,.114,leaf,brass,b);
    }
    for(const s of sides){
      beam(...p(0,4.959,2.436),...p(s*.465,4.725,2.347),.086,gold,brass);
      beam(...p(0,3.872,2.117),...p(s*.388,3.714,2.009),.089,aged,brass);
    }
    put('collar',...q(0,4.361,2.361),.227,.121,.227,patina,brass,b,0,turn);
    put('petalDisc',...q(0,4.361,2.429),.18,.18,1,jade,7,b);
    put('bead',...p(0,5.279,2.583),.085,.087,.068,leaf,brass,a);
    if(j%3===0){
      const [cx,,cz]=p(0,0,2.155);
      halo(cx,5.456,cz,2.887,0xfd902e);
    }
  }
  for(let j=0;j<8;j++){
    const a=yaw+j*PI/4,p=stock.frame(x,z,a);
    const boss=j?5.882:5.669;
    put('petalDisc',...p(0,boss,2.765),.261,.261,1,iron,7,a);
    put('bead',...p(0,boss,2.772),.112,.114,.07,leaf,brass,a);
    // Arcing supply tubes are cast as a single piece, avoiding seams in
    // their reflections. Saddles close both ends over the horizontal drum.
    if(j%2){
      put('boilerReturn',x,0,z,1,1,1,aged,brass,a);
      for(const [r,h,tilt] of [[2.25,7.997,turn],[2.712,7.922,1.087],[2.272,6.542,.16]]){
        put('collar',...p(0,h,r),.357,.194,.357,gold,brass,a,0,tilt);
      }
      put('socket',...p(0,6.189,2.256),.41,.342,.41,iron,brass,a);
      put('vaultRibbon',x,0,z,1,1,1,patina,9,a);
    }
  }
  for(const s of sides)for(const t of [0,PI]){
    const p=stock.frame(x,z,yaw+t+s*.489);
    put('shaft',...p(0,6.083,2.311),.121,.521,.121,aged,brass);
    put('collar',...p(0,6.281,2.311),.268,.096,.268,gold,brass);
    put('wineLight',...p(0,6.493,2.311),.302,.353,.302,white,5);
    put('finial',...p(0,6.763,2.311),.192,.208,.191,gold,brass);
  }
  // A ring of individual illuminated tablets on the suspended still.
  for(let j=0;j<20;j++){
    const a=yaw+j*PI/10,p=stock.frame(x,z,a);
    put('tablet',...p(0,9.006,1.984),.578,.849,.221,aged,brass,a);
    put('brocade',...p(0,9.008,2.103),.486,.682,1,j%2?0xf5b55e:white,j%2?32:28,a);
    put('filet',...p(-.298,9.019,2.1),.076,.877,.147,gold,brass,a);
    for(const s of sides){
      put('filet',...p(0,9.017+s*.35,2.11),.575,.047,.087,leaf,brass,a);
      put('bead',...p(-.265,9.017+s*.299,2.189),.087,.082,.051,gold,brass,a);
    }
    put('socket',...p(0,9.687,2.224),.218,.147,.218,gold,brass,a,0,turn);
    put('finBlade',...p(0,7.448,1.043),.488,.841,.948,j%2?patina:aged,brass,a);
    put('finBlade',...p(0,7.489,1.078),.131,.799,.959,gold,brass,a);
    if(!(j%2)){
      put('lotusBlade',...p(0,9.754,2.092),.622,.827,.664,aged,brass,a);
      put('finBlade',...p(0,9.789,2.207),.319,.813,.478,leaf,brass,a);
    }
  }
  put('petalDisc',x,7.145,z,1.634,1.634,1,0x663e2b,12,0,0,turn);
  rim(7.137,.672,1.754,0xffc875,1,'wire');
  for(const [y,r,h,c] of [[6.797,.259,.148,gold],[6.947,.214,.198,aged],[7.06,.452,.136,gold]])
    put('collar',x,y,z,r,h,r,c,brass);
  put('bead',x,6.659,z,.067,.156,.067,0xf3b859,31);
  put('bead',x,6.481,z,.051,.094,.051,0xffdfa7,31);
  // Chased copper outlet set into a green enamel cartouche.
  front('brocade',0,4.279,2.31,.97,1.29,iron,14);
  for(const [r,v,c] of [[.933,2.328,iron],[.869,2.397,aged],[.716,2.457,gold],[.627,2.493,patina]]){
    put('collar',...at(0,4.307,v),r,.182,r,c,brass,yaw,0,turn);
  }
  front('petalDisc',0,4.307,2.618,.548,.548,iron,7);
  put('rainLip',x,0,z,1,1,1,gold,brass,yaw);
  put('collar',...at(0,4.046,2.71),.345,.103,.345,aged,brass);
  put('runoff',x,0,z,1,1,1,0x678583,31,yaw);
  for(let j=0;j<3;j++){
    const r=.133+.137*j;
    put('wire',...at(0,3.231,2.818),r,r,.818,0x748587,31,yaw,0,-turn);
  }
  for(let j=0;j<14;j++){
    const t=2.4*j,r=.064+.085*(j%4)/3;
    const w=.008+.014*(j%3);
    put('bead',...at(sin(t)*r,3.25+.066*cos(t*3)**4,2.82+cos(t)*r),w,w*1.51,w,0xa0a791,31);
  }
  for(const k of sides){
    const scroll=k<0?'leftVolute':'rightVolute';
    put(scroll,...at(.088*k,5.036,2.698),1,.588,1,aged,brass,yaw);
    put(scroll,...at(.088*k,5.063,2.728),1,.41,1,leaf,brass,yaw);
    put('finBlade',...at(.158*k,5.011,2.687),.212,.566,.147,patina,brass,yaw,-1.933*k);
  }
  put('collar',...at(0,5.121,2.676),.549,.173,.549,patina,brass,yaw,0,turn);
  front('petalDisc',0,5.121,2.784,.481,.481,jade,7);
  put('bead',...at(0,5.121,2.853),.206,.203,.142,turquoise,23,yaw);
  halo(...at(0,5.138,2.927),1.682,0x369bb6);
  halo(...at(0,4.116,2.754),1.571,0xb47336);
}

// Raised tasting dais open to the existing quay. The little deck spans
// the oblique joint without narrowing the north-south right of way.
function breweryHall(work,stock,x,z,a){
  const {sides,wood,brass,stone,ink,rock,slate,timber,jade}=work;
  const {frame,lamp,jar,cup,bracket,eaves,plaque}=stock;
  const {PI}=Math,turn=PI/2,at=frame(x,z,a),bottom=3.003,cap=11.63;
  const black=0x29222c,post=0x642623,brown=0x593022,bronze=0x813f23,
    amber=0xffb769,gold=0xce8f4b,leaf=0xf0c379,patina=0x1e5157;
  const block=(u,y,v,w,h,l,c,m=wood)=>work.box(...at(u,y,v),w,h,l,c,m,a);
  block(0,1.625,5.774,6.72,1.18,4.635,0x7a6e69,16);
  block(0,1.409,0,9.956,2.386,9.38,slate,stone);
  block(0,2.657,0,10.09,.578,9.488,timber);
  block(0,2.935,0,10.173,.136,9.54,brown,30);
  for(const s of sides){
    block(4.79*s,6.971,0,.252,8.031,8.98,timber);
    block(4.79*s,6.419,0,.26,4.689,8.627,brown);
    for(const q of sides){
      const u=s*4.051,v=q*3.948;
      work.put('shaft',...at(u,6.769,v),.573,8.966,.573,post,wood);
      block(u,1.689,v,1.131,3.367,1.133,slate,stone);
    }
  }
  block(0,6.976,-4.583,9.388,8.14,.34,timber);
  block(0,6.743,-4.589,9.269,5.581,.364,brown);
  block(0,11.381,0,10.502,.498,9.824,timber);
  work.put('roof',x,cap,z,12.69,2.561,11.723,0x233643,3,a);
  work.put('shaft',x,13.217,z,1.071,4.517,1.071,bronze,brass);
  work.put('receiver',x,0,z,1,1,1,bronze,brass,a);
  work.put('suspendedStill',x,0,z,1,1,1,0x825133,brass,a);
  work.near(x,z,d=>{
    const {put,beam,halo}=d;
    const bar=(u,y,v,w,h,l,c,m=wood)=>put('filet',...at(u,y,v),w,h,l,c,m,a);
    const face=(u,y,v,w,h,c,m)=>put('brocade',...at(u,y,v),w,h,1,c,m,a);
    eaves(d,x,cap,z,12.69,2.561,11.723,a);
    // Stone sleepers carry a dark timber stair with brass protectors.
    for(let i=0;i<5;i++){
      const y=bottom-(5-i)*.153,v=6.808-.455*i;
      bar(0,(y+2.299)/2,v,6.29,y-2.001,.496,brown);
      bar(0,y+.134,v+.206,6.341,.045,.104,gold,brass);
      bar(0,y+.154,v,2.508,.015,.442,0x702322,27);
      bar(0,y+.055,v+.252,2.508,.155,.017,0x632021,27);
      for(const k of sides){
        bar(1.199*k,y+.162,v,.041,.012,.469,leaf,brass);
        bar(3.187*k,(y+2.272)/2,v,.463,y-1.99,.516,rock,stone);
        bar(3.187*k,y+.168,v,.488,.063,.535,0xb68569,stone);
      }
    }
    for(const s of sides){
      const u=3.173*s;
      for(const j of [0,2,4]){
        const v=6.904-j*.466,h=2.393+.153*j;
        bar(u,h+.496,v,.179,1.047,.179,post);
        for(const dh of [.11,.84,1.023])bar(u,h+dh,v,.238,.103,.238,gold,brass);
        if(j!==2){
          bar(u,h+1.162,v,.612,.182,.604,black);
          put('box',...at(u,h+1.653,v),.423,.798,.423,0xffd690,5,a);
          for(const k of sides)for(const q of sides)
            bar(u+k*.229,h+1.67,v+q*.22,.057,.862,.062,bronze,brass);
          bar(u,h+2.082,v,.611,.092,.61,gold,brass);
          put('roof',...at(u,h+2.119,v),.791,.327,.812,jade,3,a);
          put('finial',...at(u,h+2.497,v),.19,.274,.19,gold,brass);
          halo(...at(u,h+1.633,v),2.644,0xf6a358);
        }else put('finial',...at(u,h+1.238,v),.234,.338,.234,gold,brass);
      }
      for(const h of [.276,.957])
        beam(...at(u,2.393+h,6.904),...at(u,3.019+h,4.978),.103,bronze,brass);
      for(const h of [1.629,2.129,2.51,2.878])
        bar(4.987*s,h,.022,.172,.136,9.584,h>2.8?gold:brown,h>2.8?brass:wood);
    }
    // Lattice bays facing one another round a balcony. The rail and its
    // soffit cast a separate shadow onto the lower tier of windows.
    for(const side of [1,2,3]){
      const angle=a+side*turn,p=frame(x,z,angle),v=side===2?4.315:4.626;
      const bar=(u,y,r,w,h,l,c,m=wood)=>put('filet',...p(u,y,r),w,h,l,c,m,angle);
      for(const [y,h,r,w,c] of [[3.182,.379,v-.089,.284,brown],[3.498,.133,v-.17,.33,gold],
        [5.406,.145,v-.141,.41,post],[6.516,.319,v-.39,.993,brown],
        [6.712,.095,v-.844,.219,gold],[9.782,.328,v-.139,.452,post],[10.62,.404,v-.135,.788,brown]]){
        bar(0,y,r,8.74,h,w,c,c===gold?brass:wood);
      }
      for(let j=-3;j<=3;j++){
        const u=j*1.221;
        for(const [y,h,w,lit] of [[4.443,1.671,1.06,j%3===0],[5.879,.733,1.06,false],
          [8.251,2.564,1.02,j%3!==1],[10.147,.426,1.072,false]]){
          bar(u,y,v,1.19,h+.17,.138,black);
          if(lit||h>1.46){
            put('brocade',...p(u,y,v-.079),w,h,1,lit?amber:0xd67937,2,angle+PI);
            bar(u,y,v-.122,.039,h,.091,post);
            for(const k of sides)bar(u,y+k*h*.282,v-.12,w,.057,.08,post);
          }else put('brocade',...p(u,y,v-.079),w,h,1,patina,11,angle+PI);
        }
        bar(u-.607,6.579,v-.094,.135,6.83,.199,post);
        bar(u,6.101,v-.659,.127,.656,.169,brown);
        beam(...p(u,5.686,v-.148),...p(u,6.393,v-.819),.113,bronze,brass);
        bar(u,7.224,v-.821,.114,1.134,.111,post);
        bar(u,7.753,v-.821,.158,.144,.156,gold,brass);
        for(let b=-1;b<=1;b++)
          bar(u+b*.362,7.232,v-.821,.054,.732,.065,bronze,brass);
        if((j+3)%2===0){
          bar(u,9.765,v-.58,.128,.158,1.196,brown);
          bar(u,9.428,v-1.077,.039,.687,.041,bronze,brass);
          lamp(d,...p(u,8.69,v-1.077),.512,0xffc16c);
        }
      }
      bar(0,7.618,v-.82,8.426,.112,.171,gold,brass);
      bar(0,6.901,v-.82,8.426,.145,.169,post);
      // The outer gallery is seen at grazing incidence from the quay.
      // Step the shutters, sills and return posts out beyond the solid wall.
      const r=side===2?4.847:5.004,span=side===2?9.683:9.211,pitch=span/6;
      const panel=(u,y,t,w,h,c,m)=>put('brocade',...p(u,y,r+t),w,h,1,c,m,angle);
      for(const [h,H,D,col] of [[2.76,.289,.54,brown],[3.073,.196,.44,post],
        [3.961,.142,.403,post],[6.46,.373,.746,brown],[6.745,.137,.872,gold],
        [7.181,.165,.35,post],[9.713,.184,.43,brown],[10.563,.299,.673,black],
        [11.138,.338,.684,post]]){
        bar(0,h,r+.081,span+.413,H,D,col,col===gold?brass:wood);
      }
      panel(0,6.482,.462,span,.227,jade,8);
      panel(0,10.568,.426,span,.23,post,13);
      for(let j=-3;j<=3;j++){
        const u=j*pitch,main=(j+3)%2===0,w=main?.348:.175;
        put('shaft',...p(u,6.928,r+.221),w,8.181,w,main?post:brown,wood);
        if(main){
          bracket(d,...p(u,11.382,r+.149),angle,.859);
          bar(u,1.356,r-.106,.655,2.734,.716,slate,stone);
          for(const h of [2.496,2.911,3.239,6.177,6.951,9.948])
            put('collar',...p(u,h,r+.22),h<3?.544:.432,.145,h<3?.544:.432,gold,brass);
          beam(...p(u,5.616,r+.218),...p(u,6.421,r+.729),.155,bronze,brass);
        }
        if(j===3)break;
        const t=u+pitch*.5;
        bar(t,3.549,r+.079,pitch-.173,.744,.196,brown);
        panel(t,3.578,.184,pitch-.295,.56,jade,11);
        for(const [h,H] of [[5.126,2.27],[8.461,2.36]])
          stock.lattice(d,...p(t,h,r),pitch-.187,H,angle,j%2?amber:0xe5883e,
            (j+4+side+(h>7?1:0))%4!==0);
        bar(t,10.044,r+.036,pitch-.095,.437,.18,black);
        panel(t,10.073,.132,pitch-.236,.332,patina,8);
        if(!main){
          bar(t,9.885,r+.502,.108,.119,1.086,brown);
          bar(t,9.503,r+.95,.048,.691,.048,bronze,brass);
          lamp(d,...p(t,8.771,r+.95),.614,0xffbb5d);
        }else put('wineCurtain',...p(t,10.409,r+.471),pitch-.148,.967,.87,patina,9,angle);
      }
    }
    // Paired tall side cabinets hold the casks. The square mortises are
    // legible in silhouette even when the interior is backlit.
    for(const s of sides){
      const u=s*4.04;
      bar(u,6.823,4.013,1.136,7.582,.844,black);
      bar(u,6.951,4.421,1.031,7.343,.168,brown);
      for(const k of sides){
        bar(u+k*.518,6.961,4.529,.164,7.642,.284,post);
        bar(u+k*.416,6.923,4.599,.049,7.581,.103,gold,brass);
      }
      for(let j=0;j<7;j++){
        const h=3.738+j*.996;
        bar(u,h+.316,4.519,.721,.901,.062,ink);
        bar(u,h,4.604,.966,.089,.46,brown);
        bar(u,h+.019,4.82,1.011,.06,.075,gold,brass);
        jar(d,...at(u,h+.053,4.636),j%2?.806:.753,j%3?0x54372b:0xa76738,a,1);
      }
      for(const [h,w,H,c] of [[3.166,1.528,.361,slate],[3.439,1.379,.179,rock],
        [3.591,1.221,.131,gold],[10.436,1.351,.183,gold],[10.606,1.475,.172,post]]){
        bar(u,h,4.114,w,H,w,c,c===gold?brass:c===post?wood:stone);
      }
      face(u,3.189,4.881,1.336,.238,black,13);
      bracket(d,...at(u,11.411,4.108),a,1.227);
      bracket(d,...at(u,11.411,-4.087),a+PI,1.227);
      // Recessed ends of the counter are visible around the pot.
      const counter=3.279*s,end=3.013,toward=a-s*turn;
      bar(counter,3.637,1.845,.641,1.288,2.189,black);
      bar(counter,4.271,1.845,.91,.132,2.337,brown);
      bar(counter,4.241,end,.941,.065,.077,gold,brass);
      bar(counter,3.117,1.845,.857,.178,2.341,brown);
      for(const k of sides){
        bar(counter+k*.347,3.689,2.935,.096,1.173,.1,post);
        for(const j of [0,1,2]){
          const v=.838+j*1.018;
          bar(counter+k*.344,3.467,v,.085,.716,.086,gold,brass);
        }
      }
      for(const h of [3.326,3.66,3.993]){
        bar(counter,h,2.946,.582,.307,.113,post);
        face(counter,h,3.007,.514,.221,patina,11);
        put('tileCap',...at(counter,h+.018,3.043),.114,.079,.114,gold,brass,a,0,turn);
        put('lip',...at(counter,h-.046,3.084),.11,.132,.181,gold,brass,a);
      }
      for(let i=0;i<2;i++){
        const v=1.356+i*1.022;
        bar(s*2.951,3.695,v,.068,.921,.917,post);
        put('brocade',...at(s*2.911,3.696,v),.802,.801,1,patina,7,toward);
      }
      bar(counter,4.352,1.841,.703,.042,1.994,bronze,brass);
      put('brocade',...at(counter,4.378,1.845),.643,1.888,1,jade,9,a,0,-turn);
      put('wineCurtain',...at(counter,4.352,end),.573,.315,.584,jade,10,a);
      for(let j=0;j<4;j++){
        const v=1.292+j*.413,u=counter+.084*s*(j%2?1:-1);
        put('collar',...at(u,4.397,v),.363,.047,.363,black,wood);
        cup(d,...at(u,4.421,v),.262+.031*(j%2),j!==1);
      }
      for(const v of [4.423,-4.423]){
        beam(...at(u,9.849,v),...at(s*2.963,10.929,v),.174,bronze,brass);
        put('brocade',...at(s*3.325,10.814,v+.124),1.344,.343,1,jade,13,a);
      }
    }
    // Coffers and fascia, behind the radiating cloth and suspension frame.
    for(let i=-4;i<=4;i++){
      bar(i*1.12,11.02,0,.143,.174,9.66,brown);
      bar(0,10.981,i*1.021,10.27,.128,.153,post);
      bar(i*1.12,10.927,0,.057,.034,9.66,bronze,brass);
    }
    bar(0,10.944,4.256,10.101,.47,.873,black);
    face(0,10.988,4.708,9.864,.344,patina,8);
    bar(0,10.681,4.568,10.206,.077,.283,gold,brass);
    bar(0,11.231,4.732,10.352,.126,.31,bronze,brass);
    for(const s of sides){
      bar(s*1.436,10.993,4.727,.109,.892,.138,gold,brass);
      put('shaft',...at(s*4.324,10.83,5.013),.067,1.422,.067,bronze,brass);
      lamp(d,...at(s*4.324,9.473,5.013),.89,0xffc367);
      for(let j=0;j<2;j++)
        put('wineCurtain',...at(s*(2.514+j*.79),10.657,4.647),.787,.79+.194*j,.55,
          j?0x933f28:0x25665e,9,a);
    }
    plaque(d,at,0,10.692,4.857,4.125,21,a);
    tastingVessel(d,stock,x,z,a);
  });
}
