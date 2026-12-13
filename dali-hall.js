/* The high rear block is a roofed rectangle with an open shaft, a wide
   front gallery, two short wings and two tiers of eaves on the rear hall. */
function buildDaliHall(kit,shop){
  const {put,box,beam,line,bracket,joinery,roof,sides,mat}=kit;
  const {stone,chalk,white,slate,lead,blue,red,lacquer,wine,bronze,brass,
    bird,band,roof:hip}=shop;
  const {copper,ashlar,stucco}=mat;
  const {sin,cos,PI}=Math;
  const base=40.42,back=-41.84;
  // The high wall sits behind the mirror. Do not extend it across the
  // small court between the two. A shadow gap separates the outer panels.
  box(0,18.962,-22.943,53.472,40.66,51.33,slate,ashlar);
  box(0,37.631,-22.674,54.123,1.518,52.36,wine);
  for(const side of sides){
    box(0,18.242,-22.91+side*25.87,52.831,36.484,1.261,stone,stucco);
    box(26.421*side,18.012,-22.91,1.041,36.481,52.14,stone,stucco);
    box(25.759*side,18.437,3.428,2.166,36.851,1.961,lacquer);
    for(const d of [22.96,25.692]){
      joinery(side*d,18.694,4.321,.57,36.892,.622,red);
      box(side*d,19.119,4.646,.059,35.87,.089,brass,copper);
    }
    for(const z of [-48.218,1.792]){
      box(side*26.566,16.879,z,1.561,35.411,1.594,lacquer);
    }
    // Shallow vertical rebates and high stone ribs modulate the bare sides.
    for(let k=0;k<6;k++){
      const z=-43.193+k*7.56;
      joinery(side*27.041,18.946,z,1.018,36.88,.328,chalk,ashlar);
      box(side*27.566,18.946,z,.077,36.8,.086,bronze,copper);
    }
    for(let i=0;i<3;i++){
      const x=28.201+1.41*i,h=23.985-i*.954;
      box(side*x,h*.5,-33.49,1.422,h,25.843,stone,ashlar);
      line(t=>[side*(x+2.773*(1-cos(t*PI*.5))),h*(1-t*t),-20.446+3.12*t],
        14,.396,chalk,ashlar);
    }
    for(const z of [-34.521,-18.86,-3.16]){
      box(side*27.988,4.636,z,6.923,10.136,15.61,slate,ashlar);
      hip(side*28.121,10.034,z,16.1,9.117,1.993,true,PI/2);
    }
  }
  for(const [y,w,h,d,c,k] of [[.449,55.306,1.31,55.746,slate,ashlar],
    [1.344,55.507,.496,55.395,chalk,ashlar],[1.656,55.613,.13,55.556,bronze,copper],
    [35.456,54.86,1.379,53.369,lacquer,0],[36.311,55.14,.39,53.637,red,0],
    [36.611,55.411,.216,53.922,brass,copper]]){
    box(0,y,-22.633,w,h,d,c,k);
  }
  // Offset face panels leave thin shadow lines. The circular stone relief
  // above is larger and less polished than the bronze one at street level.
  box(0,18.626,3.917,45.115,33.336,.722,0x858789,stucco);
  for(const side of sides){
    for(let j=0;j<3;j++){
      const x=side*(19.571+1.161*j);
      box(x,18.738,4.341,.171,33.437,.12,j===2?bronze:stone,j===2?copper:ashlar);
    }
    for(const i of [0,1]){
      const arc=t=>[side*(19.743-19.743*t),15.351+2.606*i-8.955*sin(t*PI/2),4.473];
      line(arc,20,.063,stone,ashlar);
    }
  }
  // The high stone carving is set back under the gallery. A lintel and
  // paired rebates separate the carved field from the upper timber work.
  daliRelief(kit,shop,0,12.792,4.422,1.712,false);
  for(const [Y,H,D,c,k] of [[33.619,.221,.483,chalk,ashlar],
    [34.089,.671,.939,stone,ashlar],[34.372,.069,.991,bronze,copper]]){
    box(0,Y,4.164,44.837,H,D,c,k);
  }
  for(const d of sides){
    for(const i of [0,1]){
      const x=d*(17.837+i*.486);
      box(x,21.164,4.315,.124,24.714,.207,chalk,ashlar);
      line(t=>[x*(1-.39*t),9.016-3.841*t+1.749*t*t,4.347],9,.123,chalk,ashlar);
    }
  }
  band(0,36.833,0,52.47,9.327,5.614,11,1.804);
  for(const d of sides){
    for(let i=-5;i<=5;i++)bracket(i*4.588,d*4.816,42.061,d<0?PI:0,2.198);
    for(const [h,W,D,c,k] of [[41.322,1.15,.719,lacquer,0],[41.812,.119,.844,brass,copper],
      [42.307,.746,1.047,red,0],[44.023,.441,1.699,wine,0],[44.366,.242,1.955,bronze,copper]]){
      box(0,h,d*4.888,53.121,W,D,c,k);
    }
  }
  box(0,43.052,0,52.615,2.964,10.12,lacquer);
  roof('daliHigh',44.946,59.144,16.772,5.468,2.36);
  bird(0,50.461,0,0,1.391);
  for(const side of sides){
    // Each wing returns at a right angle and meets the end of the ridge.
    const X=side*22.537;
    box(X,39.277,-22.548,9.181,4.969,39.64,lacquer);
    for(let i=0;i<7;i++){
      const z=-7.021-4.721*i;
      const x=side*27.227;
      box(x,39.755,z,.293,1.922,4.344,white,mat.skyPane);
      box(x,39.893,z-2.111,.74,3.282,.451,red);
      box(x,40.863,z,.554,.286,4.711,bronze,copper);
      bracket(x,z,41.052,side*PI/2,1.726);
    }
    hip(X,43.032,-22.658,45.218,13.461,3.471,true,PI/2);
    box(side*15.742,39.237,-22.51,1.177,.996,24.713,bronze,copper);
  }
  band(0,base-2.614,back,50.381,12.693,5.997,9,1.982);
  hip(0,44.672,back,57.712,20.107,4.529);
  band(0,46.721,back,38.653,10.748,4.917,9,1.149);
  hip(0,52.397,back,45.127,15.442,3.948);
  // A well of light at the centre of the four roofs, with a narrow canopy
  // just above the inner ledge. The room below has its own local scale.
  box(0,39.112,-21.633,35.81,.292,29.16,lead,mat.lapis);
  for(const [r,h,c] of [[10.71,.187,bronze],[9.482,.208,brass],[6.216,.25,lead]]){
    put('ring',0,39.453+h,-21.633,r*2,r*2,3.61,c,copper,0,0,PI/2);
  }
  for(let j=0;j<24;j++){
    const a=PI*(j+.5)/12;
    beam(10.612*sin(a),39.418,-21.633+10.612*cos(a),
      3.149*sin(a+.154),40.849,-21.633+3.149*cos(a+.154),.156,blue,copper);
  }
  put('drum',0,39.764,-21.633,13.711,.31,13.711,0x387589,mat.skyPane);
  put('ring',0,40.814,-21.633,6.34,6.34,8.23,brass,copper,0,0,PI/2);
}
