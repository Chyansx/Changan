// The decks have their own survey. They do not correspond to a fixed point
// on the street atlas. Y=0 is the clear tread of the entrance boardwalk.
const guishiPlan={
  eye:1.62,
  street:[0,1.62,0,0,.235,39.5042535],
  wheel:{x:-7.886,y:10.73,z:-22.292,yaw:.485,r:3.595},
  oven:{x:2.592,y:3.342,z:-11.936,yaw:-.561},
  fish:{x:-6.61,z:-26.749,yaw:.146,w:11.85,d:8.622},
  oil:{x:-.696,y:11.32,z:-23.384},
  inn:{x:10.25,z:-22.166,yaw:-.402,w:9.16,d:7.44,deck:2.04},
  stair:{x:3.14,z:-9.29,width:5.76,rise:.17,tread:.399,skew:.428,count:12},
  gallery:{x:3.867,z:-30.561},
  west:{x:-19.66,z:-30.27,yaw:.489},
  rail:[[-11.46,-18.685],[-.499,-10.71]],
  wharf:{west:-29.25,east:16.441,north:-32.51,south:3.69,corner:-12.14},
  landing:{left:5.164,right:16.09,depth:12.947},
  alley:{x:1.52,z:-34.4},
  quay:{x:-28.34,z:-12.137},
  lift:{x:-36.07,z:-15.746,y:17.32,span:20.44},
  market:{x:.892,z:-38.82,end:-53.071,drift:-.284,width:3.778,high:3.264,steps:24},
  court:{x:5.167,z:-49.226,end:-53.071,width:3.16,high:2.04,steps:12},
  terrace:{left:-9.411,right:12.123,top:-1.092,foot:1.984,depth:6.858,steps:8},
  look:{
    alley:[1.52,4.14,-33.16,0,-.196,41.46117],
    court:[1.641,5.738,-44.537,-.153,-.233,47.73],
    tram:[-17.473,15.486,-14.43,Math.PI*.5,.047,41.04295],
    gear:[-25.24,3.63,-12.14,0,.251,43.52547],
    ship:[-16.29,3.91,-17.721,2.13,.221,42.39584]
  }
};

// The street, back alley and two stops on the quay are connected on foot.
// The other two high views stay on their galleries, above the market.
const guishiViews=(()=>{
  const {street,wheel,look}=guishiPlan;
  const high=(id,rx,rz,span)=>{
    const view=look[id],[x,,z]=view;
    return {id,view,speed:1.65,span,x:[x-rx,x+rx],z:[z-rz,z+rz]};
  };
  // When the vertical field of view has reached its limit, move the
  // starting point back along the clear lane beside the cargo derrick.
  // The target stays between the two sheaves. Walking starts here too.
  const gear={id:'gear',view:look.gear,speed:3.65,span:.92};
  gear.fit=width=>{
    const t=Math.max(0,Math.min(1,(gear.span/width-1)/.841));
    const [x,y,z,yaw,pitch]=gear.view;
    return [x+3.03*t,y-.36*t,z+7.41*t,yaw+.116*t*t,pitch-.067*t];
  };
  return [
    {id:'street',view:street,speed:3.87,span:.596},
    {id:'lamp',view:[-3.619,10.493,-15.155,0,0,58],speed:1.56,span:.703,
      orbit:{x:wheel.x,y:wheel.y+.247,z:wheel.z,arc:.72,r:[5.62,9.245],height:[8.03,12.193]}},
    {id:'kiln',view:[.416,1.773,-8.346,-.48,.447,55],speed:2.41,span:.572},
    {id:'alley',view:look.alley,speed:3.21,span:.812},
    high('court',1.45,.69,.974),
    high('tram',1.61,1.52,.766),
    gear,
    {id:'ship',view:look.ship,speed:3.65,span:.741}
  ];
})();

const guishiFinish={
  gilt:39,bronze:40,china:41,lacquer:43,plaster:44,ashlar:45,glaze:46,
  oak:47,inkwood:48,jade:49,rice:50,iron:51,copper:52,glass:53,flame:54,
  reed:55,rock:56,umber:57,verdigris:58,coal:59,emberHot:60,cloth:61,
  cord:62,leather:63,crackle:64,pewter:65,window:66,bamboo:67,
  ironwood:68,shingle:69,wicker:70,stitch:71,pottery:72,mortar:73,
  scaleIce:74,rush:75,sienna:76,linen:77,pulse:78,spice:79,
  script:80,plank:96,endgrain:97,fin:98,slate:99,water:100,
  bedrock:101,shutter:102,paper:103,seal:104,tea:105,cup:106,boards:107,paving:108,
  hawser:109
};

// Keep the light volume in world units. Its top includes the entire
// carriage and its spill, rather than clipping the windows halfway up.
const guishiLamps={origin:[-43,-3,-67],cells:[196,78,221],step:.34};
const guishiPaint={
  ash:0x88796b,slate:0x494442,tile:0x54504f,soot:0x302525,
  wood:0x694533,teak:0x845d42,elm:0x956c48,ebony:0x46312a,
  pale:0xd9c7a6,red:0x84392a,green:0x41625b,celadon:0x72948b,
  patina:0x45675e,iron:0x584b43,brass:0xb78a52,gold:0xd8ad6b,
  copper:0x985e3a,stone:0x7d7166,china:0xe4ddc9,light:0xffc476
};

function guishiFlight(i){
  const {x,z,skew,tread,width,rise}=guishiPlan.stair;
  return {left:x+skew*tread*i,right:x+width+skew*tread*i,front:z-tread*i,y:i*rise};
}

function guishiTrestle(i){
  const {x,z,end,drift,width,high,steps}=guishiPlan.market;
  const front=z+(end-z)*i/steps,centre=x+(z-front)*drift;
  return {centre,front,y:i*high/steps,left:centre-width*.5,right:centre+width*.5};
}

function guishiRandom(state){
  return ()=>{state=Math.imul(state,1664525)+1013904223|0;return (state>>>0)/4294967296};
}
