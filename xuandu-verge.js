// Plant along the grass shoulders, in metres. The same ground triangle
// supports the clump, its fallen needles and any half-buried stones.
function* xuanduVerge(work){
  const {sin,cos,hypot,sqrt,min,max,abs,PI,floor}=Math;
  const {mat,courtHeight,mountHeight}=work;
  const {bed,finish}=xuanduLandscape(work,'xtVerge');
  const {home,west}=xuanduPlan;
  const tau=PI*2;

  // Sweep a closed section between two points. Thin blades have a keel,
  // broad leaves have a second ridge below, and a culm keeps a rounder
  // section. The middle stations are also the sockets for pinnae and seed.
  function shoot(mesh,p,a,span,rise,arch,width,rows=2,depth=.17,sides=3,roll=0){
    const {xyz,uv,faces}=mesh,c=cos(a),s=sin(a);
    const root=xyz.length/3,stations=[];
    xyz.push(...p);uv.push(.5,0);
    for(let i=1;i<=rows;i++){
      const t=i/(rows+1),f=4*t*(1-t),h=rise+4*arch*(1-2*t);
      const x=p[0]+c*span*t,y=p[1]+rise*t+arch*f,z=p[2]+s*span*t;
      stations.push([x,y,z]);
      const len=hypot(span,h),w=width*(depth>.6?1.13-.49*t:sqrt(f)*(.84+.25*t));
      const k=xyz.length/3;
      for(let j=0;j<sides;j++){
        const theta=PI*.5+tau*j/sides;
        const u=w*cos(theta),v=w*depth*sin(theta)+u*roll*t;
        xyz.push(x-s*u-c*h*v/len,y+span*v/len,z+c*u-s*h*v/len);
        uv.push(.5+.5*cos(theta),t);
        const b=k+j,d=k+(j+1)%sides;
        if(i===1)faces.push(root,b,d);
        else faces.push(b-sides,b,d,b-sides,d,d-sides);
        if(i===rows)faces.push(b,k+sides,d);
      }
    }
    const tip=[p[0]+c*span,p[1]+rise,p[2]+s*span];
    xyz.push(...tip);uv.push(.5,1);
    stations.push(tip);
    return stations;
  }

  function garden(region,seed,drifts,clear,high=false){
    const rand=xuanduRandom(seed),vary=()=>rand()-.5;
    const ground=high?mountHeight:courtHeight,sample=high?xuanduLand.upper:xuanduLand.lower;
    const wet=region==='Lotus'||high;
    const shadow=bed(region,mat.grass,wet?0x3e694b:0x51683b);
    const leaf=bed(region,mat.grass,wet?0x729459:0x84934a);
    const dry=bed(region,mat.cedar,high?0x907049:0xa78a58);
    const stone=bed(region,mat.rock,wet?0x737b70:0x84806d);
    const trunks=(work.xuanduTrees||[]).filter(([x,z])=>drifts.some(([u,v])=>abs(u-x)<5&&abs(v-z)<5));

    // Outer fronds arch further than the new, upright centre. Use nodes
    // of the bent rachis for the diminishing pairs of opposite leaflets.
    function fern(p,size,a){
      for(let i=0;i<3;i++){
        const dir=a+2.4*i+.51*vary(),r=size*(.87+.28*rand());
        const length=r*(.89-.17*i),rise=r*(.29+.209*i);
        const joints=shoot(shadow,p,dir,length,rise,.271*r,.014*r,6,.83);
        for(let j=1;j<6;j++){
          const spread=r*(.234-.0049*j*j);
          for(const sign of [-1,1]){
            const angle=dir+sign*(1.281-.083*j+.14*vary());
            const span=spread*(.91+.2*rand());
            shoot(j>=4||rand()<.31?leaf:shadow,joints[j],angle,span,
              span*(.31-.092*j+.15*vary()),span*.161,span*.216,1,.21,4,.38*sign);
          }
        }
        shoot(leaf,joints[5],dir,.22*r,-.025*r,.041*r,.047*r,2,.19,4);
      }
    }

    // Folded blades curl at different heights. A few have a loose panicle
    // tilted in the direction of the drift rather than a flower at the tip.
    function tuft(p,size,a,plume){
      const count=7+floor(4*rand());
      for(let i=0;i<count;i++){
        const t=i/count,dir=a+2.4*i+.627*vary();
        const r=size*(.76+.361*rand());
        const at=[p[0]+.053*r*cos(dir),p[1],p[2]+.053*r*sin(dir)];
        shoot(t<.43||rand()<.32?leaf:shadow,at,dir,r*(.142+.65*t),
          r*(.785-.569*t),r*(.111+.206*t),r*(.031+.024*rand()),r<.217&&t<.516?1:2,.181,3,.78*vary());
      }
      if(!plume)return;
      const r=size*(wet?1.23:1.074),dir=a+.897*vary();
      const stem=shoot(shadow,p,dir,.339*r,r,.053*r,.009*r,5,.9);
      for(let j=3;j<=5;j++){
        for(const sign of [-1,1]){
          const u=dir+sign*(1.6-.19*j)+.51*vary();
          shoot(dry,stem[j],u,(.211-.028*j)*r,.154*r,.022*r,.019*r,1,.53,4);
        }
      }
    }

    // A lower tier of overlapping, rounded leaves with a twisted edge.
    function rosette(p,size,a){
      const count=5+floor(4*rand());
      for(let i=0;i<count;i++){
        const t=i/count,dir=a+i*2.4+.22*vary(),r=size*(.78+.381*rand());
        const span=r*(.315+.484*t),tip=ground(p[0]+span*cos(dir),p[2]+span*sin(dir));
        const rise=max(r*(.489-.353*t),tip-p[1]+.017);
        shoot(i<2||rand()<.19?leaf:shadow,p,dir,span,rise,r*(.068+.147*t),
          r*(.121+.067*rand()),2,.153,4,.428*vary());
      }
    }

    function shingle(x,z,r,a){
      const y=ground(x,z),{xyz,uv,faces}=stone,c=cos(a),s=sin(a),k=xyz.length/3;
      const aspect=.521+.33*rand(),height=.33+.39*rand(),tilt=.42*vary();
      for(let j=0;j<6;j++){
        const t=j*PI/3+.21*vary(),w=r*(1+.37*vary());
        for(let i=0;i<2;i++){
          const u=w*cos(t)*(i?.707:1)+i*r*.12,v=w*sin(t)*aspect*(i?.69:1);
          xyz.push(x+c*u-s*v,y+r*(i?height*.714+.1*vary():-.093)+u*tilt,z+s*u+c*v);
          uv.push(u,v);
        }
        const b=k+2*j,d=k+2*((j+1)%6);
        faces.push(b,b+1,d+1,b,d+1,d,k+12,b,d,k+13,d+1,b+1);
      }
      xyz.push(x,y-.477*r,z,x+.113*r*c,y+height*r,z+.113*r*s);
      uv.push(0,0,r,r);
    }

    // Let both ends follow the bank. The heel of each leaf and alternating
    // ends of the paired pine needles sink into the ground a few millimetres.
    function litter(x,z,a){
      const twig=rand()<.22,needles=!twig&&rand()<(high?.83:.44);
      const n=needles?3:1;
      for(let j=0;j<n;j++){
        const dir=a+.52*vary(),l=twig?.202+.139*rand():.076+.091*rand();
        const u=x+.051*vary(),v=z+.051*vary(),y=ground(u,v)-.003;
        const dy=ground(u+l*cos(dir),v+l*sin(dir))-y;
        const width=twig?.009:needles?.0037:l*.217;
        const nodes=shoot(dry,[u,y,v],dir,l,dy+.003,needles?.006:.014,width,
          twig?3:needles?1:2,twig?.91:.147,needles?3:4,.36*vary());
        if(twig)shoot(dry,nodes[1],dir+.684,l*.291,.021,.005,.005,1,.83);
      }
    }

    // Half-vectors follow the road or the contour. The cross-section
    // tapers into shorter shoots and a broken margin of grit and litter.
    for(const [X,Z,dx,dz,breadth,count,scale] of drifts){
      const bearing=Math.atan2(dz,dx),c=cos(bearing),s=sin(bearing);
      const bend=breadth*vary(),phase=tau*rand(),roots=[];
      for(let j=0;j<count*2;j++){
        const f=sqrt(rand()),angle=tau*rand(),u=f*cos(angle);
        const v=f*breadth*sin(angle)+bend*(1-2*u*u);
        const x=X+u*dx-s*v,z=Z+u*dz+c*v;
        if(xuanduMargin(x,z)<.42||!clear(x,z))continue;
        const [,road,bank]=sample(x,z);
        const plant=j<count;
        if(road<(plant?.393:.164)||bank<(high?.69:1.027))continue;
        if(trunks.some(([a,b,r])=>(x-a)**2+(z-b)**2<(1.46*r+.19)**2))continue;
        const y=ground(x,z);
        if(y<(high?home.y-.063:-.051))continue;
        const dir=phase+.484*vary()+.428*u;
        if(!plant){
          if(rand()<.317)shingle(x,z,.034+.126*rand()**2,dir);
          else litter(x,z,dir+1.573*vary());
          continue;
        }
        const size=min(.432,scale*(.48+.541*rand())*(1-.511*f*f),.213+.277*road);
        if(roots.some(([a,b,r])=>(a-x)**2+(b-z)**2<(.273*(size+r))**2))continue;
        roots.push([x,z,size]);
        const p=[x,y-.024,z],choice=rand();
        if(choice<.158&&size>.208)fern(p,size,dir);
        else if(choice<.519)rosette(p,size,dir);
        else tuft(p,size,dir,size>.263&&rand()<(wet?.71:.376));
      }
    }
  }

  // The moon gate has two different returns. The long eastern cheek
  // projects three metres further toward the viewer than the western one.
  garden('Gate',8524,[
    [-6.74,64.03,1.36,-.279,.754,22,.482],[-5.37,65.34,.344,1.339,.53,14,.338],
    [-8.35,66.11,.96,-.24,.553,14,.397],[-6.57,67.18,.53,1.266,.756,16,.446],
    [-5.47,69.74,.317,1.583,.591,13,.346],[-6.34,72.04,.422,1.28,.816,12,.289],
    [-5.72,77.13,.45,1.49,.73,11,.391],[6.701,64.29,1.321,.193,.791,24,.482],
    [5.76,66.35,.373,1.16,.592,18,.441],[7.73,66.592,.238,1.28,.669,14,.476],
    [5.36,69.241,-.356,1.33,.717,15,.381],[7.626,70.54,1.596,-.412,.811,12,.401],
    [5.764,73.773,.348,1.477,.71,15,.364],[8.65,77.793,.381,1.83,.849,10,.431]
  ],(x,z)=>abs(x)>4.88&&z>63.3&&(abs(x)<7.796||z>(x<0?66.105:69.141)));

  // Keep the entire apron, both transverse branches and the stone lamp
  // sockets open. Leave low spots in the grass between the larger drifts.
  yield;
  garden('Hall',9476,[
    [-14.013,16.827,1.758,.632,.754,15,.399],[-11.564,18.626,.59,-.84,.616,12,.426],
    [-11.676,23.294,.888,1.639,.743,17,.489],[-14.024,25.22,1.726,.682,.932,11,.344],
    [-11.525,29.011,.292,1.645,.812,15,.412],[-13.267,33.147,1.935,.728,.812,15,.39],
    [12.556,16.391,1.918,-.726,.842,17,.454],[15.032,19.914,.865,1.423,.841,14,.356],
    [11.796,22.991,.569,1.39,.714,17,.475],[12.271,27.596,.492,1.373,.814,14,.406],
    [11.76,31.961,-.364,1.93,.711,16,.424],[14.426,34.97,1.531,.52,.71,13,.331]
  ],(x,z)=>abs(x)>10.583&&hypot(abs(x)-10.14,z-20.57)>2.138);

  // The sheltered side of the home path follows the skewed porch. The
  // little basin, its rim stones and the two lobes of the stream stay clear.
  yield;
  garden('Lodge',12331,[
    [-35.766,-81.2,1.491,.34,.776,18,.423],[-36.907,-79.461,.327,1.63,.772,15,.387],
    [-34.936,-77.701,.271,1.962,.584,16,.391],[-36.74,-75.687,1.43,.59,.831,18,.431],
    [-34.341,-74.176,.566,1.342,.577,13,.431],[-40.917,-68.172,1.672,.376,.691,14,.449],
    [-25.54,-80.737,1.343,.361,.771,18,.412],[-26.024,-78.38,.098,1.416,.63,14,.369],
    [-25.549,-75.942,.453,1.106,.762,14,.429],[-24.816,-72.03,.256,1.436,.769,21,.489],
    [-24.989,-69.367,.214,1.384,.733,17,.458],[-24.187,-66.128,.366,1.945,.703,17,.403]
  ],(x,z)=>{
    const [u,d]=xuanduHomeLocal(x,z);
    if(d<6.982||abs(u-home.entry)<3.765&&d<home.porch+2.013)return false;
    return x<-39&&z>-70.1||x>-38.269&&x<-23.096&&(x>-32||z<-73.19);
  },true);

  yield;
  garden('West',6642,[
    [-70.165,-49.797,.229,2.351,.768,19,.453],[-71.957,-46.76,1.748,-.356,.695,18,.415],
    [-74.903,-46.706,1.64,.258,.673,15,.341],[-69.992,-37.862,.249,1.038,.534,11,.434],
    [-71.726,-37.304,1.539,-.614,.893,19,.47],[-74.096,-37.972,1.683,-.29,.768,16,.441],
    [-78.267,-37.717,1.56,-.373,.611,13,.348]
  ],(x,z)=>west.x-x>9.009&&abs(z-west.z)>3.732);

  // Low leaves against the tree roundel. Taller stems are on the shoulder
  // upstream of it, beyond the footpath and back from the waterline.
  yield;
  garden('Lotus',20091,[
    [33.812,11.37,-.428,1.472,.682,13,.437],[34.116,14.163,-.293,1.614,.712,17,.491],
    [31.395,14.584,-.617,1.535,.729,14,.443],[33.837,17.093,1.216,.256,.671,14,.489],
    [31.317,17.819,.618,1.279,.627,16,.398],[29.532,18.461,-.761,1.39,.811,15,.436],
    [31.445,20.796,.277,1.194,.609,14,.353],[29.091,21.236,1.048,-.392,.592,16,.371],
    [28.117,22.73,-.525,1.053,.534,13,.37],[27.912,24.181,-.439,1.482,.418,12,.338]
  ],(x,z)=>x<34.911&&hypot(x-35.536,z-20.962)>3.682&&(z<21.368||x<29.017&&z<23.405));
  finish();
}
