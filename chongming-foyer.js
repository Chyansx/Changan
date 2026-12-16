// The suspension points belong to different bents. The first tie rises
// through the roof of the aisle, above the pair of drops at the threshold.
function chongmingBents(work){
  const {T,put,geo,box,joinery,mat,sides}=work;
  const {steel,gilt,lacquer,roofHall:board}=mat;
  const iron=0x32303a,black=0x222632,ink=0x1d2130,timber=0x493936;
  const trim=0x55412e,bronze=0x866138,gold=0xc59c5b,old=0x704b2a;
  const bays=[48.345,53.72,62.58,71.46],ceiling=19.38;
  const plank=(x,h,z,w,t,d,c,k)=>box(x,h+t*.5,z,w,t,d,c,k);
  // A hollow return along the two ends of a cantilever.
  const bracket=new T.Shape();
  bracket.moveTo(-1.357,.421);
  bracket.lineTo(1.357,.421);
  bracket.lineTo(1.357,.201);
  bracket.quadraticCurveTo(1.357,.028,1.116,.052);
  bracket.lineTo(1.116,.161);
  bracket.bezierCurveTo(.879,.217,.904,-.168,.638,-.159);
  bracket.bezierCurveTo(.495,-.164,.522,-.356,.502,-.393);
  bracket.lineTo(-.502,-.393);
  bracket.bezierCurveTo(-.522,-.356,-.495,-.164,-.638,-.159);
  bracket.bezierCurveTo(-.904,-.168,-.879,.217,-1.116,.161);
  bracket.lineTo(-1.116,.052);
  bracket.quadraticCurveTo(-1.357,.028,-1.357,.201);
  bracket.closePath();
  geo.portalCrutch=new T.ExtrudeGeometry(bracket,{
    depth:.434,curveSegments:4,bevelThickness:.03,bevelSize:.027,bevelSegments:1
  }).translate(0,0,-.217);
  // The reverse face of the headwall sees the roof. The lower, narrow
  // blade at z=42.2 shows against the white skylight from the outer step.
  plank(0,ceiling,57.169,37.49,1.14,34.625,ink,board);
  plank(0,18.71,41.575,37.319,.766,2.412,timber,lacquer);
  plank(0,17.78,42.267,37.238,.987,.801,ink,lacquer);
  joinery(0,17.921,42.666,37.184,.095,.158,old,gilt);
  joinery(0,18.597,42.666,37.279,.176,.156,black,steel);
  for(const s of sides){
    // The hanging rail for the long banners stays above the pendant light.
    plank(s*12.393,17.78,41.187,12.486,.956,1.466,black,lacquer);
    for(const [y,c,k]of [[17.126,black,lacquer],[17.683,trim,gilt]]){
      joinery(s*12.397,y,43.197,12.688,y<17.5?1.251:.19,1.006,c,k);
    }
    joinery(s*12.395,16.194,43.724,12.937,.964,.439,iron,steel);
    joinery(s*12.396,15.747,43.731,13.022,.143,.487,trim,gilt);
    for(let j=0;j<9;j++){
      const x=s*(6.633+j*1.379);
      joinery(x,16.283,43.288,.39,.39,1.263,timber,lacquer);
      put('plate',x,16.251,43.926,.281,.289,.12,old,gilt);
      put('shield',x,16.251,43.992,.169,.168,.038,bronze,gilt);
    }
    // High dados behind the fabric and thinner strips on the soffit.
    joinery(s*13.896,15.489,42.252,5.314,.433,.413,timber,lacquer);
    joinery(s*13.896,15.347,42.25,5.398,.063,.486,old,gilt);
    for(let i=0;i<3;i++){
      const x=s*(11.824+1.322*i);
      put('portalCrutch',x,15.794,42.244,.791,1.084,.878,iron,steel,Math.PI/2);
      joinery(x,16.977,42.792,.434,1.583,.308,timber,lacquer);
    }
    for(const [a,h] of [[6.59,16.858],[10.543,16.378],[12.482,16.452],[16.711,16.452]]){
      // Purlins at different levels follow the clear central span.
      const x=s*a;
      joinery(x,(ceiling+h)*.5,58.601,.655,ceiling-h+.349,31.913,timber,lacquer);
      joinery(x,h,58.601,.724,.169,31.972,trim,gilt);
    }
    joinery(s*18.248,12.389,58.912,.749,.871,31.039,iron,lacquer);
    // A low band of gilded brackets along the walls, set out between
    // the hanging cloths. They continue into the stone at the aisle posts.
    for(const [start,end]of [[43.951,47.482],[48.956,61.793],[63.274,70.812],[72.116,73.933]]){
      const length=end-start,z=.5*(start+end);
      for(const [x,h,t,c,k]of [[10.157,12.282,.732,black,lacquer],[10.216,11.907,.177,old,gilt],
        [10.348,11.754,.126,bronze,gilt],[10.283,12.618,.213,iron,steel]]){
        joinery(s*x,h,z,.579,t,length,c,k);
      }
      const n=Math.ceil(length/2.1);
      for(let j=0;j<n;j++){
        const u=start+(j+.5)*length/n;
        joinery(s*14.012,12.364,u,8.033,.47,.369,timber,lacquer);
        joinery(s*14.566,12.162,u,7.11,.21,.374,trim,steel);
        joinery(s*10.543,14.492,u,.433,3.86,.37,iron,steel);
        put('portalCrutch',s*10.513,12.892,u,.51,.67,.891,iron,lacquer);
        put('plate',s*10.402,11.771,u,.872,.212,.261,bronze,gilt);
        put('shield',s*10.379,11.652,u,.23,.117,.223,gold,gilt);
      }
      plank(s*14.124,12.576,z,7.968,.125,length,timber,board);
    }
  }

  // The central aisle has open coffers above the transverse girders.
  // Their gold lips run all the way back to the doors behind the camera.
  for(const [i,z] of bays.entries()){
    const w=i===0?1.438:.978;
    plank(0,15.864,z,37.309,1.232,w,iron,lacquer);
    joinery(0,17.441,z,37.15,.809,w+.157,timber,lacquer);
    for(const s of sides){
      joinery(0,16.026,z+s*w*.486,37.12,.088,.099,bronze,gilt);
      joinery(0,16.284,z+s*w*.486,37.2,.137,.143,black,steel);
    }
    for(let j=-3;j<=3;j++){
      const x=j*4.695;
      joinery(x,18.601,z,.82,1.674,w,black,lacquer);
      put('portalCrutch',x,18.996,z,1.196,.917,1.089,iron,lacquer,Math.PI/2);
      if(j===0)continue;
      joinery(x,16.364,z,.222,1.057,w+.187,trim,steel);
      for(const s of sides){
        put('shield',x,16.636,z+s*(w*.5+.089),.154,.261,.057,bronze,gilt);
      }
    }
  }
  const edges=[42.91,...bays,74.31];
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1],b=edges[i],z=(a+b)*.5;
    const span=b-a;
    for(let j=-4;j<=4;j++){
      const x=j*4.087;
      plank(x,19.093,z,.218,.39,span+.042,iron,lacquer);
      plank(x,19.068,z,.066,.056,span+.023,old,gilt);
    }
    const count=Math.ceil(span/2.9);
    for(let j=1;j<count;j++){
      const u=a+j*span/count;
      plank(0,19.168,u,37.31,.258,.221,timber,lacquer);
      plank(0,19.145,u,37.32,.051,.058,trim,gilt);
    }
  }
}

// A narrow aisle either side of the entry. The shoes follow the high and
// low pavements; the heads all strike the same soffit above the stairs.
function chongmingAisles(work){
  const {put,box,joinery,mat,sides}=work;
  const {steel,gilt,stoneHall:stone,lacquer,wallHall:wall,plaster}=mat;
  const ash=0x626775,dark=0x252b36,slate=0x424955,teal=0x344552,black=0x1e2330;
  const wood=0x463c3d,blue=0x404858,old=0x85603b,bronze=0x715338,gold=0xcfa663;
  const p=chongmingPlan;
  const stations=[42.902,48.345,53.72,62.58,71.46];
  const end=p.front;
  // The grille in the end wall is independently cast. Its jambs lap
  // 80 mm over these narrow returns and meet the continuous lintel.
  box(0,17.846,end+.413,37.403,3.964,.826,dark,wall);
  joinery(0,16.074,end+.034,37.47,.418,.6,wood,lacquer);
  joinery(0,16.019,end-.211,37.36,.066,.171,old,gilt);
  chongmingCourse(work,'aisleDado',.834,[
    [1.325,-.121],[1.325,.191],[1.242,.351],[1.229,.405],[1.168,.442],
    [1.104,.448],[1.104,.644],[1.197,.682],[1.197,.813],[1.01,.936],
    [1.01,1.355],[.921,1.419],[.892,1.467]
  ]);
  chongmingCourse(work,'aisleStone',.889,[
    [.909,0],[.909,.018],[.859,.031],[.859,.963],[.954,.977],[.954,1]
  ]);
  chongmingCourse(work,'aisleCap',.86,[
    [.962,0],[1.108,.081],[1.119,.153],[1.119,.943],[1.168,.984],
    [1.168,1.061],[1.017,1.178],[.941,1.234]
  ]);

  const crest=courtCasting(work,'aisleLeaf');
  const bud=[[.021,0,-.035,.013,.038],[.177,.141,.009,.061,.058],
    [.261,.295,.019,.121,.05],[.269,.452,.019,.102,.046],[.191,.51,-.022,.032,.042]];
  crest.pair(bud,0x926939,gilt,[[.316,.011,gold]],2);
  crest.pair([[.066,.014,-.02,.021,.036],[.254,.124,.022,.098,.048],
    [.529,.169,.011,.101,.043],[.607,.286,-.02,.008,.033]],bronze,gilt,[],2);
  crest.leaf([[0,-.027,0,.01,.042],[0,.283,.036,.09,.051],[0,.594,-.012,.022,.034]],
    0xb58a56,gilt,[[.07,.009,gold]],3);

  function pier(s,j,z){
    const x=s*(j?15.368:s<0?16.112:15.493);
    const y=chongmingHeight(x,z),cap=j?8.179+.427*y:9.076;
    const h=cap-1.381-y,tone=j?ash:0x34363c;
    put('aisleDado',x,y,z,1,1,1,slate,stone);
    put('aisleStone',x,y+1.377,z,1,h,1,tone,stone);
    put('aisleCap',x,cap-.032,z,1,1,1,blue,stone);
    for(const [dy,t,w,c,k]of [[.399,.058,2.476,bronze,gilt],[.748,.079,2.411,dark,steel],
      [1.123,.337,2.043,dark,mat.glyph],[1.338,.044,2.082,old,gilt]]){
      joinery(x,y+dy,z,w,t,w,c,k);
    }
    for(const [dy,t,w,c,k]of [[.115,.057,2.297,bronze,gilt],[1.038,.092,2.381,old,gilt],
      [1.238,.224,2.229,dark,steel],[1.403,.154,2.172,wood,lacquer]]){
      joinery(x,cap+dy,z,w,t,w,c,k);
    }
    for(const yaw of [0,-s*Math.PI/2,Math.PI]){
      const {lay,at}=chongmingBay(work,x,z,yaw);
      const centre=y+1.408+h*.5;
      lay('stile',0,centre,.856,.427,h-.081,.081,black,steel);
      for(const hand of sides){
        lay('stile',.232*hand,centre,.879,.031,h-.159,.036,bronze,gilt);
        for(const m of [1.307,1.817]){
          lay('shield',0,centre+hand*(.5*h-m),.911,.208,.587,.061,
            m<1.5?old:0x745936,gilt);
        }
      }
      lay('plate',0,y+1.12,1.021,.434,.423,.085,bronze,gilt,Math.PI*.25);
      lay('plate',0,y+1.12,1.069,.278,.282,.035,dark,mat.glyph,Math.PI*.25);
      lay('shield',0,y+1.12,1.101,.117,.123,.039,gold,gilt);
      if(!j&&yaw===0)continue;
      crest.finish(...at(0,cap+.197,1.102),yaw,1.1);
    }
    const bottom=cap+1.437;
    joinery(x,(bottom+15.877)*.5,z,1.773,15.933-bottom,1.784,wood,lacquer);
    for(const [w,dy,t,c,k]of [[1.891,14.141,.115,bronze,gilt],[2.036,14.403,.384,dark,steel],
      [2.14,14.715,.115,old,gilt],[2.543,15.533,.753,tone,stone]]){
      joinery(x,dy,z,w,t,w*.947,c,k);
    }
    joinery(x,15.166,z,2.367,.574,2.138,dark,steel);
    for(const dir of sides){
      joinery(x+s*.335,14.836,z+dir*.686,5.524,.379,.474,wood,lacquer);
      joinery(x+s*.423,14.775,z+dir*.686,5.437,.107,.523,old,gilt);
    }
  }

  for(const s of sides){
    box(s*15.702,8.146,end+.411,6.046,15.594,.822,blue,wall);
    // Deep reveals cut the glare from the pale screens in the entry.
    box(s*19.053,9.312,57.238,1.006,20.33,34.57,dark,wall);
    for(const y of [1.147,2.126,11.515,14.756,18.37]){
      joinery(s*18.434,y,57.192,.408,.456,34.296,y<3?slate:wood,y<3?stone:lacquer);
      joinery(s*18.222,y+.127,57.192,.121,.053,34.314,old,gilt);
    }
    joinery(s*15.502,8.537,end-.03,5.131,13.847,.475,slate,stone);
    for(const a of sides){
      joinery(s*15.502+2.36*a,8.537,end-.168,.267,13.892,.385,dark,steel);
      joinery(s*15.502+2.36*a,8.537,end-.365,.071,13.642,.063,bronze,gilt);
    }
    for(let j=0;j<stations.length;j++){
      const z=stations[j];
      pier(s,j,z);
      const {lay}=chongmingBay(work,s*18.55,z,-s*Math.PI/2);
      lay('stile',0,9.163,.225,1.204,18.379,.647,slate,stone);
      lay('stile',0,6.816,.521,.722,10.059,.189,dark,steel);
      lay('stile',0,6.816,.613,.123,10.098,.049,bronze,gilt);
      if(j===0)continue;
      const w=z-stations[j-1]-1.114;
      const centre=s*(stations[j-1]-z)*.5;
      lay('stile',centre,6.914,.067,w,9.325,.319,j%2?0x655e55:0x70696a,plaster);
      for(const hand of sides){
        lay('stile',centre+hand*(w*.5-.177),6.844,.239,.184,9.169,.152,teal,steel);
        lay('stile',centre+hand*(w*.5-.318),6.844,.247,.055,8.998,.097,old,gilt);
        for(const h of [2.793,10.967]){
          lay('plate',centre+hand*(w*.5-.371),h,.284,.402,.402,.14,teal,steel,Math.PI/4);
          lay('shield',centre+hand*(w*.5-.371),h,.353,.184,.242,.06,gold,gilt);
        }
      }
      lay('plate',centre,6.86,.191,w-.849,8.227,.155,blue,wall);
      for(const y of [2.744,10.96]){
        lay('rail',centre,y,.259,w-.421,.192,.15,wood,lacquer);
        lay('rail',centre,y,.349,w-.592,.043,.066,bronze,gilt);
      }
      for(let i=-2;i<=2;i++){
        const h=4.728+.97*(2-Math.abs(i)),y=6.588-.257*Math.abs(i);
        lay('stile',centre+i*.144*w,y,.277,.081,h,.092,teal,steel);
        for(const hand of sides){
          lay('shield',centre+i*.144*w,y+hand*h*.5,.327,.213,.601,.124,bronze,gilt);
          lay('shield',centre+i*.144*w,y+hand*h*.5,.374,.086,.386,.085,gold,gilt);
        }
      }
    }
  }
}
