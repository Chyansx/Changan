// The covered run over the two water channels meets the higher ceiling
// above the court. A stepped internal gate is visible from the podium.
function chongmingGallery(work){
  const {T,geo,put,box,joinery,mat,sides}=work;
  const {gilt,steel,light,lacquer,wallHall:wall,roofHall:board,stoneHall:stone}=mat;
  const ash=0x676b73,iron=0x363942,slate=0x484f60,timber=0x303441;
  const silver=0x90908a,black=0x252a36,bronze=0x79583c,brass=0xb98e5e;
  const p=chongmingPlan,top=29.239,centreZ=.5*(p.apron+p.landing),length=p.apron-p.landing;

  box(0,top+.498,centreZ,37.742,1.097,length+.116,slate,board);
  // The back of the low tie steps up before turning over the high window.
  // Cut the underside to the sightline from the entrance.
  const border=new T.Shape();
  border.moveTo(39.513,19.889);
  border.lineTo(40.122,19.016);
  border.lineTo(40.937,19.016);
  border.lineTo(40.937,29.732);
  border.lineTo(39.513,29.732);
  border.closePath();
  geo.gallerySpandrel=new T.ExtrudeGeometry(border,{depth:37.514,bevelEnabled:false})
    .translate(0,0,-18.757).rotateY(-Math.PI/2);
  put('gallerySpandrel',0,0,0,1,1,1,ash,wall);
  joinery(0,20.508,39.42,37.618,1.104,.793,timber,lacquer);
  joinery(0,20.126,39.151,37.603,.099,.378,brass,gilt);
  joinery(0,27.962,39.433,37.474,1.659,.806,slate,stone);
  const sign=chongmingBay(work,0,39.513,Math.PI);
  const pitch=4.311;
  for(let i=-4;i<=4;i++){
    const x=i*pitch;
    if(Math.abs(i)===4||i===0){
      sign.lay('stile',x,24.079,.357,1.515,7.372,1.144,iron,steel);
      sign.lay('plate',x,24.084,.969,1.129,1.129,.19,bronze,gilt,Math.PI/4);
      sign.lay('plate',x,24.084,1.053,.879,.879,.094,slate,mat.glyph,Math.PI/4);
      sign.lay('shield',x,24.084,1.097,.187,.715,.131,brass,gilt);
      for(const s of sides){
        sign.lay('stile',x,24.084+s*1.864,.849,.116,2.083,.249,bronze,gilt);
        sign.lay('plate',x,24.084+s*2.963,.501,1.824,.353,1.133,iron,steel);
      }
    }else{
      sign.lay('plate',x,24.073,.146,4.055,5.973,.463,black,steel);
      sign.lay('box',x,24.073,.318,3.724,5.549,.157,0x97a9c4,light);
      for(let j=-4;j<=4;j++){
        sign.lay('stile',x+j*.448,24.072,.467,j%2?.093:.157,5.818,.327,timber,lacquer);
      }
      for(const s of sides){
        for(const dy of [1.931,2.236,2.839]){
          sign.lay('rail',x,24.072+s*dy,.51,3.929,.146,.273,iron,steel);
        }
        sign.lay('stile',x+s*1.986,24.073,.335,.319,6.85,.803,iron,steel);
        sign.lay('stile',x+s*1.966,24.073,.713,.078,6.198,.146,bronze,gilt);
      }
    }
  }

  // Boarded soffit. The heavier first beam appears between the high
  // sightline into the lantern and the stepped head of the outer door.
  for(const [y,h,z,d,c,k] of [[28.432,1.349,26.166,1.238,slate,stone],
    [27.795,.269,26.079,1.534,iron,steel],[27.678,.095,26.148,1.426,bronze,gilt],
    [28.91,.827,32.782,.897,timber,lacquer],[28.491,.125,32.782,.936,bronze,gilt]]){
    joinery(0,y,z,37.274,h,d,c,k);
  }
  for(let i=-12;i<=12;i++){
    const x=i*1.502;
    joinery(x,29.056,centreZ,.176,.455,length,iron,lacquer);
    if(i%3===0){
      joinery(x,28.682,centreZ,.554,.574,length,iron,steel);
      joinery(x,28.421,centreZ,.58,.078,length,bronze,gilt);
    }
  }
  for(const s of sides){
    const {lay}=chongmingBay(work,s*p.foyer,centreZ,-s*Math.PI/2);
    lay('box',0,14.067,-.664,length+.305,31.183,1.328,ash,wall);
    for(const [y,h,d,c,k]of [[2.561,.948,.866,slate,stone],[3.122,.191,.705,iron,steel],
      [3.203,.071,.784,brass,gilt],[18.619,.755,.827,slate,stone],
      [19.134,.352,.738,bronze,gilt],[27.113,1.514,1.267,timber,steel]]){
      lay('rail',0,y,d*.5-.043,length+.083,h,d+.105,c,k);
    }
    for(let i=-2;i<=2;i++){
      const u=i*2.479;
      lay('box',u,10.735,.039,2.355,15.117,.199,i%2?0x72777f:0x767a80,mat.plaster);
      lay('box',u,22.874,.051,2.337,7.322,.176,0x616878,wall);
      for(const d of sides){
        lay('stile',u+1.119*d,10.643,.167,.039,14.663,.119,slate,stone);
        lay('stile',u+.764*d,22.933,.164,.183,7.551,.368,timber,steel);
      }
      lay('rail',u,22.889,.319,1.579,.168,.291,iron,steel);
      lay('shield',u,22.889,.409,.368,.972,.239,bronze,gilt);
    }
    for(const u of [-5.781,0,5.781]){
      // The shoes remain on the dry ledge above the water.
      lay('plate',u,2.833,.411,1.373,1.517,1.743,slate,stone);
      lay('plate',u,3.575,.507,1.162,.237,1.625,iron,steel);
      lay('stile',u,14.938,.447,.906,22.83,1.097,slate,stone);
      lay('stile',u,10.931,.927,.212,14.526,.204,0x49413d,mat.reliefHall);
      for(const d of sides)lay('stile',u+d*.167,10.995,.971,.054,14.651,.121,bronze,gilt);
      for(const y of [3.963,18.452,25.721]){
        lay('plate',u,y,.628,1.111,.651,1.214,iron,steel);
        lay('plate',u,y,1.181,.404,.402,.198,bronze,gilt,Math.PI/4);
        lay('shield',u,y,1.287,.224,.366,.123,brass,gilt);
      }
      lay('plate',u,26.475,.797,1.326,.916,1.809,iron,steel);
      lay('plate',u,27.381,1.112,1.662,1.143,2.476,slate,stone);
      lay('rail',u,27.923,1.338,1.683,.224,2.918,bronze,gilt);
      lay('plate',u,28.621,1.518,1.493,1.267,3.476,timber,lacquer);
    }
    const half=.5*(p.walkway-p.rail);
    const w=half*2+.008,extent=p.apron-p.toe+.162,depth=.097;
    // A narrow channel returns the light below the stair. A shallow
    // shoulder of submerged paving is just visible beneath its outer rail.
    box(s*(p.rail+half),p.water-depth*.5,p.apron-extent*.5,w,depth,extent,0x37516a,mat.channelHall);
    for(const x of [p.rail+.027,p.walkway-.067]){
      joinery(s*x,-.453,37.814,.166,.332,4.914,black,steel);
      joinery(s*x,-.328,37.814,.179,.045,4.956,bronze,gilt);
    }
    // Open channels have stone cheeks below the dry side walks. The
    // innermost dark trim stops against the arch of the central crossing.
    for(const x of [p.walkway+.211,p.rail+.137]){
      for(let i=0;i<5;i++){
        const z=35.677+.967*i;
        box(s*x,-.678,z,.444,.521,.951,i%2?ash:silver,stone);
      }
    }
  }
}
