// Four leaves on the public face. The small doors along the returns
// share the same recessed panels, stops and bright, worn front nosing.
function fanwuCounter(work){
  const {T,geo,put,mat,sides,box}=work;
  const {PI}=Math;
  const {top,half,seam,depth,back}=fanwuPlan.desk;
  const gilt=mat.gilt,lac=mat.jadePaint;
  const black=0x27211a,red=0x663b2c,green=0x254535,malachite=0x3e6747;
  const bronze=0x825b36,muted=0xaa804b,brass=0xcd9e5c;
  // A swept mitred rim with four bevels. The centre recess and the
  // two bright edges are geometry, not outlines painted on the doors.
  function frame(name,w,h){
    const corner=(r,x,y)=>[x*(w/2-r),y*(h/2-r)];
    const shape=new T.Shape(),hole=new T.Path();
    for(const [path,r]of [[shape,0],[hole,.014]]){
      const [x,y]=corner(r,1,1),c=.027-r*.38;
      path.moveTo(x-c,y);
      path.lineTo(-x+c,y);path.lineTo(-x,y-c);path.lineTo(-x,-y+c);path.lineTo(-x+c,-y);
      path.lineTo(x-c,-y);path.lineTo(x,-y+c);path.lineTo(x,y-c);path.closePath();
    }
    shape.holes.push(hole);
    geo[name]=new T.ExtrudeGeometry(shape,{depth:.007,bevelSize:.0038,bevelThickness:.0038,bevelSegments:1});
  }
  for(const [i,w]of [half-seam,seam,1.199].entries()){
    frame('fwFlange'+i,w-.177,.641);
    frame('fwFoot'+i,w-.174,.117);
  }
  function door(lay,x,i,w,fade){
    lay('plate',x,.545,-.074,w-.007,.916,.088,black,mat.blackwood);
    lay('plate',x,.611,-.038,w-.071,.717,.076,0x543524,mat.blackwood);
    lay('plate',x,.612,-.018,w-.131,.687,.041,fade?0x2e5037:malachite,lac);
    lay('plate',x,.178,-.032,w-.097,.164,.071,fade?0x253f2c:0x2d4932,lac);
    lay('fwFlange'+i,x,.611,.006,1,1,1,muted,gilt);
    lay('fwFoot'+i,x,.176,.005,1,1,1,bronze,gilt);
    for(const sign of sides){
      const u=x+sign*(w*.5-.043);
      lay('stile',u,.547,-.002,.064,.918,.047,bronze,mat.steel);
      lay('stile',u-sign*.023,.547,.017,.012,.918,.019,brass,gilt);
      for(const y of [.103,.96])lay('bead',u,y,.025,.018,.018,.013,muted,gilt);
    }
    for(const [y,h]of [[.253,.037],[.963,.058],[.089,.036]]){
      lay('rail',x,y,.001,w-.139,h,.042,bronze,mat.steel);
      lay('rail',x,y+.29*h,.023,w-.137,.01,.011,muted,gilt);
    }
  }
  const front=courtBay(work,0,0,0);
  const {lay}=front;
  box(0,.489,-.501,2*half-.055,.973,.825,green,lac);
  for(const [h,d,w,b,t,c,k]of [
    [.042,-.451,-.049,.082,.866,black,mat.blackwood],
    [.068,-.452,.079,.044,.962,muted,gilt],
    [.997,-.448,.023,.044,.911,red,mat.lacquer],
    [1.021,-.457,.058,.027,.933,brass,gilt],
    [top-.019,-depth/2,.002,.038,depth,0x376249,lac]
  ])put('rail',0,h,d,2*half+w,b,t,c,k);
  for(const side of sides){
    door(lay,side*seam*.5,1,seam,side>0);
    door(lay,side*(seam+half)/2,0,half-seam,side<0);
    put('stile',side*seam,.54,.017,.035,.948,.023,black,mat.steel);
    // Lock plates bridge the two outer seams, leaving the centre pair
    // free. Their stepped open corners reveal the inset lacquer below.
    const u=side*(seam+.227),x=side*(seam+.041);
    lay('plate',u,.765,.031,.246,.114,.04,muted,gilt);
    lay('stile',side*(seam+.273),.879,.038,.047,.257,.036,muted,gilt);
    lay('rail',side*(seam+.145),.99,.035,.319,.039,.029,brass,gilt);
    fanwuKey(lay,side*(seam+.334),.678,.042,-side,1,.176,muted,gilt,.039);
    lay('plate',x,.828,.05,.074,.099,.038,brass,gilt);
    lay('bead',x,.823,.079,.041,.041,.027,bronze,mat.steel);
    lay('stile',x,.791,.08,.018,.042,.018,black,mat.steel);
    lay('rail',x,.935,.039,.181,.028,.041,brass,gilt);
    lay('plate',side*(seam-.019),.946,.031,.053,.091,.027,bronze,gilt);
    // Staff walk in the space between the returns. The outer front
    // corners are capped independently of the main moulded strip.
    const width=.776,outer=half+.313,cx=side*(outer-width/2);
    const mid=back/2-.051,len=-back-.102;
    box(cx,.502,mid,width-.057,.977,len-.105,0x284436,lac);
    put('rail',cx,top-.029,(back-depth)/2,width,.058,-back-depth,0x346247,lac);
    put('rail',side*(half+.157),top-.029,(-.109-depth)/2,.312,.058,depth-.109,0x346247,lac);
    const out=courtBay(work,side*outer,0,side*PI/2);
    for(const [y,w,b,c,k]of [[.071,.051,.031,muted,gilt],[.995,.058,.068,bronze,mat.steel],
      [1.03,.026,.077,brass,gilt],[1.052,.021,.067,green,lac]]){
      out.lay('rail',-side*mid,y,0,len+.026,w,b,c,k);
    }
    for(const d of [.755,1.954])door(out.lay,side*d,2,1.199,side>0);
    for(const d of [.165,1.352,2.565,3.337]){
      out.lay('stile',side*d,.541,.021,.064,.955,.067,green,lac);
      out.lay('stile',side*d,.542,.055,.014,.944,.009,muted,gilt);
    }
    for(const [y,h]of [[.24,.191],[.618,.512],[.948,.085]]){
      lay('plate',side*(half+.144),y,-.112,.299,h,.066,green,lac);
    }
    for(const dir of sides){
      lay('stile',side*(half+.144+dir*.107),.56,-.071,.026,.83,.018,bronze,gilt);
      lay('rail',side*(half+.144),.56+dir*.4,-.068,.216,.021,.021,muted,gilt);
    }
    lay('stile',side*half,.552,.002,.058,.948,.071,bronze,mat.steel);
    lay('stile',side*half,.558,.034,.029,.944,.021,brass,gilt);
    for(const y of [.136,.963])lay('bead',side*half,y,.051,.031,.031,.016,brass,gilt);
    for(const sign of sides)for(const y of [.787,.967]){
      const x=side*.077+sign*.031;
      lay('bead',x,y,.041,.016,.015,.014,muted,gilt);
    }
    // Bronze corner under either carved figure.
    for(const h of [.744,.875,.956]){
      lay('rail',side*2.489,h,.009,.153,.048,.04,bronze,mat.steel);
    }
    for(const k of sides)lay('stile',side*2.49+.089*k,.862,.028,.022,.284,.018,brass,gilt);
  }
  lay('stile',0,.56,.016,.034,.92,.029,black,mat.steel);
  lay('plate',0,.861,.03,.256,.298,.033,0x715032,mat.steel);
  for(const s of sides)fanwuKey(lay,s*.224,.998,.05,-s,-1,.123,brass,gilt,.027);
  lay('plate',0,.83,.062,.072,.104,.052,muted,gilt);
  lay('plate',0,.833,.082,.046,.058,.024,black,mat.steel);
  lay('rail',0,.778,.061,.106,.026,.028,brass,gilt);
  // One short writing leaf folds out from the return.
  put('rail',half+.704,top-.027,-.434,.786,.048,.524,0x3a6144,lac);
  put('rail',half+.702,top-.058,-.184,.79,.019,.031,bronze,gilt);
  for(const z of [-.634,-.23]){
    put('pin',half+.33,.999,z,.066,.087,.066,muted,gilt,0,0,PI/2);
    work.beam(half+.312,.768,z,half+.849,1.013,z,.045,bronze,mat.steel);
  }
}
