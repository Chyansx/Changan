// Offsets along the face of the bay, then up, then out into the room.
// Holding all three at the same station keeps the seams closed at mitres.
function courtBay(work,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
  const lay=(shape,u,y,d,w,h,t,color,kind,roll=0,pitch=0)=>
    work.put(shape,...at(u,y,d),w,h,t,color,kind,yaw,roll,pitch);
  return {at,lay};
}

// Coloured ribs and flush inlays follow the same curved casting. Width,
// thickness and twist are measured across the spine, not in screen space.
// Branches of one finish share a mesh, including the bevels on the reverse.
function courtCasting(work,prefix){
  const {T,geo,mat,put,surfaceGeometry}=work;
  const {sin,cos,hypot,abs,min,PI}=Math;
  const batches=new Map();
  const round=Array.from({length:12},(_,i)=>[cos(i*PI/6),sin(i*PI/6)]);
  const crest=[[1,0],[.956,.33],[.83,.55],[.279,.921],[.072,.916],[0,1],[-.072,.916],
    [-.279,.921],[-.83,.55],[-.956,.33],[-1,0],[-.87,-.52],[-.337,-.913],[0,-1],[.337,-.913],[.87,-.52]];
  const shoulder=[[.072,.916],[.279,.921],[.83,.55],[.956,.33],[1,0]];
  function height(t){
    const u=abs(t);
    let a=0,b=1;
    for(const [x,y]of shoulder){
      if(u<=x)return b+(y-b)*(u-a)/(x-a);
      a=x;b=y;
    }
    return 0;
  }
  function cast(rows,section,color,kind){
    const key=prefix+kind+'_'+color.toString(16);
    if(!batches.has(key))batches.set(key,{positions:[],uv:[],faces:[],color,kind});
    const {positions,uv,faces}=batches.get(key);
    const n=section.length,base=positions.length/3;
    for(let i=0;i<rows.length;i++){
      const {c,u,v,w,d}=rows[i],k=positions.length/3;
      for(let j=0;j<n;j++){
        const [x,y]=section[j],a=w*x,b=d*y;
        positions.push(c.x+u.x*a+v.x*b,c.y+u.y*a+v.y*b,c.z+u.z*a+v.z*b);
        uv.push(j/n,i/(rows.length-1));
        if(i){
          const p=k+j,q=k+(j+1)%n;
          faces.push(p-n,p,q,p-n,q,q-n);
        }
      }
    }
    for(const i of [0,rows.length-1]){
      const {c}=rows[i],k=positions.length/3;
      positions.push(c.x,c.y,c.z);uv.push(.5,i===0?0:1);
      for(let j=0;j<n;j++){
        const a=base+n*i+j,b=base+n*i+(j+1)%n;
        if(i===0)faces.push(k,a,b);
        else faces.push(k,b,a);
      }
    }
  }
  // Each station is [x,y,z,half width,half depth,roll]. Adjacent stations
  // share the tangent, so the dark and gold faces meet along a smooth rim.
  function leaf(points,color,kind=mat.steel,edges=[],segments=4){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.379);
    const rows=[],end=points.length-1,count=end*segments;
    for(let i=0;i<=count;i++){
      const f=i/count,j=min(end-1,Math.floor(i/segments)),t=i/segments-j;
      const c=path.getPoint(f),tangent=path.getTangent(f);
      const tween=k=>(1-t)*(points[j][k]??0)+t*(points[j+1][k]??0);
      const w=tween(3),d=tween(4);
      const u=hypot(tangent.x,tangent.y)>.0001?
        new T.Vector3(tangent.y,-tangent.x,0).normalize():new T.Vector3(1,0,0);
      u.applyAxisAngle(tangent,tween(5));
      const v=new T.Vector3().crossVectors(u,tangent).normalize();
      rows.push({c,u,v,w,d});
    }
    cast(rows,crest,color,kind);
    for(const [offset,r,tint,metal=mat.gilt]of edges){
      const h=height(offset);
      const wire=rows.map(({c,u,v,w,d})=>{
        const radius=min(r,.229*w,.337*d);
        const p=c.clone().addScaledVector(u,w*offset).addScaledVector(v,d*h-.122*radius);
        return {c:p,u,v,w:radius,d:.791*radius};
      });
      cast(wire,round,tint,metal);
    }
  }
  // Turn the right half over the centre line without negative mesh scales.
  function pair(points,color,kind,edges=[],segments){
    leaf(points,color,kind,edges,segments);
    leaf(points.map(([x,y,z,w,d,a=0])=>[-x,y,z,w,d,-a]),color,kind,
      edges.map(([t,...rest])=>[-t,...rest]),segments);
  }
  function finish(x=0,y=0,z=0,yaw=0,scale=1){
    for(const [name,{positions,uv,faces,color,kind}]of batches){
      if(!geo[name])geo[name]=surfaceGeometry(positions,uv,faces);
      put(name,x,y,z,scale,scale,scale,color,kind,yaw);
    }
  }
  return {leaf,pair,finish};
}

// The sleeve, selvages and lower turn-back are part of the same sheet. The
// embroidery follows the face UVs around the folds, including on the reverse.
function courtSilk(work,kind){
  const {mat,put,patch,turned,roundBeam,sides}=work;
  const {sin,cos,PI,round,min,max}=Math;
  const steel=0x394053,brass=0xae7940,gold=0xdab272,ink=0x192344;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  // Three extra columns on each side turn a narrow allowance behind the face.
  const inset=[0,-.006,-.007,-.001],back=[0,.0035,.01,.015];
  function selvage(s,count,width){
    const i=round(s*(count+6))-3,k=max(0,-i,i-count);
    const u=max(0,min(1,i/count)),offset=(1-2*u)*inset[k];
    return {u,offset,returnDepth:back[k],tex:u+(1-2*u)*back[k]/width};
  }

  turned('gateSatinFerrule',[[.033,0],[.049,.009],[.05,.028],[.042,.038],
    [.045,.095],[.059,.107],[.057,.124],[.039,.135],[.011,.155]],14);
  function banner(id,x,bottom,z,w,ceiling,yaw,cut,setback,phase,colour=id%2?0x1d2d50:ink){
    const key='gateSatinFlag'+id,h=ceiling-bottom-.126,r=.048;
    const cols=30,rows=42,c=cos(yaw),s=sin(yaw);
    if(!work.geo[key])patch(key,cols+6,rows+14,(f,t)=>{
      const {u,offset,returnDepth,tex}=selvage(f,cols,w);
      const j=round(t*(rows+14))-3,v=max(0,min(1,j/rows));
      const q=2*u-1,free=ease((h*(1-v)-.18)/1.16);
      const drift=sin(PI*v)*free,depth=setback*ease(v);
      const X=(u-.5)*w+offset+.022*drift*cos(4*v+phase)-s*depth;
      let Y=h*v+(1-v)**3*(cut*q+.036*q*q+.017*sin(PI*3*q+phase)*q);
      // Long ridges carry most of the weight. Smaller creases die out at
      // the stitch line beneath the rod and open slightly at the free edge.
      const a=PI*q+.29*sin(4.1*v+phase)*q+.28*drift;
      const ridge=.047*sin(1.49*a+phase)+.017*sin(3.76*a-.57*v+phase);
      const crease=.009*cos(6.54*a+1.41*v+phase)+.024*q*q;
      let Z=c*depth+free*w*(ridge+crease)+.055*drift*sin(4*v+phase)-returnDepth;
      // Measure the embroidery in cloth widths. Narrow and tall standards
      // share the same proportions at the bottom without stretching the bud.
      let length=h*v;
      if(j<0){
        // Flatten the corner where the turned edges meet.
        Y+=(u===0||u===1)?.004*j:inset[-j];
        Z-=back[-j];
        length=back[-j];
      }else if(j>rows){
        // Wrap over the spindle, then draw the stitch back to the sheet.
        const row=j-rows,angle=min(8,row)*PI/8;
        const drop=[0,.074,.166,.236][max(0,row-8)];
        Y+=(r-returnDepth)*sin(angle)-drop;
        Z=c*depth-r+(r-returnDepth)*cos(angle);
        // Leave space for both selvages in the turned sleeve.
        if(row>8)Z+=(.059+.031*ease(min(u,1-u)*8))*ease(drop/.236);
        length=h+r*angle+drop;
      }
      return [X,Y,Z,tex,length/w];
    });
    put(key,x,bottom,z,1,1,1,colour,kind,yaw);

    const at=(u,dy=0)=>[x+c*u-s*r,bottom+h+dy,z+setback-s*u-c*r];
    const edge=w*.5;
    roundBeam(at(-edge-.115),at(edge+.115),.032,steel,mat.steel,'pole');
    for(const side of sides){
      const pin=side*(edge+.071);
      put('gateSatinFerrule',...at(side*(edge+.003)),1,1,1,brass,mat.gilt,yaw,-side*PI/2);
      put('stile',...at(pin,.079),.069,.169,.087,steel,mat.steel,yaw);
      put('plate',...at(pin,.125),.134,.042,.162,brass,mat.gilt,yaw);
      put('bead',...at(side*(edge+.154)),.042,.056,.056,gold,mat.gilt,yaw);
    }
    // The hem moves with the folds. A drop can hang from this exact point.
    const tip=work.geo[key].attributes.position,k=3*(cols+7)+cols/2+3;
    return [x+c*tip.getX(k)+s*tip.getZ(k),bottom+tip.getY(k),z+c*tip.getZ(k)-s*tip.getX(k)];
  }
  return {ease,selvage,banner};
}
