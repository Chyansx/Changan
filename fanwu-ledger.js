// The issue counter is built in desk coordinates. The two ledgers, hanging
// slips and individual folios all use the same front-to-back paper grain.
function fanwuLedger(work){
  const {geo,mat,put,turned,roundBeam,surfaceGeometry,sides}=work;
  const {PI,sin,cos,hypot,round}=Math;
  const top=fanwuPlan.desk.top;
  const brass=0xb48849,gold=0xe2bf7c,bronze=0x735339,umber=0x44302a;
  const black=0x302729,red=0x742f25,green=0x265949,ink=0x252324;
  const ivory=0xead5a6,paper=0xdbbd89,edge=0xb18e64;

  // All the separate leaves of one finish share an indexed mesh. The two
  // faces have their own normals and the narrow cut edges are closed, even
  // where the paper turns down over the lip of the desk.
  const pages=new Map();
  function grid(cols,rows,point,tint,kind=mat.paper,page=0){
    const name='fwPageLeaf'+kind+'_'+tint.toString(16);
    if(!pages.has(name))pages.set(name,{xyz:[],uv:[],idx:[],tint,kind});
    const {xyz,uv,idx}=pages.get(name);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,[x,y,z,s=u,t=v]=point(u,v),k=xyz.length/3;
      // Leave a full UV unit between folios. The shader can recover the
      // page number even at a curled edge without another draw call.
      xyz.push(x,y,z);uv.push(s+2*page,t);
      if(i&&j){
        const a=k-cols-2;
        idx.push(a,a+1,k,a,k,k-1);
      }
    }
  }
  function folio(cols,rows,shape,tint=ivory,kind=mat.print,page=0){
    grid(cols,rows,(u,v)=>shape(u,v,1),tint,kind,page);
    grid(cols,rows,(u,v)=>shape(1-u,v,0),paper);
    // Subdivide the actual cut face of the bound leaves at each gathering.
    const cuts=kind===mat.paper?[0,.28,.34,.57,.63,.82,.88,1]:[0,1];
    for(let i=1;i<cuts.length;i++){
      const height=h=>cuts[i-1]+(cuts[i]-cuts[i-1])*h;
      const shade=i%2?edge:0x9f7952;
      grid(cols,1,(u,h)=>shape(u,0,height(h)),shade);
      grid(cols,1,(u,h)=>shape(1-u,1,height(h)),shade);
      grid(rows,1,(v,h)=>shape(0,1-v,height(h)),shade);
      grid(rows,1,(v,h)=>shape(1,v,height(h)),shade);
    }
  }

  function register(x,z,yaw,w,d,open,firstPage){
    const {lay,at}=courtBay(work,x,z,yaw);
    lay('rail',0,top+.005,0,2*w+.018,.01,d+.016,umber,mat.blackwood);
    lay('rail',0,top+.012,0,2*w+.014,.006,d+.012,red,mat.lacquer);
    roundBeam(at(0,top+.017,-d/2-.009),at(0,top+.017,d/2+.009),.016,red,mat.lacquer,'pole');
    for(const side of sides){
      // The folded signatures bow out of a shallow gutter. A second sheet
      // lifts off the stack closer to the binding than the turned leaf.
      function leaf(u,v,h){
        const r=side<0?1-u:u,f=2*v-1;
        const arch=sin(PI*r),lift=r*r*(.6+.4*cos(PI*v));
        const bend=.008*arch+.013*lift;
        const bulk=.018+arch*(.024+.005*f)+bend;
        const rise=(side<0?open:.014)*(arch**1.45)*(.92+.16*f);
        const Y=top+.014+bulk*Math.min(1,h)+Math.max(h-1,0)*(rise+.00225+.01*lift);
        const X=side*(.008+r*(w-.008)-.003*h*r-.018*(open/.068)*Math.max(h-1,0)*arch*(side<0?1:.2));
        return at(X,Y,(.5-v)*(d-.004*h)+.004*sin(PI*r)*cos(PI*v));
      }
      folio(16,5,(u,v,h)=>leaf(u,v,h),paper,mat.paper);
      for(const h of [1.4,2]){
        const printed=h===2;
        folio(24,9,(u,v,k)=>{
          const q=leaf(u,v,h);
          q[1]+=(k-1)*.00145;
          return q;
        },printed?ivory:paper,printed?mat.print:mat.paper,printed?firstPage+Number(side>0):0);
      }
    }
  }
  register(-.764,-.24,.045,.175,.336,.067,0);
  register(-.36,-.314,-.132,.186,.348,.025,4);

  // Each station describes a front edge in desk depth, elevation, tangent
  // angle and sideways drift. Mapping the print by arc length keeps the
  // ruling evenly spaced through the tight turn and the curled lower hem.
  function slip(x,width,profile,phase){
    let length=0;
    const distances=profile.map(([z,y],i)=>{
      if(i)length+=hypot(z-profile[i-1][0],y-profile[i-1][1]);
      return length;
    });
    folio(12,profile.length-1,(u,v,k)=>{
      const i=round(v*(profile.length-1)),[z,y,a,dx]=profile[i],f=2*u-1;
      const wave=f*f*(.0052+.0024*sin(f*5.3+v*2+phase));
      const amount=wave+.0017*k;
      return [x+f*width*.5+dx,top+y+cos(a)*amount,z+sin(a)*amount,u,distances[i]/length];
    },0xcead79,mat.print,length>.39?2:3);
  }
  slip(-1.377,.218,[
    [.068,-.189,2.48,-.014],[.053,-.194,1.92,-.015],[.041,-.189,1.4,-.016],
    [.034,-.171,1.55,-.017],[.034,-.117,1.56,-.017],[.03,-.052,1.43,-.009],
    [.026,-.021,1.21,-.006],[.019,-.006,.92,-.003],[.009,.001,.52,0],
    [0,.003,.15,.003],[-.046,.002,0,.012],[-.092,0,0,.033],
    [-.161,.004,0,.07],[-.25,.016,.22,.093],[-.288,.031,.4,.109]
  ],.3);
  slip(-1.973,.232,[
    [.023,-.052,1.39,-.004],[.017,-.017,1.23,-.002],[.013,-.005,.98,0],
    [.005,.002,.54,.004],[-.009,.002,.06,.006],[-.067,0,0,.008],
    [-.162,.004,.06,.004],[-.224,.012,.21,-.006]
  ],1.1);
  slip(-.324,.168,[
    [.039,-.053,1.07,.025],[.025,-.031,1.19,.017],[.017,-.009,.88,.009],
    [.009,.001,.48,.006],[-.012,.004,.08,0],[-.054,0,0,-.016],[-.095,.003,.07,-.033]
  ],2.7);
  for(const [name,{xyz,uv,idx,tint,kind}]of pages){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    put(name,0,0,0,1,1,1,tint,kind);
  }

  // Two bronze guide rods hang above a shallow press bed. The cam, pin
  // and back plate have complete profiles viewed from the clerk's side.
  const press=courtBay(work,-1.638,-.267,-.018);
  function stamp(shape,u,y,z,w,h,d,c,k,roll=0,pitch=0){
    press.lay(shape,u,top+y,z,w,h,d,c,k,roll,pitch);
  }
  stamp('rail',0,.026,0,.419,.052,.216,umber,mat.blackwood);
  stamp('rail',0,.059,0,.407,.024,.2,bronze,mat.steel);
  stamp('plate',0,.076,0,.293,.014,.178,red,mat.lacquer);
  stamp('rail',0,.394,0,.416,.047,.174,brass,mat.gilt);
  stamp('rail',0,.426,0,.439,.022,.194,gold,mat.gilt);
  stamp('rail',0,.372,0,.335,.012,.133,bronze,mat.steel);
  for(const s of sides){
    stamp('stile',s*.175,.211,0,.059,.383,.182,umber,mat.blackwood);
    stamp('stile',s*.15,.217,.086,.012,.341,.013,bronze,mat.steel);
    stamp('rail',s*.18,.401,0,.077,.069,.207,brass,mat.gilt);
    stamp('plate',s*.18,.401,.104,.04,.034,.006,umber,mat.steel);
    stamp('pole',s*.063,.23,.006,.01,.273,.01,bronze,mat.steel);
    stamp('cap',s*.063,.102,.006,.01,.025,.01,brass,mat.gilt);
    stamp('plate',s*.058,.458,0,.09,.072,.13,brass,mat.gilt,s*-.52);
    stamp('plate',s*.081,.035,.108,.056,.037,.009,brass,mat.gilt);
    stamp('plate',s*.08,.035,.114,.022,.025,.004,bronze,mat.steel,PI/4);
    for(const end of sides){
      stamp('plate',s*.175,.064,end*.092,.068,.037,.017,bronze,mat.steel);
      stamp('pole',s*.18,.401,end*.106,.014,.009,.014,gold,mat.gilt,0,PI/2);
    }
  }
  stamp('plate',0,.464,0,.075,.09,.137,bronze,mat.steel);
  stamp('pole',0,.464,0,.065,.182,.065,umber,mat.blackwood,0,PI/2);
  for(const end of sides){
    stamp('pole',0,.464,end*.093,.051,.018,.051,gold,mat.gilt,0,PI/2);
    stamp('pole',0,.464,end*.104,.016,.008,.016,brass,mat.gilt,0,PI/2);
    stamp('plate',0,.035,end*.109,.072,.033,.007,bronze,mat.steel);
    stamp('plate',0,.035,end*.114,.023,.025,.006,gold,mat.gilt,PI/4);
  }

  // Compressed folded records sit between the two cheeks of a low frame.
  const left=courtBay(work,-1.946,-.532,.031);
  left.lay('rail',0,top+.013,0,.291,.026,.243,umber,mat.blackwood);
  left.lay('rail',0,top+.363,0,.286,.022,.222,umber,mat.blackwood);
  for(const s of sides){
    left.lay('stile',s*.133,top+.186,0,.02,.34,.224,umber,mat.blackwood);
    left.lay('plate',s*.133,top+.342,.112,.024,.035,.009,bronze,mat.steel);
  }
  for(let i=0;i<7;i++){
    const y=top+.026+i*.046,shift=.007*sin(i*2.2),front=.103+.013*cos(i*2.4);
    left.lay('rail',shift,y+.023,front-.1,.182,.046,.2,i%2?ivory:paper,mat.paper);
    for(const s of sides){
      left.lay('pole',shift+s*.09,y+.023,front-.1,.046,.2,.046,i%2?ivory:paper,mat.paper,0,PI/2);
      left.lay('pole',shift+s*.09,y+.023,front,.02,.002,.02,edge,mat.paper,0,PI/2);
    }
    left.lay('rail',shift,y+.023,front,.176,.003,.003,edge,mat.paper);
  }

  // Scrolls run across the narrow tower. A paper spiral on each cut end
  // and silk straps remain visible through the open-sided frame.
  const shelf=courtBay(work,1.458,-.43,.393);
  function rack(shape,u,y,z,w,h,d,c,k,roll=0){
    shelf.lay(shape,u,top+y,z,w,h,d,c,k,roll);
  }
  rack('plate',0,.015,0,.279,.03,.237,umber,mat.blackwood);
  rack('plate',0,.039,0,.259,.018,.213,brass,mat.gilt);
  for(const s of sides)for(const end of sides){
    const u=s*.1,z=end*.097;
    rack('stile',u,.442,z,.022,.866,.022,umber,mat.blackwood);
    for(const y of [.054,.828])rack('stile',u,y,z,.03,.056,.03,bronze,mat.steel);
    rack('plate',u,.879,z,.033,.014,.033,brass,mat.gilt);
  }
  rack('rail',0,.827,0,.248,.035,.224,umber,mat.blackwood);
  rack('rail',0,.852,0,.256,.019,.226,bronze,mat.steel);
  turned('fwPageScroll',[[.008,-.5],[.036,-.5],[.039,-.49],[.039,.49],[.036,.5],[.008,.5]],20);
  turned('fwPageTie',[[.038,-.5],[.041,-.42],[.041,.42],[.038,.5]],16);
  work.patch('fwPageSpiral',44,1,(u,v)=>{
    const a=PI*5.42*u,r=.01+.023*u+.0029*v;
    return [r*sin(a),.0006+.001*v,r*cos(a),u,v];
  });
  for(const [tier,y]of [.06,.322,.584].entries()){
    rack('rail',0,y,0,.247,.026,.204,bronze,mat.steel);
    for(const z of [-.091,.091])rack('rail',0,y+.017,z,.218,.022,.009,brass,mat.gilt);
    for(const [j,d]of [-.04,.04,0].entries()){
      const u=.024*sin(tier*2+j*3.6),L=.404+.05*cos(tier*5.5+j*3);
      const h=y+.052+(j===2?.067:0);
      rack('fwPageScroll',u,h,d,1,L,1,(tier+j)%2?ivory:paper,mat.paper,PI/2);
      rack('pole',u,h,d,.018,L+.038,.018,bronze,mat.bamboo,PI/2);
      for(const s of sides){
        rack('fwPageSpiral',u+s*L/2,h,d,1,1,1,edge,mat.paper,-s*PI/2);
        rack('fwPageTie',u+s*L*.337,h,d,1,.012,1,j===2?red:edge,j===2?mat.lacquer:mat.paper,PI/2);
        rack('pole',u+s*(L/2+.015),h,d,.023,.012,.023,brass,mat.gilt,PI/2);
      }
    }
  }

  // A celadon wash cup, its water surface and the writing brush standing
  // against the lip. The ferrules follow the same axis as the shaft.
  turned('fwPageWash',[[.034,0],[.047,.001],[.048,.01],[.04,.017],[.05,.021],
    [.068,.042],[.072,.068],[.062,.092],[.059,.1],[.065,.108],[.065,.114],
    [.057,.114],[.053,.106],[.052,.093],[.063,.067],[.056,.045],[.034,.027],[.009,.026]],24);
  const wx=-1.074,wz=-.179;
  put('fwPageWash',wx,top,wz,1,1,1,0x8c9b83,mat.china);
  put('pole',wx,top+.011,wz,.096,.007,.096,brass,mat.gilt);
  turned('fwWashCollar',[[.057,0],[.066,0],[.066,.003],[.063,.011],[.056,.011],[.057,0]],24);
  put('fwWashCollar',wx,top+.089,wz,1,1,1,bronze,mat.steel);
  put('pole',wx,top+.064,wz,.127,.003,.127,0x354445,mat.ink);
  const brush=t=>[wx-.622*t+.019,top+.026+.783*t,wz-.04*t];
  roundBeam(brush(0),brush(.277),.0084,0xa9713e,mat.bamboo,'pole');
  for(const t of [.102,.241,.268])roundBeam(brush(t),brush(t+.01),.0097,red,mat.lacquer,'pole');
  roundBeam(brush(.251),brush(.268),.0093,brass,mat.gilt,'pole');

  const seal=courtBay(work,-1.137,-.058,.246);
  seal.lay('plate',0,top+.005,0,.069,.01,.069,red,mat.lacquer);
  seal.lay('plate',0,top+.018,0,.073,.017,.073,bronze,mat.steel);
  seal.lay('plate',0,top+.03,0,.06,.009,.06,brass,mat.gilt);
  seal.lay('pole',0,top+.037,0,.034,.009,.034,bronze,mat.steel);
  geo.fwPageSeal=new work.T.TorusGeometry(.023,.0065,8,28);
  seal.lay('fwPageSeal',0,top+.059,0,1,1,1,gold,mat.gilt);
  for(const s of sides)seal.lay('bead',s*.015,top+.038,0,.017,.02,.016,brass,mat.gilt);

  // A fitted seal box with a rebated lid and a split brass escutcheon.
  const caddy=courtBay(work,.853,-.484,-.13);
  function casePart(shape,x,y,z,w,h,d,c,k){
    caddy.lay(shape,x,top+y,z,w,h,d,c,k);
  }
  casePart('rail',0,.012,0,.242,.024,.216,umber,mat.blackwood);
  casePart('rail',0,.03,0,.292,.015,.248,0x18372c,mat.jadePaint);
  casePart('plate',0,.114,0,.277,.155,.231,green,mat.jadePaint);
  casePart('plate',0,.19,0,.273,.013,.229,black,mat.blackwood);
  casePart('rail',0,.2,0,.293,.009,.246,bronze,mat.steel);
  casePart('rail',0,.213,0,.3,.02,.251,green,mat.jadePaint);
  casePart('plate',0,.225,0,.265,.014,.217,0x366955,mat.jadePaint);
  casePart('pole',0,.233,0,.05,.005,.05,brass,mat.gilt);
  casePart('bead',0,.245,0,.039,.029,.039,bronze,mat.steel);
  for(const s of sides){
    casePart('stile',s*.126,.114,.113,.012,.157,.009,0x204535,mat.jadePaint);
    casePart('plate',s*.085,.193,-.12,.03,.039,.012,bronze,mat.steel);
    casePart('plate',s*.123,.052,.116,.028,.03,.008,brass,mat.gilt);
  }
  casePart('plate',0,.168,.115,.036,.041,.009,brass,mat.gilt);
  casePart('plate',0,.211,.125,.043,.019,.007,gold,mat.gilt);
  casePart('stile',0,.176,.125,.013,.056,.009,bronze,mat.steel);

  // The stone has a sunken ink pool and a higher ridge across the back.
  // Its flattened foot and the base of the press both sit on the datum.
  const ix=.535,iz=-.161;
  turned('fwPageStone',[[.048,0],[.086,0],[.094,.008],[.094,.017],[.099,.025],
    [.099,.034],[.095,.041],[.087,.045],[.079,.044],[.073,.041],[.07,.027],
    [.064,.024],[.014,.024]],28);
  put('fwPageStone',ix,top,iz,1.15,1,1.01,0x484443,mat.steel);
  put('pole',ix,top+.028,iz,.164,.008,.144,ink,mat.ink);
  put('pole',ix,top+.009,iz,.218,.008,.192,bronze,mat.steel);
  // Carve both sides of the crescent rest, leaving an open well at the front.
  const rest=courtCasting(work,'fwPageRest');
  rest.leaf([[-.098,.032,0,.008,.007],[-.083,.078,-.01,.019,.023],
    [-.055,.105,-.032,.022,.031],[-.03,.11,-.046,.023,.032],
    [.005,.132,-.058,.025,.036],[.036,.12,-.055,.026,.032],
    [.065,.118,-.043,.018,.031],[.093,.084,-.022,.018,.019],[.101,.033,0,.007,.006]],
    0xa89c80,mat.stoneHall,[[-.26,.003,brass]],4);
  rest.finish(ix,top,iz,.2);
}
