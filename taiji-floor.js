// Run a dressed section along the fall of the stair. A null ordinate
// lands on the lower level. The panel and the cap can change slope without
// a sawtooth along the joint. Cross sections run anticlockwise in X/Y.
function taijiCoping(work,name,paths,cut,colour,kind){
  const {T,put,geo,surfaceGeometry,sides}=work;
  const xyz=[],uv=[],faces=[],n=cut.length;
  const section=cut.map(([x,y])=>new T.Vector2(x,y??-4));
  const caps=T.ShapeUtils.triangulateShape(section,[]);
  for(const {points,heel} of paths)for(const side of sides){
    const place=([z,u,v,w=1],[x,y])=>[side*(x*w+u),y===null?heel-.028:y+v,z];
    const tri=(a,b,c)=>side>0?faces.push(a,b,c):faces.push(a,c,b);
    let s=0;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],t=s+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      let height=0;
      for(let j=0;j<n;j++){
        const c=cut[j],d=cut[(j+1)%n],k=xyz.length/3;
        const top=height+section[j].distanceTo(section[(j+1)%n]);
        xyz.push(...place(a,c),...place(b,c),...place(b,d),...place(a,d));
        uv.push(s,height,t,height,t,top,s,top);
        tri(k,k+1,k+2);tri(k,k+2,k+3);
        height=top;
      }
      s=t;
    }
    for(const end of [0,points.length-1]){
      const k=xyz.length/3;
      for(const q of cut){
        const p=place(points[end],q);
        xyz.push(...p);uv.push(p[0],p[1]);
      }
      for(const [a,b,c] of caps)end?tri(k+c,k+b,k+a):tri(k+a,k+b,k+c);
    }
  }
  geo[name]=surfaceGeometry(xyz,uv,faces);
  put(name,0,0,0,1,1,1,colour,kind);
}

function taijiFloor(work){
  const {T,box,geo,put,mat,sides}=work,p=taijiPlan,b=taijiPaint;
  const range=(x,a,z,w,h,y,c,k)=>box(x,y-h*.5,(a+z)*.5,w,h,z-a,c,k);
  range(0,p.back-.12,p.edge.face,58.4,.542,0,0xb7b6af,mat.pavement);
  range(0,p.edge.face,p.apron-.165,2*p.edge.side,.542,0,0xb7b6af,mat.pavement);
  for(const s of sides){
    const w=p.edge.side-taijiCourt.half;
    range(s*(p.edge.side-.5*w),p.apron-.165,p.apron,w,.542,0,0xb7b6af,mat.pavement);
  }
  // A pair of narrow brass fillets separates each concourse from the
  // columns. They are let into the pavement in the floor shader.
  geo.tjTread=chamferedBlock(T,.0023,.097,.022);
  geo.tjNose=chamferedBlock(T,.0018,.167,.093);
  geo.tjHeader=chamferedBlock(T,.002,.111,.004);
  const ledges=[],banks=[],headers=[],coping=(id,path,...args)=>taijiCoping(work,'tjStair'+id,path,...args);
  let heel=0;
  for(const [i,t] of p.flights.entries()){
    const last=i===p.flights.length-1;
    const edge=taijiBalustrades[i?1:0].width,back=i===0?p.sideEnd:p.back;
    // The top tread beds against the landing. The runs below are split at
    // real vertical joints, staggered across successive courses.
    const tip=t.z+(t.n-1)*t.run;
    range(0,back,t.z-t.run-.018,2*edge,t.y-heel+.015,t.y,i?0xbab6ac:0xaba9a4,mat.ashlar);
    if(i===1)range(0,p.back,p.sideEnd,2*edge,heel+.04,heel-.003,b.stone,mat.ashlar);
    box(0,t.y-.07,t.z-t.run,2*edge,.123,.123,0x645849,mat.ashlar);
    for(let j=0;j<t.n;j++){
      const front=t.z+j*t.run,y=t.y-j*p.step;
      const small=j%2===0;
      const r=t.half-(small?2.387:1.75);
      const breaks=[-t.half,-r,0,r,t.half];
      for(let k=1;k<breaks.length;k++){
        const w=breaks[k]-breaks[k-1],x=breaks[k]-.5*w;
        box(x,(heel+y-.089)*.5,front-t.run*.5-.031,w-.002,y-heel-.065,t.run+.022,
          0x827c73,mat.ashlar);
        const tone=[0xc0baac,0xb8b8b2,0xb8b6ad,0xbcb8b1][(k+j*3)%4];
        put('tjTread',x,y-.0415,front-.5*t.run,w-.002,.083,t.run+.032,tone,mat.ashlar);
        put('tjNose',x,y-.087,front-.018,w-.003,.016,.028,small?b.brass:b.ochre,mat.inlay);
      }
    }
    // Each sloping cheek follows the actual flare of the parapet. The
    // continuous return above the intermediate landing has no second foot.
    const w=edge-t.half,m=t.half+.5*w;
    const y0=heel+.052,y1=t.y+.134;
    const bank=taijiBalustrades[i?1:0].points;
    const slopeAt=z=>{
      const a=tip+.18;
      return y0+.042+(y1-y0-.159)*(a-z)/(a-t.z-.22);
    };
    const contour=[[tip+.41,y0-.027],[tip+.34,y0],[tip+.18,y0+.042]];
    for(const [z] of bank)if(z<tip+.18&&z>t.z+.22)contour.push([z,slopeAt(z)]);
    contour.push([t.z+.22,y1-.117],[t.z+.05,y1-.031],[t.z-.14,y1],[t.z-.455,y1-.003]);
    banks.push({heel,points:contour.map(([z,y])=>{
      const next=Math.max(1,bank.findIndex(row=>row[0]<=z));
      const [za,xa]=bank[next-1],[zb,xb]=bank[next];
      const outer=xa+(xb-xa)*(z-za)/(zb-za);
      return [z,t.half-.006,y,outer-t.half+.017];
    })});
    for(const q of [.243,w-.292]){
      const points=contour.map(([z,y])=>[z,t.half+q,y+.067]);
      points.push([t.z-.512,t.half+q,t.y+.184],[t.z-.721,t.half+q,t.y+.127],
        [t.z-.847,t.half+q,t.y+.047],[t.z-.913,t.half+q,t.y+.012]);
      headers.push({points,heel});
    }
    for(const s of sides){
      put('tjHeader',s*m,y0+.046,tip+.38,w,.214,.296,0xa69d91,mat.ashlar);
      put('tjHeader',s*m,y0+.155,tip+.375,w+.036,.031,.311,b.brass,mat.bronze);
      // A restrained reveal on the back of the landing, left clear of
      // the full-width runner and the foot of the next stair.
      const z=last?-24.49:p.flights[i+1].z+4.05;
      for(const x of [2.351,edge-.516]){
        // The narrow pair follows the nose down into the transverse brass.
        // Leave the outer pair tucked into the rising cheek.
        const end=x<t.half?t.z+.009:t.z-.169;
        const d=end-z-.031;
        put('rail',s*x,t.y+.004,end-d*.5,.062,.015,d,b.ochre,mat.inlay);
        if(x<t.half){
          put('stile',s*x,t.y-.041,t.z+.011,.061,.101,.017,b.ochre,mat.inlay);
          put('rail',s*x,t.y+.001,t.z+.009,.067,.017,.024,b.leaf,mat.burnished);
        }
      }
      put('rail',s*(edge+1.835)*.5,t.y+.004,z,edge-2.804,.014,.065,b.ochre,mat.inlay);
    }
    // A convex roll leads the eye from the nosing to the first inlaid panel.
    const line=Array.from({length:26},(_,j)=>{
      const v=j/25;
      return [t.z+.082-.696*v,t.half+.255,t.y+.122-.079*Math.cos(2*Math.PI*v)];
    });
    ledges.push({points:line,heel:t.y-.049});
    heel=t.y;
  }
  coping('Kerb',headers,[[-.164,-.134],[.164,-.134],[.164,-.027],[.143,0],
    [-.143,0],[-.164,-.027]],0xd8d2c3,mat.stoneWhite);
  coping('KerbLine',headers,[[-.028,-.01],[.028,-.01],[.026,.005],[-.026,.005]],b.ochre,mat.inlay);
  coping('Apron',banks,[[0,null],[1,null],[1,0],[0,0]],0xaba89e,mat.ashlar);
  coping('Roll',ledges,[[-.183,null],[.183,null],[.183,-.029],[.144,0],[-.144,0],[-.183,-.029]],0xc5c1b2,mat.stoneWhite);
  coping('RollGold',ledges,[[-.031,-.018],[.031,-.018],[.026,.007],[-.026,.007]],b.leaf,mat.inlay);
  // The wall returns are continuous. Oxidised bronze occupies the
  // undercut, not the broad face of the stone.
  const paths=taijiBalustrades;
  coping('Body',paths,[[-.139,null],[.139,null],[.139,-.132],[.149,-.109],[.149,-.072],
    [.132,-.037],[-.132,-.037],[-.149,-.072],[-.149,-.109],[-.139,-.132]],0xb4afa8,mat.ashlar);
  coping('Shoulder',paths,[[-.145,-.143],[.145,-.143],[.156,-.113],[.156,-.087],
    [.15,-.078],[-.15,-.078],[-.156,-.087],[-.156,-.113]],b.brass,mat.bronze);
  coping('Cap',paths,[[-.168,-.071],[.168,-.071],[.183,-.049],[.183,-.021],
    [.149,.021],[-.149,.021],[-.183,-.021],[-.183,-.049]],0xd0c8b9,mat.stoneWhite);
  coping('Fillet',paths,[[-.095,.015],[.095,.015],[.093,.025],[.071,.031],[-.071,.031],[-.093,.025]],b.leaf,mat.burnished);
  // Rings on the ends are countersunk around the small stone pin.
  for(const {points} of paths)for(const s of sides){
    const [z,x,y]=points[0];
    put('pin',s*x,y-.087,z+.012,.103,.034,.103,b.bronze,mat.bronze,0,0,Math.PI/2);
    put('orb',s*x,y-.087,z+.02,.076,.076,.065,b.leaf,mat.gilt);
  }
}
