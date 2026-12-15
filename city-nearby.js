// The city-wide silhouettes stay resident. Only the nearby courts get
// individual doors, brackets, stalls and other hand-sized furnishings.
function createCityDetails(T,scene,geo,surface,glow,setDetail,kit,night){
  const {origin,plan,wood,stone,plaster,brass}=kit;
  const size=44,reach=91,keep=132;
  const cells=new Map(),active=new Map(),pools=[],landmarks=[];
  const key=(i,j)=>i*65536+j;
  function near(x,z,draw,tiles=cells,span=size){
    const dx=origin.x,dz=origin.z;
    const id=key(Math.floor((x+dx)/span),Math.floor((z+dz)/span));
    if(!tiles.has(id))tiles.set(id,[]);
    tiles.get(id).push({draw,dx,dz});
  }
  // All sides of a landmark come into view together. Split its meshes by
  // cell so the lens still skips the far bank and the streets behind it.
  const shapes=new Proxy(geo,{get:(source,name)=>source[name].clone()});
  const interiors=[];
  function landmark(assemble,attachments=[],sector){
    const tiles=new Map(),bounds=new T.Box3(),base=new T.Group();
    base.name=assemble.name;
    base.renderOrder=-2;
    const batch=createBatches(T,base,shapes,surface,glow,true,sector);
    function detail(x,z,draw){
      bounds.expandByPoint(new T.Vector3(x,0,z));
      // Keep adjacent shopfronts out of each other's profile ranges.
      near(x,z,draw,tiles,size/4);
    }
    // An enclosed court belongs to the same lighting district. Use
    // separate draw batches so a mirror inside never sees the exterior
    // foundations and the street never pays to draw the interior.
    function interior(min,max,draw,water){
      const room={bounds:new T.Box3(new T.Vector3(...min),new T.Vector3(...max)),
        layer:interiors.length+1,water};
      interiors.push(room);
      const groups=new Map();
      draw({...workshop,near:(x,z,fn)=>near(x,z,fn,groups,size/4)});
      for(const entries of groups.values()){
        entries.layer=room.layer;
        tiles.set(entries,entries);
      }
    }
    const workshop=wardWorkshop({T,plan,wood,stone,plaster,brass,...batch,patch:kit.patch,nameBoard:kit.nameBoard,
      near:detail,interior,
      // Include the facade in the same baked lighting as the house.
      // These lots also use the landmark's visibility and release rules.
      frontage:(...args)=>frontage(...args,false,detail)});
    assemble(workshop);
    for(const attach of attachments)attach(workshop);
    batch.finish();
    const profiles=sector?new Map():null;
    for(const mesh of base.children)setDetail(mesh,profiles);
    scene.add(base);
    // Keep a compact site from starting its optics on the next street.
    // Activation, fading and eviction must use the same distance.
    const {height=48,inset=0,footprint}=courtLight[base.name];
    bounds.max.y=height;
    landmarks.push({tiles,bounds,base,distance:p=>(footprint?footprint(p):bounds.distanceToPoint(p))+inset});
    return base;
  }
  function frontage(x,y,z,w,d,h,a,floors,roof,body,lit,house=false,register=near){
    const X=x+origin.x,Z=z+origin.z;
    const seed=(Math.imul(Math.round(X*10),73856093)^Math.imul(Math.round(Z*10),19349663))>>>0;
    // Face an actual road, accounting for the setback of each wall. Only
    // public street fronts receive a projecting counter or a hanging sign.
    let front=0,closest=Infinity;
    if(y<1&&w>6&&d>4)for(const road of plan.segments){
      if(!road.walk)continue;
      const t=streetProjection(road,X,Z);
      const dx=road.x+road.dx*t-X,dz=road.z+road.dz*t-Z;
      if(Math.abs(dx)>57||Math.abs(dz)>57)continue;
      const side=(Math.round((Math.atan2(dx,dz)-a)*2/Math.PI)+4)&3;
      const angle=a+side*Math.PI*.5,c=Math.cos(angle),s=Math.sin(angle);
      const width=side%2?d:w;
      const gap=dx*s+dz*c-(side%2?w:d)*.417;
      if(Math.abs(dx*c-dz*s)>width*.33||gap<road.half+3.6||gap>26||gap>=closest)continue;
      closest=gap;front=side;
    }
    const shop=closest<Infinity&&(house?lit>.56:body!==0x1b3941);
    if(closest<Infinity){
      const angle=a+front*Math.PI*.5;
      const r=(front%2?w:d)*.417+1.93;
      pools.push([X+Math.sin(angle)*r,Z+Math.cos(angle)*r,shop?6.8:4.6]);
    }
    register(x,z,detail=>dressCityBuilding(detail,{x,y,z,w,d,h,a,floors,roof,body,
      house,front,street:closest<Infinity,shop,seed}));
  }
  function build(entries){
    const group=new T.Group();
    group.name='street-detail';
    // Opaque foregrounds establish depth before the city behind them.
    group.renderOrder=-1;
    // A cell owns only the geometry it actually emits. Its materials and
    // textures are shared with the static scene and survive eviction.
    const batch=createBatches(T,group,shapes,surface,glow,true);
    const detail=wardWorkshop({T,plan,wood,stone,plaster,brass,...batch});
    for(const {draw,dx,dz} of entries){
      batch.origin.set(dx,0,dz);
      draw(detail);
    }
    batch.finish();
    for(const mesh of group.children){
      if(entries.layer)mesh.layers.set(entries.layer);
      setDetail(mesh);
    }
    scene.add(group);
    return group;
  }
  function release(id,group){
    scene.remove(group);
    for(const mesh of group.children){
      mesh.dispose();
      mesh.geometry.dispose();
    }
    active.delete(id);
  }
  function dispose(){
    night.select();
    for(const [id,{group}] of active)release(id,group);
  }
  const previous=new T.Vector3(Infinity,Infinity,Infinity);
  function update({position:p}){
    if(previous.distanceToSquared(p)<25){
      night.follow(p);
      return;
    }
    previous.copy(p);
    const height=Math.max(0,p.y-21);
    function range(i,j){
      const x=Math.max(i*size-p.x,0,p.x-(i+1)*size);
      const z=Math.max(j*size-p.z,0,p.z-(j+1)*size);
      return x*x+z*z+height*height;
    }
    for(const [id,{i,j,group}] of active){
      if(i===undefined)continue;
      const distance=range(i,j);
      if(distance>keep*keep)release(id,group);
      else group.visible=distance<=reach*reach;
    }
    const courts=[];
    for(const mark of landmarks){
      const {tiles}=mark;
      const distance=mark.distance(p);
      if(distance<reach+24)courts.push(mark);
      for(const entries of tiles.values()){
        const tile=active.get(entries);
        if(tile){
          if(distance>keep+24)release(entries,tile.group);
          else tile.group.visible=distance<=reach+24;
        }else if(distance<=reach+24)active.set(entries,{group:build(entries)});
      }
    }
    night.select(courts,active,p);
    if(height>reach)return;
    for(let i=Math.floor((p.x-reach)/size);i<=Math.floor((p.x+reach)/size);i++){
      for(let j=Math.floor((p.z-reach)/size);j<=Math.floor((p.z+reach)/size);j++){
        const id=key(i,j);
        if(range(i,j)>reach*reach||active.has(id)||!cells.has(id))continue;
        active.set(id,{i,j,group:build(cells.get(id))});
      }
    }
  }
  return {near,frontage,pools,update,dispose,landmark,interiors};
}

// Read the existing shop calligraphy from the small shared atlas. Both
// faces of a projecting shingle read the right way up from the street.
function cityShopSigns(T,map){
  return new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{board:{value:map}},
    vertexShader:`
      attribute float kind;
      varying vec2 st;
      flat varying float number;
      void main(){
        st=uv;number=kind;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D board;
      varying vec2 st;
      flat varying float number;
      void main(){
        vec2 q=vec2(gl_FrontFacing?st.x:1.-st.x,st.y);
        vec2 index=vec2(mod(number,6.),floor(number/6.));
        vec2 uv=(index+mix(vec2(.023,.007),vec2(.977,.993),vec2(q.x,1.-q.y)))*vec2(1./6.,4./9.);
        vec3 c=texture2D(board,vec2(uv.x,1.-uv.y)).rgb;
        gl_FragColor=vec4(pow(c,vec3(.49))*(.8+.2*st.y),1.);
      }`
  });
}

// When the upper storey steps back, its brackets sit on the lower roof.
// The ordinary houses have a single continuous facade; their floor heights
// and eave vertices follow boroughDwelling and its window shader exactly.
function dressCityBuilding(work,lot){
  const {box,put,beam,halo,sides,wood,stone,brass,slate,rock,
    red,light,random}=work;
  const {x,z,h,a,floors,house,body,roof,seed,front,shop,street}=lot;
  const {cos,sin,min,max,PI}=Math;
  const rand=random(seed);
  const timber=[0x50252b,0x70312a,0x40212b,0x53202a][seed%4];
  const post=house?(shop?0xa53a27:0x78312a):body;
  const gild=shop?0xe8b261:0xb37845;
  let {w,d,y}=lot;
  const floor=house?h*.708/floors:h;
  const scale=min(1,floor/4.1);
  const rise=house?h*.309:0;
  const jamb=scale*.272;
  for(let story=0;story<floors;story++){
    const top=story===floors-1,base=!story;
    const H=house?rise:min(w,d)*(top?.265:.14);
    const eave=y+floor-(house&&top?.017*h:0);
    const W=w*(house?1:1.07),D=d*(house?1:1.09);
    const edgeW=W*.5,edgeD=D*.5;
    const waist=house?.834:.837;
    if(base){
      box(x,y+.196*scale,z,w*waist+.63,.393*scale,d*waist+.63,slate,stone,a);
      box(x,y+.427*scale,z,w*waist+.71,.087*scale,d*waist+.71,rock,stone,a);
    }
    if(top&&house){
      box(x,y+floor+H-h*.017,z,w*.612,.235,.31,roof,wood,a);
      box(x,y+floor+H-h*.017+.125,z,w*.641,.068,.264,gild,brass,a);
    }
    for(let side=0;side<4;side++){
      const angle=a+side*PI*.5,c=cos(angle),s=sin(angle);
      const wide=side%2?d:w,deep=side%2?w:d;
      const wall=wide*waist,offset=deep*waist*.5;
      const edge=side%2?edgeW:edgeD,end=side%2?edgeD:edgeW;
      const face=side===front,streetSide=face&&street,publicSide=face&&shop;
      const bayCount=max(1,Math.round(wall/(streetSide?3.45:4.65)));
      const at=(u,v,l)=>[x+c*u+s*(offset+l),v,z-s*u+c*(offset+l)];
      function bar(u,v,l,b,t,k,tint,m=wood,rz=0,rx=0){
        box(...at(u,v,l),b,t,k,tint,m,angle,rz,rx);
      }
      // Deep lintel, window sill, outer posts and projecting bracket arms.
      const bottom=y+floor*(house?.204:.264);
      bar(0,bottom,.051,wall+.19,.133*scale,.232,timber);
      bar(0,bottom+.077*scale,.117,wall+.23,.047*scale,.147,gild,brass);
      bar(0,eave-.211*scale,.106,wall+.39,.343*scale,.45,timber);
      bar(0,eave-.387*scale,.228,wall+.31,.062*scale,.18,gild,brass);
      const projection=min(1.46,edge-offset);
      for(let i=0;i<bayCount;i++){
        const u=wall*(i/bayCount-.5);
        bar(u,(y+eave)*.5,.049,jamb,eave-y,jamb,post);
        bar(u,eave-.246*scale,projection*.412,.32*scale,.275*scale,projection+.125,post);
        if(face||(!story&&i===0)){
          bar(u,y+.578*scale,.06,jamb+.089,.224*scale,jamb+.091,rock,stone);
          bar(u,eave-.57*scale,.157,.524*scale,.163*scale,.56,gild,brass);
          if(face||i===0){
            bar(u,eave-.419*scale,.284,.717*scale,.137*scale,.656,post);
            beam(...at(u,eave-.931*scale,.139),...at(u,eave-.252*scale,projection*.81),
              .152*scale,timber,wood);
          }
        }
      }
      if(!house||top){
        // Only one copy of each hipped ridge. The segmented verge follows
        // the real silhouette, including the raised outermost corners.
        const t=house?.68:.5;
        const lift=H*(house?.085/.309:.32);
        const edgePoint=(u,bias=0)=>at(u*end,eave+lift*Math.abs(u)**5+bias,edge-offset);
        const steps=[-1,-t,t,1];
        for(let i=0;i<3;i++){
          beam(...edgePoint(steps[i],-.062),...edgePoint(steps[i+1],-.062),.176,timber,wood);
          if(face||street)beam(...edgePoint(steps[i],.019),...edgePoint(steps[i+1],.019),.072,gild,brass);
        }
        const peak=house?.295*W:.29*W;
        const corner=(t,v)=>at(side%2?-end*t:-peak-(end-peak)*t,eave+H*(1-t)**2+lift*t**3+v,
          (side%2?peak+(edge-peak)*t:edge*t)-offset);
        // The negative end of each slope terminates one of the four hips.
        const m=house?.52:.5;
        beam(...corner(0,.069),...corner(m,.069),.152,roof,wood);
        beam(...corner(m,.069),...corner(1,.069),.152,roof,wood);
        beam(...corner(1,.009),...at(-end-.19,eave+lift+.339,edge-offset+.194),.113,gild,brass);
        if(face&&wall>5){
          const count=Math.ceil(end*1.4/.427);
          for(let i=0;i<count;i++){
            const u=(2*i+1-count)*t/count;
            const height=lift*t**5-.179;
            bar(u*end,eave+height,edge-offset-.22,.105,.122,.684,timber);
          }
        }
      }
      // Timber gallery on the upper shop front. The solid floor and feet
      // are visible from underneath at pedestrian height.
      if(!base&&face&&wall>5.4){
        const ledge=house?1.067:deep*.082+.36;
        bar(0,y-.088,ledge*.42,wall+.41,.29,ledge*1.2,timber);
        for(const dy of [.19,.77,1.01])
          bar(0,y+dy,ledge,wall+.26,.093,.12,dy===1.01?gild:post,dy===1.01?brass:wood);
        const rails=Math.ceil(wall/.84);
        for(let i=0;i<=rails;i++){
          const u=(i/rails-.5)*wall;
          bar(u,y+.557,ledge,.109,1.079,.12,post);
          if(i%3===0){
            bar(u,y+1.097,ledge,.167,.11,.168,gild,brass);
            beam(...at(u,y-.819,.05),...at(u,y-.186,ledge-.067),.143,timber,wood);
          }
        }
        for(const k of sides)bar(k*wall*.5,y+.988,ledge*.5,.104,.124,ledge,gild,brass);
      }
      if(!base||!face||wall<3.6||floor<2.26)continue;
      const doorWidth=min(2.64*scale,wall*.45),doorH=min(3.12*scale,floor*.726);
      const threshold=.454*scale,limit=y+threshold+doorH,half=doorWidth*.5;
      for(const k of sides){
        const u=k*half*.5;
        bar(u,y+threshold+doorH*.5,.147,half-.025,doorH,.235,timber);
        bar(u,limit-doorH*.361,.281,half-.193,doorH*.553,.087,publicSide?light:0xdd9259,2);
        bar(u,y+threshold+doorH*.174,.271,half-.19,doorH*.232,.081,post);
        bar(k*(half+.119),y+threshold+doorH*.5,.279,.211,doorH+.1,.34,post);
        bar(k*.145,y+threshold+doorH*.34,.311,.087,.206,.108,gild,brass);
      }
      bar(0,limit+.018,.319,doorWidth+.744,.184,.55,timber);
      bar(0,limit+.123,.457,doorWidth+.871,.071,.319,gild,brass);
      if(y<.4){
        for(let i=0;i<3;i++)
          bar(0,y+(.075+.15*i)*scale,.794-.156*i,doorWidth+1.27-i*.179,.15*scale,1.54-i*.32,i===2?rock:slate,stone);
      }
      if(!streetSide)continue;
      function lantern(u,v,l,r,colour){
        const [px,py,pz]=at(u,v,l);
        put('ball',px,py,pz,r*.88,r*1.17,r*.88,colour,4);
        for(const k of sides)bar(u,v+k*.575*r,l,.433*r,.147*r,.421*r,gild,brass);
        bar(u,v-.845*r,l,.064*r,.446*r,.068*r,red);
        const length=eave-v-.568*r;
        if(length>.013)bar(u,eave-length*.5,l,.049,length,.049,timber);
        bar(u,eave-.17,l*.5,.136,.161,l+.26,timber);
        halo(px,py,pz,r*4.85,colour===light?0xff9331:0xf33c13);
      }
      for(const k of sides)lantern(k*(half+.54),min(eave-.93,limit-.136),1.317,
        .792*scale,publicSide?light:0xff7539);
      if(wall<5.9||!publicSide)continue;
      furnishCityShop(work,{at,bar,angle,wall,half,eave,y,limit,rand,seed,lantern});
    }
    y+=floor+(house?0:H*.68);
    if(!house){w*=.85;d*=.85}
  }
}

// Vary the trade with the lot, keeping the same colours and stock every
// time the traveller comes back. All merchandise stays on the shop apron.
function furnishCityShop(work,{at,bar,angle,wall,half,eave,y,limit,rand,seed,lantern}){
  const {put,wood,brass,stone,red,timber,wine,jade,rock,gold,light,sides}=work;
  const width=Math.min(5.77,wall*.5-half-.8);
  const dir=seed%2?1:-1;
  const cloth=[0x992727,0xbb4429,0x356466,0xc48a41,0x8a342e][seed%5];
  const kind=(seed>>>4)%4;
  const top=Math.min(eave-.427,limit+.43);
  const u=(half+.66+width*.5)*dir;
  if(top>y+3.13){
    // Lacquered shingle on a projecting bracket and two brass hangers.
    const v=-dir*(wall*.5-.61);
    bar(v,top,.99,.157,.164,2.22,timber);
    for(const t of [1.13,1.63])bar(v,top-.212,t,.042,.424,.042,gold,brass);
    const i=kind===0?11:kind===1?10:kind===2?3:(seed>>>11)%10;
    put('shingle',...at(v,top-1.617,1.38),.72,2.57,1,light,i,angle+Math.PI*.5);
    for(const h of [.33,2.91])bar(v,top-h,1.379,.116,.095,.831,timber);
  }
  if(width<2.06||top<y+2.8)return;
  // Split the canopy along its two changes of slope. A loose scalloped
  // valance and a line of contrasting warp stripes give the cloth weight.
  const stripes=Math.max(4,Math.round(width/.66)),pitch=width/stripes;
  const height=Math.min(y+3.32,top-.023);
  for(let j=0;j<stripes;j++){
    const x=u+pitch*(j+.5-stripes*.5);
    const hem=.231+.078*Math.cos(j*1.49);
    const tint=j%3?cloth:0xcd8a48;
    bar(x,height-.182,.739,pitch+.008,.063,1.42,tint,0,0,.26);
    bar(x,height-.446,1.78,pitch+.008,.061,.892,tint,0,0,.2);
    bar(x,height-.538-hem*.5,2.218,pitch-.017,hem,.059,tint);
    bar(x,height-.537-hem,2.227,pitch-.017,.041,.074,gold,brass);
  }
  for(const k of sides){
    const side=u+k*(width*.5-.13);
    bar(side,(height+y-.477)*.5,2.148,.115,height-y-.429,.136,timber);
    bar(side,y+.206,2.148,.229,.417,.221,rock,stone);
    bar(side,height-.595,2.148,.231,.091,.21,gold,brass);
  }
  bar(u,height-.554,2.114,width+.26,.135,.129,timber);
  bar(u,y+.943,1.68,width-.193,.154,.973,0x9a5833);
  bar(u,y+.492,1.65,width-.37,.829,.822,wine);
  for(const h of [.159,.813])bar(u,y+h,2.087,width-.312,.089,.093,timber);
  const count=Math.floor(width/.663);
  for(let i=0;i<count;i++){
    const v=u+(width-.47)*((i+.5)/count-.5);
    bar(v,y+.469,2.086,.061,.74,.12,timber);
    if(kind<2){
      const r=.391+.198*rand(),tint=[jade,0x693431,0xb87748,0x859088][i%4];
      put('ball',...at(v,y+1.016+r*.465,1.718),r,r,r,tint);
      put('pole',...at(v,y+1.016+r,1.718),r*.48,r*.247,r*.48,tint,wood);
      put('pole',...at(v,y+1.016+r*1.141,1.718),r*.59,r*.073,r*.59,kind?gold:red,brass);
    }else{
      const tint=[0xa73d2b,0x267073,0xb97942,0xcc9976][i%4];
      for(let j=0;j<2+i%2;j++)
        put('pole',...at(v,y+1.144+.226*j,1.771),.218,.87,.218,j%2?cloth:tint,wood,angle,0,Math.PI/2);
    }
  }
  if(width>3.32)lantern(u,height-1.072,1.992,.559,light);
}
