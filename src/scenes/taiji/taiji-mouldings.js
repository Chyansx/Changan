// A named stock of profiles, cut and swept in the coordinates of one building.
function taijiMouldings(work,prefix){
  const {T,geo,put,surfaceGeometry}=work;
  const {PI,hypot,sin,cos}=Math;
  const key=name=>prefix+name;
  const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  const rect=(w,h,b)=>[[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],
    [w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]];
  const circle=n=>Array.from({length:n},(_,i)=>[cos(2*PI*i/n),sin(2*PI*i/n)]);

  // Straight cheeks, eased arrises, separate end grain. Sweep each section
  // away from its front face. A set of cut rafters can share one mesh even
  // though their lengths, camber and mitres all differ.
  const stock=new Map(),cuts=new WeakMap();
  function blank(name){
    if(!stock.has(name))stock.set(name,{xyz:[],uv:[],idx:[]});
    return stock.get(name);
  }
  function sweep(name,section,stations,at,omitCaps=false){
    const {xyz,uv,idx}=blank(name),length=stations.length,n=section.length;
    const rings=stations.map(t=>section.map(([x,y])=>at(t,x,y)));
    const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    for(let i=0;i<n;i++){
      let v=0;
      for(let j=0;j<length;j++){
        const a=rings[j][i],b=rings[j][(i+1)%n],k=xyz.length/3;
        if(j){
          v+=dist(a,rings[j-1][i]);
          idx.push(k-2,k,k+1,k-2,k+1,k-1);
        }
        xyz.push(...a,...b);uv.push(0,v,dist(a,b),v);
      }
    }
    if(omitCaps)return;
    if(!cuts.has(section)){
      cuts.set(section,T.ShapeUtils.triangulateShape(section.map(v=>new T.Vector2(...v)),[]));
    }
    for(const j of [0,length-1]){
      const k=xyz.length/3;
      rings[j].forEach((a,i)=>{xyz.push(...a);uv.push(...section[i]);});
      for(const [a,b,d] of cuts.get(section))idx.push(k+a,k+(j?d:b),k+(j?b:d));
    }
  }
  function mount(name,col,mode){
    const {xyz,uv,idx}=stock.get(name);
    geo[key(name)]=surfaceGeometry(xyz,uv,idx);
    stock.delete(name);
    if(col!==undefined)put(key(name),0,0,0,1,1,1,col,mode);
  }
  return {key,steps,rect,circle,blank,sweep,mount};
}
