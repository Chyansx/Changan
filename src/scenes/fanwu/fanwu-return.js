// The low writing return is a separate object. The green lacquer and
// mitred brass lips match the deeper cabinet under the sounding bar.
function fanwuReturn(work){
  const {sides,mat}=work;
  const {x,z,yaw,w,d}=fanwuPlan.returnDesk;
  const {lay}=courtBay(work,x,z,yaw);
  const green=0x2f5641,pale=0x417052,pine=0x1b3b30,bronze=0x815e32,gold=0xc59c59;
  const shadow=0x292422,wood=0x633e29,{gilt,steel,jadePaint}=mat;
  // Successive offsets form the receding plinth on which the two
  // square feet and their rebated panels are housed.
  for(const [y,W,H,D,c,k]of [[.045,-.822,.089,-.333,shadow,mat.blackwood],
    [.116,-.695,.061,-.272,bronze,steel],[.151,-.446,.033,-.174,gold,gilt],
    [.208,-.394,.083,-.138,green,jadePaint],[.267,-.36,.039,-.103,bronze,steel],
    [.296,-.499,.039,-.164,gold,gilt],[.749,-.551,.073,-.157,wood,mat.lacquer],
    [.796,-.452,.062,-.123,green,jadePaint],[.842,-.34,.049,-.093,gold,gilt],
    [.889,-.237,.059,-.07,pine,jadePaint],[.946,-.066,.073,-.025,bronze,steel],
    [1.014,.031,.094,.012,green,jadePaint],[1.075,.066,.035,.063,gold,gilt],
    [1.117,.023,.056,.02,pale,jadePaint]]){
    lay('rail',0,y,0,w+W,H,d+D,c,k);
  }
  lay('rail',0,.51,0,w-.702,.444,d-.358,green,jadePaint);
  for(const s of sides){
    const face=courtBay(work,x,z,yaw+(s>0?0:Math.PI));
    for(let i=-3;i<=3;i++){
      const u=i*.463;
      face.lay('plate',u,.51,.343,.426,.397,.022,wood,mat.blackwood);
      face.lay('plate',u,.51,.355,.346,.351,.022,(i+3)%2?0x5b5241:0x635e4c,mat.bamboo);
      for(const q of sides){
        face.lay('stile',u+.202*q,.514,.36,.021,.397,.039,bronze,gilt);
        face.lay('rail',u,.514+q*.178,.369,.386,.018,.021,gold,gilt);
      }
    }
    for(const q of sides){
      face.lay('stile',q*1.677,.505,.339,.129,.461,.132,pine,jadePaint);
      face.lay('stile',q*1.681,.505,.398,.061,.453,.033,bronze,gilt);
      face.lay('plate',q*1.579,.942,.517,.183,.281,.061,shadow,mat.blackwood);
      face.lay('plate',q*1.579,.942,.557,.128,.193,.043,bronze,gilt);
      face.lay('bead',q*1.58,.941,.587,.041,.044,.027,gold,gilt);
      face.lay('rail',q*1.128,1.014,.538,1.743,.045,.027,gold,gilt);
      face.lay('rail',q*.655,.964,.552,.841,.018,.019,bronze,gilt);
      face.lay('plate',q*1.914,1.091,.526,.196,.157,.034,green,steel);
      fanwuKey(face.lay,q*1.957,1.158,.561,-q,-1,.109,bronze,gilt,.026);
    }
    face.lay('rail',0,.993,.534,.508,.03,.031,gold,gilt);
    const end=courtBay(work,x,z,yaw+s*Math.PI/2);
    for(const [v,H,h,c,k]of [[w/2-.363,.52,.374,pine,jadePaint],[w/2-.352,.518,.338,wood,mat.blackwood],
      [w/2-.344,.516,.285,bronze,gilt],[w/2-.339,.516,.259,green,jadePaint]]){
      end.lay('plate',0,H,v,d-.405,h,.014,c,k);
    }
    for(const v of sides){
      end.lay('rail',v*.374,1.194,w/2-.277,.137,.143,.28,pine,steel);
      fanwuKey(end.lay,v*.412,1.258,w/2-.126,-v,-1,.078,gold,gilt,.018);
      end.lay('plate',v*.381,1.158,w/2-.126,.168,.088,.086,bronze,gilt);
    }
    end.lay('rail',0,1.076,w/2+.025,d+.041,.047,.037,bronze,gilt);
    end.lay('rail',0,1.182,w/2-.273,.816,.094,.076,green,jadePaint);
  }
  // A shallow inlaid border set into the actual writing surface.
  for(const s of sides){
    lay('rail',0,1.145,s*.397,w-.701,.004,.011,bronze,gilt);
    lay('rail',s*(w/2-.355),1.145,0,.012,.004,.786,bronze,gilt);
    for(const t of sides)lay('shield',s*(w/2-.387),1.145,t*.365,.075,.006,.079,gold,gilt);
  }
}
