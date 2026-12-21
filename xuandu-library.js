// The desk and the cabinets share paper, bindings and pens. Build a small
// set of warped forms in book space, then instance them at the measured size.
function xuanduStationery(a){
  const {geo,mat,roundBeam,surfaceGeometry}=a;
  const {abs,sin,cos,PI,exp}=Math;
  const ivory=0xe7d8b7;

  // Perimeters split away from the face keep the thin cut edge sharp.
  // The atlas belongs to the upper face only. Page ends cannot acquire
  // a second copy of the writing when viewed level with the table.
  function boards(name,draw){
    if(geo[name])return;
    const xyz=[],uv=[],index=[];
    function grid(w,h,sample,flip=false,rect){
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const k=xyz.length/3,u=i/w,v=j/h;
        xyz.push(...sample(u,v));
        if(rect)uv.push((rect[0]+u*rect[2])/2048,(rect[1]+v*rect[3])/2048);
        else uv.push(u,v);
        if(i&&j){
          const b=k-w-2;
          if(flip)index.push(b,k,b+w+1,b,b+1,k);
          else index.push(b,b+w+1,k,b,k,b+1);
        }
      }
    }
    function slab(n,m,point,rect,steps=1,top=true,bottom=true){
      const blank=rect&&[2,2,0,0];
      if(top)grid(n,m,(u,v)=>point(u,v,1),false,rect);
      if(bottom)grid(n,m,(u,v)=>point(u,v,0),true,blank);
      grid(n,steps,(u,h)=>point(u,0,h),false,blank);
      grid(m,steps,(v,h)=>point(1,v,h),false,blank);
      grid(n,steps,(u,h)=>point(1-u,1,h),false,blank);
      grid(m,steps,(v,h)=>point(0,1-v,h),false,blank);
    }
    draw(slab,grid);
    geo[name]=surfaceGeometry(xyz,uv,index);
  }
  const board=(name,...args)=>boards(name,slab=>slab(...args));

  // Return over the punched binding, round the spine and through the
  // fore and aft end holes. Continuous bends keep the cotton thread round.
  function stitching(name,top,count){
    if(geo[name])return;
    const xyz=[],uv=[],idx=[],N=6;
    function run(samples){
      for(let j=0;j<samples.length;j++){
        const p=samples[j],b=samples[j?j-1:j],c=samples[j+1]||p;
        // Work in metres when turning from the board onto its narrow edge.
        const axis=new a.T.Vector3(c[0]-b[0],(c[1]-b[1])*.094,(c[2]-b[2])*1.18).normalize();
        const u=new a.T.Vector3();
        if(abs(axis.z)<.81)u.set(0,0,1);
        else u.set(1,0,0);
        const v=new a.T.Vector3().crossVectors(axis,u).normalize();
        u.crossVectors(v,axis);
        const start=xyz.length/3;
        for(let i=0;i<N;i++){
          const r=.00262,t=i*2*PI/N,f=r*cos(t),g=r*sin(t);
          xyz.push(p[0]+u.x*f+v.x*g,p[1]+(u.y*f+v.y*g)/.094,p[2]+(u.z*f+v.z*g)/1.18);
          uv.push(i/N,j);
          if(!j)continue;
          const h=start+i,l=start+(i+1)%N;
          idx.push(h-N,l-N,h,h,l-N,l);
        }
      }
    }
    const leg=.433;
    const holes=Array.from({length:count},(_,i)=>-.446+i*.892/(count-1));
    const level=z=>top(leg,z)+.021;
    const row=[];
    for(const [i,z] of holes.entries()){
      const y=level(z);
      if(i){
        const prev=holes[i-1];
        for(let j=1;j<5;j++){
          const v=prev+(z-prev)*j/5;
          row.push([leg+.0011*sin(v*21),level(v)+.012,v]);
        }
      }
      row.push([leg,i?y:y-.057,z-.0036],[leg,y-.019,z],
        [leg,i===count-1?y-.057:y,z+.0036]);
      run([[leg-.003,y-.067,z],[leg+.002,y+.012,z],[leg+.012,y+.017,z],
        [.479,top(.479,z)+.026,z],[.496,top(.496,z)+.02,z],[.502,top(.5,z)-.028,z],
        [.503,.169,z],[.5,.081,z],[.488,.038,z],[.468,.066,z]]);
    }
    for(const s of [-1,1]){
      const z=s*.446,h=level(z),t=top(leg,s*.5);
      run([[leg+.004,h-.086,z],[leg+.005,h+.024,z+s*.007],[leg+.006,t+.025,s*.489],
        [leg+.005,t+.005,s*.499],[leg+.003,t-.108,s*.502],[leg+.001,.123,s*.495]]);
    }
    run(row);
    geo[name]=surfaceGeometry(xyz,uv,idx);
  }

  function volume(x,y,z,w,d,h,yaw,colour,title=0,exposed=true){
    const variant=title%3,phase=variant*2.17;
    const {at,lay}=courtBay(a,x,z,yaw);
    const set=(name,col,k)=>lay(name,0,y,0,w,h,d,col,k);
    // Folded paper swells at the fore-edge. The thread compresses a narrow
    // trough and the outside corners of the silk cover turn up a little.
    function top(x,z){
      const e=(.5-x)**4;
      const dip=exp(-(((x-.434)*21)**2));
      return .978-.081*dip-.026*x+.026*sin(9*z+phase+3*x)
        +e*(.023+.065*(2*z)**4+.034*sin(14*z+phase));
    }
    const warp=(x,z)=>.017*sin(11*z+5*x+phase)+.039*(x-.5)**4;
    const key='xtVol'+variant;
    const cols=12,rows=7;
    boards(key+'Wrapper',slab=>{
      for(const s of [-1,1])slab(cols,rows,(u,v,f)=>{
        // Give the compressed margin more samples than the centre.
        const x=.5-(1-u)**1.37,z=v-.5;
        const bend=warp(x,z),front=s>0?top(x,z):.008+.56*bend;
        const trim=(2*z)**8*(2*x)**8;
        return [x*(1-.021*trim),front+.067*(s>0?f-1:f),z*(1-.016*trim)];
      });
      // Narrow silk guards on the two ends of the sewn edge.
      for(const s of [-1,1])slab(3,3,(u,v,f)=>{
        const x=.449+.0521*u,z=s*.433+(v-.5)*.135;
        const bend=(2*z)**8*(2*u-1)**6;
        return [x-.0027*bend,.022+f*(top(x,z)-.038),z-s*.0023*bend];
      });
    });
    set(key+'Wrapper',colour,mat.cover);
    // Folded packets, each with a separate uneven cut, share one batch.
    // Common seams line up, with no hidden faces between packets.
    boards(key+'Pages',slab=>{
      const packets=7;
      // Vary the thickness of the folded sections, while sampling the
      // same seam from either side. The first and last edges stay fixed.
      const cut=i=>i/packets+.038*sin(PI*i/packets)*sin(2.72*i+phase);
      for(let i=0;i<packets;i++)slab(cols,rows,(u,v,f)=>{
        const x=.5-(1-u)**1.37,z=v-.5,n=(1-f)*cut(i)+f*cut(i+1);
        const pitch=phase+4.384*i;
        const edge=sin(PI*f)*(.47+.25*sin(pitch+5*z+2*x));
        const fore=x*(.977+.0031*edge+.0026*cos(phase+12.4*n+13*z)+.0016*sin(34.1*n+3*z));
        const end=z*(.977+.0027*edge+.0023*sin(13*x+phase+15.2*n)+.0017*cos(27.5*n+6*x));
        const base=.067+.56*warp(x,z);
        const height=base+(top(fore,end)-.061-base)*n;
        return [fore,height+.007*edge*sin(pitch+17*u),end];
      },null,2,i===packets-1,!i);
    });
    set(key+'Pages',variant===1?0xd4c19e:variant===2?0xdacba9:0xe0d4b8,mat.paperEdge);
    stitching(key+'Thread',top,variant===2?6:4);
    set(key+'Thread',0xdfcda1,mat.cotton);
    if(exposed){
      const id='xtVolSlip'+title;
      board(id,3,10,(u,v,f)=>{
        const x=-.422+.117*u+.005*v,z=-.407+.501*v-.002*u;
        return [x,top(x,z)+.023*f+.006*sin(PI*v),z];
      },[1540+title*63,1120,58,296]);
      set(id,ivory,mat.print);
      const n=variant===2?6:4;
      for(let i=0;i<n;i++){
        const v=-.446+i*.892/(n-1);
        lay('bead',.433*w,y+h*(top(.433,v)+.004),v*d,.0051,.0013,.0045,0x42362b,mat.folio);
      }
    }
    return {y:y+h,at,lay,top:(u,v)=>y+h*top(u/w,v/d)};
  }

  // The point is a turned bundle, not a straight cone. The guard hairs
  // narrow at different rates and lean with the ink-laden centre.
  function brush(A,B,r,c,tuft){
    const pt=t=>A.map((x,i)=>x+t*(B[i]-x));
    const part=(u,v,w,col,k,shape='pole')=>roundBeam(pt(u),pt(v),r*w,col,k,shape);
    part(.014,.769,.976,c,mat.bamboo);
    part(0,.047,1.034,0x352923,mat.inkwood);
    part(.695,.741,1.023,0x6d3627,mat.lacquer);
    for(const u of [.05,.683,.729])part(u,u+.007,1.042,0xcba365,mat.gilt);
    part(.735,.811,1.051,0x352825,mat.inkwood);
    part(.792,.808,1.093,0x89653e,mat.bronze);
    const form=[[.427,0],[.465,.076],[.481,.173],[.468,.297],[.412,.428],
      [.314,.573],[.237,.68],[.139,.79],[.058,.906],[.006,1]];
    const lean=t=>.074*t*t-.289*t*t*t;
    const id='xtTuft';
    if(!geo[id]){
      a.turned(id,form.map(([x,t])=>[x,t-.5]),36);
      const g=geo[id],{position,uv}=g.attributes;
      for(let i=0;i<position.count;i++){
        const t=position.getY(i)+.5,u=uv.getX(i),ripple=1+.008*sin(u*18*PI+t*6);
        position.setX(i,position.getX(i)*ripple+lean(t));
        position.setZ(i,position.getZ(i)*ripple);
        uv.setY(i,t);
      }
      g.computeVertexNormals();
      // The occasional flyaway catches a fine line of skylight.
      boards(id+'Strands',(_,grid)=>{
        for(let j=0;j<23;j++){
          grid(3,form.length-1,(u,v)=>{
            const [r,t]=form[Math.round(v*(form.length-1))];
            const phi=2.4*j+.237*t,w=.0065*(1.17-1.11*t);
            const d=r+.021*sin(PI*t)*(1.27+sin(2.23*j))+.039*t*t*sin(1.63*j);
            return [lean(t)+d*sin(phi)+w*sin(2*PI*u),t*(.936+.051*sin(4.227*j))-.5,
              d*cos(phi)+w*cos(2*PI*u)];
          },true);
        }
      });
    }
    part(.803,1,1.127,tuft,mat.bristle,id);
    part(.803,1,1.127,tuft,mat.bristle,id+'Strands');
  }
  // A cut roll has a paper spiral around the core. Axle and bands use the
  // same polygon count, so narrow bindings cannot dip below the paper.
  function roll(A,B,r,col){
    if(!geo.xtPaperRoll){
      geo.xtPaperRoll=new a.T.CylinderGeometry(.5,.5,1,36);
      geo.xtPaperTie=new a.T.CylinderGeometry(.5,.5,1,36,1,true);
      const {normal,uv}=geo.xtPaperRoll.attributes;
      for(let i=0;i<uv.count;i++){
        if(abs(normal.getY(i))>.9)uv.setX(i,2+uv.getX(i));
      }
    }
    const pt=t=>A.map((v,i)=>v+(B[i]-v)*t);
    roundBeam(A,B,r,col,mat.roll,'xtPaperRoll');
    return (u,v,colour,kind=mat.cotton)=>
      roundBeam(pt(u),pt(v),r+.00062,colour,kind,'xtPaperTie');
  }
  // Two close hanging ornaments share a finer shape than the distant eaves.
  geo.xtJewel??=new a.T.SphereGeometry(.5,24,16);
  function pendant(lay,x,y,z,size,dye,thread){
    if(!geo.xtPendant){
      silkTassel(a.T,geo,a.patch,'xtPendant','xtFringe',true);
      a.sheets.add('xtFringe');
    }
    for(const [name,col] of [['xtPendant',dye],['xtFringe',thread]])
      lay(name,x,y,z,...size,col,mat.fringe);
  }
  return {board,volume,brush,roll,pendant};
}
