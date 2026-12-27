// The west side of the triangular well has a different rake from the
// street side. No floor projects into the void below the two handrails.
function guishiFloor(x,z){
  const {rail:[a,b],wharf:w,landing,inn,stair,market:m,court:c,terrace:t}=guishiPlan;
  const {abs,min,max}=Math;
  const climb=(run,depth,height,count)=>height*min(1,max(0,run/depth+.5/count));
  if(z>w.south||x<w.west||x>w.east||z<m.end-t.depth)return NaN;
  if(z>=w.north){
    if(x>a[0]&&x<b[0]){
      const f=(x-b[0])/(a[0]-b[0]);
      if(z>b[1]+(a[1]-b[1])*f&&z<b[1]+(w.corner-b[1])*f)return NaN;
    }
    const length=stair.tread*stair.count,run=stair.z-z;
    if(run>=0&&run<length){
      const u=x-stair.x-run*stair.skew;
      if(u>=0&&u<=stair.width)return climb(run,length,inn.deck,stair.count);
    }
    if(run>=length&&run<length+landing.depth&&x>=landing.left&&x<=landing.right)return inn.deck;
    return 0;
  }
  if(x<t.left||x>t.right)return NaN;
  if(z<=m.end){
    if(x<=t.top)return m.high;
    if(x>=t.foot)return c.high;
    return m.high-climb(x-t.top,t.foot-t.top,m.high-c.high,t.steps);
  }
  if(z<m.z&&abs(x-m.x-(m.z-z)*m.drift)<=m.width/2)
    return climb(m.z-z,m.z-m.end,m.high,m.steps);
  if(z<c.z&&abs(x-c.x)<=c.width/2)return climb(c.z-z,c.z-c.end,c.high,c.steps);
  return 0;
}

function createGuishiWalk(paths){
  // The high shots descend to walking height before the first awnings.
  return createTerraceWalk(paths,guishiFloor,guishiPlan.eye,'诡市',.442);
}

// A leg or a column masks more light at the foot than a crate held
// clear of the planks. Mip levels give a static penumbra in deck space.
// Values are stored as spans rather than a second uncompressed image.
function guishiGroundContact(T,cache){
  const {width,height}=cache,spans=atob(cache.shade);
  const bytes=new Uint8Array(width*height);
  let p=0;
  for(let i=0;i<spans.length;i+=3){
    const end=p+spans.charCodeAt(i)+256*spans.charCodeAt(i+1);
    bytes.fill(spans.charCodeAt(i+2),p,end);
    p=end;
  }
  if(p!==bytes.length)throw Error('诡市栈道数据不完整');
  const map=new T.DataTexture(bytes,width,height,T.RedFormat);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}
