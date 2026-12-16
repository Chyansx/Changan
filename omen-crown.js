// Stone leaves fan out towards a drum of overlapping brass shutters.
// The back is a continuation of the exposed returns on either side of
// the gate. The slot in front stays open from the landing to the lantern.
function omenCrown(work){
  const {put,patch,mat,turned,sides,roundBeam}=work;
  const {steel,gilt,stoneHall,lacquer}=mat;
  const {cos,sin,PI,round,abs,tan}=Math;
  const {screen:{z,foot,first,count},deck}=omenPlan;
  const tau=2*PI,slice=(tau-2*first)/(count-1),slope=tan(slice*.5);
  const warm=0xb48255,brass=0xe4b985,iron=0x44414a;
  const at=(a,r,y,u=0)=>[r*sin(a)+u*cos(a),y,z+r*cos(a)-u*sin(a)];
  // A short compound splay returns each rib from the narrower floor
  // sockets to the full radius of the upper ring. The reveal follows it.
  const levels=[[deck,foot+.037],[1.382,foot+.037],[1.754,foot],[6.407,foot],
    [6.793,foot+.017],[6.907,foot+.052],[7.006,foot+.122],[7.349,3.818],
    [7.446,3.878],[7.623,3.897],[8.08,3.908],[8.28,3.945],[8.407,4.021],
    [8.506,4.148],[8.964,4.861],[9.072,4.987],[9.217,5.052],[9.361,5.061],
    [10.38,5.061],[10.832,5.223],[11.27,5.245],[14.856,5.245]];
  // The two shoulders meet on the same radial line. Dark recessed
  // flutes separate the leaves without hairline gaps to the sky.
  const face=[[0,-.191],[.287,-.191],[.393,-.215],[.461,-.218],[.535,-.299],
    [.622,-.309],[.731,-.309],[.802,-.286],[.826,-.253],[.828,-.194],
    [.859,-.049],[.863,.014],[.911,.058],[1.009,.066],[1.009,.142],
    [.942,.181],[.904,.25],[.787,.327],[.67,.338],[.502,.338],
    [.421,.307],[.318,.241],[.239,.226],[0,.226]];
  const section=face.concat(face.slice(0,-1).reverse().map(([a,b])=>[-a,b]));
  const point=(a,b,y,r)=>[a*(r+b)*slope,y,r+b];
  patch('omenRib',section.length-1,levels.length-1,(u,v)=>{
    const [a,b]=section[round(u*(section.length-1))];
    const [y,r]=levels[round(v*(levels.length-1))];
    return [...point(a,b,y,r),u,y];
  });
  // A thin metal inlay follows the actual arrises of the splayed
  // stone on both sides, including the narrow strip across the flute.
  const trim=(name,path,sign)=>patch(name,2*(path.length-1),4,(u,v)=>{
    const i=round((2*u-1)*(path.length-1)),[a,b]=path[abs(i)];
    const [dy,dr]=[[-.024,-.021],[-.017,.009],[.012,.013],[.024,.006],[.024,-.019]][round(v*4)];
    const y=2.029+.268*a+.033*Math.sin(a*PI)+dy;
    return [...point(i<0?-a:a,b+sign*dr,y,foot),u,v];
  });
  trim('omenInnerBelt',face.slice(0,9),-1);
  trim('omenOuterBelt',face.slice(-7).reverse(),1);
  const spine=[[-.256,.211],[-.197,.254],[-.096,.277],[-.061,.287],
    [.061,.287],[.096,.277],[.197,.254],[.256,.211]];
  patch('omenRibSpine',spine.length-1,levels.length-1,(u,v)=>{
    const [a,b]=spine[round(u*(spine.length-1))];
    const [y,r]=levels[round(v*(levels.length-1))];
    return [...point(a,b,y,r),u,y];
  });
  for(let i=0;i<count;i++){
    const a=first+i*slice,centre=abs(i-(count-1)/2);
    const color=centre<=2?[0x525766,0x454550,0x666676][centre]:
      [0xa8a9ac,0xcac6c1,0xd2d4dc,0x9e9fa9][i%4];
    put('omenRib',0,0,z,1,1,1,color,mat.rib,a);
    put('omenRibSpine',0,0,z,1,1,1,centre%2?0x746054:0x535561,steel,a);
    for(const tag of ['omenInnerBelt','omenOuterBelt'])put(tag,0,0,z,1,1,1,0x9f775d,steel,a);
    put('stile',...at(a,foot+.036,1.298),.79,.631,.751,0x8f8d88,stoneHall,a);
    put('plate',...at(a,foot+.036,1.607),.814,.106,.826,0x756451,steel,a);
    put('plate',...at(a,foot+.022,1.685),.796,.057,.751,warm,gilt,a);
    put('shield',...at(a,foot+.284,2.644),.196,.392,.109,0xb5936c,gilt,a);
    put('bead',...at(a,foot+.334,2.644),.077,.077,.041,0x405356,mat.china,a);
    for(const s of sides)put('pin',...at(a,foot+.27,4.624,s*.046),.017,3.724,.017,warm,gilt,a);
    put('rail',...at(a,5.319,13.916),1.082,.249,1.369,iron,steel,a);
    put('stile',...at(a,5.231,14.578),.775,1.085,.495,0xb6a28f,stoneHall,a);
  }
  function ring(name,r,y,profile,c,m,segments=96){
    turned(name,profile.map(([u,v])=>[r+u,v]),segments);
    put(name,0,y,z,1,1,1,c,m);
  }
  ring('omenDrum',5,14.366,[[.658,-.346],[1.114,-.102],[1.123,.632],[-.369,.629],
    [-.441,.538],[-.439,.221],[-.577,.159],[-.59,-.279],[-.521,-.346],[.658,-.346]],0x765544,steel);
  ring('omenDrumKey',4.46,14.106,[[.085,.014],[.018,.091],[-.118,.079],
    [-.122,-.028],[.064,-.093],[.162,-.045],[.162,.064],[.085,.014]],brass,gilt);
  ring('omenBoss',1.344,14.734,[[.557,-.164],[.666,.201],[.381,.302],[-1.231,.302],
    [-1.234,-.383],[-.649,-.386],[-.308,-.116],[.557,-.164]],iron,steel,56);
  ring('omenBearing',1.459,14.497,[[.024,.14],[-.154,.037],[-.232,-.084],[-.102,-.079],
    [.116,.096],[.024,.14]],brass,gilt,64);
  // Restrict the skylight to a narrow annulus. Light still comes
  // through between adjacent spokes and through the outer shutter ring.
  ring('omenHubCover',3,14.93,[[.353,.091],[-1.202,.091],[-1.203,-.105],
    [-.835,-.105],[-.73,-.032],[.043,-.031],[.122,-.098],[.353,-.098],[.353,.091]],iron,steel);
  ring('omenOuterCover',4,14.94,[[.796,-.014],[.796,.137],[-.318,.137],[-.318,-.115],
    [-.193,-.115],[-.131,-.028],[.796,-.014]],0x5e4f44,steel);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    put('rail',...at(a,3.026,14.79),3.622,.321,.204,warm,gilt,a+PI/2);
    put('rail',...at(a,3.116,14.613),3.263,.049,.073,brass,gilt,a+PI/2);
    put('plate',...at(a,4.354,14.319),.376,.401,.377,iron,steel,a);
    put('bead',...at(a,4.354,14.136),.186,.139,.186,brass,gilt,a);
  }
  const drum=7.641;
  const rim=[[.099,-.13],[.131,-.064],[.119,.068],[.056,.119],[-.095,.129],
    [-.143,.08],[-.141,-.066],[-.099,-.133],[.099,-.13]];
  ring('omenLintel',drum,12.781,rim,warm,gilt);
  ring('omenUpperTrack',drum,14.419,rim,brass,gilt);
  // Stationary shutters captured half open. Bronze slats are edged at
  // the overlap so their broad surfaces break into warm and cool facets.
  const lower=9.927;
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    put('rail',...at(a,6.693,14.672),2.142,.324,.421,0x574034,lacquer,a+PI/2);
    for(const k of sides)roundBeam(at(a,7.648,12.845,k*.054),at(a,7.644,14.777,k*.216),.069,warm,gilt,'pole');
    for(let j=0;j<13;j++){
      const b=a+(j-6)*.0435-.039,r=drum+.067*Math.sin(j*.37);
      const lift=i===6?1.801+.366*Math.sin(j*.272):i===7?1.534:0;
      const base=lower+.264*Math.sin(i*1.88)+.577*Math.cos(j*.284)+lift;
      const h=14.42-base;
      if(i===0&&j>1&&j<12||i===1&&j<4)continue;
      const c=[0x60493f,0x69534b,0x6b5850,0x67524d,0x73523c][(i+3*j)%5];
      put('stile',...at(b,r,base+h*.5),.362,h,.081,c,steel,b+.139);
      put('pin',...at(b,r-.053,base+h*.5,.157),.035,h,.035,brass,gilt,b);
      put('plate',...at(b,r,base),.364,.043,.118,0x906341,gilt,b+.139);
    }
  }
  // Stepped cross-section visible between the gate and the stone leaves.
  for(const side of sides)for(let i=0;i<13;i++){
    const x=side*(2.916+(i%5)*.418),Z=.382-.481*Math.floor(i/5);
    const h=.387+1.257*(.5+.5*sin(8.812*i+.507*side));
    const w=i%3===1?.118:.231;
    put('stile',x,deck+h/2,Z,w,h,w,0x625a58,steel);
    put('plate',x,deck+h-.029,Z,w+.023,.092,w+.023,i%3?0x847977:0xaa8b74,stoneHall);
    put('plate',x,deck+.031,Z,w+.219,.079,w+.219,0xa18b72,gilt);
    if(i%3===2){
      put('plate',x-.157*side,deck+h-.037,Z,.417,.073,.067,iron,steel);
      put('stile',x-.332*side,deck+h*.59,Z,.079,h*.81,.078,iron,steel);
    }
  }
}
