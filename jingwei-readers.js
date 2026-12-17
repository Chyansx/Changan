// Two alternating poles stand at breaks in the railing. The small
// square lamps sit on the side landings and in the returns of the stair.
function jingweiReaders(work){
  const {mat,put,sides,turned,roundBeam}=work;
  const {PI,cos,sin}=Math,p=jingweiPlan;
  const {steel,gilt,lacquer,stoneHall:stone}=mat;
  const iron=0x2a2530,brass=0xc38f4f,oxide=0x815b39,red=0x57302b;
  turned('jwReadingShoe',[[.001,0],[.155,0],[.171,.021],[.171,.049],[.153,.068],
    [.149,.081],[.126,.081],[.121,.106],[.079,.134],[.036,.227],[.032,.294]],12);
  turned('jwReadingFerrule',[[.012,0],[.038,.017],[.038,.043],
    [.028,.052],[.032,.119],[.051,.15],[.043,.171],[.017,.209]],12);
  turned('jwReadingLid',[[.007,0],[.144,0],[.169,.012],[.165,.047],
    [.148,.059],[.137,.085],[.06,.146],[.048,.171],[.051,.193],[.023,.203]],12);
  for(const [x,z]of p.readingPoles){
    const y=p.deskLevel,h=5.268;
    put('jwReadingShoe',x,y,z,1,1,1,iron,steel);
    put('pole',x,y+.063,z,.335,.021,.335,oxide,gilt);
    put('jwReadingFerrule',x,y+.238,z,1.442,1.417,1.442,oxide,gilt);
    put('pole',x,(h+y)/2,z,.046,h-y-.264,.046,iron,steel);
    for(const level of [y+.584,3.669,h-.285]){
      put('jwReadingFerrule',x,level,z,.883,.823,.883,brass,gilt);
    }
    const a=3.777,b=4.917;
    put('jwReadingLid',x,a,z,.917,.819,.917,iron,steel,0,PI);
    put('jwReadingLid',x,b,z,1,1,1,iron,steel);
    put('pole',x,(a+b)/2,z,.216,b-a,.216,0xffe6a1,mat.lamp);
    for(let i=0;i<6;i++){
      const t=2*PI*i/6+.256,u=x+.121*cos(t),v=z+.121*sin(t);
      put('stile',u,(a+b)/2,v,.016,b-a+.041,.019,iron,steel,-t);
    }
    for(const value of [a+.044,a+.117,b-.263,b-.039]){
      put('pole',x,value,z,.262,.025,.262,iron,steel);
      put('pole',x,value+.012,z,.263,.007,.263,brass,gilt);
    }
    // A squared crane neck with a short upturned hook.
    put('rail',x+.087,h-.095,z,.213,.047,.061,iron,steel);
    put('stile',x+.181,h-.026,z,.045,.147,.058,iron,steel);
    put('plate',x+.146,h+.054,z,.114,.034,.057,oxide,gilt);
    put('pin',x+.114,h+.104,z,.031,.093,.037,iron,steel,0,0,.159);
  }

  function boxLight(x,z,floor,top,scale,bed=floor){
    const putAt=(key,u,y,v,w,h,d,c,k)=>put(key,x+u*scale,top+y*scale,z+v*scale,w*scale,h*scale,d*scale,c,k);
    const pane=top-1.071*scale;
    const cap=floor+.15;
    put('plate',x,(cap+bed)/2,z,.632*scale,cap-bed+.001,.621*scale,0x423e48,stone);
    put('plate',x,floor+.165,z,.576*scale,.069,.551*scale,oxide,gilt);
    put('stile',x,(floor+pane+.184)/2,z,.282*scale,pane-floor-.154,.273*scale,red,lacquer);
    for(const s of sides){
      const U=x+s*.159*scale;
      roundBeam([U,floor+.176,z-.06],[x+s*.117*scale,pane,z-.057],.024,brass,gilt,'pin');
      putAt('rail',0,-.728,s*.178,.452,.033,.037,iron,steel);
      putAt('rail',s*.178,-.728,0,.037,.033,.452,iron,steel);
      for(const q of sides){
        putAt('stile',s*.179,-.58,q*.179,.045,.941,.045,iron,steel);
      }
    }
    for(const [y,w,h,c,k]of [[-1.078,.471,.093,iron,steel],[-1.041,.442,.017,brass,gilt],
      [-1.002,.383,.059,red,lacquer],[-.416,.409,.101,iron,steel],
      [-.456,.42,.017,brass,gilt],[-.138,.476,.066,iron,steel],
      [-.109,.451,.023,brass,gilt],[-.076,.417,.044,red,lacquer]]){
      putAt('plate',0,y,0,w,h,w,c,k);
    }
    putAt('box',0,-.576,0,.332,.866,.332,0xffe6a3,mat.lamp);
    putAt('cap',0,-.044,0,.351,.061,.351,iron,steel);
    putAt('pole',0,-.014,0,.092,.032,.092,brass,gilt);
    // Small lozenges are peened through the grille, clear of the paper.
    for(let j=0;j<4;j++){
      const a=j*PI/2,bay=courtBay(work,x,z,a);
      for(const [y,u]of [[-.583,0],[-.859,0],[-.288,0],[-.732,-.111],[-.732,.111]]){
        bay.lay('shield',u*scale,top+y*scale,.181*scale,.074*scale,.129*scale,
          .043*scale,oxide,gilt);
      }
    }
  }
  // Each stone foot spans the diagonal stair. Its uphill corner rests
  // on the third tread, with the bronze rim clear of the stair nosing.
  const base=3*p.high/p.highRises-.103;
  for(const [x,z]of p.lowLights)boxLight(x,z,base,1.97,1.118,0);
  for(const [x,z]of p.sideDesks)boxLight(x+Math.sign(x)*.68,z-2.067,p.sideLevel,3.092,.873);
}
