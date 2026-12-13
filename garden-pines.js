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

function createBonsai(kit,random,limb){
  const {geo,mat,put,surfaceGeometry}=kit;
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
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
  return pine;
}
