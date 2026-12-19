// The gate opens towards a street, not another enclosed grandstand.
// Clear lanes between the roofs preserve the view out through the bars.
function yanwuStreet(work){
  const {mat,box,put}=work;
  const {PI}=Math,turn=-PI*.5;
  const floor=yanwuPlan.track-.097;
  const tan=0xae8566,cream=0xe6ccac,wood=mat.lacquer,blue=0x456457;
  const dark=0x603329,red=0x90472c,brass=0xb98347;
  box(0,floor-.553,0,478,1.106,478,0x927766,mat.curb);
  // A low double-eaved ribbon is visible across the street. Open
  // columns, clerestory, hanging fascia and doors align on each bay.
  for(const [i,[z,w,h]]of [[-41.893,12.314,8.315],[-23.363,8.911,9.239],[-10.756,13.16,6.796],
    [3.658,12.827,8.113],[19.166,15.389,7.486],[34.43,12.344,9.121],[50.526,16.934,7.671]].entries()){
    const x=31.771+(i%3)*.469;
    const {lay}=courtBay(work,x,z,turn);
    const n=Math.round(w/3.73),span=(w-.861)/n;
    lay('box',0,(h+floor)*.5,-.563,w-.723,h-floor,7.519,tan,mat.curb);
    lay('box',0,floor+.358,.614,w-.65,.963,10.38,0xc39c7c,mat.curb);
    for(const [v,t,d,c,k=wood]of [[3.513,.571,10.588,dark],[3.848,.157,11.06,cream,mat.stoneHall],
      [4.085,.269,10.887,red],[h-.67,.332,8.12,dark],[h-.22,.301,8.686,red]]){
      lay('box',0,v,.226,w-.35,t,d,c,k);
    }
    for(let j=0;j<=n;j++){
      const left=(j-.5*n)*span;
      lay('box',left,1.463,4.876,.224,4.297,.254,red,wood);
      lay('plate',left,3.396,4.876,.672,.279,.607,dark,wood);
      lay('box',left,(h+4.083)*.5,3.047,.209,h-4.067,.415,red,wood);
      if(j===n)continue;
      const c=left+span*.5;
      for(const [v,d,t,col,k]of [[1.316,3.219,3.2,dark,wood],
        [h-1.422,3.266,1.928,0x57403a,wood],[h-1.422,3.356,1.513,cream,mat.window],
        [3.007,5.257,.583,(j+i)%3?blue:0x9d5034,mat.felt]]){
        lay('box',c,v,d,span-.325,t,.162,col,k);
      }
      for(let f=-2;f<=2;f++)lay('box',c+f*span*.152,h-1.425,3.453,.079,1.661,.133,dark,wood);
      lay('shield',c,3.002,5.35,.336,.434,.062,brass,mat.gilt);
    }
    yanwuHip(work,x,h,z,w+.435,9.385,1.603,true,turn);
    if(i===2||i===4){
      box(x,h+.587,z,4.341,1.521,w*.651,red,wood);
      yanwuHip(work,x,h+1.559,z,w*.746,6.411,1.42,false,turn);
    }
  }
  for(const x of [23.162,25.607]){
    box(x,floor+.134,3.613,.491,.541,105.641,cream,mat.curb);
    for(let j=-9;j<=10;j++){
      const z=5.119*j;
      put('plate',x,floor+.352,z,.697,.947,.684,tan,mat.stoneHall);
      put('plate',x,floor+.877,z,.795,.159,.765,0xb08351,mat.stoneHall);
    }
  }
}

function yanwuSkyline(work){
  const {box,mat,sides}=work;
  const {PI}=Math,floor=yanwuPlan.track-.14;
  const terracotta=0x9d563a,pine=0x33594e,red=0x804632,buff=0xccae8b,dark=0x603428;
  const wood=mat.lacquer,stone=mat.curb;
  // Reserve the entire overhang of each landmark before filling out the
  // rows behind it. The perpendicular lanes share these same corners.
  const plots=[];
  function reserve(x,z,w,d,turn){
    if(turn)[w,d]=[d,w];
    if(plots.some(p=>Math.abs(p.x-x)<(p.w+w)*.5+.32&&Math.abs(p.z-z)<(p.d+d)*.5+.32))return false;
    plots.push({x,z,w,d});
    return true;
  }
  function town(x,z,y,w,d,hue,turn=0){
    if(!reserve(x,z,w,d,turn))return;
    const {lay}=courtBay(work,x,z,turn);
    box(x,(y+floor)*.5,z,w*.779,y-floor,d*.811,hue,stone,turn);
    box(x,y-.721,z,w*.854,.448,d*.859,dark,wood,turn);
    box(x,y-3.272,z,w*.837,.283,d*.879,red,wood,turn);
    for(const s of sides){
      lay('box',0,y-1.998,s*d*.404,w*.737,1.767,.204,dark,wood);
      for(let j=-2;j<=2;j++){
        const u=j*w*.146;
        lay('box',u,y-1.973,s*d*.416,w*.123,1.224,.096,buff,mat.window);
        lay('box',u,y-1.973,s*d*.426,.131,1.234,.163,red,wood);
      }
      for(const t of sides)lay('box',t*w*.376,(y+floor)*.5,s*d*.403,.293,y-floor,.28,red,wood);
    }
    yanwuHip(work,x,y,z,w,d,1.24+.076*d,false,turn);
  }
  // The pointed crests break the skyline in small groups to either
  // side of the broadcast box, leaving a gap over the north wall.
  const spires=[
    [-48.4,-80,28,6.882,3],[-50.22,-99,32.98,7.124,3],[-43.81,-116,31.17,9.249,2],
    [-38.24,-128,29.514,10.21,2],[-31,-76,16.628,9.758,2],[-21.76,-82,19.212,6.133,2],
    [-16.773,-66,16.311,6.944,1],[42.439,-106,23.145,7.931,3],[44.762,-91,19.166,7.346,3],
    [40.6,-77,16.903,6.389,2],[38.65,-62,17.55,9.486,2],[32.4,-74.7,11.38,8.263,1],
    [35.318,-52.153,12.916,6.812,1],[55.143,-17.413,18.963,9.511,3],[59.23,8.843,24.21,12.171,3],
    [56.668,48.781,18.266,8.419,2],[3.139,91.527,25.883,10.298,3],
    [-51.64,60.837,23.629,7.24,2],[-62.97,16.709,30.01,11.394,3],[-56.22,-31.136,28.146,8.783,2]
  ];
  for(const [i,[x,z,top,w,n]] of spires.entries()){
    const span=w*(1+(n-1)*.075);
    reserve(x,z,span,span*.852);
    const rise=Math.min(2.184,w*.211),step=w*.355,y=top-rise;
    const deck=y-(n-1)*step,body=w*.637;
    box(x,(floor+y)*.5,z,body,y-floor,body*.839,i%2?buff:terracotta,stone);
    for(const j of sides)for(const d of sides){
      box(x+.491*j*body,(floor+deck)*.5,z+.408*d*body,.224,deck-floor,.289,dark,wood);
    }
    for(const s of [.246,.676,.913]){
      box(x,deck*s,z,body+.329,.306,.839*body+.314,red,wood);
    }
    for(let j=0;j<n;j++){
      const h=y-step*j,a=w*(1+j*.075),d=a*.852;
      const b=j===n-1?1.871:step*.658;
      box(x,h-b*.493,z,a*.684,b,d*.711,dark,wood);
      box(x,h-.616*b,z,a*.704,.388*b,d*.736,i%3?buff:red,stone);
      box(x,h-.887*b,z,a*.781,.153,d*.812,0xc39457,mat.gilt);
      for(const s of sides)for(let k=-2;k<=2;k++){
        box(x+k*a*.16,h-.591*b,z+.367*d*s,.121,b*.635,.124,red,wood);
        if(k%2===0)box(x+.354*a*s,h-.591*b,z+k*d*.16,.131,b*.635,.123,red,wood);
      }
      yanwuHip(work,x,h,z,a,d,rise,false);
    }
    box(x,top+.106,z,.213,.729,.203,0xc99349,mat.gilt);
  }
  // Lower, wider roofs alternate in the alleys. Details vanish into the
  // blue atmosphere before the fine railing on the front walk is lost.
  for(let i=0;i<9;i++){
    const shift=i%3,run=(i-4)*16.86;
    const hue=shift?0xc99c76:0xb76f4f,turn=PI/2;
    if(i>0&&i<8){
      town(44.65,run+8.9,6.619+shift*1.178,15.74,9.544,hue,turn);
      town(-39.772,run+8.9,8.626+shift*1.198,15.967,12.671,hue,turn);
    }
    town(run,-55.82,8.103+1.063*shift,15.361,10.724,hue);
    town(run,74.1,9.118+shift*.684,15.826,12.34,hue);
  }
  // The short lookout straddling the north end of the shop row is
  // seen edge-on in the lodge and from above on the aerial circuit.
  const cx=29.928,cz=-31.689;
  box(cx,6.965,cz,4.269,16.181,3.862,buff,stone);
  for(const [h,w,d,b,c] of [[11.77,4.766,4.382,.391,dark],[12.1,4.914,4.542,.21,red],
    [15.01,4.762,4.217,.311,dark],[16.863,5.193,4.822,.234,pine]]){
    box(cx,h,cz,w,b,d,c,wood);
  }
  for(const s of sides){
    box(cx+s*2.166,14.524,cz,.31,4.551,.686,pine,wood,0,.082);
    box(cx+s*2.131,16.864,cz+.075,.837,.261,.955,pine,wood);
    for(const t of sides){
      box(cx+s*1.954,15.95,cz+t*1.746,.216,1.889,.224,red,wood);
      box(cx+s*1.954,16.682,cz+t*1.746,.537,.283,.628,dark,wood);
    }
    box(cx+s*2.131,13.38,cz,.119,1.822,3.314,dark,wood);
    for(let k=-2;k<=2;k++){
      box(cx+s*2.202,13.448,cz+k*.632,.107,1.431,.501,buff,mat.window);
    }
  }
  yanwuHip(work,cx,16.986,cz,5.75,5.201,1.265,false);
  yanwuAlleys(work,reserve);
}

// At the horizon the same hip profile only needs three courses. The
// distant alleys remain three-dimensional when seen from above the lodge.
function yanwuAlleys(work,reserve){
  const {mat,box}=work;
  const roof=yanwuStreetRoofs(work,true);
  const floor=yanwuPlan.track-.129;
  const lanes=[[0,-69.312,10],[0,-95.834,11],[0,-122.427,10],[0,90.132,10],
    [0,108.165,11],[0,130.908,10],[-54.639,0,9],[-75.087,0,9],[-98.644,0,9],
    [61.011,0,8],[82.348,0,9],[104.223,0,9]];
  for(const [j,[x,z,n]]of lanes.entries()){
    const yaw=x?Math.PI/2:0;
    for(let i=0;i<n;i++){
      const a=i+.5-n*.5,v=(x?18.091:20.685)*a;
      const X=x||v,Z=z||v;
      if(x&&Math.abs(Z)>68.755)continue;
      const w=15.974+.891*((j+i)%3),d=10.62+.683*((i*3+j)%5);
      if(!reserve(X,Z,w,d,yaw))continue;
      const h=6.441+.823*((j*5+i*3)%8)+.819*Math.abs(a)*.5;
      box(X,(h+floor)*.5,Z,w*.849,h-floor,d*.811,i%3?0xb48763:0x855640,mat.curb,yaw);
      box(X,h-1.442,Z,w*.886,.561,d*.869,0x613326,mat.lacquer,yaw);
      box(X,h-2.418,Z,w*.913,.202,d*.911,0xa5663b,mat.lacquer,yaw);
      roof(X,h,Z,w,d,2.447,false,yaw);
    }
  }
}
