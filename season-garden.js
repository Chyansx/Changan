/* Island, outer lawn and the side channel share their shoreline equation
   with the grass scatter and the walking heights. All sizes are local metres. */
function buildSeasonGarden(kit,random,limb){
  const {T,geo,mat,put,box,patch,surfaceGeometry,roundBeam}=kit;
  const {sin,cos,PI,max,abs,sqrt}=Math,tau=2*PI;
  const {soil}=seasonPlan;
  const radius=a=>21.732+1.737*cos(a*4)+1.39*sin(a*3);
  function ring(u,v,inside){
    const a=u*tau;
    const rim=gardenBank(a,!inside);
    const r=inside?rim*(1-(1-v)**1.316):rim+(radius(a)-rim)*v**1.352;
    const x=r*sin(a),z=r*cos(a);
    const roll=inside?0:max(0,v-.934)*7.81;
    return [x,gardenHeight(x,z)-roll,z,x,z];
  }
  for(const inner of [true,false]){
    const key=inner?'islet':'meadow';
    patch(key,inner?212:344,inner?34:79,(u,v)=>ring(u,v,inner));
    put(key,0,0,0,1,1,1,0xc6d6ac,mat.turf);
  }
  // A few broad mossy shelves emerge between the dark water and the deck.
  for(let j=0;j<3;j++){
    const key='ledge'+j;
    geo[key]=new T.DodecahedronGeometry(.5,1);
    const p=geo[key].attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const m=.83+.21*cos(5*x+7.49*z+3.11*j)+.146*cos(11.3*y+6.6*z+3.27*x);
      p.setXYZ(i,x*m,.78*y+.068*sin((x-.67*z)*8.07+.97*j),z*m);
    }
    geo[key].computeVertexNormals();
  }
  function rock(x,y,z,w,h,d,j,angle){
    put('ledge'+(j%3),x,y,z,w,h,d,[0x7e9692,0x647977,0x899284][j%3],mat.stoneware,angle,.096*cos(angle));
  }
  for(const [x,z,size] of [[-6.923,4.181,.696],[7.571,-.472,.741],[-5.317,-6.142,1.184],
    [6.983,4.999,.513],[2.627,-6.423,.916],[-2.814,-.096,.308],[-2.06,-1.647,.317]]){
    for(let i=0;i<9;i++){
      const a=i*2.399,d=sqrt(i/9)*size*1.42;
      const X=x+d*sin(a),Z=z+d*cos(a),s=size*(1.86-.89*d/size);
      rock(X,gardenHeight(X,Z)+.067,Z,s*(1.61-.523*random()),s*(.66+random()),s*(.83+random()),i,a);
    }
  }
  for(let i=0;i<103;i++){
    const a=tau*random(),r=gardenBank(a,i%2)+.068*random();
    if(cos(a)>.945)continue;
    const s=.108+random()**2*.451;
    rock(sin(a)*r,.022,cos(a)*r,s*1.492,s*.642,s*.756,i,a+.41*random());
  }
  for(let i=0;i<51;i++){
    const x=5.172+10.761*(i*.618034%1);
    const {z,width}=creekBed(x);
    const side=i%2?1:-1;
    const s=.22+.77*(.56+.44*sin(i*31.463))**2;
    const Z=z+side*(width+.127+.084*cos(i));
    rock(x,gardenHeight(x,Z)+.047,Z,s*1.374,s,s*.692,i,.48*cos(i));
  }
  for(let i=0;i<14;i++){
    const x=16.721+.45*sin(i),z=-4.871+.394*i;
    const s=.22+.846*(.57+.43*sin(i*2.63))**2;
    rock(x,.191,z,s*1.253,s,s*.764,i,i*2.03);
  }
  // The crossing uses wide, level slabs. Their top face and the walk
  // controller share a constant clearance above the shallow channel.
  for(let i=0;i<5;i++){
    const z=3.459+.529*i,x=.131+.039*sin(i*2.61);
    const w=1.296+.214*random();
    put('plate',x,soil-.121,z,w,.37,.52,0xafa795,mat.stoneware,.024*cos(i));
    for(const s of [-1,1])box(x+s*(w/2-.06),soil+.066,z,.016,.009,.437,0xd7b461,mat.metal);
  }
  for(let i=0;i<8;i++){
    const z=6.11+.341*i,x=.163+.194*sin(i*1.324);
    put('plate',x,gardenHeight(x,z)-.012,z,.705+.35*random(),.064,.309,
      0xb2a798,mat.stoneware,.122*sin(i*.657));
  }

  // Blade tufts are shared by both banks. Scattering near the water edge
  // is denser, the middle of the path is kept clear.
  {
    const xyz=[],uv=[],tri=[];
    for(let j=0;j<11;j++){
      const a=j*2.4,d=.198*random(),h=.093+.131*random();
      const x=d*sin(a),z=d*cos(a),k=xyz.length/3;
      for(const [u,v] of [[-1,0],[1,0],[-.47,.68],[.47,.68],[0,1]]){
        xyz.push(x+.019*u*cos(a)+v*v*h*.762*sin(a),h*v,z-.019*u*sin(a)+v*v*h*.762*cos(a));
        uv.push(u,v);
      }
      tri.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);
    }
    geo.tuft=surfaceGeometry(xyz,uv,tri);kit.sheets.add('tuft');
    for(let i=0;i<2052;i++){
      const a=random()*tau,out=i%5!==0;
      const depth=.091+random()**2*(out?3.892:1.21);
      const r=gardenBank(a,out)+(out?1:-1)*depth;
      if(r>9.168)continue;
      const x=r*sin(a),z=r*cos(a);
      if((z>2.14&&abs(x)<.856)||(r<3.196&&abs(z)<.912&&x>-.97))continue;
      const y=gardenHeight(x,z)-.037,s=.271+random()*.769;
      if(y<.019)continue;
      put('tuft',x,y,z,s,s,s,0xceeb9c,mat.turf,random()*tau);
    }
  }
  // Stamen and petal instances are kept in bloom-sized groups. A winter
  // pond can retract them without hiding the unrelated wooden finials.
  geo.anther=geo.bead.clone();
  const lotus=createWaterLilies({...kit,put:(shape,...args)=>put(shape==='bead'?'anther':shape,...args)});
  for(let i=0;i<9;i++){
    const angle=.579+(i*2.4)%(tau-1.18),r=gardenBank(angle,false)+.583;
    lotus(r*sin(angle),.062,r*cos(angle),.096+.083*random(),false);
    for(let j=0;j<9;j++){
      const a=angle+(random()-.5)*.441,R=gardenBank(a,false)+.226+.67*random();
      const s=random()*.178+.08;
      put('lotusPad',R*sin(a),.007+random()*.021,R*cos(a),s,s,s,
        j%2?0x5a993a:0x529e68,mat.pad,random()*tau);
    }
  }
  const pine=createBonsai(kit,random,limb);
  for(const [x,z,s,d] of [[-7.625,4.251,.88,1],[7.211,-.314,.687,-1],[-5.437,-6.161,.677,-1],
    [3.39,-6.752,.811,1],[7.114,5.03,.476,-1]]){
    pine(x,gardenHeight(x,z),z,s,d);
  }
  // Lances grow from the nodes of leaning culms. Gaps between the stems
  // remain transparent from both the footbridge and the lower tea lawn.
  patch('bambooLeaf',2,4,(u,v)=>{
    const w=(u-.5)*sin(PI*v)**.671;
    return [w*.152,v*(.239-.503*v)+.247*sin(PI*v)-w*w*.041,.826*v,u,v];
  });
  for(let j=0;j<94;j++){
    const side=j<55;
    let x=side?17.046+random()*3.041:-10.478+random()*24.161;
    let z=side?1.29-random()*5.917:-16.61-random()*2.77;
    const radial=Math.hypot(x,z);
    const bank=Math.min(1,(radius(Math.atan2(x,z))-1.73)/radial);
    x*=bank;z*=bank;
    const h=5.5+random()*6.267,dx=random()*1.321-.77,dz=.917*(random()-.481);
    const at=t=>[x+dx*t*t,t*h-.35,z+dz*t*t];
    for(let k=0;k<12;k++){
      const a=k/12,b=(k+1)/12;
      roundBeam(at(a),at(b),.042-.023*a,0x688346,mat.twig);
      roundBeam(at(a),at(a+.006),.049-.023*a,0xaca758,mat.twig);
      if(k<3||random()<.37)continue;
      const y=random()*tau;
      const [u,v,w]=at(a),r=.4+random()*.46;
      const tip=[u+r*sin(y),v+.45,w+r*cos(y)];
      roundBeam(at(a),tip,.014,0x729544,mat.twig);
      for(let l=-2;l<=2;l++){
        const s=.414+.438*random();
        put('bambooLeaf',...tip,s,s,s,l%2?0x568649:0x749f57,mat.twig,y+.548*l,.281*l,random()*.788-.342);
      }
    }
  }
  // Rocks and narrow grasses at the edge of the bamboo grove.
  for(let j=0;j<88;j++){
    const a=1.112+j*2.782/88;
    const r=radius(a)-1.421-random()*2.273;
    const x=r*sin(a),z=r*cos(a),s=.344+random()*1.276;
    rock(x,.237,z,s*1.607,s*.927,s*1.673,j,a);
    for(let k=0;k<7;k++){
      const X=x+random()*1.719-.859,Z=z+random()*1.648-.824;
      put('tuft',X,gardenHeight(X,Z)-.034,Z,1.317,2.316,1.363,0x93ae67,mat.turf,k*2.399);
    }
  }
  // Three mountain silhouettes are modelled in depth. The nearer crags
  // interrupt the horizon without closing the bays under the eaves.
  for(let j=0;j<3;j++){
    const key='ridge'+j;
    patch(key,576,14,(u,v)=>{
      const a=tau*u,r=39+j*22+v*4+.991*sin(7*a)+1.411*cos(11*a+.353*j);
      const ridge=.92+.231*sin(6*a+j)+.136*sin(15*a+2*j)+.038*cos(53*a-2*j)+.009*cos(111*a);
      const h=(6.4+j*6.73)*ridge;
      return [r*sin(a),-2+(h+2)*v,r*cos(a),u*39,v];
    });
    put(key,0,0,0,1,1,1,0x536878,mat.backHill);
  }
}
