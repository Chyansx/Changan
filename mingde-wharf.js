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
      moorFerry(k,s*a,z,i,level,start,61.452);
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
