// Four landing stages south of the river and the paired stores opposite.
// Dimensions follow the existing harbour. Leave the shipping lane open.
const westHarbour={
  piers:[-506,-474,-437,-399],berths:[-137,-154,-171],
  rise:2.335,level:freightYards[1].level(0),width:7,reach:10,shore:-121,tip:-180,
  exits:[[-535,-541.23],[-378,-371.77]],exitWidth:6.27,
  north:2.24,stores:[[-457,6.7],[-398,4.2]],toe:-261.41,head:-255.83
};

function buildWestHarbour(work,waterHall){
  const {piers,berths,rise,level:h,width,reach,shore,tip,exits}=westHarbour;
  const {box,put,level,sides,near,span,wood,stone,brass,bankStair,red,deck}=work;
  const {rail,light,slate,bronze,beamEnd,ash}=waterfrontJoinery(work);
  const start=shore-4.47,end=tip-7;
  const stock=breweryStock(work);
  // Below the stone slab the bents and the slanted braces continue
  // down to the water. The inlays can drop out beyond the near cells.
  function trestles(x,z,X,Z,w,y){
    const {L,a,at}=span(x,z,X,Z),n=Math.ceil(L/8.6),v=w*.396;
    for(let i=0;i<n;i++){
      const u=(i+.5)*L/n;
      box(...at(u,y-1.29),.527,.323,w+.163,beamEnd,wood,a);
      for(const s of sides){
        put('pole',...at(u,.473,v*s),.613,1.616,.613,slate,stone);
        const [U,,V]=at(u,0,v*s);
        near(U,V,d=>{
          for(const t of sides)d.beam(...at(u,.322,v*s),...at(u+1.38*t,y-1.183,v*s),.157,beamEnd,wood);
          d.put('pole',...at(u,.634,v*s),.678,.128,.678,bronze,brass);
          d.box(...at(u,y+.004,v*s*.864),L/n,.018,.069,bronze,brass,a);
          for(let j=-2;j<=2;j++)d.box(...at(u+L*j/(n*5),y+.004,w*.249*s),.019,.009,w*.495,slate,stone,a);
        });
      }
    }
  }
  // The entrance ramp interrupts the long rail. The two outer stairs
  // return to the side bridges, past the house at the eastern corner.
  for(const [west,east] of [[-535,-458],[-448,-378]]){
    const gaps=piers.filter(x=>x>west&&x<east).map(x=>[-1,x-west,width]);
    deck(west,shore,east,shore,9,rise-.005,red,true,gaps);
    trestles(west,shore,east,shore,9,rise);
  }
  level(-453,0,shore,10.1,rise,9.1,work.rock,stone);
  for(const [x,X] of exits)bankStair(X,shore,x,shore,0,rise,westHarbour.exitWidth,12);
  for(const [i,x] of piers.entries()){
    const edge=x+width/2;
    const gaps=berths.map(z=>[1,start-z,3.47]);
    if(i===2){
      const {point,outer,toe,half}=freightYards[1];
      gaps.push([-1,start-point(outer,toe-half,h)[1],3.34]);
    }
    deck(x,start,x,tip,width,h-.005,red,false,gaps);
    trestles(x,start,x,tip,width,h);
    for(const s of sides){
      const u=x+s*(width/2-.29);
      level(u,h,start,.671,.356,.714,slate,stone);
      light(u,h+1.772,start);
      // Split the rail in the same places as the deck builder.
      work.railBays(start-tip,s,gaps,(a,b)=>{
        const n=Math.ceil((b-a)/3.52);
        near(u,start-(a+b)*.5,d=>dockRail(d,u,start-a,u,start-b,h+.136,n,false,false,true));
      });
    }
    for(const [j,z] of berths.entries()){
      const tint=(i+2*j)%5;
      wardFerry(work,x+reach,z,tint,h,edge,edge-.39,true,
        j===1&&i%2===0?null:canalRoof);
      // Stow the crate on the bench opposite the side entrance.
      const X=x+reach+1.2,Z=z+(j%2?1:-1)*1.34;
      const H=.545+.12*((i+j)%3),top=1.753+H;
      box(X,top-H/2,Z,.465,H,1.093,0x815136,wood);
      near(X,Z,d=>{
        for(const s of sides){
          d.box(X+s*.238,top-H/2,Z,.026,.088,1.108,beamEnd,wood);
          for(const t of sides)d.box(X+s*.239,top-H/2,Z+t*.322,.028,H+.018,.052,bronze,brass);
          d.box(X,top,Z+s*.322,.504,.036,.057,bronze,brass);
          d.box(X,top-H/2,Z+s*.542,.478,.093,.061,beamEnd,wood);
        }
      });
    }
    // The four bays were formerly closed scenery. The timber hall now
    // spans the existing plinth. The middle bay is open in both directions.
    level(x,-.19,end,19,h+.059,14,slate,stone);
    level(x,h-.131,end,19.02,.131,14.01,ash,stone);
    waterHall(x,h,end,17.16,14.17,false);
    for(const s of sides){
      const u=x+s*9.265;
      rail(u,h,tip-.217,u,h,end-6.749,4);
      rail(x+s*3.387,h,tip-.217,u,h,tip-.217,2);
      cargoBay(work,stock,x+s*4.31,h,end,i+s);
    }
    rail(x-9.265,h,end-6.749,x+9.265,h,end-6.749,6);
  }
  northStores(work,stock);
}

// Use the strapped boxes and ceramic seals already on the brewery quay.
// The tall stacks and low shelves alternate along the warehouse wall.
function cargoBay(work,stock,x,h,z,seed){
  const angle=(seed%3)*.054,at=stock.frame(x,z,angle),stack=seed%2===0;
  const colour=[0x85522c,0x3f6359,0x302532,0xb0804a];
  work.near(x,z,d=>{
    const H=stack?1.19:.814;
    dockCrate(d,at,angle,0,h+H/2,0,1.692,H,1.227);
    if(stack)dockCrate(d,at,angle,-.16,h+H+.457,0,1.219,.89,1.079);
    else for(const s of d.sides)stock.jar(d,...at(s*.416,h+H+.038,0),.897,
      colour[(seed+s)&3],angle,s<0?0:1);
    const b=seed>0?1:-1;
    d.put('hawser',...at(1.278*b,h+.035,0),1.081,1.132,1.081,0xa67849,d.wood,angle);
  });
}

function northStores(work,stock){
  const {north:h,stores,toe,head}=westHarbour;
  const {bankStair,box,deck,level,near,row,stone,wood,brass,jade}=work;
  const {rail,light,slate,bronze,beamEnd,lacquer}=waterfrontJoinery(work);
  const rand=work.random(8329),west=-527,east=-378,back=-250,front=-214;
  // Two parallel rows sit on a solid quay. The east landing lines up
  // with the actual gap in both warehouse rows.
  const x=(west+east)*.5,z=(back+front)*.5;
  level(x,-.19,z,east-west,h-.063,front-back,slate,stone);
  level(x,h-.253,z,east-west+.112,.253,front-back+.01,0x877773,stone);
  for(const v of [-243,-225]){
    row(rand,-521,v,-471,v,12,2,jade,h);
    row(rand,-443,v,-383,v,12,2,work.tile,h);
    // Open cargo shelters on the west and east shoulders of the
    // central passage. The inner row faces the waterfront.
    for(const s of work.sides){
      const u=-457+s*9.155;
      box(u,h+3.527,v,7.51,.239,4.616,beamEnd,wood);
      work.put('roof',u,h+3.592,v,8.987,1.392,6.18,jade,3);
      for(const t of work.sides){
        const y=h+3.383;
        box(u,y,v+t*2.057,7.626,.291,.343,lacquer,wood);
        for(const b of work.sides){
          const U=u+b*3.394,V=v+t*2.054;
          level(U,h,V,.29,3.54,.302,lacquer,wood);
          level(U,h,V,.446,.355,.481,slate,stone);
          near(u,v,d=>{
            stock.bracket(d,U,y,V,t<0?Math.PI:0,.694);
            d.box(U,h+.402,V,.32,.084,.33,bronze,brass);
            d.beam(U,h+2.412,V,U-b*.981,y,V,.129,beamEnd,wood);
          });
        }
        const X=u+t*1.472;
        cargoBay(work,stock,X,h,v,t+s+(v===-243?1:0));
        near(u,v,d=>{
          stock.lamp(d,X,h+2.586,v+2.348*t,.681);
          d.box(X,h+3.135,v+2.348*t,.043,.394,.043,bronze,brass);
        });
      }
      near(u,v,d=>stock.eaves(d,u,h+3.592,v,8.987,1.392,6.18,0));
    }
  }
  for(const [u,w] of stores){
    bankStair(u,toe,u,head,0,h,w,12);
    deck(u,head,u,back,w,h-.005,work.red,false);
  }
  for(const u of [west+.28,east-.28]){
    rail(u,h,back+.32,u,h,front-.32,10);
    light(u,h+1.761,front-.32);
  }
  let from=west+.28;
  for(const [u,w] of stores){
    rail(from,h,back+.32,u-w/2+.29,h,back+.32,Math.ceil((u-from)/4));
    from=u+w/2-.29;
  }
  rail(from,h,back+.32,east-.28,h,back+.32,4);
  for(let i=0;i<5;i++){
    const a=west+.28+i*(east-west-.56)/5,b=a+(east-west-.56)/5;
    rail(a,h,front-.32,b,h,front-.32,8,!!i);
    if(i)light(a,h+1.76,front-.32);
    near((a+b)/2,z,d=>{
      for(let j=0;j<14;j++){
        const p=a+(b-a)*(j+.5)/14;
        d.box(p,h-.447,front,.991*(b-a)/14,.363,.264,j%3?0x6c6061:0x766964,stone);
        d.box(p,h-.271,front,.993*(b-a)/14,.068,.383,bronze,brass);
        if(j%2===0)d.box(p,h-1.371,front,.471,1.567,.443,slate,stone);
      }
      for(const v of [-234,-216.7]){
        for(const s of work.sides)d.box((a+b)/2,h+.011,v+s*1.52,b-a,.022,.077,bronze,brass);
        for(let j=0;j<23;j++)d.box(a+(b-a)*j/23,h+.005,v,.025,.013,3.01,slate,stone);
      }
    });
  }
}
