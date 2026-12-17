// The pole inclines slightly in its shoe. The canopy is level and the silk
// hangs under gravity, independently of the rake of the pole.
function yanwuStandards(work){
  const {T,put,mat,turned,roundBeam,tassel,geo,sheets,surfaceGeometry}=work;
  const {PI,sin,cos,min,abs}=Math,turn=PI*2,floor=3.456;
  const bronze=0x875032,iron=0x43332b,patina=0x23504b,cinnabar=0x6e281e;

  turned('ywsSocket',[[.41,.16],[.475,.203],[.475,.256],[.386,.28],[.345,.321],
    [.286,.399],[.208,.45],[.155,.587],[.154,.797],[.102,.841],[.049,.847]],16);
  turned('ywsCuff',[[.065,-.076],[.113,-.058],[.125,-.033],[.109,-.018],
    [.107,.037],[.115,.051],[.112,.067],[.047,.076]],14);
  turned('ywsPearl',[[.071,-.435],[.088,-.335],[.057,-.258],[.096,-.237],
    [.109,-.205],[.062,-.193],[.095,-.141],[.09,-.089],[.028,-.033],[.007,0]],16);
  // Return the underside of each beaten copper lid to the hub. The rolled
  // lip catches a narrow highlight even when seen from below the gallery.
  turned('ywsMantle',[[.095,-.635],[.451,-.724],[.668,-.806],[.714,-.799],
    [.726,-.775],[.708,-.752],[.616,-.727],[.47,-.655],[.305,-.595],
    [.184,-.554],[.085,-.548]],36);
  turned('ywsCap',[[.08,-.605],[.365,-.615],[.379,-.593],[.351,-.577],
    [.239,-.565],[.139,-.493],[.119,-.416],[.053,-.402]],24);
  turned('ywsBraid',[[.457,-.037],[.555,-.047],[.581,-.031],[.582,.009],
    [.56,.033],[.459,.034],[.457,-.037]],32);
  turned('ywsWeight',[[.006,-.119],[.027,-.081],[.047,-.057],[.042,-.028],
    [.022,-.012],[.026,.018],[.005,.028]],9);
  const rib=[[.141,-.49],[.236,-.555],[.365,-.591],[.477,-.651],[.618,-.722],[.709,-.763]];
  // Two continuous wires turn under the rim, seated either side of the
  // diamond studs. A closed spine keeps the crown of every arch seamless.
  for(const s of [-1,1]){
    const r=.554+s*.016;
    const spine=Array.from({length:64},(_,i)=>{
      const a=i*turn/64;
      return new T.Vector3(r*sin(a),-.106+s*.276*sin(a*4),r*cos(a));
    });
    geo['ywsArc'+s]=new T.TubeGeometry(new T.CatmullRomCurve3(spine,true),72,.022,6,true);
  }

  // One openwork scroll casting per side of the finial, clear of the pearl.
  const cloud=courtCasting(work,'ywsCloud');
  cloud.pair([[.057,-.459,0,.043,.037],[.121,-.382,0,.044,.035],
    [.23,-.33,0,.033,.031],[.259,-.253,0,.035,.032],[.218,-.223,0,.052,.04],
    [.171,-.257,0,.026,.026],[.204,-.287,0,.011,.014]],0xbc8444,mat.gilt,[],2);

  function standard(x,z,height,rake,lit){
    const gold=lit?0xe1b469:0xae844e,brass=lit?0xb78243:0x815331;
    const silk=lit?[0xaf542e,0xe9bf7c,0x823326,0xd18c52,0xc1643e,0x804332]:
      [0x663428,0xb48a54,0x744632,0x935d34,0x66322b,0x90663d];
    const top=floor+height,head=x+rake,phase=lit?-.157:.046;
    const at=(a,r,h)=>[head+r*sin(a),top+h,z+r*cos(a)];
    const mount=(name,h,color,scale=1)=>put(name,head,top+h,z,scale,1,scale,color,mat.gilt);
    const hub=top-.964,heel=floor+.508;
    const post=y=>[x+rake*(y-heel)/(hub-heel),y,z];

    // Key the bronze shoe into two transverse sleepers. Four inclined
    // stays take the overturning load into the outer ends of the runners.
    for(const s of [-1,1]){
      put('rail',x,floor+.054,z+s*.359,1.116,.148,.226,cinnabar,mat.lacquer);
      put('rail',x+s*.337,floor+.159,z,.239,.128,1.064,iron,mat.steel);
      for(const q of [-1,1]){
        const X=x+s*.337,Z=z+q*.378;
        roundBeam([X,floor+.2,Z],[x+s*.087,floor+.703,z+q*.089],.052,bronze,mat.gilt,'pole');
        put('bead',X,floor+.227,Z,.151,.117,.15,brass,mat.gilt);
      }
    }
    put('ywsSocket',x,floor,z,1,1,1,patina,mat.steel);
    put('pole',x,floor+.245,z,.964,.041,.964,brass,mat.gilt);
    put('ywsCuff',x,floor+.81,z,1.493,1,1.493,brass,mat.gilt);
    roundBeam(post(heel),post(hub+.563),.076,0x54211b,mat.lacquer,'shaft');
    for(const y of [floor+.966,floor+1.285,hub-.143,hub]){
      put('ywsCuff',...post(y),1,.689,1,gold,mat.gilt,0,-Math.atan(rake/(hub-heel)));
    }

    mount('ywsMantle',0,gold);
    mount('ywsCap',0,lit?0xf1c57a:0xb58a4c);
    mount('ywsPearl',0,gold);
    cloud.finish(head,top,z,phase);
    for(const h of [-.815,-1.401])mount('ywsBraid',h,brass);
    for(let i=0;i<8;i++){
      const a=i*turn/8+phase;
      roundBeam(post(hub+.034),at(a,.532,-.78),.029,bronze,mat.gilt);
      roundBeam(at(a,.515,-.718),at(a,.515,-1.405),.026,iron,mat.steel);
      for(let j=1;j<rib.length;j++){
        roundBeam(at(a,...rib[j-1]),at(a,...rib[j]),.014,brass,mat.gilt);
      }
      put('bead',...at(a,.707,-.749),.082,.088,.092,gold,mat.gilt,a);
      // A boss holds both strands of the pierced trellis at their crossing.
      put('shield',...at(a,.556,-1.105),.232,.335,.106,brass,mat.gilt,a);
      put('bead',...at(a,.603,-1.105),.095,.128,.043,patina,mat.china,a);
    }
    for(const s of [-1,1]){
      put('ywsArc'+s,head,top-1,z,1,1,1,gold,mat.gilt,phase);
    }

    // Every strip, its raised selvages and its woven bands share stations.
    // Batch the disconnected surfaces by thread, preserving their reverse.
    const cloth=new Map();
    function sew(color,cols,rows,point,kind=mat.felt){
      const label=(lit?'ywsSun':'ywsShade')+kind+'_'+color.toString(16);
      if(!cloth.has(label))cloth.set(label,{xyz:[],uv:[],faces:[],color,kind});
      const {xyz,uv,faces}=cloth.get(label);
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const [X,Y,Z]=point(i/cols,j/rows),k=xyz.length/3;
        xyz.push(X-head,Y-top,Z-z);
        uv.push(i/cols,j/rows);
        if(i&&j){
          const a=k-cols-2;
          faces.push(a,k-1,k,a,k,a+1);
        }
      }
    }
    // A shadow lining behind the pierced collar stops short of the spokes.
    sew(lit?0x73432a:0x49271a,32,1,(u,t)=>at(u*turn,.475,-.845-.56*t));
    const edging=[[1,0],[1.028,.009],[1.052,-.004],[1.011,-.014]];
    // Piece the embroidery into the fabric. The two rows of raised wire
    // replace the ground weave instead of floating just above a curved face.
    function lozenge(face,color,cols,end,center,spread,width,rows){
      const rim=u=>spread*(.1+.9*(lit?1-abs(u):cos(u*PI/2)**2));
      const warp=(u,t,h)=>face(2*u-1,t,h);
      sew(color,cols,rows[0],(u,t)=>warp(u,(center-rim(2*u-1)-width)*t));
      for(const s of [-1,1]){
        sew(gold,cols,2,(u,t)=>warp(u,center+s*rim(2*u-1)+width*(t-(s<0?1:0)),.008*sin(PI*t)),mat.gilt);
      }
      sew(silk[2],cols,rows[1],(u,t)=>warp(u,center+(2*t-1)*rim(2*u-1)));
      sew(color,cols,rows[2],(u,t)=>warp(u,end*t+(1-t)*(center+rim(2*u-1)+width)));
    }
    function silkStrip(face,color,cols,rows){
      // The embroidery is symmetric. Save its edge heights once and carry
      // them through the folded allowance on both sides, including the hem.
      const edge=new Map();
      function woven(u,t,h=0){
        if(u===1)edge.set(t,h);
        return face(u,t,h);
      }
      lozenge(woven,color,cols,.931,.376,.089,.009,rows);
      sew(gold,cols,2,(u,t)=>woven(2*u-1,[.931,.941,.953][Math.round(2*t)],.007*sin(PI*t)),mat.gilt);
      sew(color,cols,1,(u,t)=>woven(2*u-1,.953+.047*t));
      const stations=[...edge].sort((a,b)=>a[0]-b[0]);
      for(const s of [-1,1]){
        sew(gold,3,stations.length-1,(u,t)=>{
          const [f,h]=edging[Math.round(3*(s===1?u:1-u))];
          const [fall,lift]=stations[Math.round(t*(stations.length-1))];
          return face(f*s,fall,h+lift);
        },mat.gilt);
      }
    }

    // Six gores taper below the rail. The common wind displaces the
    // bundle, with separate creases and unequal, weighted ends.
    const hems=lit?[5.08,4.92,5.17,4.79,4.691,5.194]:[4.957,5.13,4.88,4.739,5.152,5.211];
    for(let i=0;i<6;i++){
      const a=i*turn/6+phase,b=1.96*i+(lit?.65:2.23);
      const length=top-1.397-hems[i];
      function gore(u,t,relief=0){
        const fall=min(1,t*3.5),loose=sin(PI*t);
        const fold=sin(5.43*u+.66*sin(7*t+b)+b)+.42*cos(9.71*u-4*t+b);
        const r=.488-.093*fall+.034*fall*fold+.019*loose*cos(b+6*t)+relief;
        const twist=.262*t+.117*sin(5*t)*loose+.052*t*sin(6*t+b);
        const angle=a+twist+u*(.452-.039*fall+.033*t*cos(b+7*t));
        const cut=t**5*(.084*u*u+.058*u*cos(b)+.019*fold);
        const p=at(angle,r,-1.397-length*t+cut);
        p[0]-=.21*t+.097*loose*sin(4*t+phase);
        p[2]+=.11*t*t-.046*loose;
        return p;
      }
      silkStrip(gore,silk[i],12,[5,3,8]);
      put('ywsWeight',...gore(0,1),1,1,1,brass,mat.gilt);

      // A separate short lappet folds back at the lower point. Its two
      // lines of gold meet in a chevron beneath the bronze collar.
      const petal=(u,t,h=0)=>{
        const r=.546+.072*t+.029*t*cos(5.8*u+b)+h;
        const drop=.742-.252*u*u+.064*sin(b);
        return at(a+u*(.491-.088*t*t)+.049*t,r,-1.399-drop*t);
      };
      lozenge(petal,i%2?silk[3]:silk[0],10,.85,.412,.245,.042,[2,1,2]);
      put('shield',...petal(0,.412),.074,.167,.05,gold,mat.gilt,a);
      sew(gold,10,2,(u,t)=>petal(2*u-1,.85+.055*t,.01*sin(t*PI)),mat.gilt);
      sew(silk[4],10,1,(u,t)=>petal(2*u-1,.905+.095*t));
      sew(brass,10,2,(u,t)=>petal(2*u-1,1-.022*t,-.017*t),mat.gilt);
    }
    for(const s of [-1,1]){
      const a=phase+s*PI/2,length=s<0?1.661:1.817;
      const tie=(u,t,h=0)=>{
        const twist=.415*sin(4*t+phase)+.367*t;
        const r=.706+.024*sin(t*6)+.051*t+.052*u*sin(twist)+h;
        const p=at(a+.076*u*cos(twist)+.056*sin(t*5),r,-.763-length*t);
        p[0]-=.087*t*t;
        p[2]+=.097*t;
        return p;
      };
      silkStrip(tie,silk[1],3,[2,1,4]);
      const foot=tie(0,1);
      put('bead',...foot,.083,.115,.083,gold,mat.gilt);
      tassel(foot[0],foot[1]-.039,foot[2],.109,.341,silk[4],a);
    }
    for(const [name,{xyz,uv,faces,color,kind}] of cloth){
      geo[name]=surfaceGeometry(xyz,uv,faces);
      sheets.add(name);
      put(name,head,top,z,1,1,1,color,kind);
    }
  }
  standard(12.61,-16.625,7.37,.273,false);
  standard(13.945,-13.603,7.138,.178,true);
}
