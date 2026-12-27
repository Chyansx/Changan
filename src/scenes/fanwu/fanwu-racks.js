// A row is set into the back half of each trestle. The long feet and
// pierced knees run forward, leaving the hanging silk clear of the timber.
function fanwuRacks(work){
  const {T,geo,mat,put,turned,sides,tassel}=work;
  const {PI}=Math;
  const ink=0x202628,oak=0x3c2c29,jade=0x234039,green=0x376054;
  const brass=0xad814b,bronze=0x795439,gold=0xe4ba73,silver=0xc9cebf,pewter=0x879c9e;
  const black=mat.blackwood,paint=mat.jadePaint,metal=mat.steel,gilt=mat.gilt;

  // Shoulder, foot socket and two fillets. Both open ends of a turned
  // moulding return into the timber or metal it encircles.
  function lathe(name,profile,steps){
    turned(name,profile,steps);
    // Three r160 leaves the last row at the length of the profile chord.
    geo[name].normalizeNormals();
  }
  lathe('fwRackFoot',[[.061,0],[.074,.015],[.074,.032],[.051,.043],
    [.045,.084],[.036,.098],[.017,.101]],12);
  lathe('fwRackCup',[[.017,-.118],[.028,-.11],[.031,-.087],[.042,-.077],
    [.044,-.049],[.036,-.031],[.053,-.013],[.054,.001],[.033,.012],[.014,.016]],12);
  lathe('fwRackLip',[[.026,-.014],[.047,-.008],[.048,.005],[.039,.013],[.024,.015]],12);

  const knee=new T.Shape([
    [.025,.121],[.518,.121],[.518,.168],[.447,.175],[.414,.204],
    [.394,.255],[.362,.277],[.321,.276],[.295,.257],[.279,.232],
    [.22,.252],[.174,.314],[.148,.401],[.146,.493],[.109,.537],[.025,.556]
  ].map(([x,y])=>new T.Vector2(x,y)));
  const opening=new T.Path();
  opening.moveTo(.086,.189);
  opening.lineTo(.086,.413);
  opening.bezierCurveTo(.137,.316,.129,.233,.253,.189);
  opening.closePath();
  knee.holes.push(opening);
  geo.fwRackKnee=new T.ExtrudeGeometry(knee,{depth:.078,steps:1,curveSegments:6,
    bevelThickness:.004,bevelSize:.003,bevelSegments:1}).translate(0,0,-.039);

  function trestle(x,z,yaw,w,d,bar){
    const {at,lay}=courtBay(work,x,z,yaw);
    const post=w/2-.088;
    for(const side of sides){
      const u=side*post;
      lay('plate',u,.026,-.018,.168,.052,.854,ink,black);
      lay('plate',u,.086,-.019,.146,.082,.815,oak,black);
      for(const t of sides){
        lay('plate',u,.086,-.013+t*.349,.155,.079,.046,bronze,metal);
        lay('plate',u,.11,-.012+t*.349,.16,.021,.029,brass,gilt);
      }
      put('fwRackKnee',...at(u,.001,d),1,1,1,jade,paint,yaw-PI/2);
      put('pole',...at(u,.212,d+.342),.065,.099,.065,bronze,metal,yaw,PI/2);
      put('pin',...at(u,.212,d+.342),.036,.107,.036,gold,gilt,yaw,PI/2);
      // The square tenons continue through both rails and emerge above
      // the upper pair. An inset pin ties each cheek to the through post.
      lay('stile',u,(bar+.21)/2,d,.104,bar-.05,.154,ink,black);
      lay('plate',u,bar+.088,d,.084,.042,.125,jade,paint);
      for(const [y,h] of [[.309,.089],[bar-.106,.102]]){
        lay('plate',u,y,d,.115,h,.164,green,paint);
        lay('plate',u,y+.018,d,.12,.022,.171,brass,gilt);
      }
      for(const t of sides){
        lay('plate',u,bar,d+t*.086,.14,.114,.033,bronze,metal);
        lay('plate',u,bar,d+t*.104,.064,.064,.021,jade,paint,PI/4);
        lay('pin',u,bar,d+t*.114,.036,.035,.036,gold,gilt,0,PI/2);
      }
    }
    lay('rail',0,.197,d,w-.017,.149,.226,ink,black);
    lay('rail',0,.271,d,w-.046,.025,.201,jade,paint);
    // Split rails leave a continuous open channel between the two cheeks.
    for(const t of sides){
      lay('rail',0,.202,d+t*.112,w-.293,.067,.021,jade,paint);
      lay('rail',0,.226,d+t*.125,w-.322,.013,.013,bronze,gilt);
      lay('rail',0,bar,d+t*.058,w,.093,.057,ink,black);
      lay('rail',0,bar+.023,d+t*.085,w-.313,.026,.016,green,paint);
      lay('rail',0,bar-.027,d+t*.086,w-.313,.012,.009,brass,gilt);
    }
    return {at,lay};
  }

  // Each relief is cast once in its own upright plane. The raised wires
  // follow the rolled face of a leaf, even on the returning feather.
  function ornament(id){
    const {leaf,pair,finish}=courtCasting(work,'fwRack'+id);
    const spine=[[0,.0045,brass]],rims=[[-.79,.004,silver,metal],[.79,.004,silver,metal]];
    if(id==='Willow'){
      leaf([[0,-.008,0,.022,.02],[-.01,.117,0,.024,.019],[-.054,.245,.012,.047,.023],
        [-.069,.376,.016,.033,.017],[-.119,.503,.011,.02,.013],[-.157,.59,0,.004,.004]],
        silver,metal,spine,2);
    }else if(id==='Wing'){
      leaf([[0,-.009,0,.024,.022],[.01,.142,0,.058,.029],[.012,.292,.008,.093,.034],
        [-.018,.423,.013,.093,.027],[-.066,.519,.022,.057,.016],[-.155,.593,.028,.006,.005]],
        silver,metal,[[.11,.006,pewter,metal],[-.673,.005,brass],[.77,.0035,gold]],3);
      leaf([[-.023,.071,0,.017,.019],[-.068,.139,.008,.024,.014],
        [-.072,.224,.01,.016,.011],[-.1,.29,.008,.004,.004]],pewter,metal,spine,2);
    }else if(id==='Pearl'){
      lathe('fwRackPearl',[[.021,.027],[.058,.071],[.093,.101],[.11,.156],[.113,.202],
        [.095,.252],[.051,.298],[.021,.321],[.012,.351]],20);
      lathe('fwRackEquator',[[.101,.153],[.112,.155],[.118,.166],[.118,.184],
        [.112,.194],[.105,.194]],20);
      pair([[.028,.045,0,.014,.011],[.081,.09,.015,.017,.012],
        [.11,.136,.018,.009,.009],[.122,.193,.02,.003,.004]],bronze,gilt,[],2);
      leaf([[0,.274,0,.03,.029],[0,.345,0,.026,.021],[0,.446,0,.003,.003]],gold,gilt,[],2);
    }else{
      const dragon=id==='Dragon',bud=id==='Lotus';
      leaf([[0,-.012,0,.024,.023],[0,.139,0,.021,.022],
        [.002,.23,.001,bud ? .053:.039,.024],[.004,.338,.004,bud ? .048:.033,.02,.15],
        [.006,.464,.005,.023,.014,.09],[0,.592,0,.003,.003]],
        dragon?silver:0xb4c4c1,metal,bud?rims:spine,2);
      if(dragon){
        // Brow and muzzle of the silver animal mask curl away from the leaf.
        leaf([[0,.006,0,.023,.022],[-.02,.074,.009,.029,.031],
          [-.01,.13,.013,.043,.037],[.029,.151,.019,.034,.032],
          [.072,.14,.019,.019,.021],[.091,.153,.019,.012,.018]],
          pewter,metal,[[.42,.004,gold]],2);
        leaf([[.018,.148,.015,.024,.027],[-.015,.181,.014,.019,.024],
          [-.05,.197,.012,.013,.018],[-.076,.243,.007,.004,.005]],silver,metal,spine,2);
      }else if(bud){
        pair([[.009,.011,0,.014,.016],[.033,.074,.002,.016,.013],
          [.04,.132,.005,.012,.01],[.032,.198,0,.004,.004]],brass,gilt,[],2);
      }else{
        leaf([[.008,.091,0,.012,.015],[.064,.151,0,.014,.012],[.067,.222,.001,.019,.013],
          [.038,.292,.001,.011,.009],[.045,.361,.003,.003,.003]],silver,metal,spine,2);
        leaf([[-.004,.145,0,.018,.017],[-.047,.211,.002,.013,.011],
          [-.054,.291,.007,.01,.009],[-.077,.369,.01,.003,.004]],brass,gilt,[],2);
      }
    }
    return finish;
  }
  const crowns={Lotus:ornament('Lotus'),Dragon:ornament('Dragon'),
    Willow:ornament('Willow'),Wing:ornament('Wing'),Pearl:ornament('Pearl'),Sprig:ornament('Sprig')};

  // Empty return stand in front of the bronze screen. The sockets line
  // up with the open notches, including the three plain staves still in it.
  const [X,Z,A,W]=fanwuPlan.rail;
  const low=courtBay(work,X,Z,A);
  for(const sign of sides){
    const u=sign*(W/2-.112);
    low.lay('plate',u,.056,0,.118,.112,.518,oak,black);
    low.lay('stile',u,.539,0,.091,1.012,.166,oak,mat.lacquer);
    for(const y of [.117,.858,.979])low.lay('plate',u,y,0,.109,.039,.181,bronze,metal);
    for(const t of sides)low.lay('plate',u,.063,.222*t,.125,.093,.034,brass,gilt);
  }
  low.lay('rail',0,.141,0,W-.111,.167,.221,jade,paint);
  low.lay('rail',0,.82,-.072,W,.121,.067,oak,mat.lacquer);
  low.lay('rail',0,.862,-.031,W,.012,.021,brass,gilt);
  for(let j=0;j<=9;j++){
    const u=(j-4.5)*.218;
    low.lay('plate',u,.824,.029,.061,.117,.138,jade,paint);
    low.lay('plate',u,.832,.099,.047,.066,.016,bronze,metal);
    if(j===9)break;
    low.lay('pole',u+.109,.227,0,.103,.021,.103,bronze,metal);
    low.lay('pole',u+.109,.236,0,.081,.008,.081,ink,black);
    if(j!==3&&j!==6&&j!==7)continue;
    const h=j===6?1.288:j===3?.998:1.183;
    low.lay('pole',u+.109,.227+h/2,0,.047,h,.047,oak,mat.bamboo);
    low.lay('pole',u+.109,h+.205,0,.055,.057,.055,bronze,metal);
  }

  // Local stations along the three rails, drop below the rack's highest
  // ornament, and the turn of each face towards its aisle.
  const rows=[
    [[-.952,0,'Lotus',.81],[-.461,.022,'Dragon',.49],[-.139,.076,'Lotus',.73],
      [.264,.087,'Dragon',.62],[.503,.123,'Lotus',.87],[.748,.085,'Lotus',.64]],
    [[-.49,0,'Dragon',.57],[-.255,.036,'Lotus',.32],[.125,.042,'Lotus',.65],
      [.403,.047,'Dragon',.44],[.626,.05,'Lotus',.39],[.813,.069,'Sprig',.52]],
    [[-1.023,.038,'Willow',-.62],[-.793,0,'Wing',-.76],[-.533,.134,'Pearl',-.58],
      [-.233,0,'Sprig',-.87],[-.028,0,'Dragon',-.65],[.31,.078,'Lotus',-.74],
      [.587,.032,'Sprig',-.56]]
  ];
  fanwuPlan.stands.forEach(([x,z,yaw,w,h],rack)=>{
    const east=rack===2,d=[-.209,-.246,-.29][rack],bar=east?1.124:1.34;
    const {lay,at}=trestle(x,z,yaw,w,d,bar);
    rows[rack].forEach(([u,drop,id,angle],i)=>{
      const base=h-drop-(id==='Pearl' ? .446 : .592),a=yaw+angle;
      const stem=base+.033-.269;
      lay('pole',u,.269+stem/2,d,.044,stem,.044,i%2?0x502a23:0x25262a,i%2?mat.lacquer:black);
      lay('fwRackFoot',u,.274,d,1,1,1,bronze,metal);
      lay('fwRackLip',u,.349,d,1,1,1,brass,gilt);
      for(const y of [bar-.06,bar+.06]){
        lay('pole',u,y,d,.064,.032,.064,bronze,metal);
        lay('pole',u,y+.008,d,.069,.01,.069,brass,gilt);
      }
      lay('fwRackCup',u,base,d,1,1,1,bronze,metal);
      lay('fwRackLip',u,base-.05,d,1,1,1,gold,gilt);
      const p=at(u,base,d);
      crowns[id](...p,a);
      if(id==='Dragon'){
        const mask=courtBay(work,p[0],p[2],a);
        for(const s of sides)mask.lay('bead',.023,base+.154,.018+s*.033,
          .022,.021,.016,gold,gilt);
      }
      if(id==='Pearl'){
        lay('fwRackPearl',u,base,d,1,1,1,0xd5a653,gilt);
        lay('fwRackEquator',u,base,d,1,1,1,brass,gilt);
      }
      if(!east){
        lay('bead',u,base-.061,d+.044,.059,.059,.058,brass,gilt);
        tassel(...at(u,base-.067,d+.052),.145,.43+.022*(i%3),
          i%2?0xa52429:0x8c1c26,yaw+(i%2 ? .36 : -.57));
      }
    });
  });
}
