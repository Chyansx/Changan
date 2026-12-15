// Portable festival furnishings at the south end of Changle Street.
// Keep the bends of the east-west road and the lane under the bridge clear.
function changleFair(work,roof){
  const {box,put,wood,brass}=work;
  const red=0x843127,dark=0x41232a,gold=0xb68143,green=0x234846;
  changleFishStandard(work,64.14,96.93,-1.943);
  changleLanternSigns(work);
  const peak=changlePavilionRoofs(work);
  changleKiosks(work,peak);
  changleLampHouse(work,peak);
  changleBridgeEnds(work,roof,peak);
  changleSealLight(work);
  for(const [x,z,h] of [[67.35,87.496,6],[77.352,88.215,6],[88.31,92.142,5],[95.47,95.41,4]]){
    changleLampStand(work,x,z,Math.atan2(55.1-x,92.47-z),h,true);
  }
  // Low rails turn the corners at the entrance to the northbound lane.
  for(const [left,right,Z] of [[55.809,60.642,88.232],[63.258,68.08,84.939],[75.69,85.37,84.939]]){
    const len=right-left,n=Math.ceil(len/1.714),m=(left+right)/2;
    for(const y of [.243,.766,1.01]){
      box(m,y,Z,len,.087,.133,y===1.01?green:red,wood);
      box(m,y+.051,Z,len,.027,.145,gold,brass);
    }
    for(let i=0;i<=n;i++){
      const X=left+len*i/n;
      box(X,.59,Z,.119,1.18,.139,dark,wood);
      put('pole',X,.11,Z,.254,.212,.245,gold,brass);
      put('finial',X,1.212,Z,.168,.274,.168,gold,brass);
    }
  }
  for(const y of [.243,.766,1.01])box(60.642,y,87.348,.133,.087,1.768,red,wood);
  changleBridgeHouse(work,roof);
  changleLanternPass(work,roof);
  changleMarketCorner(work,roof);
  changleUpperWorks(work,roof);
  changleEastLane(work);
  changleMusicGallery(work,roof);
  changleEaveShops(work,roof);
}

// A small three-storey light pavilion beyond the railing. The two
// upper lantern chambers have open galleries, narrow corner posts and
// two little silk lights tucked under each return of the swept eaves.
function changleLampHouse(work,peak){
  const {put,box,beam,wood,brass,stone,sides}=work;
  const {frame}=breweryStock(work);
  const {PI}=Math;
  const ink=0x40212a,red=0x8a362d,green=0x203d40,gilt=0xb47735;
  const x=59.826,z=86.855;
  box(x,.082,z,1.715,.164,1.713,0x746064,stone);
  box(x,.194,z,1.666,.071,1.664,0xa07c60,stone);
  box(x,.317,z,1.491,.177,1.499,green,wood);
  box(x,1.167,86.467,1.429,1.627,.986,ink,wood);
  box(x,1.938,86.438,1.603,.146,1.178,red,wood);
  for(const s of sides){
    const U=x+s*.694;
    put('shaft',U,1.199,86.004,.097,1.617,.097,red,wood);
    box(x+.334*s,1.143,85.949,.573,1.112,.061,0xe49964,2);
  }
  for(const [base,Y,r,n,w,lift] of [[2.003,2.556,.502,4,1.445,.271],[2.642,3.176,.416,3,1.261,.539]]){
    const h=Y-base,step=2*r/n,top=Y>3;
    box(x,base+h*.5,z,2*r,h,2*r,ink,wood);
    box(x,base+.017,z,2*r+.248,.082,2*r+.248,red,wood);
    const rail=r+.117;
    for(let k=0;k<4;k++){
      const a=k*PI*.5,at=frame(x,z,a);
      const bar=(u,v,b,w,h,d,c,m=wood)=>box(...at(u,base+v,r+b),w,h,d,c,m,a);
      const post=.032;
      for(const [v,b,d,c] of [[.055,.061,.157,red],[.093,.013,.166,gilt],
        [h-.089,.091,.161,red],[h-.04,.027,.188,green],[h-.017,.016,.233,gilt]])
        bar(0,v,.057,2*rail+.039,b,d,c,c===gilt?brass:wood);
      for(let i=0;i<=n;i++){
        const u=i*step-r,m=u+step*.5;
        put('pole',...at(u,base+h*.492,r+.061),post,h,post,red,wood);
        put('socket',...at(u,base+.095,r+.061),post*1.44,.049,post*1.44,green,brass);
        bar(u,h-.103,.094,.073,.037,.147,red);
        bar(u,h-.064,.107,.128,.034,.209,green);
        if(i===n)continue;
        bar(m,h*.516,.019,step-.043,.65*h,.046,(i+k)%3?0xffb04b:0xf8973d,2);
        bar(m,h*.69,.047,step-.016,.016,.035,ink);
        bar(m,h*.766,.043,step-.057,.121*h,.027,0x7d4a2a,66);
        for(const j of [-1,0,1])
          bar(m+j*step*.279,.152,.139,.016,.122,.016,j?red:green);
        if(k===0||k===3)for(const q of sides)
          bar(m+q*step*.317,h*.526,.058,.014,h*.651,.022,ink);
      }
      for(const q of sides){
        const u=rail*q;
        bar(u,h*.47,rail-r,.038,h,.035,red);
        beam(...at(u,Y-.19,rail),...at(u,Y-.039,rail+.101),.033,ink,wood);
      }
      for(const v of [.117,.207])
        bar(0,v,.137,2*rail+.058,.024,.026,v>.2?gilt:red,v>.2?brass:wood);
    }
    peak(x,Y,z,w,lift,w,top?.151:0);
    for(const q of sides)for(const s of sides){
      const X=x+q*w*.433,Z=z+s*w*.431;
      for(const i of [0,1])
        changleLamp(work,X,Y-.05-.122*i,Z,.082,.105,0xffc953,Y+.017-.119*i);
    }
  }
  const left=56.173,right=60.586,X=(left+right)*.5,reach=right-left;
  const ledge=87.659;
  // A single-slope awning joins the west row and the lamp pavilion.
  // The hanging carp clears both the rafters and the parapet below.
  box(X,.173,87.169,reach,.346,1.121,0x654854,stone);
  box(X,1.047,87.027,reach-.117,1.411,.899,ink,wood);
  box(X,1.774,ledge,reach+.138,.077,.467,green,wood);
  box(X,1.832,ledge,reach+.155,.036,.486,gilt,brass);
  const edge=(u,t)=>[left-.079+u*(reach+.158),2.072+.047*t+.126*t*t+
    .137*(2*u-1)**6*(1.-t)**2,88.314-.754*t];
  work.patch('changleAwningTiles',120,6,(u,t)=>{
    const [A,B,C]=edge(u,t);
    return [(A-X)/reach,B-2.072+.014*Math.cos(60*PI*u),C-ledge,u,t];
  });
  put('changleAwningTiles',X,2.072,ledge,reach,1,1,0x20303a,3);
  for(let i=0;i<12;i++){
    const arc=(t,dh)=>{const [a,b,c]=edge(t,0);return [a,b+dh,c]};
    beam(...arc(i/12,-.04),...arc((i+1)/12,-.04),.077,ink,wood);
    beam(...arc(i/12,-.083),...arc((i+1)/12,-.083),.018,gilt,brass);
  }
  const n=9;
  for(let i=0;i<=n;i++){
    const u=left+reach*i/n;
    put('pole',u,1.057,ledge,.081,1.536,.081,red,wood);
    box(u,1.734,ledge+.158,.117,.096,.586,red,wood);
    beam(u,1.77,ledge+.056,u,2.074,ledge+.586,.069,red,wood);
    box(u,1.945,ledge+.276,.161,.115,.647,ink,wood);
    for(const h of [.388,1.466])put('collar',u,h,ledge,.119,.057,.119,gilt,brass);
    if(i===n)continue;
    const mid=u+reach*.5/n;
    box(mid,1.062,ledge-.066,.428,1.248,.069,0xffae55,2);
    for(const h of [.788,1.215,1.438])box(mid,h,ledge,.464,.033,.087,red,wood);
    if(i>6||i<3)changleLamp(work,mid,1.409,ledge+.172,.128,.211,0xffd26d,1.764);
  }
  for(const s of sides)beam(x+s*.738,.245,z+.778,x+s*.823,.753,88.232,.069,red,wood);
}

// The bridge house reaches out from the southern shops. A single long
// beam carries the roof over the bend; both post lines sit behind the curb.
function changleBridgeHouse(work,roof){
  const {box,put,beam,sides,wood,stone,brass}=work;
  const {PI}=Math;
  const {elevation}=changleTowerJoinery(work,roof);
  const x=94.576,z=102.423;
  const indigo=0x253746,ink=0x40222b,red=0x92362c,gold=0xd19749;
  for(const q of sides){
    const X=x+q*1.786;
    for(const Z of [94.427,102.576]){
      put('shaft',X,2.566,Z,.412,5.115,.417,red,wood);
      put('socket',X,.294,Z,.721,.588,.721,0x73616a,stone);
      for(const y of [.646,3.599,4.39])put('collar',X,y,Z,.568,.177,.569,gold,brass);
      for(const s of sides){
        const t=s*(Z<100?1:1.316);
        beam(X,3.373,Z,X,4.654,Z+t,.231,indigo,wood);
      }
      box(X,4.367,Z,.81,.269,Z<100?2.217:2.411,ink,wood);
      box(X,4.531,Z,.916,.072,Z<100?2.42:2.821,gold,brass);
      beam(X,3.886,Z,X-q*.953,4.709,Z,.177,red,wood);
    }
    for(const [y,h,r,c] of [[4.722,.419,.475,ink],[4.962,.102,.578,gold],[5.114,.221,.491,red]])
      box(X,y,99.921,r,h,12.088,c,c===gold?brass:wood);
    for(let i=0;i<7;i++){
      const Z=94.68+i*1.203;
      box(X,4.351,Z,.416,.303,.851,indigo,wood);
      box(X,4.197,Z,.641,.094,.941,gold,brass);
      if(i%2){
        box(X+q*.561,4.391,Z,1.377,.142,.171,ink,wood);
        const lamp=x+q*2.871;
        changleLamp(work,lamp,3.681,Z,.538,.886,i===3?0xffdc93:0xf89e46,4.363);
        put('wineTassel',lamp,3.177,Z,.136,.408,.127,0xb93422,42);
      }
    }
  }
  box(x,4.942,99.902,3.562,.302,11.872,ink,wood);
  for(let k=-5;k<6;k++){
    const Z=99.921+k*1.059;
    box(x,4.714,Z,4.327,.217,.278,red,wood);
    for(const q of sides)put('ember',x+q*2.165,4.723,Z,.157,.229,.241,gold,brass);
  }
  // The narrow end has its own little roof. Beneath it the viewer can
  // pass under the complete joist grid and see the windows on both sides.
  roof(x,5.264,95.352,3.991,.871,5.724,PI/2,true,work);
  roof(x,5.244,z,10.539,.978,6.341,PI/2,false,work);
  const bodyY=6.841;
  box(x,bodyY,z,3.654,3.293,7.962,ink,wood);
  for(let side=0;side<4;side++){
    const a=side*PI/2,f=elevation(x,z,a);
    const {at,bar}=f;
    const r=side%2?1.827:3.981,width=side%2?8.013:3.731;
    const n=side%2?5:2,step=width/n;
    f.lights(0,6.331,r+.111,width-.327,1.097,n*2,true,side+1);
    f.lights(0,7.857,r+.109,width-.398,.854,n,true,side+3);
    for(const [y,b,h,d,c] of [[5.828,.416,.209,.723,red],
      [5.964,.483,.065,.81,gold],[6.982,.62,.312,1.648,red],[7.178,.647,.105,1.789,gold],
      [7.479,1.394,.081,.102,red],[7.922,1.395,.113,.124,indigo],[7.996,1.395,.035,.132,gold],
      [8.325,.914,.261,1.695,indigo],[8.512,.973,.113,1.713,red]]){
      bar(0,y,r+b,width+Math.min(2.94,1.99*b+.292),h,d,c,c===gold?brass:wood);
    }
    for(let j=0;j<=n;j++){
      const u=step*j-width*.5;
      put('pole',...at(u,6.904,r+.293),.216,3.115,.216,red,wood);
      put('collar',...at(u,7.258,r+.293),.304,.107,.303,gold,brass);
      bar(u,7.531,r+1.394,.129,.898,.151,red);
      bar(u,8.075,r+1.402,.174,.146,.189,gold,brass);
      bar(u,6.78,r+.894,.177,.164,1.561,indigo);
      beam(...at(u,6.02,r+.285),...at(u,6.789,r+1.462),.144,red,wood);
      for(let b=0;b<3;b++){
        bar(u,8.132+.166*b,r+.646+b*.183,.289+b*.218,.157,1.154+.301*b,
          b===1?red:ink);
        bar(u,8.141+.166*b,r+1.219+b*.334,.258+b*.179,.11,.129,gold,brass);
      }
      if(j===n)continue;
      const m=u+.5*step;
      for(const s of sides)bar(m+s*.244*step,7.584,r+1.394,.071,.655,.094,red);
      if(side===3||side===1||j===0){
        bar(m,8.388,r+.581,.128,.161,1.322,ink);
        const l=side===3?.497:.424;
        changleLamp(work,...at(m,7.796,r+1.064),l,.685,j%2?0xffcc83:0xffb247,8.347);
        if(j%2===0)work.halo(...at(m,7.631,r+1.334),4.782,0xff8936);
      }
    }
    work.near(x,z,d=>{
      for(let j=0;j<n*4;j++){
        const u=(j+.5)*width/(n*4)-width*.5;
        d.beam(...at(u,8.475,r+1.051),...at(u,8.715,r+1.915),.07,0x68322c,wood);
        d.put('filet',...at(u,6.441,r+.364),.052,.892,.081,indigo,wood,a);
      }
    });
  }
  roof(x,8.657,z,11.668,1.042,7.624,PI/2,true,work);
  for(const s of sides){
    const X=x+s*3.789;
    for(const q of sides){
      const end=z+q*5.838;
      put('finial',X,9.147,end,.147,.473,.144,gold,brass);
      beam(X,8.801,end-q*.673,X,9.084,end,.084,gold,brass);
    }
  }
  // A raised copper drum, bolted to the ridge instead of balancing on
  // its tiles. Braces and folded rims carry the printed paper shade.
  const h=11.334;
  put('pole',x,9.62,z,1.422,.397,1.422,indigo,wood);
  put('collar',x,9.789,z,1.719,.114,1.719,gold,brass);
  changleDrumLantern(work,x,h,z,2.073,2.931,-1.766);
  put('finial',x,h+1.779,z,.255,.541,.255,gold,brass);
  for(const s of sides)for(const q of sides){
    const X=x+s*.822,Z=z+q*.763;
    beam(X,9.22,Z,x+s*.562,9.901,z+q*.531,.092,red,wood);
    put('socket',X,9.287,Z,.226,.184,.226,gold,brass);
  }
}

// The row under the north tower faces the crossing. The west end
// returns around the bend, with a narrow stack of square light boxes.
function changleMarketCorner(work,roof){
  const {box,put,beam,brass,stone,wood,sides}=work;
  const {PI}=Math;
  const {room,elevation}=changleTowerJoinery(work,roof);
  const x=90.954,z=85.54;
  const red=0x87312a,blue=0x1f3842,umber=0x41272e,gilt=0xb8823f;
  box(x,3.178,z,5.074,6.356,9.114,umber,wood);
  box(x,.251,z,5.635,.502,9.77,0x6c5254,stone);
  box(x,.554,z,5.763,.127,9.864,0xa08268,stone);
  const shop=elevation(x,z,-PI/2);
  for(let i=0;i<3;i++){
    const f=i?elevation(x,z,i===1?0:PI):shop;
    const {bar,at}=f,r=i?4.556:2.537,w=i?5.073:9.111,n=i?3:5;
    f.lights(0,1.876,r+.058,w-.37,1.978,2*n,true,i);
    f.lights(0,5.031,r+.061,w-.44,1.112,2*n,true,i+3);
    for(const [y,b,h,d,c] of [[.846,.193,.239,.597,red],[.996,.238,.074,.59,gilt],
      [3.11,.51,.322,1.539,blue],[3.339,.597,.154,1.749,red],[3.451,.653,.062,1.817,gilt],
      [4.032,.948,.144,.165,red],[4.389,.948,.068,.097,gilt],[5.847,.384,.236,.982,blue],
      [6.092,.531,.227,1.385,red],[6.253,.549,.078,1.457,gilt]]){
      bar(0,y,r+b,w+.414+2*b,h,d,c,c===gilt?brass:wood);
    }
    for(let k=0;k<=n;k++){
      const u=w*(k/n-.5);
      put('shaft',...at(u,3.248,r+.371),.223,5.561,.223,red,wood);
      put('socket',...at(u,.759,r+.371),.391,.423,.386,blue,stone);
      for(const h of [1.033,2.714,5.466])put('collar',...at(u,h,r+.371),.309,.132,.31,gilt,brass);
      bar(u,3.979,r+.946,.129,.896,.14,red);
      bar(u,4.482,r+.946,.197,.118,.192,blue);
      for(const h of [2.894,5.788]){
        beam(...at(u,h-.623,r+.383),...at(u,h+.132,r+1.031),.158,red,wood);
        bar(u,h+.106,r+.768,.379,.17,1.372,blue);
        bar(u,h+.224,r+.894,.565,.08,1.614,gilt,brass);
      }
      if(k===n)continue;
      const m=u+w/(2*n);
      bar(m,.747,r+.248,w/n-.209,.857,.122,blue);
      if(k%2===0||i===0){
        bar(m,5.973,r+.718,.109,.122,1.419,umber);
        changleLamp(work,...at(m,5.272,r+1.212),.512,.821,k%3?0xffcd72:0xdd7335,5.928);
      }
      for(const side of sides){
        bar(m+.225*side*w/n,3.932,r+.946,.083,.733,.098,blue);
        bar(m+.196*side*w/n,2.632,r+.318,.063,.432,.074,red);
      }
    }
  }
  roof(x,3.507,z,11.705,.687,7.654,PI/2,false,work);
  roof(x,6.354,z,11.596,1.172,7.821,PI/2,true,work);
  room(92.016,88.028,7.136,2.448,3.367,1.626,2,.943);
  room(91.293,83.721,7.126,2.846,3.914,1.907,1,.834);
  // The small end tower is distinct from the upper street. Its three
  // illuminated tiers can also be seen from under the bridge.
  const X=91.573,Z=92.012;
  box(X,.214,Z,2.947,.428,2.752,0x735757,stone);
  box(X,1.492,Z,2.288,2.212,2.271,red,wood);
  for(const q of sides){
    for(const s of sides){
      put('pole',X+1.132*q,1.604,Z+s*1.13,.183,2.347,.183,blue,wood);
      put('socket',X+1.132*q,.618,Z+s*1.13,.294,.413,.294,gilt,brass);
    }
    box(X+1.164*q,1.693,Z,.163,1.131,1.718,0xffb453,2);
    box(X,1.693,Z+1.164*q,1.718,1.131,.163,0xffd68d,2);
  }
  room(X,Z,2.61,2.181,2.212,1.735,1,.974);
  room(X,Z,4.896,1.864,1.893,1.913,1,1.128);
  put('finial',X,8.198,Z,.266,.529,.266,gilt,brass);
  // A few fine lights between the two frontages; catenary and bulbs
  // use identical attachment points so the wire is visible in profile.
  for(const y of [4.273,6.516]){
    const end=y<5?94.871:98.465;
    const U=y<5?92.868:92.379;
    const span=t=>[X+1.012+(U-X-1.012)*t,y-.319*4*t*(1-t),Z+.844+(end-Z-.844)*t];
    for(let i=0;i<10;i++){
      beam(...span(i/10),...span((i+1)/10),.016,umber,wood);
      const [A,B,C]=span((i+.5)/10);
      put('bead',A,B-.063,C,.101,.173,.097,i%2?0xffbb56:0xe46d33,5);
    }
  }
}

// Light the return street using its own shop fronts. The pillars and
// brackets stop just outside the plaster on the existing southern houses.
function changleEastLane(work){
  const {box,put,beam,sides,wood,brass}=work;
  const jade=0x1d4548,red=0x8d352f,ink=0x46262b,gold=0xcd9459;
  for(const [x,y,z,bays] of [[75,2.866,103.23,6],[99,3.555,103.19,6],[123,4.488,103.12,6]]){
    const pitch=2.974,w=bays*pitch;
    box(x,y-.195,z-.22,w+.55,.168,.526,jade,wood);
    box(x,y-.084,z-.346,w+.717,.066,.374,gold,brass);
    box(x,.112,z-.063,w+.335,.224,.541,0x725652,-2);
    box(x,.247,z-.115,w+.367,.049,.437,gold,brass);
    for(let j=0;j<=bays;j++){
      const X=x+pitch*(j-bays/2);
      put('shaft',X,y*.5,z-.1,.202,y-.083,.202,red,wood);
      put('socket',X,.432,z-.12,.366,.352,.36,0x605052,-2);
      put('collar',X,.614,z-.12,.291,.097,.291,gold,brass);
      box(X,y-.438,z-.224,.384,.32,.72,ink,wood);
      box(X,y-.291,z-.249,.561,.102,.817,gold,brass);
      if(j>=bays)continue;
      const M=X+pitch*.5;
      const entry=j===2||j===5;
      if(entry){
        for(const s of sides){
          box(M+s*.48,y*.474,z-.038,.944,y*.807,.137,ink,wood);
          box(M+s*.48,y*.596,z-.113,.791,y*.437,.069,0xffc395,2);
          box(M+s*.48,y*.221,z-.124,.794,y*.196,.067,red,wood);
          put('milled',M+s*.119,y*.392,z-.192,.111,.149,.292,gold,brass);
        }
      }else{
        box(M,y*.378,z-.064,pitch-.295,y*.628,.158,red,wood);
        box(M,y*.324,z-.147,pitch-.459,y*.429,.064,jade,wood);
        box(M,y*.598,z-.074,pitch-.369,.991,.217,j%3?0xffb666:0xffd5a1,2);
        box(M,y*.594-.506,z-.197,pitch-.232,.112,.321,gold,brass);
      }
      if(j%2===0){
        const front=z-.811;
        box(M,y-.314,z-.466,.18,.139,1.184,ink,wood);
        beam(M,y-.948,z-.14,M,y-.371,front,.117,gold,brass);
        changleLamp(work,M,y-.928,front,.558,.776,j===0?0xd95431:0xffce8e,y-.375);
      }
    }
  }
  // Hanging spans mark the turn beyond the gate. The cords sag
  // toward the street, clear of the route below and the roofs on the ends.
  for(const [x,z,y,l] of [[99.861,98.172,8.171,4.376],[104.781,98.71,6.762,3.763]]){
    for(const s of sides){
      const Z=z+s*l;
      put('shaft',x,y*.5,Z,.126,y,.126,red,wood);
      put('socket',x,.373,Z,.417,.746,.417,0x62515c,-2);
      for(const dy of [.823,y-.292])put('collar',x,dy,Z,.202,.128,.202,gold,brass);
      put('finial',x,y+.129,Z,.257,.434,.257,gold,brass);
      beam(x,y-1.136,Z,x,y-.337,Z-s*.745,.11,red,wood);
      box(x,y-.279,Z-s*.217,.139,.121,1.17,gold,brass);
    }
    const line=t=>[x,y-.176-1.194*(1.-t*t),z+t*l];
    for(let j=-6;j<6;j++)beam(...line(j/6),...line((j+1)/6),.068,ink,wood);
    for(let j=-3;j<=3;j++){
      const [X,Y,Z]=line(j*.277);
      const width=j===0?1.124:.72;
      changleLamp(work,X,Y-.869*width,Z,width,width*1.217,j%2?0xf17138:0xffce88,Y);
      if(j%2===0)work.halo(X,Y-.947*width,Z,width*5.586,0xff8b35);
    }
  }
}

// The upper rooms at the southern corner already sit above the roof at
// (75, 114). Wrap the glazed strip in galleries resting on the posts of
// that house. The two narrow returns are visible from the fish standard.
function changleMusicGallery(work,roof){
  const {box,put,beam,wood,brass,sides}=work;
  const {frame}=breweryStock(work);
  const {PI}=Math;
  const red=0x73302e,green=0x214349,plum=0x4b2c32,bronze=0xad7640;
  const x=75,z=114;
  let y=4.8656,w=12;
  for(let level=0;level<2;level++){
    const floor=y,rise=w*.235;
    const depth=w*.69;
    for(const side of [-1,0,1]){
      const a=PI+side*PI/2;
      const at=frame(x,z,a);
      const reach=(side?w*.402:depth*.405);
      const half=(side?depth*.405:w*.402);
      const span=half*2/(side?3:4);
      const front=level?1.27:1.47;
      const bar=(u,h,v,W,H,D,c,m=wood)=>box(...at(u,floor+h,reach+v),W,H,D,c,m,a);
      const slant=(u,h,v,U,H,V,r,c)=>beam(...at(u,floor+h,reach+v),...at(U,floor+H,reach+V),r,c,wood);
      bar(0,.051,front*.5,2*half+.525,.232,front+.457,plum);
      bar(0,-.047,front+.149,2*half+.607,.164,.229,green);
      bar(0,.074,front+.197,2*half+.63,.055,.216,bronze,brass);
      // Each screen has a separate sill, head and flush shutters.
      for(const h of [.24*rise,.761*rise])bar(0,h,.121,2*half+.236,.127,.252,plum);
      for(const h of [.314,.756,.854])bar(0,h,front,2*half+.304,.096,.113,h===.854?bronze:red,h===.854?brass:wood);
      const count=side?3:4;
      for(let k=0;k<=count;k++){
        const u=k*span-half;
        bar(u,rise*.448,.143,.214,rise*.907,.21,red);
        bar(u,.534,front,.139,.837,.148,red);
        bar(u,.984,front,.199,.172,.201,bronze,brass);
        bar(u,-.166,front*.5,.218,.204,front+.458,green);
        slant(u,-.671,-.504,u,-.128,front-.181,.182,plum);
        bar(u,rise-.462,.467,.411,.202,1.239,green);
        bar(u,rise-.326,.831,.573,.121,1.249,bronze,brass);
        bar(u,rise-.216,.938,.293,.16,1.394,red);
        if(k===count)continue;
        const mid=u+span*.5;
        for(const q of sides){
          bar(mid+q*.404*span,rise*.494,.191,.183,rise*.589,.241,plum);
          slant(mid,.334,front,mid+q*span*.39,.731,front,.066,green);
        }
        if(side===0&&level===0&&k!==1){
          const shade=k===2?.698:.955;
          put('wineCurtain',...at(mid,floor+rise-.312,reach+.46),span*.815,shade,.971,k===2?green:red,10,a);
          bar(mid,rise-.263,.467,span*.946,.099,.091,bronze,brass);
        }
        if((k+level)%2===0){
          const v=front+.324;
          bar(mid,rise-.248,v*.521,.132,.115,v+.169,green);
          slant(mid,rise-.69,.232,mid,rise-.24,v-.079,.076,red);
          changleLamp(work,...at(mid,floor+rise-.721,reach+v),.462,.631,k===0?0xffae57:0xf5ce83,floor+rise-.245);
        }
      }
    }
    y+=w*.334;w*=.78;
  }
  // The north-facing veranda projects above the low eaves, with a row of
  // sloping rafters and small brass rosettes at the ends of the long tie.
  const Y=4.668,Z=105.328;
  roof(x,Y+3.456,Z,16.478,1.922,5.235,0,true,work);
  for(const q of sides){
    box(x,Y-.217,Z+q*1.748,14.204,.432,.544,plum,wood);
    box(x,Y+.056,Z+q*1.868,14.237,.112,.491,bronze,brass);
    box(x,Y+3.255,Z+q*1.739,14.927,.298,.512,red,wood);
  }
  box(x,Y-.018,Z,14.182,.143,3.673,green,wood);
  box(x,Y+.041,Z+2.539,10.074,.259,1.667,plum,wood);
  box(x,Y+.087,Z+3.661,10.18,.336,1.111,green,wood);
  for(const q of sides){
    box(x+q*4.929,Y+.846,Z+2.85,.169,.109,2.386,red,wood);
    box(x+q*4.922,Y+.471,Z+2.485,.18,.798,.183,plum,wood);
  }
  for(let i=-3;i<=3;i++){
    const X=x+2.246*i;
    for(const side of sides){
      const U=Z+side*1.623;
      put('pole',X,Y+1.647,U,.209,3.254,.209,red,wood);
      put('socket',X,Y+.239,U,.35,.381,.35,green,wood);
      for(const h of [.467,2.858])put('collar',X,Y+h,U,.287,.132,.287,bronze,brass);
      box(X,Y+3.037,U,.403,.188,1.683,green,wood);
      if(i%2===0){
        // The foot enters the original tiled skirt. Its pitch varies
        // from the central bay to the returns beside the painted posts.
        beam(X,Y-.281,U,X,Y-1.963,U+.93,.288,green,wood);
        box(X,Y-.384,U,.591,.218,.914,red,wood);
      }
      if(side===1)continue;
      for(const q of sides)beam(X,Y+2.41,U,X+q*.645,Y+3.135,U,.139,red,wood);
      put('ember',X,Y+3.075,U-.818,.437,.292,.269,bronze,brass);
      if(i===3)continue;
      const M=X+1.123;
      for(let j=-1;j<=1;j++)box(M+j*.539,Y+.581,U,.098,.846,.104,red,wood);
      for(const h of [.315,.937])box(M,Y+h,U,2.184,.106,.157,h>.5?bronze:red,h>.5?brass:wood);
      if(i!==-1&&i!==0)put('vintnerSwag',M,Y+3.107,U-.116,2.242,.627,.938,i%2?0x883129:0x2e4945,41,PI);
    }
    if(i%2===0){
      const zLamp=Z-2.389;
      changleLamp(work,X,Y+2.189,zLamp,.732,1.023,i===0?0xffca73:0xe16034,Y+3.023);
      put('wineTassel',X,Y+1.583,zLamp,.119,.511,.119,0xb95733,42);
    }
  }
  for(const [u,h,slope,dye] of [[-3.001,1.883,.197,green],[2.775,1.472,.142,0xa44a35]]){
    changleBalconyShade(work,x+u,Y+h,Z-2.957,slope,2.571,dye,u<0?89:96,[x+u,Z-1.623,Y+.315,Y+.937]);
  }
}
