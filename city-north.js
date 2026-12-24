// The civic precincts sit beyond the two side bridges. Their locations are
// inferred. The palace, central approach and existing court stay in place.
function buildNorthWards(work){
  const {put,box,beam,halo,level,ring,lamp,deck,building,row,gallery,grove,copse,
    crag,random,sides,wood,stone,brass,ink,slate,rock,wine,red,timber,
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

  function tribunalGarden(){
    // Keep the lamp walk and the outer stands of pine. Court, stairs,
    // watchtowers and archive come from the shared site models.
    for(const s of sides)for(const z of [-302,-339,-367])lamp(-462+s*9,0,z,4.22);
    const rand=random(20917);
    for(const [a,b,A,B,n] of [[-539,-570,-530,-388,35],[-381,-560,-375,-398,24],
      [-525,-367,-480,-277,44],[-418,-369,-383,-348,14],[-417,-305,-383,-282,17],
      [-509,-575,-488,-541,18],[-416,-574,-386,-539,19]])copse(rand,a,b,A,B,n,15,forest);
    building(-410,0,-325,30,24,4,0,jade,wine,amber,6.41);
    deck(-457,-264,-457,-248,7,2);
  }

  function harbour(){
    const rand=random(8329);
    const piers=[-506,-474,-437,-399],width=7;
    for(const [west,east] of [[-535,-458],[-448,-378]]){
      const joins=piers.filter(x=>x>west&&x<east).map(x=>[-1,x-west,width]);
      deck(west,-121,east,-121,9,2.33,red,true,joins);
    }
    level(-453,0,-121,10.1,2.33,9.1,rock,stone);
    for(const x of piers){
      deck(x,-125,x,-188,width,2.3,red,false);
      for(const s of sides){
        const u=x+s*(width/2-.29);
        level(u,2.32,-125.13,.671,.34,.714,slate,stone);
        level(u,3.817,-125,.63,.109,.63,gold,brass);
      }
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
  imperialGardens();tribunalGarden();work.landmark(buildYuheng);harbour();
  for(const plot of festivalTowers)buildFestivalTower(work,plot);
  // From the avenue to Xuandu's actual stone steps.
  deck(-98,415,-98,401,10.6,1.21,timber);
}
