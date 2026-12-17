// A little red signal lantern with a pair of bells. The feet sit on the
// left pair of planks, leaving the middle of the highest lift clear.
function yanwuSignal(work){
  const {put,mat,turned,roundBeam,patch,tassel,sides}=work;
  const {PI,cos,sin}=Math;
  const [a,y,z]=yanwuPosts.find(p=>p[3]>2),x=a-.916;
  const brass=0xc48740,gold=0xf6cb78,iron=0x43332a,lacquer=0x9e4229;
  const axial=(shape,h,w,span,c,k)=>put(shape,x,h,z,w,span,w,c,k);
  turned('ywSleeve',[[.114,0],[.158,.02],[.16,.045],[.132,.073],[.114,.105],
    [.109,.159],[.128,.168],[.122,.194],[.064,.202]],20);
  turned('ywPostCup',[[.262,0],[.285,.053],[.267,.098],[.224,.12],[.2,.186],
    [.187,.234],[.209,.271],[.175,.305],[.096,.315]],36);
  for(const d of sides){
    put('plate',x,y+.052,z+d*.347,.747,.134,.618,iron,mat.steel);
    for(const s of sides)put('pin',x+.27*s,y+.124,z+d*.473,.055,.042,.055,gold,mat.gilt);
  }
  axial('plate',y+.145,.721,.079,brass,mat.gilt);
  axial('ywPostCup',y+.174,1,1,brass,mat.gilt);
  axial('shaft',y+2.665,.134,4.522,brass,mat.gilt);
  const feathers=courtCasting(work,'ywFinial');
  feathers.pair([[.043,.493,0,.068,.07],[.274,.864,0,.138,.119],
    [.227,1.121,.064,.159,.133],[.111,1.33,.012,.124,.172],
    [.16,1.725,-.059,.063,.071],[.319,1.921,-.114,.009,.012]],brass,mat.gilt,
    [[-.65,.023,gold],[.381,.024,0x715031]]);
  for(let i=0;i<3;i++){
    const t=i*.18;
    feathers.pair([[.092,.724+t,.139,.043,.053],[.337+t*.505,1.009+t,.206,.091,.092],
      [.412+t*.247,1.279+t,.128,.052,.054],[.393+t*.069,1.438+t,.076,.008,.01]],
      i===1?0x937038:brass,mat.gilt,[[0,.013,gold]]);
  }
  feathers.finish(x,y,z,-.276);
  for(const h of [11.371,12.587,13.417,13.748,14.223,14.943])axial('ywSleeve',h,1,1,brass,mat.gilt);
  axial('ywPostCup',12.601,.819,.76,gold,mat.gilt);
  axial('pole',12.811,.183,.081,iron,mat.steel);
  turned('ywChime',[[.106,.227],[.186,.097],[.195,-.046],[.232,-.146],[.275,-.181],
    [.271,-.223],[.239,-.236],[.195,-.177],[.139,-.043],[.146,.053],[.065,.149]].reverse(),24);
  for(const d of sides){
    roundBeam([x,13.274,z],[x+.907,13.274,z+d*.248],.036,iron,mat.steel);
    roundBeam([x,13.018,z],[x+.516,13.274,z+d*.147],.021,brass,mat.gilt);
    const b=x+(d<0?.816:.617),c=z+d*.21;
    roundBeam([b,13.289,c],[b,12.414,c],.024,iron,mat.steel);
    put('ywChime',b,12.767,c,.927,.975,.927,0x726249,mat.gilt);
    put('pole',b,12.973,c,.222,.091,.222,brass,mat.gilt);
    put('bead',b,12.429,c,.115,.115,.115,gold,mat.gilt);
    put('ring',b,13.114,c,.292,.292,2.1,brass,mat.gilt);
  }
  axial('pole',14.297,.431,1.118,lacquer,mat.lacquer);
  for(let i=0;i<6;i++){
    const ang=i*PI/3;
    const px=x+.203*sin(ang),pz=z+.203*cos(ang);
    put('stile',px,14.289,pz,.044,1.116,.069,iron,mat.lacquer,ang);
    if(i%2===0)tassel(px+.125*sin(ang),14.921,pz+.125*cos(ang),.129,.609,lacquer,ang);
    for(const h of [13.772,14.84]){
      put('rail',x+.198*sin(ang+.524),h,z+.198*cos(ang+.524),
        .256,.095,.15,brass,mat.gilt,ang+.524);
    }
  }
  patch('ywBeaconRoof',8,8,(u,v)=>{
    const tip=u*2-1,w=.469-.405*v,k=tip*w;
    return [k,v*.334+.137*Math.pow(Math.abs(tip),5)*(1-v),w,u,v];
  });
  for(let j=0;j<4;j++)put('ywBeaconRoof',x,14.955,z,1,1,1,0x23504d,mat.glaze,j*PI/2);
  axial('plate',14.887,.825,.141,0x58221b,mat.lacquer);
  axial('pole',15.081,.169,.418,iron,mat.steel);
  axial('ywSleeve',15.274,.811,1.15,brass,mat.gilt);
  axial('orb',15.546,.167,.196,gold,mat.gilt);
  axial('cap',15.676,.063,.135,iron,mat.steel);
}
