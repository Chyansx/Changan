// Local metres. Behind the gate the shaft is independently centred, and
// the outer gallery and the freestanding front columns form two more planes.
const omenPlan={
  eye:1.42,deck:.98,front:6.23,back:-10.14,edge:8.63,wall:19.43,bays:16,
  turn:4.8*Math.PI/180,
  gate:{axis:.092,z:2.604,inner:1.42,outer:2.825},
  stair:{inside:2.763,outside:4.16,run:2.198,steps:7},
  portal:[[-7.29,7.68,.59],[5.636,7.796,.408]],
  candles:[[-7.186,8.541,.304],[5.561,8.484,-.41]],
  // Centre, roof scale, supporting level. The nearest small dial stands
  // under the front gallery, one full flight below the other three.
  notices:[[-7.13,4.167,1,.98],[5.107,-3.39,1,.98],[6.56,.947,2.372,.98],[-7.481,10.24,1,0]]
};

function omenHeight(x,z){
  const {deck,front,stair}=omenPlan;
  if(z<=front)return deck;
  if(Math.abs(x)<stair.inside||Math.abs(x)>stair.outside)return 0;
  return deck*Math.max(0,(front+stair.run-z)/stair.run);
}

function omenClear(x,z){
  const {front,back,edge,stair,gate,notices}=omenPlan;
  const X=Math.abs(x);
  if(X>edge-.41||z<back+.45)return false;
  for(const [a,b,k] of notices)if(Math.abs(a-x)<.265+.531*k&&Math.abs(b-z)<.265+.514*k)return false;
  if(z>front-.364){
    const stairs=X>stair.inside+.29&&X<stair.outside-.29;
    if(!stairs&&z<front+.423)return false;
    if(!stairs&&z<front+stair.run+.296&&X>stair.inside-.307&&X<stair.outside+.314)return false;
    // Include the near wheel pins, the swinging tip and both feet.
    if(x> -6.06&&x< -3.69&&z>7.432&&z<10.652)return false;
    if(x< -6.331&&z<9.04||x>4.837&&z<9.028)return false;
    if(Math.hypot(x,z)>18.23)return false;
    return true;
  }
  const r=Math.hypot(x,z+2.2);
  if(r<2.081||z< -1.043&&r>3.352&&r<5.197)return false;
  const offset=Math.abs(x-gate.axis);
  if(offset>gate.inner-.468&&offset<gate.outer+.466&&Math.abs(z-gate.z)<.493)return false;
  if(z<.735&&z> -1.184&&X>2.766&&X<5.116)return false;
  return true;
}

// Both landings are part of the same walk. Small swept steps prevent
// crossing a cheek wall while moving diagonally with Shift held down.
function walkOmen(pos,dx,dz){
  const n=Math.ceil(Math.hypot(dx,dz)/.063);
  for(let i=0;i<n;i++){
    const x=pos.x+dx/n,z=pos.z+dz/n;
    if(omenClear(x,pos.z))pos.x=x;
    if(omenClear(pos.x,z))pos.z=z;
  }
  pos.y=omenPlan.eye+omenHeight(pos.x,pos.z);
}
