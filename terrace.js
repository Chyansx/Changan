/* The stone field is drawn in metres on one half of the axis. Red for
   cinnabar, green for metal, blue for recessed jade. The same coordinates
   extend up the stair nosings, all the way to the door sill. */
function terraceInlay(T){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=2304;
  const c=canvas.getContext('2d');
  c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height);
  c.setTransform(canvas.width/46,0,0,canvas.height/147,0,101*canvas.height/147);
  c.lineCap='round';c.lineJoin='round';
  const white='#000',ink='#0000ff',red='#ff0000',wine='#9a0019',gold='#00ff00';
  function path(d,paint,w=0){
    const p=new Path2D(d);
    if(w){c.strokeStyle=paint;c.lineWidth=w;c.stroke(p)}
    else {c.fillStyle=paint;c.fill(p)}
  }
  const stripe=(d,w,color,trim=.16)=>{
    path(d,ink,w+trim*3);path(d,gold,w+trim*2);path(d,color,w);
  };
  function ring(x,y,r,color,w){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(!w){c.fillStyle=color;c.fill()}
    else {c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  }
  // Concentric, broken rings join at the beginning of the central walk.
  for(const [r,col,w] of [[40.15,red,1.45],[39.24,gold,.29],[38.71,ink,.17],[37.8,gold,.16]]){
    ring(0,0,r,col,w);
  }
  path('M0 45H5.7Q4.4 35 9 31.5C23 21 36.7 4 34 -11Q32 -23 19 -29L19 -34H0Z',white);
  const field='M4.9 36.5C3.8 25.7 12.3 17.9 17.2 10C24.7 -2.3 22.7 -11.2 16.7 -19.2C23.8 -19 33.8 -9.2 35.7 -1.3C38.3 10.1 31.9 24.6 19.3 31.1C13.6 34.1 8.7 35 4.9 36.5Z';
  path(field,red);path(field,ink,.74);path(field,gold,.37);
  path('M7.2 34.3C11.3 26.4 25.6 21.5 26.4 7C28 -3.9 20.8 -10.9 18.5 -15.6C28.8 -9.9 36.1 4.1 29.8 16.1Q25.4 26 7.2 34.3Z',wine);
  for(const d of [
    'M5.3 35.6C13 32 25.6 21.2 27 8.1C27.6 0 23.3 -11 18 -17.5',
    'M10.5 34.3C24.8 28.4 37 14.6 30.2 -3.2Q28.2 -8 21.9 -13.3',
    'M7.8 33.8C18.7 23.1 24.3 14.6 22.4 3.1Q20 6.9 18.9 13.2',
    'M8.6 34Q14.4 29.1 15.6 24.7Q14.7 29.5 19.4 28.7Q13.7 29.6 8.6 34',
    'M6.3 29.3Q9 20.8 17.4 17.9Q26.1 15.2 26.9 7.6'
  ])path(d,gold,.218);
  // A pair of long-tailed sunbirds, wings opened towards the upper flight.
  stripe('M2.1 46V33.6C2.1 23.3 9.6 15.7 11.5 8.3C13.2 1.4 10.4 -4.7 4.6 -8.1',2.14,red,.252);
  stripe('M5.45 44V37.9C5.45 32.2 11.8 28.9 16.8 22Q25 11.5 24.6 -1.9',.54,white,.132);
  stripe('M0 46V27.3L2.8 14.7L0 3.3',1.2,red,.15);
  const body='M0 9C3.2 6 4 2.6 5 -1.3C6.3 -6.7 8 -11.1 13.8 -10.7C10.8 -14.3 3 -14.3 1.7 -9.8C.9 -8.2 0 -5 0 -5Z';
  path(body,red);path(body,gold,.286);
  path('M1 4.9Q1.8 -5.9 5.9 -9.6Q2.3 -7.6 1.5 -1.9Z',gold);
  path('M12 -10.7Q11.1 -13 7.2 -12.6L8.6 -14.2Q13.3 -13.8 15.5 -9.7Q13.4 -10.7 12 -10.7Z',gold);
  ring(8.16,-11.87,.52,ink);ring(8.16,-11.87,.217,gold);
  const feathers=[
    'M4 4C6.9 -4 8 -6.9 14.8 -6.6C18.2 -6.4 18.5 -10.7 17.5 -13.6C24.1 -6.6 17.4 -1.4 12.6 -2.3Q7 -3.5 4 4Z',
    'M1.2 -7.1C2 -22 19.1 -20.6 23.6 -32.9Q25 -17 11.1 -16C4.9 -15.4 2.9 -12.7 1.2 -7.1Z',
    'M1.8 -12.3C10 -26 21 -24 19.3 -48.6C23.6 -33.2 18.3 -26.9 12 -22.6Q5.6 -18.8 1.8 -12.3Z',
    'M0 -14.5C6.4 -33.7 16.1 -31.2 16.8 -51.5C17 -60 16.7 -69.5 19.3 -76C19.6 -64 21.5 -55.3 18.8 -45.4Q17.7 -35.8 8.7 -27.8Q3.7 -22.7 0 -14.5Z',
    'M0 -16.1C2.3 -32.1 10.4 -32.2 14.9 -48.4C11.8 -37.7 9.7 -28 0 -16.1Z',
    'M0 -22.8C2.7 -33.4 5.8 -32.8 6.2 -46Q1.7 -41.8 1 -37C2.8 -49.7 9.7 -49 9.2 -56.9C11.2 -41.9 2.6 -33.5 0 -22.8Z'
  ];
  for(const [i,d] of feathers.entries()){
    path(d,i===2?wine:red);path(d,gold,.24);
  }
  for(const d of ['M.2 -38C1 -54 3.5 -57 3.08 -66Q2.8 -59 0 -56',
    'M1.8 -30Q14.3 -44 12.8 -59.8Q9.3 -50.3 11.8 -48.3',
    'M18.57 -51.3C18.3 -39.3 13.4 -36.9 9.3 -30.9Q16.8 -35.4 20.65 -42',
    'M16.4 4.4C14.3 14.6 6.3 18.3 5 12.2C4 8 10 6.2 10 9.7C10 11.3 7.3 11.3 7.73 9.69']){
    path(d,gold,.212);
  }
  // Delicate fish-scale stitch and sun rosettes on the axial strip.
  for(let n=0;n<10;n++)path('M0 '+(27.3+n*1.85)+'l.77 .53L0 '+(28.38+n*1.85),gold,.107);
  for(const [x,y,r] of [[0,17.9,2.42],[0,-22.82,2.17],[0,-57.6,2.1],[0,-91.7,4.783]]){
    ring(x,y,r,red);ring(x,y,r,ink,.58);ring(x,y,r,gold,.297);
    ring(x,y,r*.81,gold,.076);ring(x,y,r*.24,gold);
    for(let j=0;j<12;j++){
      c.save();c.translate(x,y);c.rotate(j*Math.PI/6);c.scale(r,r);
      path('M0 -.77Q-.29 -.56 0 -.28Q.29 -.56 0 -.77Z',gold);c.restore();
    }
  }
  for(const x of [20.24,20.79]){
    stripe('M'+x+' -101V-36Q'+x+' -30 25 -28',.244,red,.097);
  }
  for(let i=0;i<7;i++){
    const y=-88.3-i*1.457;
    path('M0 '+y+'L5.35 '+(y+.94)+'L13 '+y+'L19 '+(y+1.73),i%2?gold:red,i%2?.239:.521);
  }
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=8;
  return map;
}

/* Both crescent channels lie at the same elevation. One reflection of the
   scene serves them both, with no dependency on the moat below the gate. */
function terraceWater(kit,materials,clip,bank,y){
  const {T,sides,surfaceGeometry}=kit;
  const xyz=[],uv=[],indices=[];
  const steps=84,across=10;
  for(const side of sides)for(let j=0;j<=across;j++)for(let i=0;i<=steps;i++){
    const t=i/steps,v=j/across;
    const [x,,z]=bank(t,v,side);
    const k=xyz.length/3;
    xyz.push(x,0,z);uv.push(t,v);
    if(i&&j)indices.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1);
  }
  // Bake the contact shade of the leaves and the lantern light on the pond
  // floor once. The fragment cost is independent of the number of plants.
  const bed=document.createElement('canvas');
  bed.width=bed.height=512;
  const ctx=bed.getContext('2d');
  const {terrace,pondRadius}=gateAxis;
  const scale=bed.width/(2*pondRadius);
  ctx.setTransform(scale,0,0,scale,256,256-terrace*scale);
  ctx.globalCompositeOperation='lighter';
  function imprint(x,z,r,lit){
    const ramp=ctx.createRadialGradient(x,z,0,x,z,r);
    ramp.addColorStop(0,lit?'#00ff00':'#bd0000');
    ramp.addColorStop(.51,lit?'#004c00':'#760000');
    ramp.addColorStop(1,'#000000');
    ctx.fillStyle=ramp;
    ctx.fillRect(x-r,z-r,r*2,r*2);
  }
  const contact=new T.CanvasTexture(bed);
  contact.flipY=false;
  materials.textures.push(contact);
  const mirror=new T.WebGLRenderTarget(640,384);
  const water=new T.Mesh(surfaceGeometry(xyz,uv,indices),new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{
      grain:{value:materials.grain},reflection:{value:mirror.texture},
      contact:{value:contact},
      size:materials.water.material.uniforms.size
    },
    vertexShader:`
      varying vec2 st;
      varying vec3 P;
      void main(){
        st=uv;P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:materials.noise+`
      uniform sampler2D reflection,contact;
      uniform vec2 size;
      varying vec2 st;
      varying vec3 P;
      void main(){
        vec3 v=cameraPosition-P;
        float dist=max(length(v),.01);
        vec3 V=v/dist;
        vec2 axis=normalize(V.xz+vec2(.0001));
        vec2 east=vec2(axis.y,-axis.x);
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        vec2 field=P.xz;
        float m=n(field*.829);
        vec2 wave=vec2(n(field*vec2(3.74,.68)+m*1.23),n(field*vec2(.92,6.82)+m*1.72))-.5;
        wave+=.63*(vec2(n(field*vec2(11.,2.4)+wave.y),n(field*vec2(4.6,19.6)+wave.x))-.5);
        float rim=clamp(min(min(st.y,1.-st.y),min(st.x,1.-st.x)*8.)*8.,0.,1.);
        vec2 normal=wave*(.59+.31*rim);
        // The ripples are fixed in world space. At grazing angles the
        // compression in screen Y is almost entirely a Fresnel reflection.
        float scale=clamp(13./dist,.19,1.);
        uv+=vec2(.032*dot(east,normal),.069*dot(axis,normal))*scale;
        vec2 blur=vec2(.001,.0047)*scale;
        vec3 specular=.64*texture2D(reflection,uv).rgb+
          .18*(texture2D(reflection,uv+blur).rgb+texture2D(reflection,uv-blur).rgb);
        float glancing=pow(1.-clamp(V.y,0.,1.),4.);
        vec3 R=reflect(-V,normalize(vec3(normal.x*.21,1.,normal.y*.19)));
        float sun=pow(max(0.,dot(R,normalize(moonDir))),211.);
        float silk=fBm(field*.31+normal*.66);
        float light=n(field*vec2(1.47,2.)+silk);
        float lace=pow(max(0.,1.-abs(light-silk)*4.91),8.);
        vec3 pool=mix(vec3(.003,.041,.055),vec3(.011,.284,.292),.178+.51*silk+.173*lace);
        pool+=vec3(.242,.612,.787)*sun+.036*vec3(.18,.558,.681)*light;
        vec3 color=mix(pool,specular*vec3(.86,1.,1.07),.205+.616*glancing);
        color+=.16*specular;
        vec2 bed=texture2D(contact,vec2(P.x,P.z-(${terrace.toFixed(2)}))/${(pondRadius*2).toFixed(2)}+.5).rg;
        color*=1.-.712*bed.r;
        color+=vec3(.389,.476,.13)*bed.g*(.681+.83*lace);
        color*=.38+.77*rim;
        color=mix(color,vec3(.072,.085,.146),smoothstep(57.,281.,dist)*.538);
        gl_FragColor=vec4(color,1.);
      }`
  }));
  water.position.y=y;
  const bounds=new T.Box3(new T.Vector3(-pondRadius,y-.04,terrace-pondRadius),
    new T.Vector3(pondRadius,y+.04,terrace+pondRadius));
  const lowerBounds=new T.Box3(new T.Vector3(-324,-4.1,-8),new T.Vector3(324,-3.9,99));
  return {water,mirror,clip,bounds,lowerBounds,imprint};
}

function buildTerrace(kit,materials,light,roof){
  const {T,geo,mat,put,box,beam,halo,joinery,patch,turned,pole,line,roundBeam,
    sides,red,brass,bronze,gold,lacquer,wine,jade,pine,tiles,pendant,bracket}=kit;
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
  const {terrace:Z,courtRadius:R,pondRadius,approach,ascent,palace}=gateAxis;
  const top=gateFloor(Z),waterY=top+.074,upper=gateFloor(palace);
  const {metal,stone,porcelain,frieze}=mat;
  const cream=0xffe5bc,ivory=0xe9d8c3,coral=0xbb3519,seal=0x731d23,ink=0x232637;
  const polar=(s,a,r,y=top)=>[s*r*sin(a),y,Z+r*cos(a)];
  const alpha=.499,beta=PI-.736;
  const angle=(t,v)=>{
    const end=.067*(1.-sqrt(Math.max(0,1-(2*v-1)**2)));
    return alpha+end+t*(beta-alpha-end*2.);
  };
  const bank=(t,v,s)=>polar(s,angle(t,v),R+v*(pondRadius-R),waterY);
  const pools=terraceWater(kit,materials,light.uniforms.reflectionLevel,bank,waterY);

  // A tessellated stone roundel joins the straight first flight.
  geo.courtInlay=new T.CircleGeometry(.5,144);
  put('courtInlay',0,top+.057,Z,R*2,R*2,1,cream,mat.court,0,0,-PI/2);
  box(0,top+.014,Z+39.14,34.6,.054,9.73,cream,mat.court);
  turned('capstone',[[0,0],[.264,0],[.314,.043],[.308,.131],[.241,.181],[.234,.265],[.213,.293],[0,.293]],8);
  turned('courtBud',[[0,0],[.097,.031],[.14,.133],[.124,.196],[.089,.274],[0,.394]],12);
  function curvedStone(s,inner,outer,start,end,y,h,color,kind,count){
    const mid=(inner+outer)*.5,span=(end-start)/count;
    for(let j=0;j<count;j++){
      const a=start+(j+.5)*span;
      box(...polar(s,a,mid,y),2*mid*Math.tan(span/2)+.013,h,outer-inner,color,kind,s*a);
    }
  }
  // Plinths and lacquer rails follow the two concentric banks. The short
  // bronze members are tangent to the arc and set into mortised posts.
  function rail(s,r,a,b,n,outer){
    const point=(t,h,offset=0)=>polar(s,a+(b-a)*t,r+offset,top+h);
    for(let i=0;i<=n;i++){
      const t=i/n,A=s*(a+(b-a)*t);
      const w=i%4===0?1.24:1;
      put('capstone',...point(t,.193),w,1.,w,ivory,porcelain,A);
      joinery(...point(t,.912),.264*w,1.2,.284*w,coral,0,A);
      for(const y of [.507,1.173,1.502])box(...point(t,y),.345*w,.09,.34*w,brass,metal,A);
      put('courtBud',...point(t,1.506),w,w,w,brass,metal);
      if(i===n)continue;
      const u=(i+1)/n;
      for(const [h,d,c,k] of [[.601,.084,red,0],[1.241,.102,lacquer,0],[1.333,.038,brass,metal]]){
        roundBeam(point(t,h),point(u,h),d,c,k);
      }
      const m=(t+u)*.5;
      if(!outer){
        for(const v of [.235,.765]){
          const q=t+v/n;
          box(...point(q,.925),.083,.654,.083,red,0,A);
        }
        put('shield',...point(m,.923),.472,.579,.135,brass,metal,s*(a+(b-a)*m));
      }
    }
  }

  for(const s of sides){
    for(const [r,w,y,h,c,k] of [
      [39.92,1.57,.088,.171,ivory,porcelain],[39.16,.071,.178,.048,brass,metal],
      [40.63,.363,.163,.342,cream,porcelain],[40.454,.069,.334,.042,bronze,metal],
      [52.412,.631,.138,.288,cream,porcelain],[52.803,.171,.269,.064,brass,metal],
      [54.483,3.436,.053,.116,seal,mat.brocade],[56.826,1.37,.119,.216,cream,porcelain],
      [55.719,.12,.152,.087,brass,metal]
    ])curvedStone(s,r-w/2,r+w/2,alpha-.023,beta+.023,top+y,h,c,k,62);
    rail(s,40.266,alpha+.016,beta-.016,24,false);
    rail(s,52.8,alpha+.016,beta-.016,22,true);
    for(const t of [0,1]){
      line(v=>bank(t,v,s),18,.272,ivory,porcelain,'pin');
      line(v=>{const p=bank(t,v,s);p[1]+=.291;return p},18,.056,brass,metal);
    }
  }

  // Each leaf has a split margin, a shallow funnel and fluted radial veins.
  // Cluster sizes vary with depth, keeping open patches for reflections.
  patch('lotusPad',22,3,(u,v)=>{
    const a=.135+u*(tau-.214),r=v*(.962+.062*sin(5*a)+.044*cos(8*a));
    return [sin(a)*r,.067+.091*v*v+.035*v*sin(7*a),cos(a)*r,u,v];
  });
  patch('reed',4,6,(u,v)=>{
    const d=2*u-1;
    return [d*(.028+.084*sin(PI*v)**.79)*(1.-v**4),v*(1.16-.078*d*d),v*v*.587-.072*d*d,u,v];
  });
  patch('lotusWing',6,7,(u,v)=>{
    const k=u*2-1,width=.339*Math.max(0,sin(PI*v**1.114))**.697;
    return [k*width,v*.973+.076*k*k*sin(PI*v),.079+.56*v*v+.212*sin(PI*v)-.134*k*k*sin(PI*v),u,v];
  });
  turned('seedHead',[[0,0],[.124,.039],[.201,.236],[.156,.269],[.001,.271]],10);
  function blossom(x,y,z,w,lit){
    for(let layer=0;layer<3;layer++){
      const n=[8,7,5][layer];
      const b=[1.,.83,.675][layer]*w;
      for(let j=0;j<n;j++){
        const a=tau*(j+.454*layer)/n,r=.129*w;
        put('lotusWing',x+r*sin(a),y+.14*w*layer,z+r*cos(a),
          b,b*(layer===0?.849:1.12),b,
          lit?layer===0?0x48fdda:0xffd575:layer===0?0xf05966:0xffb9a9,
          lit?mat.paperPetal:mat.petal,a,0,[.689,.214,-.219][layer]);
      }
    }
    put('seedHead',x,y+.375*w,z,.937*w,w,.937*w,lit?gold:0xf9a436,lit?mat.light:metal);
    if(lit){
      put('bead',x,y+.69*w,z,.547*w,.831*w,.547*w,0xffca56,mat.light);
      halo(x,y+.57*w,z,4.77*w,0xff9d32);
    }else{
      for(let j=0;j<9;j++){
        const a=tau*j/9;
        put('bead',x+.183*w*sin(a),y+.689*w,z+.183*w*cos(a),
          .074*w,.205*w,.074*w,0xffb029,mat.petal,a,0,.28);
      }
    }
  }
  let state=10852;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(const s of sides){
    for(let j=0;j<13;j++){
      const t=.055+.886*(j+.427*random())/13;
      const v=j%2?.764:.193;
      const [x,y,z]=bank(t,v,s);
      for(let k=0;k<11;k++){
        const angle=2.41*k,r=.5+random()*1.856;
        const w=.342+random()*.568;
        const X=x+sin(angle)*r,B=z+cos(angle)*r;
        pools.imprint(X,B,w*1.39,false);
        put('lotusPad',X,y+.017+random()*.037,B,
          w,w,w,k%3===1?0x537545:0x23675a,mat.pad,k*2.356+random(),sin(k*2.45)*.073,.092*cos(angle));
      }
      for(let k=0;k<4;k++){
        const a=k*2.4,w=.568+random()*.515;
        put('reed',x+sin(a)*.53,y,z+cos(a)*.53,w,w,w,j%3?0x247966:0x80a444,mat.pad,a);
      }
      const h=.453+random()*.511;
      pole(x,y+h*.5,z,.024,h,0x326933);
      blossom(x,y+h,z,.357+.154*random(),false);
    }
    for(const t of [.091,.244,.449,.668,.841,.94]){
      const [x,y,z]=bank(t,.481+.143*sin(t*34+s),s);
      const w=.71+.372*random();
      blossom(x,y+.024,z,w,true);
      pools.imprint(x,z,2.48*w,true);
    }
  }

  // A festival lamp has a flared base, folded metal ribs, an inset paper
  // screen and a lattice cap. All six faces catch the light independently.
  turned('courtBase',[[0,0],[.64,0],[.648,.123],[.473,.179],[.418,.244],
    [.326,.657],[.364,.731],[.316,.789],[0,.793]],8);
  turned('courtHood',[[.634,0],[.672,.042],[.679,.117],[.537,.166],[.324,.271],
    [.177,.417],[.064,.513],[0,.552]],6);
  turned('courtShade',[[.345,.012],[.417,.127],[.448,.703],[.426,1.229],[.379,1.325]],6);
  function lamp(x,y,z,s,a,stem=1.37){
    const y0=y+s*stem;
    const at=(v,r=0,angle=a)=>[x+s*sin(angle)*r,y0+s*v,z+s*cos(angle)*r];
    put('courtBase',x,y,z,s,s,s,ivory,porcelain,a);
    pole(x,y+.5*s*(.698+stem),z,.132*s,s*(stem-.674),lacquer);
    for(const h of [.72,.847,stem-.243,stem-.058]){
      pole(x,y+s*h,z,s*(h===stem-.058?.367:.183),.091*s,bronze,metal);
    }
    put('courtShade',...at(0),s,s,s,0xffbc62,mat.lanternGlass,a);
    put('courtHood',...at(1.27),s,s,s,tiles,metal,a);
    put('courtBud',...at(1.74),s,s,s,gold,metal,a);
    for(let j=0;j<6;j++){
      const b=a+j*PI/3,c=b+PI/3;
      roundBeam(at(0,.382,b),at(1.315,.454,b),.032*s,bronze,metal);
      roundBeam(at(1.379,.689,b),at(1.754,.082,b),.026*s,brass,metal);
      for(const [v,r] of [[.064,.42],[.221,.437],[1.078,.471],[1.285,.472],[1.364,.681]]){
        roundBeam(at(v,r,b),at(v,r,c),.021*s,brass,metal);
      }
      put('shield',...at(1.315,.668,b),.074*s,.319*s,.074*s,brass,metal,b);
    }
    halo(...at(.697),s*5.2,0xff721c);
  }
  for(const s of sides){
    for(let j=0;j<=6;j++){
      const a=alpha+.016+(beta-alpha-.032)*j/6;
      lamp(...polar(s,a,41.068,top+.131),.93,a*s,1.731);
    }
    for(let j=0;j<=5;j++){
      const a=alpha+.016+(beta-alpha-.032)*j/5;
      lamp(...polar(s,a,54.272,top+.118),1.18,a*s,1.127);
    }
    // Lamp pedestals sit outside the walking strip on both stair rails.
    for(let j=0;j<=6;j++){
      const z=Z-approach-j*ascent/6,y=gateFloor(z);
      const x=s*21.72;
      box(x,y+1.339,z,1.562,2.679,1.587,wine,0);
      box(x,y+2.607,z,1.773,.272,1.79,brass,metal);
      lamp(x,y+2.74,z,1.116,s*PI/6,.96);
    }
    for(const h of [.34,.91,1.613]){
      for(const sign of sides){
        const x=s*21.72+sign*.65;
        roundBeam([x,top+h,Z-approach],[x,upper+h,Z-approach-ascent],.059,brass,metal);
      }
    }
  }

  // A pair of covered side landings stands beyond the pools. Their gates
  // leave the illuminated axis open between the two stone plinths.
  for(const s of sides){
    const x=s*33.18,z=Z-37.194;
    for(const [y,h,w,d,c,k] of [[6.21,15.451,13.2,10.344,ink,mat.masonry],
      [13.72,.486,13.904,11.072,cream,stone],[14.027,.179,13.32,10.892,bronze,metal]]){
      box(x,y,z,w,h,d,c,k);
    }
    for(const f of sides){
      for(const u of sides){
        const X=x+u*5.167,B=z+f*3.728;
        kit.post(X,B,14.071,9.69,2.16);
        bracket(X,B,23.274,f===1?0:PI,1.452);
        if(f===1)lamp(X,14.083,B+1.166,.88,PI/6,1.136);
      }
      for(const h of [22.53,23.47,24.421]){
        joinery(x,h,z+f*3.814,12.18,.373,.62,h===23.47?jade:lacquer,h===23.47?frieze:0);
      }
      joinery(x+f*5.267,19.246,z,7.511,7.647,.286,red,0,PI/2);
      put('panel',x+f*5.431,19.63,z,5.327,4.834,1,0xffb65b,mat.farWindow,f*PI/2);
      for(let i=-2;i<=2;i++){
        joinery(x+f*5.51,19.71,z+i*1.062,.2,5.729,.207,bronze,metal);
      }
    }
    // A lantern chamber spans the gap between the two roofs.
    box(x,27.302,z,9.72,2.316,7.619,seal);
    box(x,27.914,z,9.784,.76,7.673,0xffbc67,mat.farWindow);
    for(const f of sides){
      for(let k=-3;k<=3;k++)joinery(x+k*1.488,27.806,z+f*3.857,.173,1.31,.211,lacquer);
      for(let k=-2;k<=2;k++)joinery(x+f*4.926,27.806,z+k*1.531,.208,1.23,.227,lacquer);
      for(let i=-2;i<=2;i++){
        const X=x+2.112*i;
        joinery(X,24.64,z+f*4.791,.483,.443,2.721,bronze,metal);
        joinery(X,24.745,z+f*5.381,1.398,.352,1.124,red);
      }
    }
    roof(x,25.12,z,16.95,13.91,3.277);
    roof(x,28.423,z,12.05,10.12,2.958);
    for(const side of sides){
      pendant(x+side*8.12,26.08,z+6.74,1.239);
      kit.crest(x+side*3.123,31.384,z,side>0?0:PI,.706);
    }
    for(let i=0;i<3;i++){
      const y=20.655-(i%2)*.831;
      kit.lampion(x+(i-1)*2.317,y,z+4.11,1.173,i===1,22.12-y);
    }
    // Shallow gilt ramps and side returns connect each landing to the stair.
    for(let n=0;n<7;n++){
      const h=13.63+.081*n;
      box(s*(24.19+n*.536),h-.196,z-.86,.547,.376,5.701,ivory,porcelain);
    }
  }

  // The central threshold is close enough to inspect on foot. The doors
  // have a raised bronze rose, curled leaf castings and a studded edge.
  const doorZ=palace+21.98,center=29.52;
  geo.rib=new T.TorusGeometry(.5,.027,7,64);
  geo.clasp=new T.TorusGeometry(.5,.074,8,32);
  geo.sunDisc=new T.CircleGeometry(.5,96);
  // The vault behind the carved facade is 42 cm narrower than the rough
  // opening. The ribs sit on this inner surface, framing recessed panels.
  const spring=35.13,inner=5.32;
  const fan=new T.Shape();
  fan.absarc(0,0,inner,0,PI,false);
  fan.closePath();
  geo.transom=new T.ShapeGeometry(fan,36);
  put('transom',0,spring,doorZ-.087,1,1,1,ink,0);
  const fanAt=(a,r,d)=>[cos(a)*r,spring+sin(a)*r,doorZ+d];
  for(const r of [2.19,2.39,4.36,4.88,5.19]){
    line(t=>fanAt(t*PI,r,.096),40,.072,brass,metal);
  }
  for(let j=1;j<22;j++){
    const a=j*PI/22;
    if(sin(a)*5.16<1.65)continue;
    const low=Math.max(2.44,1.73/sin(a));
    roundBeam(fanAt(a,low,.103),fanAt(a,5.16,.103),.075,bronze,metal);
    put('shield',...fanAt(a,4.633,.184),.165,.374,.128,0xf5bc6e,metal,0,a-PI/2);
  }
  for(const [y,w,h,c,k] of [[21.632,10.845,.191,bronze,metal],[36.577,10.62,.469,ink,frieze],
    [36.811,10.32,.133,brass,metal],[36.274,10.69,.098,brass,metal]]){
    joinery(0,y,doorZ+.139,w,h,.377,c,k);
  }
  const start=palace+22.39,depth=5.616;
  for(let j=0;j<12;j++){
    const a=PI*(j+.5)/12;
    const x=(inner+.014)*cos(a),y=spring+(inner+.014)*sin(a);
    put('box',x,y,start+depth/2,.14,1.434,depth+.52,0x4b2431,0,0,a);
    put('box',x-.094*cos(a),y-.094*sin(a),start+depth/2,.062,.082,depth+.67,gold,metal,0,a);
  }
  for(const s of sides){
    for(let i=0;i<6;i++){
      joinery(s*(.512+i*.91),29.2,doorZ-.162,.89,15.28,.316,i%2?seal:lacquer,mat.column);
    }
    for(const x of [.171,5.31]){
      joinery(s*x,29.12,doorZ+.045,.226,15.13,.28,bronze,metal);
      joinery(s*x,29.12,doorZ+.207,.047,15.13,.065,gold,metal);
    }
    for(const y of [22.328,24.194,34.681,36.316]){
      joinery(s*2.77,y,doorZ+.049,5.127,.341,.147,ink,frieze);
      for(const k of sides)box(s*2.77,y+.188*k,doorZ+.091,5.087,.061,.128,brass,metal);
    }
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      const x=.57+.826*i,y=22.909+1.386*j;
      if(Math.hypot(x,y-center)<3.73)continue;
      put('gateStud',s*x,y,doorZ+.029,.958,.958,.958,brass,metal,0,0,PI/2);
    }
    const x=5.277*s;
    for(let j=0;j<5;j++){
      const z=start+depth*j/4;
      joinery(x,28.416,z,.374,13.737,.318,lacquer);
      joinery(x-.212*s,28.416,z,.054,12.876,.079,brass,metal);
      for(const dy of [22.13,34.674]){
        box(x,dy,z,.539,.648,.569,bronze,metal);
      }
      if(j<4){
        const middle=z+depth/8;
        joinery(s*5.39,28.357,middle,.226,13.74,1.253,0x39242d);
        for(const h of [23.82,28.47,33.12]){
          put('panel',x-.012*s,h,middle,1.095,3.924,1,0x472935,frieze,-s*PI/2);
          put('shield',x-.052*s,h,middle,.087,1.753,.398,brass,metal);
          put('shield',x-.113*s,h,middle,.066,.984,.259,jade,metal);
        }
        for(const h of [21.764,26.072,30.684,34.84]){
          box(x-.107*s,h,middle,.178,.194,1.118,brass,metal);
        }
      }
      // One half-arch over each wall. Gilded voussoirs alternate with
      // flat enamel, with no additional backing planes in the opening.
      for(let i=0;i<15;i++){
        const a=PI*(i+.5)/30;
        put('box',s*5.19*cos(a),spring+5.19*sin(a),z,.277,.574,.347,
          i%2?bronze:pine,metal,0,a*s);
      }
    }
    for(const dz of [23.5,27.048]){
      const x=s*4.794,z=palace+dz;
      joinery(s*5.212,29.836,z,1.472,.172,.187,red);
      joinery(s*4.868,29.943,z,.816,.066,.217,brass,metal);
      beam(s*5.665,28.79,z,s*4.777,29.786,z,.124,brass,metal);
      kit.lampion(x,28.366,z,1.479,true,.746);
    }
    for(const X of [7.312,16.764]){
      const x=s*X,z=palace+30.476;
      lamp(x,upper,z,1.453,PI/6,1.932);
    }
  }
  put('pole',0,center,doorZ+.158,6.959,.217,6.959,bronze,metal,0,0,PI/2);
  put('sunDisc',0,center,doorZ+.294,6.68,6.68,1,jade,mat.gateSun);
  for(const [r,z,c] of [[3.379,.298,brass],[2.871,.378,bronze],[1.948,.55,brass],[1.073,.651,gold]]){
    put('rib',0,center,doorZ+z,2*r,2*r,2*r,c,metal);
  }
  for(let j=0;j<24;j++){
    const a=tau*j/24;
    put('shield',sin(a)*2.418,center+cos(a)*2.418,doorZ+.422,.324,.789,.313,
      j%2?gold:brass,metal,0,-a);
    put('bead',sin(a)*3.109,center+cos(a)*3.109,doorZ+.38,.163,.165,.137,cream,metal);
    if(j%2===0){
      line(t=>{
        const r=.582+t*1.437,b=a+.348*t*t;
        return [sin(b)*r,center+cos(b)*r,doorZ+.676+.133*sin(PI*t)];
      },12,t=>.128-.084*t,j%4===0?brass:jade,metal);
    }
  }
  put('shield',0,center,doorZ+.816,.958,1.819,.751,0x28b6bd,mat.facet);
  halo(0,center,doorZ+1.11,5.56,0x54baca);
  for(const s of sides){
    put('clasp',s*1.494,25.69,doorZ+.456,.728,.728,.728,gold,metal);
    put('bronzeDrop',s*1.494,26.192,doorZ+.406,.816,.839,.779,brass,metal);
  }
  return pools;
}
