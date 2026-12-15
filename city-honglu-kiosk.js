// At the back of the waiting benches a low case for incoming papers
// faces the outside aisle. Its worktop runs past the end of the shelter.
function buildCourtRecords(work,roof){
  const {sides,wood,brass,stone,rock,slate,timber,wine,red}=work;
  const {frame,lamp,bracket}=breweryStock(work);
  const {sin,cos,PI}=Math,a=-.642;
  const [x,,z]=frame(-252,146,a)(0,0,28.407);
  const wall=frame(x,z,a),deck=1.18,top=2.304;
  const elm=0x56332b,sea=0x225251,leaf=0xb97c42,gold=0xe8b867,ink=0x282639,flax=0xf2cf92;
  const [X,,Z]=wall(-5.814,0);
  const post=7.949;
  roof(X,Z,post,5.666,1.137,3.346,a);
  work.box(...wall(-5.814,post-.351),4.348,.482,2.124,timber,wood,a);
  for(const u of [-7.564,-4.065])for(const s of sides){
    const [U,,V]=wall(u,0,s*.739);
    work.put('shaft',U,(deck+post)*.5,V,.245,post-deck,.245,red,wood);
    work.put('socket',U,deck+.211,V,.518,.422,.518,rock,stone);
    work.put('collar',U,deck+.479,V,.316,.117,.316,leaf,brass);
    work.near(U,V,d=>bracket(d,U,post-.557,V,a+(s<0?PI:0),.906));
  }
  // A rolled bamboo shade over the corner of the records booth. The
  // journals rest on two knees projecting from the west gallery.
  const roller=frame(-273.476,163.487,-.134);
  work.put('shaft',...roller(0,11.293),2.296,4.912,2.296,0xd9d2b7,46,-.134,PI/2);
  work.box(...roller(0,12.617),5.627,.341,2.864,elm,wood,-.134);
  for(const s of sides){
    const u=s*2.413;
    work.beam(-277.51,9.467,163.197,...roller(u,10.14),.344,timber,wood);
    work.box(...roller(u,11.478),.258,2.558,2.493,wine,wood,-.134);
    work.put('collar',...roller(u,11.293),2.386,.196,2.386,sea,brass,-.134,PI/2);
    work.put('bead',...roller(u+s*.147,11.293),.48,.592,.606,leaf,brass);
  }
  work.near(-273.476,163.487,d=>{
    for(const u of [-2.146,-1.081,.047,1.193,2.163]){
      d.put('collar',...roller(u,11.293),2.335,.126,2.335,0x284748,wood,-.134,PI/2);
      d.put('collar',...roller(u-.092,11.293),2.342,.025,2.342,leaf,brass,-.134,PI/2);
    }
    for(const s of sides){
      d.put('filet',...roller(0,12.733,s*1.426),5.76,.112,.104,leaf,brass,-.134);
      bracket(d,...roller(s*2.401,10.019,.282),-.134,1.143);
    }
  });
  // Bracketed paper lamps frame the approach from the east end of the
  // writing counter. The crosspiece turns back over the side passage.
  const lintel=frame(-258.83,174.722,-PI/2);
  const run=(u,y,v,w,h,b,c,m=wood)=>work.put('filet',...lintel(u,y,v),w,h,b,c,m,-PI/2);
  for(const s of sides){
    const v=s*.832;
    run(.271,5.06,v,.415,7.777,.407,wine);
    run(.271,1.361,v,.638,.581,.581,slate,stone);
    run(.271,5.546,v,.588,.537,.533,sea);
    run(.271,7.375,v,.412,.141,.459,leaf,brass);
    run(-.45,7.619,v,2.197,.537,.558,elm);
    run(-.084,6.782,v,1.252,.392,.532,timber);
    run(-.222,6.459,v,1.132,.241,.597,sea);
    run(-.909,6.411,v,.481,.341,.598,sea);
    run(-1.221,6.218,v,.316,.388,.594,sea);
    run(-1.42,6.018,v,.348,.218,.596,sea);
    run(-.571,5.824,v,1.746,.389,.51,wine);
    run(-1.052,5.626,v,.519,.433,.48,elm);
    run(-1.22,5.528,v,.438,.178,.398,sea);
    work.beam(...lintel(.251,6.372,v),...lintel(-.667,7.398,v),.261,timber,wood);
    work.near(-258.83,174.517,d=>{
      const bar=(u,y,w,h,m=leaf)=>d.put('filet',...lintel(u,y,v+s*.298),w,h,.049,m,brass,-PI/2);
      bar(-.916,6.528,.425,.041);bar(-1.096,6.421,.039,.218);
      bar(-1.217,6.321,.284,.038);bar(-1.343,6.186,.042,.286);
      bar(-1.454,6.053,.261,.043);
      for(const y of [5.741,7.54]){
        bar(-.605,y,1.323,.048);bar(-1.244,y+.071,.05,.187);
        bar(-.981,y+.139,.551,.047);bar(-.716,y+.203,.049,.173);
        bar(-.441,y+.242,.604,.046);
      }
      const u=s<0?-1.132:-1.346,H=s<0?4.758:4.933;
      const radius=s<0?.146:.161,b=s<0?.489:.514;
      d.beam(...lintel(u,5.56,v),...lintel(u,H+b*.5,v),.031,leaf,brass);
      // Rolled paper around eight fine split-cane stays; a cap, turned
      // ferrule and lower shoe hold the two long pendant cords.
      d.put('courtShade',...lintel(u,H,v),radius*2,b,radius*2,0x95703b,5);
      for(let j=0;j<8;j++){
        const t=PI/4*j;
        const at=(a,r)=>lintel(u+cos(t)*r*radius,H+a*b,v+sin(t)*r*radius);
        d.beam(...at(-.462,.85),...at(0,1),.012,elm,wood);
        d.beam(...at(0,1),...at(.463,.86),.012,elm,wood);
      }
      for(const k of sides){
        d.put('collar',...lintel(u,H+k*b*.475,v),1.746*radius,.045,1.746*radius,sea,brass);
        d.put('shaft',...lintel(u,H+k*b*.531,v),1.292*radius,.054,1.292*radius,leaf,brass);
      }
      for(const k of sides){
        const v0=v+k*.668*radius;
        d.beam(...lintel(u,H-.52*b,v0),...lintel(u+.133,H-1.467,v0-.082*k),.014,leaf,brass);
        d.put('courtFringe',...lintel(u+.133,H-1.441,v0-.082*k),.08,.396,.079,0x643542,42);
      }
    });
  }
  run(-.009,8.471,0,2.95,1.267,2.674,0x462934);
  run(-.009,9.161,0,3.15,.177,2.791,sea);
  roof(-258.842,174.72,9.278,3.377,1.311,3.58,-PI/2);
  for(const u of [-5.261,-2.039]){
    work.put('filet',...wall(u,deck+.134),3.338,.268,1.139,slate,stone,a);
    work.put('filet',...wall(u,1.841),3.133,.836,.919,wine,wood,a);
    work.put('filet',...wall(u,top-.056),3.443,.112,1.169,elm,30,a);
    work.near(x,z,d=>{
      for(const s of sides){
        const face=a+(s<0?PI:0),[X,,Z]=wall(u,0,.462*s),p=frame(X,Z,face);
        d.put('filet',...p(0,1.492),3.197,.081,.094,leaf,brass,face);
        d.put('filet',...p(0,2.157),3.197,.091,.143,sea,brass,face);
        for(let j=-1;j<=1;j++){
          const k=j*.991;
          d.put('tablet',...p(k,1.828,.032),.964,.597,.097,red,wood,face);
          d.put('brocade',...p(k,1.827,.086),.863,.481,1,sea,11,face);
          d.put('tablet',...p(k,1.917,.099),.192,.196,.034,leaf,brass,face,PI/4);
          d.put('lip',...p(k,1.855,.151),.203,.208,.346,gold,brass,face);
        }
      }
    });
  }
  work.near(x,z,d=>{
    const put=(id,u,y,v,w,h,l,c,m=wood,rz=0,rx=0)=>d.put(id,...wall(u,y,v),w,h,l,c,m,a,rz,rx);
    put('filet',-5.814,7.216,.823,3.966,.194,.332,sea);
    for(const u of [-7.416,-4.43]){
      put('filet',u,6.785,.798,.05,.851,.051,leaf,brass);
      lamp(d,...wall(u,6.005,.798),.406,0xffcc85);
    }
    put('brocade',-5.814,6.801,.773,2.544,.652,1,0x95734f,66);
    put('shaft',-5.814,6.479,.778,.123,2.724,.123,elm,wood,PI/2);
    // Tall guide board on a bracket foot with an overhanging lead cap.
    const sign=-1.726;
    put('filet',sign,top+.073,.434,1.152,.154,.284,sea);
    put('tablet',sign,top+1.283,.443,.801,2.441,.146,elm);
    put('brocade',sign,top+1.563,.524,.552,1.614,1,0x4c5552,62);
    for(const s of sides){
      put('filet',sign+s*.394,top+1.297,.449,.087,2.491,.208,0x54382c);
      put('filet',sign,top+1.319+s*1.182,.45,.967,.143,.237,sea);
      put('filet',sign+s*.391,top+2.418,.453,.109,.147,.218,leaf,brass);
    }
    put('octRoof',sign,top+2.572,.447,1.294,.261,.627,0x304747,brass);
    // The low rail runs along the incoming side, leaving the work
    // surface and the entry end free to receive the next register.
    for(const u of [-5.674,-3.598,-1.006,-.558]){
      put('filet',u,top+.526,.557,.127,1.076,.132,sea);
      put('filet',u,top+1.088,.557,.184,.211,.193,0x8d5031,brass);
    }
    for(const y of [2.634,3.103]){
      put('filet',-3.156,y,.582,5.398,.119,.112,0x244643);
      put('filet',-3.156,y+.064,.586,5.403,.016,.115,leaf,brass);
    }
    for(const u of [-5.842,-5.318,-4.818,-3.294,-2.818,-2.346]){
      const count=u<-3?3:2;
      for(let k=0;k<count;k++){
        const dx=.042*sin(3.12*u+4*k),y=top+.052+k*.104;
        put('filet',u+dx,y,0,.398,.091,.613,flax,46);
        for(const s of sides)put('filet',u+dx,y+.0485*s,0,.414,.007,.637,k?sea:ink,27);
        put('filet',u+dx-.092,y+.054,-.078,.098,.004,.339,flax,58);
        put('filet',u+dx+.154,y+.053,0,.015,.009,.626,leaf,9);
      }
    }
    // The bundles wait in a separate low portable rack. A larger bound
    // register is surrounded by narrower rolled documents at varied inclines.
    const rack=4.531,depth=1.439,base=1.842;
    put('filet',rack,1.481,depth,1.393,.592,.928,elm);
    put('filet',rack,base-.032,depth,1.445,.089,.964,sea);
    for(const s of sides){
      put('filet',rack+s*.641,base+.166,depth,.056,.338,.987,elm);
      put('filet',rack,base+.139,depth+s*.439,1.313,.278,.074,elm);
      put('filet',rack,base+.252,depth+s*.458,1.352,.051,.064,leaf,brass);
    }
    for(const [du,dv,r,L,b] of [[-.442,.124,.114,.883,.284],[-.39,-.216,.163,1.019,.331],
      [.034,-.017,.273,1.221,-.039],[.471,-.174,.123,.895,-.28],[.392,.179,.113,.797,-.042]]){
      const u=rack+du,v=depth+dv;
      const piece=(id,h,w,H,c,m=wood)=>put(id,u-h*sin(b),base+.017+h*cos(b),v,w,H,w,c,m,b);
      piece('shaft',L*.5,r*2,L,du<0?0xc6b18d:0xdac49d,46);
      piece('collar',.397,r*2+.011,.076,du<0?red:sea,9);
      piece('collar',.431,r*2+.012,.012,gold,brass);
      piece('collar',L-.034,r*2+.009,.04,leaf,9);
      piece('pole',L,r*1.962,.006,0xab926a,46);
      for(const k of [.93,.81,.71,.46,.29])
        put('wire',u-L*sin(b),base+.025+L*cos(b),v,r*k*2,r*k*2,.212,flax,46,b,-PI/2);
    }
  });
}

// The southern steps and the counter share the drum's axis. The outer
// stones stop short of the west standard, leaving the side path open.
function buildCourtKiosk(work){
  const {PI,sin,cos,tan}=Math,turn=PI/2,eighth=PI/4;
  const {frame,lamp}=breweryStock(work);
  const {sides,stone,wood,brass,rock,slate,wine,timber,red}=work;
  const x=-252,z=133.55,floor=1.54,step=.15,deck=floor+3*step;
  const post=.848,counter=.671,table=deck+1.096;
  const oak=0x6e372b,elm=0x492729,vermilion=0xa83d2e,sea=0x245d5e,pine=0x288264,
    jade=0x398676,ink=0x182f36,gold=0xe6ae61,bronze=0xb47140,leaf=0xffd18b,
    sand=0xa79079,flax=0xeab875,ivory=0xffdda0;
  const facet=cos(PI/8),splay=tan(PI/8);
  const canopy=[
    {shape:'hongluEave',w:3.52,y:5.19,h:.392,high:false},
    {shape:'hongluCrown',w:2.26,y:5.64,h:.391,high:true}
  ];

  // The width of an octBase is the diameter through opposite corners.
  // Each flight butts against the flat of its corresponding course.
  function terrace(){
    for(let j=0;j<3;j++){
      const w=4.04-.46*j,r=w*facet/2,end=2.65-.342*j;
      const y=floor+step*j,depth=end-r,width=2*r*splay-.014;
      const paving=j===2?sand:rock;
      work.put('octBase',x,y+.045,z,w,.09,w,slate,stone);
      work.put('octBase',x,y+.12,z,w,.06,w,paving,j===2?16:stone);
      work.box(x,y+.075,z+r+depth/2,width,step,depth,paving,stone);
      work.near(x,z,d=>{
        d.put('filet',x,y+.122,z+end,width+.036,.059,.058,sand,stone);
        d.put('filet',x,y+.071,z+end+.002,width,.024,.027,bronze,brass);
        for(const s of sides){
          d.put('filet',x+s*(width/2-.053),y+.15,z+r+depth/2,.073,.016,depth,gold,brass);
          d.put('tablet',x+s*(width/2-.053),y+.16,z+end-.084,.064,.018,.064,sea,brass,PI/4);
        }
        for(let i=0;i<8;i++){
          const a=i*eighth,p=frame(x,z,a);
          if(i!==0)d.put('filet',...p(0,y+.072,r),2*r*splay,.025,.024,bronze,brass,a);
          // Narrow joints between the individual coping stones.
          const t=a+PI/8;
          d.box(x+sin(t)*(w/2-.111),y+.15,z+cos(t)*(w/2-.111),.009,.008,.237,slate,stone,t);
        }
      });
    }
  }

  function timberFrame(){
    for(const s of sides){
      const X=x+s*post;
      for(const q of sides){
        const Z=z+q*post;
        work.put('socket',X,deck+.098,Z,.355,.196,.355,sand,stone);
        work.put('shaft',X,3.533,Z,.17,2.798,.17,vermilion,wood);
      }
      work.put('filet',X,4.869,z,.179,.215,2.024,elm,wood);
      work.put('filet',x,4.947,z+s*post,2.024,.166,.163,oak,wood);
      // The entry from the drum is open. Short pierced rails protect
      // the two sides while keeping the court visible through the booth.
      for(const y of [deck+.221,deck+.835])
        work.put('filet',X,y,z,.111,.108,post*2,oak,wood);
      work.near(X,z,d=>{
        const {put,beam}=d;
        // Gauze side panels run inside the rails. The front and rear
        // stay open for the attendant and people collecting a tally.
        const side=frame(X,z,s*turn);
        put('filet',...side(0,4.527),1.577,.091,.107,bronze,brass,s*turn);
        put('wineCurtain',...side(0,4.493,-.021),1.533,1.645,.483,
          s<0?0x1d7364:0x269079,9,s*turn);
        for(const f of sides){
          put('shaft',...side(.666*f,3.774,.042),.043,1.521,.043,gold,brass);
          put('hongluBell',...side(.664*f,3.057,.048),.084,.132,.085,bronze,brass);
        }
        put('filet',X,deck+.902,z,.132,.043,post*2,sea,brass);
        put('filet',X,deck+.347,z,.071,.155,post*2,red,wood);
        for(const q of sides){
          const Z=z+q*post;
          put('octBase',X,deck+.157,Z,.266,.094,.266,sea,brass);
          for(const h of [deck+.234,deck+.849,4.522,4.746])
            put('collar',X,h,Z,.209,.061,.209,gold,brass);
          // A pair of crossing arms, with a saddle on each shoulder.
          put('filet',X,4.62,Z,.247,.141,.241,sea,wood);
          put('filet',X,4.708,Z,.468,.09,.155,red,wood);
          for(const k of sides){
            put('filet',X+k*.159,4.786,Z,.103,.077,.193,bronze,brass);
            put('filet',X,4.784,Z+k*.193,.128,.093,.103,red,wood);
          }
          beam(X,4.317,Z,X-s*.395,4.89,Z,.078,oak,wood);
          beam(X,4.366,Z,X,4.834,Z-q*.374,.079,oak,wood);
          put('filet',X,4.867,Z+q*.165,.142,.154,.036,gold,brass);
          put('bead',X,4.865,Z+q*.189,.069,.069,.047,sea,15);
          put('filet',X+s*.165,4.943,Z,.037,.114,.119,bronze,brass);
          const a=s*turn,p=frame(X,z,a);
          put('brocade',...p(0,deck+.347,q*.042),1.469,.116,1,sea,11,a+(q<0?PI:0));
        }
        for(let j=-1;j<=1;j++){
          const u=z+.49*j;
          for(const q of sides){
            beam(X,deck+.399,u+.23*q,X,deck+.605,u,.044,red,wood);
            beam(X,deck+.605,u,X,deck+.817,u+.23*q,.044,red,wood);
          }
          put('tablet',X,deck+.605,u,.118,.112,.112,bronze,brass,0,0,PI/4);
          put('bead',X+.055*s,deck+.605,u,.045,.065,.065,jade,15);
        }
      });
    }
  }

  function roof(){
    work.put('octBase',x,5.095,z,2.917,.19,2.917,elm,wood);
    work.put('octBase',x,5.39,z,2.045,.411,2.045,sea,wood);
    work.put('octBase',x,5.616,z,2.165,.056,2.165,bronze,brass);
    for(const {shape,w,y,h,high} of canopy){
      work.put(shape+'Tiles',x,y,z,w,h,w,high?jade:pine,3);
      work.put(shape+'Lining',x,y,z,w,h,w,high?gold:sea,brass);
    }
    work.put('socket',x,6.051,z,.398,.154,.398,bronze,brass);
    work.put('finial',x,6.262,z,.243,.336,.243,gold,brass);
    work.near(x,z,d=>{
      const {put,beam}=d;
      put('collar',x,6.115,z,.233,.064,.233,sea,brass);
      put('octBase',x,4.985,z,1.421,.042,1.421,sea,wood);
      put('petalDisc',x,4.956,z,1.227,1.227,1,ink,7,0,0,turn);
      put('milled',x,4.949,z,1.268,1.268,1.424,gold,brass,0,0,turn);
      for(let i=0;i<8;i++){
        const a=i*eighth,b=a+PI/8,p=frame(x,z,a),corner=frame(x,z,b);
        put('lotusBlade',...corner(0,6.028,.125),.112,.128,.062,i%2?gold:jade,brass,b);
        put('brocade',...p(0,5.095,2.917*facet/2+.007),1.039,.126,1,sea,8,a);
        put('filet',...p(0,5.017,1.343),1.113,.039,.052,bronze,brass,a);
        put('filet',...corner(0,4.985,1.032),.073,.046,.738,red,wood,b);
        for(const {w,y,h,high} of canopy){
          // Use the actual vertices of the curved tile mesh, including
          // the small upward return at both ends of every facet.
          const at=(u,t,dy=0)=>{
            const [dx,dy0,dz]=hongluRoofPoint((i+u)/8,t,high);
            return [x+w*dx,y+h*dy0+dy,z+w*dz];
          };
          const n=high?8:7;
          for(let j=0;j<n;j++)
            beam(...at(1,j/n,.009),...at(1,(j+1)/n,.009),high?.034:.055,high?gold:jade,brass);
          if(high)continue;
          for(let j=0;j<8;j++)
            beam(...at(j/8,1),...at((j+1)/8,1),.034,gold,brass);
          for(let j=0;j<5;j++){
            const u=(j+.5)/5;
            const [X,Y,Z]=at(u,1);
            beam(...at(u,3/7,-.16),...at(u,1,-.106),.08,oak,wood);
            put('tileCap',X+sin(a)*.025,Y-.047,Z+cos(a)*.025,.126,.101,.126,sea,brass,a,0,turn);
            put('petalDisc',X+sin(a)*.08,Y-.047,Z+cos(a)*.08,.092,.092,1,j%2?sea:bronze,7,a);
          }
          const [X,Y,Z]=at(1,1);
          put('finBlade',X,Y-.038,Z,.124,.197,.154,gold,brass,b);
          put('bead',X,Y-.064,Z,.139,.121,.14,bronze,brass);
          if(i%2===0){
            put('pole',X,Y-.157,Z,.018,.176,.018,bronze,brass);
            put('hongluBell',X,Y-.304,Z,.146,.17,.146,gold,brass);
            put('bead',X,Y-.391,Z,.041,.062,.041,sea,brass);
          }
        }
      }
      // A single small reading lamp, suspended over the service side.
      const X=x-.477,Z=z+counter;
      put('socket',X,4.968,Z,.132,.095,.132,bronze,brass,0,0,PI);
      put('pole',X,4.807,Z,.021,.256,.021,bronze,brass);
      lamp(d,X,4.479,Z,.312,0xffdfa4);
    });
  }

  function desk(){
    const Z=z+counter;
    work.put('filet',x,table-.046,Z,1.554,.092,.681,oak,30);
    work.put('filet',x,table-.195,Z,1.413,.232,.548,elm,wood);
    for(const s of sides)for(const q of sides)
      work.put('filet',x+s*.646,deck+.499,Z+q*.222,.102,.998,.103,red,wood);
    work.near(x,Z,d=>{
      const {put}=d;
      put('filet',x,deck+.252,Z,1.347,.076,.481,oak,wood);
      put('filet',x,deck+.538,Z+.229,1.201,.546,.055,sea,wood);
      put('brocade',x,deck+.535,Z+.263,1.164,.436,1,ink,11);
      put('tablet',x,deck+.535,Z+.273,.282,.282,.049,bronze,brass,0,PI/4);
      put('petalDisc',x,deck+.535,Z+.307,.253,.253,1,sea,7);
      for(const s of sides){
        put('filet',x+s*.646,deck+.074,Z,.123,.148,.568,elm,wood);
        put('filet',x,table-.087,Z+.333*s,1.543,.022,.024,bronze,brass);
        put('filet',x,table-.317,Z+.273*s,1.428,.034,.048,sea,brass);
        for(const q of sides){
          put('filet',x+s*.646,deck+.154,Z+q*.222,.122,.064,.119,bronze,brass);
          put('filet',x+s*.675,table-.043,Z+q*.339,.113,.079,.018,gold,brass);
          put('bead',x+s*.675,table-.043,Z+q*.346,.031,.031,.017,sea,brass);
          put('filet',x+s*.299,table-.201,Z+q*.278,.558,.158,.028,red,wood);
          put('filet',x+s*.299,table-.201,Z+q*.297,.091,.069,.016,bronze,brass);
          put('lip',x+s*.299,table-.233,Z+q*.319,.069,.073,.13,gold,brass);
        }
      }

      // A through-bored bamboo tally hangs off the actual peg. The
      // missing red tally is turned face up in the shallow delivery tray.
      const on=(id,u,y,v,w,h,l,c,m=wood,a=0,rz=0,rx=0)=>
        put(id,x+u,table+y,Z+v,w,h,l,c,m,a,rz,rx);
      const rack=-.397,rail=.428;
      for(const s of sides){
        const u=rack+s*.267;
        on('filet',u,.021,-.166,.084,.042,.222,elm);
        on('filet',u,.239,-.134,.044,.437,.051,oak);
        on('filet',u,.079,-.134,.057,.061,.062,bronze,brass);
        on('filet',u,.475,-.134,.057,.035,.062,gold,brass);
      }
      on('filet',rack,rail,-.134,.66,.063,.074,red);
      on('filet',rack,rail+.038,-.134,.674,.016,.086,bronze,brass);
      function tally(u,y,v,index,flat){
        const piece=(id,h,l,w,H,L,c,m)=>on(id,u,y+(flat?l:h),v+(flat?-h:l),
          w,H,L,c,m,0,0,flat?-turn:0);
        piece('hkTally',0,0,.087,.2565,.018,flax,wood);
        piece('filet',-.087,0,.091,.022,.021,index>1?red:sea,27);
        for(let j=0;j<=index%2;j++)piece('box',.024-j*.022,.009,.053,.009,.005,elm,0);
      }
      for(let i=0;i<4;i++){
        const u=rack+(i-1.5)*.111;
        on('pole',u,rail,-.074,.019,.079,.019,gold,brass,0,0,turn);
        if(i!==2)tally(u,rail-.089,-.067,i,false);
      }
      on('filet',-.057,.019,.142,.577,.038,.346,elm);
      on('filet',-.057,.042,.142,.534,.019,.314,sea,27);
      for(const s of sides){
        on('filet',-.057,.046,.142+s*.164,.575,.041,.023,red);
        on('filet',-.057+s*.278,.046,.142,.023,.041,.305,red);
      }
      on('filet',.004,.057,.142,.221,.012,.27,flax,46);
      on('hkFolio',.004,.063,.142,.203,.127,.264,ivory,54,-.027);
      tally(-.203,.062,.142,2,true);

      // The brush handles emerge inside the raised rim of a celadon
      // cylinder. Ferrules and bristles use the same tilt as the shafts.
      const cup=.561,v=-.143;
      on('shaft',cup,.103,v,.167,.206,.167,0x89bbae,15);
      on('collar',cup,.019,v,.176,.032,.176,sea,brass);
      on('pole',cup,.207,v,.146,.009,.146,timber,0);
      on('lip',cup,.212,v,.181,.181,.286,bronze,brass,0,0,-turn);
      for(let i=-1;i<=1;i++){
        const a=.174*i-.038,h=.366+i*.031;
        const brush=(shape,t,r,H,c,m)=>on(shape,cup+sin(a)*t,.01+cos(a)*t,v+.015*(i%2),
          r,H,r,c,m,0,PI-a);
        brush('pole',h/2,.017,h,i?flax:red,wood);
        brush('collar',h-.021,.024,.032,bronze,brass);
        brush('hkBrush',h+.034,.032,.076,i===1?0x9a4335:0x4e3732,57);
      }
      on('filet',.233,.014,-.177,.391,.028,.268,ink);
      on('hkInkstone',.271,.028,-.178,.188,.052,.227,0x5d504b,55);
      on('petalDisc',.271,.054,-.201,.109,.129,1,0x171420,56,0,0,-turn);
      on('wineFlask',.114,.028,-.178,.15,.156,.15,0xacc8ad,26);
      on('pole',.114,.17,-.178,.03,.005,.03,timber,0);
    });
  }

  function notice(X,Z,a,colour,mode){
    const p=frame(X,Z,a),centre=3.604,leg=.416;
    work.put('filet',X,floor+.066,Z,1.084,.132,.748,rock,stone,a);
    work.put('frustum',X,floor+.224,Z,1.145,.184,.696,slate,stone,a);
    work.put('filet',X,1.896,Z,.993,.093,.524,sand,stone,a);
    work.put('tablet',X,centre,Z,.77,2.418,.164,colour,wood,a);
    for(const s of sides){
      work.put('filet',...p(s*leg,3.449),.114,3.036,.152,elm,wood,a);
      work.put('filet',...p(0,centre+s*1.233),1.018,.129,.239,sea,wood,a);
    }
    work.put('filet',X,4.982,Z,1.185,.147,.356,elm,wood,a);
    work.put('octRoof',X,5.164,Z,1.394,.221,.863,sea,brass,a);
    work.put('socket',X,5.321,Z,.351,.137,.351,bronze,brass);
    work.put('bead',X,5.51,Z,.347,.363,.347,gold,brass);
    work.near(X,Z,d=>{
      const {put,beam}=d;
      put('octBase',X,5.059,Z,1.425,.044,.897,gold,brass,a);
      put('octBase',X,5.275,Z,.883,.045,.539,bronze,brass,a);
      put('collar',X,5.383,Z,.259,.051,.259,sea,brass);
      for(const s of sides){
        const u=s*leg;
        put('filet',...p(u,2.001),.168,.146,.289,bronze,brass,a);
        put('filet',...p(u,2.109),.142,.084,.191,sea,brass,a);
        for(const h of [2.283,4.721])put('filet',...p(u,h),.144,.058,.185,gold,brass,a);
        put('filet',...p(u,4.924),.231,.102,.306,red,wood,a);
        put('filet',...p(u+.129*s,4.981),.072,.155,.367,bronze,brass,a);
        for(const q of sides){
          beam(...p(u,1.985,.249*q),...p(u,2.356,.053*q),.046,bronze,brass);
          put('filet',...p(u,1.963,.242*q),.102,.054,.081,sea,brass,a);
        }
        // Reverse the frame as well as the normal. A visitor returning
        // from the main staircase sees a second right-reading inscription.
        const b=a+(s<0?PI:0),face=frame(X,Z,b);
        put('brocade',...face(0,centre,.089),.614,2.2,1,colour,mode,b);
        put('brocade',...face(0,4.981,.185),.918,.106,1,sea,8,b);
        for(const q of sides){
          put('filet',...face(.334*q,centre,.091),.041,2.307,.049,bronze,brass,b);
          put('filet',...face(0,centre+1.13*q,.093),.647,.044,.046,gold,brass,b);
          put('filet',...face(0,centre+1.232*q,.122),.744,.033,.025,bronze,brass,b);
          for(const k of sides){
            const v=centre+k*1.231;
            put('tablet',...face(q*leg,v,.131),.104,.104,.026,bronze,brass,b,PI/4);
            put('bead',...face(q*leg,v,.148),.043,.043,.029,leaf,brass,b);
            put('bead',...face(.333*q,centre+k*1.128,.115),.046,.046,.032,gold,brass,b);
          }
        }
      }
    });
  }

  terrace();
  timberFrame();
  roof();
  desk();
  notice(-255.3,133.2,.186,0x752c39,63);
  notice(-246.3,131,-.138,0x225559,62);
}
