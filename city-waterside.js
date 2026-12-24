// The covered square and sixteen-bay ring share a southern approach.
// Opening the west bay upstairs makes the two galleries one circuit.
function buildSeasonWalks(work,pine){
  const {put,box,beam,deck,grove,near,building,crag,copse,row,sides,wood,brass,stone,
    jade,tile,timber,red,light}=work;
  const {covered,steps,rail,light:post,beamEnd,board,bronze,gilt,slate,ash,blue,lacquer}=waterfrontJoinery(work);
  const {x,z,r,corner,walk:h,half,stairZ,upper,stepWidth}=seasonCourt;
  const {cos,sin,PI}=Math,l=r-corner,w=2*half,rand=work.random(312707);
  const gardens=[[0xd1868a,0xb86482],[0x347758,0x69a967],[0xb85922,0xef8b38],[0xc1dbe6,0x8facc4]];
  // The four existing upper houses bear on the posts, not solid walls
  // across the two paths. Leave clear openings between the groves.
  for(let i=0;i<4;i++){
    const u=i===0||i===3?1:-1,v=i<2?1:-1,X=x+u*r,Z=z+v*r;
    for(const [radius,y,b,c] of [[16.73,h-.243,h,slate],[16.836,1.135,.25,ash],
        [16.94,h-.204,.171,blue],[16.87,h-.078,.208,0x857568],[15.78,h-.051,.051,0x2e5345]])
      put('roundCourt',X,y-b*.5,Z,radius*2,b,radius*2,c,stone);
    for(let k=0;k<6;k++){
      // Leave both covered paths between the groups of trunks.
      const t=[0,PI/4,PI/2,5*PI/6,5*PI/4,5*PI/3][k];
      const tx=X+u*cos(t)*12.3,tz=Z+v*sin(t)*12.3;
      grove(rand,tx,tz,8+rand()*6,gardens[i][k%2],h-.079);
      near(tx,tz,d=>{
        d.put('pole',tx,h-.031,tz,2.657,.179,2.657,ash,stone);
        d.put('pole',tx,h+.053,tz,2.289,.048,2.289,0x433332,stone);
      });
    }
    box(X,h-.11,Z,corner*2,.308,corner*2,0x815f50,wood);
    box(X,6.325,Z,15.818,.719,14.987,beamEnd,wood);
    box(X,6.732,Z,17.568,.143,15.238,bronze,brass);
    put('tile',X,6.82,Z,20.33,2.38,18.53,jade,3);
    building(X,8.437,Z,16.15,14.45,1,0,jade,timber,light,4.62);
    for(const s of sides)for(const t of sides){
      const a=X+s*5.422,b=Z+t*5.422;
      box(a,4.236,b,.681,4.143,.681,lacquer,wood);
      box(a,2.44,b,1.011,.51,1.011,slate,stone);
      box(a,2.685,b,.918,.119,.918,ash,stone);
      box(a,5.911,b,1.96,.352,1.96,lacquer,wood);
      near(a,b,d=>{
        for(const y of [2.92,5.34])d.box(a,y,b,.782,.111,.782,bronze,brass);
        for(let n=0;n<3;n++){
          const width=.919+.324*n;
          d.box(a,5.477+.125*n,b,width,.107,width,n===1?gilt:blue,wood);
        }
        for(const [i,j] of [[s,0],[0,t]]){
          d.beam(a,4.693,b,a-i*1.511,5.883,b-j*1.511,.187,beamEnd,wood);
          d.beam(a,5.612,b,a-i*5.423,5.612,b-j*5.423,.178,lacquer,wood);
        }
        const px=a-.947*s,pz=b-.947*t;
        passageLantern(d,px,4.77,pz,.81,0xffb461,bronze);
        d.box(px,5.697,pz,.052,.641,.052,beamEnd,wood);
        for(let k=0;k<=12;k++){
          d.box(X+s*(k+.47)*.497,h+.041,Z+t*3.207,.023,.017,6.414,beamEnd,wood);
          d.box(X+s*(k+.47)*.535,5.941,Z+t*3.367,.146,.189,6.725,blue,wood);
        }
      });
    }
    // Two bays look directly onto the outside of the square.
    rail(X+u*5.422,h,Z-5.422,X+u*5.422,h,Z+5.422,4);
    rail(X-5.422,h,Z+v*5.422,X+5.422,h,Z+v*5.422,4);
  }
  covered(x-l,z+r,x+l,z+r,h,w,[[-1,l,7.53],[1,l,7.53]]);
  covered(x-l,z-r,x+l,z-r,h,w);
  covered(x+r,z-l,x+r,z+l,h,w);
  covered(x-r,z-l,x-r,z+l,h,w,[[1,l,7.53],[-1,l+stairZ-z,stepWidth+.722]]);
  deck(x,z+17,x,z+66,7,h-.005,red,false,[[1,r-17,8.8],[-1,r-17,8.8]]);
  // The west causeway crosses three separate footbridges. The stair
  // does not begin until the last of the three has been crossed.
  deck(886,z,890.5,z,6.3,1.05,red,false);
  deck(901.5,z,912,z,6.3,1.05,red,false);
  work.bankStair(918,z,921.6,z,1.055,h,6.98,6);
  deck(921.6,z,x-r-half,z,6.98,h-.005,red,false);
  for(const u of [921.6,936.72,x-r-half])for(const t of sides)post(u,h+2.209,z+t*3.2);

  const mid=(h+upper)*.5,[lip,head,toe,edge]=seasonCourt.land;
  steps(x-r+half,h,stairZ,lip,mid,stairZ,stepWidth,15);
  steps(head,mid,stairZ,toe,upper,stairZ,stepWidth,15);
  function landing(a,b,y,top){
    const c=(a+b)*.5,L=b-a;
    box(c,y-.319,stairZ,L+.011,.528,stepWidth,beamEnd,wood);
    for(let j=0;j<8;j++)box(a+L*(j+.5)/8,y-.025,stairZ,L/8-.006,.051,stepWidth,board[j%5],wood);
    for(const s of sides){
      const t=stairZ+s*(stepWidth/2-.136);
      // Terminate both handrails at the slant of the existing outer
      // chord. The broad planks below extend a little past the joint.
      const end=top?x-(15.349*cos(PI/16)+(t-z)*sin(PI/16))/cos(PI/16):b;
      rail(a,y,t,end,y,t,1,true);
      put('pole',c,y*.5-.207,t,.381,y-.315,.381,lacquer,wood);
      box(c,.309,t,.67,.693,.657,slate,stone);
      box(c,y-.595,t,.619,.166,.616,bronze,brass);
      beam(c,y-2.197,t,c,y-.56,stairZ,.231,beamEnd,wood);
      if(!top)post(c,y+1.735,t);
    }
  }
  landing(lip,head,mid,false);
  landing(toe,edge,upper,true);
  work.place('quchi',()=>{
    for(const Z of [113,205])for(const X of [403,514]){
      crag(X,Z,15,17,13,rand(),0x365261);
      copse(rand,X-8,Z-8,X+8,Z+8,6,11,pine);
    }
    row(rand,393,91,517,91,12,2,jade);
    row(rand,391,223,450,223,10,1,tile);
    row(rand,465,223,527,223,10,1,tile);
  });
}

// A full stone course carries the timber sill, including its corners.
// The upper course is broad enough to walk round the outside of the house.
function isletPlinth(work,x,z,r,h){
  const {near,put,stone,brass}=work;
  const {sin,cos,PI,tan}=Math;
  const course=(radius,y,d,c)=>put('roundCourt',x,y-d/2,z,2*radius,d,2*radius,c,stone);
  course(r-.31,h-.206,h+.085,0x524854);
  course(r-.18,.612,.226,0x887876);
  course(r-.074,h-.241,.184,0x2a444a);
  course(r,h,.254,0x8b796c);
  course(r-.748,h+.015,.119,0x716059);
  near(x,z,d=>{
    for(let i=0;i<32;i++){
      const a=i*PI/16,b=a+PI/32;
      const at=(t,R,y)=>[x+R*sin(t),y,z+R*cos(t)];
      d.box(...at(a,r-2.577,h+.013),.029,.014,4.926,0x4d3e46,stone,a);
      d.box(...at(a,r-.537,h+.009),.22,.032,.312,0x2f4146,stone,a);
      d.box(...at(a,r-.537,h+.022),.087,.019,.217,0xb57836,brass,a);
      d.box(...at(b,r-.324,h-1.016),.088,.794,.209,0x352934,stone,b);
      for(const R of [r-1.18,r-2.538,r-3.905])
        d.box(...at(b,R,h+.016),2*R*tan(PI/32),.013,.034,0x423b42,stone,b);
    }
  });
}

// One set of boards, abutments and handrails for the short water crossings.
// End each run on the full chord of the landing, short of the circular walk.
function isletBridge(work,x,z,X,Z,h,w){
  const {box,put,near,span,sides,wood,stone,brass}=work;
  const {rail,light,bronze,board,beamEnd,ash,slate}=waterfrontJoinery(work);
  const {at,bar,L,a}=span(x,z,X,Z),n=Math.ceil(L/3.215);
  bar(h-.342,w,.57,beamEnd,wood);
  bar(h-.047,w+.062,.092,board[1],wood);
  for(const s of sides){
    const v=(w*.5-.146)*s,[u,,t]=at(0,0,v),[U,,T]=at(L,0,v);
    rail(u,h,t,U,h,T,n);
    bar(h+.003,.096,.021,bronze,brass,v*.874);
    for(let j=0;j<=n;j++){
      const p=j*L/n,[cx,,cz]=at(p,0,v);
      if(j%4===0)light(cx,h+1.77,cz);
      put('pole',cx,(h-.61)/2,cz,.437,h-.287,.437,slate,stone);
      box(cx,h-.677,cz,.777,.239,.712,ash,stone,a);
    }
  }
  near((x+X)/2,(z+Z)/2,d=>{
    const count=Math.ceil(L/.313),pitch=L/count;
    for(let j=0;j<count;j++){
      const u=(j+.5)*pitch;
      d.box(...at(u,h-.011),pitch-.009,.043,w+.025,board[j%5],wood,a);
      for(const s of sides)
        d.put('pole',...at(u,h+.011,(w/2-.598)*s),.034,.017,.034,bronze,brass);
    }
  });
}

function buildQuaysideIslets(work,pine){
  const {box,deck,level,bankStair,building,grove,row,near,stone,brass,wine,red,jade,tile,light}=work;
  const {steps,rail,light:lamp,blue,bronze,ash,slate}=waterfrontJoinery(work);
  const {columns,rows,radius:r,level:h,blocks,width:w,boat:[bx,bz],quay:q}=quchiBanks;
  const rand=work.random(69039),lip=r-.262;
  quchiScreenBack(work);
  for(const x of columns){
    for(const z of rows){
      isletPlinth(work,x,z,r,h);
      building(x,h+.016,z,17,13.35,z===rows[0]?2:1,0,jade,wine,light);
    }
    bankStair(x,877.13,x,882,0,h,w,10);
    isletBridge(work,x,882,x,rows[0]-lip,h,w);
    for(let j=1;j<rows.length;j++)isletBridge(work,x,rows[j-1]+lip,x,rows[j]-lip,h,w);
    bankStair(x,1015.07,x,rows.at(-1)+lip,0,h,w,10);
    // The old grove was rooted in the water across the entry. Leave a
    // break between two small planting beds, without changing its seed.
    for(const s of work.sides){
      const u=x+s*7.8;
      work.disc(u,.381,890.28,4.756,1.044,slate,stone);
      work.disc(u,.903,890.28,4.865,.23,ash,stone);
      work.disc(u,1.047,890.28,4.696,.137,0x254a46);
    }
    for(let j=0;j<11;j++){
      const u=(j%2?1:-1)*(6.15+rand()*4.26),v=887.54+rand()*5.138;
      grove(rand,x+u,v,12*(.51+rand()*.65),pine[j%pine.length],1.06);
    }
  }
  // The west inns stand on the bank. The east pair stand on quays with
  // their own stone stairs, facing the lane leading to the middle bridge.
  for(const [i,[a,b]] of blocks.entries())row(rand,692.6,a,692.6,b,10.6,2,i?tile:jade);
  for(const [i,[a,b]] of blocks.entries()){
    const mid=(a+b)/2,side=i?1:-1,v=i?b:a,t=i?a:b;
    const u=866.42;
    for(const [lo,top,width,col] of [[-.114,.714,16.63,slate],[.572,.807,16.91,blue],[.805,q,17.16,0x857364]])
      level(u,lo,mid,width,top-lo,b-a,col,stone);
    row(rand,864.446,a,864.446,b,10.8,2,i?tile:jade,q);
    const toe=v+side*(i?3.49:6.382);
    bankStair(872.342,toe,872.342,v,0,q,4.487,6);
    rail(858.24,q,t,874.612,q,t,6);
    lamp(874.612,q+1.731,t);
    near(u,mid,d=>{
      const n=Math.ceil((b-a)/1.411);
      for(let j=0;j<n;j++){
        const v=a+(j+.5)*(b-a)/n;
        d.box(872.311,q+.001,v,5.33,.014,.028,slate,stone);
        d.box(874.718,q+.006,v,.056,.022,(b-a)/n,bronze,brass);
      }
    });
  }
  // Descend from the middle island to an L-shaped landing. The berth,
  // the north-bound brow and the east-bound deck meet without a curb.
  const west=861.6,east=868.4,back=943.14,end=958.612;
  steps(west,q,956,845+lip,h,956,w,5);
  box(bx,q-.628,(back+end)/2,east-west,1.113,end-back,slate,stone);
  box(bx,q-.103,(back+end)/2,east-west,.206,end-back,0x866f64,stone);
  deck(east,947,880,947,4.82,q-.005,red,false);
  for(const [x,z,X,Z] of [[west,back,west,953.78],[west,end,east,end],[east,949.382,east,end],
      [east,back,east,944.618],[west,back,bx-1.49,back],[bx+1.49,back,east,back]])rail(x,q,z,X,q,Z);
  lamp(west,q+1.754,back);lamp(east,q+1.754,end);
  wardFerry(work,bx,bz,2,q,back,back+.27);
}

// From inside the garden the original hanging scrolls still have their
// continuous backing. From the banks the same ribs carry tiled caps, two
// ranks of timber spandrels and a stone plinth extending below water.
function quchiScreenBack(work){
  const {x,z}=citySites.byId.get('quchi'),{screen}=quchi;
  const {box,near,sides,stone,wood,brass,tile}=work;
  const {beamEnd,lacquer,blue,bronze,gilt,ash,slate}=waterfrontJoinery(work);
  const {sin,cos,tan}=Math,{bays,bearing,r}=screen,step=bearing(1/bays)-bearing(0);
  const pitch=R=>2*R*tan(step*.5);
  for(let j=0;j<bays;j++){
    const a=bearing((j+.5)/bays),c=cos(a),s=sin(a),w=pitch(r+.42);
    const at=(u,y,v)=>[x+u*c+(r+v)*s,y+.025,z+screen.z-u*s+(r+v)*c];
    const row=(y,v,h,d,col,m,slope=0)=>box(...at(0,y,v),pitch(r+v)+.044,h,d,col,m,a,0,slope);
    row(1.332,.711,3.244,1.295,slate,stone);
    row(.828,.778,.434,1.47,0x786866,stone);
    row(2.931,.855,.372,1.436,ash,stone);
    row(10.84,.254,15.812,.365,j%3?0x6f665c:0x40575b,stone);
    row(5.091,.531,3.937,.347,0x382832,wood);
    row(5.287,.721,1.991,.064,j%3?0x9a6633:0xe09a4d,2);
    row(3.463,.742,.231,.54,blue,wood);
    row(7.22,.63,.634,.938,lacquer,wood);
    row(7.641,1.293,.241,2.664,tile,3,.309);
    row(7.274,2.521,.22,.237,blue,wood);
    row(14.431,.516,.316,.52,lacquer,wood);
    row(16.265,.479,2.798,.201,blue,wood);
    row(18.559,.692,1.148,1.127,beamEnd,wood);
    row(19.201,1.147,.389,2.483,tile,3,.389);
    row(18.836,2.441,.208,.747,tile,3,.134);
    row(18.767,2.781,.143,.108,bronze,brass);
    // Align each upright with the rib visible on the inner face.
    const [u,,v]=at(-w/2,0,.664);
    box(u,10.991,v,.431,16.252,.531,lacquer,wood,a-step*.5);
    box(u,3.621,v,.759,1.042,.966,slate,stone,a-step*.5);
    near(u,v,d=>{
      const bar=(u,y,v,b,h,l,col,m=wood,t=0)=>d.box(...at(u,y,v),b,h,l,col,m,a,t);
      for(const y of [3.796,6.523,8.312,8.54,14.237,14.579,17.584,17.949])
        bar(0,y,.782,w+.091,.161,.171,beamEnd);
      for(const y of [3.982,6.701,14.53,17.828,18.357])bar(0,y,.869,w+.077,.046,.083,bronze,brass);
      for(let k=-5;k<=5;k++)bar(k*w/12,5.216,.792,.076,2.811,.114,beamEnd);
      for(const y of [4.471,6.021])bar(0,y,.842,w,.058,.074,beamEnd);
      for(const k of sides){
        bar(k*w*.399,11.239,.586,.101,5.607,.255,beamEnd);
        bar(k*w*.346,16.236,.61,.073,2.604,.229,bronze);
      }
      for(let k=-2;k<=2;k++){
        const t=k*.629;
        bar(t,16.094,.628,.426,.426,.095,bronze,brass,Math.PI/4);
        bar(t,16.094,.706,.316,.316,.091,blue,wood,Math.PI/4);
      }
      for(const [H,V] of [[6.913,2.376],[18.202,2.521]]){
        for(let k=-5;k<=5;k++)bar(w*k/10,H,V-.757,.165,.153,1.725,beamEnd);
        for(let k=0;k<3;k++)bar(-w/2,H-.558+.192*k,.896+.172*k,.68+.411*k,.19,.97+.455*k,
          k===1?bronze:lacquer);
        d.beam(...at(-w/2,H-1.189,.812),...at(-w/2,H,V-.234),.179,beamEnd,wood);
      }
      for(let k=0;k<5;k++){
        const b=k*.457+.606;
        bar(0,b,1.411,w+.132,.023,.032,0x392e36,stone);
        bar(k%2?0:w*.23,b-.219,1.414,.025,.452,.034,0x392e36,stone);
      }
      if(j%3===1){
        d.box(...at(0,6.187,1.922),.049,.687,.046,gilt,brass,a);
        passageLantern(d,...at(0,5.161,1.922),.908,0xffb34b,bronze);
      }
    });
  }
}
