// The civic precincts sit beyond the two side bridges. Their locations are
// inferred. The palace, central approach and existing court stay in place.
function buildNorthWards(work){
  const {put,box,beam,halo,level,disc,ring,lamp,deck,building,row,gallery,grove,copse,
    crag,random,sides,wood,stone,brass,plaster,ink,slate,rock,wine,red,timber,
    jade,tile,gold,amber,light}=work;
  const {PI,sin,cos}=Math,turn=PI/2;
  const forest=[0x263e44,0x203240,0x305453,0x263849];
  function imperialGardens(){
    const rand=random(764392);
    for(const s of sides){
      const at=x=>s*x;
      // Courtyard rows on each flank and a clear lane between the wings.
      gallery(at(113),-364,at(321),-364,0,7.6);
      if(s<0)gallery(at(159),-395,at(325),-395,0,6.6);
      else{
        const {x}=festivalTowers[1];
        gallery(159,-395,x-9,-395,0,6.6);
        gallery(x+9,-395,325,-395,0,6.6);
      }
      for(const x of [184,246,301]){
        work.hall(at(x),0,-334,44,3,false);
        for(const q of sides)grove(rand,at(x+q*17),-355,10.86,forest[2]);
      }
      for(const x of [193,252,304]){
        const X=at(x);
        const w=x===304?34:44;
        level(X,0,-494,w+2,2.52,87,slate,stone);
        level(X,2.51,-494,w+2.32,.47,87.26,rock,stone);
        building(X,2.98,-518,w-2,22,2,0,jade,wine,amber,5.76);
        building(X,2.98,-461,w-4,19,1,0,tile,red,light,5.76);
        for(const q of sides){
          gallery(X+q*(w/2-3),-509,X+q*(w/2-3),-471,2.98,5.2,jade);
          grove(rand,X+q*7,-487,9,0x885643,3.04);
        }
      }
      row(rand,at(160),-559,at(326),-559,17,2);
      row(rand,at(32),-558,at(142),-558,19,2,jade);
      for(let k=0;k<7;k++){
        lamp(at(154+29*k),0,-387,4.15);
        lamp(at(149+29*k),0,-540,4.15);
      }
      for(const Z of [-509,-474,-436,-315,-283]){
        building(at(343),0,Z,11,14,3,0,tile,wine,light);
      }
      // Moored landing pavilions and walkways break up the long empty banks.
      for(const x of palaceLandings){
        const X=at(x);
        deck(X,-249,X,-230,7.4,2.32,red,false);
        level(X,0,-225,21.5,2.39,15.23,rock,stone);
        building(X,2.4,-225,19.7,13.6,x===245?2:1,0,tile,wine,amber);
        for(const q of sides)lamp(X+q*8,2.42,-219,3.71);
      }
      for(const x of [65,183,295]){
        const X=at(x);
        deck(X,-127,X,-143,7.1,2.31,red,false);
        level(X,0,-148,24,2.3,12.7,slate,stone);
        building(X,2.35,-148,20.54,10.8,1,0,tile,red,amber);
      }
    }
    building(0,0,-553,40,23,2,0,jade,wine,light);
    for(const s of sides)gallery(23*s,-532,144*s,-532,.5,6.55);
  }

  function tribunal(){
    const rand=random(20917),x=-451,z=-487;
    // The dark mirror is the south face of the tall hall. A second pair of
    // shorter watch roofs marks the courtyard entrance in the forest.
    level(x,0,z+10,113,5.7,100,slate,stone);
    level(x,5.7,z+10,115,.56,102,rock,stone);
    for(const s of sides){
      level(x+s*33,0,z+64,46,5.7,9,slate,stone);
      level(x+s*33,5.7,z+64,47,.56,10,rock,stone);
    }
    level(x,6.26,z,68,47,45,0x827581,plaster);
    level(x,51.4,z,75,4,48,red,wood);
    level(x,53.41,z,76,1.76,49,amber,2);
    put('tile',x,55.46,z,82,12.31,57,jade,3);
    box(x,67.8,z,52,.67,.91,gold,brass);
    const front=z+23.2;
    level(x,9.17,front,46,39,2.32,0x466477,stone);
    for(const s of sides){
      const X=x+s*24.8;
      level(X,6,front,3.4,46.71,3.42,red,wood);
      level(X-s*2.6,8,front+1.26,1.21,41,.59,gold,brass);
      level(x+s*53,6,z+12,4.31,9.46,105,rock,stone);
      gallery(x+s*51,z-28,x+s*51,z+54,15,6.4,jade);
      gallery(x+s*16,z+62,x+s*55,z+62,13,7.7,jade);
      level(x+s*33,6,z+62,39,7,6.62,slate,stone);
      level(x+s*11,0,z+64,10,18,13,rock,stone);
      building(x+s*11,18,z+64,15,15,1,0,jade,red,light,4.31);
      building(x+s*36,6.3,z+29,17,16,2,0,jade,red,amber);
      for(const Z of [-302,-339,-367,-394])lamp(-462+s*9,0,Z,4.22);
    }
    for(const j of [0,1]){
      const R=14.32-j*3.47;
      ring(x,29,front+1.38,R,j?gold:light,j?brass:1);
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      box(x+sin(a)*6.1,29+cos(a)*6.1,front+1.62,2.61,8.66,.63,0xf4d49a,1,0,-a);
    }
    halo(x,29,front+2.23,41,0xeeb868);
    level(x,16.13,z+64,19,2,8.39,red,wood);
    for(let i=0;i<15;i++)level(x,0,z+78-i*1.14,18,(i+1)*.42,1.17,rock,stone);
    // Circular archive behind the hall.
    for(let i=0;i<3;i++){
      disc(x,5+i*8,z-64,17-i*2,9,wine,wood);
      disc(x,7+i*8,z-64,17.3-i*2,2,amber,2);
      put('skirt',x,11+i*8,z-64,41-i*4,4,41-i*4,jade);
    }
    put('spire',x,35,z-64,34,16,34,jade);
    for(const [a,b,A,B,n] of [[-526,-561,-511,-397,45],[-392,-557,-377,-395,51],
      [-511,-408,-469,-391,19],[-432,-418,-387,-395,19],[-525,-367,-480,-277,44],
      [-418,-369,-383,-348,14],[-417,-305,-383,-282,17],[-507,-575,-471,-538,18],[-427,-574,-390,-536,19]])
      copse(rand,a,b,A,B,n,15,forest);
    building(-410,0,-325,30,24,4,0,jade,wine,amber,6.41);
    deck(-457,-264,-457,-248,7,2);
  }

  function monastery(){
    const rand=random(40215),x=447;
    // A gate over the stream, the front court, then a rock cleft and the
    // circular stone relief. The high ground stays behind the monastery.
    for(const s of sides){
      for(let i=0;i<6;i++){
        const X=x+s*(17+6*i);
        crag(X,-549+rand()*22,23+rand()*15,32+rand()*51,23+rand()*12,rand()*.38,0x3b5264);
      }
      copse(rand,x+s*58,-535,x+s*78,-405,64,16,forest);
      copse(rand,x+s*14,-525,x+s*49,-497,16,10,forest);
      building(x+s*39,1,-476,26,19,1,turn,jade,wine,light,5.8);
      building(x+s*32,1,-443,27,16,1,0,jade,wine,amber);
      gallery(x+s*51,-493,x+s*51,-441,1,5.33);
      for(const z of [-454,-470,-489])grove(rand,x+s*19,z,9.51,0x5c704d,1);
    }
    level(x,.11,-464,107,1.09,65,rock,stone);
    deck(x,-400,x,-434,11.21,1.21,timber);
    for(const s of sides){
      level(x+s*5,-.1,-435,1.19,7.27,1.33,red,wood);
      gallery(x+s*7,-435,x+s*51,-435,.34,4.3,jade);
      lamp(x+s*7,1.21,-415,3.64);
    }
    put('tile',x,7.1,-435,19,4.29,9.6,jade,3);
    building(x,1.23,-469,32,25,2,0,jade,timber,light,6.41);
    level(x,.12,-518,29,31,13,0x384c5b,stone);
    ring(x,19,-510.9,12.63,light);
    ring(x,19,-510.7,11.62,0xa2e5d4);
    for(const s of sides){
      for(let j=0;j<12;j++){
        const point=a=>[x+s*5.57*sin(a),19+s*(5.57+5.57*cos(a)),-510.42];
        beam(...point(j*PI/12),...point((j+1)*PI/12),.59,amber,1);
      }
      put('pole',x,19+s*5.57,-510.41,3,.4,3,s===1?light:ink,1,0,0,turn);
    }
    halo(x,19,-510,48,0x67c4ac);
    deck(x,-491,x,-509,6.4,1.19,jade);
  }

  function harbour(){
    const rand=random(8329);
    deck(-535,-121,-458,-121,9,2.33);
    deck(-448,-121,-378,-121,9,2.33);
    level(-453,0,-121,10.1,2.33,9.1,rock,stone);
    for(const x of [-506,-474,-437,-399]){
      deck(x,-125,x,-188,7,2.3,red,false);
      level(x,0,-187,19,2.3,14,slate,stone);
      building(x,2.32,-185,16,13,1,0,jade,wine,light,5.1);
      for(let i=0;i<3;i++){
        const X=x+10,Z=-137-i*17;
        box(X,.58,Z,6.9,1.31,14.3,timber,wood);
        box(X,1.84,Z,5.66,1.84,11.93,0x87422e,wood);
        put('tile',X,2.76,Z,12.26,1.74,6.49,jade,3,turn);
        box(X,3.29,Z+6.71,.81,1.52,.81,light,5);
      }
    }
    for(const z of [-243,-225]){
      deck(-527,z,-382,z,8,2.23,red,false);
      row(rand,-521,z,-471,z,12,2,jade,2.23);
      row(rand,-443,z,-383,z,12,2,tile,2.23);
    }
    deck(-457,-249,-457,-215,9,2.24);
    deck(-397,-248,-397,-226,6.2,2.24);
  }
  buildPalaceEnclosure(work);
  imperialGardens();tribunal();work.landmark(buildYuheng);harbour();
  for(const plot of festivalTowers)buildFestivalTower(work,plot);
  work.place('temple',monastery);
}
