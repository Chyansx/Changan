// North is at the top in the bronze plan, as on the city centreline.
// Only locations with a coordinate in the existing model receive a pin.
function archivePlanPoints(){
  const {marketX,southGate,barge,plaza,palaceGate,platform,palace}=CHANGAN;
  return [
    ['大明宫',0,palace],['重华台',0,platform],['朱雀门',0,palaceGate],
    ['天枢',0,plaza],['长乐街',marketX,0],['楼船',0,barge],['明德门',0,southGate]
  ];
}

const archivePoems=[
  '朝辭白帝彩雲間千里江陵一日還兩岸猿聲啼不住輕舟已過萬重山',
  '日照香爐生紫煙遙看瀑布掛前川飛流直下三千尺疑是銀河落九天',
  '天門中斷楚江開碧水東流至此回兩岸青山相對出孤帆一片日邊來',
  '國破山河在城春草木深感時花濺淚恨別鳥驚心烽火連三月家書抵萬金白頭搔更短渾欲不勝簪',
  '床前明月光疑是地上霜舉頭望明月低頭思故鄉'
];
const archiveLetters=[...new Set(archivePoems.join('')+'天地玄黃宇宙洪荒日月盈昃辰宿列張寒來暑往秋收冬藏'+
  '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥大理寺案牘庫長安城')];

function buildArchiveIndex(kit,shop){
  const {geo,put,joinery,box,patch,mat,sides,halo}=kit;
  const {blue,slate,ink,brass,bronze,gold,lantern}=shop;
  const {iron,brushed}=mat;
  const {wallZ:z,landing,screen}=archivePlan;
  const {width:w,height:h,y,columns,rows}=screen;
  const {sin,cos,PI,abs}=Math,tau=PI*2;
  const rim=(x,Y,Z,r,depth,w,c,k,facets=8,offset=PI/8)=>{
    const span=2*r*Math.tan(PI/facets);
    for(let i=0;i<facets;i++){
      const a=tau*(i+.5)/facets+offset;
      box(x+sin(a)*r,Y+cos(a)*r,Z,span+.009,w,depth,c,k,0,-a);
    }
  };
  const strut=(a,b,W,H,c,k=iron)=>{
    const [x,Y,Z]=a,[X,V]=b;
    joinery((x+X)*.5,(Y+V)*.5,Z,Math.hypot(X-x,V-Y)+.015,W,H,c,k,0,Math.atan2(V-Y,X-x));
  };
  // Recessed central drum and overlapping octagonal bezels. This seal uses
  // eight spokes and a star, with the raised leaf pendants cut separately.
  box(0,12.6,z-2.04,19.681,36.841,3.997,blue,iron);
  box(0,21.322,z-2.64,16.082,28.283,4.734,slate,mat.slate);
  for(const s of sides){
    box(7.838*s,22.4,z+.024,.936,23.282,.654,ink,iron);
    box(7.538*s,22.4,z+.393,.1,22.92,.078,gold,brushed);
    for(const dx of [8.607,9.217]){
      box(s*dx,20.38,z+.052,.348,21.472,.644,bronze,brushed);
      for(let j=0;j<13;j++)put('shield',s*dx,10.687+j*1.514,z+.412,.313,.878,.284,brass,brushed);
    }
    // Narrow side panels recede into the masonry. Braces come off the
    // springing points of the chevrons and meet the portal wall.
    for(let i=0;i<3;i++){
      const X=9.781+1.431*i,Z=z-.576-1.458*i;
      box(s*X,11.232,Z,2.077,34.15,.671,slate,iron,.782*s);
      box(s*X,10.212,Z+.476,.184,31.142,.343,brass,brushed,.782*s);
      lantern(s*X,7.614,Z+.926,1.771,14.66,.782*s);
    }
    for(const [v,depth,D,c,k] of [[13.821,.478,.451,ink,iron],[14.046,.192,.712,brass,brushed],
      [13.618,.091,.696,gold,brushed],[13.378,.154,.666,bronze,brushed]]){
      strut([0,v,D+z],[10.153*s,v-5.268,z+D],depth,.318,c,k);
    }
  }
  for(let j=0;j<5;j++){
    const X=1.023+j*1.989;
    const H=13.977-X*.517;
    patch('fold'+j,3,2,(u,v)=>{
      const d=(u-.5)*1.956;
      return [d,v*(H-landing-d*.515),.061*sin(u*PI),u,v];
    });
    for(const s of sides){
      const d=z+.264+.073*cos(j*2.18);
      put('fold'+j,X*s,landing,d,1,1,1,j%2?0x333547:0x3d3a49,mat.plate,s<0?PI:0);
      box(s*(X+.957),landing+(H-landing-.469)/2,d+.063,.067,H-landing-.469,.157,bronze,brushed);
    }
  }
  for(const s of sides){
    const outline=[[1.264,5.914],[3.742,8.612],[3.131,9.272],[3.131,11.982]];
    const inner=[[.429,6.472],[.456,8.733],[2.461,10.546],[2.461,12.279]];
    for(const path of [outline,inner]){
      for(let j=0;j<path.length-1;j++){
        const pt=(i,v)=>[path[i][0]*s,path[i][1],z+v];
        strut(pt(j,.432),pt(j+1,.432),.204,.233,ink);
        strut(pt(j,.579),pt(j+1,.579),.058,.082,gold,brushed);
      }
    }
    for(let i=0;i<3;i++){
      const X=5.173+1.862*i;
      const H=13.977-X*.517;
      box(s*X,(landing+H)/2,z+.418,.099,H-landing-.019,.119,blue,iron);
      strut([s*X,H-1.093,z+.433],[s*(X+1.43),H-2.621,z+.433],.089,.102,bronze,brushed);
    }
    for(const H of [7.973,11.711]){
      put('shield',s*(13.726-H)*1.62,H,z+.943,.323,.79,.261,brass,brushed,0,-.483*s);
    }
  }
  const Y=landing+2.128;
  for(const [R,d,W,th,c,k] of [[2.14,.498,.366,.349,bronze,brushed],[2.023,.692,.342,.085,gold,brushed],
    [1.916,.627,.271,.137,slate,iron],[1.76,.788,.24,.211,blue,iron],[1.677,.929,.139,.041,brass,brushed]]){
    rim(0,Y,z+d,R,W,th,c,k);
  }
  put('drum',0,Y,z+.601,3.658,.392,3.658,ink,iron,0,0,PI/2);
  for(const [r,v,w,c,k] of [[1.581,.824,.039,brass,brushed],[1.451,.842,.094,blue,iron],
    [1.167,.883,.063,bronze,brushed],[.96,.955,.063,brass,brushed],[.591,.896,.044,gold,brushed],
    [.474,.981,.041,brass,brushed]]){
    rim(0,Y,z+v,r,.126,w,c,k,48,0);
  }
  for(let j=0;j<64;j++){
    const a=j*tau/64;
    put('plate',1.324*sin(a),Y+1.324*cos(a),z+.968,.112,j%4?.226:.313,.12,
      j%4?0x524637:brass,j%4?mat.inscribed:brushed,0,-a);
    if(j%8!==0)continue;
    put('shield',.728*sin(a),Y+.728*cos(a),z+1.027,.294,.521,.183,bronze,brushed,0,-a);
    put('bead',.731*sin(a),Y+.731*cos(a),z+1.139,.097,.097,.053,gold,mat.glass);
  }
  put('orb',0,Y,z+.922,.793,.791,.236,0x206d84,mat.prism);
  put('ring',0,Y,z+1.022,.594,.594,.816,gold,brushed);
  halo(0,Y,z+1.21,2.974,0x61cefc);

  // One solid block per character. The face atlas is shared between the
  // carved index, the typed light strips and the labels on the helices.
  for(const name of ['mapBlock','mapGold','mapPin','verseBlock','raysLetter'])geo[name]=geo.box.clone();
  const letter=(name,char,x,Y,Z,b,c,k)=>{
    const mark=archiveLetters.indexOf(char);
    put(name,x,Y,Z,b,b,c,mark<<16|0x7398,k);
  };
  box(0,y+h*.5,z-.061,w+.468,h+.384,.394,ink,iron);
  for(const s of sides){
    box(0,y+h*(.5+s*.5),z+.23,w+.61,.176,.351,brass,brushed);
    box(0,y+h*(.5+s*.5)+s*.181,z+.08,w+.891,.173,.381,bronze,brushed);
  }
  const verses=archivePoems.join('');
  const cell=w/columns;
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const x=(i+.5-columns/2)*cell,v=y+(j+.5)*h/rows;
    const n=(columns-1-i)*rows+rows-1-j;
    const char=verses[n%verses.length];
    const relief=.016*sin(1.71*i+.19*j);
    letter('verseBlock',char,x,v,z+.336+relief,cell-.028,.35,mat.glyph);
  }
  for(const s of sides){
    for(let i=0;i<4;i++){
      const poem=archivePoems[(s>0?1:0)];
      const x=s*(1.72+i*1.958);
      const start=12.882-abs(x)*.521;
      for(let j=0;j<7;j++){
        const c=poem[(s>0?3-i:i)*7+j];
        letter('raysLetter',c,x,start-j*.604,z+.764,.512,.013,mat.letter);
      }
    }
  }
  // Reuse the city builder as a plan source. Only roof footprints and
  // exceptional large plinths are needed, never a second scene or renderer.
  // Variations in the sizes of the small courtyards use their own stream.
  const scale=h/825;
  const uv=(x,Z)=>[x*scale,y+(294-Z)*scale];
  function plan(name,x,Z,W,H,t,d,c,k){
    const [u,v]=uv(x,Z);
    put(name,u,v,z+t,W*scale,H*scale,d,c,k);
  }
  // The narrow bronze panel is a schematic of the procession. Compress
  // its new southern approach beyond the barge to keep the seven pins legible.
  const {marketX,plaza,palace,platform,festivalEnd:southGate}=CHANGAN;
  const routes=archivePlanPoints().map(([name,x,Z])=>[name,x,Math.min(southGate,Z)]);
  plan('mapBlock',0,-118.5,660,825,.347,.334,blue,mat.reliefMap);
  const clay=0x687589,green=0x446875,white=0xa8b0ba;
  for(const x of [-320,320])plan('mapGold',x,-118.5,1.8,798,.526,.044,brass,brushed);
  for(const Z of [-518,281])plan('mapGold',0,Z,641,1.81,.528,.048,brass,brushed);
  // A single span across the transverse channel and two smaller streets.
  plan('mapBlock',0,-188,634,121,.526,.023,0x123b5b,mat.iron);
  plan('mapBlock',0,(southGate+platform)/2,30,southGate-platform,.574,.083,clay,mat.slate);
  for(const Z of [-85,79])plan('mapBlock',0,Z,370,6.401,.524,.046,clay,mat.slate);
  for(const s of sides){
    plan('mapGold',s*14.161,(southGate+platform)/2,1.841,southGate-platform,.627,.033,brass,brushed);
    for(const Z of [-127,-249])plan('mapGold',s*166,Z,302,3.684,.537,.054,bronze,brushed);
    plan('mapBlock',s*166,-255,299,9.88,.583,.089,green,iron);
    plan('mapBlock',s*116,southGate,197,11,.594,.096,green,iron);
    plan('mapBlock',s*76,palace,92,94,.586,.124,green,iron);
  }
  // A ridged miniature roof is a set of planar facets, not a rectangular pin.
  patch('mapRoof',4,2,(u,v)=>{
    const ridge=(1-2*abs(v-.5))*(1-Math.max(0,abs(u-.5)*4-1));
    return [u-.5,v-.5,ridge,u,v];
  });
  let seed=738461;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const seen=new Map();
  function roof(x,Y,Z,W,H,D){
    if(abs(x)+W*.5>317||Z-D*.5< -517||Z+D*.5>279)return;
    const key=x+','+Z+','+W;
    if((seen.get(key)?.[1]??-1)<Y)seen.set(key,[x,Y,Z,W,H,D]);
  }
  const noop=()=>{};
  buildAvenue({
    southGate,rand,box:noop,beam:noop,halo:noop,fish:noop,roof,
    put(shape,x,Y,Z,W,H,D,c,k,a){
      if(shape==='tile')roof(x,Y,Z,a?D:W,H,a?W:D);
    },
    hall(x,Y,Z,W,count){roof(x,Y+W*.26*count,Z,W,6,W*.79)}
  });
  for(let i=0;i<18;i++)for(const s of sides)roof(marketX+s*13,10,i*8-68,16,3,7.582);
  for(const [x,Y,Z,W,H,D] of seen.values()){
    const thick=.074+Y*.00239;
    const colour=Y>23?white:rand()>.26?clay:green;
    plan('mapBlock',x,Z,W*.861,D*.883,.506+thick/2,thick,0x455368,iron);
    plan('mapRoof',x,Z,W,D,.506+thick,.048+.012*H,colour,mat.slate);
    plan('mapGold',x,Z,W*.459,1.062,.553+thick+.012*H,.019,0xbaa56c,brushed);
  }
  geo.mapRing=geo.ring.clone();
  geo.mapRound=geo.drum.clone();
  for(const [Z,R] of [[plaza,24],[platform,58]]){
    const [x,v]=uv(0,Z);
    put('mapRound',x,v,z+.594,2*R*scale,.134,2*R*scale,green,iron,0,0,PI/2);
    for(const d of [.99,.81,.637]){
      const r=d*2*R*scale;
      put('mapRing',x,v,z+.675,r,r,1.628,brass,brushed);
    }
  }
  for(const s of sides){
    for(let i=0;i<11;i++){
      const [X,v]=uv(s*(22+24.8*i),-136.718-9.175*(i%3));
      put('mapGold',X,v,z+.541,.364,.011,.016,0x9bbcd6,mat.brushed,0,.101*sin(i));
    }
  }
  routes.forEach(([name,x,Z],i)=>{
    const [X,v]=uv(x,Z);
    const mark=1.139;
    put('mapPin',X,v,z+mark,.246,.246,.236,0xffb151,mat.trace,0,PI/4);
    put('mapRing',X,v,z+mark,.612,.612,1.353,gold,brushed);
    const dir=i===3?-1:i===4?1:i%2===0?-1:1;
    const width=name.length*.571;
    const reach=i===0?2.088:i===1?1.727:.977;
    const centre=X+dir*(reach+width/2);
    put('mapGold',centre,v,z+mark,width+.12,.69,.136,bronze,brushed);
    put('mapBlock',centre,v,z+mark+.078,width,.602,.054,(i+1)<<16,mat.reliefMap);
    put('mapGold',X+dir*(reach+.177)/2,v,z+mark,reach-.177,.032,.049,brass,mat.trace);
  });
}
