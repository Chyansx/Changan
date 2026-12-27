// The shoulders of the paper turn up into the two rolls. The whole
// writing face, including the bends, occupies one continuous UV rectangle.
function registerForms(T,geo,patch,lathe){
  const {PI,sin,cos,abs,sign}=Math;
  patch('hkFolio',32,8,(u,t)=>{
    const f=2*u-1,k=abs(f)*16;
    const a=Math.max(0,k-11)*PI/10;
    const x=.471*Math.min(1,k/11)+.07*sin(a);
    const lift=.0016+(1+.56*cos(18*t+5*f))*.0027*sin(9*f+2*t)**2;
    const y=.07-(.07-lift)*cos(a);
    const curl=(.004*sin(17*f+3*t)+.003*cos(23*f-2*t))*Math.pow(abs(t-.5)*2,8);
    return [sign(f)*x,y+Math.max(0,curl),t-.5+.25*curl,.5+sign(f)*(.471*Math.min(1,k/11)+.07*a)/(.942+.07*PI),1-t];
  });
  // The folded back of a packet tucks under the silk tie.
  patch('hkFlap',8,3,(u,t)=>{
    const q=abs(2*u-1);
    return [u-.5,t*(.34+.52*q)+.16*sin(PI*t),-.5+t*(.76-.51*q),u,1-t];
  });
  // Ground stone with a broad rubbing shelf in front of an offset pool.
  const rim=[[0,0,0],[.434,0,0],[.484,.13,0],[.5,.76,0],[.478,.96,0],
    [.419,1,0],[.31,.82,-.095],[.283,.56,-.102],[.255,.36,-.102],[0,.36,-.102]];
  patch('hkInkstone',24,rim.length-1,(u,t)=>{
    const i=Math.round(t*(rim.length-1)),[r,y,z]=rim[i],a=-2*PI*u;
    const edge=v=>i<6?sign(v)*abs(v)**.69:v;
    return [r*edge(sin(a)),y,z+r*edge(cos(a)),u,t];
  });
  // Pooled lacquer squeezes out past the square impression. The seal is
  // recessed, with a rolled, slightly eccentric lip over the binding cord.
  const rings=[[.46,.06],[.49,.21],[.48,.64],[.394,.96],[.338,.873],[.314,.62],[0,.62]];
  patch('hkSeal',24,6,(u,t)=>{
    const i=Math.round(6*t),a=-2*PI*u,[r,h]=rings[i];
    const drop=.051*sin(3*a+.7)+.059*cos(4*a-.92)+.042*sin(7*a+.5);
    const spread=r*(1+(i<4?drop:0));
    const x=sin(a)*spread,z=cos(a)*spread;
    return [x,h+(i<5?drop:.0),z,.5+x,.5-z];
  });
  lathe('hkBrush',[[0,-.5],[.092,-.35],[.304,-.173],[.45,.061],[.5,.238],
    [.462,.425],[.406,.5],[0,.5]],[0,4,7],[0,2,4,6,7],12,[4,10],[4,6]);

  // A bored bamboo tally fits over the peg even when viewed from the side.
  const tag=new T.Shape();
  tag.moveTo(-.056,-.155);
  for(const [x,y] of [[-.046,-.168],[.046,-.168],[.056,-.155],[.056,.119],
    [.024,.163],[0,.17],[-.024,.163],[-.056,.119]])tag.lineTo(x,y);
  tag.closePath();
  const hole=new T.Path();
  hole.absarc(0,.111,.021,0,2*PI,true);
  tag.holes.push(hole);
  geo.hkTally=new T.ExtrudeGeometry(tag,{depth:.02,curveSegments:6,
    bevelThickness:.002,bevelSize:.002,bevelSegments:1});
  geo.hkTally.translate(0,0,-.01).scale(1/.116,1/.342,1/.024);
}

function dressHongluDesk(d,desk,s,deck,work){
  const {wood,brass,sides}=work,{frame}=breweryStock(work);
  const {PI,sin,cos}=Math,turn=PI/2;
  const base=deck+1.038+.119/2,Z=111.893,intake=s<0;
  const oak=0x84432c,elm=0x512a25,black=0x26212c,sea=0x245d5e,red=0xaa3625,
    gilt=0xe6ae63,bronze=0xb36a39,cream=0xffe0a0,flax=0xe7bb7b,ink=0x171526;
  // Local heights are measured from the finished counter. Keep all
  // instances in the caller's near cell, including the paper light.
  function group(x,z,a=0){
    const at=frame(desk+x,Z+z,a);
    return (id,u,h,v,w,H,D,c,m=wood,ry=0,rz=0,rx=0)=>
      d.put(id,...at(u,base+h,v),w,H,D,c,m,a+ry,rz,rx);
  }

  function light(x,z){
    const put=group(x,z);
    put('socket',0,.044,0,.348,.088,.348,bronze,brass);
    put('octBase',0,.13,0,.18,.112,.18,sea,15);
    put('collar',0,.191,0,.292,.052,.292,gilt,brass);
    put('wineLight',0,.425,0,.405,.431,.405,0xffdfa4,5);
    for(const q of sides){
      put('collar',0,.425+q*.207,0,.313,.042,.313,elm);
      put('shaft',0,.425+q*.229,0,.33,.012,.33,gilt,brass);
    }
    put('octRoof',0,.684,0,.386,.068,.386,sea,brass);
    put('finial',0,.757,0,.095,.095,.095,gilt,brass);
    d.halo(desk+x,base+.425,Z+z,1.27,0xfa7d24);
  }

  function folio(x,z,a){
    const put=group(x,z),c=cos(a),b=sin(a);
    const h=.089+.426*b;
    const tilt=(id,u,y,v,w,H,D,col,m,roll=0)=>
      put(id,u,h+y*c-v*b,v*c+y*b,w,H,D,col,m,0,0,a+roll);
    // Two trestles cut to the pitch of the writing board.
    for(const q of sides){
      const v=q*.313,H=h-.038*c-v*b;
      put('filet',0,H/2,v*c-.052*b,1.369,H,.086,elm);
    }
    tilt('filet',0,-.036,0,1.536,.061,.852,elm);
    tilt('filet',0,-.004,0,1.476,.014,.821,intake?sea:0x803029,27);
    tilt('filet',0,.016,.39,1.034,.037,.029,bronze,brass);
    tilt('hkFolio',0,.003,0,1,1,.673,cream,intake?47:53);
    for(const q of sides){
      const u=.61*q;
      tilt('shaft',u,.073,0,.14,.699,.14,flax,60,turn);
      tilt('pole',u,.073,0,.051,.839,.051,elm,wood,turn);
      for(const k of sides){
        tilt('collar',u,.073,k*.369,.097,.037,.097,gilt,brass,turn);
        tilt('tileCap',u,.073,k*.408,.065,.032,.065,sea,15,k*turn);
      }
    }
  }

  // The two stands share the same joinery. The wider one carries queue
  // tallies, the narrow one suspends brushes with the wet tips down.
  function stand(x,z,tickets){
    const put=group(x,z),w=tickets?1.464:.694,h=tickets?.684:.621;
    for(const q of sides){
      const u=q*(w/2-.092);
      put('filet',u,.028,0,.149,.056,.38,elm);
      put('filet',u,h/2,0,.069,h,.072,oak);
      put('filet',u,.093,0,.089,.077,.098,bronze,brass);
      put('filet',u,h+.057,0,.078,.041,.083,gilt,brass);
    }
    put('filet',0,h,0,w,.095,.097,elm);
    put('filet',0,h+.044,0,w+.062,.014,.108,gilt,brass);
    const n=tickets?3:1;
    for(let i=-n;i<=n;i++){
      const u=i*(tickets?.158:.142);
      put('pole',u,h,.089,.025,.104,.025,gilt,brass,0,0,turn);
      if(tickets){
        if(i!==1)tally(put,u,h-.1195,.076,i,false);
        continue;
      }
      const L=.276+.039*i;
      put('lip',u,h-.018,.081,.04,.071,.084,bronze,brass);
      put('pole',u,h-.059-L/2,.081,.028,L,.028,i===0?red:flax);
      for(const j of [0,L])
        put('pole',u,h-.061-j,.081,.035,.024,.035,gilt,brass);
      put('hkBrush',u,h-.112-L,.081,.047,.094,.047,i>0?0xb16438:0x504037,57);
    }
  }
  function tally(put,x,h,z,i,flat){
    const face=(shape,y,v,w,H,D,c,m)=>put(shape,x,h+(flat?v:y),z+(flat?-y:v),
      w,H,D,c,m,0,0,flat?-turn:0);
    face('hkTally',0,0,.116,.342,.024,0xf1c77f,wood);
    face('box',-.117,0,.12,.028,.028,i<0?sea:red,27);
    for(let j=0;j<1+Math.abs(i);j++)
      face('box',.036-.024*j,.012,.063,.01,.004,elm,0);
  }
  function handover(){
    const put=group(-1.797,.427,-.052);
    put('filet',0,.021,0,.747,.042,.498,red);
    put('filet',0,.044,0,.691,.018,.448,black);
    for(const q of sides){
      put('filet',0,.062,q*.232,.735,.056,.032,elm);
      put('filet',q*.354,.062,0,.033,.056,.444,elm);
    }
    put('filet',-.1,.061,0,.329,.016,.376,flax,46,-.117);
    put('hkFolio',-.101,.07,.007,.302,.137,.37,cream,54,-.053);
    tally(put,.168,.067,0,1,true);
  }

  function inkService(x){
    stand(x,-.398,false);
    const put=group(x,.17,s*.074);
    put('filet',0,.019,0,.691,.038,.638,sea);
    put('hkInkstone',-.105,.038,0,.357,.082,.486,0x544844,55);
    put('petalDisc',-.105,.078,-.0496,.203,.276,1,0x171520,56,0,0,-turn);
    // Small celadon water dropper and a stick of dry ink.
    put('wineFlask',.183,.038,-.117,.224,.22,.224,0x92c4af,26);
    put('pole',.183,.239,-.117,.047,.006,.047,ink,0);
    put('filet',.181,.065,.13,.081,.054,.236,ink,0);
    put('box',.181,.065,.18,.085,.058,.019,gilt,brass);
  }
  // A shallow case of returned records. The rolled folios sit across
  // a pair of cleats so their silk bands clear the lid.
  function casework(x,z){
    const put=group(x,z),levels=intake?2:3;
    for(const q of sides)put('filet',q*.469,.239,0,.064,.478,.672,elm);
    const step=.218;
    for(let j=0;j<levels;j++){
      const y=.028+j*step;
      put('filet',0,y,0,1.018,.055,.69,oak);
      put('box',0,y,.345,.953,.012,.009,gilt,brass);
      if(j===levels-1)continue;
      const c=j?red:sea;
      for(let i=0;i<2;i++){
        const side=i===0?-1:1,u=.213*side;
        put('filet',u,y+.091,0,.385,.126,.555,c,27);
        put('filet',u,y+.102,.281,.148,.057,.019,bronze,brass);
        put('pole',u,y+.103,.299,.03,.037,.03,gilt,brass,0,0,turn);
      }
    }
    const top=.0555+(levels-1)*step;
    for(const q of sides)put('filet',0,top+.02,q*.193,.929,.04,.073,elm);
    for(let i=-1;i<=1;i++){
      const u=i*.268,y=top+.123;
      put('shaft',u,y,0,.166,.562,.166,i===0?cream:flax,60,0,0,turn);
      put('shaft',u,y,0,.175,.073,.175,i===0?sea:red,27,0,0,turn);
      put('pole',u,y,0,.067,.658,.067,elm,wood,0,0,turn);
      for(const q of sides){
        put('tileCap',u,y,q*.303,.091,.039,.091,gilt,brass,0,0,q*turn);
        put('shaft',u,y,q*.246,.17,.018,.17,sea,27,0,0,turn);
      }
      put('filet',u,y+.087,.109,.058,.011,.189,cream,58);
      put('bead',u,y+.098,.012,.043,.031,.041,gilt,brass);
    }
    for(const q of sides)put('filet',q*.383,top+.065,0,.044,.13,.539,oak);
  }
  function packet(x,z,a){
    const put=group(x,z,a);
    put('filet',0,.026,0,.562,.052,.332,flax,46);
    put('hkFlap',0,.052,0,.558,.006,.331,cream,46);
    for(const q of sides){
      put('pole',q*.004,.059,0,.007,.335,.007,red,27,0,0,turn);
      put('pole',q*.004,.03,.166,.007,.06,.007,red,27);
      put('pole',q*.004,.03,-.166,.007,.06,.007,red,27);
    }
    put('hkSeal',0,.056,.042,.085,.021,.086,0xb8321d,59,1.77*Math.sin(x));
  }
  function ledgers(){
    for(let i=0;i<3;i++){
      const put=group(2.234-.031*i,-.323+.014*i,[.046,-.041,.099][i]);
      const h=i*.093;
      put('filet',0,h+.0465,0,.848,.073,.494,i===1?flax:cream,46);
      for(const q of sides)put('filet',0,h+.0465+q*.0415,0,.874,.01,.514,i===1?red:sea,27);
      put('filet',-.417,h+.0465,0,.049,.092,.513,elm);
      for(const v of [-.179,-.059,.059,.179]){
        for(const q of sides)
          put('pole',-.402,h+.0465+q*.046,v,.006,.083,.006,flax,27,0,turn);
        put('pole',-.443,h+.0465,v,.006,.093,.006,flax,27);
        put('pole',-.361,h+.0465,v,.005,.097,.005,flax,27);
      }
      put('pole',-.361,h+.093,0,.006,.358,.006,flax,27,0,0,turn);
      if(i===2)put('filet',.273,h+.095,0,.109,.006,.381,cream,58);
    }
  }
  function seal(x,z){
    const put=group(x,z,-.09);
    put('filet',0,.02,0,.548,.04,.317,elm);
    put('vintnerDish',-.125,.04,0,.214,.067,.214,bronze,brass);
    put('bead',-.125,.078,0,.171,.049,.171,0xd53a24,56);
    put('filet',.123,.074,0,.18,.068,.18,red);
    put('filet',.123,.125,0,.151,.036,.151,gilt,brass);
    put('socket',.123,.171,0,.139,.067,.139,sea,15);
    put('lip',.123,.243,0,.123,.125,.277,gilt,brass);
  }

  // The inward side of each counter faces the aisle. A single free
  // peg corresponds to the tally already laid out for the next visitor.
  light(.934*s,-.486);
  folio(0,.135,intake?.091:.361);
  inkService(-1.42*s);
  casework(-2.403*s,-.218);
  if(intake){
    stand(-1.985,-.19,true);
    handover();
    packet(2.29,.411,.118);
  }else{
    ledgers();
    seal(1.185,.189);
    packet(-2.374,.418,-.144);
    // One counterpart for each party, set apart from the filed original.
    packet(1.927,.348,.078);
    packet(2.593,.355,-.105);
  }
}

// Reserve the short strip below the drum for the two full rolls and a
// claim ticket. The words and seals are original props for this street.
function drawHongluRecords(c,pixels){
  const k=pixels/1536;
  c.save();
  // Four columns fit inside the unused corners outside the circular skin.
  // Keep a gutter between ink and hide even at lower mip levels.
  for(const [i,words] of ['典客署','取籌處','明鏡高懸','公正無私'].entries()){
    c.setTransform(k,0,0,k,i%2?1424*k:0,i<2?0:1212*k);
    c.fillStyle='#000';c.fillRect(0,0,112,324);
    c.font=(words.length===3?87:74)+'px KaiTi, STKaiti, "Noto Serif CJK SC", SimSun, serif';
    c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle='#fff';
    const dy=293/words.length;
    for(let j=0;j<words.length;j++)
      signCharacter(c,words[j],56,15+(j+.5)*dy,82);
  }
  // Short street signs use the two smaller dead corners alongside the
  // taller panels. Leave a separate gutter on all four edges.
  for(const [i,words] of ['演武場','鴻臚寺'].entries()){
    c.setTransform(k,0,0,k,(i?1350:120)*k,0);
    c.fillStyle='#000';c.fillRect(0,0,66,180);
    c.font='51px KaiTi, STKaiti, "Noto Serif CJK SC", SimSun, serif';
    c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';
    for(let j=0;j<words.length;j++)signCharacter(c,words[j],33,34+j*56,51);
  }
  c.setTransform(k,0,0,k,0,pixels);
  c.fillStyle='#fff';c.fillRect(0,0,1536,384);
  const ink='#241a19',red='#a52e20',rule='#c69777';
  function ruleBox(x,y,w,h,colour,width){
    c.strokeStyle=colour;c.lineWidth=width;c.strokeRect(x,y,w,h);
  }
  function column(x,y,words,height,gap,colour=ink){
    c.fillStyle=colour;
    c.font=height+'px KaiTi, STKaiti, "Noto Serif CJK SC", SimSun, serif';
    c.textBaseline='alphabetic';c.textAlign='left';
    let n=0;
    for(const ch of words){
      const phase=x*.31+n*5.236;
      c.save();c.translate(x+1.09*Math.sin(phase),y+n*gap+.82*Math.cos(phase));
      c.rotate(.036*Math.sin(.73*phase));c.globalAlpha=.88+.12*Math.cos(phase);
      signCharacter(c,ch,0,0,height);
      c.restore();n++;
    }
  }
  function seal(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    ruleBox(-28,-28,56,56,red,4);
    ruleBox(-24,-24,48,48,red,1.5);
    column(11,-10,'典客',22,21,red);column(-11,-10,'之印',22,21,red);
    c.restore();
  }
  for(let j=0;j<2;j++){
    c.save();c.translate(656*j,0);
    ruleBox(79,29,498,326,rule,1.6);
    ruleBox(85,34,486,315,'#9d664a',2.2);
    for(let x=122;x<=522;x+=40)ruleBox(x,35,.5,313,'#dbbfa4',.64);
    column(544,73,j?'和議書':'取籌例',39,45);
    column(541,252,'典客署',22,25,red);
    const lines=j?['今有行商寄存素絹','一匹於長樂街客舍','歸時失其封識','兩家同至署中','驗其幅廣及織紋','皆合原券絹已交還','立此為憑各執一紙']:
      ['來者各取一籌','先書坊里及姓名','依次陳請毋得爭先','所攜文契當面交驗','收訖付券憑券取還','候鼓聲次第入堂'];
    lines.forEach((line,i)=>column(502-40*i,56+(i%3===2?17:0),line,29,31));
    column(163,81,j?'見證':'當值',23,27);
    column(125,133,j?'兩訖':'記之',29,30);
    if(j){
      // A pair of independent brush marks below the witness column.
      c.beginPath();c.moveTo(142,171);c.bezierCurveTo(202,188,127,206,180,185);
      c.quadraticCurveTo(141,231,192,204);c.moveTo(131,201);c.lineTo(158,179);
      c.strokeStyle='#482622';c.lineWidth=2.35;c.stroke();
    }
    seal(150,284,j?-.113:.066);
    c.restore();
  }
  c.save();c.translate(1312,0);c.scale(.743,1);
  ruleBox(22,30,180,323,red,2.5);ruleBox(29,36,166,311,rule,1.8);
  column(162,79,'典客署',31,40);column(107,78,'取籌憑券',34,39);
  column(58,64,'朱二',26,31,red);seal(116,273,-.16);
  c.restore();
  ruleBox(1483,15,46,351,rule,2.1);
  column(1506,63,'典客案牘',37,53);
  column(1506,295,'錄',29,29,red);
  c.restore();
}

const hongluLettering=`
  float goldLetters(float row,vec2 p){
    vec2 base=vec2(mod(row,2.)*1424.,floor(row*.5)*1212.);
    bool small=row>=4.;
    if(small)base=vec2(120.+mod(row,2.)*1230.,0.);
    vec2 size=small?vec2(56.,172.):vec2(102.,316.);
    vec2 at=(base+vec2(5.,4.)+size*clamp(p,0.,1.))/vec2(1536.,1920.);
    return texture(calligraphy,vec2(at.x,1.-at.y)).r;
  }
`;

const hongluPaper=`
  bool page=mode==47.||mode==53.||mode==54.;
  vec2 uv=page?st*vec2(1.16*size.x,size.z):joinery+seed;
  vec4 paper=texture(marketMaps,vec3(uv*2.63,3.));
  float straw=noise(mat2(.88,.47,-.47,.88)*uv*vec2(56.,569.)+seed);
  float fleck=noise(uv*474.);
  float pulp=clamp(.987+.85*(paper.g-.735)+.141*(straw-.5)+.157*(fleck-.5),.581,1.243);
  pulp*=1.-.413*smoothstep(.807,.957,.74*straw+.26*fleck);
  float deckle=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
  float rim=1.-smoothstep(.002,.028,deckle+.005*(grainFine-.5));
  albedo*=pulp*(1.-.237*rim);
  if(page){
    vec2 leafRect=mode==47.?vec2(4.,648.):mode==53.?vec2(660.,648.):vec2(1315.,160.);
    vec2 coordinates=vec2((leafRect.x+leafRect.y*st.x)/1536.,(.004+.192*st.y));
    vec3 pigment=texture(calligraphy,coordinates+(vec2(straw,fleck)-.5)*.00051).rgb;
    float ink=1.-pigment.g;
    albedo*=mix(pigment*pigment,vec3(1.),.033+.061*straw);
    float bend=smoothstep(.34,.499,abs(st.x-.5));
    albedo*=1.-.37*bend;
    rough=.819+.048*straw-.113*ink;
  }else if(mode==58.&&N.y>.8){
    vec2 label=vec2(joinery.y/size.x,-joinery.x/size.z)+.5;
    vec3 ink=texture(calligraphy,vec2((1480.+52.*label.x)/1536.,.002+.196*label.y)).rgb;
    albedo*=ink*ink;
    rough=.814;
  }else if(mode==60.){
    if(st.x>1.5){
      float ring=length(joinery)*322.+.083*straw;
      float gap=abs(fract(ring)-.5);
      albedo*=(.719+.227*straw)*(1.-.457*(1.-smoothstep(.023,.112+fwidth(ring),gap))
          *(1.-smoothstep(.311,.652,fwidth(ring))));
    }
    rough=.771+.068*straw;
  }else{
    float layers=1.-smoothstep(.0015,.0045+fwidth(uv.y),abs(fract(uv.y*123.)-.5)*.0081);
    albedo*=1.-.142*layers*(1.-smoothstep(.002,.006,fwidth(uv.y)));
    rough=.797+.108*straw;
  }
  N=relief(N,uv,(paper.ba-.5)*1.21+.033*(vec2(straw,fleck)-.5));
`;

const hongluInk=`
  if(mode==55.){
    vec2 rock=joinery*vec2(9.,24.)+seed;
    float ash=clouds(rock);
    float inclusion=noise(rock*vec2(4.6,1.4)+ash);
    float slate=noise(rock*vec2(3.7,15.)+inclusion*.37);
    float bed=smoothstep(.524,.673,st.y);
    float wet=smoothstep(.641,.821,st.y+.094*(slate-.5));
    float streak=1.-smoothstep(.002,.039,abs(inclusion-.182+.091*ash));
    albedo*=.443+.52*ash+.378*slate;
    albedo+=vec3(.059,.049,.036)*streak*(1.-bed);
    albedo*=1.-.739*wet;
    rough=mix(.398+.289*slate,.274,wet);
    N=normalize(N+(1.-.84*wet)*.092*(vec3(slate,ash,inclusion)-.5));
  }else if(mode==56.){
    if(paint.r>paint.b){
      float vermilion=noise(P.xz*368.);
      albedo*=.546+.676*vermilion;
      rough=.472+.261*vermilion;
      N=normalize(N+vec3(vermilion-.5,.0,grainFine-.5)*.115);
    }else{
      vec2 delta=st-.5;
      float meniscus=smoothstep(.396,.499,length(delta));
      N=normalize(N-.414*vec3(delta.x,0.,-delta.y)*meniscus);
      rough=.093+.04*grainFine;
      // A few raked streaks of carbon ride on the very dark wash.
      float stroke=noise(st*vec2(7.,136.)+.336*noise(st*6.));
      albedo*=.487+.804*stroke;
      vec3 reflected=districtReflection(vec3(.016,.021,.035),reflect(-V,N),rough,.987);
      emission+=reflected*(.028+.361*fifth(1.-sat(dot(N,V)))+.089*meniscus);
    }
  }else if(mode==57.){
    float fibre=noise(st*vec2(67.,3.)+seed);
    float tip=1.-smoothstep(.062,.56,st.y+.084*(fibre-.5));
    albedo*=.439+.983*fibre;
    albedo=mix(albedo,vec3(.006,.004,.007),.92*tip);
    rough=.611-.338*tip+.088*fibre;
    N=relief(N,st,vec2(.136*(fibre-.5),0.));
  }else{
    vec2 imprint=(st-.5)*1.75+.5;
    vec2 pt=(vec2(150.,100.)+63.*(imprint-.5))/vec2(1536.,1920.);
    float inside=1.-smoothstep(.443,.469,max(abs(st.x-.5),abs(st.y-.5))*1.75);
    float stamp=(1.-texture(calligraphy,pt).g)*inside;
    float inset=1.-smoothstep(.177,.206,max(abs(st.x-.5),abs(st.y-.5)));
    stamp=max(stamp,.7*inset);
    albedo*=.81+.378*grainFine-.46*stamp;
    rough=.351+.18*grainFine+.073*stamp;
    N=normalize(N+.074*(vec3(aged,grainFine,noise(P.xz*259.))-.5));
  }
`;
