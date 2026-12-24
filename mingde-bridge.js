// The bridge inherits its height and its full 99 m deck from the main
// street. Neither the customs tables nor the lamps intrude on the path.
function mingdeBridge(k){
  const {sides,put,box,beam,near,wood,stone,brass,red,wine,dark,jade,bronze,
    gold,iron,slate,ash,lime,eaves,bracket,lantern}=k;
  const {PI,cos,sin}=Math;
  const {north,south,width,height}=mingdeDeck;
  put('casing',0,height*.5,(north+south)*.5,width,height,south-north,0xa29a91,avenuePaint.approach);
  for(const s of sides){
    mingdeTowpath(k,s);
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
    for(const [i,[x,z,r]] of [[14.083,32.15,1],[37.395,20.14,.726],[62.41,25.7,.82]].entries()){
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
      box(x,mingdeBank.porch-.114,z,16.745,.228,15.538,0x918078,16);
      box(x,4.117,z,10.997,3.961,8.677,dark,wood);
      box(x,4.317,z,11.069,2.346,8.759,0xcd874f,2);
      for(const f of sides){
        const w=x+f*5.585;
        for(let j=-2;j<=2;j++)box(w,4.18,z+j*2.127,.213,4.056,.192,wine,wood);
        for(const y of [2.942,3.126,5.437,5.619])box(w,y,z,.174,.147,8.716,y<3?bronze:wine,y<3?brass:wood);
        for(let j=-2;j<=2;j++)box(x+j*2.74,4.18,z+4.441*f,.197,4.056,.216,wine,wood);
        for(const y of [3.054,5.522])box(x,y,z+4.445*f,11.327,.181,.172,red,wood);
      }
      eaves(x,6.683,z,19.717,16.511,4.491);
      if(i===1){
        box(x,10.617,z,9.33,2.462,6.328,wine,wood);
        box(x,10.698,z,9.401,1.342,6.413,0xe2a459,2);
        eaves(x,12.092,z,13.87,11.468,3.881);
        for(const f of sides){
          const Z=z+3.27*f;
          for(let j=-2;j<=2;j++)box(x+2.329*j,10.692,Z,.241,2.157,.245,red,wood);
          box(x,10.011,Z,9.748,.158,.323,bronze,brass);
          box(x,11.411,Z,10.11,.207,.258,jade,wood);
        }
      }
      for(const f of sides){
        const Z=z+6.343*f;
        for(const j of [-2,-1,0,1,2]){
          const X=x+j*3.46;
          put('pole',X,4.24,Z,.488,4.371,.488,red,wood);
          if(j%2&&f>0){
            box(X,6.298,Z+f*.628,.143,.168,1.59,red,wood);
            lantern(X,4.531,Z+f*1.216,.651,1.423);
          }
          near(X,Z,d=>{
            d.put('socket',X,2.427,Z,.877,.616,.877,ash,stone);
            d.put('collar',X,2.806,Z,.634,.171,.634,bronze,brass);
            if(i<2)bracket(d,X,5.173,Z,.739,f===1?0:PI);
            // Carry the ceiling joist back into the post. A vertical
            // drop here would hang directly over the open side aisle.
            if(j%2===0){
              d.box(X,6.06,Z-1.037*f,.232,.242,2.247,wine,wood);
              d.beam(X,4.994,Z-.108*f,X,5.99,Z-1.672*f,.209,red,wood);
              d.put('collar',X,4.948,Z,.551,.087,.551,bronze,brass);
            }
          });
        }
        box(x,5.844,Z,14.757,.507,.453,red,wood);
        box(x,5.539,Z+.043*f,14.711,.108,.485,bronze,brass);
        const X=x+f*7.327;
        box(X,2.577,z,.149,.331,14.254,wine,wood);
        box(X,3.112,z,.181,.131,14.243,bronze,brass);
        for(let j=-3;j<=3;j++){
          const end=z+2.237*j;
          box(X,2.733,end,.196,1.27,.237,red,wood);
          put('filet',X,3.371,end,.238,.085,.263,bronze,brass);
        }
        // One edge for each side, shared by both front and back bays.
        if(f<0)continue;
        box(x,2.753,z+7.136,14.295,.208,.189,wine,wood);
        for(let j=-6;j<=6;j++)box(x+1.184*j,2.561,z+7.136,.17,.914,.172,red,wood);
      }
      // Short timber gangways to the wall apron. No doors opening
      // directly into the water and no bridge through a lotus bowl.
      const from=15.76,to=z-7.237;
      if(i===0){
        // The first pavilion almost touches the quay. Five treads fit
        // between the coping and the rear veranda, with a clear top step.
        const {level,porch}=mingdeBank;
        for(let j=0;j<5;j++){
          const h=level+(porch-level)*(j+1)/5;
          box(x,h-.121,14.867+.416*j,3.32,.242,.416,ash,stone);
          box(x,h-.036,14.647+.416*j,3.316,.043,.043,slate,stone);
        }
        for(const f of sides){
          const X=x+f*1.54;
          for(const a of [0,1])box(X,1.828+.748*a,14.838+1.714*a,.172,1.243,.175,red,wood);
          beam(X,2.438,14.76,X,3.224,16.614,.147,wine,wood);
        }
      }else{
        const length=to-from;
        box(x,1.546,(to+from)*.5,4.47,.323,Math.hypot(length,.933),0x563527,30,0,0,-Math.atan(.933/length));
        for(const f of sides){
          beam(x+f*1.972,2.296,from,x+f*1.972,3.229,to,.183,red,wood);
          const n=Math.ceil(length/3.57);
          for(let j=0;j<=n;j++)box(x+f*1.972,1.793+.933*j/n,from+j/n*length,.187,1.46,.189,wine,wood);
        }
      }
    }
  }
}

// The near water pavilions are on their own piers. Five steps turn out
// of the bridge beside the customs desk and onto the wall's stone shelf.
function mingdeTowpath(k,s){
  const {sides,box,put,beam,near,wood,stone,brass,slate,ash,wine,red,bronze,gold,jade}=k;
  const {opening:z,level}=mingdeBank;
  const start=9.414,tread=.436,top=start+5*tread;
  const end=17.598;
  for(let i=0;i<5;i++){
    const h=mingdeDeck.height+(level-mingdeDeck.height)*(i+1)/5;
    const x=start+(i+.5)*tread;
    box(s*x,h*.5,z,tread,h,2.474,ash,stone);
    box(s*(x-.219),h-.049,z,.026,.067,2.467,slate,stone);
  }
  box(s*(top+end)*.5,.511,z,end-top,1.025,2.818,slate,111);
  box(s*(top+end)*.5,level-.105,z,end-top,.21,2.818,ash,16);
  // The abutment ends at 12.60 m. Fill the channel under the returning
  // wing up to the shared paving on the wall side, leaving no water slit.
  box(s*(top+18)*.5,level*.5,14.222,18-top,level,3.238,ash,16);
  box(s*17.799,level*.5,16.076,.402,level,.47,slate,stone);
  function post(u,v,h){
    put('filet',s*u,h+.509,v,.221,1.047,.222,red,wood);
    put('filet',s*u,h+.081,v,.273,.162,.268,slate,stone);
    put('filet',s*u,h+.979,v,.268,.094,.266,bronze,brass);
    put('bead',s*u,h+1.091,v,.183,.183,.183,jade,brass);
  }
  for(const f of sides){
    const Z=z+f*1.229;
    post(start,Z,.32);
    post(top,Z,level);
    for(const h of [.321,.941])beam(s*start,h+.32,Z,s*top,level+h,Z,.134,wine,wood);
    for(let j=1;j<=4;j++){
      const u=j*.2;
      box(s*(start+u*(top-start)),.882+.8995*u,Z,.086,.639,.086,red,wood);
    }
    const stop=f<0?14.5:19.103,len=Math.abs(Z-stop),X=s*start;
    box(X,.576,(Z+stop)*.5,.37,.512,len,ash,stone);
    box(X,1.283,(Z+stop)*.5,.167,.174,len,wine,wood);
    if(f<0)box(X,1.005,(Z+stop)*.5,.091,.537,.104,red,wood);
  }
  const rail=z+1.237,count=3;
  // Smooth capstone along each planting bed. Keep the three boarded
  // landings and the kneewall at the turn clear of stems and lamp bases.
  const random=cityRandom(s<0?588:799);
  const beds=[[30.63,40.42],[42.42,48.11],[55.67,66.18],[68.46,72.93],
    [81.48,92.36],[94.72,105.41],[107.51,118.47],[133.55,144.32],[159.55,169.98]];
  for(const [i,[a,b]] of beds.entries()){
    const x=s*(a+b)*.5;
    box(x,level+.231,15.245,b-a,.461,1.346,slate,111);
    box(x,level+.49,15.245,b-a+.17,.107,1.441,ash,stone);
    box(x,level+.563,15.254,b-a-.31,.093,1.057,0x353331,stone);
    const n=Math.round((b-a)/1.56);
    for(let j=0;j<n;j++){
      const X=s*(a+(j+.5)*(b-a)/n),w=1.22+.89*random();
      put('broadleaf',X,level+.103,15.227+.129*random(),w,1.08+.911*random(),1.19,
        (j+7*i)%11===0?0x783f54:random()>.4?0x285147:0x225258,0,random()*3.12);
    }
  }
  for(const u of [14.2,25.41,36.44,61.31,73.19,87.681]){
    const X=s*u,v=u<16?12.731:7.782;
    const rear=u<16?11.985:6.493;
    for(const y of [3.524,4.396])box(X,y,(v+rear)*.5,.227,.176,v-rear+.071,wine,wood);
    box(X,3.87,v,.177,1.545,.263,wine,wood);
    box(X,4.449,v+.712,.213,.177,1.646,red,wood);
    beam(X,3.507,v,X,4.462,v+1.164,.113,wine,wood);
    k.lantern(X,3.635,v+1.336,.557,.439);
  }
  for(let j=1;j<=count;j++)post(top+(end-top-.163)*j/count,rail,level);
  for(const [h,t,c,m] of [[.149,.224,slate,stone],[.341,.115,red,wood],[.917,.163,wine,wood],
    [1.016,.039,bronze,brass]])box(s*(top+end)*.5,level+h,rail,end-top,t,.198,c,m);
  near(s*17,rail,d=>{
    for(let i=0;i<count;i++){
      const x=s*(top+(end-top-.163)*(i+.5)/count);
      for(let j=-2;j<=2;j++)d.box(x+.367*j,level+.61,rail,.094,.491,.11,red,wood);
      for(const f of sides)d.box(x,level+.622,rail+f*.077,.308,.308,.043,gold,brass,0,.785);
    }
  });
}
