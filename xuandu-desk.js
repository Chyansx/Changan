// All stations are measured in the reading room, from the top of the dais.
// The low table and the two stands can be viewed from either side.
function xuanduDesk(a){
  const {T,geo,mat,put,box,roundBeam,line,sides}=a;
  const {sin,cos,abs,PI,exp,max,min}=Math;
  const {half:W,centre:Z,depth:D,top:Y,dais:F}=xuanduPlan.study;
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

  // Close a shaped board around its four edges. The edges are split from
  // the broad faces to keep the crease sharp, even on a very thin page.
  function board(name,n,m,point){
    if(geo[name])return;
    const xyz=[],uv=[],index=[];
    function grid(w,h,sample,flip){
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const k=xyz.length/3;
        xyz.push(...sample(i/w,j/h));uv.push(i/w,j/h);
        if(i&&j){
          const b=k-w-2;
          if(flip)index.push(b,k,b+w+1,b,b+1,k);
          else index.push(b,b+w+1,k,b,k,b+1);
        }
      }
    }
    grid(n,m,(u,v)=>point(u,v,1),false);
    grid(n,m,(u,v)=>point(u,v,0),true);
    grid(n,1,(u,h)=>point(u,0,h),false);
    grid(m,1,(v,h)=>point(1,v,h),false);
    grid(n,1,(u,h)=>point(1-u,1,h),false);
    grid(m,1,(v,h)=>point(0,1-v,h),false);
    geo[name]=a.surfaceGeometry(xyz,uv,index);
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
    const h=Y-F,edge=x=>.022*max(0,(abs(x)-W+.084)/.084)**2;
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
    box(0,Y-.001,Z,2*bed,.002,run,0x58634b,mat.cotton);
    board('xtInEnd',10,1,(u,v,f)=>{
      const x=bed+(W-bed)*u;
      return [x,edge(x)+.002*(f-1),D*(v-.5)];
    });
    for(const s of sides){
      sole('xtInEnd',0,Y,Z,0x725039,mat.lacquer,s<0?PI:0);
      box(0,Y-.001,Z+s*(run+D)/4,2*bed,.002,(D-run)/2,0x725039,mat.lacquer);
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
      put('shaft',x,y+.222*s,z,.144*s,.007*s,.144*s,0x907042,mat.tea);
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
  if(!geo.xtInBead)geo.xtInBead=new T.TorusGeometry(.5,.007,5,32);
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
    turned('xtInWash',[[.001,0],[.13,0],[.141,.001],[.145,.005],[.151,.01],
      [.169,.014],[.183,.019],[.195,.027],[.202,.035],[.206,.048],
      [.2065,.056],[.204,.064],[.2,.071],[.194,.078],[.184,.084],
      [.17,.089],[.163,.091],[.16,.095],[.156,.098],[.151,.098],
      [.148,.096],[.147,.092],[.152,.085],[.17,.078],[.184,.07],
      [.191,.059],[.19,.046],[.183,.037],[.161,.026],[.134,.02],[.001,.02]],56);
    put('xtInWash',x,base,z,1,depth,1,0x9fc6bd,mat.china);
    bead(x,base+.094*depth,z,.16,p.brass,mat.gilt);
    bead(x,base+.009*depth,z,.151,p.patina,mat.bronze);
    // A shallow meniscus reaches the return of the porcelain at r=.177.
    put('drum',x,base+.071*depth,z,.354,.005*depth,.354,0x526f68,mat.tea);
    // A narrow-necked celadon bottle sits behind the oil lamp.
    turned('xtInJar',[[.001,0],[.043,0],[.046,.007],[.043,.015],[.056,.029],
      [.061,.049],[.057,.078],[.045,.104],[.027,.117],[.025,.134],
      [.031,.145],[.029,.151],[.022,.151],[.018,.143],[.016,.11],
      [.044,.066],[.042,.027],[.001,.02]],24);
    sole('xtInJar',-1.913,1.393,-2.775,0x96afa2,mat.china);
    bead(-1.913,1.54,-2.775,.031);
  }

  // Positions along a brush are fractions of its full length. This keeps
  // the ferrules in contact with both upright and suspended bamboo shafts.
  function brush(A,B,r,c,tuft){
    const pt=t=>A.map((x,i)=>x+t*(B[i]-x));
    const part=(u,v,w,col,k,shape='pole')=>roundBeam(pt(u),pt(v),r*w,col,k,shape);
    part(0,.749,1,c,mat.lacquer);
    part(0,.047,1.073,black,mat.inkwood);
    for(const u of [.05,.679,.714])part(u,u+.009,1.079,bronze,mat.gilt);
    part(.735,.811,1.11,black,mat.inkwood);
    part(.793,.812,1.148,p.brass,mat.bronze);
    part(.811,1,1.16,tuft,mat.cotton,'xtInNib');
  }

  function brushes(){
    turned('xtInNib',[[.392,-.5],[.472,-.421],[.49,-.248],[.427,-.067],
      [.306,.145],[.119,.341],[.027,.5]],9);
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
    brush([x-.017,Y+.028,z+.016],[x-.112,1.114,z+.03],.0091,p.patina,0xa1b6a3);
    brush([x+.012,Y+.028,z-.016],[x+.017,1.083,z-.03],.0082,p.wood,0x68958b);
    brush([x+.027,Y+.028,z+.015],[x+.087,1.023,z+.032],.0089,black,0x443d32);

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


  function volume(x,y,z,w,d,h,yaw,cover){
    const {lay}=courtBay(a,x,z,yaw),b=w/2;
    lay('box',0,y+h/2,0,w-.009,h-.006,d-.008,0xd4c39f,mat.folio);
    for(const s of sides){
      lay('rail',0,y+h/2+s*(h-.006)/2,0,w,.006,d,cover,mat.cotton);
      lay('box',0,y+h/2+s*h*.129,0,w-.008,.0014,d-.006,paper,mat.folio);
    }
    lay('rail',b-.005,y+h/2,0,.011,h-.002,d-.002,cover,mat.cotton);
    // Six pierced stitches, with the outer leg returning to the back.
    lay('box',b-.023,y+h+.0007,0,.002,.0016,d-.039,paper,mat.cotton);
    for(let i=0;i<=5;i++){
      const u=(i/5-.5)*(d-.041);
      lay('box',b-.011,y+h+.0007,u,.025,.0016,.0025,paper,mat.cotton);
      lay('box',b+.0007,y+h/2,u,.002,h+.002,.0025,paper,mat.cotton);
    }
    lay('box',-b+.046,y+h+.0005,d*.148,.036,.0012,d*.48,paper,mat.folio);
    for(const s of sides)
      lay('box',-b+.046+s*.016,y+h+.00115,d*.148,.001,.0004,d*.452,leaf,mat.cotton);
    return y+h;
  }

  function library(){
    const x=-.066,z=-2.608;
    for(const s of sides){
      for(const j of sides)stud(x+s*.135,Y+.015,z+j*.19,.033,.03,.033,wood,mat.inkwood);
      rail(x,Y+.026,z+s*.19,.279,.012,.023,wood,mat.inkwood);
    }
    rail(x,Y+.038,z,.331,.018,.421,wood,mat.lacquer);
    rail(x,Y+.046,z,.328,.004,.418,p.iron,mat.bronze);
    const v=volume(x,Y+.048,z,.304,.384,.024,.015,0x535d58);
    const h=volume(x+.007,v,z+.003,.288,.365,.023,-.071,indigo);
    // The cloth wrap returns over the fore-edge. The hanging knot stays
    // clear of the reading bed even at the ends of its longest threads.
    const {at,lay}=courtBay(a,x+.007,z+.003,-.071);
    lay('box',.04,h+.0019,0,.026,.004,.368,leaf,mat.cotton);
    lay('plate',.04,h-.011,.184,.026,.025,.005,leaf,mat.cotton);
    lay('plate',.04,h+.005,.158,.038,.004,.034,bronze,mat.bronze,PI/4);
    line(t=>at(.04,h+.004-.027*t**3,.161+.072*t),8,.0023,bronze,mat.cotton);
    lay('bead',.04,h-.023,.233,.017,.014,.017,bronze,mat.bronze);
    lay('silkKnot',.04,h-.023,.233,.032,.055,.032,0x99553e,mat.cotton);
    lay('silkThreads',.04,h-.023,.233,.032,.055,.032,0xbc7752,mat.cotton);
    lay('pin',.04,h-.035,.233,.019,.005,.019,p.brass,mat.gilt);
    // The end of the main table and the lower shelf each carry a stack.
    let y=Y;
    for(const [i,c] of [leaf,0x624635,0x475a58,0x303f52].entries()){
      y=volume(1.097+.004*sin(i),y,-2.812+.01*cos(i),.297-.006*i,
        .369-.006*i,.032,PI/2+.046*sin(2*i),c);
    }
    y=.731;
    for(const [i,c] of [wood,indigo,leaf,0x75503b].entries()){
      y=volume(1.698-.005*i,y,-3.187+.012*sin(i),.29,.398-.008*i,
        .033,PI/2-.057*cos(i),c);
    }
  }

  // Page height is shared by the folded stock, the loose upper leaf and
  // the brush marks. The folds run into a narrow exposed gutter.
  function manuscripts(){
    const N=48,M=6;
    function fold(u,v){
      const x=abs(2*u-1);
      return .011+.027*(1-exp(-19*x))*exp(-3.56*x)
        +.0028*x**3*(1+sin(7*v+3*u))+.0022*sin(PI*v);
    }
    const point=(u,v,y)=>[(u-.5)*.568,y,(v-.5)*.309];
    board('xtInPages',N,M,(u,v,f)=>point(u,v,f?fold(u,v)-.001:.0038));
    board('xtInLeaf',N,M,(u,v,f)=>point(u,v,fold(u,v)-.0012*(1-f)));
    // Sample the actual piecewise planar surface instead of offsetting
    // the analytic curve, especially at the gutter where the page is steep.
    function inkLevel(u,v){
      const i=Math.floor(u*N),j=Math.floor(v*M),s=u*N-i,t=v*M-j;
      const h=(p,q)=>fold((i+p)/N,(j+q)/M);
      return h(0,0)*(1-max(s,t))+h(1,1)*min(s,t)+(s>t?h(1,0):h(0,1))*abs(t-s);
    }
    function painting(key,landscape){
      const xyz=[],uv=[],idx=[];
      function mark(u,v,U,V,r,R=r){
        const length=Math.hypot((u-U)*.568,(v-V)*.309);
        const du=(v-V)*.309/(.568*length),dv=(U-u)*.568/(.309*length);
        const n=max(1,Math.ceil(abs(u-U)*N*1.7),Math.ceil(abs(v-V)*M));
        for(let j=0;j<=n;j++){
          const t=j/n,k=xyz.length/3;
          for(const s of sides){
            const w=s*(r*(1-t)+R*t),a=u*(1-t)+U*t+du*w,b=v*(1-t)+V*t+dv*w;
            xyz.push(...point(a,b,inkLevel(a,b)+.00032));uv.push(a,b);
          }
          if(j)idx.push(k-2,k-1,k,k-1,k+1,k);
        }
      }
      const random=xuanduRandom(landscape?537:743);
      for(const i of [0,1]){
        const l=.047+.479*i,r=.474+.479*i;
        for(const v of [.08,.92])mark(l,v,r,v,.00078);
        for(const x of [l,r])mark(x,.08,x,.92,.00071);
        if(!i&&landscape){
          // A handful of dry strokes suggest distant ridges, pines and
          // ripples on a river. No lettering or copied page illustrations.
          for(let k=0;k<3;k++){
            const ridge=t=>.326+.091*k+.185*exp(-((t-.36-.124*k)**2)/.026)
              +.095*sin(15*t+2*k)+.024*sin(45*t);
            for(let j=0;j<24;j++){
              const u=j/24,U=(j+1)/24;
              mark(.08+u*.36,ridge(u),.08+U*.36,ridge(U),.0017,.0008);
              if(j%3===1)mark(.08+u*.36,ridge(u),.09+u*.36,ridge(u)-.057,.0027,.00017);
            }
          }
          for(let j=0;j<21;j++){
            const x=.073+.298*random(),v=.138+.082*random();
            mark(x,v,x+.016+.04*random(),v+.003,.0009,.00018);
          }
        }else{
          for(let j=0;j<8;j++){
            const x=l+(j+.5)*(r-l)/8;
            if(j)mark(x-.0267,.08,x-.0267,.92,.00038);
            // Broken, varying-width strokes leave ragged right margins.
            const count=6+Math.floor(5*random());
            for(let m=0;m<count;m++){
              if(random()<.097)continue;
              const z=.868-m*.074,u=x+.003*random();
              mark(u-.006,z,u+.006,z+.01,.0017,.00061);
              mark(u+.004,z+.019,u-.003,z-.029,.00145,.00081);
              if(random()>.25)mark(u+.008,z-.02,u-.008,z-.01,.00112,.00053);
            }
          }
        }
      }
      geo[key]=a.surfaceGeometry(xyz,uv,idx);
    }
    painting('xtInMountains',true);
    painting('xtInDraft',false);
    for(const [x,z,turn,size,key] of [[.599,-2.682,.019,1,'xtInMountains'],
        [.063,-3.046,-.13,.91,'xtInDraft']]){
      rail(x,Y+.002*size,z,.578*size,.004*size,.315*size,indigo,mat.cotton,turn);
      sole('xtInPages',x,Y,z,0xd4c29c,mat.folio,turn,size);
      sole('xtInLeaf',x,Y,z,paper,mat.folio,turn,size);
      sole(key,x,Y,z,0x514f43,mat.inkwood,turn,size);
    }
  }


  function scroll(){
    // A partly read scroll. The sheet wraps onto both rolls from below.
    const {lay,at}=courtBay(a,1.089,-2.465,-.052);
    board('xtInScroll',6,20,(u,v,h)=>{
      const z=(v-.5)*.129;
      const y=.001+.0024*h+.0032*sin(PI*v)**2*(1+.29*sin(8*u+v));
      return [(u-.5)*.311,y,z];
    });
    lay('xtInScroll',0,Y,0,1,1,1,paper,mat.folio);
    for(const s of sides){
      const r=s<0?.029:.016,z=s*.0645;
      roundBeam(at(-.156,Y+r,z),at(.156,Y+r,z),r,paper,mat.folio,'shaft');
      roundBeam(at(-.185,Y+r,z),at(.185,Y+r,z),.0089,wood,mat.lacquer,'pole');
      for(const j of sides){
        lay('pole',j*.17,Y+r,z,.024,.01,.024,bronze,mat.gilt,PI/2);
        lay('pole',j*.184,Y+r,z,.021,.009,.021,leaf,mat.jade,PI/2);
        lay('pole',j*.144,Y+r,z,r*2.04,.009,r*2.04,0xae885a,mat.cotton,PI/2);
      }
    }
  }

  function ink(){
    const rock=0x344043;
    // An oval grinding stone. Its well is cut into the top of the stone,
    // leaving a rounded ledge and a lower, shallower pool of liquid ink.
    turned('xtInStone',[[.001,0],[.085,0],[.099,.005],[.102,.022],
      [.101,.027],[.097,.031],[.081,.033],[.074,.032],[.071,.029],
      [.071,.023],[.068,.018],[.058,.016],[.001,.016]],32);
    put('xtInStone',.541,Y,-3.054,1.41,1,.886,rock,mat.ashlar,.067);
    put('shaft',.541,Y+.019,-3.054,.201,.007,.127,0x232a29,mat.tea,.067);
    rail(.528,Y+.008,-3.209,.169,.016,.032,0x2b2928,mat.inkwood,-.092);
    for(const s of sides)put('plate',.528+s*.056,Y+.016,-3.209+s*.005,
      .008,.0018,.031,bronze,mat.gilt,-.092);
    // The small seal box has a fitted lid and a separate stone seal.
    const {lay}=courtBay(a,.827,-3.077,.153);
    lay('plate',0,Y+.028,0,.148,.056,.122,0x753f31,mat.lacquer);
    lay('rail',0,Y+.056,0,.151,.004,.125,bronze,mat.bronze);
    lay('plate',0,Y+.067,0,.151,.02,.125,0x86503e,mat.lacquer);
    lay('plate',0,Y+.077,0,.061,.004,.061,p.iron,mat.bronze,PI/4);
    lay('bead',0,Y+.086,0,.025,.024,.025,leaf,mat.jade);
    for(const s of sides)lay('plate',0,Y+.051,s*.062,.022,.03,.004,p.brass,mat.bronze);
    lay('plate',-.077,Y+.013,.119,.044,.026,.044,0x8ea492,mat.china);
    lay('bead',-.077,Y+.033,.119,.032,.025,.025,p.patina,mat.jade);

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
    brush([.254,Y+.0079,-2.787],[.292,Y+.0475,-2.331],.0075,clove,black);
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
