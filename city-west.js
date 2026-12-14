// The western station is a through building. The four lines share its deck
// and diverge to the river, warehouse yards, inner street and south market.
const westFreightLines=[
  [[-792,23,-33],[-892,24,-42],[-1010,23,-37],[-1128,22,-36]],
  [[-792,23,-33],[-741,25,-63],[-667,27,-111],[-551,24,-134],[-453,21,-149]],
  [[-792,23,-33],[-710,26,-44],[-545,30,-63],[-340,26,-66],[-134,26,-73],[-91,24,-85],[-46,22,-85]],
  [[-792,23,-33],[-744,25,24],[-672,28,74],[-565,27,92],[-441,29,140],[-392,22,197]]
];

function buildWestWards(work){
  const {T,put,box,beam,halo,level,disc,ring,lamp,span,deck,building,row,gallery,copse,
    sides,wood,brass,stone,slate,rock,wine,red,timber,jade,tile,gold,amber,
    light,random}=work;
  const {sin,cos,PI}=Math,turn=PI/2;
  const scarlet=0xc43821,green=0x177669,orange=0xf99538,teal=0x27858c;
  const siding=[];
  function station(kit,x,y,z,a,byWater){
    const {level,box,put}=kit,w=16;
    for(const s of sides){
      const X=x+s*Math.sin(a)*6,Z=z+s*Math.cos(a)*6;
      level(X,0,Z,6,y,3.5,slate,stone,a);
      level(X,y-6,Z,6.51,4.1,3.9,orange,2,a);
      level(X,y-2,Z,8.4,1.35,4.7,red,wood,a);
    }
    box(x,y-.84,z,19,1.16,w+2,wine,wood,a);
    box(x,y-.21,z,19.67,.27,w+2.6,gold,brass,a);
    for(const s of sides){
      const X=x+s*Math.sin(a)*6.8,Z=z+s*Math.cos(a)*6.8;
      for(let i=-2;i<=2;i++){
        const px=X+i*3.92*cos(a),pz=Z-i*3.92*sin(a);
        level(px,y,pz,.69,6.8,.69,red,wood);
        if(i%2)box(px,y+4.48,pz,1.02,1.93,1.02,light,5);
      }
    }
    put(byWater?'roof':'tile',x,y+6.7,z,24,4.5,19,jade,3,a);
    if(byWater)kit.near(x,z,d=>freightStation(d,x,y,z,a,breweryStock(d)));
    else box(x,y+11.25,z,15,.39,.38,gold,brass,a);
  }
  function freight(points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const n=Math.ceil(curve.getLength()/10);
    const pts=curve.getSpacedPoints(n),south=points===westFreightLines.at(-1);
    for(let i=0;i<n;i++){
      const p=pts[i],q=pts[i+1],{at,L,a}=span(p.x,p.z,q.x,q.z);
      const y=(p.y+q.y)*.5;
      box(...at(L/2,y-.73),L+.26,1.08,4.48,timber,wood,a,Math.atan2(q.y-p.y,L));
      for(const s of sides){
        beam(...at(0,p.y-.59,2.24*s),...at(L,q.y-.59,2.24*s),.56,scarlet,wood);
        beam(...at(0,p.y,1.59*s),...at(L,q.y,1.59*s),.29,amber,1);
      }
      // Build lamps and sleepers on precisely the same alignment as the
      // resident span. Only the siding shares the brewery's light field.
      const pier=i>=2&&i<n-1&&i%4===2&&!nearCityRoad(work.plan,p.x,p.z,2.2);
      const byWater=south&&p.x>=-507;
      const detail=d=>freightSpan(d,p,q,pier,byWater);
      const X=(p.x+q.x)*.5,Z=(p.z+q.z)*.5;
      if(byWater)siding.push(kit=>kit.near(X,Z,detail));else work.near(X,Z,detail);
      if(!pier)continue;
      level(p.x,0,p.z,3.03,p.y-1,3.03,wine,wood,a);
      box(p.x,p.y-1.52,p.z,5.18,1,6.1,gold,brass,a);
      for(const s of sides){
        beam(...at(0,p.y-7),...at(5*s,p.y-1.7),.85,red,wood);
        box(...at(0,p.y-3.51,2.11*s),1.37,2.25,1.14,amber,5,a);
      }
    }
    const last=pts[n];
    const angle=Math.atan2(pts[n-1].z-last.z,last.x-pts[n-1].x);
    if(south)siding.push(kit=>station(kit,last.x,last.y,last.z,angle,true));
    else station(work,last.x,last.y,last.z,angle,false);
    for(const j of [Math.floor(.66*n),Math.floor(.66*n)+1]){
      const p=pts[j],q=pts[j+1],a=Math.atan2(p.z-q.z,q.x-p.x);
      const x=(p.x+q.x)*.5,y=(p.y+q.y)*.5,z=(p.z+q.z)*.5;
      building(x,y+.52,z,8.74,4.18,1,a,jade,red,light,3.31);
      box(x,y+.26,z,9.36,.51,4.35,gold,brass,a);
      halo(x,y+1.91,z,7.3,0xd54716);
    }
  }
  function market(){
    const rand=random(92361);
    const x=-252,z=-33;
    for(const s of sides){
      const X=x+s*11.7;
      level(X,0,z,10,40,23,wine,wood);
      for(const y of [2.3,15.2,27.6,34.2]){
        box(X,y,z,10.41,1.32,23.37,gold,brass);
        box(X,y+1.39,z,10.29,1.25,23.28,amber,2);
      }
      for(const q of sides)level(X+s*3.4,0,z+q*11.5,1.25,39.2,1.34,red,wood);
    }
    for(const y of [12.7,22.2,38.7]){
      box(x,y,z,35,1.72,27,timber,wood);
      box(x,y+.79,z,35.32,.23,27.39,gold,brass);
    }
    put('tile',x,13.4,z,43,5,34,jade,3);
    put('tile',x,39.3,z,46,6,36,jade,3);
    building(x,43.7,z,33,24,1,0,jade,red,light,6.61);
    put('pole',x,61,z,15,2.32,15,orange,1,0,0,turn);
    for(const f of sides)ring(x,61,z+f*1.22,8.6,light);
    for(let j=0;j<14;j++){
      const a=j*PI/7;
      box(x+9.4*cos(a),61+9.4*sin(a),z,3.69,1.19,1.63,scarlet,wood,0,a);
    }
    halo(x,61,z+1.81,28,0xee611e);
    for(const s of sides){
      for(const f of sides){
        const X=x+s*21;
        beam(X,38,z+f*9,x+s*8,59,z+f,1.77,red,wood);
        beam(X,38,z+f*9,x+s*9,57,z+f,.46,gold,brass);
      }
      for(const d of [31,53,80]){
        row(rand,x+s*d,-76,x+s*d,-7,17,3,s===1?tile:jade);
        row(rand,x+s*d,12,x+s*d,71,18,3,s===1?jade:tile);
      }
      row(rand,x+s*9,14,x+s*9,70,9,1,jade);
      for(let i=0;i<9;i++){
        const X=x+s*(22+i*7);
        put('tile',X,3.69,1,6.44,1.16,5.72,i%3?scarlet:0xd38a36,3);
        box(X,1.2,1,5.4,2.4,4.2,wine,wood);
        box(X,2.8,1,5.2,.83,4,amber,2);
      }
      // Red festival drapes lead from the high station to the lower tea houses.
      for(const d of [29,76]){
        const q=x+s*d;
        level(q,0,46,.71,19,.71,gold,brass);
        for(let i=0;i<9;i++){
          const pt=t=>[x+s*d*t,37-18*t-11*sin(t*PI),z+79*t];
          beam(...pt(i/9),...pt((i+1)/9),1.46,scarlet,wood);
        }
      }
    }
    for(const [a,b] of [[-345,-263],[-242,-156],[-530,-464],[-451,-378]])
      row(rand,a,-103,b,-103,16,2);
    for(const X of [-514,-485,-438,-407,-384]){
      row(rand,X,-76,X,-5,19,2);
      row(rand,X,13,X,69,18,2,jade);
    }
  }

  function honglu(){
    const rand=random(6341),x=-252,z=146;
    // Green flared spires around the open arena and the drum of the sun.
    function spire(X,Z,h,r){
      disc(X,h*.46,Z,r*.7,h*.92,red,wood);
      for(let i=1;i<4;i++){
        const y=h*i*.24;
        disc(X,y,Z,r*.86,2.89,amber,2);
        disc(X,y+1.9,Z,r,.87,wine,wood);
        put('skirt',X,y+3.51,Z,2.54*r,3.2,2.54*r,jade);
      }
      put('spire',X,h*1.31,Z,2.85*r,h*.82,2.85*r,green);
      disc(X,h*1.72,Z,.54,2.82,gold,brass);
      disc(X,h*1.78,Z,.79,1.11,light,1);
    }
    for(const s of sides){
      row(rand,x+s*91,92,x+s*91,217,14,2,jade);
      row(rand,x+s*70,92,x+s*70,217,17,2);
      building(x+s*50,0,z,24,17,3,turn,jade,red,amber,5.31);
      gallery(x+s*38,111,x+s*38,186,0,7.3,jade);
      spire(x+s*27,114,s===1?33:29,9.1);
      spire(x+s*47,189,21,6.3);
      building(x+s*34,0,206,43,20,2,0,jade,wine,amber);
      for(const u of [16,30]){
        const X=x+s*u;
        const h=u===16?24:18;
        level(X,.23,184,.56,h,.56,gold,brass);
        beam(X-4,h-1,184,X+4,h-1,184,.47,gold,brass);
        for(let i=0;i<5;i++){
          const t=i/5;
          box(X,h-2.36-t*h*.59,184+t*t*6,6.89,h*.14,.27,s*(u-20)>0?teal:scarlet,0,0,0,-t*.58);
        }
      }
      copse(rand,x+s*43,91,x+s*58,121,9,8);
    }
    building(x,0,99,28,16,2,0,jade,red,light,6.43);
    for(const [r,y,h,c] of [[31,.47,.88,slate],[29,1,.27,gold],[27,1.22,.34,timber],[19,1.54,.45,rock]])
      disc(x,y,z,r,h,c);
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      if(Math.abs(sin(a))<.29)continue;
      box(x+sin(a)*24,2.56,z+cos(a)*24,7.53,2.1,3.74,red,wood,a);
      lamp(x+sin(a)*27,1.4,z+cos(a)*27,4.53);
    }
    const D=119;
    level(x,0,D,19,6,9,wine,wood);
    put('pole',x,15,D,18,5.4,18,red,wood,0,0,turn);
    put('pole',x,15,D+2.9,16,.76,16,light,1,0,0,turn);
    put('pole',x,16,D+3.39,7,.28,7,scarlet,0,0,0,turn);
    ring(x,15,D+3.36,9.4,gold,brass);
    for(const s of sides)beam(x+s*5,4,D,x+s*11,19,D,1.34,gold,brass);
    halo(x,15,D+3.93,19,0xff6624);
    for(const X of [-318,-279,-225,-187])lamp(X,0,222,4.63);
  }

  work.place('west',market);
  for(const p of westFreightLines)freight(p);
  honglu();work.landmark(buildBrewery,siding);
}
