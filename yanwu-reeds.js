// The long resonator and the low reed chest have different bearings on the
// gallery floor. Each is built in its own frame, with +Z towards the player.
function yanwuReeds(work){
  const {T,geo,mat,put,sides,surfaceGeometry}=work;
  const {sin,cos,hypot,atan2,PI}=Math,tau=2*PI;
  const {at,yaw}=yanwuLoge(work);
  const gold=0xcb9e60,bronze=0x9d673b,brass=0xe0c185,iron=0x293d3b;
  const pine=0x19483f,jade=0x377a65,sea=0x639a81,red=0x913d2b;
  const oxblood=0x572b26,ivory=0xd6c9a2,leather=0x4c3730;
  const {gilt,steel,china,lacquer}=mat;

  function turned(name,profile,count){
    work.turned(name,profile,count);
    geo[name].normalizeNormals();
  }

  // A socket has a turned-over lip and a through bore. The same ferrule
  // fits the fan pivots, pipe tenons and the short crankpins at the knees.
  geo.ywrStud=new T.SphereGeometry(.5,8,5);
  turned('ywrSocket',[[.36,0],[.46,0],[.5,.1],[.5,.22],[.47,.31],
    [.47,.74],[.5,.82],[.493,.95],[.46,1],[.36,1],[.36,0]],20);
  turned('ywrPin',[[.115,0],[.425,0],[.5,.15],[.5,.81],[.43,.95],[.24,1],[.115,1],[.115,0]],16);
  turned('ywrRim',[[.378,-.47],[.47,-.5],[.498,-.34],[.5,.25],[.486,.43],
    [.462,.5],[.42,.5],[.396,.42],[.368,.4],[.361,.24],[.366,-.32],[.378,-.47]],40);

  function bench(u,d,bearing,id){
    const c=cos(bearing),s=sin(bearing),turn=yaw+bearing;
    const cast=courtCasting(work,id);
    const add=(name,[x,y,z],w,h,t,color,kind,spin=0,roll=0,pitch=0)=>
      put(name,...at(u+c*x+s*z,y,d-s*x+c*z),w,h,t,color,kind,turn+spin,roll,pitch);
    const stud=(pt,w,h,t,color=gold,kind=gilt)=>add('ywrStud',pt,w,h,t,color,kind);
    const spindle=(a,b,width,color,kind,shape='ywrPin')=>{
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      add(shape,a,width,hypot(dx,dy,dz),width,color,kind,atan2(-dz,dx),-atan2(hypot(dx,dz),dy));
    };
    // These dimensions refer to the visible head. The pin continues through
    // both cheeks of the joint, leaving a smaller peened end on the back.
    function joint([x,y,z],r,depth){
      const back=z-depth;
      spindle([x,y,back],[x,y,z],1.45*r,iron,steel);
      spindle([x,y,z-.46*r],[x,y,z+.04*r],2*r,bronze,gilt,'ywrSocket');
      spindle([x,y,z-.32*r],[x,y,z+.16*r],1.58*r,gold,gilt);
      stud([x,y,z+.135*r],.7*r,.7*r,.3*r,brass);
      stud([x,y,back],1.05*r,1.05*r,.54*r,bronze);
    }
    const finish=()=>cast.finish(...at(u,0,d),turn);
    return {add,stud,spindle,joint,finish,leaf:cast.leaf};
  }

  // Scroll spokes leave the dark rebate open between the hub and the rim.
  // The tapered heels of the spokes run into the turned outer rim.
  function wheel(frame,[x,y,z],r,count){
    const {add,leaf,joint,stud}=frame;
    add('ywrRim',[x,y,z],2*r,.41*r,2*r,gold,gilt,0,0,PI/2);
    add('ywrRim',[x,y,z-.086*r],1.66*r,.26*r,1.66*r,iron,steel,0,0,PI/2);
    joint([x,y,z+.25*r],.31*r,1.12*r);
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      const tip=(angle,length,offset,w,t)=>[x+r*length*cos(a+angle),
        y+r*length*sin(a+angle),z+r*offset,r*w,r*t];
      leaf([tip(0,.17,.02,.092,.084),tip(.39,.397,.05,.106,.1),
        tip(.373,.565,.048,.077,.081),tip(.166,.677,.022,.052,.054)],
        i%2?gold:brass,gilt,[],3);
      stud(tip(.24,.875,.202),.092*r,.092*r,.063*r,bronze);
    }
  }

  const tall=bench(-5.04,.55,.88,'ywrTall');
  const low=bench(-4.5,1.35,1.18,'ywrLow');
  const {add,leaf,stud,spindle,joint}=tall;
  const border=[[0,.008,gold]];
  const trim=[[0,.005,brass]];
  const rails=[[-.81,.008,gold],[.81,.008,gold]];

  // The turned shell bows out near the shoulders and flares over a low
  // four-footed stand. Long gilt shoots follow its contour on both faces.
  turned('ywrVessel',[[.074,.159],[.257,.16],[.306,.186],[.337,.246],
    [.337,.32],[.301,.637],[.292,.849],[.305,1.111],[.321,1.373],
    [.33,1.685],[.327,1.902],[.315,2.067],[.285,2.133],[.272,2.174],
    [.268,2.439],[.261,2.532],[.22,2.615],[.138,2.662],[.076,2.663]],48);
  add('ywrVessel',[0,0,0],1,1,.919,jade,lacquer);
  turned('ywrGirdle',[[.208,-.141],[.264,-.141],[.284,-.106],[.292,-.087],
    [.282,-.065],[.283,.06],[.294,.08],[.286,.106],[.24,.136],[.207,.133]],40);
  add('ywrGirdle',[0,2.298,0],1,1,.947,oxblood,lacquer);
  for(const [h,w,t,color] of [[.155,.651,.058,bronze],[.236,.694,.047,gold],
    [2.094,.634,.046,bronze],[2.124,.609,.024,gold],[2.431,.569,.053,bronze],
    [2.541,.548,.032,gold],[2.616,.456,.063,bronze]]){
    add('ywrSocket',[0,h,0],w,t,w*.94,color,gilt);
  }
  for(const sign of sides){
    for(const side of sides){
      const x=side*.178,z=sign*.15;
      add('ywrPin',[x,0,z],.186,.071,.164,iron,steel);
      add('ywrSocket',[x,.033,z],.199,.035,.178,bronze,gilt);
      leaf([[x,.043,z,.067,.067],[x*.86,.101,z*.88,.06,.062],
        [x*.94,.178,z*.94,.087,.067],[x,.223,z,.08,.063]],pine,lacquer,border,2);
      const rib=(dx,y,dz,w)=>[side*dx,y,sign*dz,w,.008];
      leaf([rib(.039,.278,.303,.009),rib(.08,.724,.26,.011),rib(.14,1.19,.257,.01),
        rib(.205,1.584,.237,.008),rib(.262,1.953,.177,.003)],bronze,gilt,[],4);
      leaf([rib(.012,.933,.274,.006),rib(.036,1.104,.282,.015),rib(.109,1.208,.273,.015),
        rib(.119,1.353,.277,.005),rib(.101,1.463,.288,.002)],gold,gilt,[],3);
      leaf([[side*.208,1.778,sign*.237,.009,.009],[side*.179,1.953,sign*.25,.068,.035],
        [side*.107,2.122,sign*.239,.111,.044],[side*.083,2.193,sign*.208,.07,.037]],
        pine,steel,border,3);
    }
    for(const s of sides){
      leaf([[s*.003,1.045,sign*.279,.009,.009],[s*.049,1.084,sign*.277,.017,.012],
        [s*.073,1.164,sign*.278,.014,.009],[s*.083,1.218,sign*.277,.015,.011],
        [s*.063,1.23,sign*.281,.008,.008],[s*.061,1.205,sign*.279,.005,.006]],
        gold,gilt,[],3);
    }
    leaf([[0,.974,sign*.28,.004,.006],[0,1.093,sign*.284,.027,.014],
      [0,1.198,sign*.291,.012,.008],[0,1.52,sign*.3,.003,.006]],brass,gilt,[],3);
  }

  // A rocker behind each fan pin bears on a long bronze pull rod. These
  // return down the flanks to levers seated in the heel of the resonator.
  for(const s of sides){
    const lower=[s*.248,.391,-.186],upper=[s*.247,1.918,-.196];
    spindle(lower,upper,.047,bronze,gilt);
    for(const p of [lower,upper]){
      const [x,y,z]=p;
      leaf([[x*.79,y-.082,z*.81,.05,.043],[x,y-.035,z,.043,.041],
        [x,y+.018,z,.044,.04],[x*.83,y+.084,z*.87,.045,.045]],pine,steel,trim,2);
      stud([x,y,z-.034],.034,.035,.038,gold);
    }
    leaf([[...upper,.026,.027],[s*.277,2.079,-.139,.034,.04],
      [s*.295,2.235,.035,.058,.044],[s*.249,2.347,.21,.036,.041]],pine,steel,border,4);
  }

  // A pair of sprung fork cheeks carry the chime axle. Their heights differ
  // to clear the crank on the left. The rods behind are the return stops.
  for(const s of sides){
    const lift=s<0?.177:0;
    const elbow=[s*.366,3.073+lift,.099];
    const end=[s*.419,3.226+lift,.094];
    leaf([[s*.053,2.61,.011,.061,.061],[s*.139,2.781,.011,.092,.071],
      [s*.294,2.93+lift*.51,.056,.132,.093],[...elbow,.154,.103],
      [...end,.114,.072]],jade,lacquer,rails,4);
    leaf([[s*.305,2.968+lift,.135,.062,.047],[s*.353,3.044+lift,.153,.127,.072],
      [s*.403,3.156+lift,.15,.147,.079],[s*.45,3.228+lift,.137,.101,.063],
      [s*.519,3.273+lift,.119,.022,.029]],red,lacquer,rails,3);
    leaf([[s*.127,2.73,-.081,.061,.042],[s*.279,2.957+lift*.59,-.085,.057,.045],
      [s*.384,3.15+lift,-.006,.032,.038],[...end,.029,.035]],bronze,gilt,[],3);
    joint([s*.304,2.965+lift*.41,.175],.057,.211);
    leaf([[s*.042,2.773,.073,.031,.029],[s*.135,2.918,.062,.048,.032],
      [s*.172,3.125,.026,.032,.023],[s*.147,3.245,.04,.008,.013]],pine,steel,trim,3);
  }
  leaf([[0,2.592,0,.101,.084],[0,2.844,.056,.127,.089],
    [-.021,3.059,.063,.078,.073],[-.046,3.256,.069,.086,.055],
    [-.026,3.337,.046,.026,.032]],pine,lacquer,border,3);
  joint([0,2.894,.163],.081,.271);
  leaf([[-.036,2.94,.144,.012,.013],[.044,3.016,.134,.021,.015],
    [.031,3.085,.129,.015,.014],[-.039,3.113,.129,.013,.012],
    [-.064,3.062,.129,.014,.013],[-.036,3.048,.136,.01,.011],
    [-.023,3.066,.136,.004,.008]],gold,gilt,[],4);

  // Both faces of the shallow stone disc have a relief band. The axis
  // through the suspension eyes stays level as the disc tips down.
  const chime=[.123,3.696,.085],tilt=2.353,az=.18;
  function discPoint(x,y,z){
    const t=y*sin(tilt-PI/2)+z*cos(tilt-PI/2);
    return [chime[0]+x*cos(az)+t*sin(az),chime[1]+y*cos(tilt-PI/2)-z*sin(tilt-PI/2),
      chime[2]-x*sin(az)+t*cos(az)];
  }
  turned('ywrStone',[[.018,-.054],[.11,-.052],[.168,-.046],[.219,-.049],
    [.239,-.031],[.239,.034],[.212,.049],[.155,.044],[.107,.046],[.018,.052]],44);
  const disc=(name,w,t,color,kind)=>add(name,chime,w,t,w,color,kind,az,0,tilt);
  disc('ywrStone',1,1,ivory,china);
  disc('ywrRim',.571,.109,0x538977,china);
  disc('ywrRim',.435,.105,bronze,gilt);
  disc('ywrRim',.392,.119,sea,china);
  spindle(discPoint(0,0,-.077),discPoint(0,0,.076),.066,bronze,gilt);
  for(const s of sides){
    const mount=discPoint(.303*s,0,0);
    spindle(discPoint(.244*s,0,0),discPoint(.339*s,0,0),.046,bronze,gilt);
    stud(mount,.061,.092,.092,gold);
    stud(discPoint(0,0,s*.063),.065,.053,.065,brass);
    const arc=s<0?[[-.423,3.33,.092],[-.409,3.473,.081],[-.326,3.624,.104]]:
      [[.407,3.162,.125],[.425,3.342,.091],[.438,3.56,.072]];
    leaf([[...arc[0],.052,.044],[...arc[1],.035,.035],[...arc[2],.026,.028],
      [...mount,.024,.027]],bronze,gilt,trim,4);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      stud(discPoint(.246*cos(a),.246*sin(a),s*.051),.021,.021,.021,gold);
    }
  }

  // Twin rails run back to the shoulder clamps. Their separation leaves a
  // space for the bellows and permits the pins to be read from behind.
  const left=[-.357,2.284,.526],right=[.756,2.38,.585];
  for(const [x,y,z] of [left,right]){
    const s=x<0?-1:1;
    leaf([[s*.097,2.34,.182,.118,.077],[s*.269,2.326,.243,.088,.071],
      [.83*x,y+.012,z-.203,.064,.057],[x,y,z-.13,.049,.048]],pine,steel,border,3);
    const arch=s<0 ? .191 : .033;
    leaf([[s*.119,2.501,.112,.057,.048],[s*.239,2.479+.57*arch,.203,.053,.049],
      [.89*x,y+arch,z-.274,.042,.044],[x,y,z-.143,.036,.038]],bronze,gilt,[],4);
    joint([x,y,z+.042],s<0 ? .102 : .081,.228);
  }
  const rotor=[.282,2.347,.435];
  spindle([0,2.316,.088],[.282,2.347,.282],.242,pine,steel);
  wheel(tall,rotor,.244,7);

  // The feathers open from their outer pivots towards the wheel. The face
  // and its red underleaf share the same bowed spine. A narrow web of
  // folded leather joins the undersides between the individual quills.
  function fan([x,y,z],count,start,end,length,sweep){
    const step=(end-start)/count;
    for(let i=0;i<count;i++){
      const a=start+step*(i+.5),reach=length*(1+.064*sin(PI*(i+.5)/count));
      const w=reach*sin(step/2);
      function vein(t,breadth,depth,thickness,offset=0){
        const angle=a+offset+.071*t*t;
        const h=z+sweep*t+.037*sin(PI*t);
        return [x+reach*t*cos(angle),y+reach*t*sin(angle),h+depth,
          w*breadth,thickness];
      }
      if(i){
        const fold=(t,b)=>vein(t,b,-.044,.023,-step/2);
        leaf([fold(.055,.058),fold(.42,.34),fold(.804,.632),fold(.911,.122)],leather,mat.hide,[],2);
      }
      leaf([vein(.049,.049,-.017,.018),vein(.468,.453,-.018,.019),
        vein(.86,.884,-.021,.019),vein(.975,.84,-.02,.016),vein(1.015,.203,-.02,.011)],
        red,lacquer,[],3);
      leaf([vein(.064,.05,.006,.014),vein(.487,.431,.006,.018),
        vein(.812,.79,.005,.019),vein(.867,.709,.006,.016),vein(.921,.101,.006,.011)],
        (i%2?jade:sea),lacquer,[[.715,.0045,gold]],3);
      stud(vein(.661,0,.022,0),.017,.017,.017,brass);
    }
  }
  fan(left,6,-.661,.676,.548,-.073);
  fan(right,5,3.261,5.123,.387,.019);
  tall.finish();

  // A low air chest sits in two pairs of cranked stays. Both the front and
  // rear knees are pegged. Each stay bears on a turned pad under the toes.
  const chest=[0,0,0];
  turned('ywrChest',[[.029,.208],[.154,.218],[.249,.257],[.304,.329],
    [.337,.446],[.37,.603],[.393,.717],[.391,.784],[.36,.846],
    [.305,.882],[.186,.914],[.084,.923]],44);
  low.add('ywrChest',chest,1,1,.854,pine,lacquer);
  turned('ywrShoulder',[[.278,.785],[.382,.784],[.401,.798],[.401,.826],
    [.374,.872],[.312,.926],[.246,.958],[.211,.937],[.202,.87]],40);
  low.add('ywrShoulder',chest,1,1,.852,red,lacquer);
  for(const [h,w,length,color] of [[.222,.376,.05,bronze],[.78,.811,.032,gold],
    [.884,.726,.021,gold],[.939,.569,.028,bronze]]){
    low.add('ywrSocket',[chest[0],h,0],w,length,w*.874,color,gilt);
  }

  for(const s of sides){
    for(const k of sides){
      const x=.025+s*.274,z=k*.223;
      const knee=[.025+s*.359,.462,k*.207];
      low.add('ywrPin',[x,0,z],.234,.091,.204,iron,steel);
      low.add('ywrSocket',[x,.033,z],.247,.044,.213,bronze,gilt);
      low.leaf([[x,.06,z,.113,.09],[.025+s*.229,.153,z,.088,.079],
        [.025+s*.296,.321,z,.055,.064],[...knee,.071,.061]],jade,lacquer,border,3);
      low.leaf([[...knee,.067,.058],[.025+s*.366,.57,k*.234,.084,.071],
        [.025+s*.322,.709,k*.223,.112,.091],[.025+s*.232,.817,k*.159,.069,.061]],
        jade,lacquer,rails,3);
      low.joint([.025+s*.359,.462,k*.207+.069],.082,.139);
      for(const j of [-1,0,1]){
        const a=x+j*.052;
        low.leaf([[a,.104,z,.031,.051],[a,.109,z+k*.052,.034,.045],
          [a,.076,z+k*.101,.029,.03],[a,.015,z+k*.121,.014,.017]],
          bronze,gilt,[],2);
      }
    }
    // Braced vents and applied scrolling cloud borders on the two cheeks.
    low.leaf([[.171,.336,s*.217,.026,.03],[.056,.461,s*.283,.082,.043],
      [-.052,.583,s*.316,.089,.036],[-.182,.72,s*.311,.04,.031]],
      sea,china,border,3);
    for(let i=0;i<5;i++){
      const a=(i-2)*.586;
      const curl=[[0,.812,.402,.008],[.088,.842,.391,.013],[.176,.862,.375,.009],
        [.215,.843,.387,.01],[.184,.821,.396,.008],[.142,.831,.388,.005]];
      low.leaf(curl.map(([da,y,r,w])=>[chest[0]+r*sin(a+da*2.39),y,
        s*.854*r*cos(a+da*2.39),w,.008]),gold,gilt,[],2);
    }
  }

  // The head is a slotted reed cap on a leather concertina. A scroll valve
  // sits in its throat, clear of the pipe. Raised leaves protect the back.
  const folds=[];
  for(let i=0;i<5;i++){
    const y=.937+.039*i;
    folds.push([.181,y],[.221,y+.014],[.222,y+.021],[.19,y+.038]);
  }
  turned('ywrFolds',folds,32);
  low.add('ywrFolds',[0,0,0],1,1,.856,leather,mat.hide);
  low.add('ywrSocket',[0,1.094,0],.462,.061,.41,bronze,gilt);
  low.add('ywrPin',[0,1.081,0],.349,.266,.253,pine,steel);
  const valve=[.055,1.265,.167];
  wheel(low,valve,.128,5);
  for(const s of sides){
    low.leaf([[s*.038,1.105,-.039,.111,.077],[s*.157,1.256,-.026,.082,.081],
      [s*.113,1.429,-.006,.082,.064],[s*.091,1.563,-.019,.063,.056],
      [s*.048,1.641,-.017,.021,.033]],jade,lacquer,rails,3);
    low.leaf([[s*.063,1.178,-.059,.043,.039],[s*.173,1.315,.026,.052,.044],
      [s*.296,1.364,.05,.024,.027],[s*.363,1.433,.013,.008,.013]],pine,steel,trim,3);
    low.leaf([[s*.03,1.142,.122,.021,.024],[s*.116,1.198,.138,.027,.026],
      [s*.167,1.287,.127,.019,.019],[s*.14,1.343,.12,.021,.021],
      [s*.111,1.302,.115,.008,.012]],gold,gilt,[],4);
  }
  low.leaf([[0,1.136,-.113,.09,.047],[.035,1.337,-.103,.091,.059],
    [.041,1.532,-.077,.059,.044],[.015,1.665,-.028,.024,.023]],
    pine,lacquer,border,4);
  low.joint([.021,1.456,.082],.046,.191);
  low.spindle([.096,1.174,.096],[.225,1.166,.2],.126,red,lacquer);
  low.leaf([[.127,.906,.084,.044,.046],[.264,1.029,.182,.036,.038],
    [.356,1.08,.214,.022,.023],[.397,1.139,.222,.019,.021]],jade,steel,trim,4);
  low.leaf([[.258,1.03,.185,.021,.024],[.318,1.017,.205,.023,.024],
    [.351,1.037,.216,.018,.018],[.322,1.056,.215,.008,.009]],gold,gilt,[],4);

  // Both walls of the reed use the same angular grid. Pull the corners of
  // each two-cell opening onto an oval and bridge its perimeter to the bore.
  const xyz=[],uv=[],faces=[],cols=24,rows=[0],holes=[];
  for(let i=0;i<6;i++){
    const t=.318+i*.104;
    holes.push(rows.length+1);
    rows.push(t-.009,t,t+.009);
  }
  rows.push(1);
  const wallSize=cols*rows.length-holes.length;
  const rowStarts=rows.map((_,j)=>j*cols-holes.filter(h=>h<j).length);
  function index(wall,i,j){
    i=(i+cols)%cols;
    return wall*wallSize+rowStarts[j]+i-(holes.includes(j)&&i>cols/2?1:0);
  }
  function quad(a,b,c,d){faces.push(a,b,c,a,c,d)}
  for(const wall of [0,1]){
    for(let j=0;j<rows.length;j++){
      const dy=j-(holes.find(p=>Math.abs(p-j)<=1)??-2);
      for(let i=0;i<cols;i++){
        const dx=i-cols/2;
        if(dx===0&&dy===0)continue;
        const k=Math.abs(dx)===1&&Math.abs(dy)===1 ? .7071 : 1;
        const a=tau*dx*k/cols-.576,r=wall ? .328 : .5;
        const y=k===1?rows[j]:rows[j-dy]+dy*.009*k;
        xyz.push(r*sin(a),y,r*cos(a));uv.push(i/cols,y);
        if(!j||((dx===-1||dx===0)&&(dy===0||dy===1)))continue;
        const l=index(wall,i,j),m=index(wall,i+1,j);
        const v=index(wall,i,j-1),w=index(wall,i+1,j-1);
        if(wall)quad(v,l,m,w);
        else quad(v,w,m,l);
      }
    }
  }
  function lining(a,b){quad(a,b,b+wallSize,a+wallSize)}
  for(const h of holes){
    const lip=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
      .map(([dx,dy])=>index(0,cols/2+dx,h+dy));
    for(let i=0;i<8;i++)lining(lip[i],lip[(i+1)%8]);
  }
  for(let i=0;i<cols;i++){
    lining(index(0,i+1,0),index(0,i,0));
    lining(index(0,i,rows.length-1),index(0,i+1,rows.length-1));
  }
  geo.ywrPipe=surfaceGeometry(xyz,uv,faces);
  const pipe=t=>[.196+.821*t,1.176-.11*t,.195+.095*t];
  low.spindle(pipe(0),pipe(1),.042,0x345648,steel,'ywrPipe');
  for(const [t,length,d,color,kind] of [[.016,.054,.074,bronze,gilt],
    [.07,.023,.058,ivory,china],[.231,.03,.056,gold,gilt],[.896,.014,.052,bronze,gilt],
    [.951,.042,.054,ivory,china],[.991,.012,.055,gold,gilt]]){
    low.spindle(pipe(t),pipe(t+length),d,color,kind,'ywrSocket');
  }
  low.finish();
}
