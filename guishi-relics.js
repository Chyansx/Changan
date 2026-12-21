// The old mirror seller's booth. u runs up the lane, d towards the customer.
// The market floor is level here, even where the public stair climbs past it.
function guishiRelics(work){
  const {T,geo,mat,roundBeam,line,put,turned,sides}=work,p=guishiPaint;
  const {PI,sin,cos,min,max}=Math,turn=2*PI,yaw=1.44;
  const bay=courtBay(work,-3.915,-40.95,yaw),{at,lay}=bay;
  const random=guishiRandom(93177),wood=[0x704838,0x76513a,0x654130,0x845d43,0x724b38];
  const stick=(A,B,r,c=p.teak,m=mat.bamboo)=>roundBeam(at(...A),at(...B),r,c,m,'pin');
  const trace=(fn,n,r,c,k)=>line(t=>at(...fn(t)),n,r,c,k);
  const peg=(u,h,d,r=.023)=>lay('pin',u,h,d,r,.028,r,p.iron,mat.iron,0,PI/2);
  function binding(u,h,d,r){
    for(let i=0;i<4;i++){
      const a=PI/2+.108*sin(i*1.67+u);
      lay('gsLoop',u,h+.016*i,d,2*r,1.98*r,.173,i===1?p.teak:0x9d7550,mat.cord,0,a);
    }
  }

  // Two skins and a separately shaded cut edge. The facing of a sheet is
  // dv cross du. A second skin follows it round the fold under the eave.
  function sheet(key,n,m,point,wrap=false){
    const xyz=[],uv=[],faces=[],size=(n+1)*(m+1);
    for(const sign of [1,-1]){
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const [x,y,z,s,t]=point(i/n,j/m,sign),k=xyz.length/3;
        xyz.push(x,y,z);uv.push(s,t);
        if(i&&j){
          const a=k-n-2,b=k-n-1;
          if(sign>0)faces.push(a,k-1,k,a,k,b);
          else faces.push(a,k,k-1,a,b,k);
        }
      }
    }
    const rims=wrap?[[],[]]:[[]],last=rims[rims.length-1];
    if(!wrap)for(let j=0;j<m;j++)rims[0].push(j*(n+1));
    for(let i=0;i<=n;i++)rims[0].push(m*(n+1)+i);
    if(!wrap)for(let j=m-1;j>0;j--)rims[0].push(j*(n+1)+n);
    for(let i=n;i>=0;i--)last.push(i);
    for(const rim of rims)for(let i=0;i<rim.length;i++){
      const k=xyz.length/3,index=rim[i];
      for(const q of [index,index+size]){
        xyz.push(xyz[3*q],xyz[3*q+1],xyz[3*q+2]);uv.push(uv[q*2],uv[q*2+1]);
      }
      if(i)faces.push(k-2,k-1,k,k,k-1,k+1);
    }
    geo[key]=work.surfaceGeometry(xyz,uv,faces);
  }

  // Unequal bolts, with a bias seam pulled out of square at each lashing.
  // The reinforced leading edge lies on the long pole and curls over it.
  const cuts=[-2.445,-1.23,-.514,.889,2.184],rear=-3.535,front=.506;
  const progress=u=>(u-cuts[0])/(cuts[4]-cuts[0]);
  const crown=(u,t)=>5.51-.22*progress(u)-t*(.271+.676*progress(u));
  function seam(i,t){
    return cuts[i]+[.042,-.119,.092,-.088,-.03][i]*sin(PI*t);
  }
  function sail(i,a,v,off=0){
    const t=min(v,1),q=max(0,(v-1)*5),A=seam(i,t),B=seam(i+1,t);
    const u=A+(B-A)*a,span=sin(PI*a),free=sin(PI*t);
    const run=(front-rear)*t,phase=17*u+1.6*sin(t*4.79+u)+.79*t;
    const wrinkle=.035*sin(phase)+.014*cos(2.84*phase+.86*u)+.009*sin(73*u+3*t);
    const belly=(.068+.038*cos(2.9*u))*span*free;
    const crease=span*(wrinkle*(.24+.76*free)+.017*sin(7*run+4*u)*free);
    const margin=.206+.052*i/4+.105*span+.039*cos(8*u)+.019*sin(25*u+1.42);
    const lift=crown(u,t)-.191*free-belly+crease;
    const r=sin(min(1,q*2)*PI/2);
    return [u+.015*q*q*sin(17*u),lift-margin*q**1.23+off*(1-r),
      rear+run+.077*r+q*(1.9*wrinkle+.018*cos(7*u))+off*r,u,run+.275*q];
  }
  function awning(){
    const dyes=[0x854535,0x96603b,0x84503c,0x984d38];
    for(let i=0;i<4;i++){
      const key='gsRelicFly'+i;
      sheet(key,26,48,(s,t,f)=>sail(i,.0008+.9984*s,1.2*t,.0041*f));
      lay(key,0,0,0,1,1,1,dyes[i],mat.cloth);
      for(const q of [1.173,1.198]){
        trace(t=>sail(i,t,q,.004),40,q>1.18?.009:.0045,q>1.18?0x673c2c:0xb78a60,mat.stitch);
      }
      // A few hand-spun threads have escaped from the worn free edge.
      for(let j=0;j<13;j++){
        const a=random(),[u,h,d]=sail(i,a,1.2),len=.015+.06*random()**3;
        trace(t=>[u+.006*sin(7*t),h-len*t,d+.014*t*t],3,.0021,0x9b6949,mat.stitch);
      }
    }
    for(let i=0;i<=4;i++){
      const edge=t=>sail(min(i,3),i===4?1:0,t);
      trace(t=>edge(1.2*t),54,.0118,0x603c2b,mat.stitch);
      // The batten is bent under the same load as its seam.
      const underside=t=>{
        const [u,h,d]=edge(t);
        return [u,h-.046,d];
      };
      trace(underside,19,.044,p.elm,mat.bamboo);
      for(let j=0;j<10;j++){
        const q=.055+j*.097+.009*sin(5*j+i);
        stick(underside(q-.0037),underside(q+.0037),.048,p.teak,mat.bamboo);
      }
      for(let j=0;j<49;j++){
        const t=.017+.02369*j;
        stick(edge(t),edge(t+.011),.013,0xa98054,mat.stitch);
      }
    }
    // Salvaged cloth on the underside. The little repairs at the valance
    // are put on the exposed side so the stitches turn with the cloth.
    for(const [j,i,x,y,w,h,face] of [[0,0,.26,.41,.42,.167,-1],[1,1,.11,1.04,.45,.12,1],
      [2,2,.48,.809,.419,.146,-1],[3,3,.06,1.078,.283,.119,1],[4,2,.171,.123,.305,.132,1]]){
      const key='gsRelicMend'+j;
      const patch=(a,b,k=0)=>sail(i,x+w*a+.025*b,y+h*b+.006*sin(5*a),face*.014+k);
      sheet(key,16,10,(a,b,f)=>patch(a,b,.0032*f));
      lay(key,0,0,0,1,1,1,[0x614d43,0x705038,0x975032,0x7d5236,0x65554a][j],mat.cloth);
      for(const e of [.043,.953]){
        for(const scan of [a=>patch(a,e,.003*face),a=>patch(e,a,.003*face)]){
          for(let l=0;l<12;l++)stick(scan(l/12),scan((l+.563)/12),.0042,0xbc905f,mat.stitch);
        }
      }
    }

    for(const t of [0,1]){
      const d=t?front-.004:rear;
      stick([-2.52,crown(-2.52,t)-.105,d],[2.26,crown(2.26,t)-.105,d],.07,p.wood,mat.bamboo);
      for(const u of [-2.344,2.072]){
        const top=crown(u,t)-.092;
        lay('stile',u,top/2,d,.135,top,.131,p.wood,mat.oak);
        lay('plate',u,.088,d,.226,.176,.23,p.stone,mat.ashlar);
        for(const h of [.219,top-.397])lay('plate',u,h,d,.159,.059,.161,p.iron,mat.iron);
        binding(u,top-.118,d,.099);
        const dir=u<0?1:-1;
        stick([u,top-.63,d],[u+.514*dir,crown(u+.514*dir,t)-.108,d],.043,p.teak,mat.oak);
        const anchor=[u,top-.759,d];
        trace(f=>[u+dir*.872*f,anchor[1]+(crown(u+dir*.872,t)-.087-anchor[1])*f-.081*sin(f*PI),
          d+.033*sin(f*PI)],15,.013,0x92633e,mat.cord);
        binding(...anchor,.092);
      }
    }
    for(const u of [-2.344,2.072]){
      const pole=t=>[u,crown(u,t)-.215-.191*sin(PI*t),rear+t*(front-rear)];
      trace(pole,20,.063,p.wood,mat.bamboo);
      for(const t of [0,1]){
        const d=t?front:rear;
        stick([u,crown(u,t)-1.127,d],pole(t?.778:.217),.053,p.teak,mat.oak);
      }
    }
  }
  awning();

  // Back shutters in two depths. A lattice light is left open behind the
  // counter. The sign hangs on the crossrail between the shutter leaves.
  const [backX,,backZ]=at(0,0,-3.509),shutter=courtBay(work,backX,backZ,yaw);
  for(const [a,b,lit]of [[-2.27,-.281,0],[-.273,2.025,1],[2.034,4.729,0]]){
    const u=(a+b)/2,w=b-a;
    lay('plate',u,1.923,-3.62,w,3.846,.203,p.soot,mat.inkwood);
    guishiWindow(work,shutter,u,2.174,.038,w-.077,1.638,4,lit,1);
    for(let i=0;i<8;i++){
      const c=a+(i+.5)*w/8;
      lay('stile',c,.673,-3.486,w/8-.011,1.346,.093,wood[(i+3)%5],mat.oak);
      lay('stile',c,3.398,-3.483,w/8-.012,.797,.1,wood[(i+1)%5],mat.oak);
    }
    for(const y of [.186,1.225,3.159,3.824])lay('rail',u,y,-3.412,w+.013,.138,.13,p.wood,mat.ironwood);
  }
  for(const u of [-.274,4.725]){
    lay('stile',u,1.979,-3.409,.141,3.958,.152,p.wood,mat.oak);
    lay('plate',u,.087,-3.409,.231,.174,.259,p.slate,mat.ashlar);
  }
  for(const [j,glyph]of [8,9].entries()){
    const y=2.932-.459*j;
    lay('plate',-.274,y,-3.282,.437,.472,.118,p.ebony,mat.oak);
    lay('panel',-.274,y,-3.22,.388,.411,1,0xa6784a,mat.script+glyph);
  }
  lay('rail',3.391,3.974,-3.449,2.952,.131,.594,p.ebony,mat.inkwood);

  // The two low counters can be dismantled. The high cabinets have a second
  // shelf between the uprights. Keep their legs plumb under the pitched top.
  function cabinet(u,d,w,L,h,slope,tall=false){
    const c=cos(slope),s=sin(slope),D=L/2,U=w/2;
    const point=(x,y,b)=>[u+x,h+c*y-s*b,d+c*b+s*y];
    const on=(key,x,y,b,a,H,q,tint,kind,roll=0,tilt=0)=>
      lay(key,...point(x,y,b),a,H,q,tint,kind,roll,slope+tilt);
    for(let i=0;i<4;i++){
      on('gsCounter'+Math.floor(random()*5),0,-.041,L*((i+.5)/4-.5),w,.082,L/4-.003,wood[i+1],mat.plank);
    }
    for(const e of sides){
      const x=e*(U-.109);
      on('stile',e*(U-.019),.016,0,.044,.08,L+.011,p.teak,mat.ironwood);
      on('rail',0,.007,e*(D-.022),w-.078,.085,.044,p.ebony,mat.ironwood);
      const b=e*(D-.123);
      const [,Y,Z]=point(0,-.085,b);
      lay('rail',u,Y-.065,Z,w-.083,.139,.088,p.teak,mat.oak);
      lay('rail',u,.187,Z,w-.103,.107,.081,p.wood,mat.oak);
      for(const side of sides){
        const X=u+side*(U-.107);
        lay('stile',X,Y/2,Z,.102,Y,.101,wood[side+2],mat.ironwood);
        lay('plate',X,.059,Z,.142,.118,.141,p.ebony,mat.oak);
        lay('plate',X,.126,Z,.132,.029,.133,p.iron,mat.iron);
        if(e===1){
          peg(X,Y-.07,Z+.058,.036);peg(X,.187,Z+.056,.027);
          const joint=[X,Y-.379,Z];
          stick(joint,[X-.323*side,Y-.074,Z],.034,p.wood,mat.oak);
        }
      }
      on('rail',x,-.122,0,.083,.101,L-.021,p.wood,mat.oak);
      if(tall){
        lay('rail',u+x,.214,d-.022,.061,.092,L-.203,p.wood,mat.oak);
        lay('rail',u+x,1.318,d-.032,.063,.116,L-.046,p.teak,mat.oak);
      }
    }
    const floor=tall?1.433:h-.194;
    const frontEdge=point(0,-.085,D-.123)[2];
    lay('plate',u,floor*.505,d-.073,w-.207,floor-.245,L-.362,p.soot,mat.inkwood);
    const count=Math.floor(w/.316);
    for(let j=0;j<count;j++){
      const b=(w-.331)/count,X=u+(j+.5-count/2)*b;
      lay('stile',X,(floor+.166)/2,frontEdge-.037,b-.008,floor-.222,.054,wood[(j+1)%5],mat.oak);
    }
    for(const f of [.247,.723]){
      const x=u+(f-.5)*w;
      lay('plate',x,floor-.158,frontEdge+.016,.095,.123,.039,p.iron,mat.bronze);
      lay('bead',x,floor-.14,frontEdge+.044,.035,.038,.041,p.copper,mat.copper);
      lay('gsLoop',x,floor-.189,frontEdge+.061,.067,.109,.102,p.brass,mat.bronze);
    }
    if(tall){
      lay('rail',u,1.403,d,w-.046,.063,L-.04,p.teak,mat.oak);
      lay('rail',u,1.458,d+D-.048,w-.052,.056,.054,p.ebony,mat.ironwood);
      lay('plate',u,(h+1.412)/2,d-D+.044,w-.17,h-1.316,.086,p.wood,mat.oak);
    }
    // A few uneven scuffs expose end grain on the front retaining lip.
    for(let j=0;j<12;j++){
      const x=(random()-.5)*(w-.322),y=.005+.059*(random()-.5);
      const len=.02+.12*random()**3;
      on('rail',x,y,D-.001,len,.002+.003*random(),.004,0x9a6d4a,mat.plank,.06*(random()-.5));
    }
    return {on,point,D};
  }
  const low=cabinet(-1.32,.194,1.761,.758,.901,.129);
  const frontCase=cabinet(.773,.162,2.354,.82,.962,.191);
  const high=cabinet(-1.052,-.565,2.063,.642,2.176,.246,true);
  const far=cabinet(1.02,-.635,1.954,.669,2.34,.182,true);
  const sideCase=cabinet(3.417,-1.34,2.467,.962,.709,.096);

  // A length of faded brocade trapped under the stock. It rides up over
  // the wooden lip, then hangs free with most of its weight off centre.
  function runner(top,key,x,w,drop,color){
    const {D,point,on}=top;
    function cloth(a,t,off=0){
      const f=2*a-1,theta=f*6.765+.33*sin(8*t+a)+.218*f;
      const wrinkle=.035*sin(theta)+.015*sin(2.94*theta+.617)+.007*cos(5.3*theta);
      const q=max(0,(t-.5)*2),fall=drop*(1-.152*f+.145*cos(3.41*f)-.13*f*f+.068*sin(11*f));
      const v=x+w*f*.5+.022*q*q*cos(7*a+.13);
      if(t<.5){
        const lift=max(0,min(1,(t-.25)*6));
        return [v,.0048+.051*lift+.146*lift*wrinkle+off,D-.348+.376*t*2,a*w,t];
      }
      const t0=min(1,q*6),arc=sin(PI*t0*.5);
      return [v,.0558-fall*q**1.25+.146*wrinkle+off*(1-arc),
        D+.028+arc*.014+q*wrinkle+arc*off,a*w,t];
    }
    sheet(key,24,16,(a,t,f)=>cloth(a,t,.0031*f));
    on(key,0,0,0,1,1,1,color,mat.cloth);
    const hem=(a,t)=>point(...cloth(a,t,.0031).slice(0,3));
    for(const t of [.904,.947,.996])trace(a=>hem(a,t),34,t<.94?.004:.006,
      t<.96?0xaa8857:0x71533d,mat.stitch);
    for(let i=0;i<34;i++){
      const a=(i+.1+random()*.81)/34,[u,h,d]=hem(a,.995);
      const len=.02+.056*random();
      stick([u,h,d],[u+.017*random()-.009,h-len,d+.006],.0037,0xa48460,mat.stitch);
    }
  }
  runner(high,'gsRelicDamask',-.288,1.077,.273,0x885239);
  runner(low,'gsRelicHemp',.131,.529,.383,0x485c5a);
  runner(far,'gsRelicOchre',.292,.714,.216,0x936b48);
  runner(sideCase,'gsRelicOldSilk',-.537,.823,.271,0x60443c);

  // The two pins can carry several strings at once. Catch a few different
  // stone sizes between small dark spacers on each slack thread.
  function necklet(top,x,len,drop){
    const hook=(t,q)=>top.point(x+len*(t-.5),.016-(drop+q*.067)*4*t*(1-t),top.D+.092+.042*sin(t*PI));
    for(const k of [0,1]){
      const [a,b,d]=hook(k,0);
      stick(top.point(x+len*(k-.5),.016,top.D-.012),[a,b,d],.0078,p.iron,mat.bronze);
      lay('bead',a,b,d,.029,.03,.021,p.brass,mat.bronze);
    }
    for(const q of [0,1]){
      trace(t=>hook(t,q),16,.0036,0x76513f,mat.cord);
      const count=q?19:15;
      for(let j=1;j<count;j++){
        const f=j/count,r=.014+.018*sin(f*PI)+random()*.006;
        lay('bead',...hook(f,q),r,1.19*r,r,j%4?(q?0x89a28e:p.pale):p.brass,j%4?mat.crackle:mat.bronze);
      }
    }
  }
  necklet(high,-.197,.617,.195);
  necklet(far,.197,.54,.161);

  // Metalwork: the same turned shell is used for a small weighing pan and
  // its nested dishes. Do not pinch the return at the centre of a lathe.
  turned('gsRelicDish',[[.085,0],[.252,0],[.307,.028],[.379,.077],[.465,.169],
    [.501,.194],[.507,.215],[.496,.224],[.477,.219],[.448,.187],[.369,.106],
    [.288,.056],[.227,.036],[.085,.032],[.085,0]],28);
  turned('gsRelicJar',[[.161,0],[.257,0],[.267,.044],[.245,.071],[.31,.118],
    [.417,.211],[.482,.354],[.491,.461],[.472,.559],[.429,.647],[.341,.724],
    [.241,.764],[.167,.829],[.154,.931],[.189,.967],[.184,.994],[.159,1],
    [.125,.996],[.122,.965],[.128,.858],[.159,.771],[.243,.723]],28);
  turned('gsRelicFoot',[[.161,0],[.384,0],[.467,.044],[.491,.171],[.44,.264],
    [.336,.341],[.275,.649],[.219,.919],[.143,1],[.101,.926],[.112,.33],[.161,0]],22);
  function dish(on,x,y,d,size,c,k){
    on('gsRelicDish',x,y,d,size,size,size,c,k);
    on('pole',x,y+.016*size,d,.18*size,.031*size,.18*size,c,k);
  }
  function jar(on,x,d,w,h,c,k,y=0,lid=true){
    on('gsRelicJar',x,y,d,w,h,w,c,k);
    on('pole',x,y+.755*h,d,w*.447,.021*h,w*.447,p.soot,mat.pottery);
    on('pole',x,y+.034*h,d,w*.401,.047*h,w*.401,p.ash,mat.pottery);
    if(lid){
      on('gsRelicFoot',x,y+.996*h,d,w*.455,h*.136,w*.455,p.wood,mat.ironwood);
      on('bead',x,y+1.137*h,d,w*.109,w*.089,w*.105,p.brass,mat.bronze);
    }
  }

  // The reed rim has two wales and visible over-under turns at the binding.
  turned('gsRelicTray',[[.281,0],[.393,0],[.426,.029],[.486,.126],[.5,.143],
    [.494,.159],[.477,.164],[.456,.129],[.396,.042],[.279,.038],[.281,0]],36);
  // LatheGeometry does not normalise its last profile ring. Leave the
  // shared buckle untouched when preparing the small lamp and weight bands.
  geo.gsRelicBand=geo.gsBuckle.clone();
  for(const key of ['gsRelicBand','gsRelicDish','gsRelicJar','gsRelicFoot','gsRelicTray'])
    geo[key].normalizeNormals();
  function tray({on},x,d,b,l){
    const w=b*.948;
    on('gsRelicTray',x,.001,d,b,b,l,0xac8254,mat.wicker);
    on('gsAxle',x,.021*b,d,.579*b,.036*b,.579*l,0x9a764e,mat.wicker);
    on('gsHoop',x,.142*b,d,w,l*.948,b*.872,p.teak,mat.bamboo,0,PI/2);
    on('gsHoop',x,.088*b,d,w*.945,l*.896,b*.527,p.elm,mat.bamboo,0,PI/2);
    for(let j=0;j<19;j++){
      const q=turn*(j+.11*sin(j*5.36))/19;
      const X=x+.453*b*sin(q),Z=d+.453*l*cos(q);
      on('bead',X,.099*b,Z,.039*b,.138*b,.041*l,0xa37c50,mat.cord,-sin(q)*.413,.414*cos(q));
    }
    return b*.039;
  }
  // Old tally slips pinned over the lower lip. Marks differ by stock lot.
  function ticket({on,D},x,count){
    const a=(random()-.5)*.212;
    on('plate',x,-.052,D+.011,.113,.191,.013,0xcbb78c,mat.bamboo,a);
    on('pin',x-.026*sin(a),.019,D+.027,.02,.031,.02,p.iron,mat.iron,0,PI/2);
    for(let i=0;i<count;i++){
      const t=.03*(i-.782);
      on('rail',x-.014+t*sin(a),-.063-t,D+.019,.04+.037*random(),.009,.005,p.soot,mat.inkwood,a+.12*random());
    }
    on('plate',x+.028,-.106,D+.021,.028,.026,.004,p.red,mat.lacquer,a);
  }
  ticket(low,.516,2);ticket(frontCase,-.536,3);ticket(frontCase,.798,1);
  ticket(high,.662,2);ticket(far,-.194,3);ticket(sideCase,.233,1);

  // A fan has a broad fold, a narrow return and a finer pleated border.
  // The rib endpoints and the turn-back of the paper use the same angle.
  const blades=12;
  function pleat(t,r,z){
    const a=2.166*(.5-t),u=2*blades*t;
    const radial=r*(1-.013*cos(PI*u));
    return [radial*sin(a),radial*cos(a),z+.033*r*cos(PI*u),t,r];
  }
  sheet('gsRelicFan',4*blades,6,(t,r,f)=>pleat(t,.349+.651*r,f*.0047));
  sheet('gsRelicBorder',4*blades,2,(t,r,f)=>pleat(t,.898+.049*r,.009+f*.0029));
  function fan({on},x,d,r,color,trim,angle,lean){
    const base=.055,lift=sin(lean),run=cos(lean);
    const add=(name,u,y,z,w,h,b,c,k,roll=0)=>{
      const a=u*cos(angle)-y*sin(angle),v=u*sin(angle)+y*cos(angle);
      on(name,x+r*a,base+r*(v*run-z*lift),d+r*(v*lift+z*run),
        w*r,h*r,b*r,c,k,angle+roll,lean);
    };
    add('gsRelicFan',0,0,0,1,1,1,color,mat.cloth);
    add('gsRelicBorder',0,0,0,1,1,1,trim,mat.stitch);
    for(let i=0;i<=blades;i++){
      const a=(.5-i/blades)*2.166,outer=!i||i===blades;
      const len=outer?1.011:.825;
      add('stile',.474*len*sin(a),.474*len*cos(a),.017,outer?.043:.017,
        len,.026,outer?p.wood:0xb79464,mat.bamboo,-a);
    }
    add('gsAxle',0,0,.024,.094,.069,.094,p.brass,mat.bronze,0);
    add('bead',0,0,.051,.056,.056,.039,p.copper,mat.copper);
    on('plate',x,.029,d-.039,r*.619,.061,.133,p.ebony,mat.oak);
    on('stile',x,.083,d-.065,.031,.142,.037,p.teak,mat.oak,0,lean);
  }
  fan(high,-.297,.106,.477,0xdac7a0,0x95623c,.063,-.504);
  fan(far,.32,.151,.54,0xc0ad85,p.green,-.107,-.542);
  fan(frontCase,.674,.103,.362,0xa88761,0x794435,.149,-.721);

  // The raised back of a hand mirror: dull boss, chased ribs, inset stones.
  // The little edge hooks are offset from the face and return to the base.
  function mirror({on},x,d,w,tone,metal,lean){
    const h=.062+w*.483,s=sin(lean),c=cos(lean);
    const add=(shape,a,b,z,W,H,D,col,k,angle=0,tilt=0)=>
      on(shape,x+w*a,h+w*(b*c-z*s),d+w*(b*s+z*c),W*w,H*w,D*w,col,k,angle,lean+tilt);
    add('gsAxle',0,0,0,.991,.047,.991,tone,metal,0,PI/2);
    add('gsHoop',0,0,.023,.928,.928,.799,p.brass,mat.bronze);
    add('gsHoop',0,0,.031,.778,.778,.437,p.iron,mat.bronze);
    add('gsLoop',0,0,.032,.257,.257,.268,p.copper,mat.copper);
    for(let i=0;i<8;i++){
      const a=i*PI/4,s=sin(a),c=cos(a);
      add('bead',.272*s,.272*c,.027,.098,.206,.041,i%2?p.pale:p.brass,i%2?mat.pewter:mat.bronze,-a);
      add('bead',.417*s,.417*c,.03,.046,.046,.034,i===3?p.patina:p.iron,mat.verdigris);
    }
    add('bead',0,0,.036,.186,.184,.128,p.patina,mat.verdigris);
    on('rail',x,.034,d,w*.689,.068,.182,p.wood,mat.oak);
    on('stile',x,.163,d-.065,.041,.309,.051,p.wood,mat.oak,0,lean);
    for(const side of sides)on('stile',x+side*w*.197,.091,d+.061,.03,.124,.03,p.teak,mat.oak,0,-.183);
  }
  mirror(high,.508,.024,.501,0xd7cbb4,mat.pewter,-.289);
  mirror(far,-.553,.021,.476,p.patina,mat.verdigris,-.369);
  mirror(sideCase,-.738,-.086,.468,0xa6895d,mat.bronze,-.409);

  function folios({on},x,d,w,n){
    let h=.001;
    for(let i=0;i<n;i++){
      const H=.047+.033*random(),W=w*(.882+.11*random()),D=w*.591;
      const X=x+.065*(random()-.5),Z=d+.049*(random()-.5);
      const color=[0x5b483d,0x435553,0x795044,0x7d6948][i%4];
      on('plate',X,h+H/2,Z,W,H-.009,D,0xc2aa81,mat.cloth);
      for(const k of [.048,.952])on('plate',X,h+k*H,Z,W+.017,.011,D+.009,color,mat.cloth);
      on('rail',X,h+.5*H,Z-D/2,W,H,.022,color,mat.cloth);
      for(const v of [.137,.347,.756,.877])
        on('stile',X-W*.47,h+H/2,Z+D*(v-.5),.008,H+.019,.011,0xb9986c,mat.cord);
      h+=H+.003;
    }
  }
  folios(low,-.653,-.023,.323,3);
  folios(sideCase,.828,-.198,.534,4);
  folios(far,.688,.069,.389,2);
  function ornaments(caseTop,x,d,w,l){
    const {on,point}=caseTop,bed=tray(caseTop,x,d,w,l);
    const q=.232*w;
    const cord=[];
    for(let j=0;j<21;j++){
      const t=j*turn/21,r=q*(.857+.098*cos(t*3));
      const size=w*(.05+.024*(1+cos(t)));
      const bead=[x+w*.069+sin(t)*r,bed+.46*size,d+l*.265*cos(t)];
      cord.push(point(...bead));
      on('bead',...bead,size,size,size,
        j%5===1?p.brass:j%3===0?p.celadon:p.pale,j%5===1?mat.bronze:mat.china);
    }
    for(let j=0;j<cord.length;j++)stick(cord[j],cord[(j+1)%cord.length],.0026,p.teak,mat.cord);
    on('gsLoop',x-w*.139,bed+.024*w,d+.011,w*.34,l*.367,w*.354,0xa1baa6,mat.jade,0,PI/2);
    for(let i=0;i<3;i++){
      const u=x+w*(.23-.049*i);
      on('stile',u,bed+.004,d,.009,l*.492,.009,p.brass,mat.bronze,.117,PI/2);
      on('bead',u-.023*l,bed+.012,d+.194*l,.038,.03,.038,i===1?p.green:p.red,mat.crackle);
    }
  }
  ornaments(low,.536,.037,.474,.526);
  ornaments(frontCase,-.677,-.022,.731,.585);
  ornaments(high,.048,.207,.324,.178);
  const a=tray(frontCase,.045,-.011,.587,.622);
  dish(frontCase.on,-.042,a,.074,.223,p.pale,mat.china);
  jar(frontCase.on,.142,-.082,.159,.248,0x95ab9a,mat.crackle,a);
  const b=tray(sideCase,.072,.032,.794,.716);
  jar(sideCase.on,.141,-.043,.27,.325,p.green,mat.pottery,b);
  jar(sideCase.on,-.078,.075,.159,.191,p.teak,mat.sienna,b,false);
  dish(sideCase.on,.732,.004,.161,.289,p.pale,mat.china);
  jar(high.on,-.822,-.102,.213,.282,p.pale,mat.crackle);
  jar(high.on,.863,-.119,.185,.243,p.green,mat.pottery,0,false);
  dish(far.on,-.168,.004,.149,.229,p.celadon,mat.crackle);
  const shelf=(name,x,h,d,...args)=>lay(name,x,1.435+h,d,...args);
  for(const [x,d,w,h,col,k]of [
    [-1.76,-.614,.233,.33,p.wood,mat.pottery],[-1.435,-.577,.347,.513,p.green,mat.pottery],
    [-1.086,-.559,.249,.36,p.china,mat.crackle],[-.407,-.586,.291,.399,p.green,mat.pottery],
    [.394,-.639,.27,.383,p.china,mat.crackle],[.741,-.623,.334,.494,p.copper,mat.sienna],
    [1.046,-.583,.164,.288,p.teak,mat.pottery],[1.624,-.572,.283,.331,p.green,mat.pottery]
  ])jar(shelf,x,d,w,h,col,k,0,x<.8);
  dish(shelf,-.769,0,-.503,.284,p.china,mat.china);

  // A steelyard with an offset fulcrum. Adjacent links turn a quarter turn.
  // The three pan stays converge on the short end of the wooden scale beam.
  function chain(u,d,y,count,pitch){
    for(let i=0;i<count;i++){
      const a=y-(i+.5)*pitch;
      put('gsLoop',...at(u,a,d),pitch*.702,pitch*1.12,pitch*1.26,
        i%4===0?p.brass:0x93806a,i%4===0?mat.bronze:mat.pewter,yaw+i%2*PI/2-.412);
    }
    return y-count*pitch;
  }
  const hanger=-1.351,Y=crown(hanger,1)-.113;
  const balance=chain(hanger,front,Y,8,.073);
  const beamPoint=x=>[hanger+x,balance-.074*x,front];
  stick(beamPoint(-.367),beamPoint(.922),.027,p.ebony,mat.oak);
  for(const a of [-.34,-.287,.016,.354,.444,.556,.71,.813,.889])
    stick(beamPoint(a-.009),beamPoint(a+.009),.032,p.brass,mat.bronze);
  const [pan,top]=beamPoint(-.271),panY=top-.635;
  const fork=chain(pan,front,top,3,.059);
  for(let i=0;i<3;i++){
    const t=i*turn/3+.629;
    stick([pan,fork,front],[pan+.228*sin(t),panY+.093,front+.228*cos(t)],.0067,p.brass,mat.bronze);
  }
  dish(lay,pan,panY,front,.477,0xb29973,mat.bronze);
  lay('gsHoop',pan,panY+.098,front,.462,.462,.284,p.gold,mat.bronze,0,PI/2);
  const [wt,up]=beamPoint(.619),end=chain(wt,front,up,3,.067);
  lay('gsRelicFoot',wt,end-.184,front,.128,.187,.128,p.iron,mat.iron);
  lay('gsRelicBand',wt,end-.147,front,.116,.089,.116,p.copper,mat.copper);
  // A loose safety chain runs back to the near post, link by link.
  const loop=t=>[-2.348+.997*t,crown(-2.348+.997*t,1)-.093-.266*sin(PI*t),front];
  for(let i=0;i<19;i++){
    const t=(i+.5)/19,[x,y,d]=loop(t),[X,Y]=loop(t+.001);
    const a=Math.atan2(Y-y,X-x);
    const rot=new T.Euler().setFromRotationMatrix(new T.Matrix4().makeRotationZ(a)
      .multiply(new T.Matrix4().makeRotationX(i%2*PI/2)),'YXZ');
    put('gsLoop',...at(x,y,d),.081,.044,.089,i%5?p.iron:p.brass,mat.bronze,yaw+rot.y,rot.z,rot.x);
  }

  // The shallow screen stops below the roof. This leaves an air gap above
  // the paper windows for heat and smoke from the work lamps.
  for(let i=0;i<15;i++){
    const u=-2.131+i*.278;
    lay('stile',u,4.267,-3.502,.263,.803,.055,wood[(i+2)%5],mat.oak);
  }
  for(const y of [3.943,4.684])lay('rail',-.183,y,-3.446,4.35,.108,.107,p.ebony,mat.oak);
  // A second rail is mortised into the two side braces behind the scale.
  const lampD=-.432;
  const lantern={...work,put:(shape,...args)=>put(shape==='gsBuckle'?'gsRelicBand':shape,...args)};
  const beamY=u=>crown(u,.768)-.215-.191*sin(PI*.768);
  stick([-2.36,beamY(-2.36),lampD],[2.118,beamY(2.118),lampD],.065,p.wood,mat.bamboo);
  for(const [x,y,w,h,tint]of [[-.539,3.396,.38,.472,0xe9c088],[1.566,3.282,.304,.461,0xb16945]]){
    const ceiling=beamY(x);
    guishiLantern(lantern,...at(x,y,lampD),w,h,ceiling-y-h/2,tint,true);
    put('gsLoop',...at(x,ceiling,lampD),.159,.176,.173,p.brass,mat.bronze,yaw+PI/2);
    for(let i=0;i<7;i++){
      const a=turn*i/7;
      trace(t=>{
        const r=w*(.324+.157*(1-(2*t-1)**2)**.532);
        return [x+r*sin(a),y+(t-.5)*h,lampD+r*cos(a)];
      },12,.0059,p.wood,mat.bamboo);
    }
  }

  // The travelling night light sits on a turned plinth. Faintly coloured
  // glass is confined to the fluted panes between the dark copper ribs.
  function nightLight(){
    const x=-1.651,d=.194;
    const lens=(a,t,r=0)=>{
      const w=.103+.087*sin(t*PI)**.754+.011*cos(8*a)*sin(PI*t)+r;
      return [w*sin(a),.381*t,w*cos(a),a/turn,t];
    };
    sheet('gsRelicLight',56,14,(u,t,f)=>lens(-turn*u,t,.0031*f),true);
    lay('gsRelicFoot',x,.889,d,.295,.397,.296,p.patina,mat.verdigris);
    lay('gsAxle',x,1.281,d,.284,.054,.284,p.iron,mat.bronze);
    lay('gsRelicLight',x,1.307,d,1,1,1,0xa973b8,mat.glass);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      trace(t=>{
        const [u,h,v]=lens(a,t,.006);
        return [x+u,1.307+h,d+v];
      },14,.008,p.iron,mat.bronze);
    }
    for(const y of [1.315,1.685])lay('gsRelicBand',x,y,d,.269,.192,.269,p.copper,mat.copper);
    lay('gsAxle',x,1.697,d,.276,.028,.276,p.soot,mat.iron);
    lay('gsRelicFoot',x,1.711,d,.23,.112,.23,p.copper,mat.copper);
    lay('gsLoop',x,1.844,d,.09,.116,.143,p.brass,mat.bronze);
  }
  nightLight();
}
