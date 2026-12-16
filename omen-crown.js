// Stone leaves fan out towards a drum of overlapping brass shutters.
// The back is a continuation of the exposed returns on either side of
// the gate. The slot in front stays open from the landing to the lantern.
function omenCrown(work){
  const {put,patch,mat,turned,sides,roundBeam}=work;
  const {steel,gilt,stoneHall,lacquer}=mat;
  const {cos,sin,PI,round,max}=Math;
  const tau=2*PI,z=-2.2,deck=omenPlan.deck;
  const warm=0xb48255,brass=0xe4b985,iron=0x44414a;
  const at=(a,r,y,u=0)=>[r*sin(a)+u*cos(a),y,z+r*cos(a)-u*sin(a)];
  // A short compound splay returns each rib from the narrower floor
  // sockets to the full radius of the upper ring. The reveal follows it.
  const levels=[[deck,4.162],[1.382,4.162],[1.754,4.111],[6.708,4.111],
    [7.211,4.113],[7.429,4.131],[7.572,4.173],[7.662,4.255],[8.066,4.811],
    [8.202,4.948],[8.359,5.016],[8.493,5.041],[8.723,5.044],[10.11,5.044],
    [10.851,5.23],[11.243,5.245],[14.856,5.245]];
  const section=[[-.791,-.393],[-.824,-.387],[-.855,-.37],[-.878,-.337],[-.878,-.309],
    [-.895,-.026],[-.895,.016],[-.943,.047],[-.999,.054],[-.999,.265],[-.962,.293],
    [-.882,.405],[-.791,.443],[-.718,.443],[.718,.443],[.791,.443],[.882,.405],
    [.962,.293],[.999,.265],[.999,.054],[.943,.047],[.895,.016],[.895,-.026],
    [.878,-.309],[.878,-.337],[.855,-.37],[.824,-.387],[.791,-.393],[.691,-.393],
    [.584,-.393],[.532,-.384],[.514,-.333],[.469,-.318],[.355,-.318],
    [-.355,-.318],[-.469,-.318],[-.514,-.333],[-.532,-.384],[-.584,-.393],
    [-.691,-.393],[-.791,-.393]];
  const count=17,first=1.478,slice=(tau-2*first)/(count-1);
  patch('omenRib',section.length-1,levels.length-1,(u,v)=>{
    const [a,b]=section[round(u*(section.length-1))];
    const [y,r]=levels[round(v*(levels.length-1))];
    return [a*(r+b)*Math.tan(slice*.5),y,r+b,u,y];
  });
  patch('omenRibBelt',8,1,(u,v)=>{
    const q=u*2-1;
    return [q*.407,2.284+v*.043-.31*max(0,1-1.648*Math.abs(q)),3.704+.086*Math.abs(q),u,v];
  });
  for(let i=0;i<count;i++){
    const a=first+i*slice;
    put('omenRib',0,0,z,1,1,1,[0xbfbfc4,0xdbd7cf,0xd6d8dd,0xc9cacc][i%4],mat.rib,a);
    put('omenRibBelt',0,0,z,1,1,1,0xb9997e,steel,a);
    put('stile',...at(a,4.17,1.298),.948,.631,1.002,0x8f8d88,stoneHall,a);
    put('plate',...at(a,4.17,1.607),.923,.106,1.044,0x756451,steel,a);
    put('plate',...at(a,4.12,1.685),.899,.057,.952,warm,gilt,a);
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
      const base=lower+.264*Math.sin(i*1.88)+.577*Math.cos(j*.284)+(i===7?1.534:0);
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
