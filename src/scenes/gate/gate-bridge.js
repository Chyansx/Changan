/* Gate at z=0, deck at y=2, water at y=-4. All five openings run
   through the bridge, including the vaults seen in the river reflection. */
function* buildGateBridge(kit){
  const {T,geo,mat,put,box,halo,patch,turned,pole,orb,roundBeam,line,joinery}=kit;
  const {sin,cos,PI,asin}=Math, TAU=2*PI, sides=[-1,1];
  const marble=0xd1c9b8,ivory=0xeee1c7,ash=0xa59e9a,sand=0xbfb5a4;
  const rock=0x777583,slate=0x494b5a,indigo=0x192f40,jade=0x28676a;
  const gold=0xf5b45c,brass=0xcf8842,bronze=0x935331,red=0x9c241a;
  const {stone,metal,masonry}=mat;

  function relief(name,shape,depth,bevel=0){
    geo[name]=new T.ExtrudeGeometry(shape,{depth,curveSegments:5,bevelEnabled:bevel>0,
      bevelSegments:1,bevelThickness:bevel,bevelSize:bevel});
    geo[name].translate(0,0,-depth/2);
  }

  // A segment of one circle gives every voussoir the same taper. The
  // capstone sits further forward and carries a bronze lotus boss.
  const radius=7.4,sweep=asin(6.85/radius),spring=.22-radius;
  const count=23,step=2*sweep/count;
  const vault=new T.Shape();
  vault.moveTo(-8,1.44);vault.lineTo(-8,-5.2);vault.lineTo(-6.85,-5.2);
  for(let i=0;i<=count;i++){
    const a=i*step-sweep;
    vault.lineTo(radius*sin(a),spring+radius*cos(a));
  }
  vault.lineTo(6.85,-5.2);vault.lineTo(8,-5.2);vault.lineTo(8,1.44);vault.closePath();
  relief('bridgeVault',vault,30.42);
  const wedge=new T.Shape();
  wedge.moveTo(-radius*sin(step*.482),radius*cos(step*.482)-radius);
  for(const [r,dir] of [[radius,1],[radius+.67,1],[radius+.67,-1]]){
    wedge.lineTo(dir*r*sin(step*.482),r*cos(step*.482)-radius);
  }
  wedge.closePath();
  relief('bridgeKey',wedge,.43,.018);

  for(let z=20;z<=84;z+=16){
    put('bridgeVault',0,0,z,1,1,1,rock,masonry,-PI/2);
    for(const side of sides){
      for(let i=0;i<count;i++){
        const a=(i+.5)*step-sweep,key=i===(count-1)/2;
        put('bridgeKey',side*15.38,spring+radius*cos(a),z+radius*sin(a),
          1,key?1.38:1,key?1.5:1,key?ivory:[ash,sand,marble,sand][i%4],stone,-PI/2,-a);
      }
      line(t=>{
        const a=t*2*sweep-sweep;
        return [side*15.6,spring+(radius+.55)*cos(a),z+(radius+.55)*sin(a)];
      },count,.042,brass,metal);
      put('boss',side*15.72,.62,z,.55,.55,1,brass,mat.endTile,side*PI/2);
    }
  }
  for(let z=28;z<=76;z+=16){
    box(0,-2.03,z,30.6,6.9,2.25,rock,masonry);
    for(const side of sides){
      // Diamond cutwaters continue below the waterline.
      joinery(side*15.08,-2.31,z,1.93,5.17,1.93,ash,masonry,PI/4);
      joinery(side*15.08,.31,z,2,.23,2,sand,stone,PI/4);
      put('shield',side*15.08,.41,z,2.77,1.44,2.77,marble,stone);
      joinery(side*15.3,1.02,z,.84,.87,1.81,ash,stone);
      joinery(side*15.35,1.31,z,1.39,.39,2.28,marble,stone);
    }
  }
  // Edge courses and projecting seats for the two ceremonial drums.
  box(0,1.668,52,33,.564,82,rock,masonry);
  for(const side of sides){
    for(const [x,y,h,c,k] of [[15.51,1.18,.21,ash,stone],[15.82,1.36,.19,sand,stone],
      [16.18,1.51,.15,slate,masonry],[16.2,1.63,.086,brass,metal]]){
      joinery(side*x,y,52,81.98,h,.62,c,k,PI/2);
    }
    joinery(side*16.92,1.78,24.5,9.30,.44,1.16,marble,stone,PI/2);
    for(let z=20.5;z<=28.5;z+=2){
      joinery(side*16.28,1.45,z,2.35,.34,.61,sand,stone);
      joinery(side*16.01,1.116,z,2.08,.39,.52,ash,stone,0,side*.25);
      joinery(side*15.61,.805,z,1.19,.47,.46,ash,stone);
    }
  }

  // The carpet owns a single continuous UV domain. The bordering stone
  // flags stagger their end joints, with flush brass and jade inlays.
  box(0,1.963,52,8,.074,82,slate,stone);
  box(0,2.018,52,8,.036,82,0xa62319,mat.carpet);
  for(const side of sides){
    box(side*4.34,1.976,52,.68,.076,82,indigo,mat.paving);
    for(const x of [4.048,4.154,4.555,4.632]){
      box(side*x,2.013,52,x===4.048?.067:.027,.018,82,gold,metal);
    }
    for(let z=12;z<=92;z+=2.5){
      box(side*4.35,2.018,z,.221,.015,.221,brass,metal,PI/4);
      box(side*4.35,2.025,z,.138,.01,.138,jade,metal,PI/4);
    }
    const flagColors=[0xb6ac9e,0xbeb4a5,0xb3aca5,0xafa9a2,0xbab2a4];
    for(let i=0;i<5;i++){
      const width=(16.5-4.68)/5,x=side*(4.68+(i+.5)*width);
      for(let j=0;j<=40;j++){
        const start=11+(j-(i%2)*.5)*2.05;
        const lo=Math.max(11,start),hi=Math.min(93,start+2.05);
        if(hi-lo>.01)box(x,1.968,(lo+hi)/2,width-.012,.064,hi-lo-.014,
          flagColors[(j*3+i*2+Math.floor(j/7))%flagColors.length],mat.paving);
      }
    }
  }

  // The paired ruyi-shaped openings are cut all the way through each panel.
  const panel=new T.Shape();
  yield;
  panel.moveTo(-1.035,-.36);panel.lineTo(1.035,-.36);
  panel.lineTo(1.035,.36);panel.lineTo(-1.035,.36);panel.closePath();
  for(const s of sides){
    const hole=new T.Path();
    hole.moveTo(s*.285,0);
    hole.bezierCurveTo(s*.32,.158,s*.45,.218,s*.61,.218);
    hole.lineTo(s*.889,.218);hole.lineTo(s*.889,.095);
    hole.quadraticCurveTo(s*.705,0,s*.889,-.095);
    hole.lineTo(s*.889,-.218);hole.lineTo(s*.61,-.218);
    hole.bezierCurveTo(s*.448,-.218,s*.32,-.158,s*.285,0);
    panel.holes.push(hole);
  }
  relief('bridgeScreen',panel,.18,.022);
  turned('bridgeBud',[[.158,0],[.21,.036],[.21,.068],[.135,.104],[.189,.19],
    [.196,.256],[.167,.33],[.062,.411],[0,.507]],12);

  function balustrade(x,z){
    const length=2.12;
    for(const [y,h,d,c,k] of [[2.09,.18,.83,ash,stone],[2.217,.109,.67,marble,stone],
      [2.333,.134,.355,sand,stone],[3.157,.084,.303,ash,stone],
      [3.23,.077,.366,marble,stone],[3.29,.053,.35,brass,metal],[3.385,.15,.454,ivory,stone]]){
      joinery(x,y,z,length,h,d,c,k,PI/2);
    }
    put('bridgeScreen',x,2.757,z,1,1,1,marble,stone,PI/2);
    for(const f of sides){
      const a=f*PI/2;
      put('boss',x+f*.117,2.757,z,.502,.502,1,brass,mat.endTile,a);
      put('shield',x+f*.123,2.757,z,.127,.228,.127,jade,metal,a);
    }
  }

  // Hexagonal glazed hoods are faceted in plan. Each corner lifts away
  // from its neighbouring eaves, carrying a pendant over the paper light.
  const sector=TAU/6;
  yield;
  function hood(u,t){
    const j=Math.floor(u*6),f=u*6-j,a=j*sector,b=a+sector;
    const r=.123+.764*t, y=.496*(1-t)**2+.16*t**3*(1-2*f)**2;
    return [r*(sin(a)*(1-f)+sin(b)*f),y,r*(cos(a)*(1-f)+cos(b)*f),u*12,t*3];
  }
  patch('bridgeHood',36,6,hood);
  turned('bridgeStand',[[.337,0],[.387,.029],[.384,.092],[.286,.134],[.219,.23],
    [.178,.311],[.154,.87],[.171,.923],[.242,.993],[.397,1.082],[.48,1.12],
    [.542,1.21],[.542,1.25]],12);
  turned('bridgeCrown',[[.191,0],[.197,.058],[.122,.096],[.118,.158],[.169,.229],
    [.13,.304],[.044,.387],[0,.528]],12);

  function lantern(x,z){
    put('bridgeStand',x,3.766,z,1,1,1,indigo,metal);
    for(const [y,r,h,c] of [[3.89,.328,.046,brass],[4.049,.244,.038,gold],
      [4.131,.194,.039,brass],[4.65,.199,.064,brass],[4.828,.394,.036,gold],
      [4.954,.563,.062,brass],[5.04,.566,.102,red],[6.355,.564,.102,red],
      [6.409,.606,.044,gold],[6.91,.166,.136,brass]]){
      pole(x,y,z,r,h,c,c===red?mat.timber:metal);
    }
    const roofY=6.452;
    put('bridgeHood',x,roofY,z,1,1,1,jade,mat.tile);
    put('bridgeCrown',x,6.931,z,1,1,1,gold,metal);
    for(let j=0;j<6;j++){
      const a=j*sector,b=a+sector/2;
      put('panel',x+.45*sin(b),5.72,z+.45*cos(b),.52,1.28,1,0xffc771,mat.paper,b);
      pole(x+.522*sin(a),5.72,z+.522*cos(a),.038,1.305,bronze,metal);
      for(const edge of sides){
        const y=5.72+edge*.511;
        box(x+.457*sin(b),y,z+.457*cos(b),.49,.03,.026,bronze,metal,b);
        put('shield',x+.465*sin(b),y-edge*.082,z+.465*cos(b),.103,.181,.05,brass,metal,b);
      }
      line(t=>{
        const [dx,dy,dz]=hood(j/6,t);
        return [x+dx,roofY+dy,z+dz];
      },6,.03,brass,metal);
      line(t=>{
        const [dx,dy,dz]=hood((j+t)/6,1);
        return [x+dx,roofY+dy,z+dz];
      },6,.034,gold,metal);
      if(j%2===0){
        const X=x+.834*sin(a),Z=z+.834*cos(a);
        pole(X,6.396,Z,.015,.356,brass,metal);
        put('cap',X,6.165,Z,.147,.135,.147,brass,metal);
        orb(X,6.07,Z,.045,gold,metal);
      }
    }
    halo(x,5.72,z,5.05,0xff962f);
  }

  for(const side of sides){
    const x=side*15.65;
    for(let i=0;i<=32;i++){
      const z=12+2.5*i;
      if(z>19.5&&z<29.5)continue;
      if(i<32&&z!==19.5)balustrade(x,z+1.25);
      const light=i%4===0;
      const scale=light?1.43:1;
      for(const [y,h,w,c] of [[2.102,.204,.723,sand],[2.269,.131,.641,ivory],
        [2.925,1.225,.488,marble],[3.516,.124,.577,sand],[3.641,.158,.681,ivory],
        [3.744,.058,.577,ash]]){
        joinery(x,y,z,w*scale,h,w*scale,c,stone);
      }
      if(light)lantern(x,z);
      else put('bridgeBud',x,3.766,z,1,1,1,ivory,stone);
    }
  }

  // A crouching chi at each end of the southern threshold. Two splines
  // control the centre and the changing cross-section of each carving.
  yield;
  function carving(name,sections){
    const spine=new T.CatmullRomCurve3(sections.map(([z,y])=>new T.Vector3(0,y,z)),
      false,'catmullrom');
    const profile=new T.CatmullRomCurve3(sections.map(([, ,w,h])=>new T.Vector3(w,h,0)),
      false,'catmullrom');
    patch(name,24,sections.length*3,(u,t)=>{
      const p=spine.getPoint(t),d=spine.getTangent(t),r=profile.getPoint(t),a=u*TAU;
      return [r.x*sin(a),p.y+d.z*r.y*cos(a),p.z-d.y*r.y*cos(a),u,t];
    },false);
  }
  carving('bridgeChi',[
    [-.94,3.08,0,0],[-.83,3.064,.31,.264],[-.56,3.071,.455,.398],
    [-.244,3.103,.394,.331],[.054,3.205,.459,.422],[.23,3.42,.453,.388],
    [.284,3.67,.393,.334],[.295,3.86,.375,.32],[.295,4.08,0,0]
  ]);
  carving('bridgeMask',[
    [-.154,3.889,0,0],[-.03,3.933,.368,.273],[.23,3.946,.506,.383],
    [.52,3.924,.519,.329],[.734,3.884,.404,.222],[.855,3.868,.327,.164],
    [1.023,3.887,.357,.194],[1.153,3.848,.253,.148],[1.197,3.823,0,0]
  ]);
  carving('bridgeTail',[
    [-.69,2.98,.095,.132],[-.954,3.146,.165,.157],[-1.108,3.467,.134,.142],
    [-1.08,3.753,.149,.133],[-.896,3.895,.119,.097],[-.732,3.813,.084,.078],
    [-.782,3.681,.054,.052],[-.879,3.707,0,0]
  ]);
  function guardian(x,z){
    for(const [y,h,w,d,c,k] of [[2.065,.13,2.02,2.68,ash,stone],
      [2.18,.109,1.938,2.58,marble,stone],[2.33,.214,1.752,2.43,slate,mat.frieze],
      [2.462,.063,1.864,2.52,brass,metal],[2.58,.18,2.021,2.742,marble,stone]]){
      joinery(x,y,z,w,h,d,c,k);
    }
    for(const shape of ['bridgeTail','bridgeChi','bridgeMask'])put(shape,x,0,z,1,1,1,marble,stone);
    const lobe=(dx,y,dz,w,h,d,rx=0,c=marble,k=stone,rz=0)=>
      put('orb',x+dx,y,z+dz,w,h,d,c,k,0,rz,rx);
    lobe(0,3.566,.796,.646,.163,.639,-.122);
    lobe(0,3.68,.81,.58,.151,.608,-.063,slate);
    orb(x,3.667,z+1.046,.124,brass,metal);
    put('shield',x,4.105,z+.741,.124,.219,.09,jade,metal,0,0,-.554);
    for(const s of sides){
      // Haunches, bent forelegs and the three toes of each paw.
      lobe(s*.362,3.048,-.526,.481,.782,.755,.423);
      lobe(s*.458,2.789,-.318,.414,.277,.636);
      lobe(s*.344,3.074,.314,.36,.837,.428,-.347);
      lobe(s*.374,2.801,.57,.453,.308,.544);
      for(let n=-1;n<=1;n++)lobe(s*.378+n*.125,2.755,.781-.039*n*n,.134,.19,.257,.127,ivory);
      // Brow ridge, dark inset eye, nostril and a curled, bifurcated horn.
      lobe(s*.349,3.985,.724,.195,.191,.153,0,slate);
      orb(x+s*.349,3.996,z+.786,.055,brass,metal);
      lobe(s*.327,4.092,.644,.379,.142,.292,-.231,ivory,stone,s*.376);
      lobe(s*.175,3.958,1.121,.153,.074,.087,0,rock,stone,s*.265);
      lobe(s*.44,3.84,.49,.272,.437,.501,.421);
      lobe(s*.418,4.117,.103,.287,.259,.537,.51,ivory);
      line(t=>[x+s*(.274+.123*sin(PI*t)),4.182+.432*t+.053*sin(t*TAU),z+.23-.562*t],
        11,t=>.123-.111*t,ivory,stone);
      line(t=>[x+s*(.371+.149*t),4.376+.21*t,z-.014+.086*t],5,t=>.074-.065*t,ivory,stone);
      for(let j=0;j<3;j++){
        line(t=>[x+s*(.412+.094*sin(t*PI)-j*.02),3.988-j*.21-.056*sin(t*TAU)+.12*t,
          z+.202-j*.018-.635*t],9,t=>.115-.1*t,sand,stone);
      }
      line(t=>[x+s*(.24+.394*sin(t*2.18)),3.84-.19*sin(PI*t)+.084*t,
        z+1.092-.58*t],14,t=>.043-.029*t,ivory,stone);
      roundBeam([x+s*.209,3.739,z+.939],[x+s*.209,3.6,z+.946],.035,ivory,stone);
    }
  }
  for(const s of sides)guardian(s*9,89);
}
