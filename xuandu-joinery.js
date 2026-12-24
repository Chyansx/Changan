// Keep the full turned profile at each repeated post. The smaller parts
// do not need the same number of sides as a metre-wide stone pedestal.
function xuanduProfiles(work){
  const {T,geo}=work;
  for(const key of ['foot','collar','moulding']){
    const source=geo[key];
    geo[key]=new T.LatheGeometry(source.parameters.points,key==='foot'?24:20);
    geo[key].normalizeNormals();
    source.dispose();
  }
}

// A hip, its underside and the stepped eave share the same edge function.
// Each geometry key denotes one immutable profile. Repeat bays reuse it.
function xuanduRoof(work,name,x,y,z,yaw,w,d,rise,lift,options={}){
  const {PI,sin,cos,abs,max,min}=Math,{T,mat,geo,put,sides}=work;
  const p=xuanduPaint,{ridge=max(.17,w-.76*d),wave=0,span=w*.235,
    grade=1,colour=p.slate,trim=p.brass,finials=15,tilt=0,abut,rimSegments=9}=options;
  const {at,lay}=courtBay(work,x,z,yaw),key='xtRoof'+name;
  const a=.5*w,b=.5*d,R=.5*ridge;
  const thick=min(.336,max(.123,.035*d)),sweep=min(.46*a,.5*b,4.76);
  const corner=[[-a,b],[a,b],[a,-b],[-a,-b]];
  function roof(j,u,t){
    const [x0,z0]=corner[j],[x1,z1]=corner[(j+1)%4];
    const X=x0+(x1-x0)*u,Z=z0+(z1-z0)*u;
    const run=1-t;
    const flare=max(0,1-max(a-abs(X),b-abs(Z))/sweep);
    const U=X*(run+t*R/a),D=Z*(run+t*.036/b);
    const swell=wave*max(0,1-(U/span)**2)**2;
    const h=rise*t*(.328+.672*t**1.458)+lift*(flare**2.483*run**2.663+.071*t*abs(X/a)**4);
    return [U,h+swell*(.172+.828*run**1.53)+tilt*t*X/a+(abut?abut(U,D):0),D];
  }
  const placed=(point,h=0)=>[point[0],point[1]+h,point[2]];
  if(!geo[key]){
    // Join the four faces in each finish. Cut tile flutes by the hip
    // instead of compressing every tile into the end of the ridge.
    function sheet(suffix,mode){
      const xyz=[],uv=[],index=[];
      for(let j=0;j<4;j++){
        const width=j%2?d:w,rolls=Math.ceil(width/(grade===2?.314:.39));
        const n=mode===1||grade===0?Math.max(12,Math.ceil(width*1.7)):rolls*(grade===2?5:3);
        const rows=mode===2?2:mode===1?grade===0?3:5:[5,8,10][grade];
        for(let l=0;l<=rows;l++){
          const t=mode===2?0:l/rows;
          for(let k=0;k<=n;k++){
            const [X,Y,Z]=roof(j,k/n,t),a=xyz.length/3;
            const channel=((j%2?Z:X)/width+.5)*rolls;
            const tile=grade===0?.012:(.015+.041*max(0,cos(2*PI*channel))**.64)*(1-t*.48);
            const offset=mode===1?-thick:mode===2?(l===0?tile:l===1?-.034:-thick):tile;
            xyz.push(X,Y+offset,Z);
            uv.push(channel,mode===2?l/2:t*Math.max(3,b/.331));
            if(l&&k){
              const i=a-n-2;
              if(mode===0)index.push(i,a,a-1,i,i+1,a);
              else index.push(i,a-1,a,i,a,i+1);
            }
          }
        }
      }
      geo[key+suffix]=work.surfaceGeometry(xyz,uv,index);
      work.sheets.add(key+suffix);
    }
    sheet('',0);sheet('Lining',1);sheet('Lip',2);
  }
  lay(key,0,y,0,1,1,1,colour,mat.glaze);
  lay(key+'Lining',0,y,0,1,1,1,p.wood,mat.oak);
  lay(key+'Lip',0,y,0,1,1,1,p.soot,mat.inkwood);
  // Adjacent courses share a cross-section even around the turned corners.
  // Open cylinder ends here would leave slits visible against the sky.
  const ribs=new Map();
  function trace(f,n,r,col,k){
    const id=key+'Fillet'+k+'_'+col.toString(16);
    if(!ribs.has(id))ribs.set(id,{col,k,xyz:[],uv:[],idx:[]});
    if(geo[id])return;
    const {xyz,uv,idx}=ribs.get(id);
    const axis=new T.Vector3(),side=axis.clone(),up=axis.clone();
    const sides=grade?8:5;
    for(let j=0;j<=n;j++){
      const t=j/n,[X,Y,Z]=f(t),radius=typeof r==='function'?r(t):r;
      axis.fromArray(f(min(1,t+.002))).sub(up.fromArray(f(max(0,t-.002)))).normalize();
      side.set(axis.z,0,-axis.x).normalize();
      up.crossVectors(axis,side);
      const base=xyz.length/3;
      for(let i=0;i<sides;i++){
        const a=i*PI*2/sides,u=cos(a)*radius,v=sin(a)*radius;
        xyz.push(X+side.x*u+up.x*v,Y+up.y*v,Z+side.z*u+up.z*v);
        uv.push(i/sides,t);
        if(j){
          const m=base+i,l=base+(i+1)%sides;
          idx.push(m-sides,l-sides,l,m-sides,l,m);
        }
      }
    }
  }
  for(let j=0;j<4;j++){
    const l=j%2?d:w,n=grade===0?rimSegments:Math.max(18,Math.ceil(l*1.8));
    trace(t=>placed(roof(j,0,t),.063),grade?14:6,.112,trim,mat.gilt);
    trace(t=>placed(roof(j,t,0),-.036),n,.065,trim,mat.gilt);
    if(grade){
      trace(t=>placed(roof(j,t,0),-thick+.012),n,.071,p.teak,mat.oak);
      if(grade===2||j%2===0){
        const count=Math.ceil(l/(grade===2?.314:.39));
        for(let k=1;k<count;k++){
          const pt=roof(j,k/count,0);
          const X=pt[0]+.034*sin(j*PI/2),Z=pt[2]+.034*cos(j*PI/2);
          put('pin',...at(X,y+pt[1]-.072,Z),.143,.129,.143,p.iron,mat.bronze,yaw+j*PI/2,0,PI/2);
          if(grade===2)put('bead',...at(X+.062*sin(j*PI/2),y+pt[1]-.068,Z+.062*cos(j*PI/2)),
            .074,.074,.034,trim,mat.gilt,yaw+j*PI/2);
        }
      }
    }
    if(finials&(1<<j)){
      const [X,H,Z]=roof(j,0,0),q=min(1,.108*w+.084*d);
      const horn=t=>[X+Math.sign(X)*t*.532*q,H+.046+.71*t**1.54*q,Z+Math.sign(Z)*t*.375*q];
      trace(horn,grade?8:3,t=>q*(.096-.095*t**2.03),trim,mat.gilt);
    }
  }
  const crest=(t,h=0)=>{
    const X=(2*t-1)*R;
    return [X,rise+h+.063+lift*.071*abs(2*t-1)**4+wave*.172*max(0,1-(X/span)**2)**2+tilt*(2*t-1),0];
  };
  trace(t=>crest(t),grade?22:7,.159,trim,mat.gilt);
  if(grade)trace(t=>crest(t,.094),22,.081,p.gold,mat.gilt);
  for(const s of sides){
    const base=crest((s+1)/2),scale=min(1,.101*w+.059*d);
    const fin=t=>[s*(R+.602*t*scale),base[1]+.679*t**1.44*scale,0];
    trace(fin,grade?7:3,t=>.158*(1-.993*t**1.59)*scale,trim,mat.gilt);
    if(grade){
      const curl=t=>[s*(R-.151+.749*t*scale),base[1]+.307*sin(PI*t)+.503*t*scale,.024];
      trace(curl,8,t=>.075*(1-.96*t),trim,mat.gilt);
    }
  }
  for(const [key,{xyz,uv,idx,col,k}]of ribs){
    if(!geo[key])geo[key]=work.surfaceGeometry(xyz,uv,idx);
    lay(key,0,y,0,1,1,1,col,k);
  }
}

// A stone plinth remains visible beneath the lacquer skirt and its metal ring.
function xuanduPost(work,x,y,z,h,r=.221,c=xuanduPaint.wood){
  const {put,mat}=work,p=xuanduPaint,scale=r/.236;
  put('shaft',x,y+h*.5,z,2*r,h,2*r,c,mat.oak);
  put('foot',x,y,z,scale,scale,scale,p.stone,mat.ashlar);
  put('collar',x,y+.286*scale,z,scale,scale,scale,p.iron,mat.bronze);
  for(const dy of [.569*scale,.679*scale,h-.147*scale,h-.504*scale]){
    put('moulding',x,y+dy,z,scale,scale,scale,p.brass,mat.gilt);
  }
}

// Local coordinates for the angled residence. World-sized turned pieces and
// custom sheets share the same joinery datum as the ends of curved rails.
function xuanduLocalKit(work,at,yaw){
  const put=(shape,x,y,z,w,h,d,col,k,turn=0,roll=0,pitch=0)=>
    work.put(shape,...at(x,y,z),w,h,d,col,k,yaw+turn,roll,pitch);
  return {...work,at,put,box:(...args)=>put('box',...args),
    beam:(x,y,z,u,v,d,...args)=>work.beam(...at(x,y,z),...at(u,v,d),...args),
    post:(x,y,z,...args)=>xuanduPost(work,...at(x,y,z),...args),
    roundBeam:(a,b,...args)=>work.roundBeam(at(...a),at(...b),...args),
    line:(fn,...args)=>work.line(t=>at(...fn(t)),...args),
    halo:(x,y,z,...args)=>work.halo(...at(x,y,z),...args)
  };
}

function xuanduHomeKit(work,study=false){
  return xuanduLocalKit(work,study?xuanduStudyPoint:xuanduHomePoint,xuanduPlan.home.yaw);
}

function xuanduHillKit(work){
  return xuanduLocalKit(work,xuanduHillPoint,xuanduPlan.hill.yaw);
}
