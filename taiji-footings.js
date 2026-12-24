// Contact from objects that actually touch a slab. The wide occlusion
// and the short lip of the sole have different radii. All heights in the
// same column of this map belong to a single walkable level.
function taijiFootings(T){
  const {abs,max,min,round,SQRT1_2}=Math;
  const rate=20,w=84*rate,h=3460,p=taijiPlan,c=taijiCourt;
  const bytes=new Uint8Array(w*h).fill(255);
  function pad(x,z,a,b,reach,strength,cut=0){
    const X=x+42,Z=z+30;
    // The upper hundred metres use five-centimetre cells. Across the
    // lower court the interval doubles in Z to stay within one R8 map.
    const row=d=>d>100?2000+(d-100)*10:d*rate;
    const low=Math.max(0,Math.floor(row(Z-b-reach)));
    const high=Math.min(h,Math.ceil(row(Z+b+reach)));
    const left=Math.max(0,Math.floor((X-a-reach)*rate));
    const right=Math.min(w,Math.ceil((X+a+reach)*rate));
    for(let j=low;j<high;j++){
      const depth=j<2000?(j+.5)/rate:100+(j-1999.5)*.1;
      const dz=abs(depth-Z)-b;
      for(let i=left;i<right;i++){
        const dx=abs((i+.5)/rate-X)-a;
        const d=max(dx,dz,(dx+dz+cut)*SQRT1_2);
        const t=max(0,min(d/reach,1)),k=j*w+i;
        bytes[k]=round(bytes[k]*(1-strength*(1-t*t*(3-2*t))));
      }
    }
  }
  function foot(x,z,a,b,spread,bevel=0){
    pad(x,z,a,b,spread,.483,bevel);
    pad(x,z,a,b,.138*spread+.032,.746,bevel);
  }
  for(const [x,z]of taijiLamps)foot(x,z,.337,.337,.447,.029);
  for(const s of [-1,1]){
    for(const [x,z]of c.lights)foot(s*x,z,.616,.616,.713,.528);
    for(const [x,z]of [...c.flags,[19.49,68.32],[33.73,68.32]])foot(s*x,z,.721,.724,.936,.233);
    foot(s*37.829,14.355,.327,25.172,.533);
    foot(s*30.898,69.142,10.21,.29,.415);
    foot(s*41.324,64.027,.307,5.144,.551);
    foot(s*19.455,86.113,.729,16.287,.747);
    foot(s*6.864,172.134,.326,37.161,.532);
    foot(s*7.213,208.937,.896,.947,1.763,.173);
    for(const z of p.rows){
      foot(s*p.half,z,1.169,1.169,1.386,.105);
      foot(s*p.aisle,z,.953,.953,1.104,.088);
      foot(s*28.64,z,.559,.748,.772,.05);
    }
    foot(s*28.74,11.109,.245,22.41,.823);
    foot(s*28.74,47.429,.245,8.886,.764);
    foot(s*25.674,55.54,2.492,.367,.822);
    foot(s*36.29,55.667,6.317,1.087,1.674);
    foot(s*17.545,-10.33,10.94,1.049,1.894);
    foot(s*8.184,-9.88,1.487,1.208,1.217);
    foot(s*26.335,-9.726,1.274,1.529,.917);
    foot(s*7.225,-20.467,.147,9.199,1.127);
    for(const {points} of taijiBalustrades)for(let i=1;i<points.length;i++){
      const [z0,x0]=points[i-1],[z1,x1]=points[i];
      const d=z0-z1,span=Math.max(.042,d);
      // Adjacent soft tails on the sloping sections share a combined
      // density, so a densely sampled flare does not blacken the floor.
      pad(s*(x0+x1)*.5,(z0+z1)*.5,.171,.5*span,.456,.557*Math.min(1,span/.625));
    }
    for(const [x,z,r]of [[1.915,-26.575,.237],[2.426,-27.1,.252],[3.284,-27.63,.259]])
      foot(s*x,z,r,r,.392,.093);
  }
  pad(0,c.foot-.021,c.half,.046,.712,.471);
  pad(0,c.foot,c.half,.011,.26,.61);
  pad(0,c.landing+.021,c.passage,.048,.613,.637);
  pad(0,c.bridge.gate,11.616,1.018,2.547,.637);
  foot(0,-28.71,3.864,.566,.719,.117);
  foot(0,-26.946,1.502,.563,.718,.144);
  foot(0,-25.999,1.137,.211,.261);
  for(const {half,z,n,run} of p.flights){
    pad(0,z+(n-1)*run-.041,half,.043,.411,.409);
    pad(0,z+(n-1)*run-.023,half,.028,.098,.574);
  }
  const map=new T.DataTexture(bytes,w,h,T.RedFormat);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}
