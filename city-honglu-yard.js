// A separate street-side exercise yard. Only the street frontage is
// known from the paintings. The position east of the hall is inferred.
function buildHongluYard(work,{courtRoof,galleryEdge,screenBay}){
  const {sin,cos,PI,abs,hypot}=Math,turn=PI/2;
  const {sides,box,put,beam,wood,brass,stone,rock,slate,red,timber,wine}=work;
  const {frame,lamp,bracket}=breweryStock(work);
  const x=-170.43,z=182.083,deck=.552,oak=0x623423,elm=0x834731,gold=0xe6aa58,
    brassEdge=0xb97642,sea=0x25554b,pine=0x1c625b,grey=0x7c655c,walnut=0x46262a,lacquer=0x782e26;
  const rand=work.random(91713);

  // Four stone piers surround the raised central table. They share
  // hardware with the narrower posts but each has an independent cap.
  function post(X,Z,height,width,stoneTop){
    const base=1.127,H=height-base,crown=height-.396,w=width;
    const tint=stoneTop?rock:rand()<.5?elm:oak;
    put('filet',X,base+(H-.392)*.5,Z,w*.942,H-.392,w*.942,tint,stoneTop?stone:wood);
    put('filet',X,base+.174,Z,w+.136,.348,w+.136,slate,stone);
    put('filet',X,crown,Z,w+.066,.518,w+.066,stoneTop?slate:wine,stoneTop?stone:wood);
    put('filet',X,height-.088,Z,w+.138,.176,w+.138,stoneTop?0x897668:0x8e4e30,stoneTop?stone:30);
    work.near(X,Z,d=>{
      const {put}=d;
      // Caps have bronze keys over end grain and a dark reveal along
      // the edges. Stone slabs have a chased medallion in the centre.
      const r=w*.399;
      for(const s of sides){
        put('filet',X+s*r,height+.001,Z,.022,.014,w*.821,brassEdge,brass);
        put('filet',X,height+.001,Z+s*r,w*.783,.014,.022,brassEdge,brass);
        for(const q of sides){
          put('bead',X+s*r,height+.009,Z+q*r,.067,.021,.067,oak,brass);
          put('tablet',X+.471*w*s,crown,Z+.471*w*q,.151,.406,.15,sea,brass,PI/4);
        }
      }
      if(stoneTop){
        put('petalDisc',X,height+.004,Z,w*.783,w*.783,1,0x795043,7,0,0,-turn);
        put('milled',X,height+.008,Z,w*.823,w*.823,.748,brassEdge,brass,0,0,-turn);
      }
      for(const [y,h,col] of [[base+.39,.093,sea],[crown-.103,.118,brassEdge],[height-.22,.064,gold]])
        put('filet',X,y,Z,w+.087,h,w+.087,col,brass);
      for(const i of [0,1,2,3]){
        const a=i*turn,p=frame(X,Z,a);
        const H=Math.max(.34,crown-base-.933);
        put('tablet',...p(0,base+.536+H/2,w*.472),w*.633,H,.053,stoneTop?grey:timber,stoneTop?stone:wood,a);
        for(const t of sides)
          put('bead',...p(.334*w*t,crown-.102,w*.5+.049),.078,.079,.134,brassEdge,brass,a);
        if(w>1){
          put('tablet',...p(0,crown-.671,w*.489),.419,.419,.087,brassEdge,brass,a,PI/4);
          put('petalDisc',...p(0,crown-.671,w*.491+.052),.365,.365,1,pine,7,a);
        }
      }
    });
  }
  function terraces(){
    work.level(-171,.025,178.21,38.606,deck-.025,73.977,grey,16);
    const course=(y,w,h,c,m)=>put('octBase',x,y,z,w,h,w,c,m);
    course(.649,24.85,.193,slate,stone);
    course(.782,24.411,.073,brassEdge,brass);
    course(.901,24.126,.165,oak,wood);
    course(1.051,23.535,.152,0x8c5944,30);
    post(x,z,9.284,2.63,false);
    // The larger platforms sit in staggered openings instead of
    // sharing rows with the small square blocks.
    for(let j=0;j<4;j++){
      const a=j*turn+PI*.218;
      post(x+6.44*sin(a),z+6.44*cos(a),[6.857,7.718,7.34,6.165][j],1.977,true);
    }
    for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
      const u=2.029*i+.465*(j%2),v=1.997*j;
      const r=hypot(u,v);
      if(r>9.806||r<2.266||abs(abs(u)-4.082)<1.987&&abs(abs(v)-4.964)<1.719)continue;
      // A clear strip around the judging dais and the caps of all
      // four broad platforms, including the rotated pair.
      if(hypot(x+u+181.602,z+v-175.402)<4.524||
         abs(abs(u)-4.98)<1.733&&abs(abs(v)-4.076)<1.729)continue;
      const high=1.201+6.651*(1-r/10)+1.871*rand();
      post(x+u,z+v,Math.max(2.628,high),.773+.282*rand(),false);
    }
    work.near(x,z,d=>{
      for(let j=0;j<8;j++){
        const a=j*PI/4,p=frame(x,z,a);
        d.put('filet',...p(0,1.121,10.513),8.691,.029,.146,sea,brass,a);
        d.put('filet',...p(0,1.122,10.733),8.872,.028,.052,gold,brass,a);
        for(const t of sides){
          d.put('tablet',...p(t*4.04,1.139,10.527),.326,.033,.326,brassEdge,brass,a+PI/4);
          d.put('filet',...p(t*3.713,1.136,10.527),.196,.023,.196,gold,brass,a+PI/4);
        }
      }
      d.put('petalDisc',x,9.294,z,1.839,1.839,1,sea,7,0,0,-turn);
      d.put('milled',x,9.298,z,1.91,1.91,1.616,gold,brass,0,0,-turn);
    });
  }

  // The west grandstand has two open tiers, and a round projecting
  // judging platform on the level of the lower access gallery.
  function west(){
    const X=-186.683,Z=175.175,a=turn;
    box(X,.881,Z,7.472,1.724,51.963,slate,stone);
    box(X-1.12,8.457,Z,4.692,14.996,51.354,wine,wood);
    const heights=[1.777,6.373,11.301,16.246];
    const stride=5.676;
    for(let k=0;k<3;k++){
      const y=heights[k],h=heights[k+1]-y;
      box(X,y-.269,Z,7.469,.538,51.757,oak,wood);
      box(X+2.428,y-.147,Z,3.196,.274,51.614,sea,wood);
      if(k>0)galleryEdge(X+3.937,Z,y,a,51.122,14);
      else for(const [b,w] of [[160.186,20.74],[191.758,17.402]])galleryEdge(X+3.934,b,y,a,w,6);
      for(let j=0;j<=9;j++){
        const V=Z+(j-4.5)*stride;
        put('shaft',X+3.716,y+h*.5,V,.454,h,.454,red,wood);
        put('socket',X+3.716,y+.237,V,.742,.494,.742,rock,stone);
        if(j<9){
          screenBay(X+1.226,V+stride*.5,a,y+h*.46,4.361,2.73,(k+j)%3!==1);
          screenBay(X-3.481,V+stride*.5,-a,y+h*.481,4.311,2.814,(k+j)%4===1);
        }
        work.near(X,V,d=>{
          const U=X+3.716;
          bracket(d,U,y+h-.461,V,a,1.159);
          for(const offset of [.561,h-.92])d.put('collar',U,y+offset,V,.586,.129,.586,brassEdge,brass);
          if(j!==9){
            const v=V+stride*.5;
            d.put('brocade',U+.262,y+h-.397,v,5.383,.384,1,k===0?wine:sea,11,a);
            if((k+j)%3===1){
              d.box(U-.442,y+h-.548,v,.044,.873,.043,brassEdge,brass);
              lamp(d,U-.442,y+h-1.347,v,.437,0xffcd85);
            }
          }
        });
      }
    }
    courtRoof(X,Z,16.262,54.691,3.689,10.392,a);
    for(const s of sides){
      const V=Z+17.039*s;
      box(X,16.855,V,8.428,7.462,8.639,red,wood);
      courtRoof(X,V,20.586,11.836,2.698,10.918);
      for(const q of sides){
        screenBay(X+q*4.217,V,q*turn,18.867,6.961,2.628,q===s);
        put('filet',X+4.381,10.098,V+q*3.793,.711,19.132,.661,red,wood);
      }
      galleryEdge(X+4.631,V,17.398,turn,8.258,3);
      box(X+4.284,17.241,V,1.456,.34,8.534,sea,wood);
    }
    const u=-181.602,v=175.402;
    put('hongluDais',u,1.09,v,7.193,1.117,7.193,rock,stone);
    put('hongluDais',u,1.632,v,7.541,.166,7.541,brassEdge,brass);
    put('hongluDais',u,1.745,v,7.417,.068,7.417,0xa48563,stone);
    work.near(u,v,d=>{
      for(const [w,c] of [[6.922,sea],[6.716,brassEdge],[5.97,brassEdge],[3.27,sea]]){
        d.put('milled',u,1.79,v,w,w,2.896,c,brass,0,0,-turn);
      }
      d.put('petalDisc',u,1.797,v,3.191,3.191,1,wine,7,0,0,-turn);
      for(let j=0;j<32;j++){
        const a=j*PI/16,p=frame(u,v,a);
        d.put('hongluRay',...p(0,1.792,-1.691),.413,j%2?.893:1.232,.053,j%2?sea:wine,52,a,0,-turn);
      }
    });
  }

  function lampPost(X,Z,y,top,dir){
    const H=top-y;
    put('filet',X,y+H/2,Z,.81,H,.81,oak,wood);
    put('filet',X,y+.233,Z,1.629,.466,1.514,slate,stone);
    put('filet',X,y+.523,Z,1.361,.187,1.264,rock,stone);
    put('filet',X,y+.948,Z,1.142,.712,1.14,sea,brass);
    for(const h of [1.337,3.206,H-2.211])
      put('filet',X,y+h,Z,1.047,.19,1.047,brassEdge,brass);
    work.near(X,Z,d=>{
      for(const s of sides){
        const p=frame(X,Z,s*turn);
        for(const u of [-.282,.282]){
          d.put('filet',...p(u,y+H*.459,.411),.057,H-3.217,.069,brassEdge,brass,s*turn);
          for(const h of [1.338,3.206,H-2.21])
            d.put('bead',...p(u,y+h,.52),.109,.117,.089,gold,brass,s*turn);
        }
        d.put('brocade',...p(0,y+(H+.95)*.5,.415),.39,H-5.836,1,pine,11,s*turn);
        d.beam(X+dir*.298,y+2.181,Z+s*.36,X+dir*.805,y+.604,Z+s*.537,.114,brassEdge,brass);
      }
    });
  }

  // The railings stop either side of the north opening and continue
  // along the east street. An open, high gate straddles a clear passage.
  function fence(X,Z,a,w,h,n){
    const p=frame(X,Z,a),step=w/n;
    box(...p(0,deck+.396),w,.792,.911,slate,stone,a);
    box(...p(0,deck+.886),w+.087,.193,1.022,rock,stone,a);
    for(const height of [1.386,h-.416])
      box(...p(0,deck+height),w,.211,.393,oak,wood,a);
    for(let j=0;j<=n;j++){
      const u=j*step-w/2;
      put('filet',...p(u,deck+.5*h+.386),.634,h-.649,.634,red,wood,a);
      put('filet',...p(u,deck+1.247),.897,.592,.896,sea,brass,a);
      put('filet',...p(u,deck+h+.071),.867,.223,.855,brassEdge,brass,a);
      put('finial',...p(u,deck+h+.567),.806,.891,.808,red,wood,a);
      if(j===n)break;
      const [xx,,zz]=p(u,0);
      work.near(xx,zz,d=>{
        for(let k=1;k<=8;k++){
          const g=u+step*k/9;
          d.put('shaft',...p(g,deck+h*.5+.537),.134,h-.627,.134,k%3?elm:oak,wood);
          d.put('collar',...p(g,deck+h-.251),.184,.19,.184,brassEdge,brass);
          if(k%3===1)d.put('finial',...p(g,deck+h+.337),.197,.422,.196,brassEdge,brass);
        }
        for(const t of sides){
          d.put('brocade',...p(u+.5*step,deck+.438,.463*t),step-.533,.597,1,grey,17,a+(t<0?PI:0));
          d.put('filet',...p(u+.5*step,deck+h-.321,.193*t),step,.067,.099,brassEdge,brass,a);
        }
      });
    }
  }
  function gateway(X,Z,a){
    const p=frame(X,Z,a),radius=6.181,haunch=3.418,bays=22,top=11.524;
    const point=(t,j,v)=>p((radius+j)*sin(t),haunch+(radius+j)*cos(t),v);
    const arch=(d,j,v,w,b,c,m,from,to)=>{
      for(let i=0;i<bays;i++){
        const t=PI*((i+.5)/bays-.5),H=(radius+j)*2*Math.tan(PI*.5/bays);
        if(i<from||i>=to)continue;
        d.put('filet',...point(t,j,v),H*1.021,w,b,c,m,a,-t);
      }
    };
    arch(work,0,0,.883,1.123,red,wood,0,bays);
    for(const q of sides){
      box(...p(q*radius,(deck+haunch)*.5),.933,haunch-deck+.19,1.217,red,wood,a);
      put('filet',...p(q*radius,deck+.316),1.646,.633,1.877,slate,stone,a);
      put('filet',...p(q*radius,haunch),1.244,.329,1.4,sea,brass,a);
      const u=q*3.293;
      for(const v of [-.723,.723]){
        const t=Math.asin(u/radius),y=haunch+radius*cos(t);
        put('filet',...p(u,(y+top)*.5,v),.49,top-y+.582,.469,red,wood,a);
        put('filet',...p(u,y+.573,v),.693,.253,.688,brassEdge,brass,a);
        put('filet',...p(u,top-.252,v),.956,.293,.792,sea,brass,a);
        beam(...p(q*2.646,y+.816,v),...p(q*4.622,top-.382,v),.264,timber,wood);
      }
    }
    box(...p(0,top-.219),9.833,.427,2.813,wine,wood,a);
    courtRoof(X,Z,top,11.782,2.063,4.619,a);
    work.near(X,Z,d=>{
      for(const q of sides){
        const b=q<0?a+PI:a;
        arch(d,.347,q*.581,.104,.092,gold,brass,0,bays);
        arch(d,-.396,q*.567,.107,.128,brassEdge,brass,0,bays);
        for(let j=1;j<bays;j++){
          const t=PI*(j/bays-.5);
          d.put('tablet',...point(t,0,q*.565),.191,.888,.108,sea,brass,a,-t);
          d.put('bead',...point(t,0,q*.648),.169,.181,.135,brassEdge,brass,a,-t);
        }
        d.put('brocade',...p(0,top-.219,q*1.421),9.139,.349,1,pine,11,b);
        for(const s of sides){
          bracket(d,...p(3.221*s,top-.449,q*.932),b,1.378);
          d.put('shaft',...p(s*4.318,9.792,q*1.05),.084,2.96,.084,brassEdge,brass);
          d.put('hongluBell',...p(s*4.318,8.267,q*1.05),.515,.686,.509,gold,brass);
          d.put('courtFringe',...p(s*4.318,7.981,q*1.05),.497,1.014,.473,red,42);
        }
      }
    });
    const [u,,v]=p(0,0,1.472);
    plaque(u,v,9.221,3.738,a,74);
  }
  function plaque(X,Z,y,h,a,mode){
    const p=frame(X,Z,a),w=h*.397;
    put('tablet',X,y,Z,w,h,.349,oak,wood,a);
    for(const s of sides){
      const b=s<0?a+PI:a;
      put('brocade',...p(0,y,.183*s),w*.79,h*.881,1,wine,mode,b);
      for(const t of sides){
        put('filet',...p(w*.464*t,y,.173*s),.063,h,.082,gold,brass,a);
        put('filet',...p(0,y+.477*h*t,.184*s),w+.22,.115,.096,brassEdge,brass,a);
      }
    }
  }

  function boundaries(){
    const north=145.76,entry=187.489,x0=-153.442;
    gateway(x0,entry,turn);
    fence(x0,(north+entry-6.764)*.5,turn,entry-6.764-north,6.738,6);
    fence(x0,entry+16.231,turn,18.937,6.738,3);
    fence(-170.78,north,0,33.85,7.268,6);
    const U=-168.716;
    box(U,4.238,149.57,16.381,7.321,5.581,wine,wood);
    box(U,7.778,149.57,17.732,.466,6.517,sea,wood);
    courtRoof(U,149.57,8.341,19.111,2.214,8.329);
    for(let i=-2;i<=2;i++)screenBay(U+3.035*i,152.389,0,4.631,2.717,4.723,i===0);
    for(const t of sides){
      const X=U+t*9.906,Z=149.13;
      box(X,6.134,Z,4.714,11.129,5.792,elm,wood);
      box(X,8.637,Z,5.336,.382,6.508,sea,wood);
      for(const q of sides){
        const b=q>0?0:PI;
        screenBay(X,Z+2.901*q,b,5.062,3.186,4.168,q===t);
        galleryEdge(X,Z+3.129*q,8.866,b,5.209,2);
        for(const s of sides){
          const V=X+s*2.043,W=Z+q*2.283;
          put('shaft',V,12.178,W,.466,6.646,.466,red,wood);
          put('socket',V,9.065,W,.706,.628,.702,sea,brass);
          work.near(V,W,d=>bracket(d,V,14.798,W,Math.atan2(s,q),1.633));
        }
      }
      box(X,15.21,Z,6.137,.617,6.019,walnut,wood);
      put('hongluCrownTiles',X,15.473,Z,9.133,12.706,9.133,pine,3);
      put('hongluCrownLining',X,15.473,Z,9.133,12.706,9.133,brassEdge,brass);
      put('socket',X,28.174,Z,1.108,.68,1.108,sea,brass);
      put('finial',X,28.948,Z,.77,1.313,.778,gold,brass);
      work.near(X,Z,d=>{
        for(let i=0;i<8;i++){
          const at=t=>{
            const [a,b,c]=hongluRoofPoint(i/8,t,true);
            return [X+a*9.133,15.473+b*12.706,Z+c*9.133];
          };
          for(let j=0;j<9;j++)d.beam(...at(j/9),...at((j+1)/9),.101,brassEdge,brass);
        }
      });
      const xx=U+t*5.655;
      box(xx,8.551,153.677,.431,15.987,.489,red,wood);
      put('collar',xx,16.619,153.677,.806,.169,.812,brassEdge,brass);
      put('finial',xx,16.994,153.677,.817,.937,.821,gold,brass);
      put('hongluStreamer',xx,15.755,153.927,1.386,8.737,2.634,wine,43,t*.094);
      put('shaft',xx,15.839,153.926,.157,2.476,.157,brassEdge,brass,t*.094,turn);
    }
    // The northern platform runs behind the square posts. Low stairs
    // connect it to the two side passages and the public gate.
    box(U,1.282,155.563,19.631,1.463,6.336,slate,stone);
    box(U,2.017,155.591,19.961,.281,6.569,rock,16);
    for(let i=0;i<8;i++){
      const h=(8-i)*.201,v=159.073+.435*i;
      box(U,deck+h/2,v,8.446,h,.441,grey,stone);
      put('filet',U,deck+h-.042,v+.21,8.472,.072,.053,brassEdge,brass);
    }
    for(const t of sides)galleryEdge(U+t*7.092,158.745,2.173,0,5.382,2);
    // Kept off the public street. Both bearings sit on the same
    // casting axes as the pivots of the projecting temple lamps.
    lampPost(-182.215,178.74,deck,11.29,1);
    lampPost(-155.735,168.736,deck,10.1686,-1);
    buildHongluArms(work);
  }

  // Seen from just inside the gallery. Split bamboo blinds, silk pulls,
  // a moulded valance and an open brass chime share a common beam.
  function blind(X,Z,y,width,h){
    const a=PI,p=frame(X,Z,a),b=width/2;
    put('brocade',...p(0,y-h*.5),width,h,1,0x9c6b39,66,a);
    put('shaft',X,y-h,Z,.199,width+.097,.195,oak,wood,0,turn);
    put('filet',X,y-.15,Z,width+.004,.341,.144,sea,wood);
    work.near(X,Z,d=>{
      for(const q of sides){
        const b=q<0?a:0;
        d.put('brocade',...p(0,y-.145,-q*.075),width-.093,.247,1,0x233937,11,b);
      }
      for(const q of sides){
        const u=q*(b-.244);
        d.put('collar',...p(q*(b-.027),y-h),.237,.083,.239,brassEdge,brass,a,turn);
        d.put('courtScroll',...p(q*(b+.052),y-h),.224,.217,.026,gold,brass,a,0,-turn);
        for(const s of sides)
          d.put('filet',...p(u+.038*s,y-.5*h,.013),.013,h+.07,.138,brassEdge,wood,a);
        d.put('collar',...p(u,y-h),.215,.108,.219,pine,wood,a,turn);
        d.put('bead',...p(u,y-.267,-.103),.091,.094,.054,gold,brass);
      }
      const drop=h+.273,X0=b*.733;
      d.put('shaft',...p(X0,y-drop+.148),.025,.327,.025,brassEdge,brass);
      d.put('bead',...p(X0,y-drop),.083,.122,.091,sea,15);
      d.put('courtFringe',...p(X0,y-drop-.055),.119,.267,.115,red,42);
    });
  }
  const front=201.172,upper=12.237,rise=.466,board=.113;
  function overlook(){
    const X=-169.782,Z=206.928,top=17.489;
    const w=33.763,depth=11.709;
    box(X,.865,Z,w,.733,depth,slate,stone);
    box(X,6.672,Z+1.251,w-.063,11.26,8.972,walnut,wood);
    for(const h of [1.24,6.678,upper]){
      box(X,h-.246,Z,w,.491,depth,elm,wood);
      box(X,h-.323,front,w+.229,.436,.357,sea,wood);
      if(h!==upper)galleryEdge(X,front-.08,h,PI,w-.168,8);
      const high=h===upper?top:5.417+h;
      for(let i=0;i<6;i++){
        const V=-183.837+i*5.622;
        if(h!==upper)screenBay(V,front+1.289,PI,h+2.613,4.719,3.929,i%2===0);
        screenBay(V,Z+5.737,0,h+2.398,4.674,3.497,(i+1)%3===0);
        if(i<5)continue;
        const v=V+2.667;
        box(v,(h+high)/2,Z,.51,high-h,10.438,lacquer,wood);
      }
    }
    // A raised bench in the rear gives a clear sight line above the rail.
    for(let j=0;j<4;j++){
      const h=rise*(j+1),v=front+1.244+j*.937;
      box(X,upper+.5*h,v,w-.514,h,.939,oak,wood);
      box(X,upper+h-.044,v,w-.488,board,.961,0x8e5d41,30);
    }
    const bays=[-186.648,-181.026,-175.404,-169.782,-163.563,-158.538,-152.916];
    for(let j=0;j<bays.length;j++){
      const u=bays[j],step=bays[j+1]-u;
      put('shaft',u,(top+1.129)*.5,front,.332,top-1.124,.336,red,wood);
      for(const y of [1.511,6.879,12.424,16.777])
        put('socket',u,y,front,.489,.349,.495,brassEdge,brass);
      work.near(u,front,d=>{
        d.put('collar',u,top-.778,front,.428,.091,.428,gold,brass);
        for(const q of sides){
          bracket(d,u,top-.314,front,PI+q*turn,1.215);
          d.put('finBlade',u,top-.824,front,.292,.766,.521,brassEdge,brass,PI+q*turn);
        }
        for(const y of [upper+.383,upper+1.33,top-.342])
          d.put('collar',u,y,front,.404,.124,.406,sea,brass);
      });
      if(j===bays.length-1)continue;
      const mid=u+step/2;
      box(mid,upper+.546,front,step-.291,1.091,.201,red,wood);
      box(mid,upper+1.127,front,step-.147,.154,.291,elm,wood);
      box(mid,upper+.89,front,step-.073,.09,.272,sea,wood);
      box(mid,upper+1.231,front,step-.069,.064,.217,brassEdge,brass);
      work.near(mid,front,d=>{
        for(let i=-2;i<=2;i++){
          const v=mid+i*(step-.427)/5;
          for(const t of sides){
            d.put('tablet',v,upper+.479,front+t*.111,(step-.427)*.181,.691,.061,oak,wood);
            d.put('brocade',v,upper+.482,front+t*.146,(step-.427)*.151,.539,1,sea,11,t>0?0:PI);
          }
          if(i<2){
            d.put('filet',v+(step-.427)/10,upper+.633,front,.096,1.344,.286,wine,wood);
            d.put('socket',v+(step-.427)/10,upper+1.346,front,.207,.171,.207,brassEdge,brass);
          }
        }
      });
      for(let k=0;k<3;k++)
        blind(mid+(k-1)*(step-.381)/3,front-.026,top-.244,(step-.53)/3,.423+((j+2*k)%4)*.106);
    }
    box(X,top-.129,front,w+.13,.411,.542,oak,wood);
    box(X,top+.122,Z,w+.288,.364,depth+.118,walnut,wood);
    box(X,top-.291,Z+5.218,w,.482,.719,red,wood);
    for(let j=0;j<28;j++)box(X+(j-13.5)*1.217,top-.116,Z,.183,.285,depth+.986,red,wood);
    courtRoof(X,Z,top+.304,w+3.244,3.221,depth+3.127);
  }
  // The inner foot of the rack sits on the first bench. The outer one
  // steps down to the aisle clear of the balusters and the front post.
  function chimes(){
    const X=-170.162,Z=front+.895,a=.425,p=frame(X,Z,a);
    const handle=0x553027,loss=0x264b42,green=0x31695c,edge=0xc89959;
    const base=upper+rise-.044+board*.5,rail=16.479;
    work.near(X,Z,d=>{
      const {put,beam}=d;
      const at=(id,u,y,v,w,h,l,c,m=brass,r=0,t=0)=>
        put(id,...p(u,y,v),w,h,l,c,m,a,r,t);
      for(const s of sides){
        const u=1.063*s;
        const floor=s<0?base:upper-.246+.491/2;
        const depth=base+.276-floor;
        at('filet',u,floor+depth*.5,0,.513,depth,.368,handle,wood);
        at('filet',u,floor+.044,0,.53,.088,.386,loss);
        at('filet',u,base+.308,0,.495,.094,.401,edge);
        at('shaft',u,14.817,0,.314,3.976,.314,green);
        at('socket',u,13.276,0,.441,.489,.446,loss);
        at('collar',u,13.551,0,.468,.086,.464,edge);
        at('filet',u,16.494,0,.415,.268,.483,lacquer,wood);
        for(const y of [13.639,13.77,14.083,15.931,16.1,16.282,16.69])
          at('collar',u,y,0,.363,.059,.363,y===14.083?loss:edge);
        at('finial',u,16.897,0,.381,.473,.379,brassEdge);
        for(let j=0;j<6;j++){
          const b=PI*j/3;
          put('finBlade',...p(u+.139*sin(b),13.068,.139*cos(b)),.16,.688,.12,
            j%2?brassEdge:green,brass,a+b);
          put('finBlade',...p(u+.132*sin(b),16.463,.132*cos(b)),.167,.536,.13,
            j%2?edge:green,brass,a+b,0,PI);
        }
        for(const q of sides){
          beam(...p(u,13.628,q*.1),...p(u,12.888,q*.168),.082,brassEdge,brass);
          at('tablet',u,16.485,q*.253,.318,.261,.074,loss);
          at('bead',u,16.487,q*.286,.148,.151,.089,edge);
        }
      }
      for(const y of [13.412,rail]){
        at('filet',0,y,0,2.585,.234,.232,red,wood);
        at('filet',0,y-.139,0,2.669,.047,.271,loss);
        at('brocade',0,y,.122,1.829,.175,1,green,11);
        for(const s of sides){
          at('filet',0,y+.104*s,.125,1.854,.029,.028,edge);
          at('filet',s*1.259,y,0,.137,.286,.264,brassEdge);
          at('courtScroll',s*.813,y+(y<14?.331:-.331),.041,.566,.611,.083,edge,brass,s*.841);
        }
      }
      function gong(u,h,w,matte,back=0){
        // A thick rolled rim and a dished, stepped centre. The hanging
        // straps use actual points on the rim instead of a flat symbol.
        const disk=(id,r,b,t,col,m=brass)=>at(id,u,h,back+t*w,w*r,w*b,w*r,col,m,0,turn);
        disk('shaft',.966,.089,0,loss);
        disk('socket',.895,.111,.07,matte);
        disk('collar',.502,.121,.133,brassEdge);
        disk('shaft',.436,.135,.132,loss);
        disk('bead',.282,.203,.181,edge);
        for(const [r,t,c,f] of [[1,.025,edge,.968],[.918,.064,brassEdge,.5],[.76,.112,loss,.53],
          [.667,.118,edge,.42],[.397,.184,edge,.742],[.266,.217,brassEdge,.662]]){
          at('milled',u,h,back+t*w,w*r,w*r,f*w,c);
        }
        for(let j=0;j<16;j++){
          const b=j*PI/8;
          at('bead',u+.409*w*sin(b),h+.409*w*cos(b),back+.112*w,.034*w,.034*w,.027*w,j%2?loss:edge);
          if(!(j%2))
            at('tablet',u+.295*w*sin(b),h+.295*w*cos(b),back+.132*w,.083*w,.084*w,.037*w,brassEdge,brass,-b+PI/4);
        }
        for(const s of sides){
          const k=u+s*w*.217;
          at('lip',k,h+.446*w,back,.133*w,.154*w,.245*w,brassEdge);
          const len=rail-h-.47*w;
          at('shaft',k,rail-len/2,back,.027,len+.061,.031,oak,wood);
          at('shaft',k,rail,back*.5,.083,.173-back,.083,brassEdge,brass,0,turn);
          at('collar',k,rail-.184,back,.085,.071,.085,edge);
        }
      }
      gong(-.091,15.25,1.148,0x8b6140);
      gong(.558,14.351,.56,0x804635,-.171);
      gong(-.581,14.171,.53,0x9f7741,-.171);
      at('shaft',.782,rail,.117,.096,.289,.096,edge,brass,0,turn);
      at('shaft',.782,16.112,.182,.03,.76,.03,handle,wood);
      at('filet',.784,14.838,.178,.098,1.629,.111,green,wood);
      at('courtFringe',.774,14.034,.181,.227,.629,.227,wine,42);
      at('hongluBell',.782,15.61,.182,.342,.455,.344,brassEdge);
      at('bead',.779,15.389,.183,.092,.118,.091,edge);
    });

    // A large suspended disc under the fascia. The cord passes through
    // a ferrule in the beam; the dark underside frames the light court.
    const u=-164.278,v=201.578;
    work.near(u,v,d=>{
      const y=16.656;
      d.put('shaft',u,17.091,v,.055,.763,.053,oak,wood);
      d.put('socket',u,16.914,v,.18,.237,.173,brassEdge,brass);
      d.put('hongluBell',u,y,v,.873,.596,.873,0x957248,brass);
      d.put('milled',u,y-.22,v,.835,.835,.972,brassEdge,brass,0,0,turn);
      d.put('bead',u,y-.277,v,.196,.192,.194,sea,brass);
      for(let i=0;i<12;i++){
        const b=i*PI/6;
        d.put('bead',u+.321*sin(b),y-.075,v+.321*cos(b),.063,.072,.082,edge,brass);
      }
      d.put('shaft',u,16.271,v,.021,.247,.021,walnut,wood);
      d.put('courtFringe',u,16.179,v,.104,.221,.107,wine,42);
    });
  }
  terraces();
  west();
  boundaries();
  overlook();
  chimes();
}
