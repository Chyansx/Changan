// The fixtures in the gate and the stair use the same spun copper caps.
// The stem above a lamp belongs to the bracket or truss that carries it.
function passageLantern(work,x,y,z,w,paper,metal,glow=0xff872f){
  const {put,brass}=work;
  put('pole',x,y,z,w,1.34*w,w,paper,5);
  for(const s of work.sides){
    put('pole',x,y+s*.674*w,z,1.109*w,.113*w,1.109*w,metal,brass);
    put('pole',x,y+s*.764*w,z,.714*w,.109*w,.714*w,metal,brass);
    for(const k of work.sides)
      work.box(x+.349*s*w,y,z+.349*k*w,.042*w,1.359*w,.042*w,metal,brass);
  }
  put('bead',x,y-.883*w,z,.192*w,.251*w,.192*w,metal,brass);
  work.halo(x,y,z,4.534*w,glow);
}

// The south face of 太极宫 continues the stone, cinnabar and bronze of
// taijiBridge. Keep the raised causeway and its original roof in place.
function buildCityPassages(work,plan=citySites){
  const {put,box,level,beam,sides,wood,stone,brass,plaster}=work;
  const {red,pine,ink,oxide,umber,leaf,brass:bronze,ochre,ivory,patina,paper}=taijiPaint;
  const {x,y,z,door}=plan.byId.get('taiji');
  const gate=z+taijiCourt.bridge.gate,top=y+door[1],gap=door[3];
  const foot=gate+9.06,crest=gate+5,throat=z+door[2]-.14;
  const front=gate+3.249,back=gate-.519,depth=front-back;
  const count=taijiCourt.bridge.count,run=(foot-crest)/count,rise=top/count;
  const granite=0x847e7e,dressed=0xaaa399,mahogany=0x472126;
  // The stone apron stops short of the crossing. Continue the brass
  // threads from taijiSurfaces across the raised timber threshold.
  for(let j=0;j<count;j++){
    const h=rise*(j+1),v=foot-run*(j+.5);
    level(x,-.06,v,2*gap+.237,h+.06,run+.002,j%3?granite:0x8f8884,stone);
    box(x,h-.033,v+run*.42,2*gap+.226,.067,run*.207,dressed,stone);
    for(const s of sides)box(x+s*(gap-.79),h+.002,v,.062,.013,run-.009,ochre,brass);
  }
  level(x,top-.326,(crest+throat)*.5,2*gap+.031,.338,crest-throat+.019,mahogany,wood);
  for(const v of [crest-.086,front+.171,back-.173])
    box(x,top+.014,v,2*gap-.19,.024,.118,ochre,brass);
  for(const s of sides){
    for(const [u,w] of [[.61,.034],[.86,.069],[1.97,.032],[2.171,.061],[2.837,.088]])
      box(x+s*u,top+.014,(crest+throat)/2,w,.009,crest-throat,0xb47a44,brass);
    const X=x+s*(gap-.118);
    const at=(t,h)=>[X,t*top+h,foot-t*(foot-crest)];
    for(const [h,width,c,m] of [[.135,.626,pine,stone],[.554,.36,0x52646a,stone],
      [.762,.37,0x52646a,stone],[1.019,.485,dressed,stone],[1.133,.187,ivory,stone]])
      beam(...at(0,h),...at(1,h),width,c,m);
    for(let j=0;j<=4;j++){
      const t=j/4;
      box(...at(t,.543),.564,1.491,.486,pine,stone);
      box(...at(t,1.224),.673,.209,.617,dressed,stone);
      put('pole',...at(t,1.376),.446,.118,.446,bronze,brass);
      put('bead',...at(t,1.555),.374,.407,.374,leaf,brass);
    }
    box(X,top+.518,(crest+front)*.5,.572,1.037,crest-front+.054,pine,stone);
    box(X,top+1.099,(crest+front)*.5,.646,.151,crest-front+.117,dressed,stone);
    // The oak reveal covers the cut end grain of each original leaf.
    const u=x+s*gap;
    box(u,top+3.784,(front+back)*.5,.253,7.573,depth+.136,mahogany,wood);
    for(let i=0;i<6;i++){
      const v=front-(i+.5)*depth/6;
      box(u-s*.132,top+3.773,v,.064,7.498,depth/6-.036,i%2?oxide:0x592327,wood);
      for(let j=0;j<4;j++)put('bead',u-s*.19,top+1.149+j*1.835,v,.088,.116,.116,ochre,brass);
    }
    for(const v of [front+.066,back-.071]){
      box(u,top+3.752,v,.316,7.508,.289,umber,wood);
      box(u-s*.131,top+3.795,v,.084,7.469,.334,leaf,brass);
      box(u,top+.43,v,.473,.865,.448,bronze,brass);
    }
    for(let j=0;j<4;j++)box(u-s*.135,top+1.149+j*1.835,(front+back)*.5,
      .084,.172,depth-.102,bronze,brass);
  }
  box(x,top+7.638,(front+back)*.5,2*gap+.521,.439,depth+.469,mahogany,wood);
  for(const f of [.104,.5,.896]){
    const v=back+f*depth;
    box(x,top+7.316,v,2*gap,.283,.268,umber,wood);
    box(x,top+7.167,v,2*gap,.04,.154,bronze,brass);
  }
  // Door panels, bosses and trussed eaves are also visible from the street.
  // The open centre is framed vertically all the way up to the cross beam.
  for(const s of sides){
    const wing=x+s*9.952;
    box(wing,top+3.92,front+.067,5.42,7.88,.226,0xb99e82,plaster);
    box(wing,top+.681,front+.179,5.542,1.361,.357,0x645854,stone);
    for(const [t,d,c,m] of [[.23,2.58,umber,wood],[.299,2.34,leaf,brass],[.359,2.168,pine,wood]])
      box(wing,top+4.145,front+t,d,d,.112,c,m,0,Math.PI/4);
    const panel=x+s*5.272;
    box(panel,top+3.79,front+.084,3.32,7.59,.258,oxide,wood);
    for(let i=-2;i<=2;i++)
      box(panel+i*.624,top+3.79,front+.231,.592,7.562,.112,i%2?red:oxide,wood);
    for(let j=0;j<4;j++){
      const h=top+1.14+j*1.854;
      box(panel,h,front+.298,3.18,.193,.112,umber,wood);
      for(let k=-1;k<=1;k++)put('bead',panel+.897*k,h,front+.388,.174,.177,.112,ochre,brass);
    }
    for(const X of [panel,wing]){
      const h=top+(X===wing?4.145:2.427),v=front+(X===wing?.449:.381);
      for(const [r,d,c] of [[1.612,0,bronze],[1.439,.071,ink],[.944,.113,patina],[.436,.19,ochre]])
        put('pole',X,h,v+d,r,.12,r,c,brass,0,0,Math.PI/2);
      put('hoop',X,h,v+.169,1.391,1.391,1.741,leaf,brass);
      for(let j=0;j<16;j++){
        const a=Math.PI*j/8;
        put('bead',X+.579*Math.sin(a),h+.579*Math.cos(a),v+.148,.068,.078,.088,leaf,brass);
      }
      if(X===panel)put('hoop',X,h-.441,v+.261,.847,.946,2.98,leaf,brass);
    }
    for(const dx of [7.136,12.737]){
      const X=x+s*dx,v=front+.392;
      put('pole',X,top+4.296,v,1.058,8.591,1.058,red,wood);
      for(const [h,w,H,c,m] of [[.25,1.72,.505,ink,stone],[.583,1.619,.18,bronze,brass],
        [.767,1.285,.264,umber,wood],[.945,1.216,.111,leaf,brass],[7.413,1.264,.191,bronze,brass]])
        put('pole',X,top+h,v,w,H,w,c,m);
      for(let j=0;j<3;j++){
        const h=top+7.706+j*.344;
        box(X,h,v+.279*j,1.95+j*.689,.312,.676+j*.428,j===1?patina:oxide,wood);
        for(const k of sides)box(X+k*(.76+j*.32),h+.112,v+.463+j*.472,.32,.309,.749,ochre,brass);
      }
      const drop=dx>10?1.09:.867;
      box(X,top+7.785,v+1.244,.243,.247,2.739,umber,wood);
      box(X,top+7.261,v+2.519,.063,.977,.063,bronze,brass);
      passageLantern(work,X,top+6.137,v+2.519,drop,paper,bronze);
    }
    // A low pair of watch platforms flanks the wider central roof. Each
    // lantern bay is carried by four posts on a coursed stone base.
    const X=x+s*17.569,v=gate+1.423;
    level(X,-.13,v,5.552,4.628,6.379,pine,stone);
    for(const [h,w,H,c,m] of [[.278,5.831,.564,ink,stone],[1.153,5.627,.236,granite,stone],
      [3.926,5.713,.379,granite,stone],[4.351,5.923,.383,dressed,stone],[4.593,5.76,.15,bronze,brass]])
      box(X,h,v,w,H,w+.932,c,m);
    box(X,6.083,v,3.709,3.253,4.16,oxide,wood);
    box(X,6.129,v,3.767,1.725,4.219,0xffbc6e,2);
    for(const k of sides)for(let j=-1;j<=1;j++){
      put('pole',X+j*2.128,6.139,v+k*2.46,.411,3.33,.411,red,wood);
      put('pole',X+j*2.128,4.857,v+k*2.46,.585,.428,.585,bronze,brass);
      box(X+j*2.128,7.654,v+k*2.636,1.304,.229,1.089,patina,wood);
    }
    for(const [h,w,c] of [[7.952,5.69,umber],[8.169,5.997,ochre],[8.328,6.383,oxide]])
      box(X,h,v,w,.208,w+.25,c,wood);
    put('roof',X,8.419,v,7.352,1.827,7.273,0x2d3e4a,3);
    box(X,10.259,v,4.736,.189,.237,bronze,brass);
    for(const k of sides){
      beam(X+k*2.241,10.243,v,X+k*2.591,10.664,v,.219,ochre,brass);
      put('bead',X+k*2.665,10.689,v,.344,.382,.382,leaf,brass);
    }
  }
  for(const [h,v,w,H,c,m] of [[7.69,.543,26.809,.308,umber,wood],[7.928,.714,27.63,.174,leaf,brass],
    [8.147,.961,27.977,.321,patina,wood],[8.393,1.267,28.33,.194,oxide,wood]])
    box(x,top+h,front+v,w,H,.732,c,m);
  for(const s of sides){
    const X=x+s*2.862;
    box(X,top+7.127,front+1.156,.075,1.256,.075,bronze,brass);
    passageLantern(work,X,top+6.001,front+1.156,.742,paper,bronze);
    beam(x+s*3.384,top+6.451,front+.318,x+s*2.336,top+7.578,front+.318,.274,patina,wood);
  }
  box(x,top+7.659,front+1.323,3.954,1.364,.213,bronze,brass);
  box(x,top+7.652,front+1.456,3.767,1.179,.128,ink,wood);
  for(let j=-1;j<=1;j++){
    const X=x+j*1.116,h=top+7.652,v=front+1.551;
    box(X,h,v,.667,.667,.074,ochre,brass,0,Math.PI/4);
    box(X,h,v+.056,.525,.525,.084,patina,brass,0,Math.PI/4);
    put('bead',X,h,v+.141,.286,.291,.153,leaf,brass);
  }
}

// Under the eastern wall of the west market, the city retains its original
// gate masonry. The first flight passes *below* the wall and the other end
// of the stair runs through the outer rock and into the back of the shops.
function buildCityTunnel(work,plan=citySites){
  const {put,box,beam,level,wood,stone,brass,sides}=work;
  const {slate,soot,teak,wood:oak,red,ebony,patina,green,gold,copper,light,brass:bronze}=guishiPaint;
  const {x,y,z,door,tunnel}=plan.byId.get('guishi');
  const [,lip,,start]=plan.shaft,end=z+tunnel.start,exit=z+door[2]-.068;
  const mouth=door[3],span=tunnel.width,rail=mouth-.315;
  const flights=15,count=16,drop=-y/flights,rise=drop/count;
  const rest=1.067,wide=1.502;
  // A longer landing at every third arch makes room for a pair of lamps.
  const run=(start-end-4*wide-10*rest)/(count*flights),length=run*count;
  const ash=0x534a4b,basalt=0x34323c,grey=0x655857,underside=0x282432;
  const tints=[0x76635a,0x6c5a52,0x655652,0x5f5150,0x5b4e4c];
  // A full stone shell behind each course also closes the corner between
  // the inclined ceiling and the horizontal soffit over the next landing.
  function walls(a,b,base,top){
    for(const s of sides){
      const u=x+s*(span+mouth)/2;
      level(u,base,(a+b)/2,span-mouth+.036,top-base,a-b+.026,basalt,stone);
    }
  }
  function ramp(u,a,A,b,B,width,thick,c,m){
    const tilt=-Math.atan2(A-B,a-b);
    box(u,(A+B)/2,(a+b)/2,width,thick,Math.hypot(a-b,A-B)+.061,c,m,0,0,tilt);
  }
  function grips(a,A,b,B){
    for(const s of sides){
      const u=x+s*rail;
      for(const [h,w,c,m] of [[.087,.226,slate,stone],[.672,.061,oak,wood],
        [.934,.116,ebony,wood],[1.012,.048,bronze,brass]])
        ramp(u,a,A+h,b,B+h,w,w,c,m);
      const n=Math.ceil((a-b)/1.12);
      for(let j=0;j<n;j++){
        const f=j/n,v=a+(b-a)*f,h=A+(B-A)*f;
        box(u,h+.428,v,.123,1.275,.137,j?oak:teak,wood);
        if(!j)put('pole',u,h+1.047,v,.208,.116,.209,bronze,brass);
      }
    }
  }
  // The arch is a ring of dressed voussoirs. The timber lining, bronze
  // imposts and the short diagonals leave the centre of the passage open.
  function arch(v,h,large,depth=.44){
    const r=2.113,e=large?1.529:1.359,spring=h+2.159;
    for(const s of sides){
      const u=x+r*s;
      box(u,h+1.067,v,.398,2.205,depth,large?red:ebony,wood);
      for(const [H,w,t,c,m] of [[.327,.53,.764,ash,stone],[.689,.474,.083,copper,brass],
        [2.077,.583,.177,patina,wood],[2.191,.677,.092,bronze,brass]])
        box(u,h+H,v,w,t,depth+.172,c,m);
      beam(u,h+1.638,v,x+s*1.521,h+3.017,v,.157,oak,wood);
    }
    const n=11;
    for(let j=0;j<n;j++){
      const a=j*Math.PI/n,b=(j+1)*Math.PI/n;
      const u=r*Math.cos(a),U=r*Math.cos(b),H=e*Math.sin(a),K=e*Math.sin(b);
      const w=Math.hypot(U-u,K-H),tilt=Math.atan2(K-H,U-u);
      const key=j===(n-1)/2;
      box(x+(u+U)/2,spring+(H+K)/2,v,w+.057,key?.385:.302,depth+.036,
        key?bronze:j%2?slate:ash,key?brass:stone,0,tilt);
      box(x+(u+U)*.472,spring+(H+K)*.459,v,w+.021,.087,depth+.142,
        large?copper:oak,large?brass:wood,0,tilt);
    }
    if(large)put('pole',x,spring+e,v,.383,depth+.158,.383,patina,brass,0,0,Math.PI/2);
  }
  function bracket(s,h,v,cool=false){
    const u=x+s*1.514,t=v+.479;
    box(x+s*1.829,h+3.083,t,.897,.127,.154,teak,wood);
    beam(x+s*2.159,h+2.572,t,u,h+3.014,t,.108,bronze,brass);
    box(u,h+2.979,t,.049,.231,.051,copper,brass);
    passageLantern(work,u,h+2.452,t,.527,cool?0x72d1ba:light,copper,cool?0x3e9e98:0xe87529);
  }
  // A projecting market hood shelters both the opening through the street
  // and the old wall cap behind it. It stays clear of the through road.
  const porch=start-1.991,face=start-.417;
  walls(start,lip,-drop-.83,.45);
  level(x,-.43,start+.189,span*2,.462,.384,grey,stone);
  arch(face,0,true,.758);
  for(const s of sides){
    const u=x+s*(span+.308);
    level(u,-.143,porch,1.11,3.846,4.013,slate,stone);
    for(const v of [face,porch-1.378]){
      put('pole',u,1.999,v,.578,4.317,.578,red,wood);
      for(const [h,w,H,c,m] of [[.267,.792,.539,ash,stone],[.624,.708,.18,bronze,brass],
        [3.381,.736,.171,patina,wood],[3.598,.891,.236,copper,brass]])
        put('pole',u,h,v,w,H,w,c,m);
      box(u,3.795,v,1.396,.239,1.041,green,wood);
    }
    for(const [h,H,c,m] of [[.169,.387,basalt,stone],[.569,.173,ash,stone],
      [2.977,.135,copper,brass],[3.279,.276,ebony,wood]])
      box(u,h,porch,1.271,H,4.236,c,m);
    for(const [d,w,c,m] of [[.046,.986,copper,brass],[.126,.832,green,wood],[.193,.649,soot,wood]])
      box(u,1.978,start+d,w,1.97*w,.092,c,m);
    for(const t of [-.328,.328]){
      box(u,1.979+t,start+.251,.371,.371,.11,bronze,brass,0,Math.PI/4);
      put('bead',u,1.979+t,start+.327,.171,.171,.127,gold,brass);
    }
    box(x+s*2.236,3.698,start+.217,.118,.127,1.619,oak,wood);
    box(x+s*2.236,3.377,start+.937,.046,.693,.046,copper,brass);
    passageLantern(work,x+s*2.236,2.536,start+.937,.691,light,bronze);
  }
  for(const [h,w,H,d,c,m] of [[3.786,6.514,.243,4.232,oak,wood],[3.971,7.083,.181,4.327,patina,wood],
    [4.127,7.732,.152,4.67,ebony,wood]])
    box(x,h,porch,w,H,d,c,m);
  put('roof',x,4.184,porch,8.191,1.476,5.223,0x2c3d42,3);
  box(x,5.661,porch,4.852,.147,.232,teak,wood);
  for(const s of sides){
    beam(x+s*2.366,5.665,porch,x+s*2.74,6.044,porch,.169,copper,brass);
    put('bead',x+s*2.749,6.032,porch,.231,.274,.231,gold,brass);
    beam(x+s*2.57,4.09,porch+2.607,x+s*4.078,4.542,porch+2.607,.137,copper,brass);
  }
  // The original street wall is just high enough over the first thirteen
  // treads. A stone haunch bridges the last metre to the buried soffit.
  level(x,-.166,lip+1.188,span*2,.196,2.397,basalt,stone);
  level(x,.002,lip+1.578,span*2,3.789,1.618,ash,stone);
  for(let j=0;j<5;j++){
    const h=.32+j*.694;
    box(x,h,lip+2.408,4.971,.626,.083,j%2?slate:basalt,stone);
    for(const s of sides)box(x+s*1.803,h,lip+2.497,.129,.725,.153,ebony,wood);
  }
  put('hoop',x,1.548,lip+2.517,1.87,1.87,1.973,bronze,brass);
  box(x,1.548,lip+2.503,1.142,1.142,.124,patina,wood,0,Math.PI/4);
  put('pole',x,1.548,lip+2.589,.725,.147,.725,copper,brass,0,0,Math.PI/2);
  put('pole',x,1.548,lip+2.676,.493,.062,.493,light,5,0,0,Math.PI/2);
  work.halo(x,1.548,lip+2.719,2.25,0xf97a27);

  let a=start;
  for(let i=0;i<flights;i++){
    const A=-i*drop,B=-(i+1)*drop,b=a-length;
    const last=i===flights-1,large=(i+1)%3===0;
    const d=last?exit:b-(large?wide:rest),mid=(b+d)/2;
    // Each stone tread has an exposed front lip and a warm edge under
    // the side lamp. Do not interpolate the supports across the landings.
    for(let j=0;j<count;j++){
      const v=a-(j+.5)*run,h=A-(j+1)*rise;
      const c=tints[Math.min(4,j,count-1-j)];
      box(x,h-.286,v,span*2,.572,run+.004,c,stone);
      box(x,h-.024,v+run*.376,mouth*2,.051,run*.286,j%4?0x96806a:0xad8c66,stone);
    }
    grips(a,A,b,B);
    if(i){
      walls(a,b,B-.717,A+4.599);
      ramp(x,a,A+4.157,b,B+4.157,span*2,.459,underside,stone);
    }
    for(const s of sides){
      const u=x+s*(mouth-.064);
      for(const h of [.255,2.887,3.171])
        ramp(u,a,A+h,b,B+h,.157,.156,h>3?teak:ebony,wood);
      // Broken joints keep the masonry coursed at the change of pitch.
      for(let j=0;j<4;j++){
        const h=A-(j+.5)*drop/4,v=a-(j+.5)*length/4;
        const t=j%2?.836:1.177;
        for(const [lo,hi,c] of [[-.41,t,j%2?ash:slate],[t,2.324,j%2?slate:grey],[2.324,3.57,basalt]])
          box(u,h+(lo+hi)/2,v,.103,hi-lo-.017,length/4-.034,c,stone);
      }
    }
    const H=i?4.079:3.232;
    walls(b,d,B-.581,B+H+.341);
    level(x,B-.433,mid,span*2,.434,b-d+.023,last?ebony:ash,last?wood:stone);
    box(x,B+H,mid,span*2,.36,b-d+.127,underside,wood);
    if(!last){
      grips(b,B,d,B);
      arch(mid,i?B:B-.384,large);
      if(large){
        for(const s of sides)bracket(s,B,mid,i===8);
      }else bracket(i%2?-1:1,B,mid,i===6||i===12);
      for(const s of sides)box(x,B+.002,mid+s*(b-d)*.346,rail*2,.017,.076,copper,brass);
    }else{
      grips(b,B,d+.224,B);
      for(const v of [b-.574,mid,d+.411])arch(v,B,true);
      for(const s of sides){
        bracket(s,B,mid);
        for(let j=-3;j<=3;j++)box(x+s*(mouth-.074),B+1.982,mid+j*.803,.182,3.94,.13,oak,wood);
      }
      for(let j=0;j<16;j++)
        box(x,B-.037,b-(j+.5)*(b-d)/16,2*mouth,.093,(b-d)/16-.018,j%3?ebony:oak,wood);
    }
    a=d;
  }
  // At the wharf, frame the exposed stone ends in the same wood and
  // brass as the neighbouring stalls. Leave the shop eaves overhead.
  const shore=0x382424;
  for(const s of sides){
    const X=x+s*(mouth+span)/2;
    box(X,y+2.003,exit-.116,.462,4.173,.36,shore,wood);
    box(X,y+2.004,exit-.312,.264,4.116,.114,ebony,wood);
    for(const [h,w,H,c,m] of [[.169,.588,.338,slate,stone],[.462,.549,.224,ash,stone],
      [.623,.524,.085,bronze,brass],[3.316,.506,.111,bronze,brass],[3.647,.768,.314,ebony,wood]])
      box(X,y+h,exit-.11,w,H,.574,c,m);
    for(let j=0;j<5;j++)put('bead',X,y+1.034+j*.477,exit-.386,.085,.085,.057,bronze,brass);
    beam(X,y+3.126,exit-.238,x+s*1.417,y+3.755,exit-.238,.178,shore,wood);
  }
  for(const [h,w,H,c,m] of [[3.893,5.387,.421,shore,wood],[3.685,5.476,.098,copper,brass],
    [4.133,5.774,.183,ebony,wood],[4.283,5.943,.133,shore,wood]])
    box(x,y+h,exit-.159,w,H,.467,c,m);
  for(let j=-5;j<=5;j++){
    const X=x+j*.412;
    box(X,y+3.923,exit-.401,.157,.157,.056,copper,brass,0,Math.PI/4);
    put('bead',X,y+3.923,exit-.456,.089,.089,.044,gold,brass);
  }
}
