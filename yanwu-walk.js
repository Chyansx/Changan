// Signed runs point downhill. The clear tread ends inside the stringers,
// while the ground route has to pass outside the projecting post caps.
const yanwuStairs=(()=>{
  const p=yanwuPlan;
  const west=p.landings.map((z,i)=>({
    x:p.stairX,z,run:(i?1:-1)*p.rises*p.tread,top:p.stand,half:p.stairHalf,cap:.373
  }));
  const east={run:p.stepCount*p.run,top:p.terrace,half:p.stepWidth*.5,cap:.42};
  return [...west,{...east,x:p.northStair,z:p.apron},{...east,x:p.eastStair,z:p.front}];
})();

function yanwuHeight(x,z){
  const p=yanwuPlan;
  for(const f of yanwuStairs){
    const t=(z-f.z)/f.run;
    if(t>=0&&t<=1&&Math.abs(x-f.x)<=f.half)return f.top+(p.track-f.top)*t;
  }
  if((x>=p.west&&x<=p.stairX+p.stairHalf&&z>=p.landings[0]&&z<=p.landings[1])
    ||(x-p.disk[0])**2+(z-p.disk[1])**2<=p.radius**2)return p.stand;
  const a=p.flagApron;
  if(z>=p.back&&z<=p.front&&x<=p.outer&&(
    x>=p.gatePath||(z<=p.apron&&x>=p.northStair-p.stepWidth*.5-.392)
    ||(x>=a.x&&Math.abs(z-a.z)<=a.half)))return p.terrace;
  return p.track;
}

function yanwuClear(x,z){
  const p=yanwuPlan,r=.22,{abs}=Math;
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<p.west+.21+r||x>20.478-r||z<p.back+.19+r)return false;
  const {x:u,z:v,yaw}=p.lodge;
  // The return follows the skew of the lodge all the way to its foot.
  if((x-u)*Math.sin(yaw)+(z-v)*Math.cos(yaw)>-.692-r||z>31.91-r&&x< -18.955+r)return false;
  if(x< -19.636+r&&yanwuPylons.some(b=>abs(z-b)<2.173+r))return false;
  const rect=(a,b,w,d)=>abs(x-a)<w+r&&abs(z-b)<d+r;
  const disk=(a,b,w)=>(x-a)**2+(z-b)**2<(w+r)**2;
  // Both inclined gate props have stone shoes projecting into the walk.
  // The last fence plinth extends 20 cm beyond the uppermost tread.
  if(x>p.palisade-.312-r&&z<=p.front+.2+r)return false;
  if(x>p.palisade-2.186-r){
    for(const b of p.gateArms){
      const outward=Math.sign(b),cheek=b+outward*1.41;
      if(rect(p.palisade,b,1.421,1.588)||rect(p.palisade-.267,cheek,1.173,.542)||
        rect(p.palisade-1.724,cheek+outward*.364,.462,.403))return false;
    }
  }
  for(const f of yanwuStairs){
    const d=(z-f.z)*Math.sign(f.run),offset=abs(x-f.x);
    if(d<-.241-r||d>abs(f.run)+.241+r||offset>f.half+f.cap+r)continue;
    return offset<=f.half-.081-r;
  }

  const y=yanwuHeight(x,z),face=p.stairX+p.stairHalf;
  if(y!==p.track){
    // Drum axles and the transverse runners sit at different angles on
    // the two terraces. Keep both within the same local footprint.
    for(const [a,h,b,angle] of yanwuDrumStands){
      if(h!==y)continue;
      const c=Math.cos(angle),s=Math.sin(angle);
      if(abs((x-a)*c-(z-b)*s)<1.1+r&&abs((x-a)*s+(z-b)*c)<.665+r)return false;
    }
  }
  if(y===p.stand){
    if(z<p.landings[0]+r||z>p.landings[1]-r)return false;
    if(x<=face-.243-r)return true;
    // Leave the opening between the two short rails onto the round dais.
    return z>p.diskAccess[0]+.112+r&&z<p.diskAccess[1]-.112-r&&
      (x-p.disk[0])**2+(z-p.disk[1])**2<=(p.radius-r)**2;
  }

  const a=p.flagApron,northEdge=p.northStair-p.stepWidth*.5-.392;
  if(y===p.terrace){
    if(z< -10.194+r&&x>p.palisade-1.211-r)return false;
    if(rect(3.294,p.back-1.773,4.03,3.395)||rect(17.213,-33.935,3.028,1.037))return false;
    for(const [u,v] of p.lamps)if(disk(u,v,.213))return false;
    for(const [u,v] of p.standards)if(rect(u,v,.59,.56))return false;
    if(x>=p.gatePath+.163+.128+r)return z<=p.front-r;
    const railStart=p.northStair+p.stepWidth*.5+.504;
    if(z<=p.apron-r&&x>=northEdge+.181+.128+r)return x<railStart-r||z<=p.apron-.138-.128-r;
    return x>=a.x+r&&abs(z-a.z)<=a.half-.519-r;
  }

  // The mitred edge of the pole deck is a continuous raised obstacle.
  if(abs(x)<p.ringX+r&&abs(z)<p.ringZ+r&&abs(x)+abs(z)<p.ringX+p.ringZ-p.cut+Math.SQRT2*r)return false;
  if(x<face+.27+r&&z>p.landings[0]-r&&z<p.landings[1]+r)return false;
  if(disk(...p.disk,p.radius-.095))return false;
  for(const [a,h,b] of yanwuDrumStands){
    if(h===p.stand){
      if(rect(a,b,1.213,1.322))return false;
      // Keep the outside corners of the drum pilasters rounded where
      // the narrow passage between the two north flights opens out.
      const dx=Math.max(0,abs(x-a-1.274)-.118),dz=Math.max(0,abs(abs(z-b)-1.117)-.11);
      if(dx*dx+dz*dz<r*r)return false;
    }
    if(h===p.terrace&&rect(a,p.apron,1.64,.339))return false;
  }
  if(x>northEdge-r&&z<p.apron+.237+r||x>p.gatePath-.237-r&&z<p.front+r)return false;
  if(x>a.x-.237-r&&abs(z-a.z)<a.half+.157+r)return false;
  return true;
}

function walkYanwu(pos,dx,dz){
  const steps=Math.ceil(Math.hypot(dx,dz)/.045);
  if(!Number.isFinite(steps))return;
  for(let i=0;i<steps;i++){
    const x=pos.x+dx/steps,z=pos.z+dz/steps;
    if(yanwuClear(x,pos.z))pos.x=x;
    if(yanwuClear(pos.x,z))pos.z=z;
  }
  pos.y=yanwuPlan.eye+yanwuHeight(pos.x,pos.z);
}
