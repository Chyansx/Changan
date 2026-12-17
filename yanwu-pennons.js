// The rear stays carry the lanterns. Short outriggers put the three cloth
// rollers forward of both rails so the first turn clears the joinery.
function yanwuPennons(work){
  const {T,geo,mat,put,turned,sides,roundBeam,surfaceGeometry,sheets}=work;
  const {PI,sin,cos,min,max}=Math;
  const ground=yanwuPlan.track,beamY=20.33,postZ=-44.5,top=20.48,front=-43.9;
  const black=0x32353a,wood=0x512d25,bronze=0x86603a,gold=0xc39c59,jade=0x3c6561;
  const roller=front-.118;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function turn(name,profile,segments){
    turned(name,profile,segments);
    geo[name].normalizeNormals();
  }
  turn('ywpnBase',[[.48,0],[.48,.13],[.413,.194],[.39,.37],[.306,.448],[.096,.472]],10);
  turn('ywpnSocket',[[.158,-.23],[.228,-.21],[.228,-.167],[.197,-.14],
    [.197,.12],[.239,.146],[.239,.19],[.148,.21]],10);
  turn('ywpnButton',[[.092,0],[.161,.031],[.158,.085],[.097,.119],[.089,.181],[.003,.267]],8);
  for(const x of [3,10.13,18]){
    put('ywpnBase',x,ground,postZ,1,1,1,0x776a5d,mat.stoneHall);
    put('cap',x,9.98,postZ,.446,21.64,.446,wood,mat.lacquer);
    for(const y of [ground+.612,9.33,19.53,beamY]){
      put('ywpnSocket',x,y,postZ,1.14,.91,1.14,black,mat.steel);
      put('pole',x,y+.075,postZ,.463,.047,.463,bronze,mat.gilt);
    }
    put('ywpnButton',x,20.795,postZ,1.14,1.18,1.14,bronze,mat.gilt);
    // Inclined shores have separate, flared stone shoes on the outer side.
    const heel=postZ-2.37;
    put('ywpnBase',x,ground,heel,.77,.74,.77,0x716359,mat.stoneHall);
    roundBeam([x,ground+.23,heel],[x,9.33,postZ],.119,wood,mat.lacquer,'pole');
    for(const dir of sides){
      if((x===3&&dir<0)||(x===18&&dir>0))continue;
      roundBeam([x,17.92,postZ],[x+dir*1.72,19.53,postZ],.068,black,mat.steel,'pin');
    }
  }
  for(const [y,r] of [[beamY,.116],[19.53,.08]]){
    roundBeam([2.31,y,postZ],[18.79,y,postZ],r,wood,mat.lacquer,'pole');
    for(const s of sides)put('ywpnButton',s<0?2.352:18.757,y,postZ,
      r*9.7,1.08,r*9.7,bronze,mat.gilt,0,-s*PI/2);
  }

  // Woven borders and lamp ribs use adjacent triangles on one continuous
  // surface. Share the normals across changes of finish, even on a fold.
  function skin(name,xyz,uv,groups,both=false){
    const body=surfaceGeometry(xyz,uv,groups.flat());
    groups.forEach((indices,i)=>{
      const part=name+i,g=geo[part]=new T.BufferGeometry();
      for(const [k,v]of Object.entries(body.attributes))g.setAttribute(k,v);
      g.setIndex(indices);
      if(both)sheets.add(part);
    });
  }

  // Rounded paper gores between seven thin bamboo splints. Ends disappear
  // inside the turned rims. The cord goes straight through each shade.
  const xyz=[],uv=[],panels=[[],[]];
  const ribs=7,cols=ribs*3;
  for(let j=0;j<=6;j++){
    const b=j/3-1,r=.175+.296*(1-b*b)**.75;
    for(let i=0;i<cols;i++){
      const a=2*PI/ribs*(Math.floor(i/3)+[-.031,.031,.5][i%3]);
      const d=r*(i%3===2?1.042:1);
      const k=j*cols+i,l=j*cols+(i+1)%cols;
      xyz.push(sin(a)*d,b*.548,cos(a)*d);
      uv.push(a/(2*PI),j/6);
      if(j)panels[i%3===0?1:0].push(k-cols,l-cols,k,k,l-cols,l);
    }
  }
  skin('ywpnLamp',xyz,uv,panels);
  turn('ywpnDrop',[[.004,-.612],[.115,-.571],[.076,-.286],[.03,-.196],
    [.082,-.113],[.051,-.026],[.018,0]],8);
  for(const [x,count,phase]of [[6.94,5,.25],[8.93,6,1.41],[11.19,5,3.07],[13.46,6,4.52]]){
    const z=postZ-.881;
    roundBeam([x,beamY,postZ],[x,beamY,z-.077],.069,black,mat.steel,'pin');
    roundBeam([x,19.53,postZ],[x,beamY,z],.05,bronze,mat.gilt,'pin');
    let eye=[x,beamY,z];
    for(let j=0;j<count;j++){
      const y=18.69-j*1.464+.043*sin(phase+j);
      const X=x-.09*j-.06*sin(phase+j*.81),Z=z+.086*cos(phase+j);
      const r=.983+.039*sin(phase+2*j),a=.27*j+phase;
      roundBeam(eye,[X,y+.575*r,Z],.029,black,mat.hide);
      put('ywpnLamp0',X,y,Z,r,r,r,j%2?0xd4bf96:0xdfcba5,mat.felt,a);
      put('ywpnLamp1',X,y,Z,r,r,r,0x997147,mat.hide,a);
      for(const s of sides){
        put('pin',X,y+s*.548*r,Z,.458*r,.098*r,.458*r,0x664630,mat.lacquer,a);
        put('pin',X,y+s*.6*r,Z,.245*r,.077*r,.245*r,gold,mat.gilt,a);
      }
      put('pin',X,y,Z,.114*r,1.345*r,.112,0xedb66d,mat.lamp,a);
      eye=[X,y-.598*r,Z];
    }
    put('ywpnDrop',...eye,1,1.1,1,0x913b26,mat.felt);
  }

  // A fan of leaves, a hollow sun and a pair of opposed scrolls. All three
  // are socketed onto the rear spar, clear of the moving fabric sleeve.
  geo.ywpnEye=new T.TorusGeometry(.117,.028,5,12);
  geo.ywpnSun=new T.TorusGeometry(.425,.058,6,24);
  turn('ywpnCrown',[[.118,0],[.264,.078],[.224,.151],[.14,.197],[.131,.358],
    [.232,.422],[.427,.463],[.431,.536],[.298,.564],[.084,.585]],12);
  function hardware(id,x,w){
    const mount=postZ+.029;
    const axle=w/2+.143,pivot=top+.011;
    roundBeam([x-axle-.085,pivot,roller],[x+axle+.085,pivot,roller],.108,black,mat.steel,'pole');
    for(const s of sides){
      const p=x+s*axle;
      roundBeam([p,beamY,postZ],[p,pivot,roller],.083,black,mat.steel,'pin');
      put('ywpnEye',p,pivot,roller,1,1,1,gold,mat.gilt,PI/2);
      put('ywpnButton',p+s*.056,pivot,roller,.78,.9,.78,bronze,mat.gilt,0,-s*PI/2);
      put('ywpnSocket',p,beamY,postZ,.725,.448,.725,bronze,mat.gilt,0,PI/2);
    }
    put('ywpnCrown',x,beamY,mount,1,1,.73,black,mat.steel);
    put('pole',x,beamY+.434,mount,.783,.047,.571,gold,mat.gilt);
    const cast=courtCasting(work,'ywpnChased'+id+'_');
    if(id===0){
      cast.pair([[.098,.521,0,.127,.096],[.22,.93,.041,.093,.068],
        [.273,1.49,.051,.092,.057],[.483,1.892,-.063,.012,.013]],jade,mat.china,[[0,.018,gold]],2);
      cast.pair([[.23,.52,0,.09,.078],[.46,1.119,-.012,.076,.056],
        [.82,1.486,-.046,.012,.015]],bronze,mat.gilt,[],2);
      cast.pair([[.126,.645,.069,.083,.05],[.478,.868,.098,.137,.064],
        [.696,.704,.023,.088,.054],[.864,.523,-.083,.014,.021]],black,mat.steel,[],2);
    }else if(id===1){
      put('ywpnSun',x,beamY+1.231,mount,1,.957,1,gold,mat.gilt);
      cast.pair([[.055,.46,0,.085,.065],[.481,.71,.023,.124,.067],
        [.726,.849,.026,.057,.055],[.813,.798,-.043,.012,.018]],bronze,mat.gilt,[],2);
      cast.leaf([[0,.511,0,.125,.095],[0,.878,.065,.069,.046],[-.103,1.12,.074,.148,.085],
        [.079,1.486,.061,.012,.012]],jade,mat.china,[[0,.015,gold]],2);
      put('ywpnButton',x,beamY+1.64,mount,.824,1.35,.824,bronze,mat.gilt);
    }else{
      cast.pair([[.073,.519,0,.148,.081],[.26,.928,0,.206,.115],[.551,1.173,-.045,.157,.102],
        [.862,1.102,-.137,.086,.055],[1.046,.943,-.217,.014,.016]],jade,mat.china,[[.23,.023,gold]],2);
      cast.pair([[.177,.604,.097,.083,.066],[.487,.73,.106,.133,.067],
        [.677,.934,.025,.013,.012]],bronze,mat.gilt,[],2);
      cast.leaf([[0,.54,0,.119,.092],[0,1.027,.023,.122,.092],
        [-.134,1.278,.011,.147,.079],[-.427,1.54,-.061,.014,.016]],black,mat.steel,[],2);
    }
    cast.finish(x,beamY,mount);
  }

  function pennon(id,x,width,dye,trim,stations){
    hardware(id,x,width);
    const path=new T.CatmullRomCurve3([[x,top,front],[x,top-.31,front],...stations]
      .map(([X,Y,Z])=>new T.Vector3(X-x,Y-top,Z-front)));
    const length=path.getLength(),phase=id*1.86;
    const P=[],UV=[],grid=[],cloth=[[],[],[]],rows=[],flowers=[];
    // The local warp follows the three-dimensional centreline. The weft
    // starts level at the roller, twists in the gust and narrows at the tip.
    function frame(s){
      const t=s/length;
      const p=path.getPointAt(t),v=path.getTangentAt(t);
      const u=new T.Vector3(-v.y,v.x,0).normalize(),free=ease(s/1.82);
      u.applyAxisAngle(v,free*(.249*sin(8*t+phase)+.151*sin(17*t-.47*phase)));
      const n=new T.Vector3().crossVectors(v,u);
      const half=width*.5*(1-.103*ease(t/.72)-.493*ease((t-.767)/.233));
      return {p,v,u,n,half,s,free};
    }
    function vertex({p,v,u,n,half,s,free},q,fold=0,bump=0){
      const end=ease((s/length-.802)/.198);
      const along=end*(.183*q+.063*sin(5*q+phase)+.174*q*q);
      const a=PI*q+.277*sin(1.16*s+q+phase);
      const ripple=free*half*(.092*sin(1.53*a+.57*s)+.038*sin(3.43*a-.63*s+phase)
        +.072*q*q+.039*cos(.93*s)*q);
      const across=q*half+q*[0,.007,-.022][fold];
      const lift=ripple+bump-[0,.014,.028][fold];
      const point=p.clone().addScaledVector(u,across).addScaledVector(n,lift).addScaledVector(v,along);
      P.push(point.x,point.y,point.z);
      UV.push(.5+.5*q,-s/width);
      return P.length/3-1;
    }
    const selvedge=[-1,-1,-1,-.913,-.861,-.657,-.42,-.21,0,.21,.42,.657,.861,.913,1,1,1];
    const stride=selvedge.length,mid=(stride-1)/2;
    // The sleeve turns back under the axle. Its rear lip and both rolled
    // edges remain visible when looking up from behind the wall.
    for(let i=10;i>0;i--){
      const a=i*PI/6,f=frame(0);
      f.p.set(0,.118*sin(a),.118*(cos(a)-1));
      f.n.set(0,sin(a),cos(a));f.s=-.118*a;
      rows.push(f);
    }
    // Reserve a square of warp for each roundel, with four spans per side.
    // Joining the rings to those vertices avoids floating decals at a fold.
    let prev=0;
    for(const d of [2.41,7.11,11.73,length]){
      const r=d<length ? .42*frame(d).half : 0;
      const steps=Math.ceil((d-r-prev)/.423);
      for(let j=0;j<steps;j++)rows.push(frame(prev+(d-r-prev)*j/steps));
      if(r){
        flowers.push({row:rows.length+2,d,r});
        // The last station also starts the next span.
        for(let j=-2;j<2;j++)rows.push(frame(d+r*j/2));
        prev=d+r;
      }
    }
    rows.push(frame(length));
    rows.forEach((f,j)=>{
      const flower=flowers.find(({row})=>j>row-2&&j<=row+2);
      for(let i=0;i<stride;i++){
        const k=grid.length;
        const hole=flower&&Math.abs(j-flower.row)<2&&Math.abs(i-mid)<2&&(i!==mid||j!==flower.row);
        grid.push(hole?-1:vertex(f,selvedge[i],max(0,2-i,i-stride+3)));
        if(!i||!j||(flower&&i>mid-2&&i<=mid+2))continue;
        const edge=min(i-1,stride-1-i);
        const band=edge<3?1:edge===3?2:0;
        cloth[band].push(grid[k-stride-1],grid[k-1],grid[k],grid[k-stride-1],grid[k],grid[k-stride]);
      }
    });
    for(const {row,d,r}of flowers){
      let rim=[];
      for(let i=0;i<16;i++){
        const a=i*PI/8,c=cos(a),s=sin(a),k=2/max(Math.abs(c),Math.abs(s));
        rim.push(grid[(row-Math.round(s*k))*stride+mid+Math.round(c*k)]);
      }
      for(const [outer,inner,band,rise]of [[.947,.947,0,.004],[.793,.793,2,.009],
        [.701,.324,1,.005],[.163,.163,2,.014]]){
        const ring=[];
        for(let i=0;i<16;i++){
          const a=i*PI/8,k=i%2?inner:outer;
          ring.push(vertex(frame(d-r*k*sin(a)),.42*k*cos(a),0,rise));
        }
        for(let i=0;i<16;i++){
          const j=(i+1)%16;
          cloth[band].push(rim[i],rim[j],ring[i],ring[i],rim[j],ring[j]);
        }
        rim=ring;
      }
      const centre=grid[row*stride+mid];
      for(let i=0;i<16;i++)cloth[1].push(rim[i],rim[(i+1)%16],centre);
    }
    const name='ywpnSilk'+id+'_';
    skin(name,P,UV,cloth,true);
    [dye,trim,0xc8a86c].forEach((colour,i)=>put(name+i,x,top,front,1,1,1,colour,mat.felt));
  }
  pennon(0,9,1.22,0x568785,0x284e51,[
    [8.52,19.12,-43.64],[7.38,17.04,-43.18],[5.98,15.77,-42.98],
    [3.52,14.4,-43.02],[2.5,12.72,-43.21],[1.84,10.43,-43.36],
    [.51,8.84,-42.86],[-1.62,7.44,-42.73]
  ]);
  pennon(1,13,1.45,0x245654,0x193b40,[
    [12.49,19.27,-43.63],[11.81,18.19,-43.24],[11.18,15.94,-42.96],
    [10.47,14.93,-42.63],[8.46,13.43,-42.52],[7.54,12.09,-42.63],
    [6.61,9.87,-42.42],[5.46,8.38,-42.11],[3.77,7.19,-42.04]
  ]);
  pennon(2,16.5,1.54,0x9b4837,0x582f2a,[
    [16.08,19.05,-43.74],[15.24,17.27,-43.55],[14.4,15.84,-43.11],
    [12.95,14.43,-42.5],[10.49,13.04,-41.83],[9.09,11.63,-41.41],
    [8.25,9.65,-41.08],[7.58,8.24,-40.99],[6.26,6.83,-41.43]
  ]);
}
