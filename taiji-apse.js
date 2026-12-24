// The return walls carry the upper nave. The screen ties into a recessed
// transom, with light behind the open carving as well as over the seat.
function taijiApse(work){
  const {T,put,geo,box,mat,roundBeam,sides}=work,p=taijiPlan,b=taijiPaint;
  const {PI}=Math;
  geo.tjApseSkylight=chamferedBlock(T,.009,.038,.007);
  const back=p.back,tall=p.soffit;
  geo.tjApseJamb=chamferedBlock(T,.045,.002,.054);
  geo.tjApseArchitrave=chamferedBlock(T,.002,.082,.043);
  geo.tjApseLeaf=chamferedBlock(T,.013,.008,.241);
  const tie=(x,y,z,w,h,d,c,k)=>put('tjApseArchitrave',x,y,z,w,h,d,c,k);
  const stile=(x,y,z,w,h,d,c,k)=>put('tjApseJamb',x,y,z,w,h,d,c,k);
  const plate=(x,y,z,w,h,d,c,k)=>put('tjApseLeaf',x,y,z,w,h,d,c,k);

  // The door of the alcove is held open. The light header picks up the
  // second rail, set back and slightly splayed behind the front folds.
  const at=-16.89;
  tie(0,15.542,at,14.61,.62,.667,b.ebony,mat.sandal);
  tie(0,15.764,at-.574,14.802,.83,1.114,b.umber,mat.oak);
  tie(0,15.504,at+.226,14.508,.385,.276,b.red,mat.lacquer);
  for(const [h,w,d,c,m] of [[15.276,.082,.697,b.ochre,mat.bronze],
    [15.349,.027,.743,b.leaf,mat.inlay],[15.692,.051,.741,b.brass,mat.burnished],
    [15.844,.164,.88,b.pine,mat.polychrome],[15.941,.058,.968,b.ochre,mat.bronze],
    [16.113,.317,1.043,b.teak,mat.sandal],[16.29,.077,1.094,b.ink,mat.ebony]]){
    tie(0,h,at,14.639,w,d,c,m);
  }
  for(const s of sides){
    for(const x of [4.602,6.42]){
      plate(s*x,15.236,at,.255,.145,.559,b.brass,mat.bronze);
      plate(s*x,15.293,at,.316,.044,.578,b.leaf,mat.gilt);
    }
    for(const x of [6.017,7.357]){
      const z=at-.715-.26*(x-6.825);
      plate(s*x,15.326,z,.32,.178,.317,b.brass,mat.bronze);
    }
    for(let i=0;i<5;i++){
      const x=1.279+1.23*i;
      stile(x*s,15.518,at+.359,.078,.297,.059,b.brass,mat.bronze);
      put('bead',s*x,15.52,at+.393,.093,.1,.047,b.wire,mat.inlay);
      if(i%2!==0)continue;
      stile(s*x,19.467,at,.328,6.473,.427,b.red,mat.lacquer);
      for(const [h,w,t]of [[16.416,.497,.176],[22.159,.576,.45],[22.504,.694,.257]]){
        tie(s*x,h,at,w,t,w,b.pine,mat.polychrome);
        tie(s*x,h-t*.5,at,w+.039,.063,w+.041,b.ochre,mat.bronze);
      }
    }
  }
  // Facing the nave, the projecting horns frame a narrow, uninterrupted
  // view of the seat. The long leaves splay towards the observer. Their
  // dark side is deliberately bare, with gold wire only on the ridge.
  const bronze=courtCasting(work,'tjApseKnee');
  const gold=[[.68,.016,b.ochre,mat.burnished],[-.65,.013,b.leaf,mat.inlay]];
  bronze.pair([[6.963,7.23,-10.51,.224,.172],[6.758,7.587,-10.488,.229,.239],
    [6.487,7.712,-10.63,.213,.197],[6.109,7.754,-10.851,.18,.176],
    [5.66,7.612,-11.19,.112,.12],[5.304,7.322,-11.561,.067,.074],
    [5.128,7.123,-11.79,.011,.013]],0x235e58,mat.celadon,gold,7);
  bronze.pair([[6.957,7.031,-10.52,.092,.057],[6.622,7.384,-10.401,.097,.083],
    [6.179,7.501,-10.719,.105,.109],[5.765,7.481,-11.003,.067,.105],
    [5.407,7.34,-11.394,.006,.014]],0x447f74,mat.celadon,[[0,.013,b.ochre,mat.inlay]],6);
  bronze.pair([[6.94,7.118,-10.21,.067,.037],[6.716,7.53,-10.246,.029,.033],
    [6.351,7.699,-10.437,.033,.031],[6.071,7.753,-10.685,.018,.02],
    [5.782,7.7,-10.938,.003,.008]],b.leaf,mat.burnished,[],5);
  bronze.pair([[6.993,7.3,-10.287,.066,.056],[6.791,7.731,-10.325,.069,.081],
    [6.495,7.944,-10.499,.031,.072],[6.176,8.118,-10.784,.014,.025],
    [6.074,8.26,-10.89,.008,.012]],b.brass,mat.bronze,[],6);
  bronze.pair([[7.116,12.433,at,.128,.145],[6.943,13.421,at,.29,.26],
    [6.418,14.463,at,.389,.286],[5.386,15.047,at,.254,.266],
    [3.774,15.324,at,.101,.122]],b.oxide,mat.lacquer,gold,5);
  bronze.pair([[6.968,13.795,at,.079,.087],[6.762,14.575,at,.151,.117],
    [6.198,15.141,at,.107,.116],[5.672,15.349,at,.036,.053]],b.pine,mat.polychrome,gold,5);
  bronze.pair([[6.933,14.183,at,.044,.062],[6.542,14.66,at,.119,.078],
    [6.282,14.831,at,.083,.086],[6.197,14.689,at,.019,.027]],b.ochre,mat.burnished,[],6);
  // A pierced crest supports a small chased medallion over the two rails.
  for(const s of sides){
    for(const x of [.28,.884]){
      bronze.leaf([[x*s,15.564,at+.367,.032,.016],[x*s*.771,15.619,at+.381,.063,.029],
        [x*s*.239,15.533,at+.392,.044,.026],[x*s*.17,15.426,at+.374,.013,.019]],
        b.ochre,mat.burnished,[],5);
    }
  }
  put('orb',0,15.539,at+.368,.207,.244,.134,b.ochre,mat.bronze);
  put('orb',0,15.539,at+.406,.147,.194,.103,b.jade,mat.celadon);
  bronze.finish();

  for(const s of sides){
    // Gable walls step down to the aisles. A deep reveal at each turn
    // separates the gold surface on the return from the quiet blue grey wall.
    box(s*18.15,7.603,-11.535,21.92,15.206,.687,b.ink,mat.wallBlue);
    box(s*10.039,19.026,-11.588,6.268,7.956,.768,b.pine,mat.wallBlue);
    tie(s*10.156,15.146,-11.126,6.107,.436,.379,b.oxide,mat.lacquer);
    tie(s*10.156,14.969,-10.96,6.12,.075,.093,b.brass,mat.bronze);
    plate(s*10.156,18.617,-11.205,5.931,5.954,.247,0x899495,mat.wallBlue);
    for(const x of [7.483,10.03,12.594]){
      stile(s*x,19.026,-10.936,.281,7.844,.372,b.oxide,mat.lacquer);
      stile(s*x,19.043,-10.757,.048,7.51,.04,b.ochre,mat.bronze);
    }
    const length=p.sideEnd-back,centre=(p.sideEnd+back)*.5;
    box(s*7.61,tall*.5,centre,.722,tall+.074,length+.52,0x767c80,mat.wallBlue);
    const {lay}=courtBay(work,s*7.25,centre,-s*PI/2);
    for(const [h,w,d,c,k] of [[3.922,.53,.42,b.pine,mat.ashlar],
      [4.187,.066,.498,b.ochre,mat.burnished],[4.327,.216,.36,b.ink,mat.ashlar],
      [5.881,.354,.386,b.ink,mat.ebony],[6.084,.076,.412,b.brass,mat.inlay],
      [6.218,.238,.348,b.pine,mat.polychrome],[13.446,.46,.445,b.teak,mat.sandal],
      [13.762,.197,.604,b.red,mat.lacquer],[13.886,.059,.648,b.brass,mat.bronze],
      [14.014,.226,.668,b.pine,mat.polychrome],[19.132,.152,.348,b.oxide,mat.lacquer],
      [21.955,.945,.691,b.umber,mat.oak],[22.401,.188,.927,b.pine,mat.polychrome]]){
      lay('tjApseArchitrave',0,h,.067,length+.142,w,d,c,k);
    }
    const spacing=length/4;
    for(let j=0;j<=4;j++){
      const u=s*(j-2)*spacing;
      lay('tjApseJamb',u,13.298,.162,.502,19.328,.491,b.pine,mat.polychrome);
      lay('tjApseJamb',u,10.417,.415,.213,14.015,.091,b.ebony,mat.sandal);
      for(const h of [4.168,13.862,21.553]){
        lay('plate',u,h,.196,.733,.259,.628,b.ink,mat.ebony);
        lay('plate',u,h+.063,.196,.751,.086,.649,b.ochre,mat.bronze);
      }
      if(j===4)continue;
      const x=u+s*spacing*.5;
      for(const [h,w,d,c,k] of [[5.051,1.472,.117,0x697984,mat.ashlar],
        [9.814,7.185,.08,0x939597,mat.plaster],[17.819,7.337,.103,b.pine,mat.wallBlue]]){
        lay('tjApseLeaf',x,h,d*.5,spacing-.347,w,d,c,k);
      }
      for(const a of sides){
        lay('tjApseJamb',x+a*1.854,9.808,.105,.063,6.453,.079,b.ink,mat.ebony);
        lay('rail',x,9.808+3.213*a,.109,3.719,.049,.062,b.brass,mat.bronze);
      }
      for(let k=-2;k<=2;k++)lay('stile',x+.688*k,17.716,.153,.106,6.989,.201,b.umber,mat.oak);
    }
    // Corner posts under the upper nave and the two side panels of the
    // clerestory are behind the seat, clear of the arm of the casting.
    box(s*5.746,tall*.5,back-.419,3.925,tall+.132,.845,0x6a7075,mat.wallBlue);
    for(const x of [4.114,6.795]){
      stile(s*x,13.306,back+.128,.31,19.446,.432,b.ebony,mat.sandal);
      stile(s*x,13.158,back+.343,.148,18.94,.075,b.brass,mat.bronze);
      for(const h of [4.42,14.026,21.756])tie(s*x,h,back+.217,.58,.227,.612,b.ochre,mat.burnished);
    }
    plate(s*5.376,9.128,back+.081,2.351,8.923,.217,0x7d7a71,mat.plaster);
    plate(s*5.376,17.866,back+.074,2.351,7.591,.216,b.pine,mat.wallBlue);
    for(const y of [5.093,13.132,14.625,21.233])tie(s*5.376,y,back+.222,2.423,.074,.071,b.ochre,mat.bronze);
  }
  // Reeded mullions stand forward of a continuous silk light. The screen
  // itself is deeply undercut. There is no picture on the window.
  box(0,2.281,back-.41,7.638,4.562,.835,b.ink,mat.ashlar);
  box(0,18.438,back-.413,7.641,9.135,.835,b.red,mat.lacquer);
  plate(0,9.236,back-.739,7.674,9.477,.121,0xffddb0,mat.amber);
  for(const h of [4.504,13.873,19.118,21.854]){
    tie(0,h,back-.046,7.98,.253,.57,b.teak,mat.sandal);
    tie(0,h+.075,back+.214,7.94,.047,.142,b.ochre,mat.burnished);
  }
  for(let i=-9;i<=9;i++){
    const x=i*.399;
    stile(x,9.16,back-.362,i%3?.047:.104,9.462,.197,b.brass,mat.bronze);
    if(i%3===0)stile(x,17.986,back+.091,.132,8.023,.219,b.umber,mat.sandal);
    if(i===9)continue;
    for(const y of [4.74,13.644]){
      const q=y<6?1:-1;
      roundBeam([x,y,back-.331],[x+.1995,y+q*.503,back-.331],.019,b.ochre,mat.inlay,'rod');
      roundBeam([x+.1995,y+q*.503,back-.331],[x+.399,y,back-.331],.019,b.ochre,mat.inlay,'rod');
    }
  }
  for(const y of [4.741,5.264,13.141,13.643])tie(0,y,back-.331,7.687,.046,.09,b.ochre,mat.bronze);
  // Roof lantern above the open ceiling well. The baffles are outside the
  // shaft of sunlight and overlap the ceiling by a full timber thickness.
  const {z:well,top,width,depth}=p.lantern;
  for(const s of sides){
    box(s*3.746,25.279,well,.334,4.671,10.593,b.pine,mat.polychrome);
    box(0,25.289,well+5.23*s,7.834,4.69,.351,b.umber,mat.oak);
    for(const z of [-3.76,-1.29,1.29,3.76]){
      const r=well+z;
      stile(s*3.514,25.288,r,.223,4.469,.299,b.teak,mat.sandal);
      put('plate',s*3.461,26.876,r,.285,.15,.317,b.ochre,mat.bronze);
    }
  }
  put('tjApseSkylight',0,top,well,width,.095,depth,0xffefcf,mat.amber);
}
