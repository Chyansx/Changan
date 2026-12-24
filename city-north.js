// The civic precincts sit beyond the two side bridges. Their locations are
// inferred. The palace, central approach and existing court stay in place.
function buildNorthWards(work){
  const {put,box,beam,halo,level,ring,lamp,deck,building,row,gallery,grove,copse,
    crag,random,sides,wood,stone,brass,ink,slate,rock,wine,red,timber,
    jade,tile,gold,amber,light}=work;
  const {PI,sin,cos}=Math,turn=PI/2;
  const forest=[0x263e44,0x203240,0x305453,0x263849];
  // Stone steps share a nose, rail and capped posts. The side stairs
  // against the gate plinth and the ones onto the jetties run at right angles.
  function bankStair(x,z,X,Z,lo,hi,w,n){
    const {at,L,bar}=work.span(x,z,X,Z),tread=L/n,dy=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const h=lo+(i+1)*dy;
      bar((lo+h-.27)*.5,w,h-lo+.09,slate,stone,0,i*tread,(i+1)*tread);
      bar(h-.053,w+.031,.106,i%4?0x917c76:0xa08d80,stone,0,i*tread,(i+1)*tread-.04);
    }
    for(const q of sides){
      const v=q*(w*.5-.29);
      for(const [h,r,c,m] of [[.17,.28,slate,stone],[.94,.098,wine,wood],
        [1.24,.152,red,wood],[1.34,.059,gold,brass]])
        beam(...at(0,lo+h,v),...at(L,hi+h,v),r,c,m);
      const count=Math.ceil(L/3);
      for(let j=0;j<=count;j++){
        const u=L*j/count,y=lo+(hi-lo)*j/count;
        for(const [h,d,r,c,m] of [[.685,1.504,.252,wine,wood],[.234,.437,.448,rock,stone],
          [1.455,.106,.381,gold,brass],[1.571,.146,.298,jade,wood]])
          box(...at(u,y+h,v),r,d,r,c,m);
      }
    }
  }
  function moatBank(s){
    const {wingZ,streetZ,south,width,rise,toe,head,edge}=palaceWharf;
    // Low stone returns sit under the first jetty and the promenade.
    // They retain the higher side canals without changing the bridge deck.
    const {basin:[,a,b,c],waterY}=palaceWharf;
    const z=(a+c)/2,base=waterY-.38;
    level(s*b,base,z,1.34,-base+.07,c-a+1.48,slate,stone);
    level(s*b,.07,z,1.51,.226,c-a+1.54,rock,stone);
    for(const v of [a,c])level(s*b/2,base,v,b,-base+.041,1.64,slate,stone);
    for(let i=0;i<12;i++){
      const v=a+(c-a)*(i+.5)/12;
      level(s*(b-.65),base,v,.833,.037-base,1.006,rock,stone);
      level(s*(b-.61),-.523,v,1.037,.164,1.246,timber,wood);
    }
    // The masonry below the southern walk carries both the railing
    // and the maple's stone bed down to the waterline.
    level(s*(b+16)*.5,base,edge+.41,b-16,rise-.225-base,1.062,slate,stone);
    level(s*25.85,base,edge-2.61,8.65,1.218-base,5.462,slate,stone);
    // The stair reaches just under the lip on each side of the guard tower.
    for(const [x,X] of [[21.33,24.03],[49.71,47.01]])
      bankStair(x*s,wingZ,X*s,wingZ,1.9905,3.14,2.923,6);
    const side=palaceLandings[0]-12;
    bankStair(s*(side+4.5),streetZ,s*side,streetZ,0,1.9905,6.6,10);
    for(const x of palaceLandings){
      const X=x*s;
      const branch=x===palaceLandings[0];
      deck(X,-249,X,-230,7.4,2.32,red,false,branch?[[s,0,4.1]]:[]);
      landing(X,-225,21.5,15.23,2.39,1,x===245);
    }
    for(const x of south){
      const X=x*s;
      bankStair(X,toe,X,head,0,rise,width,12);
      deck(X,x===south[0]?edge:head,X,-143,width,rise,red,false);
      landing(X,-148,24,12.7,2.36,-1,false);
    }
    // The promenade turns across the first jetty before descending to
    // the street. Its two rails end at the actual stair and deck posts.
    const start=16.56,end=south[0]-width*.5,far=end+width;
    const slab=(a,b,l,r)=>{
      const u=s*(a+b)*.5,v=(l+r)*.5;
      level(u,-.19,v,b-a,rise+.101,r-l,slate,stone);
      level(u,rise-.096,v,b-a,.101,r-l,0x998477,stone);
    };
    slab(start,end,edge,-125.06);
    slab(end,far,edge,head);
    level(16.384*s,1.79,-126.52,.626,.384,.952,rock,stone);
    function rail(x,z,X,Z,y=rise,between=false){
      const {L,at,bar}=work.span(x,z,X,Z);
      bar(y+.123,.399,.253,rock,stone);
      bar(y+1.052,.189,.146,red,wood);
      bar(y+1.144,.154,.046,gold,brass);
      const n=Math.ceil(L/2.914);
      for(let i=between?1:0;i<=(between?n-1:n);i++)box(...at(i*L/n,y+.656),.237,1.27,.237,wine,wood);
      work.near((x+X)/2,(z+Z)/2,d=>dockRail(d,x,z,X,Z,y,n,true,false,between));
    }
    function landing(x,z,w,d,y,f,upper){
      const l=w/2-.34,r=d/2-.37;
      level(x,-.32,z,w,y+.183,d,slate,stone);
      level(x,y-.169,z,w+.067,.169,d+.067,0x93827a,16);
      waterHall(x,y,z,f>0?21.08:21.98,f>0?14.82:11.77,upper);
      for(const side of sides){
        const u=x+side*l;
        rail(u,z-f*r,u,z+f*r,y,true);
        rail(u,z-f*r,x+side*3.697,z-f*r,y);
      }
      rail(x-l,z+f*r,x+l,z+f*r,y);
    }
    rail(s*start,edge+.289,s*(end+.29),edge+.289);
    rail(s*(far-.29),edge,s*(far-.29),head);
    rail(s*49.03,-125.35,s*(end+.29),-125.35);
  }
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
      moatBank(s);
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
  const waterHall=buildPalaceEnclosure(work);
  imperialGardens();tribunalGarden();work.landmark(buildYuheng);harbour();
  for(const plot of festivalTowers)buildFestivalTower(work,plot);
  // From the avenue to Xuandu's actual stone steps.
  deck(-98,415,-98,401,10.6,1.21,timber);
}
