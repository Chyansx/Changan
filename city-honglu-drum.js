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
  c.beginPath();c.arc(-12,-1,185,0,2*PI);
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
  const deep='#22375b',pale='#aec6df';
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
  for(let j=0;j<10;j++){
    const step=201-j*2.3;
    for(let i=-3;i<=3;i++){
      const x=(i-.5*(j&1))*step-29+sin(j*2.73)*6;
      const y=109+j*47-13*sin(i*1.75+1.6)+8*cos(j*1.3+i*2.4);
      motif(x,y,step/200,1+.079*cos(j*2.61+i*1.04),-.033,()=>{
        draw('M-106 49 Q-3 -44 106 49 L106 182 H-106Z',['#2e466b','#344e78','#3a557a'][(i+3+j)%3],deep,3.8);
        for(let k=0;k<5;k++){
          const base=52+k*11.2;
          draw('M-101 '+base+' Q-1 '+(base-92)+' 101 '+base,null,k===0?'#b8c8dc':k%2?pale:'#89a7c4',k===0?4.1:3.25);
        }
      });
    }
    if(j===0)motif(313,81,-1.085,1.144,.24,breaker);
    if(j===2)motif(-281,233,.683,.844,.118,breaker);
    if(j===6)motif(141,429,-.61,.723,-.22,breaker);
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
    mesh(indices,1);mesh(mid,2);mesh(far,4);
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
      [8.953+u,-5.459-.136*i,.675,.776,.623],[7.738+u,-6.517-.255*i,.551,.704,.866],
      [6.313+u,-6.977-.342*i,.413,.579,1.075],[5.327+u,-6.932-.411*i,.225,.414,1.219],
      [4.58+u,-6.757-.458*i,.017,.038,1.292]];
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
    const vane=[[.365,-6.485,.058,.151,0],[1.601,-7.104-.237*i,.391,.608,0],
      [3.36,-7.64-.596*i,.468,.755,0],[5.518,-7.841-.718*i,.478,.867,0],
      [7.32,-7.205-.738*i,.53,.98,0],[9.361,-5.541-.817*i,.726,1.178,0],
      [10.297,-4.132,.649,.865,0],[10.457,-3.287,.034,.216,0]];
    feather('Gilt',vane,36,14);
    pair('Verdigris',vane.map(([a,b,w,h])=>[a,b+.155*w,.557*w,.238*h,.823*h]),34);
    pair('Gilt',vane.slice(1,6).map(([a,b,w,h])=>[a,b-.52*w,.231*w,.184*h,.806*h]),24);
  }
  // Oxidised bronze breast with a domed spiral boss, not a flat disc.
  // Vary the relief depth with the radius of the dome.
  const cx=10.222,cy=-3.897;
  const breast=[];
  for(let i=0;i<=10;i++){
    const t=PI*i/10;
    breast.push([cx-.421*cos(t),cy+1.96*cos(t),2.005*sin(t),2.239*sin(t),0]);
  }
  feather('Verdigris',breast,28,28);
  const spiral=[];
  for(let j=0;j<=54;j++){
    const t=j/54,r=.053+.821*t+.845*t**3,a=PI*(6.73*t-.572);
    const w=(.088+.057*t)*(j===54?.18:1);
    const dx=r*cos(a)-.114,dy=r*sin(a)-.086;
    spiral.push([cx+dx,cy+dy,w,w*1.25,2.239*Math.sqrt(1.-((dx+.213*dy)**2+dy*dy)/3.87)]);
  }
  pair('Umber',spiral.map(([a,b,w,h,z])=>[a,b,1.46*w,.878*h,z-.044]),144,10);
  pair('Copper',spiral,160,12);
  pair('Gilt',spiral.slice(0,48).map(([a,b,w,h,z])=>[a,b+.019,.346*w,.249*h,z+.9*h]),128,8);
  pair('Copper',[[11.217,-4.289,.018,.051,1.909],[11.251,-4.586,.124,.14,1.764],
    [11.586,-4.408,.157,.127,1.657],[11.703,-3.858,.178,.147,1.62],
    [11.481,-3.153,.13,.131,1.615],[10.733,-2.46,.042,.096,1.572]],25);
  pair('Gilt',[[9.773,-2.352,.019,.051,1.223],[10.205,-2.67,.102,.086,1.848],
    [10.967,-2.962,.114,.118,1.818],[11.24,-3.483,.038,.076,1.966]],21);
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
      c*=1.-.74*socket*etch;
      c=mix(c,vec3(.607,.304,.103)*hammer*.804,line*etch);
      metal=mix(metal,.827,etch*line);
      rough=mix(rough,.279,etch*line);
      exposure=1.-socket*etch*.49;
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
  turned('hongluShell',[[.001,-.5],[.447,-.5],[.456,-.493],[.472,-.411],[.489,-.253],
    [.498,-.117],[.5,0],[.498,.117],[.489,.253],[.472,.411],[.456,.493],[.447,.5],[.001,.5]],96);
  turned('hongluRim',[[.431,-.5],[.478,-.5],[.491,-.421],[.498,-.263],[.5,.102],
    [.495,.178],[.493,.332],[.486,.427],[.468,.488],[.426,.488],[.419,.445],
    [.417,.328],[.42,.171],[.42,-.328],[.431,-.5]],112);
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
        pin(10.108,-3.983,2.274,.343,.213,gold);
        d.put('bead',...p(10.108,-3.983,q*2.403),.21,.204,.181,leaf,brass);
        // Visible joints at the underside of the first plume.
        d.put('tablet',...p(8.712,-5.519,q*1.526),.526,.709,.135,leaf,brass,0,-s*.598);
        d.put('tablet',...p(8.712,-5.519,q*1.609),.313,.468,.073,sea,brass,0,-s*.598);
        pin(8.712,-5.519,1.663,.145,.103,leaf);
        for(const [u,v,k] of [[9.724,4.159,.581],[12.519,1.851,.307],[11.412,2.971,.826]])
          d.put('bead',...p(u,v,k*q),.132,.132,.125,gold,brass);
      }
    });
  }

  function crown(){
    const Y=cy+7.3;
    for(const [y,w,h,c,id] of [[.187,2.616,.57,bronze,'socket'],[.555,2.326,.282,gold,'collar'],
      [1.124,2.067,.936,brick,'octBase'],[1.711,2.32,.307,bronze,'collar'],
      [1.947,1.99,.264,gold,'collar'],[2.856,.804,1.763,sea,'shaft'],
      [3.562,1.36,.327,bronze,'socket'],[4.19,2.098,1.135,brick,'octBase'],
      [4.754,1.853,.22,bronze,'collar'],[5.149,1.242,.583,leaf,'socket'],
      [5.795,.74,1.192,brick,'shaft'],[6.354,.794,.198,bronze,'collar'],
      [6.979,.662,1.176,gold,'finial']])put(id,x,Y+y,D,w,h,w,c,brass);
    for(const s of sides){
      put('finBlade',x+s*.647,Y+3.336,D,.84,2.033,1.446,bronze,brass,s*turn);
      put('bead',x+s*.602,Y+4.243,D,.834,.986,1.87,brick,brass);
      for(const q of sides){
        const p=(u,h,t)=>[x+s*u,Y+h,D+t*q];
        work.beam(...p(.207,5.12,.479),...p(.835,4.648,.843),.287,leaf,brass);
        work.beam(...p(.825,4.625,.829),...p(1.031,3.54,.68),.219,bronze,brass);
        work.beam(...p(.182,2.036,.433),...p(.648,3.669,.627),.147,verdigris,brass);
        put('bead',...p(.435,4.363,.949),.481,.451,.178,gold,brass);
        put('bead',...p(.435,4.363,1.041),.241,.239,.172,ink,brass);
        put('tablet',...p(.132,4.127,1.062),.391,.677,.392,bronze,brass,0,s*.601);
      }
    }
    work.near(x,D,d=>{
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        d.put('tablet',x+sin(a)*.963,Y+1.114,D+cos(a)*.963,.39,.832,.261,ochre,brass,a);
        d.put('bead',x+sin(a)*1.134,Y+1.71,D+cos(a)*1.134,.138,.151,.167,leaf,brass);
      }
      for(const y of [2.18,3.378,5.652,6.166])
        d.put('collar',x,Y+y,D,.847,.111,.847,gold,brass);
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
          const a=PI+s*(.416+j*.264);
          const [u,y,z]=point(a,7.31,1.137);
          d.put('tablet',u,y,z,.556,.497,.719,bronze,brass,0,-a);
          d.put('milled',u,y-.296,z,.482,.591,3.98,gold,brass);
          for(const f of sides){
            d.put('filet',u+f*.173,y-.967,z,.087,.926,.155,bronze,brass,0,-s*.061);
            d.put('filet',u,y-.967+f*.441,z,.428,.092,.164,gold,brass,0,-s*.061);
          }
        }
      }
    });
  }

  function carriage(){
    // A timber bridge carries the axle load to two wheel housings.
    // The narrow tablet leaves an aisle on both sides of the inscription.
    const foot=cy-7.388;
    for(const [y,w,h,l,c,m] of [[6.926,10.684,.419,4.885,bronze,brass],
      [7.783,9.917,1.351,4.556,timber,wood],[8.566,11.299,.394,4.836,oak,wood],
      [8.839,10.631,.187,4.461,gold,brass],[9.194,7.902,.581,4.031,sea,brass],
      [9.707,4.846,.512,3.729,bronze,brass]])
      put('filet',x,y,D,w,h,l,c,m);
    put('socket',x,foot,D,3.487,.679,3.581,sea,brass);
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
        put('filet',u,5.284+j*.316,D,.962,3.596+j*.713,5.216,bronze,brass);
        for(const q of sides){
          put('filet',u,5.512+j*.358,D+q*2.616,.617,3.256+j*.749,.203,sea,brass);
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
          for(const y of [3.946,6.539,6.842,8.634])
            d.put('filet',X,y,D+q*2.463,2.959,.119,.311,gold,brass);
        }
      });
    }
    for(const q of sides){
      const yaw=q===1?0:PI;
      for(let i=-4;i<=4;i++){
        const X=x+i*1.013;
        put('filet',X,7.758,D+q*2.372,.613,1.403,.543,bronze,brass);
        put('filet',X,7.631,D+q*2.657,.317,1.156,.073,oak,wood);
        put('filet',X,8.336,D+q*2.528,.724,.22,.338,gold,brass);
      }
      work.near(x,D,d=>{
        for(const y of [6.861,8.799,9.463])
          d.put('filet',x,y,D+q*(y>9?2.017:2.47),y>9?7.977:10.64,.084,.127,leaf,brass);
        for(const s of sides){
          const u=x+s*2.328;
          d.put('shaft',u,5.128,D+q*2.112,.487,3.573,.487,bronze,brass);
          d.put('socket',u,deck+.366,D+q*2.112,.934,.728,.934,sea,brass);
          for(const h of [4.079,6.427,6.718])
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
  crown();
}
