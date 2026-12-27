// Curved service pieces at the wine tables and weighing counter.
function wineShopForms(T,geo,patch,lathe){
  const {PI,sin,cos}=Math;
  // The corners are pulled into four low tufts. Two rolls of batting
  // meet on the welt, leaving a shallow shadow around the hem.
  patch('vintnerCushion',32,16,(u,v)=>{
    const a=2*PI*u,b=PI*(v-.5);
    const bow=x=>Math.sign(x)*Math.abs(x)**.444;
    const r=.5*bow(cos(b))*(1.-.054*Math.exp(-500*(v-.5)**2));
    const x=r*bow(sin(a)),z=r*bow(cos(a));
    const tuft=.113*Math.exp(-122*((Math.abs(x)-.268)**2+(Math.abs(z)-.268)**2));
    return [x,(.506-tuft+.017*sin(a*13)*r)*bow(sin(b)),z,x+.5,z+.5];
  });

  // A shallow turned dish, used for the scale pan and lacquer service.
  lathe('vintnerDish',[[0,0],[.231,0],[.257,.061],[.361,.25],[.459,.564],
    [.5,.877],[.496,.994],[.472,1],[.457,.858],[.411,.618],[.314,.357],
    [.201,.221],[0,.221]],[0,1,6,12],[0,1,4,6,8,10,12],32);
  // Tall covered ewer with a thrown foot, a tapered neck and a distinct
  // loop handle. Turn the spout wall back into the mouth to leave a bore.
  lathe('vintnerEwer',[[0,0],[.15,0],[.164,.026],[.16,.052],[.124,.069],
    [.168,.126],[.235,.236],[.251,.349],[.24,.434],[.202,.512],[.132,.565],
    [.097,.611],[.084,.715],[.12,.751],[.144,.772],[.143,.801],[0,.804]],
    [0,1,7,11,15,16],[0,1,4,6,7,9,11,12,14,16],32);
  function sweep(name,point,rows){
    patch(name,rows,12,(t,u)=>{
      const [x,y,r]=point(t),[X,Y]=point(t+.0001);
      const s=r*cos(2*PI*u)/Math.hypot(X-x,Y-y);
      return [x-(Y-y)*s,y+(X-x)*s,r*sin(2*PI*u),t,u];
    });
  }
  sweep('vintnerHandle',t=>[-.088-.275*sin(PI*t)-.09*t,
    .667-.379*t+.063*sin(2*PI*t),.025+.01*sin(PI*t)],18);
  // The cap of the spout is a rolled lip with a dark recessed opening.
  const path=t=>[.178+.351*t-.027*sin(2*PI*t),.332+.416*t+.027*sin(2*PI*t)];
  const lip=[[1,.042],[1.014,.044],[1.027,.039],[1.029,.027],[1,.025],[.896,.024],[.886,.001]];
  patch('vintnerSpout',20,12,(v,u)=>{
    const i=Math.round(v*20),[t,r]=i<14?[i/14,.037+.046*(1-i/14)**2]:lip[i-14];
    const [x,y]=path(t),[X,Y]=path(t+.0001),s=r*cos(2*PI*u)/Math.hypot(X-x,Y-y);
    return [x-(Y-y)*s,y+(X-x)*s,r*sin(2*PI*u),t,u];
  });
}

// u is measured along a shopfront, v out towards the quay, and h from
// the finished boards on each storey. Stock is shared with the wine cart.
function wineShops(work,stock,landing,northQuay){
  const {wood,brass,stone,sides,jade,slate,rock,timber,wine}=work;
  const {PI,sin,cos,sqrt}=Math,turn=PI/2;
  const {frame,jar,cup,lamp,eaves,lattice,bracket}=stock;
  const tea=0x613327,oak=0x874930,elm=0x452328,cedar=0x81312a,
    bronze=0x8d4b2d,gold=0xcd8d4b,leaf=0xe6b96d,sea=0x29615f,
    red=0x9a3025,milk=0xffdfa4,amber=0xffb65e;
  const glazes=[0xc2b99c,0x25565a,0x723328,0x273f4a,0xb09567,0x486249];
  const lots=[
    // x, z, yaw, frontage, depth, floors, service, joinery, silk
    [-467,114,turn,10.86,8.67,2,'scale',cedar,red],
    [-467,141,turn,10.86,8.67,1,'supper',0x5b3030,0x23716c],
    [-467,168,turn,10.86,8.67,1,'store',0x69372c,0x9a5328],
    [-448.24,106.43,0,10.08,6.8,3,'pour',wine,0x31586a]
  ];

  // The essential posts, rear wall, counter-height side parapet and the
  // roof remain present from the opposite bank, even without nearby trim.
  function structure({x,z,a,at,w,l,bay,end,front,back,y,upper,top,post}){
    const block=(u,h,v,W,H,D,c,m=wood)=>work.box(...at(u,h,v),W,H,D,c,m,a);
    const wall=upper?l*.245:back;
    block(0,-.086,0,w*.946,.172,l*.968,upper?oak:0x795340,30);
    if(!upper){
      // A continuous sill ties the loading apron to the quay. At the
      // north shop only the western bays abut the narrower side pier.
      const width=a?w:Math.min(w,northQuay.east-x+w*.5);
      block((width-w)*.5,-.161,l*.5+.076,width,.116,.338,tea);
    }
    block(0,3.684,0,w*.939,.296,l*.971,tea,30);
    block(0,1.771,(back+wall)/2,2*end,3.558,wall-back+.208,elm);
    for(const k of sides){
      const centre=bay*k;
      block(centre,1.926,wall+.117,bay*.735,1.756,.053,amber,2);
      if(!upper){
        block(k*end,1.76,(back+.16)/2,.193,3.544,.16-back,tea);
        block(k*end,.384,(front+.16)/2,.209,.773,front-.16,elm);
        block(k*(end+.086),1.915,back*.52,.063,1.704,-back*.727,milk,2);
      }
    }
    for(const u of [-end,-bay*.5,bay*.5,end]){
      work.put('shaft',...at(u,1.738,front),.331,3.474,.331,post,wood,a);
      block(u,3.427,0,.227,.295,front*2+.479,elm);
    }
    block(0,3.399,front,w*.915,.294,.314,post);
    if(upper){
      block(0,.96,front+.212,2*end+.372,.148,.171,post);
      block(0,.291,front+.212,2*end+.362,.151,.155,elm);
    }
    work.put('roof',x,y+3.832,z,w*1.106,top?2.227:1.067,l*1.245,jade,3,a);
  }

  function dress(d,{x,z,a,at,w,l,bay,end,front,back,y,upper,top,post,silk,service,storey}){
    const part=(shape,u,h,v,W,H,D,c,m=wood,rot=0,roll=0,tilt=0)=>
      d.put(shape,...at(u,h,v),W,H,D,c,m,a+rot,roll,tilt);
    const bar=(...args)=>part('filet',...args);
    const slab=(...args)=>part('box',...args);
    const panel=(u,h,v,W,H,c,m,rot=0,roll=0,tilt=0)=>
      part('brocade',u,h,v,W,H,1,c,m,rot,roll,tilt);
    const rod=(u,h,v,U,H,V,t,c,m=wood)=>d.beam(...at(u,h,v),...at(U,H,V),t,c,m);
    const crock=(u,h,v,s,i,style=0,yaw=0)=>jar(d,...at(u,h,v),s,glazes[i],a+yaw,style);
    const bowl=(u,h,v,r,full=true)=>cup(d,...at(u,h,v),r,full);
    const dish=(u,h,v,W,H,c,m)=>part('vintnerDish',u,h,v,W,H,W,c,m);
    const supper=service==='supper',scale=service==='scale';
    const main=supper||scale;
    const wall=upper?l*.245:back;
    const columns=[-end,-bay*.5,bay*.5,end];
    eaves(d,x,y+3.832,z,w*1.106,top?2.227:1.067,l*1.245,a);

    function pendant(u,v,h,r,c,hook=3.57){
      const top=h+.694*r;
      part('pole',u,(hook+top)*.5,v,.039,hook-top,.039,bronze,brass);
      part('collar',u,hook-.027,v,.141,.109,.141,gold,brass);
      lamp(d,...at(u,h,v),r,c);
    }
    // Corner shoes, collars, through-beams and angled shoulders under the
    // projecting bracket. Avoid one continuous bright band under the eave.
    for(const u of columns){
      const out=Math.abs(u)>bay;
      if(!upper){
        bar(u,.113,front,.562,.226,.562,rock,stone);
        part('socket',u,.301,front,.554,.206,.554,slate,stone);
      }
      for(const h of [upper?.179:.432,2.932]){
        part('collar',u,h,front,.401,.126,.401,bronze,brass);
        part('shaft',u,h+.054,front,.409,.027,.409,gold,brass);
      }
      bracket(d,...at(u,3.774,front),a,.813);
      if(out){
        const k=Math.sign(u);
        rod(u,2.608,front,u,3.497,front-1.089,.159,post);
        bar(u,3.466,0,.303,.266,l*.921,post);
        bar(u+k*.095,3.38,0,.177,.071,l*.911,bronze,brass);
      }
    }
    for(let i=-4;i<=4;i++)slab(i*bay/3,3.493,0,.106,.131,.864*l,i%2?oak:jade);
    for(const k of sides){
      const u=k*end;
      part('shaft',u,1.777,back,.34,3.557,.34,post);
      bar(u,3.379,back,.665,.318,.672,tea);
      bar(0,3.555,k*front,w*.932,.102,.441,elm);
    }
    bar(0,3.236,front+.018,w*.892,.081,.216,bronze,brass);
    for(let i=-1;i<=1;i++){
      const u=i*bay;
      panel(u,3.405,front+.168,bay-1.057,.207,jade,i?13:8);
      if(!upper){
        for(const k of sides){
          const p=u+k*(bay*.5-.139);
          rod(p,2.743,front,p-k*.462,3.226,front,.098,tea);
          bar(p-k*.096,2.911,front+.039,.104,.104,.083,gold,brass,0,PI/4);
        }
      }
    }

    // The rear shutters close only part of each bay. The bright paper
    // stops behind a deep sill, separate from the rails in front of it.
    for(const k of sides){
      const u=k*bay;
      bar(u,1.901,wall+.148,bay*.814,1.973,.095,timber);
      for(const q of sides){
        const U=u+q*bay*.191;
        lattice(d,...at(U,1.923,wall+.221),bay*.373,1.825,a,amber,
          q===k||(!upper&&(main||k<0)));
      }
      bar(u,.949,wall+.262,bay*.93,.139,.344,oak);
      bar(u,2.936,wall+.187,bay*.931,.158,.267,post);
      for(const U of [u-.43*bay,u+.43*bay])slab(U,1.766,wall+.198,.139,3.52,.216,post);
    }
    if(supper)moonWindow();
    else{
      for(const k of sides){
        const u=k*bay*.21;
        lattice(d,...at(u,1.541,wall+.151),bay*.393,2.776,a,milk,upper?k>0:scale);
        bar(u+k*.499,1.332,wall+.309,.066,.331,.061,gold,brass);
      }
      bar(0,2.966,wall+.203,bay,.16,.346,tea);
    }
    if(upper){
      gallery();
      return;
    }

    // The return screens stop short of the street. Below them, a continuous
    // bench rail keeps guests and serving trays clear of the water.
    for(const k of sides){
      const u=k*end,A=a+k*turn;
      const centre=back*.52;
      for(const q of sides){
        const v=centre+q*(-back*.18);
        lattice(d,...at(u+k*.155,1.916,v),-back*.354,1.79,A,amber,q===1||scale);
        panel(u-k*.103,1.926,v,-back*.327,1.72,amber,2,-k*turn);
      }
      for(const v of [.151,back+.397]){
        bar(u,1.731,v,.342,3.464,.231,post);
        bar(u,3.223,v,.552,.156,.41,tea);
      }
      bar(u,.803,0,.337,.139,2*front,oak);
      bar(u,.87,(front+.16)/2,.256,.047,front-.16,gold,brass);
      for(let j=1;j<5;j++){
        const v=.16+j*(front-.16)/5;
        bar(u+k*.096,.377,v,.102,.692,.093,post);
      }
      const v=(front+.16)/2;
      bar(u,3.027,v,.116,.094,front-.16,gold,brass);
      part('wineCurtain',u,3.029,v,front-.236,.667,.734,silk,10,k*turn);
      if(main)pendant(k*(end-.55),.698,2.46,.445,amber);
    }
    {
      // Fit the boarded threshold above the full-width structural sill.
      const v=l*.484;
      bar(0,-.054,v+.238,w*.901,.141,.521,tea);
      bar(0,-.081,v+.526,w*.912,.084,.127,bronze,brass);
      for(let i=-11;i<=11;i++){
        const u=i*w*.039;
        part('dockBoard',u,.012,v+.222,w*.039-.008,.044,.549,i%4?0x875e48:0x715344,35);
        for(const offset of [.039,.419])
          part('octBase',u,.034,v+offset,.027,.006,.027,bronze,brass);
      }
    }
    frontDrapes();
    if(scale)weighHouse();
    else if(supper)supperHouse();
    else if(service==='store')storeRoom();
    else pouringRoom();

    function gallery(){
      // Return the handrails to the wall, including on the short third
      // storey. The three openings have different proportions of shade.
      const v=front+.212;
      bar(0,1.064,v,2*end+.516,.074,.195,oak);
      bar(0,.974,v+.081,2*end+.414,.047,.043,gold,brass);
      for(const u of columns){
        bar(u,.65,v,.163,1.297,.151,tea);
        part('collar',u,1.229,v,.222,.082,.222,gold,brass);
        part('finial',u,1.376,v,.152,.254,.152,bronze,brass);
      }
      for(let i=-1;i<=1;i++){
        const u=bay*i;
        for(const k of sides){
          for(const r of [.192,.341])slab(u+bay*k*r,.617,v,.074,.622,.083,post);
          rod(u,.32,v,u+k*.334,.622,v,.063,tea);
          rod(u,.927,v,u+k*.334,.622,v,.063,tea);
        }
        part('tablet',u,.622,v+.029,.31,.31,.127,jade,wood,0,PI/4);
        part('petalDisc',u,.622,v+.099,.272,.272,1,sea,7);
        if((i===0)===(storey===1)){
          bar(u,3.104,front-.486,bay-.161,.085,.097,gold,brass);
          for(const k of sides){
            slab(u+k*bay*.393,3.333,front-.486,.048,.481,.049,tea);
            part('wineCurtain',u+k*bay*.223,3.111,front-.486,bay*.434,.825,.886,
              k>0?silk:sea,9);
          }
        }else pendant(u,front-.289,2.404,.473,i?milk:amber,3.557);
      }
      for(const k of sides){
        const u=k*end,depth=v-wall;
        for(const q of sides){
          const c=(back+wall)*.5+q*(wall-back)*.218;
          lattice(d,...at(u+k*.046,1.897,c),(wall-back)*.416,1.881,a+k*turn,amber,q===k);
        }
        bar(u,.854,(wall+back)/2,.318,.146,wall-back,oak);
        bar(u,2.936,(wall+back)/2,.29,.194,wall-back,post);
        for(const h of [.29,.977])bar(u,h,v-depth*.5,.151,.14,depth,post);
        for(let j=1;j<5;j++)slab(u,.63,v-depth*j/5,.078,.662,.076,tea);
        // Loops over the corner posts carry the two existing festoons.
        if(scale){
          const h=(k<0?10.438:10.27)-y,U=k<0?-3.98:4.18,V=k<0?3.74:3.82;
          rod(u,h,front,U,h,V,.121,bronze,brass);
          part('lip',U,h,V,.227,.242,.39,gold,brass);
        }
      }
      if(service==='pour'&&storey===2){
        const h=12.65-y;
        rod(-bay/2,h,front,-1.29,h,2.86,.114,bronze,brass);
        part('lip',-1.29,h,2.86,.212,.231,.39,gold,brass);
      }
    }

    function frontDrapes(){
      const v=front+.197;
      bar(0,3.119,v,2*end+.265,.086,.093,bronze,brass);
      for(const u of columns){
        bar(u,3.134,front+.114,.125,.143,.368,gold,brass);
        part('bead',u,3.097,v+.091,.153,.156,.097,sea,15);
      }
      for(let i=-1;i<=1;i++){
        const u=bay*i;
        if(main&&(!i||supper)){
          const height=i?.893:supper?.599:.704;
          part('vintnerSwag',u,3.148,v,bay,height,.786,silk,41);
        }else if(i||service==='store'){
          for(const k of sides)
            part('wineCurtain',u+k*bay*.212,3.12,v,bay*.42,i<0?.816:.616,.839,
              k===i?sea:silk,k>0?10:9);
        }
      }
      // A projecting timber frame holds two taut, inked gauze screens.
      // A binding closes each seam. The loose streamer hangs below.
      const sign=scale?-bay*.514:supper?bay*.526:-end;
      const z=front+.753,centre=2.564;
      bar(sign,3.186,front+.372,.126,.132,1.13,tea);
      rod(sign,2.853,front,sign,3.158,z-.226,.075,bronze,brass);
      for(const k of sides){
        const u=sign+k*.214;
        rod(u,centre+.444,z,sign,3.159,z,.026,gold,brass);
        bar(sign,centre+k*.432,z,.822,.095,.179,tea);
        bar(sign,centre-.002+k*.399,z,.765,.052,.172,gold,brass);
        bar(sign+k*.345,centre,z,.056,.813,.122,elm);
      }
      part('tablet',sign,centre,z,.686,.833,.116,jade);
      for(const side of sides){
        part('wineGauze',sign,centre,z+.063*side,.639,.748,1,milk,40,side<0?PI:0);
        for(const k of sides){
          bar(sign,centre+k*.377,z+side*.075,.677,.033,.037,bronze,brass);
          bar(sign+k*.319,centre,z+side*.069,.027,.768,.032,tea);
          for(const j of sides){
            const u=sign+k*.349,h=centre+j*.342;
            bar(u,h,z+side*.071,.057,.079,.018,bronze,brass);
            part('bead',u,h,z+side*.084,.024,.024,.019,leaf,brass);
          }
        }
      }
      part('winePennon',sign,centre-.398,z+.024,.614,.449,.623,silk,43);
      for(const k of sides){
        const u=sign+k*.298;
        part('lip',u,centre-.471,z,.086,.111,.174,bronze,brass);
        part('bead',u,centre-.534,z,.072,.095,.072,sea,15);
        part('collar',u,centre-.564,z,.077,.031,.077,gold,brass);
        for(const shape of ['wineTassel','wineThreads'])
          part(shape,u,centre-.572,z,.089,k<0?.236:.213,.089,shape==='wineTassel'?red:0xc74428,42,k*.53);
      }
      for(const k of sides){
        const u=main?k*(end-.337):k*bay;
        const height=k<0?2.561:2.672;
        const v=front+.737;
        bar(u,3.414,front+.397,.147,.134,1.114,tea);
        pendant(u,v,height,k<0?.548:.476,k<0?milk:amber,3.373);
      }
    }

    // A low worktop is open beneath the front runner, with two pinned
    // aprons and a shallow bank of drawers. The drawer pulls stand proud.
    function counter(u,v,W,D,colour,runner=false){
      for(const k of sides)for(const q of sides){
        const x=u+k*(W/2-.15),z=v+q*(D/2-.137);
        bar(x,.485,z,.127,.971,.145,elm);
        bar(x,.094,z,.162,.107,.179,bronze,brass);
      }
      bar(u,.558,v,W-.203,.734,D-.194,colour);
      const f=v+D*.5;
      for(const h of [.224,.653,.876]){
        bar(u,h,f-.066,W-.122,.076,.123,tea);
        if(h!==.653)bar(u,h+.018,f-.004,W-.209,.026,.023,gold,brass);
      }
      for(const k of sides){
        const U=u+k*W*.213;
        bar(U,.421,f-.077,W*.386,.319,.075,oak);
        panel(U,.421,f-.035,W*.358,.274,colour,11);
        const V=f-(k<0&&runner?-.077:.039);
        bar(U,.766,V-.038,W*.402,.158,.177,oak);
        part('tileCap',U,.775,V+.061,.102,.071,.102,gold,brass,0,0,turn);
        part('lip',U,.724,V+.113,.109,.123,.171,bronze,brass);
      }
      bar(u,.971,v,W,.134,D,tea);
      // The rubbed edge catches more light where cups are passed over.
      for(let i=-1;i<=1;i++)
        part('dockBoard',u,1.043,v+i*(D+.015)/3,W+.03,.052,(D+.013)/3,
          i?0x895738:0x966742,35);
      bar(u,.955,f,W-.028,.053,.042,bronze,brass);
      if(runner){
        const U=u+.21*W;
        bar(U,1.076,v,.607,.014,D+.014,silk,27);
        panel(U,1.086,v,.578,D-.027,silk,10,0,0,-turn);
        part('wineCurtain',U,1.084,f+.073,.612,.541,.669,silk,9);
      }
      return 1.069;
    }

    // Alternating open pigeonholes share a single backboard. Shelves can
    // be seen through the gap between the counter and the side shutters.
    function rack(u,v,W,salt,tiers=3){
      bar(u,1.365,v-.312,W,2.731,.107,elm,30);
      for(const k of sides){
        const U=u+k*(W*.5-.062);
        bar(U,1.395,v,.131,2.787,.749,tea);
        bar(U,1.414,v+.382,.086,2.737,.047,bronze,brass);
      }
      const rows=tiers===3?[.306,1.126,1.936]:[.257,1.449];
      bar(u,2.767,v,W+.171,.124,.892,tea);
      panel(u,2.765,v+.452,W+.057,.094,jade,13);
      for(let j=0;j<tiers;j++){
        const h=rows[j],n=tiers===2?2:3;
        bar(u,h-.051,v,W,.102,.759,oak);
        bar(u,h-.061,v+.384,W,.037,.047,gold,brass);
        for(let i=0;i<n;i++){
          const s=(salt+i+j*2)%6,X=u+((i+.5)/n-.5)*(W-.264);
          if(i===1&&j===1&&tiers===3){
            for(let p=0;p<2;p++){
              bar(X,h+.113+p*.212,v+.061,W*.246,.197,.489,tea);
              panel(X,h+.113+p*.212,v+.311,W*.194,.157,sea,11);
            }
          }else{
            const size=(tiers===2?.801:.506)+.038*s;
            crock(X,h,v+.046*sin(i+salt),size,s,(i+j+salt)%3,.114*sin(s+j));
          }
        }
      }
    }

    // A lidded ewer is distinct from the stoppered stock jars. Keep the
    // foot and lid centred on the vessel when turning it on the table.
    function ewer(u,h,v,s,yaw,c){
      for(const name of ['vintnerEwer','vintnerHandle','vintnerSpout'])
        part(name,u,h,v,s,s,s,c,name==='vintnerEwer'?24:15,yaw);
      for(const [dy,D,H] of [[.057,.32,.024],[.606,.21,.026],[.798,.309,.034]])
        part('collar',u,h+dy*s,v,D*s,H*s,D*s,gold,brass);
      part('socket',u,h+.842*s,v,.281*s,.097*s,.281*s,c,15);
      part('finial',u,h+.924*s,v,.082*s,.151*s,.082*s,gold,brass);
    }

    function weighHouse(){
      // One pan hangs from the short arm. The movable weight is on the
      // graduated long arm and the fulcrum is supported from behind.
      rack(-bay,back+1.229,2.399,3);
      rack(bay,back+1.129,2.337,1,2);
      const v=front-.288,h=counter(0,v,bay-.484,1.122,jade);
      const pivot=-.181,z=v-.049;
      for(const [dy,D,H,c,m] of [[.053,.541,.106,tea,wood],[.135,.407,.071,bronze,brass],
          [.222,.246,.122,gold,brass],[.735,.123,1.021,sea,brass],[1.216,.211,.138,gold,brass]])
        part('collar',pivot,h+dy,z-.243,D,H,D,c,m);
      part('finial',pivot,h+1.343,z-.243,.194,.273,.194,gold,brass);
      part('shaft',pivot,h+1.199,z-.104,.09,.428,.09,bronze,brass,0,0,turn);
      const arm=u=>h+1.199+.082*(u-pivot);
      rod(-.993,arm(-.993),z,1.09,arm(1.09),z,.076,tea);
      for(let i=0;i<13;i++){
        const u=.01+i*.077;
        bar(u,arm(u),z,.014,i%3?.082:.112,.081,gold,brass,0,.082);
      }
      for(const u of [-.972,pivot,1.059]){
        part('collar',u,arm(u),z,.146,.148,.146,gold,brass,0,0,turn);
        part('bead',u,arm(u),z+.08,.073,.072,.053,sea,15);
      }
      const U=-.845,B=h+.207,D=.675;
      dish(U,B,z,D,.111,bronze,brass);
      part('wire',U,B+.11,z,D,D,1.636,leaf,brass,0,0,turn);
      crock(U,B+.025,z,.531,0,1,.092);
      for(let i=0;i<3;i++){
        const t=(2*i+1)*PI/3+.224;
        rod(U,arm(U),z,U+.327*sin(t),B+.101,z+.327*cos(t),.014,leaf,brass);
      }
      const weight=.758;
      rod(weight,arm(weight),z,weight,h+.723,z,.027,gold,brass);
      part('lip',weight,h+.667,z,.144,.169,.256,gold,brass);
      part('frustum',weight,h+.449,z,.274,.34,.274,bronze,brass);
      part('collar',weight,h+.301,z,.303,.059,.303,gold,brass);
      part('collar',weight,h+.598,z,.249,.052,.249,jade,brass);
      part('petalDisc',weight,h+.458,z+.121,.13,.13,1,jade,7);
      bowl(.19,h,v+.343,.254,false);
      bowl(.52,h,v+.339,.219);
      // A second, slightly recessed bench for sealing the weighed pots.
      const V=front-.963;
      const H=counter(bay,V,bay-.526,1.159,wine,true);
      crock(bay-.629,H,V-.036,.978,1,0,-.144);
      crock(bay+.523,H+.017,V-.087,.824,0,1,.204);
      dish(bay+.022,H,V+.267,.407,.087,tea,wood);
      for(let j=0;j<4;j++)part('shaft',bay+.016,H+.067+j*.047,V+.267,.217,.047,.217,
        j===3?red:oak,j===3?27:wood);
      // Leave a clear passage along the left of the scale.
      crock(-bay-.721,0,front-.846,1.173,2);
      crock(-bay-.518,0,front-2.055,1.517,2,1,.27);
      crock(-bay-.242,0,back+2.229,.936,4,0,.54);
      pendant(2.657,1.277,2.319,.438,milk,3.564);
    }

    function moonWindow(){
      // A circular opening set between the shutters frames the table.
      // The chord lengths are cut to the inside of the rebated frame.
      const v=wall+.301,h=1.746;
      part('petalDisc',0,h,v,2.503,2.503,1,milk,2);
      part('lip',0,h,v+.039,2.828,2.828,2.524,oak);
      for(const D of [2.409,2.734])part('milled',0,h,v+.125,D,D,1.796,gold,brass);
      for(let i=-3;i<=3;i++){
        const u=.292*i;
        const dy=sqrt(1.212**2-u*u);
        for(const k of sides){
          slab(u,h+k*(dy+.563)*.5,v+.045,.043,dy-.563,.055,tea);
          if(Math.abs(i)<3)slab(k*(dy+.564)*.5,h+u,v+.056,dy-.564,.044,.063,tea);
        }
      }
      for(const k of sides){
        bar(k*.563,h,v+.074,.062,2.168,.081,elm);
        bar(0,h+k*.563,v+.076,2.168,.062,.083,elm);
      }
      bar(0,.467,v+.214,2.92,.127,.846,tea);
      for(const k of sides)
        rod(k*1.083,.069,v-.019,k*1.083,.451,v+.509,.121,oak);
      // A single spray of blossom breaks the symmetry of the moon.
      const base=-.887;
      part('wineFlask',base,.531,v+.379,.51,.718,.51,0x1d4949,26);
      part('collar',base,1.15,v+.379,.174,.035,.174,bronze,brass);
      for(const [x,y,U,H] of [[0,1.171,.099,1.626],[.099,1.626,.457,1.814],
        [.457,1.814,.662,2.144],[.457,1.814,.841,1.778],
        [.099,1.626,-.153,1.859],[-.153,1.859,-.096,2.208],
        [-.153,1.859,-.311,1.896],[.662,2.144,.893,2.24]]){
        rod(base+x,y,v+.379,base+U,H,v+.379,.025,tea);
        if(H<1.7)continue;
        for(let i=0;i<5;i++){
          const t=i*2*PI/5+H;
          part('bead',base+U+.042*cos(t),H+.042*sin(t),v+.386,
            .071,.062,.047,i%2?0xe58963:0xb84331,22,0,t);
        }
        part('bead',base+U,H,v+.414,.054,.054,.036,leaf,brass);
      }
    }

    function supperHouse(){
      const z=front-1.751;
      bar(0,.092,z,3.654,.184,2.452,oak,30);
      bar(0,.105,z+1.228,3.607,.059,.039,bronze,brass);
      bar(0,.199,z,3.433,.03,2.225,0x752d24,27);
      for(const k of sides){
        panel(0,.217,z+k*.979,3.381,.162,tea,13,0,0,-turn);
        const u=k*1.179;
        bar(u,.269,z,.809,.113,.848,tea);
        part('vintnerCushion',u,.391,z,.764,.193,.798,k>0?sea:wine,27);
        for(const q of sides)for(const s of sides)
          part('bead',u+q*.207,.467,z+s*.216,.045,.018,.045,bronze,27);
      }
      // The round table stands on four splayed feet. The rim catches
      // lamplight and casts a thin shadow across the silk mat below.
      for(const k of sides)for(const q of sides){
        rod(k*.391,.221,z+q*.391,k*.278,.753,z+q*.278,.123,tea);
        bar(k*.396,.26,z+q*.396,.153,.09,.153,bronze,brass);
      }
      for(const [dy,D,H,c,m] of [[.69,1.233,.156,elm,wood],[.792,1.453,.086,bronze,brass],
        [.855,1.553,.091,oak,wood],[.901,1.532,.026,gold,brass],[.926,1.483,.031,tea,wood]])
        part('shaft',0,dy,z,D,H,D,c,m);
      const h=.942;
      ewer(.216,h,z-.116,.837,PI-.131,0xe1cfac);
      for(const k of sides){
        const u=k*.432;
        dish(u,h,z+.318,.287,.051,red,wood);
        bowl(u,h+.012,z+.318,.215);
      }
      dish(-.398,h,z-.177,.427,.086,sea,15);
      for(let i=0;i<5;i++){
        const t=i*2*PI/5;
        part('bead',-.398+.103*sin(t),h+.097,z-.177+.098*cos(t),.115,.113,.112,
          i%2?0xbf5225:0xdf9229,27);
      }
      pendant(-.84,z-.728,2.407,.418,amber,3.567);
      // The left-hand bay is a serving bench, the right-hand bay
      // stays clear at the front, with a second place set farther inside.
      const v=front-.752,H=counter(-bay,v,bay-.548,1.26,sea,true);
      crock(-bay-.635,H,v-.078,.942,0,0,.219);
      ewer(-bay+.474,H+.017,v-.119,.628,.338,0x295759);
      for(let i=0;i<3;i++)bowl(-bay-.232+i*.314,H+(i?.017:0),v+.394,.217,i<2);
      rack(-bay,back+1.194,2.253,4,2);
      const u=bay;
      bar(u,.54,.507,1.872,.121,1.127,oak);
      for(const k of sides){
        bar(u+k*.736,.247,.507,.123,.49,1.007,tea);
        bar(u+k*.741,.057,.507,.205,.114,1.026,bronze,brass);
        bar(u,.156,.507+k*.367,1.452,.107,.097,elm);
      }
      crock(u-.462,.602,.317,.627,3,2,.425);
      dish(u+.31,.602,.618,.712,.058,tea,wood);
      for(const k of sides)bowl(u+.31+k*.151,.615,.618,.222,k<0);
      for(const k of sides){
        bar(u+k*.431,.118,1.696,.734,.236,.604,tea);
        part('vintnerCushion',u+k*.431,.301,1.696,.753,.149,.635,silk,27);
      }
      pendant(u,1.554,2.263,.476,milk,3.559);
    }

    function storeRoom(){
      // Wide sealed crocks at the covered delivery end. The two packing
      // chests are strapped across the lid as well as down the front.
      rack(bay,back+1.018,2.339,2,2);
      pendant(bay-.334,.886,2.484,.411,milk);
      pendant(-bay+.458,-.661,2.691,.468,amber);
      for(const k of sides){
        const u=-bay+k*.695;
        bar(u,.404,front-1.551,1.293,.808,1.215,oak,30);
        bar(u,.847,front-1.551,1.326,.096,1.236,tea);
        for(const q of sides){
          const U=u+q*.378;
          bar(U,.429,front-.924,.085,.88,.044,bronze,brass);
          bar(U,.909,front-1.551,.086,.035,1.283,bronze,brass);
        }
        crock(u,.896,front-1.551,k<0?1.152:1.286,k<0?1:4,1,.227*k);
      }
      // Leave the loading aisle clear between the two front crocks.
      for(const i of sides)crock(i*1.094,0,front-1.112,1.191,i<0?0:2,0,.21*i);
      crock(-bay+.383,0,-.884,1.534,2,1);
      const v=front-1.146,h=counter(bay,v,bay-.534,1.053,tea);
      for(let i=-1;i<=1;i++)crock(bay+.656*i,h,v,.672-.166*i,i+1,i+1);
    }

    function pouringRoom(){
      rack(-bay,back+.969,2.173,4);
      rack(bay,back+.986,2.147,2,2);
      for(const k of sides){
        const u=k*bay,v=front-(k<0?.843:1.056);
        const h=counter(u,v,bay-.473,1.109,k<0?jade:wine);
        crock(u-k*.542,h,v,k<0?.923:.754,k<0?3:0,k<0?1:0);
        if(k>0)ewer(u+.37,h,v-.174,.569,.113,0xabb598);
        else crock(u-.341,h,v-.139,.625,4,2,.321);
        for(let i=0;i<3;i++)bowl(u+k*(.061+i*.267),h,v+.343,.176,i>0);
      }
      pendant(0,.663,2.379,.508,milk,3.558);
    }
  }

  for(const [x,z,a,width,depth,floors,service,post,silk] of lots){
    landing(x,z,a?depth:width,a?width:depth);
    const local=frame(x,z,a),levels=[];
    for(let storey=0;storey<floors;storey++){
      const y=2.339+storey*4.407,w=width-storey*.48,l=depth-storey*.37;
      const at=(u,h,v=0)=>local(u,y+h,v);
      const level={x,z,a,at,w,l,y,storey,service,post,silk,upper:storey>0,
        top:storey===floors-1,bay:w*.276,end:w*.414,front:l*.443,back:-l*.405};
      levels.push(level);
      structure(level);
    }
    work.near(x,z,d=>{for(const level of levels)dress(d,level)});
  }
}
