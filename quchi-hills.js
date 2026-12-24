/* A procedurally painted rice-paper texture. The hanging silks, the
   illuminated landscape and the entrance's round window use different
   portions of the same painting. No font or image requests at runtime. */
function quchiInk(T){
  const canvas=document.createElement('canvas');
  const w=canvas.width=1536,h=canvas.height=1152;
  const g=canvas.getContext('2d');
  let state=549;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,PI}=Math;
  const paper=g.createLinearGradient(0,0,0,h);
  paper.addColorStop(0,'#eed28a');paper.addColorStop(.54,'#fff5c5');paper.addColorStop(1,'#ebcf7c');
  g.fillStyle=paper;g.fillRect(0,0,w,h);
  function ellipse(x,y,a,b,q,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,q,0,2*PI);g.fill();
  }
  ellipse(538,354,112,112,0,'#fff9d8');
  const ridge=(x,y,width,height,c,shade,light)=>{
    const points=[];
    const freq=rand()*PI;
    for(let i=0;i<=160;i++){
      const u=2*i/160-1;
      const rough=.051*cos(18*u+freq)+.034*sin(38*u+freq)+.016*rand();
      const d=height*(Math.max(0,1-Math.abs(u))**1.421+rough);
      points.push([x+u*width+.127*d,y-d]);
    }
    g.save();g.beginPath();g.moveTo(x-width,y);
    points.forEach(([X,Y])=>g.lineTo(X,Y));
    g.lineTo(x+width,y+2);g.closePath();
    const wash=g.createLinearGradient(x,y-height,x,y);
    wash.addColorStop(0,c);wash.addColorStop(.827,light);wash.addColorStop(1,'#ffecb066');
    g.fillStyle=wash;g.fill();g.clip();
    g.strokeStyle=shade;
    for(let i=0;i<234;i++){
      const n=Math.floor(rand()*159),[a,b]=points[n],d=(y-b)*rand();
      g.beginPath();g.moveTo(a,b);
      g.bezierCurveTo(a-d*.023,b+d*.421,a-.498*d,b+.624*d,a-.438*d,b+d);
      g.lineWidth=.382+rand()*4.53;g.globalAlpha=.046+rand()*.284;g.stroke();
    }
    g.restore();
    g.strokeStyle=shade;g.globalAlpha=.35;g.lineWidth=1.91;
    g.beginPath();points.forEach(([a,b])=>g.lineTo(a,b));g.stroke();g.globalAlpha=1;
  };
  for(let j=0;j<10;j++)ridge(j*188,774+rand()*99,442,220+rand()*376,'#a39f72','#967744','#e3cb8a');
  for(const [x,y,W,H] of [[954,839,644,629],[747,812,458,389],[229,925,561,492],
    [1289,934,568,402],[1342,915,472,224]]){
    ridge(x,y,W,H,'#536d55','#344937','#b4ae65');
  }
  for(let i=0;i<173;i++){
    const a=i%3;
    ellipse(rand()*w,604+117*a+24*rand(),50+157*rand(),3+9*rand(),-.013,'#fff1c02b');
  }
  function pine(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    g.strokeStyle='#384732';g.lineCap='round';
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-2,-31,-14,-27,2,-57);
    g.bezierCurveTo(15,-73,-4,-86,8,-106);g.lineWidth=6;g.stroke();
    for(let i=0;i<9;i++){
      const b=(i%2?1:-1)*(51+14*rand())*(1-i*.082),a=-47-8*i;
      g.beginPath();g.moveTo(i<4?0:6,a+14);
      g.quadraticCurveTo(b*.826,a+24,b,a);g.lineWidth=2.79-i*.15;g.stroke();
      for(let j=0;j<19;j++){
        const u=b+41*(rand()-.5),v=a-rand()*11;
        ellipse(u,v,4+8*rand(),3+5*rand(),-.36+rand()*.67,j%3?'#315639bd':'#71814fbd');
      }
    }
    g.restore();
  }
  for(let i=0;i<36;i++){
    const x=rand()*w;
    pine(x,989-88*sin(x*.014)-162*rand(),.31+rand()*.792);
  }
  for(const [x,y,W,H] of [[-41,1193,619,471],[1488,1231,687,533],[1061,1177,427,317]]){
    ridge(x,y,W,H,'#2b503d','#193d3c','#63825c');
    pine(x+.114*H,y-H*.97,1.57);
  }
  g.fillStyle='#3e4737';
  g.font='51px STXingkai,STKaiti,KaiTi,serif';g.textAlign='center';g.textBaseline='middle';
  for(const [i,line] of ['明月松間照','清泉石上流'].entries()){
    [...line].forEach((char,j)=>g.fillText(char,424-i*62,137+68*j+i*43));
  }
  g.fillStyle='#a93d22';g.fillRect(348,492,31,48);
  g.font='19px STKaiti,KaiTi,serif';g.fillStyle='#ffe5ad';g.fillText('曲',363,505);g.fillText('池',363,527);
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=4;return texture;
}

function buildGardenHills(kit,field,trees,random,lamps){
  const {mat,put,box,patch,line,roundBeam,pole,sides,brass,bronze,jade,pine,tiles}=kit;
  const {PI,sin,cos,abs}=Math,tau=PI*2;
  const {metal}=mat;
  // The rim leaves a gap to the canal. Several ribs carry the paintings,
  // whose lower weights pull the fabric taut above the little islands.
  const {screen}=quchi;
  const rim=(t,y,r=screen.r)=>{
    const a=screen.bearing(t);
    return [r*sin(a),y,screen.z+r*cos(a)];
  };
  patch('gardenWall',136,6,(u,v)=>[...rim(u,v*19.23-.062),u,v]);
  put('gardenWall',0,0,0,1,1,1,pine,mat.cloud);
  for(const [y,d,r,c,k] of [[.281,.327,41.73,pine,0],[.714,.091,41.67,brass,metal],
    [18.62,.35,41.813,pine,0],[19.13,.226,41.51,jade,0],[19.486,.068,41.53,brass,metal],
    [19.78,.42,41.973,tiles,0]])line(t=>rim(t,y,r),123,d,c,k);
  for(const t of [0,1]){
    const [X,,Z]=rim(t,0);
    const a=Math.atan2(Math.abs(X)-14,quchi.gate-Z);
    const L=Math.hypot(Math.abs(X)-14,quchi.gate-Z);
    const x=(X+14*Math.sign(X))*.5,z=(Z+quchi.gate)*.5;
    box(x,5.682,z,2.166,11.61,L+.27,0x647776,mat.stucco,-Math.sign(X)*a);
    box(x,11.674,z,2.67,.667,L+.76,tiles,0,-Math.sign(X)*a);
    box(x,11.185,z,2.328,.117,L+.707,brass,metal,-Math.sign(X)*a);
  }
  for(let j=0;j<=screen.bays;j++){
    const t=j/screen.bays;
    const [x,,z]=rim(t,0);
    pole(x,9.64,z,.297,19.27,pine);
    pole(x,18.451,z,.419,.21,bronze,metal);
    pole(x,17.931,z,.331,.066,brass,metal);
  }
  patch('silk',14,31,(u,v)=>{
    const x=u-.5;
    return [x,v+.007*sin(PI*u),sin(PI*v)*(.17*sin(5*v+.4)+.031*sin(8*x+6*v))+
      .013*sin(x*23+v*1.27),.128+.328*u,.01+.977*v];
  });
  patch('silkPeak',14,31,(u,v)=>[u-.5,v,.078*sin(7*v)+.02*sin(u*22+v),.533+.348*u,.01+.977*v]);
  for(const [i,[x,z,h,b,w,a]] of [[-22.77,5.44,15.763,3.072,3.089,.69],
    [25.677,3.726,17.897,2.124,3.358,-.73],[-14.873,-18.69,17.671,2.542,3.391,.31],
    [16.23,-16.248,18.247,2.643,3.184,-.28],[28.716,-10.182,18.991,5.871,2.991,-.61],
    [-31.596,-8.726,16.01,4.287,2.79,.987],[-20.23,22.84,13.81,2.423,3.46,.534],
    [18.869,25.484,17.936,4.393,3.42,-.736]].entries()){
    put(i%2===0?'silk':'silkPeak',x,b,z,w,h-b,w,0xfffbdc,mat.scroll,a);
    for(const y of [b,h]){
      const r=(w+.61)/2;
      const at=v=>[x+v*cos(a),y,z-v*sin(a)];
      roundBeam(at(-r),at(r),.081,bronze,metal,'pin');
      for(const s of sides){
        put('bead',...at(r*s),.218,.231,.218,brass,metal);
        if(y===h){
          const dx=x+r*s*cos(a),dz=z-r*s*sin(a);
          const n=41.626/Math.hypot(dx,dz-4);
          roundBeam(at(r*s),[dx*n,19.481,4+(dz-4)*n],.018,bronze,metal);
        }
      }
    }
  }
  // Group the peaks into massifs, each formed from longitudinal ridges
  // and vertical folds. Asymmetric ledges hold pine silhouettes.
  for(let j=0;j<3;j++){
    patch('crag'+j,44,23,(u,v)=>{
      const a=u*tau;
      const flute=.099*cos(7*a+j+.96*v)+.076*sin(11*a-j)+.043*sin(16*a+4.7*v);
      const bulge=.056*sin(7.37*v+a+j)+.039*sin(21.41*v+3*a);
      const r=(.197+.831*(1-v)**.671+flute+bulge)*(1-v**8)**.47;
      return [r*cos(a)+.396*sin(2.37*v+.34*j),v+.029*sin(5*a+v*6.57)*(1-v),r*sin(a),u,v];
    });
  }
  function cliff(x,z,w,h,r,c=0x607569){
    const name='crag'+Math.floor(random()*3),R=screen.r-.086;
    const d=Math.hypot(x,z-screen.z);
    // Some of the fluted peaks used to emerge through the back of the
    // painted wall. Fit only those spurs along their radial axis. Check
    // the actual asymmetric profile so the main ridges keep their width.
    if(d+w*1.73>R){
      const v=kit.geo[name].attributes.position,n=x/d,m=(z-screen.z)/d;
      const a=n*cos(r)-m*sin(r),b=n*sin(r)+m*cos(r);
      let shift=0;
      for(let i=0;i<v.count;i++){
        const u=v.getX(i)*w,t=v.getZ(i)*w*.813;
        const offset=d+u*a+t*b,cross=u*b-t*a;
        shift=Math.max(shift,offset-Math.sqrt(R*R-cross*cross));
      }
      x-=shift*n;z-=shift*m;
    }
    put(name,x,-.211,z,w,h,w*.813,c,mat.cliff,r);
    field.pool(x,z,w*1.417,w*1.24,'shade',.863);
  }
  for(const [x,z,w,h,n] of [[1.231,-32,7,22.331,12],[-29.42,-20.98,7.3,14.76,8],
    [26.34,-21.23,5.6,13.39,7],[35.127,3.218,4.718,8.414,5],[-35.034,9.204,4.64,9.643,5]]){
    cliff(x,z,w,h,.08);
    for(let j=0;j<n;j++){
      const a=2.39*j,d=w*(.881+random()*.537);
      cliff(x+d*cos(a),z+.596*d*sin(a),w*(.397+.393*random()),h*(.314+.463*random()),a);
    }
  }
  for(const [x,y,z,s,d] of [[-4.761,8.881,-27.74,.913,-1],[5.717,12.73,-29.13,.649,1],
    [3.128,17.561,-30.1,.556,1],[9.487,4.329,-27.673,.951,1],
    [-23.4,4.127,-17.66,.676,-1],[-27.34,6.014,-16.627,.74,-1],[22.16,5.76,-18.61,.847,1]]){
    cliff(x,z,1.875,y+.371,2.87);
    trees.pine(x,y-.308,z,s,d);
  }
  for(const [x,z,s] of [[-1.47,8.493,1.794],[6.58,-4.686,2.418],[-17.83,8.983,1.592],
    [10.61,15.461,1.777],[-18.01,-6.04,2.461],[-4.353,-8.98,1.835],[13.94,-9.345,2.996]]){
    for(let j=0;j<4;j++)cliff(x+.3*s*cos(j*2.4),z+.26*s*sin(j*2.4),
      s*(.281+random()*.22),s*(.47+.53*random()),j*2.39,0x53675a);
    trees.pine(x-.114*s,s*.434,z,.145*s,cos(s*3)>0?1:-1);
  }

  for(let i=0;i<46;i++){
    const a=(i+.331+random()*.35)*2.4;
    const r=14.93+random()*18.17;
    const x=sin(a)*r,z=cos(a)*r-2.4;
    const y=5.184+random()*11.44+(z>8?3.3:0);
    const s=.611+random()*.688;
    // Leave a clear volume for all radii/heights of the garden orbit.
    if(Math.abs(Math.atan2(x,z+1))<.565&&z>11&&y<19.93)continue;
    if(z< -14&&abs(x)<7&&y<13)continue;
    lamps.lantern(x,y,z,s,s*.476,true);
  }
}

/* The strands leave the bronze lips in small bundles. A separate additive
   sheet lets the mountains and the reflected image show between them. */
function gardenWaterfalls(kit,scene,materials,field){
  const {T,mat,put,beam,line,pole,brass,bronze,jade}=kit;
  const {sin,cos,PI}=Math;
  const geometry=new T.PlaneGeometry(1,1,12,14);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{grain:{value:materials.grain}},
    vertexShader:`
      varying vec2 st;
      varying vec3 point;
      void main(){
        st=uv;
        vec3 p=position;
        p.x*=.571+.389*uv.y+.395*exp(-uv.y*26.);
        p.z+=.038*sin(uv.x*19.+uv.y*6.16);
        vec4 world=instanceMatrix*vec4(p,1.);
        point=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:materials.noise+`
      varying vec2 st;
      varying vec3 point;
      void main(){
        float edge=smoothstep(.0,.21,min(st.x,1.-st.x));
        float width=st.x+.027*sin(point.y*1.29+.73*point.x)*(.93-st.y);
        float stream=n(vec2(width*39.,point.y*.18));
        float fine=n(vec2(width*166.+stream*2.37,point.y*1.38));
        float wisp=smoothstep(.43,.89,fine+.26*stream);
        float foam=exp(-st.y*53.)*(.24+.889*n(point.xy*vec2(4.6,6.7)));
        float fade=1.-smoothstep(23.,85.,length(cameraPosition-point));
        float opacity=(.047+.29*wisp+.063*stream)*edge+.476*foam;
        gl_FragColor=vec4(vec3(.529,.831,.777),opacity*(.26+.74*fade));
      }`
  });
  material.forceSinglePass=true;
  const streams=[[-12.331,-10.126,18.473,1.581,.197],[12.52,-9.709,18.743,1.414,-.262],
    [25.891,12.494,17.903,1.579,-.849],[-23.406,10.131,17.421,1.33,.834]];
  const falls=new T.InstancedMesh(geometry,material,streams.length);
  const frame=new T.Object3D();
  for(const [i,[x,z,h,w,a]] of streams.entries()){
    const at=(u,v,d)=>[x+cos(a)*u+sin(a)*d,h+v,z-sin(a)*u+cos(a)*d];
    frame.position.set(x,h*.5,z);frame.rotation.set(0,a,0);
    frame.scale.set(w,h,1.194);frame.updateMatrix();falls.setMatrixAt(i,frame.matrix);
    const n=41.667/Math.hypot(x,z-4);
    const X=x*n,Z=4+(z-4)*n;
    for(const j of [-1,1]){
      beam(...at(j*w*.35,.164,-.186),X+j*.412,19.741,Z,.151,jade);
      const p=at(j*w*.58,-.046,.043);
      pole(...p,.111,.273,bronze,mat.metal);
      put('bead',...at(j*w*.58,-.271,.067),.15,.27,.151,brass,mat.metal);
    }
    line(t=>at((t-.5)*w*1.213,.419*(t*2-1)**4,.0),18,.138,jade);
    line(t=>at((t-.5)*w*1.277,.437*(t*2-1)**4-.086,.111),18,.051,brass,mat.metal);
    field.pool(x,z,w*1.27,w*1.18,'foam',.99);
    for(let j=0;j<25;j++){
      const t=2.39996*j,r=w*(.22+.008*j);
      const b=.019+.027*(.52+.49*sin(j*31.2));
      put('bead',x+r*cos(t),.047+.211*sin(t*6)**2,z+.47*r*sin(t),b,b*2.247,b,0x87eddd,mat.light);
    }
  }
  scene.add(falls);
}
