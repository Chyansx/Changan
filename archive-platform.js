// All flights have their own risers, treads and inlaid nosings. The
// smoothed pitch used by a walking camera comes from the same two levels.
function buildArchivePlatform(kit,shop){
  const {put,box,joinery,beam,mat,sides,disk}=kit;
  const {ink,slate,red,blue,brass,bronze,gold,at,atWall,hoop,lantern,stanchion}=shop;
  const {radius:r,inner,balcony,depth,steps,landing}=archivePlan;
  const {iron,brushed}=mat;
  const {PI,sin,cos,abs,hypot}=Math,tau=2*PI;
  // The mirror plane fills just the top surface of the black stone dais.
  // The base remains visible from the stairs across the lower well.
  for(const [y,R,h,c,k] of [[-.466,r,.841,ink,iron],[-.119,r+.096,.151,brass,brushed],
    [-.316,r+.221,.172,slate,iron],[-.694,r-.008,.116,bronze,brushed],
    [-1.167,r-.433,.68,blue,iron],[-1.576,r-.693,.188,brass,brushed],
    [depth*.5-.63,r-1.029,-depth-1.76,ink,iron]]){
    disk(0,y,0,R,h,c,k);
  }
  for(let j=0;j<88;j++){
    const a=tau*j/88;
    atWall(a,r-.796,depth*.5-.573,0,.355,-depth-1.937,.521,slate);
    atWall(a,r-.516,depth*.5-.573,0,.046,-depth-1.966,.061,bronze,brushed);
  }
  hoop(r-.172,.002,.248,bronze);
  // Low linked chests run round the perimeter, with openings for the
  // stair stringers, evidence desk and raised doorway.
  for(let j=0;j<104;j++){
    const a=j*tau/104;
    const [x,,z]=at(a,r-.249,0);
    if(abs(z)<2.505||z<0&&abs(x)<7.184||z>0&&abs(x)<4.779)continue;
    const h=.291+.111*(j%2);
    put('plate',x,h/2,z,.801,h,.533,slate,iron,a);
    put('plate',x,h+.017,z,.821,.058,.574,bronze,brushed,a);
    atWall(a,r-.25,h+.058,0,.612,.032,.403,j%5?0x826748:gold,mat.gilded);
    put('clasp',...at(a,r-.558,h*.485),.177,.092,.106,brass,brushed,a);
    if(!(j%7))lantern(x,h+.114,z,.532,0,a);
  }
  // The landings fill the small crescent between the circular deck and
  // the straight nosing. The top edge of the landing sits just below zero.
  for(const s of sides){
    box(s*(r-.236),-.136,0,.618,.266,4.699,slate,iron);
  }
  function flight(x,z,a,width,length,rise,count,landLights){
    const p=(u,dx,h=0)=>[x+u*length*sin(a)+dx*cos(a),u*rise+h,z+u*length*cos(a)-dx*sin(a)];
    const run=length/count;
    const slope=Math.atan2(rise,length);
    for(let j=0;j<count;j++){
      const u=(j+.5)/count;
      joinery(...p(u,0,-.139),width,.277,run+.008,slate,mat.slate,a);
      joinery(...p(u,0,-.026),width+.033,.074,run+.043,blue,iron,a);
      box(...p(u,-.006,.012),width-.068,.011,run*.872,0x556170,mat.slate,a);
      box(...p(u-.464/count,0,-.012),width+.014,.032,.034,brass,brushed,a);
      for(const side of sides){
        const off=side*(width*.5-.412);
        box(...p(u,off,.024),.137,.012,run+.003,bronze,mat.gilded,a);
        box(...p(u,off-side*.11,.024),.017,.014,run+.001,gold,brushed,a);
      }
    }
    for(const side of sides){
      const d=side*(width*.5-.068);
      for(const [y,w,h,c,k] of [[-.279,.334,.548,ink,iron],[-.134,.372,.081,bronze,brushed],
        [.131,.169,.208,blue,iron],[.646,.068,.059,brass,brushed],
        [.927,.148,.154,red,iron],[1.017,.159,.039,brass,brushed]]){
        put('box',...p(.5,d,y),w,h,hypot(rise,length)+.111,c,k,a,0,-slope);
      }
      const groups=landLights?4:5;
      for(let j=0;j<=groups;j++){
        const t=j/groups;
        stanchion(...p(t,d),a,1,landLights?!(j%2):j===0||j===groups);
        if(j===groups)continue;
        for(const f of [.231,.5,.769]){
          const u=t+f/groups;
          box(...p(u,d,.539),.047,.766,.079,bronze,brushed,a);
          if(f===.5)put('shield',...p(u,d,.473),.136,.71,.246,brass,brushed,a);
        }
        for(const k of sides){
          beam(...p(t+(.5+k*.431)/groups,d,.222),...p(t+.5/groups,d,.664),.049,brass,brushed);
        }
      }
    }
  }
  for(const s of sides){
    flight(s*r,0,s*PI/2,4.568,inner-r,balcony,31,false);
    flight(s*3.944,-steps[0],PI,4.464,steps[1]-steps[0],landing,15,true);
    box(s*3.944,-.127,-12.937,4.916,.249,5.888,blue,iron);
    // Flanking cheek walls and the recessed grate between the two flights.
    for(const side of sides){
      const x=s*(3.944+2.133*side);
      put('box',x,.609,-13.216,.376,.698,5.903,blue,iron,0,0,.376);
    }
    joinery(s*1.683,1.049,-16.821,.278,2.263,2.294,bronze,brushed);
    for(const h of [.233,1.479,1.921]){
      joinery(s*3.411,h,-15.788,6.802,.057,.19,brass,brushed);
    }
    lantern(s*5.247,landing,-17.913,.933);
  }
  joinery(0,landing*.5-.03,-17.557,13.897,landing+.06,3.331,slate,iron);
  box(0,landing+.005,-17.542,13.568,.024,3.224,blue,mat.slate);
  joinery(0,1.061,-15.798,3.394,2.073,.214,ink,iron);
  for(let j=-7;j<=7;j++){
    joinery(j*.206,.971,-15.652,.076,1.934,.089,bronze,brushed);
  }
  put('ring',0,1.083,-15.557,1.526,1.526,1.786,brass,brushed);
  put('shield',0,1.085,-15.523,.783,1.296,.294,brass,brushed);
  // The radial lights indicate the position of the deep well when looking
  // back towards the bronze from the stairs.
  for(let i=0;i<33;i++){
    const a=(i+.37)*tau/33;
    lantern(...at(a,r-.16,-2.316),.571,1.195,a);
  }
}
