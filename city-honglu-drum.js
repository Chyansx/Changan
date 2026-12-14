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
  const {sin,cos,PI,hypot}=Math;
  const groups=new Map();
  function feather(finish,controls,segments=18,ribs=10){
    if(!groups.has(finish))groups.set(finish,{p:[],st:[],indices:[],mid:[],far:[]});
    const {p,st,indices,mid,far}=groups.get(finish),start=p.length/3;
    const last=controls.length-1;
    // Each knot carries x, y, half width, half thickness and depth.
    function point(t){
      const u=Math.max(0,Math.min(last,t*last)),i=Math.min(Math.floor(u),last-1),s=u-i;
      const a=controls[Math.max(0,i-1)],b=controls[i],c=controls[i+1],d=controls[Math.min(i+2,last)];
      return b.map((v,k)=>{
        const m=.5*(c[k]-a[k]),n=.5*(d[k]-v);
        return v+s*(m+s*(3*(c[k]-v)-2*m-n+s*(2*(v-c[k])+m+n)));
      });
    }
    for(let j=0;j<=segments;j++){
      const t=j/segments,[x,y,w,h,z]=point(t);
      const [a,b]=point(t-.001),[A,B]=point(t+.001);
      const k=Math.max(.003,w)/Math.max(.000001,hypot(A-a,B-b));
      for(let i=0;i<ribs;i++){
        const f=i*2*PI/ribs,r=k*sin(f);
        p.push(x+(b-B)*r,y+(A-a)*r,z+Math.max(.003,h)*cos(f));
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
  const pair=(id,points,n,r)=>{
    for(const s of [-1,1])feather(id,points.map(([x,y,w,h,z])=>[x,y,w,h,s*z]),n,r);
  };
  // Continuous cast shoulder and neck. The cheeks, breast plates and
  // crests carry chased edges on both sides of the casting.
  feather('Cinnabar',[
    [6.55,-2.57,.14,.21,0],[7.84,-3.77,1.05,1.36,0],[9.16,-3.32,1.89,1.72,0],
    [8.89,-1.74,1.44,1.32,0],[8.76,.06,.922,1.01,0],[9.33,1.605,.811,.874,0],
    [10.68,2.674,.672,.757,0],[11.943,3.296,.636,.762,0],[12.78,3.441,.698,.706,0],
    [13.69,3.164,.462,.527,0],[14.373,2.815,.21,.237,0],[14.815,2.513,.017,.027,0]],68,24);
  feather('Umber',[[11.99,2.774,.132,.311,0],[12.761,2.803,.196,.457,0],
    [13.54,2.823,.135,.414,0],[14.451,2.679,.093,.139,0],[14.785,2.508,.014,.018,0]],22,10);
  pair('Gilt',[[12.721,3.886,.03,.07,.471],[13.518,3.521,.084,.081,.357],
    [14.391,2.934,.059,.072,.203],[14.792,2.546,.011,.011,.011]]);
  pair('Verdigris',[[13.874,2.786,.041,.084,.31],[13.059,2.683,.124,.103,.561],
    [12.286,2.789,.169,.147,.679],[11.952,3.179,.147,.116,.743],
    [12.046,3.747,.184,.147,.617],[12.68,3.944,.053,.065,.443]],23);
  pair('Gilt',[[11.838,3.936,.017,.041,.423],[12.785,3.891,.156,.118,.601],
    [13.528,3.426,.141,.113,.573],[13.954,3.138,.034,.052,.39]],18);
  // A chased line follows the cheek to the corner of the beak.
  pair('Umber',[[12.098,3.544,.017,.027,.631],[12.243,3.148,.054,.077,.711],
    [12.634,2.961,.058,.054,.637],[13.197,2.942,.048,.056,.572],[13.773,2.899,.011,.028,.373]],25,8);
  pair('Gilt',[[12.181,3.653,.013,.031,.604],[12.288,3.217,.04,.057,.732],
    [12.611,3.022,.039,.034,.664],[13.142,2.996,.027,.032,.58],[13.671,2.94,.009,.024,.416]],24,8);
  // Inlaid S-shaped scrolls follow the rounded red neck.
  pair('Verdigris',[
    [8.021,-1.226,.023,.113,1.082],[8.216,-1.503,.134,.16,1.205],
    [8.604,-1.38,.144,.151,1.306],[8.698,-.795,.136,.14,1.201],
    [8.729,.196,.126,.127,.993],[9.228,1.568,.122,.133,.854],
    [10.353,2.531,.119,.122,.762],[11.353,2.942,.091,.1,.738],[11.983,3.251,.038,.094,.704]],40);
  pair('Gilt',[[7.912,-1.151,.017,.027,1.028],[7.973,-1.523,.095,.123,1.217],
    [8.358,-1.755,.09,.101,1.314],[8.817,-1.364,.079,.105,1.316],
    [8.886,-.401,.079,.103,1.139],[9.099,.967,.073,.117,.931],
    [10.1,2.205,.062,.091,.788],[11.297,2.866,.023,.077,.751]],34);
  pair('Verdigris',[[9.911,-1.742,.087,.154,1.124],[9.418,-.27,.255,.176,.738],
    [9.781,1.124,.184,.157,.561],[10.648,2.065,.131,.154,.551],[11.963,2.769,.043,.087,.412]],24);
  pair('Gilt',[[7.14,-2.383,.012,.081,.666],[7.553,-2.449,.151,.128,1.186],
    [7.876,-2.154,.189,.17,1.265],[8.032,-1.798,.047,.067,1.186]],15);
  pair('Gilt',[[9.616,-1.943,.031,.081,1.411],[8.656,-2.316,.271,.183,1.624],
    [8.107,-3.103,.24,.203,1.46],[8.292,-4.268,.217,.241,1.384],
    [8.879,-4.954,.125,.129,1.207],[9.462,-4.895,.047,.111,1.37]],32);
  // Low swept crest. The square return and throat pendants use the
  // same stepped motif as the drum's upper crown.
  feather('Gilt',[[12.78,3.639,.019,.05,0],[12.214,4.075,.207,.517,0],
    [11.342,4.13,.291,.65,0],[9.546,3.757,.312,.693,0],[8.846,4.238,.042,.071,0]],23);
  pair('Verdigris',[[12.51,3.955,.042,.129,.316],[11.834,4.119,.188,.132,.566],
    [11.379,4.093,.178,.122,.647],[9.602,3.737,.186,.132,.628],[8.937,4.19,.021,.031,.133]],25);
  // Three leading vanes reach forward, arch under the shoulder and
  // finish in gold points. A separate pair curves back into the socket.
  for(let i=0;i<3;i++){
    const u=i*1.06;
    const vane=[
      [9.168+u,-2.579,.061,.18,.126],[9.439+u,-3.901,.727,.895,.41],
      [8.953+u,-5.459-.136*i,.663,.766,.623],[7.658+u,-6.644-.255*i,.524,.711,.916],
      [6.209+u,-7.216-.379*i,.391,.572,1.186],[5.189+u,-7.213-.521*i,.211,.423,1.38],
      [4.293+u*1.33,-7.031-.682*i,.012,.033,1.603]];
    pair('Gilt',vane,36,14);
    // Cast the enamel just below the free tip for a broad polished return.
    const inset=vane.slice(0,6).map(([a,b,w,h,z],j)=>[a,b+.162*w,(j===5?.06:.586)*w,.266*h,z+.799*h]);
    pair('Verdigris',inset,30,12);
    pair('Gilt',vane.slice(1).map(([a,b,w,h,z],j)=>[a,b-.581*w,w*(j>=2?.302:.202),.207*h,z+.796*h]),32,10);
    pair('Gilt',vane.slice(2).map(([a,b,w,h,z])=>[a,b+.78*w,.094*w,.142*h,z+.626*h]),23,8);
    // Two thin ribs leave a recessed reveal where the green sheet turns
    // under the folded lip. They taper off before the free gold ends.
    for(const sign of [-1,1])pair(sign<0?'Umber':'Copper',
      vane.slice(1,6).map(([a,b,w,h,z],j)=>[a+(j<2?sign*w*.318:0),
        b+(j<2?0:sign*w*.311),Math.max(.008,w*.052),.076*h,z+h*(j<2?.939:1.011)]),28,8);
  }
  for(let i=0;i<2;i++){
    const vane=[[.365,-6.485,.058,.151,0],[1.384,-7.008-.187*i,.331,.524,0],
      [3.195,-7.769-.554*i,.36,.672,0],[5.257,-7.979-.759*i,.428,.842,0],
      [7.262,-7.484-.73*i,.5,.891,0],[9.361,-5.541-.817*i,.697,1.186,0],
      [10.297,-4.132,.641,.83,0],[10.457,-3.287,.034,.216,0]];
    feather('Gilt',vane,36,14);
    pair('Verdigris',vane.map(([a,b,w,h])=>[a,b+.155*w,.557*w,.238*h,.823*h]),34);
    pair('Gilt',vane.slice(1,6).map(([a,b,w,h])=>[a,b-.52*w,.299*w,.247*h,.822*h]),24);
  }
  // The shoulder is not a sphere. The boss sits low and to one side
  // of a sloping, raised casting. Project the finework onto the same
  // elliptical sections so it does not lift clear at the outside edge.
  const cx=10.423,cy=-3.882,rx=2.009,ry=1.98,rz=2.189,lean=.307;
  const breast=[];
  for(let i=0;i<=18;i++){
    const a=PI*i/18,y=ry*cos(a);
    breast.push([cx-lean*y,cy+y,rx*sin(a)*Math.sqrt(1+lean*lean),rz*sin(a),0]);
  }
  // Centreline lean also rotates the section. Transform round boss
  // coordinates into that local frame before laying in the filigree.
  const tilt=Math.atan(lean),ct=cos(tilt),st=sin(tilt);
  const along=ry/ct,across=rx/ct;
  feather('Verdigris',breast,44,40);
  const medallion=(id,pts,tall=1.,lift=0.,count=0)=>{
    const knots=pts.map(([u,v,w])=>{
      const x=u*ct+v*st,y=v*ct-u*st;
      const z=rz*Math.sqrt(Math.max(.01,1.-(x/across)**2-(y/along)**2));
      return [cx+u,cy+v,w,Math.min(2.76,rz/z)*w*tall+.009,z+Math.min(lift,1.73*w)];
    });
    pair(id,knots,count||Math.max(12,pts.length*4),10);
  };
  // Three different metals in the same chasing. The bronze ground
  // remains visible beside each thin gilt edge of the spiral.
  const spiral=[];
  for(let i=0;i<=72;i++){
    const t=i/72,r=.049+.979*t+.182*t**6,a=PI*(5.762*t-.486);
    const w=.067+.033*t-.053*t**14;
    spiral.push([r*cos(a)-.44,r*sin(a)-.125,w]);
  }
  medallion('Umber',spiral.map(([u,v,w])=>[u,v,w*1.401]),.791,-.004,154);
  medallion('Copper',spiral,.95,.061,172);
  medallion('Gilt',spiral.map(([u,v,w])=>[u,v+.016,w*.328]),.73,.132,158);
  const curls=[
    [[-1.68,.311,.012],[-1.431,.917,.061],[-.882,1.346,.167],[-.053,1.44,.224],
     [.586,1.126,.261],[.878,.676,.213],[.919,.219,.115],[.702,-.218,.031]],
    [[-1.622,.933,.014],[-.827,1.667,.066],[.119,1.784,.083],[1.08,1.21,.118],
     [1.417,.686,.212],[1.55,.246,.221],[1.395,-.39,.207],[1.044,-.577,.124],
     [.898,-.388,.082],[1.067,-.265,.017]],
    [[1.876,.099,.019],[1.904,-.394,.071],[1.615,-.978,.131],[1.297,-1.066,.113],
     [1.103,-.904,.071],[1.169,-.781,.021]],
    [[.802,-.584,.023],[.679,-1.003,.089],[.184,-1.38,.125],[-.575,-1.458,.082],[-1.261,-1.156,.016]]
  ];
  for(const [j,path] of curls.entries()){
    medallion(j===0?'Copper':'Cinnabar',path,.613,-.021);
    medallion('Gilt',path.map(([u,v,w])=>[u,v+w*.424,w*.144]),.942,.054);
  }
  // The shoulder socket continues up to the chased throat. The last
  // holding lips disappear into the collar under the cheek.
  pair('Copper',[[7.367,-1.841,.043,.154,.898],[7.663,-1.176,.171,.227,1.007],
    [7.975,-.38,.151,.149,.683],[8.352,.686,.111,.132,.51],[8.981,1.902,.026,.063,.481]],22);
  pair('Verdigris',[[7.242,-1.691,.031,.063,.896],[7.585,-1.951,.107,.115,1.054],
    [7.951,-1.818,.126,.119,1.152],[8.159,-1.526,.094,.099,1.238]],18);
  pair('Gilt',[[7.406,-.034,.023,.079,.574],[7.462,.636,.09,.129,.601],
    [7.727,1.088,.122,.167,.563],[8.494,1.236,.083,.079,.693],
    [8.937,1.829,.027,.066,.571]],22);
  pair('Verdigris',[[7.561,.31,.076,.15,.51],[7.772,.633,.193,.204,.528],
    [8.117,.719,.173,.184,.573],[8.424,1.027,.136,.127,.681],
    [9.153,1.481,.037,.072,.684]],19);
  // A sweep inside the beak ties the small angular throat drop into
  // the bird. The lower inside edge of the throat has a separate bead.
  pair('Gilt',[[9.964,-1.538,.027,.068,.857],[9.713,-1.141,.094,.087,1.019],
    [9.44,-.841,.106,.123,1.121],[9.386,.022,.085,.109,.873],
    [9.721,1.114,.064,.076,.707],[10.756,2.08,.021,.045,.524]],24);
  pair('Copper',[[13.423,2.825,.014,.031,.452],[12.9,2.573,.104,.127,.322],
    [12.192,2.423,.147,.119,.269],[11.709,2.563,.077,.118,.293],[11.538,2.826,.013,.076,.357]],17);
  pair('Gilt',[[12.21,3.893,.011,.042,.529],[12.646,4.017,.069,.071,.449],
    [12.988,3.973,.059,.085,.417],[13.648,3.529,.013,.036,.349]],18);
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

// Both the stepped scrolls on the large shell and the hoods of the two
// side drums are cut from plate. Keep separate normals at the rolled edge.
function hongluPlate(T,geo,id,outline,depth,bevel){
  const shape=outline instanceof T.Shape?outline:new T.Shape(outline.map(p=>new T.Vector2(...p)));
  shape.closePath();
  const plate=new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,steps:1,
    bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
  plate.translate(0,0,bevel-depth/2);
  const count=plate.attributes.position.count;
  plate.setIndex(Array.from({length:count},(_,i)=>i));
  // ExtrudeGeometry emits the caps first, then five strips per edge
  // (two bevel steps, side, two bevel steps). Retain the same outline
  // but skip the bevels when the piece is smaller than a few pixels.
  const side=plate.groups[1].start;
  const far=Array.from({length:side},(_,i)=>i),mid=far.slice();
  for(let i=side;i<count;i+=30){
    far.push(i,i+1,i+26,i+1,i+28,i+26);
    mid.push(i,i+1,i+8,i+1,i+10,i+8,i+12,i+13,i+14,i+15,i+16,i+17,
      i+18,i+19,i+26,i+19,i+28,i+26);
  }
  plate.userData.profiles=[[8,far],[24,mid]];
  geo[id]=plate;
  return plate;
}

function hongluDrumForms(T,geo,lathe){
  hongluBird(T,geo);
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
  const {PI,sin,cos,atan2,hypot}=Math,turn=PI/2;
  const {sides,put,wood,brass,light}=work;
  const verdigris=0x429c7c,sea=0x1f6155,gold=0xeab25f,leaf=0xffce70,bronze=0x935032,
    ochre=0xb47842,ink=0x20303b;
  const finish={Verdigris:[0x327866,70],Gilt:[0xe8ae5c,69],Copper:[0xb56943,72],
    Cinnabar:[0x973b2c,71],Umber:[0x442d25,72]};
  function pheasant(s){
    const yaw=s>0?0:PI;
    for(const [id,[colour,alloy]] of Object.entries(finish))
      put('honglu'+id,x,cy,D,1,1,1,colour,alloy,yaw);
    const p=(u,v,t=0)=>[x+s*u,cy+v,D+t];
    // The angular headgear is cast in one piece; the square returns
    // are inlaid on the front and back of the heavy bronze bar.
    const crest=[[11.48,4.13],[9.61,3.756],[9.285,4.085],[10.541,4.443],[10.858,4.25]];
    const drop=[[12.992,2.663],[13.175,2.099],[12.529,1.789],[12.27,2.154],[11.968,2.013]];
    function bar(d,points,width,thickness,t,c){
      for(let i=1;i<points.length;i++){
        const [u,v]=points[i-1],[U,V]=points[i];
        d.put('tablet',...p((U+u)/2,(V+v)/2,t),hypot(U-u,V-v)+width*.53,width,thickness,
          c,brass,0,atan2(V-v,(U-u)*s));
      }
    }
    bar(work,crest,.52,1.061,0,gold);
    bar(work,drop,.324,.535,0,gold);
    put('bead',...p(10.43,4.771),.397,.468,.597,leaf,brass);
    work.near(x+s*10,D,d=>{
      for(const q of sides){
        const a=q>0?0:PI;
        const pin=(u,v,t,w,h,c,id='collar')=>d.put(id,...p(u,v,q*t),w,h,w,c,brass,a,0,turn);
        bar(d,crest,.288,.048,q*.541,sea);
        bar(d,drop,.162,.04,q*.272,verdigris);
        pin(12.987,3.287,.653,.516,.159,sea);
        pin(12.987,3.287,.758,.351,.094,leaf);
        d.put('bead',...p(13.011,3.264,q*.804),.27,.26,.172,ink,15);
        d.put('bead',...p(13.069,3.331,q*.872),.062,.058,.034,light,1);
        pin(9.983,-4.007,2.187,.361,.227,gold);
        d.put('bead',...p(9.983,-4.007,q*2.327),.216,.211,.181,leaf,brass);
        // Visible joints at the underside of the first plume.
        d.put('tablet',...p(8.712,-5.519,q*1.526),.526,.709,.135,leaf,brass,0,-s*.598);
        d.put('tablet',...p(8.712,-5.519,q*1.609),.313,.468,.073,sea,brass,0,-s*.598);
        pin(8.712,-5.519,1.663,.145,.103,leaf);
        for(const [u,v,k] of [[9.724,4.159,.581],[12.519,1.851,.307],[11.412,2.971,.826]])
          d.put('bead',...p(u,v,k*q),.132,.132,.125,gold,brass);
      }
    });
  }

  function barrel(){
    put('hongluShell',x,cy,D,14.782,4.157,14.782,0x713124,wood,0,0,turn);
    put('hongluDais',x,cy,D,14.899,.613,14.899,sea,brass,0,0,turn);
    for(const q of sides){
      const a=q>0?0:PI;
      put('hongluRim',x,cy,D+1.886*q,14.14,.96,14.14,0x427e75,73,a,0,turn);
      put('hongluSkin',x,cy,D+2.273*q,11.952,11.952,1,0xf4c692,34,a);
      put('wire',x,cy,D+2.356*q,12.172,12.172,10.619,leaf,brass);
      put('wire',x,cy,D+2.353*q,13.51,13.51,14.782,gold,brass);
      put('milled',x,cy,D+.751*q,14.931,14.931,12.319,bronze,brass);
      for(let i=0;i<32;i++){
        const t=i*PI/16;
        put('hongluStud',x+6.392*sin(t),cy+6.392*cos(t),D+2.354*q,.471,.354,.471,
          i%2?0xc88a4d:0xcf985b,80,a,0,turn);
      }
    }
    // Raised cloud-and-thunder meanders take the arc of the barrel,
    // with their own stepped silhouette and gold borders on both faces.
    for(const s of sides){
      for(let i=0;i<3;i++){
        const angle=s*(.331+.396*i),w=2.96-i*.092,h=1.416-.208*i;
        const p=(u,v,z)=>[x+sin(angle)*v+cos(angle)*u*s,cy+cos(angle)*v-sin(angle)*u*s,D+z];
        const block=(d,u,v,z,W,H,L,c)=>d.put('tablet',...p(u,v,z),W,H,L,c,brass,0,-angle);
        block(work,0,7.297,0,w,h,3.568,sea);
        block(work,-w*.35,7.363+h*.671,0,w*.32,h*.534,3.134,sea);
        block(work,0,7.317+h*.5,0,w+.045,.162,3.619,gold);
        block(work,w*.465,7.321,0,.174,h,3.624,bronze);
        work.near(x,D,d=>{
          for(const q of sides){
            const z=q*1.827;
            for(const [u,v,W,H] of [[-.489,.028,.054,1.12],[0,-.417,.985,.098],
              [.469,.018,.064,.966],[.093,.401,.783,.117],[-.278,.126,.055,.576],
              [-.066,-.103,.455,.125],[.14,.012,.063,.311]]){
              block(d,u*w,7.304+v*h,z,W*w,H*h,.114,gold);
            }
            block(d,-.35*w,7.386+h*.889,q*1.601,w*.314,.162,.129,leaf);
            block(d,-.484*w,7.39+h*.712,q*1.61,.151,.527,.151,gold);
            block(d,-.233*w,7.39+h*.771,q*1.61,.151,.411,.151,gold);
            block(d,-.314*w,7.39+h*.641,q*1.61,.536,.126,.151,gold);
            d.put('bead',...p(.36*w,7.351,z+q*.064),.12,.12,.112,leaf,brass);
          }
        });
      }
      put('shaft',x+s*7.23,cy-1.1,D,1.977,2.364,1.977,bronze,brass,0,turn);
    }
    work.near(x,D,d=>{
      for(const q of sides){
        const point=(a,r,k)=>[x+sin(a)*r,cy+cos(a)*r,D+k*q];
        for(let j=0;j<32;j++){
          const a=j*PI/16;
          // Leather ties are visible through the gap between metal bands.
          d.beam(...point(a,7.023,1.894),...point(a+.041,7.339,1.093),.099,ochre,wood);
          d.beam(...point(a+.041,7.339,1.093),...point(a+.098,7.403,.244),.099,ochre,wood);
        }
        for(const s of sides)for(let j=0;j<3;j++){
          // Forged stirrups, each linked through its own swivel.
          const a=PI+s*(.393+j*.229);
          const [u,y,z]=point(a,7.372,1.417);
          const len=1.162+j*.108;
          d.put('tablet',u,y,z,.511,.463,1.093,bronze,brass,0,-a);
          d.put('shaft',u,y,z+q*.537,.374,.213,.374,sea,brass,0,0,turn);
          d.put('bead',u,y,z+q*.662,.187,.194,.131,leaf,brass);
          const Z=z+.738*q,Y=y-.386;
          d.beam(u,y-.016,z+q*.354,u,Y+.073,Z,.192,bronze,brass);
          d.put('milled',u,Y,Z,.423,.552,3.583,bronze,brass,turn+s*.211);
          d.put('lip',u,Y-.362,Z,.43,.517,1.937,ochre,brass,-s*.073);
          for(const f of sides){
            const U=u+f*.159;
            d.put('filet',U,Y-len*.5-.47,Z,.119,len-.217,.139,bronze,brass,0,-f*.032);
            d.put('filet',u,Y-len*.5-.47+f*(len-.232)*.5,Z,.418,.124,.156,bronze,brass);
            d.put('filet',U,Y-len-.27,Z,.14,.177,.16,gold,brass);
          }
        }
      }
    });
  }

  for(const s of sides)pheasant(s);
  buildHongluCarriage(work,x,deck,D,cy);
  barrel();
  hongluDrumCap(work,x,cy+7.3,D,1,0);
}
