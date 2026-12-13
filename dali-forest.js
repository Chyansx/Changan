/* The crowns beyond the road use curved sprays with hand-drawn branch
   and leaf masks. The nearest pines share actual curved limbs and needles
   with the other two gardens. */
function daliSprig(T){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=512;
  const g=canvas.getContext('2d');
  let seed=57315;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,PI}=Math;
  g.lineCap='round';
  // A cluster of twigs with irregular gaps. Keep the outer leaves within
  // the inscribed circle so they never hit the edge of a spray.
  for(let j=0;j<43;j++){
    const t=j*2.39996+.56*random(),q=179*Math.sqrt((j+1)/43)*(.73+.27*random());
    const x=256+q*sin(t),y=255+q*cos(t);
    g.beginPath();g.moveTo(255,462);
    g.quadraticCurveTo(249+.673*(x-255),321,x,y);
    g.lineWidth=1.714+2.167*random();g.strokeStyle='#463832';g.stroke();
    const light=31*random();
    for(let k=0;k<86;k++){
      const a=random()*PI*2,r=58*Math.sqrt(random());
      const X=x+r*sin(a),Y=y+.816*r*cos(a);
      const v=Math.floor(42+96*(1-Y/512)+random()*59+light);
      const w=7.21+6.041*random();
      g.beginPath();g.ellipse(X,Y,w,w*(.263+.212*random()),a+random()*1.64,0,2*PI);
      g.fillStyle='rgb('+Math.floor(v*.681)+','+v+','+Math.floor(v*.659)+')';
      g.fill();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=2;
  return map;
}

function buildDaliForest(kit,roof,random){
  const {geo,sheets,surfaceGeometry,box,put,sides,mat}=kit;
  const {sin,cos,PI}=Math,tau=2*PI;
  const wood=createTreeBranches(kit),pine=createBonsai(kit,random,wood.limb);
  const foliage=[0x557849,0x2e6556,0x496543,0x325848,0x68794c];
  for(const s of sides){
    for(const [x,y,z,h] of [[23.094,-.15,30.993,1.964],[24.142,-.17,43.026,2.25],
      [19.036,-.04,53.521,1.566],[12.244,.053,80.257,1.44],[12.866,.073,100.375,1.794],
      [21.417,0,9.349,2.713],[24.942,.032,13.217,2.148]]){
      pine(x*s,y,z+.646*s,h*(.95+.187*random()),s);
    }
    for(let j=0;j<12;j++){
      const x=19.672+5.307*random(),z=23.713+j*2.685;
      const y=z<28?2.194:z<32?1.104:0;
      put('ember',x*s,y+.341,z,3.904+random(),1.648+random(),4.022,0x53604e,mat.ashlar,random()*5);
    }
  }
  wood.finish(0x564136);
  function canopy(name,amount){
    const xyz=[],uv=[],idx=[];
    for(let i=0;i<amount;i++){
      const a=i*2.39996+.57*random(),r=.383*Math.sqrt(i/amount);
      const h=.231-.837*r*r+.253*(random()-.5)+.067*cos(a*3.);
      const x=r*sin(a),z=r*cos(a),k=xyz.length/3;
      const pitch=.179+.786*r+.447*random();
      const width=.222+.171*random(),height=width*(.749+.448*random());
      const segments=8;
      // Bend each spray upwards in the middle. The rim leans outwards
      // from the trunk so crowns read from the street as well as from above.
      xyz.push(x,h+.25*width,z);uv.push(.5,.5);
      for(let j=0;j<segments;j++){
        const arc=tau*j/segments;
        const u=cos(arc),v=sin(arc);
        const normal=-v*height*sin(pitch),along=u*width;
        xyz.push(x+along*cos(a)+normal*sin(a),h+v*height*cos(pitch),
          z-along*sin(a)+normal*cos(a));
        uv.push(.5+.538*u,.5+.538*v);
        idx.push(k,k+1+j,k+1+(j+1)%segments);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,idx);
    sheets.add(name);
  }
  canopy('grove',24);canopy('clump',13);
  geo.pineTrunk=geo.rod.clone();
  function tree(x,y,z,h,near=false){
    const width=h*(.586+.349*random());
    const colour=foliage[Math.floor(random()*foliage.length)];
    put('pineTrunk',x,y+h*.364,z,h*.052,h*.746,h*.061,0x3d342e,mat.bark,.092);
    put(near?'grove':'clump',x,y+h*.539,z,width,h*(.779+.283*random()),width,colour,mat.leaves,
      6*random(),.39*(random()-.5),.334*(random()-.5));
    if(near||random()<.66){
      for(let i=0;i<(near?3:2);i++){
        const a=i*tau/3+random(),d=(.377+.117*cos(x+i))*width;
        const X=x+d*cos(a),Z=z+d*sin(a),H=y+h*(.298+.118*i+.081*sin(x-z+i));
        put('clump',X,H,Z,.777*width,.769*h,.75*width,colour,mat.leaves,a,.367*sin(a));
        if(near)kit.roundBeam([x,y+h*.208,z],[X,H+h*.156,Z],.019*h,0x3c302b,mat.bark);
      }
    }
  }
  for(const s of sides){
    for(let k=0;k<65;k++){
      const outer=k<39;
      const x=outer?22.149+random()*23.716:30.402+random()*3.287;
      const z=outer?67.23+random()*68:4.04+random()*15;
      tree(x*s,-.341,z,6.36+random()**1.45*11.41,true);
    }
    for(let j=0;j<176;j++){
      const x=47.37+random()**1.37*68.477,z=197.15*random()-59.661;
      tree(s*x,-.558,z,6.486+random()**1.7*17.878);
    }
    for(let j=0;j<111;j++){
      const x=94.176*random()*s,z=-55.46-57.978*random();
      tree(x,-.34,z,6.194+random()**1.5*14.19);
    }
    for(let j=0;j<19;j++){
      tree(s*(21.831+random()*9.161),0,150.74+random()*31,13.51+random()*12.13);
    }
    for(const z of [76.48,88.82,98.03,109.94,119.62]){
      for(let i=0;i<4;i++){
        const x=12.016+4.882*random();
        put('grove',s*x,.237,z+i*1.814,5.8,3.121,4.562,foliage[i],mat.leaves,random()*tau);
      }
    }
  }
  // The silhouette of the river plain and receding roofs serves only the
  // view from the air. No second city scene is kept alive in the background.
  box(0,-3.561,0,259,5.871,285,0x384739,mat.grass);
  function tower(x,z,h,w,count){
    const roofD=w*.862;
    box(x,h*.453-1,z,w*.552,h+2,w*.563,0x523d37,mat.stucco);
    if(count>2){
      // Broad lower terraces break up the tall outer silhouettes.
      box(x,h*.294-1.75,z,w*1.111,h*.598+3.91,w*.97,0x75614c,mat.stucco);
      roof(x,h*.592,z,w*1.322,w*1.126,w*.177,false);
      for(const d of sides){
        box(x+d*w*.258,h*.733,z+w*.282,.684,h*.448,.854,0x6a211b);
      }
    }
    for(let i=0;i<count;i++){
      const f=1-.159*i;
      const y=h+i*w*.233;
      box(x,y-w*.128,z,w*.726*f,w*.238,w*.7*f,0x782d24,0);
      box(x,y-w*.112,z,w*.732*f,w*.084,w*.711*f,0xffd18f,mat.skyPane);
      roof(x,y,z,w*f,roofD*f,w*.162*f,false);
    }
  }
  for(const s of sides){
    tower(s*84.118,-94.61+12*s,36.24,18.672,4);
    tower(s*117.471,-25.072,19.18,22.16,3);
    tower(s*42.389,135.716,18.43,17.716,3);
    for(let j=0;j<32;j++){
      const x=s*(j*10.91+5.72+random()*14),z=-121.56-random()*59.75;
      tower(x,z,4.622+8.61*random(),14.31+13.188*random(),j%5===0?2:1);
    }
    for(let j=0;j<29;j++){
      const x=s*(j*14.552+8.62+random()*19),z=-287.41-random()*103.14;
      const h=j%8===2?27.71:5.353+random()*10.712;
      tower(x,z,h,16.37+random()*15.91,h>23?4:1);
    }
  }
  tower(0,172.835,16.412,37.118,3);
  // Distant pavilions sit on low terraces instead of isolated tall shafts.
  for(const s of sides){
    for(const [x,z] of [[84.118,-94.61+12*s],[117.47,-25.071],[42.389,135.716]]){
      const tall=z< -52;
      for(let j=0;j<3;j++){
        const w=32.65-6.139*j,y=4.127+4.771*j+(tall?6.33:0);
        box(x*s,y*.5-1.104,z,w,y+2.321,w*.877,0x785e4b,mat.stucco);
        roof(x*s,y,z,w+3.38,w*.892,2.713,false);
      }
    }
  }
}
