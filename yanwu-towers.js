function yanwuTowers(work){
  const {mat,put,box,sides}=work;
  const {stand,track}=yanwuPlan;
  const stone=mat.stoneHall,brick=mat.curb,plaster=mat.plaster,wood=mat.lacquer;
  const warm=0xd6bca3,white=0xf6dfbd,base=0xa57d63,shade=0x895f46;
  const dark=0x643424,red=0x8c412b,bronze=0xb57d46;
  const rear=-27.442,x=-23.638;
  // A continuous stone spine receives the arches and the two intermediate
  // rows of brackets. Its lower arcade can be seen below the stair flights.
  const length=72.958,mid=-2.65;
  box(-24.173,(track+stand-.246)*.5,mid,6.538,stand-track-.246,length,base,brick);
  box(-24.183,stand-.125,mid,6.681,.25,length,white,stone);
  for(const h of [track+.31,stand-.589])box(-20.925,h,mid,.13,.281,length,warm,stone);
  for(let i=0;i<17;i++){
    const z=mid+(i-8)*4.228;
    put('stile',-20.865,1.648,z,.223,5.023,.362,warm,stone);
    put('stile',rear-.113,1.594,z,.339,5.419,.566,shade,stone);
  }
  for(const [j,z]of yanwuPylons.entries()){
    const top=[17.634,20.916,17.886,18.786,18.126][j],width=4.29;
    const length=top-track;
    box(x,(track+top)*.5,z,7.53,length,width,warm,brick);
    for(const s of sides){
      const offset=x+s*3.679;
      box(offset,stand+.47*(top-stand),z,.236,.925*(top-stand),3.667,0x88614c,plaster);
      for(const d of sides){
        const edge=z+d*1.77;
        put('stile',offset+s*.143,stand+(top-stand)*.49,edge,.256,top-stand,.562,white,stone);
        put('stile',offset+s*.222,(stand+top)*.5,edge+d*.138,.202,top-stand,.094,base,stone);
        put('stile',offset+s*.145,stand+(top-stand)*.488,edge-d*.343,.162,top-stand,.108,shade,stone);
        put('stile',x+s*3.48,stand+(top-stand)*.49,z+d*2.087,.424,top-stand,.171,0x9d5234,wood);
      }
      // Pale stone cheeks flank the sunlit south opening. The other
      // three bays have red wood infill between the same carved jambs.
      const south=j===3;
      put('stile',offset+s*.104,(stand+top)*.5,z,.211,top-stand-.427,2.426,
        south?white:red,south?stone:wood);
      if(south)for(const d of sides){
        put('stile',offset+s*.244,(stand+top)*.5,z+d*.813,.146,top-stand-.569,.091,base,stone);
        put('stile',offset+s*.283,(stand+top)*.5,z+d*.734,.074,top-stand-.577,.052,bronze,mat.gilt);
      }
      for(const t of sides)box(offset+s*.221,(stand+top)*.5,z+1.046*t,.047,top-stand-.434,.042,bronze,mat.gilt);
    }
    for(const [dy,w,d,h,c,k] of [[-.795,7.822,4.596,.381,base,stone],[-.493,8.1,4.77,.237,warm,stone],
      [-.276,8.339,4.964,.212,0x93664b,stone],[-.19,8.502,5.13,.089,bronze,mat.gilt],
      [-.06,8.63,5.176,.199,white,stone],[.142,8.85,5.315,.214,warm,stone]]){
      put('plate',x,top+dy,z,w,h,d,c,k);
    }
    for(const s of sides){
      put('plate',x+s*4.221,top-.24,z,1.545,1.578,.236,white,stone,Math.PI/2,.785);
      put('plate',x+s*4.351,top-.24,z,1.233,1.303,.094,bronze,mat.gilt,Math.PI/2,.785);
      put('plate',x+s*4.421,top-.24,z,.977,1.06,.142,warm,stone,Math.PI/2,.785);
      put('plate',x+s*4.505,top-.24,z,.47,.474,.083,base,stone,Math.PI/2,.785);
    }
    const balcony=top+.238;
    for(const s of sides){
      for(const h of [.223,.842]){
        box(x,balcony+h,z+s*2.356,8.114,.114,.131,red,wood);
        box(x+s*4.013,balcony+h,z,.137,.116,4.708,dark,wood);
      }
      for(let i=-4;i<=4;i++)put('stile',x+i,balcony+.497,z+s*2.356,.142,1.019,.131,dark,wood);
      for(let i=-2;i<=2;i++)box(x+s*4.016,balcony+.446,z+.88*i,.109,.901,.121,red,wood);
    }
    if(j!==2&&j!==0&&j!==4)continue;
    const eave=top+3.46;
    for(const s of sides)for(const d of sides){
      const a=x+s*2.836,b=z+d*1.741;
      put('pole',a,top+1.825,b,.298,3.239,.298,red,wood);
      for(const h of [.442,2.887,3.28])put('pole',a,top+h,b,.364,.127,.364,bronze,mat.gilt);
      put('plate',a,eave-.36,b,.629,.247,.537,dark,wood);
      put('plate',a,eave-.157,b,.935,.212,.719,red,wood);
    }
    put('plate',x,eave-.029,z,8.723,.305,5.79,dark,wood);
    for(const s of sides){
      box(x,eave-.22,z+s*2.163,7.819,.318,.261,red,wood);
      box(x+s*3.63,eave-.216,z,.362,.267,4.928,dark,wood);
    }
    if(j===2){
      yanwuSpire(work,'ywWestPeak',x,eave,z,4.823,3.519,6.326,[2.252,.225],.629,37);
      for(const s of sides){
        const a=x+4.108,b=z+s*3.395,drop=s<0?2.36:1.946;
        const h=eave-drop;
        put('rail',a,eave-.186,z+s*2.765,.178,.168,1.612,dark,wood);
        put('plate',a,eave-.275,b,.217,.151,.21,bronze,mat.gilt);
        put('pole',a,(h+eave+.381)*.5,b,.048,drop-1.026,.048,bronze,mat.gilt);
        put('shade',a,h,b,1.058,1.317,1.058,0xf7a46b,mat.lamp);
        for(const t of sides){
          put('pole',a,h+t*.692,b,.589,.079,.589,bronze,mat.gilt);
        }
        put('pole',a,h-.768,b,.496,.121,.496,red,wood);
        work.tassel(a,h-.819,b,.235,.556,0xc45c33,.03);
      }
    }else{
      // Lower pavilions carry gentler roofs and leave the central peak clear.
      yanwuSpire(work,'ywEndPeak'+j,x,eave,z,4.622,3.302,2.212,[2.554,.121],.467,27);
    }
  }
}
