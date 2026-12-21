// Repairs at the head of the quay. Each fixture has a local datum on the
// planks. The rotating parts use the same axle coordinates as their bearings.
function guishiGoods(work){
  const {T,geo,mat:m,sides}=work,p=guishiPaint,rand=guishiRandom(794231);
  const {sin,cos,PI,abs}=Math,tau=2*PI;
  const wood=[p.wood,m.oak],elm=[p.elm,m.oak],dark=[p.ebony,m.inkwood],
    redwood=[0x693b2c,m.ironwood],iron=[0x483e38,m.iron],steel=[p.iron,m.iron],
    bronze=[0x90603e,m.bronze],brass=[p.brass,m.bronze],oxide=[p.patina,m.verdigris],
    hide=[0x613c2c,m.leather],russet=[0x764331,m.leather],wax=[0x402c24,m.leather],
    hemp=[0xb18a5d,m.cord],twine=[0x886441,m.cord],red=[0x91392b,m.cloth],
    hem=[0xb26b46,m.stitch],cane=[0xac7b45,m.bamboo],reed=[0x996c42,m.wicker];
  const vec=a=>new T.Vector3(...a);
  const samples=(n,f,closed=false)=>Array.from({length:closed?n:n+1},(_,i)=>f(i/n));
  function curve(q,n){
    const path=new T.CatmullRomCurve3(q.map(vec));
    return samples(n,t=>path.getPoint(t).toArray());
  }
  const alias=key=>{
    const name='gsDray'+key;
    if(!geo[name])geo[name]=geo[key];
    return name;
  };
  function fixture(id,x,z,yaw){
    const {at,lay}=courtBay(work,x,z,yaw),surfaces=new Map();
    const block=(q,w,h,d,f,roll=0,pitch=0)=>
      lay(alias(w>h*3?'rail':h>w*3?'stile':'plate'),...q,w,h,d,...f,roll,pitch);
    const nail=(q,w,f)=>lay(alias('bead'),...q,w,w,w,...f);
    const rod=(a,b,r,f,key='pole')=>work.roundBeam(at(...a),at(...b),r,...f,alias(key));
    function post(a,b,w,f){
      const A=vec(at(...a)),B=vec(at(...b)),axis=B.clone().sub(A);
      work.put(alias('stile'),...A.lerp(B,.5).toArray(),w,axis.length(),w,...f,0,0,0,axis.normalize());
    }

    // One closed contour per station. The narrow edges of a bent slat are
    // joined across its thickness, never filled across the hollow of a fold.
    function skin(f,rows,closure='flat'){
      const [color,kind]=f,k='gsDray'+id+kind+'_'+color.toString(16);
      if(!surfaces.has(k))surfaces.set(k,{f,xyz:[],uv:[],idx:[]});
      const {xyz,uv,idx}=surfaces.get(k),base=xyz.length/3,n=rows[0].length;
      const count=rows.length;
      for(let i=0;i<count;i++){
        const a=base+i*n,b=base+((i+1)%count)*n;
        for(let j=0;j<n;j++){
          xyz.push(...rows[i][j]);uv.push(j/n,i/(count-1));
          const l=(j+1)%n;
          if(i+1<count||closure==='loop')idx.push(a+j,a+l,b+l,a+j,b+l,b+j);
        }
      }
      if(closure==='loop')return;
      for(const i of [0,count-1]){
        const a=base+i*n;
        if(closure==='fold'){
          for(let j=0;j<n/2-1;j++){
            const l=a+j,r=a+n-1-j;
            if(i)idx.push(l,l+1,r-1,l,r-1,r);
            else idx.push(l,r-1,l+1,l,r,r-1);
          }
        }else{
          const centre=rows[i].reduce((c,v)=>c.add(vec(v)),new T.Vector3());
          const h=xyz.length/3;
          xyz.push(...centre.multiplyScalar(1/n).toArray());uv.push(.5,i?1:0);
          for(let j=0;j<n;j++){
            const l=a+j,r=a+(j+1)%n;
            if(i)idx.push(h,l,r);else idx.push(h,r,l);
          }
        }
      }
    }
    const circle=(n,point)=>samples(n,t=>point(t*tau),true);
    function turn(f,axis,profile,n=32,loop=false){
      skin(f,profile.map(([t,r])=>circle(n,a=>axis(t,r*cos(a),r*sin(a)))),loop?'loop':'flat');
    }

    // Carry a section along the measured centreline. Correct the small
    // residual twist of closed hanks all the way round the loop.
    function strand(f,q,r,b=6,closed=false){
      const v=q.map(vec),n=v.length,rot=new T.Quaternion();
      const dir=v.map((_,i)=>v[(i+1===n&&!closed)?i:(i+1)%n].clone()
        .sub(v[i===0&&!closed?0:(i+n-1)%n]).normalize());
      const axis=abs(dir[0].y)<.91?new T.Vector3(0,1,0):new T.Vector3(1,0,0);
      const u=[axis.cross(dir[0]).normalize()];
      for(let i=1;i<=n;i++)u.push(u[i-1].clone().applyQuaternion(rot.setFromUnitVectors(dir[i-1],dir[i%n])));
      const twist=closed?Math.atan2(u[n].clone().cross(u[0]).dot(dir[0]),u[n].dot(u[0])):0;
      skin(f,v.map((c,i)=>{
        const h=typeof r==='number'?r:r(i/(n-1)),w=dir[i].clone().cross(u[i]);
        return circle(b,a=>c.clone().addScaledVector(u[i],h*cos(a+twist*i/n))
          .addScaledVector(w,h*sin(a+twist*i/n)).toArray());
      }),closed?'loop':'flat');
    }
    const ring=(f,fn,r,n=32,b=6)=>strand(f,circle(n,fn),r,b,true);
    const bend=(f,q,r,n=14,b=6)=>strand(f,curve(q,n),r,b);
    // Cloth with a pressed leading edge, a rippled reverse and picked hems.
    function ribbon(f,knots,width,phase){
      const line=curve(knots,23);
      const pt=(i,v,back=0)=>{
        const [u,h,d]=line[i],t=i/23,q=(v-.5)*2;
        const w=width*(.72+.25*sin(2*t)+.06*sin(15*t+phase));
        const roll=.45*sin(5*t+phase),rise=.013*sin(6.26*v+phase+5*t)*sin(2.84*t);
        return [u+q*w*cos(roll),h+.019*q*t**6+.007*t**5*cos(24*v),d+q*w*sin(roll)+rise-back];
      };
      skin(f,line.map((_,i)=>[...samples(10,v=>pt(i,1-v)),...samples(10,v=>pt(i,v,.006))]),'fold');
      for(const v of [.043,.953])strand(hem,line.map((_,i)=>pt(i,v)),.0023,5);
    }
    function finish(){
      for(const [name,{f,xyz,uv,idx}]of surfaces){
        geo[name]=work.surfaceGeometry(xyz,uv,idx);
        lay(name,0,0,0,1,1,1,...f);
      }
    }
    return {lay,block,nail,rod,post,skin,circle,turn,strand,ring,bend,ribbon,finish};
  }

  // Bent felloes are tenoned onto the spokes and shod with a separate
  // iron tyre. The axle basis is also used for the windlass hand wheel.
  function wheel(b,hub,R,face,hand=false){
    const {turn,post,rod,nail,ring}=b;
    const ax=(t,v,w)=>face(t*R,v*R,w*R);
    const pt=(a,r,t=0)=>ax(t,r*cos(a),r*sin(a));
    turn(wood,ax,[[-.128,.83],[-.115,.94],[-.091,.976],[.091,.976],
      [.115,.954],[.128,.831],[.095,.804],[-.095,.804]],56,true);
    turn(iron,ax,[[-.128,.945],[-.123,.985],[-.094,1],[.094,1],[.124,.985],
      [.129,.943],[.101,.935],[-.092,.937]],64,true);
    turn(dark,ax,[[-.288,.191],[-.22,.244],[-.13,.263],[.114,.261],[.21,.241],[.283,.191]],32);
    for(const s of sides){
      turn(bronze,ax,[[-.036+s*.199,.211],[-.033+s*.199,.255],[.028+s*.199,.258],
        [.039+s*.199,.226],[.031+s*.199,.197]],24,true);
      if(hand)ring(brass,a=>pt(a,.871,.127*s),.009,48);
    }
    const N=hand?6:10;
    for(let i=0;i<N;i++){
      const a=i*tau/N+.214;
      post(pt(a,.19),pt(a,.865),R*(hand?.117:.087),i===2?elm:wood);
      if(hand){
        const curve=t=>pt(a+.17*sin(PI*t),.226+.581*t,.072);
        b.strand(i===3?oxide:bronze,samples(17,curve),t=>.016+.009*sin(2*PI*t),7);
        rod(pt(a,.711),pt(a,.813),.036,bronze);
      }
      nail(pt(a,.87,.124),R*.067,i%4?bronze:oxide);
      if(i%2===0){
        const q=a+PI/N;
        post(pt(q,.811,.127),pt(q,.954,.127),R*.039,iron);
        nail(pt(q,.885,.139),R*.053,brass);
      }
    }
    turn(iron,ax,[[.237,.181],[.264,.206],[.309,.199],[.336,.146]],24);
    turn(bronze,ax,[[.33,.135],[.351,.128],[.37,.081]],18);
    rod(ax(.323,-.228,0),ax(.323,.228,0),R*.024,steel);
    nail(ax(.323,.223,0),R*.079,bronze);
    if(hand){
      const a=-.764,q=pt(a,.71,.198);
      post(hub,q,.052,iron);
      rod(pt(a,.71,.096),pt(a,.71,.603),.021,iron);
      turn(elm,(d,u,v)=>face(d-.001,q[0]+u,q[1]+v-hub[1]),
        [[.119,.032],[.139,.043],[.157,.041],[.255,.033],[.286,.046],[.298,.028]],16);
      nail(pt(a,.71,.62),.062,bronze);
    }
  }

  // A trestle has been wedged under the broken bed. Two independent
  // bolsters hold the rear case slightly higher than its neighbour.
  function dray(){
    const b=fixture('Bed',1.94,-8.768,.112);
    const {block,post,rod,turn,skin,circle,nail,strand,bend,ring,ribbon}=b;
    const axle=.125,H=.387;
    rod([axle,H,-.852],[axle,H,.852],.061,dark,'gsAxle');
    for(const s of sides){
      const d=.713*s,hub=[axle,H,d];
      wheel(b,hub,H,(t,v,w)=>[axle+s*v,H+w,d+s*t]);
      block([.079,.464,s*.51],1.696,.117,.103,wood);
      block([axle,.414,s*.512],.24,.146,.139,iron);
      for(const u of [-.61,.737]){
        block([u,.191,s*.51],.092,.362,.093,dark);
        block([u,.042,s*.51],.206,.084,.154,iron);
        block([u,.386,s*.51],.129,.119,.133,bronze);
        rod([u,.44,s*.436],[u,.44,s*.594],.02,iron);
      }
      post([.737,.121,s*.51],[.37,.461,s*.51],.068,redwood);
    }
    for(const u of [-.613,.125,.736])block([u,.521,0],.106,.094,1.165,dark);
    const tilt=.737,C=cos(tilt),S=sin(tilt);
    function casework(u,h,d,L,R,front){
      const seat=(t,v=0,w=0)=>[u+C*t-S*v,h+S*t+C*v,d+w];
      const polar=(t,a,r)=>seat(t,r*cos(a),r*sin(a));
      const outer=(t,a,dr=0)=>polar(t,a,R+dr);
      const shell=front?hide:russet;
      const under=-R-.054;
      block(seat(.991,under),2.029,.108,.296,wood,tilt);
      block(seat(-.019,-.176),.085,.408,.419,dark,tilt);
      for(const t of [.405,1.501]){
        const [X,Y]=seat(t,under);
        block([X,(Y+.478)/2,d],.084,Y-.47,.112,dark);
        block([X,.518,d],.119,.094,.291,steel);
        post([X,.559,d],seat(t+.294,under),.067,redwood);
        if(t>1)post([-.164,.486,d],seat(t,under),.083,wood);
        block(seat(t,under),.156,.116,.651,redwood,tilt);
        for(const s of sides){
          const q=seat(t,-.164,s*.293);
          block(q,.071,.413,.073,dark,tilt);
          nail(seat(t,-.303,s*.329),.045,bronze);
        }
      }
      // The hide draws in at the bindings. A rolled welt, raised stitches
      // and the short repair patch follow the same irregular skin radius.
      const clothT=front?1.586:1.393,cordT=front?.399:.574;
      const surface=(t,a,dh=0)=>{
        const wav=.0036*sin(5*a+2*t)+.0023*cos(9*a-2.67*t)+.0018*sin(16*t+a);
        const pinch=.008*Math.exp(-((t-clothT)**2)/.012)+.005*Math.exp(-((t-cordT)**2)/.008);
        return outer(t,a,wav-pinch+dh);
      };
      skin(shell,samples(30,v=>circle(56,a=>surface(.029+v*(L-.058),a))));
      const seam=t=>1.223+.026*sin(7*t)+.023*sin(3*t);
      for(const s of sides){
        strand(wax,samples(42,v=>{
          const t=.044+v*(L-.088);
          return surface(t,seam(t)+s*.049,.002);
        }),.009,6);
      }
      const stitchCount=front?36:25;
      for(let j=0;j<stitchCount;j++){
        const t=.095+(L-.203)*(j+.35)/stitchCount;
        const sign=j%2?1:-1;
        strand(j%7?hemp:twine,samples(5,v=>surface(t+.017*v,seam(t)+sign*.091*(v*2-1),
          .002+.011*sin(v*PI))),.0038,5);
      }
      if(front){
        // A corner of the original leather has torn. An irregular repair
        // bends round the shell; each saddle stitch pierces both layers.
        const patch=(a,k,h)=>{
          const dx=k*(.127+.012*sin(3*a))*cos(a),dy=k*.254*sin(a);
          return surface(.823+dx+.048*dy,1.793+dy+.47*dx,h);
        };
        skin(russet,[[.42,-.004],[.96,-.004],[1,.003],[.957,.011],[.619,.012],[.269,.011]]
          .map(([k,h])=>circle(34,a=>patch(-a,k,h))));
        ring(wax,a=>patch(a,.956,.011),.004,34);
        for(let i=0;i<18;i++){
          strand(twine,samples(5,t=>patch((i+.58*t)*tau/18,.83,.009+.006*sin(PI*t))),.0027,5);
        }
        for(const [t,a]of [[.627,1.613],[.691,1.772],[1.274,.93],[1.333,.884],[1.816,1.76]]){
          const len=.047+rand()*.074;
          strand(wax,samples(9,q=>surface(t+len*q,a+.04*q+.019*sin(8*q),.0008)),
            q=>.0014+.0029*sin(q*PI),5);
        }
      }
      // The folded edge returns behind the hide; the cap is inset below
      // the ironwork and stitched in a ring just inside the rolled lip.
      for(const s of sides){
        const end=s>0?L:0;
        const face=(t,v,w)=>seat(end+s*t,s*v,w);
        turn(wax,face,[[-.069,R-.018],[-.059,R+.012],[-.032,R+.019],[-.009,R+.017],
          [.012,R+.011],[.021,R-.003],[.015,R-.029],[-.003,R-.038],[-.028,R-.034]],48,true);
        turn(shell,face,[[-.034,R-.023],[-.008,R-.019],[.004,R-.048],
          [.006,R*.596],[.003,R*.273]],44);
        ring(twine,a=>face(.009,(R-.047)*cos(a),(R-.047)*sin(a)),.006,40);
        for(let i=0;i<17;i++){
          const a=tau*i/17;
          nail(face(.008,(R-.062)*cos(a),(R-.062)*sin(a)),.014,bronze);
        }
        const band=end-s*.133;
        turn(iron,seat,[[-.047,-.009],[-.04,.013],[-.032,.019],[.034,.018],
          [.046,.01],[.039,-.012]].map(([t,q])=>[t+band,R+q]),48,true);
        for(const k of sides)ring(k===1?bronze:steel,a=>outer(band+.031*k,a,.018),.0056,42);
        for(let j=0;j<18;j++)nail(outer(band,tau*j/18,.018),.019,j%6?bronze:oxide);
      }
      const mid=front?1.092:.948;
      turn(wax,seat,[[mid-.049,R-.012],[mid-.042,R+.014],[mid+.042,R+.012],[mid+.049,R-.01]],48,true);
      ring(bronze,a=>outer(mid,a,.013),.008,44,7);
      const buckle=outer(mid,PI/2,.021);
      block(buckle,.132,.093,.019,bronze,tilt);
      block(outer(mid,PI/2,.036),.102,.067,.017,iron,tilt);
      rod(seat(mid-.058,-.004,R+.046),seat(mid+.053,-.004,R+.046),.008,brass);
      for(const k of sides)nail(seat(mid+k*.053,.034,R+.031),.017,steel);
      // A three-turn lashing has pulled open on the downhill side.
      const a0=front?1.479:1.042;
      strand(hemp,samples(118,t=>outer(cordT+.089*(t-.5),a0+t*tau*2.83,.012)),.014,7);
      const cut=outer(cordT-.044,a0,.011);
      const loose=[cut,[cut[0]-.053,cut[1]+.057,cut[2]+.057],
        [cut[0]-.119,cut[1]-.069,cut[2]+.077],[cut[0]-.089,cut[1]-.194,cut[2]+.043]];
      bend(hemp,loose,t=>.014-.004*t,17);
      const [x,y,z]=loose[3];
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        bend(j%2?twine:hemp,[[x,y+.004,z],[x+.013*sin(a),y-.029,z+.014*cos(a)],
          [x+.039*sin(a),y-.038-rand()*.052,z+.031*cos(a)]],t=>.0043-.003*t,6,5);
      }
      // Fold the cloth band back under the standing part of the knot.
      const band=(a,t,r)=>surface(clothT+t+.013*sin(3*a),a,r+.004*cos(71*t+2*a));
      const edge=[[-.071,-.004],[-.074,.007],[-.069,.016],[-.033,.013],[.003,.018],
        [.043,.014],[.067,.017],[.075,.006],[.07,-.005]];
      skin(red,edge.map(([t,r])=>circle(48,a=>band(a,t,r))),'loop');
      for(const s of sides)ring(hem,a=>band(a,s*.063,.016),.0035,44,5);
      const K=band(front?1.372:.82,.015,.018),[X,Y,D]=K;
      const l=(x,h,d)=>[X+x,Y+h,D+d];
      for(const s of sides){
        bend(red,[l(0,0,0),l(.104*s,.04*s,.025),l(.149*s,.098*s,.054),
          l(.076*s,.122*s,.046),l(.018*s,0,.063)],t=>.018+.016*sin(PI*t),20,9);
      }
      bend(russet,[l(-.058,.026,.014),l(-.021,-.021,.067),l(.028,-.016,.082),
        l(.058,.024,.021)],.033,16,8);
      if(front){
        ribbon(red,[l(0,0,.049),l(.057,-.132,.081),l(.174,-.249,.106),
          l(.204,-.416,.081),l(.17,-.598,.096),l(.186,-.729,.121)],.057,.26);
        ribbon(red,[l(-.017,0,.052),l(-.074,-.105,.106),l(-.083,-.236,.091),
          l(-.019,-.336,.076),l(-.062,-.477,.121)],.039,2.39);
      }else{
        ribbon(red,[l(0,0,.063),l(-.039,-.068,.094),l(-.13,-.148,.091),
          l(-.156,-.236,.101),l(-.177,-.301,.084)],.041,1.73);
      }
      const eye=outer(clothT+.158,1.54,.034);
      rod(outer(clothT+.158,1.54,-.007),eye,.016,bronze);
      ring(brass,a=>[eye[0]+.052*cos(a),eye[1]-.047+.058*sin(a),eye[2]+.007*cos(a)],.009,24);
      bend(twine,[eye,outer(clothT+.166,.886,.029),outer(clothT+.159,.22,.022),
        outer(clothT+.096,-.391,.018),outer(clothT+.036,-1.207,.018)],.008,26);
    }
    casework(-.791,.631,.336,2.04,.291,true);
    casework(-.747,.907,-.328,1.959,.272,false);
    // A splinted rail is pinned across the end of the broken brace.
    post([.738,.444,.496],[.542,1.296,.557],.066,elm);
    for(let i=0;i<4;i++){
      const t=.12+.062*i;
      ring(twine,a=>[.738-.196*t+.049*cos(a),.444+.852*t+.01*cos(a),.496+.061*t+.05*sin(a)],.008,14);
    }
    b.finish();
  }

  function windlass(){
    const b=fixture('Hoist',-4.715,-8.246,-.45);
    const {block,post,rod,turn,skin,nail,strand,bend,ring,ribbon}=b;
    const H=1.769,shaft=(t,u,h)=>[u,H+h,t];
    // Two splayed bents stand on pegged runners. The small rain guard
    // seats on the bearing blocks, clear of the rotating wheel and crank.
    for(const s of sides){
      const d=s*.412;
      block([0,.076,d],1.798,.152,.181,dark);
      block([0,.454,d],1.252,.089,.092,wood);
      block([0,1.336,d],.61,.086,.093,redwood);
      for(const k of sides){
        post([k*.716,.113,d],[k*.051,H,d],.113,wood);
        block([.724*k,.153,d],.186,.104,.206,iron);
        rod([k*.612,.447,d-.087],[k*.612,.447,d+.087],.019,bronze);
        rod([k*.214,1.335,d-.073],[k*.214,1.335,d+.073],.017,iron);
        block([k*.216,2.088,d],.057,.51,.069,dark);
        post([k*.112,2.025,d],[k*.448,2.298,d],.044,wood);
        block([k*.215,2.207,d],.082,.041,.093,bronze);
        block([k*.147,H,d],.046,.309,.149,iron);
        for(const h of [H-.118,H+.117])nail([k*.144,h,d+s*.079],.031,brass);
      }
      block([0,H,d],.526,.248,.129,dark);
      block([0,H+.124,d],.564,.058,.143,wood);
      rod([0,H,d-.074],[0,H,d+.074],.115,bronze,'gsAxle');
      block([0,2.307,d],1.074,.089,.093,redwood);
      block([0,2.398,d],.096,.154,.094,wood);
      for(const k of sides)post([0,2.445,d],[k*.512,2.312,d],.046,wood);
    }
    for(const s of sides){
      block([s*.715,.189,0],.083,.095,.934,redwood);
      block([s*.421,.832,0],.102,.088,.963,wood);
      post([s*.614,.43,-.412],[s*.227,1.318,.412],.061,dark);
      block([s*.36,2.33,0],.052,.051,.994,dark);
    }
    block([0,2.46,0],.067,.056,1.008,wood);
    rod(shaft(-.568,0,0),shaft(.776,0,0),.074,iron,'gsAxle');
    turn(wood,shaft,[[-.356,.126],[-.306,.164],[-.272,.172],[.268,.172],[.303,.165],[.354,.123]],40);
    for(const s of sides){
      const end=(t,x,y)=>shaft(s*(.29+t),s*x,y);
      turn(redwood,end,[[-.013,.16],[-.004,.243],[.006,.258],[.038,.248],[.05,.212],[.055,.128]],36);
      ring(bronze,a=>end(.023,.249*cos(a),.249*sin(a)),.01,36);
      for(let j=0;j<10;j++)nail(end(.046,.203*cos(j*tau/10),.203*sin(j*tau/10)),.021,iron);
    }
    const reel=t=>{
      const a=13*tau*t+.83,r=.189+.002*cos(86*t);
      return shaft(-.256+.512*t,r*cos(a),r*sin(a));
    };
    strand(hemp,samples(364,reel),.0195,8);
    const outer=t=>{
      const a=.83-5*tau*t,r=.22-.025*(1-t)**5+.002*sin(37*t);
      return shaft(.256-.205*t,r*cos(a),r*sin(a));
    };
    strand(twine,samples(150,outer),.019,8);
    const lip=[.568,1.305,.047];
    bend(twine,[outer(1),[.25,1.815,.05],[.423,1.609,.042],lip,[.612,1.074,.04],
      [.706,.855,.052],[.831,.748,.149],[.862,.719,.067],[.814,.756,-.018]],.019,50,8);
    // A removable snatch roller takes the pull off the rim of the drum.
    for(const s of sides){
      post([.241,1.323,.107*s],[.513,1.313,.107*s],.065,wood);
      post([.4,.833,.107*s],[.497,1.317,.107*s],.05,dark);
      block([.512,1.314,.107*s],.113,.129,.054,iron);
    }
    const fairlead=(t,v,w)=>[.501+v,1.312+w,t];
    turn(bronze,fairlead,[[-.09,.088],[-.067,.095],[-.045,.061],[.055,.061],[.078,.097],[.092,.079]],22);
    rod(fairlead(-.148,0,0),fairlead(.15,0,0),.025,steel);
    rod([.384,.789,.061],[.903,.73,.072],.037,elm);
    for(let i=0;i<4;i++){
      const a=i/4;
      ring(hemp,t=>[.734+a*.088+.013*cos(t+.28),.521+.211*sin(t),
        .065+.101*cos(t)+.037*sin(2*t+a)],.014,32);
    }
    wheel(b,[0,H,.607],.487,(t,u,v)=>shaft(.607+t,u,v),true);
    // A patched board and the two rag ends hang from the lower tie.
    block([.484,.878,.351],.39,.109,.066,dark,.06);
    for(let i=0;i<2;i++){
      const u=.413+.127*i;
      nail([u,.893,.386],.036,bronze);
      ribbon(red,[[u,.918,.374],[u+.023,.844,.472],[u-.008,.644,.484],
        [u+.027,.453+.06*i,.535],[u-.027,.212+.111*i,.511]],i?.046:.074,3.8*i);
    }

    // Split shingles return at the verge. Their camber and chipped noses
    // are measured from the same rafters as the projecting ridge pole.
    const slope=(u,d)=>2.495-.195*abs(u)+.036*abs(d)**3+.017*u**4;
    for(const s of sides)for(let i=0;i<9;i++){
      const d=(i-4)*.111,l=.566+.046*rand(),drop=.009*rand();
      const point=(t,v,dh)=>{
        const u=(.012+t)*s,w=d+.055*v*s;
        return [l*u,slope(u,w/.5)+dh-drop+.0028*sin(11*t+i)+.003*v*v,w];
      };
      skin(i%4?[0x594638,m.shingle]:dark,samples(9,t=>
        [[1,.006],[.86,.016],[-.83,.016],[-1,.007],[-.93,-.016],[.93,-.016]]
          .map(([v,h])=>point(t,v,h)).reverse()));
      nail(point(.864,0,.015),.018,iron);
      if(i%4===0)strand(bronze,samples(14,t=>point(t,.2,.018)),.007);
    }
    for(const s of sides){
      strand(dark,samples(16,t=>[.561*s,2.306+.034*(2*t-1)**4,t*1.03-.515]),.028,9);
      bend(bronze,[[0,2.553,.509*s],[.252,2.461,.51*s],[.532,2.365,.512*s],[.592,2.4,.513*s]],.016);
      bend(bronze,[[0,2.553,.509*s],[-.252,2.461,.51*s],[-.532,2.365,.512*s],[-.592,2.4,.513*s]],.016);
    }
    strand(iron,samples(22,t=>[0,2.517+.037*(2*t-1)**4,1.109*t-.554]),.036,10);
    for(let i=0;i<3;i++){
      const d=(i-1)*.201,u=.56,drop=.089+.045*rand();
      ring(twine,a=>[u+.039*cos(a),2.264+.066*sin(a),d],.006,18);
      block([u,2.21-drop*.5,d],.022,drop,.074,elm,0,.09*(i-1));
      nail([u+.01,2.198,d],.012,iron);
      for(let k=0;k<=i;k++)block([u+.012,2.164-k*.014,d],.004,.006,.041,redwood);
    }
    b.finish();
  }

  function pedlar(){
    const b=fixture('Stall',3.905,-6.947,-.118);
    const {block,post,rod,turn,skin,circle,nail,strand,bend,ring,lay}=b;
    const W=.276;
    rod([-.596,W,0],[.596,W,0],.047,dark,'gsAxle');
    for(const s of sides){
      const hub=[s*.501,W,0];
      wheel(b,hub,W,(t,u,v)=>[s*(.501+t),W+v,-u*s]);
      block([s*.304,.456,0],.088,.112,1.093,wood);
      block([s*.304,.346,0],.12,.148,.207,iron);
      for(const k of sides){
        const q=[s*.331,.219,.391*k];
        block(q,.067,.421,.072,dark);
        block([q[0],.027,q[2]],.104,.054,.148,steel);
        post([q[0],.167,q[2]],[q[0],.448,.187*k],.039,elm);
      }
    }
    for(let i=0;i<6;i++)lay(alias('gsBoard'+i%3),0,.543,(i-2.5)*.177,.912,.074,.172,
      ...(i===1?elm:wood));
    for(const s of sides){
      block([0,.624,s*.488],.929,.114,.061,dark);
      block([s*.42,.643,0],.069,.148,.927,wood);
      for(const k of sides){
        block([s*.422,.626,k*.472],.088,.158,.096,iron);
        nail([s*.422,.629,k*.518],.023,bronze);
      }
    }
    // A wide reed underbody tapers to two rolled bundles and a tall
    // carrying staff. The shallow front tray hangs from the upper yoke.
    for(const s of sides){
      const u=s*.347;
      block([u,1.01,-.237],.064,.99,.063,redwood);
      block([u,.913,.402],.049,.699,.054,wood);
      block([u,1.22,.066],.061,.068,.813,wood);
      post([u,.702,-.202],[u,1.203,.401],.045,dark);
      post([u,.718,.379],[u,1.226,-.229],.031,elm);
    }
    for(const d of [-.23,.331])block([0,1.253,d],.81,.076,.067,dark);
    for(let i=0;i<5;i++)block([0,1.302,-.23+.137*i],.796,.037,.13,wood);
    function basket(u,d,r,h,count,rows){
      const pos=(a,t,offset=0)=>{
        const R=r*(.764+.235*t+.071*sin(t*PI)+.013*sin(5*a+2*t))+offset;
        return [u+R*sin(a),.584+h*t,d+R*cos(a)];
      };
      // Each narrow lath alternates between the front and back faces of
      // its neighbour. The dark liner shows through the open interstices.
      const lath=[[1,0],[.86,-.003],[-.86,-.003],[-1,0],[-.847,.003],[.847,.003]];
      for(let j=0;j<count;j++){
        const a=tau*j/count;
        skin(j%4?reed:cane,samples(2*rows,t=>lath.map(([v,w])=>
          pos(a+v*1.13/count,t,.002+.006*sin(PI*(t*rows+j))+w))));
      }
      for(let j=0;j<rows;j++){
        const t=(j+.5)/rows;
        skin(j%3?reed:cane,circle(2*count,a=>lath.map(([v,w])=>
          pos(a,t-v*.413/rows,.002-.006*cos(a*count/2+j*PI)+w))),'loop');
      }
      skin(twine,[[.003,-.012],[.52,-.012],[.992,-.012],[.992,-.019],[.89,-.021],
        [.82,-.024]].map(([t,q])=>circle(32,a=>pos(a,t,q))));
      for(const t of [.014,.921,.988])ring(cane,a=>pos(a,t),t===.988?.015:.011,36);
      for(const s of sides){
        bend(twine,[pos(.5*PI*s,.844),pos(PI*.476*s,1),[u+r*s,.623+h,d+.033],
          pos(.413*PI*s,.973)],.009,11);
      }
    }
    basket(-.152,.091,.171,.577,22,12);
    basket(.181,.133,.137,.512,18,11);
    const jar=(u,h,d,r,H,f)=>{
      const axis=(t,x,z)=>[u+z,h+t,d+x];
      turn(f,axis,[[0,.61],[.06,.704],[.478,.986],[.698,.951],[.824,.649],[.859,.381],
        [.942,.351],[.971,.441],[1,.438],[1,.277],[.891,.262],[.847,.251],
        [.77,.542],[.674,.827],[.446,.873],[.124,.61]].map(([t,q])=>[t*H,q*r]),24);
      ring(bronze,a=>axis(.929*H,r*.365*cos(a),r*.365*sin(a)),.004,22);
    };
    jar(.177,1.0037,.134,.081,.224,[0x658078,m.crackle]);
    jar(-.224,1.057,.104,.073,.165,[0x914e36,m.sienna]);
    jar(-.089,1.057,.064,.061,.17,[0x4c3730,m.pottery]);
    const staff=[.162,0,-.344];
    const pole=(h,r=0,w=0)=>[staff[0]+r,h,staff[2]+w];
    rod(pole(.581),pole(2.567),.039,elm,'gsAxle');
    for(const h of [.674,1.239,1.378,1.931,2.351,2.516]){
      rod(pole(h-.022),pole(h+.024),.047,iron);
      nail(pole(h,0,.045),.024,bronze);
    }
    nail(pole(2.558),.081,bronze);
    block([.162,1.229,-.285],.146,.114,.227,iron);
    post([-.323,1.25,-.238],pole(1.945),.048,wood);
    post([.336,1.26,-.239],pole(1.594),.044,dark);
    rod(pole(2.156),[-.241,2.156,.375],.026,dark);
    rod([-.265,1.312,-.234],[-.259,2.168,.352],.024,wood);
    rod([-.373,2.167,.375],[.051,2.167,.375],.033,cane);
    for(const u of [-.305,-.129]){
      ring(twine,t=>[u+.029*cos(t),2.091+.104*sin(t),.379+.053*cos(t)],.009,24);
    }

    // The mat ends are spiralled rush with a bound selvedge. Their
    // exposed ridges all run out to the tying cord at the same radius.
    function matRoll(u,h,d,L,r,f,angle){
      const X=cos(angle),Y=sin(angle);
      const axis=(t,v,w)=>[u+X*t-Y*v,h+Y*t+X*v,d+w];
      const pt=(t,a,dr=0)=>axis(t,(r+dr)*cos(a),(r+dr)*sin(a));
      turn(f,axis,[[-L,.91*r],[-L+.017,r],[-L*.64,1.022*r],[L*.616,.98*r],[L-.014,r],[L,.93*r]],32);
      for(const s of sides){
        strand(twine,samples(84,t=>{
          const a=tau*t*3.23;
          return pt(s*(L+.002),a,(.813*t-.926)*r);
        }),.006,5);
        for(let i=-1;i<=1;i++)ring(i===0?twine:hemp,a=>pt(s*(L-.076)+.012*i,a,.003),.007,22);
      }
      for(let j=0;j<15;j++){
        const a=tau*(j+.26)/15;
        strand(j%3?twine:hemp,samples(6,t=>pt((2*t-1)*(L-.011),a+.017*sin(6*t),.001)),.0044,5);
      }
    }
    matRoll(-.039,1.442,-.029,.365,.124,reed,.021);
    matRoll(.016,1.685,.004,.308,.121,[0x736047,m.cloth],-.056);
    matRoll(-.093,1.893,-.017,.257,.107,reed,.024);
    matRoll(-.075,2.079,-.036,.221,.091,[0x5d503e,m.cloth],-.031);
    for(const u of [-.192,.076]){
      bend(twine,[[u,1.245,.345],[u,1.335,.153],[u,1.67,.132],[u,1.893,.106],
        [u,2.126,.052],[u,2.177,-.038],[u,2.076,-.155],[u,1.591,-.187],
        [u,1.265,-.247]],.011,32);
    }

    // Curved front sieve. The weave is clipped at the hoop itself; every
    // warp turns behind the cane rim and meets the perpendicular weft.
    const tray=(u,h,depth=0)=>{
      const recoil=.074*(1-u*u-h*h)+depth;
      return [-.184+.244*u-.29*recoil,1.686+.357*h,.392+.074*u+.958*recoil-.038*h];
    };
    for(let k=0;k<2;k++){
      const n=k===0?10:14,other=k===0?14:10;
      for(let j=1-n;j<n;j++){
        const q=j/n,span=Math.sqrt(1-q*q);
        const point=(t,w,v)=>{
          const a=q+w*.463/n,b=span*t;
          const depth=.0051*cos(PI*(b*other+j))*(k?-1:1)+v;
          return k?tray(b,a,depth):tray(a,b,depth);
        };
        const steps=Math.ceil(4*span*other);
        const cross=[[-1,0],[-.77,.0024],[.77,.0024],[1,0],[.77,-.0024],[-.77,-.0024]];
        skin(j%5?reed:cane,samples(steps,t=>cross.map(([w,v])=>point(k?1-2*t:2*t-1,w,v))));
      }
    }
    for(const r of [.941,1,1.031])ring(r===1?cane:twine,a=>tray(r*cos(a),r*sin(a)),r===1?.018:.009,52);
    for(let i=0;i<10;i++){
      const a=i/10*tau;
      ring(hemp,t=>tray((.998+.078*cos(t))*cos(a),(.998+.057*cos(t))*sin(a),.021*sin(t)),.0044,15,5);
    }
    // The shoulder pole is stowed diagonally across the low frame.
    const carrying=t=>[-.587+1.174*t,1.067+.294*t-.024*sin(PI*t),.533-.032*t];
    strand(redwood,samples(24,carrying),.042,12);
    for(const t of [.04,.117,.19,.785,.914,.958]){
      rod(carrying(t-.011),carrying(t+.011),.048,t<.9?iron:bronze);
    }
    for(const t of [.203,.789]){
      const [u,h,d]=carrying(t);
      bend(hemp,[[u,1.199,.391],[u-.018,h+.067,d],[u,h,d+.053],[u+.038,h-.067,d],
        [u+.061,1.172,.399]],.012);
    }

    // A hexagonal oil lamp is suspended from a braced, pegged outrigger.
    const lx=.56,lz=-.194,lh=1.469;
    const lantern=(t,z,x)=>[lx+x,lh+t,lz+z];
    const radial=(t,a,r)=>lantern(t,r*cos(a),r*sin(a));
    const arm=[lx,2.342,lz];
    rod(pole(2.341),[.659,2.342,-.156],.03,wood);
    post(pole(2.019),[.478,2.342,-.226],.035,dark);
    nail([.659,2.342,-.156],.072,bronze);
    rod([lx,1.797,lz],arm,.009,iron);
    ring(iron,a=>[lx+.047*cos(a),1.789+.053*sin(a),lz],.008,20);
    turn([0xffc172,m.glass],lantern,[[-.128,.081],[-.117,.093],[.05,.104],[.134,.094]],6);
    for(const s of sides){
      const t=s*.137;
      turn(redwood,lantern,[[t-.029,.086],[t-.017,.12],[t+.014,.119],[t+.027,.087]],6);
      turn(bronze,lantern,[[t-.01,.117],[t-.007,.125],[t+.006,.125],[t+.011,.118]],6,true);
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        bend(brass,[radial(t,a,.115),radial(.091*s,a,.113),radial(s*.061,a+PI/6,.093)],.0045,7);
      }
    }
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      bend(iron,[radial(-.149,a,.104),radial(.014,a,.113),radial(.145,a,.105)],.01,8);
    }
    turn(iron,lantern,[[.146,.071],[.171,.141],[.188,.101],[.221,.056],[.246,.027]],6);
    turn(bronze,lantern,[[.225,.033],[.248,.04],[.278,.018]],14);
    turn(bronze,lantern,[[-.201,.021],[-.183,.049],[-.154,.026]],16);
    lay(alias('silkKnot'),lx,lh-.196,lz,.049,.112,.049,p.red,m.cord);
    b.finish();
  }
  dray();
  windlass();
  pedlar();
}
