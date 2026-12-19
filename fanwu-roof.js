// The soffit stops at the light well. The inner surface, the muntins
// above it and the galleries receive the same occlusion as the drum.
function fanwuRoof(work){
  const {T,geo,mat,put,sides,box,patch,roundBeam}=work;
  const {half,bay,height:H,well:R}=fanwuPlan.hall;
  const {sin,cos,PI,abs,min}=Math;
  const pine=0x244d49,dark=0x382221,red=0x632d23,brass=0xb07e46,iron=0x533e32;
  const band=(...args)=>fanwuBand(work,...args);
  const X=half+.102,Z=bay*3+.081;
  const corners=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]];
  for(let i=0;i<4;i++){
    const key='fwWellBay'+i;
    const [x,z]=corners[i],[a,b]=corners[(i+1)%4];
    patch(key,52,1,(t,v)=>{
      const u=x+t*(a-x),d=z+t*(b-z),k=v||R/Math.hypot(u,d);
      return [k*u,0,k*d,k*u,k*d];
    });
    put(key,0,H,0,1,1,1,dark,mat.blackwood);
  }
  band('fwWellRing',[[R+.054,H-1.406],[R+.337,H-1.405],[R+.396,H-1.243],[R+.728,H-1.068],
    [R+.768,H-.991],[R+.804,H-.463],[R+1.233,H-.334],[R+1.273,H+.174],[R+.029,H+.175]],pine,mat.steel,128);
  band('fwWellReveal',[[R-.086,H-1.338],[R+.06,H-1.388],[R+.148,H+.136],
    [R-.105,H+.132],[R-.192,H+.014],[R-.192,H-.146],[R-.076,H-.239]],0x9eb8ad,mat.frost,128);
  band('fwWellCurb',[[R-.126,H-1.371],[R+.423,H-1.481],[R+.452,H-1.382],
    [R+.176,H-1.289],[R-.122,H-1.269]],0xb29659,mat.gilt,128);
  band('fwSlit',[[R-.251,H+.017],[R+.193,H-.014],[R+.317,H+3.046],
    [R-.289,H+3.045]],0xc1e3e3,mat.sunlight,128);
  band('fwIris',[[6.86,H+1.866],[7.337,H+1.866],[7.389,H+1.994],
    [7.238,H+2.201],[6.922,H+2.189]],0x83b5b9,mat.frost);
  geo.fwDome=new T.SphereGeometry(R+.54,56,16,0,PI*2,0,PI/2);
  geo.fwDome.scale(1,.453,1);work.sheets.add('fwDome');
  put('fwDome',0,H+2.858,0,1,1,1,0xd7f7fb,mat.sunlight);

  for(let i=0;i<48;i++){
    const a=PI*i/24,k=sin(a),j=cos(a);
    const extent=min(half/abs(k),bay*3/abs(j));
    const {lay}=courtBay(work,0,0,a);
    const d=extent-R-.31;
    lay('box',0,H-.327,R+.31+d/2,i%3?.126:.34,i%3?.279:.576,d,i%3?red:pine,mat.lacquer);
    lay('plate',0,H-.664,R+.828,.365,.617,1.175,i%2?iron:red,mat.blackwood);
    lay('plate',0,H-.908,R+.516,.492,.204,.952,brass,mat.gilt);
    lay('stile',0,H+.962,R-.245,.142,3.981,.187,0x94a5a1,mat.frost);
    if(i%2===0){
      lay('rail',0,H+1.813,R-1.334,.086,.165,2.792,0x809799,mat.frost,0,.236);
      for(const s of sides)lay('stile',s*.186,H-.608,R+.802,.038,.728,.631,iron,mat.steel);
    }
    if(i%6===0){
      lay('plate',0,H-.741,R+1.22,.561,.66,2.038,pine,mat.steel);
      lay('plate',0,H-1.116,R+.921,.29,.708,1.884,iron,mat.steel);
      // Closely spaced suspension eyes link the rail to the ceiling.
      for(const s of sides){
        const radius=8.099+s*.151;
        roundBeam([radius*k,10.874,radius*j],[(R+.773)*k,18.619,(R+.773)*j],.048,iron,mat.steel);
      }
      lay('pole',0,11.061,8.085,.417,.411,.417,brass,mat.gilt);
    }
  }
  // Each set of cords extends a little past the bronze tie bar.
  for(const a of [.498,2.109,3.713,5.256]){
    for(const shift of [-1,0,1]){
      const {lay}=courtBay(work,0,0,a+shift*.111);
      lay('plate',0,18.064,9.471,.733,.238,1.321,iron,mat.steel);
      lay('rail',0,17.93,9.155,.667,.066,.143,brass,mat.gilt);
    }
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      const depth=(10.862+i*3.28)*s;
      box(0,H-.711,depth,2*half,.913,.566,red,mat.lacquer);
      box(0,H-1.184,depth,2*half,.081,.599,brass,mat.gilt);
      for(let j=-4;j<=4;j++){
        const x=j*3;
        box(x,H-.5,depth,1.35,.449,.917,pine,mat.jadePaint);
        box(x,H-1.251,depth,.474,.296,1.176,dark,mat.lacquer);
      }
    }
  }
}

// Reusable mortise returns. The width is measured to the centre of
// the first strip and the handedness is set without reflecting a mesh.
function fanwuKey(lay,x,y,z,u,v,r,colour,kind,depth){
  const points=[[0,1.79],[0,0],[1.41,0],[1.41,1.094],[.574,1.094],[.574,.506],[.929,.506]];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],t=.166*r;
    const w=Math.abs(c-a)*r+t,h=Math.abs(d-b)*r+t;
    lay(w>h?'rail':'stile',x+u*r*(a+c)/2,y+v*r*(b+d)/2,z+(i%2)*.00081,w,h,depth,colour,kind);
  }
}

function fanwuEnds(work){
  const {mat,sides,geo,T}=work;
  const {PI}=Math,{bay,half,height}=fanwuPlan.hall;
  const rouge=0x70372d,dark=0x3c2323,oak=0x59382c,green=0x2b5249,brass=0xb68c50,shadow=0x202023;
  const W=half*.4;
  geo.fwEndWindow=new T.BoxGeometry();
  geo.fwPull=new T.TorusGeometry(.181,.034,8,28);
  for(const s of sides){
    const {lay}=courtBay(work,0,bay*3*s,s<0?0:PI);
    lay('box',0,height*.5,-.073,2*half,height,.284,dark,mat.lacquer);
    for(const i of [-2,-1,0,1,2]){
      const x=i*W;
      lay('box',x,6.839,.093,5.71,11.584,.253,oak,mat.lacquer);
      lay('plate',x,3.054,.249,5.56,5.558,.129,shadow,mat.blackwood);
      for(const u of sides){
        const q=x+u*1.259;
        lay('plate',q,2.975,.337,2.491,5.273,.197,i?rouge:green,mat.lacquer);
        lay('plate',q,2.911,.449,2.095,4.716,.089,i?dark:oak,mat.blackwood);
        for(const k of sides){
          lay('rail',q,2.911+k*2.303,.508,2.033,.044,.029,brass,mat.gilt);
          lay('stile',q+k*.993,2.911,.504,.044,4.569,.031,brass,mat.gilt);
          lay('rail',q,2.749+k*1.512,.542,2.373,.13,.109,rouge,mat.lacquer);
          lay('plate',q+k*.77,2.749,.506,.107,2.823,.065,i?0x835331:0xac7743,mat.steel);
          if(!i)fanwuKey(lay,q+k*.703,2.75+k*1.341,.515,-k,-k,.303,brass,mat.gilt,.073);
        }
        lay('boss',q,2.832,.51,1.282,1.282,1,0xb08a56,mat.roundel);
        lay('plate',x+u*.318,1.842,.538,.337,.421,.083,0x725139,mat.steel);
        lay('bead',x+u*.318,1.861,.678,.149,.151,.249,brass,mat.gilt);
        lay('fwPull',x+u*.318,1.697,.69,.786,.931,.69,brass,mat.gilt);
      }
      for(const q of [9.097,15.897]){
        const upper=q>12,h=upper?3.387:5.894;
        lay('fwEndWindow',x,q,.258,5.482,h,.054,upper?0x526778:0x784e41,mat.window);
        for(let j=-5;j<=5;j++)lay('stile',x+j*.467,q,.342,.053,h,.115,dark,mat.blackwood);
        for(let j=-3;j<=3;j++)lay('rail',x,q+j*h/7,.358,5.561,.083,.137,dark,mat.blackwood);
        for(const dir of sides)lay('rail',x,q+dir*h*.5,.405,5.769,.164,.174,green,mat.jadePaint);
      }
      if(i===2)continue;
      const X=x+W/2;
      lay('stile',X,9.683,.289,.769,19.409,.791,rouge,mat.lacquer);
      lay('stile',X,6.405,.683,.396,12.633,.135,0x817160,mat.plaster);
      for(const u of sides)lay('stile',X+u*.242,6.43,.691,.048,12.523,.176,0x8a5f40,mat.gilt);
      for(const h of [.227,5.883,12.584,17.912]){
        lay('plate',X,h,.486,1.124,.474,1.154,h===.227?0x6f6054:dark,h===.227?mat.stoneHall:mat.blackwood);
        lay('plate',X,h+.211,.484,1.135,.061,1.166,brass,mat.gilt);
        lay('rail',X,h+.424,.378,1.783,.257,.927,rouge,mat.lacquer);
      }
    }
    for(const h of [5.91,12.713,17.969]){
      lay('box',0,h,.478,2*half,.441,.439,green,mat.jadePaint);
      for(const t of sides)lay('rail',0,h+t*.19,.679,half*2,.049,.131,brass,mat.gilt);
    }
    lay('box',0,12.845,1.311,29.626,.423,2.468,rouge,mat.lacquer);
    for(const h of [13.193,13.976])lay('rail',0,h,2.361,29.593,.129,.164,rouge,mat.lacquer);
    for(let i=-13;i<=13;i++){
      const x=i*1.08;
      lay('stile',x,13.517,2.354,.143,1.121,.189,oak,mat.lacquer);
      lay('plate',x,14.112,2.354,.178,.152,.209,brass,mat.gilt);
      lay('box',x,12.621,1.315,.166,.254,2.592,green,mat.steel);
    }
    if(s===1){
      for(const d of sides)lay('plate',d*2.264,5.42,1.158,.204,.805,1.726,dark,mat.blackwood);
      lay('plate',0,5.257,1.928,4.834,1.493,.219,brass,mat.gilt);
      lay('plate',0,5.257,2.039,4.696,1.356,.151,green,mat.lacquer);
      lay('panel',0,5.257,2.118,4.571,1.286,1,0xffffff,mat.sign);
    }
  }
}
