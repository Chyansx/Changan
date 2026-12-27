// A ship carver's stall. The bay is set out from the nose of the two
// projecting brackets. Depth increases towards the open landing.
function guishiCarving(work){
  const {T,geo,mat:m,sides}=work,p=guishiPaint,rand=guishiRandom(47831);
  const {PI,sin,cos,abs,min,max}=Math,tau=2*PI;
  const yaw=.106,X=-26.423,Z=-28.793;
  const bay=courtBay(work,X,Z,yaw),{at,lay}=bay;
  const wood=[p.wood,m.oak],teak=[p.teak,m.oak],elm=[p.elm,m.oak],dark=[p.ebony,m.inkwood],
    iron=[p.iron,m.iron],old=[0x926943,m.bronze],gold=[0xc9a05f,m.gilt],rust=[p.copper,m.copper],
    jade=[0x366963,m.jade],foam=[0x6a9586,m.jade],wine=[0x682f29,m.ironwood],
    red=[0xa13d2b,m.lacquer],bone=[0xe1c79a,m.crackle],ink=[0x302725,m.inkwood];
  const timber=(x,y,z,w,h,d,f=wood,roll=0,pitch=0)=>
    lay(w>h*3?'rail':h>w*3?'stile':'plate',x,y,z,w,h,d,...f,roll,pitch);
  const bar=(a,b,r,f=wood)=>work.roundBeam(at(...a),at(...b),r,...f,'pole');
  const pin=(x,y,z,r,f=old)=>lay('pin',x,y,z,r,.034,r,...f,0,PI/2);
  const brace=(a,b,w,f=wood)=>work.beam(...at(...a),...at(...b),w,...f);
  const flake=(x,y,z,r,f)=>lay('bead',x,y,z,r,r,r,...f);

  // Join successive closed sections. Each finish gets a single buffer.
  // The axis runs out through the last ring. End-grain fans close the
  // cut ends of the carving, even on the underside of individual curls.
  const groups=new Map();
  function skin(f,n,last,point){
    const key='gsCarve'+f[1]+'_'+f[0].toString(16);
    if(!groups.has(key))groups.set(key,{f,xyz:[],uv:[],faces:[]});
    const {xyz,uv,faces}=groups.get(key);
    let previous;
    for(let i=0;i<=last;i++){
      const start=xyz.length/3,centre=new T.Vector3(),end=!i||i===last;
      for(let j=0;j<n;j++){
        const [x,y,z]=point(i,tau*j/n,j),a=start+j,b=start+(j+1)%n;
        xyz.push(x,y,z);uv.push(j/n,i/last);
        if(i)faces.push(previous+j,previous+(j+1)%n,b,previous+j,b,a);
        if(end){centre.x+=x;centre.y+=y;centre.z+=z}
      }
      previous=start;
      if(end){
        const k=start+n;
        xyz.push(...centre.multiplyScalar(1/n).toArray());uv.push(.5,.5);
        for(let j=0;j<n;j++){
          const a=start+j,b=start+(j+1)%n;
          if(i)faces.push(k,a,b);else faces.push(k,b,a);
        }
      }
    }
  }

  function turned(f,x,y,z,profile,n=18){
    skin(f,n,profile.length-1,(i,a)=>{
      const [r,h]=profile[i];
      return [x+r*sin(a),y+h,z+r*cos(a)];
    });
  }

  // The tenons continue behind the plank walls and carry the ridge on
  // three short queen-post trusses. The centre of the shop is open.
  const posts=[-1.773,1.773],front=-.846,back=-2.791,mid=(front+back)/2;
  for(const x of posts){
    for(const z of [back,front]){
      timber(x,.073,z,.335,.146,.351,[p.stone,m.ashlar]);
      timber(x,.166,z,.274,.068,.282,iron);
      timber(x,1.46,z,.199,2.573,.221,wood);
      for(const h of [.261,.364,2.177,2.48]){
        timber(x,h,z,.219,.064,.243,h<.3?old:iron);
        pin(x,h,z+.119,.037,h>2?rust:old);
      }
      timber(x,2.617,z,.306,.148,.326,dark);
      timber(x,2.716,z,.461,.089,.242,teak);
      brace([x,2.122,z],[x*.69,2.67,z],.104,teak);
      brace([x,2.058,z],[x,2.6,mid],.118,dark);
    }
    const s=Math.sign(x);
    for(const y of [.107,.924,2.265,2.599])
      timber(x,y,mid,.167,y<.2?.214:.134,2.105,y>2?dark:teak);
    // Recessed shutter grooves, with a higher open fret over the bench.
    for(let i=0;i<8;i++){
      const z=back+.117+(i+.5)*.216;
      timber(x,.558,z,.102,.724,.212,[wood,teak,wood,dark,teak][i%5]);
      if(s>0){
        timber(x,1.592,z,.047,1.233,.039,teak);
        for(const y of [1.124,2.072]){
          brace([x+s*.021,y,z-.108],[x+s*.021,y+.111,z],.026);
          brace([x+s*.021,y+.111,z],[x+s*.021,y,z+.108],.026);
        }
      }else timber(x,1.606,z,.086,1.335,.213,i===6?teak:wood);
      timber(x,2.44,z,.096,.248,.214,dark);
    }
    for(const y of [1.111,1.253,2.063,2.183])
      timber(x+s*.033,y,mid,.077,.036,1.814,wood);
    timber(x,.978,mid,.241,.069,2.102,wood);
    timber(x,1.46,mid,.142,2.518,.14,wood);
    for(const y of [1.06,2.207])timber(x,y,mid,.157,.128,.169,dark);
    // Two projecting cantilevers, keyed to the side uprights.
    for(const [h,z,w,b,d,f] of [
      [2.361,-.645,.237,.104,.693,wood],[2.442,-.476,.197,.082,1.007,teak],
      [2.54,-.368,.231,.124,1.244,dark],[2.647,-.484,.167,.112,1.236,teak]
    ])timber(x,h,z,w,b,d,f);
    brace([x,1.969,front],[x,2.496,.104],.097,wood);
    for(const y of [2.367,2.538])pin(x,y,y>2.5?.255:-.297,.055,old);
  }
  for(const x of [...posts,0]){
    timber(x,2.759,mid,.148,.166,2.424,wood);
    for(const s of sides){
      timber(x,3.027,mid+s*.353,.138,.465,.128,wood);
      brace([x,2.78,mid+1.106*s],[x,3.502,mid],.111,teak);
    }
    timber(x,3.245,mid,.167,.112,.874,dark);
    timber(x,3.453,mid,.143,.346,.149,teak);
  }
  timber(0,3.575,mid,4.104,.147,.175,dark);
  for(const z of [front,back]){
    timber(0,2.658,z,3.966,.191,.19,wood);
    timber(0,2.814,z,4.042,.124,.197,teak);
    timber(0,2.875,z,4.077,.046,.225,dark);
  }
  for(let i=0;i<15;i++){
    const x=(i-7)*.228;
    timber(x,1.363,back,.224,2.475,.106,[wood,dark,wood,teak,wood][i%5]);
    for(const y of [.407,2.271])pin(x,y,back-.102,.029,iron);
  }
  for(const y of [.102,.406,2.271])
    timber(0,y,back-.05,3.685,y<.2?.204:.123,.128,y<.2?dark:teak);
  for(const x of [-1.063,.223,1.096])
    timber(x,1.418,back-.059,.104,2.506,.174,wood);
  timber(0,2.553,-.102,3.952,.164,.206,wine);
  timber(0,2.47,-.113,3.814,.048,.172,old);
  timber(0,2.66,-.139,4.044,.092,.225,dark);
  for(const x of [-.723,.299]){
    timber(x,2.709,-.451,.16,.17,1.114,wood);
    brace([x,2.569,-.079],[x,2.892,.203],.152,wine);
    pin(x,2.726,.119,.068,old);
  }

  // A low double pitch of split shingles. Every butt overlaps the
  // course below it. The boarded underside follows the raised corners.
  const half=2.076,run=1.316;
  const roof=(x,q)=>2.954+.747*max(0,1-abs(q))**1.613
    +(.079+.127*q*q)*(x/half)**4;
  const ridge=[[-1,-.101],[1,-.101],[1,-.017],[.983,.008],[-.983,.008],[-1,-.017]];
  const roofBoard=[[-1,-.092],[1,-.092],[1,-.015],[.938,.004],[-.938,.004],[-1,-.015]];
  const shingle=[[-1,0],[1,0],[1,.025],[.903,.031],[.139,.035],[-.863,.03],[-1,.023]];
  const grains=[0x554539,0x524236,0x625043,0x655045,0x4c433b];
  for(let i=0;i<17;i++){
    const u=(i-8)*half*2/17;
    skin(wood,roofBoard.length,18,(j,a,k)=>{
      const [v,h]=roofBoard[k],x=u+v*(half/17-.0011),q=j/9-1;
      return [x,roof(x,q)+h,mid+q*run];
    });
    for(const s of sides){
      for(let j=0;j<6;j++){
        const w=half/17-.003,lip=.014*rand(),lift=.003*rand();
        skin([grains[Math.floor(rand()*5)],m.shingle],shingle.length,3,(l,a,k)=>{
          const [v,h]=shingle[k],x=u+v*w,t=s===1?l/3:1-l/3;
          const q=s*((j+t)/6-.036*(1-t)+(lip+.003*v)*t);
          return [x,roof(x,q)+h-.002+.035*t+lift,mid+run*q];
        });
      }
      const y=roof(u,s),z=mid+s*run;
      timber(u,y-.124,z-s*.193,.083,.086,.416,teak,0,s*.199);
      pin(u,y-.16,z+s*.012,.029,old);
    }
  }
  for(const s of sides){
    const z=mid+s*1.038;
    timber(0,2.887,z,4.031,.134,.133,dark);
    for(const x of [-1.797,-.98,0,.98,1.797])
      timber(x,2.921,z,.165,.129,.179,teak);
    // Closed, shaped bargeboard and swept eave fascia.
    skin(dark,ridge.length,26,(i,a,j)=>{
      const [w,h]=ridge[j],q=i/13-1;
      return [s*2.087+w*.048,roof(2.07,q)+h+.031,mid+q*run];
    });
    skin(teak,6,26,(i,a,j)=>{
      const [w,h]=ridge[j],x=(i/13-1)*2.104;
      return [x,roof(x,s)+h-.041,mid+s*(run-.096)-w*.037];
    });
    for(let i=0;i<9;i++){
      const dz=(i-4)*.231,y=roof(1.81,dz/run)-.087;
      timber(s*1.792,(y+2.768)*.5,mid+dz,.126,y-2.768,.23,i%2?teak:wood);
    }
  }
  for(let i=-6;i<=6;i++){
    const x=i*.316;
    const profile=[[-.135,-.027],[.135,-.027],[.133,.06],[.093,.138],[0,.167],[-.093,.138],[-.133,.06]];
    skin(i===-3?old:dark,profile.length,3,(j,a,k)=>{
      const u=x+(j/3-.5)*.315,[d,h]=profile[k];
      return [u,roof(u,0)+h,mid-d];
    });
  }

  // Layers of openwork rising from the projecting beam. The mortised
  // roots of the two larger scrolls also seat the ends of the carved neck.
  const waves=courtCasting(work,'gsCarveWave');
  const tracer=[[.33,.012,...gold]],rim=[[-.52,.012,...old],[.54,.008,...gold]];
  waves.pair([[.039,2.588,.017,.089,.092],[.485,2.701,.041,.147,.117],
    [.877,2.668,.072,.113,.121],[1.281,2.776,.047,.124,.143],
    [1.617,3.126,.029,.135,.117],[1.926,3.308,.017,.102,.107],
    [2.089,3.257,.024,.059,.059],[2.181,3.131,.047,.009,.012]],...jade,rim,5);
  waves.pair([[1.207,2.724,.103,.071,.091],[1.459,2.758,.143,.102,.116],
    [1.716,2.733,.109,.081,.099],[1.982,2.813,.071,.086,.091],
    [2.034,3.007,.093,.069,.061],[1.892,3.093,.106,.064,.071],
    [1.784,3.013,.11,.053,.069],[1.841,2.951,.134,.018,.036]],...red,tracer,5);
  waves.pair([[.469,2.685,.099,.057,.089],[.774,2.803,.143,.103,.102],
    [.997,3.119,.052,.109,.117],[1.229,3.221,.067,.088,.096],
    [1.384,3.121,.089,.077,.081],[1.321,2.989,.086,.052,.057],
    [1.224,3.017,.119,.022,.023]],...foam,tracer,5);
  for(const s of sides){
    const arch=s<0?.248:0;
    waves.leaf([[1.321,2.831,.109,.062,.059],[1.468,3.139,.107,.081,.083],
      [1.638,3.386+arch*.39,.051,.12,.105],[1.88,3.493+arch*.72,.033,.081,.089],
      [2.048,3.621+arch,-.027,.007,.013]].map(([u,...row])=>[u*s,...row]),...jade,tracer,5);
    waves.leaf([[1.495,3.105,.099,.061,.061],[1.607,3.363+arch*.48,.139,.047,.064],
      [1.728,3.402+arch*.59,.154,.02,.031]].map(([u,...row])=>[u*s,...row]),...red,[],4);
    for(const x of [.633,1.406,1.787]){
      timber(s*x,2.553,.014,.096,.197,.052,iron);
      pin(s*x,2.557,.041,.051,old);
    }
  }
  waves.finish(X,0,Z,yaw);

  // The head is set obliquely to the board. Stations run from the
  // socket at the back to the bill, with the mouth open at both sides.
  const chi=.618,c=cos(chi),s=sin(chi);
  const head=(u,y,v)=>[-.282+c*u-s*v,y,.063+s*u+c*v];
  function blank(f,sections,n){
    const steps=4*(sections.length-1);
    skin(f,n,steps,(j,a)=>{
      const row=min(sections.length-2,Math.floor(j/4)),t=j/4-row;
      const [u,h,w,b,lift]=sections[row].map((A,k)=>{
        const B=sections[row+1][k],dA=B-sections[max(0,row-1)][k],
          dB=sections[min(sections.length-1,row+2)][k]-A;
        return A+(B-A)*t*t*(3-2*t)+.5*t*(1-t)*(dA*(1-t)-dB*t);
      });
      const flutes=1+.009*cos(12*a+.061*j)+.004*cos(19*a-.217*j);
      return head(u,h+b*cos(a)*flutes+lift*sin(a)**2,w*sin(a)*flutes);
    });
  }
  blank(red,[[-1.137,2.911,.21,.211,0],[-1.048,3.126,.367,.376,.009],
    [-.837,3.304,.543,.501,.033],[-.562,3.41,.664,.608,.053],
    [-.24,3.492,.703,.614,.071],[.041,3.473,.689,.581,.083],
    [.293,3.458,.603,.45,.048],[.502,3.412,.467,.317,.057],
    [.734,3.351,.371,.21,.063],[1.028,3.346,.412,.197,.047],
    [1.279,3.381,.469,.246,.033],[1.492,3.455,.443,.288,.019],
    [1.667,3.498,.351,.22,.006],[1.75,3.48,.168,.126,.005],
    [1.767,3.471,.073,.061,.001]],88);
  blank(wine,[[-.979,2.846,.177,.118,.008],[-.797,2.913,.363,.236,.026],
    [-.423,2.951,.517,.362,.033],[.022,2.944,.549,.342,.047],
    [.319,2.874,.466,.249,.036],[.589,2.789,.379,.135,.041],
    [1.018,2.781,.343,.103,.051],[1.369,2.805,.366,.119,.022],
    [1.542,2.851,.317,.122,.007],[1.637,2.889,.143,.078,.003],
    [1.648,2.894,.093,.041,.002]],56);

  // A gouged spine carries its own highlight. Width and relief are
  // measured normal to the tangent, so the raised fillet stays seated
  // along the pointed tips and on the returns of the whiskers.
  function carve(f,stations,side=1,edge=null,div=4,n=12){
    const count=(stations.length-1)*div;
    const curve=new T.CatmullRomCurve3(stations.map(([x,y,d])=>new T.Vector3(x,y,d)));
    const rows=Array.from({length:count+1},(_,i)=>{
      const t=i/count,k=min(stations.length-2,Math.floor(i/div)),q=i/div-k;
      const o=curve.getPoint(t),axis=curve.getTangent(t);
      const u=new T.Vector3(-axis.y,axis.x,0).normalize(),v=axis.clone().cross(u);
      const depth=j=>stations[j][4]??stations[j][3];
      const w=stations[k][3]*(1-q)+stations[k+1][3]*q,b=depth(k)*(1-q)+depth(k+1)*q;
      return (a,wire)=>{
        const r=wire?min(.011,w*.218,b*.243):w*(1+.054*cos(a*4));
        const dx=r*cos(a),dz=wire?side*b+.81*r*sin(a):b*sin(a)*(1+.036*cos(a*4));
        const P=o.clone().addScaledVector(u,dx).addScaledVector(v,dz);
        return head(P.x,P.y,P.z);
      };
    });
    skin(f,n,count,(i,a)=>rows[i](a,false));
    if(edge)skin(edge,7,count,(i,a)=>rows[i](a,true));
  }
  function crown(f,path,edge=null,div=4,n=12){
    for(const hand of sides)carve(f,path.map(([u,y,d,...r])=>[u,y,d*hand,...r]),hand,edge,div,n);
  }
  // The painted eye is nested inside a tapered rebate, with a ceramic
  // white, dark pupil and a small shell stud set above the sight line.
  for(const hand of sides){
    function inset(f,profile,U,H,W,B,tilt,turn,n){
      skin(f,n,profile.length-1,(j,a)=>{
        const [r,d]=profile[j],x=r*cos(a),y=r*sin(a)*hand;
        return head(U+W*x,H+tilt*x+B*y*(1-.27*x*x),hand*(d-turn*x-.041*y*r));
      });
    }
    const eye=(f,profile)=>inset(f,profile,.105,3.611,.292,.219,-.063,.078,40);
    eye(wine,[[1.04,.428],[1.226,.579],[1.174,.659],[1.096,.697],[.872,.706],[.81,.673],[.777,.604]]);
    eye(gold,[[1.076,.657],[1.066,.706],[.993,.724],[.94,.714],[.928,.686]]);
    eye(bone,[[.751,.648],[.882,.682],[.818,.723],[.683,.762],[.454,.781],[.133,.789]]);
    const pupil=(f,profile)=>inset(f,profile,.164,3.607,.132,.138,-.008,.035,32);
    pupil(jade,[[.944,.721],[1,.766],[.887,.782],[.522,.795]]);
    pupil(old,[[.813,.772],[.827,.79],[.692,.8],[.563,.784]]);
    pupil(ink,[[.647,.778],[.612,.799],[.324,.812],[.102,.814]]);
    flake(...head(.202,3.656,hand*.804),.043,bone);
    const nostril=(f,profile)=>inset(f,profile,1.493,3.531,.157,.088,.054,.052,36);
    nostril(jade,[[1.152,.282],[1.36,.363],[1.245,.465],[.97,.491],[.877,.44]]);
    nostril(old,[[1.193,.437],[1.165,.481],[.918,.504],[.865,.455]]);
    nostril(ink,[[.825,.421],[.91,.481],[.783,.492],[.46,.481],[.232,.472]]);
  }

  // Gilt brows split above the temples. The ridges opposite each eye
  // taper into the raised hackles, beyond the back of the oak core.
  crown(jade,[[.552,3.564,.399,.034,.048],[.39,3.77,.571,.091,.102],
    [.063,3.895,.604,.131,.148],[-.29,3.97,.603,.108,.122],
    [-.595,4.092,.543,.083,.086],[-.776,4.316,.484,.009,.017]],gold,6,16);
  crown(foam,[[.469,3.611,.536,.024,.021],[.231,3.776,.666,.047,.061],
    [-.066,3.808,.697,.043,.058],[-.292,3.851,.709,.028,.052],
    [-.481,3.977,.662,.007,.011]],null,5);
  crown(old,[[.388,3.494,.563,.027,.039],[.224,3.356,.632,.058,.068],
    [-.027,3.319,.695,.056,.069],[-.31,3.398,.681,.043,.072],
    [-.584,3.583,.638,.009,.021]],gold,5);
  crown(jade,[[-.146,3.357,.612,.057,.086],[-.425,3.446,.626,.114,.118],
    [-.619,3.743,.639,.124,.131],[-.919,3.924,.627,.095,.099],
    [-1.269,3.941,.608,.064,.071],[-1.503,4.058,.603,.008,.013]],gold,5,14);
  crown(red,[[-.377,3.191,.567,.061,.091],[-.629,3.298,.622,.14,.13],
    [-.818,3.531,.649,.114,.089],[-1.127,3.704,.637,.137,.129],
    [-1.369,3.675,.612,.089,.092],[-1.642,3.722,.585,.011,.014]],old,5,14);
  crown(foam,[[-.481,3.142,.514,.067,.067],[-.743,3.099,.596,.093,.114],
    [-1.054,3.336,.649,.108,.094],[-1.302,3.472,.682,.066,.049],
    [-1.577,3.409,.69,.011,.017]],gold,5);
  crown(jade,[[.641,3.426,.33,.041,.049],[.489,3.297,.483,.068,.084],
    [.211,3.217,.566,.079,.086],[-.168,3.216,.594,.074,.095],
    [-.333,3.114,.606,.073,.097],[-.309,2.965,.593,.061,.073],
    [-.136,2.917,.561,.053,.066],[-.064,3.014,.547,.037,.053],
    [-.125,3.074,.566,.018,.034]],gold,5);
  // Forked antlers and their sockets.
  crown(old,[[-.26,3.886,.345,.148,.143],[-.274,4.126,.382,.119,.128],
    [-.445,4.348,.464,.089,.104],[-.786,4.493,.541,.067,.081],
    [-1.089,4.656,.594,.043,.05],[-1.254,4.869,.624,.006,.008]],gold,6,18);
  crown(old,[[-.702,4.447,.53,.066],[-.804,4.61,.493,.05],
    [-.836,4.778,.439,.009]],gold,5);
  crown(jade,[[-.086,3.928,.348,.081,.093],[-.192,4.043,.416,.097,.129],
    [-.481,4.081,.464,.083,.103],[-.732,4.188,.532,.007,.018]],gold,5);
  carve(jade,[[1.676,3.558,0,.06,.142],[1.508,3.717,0,.083,.221],
    [1.233,3.677,0,.093,.243],[.972,3.59,0,.081,.202],
    [.68,3.667,0,.147,.233],[.369,3.869,0,.156,.252],
    [.102,4.049,0,.116,.221],[-.092,4.226,0,.068,.119],
    [-.137,4.387,0,.008,.014]],1,null,5,20);
  carve(gold,[[1.714,3.557,.002,.025],[1.507,3.798,.002,.041],
    [1.27,3.777,.002,.039],[.928,3.684,.002,.034],
    [.543,3.918,.002,.051],[.203,4.146,.002,.036],[-.068,4.232,.002,.009]],1,null,5);

  // Both lips turn round the end of the jaw. Two tusks and an amber
  // pearl sit inside the opening, with a scarlet bolster below the pearl.
  crown(red,[[.096,2.994,.413,.085,.101],[.307,2.876,.398,.073,.092],
    [.632,2.832,.341,.073,.069],[.991,2.831,.321,.069,.076],
    [1.32,2.867,.341,.066,.081],[1.505,2.922,.304,.066,.076],
    [1.62,2.946,.118,.043,.063]],gold,5);
  crown(jade,[[.171,3.239,.443,.081,.099],[.477,3.192,.38,.081,.096],
    [.759,3.231,.323,.063,.078],[1.034,3.219,.346,.067,.088],
    [1.368,3.244,.386,.084,.085],[1.599,3.294,.284,.064,.071],
    [1.696,3.397,.144,.041,.067]],gold,5);
  crown(bone,[[.651,3.26,.237,.081],[.676,3.161,.245,.064],
    [.726,3.038,.222,.036],[.796,2.976,.184,.007]],null,5,16);
  crown(bone,[[1.507,3.276,.216,.054],[1.544,3.172,.208,.042],
    [1.587,3.083,.177,.008]],null,5);
  crown(bone,[[.913,2.848,.207,.061],[.919,2.962,.228,.039],
    [.948,3.041,.213,.008]],null,5);
  crown(old,[[1.513,3.31,.371,.043],[1.727,3.269,.487,.037],
    [1.977,3.279,.609,.029],[2.198,3.444,.711,.024],
    [2.242,3.654,.742,.018],[2.112,3.734,.775,.014],
    [1.992,3.691,.771,.009],[1.991,3.613,.759,.005]],gold,6,10);
  crown(jade,[[1.116,2.726,.073,.056,.091],[.884,2.689,.122,.061,.084],
    [.592,2.605,.163,.063,.076],[.263,2.638,.211,.041,.069],
    [.038,2.578,.279,.009,.018]],old,5);
  // Across the end grain the fillets are joined by transverse returns.
  // A small stepped saddle keeps the two whisker roots off the tusks.
  for(const [u,h,w,f] of [[1.63,2.947,.198,red],[1.744,3.364,.216,jade]]){
    const lip=(j,a,r,offset)=>{
      const t=j/12-1;
      return head(u-.099*t*t+r*cos(a)+offset,h+.021*cos(PI*t)+r*sin(a),w*t);
    };
    skin(f,16,24,(j,a)=>lip(j,a,.069-.023*(j/12-1)**2,0));
    skin(gold,8,24,(j,a)=>lip(j,a,.009,.067-.025*(j/12-1)**2));
  }
  crown(jade,[[1.477,3.279,.316,.049],[1.568,3.335,.365,.071],
    [1.681,3.294,.447,.041]],old,5);
  const ball=(u,y,v,w,h,d,f)=>work.put('orb',...at(...head(u,y,v)),w,h,d,...f,yaw-chi);
  ball(1.194,2.895,0,.285,.081,.283,red);
  ball(1.193,3.031,0,.289,.292,.289,[0xd9a35a,m.china]);
  for(const hand of sides){
    // Worn nail-heads and repair staples across the laminated cheek.
    for(let i=0;i<6;i++){
      const a=i/5;
      flake(...head(-.409-.467*a,3.521+.38*a,hand*(.725+.025*sin(PI*a)-.017*a)),.037,i===2?rust:gold);
    }
    for(let j=0;j<3;j++){
      const u=.748+.138*j;
      const ends=[head(u,3.411,hand*(.342+.018*j)),head(u+.039,3.492,hand*(.313+.022*j))];
      bar(...ends,.013,old);
    }
  }

  // A pierced blank still in the vise, beside a joiner's plane, two
  // gouges, a wooden mallet and the curls left by the last cut.
  function bench(u,d,w,l,h){
    const dx=w*.5-.117,dz=l*.5-.098;
    for(const a of sides){
      const x=u+dx*a,z=d+dz*a;
      for(const b of sides){
        const q=d+dz*b;
        timber(x,(h-.079)/2,q,.092,h-.079,.094,wood);
        timber(x,.036,q,.107,.072,.113,dark);
        timber(x,.223,q,.113,.071,.104,teak);
        pin(x,.221,q+.053,.023,iron);
      }
      timber(x,h-.137,d,.103,.119,l-.04,wood);
      timber(x,.218,d,.053,.077,l-.102,dark);
      timber(u,h-.148,z,w-.106,.113,.068,dark);
      timber(u,.224,z,w-.091,.077,.059,teak);
      brace([u+dx*a,.526,z],[u+a*(dx-.28),h-.136,z],.05);
    }
    for(let i=0;i<3;i++){
      const z=d+(i-1)*l/3;
      timber(u,h-.046,z,w,.092,l/3-.003,i===2?elm:teak);
      for(const a of sides)lay('pin',u+a*dx,h-.009,z,.02,.023,.02,...iron);
    }
  }
  bench(1.284,.111,1.404,.87,.836);
  bench(-1.178,-.651,1.273,.611,.972);
  for(const z of [-.172,-.04]){
    timber(1.211,.903,z,.808,.138,.071,wood);
    for(const x of [.888,1.541])pin(x,.92,z+.036,.031,old);
  }
  for(const x of [.879,1.528]){
    timber(x,.913,-.106,.054,.127,.267,dark);
    bar([x,.931,-.274],[x,.931,.056],.022,iron);
    flake(x,.931,.061,.071,old);
  }
  const blankRib=courtCasting(work,'gsCarveVise');
  blankRib.leaf([[.877,.887,-.104,.061,.052],[1.032,1.067,-.104,.103,.069],
    [1.183,1.217,-.104,.089,.073],[1.374,1.254,-.104,.067,.053],
    [1.479,1.126,-.104,.058,.063],[1.387,1.06,-.104,.044,.061],
    [1.317,1.119,-.104,.028,.045]],...elm,[],5);
  blankRib.leaf([[1.066,.902,-.104,.036,.053],[1.285,.989,-.104,.039,.049],
    [1.502,.93,-.104,.065,.044]],...elm,[],5);
  blankRib.finish(X,0,Z,yaw);
  timber(1.67,.875,.377,.351,.078,.099,wood);
  timber(1.67,.846,.377,.357,.019,.106,dark);
  timber(1.685,.949,.377,.022,.157,.088,iron,.442);
  timber(1.652,.929,.377,.038,.113,.069,teak,.442);
  bar([1.711,.925,.232],[1.711,.925,.522],.019,dark);
  for(const z of [.232,.522])flake(1.711,.925,z,.044,elm);
  timber(.869,.891,.187,.134,.109,.114,elm);
  bar([.872,.895,.183],[1.148,.854,.354],.022,wood);
  for(const z of [.346,.431]){
    bar([.697,.855,z],[.853,.855,z+.027],.021,z<.4?wood:teak);
    bar([.836,.854,z+.023],[.876,.854,z+.029],.022,old);
    const [x,y,d]=at(.917,.844,z+.036);
    work.put('rail',x,y,d,.128,.014,.025,p.ash,m.pewter,yaw-.17);
  }
  // The shavings are narrow helical chips with a rectangular cut face.
  for(let i=0;i<10;i++){
    const x=1.264+.173*rand(),z=.148+.06*rand()+.186*(i%2),r=.009+.012*rand();
    skin(i%3?elm:teak,4,19,(j,a)=>{
      const q=tau*1.728*j/19,b=r+.0018*cos(a+PI/4);
      return [x+.026*j/19-.004*sin(a+PI/4),.835+r+b*cos(q),z+b*sin(q)];
    });
  }

  // Removable trays, lids and thin copper bands share the same lathe.
  function boxSet(x,y,z,r,h,colour,lid){
    const rows=[[.743,0],[.899,.024],[.928,.115],[.911,.176],[.982,.244],
      [1,.309],[.997,.841],[.976,.956],[.916,1],[.841,.981],[.841,.387],[.728,.278]];
    turned(colour,x,y,z,rows.map(([w,v])=>[w*r,v*h]),24);
    for(const q of [.217,.803])
      lay('gsAxle',x,y+q*h,z,2.025*r,.011,2.025*r,...(q<.5?old:gold));
    if(lid){
      turned(colour,x,y+h,z,[[r,-.017],[r*1.06,-.009],[r*1.04,.018],[r*.814,.04],
        [r*.226,.048],[r*.209,.057]],24);
      lay('pole',x,y+h+.063,z,r*.351,.026,r*.351,...old);
      flake(x,y+h+.074,z,r*.237,gold);
    }else{
      lay('gsAxle',x,y+h*.632,z,r*1.73,.038,r*1.73,...wine);
      for(let i=0;i<4;i++){
        const shaft=[x+(i-1.6)*r*.611,y+h+.218+.06*rand(),z+.03*(i%2)];
        const tip=[shaft[0]+(i-1.5)*.021,shaft[1]+.055,shaft[2]];
        bar([x,y+h*.417,z],shaft,.008,teak);
        bar(shaft,tip,.01,old);
        bar(tip,[tip[0]+(i-1.5)*.012,tip[1]+.047,tip[2]],.012,i%2?wine:ink);
      }
    }
  }
  boxSet(-1.533,.972,-.591,.147,.219,jade,true);
  boxSet(-1.165,.972,-.526,.128,.127,red,true);
  boxSet(-.8,.972,-.664,.117,.17,dark,false);
  boxSet(1.773,.836,-.099,.129,.187,wine,false);
  for(const s of sides){
    const x=s*1.427;
    timber(x,1.202,-2.576,.084,2.404,.081,dark);
    for(const y of [.387,.996,1.584,2.173]){
      timber(x,y-.067,-2.478,.099,.085,.419,wood);
      brace([x,y-.281,-2.583],[x,y-.091,-2.277],.044,teak);
    }
  }
  for(const [i,y] of [.387,.996,1.584,2.173].entries()){
    timber(0,y-.029,-2.487,3.106,.058,.412,i%2?teak:wood);
    if(i===3){
      for(let j=0;j<4;j++)timber(-.396+.024*j,y+.041+j*.082,-2.451,1.79-.162*j,.082,.256,j%2?teak:elm);
      continue;
    }
    for(let j=0;j<5;j++){
      const x=-1.093+j*.545+.09*rand(),d=-2.466+.032*rand();
      if((j+2*i)%4===1){
        timber(x,y+.133,d,.417,.266,.316,wood);
        timber(x,y+.287,d,.429,.043,.33,dark);
        timber(x,y+.236,d+.166,.053,.111,.023,old);
        pin(x,y+.218,d+.177,.024,iron);
      }else boxSet(x,y,d,.121+.044*rand(),.138+.144*rand(),[jade,wine,dark,teak][(i+j)%4],true);
    }
  }
  // Tool rail inside the workshop. The wedge of each chisel descends
  // behind the keeper. A transverse pin stops the handle slipping down.
  for(const y of [1.385,1.736])timber(-1.482,y,-1.157,.517,.059,.11,wood);
  timber(-1.454,1.488,-1.104,.414,.429,.046,dark);
  for(let j=0;j<5;j++){
    const x=-1.612+j*.079;
    timber(x,1.431,-1.065,.024+.004*j,.246,.017,iron);
    lay('pole',x,1.617,-1.066,.041,.203+.021*(j%3),.041,...teak);
    lay('pole',x,1.533,-1.066,.05,.039,.05,...old);
  }
  timber(-1.454,1.496,-1.048,.441,.046,.039,teak);

  // The warm light is shielded by the bracket. A chiming shell hangs
  // at the far end, on the outside of the worktop.
  for(const [u,y,d,w,h,drop,tint] of [[1.741,2.102,.122,.315,.443,.209,0xc07d41],
    [-.63,2.116,-1.837,.259,.399,.44,0xd19c58]]){
    guishiLantern(work,...at(u,y,d),w,h,drop,tint);
    lay('pole',u,y-.652*h,d,.205*w,.035,.205*w,p.red,m.cord);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      for(const hand of sides){
        const point=(r,dy)=>[u+sin(a)*w*r,y+hand*h*dy,d+cos(a)*w*r];
        bar(point(.486,0),point(.452,.309),.0042,old);
        bar(point(.452,.309),point(.366,.479),.0042,old);
      }
    }
  }
  timber(-.63,2.733,-1.832,.101,.108,2.296,wood);
  const bell=-1.818;
  timber(bell,2.44,-.022,.075,.069,.479,iron);
  pin(bell,2.438,.214,.038,old);
  lay('gsLoop',bell,2.374,.154,.106,.157,.164,...old);
  bar([bell,2.422,.154],[bell,2.217,.154],.012,iron);
  turned(old,bell,2.027,.154,[[.021,.17],[.051,.15],[.066,.12],[.074,.068],
    [.092,.025],[.123,.001],[.132,0],[.143,.007],[.137,.022],[.111,.036],
    [.092,.081],[.087,.135],[.079,.163],[.051,.191],[.032,.195],[.025,.217],
    [.012,.222]],36);
  bar([bell,2.198,.154],[bell,2.046,.154],.009,iron);
  flake(bell,2.046,.154,.081,iron);
  bar([bell,2.041,.154],[bell,1.862,.154],.01,wine);
  lay('silkKnot',bell,1.883,.154,.081,.224,.081,...red);
  lay('silkThreads',bell,1.883,.154,.081,.224,.081,p.red,m.cord);
  for(const [name,{f,xyz,uv,faces}] of groups){
    geo[name]=work.surfaceGeometry(xyz,uv,faces);
    lay(name,0,0,0,1,1,1,...f);
  }
}
