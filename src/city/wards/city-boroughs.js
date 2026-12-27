// A courtyard bay is one static instance from the masonry plinth to the
// curled hip. The cheaper roof uses the same ridge, eave and corner vertices.
function boroughDwelling(T){
  const positions=[],uv=[],near=[],distant=[];
  for(let face=0;face<4;face++){
    const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    function point(x,y,z,u,v){
      positions.push(c*x+s*z,y,c*z-s*x);
      uv.push(u,v);
    }
    // Negative V identifies a facade, positive V a tile slope.
    const base=positions.length/3;
    for(const y of [0,1])for(const u of [0,1])
      point((u-.5)*.834,y*.708,.417,u,y-2);
    for(const index of [near,distant])index.push(base,base+1,base+3,base,base+3,base+2);
    const first=positions.length/3;
    for(const t of [0,.52,1])for(const u of [-1,-.68,0,.68,1]){
      const x=.5*u*(face%2?t:.59+.41*t);
      const z=face%2?.295+.205*t:.5*t;
      const y=.691+.309*(1-t)**2+.085*t**3*Math.abs(u)**5;
      point(x,y,z,u*.5+.5,t);
    }
    function slope(index,step){
      for(let j=0;j<2;j+=step)for(let i=0;i<4;i+=step){
        const k=first+j*5+i;
        // The short ends meet at a single vertex on the ridge.
        index.push(k,k+step*5,k+step*6);
        if(face%2===0||j)index.push(k,k+step*6,k+step);
      }
    }
    slope(near,1);slope(distant,2);
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  shape.setIndex(near);shape.computeVertexNormals();
  shape.userData.distant=distant;
  return shape;
}

function boroughMaterial(T,skin,noise,panes){
  return new T.ShaderMaterial({
    defines:{JOINERY:1},side:T.DoubleSide,
    uniforms:{grain:skin.uniforms.grain,panes:{value:panes}},
    vertexShader:skin.vertexShader,
    fragmentShader:noise+`
      varying vec3 world,n,paint;
      varying vec2 st;
      flat varying vec2 extent;
      flat varying float mode;
      uniform sampler2D panes;
      void main(){
        vec3 N=normalize(n);
        float dist=distance(cameraPosition,world);
        float depth=cityDistance(dist);
        float light=.62+.38*dot(N,normalize(vec3(-.5,.8,.3)));
        vec3 c;
        if(st.y<0.){
          float floors=clamp(floor(extent.y*.14+.65),1.,3.);
          float v=fract((st.y+2.)*floors);
          float u=st.x*max(1.,floor(extent.x*.179+.6));
          float blur=clamp(fwidth(st.y)*floors,.018,.42);
          float opening=smoothstep(.22-blur,.26+blur,v)*(1.-smoothstep(.71-blur,.76+blur,v));
          float mullion=smoothstep(.417,.497,abs(fract(u)-.5));
          vec3 screen=texture2D(panes,vec2(u,clamp((v-.205)*1.82,0.,1.))).rgb;
          float bands=smoothstep(.78,.91,v)+1.-smoothstep(.05,.16,v);
          vec3 frame=mix(vec3(.403,.212,.178),vec3(.179,.103,.133),max(mullion,bands));
          // Some upper bays have shutters drawn. Fade fine variations
          // towards the average light before they become narrower than a pixel.
          float bay=hash(vec2(floor(u)+floor((st.y+2.)*floors)*7.,mode*96.));
          float intensity=mix(.131+.91*smoothstep(.18,.51,bay),.702,smoothstep(.21,.76,fwidth(u)));
          c=mix(frame*light,screen*vec3(1.,.57,.206)*mode*intensity,opening*(1.-mullion));
          c+=vec3(.57,.304,.071)*(1.-smoothstep(.008,.014+blur*.2,abs(v-.194)));
          c*=.51+.49*smoothstep(0.,1.3,world.y);
          c*=1.-.63*smoothstep(.64,.94,st.y+2.);
        }else{
          float u=st.x*floor(extent.x*2.83),v=st.y;
          float fine=1.-smoothstep(.2,.8,fwidth(u));
          float ridges=cos(u*6.283)*fine;
          float tile=noise(world.xz*1.6);
          c=paint*light*(.93+.19*ridges+.14*tile);
          c+=vec3(.046,.085,.145)*(.5+.49*ridges)*max(0.,N.y);
          float aa=min(.135,fwidth(v)*.43);
          float trim=(1.-smoothstep(.019,.04+aa,v))+.74*smoothstep(.939-aa,.988+aa,v);
          c+=vec3(.347,.178,.063)*trim;
          if(!gl_FrontFacing)c=vec3(.147,.073,.097);
        }
        float mist=max(1.-exp(-max(0.,depth-14.)*.00077),smoothstep(620.,990.,depth));
        gl_FragColor=vec4(mix(c,vec3(.35,.35,.48),mist),1.);
      }`
  });
}

// These blocks fill the spaces between the named sites. Keep the rectangular
// street boundaries, but vary the compounds, lane spacing and roof heights.
function buildCityBoroughs(work){
  const {plan,put,box,beam,halo,building,disc,level,deck,lamp,grove,copse,crag,
    random,sides,stone,wood,brass,tile,jade,slate,rock,wine,timber,red,gold,light,amber}=work;
  const {columns,northRows,southRows,boulevard}=plan;
  const turn=Math.PI/2;
  const roofs=[0x172438,0x213447,0x28364d,0x173246,0x203642,0x203136];
  const trees=[0x324c49,0x284145,0x26374a,0x324c55,0x733849,0x765336];
  const pick=(rand,values)=>values[Math.floor(rand()*values.length)];
  function house(x,z,w,d,h,c,lit=1,a=0,y=0){
    put('dwelling',x,y,z,w,h,d,c,lit,a);
    const floors=Math.min(3,Math.max(1,Math.floor(h*.14+.65)));
    work.frontage(x,y,z,w,d,h,a,floors,c,wine,lit,true);
  }
  function lanternHall(x,z,w,floors,a=0){
    building(x,0,z,w,w*.76,floors,a,jade,wine,amber,5.32);
    const h=floors*5.32+w*.76*(.095*(1-.85**(floors-1))/.15+.265*.85**(floors-1));
    put('pole',x,h+2,z,.47,4.72,.47,gold,brass);
    put('ember',x,h+4.8,z,1.77,4.32,1.77,light,1);
    halo(x,h+5,z,14,0xec7124);
  }
  // A tall central platform marks a group of two or three lower lookouts.
  // The stocky red bases, open lantern storeys and long eaves form distinct
  // silhouettes, even when only the top of a tower rises above the trees.
  function watchTower(x,z,span,high){
    const w=Math.min(span*.52,high?22:19),h=high?37:18;
    const tint=high?0x753132:0x932e25;
    level(x,0,z,w*.86,h,w*.86,tint,wood);
    level(x,0,z,w*.95,2.3,w*.95,slate,stone);
    for(let i=0;i<(high?3:2);i++){
      const y=(i+1)*h/(high?4:3);
      level(x,y,z,w*.87,1.64,w*.87,high?0xe59a5b:amber,2);
      level(x,y-.34,z,w*.943,.41,w*.943,wine,wood);
    }
    for(const s of sides)for(const f of sides){
      level(x+s*w*.416,.96,z+f*w*.416,.92,h-1,.92,wine,wood);
      if(high){
        const X=x+s*w*.68,Z=z+f*w*.68;
        beam(x+s*w*.4,h-10,z+f*w*.4,X,h+1,Z,1.24,red,wood);
        level(X,h-6,Z,1.46,6.92,1.46,gold,brass);
        box(X,h-4,Z,1.53,3.7,1.53,light,5);
      }
    }
    level(x,h-1,z,w,1.52,w,wine,wood);
    level(x,h+.49,z,w*1.04,.4,w*1.04,gold,brass);
    put('tile',x,h+.86,z,w*(high?1.86:1.33),4.7,w*(high?1.73:1.31),jade,3);
    building(x,h+3.89,z,w*.97,w*.94,high?2:1,0,tile,tint,light,5.94);
    if(high){
      const top=h+23.71;
      disc(x,top,z,.37,7.9,gold,brass);
      put('ember',x,top+4,z,1.53,3.78,1.53,amber,1);
      halo(x,top+4,z,17,0xe97a27);
    }
  }
  const canopy=[0x42705d,0x366157,0x415964,0x88704a,0x4f684b,0x924059,0x487460];
  function yardTree(rand,x,z,h){
    const w=h*(.73+rand()*.29);
    put('broadleaf',x,0,z,w,h,w,pick(rand,canopy),0,rand()*6.283);
  }
  // Each compound has either a front gate and main hall or a row of shops.
  // Planting and lamp colours follow the block seed, independent of the old town.
  function compound(rand,x,z,w,d,theme){
    const roof=pick(rand,roofs),garden=theme==='green'||rand()<.18;
    const lit=theme==='trade'?.79+rand()*.65:.24+rand()*.79;
    const h=(theme==='trade'?10:6.3)+rand()*(garden?3.6:8.2);
    const centre=z+d*.03;
    const front=z+d*.399,back=z-d*.333;
    const wings=d*.25;
    const clear=theme==='store';
    if(clear){
      const count=Math.max(2,Math.round(w/14));
      for(let i=0;i<count;i++){
        const X=x+((i+.5)/count-.5)*w;
        house(X,centre,d*.81,w/count*.86,h*.97,roof,lit*.67,turn);
      }
      return;
    }
    if(theme==='trade'||rand()<.28){
      const count=Math.max(2,Math.round(w/17));
      for(let i=0;i<count;i++){
        const X=x+((i+.5)/count-.5)*w;
        house(X,front-d*.044,w/count*.97,d*.262,h*(.79+rand()*.44),roof,lit);
      }
    }else{
      for(const s of sides)
        house(x+s*w*.294,front,w*.381,d*.147,h*.54,roof,lit*.58);
      house(x,front,w*.184,d*.161,h*.79,jade,lit*1.34);
    }
    if(theme==='tower'){
      lanternHall(x,back,Math.min(30,w*.51,d*.325),5);
    }else{
      house(x,back,w*(garden?.63:.82),d*.29,h*(garden?1.23:1.08),roof,lit);
    }
    for(const s of sides){
      const X=x+w*.371*s;
      if(garden&&s===1){
        for(let i=-1;i<=1;i++)yardTree(rand,X,centre+i*d*.132,10+rand()*10);
      }else{
        house(X,z,d*.347,Math.min(w*.199,wings),h*.854,roof,lit*.86,turn);
      }
    }
    const plant=random((x+2301)*1177+(z+786)*2857);
    if(plant()<(garden?.95:.69)){
      yardTree(plant,x-w*.139,z,9+plant()*11);
      if(plant()<.57)yardTree(plant,x+w*.115,z+d*.074,9+plant()*8);
    }
    if(rand()<(theme==='trade'?.76:.21)){
      for(const s of sides){
        box(x+s*w*.098,2.8,front+d*.08,.91,1.78,.87,amber,5);
      }
    }
  }
  function block(x,z,X,Z,theme='home'){
    if(X<x)[x,X]=[X,x];
    const rand=random((x+1777)*7373+(z+1980)*3113);
    const onStreet=Z===boulevard,opposite=z===boulevard;
    if(onStreet)Z-=7;
    if(opposite)z+=10;
    const w=X-x-18,d=Z-z-18;
    const cols=Math.max(1,Math.round(w/(46+rand()*19)));
    const rows=Math.max(1,Math.round(d/(45+rand()*18)));
    const dx=w/cols,dz=d/rows;
    const landmark=theme==='home'&&rand()<.42?Math.floor(rand()*cols*rows):-1;
    const open=theme==='green'?.22:theme==='home'?.105:0;
    // Scatter centres into residential lots without claiming historical names.
    const cluster=cols>=3&&rows>=2&&(
      (onStreet&&[184,-902,684].includes(x))||
      (opposite&&[-362,902].includes(x))||
      (z===-592&&[684,-902].includes(x))||
      (z===-766&&[362,-548].includes(x))||
      (z===733&&[-684,184].includes(x)));
    // Slight irregularity between courts breaks long lines of identical eaves.
    for(let i=0;i<cols;i++){
      for(let j=0;j<rows;j++){
        const a=x+9+(i+.5)*dx,b=z+9+(j+.5)*dz;
        if(cluster&&(j===i%2&&i<3)){
          // Low three-sided court around each high bay.
          watchTower(a,b-3,Math.min(dx,dz)-5,i===1);
          for(const s of sides){
            house(a+s*dx*.387,b,dz*.72,dx*.173,7.8,tile,.71,turn);
            put('willow',a+s*dx*.244,0,b+dz*.336,8.27,9,8.09,0x456144,0,a);
          }
          house(a,b+dz*.373,dx*.433,7.6,5.8,jade,.87);
        }else if(open&&rand()<open){
          // An orchard or a single garden hall breaks up long rows of eaves.
          const margin=Math.min(dx,dz)*.34;
          copse(rand,a-margin,b-margin,a+margin,b+margin,8,14,trees);
          if(rand()<.72)house(a,b,dx*.54,dz*.35,10+rand()*7,jade,.78);
        }else{
          compound(rand,a,b,dx*(.91+rand()*.08),dz*(.86+rand()*.1),
            i+j*cols===landmark?'tower':theme);
        }
      }
    }
    if(d<54||w<60)return;
    const L=(w-13)/2;
    for(const s of sides){
      const u=(x+X)/2+s*(L+13)*.5;
      level(u,0,Z-8.5,L,2.51,1.36,onStreet?0x92352a:slate,onStreet?work.plaster:stone);
      if(onStreet){
        level(u,0,Z-8.5,L,.58,1.6,slate,stone);
        level(u,2.28,Z-8.5,L,.24,1.82,timber,wood);
        const count=Math.ceil(L/10);
        for(let i=0;i<count;i++)
          level(u+L*((i+.5)/count-.5),.58,Z-8.5,.47,1.75,1.61,wine,wood);
      }
      level(u,2.5,Z-8.5,L+.26,.47,1.89,roofTint(theme),wood);
      box((x+X)/2+s*6.23,2.81,Z-8.5,.95,5.62,.95,red,wood);
      box((x+X)/2+s*5.17,3.87,Z-7.72,1.05,1.39,1.06,light,5);
    }
    box((x+X)/2,5.24,Z-8.5,14.6,1.31,2.96,wine,wood);
    put('tile',(x+X)/2,5.85,Z-8.5,18.6,2.86,6.21,roofTint(theme),3);
  }
  function roofTint(theme){return theme==='trade'?jade:tile}

  // Preserve the palace terraces and original street facades in the middle.
  // Reserve the two markets, imperial lake, monastery and gardens as whole lots.
  for(const s of sides){
    const fill=(i,z,Z,theme)=>{
      const a=columns[i],b=columns[i+1];
      block(s*a,z,s*(s===1&&b===1082&&z>=-121?1064:b),Z,theme);
    };
    for(let i=0;i<columns.length-1;i++){
      const x=columns[i];
      for(let j=1;j<northRows.length;j++){
        if(i===0||i===1&&(j===2||s<0&&j===1)||s===1&&i===4&&j===2)continue;
        fill(i,northRows[j-1],northRows[j],j===1||i===1?'green':'home');
      }
      if(x>=548){
        fill(i,-592,-382,x===548?'green':'home');
        fill(i,-382,-268);
        fill(i,-268,-211,'store');
        if(x<684||x>=1082){
          if(s===-1&&x===1082)block(-1189,-153,-1082,-85,'store');
          else fill(i,-155,-85,'store');
          if(s!==-1||x!==1082)fill(i,-85,79,'trade');
        }
        fill(i,79,231,x===548?'trade':'home');
      }
      for(let j=1;j<southRows.length;j++){
        const z=southRows[j-1],Z=southRows[j];
        if(s===1&&(i===4||i===5)&&z>=733)continue;
        if(s===-1&&i===0&&z===231||s===-1&&i===4&&z===575)continue;
        const theme=z===boulevard||z===231&&i<3?'trade':i===5||z>733&&i===2?'green':'home';
        if(i===0)block(s*43,z,s*184,z===866?978:Z,theme);
        else fill(i,z,Z,theme);
      }
    }
  }
  // Former market blocks, former gardens, and the court north of the workshops.
  block(-531,-85,-362,79,'trade');
  block(-362,-85,-147,79,'trade');
  block(-362,-121,-147,-85,'store');
  block(158,79,349,231,'trade');
  block(381,79,531,231);
  block(362,-573,531,-382,'green');
  southAvenue();
  riverTrade();
  gardens();
  pagodas();


  function southAvenue(){
    const rand=random(781932);
    // Set the long southern approach to a quieter rhythm. Between its
    // cross streets the drum towers always come in pairs, with an open axis.
    function drumCourt(s,z,tall){
      const {centre,foot,head,width,rise}=drumBay,x=centre*s;
      // Recess both stairs within the masonry. Keep the street parallel
      // to the lamp runs and the lane behind the drums level throughout.
      for(const [y,h,w,d,c] of [[0,3.45,25,27,slate],[3.41,.59,26,28,rock]]){
        level(x,y,z,head*2,h,width,c,stone);
        for(const q of sides)level(x,y,z+q*(d+width)*.25,w,h,(d-width)*.5,c,stone);
      }
      for(const q of sides){
        work.bankStair(x+q*foot,z,x+q*head,z,0,rise,width,20);
        for(const v of sides){
          const len=14-width*.5,Z=z+v*(14-len*.5);
          box(x+q*12.55,4.91,Z,.137,.19,len,wine,wood);
          box(x+q*12.55,4.53,Z,.095,.127,len,timber,wood);
          for(let j=0;j<=4;j++)level(x+q*12.55,rise,z+v*(width*.5+j*2.696),.224,1.18,.224,red,wood);
        }
        for(const [y,w,h,c,k] of [[4.49,.12,.137,timber,wood],[4.95,.18,.22,wine,wood],[5.063,.143,.036,gold,brass]])
          box(x,y,z+q*13.58,25.16,h,w,c,k);
        for(let i=-3;i<=3;i++)level(x+i*3.139,rise,z+q*13.58,.281,1.25,.281,red,wood);
      }
      for(const u of [-9,0,9])for(const v of [-10,10]){
        level(x+u,3.98,z+v,1.44,13.4,1.47,red,wood);
        level(x+u,rise,z+v,1.839,.347,1.858,slate,stone);
        level(x+u,4.342,z+v,1.598,.293,1.634,0x956343,brass);
        box(x+u,14.35,z+v,2.6,1.58,2.65,timber,wood);
        box(x+u,13.66,z+v,2.472,.166,2.765,gold,brass);
      }
      for(const q of sides){
        // Use the same painted hide as the bridge drums. The inside
        // faces are visible when walking through the centre of the bay.
        const Z=z+q*4.16;
        const shell=(v,r,t,c,k)=>put('shaft',x,10.23,Z+v,r*2,t,r*2,c,k,0,0,turn);
        shell(0,5.12,5.19,0x631f29,wood);
        shell(0,5.16,.418,0x342335,brass);
        for(const u of sides){
          const face=Z+u*2.68;
          shell(2.42*u,5.16,.188,0xad6d3e,brass);
          shell(2.588*u,5.073,.157,timber,wood);
          put('hide',x,10.23,face,9.271,9.271,1,0xffffff,avenuePaint.hide,u<0?Math.PI:0);
          beam(x+u*5,4,Z,x+u*2.1,8,Z,1.11,timber,wood);
          box(x+u*4.71,4.34,Z,1.59,.681,2.54,slate,stone);
          box(x+u*4.71,4.706,Z,1.52,.115,2.46,0xae754a,brass);
        }
        box(x,15.32,z+q*10,24.82,1.04,2.53,wine,wood);
        box(x+q*9,15.323,z,1.97,.804,24.18,timber,wood);
        lamp(x-s*11,4,z+q*11,6.8);
      }
      work.near(x,z,d=>{
        for(const q of sides){
          const Z=z+q*4.16;
          for(const u of sides){
            const face=Z+u*2.682;
            for(let i=0;i<48;i++){
              const a=turn*i/12,c=Math.cos(a),b=Math.sin(a);
              d.put('facet',x+4.83*c,10.23+4.83*b,face,.202,.202,.18,gold,brass,0,a);
              if(!(i%2))d.beam(x+5.122*c,10.23+5.122*b,Z+u*.214,
                x+5.122*c,10.23+5.122*b,Z+u*2.34,.053,0x9b6046,brass);
            }
          }
          for(const u of [-9,0,9]){
            const X=x+u,V=z+q*10;
            for(const [y,w,h,c,k] of [[4.689,1.563,.131,timber,wood],[4.933,1.529,.094,gold,brass],
              [13.31,1.59,.37,timber,wood],[13.548,1.84,.106,gold,brass],[14.7,3.06,.24,red,wood]])
              d.box(X,y,V,w,h,w+.035,c,k);
            for(const v of sides)d.beam(X+v*.53,13.054,V,X+v*3.386,14.974,V,.364,timber,wood);
          }
          for(const u of sides){
            d.box(x+u*4.47,15.116,z+q*10.18,5.648,.14,2.568,0xb37743,brass);
            d.box(x+u*4.47,4.009,z+q*12.934,7.616,.021,.203,slate,stone);
            d.box(x+u*4.47,4.017,z+q*12.934,7.616,.015,.078,0xb37b48,brass);
          }
        }
      });
      level(x,15.74,z,25,1.3,26,wine,wood);
      level(x,16.92,z,25.43,.27,26.39,gold,brass);
      put('tile',x,17.08,z,31.6,4.61,29.6,jade,3);
      building(x,19.61,z,19,16,tall?3:1,0,tile,red,light,5.2);
      for(const q of sides){
        const X=x-14*s,Z=z+q*14;
        level(X,0,Z,.71,22,.73,gold,brass);
        box(X,15.4,Z,.19,10.03,3.33,0xad3323,wood);
        put('ember',X,22,Z,1.59,3.41,1.59,light,1);
        halo(X,22,Z,11,0xea692a);
      }
    }
    for(const s of sides){
      for(const {a,b,i,z:centre,drums} of avenueBays(s,southRows)){
        if(drums){
          drumCourt(s,centre,i===3||i===5);
          for(const q of sides){
            const from=q===1?centre+19:a+12,to=q===1?b-12:centre-19;
            const n=Math.round((to-from)/15);
            for(let j=0;j<n;j++){
              const dz=(to-from)/n,z=from+(j+.5)*dz;
              const h=8.4+rand()*7.1;
              house(s*(31+rand()*2),z,dz*.98,19,h,i%2?jade:tile,1.31,turn);
              for(const k of sides){
                const X=s*21,Z=z+dz*.351*k;
                level(X,0,Z,.56,4.74,.56,red,wood);
                box(X-s*.83,3.4,Z,.83,1.57,.83,amber,5);
              }
              put('tile',s*21,4.55,z,dz+.19,1.45,6.98,tile,3,turn);
              if(j%2===0)grove(rand,s*16.5,z,7+rand()*3,i===3?0x995540:0x364b42);
            }
          }
        }
        const l=b-a-24;
        // Sink the two continuous kerbs below step height and interrupt
        // them opposite each flight. Lamps retain their own raised bases.
        const gap=drumBay.width*.5+.39,run=l*.5-gap;
        for(const X of [s*8.4,s*13.27])for(const q of sides){
          const Z=centre+q*(gap+run*.5);
          level(X,0,Z,.66,.144,run,rock,stone);
          level(X,.144,Z,.55,.042,run,gold,brass);
        }
        function wayLamp(x,z,h,c){
          if(Math.abs(z-centre)<gap+.49)return;
          level(x,.18,z,.805,.36,.805,slate,stone);
          lamp(x,.54,z,h,c);
        }
        for(let z=a+12;z<=b-11;z+=9){
          wayLamp(8.41*s,z,3.54);
          if(z+4.5<b-10)wayLamp(s*13.25,z+4.5,4.48,i%2?0xfd9945:light);
        }
        for(const f of sides){
          const z=centre+f*l*.5;
          level(s*11,.02,z,1.55,8.6,1.57,red,wood);
          for(const y of [1.2,5,7.8])level(s*11,y,z,1.87,.33,1.88,gold,brass);
          put('tile',s*11,8.47,z,4.6,1.79,4.61,tile,3);
          level(s*11,5.42,z,1.75,2.26,1.76,amber,2);
          halo(s*11,6.54,z,9,0xe88127);
        }
      }
      // Low customs buildings on either side of the threshold.
      for(const X of [61,117,151]){
        const x=s*X;
        building(x,0,995,27,17,2,0,tile,wine,amber);
        lamp(x,0,1006,4.02);
      }
    }
    for(let j=0;j<265;j++){
      const x=(rand()-.5)*136,z=256+rand()*722,y=13+rand()**2*63;
      if(Math.abs(x)<9)continue;
      put('box',x,y,z,.61,1.31,.61,j%3?0xff8842:light,5);
      if(j%3===0)halo(x,y,z,5.23,0xe46619);
    }
  }


  function riverTrade(){
    const rand=random(13018);
    // Low-deck cargo boats between rows of river granaries. One channel
    // stays open between the piers and under the outer arched approaches.
    for(const s of sides)for(const [a,b] of [[548,684],[684,902],[902,1082],[1082,1189]]){
      for(const k of [-1,1]){
        const z=k===-1?-211:-164;
        const X=s*(a+(b-a)*(k===-1?.31:.67));
        deck(X,z,X,z-k*13,6.3,1.23,wine,false);
        for(const j of sides){
          const x=X+j*7;
          level(x,0,z-k*8,5.43,1.09,16.1,timber,wood);
          level(x,1.09,z-k*7,4.67,1.3,11.8,0x8b573c,wood);
          put('tile',x,2.4,z-k*7,12,1.49,5.98,j===1?jade:tile,3,turn);
          level(x,1.14,z-k*15,.73,1.33,.73,amber,5);
        }
      }
      for(const v of [a+19,b-19]){
        lamp(s*v,0,-214,5.42);
        lamp(s*v,0,-161,5.42);
      }
    }
    block(-1082,-157,-902,-121,'store');
    block(-902,-157,-684,-121,'store');
    // Western freight terminus: an open unloading court with high sheds.
    for(const X of [-1170,-1100]){
      house(X,-41,49,19,14,tile,.72,turn);
      house(X,33,61,19,12,jade,.81,turn);
      for(let i=0;i<4;i++)level(X+10,0,24+i*7,6,3+rand()*3,5.9,0x94603a,wood);
    }
    for(const z of [-11,23,57])house(-1133,z,24,15,9,tile,.84);
    // Inland commercial court, based on the relative location of Tang's
    // eastern market. Its central lantern pavilion is an original design.
    for(const [a,b] of [[684,902],[902,1064]]){
      block(a,-154,b,-85,'store');
      if(a===902)block(a,-85,b,79,'trade');
    }
    const {x,z}=lanternMarket;
    const linen=[0xc58542,0x993123,0x793248,0x217571];
    for(const s of sides){
      for(const d of [87,62]){
        const X=x+d*s;
        for(let i=0;i<7;i++){
          const Z=-65+i*21;
          house(X,Z,19,17,9+rand()*11,pick(rand,roofs),1.41,turn);
          marketAwning(work,X,Z,s,pick(rand,linen));
        }
      }
      for(const q of sides)building(x+s*36,0,z+q*41,21,17,2,0,jade,red,amber);
      for(let i=0;i<11;i++){
        if(i===5&&s===1)continue;
        const X=x+8*(i-5),Z=z+56*s;
        level(X,0,Z,6.81,3.24,5.29,wine,wood);
        level(X,2.41,Z,6.93,1.29,5.47,amber,2);
        put('tile',X,3.7,Z,7.76,2.01,7.54,linen[i%4],3);
      }
    }
    buildMarketCourt(work);
  }


  function gardens(){
    const rand=random(812029);
    // A narrow walk through the lake keeps the north gate connected to
    // all three east-west avenues. No trees or pavilions occupy that walk.
    for(const s of sides){
      const w=s*94;
      for(const {z,front:a} of gardenHalls){
        gardenCourt(work,w,z,a);
        building(w,3.51,z-a*29,65,29,z===-677?3:2,0,jade,red,light,7.13);
        building(w,3.51,z+a*35,41,20,1,0,tile,wine,amber,5.28);
        for(const u of sides){
          for(const v of sides){
            building(w+u*56,3.51,z+v*48,19,15,2,0,tile,red,light);
            copse(rand,w+u*67,z+v*20,w+u*77,z+v*61,9,12);
          }
          lamp(w+u*15,3.5,z+a*12,5.59);
        }
      }
      for(const island of northIslets)if(Math.sign(island.x)===s)
        gardenIslet(work,island,rand,trees);
      for(const u of s<0?[31]:[31,211])for(let j=0;j<7;j++){
        const X=(u+20*j)*s;
        let z=-908+rand()*16;
        // Keep the irregular foot of the ridge behind the outer rail.
        for(const island of northIslets){
          const gap=(island.r+20.62)**2-(island.x-X)**2;
          if(gap>0)z=Math.min(z,island.z-Math.sqrt(gap));
        }
        const height=12+36*rand(),angle=rand();
        crag(X,z,25,height,26,angle,0x384655);
        crag(X+4,z+2,14,height*.78,16,angle+.83,0x414a5a);
        crag(X-6,z+6,11,height*.374,12,angle-.471,0x414c55);
        crag(X,z+14.2,6.5,2.8,6.86,angle+.54,0x324746);
        grove(rand,X,z+14.2,9+rand()*6,0x2d5248,2.44);
      }
      for(const z of [-1081,-953,-750,-611])
        for(let x=24;x<171;x+=15)lamp(s*(x===99?102:x),0,z,4.27);
    }
    buildFlowerLake(work,rand);
  }
  function pagodas(){
    const rand=random(31571);
    // Two distant silhouettes divide the otherwise low roofscape. Both
    // names in the atlas describe the view, without claiming a canon site.
    for(const {x,z,floors:h} of pagodaCourts){
      buildPagodaCourt(work,x,z,h);
      for(const s of sides){
        for(const v of sides){
          building(x+s*77,0,z+v*51,38,22,2,0,tile,wine,light,5.53);
          copse(rand,x+s*44,z+v*12,x+s*89,z+v*37,31,15,trees.slice(0,4));
        }
      }
      let y=3.82;
      for(let i=0;i<h;i++){
        const w=47-3.61*i;
        level(x,y,z,w*.67,6.5,w*.67,0x682626,wood);
        level(x,y+1.1,z,w*.68,3.56,w*.68,i%3?amber:light,2);
        level(x,y+5.39,z,w*.85,.59,w*.85,timber,wood);
        level(x,y+5.83,z,w*.855,.102,w*.855,gold,brass);
        put('tile',x,y+6,z,w,i===h-1?8.66:5.52,w,i%2?tile:jade,3);
        for(const s of sides)for(const v of sides){
          level(x+s*w*.325,y,z+v*w*.325,.93,6,.93,wine,wood);
          const u=x+s*w*.481,r=z+v*w*.481;
          box(u,y+6.59,r,1.37,2.22,1.33,light,5);
          for(const t of sides)box(u,y+6.59+t*1.099,r,1.53,.157,1.51,wine,wood);
        }
        y+=8.47;
      }
      disc(x,y+10,z,.76,19,gold,brass);
      for(let i=0;i<6;i++)disc(x,y+7+i*1.7,z,4.63-i*.57,.61,i%2?gold:light);
      put('ember',x,y+21,z,3.68,8.91,3.68,light,1);
      halo(x,y+21,z,27,0xffab52);
    }
  }
}
