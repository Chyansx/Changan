// Beyond the south bank only a second flight and the continuing causeway
// are in view. The distant threshold closes this survey, with no city pin.
function taijiBridge(work){
  const {T,geo,put,box,mat:m,sides}=work,c=taijiCourt,b=taijiPaint;
  const {PI,sin,cos}=Math;
  const {count,run,rise,gate}=c.bridge;
  const y=c.level,top=c.bridgeTop,z=c.landing,crest=c.bridgeEnd,w=c.passage;
  const {steps,sweep,mount}=taijiMouldings(work,'tjSpan');
  const slab=(a,d,h,u,k,tint,kind)=>box(0,h-k/2,(a+d)/2,u,k,d-a,tint,kind);
  geo.tjSpanStep=chamferedBlock(T,.003,.035,.021);
  slab(z,crest,y,2*w,.918,b.oxide,m.lacquer);
  for(let i=0;i<count;i++){
    const a=z+run*i,h=y+rise*(i+1);
    const cuts=[-w,-4.841,-1.882,i%2?-.332:.152,1.882,4.841,w];
    for(let j=1;j<cuts.length;j++){
      const left=cuts[j-1],right=cuts[j];
      put('tjSpanStep',(left+right)/2,h-rise*.5-.021,a+run*.5-.004,right-left-.003,
        rise+.042,run+.009,i%2?0x823432:0x792e2a,m.porphyry);
    }
    if(i>0)box(0,y+i*rise*.5-.016,a+run/2,2*w-.141,i*rise+.021,run+.001,0x55292b,m.ashlar);
    put('rail',0,h-.028,a-.009,2*w-.282,.051,.041,b.ochre,m.burnished);
  }
  for(const s of sides){
    const path=steps(24,v=>s===1?1-v:v);
    const section=(name,profile)=>sweep(name,profile,path,(t,x,q)=>
      [s*(w-.252+x+.173*sin(PI*t)),y+t*(top-y)+q,z+t*(crest-z)]);
    section('Foot',[[-.539,-.34],[.481,-.34],[.481,.207],[.393,.286],[-.457,.286],[-.539,.22]]);
    section('Wall',[[-.417,.276],[.416,.276],[.366,.8],[-.336,.8]]);
    section('Coping',[[-.416,.785],[.415,.785],[.451,.842],[.451,.893],[.353,.977],[-.351,.977],[-.437,.913],[-.437,.842]]);
    section('Line',[[-.451,.311],[.426,.311],[.409,.369],[-.441,.369]]);
  }
  mount('Foot',0x586165,m.ashlar);mount('Wall',b.pine,m.wallBlue);
  mount('Coping',0xc2bbb1,m.stoneWhite);mount('Line',b.ochre,m.burnished);
  slab(crest,gate+4,top,2*w,.359,0x78292a,m.porphyry);
  slab(crest,gate+4,top-.334,2*w+.419,.297,b.pine,m.iron);
  slab(crest,gate+4,top-.61,2*w+.823,.138,b.ochre,m.bronze);
  slab(crest,gate+4,top-.738,2*w+.138,1.367,b.oxide,m.lacquer);
  slab(crest,gate+4,top-2.084,2*w-.45,.513,b.ink,m.ebony);
  const end=gate-2.613,n=12,d=(end-crest)/n;
  // Stagger the bridge piers and the flights of timber braces along the span.
  for(const s of sides){
    taijiParapet(work,s*(w-.277),top,(end+crest)/2,PI/2,end-crest,n);
    for(let i=0;i<=6;i++){
      const a=crest+2*i*d;
      put('plate',s*6.37,top-2.371,a,2.079,1.283,2.19,0x564f49,m.bronze);
      put('plate',s*5.382,top-3.638,a,3.319,1.483,1.633,b.oxide,m.lacquer);
      put('stile',s*4.143,top-10.294,a,1.488,13.227,1.47,b.umber,m.oak);
      put('pole',s*4.143,top-5.371,a,2.172,.488,2.169,b.brass,m.bronze);
    }
  }
  // A pair of hammered rings. Use the actual section of the grip instead
  // of thinning a generic rim along its width. The lower arc is heavier.
  const hoop=(name,radius,bar,weight=0)=>{
    work.patch(name,72,12,(u,v)=>{
      const a=u*2*PI,t=v*2*PI,r=bar*(1+weight*(.5-.5*cos(a)));
      const rib=1+.069*cos(6*t);
      const R=radius+r*rib*cos(t);
      return [R*sin(a),R*cos(a),r*rib*sin(t),u,v];
    });
  };
  hoop('tjSpanPull',.451,.049,.793);
  hoop('tjSpanRim',.74,.026);
  hoop('tjSpanRope',.582,.017);
  geo.tjSpanFace=new T.CylinderGeometry(.5,.501,1,48);
  work.turned('tjSpanHub',[[.201,-.16],[.266,-.128],[.278,-.041],[.309,-.016],[.286,.033],
    [.263,.061],[.211,.107],[.159,.169],[.017,.196]],36);
  const lotus=courtCasting(work,'tjSpanBoss');
  // The stem is tucked under the turned hub. Shorter leaves fill the
  // hollows between the eight high ribs, all on a single casting.
  for(let i=0;i<16;i++){
    const a=PI*i/8,high=i%2===0;
    const axis=(r,l,h,u,d)=>[r*sin(a)+l*cos(a),r*cos(a)-l*sin(a),h,u,d];
    if(high){
      lotus.leaf([axis(.211,0,.936,.023,.027),axis(.322,-.011,.95,.062,.063),
        axis(.425,0,.942,.079,.052),axis(.492,.013,.916,.051,.039),
        axis(.586,0,.904,.006,.009)],b.ochre,m.burnished,[[0,.008,b.wire]],3);
    }else{
      lotus.leaf([axis(.218,0,.912,.029,.023),axis(.332,.006,.921,.064,.04),
        axis(.418,.018,.923,.051,.038),axis(.501,0,.91,.006,.009)],
        b.brass,m.bronze,[[.31,.007,b.leaf]],3);
    }
  }
  // Strong oak leaves with barrel hinges set into a stone-faced portal.
  const {lay,at}=courtBay(work,0,gate,PI);
  geo.tjSpanPlank=chamferedBlock(T,.009,.001,.049);
  slab(end,gate+5,top-.021,30.163,2.732,b.stone,m.ashlar);
  slab(end+.608,gate+4.409,top-2.737,25.181,3.149,b.oxide,m.lacquer);
  slab(end+1.238,gate+3.711,top-5.824,22.43,17.392,b.pine,m.ashlar);
  lay('box',0,top+4.255,-1.723,27.267,8.678,3.053,b.oxide,m.lacquer);
  for(const s of sides){
    lay('box',s*3.419,top+3.951,-.032,6.818,7.976,.398,0x381b23,m.ebony);
    for(let i=0;i<9;i++){
      const pigment=[0x742a2b,0x6c2729,0x772e2d,0x702426][(i*7+(s>0?1:0))%4];
      lay('tjSpanPlank',s*(.39+.758*i),top+3.979,.225,.753,7.916,.18,pigment,m.lacquer);
    }
    for(const i of [0,1,2,3]){
      lay('rail',s*3.384,top+1.144+i*1.854,.315,6.43,.197,.125,b.umber,m.oak);
      for(let j=0;j<7;j++){
        lay('orb',s*(.612+.934*j),top+1.142+i*1.854,.387,.18,.18,.127,b.ochre,m.burnished);
      }
    }
    for(const x of [.217,6.623]){
      lay('stile',s*x,top+3.971,.353,.321,7.906,.211,b.brass,m.bronze);
      lay('stile',s*x,top+3.971,.472,.092,7.904,.048,b.leaf,m.gilt);
    }
    for(const x of [7.136,12.737]){
      lay('shaft',s*x,top+4.303,.487,1.047,8.609,1.047,b.red,m.lacquer);
      lay('foot',s*x,top,.487,2.167,1.908,2.167,b.ink,m.ashlar);
      lay('collar',s*x,top+.543,.487,2.193,1.631,2.193,b.brass,m.bronze);
      for(let i=0;i<3;i++){
        lay('rail',s*x,top+7.82+i*.306,.821+i*.324,1.918+i*.717,.259,.51,
          i===1?b.verdigris:b.oxide,m.polychrome);
        for(const f of sides)lay('plate',s*x+f*(.728+i*.321),top+7.949+i*.306,
          1.073+i*.334,.331,.321,.926,b.ochre,m.bronze);
      }
    }
    lay('plate',s*9.952,top+3.611,.103,4.542,6.964,.751,0xa38b70,m.plaster);
    lay('plate',s*9.952,top+.582,.33,4.419,1.169,.829,0x605a57,m.ashlar);
    lay('plate',s*9.952,top+4.154,.504,2.617,2.648,.162,b.umber,m.oak,PI/4);
    lay('plate',s*9.952,top+4.154,.591,2.39,2.401,.136,b.brass,m.bronze,PI/4);
    lay('plate',s*9.952,top+4.154,.671,2.224,2.231,.121,b.ink,m.wallBlue,PI/4);
    for(let j=0;j<4;j++){
      const h=top+1.141+j*1.854;
      lay('pole',s*6.663,h,.507,.249,.517,.249,b.ink,m.iron);
      for(const q of sides)lay('pole',s*6.663,h+.196*q,.507,.268,.044,.268,b.ochre,m.burnished);
      lay('rail',s*5.862,h,.452,1.52,.244,.114,b.brass,m.bronze);
      lay('plate',s*5.139,h,.441,.277,.278,.139,b.brass,m.bronze,PI/4);
      lay('bead',s*5.128,h,.527,.127,.123,.09,b.wire,m.gilt);
    }
    for(const x of [1.32,9.952]){
      const h=top+(x>2?4.134:2.248);
      if(x<2)lay('pole',s*x,h,.458,1.356,.471,1.356,b.oxide,m.lacquer,0,PI/2);
      lay('tjSpanFace',s*x,h,.735,1.549,.183,1.549,b.brass,m.bronze,0,PI/2);
      lay('tjSpanFace',s*x,h,.828,1.412,.121,1.412,b.ink,m.iron,0,PI/2);
      lay('tjSpanRim',s*x,h,.821,1,1,1,b.leaf,m.burnished);
      lay('tjSpanRope',s*x,h,.891,1,1,1,b.ochre,m.inlay);
      for(let j=0;j<32;j++){
        const angle=(j+.5)*PI/16;
        lay('pin',s*x+.641*sin(angle),h+.641*cos(angle),.891,.051,.041,.051,b.ochre,m.burnished,0,PI/2);
      }
      lotus.finish(...at(s*x,h,0),PI);
      lay('tjSpanHub',s*x,h,.954,1,1,1,b.brass,m.bronze,0,PI/2);
      lay('orb',s*x,h,1.104,.334,.341,.174,b.patina,m.celadon);
      if(x<2){
        for(const t of sides){
          lay('plate',s*x+.103*t,h-.203,1.131,.093,.233,.357,b.ochre,m.burnished);
        }
        lay('pole',s*x,h-.286,1.27,.14,.358,.14,b.brass,m.bronze,PI/2);
        lay('tjSpanPull',s*x,h-.614,1.279,1,1.045,1,b.ochre,m.burnished,0,-.029);
        for(const q of sides){
          for(let j=-1;j<=1;j++){
            const angle=PI*.525+.082*j;
            lay('pole',s*x+.451*sin(angle)*q,h-.614+.471*cos(angle),1.277,
              .174,.036,.174,j===0?b.umber:b.leaf,j===0?m.bronze:m.gilt,(angle-PI/2)*q,-.029);
          }
        }
      }
    }
  }
  for(let i=0;i<4;i++)lay('rail',0,top+7.807+i*.301,.374+i*.436,27.843+.535*i,.358,.874,
    i===2?b.brass:b.oxide,i===2?m.bronze:m.oak);
  lay('box',0,top+8.932,-1.151,28.586,.68,8.027,b.umber,m.sandal);
  xuanduRoof(work,'TaijiPass',0,top+9.36,gate+.813,0,34.41,12.17,3.838,1.824,
    {grade:1,trim:b.brass,colour:0x2d3e4a});
}
