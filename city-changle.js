// The original two rows have 18 eight-metre frontages each. The boxes,
// lamp frames and umbrella stalls all face the clear strip along X = 70.
// The eaves, walk stops and sight lines down the lane stay in city space.
function changleStreet(work,rand,roof,sign){
  const {marketX}=CHANGAN;
  const {put,box,beam,wood,brass,stone,plaster,sides}=work;
  const {PI,sin,cos}=Math;
  const timber=0x4f2830,red=0x8f3430,gold=0xc08c52,green=0x22414b;
  changleMarketForms(work);

  function shop(side,z,k){
    const at=r=>marketX+side*r;
    const x=at(12),high=rand()>.55?3:2,rot=PI/2;
    const base=[0x5f2831,0x874236,0x393848,0x6d2e26][k%4];
    const tone=[red,green,timber,0x6a3541,0x434252][k%5];
    const music=side===1&&z===36;
    // Group the small goods of three neighbouring shops in one cell.
    const near=draw=>work.near(marketX,Math.floor((z+72)/24)*24-60,draw);
    box(x,.26,z,8,.52,8,0x645361,stone);
    for(let level=0;level<high;level++){
      const y=level*3.85+.54;
      box(x,y+1.67,z,7.45,3.32,7.95,base,plaster);
      for(let j=-1;j<=1;j++){
        const zz=z+j*2.42;
        box(at(8.2),y+1.58,zz,.22,2.32,2.16,rand()>.38?0xffc078:0xf38c51,2);
        if(level)continue;
        // Keep the stock and lit windows of neighbouring shops stable.
        const stock=Array.from({length:5},()=>rand());
        const open=changleDoor(k,j,music);
        if(open){
          const face=at(8.007);
          box(face,1.977,zz,.168,2.871,2.247,tone,wood);
          for(const q of sides){
            box(at(7.897),2.013,zz+q*.531,.083,2.707,1.038,timber,wood);
            box(at(7.838),2.503,zz+q*.531,.057,1.448,.862,0xffbf73,2);
            box(at(7.832),1.23,zz+q*.531,.06,.867,.83,tone,wood);
          }
          for(let n=0;n<3;n++){
            const h=.177*(3-n);
            box(at(7.662-n*.429),h/2,zz,.442,h,2.23,0x867079,stone);
          }
          near(d=>{
            for(const q of sides){
              d.put('milled',at(7.786),1.612,zz+q*.164,.167,.189,1.276,gold,brass,rot);
              d.put('bead',at(7.804),1.69,zz+q*.164,.111,.105,.114,gold,brass);
            }
            d.put('wineCurtain',at(7.36),3.579,zz,2.245,.615,.729,tone,9,-side*rot);
          });
        }else{
          box(at(7.29),y+.57,zz,1.58,1.12,2.26,timber,wood);
          box(at(7.29),y+1.14,zz,1.72,.1,2.31,0x985331,wood);
          box(at(6.488),y+.09,zz,.137,.18,2.29,0x291723,wood);
          box(at(6.471),y+1.055,zz,.066,.049,2.298,gold,brass);
          for(const d of [-1,0,1])box(at(6.477),y+.594,zz+d*1.084,.079,.879,.083,tone,wood);
          for(const dy of [.236,.948])box(at(6.473),y+dy,zz,.08,.063,2.203,tone,wood);
          near(d=>changleStock(d,at,zz,side,music?[2,0,5][j+1]:(k*3+j+7)%7,stock));
        }
      }
      for(let j=-1.5;j<=1.5;j++){
        const zz=z+j*2.42;
        put('pole',at(7.25),y+1.71,zz,.28,3.6,.28,red,wood);
        for(const dy of [.18,2.98,3.32])box(at(7.25),y+dy,zz,.39,.14,.4,gold,brass);
        box(at(7.14),y+3.4,zz,1.1,.22,.84,tone,wood);
        box(at(6.927),y+3.264,zz,1.344,.11,.472,timber,wood);
        for(const d of sides)beam(at(7.148),y+2.926,zz,at(6.493),y+3.349,zz+d*.637,.106,red,wood);
      }
      if(level){
        box(at(7),y,z,2.68,.24,7.94,tone,wood);
        for(let j=-7;j<=7;j++)box(at(5.84),y+.54,z+j*.52,.09,1,.09,timber,wood);
        for(const dy of [.42,1])box(at(5.84),y+dy,z,.14,.09,7.96,dy===1?gold:tone,dy===1?brass:wood);
      }
      if(level<=1)near(d=>changleScreens(d,at,z,side,k,y,tone,music));
      roof(x,y+3.61,z,9,level===high-1?2.43:1.28,13.94,rot,true,work);
      box(at(6.22),y+3.4,z,.28,.18,8,gold,brass);
      const single=!music&&(k+level)%4===0;
      for(const j of single?[0]:k%3===2&&!music?[-1,0,1]:[-1,1]){
        const w=(single?.882:j===0?.671:.509)*(level?.91:1);
        const height=w*(k%4===2?1.35:1.09),zz=z+j*2.58;
        const center=y+2.584+.103*cos(k*2.64+j);
        const tint=(k+level+j+3)%3===0?0xd45833:0xffcc83;
        changleLamp(work,at(6.06),center,zz,w,height,tint,y+3.391);
      }
      if(!level&&k%5===0){
        near(d=>{
          for(const q of sides){
            d.put('vintnerSwag',at(6.251),3.878,z+q*1.806,3.645,.814,.907,tone,41,-side*rot);
          }
        });
      }
    }
    // Use the same calligraphy on both faces of a solid hanging board.
    // Some shops have their sign over the door, others over the pavement.
    const hanging=k%3!==2||music,number=music?7:k%12;
    const scale=hanging?.777+.048*(k%4):.541;
    const by=hanging?4.743+.214*cos(2*k):2.753;
    const boardX=at(hanging?4.276+.152*(k%3):6.883);
    // Mount low signs beside a jamb, clear of the raised final tread.
    const zz=z+side*(hanging?3.354:3.63);
    const w=.86*scale,h=3.28*scale,top=by+h*.5+.12;
    const out=at(hanging?3.58:6.32),back=at(7.295);
    box((out+back)/2,top+.112,zz,Math.abs(out-back),.123,.144,timber,wood);
    box(boardX,by,zz,w+.103,h+.141,.154,tone,wood);
    sign(boardX,by,zz+.081,number,0,scale);
    sign(boardX,by,zz-.081,number,PI,scale);
    near(d=>{
      for(const q of sides){
        d.put('filet',boardX+q*(w/2+.054),by,zz,.048,h+.21,.207,gold,brass);
        d.put('filet',boardX,by+q*(h/2+.086),zz,w+.188,.062,.21,gold,brass);
        d.put('collar',boardX+q*w*.356,top,zz,.093,.224,.097,gold,brass);
      }
      if(hanging){
        d.beam(at(5.921),top+.084,zz,at(7.248),top-.774,zz,.096,red,wood);
        d.put('socket',out,top+.172,zz,.236,.142,.231,gold,brass);
      }
    });
    if(music){
      changleShowcase(work,at(5.674),z);
    }else if(k%5===1){
      changleLampStand(work,at(5.141),z+.307,-side*rot,4,false);
    }else if(k%5!==3){
      // The wide rim of a stall must face the display, not the steps.
      changleStall(work,at(5.439),z-(changleDoor(k,-1,music)?.524:1.364),side,k,near);
    }
  }
  for(let i=0;i<18;i++)for(const side of sides)shop(side,-68+i*8,i+(side+1)*2);
  changleCrosswalk(work,marketX,-79,roof,7.43);
  changleCrosswalk(work,marketX,79,roof,5.812,0,false);
  // Let the moon show through between the high strings.
  for(let i=-3;i<=3;i++){
    const z=i*20+3;
    const wire=t=>[marketX+t*6.9,8.5+2.4*t*t+sin(i)*.85,z+t*2.5];
    for(let j=-8;j<8;j++)beam(...wire(j/8),...wire((j+1)/8),.031,timber,wood);
    for(let j=-4;j<4;j++){
      const [x,y,zz]=wire((j+.5)*.233),h=j===0?.956:.704;
      changleLamp(work,x,y-h*.637,zz,j===0?.734:.484,h,j%2?0xffca7c:0xe05e35,y);
    }
  }
}


function changleDoor(k,j,music){
  return !music&&j===(k%2?1:-1)&&k%4!==1;
}

// A raised bamboo screen lets the shopkeeper light a bay independently
// of the next one. The weighted roller rests in its pair of suspended ties.
function changleScreens(d,at,z,side,k,y,tone,music){
  const {put,box,beam,wood,brass,sides}=d;
  const red=0x762e2a,jade=0x1d393f,gilt=0xb7884a,dark=0x46212a;
  const a=-side*Math.PI/2;
  const upper=y>1;
  for(let j=-1;j<=1;j++){
    const zz=z+j*2.42;
    const pattern=(k*11+j*3+9+(upper?1:0))%7;
    const door=!upper&&changleDoor(k,j,music);
    for(const q of sides){
      box(at(7.993),y+1.577,zz+q*1.049,.175,2.473,.132,dark,wood);
      box(at(7.969),y+1.56+q*1.165,zz,.248,.141,2.233,tone,wood);
      if(!upper&&!door&&pattern%2===0){
        // Recessed doors below the sill have a small cast ring pull.
        const Z=zz+q*.545;
        box(at(6.433),y+.597,Z,.084,.64,.873,tone,wood);
        box(at(6.387),y+.598,Z,.029,.499,.717,0x4a2225,wood);
        put('ember',at(6.336),y+.668,Z,.078,.235,.207,gilt,brass);
      }
    }
    if(pattern<3&&!door){
      const h=.41+.225*pattern+.199*Math.cos(k+2*j)+(upper?.52:0);
      const top=y+3.116,r=7.86;
      put('brocade',at(r),top-h*.5,zz,2.053,h,1,0xd19d62,66,a);
      box(at(r),top,zz,.147,.134,2.281,dark,wood);
      put('shaft',at(r),top-h,zz,.194,2.16,.196,0xb67342,66,0,0,Math.PI/2);
      for(const q of sides){
        box(at(r-.031),top-h*.5,zz+q*.654,.052,h,.041,dark,wood);
        put('collar',at(r),top-h,zz+q*.654,.224,.083,.223,jade,wood,0,0,Math.PI/2);
        put('bead',at(r),top-h,zz+q*1.113,.123,.125,.116,gilt,brass);
      }
    }
    if(!upper)continue;
    // Corbels below the balcony alternate with short, independent lengths
    // of lattice. Keep the iron nails proud of the front of the timber.
    for(const q of sides){
      const Z=zz+q*.96;
      beam(at(7.266),y-.987,Z,at(5.966),y-.163,Z,.139,dark,wood);
      box(at(6.456),y-.196,Z,1.836,.188,.229,red,wood);
      box(at(5.761),y-.179,Z,.32,.133,.344,gilt,brass);
      if(pattern>3)beam(at(5.783),y+.461,zz,at(5.783),y+.907,zz+q*.964,.062,red,wood);
    }
    if(pattern===4||pattern===3){
      const x=at(5.717);
      box(x,y+.943,zz,.132,.123,2.337,dark,wood);
      put('wineCurtain',x,y+.912,zz,2.183,.728,.862,pattern===4?0x7c302d:0x244951,9,a);
    }
  }
}

// The south walkway has a low, open parapet between the pavilions.
// The other spans keep their upper trusses and covered walkway.
function changleCrosswalk(work,x,z,roof,deck,a=0,covered=true){
  const {sides,put,box,beam,wood,brass}=work;
  const {frame}=breweryStock(work),at=frame(x,z,a);
  const red=0x813029,green=0x1e4144,ink=0x402129,gilt=0xb9824b;
  const plank=(u,h,v,w,b,d,c,m=wood)=>box(...at(u,deck+h,v),w,b,d,c,m,a);
  const pitch=covered?2.138:1.828,top=deck+3.17;
  const rail=covered?red:0x48252b,lip=covered?gilt:0x946136;
  plank(0,-.451,0,16.871,.761,3.764,ink);
  plank(0,-.041,0,16.93,.149,3.963,0x654039);
  if(covered)roof(x,top,z,18,2.767,5,a,true,work);
  for(const s of sides){
    const edge=1.728*s;
    const rails=[[-.633,.173,.221,rail],[-.343,.112,.337,green],
      [-.141,.065,.303,lip,brass],[.236,.117,.108,rail],[.817,.097,.146,rail],
      [.943,.071,.155,lip,brass]];
    if(covered)rails.push([2.591,.186,.223,green],[2.806,.194,.31,red],[2.951,.065,.338,gilt,brass]);
    for(const [h,l,b,c,m] of rails)plank(0,h,edge,covered?14.117:11.623,l,b,c,m);
    for(let k=-3;k<=3;k++){
      const u=k*pitch;
      const post=covered?3.064:1.226;
      put('pole',...at(u,deck+post*.5-.055,edge),.223,post,.223,rail,wood);
      put('socket',...at(u,deck+.173,edge),.334,.314,.331,green,wood);
      if(covered){
        put('collar',...at(u,deck+2.423,edge),.294,.138,.294,gilt,brass);
        plank(u,2.953,edge,.753,.231,1.39,ink);
        if(k%2===0)changleLamp(work,...at(u,deck+1.989,edge+.483*s),.557,.799,0xffcc85,deck+2.899);
      }else{
        put('collar',...at(u,deck+1.147,edge),.295,.102,.295,gilt,brass);
        if(k%2)put('finial',...at(u,deck+1.308,edge),.207,.292,.207,gilt,brass);
        else if(s<0){
          put('wineLight',...at(u,deck+1.474,edge),.418,.576,.418,0xffce84,5);
          put('shaft',...at(u,deck+1.798,edge),.403,.094,.403,green,brass);
          put('finial',...at(u,deck+1.906,edge),.157,.183,.157,gilt,brass);
        }
      }
      plank(u,-.596,edge,.326,.231,.978,rail);
      if(k<3){
        for(let n=1;n<4;n++)plank(u+n*pitch*.25,.538,edge,.073,.768,.078,green);
        for(const q of sides)
          beam(...at(u+pitch*.5,deck+.31,edge),...at(u+pitch*(.5+q*.384),deck+.789,edge),.082,red,wood);
      }
    }
  }
  for(let k=-3;k<=3;k++){
    const u=k*pitch;
    plank(u,-.853,0,.29,.214,4.424,green);
    if(!covered&&Math.abs(k)===3)continue;
    const v=a===0?-Math.sign(z)*1.84:-1.765;
    const w=k===0&&a!==0?1.861:.754;
    changleLamp(work,...at(u,deck-.943-w*.878,v),w,w*1.269,k%2?0xc9462b:0xffca71,deck-.942);
  }
  work.near(x,z,d=>{
    // A row of inset panels follows the underside of the walkway. Stop
    // the joists at the flanking rooms, where the trusses carry the deck.
    for(let i=-3;i<3;i++){
      const u=(i+.5)*pitch;
      for(const v of [-1.572,-.873,.873,1.572]){
        d.box(...at(u,deck-.881,v),pitch-.261,.164,.122,ink,wood,a);
        d.box(...at(u,deck-.965,v),pitch-.248,.027,.106,gilt,brass,a);
      }
      for(const s of sides)
        d.box(...at(u+s*.812,deck-.877,0),.123,.151,1.827,red,wood,a);
      d.put('brocade',...at(u,deck-.839,0),1.472,1.511,1,green,6,a,0,Math.PI/2);
      for(const v of [-1.237,1.237])
        d.put('ember',...at(u,deck-.811,v),.416,.283,.376,gilt,brass,a);
    }
    for(const s of sides){
      const edge=1.761*s;
      for(let k=-3;k<=3;k++){
        const u=k*pitch;
        if(covered)for(const q of sides){
          d.beam(...at(u,deck+2.167,edge),...at(u+.646*q,deck+2.655,edge),.109,red,wood);
          d.put('filet',...at(u+.218*q,deck+2.536,edge+s*.081),.252,.211,.117,gilt,brass,a,Math.PI/4);
        }
        d.put('filet',...at(u,deck-.586,edge+s*.443),.342,.336,.14,gilt,brass,a);
        if(Math.abs(k)===3){
          const end=Math.sign(k);
          const arc=t=>at(end*(3*pitch+.384-2.97*t),deck-.935-1.827*(1.-t)**2,edge-.224*s);
          for(let j=0;j<8;j++)d.beam(...arc(j/8),...arc((j+1)/8),.221,red,wood);
          for(let j=0;j<3;j++){
            const t=.13+.16*j;
            const [X,H,Z]=arc(t);
            d.put('filet',X,(deck-.914+H)/2,Z,.138,deck-.902-H,.167,green,wood,a);
            d.put('bead',X,H,Z,.318,.327,.316,gilt,brass);
          }
        }
        if(covered&&k<3)d.put('vintnerSwag',...at(u+pitch*.5,deck+2.754,edge+.096*s),
          pitch,.514,.728,k%2?0x863429:0x723440,41,a+(s>0?0:Math.PI));
      }
    }
  });
}

function changleLamp(work,x,y,z,w,h,tint,overhead){
  const {put,box,halo,brass}=work;
  put('wineLight',x,y,z,w,h,w,tint,5);
  for(const side of work.sides)
    put('pole',x,y+side*h*.497,z,w*.596,h*.078,w*.596,0x835330,brass);
  const drop=overhead-y-h*.507;
  if(drop>.015)box(x,overhead-drop/2,z,.032,drop+.047,.032,0x573133,brass);
  put('pole',x,y-h*.65,z,w*.076,.243*h,w*.076,0xad4b30,66);
  halo(x,y,z,w*3.41,0xe67c31);
}

// Suspended paper fish and sky lights. The small paper lights have a
// narrow bottom, a bamboo hoop and cross wires around the open mouth.
function changleSky(work){
  const {put,beam,halo,wood,brass,patch}=work;
  const {PI,sin,cos,abs,sqrt}=Math;
  const gilt=0xc58e55,ink=0x32202a;
  const profile=[[.314,-.5],[.35,-.442],[.392,-.319],[.478,-.073],
    [.513,.216],[.502,.411],[.478,.49],[.301,.51],[0,.505]];
  patch('changleWish',16,profile.length-1,(u,t)=>{
    const [r,h]=profile[Math.round(t*(profile.length-1))],a=2*PI*u;
    const s=r*(.974+.041*sin(4*a+.34));
    return [s*sin(a),h,s*cos(a),u,h+.5];
  });
  // Stations run from the mouth to the fork of the tail. Ribs meet along
  // the belly seam. The same frame is mirrored with a half turn.
  const body=t=>{
    const h=.116*cos(4.861*t)-.185*sin(PI*t);
    const r=.073+.519*sqrt(Math.max(0,sin(PI*t**.784)))*(1.-.276*t);
    return [1.133-t*2.277,h,r];
  };
  patch('changlePaperCarp',32,32,(u,t)=>{
    const a=2*PI*u,[x,y,r]=body(t);
    const lift=sin(9*PI*t)**2;
    const belly=r*(1.-.026*lift-.014*sin(8*a)**2);
    return [x,y-belly*cos(a),.81*belly*sin(a),u,t];
  });
  for(const [name,s] of [['changleFanUp',1],['changleFanDown',-1]]){
    patch(name,12,12,(u,t)=>{
      const k=2*u-1;
      const wave=.184*sin(PI*t);
      return [-1.064-t*(.91-.27*k+.16*k*k),s*(.065+.43*t+k*(.078+.327*t))+wave,
        s*(.141*sin(4.3*t)+.054*k)+.056*t*cos(11*PI*u),u,t];
    });
    patch('changleStreamer'+(s===1?'A':'B'),4,28,(u,t)=>{
      const y=s*(.476+.399*sin(5*t)-.516*t);
      return [-1.932-1.759*t,y+(.148-.107*t)*(u-.5),s*(-.117+.358*t+.056*sin(13.*t)),u,t];
    });
  }
  for(const s of work.sides)patch(s>0?'changleWingR':'changleWingL',12,9,(u,t)=>{
    const width=.071+.212*sin(PI*t);
    return [.414-.792*t,.055-.297*t+width*(2*u-1),s*(.377+.27*t+.04*sin(7*PI*u)*t),u,t];
  });
  function fish(x,y,z,w,rot,shop=false){
    const ca=cos(rot),sa=sin(rot);
    const at=(a,b,c)=>[x+w*(a*ca+c*sa),y+w*b,z+w*(c*ca-a*sa)];
    put('changlePaperCarp',x,y,z,w,w,w,shop?0x318358:0xf49737,97,rot);
    for(const part of ['changleFanUp','changleFanDown','changleStreamerA','changleStreamerB'])
      put(part,x,y,z,w,w,w,shop?0x447d55:0xc84628,98,rot);
    const mouth=body(0);
    put('pole',...at(mouth[0],mouth[1],0),.162*w,.049*w,.162*w,ink,wood,rot,PI/2);
    put('collar',...at(mouth[0],mouth[1],0),.184*w,.063*w,.184*w,gilt,brass,rot,PI/2);
    const [,cheek,bulge]=body((1.133-.776)/2.277);
    const eye=.81*sqrt(bulge**2-(.116-cheek)**2);
    for(const s of [-1,1]){
      put(s>0?'changleWingR':'changleWingL',x,y,z,w,w,w,shop?0x37664e:0xb94735,98,rot);
      for(const [off,r,d,c,m] of [[eye-.032,.218,.096,gilt,brass],[eye+.002,.153,.056,0xffdf7e,5],
        [eye+.025,.086,.027,ink,wood],[eye+.041,.027,.013,0xffec98,1]]){
        const gleam=m===1;
        put('bead',...at(gleam?.802:.776,gleam?.14:.116,s*off),w*r,w*r,w*d,c,m,rot);
      }
      for(let i=0;i<8;i++){
        const point=t=>at(1.114+.265*sin(PI*t),mouth[1]-.35*t+.079*sin(2*PI*t),s*(.074+.224*t));
        beam(...point(i/8),...point((i+1)/8),.018*w,gilt,brass);
      }
    }
    if(shop){
      // Two projecting pegs carry the hoops clear of the eave beam.
      const {y:hook,z:rear}=changleCarpRail;
      for(const t of [.238,.698]){
        const [u,h,r]=body(t),[X,Y,Z]=at(u,h+r-.036,0);
        beam(X,hook,rear,X,hook,Z+.042,.037,ink,wood);
        beam(X,hook,Z,X,Y,Z,.016,gilt,brass);
        put('milled',X,Y,Z,.064,.064,.411,gilt,brass);
      }
    }
    halo(x,y,z,w*(shop?2.48:5.24),0xff8c25);
  }
  for(const [dx,y,z,w,dir] of [[-6.4,16.4,7,2.13,1],[10,15,-19,2.4,-1],[5,25,55,3,1],
    [-11,34,-70,4,1],[14,31,-80,3.4,-1]])fish(CHANGAN.marketX+dx,y,z,w,dir===1?0:PI);
  // The large lantern beyond the band passes behind the street. The
  // lower fish follows the open side of the bend below the shop windows.
  fish(59.844,1.929,88.538,.525,.024,true);
  fish(56.5,24.13,45.4,2.715,PI);
  fish(89.68,4.638,95.294,1.317,-PI/2);
  // A small group of nearer wish lights rises from the open gap between
  // the instruments. Keep the lower wire and wick in the paper's frame.
  function wish(x,y,z,r,tilt=0){
    const cs=cos(tilt),sn=sin(tilt);
    const at=(u,v,w)=>[x+r*u,y+r*(v*cs+w*sn),z+r*(w*cs-v*sn)];
    put('changleWish',x,y,z,r,r*1.4,r,0xffba69,99,0,0,-tilt);
    put('collar',...at(0,-.7,0),r*.666,r*.033,r*.666,ink,wood,0,0,-tilt);
    if(y<37){
      for(const s of [-1,1])
        beam(...at(-.213,-.7,s*.219),...at(.213,-.7,-s*.219),.013*r,ink,wood);
      put('bead',...at(0,-.548,0),.148*r,.291*r,.148*r,0xffdf91,1,0,0,-tilt);
      put('pole',...at(0,-.681,0),.181*r,.082*r,.181*r,gilt,brass,0,0,-tilt);
    }
    halo(x,y,z,r*5.3,0xff9138);
  }
  const air=cityRandom(22844);
  for(const [x,h,z,w,lean] of [[68.455,9.03,83.785,.502,.128],[64.67,9.33,87.264,.165],
    [72.54,14.55,83.43,.165],[84.3,19,78.82,.233],[86.81,19.797,82.983,.362,.427],
    [73.43,13.619,82.663,.284],[83.85,8.33,87.94,.217],[89.62,8.952,89.497,.421,.481],
    [87.74,13.8,94.12,.188],[73.03,5.477,96.399,.34,.536],[78.19,4.016,93.04,.391,.284],
    [83.77,9.648,85.536,.299],[88.17,25.23,88.05,.344],[90.85,15.71,92.65,.359],
    [93.01,17.961,87.433,.399],[64.54,5.168,96.006,.134,.589]]){
    wish(x,h,z,w,lean??(air()-.5)*.583);
  }
  for(let i=0;i<19;i++){
    const x=69+air()*9.026;
    wish(x,11.153+.491*i,80.367+2.61*air()+.05*i,.076+.083*air(),(air()-.5)*.572);
  }
  // A second, tighter group has cleared the watch roof together.
  for(let i=0;i<10;i++){
    wish(76.331+air()*1.244,18.073+i*.213,80.98+1.271*air(),.083+.062*air(),(air()-.5)*.804);
  }
  return wish;
}

// Countertop heights come from the shared 54 cm sill and 10 cm cap.
// The wares face the street on both banks, with their bases on the wood.
function changleStock(d,at,z,side,kind,v){
  const {put,box,wood,brass,sides}=d;
  const x=at(6.935),y=1.73,angle=-side*Math.PI/2,bronze=0xa47343;
  const dyes=[0x32716d,0x954538,0xd3b371,0x3e5674,0xa9704a];
  if(kind===0||kind===5){
    // A rack of graduated bronze bells. A rod through the ears links
    // the two mortised standards. Clappers protrude below the mouths.
    const n=kind===0?7:5;
    for(const q of sides){
      put('filet',x,y+.059,z+q*.918,.545,.118,.212,0x50202a,wood);
      put('filet',x,y+.573,z+q*.918,.093,.994,.093,0x733624,wood);
      put('finial',x,y+1.136,z+q*.918,.108,.211,.108,bronze,brass);
      for(const dy of [.192,.921,1.038])
        put('collar',x,y+dy,z+q*.918,.144,.056,.145,bronze,brass);
      d.beam(x,y+.734,z+q*.916,x,y+.958,z+q*.739,.054,0x60352e,wood);
    }
    put('shaft',x,y+.966,z,.063,2.117,.063,bronze,brass,0,0,Math.PI/2);
    for(let j=0;j<n;j++){
      const Z=z+(j-(n-1)/2)*1.706/n,r=(kind===0?.223:.296)*(1-.051*j);
      const top=y+.836,h=r*1.41;
      put('lip',x,y+.904,Z,.092,.197,.449,bronze,brass);
      put('collar',x,top+.021,Z,r*.412,.072,r*.41,bronze,brass);
      put('changleChime',x,top,Z,r,h,r,j%2?0xa9783b:0xa9794f,brass,angle);
      put('bead',x,top-h*.983,Z,r*.235,r*.343,r*.235,bronze,brass);
      put('collar',x,top-h*.283,Z,r*.571,h*.097,r*.711,0x744c2f,brass);
      if(h>.245){
        put('ember',x-side*.333*r,top-h*.594,Z,.068,r*.429,r*.332,0xd6a76a,brass);
        for(const q of sides)for(const k of [-1,1]){
          put('bead',x-side*r*.289,top-h*(.587+.072*q),Z+r*.206*k,.028,.026,.027,0xd5ad68,brass);
        }
      }
    }
  }else if(kind===1||kind===4){
    // Rolled bolts with exposed wooden cores and silk along the selvage.
    for(let j=0;j<5;j++){
      const r=.25+.096*v[j],Z=z+(j-2)*.367,h=.575+.512*v[4-j];
      put('shaft',x,y+.5*h,Z,r,h,r,dyes[j],9);
      put('shaft',x,y+h+.034,Z,.133,.083,.133,0x853c27,wood);
      for(const t of [.106,.847])put('collar',x,y+h*t,Z,r+.02,.037,r+.02,bronze,brass);
    }
  }else if(kind===2){
    const w=.548;
    for(const t of [-1,0,1]){
      const Z=z+.67*t,h=t===0?.463:.343;
      put('shaft',x,y+h/2,Z,w,h,w,0x773338,wood);
      for(const a of sides)put('collar',x,y+h*(.5+.44*a),Z,w+.042,.072,w+.042,bronze,brass);
      put('shaft',x,y+h+.023,Z,w*.872,.047,w*.872,0xe6bb7d,0);
      for(let j=0;j<8;j++){
        const a=Math.PI*j/4;
        put('bead',x+.271*Math.cos(a),y+h*.276,Z+.271*Math.sin(a),.04,.043,.04,bronze,brass);
      }
    }
  }else{
    for(let j=-2;j<=2;j++){
      const h=.369+.427*v[j+2],r=.366+.113*v[2-j];
      const light=(j+kind)%2===0;
      put(light?'wineFlask':'wineJar',x,y,z+j*.395,r,h,r,light?0xe2d2ab:0x35656b,light?25:26,angle+Math.PI);
    }
  }
}

function changleShowcase(work,x,z){
  const top=1.037;
  const {put,box,sides,wood,brass}=work;
  const dark=0x48252c,gilt=0xbd884a;
  box(x,.093,z,.942,.186,2.369,0x4f3c48,-2);
  box(x,.54,z,.847,.743,2.25,dark,wood);
  box(x,.877,z,1.023,.091,2.366,gilt,brass);
  box(x,.97,z,1.081,.116,2.451,0x552c2b,wood);
  box(x,1.022,z,.938,.03,1.782,0x267169,9);
  for(const s of sides){
    put('filet',x-.432,.513,z+1.085*s,.134,.689,.124,0x843a29,wood);
    box(x-.437,.521,z+s*.65,.071,.428,.59,0x295059,wood);
    box(x-.448,.53+s*.249,z,.043,.032,2.113,gilt,brass);
  }
  work.near(x,z,d=>{
    for(const s of sides){
      const Z=z+s*1.052;
      d.put('milled',x-.12,1.06,Z,.271,.271,.974,gilt,brass,0,0,Math.PI/2);
      d.put('collar',x-.12,1.079,Z,.19,.082,.19,dark,wood);
      d.put('wineLight',x-.12,1.296,Z,.258,.389,.258,0xffcc82,5);
      d.put('collar',x-.12,1.491,Z,.183,.06,.183,gilt,brass);
      d.put('finial',x-.12,1.574,Z,.109,.14,.109,gilt,brass);
      d.put('milled',x-.497,.525,z+s*.65,.321,.321,1.1,gilt,brass,-Math.PI/2);
    }
  });
  // Hang a horizontal sign from the header and fit a second, smaller
  // label to the face of the showcase.
  work.near(x,z,d=>{
    const face=-Math.PI/2;
    for(const s of sides){
      d.put('filet',x+.74,3.741,z+s*.779,.074,.423,.073,gilt,brass);
      d.put('filet',x-.449,.531,z+s*.51,.113,.221,.09,dark,wood);
    }
    for(const [X,y,w,m] of [[x-.543,.524,1.329,21],[x+.667,3.416,1.852,20]]){
      const h=.28125*w;
      d.put('filet',X+.062,y,z,w+.201,h+.204,.114,dark,wood,face);
      d.put('filet',X+.013,y,z,w+.088,h+.091,.061,gilt,brass,face);
      d.put('brocade',X-.024,y,z,w,h,1,dark,m,face);
    }
  });
  changleMusicBox(work,x,top,z,-Math.PI/2);
}

// Radial paper is stretched over bamboo at 24 equally spaced ridges.
// Sag varies quadratically along the rib and vanishes at the central pin.
function changleMarketForms(work){
  const {PI,sin,cos}=Math;
  // A pointed oval section and a rising rim distinguish the cast
  // bells on the rack from the round hand bells on the musical box.
  const bell=[[0,0],[.243,0],[.329,.077],[.326,.164],[.336,.197],
    [.309,.247],[.379,.717],[.459,.888],[.503,.918],[.497,1],[.441,1],
    [.398,.921],[.339,.729],[.269,.241],[.217,.123],[0,.123]];
  work.patch('changleChime',16,bell.length-1,(u,t)=>{
    const [r,v]=bell[Math.round(t*(bell.length-1))];
    const a=2*PI*u,X=sin(a),Z=cos(a);
    return [r*X,-v+.107*v**4*Z*Z,r*.861*Z*(1-.185*X*X),u,t];
  },false);
  for(const [name,n,rows,depth] of [['changlePaper',96,9,.069],['changleShade',48,4,.047]]){
    work.patch(name,n,rows,(u,t)=>{
      const a=u*2*PI,sag=sin(12*a)**2;
      const r=.5*t*(1.-.009*sag);
      const y=-.756*t-.244*t*t-depth*sag*t*t;
      return [r*sin(a),y,r*cos(a),u,t];
    });
  }
}

function changleStall(work,x,z,side,k,near){
  const {put,wood,brass}=work;
  const dark=0x50272a,bronze=0xaa7849;
  const w=2.891+.175*(k%4),top=3.29+.106*(k%3),slope=.696;
  const fabric=[0x7a2d31,0xbd8647,0x245962,0xa74334,0x524365][k%5];
  put('pole',x,top*.5,z,.094,top,.094,dark,wood);
  put('changleShade',x,top,z,w,slope,w,fabric,89);
  put('finial',x,top+.09,z,.16,.243,.16,bronze,brass);
  put('pole',x,.92,z,1.728,.127,1.728,dark,wood);
  put('pole',x,.489,z,.657,.808,.657,0x763427,wood);
  put('pole',x,.078,z,.933,.156,.933,0x4a3237,wood);
  near(d=>{
    d.put('collar',x,.792,z,.746,.209,.746,bronze,brass);
    d.put('collar',x,.183,z,.783,.138,.783,bronze,brass);
    d.put('collar',x,.935,z,1.772,.059,1.772,bronze,brass);
    d.put('socket',x,top-.381,z,.222,.26,.231,bronze,brass);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,dx=Math.sin(a)*w*.5,dz=Math.cos(a)*w*.5;
      d.beam(x,top-.027,z,x+dx,top-slope-.021,z+dz,.021,0xcea067,wood);
      d.beam(x,top-.424,z,x+.443*dx,top-.318,z+.443*dz,.017,bronze,brass);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+.21*side,X=x+.526*Math.sin(a),Z=z+.526*Math.cos(a);
      if(k%2){
        d.put('collar',X,1.031,Z,.301,.106,.301,dark,wood);
        d.put('wineLight',X,1.272,Z,.31,.399,.31,i%2?0xffd996:0xee6d38,5);
        d.put('shaft',X,1.478,Z,.182,.053,.182,bronze,brass);
      }else{
        d.put('wineCup',X,.984,Z,.36,.387,.36,0xcdd1b5,15,a);
        d.put('wire',X,1.193,Z,.349,.349,.61,bronze,brass,0,0,Math.PI/2);
        d.put('petalDisc',X,1.137,Z,.305,.305,1,0xa56632,15,0,0,-Math.PI/2);
      }
    }
  });
}
