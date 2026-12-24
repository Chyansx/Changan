// Two open gate leaves, a coffered ceiling and a hand-worked checking
// table. The hinges stay by the wall. The space down the centre stays
// clear from the bridge to the first transverse street inside the city.
function mingdePassage(k){
  const {sides,put,box,beam,near,patch,wood,stone,brass,red,wine,dark,jade,
    bronze,gold,iron,slate,ash,lantern,bracket}=k;
  const {PI,cos,sin,abs}=Math,turn=PI/2;
  const maskDepth=8.139,mid=7.921;
  // Raised brows taper from the bridge of the nose to the ears. A
  // hollow tongue runs along each one rather than being painted on.
  for(const s of sides){
    patch(s===-1?'mingdeLeftBrow':'mingdeRightBrow',19,8,(u,v)=>{
      const a=PI*2*v;
      const x=.019+.991*u,y=.167+.419*sin(2.11*u)+.201*u*u;
      const thick=.025+.129*sin((.167+.824*u)*PI);
      return [s*x,y+sin(a)*thick,.484-.374*u*u+cos(a)*thick*(1+.134*cos(5*a)),u,v];
    });
  }
  patch('mingdeMask',32,20,(u,t)=>{
    const a=u*PI*2,b=t*PI,cheek=sin(b),out=cos(a),nose=Math.max(0,out)**12;
    const snout=.437*Math.exp(-(((t-.609)/.156)**2))*nose;
    const rim=.036*sin(10*a)*cheek;
    return [sin(a)*cheek*(.771+.112*sin(9*b)+rim),cos(b)*.796,
      (.331+rim)*out*cheek+snout,u,t];
  });
  for(const s of sides){
    const a=-s*turn;
    const at=(u,h,l=0)=>[s*(maskDepth-l),h,mid+s*u];
    const panel=s*8.792;
    box(panel,11.966,5.656,.708,22.914,9.629,0x652825,wood);
    box(panel,11.902,-5.111,.572,23.231,11.639,0x504b51,111);
    for(const y of [.685,1.876,7.568,13.651,20.79,23.24]){
      box(s*8.359,y,5.627,.331,y<1?.398:.336,9.83,dark,wood);
      box(s*8.176,y,5.627,.146,.174,9.883,bronze,brass);
    }
    for(const Z of [-9.114,-4.267,.646,10.713]){
      put('shaft',s*8.496,12.473,Z,1.21,24.338,1.21,red,36);
      put('socket',s*8.496,1.091,Z,1.748,1.703,1.748,slate,stone);
      for(const y of [2.039,2.578,11.912,20.671,22.368])
        put('collar',s*8.496,y,Z,1.478,.321,1.478,bronze,brass);
      near(s*8,Z,d=>bracket(d,s*8.372,21.19,Z,1.668,a));
    }
    for(const Z of [-6.764,-1.794]){
      box(s*8.421,10.678,Z,.144,14.799,3.837,jade,wood);
      box(s*8.317,10.678,Z,.139,14.414,3.482,0x392e2b,wood);
      for(const y of [3.13,18.251,18.79])box(s*8.17,y,Z,.314,.256,4.071,bronze,brass);
      near(s*8,Z,d=>{
        for(let i=-4;i<=4;i++)d.box(s*8.212,10.685,Z+.372*i,.096,14.153,.091,wine,wood);
        for(let j=0;j<3;j++){
          const y=5.231+j*5.402;
          d.box(s*8.057,y,Z,.233,2.137,2.137,wine,wood,0,0,PI*.25);
          d.put('brocade',s*7.926,y,Z,1.919,1.919,1,0x513924,6,a,PI*.25);
        }
      });
    }
    for(const Z of [-7.02,2.496,9.51]){
      const y=Z<0?8.46:10.246;
      beam(s*8.662,y+3.082,Z,s*6.69,y+3.082,Z,.318,wine,wood);
      beam(s*8.462,y+1.738,Z,s*6.92,y+3.137,Z,.193,bronze,brass);
      lantern(s*6.752,y,Z,1.367,2.174);
    }
    near(panel,5.81,d=>{
      for(let i=0;i<14;i++){
        const z=1.219+.674*i;
        d.put('filet',s*8.392,11.821,z,.221,22.309,.663,[0x793026,0x652727,0x6c2a21][i%3],wood);
      }
      for(const z of [1.538,2.79,4.042,5.294,6.546,7.798,9.05,10.302]){
        for(let i=0;i<11;i++){
          const y=1.287+i*2.025;
          if(Math.hypot(z-mid,y-4.981)<2.18)continue;
          d.put('pole',s*8.244,y,z,.472,.116,.472,0x503123,brass,a,0,turn);
          d.put('bead',s*8.127,y,z,.354,.342,.346,i%3?bronze:gold,brass);
        }
      }
      // Three chased hinge straps. Cut-backs at the ends leave the
      // changing plank widths visible between bands of work-hardened iron.
      for(const h of [2.861,12.121,21.247]){
        d.box(s*8.171,h,2.933,.187,.473,4.15,iron,brass);
        d.box(s*8.067,h,2.938,.064,.077,4.194,bronze,brass);
        d.box(s*8.109,h,5.04,.188,.543,.534,iron,brass,0,0,PI*.25);
        d.put('collar',s*8.446,h,.666,1.494,.763,1.494,iron,brass);
        for(let j=0;j<5;j++)d.put('bead',s*8.007,h,1.743+j*.809,.134,.153,.153,bronze,brass);
      }
    });
    near(s*8,mid,d=>{
      const h=5.224;
      const place=(kind,u,v,p,w,H,D,c,m=brass,r=0,l=0)=>
        d.put(kind,...at(u,h+v,p),w,H,D,c,m,a,r,l);
      place('octBase',0,0,-.023,3.104,.424,3.104,iron,brass,0,turn);
      place('octBase',0,0,.161,2.873,.102,2.873,bronze,brass,0,turn);
      place('petalDisc',0,0,.225,2.648,2.648,1,0x9b5b34,6);
      for(const [w,p,c] of [[2.633,.213,gold],[2.389,.233,dark],[2.07,.257,bronze]])
        place('milled',0,0,p,w,w,2.12,c);
      for(let i=0;i<16;i++){
        const A=i*PI/8;
        place('bead',1.221*cos(A),1.221*sin(A),.271,.109,.138,.118,gold,brass,A);
        if(i%2===0)continue;
        place('finBlade',.692*sin(A),.692*cos(A),.273,.432,.463,.216,bronze,brass,-A);
      }
      place('mingdeMask',0,.021,.42,1,1,1,0x9f703d);
      for(const t of sides){
        place(t>0?'mingdeRightBrow':'mingdeLeftBrow',0,.027,.32,1,1,1,0xb57c42);
        place('bead',t*.329,.133,.712,.391,.304,.247,iron);
        place('bead',t*.329,.107,.826,.252,.233,.13,0x407466,15);
        place('bead',t*.339,.099,.889,.107,.138,.049,dark);
        place('bead',t*.366,.139,.914,.043,.038,.017,gold);
        place('finBlade',t*.373,-.186,.743,.229,.48,.193,gold,brass,t*2.72);
        place('bead',t*.196,-.216,.986,.342,.229,.245,bronze);
        place('bead',t*.166,-.239,1.096,.14,.089,.033,iron,brass,t*.336);
        for(let j=0;j<4;j++){
          const angle=t*(.831+j*.437);
          place('finBlade',.508*sin(angle),.478*cos(angle),.564,.327,.632,.467,
            j%2?0x7d5736:0xbe8042,brass,-angle);
        }
        for(const m of [-1,1]){
          const C=t*(.478+.169*m);
          place('lip',C,-.251+.163*m,.594,.371,.393,1.41,bronze);
        }
      }
      // The ring passes through the hanging staple instead of lying
      // flush against the mask. The centre remains open from either side.
      place('bead',0,-.478,.732,.503,.201,.377,iron);
      d.put('lip',...at(0,h-.529,.809),.452,.476,1.658,bronze,brass,a+turn);
      place('lip',0,-1.289,.867,1.772,1.772,2.272,0xc49356);
      for(const t of sides)for(let j=0;j<4;j++){
        const A=t*(.62+.267*j);
        place('bead',.818*sin(A),-1.289+.818*cos(A),.867,.209,.069,.212,bronze,brass,-A);
      }
      place('bead',0,-2.104,.868,.301,.231,.239,jade,15);
    });
  }

  // A deep octagonal well, visible through the centre of the lower
  // square beams, narrows into an inverted flower with eight brackets.
  for(const s of sides){
    box(s*7.414,24.292,0,1.127,1.68,22.137,red,wood);
    box(0,24.069,s*7.233,15.34,1.526,1.047,red,wood);
    box(0,24.821,s*9.56,15.688,1.541,3.661,wine,wood);
    for(const y of [23.307,23.66]){
      box(s*6.882,y,0,.235,.214,15.27,bronze,brass);
      box(0,y,s*6.683,13.684,.211,.248,bronze,brass);
    }
  }
  put('octBase',0,25.473,0,14.947,.689,14.947,dark,wood);
  put('petalDisc',0,25.104,0,11.73,11.73,1,0x37615d,6,0,0,turn);
  for(const s of sides)for(const f of sides){
    beam(s*7.012,23.619,f*2.912,s*2.908,23.619,f*7.013,.773,jade,wood);
    beam(s*7.043,23.183,f*2.814,s*2.893,23.183,f*7.049,.189,bronze,brass);
    box(s*6.612,23.194,6.476*f,.242,1.426,.239,bronze,brass);
    lantern(s*6.612,21.667,6.476*f,1.133,.939);
  }
  near(0,0,d=>{
    for(let j=0;j<4;j++){
      const y=23.49+.413*j,r=6.572-.587*j;
      function node(i,dh=0){
        const a=PI/8+i*PI/4;
        return [r*sin(a),y+dh,r*cos(a)];
      }
      for(let i=0;i<8;i++){
        const A=i*PI/4;
        d.beam(...node(i),...node(i+1),.593,j%2?red:jade,wood);
        d.beam(...node(i,-.29),...node(i+1,-.29),.137,gold,brass);
        d.box(...node(i,-.25),.687,.441,.732,wine,wood,A);
        d.put('bead',...node(i,-.498),.323,.179,.323,gold,brass);
        d.put('brocade',r*.919*sin(A),y-.316,r*.919*cos(A),.671*r,.387,1,
          0x956038,11,A,0,turn);
        const D=r*.919-.124;
        for(const t of [-1,1]){
          const X=D*sin(A)+t*.723*cos(A),Z=D*cos(A)-t*.723*sin(A);
          d.box(X,y-.261,Z,.155,.226,1.116,bronze,brass,A,0,.399);
        }
      }
    }
    for(const [r,y,t,c] of [[4.936,24.786,.353,red],[4.707,24.64,.199,bronze],
      [4.39,24.721,.099,gold],[2.331,24.763,.229,bronze],[1.746,24.562,.299,red]]){
      d.put('milled',0,y,0,r*2,r*2,t*27,c,brass,0,0,turn);
    }
    for(const [n,r,stem,drop,c] of [[24,1.974,2.122,1.389,0x478878],[16,1.325,1.946,1.901,0xb58b48],[12,.614,1.479,2.997,0x428f82]]){
      for(let j=0;j<n;j++){
        const A=(j+.5)*2*PI/n;
        d.put('lotusBlade',r*sin(A),24.692,r*cos(A),1.125,stem,drop,c,brass,A,0,turn);
      }
    }
    d.put('socket',0,23.79,0,1.769,1.881,1.769,bronze,brass,0,0,PI);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      for(const t of [-1,1]){
        const X=sin(a)*3.512+cos(a)*t*.29,Z=cos(a)*3.512-sin(a)*t*.29;
        d.beam(X,24.241,Z,.099*sin(a),20.85,.099*cos(a),.069,bronze,brass);
      }
    }
  });
  lantern(0,19.33,0,1.849,2.843);
  mingdeCustoms(k);
}
