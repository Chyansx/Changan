// The suspended lamps are built from a ribbed shell, forked silk trains
// and gold wire. Their lights also illuminate the nearby branches and grass.
const gardenLamps=[
  {x:4.714,y:3.2,z:3.627,size:.987,turn:2.796,bank:-.086},
  {x:-4.472,y:4.34,z:4.572,size:.734,turn:.223,bank:-.143},
  {x:-4.618,y:2.698,z:-5.19,size:.683,turn:-.84,bank:.293}
];

function buildSeasonOrnaments(kit,random){
  const {T,geo,put,patch,line,halo,mat,brass,gold}=kit;
  const {sin,cos,sqrt,PI}=Math,tau=PI*2;
  const body=(u,v,offset=0)=>{
    const a=tau*u;
    const r=sin(PI*v)**.594*(.273+.215*v)*(1+.014*cos(12*a))+offset;
    return [(v-.5)*1.664,r*cos(a)+.096*cos(PI*v),r*.737*sin(a)];
  };
  patch('fishShade',56,29,(u,v)=>[...body(u,v),u,v]);
  patch('sail',20,8,(u,v)=>{
    const lift=sin(u*PI)**.631*(.331+.058*cos(6*u)*v);
    return [u-.623,.223+.064*sin(u*5.102)+v*lift,.17*sin(PI*u)*v,u,v];
  });
  for(const s of [-1,1]){
    patch('train'+s,24,29,(u,v)=>{
      const y=(.111+.451*u)*v+.219*v*v+(.216+.347*u)*sin(PI*v)+.073*u;
      const l=1.517+.297*cos(PI*u)+.058*sin(21*u);
      return [-.667-v*l,s*y*(s>0?1.241:1.037),
        (u-.5)*.731*sin(PI*v)**.616+.388*v*v+.079*sin(6*v+10*u)*v,u,v];
    });
    patch('veil'+s,16,17,(u,v)=>{
      const d=sin(PI*v);
      return [-.53-(1.631+.326*u)*v,-.099-d*(.294+.42*u)+.132*v,
        s*(.116+.541*v+.67*(u-.5)*d),u,v];
    });
    patch('pectoral'+s,8,12,(u,v)=>{
      const r=.28*sin(PI*v)**.769;
      return [.257-.921*v-.163*u,-.089-v*.558+.127*sin(PI*v)+(u-.5)*r,
        s*(.166+.419*v+.18*sin(PI*v)+.55*u*r),u,v];
    });
  }
  for(const {x,y,z,size:b,turn:a,bank:d} of gardenLamps){
    const at=(u,v,w)=>{
      const dx=cos(d)*u-sin(d)*v,dy=sin(d)*u+cos(d)*v;
      return [x+b*(dx*cos(a)+w*sin(a)),y+b*dy,z+b*(-dx*sin(a)+w*cos(a))];
    };
    const form=(name,c,k=mat.fish)=>put(name,x,y,z,b,b,b,c,k,a,d);
    form('fishShade',0xffda94);
    form('sail',0xffc680,mat.train);
    for(const s of [-1,1]){
      form('train'+s,0xffe7cd,mat.train);
      form('veil'+s,0xaed4f1,mat.train);
      form('pectoral'+s,0xb6f7e1,mat.train);
      // Openwork scales wrap the body. Every arc starts and ends on the
      // shell surface, so they are also visible at a grazing angle.
      for(let row=0;row<4;row++)for(let column=0;column<5;column++){
        const v=.273+row*.093+.036*(column%2);
        line(t=>at(...body((s===1?.25:.75)+(column-2.5+t)*.051,
          v+.046*(1.-sin(PI*t)),.005)),7,b*.00437,brass,mat.metal);
      }
      line(t=>at(...body((s===1?.25:.75)-.21+.42*t,.631-.163*sin(PI*t),.009)),
        24,b*.009,brass,mat.metal);
      put('orb',...at(.518,.048,s*.219),b*.145,b*.137,b*.039,brass,mat.metal,a,d);
      put('bead',...at(.526,.052,s*.241),b*.077,b*.082,b*.033,0x243e49,mat.metal,a,d);
      put('bead',...at(.54,.079,s*.257),b*.026,b*.029,b*.017,0x8effeb,mat.light,a,d);
      line(t=>at(.747+.234*sin(t*PI)-.887*t*t,-.142-.671*t+.346*t*t,s*(.048+.31*t)),21,
        t=>.014*b*(1.08-.741*t),gold,mat.metal);
      for(let i=0;i<3;i++){
        line(t=>at(-.677-t*(2.41+i*.143),s*((.357+.184*i)*sin(PI*t*1.316)+t*.317),
          .287*sin(6*t+.523*i)*t+s*(.217+.337*i)*t),29,t=>b*(.011-.008*t),i?brass:0xffd787,i?mat.metal:mat.light);
      }
    }
    for(const v of [.119,.264,.666,.723,.947]){
      const r=sin(PI*v)**.594*(.276+.217*v);
      line(t=>at((v-.5)*1.664,r*cos(t*tau)+.096*cos(PI*v),r*.742*sin(t*tau)),32,
        b*(v===.666?.024:.014),brass,mat.metal);
    }
    halo(x,y,z,b*2.46,0xffda94);
  }
  // Rain and falling snow are frozen moments. No background render loop,
  // texture fetch, or scene reallocation is needed when the dial turns.
  geo.drizzle=new T.CylinderGeometry(.171,.5,1,3,1,true);
  geo.snowfall=geo.ember.clone();
  geo.fireflies=geo.bead.clone();
  for(let i=0;i<3180;i++){
    const a=tau*random(),r=sqrt(random())*9.604;
    const x=r*sin(a),z=r*cos(a),y=.314+random()*10.038;
    const s=.008+.043*random()**1.843;
    put('snowfall',x,y,z,s,s,s,0xffffff,mat.flake,a);
    put('drizzle',x,y,z,.003,.064+.182*random(),.003,0xdbefff,mat.rain,0,.168);
    if(i>=469)continue;
    const lamp=gardenLamps[i%gardenLamps.length];
    const near=i<178;
    const pt=near?[lamp.x+r*.407*sin(a),lamp.y+(random()-.5)*2.228,lamp.z+r*.179*cos(a)]:
      [x,.307+random()**2*3.787,z];
    put('fireflies',...pt,s,s,s,0xfbdf83,mat.shimmer);
  }
}
