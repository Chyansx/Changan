// A single mesh includes the twisting bole, forks and hanging sprays.
// The two index ranges keep the canopy outline in the high city view.
function streetTree(T,weeping){
  const rand=cityRandom(52396),{cos,sin,PI}=Math;
  const pos=[],uv=[],near=[],far=[];
  function point(x,y,z,u,v){
    pos.push(x,y,z);uv.push(u,v);
  }
  function connect(index,prev,next,cols,stride=1){
    for(let i=0;i<cols;i+=stride){
      const a=prev+i,b=next+i;
      index.push(a,b,b+stride,a,b+stride,a+stride);
    }
  }
  function limb(path,cols,main){
    const first=pos.length/3;
    for(let i=0;i<path.length;i++){
      const [x,y,z,r]=path[i],row=pos.length/3;
      for(let k=0;k<=cols;k++){
        const a=k*2*PI/cols;
        point(x+r*cos(a),y,z+r*sin(a),k/cols,-1-y);
      }
      if(i)connect(near,row-cols-1,row,cols);
      if(i===path.length-1&&main)connect(far,first,row,cols,2);
    }
  }
  limb([[0,0,0,.049],[-.015,.08,.002,.035],[.009,.28,-.012,.027],
    [-.008,.43,0,.024],[.021,.594,.034,.019],[.014,.88,-.023,.006]],8,true);
  for(let i=0;i<7;i++){
    const a=i*2.4,x=cos(a),z=sin(a),y=.37+rand()*.12;
    limb([[0,y,0,.018],[x*.118,y+.133,z*.118,.015],
      [x*.208,.688+rand()*.071,z*.208,.009],[x*.35,.752,z*.35,.003]],5,false);
  }
  // Only the bole and forks are solid. The following ribbons contain
  // large transparent areas around the hanging sprigs.
  const surfaceCount=near.length;
  if(!weeping){
    // Overlapping scalloped crowns in the courtyards. Skip the finer
    // branching underskirts beyond the neighbouring block.
    for(let i=0;i<8;i++){
      const a=i*2.4,r=i===7?.043:.271;
      const x=r*cos(a),z=r*sin(a),R=.194+rand()*.106;
      const y=i===7?.971:.708+rand()*.187;
      const top=pos.length/3;
      point(x,y,z,.5,2);
      for(let j=0;j<2;j++){
        for(let k=0;k<=8;k++){
          const angle=k*PI*.25,w=R*(j===1?1:.726);
          const h=y-(j===1?.283:.054)+sin(angle*3+a)*.027;
          point(x+w*cos(angle),h,z+w*sin(angle),k/8,j===1?3:2.317);
          if(k===0)continue;
          const l=top+9*j+k;
          if(j===0)near.push(top,l+1,l);
          if(j===1&&k%2===0&&i%3!==0)far.push(top,l+1,l-1);
        }
      }
      connect(near,top+1,top+10,8);
    }
  }else for(let i=0;i<18;i++){
    const a=i*2.4,c=cos(a),s=sin(a),outer=i<11;
    const R=(outer?.394:.231)*(.86+rand()*.26);
    const crown=(outer?.77:.948)+rand()*.076;
    const end=(outer?.093:.327)+rand()*.226;
    const bend=(rand()-.5)*.186;
    const path=[[.015,crown-.124,.11,0],[.43,crown,.137,.14],[.82,crown-.038,.169,.29],
      [1,crown-.18,.178,.48],[1.04,(crown+end)*.5,.163,.68],[.94,end,.16,1]];
    const start=pos.length/3;
    for(const [r,h,w,t] of path){
      for(const k of [-1,0,1]){
        const l=r*R-w*.25*k*k*t,u=k*w+bend*t*t;
        point(l*c-u*s,h-.041*k*k+.032*k*t,l*s+u*c,k*.5+.5,t);
      }
    }
    for(let j=1;j<path.length;j++)connect(near,start+3*j-3,start+3*j,2);
    if(outer)for(const [j,k] of [[0,2],[2,5]])connect(far,start+3*j,start+3*k,2,2);
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  shape.setIndex(near);shape.computeVertexNormals();
  shape.userData.surfaceCount=surfaceCount;
  shape.userData.distant=far;
  return shape;
}

// Leaf silhouettes and the fine hanging stems share a small texture. The
// green channel holds the value of each individual overlapping leaf.
function streetFoliage(T,skin,noise){
  const canvas=document.createElement('canvas'),rand=cityRandom(52718);
  canvas.width=384;canvas.height=640;
  const ctx=canvas.getContext('2d');
  const {sin}=Math;
  for(let j=0;j<72;j++){
    const x=34+rand()*316;
    const a=rand()*6.28,dy=56+rand()*107;
    const length=(.51+.47*rand()**1.5)*610*(1-.31*((x-192)/184)**4);
    const stem=t=>x+sin(a+t*5.3)*10+sin(t*11)*3;
    ctx.strokeStyle='#5f6836';ctx.lineWidth=1.45;ctx.beginPath();
    for(let y=0;y<length;y+=6)ctx.lineTo(stem(y/dy),y);
    ctx.stroke();
    for(let y=0;y<length;y+=4+rand()*5){
      const k=rand()<.5?-1:1,h=8+rand()*23,w=1.2+rand()*3.4;
      const u=stem(y/dy),v=k*(3+rand()*12),light=Math.round(78+rand()*173);
      ctx.fillStyle='rgb(82,'+light+',57)';ctx.beginPath();ctx.moveTo(u,y);
      ctx.quadraticCurveTo(u+v*.64-w,y+h*.38,u+v,y+h);
      ctx.quadraticCurveTo(u+v*.64+w,y+h*.34,u,y);ctx.fill();
    }
  }
  const sprig=new T.CanvasTexture(canvas);
  sprig.flipY=false;
  return {sprig,material:new T.ShaderMaterial({
    side:T.DoubleSide,vertexShader:skin.vertexShader,
    uniforms:{grain:skin.uniforms.grain,sprig:{value:sprig}},
    fragmentShader:noise+`
      varying vec3 world,n,paint;
      varying vec2 st;
      uniform sampler2D sprig;
      void main(){
        float r=distance(cameraPosition,world),depth=cityDistance(r);
        vec3 N=normalize(n);
        vec4 leaf=texture2D(sprig,st.y>1.?vec2(st.x,st.y-2.):st);
        float sun=dot(N,normalize(vec3(-.27,.87,.62)));
        vec3 c;
        if(st.y<0.){
          float bark=noise(vec2(st.x*74.,world.y*.79));
          c=vec3(.186,.116,.12)*(.62+.41*sun+.52*bark);
        }else{
          if(leaf.a<mix(.45,.292,smoothstep(10.,105.,r)))discard;
          float v=.374+.96*leaf.g;
          float t=st.y>1.?st.y-2.:st.y;
          float rim=pow(1.-abs(dot(N,normalize(world-cameraPosition))),3.);
          c=paint*v*(.526+.474*abs(sun)+.138*rim)*(.74+.23*noise(world.xz*.93));
          c+=vec3(.069,.101,.184)*(1.-t)*(.46+.48*sun);
          c+=vec3(.283,.129,.024)*t*t*v;
        }
        float haze=max(1.-exp(-max(0.,depth-14.)*.00077),smoothstep(620.,990.,depth));
        gl_FragColor=vec4(mix(c,vec3(.35,.35,.48),haze),1.);
      }`
  })};
}

// The straight willow rows, high square lookouts, and tiered light racks were
// observed in Fragments of the Moon. The street and its gates are our own.
function buildBoulevards(work){
  const {plan,put,box,beam,level,lamp,halo,building,sides,random,wood,brass,stone,
    jade,red,slate,rock,wine,ink,gold,amber,light,tile}=work;
  const {columns,boulevard:z}=plan,turn=Math.PI*.5,rand=random(768628);
  const tints=[0x50753f,0x426341,0x3d704b,0x607744,0x446546,0x3c5d45];
  function plant(x,Z,h,spread=12.7){
    const w=Math.min(spread,h*(.81+rand()*.18));
    const tint=tints[Math.floor(rand()*tints.length)],angle=6.28*rand();
    if(Z===-773.39&&Math.abs(x+268)<17)return;
    put('willow',x,0,Z,w,h,w*.93,tint,0,angle);
  }
  // The rack is tall and narrow with separate lantern drops. Use a warm
  // central halo per side instead of blending dozens of overlapping sprites.
  function lanternRack(x,Z){
    level(x,0,Z,1.16,.72,1.15,slate,stone);
    level(x,.72,Z,.48,11.57,.48,red,wood);
    for(const y of [.72,2.1,4.63,10.89,11.97])level(x,y,Z,.62,.14,.62,gold,brass);
    for(let j=0;j<5;j++){
      const count=j===4?1:j===0?2:3;
      const y=6.31+j*1.37;
      box(x,y,Z,.26,.19,count*2.06+1.18,red,wood);
      for(const s of sides){
        const v=Z+s*(count+.27);
        beam(x,y,v,x,y+.21,v+s*.47,.16,gold,brass);
        for(let i=0;i<count;i++){
          const u=Z+s*(.84+i);
          put('pole',x,y-.71,u,.63,.923,.63,j===2?amber:light,5);
          box(x,y-.71,u,.099,1.33,.09,wine,wood);
        }
      }
    }
    halo(x,8.36,Z,12.1,0xff8a27);
  }
  function streetGate(x){
    for(const s of sides){
      const Z=z+s*10.27;
      level(x,0,Z,9.73,1.73,6.39,slate,stone);
      level(x,1.73,Z,9.96,.37,6.58,rock,stone);
      level(x,2.1,Z,9.11,8.48,5.94,red,wood);
      for(const f of sides){
        for(const v of [-3.02,3.02]){
          const X=x+4.52*f,V=Z+s*v;
          level(X,1.94,V,1.08,8.78,1.08,wine,wood);
          for(const h of [2.07,8.55,10])level(X,h,V,1.22,.26,1.24,gold,brass);
        }
        const X=x+f*4.83;
        box(X,5.86,Z,.28,4.16,3.16,wine,wood);
        box(X+f*.134,5.86,Z,.31,2.94,1.78,light,2);
        box(X,7.86,Z,1.27,.29,3.79,ink,wood);
        level(X+f*.675,7.48,Z,.24,.2,3.68,gold,brass);
        lamp(X+f*1.43,0,Z+1.24*s,4.26);
        const q=z+s*6.97;
        beam(X,7.1,q,X,10,q-s*2.57,.57,red,wood);
        beam(X,8.93,q,X,10,q-s*3.1,.326,gold,brass);
      }
      for(let i=0;i<4;i++)
        level(x,10+i*.38,Z,10.7+i*.71,.38,6.92+i*.61,i===2?gold:wine,i===2?brass:wood);
    }
    level(x,9.94,z,9.74,2.26,16.1,red,wood);
    level(x,12.12,z,12.24,.84,29.12,wine,wood);
    level(x,12.93,z,12.64,.28,29.42,gold,brass);
    put('tile',x,13.2,z,33,4.1,15.04,jade,3,turn);
    building(x,15.11,z,23.15,9.62,2,turn,tile,red,amber,4.71);
    for(const f of sides){
      const X=x+f*5.07;
      for(const y of [10.09,11.84])box(X,y,z,.39,.23,25.36,gold,brass);
      for(let j=-5;j<=5;j++)box(X,10.98,z+j*1.19,.46,1.83,.37,wine,wood);
      box(X+f*.26,11.1,z,.28,2.24,5.27,ink,wood);
      for(const y of [10.12,12.07])box(X+f*.41,y,z,.12,.11,5.21,gold,brass);
      for(let j=-1;j<=1;j++)box(X+f*.45,11.1,z+j*1.49,.18,.83,.83,gold,brass,0,0,Math.PI*.25);
      for(const s of sides){
        const Z=z+s*5.61;
        put('pole',X,8.89,Z,1.37,1.86,1.37,amber,5);
        for(const y of [7.93,9.83])box(X,y,Z,.89,.21,.89,gold,brass);
        box(X,7.46,Z,.12,.89,.12,red,wood);
        halo(X,8.74,Z,7.6,0xf7862e);
      }
    }
  }

  // Preserve access to every side street. Rows resume beyond the bridge,
  // stay clear of the imperial avenue and the steps to Xuandu Temple.
  for(const s of sides){
    for(let i=0;i<columns.length-1;i++){
      const a=Math.max(45,columns[i]),b=s===1&&i===5?1051:columns[i+1];
      const gate=i===2||i===5;
      const centre=(a+b)*.5;
      if(gate)streetGate(s*centre);
      for(const f of sides){
        if(!i&&s===-1&&f===-1)continue;
        const Z=z+f*9;
        const from=a+11,to=b-11,n=Math.round((to-from)/11.2);
        // Continuous kerb under the trees, with light seeping into the
        // pavement from stone lanterns between the trunks.
        level(s*centre,0,z+f*11.68,to-from,.23,6.8,slate,stone);
        level(s*centre,.228,z+f*8.35,to-from,.085,.29,rock,stone);
        for(let j=0;j<n;j++){
          const u=from+(j+.5)*(to-from)/n;
          if(gate&&Math.abs(u-centre)<13)continue;
          const x=s*u;
          if(i>=1&&j===(f===1?n-1:0)){
            lanternRack(x,Z);
            continue;
          }
          plant(x+(rand()-.5)*1.8,Z+f*1.21,8.42+rand()*4.38);
          if(j%2===0)lamp(x+s*4.3,.24,Z,2.44);
        }
        if(f===1){
          // Sheltered market stands, opened at both ends toward the trees.
          for(const d of [-1,1]){
            const x=s*(centre+d*(to-from)*.297);
            level(x,.23,z+14.82,19.48,1.31,3.49,wine,wood);
            for(const j of [-1,0,1]){
              level(x+j*9.25,.23,z+13.71,.37,4.56,.37,red,wood);
              box(x+j*9.06,3.44,z+12.91,.73,1.19,.73,light,5);
            }
            box(x,4.54,z+14.82,19.49,.53,4.39,wine,wood);
            put('tile',x,4.8,z+14.82,21.84,2.26,6.92,i%2?jade:tile,3);
          }
        }
      }
    }
    // The northern embankment has lower trees so that the islands and
    // halls still show above them. Leave its cross streets and decks open.
    for(let i=0;i<3;i++){
      const a=columns[i],b=columns[i+1];
      for(let x=a+17;x<b-14;x+=13){
        if(![76,143,220,305].some(u=>Math.abs(x-u)<9))
          plant(x*s,-773.39,7.33+rand()*3.74,7.13);
        if(i<2)plant((Math.abs(x-94)<6?101:x)*s,-758.37,8.16+rand()*3.36,7.13);
      }
    }
    // Narrow side lanes lead to the market and to the landing docks.
    for(const x of [548,684,902]){
      for(let k=1;k<plan.southRows.length;k++){
        const a=plan.southRows[k-1],b=plan.southRows[k];
        if((s<0&&a===575||s>0&&a>=733)&&x>=684)continue;
        const f=k%2?1:-1;
        for(let Z=a+29;Z<b-19;Z+=16)plant(s*x+f*6.8,Z,7.4+rand()*3.23,6.52);
      }
    }
  }
}
