// The two ends share the same castings. Coordinates are in metres from the
// centre of the barge, with +Z pointing out over the southern approach.
function festivalFigurehead(work,barge,station){
  const {PI,sin,cos,abs}=Math;
  const bronze=0x98623b,copper=0x815039,shade=0x624035,gilt=0xc69350,teal=0x254545;

  // Interpolate paired outlines together, including the thickness of the
  // casting. Keep the end sections exact so the rolled tips close cleanly.
  function loft(keys,t){
    const n=keys.length-1,s=t*n,i=Math.min(Math.floor(s),n-1),f=s-i;
    const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(n,i+2)];
    if(t===1)return keys[n];
    return b.map((v,j)=>v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+
      f*(3*(v-c[j])+d[j]-a[j]))));
  }

  // Each finish owns a strip of the same cross-section. Adjacent strips
  // meet at identical vertices rather than covering one another with decals.
  function cast(name,color,cols,rows,point){
    work.patch(name,cols,rows,point);
    for(const yaw of [0,PI])work.put(name,0,0,barge,1,1,1,color,86,yaw);
  }

  // Lower feather edge, top of the wave, half-depth. Rings run all the
  // way from the port tip to starboard, wrapping both faces of the wings.
  const span=[
    [0,9.81,0,11.63,.54],[.53,10.26,.47,11.73,.57],
    [1.02,10.55,.91,11.81,.54],[1.46,10.58,1.26,12.01,.51],
    [1.78,10.36,1.42,12.34,.51],[2.13,10.08,1.68,12.56,.54],
    [2.52,9.93,2.12,12.58,.58],[2.98,9.95,2.66,12.43,.58],
    [3.48,10.12,3.29,12.21,.53],[4,10.39,3.93,12.03,.49],
    [4.49,10.75,4.49,11.98,.44],[4.94,11.22,4.91,12.08,.36],
    [5.32,11.79,5.18,12.34,.25],[5.49,12.38,5.36,12.64,.13],
    [5.52,12.94,5.52,12.94,0]
  ];
  function vane(name,color,section){
    const cols=section.length-1;
    const steps=span.length-1;
    cast(name,color,cols,10*steps,(u,t)=>{
      const side=2*t-1,k=abs(side);
      const [low,y0,high,y1,thick]=loft(span,k);
      const [h,depth]=section[Math.round(u*cols)];
      const x=low+(high-low)*h;
      const phase=2*PI*((steps*k-4)*(.55+.088*h)+.46*h-.23*sin(PI*h));
      const fan=sin(PI*k)**2;
      const y=y0+(y1-y0)*h-.048*fan*(1-h)**4*cos(phase);
      const flutes=depth>0 ? .173*fan*cos(phase)*sin(PI*Math.min(h/.696,1)):0;
      // Ease out from the sheer under the outboard third, then bring the
      // very tips forward again. The lower edge cups back under the deck.
      const back=station(.136*x,1.025,0)[2]-barge+.014*x*x+1.76*(x/5.52)**6;
      const z=back+thick*(depth+flutes+.19*h-.94*(1-h)**3);
      return [side<0?-x:x,y,z,h,t];
    });
  }
  vane('bargePinions',copper,[
    [.976,-.284],[.893,-.456],[.69,-.572],[.428,-.6],[.19,-.497],
    [.053,-.314],[.011,-.152],[0,0],[.014,.217],[.057,.457],[.13,.675],
    [.217,.824],[.313,.921],[.409,.961],[.502,.946],[.583,.891],
    [.642,.823],[.682,.748],[.696,.688]
  ]);
  vane('bargeChase',teal,[[.696,.688],[.717,.656],[.737,.7]]);
  vane('bargeBreaker',bronze,[
    [.737,.7],[.762,.819],[.801,.914],[.851,.934],[.911,.817],[.955,.618]
  ]);
  vane('bargeGoldLip',gilt,[
    [.955,.618],[.98,.514],[.995,.312],[1,.068],[.996,-.156],[.976,-.284]
  ]);

  // A turned-back shoulder grows out of the upper fold. Its free end
  // draws in towards the neck, leaving a crescent of open air below it.
  const turn=[
    [1.028,12.433,14.516,0,0],[1.152,12.577,14.41,.091,.117],
    [1.402,12.68,14.271,.152,.207],[1.728,12.672,14.125,.164,.229],
    [2.046,12.58,13.99,.139,.227],[2.383,12.437,13.797,.106,.176],
    [2.704,12.319,13.551,0,0]
  ];
  for(const side of [-1,1]){
    cast(side<0?'bargeWestCurl':'bargeEastCurl',bronze,14,22,(u,t)=>{
      const [x,y,z,r,d]=loft(turn,t);
      const a=side*(2*u-1)*PI;
      return [side*x,y+r*sin(a),z+d*cos(a),u,t];
    });
  }

  // From its mounting on the bow the breast sweeps up and out into
  // a short, pitched crown. The inlay narrows to a point at the breast.
  // Each ring gives height, half-breadth, back, front and the inlay angle.
  const keel=[
    [7.46,0,10.89,10.89,.31],[7.79,.15,10.758,11.645,.41],
    [8.39,.26,11.337,12.57,.35],[9.17,.427,12.16,13.57,.24],
    [9.85,.661,12.83,14.394,.164],[10.37,.952,13.321,14.907,.091],
    [10.79,1.095,13.625,15.157,.057],[11.21,.985,13.814,15.239,.19],
    [11.54,.694,13.983,15.217,.447],[11.89,.418,14.06,15.143,.713],
    [12.32,.293,14.132,15.087,.799],[12.72,.249,14.244,15.178,.774],
    [12.97,.249,14.376,15.367,.664],[13.117,.221,14.566,15.321,.484],
    [13.21,.138,14.754,15.153,.32],[13.242,0,14.974,14.974,.28]
  ];
  function breast(name,color,columns,arc){
    cast(name,color,columns,60,(u,t)=>{
      const [height,w,back,front,b]=loft(keel,t);
      const [a,relief]=arc(u,b);
      const r=(front-back)*.5;
      const y=height-.267*r*cos(a)*t**9;
      const z=back+r*(1+cos(a)+relief);
      return [w*sin(a),y,z,u,t];
    });
  }
  const ridge=b=>.12+.173*b;
  breast('bargeBreast',bronze,26,(u,b)=>{
    const a=PI+(1-2*u)*(PI-b-ridge(b));
    const q=Math.min(a,2*PI-a);
    return [a,.175*Math.exp(-(((q-b-ridge(b))/.26)**2))];
  });
  breast('bargeThroat',shade,10,(u,b)=>[(1-2*u)*b,.024+.145*(1-abs(2*u-1))**2]);
  for(const side of [-1,1]){
    breast(side<0?'bargeWestBrow':'bargeEastBrow',gilt,4,(u,b)=>{
      const v=side>0?1-u:u;
      return [side*(b+ridge(b)*v),.024+.151*v+.069*sin(PI*v)];
    });
  }

  // Tail feathers follow the hull section between the two lower strakes.
  // Angular and height offsets turn the broad faces with the rising curl.
  // The crowns stand clear of the planks, the backs bed into the shell.
  const scroll=[
    [0,.663,0,0,.73,0],[.073,.582,.018,.015,.558,.223],
    [.173,.478,.017,.021,.39,.223],[.284,.387,.012,.026,.323,.213],
    [.407,.338,.008,.032,.316,.232],[.523,.344,-.009,.039,.363,.293],
    [.611,.396,-.034,.036,.418,.359],[.664,.482,-.056,.015,.456,.39],
    [.673,.58,-.053,-.009,.476,.347],[.649,.666,-.033,-.015,.583,.205],
    [.596,.727,0,0,.827,0]
  ];
  function tail(name,color,profile){
    const cols=profile.length-1;
    cast(name,color,cols,88,(u,t)=>{
      const side=2*t-1;
      const [angle,level,da,dh,lift,d]=loft(scroll,abs(side));
      const [lateral,relief]=profile[Math.round(u*cols)];
      const h=level+dh*lateral,r=.767+(h-.267)*(.18/.446);
      const [x,y,z]=station(angle+da*lateral,r,3.86*(h-1));
      return [side<0?-x:x,y,z-barge+lift+d*relief,.5+.5*lateral,t];
    });
  }
  tail('bargeTrain',bronze,[
    [.41,.821],[.641,.566],[.856,.324],[.973,.088],[1,-.138],
    [.89,-.706],[.534,-1.433],[0,-1.912],[-.54,-1.495],[-.91,-.687],
    [-1,-.225],[-.976,.057],[-.84,.348],[-.591,.595],[-.274,.751],
    [-.032,.796],[.143,.761]
  ]);
  tail('bargeTrainSpine',gilt,[[.143,.761],[.198,.936],[.269,1],[.34,.952],[.41,.821]]);
}
