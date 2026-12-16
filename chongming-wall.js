// A clipped rectangle fits the four oblique bays. On the entry side the
// opening cuts off both corners at the lip of the stair, below the gallery.
function chongmingFacets(){
  const {chamfer,width,back}=chongmingPlan;
  const a=chamfer+back,b=chamfer-width,run=width-a;
  const faces=[[0,back,0,2*a,'north',0],[0,-back,Math.PI,2*a,'south',0]];
  for(const s of [-1,1]){
    faces.push([s*(width+a)/2,(back-b)/2,-s*Math.PI/4,run*Math.SQRT2,'rear',s],
      [s*width,0,-s*Math.PI/2,2*b,'side',s],
      [s*(width+a)/2,(b-back)/2,-s*Math.PI*.75,run*Math.SQRT2,'fore',s]);
  }
  return faces;
}

function chongmingWalls(work){
  const {put,mat,sides,joinery}=work;
  const {steel,gilt,plaster,stoneHall:stone,wallHall:wall}=mat;
  const slate=0x525765,iron=0x303748,ash=0x777b7e,fog=0x928f8a,brass=0xab854f;
  const p=chongmingPlan,opening=29.182,upper=47.732;
  const a=p.chamfer+p.back,b=p.chamfer-p.width;
  const cut=(-p.back-p.landing)*Math.SQRT2;
  for(const [x,z,yaw,width,face,s] of chongmingFacets()){
    const {lay}=chongmingBay(work,x,z,yaw);
    const side=face==='side',front=face==='fore',rear=face==='rear';
    // The inner surface, not the centre of the stone, is the datum.
    // Each end extends only into the thickness of its neighbour.
    const u=front?-s*cut*.5:0,w=front?width-cut:width;
    lay('box',0,(opening+upper)*.5,-.691,width+.198,upper-opening,1.382,ash,wall);
    if(face!=='south'){
      lay('box',u,(opening+1.167)*.5,-.692,w+.214,opening-1.167,1.384,fog,plaster);
      for(const [h,t,r,c,k]of [[2.274,.335,.626,slate,stone],[2.497,.146,.54,ash,stone],
        [2.79,.487,.417,iron,wall],[3.036,.09,.493,brass,gilt],[3.153,.143,.522,ash,stone]]){
        lay('rail',u,h,r*.5-.039,w+.043,t,r+.078,c,k);
      }
      if(side){
        // Leave the full framed screen and its corner straps clear.
        for(const [y,h,d,c,k]of [[16.437,.227,.532,slate,stone],
          [16.59,.077,.411,brass,gilt],[16.759,.24,.274,iron,steel]]){
          lay('rail',0,y,d*.5-.043,23.179,h,d+.116,c,k);
        }
      }
      const base=side?16.843:3.189,count=front?5:rear?6:8;
      const top=front?28.884:24.471;
      const step=(w-1.324)/count;
      for(let i=0;i<count;i++){
        const U=u+(i-(count-1)*.5)*step;
        const tint=[0x85868a,0x918e89,0x858386,0x8c8988][(i+Number(front))%4];
        lay('box',U,(base+top)*.5,.032,step-.036,top-base,.131,tint,wall);
        if(i===0)continue;
        const l=U-step*.5;
        lay('stile',l,(base+top)*.5,.087,.142,top-base+.053,.236,slate,stone);
        if(i%2===0){
          lay('stile',l,(base+top)*.5,.179,.048,top-base-.132,.113,0x695743,gilt);
        }
      }
      if(front){
        for(const y of [6.64,12.459,23.683]){
          lay('rail',u,y,.199,w,.281,.532,slate,stone);
          lay('rail',u,y+.113,.459,w-.069,.051,.078,brass,gilt);
        }
      }
    }

    // Above the feather band the walls narrow in courses. The taller
    // rusticated shafts run past the intermediate ledge in pairs.
    const from=front||face==='south'?opening:26.46;
    const count=width>24?9:7,pitch=(width-.677)/count;
    for(let i=0;i<count;i++){
      const l=(i-(count-1)*.5)*pitch;
      lay('box',l,.5*(from+36.701),.013,pitch-.064,36.701-from,.172,
        [0x707580,0x777b82,0x838483][i%3],plaster);
      lay('stile',l,41.636,.059,pitch-.215,9.816,.371,slate,wall);
      if(i===0)continue;
      const U=l-pitch*.5;
      lay('stile',U,.5*(from+46.774),.219,.178,46.774-from,.539,iron,steel);
      if(i%3===0)lay('stile',U,40.516,.366,.433,12.118,.528,slate,stone);
    }
    for(const [h,t,r,c,k]of [[36.831,.412,.633,iron,steel],[37.241,.431,.762,slate,stone],
      [37.506,.096,.816,brass,gilt],[46.663,.921,1.145,slate,stone],
      [47.217,.24,1.228,iron,steel],[47.562,.456,1.621,0x64594c,stone]]){
      lay('rail',0,h,.5*r-.08,width+.092,t,r+.16,c,k);
    }
  }

  // Eight continuous stone piers close the joints of the wall. The gold
  // bands at the rear stop flush against the two cheeks of these capitals.
  chongmingCourse(work,'courtFoot',.786,[
    [1.184,1.885],[1.21,2.296],[1.171,2.387],[1.07,2.442],[1.07,2.89],
    [1.223,2.968],[1.223,3.13],[1.083,3.225],[.97,3.427],[.968,3.513]
  ]);
  chongmingCourse(work,'courtShoulder',.848,[
    [.876,23.926],[1.057,24.173],[1.075,24.372],[.989,24.532],[.989,26.291],
    [1.105,26.396],[1.147,26.604],[1.018,26.693],[.82,26.809]
  ]);
  for(const s of sides)for(const [x,z,angle]of [[a,p.back,1],[p.width,-b,3],
    [p.width,b,5],[p.chamfer-p.landing,p.landing,6]]){
    const yaw=-s*angle*Math.PI/8;
    const {lay}=chongmingBay(work,s*x,z,yaw);
    const h=angle===6?opening:47.628;
    put('courtFoot',s*x,0,z,1,1,1,slate,stone,yaw);
    put('courtShoulder',s*x,0,z,1,1,1,0x50545b,steel,yaw);
    lay('stile',0,.5*(h+3.464),0,1.625,h-3.464,1.537,0x363c49,steel);
    for(const t of sides){
      lay('stile',t*.473,13.779,.764,.314,20.662,.321,ash,stone);
      lay('stile',t*.273,13.732,.843,.056,20.576,.151,0x977247,gilt);
    }
    for(const [y,t] of [[3.897,.99],[23.685,.642],[25.422,1.752]]){
      lay('plate',0,y,.846,1.548,t,.347,iron,steel);
      lay('plate',0,y,1.042,.474,t*.584,.062,0x906438,mat.glyph,Math.PI*.25);
      lay('shield',0,y,1.116,.191,t*.435,.112,brass,gilt);
    }
    if(angle===6)continue;
    lay('stile',0,36.698,.713,1.405,19.979,.628,slate,stone);
    lay('stile',0,36.806,.992,.192,19.596,.178,0x584b38,steel);
    for(const y of [27.044,36.919,45.777]){
      lay('rail',0,y,.559,2.334,.404,1.82,iron,steel);
      lay('rail',0,y+.207,.578,2.129,.103,1.859,brass,gilt);
    }
  }

  // A shaded half-bay over the open entry, capped at the high wall line.
  joinery(0,29.28,27.635,36.875,.742,4.341,slate,stone);
}

// Three slender standards rise towards the frieze on each angled wall.
// The paper rolls sit inside pierced iron cages on the centre of the shafts.
function chongmingSconces(work){
  const {mat,sides,turned,roundBeam}=work;
  const {gilt,steel,lamp,stoneHall:stone}=mat;
  const black=0x252d39,steelBlue=0x39434e,bronze=0x806144,brass=0xcc9e58;
  turned('courtLumen',[[0,-.517],[.147,-.517],[.218,-.471],[.238,.288],
    [.219,.375],[.147,.518],[0,.518]],12);
  for(const [x,z,yaw,,face,s] of chongmingFacets()){
    if(face!=='rear'&&face!=='fore')continue;
    const {at,lay}=chongmingBay(work,x,z,yaw);
    // The broader eastern screen returns along the diagonal, displacing
    // this line of lights a little further into the bay than on the west.
    const rows=face==='fore'?[[1.894,20.381],[6.638,23.242]]:s<0?
      [[7.067,20.469],[5.065,22.021],[1.628,23.914]]:
      [[5.474,20.143],[2.747,21.583],[-.614,23.808]];
    for(const [u,h] of rows){
      const U=-s*u;
      lay('stile',U,(h+2.116)*.5,.638,.38,h-2.176,.783,steelBlue,stone);
      lay('stile',U,(h+2.063)*.5,.947,.193,h-2.055,.211,bronze,gilt);
      lay('stile',U,(h+2.496)*.5,1.031,.075,h-3.617,.099,black,steel);
      for(const [y,t,w,c,k] of [[2.529,.794,.672,steelBlue,stone],[2.927,.115,.689,bronze,gilt],
        [3.253,.519,.495,black,steel],[h-.789,.342,.589,black,steel],[h-.628,.056,.621,brass,gilt]]){
        lay('plate',U,y,.723,w,t,1.234,c,k);
      }
      lay('plate',U,h-.136,.721,.176,1.116,.388,black,steel);
      lay('courtLumen',U,h,1.127,1,1,1,0xffe0a6,lamp);
      for(const a of sides){
        lay('pole',U,h+a*.524,1.127,.559,.11,.559,bronze,gilt);
        lay('pole',U,h+a*.444,1.127,.49,.033,.49,brass,gilt);
        lay('stile',U+a*.223,h,1.229,.034,1.033,.053,black,steel);
        lay('stile',U+a*.214,h,1.01,.024,1.041,.054,bronze,gilt);
        for(const y of [-.358,.106]){
          roundBeam(at(U,h+y,1.368),at(U+a*.199,h+y+.169,1.292),.0118,bronze,gilt);
        }
      }
      for(const y of [h-1.338,h-2.494,4.17]){
        lay('plate',U,y,.844,.431,.117,.594,black,steel);
        lay('shield',U,y,1.145,.149,.293,.072,brass,gilt);
      }
      lay('cap',U,h+.637,1.127,.524,.192,.524,black,steel);
      lay('shield',U,h+.746,1.127,.151,.321,.151,brass,gilt);
    }
  }
}
