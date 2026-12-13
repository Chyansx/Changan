// Layered strokes of young and old needles on a single small branch.
// RGB carries light and pigment. Alpha cuts the silhouette between needles.
function pineBough(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=384;
  const g=canvas.getContext('2d');
  let seed=88237;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.lineCap='round';
  for(let j=0;j<23;j++){
    const tilt=(j%2?-1:1)*(.026+.99*random());
    const x=192+Math.sin(tilt)*140,y=287-166*Math.cos(tilt)+random()*62;
    g.beginPath();g.moveTo(192,381);g.lineTo(x,y);
    g.lineWidth=2+random()*4;g.strokeStyle='#574538';g.stroke();
    for(let i=0;i<113;i++){
      const a=tilt+(random()-.5)*2.461,h=28+random()*91;
      const d=random()*.42,u=x+(192-x)*d,v=y+(382-y)*d;
      const X=u+h*Math.sin(a),Y=v-h*Math.cos(a);
      const green=58+Math.floor(77*random()+69*(1-Y/384));
      g.beginPath();g.moveTo(u,v);g.quadraticCurveTo((u+X)*.5-4,(v+Y)*.5-8,X,Y);
      g.strokeStyle='rgb('+Math.floor(green*.77)+','+green+','+Math.floor(green*.56)+')';
      g.lineWidth=1.031+2.77*random();g.stroke();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=2;
  return map;
}

/* A single instanced flower spray is repeated on the hanging twigs.
   It has a shared centre and five folded, cleft petals per bud. */
function quchiTrees(kit,random){
  const {geo,mat,put,patch,surfaceGeometry}=kit;
  const {limb,finish}=createTreeBranches(kit);
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
  function spray(){
    const xyz=[],uv=[],idx=[];
    for(let i=0;i<17;i++){
      const a=i*2.4,r=.15+random()*.51;
      const x=cos(a)*r,y=(random()-.5)*1.41-.52*r,z=sin(a)*r;
      const tilt=(random()-.5)*2.87,turn=random()*tau;
      const size=.087+random()*.108;
      const vertex=(u,v,w,t,b)=>{
        const h=sin(tilt)*w+cos(tilt)*v,d=cos(tilt)*w-sin(tilt)*v;
        xyz.push(x+size*(u*cos(turn)+d*sin(turn)),y+size*h,z+size*(d*cos(turn)-u*sin(turn)));
        uv.push(t,b);
      };
      const base=xyz.length/3;
      vertex(0,0,0,0,0);
      for(let j=0;j<5;j++){
        const angle=tau*j/5;
        const k=xyz.length/3;
        const petal=size>.153?
          [[-.51,.44,.13,.51],[-.3,.93,.28,.98],[.06,.857,.337,.89],[.348,.896,.31,.974],[.45,.49,.04,.559]]:
          [[-.499,.573,.08,.61],[0,.929,.283,.98],[.472,.582,.11,.631]];
        for(const [u,v,w,t] of petal){
          vertex(u*cos(angle)+v*sin(angle),v*cos(angle)-u*sin(angle),w,t,(i%6)/6);
        }
        for(let n=1;n<petal.length;n++)idx.push(base,k+n-1,k+n);
      }
    }
    geo.spray=surfaceGeometry(xyz,uv,idx);
    kit.sheets.add('spray');
  }
  spray();
  // Tiered tufts and a darker scattering of long needles break up the
  // regular perimeter of each pine canopy against the glowing paper.
  function needles(){
    const xyz=[],uv=[],idx=[];
    const sample=(x,y,z,s,a,tilt)=>{
      const k=xyz.length/3;
      for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
        const w=(u-.5)*s,d=v*s*tilt;
        xyz.push(x+w*cos(a)+d*sin(a),y+v*s*.771,z-w*sin(a)+d*cos(a));
        uv.push(u,v);
      }
      idx.push(k,k+1,k+2,k+1,k+3,k+2);
    };
    for(let i=0;i<26;i++){
      const a=2.39996*i,r=.772*sqrt(i/26);
      const x=r*cos(a),y=.086-.508*r*r+.111*random(),z=r*sin(a);
      const s=.499+random()*.284;
      for(let j=0;j<3;j++)sample(x,y,z,s,a+j*2.094,.32+random()*.392);
    }
    geo.needle=surfaceGeometry(xyz,uv,idx);
    kit.sheets.add('needle');
  }
  needles();
  patch('windPetal',4,4,(u,v)=>{
    const w=2*u-1;
    return [w*.295*sin(PI*v)**.72,.13*v*v+.067*w*w,v-.5,u,v];
  });
  function blossoms(x,y,z,s){
    const p=(u,v,w)=>[x+s*u,y+s*v,z+s*w];
    const branch=(a,b,c,r)=>limb(a,b,c,r*s);
    const base=branch(p(0,-.258,0),p(2.45,1.34,.364),p(1.64,3.297,-.264),.829);
    const left=branch(base.getPoint(.41).toArray(),p(-.031,3.448,.427),p(-3.81,4.07,.679),.402);
    const right=branch(base.getPoint(.58).toArray(),p(2.29,3.67,-.902),p(5.76,3.55,-1.036),.359);
    const crown=branch(base.getPoint(.78).toArray(),p(.636,5.494,.255),p(2.54,6.12,1.14),.328);
    for(let i=0;i<13;i++){
      const a=2.39996*i;
      const d=1.239+random()*1.73;
      branch(base.getPoint(.263).toArray(),p(.53+1.041*cos(a),.098,1.166*sin(a)),
        p(d*cos(a),-.258,d*sin(a)),.254+random()*.218);
    }
    const shades=[0xff92a5,0xffabbc,0xffc7cc,0xd94468,0xf87799,0xf687a4,0xffbbbc];
    for(let j=0;j<35;j++){
      const a=j*2.39996,d=.11+.89*sqrt((j+.5)/35);
      const u=.636+6.293*d*cos(a),v=8.227-3.19*d+random()*.921+.37*sin(3*a)+.26*cos(4*a);
      const w=d*4.41*sin(a);
      const arm=u<-.97?left:u>3.58?right:crown;
      const t=.263+.659*d;
      const branchEnd=branch(arm.getPoint(t).toArray(),p(.75*u,v-.963,w*.769),p(u,v,w),.112+.073*random());
      for(let i=0;i<9;i++){
        const b=2.4*i+j;
        const U=u+1.03*cos(b),V=v+.78*random()-.32,W=w+.95*sin(b);
        const clearance=U>2.536&&W>=-5.4?2.882:1.974;
        const h=Math.min(V-clearance,(.467+1.487*random())*(.473+1.491*d));
        const stalk=branch(branchEnd.getPoint(.686).toArray(),p(U,V+.617,W),p(U+.23,V-.271,W),.041);
        const tip=stalk.getPoint(.96).toArray();
        const tail=branch(tip,p(U+.32,V-.584*h,W+.034),p(U-.119,V-h-.157,W-.18),.016);
        const tone=shades[Math.floor(random()*shades.length)];
        for(let f=0;f<4;f++){
          const v=.044+.259*f;
          const r=s*(.173+1.077*(1-v)+random()*.247);
          put('spray',...tail.getPoint(v).toArray(),r,r*.645+s*h*.315,r*.943,
            f===3?0xf697a7:tone,mat.blush,b+v,.141*sin(a+b),.33*cos(a));
        }
      }
    }
    for(let j=0;j<819;j++){
      const a=j*2.4,r=.76+random()*7.71;
      const X=x+r*sin(a),Z=z+r*cos(a),S=.037+.049*random();
      const water=Z>8.75||X< -17.7;
      const h=water?.019:y+.018;
      // Keep the suspended petals clear of the eye line on the lower path.
      const height=j%9===0?3.744-h+random()*1.471:random()*.017;
      put('windPetal',X,h+height,Z,S,S,S,
        shades[j%shades.length],mat.blush,a,(j%9===0?1:.135)*cos(a));
    }
  }
  function pine(x,y,z,s,dir=1){
    const p=(u,v,w)=>[x+dir*s*u,y+s*v,z+s*w];
    const branch=(a,b,c,r)=>limb(a,b,c,r*s);
    const base=branch(p(0,-.073,0),p(-.811,1.007,-.211),p(.369,2.15,.31),.229);
    const trunk=branch(base.getPoint(.742).toArray(),p(1.779,2.711,.374),p(.708,4.64,-.18),.157);
    for(let i=0;i<4;i++){
      const a=i*2.39996;
      branch(base.getPoint(.347).toArray(),p(-.07,.142,.14),p(.926*cos(a),-.078,sin(a)),.098);
    }
    for(let i=0;i<7;i++){
      const a=i*2.39996,h=i/6,width=1.766-.747*h;
      const u=(i<2?.314:1.021)+(2.5-1.8*h)*cos(a);
      const v=2.128+.451*i,w=1.54*sin(a)*(1-.877*h);
      const t=i<2?base.getPoint(.686):trunk.getPoint(h*.898);
      const arm=branch(t.toArray(),p(.68*u,v-.976,w*.491),p(u,v,w),.096-.033*h);
      for(let j=0;j<5;j++){
        const b=j*2.4+i;
        const k=width*sqrt(j/4),X=u+.57*k*cos(b),Y=v+.43-.217*k,Z=w+.481*k*sin(b);
        const end=p(X,Y,Z);
        branch(arm.getPoint(.59+.04*j).toArray(),p(X,Y-.481,Z),end,.041);
        const size=s*(.43+.336*random())*width;
        put('needle',...end,size,size*.887,size*.86,j%3===0?0x879840:0x52793e,mat.needle,b,.093*sin(a));
      }
    }
  }
  return {pine,blossoms,finish};
}
