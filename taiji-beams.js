// The capitals carry the common ceiling datum. All dimensions below are in metres.
// The four-sided posts share the same tapered core in the hall and in the two porches.
function taijiBeams(work){
  const {T,geo,mat:m,put,sides,surfaceGeometry}=work;
  const p=taijiPlan,c=taijiPaint,{PI,hypot}=Math;
  const radius=.936,taper=.064,heel=.285,seat=1.392;
  const key=name=>'tjBay'+name;
  const band=(l,r,b,t,f)=>[[l+f,b],[r-f,b],[r,b+f],[r,t-f],
    [r-f,t],[l+f,t],[l,t-f],[l,b+f]];
  const square=band(-1,1,-1,1,.086);

  // The section goes anticlockwise as seen from the *start* of the run.
  // Keep the bevels sharp across the grain, smooth along a bent member.
  // End grain has its own normals and UVs, even at sockets inside a post.
  function mould(name,section,stations,point,faceted=false){
    const outline=section.map(([x,y])=>new T.Vector2(x,y));
    const triangles=T.ShapeUtils.triangulateShape(outline,[]);
    const rows=stations.map(s=>section.map(([x,y])=>point(s,x,y)));
    const xyz=[],uv=[],idx=[],last=rows.length-1,count=section.length;
    const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    for(let i=0;i<count;i++){
      const n=(i+1)%count;
      function pair(row,v){
        const a=row[i],b=row[n],k=xyz.length/3;
        xyz.push(...a,...b);
        uv.push(0,v,distance(a,b),v);
        return k;
      }
      let v=0,start=pair(rows[0],0);
      for(let j=1;j<=last;j++){
        if(faceted&&j>1)start=pair(rows[j-1],v);
        v+=distance(rows[j-1][i],rows[j][i]);
        const end=pair(rows[j],v);
        idx.push(start,end,end+1,start,end+1,start+1);
        start=end;
      }
    }
    for(const j of [0,last]){
      const k=xyz.length/3;
      for(let i=0;i<count;i++){
        xyz.push(...rows[j][i]);uv.push(...section[i]);
      }
      for(const [a,b,d] of triangles){
        if(j)idx.push(k+d,k+b,k+a);
        else idx.push(k+a,k+b,k+d);
      }
    }
    geo[key(name)]=surfaceGeometry(xyz,uv,idx);
  }

  // A cutback in metres at each corner leaves straight lengths between elbows.
  // Record the analytic normal once. Rebates and inlaid wires follow it too.
  function bends(nodes,steps){
    const path=[];
    function tangent(a,b){
      const x=b[0]-a[0],y=b[1]-a[1],d=hypot(x,y);
      return [x/d,y/d];
    }
    const last=nodes.length-1;
    for(let i=0;i<=last;i++){
      const [x,y,r]=nodes[i];
      if(!i||i===last){
        const [u,v]=i?tangent(nodes[i-1],nodes[i]):tangent(nodes[i],nodes[i+1]);
        path.push([x,y,v,-u]);
        continue;
      }
      const [a,b]=tangent(nodes[i-1],nodes[i]),[d,e]=tangent(nodes[i],nodes[i+1]);
      for(let j=0;j<=steps;j++){
        const t=j/steps,q=1-t,u=q*a+t*d,v=q*b+t*e,h=hypot(u,v);
        path.push([x+r*(t*t*d-q*q*a),y+r*(t*t*e-q*q*b),v/h,-u/h]);
      }
    }
    return path;
  }

  // The lower stone course, brass shoe and joint cover are full octagonal
  // collars. Only the lowest stone touches the pavement. Half depth <= 1.17.
  function course(name,rings){
    mould(name,square,rings,([y,w],x,z)=>[x*w,y,z*w],true);
  }
  course('Stone',[[0,1.148],[.014,1.17],[.071,1.17],[.091,1.151],[.096,1.129],
    [.122,1.093],[.135,1.092]]);
  course('Skirt',[[.088,1.135],[.099,1.147],[.113,1.147],[.122,1.134],[.139,1.132]]);
  course('Shoe',[[.128,1.122],[.143,1.151],[.158,1.151],[.17,1.14],
    [.281,1.14],[.293,1.153],[.312,1.153],[.332,1.125],[.338,1.059]]);
  course('Fascia',[[0,1.127],[.005,1.146],[.014,1.146],[.019,1.127]]);
  course('Sill',[[.313,1.046],[.342,1.052],[.354,1.033],[.37,1.005]]);
  course('Core',[[0,radius],[1,radius-taper]]);
  course('Abacus',[[0,.956],[.058,.988],[.168,.988],[.235,1.082],
    [.28,1.082],[.307,1.025],[.354,1.025]]);
  course('Block',[[0,.282],[.046,.323],[.17,.449],[.267,.449],[.302,.421]]);
  // The seam between the wings crosses the tenon. The central recess and
  // two returned tips are cut into a single piece, not an array of slivers.
  const wing=[[.386,0],[.514,.031],[.671,.106],[.803,.198],[.861,.233],
    [1.046,.255],[1.142,.302],[1.219,.374],[1.252,.458],[1.252,.544],
    [.796,.544],[.759,.502],[.306,.502],[.278,.422]];
  const bow=wing.concat(wing.slice().reverse().map(([x,y])=>[-x,y]));
  mould('Wing',bow,[[.228,.937],[.194,1],[-.194,1],[-.228,.937]],
    ([z,s],x,y)=>[x*s,(y-.272)*s+.272,z],true);

  // The front and rear cheek plates fold towards the aisle. Those on the
  // flanks change sides just above the shoe. A separate, darker foot follows
  // the other arris. Both sit on the same taper, ending under the abacus.
  const routes={
    Face:bends([[.319,0],[.319,.65,.083],[.159,.914,.105],[.159,1.543,.192],
      [.56,2.184,.21],[.56,5.338,.146],[.439,5.706,.156],[.439,10.119,.16],
      [.568,10.544,.161],[.568,15]],3),
    Side:bends([[-.348,0],[-.348,.87,.184],[.414,1.647,.189],[.414,6.263,.187],
      [.563,6.715,.167],[.563,11.377,.19],[.405,11.848,.18],[.405,15]],4)
  };
  const armour=[
    ['Liner',band(-.258,.258,-.042,.087,.026),c.ink,m.ebony],
    ['Jamb',band(-.243,.243,.069,.154,.027),0x46656b,m.polychrome],
    ['Jade',[[-.208,.133],[.204,.133],[.214,.151],[.214,.174],[.202,.19],
      [.18,.202],[-.133,.202],[-.152,.192],[-.171,.192],[-.184,.2],[-.207,.182]],0xbac0b9,m.stoneWhite],
    ['Vein',band(-.165,-.155,.187,.196,.002),0xa48b60,m.inlay]
  ];
  for(const [face,route] of Object.entries(routes)){
    for(const hand of sides){
      for(const [part,section] of armour){
        mould(face+hand+part,section,route,([centre,v],u,d)=>{
          const f=v/15;
          return [centre*hand+u,f,radius-f*taper+d];
        });
      }
    }
  }
  const arris=bends([[.704,0],[.704,1.86,.24],[.621,2.351,.18],
    [.621,9.547,.236],[.703,10.049,.229],[.703,15]],3);
  const edging=[
    ['Back',band(-.117,.117,-.055,.084,.023),c.ink,m.ebony],
    ['Stop',band(-.104,.104,.062,.141,.029),0x445d67,m.polychrome],
    ['Reed',band(-.055,.052,.129,.154,.01),0x637b80,m.celadon]
  ];
  for(const hand of sides)for(const [part,section] of edging){
    mould('Edge'+hand+part,section,arris,([centre,v],u,d)=>{
      const f=v/15;
      return [u-centre*hand,f,radius-f*taper+d];
    });
  }

  // A pair of continuous architraves, separated by a recessed lacquered
  // tongue. The section doubles back down the posts on both sides
  // of the aisle. Both ends are buried in the timber of the shaft.
  const half=[[-p.half,-5.985],[-10.842,-4.747,.837],[-10.842,-1.466,1.103],
    [-8.305,-1.466,.827],[-7.045,0,.30]];
  const beam=bends(half.concat(half.slice().reverse().map(([x,y,r])=>[-x,y,r])),5);
  const stack=[
    ['Bearer',[[-.535,-.825],[-.072,-.825],[-.017,-.77],[-.017,-.484],[0,-.444],
      [0,.444],[-.017,.484],[-.017,.77],[-.072,.825],[-.535,.825],[-.59,.77],[-.59,-.77]],0x354c56,m.polychrome],
    ['Tongue',band(-.996,-.56,-.713,.713,.04),c.oxide,m.lacquer],
    ['Tie',band(-1.449,-.91,-.862,.862,.046),0x304550,m.polychrome]
  ];
  const fillets=[
    ['Sole',band(-.073,0,.567,.749,.018),0x738a89,m.celadon],
    ['Thread',band(-.049,-.009,.489,.51,.004),c.brass,m.inlay],
    ['Bead',band(-.534,-.061,.789,.938,.045),0x5d797d,m.polychrome],
    ['Fold',[[-.476,.923],[-.103,.923],[-.103,.971],[-.117,.99],
      [-.172,1.012],[-.199,1.012],[-.22,.998],[-.415,.998],[-.476,.952]],0x819597,m.stoneWhite],
    ['FootWire',band(-.193,-.17,1.001,1.019,.005),c.ochre,m.burnished],
    ['Inside',band(-.758,-.736,.687,.728,.006),c.brass,m.inlay],
    ['Rebate',band(-1.41,-.948,.84,.991,.043),0x456367,m.polychrome],
    ['StopWire',band(-1.029,-.991,.959,1.008,.009),c.ochre,m.inlay],
    ['Lip',band(-1.338,-1.093,.972,1.041,.026),0x688081,m.celadon]
  ];
  for(const [name,section] of [...stack,...fillets]){
    mould(name,section,beam,([x,y,u,v],s,d)=>[x+u*s,y+v*s,d]);
  }

  // Copper fittings are struck from the face. The heel tongues overlap
  // the shoe and bed into the white stone before the first change of line.
  function fitting(name,outline,depth,inset){
    mould(name,outline,[[depth,inset],[depth*.54,1],[-.006,1]],
      ([z,s],x,y)=>[x*s,y*s,z],true);
  }
  function roundHead(name,depth,inset){
    fitting(name,Array.from({length:10},(_,i)=>[Math.cos(i*PI/5),Math.sin(i*PI/5)]),depth,inset);
  }
  roundHead('Washer',.009,.879);
  roundHead('Stud',.007,.596);
  fitting('TonguePlate',[[-.191,-.061],[.191,-.061],[.191,-.016],[.155,.015],
    [.075,.032],[.038,.063],[0,.109],[-.038,.063],[-.075,.032],[-.155,.015],
    [-.191,-.016]],.012,.929);
  fitting('Toe',[[0,-.041],[.064,.002],[.032,.023],[0,.072],[-.032,.023],[-.064,.002]],.008,.806);
  fitting('StudBed',[[-.076,-.023],[-.021,-.023],[0,-.048],[.021,-.023],
    [.076,-.023],[.076,.023],[.021,.023],[0,.048],[-.021,.023],[-.076,.023]],.011,.86);
  fitting('Scarf',[[-.12,-.169],[.12,-.169],[.12,-.118],[.082,-.081],[.06,0],
    [.082,.081],[.12,.118],[.12,.169],[-.12,.169],[-.12,.118],[-.082,.081],
    [-.06,0],[-.082,-.081],[-.12,-.118]],.042,.889);
  fitting('ScarfPin',[[0,-.124],[.043,0],[0,.124],[-.043,0]],.017,.671);
  fitting('Lozenge',[[0,-.207],[.118,-.103],[.254,-.061],[.351,0],[.254,.061],
    [.118,.103],[0,.207],[-.118,.103],[-.254,.061],[-.351,0]],.049,.859);
  fitting('Jewel',[[0,-.086],[.112,-.022],[.112,.022],[0,.086],[-.112,.022],
    [-.112,-.022]],.018,.692);
  fitting('SeatStrap',[[-.17,-.027],[-.092,-.069],[.092,-.069],[.17,-.027],
    [.17,.027],[.092,.069],[-.092,.069],[-.17,.027]],.021,.813);
  fitting('TenonEnd',[[-.139,-.047],[.139,-.047],[.082,.065],[-.082,.065]],.026,.86);

  // The small engraved sprays sit just proud of the shoe. No projected
  // decals. The centre of each leaf is buried in the metal of the ferrule.
  const chase=courtCasting(work,key('Engraving'));
  chase.pair([[.052,-.004,0,.004,.002],[.13,.013,0,.006,.003],[.206,.026,0,.007,.004],
    [.267,.022,0,.005,.004],[.291,-.003,0,.005,.003],[.268,-.026,0,.005,.003],
    [.236,-.028,0,.004,.003],[.213,-.014,0,.002,.001]],0xd0a466,m.burnished,[],2);
  chase.pair([[.108,.008,0,.003,.002],[.177,-.006,0,.009,.004],
    [.261,.012,0,.005,.003],[.398,.029,0,.002,.001]],0x855736,m.bronze,[],2);

  const scroll=courtCasting(work,key('Sprig'));
  scroll.pair([[.109,.008,0,.011,.007],[.272,.062,0,.017,.01],
    [.396,.085,0,.022,.012],[.517,.076,0,.014,.011],[.575,.027,0,.01,.009],
    [.564,-.034,0,.01,.009],[.501,-.079,0,.01,.008],[.421,-.065,0,.009,.006],
    [.389,-.025,0,.006,.005],[.412,.001,0,.003,.002]],c.ochre,m.inlay,[],2);
  scroll.pair([[.283,.039,0,.009,.004],[.456,-.002,0,.022,.009],
    [.657,.044,0,.026,.008],[.949,.083,0,.003,.002]],0x739286,m.celadon,[],3);

  function post(x,z,h,top,side,porch){
    const len=h+seat-heel;
    function set(name,color,kind,y=0,w=1,height=1,d=w){
      put(key(name),x,y,z,w,height,d,color,kind);
    }
    set('Stone',0x7d7e78,m.ashlar);
    set('Skirt',c.bronze,m.bronze);
    set('Shoe',0x966737,m.burnished);
    for(const y of [.166,.263])set('Fascia',c.ochre,m.gilt,y);
    set('Sill',c.umber,m.sandal);
    set('Core',porch?c.oxide:c.red,m.lacquer,heel,1,len);
    set('Abacus',c.teak,m.oak,h+seat-.084);
    put('plate',x,top-.091,z,2.104,.182,2.061,c.oxide,m.lacquer);
    put('plate',x,top-.184,z,2.059,.063,2.028,c.brass,m.bronze);
    const neck=top-.169-h-seat;
    put('plate',x,h+seat+neck*.5,z,1.932,neck,1.916,c.red,m.lacquer);

    for(const face of sides){
      for(const flank of [false,true]){
        const yaw=flank?face*PI/2:face===1?0:PI;
        const hand=flank?face:-face*side;
        const {at,lay}=courtBay(work,x,z,yaw);
        for(const [parts,prefix] of [[armour,flank?'Side':'Face'],[edging,'Edge']]){
          for(const [name,,color,kind] of parts){
            lay(key(prefix+hand+name),0,heel,0,1,len,1,color,kind);
          }
        }
        chase.finish(...at(0,.224,1.141),yaw);
        lay(key('StudBed'),0,.224,1.139,1,1,1,c.bronze,m.bronze);
        lay(key('Stud'),0,.224,1.149,.021,.021,1,c.leaf,m.gilt);
        const offset=hand*routes[flank?'Side':'Face'][0][0];
        lay(key('TonguePlate'),offset,.386,1.135,1,1,1,c.brass,m.bronze);
        lay(key('Toe'),offset,.386,1.146,1,1,1,c.ochre,m.burnished);
        lay(key('Stud'),offset,.395,1.153,.014,.014,1,c.wire,m.gilt);
        for(const s of sides){
          lay(key('Washer'),s*.918,.224,1.139,.027,.027,1,c.brass,m.bronze);
          lay(key('Stud'),s*.918,.224,1.147,.017,.017,1,c.leaf,m.burnished);
        }
      }
    }
  }

  // The transverse bow carries a shorter arm across its saddle. Its shoes
  // bear directly on the flat outer ledge of the upper moulding.
  function bracket(x,z,h){
    put(key('Block'),x,h-.032,z,1.37,1.13,1.56,c.umber,m.sandal);
    put('plate',x,h+.231,z,1.297,.071,1.428,c.brass,m.bronze);
    for(const s of sides){
      put(key('Wing'),x,h+.278,z+s*.464,1,1,1,c.red,m.lacquer);
      put(key('Wing'),x+s*.917,h+.797,z,.849,.618,.848,c.pine,m.polychrome,PI/2);
      put('plate',x+s*.917,h+1.246,z,.482,.27,1.877,c.teak,m.sandal);
      put('plate',x+s*.917,h+1.384,z,.574,.103,1.927,c.oxide,m.lacquer);
      for(const face of sides){
        put(key('SeatStrap'),x+s*.917,h+1.239,z+face*.937,1,1,1,c.brass,m.bronze,face<0?PI:0);
        put('plate',x+s*.917,h+1.239,z+face*.961,.176,.074,.016,c.ochre,m.inlay);
      }
    }
    put('rail',x,h+.805,z,.499,.666,1.86,c.teak,m.oak);
    for(const face of sides){
      put(key('TenonEnd'),x,h+.825,z+face*.928,1,1,1,c.oxide,m.lacquer,face<0?PI:0);
    }
    put(key('Block'),x,h+1.107,z,1.141,.963,1.257,c.red,m.lacquer);
  }

  p.rows.forEach((z,i)=>{
    const porch=i>=4,h=porch?(i===4?12.43:p.entry.high):p.head;
    const top=porch?14.97:p.soffit;
    for(const side of sides){
      post(side*p.half,z,h,top,side,porch);
      bracket(side*9.671,z,h);
    }
    for(const [name,,color,kind] of stack)put(key(name),0,h,z,1,1,1,color,kind);
    const rise=top-h-seat;
    put('rail',0,top-rise/2,z,2*p.half,rise,1.528,c.oxide,m.lacquer);
    put('rail',0,h+seat+.019,z,2*p.half,.124,1.747,c.umber,m.sandal);
    put('rail',0,top-.092,z,2*p.half,.178,1.718,c.teak,m.oak);
    for(const face of sides){
      const yaw=face===1?0:PI;
      const {at,lay}=courtBay(work,0,z,yaw);
      for(const [name,,color,kind] of fillets)lay(key(name),0,h,0,1,1,1,color,kind);
      lay('rail',0,top-.182,.851,2*p.half,.041,.045,c.brass,m.bronze);
      lay('rail',0,h+seat+.128,.768,2*p.half,.086,.051,c.red,m.polychrome);
      for(const s of sides){
        lay(key('Scarf'),s*6.085,h+.747,.711,1,1,1,c.bronze,m.bronze);
        lay(key('ScarfPin'),s*6.085,h+.747,.752,1,1,1,c.ochre,m.inlay);
      }
      lay(key('Lozenge'),0,h+.743,.71,1,1,1,c.umber,m.lacquer);
      lay('plate',0,h+.743,.76,.188,.188,.027,c.ochre,m.burnished,PI/4);
      lay(key('Jewel'),0,h+.743,.772,1,1,1,c.patina,m.celadon);
      scroll.finish(...at(0,h+.756,.714),yaw);
    }
  });
}
