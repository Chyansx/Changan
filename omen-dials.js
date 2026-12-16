// A wheeled timekeeper and a larger, fixed version of the same clock case.
// Coordinates in the case run across the dial (X) and along the ridge (Z).
function omenDials(work){
  const {T,mat,sides,patch,turned,put}=work;
  const {PI,cos,sin}=Math,quarter=PI/2;
  const bronze=0xb47a45,brass=0xe7b166,iron=0x34343b,ink=0x392524,enamel=0x27575a;
  const {lacquer,gilt,steel,china}=mat;
  const roof=omenRoof(work,'dialRoof',.814,.807,.197,.078,0,.091);
  const seats=[
    // Facing, eave, wood, glaze, pointer.
    [.223,1.724,0x63392c,0x33525d,-.84],
    [-.917,1.759,0x684339,0x43727a,.62],
    [.156,1.609,0x53332d,0x365960,-1.09],
    [1.257,1.743,0x502e24,0x254650,.34]
  ];

  // Turnings use a hollow section so the large clock can be seen through.
  turned('dialBezel',[[.78,-1],[.923,-1],[1,-.61],[1,.46],[.966,.58],
    [.963,.88],[.925,1],[.784,1],[.746,.69],[.746,-.84],[.78,-1]],40);
  turned('dialLip',[[.912,-1],[1,-1],[1,.38],[.958,1],[.912,.36],[.912,-1]],36);
  turned('dialTyre',[[.819,-.85],[.939,-1],[1,-.71],[1,.71],[.939,1],
    [.819,.85],[.797,.52],[.797,-.52],[.819,-.85]],28);

  // Sweep a chamfered section round a joiner's template in the YZ plane.
  // The final pair of coordinates sets half-width and half-depth at each knot.
  function bend(name,knots,steps){
    const spline=new T.CatmullRomCurve3(knots.map(([y,z])=>new T.Vector3(0,y,z)));
    const section=[[-1,.67],[-.68,1],[.68,1],[1,.67],[1,-.67],[.68,-1],[-.68,-1],[-1,-.67],[-1,.67]];
    function dimensions(t){
      const k=t*(knots.length-1),j=Math.min(knots.length-2,Math.floor(k));
      const size=n=>knots[j][n]+(knots[j+1][n]-knots[j][n])*(k-j);
      return [size(2),size(3)];
    }
    patch(name,steps,8,(t,v)=>{
      const [half,depth]=dimensions(t);
      const [a,b]=section[Math.round(v*8)],{y,z}=spline.getPoint(t);
      const tangent=spline.getTangent(t),r=depth*b;
      return [a*half,y-r*tangent.z,z+r*tangent.y,t,v];
    },false);
    return t=>[dimensions(t)[0],spline.getPoint(t)];
  }
  const leg=bend('dialLeg',[
    [.043,.266,.041,.038],[.143,.194,.032,.034],[.257,-.042,.046,.061],
    [.463,-.132,.038,.054],[.724,.06,.031,.043],[.905,.111,.048,.058],[1.033,.157,.068,.076]
  ],24);
  bend('dialBrace',[
    [.255,-.042,.027,.034],[.407,.078,.019,.024],[.532,.086,.018,.026],
    [.802,-.135,.026,.042],[1.037,-.159,.061,.065]
  ],16);
  bend('dialCrest',[
    [.21,.351,.038,.031],[.262,.414,.049,.042],[.291,.454,.036,.021],
    [.332,.454,.014,.012],[.338,.45,0,0]
  ],9);
  bend('dialScroll',[
    [.831,.087,.053,.052],[.783,.202,.041,.043],[.861,.329,.035,.033],
    [.866,.405,.022,.023],[.832,.444,0,0]
  ],15);

  function build([x,z,k,floor],i){
    const [yaw,eave,wood,glaze,hand]=seats[i],tower=k>1,ivory=floor===0;
    const c=cos(yaw),s=sin(yaw);
    const point=(a,b,d)=>[x+k*(a*c+d*s),floor+b*k,z+k*(d*c-a*s)];
    function add(shape,a,b,d,w,h,l,color,kind,turn=0,roll=0,pitch=0){
      put(shape,...point(a,b,d),w*k,h*k,l*k,color,kind,yaw+turn,roll,pitch);
    }
    function beam(a,b,d,w,h,l,color=wood,kind=lacquer,turn=0,roll=0){
      add(h>w*2?'stile':w>h*2?'rail':'plate',a,b,d,w,h,l,color,kind,turn,roll);
    }
    function disc(a,b,d,r,len,color,kind,angle=0,shape='pole'){
      add(shape,a,b,d,2*r,len,2*r,color,kind,angle,0,quarter);
    }
    function rim(shape,a,b,d,r,depth,color,kind,angle=0){
      add(shape,a,b,d,r,depth,r,color,kind,angle,0,quarter);
    }
    function strut(A,B,r,color=bronze,kind=gilt){
      work.roundBeam(point(...A),point(...B),r*k,color,kind,'pin');
    }

    // Two iron tyres share a full axle. The bowed front legs cross the axle
    // at the bearing, then sweep back to meet the front of the oak bed.
    function carriage(){
      disc(0,.257,-.042,.034,.596,iron,steel,quarter);
      for(const sign of sides){
        const a=.228*sign;
        rim('dialTyre',a,.257,-.042,.257,.036,iron,steel,quarter);
        rim('dialLip',a+sign*.032,.257,-.042,.235,.007,bronze,gilt,quarter);
        for(let n=0;n<8;n++){
          const t=n*PI/4;
          beam(a,.257+.123*cos(t),-.042+.123*sin(t),.029,.182,.031,
            n%2?wood:0x805138,lacquer,quarter,t);
        }
        disc(a,.257,-.042,.061,.092,wood,lacquer,quarter);
        disc(a+sign*.047,.257,-.042,.049,.026,bronze,gilt,quarter);
        disc(a+sign*.066,.257,-.042,.028,.027,brass,gilt,quarter,'pin');
        const u=.121*sign;
        add('dialLeg',u,0,0,1,1,1,wood,lacquer);
        add('dialBrace',u,0,0,1,1,1,0x76513e,lacquer);
        work.line(t=>{
          const [half,{y,z}]=leg(.04+.927*t);
          return point(u+sign*half,y,z);
        },15,.007*k,bronze,gilt);
        disc(u,.257,-.042,.061,.109,bronze,gilt,quarter);
        beam(u,.034,.266,.118,.068,.134,ink);
        beam(u,.056,.266,.122,.018,.138,bronze,gilt);
      }
      beam(0,.816,.09,.31,.091,.092,ink);
      add('dialScroll',0,0,0,1,1,1,bronze,gilt);
      beam(0,.994,0,.417,.079,.454,ink);
    }

    // Fixed stations have four posts mortised into two bronze-shod sleepers.
    // A suspended bob and two small weights remain visible from the back.
    function stand(){
      for(const side of sides){
        const a=side*.242;
        beam(a,.056,0,.502,.112,.139,ink,lacquer,quarter);
        for(const end of sides){
          const q=end*.173;
          beam(a,.528,q,.078,.882,.084);
          beam(a,.152,q,.108,.105,.112,bronze,gilt);
          beam(a,.889,q,.106,.048,.11,bronze,gilt);
          beam(a,.955,q,.133,.098,.137,ink);
          beam(a,.027,end*.226,.144,.054,.074,0x55443e,steel);
          if(tower){
            // The straps lap the corners of the post. Each bronze toe turns
            // down the exposed end of the sleeper to meet its iron shoe.
            const aged=0x875c3f;
            for(const h of [.292,.627])beam(a,h,q,.091,.016,.097,0xb7814f,gilt);
            beam(a+side*.04,.4595,q,.008,.335,.016,aged,gilt);
            beam(a,.109,q,.131,.025,.138,aged,gilt);
            beam(a,.082,end*.247,.049,.077,.02,aged,gilt);
            disc(a,.084,end*.258,.011,.012,bronze,gilt,0,'pin');
            add('shield',a,.151,end*.228,.051,.085,.024,0xd39b59,gilt);
          }
          strut([a,.71,q],[side*.083,.996,q],.019,wood,lacquer);
        }
        beam(a,.682,0,.053,.057,.382,ink);
        strut([side*.145,.995,0],[side*.145,.611,0],.007);
        add('cap',side*.145,.589,0,.05,.092,.05,bronze,gilt);
      }
      for(const end of sides)beam(0,.234,end*.173,.506,.075,.056,ink);
      beam(0,.983,0,.612,.081,.442,ink);
      strut([0,.971,0],[0,.481,0],.017);
      disc(0,.479,0,.117,.055,bronze,gilt,0,'shaft');
      disc(0,.479,.029,.092,.016,enamel,china,0,'shaft');
      add('shield',0,.479,.042,.097,.159,.029,brass,gilt);
    }
    if(tower||ivory)stand();else carriage();

    // The lower apron, shoulder blocks and corner rails run right through
    // the uprights. A recessed rear bridge carries the spindle.
    const cy=tower?1.336:eave-.366,r=tower?.241:.214;
    beam(0,1.046,0,.691,.064,.507);
    beam(0,1.079,0,.711,.022,.523,bronze,gilt);
    beam(0,1.103,0,.754,.038,.552,ink);
    beam(0,cy,-.166,.581,.065,.052,ink);
    for(const side of sides){
      const a=side*.276;
      for(const end of sides){
        const q=.164*end;
        beam(a,(1.114+eave-.06)*.5,q,.06,eave-1.174,.063);
        beam(a,1.151,q,.092,.074,.096,ink);
        beam(a,1.187,q,.082,.023,.087,bronze,gilt);
        beam(a,eave-.129,q,.083,.055,.087,bronze,gilt);
        beam(a,eave-.089,q,.128,.062,.148);
        beam(a,eave-.056,q+end*.055,.074,.053,.298,ink);
        beam(a,eave-.057,end*.369,.052,.036,.02,brass,gilt);
      }
      beam(a,cy,.205,.073,.085,.144,ink);
      disc(side*.246,cy,.25,.029,.151,bronze,gilt,quarter);
      disc(side*.323,cy,.25,.041,.019,brass,gilt,quarter,'pin');
      beam(a,eave-.094,0,.612,.06,.063,wood,lacquer,quarter);
      beam(.312*side,eave-.039,0,.719,.057,.052,wood,lacquer,quarter);
      beam(0,eave-.11,.168*side,.64,.056,.069);
      if(!tower){
        const low=1.223,high=eave-.181;
        for(const h of [low,high])beam(a,h,0,.381,.029,.034,ink,lacquer,quarter);
        for(const z of [-.064,0,.064])beam(a,(low+high)*.5,z,.022,high-low,.021,0x905635);
      }
    }

    const face=ivory?0xf0cc94:i===1?0xb7a38a:0x813d2c;
    const mark=ivory||i===1?0x583525:brass;
    disc(0,cy,.037,.029,.594,iron,steel);
    disc(0,cy,-.198,.077,.043,bronze,gilt);
    disc(0,cy,-.227,.044,.024,enamel,china);
    rim('dialBezel',0,cy,.251,r,.043,0x96653d,gilt);
    rim('dialLip',0,cy,.293,.951*r,.008,brass,gilt);
    rim('dialLip',0,cy,.288,.775*r,.007,iron,steel);
    if(tower){
      // The twelve divisions sit on the brass ring. Six narrow spokes leave
      // the space between the kingpin and the outer register open to light.
      rim('dialLip',0,cy,.258,.418*r,.018,bronze,gilt);
      for(let j=0;j<6;j++){
        const t=PI*j/3+.219;
        beam(.467*r*sin(t),cy+.467*r*cos(t),.253,.023,r*.744,.028,bronze,gilt,0,-t);
        add('shield',.418*r*sin(t),cy+.418*r*cos(t),.272,.041,.064,.023,brass,gilt,0,-t);
      }
    }else{
      disc(0,cy,.25,.841*r,.056,wood,lacquer,0,'shaft');
      disc(0,cy,.276,.773*r,.018,face,ivory?mat.china:gilt,0,'shaft');
      rim('dialLip',0,cy,.285,.492*r,.004,bronze,gilt);
    }
    for(let n=0;n<24;n++){
      const t=PI*n/12,major=n%2===0;
      const d=r*(tower?.854:major?.623:.667);
      add(major?'shield':'box',d*sin(t),cy+d*cos(t),tower?.297:.288,
        major?.018:.007,major?.037:.015,.011,tower?(n%6?ink:enamel):mark,
        tower?steel:gilt,0,-t);
    }
    const needle=ivory?0x612d23:0xf2bb6d;
    add('shield',.268*r*sin(hand),cy+.268*r*cos(hand),.309,
      .029,r*1.01,.019,needle,ivory?lacquer:gilt,0,-hand);
    disc(-.202*r*sin(hand),cy-.202*r*cos(hand),.31,.018,.02,bronze,gilt);
    disc(0,cy,.299,.05,.042,ink,lacquer);
    disc(0,cy,.323,.032,.024,brass,gilt);
    add('bead',0,cy,.337,.037,.037,.028,enamel,china);

    function canopy(y,f){
      roof(...point(0,y,0),yaw-quarter,k*f,ink,glaze);
      for(const side of sides){
        const turn=side>0?0:PI;
        for(const [name,color,kind] of [['dialVerge',wood,lacquer],['dialEdge',bronze,gilt],
          ['dialCrest',glaze,china]])add(name,0,y,0,f,f,f,color,kind,turn);
        const d=.348*side*f;
        beam(0,y-.01*f,d,.639*f,.055*f,.057*f,wood);
        beam(0,y+.061*f,d,.058*f,.178*f,.073*f,ink);
        beam(0,y-.014*f,d+side*.028*f,.582*f,.012*f,.012*f,bronze,gilt);
        disc(0,y+.059*f,d+side*.04*f,.021*f,.014*f,brass,gilt,0,'pin');
        for(const e of sides){
          beam(.113*e*f,y+.029*f,d,.041*f,.068*f,.054*f,0x795041);
        }
      }
    }
    canopy(eave,1);
    if(tower){
      const high=1.849,f=.691;
      for(const side of sides){
        const a=.184*side;
        beam(a,high-.036,0,.494,.048,.051,ink,lacquer,quarter);
        for(const end of sides){
          const q=.162*end;
          beam(a,1.724,q,.043,.175,.044);
          beam(a,1.673,q,.071,.037,.065,bronze,gilt);
          beam(a,1.797,q,.068,.033,.117,wood);
        }
      }
      canopy(high,f);
    }
  }

  // Close both exposed gable cuts, following the lifted last course of tiles.
  function verge(name,section){
    patch(name,24,section.length-1,(u,v)=>{
      const t=Math.abs(2*u-1),[d,h]=section[Math.round(v*(section.length-1))];
      const rise=.197*(1-t)**1.84+.078*t*t;
      return [(u-.5)*.807,rise+h,d,u,v];
    });
  }
  verge('dialVerge',[[.371,.001],[.407,.022],[.423,.009],[.424,-.043],
    [.417,-.06],[.374,-.059],[.371,.001]]);
  verge('dialEdge',[[.421,.006],[.427,.003],[.428,-.01],[.422,-.014]]);
  omenPlan.notices.forEach(build);
}
