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
  const step=festival?.635:.703,w=festival?.464:.48,h=step*(festival?.914:.854);
  const base=festival?1.751:1.058,top=base+step*(rows-.39),pitch=festival?.377:.424;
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
      box(x,cap,z,1.697,.077,.122,ink,wood,a);
      for(const s of work.sides)put('filet',...at(s*.866,cap),.143,.139,.146,gilt,brass,a,PI/4);
    }
    for(const s of work.sides){
      const dx=s*pitch,p=at(dx,y);
      put(festival?'changleSealLight':'wineLight',...p,w,h,w,festival?0xffd894:j%2?0xf6bd72:0xc75231,5,a);
      if(j%2===1)work.halo(...p,w*4.3,0xf6973a);
    }
  }
  box(x,top,z,1.91,.122,.189,red,wood,a);
  for(const s of work.sides){
    beam(...at(s*.739,top),...at(s*1.092,top+.114),.115,gilt,brass);
    box(...at(s*pitch,(top+base-.5*step)/2),.037,top-base+.5*step,.035,gilt,brass,a);
  }
  work.near(x,z,d=>{
    for(const s of d.sides){
      const dx=s*pitch;
      d.put('finial',...at(s*1.068,top+.124),.118,.262,.118,gilt,brass);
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
      const [A,B,C]=ring(a,r+.273);
      const h=H-1.121;
      beam(X,H,Z,A,B,C,.051,copper,brass);
      beam(A,B,C,A,h,C,.016,gold,brass);
      for(const q of [.341,.512,.604])put('bead',A,B-q,C,.057,.095,.057,q===.512?jade:gold,brass);
      put('finial',A,h+.282,C,.171,.319,.171,gold,brass);
      put('bead',A,h,C,.289,.303,.289,0xffc552,5);
      work.near(A,C,d=>{
        for(let j=0;j<8;j++){
          const b=PI*j*.25;
          d.put('bead',A+.182*sin(b),h,C+.182*cos(b),.144,.241,.151,
            j%2?0x82bba1:0xffb339,103,b,0,-.69);
          d.put('bead',A+.242*sin(b),h-.056,C+.242*cos(b),.062,.092,.06,gold,brass);
          d.beam(A+.217*sin(b),h-.091,C+.217*cos(b),A,h-.165,C,.023,copper,brass);
        }
        d.put('bead',A,h-.237,C,.111,.188,.111,jade,brass);
      });
      work.halo(A,h,C,1.526,0xffbe39);
    }
    if(i%2===1)continue;
    const length=2.103+[.146,-.043,.266,.493][i/2];
    beam(X,H,Z,X,H-length,Z,.036,ink,wood);
    put('shaft',X,H-length*.588,Z,.079,length*.746,.079,copper,brass);
    put('collar',X,H-length-.032,Z,.133,.147,.133,jade,brass);
    put('wineTassel',X,H-length-.036,Z,.19,1.512,.19,0xc98131,42,a);
    work.near(X,Z,d=>{
      d.put('wineThreads',X,H-length-.036,Z,.19,1.512,.19,0xe4bd65,42,a);
      for(let j=0;j<3;j++){
        const h=H-.246-j*.59;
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
  const bird=new T.Shape();
  bird.moveTo(-.663,.156);
  bird.lineTo(-.399,.213);
  bird.bezierCurveTo(-.29,.39,-.075,.354,.034,.157);
  bird.bezierCurveTo(.227,-.09,.535,.132,.63,.294);
  bird.bezierCurveTo(.564,.088,.491,-.116,.201,-.167);
  bird.quadraticCurveTo(-.176,-.293,-.276,-.133);
  bird.lineTo(-.313,-.201);bird.lineTo(-.312,-.062);
  bird.lineTo(-.421,-.103);bird.lineTo(-.319,.04);
  bird.lineTo(-.379,.092);
  plate('Bluebird',bird,.119,.018);
  const wing=new T.Shape();
  wing.moveTo(-.042,-.024);
  wing.bezierCurveTo(.132,.191,.39,.237,.524,.492);
  wing.bezierCurveTo(.628,.271,.513,-.206,-.042,-.024);
  plate('WingInlay',wing,.067,.014);
  const lotus=new T.Shape();
  lotus.moveTo(0,0);lotus.bezierCurveTo(-.219,.206,-.127,.426,0,.553);
  lotus.bezierCurveTo(.18,.383,.224,.118,0,0);
  plate('CarvedLotus',lotus,.143,.018);
  const cloud=new T.Shape();
  cloud.moveTo(-.965,.03);
  cloud.bezierCurveTo(-.872,.046,-.799,.259,-.613,.16);
  cloud.bezierCurveTo(-.558,.461,-.337,.359,-.199,.399);
  cloud.bezierCurveTo(-.069,.419,.002,.674,.287,.519);
  cloud.bezierCurveTo(.397,.498,.448,.302,.446,.247);
  cloud.bezierCurveTo(.614,.317,.703,.174,.73,.117);
  cloud.quadraticCurveTo(.841,.096,.943,.194);
  cloud.bezierCurveTo(.752,-.145,.543,.05,.187,-.097);
  cloud.bezierCurveTo(-.098,-.261,-.203,-.259,-.444,-.069);
  cloud.bezierCurveTo(-.614,.051,-.757,-.146,-.965,.03);
  plate('Steam',cloud,.094,.012);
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
  const {put,beam,box,wood,brass,sides}=work;
  const {sin,cos,PI}=Math;
  const ink=0x361d28,jade=0x39564e,brassGold=0xd39f55;
  work.patch('changleDrumShade',64,28,(u,t)=>{
    const angle=-2*PI*u,r=.476+.029*sin(PI*t)**.33-.004*sin(8*angle)**2;
    return [r*sin(angle),t-.5,r*cos(angle),4+u,t];
  },false);
  const X=72.663,Z=85.814;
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
  // A smaller gold roundel sits in the steam of the food stall.
  const x=65.418,z=86.651,h=5.198,a=-1.093;
  const at=(u,y,v=0)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
  put('pole',x,h*.5,z,.105,h,.105,ink,wood);
  put('socket',x,.235,z,.473,.47,.473,jade,brass);
  for(const y of [.511,1.626,4.183,4.611])put('collar',x,y,z,.187,.072,.187,brassGold,brass);
  box(x,h+.331,z,1.231,.055,.09,brassGold,brass,a);
  for(const s of sides){
    const yaw=s===1?a:a+PI;
    put('changleSteam',...at(.036,h+.268,.074*s),.889,.694,.618,0xd5efff,103,yaw);
    put('changleSteam',...at(.031,h-.41,.061*s),.576,.314,.581,0x78b8ba,103,yaw,PI);
    put('milled',...at(0,h,.127*s),.933,.933,.852,brassGold,brass,yaw);
    put('petalDisc',...at(0,h,.142*s),.885,.885,1,0xffc369,104,yaw);
    work.near(x,z,d=>{
      for(const [U,Y,r] of [[-.455,.397,.091],[.14,.527,.134],[.467,.342,.079]]){
        const curl=t=>at(s*(U+r*(1.-.862*t)*sin(t*8.642)),h+Y+r*(1.-.862*t)*cos(t*8.642),s*.111);
        for(let j=0;j<15;j++)d.beam(...curl(j/15),...curl((j+1)/15),.015,jade,brass);
      }
      const bend=t=>at(s*(.46*sin(PI*t)),h-.883+.584*t,.049*s);
      for(let i=0;i<9;i++)d.beam(...bend(i/9),...bend((i+1)/9),.041,brassGold,brass);
    });
  }
}

function changleHornSign(work){
  const {put,beam,brass,wood,sides}=work;
  const {PI,sin,cos}=Math;
  const {frame}=breweryStock(work);
  const x=107.961,y=29.001,z=98.572,a=-1.747,k=1.426;
  const at=frame(x,z,a),bronze=0xcd8a3b,red=0x9c4527;
  const to=(u,h,b=0)=>at(u*k,y+h*k,b*k);
  put('changleAntlerSign',x,y,z,k,k,k,red,wood,a);
  for(const h of [-.532,.486]){
    beam(109.297,y+h*k,94.654,...to(-1.283,h),.208,0x252937,wood);
    beam(109.129,y+(h+.433)*k,94.648,...to(-1.415,h),.117,bronze,brass);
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

// A double-faced, scalloped light box projects over the rail. Its
// outline, binding, pins and the two scroll braces are solid geometry.
function changleStreetSign(work,x,z,a){
  const {sin,cos,PI}=Math;
  const {put,beam,wood,brass,sides}=work;
  const green=0x265351,gilt=0xcf9753,woodRed=0x702b28;
  const at=(u,y,v=0)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
  const h=6.163;
  const span=t=>1-.061*cos(6*t)+.177*Math.max(0,-cos(t))**37;
  const point=(t,r,b)=>[1.374*r*span(t)*sin(t),.721*r*span(t)*cos(t),b];
  work.patch('changleLanternTablet',72,6,(u,t)=>{
    const [r,b]=[[0,-.171],[.91,-.171],[1,-.132],[1.021,0],[1,.132],[.91,.171],[0,.171]][Math.round(t*6)];
    return [...point(2*PI*u,r,b),u,t];
  },false);
  const mast=-1.934;
  put('pole',...at(mast,h*.51),.149,h*1.02,.149,woodRed,wood);
  put('socket',...at(mast,.279),.614,.558,.614,0x5b4945,-2);
  put('finial',...at(mast,h+.364),.226,.54,.226,gilt,brass);
  for(const y of [.576,1.31,2.91,3.11,4.932,h+.073])
    put('collar',...at(mast,y),.217,.108,.219,gilt,brass);
  beam(...at(mast,h-.074),...at(-1.103,h-.074),.107,gilt,brass);
  put('changleLanternTablet',...at(0,h),1,1,1,0xe6ed96,91,a);
  put('changleLanternTablet',...at(0,h),1.143,1.007,.661,0x87c483,91,a);
  put('changleLanternTablet',...at(0,h),1.209,.986,.371,0x579783,91,a);
  work.halo(...at(0,h),6,0xf39a40);
  for(const s of sides)
    put('brocade',...at(0,h,s*.175),1.954,.971,1,0x653d2e,19,a+(s===1?0:PI));
  work.near(x,z,d=>{
    for(const s of sides){
      const rim=(i,k,v)=>{
        const [u,y,b]=point(PI*i/36,k,v*s);
        return at(u,y+h,b);
      };
      for(let j=0;j<72;j++){
        d.beam(...rim(j,.982,.138),...rim(j+1,.982,.138),.076,green,wood);
        d.beam(...rim(j,.911,.172),...rim(j+1,.911,.172),.037,gilt,brass);
        if(j%6===0)d.put('bead',...rim(j,.991,.177),.096,.095,.086,gilt,brass);
      }
      const curl=t=>at(mast+1.126*t,h-1.814+1.259*t-.363*sin(2*PI*t),s*.08);
      for(let j=0;j<16;j++)d.beam(...curl(j/16),...curl((j+1)/16),.076,green,wood);
      d.put('bead',...curl(.69),.143,.136,.166,gilt,brass);
      const yaw=s>0?a:a+PI;
      const high=h+1.197;
      const pos=(u,y,v)=>at(u*s,high+y,v*s);
      // A low-relief blue bird above seven overlapping lotus petals.
      d.put('changleBluebird',...pos(0,0,.052),1.072,1.063,.92,0x364c86,103,yaw);
      d.put('changleWingInlay',...pos(.004,.003,.132),1,1,1,0x9b3141,103,yaw);
      d.put('bead',...pos(-.249,.212,.126),.13,.13,.06,0xffdf72,103);
      d.put('bead',...pos(-.251,.213,.152),.066,.066,.045,0x241320,wood);
      for(let j=-3;j<=3;j++){
        const r=Math.abs(j);
        const X=j*.176;
        d.put('changleCarvedLotus',...pos(X,-.599+.044*r,.153+.036*(3-r)),
          1.211,.84,1,r%2?0xbd4148:0xe27763,103,yaw,-.411*j);
        const stem=-.584+.044*r,depth=.218+.036*(3-r);
        d.put('bead',...pos(X,stem+.036,depth),.081,.077,.057,gilt,brass);
        const tip=t=>pos(X+.301*t*sin(.411*j),stem+.316*t*cos(.411*j),depth);
        d.beam(...tip(.088),...tip(.953),.016,gilt,brass);
      }
      for(let i=0;i<2;i++){
        const arc=t=>pos(.112+t*.32,.017+.174*t*t+.061*i,.168);
        for(let j=0;j<9;j++)d.beam(...arc(j/9),...arc((j+1)/9),.017,gilt,brass);
      }
      d.put('wineTassel',...at(s*1.21,h-.271),.183,.718,.183,0xa33628,42,a);
      d.put('collar',...at(s*1.21,h-.292),.134,.162,.134,gilt,brass);
    }
    d.put('shaft',...at(0,h+.883),.096,.704,.096,gilt,brass);
  });
}
