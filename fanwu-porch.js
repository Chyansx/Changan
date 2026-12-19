// A small roof in front of the issuing aisle. The sections on the room
// side sweep low, while the reverse eave rises over the counter sightline.
function fanwuPorch(work){
  const {put,mat,patch,roundBeam,sides}=work;
  const {PI,sin,cos,pow,min,max}=Math;
  const {x,z,angle,w,d,eave,posts}=fanwuPlan.porch;
  const {at,lay}=courtBay(work,x,z,angle);
  const tile=0x356b65,glaze=0x244e4a,pine=0x1e3936,red=0x763526,dark=0x462523;
  const wood=0x5c3429,old=0x7b543a,brass=0xc4914f,iron=0x543e2f;
  const endL=2.561,endR=w-1.521,ridge=1.84;
  const top=4.471;
  // Each corner has a single trace shared by its two slopes. The raised
  // edge of a cover tile always meets the centre of its circular antefix.
  const corner=(u,v)=>eave+.837*v+.641*pow(max(0,1-min(u,w-u)/1.541),3.04);
  function edge(side,t){
    return [[w*t,0],[w,d*t],[w*(1-t),d],[0,d*(1-t)]][side];
  }
  function hip(side,u,t){
    const [a,b]=edge(side,u);
    const left=side===0?u:side===2?1-u:side===1?1:0;
    const x=a+(endL+left*(endR-endL)-a)*t;
    const v=b+(ridge-b)*t;
    const h=corner(a,b/d);
    const y=h+(top-h)*(.247*t+.753*t**2.878);
    return [x,y,-v];
  }
  function beam(fn,n,r,c,k,name='rod'){
    let a=fn(0);
    for(let j=1;j<=n;j++){
      const b=fn(j/n);
      roundBeam(at(...a),at(...b),r,c,k,name);
      a=b;
    }
  }
  function shift([u,y,d],h){return [u,y+h,d]}
  for(let side=0;side<4;side++){
    const n=side%2?29:47,name='fwPorch'+side;
    const surface=(u,t)=>{
      const p=hip(side,u,t);
      // Keep each run parallel. Short tiles pin to the two hip ridges.
      const phase=(side%2?-p[2]:p[0])*(n/(side%2?d:w));
      return [...p,phase,t*7.5];
    };
    patch(name+'Bed',n,11,surface);
    lay(name+'Bed',0,-.047,0,1,1,1,wood,mat.blackwood);
    patch(name,8*n,16,(u,t)=>{
      const [x,y,z,l,v]=surface(u,t),f=cos(l*2*PI);
      return [x,y+.024+.037*max(0,f)**.749+.014*f,z,l,v];
    });
    lay(name,0,0,0,1,1,1,tile,mat.glaze);
    for(const [h,r,c,k]of [[.007,.071,pine,mat.glaze],[-.094,.069,dark,mat.lacquer],
      [-.17,.036,brass,mat.gilt],[-.215,.049,red,mat.lacquer]]){
      beam(t=>shift(hip(side,t,0),h),24,r,c,k);
    }
    for(let i=0;i<n;i++){
      const [u,y,v]=hip(side,i/n,0);
      const a=side*PI/2;
      const X=x+u*cos(angle)+v*sin(angle),Z=z-u*sin(angle)+v*cos(angle);
      const dir=a+angle;
      put('pole',X+.036*sin(dir),y+.015,Z+.036*cos(dir),.115,.161,.115,glaze,mat.glaze,dir,0,PI/2);
      put('boss',X+.117*sin(dir),y+.015,Z+.117*cos(dir),.103,.103,1,i%5?tile:0x657e62,mat.roundel,dir);
      if(i%2===1){
        const t=(i+.467)/n;
        beam(s=>shift(hip(side,t,.049+s*.77),-.237+.051*s),5,.044,wood,mat.lacquer,'box');
      }
    }
    beam(t=>shift(hip(side,0,t),.085),19,.104,pine,mat.glaze);
    beam(t=>shift(hip(side,0,t),.195),19,.022,brass,mat.gilt);
    const cornerAt=hip(side,0,0);
    const [a,h,b]=cornerAt;
    const dir=angle+Math.atan2(a?w-endR:-endL,b?ridge-d:ridge);
    const lift=(d,y,r,c,k)=>put('plate',...at(a,h+y,b),r,.084,d,c,k,dir,0,-.348);
    lift(.574,.142,.164,wood,mat.lacquer);
    lift(.631,.197,.177,brass,mat.gilt);
    for(const l of [.09,.225,.343]){
      const [X,Y,Z]=at(...cornerAt);
      put('plate',X+sin(dir)*l,Y+.217+l*l*1.101,Z+cos(dir)*l,.158,.11,.176,
        l===.225?glaze:brass,l===.225?mat.steel:mat.gilt,dir,0,-.471);
    }
  }
  const axis=(endR+endL)/2;
  lay('rail',axis,top+.041,-ridge,endR-endL+.177,.189,.181,pine,mat.glaze);
  lay('rail',axis,top+.152,-ridge,endR-endL+.287,.077,.214,brass,mat.gilt);
  for(const t of sides){
    const a=t===-1?endL:endR;
    lay('plate',a,top+.235,-ridge,.251,.223,.24,old,mat.steel,-t*.327);
    fanwuKey(lay,a+t*.148,top+.145,-ridge+.133,-t,1,.146,brass,mat.gilt,.041);
  }
  // The small stepped gable interrupts the eave on the camera side.
  for(const t of sides){
    let u=4.676;
    const key='fwKeystone'+(t<0?'L':'R');
    patch(key,54,8,(r,q)=>{
      const f=r*6,a=u+r*t*.721,b=1.193*q;
      return [a,3.462-.65*r+.11*r*r+.084*q+.039*cos(f*2*PI),.138-b,f,6*q];
    });
    lay(key,0,0,0,1,1,1,glaze,mat.glaze);
    const lip=[[0,.629],[.218,.641],[.248,.371],[.469,.306],[.482,.166],[.776,.124]];
    for(let i=1;i<lip.length;i++){
      const [a,b]=lip[i-1],[x,y]=lip[i];
      const p=[u+t*a,eave+b,.148],q=[u+t*x,eave+y,.148];
      roundBeam(at(...p),at(...q),.086,red,mat.lacquer,'box');
      roundBeam(at(...shift(p,.081)),at(...shift(q,.081)),.031,brass,mat.gilt,'box');
    }
  }
  lay('plate',4.676,3.066,-.063,.413,.538,.477,dark,mat.blackwood);
  lay('rail',4.676,3.496,-.45,.141,.147,1.267,brass,mat.gilt,0,.128);
  lay('stile',4.676,2.861,.187,.162,.627,.228,iron,mat.steel);
  for(let i=0;i<5;i++)lay('plate',4.676,3.117-.094*i,.255-.017*i,.21,.073,.161,brass,mat.gilt,0,.109);
  // Two compound piers carry a cradle of rafters. Their diagonal line
  // leaves the writing desk unobstructed when viewed from the north.
  for(const [u,v]of posts){
    lay('stile',u,1.257,v,.438,2.508,.458,dark,mat.blackwood);
    for(const [h,b,width,c,k]of [[.093,.183,.723,0x867364,mat.stoneHall],[.238,.115,.631,old,mat.steel],
      [.36,.147,.556,iron,mat.steel],[.485,.124,.546,brass,mat.gilt],[.817,.342,.59,wood,mat.lacquer],
      [1.042,.138,.64,red,mat.lacquer],[1.163,.094,.532,old,mat.steel],[1.339,.089,.511,iron,mat.steel],
      [2.329,.168,.623,wood,mat.lacquer],[2.457,.155,.758,dark,mat.lacquer],[2.565,.074,.805,brass,mat.gilt]]){
      lay('plate',u,h,v,width,b,width,c,k);
    }
    lay('box',u,2.676,v+.089,.361,.172,2.092,pine,mat.lacquer);
    for(const s of sides){
      lay('stile',u+s*.229,1.823,v,.051,.84,.469,wood,mat.lacquer);
      for(const j of sides)lay('stile',u+s*.215,1.815,v+j*.253,.048,.857,.056,old,mat.steel);
      lay('plate',u,1.828,v+s*.235,.368,.797,.042,0x6a3929,mat.lacquer);
      lay('plate',u+s*.429,2.641,v,.231,.186,1.349,red,mat.lacquer);
      lay('rail',u+s*.423,2.625,v+.689,.183,.083,.091,brass,mat.gilt);
    }
    for(const r of [.175,.488,.839]){
      lay('rail',u,2.674+r*.34,v-r,1.644-r*.41,.164,.291,red,mat.lacquer);
      lay('rail',u,2.765+r*.34,v-r,1.684-r*.41,.047,.316,brass,mat.gilt);
    }
    lay('stile',u,3.472,-ridge,.299,1.528,.323,wood,mat.lacquer);
    lay('plate',u,4.171,-ridge,.475,.203,.466,pine,mat.jadePaint);
  }
  for(const q of [-.487,-1.141,-1.83]){
    const span=4.399+q*.791;
    lay('rail',3.372,2.613-.177*q,q,span,.246,.218,dark,mat.lacquer);
    lay('rail',3.372,2.521-.177*q,q,span+.013,.051,.248,red,mat.lacquer);
  }
  // Candle sconce on the inside face of the first pier.
  const [u,v]=posts[0];
  lay('plate',u+.327,1.673,v+.098,.237,.467,.299,old,mat.steel);
  for(const h of [1.574,1.886]){
    lay('rail',u+.468,h,v+.14,.492,.052,.36,brass,mat.gilt);
    for(let j=-1;j<=1;j++){
      const a=u+.507+.136*j,b=v+.243-.063*j*j;
      lay('pole',a,h+.041,b,.106,.053,.106,iron,mat.steel);
      lay('pole',a,h+.12,b,.052,.125,.053,0xecc185,mat.candle);
      lay('bead',a,h+.211,b,.035,.084,.041,0xffc561,mat.flame,.11*j);
    }
  }
  work.halo(...at(u+.545,1.895,v+.29),1.04,0xffac50);
}
