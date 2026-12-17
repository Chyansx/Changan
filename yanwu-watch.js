// The last storey turns the corner between the gate and the drum
// terrace. Short guard rooms overlap in perspective behind the standards.
function yanwuWatch(work){
  const {mat,put,sides,box,turned,roundBeam}=work;
  const {track,terrace:top,back,palisade:x}=yanwuPlan;
  const {PI,cos,sin}=Math;
  const stone=mat.stoneHall,wood=mat.lacquer,old=0x9c6a37,brass=0xc59961;
  const blue=0x36554f,tan=0xb48461,red=0x8c4129,dark=0x572a22,sand=0xe0c5a5;
  const front=-10.194,width=front-back,z=(front+back)*.5;
  const {lay}=courtBay(work,x,z,-PI*.5);
  lay('box',0,(10.124+top)*.5,-.511,width,10.31-top,2.966,tan,mat.curb);
  for(const d of sides){
    const shift=-.511+1.452*d;
    for(const [h,w,c,k] of [[3.887,.604,0x76513d,stone],[4.281,.193,sand,stone],
      [9.113,.234,dark,wood],[9.727,1.083,red,wood],[10.297,.214,dark,wood]]){
      lay('box',0,h,shift,width,w,.362,c,k);
    }
    const bays=6,len=width/bays;
    for(let i=0;i<bays;i++){
      const u=len*(i+.5-bays*.5);
      lay('plate',u,6.771,shift,len-.304,4.223,.232,sand,mat.plaster);
      for(const s of sides){
        lay('stile',u+s*(len*.5-.219),6.901,shift,.249,6.891,.374,tan,stone);
        lay('stile',u+s*(len*.5-.383),6.652,shift+d*.132,.07,4.454,.089,red,wood);
        lay('box',u,s*1.969+6.734,shift+d*.127,len-.609,.107,.099,tan,stone);
      }
      lay('shield',u,9.73,shift+.196*d,.423,.534,.142,old,mat.gilt);
      for(let j=-2;j<=2;j++){
        const a=u+j*.787;
        lay('plate',a,9.93,shift+.191*d,.152,.391,.544,dark,wood);
        lay('box',a,10.082,shift+.37*d,.294,.133,.436,red,wood);
      }
    }
  }
  lay('box',0,10.417,-.491,width+.056,.277,3.994,blue,mat.glaze);
  // A row of timber screens rises above the gate. The staggered copper
  // ends can also be seen from the shaded walk underneath.
  for(let i=0;i<7;i++){
    const u=-17.651+1.032*i,cap=14.912-.048*i+.061*(i%2);
    put('stile',x+.258,10.01,u,1.124,5.984,.942,red,wood);
    put('stile',x+.108,.5*(cap+9.302),u,.598,cap-9.302,.48,dark,wood);
    put('plate',x+.108,cap-.083,u,.638,.184,.546,old,mat.gilt);
    put('plate',x+.108,cap+.063,u,.547,.117,.434,red,wood);
    for(const s of sides)box(x+.108+.291*s,(11.4+cap)*.5,u,.035,cap-11.4,.046,brass,mat.gilt);
  }
  for(const h of [11.235,12.549]){
    box(x+.167,h,-14.555,1.824,.333,7.88,0x743325,wood);
    box(x-.731,h,-14.555,.102,.127,7.907,old,mat.gilt);
  }
  // Square corner keep seen to the right of the high standards.
  const a=17.063,b=-30.507;
  const lintel=8.674;
  box(a+.15,(track+lintel)*.5,b-3.428,6.055,lintel-track,2.073,0xaa876d,mat.curb);
  box(a+.15,9.606,b,6.055,1.874,8.802,0xaa876d,mat.curb);
  for(const z of [-32.76,-28.901,-26.574]){
    const u=18.713;
    box(u,6.162,z,.824,5.627,.816,red,wood);
    put('plate',u,6.919,z,1.201,.323,.916,dark,wood);
    put('rail',16.685,8.625,z,5.674,.356,.643,dark,wood);
    put('rail',16.821,7.701,z,3.966,.411,.447,red,wood,0,-.478);
    put('rail',16.821,7.691,z+.215,3.842,.058,.081,old,mat.gilt,0,-.478);
    put('plate',14.599,8.604,z,.453,.513,.918,0xaa7441,mat.gilt);
  }
  for(const h of [9.129,9.641,10.325])put('plate',a,h,b,6.541,.338,9.314,h<10?sand:dark,h<10?stone:wood);
  box(a,11.537,b,5.341,2.181,8.62,sand,mat.plaster);
  for(const s of sides){
    for(let i=-2;i<=2;i++){
      const v=b+i*2.045;
      box(a+2.641*s,11.565,v,.256,2.19,.137,red,wood);
      if(i<2){
        box(a+2.679*s,11.738,v+1.025,.185,.858,1.739,dark,wood);
        for(let j=-2;j<=2;j++)box(a+2.796*s,11.73,v+1.025+j*.312,.055,.879,.059,tan,wood);
      }
    }
    for(let i=-2;i<=2;i++)box(a+1.207*i,11.591,b+4.295*s,.141,2.336,.261,red,wood);
  }
  yanwuHip(work,a,12.889,b,11.376,7.534,1.677,true,-PI*.5);
  box(a,13.674,b,4.416,2.183,6.362,0xa46747,wood);
  for(const s of sides){
    box(a+s*2.16,13.72,b,.306,.83,6.144,0x5b382d,wood);
    for(let j=-6;j<=6;j++)box(a+2.317*s,13.762,b+j*.465,.136,.996,.128,red,wood);
    for(let i=-2;i<=2;i++)box(a+1.033*i,13.92,b+3.066*s,.173,1.07,.445,red,wood);
  }
  yanwuHip(work,a,14.655,b,9.823,6.238,1.532,true,-PI*.5);
  const c=x+.089,v=-21.822;
  box(c,10.856,v,3.463,1.481,5.877,sand,mat.plaster);
  for(const s of sides)for(let j=-1;j<=1;j++){
    put('pole',c+1.633*s,11.684,v+2.73*j,.246,2.981,.246,red,wood);
    put('plate',c+1.633*s,12.555,v+2.73*j,.452,.317,.541,dark,wood);
  }
  for(const h of [11.681,12.594])box(c,h,v,3.913,.192,6.477,red,wood);
  yanwuHip(work,c,12.966,v,8.501,4.656,1.25,true,-PI*.5);
  // Small street lamps use an open brass frame and an inner paper skin.
  const shade=[[.128,-.521],[.364,-.345],[.419,-.105],[.399,.13],[.293,.281],[.071,.426]];
  turned('ywStreetShade',shade,20);
  turned('ywStreetBase',[[.13,-.014],[.209,.057],[.201,.104],[.156,.136],[.145,.462],
    [.193,.481],[.187,.557],[.123,.573],[.113,.743],[.086,.824],[.043,.853]],12);
  turned('ywStreetRim',[[.046,-.057],[.307,-.038],[.406,-.067],[.435,-.032],
    [.424,.006],[.224,.073],[.104,.083],[.064,.19]],20);
  for(const z of [-25.428,-18.404,-12.302,-4.315,6.776,23.284]){
    const p=z< -9?17.975:18.656;
    const h=6.441;
    put('ywStreetBase',p,top,z,1,1,1,0x695247,stone);
    for(const [y,w,t,c,k]of [[4.06,.266,.047,brass,mat.gilt],[4.273,.181,.153,old,mat.gilt],
      [5.152,.102,1.788,dark,wood],[5.797,.181,.072,old,mat.gilt],
      [5.901,.325,.174,brass,mat.gilt],[6.901,.181,.235,old,mat.gilt]]){
      put('pole',p,y,z,w,t,w,c,k);
    }
    put('ywStreetShade',p,h,z,1,1,1,0xecc388,mat.lamp);
    put('ywStreetRim',p,h+.304,z,1,1,1,0x856036,mat.gilt);
    put('bead',p,h+.624,z,.106,.194,.106,brass,mat.gilt);
    put('pole',p,h-.341,z,.77,.037,.77,0x79502e,mat.gilt);
    for(let i=0;i<5;i++){
      const a=i*PI*.4,at=(r,y)=>[p+r*sin(a),h+y,z+r*cos(a)];
      for(let j=1;j<shade.length;j++){
        const [r,t]=shade[j-1],[u,v]=shade[j];
        roundBeam(at(r+.008,t),at(u+.008,v),.018,old,mat.gilt);
      }
      put('pin',...at(.389,.298),.038,.171,.038,brass,mat.gilt);
      put('bead',...at(.391,.214),.064,.098,.064,old,mat.gilt);
    }
  }
}
