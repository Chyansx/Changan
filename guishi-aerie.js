// The spindle and the two jibs share a vertical datum. The outer frame is
// fixed. Only the inner wooden drum bears on the bronze thrust collars.
function guishiAerie(work){
  const {T,geo,mat:m,sides,put,roundBeam,surfaceGeometry}=work,p=guishiPaint;
  const {PI,sin,cos,hypot,atan2,min,max}=Math,turn=2*PI,bayAngle=PI/4;
  const x0=-37.1,z0=11.44,rand=guishiRandom(4731);
  const bay=(a=0,x=0,z=0)=>courtBay(work,x0+x,z0+z,a);
  const {lay,at}=bay();
  const polar=(a,h,r)=>[sin(a)*r,h,cos(a)*r];
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const bolt=(a,x,y,r,w=.091,c=p.copper)=>
    bay(a).lay('pin',x,y,r,w,w*.77,w,c,m.bronze,0,PI/2);
  const rod=(a,b,r,c=p.iron,k=m.iron,id='pin')=>roundBeam(at(...a),at(...b),r,c,k,id);
  function bar(a,b,h,w,c=p.wood,k=m.oak,extra=.028){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    put('rail',...at(...lerp(a,b,.5)),hypot(dx,dy,dz)+extra,h,w,c,k,
      -atan2(dz,dx),atan2(dy,hypot(dx,dz)));
  }

  // Wedges, armour and rope runs are combined by finish, keeping the
  // grain continuous on a bent length and separate across a plank joint.
  const lots=[];
  function stock(id,c,k){
    const b={name:'gsAerie'+id,c,k,pos:[],uv:[],idx:[]};
    lots.push(b);
    return b;
  }
  const pier=stock('Pier',p.stone,m.ashlar),shoe=stock('Shoe',p.iron,m.iron);
  const teak=stock('Teak',p.teak,m.oak),tar=stock('Tar',p.ebony,m.inkwood);
  const rim=stock('Rim',0x9e7548,m.bronze),oxide=stock('Oxide',p.patina,m.verdigris);
  const hemp=stock('Hemp',0x916e4b,m.cord),glaze=stock('Tile',0x405554,m.glaze);
  const weave=stock('Wicker',0x886141,m.wicker);
  const foundry=courtCasting(work,'gsAerieScroll');

  // Positive angular travel winds round Y. The radial section runs
  // counterclockwise from the bottom inner arris. Give each sawn face
  // its own vertices, including the mitred ends of a partial course.
  function course(batch,profile,n=8,start=-PI/8,sweep=turn,x=0,z=0){
    const {pos,uv,idx}=batch;
    const point=(i,r,h)=>[x+r*sin(start+i*sweep/n),h,z+r*cos(start+i*sweep/n)];
    for(let j=0;j<profile.length;j++){
      const a=profile[j],b=profile[(j+1)%profile.length];
      for(let i=0;i<=n;i++){
        const f=pos.length/3;
        pos.push(...point(i,...a),...point(i,...b));uv.push(i/n,0,i/n,1);
        if(i)idx.push(f-2,f,f+1,f-2,f+1,f-1);
      }
    }
    if(sweep===turn)return;
    const tris=T.ShapeUtils.triangulateShape(profile.map(([r,y])=>new T.Vector2(r,y)),[]);
    for(const i of [0,n]){
      const f=pos.length/3;
      for(const [r,y]of profile){pos.push(...point(i,r,y));uv.push(r,y)}
      for(const [a,b,c]of tris){
        if(i)idx.push(f+c,f+b,f+a);else idx.push(f+a,f+b,f+c);
      }
    }
  }
  function band(batch,r,R,y,h,...arc){
    const e=min(h*.21,(R-r)*.23,.046);
    course(batch,[[r,y],[R-e,y],[R,y+e],[R,y+h-e],[R-e,y+h],[r,y+h]],...arc);
  }
  // Splice a closed round section to each end of a bent line. The line
  // and its binding use the same local datum as the cleat or sheave.
  function rope(points,r,steps=14,batch=hemp){
    const path=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)));
    const tube=new T.TubeGeometry(path,steps,r,7,false);
    const {pos,idx,uv}=batch,offset=pos.length/3;
    pos.push(...tube.attributes.position.array);uv.push(...tube.attributes.uv.array);
    for(const i of tube.index.array)idx.push(offset+i);
    for(const t of [0,1]){
      const f=pos.length/3,k=offset+t*steps*8;
      pos.push(...points[t?points.length-1:0]);uv.push(.5,t);
      for(let i=k;i<k+7;i++){
        if(t)idx.push(f,i+1,i);else idx.push(f,i,i+1);
      }
    }
    tube.dispose();
  }
  function bind(x,y,z,r,cycles){
    const turns=cycles*12;
    rope(Array.from({length:turns+1},(_,i)=>{
      const a=i*PI/6;
      return [x+r*sin(a),y+i*.0039,z+r*cos(a)];
    }),.021,turns);
  }
  // Fit the ferrules to the fine cord at the neck of these small shades.
  const lampWork={...work,put:(shape,x,y,z,w,h,d,...rest)=>{
    const fit=shape==='gsBuckle'?.589:1;
    put(shape,x,y,z,w*fit,h,d*fit,...rest);
  }};
  function pendant(x,y,z,w,h){
    const a=rand()*turn;
    put('silkKnot',...at(x,y,z),w,h,w,p.red,m.cloth,a);
    put('silkThreads',...at(x,y,z),w,h,w,0x9d4835,m.cord,a);
    lay('pole',x,y-.234*h,z,w*.553,h*.091,w*.553,p.brass,m.bronze);
  }

  // The foundation carries a faceted stone drum, then a smaller heart
  // timber. Eight raking posts take the eccentric load outside the drum.
  function shaft(){
    lay('pole',0,-4.014,0,1.678,21.868,1.678,p.slate,m.ashlar);
    course(pier,[[.75,-15],[1.36,-15],[1.32,-5.22],[1.412,-4.87],
      [1.409,-4.48],[1.193,-3.97],[1.109,4.78],[1.32,5.08],[1.32,5.42],
      [1.195,5.58],[1.194,6.43],[.75,6.43]]);
    for(const [y,r]of [[-5.06,1.47],[.69,1.32],[5.41,1.377],[6.26,1.52]]){
      band(shoe,1.03,r,y,.248);
      band(rim,1.055,r+.026,y+.042,.062);
    }
    lay('gsAxle',0,15.675,0,1.459,18.79,1.459,p.ebony,m.inkwood);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      const profile=[[.686,6.47],[.867,6.47],[.842,10.48],[.777,10.7],
        [.753,17.35],[.826,17.58],[.816,23.93],[.705,24.51],[.686,24.51]];
      course(i%5===1?tar:teak,profile,1,a+.005,PI/8-.01);
    }
    for(const [y,r,lip]of [[6.51,1.196,.29],[8.42,.952,.127],[10.23,1.269,.288],
      [11.137,.921,.146],[15.759,.892,.237],[17.31,1.006,.219],[20.12,1.121,.39],
      [23.9,1.183,.201],[24.628,1.229,.382]]){
      band(shoe,.651,r,y,lip,24);
      band(rim,.712,r+.038,y+.025,lip*.281,24);
    }
    // A pair of replaceable keys secures each leaf of the split sleeve.
    for(const i of [1,3,5,7]){
      const a=i*bayAngle;
      const {lay:l}=bay(a);
      for(const [h,r]of [[11.198,.791],[15.857,.767],[17.449,.809]]){
        const s=h<13?1:-1;
        l('stile',0,h+.282*s,r,.176,.657,.112,p.iron,m.iron);
        l('plate',0,h+.357*s,r+.043,.144,.171,.062,p.patina,m.verdigris,PI/4);
        for(const v of [.196,.494])bolt(a,0,h+s*v,r+.067,.06,p.brass);
      }
    }
    // A toothed take-up wheel below the first catwalk. The ends of the
    // spokes tenon into a double iron tyre. Repair wedges are not gilded.
    band(tar,.965,1.449,9.87,.276,32);
    band(rim,1.37,1.491,9.921,.078,32);
    for(let i=0;i<24;i++){
      const a=i*turn/24,b=bay(a);
      b.lay('plate',0,10.033,1.537,.182,.208,.265,i%7?p.teak:p.iron,i%7?m.oak:m.iron);
      if(i%3===0)b.lay('plate',0,10.004,.995,.243,.317,.54,p.wood,m.ironwood);
    }

    // Above the upper bearing the eight timbers converge on the ceiling
    // socket. Keep gaps between them all the way up to the stone head.
    lay('pole',0,31.445,0,1.264,13.11,1.264,p.soot,m.iron);
    const levels=[[-15,1.739],[5.255,1.661],[10.436,1.958],[17.508,2.284],
      [21.288,2.263],[24.978,1.724],[31.11,1.291],[38,1.277]];
    for(let i=0;i<8;i++){
      const a=i*bayAngle+PI/8,{lay:l}=bay(a),light=i%3===1;
      for(let j=1;j<levels.length;j++){
        const [low,r0]=levels[j-1],[high,r1]=levels[j],d=r1-r0;
        const w=j<3?.384:j<5?.357:j===5?.291:.226;
        const t=atan2(d,high-low),length=hypot(high-low,d),y=(low+high)*.5;
        const trim=(j===1||j===levels.length-1)?.031:0;
        l('stile',0,y,(r0+r1)*.5,w,length-trim,w,light?p.wood:p.ebony,
          j>5?m.iron:light?m.ironwood:m.oak,0,t);
        if(j>=2&&j<=5){
          l('stile',.031,y,(r0+r1+w)*.5,.116,length*.956,.057,
            i%2?p.iron:p.copper,i%2?m.iron:m.bronze,0,t);
          if(light)l('stile',-.106,y,(r0+r1+w)*.5,.046,length*.791,.049,p.brass,m.bronze,0,t);
        }
      }
      for(const [y,r,w]of [[.758,1.681,.503],[5.26,1.66,.479],[9.866,1.915,.493],
        [13.458,2.086,.452],[17.44,2.281,.488],[21.21,2.268,.461],[24.918,1.732,.381],
        [31.11,1.291,.348]]){
        l('plate',0,y,r,w,.313,w,p.iron,m.iron);
        l('plate',0,y+.086,r,w+.033,.072,w+.034,light?p.copper:p.brass,m.bronze);
        bolt(a,0,y-.06,r+w*.5,.099);
      }
      if(i%2===0){
        for(const [v,r,h]of [[.91,1.76,1.08],[5.36,1.66,1.26],[24.91,1.69,1.22]]){
          l('plate',0,v,(h+r)*.5,.37,.242,r-h+.121,p.wood,m.ironwood);
        }
      }
    }
    for(const [y,r,w]of [[.702,1.86,.193],[5.077,1.845,.324],[13.348,2.216,.201],
      [17.369,2.445,.181],[21.144,2.392,.18],[24.724,1.85,.352],[30.859,1.411,.327],
      [36.181,1.448,.291]]){
      band(shoe,r-.348,r,y,w);
      band(y>20?oxide:rim,r-.145,r+.042,y+.024,.06);
    }
  }


  // The cantilever is seated on the post heads, not on the spinning
  // timber. A different number of boards is fitted to every projecting bay.
  function walk(y,inner,radii){
    const high=y>18;
    band(tar,inner,inner+.238,y-.47,.33);
    band(shoe,inner-.037,inner+.229,y-.261,.074);
    for(let i=0;i<8;i++){
      const a=i*bayAngle,R=radii[i],last=radii[(i+7)%8],rout=R*cos(PI/8);
      const {lay:l}=bay(a),post=a-PI/8;
      const rpost=high?2.27:1.923;
      const outer=max(last,R);
      // The leading rafter belongs to both adjacent sectors.
      bar(polar(post,y-.337,inner*.91),polar(post,y-.337,outer+.139),
        .369,.242,p.ebony,m.ironwood);
      bar(polar(post,y-(high?2.42:1.992),rpost-.09),polar(post,y-.493,outer-.16),
        .252,.22,i%3?p.wood:p.iron,i%3?m.oak:m.iron);
      bay(post).lay('plate',0,y-.52,outer-.136,.36,.19,.498,p.iron,m.iron);
      bolt(post,0,y-.365,outer+.13,.126);

      const n=Math.ceil((R-inner)/.341);
      for(let j=0;j<n;j++){
        const w=(R-inner)/n,rr=inner+w*j;
        const tint=(j+i)%5===0?tar:teak;
        const z=y+.008*(rand()-.5);
        band(tint,rr+.004,rr+w-.004,z-.176,.172,1,post+.001,bayAngle-.002);
      }
      // Scarfed outer sill, square nail heads and a rolled copper edge.
      const W=2*R*sin(PI/8);
      l('rail',0,y-.272,rout,W-.034,.282,.242,p.wood,m.ironwood);
      l('rail',0,y-.197,rout+.116,W-.07,.067,.067,i===4?p.patina:p.copper,m.bronze);
      l('rail',0,y-.423,rout+.027,W+.048,.083,.32,p.ebony,m.inkwood);
      for(const s of sides){
        const u=s*(W*.5-.259);
        l('plate',u,y-.269,rout+.132,.139,.337,.051,p.iron,m.iron);
        bolt(a,u,y-.278,rout+.16,.073);
        if(high||i%2===0){
          const q=s*(W*.5-.376);
          l('stile',q,y+.419,rout-.115,.147,1.173,.157,p.wood,m.oak);
          l('plate',q,y+.93,rout-.115,.222,.103,.228,p.iron,m.iron);
          l('plate',q,y+1.009,rout-.115,.17,.082,.169,p.teak,m.oak);
        }
      }
      if(high||i%2===0){
        const opening=high?i===6||i===2:i===4;
        if(!opening){
          for(const [v,h,d]of [[.881,.105,.138],[.263,.08,.102]])
            l('rail',0,y+v,rout-.115,W-.55,h,d,p.wood,m.oak);
          for(const t of [-1,0,1])l('stile',t*(W-.71)*.252,y+.57,rout-.115,
            .071,.616,.076,t?p.wood:p.iron,t?m.ironwood:m.iron);
          l('plate',0,y+.582,rout-.063,.182,.182,.037,p.patina,m.verdigris,PI/4);
        }else{
          const L=W*.5-.376;
          rope([-1,0,1].map(t=>[t*L*cos(a)+(rout-.115)*sin(a),
            y+.553+.24*t*t,(rout-.115)*cos(a)-t*L*sin(a)]),.031);
        }
      }
    }
  }

  // This socket receives the independent northern brace. Its flat seat
  // faces -Z. World (-36.07,17,8.10) is inside the heart of the block.
  function socket(){
    const x=1.03,z=-3.158;
    lay('plate',x,17,z,1.468,1.649,.933,p.wood,m.ironwood);
    lay('plate',x,17,z-.452,1.356,1.471,.172,p.iron,m.iron);
    for(const s of sides){
      const X=x+s*.54;
      lay('stile',X,17,z-.553,.147,1.357,.099,p.copper,m.bronze);
      for(const v of sides){
        lay('pin',X,17+.517*v,z-.614,.099,.085,.099,p.brass,m.bronze,0,PI/2);
      }
      const Y=17+s*.712;
      lay('rail',x,Y,z,1.611,.142,1.065,p.iron,m.iron);
      lay('plate',x,Y,-2.523,.723,.262,1.082,p.ebony,m.oak);
      bar([x,17,-3.117],[.877,17+s*2.347,-2.021],.323,.357,p.wood,m.ironwood);
    }
    bar([x-.417,16.532,z],[-.828,15.371,-1.961],.251,.254);
  }

  // The outer wall returns around the end of one narrow gallery.
  // The quayside roof is a single low ridge. Roll tiles, timber soffit
  // and curved verge meet at a common lip, closed on both gable ends.
  function roof(x,y,z){
    const A=1.912,B=1.426,rows=10,tiles=14,cols=tiles*6;
    const rise=(u,v)=>.711*v*(.327+.673*v)+.239*u**6*(1-v)**2+.049*u**4;
    for(const s of sides){
      const pt=(i,j,under=false)=>{
        const u=2*i/cols-1,v=j/rows;
        const roll=.012+.063*max(0,cos(turn*i/6))**.61;
        return [x+s*u*A,y+rise(u,v)+(under?-.142:roll),z+s*B*(1-v)];
      };
      for(const under of [false,true]){
        const {pos,uv,idx}=under?tar:glaze;
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
          const f=pos.length/3;
          pos.push(...pt(i,j,under));uv.push(i/6,j*.516);
          if(i&&j){
            const q=f-cols-2;
            if(under)idx.push(q,f,f-cols-1,q,f-1,f);
            else idx.push(q,f-cols-1,f,q,f,f-1);
          }
        }
      }
      const {pos,uv,idx}=teak;
      const edge=(n,point)=>{
        for(let i=0;i<=n;i++){
          const f=pos.length/3;
          pos.push(...point(i,false),...point(i,true));uv.push(i/n,0,i/n,1);
          if(i)idx.push(f-2,f-1,f+1,f-2,f+1,f);
        }
      };
      edge(cols,(i,b)=>pt(i,0,b));
      edge(rows,(j,b)=>pt(cols,j,b));
      edge(rows,(j,b)=>pt(0,rows-j,b));
      for(let i=0;i<=tiles;i++){
        const [u,h,d]=pt(i*6,0,true);
        lay('pin',u,h+.084,d+s*.019,.118,.123,.118,p.slate,m.iron,0,PI/2);
        if(i%2===0)lay('pin',u,h+.084,d+s*.084,.061,.025,.061,p.brass,m.bronze,0,PI/2);
        if(i%2===1){
          const [a,b,c]=pt(i*6,6,true);
          bar([u,h-.043,d],[a,b,c],.099,.123,p.teak);
        }
      }
      rope(Array.from({length:13},(_,i)=>pt(i*7,0,true)),.054,20,rim);
      for(const t of sides){
        const verge=Array.from({length:rows+1},(_,j)=>pt(t<0?0:cols,j,false));
        rope(verge,.074,14,shoe);
      }
    }
    rod([x-A-.064,y+.788,z],[x+A+.064,y+.788,z],.122,p.slate,m.iron,'pole');
    for(const s of sides){
      const a=x+s*A;
      foundry.leaf([[a-.286*s,y+.806,z,.088,.117],[a,y+.85,z,.112,.127],
        [a+.238*s,y+1.031,z,.073,.085],[a+.356*s,y+1.29,z,.009,.023]],
        p.iron,m.bronze,[[.146,.017,p.brass,m.bronze]]);
    }
  }


  function floor(x,y,z,w,d,n){
    const pitch=d/n;
    for(let i=0;i<n;i++){
      const v=z-d/2+(i+.5)*pitch;
      lay('rail',x,y-.077+.006*rand(),v,w-.011*rand(),.152,pitch-.006,
        [p.wood,0x76513b,p.teak,0x896043][Math.floor(4*rand())],m.plank);
      for(const s of sides)lay('pin',x+s*(w/2-.229),y-.012,v,.038,.034,.038,p.iron,m.iron);
    }
    for(const s of sides){
      const X=x+s*(w/2-.221);
      lay('rail',x,y-.263,z+s*(d/2-.121),w+.18,.245,.196,p.ebony,m.oak);
      put('rail',...at(X,y-.284,z),d+.196,.301,.223,p.wood,m.ironwood,PI/2);
      for(const f of sides){
        const Z=z+f*(d/2-.021);
        lay('plate',X,y-.311,Z,.282,.374,.139,p.iron,m.iron);
        lay('pin',X,y-.301,Z+f*.092,.119,.094,.119,p.copper,m.bronze,0,PI/2);
      }
    }
  }

  function guard(X,y,Z,a,w,n){
    const {lay:l}=bay(a,X,Z);
    for(const v of [.254,.734,.913])l('rail',0,y+v,0,w+.124,v>.8?.119:.064,
      v>.8?.166:.091,v>.8?p.teak:p.wood,m.oak);
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5);
      l('stile',x,y+.412,0,.139,1.228,.147,p.wood,m.ironwood);
      l('plate',x,y+.146,0,.187,.227,.19,p.iron,m.iron);
      l('plate',x,y+1.031,0,.199,.108,.216,p.ebony,m.oak);
      l('cap',x,y+1.121,0,.138,.093,.138,p.copper,m.bronze);
      if(i===n)continue;
      for(const s of sides){
        const u=x+w/n*(.5+s*.224);
        l('stile',u,y+.492,0,.058,.482,.065,p.wood,m.oak);
      }
      l('rail',x+w/n*.5,y+.505,0,w/n*.463,.067,.067,p.wood,m.oak);
    }
  }

  function station(){
    const x=-4.861,z=-3.14,y=17.874,wall=1.417,gable=.906,top=20.414;
    floor(-4.671,y,-3.057,4.676,3.911,14);
    // These long diagonal ties carry the outside corners of the apron.
    for(const s of sides){
      const a=polar(s<0?-7*PI/8:-5*PI/8,13.416,2.105),b=[-6.772,17.509,-3.057+s*1.831];
      bar(a,b,.357,.337,p.wood,m.ironwood);
      bar(lerp(a,b,.647),[-4.763,17.622,b[2]],.217,.206);
      bar(lerp(a,b,.318),[-1.736,17.477,b[2]*.59],.192,.18,p.iron,m.iron);
      const q=lerp(a,b,.621);
      bar(q,[q[0],17.577,b[2]],.117,.127,p.iron,m.iron);
      bar([-1.264,17.531,-1.609+s*.474],b,.231,.198,p.ebony,m.ironwood);
    }
    guard(-4.68,y,-4.857,PI,4.271,4);
    guard(-6.803,y,-3.059,-PI/2,3.139,3);
    guard(-5.501,y,-1.247,0,2.273,2);
    // Paired timber jambs support the outer barge boards. The inset
    // south door is left half open over the unguarded end of the landing.
    for(const s of sides){
      const X=x+s*wall;
      for(const f of sides){
        const Z=z+f*gable;
        lay('stile',X,y+1.268,Z,.163,2.544,.194,p.wood,m.ironwood);
        lay('plate',X,y+.165,Z,.209,.344,.234,p.iron,m.iron);
        for(let j=0;j<3;j++){
          lay('plate',X,top-.458+j*.126,Z+j*f*.121,.246+.131*j,.134,.34,
            j===1?p.teak:p.wood,m.oak);
        }
        lay('rail',X+s*.121,top-.221,Z,.69,.129,.15,p.wood,m.ironwood);
        lay('pin',X+s*.456,top-.221,Z,.085,.072,.085,p.copper,m.bronze,PI/2,0,PI/2);
      }
      lay('rail',x,top-.036,z+s*gable,3.263,.243,.207,p.wood,m.oak);
      lay('rail',x,top-.28,z+s*gable,3.017,.107,.232,p.ebony,m.ironwood);
      lay('rail',x,y+.137,z+s*gable,3.044,.238,.184,p.ebony,m.oak);
      put('rail',...at(X,top-.044,z),2.35,.227,.21,p.wood,m.oak,PI/2);
      for(const f of sides)bar([X,top-.002,z+f*1.19],[X,top+.613,z],.111,.148,p.wood);
      // Narrow gable louvres are open at the peak.
      for(let j=0;j<4;j++)put('rail',...at(X,top+.049+j*.129,z),
        1.817-j*.389,.102,.107,p.ebony,m.oak,PI/2,0,.263);
    }
    for(const [a,w,d,n]of [[PI,2*wall,gable,4],[PI/2,2*gable,wall,3],[-PI/2,2*gable,wall,3]]){
      const side=bay(a,x,z),{lay:l}=side;
      guishiWindow(work,side,0,y+1.35,d,w-.159,1.249,n,a===PI?2:1,1);
      const count=Math.floor(w/.244);
      for(let j=0;j<count;j++){
        l('stile',w*((j+.5)/count-.5),y+.355,d-.037,w/count-.009,.715,.097,
          j%4?p.wood:p.teak,m.oak);
      }
      l('rail',0,y+.678,d,w+.036,.132,.231,p.wood,m.ironwood);
      l('rail',0,y+2.151,d,w,.221,.112,p.ebony,m.oak);
    }
    const back=bay(0,x,z);
    guishiWindow(work,back,-.482,y+1.38,gable,1.645,1.177,3,1,1);
    back.lay('plate',-.47,y+.384,gable-.012,1.847,.801,.104,p.wood,m.ironwood);
    back.lay('stile',.434,y+1.128,gable,.133,2.252,.18,p.wood,m.oak);
    const door=bay(-.857,x+.478,z+gable);
    for(let j=0;j<5;j++)door.lay('stile',.084+j*.167,y+1.143,0,.164,2.057,.069,
      j%2?p.teak:p.wood,m.ironwood);
    for(const v of [.338,1.864])door.lay('rail',.422,y+v,-.038,.853,.093,.061,p.ebony,m.oak);
    door.lay('gsLoop',.738,y+1.161,.062,.141,.161,.216,p.copper,m.bronze);
    door.lay('pin',.738,y+1.233,.051,.056,.128,.056,p.iron,m.iron,0,PI/2);
    roof(x,top,z);
    lay('rail',x,top+.029,z,3.06,.124,.317,p.wood,m.oak);
    lay('rail',x,top+.567,z,3.521,.167,.171,p.ebony,m.oak);
    for(const s of sides){
      const u=x+s*1.631;
      bar([u,20.141,z-gable],[u,20.098,z-1.746],.109,.117,p.ebony,m.oak);
      guishiLantern(lampWork,...at(u,19.316,z-1.557),.411,.586,.519,s<0?0xc2874a:0xa95832);
    }
    // A replacement plank is held by two copper dogs straddling a split.
    for(const X of [-5.774,-5.483]){
      lay('plate',X,17.61,-5.001,.206,.221,.038,p.copper,m.copper);
      for(const s of sides)lay('pin',X+s*.057,17.6,-5.028,.033,.039,.033,p.brass,m.bronze,0,PI/2);
    }
  }


  // The rope runs over the outboard quarter of the fixed wheel, returns
  // under the moving sheave and terminates on the cross pin inboard.
  function jib(a,R,H,drop,loaded){
    const b=bay(a),{lay:l}=b;
    const P=(u,y,r)=>polar(a,y,r).map((v,i)=>v+(i===0?cos(a)*u:i===2?-sin(a)*u:0));
    const r=.316,hub=H-.1,low=hub-drop;
    const r0=loaded?2.16:1.946;
    const count=loaded?4:6;
    const height=rad=>H-.314+(rad-R)*(loaded?.081:.125);
    for(const s of sides){
      const U=.373*s;
      bar(P(U,height(r0),r0-.201),P(U,height(R),R+.359),.254,.223,p.ebony,m.ironwood);
      bar(P(U,height(r0)-.46,r0-.282),P(U,height(R)-.948,R-.216),.145,.147,p.iron,m.iron);
      for(let j=0;j<count;j++){
        const d0=r0+(R-r0-.277)*j/count,d1=r0+(R-r0-.277)*(j+1)/count;
        const upper=D=>height(D),lower=D=>height(D)-.46-.488*(D-r0)/(R-r0-.277);
        const A=P(U,upper(d0),d0),B=P(U,lower(d0),d0);
        const C=P(U,upper(d1),d1),D=P(U,lower(d1),d1);
        bar(A,B,.113,.117,p.iron,m.iron);
        rod(j%2?A:B,j%2?D:C,.062,p.copper,m.bronze);
        l('plate',U,A[1],d0,.27,.356,.173,p.iron,m.iron);
        l('pin',U+s*.122,A[1],d0,.118,.074,.118,p.brass,m.bronze,PI/2);
      }
      bar(P(U,H-1.305,R-.281),P(U,H-.319,R+.182),.157,.183,p.iron,m.iron);
      l('stile',U,hub-.129,R,.186,.734,.343,p.iron,m.iron);
      l('plate',U,hub-.372,R,.277,.152,.429,p.copper,m.bronze);
      const lead=P(U,H-.262,R-.619),mast=P(.183*s,loaded?24.876:30.994,loaded?1.664:1.283);
      rod(lead,mast,.048,p.iron,m.iron,'pole');
      rod(lerp(lead,mast,.041),lerp(lead,mast,.123),.088,p.brass,m.bronze,'pole');
      bar(P(U,H-1.327,R-.273),P(U,loaded?18.612:20.949,loaded?2.268:2.989),
        loaded?.187:.136,.187,p.wood,m.ironwood);
    }
    for(const d of [r0,R-.618])l('rail',0,height(d),d,1.296,.196,.243,p.wood,m.ironwood);

    for(const y of [hub,low]){
      l('gsAxle',0,y,R,.551,.318,.551,p.ebony,m.ironwood,PI/2);
      l('pole',0,y,R,.154,y===hub?1.163:.827,.154,p.iron,m.iron,PI/2);
      for(const s of sides){
        l('gsAxle',s*.184,y,R,.747,.069,.747,p.copper,m.bronze,PI/2);
        put('gsLoop',...b.at(s*.226,y,R),.593,.593,.377,p.brass,m.bronze,a+PI/2);
        l('pin',s*(y===hub?.554:.396),y,R,.208,.126,.208,p.brass,m.bronze,PI/2);
      }
    }
    for(const s of sides){
      rod(P(0,hub,R+r*s),P(0,low,R+r*s),.041,p.teak,m.cord,'pole');
      l('stile',s*.276,low-.202,R,.118,.971,.236,p.iron,m.iron);
      l('plate',s*.276,low+.201,R,.153,.136,.253,p.copper,m.copper);
    }
    rope(Array.from({length:13},(_,i)=>P(0,low-r*sin(PI*i/12),R+r*cos(PI*i/12))),.041);
    rope(Array.from({length:9},(_,i)=>P(0,hub+r*sin(PI*i/16),R+r*cos(PI*i/16))),.041);
    const dead=P(0,hub,R-r);
    l('pole',0,hub,R-r,.092,.81,.092,p.iron,m.iron,PI/2);
    bind(...dead,.053,3);
    const winding=P(0,H-.177,r0+.422);
    l('gsAxle',0,winding[1],r0+.422,.504,1.05,.504,p.wood,m.ironwood,PI/2);
    for(const s of sides){
      l('plate',s*.37,H-.33,r0+.422,.194,.715,.364,p.iron,m.iron);
      l('pole',s*.531,H-.177,r0+.422,.639,.081,.639,p.copper,m.bronze,PI/2);
    }
    // Five loaded turns terminate at the same tangent as the free run.
    // The pawl seats on the outer face, clear of the winding.
    const wrap=Array.from({length:71},(_,i)=>{
      const t=i/70,q=t*turn*5;
      return P(-.259+.505*t,H-.177+.273*cos(q),r0+.422+.273*sin(q));
    });
    rope(wrap,.038,70);
    l('pole',.574,H-.177,r0+.422,.218,.153,.218,p.iron,m.iron,PI/2);
    l('plate',.657,H-.177,r0+.422,.041,.107,.116,p.brass,m.bronze);
    for(let i=0;i<8;i++){
      const q=PI*i/4;
      l('pin',.577,H-.177+.231*sin(q),r0+.422+.231*cos(q),.058,.056,.058,p.iron,m.iron,PI/2);
    }
    bar(P(.532,H-.311,r0+.947),P(.532,H+.014,r0+.653),.095,.118,p.iron,m.iron);
    rope([P(0,hub+r,R),P(0,hub+r-.015,R-.52),P(0,H+.072,r0+.88),
      P(0,H+.066,r0+.407),P(0,H-.026,r0+.193)],.041,18);
    // Forge the hook from a broad shoulder to a finely curled point.
    l('pole',0,low-.587,R,.227,.663,.227,p.iron,m.iron,PI/2);
    l('pole',0,low-.732,R,.271,.126,.271,p.copper,m.bronze);
    const centre=P(0,low-.72,R);
    const hook=[[0,0,.088],[-.012,-.184,.086],[-.154,-.393,.079],
      [-.117,-.583,.079],[.066,-.644,.075],[.221,-.543,.062],[.228,-.391,.044],
      [.172,-.333,.015]];
    foundry.leaf(hook.map(([u,h,w])=>[centre[0]+u,centre[1]+h,centre[2],w,w*.879]),
      p.iron,m.bronze,[[.307,.012,p.brass,m.bronze]]);
    if(loaded)cage(centre[0]+.052,centre[1]-.491,centre[2]);
    else{
      const knot=P(.31,low-.494,R);
      bind(...knot,.109,3);
      pendant(...knot,.299,1.163);
    }
  }

  // The sling carries the cross skids below the basket. Wood spreads the
  // load on the four cheeks, leaving the narrow bars free above the boards.
  function cage(x,y,z){
    const bottom=y-3.801,head=y-1.416;
    lay('gsLoop',x,y,z,.281,.314,.427,p.copper,m.bronze);
    const knot=y-.187;
    bind(x,knot-.099,z,.131,4);
    for(const [h,r,w,k]of [[bottom-.201,1.136,.192,shoe],[bottom,1.208,.23,tar],
      [bottom+.241,1.158,.085,rim],[bottom+1.23,1.221,.133,shoe],
      [head-.236,1.156,.136,teak],[head-.112,1.27,.151,tar],[head+.041,1.186,.064,rim]]){
      band(k,r-.215,r,h,w,12,-PI/12,turn,x,z);
    }
    lay('pole',x,bottom+.025,z,2.067,.188,2.067,p.wood,m.oak);
    for(const s of sides)lay('rail',x,bottom-.248,z+s*.638,2.382,.194,.226,p.ebony,m.ironwood);
    for(let i=0;i<12;i++){
      const a=i*PI/6,b=bay(a,x,z);
      const rad=(h,d)=>[x+d*sin(a),h,z+d*cos(a)];
      const post=i%3===0;
      bar(rad(bottom-.068,1.069),rad(head+.103,1.06),post?.158:.091,post?.179:.109,p.teak,m.oak);
      course(i%3===1?weave:i%5?teak:tar,[[.952,bottom+.167],[1.042,bottom+.167],
        [1.124,bottom+.671],[1.103,bottom+1.269],[1.007,bottom+1.269],
        [1.028,bottom+.677]],3,a+.012,PI/6-.024,x,z);
      const side=bay(a+PI/12,x,z);
      side.lay('stile',0,(bottom+1.296+head)*.5,1.043,.056,head-bottom-1.372,.062,p.ebony,m.oak);
      side.lay('pin',0,bottom+1.294,1.18,.088,.072,.088,p.copper,m.bronze,0,PI/2);
      // A brass keeper spans the meeting staves. Four lighter woven
      // inserts have a toggle and a pull ring on the central rib.
      for(const s of sides){
        const h=bottom+.803;
        side.lay('plate',s*.184,h,1.097,.087,.623,.074,p.ebony,m.ironwood);
        for(const v of [.544,1.056]){
          side.lay('pin',s*.184,bottom+v,1.14,.051,.056,.051,p.copper,m.bronze,0,PI/2);
        }
      }
      if(i%3===1){
        side.lay('plate',0,bottom+.931,1.128,.391,.089,.057,p.iron,m.iron);
        side.lay('plate',0,bottom+.87,1.157,.143,.143,.048,p.brass,m.bronze,PI/4);
        side.lay('pin',0,bottom+.841,1.199,.068,.168,.068,p.copper,m.bronze,0,PI/2);
        side.lay('gsLoop',0,bottom+.726,1.233,.209,.242,.314,p.brass,m.bronze);
      }
      if(!post)continue;
      b.lay('plate',0,head,1.132,.203,.314,.218,p.iron,m.iron);
      b.lay('pin',0,head,1.244,.118,.111,.118,p.brass,m.bronze,0,PI/2);
      const top=rad(head+.023,1.18);
      rod([x+.078*sin(a),knot,z+.078*cos(a)],top,.044,p.elm,m.cord,'pole');
      rod(top,rad(bottom-.203,1.12),.048,p.iron,m.iron,'pole');
      bind(...rad(head+.077,1.177),.081,2);
    }
    // A removable copper hood has radial seams and a thick turned hem.
    course(oxide,[[.147,head+.314],[.993,head+.056],[1.163,head+.066],
      [1.141,head+.149],[.862,head+.165],[.141,head+.397]],12,-PI/12,turn,x,z);
    lay('cap',x,head+.382,z,.396,.145,.396,p.copper,m.bronze);
    for(let i=0;i<6;i++){
      const a=i*PI/3+PI/12;
      rod([x+.124*sin(a),head+.407,z+.124*cos(a)],
        [x+1.141*sin(a),head+.124,z+1.141*cos(a)],.024,p.copper,m.bronze);
    }
    for(const s of sides)for(const t of sides){
      const X=x+1.033*s,Z=z+.638*t;
      lay('plate',X,bottom-.24,Z,.157,.239,.257,p.iron,m.iron);
      lay('pin',X,bottom-.252,Z+t*.128,.083,.061,.083,p.brass,m.bronze,0,PI/2);
      bar([X,bottom-.242,Z],[x+.936*s,bottom+.168,Z],.092,.133,p.copper,m.copper);
    }
    lay('pole',x,bottom-.197,z,.541,.318,.541,p.copper,m.bronze);
    pendant(x,bottom-.281,z,.462,1.247);
  }


  // Two flights turn around the back of the shaft. The steep first
  // flight clears the joists of the second, with a landing at the elbow.
  function stairs(){
    const y=13.414;
    floor(-3.401,y,2.674,2.846,1.972,8);
    guard(-3.423,y,3.519,0,2.396,2);
    guard(-4.633,y,2.618,-PI/2,1.473,1);
    for(const s of sides){
      const a=[-1.786,9.968,.742],b=[-4.582,y-.309,2.674+.84*s];
      bar(a,b,.227,.221,p.wood,m.ironwood);
      bar([-1.9,13.3,.807],b,.219,.182,p.wood,m.oak);
      rod([-2.078,17.432,.871],b,.058,p.iron,m.iron,'pole');
    }
    function flight(x,h,z,H,Z,n,w){
      const a=[x,h,z],b=[x,H,Z],dir=Math.sign(Z-z);
      for(const s of sides){
        const X=x+s*w*.5;
        bar([X,h-.122,z],[X,H-.114,Z],.189,.109,p.ebony,m.oak);
        bar([X,h+.879,z],[X,H+.879,Z],.081,.093,p.teak,m.oak);
        const rails=Math.ceil(n/5);
        for(let i=0;i<=rails;i++){
          const [,v,d]=lerp(a,b,i/rails);
          lay('stile',X,v+.413,d,.077,1.081,.099,p.wood,m.ironwood);
          lay('plate',X,v+.764,d,.114,.137,.126,p.iron,m.iron);
        }
      }
      for(let j=1;j<n;j++){
        const [,v,d]=lerp(a,b,j/n);
        lay('rail',x,v-.036,d,w+.139,.092,.218,j%5?p.teak:p.wood,m.oak);
        lay('rail',x,v-.061,d-.102*dir,w-.051,.058,.035,p.iron,m.iron);
        for(const s of sides)lay('pin',x+s*w*.5,v+.004,d,.041,.045,.041,p.copper,m.bronze);
      }
    }
    flight(-2.817,10.811,.394,y,1.824,10,.766);
    flight(-3.812,y,2.14,17.874,-1.2,17,.852);
    lay('stile',-4.632,14.864,3.272,.151,3.164,.162,p.ebony,m.oak);
    lay('rail',-4.89,16.387,3.272,1.24,.124,.136,p.wood,m.ironwood);
    bar([-4.632,15.683,3.272],[-5.144,16.376,3.272],.099,.088);
    guishiLantern(lampWork,...at(-5.362,15.49,3.272),.471,.749,.536,0xc3814c);
  }

  // Stone ballast at the blind side of the jib. Two shoes run down
  // wrought guides between fixed transverse ties. The long tail of the
  // safety cord hangs below the lower keeper, clear of the stair turns.
  function ballast(){
    const x=.312,d=5.467;
    const ties=[[6.886,1.863],[22.864,2.132]];
    for(const [h,r]of ties){
      lay('rail',x,h,d,2.113,.272,.331,p.ebony,m.oak);
      for(const s of sides){
        const X=x+s*.834;
        const root=polar(PI/8*s,h,r);
        bar(root,[X,h,d+.324],.252,.27,p.wood,m.ironwood);
        bar(polar(PI/8*s,h-1.714,h<10?1.648:2.271),[X,h-.109,d-.211],.226,.236);
        lay('plate',X,h,d-.049,.343,.412,.434,p.iron,m.iron);
        lay('pin',X,h,d+.324,.128,.097,.128,p.copper,m.bronze,0,PI/2);
        if(h>20){
          rod(polar(PI/8*s,24.911,1.765),[X,h+.021,d-.381],.069,p.iron,m.iron,'pole');
          lay('pole',X,h+.217,d,.254,.283,.254,p.copper,m.bronze);
        }
      }
    }
    for(const s of sides){
      const X=x+.834*s;
      lay('pole',X,14.875,d,.081,16.111,.081,p.iron,m.iron);
      for(const v of [9.671,11.967]){
        lay('pole',X,v,d,.212,.356,.212,p.copper,m.bronze);
        lay('rail',X-.214*s,v,d,.547,.192,.191,p.iron,m.iron);
      }
    }
    for(let i=0;i<5;i++){
      const v=9.537+i*.484;
      lay('plate',x,v+.236,d,1.102,.464,.923,i===3?p.slate:p.stone,m.ashlar);
      for(const s of sides)lay('plate',x+s*.551,v+.138,d,.036,.091,.47,p.iron,m.iron);
    }
    for(const v of [9.456,11.981]){
      lay('plate',x,v,d,1.27,.172,1.056,p.iron,m.iron);
      lay('plate',x,v+.014,d,1.29,.061,1.087,p.copper,m.bronze);
    }
    for(const s of sides){
      for(const t of sides){
        const X=x+.359*s,Z=d+t*.474;
        lay('stile',X,10.738,Z,.101,2.804,.089,p.iron,m.iron);
        for(const v of [9.769,11.703]){
          lay('pin',X,v,Z+t*.051,.074,.068,.074,p.copper,m.bronze,0,PI/2);
        }
      }
      const xx=x+s*.357;
      rod([xx,12,d],[xx,22.876,d],.037,p.teak,m.cord,'pole');
      bind(xx,12.027,d,.053,3);
      lay('pole',xx,12.031,d,.146,.152,.146,p.copper,m.bronze);
    }
    lay('gsLoop',x,9.315,d,.214,.248,.347,p.copper,m.bronze);
    pendant(x,9.224,d,.422,1.414);
  }

  // Timber half-bays, two lengths of raised strapping and a few small
  // wedges break up the underside of the broad upper ledge.
  function knees(){
    for(const i of [0,1,3,4,6,7]){
      const a=i*bayAngle+PI/8;
      const {lay:l}=bay(a);
      for(let j=0;j<3;j++){
        const r=2.536+j*.278,h=20.134+j*.285;
        l('plate',0,h,r,.339,.267,.817,j===1?p.teak:p.wood,m.ironwood);
        l('rail',0,h+.122,r,.847+j*.172,.171,.218,p.wood,m.oak);
        l('plate',0,h,r+.397,.219,.132,.068,p.copper,m.bronze);
        for(const s of sides)l('plate',s*(.299+j*.075),h+.231,r+.119,.133,.137,.427,p.teak,m.oak);
      }
      bar(polar(a,19.259,2.233),polar(a,20.36,2.768),.137,.16,p.iron,m.iron);
    }
    for(const i of [0,2,4,6]){
      const a=i*bayAngle;
      for(const s of sides){
        const r=a+s*PI/8;
        bar(polar(r,24.87,1.712),polar(a,26.29,1.224),.182,.126,p.iron,m.iron);
        bar(polar(r,30.923,1.287),polar(a,29.363,1.226),.144,.137,p.wood,m.oak);
      }
      bay(a).lay('stile',0,28.621,1.227,.211,5.477,.19,p.iron,m.iron);
      for(const v of [26.399,29.204])bolt(a,0,v,1.347,.126,p.brass);
    }
    for(const [v,r,w]of [[4.176,1.681,.277],[7.344,1.832,.159],[15.136,2.21,.104]]){
      for(let i=0;i<4;i++){
        const a=i*PI/2+PI/8;
        bay(a).lay('plate',0,v,r,.479,w,.476,p.iron,m.iron);
        bolt(a,0,v,r+.224,.102);
      }
    }
  }


  shaft();
  walk(10.811,1.658,[3.233,3.8,3.22,3.356,3.439,2.77,3.61,3.95]);
  walk(21.33,1.73,[4.361,4.27,4.125,3.846,3.51,2.727,3.135,4.007]);
  socket();
  station();
  stairs();
  ballast();
  knees();
  jib(2.013,5.73,20.411,2.388,true);
  jib(-2.11,9.09,23.684,5.691,false);

  foundry.finish(x0,0,z0);
  for(const {name,c,k,pos,uv,idx} of lots){
    geo[name]=surfaceGeometry(pos,uv,idx);
    lay(name,0,0,0,1,1,1,c,k);
  }
}
