// An actual circular reveal through the plaster. Both the deep muntins and
// the cloud-shaped bronze insert are visible from inside and from the porch.
function xuanduMoonWindow(a){
  const {T,geo,mat,put,line,box,sides}=a,p=xuanduPaint;
  const {PI,cos,sin,sqrt}=Math;
  const z=xuanduPlan.home.front,Y=1.912,r=1.433;
  const rect=new T.Shape(),opening=new T.Path();
  rect.moveTo(-2.181,-Y);rect.lineTo(-2.181,3.984-Y);
  rect.lineTo(2.181,3.984-Y);rect.lineTo(2.181,-Y);rect.closePath();
  opening.absarc(0,0,1.559,0,PI*2,false);rect.holes.push(opening);
  function panel(name,path,depth,bevel,colour,kind){
    // A full arc ends within round-off of its first point. Weld that
    // seam before bevelling so the final side wall retains valid normals.
    const clean=loop=>{
      const pts=loop.getPoints(52).filter((v,i,a)=>!i||v.distanceToSquared(a[i-1])>1e-11);
      if(pts[0].distanceToSquared(pts.at(-1))<1e-11)pts.pop();
      return pts;
    };
    const rim=new T.Shape(clean(path));
    rim.holes=path.holes.map(h=>new T.Path(clean(h)));
    geo[name]=new T.ExtrudeGeometry(rim,{depth,bevelEnabled:true,bevelSegments:2,
      bevelThickness:bevel,bevelSize:bevel,curveSegments:52});
    put(name,0,Y,z-depth/2,1,1,1,colour,kind);
  }
  panel('xtRoundWall',rect,.202,.009,p.pale,mat.plaster);
  put('drum',0,Y,z,2.882,.021,2.882,0xcfe7dd,mat.opal,0,0,PI/2);
  const first=-.381,last=PI-.299;
  const fish=new T.Shape(),pupil=new T.Path();
  const A=[r*cos(first),r*sin(first)],B=[r*cos(last),r*sin(last)];
  fish.moveTo(...A);
  const spans=[
    [A,[1.144,.126],[.659,.286],[.238,.222]],
    [[.238,.222],[-.235,.157],[-.673,-.247],[-1.096,-.089]],
    [[-1.096,-.089],[-1.296,-.021],[-1.331,.196],B]
  ];
  const curve=new T.CurvePath();
  for(const [a,b,c,d]of spans){
    fish.bezierCurveTo(...b,...c,...d);
    curve.add(new T.CubicBezierCurve(...[a,b,c,d].map(v=>new T.Vector2(...v))));
  }
  fish.absarc(0,0,r,last,first,true);fish.closePath();
  pupil.absarc(-.769,.446,.176,0,2*PI,false);fish.holes.push(pupil);
  panel('xtRoundCrescent',fish,.122,.012,0x44625c,mat.jade);
  const stations=curve.getSpacedPoints(116);
  for(let j=-7;j<=7;j++){
    const x=j*.181,bot=-sqrt(r*r-x*x);
    const i=stations.findIndex(v=>v.x<x);
    const a=stations[i-1],b=stations[i];
    const top=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
    box(x,Y+(bot+top)/2,z,.026,top-bot+.007,.097,0x5b4736,mat.inkwood);
  }
  for(const s of sides){
    for(const [radius,scale,off,col,kind] of [
      [1.617,4.472,.099,p.wood,mat.oak],[1.573,3.26,.122,p.iron,mat.bronze],
      [1.524,4.251,.058,p.teak,mat.oak],[1.479,3.591,.014,p.soot,mat.inkwood],
      [1.442,2.813,.053,p.brass,mat.gilt],[.178,2.312,.06,p.brass,mat.gilt]]){
      const small=radius<1;
      put('ring',small?-.769:0,Y+(small?.446:0),z+s*off,2*radius,2*radius,scale,col,kind);
    }
    line(t=>{const {x,y}=curve.getPoint(t);return [x,Y+y,z+s*.065]},57,.0164,p.brass,mat.gilt);
    line(t=>{
      const a=-.734+2.443*t;
      return [-.769+.571*cos(a),Y+.446+.571*sin(a),z+s*.06];
    },29,.012,p.iron,mat.bronze);
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      put('bead',1.572*cos(a),Y+1.572*sin(a),z+s*.157,.044,.044,.031,p.brass,mat.gilt);
    }
    for(const y of [.132,3.705])put('rail',0,y,z+s*.084,4.332,.123,.137,p.teak,mat.oak);
  }
  // Small timber eyebrow carried by two brackets.
  for(const s of sides){
    put('rail',s*1.202,3.499,z+.683,.157,.148,1.379,p.wood,mat.oak);
    put('stile',s*1.202,3.178,z+.474,.119,.992,.162,p.teak,mat.oak,0,0,.858);
  }
}

// Tall hexagonal paper lantern with inset silk, turned ferrules and a chain.
function xuanduLamp(a,x,y,z,s=1){
  const {mat,put,geo,turned,halo,roundBeam}=a,p=xuanduPaint;
  if(!geo.xtHouseCap)turned('xtHouseCap',[[.001,0],[.213,.002],[.233,.014],[.25,.023],
    [.248,.045],[.183,.064],[.086,.119],[.047,.122],[.038,.173],[.001,.184]],6);
  if(!geo.xtHouseShade)geo.xtHouseShade=new a.T.CylinderGeometry(.191,.191,.487,6);
  put('xtHouseShade',x,y,z,s,s,s,0xffda92,mat.glass);
  for(const dir of [-1,1]){
    put('xtHouseCap',x,y+.234*s*dir,z,s,s,s,p.iron,mat.bronze,0,dir<0?Math.PI:0);
    put('pole',x,y+.261*s*dir,z,.491*s,.018*s,.491*s,p.brass,mat.gilt);
  }
  for(let j=0;j<6;j++){
    const f=j*Math.PI/3;
    put('pin',x+.193*s*Math.sin(f),y,z+.193*s*Math.cos(f),.027*s,.487*s,.027*s,p.wood,mat.oak);
  }
  roundBeam([x,y+.394*s,z],[x,y+.619*s,z],.013*s,p.brass,mat.gilt,'pin');
  halo(x,y,z,1.784*s,0xffaa55);
}

function xuanduVestibule(a){
  const {box,put,mat,sides,post,roundBeam}=a,p=xuanduPaint;
  const h=xuanduPlan.home,x=h.study+4.298;
  const rail=(x,y,z,w,t,d,col=p.wood,k=mat.oak)=>put('rail',x,y,z,w,t,d,col,k);
  // Between the gallery and reading room, the two open leaves leave a
  // clear passage. A narrow side light carries the curve of the window.
  for(const [lo,hi]of [[-6.244,-.164],[1.842,3.264]]){
    const z=(lo+hi)/2,w=hi-lo;
    box(x,1.847,z,.166,3.694,w,0x715342,mat.oak);
    rail(x,1.691,z,.194,1.266,w-.124,p.pale,mat.rice);
    for(let j=0;j<=Math.floor((w-.28)/.155);j++)box(x,1.68,lo+.151+j*.155,.239,1.321,.041,p.soot,mat.inkwood);
    for(const y of [.157,.968,1.094,2.26,2.38,3.231])rail(x,y,z,.267,.084,w,p.teak);
  }
  for(const z of [-.164,1.842]){
    post(x,0,z,3.607,.143);
    const d=z<0?-1:1;
    const Z=z+d*.745;
    rail(x-.231,1.573,Z,.119,3.123,1.273,p.wood);
    rail(x-.308,1.949,Z,.088,1.51,1.074,0xa0bda7,mat.rice);
    for(let j=-3;j<=3;j++){
      const f=d*j/3,v=1.842-.43*f+.098*f*f;
      box(x-.362,v,Z+j*.145,.087,1.206,.041,p.wood,mat.oak);
      if(j<3){
        const next=d*(j+1)/3,V=1.842-.43*next+.098*next*next;
        for(const off of [-.541,.473,.592])
          roundBeam([x-.39,v+off,Z+j*.145],[x-.39,V+off,Z+(j+1)*.145],.021,p.teak,mat.oak);
      }
    }
  }
  rail(x,3.541,-1.466,.332,.448,9.763,p.wood);
  for(const x of [-2.843,.327,3.725,7.736,10.912]){
    for(const z of [-4.935,2.641]){
      post(x,0,z,3.87,.144);
      rail(x,3.512,z,.61,.195,.647,p.teak);
      rail(x,3.674,z,1.007,.17,.396,p.wood);
    }
    rail(x,3.773,-1.431,.193,.162,9.622,p.wood);
  }
  for(const [x,z]of [[-.13,-1.714],[4.817,-2.651],[9.659,-1.334]]){
    xuanduLamp(a,x,3.03,z,1.21);
    put('pole',x,3.852,z,.038,.241,.038,p.iron,mat.bronze);
    put('pole',x,3.89,z,.183,.083,.183,p.brass,mat.bronze);
  }
  // Tea platform along the east wall. All of its pieces stop short of the
  // front-door and rear-gallery lines of travel.
  box(9.712,.128,-1.495,3.472,.256,8.672,p.wood,mat.oak);
  for(let i=0;i<5;i++)rail(9.691,.269,-4.944+i*1.728,3.392,.052,1.702,0x9a8961,mat.matting);
}
