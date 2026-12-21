// The western stair climbs a full storey and a half. The two landings over
// water are on different contours, with their own walking profiles.
function xuanduStairs(work){
  const {put,box,turned,roundBeam,sides,mat}=work;
  const {sin,cos,PI,hypot,atan2}=Math,p=xuanduPaint;
  const {ascent:a,crossing:b,weir:g}=xuanduPlan;
  const f=mat.ashlar,pale=0xaa9f8c,grey=0x888475,grain=[0x98917f,0xa79c89,0x9a9488,0x948875];
  const rand=xuanduRandom(958172);
  const beam=(...args)=>put('rail',...args);
  turned('xtRailPost',[[.136,0],[.182,.027],[.176,.141],[.128,.172],[.1,.247],[.087,.693],
    [.123,.727],[.119,.869],[.176,.894],[.176,.927],[.117,.972],[.002,.977]],8);
  // The head is a fluted lotus bud sitting in a second ring of sepals.
  // Use one closed profile so the grooves carry into the stone and metal.
  const bud=[[.004,0],[.082,.006],[.092,.029],[.074,.042],[.1,.078],
    [.106,.113],[.088,.149],[.065,.183],[.046,.204],[.031,.229],[.003,.251]];
  const divisions=24;
  turned('xtRailSeed',bud,divisions);
  const seed=work.geo.xtRailSeed,point=seed.attributes.position;
  for(let i=0;i<point.count;i++){
    const theta=Math.floor(i/bud.length)*2*PI/divisions;
    const row=i%bud.length,[r,y]=bud[row],petal=row>=4&&row<10;
    const lobe=cos(theta*6+(row<7?0:PI));
    const radius=petal?r*(.92+.137*lobe):r;
    point.setXYZ(i,radius*sin(theta),y+(petal?.014*lobe:0),radius*cos(theta));
  }
  seed.computeVertexNormals();
  function rail(at,n,k=1){
    let previous;
    for(let j=0;j<=n;j++){
      const pt=at(j/n),[x,y,z]=pt;
      put('xtRailPost',x,y-.023,z,k,k,k,pale,f,PI/8);
      put('xtRailSeed',x,y+.925*k,z,k,k,k,j===0||j===n?p.brass:grey,j===0||j===n?mat.bronze:f,PI/8);
      put('plate',x,y+.051*k,z,.334*k,.097*k,.334*k,grey,f);
      if(j>0){
        const [X,Y,Z]=previous,dy=y-Y,dz=z-Z,dx=x-X;
        const L=hypot(dx,dy,dz),yaw=atan2(-dz,dx),pitch=atan2(dy,hypot(dx,dz));
        for(const [offset,t,d,c]of [[.234,.082,.092,grey],[.779,.106,.143,pale],[.856,.061,.135,grey]]){
          put('rail',(X+x)/2,(y+Y)/2+k*offset,(Z+z)/2,L,t*k,d*k,c,f,yaw,pitch);
        }
        for(const w of [.242,.5,.758]){
          const U=X+dx*w,V=Y+dy*w,D=Z+dz*w;
          put('stile',U,V+.497*k,D,.09*k,.483*k,.091*k,grey,f,yaw);
          if(w===.5){
            put('plate',U,V+.477*k,D,.292*k,.292*k,.106*k,pale,f,yaw,PI/4);
            put('plate',U,V+.477*k,D,.142*k,.142*k,.118*k,p.iron,mat.bronze,yaw,PI/4);
          }
        }
      }
      previous=pt;
    }
  }
  const w=a.width,rise=xuanduSteps[0].y;
  // The lamps stand on buttresses at the ends of the flights. The wider
  // foot, bonded courses and projecting cap carry the load to the bank.
  const masonry=xuanduRandom(66285);
  const face=[0x79796d,0x808071,0x7f7a6d,0x8a8477,0x918a7c,0x858377,0x827b6e];
  const blockTone=()=>face[Math.floor(masonry()*face.length)];
  function buttress(u,y,z,d){
    const pad=(v,t,w,l,c)=>beam(u,v,z,w,t,l,c,f);
    pad(.069,.236,1.739,d+.637,0x69695f);
    pad(.209,.088,1.669,d+.538,grey);
    const courses=Math.round((y-.496)/(rise*3));
    const height=(y-.496)/courses;
    for(let i=0;i<courses;i++){
      const v=.253+height*(i+.5),shrink=.162*i/courses;
      const l=d+.434-shrink,b=1.575-shrink;
      const cut=masonry()*.266-.133;
      for(const q of sides){
        const w=i%2?b:b*.5+q*cut,depth=i%2?l*.5+q*cut:l;
        beam(u+(i%2?0:q*(b-w)/2),v,z+(i%2?q*(l-depth)/2:0),
          w-.006,height-.009,depth-.006,blockTone(),f);
      }
      if(i%5===3&&i!==courses-1)pad(v+height*.5,.087,b+.053,l+.056,0x716e61);
    }
    pad(y-.174,.157,1.534,d+.383,0x716f65);
    pad(y-.064,.101,1.477,d+.348,0x615f57);
    pad(y+.018,.062,1.568,d+.415,grey);
    pad(y+.131,.162,1.651,d+.492,pale);
    pad(y+.227,.059,1.574,d+.407,0x948c7e);
    xuanduPathLamp(work,u,y+.251,z,1.277);
  }
  for(const [i,{front,back,y,rest}]of xuanduSteps.entries()){
    const z=(front+back)*.5,d=front-back;
    box(a.x,(y-.491)/2,z,w+.024,y+.138,d,0x74766c,f);
    const blocks=rest?5:i%2?3:4;
    for(let j=0;j<blocks;j++){
      const x=a.x-w/2+(j+.5)*w/blocks;
      put('rail',x,y-.096,z,w/blocks-.008,.192,d-.002,grain[Math.floor(rand()*4)],f);
    }
    beam(a.x,y-.108,front,w-.136,.048,.038,0x716c62,f);
    for(const s of sides){
      const x=a.x+s*(w/2+.179);
      box(x,(y-.098)*.5,z,.338,y+.19,d,0x5e6057,f);
      beam(x,y+.084,z,.474,.089,d-.002,pale,f);
      if(rest)buttress(x+s*.866,y,z,d);
    }
  }
  for(const s of sides){
    const x=a.x+s*(w/2+.179);
    for(let j=0;j<a.count;j++){
      const start=xuanduSteps[a.flight*j],end=xuanduSteps[a.flight*(j+1)-1];
      const z=end.front-a.tread;
      rail(t=>[x,.144+start.y+(end.y-start.y)*t,start.front-(start.front-z)*t],3);
      if(end.rest){
        for(const [dy,r]of [[.264,.052],[.834,.077]]){
          roundBeam([x,end.y+dy+.136,z],[x,end.y+dy+.276,end.back],r,pale,f,'pole');
        }
      }
    }
    // Two risers per course, staggered headers under the nosings. Carry
    // the masonry horizontally across landings, all the way into the bank.
    const heel=xuanduSteps.at(-1).back;
    for(let i=0;i<xuanduSteps.length;i+=2){
      const cap=xuanduSteps[i],last=xuanduSteps[i+1];
      const along=(lo,hi,base,h,depth)=>beam(x+s*(.155+depth/2),base+h/2,
        (lo+hi)/2,hi-lo-.008,h-.007,depth,blockTone(),f,PI/2);
      const level=cap.y-rise+.048;
      along(cap.back,cap.front,level,rise,.058);
      let front=last.front;
      while(front>heel){
        const len=front-heel<1.606?front-heel:
          (front===last.front&&i%4?.683:1.021)+masonry()*.423;
        const back=Math.max(heel,front-len);
        along(back,front,level,2*rise,.049+.022*masonry());
        front=back;
      }
    }
    beam(x+s*.172,.031,(a.foot+heel)*.5,a.foot-heel,.157,.194,0x737464,f,PI/2);
  }
  // The lower crossing has voussoirs visible from both bends of the stream.
  const {depth:L,width:W}=b;
  function arch(u,t){
    const z=b.z+L*(t-.5);
    return [b.x+u,xuanduBridgeHeight(z),z];
  }
  for(const s of sides){
    const x=b.x+s*(W/2-.157);
    rail(t=>arch(s*(W/2-.157),t),9,1.079);
    for(let i=0;i<=20;i++){
      const t=PI*(i+.5)/21;
      const z=5.276*cos(t),height=-1.167+1.182*sin(t);
      const ang=atan2(.977*cos(t),5.276*sin(t));
      put('rail',x,height,b.z+z,.159*hypot(5.276*sin(t),1.178*cos(t)),.396,.548,
        grain[i%4],f,PI/2,ang);
    }
    for(const q of sides){
      for(let i=0;i<4;i++)beam(x,.114-i*.363,b.z+q*6.52,.641,.36,3.02,grain[i],f);
      xuanduPathLamp(work,x+s*.632,.016,b.z+q*8.243,1.52);
    }
  }
  for(let i=0;i<36;i++){
    const z=b.z+((i+.5)/36-.5)*L,y=xuanduBridgeHeight(z),angle=atan2(3.68*(z-b.z),L*L);
    const t=L/36/cos(angle);
    for(let j=0;j<4;j++){
      const x=b.x+(j-1.5)*W/4;
      put('rail',x,y-.092,z,W/4-.006,.184,t-.0036,grain[(i*3+j)%4],f,0,0,angle);
    }
    put('box',b.x,y-.287,z,W-.113,.304,t+.033,grey,f,0,0,angle);
    for(const s of sides)put('rail',b.x+s*(W/2-.139),y-.042,z,.418,.177,t,
      0x817c70,f,0,0,angle);
  }
  // A darker timber bridge crosses the head of the fall. The posts are
  // socketed into cross-ties with the rail tucked just below the finials.
  const at=t=>g.x+(t-.5)*g.depth;
  for(let j=0;j<33;j++){
    const x=at((j+.5)/33),y=xuanduWeirHeight(x),angle=atan2(-1.584*(x-g.x),g.depth**2);
    put('rail',x,y-.059,g.z,(g.depth/33-.003)/cos(angle),.118,g.width,p.teak,mat.oak,0,angle);
    for(const s of sides)put('pin',x,y,g.z+s*1.463,.041,.011,.041,p.iron,mat.bronze);
  }
  for(let j=0;j<=6;j++){
    const x=at(j/6),y=xuanduWeirHeight(x);
    beam(x,y-.248,g.z,.247,.228,g.width+.163,p.wood,mat.oak);
    for(const s of sides){
      const z=g.z+s*(g.width/2-.149);
      const pier=j%2===0;
      put('stile',x,y+(pier?-.373:.302),z,.162,pier?2.608:1.26,.173,p.wood,mat.oak);
      put('cap',x,y+.952,z,.221,.136,.219,p.brass,mat.bronze);
      for(const h of [.151,.697,.814])beam(x,y+h,z,.184,.046,.19,p.brass,mat.bronze);
      if(j){
        const U=at((j-1)/6),Y=xuanduWeirHeight(U);
        for(const [dir,r,k]of [[.221,.053,mat.oak],[.76,.071,mat.oak],[-.227,.131,mat.inkwood]])
          roundBeam([U,Y+dir,z],[x,y+dir,z],r,p.wood,k,'pole');
        for(let i=1;i<6;i++){
          const t=i/6;
          box(U+t*(x-U),Y+t*(y-Y)+.464,z,.059,.504,.071,p.wood,mat.oak);
        }
      }
    }
  }
}

function xuanduPathLamp(work,x,y,z,s=1){
  const {put,mat,turned,geo,halo}=work,p=xuanduPaint;
  if(!geo.xtWayside){
    turned('xtWayside',[[.001,0],[.363,0],[.366,.096],[.311,.107],[.317,.149],[.178,.212],
      [.149,.264],[.136,.659],[.188,.697],[.304,.743],[.314,.803],[.256,.853],[.001,.859]],8);
    turned('xtWaysideCap',[[.002,0],[.464,.016],[.483,.061],[.364,.088],[.249,.152],
      [.139,.24],[.054,.253],[.061,.3],[.093,.331],[.079,.384],[.002,.487]],8);
  }
  put('xtWayside',x,y,z,s,s,s,0x847963,mat.ashlar,.393);
  put('xtWaysideCap',x,y+1.224*s,z,s,s,s,0x62655c,mat.ashlar,.393);
  put('cap',x,y+1.038*s,z,.429*s,.386*s,.429*s,0xf6d9a7,mat.glass);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    put('pin',x+.197*s*Math.cos(a),y+1.038*s,z+.197*s*Math.sin(a),
      .032*s,.414*s,.032*s,p.iron,mat.bronze);
  }
  for(const [h,r,t,c]of [[.851,.457,.037,0x735333],[.927,.423,.013,p.iron],
    [1.166,.404,.013,p.iron],[1.225,.446,.034,0x735333]]){
    put('pole',x,y+h*s,z,r*s,t*s,r*s,c,mat.bronze);
  }
  halo(x,y+1.046*s,z,1.61*s,0xffb069);
}
