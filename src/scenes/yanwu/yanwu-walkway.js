// Two flights follow the flank of the arena. The flat return reaches
// the round dais, where the band of eight petals is set in the pavement.
function yanwuWalkway(work){
  const {put,mat,sides,box,turned,roundBeam}=work;
  const {PI,hypot}=Math;
  const {track,stand,landings,tread,rises,stairX,stairHalf:half,disk,radius:r}=yanwuPlan;
  const stone=mat.stoneHall,gilt=mat.gilt,lime=0xd6bca0,cream=0xe6c79c,rock=0xad8669;
  const wood=0x8c4128,dark=0x552c26,brass=0xc58b45,teal=0x376660;
  const [back,fore]=landings,mid=(back+fore)*.5,depth=fore-back,rise=(stand-track)/rises;
  const face=stairX+half,left=yanwuPlan.west,len=face-left,axis=(face+left)*.5;
  box(axis,(track+stand-.143)/2,mid,len,stand-track-.143,depth,rock,mat.curb);
  put('plate',axis,stand-.079,mid,len+.066,.158,depth,cream,stone);
  // Wall courses are kept below the cap stone, including behind the drums.
  for(const [y,h,reach,c,k=stone]of [[track+.35,.64,.27,0x614843],[track+.78,.231,.187,rock],
    [stand-.75,.432,.157,0x806253],[stand-.478,.11,.182,teal,mat.china],
    [stand-.288,.266,.103,lime]]){
    box(face,y,mid,reach*2,h,depth,c,k);
  }
  for(const [j,z]of landings.entries()){
    const s=j===0?-1:1;
    const run=tread*rises,rake=hypot(stand-track,run);
    for(let i=0;i<rises;i++){
      const dz=z+s*(i+.5)*tread,top=stand-i*rise;
      box(stairX,(track+top-.025)*.5,dz,half*2,top-track-.025,tread,rock,stone);
      put('rail',stairX,top-.041,dz+s*.008,2*half+.041,.082,tread+.034,
        i%6===5?cream:lime,stone);
    }
    for(const dir of sides){
      const x=stairX+dir*(half+.146),c=z+s*.5*run;
      const slope=Math.atan2(s*(stand-track),run);
      // Three lower courses pass out of the side wall into the string.
      put('plate',x,(stand+track)*.5-.235,c,.312,.603,rake+.052,rock,stone,0,0,slope);
      put('plate',x,(stand+track)*.5+.102,c,.366,.154,rake+.065,lime,stone,0,0,slope);
      put('box',x,(stand+track)*.5+.18,c,.164,.021,rake-.043,brass,gilt,0,0,slope);
      for(const i of [0,12,24,36]){
        const end=z+s*i*tread,y=stand-rise*i;
        put('plate',x,y-.15,end,.408,.877,.396,rock,stone);
        put('plate',x,y+.259,end,.453,.101,.448,cream,stone);
        put('plate',x,y+.324,end,.259,.042,.263,teal,mat.china);
      }
    }
  }
  // Alternate a high drum and a low run of stone parapet. The diagonal
  // shoulder of the projecting stage interrupts the two middle courses.
  for(const [i,[x,y,z]] of yanwuDrumStands.slice(0,3).entries()){
    const pale=i===2?teal:dark;
    const front=x+1.236;
    box(x,(track+y-.141)*.5,z,2.426,y-track-.141,2.643,rock,stone);
    for(const [h,w,d,c,k]of [[.108,2.691,2.945,i===2?teal:wood,i===2?mat.china:mat.lacquer],
      [.276,2.653,2.876,pale,mat.lacquer],[.468,2.521,2.784,cream,stone]]){
      put('plate',x,y-h,z,w,.223,d,c,k);
    }
    box(front,y-1.026,z,.188,1.187,2.591,rock,stone);
    put('plate',front+.115,y-1.041,z,.151,.805,2.332,cream,stone);
    for(const t of sides){
      put('stile',front+.038,1.173,z+t*1.117,.236,4.832,.22,0x856650,stone);
      put('plate',front+.106,3.376,z+t*1.115,.257,.794,.263,pale,mat.lacquer);
    }
  }
  const [start,end]=yanwuPlan.diskAccess;
  for(const [z1,z2] of [[-17.08,-8.93],[-6.101,start],[end,3.74]]){
    const c=(z1+z2)*.5;
    for(const h of [.236,.549])box(face-.138,stand+h,c,.153,.102,z2-z1,h>.49?cream:lime,stone);
    const n=Math.ceil((z2-z1)/1.942);
    for(let j=0;j<=n;j++){
      const z=z1+(z2-z1)*j/n;
      put('stile',face-.138,stand+.342,z,.188,.701,.198,lime,stone);
      put('plate',face-.138,stand+.701,z,.21,.076,.224,0x93806a,stone);
      put('pin',face-.138,stand+.772,z,.081,.069,.081,brass,gilt);
    }
  }

  // The straight edge of the projecting half circle is recessed slightly
  // into the western wall. All courses and veins meet at the same chord.
  const [x,z]=disk;
  const outline=Array.from({length:65},(_,i)=>{
    const a=PI*i/64;
    return [r*Math.sin(a),r*Math.cos(a)];
  });
  const piece=(name,profile,c,k,fill=false)=>{
    yanwuCourse(work,name,outline,profile,fill);
    put(name,x,0,z,1,1,1,c,k);
  };
  piece('ywStageBody',[[.128,track],[.095,track+.146],[.095,track+.395],
    [.229,track+.657],[.457,track+.766],[.468,stand-1.07],[.108,stand-.748],
    [.108,stand-.202],[.048,stand-.18],[.048,stand-.037]],lime,stone,true);
  piece('ywStageEave',[[.344,stand-1.026],[.294,stand-.933],[.053,stand-.83],
    [.022,stand-.74],[.022,stand-.677],[.147,stand-.677]],dark,mat.lacquer);
  piece('ywStageTrim',[[.118,stand-.229],[-.021,stand-.18],[-.021,stand-.021],
    [.016,stand+.007],[.35,stand+.007],[.35,stand-.097]],wood,mat.lacquer);
  for(let j=-4;j<=4;j++){
    const a=j*PI/10;
    const point=h=>[x+(r-.472)*Math.cos(a),h,z+(r-.472)*Math.sin(a)];
    roundBeam(point(track+.526),point(stand-.783),.131,wood,mat.lacquer,'pole');
    for(const h of [track+.928,stand-1.272]){
      put('pole',...point(h),.304,.182,.304,brass,gilt);
    }
  }
  // The flush circular paving spans both the semicircle and the main slab.
  // Its decorated band is separate from the rounded outer timber edge.
  work.geo.ywMat=new work.T.CylinderGeometry(r-.181,r-.181,.124,96);
  put('ywMat',x,stand-.046,z,1,1,1,0xeaca9d,mat.rosette);
  turned('ywStageStripe',[[r-.136,-.113],[r-.116,0],[r-.137,.034],
    [r-.193,.034],[r-.211,.022],[r-.215,-.077]],96);
  put('ywStageStripe',x,stand,z,1,1,1,brass,gilt);
}
