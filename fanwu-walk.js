// Floor envelopes in the same U / D frame as courtBay. Round each corner
// by the visitor radius. Only the supports count under the high eaves.
const fanwuPassage=(()=>{
  const p=fanwuPlan,{half,bay}=p.hall,r=.285,shapes=[];
  const width=half-.347-r,length=3*bay-.597-r;
  function block([x,z,yaw],w,d,u=0,v=0,extra=0){
    const c=Math.cos(yaw),s=Math.sin(yaw),a=w/2,b=d/2,R=r+extra;
    shapes.push({x:x+c*u+s*v,z:z-s*u+c*v,c,s,a,b,R,
      reachX:Math.abs(c)*a+Math.abs(s)*b+R,reachZ:Math.abs(s)*a+Math.abs(c)*b+R});
  }

  // The drum has a continuous stone lip. The side towers have octagonal
  // shoes with a small pull in the middle of each flat.
  block([0,0,0],0,0,0,0,p.core);
  for(const [x,z] of p.carousels){
    for(let i=0;i<4;i++)block([x,z,(i+.5)*Math.PI/4],1.14,2.8);
  }
  for(const q of p.archives)block(q,4.282,1.012,0,-.012);
  for(const q of p.cases)block(q,2,.72);
  block(p.tray,p.tray[3]+.066,p.tray[4]+.256);
  const {altar,votive,porch,returnDesk:leaf,desk}=p;
  block([altar.x,altar.z,Math.PI/2],altar.w,altar.d);
  const stand=[votive.x,votive.z,0];
  block(stand,votive.w,votive.d*.88,0,-votive.d*.06);
  block(stand,votive.w*.8,votive.d*.18,0,votive.d*.37);
  block(stand,votive.w*.42,votive.d*.1,0,votive.d*.45);
  const roof=[porch.x,porch.z,porch.angle];
  for(const [u,d] of porch.posts)block(roof,.723,.723,u,d);
  const [u,d]=porch.posts[0];
  block(roof,.492,.36,u+.468,d+.14);
  block([leaf.x,leaf.z,leaf.yaw],leaf.w+.087,leaf.d+.16);

  // The returns enclose the staff aisle. The toothed sector, receiver
  // and folding shelf project separately beyond the counter face.
  const face=[desk.x,desk.z,-Math.PI/2],back=desk.back-.12;
  block(face,2*desk.half+.082,.076-back,0,(back+.076)/2);
  block(face,2*desk.half+.746,-back-.056,0,(back-.056)/2);
  block(face,.104,.127,-desk.heads,.053);
  block(face,.71,.302,desk.heads,.149);
  block(face,.79,.53,desk.half+.702,-.434);

  const [X,Z,A]=p.threshold;
  block(p.screen,p.screen[3]+.076,.444,0,.046);
  block(p.rail,p.rail[3],.228);
  for(const s of [-1,1])block(p.rail,.118,.518,s*(p.rail[3]/2-.112));
  for(const q of p.stands){
    // The shafts occupy the back half. Visitors can stand between the
    // projecting feet without entering the slot behind a jamb.
    block(q,q[3],.445,0,-.2225);
    for(const s of [-1,1])block(q,.168,.854,s*(q[3]/2-.088),-.018);
  }
  for(const s of [-1,1]){
    block(p.screen,.354,1.212,s*1.115);
    block([s*X,Z,s*A],3.013,1.336,-.241*s);
    // Gallery bases, end door handles and the stepped jambs between bays.
    const span=half*.4;
    for(let i=-3;i<=3;i++)block([s*half,i*bay,0],1.33,1.63);
    for(let i=-2;i<=2;i++){
      block([i*span,s*3*bay,0],.976,1.606);
      if(i===2)continue;
      const post=[(i+.5)*span,s*3*bay,0];
      block(post,1.135,2.134);
      block(post,1.783,1.684);
    }
  }

  // A probe is read-only. With a trial point, push it back along the
  // contact normal, preserving motion tangent to a slanted rail or curve.
  return (x,z,trial)=>{
    if(Math.abs(x)>width||Math.abs(z)>length){
      if(trial){
        trial.x=Math.max(-width,Math.min(width,x));
        trial.z=Math.max(-length,Math.min(length,z));
      }
      return false;
    }
    for(const q of shapes){
      const dx=x-q.x,dz=z-q.z;
      if(Math.abs(dx)>=q.reachX||Math.abs(dz)>=q.reachZ)continue;
      const u=dx*q.c-dz*q.s,v=dx*q.s+dz*q.c;
      const a=u-Math.max(-q.a,Math.min(q.a,u)),b=v-Math.max(-q.b,Math.min(q.b,v));
      const dist2=a*a+b*b;
      if(dist2>=q.R*q.R)continue;
      if(trial&&dist2>0){
        const lift=(q.R+1e-7)/Math.sqrt(dist2)-1;
        trial.x=x+(a*q.c+b*q.s)*lift;
        trial.z=z+(b*q.c-a*q.s)*lift;
      }
      return false;
    }
    return true;
  };
})();

function fanwuClear(x,z){
  return fanwuPassage(x,z);
}

function walkFanwu(pos,dx,dz){
  // Level floor. The low and high viewpoints keep their own eye height.
  const n=Math.ceil(Math.hypot(dx,dz)/.05);
  if(!n||!Number.isFinite(n))return;
  const trial={x:0,z:0};
  for(let i=0;i<n;i++){
    const x=pos.x,z=pos.z;
    trial.x=x+dx/n;
    trial.z=z+dz/n;
    // A slide may touch a second obstacle. Keep the last safe position
    // if the two contacts leave no room for the step.
    for(let j=0;j<5;j++){
      if(fanwuPassage(trial.x,trial.z,trial)){
        pos.x=trial.x;
        pos.z=trial.z;
        break;
      }
    }
    if(pos.x===x&&pos.z===z)break;
  }
}
