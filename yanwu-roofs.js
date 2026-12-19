// The ridge breaks on the two tall hipped roofs are narrow and level.
// Below them the green rolls flare progressively out to four lifted tips.
function yanwuSpire(work,name,x,y,z,w,d,height,neck,lift,rolls){
  const {mat,put,geo,roundBeam}=work;
  const {cos,pow,PI,abs}=Math;
  const jade=0x326257,green=0x275048,brass=0xc39357;
  const corners=[[-w,d],[w,d],[w,-d],[-w,-d]];
  const ends=neck.map(r=>Math.max(r,.09));
  function point(edge,u,t,dx=0){
    const [a,b]=corners[edge],[c,e]=corners[(edge+1)%4];
    const v=(a+(c-a)*u)/w,k=(b+(e-b)*u)/d;
    const spread=1-Math.pow(t,.37);
    const lip=lift*pow(abs(v*k),5.5)*pow(1-t,4.7);
    return [v*(ends[0]+(w-ends[0])*spread+dx),
      height*t+lip+dx*.53,k*(ends[1]+(d-ends[1])*spread+dx)];
  }
  const pos=[],uv=[],faces=[];
  for(let edge=0;edge<4;edge++){
    const count=Math.round(rolls*(edge%2?d/w:1)),cols=4*count,steps=15;
    for(let i=0;i<=steps;i++){
      const t=pow(i/steps,1.951);
      for(let j=0;j<=cols;j++){
        const s=j/cols,index=pos.length/3,flute=.046*(1+cos(s*count*2*PI))*(1-.65*t);
        pos.push(...point(edge,s,t,flute));uv.push(s*count,(1-t)*height);
        if(i&&j)faces.push(index-cols-2,index-cols-1,index,index-cols-2,index,index-1);
      }
    }
    const p=(s,t)=>point(edge,s,t).map((v,i)=>v+[x,y,z][i]);
    for(let j=0;j<count;j++){
      const a=p(j/count,0),b=p((j+1)/count,0);
      roundBeam(a,b,.137,0x602f20,mat.lacquer);
      const h=point(edge,j/count,0,.052);
      put('pin',x+h[0],y+h[1],z+h[2],.163,.126,.163,brass,mat.gilt,edge*PI/2,0,PI/2);
    }
    for(let j=0;j<steps;j++){
      const at=i=>point(edge,0,(i/steps)**1.951,.111).map((v,k)=>v+[x,y,z][k]);
      roundBeam(at(j),at(j+1),.115,green,mat.glaze,'pin');
    }
    const tip=p(0,0);
    const [sx,sz]=corners[edge];
    roundBeam([tip[0]-.06*sx,tip[1]-.17,tip[2]-.06*sz],
      [tip[0]+.072*sx,tip[1]+.386,tip[2]+.072*sz],.109,brass,mat.gilt,'cap');
  }
  geo[name]=work.surfaceGeometry(pos,uv,faces);
  work.sheets.add(name);
  put(name,x,y,z,1,1,1,jade,mat.glaze);
  const [a,b]=ends;
  put('plate',x,y+height,z,a*2+.228,.184,b*2+.228,green,mat.glaze);
  put('plate',x,y+height+.086,z,a*2+.2,.087,b*2+.2,brass,mat.gilt);
  for(const s of [-1,1])put('cap',x+s*a,y+height+.188,z,.167,.525,.183,brass,mat.gilt,0,-s*.59);
}

// Roof lengths differ at the four openings. Keep the roll tile spacing
// constant and return the skin over the lip to meet the timber soffit.
function yanwuPitch(work,name,X,y,Z,yaw,width,run,rise,lift,small=false){
  const {geo,mat,patch,sides,roundBeam}=work;
  const {min,max,round,abs,cos,PI}=Math;
  const n=round(width/(small?.229:.298));
  const pine=0x26433e,celadon=0x557759,bronze=0x896038;
  const oxblood=0x692d23,walnut=0x492824,red=0x8e3f2a;
  const sweep=x=>lift*max(0,1-(.5-abs(x))*width/(small?1.06:1.75))**3;
  const profile=(x,t)=>rise*(1-t)**1.62+sweep(x)*(.09+.91*t*t);
  const lining=name+'Soffit',rows=small?5:6;
  if(!geo[name]){
    patch(name,n*6,rows+1,(s,v)=>{
      const x=s-.5,t=min(1,v*(rows+1)/rows),cap=cos(2*PI*s*n);
      const tile=v===1?-.112:.015+.052*max(0,cap)**.68+.016*cap;
      return [x*width,profile(x,t)+tile,t*run,s*n,t*run/.32];
    },false);
    patch(lining,24,rows,(s,t)=>{
      const x=.5-s;
      return [x*width,profile(x,t)-.112,t*run,x*width,t*run];
    },false);
  }
  const ridge=courtBay(work,X,Z,yaw);
  ridge.lay('rail',0,y+rise+.029,0,width,.181,.292,pine,mat.glaze);
  roundBeam(ridge.at(-width/2,y+rise+.124,0),ridge.at(width/2,y+rise+.124,0),
    small?.082:.118,0x446552,mat.glaze,'pole');
  for(const side of sides){
    const face=courtBay(work,X,Z,yaw+(side===1?0:PI));
    const edge=(x,t=1,h=0,z=0)=>face.at(x*width,y+profile(x,t)+h,t*run+z);
    face.lay(name,0,y,0,1,1,1,small?0x507353:celadon,mat.glaze);
    face.lay(lining,0,y,0,1,1,1,walnut,mat.lacquer);
    // The eave purlin sits on the projecting bracket arms. Its rounded
    // fascia and the drip ends follow the same upward sweep as the pans.
    face.lay('rail',0,y-.205,run-.31,width,.232,.21,oxblood,mat.lacquer);
    for(let j=0;j<24;j++){
      const a=j/24-.5,b=a+1/24;
      roundBeam(edge(a,1,-.126,-.045),edge(b,1,-.126,-.045),.085,red,mat.lacquer);
      roundBeam(edge(a,1,-.198,-.047),edge(b,1,-.198,-.047),.03,bronze,mat.gilt);
    }
    for(let j=0;j<n;j++){
      const x=(j+.5)/n-.5;
      face.lay('shield',x*width,y+profile(x,1)-.064,run-.012,width/n*.76,.161,.064,pine,mat.glaze);
      if(j>0){
        const q=j/n-.5;
        face.lay('pin',q*width,y+profile(q,1)+.004,run-.013,.135,.082,.135,pine,mat.glaze,0,PI/2);
      }
      if(!(j%2))roundBeam(edge(x,.61,-.162),edge(x,1,-.153,-.118),.051,red,mat.lacquer,'pin');
    }
  }
  return profile;
}

// Both slopes have the same outer curve. Return the tiles around that
// curve and down to the square bracket course. A flat slab at eave height
// would cut through the middle of every concave slope in the aerial view.
function yanwuStreetRoofs(work,far=false){
  const prefix=far?'ywFar':'ywNear',fascia=prefix+'Fascia';
  return createHipRoofs({
    ...work,tiles:far?0x425955:0x426658,wine:0x582e26,red:0x924733,brass:far?0x9d7951:0xc38d48,
    mat:{...work.mat,tile:work.mat.glaze,metal:work.mat.gilt},
    patch(name,cols,rows,point){
      const count=far?8:cols;
      work.patch(prefix+name,count,far?3:rows,point);
      if(name==='hipFront')work.patch(fascia,count,2,(u,v)=>{
        const [x,y,z]=point(u,1);
        const span=v===1?.851:1;
        return [x*span,v===1?-.083:y-.109*v,z*span,u*25,v*1.1];
      },false);
    },
    put(name,x,y,z,w,h,d,c,k,turn){
      if(!name.startsWith('hip'))return work.put(name,x,y,z,w,h,d,c,k,turn);
      work.put(prefix+name,x,y,z,w,h,d,c,k,turn);
      work.put(fascia,x,y,z,w,h,d,0x743c2e,work.mat.lacquer,turn);
    }
  });
}

function yanwuHip(work,...args){
  if(!work.streetHip)work.streetHip=yanwuStreetRoofs(work);
  work.streetHip(...args);
}
