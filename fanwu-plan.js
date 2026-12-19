// Metres. The drum of the storehouse is at the origin. In the east bay
// the face of the issue desk is the datum, with U along it and D outwards.
const fanwuPlan={
  hall:{half:15,bay:7.08,height:19.46,well:9.55},
  core:4.66,bracket:-.647,
  cases:[[-3.992,6.845,-.055],[-1.441,6.819,.045],[-5.246,-9.018,2.947],[5.361,-9.221,-2.846]],
  tray:[-4.764,5.513,-.062,3.14,.879],
  carousels:[[-10.924,-.751],[10.373,.604],[-9.98,-13.237],[9.98,-13.237]],
  screen:[10.024,18.883,-2.131,2.541],
  threshold:[-5.698,16.587,-.175],
  rail:[8.189,15.907,-1.648,2.357],
  archives:[[-5.169,-17.353,0],[0,-17.353,0],[5.173,-17.353,0],
    [12.854,-6.746,-1.571],[-12.854,-6.746,1.571],[-12.241,16.411,1.571]],
  stands:[[-11.297,7.164,.026,2.356,2.893],[-8.401,6.205,.124,2.07,2.758],
    [9.636,16.47,-1.698,2.497,2.518]],
  votive:{x:.773,z:5.128,w:3.416,d:1.585},
  altar:{x:-13.552,z:10.279,w:4.469,d:1.474},
  porch:{x:.198,z:9.37,angle:-.58,w:5.944,d:3.63,eave:2.776,
    posts:[[2.42,-1.631],[4.616,-1.254]]},
  returnDesk:{x:3.106,z:12.114,yaw:-.126,w:4.208,d:1.039},
  desk:{x:7.953,z:9.343,top:1.065,half:3.005,seam:1.569,depth:.921,back:-3.41,
    post:2.704,postD:-1.622,rail:3.493,heads:2.491,headD:-.47,
    loops:[[-1.626,1.795,-.4],[-1.14,1.78,-.4],[-.986,2.069,-.4],
      [-.791,1.955,-.4],[.896,2.342,-.4]]},
  hallLens:[0,1.31,19.46,.294,.274,56.810493],
  counterLens:[-3.726894,1.801532,5.106097,-.582038,-.041887,36.265862],
  birdLens:[6.713,1.812,5.726,-2.182357,.204809,46],
  ledgerLens:[7.12,1.793,7.864,-2.217004,-.462382,31],
  armLens:[-3.191,1.72,9.716,.203086,.466654,49],
  candlesLens:[3.056,1.898,8.014,.682,.042,48],
  rackLens:[-10.521,1.628,10.094,-.195,.09,49]
};

const fanwuFinish={
  gilt:39,steel:40,china:41,lacquer:43,plaster:44,stoneHall:45,
  lamp:46,felt:47,hide:48,jadePaint:49,bamboo:50,paper:51,ink:52,flame:53,
  window:54,glaze:55,rope:56,blackwood:57,candle:58,glass:60,
  pavement:61,print:62,roundel:64,seal:65,streamer:66,
  sunlight:67,backlight:70,frost:71
};

function fanwuCounterPoint(u,h,d){
  const {x,z}=fanwuPlan.desk;
  return [x-d,h,z+u];
}
function fanwuCounterView([u,h,d,yaw,pitch,fov]){
  return [...fanwuCounterPoint(u,h,d),yaw-Math.PI/2,pitch,fov];
}

// The joiners work in counter coordinates. Endpoints are transformed too,
// so a curved tube and the two fittings on it remain in the same frame.
function fanwuDeskKit(work){
  const at=fanwuCounterPoint;
  function put(name,u,y,d,w,h,t,c,k,turn=0,roll=0,pitch=0){
    work.put(name,...at(u,y,d),w,h,t,c,k,turn-Math.PI/2,roll,pitch);
  }
  return {...work,put,box:(...args)=>put('box',...args),
    beam:(u,h,d,x,y,z,...rest)=>work.beam(...at(u,h,d),...at(x,y,z),...rest),
    roundBeam:(a,b,...rest)=>work.roundBeam(at(...a),at(...b),...rest),
    halo:(x,y,z,...rest)=>work.halo(...at(x,y,z),...rest)
  };
}
