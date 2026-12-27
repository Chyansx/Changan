// The western station is a through building. The four lines share its deck
// and diverge to the river, warehouse yards, inner street and south market.
const westFreightLines=[
  [[-792,23,-33],[-892,24,-42],[-1010,23,-37]],
  [[-792,23,-33],[-741,25,-63],[-667,27,-111],[-551,24,-134]],
  [[-792,23,-33],[-710,26,-44],[-545,30,-63],[-340,26,-66],[-134,26,-73],[-91,24,-85]],
  [[-792,23,-33],[-744,25,24],[-672,28,74],[-565,27,92],[-441,29,140]]
].map((points,i)=>{
  const yard=freightYards[i],{x,y,z}=yard;
  const curve=new THREE.CatmullRomCurve3([...points,[x,y,z]].map(p=>new THREE.Vector3(...p)));
  const n=Math.ceil(curve.getLength()/10),pts=curve.getSpacedPoints(n);
  // Bring the approach down before it reaches the side aisles.
  // The final span sits flush with both halves of the unloading floor.
  for(let j=1;j<4;j++)pts[n-j].y=y+(pts[n-4].y-y)*(j-1)/3;
  // The service walks bypass the stopped cars on both sides. Measure the
  // chord across both carriages so the planks meet even on a bend.
  const first=Math.floor(.66*n),A=pts[first],B=pts[first+2];
  const a=Math.atan2(A.z-B.z,B.x-A.x),length=Math.hypot(B.x-A.x,B.z-A.z);
  const c=Math.cos(a),s=Math.sin(a),grade=(B.y-A.y)/length;
  const point=(u,v,h=0)=>[A.x+u*c+v*s,A.z-u*s+v*c,A.y+u*grade+h];
  return {yard,n,pts,first,point,length,a,grade};
});

function buildWestWards(work){
  const {put,box,beam,halo,level,span,building,row,
    sides,wood,brass,stone,slate,wine,red,timber,jade,tile,gold,amber,
    light,random}=work;
  const {sin,cos,PI}=Math,turn=PI/2;
  const scarlet=0xc43821,orange=0xf99538;
  const siding=[];
  function station(kit,yard){
    const {x,y,z,a}=yard;
    const {level,box,put}=kit,w=16;
    for(const s of sides){
      const X=x+s*Math.sin(a)*6,Z=z+s*Math.cos(a)*6;
      level(X,0,Z,6,y,3.5,slate,stone,a);
      level(X,y-6,Z,6.51,4.1,3.9,orange,2,a);
      level(X,y-2,Z,8.4,1.35,4.7,red,wood,a);
    }
    box(x,y-.84,z,19,1.16,w+2,wine,wood,a);
    box(x,y-.21,z,19.67,.27,w+2.6,0x694334,wood,a);
    for(const s of sides){
      const X=x+s*Math.sin(a)*6.8,Z=z+s*Math.cos(a)*6.8;
      for(let i=-2;i<=2;i++){
        const px=X+i*3.92*cos(a),pz=Z-i*3.92*sin(a);
        level(px,y,pz,.69,6.8,.69,red,wood,a);
      }
    }
    put('roof',x,y+6.7,z,24,4.5,19,jade,3,a);
    kit.near(x,z,d=>freightStation(d,x,y,z,a,breweryStock(d)));
    freightStairs(kit,yard);
  }
  function freight(line){
    const {n,pts,yard,first}=line,south=yard.id==='casks';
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
    if(south)siding.push(kit=>station(kit,yard));
    else station(work,yard);
    freightBypass(work,line);
    for(const j of [first,first+1]){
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
  buildFreightHub(work);
  westFreightLines.forEach(freight);
  work.landmark(buildHonglu,[],hongluSector);
  work.landmark(buildBrewery,siding);
}
