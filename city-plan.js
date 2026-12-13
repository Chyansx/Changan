// City coordinates are in metres, +X east, +Z south. The street spacing
// follows Tang Chang'an at about 1:4. Only the fantasy axis is anchored by
// the reference views. Shared offsets move the models, water, routes and pins.
const districtOffsets={
  west:[-540,0], quchi:[534,788], temple:[-545,815]
};
function districtPosition(district,[x,y,z,...rest]){
  const [dx,dz]=districtOffsets[district]??[0,0];
  return [x+dx,y,z+dz,...rest];
}

function planOuterCity(){
  const edge=1215,north=-1128,south=CHANGAN.southGate,inner=147,crossing=362;
  const quays=548,market=684,gardens=1082,ring=edge-26;
  const columns=[0,184,crossing,quays,market,902,gardens,ring];
  const northRows=[north+30,-940,-766,-592],southRows=[231,426,575,733,866,south-15];
  const sideGates=[-766,-85,426];
  const crossways=[
    [[-edge-30,-85],[35,-85],[55,-91],[90,-91],[118,-85],[edge+30,-85]],
    [[-ring,79],[39,79],[56,91],[82,91],[95,100],[112,100],[130,79],[ring,79]]
  ];
  const water=[],bridges=[],roads=[];
  function districtRects(output,id,rects){
    const [dx,dz]=districtOffsets[id];
    for(const [x,z,X,Z,...rest] of rects)output.push([x+dx,z+dz,X+dx,Z+dz,...rest]);
  }
  // Only streets with an uninterrupted passage are available on foot.
  // The paved service lanes inside individual compounds remain visual.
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
  bridges.push([233,-85,257,-85,7.8],[233,-121,257,-121,7.8],
    [402,-85,442,-85,8.2],[402,-121,442,-121,8.2]);
  districtRects(bridges,'quchi',[[349,135,349,190,6],[362,134,362,192,11],[381,135,381,190,6]]);
  for(const way of crossways)street(8,...way);
  for(const z of [...northRows,...southRows]){
    const x=sideGates.includes(z)?edge+30:ring;
    street(sideGates.includes(z)?12:8,[-x,z],[x,z]);
  }
  for(const z of [-85,79,...southRows.slice(0,-1)])bridges.push([1060,z,1073,z,10]);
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
    for(const [a,b] of [[northRows[0],northRows.at(-1)],[231,southRows.at(-1)]])
      street(7,[s*184,a],[s*184,b]);
    street(6,[s*inner,-85],[s*inner,231]);
    path([s*531,231],[s*531,-121],[s*24,-121]);
    street(7,[s*23,-268],[s===1?378:-ring,-268]);
    if(s===1)street(7,[quays,-268],[ring,-268]);
    path([s*531,-268],[s*531,-573],[s*24,-573]);
    street(8,[s*140,-382],[s*ring,-382]);
    path([s*334,-548],[s*334,-268]);
    path([s*158,-543],[s*158,-439],[s*334,-439]);
    path([s*153,-545],[s*334,-545]);
  }
  path([0,south],[0,south+62]);
  street(8,[-792,-121],[-792,79]);
  street(6,[-1082,7],[-684,7]);
  street(6,[-998,-121],[-998,79]);
  street(7,[-464,-268],[-464,-382],[-451,-406]);
  street(7,[-98,426],[-98,416]);
  street(7,[896,866],[896,southRows.at(-1)]);
  path([883,866],[883,southRows.at(-1)]);
  path([915,866],[915,southRows.at(-1)]);
  path([158,-85],[158,231]);
  path([349,-120],[349,231]);
  path([381,79],[381,231]);
  // These roads cross the imperial avenue between the lantern runs.
  const streets=[...crossways.map(way=>way[0][1]),...southRows];
  const segments=roads.flatMap(({points,width,walk})=>points.slice(1).map(([X,Z],i)=>{
    const [x,z]=points[i],dx=X-x,dz=Z-z;
    return {x,z,dx,dz,lengthSq:dx*dx+dz*dz,width,walk};
  }));
  return {edge,north,south,inner,crossing,columns,northRows,southRows,sideGates,
    streets,crossways,roads,segments,water,bridges,ramp:5,textureSpan:2688};
}
const outerCity=planOuterCity();

function streetProjection(s,x,z){
  return Math.max(0,Math.min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.lengthSq));
}
function nearCityRoad(plan,x,z,margin){
  return plan.segments.some(s=>{
    const t=streetProjection(s,x,z);
    return (x-s.x-s.dx*t)**2+(z-s.z-s.dz*t)**2<(s.width*.5+margin)**2;
  });
}

// The inner plane remains exactly level for the reflection pass. Roll the
// terrain up beyond the gates, keeping the skyline behind the palace low.
function cityTerrain(T){
  const {edge,north,south}=outerCity;
  const geo=new T.PlaneGeometry(8300,8300,222,222),p=geo.attributes.position;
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

// Rasterise the plan once in world coordinates. The colour channels store
// water, paving and pools of lantern light. The map is generated offline in
// the browser and shares the existing ground material and reflection pass.
function cityGroundPlan(T){
  const {textureSpan,water,roads}=outerCity;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d',{alpha:false});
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
  const texture=new T.CanvasTexture(canvas);
  texture.flipY=false;
  return texture;
}
