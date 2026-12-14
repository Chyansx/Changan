// One painted hide in the upper square of the calligraphy atlas. The
// smaller version is sampled at street distance, with no lettering below.
function hongluDrumSkin(T,pixels=1536,records=false){
  const canvas=document.createElement('canvas');
  canvas.width=pixels;canvas.height=records?pixels*1.25:pixels;
  const c=canvas.getContext('2d'),{PI,sin,cos}=Math;
  c.scale(pixels/1000,pixels/1000);
  c.translate(500,500);
  c.lineJoin=c.lineCap='round';
  function draw(d,fill,stroke,w=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function motif(x,y,w,h,angle,paint){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);paint();c.restore();
  }
  const flax='#efd2a5',sienna='#a5693e',silk='#fff2cf',ochre='#c18a50';
  const sky=c.createLinearGradient(0,-500,0,165);
  sky.addColorStop(0,'#dda971');sky.addColorStop(.57,'#f3c996');sky.addColorStop(1,'#f7d394');
  c.fillStyle=sky;c.fillRect(-500,-500,1000,1000);
  const sun=c.createLinearGradient(3,-184,-6,129);
  sun.addColorStop(0,'#ce5940');sun.addColorStop(.54,'#eb7954');sun.addColorStop(1,'#ffc283');
  c.beginPath();c.arc(-4,1,188,0,2*PI);
  c.fillStyle=sun;c.fill();c.strokeStyle='#a35b37';c.lineWidth=2.9;c.stroke();
  // Thin bands of unpainted hide interrupt the lower half of the disc.
  c.save();c.clip();
  for(let i=0;i<12;i++){
    const u=148*cos(i*3.79),r=42+96*sin(i*1.43)**2;
    motif(u,21+i*8.3,r,.676,-.022,()=>draw('M-1 0 Q-.6 -2.7 .17 -2 L1 0 Q0 2 -.54 1Z','#ffe0a673'));
  }
  c.restore();
  function cloud(){
    draw('M-182 35 Q-85 32 -64 7 Q-67 -20 -31 -18 C-15 -82 73 -80 82 -31 C134 -42 125 18 207 8 C160 24 121 16 94 25 C60 54 17 35 -24 33 Z',flax,ochre,3.7);
    draw('M-117 32 Q-70 26 -48 11 Q-40 -6 -23 3 C-10 -27 29 -28 29 1 C30 27 -4 22 3 7 M-14 -38 C27 -77 75 -36 58 -3 C43 28 63 29 72 14 C84 -7 102 -19 115 3 Q148 14 182 12',null,'#c99052',3);
    draw('M-42 -6 Q-36 -12 -21 -7 C34 -63 68 26 17 23 C10 22 7 21 2 17 M80 11 Q94 -17 112 7 Q121 14 146 13',null,'#fce3ad',3.5);
  }
  motif(-351,-293,1.02,1.47,-.11,cloud);
  motif(318,-434,-1.28,1.16,.09,cloud);
  draw('M-510 -181 C-328 -102 -230 -236 -154 -151 C-110 -114 -164 -91 -154 -72 Q-80 -116 -130 -151 C-243 -231 -356 -136 -510 -207Z',flax,ochre,2.8);
  draw('M-520 -142 C-314 -91 -250 -204 -151 -152 M114 -85 C285 -120 316 -13 516 -82 M142 -37 Q292 -105 386 -47 Q436 -15 497 -36',null,'#d69352',3.2);
  // Two tapered streamers of cloud. Leave a broad unpainted field
  // between the left curl and the rim for light to fall across.
  draw('M23 -228 C-31 -232 12 -309 91 -259 C191 -197 267 -193 364 -236 Q453 -274 523 -256 L531 -204 C407 -200 289 -111 193 -196 C91 -280 -8 -296 23 -228Z',silk,ochre,2.8);
  draw('M14 -242 Q17 -273 54 -259 M87 -246 C215 -134 289 -152 419 -212 M265 -11 Q302 -36 381 3 Q457 39 514 6',null,'#fff4c5',2.8);
  motif(157,-44,.455,.537,-.064,cloud);
  draw('M323 2 C231 -35 323 -77 392 -29 Q466 5 522 -18 L518 29 C402 67 321 -56 323 2Z','#f9dfac',ochre,2.7);
  const deep='#294262',pale='#adc9e4';
  draw('M-510 186 Q-357 127 -225 154 Q-61 209 143 143 Q369 124 510 161 V510 H-510Z','#415878',deep,4);
  // Piled concentric lines of qinghai wave scrolls. Every succeeding
  // row obscures half of the preceding one, including the breaker roots.
  function breaker(){
    draw('M-94 192 C-101 127 -104 22 -60 -24 C-35 -57 9 -60 37 -40 C49 -32 71 -30 64 -20 C60 -15 53 -19 41 -22 C67 -9 78 23 62 29 C46 35 51 10 47 6 C49 47 1 56 13 31 C17 23 29 34 29 14 C9 24 10 45 24 68 Q55 115 137 135 L134 205Z','#b2cce2',deep,3.2);
    draw('M-79 162 Q-98 26 -37 -27 C-21 -39 13 -47 38 -25 C-10 -55 -57 16 -38 85 C-26 122 -13 132 7 157Z','#638ab3');
    draw('M-47 136 C-77 41 -36 -50 28 -18 C45 -10 40 23 26 21 C34 14 37 -4 25 -7 C-16 -20 -1 91 110 144 L44 163Z','#365a81');
    draw('M-62 161 C-92 32 -49 -66 37 -27 M-38 155 C-75 81 -47 -43 21 -16 M-9 145 C-67 45 -16 -42 25 -8 M34 131 C-39 55 -5 -9 17 -6 M65 138 C2 95 -18 8 20 -3',null,'#8caed1',4.8);
    draw('M-65 2 C-29 -54 9 -48 33 -35 M-38 132 C-58 99 -59 32 -29 -5 M20 -15 Q63 -3 57 24 M22 44 C40 38 49 19 43 5',null,'#dae0df',3.2);
    for(const [x,y,r] of [[47,56,4.6],[57,42,2.2],[74,-15,3],[37,66,2.3]]){
      c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle='#b7cce0';c.fill();
      c.strokeStyle=deep;c.lineWidth=1.7;c.stroke();
    }
  }
  motif(-306,5,1.34,1.5,-.098,breaker);
  motif(-71,117,.416,.528,.231,breaker);
  // Lay each row over the preceding breakers. Long arcs near the
  // horizon break into overlapping, asymmetric fans at the lower rim.
  const blue=['#3d608c','#436492','#446a92','#385a80','#446487'];
  for(let j=0;j<10;j++){
    const step=205-2.8*j;
    for(let i=-3;i<=3;i++){
      const phase=i*2.61+j*5.362;
      const x=(i-.5*(j&1))*step-27+sin(j*2.73)*9+cos(phase)*6;
      const y=129+j*44-6*sin(i*1.75+1.6)+6*cos(j*1.3+i*2.4)-.066*x;
      const breadth=step/200+.031*sin(phase*2.16),swell=1+.074*cos(phase*.54);
      motif(x,y,breadth,swell,.027*sin(phase)-.055,()=>{
        const peak=13*sin(phase*1.41);
        c.beginPath();c.moveTo(-113,50);
        c.quadraticCurveTo(peak,-45,113,47);c.lineTo(114,196);c.lineTo(-114,195);
        c.closePath();c.fillStyle=blue[(i+3+2*j)%5];c.fill();
        c.lineWidth=3.2;c.strokeStyle=deep;c.stroke();
        for(let k=0;k<5;k++){
          const base=51+k*11.67;
          const h=91-k*2.03+sin(phase+.73*k)*3.21;
          const crest=base-h;
          const r=108-3.64*k;
          c.beginPath();c.moveTo(-r,base);
          c.quadraticCurveTo(peak,crest,r,base-2.1);
          c.strokeStyle=k===0?'#b6cee2':k%2?pale:'#87abd4';
          c.lineWidth=k===0?5.04:3.81+.86*sin(phase+2.01*k);c.stroke();
          if((3*i+j+k)%4===0){
            c.beginPath();c.moveTo(-r*.566,base-.344*h-1.8);
            c.quadraticCurveTo(-r*.301+peak*.337,base-.513*h-1.6,peak*.5,base-.504*h);
            c.strokeStyle='#e5e2cb88';c.lineWidth=2.13;c.stroke();
          }
        }
      });
    }
    if(j===0)motif(313,54,-1.087,1.106,-.228,breaker);
    if(j===2)motif(-276,233,.519,.582,.076,breaker);
  }
  // The pen lifts leave pale flax in the spray. Keep the fine flecks
  // on the high resolution skin alone.
  if(records){
    for(const [dx,dy,w] of [[-306,5,122],[313,54,103],[-71,117,42],[-276,233,44]]){
      for(let j=0;j<9;j++){
        const a=PI*(1.054+.766*j/9);
        const x=dx+w*(.853+.191*sin(5*j))*cos(a);
        const y=dy+w*(.638+.137*cos(3*j))*sin(a);
        c.fillStyle=j%2?'#d3caaeb5':'#6181a4a1';
        c.beginPath();c.ellipse(x,y,1.32+.89*sin(j*2.73),2.111+.879*cos(j*1.21),a,0,2*PI);c.fill();
      }
    }
  }
  for(const [r,t,w] of [[497,sienna,8],[490,'#e7bf84',3.5],[485,'#ac714a',1.7]]){
    c.beginPath();c.arc(0,0,r,0,2*PI);c.strokeStyle=t;c.lineWidth=w;c.stroke();
  }
  if(records)drawHongluRecords(c,pixels);
  const tex=new T.CanvasTexture(canvas);
  tex.anisotropy=2;
  return tex;
}

// Cast each bird as matching front and back halves. The neck, cheeks,
// wings and swept tail are closed elliptical sections around curved spines.
// Pieces sharing a finish are indexed together before instancing the pair.
function hongluBird(T,geo){
  const {sin,cos,PI,hypot,sqrt}=Math;
  const groups=new Map(),sides=[-1,1];
  function group(id){
    if(!groups.has(id))groups.set(id,{p:[],st:[],indices:[],mid:[],far:[]});
    return groups.get(id);
  }
  // Each knot carries position, half width, relief and depth. Broad
  // sections can specify their own direction to avoid folding over
  // on the tight turn from shoulder to neck.
  function sample(controls,t){
    const last=controls.length-1;
    const u=Math.max(0,Math.min(last,t*last)),i=Math.min(Math.floor(u),last-1),s=u-i;
    const a=controls[Math.max(0,i-1)],b=controls[i],c=controls[i+1],d=controls[Math.min(i+2,last)];
    return b.map((v,k)=>{
      const m=.5*(c[k]-a[k]),n=.5*(d[k]-v);
      return v+s*(m+s*(3*(c[k]-v)-2*m-n+s*(2*(v-c[k])+m+n)));
    });
  }
  const rounded=(v,k)=>k===1?v:Math.sign(v)*Math.abs(v)**k;
  function feather(finish,controls,segments=18,ribs=10,form=1,surface=null){
    const {p,st,indices,mid,far}=group(finish),start=p.length/3;
    for(let j=0;j<=segments;j++){
      const t=j/segments,[x,y,w,h,z,angle]=sample(controls,t);
      let u,v;
      if(angle===undefined){
        const [a,b]=sample(controls,t-.001),[A,B]=sample(controls,t+.001);
        const len=Math.max(1e-6,hypot(A-a,B-b));
        u=(b-B)/len;v=(A-a)/len;
      }else{u=-cos(angle);v=sin(angle)}
      for(let i=0;i<ribs;i++){
        const f=i*2*PI/ribs,r=Math.max(.003,w)*rounded(sin(f),form);
        const X=x+u*r,Y=y+v*r;
        p.push(X,Y,z+Math.max(.003,h)*rounded(cos(f),form)+(surface?surface(X,Y):0));
        st.push(t,i/ribs);
      }
    }
    // Use the city's existing screen-size switch. Even on a distant
    // roofline, both endpoints of a plume stay anchored to its socket.
    function mesh(out,stride){
      const rows=Math.ceil(segments/stride),cols=Math.max(4,Math.ceil(ribs/stride));
      const index=(j,i)=>start+Math.round(j*segments/rows)*ribs+Math.round(i*ribs/cols)%ribs;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const a=index(j,i),b=index(j+1,i),c=index(j+1,i+1),d=index(j,i+1);
        out.push(a,b,c,c,d,a);
      }
    }
    // Seal even the fine end faces. The cut on the outer curl of the
    // breast is visible from above. Preserve the same seals in each LOD.
    function seal(out,stride){
      const cols=Math.max(4,Math.ceil(ribs/stride));
      const ix=(j,k)=>start+j*ribs+Math.round(k*ribs/cols)%ribs;
      for(let k=1;k<cols-1;k++){
        out.push(ix(0,0),ix(0,k),ix(0,k+1));
        out.push(ix(segments,0),ix(segments,k+1),ix(segments,k));
      }
    }
    mesh(indices,1);mesh(mid,2);mesh(far,4);
    seal(indices,1);seal(mid,2);seal(far,4);
  }
  function pair(id,points,n,r,form,surface){
    for(const s of sides)feather(id,points.map(([x,y,w,h,z])=>[x,y,w,h,s*z]),
      n,r,form,surface?(x,y)=>s*surface(x,y):null);
  }
  // Plates and turned bosses are baked with the sculpture. Merge per
  // finish once here, retaining the bevels and the lower detail indices.
  function append(id,part,place,mirror=false){
    const {p,st,indices,mid,far}=group(id),start=p.length/3;
    const pos=part.attributes.position;
    for(let i=0;i<pos.count;i++){
      p.push(...place(pos.getX(i),pos.getY(i),pos.getZ(i)));
      st.push(0,0);
    }
    const put=(out,src)=>{
      for(let i=0;i<src.length;i+=3)
        out.push(start+src[i],start+src[i+(mirror?2:1)],start+src[i+(mirror?1:2)]);
    };
    const full=part.index.array,lod=part.userData.profiles;
    put(indices,full);put(mid,lod?.[1]?.[1]||full);put(far,lod?.[0]?.[1]||full);
  }
  function plate(id,outline,depth,edge,z=0){
    const shape=hongluPlate(T,{},id,outline,depth,edge);
    for(const q of z?sides:[1])append(id,shape,(x,y,t)=>[x,y,t+q*z]);
    shape.dispose();
  }
  function boss(id,x,y,profile,n,surface){
    const part=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
    part.rotateX(PI/2);
    for(const q of sides)append(id,part,(u,v,d)=>[u+x,v+y,q*(d+surface(u+x,v+y))],q<0);
    part.dispose();
  }

  // The red casting tapers into the two bills. The centre line keeps a
  // uniform tangent under the chin, and leaves room for the angular drop.
  const neck=[
    [8.64,-4.811,.079,.141,0,-.18],[8.445,-4.198,.726,.913,0,-.136],
    [8.432,-3.136,1.101,1.342,0,.036],[8.596,-1.973,1.139,1.375,0,.082],
    [8.729,-.786,.999,1.176,0,.11],[8.842,.344,.868,1.012,0,.255],
    [9.356,1.557,.812,.908,0,.711],[10.517,2.554,.692,.79,0,1.025],
    [11.77,3.194,.631,.735,0,1.312],[12.691,3.336,.637,.703,0,1.643],
    [13.548,3.112,.472,.563,0,1.812],[14.239,2.724,.218,.286,0,2.063],
    [14.616,2.397,.02,.025,0,2.229]
  ];
  const intervals=72;
  feather('Cinnabar',neck,intervals,32);
  // Intersect a line through each point of the inlay with the same
  // elliptical surface. A chase can curl across several sections without
  // breaking away from the copper beneath it.
  const slices=Array.from({length:intervals+1},(_,i)=>{
    const [x,y,w,h,,a]=sample(neck,i/intervals);
    return [x,y,w,h,-cos(a),sin(a)];
  });
  function throat(u,v){
    let last=0;
    for(let i=0;i<slices.length;i++){
      const [x,y,,,nx,ny]=slices[i];
      const d=(u-x)*ny-(v-y)*nx;
      if(d<=0&&i){
        const ratio=last/(last-d);
        const at=k=>slices[i-1][k]*(1-ratio)+slices[i][k]*ratio;
        const a=((u-at(0))*at(4)+(v-at(1))*at(5))/at(2);
        return at(3)*sqrt(Math.max(.018,1-a*a));
      }
      last=d;
    }
    return 0;
  }
  const chase=(id,path,n=32,power=.688)=>{
    const rows=path.map(([x,y,w,z=.009,d=.059])=>[x,y,w,d,z]);
    pair(id,rows,n,12,power,throat);
  };
  feather('Umber',[[11.964,2.735,.111,.338,0],[12.696,2.746,.192,.439,0],
    [13.502,2.704,.139,.379,0],[14.271,2.559,.081,.156,0],[14.596,2.406,.012,.022,0]],24,12);
  // The streak in the cheek curls back on itself beneath the brow.
  chase('Umber',[[11.943,3.374,.022],[12.171,3.008,.053],[12.558,2.866,.069],
    [13.171,2.809,.066],[13.671,2.751,.029],[13.99,2.658,.011]]);
  chase('Verdigris',[[13.826,2.853,.016],[13.222,2.827,.067],[12.329,2.793,.128],
    [11.842,2.998,.144],[11.708,3.362,.124],[11.896,3.596,.103],[12.133,3.567,.089],
    [12.169,3.423,.067],[12.044,3.391,.058],[12.013,3.471,.019]],48);
  chase('Gilt',[[11.838,3.252,.014,.064,.04],[12.135,2.963,.034,.078,.042],
    [12.584,2.885,.031,.068,.044],[13.398,2.867,.009,.059,.037]],24);
  chase('Gilt',[[11.961,3.667,.021],[12.391,3.751,.093],[12.886,3.746,.092],
    [13.491,3.426,.058],[14.107,2.952,.017]],26);

  // Low almond-shaped eye in a turquoise socket. A raised bronze pupil
  // catches the sky. There is no glass sphere or painted white catchlight.
  const eyeX=12.923,eyeY=3.296;
  chase('Verdigris',[[12.497,3.477,.021],[12.711,3.376,.173],[12.931,3.306,.223],
    [13.111,3.241,.197],[13.296,3.136,.024]],22,.52);
  boss('Umber',eyeX,eyeY,[[0,-.022],[.149,-.019],[.157,.074],[.132,.095],[0,.091]],24,throat);
  boss('Gilt',eyeX,eyeY,[[0,.052],[.114,.057],[.119,.085],[.107,.127],
    [.077,.149],[.033,.158],[0,.154]],28,throat);

  // The lifted crest is a deep casting with two recessed faces. The
  // stepped corner curls round the high flag of gold on the upper edge.
  const crest=[[8.818,4.498],[9.234,4.262],[10.126,4.73],[10.399,4.71],[10.777,4.213],
    [11.514,4.323],[12.047,4.32],[12.461,4.204],[13.226,3.747],[12.63,3.744],
    [11.854,3.827],[11.155,3.746],[9.542,3.408],[9.133,3.798]];
  plate('Copper',crest,1.063,.046);
  plate('Gilt',crest,.124,.026,.536);
  plate('Verdigris',[[9.023,4.281],[9.258,4.149],[10.097,4.592],[10.331,4.596],[10.601,4.263],
    [10.15,4.053],[9.979,4.107],[10.357,4.306],[10.204,4.391],[9.486,4.049],
    [9.69,3.793],[10.745,4.128],[11.505,4.237],[12.058,4.213],[12.402,4.102],
    [12.865,3.837],[12.441,3.863],[11.849,3.939],[11.113,3.838],[9.601,3.509],[9.218,3.873]],
    .094,.013,.606);
  // The hooked pendant turns in at the lower bill and returns in a
  // smaller key. Its two ends have unequal heights and are cast together.
  const throatKey=[[12.75,2.802],[12.995,2.799],[12.995,1.993],[12.152,1.575],
    [11.941,1.893],[11.678,1.756],[11.437,2.105],[11.724,2.254],[11.806,2.112],
    [11.671,2.052],[11.732,1.977],[12.209,2.234],[12.335,2.075],[12.161,1.988],
    [12.234,1.886],[12.751,2.166]];
  plate('Gilt',throatKey,.476,.022);
  plate('Verdigris',hongluInset(throatKey,.054),.074,.009,.253);
  // The dorsal fan and the triple dentil on the concave side of the
  // neck are visible from the two opposite approaches to the court.
  const dorsal=[[8.058,2.342],[8.503,2.146],[9.275,2.718],[9.697,2.578],
    [10.66,3.006],[10.991,3.379],[11.589,3.506],[11.945,3.239],[11.367,2.816],
    [9.616,1.754],[8.677,1.431]];
  plate('Gilt',dorsal,.817,.033);
  plate('Verdigris',hongluInset(dorsal,.097),.147,.017,.421);
  plate('Gilt',[[8.933,2.171],[9.285,2.513],[9.601,2.366],[9.513,2.271],
    [9.297,2.354],[9.013,2.083]],.063,.011,.499);
  const dentil=[[9.403,.83],[9.871,.991],[9.766,.608],[9.692,.119],[9.988,.105],
    [9.989,-.453],[9.797,-.496],[9.872,-.728],[10.139,-.642],[10.282,-1.174],
    [10.06,-1.248],[10.264,-1.696],[10.518,-1.61],[10.662,-2.02],[10.062,-2.291],
    [9.479,-1.183],[9.308,-.389]];
  plate('Gilt',dentil,.627,.023);
  plate('Verdigris',hongluInset(dentil,.082),.088,.012,.324);

  // The double scroll on the red neck is shallow champlevé, widest at
  // the two turns and almost flush at the far end below the crest.
  const scroll=[[11.628,3.205,.009],[10.621,2.676,.055],[9.537,1.771,.073],
    [8.989,.624,.085],[8.939,-.352,.101],[8.846,-.753,.099],[8.583,-.865,.093],
    [8.344,-.718,.082],[8.361,-.501,.069],[8.493,-.462,.025]];
  const curl=[[8.847,-.729,.041],[8.694,-1.155,.086],[8.477,-1.555,.122],
    [8.129,-1.673,.109],[7.98,-1.546,.091],[8.029,-1.392,.073],[8.158,-1.384,.024]];
  for(const path of [scroll,curl]){
    chase('Verdigris',path.map(([x,y,w])=>[x,y,w*1.46,.01,.071]),path.length*6);
    chase('Gilt',path.map(([x,y,w])=>[x,y,w*.504,.069,.034]),path.length*6);
  }
  chase('Verdigris',[[11.746,2.723,.011],[10.596,2.096,.065],[9.735,1.08,.071],
    [9.452,.073,.083],[9.525,-.796,.081],[9.858,-1.589,.029]],34);
  // Throat of the axle and the collar immediately above the wing.
  pair('Gilt',[[9.794,-1.886,.029,.117,1.314],[8.797,-2.056,.174,.216,1.395],
    [8.162,-2.751,.18,.241,1.344],[8.142,-3.613,.136,.219,1.309],
    [8.435,-4.482,.097,.155,1.198],[8.993,-4.946,.022,.144,1.214]],36,16,.744);
  pair('Copper',[[7.126,-2.092,.047,.145,.588],[7.452,-1.612,.173,.234,.868],
    [7.641,-.774,.151,.177,.792],[7.855,.053,.086,.121,.674],
    [8.197,.726,.029,.062,.632]],24,12);
  // A folded, two-piece link connects the back of the neck to the
  // shoulder of the thunder band. The flat pin is visible from above.
  const yoke=[[7.197,1.914],[7.199,2.246],[8.037,2.708],[8.271,2.512],
    [8.463,2.702],[8.651,2.553],[8.382,2.096],[8.047,2.309],[7.572,2.089],[7.566,1.759]];
  plate('Copper',yoke,1.262,.037);
  plate('Gilt',hongluInset(yoke,.072),.091,.015,.637);
  boss('Copper',8.113,2.504,[[0,.582],[.108,.607],[.113,.683],[.098,.72],[0,.743]],16,()=>0);
  // The broad outer surfaces of the vanes are slightly flattened. Each
  // inset shares the same spine as the gilded return. Width and relief
  // shrink independently, so there is bare gold at the narrow free tip.
  function plume(rows,back=false){
    const blade=back?feather:pair;
    blade('Gilt',rows,40,20,.66);
    for(const [id,shift,width,height,lift] of [
      ['Verdigris',-.176,back?.608:.535,.236,.849],['Copper',.322,.044,.049,.974]
    ]){
      const inset=rows.map(([x,y,w,h,z],i)=>{
        const a=rows[Math.max(0,i-1)],b=rows[Math.min(i+1,rows.length-1)];
        const u=b[0]-a[0],v=b[1]-a[1],r=w*(back?-shift:shift)/hypot(u,v);
        const t=back?i:rows.length-1-i;
        const taper=t<2?.032:t<3?.644:1;
        return [x-v*r,y+u*r,w*width*taper,h*height,z+lift*h];
      });
      if(!back)inset.pop();
      else inset.shift();
      pair(id,inset,36,id==='Copper'?8:16,.686);
    }
  }
  // Three staggered free tips at the front, with two reverse sweeps
  // behind them rising from the saddle under the hide.
  plume([[9.592,-3.847,.212,.331,.896],[9.148,-4.711,.551,.614,1.161],
    [8.537,-5.506,.502,.521,1.322],[7.611,-6.279,.433,.452,1.523],
    [6.538,-6.761,.322,.387,1.644],[5.556,-6.88,.174,.254,1.725],
    [4.791,-6.798,.015,.022,1.751]]);
  plume([[10.617,-4.021,.261,.297,.747],[10.122,-4.932,.622,.692,1.023],
    [9.474,-6.035,.589,.612,1.252],[8.349,-6.938,.49,.53,1.404],
    [7.097,-7.348,.379,.408,1.538],[6.07,-7.394,.179,.294,1.628],
    [5.244,-7.22,.013,.024,1.68]]);
  plume([[11.432,-3.474,.181,.452,.359],[11.393,-4.849,.646,.78,.755],
    [10.597,-6.296,.574,.691,1.034],[9.389,-7.246,.539,.576,1.126],
    [8.068,-7.662,.376,.487,1.293],[7.135,-7.767,.192,.316,1.42],
    [6.318,-7.619,.016,.041,1.488]]);
  for(let i=0;i<2;i++){
    plume([[.387,-6.581,.13,.203,0],[1.303,-7.011-.202*i,.328,.516,0],
      [3.188,-7.756-.537*i,.343,.663,0],[5.41,-7.994-.761*i,.416,.893,0],
      [7.109,-7.663-.829*i,.521,.89,0],[9.406,-5.926-.678*i,.669,1.128,0],
      [10.273,-4.346,.591,.872,0],[10.38,-3.658,.132,.327,0]],true);
  }
  // The square curl sits in the flat of the leading green feather,
  // below the shoulder and inside the narrow gilded edge.
  const key=[[8.509,-5.156],[8.749,-4.781],[8.978,-4.931],[8.812,-5.195],
    [8.703,-5.127],[8.784,-4.996],[8.75,-4.971],[8.626,-5.163],
    [8.816,-5.293],[9,-5.02],[9.061,-5.062],[8.816,-5.41],[8.462,-5.183]];
  plate('Gilt',key,.098,.012,1.857);

  // The shoulder is a reclining oval, with a flower of red copper
  // reaching around the lower spiral and turning back up on itself.
  const cx=10.373,cy=-3.749,rx=1.946,ry=1.897,rz=2.089,lean=.256;
  const tilt=Math.atan(lean),ct=cos(tilt),st=sin(tilt);
  const breast=[];
  for(let i=0;i<=18;i++){
    const a=PI*i/18,y=ry*cos(a);
    breast.push([cx-lean*y,cy+y,rx*sin(a)/ct,rz*sin(a),0]);
  }
  feather('Verdigris',breast,40,44);
  function enamel(x,y){
    const u=x-cx,v=y-cy;
    const a=(u*ct+v*st)*ct/rx,b=(v*ct-u*st)*ct/ry;
    return rz*sqrt(Math.max(.018,1-a*a-b*b));
  }
  const X=9.973,Y=-4.077;
  // The pin sits in the middle of a beaten copper mound. Its relief
  // tapers continuously into the curved enamel instead of leaving green
  // gaps between the turns of the spiral.
  const height=r=>.271-.176*r*r-.088*r**6;
  const centre=(x,y)=>enamel(x,y)+height(hypot(x-X,y-Y));
  boss('Copper',X,Y,[[0,-.23],[1.084,-.201],[1.123,-.074],
    ...[1.062,.987,.846,.642,.435,.259,.131,0].map(r=>[r,height(r)])],56,enamel);
  const spiral=[];
  for(let i=0;i<=74;i++){
    const t=i/74,r=.083+1.012*t,a=PI*(5.641*t-.453);
    spiral.push([X+r*cos(a),Y+r*sin(a),.072+.043*t-.086*t**14]);
  }
  for(const [id,w,d,h] of [['Umber',1.326,-.011,.064],['Copper',1,.038,.071],
    ['Gilt',.241,.091,.033]]){
    pair(id,spiral.map(([x,y,a])=>[x,y+(id==='Gilt'?.027:0),a*w,
      Math.min(h,1.536*a),Math.min(d,1.771*a)]),154,10,.845,centre);
  }
  boss('Umber',X,Y,[[0,-.009],[.227,-.023],[.21,.069],[.163,.093],[0,.089]],32,centre);
  boss('Gilt',X,Y,[[0,.043],[.167,.071],[.174,.12],[.122,.175],[.079,.187],
    [.072,.211],[.041,.246],[0,.253]],36,centre);
  const curls=[
    [[-1.586,.18,.013],[-1.284,.779,.105],[-.744,1.016,.193],[.054,.999,.172],
      [.604,.675,.167],[.889,.271,.202],[.935,-.131,.223],[.706,-.391,.158],
      [.594,-.234,.031]],
    [[-1.587,.723,.014],[-1.209,1.262,.079],[-.611,1.517,.147],[.201,1.53,.098],
      [.993,1.145,.127],[1.438,.569,.223],[1.51,-.058,.292],[1.435,-.623,.209],
      [1.191,-.787,.126],[1.005,-.637,.098],[1.116,-.476,.057],[1.203,-.516,.017]],
    [[.768,-.318,.021],[.974,-.252,.113],[1.19,-.05,.108],[1.289,.425,.032]]
  ];
  for(const [i,path] of curls.entries()){
    pair(i===1?'Cinnabar':'Copper',
      path.map(([u,v,w])=>[cx+u,cy+v,w,.111,.004]),path.length*5,12,.673,enamel);
    pair('Gilt',path.map(([u,v,w])=>[cx+u,cy+v+.461*w,.113*w,.033,.092]),
      path.length*5,8,.782,enamel);
  }
  for(const [id,{p,st,indices,mid,far}] of groups){
    const g=geo['honglu'+id]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(st,2));
    g.setIndex(indices);g.computeVertexNormals();
    g.userData.profiles=[[4.6,far],[14,mid]];
  }
}

// Curving plumes have no single flat grain direction. Project the trace
// of oxidation through the casting, then keep the raised leaf, red ground
// and diffuse copper salts optically distinct at the same light angle.
const hongluCastFinish=`
  float castFinish(float fine,float age,inout vec3 c,inout vec3 N,inout float rough,inout float metal){
    bool band=mode==73.,pin=mode==80.;
    float exposure=mode<73.?st.y:1.;
    bool gilt=mode==69.||mode==78.;
    vec3 p=P-centre;
    vec3 w=n*n;
    w*=w;
    w/=max(.0001,dot(w,vec3(1.)));
    vec4 bloom=w.x*texture(marketMaps,vec3(p.zy*.533,8.))
              +w.y*texture(marketMaps,vec3(p.xz*.533,8.))
              +w.z*texture(marketMaps,vec3(p.xy*.533,8.))-.502;
    float dirt=1.-smoothstep(.18,.92,exposure);
    float pit=.69*bloom.g-.861*bloom.r+.25*(age-.5)+.139*(fine-.5);
    float salt=smoothstep(.146,.417,pit+.081*dirt);
    float oxide=clamp(.154*dirt+.786*salt,0.,1.);
    float hammer=clamp(.867+.226*age+.961*bloom.r+.128*(fine-.5),.352,1.226);
    vec3 crust=mix(vec3(.056,.032,.018),vec3(.033,.139,.111),salt);
    // Green patina is a rough mineral. The copper beneath the chips
    // reflects its surroundings, even on the cool side of the drum.
    if(mode==70.||mode==76.||band){
      float tear=smoothstep(.296,.559,1.362*bloom.r+.221*(fine-.5)+.139*(1.-dirt));
      c=mix(c*hammer,vec3(.43,.183,.077),tear*.699);
      c=mix(c,crust,.533*oxide);
      metal=clamp(.512+.394*tear-.482*oxide,.066,.915);
      rough=clamp(.353+.184*age+.165*salt+.248*bloom.g-.126*tear,.268,.829);
    }else if(mode==71.||mode==77.){
      // The red varnish wears down through the darker size to a narrow
      // bright copper edge. Salts collect only in the deepest pits.
      float chip=smoothstep(.174,.369,pit+.106*dirt);
      vec3 copper=mix(vec3(.117,.026,.009),vec3(.491,.167,.056),smoothstep(.239,.314,pit));
      c=mix(c*hammer,mix(copper,crust,smoothstep(.293,.448,pit)),chip);
      metal=.402+.42*chip*(1.-salt);
      rough=clamp(.36+.094*age+.091*dirt+.276*bloom.g+.073*chip,.269,.846);
    }else{
      float worn=gilt?.39:.84;
      c=mix(c*hammer,crust,oxide*worn);
      metal=.962-.412*oxide*worn;
      rough=clamp(.239+.184*dirt+.106*age+.369*bloom.g+.209*oxide*worn,.197,.815);
    }
    vec3 grain=vec3((bloom.b-.21*bloom.a)*w.z+bloom.b*w.y,
      bloom.a*(w.x+w.z),bloom.b*w.x+bloom.a*w.y);
    N=normalize(N+grain*(.283+.49*salt));
    if(mode<73.&&st.x>1.5){
      // Chased vanes share their form with the raised shaft. Suppress
      // the groove once a pixel covers most of a pair of barbs.
      float v=st.x-2.;
      float groove=v*17.+.194*age+.181*bloom.g;
      float stepPx=max(.001,fwidth(groove));
      float weight=(1.-smoothstep(.16,.488,stepPx))*smoothstep(.021,.114,v)
        *(1.-smoothstep(.823,.976,v));
      float cut=1.-smoothstep(.013,.079+stepPx,abs(fract(groove)-.5));
      float edge=1.-smoothstep(.004,.043+stepPx,abs(fract(groove)-.397));
      c*=1.+weight*(edge*.113-cut*.327);
      rough+=weight*(cut*.136-edge*.067);
    }
    if(pin){
      // A turned seat, a dark neck and a beaten head all share one
      // profile. The recess under the head never sees the full sky.
      float stem=1.-smoothstep(.479,.59,st.y);
      float undercut=smoothstep(.21,.346,st.y)*(1.-smoothstep(.474,.571,st.y));
      float edge=smoothstep(.532,.641,st.y)*(1.-smoothstep(.681,.761,st.y));
      c*=mix(vec3(1.),vec3(.41,.312,.284),stem);
      c=mix(c,vec3(.915,.581,.244)*hammer,.46*edge);
      rough=clamp(rough+.058+.116*stem-.126*edge,.224,.766);
      exposure=.85-.606*undercut;
    }
    if(band){
      // A joint between successive pieces of sheet metal. Thin flutes
      // on each side catch light from opposite directions.
      float r=length(joinery),a=atan(joinery.x,joinery.y)*5.092958;
      float u=(fract(a)-.5)*1.254,v=r-6.392;
      float pixel=max(.001,length(fwidth(joinery))*.446);
      float rule=abs(abs(v)-.302);
      float etch=smoothstep(.3,.88,abs(n.z));
      float socket=1.-smoothstep(.176,.278+pixel,length(vec2(.627-abs(u),v)));
      float limit=etch*(1.-smoothstep(.022,.09,pixel));
      float seam=limit*(1.-smoothstep(.005,.014+pixel,abs(u)));
      float lip=limit*(1.-smoothstep(.004,.012+pixel,abs(abs(u)-.024)));
      float chisel=limit*(1.-smoothstep(.004,.012+pixel,min(rule,abs(rule-.041))));
      float tooling=clamp(lip*.531+chisel,0.,1.);
      c*=.932+.098*cos(floor(a)*3.633)+.074*fine;
      c=mix(c,vec3(.598,.301,.109)*hammer,tooling*.817);
      c*=1.-.686*seam;
      metal=mix(metal,.872,tooling);
      rough=mix(rough,.309,tooling);
      vec2 slope=vec2(joinery.y,-joinery.x)/max(.01,r);
      N=normalize(N+vec3(slope,0.)*(lip*sign(u)-.74*seam*sign(u))*.43);
      exposure=1.-socket*etch*.51-.242*seam;
    }
    return .13+.87*smoothstep(.057,.949,exposure);
  }
`;

// Offset corners on the angle bisector. The lip on a return stays the
// same width as the one on a long straight edge, even on a bent plate.
function hongluInset(outline,amount){
  const n=outline.length;
  const clockwise=outline.reduce((sum,[x,y],i)=>{
    const [u,v]=outline[(i+1)%n];
    return sum+x*v-y*u;
  },0)<0;
  const edges=outline.map(([x,y],i)=>{
    const [u,v]=outline[(i+1)%n],len=Math.hypot(u-x,v-y);
    return [(u-x)/len,(v-y)/len];
  });
  return outline.map(([x,y],i)=>{
    const [u,v]=edges[(i+n-1)%n],[a,b]=edges[i];
    const k=(clockwise?-amount:amount)/Math.max(.06,1+u*a+v*b);
    return [x-k*(v+b),y+k*(u+a)];
  });
}

// All parts cut from plate share the same bevel and indexing convention.
// A set of disconnected panels in the same finish fits into one draw.
function hongluPlate(T,geo,id,outline,depth,bevel){
  const pieces=outline[0] instanceof T.Shape?outline:
    [outline instanceof T.Shape?outline:new T.Shape(outline.map(p=>new T.Vector2(...p)))];
  for(const shape of pieces)shape.closePath();
  const plate=new T.ExtrudeGeometry(pieces,{depth:depth-2*bevel,steps:1,
    bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
  plate.translate(0,0,bevel-depth/2);
  const count=plate.attributes.position.count;
  plate.setIndex(Array.from({length:count},(_,i)=>i));
  // ExtrudeGeometry emits the caps first, then five strips per edge
  // (two bevel steps, side, two bevel steps). Retain the same outline
  // but skip the bevels when the piece is smaller than a few pixels.
  const far=[],mid=[];
  for(const part of plate.groups){
    const end=part.start+part.count;
    if(part.materialIndex===0){
      for(let i=part.start;i<end;i++){far.push(i);mid.push(i)}
    }else for(let i=part.start;i<end;i+=30){
      far.push(i,i+1,i+26,i+1,i+28,i+26);
      mid.push(i,i+1,i+8,i+1,i+10,i+8,i+12,i+13,i+14,i+15,i+16,i+17,
        i+18,i+19,i+26,i+19,i+28,i+26);
    }
  }
  plate.userData.profiles=[[8,far],[24,mid]];
  geo[id]=plate;
  return plate;
}

function hongluDrumForms(T,geo,lathe){
  hongluBird(T,geo);
  hongluRoosterForms(T,geo);
  hongluBarrelForms(T,geo);
  // The transverse UV of the metal castings carries their baked cavity
  // response. Full and low-detail indices address the same vertices.
  for(const [finish,encoded] of Object.entries(hongluContact)){
    const uv=geo['honglu'+finish].attributes.uv,visibility=materialBytes(encoded);
    if(uv.count!==visibility.length)throw Error('Rebuild the drum casts with tools/bake-honglu.cjs');
    for(let i=0;i<uv.count;i++)uv.setY(i,visibility[i]/255);
  }
  const turned=(id,profile,n)=>geo[id]=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
  // Stretch a continuous hide over the bearing edge. Its central playing
  // surface stays almost flat. Only the peripheral fold dips under the lip.
  lathe('hongluSkin',[[0,.023],[.184,.021],[.312,.015],[.405,.008],[.453,.003],
    [.471,.001],[.479,-.004],[.484,.004],[.49,.024],[.494,.021],[.498,-.011],[.5,-.037]],
    [0,4,8,11],[0,2,4,6,8,11],128,[52,155],[32,64]);
  const skin=geo.hongluSkin;
  skin.rotateX(Math.PI/2);
  const {position,uv}=skin.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),rho=Math.hypot(x,y);
    const a=Math.atan2(x,y);
    const crease=(.0058*Math.cos(a*32)+.002*Math.cos(a*64+.3*Math.sin(a*7)))*
      T.MathUtils.smoothstep(rho,.389,.49);
    position.setZ(i,position.getZ(i)+crease);
    uv.setXY(i,.5+x,.5+y);
  }
  skin.computeVertexNormals();
  // A cast pin with a broad, low face, stepped neck and a dished washer.
  // Keep the undercut and the small bevel on the next coarser profile.
  lathe('hongluStud',[[0,-.17],[.431,-.17],[.5,-.055],[.479,.019],[.419,.086],
    [.31,.089],[.303,.198],[.383,.214],[.39,.359],[.356,.449],[.29,.469],
    [.237,.459],[.192,.473],[.099,.489],[0,.494]],
    [0,2,8,14],[0,2,4,6,7,8,10,14],32,[7,23],[8,16]);
  turned('hongluShell',[[.001,-.5],[.447,-.5],[.456,-.493],[.472,-.411],[.489,-.253],
    [.498,-.117],[.5,0],[.498,.117],[.489,.253],[.472,.411],[.456,.493],[.447,.5],[.001,.5]],96);
  turned('hongluRim',[[.431,-.5],[.478,-.5],[.491,-.421],[.498,-.263],[.5,.102],
    [.497,.178],[.494,.332],[.486,.427],[.479,.444],[.475,.484],[.472,.488],
    [.429,.488],[.425,.483],[.422,.463],[.419,.445],[.417,.328],[.42,.171],
    [.42,-.328],[.431,-.5]],128);
}

function buildHongluDrum(work,x,deck,D,cy){
  const finish={Verdigris:[0x306854,70],Gilt:[0xe8ae5c,69],Copper:[0xbd6841,72],
    Cinnabar:[0x983f2f,71],Umber:[0x512f25,72]};
  for(const side of work.sides){
    const angle=side>0?0:Math.PI;
    for(const [id,[colour,alloy]] of Object.entries(finish))
      work.put('honglu'+id,x,cy,D,1,1,1,colour,alloy,angle);
  }
  buildHongluCarriage(work,x,deck,D,cy);
  buildHongluBarrel(work,x,D,cy);
  hongluDrumCap(work,x,cy+7.3,D,1,0);
}
