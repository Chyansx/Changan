// A pair of lower bays straddles the two open drums. The raised gable is
// a return over the main ridge, well forward of the tall relay behind it.
function omenGate(work,foundry){
  const {T,mat,put,joinery,turned,roundBeam,sides,line}=work;
  const {badge,cradle,cast}=foundry;
  const {PI,cos,sin}=Math;
  const {gilt,steel,china,lacquer,stoneHall}=mat;
  const gold=0xe3ae65,pale=0xffdc92,bronze=0x996342,sienna=0x82482e;
  const chestnut=0x603727,bark=0x382328,ink=0x292630;
  const {axis,z,inner,outer}=omenPlan.gate;
  const deck=omenPlan.deck;
  const main=omenRoof(work,'omenCanopy',7.01,2.06,.438,.152,.821,.105);
  // Set the inner ends of the wings back from the small hanging dials.
  // Keep the outer end and both wheel axles in their original positions.
  const shift=.304;
  const wing=omenRoof(work,'omenWing',3.418-2*shift,2.17,.446,.094,.831,.102);
  const crown=omenRoof(work,'omenUpper',4.936,2.213,.486,.158,.794,.112);
  main(axis,7.008,z-.177);
  crown(axis,7.584,z-.529);
  turned('omenPlinth',[[0,0],[.377,0],[.39,.044],[.373,.093],[.335,.129],
    [.337,.182],[.369,.201],[.363,.241],[.315,.289],[.258,.301],[.254,.377],[0,.377]],40);
  turned('omenBoot',[[.179,0],[.27,0],[.296,.017],[.292,.106],[.255,.132],
    [.24,.183],[.237,.391],[.256,.402],[.252,.441],[.231,.464],[.181,.464]],36);
  turned('omenFin',[[0,-.071],[.016,-.058],[.027,-.028],[.079,-.008],[.082,.004],
    [.073,.013],[.042,.027],[.015,.054],[0,.074]],22);
  turned('omenCollar',[[.193,-.032],[.236,-.031],[.249,-.026],[.249,-.018],
    [.243,-.015],[.244,.012],[.25,.022],[.242,.03],[.19,.032]],36);
  turned('omenWeight',[[0,-.127],[.013,-.123],[.027,-.068],[.065,-.036],
    [.105,-.007],[.107,.008],[.102,.015],[.072,.018],[.052,.034],
    [.023,.047],[.019,.06],[0,.06]],24);
  const heel=new T.Shape();
  heel.moveTo(0,0);
  heel.bezierCurveTo(.118,.09,.122,.269,.144,.439);
  heel.bezierCurveTo(.184,.75,.383,.944,.633,.964);
  heel.lineTo(.797,.993);heel.lineTo(.814,1.07);
  heel.lineTo(-.085,1.07);heel.lineTo(-.085,.018);heel.closePath();
  cast('omenBrace',heel,.146,.013);
  function brace(x,y,z,s,scale=1){
    const a=s<0?PI:0;
    put('omenBrace',x,y,z,scale,scale,scale,chestnut,lacquer,a);
    for(const k of sides)line(t=>[x+s*scale*(.084+.511*t**2.1),
      y+scale*(.317+.691*(1-(1-t)**1.71)),z+k*scale*.083],9,.011*scale,gold,gilt);
  }
  function bearing(x,y,z,diameter,depth,c,m){
    put('pole',x,y,z,diameter,depth,diameter,c,m,0,0,PI/2);
  }
  function flowers(x,y,z,s,face=1){
    const width=.212*s;
    put('omenBezel',x,y,z,width,width,width,bronze,gilt,0,0,PI/2);
    bearing(x,y,z-face*.041,width*1.519,width*.46+.082,ink,steel);
    put('omenBezel',x,y,z+face*width*.237,.696*width,.588*width,.696*width,gold,gilt,0,0,PI/2);
    put('bead',x,y,z+face*.236*width,.85*width,.85*width,.42*width,pale,gilt);
  }
  // Deep stacked corbels pass through the timber rather than stopping at
  // the fascia. Each lower arm supports the next step out from the post.
  function bracket(x,y,z,scale){
    const block=(u,h,v,w,b,d,c,m=lacquer)=>joinery(x+u*scale,y+h*scale,z+v*scale,
      w*scale,b*scale,d*scale,c,m);
    block(0,.048,0,.488,.145,.493,bark);
    block(0,.147,0,.464,.126,.481,sienna);
    block(0,.177,0,.493,.035,.521,bronze,gilt);
    for(let i=0;i<2;i++){
      const f=.217+.204*i;
      block(0,f+.041,0,.988+.429*i,.106,.232,bark);
      block(0,f+.079,0,.232,.113,1.071+.57*i,sienna);
      for(const s of sides){
        const u=(.476+.196*i)*s;
        block(u,f+.115,0,.182,.174,.218,chestnut);
        block(u,f+.184,0,.247,.072,.27,bronze,gilt);
        block(0,f+.126,u*1.074-.078,.24,.114,.264,chestnut);
        block(0,f+.182,u*1.074-.078,.302,.05,.277,bronze,gilt);
        for(const q of sides){
          block(u*.809,f+.174,q*.195,.144,.099,.483,sienna);
        }
      }
    }
    block(0,.621,-.171,1.585,.102,1.321,chestnut);
    block(0,.685,-.171,1.697,.052,1.018,bark);
  }
  function post(x,top,inner,s){
    const r=inner?.209:.189;
    const bottom=deck+.22;
    put('shaft',x,(top+bottom)/2,z,r*2,top-bottom,r*2,inner?0xb99988:0xd3b9a7,lacquer);
    put('omenPlinth',x,deck-.007,z,1,1,1,0x958579,stoneHall);
    put('omenBoot',x,deck+.315,z,1,1,1,0x805344,gilt);
    for(const [h,w,d] of [[.418,1.19,.56],[.527,1.041,.624],[.748,1.043,.766],
      [top-deck-.14,4.27*r,.351],[top-deck-.037,4.426*r,.603]]){
      put('omenCollar',x,deck+h,z,w,d,w,0xc5935a,gilt);
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6+s*.16,dx=sin(a),dz=cos(a);
      const u=x+.238*dx,v=z+.238*dz;
      put('shield',u,deck+.641,v,.038,.177,.023,0x63342b,steel,a);
      put('bead',u+.009*dx,deck+.642,v+.009*dz,.023,.034,.014,0xc99c68,gilt,a);
    }
    for(let i=0;i<4;i++){
      const a=i*PI/2+s*.16,dx=sin(a),dz=cos(a);
      // Inset copper strips branch around the foot and rejoin the shaft.
      const at=(v,t)=>[x+(r+.002)*dx+t*dz,v,z+(r+.002)*dz-t*dx];
      const high=inner?4.172:3.18;
      const h=high-.069*i;
      const base=(inner?2.646:2.374)-.087*i;
      roundBeam(at(1.635,0),at(h,0),.014,bronze,gilt);
      put('shield',...at(h,0),.054,.152,.046,gold,gilt,a);
      for(const k of sides){
        const b=k*.104;
        const to=(y,t)=>[x+r*sin(a+t),y,z+r*cos(a+t)];
        roundBeam(at(base,0),to(base+.102,b*5),.011,gold,gilt);
        roundBeam(to(base+.1,b*5),to(base+.324+i*.07,b*5),.011,bronze,gilt);
        put('shield',...to(base+.335+i*.07,b*5),.039,.071,.025,0xc38b51,gilt,a+b*5);
      }
    }
  }

  // The suspended registration weights have two upturned shells around
  // an ivory ring. Give each string a different interval and lower stop.
  function readings(s){
    const x=axis+inner*s;
    const cord=t=>[x+s*(.11+1.221*t),3.962-.961*t-.146*sin(PI*t),z+.044];
    line(cord,23,.027,0x6f4831,gilt);
    const stops=[[3.031,2.866,2.282,2.144],[2.626,2.448,2.054],[2.864,2.142]];
    for(let i=0;i<stops.length;i++){
      const [X,Y,Z]=cord(.309+i*.218);
      const low=stops[i].at(-1)-.152;
      put('shaft',X,Y-.109,Z,.049,.247,.052,0x98462b,lacquer);
      roundBeam([X,Y,Z],[X,low,Z],.0065,0xe6c68e,gilt);
      for(const dh of [.02,.189,.214])put('pole',X,Y-dh,Z,.056,.012,.056,bronze,gilt);
      for(const [j,h] of stops[i].entries()){
        const r=(j>1?.773:1.034)-.057*i;
        put('omenFin',X,h,Z,r,.888*r,r,pale,gilt);
        put('pole',X,h-.005,Z,.148*r,.011,.148*r,0xb1804e,gilt);
        put('bead',X,h+.047*r,Z,.031,.051,.031,0xeed297,mat.alabaster);
      }
      put('shield',X,low,Z,.057,.121,.057,gold,gilt);
    }
  }
  function sideBay(s){
    const x=axis+outer*s,p=axis+inner*s;
    const top=4.629;
    post(p,6.284,true,s);
    post(x,4.086,false,s);
    bracket(p,6.173,z,1.035);
    // Through axle below the small roof, open between two brackets.
    cradle(x,top,z,s);
    put('plate',x,4.062,z,.494,.114,.643,0x51443a,steel);
    put('plate',x,4.027,z,.524,.038,.683,0xd7ab67,gilt);
    put('plate',x,5.124,z,.442,.181,.613,bronze,gilt);
    const eave=x+s*shift;
    joinery(eave,5.251,z,2.389,.158,1.536,bark,lacquer);
    joinery(eave,5.119,z,2.277,.125,.866,chestnut,lacquer);
    for(const k of sides){
      joinery(eave,5.188,z+.776*k,2.344,.163,.124,0x673d30,lacquer);
      joinery(eave,5.255,z+.791*k,2.367,.026,.146,0xe2ad65,gilt);
      for(const j of [-1,0,1]){
        const u=eave+j*.665;
        put('plate',u,5.211,z+k*.836,.124,.292,.179,0x9b5942,lacquer);
        put('plate',u,5.337,z+k*.889,.198,.061,.167,0xe7bc73,gilt);
        put('bead',u,5.188,z+k*.924,.057,.055,.04,0xce8d51,gilt);
      }
      for(let j=-5;j<=5;j++)joinery(eave+j*.201,5.317,z+.582*k,.077,.091,.812,
        j%2?chestnut:sienna,lacquer);
      put('rail',eave,5.286,z+.916*k,2.353,.113,.082,bark,lacquer);
      for(const j of sides){
        put('plate',x+j*.325,5.098,z+.534*k,.117,.356,.111,sienna,lacquer,0,-j*.874);
        put('plate',x+j*.442,5.218,z+.531*k,.192,.066,.172,bronze,gilt);
      }
      put('plate',x,4.981,z+.417*k,.635,.085,.233,bark,lacquer);
      put('plate',x,5.018,z+.473*k,.744,.042,.168,bronze,gilt);
    }
    brace(p+s*.166,4.068,z+.21,s,1.027);
    brace(p+s*.166,4.068,z-.21,s,1.027);
    for(const k of sides){
      const u=eave+k*.854;
      put('omenBrace',u,5.002,z,.307,.318,.907,chestnut,lacquer,k>0?0:PI);
      put('plate',u,5.312,z,.356,.057,.482,bronze,gilt);
    }
    wing(eave,5.369,z-.063);
    // Clear gap above the stepped canopy, spanned only by two short pins.
    const mount=x-s*.272;
    const rod=(v,r,h,c,k=gilt)=>put('pole',mount,v,z-.122,r,h,r,c,k);
    rod(6.228,.035,.958,bronze);
    for(const [y,r,h,c] of [[5.845,.088,.106,bronze],[5.868,.121,.036,gold],
      [6.601,.152,.024,bronze],[6.639,.078,.162,gold],[6.692,.247,.073,bronze]])rod(y,r,h,c);
    for(const [y,f] of [[6.137,.768],[6.342,1.039]]){
      put('omenWeight',mount,y,z-.122,f,f,f,gold,gilt);
      rod(y+.003,.216*f,.008,0xffdc93);
      rod(y+.056*f,.055*f,.035,ink,steel);
    }
    const h=5.847;
    const u=p-s*.246;
    bearing(u,h,z+.038,.486,.257,0x62432f,steel);
    flowers(u,h,z+.184,1.019);
    for(const k of sides)roundBeam([u,h,z+.06*k],[u-s*(.56+k*.144),6.343,z+.073*k],.015,gold,gilt);
    // The lower curl emerges from the column, past the rim of the seat.
    // Leaf ends narrow into finials just clear of the bronze casting.
    const curl=t=>[x+s*(.141+t*.476),3.895+t*.704,z+.078];
    roundBeam(curl(0),curl(1),.017,gold,gilt,'pin');
    for(const t of [.271,.466,.721]){
      const [X,Y,Z]=curl(t),tip=[X+s*.203,Y+.181,Z];
      roundBeam([X,Y,Z],tip,.018,bronze,gilt,'pin');
      put('shield',...tip,.043,.106,.038,bronze,gilt,0,-s*.794);
    }
    readings(s);
  }
  for(const s of sides)sideBay(s);
  // The lintel steps up around the small hanging mark. The two long
  // valances are relieved underneath, exposing the return on each corbel.
  joinery(axis,6.782,z,5.403,.214,1.434,chestnut,lacquer);
  joinery(axis,6.912,z,5.83,.118,1.628,bark,lacquer);
  joinery(axis,7.263,z-.34,3.973,.487,1.628,0x4e2e28,lacquer);
  joinery(axis,7.445,z-.435,4.192,.244,1.671,0x51312c,lacquer);
  // The set-back storey steps up behind the ridge. Ends of the rafters
  // and two nested fret returns show in the small triangles on either side.
  for(const face of sides){
    const Z=z-.413+.87*face;
    for(const [h,l,b,d,c,k] of [[7.328,4.087,.051,.182,bark,lacquer],
      [7.37,4.122,.033,.127,bronze,gilt],[7.548,4.176,.068,.183,chestnut,lacquer],
      [7.592,4.227,.024,.187,0x98684a,gilt]])joinery(axis,h,Z,l,b,d,c,k);
    for(const side of sides){
      const u=axis+side*1.504;
      for(let j=0;j<6;j++)joinery(u+.184*(j-2.5),7.476,Z+.02*face,.12,.155,.081,
        j%2?chestnut:0x6d4335,lacquer);
      for(let j=0;j<2;j++){
        const X=u+side*(.138+j*.216);
        joinery(X,7.501-j*.057,Z+.081*face,.427-.225*j,.027,.047,0x936343,lacquer);
        joinery(X+side*(.199-.112*j),7.457-j*.051,Z+.082*face,.029,.111,.053,
          0x855038,lacquer);
      }
    }
  }
  const apron=new T.Shape();
  apron.moveTo(.597,6.952);
  apron.lineTo(2.558,6.952);apron.lineTo(2.558,6.821);
  apron.bezierCurveTo(2.344,6.836,2.285,6.708,2.154,6.708);
  apron.lineTo(.719,6.708);apron.lineTo(.59,6.785);apron.closePath();
  cast('omenValance',apron,.057,.008);
  const clasp=new T.Shape();
  clasp.moveTo(0,0);clasp.lineTo(.065,-.068);clasp.lineTo(.107,-.236);
  clasp.bezierCurveTo(.14,-.327,.047,-.376,-.082,-.385);
  clasp.lineTo(-.197,-.384);clasp.lineTo(-.197,-.351);
  clasp.bezierCurveTo(.054,-.335,.05,-.262,.015,-.183);
  clasp.lineTo(-.043,-.057);clasp.lineTo(0,0);
  cast('omenHasp',clasp,.149,.007).rotateY(-PI/2);
  const fork=courtCasting(work,'omenFork'),hub=6.604;
  fork.pair([[.353,6.758,.343,.05,.086],[.35,6.635,.347,.046,.069],
    [.31,6.505,.351,.048,.063],[.216,6.382,.358,.047,.059],[.121,6.318,.361,.032,.043]],
    0x613d31,lacquer,[[.73,.009,bronze],[-.68,.006,gold]],4);
  // A solid yoke joins the two cheeks under the lintel. The pin and
  // small dial sit inside the recess, partly masked by the beam above.
  const yoke=new T.Shape();
  yoke.moveTo(-.363,6.781);
  yoke.bezierCurveTo(-.388,6.46,-.227,6.357,0,6.327);
  yoke.bezierCurveTo(.227,6.357,.388,6.46,.363,6.781);
  yoke.closePath();
  cast('omenYoke',yoke,.607,.008);
  put('omenYoke',axis,0,z,1,1,1,0x50332b,lacquer);
  for(const s of sides){
    const trim=z+s*.853;
    fork.finish(axis,0,z,s>0?0:PI);
    for(const [y,w,h,c,k]of [[6.966,5.254,.038,gold,gilt],[6.922,5.138,.021,bronze,gilt],
      [6.99,5.308,.037,ink,steel]])joinery(axis,y,trim,w,h,.125,c,k);
    for(let j=-11;j<=11;j++)joinery(axis+j*.223,6.936,z+s*.622,.107,.105,.427,bark,lacquer);
    for(const k of sides){
      brace(axis+k*2.106,6.457,z+.56*s,k,.398);
      put('omenValance',axis,0,trim,1,1,1,0x986852,lacquer,k===1?0:PI);
      const b=axis+k*1.467;
      put('omenHasp',b,6.868,trim+s*.052,1,1,1,0x875645,gilt,s===1?0:PI);
      joinery(b,6.479,trim-s*.089,.248,.086,.296,bark,lacquer);
      joinery(b,6.493,trim-s*.031,.275,.043,.243,0xb8854e,gilt);
      joinery(axis+k*1.386,6.586,z+s*.573,.786,.174,.411,0x67382d,lacquer);
      for(const u of [1.054,1.467,1.883,2.296]){
        const X=axis+u*k;
        put('plate',X,6.777,trim+s*.034,.015,.151,.017,bronze,gilt);
        flowers(X,6.858,trim+s*.065,.319,s);
      }
      joinery(axis+k*1.374,6.695,trim,1.548,.024,.081,0xc19059,gilt);
      joinery(axis+k*.959,6.523,z+s*.246,1.134,.233,.189,0x49312d,lacquer);
      joinery(axis+k*.873,6.401,z+s*.31,1.097,.024,.098,gold,gilt);
      flowers(axis+k*.876,6.508,z+s*.363,.311,s);
      for(let i=0;i<4;i++)bearing(axis+k*(.48+.211*i),6.387,z+s*.258,.047,.147,bronze,gilt);
      put('plate',axis+k*.138,6.332,z+s*.36,.037,.081,.101,bronze,gilt,0,k*.982);
    }
    bearing(axis,hub,z+s*.322,.369,.041,ink,steel);
    bearing(axis,hub,z+s*.345,.271,.023,0xbcb39a,china);
    badge(axis,hub,z+s*.364,.151,s>0?0:PI,'small');
    for(let j=0;j<10;j++){
      const a=j*PI/5;
      put('plate',axis+.153*cos(a),hub+.153*sin(a),z+s*.364,.046,.022,.045,gold,gilt,0,a);
    }
    put('shield',axis,hub-.094,z+s*.394,.045,.186,.051,pale,gilt);
  }
  omenPediment(work,foundry);
}
