// A stationary hoist. Three separate hollow races, with radial members
// crossing the gaps, carry a ring of illuminated issue slips and streamers.
function fanwuRings(work){
  const {T,geo,mat,put,sides,patch,turned}=work;
  const {PI,sin,cos,abs}=Math;
  const black=0x271f24,red=0x763326,dark=0x4a2927,pine=0x24403d;
  const patina=0x306358,turquoise=0x528174,bronze=0x815632,gold=0xc39a5c;
  const band=(...args)=>fanwuBand(work,...args);
  band('fwLowerRace',[[3.58,6.065],[4.412,6.065],[4.544,6.11],[4.627,6.169],
    [4.794,6.192],[4.809,6.242],[5.157,6.282],[5.325,6.324],[5.333,6.398],
    [5.257,6.448],[5.155,6.732],[4.799,6.772],[4.501,6.463],[3.58,6.462]],pine,mat.steel);
  band('fwLowerRim',[[5.14,6.367],[5.357,6.359],[5.372,6.392],[5.351,6.432],
    [5.266,6.44],[5.203,6.574],[5.126,6.577]],gold,mat.gilt);
  band('fwShutterBack',[[3.49,6.37],[4.307,6.379],[4.314,7.953],[3.49,7.984]],dark,mat.lacquer,64);
  band('fwCaseRim',[[4.221,7.691],[4.664,7.672],[4.773,7.736],
    [5.1,7.738],[5.394,7.963],[5.841,8.043],[5.843,8.21],[4.249,8.139]],black,mat.lacquer);
  band('fwCentralFillet',[[5.445,8.067],[5.865,8.069],[5.881,8.131],[5.783,8.2],[5.439,8.2]],gold,mat.gilt);
  band('fwMiddleRace',[[5.319,8.145],[5.806,8.153],[5.772,8.283],[5.737,8.384],
    [5.799,8.558],[5.894,8.576],[5.899,8.698],[5.316,8.709]],patina,mat.steel);
  band('fwRaceTrim',[[5.68,8.525],[5.882,8.532],[5.934,8.565],[5.917,8.626],[5.688,8.611]],bronze,mat.gilt);
  band('fwInsetWheel',[[2.8,7.853],[4.316,7.853],[4.316,8.375],[5.221,8.408],
    [5.376,8.799],[5.467,9.268],[5.479,10.36],[5.881,10.41],[5.94,10.844],
    [5.866,11.29],[5.613,11.38],[3.189,11.4]],red,mat.lacquer);
  band('fwGuideWire',[[5.298,9.768],[5.59,9.768],[5.617,9.831],[5.59,9.888],[5.298,9.902]],bronze,mat.steel);
  band('fwCaneDrum',[[3,11.283],[5.828,11.285],[5.794,11.462],[5.699,11.588],[4.919,11.68],
    [4.676,11.98],[4.672,12.872],[4.566,13.137],[4.227,13.246],[3.941,13.572],[3,13.589]],pine,mat.jadePaint);
  band('fwSpoolRim',[[3.7,13.381],[4.42,13.391],[4.571,13.443],[4.581,13.59],
    [4.432,13.662],[3.719,13.677]],bronze,mat.gilt);
  put('drum',0,11.137,0,6.841,4.911,6.841,black,mat.steel);
  // Outer rail: the underside has a deep recess between two rolled lips.
  band('fwHangingTrack',[[7.146,9.654],[7.427,9.655],[7.482,9.713],[7.5,9.791],
    [8.363,9.784],[8.403,9.716],[8.645,9.697],[8.86,9.79],[8.934,9.866],
    [8.937,10.166],[8.792,10.253],[8.346,10.287],[8.29,10.404],[8.25,10.97],
    [8.109,11.023],[7.822,10.987],[7.789,10.463],[7.146,10.375]],0x264441,mat.steel,128);
  band('fwOuterBead',[[8.624,9.842],[8.937,9.819],[8.963,9.863],[8.969,9.903],
    [8.895,9.951],[8.619,9.951]],0xc79e53,mat.gilt,128);
  band('fwTrackCap',[[7.686,10.896],[8.349,10.896],[8.391,10.963],[8.39,11.059],
    [8.312,11.106],[7.743,11.108],[7.691,11.026]],0x56756b,mat.steel,128);
  // The high silhouette belongs to the narrow crown on the inner spool.
  // Keep the outside race open so the chains and the eight stays still clear it.
  band('fwCrown',[[4.608,11.583],[5.348,11.573],[5.57,11.77],[6.152,11.922],
    [6.516,12.188],[6.589,12.327],[6.607,13.031],[6.703,13.09],
    [6.757,13.208],[6.747,13.296],[6.649,13.32],[6.392,13.284],
    [6.35,13.158],[5.66,13.156],[5.537,12.968],[4.538,12.827]],0x284a4b,mat.steel,128);
  band('fwCrownFillet',[[6.552,13.009],[6.679,13.016],[6.725,13.063],
    [6.716,13.105],[6.575,13.113]],0x829e85,mat.gilt,128);
  band('fwCopperGuide',[[7.106,9.647],[7.193,9.644],[7.218,9.715],[7.149,9.766],[7.094,9.727]],bronze,mat.gilt,128);

  for(let i=0;i<32;i++){
    const a=PI*i/16;
    const {lay}=courtBay(work,0,0,a);
    lay('stile',0,7.179,4.497,.211,1.307,.297,dark,mat.lacquer);
    for(const y of [6.667,7.599]){
      lay('plate',0,y,4.649,.246,.176,.594,i%2?bronze:red,i%2?mat.steel:mat.lacquer);
      lay('box',0,y,4.948,.173,.119,.05,bronze,mat.gilt);
    }
    const mid=courtBay(work,0,0,a+PI/32);
    mid.lay('plate',0,7.131,4.341,.615,.72,.152,i%4?red:patina,mat.lacquer);
    for(const sign of sides)mid.lay('rail',0,7.131+sign*.326,4.438,.573,.038,.067,bronze,mat.gilt);
    mid.lay('plate',0,7.137,4.445,.18,.181,.056,bronze,mat.gilt,PI*.25);
    // Each removable ticket slides into a lip on the high fascia.
    lay('plate',0,9.402,5.462,.447,.766,.166,black,mat.blackwood);
    lay('plate',0,9.391,5.55,.341,.646,.026,i%3?0xc3925e:0xa47942,mat.seal);
    lay('rail',0,9.824,5.56,.589,.073,.18,bronze,mat.gilt);
    lay('stile',0,10.041,5.636,.038,.435,.056,bronze,mat.gilt);
    if(i%4===1){
      lay('box',0,10.17,6.493,.384,.362,2.466,dark,mat.steel);
      for(const side of sides){
        lay('stile',side*.242,10.192,6.493,.094,.171,2.444,bronze,mat.gilt);
        lay('rail',side*.263,10.955,6.189,.09,.179,3.997,pine,mat.steel,0,.304);
        lay('rail',side*.26,10.897,6.185,.104,.054,3.989,bronze,mat.gilt,0,.304);
      }
      lay('plate',0,10.435,7.519,.751,.655,.546,patina,mat.steel);
      lay('pole',0,10.422,7.542,.412,.861,.412,gold,mat.gilt,0,PI/2);
      lay('plate',0,11.257,5.365,.633,.538,.537,pine,mat.steel);
    }
  }
  // Independent hangers are visible against the gaps in the inner drum.
  turned('fwPendant',[[.019,0],[.082,.045],[.107,.09],[.092,.139],[.055,.152],
    [.044,.331],[.119,.351],[.127,.427],[.161,.473],[.161,.535]],10);
  for(let i=0;i<64;i++){
    const a=PI*(i+.125)/32;
    const {lay}=courtBay(work,0,0,a);
    lay('fwPendant',0,9.275,7.876,1,1,1,i%4?bronze:gold,mat.gilt);
    lay('rail',0,9.772,7.815,.087,.112,.942,pine,mat.steel);
    if(i%4===2){
      lay('plate',0,8.897,7.856,.424,.726,.121,dark,mat.lacquer);
      lay('plate',0,8.893,7.925,.348,.602,.049,0xc09863,mat.seal);
      lay('rod',0,8.382,7.871,.039,.358,.041,gold,mat.gilt);
      lay('shield',0,8.135,7.871,.145,.296,.156,bronze,mat.gilt);
    }
  }
  // Silk strips turn over their own battens. The borders follow the
  // fold even at the forked tails, and cast narrow shadows on the rim.
  for(let i=0;i<3;i++){
    const key='fwRunner'+i;
    patch(key,12,28,(u,t)=>{
      const a=u-.5,q=t*t,tip=Math.max(0,8*t-7);
      const twist=.084*sin(5.644*t+i*.903)+.197*q;
      const x=.416*a+.29*q*sin(t*3.6+i*.677)+.16*sin(6.4*t)*t;
      const fall=t*(5.518+.271*i-.29*tip*(1-2*abs(a)));
      const d=.071*sin(8*u+2.67*t+i)+.159*q*sin(10.7*t+.41*i);
      return [x*cos(twist)+d*sin(twist),-fall,d*cos(twist)-x*sin(twist),u,1-t];
    });
    for(const a of [.498,2.109,3.713,5.256]){
      const turn=a+(i-1)*.111;
      const {lay}=courtBay(work,0,0,turn);
      lay(key,0,12.971,9.155,1,1,1,[0x862f2f,0x164b44,0x927044][i],mat.streamer);
      lay('pole',0,12.943,9.155,.094,.583,.094,bronze,mat.gilt,0,PI/2);
      for(const sign of sides)lay('stile',sign*.23,15.457,9.155,.033,5.146,.036,pine,mat.steel);
    }
  }
}
