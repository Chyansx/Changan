// The performance basin and literary gardens occupy different reaches of
// the eastern waterways. The inner Changle Street remains on its old axis.
function buildEastWards(work){
  const {put,box,beam,halo,level,disc,ring,lamp,deck,building,row,gallery,
    grove,copse,crag,random,sides,wood,stone,brass,slate,white,wine,red,
    timber,jade,tile,gold,amber,light,cyan}=work;
  const {PI,cos,sin}=Math, turn=PI/2;
  const blush=[0xb85e6d,0x923f58,0xce7f79], pine=[0x1d4945,0x39604e,0x295455];
  function poolIsland(x,z,r,h=1.32){
    disc(x,h*.49,z,r,h,slate,stone);
    disc(x,h,z,r+.21,.41,white,stone);
    disc(x,h+.28,z,r*.91,.24,0x2e534d);
  }
  function skiff(x,z,a,size=1){
    const point=(u,y,v)=>[x+size*(u*cos(a)+v*sin(a)),y*size,z+size*(v*cos(a)-u*sin(a))];
    box(...point(0,.56,0),14*size,1.15*size,4.1*size,timber,wood,a);
    for(const s of sides){
      beam(...point(s*6.4,.68,0),...point(s*9,1.83,0),1.51*size,red,wood);
      beam(...point(-7,1.29,s*1.84),...point(7,1.29,s*1.84),.28*size,gold,brass);
      for(const q of sides)level(...point(s*3,1,q*1.72),.27*size,3.26*size,.27*size,red,wood);
      put('pole',...point(s*4,3.42,0),1.14*size,1.54*size,1.14*size,light,5);
      halo(...point(s*4,3.36,0),6*size,0xf0792d);
    }
    put('tile',...point(0,4.14,0),8.91*size,1.56*size,5.74*size,jade,3,a);
  }
  function performance(){
    const rand=random(638311);
    const {x,z}=citySites.byId.get('pavilion');
    // The stage itself belongs to the measured water pavilion.
    for(const s of sides){
      for(const n of [0,1]){
        const u=x+s*(42+n*23);
        for(const Z of [-43,-12,20]){
          poolIsland(u,Z,10.9);
          building(u,1.71,Z,19,16,n?3:2,turn,n?tile:jade,wine,light,5.76);
        }
      }
      building(x+s*15,0,65,15,14,2,0,jade,red,amber);
      row(rand,x+s*27,65,x+s*94,65,14,2);
    }
    buildStageBanks(work);
    for(const s of sides){
      const X=x+s*43;
      row(rand,X-30,-103,X+30,-103,17,2,jade);
      row(rand,X-31,-72,X+31,-72,12,2,tile);
      copse(rand,X-28,39,X+28,50,8,8,blush);
    }
    for(const X of [169,331])row(rand,X,-62,X,52,14,2);
    for(let i=0;i<36;i++){
      const X=x+Math.sin(i*1.42)*51,Y=9+rand()*24,Z=z+rand()*72;
      put('box',X,Y,Z,.71,1.26,.71,i%2?0xff9257:light,5);
      halo(X,Y,Z,5.2,0xc54d29);
    }
  }

  function canal(){
    const rand=random(19131);
    // A navigable canal runs between two tall continuous waterfronts.
    for(const X of [386,450,472,497,518]){
      const height=X===386||X===450?4:2;
      row(rand,X,-74,X,-15,16,height,jade);
      row(rand,X,-7,X,X===386||X===518?67:35,17,height,tile);
    }
    for(const [x,X] of [[375,402],[458,528]])row(rand,x,-104,X,-104,15,2);
    row(rand,437,67,506,67,10,2,jade);
    buildCanalWalks(work);
    for(const s of sides){
      const X=483+22*s;
      building(X,0,-13,21.1,17,3,0,tile,red,amber,6);
      disc(X,.28,51,1.21,.79,slate,stone);
      disc(X,.73,51,1.06,.164,gold,brass);
      put('shaft',X,8.165,51,.773,15.219,.773,wine,wood);
      put('pole',X,1.989,51,1.032,2.33,1.032,timber,wood);
      for(const y of [1.07,2.967,3.204,11.93,14.72])put('pole',X,y,51,1.112,.15,1.112,gold,brass);
      put('honey',X,15.281,51,3.134,.233,3.134,timber,wood);
      passageLantern(work,X,17,51,2.282,amber,gold);
      put('octRoof',X,18.944,51,3.762,.793,3.762,jade,brass);
      put('finial',X,19.874,51,.749,1.402,.749,gold,brass);
      for(const t of sides){
        beam(X,13.489,51,X+t*1.32,15.276,51,.213,red,wood);
        beam(X,13.489,51,X,15.276,51+t*1.32,.213,red,wood);
      }
    }
  }

  function quchi(){
    const rand=random(69039);
    const x=245,z=148;
    // The measured entrance looks north along the water from a low
    // landing. Keep the crosswalk behind that view and use both original
    // stone quays for the long walk under the arch, clear of the boats.
    function jetty(X,Z,X2,Z2,width,y){
      const {at,bar,L,a}=work.span(X,Z,X2,Z2);
      bar(y-.139,width-.04,.22,timber,wood);
      const count=Math.ceil(L/.285),pitch=L/count;
      for(let i=0;i<count;i++){
        box(...at((i+.5)*pitch,y-.027),pitch-.006,.054,width,
          i%3===1?0x98522d:0x874320,wood,a);
      }
      for(const side of sides){
        const v=side*(width/2-.073);
        bar(y-.043,.127,.126,wine,wood,v);
        bar(y+.023,.065,.017,gold,brass,v);
        const bays=Math.ceil(L/2.46);
        for(let i=0;i<=bays;i++){
          const u=.16+(L-.32)*i/bays;
          const [p,,q]=at(u,0,v);
          disc(p,y*.5-.055,q,.101,y+.29,timber,wood);
          disc(p,y+.093,q,.113,.04,gold,brass);
        }
      }
    }
    jetty(x,z+66.4,x,z+76.4,2.42,.362);
    for(let i=1;i<=2;i++){
      const h=.362*(1-i/3);
      level(x,0,z+76.4+(i-.5)*.38,2.42,h,.38,0x98522d,wood);
    }
    for(const s of sides){
      const X=x+s*6.77;
      jetty(x+s*1.2,z+75.4,x+s*5.29,z+75.4,1.91,.516);
      jetty(X,z+28.5,X,z+33.29,1.92,.694);
      for(let i=0;i<3;i++){
        const h=.649*(3-i)/4;
        level(X,0,z+79+(i+.5)*.36,2.57,h,.36,0x928779,stone);
        box(X,h-.045,z+79+(i+1)*.36,2.61,.064,.047,white,stone);
      }
    }
    // Keep the outer islands. The arched bridge, tea court and steps
    // are all part of the walkable garden on the same foundation.
    for(const s of sides){
      for(const v of [123,168,210]){
        const X=x+s*66;
        poolIsland(X,v,11.56);
        building(X,1.78,v,17,13.35,v===123?2:1,0,jade,wine,light);
      }
      copse(rand,x+s*47,99,x+s*81,106,11,12,pine);
    }
    skiff(328,154,.19,.94);
    for(const X of [182,330]){
      row(rand,X,105,X,134,12,2,jade,1);
      row(rand,X,179,X,218,12,2,tile,1);
    }
  }

  function seasons(){
    const rand=random(312707),x=458,z=159;
    const gardens=[[0xd1868a,0xb86482],[0x347758,0x69a967],[0xb85922,0xef8b38],[0xc1dbe6,0x8facc4]];
    // The four sides frame an open, single-tree court. Each corner corresponds
    // to a season. The existing walkable gallery still handles the 24 terms.
    for(let i=0;i<4;i++){
      const a=i*turn+PI/4;
      const X=x+cos(a)*51,Z=z+sin(a)*51;
      const X2=x+cos(a+turn)*51,Z2=z+sin(a+turn)*51;
      poolIsland(X,Z,16.73);
      for(let k=0;k<6;k++){
        const t=k*PI/3;
        grove(rand,X+cos(t)*12.3,Z+sin(t)*12.3,8+rand()*6,gardens[i][k%2],1.41);
      }
      if(i===0){
        // Leave the south bridge open between the two wings. The ridge
        // spans the threshold, but neither rail crosses the approach.
        gallery(X,Z,x+3.65,Z,2.2,8.1);
        gallery(x-3.65,Z,X2,Z2,2.2,8.1);
        box(x,6.59,Z,7.3,.49,8.1,wine,wood);
        put('tile',x,6.83,Z,7.64,2.11,10.61,tile,3);
        for(const s of sides)box(x,6.28,Z+s*3.378,7.3,.18,.27,gold,brass);
      }else gallery(X,Z,X2,Z2,2.2,8.1);
      building(X,2.2,Z,19,17,2,0,jade,timber,light,4.62);
    }
    deck(384,z,438,z,6.98,2.11,red,false);
    deck(x,z+17,x,225,7,2.18,red,false);
    for(const Z of [113,205]){
      for(const X of [403,514]){
        crag(X,Z,15,17,13,rand(),0x365261);
        copse(rand,X-8,Z-8,X+8,Z+8,6,11,pine);
      }
    }
    row(rand,393,91,517,91,12,2,jade);
    row(rand,391,223,450,223,10,1,tile);
    row(rand,465,223,527,223,10,1,tile);
  }
  performance();canal();
  work.landmark(buildChangleStation);
  work.place('quchi',()=>{quchi();seasons()});
}
