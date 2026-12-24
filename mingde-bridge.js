// The bridge inherits its height and its full 99 m deck from the main
// street. Neither the customs tables nor the lamps intrude on the path.
function mingdeBridge(k){
  const {sides,put,box,beam,near,wood,stone,brass,red,wine,dark,jade,bronze,
    gold,iron,slate,ash,lime,eaves,bracket,lantern}=k;
  const {PI,cos,sin}=Math;
  const {north,south,width,height}=mingdeDeck;
  put('casing',0,height*.5,(north+south)*.5,width,height,south-north,0xa29a91,avenuePaint.approach);
  for(const s of sides){
    const edge=s*9.414;
    box(edge,.382,45.231,1.71,.132,52.326,slate,stone);
    box(edge,.461,45.231,1.741,.062,52.421,ash,stone);
    box(s*7.003,.342,24,.215,.047,96.988,bronze,brass);
    box(s*7.243,.336,24,.048,.036,96.99,iron,brass);
    for(let i=0;i<4;i++){
      const z=20+15*i;
      put('mingdeDais',edge,.481,z,1.986,1.315,1.956,ash,111);
      put('filet',edge,1.824,z,1.847,.313,1.81,slate,stone);
      box(edge,2.044,z,1.523,.137,1.497,bronze,brass);
      put('octBase',edge,2.258,z,1.257,.339,1.257,dark,wood);
      put('shaft',edge,3.108,z,1.022,1.371,1.022,i%3?0xffce8d:0xffad61,5);
      put('octRoof',edge,3.99,z,1.78,.53,1.78,jade,brass);
      put('finial',edge,4.602,z,.483,.782,.483,bronze,brass);
      k.halo(edge,3.18,z,5.28,0xd46423);
      near(edge,z,d=>{
        d.put('brocade',edge-.94*s,1.106,z,.926,.731,1,0xb3a491,17,-s*PI*.5,0,-.134);
        for(const [h,r,t,c] of [[2.394,1.363,.173,bronze],[2.548,1.12,.123,jade],
          [3.667,1.117,.122,bronze],[3.755,1.818,.118,dark],[4.251,1.1,.084,gold]]){
          d.put('octBase',edge,h,z,r,t,r,c,brass);
        }
        for(let j=0;j<8;j++){
          const a=PI*(j+.5)/4;
          d.box(edge+.555*sin(a),3.108,z+.555*cos(a),.062,1.422,.068,wine,wood,a);
          d.box(edge+.524*sin(a),3.469,z+.524*cos(a),.071,.337,.069,gold,brass,a,PI*.25);
          d.beam(edge+.501*sin(a),4.26,z+.501*cos(a),edge+.881*sin(a),3.834,z+.881*cos(a),.057,bronze,brass);
        }
      });
      if(!i)continue;
      const mid=z-7.5;
      box(edge,.699,mid,.683,.47,13.776,ash,stone);
      box(edge,.962,mid,.736,.113,13.799,slate,stone);
      for(const y of [1.192,1.619])box(edge,y,mid,.18,.131,13.76,wine,wood);
      box(edge,1.742,mid,.251,.123,13.765,bronze,brass);
      for(const f of sides){
        const Z=mid+f*2.379;
        put('filet',edge,1.295,Z,.382,1.439,.392,red,wood);
        put('octBase',edge,1.963,Z,.509,.239,.501,bronze,brass);
      }
      near(edge,mid,d=>{
        for(const j of [-1,0,1]){
          const Z=mid+j*4.624;
          for(const t of [-4,-3,-2,-1,0,1,2,3,4]){
            const B=Z+t*.457;
            d.box(edge,1.399,B,.103,.362,.099,red,wood);
            if(t%2===0)d.put('filet',edge,1.407,B,.183,.277,.267,jade,brass,0,0,PI*.25);
          }
          d.put('brocade',edge-.348*s,.721,Z,4.337,.292,1,0xb1a08a,17,-s*PI*.5);
        }
        for(const f of sides){
          const Z=mid+f*2.379;
          d.put('finial',edge,2.202,Z,.247,.414,.247,gold,brass);
          d.box(edge,1.007,Z,.46,.121,.468,bronze,brass);
        }
      });
    }
    // A pair of reversed lotus bowls. The two levels have different
    // petal counts so the light is visible between the rolling bronze lips.
    for(const [i,[x,z,r]] of [[16.18,31.2,1],[37.395,20.14,.726],[62.41,25.7,.82]].entries()){
      const X=x*s;
      const colours=[0xffd391,0xaad9bd,0xf0b590];
      put('octBase',X,.537*r,z,6.914*r,1.17*r,6.914*r,slate,stone);
      for(const [y,w,h,c] of [[1.083,6.601,.24,ash],[1.29,5.379,.243,slate],
        [1.514,4.682,.237,bronze],[1.799,3.616,.57,jade],[2.127,3.996,.167,gold]])
        put('collar',X,y*r,z,w*r,h*r,w*r,c,c===ash||c===slate?stone:brass);
      put('socket',X,2.588*r,z,3.348*r,1.137*r,3.348*r,bronze,brass);
      put('bead',X,3.448*r,z,2.59*r,3.458*r,2.59*r,colours[(i+(s<0?1:0))%3],1);
      k.halo(X,3.842*r,z,9*r,s<0?0x52caa2:0xe9a548);
      for(const [n,h,depth,rim,c] of [[11,2.414,3.545,.941,0x36584f],[8,3.558,2.337,.571,0x678c7d]]){
        for(let j=0;j<n;j++){
          const a=(2*j+1.077)*PI/n;
          const u=X+sin(a)*rim*r,v=z+cos(a)*rim*r;
          put('lotusBlade',u,2.24*r,v,2.328*r,h*r,depth*r,c,115,a);
          if(i>0)continue;
          near(X,z,d=>{
            d.put('finBlade',u,2.179*r,v,1.061*r,h*r*.849,depth*r*.973,bronze,brass,a);
            d.put('bead',u+depth*r*.831*sin(a),(2.28+h)*r,v+depth*r*.831*cos(a),
              .117*r,.208*r,.137*r,gold,brass,a);
            const at=t=>[u+r*depth*(1.06*t*t-.24*t-.127*Math.pow(sin(PI*(.125+.874*t)),.67)-.085)*sin(a),
              (2.24+h*t)*r,v+r*depth*(1.06*t*t-.24*t-.127*Math.pow(sin(PI*(.125+.874*t)),.67)-.085)*cos(a)];
            for(let t=1;t<=7;t++)d.beam(...at((t-1)/7),...at(t/7),.044*r,gold,brass);
          });
        }
      }
    }
    for(const [i,[u,z]] of mingdePavilions.entries()){
      const x=s*u;
      box(x,.917,z,16.119,1.834,14.894,slate,111);
      box(x,1.863,z,16.681,.417,15.447,ash,stone);
      box(x,2.041,z,16.745,.228,15.538,0x918078,stone);
      box(x,4.117,z,11.68,3.961,9.312,dark,wood);
      box(x,4.317,z,11.937,2.346,9.601,0xcd874f,2);
      eaves(x,6.683,z,19.717,16.511,4.491);
      if(i===1){
        box(x,10.617,z,9.33,2.462,6.328,wine,wood);
        box(x,10.698,z,9.401,1.342,6.413,0xe2a459,2);
        eaves(x,12.092,z,13.87,11.468,3.881);
      }
      for(const f of sides){
        const Z=z+6.343*f;
        for(const j of [-2,-1,0,1,2]){
          const X=x+j*3.46;
          put('pole',X,4.24,Z,.488,4.371,.488,red,wood);
          if(i>1)continue;
          if(j%2&&f>0)lantern(X,4.531,Z+f*1.216,.651,1.423);
          near(X,Z,d=>{
            d.put('socket',X,2.427,Z,.877,.616,.877,ash,stone);
            d.put('collar',X,2.806,Z,.634,.171,.634,bronze,brass);
            bracket(d,X,5.173,Z,.739,f===1?0:PI);
            if(j%2===0)d.box(X,5.149,Z-1.568*f,.223,2.273,.42,wine,wood);
          });
        }
        box(x,5.844,Z,14.757,.507,.453,red,wood);
        box(x,5.539,Z+.043*f,14.711,.108,.485,bronze,brass);
        const X=x+f*7.327;
        box(X,2.577,z,.149,.331,14.254,wine,wood);
        box(X,3.112,z,.181,.131,14.243,bronze,brass);
        for(let j=-3;j<=3;j++)box(X,2.733,z+2.237*j,.196,1.27,.237,red,wood);
        // One edge for each side, shared by both front and back bays.
        if(f<0)continue;
        box(x,2.753,z+7.136,14.295,.208,.189,wine,wood);
        for(let j=-6;j<=6;j++)box(x+1.184*j,2.561,z+7.136,.17,.914,.172,red,wood);
      }
      // Short timber gangways to the wall apron. No doors opening
      // directly into the water and no bridge through a lotus bowl.
      const from=15.76,to=z-7.237;
      if(to>from+.748){
        const length=to-from;
        box(x,1.546,(to+from)*.5,4.47,.323,Math.hypot(length,.933),dark,wood,0,0,-Math.atan(.933/length));
        for(const f of sides){
          beam(x+f*1.972,2.296,from,x+f*1.972,3.229,to,.183,red,wood);
          const n=Math.ceil(length/3.57);
          for(let j=0;j<=n;j++)box(x+f*1.972,1.793+.933*j/n,from+j/n*length,.187,1.46,.189,wine,wood);
        }
      }
    }
  }
}
