// Architecture for the city-scale districts. All parts go through the same
// spatial instance batches as the original avenue, including the reflections.
function cityRandom(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function wardWorkshop(kit){
  const {put,box,beam,halo,wood,stone,brass}=kit;
  const {PI,cos,sin}=Math, sides=[-1,1];
  const ink=0x202338,slate=0x514861,rock=0x75616b,white=0xe1bc91,
        wine=0x58202a,red=0x9a3428,timber=0x381e2b,jade=0x1b3941,
        tile=0x172939,gold=0xd69047,amber=0xffbd62,light=0xffdf9a,cyan=0x68deea;
  // Keep the district seeds independent of the palace and of one another.
  const random=cityRandom;
  // At build time only. Offset every part including beams and glow before
  // batching so that frustum bounds remain entirely in world coordinates.
  function place(id,build){
    const {origin}=kit,[x,z]=districtOffsets[id];
    origin.set(x,0,z);
    try{build()}finally{origin.set(0,0,0)}
  }
  const level=(x,y,z,w,h,d,c,m=0,a=0)=>box(x,y+h/2,z,w,h,d,c,m,a);
  const disc=(x,y,z,r,h,c,m=0)=>put('pole',x,y,z,r*2,h,r*2,c,m);
  const ring=(x,y,z,r,c,m=1,yaw=0,thick=1)=>put('hoop',x,y,z,r*2,r*2,thick,c,m,yaw);
  function lamp(x,y,z,h=3,c=amber){
    box(x,y+h*.43,z,.48,h*.86,.48,wine,wood);
    box(x,y+h*.895,z,1,1.34,1,c,5);
    box(x,y+h+.4,z,1.37,.29,1.37,ink,wood);
    halo(x,y+h,z,5.7,c===cyan?0x26b5e3:0xe87529);
  }
  // Oriented segments have local +X along the road and +Z across it.
  function span(x,z,X,Z){
    const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx);
    const at=(u,y,v=0)=>[x+(u*dx-v*dz)/L,y,z+(u*dz+v*dx)/L];
    function bar(y,w,h,c,m=0,v=0,from=0,to=L){box(...at((from+to)/2,y,v),to-from+.06,h,w,c,m,a)}
    return {L,a,at,bar};
  }
  // The same stone nosing continues under gallery doors and on the
  // open flights. On a short threshold the gallery posts form the sides.
  function stoneSteps(x,z,X,Z,lo,hi,w,n){
    const {at,L,bar}=span(x,z,X,Z),tread=L/n,dy=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const h=lo+(i+1)*dy;
      bar((lo+h-.27)*.5,w,h-lo+.09,slate,stone,0,i*tread,(i+1)*tread);
      bar(h-.053,w+.031,.106,i%4?0x917c76:0xa08d80,stone,0,i*tread,i===n-1?L:(i+1)*tread-.04);
    }
    return {at,L};
  }
  function bankStair(x,z,X,Z,lo,hi,w,n){
    const {at,L}=stoneSteps(x,z,X,Z,lo,hi,w,n);
    for(const q of sides){
      const v=q*(w*.5-.29);
      for(const [h,r,c,m] of [[.17,.28,slate,stone],[.94,.098,wine,wood],
        [1.24,.152,red,wood],[1.34,.059,gold,brass]])
        beam(...at(0,lo+h,v),...at(L,hi+h,v),r,c,m);
      const count=Math.ceil(L/3);
      for(let j=0;j<=count;j++){
        const u=L*j/count,y=lo+(hi-lo)*j/count;
        for(const [h,d,r,c,m] of [[.685,1.504,.252,wine,wood],[.234,.437,.448,rock,stone],
          [1.455,.106,.381,gold,brass],[1.571,.146,.298,jade,wood]])
          box(...at(u,y+h,v),r,d,r,c,m);
      }
    }
  }
  // Open timber stairs between raised decks. The stepped boards,
  // stringers and rails leave the passage below available at grade.
  function timberFlight(x,z,X,Z,lo,hi,w,n){
    const {L,a,at}=span(x,z,X,Z),t=L/n,r=(hi-lo)/n;
    for(let j=0;j<n;j++){
      const u=t*(j+.5),y=lo+r*(j+1);
      box(...at(u,y-.041),t+.008,.082,w,j%3?0x704031:0x633525,wood,a);
      box(...at(u-t*.5+.054,y-.091-r*.34),.082,r-.028,w-.026,wine,wood,a);
      box(...at(u-t*.5+.021,y-.027),.062,.047,w+.024,0xb78342,brass,a);
    }
    for(const q of sides){
      const v=q*(w*.5-.074);
      for(const [h,b,c,m] of [[-.206,.214,timber,wood],[.397,.076,wine,wood],[.948,.112,red,wood],[1.012,.032,gold,brass]])
        beam(...at(0,lo+h,v),...at(L,hi+h,v),b,c,m);
      const count=Math.ceil(n/4);
      for(let j=0;j<=count;j++){
        const u=L*j/count,y=lo+(hi-lo)*j/count;
        put('pole',...at(u,y+.382,v),.137,1.306,.137,red,wood);
        put('collar',...at(u,y+.906,v),.181,.112,.181,gold,brass);
        box(...at(u,y+.107,v),.192,.334,.199,jade,wood,a);
        if(j===0||j===count)put('finial',...at(u,y+1.137,v),.167,.264,.167,gold,brass);
      }
    }
  }
  // Open a rail at a junction while retaining the original pitch of
  // all the other posts. The incoming span carries the corner posts.
  function railBays(L,s,openings,draw){
    const cuts=openings.filter(([side])=>side===s).sort((a,b)=>a[1]-b[1]);
    let start=0;
    for(const [,u,width] of cuts){
      const half=width*.5-.29;
      if(start<u-half)draw(start,u-half);
      start=Math.max(start,u+half);
    }
    if(start<L)draw(start,L);
    return u=>cuts.some(([,centre,width])=>Math.abs(u-centre)<width*.5+.43);
  }
  function deck(x,z,X,Z,w,y=1.8,colour=red,lights=true,openings=[]){
    const {bar,L,at}=span(x,z,X,Z);
    bar(y-.6,w,1.2,slate,stone);
    bar(y-.12,w+.15,.25,rock,stone);
    const count=Math.ceil(L/14);
    for(const s of sides){
      const v=(w*.5-.29)*s;
      const gap=railBays(L,s,openings,(start,end)=>{
        bar(y+.16,.59,.33,ink,stone,v,start,end);
        bar(y+1.23,.32,.27,colour,wood,v,start,end);
        bar(y+1.42,.22,.12,gold,brass,v,start,end);
      });
      for(let i=0;i<=count;i++){
        const u=L*i/count;
        if(gap(u))continue;
        box(...at(u,y+.74,v),.52,1.6,.52,colour,wood);
        if(lights&&i%2===0)lamp(...at(u,y+.32,v),2.92);
      }
    }
  }
  // Overhanging eaves, recessed bays and the upper ridge are readable even
  // in the city overview. Use the detailed halls only at the major landmarks.
  function building(x,y,z,w,d,floors=1,a=0,roof=tile,body=wine,window=amber,h=4.6){
    kit.frontage?.(x,y,z,w,d,h,a,floors,roof,body,1);
    for(let i=0;i<floors;i++){
      const top=i===floors-1;
      const rise=Math.min(w,d)*(top?.265:.14);
      level(x,y,z,w*.83,h,d*.83,body,wood,a);
      level(x,y+h*.29,z,w*.836,h*.49,d*.836,window,2,a);
      level(x,y-.04,z,w*.95,.43,d*.95,timber,wood,a);
      level(x,y+h*.86,z,w*.94,h*.14,d*.95,body,wood,a);
      put('tile',x,y+h,z,w*1.07,rise,d*1.09,roof,3,a);
      if(top)box(x,y+h+rise,z,w*.65,.29,.39,gold,brass,a);
      if(w>16||h>5){
        for(const s of sides){
          for(const u of [-.4,0,.4]){
            const X=x+cos(a)*w*u+sin(a)*s*d*.423;
            const Z=z-sin(a)*w*u+cos(a)*s*d*.423;
            box(X,y+h*.48,Z,.52,h,.58,red,wood,a);
          }
        }
      }
      y+=h+rise*.68;w*=.85;d*=.85;
    }
  }
  // Rows form narrow shared yards. Window tints vary by shop, roof and height
  // by building. End points delimit lots so roof corners stay out of streets.
  function row(rand,x,z,X,Z,depth,storeys=2,roof=tile,base=0){
    const {L,a,at}=span(x,z,X,Z);
    const n=Math.max(1,Math.round(L/16)),pitch=L/n;
    for(let i=0;i<n;i++){
      const d=depth*(.77+rand()*.19);
      const [cx,cy,cz]=at((i+.5)*pitch,base,(rand()-.5)*(depth-d)*.61);
      const tint=[0xffb969,0xd98045,0xeaa362,0xb36540,0xffcf86][Math.floor(rand()*5)];
      building(cx,cy,cz,pitch*.88,d,1+Math.floor(rand()*storeys),a,roof,
        rand()>.6?0x74302a:0x413041,tint,3.88+rand()*1.62);
    }
  }
  function gallery(x,z,X,Z,y=0,w=5.8,roof=tile,openings=[],hanging=null){
    const {bar,L,at,a}=span(x,z,X,Z);
    bar(y+.28,w,.56,slate,stone);
    bar(y+4.39,w,.49,wine,wood);
    const n=Math.max(1,Math.ceil(L/20));
    for(let i=0;i<n;i++){
      put('tile',...at((i+.5)*L/n,y+4.63),L/n+.34,2.11,w*1.31,roof,3,a);
    }
    for(const s of sides){
      const v=s*w*.417;
      const gap=railBays(L,s,openings,(start,end)=>bar(y+1.49,.24,.24,red,wood,v,start,end));
      bar(y+4.08,.27,.18,gold,brass,v);
      for(let i=0;i<=n*3;i++){
        if(gap(L*i/(n*3)))continue;
        box(...at(L*i/(n*3),y+2.38,v),.44,4.13,.44,red,wood,a);
        if(i%3===1){
          const point=at(L*i/(n*3),y+3.11,v+s*.51);
          if(hanging)hanging(...point);
          else box(...point,.76,1.43,.76,amber,5);
        }
      }
    }
  }
  function grove(rand,x,z,size=8,tint=0x26484a,y=0){
    // Keep the original three clusters' random draws so that the next
    // lot in a seeded street does not shift when the trees gain branches.
    let width=0,height=0,twist=0;
    for(let i=0;i<3;i++){
      twist+=rand();width+=rand();height+=rand();
    }
    const w=size*(.77+.113*width);
    put('broadleaf',x,y,z,w,size*(1.01+.082*height),w*.94,tint,0,twist*2.094);
  }
  function copse(rand,x,z,X,Z,n,scale=10,colours=[0x243841,0x285252,0x295360]){
    for(let i=0;i<n;i++)
      grove(rand,x+rand()*(X-x),z+rand()*(Z-z),scale*(.51+rand()*.65),colours[i%colours.length]);
  }
  function crag(x,z,w,h,d,a=0,c=0x36415b,y=0){
    put('crag',x,y+h*.27,z,w,h*1.54,d,c,stone,a,.09*cos(x*.76),.084*sin(z));
  }
  return {...kit,place,level,disc,ring,lamp,span,railBays,stoneSteps,bankStair,timberFlight,deck,building,row,gallery,grove,copse,crag,random,
    sides,ink,slate,rock,white,wine,red,timber,jade,tile,gold,amber,light,cyan};
}

function buildCityPerimeter(work){
  const {plan,put,box,beam,level,building,deck,span,lamp,sides,slate,rock,stone,brass,wood,red,wine,
    timber,tile,ink,gold,amber,light,jade,random,copse}=work;
  const {edge,north,south,crossing,sideGates,crossways}=plan;
  const rand=random(31007),turn=Math.PI/2;
  function bastion(x,z,a,corner=false){
    const w=corner?23:16;
    level(x,0,z,w,17.1,w,slate,stone);
    level(x,14.3,z,w+.8,1.1,w+.8,ink,stone);
    level(x,16.74,z,w+1,.34,w+1,gold,brass);
    building(x,17,z,w+.8,w*.87,corner?2:1,a,tile,wine,amber,4.17);
  }
  function wall(x,z,X,Z){
    const {L,bar,at,a}=span(x,z,X,Z);
    bar(7,11.98,14,slate,stone);
    bar(1,13.4,2,ink,stone);
    bar(13.6,13.43,.8,timber,wood);
    for(const s of sides){
      bar(14.47,1.12,1.27,wine,wood,5.83*s);
      bar(15.13,1.4,.2,gold,brass,5.83*s);
    }
    const bays=Math.max(1,Math.round(L/68));
    for(let i=1;i<bays;i++){
      const [px,,pz]=at(i*L/bays,0);
      bastion(px,pz,a);
    }
    const posts=Math.floor(L/9);
    for(let i=0;i<posts;i++){
      const u=(i+.5)*L/posts;
      box(...at(u,14.97,5.84),1.61,2.79,1.54,red,wood,a);
      box(...at(u,16.49,5.84),1.84,.29,1.81,gold,brass,a);
      if(i%2===0)box(...at(u,17.15,5.84),1.02,1.3,1.02,light,5);
    }
  }
  function gate(x,z,a){
    for(const s of sides){
      const X=x+Math.cos(a)*12*s,Z=z-Math.sin(a)*12*s;
      level(X,0,Z,9.6,19,17.31,slate,stone,a);
      level(X,1.2,Z,10.7,1.64,18.21,ink,stone,a);
      level(X,15,Z,10.9,1,18.63,gold,brass,a);
      for(const q of sides){
        const u=7.72*s,v=q*8.73;
        const px=x+Math.cos(a)*u+Math.sin(a)*v,pz=z-Math.sin(a)*u+Math.cos(a)*v;
        level(px,.12,pz,1.12,17,1.09,red,wood,a);
        lamp(x+(px-x)*1.3,0,z+(pz-z)*1.3,5.36);
      }
    }
    level(x,13.42,z,30,5.66,15.9,wine,wood,a);
    level(x,14.2,z,33,.45,16.9,gold,brass,a);
    building(x,19,z,33,19,2,a,tile,red,amber,5.67);
  }
  for(const s of sides){
    const x=s*edge,X=s*crossing;
    let from=north;
    for(const z of sideGates){
      wall(x,from,x,z-16);gate(x,z,turn);from=z+16;
    }
    wall(x,from,x,south);
    for(const z of [north,south]){
      bastion(x,z,0,true);
      wall(s*(z===south?210:16),z,X-s*16,z);
      gate(X,z,0);wall(X+s*16,z,x,z);
    }
    // The lamp piers project over the water. Their inner faces line
    // up with the parapets, leaving a continuous walk on both sides.
    for(const z of [-233,-203,-173,-143]){
      for(const q of sides){
        const px=X+q*8.86;
        level(px,0,z,2.41,2.4,3.3,slate,stone);
        level(px,2.34,z,2.488,.19,3.388,ink,stone);
        level(px,2.524,z,2.337,.08,3.18,gold,brass);
        lamp(px,2.6,z,3.36);
        work.near(px,z,d=>cityLampFrame(d,px,5.608,z));
      }
    }
    for(const z of [-249,-127]){
      const runs=z===-249?[[373,382],[520,542]]:[[373,405],[457,542]];
      for(const [a,b] of s===1?runs:[[373,383],[528,542]]){
        const {bar}=span(s*a,z,s*b,z);
        bar(1,2,2,slate,stone);bar(2.09,2,.21,gold,brass);
      }
    }
    wall(s*313,-255,s*350,-255);
    // Leave the turn onto the sloping bridge clear of the stall awning
    // and counter as well as the outline of the shop itself.
    for(const z of [-261,-117])for(const q of sides){
      // The west harbour quay used to cut through one corner stall.
      // Place it behind the east landing, clear of both stair rails.
      const byQuay=s===-1&&q===-1&&z===-117;
      if(byQuay)building(-374.84,0,-111.42,8.86,8.87,2,0,jade,red,amber);
      else building(X+q*(z===-117?17.4:14),0,z,10,10,2,0,jade,red,amber);
    }
    for(const d of [1,2,3,4]){
      const X=s*(d*115-52);
      copse(rand,X-31,south+83,X+35,south+132,21,13);
      copse(rand,X-31,north-68,X+35,north-26,24,19);
    }
  }
  gate(0,north,0);
  for(const [x,z,X,Z,w,openings] of plan.bridges){
    const {L,a,at}=span(x,z,X,Z);
    deck(x,z,X,Z,w,1.05,red,w>7,openings);
    const run=plan.ramp;
    for(const s of sides){
      const u=s===1?L+run/2:-run/2;
      box(...at(u,.39),Math.hypot(run,1.05),.29,w,slate,stone,a,-s*Math.atan(1.05/run));
      // A walker can leave the low part of a ramp sideways. Step the
      // shoulders down to the paving, and guard the drop at the water.
      for(const q of sides){
        const v=q*(w*.5+.37),edge=t=>u+s*(run*.5-t);
        for(let j=0;j<5;j++){
          const b=j+.64,e=Math.min(b+1,run),h=(j+.7)*.21;
          box(...at(edge((b+e)*.5),h*.5,v),e-b,h,.76,rock,stone,a);
        }
        for(const h of [.447,.987])beam(...at(edge(2.66),.56+h,v),...at(edge(run),1.05+h,v),.135,wine,wood);
        for(const t of [2.66,run]){
          box(...at(edge(t),.21*t+.486,v),.224,1.282,.248,red,wood,a);
          box(...at(edge(t),.21*t+1.146,v),.286,.105,.296,gold,brass,a);
        }
      }
    }
    if(w>=16)work.near((x+X)*.5,(z+Z)*.5,d=>{
      const count=Math.ceil(L/14);
      for(const q of sides){
        const v=q*(w*.5-.29);
        for(let j=0;j<=count;j++){
          const t=j*L/count;
          d.box(...at(t,2.568,v),.61,.141,.61,gold,brass,a);
          if(j%2===0)cityLampFrame(d,...at(t,3.983,v),a);
          if(!j)continue;
          const n=Math.ceil(L/count/1.74),pitch=L/(count*n);
          for(let i=0;i<n;i++){
            const u=t-(i+.5)*pitch;
            d.box(...at(u,1.788,v),.151,.778,.19,timber,wood,a);
            d.box(...at(u,2.014,v),.282,.114,.255,gold,brass,a);
          }
        }
      }
    });
  }
  for(const [x,z,Z,h,w] of plan.ramps){
    const dz=Z-z;
    box(x,h*.5-.13,(z+Z)*.5,w,.28,Math.hypot(dz,h),rock,stone,0,0,-Math.atan(h/dz));
    for(const s of sides)box(x+s*(w*.5-.2),h*.5+.025,(z+Z)*.5,.24,.06,
      Math.hypot(dz,h),gold,brass,0,0,-Math.atan(h/dz));
  }
  // Real lamp posts line both sides of each street. Leave the crossings and
  // the old Changle Street gateways open.
  for(const way of crossways)for(let i=1;i<way.length;i++){
    const {at,L}=span(...way[i-1],...way[i]);
    for(let u=6;u<L;u+=12){
      const [x,,z]=at(u,0);
      if(x>31&&x<135||Math.abs(Math.abs(x)-edge)<10||nearCityRoad(plan,x,z,5,true))continue;
      if(plan.bridges.some(([a,b,A,B])=>x>=a-4&&x<=A+4&&z>=b-4&&z<=B+4))continue;
      for(const s of sides)lamp(...at(u,.02,s*3.5),2.68);
    }
  }
}

function buildOuterCity(kit){
  const work=wardWorkshop(kit);
  work.landmark=kit.landmark;
  buildCityPerimeter(work);
  buildWestWards(work);
  buildEastWards(work);
  buildNorthWards(work);
  buildCityBoroughs(work);
  buildBoulevards(work);
  buildCityFacades(work);
  buildDaliEaves(work);
  buildCityApproaches(work);
  buildCityPassages(work);
}
