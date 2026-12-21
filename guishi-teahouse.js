// The awning belongs to the tea factor's counter, not to the tower.
// Two ridge spars clear the head of the timber stair. A low return over
// the hampers and a short fly over the stone stair take the lateral load.
function guishiTeahouse(work){
  const {T,geo,mat,put,sides,roundBeam,line,surfaceGeometry}=work;
  const {PI,sin,cos,abs,min,max,hypot,floor,sqrt}=Math,tau=2*PI;
  const p=guishiPaint,rand=guishiRandom(31592),deck=guishiPlan.market.high;
  const prefix='gsTeabar',pick=a=>a[floor(rand()*a.length)];
  const wood=()=>pick([p.wood,0x76513a,0x795742,0x835738,0x724b38]);
  const bast=0x9e7951,twine=0xb99d73,rust=0x854430,tea=0x484031,ink=0x394751;
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const shift=([x,y,z],h,dx=0,dz=0)=>[x+dx,y+h,z+dz];
  const stick=(a,b,r,c=p.teak,k=mat.bamboo)=>roundBeam(a,b,r,c,k,'pole');
  const tie=(a,b,r=.009,c=bast)=>roundBeam(a,b,r,c,mat.cord,'pin');
  const sag=(a,b,drop)=>t=>shift(mix(a,b,t),-4*t*(1-t)*drop);
  function lathe(key,profile,n){
    work.turned(prefix+key,profile,n);
    geo[prefix+key].normalizeNormals();
  }
  // Small cuts of one finish share a draw, including the folded hems.
  // Distinct normals on the cut edges keep the reverse in shadow.
  const cuts=new Map();
  function strip(tag,c,k,n,m,point,flip=false){
    if(!cuts.has(tag))cuts.set(tag,{xyz:[],uv:[],idx:[],c,k});
    const {xyz,uv,idx}=cuts.get(tag);
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const a=xyz.length/3,b=a-n-2;
      const [x,y,z,u=i/n,v=j/m]=point(i,j);
      xyz.push(x,y,z);uv.push(u,v);
      if(!i||!j)continue;
      if(flip)idx.push(b,a,a-1,b,b+1,a);
      else idx.push(b,a-1,a,b,a,b+1);
    }
  }

  // The heel of the eastern mast stands on the low pavement, south of
  // the cross stair. There is no foot on a tread or in the landing.
  const spars=[
    [[-7.94,5.168,-55.89],[-7.94,4.497,-53.387]],
    [[-5.187,5.826,-55.89],[-5.187,5.839,-52.459]],
    [[-1.429,5.868,-55.89],[.893,5.858,-52.459]],
    [[2.124,4.892,-55.298],[2.704,4.596,-52.591]]
  ];
  const bow=[.085,.086,.092,.073];
  const rib=(i,t)=>sag(...spars[i],bow[i])(t);
  const perch=(i,t)=>shift(rib(i,t),-.066);
  const ledge=[1,.72,.90];
  const binding=prefix+'Hitch',rim=prefix+'Rim',fillet=prefix+'Fillet';
  // Thin bindings do not need the resolution of a full cartwheel.
  geo[rim]=new T.TorusGeometry(.5,.0267,6,32);
  geo[fillet]=new T.TorusGeometry(.5,.0267,5,20);
  geo[binding]=new T.TubeGeometry(new T.CatmullRomCurve3(
    Array.from({length:37},(_,j)=>new T.Vector3(.507*cos(j*PI/6),j/36-.5,.507*sin(j*PI/6)))),
    42,.053,6,false);
  function post(i,t,base){
    const [x,h,z]=perch(i,t),r=base===0?.104:i?.076:.058;
    const H=h-.014,shoe=2*r+.125;
    put('plate',x,base+.058,z,shoe,.12,shoe,p.stone,mat.ashlar,.051);
    put('pole',x,(H+base+.073)/2,z,2*r,H-base-.073,2*r,wood(),mat.ironwood);
    for(const dy of [.164,.283,H-base-.264]){
      put('pole',x,base+dy,z,2.24*r,dy===.164?.126:.043,2.24*r,p.iron,mat.iron);
      put('pin',x,base+dy,z+r*1.1,.024,.021,.024,p.copper,mat.copper,0,0,PI/2);
    }
    put(binding,x,H-.118,z,2*r,.107,2*r,bast,mat.cord,t);
    put('plate',x,H-.053,z,.21,.091,.224,p.ebony,mat.oak);
    // A knee supports the overhanging part of the spar; the end of the
    // short arm sits in a second notch cut on the far side of the mast.
    for(const dir of t===0?[1]:[-1,1]){
      const next=min(1,t+dir*.211);
      if(next===t)continue;
      stick([x,H-(base===0?.683:.526),z],perch(i,next),.037,p.wood,mat.oak);
    }
    return [x,H,z];
  }
  const back=[],front=[];
  for(let i=0;i<3;i++){
    back.push(post(i,0,deck));
    front.push(post(i,ledge[i],i===2?0:deck));
  }
  for(let k=0;k<4;k++){
    const r=k===1||k===2?.049:.038;
    line(t=>perch(k,t),12,r,wood(),mat.bamboo);
    for(const t of [0,1]){
      const a=perch(k,t),tip=mix(a,perch(k,1-t),-.032);
      stick(a,tip,r,p.teak);
      put('bead',...tip,2.07*r,1.78*r,1.71*r,p.iron,mat.bronze);
      tie(tip,rib(k,t),.015);
      put('gsLoop',...rib(k,t),.067,.059,.079,p.iron,mat.bronze,.346*k);
    }
  }
  // The counter rail carries the bag hooks and lamps. The low wing
  // bears on two paired struts, the high central sheet on a tension cord.
  const transom=5.484,Z=-55.89;
  stick([back[0][0]-.092,4.978,Z],[back[1][0],4.978,Z],.047,p.wood,mat.oak);
  stick([back[1][0]-.085,transom,Z],[back[2][0]+.139,transom,Z],.052,p.wood,mat.oak);
  for(const s of sides){
    const x=back[s===1?1:2][0];
    stick([x,5.101,Z],[x+.443*s,transom,Z],.029,p.teak,mat.oak);
  }
  function sail(a,u,v){
    const left=rib(a,v),right=rib(a+1,v);
    const [x,y,z]=mix(left,right,u),cross=4*u*(1-u),along=4*v*(1-v);
    const strain=(.9+.1*sin(tau*v))*cross,phase=1.644*a;
    const depth=a===1?.136+.187*v*v:.149-.03*v;
    const ripple=.023*sin(u*27+phase+3.1*v)+.012*cos(49*u+1.91*v+phase);
    const fold=.021*sin(14*u+phase+7*v)*along+.012*cos(24*v-8*u);
    const trim=.014*sin(54*u+phase+v)*v**6;
    return [x+.029*along*cross*sin(5.2*u+phase),
      y-depth*cross+strain*(ripple+fold+trim),
      z+cross*((.093+.017*cos(12*u+phase))*(1-2*v)+.014*along*sin(9*v+phase))];
  }
  for(const a of [0,2])for(const v of [0,1]){
    line(t=>shift(sail(a,t,v),-.064),32,.038,p.teak,mat.bamboo);
    const start=perch(a,v),end=perch(a+1,v);
    if(!v&&a===2){
      stick(shift(back[2],-.347),shift(sail(a,.285,v),-.064),.031,p.wood,mat.oak);
    }
    if(v&&a===2){
      // A low triangular outrigger carries the two small oil-paper lamps.
      const foot=shift(front[2],-1.097),knuckle=shift(sail(a,.69,v),-.064);
      stick(foot,knuckle,.044,p.wood,mat.ironwood);
      put(binding,...foot,.209,.114,.209,bast,mat.cord,.27);
    }
    for(const q of [start,end])tie(q,shift(q,.071),.011,twine);
  }
  // Folded canvas. All the gathers, the coarse seam cord and the
  // repairs are indexed to the same grid so the piping follows the cloth.
  const rows=32;
  for(let a=0;a<3;a++){
    const n=[28,48,32][a],w=[2.92,5.04,3.39][a];
    const grid=Array.from({length:n+1},(_,i)=>
      Array.from({length:rows+1},(_,j)=>sail(a,i/n,j/rows)));
    const at=(i,j,h=0)=>[...shift(grid[i][j],h),w*i/n,3.33*j/rows];
    const colours=[0x49555a,0x445565,0x465059];
    strip('Sail'+a,colours[a],mat.cloth,n,rows,(i,j)=>at(i,j,0));
    strip('Lining',0x635749,mat.cloth,n,rows,(i,j)=>at(i,j,-.013),true);
    for(const j of [0,rows]){
      strip('Cordage',0x746550,mat.stitch,n,1,(i,k)=>at(i,j,-.013*k),j===0);
      line(t=>at(Math.round(t*n),j,-.005),n,.013,bast,mat.stitch);
    }
    for(const i of [0,n]){
      if(i===0&&a===0||i===n&&a===2)
        strip('Cordage',0x746550,mat.stitch,1,rows,(k,j)=>at(i,j,-.013*k),i===0);
    }
    for(const i of a===2?[0,11,22,n]:a===1?[0,12,24,36]:[0,14]){
      const r=i===0||i===n?.014:.007;
      line(t=>at(i,Math.round(t*rows),.001),rows,r,i===0||i===n?ink:0x736755,mat.stitch);
    }
    // A narrow turn-back and a worn lower edge. The hem is shorter over
    // the landing, where the canvas has been let out for head clearance.
    function lip(i,t,inside=0){
      const u=i/n,bill=sin(PI*u);
      const depth=a===1?.062:.133+.027*sin(u*17+a);
      const wave=sin(49*u+a+.73*t)+.43*sin(92*u+1.2*t);
      const drop=.032+bill*(depth*(.88+.146*wave)-.032);
      const [x,y,z]=at(i,rows);
      return [x,y-.003-drop*t,z+.013+t*bill*(.034+.017*wave)-.011*inside,w*u,t*depth];
    }
    for(const face of [0,1]){
      strip('Turnback',ink,mat.cloth,n,4,(i,j)=>lip(i,j/4,face),!!face);
      strip('Turnback',ink,mat.cloth,n,1,(i,j)=>lip(i,face,j),!face);
      if(a===face*2)strip('Turnback',ink,mat.cloth,1,4,(i,j)=>lip(n*face,j/4,i),!face);
    }
    line(t=>lip(Math.round(t*n),1),n,.0067,0x85745b,mat.stitch);
    for(let i=1;i<n;i+=3){
      const A=lip(i,.77),B=lip(i+1,.75);
      roundBeam(A,mix(A,B,.52+rand()*.28),.0032,twine,mat.stitch,'pin');
    }
    const repairs=[[[5,17,5,6]],[[16,24,5,4],[32,9,7,5]],[[16,21,5,7]]][a];
    for(const [x,y,b,d]of repairs){
      const light=x===16;
      const mend=(i,j,h)=>at(x+i,y+j,h);
      const key=light?'Flax':'Blue',tone=light?0x596568:0x354854;
      strip(key,tone,mat.cloth,b,d,(i,j)=>mend(i,j,.007));
      for(const s of [0,1]){
        strip(key,tone,mat.cloth,b,1,(i,j)=>mend(i,s*d,.007-.009*j),!s);
        strip(key,tone,mat.cloth,1,d,(i,j)=>mend(s*b,j,.007-.009*i),!s);
        for(let i=0;i<b;i++){
          const A=mend(i,d*s,.009),B=mend(i+1,d*s,.009);
          tie(mix(A,B,.051),mix(A,B,.724),.0035,twine);
        }
        line(t=>mend(s*b,Math.round(t*d),.008),d,.0045,bast,mat.stitch);
      }
    }
  }

  // Alternating lashings, two taut stays and the coiled hauling end on
  // the south mast. The bights sit on a cross pin through the upright.
  for(const [i,t]of [[0,.057],[1,.699],[1,.939],[2,.091],[2,.858],[3,.921]]){
    const axis=spars[i][1].map((x,k)=>x-spars[i][0][k]);
    const len=hypot(axis[0],axis[2]),r=i===0||i===3?.053:.063;
    line(q=>{
      const a=6*PI*q;
      const [x,y,z]=perch(i,t+(q-.5)*.084/len);
      return [x+r*cos(a)*axis[2]/len,y+.006+r*sin(a),z-r*cos(a)*axis[0]/len];
    },27,.009,bast,mat.cord);
    const tail=perch(i,t+.042/len);
    tie(tail,shift(tail,-.132,.032,.014),.007);
  }
  const [mx,,mz]=front[2],cleat=[mx,3.588,mz+.15];
  stick(shift(cleat,0,0,-.18),shift(cleat,0,0,.096),.025,p.ebony,mat.oak);
  put('bead',...shift(cleat,0,0,.092),.077,.078,.073,p.brass,mat.bronze);
  const hauling=sag(perch(3,1),cleat,.095);
  line(hauling,17,.017,bast,mat.cord);
  for(let n=0;n<6;n++){
    const r=.134+.017*sin(n),h=.246+.012*cos(n*2.7);
    line(t=>shift(cleat,.028-h*(1-cos(tau*t)),r*sin(tau*t)+.014*sin(n),.014*n+.014*sin(3*tau*t+n)),
      24,.012,n%2?bast:0x94734e,mat.cord);
  }
  put(binding,mx,3.55,mz,.219,.119,.219,bast,mat.cord);
  for(const [a,b]of [[front[0],[-7.92,4.089,-53.134]],[front[1],[-5.14,4.082,-53.134]]])
    line(sag(shift(a,-.135),b,.034),8,.012,twine,mat.cord);
  // Loop and clapper are independent of the bell mouth. The inner lip
  // and oxidised skirt can be seen from below, climbing the stairs.
  lathe('Bell',[[.009,-.017],[.038,-.023],[.064,-.048],[.068,-.087],[.079,-.139],
    [.113,-.171],[.112,-.184],[.101,-.188],[.07,-.16],[.056,-.12],[.045,-.063],[.008,-.041]].reverse(),24);
  function bell(point,drop,size){
    const q=shift(point,-drop),S=size;
    tie(point,q,.0065);
    put('gsLoop',...q,.054*S,.071*S,.071*S,p.iron,mat.bronze,.71);
    put(prefix+'Bell',...q,S,S,S,0x92734c,mat.bronze);
    for(const [dy,w,c]of [[-.179,.217,p.brass],[-.081,.138,p.patina]])
      put(fillet,...shift(q,dy*S),w*S,w*S,.17*S,c,c===p.patina?mat.verdigris:mat.bronze,0,0,PI/2);
    tie(shift(q,-.031*S),shift(q,-.277*S),.005,p.iron);
    put('bead',...shift(q,-.194*S),.049*S,.061*S,.051*S,p.copper,mat.bronze);
    put('silkKnot',...shift(q,-.267*S),.073*S,.128*S,.07*S,rust,mat.cord,1.31);
  }
  bell(hauling(.167),.081,.927);
  bell(hauling(.355),.136,.707);
  bell([-2.241,transom,Z],.405,.745);
  function lamp(q,y,w,h,tint){
    const [x,top,z]=q;
    guishiLantern(work,x,y,z,w,h,top-y-h*.5,tint,true);
    put('gsLoop',...q,.071,.091,.077,p.iron,mat.bronze,.908);
    // Fine vertical cane splints are just proud of the paper skin.
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      line(t=>{
        const k=2*t-1,r=w*(.327+.157*(1-k*k)**.532)*1.018;
        return [x-r*sin(a),y+k*h/2,z+r*cos(a)];
      },12,.0043,0x976440,mat.bamboo);
    }
  }
  for(const [u,y,w,h]of [[.339,4.596,.298,.36],[.715,4.472,.224,.28]]){
    const hook=shift(sail(2,u,1),-.064),eye=shift(hook,-.156,0,.217);
    stick(hook,eye,.019,p.iron,mat.iron);
    lamp(eye,y,w,h,u<.5?0xe9b86c:0xd08b4d);
  }
  for(const [x,y,w,h,tint]of [[-3.694,4.733,.304,.375,0xe6a45e],[-1.851,4.674,.268,.317,0xecc085]]){
    const hook=[x,transom-.072,Z+.362];
    stick([x,transom,Z],hook,.023,p.ebony,mat.oak);
    stick([x,transom-.06,Z],[x,transom-.151,Z+.283],.012,p.iron,mat.iron);
    tie([x,transom-.151,Z+.283],hook,.011);
    lamp(hook,y,w,h,tint);
  }
  lamp([-5.845,4.978,Z],4.673,.241,.287,0xe4ac61);

  // The travelling counter has four framed leaves and a low stretcher.
  // Leave the middle leaf off the western table to show the spare stock.
  function counter(cx,z,width,h,n){
    const top=deck+h,span=(width-.21)/n;
    for(const s of sides){
      const f=z+s*.339;
      for(const v of [.169,h-.143])
        put('rail',cx,deck+v,f,width-.086,.098,.082,wood(),mat.ironwood);
      const x=cx+s*(width/2-.117);
      for(const v of [.169,h-.143])
        put('rail',x,deck+v,z,.097,.102,.794,wood(),mat.oak);
      put('plate',x,deck+h*.484,z,.049,h-.298,.603,p.wood,mat.oak);
    }
    for(let j=0;j<=n;j++){
      const x=cx+(j-n*.5)*span;
      for(const s of sides){
        const f=z+s*.34;
        put('stile',x,deck+h*.474,f,.083,h*.955,.092,wood(),mat.oak);
        put('plate',x,deck+.057,f,.105,.118,.115,p.iron,mat.iron);
        put('pin',x,deck+.174,f+.046*s,.023,.019,.023,p.copper,mat.copper,0,0,PI/2);
      }
      if(!j)continue;
      const u=x-span/2;
      put('plate',u,deck+h*.481,z-.309,span-.038,h-.31,.043,p.ebony,mat.oak);
      put('plate',u,deck+.182,z,span-.027,.034,.628,p.wood,mat.oak);
      if(n===3&&j===2)continue;
      const cy=deck+(h+.026)/2;
      for(let k=-1;k<=1;k++){
        put('stile',u+(span-.051)*k/3,cy,z+.322,(span-.061)/3,h-.372,.054,
          k===0?0x724730:wood(),mat.ironwood);
      }
      for(const s of sides){
        put('rail',u,cy+s*(h-.43)/2,z+.354,span-.066,.041,.045,p.teak,mat.oak);
        put('stile',u+s*(span-.11)/2,cy,z+.351,.038,h-.404,.046,p.elm,mat.oak);
      }
      put('plate',u,cy+.082,z+.359,.129,.072,.026,p.iron,mat.iron);
      for(const s of sides)put('pin',u+s*.043,cy+.083,z+.383,.018,.021,.018,p.brass,mat.bronze,0,0,PI/2);
      put('pin',u,cy+.084,z+.39,.022,.046,.023,p.copper,mat.bronze,0,0,PI/2);
      put('gsLoop',u,cy+.029,z+.403,.103,.119,.11,p.brass,mat.bronze,0,.025*rand(),.179);
    }
    for(let j=0;j<4;j++){
      const f=z+(j-1.5)*.217;
      put(j%2?'gsCounter2':'gsCounter4',cx,top-.036,f,width,.072,.214,wood(),mat.plank);
      for(const s of sides)
        put('pin',cx+s*(width/2-.102),top-.005,f,.02,.016,.02,p.iron,mat.iron);
    }
    return top;
  }
  const Y=counter(-3.303,Z,3.414,.902,4);
  const W=counter(-6.595,-55.582,2.351,.792,3);
  // A shallow freestanding pigeonhole rack occupies the gap between the
  // inn's two existing lanterns. The other rack faces the west return.
  function rack(x,z,width,h,n,rows){
    const spacing=(width-.067)/n,step=(h-.16)/rows;
    const floor=deck+.105;
    for(let i=0;i<=n;i++){
      const X=x+spacing*(i-.5*n);
      put('stile',X,deck+h/2,z,.05,h,.389,wood(),mat.oak);
      put('stile',X,deck+h/2,z+.188,.069,h+.003,.047,p.teak,mat.ironwood);
      if(i){
        const mid=X-spacing*.5;
        put('plate',mid,deck+h*.519,z-.179,spacing-.03,h*.951,.038,p.ebony,mat.inkwood);
        // Closed reserve cupboard underneath the two open display rows.
        put('plate',mid,floor+step,z+.134,spacing-.054,2*step-.061,.039,p.wood,mat.ironwood);
        put('pin',mid,floor+step*1.72,z+.16,.029,.035,.029,p.brass,mat.bronze,0,0,PI/2);
      }
    }
    for(let j=0;j<=rows;j++){
      const y=floor+j*step;
      put('rail',x,y,z,width+.067,.052,.428,wood(),mat.oak);
      put('rail',x,y-.006,z+.209,width+.103,.058,.036,p.elm,mat.oak);
      for(const s of sides)
        put('pin',x+s*(width/2-.032),y,z+.225,.019,.018,.019,p.brass,mat.bronze,0,0,PI/2);
    }
    return (i,j)=>[x+(i+.5-n*.5)*spacing,floor+j*step+.025,z];
  }
  const shelf=rack(-3.609,-56.619,1.367,1.921,3,4);
  const west=rack(-6.79,-56.435,2.126,1.794,4,4);

  // Fold a sheet of bast paper around a rectangular tea brick. The
  // side tucks, bands, sealing slip and an impressed square stamp all
  // turn with the parcel; no painted label has to face the camera.
  function pack([x,y,z],count,w=.321,d=.221){
    for(let j=0;j<count;j++){
      const yaw=.135*(rand()-.5),h=.081+.014*rand();
      const P=courtBay(work,x+.02*(rand()-.5),z+.025*(rand()-.5),yaw);
      const c=pick([0xbe9a65,0xaf8b5a,0xc0a37b,0x997851,0xb49268]);
      const mid=y+.499*h;
      P.lay('gsParcel',0,mid,0,w,h,d,c,mat.paper);
      for(const s of sides){
        const a=s*w*.289;
        P.lay('plate',a,mid,0,.012,h+.004,d+.004,j%2?p.wood:rust,mat.cord);
        P.lay('plate',s*w*.498,mid,.007,.006,h*.72,d*.733,0xb29a71,mat.paper,0,.057*s);
        tie(P.at(s*w*.501,y+.232*h,d*.355),P.at(s*w*.501,y+.682*h,.002),.0025,bast);
      }
      const label=d*.5+.001;
      P.lay('plate',0,mid,label,.095,h*.777,.004,0xccb38d,mat.paper,.019);
      P.lay('panel',.014,mid,label+.003,.055,.054,1,0xcdb182,mat.seal,-.074+.046*j);
      P.lay('plate',-.024,mid+.006,label+.0025,.004,.027,.002,p.wood,mat.paper);
      y+=h+.004;
    }
  }
  // Irregular radial fluting gathers at the knot of the paper-wrapped
  // cakes. The pressed faces have a shallow depression from the mould.
  function disc(wrapped){
    const xyz=[],uv=[],faces=[],n=wrapped?80:36;
    const profile=[[.31,.003],[.79,0],[.934,.076],[.991,.233],[1,.603],
      [.963,.818],[.886,.932],[.673,.98],[.372,.985],[.145,wrapped?1.062:.791]];
    for(let j=0;j<profile.length;j++){
      const [r,h]=profile[j];
      for(let i=0;i<n;i++){
        const a=tau*i/n,twist=13*a+.24*j+.54*sin(6*a-.08*j);
        const fold=sin(twist)+.39*cos(2*twist)+.35*cos(9*a+j*.143);
        const ripple=wrapped?.025*fold:.017*sin(7*a-.4*j)+.012*cos(11*a+.75*j);
        const R=r*(1+ripple),up=j<2?0:ripple*(j>5?2.36:.917);
        const k=xyz.length/3,q=j*n+(i+1)%n;
        xyz.push(R*sin(a),h+up,R*cos(a));uv.push(.5+.5*R*sin(a),.5+.5*R*cos(a));
        if(j)faces.push(k-n,q-n,q,k-n,q,k);
      }
    }
    for(const top of [0,1]){
      const mid=xyz.length/3,base=top*(profile.length-1)*n;
      xyz.push(0,top?(wrapped?1.116:.787):.003,0);uv.push(.5,.5);
      for(let i=0;i<n;i++){
        const k=base+i,q=base+(i+1)%n;
        if(top)faces.push(mid,k,q);else faces.push(mid,q,k);
      }
    }
    geo[prefix+(wrapped?'Paper':'Cake')]=surfaceGeometry(xyz,uv,faces);
  }
  disc(true);disc(false);
  function cakes([x,y,z],radius,count,open=false){
    for(let j=0;j<count;j++){
      const bare=open&&j===count-1,r=radius*(.963+.059*rand()),h=.056+.011*rand();
      const u=x+.018*(rand()-.5),d=z+.015*(rand()-.5),angle=tau*rand();
      put(prefix+(bare?'Cake':'Paper'),u,y,d,r,h,r,bare?tea:pick([0xb59a71,0xcebb95,0xb5996b]),
        bare?mat.spice:mat.paper,angle);
      if(!bare){
        const w=r*1.989;
        put(fillet,u,y+h*.54,d,w,w,.172,j%2?bast:rust,mat.cord,0,0,PI/2);
        if(j===count-1){
          put('pole',u,y+h*1.073,d,.111,.009,.111,0xbc9262,mat.paper);
          put('panel',u,y+h*1.073+.00495,d,.077,.077,1,0xcaa971,mat.seal,angle,0,-PI/2);
        }
      }else{
        for(let l=0;l<52;l++){
          const a=tau*rand(),v=r*(.343+.525*sqrt(rand()));
          put('ember',u+v*sin(a),y+h*.962,d+v*cos(a),.012+.019*rand(),.007,.008,
            pick([0x615135,0x796341,0x3e392b,0x5c5734]),mat.spice,tau*rand(),.163);
        }
      }
      y+=h*(bare?.952:1.021);
    }
  }
  for(let i=0;i<3;i++){
    if(i===1)cakes(shelf(i,3),.154,4);
    else pack(shelf(i,3),i===0?3:2);
  }
  for(let i=0;i<4;i++){
    if(i===1||i===2)cakes(west(i,2),.169,i+2);
    else pack(west(i,2),3);
  }
  pack([-6.595,deck+.198,-55.582],3,.364,.312);
  pack([-1.895,Y,-55.993],3,.334,.244);
  pack([-2.318,Y,-56.082],2,.341,.288);
  cakes([-2.742,Y,-56.038],.196,4,true);
  cakes([-2.098,Y,-55.665],.158,2);
  cakes([-4.737,Y,-56.039],.202,5);
  cakes([-4.309,Y,-56.075],.169,3);
  pack([-4.571,Y,-55.646],2,.399,.239);
  cakes([-7.423,W,-55.651],.246,3,true);
  pack([-6.873,W,-55.681],4,.392,.261);
  pack([-6.297,W,-55.807],3,.386,.264);
  pack([-6.431,W,-55.387],2,.413,.225);


  // Lidded stoneware keeps the aromatic stock apart. An old silk stopper
  // is cinched below each lip and held by the small wooden cap.
  lathe('Canister',[[.046,.008],[.338,.005],[.372,.062],[.433,.143],[.471,.583],
    [.442,.774],[.311,.867],[.306,.925],[.35,.951],[.339,.982],[.072,.983]],20);
  function caddy([x,y,z],w,h,c){
    put(prefix+'Canister',x,y,z,w,h,w,c,c===p.celadon?mat.crackle:mat.pottery,rand());
    put('pole',x,y+h*.047,z,w*.584,h*.098,w*.584,p.wood,mat.pottery);
    put('cap',x,y+h*.958,z,w*.839,h*.116,w*.839,c===p.celadon?rust:twine,mat.cloth);
    put('pole',x,y+h*1.034,z,w*.437,h*.051,w*.437,p.ebony,mat.oak);
    put('bead',x,y+h*1.082,z,w*.141,h*.114,w*.141,p.brass,mat.bronze);
  }
  for(let i=0;i<3;i++)caddy(shelf(i,2),.273,.319,i===1?p.celadon:0x684433);
  for(let i=0;i<4;i++)caddy(west(i,3),.302,.297,i===0?0x685340:i===1?p.celadon:0x784736);
  caddy([-5.883,W,-55.484],.34,.413,0x684433);
  caddy([-2.475,Y,-55.69],.229,.279,p.celadon);

  // Use fresh normals at a cut through the material. The narrow end
  // grain must not inherit the lighting from the two adjacent walls.
  function cutRing(xyz,uv,start,n){
    const offset=xyz.length/3;
    xyz.push(...xyz.slice(start*3,(start+n)*3));
    uv.push(...uv.slice(start*2,(start+n)*2));
    return offset;
  }
  // The drawstring compresses the neck below a loose, open cuff. The
  // gathered folds continue inside the lip and close at the lower end.
  {
    const xyz=[],uv=[],faces=[],n=32;
    const profile=[[.27,0],[.746,.038],[.962,.184],[1,.385],[.921,.596],
      [.657,.732],[.321,.823],[.24,.863],[.351,.919],[.567,1],[.483,.992],
      [.293,.91],[.135,.851],[.048,.842]];
    for(let j=0;j<profile.length;j++){
      const [r,t]=profile[j];
      for(let i=0;i<n;i++){
        const a=tau*i/n,k=xyz.length/3,m=j*n+(i+1)%n;
        const pleat=.71*sin(7*a+.741*t)+.47*sin(11*a-1.6*t);
        const size=r*(1+(.042+.121*t*t)*pleat);
        xyz.push(size*sin(a)+.11*sin(t*4.2),t+(j===9||j===10?.036*pleat:.011*pleat*t),
          size*cos(a)+.089*sin(6*t));
        uv.push(i/n,t);
        if(j&&j!==10)faces.push(k-n,m-n,m,k-n,m,k);
      }
    }
    const outer=cutRing(xyz,uv,9*n,n),inner=cutRing(xyz,uv,10*n,n);
    for(let i=0;i<n;i++){
      const q=(i+1)%n;
      faces.push(outer+i,outer+q,inner+q,outer+i,inner+q,inner+i);
    }
    const mid=xyz.length/3;
    xyz.push(0,0,0);uv.push(.5,.5);
    for(let i=0;i<n;i++)faces.push(mid,(i+1)%n,i);
    geo[prefix+'Pouch']=surfaceGeometry(xyz,uv,faces);
  }
  for(const [x,bar,h,r,drop,c]of [
    [-4.303,transom,.415,.157,.183,0xb49266],[-3.975,transom,.382,.142,.27,0x727c6a],
    [-3.183,transom,.418,.141,.174,0xb39569],[-2.831,transom,.352,.121,.133,0x7f523e],
    [-7.324,4.978,.385,.14,.167,0x866446],[-6.978,4.978,.327,.137,.119,0x996543]
  ]){
    const y=bar-drop-.858*h;
    put(prefix+'Pouch',x,y,Z,r,h,r,c,mat.cloth,.06);
    const neck=[x-.048*r,bar-drop,Z-.067*r];
    put(binding,...neck,.566*r,.037,.587*r,p.wood,mat.cord,1.52);
    for(const s of sides)tie(shift(neck,0,s*.219*r),[x,bar,Z+s*.044],.0068);
    put('gsLoop',x,bar,Z,.138,.145,.116,p.iron,mat.bronze,1.571);
    tie(shift(neck,0,.235*r,.063*r),shift(neck,-.083,.424*r,.46*r),.0068,twine);
  }

  // Split bamboo strips pass alternately over and under each upright.
  // A darker continuous liner seals the spaces between the strips.
  lathe('Basket',[[.097,.004],[.342,.015],[.365,.08],[.407,.27],[.465,.869],
    [.467,.982],[.456,1],[.435,.979],[.418,.852],[.369,.298],[.323,.108],[.095,.099]],26);
  {
    const xyz=[],uv=[],idx=[],count=24,bands=8;
    function weave(n,profile){
      for(let j=0;j<=n;j++){
        const a=xyz.length/3;
        for(const s of sides){
          const [theta,v,q]=profile(j,s);
          const R=.367+.115*v+.014*sin(PI*v)+q;
          xyz.push(R*sin(theta),v,R*cos(theta));uv.push(j/n,.5+.5*s);
        }
        if(j)idx.push(a-2,a-1,a,a,a-1,a+1);
      }
    }
    for(let k=0;k<count;k++){
      weave(2*bands,(j,s)=>[(k+.193*s)*tau/count,.069+.883*j/(bands*2),
        .009*sin(PI*(.5*j+k))]);
    }
    for(let k=0;k<bands;k++){
      weave(2*count,(j,s)=>[j*PI/count,.069+.883*(k+.5-.362*s)/bands,
        -.0089*cos(PI*(.5*j+k))]);
    }
    geo[prefix+'Weave']=surfaceGeometry(xyz,uv,idx);
    work.sheets.add(prefix+'Weave');
  }
  // The sloping surface of loose tea includes a flattened area left by
  // the scoop. Small curled tips follow it down into the hollow.
  function leafBed(r,a){
    const x=r*sin(a),d=r*cos(a);
    const scoop=max(0,1-7*((x-.24)**2+(d-.172)**2));
    return [x,.59*(1-r*r)+.199*sin(3*a)*r*(1-r)-.436*scoop,d];
  }
  {
    const xyz=[...leafBed(0,0)],uv=[.5,.5],idx=[],n=28;
    for(let j=1;j<=7;j++)for(let i=0;i<n;i++){
      const a=xyz.length/3,b=i===n-1?a-n+1:a+1;
      const [x,y,z]=leafBed(j/7,tau*i/n);
      xyz.push(x,y,z);uv.push(.5+x*.5,.5+z*.5);
      if(j===1)idx.push(0,a,b);
      else idx.push(a-n,a,b,a-n,b,b-n);
    }
    geo[prefix+'Leaves']=surfaceGeometry(xyz,uv,idx);
  }
  function hamper(x,y,z,w,h,spill){
    put(prefix+'Basket',x,y,z,w,h,w,0x835b39,mat.wicker);
    put(prefix+'Weave',x,y,z,w,h,w,0xad8151,mat.bamboo);
    put('pole',x,y+.068*h,z,.47*w,.147*h,.47*w,p.wood,mat.bamboo);
    for(const [v,r,c]of [[.083,.757,p.ebony],[.864,.946,0x745236],[.962,.967,bast]])
      put(rim,x,y+h*v,z,w*r,w*r,min(.57*w,.527*h),c,mat.bamboo,0,0,PI/2);
    for(const s of sides){
      line(t=>[x+s*.439*w,y+h*.811+.32*w*sin(PI*t),z+.147*w*cos(PI*t)],13,.014,bast,mat.cord);
    }
    if(!spill)return;
    const upper=y+h*.894,R=.434*w,peak=.239*w;
    put(prefix+'Leaves',x,upper,z,R,peak,R,tea,mat.spice);
    for(let i=0;i<85;i++){
      const [u,v,d]=leafBed(.975*sqrt(rand()),rand()*tau);
      put('ember',x+R*u,upper+v*peak,z+R*d,.032+.024*rand(),.013,.014,
        pick([0x525136,0x715730,0x685f3d,0x48452e]),mat.spice,tau*rand(),.36*(rand()-.5));
    }
  }
  hamper(-3.568,Y,-55.891,.646,.197,true);
  hamper(-5.877,deck,-54.574,.787,.659,true);
  hamper(-6.811,deck,-54.479,.751,.432,true);
  hamper(-7.474,deck,-54.826,.528,.677,false);
  // A bamboo scoop is cut from a half culm. The lip is planed down at
  // the nose, with the opposite end narrowed below the grip.
  {
    const xyz=[],uv=[],idx=[],n=20,m=16;
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      const t=j/m,angle=i<10?i/9:(19-i)/9;
      const a=(angle-.5)*PI*.937,r=(i<10?.062:.054)*(1-.551*t**4);
      const k=xyz.length/3,q=j*n+(i+1)%n;
      xyz.push(.223*t-.031*cos(a)*(1-t)**4,.011*t+.034*t*t-r*cos(a),r*sin(a));
      uv.push(t,i/n);
      if(j)idx.push(k-n,q,q-n,k-n,k,q);
    }
    for(const j of [0,m]){
      const start=cutRing(xyz,uv,j*n,n);
      for(let i=0;i<9;i++){
        const k=start+i,q=start+19-i;
        if(j)idx.push(k,q-1,k+1,k,q,q-1);
        else idx.push(k,k+1,q-1,k,q-1,q);
      }
    }
    geo[prefix+'Scoop']=surfaceGeometry(xyz,uv,idx);
    const scoop=courtBay(work,-3.487,-55.824,-.294);
    const h=Y+.241;
    scoop.lay(prefix+'Scoop',0,h,0,1,1,1,0xc3a470,mat.bamboo);
    const tail=scoop.at(.446,h+.105,0);
    stick(scoop.at(.197,h+.017,0),tail,.019,p.elm,mat.bamboo);
    put('bead',...tail,.059,.046,.045,p.ebony,mat.ironwood,-.294);
    for(const s of sides)
      stick(scoop.at(.251+.012*s,h+.036+.004*s,0),
        scoop.at(.261+.012*s,h+.04+.004*s,0),.0217,p.copper,mat.bronze);
  }
  for(const [tag,{xyz,uv,idx,c,k}]of cuts){
    geo[prefix+tag]=surfaceGeometry(xyz,uv,idx);
    put(prefix+tag,0,0,0,1,1,1,c,k);
  }
}
