// All stations are measured in the reading room, from the top of the dais.
// The low table and the two stands can be viewed from either side.
function xuanduDesk(a){
  const {T,geo,mat,put,box,roundBeam,line,sides}=a;
  const {sin,cos,abs,PI,exp,max,min}=Math;
  const {half:W,centre:Z,depth:D,top:Y,dais:F,returnWidth}=xuanduPlan.study;
  const p=xuanduPaint,wood=0x56372b,black=0x302825,clove=0x704630;
  const indigo=0x364953,leaf=0x537365,paper=0xe1d6b9,bronze=0x937244;
  const rail=(...args)=>put('rail',...args);
  const stud=(...args)=>put('stile',...args);
  const sole=(name,x,y,z,c,k,yaw=0,s=1)=>put(name,x,y,z,s,s,s,c,k,yaw);

  // Close the narrow core of each lathe without coincident vertices at
  // the axis. The library exposes a non-unit last ring on short profiles.
  function turned(name,profile,n){
    if(geo[name])return;
    a.turned(name,profile,n);
    const g=geo[name],idx=Array.from(g.index.array),m=profile.length,last=m-1;
    for(let j=1;j<n-1;j++){
      const u=j*m,v=u+m;
      idx.push(0,v,u,last,u+last,v+last);
    }
    g.setIndex(idx);
    g.normalizeNormals();
  }

  const {board,brush,volume,roll,pendant}=xuanduStationery(a);

  // A liquid has one continuous surface. UVs locate the foot of a
  // refracted sightline in the well, independent of the bound's scale.
  function pool(x,y,z,rx,rz,tint,kind,yaw=0){
    const name='xtInMeniscus';
    if(!geo[name]){
      const xyz=[0,0,0],uv=[0,0],idx=[];
      const rings=[.35,.67,.835,.92,.962,.982,.994,1],n=64;
      for(let j=0;j<rings.length;j++){
        const r=rings[j],height=.00168*exp(-67*(1-r));
        for(let i=0;i<n;i++){
          const theta=2*PI*i/n,u=r*sin(theta),v=r*cos(theta);
          const k=1+j*n+i,l=1+j*n+(i+1)%n;
          xyz.push(u,height,v);uv.push(u,v);
          if(!j)idx.push(0,k,l);
          else idx.push(k-n,k,l,k-n,l,l-n);
        }
      }
      geo[name]=a.surfaceGeometry(xyz,uv,idx);
    }
    put(name,x,y,z,rx,1,rz,tint,kind,yaw);
  }

  // Both leaves of the table end rise beyond the flat writing bed.
  // The bead below the lip and the brass return follow the same bend.
  function table(){
    const brace=courtCasting(a,'xtInBrace');
    brace.pair([[.601,.245,0,.007,.013],[.691,.218,0,.013,.022],
      [.788,.203,0,.015,.024],[.867,.172,0,.019,.022],[.954,.159,0,.027,.026],
      [1.025,.183,0,.022,.028]],wood,mat.inkwood,[[.27,.0022,bronze,mat.bronze]],5);
    brace.pair([[.828,.192,.001,.006,.014],[.87,.203,.001,.008,.015],
      [.925,.201,.001,.01,.016],[.938,.177,.001,.009,.017],
      [.917,.164,.001,.006,.013]],clove,mat.lacquer,[],4);
    const h=Y-F,edge=x=>.022*max(0,(abs(x)-W+returnWidth)/returnWidth)**2;
    for(const [name,b,t,col,k] of [['Bed',-.049,-.007,wood,mat.oak],
        ['Lip',-.007,-.002,0x725039,mat.lacquer],['String',-.036,-.031,p.brass,mat.bronze]]){
      const flare=name==='String'?.0018:0;
      board('xtIn'+name,44,1,(u,v,f)=>{
        const x=(W+flare)*sin((u-.5)*PI);
        return [x,edge(x)+b+(t-b)*f,(D+2*flare)*(v-.5)];
      });
      sole('xtIn'+name,0,Y,Z,col,k);
    }
    const bed=W-.292,run=D-.127;
    // The shallow green bed is a strip of felt let into the lacquer.
    // Small faces let the contact bake resolve the feet of each object.
    board('xtInMat',78,36,(u,v,f)=>{
      const x=u-.5,z=v-.5,edge=(2*x)**26+(2*z)**32;
      const nap=.00026*sin(21*u+5*v)*sin(23*v);
      return [2*bed*x,.0022*(f-1)+f*(nap-.00039*edge),z*run];
    });
    sole('xtInMat',0,Y,Z,0x60704c,mat.writingMat);
    const flat=W-returnWidth;
    // The raised return exposes the rubbed wood. Only the flat panels
    // around the felt retain their highly polished finish.
    board('xtInEnd',9,1,(u,v,f)=>{
      const x=flat+returnWidth*u;
      return [x,edge(x)+.002*(f-1),D*(v-.5)];
    });
    for(const s of sides){
      sole('xtInEnd',0,Y,Z,0x593b2b,mat.oak,s<0?PI:0);
      box(s*(flat+bed)*.5,Y-.001,Z,flat-bed,.002,D,0x69432f,mat.lacquer);
      box(0,Y-.001,Z+s*(run+D)/4,2*bed,.002,(D-run)/2,0x69432f,mat.lacquer);
      box(0,Y-.0001,Z+s*(run/2+.009),2*bed+.019,.001,.003,bronze,mat.bronze);
      box(s*(bed+.009),Y-.0001,Z,.003,.001,run+.017,bronze,mat.bronze);
    }
    // A shaped waist with a short straight tenon above each splayed foot.
    const sill=u=>.216+.033*cos((u-.5)*PI)**.72-.041*exp(-((u-.104)**2)/.0015)
      -.041*exp(-((u-.896)**2)/.0015);
    board('xtInApron',48,1,(u,v,f)=>[(2*u-1)*1.19,sill(u)*(1-f)+(h-.048)*f,(v-.5)*.055]);
    board('xtInFillet',48,1,(u,v,f)=>[(2*u-1)*1.19,sill(u)+.004+.004*f,(v-.5)*.059]);
    board('xtInKnee',13,6,(f,v,u)=>{
      const width=.114+.093*(1-f)**3+.042*f*f;
      const bulge=1-.095*abs(2*v-1)**5;
      return [.997+.167*(1-f)**1.64+.029*sin(PI*f)+(.5-u)*width*bulge,
        .031+(h-.078)*f,(v-.5)*(.113+.028*f)];
    });
    for(const s of sides){
      const z=Z+s*.362;
      sole('xtInApron',0,F,z,wood,mat.inkwood);
      brace.finish(0,F,z,s<0?PI:0);
      sole('xtInFillet',0,F,z,bronze,mat.bronze);
      rail(0,Y-.058,z,2.415,.02,.082,clove,mat.lacquer);
      rail(s*1.16,F+.019,Z,.224,.038,.872,wood,mat.inkwood);
      rail(s*1.165,F+.039,Z,.214,.009,.855,p.iron,mat.bronze);
      rail(s*1.014,Y-.078,Z,.121,.062,.822,clove,mat.oak);
      rail(s*1.045,F+.13,Z,.044,.048,.736,wood,mat.inkwood);
      for(const j of sides){
        const x=s*1.002,z=Z+j*.362;
        sole('xtInKnee',0,F,z,leaf,mat.jade,s<0?PI:0);
        const thread=t=>[s*(.997+.167*(1-t)**1.64+.029*sin(PI*t)),
          F+.031+(h-.078)*t,z+j*(.056+.014*t)];
        line(thread,9,.0033,p.brass,mat.bronze);
        put('plate',x,F+.218,z+j*.07,.065,.065,.012,p.iron,mat.bronze,0,PI/4);
        put('bead',x,F+.218,z+j*.077,.031,.032,.012,p.brass,mat.gilt);
        put('plate',s*(W-.025),Y-.021,Z+j*(D*.5),.049,.032,.006,bronze,mat.bronze);
      }
    }
  }

  // A pair of large lacquer drawers to the left, two shallow drawers
  // side by side at the right. Pins capture the swinging bronze bails.
  function chest(x,z,w,d,top,tall){
    const y0=F+.105,y1=top-.057,front=z+d/2-.023;
    const h=y1-y0,cy=(y0+y1)/2;
    const filigree=courtCasting(a,'xtInPull');
    if(tall){
      // The paired leaves rise from the handle bosses and turn back at
      // the tips. Their broad roots are let into the dark drawer face.
      filigree.pair([[.038,.014,0,.008,.002],[.065,.011,0,.006,.002],
        [.095,.028,0,.004,.002],[.113,.019,0,.003,.0018],
        [.105,.008,0,.002,.0016],[.099,.012,0,.001,.0011]],bronze,mat.bronze);
      filigree.pair([[.057,.012,0,.002,.0014],[.077,.027,0,.006,.002],
        [.086,.042,0,.001,.0014]],bronze,mat.bronze);
    }
    for(const s of sides)for(const j of sides){
      const X=x+s*(w/2-.066),B=z+j*(d/2-.061);
      stud(X,F+.042,B,.069,.084,.073,wood,mat.oak);
      put('plate',X,F+.011,B,.078,.022,.081,p.iron,mat.bronze);
    }
    for(const [y,t,inset,c,k] of [[F+.088,.044,.016,wood,mat.oak],
        [F+.109,.007,.011,bronze,mat.bronze],[top-.046,.033,.011,wood,mat.oak],
        [top-.031,.008,.005,p.brass,mat.bronze],[top-.014,.028,0,clove,mat.lacquer]]){
      rail(x,y,z,w-inset,t,d-inset,c,k);
    }
    box(x,cy,z-.012,w-.068,h,d-.077,black,mat.inkwood);
    for(const s of sides){
      const end=x+s*(w/2-.038);
      for(const j of sides)
        stud(end,cy,z+j*(d/2-.043),.049,h,.046,wood,mat.oak);
      rail(end,cy,z,.036,h-.033,d-.11,0x48352d,mat.lacquer);
      for(const y of [y0+.026,y1-.026])
        box(end+s*.019,y,z,.003,.007,d-.126,bronze,mat.bronze);
      const u=tall?x:x+s*(w-.122)/4,v=tall?cy+s*(h-.016)/4:cy;
      const dw=tall?w-.127:(w-.136)/2,dh=tall?(h-.036)/2:h-.027;
      put('plate',u,v,front-.011,dw,dh,.049,0x292424,mat.inkwood);
      if(tall)filigree.finish(u,v,front+.0136);
      for(const j of sides){
        rail(u,v+j*(dh/2-.013),front+.015,dw-.006,.026,.01,clove,mat.lacquer);
        stud(u+j*(dw/2-.014),v,front+.015,.026,dh-.05,.01,clove,mat.lacquer);
        // The raised corner key is mitred into a much finer inner rule.
        const U=dw/2-.031,V=dh/2-.03;
        box(u,v+j*V,front+.014,2*U+.006,.005,.003,p.brass,mat.bronze);
        box(u+j*U,v,front+.014,.005,2*V,.003,p.brass,mat.bronze);
        for(const r of sides)
          put('plate',u+j*(U-.005),v+r*(V-.005),front+.016,.019,.019,.005,bronze,mat.gilt,0,PI/4);
        const X=u+j*.037;
        put('plate',X,v+.014,front+.016,.033,.032,.008,bronze,mat.bronze,0,PI/4);
        put('pin',X,v+.014,front+.028,.012,.024,.012,p.brass,mat.gilt,0,0,PI/2);
      }
      line(t=>[u-.037*cos(PI*t),v+.014-.031*sin(PI*t),front+.037+.009*sin(PI*t)],
        11,.0042,bronze,mat.bronze);
      // Recessed panelling on the back remains visible from behind the seat.
      const B=z-d/2+.024;
      rail(x,cy+s*(h/2-.031),B,w-.107,.034,.023,clove,mat.oak);
      if(!tall){
        for(const j of sides)stud(end,top+.035,z+j*.221,.029,.07,.026,wood,mat.inkwood);
        roundBeam([end,top+.063,z-.255],[end,top+.063,z+.255],.012,bronze,mat.bronze,'pole');
      }
    }
    if(tall)rail(x,cy,front,w-.09,.026,.043,clove,mat.oak);
    else stud(x,cy,front,.018,h,.031,clove,mat.oak);
  }

  function lamps(){
    // Turned bronze foot, oil pan with an inner return, wick and flame.
    turned('xtInLamp',[[.001,0],[.061,0],[.064,.006],[.06,.012],[.037,.017],
      [.025,.023],[.021,.032],[.022,.042],[.017,.047],[.015,.158],
      [.021,.168],[.024,.173],[.018,.179],[.017,.197],[.031,.202],
      [.054,.208],[.088,.218],[.101,.232],[.103,.24],[.1,.245],[.095,.24],
      [.089,.231],[.067,.223],[.033,.216],[.001,.215]],32);
    turned('xtInFire',[[.001,0],[.009,.006],[.012,.014],[.011,.024],
      [.007,.036],[.004,.049],[.0005,.062]],12);
    function lamp(x,y,z,s){
      sole('xtInLamp',x,y,z,0x645535,mat.bronze,0,s);
      for(const [h,r] of [[.009,.062],[.174,.024]])
        put('pole',x,y+h*s,z,2*r*s,.0035*s,2*r*s,p.brass,mat.gilt);
      put('ring',x,y+.24*s,z,.206*s,.206*s,.206*s,p.brass,mat.gilt,0,0,PI/2);
      pool(x,y+.225*s,z,.074*s,.074*s,0x97702d,mat.oil);
      put('pin',x,y+.243*s,z,.01*s,.049*s,.01*s,black,mat.cotton);
      put('xtInFire',x,y+.26*s,z,s,s,s,0xffde9d,mat.flame,0,.11);
      a.halo(x,y+.284*s,z,.162*s,0xffb04b);
    }
    chest(-1.793,-2.706,.503,.659,1.393,true);
    lamp(-1.715,1.393,-2.691,1.073);
    chest(1.701,-3.061,.647,.726,.731,false);
    lamp(1.601,.731,-2.863,.865);
  }


  // Small toroidal fillets are scaled radially so they never close a basin.
  if(!geo.xtInBead)geo.xtInBead=new T.TorusGeometry(.5,.0067,6,96);
  function bead(x,y,z,r,c=p.brass,k=mat.bronze){
    put('xtInBead',x,y,z,2*r,2*r,2*r,c,k,0,0,PI/2);
  }
  function vessels(){
    const x=-.519,z=-2.545;
    // The rim may slightly oversail the front. The foot ring is set back
    // and the outer edge of its wooden tray is entirely on the table.
    turned('xtInTray',[[.001,.021],[.149,.021],[.166,.016],[.176,.017],
      [.184,.026],[.19,.038],[.19,.043],[.184,.048],[.173,.044],
      [.165,.041],[.001,.041]],42);
    const lift=.017,base=Y+.041+lift,depth=.619;
    sole('xtInTray',x,Y+lift,z,0x513930,mat.lacquer);
    bead(x,Y+lift+.042,z,.19,bronze);
    for(let i=0;i<4;i++){
      const u=PI*(.25+i*.5);
      put('plate',x+.16*sin(u),Y+.019,z+.16*cos(u),.071,.038,.029,wood,mat.oak,u);
      put('plate',x+.16*sin(u),Y+.007,z+.16*cos(u),.076,.008,.031,p.iron,mat.bronze,u);
    }
    turned('xtInWash',[[.008,0],[.13,0],[.141,.001],[.145,.005],[.151,.01],
      [.169,.014],[.183,.019],[.195,.027],[.202,.035],[.206,.048],
      [.2065,.056],[.204,.064],[.2,.071],[.194,.078],[.184,.084],
      [.17,.089],[.163,.091],[.16,.095],[.156,.098],[.151,.098],
      [.148,.096],[.147,.092],[.152,.085],[.17,.078],[.184,.07],
      [.191,.059],[.19,.046],[.183,.037],[.161,.026],[.134,.02],[.008,.02]],96);
    put('xtInWash',x,base,z,1,depth,1,0x9fc6bd,mat.china);
    bead(x,base+.094*depth,z,.16,p.brass,mat.gilt);
    bead(x,base+.009*depth,z,.151,p.patina,mat.bronze);
    // The liquid goes under the overhanging lip of the washer.
    pool(x,base+.074*depth,z,.178,.178,0x74968b,mat.washWater);
    // A narrow-necked celadon bottle sits behind the oil lamp.
    turned('xtInJar',[[.001,0],[.043,0],[.046,.007],[.043,.015],[.056,.029],
      [.061,.049],[.057,.078],[.045,.104],[.027,.117],[.025,.134],
      [.031,.145],[.029,.151],[.022,.151],[.018,.143],[.016,.11],
      [.044,.066],[.042,.027],[.001,.02]],24);
    sole('xtInJar',-1.913,1.393,-2.775,0x96afa2,mat.china);
    bead(-1.913,1.54,-2.775,.031);
  }

  function brushes(){
    const x=-.479,z=-3.065;
    turned('xtInCup',[[.001,0],[.078,0],[.083,.004],[.087,.013],[.087,.019],
      [.083,.024],[.089,.172],[.091,.194],[.094,.202],[.094,.21],
      [.092,.214],[.084,.214],[.081,.211],[.081,.203],[.077,.042],
      [.074,.035],[.067,.028],[.001,.028]],32);
    sole('xtInCup',x,Y,z,0x493931,mat.inkwood);
    for(const [h,r] of [[.016,.087],[.033,.084],[.194,.091],[.212,.093]])
      bead(x,Y+h,z,r);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      put('shield',x+.087*sin(a),Y+.144,z+.087*cos(a),.014,.039,.005,
        i%2?bronze:p.patina,mat.bronze,a);
    }
    brush([x-.017,Y+.028,z+.016],[x-.112,1.114,z+.03],.0091,p.patina,0xe3cead);
    brush([x+.012,Y+.028,z-.016],[x+.017,1.083,z-.03],.0082,p.wood,0xad8a61);
    brush([x+.027,Y+.028,z+.015],[x+.087,1.023,z+.032],.0089,black,0x725842);

    // The near and far finials straddle the three brushes. A rolled lip
    // under each hook prevents the hanging loop slipping off the crossbar.
    const {at,lay}=courtBay(a,-1.005,-2.572,PI/2+.15);
    turned('xtInPear',[[.011,0],[.023,.006],[.027,.015],[.025,.023],
      [.019,.032],[.014,.048],[.004,.058],[.001,.061]],16);
    for(const s of sides){
      const u=s*.154;
      for(const t of sides)lay('plate',u,Y+.014,t*.061,.047,.028,.032,black,mat.inkwood);
      lay('rail',u,Y+.039,0,.055,.029,.179,wood,mat.lacquer);
      lay('plate',u,Y+.061,0,.052,.027,.092,p.iron,mat.bronze);
      lay('stile',u,Y+.316,0,.037,.494,.041,0x3e3026,mat.inkwood);
      for(const k of [.085,.102,.491,.542])
        lay('plate',u,Y+k,0,.045,.009,.051,bronze,mat.bronze);
      lay('xtInPear',u,Y+.554,0,1,1,1,wood,mat.lacquer);
      for(const j of sides)
        lay('stile',u,Y+.306,j*.0205,.005,.377,.003,bronze,mat.bronze);
    }
    board('xtInCrest',20,1,(u,v,f)=>{
      const x=2*u-1;
      return [.159*x,.506+.027*f+.019*x**4-.005*cos(2*PI*x),(v-.5)*.032];
    });
    lay('xtInCrest',0,Y,0,1,1,1,black,mat.lacquer);
    lay('rail',0,Y+.058,0,.299,.014,.033,wood,mat.oak);
    for(const u of [-.085,0,.085]){
      const h=Y+.515-.005*cos(2*PI*u/.159);
      roundBeam(at(u,h,.009),at(u,h,.058),.0043,p.brass,mat.bronze,'pole');
      lay('bead',u,h+.003,.059,.013,.017,.013,p.brass,mat.gilt);
      line(t=>at(u+.007*cos(t*2*PI),h-.014+.018*sin(t*2*PI),.039),
        10,.0019,0x876549,mat.cotton);
      brush(at(u,h-.03,.039),at(u+.003,Y+.093+.024*sin(38*u+.58),.039),
        u===0?.0086:.0073,u>0?clove:p.patina,u===0?black:0x998570);
    }
  }


  function library(){
    const x=-.066,z=-2.608;
    for(const s of sides){
      for(const j of sides)stud(x+s*.135,Y+.015,z+j*.19,.033,.03,.033,wood,mat.inkwood);
      rail(x,Y+.026,z+s*.19,.279,.012,.023,wood,mat.inkwood);
    }
    rail(x,Y+.038,z,.331,.018,.421,wood,mat.lacquer);
    rail(x,Y+.046,z,.328,.004,.418,p.iron,mat.bronze);
    const v=volume(x,Y+.048,z,.304,.384,.024,.015,0x535d58,0,false);
    const yaw=-.071;
    const {at,lay,y:h,top}=volume(x+.007,v.y,z+.003,.288,.365,.023,yaw,indigo,1);
    // Fold the cloth over the fore-edge and return beneath the book.
    // The picot edging follows the same bend as the band.
    const wrap=(u,t)=>{
      const x=.04+u*.026;
      if(t<.94){
        const z=-.182+.362*t/.94;
        return [x+.0012*sin(7*t),top(x,z)+.00187+.00037*cos(11*u+7*t),z];
      }
      const theta=min(1,(t-.94)/.024)*PI/2;
      return [x,top(x,.18)+.00182-.004*(1-cos(theta))-.018*max(0,t-.964)/.036,
        .18+.004*sin(theta)];
    };
    board('xtInSash',7,52,(u,t,f)=>{
      const [x,y,z]=wrap(u-.5,t);
      return [x,y-h+.0017*(f-1),z+.0016*(f-1)*max(0,(t-.94)/.06)];
    });
    lay('xtInSash',0,h,0,1,1,1,leaf,mat.cover);
    for(const s of sides){
      line(t=>at(...wrap(s*.433,t)),23,.00054,0xbd9e68,mat.cotton);
    }
    const clasp=at(.04,top(.04,.148)+.003,.148);
    put('plate',...clasp,.025,.004,.025,bronze,mat.bronze,yaw+PI/4);
    put('plate',clasp[0],clasp[1]+.002,clasp[2],.02,.002,.02,p.iron,mat.inkwood,yaw+PI/4);
    // Each end runs under the bronze key, around the same eye and into
    // the collar. The plies follow the curved centre of the cord.
    const eye=top(.04,.152)-h+.004;
    for(const s of sides){
      const id=s>0?'xtTwill':'xtRust';
      const path=[[s*.009,eye,.148],[s*.011,eye+.0002,.154],[s*.008,eye+.0007,.163],
        [s*.004,eye+.0006,.171],[s*.0011,eye+.0001,.176]];
      for(let j=1;j<=48;j++){
        const t=j/48,angle=10*PI*t;
        path.push([s*.0011*cos(angle),eye-.027*t**2+s*.0011*sin(angle),.176+.057*t]);
      }
      const curve=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)));
      geo[id]=new T.TubeGeometry(curve,78,.00122,7);
      lay(id,.04,h,0,1,1,1,s<0?0xab5e3b:0xebbc79,mat.cotton);
    }
    pendant(lay,.04,h-.023,.233,[.032,.055,.032],0x99553e,0xbc7752);
    lay('xtJewel',.04,clasp[1]+.005,.148,.014,.006,.014,p.patina,mat.jade);
    lay('xtJewel',.04,h-.023,.233,.017,.014,.017,bronze,mat.bronze);
    lay('pole',.04,h-.035,.233,.019,.005,.019,p.brass,mat.gilt);
    let y=Y;
    for(const [i,c] of [leaf,0x714832,0x536663,0x31445a].entries()){
      // Stay on the flat bed between the open page and the raised return.
      y=volume(1.061+.003*sin(5*i),y,-2.812+.01*cos(i),.296-.007*i,
        .321-.006*i,.032,PI/2+.083*sin(2*i),c,5-i,i===3).y;
    }
    y=.731;
    for(const [i,c] of [wood,indigo,leaf,0x865039].entries()){
      y=volume(1.698-.005*i,y,-3.187+.012*sin(i),.29,.398-.008*i,
        .033,PI/2-.084*cos(i),c,1+i,i===3).y;
    }
  }

  // The gutter dips down at the seam. The engraving follows every fold
  // on the top leaf. Separate packet rims slip out by a millimetre or two.
  function manuscripts(){
    const N=48,M=10;
    function fold(u,v){
      const x=abs(2*u-1);
      return .011+.027*(1-exp(-19*x))*exp(-3.56*x)
        +.0028*x**3*(1+sin(7*v+3*u))+.0022*sin(PI*v)
        +.00051*sin(27*v+11*u)*x*x;
    }
    function point(u,v,f){
      const x=(u-.5)*.568,z=(v-.5)*.309;
      const h=fold(u,v);
      const lift=.0092*(2*u-1)**8*v**19;
      return [x*(1-.0017*v**18),h+lift-.00092*(1-f),z-.009*lift];
    }
    for(let i=0;i<3;i++){
      board('xtInPages'+i,N,6,(u,v,f)=>{
        const x=(u-.5)*(.569-.0011*i)+.00081*sin(14*v+3*i);
        const z=(v-.5)*(.308+.0023*sin(7*u+4*i));
        const y=.0038+(fold(u,v)-.00455)*(i+f)/3;
        return [x,y,z];
      });
    }
    for(const [x,z,turn,size,rect] of [[.599,-2.682,.019,1,[0,0,2048,1104]],
        [.063,-3.046,-.13,.91,[0,1112,1536,828]]]){
      const key=size===1?'xtInMountains':'xtInDraft';
      board(key,N,M,point,rect);
      rail(x,Y+.002*size,z,.578*size,.004*size,.315*size,indigo,mat.cover,turn);
      for(let i=0;i<3;i++)
        sole('xtInPages'+i,x,Y,z,i===1?0xd4c29c:paper,mat.paperEdge,turn,size);
      sole(key,x,Y,z,paper,mat.print,turn,size);
    }
  }

  function scroll(){
    // A partly read scroll. The sheet wraps onto both rolls from below.
    const {lay,at}=courtBay(a,1.089,-2.465,-.052);
    board('xtInScroll',6,20,(u,v,h)=>{
      const z=(v-.5)*.129;
      const y=.001+.0024*h+.0032*sin(PI*v)**2*(1+.29*sin(8*u+v));
      return [(u-.5)*.311,y,z];
    },[1540,1438,496,201]);
    lay('xtInScroll',0,Y,0,1,1,1,paper,mat.print);
    for(const s of sides){
      const r=s<0?.029:.016,z=s*.0645;
      const tie=roll(at(-.156,Y+r,z),at(.156,Y+r,z),r,paper);
      roundBeam(at(-.185,Y+r,z),at(.185,Y+r,z),.0089,wood,mat.lacquer,'pole');
      for(const j of sides){
        lay('pole',j*.17,Y+r,z,.024,.01,.024,bronze,mat.gilt,PI/2);
        lay('pole',j*.184,Y+r,z,.021,.009,.021,leaf,mat.jade,PI/2);
        const band=.5+j*.46;
        tie(band-.0132,band+.0132,0xa88d59);
      }
    }
  }

  function ink(){
    const rock=0x46514f;
    // An oval grinding stone. Its well is cut into the top of the stone,
    // leaving a rounded ledge and a lower, shallower pool of liquid ink.
    turned('xtInStone',[[.002,0],[.082,0],[.089,.001],[.092,.003],[.094,.004],
      [.096,.0045],[.098,.004],[.101,.007],[.102,.022],
      [.101,.027],[.097,.031],[.081,.033],[.074,.032],[.071,.029],
      [.071,.023],[.068,.018],[.058,.016],[.002,.016]],80);
    put('xtInStone',.541,Y,-3.054,1.41,1,.886,rock,mat.inkStone,.067);
    pool(.541,Y+.022,-3.054,.101,.0634,0x171820,mat.liquidInk,.067);
    rail(.528,Y+.008,-3.209,.169,.016,.032,0x2b2928,mat.inkwood,-.092);
    for(const s of sides)put('plate',.528+s*.056,Y+.016,-3.209+s*.005,
      .008,.0018,.031,bronze,mat.gilt,-.092);
    // The small seal box has a fitted lid and a separate stone seal.
    const {lay}=courtBay(a,.827,-3.077,.153);
    lay('plate',0,Y+.028,0,.148,.056,.122,0x753f31,mat.lacquer);
    lay('rail',0,Y+.056,0,.151,.004,.125,bronze,mat.bronze);
    lay('plate',0,Y+.067,0,.151,.02,.125,0x86503e,mat.lacquer);
    lay('plate',0,Y+.077,0,.061,.004,.061,p.iron,mat.bronze,PI/4);
    lay('xtJewel',0,Y+.086,0,.025,.024,.025,leaf,mat.jade);
    for(const s of sides)lay('plate',0,Y+.051,s*.062,.022,.03,.004,p.brass,mat.bronze);
    lay('plate',-.077,Y+.013,.119,.044,.026,.044,0x8ea492,mat.china);
    lay('xtJewel',-.077,Y+.033,.119,.032,.025,.025,p.patina,mat.jade);

    // The peaks carry a loose brush in the first notch. Its handle touches
    // the table near the rear end, with the tuft clear of the desk rim.
    const peak=t=>.022+.032*exp(-((t-.098)**2)/.007)
      +.047*exp(-((t-.458)**2)/.013)+.036*exp(-((t-.858)**2)/.009);
    board('xtInMountain',42,4,(u,v,h)=>[(u-.5)*.173,
      .006+h*(peak(u)-.004*(2*v-1)**2),(v-.5)*.039]);
    const x=.328,z=-2.418;
    sole('xtInMountain',x,Y,z,rock,mat.jade);
    rail(x,Y+.004,z,.18,.008,.047,p.iron,mat.bronze);
    line(t=>[x+.173*(t-.5),Y+.002+peak(t),z+.0192],32,.0014,p.brass,mat.gilt);
    brush([.254,Y+.0079,-2.787],[.292,Y+.0475,-2.331],.0075,clove,0xb69b77);
  }

  table();
  lamps();
  vessels();
  brushes();
  library();
  manuscripts();
  scroll();
  ink();
}
