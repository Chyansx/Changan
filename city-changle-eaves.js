// Draw in metres from an architectural datum. Keep the brackets, lamps
// and fine details in the same frame as the walls, even when deferred.
function changleStreetFrame(work,x,z){
  function translate(d){
    const put=(name,u,h,v,...args)=>d.put(name,x+u,h,z+v,...args);
    const box=(u,h,v,...args)=>d.box(x+u,h,z+v,...args);
    const beam=(u,h,v,U,H,V,...args)=>d.beam(x+u,h,z+v,x+U,H,z+V,...args);
    const halo=(u,h,v,...args)=>d.halo(x+u,h,z+v,...args);
    return {...d,put,box,beam,halo};
  }
  const near=(u,v,draw)=>work.near(x+u,z+v,d=>draw(translate(d)));
  return {...translate(work),near};
}

// The street bends away from the fish standard. Measure the two storeys
// from the eastern tip of the low eave. The upper balcony stops one bay
// short so it frames the second roof behind it instead of closing the sky.
function changleEaveShops(city,roof){
  const work=changleStreetFrame(city,70.18,98.015);
  const {box,put,beam,sides,wood,stone,brass}=work;
  const {PI}=Math;
  const {elevation}=changleTowerJoinery(work,roof);
  const red=0x74312a,umber=0x42232a,gilt=0xa47342,jade=0x20383b;
  const x=-5.419,z=3.04;
  box(x,.137,z,6.669,.274,3.91,0x776161,stone);
  box(x,.346,z,6.583,.173,3.84,0x9e7b5d,stone);
  box(x,2.445,z,6.39,4.083,3.438,umber,wood);
  // Windows wrap the two returns. Deep hoods between the lintels cast
  // a tapered shadow over the transoms even when viewed from below.
  for(let i=0;i<4;i++){
    const f=elevation(x,z,i*PI/2);
    const {at,bar}=f,n=i%2?2:4,w=i%2?3.438:6.39,r=i%2?3.195:1.719;
    for(let j=0;j<n;j++){
      const mid=w*((j+.5)/n-.5),span=w/n;
      const door=(j===1||j===2)&&i===2;
      if(door){
        for(const s of sides){
          const u=mid+s*span*.225;
          bar(u,1.717,r+.064,span*.437,2.602,.127,red);
          bar(u,1.18,r+.137,span*.312,1.134,.052,umber);
          bar(u,2.351,r+.142,span*.347,1.065,.052,j===1?0xffc78b:0xe39753,2);
          bar(u,2.408,r+.201,.052,1.044,.067,jade);
          put('milled',...at(mid+s*.124,1.496,r+.196),.108,.139,.427,gilt,brass,i*PI/2);
          put('bead',...at(mid+s*.122,1.554,r+.181),.048,.048,.096,gilt,brass,i*PI/2);
        }
      }else{
        bar(mid,.862,r+.113,span-.089,.853,.247,red);
        bar(mid,.906,r+.253,span-.261,.574,.047,jade);
        bar(mid,1.327,r+.218,span+.027,.122,.446,umber);
        bar(mid,1.421,r+.241,span+.055,.061,.475,gilt,brass);
        f.lights(mid,2.24,r+.123,span-.219,1.531,2,true,j*2+i);
      }
      for(let k=-2;k<=2;k++){
        const u=mid+.156*k*span;
        bar(u,3.233,r+.126,span*.125,.371,.146,j%2?0xea8946:0xffca89,2);
        bar(u,3.212,r+.227,.041,.498,.057,red);
      }
      bar(mid,3.527,r+.273,span+.046,.21,.64,jade);
      bar(mid,3.412,r+.304,span+.013,.047,.637,gilt,brass);
      if(i===1||i===2)bar(mid,3.598,r+.554,span-.173,.112,.421,red);
    }
  }
  for(const q of sides){
    const Z=z+1.887*q;
    box(x,3.669,Z,6.971,.238,.237,red,wood);
    box(x,3.797,Z,6.986,.069,.274,gilt,brass);
    box(x,3.955,Z,7.29,.249,.38,jade,wood);
    for(let j=-2;j<=2;j++){
      const X=x+1.604*j;
      put('shaft',X,2.077,Z,.239,3.619,.239,red,wood);
      put('socket',X,.425,Z,.392,.425,.388,0x564a50,stone);
      for(const h of [.701,2.922,3.47])put('collar',X,h,Z,.312,.114,.312,gilt,brass);
      for(const s of sides){
        beam(X,2.994,Z,X+s*.517,3.631,Z,.155,red,wood);
        box(X+s*.18,3.343,Z,.281,.119,.292,umber,wood);
      }
      if(q>0)continue;
      // Each wall post carries a single inclined arm and three short
      // crosspieces. The lifting end of the gutter has a taller saddle.
      const rank=Math.abs(j),reach=Z-.102;
      put('changleHaunch',X,2.881,Z,.958,.631,.162,umber,wood,-PI/2);
      beam(X,3.065,Z+.084,X,3.818,.192,.133,red,wood);
      for(let k=0;k<3;k++){
        const h=3.284+.212*k,v=Z-.21-.325*k;
        box(X,h,v,.217,.145,.628,k===1?jade:red,wood);
        box(X,h+.037,v-.278,.468+.164*k,.119,.161,umber,wood);
        box(X,h+.005,v-.365,.12,.089,.043,gilt,brass);
        for(const s of sides)box(X+s*(.177+.083*k),h+.131,v-.259,.127,.106,.197,red,wood);
      }
      box(X,3.813,Z-.5*reach,.206,.128+rank*.016,reach,umber,wood);
    }
  }
  // The smaller end bay remains open, admitting the light between the
  // post and the shop. Its half-landing carries the low green awning.
  for(const v of [1.167,2.272]){
    box(-1.481,3.729,v,1.754,.274,.261,umber,wood);
    put('shaft',-.869,1.947,v,.206,3.78,.211,red,wood);
    put('socket',-.869,.241,v,.483,.482,.481,0x73615b,stone);
    put('collar',-.869,3.238,v,.306,.124,.309,gilt,brass);
    beam(-.869,2.99,v,-1.597,3.704,v,.151,umber,wood);
    put('pole',-.869,4.548,v,.181,1.875,.181,red,wood);
  }
  put('changleHaunch',-.869,2.947,1.172,1.026,.845,.186,umber,wood,-PI/2);
  box(-.869,3.847,.753,.28,.25,1.476,jade,wood);
  for(const s of sides){
    beam(-.869,3.532,.93,-.869+s*.447,3.981,.114,.115,red,wood);
    box(-1.98,5.277,1.894+s*.511,2.651,.242,.198,red,wood);
    beam(-.869,4.641,1.733+s*.547,-1.651,5.256,1.905+s*.532,.118,umber,wood);
  }
  box(-1.977,5.429,1.898,2.719,.141,1.516,jade,wood);
  for(let j=0;j<5;j++){
    const u=-.826-j*.595;
    box(u,5.842,1.192,.075,.874,.083,red,wood);
    put('bead',u,6.292,1.192,.117,.119,.108,gilt,brass);
  }
  for(const h of [5.659,6.207]){
    box(-2.02,h,1.192,2.501,.087,.118,red,wood);
    box(-.826,h,1.859,.108,.087,1.414,red,wood);
  }
  // The little stacked shades belong to the upper landing. The upright
  // passes outside the gallery roof, with the lamp pair on a short arm.
  const mast=-1.536,edge=1.128;
  for(const h of [5.659,6.207]){
    beam(mast,h,edge,-1.421,h,1.192,.077,gilt,brass);
    put('collar',mast,h,edge,.128,.091,.127,gilt,brass);
  }
  put('shaft',mast,8.436,edge,.047,5.856,.047,umber,wood);
  for(const [h,w,dye] of [[6.287,1.623,0x264e45],[8.173,1.616,0x596348],
    [9.982,1.796,0x784537],[11.369,1.785,0x275045]]){
    changleBalconyShade(work,mast,h,edge,0,w,dye,89);
  }
  const u=mast-1.074,v=edge-.351;
  beam(mast,7.999,edge,u,8.239,v,.078,umber,wood);
  beam(mast,8.541,edge,u,8.239,v,.057,gilt,brass);
  for(let j=0;j<2;j++){
    const h=7.673-.439*j;
    changleLamp(work,u,h,v,.354,.391,j?0xffd790:0xffc46d,j?h+.253:8.239);
    if(j)put('wineTassel',u,h-.252,v,.077,.245,.078,red,42);
  }
  changleShopSkirt(work);
  changleShopGallery(work,roof);
}

// The short roof behind the shop climbs over an external stair. The
// upper landing returns to the next veranda, clear of the main road.
const musicStair={x:71.26,toe:97.134,head:101.943,count:21,width:1.398,deck:4.668,
  front:103.705,aisle:105.328,west:70.508,east:72.754};
function changleStairRoof(work,deck){
  const {box,beam,put,sides,wood,stone,brass}=work;
  const red=0x843c2d,ink=0x46252c,jade=0x1c4246,leaf=0xb47c45;
  const {x,toe:z,head,count,width,west,east,front}=musicStair;
  const run=head-z,tread=run/count,step=deck/count;
  for(let i=0;i<count;i++){
    const Y=(i+.5)*step,Z=z+(i+.5)*tread;
    box(x,Y-.015,Z,width,step+.03,tread+.006,i<3?0x755c54:red,i<3?stone:wood);
    box(x,Y+.096,Z-tread*.5+.035,width+.059,.037,.074,ink,wood);
    for(const s of sides)box(x+s*.474,Y+.114,Z,.031,.009,tread-.017,leaf,brass);
  }
  // A full bay spans the old break before the gallery. Turn the
  // outer guard around the corner to meet its own post.
  const mid=(west+east)*.5;
  box(mid,deck-.128,(head+front)*.5,east-west+.172,.252,front-head+.05,jade,wood);
  for(let i=0;i<6;i++){
    const v=head+(i+.5)*.224;
    box(mid,deck+.011,v,east-west,.026,.217,i%2?0x7d4830:0x724531,wood);
  }
  for(const u of [west,east])box(u,deck-.182,(head+front)*.5,.176,.365,front-head+.11,ink,wood);
  for(const v of [head+.269,front-.29])box(mid,deck-.279,v,east-west+.258,.192,.217,ink,wood);
  for(const h of [.315,.937]){
    const c=h<.5?red:leaf,m=h<.5?wood:brass;
    for(const u of [west,east])beam(u,deck+h,head+.326,u,deck+h,front,.104,c,m);
    beam(x+width*.5,deck+h,head+.326,east,deck+h,head+.326,.104,c,m);
  }
  for(const u of [west,east])for(const v of [head+.326,head+1.04]){
    put('pole',u,deck+.514,v,.102,1.054,.102,red,wood);
    put('collar',u,deck+.927,v,.136,.068,.136,leaf,brass);
  }
  for(const s of sides){
    const X=x+s*width*.5;
    for(const h of [-.189,.812])
      beam(X,h+.072,z,X,deck+h+.072,z+run,h<0?.174:.093,h<0?ink:red,wood);
    for(let j=0;j<=7;j++){
      const y=j*deck/7,v=z+run*j/7;
      put('pole',X,y+.398,v,.097,.923,.097,jade,wood);
      put('collar',X,y+.755,v,.136,.069,.136,leaf,brass);
    }
    for(const t of [0,1]){
      const Z=t?head+.326:98.283,h=t?6.699:4.919;
      put('shaft',X,h*.5,Z,.17,h,.172,red,wood);
      put('socket',X,.262,Z,.31,.524,.31,0x645051,stone);
      box(X,h-.112,Z,.256,.173,t?1.028:.669,ink,wood);
      box(x+s*.464,h-.169,Z,.931,.197,.228,jade,wood);
      beam(X,h-.836,Z,X,h-.126,Z+(t?-.812:.685),.147,red,wood);
    }
  }
  const roof=(u,t,drop=0)=>[x+u*1.115,4.816+.293*t+1.642*t*t+.167*u**8-drop,97.703+1.932*t];
  work.patch('changleStairTiles',72,12,(u,t)=>{
    const [X,Y,Z]=roof(2*u-1,t);
    return [X-x,Y-4.816+.024*Math.cos(36*Math.PI*u),Z-97.703,u,t];
  });
  put('changleStairTiles',x,4.816,97.703,1,1,1,0x6a4436,3);
  for(const t of [0,1])for(let i=-6;i<6;i++)
    beam(...roof(i/6,t,.069),...roof((i+1)/6,t,.069),.146,t?jade:ink,wood);
  for(let j=-3;j<=3;j++)for(let i=0;i<6;i++){
    const rafter=t=>roof(j/3,t,.101+.064*t);
    beam(...rafter(i/6),...rafter((i+1)/6),.117,j%3===0?red:ink,wood);
  }
  box(x,6.637,101.063,2.165,.13,2.911,jade,wood);
  for(const s of sides){
    const X=x+s*.754;
    box(X,6.512,101.089,.193,.224,2.922,ink,wood);
    beam(X,5.284,99.069,X,6.553,99.737,.164,red,wood);
  }
  box(x,4.637,98.261,1.978,.226,.201,red,wood);
  changleLamp(work,x,4.11,98.269,.37,.637,0xffb144,4.559);
}

// The drip line and the actual tile caps follow one curve. Only the
// two ends lift. The apparent slope along the street comes from the plan.
function changleShopSkirt(work){
  const {box,put,beam,wood,stone,brass}=work;
  const {PI,cos}=Math;
  const tile=0x263948,umber=0x36212a,gilt=0xaa793e,red=0x6d312c,jade=0x19363b;
  const length=9.08,depth=2.122,over=-.5*length,top=4.09;
  const edge=(u,t,h=0)=>{
    const bend=.418*u**14+.13*(1.-u)**6;
    const rise=.311*t+.622*t*t+bend*(1.-t)**2;
    return [over+(u-.5)*(length-1.016*t),top+rise+h,t*depth];
  };
  const n=80;
  work.patch('changleEaveTiles',n*4,9,(u,v)=>{
    const t=1.-v,[X,Y,Z]=edge(u,t);
    const roll=.023*(.5+.5*cos(n*u*2*PI));
    return [(X-over)/length,Y-top+roll,Z/depth,u,v];
  });
  put('changleEaveTiles',over,top,0,length,1,depth,tile,3);
  for(let j=0;j<26;j++)for(const [t,h,w,c] of [[0,-.064,.121,umber],[0,-.136,.029,gilt],
    [.14,-.199,.152,red],[.43,-.245,.21,jade],[.79,-.234,.19,red]]){
    beam(...edge(j/26,t,h),...edge((j+1)/26,t,h),w,c,c===gilt?brass:wood);
  }
  for(const u of [0,1]){
    for(let j=0;j<8;j++){
      beam(...edge(u,j/8,.038),...edge(u,(j+1)/8,.038),.134,tile,stone);
      beam(...edge(u,j/8,.103),...edge(u,(j+1)/8,.103),.039,gilt,brass);
    }
    put('finial',...edge(u,.03,.181),.132,.338,.133,gilt,brass);
  }
  work.near(over,1.066,d=>{
    for(let j=0;j<=n;j++){
      const u=j/n,[X,Y,Z]=edge(u,0);
      d.put('tileCap',X,Y-.015,Z-.05,.107,.102,.124,tile,stone,PI,0,1.355);
      d.put('collar',X,Y-.016,Z-.105,.088,.014,.088,0x76543d,brass,0,0,-1.401);
      d.put('bead',X,Y-.017,Z-.118,.032,.034,.018,gilt,brass);
      if(j<n)d.beam(...edge((j+.5)/n,.027,-.12),...edge((j+.5)/n,.671,-.18),.059,red,wood);
    }
  });
  // The close pair hangs together at the western tip, with a single
  // smaller light near the opposite post. No extra lamp by the fish.
  for(const [u,v,start,r,h,count] of [[-8.091,-.071,3.838,.401,.445,2],[-.451,-.059,3.612,.398,.432,1]]){
    const y=start+h*.745;
    box(u,y,.538,.103,.082,1.539,umber,wood);
    beam(u,3.403,1.127,u,y,.108,.093,jade,wood);
    for(let j=0;j<count;j++){
      const H=start-j*(h+.067);
      changleLamp(work,u,H,v,r,h,j?0xffcf82:0xffd69a,j?H+.565*h:y);
      if(j===count-1)put('wineTassel',u,H-.569*h,v,.096,.297,.096,red,42);
    }
  }
}

// Deep window sills occupy the space behind the first pitch. A short
// return opens onto the end bay; the room above steps back again at its
// corner. All balcony fittings share the post and handrail coordinates.
function changleShopGallery(work,roof){
  const {box,put,beam,sides,wood,brass}=work;
  const {PI}=Math;
  const {elevation}=changleTowerJoinery(work,roof);
  const house=-5.521,z=3.203,floor=6.957;
  const umber=0x402129,red=0x76312c,jade=0x20373a,bronze=0xac7340;
  box(house,5.438,z,6.189,2.547,2.899,0x492c33,wood);
  for(let i=0;i<4;i++){
    const angle=i*PI/2,{bar,at}=elevation(house,z,angle);
    const n=i%2?2:4,w=i%2?2.899:6.189,r=i%2?3.0945:1.4495;
    for(const h of [4.641,5.287,6.189,6.509]){
      bar(0,h,r+.058,w+.237,.164,.237,h===6.509?jade:umber);
      bar(0,h+.078,r+.161,w+.286,.041,.099,bronze,brass);
    }
    for(let k=0;k<=n;k++){
      const u=w*(k/n-.5);
      bar(u,5.621,r+.054,.161,2.293,.194,red);
      if(k===n)continue;
      const m=u+w/(2*n),b=w/n;
      bar(m,5.751,r+.043,b-.187,.751,.093,0x281d27);
      bar(m,5.717,r+.11,b-.32,.616,.054,(k+i)%2?0x753f34:0xbb643b,2);
      for(let j=-2;j<=2;j++)bar(m+b*j*.157,5.72,r+.172,.058,.672,.081,red);
      bar(m,5.937,r+.203,b-.164,.052,.052,umber);
      if(i===2){
        put('changleHaunch',...at(m,5.932,r+.206),.388,.638,.119,red,wood,-PI/2);
        bar(m,6.562,r+.291,.383,.181,.774,umber);
      }
    }
  }
  const left=-8.738,right=-2.904,x=(left+right)/2;
  const front=1.503,rear=4.803,mid=(front+rear)/2,span=right-left;
  const w=4.111,d=2.118,windows=3.416;
  const eave=8.789,lintel=eave-.314,height=eave-floor;
  box(x,6.792,mid,span+.17,.347,rear-front+.167,umber,wood);
  box(x,6.952,mid,span+.251,.069,rear-front+.216,0x763728,wood);
  box(x,floor+.5*height,windows,w,height,d,umber,wood);
  for(let i=0;i<4;i++){
    const a=i*PI/2,{bar,lights,at}=elevation(x,windows,a);
    const width=i%2?d:w,r=.5*(i%2?w:d);
    const count=i%2?2:4;
    lights(0,7.942,r+.033,width-.237,1.074,count,true,i+3);
    for(const h of [7.211,7.396,8.541,8.724]){
      bar(0,h,r+.087,width+.206,.105,.367,h<8?red:jade);
      bar(0,h+.053,r+.264,width+.248,.029,.058,bronze,brass);
    }
    for(let k=0;k<=count;k++){
      const u=width*(k/count-.5);
      bar(u,floor+.5*height,r+.161,.099,height,.195,red);
      if(k===count)continue;
      const m=u+width/(2*count);
      for(const s of sides)bar(m+s*width/count*.209,7.944,r+.231,.044,1.09,.058,umber);
      for(const h of [7.786,8.248])bar(m,h,r+.242,width/count-.049,.061,.074,red);
      put('filet',...at(m,8.094,r+.243),.124,.124,.041,bronze,brass,a,PI/4);
    }
  }
  const rail=floor+.541,sill=floor+.137;
  // Eight slender rail panels to the street, with four deeper returns
  // on each end. A load-bearing post is shared by the adjoining faces.
  for(let i=0;i<4;i++){
    const {bar,at}=elevation(x,mid,i*PI/2);
    const length=i%2?rear-front:span,r=i%2?span*.5:(rear-front)*.5;
    const count=i%2?4:8,step=length/count;
    for(const [h,b,v,c] of [[floor-.351,.103,.256,jade],[floor-.241,.177,.167,red],
      [sill,.065,.083,umber],[rail,.071,.103,red],[lintel,.186,.253,red],[eave-.131,.153,.383,jade]]){
      bar(0,h,r+.013,length+.078,b,v,c);
      if(b>.139||h===rail)bar(0,h+.19*b,r+v*.5+.031,length+.079,.019,.039,bronze,brass);
    }
    for(let j=0;j<count;j++){
      const u=step*j-length*.5,m=u+step*.5;
      if(j%2===0){
        put('pole',...at(u,floor+.5*height,r),.163,height+.082,.163,red,wood);
        put('socket',...at(u,7.081,r),.213,.179,.216,umber,wood);
        put('collar',...at(u,lintel-.327,r),.218,.058,.216,bronze,brass);
        bar(u,lintel-.121,r+.222,.292,.132,.693,umber);
        bar(u,lintel-.036,r+.443,.473,.077,.372,red);
        bar(u,lintel+.093,r+.407,.241,.201,1.109,red);
        bar(u,lintel+.193,r+.583,.441,.107,.884,umber);
        if(i===2){
          beam(...at(u,lintel-.335,r),...at(u,lintel+.178,r+.984),.123,red,wood);
          bar(u,lintel+.223,r+.438,.117,.162,1.728,jade);
        }
        for(const s of sides)beam(...at(u,lintel-.321,r),...at(u+s*.33,lintel-.037,r),.082,red,wood);
      }else{
        bar(u,7.262,r,.076,.614,.081,red);
        bar(u,rail+.071,r,.128,.073,.132,bronze,brass);
      }
      for(const q of sides)bar(m+q*step*.298,7.281,r,.038,.388,.046,umber);
      bar(m,7.377,r,step-.057,.035,.048,red);
      bar(m,7.232,r,.031,.285,.042,red);
    }
  }
  roof(x,eave,3.137,7.926,1.072,5.707,0,true,work);
  box(left,eave-.158,.971,.169,.174,1.743,umber,wood);
  beam(left,lintel-.487,front,left,eave-.174,.44,.118,red,wood);
  // The outer hip returns towards the landing. A fan of short rafters
  // carries it without touching the pole of the stacked shades.
  const hip=t=>[right-.22+t*1.308,eave-.16+.452*t*t,front-.243-1.017*t];
  for(let j=0;j<8;j++){
    const t=j/8;
    beam(...hip(t),...hip(t+.125),.141,jade,wood);
    const [X,H,Z]=hip(t);
    beam(X-.558,eave-.109,Z+.728,X,H-.066,Z,.069,umber,wood);
  }
  // Splayed rafters under the lifted end of the gutter. The last one
  // meets the arris above the double lamps, clear of the canopy shaft.
  const soffit=t=>[right+.619+.477*t,eave-.537+.52*t+.247*t**5,front-.399-.854*t];
  for(let j=0;j<=13;j++){
    const t=j/13,[X,Y,Z]=soffit(t);
    const start=[right-.535+t,eave-.149+.132*t,front-.26-.694*t];
    beam(...start,X,Y,Z,.081,0x936131,wood);
    beam(start[0],start[1]-.042,start[2],X,Y-.042,Z,.024,bronze,brass);
    put('bead',X,Y,Z,.097,.087,.093,jade,wood);
    if(j<13)beam(X,Y,Z,...soffit((j+1)/13),.097,jade,wood);
  }
  for(const t of [0,.33,.66]){
    beam(right,lintel-.323,front-.097,...soffit(t),.113,red,wood);
  }
  for(const q of sides){
    box(right+.105*q,lintel-.072,front-.177,.093,.322,.331,red,wood);
    put('filet',right+.105*q,lintel-.087,front-.361,.132,.132,.061,bronze,brass,0,PI/4);
  }
  for(let j=0;j<2;j++){
    const h=8.048-.495*j;
    changleLamp(work,left-.088,h,.693,.376,.422,j?0xffd790:0xffc46d,j?h+.261:eave-.185);
    if(j)put('wineTassel',left-.088,h-.249,.693,.083,.273,.082,red,42);
  }
  // Both clamps land on the full-height column, not on the rail below.
  changleBalconyShade(work,x-.519,7.793,.527,.137,1.989,0x642c2c,96,[x,front,7.212,7.446]);
}

// The wall clamp, suspension rod and bamboo all follow the inclination
// of the canopy. This fitting is only used on the two south balconies.
function changleBalconyShade(work,x,y,z,slope,width,dye,mode,clamp){
  const {put,beam,wood,brass}=work;
  const {sin,cos,PI}=Math;
  const bronze=0xae7644,frame=0x51252a;
  const at=(u,v,w)=>[x+u,y+cos(slope)*v+sin(slope)*w,z-sin(slope)*v+cos(slope)*w];
  const h=width*.178;
  put('changlePaper',x,y,z,width,h,width,dye,mode,0,0,-slope);
  put('finial',...at(0,.058,0),.127,.187,.128,bronze,brass,0,0,-slope);
  if(clamp){
    const [post,anchor,base,head]=clamp;
    beam(...at(0,.063,0),...at(0,(base-y)/cos(slope),0),.061,frame,wood);
    for(const H of [base,head]){
      const pivot=at(0,(H-y)/cos(slope),0);
      beam(...pivot,post,H,anchor,.078,bronze,brass);
      put('bead',post,H,anchor,.113,.127,.117,bronze,brass);
      put('collar',...pivot,.114,.094,.113,bronze,brass,0,0,-slope);
    }
  }
  const polar=(a,t)=>at(.5*width*t*sin(a),(-.756*t-.244*t*t)*h-.022,.5*width*t*cos(a));
  for(let j=0;j<24;j++){
    const a=PI*j/12;
    beam(...polar(a,0),...polar(a,.572),.022,frame,wood);
    beam(...polar(a,.572),...polar(a,1),.018,bronze,brass);
    if(j%3===0)beam(...at(0,-.414,0),...polar(a,.569),.019,frame,wood);
  }
}
