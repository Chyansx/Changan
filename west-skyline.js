// A street tree uses one shared spray of curled ginkgo fans.
function westGinkgo(kit,shop,random){
  const {geo,sheets,surfaceGeometry,put,mat}=kit;
  const {sin,cos,PI}=Math,tau=2*PI;
  const wood=createTreeBranches(kit);
  // Seven tapered twigs per spray. Each blade starts on a twig, with a
  // curled edge and the two lobes divided by a notch at the tip.
  const xyz=[],uv=[],idx=[];
  const fan=[[0,0],[-.471,.774],[-.816,1.268],[-.611,1.523],
    [-.28,1.652],[.006,1.379],[.313,1.719],[.673,1.491],[.879,1.118]];
  const leafIndex=[];
  for(let i=2;i<fan.length;i++)leafIndex.push(0,i-1,i);
  geo.fallen=surfaceGeometry(fan.flatMap(([u,v])=>[u,.187*u*u,v-.877]),fan.flat(),leafIndex);
  sheets.add('fallen');
  function point(a,r){
    return [r*cos(a),r<.36?.536*r:.193-.581*(r-.36),r*sin(a)];
  }
  for(let j=0;j<7;j++){
    const a=j*2.39996;
    for(const r of [0,.36,.91]){
      const [x,y,z]=point(a,r),w=.013-.011*r,k=xyz.length/3;
      for(const s of [-1,1]){
        xyz.push(x+w*sin(a)*s,y+.37*w*s,z-w*cos(a)*s);
        uv.push(0,-1);
      }
      if(r)idx.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  for(let i=0;i<37;i++){
    const a=(i%7)*2.39996,r=.117+.138*Math.floor(i/7)+.077*random();
    const s=.069+random()*.095,[x,y,z]=point(a,r);
    const b=PI/2-a+(i%2?1:-1)*(.538+random()*1.147);
    const pitch=.243*(random()-.5),h=.747+random()*.539,tilt=.713-random()*1.296;
    const k=xyz.length/3;
    for(const [u,v] of fan){
      xyz.push(x+s*(u*cos(b)+v*sin(b)),y+s*(v*tilt+pitch*u-u*u*.414),z+s*(v*cos(b)-u*sin(b)));
      uv.push(u,v*h);
    }
    for(const j of leafIndex)idx.push(k+j);
  }
  geo.sprig=surfaceGeometry(xyz,uv,idx);
  sheets.add('sprig');
  const autumn=[0xbd6818,0xe7a11a,0xbf7416,0xf4b530,0xc5770c];
  const green=[0x214739,0x436b3a,0x416139,0x577647,0x718142];
  for(const [x,z,scale,fall] of [[-8.796,28.972,.877,0],[8.551,28.655,1.1,1],
    [-8.691,45.459,1.263,1],[8.617,54.146,.917,0],[-11.989,9.114,.802,1],
    [20.73,9.72,1.516,0],[-18.217,-12.431,1.834,0],[15.369,-14.024,1.642,1]]){
    const side=-Math.sign(x),c=fall?autumn:green;
    const p=(u,y,v)=>[x+side*u*scale,y*scale,z+v*scale];
    const trunk=wood.limb(p(0,.061,0),p(.371,2.742,.542),p(.773,6.242,-.336),.341*scale);
    for(let i=0;i<13;i++){
      const a=i*2.398,r=i<10?1.341+random()*1.429:random();
      const u=r*sin(a)+.872,v=r*cos(a),y=8.634-.961*r+random();
      const start=trunk.getPoint(.419+.535*random()).toArray(),end=p(u,y,v);
      wood.limb(start,p(u*.773,y-1.631,v*.453),end,scale*(.073+random()*.067));
      for(let j=0;j<6;j++){
        const b=j*2.456+a,X=u+cos(b)*.927,Y=y+1.381*random()-.339,Z=v+sin(b)*.822;
        const tip=p(X,Y,Z);
        if(j%2===0)wood.limb(end,p(.5*(u+X),y,.5*(v+Z)),tip,.028*scale);
        else kit.beam(...end,...tip,.029*scale,0x654332);
        const w=scale*(.691+.633*random());
        put('sprig',...tip,w,w*.907,w,c[Math.floor(random()*5)],mat.leafGold,b,(random()-.5)*.474);
      }
    }
    put('pole',x,.312,z,1.797,.399,1.797,0x837b70,mat.block);
    put('pole',x,.494,z,1.517,.059,1.517,0x4b3228,mat.slab);
    if(fall&&z>20){
      for(let j=0;j<66;j++){
        const d=random()*3.538,a=random()*tau;
        const X=x+side*(3.77+d*cos(a)),Z=z+d*sin(a);
        if(Math.abs(Math.abs(X)-westPlan.drain)<.57)continue;
        put('fallen',X,westPlan.street+.013,Z,.067,.053,.083,c[j%5],mat.leafGold,a,.115);
      }
      shop.lamp(...p(1.399,4.131,.341),.616,.926,0xff7534,1.395);
    }
  }
  wood.finish(0x5d3931);
}

function buildWestHorizon(kit,shop,spans){
  const {box,put,beam,mat,sides}=kit;
  const {roof,wine,red,teal,brown,bronze,brass,gilt,cream}=shop;
  const {metal}=mat;
  const {PI,abs,sin}=Math;
  let seed=97241;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  westGinkgo(kit,shop,random);

  const clays=[0xbf886a,0xd1b394,0x975338,0xeac69d,0xa66040,0xd99163,0xc69c86];
  const roofs=[0x334756,0x294154,0x475256,0x295151,0x313c49,0x34404a];
  // Street walls have real reveals. The upper storey, lit paper and
  // balcony sit on separate planes. More distant bays share a facade.
  function block(x,z,w,d,h,stories,angle,kind){
    const p=shop.frame(x,0,z,angle);
    const col=roofs[Math.floor(random()*roofs.length)];
    const wall=clays[Math.abs(Math.round(3.13*x+z))%clays.length];
    const range=Math.hypot(x,z-26);
    const near=range<73;
    const accent=[0x193435,0x4b2b24,0x402524,0x783528][kind];
    const body=(u,v,t,l,b,k,c,m=0)=>box(...p(u,v,t),l,b,k,c,m,angle);
    for(let j=0;j<stories;j++){
      const y=h+j*4.592,s=1-.078*j,W=w*s,D=d*s,H=j?4.803:y;
      const high=2.539+.546*sin(z*.321+x*.19)-.16*j;
      const fascia=j===0?wall:0x853324;
      body(0,y-.5*H,0,W*.897,H,D*.896,fascia,near?mat.lime:mat.facade);
      body(0,y-.463,0,W*.982,.716,D*.978,0x442327);
      body(0,y-.313,0,W*1.012,.192,D*.998,accent);
      roof(x,y,z,W*1.142,D*1.177,high,false,angle,'wardRoof',col);
      if(!near)continue;
      if(!j)body(0,.522,0,W*.91,1.039,D*.92,0x726865,mat.block);
      const n=kind===0?5:3,colWidth=W*.871/n;
      for(const t of sides){
        // Small hoists and hip terminals separate overlapping silhouettes.
        const ridge=high*1.019+y;
        beam(...p(t*W*.293,ridge,0),...p(t*(W*.301+.716),ridge+.548,0),.241,0x45564e);
        body(0,y-.791,D*.468*t,W*.944,.294,.463,0x5c3123);
        body(0,y-.997,D*.478*t,W*.938,.101,.283,0xb07332,metal);
        for(const u of sides){
          body(.447*W*u,y-H*.5,D*.445*t,.246,H,.249,0x692d20);
          beam(...p(.418*W*u,y-1.436,.446*D*t),...p(.537*W*u,y+.046,.554*D*t),.217,0x452520);
        }
        for(let k=0;k<n;k++){
          const u=(k-(n-1)*.5)*colWidth;
          body(u,y-2.119,D*.449*t,colWidth*.867,1.826,.199,0x331b1a);
          body(u,y-2.129,D*.459*t,colWidth*.776,1.623,.137,0xa58a61,mat.lattice);
          body(u,y-3.123,D*.474*t,colWidth*.98,.189,.384,wine);
          if(kind===0)continue;
          body(u,y-2.113,D*.47*t,.118,1.799,.145,accent);
          body(u+colWidth*.46,y-2.137,D*.464*t,.173,2.414,.223,accent);
        }
        body(.454*W*t,y-2.246,0,.161,2.035,D*.744,0x382623);
        body(.461*W*t,y-2.238,0,.136,1.785,D*.677,0xb89972,mat.lattice);
        body(.464*W*t,y-3.3,0,.313,.163,D*.809,accent);
        if(j||H<6.677)continue;
        const porch=y-3.687;
        body(0,porch,D*.486*t,W*.996,.269,D*.198,accent);
        body(0,porch+.206,D*.489*t,W*1.014,.185,D*.213,col,mat.patina);
        body(W*.473*t,porch,0,W*.109,.292,D*.917,accent);
        body(0,(porch+.383)*.5,D*.454*t,W*.841,porch-.391,.16,0x49251f,mat.facade);
        for(let k=-2;k<=2;k++){
          body(k*.214*W,porch*.497,D*.538*t,.221,porch,.247,wine);
          if(k%2===0)continue;
          put('bead',...p(k*.214*W,porch-.667,D*.579*t),.47,.793,.47,kind===2?0xefa047:0xea5329,mat.wick);
        }
        if(kind>0){
          body(0,porch+1.029,D*.569*t,W*.927,.122,.137,0x80351d);
          for(let k=-3;k<=3;k++)body(k*W*.151,porch+.61,D*.566*t,.131,1.01,.145,wine);
        }
      }
    }
  }
  seed=713927;
  const {towers}=westPlan;
  for(let j=-11;j<=11;j++)for(let i=-10;i<=10;i++){
    const x=i*16.261+2.117*(random()-.5),z=j*13.722+1.721*(random()-.5);
    const r=Math.hypot(x,z-17);
    if(r>165||abs(x)<25&&z>-11&&z<82||abs(x)<51&&abs(z)<8.32)continue;
    if(abs(x)<24&&z>-29&&z<-9||towers.some(([u,v])=>abs(u-x)<10&&abs(v-z)<9))continue;
    const angle=random()<.236?PI/2:0;
    const width=(angle?10.121:11.362)+random()*(angle?1.442:1.884);
    const depth=(angle?10.25:8.242)+random()*1.94;
    const hw=(angle?depth:width)*.565+1.738,hd=(angle?width:depth)*.58+1.738;
    let height=5.382+random()*5.693;
    let n=random()<.619?1:random()<.827?2:3;
    // Route buildings around the actual pier positions. A low building
    // may sit under a clear span, but its ridge must never pierce it.
    let ceiling=Infinity;
    for(const span of spans)if(abs(x-span.x)<hw&&abs(z-span.z)<hd){
      ceiling=Math.min(ceiling,span.pier?0:span.y-5.34);
    }
    if(ceiling<4.34)continue;
    height=Math.min(ceiling,height);
    while(n>1&&height+(n-1)*4.592>ceiling)n--;
    block(x,z,width,depth,height,n,angle,Math.floor(4*random()));
  }
  westBackLanes(kit,shop,random);
  // Covered loading sheds behind the berth seen at eye level from the
  // platform. They close the block without enclosing the road to the sky.
  for(const s of sides){
    // The two upturned corners clear the first turn of the freight stair.
    const x=9.616*s,z=-20.876;
    box(x,4.281,z,15.428,8.562,7.693,0xaa6547,mat.lime);
    for(const i of [-2,-1,0,1,2]){
      const X=x+i*3.091;
      box(X,4.13,z+3.934,2.922,6.237,.224,cream,mat.lattice);
      shop.column(X-1.392,.137,z+4.231,8.53,.396,red);
      shop.lamp(X,5.993,z+4.893,.689,1.068,0xffb551,1.209);
    }
    box(x,7.36,z+4.036,15.94,.731,1.124,teal,mat.frieze);
    roof(x,8.935,z,18.365,11.761,3.831);
    shop.board(s>0?31:7,x,6.988,z+4.954,4.327,1.377);
  }
  // Squared cargo towers with projecting galleries and a smaller lantern
  // hall at the top. Their compass arms vary in heading and height.
  function tower(x,z,h,a,wide){
    const p=shop.frame(x,0,z,a),s=wide?1.374:.869;
    const b=(u,y,v,w,H,d,c,k=0)=>box(...p(u*s,y,v*s),w*s,H,d*s,c,k,a);
    b(0,h*.5,0,5.81,h,5.86,0x674038,mat.facade);
    for(const u of sides)for(const v of sides){
      b(3.119*u,h*.49,3.119*v,.467,h*.964,.478,brass,metal);
      beam(...p(3.131*u*s,h-11.614,2.943*v*s),...p(7.613*u*s,h-4.324,4.571*v*s),.824,teal);
    }
    for(const y of [h*.488,h-4.718,h]){
      b(0,y,0,wide?15.339:12.31,.949,11.366,0x6f2922);
      b(0,y+.496,0,wide?15.842:12.562,.287,11.733,teal,mat.frieze);
      b(0,y+.713,0,wide?16.141:12.778,.174,12.102,bronze,metal);
      b(0,y+1.945,0,8.726,2.483,7.274,0xd0ac79,mat.lattice);
      for(const t of sides){
        b(0,y+1.614,5.382*t,11.751,.164,.171,red);
        b(5.797*t,y+1.614,0,.157,.164,10.736,red);
        for(let j=-3;j<=3;j++){
          b(1.94*j,y+1.149,5.382*t,.148,1.17,.161,bronze,metal);
          if(j%2===0)b(1.844*j,y+1.97,4.143*t,.341,2.631,.339,wine);
        }
      }
      roof(x,y+3.447,z,s*14.067,s*11.673,2.831,false,a);
    }
    b(0,h+6.489,0,3.913,5.676,3.91,wine);
    b(0,h+8.32,0,4.096,1.237,4.214,cream,mat.lattice);
    const close=Math.hypot(x,z-24)<81&&z>48;
    roof(x,h+9.298,z,8.741*s,8.737*s,3.661,true,a,close?'crownRoof':'shopRoof',0x314250);
    put('pole',x,h+13.217,z,.349,6.974,.349,bronze,metal);
    put('shield',x,h+17.084,z,1.174,3.294,1.134,gilt,metal);
    if(wide){
      for(const t of sides){
        b(9.418*t,h-4.279,0,13.011,1.006,2.32,0x274747);
        b(9.479*t,h-3.847,0,13.163,.171,2.419,bronze,metal);
        for(const side of sides){
          beam(...p(6.21*t*s,h-7.794,side*.914*s),...p(12.93*t*s,h-4.527,side*.914*s),.319,bronze,metal);
          beam(...p(5.11*t*s,h+2.537,side*1.617*s),...p(15.664*t*s,h-3.493,side*.924*s),.139,0x44322c);
          for(let i=0;i<5;i++){
            beam(...p((7.38+i*1.372)*t*s,h-4.713,side*1.196*s),
              ...p((8.052+i*1.372)*t*s,h-3.854,side*1.196*s),.143,brass,metal);
          }
          const pulley=p(14.42*t*s,h-3.513,s*1.399*side);
          put('pole',...pulley,1.785,.214,1.785,teal,mat.patina,a,0,PI/2);
          put('bead',...p(14.42*t*s,h-3.513,s*1.531*side),.675,.675,.3,brass,metal,a);
        }
        b(14.46*t,h-3.412,0,2.524,1.403,2.92,brass,metal);
        beam(...p(3.679*t*s,h-11.557,0),...p(14.519*t*s,h-4.117,0),.539,red);
        beam(...p(4.294*t*s,h+3.284,0),...p(14.769*t*s,h-3.461,0),.112,bronze,metal);
        for(const s0 of sides){
          b(13.283*t,h-10.213,s0*.58,.096,10.929,.095,brown);
          b(13.283*t,h-16.128,s0*.54,1.832,1.763,.11,bronze,metal);
        }
        b(13.283*t,h-16.113,0,1.791,1.744,1.537,0xb7703a,mat.board);
        b(13.283*t,h-16.939,0,2.047,.261,1.92,wine);
      }
    }
  }
  for(const t of towers)tower(...t);
}

// Glimpses into the alleys between the main street and the freight line.
// Low trees, covered storage yards and banners interrupt long rows of roofs.
function westBackLanes(kit,shop,random){
  const {box,put,sides,beam,patch,mat}=kit;
  const {PI,cos,sin,sqrt,abs}=Math;
  const {wine,teal,bronze,brown}=shop;
  const shapes=[[0x4c6b3c,0x334f38,0x476949],[0x94943b,0x647d46,0x637850],
    [0xac542a,0xdb7c1b,0xbb6235],[0x404e3b,0x38574e,0x285543]];
  // Curled sprays, in different planes around an open branch centre.
  patch('laneCanopy',4,3,(u,v)=>{
    const x=u-.5,y=v-.5;
    return [x,y*.72,.254*y-.621*x*x-.243*y*y,u,v];
  });
  for(const s of sides){
    for(let j=0;j<32;j++){
      const z=-47+j*4.877;
      if(abs(z)<4||j%4===0)continue;
      const x=s*(j%3===0?40.838:24.457)+random()-.5;
      const h=4.47+random()*6.815,r=1.111+.096*h;
      const palette=shapes[Math.floor(random()*4)];
      box(x,h*.45,z,.366,h*.876,.36,0x493427);
      for(let i=0;i<23;i++){
        const angle=i*2.39996,rad=r*1.052*sqrt(i/23);
        const X=x+rad*sin(angle),Z=z+rad*cos(angle),Y=h+r*(random()-.206)-.884*rad;
        if(i%6===0)beam(x,h*.621,z,X,Y-.645,Z,.148,0x422c22);
        const size=r*(1.46+.73*random());
        put('laneCanopy',X,Y,Z,size,size*.94,size,palette[i%3],mat.canopy,
          angle,.847*(random()-.5),-.223-1.037*random());
      }
    }
    for(const [i,z] of [-57,-34,3,17,35,57,82].entries()){
      const x=s*(i===2?34.11:46.31);
      const ht=3.762+random()*1.913;
      if(i!==2){
        box(x,ht*.389,z,8.57,ht*.758,4.565,0xc38a64,mat.facade);
        shop.roof(x,ht*.774,z,10.682,5.763,1.778,false,0,'wardRoof',0x254358);
      }
      for(const t of sides){
        const X=x+t*2.766,Z=z+3.442,h=i===2?2.388:ht-.813;
        for(const f of sides)box(X+f*1.134,h*.5,Z,.112,h,.118,brown);
        if(i!==2)put('stallCover',X,h,Z,2.686,.913,2.83,i%2?teal:0xb44d2c,mat.cloth);
        for(let k=-1;k<=1;k++){
          const H=.947+random();
          box(X+k*.739,.5*H,Z,.716,H,.791,k?0x894927:0xa96836,mat.board);
          box(X+k*.739,.5*H,Z,.116,H+.036,.819,bronze,mat.metal);
        }
      }
    }
  }

  // Under the viaducts a raised loading floor aligns with the mouths
  // of the side alleys. The roofed sheds leave a central through road.
  for(const side of sides){
    const x=side*43.276,z=2.681;
    box(x,.344,z,13.946,.419,5.296,0x897768,mat.block);
    for(let i=-2;i<=2;i++){
      const X=x+i*2.604;
      for(const s of sides){
        box(X,2.208,z+1.94*s,.198,3.498,.196,wine);
        box(X,3.672,z+1.94*s,.513,.198,.551,bronze,mat.metal);
      }
      if(i===2)continue;
      put('stallCover',X+1.311,3.937,z,2.669,.823,4.851,i%2?0x9b331c:0x77452e,mat.cloth);
      box(X+1.303,3.774,z+1.97,2.7,.201,.217,brown);
      for(let j=-1;j<=1;j++)for(const f of sides){
        const Y=.76+.414*((i+j+3)%3);
        box(X+1.298+j*.696,.561+Y*.5,z+f*.867,.641,Y,1.426,0xb67642,mat.board);
        box(X+1.298+j*.696,.561+Y*.5,z+f*.867,.089,Y+.036,1.45,0x452e22,mat.cord);
      }
    }
    box(x,4.617,z-.173,10.589,.136,.162,0x5b3223);
    for(const t of sides){
      box(x,3.786,z+1.942*t,10.882,.174,.181,brown);
    }
    for(const i of [-1,1])for(const t of sides){
      const X=x+i*5.976,Z=z+1.459*t;
      put('pole',X,1.117,Z,1.21,1.083,1.21,brown,mat.basket);
      for(const h of [.707,1.48])put('pole',X,h,Z,1.241,.112,1.241,bronze,mat.metal);
    }
  }

  patch('lanePennant',5,10,(u,v)=>[(u-.5)*(1.-.081*v),-v-.047*cos(u*4*PI)*v*v,
    .244*v*v+.139*sin(v*8.411+u*2.1),u,v]);
  for(const s of sides)for(const [i,z] of [-21,8.21,22.63,37.77,55.91,74.86].entries()){
    const x=s*(12.85+3.107*(i%3)),h=10.286+random()*4.62;
    box(x,h*.5,z,.129,h,.124,brown);
    put('shield',x,h+.368,z,.343,1.116,.341,bronze,mat.metal);
    beam(x,h-.254,z,x+s*1.886,h-.244,z,.122,bronze,mat.metal);
    put('lanePennant',x+s*.943,h-.277,z,1.676,4.251,1.57,
      i%2?0xa73119:0x285956,mat.weave,s<0?PI:0);
  }
}
