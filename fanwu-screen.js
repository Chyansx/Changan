// The back wall belongs to the register, not to the drum. Light passes
// through the tall slats above the tightly nested case doors.
function fanwuScreen(work){
  const {T,geo,put,mat,box,turned,sides}=work;
  const {PI,cos}=Math,{back,top}=fanwuPlan.desk;
  const red=0x693628,wood=0x503b34,ebony=0x30282a,green=0x2c5446,pine=0x163933;
  const sage=0x567465,brass=0xba8c51,edge=0xd7ae69,iron=0x765335;
  const {jadePaint,lacquer,steel,gilt}=mat;
  const x=-.539,w=5.046,z=back+.118;
  const {lay}=courtBay(work,x,z,0);
  box(x,1.47,z-.061,w,2.933,.23,pine,jadePaint);
  for(const [h,width,H,t,C,K]of [[.113,.09,.186,.477,ebony,mat.blackwood],
    [.221,.071,.064,.366,brass,gilt],[1.065,.031,.057,.287,iron,steel],
    [2.647,.06,.16,.291,wood,lacquer],[2.771,.19,.11,.353,iron,steel],
    [2.876,.196,.044,.381,brass,gilt],[3.041,.101,.28,.296,green,jadePaint],
    [3.193,.159,.081,.355,brass,gilt],[3.298,.225,.111,.381,ebony,mat.blackwood],
    [5.534,.376,.317,.474,green,jadePaint],[5.733,.524,.118,.565,brass,gilt],
    [5.829,.693,.116,.695,pine,jadePaint]]){
    lay('rail',0,h,0,w+width,H,t,C,K);
  }
  for(const s of sides){
    const u=s*(w*.5-.046);
    lay('stile',u,2.797,-.016,.21,5.568,.337,wood,lacquer);
    lay('stile',u,2.856,.16,.126,5.341,.052,green,jadePaint);
    for(const k of sides)lay('stile',u+k*.071,3.175,.179,.017,4.508,.037,brass,gilt);
    for(const y of [.353,2.938,5.295]){
      lay('plate',u,y,.011,.262,.284,.442,iron,steel);
      lay('plate',u,y-.085,.014,.274,.046,.47,brass,gilt);
    }
    fanwuKey(lay,u+s*.024,3.264,.242,-s,-1,.265,edge,gilt,.058);
    fanwuKey(lay,u-s*.164,2.773,.221,-s,-1,.204,brass,gilt,.048);
    fanwuKey(lay,u-s*.455,3.18,.209,-s,-1,.11,iron,gilt,.053);
    for(const side of sides)lay('stile',u+s*.156,3.029+side*.328,.135,.063,.316,.136,green,jadePaint);
  }
  // Small fitted drawers sit behind three successive returns. The centre
  // doors share one recessed seam; their handles sit on separate bosses.
  const width=1.503;
  for(const i of [-1,0,1]){
    const u=i*1.561;
    lay('plate',u,1.425,.068,width,2.331,.088,ebony,mat.blackwood);
    lay('plate',u,1.435,.116,width-.089,2.267,.049,i===0?green:pine,jadePaint);
    for(const q of sides){
      const a=u+q*.357;
      lay('plate',a,1.854,.146,.649,1.158,.044,0x272522,mat.blackwood);
      lay('plate',a,1.865,.163,.571,1.054,.024,i===0?0x2e453f:0x323f3b,jadePaint);
      lay('stile',u+q*.713,1.817,.151,.043,1.471,.073,iron,gilt);
      for(const t of sides){
        const v=a+t*.282;
        lay('stile',v,1.851,.182,.022,1.042,.021,iron,gilt);
        lay('rail',a,1.851+t*.524,.188,.591,.031,.029,brass,gilt);
        if(i===0||q===i)fanwuKey(lay,v,1.851+t*.517,.205,-t,-t,.114,brass,gilt,.022);
      }
      lay('plate',u+.121*q,1.781,.196,.113,.188,.051,iron,steel);
      lay('bead',u+.12*q,1.82,.228,.058,.063,.067,brass,gilt);
      lay('ring',u+.12*q,1.783,.249,.074,.086,.173,edge,gilt);
    }
    for(let j=0;j<3;j++)for(let l=0;l<5;l++){
      const a=u+(l-2)*.276,y=.454+j*.264;
      lay('plate',a,y,.145,.253,.236,.064,(l+j)%3?wood:ebony,lacquer);
      lay('plate',a,y+.021,.182,.122,.092,.013,iron,gilt);
      lay('bead',a,y+.015,.192,.031,.034,.031,brass,gilt);
    }
    // The lintels step into one another at the mullions. Their dark
    // recessed timber remains exposed through the cut bronze returns.
    for(const s of sides){
      const a=u+s*.622;
      fanwuKey(lay,a,2.558,.221,-s,-1,.104,brass,gilt,.032);
      lay('plate',u+s*.722,2.517,.2,.119,.132,.044,green,jadePaint);
      lay('bead',u+s*.722,2.517,.234,.046,.046,.027,brass,gilt);
      lay('stile',u+s*.473,2.483,.193,.031,.138,.027,iron,steel);
      lay('rail',u+s*.366,2.434,.188,.224,.029,.043,brass,gilt);
      lay('stile',u+s*.267,2.474,.197,.032,.103,.036,brass,gilt);
      lay('rail',u+s*.329,2.518,.198,.148,.03,.041,iron,gilt);
      fanwuKey(lay,u+s*.682,2.389,.194,-s,-1,.062,sage,steel,.025);
    }
    lay('rail',u,2.559,.173,.937,.047,.063,iron,steel);
    lay('rail',u,2.59,.188,.947,.015,.047,brass,gilt);
    lay('rail',u,2.489,.181,.511,.024,.043,brass,gilt);
    lay('plate',u,2.486,.22,.072,.072,.053,sage,steel,PI/4);
  }
  geo.fwHighPaper=new T.BoxGeometry();
  lay('fwHighPaper',0,4.427,-.071,w-.087,2.428,.093,0xffe8dd,mat.backlight);
  for(let j=-12;j<=12;j++){
    lay('stile',j*.185,4.413,.056,j%4?.054:.094,2.194,.138,j%4?0x987260:wood,lacquer);
    if(j%4===0)lay('stile',j*.185,4.413,.128,.029,2.192,.017,iron,gilt);
  }
  for(const u of sides)for(const v of sides)fanwuKey(lay,u*2.338,4.366+v*.98,.157,-u,-v,.194,iron,gilt,.039);
  // The central suspended notice is read from inside the service aisle.
  for(const s of sides){
    put('rod',-.364+s*.948,3.674,-2.443,.028,.531,.027,iron,steel);
    put('stile',-.364+s*1.164,3.906,-2.439,.049,.655,.186,brass,gilt);
  }
  put('rail',-.364,4.061,-2.27,2.373,.742,.157,ebony,mat.blackwood);
  put('rail',-.364,4.061,-2.176,2.281,.677,.048,iron,gilt);
  put('panel',-.364,4.061,-2.148,2.18,.616,1,0xffffff,mat.sign);
  // The attendant's small green drawer chest occupies the back niche.
  // No standing figure is needed to hide the reverse or the clerk's side.
  const rack=courtBay(work,.377,-2.193,.017);
  rack.lay('plate',0,.693,.02,1.92,1.387,.586,green,jadePaint);
  for(const [y,h]of [[.102,.064],[.682,.039],[1.051,.036],[1.392,.079],[1.472,.037]]){
    rack.lay('rail',0,y,.053,2.007,h,.663,y===1.392?sage:iron,y===1.392?jadePaint:gilt);
  }
  for(const v of sides){
    rack.lay('stile',v*.944,.763,.363,.069,1.421,.076,brass,gilt);
    rack.lay('stile',v*.58,1.598,-.191,.059,.415,.071,brass,gilt);
    fanwuKey(rack.lay,v*.527,1.694,-.139,-v,-1,.104,edge,gilt,.04);
    for(const h of [.437,.864,1.221]){
      rack.lay('rail',v*.466,h,.323,.871,.233,.061,pine,jadePaint);
      rack.lay('plate',v*.466,h,.367,.076,.102,.046,brass,gilt);
    }
  }
  rack.lay('rail',0,1.608,-.208,1.184,.319,.077,green,jadePaint);
  rack.lay('rail',0,1.772,-.19,1.31,.041,.124,brass,gilt);
  // Receipt rolls, viewed mostly end on between the two right uprights.
  turned('fwRegisterRoll',[[.009,-.5],[.037,-.5],[.04,-.49],[.04,.49],[.037,.5],[.009,.5]],14);
  for(const [u,d,h,wide,n]of [[2.471,-2.595,top,.682,4],[-2.936,-2.312,top,.413,2]]){
    const B=courtBay(work,u,d,-.027);
    const high=.185*n;
    B.lay('rail',0,h+.017,0,wide,.034,.395,ebony,mat.blackwood);
    if(u>2)B.lay('plate',0,top*.5,0,wide,top,.417,wood,lacquer);
    for(const k of sides)B.lay('stile',k*(wide/2-.015),h+high/2+.046,0,.039,high+.103,.339,wood,lacquer);
    for(let j=0;j<=n;j++){
      const y=h+.046+j*.185;
      B.lay('rail',0,y,0,wide+.044,.034,.353,j===n?iron:wood,j===n?gilt:lacquer);
      if(j===n)continue;
      for(let l=0;l<5;l++){
        if((3*l+j)%7===1)continue;
        const len=wide*(.704+.186*cos(l*1.805+j*2.964));
        const z=l<4?-.125+l*.084:.042,Y=y+(l===4?.127:.057);
        B.lay('fwRegisterRoll',.013,Y,z,1,len,1,l%3?0xecd6ae:0xd6bb98,mat.paper,PI/2);
        B.lay('pole',.003,Y,z,.083,.024,.083,j%2?red:iron,lacquer,PI/2);
      }
    }
  }
}
