// The small studs project too little depth for the district shadow map.
// Project the upper lip and the raised pieces onto the recessed hide in
// local metres. Only the front head has a beater and a striking mark.
const hongluSideShade=`
  float sideShade(vec2 p){
    float arc=length(p+vec2(-.132,.628));
    float hood=smoothstep(2.205,2.509,arc);
    float dark=1.-.542*hood;
    vec2 shifted=abs(p+vec2(-.036,.137));
    vec2 at=vec2(min(shifted.x,shifted.y),max(shifted.x,shifted.y)-1.966);
    float panel=length(at)-.073*sin(4.*atan(at.y,at.x+.00001)-1.57);
    dark*=.49+.51*smoothstep(.29,.449,panel);
    // A diagonal group of three turquoise bosses in each quadrant.
    vec2 studs=abs(p+vec2(-.052,.167));
    float first=length(studs-1.004);
    float shadow=min(first-.162,min(length(studs-1.328)-.089,length(studs-1.514)-.042));
    dark*=.39+.61*smoothstep(-.046,.113,shadow);
    float collar=length(abs(p)-1.004);
    dark*=.58+.42*smoothstep(.132,.237,collar);
    if(n.z>0.){
      float touch=length(p-vec2(.029,-.098));
      dark*=.47+.53*smoothstep(.166,.335,touch);
      vec2 stick=vec2(p.x-.264,max(0.,p.y+.686));
      dark*=.758+.242*smoothstep(.041,.316,length(stick));
    }
    return dark;
  }
`;

// Separate the arched hood from the lower shell. The metalwork above
// the seam is raised, while the hide sits well inside the green lip.
function hongluSideForms(T,geo,lathe){
  const {sin,cos,PI}=Math;
  // Physical radii and depth relative to the drum axis. An inner return
  // bridges the gap from the front of the hoop down to the skin.
  lathe('hongluSideHoop',[[2.406,.84],[3.44,.471],[3.569,.697],[3.543,.791],
    [3.452,.907],[3.286,.994],[3.235,1.101],[3.221,1.16],[3.15,1.218],
    [2.987,1.229],[2.925,1.161],[2.89,1.023],[2.805,.962],[2.641,.974],
    [2.623,1.141],[2.579,1.221],[2.518,1.243],[2.437,1.237],[2.389,1.169],
    [2.379,1.059],[2.403,.932],[2.418,.87],[2.406,.84]],
    [0,2,6,9,10,16,18,22],[0,2,4,6,9,11,13,15,17,19,22],96,[2,7],[24,48]);
  lathe('hongluReveal',[[2.601,.949],[2.931,.938],[2.927,1.064],[2.884,1.145],
    [2.81,1.199],[2.758,1.21],[2.672,1.183],[2.607,1.123],[2.601,.949]],
    [0,1,5,8],[0,1,3,5,7,8],96,[2,7],[24,48]);
  // Five pieces of the half-round guard, with small open joints between
  // panels. Each segment wraps over the barrel from front to back.
  function arc(id,r,R,angle,depth,bevel,n){
    const path=[];
    for(let j=0;j<=n;j++){
      const t=(j/n-.5)*angle;
      path.push([r*sin(t),r*cos(t)]);
    }
    for(let j=n;j>=0;j--){
      const t=(j/n-.5)*angle;
      path.push([R*sin(t),R*cos(t)]);
    }
    hongluPlate(T,geo,id,path,depth,bevel);
  }
  arc('hongluHood',3.409,4.112,PI/5-.024,1.841,.033,12);
  arc('hongluHoodRidge',3.999,4.076,PI/5-.016,.081,.011,12);
  arc('hongluClasp',.402,.526,2.562,.119,.018,16);
  hongluPlate(T,geo,'hongluSeat',[[-1.891,4.594],[-1.292,4.016],[-.608,3.893],
    [0,3.937],[.608,3.893],[1.292,4.016],[1.891,4.594],[1.018,4.661],
    [.513,4.681],[-.513,4.681],[-1.018,4.661]],1.392,.046);
  // The beater head is wrapped over a short turned tenon.
  lathe('hongluMallet',[[0,-.5],[.164,-.479],[.337,-.411],[.475,-.281],
    [.5,-.124],[.492,.234],[.391,.408],[.274,.5],[0,.5]],
    [0,2,4,5,7,8],[0,2,3,5,6,7,8],24,[7,23],[6,12]);
  lathe('hongluBinding',[[.408,-.5],[.491,-.44],[.514,-.13],[.508,.186],
    [.487,.439],[.411,.5],[.408,-.5]],[0,2,5,6],[0,1,3,4,5,6],24,[7,29],[6,12]);
  // Shallow quatrefoil with a stepped return and a second, smaller
  // enamel layer. Its four tips face the neighbouring studs.
  const leaf=[];
  for(let i=0;i<48;i++){
    const t=i*PI/24,f=.5-.5*cos(4*t);
    const r=.179+.116*f+.063*f**8;
    leaf.push([r*sin(t),r*cos(t)]);
  }
  hongluPlate(T,geo,'hongluRosette',leaf,.077,.011);
  const lip=new T.Shape(leaf.map(([x,y])=>new T.Vector2(x,y)));
  lip.holes.push(new T.Path(leaf.map(([x,y])=>new T.Vector2(x*.799,y*.799))));
  hongluPlate(T,geo,'hongluRosetteLip',lip,.042,.007);
  hongluPlate(T,geo,'hongluFlowerCusp',[[0,.121],[.046,.153],[.073,.202],
    [.066,.25],[0,.314],[-.066,.25],[-.073,.202],[-.046,.153]],.061,.009);
  hongluPlate(T,geo,'hongluApronKey',[[-.125,-.372],[.125,-.372],[.125,.107],[.158,.242],
    [.279,.351],[.279,.378],[-.279,.378],[-.279,.351],[-.158,.242],[-.125,.107]],.129,.016);
}

function buildHongluSide(work,x,s){
  const {sin,cos,PI}=Math,turn=PI/2;
  const {sides,wood,stone,brass,timber,wine,slate,rock}=work;
  const {frame}=breweryStock(work);
  const gold=0xdca256,leaf=0xe4b978,bronze=0x9b5434,red=0x893527,oak=0x502723;
  const sea=0x265f52,green=0x398576,dark=0x342427,iron=0x59413c;
  const X=x+s*17.496,Z=129.237,a=-s*.151,p=frame(X,Z,a),deck=2.186,y=7.08;
  const body=s<0?0x782d25:0x66302a;
  // Set the back of the plinth under the actual drum bearings. Keep
  // the front apron, mallet, axle and both drum centres in place.
  const rear=Z-.905;
  const slab=(from,to,y,w,h,c)=>work.level(X,y,(from+to)*.5,w,h,to-from,c,stone);
  slab(rear+.0835,Z+1.9275,.012,8.01,1.875,slate);
  slab(rear,Z+2.007,1.887,8.12,.299,rock);
  work.box(X,1.746,Z+1.947,8.014,.224,.126,bronze,brass);
  work.box(...p(0,deck+.277,.391),5.784,.554,1.551,wine,wood,a);
  work.put('filet',...p(0,deck+.625,.391),5.911,.142,1.647,sea,brass,a);
  work.put('octBase',...p(0,deck+1.147),2.635,1.027,1.88,bronze,brass,a);
  work.put('hongluShell',X,y,Z,7.514,1.728,7.514,body,wood,a,0,turn);
  work.put('hongluDais',X,y,Z,7.562,.596,7.562,dark,brass,a,0,turn);
  for(let i=-2;i<=2;i++)
    work.put('hongluHood',X,y,Z,1,1,1,i%2?0x614238:0x68483f,79,a,-i*PI/5);
  work.put('hongluSeat',X,y,Z,1,1,1,iron,79,a);
  // Place the claws on a shallow socket directly above the arched seat.
  const birdScale=.53;
  hongluDrumCap(work,X,y+4.768-2.06*birdScale,Z,birdScale,a);
  for(const q of sides){
    const b=q<0?a+PI:a;
    const face=frame(X,Z,b);
    const socket=q>0?.714:-.073;
    const at=(angle,r,z)=>face(r*sin(angle),y+r*cos(angle),z);
    work.put('hongluSideHoop',X,y,Z,1,1,1,0x2e7060,76,b,0,turn);
    work.put('hongluReveal',X,y,Z,1,1,1,0xe79b4d,78,b,0,turn);
    work.put('hongluSkin',...face(0,y,.902),4.878,4.878,.421,s<0?0xefab71:0xcc8654,61,b);
    for(const t of sides){
      work.beam(...p(t*2.359,deck+.66,socket),...p(t*1.557,y-3.118,q*.62),.491,oak,wood);
      // Three large heads and their satellites run over the hood only.
      for(const [angle,w] of [[.201,.189],[.339,.258],[.523,.427],[.739,.203],[.901,.133]])
        work.put('hongluStud',...at(angle*t,3.793,.926),w,w*.584,w,0xbf8049,80,b,0,turn);
    }
    work.near(X,Z,d=>{
      const {put,beam}=d;
      const pin=(angle,r,z,w,c)=>put('hongluStud',...at(angle,r,z),w,w*.59,w,c,80,b,0,turn);
      for(let j=-2;j<=2;j++)
        put('hongluHoodRidge',...face(0,y,.933),1,1,1,bronze,79,b,-j*PI/5);
      put('hongluSeat',...face(0,y,.688),.935,.986,.094,bronze,79,b);
      for(const t of sides){
        beam(...face(t*1.747,y+4.579,.766),...face(t*.024,y+4.664,.766),.066,leaf,brass);
        beam(...face(t*1.72,y+4.583,.77),...face(t*1.17,y+4.016,.77),.055,bronze,brass);
        put('socket',...p(t*2.359,deck+.763,socket),.76,.267,.741,bronze,brass,a);
        put('collar',...p(t*2.217,deck+1.005,q>0?.687:-.242),.641,.147,.634,gold,brass,a,-t*.51);
      }
      for(const [h,z,w,c] of [[3.86,.795,1.45,bronze],[3.86,.878,1.189,gold],
        [3.574,.961,.861,sea],[3.566,1.016,.734,bronze]])
        put('hongluClasp',...face(0,y+h,z),w,w,1,c,c===sea?76:79,b);
      put('wire',...face(0,y,1.241),5.079,5.079,3.827,gold,78,b);
      put('wire',...face(0,y,1.207),6.163,6.163,6.139,sea,76,b);
      put('wire',...face(0,y,.905),4.714,4.714,2.446,bronze,79,b);
      for(const t of sides){
        put('courtScroll',...face(t*.183,y+3.104,1.219),.392,.391,.118,leaf,brass,b,t*.328);
        put('tablet',...face(t*.187,y+3.072,1.222),.121,.378,.081,bronze,79,b,-t*.426);
        pin(.056*t,3.107,1.263,.09,gold);
        // The hanging handles turn beneath the ends of the hood.
        put('filet',...face(3.864*t,y+.057,.583),.373,.355,.581,iron,79,b);
        put('lip',...face(3.843*t,y-.375,.598),.333,.774,1.079,bronze,79,b);
        pin(1.557*t,3.869,.895,.261,bronze);
      }
      // Four flower-shaped leather patches at the compass points. Two
      // descending rows of turquoise buttons sit in the clear quadrants.
      for(let j=0;j<4;j++){
        const axis=j*turn;
        const rosette=(id,z,w,h,l,c,m,roll=0)=>
          put(id,...at(axis,1.966,z),w,h,l,c,m,b,roll-axis);
        rosette('hongluRosette',.919,1.389,1.416,.732,oak,wood);
        rosette('hongluRosette',.956,1.141,1.148,.613,red,77);
        rosette('hongluRosetteLip',.988,1.152,1.159,.792,0xb48967,79);
        rosette('hongluRosette',.986,.938,.929,.527,iron,79);
        rosette('milled',1.016,.276,.276,1.066,gold,78);
        pin(axis,1.966,1.017,.208,bronze);
        for(let i=0;i<4;i++){
          const angle=turn*(i+.5);
          rosette('hongluFlowerCusp',1.007,1.026,.922,.588,0xc38256,79,angle);
          rosette('hongluFlowerCusp',1.03,.624,.803,.433,oak,77,angle);
        }
        for(const sign of sides){
          const theta=axis+sign*.103;
          pin(theta,2.177,1.006,.067,leaf);
          pin(axis+sign*.123,1.727,.983,.073,gold);
        }
        const slope=axis+PI/4;
        for(const [r,w] of [[1.42,.337],[1.878,.168],[2.141,.074]]){
          const z=.911+w*.271;
          put('collar',...at(slope,r,.901+w*.117),w*1.078,w*.36,w*1.078,iron,79,b,0,turn);
          put('lip',...at(slope,r,z-.012),w,w,w*1.617,bronze,79,b);
          put('bead',...at(slope,r,z),w*.872,w*.872,w*.564,green,76,b);
        }
      }
    });
  }
  // The padded striking face stops a finger's breadth in front of the
  // taut hide. A bronze axle couples the arm to the two cheek bearings.
  const pivot=3.568,depth=1.702;
  work.put('shaft',...p(0,5.012,depth),.191,4.024,.191,oak,wood,a);
  work.put('filet',...p(0,6.981,depth),.318,.899,.276,0x69332b,wood,a);
  work.put('shaft',...p(0,y,1.546),.31,.579,.31,red,wood,a,0,turn);
  work.put('hongluMallet',...p(0,y,1.195),.469,.497,.467,0xab6848,9,a,0,turn);
  // The heel passes through the front of the timber plinth to carry
  // both bearings. The apron is a separate run of panels in front.
  work.put('filet',...p(0,2.791,1.367),1.429,.347,1.283,oak,wood,a);
  work.put('filet',...p(0,3.229,depth),1.178,.668,.567,sea,brass,a);
  const rimZ=Z+2.266;
  work.put('filet',X,2.041,rimZ,8.096,1.015,.527,wine,wood);
  work.put('filet',X,2.613,rimZ,8.231,.174,.647,sea,brass);
  work.put('filet',X,2.729,rimZ,8.387,.091,.712,gold,brass);
  work.put('filet',X,3.161,rimZ,7.587,.862,.213,timber,wood);
  work.put('filet',X,3.692,rimZ,7.772,.219,.407,bronze,brass);
  work.put('filet',X,3.856,rimZ,7.899,.111,.509,sea,brass);
  work.near(X,Z,d=>{
    const {put,beam}=d;
    put('brocade',...p(0,deck+.278,1.178),5.49,.404,1,sea,11,a);
    put('shaft',...p(0,pivot,depth),.197,1.272,.197,bronze,79,a,turn);
    put('filet',...p(0,3.407,1.38),1.072,.412,.427,bronze,79,a);
    for(const t of sides){
      put('tablet',...p(t*.339,3.623,depth),.247,1.174,.438,sea,76,a);
      put('tablet',...p(t*.339,3.91,depth+.212),.161,.469,.064,gold,78,a);
      put('collar',...p(t*.498,pivot,depth),.416,.165,.416,gold,78,a,turn);
      put('hongluStud',...p(t*.595,pivot,depth),.286,.165,.286,bronze,80,a,-t*turn);
      put('filet',...p(0,6.983+t*.348,depth),.329,.073,.288,bronze,79,a);
      put('collar',...p(0,4.211+t*.094,depth),.227,.063,.227,bronze,79,a);
      put('bead',X+t*3.814,3.876,rimZ,.243,.334,.239,gold,brass);
      const u=t*3.613;
      put('shaft',X+u,deck+.477,Z+1.801,.22,.96,.22,red,wood);
      put('finial',X+u,deck+1.016,Z+1.801,.393,.479,.393,leaf,brass);
      beam(X+u,deck+.934,Z+1.801,X+u,deck+.934,rear+.19,.155,bronze,brass);
      put('shaft',X+u,deck+.477,rear+.19,.22,.96,.22,red,wood);
    }
    put('hongluStud',...p(0,y,1.851),.168,.088,.168,gold,80,a,0,turn);
    put('collar',...p(0,y,1.419),.338,.092,.338,gold,78,a,0,turn);
    for(let j=0;j<6;j++){
      put('hongluBinding',...p(0,y,1.15+j*.029),.47,.035,.47,j%2?oak:bronze,27,a,0,turn);
      put('shaft',...p(0,6.289+j*.041,depth),.214,.043,.214,j%2?oak:body,27,a);
    }
    for(let i=-3;i<=3;i++){
      const u=X+i*1.054;
      put('tablet',u,3.162,rimZ+.121,.943,.827,.131,i%2?0x532727:0x604037,wood);
      put('filet',u,2.098,rimZ+.324,.869,.767,.187,oak,wood);
      put('brocade',u,2.098,rimZ+.424,.758,.571,1,sea,11);
      for(const t of sides){
        put('filet',u+t*.439,3.165,rimZ+.194,.071,.867,.098,bronze,brass);
        put('tablet',u+t*.354,3.504,rimZ+.206,.173,.217,.056,bronze,brass,0,t*.674);
      }
    }
    for(let i=0;i<8;i++){
      const u=X+(i-3.5)*1.054;
      put('hongluApronKey',u,3.187,rimZ+.237,1,1.087,1,gold,78);
      put('filet',u,3.127,rimZ+.298,.146,.661,.036,bronze,79);
      put('hongluStud',u,3.475,rimZ+.309,.102,.057,.102,bronze,80,0,0,turn);
    }
    put('filet',X,3.796,rimZ+.242,7.914,.063,.149,leaf,78);
  });
}
