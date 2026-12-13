/* Pots and bolts have a profile, a foot and a cut edge all the way round.
   The stall inventory and the tea-house foreground use the same pieces. */
function buildWestGoods(kit,shop,traders){
  const {T,geo,mat,put,box,joinery,turned,line,roundBeam,patch,sides}=kit;
  const {frame,ebony,wine,brown,cedar,teal,gilt,brass,bronze}=shop;
  const {metal,ware}=mat;
  const {sin,cos,PI}=Math,tau=2*PI;
  const celadon=0x69b6a5,ivory=0xeee0c6,lazuli=0x285477,amber=0xcb652a;
  const colors=[celadon,ivory,lazuli,0x908b6f,0x318588,ivory,0xd69a5b];
  const silks=[0xc63c2c,0xe79b36,0x226d72,0xf7d092,0x653856,0x92bda1,0x334068,0xe9683b];
  turned('porcelain',[[.005,0],[.21,0],[.215,.043],[.186,.058],[.212,.119],[.312,.274],
    [.361,.418],[.363,.528],[.327,.617],[.233,.707],[.126,.751],[.092,.826],[.09,.947],
    [.146,.973],[.153,1],[.12,1],[.104,.974],[.069,.952],[.067,.824],[.002,.747]],18);
  turned('roundJar',[[.001,0],[.288,.001],[.304,.041],[.344,.081],[.4,.192],[.461,.388],
    [.464,.574],[.437,.689],[.379,.766],[.218,.836],[.201,.899],[.225,.916],[.225,.948],
    [.183,.961],[.172,.911],[.175,.818],[.001,.78]],18);
  turned('roll',[[.061,-.5],[.428,-.5],[.482,-.495],[.501,-.486],[.5,.488],
    [.473,.498],[.062,.5],[.062,-.5]],14);
  turned('bamboo',[[.001,.004],[.377,.004],[.409,.053],[.49,.432],[.503,.457],
    [.495,.493],[.459,.498],[.433,.415],[.366,.121],[.001,.12]],18);
  turned('teaBowl',[[0,.001],[.22,.001],[.221,.068],[.197,.119],[.26,.148],[.396,.248],
    [.489,.421],[.526,.546],[.529,.575],[.499,.574],[.446,.428],[.366,.29],[.247,.216],[.01,.187]],19);
  turned('saucer',[[0,0],[.241,0],[.313,.052],[.46,.086],[.5,.127],[.493,.148],
    [.453,.122],[.383,.097],[.287,.074],[.226,.066],[0,.068]],19);

  geo.glazeRim=new T.TorusGeometry(.5,.011,4,24);
  const ring=(x,y,z,d,c=brass)=>put('glazeRim',x,y,z,d,d,d,c,metal,0,0,PI/2);
  function jar(name,x,y,z,d,h,c,detail=false){
    const motif=c===ivory?mat.landscape:c===lazuli||c===0x318588?mat.flower:ware;
    put(name,x,y,z,d,h,d,c,motif);
    if(name==='porcelain'){
      put('pin',x,y+.828*h,z,.142*d,.014*h,.142*d,ebony);
      if(detail){
        ring(x,y+.989*h,z,.293*d);
        ring(x,y+.591*h,z,.694*d);
      }
    }else{
      put('pin',x,y+.928*h,z,.361*d,.021*h,.361*d,ebony);
      if(detail){
        put('cap',x,y+.976*h,z,.518*d,.132*h,.518*d,amber,ware);
        put('bead',x,y+1.069*h,z,.152*d,.09*h,.152*d,gilt,metal);
        ring(x,y+.941*h,z,.479*d);
      }
    }
  }
  function cup(x,y,z,d,c){
    put('saucer',x,y,z,d*1.641,d*.69,d*1.641,ivory,ware);
    put('teaBowl',x,y+.047*d,z,d,d,d,c,ware);
    ring(x,y+.619*d,z,d*1.039,gilt);
    put('pole',x,y+.503*d,z,.909*d,.009*d,.909*d,0x8a451a,mat.tea);
  }
  // A shoulder pot with a bamboo bail, gilt clasps and an upturned spout.
  patch('kettle',48,16,(u,v)=>{
    const a=tau*u,r=(.185+.281*sin(PI*(.062+.905*v))**.739)*(1+.028*cos(12*a));
    return [r*sin(a),v*.683,r*cos(a),u,v];
  });
  patch('pour',22,14,(u,t)=>{
    const a=tau*u,r=.042+.131*(1-t)**3+.013*t**6;
    const theta=1.29*t;
    return [.347+.462*t-.116*t*t-r*cos(a)*sin(theta),
      .224+.444*t*t+r*cos(a)*cos(theta),r*sin(a),u,t];
  });
  turned('teaLid',[[.001,.664],[.226,.676],[.282,.695],[.275,.738],[.152,.798],
    [.087,.82],[.054,.849],[.091,.888],[.061,.935],[.003,.939]],32);
  const grip=new T.CatmullRomCurve3([[-.403,.49],[-.505,.833],[-.347,1.154],
    [0,1.229],[.342,1.149],[.462,.821],[.367,.498]].map(([u,v])=>new T.Vector3(u,v,0)));
  geo.bail=new T.TubeGeometry(grip,34,.035,9,false);
  function kettle(x,y,z,d,a,c){
    const p=frame(x,y,z,a);
    for(const key of ['kettle','pour','bail','teaLid']){
      const handle=key==='bail';
      put(key,x,y,z,d,d,d,handle?brown:c,handle?mat.basket:key==='kettle'?mat.flower:ware,a);
    }
    put('bead',...p(.694*d,.666*d,0),.095*d,.013*d,.096*d,ebony,0,a,-.272);
    for(const t of sides)put('orb',...p(t*.414*d,.49*d,0),.138*d,.138*d,.111*d,brass,metal,a);
    for(const [h,w] of [[.011,.56],[.698,.56],[.738,.545],[.851,.116]])ring(x,y+h*d,z,w*d);
    put('pole',x,y+.023*d,z,.576*d,.051*d,.576*d,bronze,metal);
    put('orb',x,y+.943*d,z,.083*d,.098*d,.083*d,gilt,metal);
  }
  function basket(x,y,z,d,kind,j){
    put('bamboo',x,y,z,d,d,d,0xc28748,mat.basket);
    for(const h of [.067,.424])put('pole',x,y+d*h,z,d*(h>.2?.981:.856),d*.029,d*(h>.2?.981:.856),brown,mat.basket);
    const c=(kind==='fruit'?[0xd84120,0xf3a12b,0x98ad4b,0xf6b632]:[0xc04622,0xe69d22,0x7d4335,0xd3a67b])[j];
    if(kind==='spice'){
      put('cap',x,y+.515*d,z,d*.887,d*.253,d*.887,c,mat.fruit);
      put('bead',x,y+.615*d,z,d*.668,d*.268,d*.668,c,mat.fruit);
      for(let i=0;i<15;i++){
        const a=i*2.398,r=d*.37*Math.sqrt(i/15);
        put('ember',x+r*sin(a),y+.714*d-.41*r,z+r*cos(a),d*.138,d*.121,d*.129,c,mat.fruit,a);
      }
      return;
    }
    for(let i=0;i<28;i++){
      const a=i*2.399,r=d*.385*Math.sqrt(i/28),h=.706*d-1.47*r*r/d;
      const X=x+r*sin(a),Y=y+h,Z=z+r*cos(a),q=d*(.136+.058*(.5+.5*sin(i*8.7)));
      put('bead',X,Y,Z,q,q*.944,q,c,mat.fruit,a);
      if(i%4===0)put('shield',X+q*.18,Y+q*.507,Z,q*.726,q*.114,q*.294,0x51702b,mat.leafGold,a,.283);
    }
  }
  for(const {p,a,w,kind} of traders){
    const top=1.007;
    if(kind==='porcelain'){
      for(let i=-3;i<=3;i++){
        const u=.507*i,h=.764+.262*sin(i*15);
        jar(i%2?'porcelain':'roundJar',...p(u,top,-.213),i%2?.565:.458,h,colors[i+3],true);
        if(i%2===0)cup(...p(u-.101,top,.249),.224,colors[4-i/2]);
        else jar('porcelain',...p(u+.12,top,.264),.369,.439,ivory);
        for(const [j,Y] of [.521,1.316,2.115].entries()){
          const k=(i+3+2*j)%7;
          jar(k%3?'porcelain':'roundJar',...p(.532*i,Y,-2.346),k%3?.511:.44,
            .462+.218*(.5+.5*cos(j*5.485+i)),colors[k]);
        }
      }
    }else if(kind==='silk'){
      for(let i=-4;i<=4;i++){
        const d=.379,u=i*.431,h=.812+.287*cos(7.56*i);
        put('roll',...p(u,top+h*.5,-.242),d,h,d,silks[(i+9)%8],mat.roll,a);
        put('pin',...p(u,top+h,-.242),.097,.047,.097,brown);
        for(const y of [.12,.81])put('pole',...p(u,top+y*h,-.242),d+.012,.033,d+.012,brass,metal);
      }
      for(let j=-1;j<=1;j++){
        for(let k=0;k<3;k++){
          joinery(...p(j*1.39,top+.069+k*.113,.239),1.341,.132,.451,silks[(j+1+3*k)%8],mat.weave,a);
          for(const h of [.661,1.457,2.254]){
            put('roll',...p(j*1.39,h+(k===2?.225:0),-2.417+(k===2?0:k?.151:-.151)),
              .277,1.232,.277,silks[(k+3*j+4+Math.floor(h))%8],mat.roll,a,PI/2);
          }
        }
      }
    }else if(kind==='tea'){
      for(const j of [-1,0,1]){
        kettle(...p(j*1.175,top,-.109),.513,a+.247-j*.438,[celadon,lazuli,amber][j+1]);
        for(const t of sides)cup(...p(j*1.175+t*.327,top,.219),.178,ivory);
      }
    }else{
      for(let j=0;j<4;j++)basket(...p((j-1.5)*(w-.667)/4,top,-.024),.819,kind,j);
    }
  }

  // The two handcarts flank the walking route. Turn the drawbars away
  // from the adjacent crossing and bind each load to its timber bearers.
  function handcart(x,z,a,kind){
    const p=frame(x,westPlan.street,z,a);
    const plank=(u,h,v,w,b,d,c,k=mat.board)=>joinery(...p(u,h,v),w,b,d,c,k,a);
    plank(0,.756,0,1.463,.174,2.338,brown);
    for(const s of sides){
      plank(s*.548,.673,.087,.09,.17,2.417,ebony);
      plank(s*.726,.918,0,.101,.224,2.348,cedar);
      plank(s*.692,.984,0,.099,.043,2.361,brass,metal);
      plank(s*.519,.357,-.937,.113,.678,.115,wine);
      roundBeam(p(s*.431,.689,.717),p(s*.406,.938,2.087),.048,brown,mat.board,'pole');
      roundBeam(p(s*.414,.91,1.928),p(s*.406,.958,2.213),.062,ebony,mat.board,'pole');
      const X=.827*s;
      const wheel=(u,h,v)=>p(X+u,.497+h,v+.209);
      put('axleRim',...wheel(0,0,0),.971,.617,.971,brown,mat.board,a+PI/2,0,PI/2);
      put('glazeRim',...wheel(.063*s,0,0),.973,.973,.973,bronze,metal,a+PI/2);
      for(let i=0;i<12;i++){
        const b=i*PI/6;
        roundBeam(wheel(0,0,0),wheel(0,.435*cos(b),.435*sin(b)),.027,cedar,0,'pin');
      }
      put('pole',...wheel(.032*s,0,0),.197,.341,.197,bronze,metal,a,Math.PI/2);
      put('bead',...wheel(.201*s,0,0),.11,.148,.133,brass,metal,a);
    }
    for(const f of sides){
      const v=.556*f,h=kind&&f===1?1.044:.769;
      plank(0,.84+h*.5,v,1.238,h,1.062,kind?0xb67342:0x99562c);
      for(const t of sides){
        plank(.416*t,.84+h*.5,v,.069,h+.031,1.112,0x452921,mat.cord);
        plank(0,.84+h*.5,v+.358*t,1.256,h+.043,.079,bronze,metal);
      }
      if(kind){
        for(let j=-1;j<=1;j++)put('roll',...p(0,1.017+h,v+.327*j),.313,1.222,.313,
          silks[3+j+f],mat.roll,a,PI/2);
      }else{
        basket(...p(0,.861+h,v),.97,'fruit',f<0?1:0);
      }
    }
  }
  for(const [x,z] of westPlan.carts)handcart(x,z,x<0?.052:PI-.067,x<0);

  // Tea house. Table edges and stools stay outside the walkable centre
  // and the cross aisle. The two recesses frame the view down the street.
  const floor=westHeight(66);
  for(const s of sides){
    const cx=2.522*s,cz=66.623;
    const p=frame(cx,floor,cz);
    for(const [y,w,h,d,c,k] of [[.956,2.724,.075,1.349,brown,mat.board],[.895,2.682,.054,1.271,brass,metal],
      [.819,2.615,.105,1.231,ebony,0],[.996,2.439,.016,1.109,wine,mat.weave]]){
      joinery(...p(0,y,0),w,h,d,c,k);
    }
    for(const u of sides){
      for(const v of sides){
        const x=u*1.166,z=.482*v;
        joinery(...p(x,.394,z),.173,.809,.175,wine);
        joinery(...p(x,.119,z),.214,.223,.214,bronze,metal);
        line(t=>p(x-u*.421*t,.383+.372*sin(t*PI/2),z+.09*v),8,.049,cedar);
      }
      box(...p(0,1.006,u*.521),2.326,.007,.017,gilt,metal);
      box(...p(u*1.166,1.006,0),.021,.007,1.059,gilt,metal);
      put('cap',...p(u*.554,.258,1.128),.486,.504,.486,wine);
      put('pole',...p(u*.554,.503,1.128),.571,.113,.571,bronze,metal);
      put('bead',...p(u*.554,.573,1.128),.579,.173,.579,teal,mat.weave);
    }
    const top=1.006;
    kettle(...p(-s*.564,top,-.214),.616,s>0?PI+.349:.473,s>0?celadon:0x275052);
    cup(...p(-s*.934,top,.183),.231,ivory);
    cup(...p(-s*.329,top,.271),.187,s>0?teal:ivory);
    basket(...p(s*.777,top,-.121),.673,'fruit',s>0?0:1);
    jar('porcelain',...p(s*.117,top,-.278),.404,.641,ivory,true);
    put('roll',...p(s*.533,top+.068,.365),.131,1.14,.131,0xe2be82,mat.roll,-.084*s,PI/2);
    for(const t of sides)put('bead',...p(s*.533+t*.574,top+.072,.365+t*s*.05),.146,.146,.148,gilt,metal);

    // Carved corner spandrels, tasseled curtain ties and paired chimes.
    const x=s*3.821;
    joinery(x,floor+1.967,65.187,.267,3.981,.392,wine);
    for(const y of [.071,.287,2.288,3.54])joinery(x,floor+y,65.187,.317,.114,.414,brass,metal);
    for(let i=0;i<2;i++){
      const X=s*(2.711+.389*i),Y=floor+3.298-.165*i;
      kit.pendant(X,Y,65.446,.733+i*.051);
      roundBeam([X,Y,65.446],[X,floor+3.977,65.446],.014,brass,metal);
    }
    for(const [i,r] of [1.367,1.499,1.727].entries()){
      line(t=>[x-s*r*(1-cos(PI*t/2)),floor+3.879-r*(1-sin(PI*t/2)),65.287],
        18,i===1?.129:.036,i===1?wine:gilt,i===1?0:metal);
    }
    for(let i=0;i<8;i++){
      const a=(i+1)*PI/18,r=1.696;
      put('shield',x-s*r*(1-cos(a)),floor+3.879-r*(1-sin(a)),65.328,.127,.211,.153,brass,metal,0,s*a);
    }
    shop.swag(s*2.358,floor+3.947,65.471,3.007,1.046,PI,0x9c251c);
    shop.lamp(s*6.05,floor+3.213,69.641,.792,1.117,0xff9544,.921);
  }
}
