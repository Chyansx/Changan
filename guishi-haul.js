// A single-wheel porter's cart. The axle is the plan datum. The fork runs
// aft in +u, opening into two shafts with a low sling between the grips.
function* guishiHaul(work){
  const {T,mat:m,geo,sides,surfaceGeometry}=work,p=guishiPaint;
  const {sin,cos,abs,min,max,exp,PI,hypot,atan2}=Math,tau=2*PI;
  const {lay}=courtBay(work,-21.14,-4.89,.48);
  const H=.516,rand=guishiRandom(27651);
  const stocks=[];
  function stock(name,color,kind){
    const s={name:'gsHaul'+name,color,kind,xyz:[],uv:[],idx:[]};
    stocks.push(s);
    return s;
  }
  const ash=stock('Ash',p.teak,m.oak),jujube=stock('Spokes',0x783e2e,m.ironwood),
    worn=stock('Wear',0x966d49,m.oak),heart=stock('Heart',0x4e3126,m.ironwood),
    iron=stock('Tyre',0x473d36,m.iron),bronze=stock('Bush',0x986b44,m.bronze),
    hide=stock('Hide',0x6a3f2a,m.leather),hemp=stock('Hemp',0xab875c,m.hawser),
    tar=stock('Tar',0x6c4a31,m.cord),thread=stock('Stitch',0xc8a77a,m.stitch),
    flax=stock('Flax',0xac8960,m.cloth),dyed=stock('Dyed',0x52706a,m.cloth),
    rust=stock('Clout',0x8c4836,m.cloth);
  const row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
  const ring=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i));
  const mix=(a,b,t)=>a+(b-a)*t;
  const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const bruise=(v,w)=>exp(-((v/w)**2));

  // Share vertices along and around a section. A doubled cloth edge ends
  // with a narrow turned hem, so no triangle bridges the hollow of a fold.
  function loft({xyz,uv,idx},rows,ends='cap',turns=0){
    const n=rows[0].length,last=rows.length-1,base=xyz.length/3;
    for(let i=0;i<=last;i++){
      const lo=base+i*n,hi=i<last?lo+n:base;
      for(let j=0;j<n;j++){
        xyz.push(...rows[i][j]);
        // Carry the phase in the angle on a closed hank. Six full
        // rotations close exactly with no jump across the end joint.
        if(turns&&ends==='loop')uv.push(j/n-i*turns/(last+1)/3,0);
        else uv.push(j/n,(turns||1)*i/last);
        if(i===last&&ends!=='loop')continue;
        const k=(j+1)%n;
        idx.push(lo+j,lo+k,hi+j,lo+k,hi+k,hi+j);
      }
    }
    if(ends==='loop')return;
    for(const i of [0,last]){
      const root=base+i*n;
      if(ends==='hem'){
        for(let j=0;j<n/2-1;j++){
          const a=root+j,b=root+n-1-j;
          if(i)idx.push(a,a+1,b,b,a+1,b-1);
          else idx.push(a,b,a+1,b,b-1,a+1);
        }
      }else{
        const hub=xyz.length/3,centre=[0,0,0];
        for(let j=0;j<n;j++){
          const a=root+j,b=root+(j+1)%n;
          for(let k=0;k<3;k++)centre[k]+=rows[i][j][k]/n;
          if(i)idx.push(hub,a,b);else idx.push(hub,b,a);
        }
        xyz.push(...centre);uv.push(.5,(turns||1)*i/last);
      }
    }
  }

  // Parallel transport keeps a flat section from flipping at the bottom of
  // a hanging loop. The three lobes on a hawser advance with the lay.
  function cord(stock,knots,r,steps,n=6,loop=false,turns=0){
    const path=new T.CatmullRomCurve3(knots.map(q=>new T.Vector3(...q)),loop);
    const {normals,binormals}=path.computeFrenetFrames(steps,loop);
    const rows=[];
    for(let i=0;i<=steps-(loop?1:0);i++){
      const t=i/steps,P=path.getPointAt(t),a=normals[i],b=binormals[i];
      const size=typeof r==='function'?r(t):r;
      rows.push(ring(n,v=>{
        const R=turns?size*(1+.109*cos(3*v-tau*t*turns)):size;
        return P.clone().addScaledVector(a,R*cos(v)).addScaledVector(b,R*sin(v)).toArray();
      }));
    }
    loft(stock,rows,loop?'loop':'cap',turns);
  }
  const loop=(stock,n,f,r,k=6)=>cord(stock,ring(n,f),r,n,k,true);
  function peg(x,y,z,w,l,color=p.iron,kind=m.iron){
    lay('pin',x,y,z,w,l,w,color,kind,0,PI/2);
  }
  function arm(x,y,X,Y,z,h,d,color=p.wood){
    lay('rail',.5*(x+X),.5*(y+Y),z,hypot(X-x,Y-y),h,d,color,m.oak,atan2(Y-y,X-x));
  }
  // An eased square tends to a rounded octagon at mortises and grips.
  function section(a,power){
    const y=cos(a),z=sin(a),k=(abs(y)**power+abs(z)**power)**(-1/power);
    return [k*y,k*z];
  }
  const hub=(a,r,z=0)=>[cos(a)*r,H+sin(a)*r,z];
  const turn=(stock,points,n=32,closed=true)=>loft(stock,points.map(
    ([z,r])=>ring(n,a=>hub(a,r,z))),closed?'loop':'cap');

  function wheel(){
    // Six short felloes. Each join sits between two tenons. The scarf
    // faces diverge a little towards the outer edge under the iron shoe.
    const sector=PI/3,phase=.079;
    for(let i=0;i<6;i++){
      const start=i*sector+phase;
      const edge=[[.419,.038],[.427,.046],[.471,.049],[.502,.041],
        [.504,-.04],[.473,-.049],[.429,-.046],[.419,-.036]];
      loft(i===3?worn:i%2?ash:heart,row(17,t=>edge.map(([r,z])=>{
        const a=start+.003+t*(sector-.006)+.295*(r-.458);
        const chip=.004*bruise(t-.19,.073)+.0017*sin(31*a+i);
        return hub(a,r+(r<.433?chip:0),z*(1+.016*cos(51*a)-chip*3));
      })));
      for(const s of sides){
        // A short strap bridges the joint. The pins enter adjacent pieces.
        const z=s*.048;
        lay('plate',...hub(start,.461,z),.066,.093,.009,p.iron,m.iron,start);
        for(const a of [start-.067,start+.067])
          peg(...hub(a,.461,z+s*.005),.014,.011,p.copper,m.bronze);
      }
      if(i%2===0){
        cord(heart,row(6,t=>hub(start+.24+.31*t,.449+.009*t+.002*sin(8*t),-.0479)),
          t=>.0008+.0029*sin(PI*t),12,5);
      }
    }
    const shoe=[[.491,.039],[.495,.047],[.506,.045],[.516,.035],
      [.52,.014],[.519,-.015],[.516,-.034],[.505,-.046],[.494,-.046],[.491,-.037]];
    loft(iron,ring(120,a=>shoe.map(([r,z])=>{
      const nick=.0014*sin(11*a)+.0011*cos(31*a)-.0047*bruise(a-2.127,.059);
      return hub(a,r+nick*(r>.502?1:.27),z+.0016*cos(18*a));
    })),'loop');
    // Narrowed roots leave room between the twelve spoke mortises.
    for(let i=0;i<12;i++){
      const a=phase+sector*(i+.5)/2,offset=.0038*(rand()-.5);
      const stations=[[.089,.018,.02],[.136,.022,.024],[.162,.023,.025],
        [.197,.016,.018],[.352,.014,.017],[.407,.017,.021],[.441,.017,.021]];
      loft(i===8?worn:jujube,stations.map(([r,w,h])=>ring(12,v=>{
        const [u,d]=section(v,4.7),q=w*u+offset*sin(7*r);
        return [r*cos(a)-q*sin(a),H+r*sin(a)+q*cos(a),h*d];
      })));
      peg(...hub(a,.448),.014,.101,i===8?p.elm:p.ebony,m.ironwood);
    }
    turn(heart,[[-.144,.069],[-.138,.08],[-.107,.087],[-.062,.096],
      [-.049,.11],[.051,.109],[.061,.097],[.125,.086],[.143,.071]],40,false);
    for(const s of sides){
      const z=s*.084;
      turn(bronze,[[z-.017,.081],[z-.017,.097],[z-.013,.102],
        [z+.014,.102],[z+.019,.096],[z+.019,.081]]);
      turn(iron,[[.146*s-.011,.038],[.146*s-.01,.071],
        [.146*s+.011,.072],[.146*s+.011,.039]]);
      // The axle passes through both hardwood cheeks; a keyed washer
      // bears against each outside face, with the pin above the shoulder.
      lay('plate',.014,H,.201*s,.231,.148,.092,p.ebony,m.ironwood);
      lay('plate',.011,H,.25*s,.183,.127,.019,p.iron,m.iron);
      for(const x of [-.059,.078])peg(x,H+.034,s*.26,.023,.026,p.copper,m.bronze);
      const b=s*.269;
      turn(bronze,[[b-.012,.036],[b-.011,.058],[b+.01,.058],[b+.012,.036]],24);
      lay('pin',0,H,s*.29,.014,.136,.014,p.iron,m.iron,.156);
      peg(-.009,H+.06,s*.29,.022,.024,p.copper,m.bronze);
    }
    lay('gsAxle',0,H,0,.082,.632,.082,p.wood,m.ironwood,0,PI/2);
  }

  const ties=[.766,1.368],bed=.716;
  function frame(){
    // The pair of timbers are full depth beside the axle. Behind the
    // platform they rise, spread and turn down to a hand-sized section.
    const stations=[[-.184,.516,.196,.041,.028],[-.17,.516,.197,.057,.036],
      [.119,.516,.202,.058,.036],[.48,.519,.23,.055,.038],
      [.742,.519,.259,.055,.039],[1.359,.519,.294,.055,.039],
      [1.71,.518,.313,.056,.042],[1.818,.524,.318,.053,.04],
      [2.023,.559,.329,.046,.039],[2.191,.611,.333,.04,.034],
      [2.308,.649,.334,.036,.034],[2.387,.661,.334,.033,.031],
      [2.42,.664,.334,.028,.027],[2.623,.664,.334,.025,.025],
      [2.65,.664,.334,.035,.034],[2.673,.664,.334,.034,.033],
      [2.688,.664,.334,.022,.021]];
    for(const s of sides){
      loft(ash,stations.map(([x,y,d,h,w])=>ring(16,a=>{
        const [u,v]=section(a,x<1.83?5:x<2.31?3:2);
        return [x,y+h*u,d*s+w*v];
      })));
      const d=s*.334;
      const sleeve=(f,profile)=>loft(f,profile.map(([x,r])=>
        ring(20,a=>[x,.664+r*cos(a),d+r*sin(a)])),'loop');
      sleeve(bronze,[[2.387,.024],[2.391,.036],[2.413,.035],[2.418,.024]]);
      sleeve(hide,[[2.414,.021],[2.418,.031],[2.431,.032],[2.533,.029],
        [2.607,.03],[2.625,.032],[2.636,.025],[2.631,.019]]);
      cord(tar,row(100,t=>[2.421+.208*t,.664+(.03+.0016*cos(t*tau))*cos(tau*9*t),
        d+(.03+.0016*cos(t*tau))*sin(tau*9*t)]),.0025,118,5);
      // A brass eye and two laps of doubled hide retain each end of the sling.
      lay('plate',2.315,.648,d,.047,.083,.082,p.ebony,m.leather,.24);
      loop(bronze,24,a=>[2.316+.039*cos(a),.588+.045*sin(a),d],.0078,7);
      peg(2.313,.654,d,.02,.095,p.copper,m.bronze);
      // The legs splay out from the rear bolster. Their shoes stand on
      // the deck while two short braces carry the fore-and-aft thrust.
      const foot=1.529,z=.396*s;
      lay('stile',1.45,.28,.346*s,.099,.565,.088,p.wood,m.ironwood,.29,-.19*s);
      lay('plate',foot,.025,z,.152,.064,.125,p.ebony,m.ironwood);
      lay('plate',foot-.012,.079,z-.007*s,.12,.038,.112,p.iron,m.iron,.087);
      peg(foot-.012,.079,z-.007*s,.019,.123,p.copper,m.bronze);
      arm(1.48,.179,1.123,.526,.349*s,.057,.054);
      peg(1.485,.172,.356*s,.023,.106,p.iron);
      lay('plate',1.366,.527,.297*s,.162,.137,.103,p.iron,m.iron);
      peg(1.366,.526,.297*s,.031,.123,p.copper,m.copper);
      const toe=[.326,.519,s*.218];
      cord(tar,row(68,t=>{
        const a=tau*4*t,[u,v]=section(a,5);
        return [toe[0]+.073*t,toe[1]+.06*u,toe[2]+s*.005*t+.043*v];
      }),.009,88,7);
      for(const x of [.548,1.665]){
        lay('stile',x,.714,.464*s,.057,.289,.067,p.wood,m.ironwood);
        peg(x,.688,.469*s,.022,.078,p.iron);
      }
    }
    arm(1.46,.219,1.46,.291,0,.079,.741,p.ebony);
    // Through arms project just enough to carry the knotted eyes clear
    // of the board ends. Pins stop the lashings slipping outboard.
    for(const x of [.547,...ties,1.66]){
      const long=ties.includes(x);
      lay('plate',x,.614,0,.086,.084,long?1.122:.992,p.wood,m.ironwood);
      if(long)for(const s of sides){
        lay('pin',x,.617,.535*s,.019,.13,.019,p.iron,m.iron);
        lay('plate',x,.614,.553*s,.091,.092,.032,p.iron,m.iron);
        peg(x,.615,.573*s,.019,.019,p.copper,m.bronze);
      }
    }
    for(let i=0;i<5;i++){
      const d=(i-2)*.178;
      lay(i%2?'gsBoard2':'gsBoard0',1.106,.685,d,1.205,.061,.174,
        [p.elm,p.teak,p.wood,p.teak,0x76513b][i],m.oak);
      for(const x of [.544,1.661])
        lay('pin',x,.714,d,.016,.015,.016,p.iron,m.iron);
    }
    for(const x of [.55,1.662]){
      lay('plate',x,.781,0,.048,.134,.93,p.wood,m.oak);
      lay('plate',x,.844,0,.062,.025,.926,p.teak,m.oak);
      for(const s of sides)peg(x,.813,s*.466,.022,.076,p.copper,m.bronze);
    }

    // Curve the leather over both eyes and down under its own weight.
    const sling=(t,w,b=0)=>{
      const u=2*t-1,y=.21+.345*u*u,d=.334*u,angle=atan2(.69*u,.334);
      const k=.032*(1-.18*u*u),rise=b+.003*cos(PI*w)+.005*w*sin(6*t);
      return [2.318+.069*(1-u*u)+k*w,y+rise*cos(angle),d-rise*sin(angle)];
    };
    loft(hide,row(46,t=>[...row(6,v=>sling(t,1-2*v,.004)),
      ...row(6,v=>sling(t,2*v-1,-.004))]),'hem');
    for(const s of sides){
      cord(tar,row(38,t=>sling(t,.87*s,.003)),.0038,44,5);
      const d=s*.334;
      lay('plate',2.318,.54,d,.059,.053,.024,p.wood,m.leather);
      peg(2.318,.542,d,.012,.029,p.copper,m.bronze);
    }
  }

  // Package cross sections are measured in the loaded state. The lower
  // face settles flat; the corners draw inward as the sewn ends turn back.
  // Both packs share the two stations where the lashings bite.
  function bale(stock,cx,bottom,cz,L,h,b,seed){
    const upper=stock===dyed;
    const A=L*.5;
    function cloth(x,a,offset=0){
      const [v,u]=section(a,5.1),f=(x-cx)/A,q=abs(f);
      const side=abs(u),top=max(0,v),turn=q**10;
      let nip=0,fold=0;
      for(const grip of ties){
        const dx=x-grip;
        nip+=bruise(dx,.034);
        // Folds open away from each compressed shoulder.
        fold+=.0068*bruise(dx,.14)*sin(101*abs(dx)+8*a+seed)
          +.0039*bruise(dx,.19)*sin(64*dx-10*a+seed);
      }
      const crimp=.004*sin(29*x-7*a+seed)+.0023*cos(18*a+14*x)
        +.0035*sin(6*a+17*x)*cos(3*a+seed);
      const crease=crimp+fold-.01*nip-.011*turn*(1+sin(11*a+seed+8*f));
      const width=b*(1-.175*turn+.018*sin(9*x+seed));
      const shoulder=.5*h*(1-.188*turn);
      const y=bottom+.5*h+v*(shoulder+crease-.01*nip-.007*top*q*q);
      const base=bottom+max(0,y-bottom-.018*max(0,-v)**4);
      const flat=upper?base:min(bottom+h,base+.011*top**5);
      const z=cz+u*(width+crease+.008*side*sin(4*a+seed));
      return [x+.008*turn*cos(7*a+seed),flat+v*offset,z+u*offset];
    }
    const end=(s,a,q,lift=0)=>{
      const [x,y,z]=cloth(cx+s*A,a);
      const tuck=.022*(1-q**4)+.004*q*q*sin(7*a+seed)*(1-q);
      return [mix(cx+s*A,x,q*q)+s*(tuck+lift),mix(bottom+h*.5,y,q),mix(cz,z,q)];
    };
    const close=s=>[.21,.46,.69,.848,.956].map(q=>ring(72,a=>end(s,a,q)));
    const rows=row(62,t=>ring(72,a=>cloth(cx+A*(2*t-1),a)));
    loft(stock,[...close(-1),...rows,...close(1).reverse()]);
    // Folded end binding and overhand repair stitches. Each short stitch
    // starts in the cloth and rises across the welt before entering again.
    for(const s of sides){
      loop(tar,58,a=>end(s,a,.91,.002),.0045);
      for(let j=0;j<25;j++){
        const a=tau*(j+.11*rand())/25;
        cord(thread,row(3,t=>end(s,a+.104*t,.845+.11*t,-.002+.012*sin(PI*t))),
          .0023,4,5);
      }
    }
    const seam=x=>-1.837+.061*sin(7*x+seed)-.028*sin(19*x);
    for(const s of sides){
      cord(tar,row(60,t=>{
        const x=cx+A*(2*t-1);
        return cloth(x,seam(x)+.041*s,.0017);
      }),.0047,64);
    }
    for(let i=0;i<31;i++){
      const x=cx-A+.027+(L-.081)*(i+.09*rand())/31;
      cord(thread,row(4,t=>cloth(x+.015*t,seam(x)+.081*(2*t-1),-.003+.012*sin(PI*t))),
        .0024,4,5);
    }
    return cloth;
  }

  function cargo(){
    const low=bale(flax,1.105,bed-.003,.001,1.043,.416,.423,1.831);
    const high=bale(dyed,1.061,bed+.407,-.007,.883,.348,.377,3.911);
    // A replacement piece of coarse sacking bends around the corner.
    const darn=(a,r,h)=>{
      const x=1.526+.093*r*cos(a)+.008*sin(3*a)*r;
      return low(x,-1.258+.258*r*sin(a)+.061*r*cos(a),h);
    };
    loft(rust,[[.317,-.006],[.903,-.005],[1,.002],[.953,.007],[.669,.009],[.31,.008]]
      .map(([r,h])=>ring(32,a=>darn(-a,r,h))));
    for(let j=0;j<17;j++){
      cord(thread,row(4,t=>darn(tau*(j+t*.68)/17,.837,.005+.006*sin(PI*t))),.0019,5,5);
    }

    const over=(i,a)=>high(ties[i],a,.011+(i===0?.011*min(1,max(0,7*(.755-a))):0));
    const stay=(i,s,t)=>lerp(over(i,s*1.085),[ties[i],.652,s*.486],t);
    const [,shoulder,edge]=over(0,-1.085);
    // One remnant of madder cloth sits under the forward rope. It hugs
    // the shoulder, then hangs clear of the seam on the lower bale.
    function sheet(v,t){
      const k=min(.55,t),x=.64+.299*v+.055*k+.023*sin(3*k+v*2);
      const q=max(0,(t-.55)/.45),a=.642-1.82*min(1,t/.55);
      const ripple=.004*cos(21*v+4*t)+.0026*sin(37*v-7*t);
      const [u,y,z]=high(x,a,.012+ripple);
      const drop=q*(.386+.054*sin(5*v)+.016*cos(13*v)+.009*sin(29*v));
      const X=u+.008*q*q,Y=y-drop;
      const Z=z-q*.095+q*(.016*sin(19*v+q)+.01*sin(32*v));
      const reach=mix(edge,-.486,max(0,(shoulder-Y)/(shoulder-.652)));
      const tension=bruise(X-ties[0],.047);
      return [X,Y,Z+tension*max(0,reach+.013-Z)];
    }
    // Measure the lining and thread offsets normal to the folded face.
    // Closely spaced edge rows keep the short return from rounding over.
    function flap(v,t,lift=0){
      const q=sheet(v,t);
      if(!lift)return q;
      const du=new T.Vector3(...sheet(v+.002,t)).sub(new T.Vector3(...sheet(v-.002,t)));
      const dt=new T.Vector3(...sheet(v,t+.002)).sub(new T.Vector3(...sheet(v,t-.002)));
      return du.cross(dt).normalize().multiplyScalar(lift).add(new T.Vector3(...q)).toArray();
    }
    const folds=[0,.002,.006,...row(38,t=>.014+.972*t),.994,.998,1];
    const width=[0,.004,.012,...row(28,v=>.026+.948*v),.988,.996,1];
    loft(rust,folds.map(t=>[...width.map(v=>flap(v,t)),...width.map(v=>flap(1-v,t,-.003))]),'hem');
    for(const v of [.033,.964])cord(tar,row(42,t=>flap(v,t,.001)),.003,48,5);
    for(const t of [.916,.977])cord(thread,row(30,v=>flap(v,t,.001)),.0027,39,5);
    for(let i=0;i<19;i++){
      const v=(i+.41*rand())/19,q=flap(v,1),len=.012+.021*rand();
      cord(i%3?rust:tar,[q,[q[0]+.003,q[1]-.01,q[2]-.002],
        [q[0]+.011*rand(),q[1]-len,q[2]-.008]],t=>.0025-.0014*t,4,5);
    }

    // One rope over each saddle. The free stretches run straight from
    // the compressed shoulder to a turn around a projecting timber.
    for(let i=0;i<2;i++){
      const x=ties[i];
      const arch=row(34,t=>over(i,(2*t-1)*1.085));
      const run=s=>row(7,t=>stay(i,s,.039+.961*t));
      cord(hemp,[...run(-1).reverse(),...arch,...run(1)],.014,206,9,false,51);
      for(const s of sides){
        const turn=[stay(i,s,.98),[x-.038,.664,s*.493],[x-.056,.642,s*.496],
          [x-.057,.588,s*.499],[x-.044,.564,s*.502],[x,.559,s*.502],
          [x+.042,.565,s*.503],[x+.056,.599,s*.5],[x+.054,.66,s*.49],
          [x+.038,.708,s*.482],[x+.018,.784,s*.47],stay(i,s,.79)];
        cord(hemp,turn,.0128,40,8,false,8);
        cord(tar,row(48,t=>{
          const [u,h,d]=stay(i,s,.785+.092*t),a=tau*4*t;
          return [u+.009+.024*cos(a),h,d+.02*sin(a)];
        }),.0059,58,6);
      }
    }
    // A stopped eye in the spare end of the aft lashing, seized with
    // smaller cord. The three cut yarns spring apart past the binding.
    const end=[1.431,.751,-.487];
    cord(hemp,[[1.376,.78,-.468],[1.405,.789,-.486],end,[1.488,.72,-.505],
      [1.507,.659,-.519],[1.469,.637,-.517],[1.43,.702,-.504],
      [1.42,.753,-.526],[1.466,.759,-.531],[1.486,.707,-.532],
      [1.437,.68,-.533],[1.426,.614,-.536],[1.437,.532,-.549]],.0125,65,8,false,13);
    cord(tar,row(32,t=>[1.436-.004*t+.014*cos(6*PI*t),.543+.026*t,
      -.548+.014*sin(6*PI*t)]),.0039,36,6);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      cord(i===1?tar:hemp,row(5,t=>[1.437+(.005+.017*t)*cos(a+t),
        .535-.068*t+.007*i*t,-.549+(.006+.019*t)*sin(a+t)]),t=>.0066-.0048*t,8,6);
    }
  }

  function hank(){
    // The returned tip curls through the coil. It is riveted to the
    // exposed end of the last bolster, clear of the splayed wooden shoe.
    lay('plate',1.66,.627,-.497,.066,.104,.017,p.iron,m.iron);
    peg(1.66,.656,-.507,.022,.028,p.copper,m.bronze);
    cord(bronze,[[1.66,.654,-.496],[1.66,.589,-.51],[1.66,.55,-.532],
      [1.66,.544,-.589],[1.66,.582,-.616],[1.66,.611,-.611]],
      t=>.012-.007*t**4,24,9);
    for(let i=0;i<4;i++){
      const n=i-1.5;
      const path=ring(46,a=>{
        const top=cos(a),slip=(1-top)*.5;
        return [1.66+(.099+.013*i+.052*slip)*sin(a)+.03*slip,
          .566-(.386+.025*sin(i*1.93))*slip+.006*cos(4*a+i),
          -.568-.022*n+.018*slip*sin(3*a+i*.6)];
      });
      cord(i===1?tar:hemp,path,.0127,66,8,true,18);
    }
    cord(tar,row(84,t=>[1.655+.124*cos(tau*4*t),.483-.066*t+.012*cos(tau*4*t),
      -.566+.061*sin(tau*4*t)]),.0085,104,7);
    cord(hemp,[[1.78,.44,-.576],[1.808,.384,-.586],[1.836,.292,-.574],
      [1.823,.213,-.547],[1.799,.161,-.554],[1.831,.121,-.539]],.0125,32,8,false,8);
  }

  wheel();
  yield;
  frame();
  yield;
  cargo();
  yield;
  hank();
  for(const {name,xyz,uv,idx,color,kind} of stocks){
    geo[name]=surfaceGeometry(xyz,uv,idx);
    lay(name,0,0,0,1,1,1,color,kind);
  }
}
