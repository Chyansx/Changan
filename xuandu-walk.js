// One walkable level per patch of ground. Use the actual triangulated banks
// except where a slab, floorboard or bridge carries the visitor. The walking
// surface of a stair goes through its tread centres, including the landings.
function xuanduFloor(survey,x,z){
  const {abs,hypot,min,max,sin,cos,atan2}=Math;
  const {hall,west,court,home,study,hill,ascent:a,crossing:b,weir:g}=xuanduPlan;
  const X=abs(x),Z=abs(z);
  const ramp=(t,len,h,n)=>h*min(1,max(0,1-t/len+.5/n));
  if(X<26.7&&Z<hall.front+hall.run){
    if(X<20.48&&Z<=hall.front){
      if(X>16.64&&abs(Z-7.25)<1.15)return hall.platform+ramp(20.48-X,3.84,2.86-hall.platform,9);
      return hall.platform;
    }
    if(X<hall.opening||z<0&&abs(X-17.76)<1.21)return ramp(Z-hall.front,hall.run,hall.platform,8);
    if(z< -10&&z>=-12.47&&X>12.56&&X<16.28)return hall.platform;
    if(X>=20.48&&z> -12.48&&z<9.98)return 2.86;
  }
  if(abs(z-court.z)<court.r){
    const r=hypot(x-court.x,z-court.z);
    if(r<court.r)return r<court.r-.369?.306:.153;
  }
  if(abs(x-b.x)<b.width*.5&&abs(z-b.z)<b.depth*.5)return xuanduBridgeHeight(z);
  if(abs(x-west.x)<11&&abs(z-west.z)<15){
    const u=z-west.z,d=west.x-x;
    if(u>=-2.82&&u<=5.97&&d>=-9.6&&d<=8.4)return west.deck;
    if(u>=-14.47&&u< -2.82&&(d>=1.27&&d<=7.98||d<=-4.58&&d>=-9.46))return west.deck;
    const off=max(d-8.4,-9.6-d);
    if(abs(u)<west.opening&&off<1.28)return ramp(off,1.28,west.deck,4);
    if(abs(d+1.01)<1.34&&u>5.97&&u<7.25)return ramp(u-5.97,1.28,west.deck,4);
    if(abs(d+1.68)<1.26&&u< -2.82&&u> -4.1)return ramp(-2.82-u,1.28,west.deck,4);
  }
  if(abs(x-a.x)<a.width/2&&z<=a.foot&&z>=xuanduSteps.at(-1).back){
    for(const step of xuanduSteps)if(z>=step.back){
      const up=max(0,z-step.front+a.tread*.5),down=max(0,step.back+a.tread*.5-z);
      return step.y+(down-up)/a.tread*home.y/xuanduSteps.length;
    }
  }
  if(z< -48&&x<15&&x> -62){
    if(abs(z-g.z)<g.width*.5&&abs(x-g.x)<g.depth*.5)return xuanduWeirHeight(x);
    const margin=xuanduLand.hillDistance(x,z);
    if(margin<0){
      const [u,d]=xuanduHomeLocal(x,z);
      if(u>home.left&&u<home.right&&d>home.back){
        const entry=abs(u-home.entry);
        if(d<=home.front){
          const rx=u-home.study;
          let raised=0;
          if(rx<4.14){
            if(d<=study.edge)raised=study.dais;
            else if(abs(rx+3.11)<.59&&d<study.edge+1.104)raised=ramp(d-study.edge,1.104,study.dais,3);
          }else if(u>7.976&&u<11.448&&d>=-5.831&&d<=2.841)raised=.295;
          return home.y+home.deck+raised;
        }
        if(entry<=3.101&&d<=home.porch||u<home.entry-3.101&&d<=6.381)return home.y+home.deck;
        if(entry<2.87&&d<home.porch+1.312)return home.y+ramp(d-home.porch,1.312,home.deck,4);
      }
      const [U,D]=xuanduHillLocal(x,z);
      if(abs(U)<hill.width/2&&D>=hill.stair&&D<=hill.stair+hill.run)
        return hill.y+ramp(D-hill.stair,hill.run,hill.platform,10);
      const q=hill.bridge,dx=U-q.x,dz=D-q.z,c=cos(q.yaw),s=sin(q.yaw);
      if(abs(c*dx-s*dz)<q.w*.5&&abs(s*dx+c*dz)<q.d*.5)return hill.y+q.height;
      const y=survey.upper(x,z);
      return y<hill.y-.182?NaN:y;
    }
    if(margin<3.12)return NaN;
  }
  if(x>13&&x<29&&z< -63&&z> -74){
    const u=x-24.95,v=z+61.65,r=hypot(u,v),angle=atan2(u,-v);
    if(abs(r-9.6)<=1.51&&angle>=-.9832&&angle<.2454)return .615;
    if(abs(angle+.36629)*r<.707&&r<8.12&&r>7.16)return ramp(8.12-r,.957,.453,3)+.162;
    const end=-(angle+.9832)*r;
    if(abs(r-9.6)<1.21&&end>=0&&end<.957)return ramp(end,.957,.453,3)+.162;
  }
  if(x>65&&x<72&&z>4&&z<12){
    const c=cos(-.172),s=sin(-.172),u=c*(x-69.7)-s*z,d=s*(x-69.7)+c*z-5.113;
    if(abs(u)<2.413&&d>0&&d<=3.755)return 1.026;
    if(abs(u)<1.84&&d>3.755&&d<5.031)return ramp(d-3.755,1.276,.604,4)+.422;
  }
  const y=survey.lower(x,z);
  return y<xuanduPlan.water+.21?NaN:y;
}

// The contact field is a row index into horizontal spans of solid geometry.
// It is decoded on entering the valley and released with the room. No mesh
// raycasts, duplicated furniture outlines or navmesh scans during a step.
function createXuanduWalk(survey,cache){
  const {left,back,scale,width,height}=cache;
  const raw=atob(cache.data),runs=new Uint16Array(raw.length/2);
  const rows=new Uint32Array(height+1);
  let k=0;
  for(let j=0;j<height;j++){
    rows[j]=k;
    let x=0;
    while(x<width){
      x+=raw.charCodeAt(2*k)+256*raw.charCodeAt(2*k+1);
      runs[k++]=x;
    }
    if(x!==width)throw Error('玄都观通行范围数据损坏');
  }
  rows[height]=k;
  if(k!==runs.length)throw Error('玄都观通行范围数据不完整');
  const {min,max,ceil,floor,abs,hypot}=Math;
  const radius=.242*scale,rr=radius*radius;
  function slide(pos){
    const x=(pos.x-left)*scale,z=(pos.z-back)*scale;
    if(x<radius||z<radius||x>width-radius||z>height-radius)return false;
    let nearest=rr,X=0,Z=0;
    for(let j=floor(z-radius);j<=floor(z+radius);j++){
      const dz=z-max(j,min(j+1,z)),q=dz*dz;
      if(q>=nearest)continue;
      for(let i=rows[j];i<rows[j+1];i+=2){
        const start=i===rows[j]?0:runs[i-1];
        if(start>x+radius)break;
        const dx=x-max(start,min(x,runs[i])),d=dx*dx+q;
        if(d<nearest){nearest=d;X=dx;Z=dz}
      }
    }
    if(nearest>=rr)return true;
    if(nearest>0){
      const d=(radius/Math.sqrt(nearest)-1+1e-6)/scale;
      pos.x+=X*d;pos.z+=Z*d;
    }
    return false;
  }
  const step={x:0,z:0};
  return (pos,dx,dz)=>{
    const n=ceil(hypot(dx,dz)/.061);
    if(!n||!Number.isFinite(n))return;
    let from=xuanduFloor(survey,pos.x,pos.z);
    for(let i=0;i<n;i++){
      step.x=pos.x+dx/n;step.z=pos.z+dz/n;
      let pass=false;
      for(let j=0;j<6&&!pass;j++)pass=slide(step);
      if(!pass)break;
      const to=xuanduFloor(survey,step.x,step.z);
      if(!Number.isFinite(to)||abs(to-from)>.224)break;
      const moved=hypot(step.x-pos.x,step.z-pos.z);
      if(moved<1e-7)break;
      pos.x=step.x;pos.z=step.z;
      // Follow the slope separately from the height used to frame a stop.
      // Ease back to eye level over several strides, even when running.
      // In place or against an obstacle the composition must stay put.
      const offset=from+xuanduPlan.eye-pos.y;
      const settle=moved*(.057+.094*min(1,abs(offset)/.217));
      const change=to-from+min(settle,max(-settle,offset));
      const limit=moved*.736;
      pos.y+=min(limit,max(-limit,change));
      from=to;
    }
  };
}
