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
  sun.addColorStop(0,'#cc6649');sun.addColorStop(.54,'#ed8b62');sun.addColorStop(1,'#f8c781');
  c.beginPath();c.arc(-10,7,188,0,2*PI);
  c.fillStyle=sun;c.fill();c.strokeStyle='#bc7045';c.lineWidth=2.6;c.stroke();
  // Thin bands of unpainted hide interrupt the lower half of the disc.
  for(let i=0;i<12;i++){
    const u=148*cos(i*3.79),r=42+96*sin(i*1.43)**2;
    motif(u,21+i*8.3,r,1,0,()=>draw('M-1 0 Q-.6 -2.7 .17 -2 L1 0 Q0 2 -.54 1Z','#ffe0a6ad'));
  }
  function cloud(){
    draw('M-182 35 Q-85 32 -64 7 Q-67 -20 -31 -18 C-15 -82 73 -80 82 -31 C134 -42 125 18 207 8 C160 24 121 16 94 25 C60 54 17 35 -24 33 Z',flax,ochre,3.7);
    draw('M-117 32 Q-70 26 -48 11 Q-40 -6 -23 3 C-10 -27 29 -28 29 1 C30 27 -4 22 3 7 M-14 -38 C27 -77 75 -36 58 -3 C43 28 63 29 72 14 C84 -7 102 -19 115 3 Q148 14 182 12',null,'#c99052',3);
    draw('M-42 -6 Q-36 -12 -21 -7 C34 -63 68 26 17 23 C10 22 7 21 2 17 M80 11 Q94 -17 112 7 Q121 14 146 13',null,'#fce3ad',3.5);
  }
  motif(-353,-286,1.28,1.38,-.21,cloud);
  motif(294,-443,-1.34,1.14,.14,cloud);
  motif(126,-218,-1.03,.81,.134,cloud);
  draw('M-510 -181 C-328 -102 -230 -236 -154 -151 C-110 -114 -164 -91 -154 -72 Q-80 -116 -130 -151 C-243 -231 -356 -136 -510 -207Z',flax,ochre,2.8);
  draw('M-520 -142 C-314 -91 -250 -204 -151 -152 M114 -85 C285 -120 316 -13 516 -82 M142 -37 Q292 -105 386 -47 Q436 -15 497 -36',null,'#d69352',3.2);
  draw('M166 -225 C274 -199 314 -209 402 -256 Q514 -284 564 -266 L530 -236 C400 -234 377 -164 253 -180 Q178 -187 166 -225Z',silk,'#d39759',3.1);
  draw('M185 -212 Q260 -175 357 -213 M265 -11 Q302 -36 381 3 Q457 39 514 6',null,'#ffffd5',3.5);
  draw('M52 -35 Q54 -47 79 -48 Q81 -71 102 -65 Q117 -95 131 -71 Q151 -80 156 -58 Q179 -55 205 -46 C174 -33 146 -44 127 -33 Q94 -26 52 -35Z',silk,'#e0a461',2.5);
  draw('M199 -4 C254 -33 296 -62 361 -26 Q463 15 520 -9 L535 38 C374 67 332 -64 199 -4Z','#f9dfac',ochre,2.7);
  const deep='#213659',pale='#9fb4ce';
  draw('M-510 186 Q-357 127 -225 154 Q-61 209 143 143 Q369 124 510 161 V510 H-510Z','#415878',deep,4);
  // Piled concentric lines of qinghai wave scrolls. Every succeeding
  // row obscures half of the preceding one, including the breaker roots.
  function breaker(){
    draw('M-89 184 C-93 134 -114 76 -86 14 C-46 -73 49 -71 72 -6 Q74 7 71 20 Q60 8 49 15 C49 37 39 45 28 48 Q37 40 32 25 Q24 15 14 27 C-3 69 60 124 129 140 L134 205Z','#829fbf',deep,4);
    draw('M-74 143 C-77 56 -101 8 -36 -35 C-13 -50 25 -51 46 -36 C16 -43 27 -25 6 -28 C-55 -24 -41 61 -32 93 Q-20 126 15 157Z','#ced9df');
    draw('M-21 160 C-50 71 -54 -14 -6 -20 Q30 -25 39 6 C-1 -27 -24 70 93 142 L29 175Z','#364c76');
    draw('M-84 31 C-57 -24 -21 -46 4 -35 M-31 151 C-75 62 -59 -33 0 -32 M-4 150 C-39 94 -53 16 -12 -11 Q3 -22 25 -6 M23 149 C-23 96 -40 26 -13 7 M58 143 Q-4 93 -7 50',null,'#a5bcd5',4);
    draw('M-7 -42 C25 -70 70 -38 66 -4 Q59 -12 52 -9 Q51 4 46 10 Q46 -2 35 -9 Q11 -13 20 -24 Q33 -31 41 -21 Q40 -42 -7 -42Z M-7 36 Q-1 8 17 5 Q20 11 12 15Z','#e7e3db');
    draw('M-73 135 Q-105 -4 -26 -33 M-13 -2 Q-48 45 8 123 M24 10 Q-17 62 80 130 M-28 -46 Q39 -82 64 -33',null,'#50698b',2.8);
  }
  motif(-314,33,1.41,1.62,-.126,breaker);
  motif(-74,114,.53,.53,.332,breaker);
  // Lay each row over the preceding breakers. Long arcs near the
  // horizon break into overlapping, asymmetric fans at the lower rim.
  const blue=['#293c61','#30476d','#30496c','#2b4368','#3b5271'];
  for(let j=0;j<10;j++){
    const step=196-2.4*j;
    for(let i=-3;i<=3;i++){
      const phase=i*2.61+j*5.362;
      const x=(i-.5*(j&1))*step-27+sin(j*2.73)*9+cos(phase)*6;
      const y=109+j*48-16*sin(i*1.75+1.6)+10*cos(j*1.3+i*2.4);
      const breadth=step/200+.053*sin(phase*2.16),swell=1+.153*cos(phase*.54);
      motif(x,y,breadth,swell,.047*sin(phase)-.033,()=>{
        const peak=18*sin(phase*1.41);
        c.beginPath();c.moveTo(-113,50);
        c.quadraticCurveTo(peak,-45,113,47);c.lineTo(114,196);c.lineTo(-114,195);
        c.closePath();c.fillStyle=blue[(i+3+2*j)%5];c.fill();
        c.lineWidth=3.2;c.strokeStyle=deep;c.stroke();
        for(let k=0;k<6;k++){
          const base=51+k*9.6;
          const h=91-k*2.03+sin(phase+.73*k)*3.21;
          const crest=base-h;
          const r=108-3.64*k;
          c.beginPath();c.moveTo(-r,base);
          c.quadraticCurveTo(peak,crest,r,base-2.1);
          c.strokeStyle=k===0?'#c1cbd2':k%2?pale:'#8098b6';
          c.lineWidth=k===0?3.5:2.08+.87*(1+sin(phase+2.01*k))*.5;c.stroke();
          if((3*i+j+k)%4===0){
            c.beginPath();c.moveTo(-r*.566,base-.344*h-1.8);
            c.quadraticCurveTo(-r*.301+peak*.337,base-.513*h-1.6,peak*.5,base-.504*h);
            c.strokeStyle='#e5e2cb88';c.lineWidth=2.13;c.stroke();
          }
        }
      });
    }
    if(j===0)motif(317,82,-1.076,1.094,.269,breaker);
    if(j===2)motif(-281,238,.631,.789,.124,breaker);
    if(j===4)motif(279,319,-.41,.49,.318,breaker);
    if(j===6)motif(132,423,-.541,.61,-.22,breaker);
  }
  // The pen lifts leave pale flax in the spray. Keep the fine flecks
  // on the high resolution skin alone.
  if(records){
    for(const [dx,dy,w] of [[-316,36,136],[315,77,107],[-67,117,46],[-281,224,59]]){
      for(let j=0;j<19;j++){
        const a=PI*(1.054+.766*j/19);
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

// The two machined rims are deep enough to hold both the hide and the
// outer band. The same section is used on the two smaller drums.
// Curving plumes have no single flat grain direction. Project the trace
// of oxidation through the casting, then keep the raised leaf, red ground
// and diffuse copper salts optically distinct at the same light angle.
const hongluCastFinish=`
  float castFinish(float fine,float age,inout vec3 c,inout vec3 N,inout float rough,inout float metal){
    bool band=mode==73.;
    float exposure=band?1.:st.y;
    vec3 p=P-centre;
    vec3 w=n*n;
    w*=w;
    w/=max(.0001,dot(w,vec3(1.)));
    vec4 bloom=w.x*texture(marketMaps,vec3(p.zy*.533,8.))
              +w.y*texture(marketMaps,vec3(p.xz*.533,8.))
              +w.z*texture(marketMaps,vec3(p.xy*.533,8.))-.502;
    float dirt=1.-smoothstep(.18,.92,exposure);
    float salt=smoothstep(.072,.34,.797*bloom.g-.931*bloom.r+.164*(age-.5)+.086*(fine-.5));
    float oxide=clamp(.132*dirt+.693*salt,0.,1.);
    float hammer=clamp(.916+.166*age+1.291*bloom.r+.157*(fine-.5),.311,1.292);
    vec3 crust=mix(vec3(.056,.032,.018),vec3(.033,.139,.111),salt);
    // Green patina is a rough mineral. The copper beneath the chips
    // reflects its surroundings, even on the cool side of the drum.
    if(mode==70.||band){
      float tear=smoothstep(.232,.496,1.736*bloom.r+.22*(fine-.5)+.173*(1.-dirt));
      c=mix(c*hammer,vec3(.457,.181,.063),tear*.826);
      c=mix(c,crust,.667*oxide);
      metal=clamp(.564+.369*tear-.517*oxide,.066,.918);
      rough=clamp(.381+.168*age+.183*salt+.241*bloom.g-.151*tear,.248,.829);
    }else if(mode==71.){
      float chip=smoothstep(.148,.461,oxide+.262*(fine-.5)+.171*bloom.g);
      c=mix(c*hammer,mix(vec3(.127,.042,.013),crust,salt),chip);
      metal=.309+.42*chip*(1.-salt);
      rough=.319+.087*age+.118*dirt+.184*chip;
    }else{
      float worn=mode==69.?.32:.84;
      c=mix(c*hammer,crust,oxide*worn);
      metal=.962-.412*oxide*worn;
      rough=clamp(.239+.184*dirt+.106*age+.369*bloom.g+.209*oxide*worn,.197,.815);
    }
    vec3 grain=vec3((bloom.b-.21*bloom.a)*w.z+bloom.b*w.y,
      bloom.a*(w.x+w.z),bloom.b*w.x+bloom.a*w.y);
    N=normalize(N+grain*(.183+.42*salt));
    if(band){
      // Incised borders, a rhombus between each pair of rivets and a
      // dark seating ring immediately around the raised heads.
      float r=length(joinery),a=atan(joinery.x,joinery.y)*5.092958;
      float u=abs(fract(a)-.5)*1.254,v=r-6.392;
      float pixel=max(.001,length(fwidth(joinery))*.446);
      float stamp=abs(u+1.27*abs(v)-.182);
      float rule=abs(abs(v)-.302);
      float cut=1.-smoothstep(.006,.021+pixel,min(stamp,rule));
      float socket=1.-smoothstep(.123,.284+pixel,length(vec2(.627-u,v)));
      float line=(1.-smoothstep(.025,.119,pixel))*cut;
      float etch=smoothstep(.3,.88,abs(n.z));
      // Each stamped diamond is backed by a tiny four-lobed flower.
      // Recesses retain dark oxide even where the faces are burnished.
      vec2 local=vec2(u-.627,v);
      float angle=atan(local.y,local.x+.0001);
      float quatrefoil=length(local)-.227-.027*cos(4.*angle);
      float limit=1.-smoothstep(.028,.102,pixel);
      float lip=(1.-smoothstep(.004,.014+pixel,abs(quatrefoil)))*limit;
      float scratch=(1.-smoothstep(.003,.019+pixel,abs(u+abs(v)-.092)))*limit;
      float centreCut=(1.-smoothstep(.023,.033+pixel,length(vec2(u,v))))*limit;
      float deco=max(line,max(scratch,lip));
      c*=1.-.781*socket*etch;
      c=mix(c,vec3(.592,.276,.081)*hammer*.836,deco*etch);
      c=mix(c,vec3(.024,.038,.027),centreCut*etch);
      metal=mix(metal,.866,etch*deco);
      rough=mix(rough,.287,etch*deco);
      exposure=1.-socket*etch*.48;
    }
    return .169+.831*smoothstep(.047,.917,exposure);
  }
`;

function hongluDrumForms(T,geo){
  hongluBird(T,geo);
  // The transverse UV of the metal castings carries their baked cavity
  // response. Full and low-detail indices address the same vertices.
  for(const [finish,encoded] of Object.entries(hongluContact)){
    const uv=geo['honglu'+finish].attributes.uv,visibility=materialBytes(encoded);
    if(uv.count!==visibility.length)throw Error('Rebuild the drum casts with tools/bake-honglu.cjs');
    for(let i=0;i<uv.count;i++)uv.setY(i,visibility[i]/255);
  }
  const turned=(id,profile,n)=>geo[id]=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
  geo.hongluSkin=new T.CircleGeometry(.5,112);
  turned('hongluPlinth',[[0,-.143],[1.235,-.143],[1.277,.026],[1.172,.28],[1.036,.503],
    [1.052,.897],[1.045,1.473],[1.109,1.597],[.998,1.787],[.601,1.962],[.49,2.169],[0,2.169]],32);
  turned('hongluCrest',[[0,-.28],[.832,-.28],[.836,-.095],[.687,.23],[.572,.53],
    [.454,.803],[.395,1.122],[.36,1.441],[.284,1.711],[.221,2.106],[.163,2.473],
    [.108,2.636],[.03,2.81],[0,2.813]],24);
  turned('hongluShell',[[.001,-.5],[.447,-.5],[.456,-.493],[.472,-.411],[.489,-.253],
    [.498,-.117],[.5,0],[.498,.117],[.489,.253],[.472,.411],[.456,.493],[.447,.5],[.001,.5]],96);
  turned('hongluRim',[[.431,-.5],[.478,-.5],[.491,-.421],[.498,-.263],[.5,.102],
    [.495,.178],[.493,.332],[.486,.427],[.468,.488],[.426,.488],[.419,.445],
    [.417,.328],[.42,.171],[.42,-.328],[.431,-.5]],112);
}

// A common cast head on all three drums. The cap, recurved crest and
// scrollwork below the brow are visible from the upper galleries.
function hongluDrumCap(work,X,Y,Z,scale,a){
  const {PI,sin,cos}=Math,turn=PI/2,{brass,sides}=work;
  const sea=0x2b5c50,gold=0xd99d4e,leaf=0xffce77,copper=0x944d31,ink=0x30232a,red=0x822d23;
  const p=(u,h,v)=>[X+(u*cos(a)+v*sin(a))*scale,Y+h*scale,Z+(v*cos(a)-u*sin(a))*scale];
  const piece=(d,id,u,y,v,w,h,l,c,b=0,r=0,t=0,m=brass)=>
    d.put(id,...p(u,y,v),w*scale,h*scale,l*scale,c,m,b+a,r,t);
  const ring=(d,y,w,h,c)=>piece(d,'collar',0,y,0,w,h,w,c);
  piece(work,'hongluPlinth',0,0,0,1,1,1,copper);
  for(const [y,w,h,c] of [[.121,2.533,.167,sea],[.346,2.372,.122,gold],[1.644,2.18,.177,gold],
    [1.849,2.067,.231,sea],[2.034,1.511,.134,gold],[3.398,1.223,.238,copper]])ring(work,y,w,h,c);
  piece(work,'shaft',0,2.743,0,.932,1.486,.964,sea);
  piece(work,'bead',0,4.086,0,2.469,2.216,2.44,red);
  piece(work,'hongluCrest',0,4.698,0,1,1,1,copper);
  ring(work,4.881,1.517,.211,gold);
  ring(work,5.104,1.171,.253,sea);
  ring(work,6.307,.706,.122,gold);
  piece(work,'bead',0,7.424,0,.228,.281,.241,leaf);
  for(let j=0;j<8;j++){
    const b=j*PI/4;
    piece(work,'lotusBlade',.269*sin(b),1.899,.269*cos(b),.601,1.824,.762,j%2?sea:copper,b);
    piece(work,'finBlade',.496*sin(b),4.964,.496*cos(b),.402,1.757,.754,j%2?gold:red,b,0,2.695);
  }
  work.near(X,Z,d=>{
    for(let j=0;j<12;j++){
      const t=j*PI/6;
      const radial=(id,r,y,w,h,l,c)=>piece(d,id,r*sin(t),y,r*cos(t),w,h,l,c,t);
      radial('tablet',1.003,.914,.436,1.142,.196,red);
      radial('filet',1.109,.914,.091,.948,.051,copper);
      radial('bead',1.127,1.472,.137,.137,.123,leaf);
      radial('finBlade',.407,5.139,.259,1.014,.349,j%2?red:gold);
    }
    for(const [y,w] of [[.48,2.24],[1.551,2.196],[2.282,1.117],[5.336,1.106],[5.452,1.023],[6.815,.528]])
      ring(d,y,w,.064,gold);
    for(const q of sides){
      const b=q<0?PI:0;
      const face=(id,u,y,v,w,h,l,c,r=0,t=0,m=brass)=>piece(d,id,q*u,y,q*v,w,h,l,c,b,r,t,m);
      face('tablet',0,4.341,1.115,.747,.811,.36,sea,PI/4);
      face('finBlade',0,4.519,1.261,.914,1.306,.574,gold,0,PI-.193);
      for(const s of sides){
        face('bead',s*.463,4.342,.975,.923,.872,.576,copper);
        face('shaft',s*.439,4.287,1.227,.514,.094,.514,gold,0,turn);
        face('bead',s*.428,4.244,1.288,.353,.284,.208,ink,s*.341,0,15);
        face('bead',s*.449,4.279,1.378,.143,.133,.082,leaf);
        face('courtScroll',s*.512,4.341,1.293,1.076,1.013,.141,gold,s*.587);
        face('filet',s*.382,4.589,1.371,1.052,.158,.166,gold,s*.42);
        face('lotusBlade',s*.878,4.579,.566,.821,1.749,.749,copper,s*.768,PI-.287);
        face('finBlade',s*1.054,4.712,.621,.689,1.397,.617,gold,s*.656,PI-.366);
        face('bead',s*.928,3.913,.709,.296,.264,.219,sea);
        face('tablet',s*.353,1.869,.954,.277,.291,.121,copper,PI/4);
      }
    }
  });
}

function buildHongluDrum(work,x,deck,D,cy){
  const {PI,sin,cos,atan2,hypot}=Math,turn=PI/2;
  const {sides,put,wood,stone,brass,light,slate,timber,wine}=work;
  const verdigris=0x429c7c,sea=0x1f6155,gold=0xeab25f,leaf=0xffce70,bronze=0x935032,
    ochre=0xb47842,brick=0x963b2b,ink=0x20303b,oak=0x5e3028;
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
      put('hongluRim',x,cy,D+1.886*q,14.14,.96,14.14,0x367163,73,a,0,turn);
      put('hongluSkin',x,cy,D+2.273*q,11.952,11.952,1,0xf4c692,34,a);
      put('wire',x,cy,D+2.356*q,12.172,12.172,10.619,leaf,brass);
      put('wire',x,cy,D+2.353*q,13.51,13.51,14.782,gold,brass);
      put('milled',x,cy,D+.751*q,14.931,14.931,12.319,bronze,brass);
      for(let i=0;i<32;i++){
        const t=i*PI/16;
        put('bead',x+6.392*sin(t),cy+6.392*cos(t),D+2.379*q,.361,.361,.442,
          i%2?bronze:ochre,brass);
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
          d.put('bead',...point(a,6.392,2.538),.24,.24,.143,leaf,brass);
          d.put('wire',...point(a,6.392,2.373),.427,.427,4.346,bronze,brass);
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

  function carriage(){
    // A narrow saddle leaves a strip of daylight between the hanging
    // rings, the backs of the two tails and the wheel housings.
    const foot=cy-7.388;
    for(const [y,w,h,l,c,m] of [[6.871,10.488,.366,4.79,oak,wood],
      [7.607,8.734,1.187,3.765,timber,wood],[8.224,7.013,.206,3.818,bronze,brass],
      [8.511,4.486,.387,3.101,oak,wood],[8.739,3.884,.12,3.244,gold,brass],
      [9.196,2.682,.845,2.746,sea,brass],[9.714,3.022,.212,2.841,bronze,brass]])
      put('filet',x,y,D,w,h,l,c,m);
    put('socket',x,foot,D,3.344,.679,3.291,sea,brass);
    for(const q of sides){
      // The paired trunnion caps share the axis of the drum. Engraved
      // cheek plates below the bearing return into the vertical stiles.
      const z=D+q*1.49;
      put('shaft',x,9.138,z,1.158,.411,1.158,bronze,brass,0,0,turn);
      put('shaft',x,9.138,z+q*.214,.842,.163,.842,sea,brass,0,0,turn);
      put('bead',x,9.138,z+q*.338,.373,.377,.297,leaf,brass);
      for(const s of sides)
        work.beam(x+s*.892,9.616,z,x+s*2.584,8.151,z,.427,oak,wood);
      work.near(x,D,d=>{
        d.put('milled',x,9.138,z+q*.296,.853,.853,1.778,gold,brass);
        for(const s of sides){
          d.beam(x+s*.857,9.614,z+q*.223,x+s*2.547,8.153,z+q*.223,.087,bronze,brass);
          d.put('courtScroll',x+s*1.36,8.722,z+q*.235,.734,.668,.131,gold,brass,
            s>0?0:PI,.727);
          for(let j=0;j<3;j++){
            const t=PI/3*j;
            d.put('bead',x+s*.482*cos(t),9.138+s*.482*sin(t),z+q*.245,.094,.094,.088,leaf,brass);
          }
        }
      });
    }
    const sign=D+2.413;
    put('filet',x,deck+.141,sign,2.109,.282,.994,slate,stone);
    put('filet',x,deck+.336,sign,1.914,.131,.843,gold,brass);
    put('tablet',x,5.112,sign,1.504,2.853,.411,sea,wood);
    put('filet',x,6.537,sign,1.936,.282,.902,bronze,brass);
    for(const s of sides){
      put('shaft',x+s*.814,5.129,sign,.186,2.918,.186,ochre,brass);
      put('socket',x+s*.814,deck+.521,sign,.349,.327,.349,gold,brass);
    }
    work.near(x,sign,d=>{
      for(const q of sides){
        const a=q>0?0:PI;
        d.put('brocade',x,5.102,sign+.224*q,.796,2.531,1,0x26725a,64,a);
        for(const s of sides){
          const X=x+s*.566;
          d.put('filet',X,5.091,sign+.241*q,.142,2.689,.121,gold,brass);
          d.put('filet',X,5.091,sign+.305*q,.068,2.611,.069,bronze,brass);
          d.put('filet',x,5.103+1.326*s,sign+.241*q,1.296,.104,.118,gold,brass);
          for(let j=0;j<5;j++)d.put('bead',X,4.083+j*.515,sign+.329*q,.102,.102,.077,leaf,brass);
        }
      }
    });
    for(const s of sides){
      const X=x+s*3.988;
      put('filet',X,deck+.284,D,3.427,.568,5.124,slate,stone);
      put('filet',X,5.352,D,2.889,3.156,4.337,wine,wood);
      put('filet',X,6.727,D,3.359,.716,4.564,oak,wood);
      for(const j of [0,1,2]){
        const u=x+s*(3.247+j*1.244);
        const height=6.336+j*1.092-deck;
        put('filet',u,deck+height*.5,D,.962,height,5.216,bronze,brass);
        for(const q of sides){
          put('filet',u,deck+height*.5,D+q*2.616,.617,height-.034,.203,sea,brass);
          work.beam(u,deck+.281,D+q*3.799,u,6.411+j*1.092,D+q*1.425,.753,
            j===2?bronze:oak,j===2?brass:wood);
        }
      }
      // Side drum wheels face the aisles, with a separate tooth ring.
      const Y=deck+2.416,U=x+s*6.18;
      put('shaft',U,Y,D,4.584,1.313,4.584,sea,brass,0,turn);
      put('shaft',U+s*.712,Y,D,3.881,.416,3.881,bronze,brass,0,turn);
      put('shaft',U+s*.937,Y,D,3.419,.171,3.419,ink,brass,0,turn);
      put('milled',U+s*.979,Y,D,3.837,3.837,6.24,gold,brass,turn);
      put('socket',U+s*1.198,Y,D,1.323,.691,1.323,gold,brass,0,-s*turn);
      put('bead',U+s*1.479,Y,D,.647,.886,.886,brick,brass);
      for(let i=0;i<24;i++){
        const a=i*PI/12;
        put('filet',U,Y+2.244*cos(a),D+2.244*sin(a),1.126,.317,.392,
          i%2?ochre:bronze,brass,0,0,a);
      }
      work.near(X,D,d=>{
        for(let i=0;i<12;i++){
          const a=i*PI/6;
          d.put('filet',U+s*1.062,Y+1.057*cos(a),D+1.057*sin(a),.102,1.419,.241,
            ochre,brass,0,0,a);
          d.put('bead',U+s*1.111,Y+1.53*cos(a),D+1.53*sin(a),.139,.214,.214,leaf,brass);
        }
        for(const q of sides){
          for(let j=0;j<3;j++){
            const u=x+s*(3.247+j*1.244);
            for(let k=0;k<7;k++){
              const y=6.241+j*1.092-k*.288;
              d.put('filet',u,y,D+q*(2.804-.011*k),1.021,.192,.268,
                k%2?ochre:gold,brass);
            }
            for(const side of sides){
              const [Y1,Y2]=[deck+.376,6.565+j*1.092];
              const xx=u+side*.348;
              d.beam(xx,Y1,D+q*4.029,xx,Y2,D+q*1.566,.114,leaf,brass);
            }
          }
          // Each cap is let into its own inclined bearer. No free
          // horizontal end projects into the gap over the middle pair.
          for(let j=0;j<3;j++){
            const u=x+s*(3.247+j*1.244);
            const h=6.241+j*1.092;
            d.put('filet',u,h+.184,D+q*2.28,1.022,.214,1.082,sea,brass);
            d.put('filet',u,h+.289,D+q*2.314,1.067,.081,1.172,bronze,brass);
            for(const t of sides){
              const v=u+t*.369;
              d.put('filet',v,h-.835,D+q*2.698,.109,2.111,.216,bronze,brass);
              for(let k=0;k<3;k++)
                d.put('bead',v,h-.576*k,D+q*2.939,.126,.126,.115,k===1?bronze:leaf,brass);
            }
          }
        }
      });
    }
    for(const q of sides){
      const yaw=q===1?0:PI;
      for(let i=-3;i<=3;i++){
        const X=x+i*.918;
        put('filet',X,7.584,D+q*2.046,.55,1.287,.57,bronze,brass);
        put('filet',X,7.532,D+q*2.317,.31,1.098,.078,oak,wood);
        put('filet',X,8.127,D+q*2.195,.652,.193,.338,gold,brass);
        work.near(X,D,d=>{
          for(const h of [7.118,7.934]){
            d.put('bead',X,h,D+q*2.374,.132,.132,.091,gold,brass);
            d.put('milled',X,h,D+q*2.371,.172,.172,.669,bronze,brass);
          }
          for(const s of sides)
            d.put('filet',X+s*.204,7.587,D+q*2.338,.051,.989,.052,ochre,brass);
        });
      }
      work.near(x,D,d=>{
        for(const [y,w,r] of [[6.724,10.481,2.403],[8.239,6.982,1.937],[8.518,4.472,1.551]])
          d.put('filet',x,y,D+q*r,w,.078,.127,ochre,brass);
        for(const s of sides){
          const u=x+s*2.328;
          d.put('shaft',u,5.128,D+q*2.112,.487,3.573,.487,bronze,brass);
          d.put('socket',u,deck+.366,D+q*2.112,.934,.728,.934,sea,brass);
          for(const h of [4.079,6.427,6.693])
            d.put('collar',u,h,D+q*2.112,.593,.184,.593,gold,brass);
        }
        d.put('brocade',x,6.936,D+q*2.456,4.691,.362,1,sea,8,yaw);
        d.put('tablet',x,6.618,D+q*2.551,1.779,.431,.467,bronze,brass);
        d.put('brocade',x,6.626,D+q*2.792,1.641,.362,1,gold,13,yaw);
      });
    }
  }
  for(const s of sides)pheasant(s);
  carriage();
  barrel();
  hongluDrumCap(work,x,cy+7.3,D,1,0);
}
