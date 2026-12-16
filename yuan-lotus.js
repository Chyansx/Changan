// Cast bands follow curves on the same dished surface. The openings between
// them are real, including from the underside and in the overhead shadow.
function yuanFiligree(work,name,map,fine){
  const {Vector3:V}=work.T;
  const xyz=[],uv=[],index=[],reflection=[];
  // The two shoulders of a cast strip catch light on either side of a
  // shallow chased channel. The small receiver cups keep a simpler bevel.
  const section=fine?[[1,-.67],[1,.605],[.968,.789],[.832,.974],[.699,1],[.566,.876],
    [-.565,.876],[-.699,1],[-.832,.974],[-.968,.789],[-1,.605],[-1,-.67],
    [-.853,-.936],[.853,-.936]]:
    [[1,-.45],[.733,.85],[-.756,.85],[-1,-.45]];
  function sweep(path,count,width,thickness,level=0){
    const n=section.length;
    const sample=t=>map(...path(t));
    const start=xyz.length/3,loop=sample(0).distanceToSquared(sample(1))<1e-10;
    for(let j=0;j<=(loop?count-1:count);j++){
      const t=j/count,[u,v]=path(t),p=map(u,v);
      const tangent=sample(Math.min(1,t+.0001)).sub(sample(!j&&loop?.9999:Math.max(0,t-.0001))).normalize();
      const normal=map(u+.001,v).sub(p).cross(map(u,v+.001).sub(p)).normalize();
      const across=normal.cross(tangent).normalize();
      const up=new V().crossVectors(tangent,across);
      const w=typeof width==='function'?width(t):width;
      const h=Math.min(thickness,w*1.15);
      for(let i=0;i<n;i++){
        const [x,y]=section[i];
        const q=p.clone().addScaledVector(across,x*w).addScaledVector(up,y*h+level);
        // The raised interior carving has a duller finish than the exposed
        // rim. Reserve the second strip of the UV chart for the bright lip.
        xyz.push(q.x,q.y,q.z);uv.push(x*.5+.5,level===0&&fine?t+2:t);
        const k=start+j*n+i,l=i+1===n?k+1-n:k+1;
        if(j)index.push(k-n,l-n,l,k-n,l,k);
      }
    }
    // The polished floor spreads reflections across several pixels. Keep
    // the same curve, but skip intermediate stations and the chased groove.
    const rim=fine?[0,3,8,11]:[0,1,2,3];
    const stride=fine?4:2;
    if(count>=5)for(let j=0;j<count;j+=stride){
      const next=Math.min(count,j+stride);
      const a=start+j*n,b=loop&&next===count?start:start+next*n;
      for(let k=0;k<rim.length;k++){
        const p=rim[k],q=rim[(k+1)%rim.length];
        reflection.push(a+p,a+q,b+q,a+p,b+q,b+p);
      }
    }
    if(loop){
      for(let i=0;i<n;i++){
        const k=start+i,l=start+(i+1)%n,end=(count-1)*n;
        index.push(end+k,end+l,l,end+k,l,k);
      }
      return;
    }
    // Close both ends so a tip seen against the skylight has a solid edge.
    const end=start+n*count;
    for(let i=2;i<n;i++)index.push(start,start+i,start+i-1,end,end+i-1,end+i);
  }
  function finish(){
    work.geo[name]=work.surfaceGeometry(xyz,uv,index,reflection);
  }
  return {sweep,finish};
}

function yuanPetal(work,name,profile,fine,suffix){
  const {sin,cos,PI}=Math;
  const {Vector3:V}=work.T;
  const [root,rim,heel,height,half,cup,rise,curl,lean]=profile;
  function map(u,t){
    const bow=t*(1-t);
    return new V(half*(u+lean*bow),heel+height*(t-rise*bow)+cup*.47*u*u,
      root+(rim-root)*(t+curl*bow)-cup*u*u);
  }
  const {sweep,finish}=yuanFiligree(work,name+suffix,map,fine);
  const gauge=fine?1:1.148;
  // The shoulders are full below the eye. They draw in quite abruptly
  // and then turn up at the last few centimetres of the point.
  const outer=t=>sin(PI*t)**.879*(1.008+.118*cos(PI*t))*(1+.061*sin(3*PI*t))+
    (1-t)*(.068-1.232*Math.exp(-((t-.894)**2)*61.4));
  function ellipse(w,h,y,count,r,dz){
    sweep(t=>[w*sin(2*PI*t),y+h*cos(2*PI*t)],count,r,r*.818,dz);
  }
  if(name==='calyx'){
    // Underside of the flower. Broad, round-ended spoons run almost
    // horizontally, with the channels between them open to the sky.
    const spoon=t=>[sin(2*PI*t)*(.861+.214*cos(2*PI*t)),.5+.5*cos(2*PI*t)];
    sweep(spoon,fine?52:20,t=>.061+.027*cos(2*PI*t),.031);
    if(fine)sweep(t=>{
      const [u,v]=spoon(t);
      return [.859*u,.86*v+.084];
    },48,.017,.017,.014);
    const circuit=yuanFiligree(work,'charge'+suffix,map,fine);
    for(const s of [-1,1]){
      const vein=t=>[s*.73*sin(2*PI*t)*(.49+.471*t),.077+.854*t];
      sweep(vein,fine?28:10,t=>.037+.017*sin(PI*t),.029,.012);
      // Fine enamel threads sit on the undersides of the silver spoons.
      if(s<0||fine)circuit.sweep(vein,fine?28:10,
        t=>.004+.007*sin(PI*t),.007,fine?.04:.037);
      if(fine)sweep(t=>[s*.447*sin(PI*t),.315+.425*t],20,.024,.016,.024);
    }
    circuit.finish();
  }else if(name==='tongue'){
    // A tighter folded leaf just below the bud. The slots are bounded by
    // individual veins, with a continuous lip on the flared outside edge.
    const blade=t=>sin(PI*t)*(.884-.117*cos(PI*t));
    const mid=t=>.103*sin(2*PI*t);
    for(const s of [-1,1]){
      sweep(t=>[s*blade(t),t],fine?32:12,t=>.075+.051*sin(PI*t)-.018*t,.024);
      const ribs=fine?4:3;
      for(let j=0;j<ribs;j++){
        const t0=(j+.585)/(ribs+1),t1=t0+.166;
        sweep(t=>[(1-t)*mid(t0)+s*t*blade(t1),t0+.166*t+.061*sin(PI*t)],
          fine?11:4,t=>.025+.024*t,.018,.008);
      }
    }
    sweep(t=>[mid(t),t],fine?23:9,t=>.036+.027*sin(PI*t),.018,.015);
  }else{
    for(const s of [-1,1]){
      // A pointed outer edge around a pierced, rounded shoulder.
      const edge=t=>[s*outer(t),t];
      sweep(edge,fine?34:12,t=>gauge*(.047+.021*cos(2*PI*t)+.014*t),.023);
      sweep(t=>[s*.76*outer(t),.126+.732*t],fine?26:9,
        t=>gauge*(.02+.013*sin(PI*t)),.017,.016);
      // Two short bridges on each shoulder hold the inset web off the rim.
      for(const h of [.227,.694]){
        const u=.76*outer((h-.126)/.732),v=outer(h);
        sweep(t=>[s*(u+t*(v-u)),h+.023*sin(PI*t)],fine?5:2,
          t=>.019+.014*Math.abs(2*t-1),.014,.012);
      }
      // Split scrolls under the eye join the outer web just before
      // the tips curl back. Each scroll has a tapered cast terminal.
      sweep(t=>{
        const a=PI*(1.692*t-.847),r=.349*(1-t)**1.226+.051;
        return [s*(.451+r*cos(a)),.317+.507*r*sin(a)];
      },fine?23:8,t=>gauge*(.022+.008*t+.032*t**6),.021,.034);
      if(fine){
        sweep(t=>[s*(.18+.676*t-.093*sin(PI*t)),.174+.178*t-.085*sin(PI*t)],
          18,t=>.009+.02*t,.015,.023);
        sweep(t=>[s*.201*sin(PI*t),.668+.192*t],15,t=>.015+.015*t,.013,.026);
      }
    }
    // A punched eye with a lozenge in its centre. A pair of stepped
    // tongues gives the gaps above and below different outlines.
    ellipse(.351,.174,.532,fine?40:13,.054*gauge,.039);
    for(const s of [-1,1]){
      sweep(t=>[s*(.346*(2*t-1)),.532+s*(.086*(1-Math.abs(t*2-1))+.021*sin(2*PI*t))],
        fine?12:6,t=>.041-.014*sin(PI*t),.023,.05);
      sweep(t=>[s*(.331+.365*t),.51+.127*t-.058*sin(PI*t)],fine?13:5,
        t=>.017+.019*sin(PI*t),.017,.037);
    }
    if(fine){
      for(let i=0;i<28;i++){
        const a=i*PI/14;
        sweep(t=>[(.304+.109*t)*sin(a),.532+(.157+.032*t)*cos(a)],2,
          t=>.009+.003*sin(PI*t),.011,.076);
      }
    }
  }
  finish();
}

function yuanBud(work,fine,suffix){
  const {sin,cos,PI}=Math,{Vector3:V}=work.T;
  const radius=t=>.031+.221*Math.max(0,sin(PI*t))**.789*(1.3-.61*t);
  const point=(u,t,r)=>new V(sin(u)*r-.091*t,1.997+t*.934,cos(u)*r);
  work.patch('seed'+suffix,fine?48:12,fine?24:8,(u,t)=>{
    const a=u*PI*2,p=point(a,t,radius(t)*(.96+.021*cos(8*a-2*t)));
    return [...p.toArray(),u,t];
  });
  // A twisted gilt cage around the jade receiver. Each lobe returns to
  // the next rib, leaving the glazed interior visible through the cuts.
  const cage=yuanFiligree(work,'cage'+suffix,(u,t)=>point(u,t,radius(t)+.013),fine);
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const a=i*.5*PI+.88;
    cage.sweep(t=>[a+1.088*t+s*.732*sin(PI*t),.017+.971*t],fine?27:8,
      t=>.012+.012*sin(PI*t),.02);
    for(const j of fine?[0,1,2]:[1]){
      cage.sweep(t=>[a+.313+j*.174+s*(.715*t-.068*sin(PI*t)),.184+.171*j+.195*t+.099*sin(PI*t)],
        fine?15:5,t=>.009+.009*sin(PI*t),.014,.009);
    }
  }
  cage.finish();
}

// A lotus is a fixed socket, a flared turntable and three hinged rings.
// Only the centre one has a second set of braces and a geared race.
function yuanSupports(work){
  const {T,geo,put,turned,mat}=work,{sin,cos,PI}=Math;
  const slate=0x4d615f,ochre=0x976d3f,gunmetal=0x44514b,brass=0xd3a356;
  turned('tripodSill',[[1.408,.001],[1.464,.024],[1.464,.079],[1.407,.103],[1.29,.104],
    [1.214,.142],[1.183,.183],[1.151,.219],[.834,.221],[.536,.196]],8);
  turned('sillReveal',[[1.453,.063],[1.486,.071],[1.486,.084],[1.457,.092],[1.397,.093]],8);
  turned('wellSkirt',[[.507,.779],[.671,.782],[1.328,.839],[1.782,.861],[1.92,.898],
    [1.922,.91],[1.841,.918],[1.758,.934],[1.517,.936],[1.504,.95],[.771,.949],[.555,.974]],8);
  turned('wellBevel',[[1.842,.872],[1.937,.889],[1.938,.9],[1.898,.906],[1.85,.905]],8);
  turned('thrustRing',[[.707,.914],[1.327,.932],[1.478,.956],[1.483,.976],
    [1.378,.994],[1.162,.994],[1.098,.98],[.637,.98]],16);
  turned('thrustGroove',[[1.476,.965],[1.49,.966],[1.49,.973],[1.48,.977],[1.455,.975]],16);
  // Paired full-depth spandrels with a swept return into the tenon.
  const profile=new T.Shape();
  profile.moveTo(.39,.257);profile.lineTo(.58,.225);profile.lineTo(1.092,.212);
  profile.lineTo(1.092,.274);profile.lineTo(.875,.314);
  profile.bezierCurveTo(.643,.369,.591,.584,.836,.674);
  profile.lineTo(1.316,.754);profile.lineTo(1.413,.851);profile.lineTo(.606,.81);
  profile.lineTo(.408,.736);profile.closePath();
  geo.yuanBrace=new T.ExtrudeGeometry(profile,{curveSegments:5,depth:.116,
    bevelSize:.013,bevelThickness:.021,bevelSegments:1}).translate(0,0,-.058).rotateY(-PI/2);
  turned('race',[[.539,1.046],[.81,1.04],[.814,1.058],[.747,1.068],
    [.675,1.073],[.633,1.068],[.546,1.085]],64);
  return function supports({x,z,y,scale:s,angle=0,main=false}){
    const part=(name,c,m)=>put(name,x,0,z,s,y,s,c,m,angle);
    part('tripodSill',main?0x74766b:slate,mat.stoneHall);
    part('sillReveal',ochre,mat.gilt);
    part('wellSkirt',main?0x8c9b91:gunmetal,mat.steel);
    part('wellBevel',main?brass:ochre,mat.gilt);
    part('thrustRing',gunmetal,mat.steel);
    part('thrustGroove',main?0x635478:0x352f45,mat.steel);
    for(let i=0;i<8;i++){
      const a=angle+PI/4*i;
      const arm=turnTimber(work,x,z,a);
      arm.put('yuanBrace',x,0,z,s,y,s,i%2?slate:0x786046,mat.steel);
      arm.put('pin',x,.754*y,z+s,.119*s,.162*y,.119*s,ochre,mat.gilt,0,0,.196);
      if(!main)continue;
      for(const d of [-1,1]){
        arm.put('plate',x+d*.193,.526,z+.809,.218,.081,.412,ochre,mat.gilt);
        arm.put('pin',x+d*.193,.627,z+.885,.091,.226,.091,brass,mat.gilt,0,0,-.473);
        arm.put('bead',x+d*.193,.733,z+.834,.113,.107,.118,gunmetal,mat.steel);
        work.roundBeam([x+.581*sin(a+d*.288),.527,z+.581*cos(a+d*.288)],
          [x+1.416*sin(a+d*.213),1.775,z+1.416*cos(a+d*.213)],.046,0x927344,mat.gilt);
        arm.put('rail',x+.148*d,1.73,z+1.231,.224,.117,.571,gunmetal,mat.steel,0,0,.194);
      }
      arm.put('plate',x,1.686,z+1.425,.374,.163,.319,ochre,mat.steel);
      arm.put('bead',x,1.686,z+1.587,.113,.134,.076,0x574964,mat.china);
      arm.put('plate',x,.284,z+1.248,.369,.15,.13,gunmetal,mat.steel);
      arm.put('pin',x,.295,z+1.327,.092,.058,.092,brass,mat.gilt,0,0,PI/2);
    }
    if(!main)return;
    part('race',ochre,mat.steel);
    for(let i=0;i<48;i++){
      const a=i*PI/24;
      put('plate',.767*sin(a),2.179,.767*cos(a),.053,.046,.104,i%6?ochre:brass,mat.gilt,a);
    }
  };
}

function yuanLotus(work){
  const {put,mat,turned,geo,T,halo}=work;
  const {sin,cos,PI}=Math;
  const gold=0xf9c058,pale=0xffe7a1,brass=0xc69246,silver=0xbabdab,
    umber=0x825633,bronze=0x514438,verdigris=0x315656;
  // Root radius, tip radius, heel, rise, half-span, transverse cup,
  // lengthwise dish, radial bow and asymmetry. All share the same pivot.
  const petals=[
    ['calyx',[.224,2.278,.04,.417,.624,.078,.116,.693,.105],8,.394,silver],
    ['saucer',[.45,2.657,.312,.698,.603,.092,1.04,.528,-.047],6,.599,brass],
    ['flame',[.362,1.99,.711,.88,.645,.11,.033,.417,.059],6,.015,gold],
    ['tongue',[.171,1.321,.962,1.368,.482,.123,.422,-.116,-.841],3,.531,pale],
    ['guard',[.331,1.602,.456,1.523,.533,.137,.233,.17,.546],3,.965,gold]
  ];
  const supports=yuanSupports(work);
  for(const fine of [true,false]){
    const suffix=fine?'Cast':'Small';
    for(const [name,profile] of petals)yuanPetal(work,name,profile,fine,suffix);
    yuanBud(work,fine,suffix);
    turned('heart'+suffix,[[.088,-.061],[.362,-.035],[.647,.126],[.7,.201],[.691,.236],
      [.549,.269],[.562,.381],[.664,.422],[.634,.487],[.453,.554],[.364,.83],
      [.386,.871],[.312,1.114],[.195,1.143],[.002,1.136]],fine?56:16);
    turned('pistil'+suffix,[[.309,1.096],[.319,1.166],[.253,1.289],[.219,1.482],[.23,1.574],
      [.189,1.669],[.293,1.863],[.248,1.917],[.139,2.047],[.002,2.054]],fine?48:12);
  }
  turned('socket',[[.81,0],[.89,.046],[.89,.127],[.753,.159],[.729,.231],[.593,.286],
    [.497,.345],[.437,.403],[.442,.701],[.409,.745],[.478,.792],[.483,.853],
    [.632,.883],[.756,.937],[.722,.985],[.223,1.018],[.008,1.018]],12);
  turned('reededLip',[[.878,-.54],[.97,-.466],[1,-.211],[1,.242],
    [.982,.389],[.939,.526],[.83,.526],[.83,-.54],[.878,-.54]],32);
  turned('smallLip',[[.836,-.51],[1,-.334],[1,.34],[.836,.51],[.836,-.51]],12);
  // The upper hoop sits behind the open shoulders. Its curved stays spring
  // from the axle just above the three inner leaf hinges.
  turned('hoop',[[1.191,1.275],[1.269,1.286],[1.302,1.324],[1.299,1.365],
    [1.284,1.384],[1.193,1.37],[1.168,1.322],[1.191,1.275]],64);
  const stays=yuanFiligree(work,'rib',(u,t)=>new T.Vector3(u,
    .771+.565*t-.265*sin(PI*t),.351+.89*t+.153*sin(PI*t)),true);
  for(const d of [-1,1])stays.sweep(t=>[d*(.049+.13*sin(PI*t)),t],28,
    t=>.024+.031*cos(PI*t)**2,.027);
  stays.finish();
  geo.cove=new T.TorusGeometry(.5,.021,5,20);

  return function receiver(station){
    const {x,z,y,scale:s,angle=0,main=false,bud=true}=station;
    const suffix=main?'Cast':'Small';
    const tint=main?1:.753+.116*cos(14.13*x+5.37*z);
    const lip=main?'reededLip':'smallLip';
    const age=c=>((c>>16)*tint<<16)|(((c>>8)&255)*tint<<8)|Math.round((c&255)*tint);
    supports(station);
    put('socket',x,0,z,s,y,s,main?0x677878:0x485155,mat.stoneHall,angle);
    for(const [h,w,d,c,m] of [[.365,.473,.034,umber,mat.gilt],[.754,.455,.032,brass,mat.gilt],
      [.274,.636,.029,brass,mat.gilt],[.791,.527,.023,0x6e7183,mat.steel]]){
      put(lip,x,y*h,z,s*w,Math.min(y*d,.082),s*w,c,m,angle);
    }
    // Vertical ribs rise from tenons on the foot into the underside of the cup.
    for(let i=0;i<12;i++){
      const a=i*PI/6+angle,Q=.439*s;
      put('stile',x+Q*sin(a),.565*y,z+Q*cos(a),.117*s,.457*y,.091*s,i%3?bronze:verdigris,mat.steel,a);
      if(main)put('rail',x+Q*1.118*sin(a),.565*y,z+Q*1.118*cos(a),.037,.406*y,.033,brass,mat.gilt,a);
    }
    const piece=(name,c,m,rotation=angle)=>put(name+suffix,x,y,z,s,s,s,age(c),m,rotation);
    piece('heart',main?0x745538:bronze,mat.steel);
    if(main){
      put('hoop',x,y,z,1,1,1,gold,mat.gilt);
      for(let i=0;i<6;i++){
        const a=.399+i*PI/3;
        put('rib',x,y,z,1,1,1,brass,mat.chased,a);
        put('bead',1.297*sin(a),y+1.323,1.297*cos(a),.097,.058,.044,pale,mat.gilt,a);
      }
    }
    for(const [name,,count,start,c] of petals){
      if(!bud&&name==='guard')continue;
      for(let i=0;i<count;i++){
        const a=angle+start+2*PI*i/count;
        piece(name,c,main?mat.chased:mat.smallCast,a);
        if(name==='calyx')piece('charge',0xb599fe,mat.vein,a);
      }
    }
    for(const [h,w,d,c,m] of [[.089,.543,.033,0x9080dc,mat.vein],[.234,.711,.029,pale,mat.gilt],
      [.299,.593,.051,0xa2a0ff,mat.vein],[.447,.678,.041,brass,mat.gilt],
      [.778,.396,.084,gold,mat.gilt],[1.115,.318,.032,0xc5c4ef,mat.vein],
      [1.581,.24,.047,gold,mat.gilt],[1.874,.299,.041,pale,mat.gilt]]){
      if(bud||h<1.2)put(lip,x,y+s*h,z,s*w,s*d,s*w,age(c),m,angle);
    }
    if(bud){
      piece('pistil',main?0x768470:bronze,mat.steel);
      piece('seed',main?0x9ab096:0x5c7468,mat.celadon);
      piece('cage',pale,mat.gilt);
      put('bead',x-.091*s*cos(angle),y+2.923*s,z+.091*s*sin(angle),
        .086*s,.079*s,.086*s,pale,mat.gilt);
    }
    for(let i=0;i<(main?18:6);i++){
      const a=angle+i*PI/(main?9:3);
      const at=(r,h)=>[x+s*r*sin(a),y+h*s,z+s*r*cos(a)];
      put('pin',...at(.592,.351),.076*s,.406*s,.076*s,brass,mat.gilt,a,0,-.319);
      if(main){
        put('bead',...at(.626,.187),.117,.083,.094,pale,mat.gilt,a);
        put('bead',...at(.619,.202),.063,.048,.156,0x76cde7,mat.aqua,a);
        put('cove',...at(.389,.843),.155,.322,.202,gold,mat.gilt,a);
        put('bead',...at(.391,.813),.081,.153,.061,verdigris,mat.china,a);
        if(i%2===0){
          put('pin',...at(.274,1.358),.046,.586,.046,brass,mat.gilt,a,0,-.193);
          put('bead',...at(.292,1.296),.074,.122,.071,0x584132,mat.steel,a);
          put('bead',...at(.32,1.297),.036,.062,.035,0x659485,mat.celadon,a);
          put('cove',...at(.254,1.81),.133,.319,.163,brass,mat.gilt,a,0,.236);
          put('bead',...at(.246,1.778),.103,.251,.089,verdigris,mat.china,a,0,.31);
        }
      }
    }
    halo(x,y+.28*s,z,2.36*s,0x9579ff);
  };
}
