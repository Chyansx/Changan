// The shade, swivel and silk drops turn independently within one fixed iron yoke.
function chongmingLights(work){
  const {T,geo,mat,put,turned,sides}=work;
  const {cos,sin,PI,abs}=Math;
  const iron=0x202431,bronze=0x554236,brass=0xba884c,gold=0xdfb974;

  // Both pierced frames have a rolled corner and a narrow bevel on each face.
  function openFrame(name,w,h,r,band,depth,bevel){
    function outline(path,inset){
      const a=w/2-r,b=h/2-r;
      for(let i=0;i<4;i++){
        const angle=(i-1)*PI/2;
        path.absarc(i<2?a:-a,i===0||i===3?-b:b,r-inset,angle,angle+PI/2);
      }
      path.closePath();
      return path;
    }
    const border=outline(new T.Shape(),bevel);
    border.holes.push(outline(new T.Path(),band-bevel));
    geo[name]=new T.ExtrudeGeometry(border,{
      depth:depth-2*bevel,curveSegments:3,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1
    }).translate(0,0,bevel-depth/2);
  }
  openFrame('qingLampFrame',1.04,2.44,.084,.049,.084,.008);
  openFrame('qingLampPlaque',.43,.85,.039,.033,.046,.005);
  geo.qingLampEye=new T.TorusGeometry(.5,.083,5,14);

  // The light returns underneath the paper roll, around the smaller bronze foot.
  turned('qingLampPaper',[[.048,-.963],[.288,-.963],[.317,-.951],[.3245,-.911],
    [.3245,.911],[.317,.951],[.288,.963],[.048,.963]],40);
  turned('qingLampCup',[[.042,-.024],[.192,-.024],[.204,.001],[.201,.033],
    [.178,.046],[.157,.074],[.092,.094],[.071,.159],[.047,.168],[.046,.245]],20);
  turned('qingLampLip',[[.196,.002],[.211,.006],[.212,.023],[.197,.03]],20);

  // A pair of scalloped wires follows the whole circumference. The opposing
  // low points are pinned with small lozenges on the front and reverse.
  const curve=Array.from({length:40},(_,i)=>{
    const a=i*PI/20;
    return new T.Vector3(.328*sin(a),.438*abs(sin(a))**.92,.328*cos(a));
  });
  geo.qingLampWire=new T.TubeGeometry(new T.CatmullRomCurve3(curve,true),40,.012,6,true);

  function hang(x,y,z,s,beam,turn,swivel){
    function part(name,v,w,h,d,tint,kind,yaw=0,u=0,f=0,roll=0){
      put(name,x+s*(u*cos(yaw)+f*sin(yaw)),y+s*v,z+s*(f*cos(yaw)-u*sin(yaw)),
        w*s,h*s,d*s,tint,kind,yaw,roll);
    }
    const post=(v,d,h,color,kind=mat.gilt)=>part('pole',v,d,h,d,color,kind);
    const eye=(v,d,h,a)=>part('qingLampEye',v,d,h,d,brass,mat.gilt,a);

    // Recess the anchor into the beam. Only the unadorned shank changes length.
    const ceiling=(beam-y)/s,upper=ceiling+.11/s;
    post((upper+1.348)/2,.037,upper-1.348,iron,mat.steel);
    post(ceiling-.021,.225,.108,bronze,mat.steel);
    part('cap',ceiling-.108,.132,.114,.132,brass,mat.gilt,0,0,0,PI);
    post(1.396,.083,.104,bronze,mat.steel);
    post(1.441,.094,.026,gold);
    eye(1.293,.122,.162,PI/2);

    part('qingLampFrame',0,1,1,1,iron,mat.steel);
    part('qingLampPaper',0,1,1,1,0xffd888,mat.lamp);
    for(const side of sides){
      const roll=side<0?PI:0;
      part('qingLampCup',side*.963,1,1,1,bronze,mat.steel,0,0,0,roll);
      part('qingLampLip',side*.963,1,1,1,brass,mat.gilt,0,0,0,roll);
      // Inset lozenges sit on the shallow shoulder visible from below.
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        put('shield',x+s*.137*sin(a),y+side*s*1.045,z+s*.137*cos(a),
          s*.046,s*.023,s*.086,brass,mat.gilt,a,0,side*.298);
      }
      post(side*1.121,.15,.021,gold);
      post(side*1.203,.126,.062,brass);
      for(const edge of sides){
        part('stile',side*1.043,.056,.142,.091,bronze,mat.steel,0,edge*.495);
        part('plate',side*1.078,.062,.024,.097,brass,mat.gilt,0,edge*.495);
        part('shield',side*1.022,.038,.082,.119,gold,mat.gilt,0,edge*.495);
      }
    }
    for(const [v,a] of [[-.437,turn],[-.814,turn+.093]]){
      part('qingLampWire',v,1,1,1,0x704220,mat.gilt,a);
      for(const face of sides){
        part('shield',v+.007,.064,.115,.043,brass,mat.gilt,a,0,.333*face);
      }
    }
    if(swivel===undefined)return;

    eye(-1.293,.106,.158,swivel+PI/2);
    part('qingLampPlaque',-1.783,1,1,1,0x2d3546,mat.steel,swivel);
    for(const side of sides){
      const rim=-1.783+side*.408;
      part('rail',rim,.078,.044,.058,brass,mat.gilt,swivel);
      for(const edge of sides){
        part('shield',rim-side*.051,.038,.084,.071,brass,mat.gilt,swivel,edge*.198);
      }
    }
    eye(-2.27,.085,.138,swivel+PI/2);
    part('bead',-2.352,.081,.111,.081,0x337882,mat.china);
    post(-2.416,.044,.102,brass);
    post(-2.455,.109,.064,gold);

    // Reuse the kit's split silk hanks with the hall's dark cloth finish.
    for(const hand of sides){
      const h=hand>0?.582:.489;
      const yaw=swivel+hand*.47;
      const u=hand*.023*cos(swivel),f=-hand*.023*sin(swivel);
      for(const name of ['silkKnot','silkThreads']){
        put(name,x+s*u,y-2.446*s,z+s*f,.086*s,h*s,.086*s,hand>0?0x202945:0x2b3552,mat.felt,yaw);
      }
      put('pin',x+s*u,y-s*(2.446+h*.237),z+s*f,.047*s,.023*s,.047*s,brass,mat.gilt);
    }
  }

  hang(-8.572,12.082,53.72,.95,15.864,.75,.18);
  hang(-8.23,13.367,48.1,.947,15.864,.57);
  hang(-7.872,14.004,40.96,1,17.78,.42,.025);
  hang(6.935,12.529,48.6,.908,15.864,-.118,.49);
  for(const side of sides){
    hang(side*8.31,12.346,62.58,.947,15.864,-side*.37,side*.26);
    hang(side*8.31,12.346,71.46,.947,15.864,side*.32,-side*.41);
  }
}
