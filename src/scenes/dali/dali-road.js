/* A pulled-back forecourt, a longer outer approach and a pair of
   arcaded side walls. Lantern and banner spacing follows the actual road. */
function buildDaliRoad(kit,shop){
  const {put,box,joinery,patch,beam,line,pole,bracket,sides,mat}=kit;
  const {slate,chalk,stone,lead,blue,red,wine,lacquer,bronze,brass,gold,
    roof,lantern,pillar}=shop;
  const {copper,ashlar}=mat;
  const {sin,cos,PI}=Math;
  const {lamps}=daliPlan;
  box(0,-.704,31,125.8,1.201,211.32,stone,mat.slab);
  box(0,-.198,83.4,32.347,.368,127.322,slate,mat.slab);
  box(0,-.234,41.12,72.317,.396,32.38,slate,mat.slab);
  for(const s of sides){
    // The gallery inclines towards the pier, broken by four stone buttresses.
    const X=35.274*s;
    for(let i=0;i<4;i++){
      const Z=25.933+i*8.901;
      box(X,4.386,Z,4.314,9.02,8.957,stone,mat.stucco);
      box(X-s*2.184,1.098,Z,.782,2.247,8.881,slate,ashlar);
      box(X-s*2.201,2.362,Z,.682,.242,8.934,chalk,ashlar);
      box(X-s*2.229,8.313,Z,1.279,.478,8.891,lacquer);
      box(X-s*2.241,4.973,Z,.169,4.573,7.923,lead,mat.railPanel);
      for(const z of [-2.637,0,2.637]){
        put('ring',X-s*2.344,4.819,Z+z,2.789,2.789,5.012,bronze,copper,PI/2);
        put('shield',X-s*2.416,4.784,Z+z,.342,1.664,.579,brass,copper);
      }
      pillar(X-s*2.491,0,Z+4.173,10.399,1.064,false);
    }
    roof(X,9.538,39.418,38.31,7.872,1.662,true,PI/2);
    for(const j of [0,1,2]){
      const x=s*(40.513+2.581*j);
      const height=6.816-j*.774;
      box(x,height*.5-1,6.3,2.666,height+1.934,102.78,stone,ashlar);
      box(x,height,6.3,2.783,.298,102.913,chalk,ashlar);
      box(x,height-.342,6.3,2.811,.197,102.854,slate,ashlar);
    }
    // Hinged side entrance between trees. The upper third has a thin
    // perforated fanlight below a short green tiled cap.
    for(const z of [36.01,48.71]){
      const x=s*29.892;
      box(x,3.737,z,6.831,7.639,6.12,wine);
      for(const d of sides){
        joinery(x,4.531,z+d*3.067,5.674,5.867,.321,blue,mat.railPanel);
        joinery(x,6.314,z+d*3.276,5.878,1.224,.097,0xfdb682,mat.skyPane);
        for(const t of sides)lantern(x+t*2.199,0,z+d*3.51,.861);
      }
      roof(x,7.912,z,9.279,9.207,2.247);
      roof(x,10.491,z,6.887,6.879,1.796);
      box(x,9.392,z,5.843,2.429,5.349,red);
      for(const dz of [-2.261,0,2.261])bracket(x-s*3.171,z+dz,6.988,-s*PI/2,.717);
    }
    // The inner pair of sentry columns is tall enough to be reflected in
    // the mirror along with the roofs when looking up the shorter flight.
    for(const [x,z,h,w] of [[14.671,38.752,13.637,1.121],[12.039,49.711,10.787,.958],
      [15.485,69.847,11.177,1.087],[14.663,95.234,9.767,.87]]){
      pillar(s*x,0,z,h,w);
    }
    for(const [offset,z,size] of lamps){
      const x=s*offset,y=daliLevel(z);
      joinery(x,y+.041,z,1.116*size,.093,1.161*size,slate,ashlar);
      box(x,y+.094,z,1.023*size,.022,1.069*size,bronze,copper);
      lantern(x,y+.105,z,size);
    }
    for(let j=0;j<21;j++){
      const z=67.441+j*3.117;
      joinery(s*8.873,.065,z,.751,.221,3.082,stone,ashlar);
      box(s*8.521,.187,z,.078,.034,3.041,bronze,copper);
    }
    for(const z of [74.673,107.729]){
      const x=s*18.353;
      box(x,5.392,z,5.889,10.798,5.481,stone,mat.stucco);
      for(const k of sides){
        joinery(x+k*2.509,5.239,z+2.668,.347,10.28,.322,red);
        joinery(x-s*2.924,5.239,z+2.304*k,.399,10.28,.379,lacquer);
      }
      box(x-s*3.018,5.201,z,.169,9.414,3.795,lead,mat.railPanel);
      roof(x,11.542,z,9.173,8.011,1.882);
      box(x,10.669,z,6.124,1.042,6.163,red);
    }
    for(let j=0;j<10;j++){
      const z=68.966+6.213*j;
      if(Math.abs(z-74.673)<3.3||Math.abs(z-107.729)<3.3)continue;
      const x=17.884*s;
      box(x,1.013,z,.938,2.162,6.24,slate,ashlar);
      box(x,2.131,z,1.127,.26,6.27,chalk,ashlar);
      box(x,6.681,z,.417,.274,6.206,bronze,copper);
      for(let i=-6;i<=6;i++){
        box(x,4.431,z+i*.471,.13,4.94,.098,lead,mat.burnished);
        put('shield',x,7.066,z+i*.471,.132,.482,.161,brass,copper);
      }
      pillar(x,0,z+3.037,8.046,.662,false);
    }
  }
  // Pennants curve in three axes. Their weave and border use the same UV
  // coordinates as the cut ends on the lower hem.
  const flag=(u,v)=>{
    const x=(u-.5)*1.817;
    const y=(v-1)*6.882+.641*(1-v)*Math.abs(u-.5)*2;
    return [x+.257*sin(6*v)*(1-v),y,.208*sin(u*9+.631)+.417*sin(v*6.17+u*2.08)*(1-v)];
  };
  patch('daliBanner',18,28,(u,v)=>[...flag(u,v),u,v]);
  for(const s of sides)for(let i=0;i<4;i++){
    const x=s*(11.57+.297*cos(i)),z=72.281+i*10.447;
    const h=11.731-i*.264;
    const X=x+s*1.314;
    pole(X,h*.5,z,.128,h+.324,bronze,copper);
    joinery(X,.446,z,.78,.931,.802,slate,ashlar);
    for(const y of [.891,1.063,h-.162,h+.294]){
      pole(X,y,z,.198,.116,brass,copper);
    }
    put('shield',X,h+.666,z,.383,.861,.361,gold,copper);
    put('pole',x,h+.238,z,.156,2.982,.156,bronze,copper,0,PI/2);
    put('daliBanner',x,h,z,1,1,1,i%2?blue:lacquer,mat.silkFlag);
    for(const u of [.072,.285,.5,.715,.928]){
      const [a,,b]=flag(u,1);
      beam(x+a,h+.284,z,x+a,h,z+b,.043,gold,copper);
    }
    for(const t of [0,1]){
      line(v=>{
        const [a,b,c]=flag(t,v);
        return [x+a,h+b,z+c];
      },31,.031,brass,copper);
    }
  }
}
