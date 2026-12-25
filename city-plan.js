// City coordinates are in metres, +X east, +Z south. The street spacing
// follows Tang Chang'an at about 1:4. Only the fantasy axis is anchored by
// the reference views. Shared offsets move the models, water, routes and pins.
const districtOffsets={
  west:[-540,0], quchi:[534,788], temple:[-545,815]
};
// Freight halts follow the bearings at the last rail joints. Across the
// tracks v=0 is the end opening. Each return stair turns on a level deck.
function freightYard(id,name,x,y,z,a,base=.035,steps=22,inner=11.32){
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,h,v)=>[x+u*c+v*s,h,z-u*s+v*c];
  const point=(u,v,h)=>[x+u*c+v*s,z-u*s+v*c,h];
  const half=1.34,lip=-half,toe=lip-.36*steps,runs=5;
  const outer=inner+2.64,width=2.48;
  const level=i=>base+(y-base)*i/runs;
  const flight=i=>i%2?[outer,lip,toe]:[inner,toe,lip];
  return {id,name,x,y,z,a,at,point,level,flight,inner,outer,width,half,lip,toe,runs,steps};
}
const freightYards=[
  freightYard('stores','西仓货台',-1128,22,-36,-3.13442),
  freightYard('river','河港货台',-453,21,-149,.149815,2.305),
  freightYard('inner','内街货台',-46,22,-85,-.022806),
  // Leave the existing east-west passage along the distillery open.
  freightYard('casks','酒坊货台',-392,22,197,-.891749,.035,22,15.12)
];
const freightHub=freightYard('transfer','西市转运廊',-792,23.138,-28.2,Math.PI/2,7.336,16);
// The two lights in the avenue painting project to opposite sides of the
// palace. Their plots are estimates on the available ground, not map fixes.
// These are separate from the two residential pagodas near the outer wall.
const festivalTowers=[
  {id:'westlight',name:'西侧机关塔',x:-438,z:-348,crown:52},
  {id:'eastlight',name:'东侧机关塔',x:232,z:-416,crown:48}
];
// The two courts are reached from different streets. Measure laterally
// across the seven steps, then outward along the entrance axis.
function beaconCourt({x,z}){
  const west=x<0;
  const at=(u,v)=>west?[x-v,z+u]:[x+u,z+v];
  return {west,at,front:west?-Math.PI/2:0,road:west?26:34,foot:16.216,
    top:1.95,aisle:10.495,bend:6.77,rail:11.478};
}
// The stairs and their walking routes share the same landings. The two
// outer towers are distinct from the mechanical towers near the palace.
const pagodaCourts=[
  {id:'easttower',x:793,z:-853,floors:8},
  {id:'westtower',x:-793,z:654,floors:6}
];
// The landing has to reach the inscribed chord even at both handrails.
const lanternMarket={x:793,z:-12,rim:22.38,toe:32,height:3.4};
// Each drum bay straddles a cross-passage. The first west bay is
// occupied by the approach to the arena.
const drumBay={centre:29,foot:13,head:7.38,width:5.6,rise:4,aisle:6.42,walk:12.438};
function avenueBays(side,rows){
  return rows.slice(1).map((b,j)=>{
    const a=rows[j];
    return {a,b,z:(a+b)*.5,i:j+1,drums:j!==0||side>0};
  });
}
// Freeze the six original seeded radii. A change to the tree planting
// should never move a bridge, a camera or its footway.
const northIslets=[[-76,25.005],[-143,17.524],[76,17.875],[143,22.148],[220,21.513],[305,18.529]]
  .map(([x,r])=>{
    const z=-853+Math.sin(x*.04)*36;
    const point=(angle,d=r-.617)=>[x+d*Math.sin(angle),z+d*Math.cos(angle)];
    return {x,z,r,point,edge:z+r,rock:Math.abs(x)===143};
  });
const gardenHalls=[{z:-1014,front:-1},{z:-677,front:1}];
// The six guesthouses stand on two chains of islands. The east chain
// turns towards its berth and the crosswalk to the seasonal gallery.
const quchiBanks={columns:[713,845],rows:[911,956,998],radius:12.62,walk:11.338,level:1.78,
  blocks:[[893,922],[967,1006]],width:4.42,boat:[865,935.4],quay:1.055};
// Outer square and inner circular gallery are on the same foundation.
// Keep the clear bay on the west stair opposite the central bridge.
const seasonCourt={x:992,z:947,r:51*Math.SQRT1_2,walk:2.185,half:4.05,corner:6.42,
  stairZ:944.054,upper:7.593,stepWidth:4.076,land:[967.04,969.221,976.28,977.833]};
// The middle of each jetty on the palace bank must meet a wall opening.
const palaceLandings=[92,167,245,307];
// Both sides of the moat, including the gate survey, use these openings.
// The innermost south span branches sideways onto the imperial bridge.
const palaceWharf={
  northHalf:4.8,wingZ:-248.93,streetZ:-268,
  south:[65,183,295],width:7.1,rise:2.31,toe:-121.95,head:-127,edge:-130.82,
  // The river lanterns and the five arches were surveyed four metres
  // below the side canals. Stop at the stone returns under the quays.
  basin:[-61.63,-216.03,61.63,-128.63],waterY:-4
};
function bankSections(from,to,stations,half,draw){
  let a=from;
  for(const x of stations){
    if(x-half>=to)break;
    if(x-half>a)draw(a,x-half);
    a=Math.max(a,x+half);
  }
  if(a<to)draw(a,to);
}
function districtPosition(district,[x,y,z,...rest]){
  const [dx,dz]=districtOffsets[district]??[0,0];
  return [x+dx,y,z+dz,...rest];
}

// South entrance. Both ends return to the old east-west road. The two
// middle bends follow the low gate and then the tall lantern passage.
// The wet paving uses these same stations, in order of increasing X.
const changleArchway=[111.266,88.29];
const changleTurn=[[39,79],[56,91],[82,91],[95,90.1],changleArchway,[130,79]];

// Measured from the existing East Water Street model. Longitudinal
// berths lie parallel to the canal. The last one faces the side arm.
const eastCanal={
  banks:[405,439],centre:422,bridges:[-121,-85],covers:[-11,40],
  deck:1.72,walk:1.56,quay:1.055,width:4.62,
  boats:[
    {z:6,bank:439,id:'willow',prow:true,roof:true},
    {z:-33,bank:405,roof:true},
    {z:-59,bank:439,id:'canopy'},
    {z:-104,bank:405,id:'lock',prow:true,roof:true}
  ],
  side:{x:470.5,z:51,start:43.88}
};

// The five landings, their garden walks and the ends of the roofed
// passages share the same radii. Angles start at the south entrance.
const flowerLake=(()=>{
  const islands=[[738,803,31],[803,785,23],[855,818,26],[959,796,35],[1023,808,22]]
    .map(([x,z,r])=>({x,z,r,doors:[0],
      point:(a,t=.678)=>[x+r*t*Math.sin(a),z+r*t*Math.cos(a)]}));
  const links=[[0,1],[1,2],[3,4]].map(([i,j])=>{
    const a=islands[i],b=islands[j];
    const angle=Math.atan2(b.x-a.x,b.z-a.z);
    a.doors.push(angle);b.doors.push(angle-Math.PI);
    return {a,b,angle};
  });
  return {islands,links,head:857.7,toe:863,level:2.36};
})();

function planOuterCity(){
  const edge=1215,north=-1128,south=CHANGAN.southGate,inner=147,crossing=362;
  const quays=548,market=684,gardens=1082,ring=edge-26;
  const columns=[0,184,crossing,quays,market,902,gardens,ring];
  const boulevard=426;
  const northRows=[north+30,-940,-766,-592],southRows=[231,boulevard,575,733,866,south-15];
  const sideGates=[-766,-85,boulevard];
  const crossways=[
    [[-edge-30,-85],[35,-85],[55,-91],[90,-91],[118,-85],[edge+30,-85]],
    [[-ring,79],...changleTurn,[ring,79]]
  ];
  const water=[],bridges=[],roads=[];
  function districtRects(output,id,rects){
    const [dx,dz]=districtOffsets[id];
    for(const [x,z,X,Z,...rest] of rects)output.push([x+dx,z+dz,X+dx,Z+dz,...rest]);
  }
  // Only through streets are listed for long-distance guidance. Local
  // movement on service lanes and in compounds uses the rendered solids.
  function line(width,walk,...points){roads.push({width,walk,points})}
  function street(width,...points){line(width,true,...points)}
  function path(...points){line(5,false,...points)}
  // The broad central reach narrows to shipping channels at either end.
  water.push([-558,-249,558,-128],[-525,-143,-388,-103],
    [-490,105,-400,211],[-417,146,-369,163],
    [178,-64,311,52],[236,-128,254,-40],[407,-128,437,58],[414,44,503,58],
    [382,-310,519,-230],[-1180,-211,1170,-164],
    [1061,-193,1072,960],[1042,934,1071,969],
    [696,745,890,855],[914,745,1067,855],
    [-204,south+16,204,south+62]);
  for(const s of [-1,1])for(const x of [94,273])water.push([s*x-78,-925,s*x+78,-777]);
  districtRects(water,'quchi',[[166,94,341,223],[328,137,524,188],[392,98,525,218]]);
  districtRects(water,'temple',[[405,-431,489,-404]]);
  bridges.push([233,-85,257,-85,7.8],[233,-121,257,-121,7.8]);
  for(const z of eastCanal.bridges){
    const street=z===eastCanal.bridges[1];
    const gaps=eastCanal.banks.flatMap(x=>(street?[1,-1]:[1])
      .map(s=>[s,x-402,s===1&&street?5.06:eastCanal.width]));
    bridges.push([402,z,442,z,8.2,gaps]);
  }
  // Transverse landings across the three parallel footbridges.
  districtRects(bridges,'quchi',[[349,135,349,190,6,[[-1,24,7.11],[1,24,7.11]]],
    [362,134,362,192,11,[[-1,25,7.11],[1,25,7.11]]],
    [381,135,381,190,6,[[-1,24,7.43],[1,24,7.11]]]]);
  for(const way of crossways)street(8,...way);
  for(const z of [...northRows,...southRows]){
    const x=sideGates.includes(z)?edge+30:ring;
    if(z===northRows[1]){
      // The transverse avenue meets the palace on both sides. Through
      // traffic uses the north ring or the street at the south gate.
      street(8,[-x,z],[-325,z]);
      street(8,[-211,z],[x,z]);
    }else street(z===boulevard?18:sideGates.includes(z)?12:8,[-x,z],[x,z]);
  }
  for(const z of [-85,79,...southRows.slice(0,-1)])bridges.push([1060,z,1073,z,z===boulevard?18:10]);
  street(12,[0,north-28],[0,northRows.at(-1)]);
  for(const s of [-1,1]){
    const x=s*crossing;
    street(11,[x,north-28],[x,south+34]);
    bridges.push([x,-250,x,-126,16]);
    for(const u of [quays,market,902,gardens,ring]){
      const z=u===902&&s===1?866:southRows.at(-1);
      street(u===market?11:7,[s*u,northRows[0]],[s*u,z]);
      if(u===quays)bridges.push([s*u,-250,s*u,-126,10]);
      else if(u!==ring)bridges.push([s*u,-213,s*u,-162,11]);
    }
    street(7,[s*184,northRows[0]],[s*184,northRows.at(-1)]);
    street(7,[s*184,s<0?boulevard:231],[s*184,southRows.at(-1)]);
    if(s<0){
      // Keep the narrow lane between the west cliff of 玄都观 and the
      // neighbouring courtyard. On the next block skirt the arena wall.
      street(2,[-192,231],[-192,boulevard]);
      street(6,[-inner,-85],[-inner,137],[-141,137],[-141,231]);
    }else street(6,[inner,-85],[inner,231]);
    path([s*531,231],[s*531,-121],[s*24,-121]);
    street(7,[s*palaceLandings[0],palaceWharf.streetZ],[s===1?378:-ring,palaceWharf.streetZ]);
    if(s===1)street(7,[quays,-268],[ring,-268]);
    path([s*531,-268],[s*531,-573],[s*24,-573]);
    if(s<0)street(8,[-140,-382],[-416,-382],[-416,-379],[-486,-379],[-486,-382],[-ring,-382]);
    else street(8,[140,-382],[ring,-382]);
    path([s*334,-548],[s*334,-268]);
    path([s*158,-543],[s*158,-439],[s*334,-439]);
    path([s*153,-545],[s*334,-545]);
  }
  path([0,south],[0,south+97]);
  // The two market approaches end at different levels. The public
  // through lane hugs the west wall and crosses the quays at grade.
  street(8,[-792,-121],[-792,-41]);
  // The paving continues under the west market. From its threshold
  // the only actual passage follows the two surveyed stair flights.
  street(8,[-792,79],[-792,62]);
  line(8,false,[-792,62],[-792,0]);
  street(3,[-825,-85],[-825,79]);
  street(6,[-1082,7],[-825,7]);
  street(6,[-759,7],[-684,7]);
  street(6,[-998,-121],[-998,79]);
  // Turn in front of the grove before entering the centre of 大理寺.
  street(7,[-464,-268],[-464,-379]);
  street(7,[-451,-379],[-451,-408]);
  street(6,[-451,-592],[-451,-586]);
  street(7,[896,866],[896,southRows.at(-1)]);
  path([883,866],[883,southRows.at(-1)]);
  path([915,866],[915,southRows.at(-1)]);
  path([158,-85],[158,231]);
  path([349,-120],[349,231]);
  path([381,79],[381,231]);
  // These roads cross the imperial avenue between the lantern runs.
  const streets=[...crossways.map(way=>way[0][1]),...southRows];
  // Footpaths whose deck or paving is already modelled. Half-width includes
  // clearance for lamps, railings and the narrowest parts of each bend.
  const walks=[];
  function walk(half,...points){walks.push({half,walk:true,points})}
  walk(5.3,[0,south+70],[0,36]);
  walk(4.87,[0,-36],[0,CHANGAN.palace+31]);
  for(const s of [-1,1]){
    const arc=[[9,26],[15.6,22.6],[22.3,16],[26.2,8.25],[27.2,0]];
    const flank=arc.map(([x,z])=>[s*x,z]);
    walk(1.23,[0,36],...flank,...flank.slice(0,-1).reverse().map(([x,z])=>[x,-z]),[0,-36]);
  }
  walk(.73,[CHANGAN.marketX,-91],[CHANGAN.marketX,91]);
  walk(2.63,[-451,-408],[-451,-446]);
  walk(2.52,[-252,231],[-252,182]);
  walk(2.4,[793,79],[793,21]);
  walk(2.08,[422,79],[422,63]);
  walk(2.08,[779,southRows.at(-1)],[779,1014]);
  // From road level to an elevated deck. End indicates how far the same
  // walk continues at deck height. The builders read this table as well.
  const ramps=[
    // x, start, end of slope, deck height, width, end of walk, junction
    [0,-114,-126,2,14,-127,null],
    [0,south-28,south+mingdeDeck.north,mingdeDeck.height,20,south+mingdeDeck.north,null],
    [0,south+76,south+mingdeDeck.south,mingdeDeck.height,mingdeDeck.width,south+mingdeDeck.south,null],
    [245,69,56,2.46,11,15,79],
    [448,-118,-131,2.27,12,-209,-85],
    [-453,-96,-117,2.33,8,-122,-85],
    [-458,88,101,2.22,8,147,79],
    // The front walk ends at the gate. Past it the surveyed path
    // turns west, skirting the raised plinth in the middle.
    [-98,423,415,1.21,9,384,426],
    [992,1019,1013,2.18,6.8,991,southRows.at(-1)]
  ];
  for(const [x,,,,w,end,from] of ramps)if(from!==null)walk(Math.min(3,w*.25),[x,from],[x,end]);
  const segments=[...roads,...walks].flatMap(({points,width,walk,half})=>points.slice(1).map(([X,Z],i)=>{
    const [x,z]=points[i],dx=X-x,dz=Z-z;
    return {x,z,dx,dz,lengthSq:dx*dx+dz*dz,width:width??half*2,walk,
      half:half??(dx*dz!==0?1.36:Math.min(1.79,width*.33))};
  }));
  return {edge,north,south,inner,crossing,columns,northRows,southRows,sideGates,boulevard,
    streets,crossways,roads,segments,water,bridges,ramps,ramp:5,textureSpan:2688};
}
const outerCity=planOuterCity();

function streetProjection(s,x,z){
  return Math.max(0,Math.min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.lengthSq));
}
function nearCityRoad(plan,x,z,margin,crossingOnly=false){
  return plan.segments.some(s=>{
    if(crossingOnly&&!s.dz)return false;
    const t=streetProjection(s,x,z);
    return (x-s.x-s.dx*t)**2+(z-s.z-s.dz*t)**2<(s.width*.5+margin)**2;
  });
}

// The inner plane remains exactly level for the reflection pass. Roll the
// terrain up beyond the gates, keeping the skyline behind the palace low.
const cityTerrainSize=8300;
function cityTerrain(T){
  const {edge,north,south}=outerCity;
  const geo=new T.PlaneGeometry(cityTerrainSize,cityTerrainSize,222,222),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=-p.getY(i);
    const d=Math.max(Math.abs(x)-edge,north-z,z-south);
    if(d<142)continue;
    // Broad folds and irregular spurs leave a flat belt of land outside
    // the walls. Keep the south bridge and the entrance roads on that belt.
    const {sin,cos}=Math;
    const ridge=x*.0036+z*.0018+.7*sin(z*.0041);
    const hills=.41+.18*sin(ridge)+.24*cos(z*.0056+.58*sin(x*.0043))
      +.083*sin(x*.012-z*.013)+.061*cos(x*.019+z*.014)+.03*sin(x*.039+z*.031);
    const height=51+117*T.MathUtils.smoothstep(Math.abs(x),367,1580);
    p.setZ(i,height*Math.max(.02,hills)*T.MathUtils.smoothstep(d,142,680));
  }
  return geo;
}

// PlaneGeometry is rotated -90 degrees about X. In each quad the two
// faces meet on the SW-NE diagonal. Interpolate those actual vertices,
// including the flat band between the walls and the start of the hills.
function terrainLevel(geometry,x,z){
  const {width,height,widthSegments:w,heightSegments:h}=geometry.parameters;
  if(Math.abs(x)>width/2||Math.abs(z)>height/2)return -Infinity;
  const {edge,north,south}=outerCity;
  if(Math.max(Math.abs(x)-edge,north-z,z-south)<142-Math.max(width/w,height/h))return 0;
  const p=geometry.attributes.position;
  const i=Math.min(w-1,Math.floor((x/width+.5)*w)),j=Math.min(h-1,Math.floor((z/height+.5)*h));
  const a=j*(w+1)+i,b=a+w+1;
  const u=(x-p.getX(a))/(p.getX(a+1)-p.getX(a));
  const v=(z+p.getY(a))/(p.getY(a)-p.getY(b));
  if(u+v<=1)return p.getZ(a)*(1-u-v)+p.getZ(a+1)*u+p.getZ(b)*v;
  return p.getZ(b+1)*(u+v-1)+p.getZ(a+1)*(1-v)+p.getZ(b)*(1-u);
}

// Rasterise the plan once in world coordinates. The colour channels store
// water, paving and pools of lantern light. The map is generated offline in
// the browser and shares the existing ground material and reflection pass.
function cityGroundPlan(T,scene,pools){
  const {textureSpan,water,roads}=outerCity;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#000';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const scale=canvas.width/textureSpan;
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const {points,width} of roads){
    ctx.beginPath();
    for(const [x,z] of points)ctx.lineTo(x,z);
    ctx.lineWidth=width+1.4;ctx.strokeStyle='#006088';ctx.stroke();
    ctx.lineWidth=width;ctx.strokeStyle='#00ba22';ctx.stroke();
    ctx.lineWidth=width*.58;ctx.strokeStyle='#00ff00';ctx.stroke();
  }
  // Keep the water continuous beneath the raised decks.
  ctx.fillStyle='#ff0000';
  for(const [x,z,X,Z] of water){
    ctx.beginPath();
    ctx.roundRect(x,z,X-x,Z-z,Math.min(16,(Z-z)*.22,(X-x)*.22));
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
  // A soft amber pool on each shop apron, aligned to its entrance.
  const lamp=document.createElement('canvas');
  lamp.width=lamp.height=48;
  const paper=lamp.getContext('2d');
  const spill=paper.createRadialGradient(24,24,0,24,24,24);
  spill.addColorStop(0,'#0000ea');spill.addColorStop(.38,'#000096');
  spill.addColorStop(1,'#000000');
  paper.fillStyle=spill;paper.fillRect(0,0,48,48);
  for(const [x,z,r] of pools)ctx.drawImage(lamp,x-r,z-r,r*2,r*2);
  // Bake courtyard contact shade into the alpha channel. A single stamp
  // spreads the shade under the canopy without any per-frame shadow pass.
  const shade=document.createElement('canvas');
  shade.width=shade.height=64;
  const brush=shade.getContext('2d');
  const falloff=brush.createRadialGradient(32,32,1,32,32,32);
  falloff.addColorStop(0,'rgba(0,0,0,.94)');
  falloff.addColorStop(.56,'rgba(0,0,0,.65)');
  falloff.addColorStop(1,'rgba(0,0,0,0)');
  brush.fillStyle=falloff;brush.fillRect(0,0,64,64);
  ctx.globalCompositeOperation='destination-out';
  for(const o of scene.children){
    const house=o.name==='dwelling';
    if(!house&&o.name!=='willow'&&o.name!=='broadleaf')continue;
    const m=o.instanceMatrix.array;
    for(let i=0;i<m.length;i+=16){
      const x=m[i+12],z=m[i+14];
      if(house){
        const w=(Math.abs(m[i])+Math.abs(m[i+8]))*.49;
        const d=(Math.abs(m[i+2])+Math.abs(m[i+10]))*.49;
        ctx.fillStyle='rgba(0,0,0,.32)';
        ctx.fillRect(x-w-1,z-d-1,2*w+2,2*d+2);
        ctx.fillRect(x-w,z-d,2*w,2*d);
      }else{
        const r=Math.hypot(m[i],m[i+2])*.67;
        ctx.drawImage(shade,x-r,z-r,r*2,r*2);
      }
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.flipY=false;
  return texture;
}
