// The bronze screen visible beyond the service counter. Scrolls are
// laid into a shallow relief, with patinated copper on the lower return.
function fanwuScreens(work){
  const {mat,put,sides,roundBeam}=work;
  const {PI,cos,sin}=Math;
  const dark=0x302224,chestnut=0x5d2d22,wood=0x713729;
  const green=0x255143,teal=0x366256,gold=0xc09a52,bronze=0x785438,iron=0x4e3830;
  const {gilt,steel,lacquer,jadePaint}=mat;
  const [x,z,yaw,w]=fanwuPlan.screen;
  const {at,lay}=courtBay(work,x,z,yaw);
  lay('plate',0,2.174,-.008,w-.171,3.633,.153,green,jadePaint);
  lay('plate',0,2.265,.071,w-.424,3.195,.081,iron,steel);
  lay('plate',0,2.263,.124,w-.484,3.146,.041,dark,mat.blackwood);
  for(const t of sides){
    lay('plate',t*1.115,.094,0,.354,.188,1.212,iron,steel);
    lay('plate',t*1.115,.229,0,.286,.129,.907,bronze,steel);
    for(const v of sides){
      roundBeam(at(t*1.116,.221,.417*v),at(t*1.116,.837,.056*v),.061,chestnut,lacquer,'box');
      lay('plate',t*1.116,.252,.47*v,.156,.104,.164,gold,gilt);
    }
    lay('stile',t*1.114,2.349,0,.221,4.311,.228,wood,lacquer);
    lay('stile',t*1.114,2.313,.122,.107,3.762,.062,green,jadePaint);
    lay('stile',t*1.016,2.236,.153,.026,3.373,.032,gold,gilt);
    lay('plate',t*1.114,4.397,0,.257,.107,.239,bronze,gilt);
    lay('plate',t*1.108,4.478,0,.216,.138,.204,green,jadePaint);
    for(const s of sides){
      lay('plate',t*1.114,2.227+1.599*s,.105,.243,.137,.216,bronze,steel);
      fanwuKey(lay,t*.984,2.259+s*1.546,.167,-t,-s,.244,gold,gilt,.062);
    }
  }
  for(const [y,W,c]of [[.364,w,iron],[.582,w+.076,gold],[3.939,w+.261,gold],[4.079,w+.368,green],[4.241,w+.476,bronze]]){
    lay('rail',0,y,0,W,.157,.351,c,c===green?jadePaint:gilt);
  }
  const scroll=courtCasting(work,'fwScreenCurl');
  // Carved coil under the small winged cap.
  const spiral=[];
  for(let i=0;i<=24;i++){
    const t=i/24,a=t*PI*2.419+.284,r=.034+.721*t;
    spiral.push([cos(a)*r,2.48+sin(a)*r*1.23,.167,.022+.043*t,.037]);
  }
  spiral.push([-.272,3.548,.173,.114,.061],[-.639,3.424,.168,.061,.048],[-.78,3.213,.17,.012,.01]);
  scroll.leaf(spiral,teal,jadePaint,[[.639,.014,gold],[-.764,.009,bronze]],3);
  scroll.leaf([[.644,2.853,.187,.09,.061],[.59,2.102,.192,.145,.043],
    [-.18,1.401,.191,.16,.071],[-.487,.976,.178,.159,.054],
    [-.339,.815,.184,.057,.041],[-.197,.883,.176,.017,.014]],0xa25534,
    lacquer,[[-.811,.014,bronze],[.64,.021,gold]]);
  scroll.pair([[0,3.792,.198,.065,.063],[.236,3.794,.203,.094,.064],
    [.415,3.608,.187,.047,.045],[.68,3.619,.205,.064,.061],[.843,3.671,.171,.009,.011]],
    bronze,steel,[[.172,.027,gold]]);
  scroll.finish(x,0,z,yaw);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    lay('shield',.688*sin(a),2.442+.946*cos(a),.172,.041,.101,.031,bronze,gilt,-a);
  }
  lay('bead',0,2.483,.183,.174,.174,.107,gold,gilt);
  // Entry jamb and bronze kick-plate on the near side of the principal view.
  const [X,Z,A]=fanwuPlan.threshold;
  for(const s of sides){
    const port=courtBay(work,s*X,Z,s*A);
    const t=s;
    port.lay('plate',-.241*t,.312,0,2.932,.624,1.292,0x776c63,mat.stoneHall);
    port.lay('rail',-.241*t,.665,0,3.013,.092,1.336,0xa59b87,mat.stoneHall);
    port.lay('rail',-.241*t,.129,0,2.97,.046,1.317,iron,steel);
    port.lay('stile',-.917*t,6.047,-.027,1.061,10.806,1.02,dark,mat.lacquer);
    port.lay('stile',-.449*t,6.241,.056,.302,11.492,.703,wood,mat.lacquer);
    port.lay('stile',-.294*t,6.251,.103,.067,11.493,.563,bronze,steel);
    for(const y of [1.214,4.162,5.834,10.746]){
      port.lay('plate',-.903*t,y,0,1.246,.22,1.183,chestnut,lacquer);
      port.lay('plate',-.901*t,y+.132,0,1.277,.051,1.212,bronze,gilt);
    }
    const step=[[.01,1.146],[.907,1.146],[1.153,.903],[1.153,0]];
    for(let j=0;j<2;j++){
      const q=j?.726:1,base=1.153*q-.417;
      for(let i=1;i<step.length;i++){
        const u=([x,y],v=-.242)=>port.at(t*(x*q-.417),.726+y*.552*q,v);
        roundBeam(u(step[i-1]),u(step[i]),.078,bronze,steel,'box');
        roundBeam(u(step[i-1],-.162),u(step[i],-.162),.013,gold,gilt,'pin');
      }
      port.lay('plate',t*base,.729,-.242,.318,.069,.239,bronze,gilt);
    }
    for(const [v,h,b]of [[-.827,4.512,1.556],[-.533,4.936,1.763],[-.337,5.339,2.147]]){
      port.lay('plate',v*t,h,0,b,.327,1.221,wood,lacquer);
      port.lay('plate',v*t,h+.172,0,b+.051,.063,1.229,iron,gilt);
    }
    for(const u of sides)port.lay('stile',-.512*t,8.721,.424*u,.643,6.551,.242,chestnut,lacquer);
  }
  // Divided overhead beam between both jambs. The visitor can cross the
  // whole threshold without colliding with the raised lintel.
  const length=2*Math.abs(X)+3.012;
  work.box(0,11.421,Z,length,.714,.688,wood,lacquer);
  work.box(0,11.045,Z,length+.049,.097,.775,bronze,gilt);
  work.box(0,11.899,Z,length-.323,.527,.925,green,jadePaint);
  for(let j=-5;j<=5;j++){
    put('plate',j*1.312,11.147,Z,.294,.336,1.107,dark,mat.blackwood);
    put('plate',j*1.312,11.068,Z,.198,.154,1.141,bronze,steel);
  }
  const name=courtBay(work,0,Z,PI);
  for(const s of sides){
    name.lay('stile',s*1.342,10.919,.508,.104,1.036,.133,iron,steel);
    name.lay('plate',s*1.342,10.847,.52,.211,.171,.157,gold,gilt);
  }
  name.lay('rail',0,10.08,.54,4.28,1.364,.213,wood,lacquer);
  name.lay('rail',0,10.08,.668,4.141,1.22,.051,bronze,gilt);
  name.lay('panel',0,10.08,.702,4.02,1.13,1,0xffffff,mat.sign);
}
