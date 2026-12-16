// The reverse of the reference is out of shot. Carry the three existing
// gallery levels through the entrance wall, leaving a pair of solid doors
// on the lower path and shuttered lights over the raised landings.
function jingweiEntry(work){
  const {T,geo,mat,put,sides}=work;
  const {PI}=Math,p=jingweiPlan,{gilt,steel,lacquer,stoneHall:stone}=mat;
  const umber=0x5f322f,oak=0x462728,red=0x70342e,ink=0x2b2229,iron=0x342f36;
  const brass=0xb08a53,old=0x7d573c;
  const {lay}=courtBay(work,0,p.front,PI);
  const seal=courtCasting(work,'jwDoorInlay');
  // Folded bronze fillets cross the seams in the central panel but stop
  // at the joint between the leaves. Separate studs pin them to each leaf.
  for(let i=0;i<4;i++){
    const a=PI*(i-1.5)/4,fn=(u,v)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)];
    seal.pair([[...fn(.204,-.034),.006,.013,.009],[...fn(.313,.011),.017,.041,.018],
      [...fn(.368,.079),.008,.021,.014],[...fn(.461,.066),0,.005,.006]],
      brass,gilt,[[0,.003,0xe0b05a]],3);
  }
  geo.jwArc=new T.TorusGeometry(.483,.021,7,32,PI-.082);
  geo.jwArc.rotateZ(-PI/2+.041);
  geo.jwDoorRing=new T.TorusGeometry(.092,.014,9,24);
  geo.jwDoorPlate=chamferedBlock(T,.032,.011,.133);
  geo.jwRoundel=new T.CylinderGeometry(.459,.483,.06,32,1,false,.023,PI-.046);
  geo.jwRoundel.rotateX(PI/2);
  lay('box',0,5.723,-.266,2*p.width+.061,12.077,.532,0x755046,mat.plaster);
  lay('rail',0,.054,.226,2.214,.111,.529,iron,stone);
  lay('rail',0,4.244,.152,3.892,.317,.582,oak,lacquer);
  lay('rail',0,4.388,.157,4.245,.121,.61,old,gilt);
  lay('rail',0,4.517,.161,4.34,.173,.677,ink,lacquer);
  for(const s of sides){
    const c=s*.516;
    lay('jwDoorPlate',c,2.097,.058,1.016,4.112,.198,umber,lacquer);
    for(let i=-2;i<=2;i++){
      lay('stile',c+.187*i,2.112,.149,.185,4.067,.065,i%2?umber:red,lacquer);
    }
    for(const dir of sides){
      lay('stile',c+dir*.456,2.132,.188,.104,4.079,.106,oak,lacquer);
      lay('stile',c+dir*.418,2.132,.244,.017,4.027,.013,brass,gilt);
    }
    for(const y of [.23,.957,3.219,4.027]){
      lay('rail',c,y,.187,.865,.114,.098,0x55292a,lacquer);
      for(const j of [-1,0,1])lay('bead',c+j*.316,y,.233,.056,.058,.039,brass,gilt);
    }
    lay('jwRoundel',0,2.133,.244,1,1,1,iron,steel,s===1?0:PI);
    lay('jwArc',0,2.133,.271,1,1,1,brass,gilt,s===1?0:PI);
    lay('bead',s*.159,2.132,.297,.153,.151,.097,brass,gilt);
    lay('plate',s*.159,2.118,.342,.057,.086,.062,old,gilt);
    lay('jwDoorRing',s*.159,2.009,.357,1,1,1,brass,gilt,0,.117);
    for(const u of [1.226,4.852,8.231,10.869,13.191]){
      lay('stile',s*u,5.306,.151,.396,10.857,.513,oak,lacquer);
      lay('stile',s*u,5.677,.416,.067,8.293,.036,old,gilt);
      const h=u<1.6?.724:u<8.9?1.273:1.824;
      lay('stile',u*s,h/2,.165,.465,h,.653,iron,stone);
      for(const y of [h-.084,h+.033,4.162,8.389,9.238]){
        lay('plate',s*u,y,.212,.466,.083,.579,brass,gilt);
      }
    }
    for(const [u,w,y]of [[3.039,3.124,.622],[6.552,2.955,.622],[9.549,2.16,1.209],[12,1.914,1.209]]){
      const U=u*s;
      lay('jwDoorPlate',U,y+.687,.068,w,1.532,.209,umber,lacquer);
      lay('plate',U,y+.687,.173,w-.26,1.164,.052,0x573233,lacquer);
      lay('rail',U,y+1.48,.133,w+.124,.132,.276,oak,lacquer);
      const high=7.433,low=y+1.557,H=high-low;
      lay('plate',U,(low+high)*.5,.024,w,H,.183,0xd1a777,mat.glaze);
      const cols=Math.floor(w/.258);
      for(let j=1;j<cols;j++){
        const a=U+(j/cols-.5)*w;
        lay('stile',a,low+.5*H,.145,.041,H+.046,.091,oak,lacquer);
        for(const v of [.244,.76]){
          lay('plate',a,low+v*H,.192,.184,.184,.036,iron,steel,PI/4);
          lay('plate',a,low+v*H,.214,.14,.14,.019,old,gilt,PI/4);
          lay('shield',a,low+v*H,.229,.077,.139,.043,brass,gilt);
        }
      }
      for(const v of [0,.222,.266,.738,.782,1]){
        lay('rail',U,low+v*H,.156,w+.121,.058,.083,oak,lacquer);
      }
      lay('rail',U,7.605,.145,w+.238,.297,.236,oak,lacquer);
    }
    for(let j=0;j<4;j++){
      const u=s*(.157+.27*j);
      lay('stile',u,6.124,.096,.073,3.098,.177,ink,lacquer);
    }
    // A small hooded lamp lights the latch from the outside edge.
    const u=s*1.231;
    lay('rail',u,3.83,.623,.109,.094,.524,ink,lacquer);
    lay('pole',u,3.697,.806,.055,.284,.053,brass,gilt);
    lay('cap',u,3.536,.806,.438,.144,.43,ink,steel);
    lay('pole',u,3.106,.806,.284,.737,.284,0xffd791,mat.lamp);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      lay('stile',u+Math.sin(a)*.151,3.106,.806+Math.cos(a)*.151,.019,.795,.024,ink,lacquer);
    }
    for(const y of [2.713,3.483])lay('pole',u,y,.806,.369,.058,.369,brass,gilt);
    lay('plate',u,2.66,.806,.214,.082,.214,ink,steel);
  }
  seal.finish(0,2.133,p.front-.275,PI);
  for(const h of [7.785,8.138,9.356])lay('rail',0,h,.206,p.width*2,.213,.465,oak,lacquer);
  lay('plate',0,6.098,.032,2.319,3.046,.102,0xba9e80,mat.glaze);
  lay('rail',0,5.193,.148,2.327,.105,.156,ink,lacquer);
  lay('rail',0,7.108,.148,2.327,.105,.156,ink,lacquer);
}

function jingweiChests(work){
  const {mat,sides}=work;
  const {gilt,steel,lacquer}=mat,p=jingweiPlan;
  const umber=0x732f2f,oak=0x482328,gold=0xae804e;
  for(const [x,z]of p.chests){
    const {lay}=courtBay(work,x,z,-Math.sign(x)*Math.PI/2);
    const y=p.sideLevel,w=1.216;
    for(const s of sides)for(const d of sides){
      lay('stile',s*.498,y+.118,d*.277,.112,.237,.136,oak,lacquer);
      lay('plate',s*.498,y+.038,d*.277,.122,.042,.145,0x533534,steel);
    }
    lay('plate',0,y+.458,0,w,.654,.787,umber,lacquer);
    lay('rail',0,y+.795,0,w+.022,.059,.807,oak,lacquer);
    lay('plate',0,y+.882,0,w+.057,.122,.837,0x773938,lacquer);
    for(const s of sides){
      lay('stile',s*.497,y+.532,0,.064,.799,.805,0x583a34,steel);
      lay('rail',s*.487,y+.932,0,.069,.032,.835,0x775139,gilt);
      lay('plate',s*.524,y+.808,.402,.134,.167,.051,gold,gilt);
    }
    lay('pole',0,y+.723,.408,.257,.031,.257,gold,gilt,0,Math.PI/2);
    lay('plate',0,y+.597,.427,.106,.166,.025,0x403037,steel);
    lay('bead',0,y+.554,.446,.039,.037,.036,gold,gilt);
    for(let j=0;j<4;j++){
      const u=.148+.014*Math.sin(j),h=y+.942+.08*j;
      lay('plate',u,h+.038,.006,.331,.074,.452,0xc0ad8e,mat.folio);
      lay('rail',u,h+.076,.006,.345,.008,.474,j%2?0xb5b39a:0xe9d9b7,mat.book);
      lay('plate',u+.158,h+.038,.006,.036,.077,.466,0xd7c9a7,mat.sheet);
    }
  }
}
