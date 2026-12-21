// Floor height in this file is the wooden floor of the reading room.
// The raised work platform occupies the back third of the room.
function xuanduStudy(a){
  const {put,box,mat,roundBeam,sides,post,line}=a;
  const {sin,cos,PI}=Math,p=xuanduPaint,h=xuanduPlan.home,b=xuanduPlan.study;
  const {edge:E,dais:H,column:C}=b;
  const rail=(x,y,z,w,t,d,c=p.wood,k=mat.oak)=>put('rail',x,y,z,w,t,d,c,k);
  const plank=[0x704f3c,0x644736,0x6c4d3a,0x715443,0x634637,0x634733];
  box(-.069,H/2-.046,(E+h.back)/2,8.331,H-.083,E-h.back,0x462d23,mat.inkwood);
  for(let i=0;i<30;i++){
    rail(-4.223+(i+.5)*.278,H-.047,(E+h.back)/2,.275,.094,E-h.back,plank[i%6]);
  }
  for(const [y,t,d,k,c]of [[.356,.068,.161,mat.oak,p.teak],[.319,.018,.173,mat.bronze,p.brass],
      [.23,.146,.117,mat.oak,p.wood],[.125,.089,.139,mat.inkwood,p.soot],[.047,.069,.172,mat.oak,p.teak]])
    rail(-.078,y,E,8.339,t,d,c,k);
  for(let j=-6;j<=6;j++)put('plate',.59*j,.233,E+.066,.104,.104,.029,p.iron,mat.bronze,0,PI/4);
  for(const s of sides){
    for(const z of [-1.784,-5.479]){
      post(s*C,H,z,3.313,.161);
      for(const [dy,w,t] of [[3.273,.49,.47],[3.453,.684,.378],[3.573,.28,1.036]]){
        rail(s*C,dy,z,w,.152,t,p.teak);
        rail(s*C,dy+.086,z,w+.033,.023,t+.047,p.brass,mat.bronze);
      }
    }
    rail(s*C,3.785,-3.824,.241,.264,4.87);
    for(const off of [0,.183])rail(0,3.528+off,s>0?-5.479:-1.784,5.77,.156,.218,off?p.teak:p.wood);
    for(let j=0;j<2;j++){
      const u=(1.724-j*.843)*s;
      rail(u,3.289,-1.731,.102,.788,.11,p.wood);
      rail(u,3.329,-1.665,.078,.297,.029,p.pale,mat.rice);
      rail(u,2.912,-1.73,.145,.057,.155,p.brass,mat.bronze);
    }
  }
  // A short stair at the west end leaves the panelled front unobstructed.
  for(let j=0;j<3;j++){
    const y=H*(j+1)/3;
    rail(-3.11,y/2,E+.928-j*.35,1.174,y,.353,plank[j]);
    rail(-3.11,y-.039,E+1.096-j*.35,1.181,.05,.067,p.teak);
  }
  // The woven patch sits just above the floor. Use a curved outline for the
  // two contrasting inserts, rather than printing a symbol onto the wood.
  const cx=-.17,cz=.691;
  put('drum',cx,.009,cz,3.64,.018,3.64,0x84694b,mat.matting);
  put('drum',cx,.023,cz,3.124,.013,3.124,0xb19870,mat.matting);
  for(const s of sides){
    const shape=new a.T.Shape();
    shape.moveTo(0,0);
    shape.bezierCurveTo(.82,.64,.439,1.46,0,1.456);
    shape.absarc(0,0,1.456,PI/2,3*PI/2,false);
    shape.bezierCurveTo(-.527,-1.45,-.819,-.621,0,0);
    if(!a.geo.xtMat)a.geo.xtMat=new a.T.ShapeGeometry(shape,28);
    put('xtMat',cx,.031,cz,1,1,1,s<0?0x2a6659:0x785135,mat.matting,s<0?0:PI,0,-PI/2);
    put('drum',cx,.032,cz+s*.819,.259,.006,.259,s<0?0x916b45:0x789382,mat.matting);
  }
  for(const r of [1.818,1.699,1.568,1.496]){
    put('fine',cx,.021,cz,r*2,r*2,1.948,0xa78d5b,mat.cotton,0,0,PI/2);
  }
  // The shallow altar below the moon window and its two sides are separate
  // from the scholar's work table at the far end of the same room.
  rail(-.018,.335,2.947,1.807,.582,.47,0x57392d);
  for(const [y,w,d]of [[.065,1.871,.535],[.183,1.763,.51],[.452,1.91,.533],[.588,1.977,.589],[.764,2.208,.641]])
    rail(0,y,2.937,w,.069,d,p.teak);
  rail(0,.677,2.939,1.929,.137,.551,p.soot,mat.inkwood);
  for(const z of [2.628,3.244])rail(0,.774,z,2.207,.018,.029,p.brass,mat.gilt);
  xuanduWindowVase(a);
}

function xuanduWindowVase(a){
  const {put,mat,turned,roundBeam,sides,line}=a,p=xuanduPaint;
  const {roll}=xuanduStationery(a);
  const {sin,cos,PI}=Math;
  turned('xtQuiver',[[.001,0],[.139,.005],[.16,.041],[.158,.099],[.216,.298],
    [.226,.452],[.219,.546],[.176,.614],[.146,.647],[.161,.673],[.187,.688],
    [.184,.715],[.149,.725],[.142,.683],[.14,.65],[.167,.562],[.122,.181],[.001,.139]],42);
  const quiver=(x,y,z,s,c)=>{
    put('xtQuiver',x,y,z,s,s,s,c,mat.china);
    for(const [d,r] of [[.056,.16],[.493,.224],[.528,.221],[.65,.151],[.69,.186]]){
      put('ring',x,y+d*s,z,r*s*2,r*s*2,.71*s,p.brass,mat.bronze,0,0,PI/2);
    }
  };
  quiver(1.612,.004,2.638,1.088,0x789192);
  for(let j=0;j<5;j++){
    const theta=j*2.399,x=1.603+.084*cos(theta),z=2.688+.084*sin(theta);
    roll([x,.452,z],[x+.1*cos(theta),.986+.201*sin(j+.23)**2,z+.091*sin(theta)],
      .044,j%2?p.pale:0xe6d5ab);
  }
  const x=-1.512,z=2.67;
  for(const s of sides)for(const j of sides){
    roundBeam([x+s*.167,.014,z+j*.157],[x+s*.122,1.126,z+j*.121],.035,p.wood,mat.oak,'pole');
  }
  for(const y of [.089,.309,1.004,1.118]){
    put('plate',x,y,z,.463,.051,.457,p.wood,mat.oak);
    put('plate',x,y+.031,z,.468,.014,.459,p.brass,mat.bronze);
  }
  quiver(x,1.156,z,.449,0x90a897);
  for(let k=0;k<4;k++){
    const a=k*PI/2-.731;
    const path=t=>[x+(t*t*.317+.04*sin(t*7))*cos(a),1.421+t*(.405+.069*k),z+.24*t*sin(a)];
    line(path,8,t=>.015-.011*t,0x523b2d,mat.inkwood);
    for(let j=1;j<7;j++){
      const pt=path(.32+.105*j);
      const turn=a+(j%2?1:-1);
      put('bead',pt[0]+.039*cos(turn),pt[1],pt[2]-.039*sin(turn),.11,.021,.049,0x4e7361,mat.reedLeaf,turn,.293);
      if(j>4)put('bead',...pt,.054,.052,.049,0xdfc6ac,mat.blossom);
    }
  }
  quiver(.591,.798,2.867,.36,0x86a9a2);
  put('pole',.812,.923,2.836,.047,.268,.047,p.wood,mat.oak);
  put('pole',.812,.814,2.836,.244,.034,.206,p.iron,mat.bronze);
  put('cap',.812,1.173,2.836,.193,.246,.193,0xffdeac,mat.glass);
  for(const y of [1.05,1.293])put('pole',.812,y,2.836,.211,.017,.211,p.iron,mat.bronze);
}
