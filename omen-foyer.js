// Entrance framing in front of the landing. Each pendant is suspended
// from an arm tenoned into the lintel. The taller pair of posts carry a
// second storey of screened inspection galleries, well below the ring.
function omenFoyer(work,foundry,banner,rail){
  const {put,mat,patch,joinery,roundBeam,line,turned,sides,halo}=work;
  const {PI,cos,sin}=Math;
  const {badge}=foundry;
  const {gilt,steel,lacquer,stoneHall}=mat;
  const wood=0x55372f,oak=0x774738,brown=0x35222a,brass=0xb47849;
  const bronze=0x76503d,dark=0x363440,stone=0x847a74;
  const posts=omenPlan.portal;
  const smallRoof=omenRoof(work,'omenWatch',4.17,2.133,.681,.228,.791,.171);
  const pillar=(x,z,w,h)=>{
    put('stile',x,h*.5,z,w,h,w,wood,lacquer);
    for(const [y,k,s,c,m] of [
      [.136,1.345,.301,stone,stoneHall],[.34,1.251,.167,0x99958f,stoneHall],
      [.43,1.097,.057,brass,gilt],[.648,1.064,.412,bronze,steel],
      [.861,1.108,.092,brass,gilt],[h-.821,1.092,.107,bronze,gilt],
      [h-.495,1.074,.543,brown,lacquer],[h-.197,1.357,.17,oak,lacquer]]){
      put('plate',x,y,z,w*k,s,w*k,c,m);
    }
  };
  function crest(x,y,z,yaw,r){
    const at=(u,v,d=0)=>[x+u*cos(yaw)+d*sin(yaw),y+v,z-u*sin(yaw)+d*cos(yaw)];
    // Outer brass scrolls travel around a pierced medallion. The spindle
    // passes back into a collar against the post.
    put('pole',...at(0,0,-.151),r*.485,.344,r*.485,bronze,steel,yaw,0,PI/2);
    badge(x,y,z,r,yaw);
    for(const side of sides){
      line(t=>{
        const a=-1.383+2.943*t,d=r*(1.041+.186*sin(PI*t)**3);
        return at(side*d*cos(a),d*sin(a),-.046);
      },19,.029,brass,gilt);
      put('shield',...at(side*r*1.107,.031,-.041),.149,.068,.082,0xe3ae7d,gilt,yaw);
    }
    put('stile',...at(0,-.584*r,r*.136),r*.118,1.21*r,.062,0x9a6035,gilt,yaw);
    put('bead',...at(0,-1.15*r,.049),.114,.139,.124,0x3d8881,mat.china,yaw);
    put('plate',...at(0,-.78*r,-.193),.126,r*1.29,.166,bronze,gilt,yaw);
  }
  for(const [x,z,h] of posts){
    const sign=x<0?-1:1;
    pillar(x,z,h*1.78,9.862);
    for(const [y,w,b,d,c,m] of [
      [8.988,1.628,.18,1.271,brown],[9.149,1.148,.203,1.898,oak],[9.335,2.21,.255,1.326,wood],
      [9.469,2.342,.082,1.352,brass,gilt],[9.644,1.675,.315,2.541,oak]
    ])joinery(x,y,z,w,b,d,c,m??lacquer);
    const y=sign===1?4.689:4.458;
    crest(x-sign*.12,y,z+h*1.041,-sign*.217,h*.69);
    crest(x,y+.174,z-h*1.021,PI+sign*.134,h*.572);
    // Angular branches emerge from inlaid strips and grow into the
    // underside of the beam. Keep both sides of the pillar finished.
    for(const k of sides)for(const direction of sides){
      const point=(v,u)=>[x+direction*(h*.63+u),y+v,z+h*k*.899];
      const fork=(a,b,width=.036)=>roundBeam(point(...a),point(...b),width,bronze,gilt,'pole');
      const path=[[1.48,0],[2.077,.131],[2.28,.294],[2.61,.334],[3.148,.374],[3.893,.371],
        [4.29,.437],[4.574,.814],[4.794,.965]];
      for(let j=1;j<path.length;j++)fork(path[j-1],path[j],.05-.002*j);
      for(let j=0;j<3;j++){
        const [v,u]=path[j+2];
        fork([v,u],[v+.331,u+.318],.028);
        fork([v+.331,u+.318],[v+.583,u+.366],.022);
        fork([v+.197,u+.182],[v+.313,u+.461],.018);
      }
    }
    for(const side of sides){
      put('stile',x+side*.741*h,y+1.1,z+.872*h,.059,3.48,.059,0x99603b,gilt);
      put('stile',x+side*.741*h,y+1.1,z-.872*h,.056,3.48,.059,0x99603b,gilt);
      put('plate',x+side*.416*h,y+1.926,z+h*.879,h*.68,.074,.082,bronze,gilt,0,side*.447);
    }
    const xEnd=sign*10.915;
    joinery((x+xEnd)/2,8.906,8.033,Math.abs(xEnd-x)+1.05,.436,1.044,wood,lacquer);
  }
  for(const [y,w,h,d,c,m] of [
    [9.37,13.8,.155,.638,brown],[9.511,15.318,.081,.816,brass,gilt],
    [9.746,16.788,.427,1.21,wood],[9.983,17.65,.169,1.336,oak],
    [10.317,17.538,.611,.388,brown]
  ])joinery(-1.12,y,7.912,w,h,d,c,m??lacquer);
  for(const [x,y,z,a,w] of [[-5.607,6.02,7.1,.59,.562],[4.647,4.61,7.1,-.288,.514]]){
    const top=9.361;
    banner(x,y,z,a,w,top-y,true);
    const arm=turnTimber(work,x,z,a);
    arm.box(x,top,z+.564,.145,.154,1.28,bronze,gilt);
    arm.put('cap',x,top-.131,z,.124,.233,.163,brass,gilt);
  }
  // The upper shutters are thin split reeds. Independent battens stand
  // proud of them and wrap around the end of the wing.
  for(const sign of sides){
    const z=10.116,centre=10.09*sign,a=-sign*PI/2;
    const {put:q,box}=turnTimber(work,centre,z,a);
    const b=(u,y,v,w,h,d,c,m=lacquer)=>box(centre+u,y,z+v,w,h,d,c,m);
    for(const k of sides){
      pillar(centre+k*1.265,z-2.683,.491,8.938);
      pillar(centre+k*1.265,z+2.683,.491,8.938);
    }
    for(const [y,w,h,d,c,m] of [
      [3.032,5.94,.231,3.294,brown],[3.39,5.881,.243,3.151,oak],
      [3.931,6.022,.916,3.318,wood],[4.452,6.141,.186,3.471,oak],
      [4.318,6.167,.047,3.491,brass,gilt],[8.06,6.066,.257,3.557,brown],
      [8.506,6.018,.701,3.202,wood],[8.828,6.278,.154,3.686,0x9c754b,gilt]
    ])b(0,y,0,w,h,d,c,m);
    rail(sign*8.498,z,a,4.503,5.199,2,true);
    rail(centre,z-2.603,PI,4.503,2.648,1,true);
    rail(centre,z+2.603,0,4.503,2.648,1,true);
    for(let j=-3;j<=3;j++){
      for(const y of [3.156,8.086]){
        b(j*.814,y,.143,.137,.224,3.737,brown);
        b(j*.814,y,1.99,.162,.263,.099,brass,gilt);
      }
    }
    for(let j=-2;j<=2;j++){
      const u=j*.959;
      const h=j===1?1.382:1.913+.128*sin(j*3.47);
      const top=7.777;
      b(u,top+.076,1.637,.924,.237,.496,oak);
      q('omenBlind',centre+u,top-h,z+1.571,.874,h,1,0x846240,mat.blind);
      for(const side of [-1,0,1]){
        b(u+.423*side,top-h*.5,1.594,.047,h,.081,wood);
        b(u+.423*side,top-h*.5,1.65,.017,h,.017,0x896647,steel);
      }
      for(let i=0;i<=6;i++)b(u,top-i*h/6,1.61,.902,.036,.092,brown);
      const v=1.021;
      b(u,1.612,v,.953,3.311,.104,0x4d3735);
      for(const k of sides)b(u+k*.411,1.583,v+.062,.085,3.187,.113,brown);
      b(u,2.171,v+.051,.78,1.197,.065,0x94674d,mat.blind);
      for(let j=-2;j<=2;j++)b(u+.152*j,2.191,v+.101,.048,1.229,.064,brown);
      for(let j=-2;j<=2;j++)b(u,2.191+j*.267,v+.144,.838,.067,.059,oak);
      for(const y of [.466,1.451,2.92])b(u,y,v+.096,.841,.132,.116,wood);
    }
    for(const side of sides){
      b(side*2.424,6.444,-.338,.471,3.896,.541,wood);
      b(side*2.424,7.829,.367,.561,.225,2.558,0x49292b);
      b(side*2.424,7.586,1.43,.485,.257,.358,oak);
      b(side*2.424,7.498,1.437,.526,.075,.427,brass,gilt);
    }
    smallRoof(centre-sign*.721,8.116,z,a,1.431);
    smallRoof(centre-sign*.781,3.447,z+.326,a,1.238);
    crest(sign*8.387,4.951,z,-sign*1.274,.441);
    // A tie running out to the main columns holds this gallery to the
    // entrance. The lower beam ends at the plinth on either side.
    const [px,pz]=posts[sign===1?1:0];
    const L=centre-px;
    joinery(px+L*.5,3.37,pz,Math.abs(L)+.24,.271,.483,wood,lacquer);
    joinery(px+L*.5,3.482,pz+.195,Math.abs(L)+.24,.046,.142,brass,gilt);
    joinery(px+L*.5,8.693,pz,Math.abs(L)+.24,.31,.894,brown,lacquer);
  }
  // Free-standing candle cups on a forked bronze stem.
  turned('omenWaxCup',[[.014,-.091],[.039,-.041],[.161,-.016],[.161,.009],
    [.145,.014],[.031,.008],[.013,-.011],[.014,-.091]],21);
  patch('omenFlame',12,8,(u,t)=>{
    const r=.024*Math.sin(PI*t**.627)*(1-.62*t);
    return [r*cos(u*PI*2)+.014*t**3,t*.113,r*sin(u*PI*2),u,t];
  });
  function candles(x,z,d){
    put('pole',x,1.561,z,.061,3.135,.061,bronze,gilt);
    put('plate',x,.072,z,.432,.163,.397,0x645348,steel);
    for(const h of [.13,.212,.331,1.649,2.041,2.144,2.389]){
      const k=h<1?.21:.113;
      put('cap',x,h,z,k,.144,k,brass,gilt);
    }
    for(const [h,u] of [[2.423,-.363],[2.648,.268],[3.134,0]]){
      const at=(t,v)=>[x+t*cos(d),v,z-t*sin(d)];
      if(u!==0)line(t=>at(u*(.5-.5*cos(PI*t)),h-.077-.5*(1-t)),12,.017,brass,gilt,'pole');
      put('omenWaxCup',...at(u,h),.778,1,.778,0xd0a777,gilt);
      put('pole',...at(u,h+.076),.052,.168,.052,0xded0b1,mat.paper);
      put('pin',...at(u,h+.157),.008,.049,.008,dark,steel);
      put('omenFlame',...at(u,h+.16),1,1,1,0xffc467,mat.flame);
      halo(...at(u,h+.206),.579,0xf28449);
    }
  }
  for(const args of omenPlan.candles)candles(...args);
}
