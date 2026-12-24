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
