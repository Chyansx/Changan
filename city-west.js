// The western station is a through building. The four lines share its deck
// and diverge to the river, warehouse yards, inner street and south market.
const westFreightLines=[
  [[-792,23,-33],[-892,24,-42],[-1010,23,-37],[-1128,22,-36]],
  [[-792,23,-33],[-741,25,-63],[-667,27,-111],[-551,24,-134],[-453,21,-149]],
  [[-792,23,-33],[-710,26,-44],[-545,30,-63],[-340,26,-66],[-134,26,-73],[-91,24,-85],[-46,22,-85]],
  [[-792,23,-33],[-744,25,24],[-672,28,74],[-565,27,92],[-441,29,140],[-392,22,197]]
];

function buildWestWards(work){
  const {T,put,box,beam,halo,level,ring,span,deck,building,row,
    sides,wood,brass,stone,slate,wine,red,timber,jade,tile,gold,amber,
    light,random}=work;
  const {sin,cos,PI}=Math,turn=PI/2;
  const scarlet=0xc43821,orange=0xf99538;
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
    // The original clock tower, station and tea houses now fill the
    // central frontage and through street. Retain the outer two rows.
    for(const s of sides){
      for(const d of [53,80]){
        row(rand,x+s*d,-76,x+s*d,-7,17,3,s===1?tile:jade);
        row(rand,x+s*d,12,x+s*d,71,18,3,s===1?jade:tile);
      }
      for(let i=0;i<9;i++){
        const X=x+s*(22+i*7);
        put('tile',X,3.69,1,6.44,1.16,5.72,i%3?scarlet:0xd38a36,3);
        box(X,1.2,1,5.4,2.4,4.2,wine,wood);
        box(X,2.8,1,5.2,.83,4,amber,2);
      }
    }
    for(const [a,b] of [[-345,-263],[-242,-156],[-530,-464],[-451,-378]])
      row(rand,a,-103,b,-103,16,2);
    for(const X of [-514,-485,-438,-407,-384]){
      row(rand,X,-76,X,-5,19,2);
      row(rand,X,13,X,69,18,2,jade);
    }
  }

  work.place('west',market);
  for(const p of westFreightLines)freight(p);
  work.landmark(buildHonglu,[],hongluSector);
  work.landmark(buildBrewery,siding);
}
