// The contour, the route surface and the planting all read the same banks.
// Each polyline stores the half-width of its swept path at every station.
const xuanduLand=(()=>{
  const {sin,cos,min,max,sqrt,abs,hypot}=Math;
  const {home,ascent:A,hill:h}=xuanduPlan;
  const top=xuanduSteps.at(-1).back;
  function ease(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}
  function ellipse(x,z,a,b,w,d){
    const u=(x-a)/w,v=(z-b)/d;
    return (sqrt(u*u+v*v)-1)*min(w,d);
  }
  function rounded(x,z,a,b,w,d,r){
    const p=abs(x-a)-w+r,q=abs(z-b)-d+r;
    return sqrt(max(0,p)**2+max(0,q)**2)+min(0,max(p,q))-r;
  }
  function paths(curves){
    const bands=[];
    for(const strip of curves)for(let i=1;i<strip.length;i++){
      const [x,z,r]=strip[i-1],[u,v,R]=strip[i],a=u-x,b=v-z,k=1/(a*a+b*b);
      const reach=max(r,R)+9;
      bands.push({x,z,r,a,b,k,d:R-r,left:min(x,u)-reach,right:max(x,u)+reach,
        near:max(z,v)+reach,far:min(z,v)-reach});
    }
    return (x,z)=>{
      let nearest=12;
      for(const q of bands){
        if(x<q.left||x>q.right||z>q.near||z<q.far)continue;
        const u=x-q.x,v=z-q.z,t=max(0,min(1,(u*q.a+v*q.b)*q.k));
        nearest=min(nearest,sqrt((u-t*q.a)**2+(v-t*q.b)**2)-q.r-t*q.d);
      }
      return nearest;
    };
  }
  const lowRoad=paths([
    [[0,96,4.2],[0,62,4.63],[0,53,4.947],[-1.71,45.68,6.34],[0,31.053,10.629],[0,19.03,7.411],[0,9.85,5.121]],
    [[-16.331,11.06,2.184],[-1.054,14.875,3.8],[16.335,11.06,2.28]],
    [[-78.4,47.73,5.482],[-50.71,39.896,4.201],[-37.75,33.781,5.415],[-23.11,38.354,4.956],[-10.872,44.571,5.734],[1.274,45.361,7.386],[18.156,42.648,5.629],[30.214,46.916,4.219],[51.925,46.231,3.263],[76.916,56.393,4.081],[95,43,3.327]],
    [[-37.75,33.781,5.415],[-35.41,12.76,4.463],[-36.85,-19.67,4.552],[-36.85,-32.875,3.249],[-31,-36,3.452]],
    [[-105.21,-39.628,5.629],[-77.355,-42.19,3.424],[-48.96,-42.19,3.516],[-37.874,-41.292,3.542],[-26.9,-34.19,5.002],[-14,-28.11,4.783],[1.498,-26.44,6.183],[18.863,-30.33,4.126],[31.651,-25.17,4.469],[56.23,-21.416,3.289],[78.162,-14.635,3.641],[94,-9,4.03]],
    [[0,-6,5.63],[0,-19.794,6.203],[1.498,-26.44,6.183],[4.695,-39.655,5.307],[1.816,-50.468,3.078],[9.826,-57.86,3.214],[23.404,-58.63,3.812],[37.839,-62.528,3.403],[43.461,-77.172,3.974]],
    [[-17.76,-12.725,2.546],[-14,-20.56,2.212],[0,-19.788,4.316],[17.771,-12.848,2.513]],
    [[17.771,-12.848,2.513],[23.517,-19.534,2.058],[30.23,-16.377,3.541],[30.852,-4.273,2.833],[30.306,8.52,2.851],[25.16,22.435,2.457],[20.482,32.375,3.152],[17.837,43.727,5.053]],
    [[34.016,-59.771,3.792],[34.474,-41.227,3.216],[31.651,-25.17,4.469]],
    [[76.916,56.393,4.081],[75.318,37.231,3.93],[81.911,23.955,2.851],[89.436,9.38,4.187],[94,-9,4.03]],
    [[60.273,-19.566,3.768],[57.533,-4.244,3.556],[57.68,11.635,3.362],[65.287,16.58,3.162],[67.91,25.389,2.84],[63.518,40.751,2.821],[56.186,46.622,3.291]]
  ]);
  const lowWater=paths([
    [[-15.31,-53.49,4.6],[-15.04,-46.017,6.531],[-15.996,-41,4.786],[-14.61,-36.645,2.561]],
    [[-49.71,-26.43,5.071],[-41.056,-25.27,5.668],[-36.85,-24.71,4.186],[-29.331,-23.907,3.832],[-26.236,-19.57,2.633]],
    [[42.036,-18.439,1.77],[43.231,-11.006,5.821],[43.15,1.972,7.794],[40.461,11.902,4.167],[42.684,21.46,6.018],[46.169,31.846,9.357],[44.633,37.677,4.162]],
    [[89.712,16.488,2.664],[85.695,22.346,8.176],[88.831,30.454,5.416],[86.143,35.14,2.135]],
    [[-81.359,14.796,3.742],[-73.571,7.303,4.166],[-71.881,-3.454,4.17]]
  ]);
  const highWater=paths([
    [[-21.404,-76.496,1.614],[-17.466,-73.857,2.034],[-16.549,-70.368,2.197],[-17.341,-65.423,2.073],[-14.688,-60.25,2.346],[-15.31,-53.425,3.515]],
    [[-47.416,-70.16,1.184],[-46.824,-66.164,1.868],[-44.023,-63.371,2.014],[-38.384,-62.902,1.966],[-35.524,-64.689,1.378],[-34.951,-68.56,1.529],[-37.755,-71.064,1.544],[-44.356,-72.838,1.337],[-47.416,-70.16,1.184]]
  ]);
  const highRoad=paths([
    [[-26.9,top,3.412],[-27.762,-62.456,3.739],[-29.434,-69.207,3.66],[-30.596,-77.948,3.425],[-30.995,-82.216,3.425]],
    [[-50.313,-82.065,2.474],[-50.041,-73.23,2.516],[-48.44,-65.33,1.789],[-44.484,-59.469,2.411],[-36.94,-58.898,2.638],[-26.955,-62.411,3.577]],
    [[-27.762,-62.456,3.739],[-21.191,-57.868,2.518],[-14.447,-56.94,2.124],[-7.424,-58.862,2.03],[-3.243,-61.038,1.728]]
  ]);
  function hillDistance(x,z){
    const sw=rounded(x,z,-36.227,-83.512,22.338,30.191,10.01);
    const ne=rounded(x,z,-6.14,-83.946,18.096,31.164,8.677);
    return max(min(sw,ne),z-top-6.781*ease((abs(x-A.x)-3.461)/9.783),
      xuanduPlan.bounds[1]+3.31-z);
  }
  function ripple(x,z){
    return .547*sin(.333*x+.459*z)+.273*cos(1.862*x-.396*z)+.18*sin(.149*z-1.397*x);
  }
  function lower(x,z){
    const r=ripple(x,z),g=sin(.119*x+.061*z)*sin(.131*z-.083*x);
    const road=lowRoad(x,z)+.214*r+.794*g;
    const bank=min(lowWater(x,z),ellipse(x,z,-52.065,-23.94,5.42,5.04),
      ellipse(x,z,36.626,29.604,8.168,7.547),ellipse(x,z,50.474,27.331,6.406,7.869))
      +.393*r+.731*g;
    const edge=rounded(x,z,-4,-27,126,126,41)+4.52*g+2.231*r;
    const clean=min(rounded(x,z,0,-1.7,27.941,12.916,1.6),hypot(abs(x)-10.14,z-20.57)-2.103,
      rounded(x,z,0,62.814,26.511,6.21,1.3),rounded(x,z,-60.817,-42.19,11.825,21.645,2.69),
      rounded(x,z,A.x,-43.629,A.width*.71,12.19,1.122));
    const lift=ease(min(road+.669,clean)/2.413);
    const hills=ease((abs(x)-81)/29)+ease((-z-70)/27);
    const ground=lift*(.126+r*.162+(.5+.5*g)*.382+hills*(2.963+1.79*g));
    const cut=ease((1.011-bank)/2.26);
    // Taper the four banks down to the actual street instead of ending a
    // raised grass surface in mid-air. The stone approach supports the
    // centre of the south apron up to the first tread of the sloped deck.
    const margin=xuanduMargin(x,z);
    const lip=z>65?max(margin,4.34-abs(x)):margin;
    const blend=ease(lip/3.83);
    const y=ground*(1-cut)-1.967*cut-.069*ease((edge+12)/8);
    return [y*blend-xuanduPlan.level*(1-blend),road,bank,edge];
  }
  function upper(x,z){
    const edge=hillDistance(x,z),[u,d]=xuanduHillLocal(x,z);
    const r=ripple(x,z),g=sin(.441*x+.16*z)*cos(.181*z-.317*x);
    const quiet=min(rounded(x,z,home.x,home.z+.12,15.78,10.395,1.2),
      rounded(x,z,-43.616,-78.943,6.32,5.631,2.2));
    const trail=d<18?0:d>33?4.128-.187*(d-33):4.098*ease((d-17.369)/8.318);
    const footway=max(abs(u-trail)-(d<14?4.851:1.385)+.202*r,3.1-d,d-43.9);
    // The oblique view across the steps has a shelf of level ground on
    // their east side. Its broken front lip stops short of the bridge path.
    const east=rounded(u,d,6.83,13.835,3.713,7.284,1.694)+.09*r;
    const road=min(highRoad(x,z)+.332*r,footway,east+1.339);
    const creek=29.938-.01989*(u-4.057)+ease((abs(u-4.057)-1.752)/6.43)*(.457*sin(u*.625)+.112*r);
    const water=max(abs(d-creek)-2.782+.078*r,-13.795-u,u-14.44);
    const bank=min(highWater(x,z)+.233*r,water);
    const cliff=ease((edge+.073)/3.111);
    const cut=ease((.558-bank)/1.346);
    const shelf=max(abs(u)-8.595,d-h.stair-.951*ease((2.412-abs(u))/.983),1.3-d);
    const ledge=h.platform*ease((.011-min(shelf,east))/.871);
    const monument=ellipse(u,d,h.beacon.x,h.beacon.z,2.104,1.901);
    const plinth=h.beacon.top*ease(-monument/1.211);
    const detail=ease(min(quiet,abs(u)-1.863+d*.032,road+.249)/1.513);
    const grass=detail*(.091+.091*g+.106*r);
    const surface=home.y+max(ledge,plinth,grass)*(1-cut)-1.102*cut;
    let y=surface-(surface+1.544)*cliff;
    if(abs(x-A.x)<3.581&&z>top)y=min(y,home.y-(z-top)*.811);
    return [y,road,bank,edge];
  }
  return {lower,upper,hillDistance,ripple,ellipse,ease};
})();

function xuanduGroundAxes(upper){
  function stations(spans){
    const result=[];
    let x=spans[0];
    for(let i=1;i<spans.length;i+=2){
      const n=spans[i],b=spans[i+1];
      for(let j=0;j<n;j++)result.push(x+(b-x)*j/n);
      x=b;
    }
    result.push(x);
    return result;
  }
  const [west,north,east,south]=xuanduPlan.bounds;
  return {
    xs:stations(upper?[-63,52,-35,96,-11,110,16]:[west,24,-73,188,68,11,east]),
    zs:stations(upper?[north,23,-98,172,-58,22,-48]:[north,27,-83,198,66,10,south])
  };
}

const xuanduGround=stagedBuilding(function* (work,upper){
  const {geo,put,mat,surfaceGeometry}=work;
  const {lower,upper:high}=xuanduLand,{hill}=xuanduPlan;
  const sample=upper?high:lower;
  const name=upper?'xtRavineGrass':'xtCourtGrass';
  const {xs,zs}=xuanduGroundAxes(upper);
  const count=xs.length,xyz=[],uv=[],faces=[],water=[];
  const level=upper?hill.y-.314:xuanduPlan.water;
  const row=[];
  // The upper plate has its own stream, almost ten metres above the lake.
  // Intersect the actual sloping banks with the water plane; don't let the
  // plane continue over the edge of the precipice.
  for(let j=0;j<zs.length;j++)for(let i=0;i<count;i++){
    if(!i&&j&&!(j%16))yield;
    const x=xs[i],z=zs[j],k=xyz.length/3;
    const [y,road,bank,edge]=sample(x,z);
    xyz.push(x,y,z);uv.push(road,bank);
    row.push(edge);
    if(!i||!j)continue;
    const a=k-count-1;
    const rightEdge=Math.min(row[a],row[a+1],row[k-1],row[k]);
    if(!upper||rightEdge<3.12)faces.push(a,k-1,k,a,k,a+1);
    if(rightEdge<-.17&&Math.min(uv[a*2+1],uv[a*2+3],uv[k*2-1],bank)<.22){
      water.push(a,k-1,k,a,k,a+1);
    }
  }
  // Compact the strips. Unused vertices do not have a surface normal and
  // would also unnecessarily expand the baked contact atlas.
  function grid(indices,pool){
    const point=[],st=[],used=new Map();
    for(let i=0;i<indices.length;i++){
      const k=indices[i];
      if(!used.has(k)){
        used.set(k,point.length/3);
        const x=xyz[k*3],z=xyz[k*3+2];
        point.push(x,pool?level:xyz[k*3+1],z);
        if(pool)st.push(x*.082,z*.082);
        else st.push(uv[k*2],uv[k*2+1]);
      }
      indices[i]=used.get(k);
    }
    return surfaceGeometry(point,st,indices);
  }
  // Sample the same diagonal as the rendered triangles. Evaluating the
  // continuous bank formula between grid points left roots above steep shores.
  function interval(axis,x){
    let lo=0,hi=axis.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(x<axis[mid])hi=mid;
      else lo=mid;
    }
    return lo;
  }
  const heights=new Float32Array(xyz.length/3);
  for(let i=0;i<heights.length;i++)heights[i]=xyz[i*3+1];
  work[upper?'mountHeight':'courtHeight']=(x,z)=>{
    if(x<xs[0]||x>xs.at(-1)||z<zs[0]||z>zs.at(-1))return sample(x,z)[0];
    const i=interval(xs,x),j=interval(zs,z),k=j*count+i;
    const dx=(x-xs[i])/(xs[i+1]-xs[i]),dz=(z-zs[j])/(zs[j+1]-zs[j]);
    const a=heights[k],b=heights[k+1],c=heights[k+count],d=heights[k+count+1];
    return dx>dz?a+(b-a)*dx+(d-b)*dz:a+(c-a)*dz+(d-c)*dx;
  };
  yield;
  geo[name]=grid(faces,false);
  put(name,0,0,0,1,1,1,0x697258,mat.earth);
  const id=upper?'xtHighWater':'xtCourtWater';
  geo[id]=grid(water,true);
  put(id,0,0,0,1,1,1,0x477576,mat.pool);
});
