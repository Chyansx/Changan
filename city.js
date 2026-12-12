/* Positions are metres. The boulevard runs north (-Z), with the market at street level. */
function createCity(T, scene) {
  let seed = 2198;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const pi = Math.PI, {sin,cos,abs} = Math;
  const V = T.Vector3;
  const noise = `
    float hash(vec2 p) {
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 st){
      vec2 i=floor(st),u=fract(st);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
        mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    float clouds(vec2 p) {
      return .51*noise(p)+.26*noise(p*2.13)+.14*noise(p*4.32)+.08*noise(p*9.1);
    }`;
  const sky = new T.Mesh(new T.SphereGeometry(640,32,20), new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:noise+`
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float h=max(d.y,0.);
        vec2 uv=d.xz/(h+.12);
        vec3 sky=mix(vec3(1.,.58,.37),vec3(.46,.34,.51),smoothstep(0.,.24,h));
        sky=mix(sky,vec3(.105,.21,.39),smoothstep(.13,.55,h));
        sky=mix(sky,vec3(.019,.05,.147),smoothstep(.46,.96,h));
        float m=distance(d,normalize(vec3(.255,.735,-1.)));
        float v=clouds(uv*2.3);
        float w=clouds(uv*6.+v);
        vec3 tint=mix(vec3(1.,.65,.53),vec3(.48,.63,.86),smoothstep(.02,.34,h));
        sky+=tint*smoothstep(.45,.8,v*.73+w*.36)*.37;
        sky+=vec3(.36,.69,1.)*(.34*exp(-m*4.)+.46*exp(-m*16.));
        sky+=.48*step(.997,hash(floor(uv*195.)))*smoothstep(.18,.55,h);
        float horizon=atan(d.z,d.x);
        float ridge=.01+.07*noise(vec2(horizon*8.,1.))+.025*noise(vec2(horizon*38.,2.));
        sky=mix(sky,vec3(.6,.41,.5),1.-smoothstep(ridge-.005,ridge,d.y));
        sky=mix(sky,vec3(.39,.32,.46),1.-smoothstep(-.064,ridge*.42,d.y));
        sky=mix(sky,vec3(.99,1.,.97)-.14*clouds(d.xy*145.),1.-smoothstep(.047,.049,m));
        gl_FragColor=vec4(sky,1.);
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-10;
  scene.add(sky);

  // One program is shared across solid geometry, lit paper, roof tiles and joinery.
  const surface=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute float kind;
      varying vec3 world, n, paint;
      varying vec2 st; varying float mode;
      void main(){
        vec4 pos=instanceMatrix*vec4(position,1.);
        n=normalize(mat3(instanceMatrix)*normal);
        paint=instanceColor; world=pos.xyz; mode=kind; st=uv;
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:noise+`
      varying vec3 world,n,paint;
      varying vec2 st; varying float mode;
      void main(){
        float dist=distance(cameraPosition,world);
        vec3 N=normalize(n), c=paint;
        float lamp=exp(-.28*abs(abs(world.x)-6.9)-.32*abs(world.y-3.55));
        lamp*=.77+.23*sin(world.z*.42);
        float a=.72+.25*dot(N,normalize(vec3(-.5,.8,.3)))+.08*sin(world.x+world.z);
        vec3 lit=c*a+vec3(.55,.19,.05)*lamp*(.62+.38*cos(world.z*1.57));
        lit+=vec3(.17,.062,.02)*max(0.,-N.y);
        if(mode<.5){
          c=lit*(.93+.1*noise(world.xz*4.+world.y*vec2(3.,17.)));
        }else if(mode<1.5){
          c*=.94+.1*st.y;
        }else if(mode<2.5){
          vec2 q=st*vec2(12.,5.);
          vec2 f=abs(fract(q)-.5);
          float grid=1.-smoothstep(.42,.48,max(f.x,f.y));
          grid*=1.-step(.45,abs(fract(st.x*3.)-.5));
          float glow=.65+.35*hash(floor(st*vec2(3.,1.)));
          c*=mix(.24+.76*grid,.8,smoothstep(15.,55.,dist))*glow;
        }else if(mode<3.5){
          float stripe=.5+.5*cos(st.x*6.283185*40.);
          float edge=smoothstep(.91,.99,st.y);
          c=lit*(.77+.23*stripe)+vec3(.12,.13,.18)*stripe*max(0.,N.y);
          c+=vec3(.4,.18,.036)*edge;
        }else{
          float rib=pow(abs(cos(st.y*41.)),18.);
          c*=.78+.32*sin(st.y*3.14)-.13*rib;
          c+=vec3(.18,.26,.105)*pow(max(0.,dot(N,normalize(cameraPosition-world))),3.);
        }
        float haze=1.-exp(-max(0.,dist-9.)*.0046);
        vec3 fog=mix(vec3(.85,.39,.265),vec3(.27,.35,.57),smoothstep(0.,46.,world.y));
        fog=mix(fog,vec3(.42,.34,.47),smoothstep(93.,205.,dist));
        haze=max(haze,smoothstep(132.,226.,dist));
        gl_FragColor=vec4(mix(c,fog,haze),1.);
      }`
  });
  const glow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st; varying vec3 tint;
      void main(){
        vec4 mv=viewMatrix*instanceMatrix*vec4(0,0,0,1);
        mv.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        mv.z+=.09; st=uv*2.-1.;
        tint=instanceColor*exp(-length(mv.xyz)*.008);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec2 st; varying vec3 tint;
      void main(){
        float r=length(st);
        gl_FragColor=vec4(tint,(exp(-r*r*6.)*.53+exp(-r*10.))*(1.-smoothstep(.78,1.,r)));
      }`
  });

  // A hip roof curves upwards at the four corners. Each slope has independent tile UVs.
  function hip() {
    const p=[], uv=[], idx=[];
    for(let side=0;side<4;side++) {
      const a=side*pi/2, start=p.length/3;
      for(let j=0;j<=5;j++) for(let i=0;i<=20;i++) {
        const u=i/10-1,t=j/5;
        const x=u*.5*(side%2?t:.58+.42*t);
        const z=side%2?.29+.21*t:.5*t;
        const y=(1-t)**2+.32*t**3*abs(u)**5;
        p.push(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)); uv.push(i/20,t);
        const k=start+j*21+i;
        if(i&&j)idx.push(k-22,k-1,k,k-22,k,k-21);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const geo={
    box:new T.BoxGeometry(), roof:hip(), ball:new T.SphereGeometry(.5,12,10),
    pole:new T.CylinderGeometry(.5,.5,1,10), cone:new T.ConeGeometry(.5,1,24),
    skirt:new T.CylinderGeometry(.21,.5,1,10),
    hoop:new T.TorusGeometry(.5,.018,6,48), glow:new T.PlaneGeometry()
  };
  const batches=new Map(), transform=new T.Object3D();
  const up=new V(0,1,0), axis=new V();
  function put(shape,x,y,z,w,h,d,color,mode=0,ry=0,rz=0,rx=0,align=null) {
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    if(align)transform.quaternion.setFromUnitVectors(up,align);
    else transform.rotation.set(rx,ry,rz,'YXZ');
    transform.updateMatrix();
    // Spatial batches keep geometry behind the viewer out of the draw list.
    const key=shape+':'+Math.floor((z+20)/42)+':'+Math.floor((x+28)/56);
    if(!batches.has(key))batches.set(key,{shape,matrices:[],colors:[],modes:[]});
    const b=batches.get(key);
    b.matrices.push(...transform.matrix.elements);
    b.colors.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255);
    b.modes.push(mode);
  }
  const box=(...args)=>put('box',...args);
  const halo=(x,y,z,r,c=0xff6b1b)=>put('glow',x,y,z,r,r,1,c);
  function beam(x,y,z,X,Y,Z,r,c,mode=0){
    axis.set(X-x,Y-y,Z-z);const len=axis.length();
    put('box',(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,c,mode,0,0,0,axis.normalize());
  }
  const red=0x962e26, timber=0x572125, ink=0x13162a, gold=0xe69137, light=0xffce73;
  function roof(x,y,z,w,h,d,rot=0) {
    put('roof',x,y,z,w,h,d,0x142339,3,rot);
    box(x,y-.09,z,w*.87,.22,d*.87,timber,0,rot);
    box(x,y+h,z,w*.61,.15,.16,0xb47646,0,rot);
    for(const dir of [-1,1]){
      const X=x+dir*w*.3*cos(rot), Z=z-dir*w*.3*sin(rot);
      beam(X,y+h,Z,X+dir*.32*cos(rot),y+h+.38,Z-dir*.32*sin(rot),.14,gold);
    }
  }
  function lantern(x,y,z,s,c=0xff5120){
    put('ball',x,y,z,s,s*1.16,s,c,4);
    for(const q of [-1,1]) put('pole',x,y+s*.54*q,z,s*.51,s*.12,s*.51,gold);
    box(x,y-s*.83,z,.058*s,.54*s,.058*s,0xff8536,1);
    halo(x,y,z,s*4.3,c===light?0xf9963b:0xff4914);
  }
  function finish(){
    for(const {shape,matrices,colors,modes} of batches.values()){
      const g=geo[shape].clone();
      g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(modes),1));
      const mesh=new T.InstancedMesh(g,shape==='glow'?glow:surface,modes.length);
      mesh.instanceMatrix.array.set(matrices);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3);
      scene.add(mesh);
    }
    batches.clear();
    Object.values(geo).forEach(g=>g.dispose());
  }

  // A single small atlas holds all shop calligraphy.
  const names=['清平乐','云裳阁','花月楼','锦绣坊','长安酒肆','春风渡','听雨轩','霓裳曲','上元','桂花酿','茶','酒'];
  const atlas=document.createElement('canvas');
  atlas.width=768;atlas.height=1024;
  const ctx=atlas.getContext('2d');
  const palette=getComputedStyle(document.documentElement);
  const pigment=name=>palette.getPropertyValue("--"+name).trim();
  names.forEach((name,i)=>{
    const x=i%6*128,y=Math.floor(i/6)*512;
    ctx.fillStyle=i%3===1?pigment('lacquer'):pigment('indigo');ctx.fillRect(x,y,128,512);
    ctx.strokeStyle=pigment('leaf');ctx.lineWidth=5;ctx.strokeRect(x+6,y+6,116,500);
    ctx.lineWidth=2;ctx.strokeRect(x+12,y+12,104,488);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 93px KaiTi, STKaiti, serif';
    ctx.fillStyle=pigment('ivory');
    [...name].forEach((ch,j)=>ctx.fillText(ch,x+64,y+256+(j-(name.length-1)*.5)*101,99));
  });
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.MeshBasicMaterial({map,side:T.DoubleSide});
  function sign(x,y,z,i,rot){
    const g=new T.PlaneGeometry(.86,3.28), uv=g.attributes.uv;
    for(let n=0;n<4;n++)uv.setXY(n,(uv.getX(n)+i%6)/6,(uv.getY(n)+1-Math.floor(i/6))/2);
    const m=new T.Mesh(g,plaque);m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);
  }

  function shop(side,z,k) {
    const x=side*12, high=rand()>.55?3:2, rot=pi/2;
    const base=[0x5f2330,0x874036,0x3c3445,0x76251a][k%4];
    box(x,.26,z,8,.52,8,0x645361);
    for(let level=0;level<high;level++){
      const y=level*3.85+.54;
      box(x,y+1.67,z,7.45,3.32,7.95,base);
      for(let j=-1;j<=1;j++){
        const zz=z+j*2.42;
        box(side*8.2,y+1.58,zz,.22,2.32,2.16,rand()>.38?0xffbd66:0xff7e34,2);
        if(!level) {
          box(side*7.29,y+.57,zz,1.58,1.12,2.26,timber);
          box(side*7.29,y+1.14,zz,1.72,.1,2.31,0xc07237);
          for(let t=-2;t<=2;t++) {
            const b=rand()*.4+.2;
            const col=[0xa33626,0xe09540,0x2f525b,0xe5bf81][(j+t+k+3)%4];
            put('ball',side*6.89,y+1.17+b/2,zz+.38*t,.34,b,.34,col);
            put('pole',side*6.89,y+1.16+b,zz+.38*t,.16,.11,.16,gold);
          }
        }
      }
      for(let j=-1.5;j<=1.5;j++){
        const zz=z+j*2.42;
        put('pole',side*7.25,y+1.71,zz,.28,3.6,.28,red);
        for(const dy of [.18,2.98,3.32])box(side*7.25,y+dy,zz,.39,.14,.4,gold);
        box(side*7.14,y+3.4,zz,1.1,.22,.84,red);
      }
      if(level) {
        box(side*7,y,z,2.68,.24,7.94,red);
        for(let j=-7;j<=7;j++)box(side*5.84,y+.54,z+j*.52,.09,1,.09,timber);
        for(const dy of [.42,1])box(side*5.84,y+dy,z,.14,.09,7.96,dy===1?gold:red);
      }
      roof(x,y+3.61,z,9,level===high-1?2.43:1.28,13.94,rot);
      box(side*6.22,y+3.4,z,.28,.18,8,gold);
      for(const j of [-1,0,1]){
        const s=(j===0?.84:.61)*(k%3===0?1.23:.93),zz=z+j*2.58;
        box(side*6.06,y+3.01,zz,.03,.86,.03,gold);
        lantern(side*6.06,y+2.54,zz,s,(k+level)%3===0?light:0xff4717);
      }
    }
    const zz=z+side*3.36;
    box(side*6.1,6.37,zz,3.7,.15,.17,timber);
    box(side*4.97,4.54,zz,.97,3.48,.13,timber);
    sign(side*4.97,4.54,zz+.071,k%names.length,-side*.02);
    sign(side*4.97,4.54,zz-.071,k%names.length,pi);
    for(const a of [-.37,.37])box(side*4.97+a,2.4,zz,.05,.98,.05,gold);
    if(k%3!==1)parasol(side*5.32,z-1.4,k);
    else {
      for(let i=0;i<3;i++){
        const X=side*(5.35+.65*i);
        put('pole',X,2.1,z, .12,4.2,.12,timber);
        for(let j=0;j<4;j++)lantern(X,1.12+j*.84,z,.66,j%2?light:0xff5120);
      }
    }
  }
  function parasol(x,z,k){
    put('pole',x,1.55,z,.095,3.1,.095,timber);
    put('cone',x,2.99,z,3.94,.86,3.94,[0x8a1725,0xc98940,0x23505e,0xb33924][k%4]);
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      beam(x,3.41,z,x+cos(a)*1.99,2.53,z+sin(a)*1.99,.035,gold);
    }
    put('pole',x,.92,z,1.88,.13,1.88,timber);
    put('pole',x,.46,z,.79,.92,.79,red);
    for(let i=0;i<9;i++)put('ball',x+.55*cos(i*.7),1.1,z+.55*sin(i*.7),.33,.32,.33,0xff8531);
    halo(x,1.73,z,3,0x8f330d);
  }
  for(let i=0;i<18;i++){
    for(const s of [-1,1])shop(s,-68+i*8,i+(s+1)*2);
  }
  for(let i=-3;i<=3;i++){
    const z=i*20+3;
    const wire=t=>[t*6.9,8.5+2.4*t*t+sin(i)*.85,z+t*2.5];
    for(let j=-8;j<8;j++)beam(...wire(j/8),...wire((j+1)/8),.031,timber);
    for(let j=-4;j<4;j++){
      const [x,y,zz]=wire((j+.5)*.233);
      lantern(x,y-.39,zz,j===0?.79:.55,j%2?light:0xff531c);
    }
  }
  // Elevated halls with stepped terraces, gilded crown and a circular armillary dial.
  function hall(x,y,z,w,count,detail) {
    for(let i=0;i<count;i++){
      const h=w*.235,d=w*.69;
      box(x,y+h*.48,z,w*.78,h,d*.79,timber);
      box(x,y+h*.51,z,w*.804,h*.5,d*.81,0xffa749,2);
      box(x,y,z,w*.94,h*.09,d*.98,red);
      box(x,y+.18,z,w*.95,.12,d,0xfaae5a,1);
      if(detail) {
        for(let k=-3;k<=3;k++){
          for(const s of [-1,1]){
            box(x+w*.124*k,y+h*.5,z+s*d*.43,w*.023,h,w*.024,red);
          }
        }
      }
      roof(x,y+h,z,w*1.12,w*.174,d*1.32);
      y+=w*.334;w*=.78;
    }
    put('pole',x,y+w*.22,z,.22,w*.48,.22,gold,1);
    put('ball',x,y+w*.48,z,1.05,1.25,1.05,light,1);
    halo(x,y+w*.48,z,5);
  }
  function terrace(x,z,w,h,levels) {
    box(x,h*.5,z,w*.59,h,w*.56,0x3f2a41);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++) {
        const X=x+s*w*(.095+j*.095);
        box(X,h*.51,z+w*.29,w*.063,h*.98,w*.078,0x78414a);
        box(X,h*.61,z+w*.334,w*.007,h*.75,.19,gold,1);
        beam(X,h*.76,z+w*.3,x+1.29*(X-x),h,z+w*.3,w*.04,0xc18154);
      }
    }
    for(let j=0;j<3;j++){
      box(x,h-j*.73,z,w*(.94-j*.085),.82,w*.72,0x702c31);
      box(x,h-j*.73+.15,z,w*(.95-j*.085),.16,w*.73,gold,1);
    }
    for(const s of [-1,1]){
      const X=x+s*w*.33;
      const height=h*.44;
      box(X,height*.5,z+w*.21,w*.19,height,w*.22,0x442039);
      hall(X,height,z+w*.21,w*.31,2,true);
      for(let j=0;j<3;j++){
        const y=h*(.65+j*.047);
        beam(X,y,z+w*.32,x+s*w*.27,y+h*.13,z+w*.32,w*.019,gold);
      }
    }
    for(const y of [h*.18,h*.23,h*.79]){
      box(x,y,z,w*.7,.56,w*.645,red);
      box(x,y+.32,z,w*.705,.11,w*.65,gold,1);
    }
    hall(x,h+.4,z,w,levels,true);
  }
  for(const s of [-1,1]){
    terrace(s*31,-47,24,s===1?35:48,3);
    terrace(s*28,32,22,29,2);
    terrace(s*49,-106,32,44,3);
    terrace(s*27,97,26,40,3);
    hall(s*15,0,-82,18,4,true);
  }
  terrace(0,-140,65,57,3);
  terrace(0,139,48,39,3);
  for(const r of [22,24.5,29]){
    put('hoop',0,44,-116,r,r,3,gold,1,0,.2);
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    box(12.8*cos(a),44+12.8*sin(a),-115,.84,3.6,.5,light,1,0,a-pi/2);
  }
  put('ball',0,44,-115,7,7,7,0xffe490,1);halo(0,44,-110,41);
  for(let j=0;j<8;j++){
    const a=j*pi/4;
    put('ball',7*cos(a),44+7*sin(a),-115,2.8,6,.94,light,1,0,a-pi/2);
  }
  for(const s of [-1,1]){
    // Paired towers and an elevated pedestrian gallery at the ends of the market.
    const z=s*79;
    for(const side of [-1,1])hall(side*10,0,z,10.4,4,true);
    box(0,7,z,17,.87,4,timber);box(0,7.45,z,17,.16,4.2,gold,1);
    for(let j=-4;j<=4;j++)box(j*1.72,9,z,.26,3,.26,red);
    roof(0,10.6,z,18,2.8,5);
    for(let j=-3;j<=3;j++)lantern(j*2,6.11,z-s*1.84,.83);
    hall(0,0,s*105,24,3,true);
  }
  for(let i=-9;i<=9;i++)for(let j=-10;j<=10;j++){
    const x=i*17+rand()*5,z=j*17+rand()*5;
    if(abs(x)<24||abs(x)<58&&[32,-47,-106,97].some(v=>abs(z-v)<20))continue;
    const h=rand()**2*21+3,w=10+rand()*8;
    box(x,h*.5,z,w*.7,h,w*.7,ink);
    box(x,h*.74,z,w*.71,h*.18,w*.71,rand()>.44?0xffc576:0xc4773e,2);
    hall(x,h,z,w,1+Math.floor(rand()*2),false);
  }
  // Small sculpted figures keep an open path along the street centre.
  const visitors=[];
  function visitor(x,z,angle,scale,coat,skirt) {
    visitors.push({x,z});
    const s=sin(angle),c=cos(angle);
    function part(type,a,b,h,w,l,d,color,tilt=0) {
      put(type,x+(a*c+b*s)*scale,h*scale,z+(b*c-a*s)*scale,
        w*scale,l*scale,d*scale,color,0,angle,tilt);
    }
    const hair=0x171324;
    part('skirt',0,0,.54,.62,1.02,.51,skirt);
    part('skirt',0,0,.119,.599,.047,.5,gold);
    part('ball',0,0,1.16,.405,.6,.31,coat);
    part('pole',0,0,1.035,.363,.103,.312,0xb46839);
    part('pole',0,0,1.463,.115,.19,.113,0xc88765);
    part('ball',0,.025,1.62,.255,.318,.248,0xf1b692);
    part('ball',0,-.036,1.665,.289,.295,.278,hair);
    part('ball',0,-.102,1.806,.173,.184,.175,hair);
    part('ball',0,.108,1.716,.206,.071,.064,hair,.25);
    part('ball',0,.144,1.558,.044,.012,.014,0x9b4036);
    part('box',.073,.155,.83,.068,.44,.035,0xc67437,.16);
    part('box',-.08,.153,.87,.041,.36,.025,light,-.14);
    if(sin(z)>.18)part('ball',0,-.153,1.434,.234,.59,.151,hair);
    part('pole',0,-.109,1.779,.16,.028,.157,gold);
    for(const q of [-1,1]){
      part('ball',q*.052,.138,1.627,.025,.029,.018,hair);
      part('box',q*.052,.14,1.657,.039,.007,.007,hair,-q*.08);
      part('ball',q*.12,.038,1.564,.027,.068,.03,gold);
      part('ball',q*.196,.028,1.204,.207,.414,.23,coat,q*.23);
      part('skirt',q*.213,.13,.991,.228,.46,.262,coat,-q*.19);
      part('box',q*.061,.15,1.232,.039,.308,.025,light,-q*.44);
      part('ball',q*.091,.052,.061,.119,.12,.225,hair);
    }
    if(rand()<.44){
      part('pole',.236,-.066,1.826,.037,.95,.037,timber);
      part('cone',.236,-.066,2.221,1.51,.318,1.51,rand()>.45?0xb12124:0xe99e58);
      part('pole',.236,-.066,2.379,.059,.115,.06,gold);
    }
  }
  const robes=[0x2c394a,0x963133,0x1d4651,0xd59b71,0x47203a,0x22223a,0x65658b];
  for(let i=0;i<76;i++){
    const z=-68+i*1.77;
    const x=(rand()>.5?1:-1)*(2.12+rand()*1.72);
    if(abs(z-37)<3)continue;
    const a=rand()*pi*2;
    visitor(x,z,a,.89+rand()*.15,robes[i%7],robes[(i+4)%7]);
    if(rand()<.47)visitor(x*.65,z+.64,a+1.2,.95,robes[(i+1)%7],robes[i%7]);
  }
  // Goldfish festival lanterns over the roofs, built from ellipsoids and trailing silk.
  function fish(x,y,z,size,dir){
    function piece(a,b,d,w,h,l,color,tilt){
      put('ball',x+dir*a*size,y+b*size,z+d*size,w*size,h*size,l*size,color,4,0,dir*tilt);
    }
    piece(0,0,0,2.15,1.23,.85,0xffac30,.12);
    piece(.52,.066,0,1.18,1.18,.91,0xff7330,.12);
    for(const side of [-1,1]){
      piece(.75,.17,.36*side,.21,.21,.079,0xffe891,0);
      put('ball',x+dir*.78*size,y+.18*size,z+.402*side*size,.113*size,.113*size,.069*size,ink);
      piece(-.27,-.16,.4*side,.89,.33,.13,0xff6129,.53);
      piece(-1.32,.41*side,0,1.4,.4,.16,0xff7b28,-side*.65);
      for(let i=0;i<16;i++){
        const t=i/16,u=t+1/16;
        const pt=f=>[x-dir*(1.47+2.2*f)*size,y+(.46*side+.36*sin(5*f)*side-.46*f)*size,z+size*.48*f];
        beam(...pt(t),...pt(u),size*.039,light,1);
      }
    }
    piece(-.14,.55,0,1.04,.3,.15,0xff5c16,.29);
    halo(x,y,z,size*5.6,0xff951e);
  }
  fish(-6.4,16.4,7,2.13,1);
  fish(10,15,-19,2.4,-1);
  fish(5,25,55,3,1);
  fish(-11,34,-70,4,1);
  fish(14,31,-80,3.4,-1);
  // Distant floating wish lights.
  for(let i=0;i<380;i++){
    const x=rand()*218-109,y=9+rand()**2*96,z=rand()*310-155;
    const r=.24+rand()*.65;
    put('pole',x,y,z,r,r*1.4,r,light,1);halo(x,y,z,r*5,0xee6413);
  }
  finish();


  // Render a quarter-size mirror into a reusable buffer; stone joints break up the reflection.
  const mirror=new T.WebGLRenderTarget(384,216);
  const reflected=new T.PerspectiveCamera();
  const ground=new T.Mesh(new T.PlaneGeometry(1100,1100),new T.ShaderMaterial({
    uniforms:{reflection:{value:mirror.texture}, size:{value:new T.Vector2()}},
    vertexShader:`varying vec3 pos;
      void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:noise+`
      uniform vec2 size;
      uniform sampler2D reflection;
      varying vec3 pos;
      void main(){
        vec2 p=pos.xz;
        float r=length(cameraPosition-pos);
        float wet=clouds(p*.64);
        float grain=noise(p*83.);
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        uv+=vec2(.008,.027)*(vec2(noise(p*21.),noise(p*vec2(3.,31.)))-.5)*min(1.,13./r);
        vec3 m=texture2D(reflection,uv).rgb*.5+
          .25*(texture2D(reflection,uv+vec2(.002,.009)).rgb+texture2D(reflection,uv-vec2(.002,.009)).rgb);
        vec2 tile=p/vec2(1.45,.82);tile.x+=.5*mod(floor(tile.y),2.);
        float shade=hash(floor(tile));
        vec2 f=abs(fract(tile)-.5);
        float joint=smoothstep(.48,.5,max(f.x,f.y));
        float lamps=exp(-abs(abs(p.x)-6.)*.58)*(.64+.28*cos(p.y*1.57));
        float rim=1.-smoothstep(.0,.05,abs(abs(p.x)-3.68));
        vec3 stone=vec3(.135,.132,.198)*(.68+shade*.5+grain*.28);
        stone+=vec3(.64,.27,.06)*(lamps+rim);
        vec3 c=stone+m*(.26+wet*.58)*smoothstep(0.,3.,r);
        c*=1.-joint*.48*(1.-smoothstep(7.,35.,r));
        float outer=smoothstep(7.,13.,abs(p.x));
        vec2 block=p/vec2(3.,4.);
        vec2 b=abs(fract(block)-.5);
        float lit=step(.44,hash(floor(block)))*step(.37,max(b.x,b.y));
        c=mix(c,vec3(.21,.14,.21)+vec3(.62,.27,.055)*lit,outer);
        gl_FragColor=vec4(mix(c,vec3(.39,.32,.46),smoothstep(69.,212.,r)),1.);
      }`
  }));
  ground.rotation.x=-pi/2;scene.add(ground);
  return {
    avoidVisitors(pos){
      for(const v of visitors){
        const dx=pos.x-v.x,dz=pos.z-v.z;
        const d=Math.hypot(dx,dz);
        if(d<.68 && d>0){
          pos.x=v.x+dx*.68/d;
          pos.z=v.z+dz*.68/d;
        }
      }
    },
    draw(renderer,camera){
      renderer.getDrawingBufferSize(ground.material.uniforms.size.value);
      reflected.copy(camera);
      reflected.position.y*=-1;
      reflected.rotation.x*=-1;
      ground.visible=false;
      renderer.setRenderTarget(mirror);
      renderer.render(scene,reflected);
      renderer.setRenderTarget(null);
      ground.visible=true;
      renderer.render(scene,camera);
    },
    dispose(){
      mirror.dispose();map.dispose();
      const resources=new Set();
      scene.traverse(o=>{
        if(o.isInstancedMesh)o.dispose();
        if(o.isMesh){resources.add(o.geometry);resources.add(o.material);}
      });
      for(const r of resources)r.dispose();
    }
  };
}
