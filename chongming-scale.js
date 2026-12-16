// The two hangers carry a single bent lintel. All the rebates, including
// the two on the underside, turn at the same mitres as the timber.
function chongmingScale(work){
  const {geo,mat,put,sides,surfaceGeometry}=work;
  const {PI,atan2,sin,cos}=Math;
  const z=42.2,bronze=0x956137,gold=0xdbb16c;
  const casting=courtCasting(work,'scaleJadeCast');
  const spine=[[-4.438,13.382],[-2.746,14.257],[-1.461,14.628],
    [.75,14.96],[3.893,14.508],[4.771,14.304]];
  const angles=spine.slice(1).map(([x,y],i)=>atan2(y-spine[i][1],x-spine[i][0]));
  const joints=spine.map(([x,y],i)=>{
    const a=angles[i-1]??angles[0],b=angles[i]??a,m=(a+b)/2;
    const k=1/cos((b-a)/2);
    return [x,y,-sin(m)*k,cos(m)*k,1];
  });

  // The gilded shoes splay out above a shorter heel. Shearing their
  // sections along the timber keeps the top lip sharp at either slope.
  function shoe(side,along,skew,lift,scale){
    const [x,y,u,v]=joints[side<0?0:joints.length-1];
    return [x+side*along*v+lift*u,y-side*along*u+lift*v,
      scale*u+side*skew*v,scale*v-side*skew*u,scale];
  }
  const ends=sides.map(s=>[
    shoe(s,-.25,.32,0,1),shoe(s,-.226,.34,0,1.055),
    shoe(s,-.182,.36,0,1.055),shoe(s,-.166,.39,0,1.025),
    shoe(s,-.074,.58,.012,1.071),shoe(s,-.052,.64,.018,1.112),
    shoe(s,-.026,.67,.024,1.081)
  ]);
  const beam=[[ends[0][0],...joints.slice(1,-1),ends[1][0]]];
  // Each pair is a height and a half-depth. Split the skin at the steps
  // instead of laying thin coplanar trims on the lacquer.
  const rim=[[.165,0],[.165,.142],[.159,.169],[.144,.183],[.121,.1865],
    [.111,.1865],[.101,.174],[.09,.174],[.078,.18],[-.056,.18],
    [-.07,.175],[-.082,.175],[-.093,.1865],[-.124,.1865],
    [-.154,.163],[-.165,.141],[-.165,.091],[-.156,.077],[-.156,0]];
  function skin(name,paths,profile,color,kind,seal=false){
    const xyz=[],uv=[],idx=[],n=profile.length;
    for(const rows of paths)for(const face of sides){
      const reverse=face*(rows[1][0]-rows[0][0])<0;
      function tri(a,b,c){
        if(reverse)idx.push(a,c,b);
        else idx.push(a,b,c);
      }
      for(const [i,[x,y,u,v,d]] of rows.entries()){
        const k=xyz.length/3;
        for(const [j,[h,w]] of profile.entries()){
          xyz.push(x+h*u,y+h*v,face*w*d);
          uv.push(i/(rows.length-1),j/(n-1));
          if(i&&j){
            const b=k+j;
            tri(b-n-1,b-n,b);
            tri(b-n-1,b,b-1);
          }
        }
      }
      if(seal){
        const [x,y]=rows[rows.length-1],k=xyz.length/3;
        xyz.push(x,y,0);uv.push(.5,.5);
        for(let j=k-n;j<k-1;j++)tri(k,j,j+1);
      }
    }
    const key='scaleJade'+name;
    geo[key]=surfaceGeometry(xyz,uv,idx);
    put(key,0,0,z,1,1,1,color,kind);
  }
  skin('Crown',beam,rim.slice(0,6),0x31333b,mat.steel);
  skin('Rebate',beam,rim.slice(5,8),0x493d35,mat.steel);
  skin('Field',beam,rim.slice(7,12),0x211f29,mat.lacquer);
  skin('Chine',beam,rim.slice(11,17),0x1b283c,mat.steel);
  skin('Soffit',beam,rim.slice(16),0x151a27,mat.lacquer);
  skin('Cuff',ends.map(e=>e.slice(0,4)),rim,0x594738,mat.steel);
  skin('Heel',ends.map(e=>e.slice(3,5)),rim,bronze,mat.gilt);
  skin('Lip',ends.map(e=>e.slice(4)),rim,gold,mat.gilt,true);

  // Three chased leaves rising out of a small stud on either face.
  const a=angles[2],x0=-.035,y0=14.96+(x0-.75)*Math.tan(a);
  for(const face of sides){
    const fan=(x,y,w,d)=>[x0+x*cos(a)-y*sin(a),y0+x*sin(a)+y*cos(a),face*.18,w,d];
    for(const s of sides){
      casting.leaf([fan(.023*s,-.054,.005,.009),fan(.085*s,-.021,.025,.015),
        fan(.162*s,.028,.004,.005)],gold,mat.gilt);
    }
    casting.leaf([fan(0,-.053,.006,.009),fan(0,.022,.022,.018),
      fan(0,.108,.004,.012)],0xe8c87f,mat.gilt);
    put('bead',x0+.009,y0-.064,z+face*.183,.055,.043,.034,bronze,mat.gilt,0,a);
  }

  for(const s of sides)for(const face of sides){
    const [x,y,u,v]=joints[s<0?0:joints.length-1];
    const barb=(l,h,w,d)=>[x+s*l*v+h*u,y-s*l*u+h*v,face*d,w,.012];
    casting.leaf([barb(-.31,-.048,.003,.176),barb(-.203,-.028,.018,.187),
      barb(-.113,.02,.028,.184),barb(-.017,.112,.004,.19)],0xc89c59,mat.gilt);
  }

  // An oval link has two semicircular ends and straight cheeks. Its
  // centreline half-height is half a pitch plus the radius of the stock.
  const rod=.0185;
  function link(name,pitch){
    const xyz=[],uv=[],idx=[],radius=.0475,straight=pitch/2+rod-radius;
    const arcs=10,tube=8,rows=2*(arcs+1);
    for(let i=0;i<rows;i++){
      const t=i<=arcs?PI*i/arcs:PI*(i-1)/arcs;
      const y=i<=arcs?straight:-straight;
      for(let j=0;j<tube;j++){
        const b=2*PI*j/tube,r=radius+rod*cos(b);
        xyz.push(r*cos(t),y+r*sin(t),rod*sin(b));
        uv.push(i/rows,j/tube);
        const k=i*tube+j,l=i*tube+(j+1)%tube;
        const m=(k+tube)%(rows*tube),n=(l+tube)%(rows*tube);
        idx.push(k,m,n,k,n,l);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,idx);
  }
  const top=joints.map(([x,y,u,v])=>[x+.165*u,y+.165*v]);
  function saddle(x){
    const i=top.findIndex(([X])=>X>x)-1;
    return [top[i][1]+(x-top[i][0])*Math.tan(angles[i]),angles[i]];
  }
  function suspend(name,x,count){
    const crown=saddle(x)[0]+.205,neck=.027;
    const feet=sides.map(s=>{
      const X=x+s*.185,[y,slope]=saddle(X);
      put('plate',X,y+.009,z,.117,.047,.211,bronze,mat.gilt,0,slope);
      put('cap',X,y+.036,z,.091,.04,.122,0x564538,mat.steel,0,slope);
      for(const face of sides)
        put('bead',X,y+.031,z+face*.078,.026,.021,.026,gold,mat.gilt);
      return [X,y+.035,0,.036,.042];
    });
    casting.leaf([feet[0],[x-.107,crown-.035,0,.024,.026],
      [x,crown,0,neck,.022],[x+.107,crown-.035,0,.024,.026],feet[1]],
      0xbe955b,mat.gilt,[],7);
    const ceiling=17.78,pitch=(ceiling+.046-crown+neck-2*rod)/count;
    link(name,pitch);
    for(let i=0;i<count;i++){
      const yaw=(i%2?0:PI/2)+.16*sin(i*.37);
      put(name,x,crown-neck+(i+.5)*pitch,z,1,1,1,
        i%3===0?0x41434b:0x353842,mat.steel,yaw);
    }
    put('plate',x,ceiling-.002,z,.315,.056,.226,0x433c39,mat.steel);
    for(const s of sides)
      put('cap',x+s*.111,ceiling-.035,z,.04,.023,.04,bronze,mat.gilt);
  }
  suspend('scaleJadeWest',-2.924,18);
  suspend('scaleJadeEast',3.86,16);
  casting.finish(0,0,z);
}
