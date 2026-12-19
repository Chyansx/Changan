// Bench beneath the inspection arm and the four low presentation stands.
// The top edge of each rack sits just below the returning sockets.
function fanwuCases(work){
  const {T,geo,mat,sides,put,roundBeam}=work;
  const {PI,cos,sin}=Math;
  const {steel,gilt,lacquer,jadePaint,blackwood}=mat;
  const gold=0xd2a85f,bronze=0x8d6036,iron=0x544338,brass=0xb08448;
  const red=0x763525,rose=0x4c2726,blue=0x253238,pine=0x27564a,coal=0x261f1b;
  geo.fwKeep=new T.TorusGeometry(.05,.009,6,16);

  const [x,z,yaw,w,d]=fanwuPlan.tray;
  const {lay,at}=courtBay(work,x,z,yaw);
  for(const s of sides){
    const u=s*(w/2-.141);
    for(const k of sides){
      const v=k*(d/2-.158);
      lay('stile',u,.924,v,.138,1.848,.151,rose,lacquer);
      lay('plate',u,.089,v,.249,.177,.23,iron,steel);
      lay('plate',u,.203,v,.179,.049,.178,bronze,gilt);
      lay('plate',u,1.469,v,.211,.211,.199,pine,jadePaint);
      lay('plate',u,1.59,v,.233,.051,.229,brass,gilt);
      roundBeam(at(u,1.059,v),at(u-s*.417,1.552,v),.046,bronze,steel,'box');
    }
    lay('plate',u,.397,0,.129,.206,d-.183,pine,jadePaint);
    lay('plate',u,1.954,0,.161,.341,d+.059,pine,jadePaint);
    lay('plate',u,2.111,0,.201,.061,d+.104,bronze,gilt);
    lay('rail',0,1.703,s*(d*.5-.045),w,.278,.163,pine,jadePaint);
    lay('rail',0,1.708,s*(d*.5+.034),w-.414,.126,.053,blue,steel);
    for(const h of [1.568,1.872])lay('rail',0,h,s*(d*.5+.014),w+.066,.068,.051,brass,gilt);
    for(let j=-2;j<=2;j++){
      lay('plate',j*.526,1.71,s*(d*.5+.081),.279,.082,.049,iron,steel);
      lay('plate',j*.526,1.712,s*(d*.5+.114),.211,.026,.028,brass,gilt);
    }
  }
  lay('rail',0,1.579,0,w-.044,.137,d,rose,lacquer);
  lay('rail',0,1.847,0,w-.047,.059,d,red,mat.felt);
  lay('rail',0,.419,0,w-.167,.08,d-.214,rose,lacquer);
  for(let j=0;j<5;j++){
    const u=(j-2)*.477;
    lay('plate',u,.628,0,.427,.358,.517,j%2?red:pine,lacquer);
    lay('plate',u,.828,0,.442,.087,.531,iron,steel);
    lay('plate',u,.793,.266,.078,.122,.049,bronze,gilt);
    lay('fwKeep',u,.696,.296,.817,.947,1,gold,gilt);
    lay('bead',u,.749,.288,.042,.046,.053,brass,gilt);
  }
  // The inspection tray has a cranked dark end rail and two sloping rests.
  for(const s of sides){
    const u=s*1.068;
    lay('plate',u,1.946,0,.129,.163,.588,coal,blackwood);
    for(const k of sides)lay('plate',u,2.048,k*.256,.089,.17,.097,bronze,gilt,0,.264*k);
  }
  for(const q of [-.116,.127]){
    const span=q<0?1.204:1.317;
    roundBeam(at(-span,2.064,q),at(span,2.064,q),.038,q>0?0x88988d:red,steel,'pole');
    for(const u of [-span,-.845,.889,span])lay('pole',u,2.064,q,.103,.063,.103,brass,gilt,PI/2);
    lay('plate',-.754,2.064,q,.303,.077,.079,0x3d2921,mat.hide);
  }

  for(const [i,[x,z,yaw]]of fanwuPlan.cases.entries()){
    const {lay,at}=courtBay(work,x,z,yaw);
    const ruby=i%2?0x64312b:0x513328;
    for(const s of sides){
      const u=s*.665;
      lay('plate',u,.064,0,.241,.125,.719,iron,steel);
      lay('rail',u,.14,0,.188,.063,.692,bronze,gilt);
      lay('stile',u,.856,0,.117,1.436,.174,ruby,lacquer);
      lay('plate',u,1.431,0,.212,.229,.226,iron,steel);
      lay('pole',u,1.577,0,.106,.161,.106,brass,gilt);
      lay('bead',u,1.672,0,.124,.133,.119,bronze,gilt);
      for(const d of sides){
        lay('stile',u,.343,d*.242,.159,.447,.109,ruby,lacquer);
        lay('plate',u,.317,d*.248,.166,.064,.121,bronze,gilt);
        lay('plate',u,.552,d*.244,.193,.059,.143,brass,gilt);
        lay('bead',u,1.433,d*.113,.081,.081,.042,gold,gilt);
        roundBeam(at(u,.181,d*.241),at(u,.638,d*.045),.029,bronze,gilt,'box');
      }
    }
    lay('plate',0,.318,0,1.223,.389,.467,ruby,lacquer);
    lay('rail',0,.519,0,1.468,.053,.601,iron,steel);
    lay('rail',0,.129,0,1.47,.04,.618,bronze,gilt);
    for(const s of sides){
      const face=courtBay(work,x,z,yaw+(s<0?PI:0));
      for(const k of sides){
        face.lay('plate',k*.28,.325,.237,.515,.299,.036,pine,jadePaint);
        face.lay('plate',k*.28,.329,.258,.46,.245,.034,coal,blackwood);
        face.lay('plate',k*.28,.375,.285,.129,.072,.022,brass,gilt);
        face.lay('fwKeep',k*.28,.313,.291,.746,.881,.701,bronze,gilt);
        face.lay('bead',k*.28,.358,.307,.036,.041,.041,brass,gilt);
      }
    }
    lay('rail',0,1.483,0,1.822,.092,.242,iron,steel);
    lay('rail',0,1.531,0,1.839,.023,.249,bronze,gilt);
    for(let j=0;j<3;j++){
      const y=.741+.263*j,l=.886-.049*j,back=(i+j)%2===0;
      // Lacquered sheaths and bands sit in forked bronze saddles.
      for(const sign of sides){
        lay('plate',sign*.656,y-.074,0,.161,.081,.35,bronze,steel);
        for(const q of sides)lay('shield',sign*.656,y-.025,q*.113,.065,.122,.061,brass,gilt);
      }
      const orient=courtBay(work,x,z,yaw+(back?PI:0));
      orient.lay('rail',.077,y,0,2*l-.283,.092,.074,[blue,rose,pine][(i+j)%3],lacquer);
      orient.lay('pole',-l+.129,y,0,.078,.442,.078,coal,mat.hide,PI/2);
      for(let t=0;t<8;t++)orient.lay('pole',-l-.034+t*.037,y,0,.083,.014,.083,t%3?iron:bronze,steel,PI/2);
      for(const u of [-l-.072,l-.075,.329,-l+.283])orient.lay('plate',u,y,0,.068,.111,.091,brass,gilt);
      orient.lay('pole',-l+.322,y,0,.193,.034,.193,bronze,gilt,PI/2);
      orient.lay('plate',-.087,y,.039,.124,.058,.018,gold,gilt);
    }
  }
}
