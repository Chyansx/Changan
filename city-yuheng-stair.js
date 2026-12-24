// Dimensions relative to the centre of 尚方阁. The lower gallery, the
// square collar, three roofs and the octagonal crown share a single well.
const yuhengWell={left:16.19,right:19.95,back:-4.24,front:5.84,
  foot:12.53,top:49.73,landing:2.19,flights:12,treads:15};
const yuhengStoreys=[
  [47,6.43,20.52,3.36,5,13.12,6.84,0x92dfde],
  [41,20.49,27.62,2.34,4,24.06,3.33,0xe6b974],
  [52,29.94,39.65,4.16,5,34.61,4.93,0x8ed7d9]
];
const yuhengDoors={
  south:{inner:5.43,outer:7.37,head:9.32},
  north:{inner:1.23,outer:3.59,head:9.32}
};

// Leave two pedestrian bays under the original lintel. Use the same
// openings for the street face, the gatehouse and the inner wall lining.
function yuhengWall(d,at,a,width,base,top,r,depth,colour,material,door){
  const {inner,outer,head}=door;
  const panel=(u,y,w,h)=>d.box(...at(u,y+h/2,r),w,h,depth,colour,material,a);
  panel(0,head,width,top-head);
  panel(0,base,2*inner,head-base);
  for(const side of d.sides)panel(side*(width/2+outer)/2,base,width/2-outer,head-base);
}

function yuhengSlab(d,x,z,width,base,height,colour,material){
  const {left,right,back,front}=yuhengWell,r=width/2;
  function section(u,U,v,V){
    if(U>u)d.box(x+(u+U)/2,base+height/2,z+(v+V)/2,U-u,height,V-v,colour,material);
  }
  section(-r,left,-r,r);
  section(right,r,-r,r);
  section(left,Math.min(right,r),-r,back);
  section(left,Math.min(right,r),front,r);
}

// Cut the actual tiled sheets, retaining the original pitch, UVs and
// normals on the exposed hips. Only faces on the cut need new vertices.
function yuhengStairForms(T,geo){
  const {left,right,back,front}=yuhengWell;
  function slot(source,L,R,B,F){
    const pos=Array.from(source.attributes.position.array);
    const uv=Array.from(source.attributes.uv.array);
    const normals=Array.from(source.attributes.normal.array);
    const src=source.index.array,index=[];
    const planes=[[0,L,1],[0,R,-1],[2,B,1],[2,F,-1]];
    const emit=ids=>{
      for(let i=2;i<ids.length;i++)index.push(ids[0],ids[i-1],ids[i]);
    };
    for(let i=0;i<src.length;i+=3){
      let polygon=[src[i],src[i+1],src[i+2]];
      for(const [axis,limit,sign] of planes){
        const inside=[],outside=[];
        let a=polygon.at(-1),u=sign*(pos[a*3+axis]-limit);
        for(const b of polygon){
          const v=sign*(pos[b*3+axis]-limit);
          if(u*v<0){
            const t=u/(u-v),id=pos.length/3;
            const interpolate=(data,n)=>{
              for(let k=0;k<n;k++)data.push((1-t)*data[n*a+k]+t*data[n*b+k]);
            };
            interpolate(pos,3);interpolate(uv,2);interpolate(normals,3);
            inside.push(id);outside.push(id);
          }
          if(v>=0)inside.push(b);
          if(v<=0)outside.push(b);
          a=b;u=v;
        }
        emit(outside);
        polygon=inside;
        if(inside.length<3)break;
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index);
    return g;
  }
  yuhengStoreys.forEach(([w],i)=>{
    const span=w*1.38;
    geo['eastStair'+i+'Lining']=slot(geo.roof,left/span,right/span,back/span,front/span);
  });
  // The same die cuts all six stacked drums. Allow for the change in
  // apothem between courses, leaving the outside of the octagon intact.
  const min=40.32/Math.cos(Math.PI/8),max=42.64/Math.cos(Math.PI/8);
  geo.stairDrum=slot(geo.octBase,left/max,right/min,back/min,front/min);
  for(const name of ['Lining','Tiles'])
    geo['stairGallery'+name]=slot(geo['gallery'+name],-front,-back,left,right);
  // Hollow hoops let the rigging and lantern in the upper hall continue
  // through the tower instead of looking up at the end of a solid cylinder.
  const profile=[[.45,-.5],[.5,-.5],[.5,.5],[.45,.5],[.45,-.5]];
  geo.kiteBand=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),8,Math.PI/8);
  geo.kiteNeck=new T.CylinderGeometry(.411,.5,1,8,1,true,Math.PI/8);
}

// Paired side leaves fold into the reveal without obscuring the brass iris.
// The step outside each jamb bridges the granite plinth and the wet court.
function yuhengThresholds(work,x,z,face){
  const {brass,stone,wood,sides}=work;
  const jade=0x1d5658,oak=0x5b302e,copper=0xb57447,ivory=0xd9c8a9;
  for(const a of [0,Math.PI]){
    const at=face(a),south=!a,{inner,outer,head}=south?yuhengDoors.south:yuhengDoors.north;
    const width=outer-inner,edge=south?26.65:23.54,end=edge+(south?1.17:1.15);
    for(const s of sides){
      const u=s*(outer+inner)/2;
      work.level(...at(u,6.47,(21.76+end)/2),width+.42,.443,end-21.76,0x93877b,stone,a);
      work.level(...at(u,6.46,end+.263),width+.67,.243,.54,0xb09d88,stone,a);
      work.near(x+(south?u:-u),z+(south?edge:-edge),d=>{
        const slab=(v,y,r,w,h,b,c,m)=>d.put('filet',...at(u+v,y,r),w,h,b,c,m,a);
        const gap=width/2;
        for(const k of sides){
          // Recesses for the hinges and bronze-tipped skids are cut into
          // both jambs. Each open leaf rests parallel to its passage.
          const hinge=k*(gap-.063);
          slab(hinge,8.105,edge-.523,.103,2.353,.907,oak,wood);
          for(const y of [7.15,8.164,9.066]){
            slab(hinge,y,edge-.523,.134,.077,.966,copper,brass);
            d.put('bead',...at(k*(gap-.147),y,edge-.864),.067,.084,.082,ivory,brass);
          }
          for(const r of [edge,21.61]){
            slab(k*gap,8.113,r,.19,2.442,.286,jade,wood);
            slab(k*(gap-.063),8.113,r,.116,2.43,.311,copper,brass);
            slab(k*gap,7.087,r,.309,.348,.394,ivory,stone);
            slab(k*gap,9.179,r,.247,.191,.354,oak,wood);
          }
          slab(k*(gap-.044),6.917,(end+21.82)/2,.076,.024,end-21.82,copper,brass);
        }
        // A luminous transom and the two bronze drip strips make the
        // openings legible from either end of the covered side aisle.
        for(const r of [edge+.021,21.523]){
          slab(0,head,r,width+.442,.194,.363,copper,brass);
          slab(0,head+.038,r,width+.47,.076,.389,ivory,stone);
          slab(0,head-.118,r,width-.235,.087,.253,0xffcc78,5);
          d.halo(...at(u,head-.132,r+(r>22?.22:-.22)),1.72,0xe48033);
        }
        slab(0,6.91,end-.033,width+.328,.035,.082,copper,brass);
        slab(0,6.708,end+.474,width+.622,.037,.102,ivory,stone);
      });
    }
  }
}

// Two stair runs meet the original north bridge at deck level. The lower
// stone quay branches west to 征兆阁 and east to the 会议厅 bridge apron.
function yuhengNorthWalk(work,x,z){
  const {sides,stone,wood,brass}=work;
  const rock=0x91807b,grey=0x605b64,iron=0x29394d,jade=0x265258,
    ochre=0xac7247,gilt=0xe1ac62,oak=0x592c2e;
  work.level(x,4.34,z-30.53,11.48,2.186,9.37,grey,stone);
  function flight(start,top,bottom,n,depth,half){
    const step=(top-bottom)/n,length=depth*n;
    const at=(s,t,h)=>[x+s*half,top-step*t+h,start-depth*t];
    for(let i=0;i<n;i++){
      const y=top-(i+1)*step,base=bottom-.194;
      work.level(x,base,start-depth*(i+.5),2*half+.468,y-base,depth+.008,
        i%4===3?0xa79585:rock,stone);
    }
    work.near(x,start-length/2,d=>{
      for(let i=0;i<n;i++){
        const y=top-(i+1)*step;
        d.box(x,y-.023,start-depth*i-.055,2*half,.052,.114,0xd5c2a6,stone);
        for(const s of sides)d.box(x+s*(half-.49),y+.008,start-depth*(i+.5),
          .084,.024,depth-.029,ochre,brass);
      }
      for(const s of sides){
        for(const [offset,r,c,m] of [[-.102,.377,grey,stone],[.189,.106,jade,wood],
          [.93,.149,oak,wood],[1.022,.046,gilt,brass]])
          d.beam(...at(s,0,offset),...at(s,n,offset),r,c,m);
        const sections=Math.ceil(n/4);
        for(let i=0;i<=sections;i++){
          const t=n*i/sections;
          d.put('filet',...at(s,t,.395),.179,1.425,.206,iron,wood);
          d.put('collar',...at(s,t,1.059),.314,.139,.314,ochre,brass);
          d.put('finial',...at(s,t,1.264),.241,.325,.241,gilt,brass);
          if(i<sections)for(const f of [.28,.5,.72])
            d.box(...at(s,t+f*n/sections,.546),.056,.757,.074,ochre,brass);
        }
      }
    });
  }
  flight(-284.21,6.526,2.275,18,.472,5.23);
  flight(-310,2.275,.087,10,.432,5.69);
  for(const s of sides){
    const X=x+s*5.246;
    work.box(X,7.527,-279.414,.132,.129,9.757,oak,wood);
    work.box(X,7.607,-279.414,.093,.046,9.757,gilt,brass);
    work.box(X,6.783,-279.414,.154,.121,9.757,jade,wood);
    for(let i=0;i<5;i++)work.box(X,7.026,-274.607-i*2.406,.209,1.433,.209,iron,wood);
    work.lamp(X,6.504,-274.621,2.59);
  }
  // Keep the east landing beyond the first tread of the council's stair.
  work.level(446.018,-.221,-315.244,97.274,.314,2.188,rock,stone);
  work.level(493.51,-.217,-312.44,2.29,.302,3.538,rock,stone);
  work.level(496.92,-.23,-310.132,9.116,.311,2.183,rock,stone);
  work.near(448,-315,d=>{
    d.box(446.018,.099,-316.141,97.117,.024,.079,ochre,brass);
    d.box(421.26,.099,-314.347,47.55,.024,.079,ochre,brass);
    for(const X of [409,426,469,485]){
      d.lamp(X,.005,-313.302,2.754);
      d.put('roof',X,3.246,-313.302,1.98,.897,1.98,jade,3);
      d.put('finial',X,4.23,-313.302,.35,.49,.35,gilt,brass);
    }
  });
}

// The east stair in the wet court already reaches the first gallery.
// Continue from its return walk, with a half landing at every turn and
// a short gallery over the last flight back to the east door of 鸢台.
function yuhengAscent(work,x,z){
  const {left,right,back,front,foot,top,landing,flights,treads}=yuhengWell;
  const {wood,stone,brass,sides}=work;
  const dark=0x252d39,red=0x82372b,oak=0x59322d,jade=0x255357,
    gilt=0xe1b673,copper=0xa6663d,paper=0xffcb81;
  const W=right-left,L=front-back,half=W/2,mid=(left+right)/2,centre=(back+front)/2;
  const north=back+landing,south=front-landing,rise=(top-foot)/flights;
  const step=rise/treads,go=(south-north)/treads;
  const at=(u,y,v)=>[x+u,y,z+v];
  const cap=top+3.93,gate=1.31;
  const wall=(u,v,w,d,y,h)=>work.level(...at(u,y,v),w,h,d,dark,wood);
  wall(right,centre,.159,L,foot,cap-foot);
  wall(mid,front,W,.167,foot,cap-foot);
  wall(mid,back,W,.167,foot+2.93,cap-foot-2.93);
  wall(mid+half/2,back,half,.167,foot,2.93);
  wall(left,centre,.159,L,foot,top-foot);
  wall(left,(back-gate)/2,.159,-gate-back,top,cap-top);
  wall(left,(front+gate)/2,.159,front-gate,top,cap-top);
  work.box(...at(mid,cap,centre),W+.42,.24,L+.38,red,wood);
  work.put('tile',...at(mid,cap+.12,centre),L+1.19,1.04,W+1.14,jade,3,Math.PI/2);
  // Load the enclosed joinery at the same distance as the rest of the court.
  work.near(x+mid,z+centre,d=>{
    const {put,box,beam}=d;
    const slab=(u,y,v,w,h,l,c,m)=>box(...at(u,y,v),w,h,l,c,m);
    function board(u,y,v,w,l,m=30){
      slab(u,y-.117,v,w,.234,l,0x85533b,m);
      for(const s of sides)slab(u,y-.21,v+s*(l/2-.087),w,.127,.137,red,wood);
    }
    // The four posts are continuous. The central newels terminate the
    // paired handrails at each landing, leaving the turning space clear.
    for(const u of [left+.074,right-.074])for(const v of [back+.062,front-.062])
      slab(u,(foot+cap)/2,v,.207,cap-foot,.205,red,wood);
    const endPost=(u,y,v)=>{
      put('filet',...at(u,y+.49,v),.15,1.113,.163,red,wood);
      put('collar',...at(u,y+1.031,v),.216,.11,.216,copper,brass);
      put('finial',...at(u,y+1.188,v),.18,.247,.18,gilt,brass);
    };
    function lantern(u,y,v){
      put('octBase',...at(u,y,v),.462,.902,.462,paper,5);
      for(const k of sides){
        put('octBase',...at(u,y+k*.477,v),.564,.093,.564,copper,brass);
        slab(u+k*.197,y,v-.098,.03,.921,.035,oak,wood);
      }
      d.halo(...at(u,y,v),2.143,0xf59c43);
    }
    for(let i=0;i<flights;i++){
      const direction=i%2?-1:1,lane=mid-direction*half/2;
      const runStart=direction>0?north:south,y=foot+i*rise;
      const point=(u,t,h)=>at(u,y+rise*t+h,runStart+direction*(south-north)*t);
      // Light each run as well as the landing. Mount the cage against the
      // outside wall, with its lower ring well above a visitor's head.
      const bracket=lane-direction*(half/2-.342);
      slab(bracket+.088*direction,y+rise/2+3.055,centre,.781,.142,.109,jade,wood);
      lantern(bracket,y+rise/2+2.488,centre);
      for(let j=0;j<treads;j++){
        const h=y+(j+1)*step,v=runStart+direction*go*(j+.5);
        slab(lane,h-step*.56,v,half-.019,step*1.12,go+.009,j%3===0?0x8c5944:0x7a4d39,30);
        slab(lane,h-.026,v-direction*(go/2-.037),half-.084,.057,.094,copper,brass);
        for(const s of sides)slab(lane+s*(half/2-.294),h-.002,v,.041,.015,go-.004,gilt,brass);
      }
      for(const k of sides){
        const u=lane+k*(half/2-.109);
        beam(...point(u,0,-.128),...point(u,1,-.128),.232,red,wood);
        beam(...point(u,0,1.037),...point(u,1,1.037),.113,copper,brass);
        if(k===direction){
          beam(...point(u,0,.273),...point(u,1,.273),.101,jade,wood);
          for(let j=1;j<treads;j++)
            box(...point(u,j/treads,.631),.068,.747,.069,j%3?oak:copper,j%3?wood:brass);
        }
      }
      const deck=y+rise,v=direction>0?south:north,end=direction>0?front:back;
      board(mid,deck,v+direction*landing/2,W,landing+.018);
      endPost(mid,deck,v-direction*.013);
      slab(mid,deck+.007,v+direction*.093,W-.218,.016,.052,gilt,brass);
      // Louvered lantern niches alternate from side to side. Use real
      // paper lamps to illuminate the risers through the district field.
      const inset=end-direction*.105;
      for(const k of sides){
        const u=mid+k*.992;
        slab(u,deck+1.68,inset,1.38,2.217,.12,jade,wood);
        slab(u,deck+1.76,inset-direction*.061,1.126,1.73,.052,
          (i+(k>0))%3?0xe6b06c:0x79b4bb,2);
        for(const offset of [-.32,0,.32])
          slab(u+offset,deck+1.76,inset-direction*.108,.049,1.798,.059,oak,wood);
        slab(u,deck+2.177,inset-direction*.134,1.217,.066,.107,red,wood);
        put('petalDisc',...at(u,deck+2.178,inset-direction*.196),.317,.317,1,oak,7,
          direction>0?Math.PI:0);
      }
      for(const h of [.38,2.902]){
        slab(mid,deck+h,inset,W-.195,.186,.225,red,wood);
        slab(mid,deck+h+.099,inset-direction*.057,W-.19,.051,.167,copper,brass);
      }
      slab(mid,deck+1.936,inset,.371,1.582,.271,oak,wood);
      lantern(mid,deck+2.324,end-direction*.371);
      // Rails continue around the structural well, including behind the
      // panels visible from the first-floor gallery and the outer roof.
      for(const side of sides){
        const u=mid+side*(half-.094);
        const upperDoor=i===flights-1&&side<0;
        if(!upperDoor)slab(u,deck+2.964,centre,.121,.165,L-.17,oak,wood);
        for(const v of upperDoor?[north,south]:[north,centre,south])
          slab(u,deck,v,.123,2*rise,.133,jade,wood);
      }
    }
    // Return over the west flight. Stop the railing at the jamb of the
    // upper door; the deck and the stone sill differ by less than 2 cm.
    const width=half+.127,depth=gate-north+.034;
    board(mid-width/2,top,(north+gate)/2,width,depth);
    for(const h of [.218,1.019]){
      slab(mid,top+h,(north+gate)/2,.103,.109,depth,jade,wood);
      slab(mid-half/2,top+h,gate,half,.105,.112,red,wood);
    }
    for(const v of [north+depth/3,north+2*depth/3,gate])endPost(mid,top,v);
    for(const v of [back,front]){
      for(const side of sides){
        const u=mid+side*(half-.14);
        slab(u,cap-.16,v,.474,.193,.471,copper,brass);
      }
      slab(mid,cap-.284,v,W+.41,.264,.184,oak,wood);
    }
    // Short timber fascia above the first entrance and two side panels
    // above the gallery tiles, visible from the high eastern camera.
    slab(mid-half/2,foot+2.955,back-.112,half+.226,.201,.28,red,wood);
    slab(mid-half/2,foot+2.841,back-.118,half+.146,.068,.197,gilt,brass);
    slab(mid-half/2,foot+2.786,back-.128,half-.15,.064,.149,paper,5);
    for(const s of sides){
      const v=s*(gate+.26);
      slab(left+.308,top+3.18,v,.724,.149,.243,red,wood);
      lantern(left+.457,top+2.588,v);
    }
    for(const h of [47.174,49.537]){
      slab(right+.091,h,centre,.25,.216,L,oak,wood);
      slab(right+.215,h+.031,centre,.082,.074,L,gilt,brass);
    }
    for(let j=0;j<17;j++){
      const v=back+.22+j*(L-.44)/16;
      slab(right+.138,48.357,v,.151,2.248,j%4?.086:.181,j%4?jade:red,wood);
      if(j%4===0)slab(right+.137,49.25,v,.243,.163,.299,copper,brass);
    }
    for(const side of sides){
      const u=mid+side*half;
      for(const [h,H,L] of [[foot+2.99,5.84,9.72],[top+1.62,3.17,9.72]]){
        if(side<0&&h>top)continue;
        const a=side*Math.PI/2;
        for(let j=0;j<4;j++){
          const v=centre+(j-1.5)*L/4;
          slab(u+side*.096,h,v,.113,H,L/4-.13,red,wood);
          slab(u+side*.154,h,v,.046,H-.485,L/4-.387,jade,wood);
          put('brocade',...at(u+side*.184,h,v),L/4-.577,H-.743,1,0x253146,8,a);
          put('petalDisc',...at(u+side*.194,h,v),.882,.882,1,oak,7,a);
        }
      }
    }
  });
}
