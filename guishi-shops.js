// Timber frontage used on the side streets. The shop depth is measured
// from its threshold. Only the occupied bays receive full window joinery.
function guishiShop(work,name,x,z,yaw,w,d,h,n,options={}){
  const {mat,beam,sides}=work,p=guishiPaint;
  const {base=0,grade=1,open=0,shade=p.tile,back=0,awning=1.1,tint=p.wood,
    lit=1,turn=0,rise=1.453,up=.35,returnBays=false}=options;
  const bay=courtBay(work,x,z,yaw),{at,lay}=bay;
  const span=w/n,top=base+h;
  const vertical=(u,y,v,a,b,c,k=mat.oak)=>lay('stile',u,y,v,a,b,a,c,k);
  lay('box',0,base+h*.49,-.5*d-.108,w,h*.976,d-.061,back||p.wood,back?mat.plaster:mat.ironwood);
  for(let i=0;i<=n;i++){
    const u=-w*.5+i*span;
    if(grade===2)xuanduPost(work,...at(u,base,.179),h-.167,.13,tint);
    else vertical(u,base+h*.491,.103,.188,h*.983,tint);
    if(grade)guishiCorbel(work,bay,u,top-.696,.162,.917);
    else lay('rail',u,top-.391,.115,.626,.168,.897,p.teak,mat.oak);
    if(i===n)continue;
    const centre=u+span*.5;
    if(open & (1<<i)){
      const count=Math.max(2,Math.round(span/.306));
      for(let j=0;j<count;j++){
        const a=u+span*(j+.5)/count;
        lay('stile',a,base+h*.422,-.004,span/count-.009,h*.843,.141,
          [0x653c2e,tint,0x86563d,p.wood][(j+name.length)%4],mat.ironwood);
      }
      for(const side of sides){
        const v=centre+.142*side;
        for(const y of [.29,.742]){
          lay('rail',centre+.247*span*side,base+h*y,.114,span*.462,.092,.105,p.wood,mat.oak);
          lay('plate',u+span*.5+span*.356*side,base+h*y,.171,.221,.065,.037,p.iron,mat.iron);
        }
        lay('plate',v,base+h*.472,.098,.198,.248,.067,p.iron,mat.bronze);
        lay('bead',v,base+h*.513,.164,.073,.098,.081,p.brass,mat.gilt);
        lay('gsLoop',v,base+h*.493,.194,.134,.134,.137,p.brass,mat.bronze);
      }
      lay('rail',centre,base+.102,.079,span,.194,.416,p.stone,mat.ashlar);
    }else{
      guishiWindow(work,bay,centre,base+h*.539,.036,span-.223,h*.451,
        Math.max(2,Math.round(span/.631)),lit===2&&i%3===0?1:lit,grade);
      const count=grade?Math.max(3,Math.floor(span/.27)):1;
      for(let j=0;j<count;j++){
        const a=u+(j+.5)*span/count;
        lay('box',a,base+.161*h,-.021,span/count-.008,h*.324,.16,j%3?tint:p.teak,mat.oak);
      }
      for(const y of [.081,.302])lay('rail',centre,base+h*y,.083,span,.127,.147,tint,mat.oak);
      if(grade>0)lay('rail',centre,base+.304*h,.221,span-.111,.079,.443,p.teak,mat.ironwood);
    }
    if(grade){
      for(let k=0;k<6;k++){
        const x=u+span*(k+.5)/6;
        vertical(x,top-.534,.124,.088,.479,p.wood);
        lay('box',x,top-.22,.632,.11,.103,1.336,p.wood,mat.oak);
      }
    }
  }
  for(const [dy,v,b,a,l,c]of [
    [.065,.22,w+.423,.15,.336,p.teak],[.186,.071,w+.173,.291,.312,p.wood],
    [.589,.151,w+.193,.152,.162,p.ebony],[.737,.215,w+.318,.067,.117,p.teak],
    [.092,awning-.174,w+.693,.26,.193,p.wood]
  ])lay('rail',0,top-dy,v,b,a,l,c,mat.oak);
  for(const s of sides){
    const [X,,Z]=at(s*w*.5,0,-.5*d);
    const side=courtBay(work,X,Z,yaw+s*Math.PI*.5),parts=Math.max(2,Math.ceil(d/2.42));
    for(let i=0;i<parts;i++){
      const u=d*((i+.5)/parts-.5);
      side.lay('stile',u-.5*d/parts,base+h*.491,.018,.163,.978*h,.147,p.wood,mat.oak);
      if(turn===s||turn===2){
        guishiWindow(work,side,u,base+h*.559,.052,d/parts-.348,h*.378,3,i%2?1:lit,Math.min(1,grade));
        if(grade)guishiCorbel(work,side,u-.5*d/parts,top-.53,.06,.654);
      }
    }
    for(const dy of [.141,.768,.92]){
      side.lay('rail',0,base+h*dy,.038,d+.34,.124,.142,p.wood,mat.oak);
    }
  }
  const [X,,Z]=at(0,0,(awning-.912-d)*.5);
  xuanduRoof(work,'Alley'+name,X,top,Z,yaw,w+2.037,d+awning+.913,rise,up,
    {grade:Math.min(1,grade),trim:p.iron,finials:grade?15:0,colour:shade});
  if(returnBays){
    const [x0,,z0]=at(0,0,-d-.083),rear=courtBay(work,x0,z0,yaw+Math.PI);
    const board=(u,y,v,a,b,c,k=mat.oak)=>rear.lay('stile',u,base+y,v,a,b,.095,c,k);
    rear.lay('plate',0,base+.113,.018,w+.223,.235,.327,p.stone,mat.ashlar);
    for(let i=0;i<=n;i++){
      const u=(i-n*.5)*span,mid=u+span*.5;
      rear.lay('stile',u,base+h*.49,.067,.196,h*.986,.218,p.wood,mat.ironwood);
      guishiCorbel(work,rear,u,top-.538,.082,.693);
      if(i===n)continue;
      const hatch=i===0||i===n-1;
      const shoulder=h*(hatch?.317:.453);
      guishiWindow(work,rear,mid,base+shoulder+h*.165,.092,span-.233,h*.327,3,i%2?2:1,1);
      const bars=Math.ceil(span/.294);
      for(let j=0;j<bars;j++){
        const x=u+(j+.5)*span/bars;
        const colour=[0x7d5037,tint,0x623e31,0x76513b][(j+2*i)%4];
        board(x,shoulder*.5,.014,span/bars-.013,shoulder-.018,colour);
        const height=h*.667-shoulder;
        board(x,h-height*.5,.014,span/bars-.009,height-.027,colour);
        rear.lay('plate',x,top-.172,.343,.105,.083,.786,p.wood,mat.oak);
      }
      for(const k of [shoulder-.081,shoulder+.351*h])
        rear.lay('rail',mid,base+k,.119,span-.11,.113,.191,p.teak,mat.oak);
      if(hatch){
        rear.lay('plate',mid,base+shoulder-.14,.289,span-.076,.092,.567,p.wood,mat.ironwood);
        for(const s of sides)beam(...rear.at(mid+s*span*.339,base+shoulder-.52,.107),
          ...rear.at(mid+s*span*.339,base+shoulder-.158,.529),.084,p.teak,mat.oak);
      }
    }
    for(const dy of [.434,.109])rear.lay('rail',0,top-dy,.247,w+.447,.148,.181,p.wood,mat.oak);
    rear.lay('rail',0,base+.368,.105,w+.277,.205,.164,p.wood,mat.oak);
    guishiLantern(work,...rear.at(-.51*span,top-1.153,.59),.402,.661,.694,0xd78f52,true);
  }
  return bay;
}

function guishiShopSign(work,bay,start,h,v,letters,w=.596,stain=0xa97943){
  const {lay}=bay,{mat}=work,p=guishiPaint;
  const width=letters.length*w;
  lay('rail',start,h,v,width+.294,w+.157,.146,p.ebony,mat.ironwood);
  for(const s of work.sides){
    lay('rail',start,h+s*(w*.5+.058),v+.082,width+.257,.058,.081,p.iron,mat.bronze);
    lay('stile',start+s*(width*.5+.091),h,v+.077,.047,w+.214,.086,p.brass,mat.bronze);
    lay('plate',start+s*width*.368,h+w*.541,v-.191,.113,.156,.614,p.iron,mat.iron);
  }
  for(const [i,l]of letters.entries()){
    const u=start+(i+.5)*w-width*.5;
    lay('plate',u,h,v+.087,w-.014,w,.069,stain,mat.oak);
    lay('panel',u,h,v+.126,w-.033,w-.024,1,stain,mat.script+l);
  }
}

function guishiTown(work){
  const {mat,put,beam,box,sides}=work,p=guishiPaint;
  // The awning over the ferry winder stops just before the steps down
  // to the quayside. Its exposed ends make the dark foreground frame.
  const front=guishiShop(work,'Rope',-6.987,-4.023,1.551,6.446,4.72,5.237,3,
    {grade:2,turn:2,open:2,lit:2,awning:2.044,rise:1.877,up:.617,returnBays:true});
  guishiShopSign(work,front,0,4.001,.427,[12],.876);
  for(let i=-1;i<=1;i+=2){
    const at=front.at;
    guishiLantern(work,...at(i*2.347,3.368,.981),.389,.712,1.096,0xc58244,i===1);
    beam(...at(i*2.98,3.682,.22),...at(i*2.98,5.066,2.117),.211,p.wood,mat.oak);
    for(let j=0;j<5;j++){
      front.lay('plate',i*2.98,4.18+j*.181,.264+.431*j,.413,.18,.716,
        j===3?p.iron:p.teak,j===3?mat.bronze:mat.ironwood);
    }
  }
  guishiDrape(work,front,.471,5.071,1.827,2.733,1.118,0x9e4b26,.17);
  // Two thresholds flank the passage behind the eye.
  for(const [i,x]of [-3.892,4.104].entries()){
    const stall=guishiShop(work,'Back'+i,x,3.174,Math.PI,7.815,4.322,i?4.982:4.447,4,
      {grade:1,open:i?6:9,lit:2,turn:2,tint:i?0x644538:p.teak,shade:i?p.green:p.tile});
    for(let j=0;j<3;j++)
      guishiLantern(work,...stall.at(1.13*j-2.171,3.28-.192*(j%2),.906),.436,.693,.939,
        j%2?0xa35d33:0xc98644,(i+j)%3!==1);
    guishiShopSign(work,stall,i?-2.68:1.371,3.647,.597,i?[13]:[8,9,10]);
    guishiShop(work,'BackTop'+i,x,3.788,Math.PI,7.214,3.612,i?3.251:3.882,4,
      {base:i?5.436:4.906,grade:0,lit:i?1:2,back:p.ash,shade:0x66544c,up:.576});
  }
  const yard=guishiShop(work,'Caddy',11.543,-3.559,-1.571,7.877,6.31,4.31,4,
    {open:4,turn:-1,lit:1,grade:2,awning:1.49,tint:0x684338});
  guishiShopSign(work,yard,-1.001,3.414,.51,[11,13],.69,0xb08858);
  guishiDrape(work,yard,-1.474,4.133,1.251,4.413,.761,0x677c70);
  for(const s of sides)guishiLantern(work,...yard.at(3.21*s,2.629,.826),.541,.734,.966,0xae5e3b,true);
  // At the turn of the lane the upper sign is projected on an angle.
  const shop=guishiShop(work,'Lucky',-12.169,-18.151,.49,4.214,3.238,4.198,2,
    {grade:2,open:1,turn:2,tint:0x694538,lit:2,awning:1.146,rise:1.977,up:.42,returnBays:true});
  for(let i=0;i<3;i++){
    const x=-1.324+i*1.429;
    guishiLantern(work,...shop.at(x,3.228+.057*i,1.013),.464,.558,.69,0xcd893c,i!==0);
    const mast=x+.698;
    shop.lay('stile',mast,4.698,.354,.124,1.173,.166,p.wood,mat.ironwood);
    beam(...shop.at(mast,5.161,.347),...shop.at(mast,4.414,-.857),.129,p.iron,mat.iron);
  }
  guishiLuckyBoard(work,shop);
  // Return wall, high shuttered bays and the far anchor of the bell bridge.
  const back=guishiShop(work,'Watch',14.873,-29.618,-1.708,6.138,6.554,5.417,3,
    {grade:1,open:2,turn:2,shade:p.slate});
  guishiShopSign(work,back,0,4.173,.44,[14],.739);
  for(let j=0;j<3;j++){
    const y=4.889+4.223*j;
    guishiShop(work,'WatchTop',15.412,-29.704,-1.708,6.137,5.084,4.712,3,
      {base:y,grade:0,lit:j===1?2:0,turn:2,back:p.ash,shade:p.slate});
  }
  const lip=guishiShop(work,'Turn',9.872,-35.747,-1.052,6.494,3.163,5.244,3,
    {grade:1,lit:1,turn:-1,base:3.531,tint:0x633f32,up:.214,shade:0x765143});
  for(const i of [-1,0,1]){
    const u=i*3.109;
    for(const d of [.013,-3.055]){
      xuanduPost(work,...lip.at(u,0,d),3.676,.19,p.wood);
      guishiCorbel(work,lip,u,2.963,d,.877);
    }
    guishiLantern(work,...lip.at(i*1.076,5.717+.17*i,.678),.561,.89,2.356,0xbb6b3b,i!==1);
  }
  lip.lay('plate',0,3.552,-1.033,7.316,.245,4.647,p.wood,mat.oak);
  guishiShopSign(work,lip,-.584,7.569,.522,[8,9],.739);
  // A stone wall behind the roofs also closes the blind side of the
  // stepped shop and the porch beside the lumber store.
  for(let i=0;i<6;i++){
    box(17.317,4.137,-10.984-i*3.347,1.819,10.223,3.345,i%2?p.ash:0x948272,mat.ashlar);
    put('stile',16.321,4.549,-9.327-i*3.347,.435,10.149,.38,p.stone,mat.ashlar);
  }
}
