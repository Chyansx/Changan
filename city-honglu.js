// The membrane is dyed before it is stretched. All dimensions below
// belong to a 1000-unit circle, with the horizon just below its equator.
function hongluDrumSkin(T,pixels=1536,records=false){
  const canvas=document.createElement('canvas');
  canvas.width=pixels;canvas.height=records?pixels*1.25:pixels;
  const c=canvas.getContext('2d'),{PI,cos,sin}=Math,turn=2*PI;
  c.scale(pixels/1000,pixels/1000);
  c.translate(500,500);
  c.lineJoin=c.lineCap='round';
  const cream='#ffe8ad',ochre='#ba6937',ink='#173958',foam='#dcf1d1';
  function path(d,fill,stroke,w=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function disc(x,y,r,fill,stroke,w=1){
    c.beginPath();c.arc(x,y,r,0,turn);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function frame(x,y,w,h,angle,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);draw();c.restore();
  }
  const sky=c.createRadialGradient(0,53,90,0,10,520);
  sky.addColorStop(0,'#ffedaf');sky.addColorStop(.7,'#eec084');sky.addColorStop(1,'#bc724b');
  c.fillStyle=sky;c.fillRect(-500,-500,1000,1000);
  // Thin gilded sunbeams alternate with broad, faded washes of cinnabar.
  for(let j=-14;j<=14;j++){
    const a=j*PI/25;
    frame(0,-34,1,1,a,()=>{
      path('M-6 -185 L-15 -429 L0 -451 L15 -429 L6 -185Z','#ffa75351');
      path('M0 -194 V-418',null,'#fff2bcad',3.3);
      disc(0,-432,4,cream);
    });
  }
  const sun=c.createLinearGradient(0,-243,0,125);
  sun.addColorStop(0,'#ad2923');sun.addColorStop(.49,'#e24a20');sun.addColorStop(1,'#ffad34');
  disc(0,-37,207,null,'#ffffc5',3.5);
  disc(0,-37,197,sun,'#ffc85f',6);
  disc(0,-37,184,null,'#ffa746',2.6);
  for(let j=0;j<5;j++){
    const u=165-7*j;
    path('M-'+u+' '+(18+j*14)+' h'+2*u,null,'#ffbf4d8c',1.4+j*.52);
  }
  // Long auspicious clouds have a gold return inside the rolled edge.
  function cloud(){
    path('M-139 11 Q-93 -1 -76 -5 C-71 -29 -57 -40 -30 -35 C-8 -102 78 -85 65 -22 C113 -33 129 -8 172 -6 C144 1 86 7 41 2 C5 43 -45 34 -63 9 Q-102 15 -139 11Z',
      '#ffe7ac','#ce8643',3.1);
    path('M-121 10 Q-56 1 -36 -14 C-41 -61 24 -82 43 -46 C66 -6 7 19 -4 -9 C-13 -29 20 -39 22 -23 Q23 -16 13 -15 M-47 3 Q-18 31 21 11 M50 -13 Q77 -20 114 -7',
      null,'#e2a05a',4);
  }
  frame(-281,-165,1,.91,-.054,cloud);
  frame(297,-125,-.88,.78,-.05,cloud);
  frame(130,-316,-.79,.58,-.027,cloud);
  for(const [x,y,s] of [[-87,-292,1.15],[-149,-266,.86],[-129,-324,.56]])
    frame(x,y,s,s,-.21,()=>path('M-25 -7 Q-13 -7 1 2 Q11 -11 29 -13 Q12 -7 1 11 Q-12 0 -25 -7Z',ochre));
  // Two curling breakers carry the same profile as the birds' long tails.
  path('M-500 89 Q-353 11 -210 82 T95 78 T500 83 V500 H-500Z','#579395',cream,5);
  function breaker(){
    path('M-211 174 C-175 126 -159 51 -107 -26 C-33 -138 77 -108 80 -23 Q73 -44 55 -46 Q80 -20 49 19 Q52 -5 32 -12 C47 12 29 50 0 49 Q22 19 -5 10 C-48 2 -56 100 65 114 L174 204 Z',
      '#327b88',cream,6);
    path('M-137 79 C-106 -13 -63 -71 -3 -76 C36 -79 59 -58 61 -49 C20 -73 26 -33 -20 -37 C-54 -40 -92 1 -137 79Z',foam);
    path('M-147 112 C-110 57 -72 -33 -17 -25 C5 -22 25 -6 10 4 C-33 -35 -91 59 29 118 M-109 116 C-95 66 -77 40 -63 28 Q-86 81 -34 118',null,'#90d0bc',5);
    path('M-171 150 Q-126 105 -109 56 M-85 112 Q-72 80 -75 54 Q-68 94 -51 106',null,'#c5dfbb',3);
    for(const [x,y,r] of [[-90,-74,6],[-66,-103,9],[-42,-119,4],[35,-118,5],[82,-78,9],[104,-55,4],[88,-19,6]])
      disc(x,y,r,cream);
  }
  frame(-273,62,1.19,1.12,-.07,breaker);
  frame(286,95,-1.13,.96,.061,breaker);
  // Each wave is individually laid over the previous row. Broken crests
  // and the narrowing reflection keep the water from reading as a grid.
  for(let j=0;j<8;j++){
    const step=170+4*j;
    for(let i=-4;i<=3;i++){
      const x=(i+.5*(j&1))*step,y=125+j*58+sin(1.73*i+j*.58)*16;
      const high=58+14*cos(i*.73+1.31*j);
      const tint=['#285977','#246785','#1c4869','#236080'][(i+j*3+8)%4];
      frame(x,y,step/170,high/61,0,()=>{
        path('M-99 11 Q0 -116 99 11 L99 120 H-99Z',tint,ink,7);
        for(let k=0;k<4;k++){
          const b=9+k*16;
          path('M-93 '+b+' Q0 '+(b-118)+' 93 '+b,null,k===0?'#e6d096':k===1?'#93d1c6':'#619caa',k===0?5.8:3.4);
        }
        path('M-67 16 Q1 -66 67 16 M-46 16 Q1 -38 46 16',null,ink,2);
      });
    }
  }
  for(let j=0;j<16;j++){
    const x=sin(j*2.47)*46,y=79+j*8.9,w=12+59*(1-j/18)*(1+.45*sin(j*1.89));
    frame(x,y,w,.7+sin(j*1.86)**2,0,()=>path('M-1 0 Q.13 -3.6 1 0 Q.4 2 -1 0Z','#ffcb67'));
  }
  for(const [r,s,w] of [[490,'#8c432c',22],[479,'#fbd490',5],[466,'#914e31',3],[461,'#f3cf80',4]])
    disc(0,0,r,null,s,w);
  for(let j=0;j<144;j++){
    const a=j*turn/144;
    disc(473*cos(a),473*sin(a),j%3?2.1:3.7,j%3?cream:ochre);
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
      const k=Math.max(.003,w)/hypot(A-a,B-b);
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
    mesh(indices,1);mesh(mid,2);mesh(far,4);
  }
  const pair=(id,points,n,r)=>{
    for(const s of [-1,1])feather(id,points.map(([x,y,w,h,z])=>[x,y,w,h,s*z]),n,r);
  };
  // The whole breast continues into the cranial arch. The beak and the
  // three separated crest feathers make a clear silhouette against the nave.
  feather('Verdigris',[
    [6.53,-4.08,.16,.24,0],[8.19,-4.29,.96,1.31,0],[9.94,-3.03,1.79,1.81,0],
    [10.34,-1.42,1.32,1.41,0],[10.01,.52,.81,1.03,0],[10.42,1.76,.72,.88,0],
    [11.75,2.78,.88,.96,0],[12.72,2.91,.84,.87,0],[13.37,2.66,.42,.51,0],
    [13.66,2.59,.045,.048,0]],54,20);
  feather('Gilt',[[12.76,2.75,.29,.34,0],[13.32,2.8,.51,.61,0],[14.09,2.58,.34,.41,0],
    [14.58,2.16,.178,.19,0],[14.74,1.77,.009,.011,0]],20,12);
  feather('Vermilion',[[12.72,2.49,.09,.153,0],[13.26,2.22,.223,.37,0],
    [13.89,2.16,.129,.19,0],[14.32,2.09,.01,.03,0]],12);
  feather('Gilt',[[11.87,3.09,.039,.18,0],[11.72,3.87,.26,.34,0],[11.23,4.59,.181,.247,0],
    [11.26,5.26,.018,.021,0]]);
  feather('Vermilion',[[12.29,3.29,.161,.26,0],[11.64,4.13,.44,.509,0],
    [10.61,4.19,.321,.38,0],[9.68,4.48,.15,.21,0],[9.59,4.93,.016,.029,0]]);
  feather('Gilt',[[11.78,3.18,.26,.48,0],[10.74,3.36,.233,.32,0],
    [9.86,3.11,.212,.21,0],[9.22,3.54,.082,.126,0],[9.23,3.97,.008,.01,0]]);
  pair('Gilt',[[10.17,-2.31,.08,.191,1.61],[10.95,-1.34,.289,.28,1.22],
    [10.63,.54,.178,.171,.704],[10.85,1.47,.139,.148,.611],[11.83,2.16,.188,.156,.652],
    [12.92,2.43,.087,.113,.641],[13.18,2.57,.017,.056,.649]],37);
  pair('Gilt',[[8.35,-2.96,.185,.31,.739],[9.23,-1.68,.235,.216,.921],
    [9.31,.14,.203,.228,.689],[9.82,1.92,.14,.153,.584],[11.08,2.94,.114,.17,.82],
    [11.85,3.28,.089,.123,.771],[12.37,3.19,.03,.11,.826]],35);
  pair('Vermilion',[[9.65,-1.31,.1,.15,1.259],[9.87,-.51,.421,.161,1.129],
    [9.87,.69,.32,.117,.957],[10.22,1.79,.217,.128,.859],[11.38,2.63,.048,.143,.944]],25);
  for(let i=0;i<5;i++){
    const t=i*.41;
    pair('Gilt',[[10.22,-.129+t,.02,.052,1.054-t*.108],[10.01,-.42+t,.086,.087,1.192-t*.113],
      [9.53,-.6+t,.019,.074,1.017-t*.104]],9,7);
  }
  pair('Gilt',[[11.11,2.91,.052,.083,.816],[11.94,3.27,.13,.141,.853],
    [12.56,3.36,.136,.123,.816],[13.21,3.07,.036,.075,.599]]);
  // Long tail streamers return to the socket under the drum. A central
  // spine of gilt metal stands proud of each enamelled vane on both sides.
  for(let i=0;i<3;i++){
    const x=9.73+i*.81,y=-5.88-i*1.06;
    const vane=[[x-.43,-2.53,.33,.59],[x,-4.23,.76,.893],[x-1.3,y+.38,.62,.699],
      [x-3.34,y-.83,.507,.578],[x-6.91,y-1.415,.362,.455],[1.02+i*.72,y-1.099,.081,.153],
      [.37+i*.72,y-.793,.012,.049]];
    feather(i===1?'Vermilion':'Gilt',vane.map(([a,b,r,h])=>[a,b,r,h,0]),34,12);
    pair(i===1?'Gilt':'Verdigris',vane.map(([a,b,r,h])=>[a,b+.08*r,.68*r,.417*h,.698*h]),34,10);
    pair('Gilt',vane.map(([a,b,r,h])=>[a,b+.04*r,.117*r,.135*h,1.094*h]),32,6);
  }
  pair('Vermilion',[[8.68,-2.7,.17,.326,1.21],[9.74,-2.01,1.076,.532,1.317],
    [10.91,-2.8,1.396,.701,1.201],[11.31,-4.251,1.007,.57,1.051],
    [10.94,-5.73,.316,.315,.654],[10.19,-6.71,.009,.012,.54]],28,14);
  for(let i=0;i<4;i++){
    const u=i*.49;
    pair('Gilt',[[9.67,-2.16-u*.3,.031,.035,1.653],[10.75+.39*u,-2.69-u,.211,.167,1.888-.22*u],
      [11.22+.42*u,-3.57-u,.235,.209,1.729-.38*u],[11.24+.23*u,-4.87-u,.175,.156,1.427-.524*u],
      [10.73-.31*u,-5.867-u,.021,.035,.911-.367*u]],21,9);
  }
  for(const [id,{p,st,indices,mid,far}] of groups){
    const g=geo['honglu'+id]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(st,2));
    g.setIndex(indices);g.computeVertexNormals();
    g.userData.profiles=[[4.6,far],[14,mid]];
  }
}

// Eight broken slopes meet at lifted hips. The copper hip covers, the
// crescent eave and the bells all use the same roof section as the tiles.
function hongluRoofPoint(u,t,high){
  const a=Math.floor(u*8)*Math.PI/4,p=2*(u*8-Math.floor(u*8))-1;
  const r=.458*(high?.097+.208*t+.695*t**4:.579+.421*t);
  const y=(1-t)*(high?1:.33+.67*(1-t))+(high?.069:.312)*t**3*p**4;
  return [r*(Math.sin(a)+.41421356*p*Math.cos(a)),y,r*(Math.cos(a)-.41421356*p*Math.sin(a))];
}
function hongluForms(T,geo,patch,lathe){
  hongluBird(T,geo);
  const {sin,cos,abs}=Math;
  const turned=(id,profile,n)=>geo[id]=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
  geo.hongluSkin=new T.CircleGeometry(.5,112);
  geo.hongluInlay=new T.CircleGeometry(.5,80);
  // Each ray is an inset, not a flattened flower from the roof. The lip
  // sits a few millimetres above the stone and steps into the enamel well.
  patch('hongluRay',12,20,(u,t)=>{
    const f=2*u-1,belly=sin(Math.PI*t)**.734;
    const r=.5*belly*(.873+.201*t);
    const crown=(.26+.39*(1-f*f)+.19*abs(f)**7)*belly;
    return [f*r,t,crown,u,t];
  });
  geo.hongluDais=new T.CylinderGeometry(.5,.5,1,96);
  turned('hongluShell',[[.001,-.5],[.447,-.5],[.456,-.493],[.472,-.411],[.489,-.253],
    [.498,-.117],[.5,0],[.498,.117],[.489,.253],[.472,.411],[.456,.493],[.447,.5],[.001,.5]],96);
  turned('hongluRim',[[.431,-.5],[.478,-.5],[.491,-.421],[.498,-.263],[.5,.102],
    [.495,.178],[.493,.332],[.486,.427],[.468,.488],[.426,.488],[.419,.445],
    [.417,.328],[.42,.171],[.42,-.328],[.431,-.5]],112);
  lathe('hongluBell',[[.003,.284],[.249,.241],[.349,.113],[.401,-.261],[.5,-.491],[.468,-.502],
    [.421,-.467],[.337,-.316],[.294,.112],[.233,.319],[.142,.457],[.003,.49]],
    [0,2,4,7,10,11],[0,1,3,4,6,8,9,11]);
  for(const high of [true,false]){
    const name=high?'hongluCrown':'hongluEave';
    patch(name+'Tiles',64,high?16:7,(u,t)=>[...hongluRoofPoint(u,t,high),u*1.762,t*(high?1.391:.217)]);
    patch(name+'Lining',64,2,(u,t)=>{
      const [x,y,z]=hongluRoofPoint(u,1,high);
      return [x,y-t*(high?.021:.173),z,u,t];
    });
  }
  // The silk is fixed only at the head. The folds open out towards the
  // free corner, where the long gold hem curls back through the wind.
  patch('hongluStreamer',24,24,(u,t)=>{
    const v=2*u-1,hem=1-pennonCut*abs(v),f=t*hem;
    const wave=sin(u*16.2+f*5.18)+.52*cos(u*27.4-f*7.21);
    return [u-.5+.32*f*f-.134*sin(f*5.14)*f,
      -f+.037*sin(u*5.8+2*f)*f+.056*f**4,
      f*f*(1.04+.117*cos(4.6*f+v))+.051*wave*sin(t*1.95),u,1-f];
  });
  // A gathered sash hung high between the two spires. The end heights
  // are measured at the collars, well above the crest and birds below.
  patch('hongluDrape',56,12,(u,t)=>{
    const wave=sin(Math.PI*u),edge=t-.5;
    const crease=sin(21.7*t+4.36*u)+.43*sin(40.4*t-7.13*u);
    const drop=wave*(.805+.43*t+.063*crease+.071*sin(8.1*u));
    return [u-.5,u-drop,edge*(.073+.927*wave)+.07*wave*crease,u,1-t];
  });
}

function buildHonglu(work){
  const {PI,sin,cos,hypot,atan2}=Math,turn=PI/2;
  const {sides,wood,stone,brass,red,timber,wine,jade,slate,rock,amber,light}=work;
  const {frame,lamp,lattice,bracket}=breweryStock(work);
  const x=-252,z=146,D=119,cy=14.6,deck=3.34,arena=1.54,promenade=1.18;
  const gold=0xe1a353,leaf=0xffd185,bronze=0xac653c,patina=0x347974,sea=0x21605c,
    pine=0x187064,ink=0x1c3040,vermilion=0xa73a29,oak=0x613127,sand=0x938579;
  const rand=work.random(6341);
  // Pilasters of the main hall sit outside the ends of the birds' beaks.
  // Keep the aisle under the shell open all the way to the rear screens.
  function drum(){
    const axis=(id,y,d,w,h,c,m)=>work.put(id,x,y,D+d,w,h,w,c,m,0,0,turn);
    axis('hongluShell',cy,0,16.38,4.12,wine,wood);
    axis('hongluDais',cy,0,16.492,.39,bronze,brass);
    for(const s of sides){
      const yaw=s>0?0:PI;
      work.put('hongluRim',x,cy,D+1.933*s,16.031,.97,16.031,sea,brass,yaw,0,turn);
      work.put('hongluSkin',x,cy,D+2.273*s,13.61,13.61,1,0xffce8c,34,yaw);
      work.put('milled',x,cy,D+2.38*s,14.11,14.11,9.6,gold,brass);
      work.put('wire',x,cy,D+2.338*s,15.65,15.65,17.4,gold,brass);
      work.put('hongluVerdigris',x,cy,D,1,1,1,0x318e82,brass,yaw);
      work.put('hongluGilt',x,cy,D,1,1,1,leaf,brass,yaw);
      work.put('hongluVermilion',x,cy,D,1,1,1,vermilion,wood,yaw);
      const X=x+s*5.09;
      work.put('socket',X,deck+.36,D,4.23,.811,4.18,bronze,brass);
      work.put('octBase',X,deck+1.523,D,3.263,2.08,3.36,ink,wood);
      work.put('collar',X,deck+2.562,D,3.72,.61,3.773,sea,brass);
      work.beam(X,5.273,D,x+s*8.617,11.57,D,.944,bronze,brass);
      work.beam(X,5.284,D,x+s*3.82,8.21,D,.772,sea,brass);
      work.put('shaft',x+s*8.471,11.73,D,1.082,3.674,1.082,bronze,brass,0,turn);
      work.near(x+s*10.5,D,d=>{
        const {put,beam}=d;
        for(const [r,y,h] of [[3.59,4.137,.122],[3.652,5.473,.114],[3.729,6.073,.113]])
          put('collar',X,y,D,r,h,r,gold,brass);
        for(const q of sides){
          const a=q>0?0:PI;
          const pin=(u,v,t,r,h,c,id='collar')=>put(id,x+s*u,cy+v,D+q*t,r,h,r,c,brass,a,0,turn);
          // An enamel eye set in a raised socket, with a smaller dark pupil.
          pin(12.43,2.943,.861,.546,.177,leaf);
          pin(12.43,2.943,.956,.423,.067,bronze,'shaft');
          put('bead',x+s*12.46,cy+2.936,D+q*1.008,.302,.313,.152,ink,15);
          put('bead',x+s*12.504,cy+2.989,D+q*1.076,.074,.073,.041,light,1);
          // Recessed circular hinge at the root of each wing.
          const u=9.941,v=-2.866;
          pin(u,v,1.811,2.637,.341,bronze);
          pin(u,v,2.013,2.335,.198,sea);
          put('petalDisc',x+s*u,cy+v,D+q*2.121,2.129,2.129,1,ink,7,a);
          put('milled',x+s*u,cy+v,D+q*2.129,2.277,2.277,3.17,leaf,brass);
          pin(u,v,2.205,1.12,.287,gold,'socket');
          put('bead',x+s*u,cy+v,D+q*2.326,.731,.731,.517,0x8f3923,15);
          for(let i=0;i<12;i++){
            const b=i*PI/6;
            put('bead',x+s*(u+.931*sin(b)),cy+v+.931*cos(b),D+q*2.14,.102,.102,.105,leaf,brass);
          }
          const p=frame(X,D,a);
          put('brocade',...p(0,4.847,1.571),1.198,1.19,1,sea,7,a);
          for(const side of sides){
            beam(...p(.75*side,4.092,1.613),...p(.75*side,5.611,1.613),.14,gold,brass);
            beam(...p(.53*side,5.589,1.07),x+s*7.928,10.679,D+q*1.239,.198,leaf,brass);
          }
        }
      });
    }
    // The upper crest stands in silhouette, even above the far seats.
    work.put('socket',x,22.994,D,2.241,.679,2.188,gold,brass);
    work.put('bead',x,23.816,D,1.349,1.695,1.349,0xcc5030,15);
    work.put('finial',x,25.093,D,.863,1.957,.863,leaf,brass);
    for(const s of sides){
      work.put('finBlade',x+s*.624,23.317,D,.517,1.96,1.179,bronze,brass,s*turn);
      work.put('filet',x+s*.989,22.892,D+1.025,.672,.808,.473,patina,brass,0,-.313*s);
    }
    work.near(x,D,d=>{
      const {put,beam}=d;
      for(const q of sides){
        const a=q>0?0:PI;
        for(const [r,k,c] of [[13.59,2.348,bronze],[14.367,2.432,leaf],[15.239,2.438,gold],[15.96,2.161,bronze],[16.311,.938,bronze]])
          put('wire',x,cy,D+q*k,r,r,14.9,c,brass);
        for(let j=0;j<48;j++){
          const b=j*PI/24;
          const p=(angle,r,k)=>[x+sin(angle)*r,cy+cos(angle)*r,D+k*q];
          const r=7.334,w=j%3?.269:.367;
          put('bead',...p(b,r,2.436),w,w,w*.843,leaf,brass);
          if(j%3===0){
            put('tablet',...p(b,r,2.419),.422,.422,.083,bronze,brass,0,PI/4-b);
            put('filet',...p(b,8.061,1.919),.664,.293,1.022,bronze,brass,0,-b);
            put('filet',...p(b,8.201,1.916),.448,.117,.728,patina,brass,0,-b);
          }
          // Diagonal hide lacing follows the bulge of the stave barrel.
          const eye=p(b,8.022,1.608),bend=p(b+.033,8.198,1.011);
          beam(...eye,...bend,.063,gold,brass);
          beam(...bend,...p(b+.06545,8.264,.167),.062,gold,brass);
        }
        for(let i=-4;i<=4;i++){
          const b=i*PI/18,y=cy+8.275*cos(b),X=x+8.275*sin(b);
          put('filet',X,y,D+1.841*q,.699,.41,.599,jade,brass,0,-b);
          put('brocade',X,y,D+2.157*q,.647,.358,1,ink,8,a,-b*q);
          put('finial',X+.311*sin(b),y+.311*cos(b),D+1.834*q,.342,.697,.316,gold,brass,0,-b);
        }
      }
      for(let j=0;j<8;j++)put('lotusBlade',x,23.131,D,.748,1.36,1.099,j%2?gold:patina,brass,j*PI/4);
      for(const h of [24.467,24.714])put('collar',x,h,D,.92,.237,.92,bronze,brass);
      for(const s of sides){
        const p=(u,h)=>[x+s*u,h,D+1.241];
        beam(...p(.368,22.827),...p(1.012,24.041),.222,gold,brass);
        beam(...p(1.012,24.041),...p(.395,25.325),.156,bronze,brass);
        put('bead',...p(.919,23.934),.517,.53,.418,sea,15);
      }
    });
  }

  function lanternPost(d,X,y,Z,h,r){
    const {put}=d;
    put('socket',X,y+.18*r,Z,.96*r,.378*r,.96*r,slate,stone);
    put('shaft',X,y+h*.45,Z,.249*r,h*.885,.249*r,wine,wood);
    for(const k of [.39*r,h-.971*r,h+.812*r]){
      put('collar',X,y+k,Z,.43*r,.144*r,.43*r,gold,brass);
    }
    put('octRoof',X,y+h+.789*r,Z,1.39*r,.24*r,1.39*r,sea,brass);
    put('finial',X,y+h+1.065*r,Z,.39*r,.438*r,.39*r,gold,brass);
    put('wineLight',X,y+h,Z,r,r*1.399,r,light,5);
    put('collar',X,y+h-.734*r,Z,.839*r,.203*r,.839*r,bronze,brass);
    d.halo(X,y+h,Z,r*4.382,0xff8a21);
  }

  // A continuous stair with a lower bronze string at the side and a
  // small rolled nosing on every tread, visible in the public walk view.
  function stairs(front,top,base,n,run,width){
    const rise=(top-base)/n,step=run/n,foot=front+run;
    for(let j=0;j<n;j++){
      const y=top-rise*j;
      work.box(x,(base+y)*.5,front+step*(j+.5),width,y-base,step,j%2?rock:sand,stone);
    }
    for(const s of sides){
      const X=x+s*(width*.5+.055);
      work.box(X,(top+base)*.5-.105,(front+foot)*.5,.496,.632,hypot(run,top-base),rock,stone,
        0,0,atan2(top-base,run));
      work.beam(X,top+.921,front,X,base+.921,foot,.122,oak,wood);
    }
    work.near(x,front+run*.5,d=>{
      const {put,beam}=d;
      for(let j=0;j<n;j++){
        const y=top-rise*j,z=front+step*(j+.5);
        put('filet',x,y-.038,z+step*.47,width+.016,.078,.063,sand,stone);
        put('filet',x,y+.011,z,width*.399,.022,step+.01,wine,wood);
        for(const s of sides){
          put('filet',x+width*.183*s,y+.028,z,.041,.014,step+.009,gold,brass);
          put('filet',x+width*.164*s,y+.028,z,.014,.013,step+.009,bronze,brass);
        }
      }
      for(const s of sides){
        const X=x+s*(width*.5+.055);
        for(const h of [.412,.986])beam(X,top+h,front,X,base+h,foot,.067,gold,brass);
        for(let j=0;j<=4;j++){
          const Z=front+run*.25*j,y=top-(top-base)*.25*j;
          put('shaft',X,y+.477,Z,.217,1.177,.217,red,wood);
          put('socket',X,y+.236,Z,.381,.28,.381,bronze,brass);
          put('collar',X,y+.976,Z,.311,.127,.311,leaf,brass);
          put('finial',X,y+1.237,Z,.304,.445,.304,gold,brass);
        }
      }
    });
  }

  // All three rear roofs and the two short side wings use the city's
  // hip profile. The ridge and eave returns follow the actual tile mesh.
  function courtRoof(X,Z,y,w,h,depth,a=0){
    const p=frame(X,Z,a);
    work.put('roof',X,y,Z,w,h,depth,0x205054,3,a);
    work.box(X,y-.214,Z,w-.96,.414,depth-.91,timber,wood,a);
    work.box(X,y+h+.031,Z,w*.591,.243,.394,sea,brass,a);
    for(const s of sides){
      work.box(...p(0,y-.533,s*(depth/2-1.16)),w-2.19,.653,.557,wine,wood,a);
      work.box(...p(s*(w/2-1.27),y-.517),.508,.619,depth-2.44,oak,wood,a);
    }
    work.near(X,Z,d=>{
      const {put,beam,box}=d;
      box(X,y+h+.192,Z,w*.595,.106,.254,gold,brass,a);
      for(const s of sides){
        const edge=s*depth/2;
        put('finBlade',...p(s*w*.289,y+h-.07),.634,1.074,1.17,bronze,brass,a+s*turn);
        box(...p(0,y-.81,edge-1.16*s),w-2.05,.153,.606,patina,brass,a);
        for(const q of sides){
          const hip=t=>p(q*w*(.29+.21*t),y+h*((1-t)**2+.32*t**3),edge*t);
          const lip=t=>p(q*w*.5*t,y+h*.32*t**5-.035,edge);
          for(let j=0;j<10;j++){
            beam(...lip(j/10),...lip((j+1)/10),.154,bronze,brass);
            if(j%2===0)beam(...hip(j/10),...hip((j+2)/10),.192,patina,brass);
          }
          const [u,v,r]=hip(1);
          put('finBlade',u,v-.082,r,.361,h*.275,.734,gold,brass,a+atan2(q,s));
          box(u,v-.291,r,.059,.625,.06,gold,brass);
          put('hongluBell',u,v-.865,r,.461,.595,.461,gold,brass);
        }
        const n=Math.ceil(w/.524);
        for(let j=0;j<n;j++){
          const t=(j+.5)/n-.5,u=w*t,v=y+h*.32*Math.abs(2*t)**5;
          beam(...p(u*.876,y-.247,edge-1.209*s),...p(u,v-.147,edge),.144,oak,wood);
          put('tileCap',...p(u,v-.102,edge+.042*s),.292,.186,.292,j%4?sea:bronze,brass,a,0,s*turn);
        }
      }
    });
  }

  // The front lip of each projecting floor is the datum for the posts,
  // fascia, apron and sloping brackets. Local +Z faces the well.
  function galleryEdge(X,Z,y,a,width,bays){
    const p=frame(X,Z,a),step=width/bays;
    work.box(...p(0,y-.164),width+.197,.405,.347,wine,wood,a);
    work.box(...p(0,y+1.123),width+.146,.176,.186,vermilion,wood,a);
    // The return shares its corner post with the front balustrade.
    const corner=a===0?-1:a<0?bays:0;
    for(let i=0;i<=bays;i++)if(i!==corner)
      work.box(...p(-width/2+step*i,y+.582),.226,1.318,.211,red,wood,a);
    work.near(X,Z,d=>{
      const {put,box,beam}=d;
      put('brocade',...p(0,y-.156,.184),width,.318,1,patina,8,a);
      box(...p(0,y+1.229),width+.169,.064,.167,gold,brass,a);
      box(...p(0,y+.298),width,.136,.159,oak,wood,a);
      for(let i=0;i<=bays;i++){
        const u=-width/2+step*i;
        if(i!==corner)put('finial',...p(u,y+1.404),.274,.389,.274,bronze,brass);
        if(i===bays)break;
        for(let j=1;j<=5;j++)box(...p(u+step*j/6,y+.689),.078,.751,.084,oak,wood,a);
        for(const q of sides)
          beam(...p(u+step*.5,y+.981),...p(u+step*(.5+q*.203),y+.38),.082,patina,wood);
      }
    });
  }

  function screenBay(X,Z,a,y,w,h,lit){
    const p=frame(X,Z,a);
    work.box(...p(0,y,.057),w,h,.155,lit?amber:timber,lit?2:wood,a);
    work.near(X,Z,d=>{
      for(const s of sides){
        d.box(...p(0,y+s*h*.5,.164),w+.224,.171,.229,oak,wood,a);
        d.box(...p(s*w*.493,y,.153),.152,h-.094,.214,red,wood,a);
        d.box(...p(s*w*.179,y,.14),.103,h-.094,.137,oak,wood,a);
      }
      if(!lit)d.put('petalDisc',...p(0,y,.229),.78,.78,1,sea,7,a);
    });
  }

  // A lower central hall leaves a notch between the two tall lookouts.
  // Only the narrow upper balconies project beyond the rear wall (Z=106).
  function rearHall(){
    const Z=99.12;
    work.level(x,.031,Z,35.94,23.429,13.76,wine,wood);
    work.level(x,.019,Z,36.31,2.951,14.028,slate,stone);
    courtRoof(x,Z,23.46,19.36,3.84,17.91);
    for(const y of [10.42,17.08,23.46]){
      work.box(x,y-.313,Z,36.262,.599,14.11,timber,wood);
      work.box(x,y-.106,Z,36.373,.163,14.227,sea,brass);
      if(y===23.46)continue;
      work.box(x,y-.294,107.454,23.56,.588,3.019,oak,wood);
      galleryEdge(x,108.91,y,0,23.09,6);
      for(let j=-2;j<=2;j++)
        screenBay(x+j*4.137,106,0,y+3.157,3.598,3.882,(j===0)!==(y===17.08));
      work.near(x,107,d=>{
        for(let i=-2;i<=2;i++){
          const u=x+i*4.137;
          d.beam(u,y-1.794,106,u,y-.459,108.618,.333,red,wood);
          d.box(u,y-.652,107.552,.496,.359,3.219,oak,wood);
        }
      });
    }
    for(let i=-3;i<=3;i++){
      const X=x+i*5.03;
      for(let j=0;j<3;j++)
        screenBay(X,92.24,PI,6.178+6.787*j,4.34,3.37,(i+j)%3!==0);
    }
    for(const s of sides){
      const X=x+s*13.751,top=s<0?34.14:35.88;
      for(const size of [2.069,6.206,10.343])
        work.put('shaft',x+s*size,16.571,106.274,.47,13.775,.47,red,wood);
      for(let j=0;j<3;j++){
        const Y=6.178+j*6.787;
        for(const t of sides)screenBay(x+17.97*s,Z+3.23*t,s*turn,Y,4.979,3.472,j!==1);
      }
      work.level(X,23.46,Z,8.174,top-23.46,13.462,0x482432,wood);
      courtRoof(X,Z,top,11.581,3.117,17.91);
      const landing=top-4.957;
      work.box(X,landing-.342,Z,8.936,.726,14.804,oak,wood);
      work.box(X,landing-.231,106.998,8.827,.462,2.988,oak,wood);
      galleryEdge(X,108.401,landing,0,8.577,3);
      for(const q of sides){
        const u=X+q*3.829;
        work.put('shaft',u,(top+23.46)/2,105.927,.616,top-23.46,.616,red,wood);
        work.beam(u,landing-2.261,105.832,u,landing-.337,108.177,.441,oak,wood);
        for(const j of sides)
          screenBay(X+q*4.087,Z+j*3.236,q*turn,top-2.856,4.925,2.64,q===s);
        for(const j of sides)
          screenBay(X+j*1.763,Z+q*6.731,q>0?0:PI,top-2.856,3.126,2.812,q===j);
      }
      work.near(X,106,d=>{
        for(const q of sides){
          const u=X+q*3.829;
          bracket(d,u,top-.58,105.927,0,1.583);
          d.put('collar',u,landing+.214,105.927,.762,.261,.762,gold,brass);
        }
        d.put('brocade',X,top-1.05,105.938,6.891,.476,1,sea,13);
      });
    }
    work.near(x,108,d=>{
      for(const s of sides){
        lattice(d,x+s*2.742,5.662,106.243,2.389,4.253,0,light);
        d.box(x+s*4.23,5.768,106.751,.574,5.13,.72,oak,wood);
      }
      d.put('filet',x,7.688,106.594,9.632,.496,.952,red,wood);
      d.put('brocade',x,7.683,107.081,9.312,.397,1,sea,8);
    });
  }

  // The front pillars stop behind the birds. The east gallery gets one
  // more landing, but both hipped roofs stay under the adjacent spire.
  function sideGallery(s){
    const top=s<0?23.83:27.926,levels=s<0?[10.42,17.08]:[10.42,17.08,23.46];
    const X=x+s*16.29,inner=x+s*11.912;
    const posts=[107.521,111.947,115.89],a=-s*turn;
    const middle=x+s*14.692;
    courtRoof(middle,113.29,top,12.726,2.64,8.256,turn);
    work.level(x+s*16.947,10.42,111.347,1.015,top-10.42,10.391,timber,wood);
    work.box(inner,top-.588,111.799,.464,.689,9.816,red,wood);
    for(const Z of posts){
      work.put('shaft',X,(top+deck)/2,Z,.863,top-deck,.863,vermilion,wood);
      work.put('socket',X,deck+.513,Z,1.671,1.05,1.671,rock,stone);
      work.put('shaft',inner,(top+10.42)/2,Z,.52,top-10.42,.52,red,wood);
      for(const y of levels)
        work.beam(X,y-(y===10.42?1.387:2.787),Z,inner,y-.407,Z,.417,oak,wood);
      work.near(X,Z,d=>{
        d.put('collar',X,deck+1.06,Z,1.126,.293,1.126,bronze,brass);
        for(const y of levels){
          d.box(middle,y-.637,Z,5.99,.337,.423,vermilion,wood);
          for(const dy of [-.877,.289])
            d.put('collar',X,y+dy,Z,.991,.156,.991,gold,brass);
          d.put('collar',inner,y+.296,Z,.68,.225,.68,bronze,brass);
        }
        bracket(d,inner,top-.64,Z,a,1.612);
        d.put('collar',inner,top-1.23,Z,.693,.167,.693,gold,brass);
      });
    }
    for(const [i,y] of levels.entries()){
      const height=(levels[i+1]??top)-y;
      work.box(middle,y-.241,111.439,5.791,.482,10.707,oak,wood);
      galleryEdge(inner,112.895,y-.032,a,7.65,3);
      galleryEdge(middle,116.72,y,0,5.56,2);
      for(const q of sides)
        screenBay(x+s*16.4395,111.718+q*2.078,a,y+height*.49,3.175,height*.523,q===s);
    }
    const upper=levels.at(-1),head=top-upper;
    work.box(middle,upper+head/2-.031,115.27,4.841,head-.062,.357,wine,wood);
    screenBay(middle,115.4485,0,upper+head*.483,3.778,head*.502,true);
    const rig=x+s*16.334;
    work.box(rig,top-1.134,117.648,.238,.259,3.863,oak,wood);
    work.put('silkBanner',rig,top-1.242,118.946,1.944,top-13.6,3.22,0x9b2632,43);
    work.near(middle,117,d=>{
      const {put,box,beam}=d;
      put('shaft',rig,top-1.196,118.946,.166,2.513,.166,gold,brass,0,turn);
      for(const q of sides){
        const u=rig+q*1.229;
        put('finial',u,top-1.196,118.946,.263,.474,.263,gold,brass,0,-q*turn);
      }
      bracket(d,inner,top-.56,115.89,0,1.928);
      bracket(d,X,top-.56,115.89,0,1.928);
      beam(X,top-2.52,115.89,rig,top-1.216,118.783,.224,red,wood);
      box(inner,top-.782,117.539,.271,.293,3.58,oak,wood);
      box(inner,top-1.482,119.163,.069,1.276,.069,gold,brass);
      lamp(d,inner,top-2.698,119.163,.915,light);
    });
  }

  // The two smaller drums turn toward the arena. A warm plain membrane,
  // four chased petals and a low saddle distinguish them from the sea drum.
  function sideDrum(s){
    // Each secondary drum has its own low platform forward of the main
    // stair. The balcony rail passes behind it, clear of the membrane.
    const X=x+s*18.77,Z=125.85,a=-s*.162,p=frame(X,Z,a),deck=2.186,y=deck+4.27;
    const body=s<0?0x852f28:0x69303a;
    work.level(X,.012,Z,8.01,1.875,3.855,slate,stone);
    work.level(X,1.887,Z,8.12,.299,4.014,rock,stone);
    work.box(X,1.746,Z+1.947,8.014,.224,.126,bronze,brass);
    work.box(...p(0,deck+.277),5.784,.554,2.333,wine,wood,a);
    work.put('filet',...p(0,deck+.625),5.911,.142,2.429,sea,brass,a);
    work.put('octBase',...p(0,deck+.834),2.18,.32,1.88,bronze,brass,a);
    work.put('hongluShell',X,y,Z,6.656,1.678,6.656,body,wood,a,0,turn);
    work.put('hongluDais',X,y,Z,6.742,.239,6.742,sea,brass,a,0,turn);
    work.put('socket',X,y+3.448,Z,1.312,.468,1.16,bronze,brass);
    work.put('finial',X,y+4.043,Z,.962,1.146,.896,gold,brass);
    for(const q of sides){
      const b=q<0?a+PI:a;
      const face=frame(X,Z,b);
      work.put('lip',...face(0,y,.788),6.633,6.633,7.84,patina,brass,b);
      work.put('petalDisc',...face(0,y,.857),5.743,5.743,1,s<0?0xe9995a:0xbb7344,61,b);
      work.put('milled',...face(0,y,.945),5.713,5.713,6.44,gold,brass,b);
      for(const t of sides)
        work.beam(...p(t*2.359,deck+.66,q*.714),...p(t*1.711,y-2.416,q*.62),.491,oak,wood);
    }
    work.near(X,Z,d=>{
      const {put,beam}=d;
      put('brocade',...p(0,deck+.278,1.178),5.49,.404,1,sea,11,a);
      for(const sign of sides){
        const u=sign*3.613;
        put('shaft',X+u,deck+.477,Z+1.801,.22,.96,.22,vermilion,wood);
        put('finial',X+u,deck+1.016,Z+1.801,.393,.479,.393,leaf,brass);
        beam(X+u,deck+.934,Z+1.801,X+u,deck+.934,Z-1.819,.155,bronze,brass);
        put('shaft',X+u,deck+.477,Z-1.819,.22,.96,.22,vermilion,wood);
      }
      for(let i=0;i<6;i++)
        put('lotusBlade',X,y+3.533,Z,.417,.737,.669,i%2?patina:bronze,brass,i*PI/3);
      for(const q of sides){
        const b=q<0?a+PI:a,face=frame(X,Z,b);
        const rim=(angle,r,z)=>face(sin(angle)*r,y+cos(angle)*r,z);
        put('wire',...face(0,y,.888),5.247,5.247,6.11,bronze,brass,b);
        put('wire',...face(0,y,1.025),6.534,6.534,7.781,gold,brass,b);
        put('petalDisc',...face(0,y,.881),.62,.62,1,body,7,b);
        for(let j=0;j<24;j++){
          const t=j*PI/12;
          put('bead',...rim(t,3.03,1.088),.172,.172,.127,leaf,brass,b);
          beam(...rim(t,3.163,.628),...rim(t+PI/48,3.325,.314),.081,bronze,brass);
          beam(...rim(t+PI/48,3.325,.314),...rim(t+PI/24,3.364,.097),.081,bronze,brass);
          if(j%6===3){
            put('hongluRay',...rim(t,1.341,.882),.489,.891,.107,body,52,b,-t);
            put('petalDisc',...rim(t,1.825,.963),.319,.319,1,sea,7,b);
            for(const v of [-.146,.146])
              put('hongluRay',...rim(t+v,1.581,.879),.241,.752,.073,body,52,b,-t-v);
          }
        }
        for(const t of sides){
          put('socket',...p(t*2.359,deck+.763,q*.714),.76,.267,.741,bronze,brass,a);
          put('collar',...p(t*2.217,deck+1.005,q*.687),.641,.147,.634,gold,brass,a,-t*.51);
        }
      }
    });
  }

  // The stands face across the performance floor. Their upper boxes
  // project beyond the stone piers, leaving the stepped seating open.
  function viewingGallery(s){
    const X=x+s*31.62,a=-s*turn;
    const p=frame(X,142,a);
    const floors=s<0?[8.12,15.52,22.94]:[8.12,15.52];
    const top=floors.at(-1)+5.95;
    work.level(X,0,142,4.71,2.11,30.12,slate,stone);
    work.level(X,2.11,142,4.31,top-2.11,29.83,0x4e2532,wood);
    for(let i=-3;i<=3;i++){
      const u=i*4.76;
      work.put('shaft',...p(u,(top+1.76)*.5,2.29),.87,top-1.76,.87,vermilion,wood);
      work.put('socket',...p(u,1.677,2.29),1.46,2.26,1.46,rock,stone);
      for(const [j,y] of floors.entries()){
        const out=j===1?6.68:4.751;
        work.beam(...p(u,y-3.91,2.514),...p(u,y-.351,out-.276),.502,oak,wood);
        if(i<3){
          const [bx,,bz]=p(u+2.38,0,2.152);
          screenBay(bx,bz,a,y+2.782,4.07,3.239,(i*3+j+3+s)%4===0);
        }
      }
      work.near(X,142+u*s,d=>{
        for(const y of floors){
          d.put('collar',...p(u,y+.511,2.29),1.091,.177,1.091,bronze,brass);
          d.put('collar',...p(u,y-1.732,2.29),1.091,.146,1.091,gold,brass);
          d.box(...p(u,y-.611,3.248),.589,.361,4.123,red,wood,a);
        }
        bracket(d,...p(u,top-.66,2.29),a,1.712);
      });
    }
    for(const [i,y] of floors.entries()){
      const out=i===1?6.68:4.751;
      work.box(...p(0,y-.31,(out+1.618)/2),29.89,.59,out-1.615,oak,wood,a);
      const [u,,v]=p(0,y,out);
      if(i===1){
        galleryEdge(u,v,y,a,12.68,4);
        for(const q of sides)galleryEdge(u,v+q*13.792,y,a,2.107,1);
      }else galleryEdge(u,v,y,a,29.71,9);
      for(const t of sides){
        work.box(...p(14.729*t,y+1.12,(out+2.29)*.5),.237,.192,out-2.29,red,wood,a);
        work.box(...p(14.729*t,y+.512,(out+2.29)*.5),.219,1.051,.227,red,wood,a);
        const end=142+t*14.916;
        screenBay(X,end,t<0?PI:0,y+2.677,3.229,2.854,t===s||i===0);
        work.box(X,y-.256,end,4.65,.514,.84,oak,wood);
        for(const q of sides)work.box(X+q*1.961,y+2.555,end,.414,5.632,.402,red,wood);
      }
      const back=X+s*2.157;
      for(let j=-2;j<=2;j++)screenBay(back,142+j*5.73,-a,y+2.718,4.42,3.178,(i+j)%2===0);
      work.box(back,y-.28,142,1.296,.554,30.037,red,wood);
      work.put('tile',back,y+.041,142,30.228,1.036,3.141,ink,3,a);
      work.box(back+s*.68,y-.47,142,.175,.128,30.121,bronze,brass);
    }
    courtRoof(X-1.24*s,142,top,32.74,3.81,9.38,a);
    // Project a pair of listening rooms above the long side balconies.
    for(const t of [-1,1]){
      const u=t*9.52;
      const [cx,,cz]=p(u,0,5.746);
      const y=15.52;
      work.box(cx,y+2.426,cz,6.313,4.836,4.062,wine,wood,a);
      screenBay(cx-s*2.02,cz,a,y+2.431,5.181,2.81,t===s);
      screenBay(cx,cz+3.157,0,y+2.431,2.953,2.71,false);
      work.box(...p(u,y-.372,6.174),7.577,.698,5.285,red,wood,a);
      galleryEdge(X-s*8.679,cz,y,a,7.344,3);
      work.put('tile',cx,y+4.83,cz,9.184,1.887,7.508,jade,3,a);
      for(const q of sides){
        const v=u+q*3.174;
        work.beam(...p(v,10.62,2.396),...p(v,15.033,8.049),.661,wine,wood);
        work.put('shaft',...p(v,17.917,7.778),.356,4.96,.356,vermilion,wood);
        work.near(cx,cz,d=>{
          d.beam(...p(v,11.93,4.267),...p(v,14.9,8.092),.177,gold,brass);
          d.box(...p(v,15.218,6.318),.36,.35,5.641,oak,wood,a);
          bracket(d,...p(v,19.82,7.778),a,1.28);
        });
      }
      work.near(cx,cz,d=>{
        const [xx,,zz]=p(u,0,8.624);
        d.box(xx,14.178,zz,.063,1.96,.063,bronze,brass);
        lamp(d,xx,12.374,zz,.916,light);
      });
    }
    // Silk standards are suspended from the two corner posts. Long
    // upper ends catch the wind; the inner pair frame the birds' beaks.
    for(let i=0;i<2;i++){
      const h=i?14.48:top+2.38,xx=x+s*(i?23.38:24.15),zz=i?135.51:125.98;
      if(i){
        work.beam(xx,14.93,zz,xx,13.632,zz,.176,bronze,brass);
      }else{
        work.put('shaft',xx,h*.5,zz,.326,h,.326,oak,wood);
        work.put('socket',xx,.514,zz,1.189,1.046,1.189,rock,stone);
        work.beam(xx,7.31,zz,X,8.02,127.41,.398,wine,wood);
        work.beam(xx,top-1.096,zz,X-s*2.959,top-.218,128.44,.372,red,wood);
      }
      work.put('shaft',xx,h-.745,zz,.207,4.831,.207,bronze,brass,0,turn);
      if(!i)work.put('finial',xx,h+.712,zz,.867,1.643,.867,gold,brass);
      work.put('hongluStreamer',xx,h-.824,zz+.239,2.586,h*.571,4.9,
        i?0x61303e:0xa82338,i?45:43,-s*.43);
      work.near(xx,zz,d=>{
        for(const y of i?[h-.61]:[1.14,h-2.15,h-.61])d.put('collar',xx,y,zz,.497,.136,.497,gold,brass);
        for(const q of sides){
          d.beam(xx,i?14.93:h-2.043,zz,xx+q*1.43,h-.739,zz,.112,bronze,brass);
          d.put('finial',xx+q*2.671,h-.745,zz,.451,.857,.451,gold,brass,0,-q*turn);
        }
      });
    }
  }

  function court(){
    // The footing ends at the underside of the paving. Two coincident
    // top faces made the entire forecourt change finish during a pan.
    const paving=.326;
    work.level(x,.02,114.4,34.24,deck-.02-paving,18.6,slate,stone);
    work.box(x,deck-paving*.5,114.409,34.63,paving,18.758,sand,16);
    work.box(x,deck-.51,114.417,34.678,.127,18.779,bronze,brass);
    stairs(123.79,deck,arena,10,4.78,10.88);
    rearHall();
    const strap=1.476;
    work.put('hongluDrape',x,29*strap,115.91,54,4*strap,6.84,0xa63036,41);
    for(const s of sides){
      const end=x+27*s,y=(s>0?33:29)*strap;
      work.put('collar',end,y,114,4.103,.451,4.103,bronze,brass);
      work.put('socket',end,y,115.92,.536,.943,.536,gold,brass,0,0,turn);
      sideGallery(s);
      viewingGallery(s);
      sideDrum(s);
      // The service counters sit beside the entry, out of the ceremonial aisle.
      const desk=x+s*10.944;
      work.box(desk,5.779,108.449,7.53,4.88,.388,wine,wood);
      work.box(desk,deck+.497,111.893,6.084,.994,1.504,red,wood);
      work.box(desk,deck+1.038,111.893,6.261,.119,1.61,oak,30);
      work.put('roof',desk,8.213,110.44,8.187,1.263,7.57,jade,3);
      work.near(desk,111.92,d=>{
        for(let j=-1;j<=1;j++){
          const X=desk+j*2.073;
          lattice(d,X,6.061,108.745,1.866,3.487,0,amber,j!==s);
          d.put('tablet',X,deck+.493,112.681,1.982,.786,.087,timber,wood);
          d.put('brocade',X,deck+.493,112.737,1.862,.671,1,jade,11);
        }
        dressHongluDesk(d,desk,s,deck,work);
        for(const q of sides){
          d.put('shaft',desk+q*3.176,5.772,112.032,.309,4.862,.309,wine,wood);
          d.box(desk+q*2.51,7.984,113.005,.059,.582,.057,gold,brass);
          lamp(d,desk+q*2.51,7.249,113.005,.611);
          bracket(d,desk+q*3.176,8.193,112.034,0,1.109);
        }
        d.box(desk,8.014,112.35,7.466,.362,.496,oak,wood);
        d.put('brocade',desk,8.01,112.618,7.263,.302,1,patina,8);
      });
      work.near(x+s*8,122,d=>{
        const p=frame(x,123.57,0);
        const {put,box}=d;
        for(let k=0;k<4;k++){
          const u=(7.034+k*2.783)*s;
          put('tablet',...p(u,2.147,.211),2.698,1.127,.207,slate,stone);
          put('brocade',...p(u,2.147,.325),2.431,.934,1,sand,17);
          box(...p(u,deck+1.091),2.761,.173,.169,red,wood);
          box(...p(u,deck+1.197),2.778,.069,.102,gold,brass);
          box(...p(u,deck+.301),2.788,.137,.137,oak,wood);
          for(let j=-2;j<=2;j++)box(...p(u+j*.521,deck+.702),.092,.742,.093,oak,wood);
          for(const q of sides){
            const X=u+q*1.357;
            put('shaft',...p(X,deck+.578),.238,1.302,.238,vermilion,wood);
            put('finial',...p(X,deck+1.392),.282,.38,.282,gold,brass);
          }
        }
        box(...p(7.6*s,2.415,.678),1.573,1.806,1.474,slate,stone);
        put('filet',...p(7.6*s,3.309,.738),1.683,.199,1.591,sand,stone);
        lanternPost(d,x+s*7.6,3.38,124.7,4.22,1.235);
      });
    }
  }

  function field(){
    const disc=(r,y,h,c,m)=>work.put('hongluDais',x,y,z,2*r,h,2*r,c,m);
    disc(30.94,.349,.678,slate,stone);
    disc(30.46,.736,.211,rock,stone);
    disc(30.25,.883,.096,bronze,brass);
    disc(30.08,1.046,.268,0x74635c,16);
    disc(19.84,1.242,.128,slate,stone);
    disc(19.67,1.326,.064,bronze,brass);
    disc(19.47,1.439,.202,0xa68972,16);
    work.box(x,1.087,175.735,9.672,.203,.689,sand,stone);
    stairs(176.08,promenade,.032,7,3.879,9.23);
    for(const s of sides){
      work.near(x+s*5.22,178,d=>lanternPost(d,x+s*5.22,.023,179.75,3.426,.823));
    }
    work.near(x,z,d=>{
      const {put}=d;
      // All the inlays are flush with the field. A raised outer ring
      // separates the two shallow approach steps from the competition floor.
      for(const [r,h,c] of [[19.39,1.533,bronze],[18.86,1.526,gold],[16.76,1.536,bronze],
        [5.44,1.543,bronze],[5.241,1.545,gold],[2.831,1.551,bronze]])
        put('wire',x,h,z,r*2,r*2,6.75,c,brass,0,0,-turn);
      put('hongluInlay',x,1.553,z,10.209,10.209,1,0x846f5c,17,0,0,-turn);
      put('petalDisc',x,1.564,z,5.446,5.446,1,patina,7,0,0,-turn);
      for(let j=0;j<24;j++){
        const a=j*PI/12,p=frame(x,z,a);
        put('hongluRay',...p(0,1.558,-2.876),j%2?.734:.981,j%2?1.741:2.143,.029,
          j%2?0x823c29:0x215451,52,a,0,-turn);
        put('tablet',...p(0,1.539,17.672),.729,.053,.729,bronze,brass,a+PI/4);
        put('tablet',...p(0,1.56,17.672),.484,.047,.484,sea,brass,a+PI/4);
      }
    });
    // Eight short banks either side. The seats step up away from the
    // arena. Aisles lead from the circular promenade to every other bay.
    for(const s of sides){
      for(let j=0;j<8;j++){
        const a=s*(21.5+15*j)*PI/180,p=frame(x,z,a),[X,,Z]=p(0,0,25);
        const row=k=>{
          const r=22.846+k*1.448;
          return {r,w:2*(r-.719)*Math.tan(PI/24)-.936,y:promenade+.182+k*.471};
        };
        for(let k=0;k<3;k++){
          const {r,w,y}=row(k);
          work.level(...p(0,promenade-.01,r),w,y-promenade+.012,1.452,k?oak:slate,k?wood:stone,a);
          work.put('filet',...p(0,y+.426,r+.154),w+.048,.167,.693,k===2?red:0x834331,30,a);
        }
        work.put('filet',...p(0,3.313,26.417),row(2).w+.111,.148,.177,red,wood,a);
        work.near(X,Z,d=>{
          const {beam,box,put}=d;
          for(let k=0;k<3;k++){
            const {r,w,y}=row(k);
            box(...p(0,y+.003,r-.707),w+.029,.071,.066,bronze,brass,a);
            box(...p(0,y+.334,r+.102),w-.066,.109,.301,timber,wood,a);
            for(const u of [-.432*w,0,.432*w]){
              box(...p(u,y+.188,r+.16),.195,.421,.533,wine,wood,a);
              put('filet',...p(u,y+.067,r+.16),.294,.091,.621,bronze,brass,a);
              for(const q of sides)
                beam(...p(u,y+.083,r+.031),...p(u+q*.362,y+.329,r+.031),.072,oak,wood);
            }
            for(const q of sides)put('filet',...p(q*(w*.5-.136),y+.44,r+.154),.068,.178,.713,bronze,brass,a);
          }
          const {w,y}=row(2);
          for(const q of sides){
            const u=q*(w*.5-.126);
            box(...p(u,y+.503,26.417),.177,1.162,.176,vermilion,wood,a);
            put('collar',...p(u,3.394,26.417),.271,.116,.271,gold,brass);
            put('finial',...p(u,3.596,26.417),.311,.341,.311,gold,brass);
          }
          box(...p(0,2.898,26.418),w,.119,.161,wine,wood,a);
          box(...p(0,3.407,26.418),w+.141,.046,.106,gold,brass,a);
          for(let i=-4;i<=4;i++)
            box(...p(.093*w*i,3.116,26.418),.089,.427,.093,oak,wood,a);
          put('brocade',...p(0,2.042,26.481),w-.131,.41,1,jade,13,a);
        });
      }
      for(let j=0;j<=4;j++){
        const a=s*(14+j*30)*PI/180,p=frame(x,z,a);
        const [X,,Z]=p(0,0,28.656);
        work.near(X,Z,d=>{
          lanternPost(d,X,promenade,Z,3.694,.993);
          if(j>0&&j<4){
            for(let i=0;i<6;i++){
              const r=22.298+i*.619,h=.184+i*.177;
              d.box(...p(0,promenade+.5*h,r),1.097,h,.622,rock,stone,a);
              d.put('filet',...p(0,promenade+h-.035,r-.302),1.11,.067,.056,bronze,brass,a);
            }
          }
        });
      }
    }
  }

  function spire(X,Z,h,r){
    const top=h*.933,high=h*.793,span=r*2.429,step=top/3;
    const tiers=[];
    work.put('octBase',X,.423,Z,r*1.738,.846,r*1.738,slate,stone);
    work.put('octBase',X,.92,Z,r*1.704,.212,r*1.704,sand,stone);
    for(let k=0;k<3;k++){
      const y=step*k,y1=y+step,apothem=r*(.702-.043*k);
      const edge=2*apothem*Math.tan(PI/8),w=2*apothem/Math.cos(PI/8);
      const W=r*(2.138-.058*k);
      tiers.push({k,y,y1,apothem,edge,w,W});
      work.put('octBase',X,y+.499*step,Z,w,step,w,k===1?oak:wine,wood);
      work.put('octBase',X,y1-.589,Z,w*1.155,.803,w*1.155,oak,wood);
      work.put('octBase',X,y1-.114,Z,w*1.227,.194,w*1.227,bronze,brass);
      for(let j=0;j<8;j++){
        const a=j*PI/4,p=frame(X,Z,a);
        work.box(...p(0,y+.574*step,apothem+.024),edge*.839,step*.428,.136,
          (j+k)%3?amber:0xdb8941,2,a);
        work.put('shaft',...p(-edge*.487,y+.476*step,apothem),.489,.929*step,.489,vermilion,wood);
      }
      if(k<2){
        work.put('hongluEaveTiles',X,y1,Z,W,step*.265,W,0x22585a,3);
        work.put('hongluEaveLining',X,y1,Z,W,step*.265,W,bronze,brass);
      }
    }
    work.put('hongluCrownTiles',X,top,Z,span,high,span,pine,3);
    work.put('hongluCrownLining',X,top,Z,span,high,span,bronze,brass);
    const cap=top+high;
    work.put('octBase',X,cap,Z,.111*span,.708,.111*span,sea,brass);
    work.put('collar',X,cap+.351,Z,.114*span,.283,.114*span,gold,brass);
    work.put('finial',X,cap+1.196,Z,1.506,2.298,1.506,gold,brass);
    for(const s of sides){
      work.near(X+s*5,Z,d=>{
        const {put,box,beam}=d;
        for(let j=0;j<4;j++){
          const b=j+(s<0?4:0),a=(b+.5)*PI/4,p=frame(X,Z,b*PI/4);
          const slope=(u,t,W,y,H,high)=>{
            const [dx,dy,dz]=hongluRoofPoint((b+u)/8,t,high);
            return [X+W*dx,y+H*dy,Z+W*dz];
          };
          for(const {k,y,y1,apothem:r,edge,w,W} of tiers){
            const u=r+.153;
            for(const y0 of [y+step*.358,y+step*.792]){
              box(...p(0,y0,u),edge*.956,.151,.21,oak,wood,b*PI/4);
              box(...p(0,y0+.089,u),edge*.914,.048,.212,gold,brass,b*PI/4);
            }
            for(let i=-1;i<=1;i++)box(...p(i*edge*.258,y+.574*step,u),.109,step*.417,.115,timber,wood,b*PI/4);
            for(const h0 of [.266,.843])
              put('collar',...p(-edge*.487,y+step*h0,r),.596,.192,.596,gold,brass);
            put('brocade',...p(0,y1-.609,1.155*r+.016),edge*1.126,.538,1,sea,8,b*PI/4);
            const q=frame(X,Z,a),R=w*.5;
            beam(...q(0,y1-1.512,R),...q(0,y1-.227,R+.924),.297,red,wood);
            if(k===2)continue;
            const hip=t=>slope(1,t,W,y1,.265*step,false);
            for(let i=0;i<4;i++)beam(...hip(i/4),...hip((i+1)/4),.129,patina,brass);
            const [xx,yy,zz]=hip(1);
            put('finBlade',xx,yy-.119,zz,.341,.854,.671,bronze,brass,a);
            if((b+k)%2===0){
              put('shaft',xx,yy-.492,zz,.058,.811,.058,bronze,brass);
              put('hongluBell',xx,yy-1.003,zz,.432,.567,.432,gold,brass);
            }
          }
          const ridge=t=>slope(1,t,span,top,high,true);
          for(let i=0;i<16;i++){
            beam(...ridge(i/16),...ridge((i+1)/16),i<9?.106:.171,i<9?gold:bronze,brass);
          }
          const [xx,yy,zz]=ridge(1);
          put('finBlade',xx,yy-.148,zz,.712,1.217,1.129,gold,brass,a);
          for(let i=0;i<8;i++){
            const at=t=>slope(t,1,span,top,high,true);
            beam(...at(i/8),...at((i+1)/8),.141,gold,brass);
          }
          const end=frame(X,Z,a);
          const [xx0,yy0,zz0]=end(0,cap+.474,span*.051);
          put('lotusBlade',xx0,yy0,zz0,.594,1.374,.731,j%2?gold:bronze,brass,a);
          if(b%2===0){
            const r=tiers[0].apothem;
            box(...p(0,step-.759,r+1.119),.091,1.21,.084,gold,brass);
            lamp(d,...p(0,step-2.027,r+1.119),.967,light);
          }
        }
      });
    }
  }

  function standards(X,h,s,inner){
    const Z=184,a=s*(inner?.133:.224),p=frame(X,Z,a);
    const y=h-1.043,w=inner?4.198:3.587;
    work.put('shaft',X,h*.499,Z,.386,h,.386,oak,wood);
    work.put('socket',X,.593,Z,1.492,1.24,1.492,rock,stone);
    work.put('collar',X,1.329,Z,.764,.543,.764,bronze,brass);
    work.put('shaft',...p(0,y,.36),.229,8.268,.229,bronze,brass,a,turn);
    const tint=inner===(s===1)?0xb53928:0x23858a;
    work.put('hongluStreamer',...p(0,y-.052,.418),w,h*.677,h*.303,tint,43,a);
    for(const q of sides)
      work.put('hongluStreamer',...p(q*(w*.5+.819),y-.052,.418),.872,h*.476,h*.224,
        q===1?sea:vermilion,45,a);
    work.near(X,Z,d=>{
      const {put,beam}=d;
      put('milled',X,h+.023,Z,1.846,1.846,2.391,gold,brass,a);
      put('milled',X,h+.023,Z,1.499,1.499,2.164,patina,brass,a+.959);
      put('finial',X,h+1.094,Z,.581,.99,.581,gold,brass);
      put('bead',X,h+.074,Z,.629,.632,.63,light,5);
      for(const k of [1.683,2.29,y-1.337,y-.127,h-.49])
        put('collar',X,k,Z,.55,.217,.55,gold,brass);
      for(const q of sides){
        beam(...p(0,y-1.42),...p(q*2.076,y,.226),.097,bronze,brass);
        put('finial',...p(q*4.423,y,.36),.541,.976,.541,gold,brass,a,-q*turn);
        for(let i=0;i<5;i++)
          put('collar',...p(q*(.36+i*.741),y,.36),.317,.119,.317,gold,brass,a,turn);
        beam(...p(q*3.786,y,.36),...p(q*3.786,y-.591,.36),.053,gold,brass);
        lamp(d,...p(q*3.786,y-1.132,.36),.672);
        for(const t of sides){
          const [xx,,zz]=p(.551*q,0,.551*t);
          beam(xx,.511,zz,X,2.227,Z,.117,bronze,brass);
          put('socket',xx,.171,zz,.468,.388,.468,bronze,brass);
        }
      }
    });
  }

  // Preserve the district's seeded sequence, including the order of the
  // shop rows and trees. The open southern approach leads to the same stop.
  for(const s of sides){
    work.row(rand,x+s*91,92,x+s*91,217,14,2,jade);
    work.row(rand,x+s*70,92,x+s*70,217,17,2);
    work.building(x+s*50,0,z,24,17,3,turn,jade,red,amber,5.31);
    work.gallery(x+s*38,111,x+s*38,186,0,7.3,jade);
    spire(x+s*27,114,s===1?33:29,9.1);
    spire(x+s*47,189,21,6.3);
    work.building(x+s*34,0,206,43,20,2,0,jade,wine,amber);
    standards(x+s*16,24,s,true);
    standards(x+s*30,18,s,false);
    work.copse(rand,x+s*43,91,x+s*58,121,9,8);
    for(const z0 of [196,211]){
      const X=x+s*7.264;
      work.near(X,z0,d=>lanternPost(d,X,.027,z0,3.376,.831));
    }
  }
  field();
  court();
  drum();
  for(const X of [-318,-279,-225,-187])work.lamp(X,0,222,4.63);
}
