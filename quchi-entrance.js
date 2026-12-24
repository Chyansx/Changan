/* The waterways contract into a canal before the arch. Keep the clear
   central fairway wide enough for the low camera at every docking point. */
function buildQuays(kit,field,lamps,trees,roof,registerLamp){
  const {T,mat,geo,patch,box,put,beam,halo,pole,line,roundBeam,crest,bracket,lampion,
    pendant,sides,brass,bronze,gold,red,wine,lacquer,dark,jade,tiles,pine}=kit;
  const {sin,cos,PI,abs,sqrt}=Math;
  const {metal,tile,stone,stucco,frieze}=mat;
  const Z=quchi.gate,cream=0xefddc5,slate=0x657080;
  const opening=(t,r=0,z=0)=>[(11.9+r)*sin(t),1.31+(9.99+r)*cos(t),Z+z];
  function arch(){
    // Inner brick reveals, a flared crest and a dressed stone spandrel.
    const top=(a,z=0)=>[(15.61+.18*cos(a*4))*sin(a),1.31+11.32*cos(a)+
      2.14*Math.exp(-a*a*6.9),Z+z];
    patch('archStone',112,5,(u,v)=>{
      const a=(u-.5)*PI,p=opening(a,0,2.041),q=top(a,2.041);
      return [p[0]+v*(q[0]-p[0]),p[1]+v*(q[1]-p[1]),q[2],u,v];
    });
    patch('archSoffit',104,6,(u,v)=>[...opening((u-.5)*PI,0,4.08*v-2.04),u,v]);
    patch('archTile',216,9,(u,v)=>{
      const a=(u-.5)*PI,p=top(a,4.96*v-2.48);
      const b=abs(v-.5)*2;
      p[1]+=.12+.63*(1-b)**1.83+.043*cos(u*PI*292);
      return [...p,u*146,b*9.7];
    });
    put('archSoffit',0,0,0,1,1,1,0x923f2b);
    put('archTile',0,0,0,1,1,1,tiles,tile);
    for(const side of sides){
      put('archStone',0,0,(side-1)*2.041,1,1,1,cream,stucco);
      for(const [r,d,c] of [[-.021,.176,lacquer],[.201,.058,bronze],[.438,.083,0x8b6344],[.531,.042,brass]]){
        line(t=>opening((t-.5)*PI,r,side*2.084),96,d,c,c===lacquer?0:metal);
      }
      for(const [offset,r,color,k] of [[.094,.113,pine,0],[-.069,.078,brass,metal],[-.27,.111,jade,0]]){
        line(t=>{const a=top((t-.5)*PI,side*2.381);a[1]+=offset;return a},112,r,color,k);
      }
      for(let j=0;j<79;j++){
        const a=((j+.5)/79-.5)*PI;
        const p=opening(a,.234,side*2.064);
        put('plate',...p,.065,.347,.104,bronze,metal,0,-a);
        if(j%2===0){
          const q=opening(a,.717,side*2.087);
          put('bead',...q,.086,.086,.091,brass,metal);
        }
      }
      const X=side*13.796;
      for(const [y,w,h,d,c,k] of [[.829,4.15,1.01,5.06,slate,stone],[1.369,4.261,.178,5.27,cream,stone],
        [1.511,3.97,.115,5.11,brass,metal],[1.746,3.98,.329,4.946,0x9d9283,stucco]]){
        box(X,y,Z,w,h,d,c,k);
      }
      // Paired cloud hooks are raised off the stone on each bank.
      for(let j=0;j<2;j++){
        const h=j?.87:1.13;
        const [x,y,z]=opening(side*h,1.02,2.112);
        line(t=>{
          const r=.35*(1-t)+.031,a=t*PI*2.27;
          return [x+side*r*cos(a),y+r*sin(a),z];
        },23,.061,bronze,metal);
        for(const b of [0,.18]){
          roundBeam([x+side*.31,y-b,z],[x+side*(1.111+b),y-b,z],.059,bronze,metal);
        }
      }
    }
    for(let j=0;j<74;j++){
      const a=((j+.5)/74-.5)*PI;
      beam(...opening(a,-.012,-2.079),...opening(a,-.012,2.079),.164,0xa64a2f);
      if(j%2===0)beam(...opening(a,-.108,-2.054),...opening(a,-.108,2.054),.037,brass,metal);
    }
    for(const z of [-1.67,-.83,0,.83,1.67])line(t=>opening((t-.5)*PI,-.096,z),89,.084,lacquer);
    line(t=>{const p=top((t-.5)*PI);p[1]+=.836;return p},100,.206,jade);
    // A bonnet over the medallion sweeps down to the outer tile courses.
    const bonnet=(u,t)=>{
      const a=2*u-1,v=abs(a);
      return [a*(5.94+.841*t),15.677-4.67*v+2.482*v*v+.888*v**6-.483*t,
        Z+2.01+t*1.45,u*59,t*6];
    };
    patch('bonnet',236,9,(u,v)=>{
      const p=bonnet(u,v);p[1]+=.058*cos(u*118*PI);return p;
    });
    for(const s of sides){
      put('bonnet',0,0,s>0?0:2*Z,1,1,1,tiles,tile,s>0?0:PI);
      for(const [h,r,c,k] of [[.161,.121,jade,0],[0,.117,brass,metal],[-.168,.17,lacquer,0],[-.37,.082,bronze,metal]]){
        line(t=>{
          const a=bonnet(t,1);
          return [a[0],a[1]+h,Z+s*(a[2]-Z)];
        },52,r,c,k);
      }
      const q=bonnet(1,1);
      crest(s*q[0],q[1]+.04,q[2],s<0?PI:0,.63);
    }
    box(0,13.081,Z,7.36,3.67,3.274,wine);
    box(0,14.298,Z,7.53,1.315,3.49,0xe0dbce,stucco);
    roof(0,14.952,Z-.902,9.435,5.746,1.641);
  }

  function moonGates(){
    const y=10.592,r=2.794;
    geo.moonDisk=new T.CircleGeometry(1,112);
    kit.sheets.add('moonDisk');
    const rings=[[1.1,.17,lacquer,0],[1.034,.063,brass,metal],[1.004,.126,bronze,metal],
      [.928,.071,brass,metal],[.894,.047,dark,0]];
    for(const s of sides){
      const z=Z+s*2.849;
      const face=s>0?0:PI;
      put('moonDisk',0,y,z,r,r,1,cream,mat.moonWindow,face);
      for(const [R,d,c,k] of rings){
        line(t=>[r*R*cos(2*PI*t),y+r*R*sin(2*PI*t),z+s*.136],94,d,c,k);
      }
      for(let j=-6;j<=6;j++){
        const x=j*.377;
        const H=sqrt((r*.91)**2-x*x);
        const lower=Math.max(-H,-1.19+.664*cos(x*2.29+.657)+.134*x);
        box(x,y+.5*(H+lower),z+s*.051,.069,H-lower,.084,wine);
        box(x,y+.5*(H+lower),z+s*.105,.023,H-lower,.018,brass,metal);
      }
      for(let i=0;i<3;i++){
        line(t=>{
          const x=(2*t-1)*(2.436-i*.275);
          const limit=sqrt((r*.917)**2-x*x);
          const b=-1.19-.404*i+.664*cos(x*2.29+.657+i*.876)+.134*x;
          return [x,y+Math.max(-limit,b),z+s*(.140+.043*i)];
        },32,.054-i*.011,i===0?bronze:jade,metal);
      }
      for(const a of sides){
        // Stepped eaves frame the hanging oval. The centreline is open.
        const X=a*4.97;
        box(X,11.68,z-s*.467,4.07,.34,2.23,lacquer);
        box(X,11.37,z-s*.442,4.16,.287,2.252,jade,frieze);
        for(const b of sides)bracket(X+b*1.539,z-s*.758,10.693,face,.742);
        for(let i=0;i<18;i++){
          const x=X-2.1+i*.246,tip=.224*(abs(i-8.5)/8.5)**4;
          const A=[x,12.893+tip,z-1.59*s],B=[x,11.979+tip,z+1.037*s];
          roundBeam(A,B,.14,tiles,0,'pole');
          put('boss',x,B[1],B[2]+s*.114,.23,.23,1,bronze,mat.endTile,face);
        }
        for(const [q,h] of [[.221,12.951],[.151,11.902]]){
          const D=z+(h>12?-1.51:1.031)*s;
          line(t=>[X+4.426*(t-.5),h+.298*(2*t-1)**4,D],17,q,h>12?jade:brass,metal);
        }
        const x=a*4.48;
        pole(x,9.891,z+s*.125,.071,2.439,bronze,metal);
        lamps.lantern(x,7.533,z+s*.125,1.289,2.631);
        pendant(x,6.246,z+s*.125,.756);
        const back=z-s*.936;
        const outer=6.001*a;
        pole(outer,9.548,back,.212,1.379,wine);
        for(const dy of [9.018,9.147,9.841])pole(outer,dy,back,.253,.058,brass,metal);
        put('bead',outer,8.844,back,.379,.38,.383,jade,metal);
        line(t=>[a*(2.05+3.921*t),8.821-5.361*t+5.58*t*t,back],29,.219,lacquer);
        line(t=>[a*(2.05+3.921*t),8.693-5.361*t+5.58*t*t,back+s*.154],29,.044,brass,metal);
      }
      put('shield',0,14.269,z+s*.504,.631,.847,.316,brass,metal,face);
    }
    lamps.lantern(0,6.724,Z,1.714,3.39);
    pole(0,9.747,Z,.109,3.379,bronze,metal);
    for(const a of [-1,-.5,0,.5,1]){
      pole(a*.614,4.881,Z,.023,.621-.21*abs(a),gold,metal);
      put('shield',a*.614,4.613+.102*abs(a),Z,.158,.273,.11,jade,metal);
    }
    halo(0,4.44,Z,13.59,0xffb137);
    field.pool(0,Z,5.18,6.965,'lamp',.753);
  }

  function guesthouse(s,z,base,levels,width,n){
    const h=3.392,face=s<0?PI/2:-PI/2;
    const X=s*(14.637+(n%2)*1.22);
    const front=X-s*3.931;
    const bays=Math.max(3,Math.round(width/2.71)),w=width/bays;
    const wall=n%3===1?0x6c392d:0x622e26;
    box(X,base-.31,z,9.021,.666,width+.72,slate,stone);
    for(let i=0;i<levels;i++){
      const B=base+i*(h+.159);
      const eaves=B+h;
      box(X,B+1.564,z,7.677,3.164,width,wall);
      box(front,B+.473,z,.25,.638,width+.11,0x453035,frieze,face+PI/2);
      box(front,B+2.79,z,.342,.307,width+.193,red);
      box(front,B+2.971,z,.378,.069,width+.233,brass,metal);
      for(let k=0;k<=bays;k++){
        const D=z+(k-bays*.5)*w;
        const x=front-s*.615;
        pole(x,B+1.545,D,.122,3.09,wall,mat.column);
        pole(x,B+.159,D,.224,.273,slate,stone);
        for(const off of [.339,2.685])pole(x,B+off,D,.153,.073,brass,metal);
        if(k===0||k===bays)bracket(x,D,eaves-.844,face,.566);
        if(k===bays)continue;
        const d=D+.5*w;
        const lit=(n+k*7+i*3)%5!==1;
        const color=lit?(i%2===0?0xffaa5b:0xffce79):0x553e2b;
        put('panel',front,B+1.684,d,w-.177,1.79,1,color,mat.paper,face);
        for(let j=0;j<10;j++){
          const Z=d+w*((j+.5)/10-.5);
          box(front-s*.088,B+1.684,Z,.084,1.833,j===4?.086:.045,wall);
          if(j%2!==0)continue;
          box(front-s*.113,B+2.331,Z,.043,.253,.253,bronze,metal,face,PI/4);
        }
        for(const y of [.783,1.034,2.104,2.476,2.59]){
          box(front-s*.074,B+y,d,.152,.063,w-.041,wall);
        }
        if(i===0&&k%2===0)lampion(x-s*.724,B+2.207,d,.674,n%2===0,.389);
      }
      if(i){
        box(front-s*.732,B,z,1.672,.156,width+.911,dark);
        for(const rise of [.412,.786]){
          box(front-s*1.451,B+rise,z,.073,.086,width+.896,red);
          box(front-s*1.46,B+rise+.058,z,.096,.029,width+.917,brass,metal);
        }
        for(let j=0;j<=bays*3;j++){
          box(front-s*1.45,B+.413,z+(j/(bays*3)-.5)*(width+.867),.092,.867,.094,wall);
        }
      }
      const height=i===levels-1?1.784:.91;
      roof(X,eaves,z,11.61,width+2.11,height);
      for(const k of sides){
        const tip=z+k*(width+2.11)/2;
        if(z<73)crest(X-s*5.85,eaves+.46*height,tip,Math.atan2(-k,-s),height*.426);
        if(z<66&&i===levels-1)crest(X-k*3.139,eaves+height*1.043,z,k>0?PI:0,.546);
        for(let n=0;n<6;n++){
          const t=(n+1)/7;
          const end=tip-k*t*1.965;
          put('bead',X-s*5.808,eaves+.349*height*(1-3.93*t/(width+2.11))**4,end,
            .128,.121,.114,brass,metal);
        }
      }
    }
    for(const side of sides){
      const d=z+side*(width*.5+.041);
      for(let j=-1;j<=1;j++)put('panel',X+j*2.07,base+1.656,d,1.831,1.831,1,0xffb964,mat.farWindow,side<0?PI:0);
      pendant(front-1.795*s,base+levels*(h+.159)+.23,z+side*(width*.5+.968),.913);
    }
  }
  function banks(){
    for(const s of sides){
      const x=s*5.24;
      box(x+s*11,.013,62.037,22,1.059,57.71,slate,stone);
      for(let i=0;i<49;i++){
        const z=33.76+i*1.168;
        box(x+s*.054,.453,z,.437,.413,1.164,cream,stone);
        box(x-s*.164,.423,z,.082,.067,1.164,bronze,metal);
        for(let j=0;j<4;j++){
          box(x+s*(.944+1.317*j),.562,z,1.309,.124,1.163,
            (i*5+3*j)%9<3?0xa39280:0x928779,stone);
        }
        if(i%4===1)lamps.path(x+s*.483,.624,z,1.313);
        if(i%7===3){
          pole(x+s*.082,.738,z,.108,.587,dark);
          pole(x+s*.082,.953,z,.122,.089,bronze,metal);
        }
      }
      const data=s===1?[[48.87,2,9.9],[60.61,1,10.32],[72,2,9.81],[84.7,3,11.19]]:
        [[49.1,1,10.05],[60.61,2,9.85],[72.5,2,10.341],[84.71,1,10.32]];
      data.forEach(([z,n,w],i)=>guesthouse(s,z,.786,n,w,i+(s>0?0:1)));
      for(const [x,z,w,h,n] of [[17.51,35.77,6.4,3.5,4],[26,42.6,9.721,4.67,3],
        [27.6,56.9,8.87,5.81,5],[18,71,8.56,4.6,3],[28.4,80.67,8.92,6.69,6]]){
        box(x*s,h*.45,z,w*1.46,h,w*1.53,0x435366,stucco);
        for(const dy of [.169,.918]){
          box(s*x,h*dy,z,w*1.506,.216,w*1.56,slate,stone);
          box(s*x,h*dy+.143,z,w*1.516,.074,w*1.57,bronze,metal);
        }
        if(z<40){
          for(const k of sides){
            const q=z+k*.777*w;
            box(s*x,h*.541,q,w*1.31,h*.568,.083,0x2e3a49);
            for(let j=-3;j<=3;j++){
              const a=s*x+j*w*.181;
              box(a,h*.548,q,.183,h*.581,.278,0x4a4b52);
              box(a,h*.813,q,.294,.168,.311,bronze,metal);
            }
          }
        }
        for(let i=0;i<n;i++){
          const b=h+2.689*i,k=w-.492*i;
          box(s*x,b+1,z,k,2.875,k,pine);
          for(const front of sides){
            put('panel',s*x,b+1.341,z+front*(k*.5+.041),k*.899,1.47,1,
              0xffba59,mat.farWindow,front>0?0:PI);
            put('panel',s*x+front*(k*.5+.039),b+1.341,z,k*.909,1.47,1,
              0xffcd6b,mat.farWindow,front*PI/2);
          }
          roof(s*x,b+2.567,z,k*1.36,k*1.36,1.56,false);
        }
      }
      // Keep the low boughs on the guesthouse side of the towpath.
      trees.pine(s*9.227,.627,36.981,1.082,s);
      trees.pine(s*18.978,.018,30.91,1.533,-s);
      trees.pine(s*8.926,.627,55.038,.79,s);
      trees.pine(s*8.53,.627,66.841,.81,s);
    }
    for(const i of [-1,0,1]){
      box(11*i,2.21,89.461,10.03,5.47,6,pine);
      put('panel',11*i,2.41,86.41,9.441,2.346,1,0xffb54b,mat.farWindow,PI);
      roof(11*i,4.81,89.461,12.427,8.351,1.891);
    }
  }

  function landing(){
    // The landing deck eases from the boat up to lawn level.
    const y=z=>quchi.lawn-.348*Math.min(1,Math.max(0,(z-30.03)/2.154));
    for(let j=0;j<14;j++){
      const z=29.259+j*.231;
      const h=y(z);
      const slope=Math.atan((y(z-.116)-y(z+.116))/.232);
      box(0,h-.065,z,4.936,.141,.239/cos(slope),j%3===0?0x98522d:0x874320,0,0,0,slope);
      for(const s of sides)pole(s*2.092,h+.009,z,.021,.012,brass,metal);
    }
    const rim=(t,x,h)=>{
      const z=29.181+3.162*t;
      return [x,h+y(z),z];
    };
    for(const s of sides){
      const x=s*2.328;
      line(t=>rim(t,x,-.079),14,.159,lacquer);
      line(t=>rim(t,x,.08),14,.041,brass,metal);
      for(let j=0;j<=2;j++){
        const t=j/2;
        const [X,h,z]=rim(t,x,0);
        pole(X,(h+.51)*.5,z,.147,h+.593,0x69372c);
        for(const a of [.031,.136,.376,.49])pole(X,h+a,z,.169,.044,bronze,metal);
        put('bead',X,h+.574,z,.289,.227,.292,jade,metal);
        put('ring',X,h+.243,z+.147,.174,.174,.174,brass,metal);
        if(j===2)continue;
        line(u=>rim(t+.5*u,x,.336-.216*sin(PI*u)),13,.031,0xce9454);
      }
      lamps.path(s*2.93,.684,28.967,1.246);
      field.pool(s*2.4,31.15,1.11,1.891,'shade',.647);
    }
    box(0,.226,32.379,4.776,.147,.104,lacquer);
    box(0,.314,32.413,4.819,.026,.083,brass,metal);
    field.pool(0,31.73,3.727,1.783,'shade',.944);

    const x=-4.517,z=27.412;
    for(const s of sides){
      const X=x+s*1.132;
      pole(X,1.514,z,.063,1.691,0x582825);
      pole(X,.793,z,.146,.212,slate,stone);
      pole(X,2.253,z,.096,.095,brass,metal);
      put('bead',X,2.421,z,.142,.236,.142,gold,metal);
    }
    kit.joinery(x,1.774,z,2.207,.856,.135,lacquer);
    kit.joinery(x,1.774,z+.071,2.141,.74,.041,brass,metal);
    put('panel',x,1.774,z+.107,2.084,.681,1,cream,mat.sign);
    line(t=>[x+(2*t-1)*1.419,2.285+.191*(2*t-1)**4,z],19,.117,jade);
    line(t=>[x+(2*t-1)*1.438,2.398+.191*(2*t-1)**4,z],19,.03,brass,metal);
    lamps.path(x+1.452,.684,z+.133,.978);
  }

  // Sheer rises fastest near the two stems. The deck, strakes and
  // gunwales follow that same curve, so the ends close even at water level.
  function boats(){
    const edge=(u,v)=>{
      const t=u*2-1;
      const w=(.984-.672*abs(t)**3.173-.219*abs(t)**8)*(.591+.409*v);
      const h=-.214+.967*v+.795*abs(t)**4.23+.307*abs(t)**12;
      return [w,h,t*(3.871+.306*v),u,v];
    };
    patch('hull',52,7,edge);
    patch('boatBelly',52,4,(u,v)=>{
      const [w,h,z]=edge(u,0);
      return [(2*v-1)*w,h-.116*sin(PI*v),z,u,v];
    });
    patch('boatProw',6,8,(u,v)=>{
      const [w,h,z]=edge(1,v);
      return [(2*u-1)*w,h,z+.068*sin(PI*u),u,v];
    });
    patch('boatFloor',44,2,(u,v)=>{
      const [w,h,z]=edge(u,.86);return [(2*v-1)*w,h,z,u,v];
    });
    patch('boatAwning',48,15,(u,v)=>{
      const t=2*u-1,d=v*2-1;
      return [t*1.186,2.381+.458*(1-t*t)+.122*d*d+.032*cos(t*PI*12),2.07*d,u*12,v*17];
    });
    for(const {x,z,angle,s,p,side:bankSide,bank,point,level} of quchi.boats){
      const at=(u,v,q)=>{const [X,Y,D]=edge(u,v);return p(X*q,Y,D)};
      put('boatBelly',x,0,z,s,s,s,0x451517,0,angle);
      put('boatFloor',x,0,z,s,s,s,0xa8542d,0,angle);
      put('boatAwning',x,0,z,s,s,s,tiles,tile,angle);
      for(const side of sides){
        put('hull',x,0,z,s,s,s,0x19776e,0,angle+(side===1?0:PI));
        put('boatProw',x,0,z,s,s,s,0x6b261c,0,angle+(side===1?0:PI));
        for(let j=0;j<7;j++){
          const u=.152+j*.116;
          const pos=(t,d)=>{
            const a=u+.053*t;
            const [X,Y,D]=edge(a,.461+d);
            return p((X+.028)*side,Y,D);
          };
          line(t=>pos(t,.096*sin(t*2*PI)),12,.016*s,gold,metal);
          const [X,Y,D]=pos(.214,0);
          put('bead',X,Y,D,.07*s,.09*s,.09*s,brass,metal);
        }
        for(const [v,r,c,k] of [[.259,.059,bronze,metal],[.661,.076,gold,metal],
          [.935,.115,lacquer,0],[1.042,.038,brass,metal]]){
          line(t=>at(t,v,side),41,r*s,c,k);
        }
        for(const b of sides){
          const point=p(.738*side,1.546,1.77*b);
          pole(...point,.062*s,1.891*s,lacquer);
          for(const h of [.81,2.256])pole(...p(.738*side,h,1.77*b),.086*s,.081*s,brass,metal);
          roundBeam(p(.738*side,1.989,1.77*b),p(1.051*side,2.452,1.874*b),.059*s,bronze,metal);
        }
        for(const d of [1.823,2.064]){
          line(t=>p(2.35*t-1.175,2.479+.451*(1-(t*2-1)**2),d*side),24,.053*s,brass,metal);
        }
        for(const h of [1.01,1.217,2.411]){
          roundBeam(p(side*(h>2?1.176:.774),h,-2),p(side*(h>2?1.176:.774),h,2),.063*s,wine);
        }
        const [A,B,C]=p(.922*side,2.046,1.964);
        lamps.lantern(A,B,C,.325*s,.536*s);
        registerLamp(A,C,.614*s,false);
        for(let i=0;i<11;i++){
          pole(...p(.793*side,1.006,(i/10-.5)*3.6),.024*s,.328*s,bronze,metal);
        }
        line(t=>p(.048*side,1.343+.826*t,side*(3.86+.468*t-.146*t*t)),10,.101*s,lacquer);
        crest(...p(.017,2.095,side*4.185),angle-side*PI/2,.342*s);
      }
      // Seat the cushions by the rails. A full-width thwart made a
      // passenger step into the roof in the smaller of the two east boats.
      for(const q of sides){
        box(...p(.579*q,.778,0),.423*s,.294*s,3.362*s,0x80311e,0,angle);
        box(...p(.579*q,.919,0),.451*s,.026*s,3.39*s,brass,metal,angle);
        for(const b of [-1,0,1])
          box(...p(.579*q,.965,b*1.081),.403*s,.074*s,1.013*s,0xbc3826,mat.brocade,angle);
      }
      // The planks stop on the inside lip of the gunwale. Two strips
      // of bronze on the edges leave the sightline under the arch open.
      const tip=bankSide*.479*s,dh=level-.652,L=tip-bank;
      const roll=Math.atan(dh/L),n=Math.ceil(Math.abs(L)/.21);
      const path=(t,v=0,b=0)=>point(bank+t*L,.652+dh*t+b,v);
      box(...path(.5,0,-.083),Math.hypot(L,dh)+.011,.116,.95*s,dark,0,angle,roll);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        box(...path(t,0,-.022),Math.hypot(L,dh)/n-.006,.043,1.016*s,j%2?0x875135:0x98572d,0,angle,roll);
        for(const q of sides){
          const v=q*.39*s;
          pole(...path(t,v,.004),.017,.013,brass,metal);
        }
      }
      for(const q of sides)roundBeam(path(0,q*.469*s),path(1,q*.469*s),.027,bronze,metal);
      field.pool(x,z,1.927,5.04,'shade',.962);
    }
  }
  arch();
  moonGates();
  banks();
  boats();
  landing();
}
