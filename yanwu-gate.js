// The gate rises along the open street wall. Each sloping lintel comes
// out of a stone shoe and seats in the stepped underside of the top bay.
function yanwuGate(work){
  const {mat,turned,sides}=work;
  const {PI,sin,cos}=Math;
  const {palisade:x}=yanwuPlan;
  const mid=14.081,arms=[-8.547,30.217],turn=-PI*.5;
  const stone=mat.stoneHall,wood=mat.lacquer,metal=mat.gilt;
  const dark=0x5d2920,red=0x9a492b,umber=0x673427,scarlet=0xb75c2f;
  const gilt=0xc58b46,old=0x90613a,iron=0x493b32,teal=0x357267;
  const cream=0xd6b99b,tan=0x987052;
  const bay=courtBay(work,x,mid,turn);
  const {lay,at}=bay;
  // Tile courses run all the way around the top box. Two rows of
  // brackets follow the same stations as the short upper columns.
  for(const [h,w,d,t,c,k=wood] of [[15.949,12.974,1.255,.412,dark],[16.171,13.07,1.426,.182,red],
    [16.346,13.564,1.556,.191,umber],[16.473,13.685,1.727,.084,gilt,metal],
    [16.558,13.971,1.868,.113,red],[16.836,14.119,2.411,.143,dark],
    [17.017,14.214,2.886,.235,umber],[17.582,10.511,1.777,1.051,red],
    [18.036,10.833,2.067,.096,gilt,metal],[18.197,11.021,2.272,.228,dark]]){
    lay('plate',0,h,0,w,t,d,c,k);
  }
  for(const d of sides){
    for(let i=-6;i<=6;i++){
      const u=i*1.096;
      lay('plate',u,16.668,d*.857,.353,.208,1.005,dark,wood);
      lay('plate',u,16.819,d*1.121,.697,.113,.431,red,wood);
      lay('box',u,16.805,d*1.201,.237,.081,.529,gilt,metal);
      if(Math.abs(i)>4)continue;
      lay('stile',u,17.832,d*.956,.156,.746,.182,umber,wood);
      lay('plate',u,17.994,d*1.014,.499,.125,.239,dark,wood);
      for(const s of sides)lay('box',u+s*.123,18.103,d*1.056,.116,.088,.348,scarlet,wood);
    }
    for(const v of [.647,.814])lay('rail',0,16.417,d*v,13.316,.056,.076,old,metal);
  }
  yanwuPitch(work,'ywGateEave',x,17.178,mid,turn,15.51,1.913,.793,.424);
  yanwuPitch(work,'ywGateTile',x,18.364,mid,turn,11.761,1.486,.659,.427);
  function brace(offset,yaw,stretch,end){
    const goldWire=[[-.62,.029,gilt],[.662,.017,0x684627]];
    const bracing=courtCasting(work,'ywGateCurl'+end);
    for(const d of sides){
      const cast=(path,c)=>bracing.leaf(path.map(([u,h,w,t])=>[stretch*u,h,.558*d,w,t,d>0?0:PI]),c,metal,goldWire,3);
      cast([[-.814,8.514,.169,.138],[1.08,9.743,.158,.144],[4.418,11.979,.137,.148],
        [8.244,14.112,.139,.149],[12.192,15.856,.166,.182],[13.375,16.184,.162,.116]],old);
      cast([[1.241,9.686,.093,.109],[2.25,9.699,.141,.174],[3.247,10.116,.122,.186],
        [3.27,10.379,.095,.131],[2.969,10.404,.049,.107]],gilt);
      cast([[10.452,14.842,.176,.129],[11.637,14.31,.197,.173],[12.594,14.448,.165,.163],
        [12.891,14.828,.125,.129],[12.462,15.239,.14,.196],[12.174,14.977,.045,.086]],old);
    }
    bracing.finish(x,0,offset,yaw);
  }
  yanwuCarving(work,'ywGateArch',[[-1.065,8.155],[-.834,8.829],[.945,10.273],[4.329,12.541],
    [8.69,14.861],[11.785,16.307],[13.751,16.612],[13.716,15.144],[12.635,14.847],
    [10.345,14.063],[7.645,12.823],[4.157,10.99],[1.163,9.107],[.591,8.174]],1.139,.058);
  turned('ywGatePivot',[[.006,.018],[.752,.018],[.778,.106],[.771,.158],[.706,.191],
    [.65,.134],[.599,.147],[.521,.193],[.422,.183],[.4,.15],[.239,.13],[.217,.265],
    [.176,.328],[.109,.364],[.023,.372]],36);
  // A fan-shaped bronze escutcheon is set into the inner face of each
  // pier. Its vertical flutes catch the raking sun from the street.
  turned('ywPierDial',[[.012,-.076],[.716,-.074],[.788,-.051],[.81,.008],[.788,.044],
    [.749,.044],[.744,.021],[.715,.021],[.702,.042],[.669,.038],[.634,-.012],[.009,-.017]],36);
  const shroud=courtCasting(work,'ywDoorLeaf');
  shroud.pair([[.011,-.658,0,.117,.086],[.342,-.576,0,.077,.089],
    [.636,-.183,0,.062,.107],[.67,.195,0,.068,.093],[.438,.536,0,.052,.082],
    [.062,.604,0,.018,.042]],gilt,metal,[],3);
  for(let i=-3;i<=3;i++){
    const a=PI*i/4.83,dist=.593;
    shroud.leaf([[0,-.149,.03,.116,.077],[.32*sin(a),.28*cos(a)-.064,.022,.117,.093],
      [dist*sin(a),dist*cos(a)-.004,.012,.031,.067]],i%2?old:teal,i%2?metal:mat.china,[[0,.013,gilt]]);
  }
  for(const s of sides){
    shroud.leaf([[0,-.619,.075,.05,.024],[.245*s,-.464,.066,.059,.038],
      [.227*s,-.321,.077,.054,.03],[.122*s,-.303,.086,.038,.033],
      [.091*s,-.401,.092,.012,.02]],old,metal);
  }
  for(const [i,z] of arms.entries()){
    const s=i===0?-1:1;
    const foot=courtBay(work,x,z,turn);
    const cheek=s*1.41;
    foot.lay('stile',.047*s,6.263,0,2.714,5.785,2.096,tan,stone);
    foot.lay('plate',0,3.671,0,3.175,.552,2.719,cream,stone);
    foot.lay('plate',0,4.059,0,3.038,.248,2.585,old,metal);
    foot.lay('stile',cheek,6.221,.267,1.084,5.641,2.207,cream,stone);
    foot.lay('plate',cheek,9.131,.267,1.352,.306,2.461,tan,stone);
    foot.lay('plate',cheek,9.379,.267,1.46,.207,2.616,red,wood);
    for(const d of sides){
      foot.lay('plate',-s*.215,6.047,d*1.056,1.807,3.987,.129,umber,wood);
      foot.lay('plate',-s*.215,6.069,d*1.139,1.599,3.776,.067,teal,mat.china);
      foot.lay('plate',-s*.215,6.068,d*1.191,1.418,3.574,.086,red,wood);
      for(const t of sides){
        foot.lay('stile',-s*.213+t*.712,6.038,d*1.202,.053,3.535,.068,gilt,metal);
        const pos=-s*.215,h=6.07+t*1.365;
        foot.lay('plate',pos,h,d*1.234,.836,.503,.098,dark,wood);
        for(const v of sides){
          foot.lay('rail',pos,h+v*.188,d*1.287,.878,.051,.056,old,metal);
          foot.lay('box',pos+v*.458,h,d*1.281,.123,.123,.053,gilt,metal,.785);
          foot.lay('box',pos+v*.234,h,d*1.284,.163,.162,.061,old,metal,.785);
        }
        foot.lay('plate',pos,h,d*1.301,.258,.261,.067,gilt,metal,.785);
        foot.lay('shield',pos,h,d*1.344,.139,.142,.067,teal,mat.china);
      }
      const face=foot.at(-s*.215,6.064,d*1.281);
      foot.lay('ywPierDial',-s*.215,6.064,d*1.269,1,1,1,iron,metal,0,d*PI/2);
      for(let j=0;j<20;j++){
        const a=PI*j/10;
        foot.lay('bead',-s*.215+.768*cos(a),6.064+.768*sin(a),d*1.314,.043,.043,.048,gilt,metal);
      }
      shroud.finish(...face,d*turn);
      foot.lay('shield',-s*.215,5.958,d*1.406,.268,.317,.113,gilt,metal);
      foot.lay('stile',cheek,6.552,.267+d*1.101,.154,5.067,.142,old,metal);
    }
    for(const [h,w,d,t,c] of [[8.162,3.009,2.225,.222,cream],[8.525,2.891,2.389,.558,tan],
      [8.996,2.769,2.538,.423,cream]]){
      foot.lay('plate',0,h,0,w,t,d,c,stone);
    }
    // The stone props lean back against the wall, clear of the stair
    // opening. A second inset at their feet finishes the split cheeks.
    for(const d of sides){
      const offset=cheek+s*.364;
      foot.lay('stile',offset,6.311,d*1.214+.241,.598,5.898,.701,cream,stone,0,-.116*d);
      foot.lay('plate',offset,3.682,d*1.483+.241,.806,.637,.923,tan,stone);
      foot.lay('rail',offset,8.885,d*1.041+.241,.736,.126,.894,old,metal);
      foot.lay('plate',offset,7.757,d*1.405+.241,.411,1.497,.128,umber,wood,0,-.116*d);
      for(const h of [7.278,7.694,8.115]){
        foot.lay('shield',offset,h,d*(1.482+(7.757-h)*.116)+.241,.204,.271,.157,gilt,metal);
      }
    }
    const post=foot.at(cheek,0,.267);
    for(const a of sides)for(const d of sides){
      foot.lay('pole',cheek+.443*a,10.131,.267+.858*d,.169,1.413,.169,dark,wood);
      foot.lay('plate',cheek+.443*a,10.672,.267+.858*d,.336,.191,.328,gilt,metal);
    }
    foot.lay('plate',cheek,10.833,.267,1.657,.228,2.798,dark,wood);
    yanwuSpire(work,'ywGateCap'+(s<0?0:1),post[0],10.905,post[2],1.614,1.164,
      1.193,[.427,.198],.344,13);
    const angle=s<0?turn:-turn;
    const model=courtBay(work,x,z,angle);
    const pivot=Math.abs(z-mid)-5.603,stretch=pivot/12.81;
    model.lay('ywGateArch',0,0,0,stretch,1,1,red,wood);
    brace(z,angle,stretch,i);
    model.lay('plate',pivot,15.576,0,1.714,1.788,1.581,umber,wood);
    for(const d of sides){
      model.lay('ywGatePivot',pivot,15.653,d*.772,1,1,1,iron,metal,0,d*PI/2);
      for(let j=0;j<8;j++){
        const a=j*PI*.25;
        model.lay('bead',pivot+.521*cos(a),15.653+.521*sin(a),.941*d,.093,.093,.072,gilt,metal);
      }
    }
  }
  // The vertical rolls are hung from the underside, leaving the full
  // opening between the stone cheeks and the lighter crown above.
  const silk=courtSilk(work,mat.flag);
  for(const j of [-2,-1,0,1,2]){
    const central=j===0,u=j*2.087,w=central?2.54:Math.abs(j)===1?1.236:.772;
    const [X,,Z]=at(u,0,.267);
    silk.banner(20+j,X,central?12.892:13.722,Z,w,15.814,turn,.057*j,0,j*.57,
      central?0xbc7439:j%2?0x266c72:0x294a60);
  }
}
