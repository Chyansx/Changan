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
    const x=245,z=-18;
    // The proscenium and two open fans face the southern approach.
    for(const [r,y,h,c] of [[26,1,2,slate],[25,2.05,.38,gold],[24,3,1.59,wine],
      [24.41,3.96,.19,amber],[18,4.44,1.16,red],[18.32,5.07,.22,light]])
      disc(x,y,z,r,h,c,wood);
    building(x,2,z-19,47,21,2,0,jade,red,amber,7.51);
    put('pole',x,19,z-6,22,1.61,22,0xfda352,2,0,0,turn);
    ring(x,19,z-5.11,11.4,light);
    halo(x,18,z-4.6,37,0xc2431c);
    for(const s of sides){
      const X=x+17*s;
      const Z=z+2;
      for(let i=0;i<11;i++){
        const a=(i-5)*.251+s*.49,r=15.4+2.1*cos(i*1.41);
        const tip=[X+sin(a)*r,5.38+cos(a)*r,Z];
        beam(X,5,Z,...tip,1.01,i%2?gold:red,brass);
        box(X+sin(a)*r*.757,5.33+cos(a)*r*.757,Z,3.25,r*.46,.75,i%2?0xbf4755:0xe26a4c,wood,0,-a);
        put('ball',...tip,1.9,1.9,1.9,i%2?amber:light,1);
      }
      for(const n of [0,1]){
        const u=x+s*(42+n*23);
        for(const Z of [-43,-12,20]){
          poolIsland(u,Z,10.9);
          building(u,1.71,Z,19,16,n?3:2,turn,n?tile:jade,wine,light,5.76);
        }
        gallery(u-10*s,-49,u-10*s,37,1.2,5.6);
      }
      deck(x+s*28,46,x+s*28,-44,5.31,1.49);
      deck(x+s*28,28,x+s*8,28,6.3,1.49);
      building(x+s*15,0,65,15,14,2,0,jade,red,amber);
      row(rand,x+s*27,65,x+s*94,65,14,2);
    }
    deck(x,56,x,6,13,2.46);
    for(let i=0;i<8;i++)box(x,2.46+.32*i,11-i*.95,12,.52,1.13,white,stone);
    for(const s of sides){
      const X=x+s*43;
      row(rand,X-30,-103,X+30,-103,17,2,jade);
      row(rand,X-31,-72,X+31,-72,12,2,tile);
      copse(rand,X-28,39,X+28,50,8,8,blush);
    }
    for(const X of [169,331])row(rand,X,-62,X,52,14,2);
    for(const [X,Z,A] of [[232,21,1.5],[260,37,-1.3],[249,-60,1.51]])skiff(X,Z,A,.86);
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
    for(const X of [405,439]){
      gallery(X,-76,X,32,1,5.7,jade);
      for(const z of [-56,21])building(X,4.3,z,13.3,12,3,0,jade,red,light);
    }
    for(const z of [-11,40]){
      deck(402,z,442,z,7,1.09,red);
      gallery(401,z,444,z,1.16,6.43,jade);
    }
    for(const z of [6,-33,-59,-104])skiff(422,z,turn,1.1);
    skiff(465,51,.01,.91);
    for(const s of sides){
      const X=483+22*s;
      building(X,0,-13,21.1,17,3,0,tile,red,amber,6);
      level(X,.52,51,1.2,19,1.2,red,wood);
      box(X,17,51,2.84,3.52,2.84,amber,5);
      halo(X,17,51,12,0xe5751b);
    }
  }

  function quchi(){
    const rand=random(69039);
    const x=245,z=193;
    // A rising arch over the southern channel. Its underwater half is
    // supplied by the same reflection camera as the palace moat.
    function arch(r,angle,Z=z){
      return [x+cos(angle)*r,1.13+sin(angle)*r*.9,Z];
    }
    const n=28;
    for(let i=0;i<n;i++){
      const a=PI*i/n,b=PI*(i+1)/n;
      // Extend both ends into the neighbouring wedge to close the splayed
      // hairline gaps visible from the low landing by the south wall.
      beam(...arch(27,a-.01),...arch(27,b+.01),7.8,0xe2c6a1,stone);
      for(const r of [23.4,30.8]){
        for(const s of sides)beam(...arch(r,a,z+s*3.87),...arch(r,b,z+s*3.87),.65,gold,brass);
      }
    }
    for(const s of sides){
      const X=x+s*33;
      poolIsland(X,z,13.46);
      building(X,1.56,z,18,13,1,0,jade,red,light,5.4);
      deck(X,z,x+s*73,z,5.9,1.51);
      gallery(X+s*12,z,X+s*39,z,1.61,5.21,jade);
      for(const dz of [-12,12])grove(rand,X,z+dz,8.87,blush[1]);
      for(const d of [4,9]){
        beam(x+s*d,26,z,x+s*d,18+d*.31,z,.21,gold,brass);
        lamp(x+s*d,16+d*.31,z,2.62);
      }
    }
    building(x,25.42,z,19,13,1,0,jade,timber,light,5.33);
    put('spire',x,37.7,z,16,14.92,16,jade);
    disc(x,45.54,z,.51,2.7,gold,brass);
    for(const s of sides){
      for(const [u,v,w,h] of [[21,113,15,31],[32,108,19,44],[42,124,15,25],[54,108,17,18]]){
        crag(x+s*u,v,w,h,17,rand(),0x375462);
      }
      for(const [u,v,r] of [[27,148,15],[44,157,11],[59,148,8],[12,159,8]]){
        poolIsland(x+s*u,v,r);
        const g=rand()>.6?blush:pine;
        grove(rand,x+s*u,v-1,11.6,g[2],1.52);
      }
      for(let i=0;i<29;i++){
        const pt=t=>[x+s*(6+56*t),1.91,155+Math.sin(t*PI*2.36)*7];
        beam(...pt(i/29),...pt((i+1)/29),1.32,cyan,1);
      }
      for(const v of [123,168,210]){
        const X=x+s*66;
        poolIsland(X,v,11.56);
        building(X,1.78,v,17,13.35,v===123?2:1,0,jade,wine,light);
      }
      copse(rand,x+s*47,99,x+s*81,106,11,12,pine);
    }
    poolIsland(x,118,19.51);
    put('pole',x,16,110,36,2.92,36,0xf9ae4a,1,0,0,turn);
    ring(x,16,111.67,18.52,light);
    for(let i=-7;i<=7;i++){
      const a=i*.188;
      beam(x,15,112,x+sin(a)*18,15+cos(a)*18,112,.47,gold,brass);
    }
    halo(x,19,113,49,0xe49537);
    building(x,1.82,123,24,16,1,0,jade,timber,light,5.91);
    skiff(x,179,turn,.91);skiff(x+8,210,1.37,.82);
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
    poolIsland(x,z,20.31,1.81);
    grove(rand,x,z,23.81,0xea7337,2.21);
    halo(x,11.61,z,27,0xff8a31);
    for(let i=0;i<4;i++){
      const a=i*turn+PI/4;
      const X=x+cos(a)*51,Z=z+sin(a)*51;
      const X2=x+cos(a+turn)*51,Z2=z+sin(a+turn)*51;
      poolIsland(X,Z,16.73);
      for(let k=0;k<6;k++){
        const t=k*PI/3;
        grove(rand,X+cos(t)*12.3,Z+sin(t)*12.3,8+rand()*6,gardens[i][k%2],1.41);
      }
      gallery(X,Z,X2,Z2,2.2,8.1);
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
