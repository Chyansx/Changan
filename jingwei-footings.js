// The per-vertex bake resolves recesses inside each assembly. The long
// slabs have very few vertices, so project soft occlusion from neighbouring
// furniture into a separate one-channel floor map, once on entering.
function jingweiFootings(T){
  const {abs,max,min,round,SQRT1_2}=Math;
  const p=jingweiPlan,rate=32,width=28*rate,height=50*rate;
  const data=new Uint8Array(width*height).fill(255);
  function cast(x,z,w,d,spread,weight,cut=0){
    const l=Math.max(0,Math.floor((x+14-w-spread)*rate));
    const r=Math.min(width,Math.ceil((x+14+w+spread)*rate));
    const a=Math.max(0,Math.floor((z+25-d-spread)*rate));
    const b=Math.min(height,Math.ceil((z+25+d+spread)*rate));
    for(let j=a;j<b;j++){
      const dz=abs((j+.5)/rate-z-25)-d;
      for(let i=l;i<r;i++){
        const dx=abs((i+.5)/rate-x-14)-w;
        const edge=max(dx,dz,(dx+dz+cut)*SQRT1_2);
        const t=max(0,min(edge/spread,1));
        const shadow=1-weight*(1-t*t*(3-2*t));
        data[j*width+i]=round(data[j*width+i]*shadow);
      }
    }
  }
  for(const [x,z] of p.piers){
    cast(x,z,1.296,1.25,1.058,.44,.574);
    cast(x,z,1.314,1.263,.273,.72,.585);
  }
  for(const [x,z] of p.sentries){
    cast(x,z,.383,.383,.792,.745,.237);
    for(const s of [-1,1])for(const t of [-1,1])cast(x+.376*s,z+.376*t,.051,.051,.156,.692);
  }
  for(const [x,z] of p.desks){
    cast(x,z,1.119,1.099,.796,.758);
    for(const s of [-1,1]){
      const a=x+s*p.chairReach;
      cast(a,z+.044,.324,.372,.38,.596,.084);
      for(const h of [-1,1])for(const v of [-1,1]){
        cast(a+h*.226,z+.044+v*.307,.027,.027,.108,.657);
        cast(x+s*(p.seam/2+p.deskWidth/2)+h*(p.deskWidth/2-.126),
          z+v*(p.deskRun/2-.134),.041,.041,.197,.788);
      }
    }
  }
  for(const [i,s,v] of p.hampers){
    const [x,z]=p.desks[i];
    cast(x+1.562*s,z+v,.169,.169,.195,.756);
  }
  for(const [i,s,v] of p.trays){
    const [x,z]=p.desks[i];
    cast(x+1.791*s,z+v,.305,.209,.272,.561);
  }
  for(const [x,z] of p.sideDesks){
    const s=Math.sign(x);
    cast(x,z,.514,1.456,.581,.737);
    cast(s*10.501,z,.316,.291,.327,.573);
    cast(s*10.03,z-2.067,.24,.254,.266,.727);
  }
  for(const [x,z] of p.shelves)cast(x,z-.312,1.25,.408,.59,.78);
  for(const [x,z] of p.chests)cast(x,z,.339,.542,.361,.687);
  for(const [x,z] of p.lowLights)cast(x,z,.35,.34,.31,.736);
  for(const [x,z] of p.readingPoles)cast(x,z,.128,.128,.207,.712,.065);
  for(const s of [-1,1])cast(p.head+s*((p.wingOuter+p.wingTip)/2+.166),p.wingZ,
    (p.wingOuter-p.wingTip)/2-.057,.389,.526,.652);
  cast(p.head,p.clerkZ,1.63,.399,.553,.581);
  cast(p.head,p.clerkZ+.699,.638,.184,.314,.53);
  cast(p.head,-22.99,.37,.277,.334,.599);
  const texture=new T.DataTexture(data,width,height,T.RedFormat);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
