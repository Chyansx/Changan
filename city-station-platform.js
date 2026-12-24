// The transverse walk replaces the track bed between z=4.34 and 15.30.
// Everything on the street side of the landing stays inside the brass kerb.
function stationForecourt(work,path,rail){
  const {put,box,level,beam,wood,brass,stone,sides}=work;
  const {PI,cos,sin,hypot,atan2}=Math,turn=PI/2;
  const lacquer=0x6e2925,oxblood=0x481e23,red=0x9c3527,black=0x24202a,
    brassDark=0x865034,gilt=0xcc904d,bright=0xe3ae64,edge=0x9b6039;
  const {kerb:east,paving,toe:first,rearToe,rearEdge,lip,transfer}=stationPlan;
  const west=path-9.52,landing=path-4.76;
  const sill=east-.196,last=15.3,north=12.13,south=14.95,floor=.39;
  const fence=5.41,spans=[[rail-3.40,rail-.88],[rail+.88,rail+2.86]];
  const posts=spans.flat(),postTop=x=>x===posts[1]||x===posts[2]?1.485:1.408;
  const lx=path-2.845,lz=8.37,eave=2.044,roofSize=.964,rise=.154;
  const wheel=path+3.82,wz=1.56,hub=.363;

  // The solid sleepers bear on grade. Their outer faces close the cut
  // ends of the track and the cheeks either side of the inclined walk.
  function bed(x0,x1,z0,z1){
    const x=(x0+x1)*.5,z=(z0+z1)*.5;
    level(x,0,z,x1-x0,.287,z1-z0,black,wood);
    level(x,.287,z,x1-x0,floor-.287,z1-z0,0x493239,wood);
  }
  bed(west,sill,first,north);
  bed(west,landing,north,south);
  bed(west,sill,south,last);
  const drop=floor-paving;
  // Place an inclined strip by its top face. The upper arris meets the
  // level boards exactly, including the brass seams in the runner.
  function incline(b,z,w,offset,depth,c,m,start=landing){
    const run=east-start,slope=atan2(-drop,run);
    const h=offset-depth*.5;
    b((start+east)*.5-h*sin(slope),floor-drop*.5+h*cos(slope),z,
      hypot(run,drop),depth,w,c,m,0,slope);
  }
  incline(box,(north+south)*.5,south-north,0,.397,0x553531,wood);
  const matL=west+1.44,matR=rail+2.532,matX=(matL+matR)*.5;
  const matN=5.57,matS=11.82,matZ=(matN+matS)*.5;
  level(matX,floor,matZ,matR-matL,.022,matS-matN,0x3f6862,84);
  for(const s of sides){
    const z=s<0?first+.077:last-.077;
    level((west+sill)*.5,floor,z,sill-west,.017,.154,oxblood,wood);
    level((west+sill)*.5,floor+.017,z,sill-west,.009,.029,edge,brass);
    level((east+sill)*.5,0,s<0?(first+north)*.5:(south+last)*.5,
      east-sill,.402,s<0?north-first:last-south,lacquer,wood);
    // Recessed binders are wider on the lamp side of the mat.
    level(s<0?matL:matR,floor,matZ,s<0?.097:.136,.036,matS-matN+.124,lacquer,wood);
    level(matX,floor,s<0?matN:matS,matR-matL-.087,.032,.115,oxblood,wood);
  }
  const runner=(north+south)*.5;
  level((matL+landing)*.5,floor,runner,landing-matL,.016,1.986,0x663132,wood);
  incline(box,runner,1.986,.016,.025,0x663132,wood);

  // Heavy joinery stays with the station. The arches spring from the
  // same sockets as the posts and meet the lower rail at their crowns.
  for(const [y,h,d,c] of [[.463,.15,.214,oxblood],[1.09,.081,.134,lacquer],[1.275,.059,.112,lacquer]]){
    for(const [a,b] of spans)put('filet',(a+b)*.5,y,fence,b-a,h,d,c,wood);
    box(posts[0]-.123,y,fence+.181,.528,h,d,c,wood,1.02);
  }
  for(const x of posts){
    const top=postTop(x);
    put('filet',x,.467,fence,.318,.158,.318,black,wood);
    put('pole',x,(top+.518)*.5,fence,.231,top-.518,.231,lacquer,wood);
    put('collar',x,.584,fence,.278,.116,.278,brassDark,brass);
    put('collar',x,top,fence,.266,.098,.266,gilt,brass);
    put('finial',x,top+.132,fence,.205,.192,.205,gilt,brass);
  }
  // The moulding has a constant section normal to its chord.
  function arch(putPart,a,b,y,up,n,h,depth,c,m=wood,z=fence){
    const at=i=>[a+(b-a)*i/n,y+up*(1-(2*i/n-1)**2)];
    for(let i=0;i<n;i++){
      const [x,Y]=at(i),[X,H]=at(i+1);
      putPart('filet',(x+X)*.5,(Y+H)*.5,z,hypot(X-x,H-Y)+.006,h,
        depth,c,m,0,atan2(H-Y,X-x));
    }
  }
  for(const [a,b] of spans){
    arch(put,a,b,.515,.535,14,.088,.145,lacquer);
    for(let i=1;i<4;i++){
      const x=a+(b-a)*i/4;
      put('filet',x,1.191,fence,.083,.218,.099,oxblood,wood);
    }
  }

  // The apron ends one sleeper beyond the bow. Between the two rails a
  // trestle carries the stair up to a short brass plate over the curved sill.
  // Keep the strip between the bottom posts and the fence open on both sides.
  function boarding(toe,nose){
    const steps=12,sign=Math.sign(toe-nose),deck=2.683,going=Math.abs(toe-nose)/steps,riser=(deck-floor)/steps;
    const sillZ=nose-sign*.122;
    const tread=i=>[floor+(i+1)*riser,toe-sign*(i+.5)*going];
    const [low,foot]=tread(0),[high,head]=tread(steps-1);
    for(let i=0;i<steps;i++){
      const [y,z]=tread(i);
      box(rail,y-.039,z,1.568,.078,going+.006,0x704237,wood);
      box(rail,y-.136,z+sign*(going*.5-.052),1.476,.132,.063,oxblood,wood);
      box(rail,y-.018,z+sign*(going*.5-.017),1.575,.046,.042,edge,brass);
    }
    level(rail,deck-.057,sillZ,1.252,.057,.26,brassDark,brass);
    for(const s of sides){
      const x=rail+s*.651,X=rail+s*.782;
      beam(x,low-.174,foot,x,high-.174,head,.205,black,wood);
      for(const [i,base] of [[0,.273],[5,.14],[10,.14]]){
        const [y,z]=tread(i);
        level(x,base,z,.364,.128,.306,work.rock,stone);
        if(i){
          level(x,base+.128,z,.194,y-base-.295,.194,lacquer,wood);
          level(x,base+.128,z,.229,.081,.232,brassDark,brass);
          beam(x,base+.31,z,x,y-.492,z+sign*going*2,.116,oxblood,wood);
        }
      }
      for(const i of [0,4,8,steps-1]){
        const [y,z]=tread(i);
        box(X,y-.101,z,.198,.165,.196,black,wood);
        put('pole',X,y+.376,z,.129,1.047,.129,lacquer,wood);
        for(const h of [.054,.783])put('collar',X,y+h,z,.166,.067,.166,gilt,brass);
      }
      for(const [h,w] of [[.417,.057],[.88,.094]])
        beam(X,low+h,foot,X,high+h,head,w,lacquer,wood);
      for(const [y,z] of [[low,foot],[high,head]]){
        put('socket',X,y+.875,z,.17,.104,.17,brassDark,brass);
        put('finial',X,y+.982,z,.13,.148,.13,gilt,brass);
      }
    }
    work.near(rail,toe,d=>{
      const {put,beam,level}=d;
      for(let i=0;i<steps;i++){
        const [y,z]=tread(i);
        level(rail,y-.005,z+sign*.088,1.322,.011,.028,gilt,brass);
        for(const s of sides)
          put('pole',rail+s*.64,y+.002,z-sign*.061,.039,.014,.039,brassDark,brass);
      }
      for(const s of sides){
        const x=rail+s*.782;
        beam(x,low+.936,foot,x,high+.936,head,.022,edge,brass);
        for(const i of [0,4,8,steps-1]){
          const [y,z]=tread(i);
          put('socket',x+s*.094,y-.102,z,.089,.043,.089,gilt,brass,0,turn);
        }
      }
      for(let j=-2;j<=2;j++)
        level(rail,deck-.003,sillZ+j*.044,1.199,.009,.012,gilt,brass);
    });
  }
  boarding(first,lip);
  boarding(rearToe,2*transfer-lip);

  // The north apron spans the rails. Start the incline beyond the
  // outside rail head, with a flush join to the same stone street.
  const join=rail+1.753,back=(rearEdge+rearToe)*.5,width=rearToe-rearEdge;
  const end=rail-1.397;
  level((join+end)*.5,.282,back,join-end,floor-.282,width,black,wood);
  for(let i=-5;i<=5;i++)box((join+end)*.5,floor+.003,back+i*width/11,
    join-end,.026,width/11-.008,i%2?0x67372a:0x603025,wood);
  incline(box,back,width,.011,.236,0x663132,wood,join);
  for(const s of sides){
    incline(box,back+s*1.148,.046,.024,.019,edge,brass,join);
    level(rail,.14,back+s*.97,2.675,.152,.195,oxblood,wood);
    const z=back+s*(width*.5-.096);
    const X=s>0?rail+.877:end+.133;
    for(const x of [X,join-.087]){
      put('pole',x,floor+.48,z,.117,.987,.117,lacquer,wood);
      put('collar',x,floor+.952,z,.154,.109,.154,gilt,brass);
    }
    for(const h of [.312,.875]){
      beam(X,floor+h,z,join-.087,floor+h,z,.103,oxblood,wood);
      if(s<0)beam(X,floor+h,z,X,floor+h,back+1.403,.103,oxblood,wood);
    }
  }
  for(const v of [0,1.403])put('pole',end+.133,floor+.48,back+v,.128,.994,.128,lacquer,wood);

  // A hip roof with an open lantern vent. Its ridge runs back into the
  // court so the lamp's street-facing silhouette ends in a single point.
  for(const [shape,y,w,h,c,m] of [
    ['filet',.435,.654,.09,black,wood],['collar',.514,.621,.106,brassDark,brass],
    ['socket',.603,.534,.142,oxblood,wood],['filet',.69,.491,.079,red,wood],
    ['filet',.738,.469,.026,gilt,brass],['box',1.195,.365,.917,0xf7c076,5],
    ['filet',1.644,.491,.071,red,wood],['filet',1.702,.555,.054,oxblood,wood],
    ['filet',1.751,.488,.058,red,wood],['filet',2.008,.546,.073,black,wood],
    ['filet',2.038,.678,.035,black,wood],['collar',2.219,.127,.065,brassDark,brass],
    ['finial',2.324,.132,.178,black,brass]
  ])put(shape,lx,y,lz,w,h,w,c,m);
  for(const s of sides)for(const t of sides){
    put('filet',lx+s*.183,1.188,lz+t*.183,.067,.954,.067,red,wood);
    put('filet',lx+s*.166,1.886,lz+t*.166,.047,.251,.047,oxblood,wood);
  }
  put('roof',lx,eave,lz,roofSize,rise,roofSize,0x172531,3,turn);
  put('filet',lx,eave+rise,lz,.041,.035,.579,black,brass);

  // An axle cradle seats against the first rail of the east arcade.
  put('filet',wheel,.085,wz,.878,.17,2.746,black,wood);
  put('filet',wheel,.193,wz,.767,.091,2.587,brassDark,brass);
  put('filet',wheel+.214,.574,wz,.584,.723,1.728,oxblood,wood);
  put('shaft',wheel,hub,wz,.544,.797,.544,black,brass,turn,0,turn);

  work.near(rail,6,d=>{
    const {put,beam,box,level}=d;
    // Four return borders, selvedge stitches and a narrow travelling
    // pattern. The centre of the woven floor stays quiet at eye level.
    for(const s of sides){
      const x=s<0?matL:matR,z=s<0?matN:matS;
      level(x,.425,matZ,.023,.008,matS-matN+.04,edge,brass);
      level(matX,.421,z,matR-matL-.143,.008,.021,edge,brass);
      for(const [inset,w,c] of [[.138,.027,0x50716a],[.201,.012,0x8a7651]]){
        level(x-s*inset,.411,matZ,w,.007,matS-matN-2*inset,c,wood);
        level(matX,.411,z-s*inset,matR-matL-2*inset-w,.007,w,c,wood);
      }
      for(let i=0;i<18;i++){
        const h=matN+.315+i*(matS-matN-.63)/17;
        put('filet',x-s*.169,.415,h,.046,.009,.037,0x967247,brass,PI*.25);
      }
      for(const [r,w,c] of [[.945,.039,brassDark],[.878,.017,gilt],[.717,.022,edge]]){
        const Z=runner+s*r;
        level((matL+landing)*.5,.405,Z,landing-matL,.01,w,c,brass);
        incline(box,Z,w,.025,.011,c,brass);
      }
      for(const x of [matL+.367,landing-.358]){
        for(const a of sides)for(const t of sides)
          level(x+a*.059,.405,runner+s*.795+t*.059,.172,.009,.022,gilt,brass,a*t*PI/4);
        level(x,.405,runner+s*.795,.07,.013,.07,edge,brass,PI/4);
      }
    }
    // Flat-headed pins tie the threshold to the sill beside the lamp.
    for(let i=0;i<7;i++)
      put('pole',matR,.431,matN+.225+i*.97,.053,.018,.053,brassDark,brass);
    level(east-.052,.401,(first+north)*.5,.022,.011,north-first-.224,edge,brass);
    // Cheeks of the two arches carry smaller half-spans. A five-lobed
    // flower masks the meeting of their tenons on both sides of the sill.
    function blossom(x){
      for(let i=-2;i<=2;i++){
        const angle=i*.486,mid=.145-.013*Math.abs(i);
        put('ball',x+sin(angle)*mid,.516+cos(angle)*mid,fence,
          .204,.338-.03*Math.abs(i),.124,oxblood,wood,0,-angle);
      }
      for(const s of sides){
        for(let i=-2;i<=2;i++){
          const angle=i*.486,mid=.144-.011*Math.abs(i);
          put('ball',x+sin(angle)*mid,.52+cos(angle)*mid,fence+s*.06,
            .122,.247-.028*Math.abs(i),.046,i===0?edge:brassDark,brass,0,-angle);
          put('lotusBlade',x,.518,fence+s*.079,.077,.244-.02*Math.abs(i),.032,
            i===0?bright:gilt,brass,s>0?PI:0,angle*s);
        }
        put('socket',x,.551,fence+s*.088,.142,.063,.142,gilt,brass,0,0,s*turn);
      }
    }
    for(const [a,b] of spans){
      const mid=(a+b)*.5;
      arch(put,a,mid,.52,.259,9,.059,.102,oxblood);
      arch(put,mid,b,.52,.259,9,.059,.102,oxblood);
      blossom(mid);
      for(let i=1;i<4;i++){
        const x=a+(b-a)*i/4;
        put('filet',x,1.279,fence,.099,.072,.129,brassDark,brass);
        for(const s of sides)
          put('ember',x,1.234,fence+s*.066,.076,.089,.045,gilt,brass);
      }
      for(const s of sides){
        put('filet',mid,1.3,fence+s*.047,b-a-.117,.016,.018,edge,brass);
        put('filet',mid,.498,fence+s*.106,b-a-.14,.021,.017,brassDark,brass);
        arch(put,a,b,.537,.535,14,.015,.013,brassDark,brass,fence+s*.074);
        const foot=s<0?a:b;
        for(const t of sides){
          const pt=i=>[foot-s*(.087+.29*i),.915-.31*i+.084*i*i,fence+t*.055];
          for(let k=0;k<3;k++)beam(...pt(k/3),...pt((k+1)/3),.04,lacquer,wood);
          put('ball',foot-s*.361,.684,fence+t*.058,.076,.076,.037,gilt,brass);
        }
      }
    }
    for(const x of posts){
      const top=postTop(x);
      for(const y of [.671,top-.079])put('pole',x,y,fence,.243,.027,.243,edge,brass);
      for(let i=0;i<6;i++){
        const angle=i*PI/3;
        put('lotusBlade',x+.05*sin(angle),top+.049,fence+.05*cos(angle),
          .099,.129,.059,gilt,brass,angle);
      }
      for(const s of sides){
        put('filet',x,1.139,fence+s*.109,.063,.063,.028,gilt,brass,0,PI/4);
        put('filet',x,.481,fence+s*.158,.11,.084,.029,brassDark,brass);
        put('bead',x,.481,fence+s*.174,.035,.035,.021,bright,brass);
      }
    }

    // The illuminated silk is recessed behind a separate cusped lattice.
    // Short brackets carry the upper tray across the open waist below
    // the eaves. A pierced metal drop hangs from each upturned corner.
    for(const [y,w,h,c] of [[.711,.516,.025,brassDark],[1.671,.52,.022,gilt],
        [1.735,.537,.023,brassDark],[1.989,.557,.019,edge]])
      put('filet',lx,y,lz,w,h,w,c,brass);
    put('pole',lx,1.878,lz,.091,.237,.091,brassDark,brass);
    put('collar',lx,1.799,lz,.243,.067,.243,black,brass);
    put('ball',lx,1.879,lz,.161,.138,.161,0xe9984c,4);
    put('collar',lx,1.955,lz,.241,.063,.241,black,brass);
    const tip=roofSize*.5,heights=[-1,-.86,-.66,0,.66,.86,1];
    for(let i=0;i<4;i++){
      const a=turn*i,u=sin(a),v=cos(a);
      const at=(x,y,r)=>[lx+v*x+u*r,y,lz-u*x+v*r];
      const lath=(x,y,X,Y,w,r,c,m)=>{
        put('filet',...at((x+X)*.5,(y+Y)*.5,r),hypot(x-X,y-Y)+.005,w,.022,
          c,m,a,atan2(Y-y,X-x));
      };
      for(const s of sides){
        put('filet',...at(s*.1,1.189,.193),.02,.676,.022,lacquer,wood,a);
        for(const t of sides){
          const h=1.189+t*.334;
          lath(s*.1,h,0,h+t*.059,.022,.193,lacquer,wood);
          lath(s*.149,h-t*.096,0,h+t*.021,.014,.194,oxblood,wood);
          put('filet',...at(s*.166,1.189+t*.396,.203),.077,.081,.041,brassDark,brass,a);
          put('bead',...at(s*.165,1.189+t*.396,.225),.029,.029,.015,bright,brass,a);
        }
        lath(s*.159,1.858,s*.081,1.977,.029,.172,red,wood);
      }
      put('filet',...at(.223,1.719,.223),.062,.109,.062,edge,brass,a);
      put('filet',...at(0,1.55,.192),.021,.127,.028,lacquer,wood,a);
      put('ember',...at(0,1.513,.205),.055,.074,.018,gilt,brass,a);
      put('filet',...at(0,.856,.192),.02,.119,.027,lacquer,wood,a);
      // Trace the fifth-power sweep of the common hip mesh. Both bands
      // follow its upturn instead of crossing the corners at a fixed level.
      for(let j=0;j<heights.length-1;j++){
        const z=heights[j],Z=heights[j+1];
        const y=eave+rise*.32*Math.abs(z)**5,Y=eave+rise*.32*Math.abs(Z)**5;
        lath(tip*z,y-.011,tip*Z,Y-.011,.039,tip-.006,black,brass);
        lath(tip*z,y+.004,tip*Z,Y+.004,.012,tip+.002,edge,brass);
      }
      // Each hip has a separate rib, from the end of the ridge to the drip.
      const hip=t=>[lx+(i<2?1:-1)*tip*t,eave+rise*((1-t)**2+.32*t**3),
        lz+(i===0||i===3?1:-1)*tip*(.58+.42*t)];
      for(let j=0;j<5;j++)beam(...hip(j/5),...hip((j+1)/5),.022,brassDark,brass);
      const corner=tip-.022;
      put('filet',...at(corner,2.006,corner),.014,.126,.014,edge,brass,a);
      put('lip',...at(corner,1.936,corner),.052,.076,.127,gilt,brass,a+PI/4);
      put('finial',...at(corner,1.875,corner),.041,.071,.041,edge,brass,a,PI);
      for(const t of sides)
        put('filet',...at(t*.183,1.17,.216),.012,.701,.012,edge,brass,a);
    }

    // Seven leaves radiate from the hub. The outer ring rests on two
    // short feet, with the lower half of the axle set into the bronze bed.
    const face=wheel-.277;
    const radial=(r,t,x=face)=>[x,hub+sin(t)*r,wz+cos(t)*r];
    for(const [x,r,c] of [[wheel-.394,.516,brassDark],[wheel-.452,.334,gilt],
        [wheel-.496,.172,black]])
      put('socket',x,hub,wz,r,.116,r,c,brass,0,turn);
    for(const s of sides){
      put('filet',wheel-.058,.312,wz+s*.976,.53,.162,.342,oxblood,wood);
      put('filet',wheel-.061,.396,wz+s*.976,.568,.064,.403,edge,brass);
    }
    for(let i=0;i<16;i++){
      const angle=PI*(i+.5)/16;
      for(const [r,w,h,x,c] of [[.966,.209,.161,face+.122,brassDark],
          [.914,.07,.042,face+.004,gilt],[.786,.105,.085,face+.089,black]]){
        put('filet',...radial(r,angle,x),w,h,2*r*Math.tan(PI/32)+.008,
          c,brass,0,0,turn-angle);
      }
      if(i%2===0){
        const t=angle+PI/32;
        put('filet',...radial(.562,t,face+.127),.122,.68,.108,edge,brass,0,0,turn-t);
        put('bead',...radial(.967,t,face+.019),.046,.079,.079,bright,brass);
      }
    }
    for(let i=-3;i<=3;i++){
      const a=turn+i*.358;
      put('finBlade',...radial(.287,a,face+.044),.242,.49,.124,
        i%2?brassDark:gilt,brass,turn,turn-a);
    }
  });
}
