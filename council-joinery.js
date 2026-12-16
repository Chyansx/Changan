// Timber fittings shared between the dais, clerestory and upper gallery.
// Facings are local +Z. Turn the whole joint, including the recessed keys.
function councilJoinery(work){
  const {put,mat,sides,turned,patch,roundBeam}=work;
  const {gilt,steel,lacquer,china,stoneHall}=mat;
  const {sin,cos,PI}=Math;
  const pine=0x845139,oak=0x633628,ink=0x382322,green=0x47604a;
  const brass=0xb77a3c,honey=0xf0bd6a,iron=0x44322d;
  function piece(x,y,z,a=0,k=1){
    const c=cos(a),s=sin(a);
    const point=(u,v,w)=>[x+k*(c*u+s*w),y+k*v,z+k*(c*w-s*u)];
    const part=(tag,u,v,w,b,h,d,color,m=lacquer,yaw=0,roll=0,pitch=0)=>
      put(tag,...point(u,v,w),b*k,h*k,d*k,color,m,a+yaw,roll,pitch);
    const block=(...args)=>part('box',...args);
    const strip=(...args)=>part('rail',...args);
    const line=(p,q,r,c,m=gilt,tag)=>roundBeam(point(...p),point(...q),k*r,c,m,tag);
    return {point,part,block,strip,line};
  }
  // The tenon and its cheek blocks are visible behind the gilded end
  // grain, including from the stair immediately below a bracket.
  function corbel(x,y,z,a,k=1){
    const {block,part,strip}=piece(x,y,z,a,k);
    part('plate',0,.073,.083,.474,.178,.527,ink);
    block(0,.14,.113,.465,.035,.568,brass,gilt);
    for(let j=0;j<3;j++){
      const h=.22+.221*j,d=.179+.212*j,u=.238+.142*j;
      strip(0,h,d,2*u+.18,.152,.252,j===1?oak:ink);
      block(0,h+.083,d,.22,.155,.631,j===1?green:pine);
      block(0,h+.086,d+.314,.212,.111,.043,brass,gilt);
      block(0,h+.081,d+.338,.116,.077,.016,ink);
      for(const s of sides){
        block(s*u,h+.126,d,.148,.136,.271,oak);
        block(s*u,h+.198,d,.201,.052,.323,j===1?brass:pine,j===1?gilt:lacquer);
      }
    }
    block(0,.866,.422,1.376,.117,1.09,pine);
  }
  turned('chamberLightFoot',[[0,0],[.172,0],[.179,.028],[.136,.084],[.109,.096],
    [.076,.127],[.064,.162],[.058,.351],[.074,.416],[.136,.532],[.134,.546],[0,.546]],12);
  turned('chamberLampCover',[[0,.662],[.241,.673],[.213,.693],[.131,.721],[.085,.766],
    [.044,.816],[.021,.826],[.023,.869],[0,.889]],8);
  turned('chamberLampKey',[[0,0],[.044,.031],[.048,.049],[.044,.075],[.012,.11],
    [.008,.129],[0,.16]],10);
  function lamp(x,y,z,k=1,a=0){
    const {part,block}=piece(x,y,z,a,k);
    part('chamberLightFoot',0,0,0,1,1,1,0x78513b,steel);
    for(const [v,w,h,c,m]of [[.062,.294,.035,brass,gilt],[.163,.146,.056,ink,lacquer],
      [.207,.141,.014,honey,gilt],[.424,.188,.052,brass,gilt],[.518,.356,.049,iron,steel],
      [.547,.308,.023,brass,gilt],[.697,.32,.024,brass,gilt]]){
      part('plate',0,v,0,w,h,w,c,m);
    }
    block(0,.616,0,.222,.144,.222,0xffc676,mat.lamp);
    for(const u of sides)for(const v of sides)block(.122*u,.62,.122*v,.039,.166,.039,ink);
    for(const s of sides){
      block(.114*s,.617,0,.015,.152,.012,iron,steel);
      block(0,.617,.114*s,.012,.152,.015,iron,steel);
      block(.115*s,.614,0,.015,.01,.234,iron,steel);
      block(0,.614,.115*s,.234,.01,.015,iron,steel);
    }
    part('chamberLampCover',0,0,0,1,1,1,0x604234,steel,PI/8);
    part('chamberLampKey',0,.827,0,.872,.952,.872,brass,gilt);
  }
  turned('chamberShoe',[[0,0],[.281,0],[.313,.04],[.32,.143],[.268,.223],
    [.237,.26],[.31,.301],[.318,.332],[.292,.387],[.273,.4],[.25,.437],[0,.437]],24);
  // A small fan of brass goes around the base of a supporting pillar,
  // drawn up to a point instead of painted on the front of the wood.
  patch('chamberFlame',12,10,(u,v)=>{
    const q=(u-.5)*(.803+.817*sin(v*PI))*(1-.996*v**7);
    const r=.237+.023*sin(u*PI)+.012*cos(6*PI*u)*sin(PI*v);
    return [r*sin(q),.49+.51*v,r*cos(q),u,v];
  });
  function column(x,z,bottom,top,k=1){
    const len=top-bottom;
    put('shaft',x,bottom+len*.5,z,.471*k,len,.471*k,oak,lacquer);
    put('chamberShoe',x,bottom-.007,z,k,k,k,0x8f7f68,stoneHall);
    for(const [h,r,t,col,m]of [[.059,.321,.033,brass,gilt],[.43,.259,.106,0x643f2f,steel],
      [.514,.244,.063,brass,gilt],[.561,.251,.015,honey,gilt]]){
      put('pole',x,bottom+h*k,z,2*r*k,t*k,2*r*k,col,m);
    }
    for(const i of [0,1,2,3])put('chamberFlame',x,bottom,z,k,k,k,i%2?brass:0xc78a47,gilt,i*PI/2);
    put('pole',x,top-.281*k,z,.533*k,.192*k,.533*k,0xaa7440,gilt);
    put('plate',x,top-.128*k,z,.664*k,.267*k,.664*k,pine,lacquer);
  }
  turned('chamberFringe',[[.006,.016],[.041,0],[.044,-.044],[.024,-.093],[.062,-.438],
    [.047,-.483],[0,-.47]],12);
  function tassel(x,y,z,len=.373,k=1){
    put('pin',x,y-len*.5,z,.017*k,len+.019,.017*k,brass,gilt);
    put('bead',x,y-len+.046*k,z,.054*k,.083*k,.054*k,honey,gilt);
    put('chamberFringe',x,y-len,z,k,k,k,0xb2732b,mat.felt);
    put('pin',x,y-len-.052*k,z,.081*k,.034*k,.081*k,honey,gilt);
  }
  function rail(x,y,z,length,parts,a=0,k=1){
    const {part,block}=piece(x,y,z,a,k);
    const span=length/k,bay=span/parts;
    for(const [v,h,t,col,m]of [[.043,.114,.187,ink],[.137,.075,.13,pine],[.394,.077,.089,oak],
      [.633,.098,.112,oak],[.703,.058,.152,pine],[.732,.013,.138,brass,gilt]]){
      block(0,v,0,span+.042,h,t,col,m);
    }
    for(let i=0;i<=parts;i++){
      const u=i*bay-span*.5;
      block(u,.366,0,.12,.756,.119,oak);
      part('plate',u,.169,0,.151,.098,.16,ink);
      block(u,.725,0,.164,.117,.162,brass,gilt);
      part('cap',u,.827,0,.128,.117,.128,0xb18448,gilt);
      if(i<parts){
        block(u+bay*.5,.406,0,.068,.474,.074,ink);
        part('plate',u+bay*.5,.397,.049,.148,.148,.044,brass,gilt,0,PI/4);
        part('plate',u+bay*.5,.397,.07,.097,.097,.021,green,china,0,PI/4);
      }
    }
  }
  return {piece,corbel,lamp,column,rail,tassel,pine,oak,ink,green,brass,honey,iron};
}
