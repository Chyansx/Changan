// The pole platform is the datum. The viewing box sits on the return
// wing of the gallery and looks diagonally along the open side of the court.
const yanwuPlan={
  eye:1.635,
  lodge:{x:5.67113,z:46.08498,y:16.05,yaw:-.405,west:-5.944,east:2.136,rail:1.054},
  access:{a:4.25,b:7.37,lanes:[-4.675,-3.263],flights:8,steps:12,door:[3.364,5.123],
    portraits:[[6.32602800879,19.1,50.1599367224],[3,18.03,48.48]]},
  booth:{x:-2.986,z:-.06,y:21.901},
  west:-20.86,east:17.84,back:-35.73,front:32.34,stand:4.6,
  track:-1.232,ringX:11.16,ringZ:14.7,cut:7.999,
  disk:[-15.277,-.908],radius:3.654,stairX:-17.51,stairHalf:2.33,
  landings:[-20.661,7.36],tread:.301,rises:36,diskAccess:[-4.315,2.45],
  terrace:3.456,apron:-29.62,gatePath:15.118,palisade:19.512,outer:20.963,
  northStair:-11.084,eastStair:17.968,stepWidth:3.87,stepCount:30,run:.313,
  gateArms:[-8.547,28.667],
  flagApron:{x:11.721,z:-15.149,half:3.068},
  standards:[[12.61,-16.625,7.37,.273,false],[13.945,-13.603,7.138,.178,true]],
  lamps:[[17.975,-25.428],[17.975,-18.404],[17.975,-12.302],
    [18.656,-4.315],[18.656,6.776],[18.656,23.284]]
};

// The rear access is inferred. Geometry and guidance both use the same
// eight flights in the skew frame of the gallery.
function yanwuFlights(){
  const {track,lodge,access:{a,b,lanes,flights,steps}}=yanwuPlan;
  const low=track+.028,high=lodge.y+.03,rise=(high-low)/(steps*flights);
  return Array.from({length:flights},(_,i)=>{
    const sign=i%2?1:-1,first=sign>0?a:b,last=sign>0?b:a;
    return {first,last,sign,d:lanes[i%2],length:b-a,steps,rise,tread:(b-a)/steps,
      y:low+i*steps*rise,top:low+(i+1)*steps*rise};
  });
}

// Lift centres, top elevations and the width of the wider platforms.
// Keeping independent elevations preserves the gaps between the runs.
const yanwuPosts=[
  [4.073,2.871,11.44],[4.126,3.19,9.91],[6.074,3.965,8.48],[7.063,3.857,6.52],
  [6.353,4.545,4.87],[1.761,3.119,7.23],[0.265,3.153,7.23],[-1.835,2.808,7.23],
  [-3.289,3.253,7.23],[-5.239,3.828,6.51],[-7.146,2.916,4.67],[-7.183,3.932,3.04],
  [-6.958,4.793,1.44],[-6.462,5.327,-0.34],[2.545,5.614,5.25,2],[5.086,4.581,3.46],
  [2.765,6.107,3.05],[1.301,5.738,3.05],[0.535,5.014,5.05],[-0.463,3.615,5.05],
  [-1.624,3.625,5.05],[-2.739,3.766,3.31],[-4.362,4.353,4.04,2],[-4.554,5.007,1.34],
  [-3.518,4.805,0.78],[-2.154,6.068,-2.816,1.54],[-0.153,9.552,0,2.77],[0.545,6.489,1.97],
  [4.725,4.96,-1.46,2],[6.465,3.766,-3.18],[5.155,5.122,-3.73],[3.882,5.07,-3.73],
  [3.154,5.395,-5.24],[2.197,5.084,-5.24],[1.005,5.546,-6.84],[-6.649,4.396,-2.62],
  [-5.525,5.655,-3.15],[-5.171,6.062,-5.34],[-6.785,4.295,-7.42],[-3.765,7.188,-5.13,1.53],
  [-3.773,5.464,-2.29],[-2.122,5.96,1.54],[-2.409,6.475,-7.05],[-0.885,5.159,-8.84],
  [1.083,4.913,-8.71],[3.009,6.014,-8.71],[4.05,5.072,-8.71],[4.526,4.95,-6.48],
  [5.39,4.604,-5.44],[3.027,5.54,-0.61],[0.65,4.849,-2.89],[2.426,4.701,-3.1],
  [0.331,5.132,3.56]
];

const yanwuDrumStands=[
  ...[5.118,-7.546,-18.491].map(z=>[-16.146,yanwuPlan.stand,z,1.39626]),
  ...[-8.026,6.652].map(x=>[x,yanwuPlan.terrace,-31.94,0])
];
const yanwuPylons=[-36.73,-23.66,-.06,18.733,31.43];

const yanwuFinish={
  gilt:39,steel:40,china:41,aqua:42,lacquer:43,plaster:44,stoneHall:45,lamp:46,
  felt:47,hide:48,pavement:49,flag:51,window:54,glaze:55,blind:56,woodEnd:59,rosette:60,curb:61
};

// An offset along the rail, a height above the mat and a setback into the box.
function yanwuLoge(work){
  const {x,y,z,yaw}=yanwuPlan.lodge;
  const bay=courtBay(work,x,z,yaw);
  const at=(u,h,d)=>bay.at(u,y+h,d);
  const lay=(name,u,h,d,...args)=>bay.lay(name,u,y+h,d,...args);
  return {at,lay,yaw};
}
