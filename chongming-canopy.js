// The short gallery sits on the lintel of the rear screen. Both eaves share
// the same folded section, narrowing all the way to the ends of the wings.
function chongmingCanopy(work){
  const {T,geo,put,mat,sides,turned,patch,joinery}=work;
  const {abs,sin,cos,PI,hypot}=Math,tau=2*PI;
  const x=.844,z=-25.16,cx=.946,cz=-25.10;
  const ink=0x202533,iron=0x2d3546,teal=0x35484f,bronze=0x57483b;
  const umber=0x8d572e,brass=0xba884c,gold=0xdfb974,bright=0xffdf97;

  // The cap of each short post receives a carved transverse arm. Its flat
  // upper face leaves three seats for the next tier of projecting timbers.
  const arm=new T.Shape();
  arm.moveTo(-.89,.135);
  arm.lineTo(.89,.135);
  arm.lineTo(.89,-.026);
  arm.quadraticCurveTo(.819,-.13,.694,-.09);
  arm.lineTo(.694,-.016);
  arm.bezierCurveTo(.51,-.024,.496,-.256,.295,-.256);
  arm.lineTo(-.295,-.256);
  arm.bezierCurveTo(-.496,-.256,-.51,-.024,-.694,-.016);
  arm.lineTo(-.694,-.09);
  arm.quadraticCurveTo(-.819,-.13,-.89,-.026);
  arm.closePath();
  geo.featherCapArm=new T.ExtrudeGeometry(arm,{depth:.244,curveSegments:4,
    bevelSegments:1,bevelThickness:.026,bevelSize:.016}).translate(0,0,-.122);
  turned('featherCapShoe',[[.112,0],[.242,0],[.264,.026],[.264,.088],
    [.229,.109],[.214,.177],[.188,.213],[.159,.221]],16);

  joinery(x,29.211,z,8.32,.262,4.318,0x52535a,mat.stoneHall);
  joinery(x,29.34,z,8.392,.063,4.398,brass,mat.gilt);
  joinery(x,29.419,z,8.48,.11,4.462,iron,mat.lacquer);
  for(const s of sides){
    joinery(x,29.51,z+s*1.766,8.18,.12,.654,bronze,mat.steel);
    joinery(x,30.542,z+s*1.766,8.444,.285,.518,ink,mat.lacquer);
    joinery(x,30.447,z+s*1.766,8.506,.051,.553,brass,mat.gilt);
    joinery(x+s*3.61,30.47,z,.405,.236,4.219,iron,mat.lacquer);
  }
  for(let i=-2;i<=2;i++){
    const X=x+1.805*i;
    joinery(X,30.634,z,.351,.22,4.971,teal,mat.lacquer);
    for(const s of sides){
      const Z=z+s*1.766,a=s<0?PI:0;
      put('pole',X,30,Z,.346,1.033,.346,ink,mat.lacquer);
      for(const dir of sides){
        put('featherCapShoe',X,30+dir*.442,Z,1,1,1,bronze,mat.steel,0,dir>0?PI:0);
        put('pole',X,30+dir*.269,Z,.448,.056,.448,brass,mat.gilt);
      }
      put('plate',X,30.71,Z,.627,.234,.646,umber,mat.gilt);
      put('featherCapArm',X,31.004,Z,.825,.86,1.25,teal,mat.lacquer);
      for(const edge of sides){
        const u=X+edge*.554;
        joinery(u,31.173,Z+s*.226,.948,.18,.186,bronze,mat.lacquer,PI/2);
        put('plate',u,31.306,Z+s*.489,.278,.141,.309,brass,mat.gilt);
        put('shield',u,31.173,Z+s*.701,.112,.124,.056,gold,mat.gilt,a);
      }
      joinery(X,31.164,Z+s*.338,1.437,.22,.238,iron,mat.lacquer,PI/2);
      put('featherCapArm',X,31.509,Z+s*.512,.991,.889,1.15,iron,mat.lacquer);
      put('plate',X,31.443,Z+s*.939,.286,.4,.242,bronze,mat.steel);
      put('shield',X,31.49,Z+s*1.062,.215,.272,.098,gold,mat.gilt,a);
    }
  }
  for(const s of sides){
    joinery(x+s*3.61,31.025,z,.462,.617,4.683,ink,mat.lacquer);
    joinery(x+s*3.61,31.343,z,.506,.093,4.745,brass,mat.gilt);
    joinery(x,31.713,z+s*2.288,9.166,.25,.399,teal,mat.lacquer);
    joinery(x,31.655,z+s*2.288,9.205,.048,.431,brass,mat.gilt);
  }

  function eave(name,width,depth,shift,height,fall,rise,thickness,channels,exponent){
    // The timber core, the pans and the gilt drip all meet at an exact
    // common boundary. The final station closes to a cast point.
    const steps=channels*6;
    const taper=u=>1-abs(u)**exponent;
    function section(u,v,lift=0){
      const span=taper(u);
      const curve=height-fall*(.46*abs(u)**1.47+.54*u*u)+.125*u;
      return [width*u,curve+span*(lift+rise*(1-abs(v))**1.76),
        shift*(1-span)+depth*span*v];
    }
    function skin(u){
      const seam=cos(tau*channels*u);
      return .012+.041*Math.max(0,seam)**.74+.017*seam;
    }
    function panel(part,n,m,point,color,kind){
      const key='featherCap'+name+part;
      patch(key,n,m,point);
      put(key,cx,0,cz,1,1,1,color,kind);
    }
    panel('Pans',steps,12,(u,v)=>[...section(2*u-1,2*v-1,skin(u)),u*channels,v*12],
      0x374452,mat.steel);
    panel('Soffit',steps,6,(u,v)=>[...section(1-2*u,2*v-1,-thickness),u,v],
      ink,mat.lacquer);
    // Walk the full perimeter at the same resolution as both skins so
    // there are no T-junctions between the rolled tile and its brass edge.
    for(const [type,upper,lower,tint,kind] of [
      ['Lip',skin,()=>-.079,gold,mat.gilt],
      ['Fascia',()=>-.079,()=>-.74*thickness,bronze,mat.steel],
      ['Fillet',()=>-.74*thickness,()=>-thickness,brass,mat.gilt]
    ]){
      panel(type,steps*2,1,(q,t)=>{
        const s=q<=.5?1:-1,u=s>0?2*q:2-2*q;
        return [...section(2*u-1,s,t?lower(u):upper(u)),q,t];
      },tint,kind);
    }

    // Long purlins follow the underside of the shell. The octagonal edges
    // catch a narrow highlight when seen through the open bracket work.
    for(const v of [-.84,0,.84]){
      panel('Purlin'+(v>0?'F':v<0?'B':'M'),channels*2,8,(u,t)=>{
        const q=2*u-1,r=taper(q);
        const [X,Y,Z]=section(q,v,-thickness);
        const a=t*tau+PI/8;
        return [X,Y+r*(.192*cos(a)-.113),Z+r*.186*sin(a),u,t];
      },v===0?bronze:iron,mat.lacquer);
    }
    // Each transverse rafter is let into the two outer purlins. Their
    // vertical scale follows the diminishing rise of the roof at the tips.
    const rafter='featherCap'+name+'Rafter';
    patch(rafter,8,8,(u,t)=>{
      const v=(u*2-1)*.84,a=t*tau+PI/8;
      return [-.081*sin(a),rise*(1-abs(v))**1.76+.112*cos(a)-.064,v*depth,u,t];
    });
    for(let i=1;i<channels;i+=2){
      const q=2*i/channels-1,r=taper(q);
      const [X,Y,Z]=section(q,0,-rise-thickness);
      put(rafter,cx+X,Y,cz+Z,1,r,r,i%4===1?bronze:iron,mat.lacquer);
      for(const s of sides){
        const [,,end]=section(q,.84*s);
        const level=section(q,.84*s,-thickness)[1]-.27*r;
        put('shield',cx+X,level,cz+end,.153,.105*r,.187*r,brass,mat.gilt);
      }
    }
    return section;
  }
  const lower=eave('Low',6.164,3.192,1.68,32.418,.811,.491,.327,34,4);
  const upper=eave('High',9.47,3.955,2.46,33.456,1.858,1.25,.374,54,2.66);
  for(let i=-2;i<=2;i++){
    const X=x+1.805*i;
    const q=(X-cx)/6.164;
    const [,y,front]=lower(q,.863,-.327),[,,back]=lower(q,-.863);
    joinery(X,(y+31.658)/2,cz+(front+back)/2,front-back,y-31.524,.312,bronze,mat.lacquer,PI/2);
  }

  // Tie the ridge to the gallery and pick up the upper overhang just
  // behind its nose. Their cut lengths come from the two eave profiles.
  for(let i=-4;i<=4;i++){
    const dx=1.052*i;
    for(const s of [-1,0,1]){
      const [,low,Z]=lower(dx/6.164,.72*s);
      const [,,back]=upper(dx/9.47,-1),[,,front]=upper(dx/9.47,1);
      const high=upper(dx/9.47,2*(Z-back)/(front-back)-1,-.374)[1];
      const h=high-low+.178;
      joinery(cx+dx,(high+low)/2,cz+Z,.378,h,.406,teal,mat.lacquer);
      put('plate',cx+dx,low+.124,cz+Z,.455,.103,.487,brass,mat.gilt);
      if(s)put('featherCapArm',cx+dx,high-.132,cz+Z,.524,.734,1.64,bronze,mat.steel);
    }
  }

  // A fluted bronze tent encloses the ridge. Narrow hammered seams split
  // broad leaves of lighter gilding, each rolled back onto its neighbour.
  function crown(u,t){
    const a=t*tau,r=.154+2.768*(1-u)**1.117;
    const flute=cos(12*a);
    const radius=r*(1+.042*flute);
    return [sin(a)*radius,33.552+3.033*u+.055*(1-u)*flute,cos(a)*radius*.922];
  }
  patch('featherCapTent',108,13,(u,v)=>[...crown(v,1-u),u,v],false);
  put('featherCapTent',cx,0,cz,1,1,1,brass,mat.gilt);
  // A flared flashing folds over the uneven roll tiles at the foot.
  function apron(u,v){
    const [X,Y,Z]=crown(.42,1-u),f=1.945-.945*v;
    const q=X*f/9.47;
    const [,,back]=upper(q,-1),[,,front]=upper(q,1);
    const level=upper(q,2*(Z*f-back)/(front-back)-1)[1];
    const y=level+(Y-level)*v+.107*sin(PI*v)-.074+.091*v;
    return [X*f,y,Z*f,u,v];
  }
  patch('featherCapApron',108,6,apron);
  put('featherCapApron',cx,0,cz,1,1,1,0xab8049,mat.gilt);
  const rim=Array.from({length:108},(_,i)=>{
    const [X,Y,Z]=apron(i/108,1/6);
    return new T.Vector3(X,Y,Z);
  });
  geo.featherCapHem=new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),108,.046,6,true);
  put('featherCapHem',cx,0,cz,1,1,1,gold,mat.gilt);
  patch('featherCapPetal',8,12,(u,v)=>{
    const across=2*u-1;
    const t=.112+.87*v-.148*across**2*sin(v*PI);
    const [X,Y,Z]=crown(t,across*(.035-.011*(1-v)**6));
    const lift=.022+.062*(1-across**2)*sin(v*PI);
    return [X,Y+lift,Z+lift*.83,u,v];
  });
  const seam=Array.from({length:15},(_,j)=>{
    const [X,Y,Z]=crown(.097+.903*j/14,1/24);
    return new T.Vector3(X,Y+.009,Z+.015);
  });
  geo.featherCapSeam=new T.TubeGeometry(new T.CatmullRomCurve3(seam),14,.032,6);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    put('featherCapPetal',cx,0,cz,1,1,1,i%3?0xd4ac6c:gold,mat.gilt,a);
    put('featherCapSeam',cx,0,cz,1,1,1,bright,mat.gilt,a);
  }
  turned('featherCapChalice',[[.082,0],[.294,.037],[.298,.091],[.251,.118],
    [.186,.136],[.116,.231],[.103,.294],[.139,.325],[.179,.341],[.176,.382],
    [.128,.386],[.084,.348]],28);
  put('featherCapChalice',cx,36.486,cz,1,1,1,brass,mat.gilt);
  put('orb',cx,37.04,cz,.369,.392,.369,0xfff5dc,mat.china);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    put('shield',cx+.149*sin(a),36.90,cz+.149*cos(a),.101,.216,.066,bright,mat.gilt,a,0,.391);
  }

  // The split margins are cut into the vanes. The quill and both barbed
  // faces use the same arch, with a little torsion at the drooping tip.
  function feather(name,length,drop,width){
    function frame(t){
      const x=.429*t+length*t*t*(1.34-.34*t);
      const y=8.24*t*(1-t)-drop*t*t;
      const dx=.429+length*t*(2.68-1.02*t),dy=8.24-(16.48+drop*2)*t;
      const n=hypot(dx,dy),a=.49*sin(4*t)-.116;
      return [x,y,.109*sin(t*5.2),dy/n,-dx/n,cos(a),sin(a)];
    }
    patch(name,8,28,(u,t)=>{
      const q=2*u-1,row=Math.round(t*28);
      const notch=(row+(q<0?2:0))%5===0&&t>.24;
      const blade=t===1?0:sin(PI*t)**.821;
      const v=t+q*q*blade*(notch?.008:.034);
      const [X,Y,Z,ax,ay,c,s]=frame(v);
      const dx=width*q*blade*(1+.14*q)*(notch?1-.58*abs(q)**3:1);
      const dz=-.091*blade*q*q;
      const bend=c*dx-s*dz;
      return [X+ax*bend,Y+ay*bend,Z+s*dx+c*dz,u,t];
    });
    patch(name+'Quill',5,18,(u,t)=>{
      const [X,Y,Z,ax,ay]=frame(t);
      const r=.027*(1-.854*t),a=u*tau;
      return [X+ax*r*cos(a),Y+ay*r*cos(a),Z+r*sin(a),u,t];
    });
  }
  feather('featherCapCurl',1.187,-.078,.379);
  feather('featherCapDrop',1.422,1.18,.286);

  // The roots are captured in a chased socket on the end of a bowed
  // bracket. A binding below the cup holds the shorter brown silk tails.
  turned('featherCapSocket',[[.131,0],[.328,.116],[.398,.162],[.398,.236],
    [.346,.279],[.241,.367],[.19,.516],[.185,.669],[.217,.713],[.218,.768],
    [.162,.802],[.119,.825]],20);
  const stems=courtCasting(work,'featherCapStem');
  for(const s of sides){
    const X=cx+s*3.745,Z=s<0?-24.37:-25,Y=s<0?38.16:37.81;
    const seat=Z+.07;
    put('pole',X,33.647,seat,.382,.518,.382,bronze,mat.steel);
    put('featherCapSocket',X,33.718,seat,1,1,1,brass,mat.gilt);
    put('pole',X,34.019,seat,.725,.099,.725,bronze,mat.steel);
    stems.leaf([[X,34.16,seat,.196,.165],[X-s*.093,34.767,seat,.119,.1],
      [X-s*.314,35.631,Z+.163,.186,.121],[X-s*.249,36.363,Z+.136,.123,.094],
      [X,37.125,Z,.078,.073],[X,Y,Z,.113,.107]],bronze,mat.steel,[[0,.039,gold]]);
    stems.leaf([[X,34.21,seat,.121,.129],[X+s*.252,34.814,Z,.126,.093],
      [X+s*.224,35.476,Z+.063,.082,.062],[X-s*.273,36.329,Z+.123,.041,.039]],
      brass,mat.gilt);
    put('featherCapSocket',X,Y+.072,Z,.853,.793,.853,brass,mat.gilt,0,PI);
    put('pole',X,Y-.186,Z,.568,.072,.568,bronze,mat.steel);
    put('bead',X,Y-.221,Z+.264,.177,.22,.123,0x498089,mat.china);
    for(let i=-1;i<=1;i++){
      const tilt=s*(.166+.132*i),h=2.886+.42*cos(2.84*i+s);
      const px=X+s*(.097+.048*i),py=Y-.388,pz=Z+.057+.102*i;
      for(const hank of ['silkKnot','silkThreads']){
        put(hank,px,py,pz,.432,h,.432,i?0x98633e:0xbd956d,mat.felt,0,tilt);
      }
      put('pin',px+sin(tilt)*h*.232,py-cos(tilt)*h*.232,pz,
        .223,.111,.223,brass,mat.gilt,0,tilt);
    }
    for(let i=0;i<16;i++){
      const a=i*2.399+.39*s,shape=i%4===0?'featherCapDrop':'featherCapCurl';
      const w=(.671+.248*sin(4.21*i+.37))*(s<0?.93:1.079);
      const h=.816+.131*cos(1.89*i+.54*s);
      const d=.847+.24*cos(i*3.211);
      const tint=[0xd5d0be,0xfff7e4,0xf2eedf,0xe5e6db][i%4];
      // Resolve the shared lean into each quill's local frame.
      const bend=sin((s<0?.34:.232)+.122*sin(2.37*i));
      const roll=Math.asin(bend*cos(a)),pitch=-Math.asin(bend*sin(a)/cos(roll));
      put(shape,X,Y,Z,w,h,d,tint,mat.felt,a,roll,pitch);
      put(shape+'Quill',X,Y,Z,w,h,d,0xd7bd8e,mat.gilt,a,roll,pitch);
    }
  }
  stems.finish();
}
