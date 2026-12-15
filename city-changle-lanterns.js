// A flattened cylinder leaves a clear face for the two-sided seal.
// The second interval of u selects the seal in the shared lamp shader.
function changleSealLight(work){
  const profile=[[.283,-.5],[.358,-.474],[.427,-.397],[.492,-.261],
    [.512,-.12],[.517,.062],[.498,.22],[.451,.351],[.376,.447],[.279,.5]];
  work.patch('changleSealLight',32,profile.length-1,(u,t)=>{
    const [w,y]=profile[Math.round(t*(profile.length-1))];
    const a=-2*Math.PI*u,f=w*(.991+.009*Math.cos(16*a));
    return [f*Math.sin(a),y,.813*f*Math.cos(a),u+2,y+.5];
  },false);
}

function changleLampStand(work,x,z,a,rows,festival){
  const {put,box,beam,brass,wood}=work;
  const {sin,cos,PI}=Math;
  const ink=0x39232b,gilt=0xbe9452,red=0x772e2c;
  const [step,w,height,base,pitch]=festival?[.542,.369,.887,2.442,.301]:[.703,.48,.854,1.058,.424];
  const [crossbar,end,capWidth,root,tip,crest]=festival?
    [1.283,.647,1.274,.533,.681,.668]:[1.697,.866,1.91,.739,1.092,1.068];
  const h=step*height,top=base+step*(rows-.39);
  const at=(dx,y,dz=0)=>[x+dx*cos(a)+dz*sin(a),y,z-dx*sin(a)+dz*cos(a)];
  put('pole',x,.139,z,.82,.278,.82,0x5a4344,-2);
  put('socket',x,.361,z,.594,.296,.594,gilt,brass);
  put('pole',x,top*.5+.157,z,.16,top-.213,.16,ink,wood);
  for(const y of [.557,top-.093])put('collar',x,y,z,.308,.133,.308,gilt,brass);
  put('finial',x,top+.216,z,.255,.49,.255,gilt,brass);
  for(let j=0;j<rows;j++){
    const y=base+j*step;
    const cap=y+step*.5;
    if(j===rows-3){
      box(x,cap,z,crossbar,.077,.122,ink,wood,a);
      for(const s of work.sides)put('filet',...at(s*end,cap),.143,.139,.146,gilt,brass,a,PI/4);
    }
    for(const s of work.sides){
      const dx=s*pitch,p=at(dx,y);
      put(festival?'changleSealLight':'wineLight',...p,w,h,w,festival?0xffd894:j%2?0xf6bd72:0xc75231,5,a);
      if(j%2===1)work.halo(...p,w*4.3,0xf6973a);
    }
  }
  box(x,top,z,capWidth,.122,.189,red,wood,a);
  for(const s of work.sides){
    beam(...at(s*root,top),...at(s*tip,top+.114),.115,gilt,brass);
    box(...at(s*pitch,(top+base-.5*step)/2),.037,top-base+.5*step,.035,gilt,brass,a);
  }
  work.near(x,z,d=>{
    for(const s of d.sides){
      const dx=s*pitch;
      d.put('finial',...at(s*crest,top+.124),.118,.262,.118,gilt,brass);
      d.beam(...at(0,base-.672),...at(dx,base-.367),.062,gilt,brass);
      d.put('finial',...at(dx,base-.465),.114,.231,.114,gilt,brass,a,PI);
      for(let j=0;j<rows;j++){
        for(const b of d.sides)
          d.put('pole',...at(dx,base+j*step+b*.491*h),w*.651,h*.095,w*.651,ink,wood);
      }
    }
  });
}

// The sculpture's shaft ends at the centre of the tilted wheel.
// The silk, cords and weights still fall vertically.
function changleProcessionalCanopy(work,x,z,y){
  const {put,beam,wood,brass,sides}=work;
  const {sin,cos,PI}=Math;
  const copper=0xb67737,gold=0xdbad5b,jade=0x294841,ink=0x43222b;
  const yaw=-1.178,tilt=.589,r=1.599;
  const ring=(a,radius,h=0)=>{
    const u=sin(a)*radius,v=cos(a)*radius;
    const along=v*cos(tilt)+h*sin(tilt);
    return [x+u*cos(yaw)+sin(yaw)*along,y+h*cos(tilt)-v*sin(tilt),
      z-u*sin(yaw)+cos(yaw)*along];
  };
  const hub=h=>ring(0,0,h);
  put('changlePaper',...hub(.482),2*r,.482,2*r,0x405837,89,yaw,0,tilt);
  put('finial',...hub(.649),.273,.514,.273,gold,brass,yaw,0,tilt);
  beam(...hub(-.272),...hub(.55),.112,ink,wood);
  for(const [h,d,w,c] of [[.036,3.176,.076,ink],[.079,3.237,.024,gold],
    [-.019,3.227,.043,copper],[-.119,.694,.093,jade],[-.189,.638,.064,gold]])
    put('shaft',...hub(h),d,w,d,c,brass,yaw,0,tilt);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    beam(...hub(.437),...ring(a,r,.053),.034,copper,wood);
    if(i%3===0)beam(...hub(-.183),...ring(a,r,-.008),.049,gold,brass);
    else put('bead',...ring(a,r+.025,.036),.066,.108,.072,gold,brass);
  }
  // Cut the hanging panels with a scalloped lower hem. The folds start
  // at the clips and fan out as the fabric falls away from the wheel.
  const depth=1.838;
  work.patch('changleFringe',160,22,(u,t)=>{
    const a=(u-.03125)*2*PI;
    const bow=sin(4*PI*u)**2;
    const crease=.072*cos(8*PI*u)*(1.+.74*sin(t*PI))+.062*sin(28*PI*u+.51*t)+.025*sin(64*PI*u+.87*t);
    const [X,H,Z]=ring(a,r+.008);
    const rear=Math.max(0,-cos(a-.41));
    const opening=.188*Math.max(0,cos(a-.402))**6;
    const length=depth*(.372+.506*bow**.53+.322*rear+.068*sin(3*a-.31)-opening);
    const spread=.078*t+(.067+.965*t)*crease-.062*sin(PI*t);
    return [(X-x+sin(a+yaw)*spread-.111*t*t)/(2*r),(H-y-.028-length*t)/depth,
      (Z-z+cos(a+yaw)*spread+.04*sin(t*4.39+a)*t)/(2*r),u,t];
  });
  put('changleFringe',x,y,z,2*r,depth,2*r,0x71861e,90);
  // The longer lining is attached behind the spreader. The front is
  // cut away so the shaft remains visible above the raised knuckles.
  work.patch('changleLining',80,14,(u,t)=>{
    const a=1.476+3.943*u;
    const [X,H,Z]=ring(a,r*.764);
    const ruffle=.052*t*sin(12*a-.65*t);
    const hang=.356+2.246*sin(PI*u)**.61;
    return [(X-x+sin(a+yaw)*ruffle)/(2*r),(H-y-.019-t*hang)/depth,
      (Z-z+cos(a+yaw)*ruffle)/(2*r),.504+.535*u,t];
  });
  put('changleLining',x,y,z,2*r,depth,2*r,0x494e20,90);
  put('hoop',...hub(-.034),r*1.53,r*1.53,.934,ink,wood,yaw,0,tilt+PI*.5);
  // A diffused source in the bowl lights the lower, forward-facing folds.
  put('wineLight',x,y-.812,z,.873,1.076,.877,0xffbd35,5);
  put('collar',x,y-1.37,z,.563,.096,.561,copper,brass);
  beam(...hub(-.166),x,y-.358,z,.091,ink,wood);
  work.halo(x,y-1.036,z,4.76,0xffbe39);
  for(let i=0;i<8;i++){
    const a=i*PI/4-PI/16;
    const [X,H,Z]=ring(a,r+.198);
    beam(...ring(a,r-.08),X,H,Z,.064,gold,brass);
    put('bead',X,H,Z,.162,.204,.173,copper,brass);
    if(i===1){
      // A separate glass peony hangs in front of the silk panel. The
      // metal cup and its wire share the same anchor as the other drops.
      const [A,B,C]=ring(a+.047,r+.273);
      const h=H-1.211;
      beam(X,H,Z,A,B,C,.051,copper,brass);
      beam(A,B,C,A,h,C,.016,gold,brass);
      for(const q of [.341,.512,.604])put('bead',A,B-q,C,.057,.095,.057,q===.512?jade:gold,brass);
      put('finial',A,h+.282,C,.171,.319,.171,gold,brass);
      put('bead',A,h,C,.317,.342,.317,0xffc552,5);
      work.near(A,C,d=>{
        // The two staggered whorls turn out from the same bronze cup.
        for(let j=0;j<10;j++){
          const b=PI*j*.2,s=sin(b),c=cos(b);
          d.put('lotusBlade',A+.074*s,h-.161,C+.074*c,.142,.215,.239,
            j%3?0x88c795:0xecd051,103,b,0,.26);
          d.put('lotusBlade',A+.092*s,h-.129,C+.092*c,.132,.273,.087,
            0xffbb33,103,b+PI*.1,0,.129);
          d.put('bead',A+.225*s,h-.076,C+.225*c,.056,.082,.052,gold,brass);
          d.beam(A+.219*s,h-.084,C+.219*c,A,h-.174,C,.021,copper,brass);
        }
        d.put('collar',A,h-.165,C,.216,.057,.216,gold,brass);
        d.put('bead',A,h-.237,C,.111,.188,.111,jade,brass);
      });
      work.halo(A,h,C,1.526,0xffbe39);
    }
    if(i%2===1)continue;
    // Clear the lamp-house roof on the west and the separate wish
    // light to the east. The longer rear pair falls behind the carving.
    const [length,silk]=[[1.677,1.252],[1.413,.792],[2.369,1.512],[2.227,1.316]][i/2];
    beam(X,H,Z,X,H-length,Z,.036,ink,wood);
    put('shaft',X,H-length*.588,Z,.079,length*.746,.079,copper,brass);
    put('collar',X,H-length-.032,Z,.133,.147,.133,jade,brass);
    put('wineTassel',X,H-length-.036,Z,.19,silk,.19,0xc98131,42,a);
    work.near(X,Z,d=>{
      d.put('wineThreads',X,H-length-.036,Z,.19,silk,.19,0xe4bd65,42,a);
      for(let j=0;j<3;j++){
        const h=H-length*(.136+j*.285);
        d.put('bead',X,h,Z,.099,.163,.099,j===0?jade:gold,brass);
        for(const q of sides)d.put('collar',X,h+.09*q,Z,.095,.036,.095,gold,brass);
      }
    });
  }

}

// Gilded reliefs are visible from both directions along the street.
// Give their edges the same bevels and distant profiles as the drum casts.
function changleSignForms(T,geo){
  const plate=(id,shape,d,r)=>hongluPlate(T,geo,'changle'+id,shape,d,r);
  changlePanelForms(T,geo);
  // A horned creature curls around the upper shop's brass roundel.
  const hart=new T.Shape();
  hart.moveTo(-2.141,.685);
  hart.bezierCurveTo(-2.57,1.476,-1.983,1.786,-1.346,1.346);
  hart.bezierCurveTo(-.811,2.22,.878,2.078,1.056,1.467);
  hart.quadraticCurveTo(1.272,1.111,1.757,1.133);
  hart.lineTo(1.623,.497);
  hart.bezierCurveTo(1.353,.201,1.007,.438,.792,.586);
  hart.bezierCurveTo(1.692,-.218,1.147,-.706,1.248,-.873);
  hart.bezierCurveTo(1.639,-.733,1.85,-.417,1.919,.103);
  hart.quadraticCurveTo(2.208,-.751,1.385,-.989);
  hart.bezierCurveTo(1.702,-1.207,1.593,-1.345,1.934,-1.089);
  hart.bezierCurveTo(2.534,-1.041,2.089,-1.589,1.737,-1.524);
  hart.bezierCurveTo(1.299,-1.403,1.064,-1.106,.373,-1.523);
  hart.quadraticCurveTo(-.207,-1.91,-.883,-1.532);
  hart.bezierCurveTo(-1.622,-1.036,-1.551,-1.62,-1.881,-1.449);
  hart.bezierCurveTo(-2.162,-1.171,-1.575,-1.063,-1.526,-.931);
  hart.bezierCurveTo(-2.098,-.92,-2.212,-.069,-1.721,.338);
  hart.lineTo(-1.333,.247);
  hart.bezierCurveTo(-1.45,1.005,-2.241,1.294,-2.141,.685);
  plate('AntlerSign',hart,.245,.031);
}

// A drum lantern, closed by two turned end plates and stitched onto
// slender uprights. The ink wraps the cylinder, with a seam at the rear.
function changleDrumLantern(work,x,y,z,w,h,a){
  const {put,beam,wood,brass,sides}=work;
  put('changleDrumShade',x,y,z,w,h,w,0xffce7d,5,a);
  for(const s of sides){
    const H=y+h*.495*s;
    put('shaft',x,H,z,w*.992,h*.039,w*.992,0x40202a,wood);
    put('shaft',x,H+s*h*.017,z,w*1.019,h*.013,w*1.019,0xcea155,brass);
    put('shaft',x,H+s*h*.036,z,w*.72,h*.027,w*.72,0x365047,wood);
  }
  for(let i=0;i<8;i++){
    const t=a+Math.PI*i/4,X=x+.493*w*Math.sin(t),Z=z+.493*w*Math.cos(t);
    beam(X,y-h*.469,Z,X,y+h*.469,Z,w*.009,0xc08a48,brass);
    if(i%2===1){
      put('wineTassel',X,y-h*.511,Z,w*.048,h*.155,w*.048,0xa93523,42,t);
      put('collar',X,y-h*.492,Z,w*.037,h*.054,w*.037,0xd7aa5e,brass);
    }
  }
  work.halo(x,y,z,w*5.527,0xff9e40);
}

function changleLanternSigns(work){
  const {put,beam,wood,brass}=work;
  const {sin,cos,PI}=Math;
  const ink=0x361d28,jade=0x39564e,brassGold=0xd39f55;
  work.patch('changleDrumShade',64,28,(u,t)=>{
    const angle=-2*PI*u,r=.476+.029*sin(PI*t)**.33-.004*sin(8*angle)**2;
    return [r*sin(angle),t-.5,r*cos(angle),4+u,t];
  },false);
  const X=71.779,Z=85.42;
  put('pole',X,2.332,Z,.213,4.664,.213,ink,wood);
  put('socket',X,.309,Z,.647,.618,.647,jade,brass);
  put('finial',X,7.284,Z,.244,.406,.244,brassGold,brass);
  changleDrumLantern(work,X,5.868,Z,1.715,2.43,-1.152);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    beam(X,4.044,Z,X+.582*sin(a),4.547,Z+.582*cos(a),.094,brassGold,brass);
    put('lotusBlade',X+sin(a)*.184,4.297,Z+cos(a)*.184,.343,.612,.238,0x7e382a,brass,a,0,.483);
  }
  for(const h of [.648,.795,3.913,4.042])put('collar',X,h,Z,.366,.096,.366,brassGold,brass);
}

function changleHornSign(work){
  const {put,beam,brass,wood,sides}=work;
  const {PI,sin,cos}=Math;
  const {frame}=breweryStock(work);
  const x=-3.305,y=25.18,z=-.49,a=-1.624,k=1.354;
  const at=frame(x,z,a),bronze=0xcd8a3b,red=0x9c4527;
  const to=(u,h,b=0)=>at(u*k,y+h*k,b*k);
  put('changleAntlerSign',x,y,z,k,k,k,red,wood,a);
  for(const h of [-.532,.486]){
    beam(-1.969,y+h*k,-4.507,...to(-1.283,h),.208,0x252937,wood);
    beam(-2.137,y+(h+.433)*k,-4.513,...to(-1.415,h),.117,bronze,brass);
  }
  for(const s of sides){
    const yaw=s>0?a:a+PI;
    put('milled',...to(0,0,.149*s),2.754,2.754,2.3,bronze,brass,yaw);
    put('milled',...to(0,0,.138*s),3.056,3.056,2.4,0x77351e,brass,yaw);
    put('petalDisc',...to(0,0,.168*s),2.674,2.674,1,0xffde89,105,yaw,-s*.269);
    put('bead',...to(.531,1.349,.146*s),.308,.271,.123,0xffd07b,103);
    put('bead',...to(.578,1.384,.19*s),.117,.139,.084,0x472b2b,wood);
    for(const sign of sides)
      put('bead',...to(-.567+sign*.183,1.344,.164*s),.122,.126,.115,bronze,brass);
    const curve=(fn,w)=>{
      for(let i=0;i<13;i++)beam(...fn(i/13),...fn((i+1)/13),w,bronze,brass);
    };
    curve(t=>to(.229+.646*t,1.119-.136*sin(PI*t),s*.148),.069);
    curve(t=>to(-1.29+2.647*t,-1.166-.429*sin(PI*t),s*.138),.068);
    curve(t=>to(.423+1.037*t,(1.-t)*1.805+1.097*t+.097*sin(2*PI*t),s*.121),.061);
    for(const i of [-1,0,1]){
      const root=[-.92+.221*i,1.522+.145*i];
      const stalk=t=>to(root[0]-.282*sin(t*PI)+.112*t,
        root[1]+(1.165+.227*cos(i*2.4))*t,.089*s);
      for(let j=0;j<8;j++)beam(...stalk(j/8),...stalk((j+1)/8),.171,bronze,brass);
      put('bead',...stalk(1),.262,.363,.211,red,wood,a,.37);
    }
  }
}

// Ironwork starts at the cap on each roof. Face and back share a
// spindle but retain separate cheeks. The last bend enters the rebate.
function changleSignMount(work,x,y,z,a,h){
  const {put,beam,brass,wood}=work;
  const {frame}=breweryStock(work),at=frame(x,z,a);
  const ink=0x3c2429,brassLeaf=0xb07d39,green=0x1e4445;
  const base=(u,d,r)=>{
    const point=at(u,y,0);
    put('shaft',...point,r*2.19,.148,r*2.19,green,brass);
    put('pole',...at(u,(y+d)*.5),r,d-y,r,ink,wood);
    for(const t of [y+.081,d-.057])put('collar',...at(u,t),r*1.443,.087,r*1.443,brassLeaf,brass);
  };
  const curl=(points,v,r,c)=>{
    const path=new work.T.CatmullRomCurve3(points.map(([u,d])=>new work.T.Vector3(...at(u,h+d,v))));
    const knots=path.getPoints((points.length-1)*5);
    for(let j=1;j<knots.length;j++)beam(...knots[j-1].toArray(),...knots[j].toArray(),r,c,brass);
  };
  return {at,base,curl};
}

function changleStreetSign(work,x,y,z){
  const {put,beam,brass}=work;
  const a=-1.27,h=6.512,back=.492;
  const X=x+Math.cos(a)*back,Z=z-Math.sin(a)*back;
  const {at,base,curl}=changleSignMount(work,X,y,Z,a,h);
  base(-back,y+.343,.23);
  put('changleLotusSign',X,h,Z,2.836,2.874,2.114,0xb7cc8b,104,a);
  for(let i=0;i<3;i++){
    const k=.235*i;
    curl([[-back,y+.195-h],[-1.304,-1.457-.046*i],[-1.817,-1.257-.045*i],
      [-1.224+k,-1.221-.066*i],[-1.076+k,-.826],[-1.34+k,-.409-.067*i]],
      .022*(i-1),.065,i%2?0x74402b:0x482427);
  }
  // The splayed tie below the pointed end lands on the same crown.
  for(const s of [-1,1]){
    curl([[-back,y+.095-h],[-.445,-1.614],[.001,-1.248],[.542,-.91]],s*.043,.054,0x492529);
    put('bead',...at(.542,h-.911,s*.048),.126,.126,.124,0xb68c4d,brass);
  }
  // Both cheeks close over one tenon inside the thin edge of the sign.
  beam(...at(.542,h-.913),...at(.542,h-.501),.078,0x62362b,brass);
  work.halo(X,h,Z,5.893,0xf89e4c);
}

// A projecting beam and two raking ties carry the cloud sign beyond
// the eave. Both ties start on the front frame, below the tile skirt.
function changleFoodSign(work,x,y,z,wall,over){
  const {put,box,beam,brass,wood}=work;
  const h=5.212,a=-1.257,face=z+wall+over+.197;
  const {at,base,curl}=changleSignMount(work,x,y,face,a,h);
  const rear=z-.116,reach=face+.127-rear;
  box(x,y+.006,rear+.5*reach,.138,.114,reach,0x4c2528,wood);
  box(x,y+.067,rear+.5*reach,.157,.029,reach+.098,0xa67438,brass);
  for(const s of [-1,1]){
    beam(x+s*.49,2.897,z+wall+.088,x+s*.31,3.137,z+wall+over+.089,.084,0x653027,wood);
    beam(x+s*.31,3.137,z+wall+over+.089,x,y+.014,face-.045,.084,0x653027,wood);
    put('bead',x+s*.31,3.135,z+wall+over+.088,.123,.121,.119,0xab8044,brass);
  }
  put('changleCloudSign',x,h,face,1.508,1.644,1.118,0xeac061,104,a);
  base(0,h-.326,.083);
  for(const s of [-1,1]){
    curl([[0,y+.172-h],[s*.284,-.884],[s*.49,-.697],[s*.374,-.535],
      [s*.284,-.596],[s*.338,-.674]],0,.037,0x70402c);
    const X=at(.417*s,h-.784);
    beam(...X,...at(.241*s,h-.267),.036,0xa36938,brass);
    put('bead',...X,.075,.081,.071,0xcf9448,brass);
  }
  work.halo(x,h,face,2.861,0xffc74d);
}
