// The rear wall has two windows per face. The half-open shades sit
// behind the balcony, not on the projected line of its parapet.
function omenHall(work,rail,banner){
  const {wall,bays,turn}=omenPlan;
  const {mat,patch,put,sides,turned,roundBeam}=work;
  const {PI,tan,sin,cos}=Math;
  const {gilt,steel,stoneHall,plaster,lacquer}=mat;
  const angle=2*PI/bays,slope=tan(PI/bays),half=wall*slope;
  const timber=0x604139,oiled=0x432e2e,pale=0xb6a897,brass=0xdb9c55;
  const balcony=16.074,floor=7.208;
  // Continuous mitred masonry with a deep reveal, and a timber truss
  // with a central clear opening above the shutters.
  function cornice(name,section){
    patch(name,1,section.length-1,(u,v)=>{
      const [r,y]=section[Math.round(v*(section.length-1))];
      return [(u*2-1)*r*slope,y,-r,u,y];
    });
  }
  cornice('omenDeck',[[wall+.14,floor],[15.953,floor],[15.858,7.122],[15.862,6.987],
    [16.028,6.913],[16.048,6.413],[15.978,6.381],[15.973,6.207],[16.104,6.146],[wall+.14,6.146]]);
  cornice('omenUpperBeam',[[19.62,15.62],[10.29,15.62],[10.24,15.326],[10.37,15.091],
    [13.698,15.085],[13.716,14.862],[14.735,14.819],[14.759,14.522],[19.65,14.522],[19.65,15.62]]);
  cornice('omenWall',[[wall+.26,-.09],[wall-.056,-.09],[wall-.056,7.42],[wall+.26,7.42],[wall+.26,-.09]]);
  cornice('omenHead',[[wall+.26,12.246],[wall-.061,12.246],[wall-.058,14.978],[wall+.26,14.978],[wall+.26,12.246]]);
  const smallRim=[[.532,-.095],[.629,-.08],[.677,-.015],[.673,.061],[.541,.105],
    [.523,.091],[.504,-.043],[.532,-.095]];
  turned('omenMoon',smallRim,28);
  const coffer=(name,r,y,w,d,c,m)=>{
    turned(name,[[r-w,-d],[r+w,-d],[r+w+.053,-d+.041],[r+w,d],[r-w,d],
      [r-w-.08,0],[r-w,-d]],bays*5);
    put(name,0,y,0,1,1,1,c,m);
  };
  coffer('omenInnerFascia',10.49,15.069,.403,.19,timber,lacquer);
  coffer('omenInnerLeaf',10.339,14.911,.059,.06,brass,gilt);
  coffer('omenHighCornice',12.68,15.037,.179,.143,0x4f3733,lacquer);
  for(let i=0;i<bays;i++){
    const a=turn+i*angle,c=cos(a),s=sin(a);
    const xy=(u,y,d)=>[c*u+s*d,y,c*d-s*u];
    const {box,put:q}=turnTimber(work,0,0,a);
    const mid=(u,y,d,w,h,t,color,m=lacquer)=>box(u,y,d,w,h,t,color,m);
    const post=(u,y,d,w,h,t,color,m=lacquer)=>q('stile',u,y,d,w,h,t,color,m);
    q('omenWall',0,0,0,1,1,1,i%3?0x8c9092:0x8c8888,plaster);
    q('omenHead',0,0,0,1,1,1,0xab9e91,plaster);
    q('omenDeck',0,0,0,1,1,1,timber,lacquer);
    q('omenUpperBeam',0,0,0,1,1,1,0x917a68,lacquer);
    // Each bay has a heavy central mullion and a longer post at one
    // corner. Their feet and stepped capitals remain readable in silhouette.
    for(const [u,r] of [[0,wall-.218],[half-.125,wall-.478]]){
      post(u,7.267,-r,.637,14.654,.764,oiled);
      for(const [y,w,h,d,col,id] of [
        [.329,.948,.692,.963,0xadaba6,stoneHall],[.715,.818,.117,.978,0x855e3c,gilt],
        [5.834,.953,.303,.963,timber],[6.05,1.522,.256,1.007,0x896552],
        [7.423,.741,.529,.822,0x5c494a],[12.517,.836,.188,.891,0x9e7249,gilt],
        [12.725,1.162,.314,1.107,timber],[13.046,1.636,.31,1.308,0x835543],
        [13.35,1.897,.312,1.881,oiled]
      ])mid(u,y,-r,w,h,d,col,id);
    }
    for(const [r,y,h,d,col,id] of [
      [19.283,.384,.761,.381,0x777372,stoneHall],[19.125,.78,.135,.219,0xc2ad95,stoneHall],
      [19.07,5.617,.313,.286,timber],[18.965,5.936,.279,.499,oiled],
      [18.973,7.54,.28,.382,timber],[19.011,12.292,.239,.44,timber],
      [18.862,12.615,.418,.434,oiled],[18.816,12.877,.122,.197,0x976a43,gilt],
      [18.437,13.791,.356,.647,timber],[16.629,14.153,.366,.624,oiled],
      [14.708,14.457,.769,.842,timber],[14.226,14.238,.149,.271,oiled],
      [14.151,14.406,.063,.382,0xb58c5e,gilt],[13.755,14.911,.361,.319,oiled],
      [15.871,6.187,.113,.231,oiled],[15.801,7.127,.086,.175,0xbc9172,gilt]
    ])mid(0,y,-r,r*2*slope+.052,h,d,col,id);
    for(let j=-5;j<=5;j++){
      const r=13.618+.049*(j%2);
      mid(j*.481,14.79,-r,.194,.448,1.523,j%2?0x644438:0xbc9b79);
    }
    // Removable panels below the gallery. A darker pair of doors and
    // rows of recessed stone keys break the vertical rhythm at intervals.
    for(const sign of sides){
      const u=sign*1.879,door=(i+sign*2)%4===0;
      const span=2.845,bottom=7.452,top=12.41;
      for(let j=-3;j<=3;j++){
        const col=[0xa59f99,0xa9a6a5,0xb7b1ab,0x878589,0x909093][(i+j+6)%5];
        const x=u+j*.42,b=door?1.051:.934+(j===3?.171:0);
        post(x,(5.61+b)/2,-19.298,.401,5.61-b,.257,door?oiled:col,door?lacquer:stoneHall);
        if(!door)mid(x+.18,3.238,-19.165,.044,4.37,.038,0x635d5d,steel);
      }
      if(door){
        for(const off of sides){
          mid(u,3.625+off*1.185,-19.102,3.072,.178,.165,timber);
          q('pin',u+.152*off,2.42,-19.024,.191,.106,.191,brass,gilt,0,0,PI/2);
        }
      }
      const midY=.5*(bottom+top);
      // Real vertical and horizontal bars. The outer sash is left open
      // on the brighter side. The pattern stays coherent on the floor.
      for(const side of sides)post(u+side*span*.478,midY,-wall,.128,top-bottom,.259,timber);
      const window=!(i===14&&sign>0||i===15&&sign>0||i===3&&sign<0);
      if(window){
        for(let j=-7;j<=7;j++){
          const w=j===0?.097:j%4===0?.068:.04;
          mid(u+j*.173,midY,-wall,w,top-bottom,.067,oiled);
        }
        for(let j=0;j<12;j++){
          const h=bottom+.226+.387*j;
          mid(u,h,-wall+.026,2.69,j%4===0?.08:.039,.067,timber);
        }
        for(let j=0;j<4;j++)mid(u,11.831+j*.125,-wall+.043,2.681,.027,.077,oiled);
      }
      const shade=window?.747+1.465*(.5+.5*sin(i*2.41+sign*.831+1.85)):.278;
      const y=top-shade;
      q('omenBlind',u,y,-18.984,2.627,shade,1.051,0xc0a282,mat.blind);
      q('pole',u,y,-18.972,.106,2.734,.106,0x664833,lacquer,0,PI/2);
      q('pole',u,top-.047,-19.001,.196,2.736,.196,0x8d6949,lacquer,0,PI/2);
      for(const side of sides)mid(u+.873*side,midY-.04,-18.908,.023,top-bottom,.019,0x54433a);
      for(let j=-2;j<=2;j++)mid(u+j*.541,12.559,-18.621,.131,.128,.209,0xc49560,gilt);
    }
    const [rx,,rz]=xy(0,0,-balcony);
    rail(rx,rz,a,floor-.014,2*balcony*slope-.176,3,true);
    // Carry the edge beam and the wide side gallery down to individual
    // granite sockets. The hanging chart is on the higher, outer column.
    const ox=balcony*slope-.041;
    post(ox,3.154,-16.305,.472,6.28,.546,0x4f3431);
    mid(ox,.413,-16.305,.697,.866,.736,0x938d83,stoneHall);
    for(const [y,w,d] of [[5.64,.682,.724],[5.851,1.179,.813],[6.062,1.54,1.146],
      [6.419,.719,1.004],[6.66,1.266,1.063],[6.876,.955,.959]]){
      mid(ox,y,-16.305,w,.221,d,y>6.1?0x85624e:0x694338);
    }
    for(const sign of sides){
      roundBeam(xy(ox,4.851,-16.406),xy(ox+.997*sign,6.133,-17.134),.105,oiled,lacquer,'pole');
      mid(sign*2.267,6.034,-17.561,.236,.361,3.216,timber);
    }
    mid(0,13.568,-16.433,.372,.485,5.398,timber);
    mid(0,13.369,-17.852,.407,.267,2.739,0x8f6649);
    mid(0,13.845,-14.781,1.881,.411,.789,0x855f49);
    mid(0,14.097,-14.543,1.071,.275,1.029,oiled);
    for(let j=-2;j<=2;j++){
      mid(j*1.217,14.419,-16.364,.139,.207,4.13,0xab957a);
      mid(j*.824,14.882,-11.983,.147,.47,3.568,0x6a5042);
    }
    const [bx,,bz]=xy(0,0,-18.193);
    const height=2.714+.271*sin(1.53*i);
    banner(bx,13.274-height,bz,a,.976,height);
    mid(0,13.264,-18.28,1.309,.11,.697,brass,gilt);
    // Small brass crescents and hanging bells against the light.
    q('cap',0,10.147,-18.582,.716,.477,.693,0xad8555,gilt);
    q('plate',0,10.427,-18.611,1.119,.115,1.073,0x355959,steel);
    q('pin',0,10.075,-18.377,.156,.741,.14,brass,gilt);
    q('bead',0,9.719,-18.396,.161,.198,.161,0xf1c492,gilt);
    const u=i%2?1.928:-2.257;
    const x=u-.217;
    q('plate',x,7.323,-17.147,.949,.279,.767,0x796151,steel);
    post(x,7.976,-17.147,.148,1.215,.198,0x8f6a3d,gilt);
    q('omenMoon',x,8.581,-17.147,1,1,1,0xd09c55,gilt,.63,0,PI/2);
    mid(x+.257,8.237,-17.311,.137,1.129,.16,timber);
    q('shield',x+.321,9.04,-17.354,.271,.574,.31,0xeed398,gilt);
    for(let j=0;j<3;j++){
      const dy=7.539+.207*j;
      mid(x,dy,-17.147,.503,.039,.411,brass,gilt);
    }
  }
  // Open spokes transfer the central boss to a separate, higher ring.
  // Breaking the ceiling here lets daylight pass between the shutter banks.
  for(let j=0;j<bays;j++){
    const a=j*angle;
    roundBeam([5.774*sin(a),14.731,-2.2+5.774*cos(a)],
      [10.539*sin(a),15.138,10.539*cos(a)],.133,0x6a5147,steel,'pole');
  }
}
