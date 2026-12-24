// The street retains these roofs when an interior replaces its city profile.
// Points are in the mounted survey's metres, including the height datum.
function buildDaliEaves(work,plan=citySites){
  const {PI,sin,cos,abs,max,min,hypot,round}=Math,turn=PI/2;
  const {sides,wood,brass,stone}=work;
  const gold=0xc69454,ochre=0x96683a,lead=0x2c3948,ink=0x242534,
    teal=0x285253,blue=0x1c3c4b,wine=0x582529,red=0x903327;
  function mount(id){
    const site=plan.byId.get(id);
    function local(d){
      const p=(x,y,z)=>[site.x+x,site.y+y,site.z+z];
      const put=(shape,x,y,z,...more)=>d.put(shape,...p(x,y,z),...more);
      const beam=(x,y,z,X,Y,Z,...more)=>d.beam(...p(x,y,z),...p(X,Y,Z),...more);
      return {put,beam,box:(...args)=>put('box',...args)};
    }
    const near=(x,z,draw)=>work.near(site.x+x,site.z+z,d=>draw(local(d)));
    return {...local(work),near};
  }
  const court=mount('dali'),hall=mount('chongming'),study=mount('jingwei');
  function links(d,points,w,c,m=wood){
    for(let i=1;i<points.length;i++)d.beam(...points[i-1],...points[i],w,c,m);
  }
  function trace(d,fn,n,w,c,m){
    links(d,Array.from({length:n+1},(_,i)=>fn(i/n)),w,c,m);
  }
  // Two projecting arms carry a crosspiece and the end of the diagonal
  // strut. The nested blocks and end-grain buttons are street-scale detail.
  function bracket(d,x,h,z,a,s,c,beam){
    const {lay,at}=courtBay(d,x,z,a);
    const block=(y,v,w,b,t,tint,m=wood)=>
      lay('box',0,h+y*s,v*s,w*s,b*s,t*s,tint,m);
    block(-1.17,.149,.796,.482,.414,beam);
    block(-.922,.351,1.234,.207,.72,c);
    block(-.653,.505,.323,.435,1.146,beam);
    block(-.377,.745,1.991,.232,.737,c);
    block(-.158,.973,.456,.273,.866,beam);
    d.beam(...at(0,h-1.273*s,.187*s),...at(0,h-.441*s,1.568*s),.254*s,ochre,wood);
    d.near(x,z,q=>{
      const face=courtBay(q,x,z,a).lay;
      const part=(u,y,v,w,b,t,color,m=wood,r=0)=>
        face('box',u*s,h+y*s,v*s,w*s,b*s,t*s,color,m,r);
      for(const k of sides){
        part(k*.445,-.715,.293,.292,.239,.376,teal);
        part(k*.445,-.571,.356,.492,.096,.523,ochre,brass);
        part(k*.816,-.177,.831,.316,.239,.449,beam);
        part(k*.816,-.045,.858,.533,.105,.642,c);
        part(k*.681,-.365,1.136,.451,.059,.064,gold,brass);
      }
      part(0,-.158,1.415,.185,.185,.081,gold,brass,PI/4);
      part(0,-.158,1.465,.112,.112,.049,teal,wood,PI/4);
    });
  }
  // One tiled sheet per tier. Each sector shares both edge curves with
  // its neighbours. Constant tile spacing along the eave is independent
  // of how much the sector contracts on its way up to the ridge.
  function roof(d,name,inner,outer,y,rise,lift,tile,c,open=false,seat=0){
    const count=outer.length-(open?1:0),slope=[],run=[0];
    for(let i=0;i<count;i++){
      const j=(i+1)%outer.length;
      const [x,z]=inner[i],[X,Z]=inner[j],[u,v]=outer[i],[U,V]=outer[j];
      const span=hypot(U-u,V-v),angle=Math.atan2(v-V,U-u);
      run.push(run[i]+round(span*2.88));
      function at(q,t,b=0){
        const p=x+q*(X-x),r=z+q*(Z-z);
        const tip=max(0,1-min(q,1-q)*span/min(6.8,span*.491));
        return [p+(u+q*(U-u)-p)*t,y+b+rise*(1-t)**1.72+lift*t*t*tip**2.8,
          r+(v+q*(V-v)-r)*t];
      }
      slope.push(at);
      // Place the dark fascia below the glaze, then pick out its lip.
      const eave=[0,.031,.071,.126,.209,.5,.791,.874,.929,.969,1];
      links(d,eave.map(q=>at(q,1,-.198)),.392,c);
      links(d,eave.map(q=>at(q,1,.014)),.111,gold,brass);
      const n=run[i+1]-run[i];
      d.near((u+U)/2,(v+V)/2,q=>{
        const dx=sin(angle),dz=cos(angle);
        for(let k=0;k<n;k++){
          const a=(k+.5)/n,[px,h,pz]=at(a,1);
          q.put('pole',px+.192*dx,h-.073,pz+.192*dz,.212,.21,.212,blue,wood,angle,0,turn);
          if(k%3===1)q.put('pole',px+.306*dx,h-.073,pz+.306*dz,.108,.044,.108,ochre,brass,angle,0,turn);
          if(k%2===0)q.beam(...at(a,1,-.394),...at(a,.835,-.413),.113,c,wood);
        }
      });
    }
    const cols=32,scale=26,key='dali'+name+'Tiles';
    work.patch(key,cols*count,10,(u,t)=>{
      const k=min(count-1,Math.floor(u*count)),f=u*count-k;
      const [x,h,z]=slope[k](f,t);
      return [x/scale,h-y,z/scale,(run[k]+f*(run[k+1]-run[k]))/75,t];
    },false);
    d.put(key,0,y,0,scale,1,scale,tile,3);
    // The two annular roofs stop at a lit lantern. Return their fascia
    // to the fixed stone seat under the raised corner of every sector.
    if(seat){
      const back='dali'+name+'Verge';
      work.patch(back,cols*count,3,(u,t)=>{
        const k=min(count-1,Math.floor(u*count)),f=u*count-k;
        const [x,h,z]=slope[k](f,seat);
        const [X,,Z]=slope[k](f,seat-.023);
        const b=t<=1/3?0:1;
        return [x+(X-x)*b,(h-y)*(1-t)-.257*t,z+(Z-z)*b,f,t];
      },false);
      d.put(back,0,y,0,1,1,1,0x41353a,0);
    }
    for(let i=0;i<(open?count+1:count);i++){
      const edge=t=>slope[min(i,count-1)](i===count?1:0,t);
      const raised=(t,b)=>{const p=edge(t);p[1]+=b;return p};
      trace(d,t=>raised(t,.052),7,.281,blue);
      trace(d,t=>raised(t,.214),7,.086,gold,brass);
      const [x,h,z]=edge(1),[u,,v]=edge(.73),L=hypot(x-u,z-v);
      const point=(r,H)=>[x+r*(x-u)/L,h+H,z+r*(z-v)/L];
      links(d,[point(-.19,.122),point(.26,.431),point(.515,.904)],.19,ochre,brass);
      d.near(x,z,q=>{
        links(q,[point(-.438,.106),point(.041,.473),point(.403,.917)],.096,gold,brass);
        q.put('bead',...point(.506,.937),.203,.249,.203,gold,brass);
        q.put('pole',x,h-.439,z,.152,.581,.152,ochre,brass);
        q.put('skirt',x,h-.807,z,.371,.349,.371,teal,wood);
        q.put('bead',x,h-1.014,z,.132,.178,.132,gold,brass);
      });
    }
  }
  function ridge(d,x,z,X,Z,y){
    d.beam(x,y,z,X,y,Z,.468,blue,wood);
    d.beam(x,y+.252,z,X,y+.252,Z,.113,gold,brass);
    const l=hypot(X-x,Z-z);
    for(const s of sides){
      const p=(u,h)=>[(s>0?X:x)+s*u*(X-x)/l,y+h,(s>0?Z:z)+s*u*(Z-z)/l];
      links(d,[p(-.423,.128),p(.223,.548),p(.593,1.195)],.362,teal);
      links(d,[p(-.543,.234),p(.089,.669),p(.487,1.337)],.136,gold,brass);
      links(d,[p(-.734,.202),p(-.405,.588),p(-.523,.927)],.177,blue);
      d.put('bead',...p(.501,1.334),.318,.323,.318,gold,brass);
      const [endX,,endZ]=p(0,0);
      d.near(endX,endZ,q=>{
        for(let j=1;j<=5;j++){
          q.put('bead',...p(-.625-.474*j,.344),.142,.163,.142,j%2?ochre:teal,brass);
        }
        links(q,[p(-.741,.29),p(-.558,.626),p(-.605,.971)],.073,gold,brass);
      });
    }
  }
  // The reading room has a continuous upper slab. Its long ridge follows
  // the aisle, with the short end hips above the two narrower end panels.
  {
    const end=12.438,y=12.138,rise=4.146;
    roof(study,'Register',[[0,end],[0,end],[0,-end-2],[0,-end-2]],
      [[-16.061,25.353],[16.061,25.353],[16.061,-27.341],[-16.061,-27.341]],
      y,rise,1.421,0x163742,0x5e302e);
    ridge(study,0,end,0,-end-2,y+rise);
    for(const s of sides){
      const z=s>0?23.07:-25.01,w=s>0?13.32:8.2,a=s>0?0:PI;
      for(const u of s>0?[3.16,8.24,w]:[3.16,w]){
        for(const k of sides)bracket(study,k*u,11.991,z,a,1.013,0x69382f,teal);
      }
      study.box(0,11.891,z+s*.183,w*2+.91,.326,.688,0x533030,wood);
      for(const z of [-22.96,-15.49,-5.525,2.387,7.811,16.944,21.891])
        bracket(study,s*13.76,11.985,z,s*turn,1.049,0x743b30,teal);
      study.box(s*13.94,11.899,-.96,.758,.327,48.81,0x52302e,wood);
      // Bridge only the plain strip above the side window heads.
      study.box(s*13.968,10.733,-.96,.536,.176,48.416,0x352631,wood);
      study.box(s*14.223,10.691,-.96,.082,.063,48.417,ochre,brass);
    }
  }

  // Three distinct levels run back from the portal. End the shallow
  // saddle in front of the gallery rather than crossing its high lights.
  {
    const deep=0x343849,copper=0xb18b5e,soot=0x2c2f3f;
    roof(hall,'Porch',[[-8.715,59.485],[8.715,59.485],[8.715,59.485],[-8.715,59.485]],
      [[-22.087,77.473],[22.087,77.473],[22.087,41.617],[-22.087,41.617]],
      20.635,3.416,1.041,0x203749,soot);
    ridge(hall,-8.715,59.485,8.715,59.485,24.072);
    roof(hall,'Gallery',[[-18.811,30.709],[-18.811,30.709],[18.811,30.709],[18.811,30.709]],
      [[-21.855,30.709],[-21.855,43.281],[21.855,43.281],[21.855,30.709]],
      30.609,2.814,1.163,0x213848,soot,true);
    // The flanks of this roof carry the purlins down to the gallery wall.
    for(const s of sides){
      const angle=s*turn;
      hall.box(s*19.327,20.005,57.498,.592,.948,34.671,deep,wood);
      hall.box(s*19.641,20.233,57.498,.103,.122,34.777,copper,brass);
      for(let i=-2;i<=2;i++)
        bracket(hall,s*19.56,20.535,57.234+i*6.871,angle,1.186,deep,0x64403a);
      hall.box(s*19.356,29.884,35.31,1.113,1.128,10.472,deep,stone);
      hall.box(s*19.829,29.832,35.31,.283,.235,10.496,copper,brass);
      for(const z of [31.024,35.388,39.752])
        bracket(hall,s*19.88,30.367,z,angle,1.049,deep,0x734334);
      for(const x of [3.037,8.645,14.405,18.208])
        bracket(hall,x*s,20.417,75.061,0,1.031,deep,0x713635);
      for(const x of [2.632,7.881,13.134,18.379])
        bracket(hall,x*s,30.387,40.94,0,.912,deep,0x734334);
    }
    hall.box(0,20.124,74.847,39.14,.697,1.381,deep,wood);
    hall.box(0,20.38,75.597,39.288,.127,.215,copper,brass);
    hall.box(0,30.312,40.568,39.817,.465,1.135,deep,wood);
    hall.box(0,30.484,41.191,39.989,.095,.208,copper,brass);

    // Follow the eight actual faces. In the shared alley the east slope
    // has a shorter throw so that its drip edge misses the red hall.
    const oct=(w,b=w,C=w*Math.SQRT2,e=w)=>[
      [b-C,b],[C-b,b],[e,C-e],[e,e-C],[C-b,-b],[b-C,-b],[-w,w-C],[-w,C-w]
    ];
    const body=chongmingPlan,{width:w,back,chamfer}=body;
    const skin=r=>oct(w+r,-back+r,chamfer+Math.SQRT2*r);
    const eave=oct(w+4.071,-back+4.071,chamfer+5.761,w+1.973);
    roof(hall,'LanternSeat',oct(22.891),eave,48.776,1.571,1.055,0x253e4e,deep,false,.568);
    roof(hall,'LanternCrown',oct(19.32),oct(25.264),59.018,1.834,1.312,0x263c4d,deep,false,.691);
    roof(hall,'Belt',skin(1.428),eave,34.115,1.643,.794,0x203c4d,deep);
    const top=oct(19.32);
    for(let i=0;i<8;i++){
      const [x,z]=top[i],[X,Z]=top[(i+1)%8];
      hall.beam(x,60.94,z,X,60.94,Z,.321,lead,wood);
      hall.beam(x,61.119,z,X,61.119,Z,.087,copper,brass);
      const a=i*PI/4;
      for(const u of [-7.251,0,7.251]){
        const m=21.373;
        bracket(hall,m*sin(a)+u*cos(a),58.454,m*cos(a)-u*sin(a),a,
          .554,deep,copper);
      }
    }
    for(const [x,z,yaw,width,kind,side] of chongmingFacets()){
      const a=yaw+PI,dx=sin(a),dz=cos(a),n=width>24?4:3,pitch=(width+1.218)/n;
      const {at,lay}=courtBay(hall,x+dx*1.383,z+dz*1.383,a);
      const narrow=kind==='side'&&side>0;
      // Keep the existing lights at 38.37..45.05 m, with blocks above
      // the lintel and a separate apron below the stone sill.
      lay('box',0,47.765,.148,width+1.277,.826,.673,deep,wood);
      lay('box',0,48.181,.348,width+1.346,.134,.373,copper,brass);
      lay('box',0,35.644,.081,width+1.198,.488,.776,lead,wood);
      lay('box',0,32.009,.135,width+1.144,.393,.608,deep,wood);
      lay('box',0,31.811,.43,width+1.151,.077,.125,copper,brass);
      for(let i=0;i<n;i++){
        const u=(i+.5-n*.5)*pitch;
        for(const h of [34.336,48.445]){
          const [X,,Z]=at(u,h,.055);
          bracket(hall,X,h,Z,a,narrow?.374:1.276,deep,0x785137);
        }
        if(kind==='south')continue;
        lay('box',u,30.967,.094,pitch-.496,1.439,.271,0x414356,wood);
        lay('box',u,30.969,.266,.776,.776,.091,copper,brass,PI/4);
        lay('box',u,30.969,.343,.555,.555,.104,teal,wood,PI/4);
        for(const k of sides)lay('box',u+k*pitch*.253,30.969,.26,pitch*.247,.094,.098,copper,brass);
      }
    }

    // A folded wall between the clerestory and the lower hall. The
    // entrance flights change the shape of the octagon below the sill.
    // Meet the sloping wall exactly where the straight return starts.
    const wall=chongmingPlan.foyer+1.328,corner=chamfer+1.384*Math.SQRT2-wall;
    const last=w+1.384,length=40.164-corner,run=(last-wall)*Math.SQRT2;
    function wingFace(x,z,a,W){
      const {lay,at}=courtBay(hall,x,z,a),pitch=W/3;
      const rail=(u,y,v,width,h,d,color,m=wood,angle=0)=>
        lay('box',u,y,v,width,h,d,color,m,angle);
      // A continuous dado and a pair of copper flashings turn across
      // both walls. Neither course continues onto the glazed front.
      for(const [y,h,t,c,m] of [
        [4.842,.531,.406,0x494853,stone],[5.21,.19,.442,0x8b8379,stone],
        [6.965,.414,.533,lead,stone],[7.241,.122,.514,copper,brass],
        [14.778,.625,.437,0x4a4952,stone],[15.191,.164,.544,copper,brass],
        [17.81,.474,.688,0x49323a,wood],[18.119,.139,.702,ochre,brass],
        [20.477,.533,.436,0x4a4751,stone],[20.835,.136,.497,copper,brass],
        [27.714,.479,.502,0x4d4650,stone],[28.025,.098,.559,copper,brass],
        [28.89,.721,.628,deep,wood]]){
        rail(0,y,t*.5-.017,W+.123,h,t,c,m);
      }
      for(let i=0;i<4;i++){
        const u=(i-1.5)*pitch;
        rail(u,17.08,.226,.585,24.8,.467,soot);
        rail(u,17.08,.476,.303,24.48,.149,0x65403a);
        for(const h of [5.482,7.3,14.933,20.665,27.813]){
          rail(u,h,.274,.794,.443,.732,lead,stone);
          rail(u,h+.217,.314,.818,.124,.749,copper,brass);
        }
        const [X,,Z]=at(u,0,.235);
        bracket(hall,X,18.512,Z,a,1.121,deep,0x704a39);
      }
      for(let i=-1;i<=1;i++){
        const u=i*pitch;
        rail(u,10.896,.077,pitch-.443,6.684,.194,0x605f62,stone);
        rail(u,24.122,.081,pitch-.496,6.306,.201,0x41414a,stone);
        rail(u,24.122,.211,pitch-1.092,5.951,.122,0x5b5b61,stone);
        for(const q of sides){
          rail(u+q*(pitch*.5-.668),24.082,.286,.092,5.732,.081,copper,brass);
          rail(u,24.089+q*2.848,.293,pitch-1.254,.098,.072,copper,brass);
        }
        rail(u,24.134,.292,.114,5.261,.095,soot);
        rail(u,24.134,.356,1.959,1.959,.163,lead,stone,PI/4);
        rail(u,24.134,.453,1.688,1.688,.111,ochre,brass,PI/4);
        rail(u,24.134,.524,1.439,1.439,.093,soot,wood,PI/4);
        rail(u,24.134,.594,.484,.484,.088,copper,brass,PI/4);
        for(let j=0;j<6;j++){
          const h=7.859+j*1.191,tone=[0x88817a,0x807c78,0x8d857c][(j+3+i)%3];
          rail(u,h,.186,pitch-.627,1.151,.187,tone,stone);
          const cut=j%2?.127:-.186;
          rail(u+cut*pitch,h,.283,.036,1.126,.024,0x494553,stone);
        }
      }
    }
    for(const s of sides){
      wingFace(s*wall,corner+length/2,s*turn,length);
      wingFace(s*(wall+last)/2,corner-(last-wall)/2,s*PI/4,run);
      const outer=wall+2.024,join=corner+2.024*(Math.SQRT2-1);
      const inside=[[wall,40.053],[wall,corner],[last,corner+wall-last]];
      const edge=[[outer,40.097],[outer,join],[last+1.272,join+outer-last-1.272]];
      const face=points=>s>0?points:points.slice().reverse().map(([x,z])=>[-x,z]);
      roof(hall,s>0?'EastReturn':'WestReturn',face(inside),face(edge),
        18.719,1.586,.621,0x213b4b,deep,true);
    }
  }

  // The mounted mirror court ends at x=±26 and z=-29. The original
  // front hip is 59.144 metres wide. Follow its section at the cut and
  // finish only the missing slopes. The western valley shares a very
  // narrow gap with the octagon, so it has a steeper return.
  {
    const site=plan.byId.get('dali'),cut=site.right,back=site.back;
    const cobalt=0x214459,umber=0x642524,pearl=0xb8a98c;
    function close(name,cols,rows,point){
      const key='dali'+name+'Tiles';
      work.patch(key,cols,rows,(u,t)=>{
        const [x,y,z]=point(u,t);
        return [x/16,y-44,z/16,u,t];
      },false);
      court.put(key,0,44,0,16,1,16,cobalt,3);
    }
    for(const s of sides){
      const label=s<0?'West':'East',rim=s<0?26.836:29.572;
      const radius=8.386,ridge=29.572-radius;
      function front(z,f,h=0){
        const a=cut-.061+(29.572-cut+.061)*f,r=abs(z);
        const t=max(a-ridge,r)/radius;
        const tip=max(0,1-abs(a-ridge-r)/(radius*.74))**3.25;
        const y=45.014+5.468*(1-t)**1.74+2.36*(.18+.82*t*t)*tip;
        return [s*(cut-.061+(rim-cut+.061)*f),y+h,z];
      }
      close(label+'Hip',56,14,(u,t)=>front((2*u-1)*radius,t));
      for(const [f,h,w,c,m] of [[0,-.101,.328,umber,wood],[1,-.218,.42,wine,wood],
          [1,.022,.107,gold,brass]]){
        trace(court,t=>front((2*t-1)*radius,f,h),24,w,c,m);
      }
      for(const q of sides){
        const seam=t=>q*(cut-ridge+(29.572-cut)*t);
        trace(court,t=>front(seam(t),t,.093),8,.298,blue);
        trace(court,t=>front(seam(t),t,.274),8,.098,gold,brass);
        trace(court,t=>front(q*radius,t,-.208),8,.434,wine);
        trace(court,t=>front(q*radius,t,.036),8,.119,gold,brass);
        const [X,H,Z]=front(q*radius,1);
        links(court,[[X-s*.157,H+.121,Z-q*.264],[X,H+.551,Z+q*.214],
          [X+s*.209,H+1.154,Z+q*.579]],.24,teal);
        court.beam(X,H+.52,Z+q*.307,X+s*.219,H+1.252,Z+q*.664,.113,gold,brass);
      }
      // A narrow folded return meets each wing. The light well at
      // (0,-21.633), and the centre of the archive behind it, stay open.
      const edge=s>0?29.2675:26.765;
      function wing(x,z,h=0){
        const t=min(1,abs(x-22.537)/6.7305);
        const span=22.609*(.53+.47*t);
        const along=min(1,abs(z+22.658)/span);
        const y=43.088+3.471*((1-t)**1.8+.349*along**4*(.16+.84*t*t));
        return [s*(x<=cut?x:cut+(x-cut)*(edge-cut)/3.2675),y+h,z];
      }
      const wingAt=(u,t,h=0)=>wing(cut-.063+3.3305*t,back+u*(-6.984-back),h);
      close(label+'Wing',28,9,wingAt);
      trace(court,t=>wingAt(t,1,-.212),10,.428,wine);
      trace(court,t=>wingAt(t,1,.033),10,.124,gold,brass);
      trace(court,t=>wingAt(t,0,-.083),8,.255,umber);
      function rear(u,t,h=0){
        const [x,y]=wing(15.8065+13.461*u,back);
        const z=back+.057-2.313*t;
        const end=42.839+.781*abs(2*u-1)**4;
        return [x,y+(end-y)*(1-(1-t)**1.49)+h,z];
      }
      close(label+'Back',28,8,rear);
      trace(court,t=>rear(t,1,-.173),12,.383,wine);
      trace(court,t=>rear(t,1,.013),12,.10,gold,brass);
      trace(court,t=>rear(.5,t,.071),5,.326,blue);
      trace(court,t=>rear(.5,t,.253),5,.09,gold,brass);
      // Reveal the timber behind the drip line, with separate muntins,
      // stiles and stone piers on the long, previously clipped face.
      const face=courtBay(court,s*cut,-12.65,s*turn);
      const bar=(u,y,v,w,h,t,c,m=wood,r=0)=>face.lay('box',u,y,v,w,h,t,c,m,r);
      bar(0,20.294,.056,32.69,31.654,.132,0x534f50,stone);
      bar(0,39.518,.069,32.615,6.33,.166,umber);
      for(const [y,w,h,c,m] of [[4.831,.517,.746,lead,stone],[11.155,.536,.67,lead,stone],
          [11.579,.511,.127,ochre,brass],[33.904,.573,.835,lead,stone],
          [35.413,.588,1.024,wine,wood],[36.336,.614,.307,red,wood],
          [36.611,.637,.145,gold,brass],[41.606,.694,.52,red,wood],
          [42.316,.695,.734,umber,wood],[42.763,.743,.121,gold,brass]]){
        bar(0,y,w*.5,32.718,h,w,c,m);
      }
      for(let j=-3;j<=3;j++){
        const u=j*4.63;
        bar(u,39.389,.187,4.325,2.366,.147,0xb88954,2);
        bar(u,39.471,.287,.114,2.603,.131,wine);
        bar(u,39.632,.314,4.34,.122,.107,wine);
        bar(u,38.111,.221,4.627,.223,.375,ochre,brass);
        bar(u,40.703,.231,4.625,.246,.384,wine);
        const [X,,Z]=face.at(u,0,.033);
        bracket(court,X,42.81,Z,s*turn,s>0?1.178:.437,red,umber);
        const u0=u+2.249;
        bar(u0,39.215,.27,.344,4.991,.432,red);
        bar(u,22.734,.149,4.353,20.773,.127,j%2?0x88807a:0x827b75,stone);
        bar(u0,19.411,.214,.286,29.653,.314,0x61403a,wood);
        bar(u0,21.393,.378,.073,24.035,.063,ochre,brass);
        bar(u,7.998,.134,4.224,5.301,.148,0x535262,stone);
        bar(u,8.132,.245,1.68,1.68,.123,ochre,brass,PI/4);
        bar(u,8.132,.333,1.366,1.366,.105,lead,stone,PI/4);
      }
      // The northern face abuts the archive at the centre. Only the two
      // outer cheeks take a returned band, outside the archive's arch.
      for(const y of [11.144,33.972,35.61,36.422]){
        court.box(s*19.082,y,back-.172,14.184,.397,.483,y>35?wine:lead,wood);
        court.box(s*19.082,y+.229,back-.394,14.21,.088,.101,ochre,brass);
      }
      for(const X of [12.177,16.731,21.239,25.775]){
        court.box(s*X,19.45,back-.116,.485,29.662,.293,umber,wood);
        court.box(s*X,22.493,back-.267,.091,22.003,.091,ochre,brass);
      }
    }
    // Set the bronze courses around the existing sun relief. Its six
    // feathers rise to just over 21 m and occupy the middle 16 m.
    roof(court,'MirrorBrow',[[-23.172,4.352],[23.172,4.352]],
      [[-25.13,7.319],[25.13,7.319]],31.854,1.553,.953,cobalt,umber,true);
    court.box(0,31.616,4.623,46.993,.874,.761,wine,wood);
    court.box(0,31.332,5.034,47.271,.129,.148,gold,brass);
    court.box(0,31.801,5.338,47.214,.362,.879,red,wood);
    for(let i=-5;i<=5;i++){
      const x=i*4.498;
      bracket(court,x,31.784,4.499,0,1.367,red,umber);
      if(i<5){
        court.box(x+2.249,30.113,4.346,3.509,.214,.264,lead,stone);
        court.box(x+2.249,30.109,4.506,.637,.637,.13,ochre,brass,PI/4);
      }
    }
    for(const s of sides){
      const x=s*14.098;
      court.box(x,20.604,4.341,5.089,17.116,.164,lead,stone);
      court.box(x,20.604,4.454,4.623,16.71,.124,0x27454a,wood);
      for(const q of sides){
        court.box(x+q*2.136,20.598,4.537,.094,16.411,.112,gold,brass);
        court.box(x,20.598+q*8.186,4.537,4.407,.093,.112,gold,brass);
        for(let j=0;j<4;j++){
          const y=15.861+j*2.527;
          const arc=t=>[x+q*(.134+1.511*sin(t*1.362)),y+.87*t+1.817*t*t,4.613];
          trace(court,arc,5,.217,j%2?ochre:pearl,brass);
        }
        court.box(x+q*1.563,13.384,4.553,.618,.618,.144,ochre,brass,PI/4);
        court.box(x+q*1.563,27.865,4.553,.618,.618,.144,ochre,brass,PI/4);
      }
      court.box(x,20.376,4.588,.162,13.463,.174,gold,brass);
      for(const h of [14.44,26.65]){
        court.box(x,h,4.652,1.418,1.418,.209,ochre,brass,PI/4);
        court.box(x,h,4.781,1.091,1.091,.144,lead,wood,PI/4);
        court.box(x,h,4.871,.547,.547,.119,gold,brass,PI/4);
      }
    }
  }
}
