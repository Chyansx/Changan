// One kneeling place. The mat faces +Z, with the tabletop in front of it.
// New profiles are shared by every row in the room.
function councilDesks(work){
  const {T,geo,mat,put,patch,turned,sides}=work;
  const {PI,sin,cos,abs,exp}=Math;
  const top=.421, centre=.372, bronze=0xae7542, gold=0xd5a158, dark=0x342021;

  // A cut in the XY plane forms the entire end grain, including both upturned
  // ears. Offset the bevel inward so the flat stays at the true writing height.
  function cut(name,outline,depth,bevel=0,mirror=true){
    const edge=mirror?outline.concat(outline.slice().reverse().map(([x,y])=>[-x,y])):outline;
    const shape=new T.Shape(edge.map(([x,y])=>new T.Vector2(x,y)));
    const thick=depth-2*bevel;
    geo[name]=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:bevel>0,
      bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:1});
    geo[name].translate(0,0,-thick/2);
  }
  cut('deskLeaf',[[.512,top],[.548,.423],[.574,.429],[.597,.440],
    [.612,.455],[.617,.464],[.626,.463],[.625,.441],[.619,.420],
    [.606,.402],[.582,.388],[.551,.380],[.512,.377]],.448,.004);
  cut('deskEnd',[[.512,.400],[.532,.410],[.561,.410],[.582,.415],
    [.602,.425],[.618,.444],[.613,.423],[.602,.409],[.584,.398],
    [.559,.390],[.537,.390],[.530,.396]],.007,0,false);
  cut('deskApron',[[.430,.356],[.433,.233],[.415,.233],[.410,.256],
    [.403,.271],[.388,.280],[.373,.282],[.373,.292],[.362,.304],
    [.334,.315],[.293,.321],[.125,.321],[.096,.317],[.074,.307],
    [.060,.307],[.046,.302],[.025,.294]],.043,.003);
  // The bearing faces stay level while the legs splay towards the footboards.
  geo.deskLeg=geo.stile.clone().scale(.070,.320,.061);
  geo.deskLeg.applyMatrix4(new T.Matrix4().makeShear(0,0,-.027/.320,0,0,0));
  cut('deskFoot',[[.186,.036],[.196,.029],[.196,.008],[.189,0],
    [.124,0],[.114,.004],[.108,.011],[.091,.014],[.070,.015]],.100,.002);
  cut('deskHandle',[[.039,.031],[.048,.027],[.054,.017],[.055,0],
    [.044,0],[.041,.014],[.036,.020]],.014,.0015);
  cut('deskBrushRest',[[.011,.017],[.018,.026],[.022,.028],[.026,.025],
    [.030,.016],[.035,.011],[.043,.014],[.046,.010],[.046,.004],[.039,0]],.018,.0015);
  geo.deskBristles=new T.CylinderGeometry(.0007,.007,.042,8);

  // A sunken middle and four gathered tufts, with the same wrinkled edge
  // shared by the domed seat, its woven border and the rolled seam beneath.
  const nx=16,nz=12,edge=[];
  for(let i=0;i<nz;i++)edge.push([-1,2*i/nz-1]);
  for(let i=0;i<nx;i++)edge.push([2*i/nx-1,1]);
  for(let i=nz;i>0;i--)edge.push([1,2*i/nz-1]);
  for(let i=nx;i>0;i--)edge.push([2*i/nx-1,-1]);
  function cloth(a,b,w,d,h,ripple){
    const fold=sin(14*a+4*b)*cos(11*b-3*a)+.45*sin(8*a-7*b);
    return [a*(w-.024*b**8+ripple*fold),h+ripple*.74*fold,
      b*(d-.027*a**8+ripple*fold),.5+.5*a,.5+.5*b];
  }
  const seam=[[.350,.281,.083,.004],[.375,.302,.081,.003],
    [.389,.315,.079,.003],[.412,.336,.072,.004],[.424,.348,.058,.005],
    [.425,.351,.045,.003],[.417,.345,.038,.001],[.421,.347,.027,.004],
    [.417,.341,.015,.003],[.395,.319,0,0]];
  patch('deskTufts',nx,nz,(u,v)=>{
    const a=2*u-1,b=2*v-1,weight=(1-a*a)*(1-b*b);
    const dip=exp(-58*((abs(a)-.5)**2+(abs(b)-1/3)**2));
    const p=cloth(a,b,...seam[0]);
    p[1]-=weight*(.018+.021*dip);
    return p;
  },false);
  function border(name,start,end){
    patch(name,edge.length,end-start,(u,v)=>{
      const p=edge[Math.round(u*edge.length)%edge.length];
      const section=seam[start+Math.round(v*(end-start))];
      return section?cloth(...p,...section):[0,0,0,.5,.5];
    },false);
  }
  border('deskBorder',0,1);
  border('deskBraid',1,2);
  border('deskRoll',2,5);
  border('deskPiping',5,6);
  border('deskHem',6,seam.length);

  // The saucer has a flat well for the cup's foot. Both turned sections
  // meet their flat closures at the same twelve radial stations.
  turned('deskSaucer',[[.031,0],[.032,.004],[.063,.012],[.072,.020],
    [.071,.023],[.061,.017],[.031,.009]],12);
  turned('deskCup',[[.021,0],[.022,.007],[.033,.013],[.044,.026],
    [.051,.045],[.054,.055],[.057,.061],[.055,.064],[.052,.062],
    [.047,.048],[.045,.038]],12);

  return function place(x,y,z,angle,index){
    // Right = (cos a,0,-sin a), forward = (sin a,0,cos a).
    const c=cos(angle),s=sin(angle);
    function frame(X,Y,Z,yaw=0){
      const ox=x+c*X+s*Z,oz=z+c*Z-s*X,a=angle+yaw,ca=cos(a),sa=sin(a);
      return (shape,u,v,w,width,height,depth,color,kind,turn=0,roll=0,pitch=0)=>
        put(shape,ox+ca*u+sa*w,y+Y+v,oz+ca*w-sa*u,
          width,height,depth,color,kind,a+turn,roll,pitch);
    }
    const k=index%6,hand=(index+Math.floor(index/5))%2?1:-1;
    const wood=[0x713727,0x663127,0x653222,0x753c29,0x6c3528][index%5];
    const edgeWood=index%3?0x85472f:0x914f31;
    const [silk,trim,cord]=[[0x54614e,0x354637,0xc1975b],[0x59635a,0x384846,0xb38b53],
      [0x826149,0x57382e,0xcaa266],[0x435552,0x293c37,0xaf8345]][(index+Math.floor(index/7))%4];
    const seat=frame(.009*sin(index*4),0,-.279,.025*sin(index*1.77));
    for(const [shape,color] of [['deskTufts',silk],['deskBorder',trim],['deskBraid',cord],
      ['deskRoll',silk],['deskPiping',trim],['deskHem',trim]]){
      seat(shape,0,0,0,1,1,1,color,mat.felt);
    }

    const table=frame(0,0,centre);
    table('deskLeaf',0,0,0,1,1,1,edgeWood,mat.lacquer);
    table('rail',0,.3665,0,1.048,.021,.392,dark,mat.lacquer);
    for(const side of sides){
      const leg=side*.464,turn=side>0?0:PI;
      table('deskFoot',leg,0,0,1,1,1,wood,mat.lacquer,PI/2);
      table('rail',leg+side*.005,.128,0,.298,.036,.044,wood,mat.lacquer,PI/2);
      table('box',leg+side*.027,.129,0,.005,.008,.248,bronze,mat.gilt);
      for(const face of sides){
        table('deskLeg',leg,.196,face*.152,1,1,1,wood,mat.lacquer,turn);
        table('box',leg,.018,face*.196,.088,.018,.008,bronze,mat.gilt);
        table('box',side*.452,.328,face*.183,.054,.054,.007,bronze,mat.gilt);
        table('pin',side*.452,.328,face*.187,.021,.008,.021,gold,mat.gilt,0,0,PI/2);
        table('deskEnd',0,0,face*.223,1,1,1,bronze,mat.gilt,turn);
        table('pin',side*.554,.400,face*.227,.012,.006,.012,gold,mat.gilt,0,0,PI/2);
      }
      table('deskApron',0,0,side*.152,1,1,1,wood,mat.lacquer);
      table('box',0,.344,side*.174,.826,.008,.005,bronze,mat.gilt);
      table('box',0,.399,side*.224,1.030,.005,.004,bronze,mat.gilt);
      table('box',0,.325,side*.177,.042,.042,.011,gold,mat.gilt,0,PI/4);
      table('box',0,.325,side*.183,.029,.029,.005,0x436252,mat.china,0,PI/4);
    }

    // Portable document coffer. The front stud, rear hasp and raised handle
    // remain visible when walking either side of the tier.
    const chest=frame(hand*(.153+.024*cos(2*index)),top,.490,.025*sin(2.3*index));
    chest('rail',0,.009,0,.281,.018,.158,dark,mat.lacquer);
    chest('plate',0,.089,0,.264,.142,.143,wood,mat.lacquer);
    chest('rail',0,.164,0,.276,.012,.151,bronze,mat.gilt);
    chest('rail',0,.183,0,.287,.026,.162,edgeWood,mat.lacquer);
    chest('deskHandle',0,.196,0,1,1,1,bronze,mat.gilt);
    for(const side of sides){
      chest('stile',side*.119,.087,0,.021,.144,.151,edgeWood,mat.lacquer);
      chest('box',side*.049,.196,0,.025,.005,.026,gold,mat.gilt);
      chest('box',side*.073,.091,.079,.016,.016,.006,bronze,mat.gilt,0,PI/4);
    }
    chest('plate',0,.090,.073,.193,.115,.010,dark,mat.lacquer);
    chest('pole',0,.091,.079,.096,.009,.096,bronze,mat.gilt,0,0,PI/2);
    chest('pole',0,.091,.084,.074,.007,.074,0x45594d,mat.steel,0,0,PI/2);
    chest('box',0,.091,.089,.037,.037,.007,gold,mat.gilt,0,PI/4);
    chest('pin',0,.091,.094,.019,.009,.019,0x7a432b,mat.gilt,0,0,PI/2);
    chest('plate',0,.135,-.077,.038,.095,.015,bronze,mat.gilt);
    chest('pin',0,.109,-.086,.018,.014,.018,gold,mat.gilt,0,0,PI/2);

    // Four latticed windows are cut by the same set of posts and middle rail.
    const light=frame(hand*.425,top,.488+.013*cos(index));
    light('rail',0,.008,0,.112,.016,.111,wood,mat.lacquer);
    light('box',0,.020,0,.102,.008,.102,bronze,mat.gilt);
    light('box',0,.065,0,.084,.082,.084,0xffcb72,mat.lamp);
    for(const a of sides){
      for(const b of sides)light('box',a*.042,.065,b*.042,.013,.084,.013,dark,mat.lacquer);
      light('box',0,.065,a*.043,.005,.084,.006,0x57402c,mat.steel);
      light('box',a*.043,.065,0,.006,.084,.005,0x57402c,mat.steel);
    }
    light('box',0,.065,0,.095,.005,.095,0x57402c,mat.steel);
    light('rail',0,.111,0,.111,.010,.111,dark,mat.lacquer);
    light('cap',0,.124,0,.091,.016,.091,bronze,mat.gilt);
    light('pin',0,.137,0,.021,.012,.021,gold,mat.gilt);

    const paper=k%2?0xd0ae76:0xdcc28f;
    if(k===0||k===3||k===4){
      const spread=frame(-hand*.033,top,.272,hand*(k===3?.073:-.031));
      const width=k===3?.315:.386;
      spread('box',0,.0015,0,width,.003,.192,paper,mat.ink,PI);
      for(const side of sides){
        const u=side*width/2;
        spread('pole',u,.017,0,.034,.197,.034,paper,mat.paper,0,0,PI/2);
        spread('pin',u,.017,0,.015,.233,.015,wood,mat.lacquer,0,0,PI/2);
        for(const end of sides)spread('pin',u,.017,end*.108,.019,.009,.019,gold,mat.gilt,0,0,PI/2);
      }
    }
    function bundle(X,Z,a){
      const scroll=frame(X,top,Z,a);
      scroll('pole',0,.026,0,.047,.246,.047,paper,mat.paper,0,0,PI/2);
      scroll('pin',0,.026,0,.018,.274,.018,wood,mat.lacquer,0,0,PI/2);
      for(const side of sides)scroll('pole',0,.026,side*.069,.052,.018,.052,trim,mat.felt,0,0,PI/2);
    }
    if(k===1||k===4)bundle(-hand*.367,.373,hand*.227);
    if(k===2||k===5)bundle(hand*.026,.249,PI/2+hand*.124);
    if(k===1||k===2)bundle(hand*.055,.327,PI/2+hand*.038);
    if(k===1||k===3){
      const brush=frame(hand*.370,top,.283,hand*.09);
      for(const pos of [-.080,.043])brush('deskBrushRest',0,0,pos,1,1,1,0x80a794,mat.china);
      brush('pole',0,.024,-.021,.014,.190,.014,0xae7138,mat.lacquer,0,0,PI/2);
      brush('pole',0,.024,-.116,.017,.012,.017,dark,mat.lacquer,0,0,PI/2);
      brush('pole',0,.024,.070,.017,.014,.017,bronze,mat.gilt,0,0,PI/2);
      brush('deskBristles',0,.024,.096,1,1,1,0x342524,mat.felt,0,0,PI/2);
    }
    if(k===0||k===2||k===5){
      const tea=frame(-hand*.395,top,.361+.037*sin(index*1.5));
      const glaze=k===5?0xa8b894:0x7caa97;
      tea('deskSaucer',0,0,0,1,1,1,glaze,mat.china);
      tea('pole',0,.0045,0,.062,.009,.062,glaze,mat.china);
      tea('deskCup',0,.009,0,1,1,1,glaze,mat.china);
      tea('pole',0,.057,0,.097,.006,.097,0x70401d,mat.china);
    }
  };
}
