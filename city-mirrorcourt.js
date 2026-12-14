// The same folded bronze feathers are mounted on the high wall and on
// the smaller mirror at the end of the walk. Batch the inlay by finish.
function mirrorCourtPlumes(T,geo){
  const {PI,sin,cos,abs,hypot}=Math;
  const parts=new Map();
  function strip(name,side,cols,rows,sample){
    if(!parts.has(name))parts.set(name,{p:[],uv:[],indices:[]});
    const {p,uv,indices}=parts.get(name);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows;
      const k=p.length/3;
      p.push(...sample(u,v));uv.push(u,v);
      if(!i||!j)continue;
      const a=k-cols-2,b=a+1,d=k-1;
      if(side>0)indices.push(a,b,k,a,k,d);
      else indices.push(a,k,b,a,d,k);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      // Sweep a creased section along the shaft. Its offset follows the
      // local normal so that the three vanes separate at their tips.
      function vane(u,t,lift=0){
        const angle=t*1.97,r=2.85+.38*j,h=2.94+1.67*j;
        const dx=r*1.97*cos(angle),dy=h+.44*t;
        const width=.042+(.91+.13*j)*sin(PI*t)**.68;
        const k=(u-.5)*width/hypot(dx,dy);
        const x=.28+.30*j+r*sin(angle)+dy*k;
        const y=-1.55+.16*j+h*t+.22*t*t-dx*k;
        const z=.084+.151*(2-j)+width*(.16-.27*abs(u-.5));
        return [s*x,y,z+lift];
      }
      strip('courtFeathers',s,4,24,vane);
      for(const start of [0,.461,.907]){
        const width=start===.461?.062:.093;
        strip('courtEdges',s,2,24,(u,v)=>vane(start+u*width,v,.023+.013*sin(u*PI)));
      }
      for(let k=0;k<6;k++){
        strip('courtBarbs',s,4,1,(u,v)=>vane(.51+u*.453,.221+.092*k+.075*u+.009*v,.038));
      }
    }
    // Curved lower forks join the setting without enclosing it in a wheel.
    for(const j of [0,1])strip('courtEdges',s,2,18,(u,t)=>{
      const y=-1.23-.232*j-1.067*sin(PI*t)+.588*t;
      return [s*(.12+3.42*t),y-(.126-.044*j)*u,.314+.046*sin(PI*u)];
    });
  }
  for(const [name,{p,uv,indices}] of parts){
    const g=geo[name]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
  }
}

function buildMirrorCourt(work){
  const {put,box,beam,level,halo,span,building,deck,random,copse,lamp,sides,
    wood,stone,plaster,brass,slate,rock,wine,red,timber,jade,tile,gold,amber}=work;
  const {PI,sin,cos,abs}=Math,turn=PI/2;
  const x=-451,z=-487,gate=z+64,base=6.26;
  const chalk=0xcabfb0,ash=0xa59a92,lead=0x354254,blue=0x14374a;
  const bronze=0xb18051,gilt=0xffce80,green=0x265058;
  mirrorCourtPlumes(work.T,work.geo);

  function crest(y,Z,k,polished){
    const p=(u,h,v)=>[x+u*k,y+h*k,Z+v*k];
    const coin=(dy,r,v,c)=>put('milled',...p(0,dy,v),r*k,r*k,k*3.2,c,brass);
    put('courtFeathers',x,y,Z,k,k,k,polished?0x1e4d50:0x213844,brass);
    put('courtEdges',x,y,Z,k,k,k,polished?gilt:0xffdfa9,brass);
    put('drumBarrel',...p(0,-.362,.247),1.99*k,.49*k,1.99*k,blue,brass,0,0,turn);
    coin(-.362,2.11,.408,bronze);
    coin(-.362,1.43,.509,gilt);
    put('ball',...p(0,-.362,.549),1.21*k,1.21*k,.67*k,0x7bdfd8,brass);
    halo(...p(0,-.362,.867),3.09*k,0x4ba898);
    for(const [Y,W,H] of [[1.411,1.16,2.246],[-3.228,.984,2.73]]){
      put('facet',...p(0,Y,.175),W*k,H*k,.58*k,blue,brass);
      put('facet',...p(0,Y,.41),W*k*.54,H*k*.79,.386*k,gilt,brass);
    }
    for(const s of sides)for(let j=0;j<2;j++){
      const h=1.41-j*.269,a=-s*(.61+.189*j);
      put('facet',...p(s*(.692+j*.544),.489+j*.519,.183),.64*k,h*k,.5*k,blue,brass,0,a);
      put('facet',...p(s*(.692+j*.544),.489+j*.519,.362),.284*k,h*k,.295*k,gilt,brass,0,a);
    }
    work.near(x,Z,d=>{
      d.put('courtBarbs',x,y,Z,k,k,k,bronze,brass);
      for(let j=0;j<16;j++){
        const a=j*PI/8;
        d.put('facet',...p(.869*sin(a),-.362+.869*cos(a),.51),.105*k,.188*k,.129*k,gilt,brass,0,-a);
      }
      if(!polished)return;
      for(const s of sides)for(const r of [4.84,5.62,6.43]){
        const point=i=>{
          const t=.322+i*.109;
          return p(s*r*sin(t),r*.738*cos(t)-.218,.024);
        };
        for(let i=0;i<22;i++)d.beam(...point(i),...point(i+1),.046,bronze,brass);
      }
    });
  }

  // The ridge and the shadow below the overhang stay in the city view.
  // The finer caps follow the hip surface sampled by createCity.
  function roof(X,Y,Z,w,h,depth,a=0,c=jade){
    const at=(u,v,b)=>[X+cos(a)*u+sin(a)*b,Y+v,Z-sin(a)*u+cos(a)*b];
    const size=Math.min(2.2,h*.398);
    put('roof',X,Y,Z,w,h,depth,c,3,a);
    box(...at(0,-size*.127,0),w*.87,.307*size,depth*.87,timber,wood,a);
    box(...at(0,h,0),w*.59,.251*size,.287*size,bronze,brass,a);
    for(const s of sides){
      beam(...at(s*.28*w,h,0),...at(s*(.3*w+.31*size),h+.498*size,0),.234*size,gold,brass);
      const edge=(q,v=0)=>at(q*w*.5,h*.32*abs(q)**5+size*v,s*depth*.5);
      box(...at(0,-.073*size,s*depth*.499),w*.592,.213*size,.191*size,wine,wood,a);
      for(const f of sides){
        beam(...edge(f*.58,-.078),...edge(f*.84,-.078),.204*size,wine,wood);
        beam(...edge(f*.84,-.078),...edge(f,-.078),.213*size,bronze,brass);
      }
    }
    work.near(X,Z,d=>{
      for(const s of sides)for(const f of sides){
        const hip=t=>at(s*w*(.29+.21*t),h*((1-t)**2+.32*t**3),f*depth*.5*t);
        for(let j=0;j<5;j++)d.beam(...hip(j/5),...hip((j+1)/5),.126*size,bronze,brass);
        const tip=hip(1);
        d.beam(...tip,...at(s*(w*.5+.24*size),.32*h+.35*size,f*(depth*.5+.172*size)),
          .158*size,gilt,brass);
      }
    });
  }

  // Illuminated bays sit behind projecting red posts. The window shader
  // shades the paper and lattice, including at the narrower return faces.
  function watchRoom(X,Y,Z,w,h,depth,n,a=0){
    const at=(u,v,b)=>[X+cos(a)*u+sin(a)*b,Y+v,Z-sin(a)*u+cos(a)*b];
    const size=h*.187,pitch=(w-size)/n;
    box(...at(0,h/2,0),w,h,depth,wine,wood,a);
    for(const [dy,height,over,c,m] of [[.016,.137,.631,timber,wood],[.109,.043,.554,bronze,brass],
      [.829,.119,.711,red,wood],[.95,.139,1.39,timber,wood]]){
      box(...at(0,h*dy,0),w+over*size,h*height,depth+over*size,c,m,a);
    }
    for(const s of sides){
      box(...at(s*(w*.5+.032),h*.454,0),.139,h*.484,depth*.837,0xc38353,2,a);
      for(let i=0;i<=n;i++){
        const u=pitch*(i-n*.5),b=s*depth*.5;
        box(...at(u,h*.48,b),size*.668,h*.796,size*.748,red,wood,a);
        if(i<n){
          const tint=[0xeab06e,0xbd784e,0xe7a05c,0x985843][(i+(s>0?1:0))%4];
          box(...at(u+pitch*.5,h*.444,b+s*.082),pitch-size*.58,h*.493,.227,tint,2,a);
        }
      }
      work.near(X,Z,d=>{
        for(let i=0;i<=n;i++){
          const u=pitch*(i-n*.5);
          for(let j=0;j<3;j++){
            const b=s*(depth*.5+size*(.298+j*.323));
            d.box(...at(u,h*(.71+j*.072),b),size*(1.02+.54*j),h*.074,size*.931,
              [wine,green,red][j],wood,a);
            d.box(...at(u,h*(.71+j*.072),b+s*.47*size),size*(.528+.34*j),h*.042,size*.13,bronze,brass,a);
          }
        }
        for(const v of [.182,.701])
          d.box(...at(0,h*v,s*(depth*.5+.241*size)),w,.143*size,.184*size,bronze,brass,a);
      });
    }
  }

  function hall(){
    const front=z+22.5;
    level(x,base,z,68,43.84,45,0xaea49c,plaster);
    for(const [y,w,h,d,c,m] of [[base,69.8,1.31,46.81,lead,stone],[7.57,70.2,.529,47.34,chalk,stone],
      [8.1,69.71,.32,46.79,bronze,brass],[48.57,68.97,.977,45.78,wine,wood],
      [49.54,69.56,.649,46.37,red,wood],[50.18,69.82,.261,46.52,bronze,brass]])
      level(x,y,z,w,h,d,c,m);
    // Deep jambs carry the upper gallery on either side of the relief.
    box(x,28.516,front+.379,52.37,39.96,1.099,lead,stone);
    box(x,28.533,front+.895,50.65,39.31,.604,0xadb0af,plaster);
    for(const s of sides){
      const X=x+28.08*s;
      box(X,28.497,front+.43,4.928,40.36,2.48,wine,wood);
      for(const q of sides){
        box(X+s*q*1.66,28.719,front+1.739,1.126,40.91,1.114,red,wood);
        box(X+s*q*1.66,28.719,front+2.301,.176,39.81,.212,bronze,brass);
        box(x+33.31*s,28.419,z+q*21.89,2.037,40.62,2.27,wine,wood);
      }
      for(const dx of [23.517,24.572]){
        box(x+s*dx,29.26,front+1.296,.273,38.44,.318,chalk,stone);
      }
      // Recesses around the back run to the full height of the masonry.
      for(let j=-3;j<=3;j++){
        const Z=z+j*5.816;
        box(x+34.063*s,28.364,Z,.742,40.709,.48,chalk,stone);
        box(x+34.458*s,28.449,Z,.127,40.1,.156,bronze,brass);
      }
      for(let i=0;i<3;i++){
        const offset=35.08+i*1.462,h=25.6-2.391*i,Z=z-9+i*1.62;
        box(x+offset*s,base+h/2,Z,1.57,h,23.6,ash,stone);
        box(x+offset*s,base+h,Z,1.62,.576,24.08,chalk,stone);
        const edge=j=>[x+s*(offset+.2*j),base+h-12*(j/5)**2,Z+12.02+j*.73];
        for(let j=0;j<5;j++)beam(...edge(j),...edge(j+1),.931,chalk,stone);
      }
      // Lower wings overlap the side returns, framing the open forecourt.
      const A=x+s*37.31;
      level(A,base,z+16,8.82,9.18,28.3,ash,plaster);
      watchRoom(A,15.23,z+16,28.76,4.79,9.12,6,turn);
      roof(A,20.13,z+16,33.99,3.562,13.539,turn);
      level(A,base,z+34.614,16.11,.459,8.991,lead,stone);
      watchRoom(A,base+.38,z+34.614,15.73,5.244,8.47,4);
      roof(A,12.004,z+34.614,19.831,3.39,11.891);
      const back=z-22.67;
      for(let j=0;j<4;j++){
        const B=x+s*(6.66+j*6.75);
        box(B,28.436,back,.79,40.628,1.038,j===3?red:chalk,j===3?wood:stone);
        box(B,28.436,back-.562,.181,40.512,.134,bronze,brass);
        const db=B-s*3.37;
        box(db,23.83,back-.058,5.734,30.17,.572,0x938f8c,plaster);
        box(db,43.179,back-.102,5.742,6.764,.647,lead,stone);
        box(db,43.253,back-.502,4.079,4.88,.228,0x915341,2);
      }
      box(x+s*31.4,28.418,back,2.832,40.39,.821,red,wood);
    }
    box(x,27.83,z-23,1.109,40.834,1.451,wine,wood);
    roof(x,16.29,z-24.182,58.37,3.752,7.433,0,tile);
    level(x,base,z-24.888,54.112,2.31,5.013,lead,stone);
    watchRoom(x,8.497,z-24.888,53.65,7.68,4.741,10);
    crest(33.42,front+1.224,2.81,false);

    // Four intersecting roofs surround a sunken light well. The rear
    // lantern storey remains visible above the hall from the south.
    watchRoom(x,50.38,z+16.83,68.72,6.93,11.84,13);
    roof(x,57.42,z+16.83,78.5,7.368,20.486);
    watchRoom(x,50.39,z-16.485,68.25,6.244,12.06,13);
    roof(x,56.77,z-16.485,76.439,5.26,20.95);
    level(x,56.72,z-16.485,50.33,2.711,10.028,timber,wood);
    watchRoom(x,59.372,z-16.485,50.631,5.672,10.476,10);
    roof(x,65.131,z-16.485,59.846,5.508,16.774,0,green);
    for(const s of sides){
      const X=x+s*28.76;
      watchRoom(X,50.405,z,25,5.39,10.396,5,turn);
      roof(X,55.918,z,31.87,3.842,15.47,turn);
    }
    box(x,50.33,z,47,.61,22.357,lead,stone);
    put('drumBarrel',x,50.718,z,14.77,.48,14.77,green,brass);
    put('milled',x,51.048,z,14.871,14.871,9,bronze,brass,0,0,turn);
    put('octBase',x,51.378,z,9.9,1.03,9.9,0x81b4aa,brass);
    put('octRoof',x,52.702,z,12.24,1.687,12.24,jade,brass);
    put('finial',x,54.681,z,1.776,2.514,1.776,gold,brass);
    put('socket',x,65.091,z+16.83,2.88,1.031,2.88,gold,brass);
    put('finial',x,66.856,z+16.83,2.891,2.732,2.891,bronze,brass);
    work.near(x,front,d=>{
      for(const s of sides){
        for(const h of [9.23,10.11,46.21,47.81]){
          d.put('filet',x+s*28.08,h,front+1.642,5.57,.352,1.768,bronze,brass);
        }
        for(let i=0;i<2;i++){
          const arc=j=>[x+s*23.5*(1-j/16),25.542+i*1.173-9.75*sin(j*PI/32),front+1.312];
          for(let j=0;j<16;j++)d.beam(...arc(j),...arc(j+1),.131,bronze,brass);
        }
      }
      for(let j=0;j<16;j++){
        const a=j*PI/8;
        d.beam(x+7.31*sin(a),51.055,z+7.31*cos(a),x+4.698*sin(a+.16),51.84,z+4.698*cos(a+.16),
          .22,bronze,brass);
      }
    });
  }

  function lantern(X,Y,Z){
    box(X,Y+.302,Z,1.138,.604,1.138,lead,stone);
    box(X,Y+.727,Z,1.239,.271,1.239,bronze,brass);
    box(X,Y+1.284,Z,.863,.867,.863,0xffd98d,5);
    box(X,Y+1.766,Z,1.352,.182,1.352,timber,wood);
    put('octRoof',X,Y+1.983,Z,1.774,.321,1.774,jade,brass);
    halo(X,Y+1.319,Z,4.32,0xe67a25);
    work.near(X,Z,d=>{
      for(const s of sides)for(const f of sides)
        d.box(X+s*.436,Y+1.274,Z+f*.436,.082,.922,.082,bronze,brass);
      d.put('finial',X,Y+2.29,Z,.362,.442,.362,gilt,brass);
      for(const h of [.144,.57,1.663])
        d.put('filet',X,Y+h,Z,1.247,.087,1.247,bronze,brass);
    });
  }

  function mirror(){
    // The last walk sample is at z=-446. Both flights and their landing
    // recede from that point, beyond the level part of the route.
    const Z=-458.82,top=18.992,mid=13.626;
    const foot=base+2;
    level(x,base,Z+1.065,44.8,2,6.81,slate,stone);
    level(x,base,Z+6.398,36.81,1,1.98,rock,stone);
    for(let j=0;j<2;j++){
      const start=Z+4.47+j*2.918,Y=base+1-j,width=j?36.81:33.863;
      for(let i=0;i<6;i++){
        const y=Y+1-i/6,depth=start+.227+i*.454;
        level(x,base,depth,width,y-base,.462,lead,stone);
      }
      for(const s of sides){
        const X=x+s*(12.134+j);
        beam(X,Y+1.034,start,X,Y+.034,start+2.724,.443,blue,brass);
      }
      work.near(x,start,d=>{
        for(let i=0;i<6;i++)
          d.box(x,Y+.958-i/6,start+.447+i*.454,width+.018,.078,.091,bronze,brass);
        for(const s of sides){
          const X=x+s*(12.134+j);
          for(const q of sides){
            const A=X+q*.201;
            d.beam(A,Y+1.267,start,A,Y+.267,start+2.724,.087,gilt,brass);
          }
        }
      });
    }
    // An opaque, burnished metal face uses the existing city specular
    // response. The bronze crest stands clear of it on a recessed drum.
    put('casing',x,mid,Z-.723,22.59,11.216,1.397,blue,brass);
    put('casing',x,mid,Z-.054,21.83,10.853,.194,0xe2ccb0,brass);
    for(const h of [foot,top]){
      box(x,h,Z+.113,22.8,.378,.568,bronze,brass);
      box(x,h,Z+.432,22.138,.097,.126,gilt,brass);
    }
    roof(x,19.335,Z-.443,25.437,1.553,4.277,0,tile);
    crest(mid,Z+.059,1.016,true);
    put('facet',x,18.807,Z+.546,1.499,1.776,.931,gold,brass);
    for(const s of sides){
      const X=x+s*11.756;
      box(X,13.73,Z,1.567,11.451,1.667,blue,brass);
      for(const h of [8.545,18.95])box(X,h,Z,2.137,.724,2.12,bronze,brass);
      put('finial',X,20.849,Z,1.739,2.672,1.739,gilt,brass);
      const a=-s*.324;
      const p=(u,Y,v)=>[x+s*12.358+cos(a)*s*u+sin(a)*v,Y,Z+cos(a)*v-sin(a)*s*u];
      box(...p(4,mid,-.402),8.11,10.969,1.328,chalk,plaster,a);
      box(...p(4,18.931,-.38),8.459,.473,1.662,bronze,brass,a);
      box(...p(8,13.571,-.27),.479,11.139,1.672,lead,stone,a);
      beam(...p(0,12.55,.32),...p(8,16.413,.32),.219,bronze,brass);
      for(const u of [1.537,6.48])for(const h of [10.172,17.62])
        put('facet',...p(u,h,.378),.644,1.436,.468,bronze,brass,a);
      lantern(x+13.706*s,foot,Z+2.952);
      lantern(x+15.534*s,base,Z+11.667);
      work.near(X,Z,d=>{
        for(const q of sides){
          d.put('filet',X+q*.492,13.681,Z+.864,.101,10.347,.136,gilt,brass);
          d.put('facet',X,13.678+q*4.052,Z+.937,.618,1.812,.357,gilt,brass);
          d.box(...p(4,mid+q*5.123,.313),8.067,.148,.156,bronze,brass,a);
        }
        const profile=[[0,18.691],[1.382,18.691],[1.964,18.934],[3.037,18.934],
          [3.609,18.544],[6.946,18.544],[7.562,18.951],[9.143,18.951],[10.473,17.69],[10.473,16.874]];
        for(let i=1;i<profile.length;i++){
          const at=(j,h)=>[x+s*profile[j][0],profile[j][1],Z+h];
          d.beam(...at(i-1,.364),...at(i,.364),.339,blue,brass);
          d.beam(...at(i-1,.568),...at(i,.568),.086,gilt,brass);
        }
      });
    }
  }

  function gateway(){
    // A shallow tiled bridge leaves a sight line to the upper jade from
    // the road. The watch rooms stand outboard of the stair rails.
    box(x,12.934,gate,19.12,2.143,10.793,wine,wood);
    roof(x,14.131,gate,20.479,1.694,12.472,0,tile);
    for(const s of sides){
      const face=gate+s*5.589;
      box(x,12.067,face,18.63,.446,.86,red,wood);
      box(x,12.421,face,18.71,.213,.746,gold,brass);
      box(x,13.169,face,17.461,1.224,.572,lead,brass);
      box(x,13.993,face,18.624,.219,.76,bronze,brass);
      put('facet',x,13.191,face+s*.303,2.688,1.298,.469,gilt,brass);
      put('facet',x,13.191,face+s*.479,1.657,.943,.253,green,brass);
      const X=x+s*13.648;
      level(X,0,gate,9.973,16.267,12.84,ash,plaster);
      for(const [y,w,h,b,c,m] of [[.71,10.833,1.473,13.212,lead,stone],
        [1.618,10.646,.387,13.392,chalk,stone],[14.734,10.422,.482,13.258,bronze,brass],
        [15.421,10.804,.899,13.724,wine,wood],[15.989,11.472,.309,13.933,bronze,brass]])
        box(X,y,gate,w,h,b,c,m);
      watchRoom(X,16.218,gate,10.976,4.806,12.786,3);
      roof(X,21.141,gate,14.656,3.448,16.444);
      for(const f of sides){
        const Z=gate+6.489*f;
        const lo=f>0?1.79:base;
        const h=14.49-lo,mid=lo+h*.5;
        box(X,mid,Z,5.819,h,.324,lead,stone);
        box(X,mid,Z+f*.176,5.353,h-.64,.397,bronze,brass);
        box(X,mid,Z+f*.358,5.04,h-1.028,.354,blue,brass);
        put('facet',X,mid,Z+f*.628,1.478,3.99,.571,bronze,brass);
        put('facet',X,mid,Z+f*.806,.933,2.489,.443,0x468788,brass);
        for(const q of sides)
          box(X+q*3.927,mid,Z,1.207,h+.762,1.161,red,wood);
        const A=gate+f*5.589;
        work.near(X,Z,d=>{
          for(const q of sides){
            const P=X+q*3.927;
            d.box(P,mid,Z+f*.623,.188,h,.138,bronze,brass);
            for(const H of [lo+.663,14.056])
              d.put('filet',P,H,Z,1.392,.319,1.358,bronze,brass);
            for(const j of sides){
              const point=i=>[X+q*2.415*(i/8),mid+j*(h*.18+h*.251*(i/8)**2),Z+f*.595];
              for(let i=0;i<8;i++)d.beam(...point(i),...point(i+1),.108,gilt,brass);
            }
          }
          for(let j=0;j<3;j++){
            d.put('filet',x+s*8.397,11.052+j*.319,A,1.459+j*.772,.413,1.119,red,wood);
            d.box(x+s*8.397,11.149+j*.319,A+f*.58,1.203+j*.694,.125,.209,bronze,brass);
          }
          d.beam(x+s*8.419,9.457,A,x+s*6.477,11.748,A,.449,lead,brass);
        });
      }
      // Two open leaves, with the bottom edge clear of the rising stair.
      const jamb=x+s*8.453;
      box(jamb,7.434,gate,.456,9.024,10.541,wine,wood);
      work.near(jamb,gate,d=>{
        for(const f of sides){
          const Z=gate+f*2.565;
          d.put('filet',jamb-s*.236,8.911,Z,.289,5.296,4.79,0x5e2723,wood);
          for(const i of [-1,0,1])for(let j=0;j<5;j++)
            d.put('bead',jamb-s*.413,6.837+j*1.043,Z+i*1.713,.21,.241,.241,gold,brass);
          for(const h of [6.53,7.327,10.343,11.29])
            d.box(jamb-s*.376,h,Z,.157,.157,4.74,bronze,brass);
        }
        for(const v of [-3.196,0,3.196]){
          const Z=gate+v;
          d.box(x+6.806*s,11.42,Z,.084,.974,.084,bronze,brass);
          d.put('pole',x+6.806*s,10.402,Z,.726,1.153,.726,amber,5);
          for(const h of [9.789,11.023])
            d.put('collar',x+6.806*s,h,Z,.827,.181,.827,timber,wood);
        }
      });
      lantern(X,1.828,gate+7.619);
      box(X,.926,gate+7.421,2.58,1.853,2.636,lead,stone);
      lantern(X,base,gate-7.984);

      // Three successive stone courses turn down at the gate piers.
      for(let j=0;j<3;j++){
        const U=18.32+1.27*j,Y=12.542-j*.945,Z=gate+2.213+j*1.319;
        const pt=k=>[x+s*(U+3.14-3.14*sin(k*PI/10)),Y-3.14*(1-cos(k*PI/10)),Z];
        const H=Y-3.14;
        box(x+s*(U+55.981)*.5,H*.5,Z-.476,55.981-U,H,1.371,ash,stone);
        box(x+s*(U+3.14+55.974)*.5,H+1.404,Z-.479,55.974-U-3.14,3.041,1.368,ash,stone);
        box(x+s*(U+1.82),H+1.211,Z-.469,2.766,2.479,1.286,ash,stone);
        beam(...pt(0),x+s*55.978,Y,Z,.89,chalk,stone);
        for(let i=0;i<5;i++)beam(...pt(i),...pt(i+1),.944,chalk,stone);
        const [A]=pt(5);
        box(A,H*.5,Z,.921,H+.187,.933,chalk,stone);
      }
    }
    work.near(x,gate,d=>{
      for(let i=-4;i<=4;i++){
        const X=x+i*1.806;
        d.box(X,11.817,gate,1.72,.165,10.356,lead,stone);
        for(const f of sides)d.put('facet',X,11.69,gate+2.61*f,1.49,.331,2.076,bronze,brass);
      }
      for(let i=0;i<10;i++)d.box(x+(i-4.5)*1.806,11.702,gate,.139,.388,10.444,red,wood);
      for(const j of [-1,0,1])d.box(x,11.619,gate+j*5.091,16.787,.329,.256,bronze,brass);
    });
  }

  function passage(a,b,A,B,Y){
    const {at,bar,L,a:angle}=span(a,b,A,B);
    const n=Math.round(L/6.274);
    bar((base+Y)*.5,6.032,Y-base+.194,ash,plaster);
    bar(Y-.414,6.475,.821,lead,stone);
    bar(Y+.132,6.695,.367,chalk,stone);
    bar(Y+4.621,6.128,.847,wine,wood);
    for(const s of sides){
      bar(Y+1.081,.288,.361,red,wood,2.692*s);
      bar(Y+4.149,.512,.242,bronze,brass,2.677*s);
      for(let j=0;j<=n;j++){
        const u=j*L/n;
        box(...at(u,Y+2.307,2.743*s),.548,4.457,.479,red,wood,angle);
        if(j%3===1)box(...at(u,Y+3.071,2.989*s),.838,1.346,.836,0xea9f52,5,angle);
      }
    }
    const spans=Math.max(1,Math.round(L/37));
    for(let j=0;j<spans;j++){
      const [X,,Z]=at((j+.5)*L/spans,0);
      roof(X,Y+5.081,Z,L/spans+.598,2.41,8.681,angle);
      work.near(X,Z,d=>{
        for(let i=0;i<n;i++){
          if(Math.floor(i*spans/n)!==j)continue;
          const u=(i+.5)*L/n;
          for(const s of sides){
            d.box(...at(u,(base+Y)*.5,s*3.067),L/n-.497,Y-base-.609,.259,0x918b85,stone,angle);
            for(const q of [-1,0,1])
              d.box(...at(u+q*L/(4*n),Y+.699,2.692*s),.168,1.031,.178,red,wood,angle);
            if(i%3===1){
              const pt=h=>at(i*L/n,Y+h,s*2.989);
              d.box(...pt(3.921),.067,.497,.07,bronze,brass,angle);
              for(const h of [2.382,3.763])d.put('filet',...pt(h),1.002,.182,.999,timber,wood,angle);
            }
          }
        }
      });
    }
  }

  function enclosure(){
    const end=z-35.29;
    passage(x-52,end,x+52,end,13.612);
    for(const s of sides){
      const X=x+s*52;
      passage(X,end,X,gate-2,13.601);
      passage(x+s*18,gate-2,X,gate-2,12.034);
      for(const Z of [end,gate-2]){
        level(X,base,Z,8.937,8.963,8.946,ash,plaster);
        watchRoom(X,15.049,Z,9.117,4.453,9.139,2);
        roof(X,19.644,Z,12.062,3.268,12.31);
      }
    }
  }

  // North of the enclosure the circular archive has a separate street
  // entrance. Its octagonal drums face the lane along a full bay.
  function archive(){
    const Z=z-64;
    for(let i=0;i<3;i++){
      const r=17-i*2,Y=i*8;
      const drum=(dy,R,h,c,m)=>put('octBase',x,Y+dy,Z,2*R,h,2*R,c,m);
      drum(4.886,r,9.223,i?wine:lead,wood);
      drum(.779,r+.546,1.491,lead,stone);
      drum(1.593,r+.462,.261,bronze,brass);
      drum(8.583,r+.631,.823,red,wood);
      drum(9.058,r+1.379,.38,bronze,brass);
      if(i<2)put('octRoof',x,Y+10.953,Z,2*(r+3.499),3.557,2*(r+3.499),jade,brass);
      else drum(10.039,r+1.177,2.014,lead,brass);
      const face=r*cos(PI/8),w=r*2*sin(PI/8);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        const p=(u,h,v)=>[x+cos(a)*u+sin(a)*(face+v),Y+h,Z-sin(a)*u+cos(a)*(face+v)];
        if(i||j!==4){
          box(...p(0,5.701,.056),w*.862,4.168,.277,blue,brass,a);
          box(...p(0,5.813,.218),w*.72,2.714,.241,(i+j)%3?0xd39756:0x924d32,2,a);
        }
        box(...p(-w*.497,4.823,.017),.884,6.712,.851,red,wood,a);
        for(const b of [-1,1])
          box(...p(b*w*.427,5.161,.273),.291,5.758,.446,bronze,brass,a);
        const [X,,B]=p(0,0,0);
        work.near(X,B,d=>{
          for(const h of [1.846,8.062])
            d.put('filet',...p(-w*.497,h,.017),1.042,.274,1.124,bronze,brass,a);
          if(i||j!==4)for(const h of [4.157,7.471])
            d.box(...p(0,h,.361),w*.847,.232,.239,bronze,brass,a);
          if(i===2)return;
          const t=PI/8+a;
          d.beam(x+(r+3.5)*sin(t),Y+9.178,Z+(r+3.5)*cos(t),
            x+(r+3.5)*.596*sin(t),Y+12.72,Z+(r+3.5)*.596*cos(t),.265,bronze,brass);
        });
      }
    }
    put('spire',x,35,Z,34,16,34,green,brass);
    put('collar',x,42.532,Z,3.656,1.076,3.656,gold,brass);
    put('finial',x,44.131,Z,2.897,2.946,2.897,gold,brass);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const point=t=>{
        const r=17*(1-.96*t)*(.29+.71*(1-t)**3);
        return [x+r*sin(a),27+16*t,Z+r*cos(a)];
      };
      for(let j=0;j<6;j++)beam(...point(j/6),...point((j+1)/6),.319,bronze,brass);
    }
    const front=Z-15.793;
    box(x,4.813,front,8.719,7.426,.883,blue,brass);
    box(x,4.919,front-.525,7.524,6.579,.382,timber,wood);
    box(x,8.192,front-.674,10.168,.843,1.916,wine,wood);
    roof(x,8.741,front-.96,12.375,2.143,5.022,0,tile);
    for(let j=0;j<8;j++)
      level(x,0,front-1.491-.543*j,11.844,1.671-.209*j,.553,ash,stone);
    level(x,0,front-.663,11.898,1.677,1.32,ash,stone);
    for(const s of sides){
      box(x+s*4.247,4.768,front-.611,.782,7.302,1.113,red,wood);
      put('facet',x+s*1.742,4.939,front-.831,2.412,5.064,.637,bronze,brass);
      put('facet',x+s*1.742,4.939,front-1.064,1.927,4.326,.371,blue,brass);
      lantern(x+s*5.587,0,front-5.991);
    }
    work.near(x,front,d=>{
      for(let j=-3;j<=3;j++)d.put('filet',x+j*1.199,4.919,front-.757,.111,6.576,.176,bronze,brass);
      for(const s of sides)for(let j=0;j<6;j++){
        d.put('bead',x+s*.498,2.301+j*1.023,front-.851,.215,.226,.265,gold,brass);
      }
    });
  }

  // Retain the original footprint, approach lights, trees and fifteen
  // treads. The side foundations begin exactly where the plaza ends.
  level(x,0,z+10,113,5.7,100,slate,stone);
  level(x,5.7,z+10,115,.56,102,rock,stone);
  for(const s of sides){
    level(x+s*33,0,gate+.25,46,5.7,8.5,slate,stone);
    level(x+s*33,5.7,gate+1,47,.56,8,rock,stone);
    for(const Z of [-302,-339,-367,-394])lamp(-462+s*9,0,Z,4.22);
    const X=x+s*7.631;
    beam(X,.284,z+78.58,X,6.412,z+61.512,.662,lead,stone);
    beam(X,.714,z+78.58,X,6.842,z+61.512,.218,bronze,brass);
  }
  for(let i=0;i<15;i++)level(x,0,z+78-i*1.14,18,(i+1)*.42,1.17,rock,stone);
  // Close the 455 mm gap between the last tread and the courtyard.
  level(x,0,gate-2.7725,18,base,.455,lead,stone);
  work.near(x,gate,d=>{
    for(let i=0;i<15;i++)
      d.box(x,(i+1)*.42-.064,z+78.581-i*1.14,14.73,.101,.119,chalk,stone);
    for(const s of sides)for(const u of [3.236,3.439,8.625])
      d.box(x+s*u,base+.021,-436.735,.082,.063,21.39,bronze,brass);
    for(let j=0;j<7;j++)d.box(x,base+.017,-427.392-j*3.074,21.77,.041,.074,lead,stone);
  });

  hall();mirror();gateway();enclosure();archive();

  const rand=random(20917),forest=[0x263e44,0x203240,0x305453,0x263849];
  for(const [a,b,A,B,n] of [[-526,-561,-511,-397,45],[-392,-557,-377,-395,51],
    [-511,-408,-469,-391,19],[-432,-418,-387,-395,19],[-525,-367,-480,-277,44],
    [-418,-369,-383,-348,14],[-417,-305,-383,-282,17],[-507,-575,-471,-538,18],[-427,-574,-390,-536,19]])
    copse(rand,a,b,A,B,n,15,forest);
  building(-410,0,-325,30,24,4,0,jade,wine,amber,6.41);
  deck(-457,-264,-457,-248,7,2);
}
