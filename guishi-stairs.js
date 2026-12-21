// The back market has two street levels. Climb the long timber flight
// beside the stalls, cross eight shallower steps, then descend through
// the gate. There is no phantom floor inside the upper platforms.
function guishiStairs(work){
  const {mat,box,put,sides,beam}=work,p=guishiPaint;
  const {market:m,court:c,terrace:cross,wharf}=guishiPlan;
  const rand=guishiRandom(6675),bay=courtBay(work,0,0,0);
  const shades=[0x635042,0x775944,0x815942,0x714935,0x6a4836,0x947056];
  const board=()=>shades[Math.floor(rand()*shades.length)];
  const stud=(x,y,z)=>put('pin',x,y-.007,z,.029,.026,.029,p.iron,mat.iron);
  // The gutter separates the timber and the long runs of cut stone.
  box(1.321,-.247,-46.357,21.743,.271,27.7,p.soot,mat.inkwood);
  for(let i=0;i<64;i++){
    const z=wharf.north-(i+.5)*27.681/64;
    for(let j=0;j<3;j++){
      const a=[-9.48,-4.566,1.204][j],b=[-4.566,1.204,3.669][j];
      if(i<14&&j)guishiTreads(work,bay,(a+b)*.5,0,z,b-a-.007,.204,27.681/64,rand);
      else box((a+b)*.5,-.103,z,b-a-.007,.206,.425,board(),mat.boards);
    }
    box(3.79,-.063,z,.214,.139,.423,p.iron,mat.iron);
    for(let k=0;k<4;k++)box(3.791,-.012,z-.162+k*.108,.192,.032,.066,p.wood,mat.oak);
  }
  for(let i=0;i<24;i++){
    const z=wharf.north-(i+.5)*27.681/24;
    for(let j=0;j<10;j++)
      put('plate',4.312+j*.831,-.102,z,.828,.203+rand()*.007,1.146,
        [0x827064,0x877363,0x796c63,0x847363][(j+7*i)%4],mat.paving,.003*rand());
  }
  const step=(m.z-m.end)/m.steps;
  const low=guishiTrestle(0),top=guishiTrestle(m.steps);
  for(let i=0;i<m.steps;i++){
    const {front,y,centre}=guishiTrestle(i),{centre:X,y:Y}=guishiTrestle(i+1);
    const x=(centre+X)*.5,z=front-step*.5,wear=rand()-.5;
    guishiTreads(work,bay,x+.037*wear,Y,z,m.width+.246*rand(),.122,step,rand,2,.268);
    put('rail',x,Y-.141,front-.087,m.width-.113,.132,.093,p.ebony,mat.oak);
    if(i>1){
      for(const s of sides){
        const px=x+s*(m.width*.5-.216);
        put('plate',px,y*.5,z,.224,y,step+.129,p.ebony,mat.ironwood);
        put('rail',px,Y-.151,z,.466,.131,step+.091,board(),mat.oak);
      }
    }
    if(i%3===1){
      const u=x-.79*wear,L=.484+.516*rand();
      put('rail',u,Y-.094,front+.011,L,.127,.053,p.iron,mat.iron);
      for(const s of sides)
        put('pin',u+s*(L*.5-.046),Y-.091,front+.041,.031,.019,.031,p.brass,mat.bronze,0,Math.PI*.5);
    }
  }
  for(const a of ['left','right']){
    const A=[low[a],low.front],B=[top[a],top.front];
    beam(A[0],-.032,A[1],B[0],m.high-.11,B[1],.181,p.wood,mat.oak);
    // Balusters are farther apart near the left stalls. The two
    // bottom boards are open where the handrail meets the quay.
    const rail=(j,k)=>[A[0]+(B[0]-A[0])*j,m.high*j+k,A[1]+(B[1]-A[1])*j];
    for(let i=0;i<=6;i++){
      const h=rail(i/6,0),height=.792+.067*Math.sin(i);
      put('stile',h[0],(h[1]+height)*.5,h[2],.109,h[1]+height,.124,p.wood,mat.oak);
      put('plate',h[0],h[1]+height-.02,h[2],.123,.063,.133,p.iron,mat.bronze);
      if(i>=6)continue;
      if(a==='right'&&i<2||a==='left'&&i===5)
        beam(...rail(i/6,.673),...rail((i+1)/6,.673),.092,p.teak,mat.oak);
      else work.line(t=>rail((i+t)/6,.683-.697*t*(1-t)),11,.023,p.teak,mat.cord);
      beam(...rail(i/6,.191),...rail((i+1)/6,.191),.063,p.wood,mat.oak);
    }
  }
  // Both of the end platforms and the short transverse stair share
  // their top boundary. The feet of the stalls sit on the same datum.
  function deck(a,b,h){
    const length=b-a,w=(b+a)*.5;
    box(w,h*.5-.112,-56.441,length,h-.142,6.737,p.ebony,mat.oak);
    for(let j=0;j<18;j++){
      const z=m.end-(j+.5)*.381;
      if(h===m.high)guishiTreads(work,bay,w,h,z,length,.179,.381,rand,1,.181);
      else{
        const at=4.391+1.073*(j%3);
        for(const [x,X]of [[a,at],[at,b]])guishiTreads(work,bay,(x+X)*.5,h,z,X-x,.188,.381,rand);
      }
    }
    for(const u of [a+.101,b-.101]){
      put('stile',u,h*.5,m.end,.207,h,.218,p.wood,mat.oak);
      for(const v of [.18,h-.38])box(u,v,m.end,.223,.071,.241,p.iron,mat.iron);
    }
    for(const y of [.232,h-.786,h-.282])
      put('rail',w,y,m.end,length,.15,.167,p.teak,mat.oak);
    for(let j=1;j<length/.476;j++){
      const x=a+.476*j;
      put('stile',x,h*.5-.122,m.end-.015,.139,h-.238,.167,p.wood,mat.ironwood);
    }
  }
  deck(cross.left,cross.top,m.high);deck(cross.foot,cross.right,c.high);
  const run=(cross.foot-cross.top)/cross.steps;
  for(let i=0;i<cross.steps;i++){
    const h=m.high-(i+1)*(m.high-c.high)/cross.steps,x=cross.top+(i+.5)*run;
    box(x,h*.5-.046,-56.471,run,h-.092,6.799,p.wood,mat.oak);
    put('gsBoard'+i%5,x,h-.067,-56.471,6.851,.134,run-.0065,board(),mat.boards,Math.PI*.5);
    for(const z of [-53.281,-56.122,-59.627])stud(x,h,z);
  }
  for(const [a,b,y,n]of [[-9.31,-5.14,m.high,3],[2.028,3.555,c.high,2],[6.774,12.063,c.high,3]])
    guishiFence(work,[a,m.end-.063],[b,m.end-.063],y+.815,y+.815,n);
  const tread=(c.z-c.end)/c.steps;
  for(let i=0;i<c.steps;i++){
    const y=c.high*(i+1)/c.steps,z=c.z-(i+.5)*tread;
    put('plate',c.x,y*.5-.036,z,c.width,y-.072,tread-.004,p.ash,mat.ashlar);
    put('rail',c.x,y-.052,z+.029,c.width+.09,.108,tread+.051,0x756556,mat.paving);
    for(const s of sides)box(c.x+s*(c.width*.5-.041),y-.091,z+.048,.178,.16,.412,p.wood,mat.ironwood);
  }
  for(const s of sides){
    const u=c.x+s*(c.width*.5-.041);
    guishiFence(work,[u,c.z],[u,c.end],.786,c.high+.786,5,false,true);
    put('stile',u,c.high+.391,c.end,.119,.841,.143,p.wood,mat.oak);
  }
  // A low gate and a small lit interior draw the eye through the far
  // turn of the walk. The upper landing remains open between them.
  const bayGate=courtBay(work,c.x,-55.47,.062);
  for(const s of sides){
    for(const e of sides){
      xuanduPost(work,...bayGate.at(1.372*s,c.high,.671*e),2.989,.157,p.teak);
      guishiCorbel(work,bayGate,s*1.372,4.583,.687*e,.636);
    }
    guishiLantern(work,...bayGate.at(1.434*s,4.006,1.116),.383,.591,.522,0xe5b267,true);
    beam(...bayGate.at(1.354*s,5.142,1.284),...bayGate.at(.014*s,5.913,1.284),.203,p.wood,mat.ironwood);
    beam(...bayGate.at(1.348*s,4.284,.67),...bayGate.at(.548*s,4.878,.67),.133,p.teak,mat.oak);
  }
  bayGate.lay('rail',0,4.989,.701,3.723,.192,.196,p.wood,mat.ironwood);
  bayGate.lay('rail',0,5.146,.773,3.813,.087,.194,p.brass,mat.bronze);
  bayGate.lay('gsLoop',0,5.183,1.32,.293,.293,.317,p.brass,mat.bronze);
  xuanduRoof(work,'EndGate',c.x,5.039,-55.47,.062,4.297,3.38,.94,.276,
    {grade:1,trim:p.iron,colour:p.green,finials:0,ridge:.148});
  const tea=guishiShop(work,'EndTea',-3.586,-57.399,-.069,5.03,4.862,3.709,3,
    {base:m.high,grade:2,turn:1,lit:2,tint:p.teak,up:.383,shade:0x5c5350});
  guishiShopSign(work,tea,0,6.187,.43,[13],.696);
  for(const s of sides)guishiLantern(work,...tea.at(1.131*s,5.356,.912),.587,.762,.76,0xe5b475,true);
}
