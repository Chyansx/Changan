/* One curved outline drives the lawn, cut stone, gilt rail, channel
   coordinates, contact shadow and flower-cup positions of each island. */
function buildGarden(kit,field,lamps,trees,random){
  const {T,geo,mat,put,box,pole,joinery,roundBeam,line,turned,sides,brass,bronze,gold,
    red,lacquer,jade}=kit;
  const {sin,cos,PI,abs,sqrt}=Math;
  const {lawn,bridges}=quchi;
  const {metal,porcelain}=mat;
  const outlines=[
    [[-24,17.03],[-17,14.11],[-9.81,15.49],[-6.31,15.21],quchi.cup,[4.54,14.19],
      [9.58,15.93],[12.08,22.87],[9.35,27.87],[1.39,29.84],[-12.42,29.28],[-20.27,25.25]],
    [[-17,-2],[-13,-7],[-6.6,-7.6],[.31,-4],[1.76,1],[.09,4.2],[-3.7,5.7],
      [-6.96,8.68],[-11.7,7.09],[-16.35,4.22]],
    [[8.57,-.15],[12.14,-6.62],[17.74,-6.15],[23.09,-8.97],[30,-4.45],[30.35,6.42],
      [27,10.15],[20.37,9.57],[14.13,12.47],[9.73,9.6],[11.72,5.86]],
    [[-33.61,-11.81],[-28.51,-18.62],[-21.45,-20.01],[-15.81,-16.77],[-15.54,-12.63],
      [-21.39,-7.46],[-20.62,2.12],[-25.56,6.3],[-30,3.39]],
    [[15.46,20.04],[21.86,14.89],[28.28,15.76],[29.53,22.28],[26.56,26.93],[18.22,27.06]],
    [[-9.32,-19.34],[-7.21,-24.81],[3.68,-26.62],[9.94,-22.9],[11.76,-15.63],
      [6.62,-12.23],[-.62,-11.356],[-6.27,-11.38],[-10.76,-14.16]]
  ];
  // Build strips in one batch per material. Each has its own cross section
  // including the lip that separates the blue water from the stone edging.
  const strips=new Map();
  function ribbon(points,profile,k,color){
    if(!strips.has(k))strips.set(k,{xyz:[],idx:[],uv:[],color});
    const {xyz,idx,uv}=strips.get(k),cols=profile.length;
    for(let i=0;i<points.length;i++){
      const {x,z,nx,nz,d}=points[i];
      for(let j=0;j<cols;j++){
        const [offset,y,v]=profile[j],id=xyz.length/3;
        xyz.push(x+nx*offset,y,z+nz*offset);
        uv.push(d,v);
        if(i&&j)idx.push(id-cols-1,id-1,id,id-cols-1,id,id-cols);
      }
    }
  }
  const blades={xyz:[],uv:[],idx:[]};
  // Curved meadow masks have no rectangular bounding planes. Each blade in
  // the near strip is rooted behind the metal edging and bends away from it.
  function tuft(x,z,h,angle){
    const {xyz,uv,idx}=blades;
    for(let b=0;b<4;b++){
      const a=angle+2.4*b,r=.012+.054*random();
      const X=x+sin(a)*r,Z=z+cos(a)*r;
      const w=.0029+random()*.0041,H=h*(.56+.54*random()),k=xyz.length/3;
      xyz.push(X-w*cos(a),lawn-.006,Z+w*sin(a),X+w*cos(a),lawn-.006,Z-w*sin(a),
        X+sin(a)*H*.57,lawn+H,Z+cos(a)*H*.57);
      uv.push(.02,0,.09,.01,.96,1);idx.push(k,k+1,k+2);
    }
  }
  function island(coords,index){
    const curve=new T.CatmullRomCurve3(coords.map(([x,z])=>new T.Vector3(x,0,z)),true);
    const len=curve.getLength(),count=Math.ceil(len/.167);
    curve.arcLengthDivisions=count*2;
    const points=curve.getSpacedPoints(count);
    const normals=points.map((p,i)=>{
      const a=points[(i+count-1)%count],b=points[(i+1)%count];
      const r=Math.hypot(b.z-a.z,b.x-a.x);
      return {x:p.x,z:p.z,nx:(a.z-b.z)/r,nz:(b.x-a.x)/r,d:len*i/count};
    });
    const at=(t,o=0)=>{
      const i=((t%1+1)%1)*count,a=normals[Math.floor(i)],b=normals[Math.ceil(i)];
      const f=i%1;
      return [(a.x+o*a.nx)*(1-f)+(b.x+o*b.nx)*f,(a.z+o*a.nz)*(1-f)+(b.z+o*b.nz)*f];
    };
    field.shore(normals.map(p=>[p.x,p.z]));
    ribbon(normals,[[-.354,-.16,0],[-.584,.174,.34],[-.606,.474,.7],
      [-.663,.518,.78],[-.672,.592,.86],[-.596,.653,1],[.448,.651,1]],porcelain,0xcdbb8a);
    ribbon(normals,[[-.671,.582,0],[-.69,.599,.28],[-.685,.628,.72],[-.654,.635,1]],metal,brass);
    ribbon(normals,[[-.564,.65,0],[-.37,.711,.42],[-.304,.71,.75],[-.278,.665,1]],metal,brass);
    ribbon(normals,[[.288,.665,0],[.304,.707,.37],[.372,.714,.63],[.494,.675,1]],metal,brass);
    ribbon(normals,[[-.296,.691,0],[-.25,.682,.085],[.25,.682,.915],[.296,.691,1]],mat.channel,0x0c91ba);
    const polygon=new T.Shape(normals.slice(0,-1).map(({x,z,nx,nz})=>new T.Vector2(x+.444*nx,-z-.444*nz)));
    const name='meadow'+index;
    geo[name]=new T.ShapeGeometry(polygon).rotateX(-PI/2);
    put(name,0,lawn,0,1,1,1,0x84a64e,mat.turf);
    for(let i=0;i<count;i++){
      const {x,z,nx,nz}=normals[i];
      if(z< -9.6||abs(x)>20||z>26)continue;
      const close=z>12.3&&z<17.4&&abs(x)<5;
      const number=close?23:2.5+4*random();
      for(let j=0;j<number;j++){
        const o=.49+random()**1.7*(close?1.01:.49),k=(random()-.5)*.198;
        tuft(x+nx*o+nz*k,z+nz*o-nx*k,.016+.056*random(),j*.71);
      }
    }
    return at;
  }
  const banks=outlines.map(island);
  for(const [k,{xyz,idx,uv,color}] of strips){
    const name='revetment'+k;
    geo[name]=kit.surfaceGeometry(xyz,uv,idx);
    kit.sheets.add(name);
    put(name,0,0,0,1,1,1,color,k);
  }
  geo.grass=kit.surfaceGeometry(blades.xyz,blades.uv,blades.idx);
  kit.sheets.add('grass');
  put('grass',0,0,0,1,1,1,0x89a840,mat.turf);

  // Carpentry is measured along the chord. The two decks share the same
  // section and hardware, with a slightly different rise and span.
  turned('postBud',[[0,0],[.079,0],[.089,.028],[.072,.06],[.112,.112],
    [.092,.166],[.061,.184],[0,.247]],16);
  function footbridge(b){
    const {x,z,dx,dz,length}=b;
    const turn=Math.atan2(dx,dz);
    const at=(t,k=0,h=0)=>[x+dx*length*t+k*dz,lawn+h+archRise(b,t),z+dz*length*t-k*dx];
    const steps=38;
    field.pool(x+dx*length*.5,z+dz*length*.5,dx?5:1.72,dx?1.72:5,'shade',.84);
    for(let i=0;i<steps;i++){
      const t=(i+.5)/steps,slope=Math.atan((4*b.rise*(1-2*t))/length);
      // Allow the seams to overlap slightly on the curved deck.
      box(...at(t,0,-.086),2.55,.201,length/(steps*cos(slope))+.014,
        i%4===2?0xc66a37:0xb65a36,0,turn,0,-slope);
      for(const s of sides){
        const [X,Y,Z]=at(t,s*.972,.017);
        pole(X,Y,Z,.023,.012,bronze,metal);
      }
    }
    for(const s of sides){
      const f=(t,h,o=0)=>at(t,s*(1.2+o),h);
      for(const [h,r,c,k] of [[-.191,.213,lacquer,0],[-.29,.097,red,0],
        [-.369,.048,bronze,metal],[.128,.083,red,0],[.499,.057,lacquer,0],
        [.538,.025,brass,metal],[.91,.092,red,0],[.969,.051,brass,metal]]){
        line(t=>f(t,h),32,r,c,k);
      }
      for(let i=0;i<=6;i++){
        const t=i/6,wide=i===0||i===6;
        const w=wide?.277:.196;
        joinery(...f(t,.432),w,1.26,w,lacquer,0,turn);
        for(const y of [.093,.806,1.019])joinery(...f(t,y),w+.056,.062,w+.056,brass,metal,turn);
        put('postBud',...f(t,1.046),1,1,1,brass,metal);
        if(!i)continue;
        const u=(i-.5)/6;
        for(const j of sides){
          const a=u+j*.052;
          box(...f(a,.347),.094,.381,.118,red,0,turn);
          roundBeam(f(u+j*.019,.215),f(a,.481),.037,brass,metal);
          roundBeam(f(u,-.469),f(u+j*.064,-.131),.091,lacquer);
        }
        const [A,B,C]=f(u,.35);
        put('plate',A,B,C,.242,.198,.198,bronze,metal,turn,0,PI*.25);
        put('orb',A,B,C,.281,.134,.134,jade,metal,turn);
        const [U,V,W]=f(u,-.293,.198);
        put('bead',U,V,W,.112,.112,.112,gold,metal);
      }
    }
  }
  bridges.forEach(footbridge);

  const lily=createWaterLilies(kit);
  for(const [x,z,n,w] of [[-2.18,10.63,16,.37],[4.61,6.31,15,.432],[8.69,4.2,12,.41],
    [16.18,11.79,12,.37],[-10.97,10.05,17,.49],[-13.47,10.89,11,.365],[-16.09,7.49,15,.44],
    [5.83,12.63,11,.331],[-.13,-9.58,20,.45],[-13.5,-11,13,.51],[5.26,-4.76,16,.37],
    [16.24,16.86,19,.52],[-20.11,10.57,20,.6],[-6.51,-10.23,11,.46],[.21,12.93,9,.28]]){
    for(let i=0;i<n;i++){
      const a=i*2.3999,s=w*(.49+random()*.66),r=w*(.32+sqrt(i)*.91);
      const X=x+r*cos(a),Z=z+r*sin(a);
      put('lotusPad',X,.014+random()*.036,Z,s,s,s,i%4===1?0xa5bd5b:0x549456,mat.pad,a,.09*cos(a),.084*sin(a));
      field.pool(X,Z,s*1.28,s*1.2,'shade',.68);
    }
    if(n>13){
      const h=.177+w*.4;
      pole(x,h*.5,z,.013,h,0x488955);
      lily(x,h,z,w*.545,false);
    }
  }
  // Lamp pools are drawn into a small world-space irradiance map, shared
  // with the water. A lamp by the bank lights both the grass and the ripples.
  for(const [x,z,s] of [[-9.91,17.54,1],[-4.4,16.9,.95],[2.66,16.25,.9],[-.84,20.23,1],
    [-9.32,6.16,.89],[-5.12,5.49,.98],[-2.24,-3.02,.85],[-.163,2.64,.8],
    [11.44,-2.3,.92],[13.48,5.81,1],[21.21,7,.97],[-3.74,-13.65,.99],[6.7,-13.63,1.06],
    [-14.06,-3.61,.88],[-22.39,-8.78,1.3],[18.98,18.26,1.02],[-17.6,18.64,1],
    [-17.58,24.62,.92],[-2.98,27.72,.98],[4.55,27.33,.98],[8.47,21.62,1.14]]){
    lamps.path(x,lawn,z,s,.137*x);
  }
  trees.blossoms(-11.92,lawn,2.88,1);
  for(const [x,z,s,dir] of [[-18.9,20,.66,1],[6.94,23.33,.76,-1],[-13.67,-1.9,.51,-1],
    [18.71,7.31,.67,-1],[20.356,-3.622,.762,1],[-25.83,-4.63,.96,1],[24.13,20.36,.79,-1]]){
    trees.pine(x,lawn,z,s,dir);
  }
  return banks;
}
