// The small watch rooms, light pavilion and two shop kiosks all have
// four raking ridges meeting at a single cap. The ridges run diagonally
// while the roll tiles above each bay run parallel to the rafters.
function changlePavilionRoofs(work){
  const {put,beam,brass,wood,stone}=work;
  const {PI,cos,abs}=Math;
  const n=18,slope=(u,v)=>1-v*(1.626-.626*v)+.196*abs(u)**5;
  const tile=0x1b3240,amber=0xae7442,shade=0x281e27,red=0x6d2b2b;
  work.patch('changlePavilionTiles',n*4,9,(u,t)=>{
    const s=u*2-1,v=abs(s)+(1-abs(s))*t;
    const roll=.015*(1+cos(n*2*PI*u));
    return [.5*s,slope(s,v)+roll,.5*v,u,1-v];
  });
  const {frame}=breweryStock(work);
  return function peak(x,h,z,w,lift,d,cap=0,detail=true){
    const factor=Math.min(1.26,Math.min(w,d)*.29);
    for(let i=0;i<4;i++){
      const a=i*PI/2,dx=i%2?d:w,dz=i%2?w:d;
      const at=frame(x,z,a);
      const arc=(u,t,b=0)=>at(.5*dx*u,h+lift*slope(u,t)+b,.5*dz*t);
      put('changlePavilionTiles',x,h,z,dx,lift,dz,tile,3,a);
      const strip=(line,k,width,c,m=wood,draw=work)=>{
        for(let j=0;j<k;j++)draw.beam(...line(j/k),...line((j+1)/k),width*factor,c,m);
      };
      strip(t=>arc(2*t-1,1,-.055*factor),10,.107,shade);
      strip(t=>arc(2*t-1,.995,-.116*factor),10,.035,amber,brass);
      // A ridge stands proud of both slopes, with a small upward
      // return at the corner and a copper shoe beneath the tip.
      strip(t=>arc(t,t,.041*factor),9,.107,tile,stone);
      strip(t=>arc(t,t,.109*factor),9,.031,amber,brass);
      const end=arc(1,1,.098*factor);
      const head=at(.5*dx+.062*factor,end[1]+.134*factor,.5*dz+.061*factor);
      beam(...end,...head,.069*factor,tile,stone);
      put('bead',...head,.054*factor,.071*factor,.056*factor,amber,brass);
      if(!detail)continue;
      work.near(x,z,draft=>{
        strip(t=>arc((2*t-1)*.795,.801,-.094*factor),8,.084,red,wood,draft);
        const width=dx/n;
        for(let j=0;j<n;j++){
          const u=(j+.5)*2/n-1;
          const inner=Math.max(abs(u),.524);
          draft.beam(...arc(u,inner,-.073*factor),...arc(u,.974,-.074*factor),width*.364,red,wood);
          const end=arc(j*2/n-1,1);
          const cap=at(dx*(j/n-.5),end[1],.5*dz+.021*factor);
          draft.put('tileCap',...cap,width*.852,width*.821,width*.796,tile,stone,a,0,1.235);
          draft.put('bead',...at(dx*(j/n-.5),end[1]-.012*factor,.5*dz+.017*factor+.402*width),
            width*.349,width*.341,width*.096,amber,brass,a);
        }
      });
    }
    if(cap){
      put('socket',x,h+lift+.067*factor,z,.321*factor,.196*factor,.321*factor,shade,brass);
      put('collar',x,h+lift+.132*factor,z,.313*factor,.093*factor,.313*factor,amber,brass);
      put('finial',x,h+lift+.138*factor+.5*cap,z,.54*cap,cap,.54*cap,amber,brass);
    }
    return h+lift+.039*factor;
  };
}

// Two open counters face the bend and the crossing. The food stall has
// a serving return. The instrument kiosk has a pierced transom above it.
function changleKiosks(work,peak){
  const {box,put,beam,sides,wood,brass,stone}=work;
  const {PI}=Math;
  const {frame}=breweryStock(work);
  const oxblood=0x733229,amber=0xba8141,patina=0x224347,shade=0x3c2229,reed=0x895331;
  const kitchen=[65.047,85.819],flowers=[75.153,85.343];
  for(const food of [true,false]){
    const [x,z]=food?kitchen:flowers;
    const w=food?2.926:2.14,d=food?1.929:1.589,h=food?3.06:4.083;
    const lift=food?.735:.592;
    const over=food?.402:.356;
    const crown=peak(x,h,z,w+2*over,lift,d+2*over);
    if(food)changleFoodSign(work,x,crown,z,d*.5,over);
    else changleStreetSign(work,x,crown,z);
    box(x,.077,z,w+.341,.154,d+.329,0x534450,stone);
    box(x,.173,z,w+.316,.081,d+.311,reed,wood);
    box(x,h-.134,z,w+.154,.172,d+.156,shade,wood);
    for(const q of sides)for(const s of sides){
      const X=x+.5*q*w,Z=z+.5*s*d;
      put('shaft',X,h*.499,Z,.126,h*.964,.126,oxblood,wood);
      put('socket',X,.326,Z,.234,.244,.234,patina,brass);
      for(const y of [.454,.977,h-.532,h-.327])put('collar',X,y,Z,.162,.057,.162,amber,brass);
      beam(X,h-.72,Z,X+.29*q,h-.102,Z+.29*s,.081,shade,wood);
      put('ember',X,h-.31,Z,.198,.163,.218,amber,brass);
      box(X,h-.191,Z,.359,.155,.386,patina,wood);
    }
    for(let i=0;i<4;i++){
      const a=i*.5*PI,L=i%2?d:w,r=(i%2?w:d)*.5;
      const at=frame(x,z,a),open=i===0||i===3;
      const bar=(u,Y,v,W,H,D,c,m=wood)=>box(...at(u,Y,r+v),W,H,D,c,m,a);
      for(const [Y,b,H,D,c] of [[.291,0,.144,.14,patina],[.415,.037,.031,.121,amber],
        [.923,0,.114,.157,oxblood],[h-.413,.03,.224,.15,patina],[h-.281,.054,.062,.204,amber],
        [h-.213,.084,.091,.253,oxblood],[h-.098,.162,.151,.356,shade]]){
        bar(0,Y,b,L+.22,H,D,c,c===amber?brass:wood);
      }
      for(const s of sides){
        const u=s*(L*.5-.031);
        beam(...at(u,h-.838,r),...at(u-s*.49,h-.441,r),.086,oxblood,wood);
        bar(u,h-.302,.143,.163,.13,.558,shade);
        bar(u,h-.196,.198,.277,.072,.535,amber,brass);
        bar(u,h-.121,.233,.224,.097,.474,patina);
      }
      // The east end opens at the return, with a short access gate.
      const back=i===2;
      const pass=i===1;
      const length=pass?L*.636:L;
      const mid=pass?L*.182:0;
      bar(mid,.627,-.021,length,.689,.119,shade);
      const count=food&&i%2===0?4:3;
      for(let j=0;j<count;j++){
        const u=mid+((j+.5)/count-.5)*length;
        const step=length/count;
        bar(u,.659,.051,step-.078,.457,.049,food?patina:oxblood);
        bar(u,.649,.067,step-.137,.383,.041,food?0x2d4d48:shade);
        put('filet',...at(u,.649,r+.093),.121,.121,.022,amber,brass,a,PI*.25);
        if(!open)continue;
        bar(u,h-.422,.118,step-.073,.124,.058,shade);
        put('filet',...at(u,h-.419,r+.149),.081,.081,.023,amber,brass,a,PI/4);
      }
      if(back){
        bar(0,(h-.33)*.5,0,L-.098,h-.739,.105,shade);
        for(let k=0;k<4;k++){
          const u=((k+.5)/4-.5)*L;
          bar(u,h-.942,0,L*.237,.827,.141,k%2?0xffc378:0xc47942,2);
          for(const side of sides)bar(u,h-.872,.086*side,.037,.911,.052,oxblood);
        }
        for(const Y of [h-1.394,h-.97,h-.519])bar(0,Y,0,L,.057,.205,oxblood);
        bar(0,1.063,-.241,L,.11,.481,reed);
      }else if(pass){
        bar(.317,h-.943,0,L*.561,.977,.106,reed,66);
        for(const s of sides)bar(.317,h-.988+s*.491,.052,L*.617,.098,.132,oxblood);
      }else{
        const span=food&&i===0?3:2;
        for(let j=0;j<span;j++){
          const u=L*((j+.5)/span-.5);
          // Separately hung folds leave a view through to the shelves.
          if(food){
            put('wineCurtain',...at(u,h-.551,r+.071),L/span-.033,
              .465+.045*((i+j)%3),.551,i===3?0x334e4e:0x235054,10,a);
          }else{
            bar(u,h-.888,.071,L/span-.048,.654,.114,shade);
            bar(u,h-.891,.131,L/span-.102,.413,.033,j?0xe48031:0x9e5633,2);
            bar(u,h-.647,.155,L/span,.062,.095,amber,brass);
            for(const q of [-1,0,1])
              bar(u+q*L/span*.286,h-.896,.184,.042,.465,.093,oxblood);
            bar(u+(j?.463:-.463)*L/span,h-1.616,.075,.053,2.003,.066,patina);
            for(const q of [-1,0,1])
              bar(u+q*L/span*.274,h-.886,.158,.023,.416,.033,patina);
          }
        }
        bar(0,h-.534,.075,L,.049,.101,amber,brass);
      }
    }
    // Tangible shelf, raised serving edge and a square return under the
    // left opening. Side skirts stop just short of the two front posts.
    const front=z+d*.5;
    box(x,1.004,front-.143,w-.132,.106,.704,reed,food?110:wood);
    box(x,.965,front+.196,w-.119,.058,.041,amber,brass);
    box(x-w*.5+.113,1.004,z-.261,.626,.106,d-.538,reed,wood);
    box(x-w*.5-.189,.986,z-.262,.052,.034,d-.543,amber,brass);
    for(const q of sides){
      const X=x+q*(w*.5-.341);
      beam(X,.741,front+.017,X,.981,front+.154,.056,oxblood,wood);
      box(X,h-.198,front+.214,.112,.105,.519,shade,wood);
      changleLamp(work,X,h-.837,front+.349,.252,.442,0xffbd64,h-.195);
      put('wineTassel',X,h-1.102,front+.349,.073,.236,.078,0x9c302b,42);
    }
    changleLamp(work,x-w*.5-.301,h-.858,z-.431,.331,.524,0xffd382,h-.136);
    if(food)changleWontonCounter(work,x,z,front);
    else{
      const rack=frame(x,front-.177,PI/2);
      work.near(x,z,draft=>{
        for(const s of sides){
          draft.put('filet',...rack(0,1.439,.687*s),.081,.767,.104,shade,wood);
          draft.put('filet',...rack(0,1.092,.687*s),.139,.07,.261,patina,wood);
          draft.put('finial',...rack(0,1.891,.687*s),.083,.137,.083,amber,brass);
          draft.put('collar',...rack(0,1.764,.687*s),.149,.054,.149,amber,brass);
        }
        draft.put('shaft',x,1.805,front-.177,.066,1.559,.066,amber,brass,0,PI/2);
        for(let j=-2;j<=2;j++){
          const X=x+.247*j,S=.18+.017*j;
          draft.put('lip',X,1.752,front-.177,.082,.132,.226,amber,brass,PI/2);
          draft.put('changleChime',X,1.708,front-.177,S,S*1.61,S,amber,brass);
          draft.put('bead',X,1.702-S*1.61,front-.177,.044,.054,.044,amber,brass);
        }
        draft.put('filet',x,1.107,front-.166,1.365,.091,.337,shade,wood);
        draft.put('filet',x,1.151,front-.166,1.37,.016,.328,0x72312d,9);
        const mallet=(u,y)=>[x+u,y,front-.171+u*.122];
        draft.beam(...mallet(-.498,1.182),...mallet(.442,1.189),.032,reed,wood);
        draft.put('bead',...mallet(.446,1.205),.101,.087,.083,patina,brass);
        draft.put('wineCurtain',x-w*.5+.16,h-.531,z,.826,1.903,.576,patina,10,-PI/2);
        for(let k=-1;k<2;k++){
          draft.put(k?'wineJar':'wineFlask',x+k*.456,1.118,z-d*.5+.241,.422,
            k?.47:.654,.422,k?0x27554e:0xb59162,k?26:25);
        }
      });
    }
  }
}


// Draw the footprints in the unused name strip of the lettering atlas.
// All offsets below are measured on the counter, from the centre of its
// top, and are reused when the dishes and rolling board are placed.
const changleDishes={
  crock:[-1.239,-.015],steamer:[.974,-.015],board:[.191,.016],
  bowls:[[-.442,.016],[-.87,.016]],
  dumplings:Array.from({length:10},(_,j)=>[
    (j%5-2)*.143+.006*Math.sin(11*j),j<5?-.138:-.005+Math.sin(j*13)*.007,
    .47*Math.sin(j*2.461)+.135*(j%3-1)])
};

function changleServingShadows(g){
  const {crock,steamer,board,bowls,dumplings}=changleDishes;
  g.save();
  g.fillStyle='#000';g.fillRect(0,0,1024,288);
  function contact([x,z],r,d=r,hard=.223){
    g.save();
    g.translate(x,z);g.scale(r,d);
    const stain=g.createRadialGradient(0,0,0,0,0,1);
    stain.addColorStop(0,'#fff');stain.addColorStop(hard,'#ffffffc1');
    stain.addColorStop((hard+1)/2,'#ffffff4e');stain.addColorStop(1,'#ffffff00');
    g.fillStyle=stain;g.fillRect(-1,-1,2,2);
    g.restore();
  }
  // The image contains a broad shelf on the left and a close-up of the
  // flour board on the right. Leave a gutter for anisotropic filtering.
  g.translate(311,144);g.scale(197,197);
  for(const bowl of bowls)contact(bowl,.208,.184,.322);
  contact(crock,.17,.166,.501);contact(steamer,.37,.375,.733);
  for(const s of [-1,1]){
    for(let j=0;j<10;j++)
      contact([board[0]+.087*(j-4.5),board[1]+s*.223],.163,.103,.39);
    for(let j=0;j<6;j++)
      contact([board[0]+s*.388,board[1]+.082*(j-2.5)],.112,.166,.305);
  }
  g.setTransform(401,0,0,401,816,144);
  for(const [x,z] of dumplings)contact([x,z-.012],.099,.077,.39);
  for(let j=-7;j<=7;j++)contact([j*.039,.16],.054,.051,.3);
  g.restore();
}

// A folded wrapper is pinched at both ends, with extra bulk on one
// side of the centre seam. Use the same mould on the board and in broth.
function changleWontonCounter(work,x,z,front){
  const {PI,sin,cos}=Math;
  const top=1.057,bronze=0xbd8343,ink=0x332028,jade=0x24504c;
  const grain=0xc1894b,burnt=0x713724,celadon=0xc2cdaf;
  // Sweep a filled strip around a U and pinch its tips together at the
  // front. The two folded skins rise to a ragged ridge at the back.
  work.patch('changleWonton',20,28,(u,t)=>{
    const b=2*t-1,p=sin(PI*t),a=b*3.239,r=2*PI*u;
    const seam=Math.pow(.5+.5*cos(r),16);
    const lift=(.136+.059*sin(6*a)*p+.066*cos(2.28*a))*(.513+.487*p);
    const taper=Math.min(1,6*p);
    const bulge=(.036+.148*p**1.91)*taper;
    const fold=(.031+.013*sin(17*a))*seam;
    const size=bulge*(1+.062*sin(3*r+7*a));
    const radial=size*sin(r)+taper*(fold+.049*seam*cos(11*a));
    const y=.041+.102*b*b+bulge*(1.024+cos(r))+.043*cos(2*a)*cos(r)*taper+lift*seam*taper;
    const X=(.326+radial)*sin(a);
    const Z=-(.214+radial)*cos(a)+.031*b-.026;
    return [X,Math.max(.009,y),Z,u,t];
  });
  work.patch('changleScallion',10,4,(u,t)=>{
    const [r,h]=[[.47,-.5],[.5,.5],[.283,.5],[.272,-.5],[.47,-.5]][Math.round(t*4)];
    return [r*cos(2*PI*u),h+.266*sin(2*PI*u),r*sin(2*PI*u),u,t];
  },false);
  work.near(x,z,d=>{
    const {put,box,beam,brass,wood,sides}=d;
    const disc=(X,Y,Z,w,c,k)=>put('petalDisc',X,Y,Z,w,w,1,c,k,0,0,-PI/2);
    const potX=x-1.353,potZ=z+.094,U=front-.143;
    const {crock,steamer,board,bowls,dumplings}=changleDishes;
    // The fired clay stove, brazier opening and open hammered cauldron
    // sit in the return counter. A ladle rests across the bronze rim.
    put('shaft',potX,1.141,potZ,.551,.168,.551,0x4c2d28,wood);
    put('collar',potX,1.087,potZ,.604,.069,.604,burnt,brass);
    put('filet',potX-.27,1.153,potZ,.043,.099,.227,ink,wood);
    put('filet',potX-.295,1.157,potZ,.016,.051,.144,0xff8933,1);
    for(const s of [-1,0,1])
      box(potX-.307,1.153,potZ+s*.058,.011,.073,.012,ink,brass);
    put('wineCup',potX,1.173,potZ,.755,.665,.755,0x926343,brass);
    put('milled',potX,1.538,potZ,.755,.755,.738,bronze,brass,0,0,PI/2);
    disc(potX,1.477,potZ,.668,0xbf7026,108);
    for(const s of sides){
      put('lip',potX,1.49,potZ+.364*s,.197,.164,.999,0x553e33,brass);
      box(potX,1.481,potZ+.312*s,.122,.061,.19,bronze,brass);
    }
    put('wineCup',potX+.125,1.449,potZ-.046,.15,.192,.15,bronze,brass);
    beam(potX+.146,1.539,potZ-.028,potX+.511,1.758,potZ+.303,.029,bronze,brass);
    beam(potX+.465,1.731,potZ+.264,potX+.686,1.862,potZ+.462,.044,ink,wood);
    const fresh=(X,Y,Z,w,rot)=>{
      put('changleWonton',X,Y,Z,w,w*(.784+.063*cos(rot*6)),w,0xf5d699,107,rot);
    };
    const soup=(X,Y,Z,w,n)=>{
      for(let i=0;i<n;i++){
        const a=2*PI*i/n,r=w*(.237+.037*sin(19*i));
        fresh(X+cos(a)*r,Y-.014,Z+sin(a)*r,w*(n>4?.206:.329),a+1.47);
      }
      for(let i=0;i<17;i++){
        const a=2.471*i,r=w*(.023+.019*i);
        const C=i%3===1?0x244724:0x66a549;
        const D=.012+.003*cos(i*56);
        put('changleScallion',X+cos(a)*r,Y+.004,Z+sin(a)*r,D,.011,D,C,107,a,.332+.141*sin(i));
      }
    };
    soup(potX,1.477,potZ,.63,6);
    // Steam baskets are built up in thin overlapping slats with a
    // woven cover. The bundles below are visible through the side hatch.
    const X=x+steamer[0],V=U+steamer[1];
    for(let i=0;i<3;i++){
      const y=top+i*.149;
      put('shaft',X,y+.079,V,.517,.158,.517,grain,109,i*.371);
      for(const h of [.027,.137])put('collar',X,y+h,V,.536,.033,.536,0xa05e28,wood);
      for(let k=0;k<4;k++){
        const t=k*PI*.5+i*.564;
        box(X+.26*sin(t),y+.079,V+.26*cos(t),.054,.081,.007,0x80512b,wood,t);
      }
    }
    const cover=top+.455;
    disc(X,cover,V,.476,0xcc9a51,109);
    for(let i=-5;i<=5;i++){
      const w=.458*Math.sqrt(1-(i*.166)**2);
      for(const j of [0,1]){
        const [u,v]=j?[.036*i,0]:[0,.036*i];
        box(X+u,cover+.004+j*.004,V+v,w,.011,.029,j?0xbc8141:0x95512a,wood,j*PI/2);
      }
    }
    put('lip',X,cover+.022,V,.161,.101,.934,burnt,wood);
    put('milled',X,cover+.019,V,.489,.489,.64,0x875225,wood,0,0,PI*.5);
    // A sliding board, two rows of uncooked wontons and a rolling pin.
    const A=x+board[0],B=U+board[1];
    put('filet',A,top+.029,B,.831,.059,.526,0xb5834a,111);
    for(const [u,v,turn] of dumplings)
      fresh(A+u,top+.055,B+v,.126,turn);
    put('shaft',A,top+.089,B+.16,.059,.562,.059,grain,wood,0,PI*.5);
    put('shaft',A,top+.089,B+.16,.022,.769,.022,burnt,wood,0,PI*.5);
    for(const [i,[u,v]] of bowls.entries()){
      const C=x+u,V=U+v;
      put('wineCup',C,top,V,.327,.334,.327,i?0x568f85:celadon,15);
      put('milled',C,top+.184,V,.323,.323,.161,i?0xabac7e:jade,brass,0,0,PI/2);
      disc(C,top+.154,V,.289,0xe2943b,108);
      soup(C,top+.154,V,.286,3);
      for(const s of sides){
        const t=.015*s;
        beam(C-.214,top+.19,V-.096+t,C+.195,top+.19,V+.011+t,.012,burnt,wood);
      }
    }
    put('shaft',x+crock[0],top+.158,U+crock[1],.17,.316,.17,jade,15);
    put('collar',x+crock[0],top+.298,U+crock[1],.187,.033,.187,bronze,brass);
    for(let j=-4;j<=4;j++){
      beam(x+crock[0]+.004*j,top+.267,U+crock[1]+.008*j,
        x+crock[0]+.022*j,top+.62+.025*cos(j*477),U+crock[1]+.061*cos(j*33),.016,grain,wood);
    }
    // Back rail with nested dishes, chopstick sleeves and condiment jars.
    for(let k=-3;k<=3;k++){
      const X=x+k*.39,Z=z-.713;
      if(k<0)put(k===-2?'wineFlask':'wineJar',X,1.118,Z,.33,k===-2?.641:.373,.33,
        k%2?0x4e7270:0xd7caa4,k%2?26:25);
      else for(let i=0;i<3+k%2;i++)
        put('wineCup',X,1.118+i*.059,Z,.268,.23,.268,celadon,15);
    }
  });
}
