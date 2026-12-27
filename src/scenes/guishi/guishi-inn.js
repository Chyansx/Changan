// The long frontage steps back twice. All dimensions below are in the inn's
// survey frame, including the hanging gallery and the three roof outlines.
function guishiInn(work){
  const {T,geo,mat:m,sides,turned,surfaceGeometry}=work;
  const {sin,cos,PI,max,min,hypot,ceil}=Math;
  const {x,z,yaw,w,d,deck}=guishiPlan.inn,p=guishiPaint;
  const {at,lay}=courtBay(work,x,z,yaw);
  const local=xuanduLocalKit(work,at,yaw);
  const {beam,roundBeam}=local;
  function profile(name,points,n){
    turned(name,points,n);
    geo[name].normalizeNormals();
  }
  const L=-w/2,R=w/2,B=-d/2,F=d/2;
  const west=-2.72,east=1.98,front=3.36,wing=.34;
  const first=5.56,second=8.32,loft=11.04;
  const bays=[west,-1.34,.60,east],porch=4.62;
  const ink=0x594036,oak=0x77513c,worn=0xa77b54,iron=0x685448;
  const copper=0xaa7144,umber=0x684338,blue=0x42545a;
  const rail=(...v)=>lay('rail',...v),stile=(...v)=>lay('stile',...v);
  const block=(...v)=>lay('box',...v);
  const tack=(u,y,v,r,c=p.brass)=>lay('pin',u,y,v,r,.035,r,c,m.bronze,0,PI/2);
  function along(u,v,a=0){
    const [X,,Z]=at(u,0,v);
    return courtBay(work,X,Z,yaw+a).lay;
  }

  // Low stone shoes, enclosed ferrules and projecting ends of the ties.
  profile('gsInnShoe',[[.139,0],[.203,.006],[.212,.033],[.208,.073],[.182,.087],
    [.163,.123],[.175,.141],[.171,.166],[.147,.182],[.115,.183]],16);
  profile('gsInnSocket',[[.117,0],[.147,.014],[.147,.042],[.132,.051],
    [.13,.169],[.14,.186],[.14,.2],[.114,.204]],14);
  function post(u,v,a,b,r=.124,stilt=false){
    const s=r/.12;
    lay('pole',u,(a+b)/2,v,r*2,b-a,r*2,stilt?p.wood:oak,m.oak);
    if(a===deck||stilt)lay('gsInnShoe',u,a,v,s,s,s,p.stone,m.ashlar);
    const socket=a+(a===deck||stilt ? .17:.003)*s;
    lay('gsInnSocket',u,socket,v,s,s,s,iron,m.bronze);
    for(const dy of [socket+.061*s,socket+.151*s,b-.159*s])
      lay('pole',u,dy,v,.272*s,.026*s,.272*s,copper,m.bronze);
    lay('plate',u,b-.088,v,r*2.85,.158,r*2.86,ink,m.inkwood);
    if(a===deck){
      for(let j=0;j<8;j++){
        const t=PI*j/4;
        local.put('pin',u+sin(t)*.132*s,socket+.11*s,v+cos(t)*.132*s,
          .033,.021,.033,p.brass,m.bronze,t,0,PI/2);
      }
    }
  }
  function corbel(u,v,y,s){
    for(let i=0;i<2;i++){
      const sh=.136*i*s,offset=.17*i*s;
      lay('plate',u,y+sh,v+offset,.306*s,.12*s,.311*s,ink,m.inkwood);
      rail(u,y+sh+.068*s,v+offset,(.77+i*.38)*s,.115*s,.18*s,
        i?p.teak:umber,m.oak);
      for(const sign of sides){
        const t=u+sign*(.278+.18*i)*s;
        block(t,y+sh+.115*s,v+offset+.068*s,.131*s,.139*s,.38*s,oak,m.oak);
        lay('plate',t,y+sh+.114*s,v+offset+.257*s,.143*s,.116*s,.036*s,iron,m.bronze);
        tack(t,y+sh+.114*s,v+offset+.278*s,.037*s);
      }
    }
    beam(u,y-.43*s,v,u,y+.25*s,v+.58*s,.112*s,p.teak,m.oak);
  }

  // The rear arrises miss the rectangular landing. Two short trestles
  // carry the rear sill to the lower walk, independent of the front steps.
  for(const [u,t] of [[L,1],[R,-1]]){
    post(u,B,0,deck,.155,true);
    rail(u+t*.82,deck-.159,B,2.1,.312,.31,ink,m.inkwood);
    block(u,deck-.135,B+.71,.304,.261,1.93,oak,m.oak);
    beam(u,.54,B,u+t*.97,deck-.173,B,.141,p.teak,m.oak);
    beam(u,.69,B,u,deck-.173,B+1.23,.155,p.wood,m.oak);
    post(u,B,deck,first-.12,.139);
  }

  // A recessed room behind each lattice permits real parallax through
  // the openings. Paper, back wall and shelving sit at separate depths.
  function screen(face,mid,y,width,height,leaves,open,lit){
    const part=width/leaves;
    const atFace=(shape,t,b,v,a,h,d,c,k)=>face(shape,mid+t,y+b,v,a,h,d,c,k);
    atFace('rail',0,.045,.02,width+.076,.101,.21,p.teak,m.oak);
    atFace('rail',0,height-.051,0,width+.046,.113,.156,ink,m.inkwood);
    for(let i=0;i<leaves;i++){
      const t=(i+.5)*part-width/2,shut=!open||i===0||i===leaves-1;
      const low=.245*height,high=height-.123,span=high-low;
      if(shut){
        const paper=lit&&i%3!==0;
        atFace('box',t,(high+low)*.5,-.032,part-.021,span+.007,.023,
          paper?0xb98455:open?0x725440:0x83664e,paper?m.window:m.rice);
      }
      atFace('box',t,.5*low,0,part-.031,low,.062,umber,m.ironwood);
      atFace('plate',t,.51*low,.036,part-.141,low-.159,.029,oak,m.oak);
      atFace('rail',t,low,.022,part-.01,.071,.089,p.teak,m.oak);
      for(const sign of sides){
        atFace('stile',t+sign*(part*.5-.021),height*.5,.014,.038,height-.083,
          .078,oak,m.oak);
        atFace('box',t+sign*part*.312,(high+low)*.5,.008,.021,span,.034,
          p.teak,m.oak);
      }
      const rows=leaves===3?4:3;
      for(let j=1;j<=rows;j++){
        const f=j/(rows+1);
        atFace('box',t,low+f*span,.021,part-.06,.026,.031,j===rows?worn:p.teak,m.oak);
      }
      if(shut){
        atFace('box',t,(high+low)*.5,-.011,.023,span,.029,oak,m.oak);
        for(const f of [.11,.89])
          atFace('box',t,low+f*span,.017,part-.06,.021,.025,oak,m.oak);
      }
    }
    if(!open)return;
    atFace('box',0,height*.5,-1.07,width,height,.105,0x44332d,m.inkwood);
    for(const sign of sides)
      atFace('box',sign*(width*.5-.043),height*.5,-.54,.08,height,1.056,ink,m.inkwood);
    for(const f of [0,.45,.77,1])
      atFace('box',0,f*height,-.773,width-.096,.057,.562,p.teak,m.oak);
    for(let j=0;j<5;j++)
      atFace('box',(j-2)*width*.177,.52*height,-.851,.053,height*.93,.091,p.wood,m.oak);
  }

  // Hinged plank leaves with a worn rebate, straps and a ring pull.
  geo.gsInnPull=new T.TorusGeometry(.081,.012,8,24);
  function entrance(){
    const mid=(bays[1]+bays[2])/2,v=front;
    rail(mid,deck+.077,v,1.849,.152,.306,p.teak,m.oak);
    rail(mid,deck+.158,v+.056,1.784,.026,.194,worn,m.oak);
    rail(mid,5.309,v,2.012,.144,.247,oak,m.ironwood);
    for(const s of sides){
      const u=mid+s*.411,hinge=mid+s*.809,lock=mid+s*.127;
      stile(hinge+s*.049,3.713,v,.111,3.113,.212,ink,m.inkwood);
      block(u,3.716,v-.076,.819,3.101,.049,ink,m.inkwood);
      for(let j=-2;j<=2;j++)
        stile(u+.161*j,3.711,v-.006,.159,3.089,.107,
          [p.wood,oak,0x76513f,p.wood,umber][j+2],m.ironwood);
      for(const y of [2.361,3.423,4.963]){
        rail(u,y,v+.063,.812,.126,.069,oak,m.oak);
        lay('plate',hinge-s*.172,y,v+.106,.348,.09,.033,iron,m.iron);
        lay('pole',hinge,y,v+.108,.069,.197,.069,copper,m.bronze);
        for(const t of [.079,.267,.606])tack(hinge-s*t,y,v+(t>.4 ? .108:.127),.039);
      }
      for(const y of [2.254,5.167])
        rail(u,y,v+.05,.816,.039,.037,worn,m.oak);
      lay('plate',lock,3.762,v+.066,.181,.329,.046,iron,m.bronze);
      lay('plate',lock,3.802,v+.092,.158,.158,.024,copper,m.copper,PI/4);
      lay('pin',lock,3.802,v+.117,.115,.052,.115,p.brass,m.bronze,0,PI/2);
      lay('bead',lock,3.791,v+.151,.068,.071,.098,p.brass,m.bronze);
      lay('gsInnPull',lock,3.72,v+.172,1,1,1,p.brass,m.bronze,0,-.076);
      for(const t of sides)tack(lock,3.762+.135*t,v+.092,.025);
    }
    stile(mid-.018,3.712,v+.085,.054,3.11,.07,p.teak,m.oak);
  }
  entrance();

  function facade(u,v,a,divisions,base,top,level){
    const face=along(u,v,a),span=divisions.at(-1)-divisions[0];
    const mid=(divisions[0]+divisions.at(-1))/2,H=top-base;
    face('rail',mid,top-.123,0,span+.052,.244,.203,ink,m.inkwood);
    face('rail',mid,top-.239,.073,span,.039,.094,p.teak,m.oak);
    for(let j=0;j<divisions.length;j++){
      const q=divisions[j];
      face('stile',q,base+H*.5,0,.172,H,.186,oak,m.oak);
      if(!j)continue;
      if(level===0&&j===2)continue;
      const width=q-divisions[j-1]-.168,centre=q-.5*(width+.168);
      const sill=level===0 ? .801:level===1 ? .455:.343;
      const count=ceil(width/.244);
      for(let k=0;k<count;k++){
        const a=centre+width*((k+.5)/count-.5);
        face('box',a,base+sill*.5,-.009,width/count-.004,sill,.116,k%3?oak:umber,m.oak);
      }
      face('rail',centre,base+.093,.04,width,.158,.145,p.wood,m.inkwood);
      const panes=width>1.59?4:3;
      screen(face,centre,base+sill,width,H-sill-.228,panes,
        level>=2||level===1&&j%2===0,level===1&&j%2===1);
    }
  }

  function wall(u,v,a,len,base,top,n){
    const face=along(u,v,a),H=top-base,bay=len/n;
    face('box',len*.5,(top+base)*.5,-.076,len,H,.126,0x806454,m.plaster);
    for(let i=0;i<n;i++){
      const b=bay*(.5+i);
      face('stile',i*bay,base+H*.5,.014,.134,H,.164,p.wood,m.oak);
      for(const h of [.144,.39,H-.235,H-.076])
        face('rail',b,base+h,.031,bay-.044,.115,.104,oak,m.oak);
      if(H<2.1)continue;
      face('plate',b,base+H*.593,.017,bay*.684,H*.377,.076,ink,m.inkwood);
      for(let j=-2;j<=2;j++)
        face('box',b+j*bay*.112,base+H*.593,.065,.044,H*.387,.052,p.teak,m.oak);
      for(const f of [.402,.788])
        face('rail',b,base+H*f,.061,bay*.723,.073,.105,oak,m.oak);
    }
  }
  const tower=.56,towerTop=14.32;
  for(const [i,base,top] of [[0,deck,first-.12],[1,first,second-.116],[2,second,10.94]]){
    facade(0,front,0,bays,base,top,i);
    facade(0,wing,0,[L,west],base,top,i||-1);
    facade(west,wing,-PI/2,[0,(front-wing)*.5,front-wing],base,top,i||-1);
    facade(0,F,0,[east,3.28,R],base,top,i||-1);
    wall(R,B,PI,w,base,top,5);
    wall(L,B,-PI/2,wing-B,base,top,3);
    wall(R,F,PI/2,F-B,base,top,4);
    block(east,(top+base)*.5,(front+F)*.5,.153,top-base,F-front,oak,m.oak);
    if(i===2){
      for(const [a,b,v] of [[L,west,wing],[west,tower,front]])
        block((a+b)*.5,10.966,(B+v)*.5,b-a,.214,v-B,ink,m.inkwood);
      break;
    }
    const floor=top+(i ? .116:.12);
    for(const [a,b,v] of [[L,west,wing],[west,east,front],[east,R,F]]){
      block((a+b)*.5,floor-.087,(v+B)*.5,b-a,.174,v-B,ink,m.inkwood);
      rail((a+b)*.5,floor-.183,B-.028,b-a,.292,.283,oak,m.oak);
    }
  }
  // An attic set back from the rail. The main hip enters its west wall.
  block((tower+R)*.5,loft-.113,0,R-tower,.226,d,p.wood,m.oak);
  block((tower+R)*.5,towerTop,0,R-tower,.211,d,p.wood,m.oak);
  facade(0,F,0,[tower,1.81,3.3,R],loft,towerTop,3);
  wall(tower,B,-PI/2,d,loft,towerTop,4);
  wall(R,F,PI/2,d,loft,towerTop,4);
  wall(R,B,PI,R-tower,loft,towerTop,3);

  function gallery(a,b,y,back,out,n){
    const span=b-a,depth=out-back,mid=(a+b)/2,rows=ceil(depth/.236);
    for(let j=0;j<rows;j++)
      rail(mid,y-.061,back+(j+.5)*depth/rows,span,.122,depth/rows-.004,
        j%3?p.teak:oak,m.oak);
    for(let j=0;j<=n;j++){
      const u=a+.112+(span-.224)*j/n;
      block(u,y-.199,(out+back)*.5,.155,.191,depth+.357,ink,m.inkwood);
      lay('plate',u,y-.18,out+.172,.162,.179,.046,iron,m.bronze);
      tack(u,y-.193,out+.196,.057);
    }
    rail(mid,y-.311,out-.13,span+.115,.228,.226,umber,m.ironwood);
    rail(mid,y-.222,out-.018,span+.155,.056,.065,worn,m.oak);
    rail(mid,y-.416,out-.104,span+.062,.076,.212,p.teak,m.oak);
    rail(mid,y-.314,back+.185,span,.214,.203,p.wood,m.oak);
  }
  function guard(u,v,angle,len,y,n,omitFirst=false){
    const face=along(u,v,angle),bay=len/n;
    for(const [dy,h,depth,tint] of [[.113,.104,.123,oak],[.353,.051,.07,p.teak],
      [.586,.091,.114,oak],[.636,.024,.094,worn]])
      face('rail',len*.5,y+dy,0,len-.037,h,depth,tint,m.oak);
    for(let i=0;i<=n;i++){
      const t=bay*i;
      if(i||!omitFirst){
        face('stile',t,y+.333,0,.112,.698,.123,p.teak,m.oak);
        face('plate',t,y+.118,0,.146,.13,.154,ink,m.ironwood);
        face('plate',t,y+.628,0,.151,.093,.162,iron,m.bronze);
        face('cap',t,y+.703,0,.133,.067,.133,worn,m.oak);
        face('pin',t,y+.63,.084,.035,.019,.035,p.brass,m.bronze,0,PI/2);
      }
      if(i===n)continue;
      for(const j of [1,2,3]){
        const a=t+j*bay*.25;
        face('box',a,y+.343,0,.036,.424,.044,oak,m.oak);
        if(j===2)face('plate',a,y+.35,.011,.094,.094,.058,copper,m.bronze,PI/4);
      }
    }
  }
  // Two cantilevered galleries. The upper one projects by another beam
  // on the west, over the side lane. Rails turn the corner on each end.
  for(const [y,left,right,out] of [[first,-2.81,2.104,4.994],[second,-3.493,2.024,5.037]]){
    gallery(left,right,y,front,out,8);
    guard(left+.073,out-.081,0,right-left-.146,y,5);
    guard(left+.073,out-.081,PI/2,out-front-.14,y,2,true);
    guard(right-.073,out-.081,PI/2,out-F-.135,y,2,true);
    gallery(right,R+.16,y,F,4.35,4);
    guard(right+.091,4.27,0,R-right-.003,y,3);
    guard(R+.088,4.27,PI/2,4.23-F,y,1,true);
    for(const u of bays){
      post(u,porch,y===first?deck:first,y-.308,y===first ? .137:.108);
      corbel(u,porch,y-.568,.874);
      beam(u,y-1.159,porch,u,y-.241,front+.075,.129,p.teak,m.oak);
    }
    post(R-.114,4.124,y===first?deck:first,y-.211,.129);
    corbel(R-.114,4.124,y-.506,.779);
  }
  for(const u of [-3.23,-1.34,.60,1.927]){
    post(u,4.595,second,10.286,.102);
    corbel(u,4.595,10.016,.982);
  }
  for(const v of [3.51,4.568]){
    rail(-.755,10.328,v,5.727,.211,.242,p.wood,m.oak);
    beam(west,7.173,v,-3.387,8.086,v,.134,p.teak,m.oak);
  }
  rail(-.37,5.036,4.504,3.749,.083,.231,ink,m.inkwood);
  gallery(L-.421,west,first,wing,1.311,4);
  guard(L-.342,1.216,0,west-L+.287,first,2);
  guard(L-.342,1.216,PI/2,1.153,first,1,true);
  for(const u of [L,-3.243]){
    post(u,1.031,deck,first-.25,.118);
    post(u,1.031,first,8.493,.114);
    beam(u,8.45,1.03,u,8.775,.317,.135,oak,m.oak);
  }
  rail((L+west)/2,8.49,.977,west-L+.522,.198,.225,p.wood,m.oak);
  for(const v of [-3.047,-1.776,-.212]){
    post(L-.26,v,deck,8.48,.117);
    beam(L-.26,7.384,v,-5.912,8.666,v,.142,oak,m.oak);
    block(-5.257,8.64,v,1.699,.192,.208,ink,m.oak);
  }

  // Curled inwards at the heel, the two wings are clamped to the same hip.
  // The smaller sets share the casting and follow the pitch of the ridge.
  const casting=courtCasting(work,'gsInnWing');
  casting.leaf([[.332,.023,-.209,.151,.093],[.065,.145,-.038,.169,.145],
    [-.124,.303,.096,.144,.082],[-.208,.618,.181,.074,.053],
    [-.177,.867,.223,.061,.041],[-.274,1.044,.263,.009,.011]],
    blue,m.verdigris,[[.4,.015,copper,m.bronze]],3);
  for(let i=0;i<3;i++){
    const t=i*.141;
    casting.leaf([[.024+t,.12,-.097,.083,.061],[.082+t,.39-.42*t,.021,.118,.076],
      [.313+t,.584-.36*t,.069,.121,.064],[.451+t,.768-.861*t,.09,.078,.049],
      [.535+t,.898-1.42*t,.107,.008,.01]],
      i===1?iron:blue,i===1?m.bronze:m.verdigris,[[0,.013,p.brass,m.bronze]],3);
  }
  casting.leaf([[-.008,.282,.112,.049,.05],[-.104,.458,.133,.066,.059],
    [-.027,.612,.151,.069,.059],[.185,.674,.187,.041,.046],[.264,.78,.203,.009,.01]],
    iron,m.bronze,[],3);
  geo.gsInnChime=geo.chime.clone();
  geo.gsInnChime.normalizeNormals();
  function bell(u,y,v,size){
    const place=(shape,h,w,b,c,k)=>lay(shape,u,y+h*size,v,w*size,b*size,w*size,c,k);
    place('pin',-.245,.024,.536,iron,m.iron);
    place('gsInnChime',-.098,1,1,iron,m.bronze);
    place('pole',-.727,.248,.041,copper,m.bronze);
    place('pin',-.819,.028,.752,p.brass,m.bronze);
    place('bead',-.866,.146,.133,copper,m.copper);
    place('shield',-1.304,.225,.437,p.green,m.verdigris);
  }
  // Sample the rolled pans, the wood lining and the exposed fascia from
  // one edge. The main corner sweeps back more than two metres in plan.
  function cover(id,left,right,back,out,y,rise,lift,cut,longitudinal){
    const width=right-left,depth=out-back,cu=(left+right)*.5,cv=(out+back)*.5;
    const rx=longitudinal ? .045:width*.226,rz=longitudinal?depth*.311:.045;
    const rim=[[left,out-cut],[right,out],[right,back],[left,back]];
    const crest=[[cu-rx,cv+rz],[cu+rx,cv+rz],[cu+rx,cv-rz],[cu-rx,cv-rz]];
    const key='gsInn'+id,westRoof=id==='West';
    const thick=westRoof ? .166:.216,drop=id==='Main' ? .171:0;
    const tile={a:[],uv:[],i:[]},lining={a:[],uv:[],i:[]},lip={a:[],uv:[],i:[]};
    function grid(mesh,cols,rows,point,reverse=false){
      const {a,uv,i}=mesh;
      for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
        const [u,h,v,s,t]=point(k/cols,j/rows),b=a.length/3;
        a.push(u,h,v);uv.push(s,t);
        if(k&&j){
          const q=b-cols-2;
          if(reverse)i.push(q,b,b-cols-1,q,b-1,b);
          else i.push(q,b-cols-1,b,q,b,b-1);
        }
      }
    }
    for(let j=0;j<4;j++){
      const n=(j+1)%4,[u0,v0]=rim[j],[u1,v1]=rim[n];
      const len=hypot(u1-u0,v1-v0),count=ceil(len/.293);
      const duo=j===0||j===3,steps=duo?6:4,cols=count*steps;
      const sweep=min(2.638,len*.48),rat=PI*.5*j;
      const outer=(s,t)=>{
        let u=u0+(u1-u0)*s,v=v0+(v1-v0)*s;
        if(j===0&&cut)v=out-cut*max(0,1-s*width/2.597)**1.562;
        const flare=max(0,1-min(s,1-s)*len/sweep)**2.41;
        const h=y+lift*flare*(1-t)**2.125+rise*t*(.321+.679*t**1.23)
          -drop*(1-flare)*(1-t)**5;
        const [a,b]=crest[j],[c,d]=crest[n];
        return [u+(a+(c-a)*s-u)*t,h,v+(b+(d-b)*s-v)*t];
      };
      function skin(s,t){
        const [u,h,v]=outer(s,t);
        const rolls=(j%2?(v-v0)/(v1-v0):(u-u0)/(u1-u0))*count;
        const cap=cos(rolls*2*PI);
        const z=.016+.017*cap+.051*max(0,cap)**.78;
        return [u,h+z*(1-.5*t),v,rolls,t*(longitudinal?width:depth)*1.666];
      }
      grid(tile,cols,duo?10:7,skin);
      grid(lining,cols,4,(s,t)=>{
        const [u,h,v]=outer(s,t);
        return [u,h-thick,v,s,t];
      },true);
      grid(lip,cols,3,(s,t)=>{
        const [u,h,v]=outer(s,0),b=t===0?skin(s,0)[1]:h-thick*t;
        const joggle=t===1/3 ? .032:0;
        return [u+sin(rat)*joggle,b,v+cos(rat)*joggle,s*count,t];
      },true);

      // Exposed rafter tails are angled inwards to the wall plate. Small
      // clay disks and the lower drip stop alternate along the full edge.
      for(let i=1;i<count;i++){
        const s=i/count,[a,h,b]=outer(s,0);
        const angle=j===0&&cut?-Math.atan(cut*1.562/2.597*max(0,1-s*width/2.597)**.562):rat;
        const edge=along(a,b,angle);
        edge('pole',0,h-.006,.039,.159,.119,.159,p.tile,m.glaze,0,PI/2);
        if(duo){
          edge('pin',0,h-.006,.105,.087,.014,.087,iron,m.bronze,0,PI/2);
          const [k,l,r]=outer((i-.5)/count,0);
          local.put('shield',k,l-.081,r,.143,.174,.075,blue,m.glaze,angle);
        }
        const [c,f,q]=outer(s,westRoof ? .51:.364);
        beam(a,h-thick-.033,b,c,f-thick-.073,q,.119,p.teak,m.oak);
        if(duo)edge('plate',0,h-thick-.038,.042,.109,.095,.063,umber,m.ironwood);
      }
      for(let k=0;k<16;k++){
        const a=outer(0,k/16),b=outer(0,(k+1)/16);
        a[1]+=.083;b[1]+=.083;
        roundBeam(a,b,.12,blue,m.glaze,'pole');
        if(k<8){
          a[1]+=.113;b[1]+=.113;
          roundBeam(a,b,.026,iron,m.bronze,'pin');
        }
      }
      const [a,h,b]=outer(0,0);
      if(j===0||j===1&&id==='Loft'){
        const scale=westRoof ? .759:id==='Loft' ? .593:1;
        casting.finish(...at(a,h,b),yaw+j*PI/2,scale);
        bell(a+(j ? .1:-.119)*scale,h+.247*scale,b+.088*scale,scale*.584);
        if(j===0)for(const [t,s] of [[.135,.418],[.234,.315]]){
          const [u,v,d]=outer(0,t);
          casting.finish(...at(u,v+.103,d),yaw-.05,s*scale);
        }
      }
    }
    for(const [suffix,mesh,tint,material] of [['Roll',tile,0x535553,m.glaze],
      ['Soffit',lining,ink,m.inkwood],['Fascia',lip,0x684d3f,m.ironwood]]){
      geo[key+suffix]=surfaceGeometry(mesh.a,mesh.uv,mesh.i);
      lay(key+suffix,0,0,0,1,1,1,tint,material);
    }
    const a=longitudinal?PI/2:0,len=2*max(rx,rz);
    const ridge=along(cu,cv,a);
    ridge('rail',0,y+rise-thick*.43,0,len+.244,thick+.132,.307,ink,m.inkwood);
    ridge('pole',0,y+rise+.145,0,.26,len+.509,.26,blue,m.glaze,PI/2);
    for(const s of sides){
      const u=cu+s*len*.5*cos(a),v=cv-s*len*.5*sin(a);
      casting.finish(...at(u,y+rise+.13,v),yaw+a+(s===1?PI:0),westRoof ? .416:.784);
    }
  }
  cover('West',-6.112,-3.951,-4.455,.602,8.734,1.184,.681,0,true);
  cover('Main',-4.935,5.304,-4.656,5.307,10.716,3.027,1.279,2.17,false);
  cover('Loft',-.219,5.557,-4.78,4.976,14.54,2.133,.613,0,true);

  // Paired stepped struts brace the stacked eaves. Each short seat bears
  // on the continuous sloping timber, with a metal strap at either end.
  function rake(u,y,v,U,Y,V,n){
    const len=hypot(U-u,Y-y),roll=Math.atan2(Y-y,U-u);
    const yawOffset=Math.atan2(v-V,U-u),run=hypot(U-u,V-v);
    local.put('rail',(u+U)*.5,(y+Y)*.5,(v+V)*.5,hypot(run,Y-y)+.128,
      .195,.258,ink,m.inkwood,yawOffset,Math.atan2(Y-y,run));
    for(let i=0;i<=n;i++){
      const t=i/n,x=u+(U-u)*t,h=y+(Y-y)*t,z=v+(V-v)*t;
      const end=i===0||i===n;
      rail(x,h+.029,z+.014,len/n*.841,.237,.317,end?p.teak:oak,m.oak,roll*.239);
      if(end||i%3===0){
        lay('plate',x,h,z+.169,.078,.243,.041,iron,m.bronze,roll);
        tack(x,h,z+.196,.033,p.brass);
      }
    }
    block(U,Y-.015,(V+4.496)*.5,.248,.239,V-4.496+.313,p.wood,m.oak);
  }
  rake(-.843,11.346,5.356,.797,7.963,5.199,11);
  rake(1.634,14.921,4.987,.148,10.743,5.241,13);

  // The ribbed paper hangs from turned brass crowns. Its bulge changes at
  // the two reinforced seams and the narrow hoops at the ends close it.
  work.patch('gsInnFold',32,24,(u,t)=>{
    const a=PI*2*u,f=2*t-1;
    const r=(.149+.105*(1-f*f)**.577)*(.993+.017*cos(16*a)+.012*cos(24*PI*t));
    return [-sin(a)*r,t-.5,cos(a)*r,u,t];
  },false);
  profile('gsInnCrown',[[.143,-.052],[.165,-.035],[.169,-.006],[.15,.011],
    [.121,.043],[.115,.067],[.067,.079],[.041,.103],[.012,.108]],16);
  geo.gsInnHook=new T.TorusGeometry(.051,.012,6,16);
  function lantern(u,y,v,h,ceiling,tint){
    const place=(shape,dy,width,height,col,kind)=>lay(shape,u,y+dy*h,v,width*h,height*h,width*h,col,kind);
    const top=y+.654*h;
    roundBeam([u,top,v],[u,ceiling,v],.013,iron,m.cord,'pin');
    place('gsInnFold',0,1,1,tint,y<5||tint===0xa44930?m.glass:m.rice);
    place('gsInnHook',.633,1,1,iron,m.iron);
    for(const s of sides){
      lay('gsInnCrown',u,y+s*.494*h,v,h,h,h,iron,m.bronze,0,s===1?0:PI);
      place('pole',s*.477,.355,.021,copper,m.copper);
      place('pole',s*.541,.253,.023,p.brass,m.bronze);
    }
    place('bead',-.626,.115,.122,copper,m.bronze);
    for(const i of [-1,0,1]){
      const x=u+i*.041*h,a=y-.657*h;
      lay('silkKnot',x,a,v,.102*h,(i ? .201:.253)*h,.093*h,
        i?0xba8455:p.brass,m.stitch,i*.578);
      if(!i)lay('silkThreads',x,a,v,.102*h,.253*h,.093*h,worn,m.stitch);
    }
  }
  const lampRail=5.163;
  rail(-.71,7.991,lampRail,5.531,.119,.133,ink,m.oak);
  for(const [u,y,h,tint] of [[-1.91,6.758,.677,0x923f30],[-.965,6.942,.734,0xa44930],
    [-.283,6.674,.807,0x873828],[1.113,6.062,.853,0x9b442e]]){
    lantern(u,y,lampRail,h,7.991,tint);
    for(let j=0;j<3;j++)
      lay('gsInnHook',u+(j-1)*.025,7.991,lampRail,1.79,1.89,1.81,worn,m.cord,PI/2);
  }
  for(const v of [1.525,2.947]){
    block(-2.885,7.843,v,.745,.083,.086,p.teak,m.oak);
    lantern(-3.166,6.475,v,.613,7.84,0x8e4532);
  }
  for(const u of [bays[1],bays[2]]){
    block(u,4.976,4.267,.091,.112,1.959,oak,m.oak);
    beam(u,4.451,front,u,4.976,4.06,.08,p.teak,m.oak);
    for(let i=0;i<4;i++)lay('gsInnHook',u,4.976,4.994+.027*i,1.371,1.561,1.297,
      worn,m.cord);
    lantern(u,4.614,5.032,.41,4.975,0xa95836);
  }
}
