// Southern platform with two mitred returns. At the side door the
// pavement continues directly out to the viewing gallery.
function taijiPorch(work){
  const {put,box,mat:m,sides}=work,p=taijiPlan,b=taijiPaint;
  const {side,face,half,run,rise,count,balcony}=p.edge;
  const {PI}=Math,z=p.apron,low=-count*rise;
  const {sweep,mount}=taijiMouldings(work,'tjPorch');
  const deck=(u,v,a,d,y,tint,kind,h=.63)=>
    box((u+v)/2,y-h/2,(a+d)/2,v-u,h,d-a,tint,kind);
  for(const s of sides){
    const fill=(u,v,...args)=>deck(...(s>0?[u,v]:[-v,-u]),...args);
    fill(29.2,balcony,-11.67,40.283,0,0xb5b3ad,m.pavement);
    fill(29.2,half,40.283,face,0,0xaaa79f,m.pavement);
    fill(side,half,face,z,low,0xb5b2ae,m.pavement);
    // Closed inside corners where the cross-flight meets the return.
    for(let i=0;i<count;i++){
      const u=side+i*run,v=face+i*run,y=-rise*(i+1);
      const h=y+rise;
      const path=[[s*u,z],[s*u,v],[s*half,v]];
      if(s<0)path.reverse();
      const mitre=([x,d],q,t)=>[x+(Math.abs(x)<half?s*q:0),y+t,d+(d<z?q:0)];
      sweep('Fascia',[[0,-.078],[.041,-.078],[.041,.033],[.043,.071],[.031,.118],
        [.018,.158],[-.016,.158],[-.016,.126],[0,.124]],path,mitre);
      sweep('Metal',[[.031,.055],[.052,.058],[.052,.082],[.036,.082]],path,mitre);
      sweep('Nose',[[-.026,.144],[.036,.144],[.047,.157],[.042,.174],[.028,.187],
        [-.038,.187],[-.057,.162]],path,mitre);
      if(i<count-1){
        fill(u,u+run,v,z,y,0xb4b3ad,m.stoneWhite,h-low);
        fill(u+run,half,v,v+run,y,0xb4b3ad,m.stoneWhite,h-low);
      }
    }
    const railHeight=low;
    taijiParapet(work,s*30.898,railHeight,69.142,0,20.36,6);
    taijiParapet(work,s*41.324,railHeight,64.027,PI/2,10.192,3);
    taijiParapet(work,s*37.829,0,14.355,PI/2,50.234,15);
    taijiParapet(work,s*33.54,0,-11.089,0,8.137,3);
    // Paler stone abutments take the thrust of both projecting galleries.
    fill(26.47,balcony,-11.707,40.307,-.634,b.stone,m.ashlar,1.228);
    fill(26.87,balcony-1.866,-10.738,40.31,-1.79,b.ink,m.wallBlue,19.193);
    fill(26.87,half-1.866,40.31,69.537,-2.16,b.ink,m.wallBlue,19.193);
    for(const [dz,h,wide,j,tone,kind] of [
      [0,-1.441,1.671,.767,0x747673,m.ashlar],
      [-.176,-1.895,1.119,.228,b.ochre,m.bronze],
      [-.231,-2.372,1.411,.774,b.oxide,m.lacquer],
      [-.283,-2.876,.927,.235,b.brass,m.bronze]
    ]){
      fill(19.73,half+.32+dz,40.167,69.428+wide*.236,h+j/2,tone,kind,j);
    }
    for(let i=0;i<7;i++){
      const d=-6.271+i*7.077;
      put('plate',s*36.261,-2.038,d,4.236,.62,1.811,0x888379,m.stoneWhite);
      put('plate',s*35.68,-2.677,d,3.713,.769,1.443,b.brass,m.bronze);
      put('stile',s*35.47,-9.491,d,2.966,13.153,1.262,0x585761,m.ashlar);
    }
    for(let i=0;i<5;i++){
      const x=s*(21.663+i*4.792);
      put('stile',x,-6.531,69.393,1.32,8.336,.737,b.oxide,m.lacquer);
      put('plate',x,-2.937,69.639,1.797,.652,.766,b.brass,m.bronze);
    }
    // A tile skirt just outside the two low balconies, below their rail.
    xuanduRoof(work,'TaijiSkirt',s*31.21,-1.58,76.85,0,20.667,11.337,1.639,.881,
      {grade:1,colour:0x303e48,trim:b.brass});
  }
  mount('Fascia',0x5c6363,m.ashlar);mount('Nose',0xcdc6b8,m.stoneWhite);
  mount('Metal',b.ochre,m.inlay);
  // A continuous stone substructure prevents a line of sky being seen
  // under the great stair when looking up from the base of its side wall.
  box(0,-6.344,20.006,55.55,11.521,99.346,b.ink,m.wallBlue);
  box(0,-2.273,64.374,79.91,2.113,10.544,b.oxide,m.lacquer);
  box(0,-12.394,19.391,63.431,12.549,95.548,0x47474a,m.ashlar);
}

// Pier, stone bench and open upper rail. Raised bronze leaves are set
// into the ends of the bench, below the hand-worn return on the coping.
function taijiParapet(work,x,y,z,yaw,length,n){
  const {at,lay}=courtBay(work,x,z,yaw),m=work.mat,b=taijiPaint;
  const delta=length/n;
  for(let i=0;i<=n;i++){
    const u=i*delta-length*.5;
    const [a,,d]=at(u,y,0);
    taijiBaluster(work,a,y,d,yaw,.989);
    if(i===n)continue;
    const centre=u+delta/2;
    for(const [j,h,w,trim,tint,kind]of [
      [.089,.206,.612,.17,0x878a88,m.stoneWhite],[.21,.087,.518,.21,b.brass,m.bronze],
      [.431,.391,.261,.232,0x3e555a,m.wallBlue],[.609,.076,.336,.226,b.ochre,m.burnished],
      [.813,.132,.231,.221,0x324649,m.iron],[.889,.036,.193,.247,b.leaf,m.inlay]
    ])lay('rail',centre,y+j,0,delta-2*trim,h,w,tint,kind);
    for(const s of work.sides){
      lay('stile',centre+s*delta*.253,y+.705,0,.131,.171,.128,b.brass,m.bronze);
      lay('rail',centre,y+.438,.133*s,delta-.713,.033,.026,b.ochre,m.bronze);
      lay('plate',centre,y+.439,.157*s,.211,.21,.03,b.brass,m.burnished,.7854);
      lay('shield',centre,y+.439,.184*s,.167,.211,.053,b.jade,m.celadon);
    }
  }
}
