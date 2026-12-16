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
