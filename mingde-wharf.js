// Retain the ten berths on the existing south-bank waterline. The
// sampan frames and deck share their section with the brewery tender.
// A wooden brow spans the last few metres from each berth to the quay.
function mingdeWharf(k){
  const {sides,box,put,near,beam,wood,stone,brass,slate,ash,wine,red,
    bronze,jade,dark,lantern}=k;
  const edge=mingdeDeck.width*.5,end=198,level=.246,start=61.83;
  for(const s of sides){
    const middle=s*(end+edge)*.5;
    box(middle,.071,65.115,end-edge,.183,6.57,slate,111);
    box(middle,.192,65.115,end-edge,.108,6.57,ash,16);
    box(middle,.172,68.538,end-edge,.154,.276,slate,stone);
    let last=edge;
    function parapet(stop){
      const n=Math.ceil((stop-last)/4.037),w=(stop-last)/n;
      box(s*(last+stop)*.5,level+.115,62.252,stop-last,.23,.609,slate,stone);
      box(s*(last+stop)*.5,level+.249,62.252,stop-last,.091,.641,ash,stone);
      for(let j=0;j<=n;j++){
        const x=s*(last+j*w);
        put('filet',x,level+.646,62.252,.284,1.109,.291,ash,stone);
        put('filet',x,level+1.219,62.252,.331,.107,.351,bronze,brass);
        if(j<n){
          for(const h of [.591,1.049])
            box(x+s*w*.5,level+h,62.252,w,.131,.162,h<.6?red:wine,wood);
        }
        if(j%4||j===n)continue;
        put('octBase',x,level+1.328,62.252,.796,.142,.771,jade,brass);
        put('shaft',x,level+1.788,62.252,.632,.782,.632,0xffc97e,5);
        put('octRoof',x,level+2.168,62.252,.984,.34,.984,jade,brass);
        put('finial',x,level+2.589,62.252,.235,.536,.235,bronze,brass);
      }
    }
    for(const [i,[a,z]] of mingdeMoorings.entries()){
      parapet(a-1.356);
      last=a+1.356;
      const x=s*a,tip=z+1.524,high=1.494,len=start-tip,dh=high-level;
      const rise=Math.atan2(dh,len),plank=Math.hypot(len,dh);
      // Offset the centre by the projected thickness. Both ends meet
      // their supports, even on the shortest brow next to the bridge.
      box(x,(level+high)*.5-.085/Math.cos(rise),(start+tip)*.5,
        2.216,.17,plank+.056,0x744b36,30,0,0,rise);
      for(const f of sides){
        const X=x+1.017*f;
        for(const h of [.347,.975])beam(X,level+h,start,X,high+h,tip+.298,.121,wine,wood);
        const n=Math.ceil(len/2.235);
        for(let j=0;j<=n;j++){
          const h=level+dh*j/n,v=start-(len-.298)*j/n;
          box(X,h+.511,v,.128,1.122,.133,red,wood);
          box(X,h+1.061,v,.169,.091,.173,bronze,brass);
        }
        const u=x+f*1.517;
        put('dockPiling',u,.713,61.452,.367,1.82,.367,dark,wood);
        for(const h of [1.348,1.497])put('pole',u,h,61.452,.39,.066,.39,bronze,brass);
        near(u,61.452,d=>{
          for(let j=0;j<3;j++)d.put('lip',u,1.17+j*.054,61.452,.436,.436,.483,
            0x98754c,wood,0,0,Math.PI/2);
        });
      }
      mingdeFerry(k,x,z,i);
    }
    parapet(end);

    // Leave the landing clear for passengers. The benches and freight
    // occupy only the rear strip along the planted side of the quay.
    for(const [i,[u]] of mingdeMoorings.entries()){
      const x=s*(u+(i%2?4.23:-3.83)),z=67.64;
      for(const f of sides){
        box(x+f*1.107,.452,z,.236,.427,.544,dark,wood);
        box(x+f*1.107,.312,z,.319,.132,.636,slate,stone);
      }
      box(x,.468,z,2.165,.139,.127,red,wood);
      put('filet',x,.687,z,2.904,.135,.682,0x754333,wood);
      const X=x+2.15*s;
      put('filet',X,.521,z,1.009,.552,.631,0x6b4938,wood);
      put('filet',X,.835,z,1.039,.088,.668,0x7c5141,wood);
      near(x,z,d=>{
        for(const f of sides){
          d.box(x+.012,.696,z+f*.34,2.633,.038,.013,bronze,brass);
          d.put('filet',X+f*.371,.567,z,.056,.644,.688,bronze,brass);
          for(const a of sides)d.box(X+.487*f,.474,z+a*.312,.078,.396,.062,bronze,brass);
        }
        d.put('filet',X,.721,z-.338,.154,.181,.048,bronze,brass);
        d.put('bead',X,.681,z-.379,.078,.073,.068,jade,brass);
      });
    }
    // A broad cross-lane behind the planted islands is the return walk.
    for(const [j,x] of [17.2,39.8,67.1,103.3,154.69].entries()){
      const X=s*x,Z=73.32;
      box(X,.239,Z,8.64,.478,2.515,slate,111);
      box(X,.488,Z,8.84,.139,2.673,ash,stone);
      box(X,.574,Z,8.269,.075,2.169,0x3b3332,stone);
      for(let n=-2;n<=2;n++){
        const d=1.67+.329*Math.cos(n+4.27*j);
        put('broadleaf',X+1.417*n,.137,Z,d,1.36+.273*d,d*.936,
          (j+n+2)%4===0?0x834255:0x254b44,0,n*2.59);
      }
      const u=X-3.949*s;
      box(u,2.014,Z,.211,2.937,.201,wine,wood);
      box(u-.491*s,3.317,Z,1.492,.143,.198,red,wood);
      beam(u,2.677,Z,u-.819*s,3.279,Z,.095,bronze,brass);
      lantern(u-1.014*s,2.526,Z,.662,.368,0xffc68e);
    }
  }
}

function mingdeFerry(k,x,z,index){
  const {sides,near,put,box,beam,lantern,wood,brass,red,wine,bronze,gold,dark}=k;
  const {PI}=Math,scale=1.41,lift=1.111,beamScale=1.366;
  const cloth=[0x224d52,0x793329,0x394856,0x365345,0x773a2b][index];
  const woodTone=index%2?0x753322:0x573427;
  const rope=0x896847,seat=0x68432e;
  for(const f of sides){
    const a=f===1?0:PI;
    put('sampanHull',x,0,z,scale,lift,beamScale,woodTone,wood,a);
    put('sampanStern',x,0,z,scale,lift,beamScale,wine,wood,a);
  }
  put('sampanDeck',x,0,z,scale,lift,beamScale,0x77513c,30);
  put('sampanShade',x,.437,z,1.53,1.12,1.268,cloth,9);

  for(const f of sides){
    // Posts sit just clear of the raked entrance and the open bow.
    const X=x+f*2.368;
    for(const t of sides){
      put('shaft',X,2.357,z+1.332*t,.145,2.339,.145,red,wood);
      put('collar',X,1.417,z+1.332*t,.208,.171,.208,bronze,brass);
      beam(X,3.127,z+1.332*t,X-.452*f,3.412,z+1.332*t,.083,wine,wood);
    }
    box(X,3.472,z,.167,.173,3.746,dark,wood);
    box(x,3.501,z+1.75*f,5.868,.149,.174,red,wood);
    box(x,3.364,z+1.75*f,5.903,.126,.128,bronze,brass);
    // Seat at one rail only. The opposite side is the open boarding bay.
    box(x+f*1.072,1.434,z-1.185,2.139,.488,.482,seat,wood);
    box(x+f*1.072,1.703,z-1.185,2.168,.091,.52,red,wood);
    const U=x+f*5.847;
    put('shaft',U,1.858,z,.184,1.124,.184,wine,wood);
    box(U-.368*f,2.381,z,.873,.101,.137,red,wood);
    lantern(U-.638*f,1.972,z,.434,.113,0xffb869);
    for(const t of sides){
      const u=x+f*6.637,v=z+t*.417;
      box(u,1.878,v,.135,.529,.122,dark,wood);
      put('finial',u,2.244,v,.182,.279,.182,bronze,brass);
    }
    box(x+f*6.682,2.002,z,.161,.183,1.064,bronze,brass);
  }
  // Wale, lashing, mooring lines and the bent bamboo of the canopy
  // never take the weight of the visitor. They stream as a single cell.
  near(x,z,d=>{
    const cap=index<2?16:8;
    for(const f of sides){
      const pt=(u,h)=>{
        const [a,b,c]=skiffPoint(u,h);
        return [x+scale*a,b*lift,z+f*(c*beamScale+.039)];
      };
      for(let n=0;n<cap;n++){
        const u=2*n/cap-1,next=u+2/cap;
        d.beam(...pt(u,1),...pt(next,1),.096,bronze,brass);
        d.beam(...pt(u,.692),...pt(next,.692),.062,wine,wood);
      }
      for(const h of [1.633,1.694,1.761])d.put('pole',x+f*5.847,h,z,.223,.059,.223,rope,wood);
      const a=[x+f*5.847,1.684,z],b=[x+f*1.517,1.214,61.452];
      const line=t=>a.map((v,j)=>v+(b[j]-v)*t-(j===1?3.84*t*(1-t):0));
      for(let j=0;j<8;j++)d.beam(...line(j/8),...line((j+1)/8),.039,rope,wood);
      d.put('hawser',x+f*3.789,1.211,z-.55,.813,.813,.813,rope,wood);
    }
    for(let j=0;j<=4;j++){
      const rib=v=>{
        const [u,h,w]=canopyBow(j/4,v);
        return [x+1.53*u,.461+1.12*h,z+1.268*w];
      };
      for(let n=-4;n<4;n++)d.beam(...rib(n/4),...rib((n+1)/4),.057,j%2?seat:gold,j%2?wood:brass);
    }
  });
}
