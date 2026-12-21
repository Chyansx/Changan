function guishiOverhead(work){
  const {mat,put,beam,roundBeam,line,sides,turned}=work,p=guishiPaint;
  const {cos,sin,PI}=Math;
  turned('gsBelfry',[[.043,.12],[.095,.071],[.136,-.087],[.151,-.099],
    [.138,-.11],[.112,-.084],[.093,-.012],[.064,.041],[.029,.073]].reverse(),24);
  work.geo.gsBelfry.normalizeNormals();
  function festoon(A,B,bend,r,ts=[]){
    const path=t=>[A[0]*(1-t)+B[0]*t,A[1]*(1-t)+B[1]*t-4*t*(1-t)*bend,A[2]*(1-t)+B[2]*t];
    line(path,36,r,p.ebony,mat.cord);
    for(const t of ts){
      const [x,y,z]=path(t);
      put('pin',x,y-.122,z,.022,.286,.022,p.iron,mat.iron);
      put('gsLoop',x,y-.051,z,.113,.124,.134,p.brass,mat.bronze,.71);
      put('gsBelfry',x,y-.373,z,1.228,1.42,1.228,p.brass,mat.bronze,t,.102*sin(21*t));
      put('bead',x,y-.55,z,.079,.087,.079,p.iron,mat.iron);
      put('pin',x,y-.546,z,.016,.276,.016,p.wood,mat.cord);
      put('silkKnot',x,y-.663,z,.077,.222,.077,p.teak,mat.stitch,t);
    }
    return path;
  }
  // Cables cross at different depths above the workshop. The top of
  // the eave and the two uprights terminate their runs inside sockets.
  const rings=[
    [-6.546,15.516,-23.404],[-2.389,15.738,-24.51],[6.033,14.719,-20.873],
    [6.176,14.318,-19.794],[10.113,11.02,-11.617],[-7.042,10.789,-6.83]
  ];
  for(const [i,[x,y,z]]of rings.entries()){
    const low=[12.48,12.614,9.296,10.299,8.315,4.031][i];
    put('pole',x,(y+low)*.5,z,.143,y-low+.16,.143,p.wood,mat.ironwood);
    for(const v of [.076,-.131,-.302])put('pole',x,y+v,z,.201,.057,.201,p.brass,mat.bronze);
    put('bead',x,y+.226,z,.168,.192,.172,p.gold,mat.gilt);
  }
  festoon(rings[0],rings[3],1.061,.032,[.423,.87]);
  festoon(rings[1],rings[4],1.553,.029,[.446,.69]);
  festoon(rings[5],rings[2],2.038,.036,[.283,.49,.719]);
  festoon(rings[5],rings[3],1.641,.027);
  const crest=[5.822,8.805,-18.439],pole=[-.662,10.726,-24.163];
  beam(crest[0],crest[1]-.12,crest[2],6.285,8.083,-19.044,.143,p.wood,mat.oak);
  roundBeam(pole,[-1.954,9.681,-24.473],.064,p.iron,mat.iron);
  const chain=festoon(pole,crest,.593,.027);
  for(const i of [1,2,3,7,8]){
    const q=chain(i/10);
    put('gsLoop',...q,.188,.19,.242,p.copper,mat.copper,.462);
  }
  // A pierced flower lantern above the furnace. Each fan of paper is
  // tied to a separate rim and is cross-braced at both ends.
  const mid=chain(.527);
  const [x,,z]=mid,y=mid[1]-.873,r=.976;
  const bay=courtBay(work,x,z,-.139),{lay,at}=bay;
  for(const d of [-.077,.144]){
    lay('gsHoop',0,y,d,r*1.287,r*1.287,r*1.32,p.brass,mat.gilt);
    lay('gsLoop',0,y,d,r*.401,r*.401,r*.436,p.wood,mat.oak);
  }
  for(const s of sides)roundBeam(at(s*.519,y+.389,.09),mid,.019,p.iron,mat.iron);
  lay('orb',0,y,.07,.433,.432,.397,0xe68c47,mat.glass);
  const petal=(t,v)=>{
    const h=t===1?0:Math.sin(t*PI)**.886;
    return [.211+.813*t+.036*v*v*h,.211*h*v,.12+.162*h*(1.-v*v)+.095*t];
  };
  work.patch('gsWindBloom',16,9,(t,v)=>[...petal(t,2*v-1),t,v]);
  for(let i=0;i<8;i++){
    const a=PI*.25*i+.077,scale=i%2?.791:1.021;
    const rotate=([u,v,d])=>at(scale*(u*cos(a)-v*sin(a)),y+scale*(u*sin(a)+v*cos(a)),d);
    lay('gsWindBloom',0,y,0,scale,scale,1,i%3?0xffdc90:0xf2955b,mat.glass,a);
    for(const s of [-1,0,1])line(t=>rotate(petal(t,s)),11,.011,p.brass,mat.gilt);
    const end=rotate(petal(.827,0));
    roundBeam(end,at(.351*cos(a),y+.351*sin(a),-.111),.023,p.wood,mat.oak);
    put('bead',...end,.059,.059,.058,p.copper,mat.copper);
  }
  // The sign over the lane is tied to the building. Lower insulated
  // loops run back from the corner of the workshop to the chimney.
  festoon(crest,[3.281,4.749,-12.357],1.178,.026,[.286]);
  festoon([7.802,8.17,-17.155],[2.816,4.682,-11.786],1.341,.021);
  const lower=festoon([-.635,7.224,-26.173],[4.435,8.531,-28.21],.546,.014);
  for(let k=0;k<6;k++){
    const [u,h,d]=lower(.169+k*.128);
    const a=k*.56-.754;
    put('pin',u,h-.179,d,.016,.371,.016,p.copper,mat.bronze,a);
    put('cap',u,h-.34,d,.428,.21,.428,k%2?0xcca368:0xbe7737,mat.linen,a,.357);
    put('silkKnot',u,h-.459,d,.078,.147,.079,p.red,mat.cord);
  }
}
