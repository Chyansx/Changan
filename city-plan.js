// The imperial axis retains its original survey. Ward positions outside it are
// inferred for this model. X increases eastwards and Z increases southwards.
const outerCity={
  edge:552, north:-594, south:CHANGAN.southGate, crossing:362, inner:147,
  get streets(){return this.crossways.map(path=>path[0][1])},
  // Both ends of each through bridge have short ramps. The same profiles
  // can be sampled by a camera travelling along the route.
  ramp:5,
  bridges:[
    [-362,-250,-362,-126,16],[362,-250,362,-126,16],
    [349,135,349,190,6],[362,134,362,192,11],[381,135,381,190,6],
    [233,-85,257,-85,7.8],[233,-121,257,-121,7.8],
    [402,-85,442,-85,8.2],[402,-121,442,-121,8.2]
  ],
  // Skirt the two gatehouses and the tall lantern tower at the south-east corner.
  crossways:[
    [[-578,-85],[35,-85],[55,-92],[90,-92],[118,-85],[578,-85]],
    [[-578,79],[39,79],[56,91],[82,91],[95,100],[112,100],[130,79],[578,79]]
  ],
  // North-west quays, brewing canal, dance basin, eastern waterway and gardens.
  // One set of extents drives both the water mask and reflection culling.
  water:[
    [-552,-249,552,-128],[-525,-143,-388,-103],
    [-490,105,-400,211],[-417,146,-369,163],
    [178,-64,311,52],[236,-128,254,-40],
    [407,-128,437,58],[414,44,503,58],
    [166,94,341,223],[328,137,524,188],[392,98,525,218],
    [382,-310,519,-230],[405,-431,489,-404]
  ]
};

// The inner plane remains exactly level for the reflection pass. Roll the
// terrain up beyond the gates, keeping the skyline behind the palace low.
function cityTerrain(T){
  const {edge,north,south}=outerCity;
  const geo=new T.PlaneGeometry(3400,3400,144,144),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=-p.getY(i);
    const d=Math.max(Math.abs(x)-edge,north-z,z-south);
    if(d<64)continue;
    const {sin,cos}=Math;
    const ridges=.46+.16*sin(x*.017+cos(z*.016))+.15*cos(z*.039-x*.011)
      +.13*sin(z*.048+x*.054)+.07*cos(x*1.71+z*.081);
    const height=42+68*T.MathUtils.smoothstep(Math.abs(x),360,780);
    p.setZ(i,height*ridges*T.MathUtils.smoothstep(d,64,291));
  }
  return geo;
}

// Rasterise the plan once in world coordinates. The colour channels store
// water, paving and pools of lantern light. The map is generated offline in
// the browser and shares the existing ground material and reflection pass.
function cityGroundPlan(T){
  const {edge,north,south,crossing,inner,water,crossways}=outerCity;
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=1152;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.setTransform(1.2,0,0,1.2,768,768);
  ctx.lineCap='round';ctx.lineJoin='round';
  const roads=[];
  function street(width,...points){
    roads.push({points,width});
    ctx.beginPath();
    for(const [x,z] of points)ctx.lineTo(x,z);
    ctx.lineWidth=width+1.4;ctx.strokeStyle='#006088';ctx.stroke();
    ctx.lineWidth=width;ctx.strokeStyle='#00ba22';ctx.stroke();
    ctx.lineWidth=width*.58;ctx.strokeStyle='#00ff00';ctx.stroke();
  }
  for(const way of crossways)street(6,...way);
  for(const s of [-1,1]){
    const x=s*crossing;
    street(10,[x,north-28],[x,-248]);
    street(10,[x,-128],[x,south+34]);
    street(6,[s*inner,-119],[s*inner,231]);
    street(5,[s*24,231],[s*531,231],[s*531,-121],[s*24,-121]);
    street(7,[s*23,-268],[s===1?380:-531,-268]);
    street(7,[s*531,-268],[s*531,north+21],[s*24,north+21]);
    street(8,[s*140,-382],[s*(edge+32),-382]);
    street(7,[s*334,-548],[s*334,-268]);
    street(5,[s*158,-543],[s*158,-439],[s*334,-439]);
    street(5,[s*153,-545],[s*334,-545]);
  }
  street(14,[0,south],[0,south+58]);
  street(8,[-252,-121],[-252,231]);
  street(6,[-531,5],[-147,5]);
  street(6,[-458,-101],[-458,102]);
  street(6,[-464,-268],[-464,-382],[-451,-407]);
  street(5,[158,-85],[158,231]);
  street(5,[349,-120],[349,231]);
  street(6,[381,79],[381,231]);
  street(6,[447,-543],[447,-432]);
  // Keep the water continuous beneath the raised decks.
  ctx.fillStyle='#ff0000';
  for(const [x,z,X,Z] of water){
    ctx.beginPath();
    ctx.roundRect(x,z,X-x,Z-z,x===-edge?0:Math.min(16,(Z-z)*.22,(X-x)*.22));
    ctx.fill();
  }
  // Light lands alongside the street. Preserve the water and paving masks.
  ctx.globalCompositeOperation='lighter';ctx.fillStyle='#00006a';
  for(const {points,width} of roads){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],length=Math.hypot(X-x,Z-z);
      for(let j=0;j<length;j+=12){
        const t=j/length;
        for(const s of [-1,1]){
          ctx.beginPath();
          ctx.arc(x+(X-x)*t+s*(Z-z)*width*.5/length,z+(Z-z)*t-s*(X-x)*width*.5/length,2.05,0,Math.PI*2);
          ctx.fill();
        }
      }
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.flipY=false;
  return texture;
}
