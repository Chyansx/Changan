// The two mechanisms sit astride the ends of the issue desk. Dimensions in
// this drawing are taken from the top of the floor and the front of the desk.
function fanwuHeads(work){
  const {T,geo,mat,put,turned,surfaceGeometry,sides}=work;
  const {PI,sin,cos,hypot,abs}=Math;
  const {top,heads,headD}=fanwuPlan.desk;
  const walnut=0x5d3e2f,heart=0x462d27,cedar=0x815536,iron=0x332f29;
  const bronze=0x705033,brass=0xb18a50,gold=0xd0aa66,green=0x45604b,coal=0x24352f;
  const copper=0x795235,cinnabar=0x86342f,oxblood=0x5a211e;
  const finish=new Map([[walnut,mat.bamboo],[heart,mat.blackwood],[cedar,mat.bamboo],
    [iron,mat.steel],[copper,mat.steel],[bronze,mat.steel],[brass,mat.gilt],[gold,mat.gilt],
    [green,mat.jadePaint],[coal,mat.steel],[cinnabar,mat.lacquer],[oxblood,mat.lacquer]]);
  // One draw for each finish of the relief work. The shared head is instanced
  // twice. Fine mouldings and the solids beneath them use the same stations.
  function casting(tag){
    const stock=new Map();
    function metal(tint){
      if(!stock.has(tint))stock.set(tint,{xyz:[],uv:[],idx:[]});
      return stock.get(tint);
    }
    function finishAt(x,place=put){
      for(const [tint,{xyz,uv,idx}] of stock){
        const name='fwBird'+tag+tint.toString(16);
        if(!geo[name])geo[name]=surfaceGeometry(xyz,uv,idx);
        place(name,x,0,0,1,1,1,tint,finish.get(tint));
      }
    }
    // The section is drawn in the side elevation, with the positive normal
    // facing the left cheek. Keep the broad cut faces flat at the bevel.
    function carve(contour,x,width,tint,bevel=.006){
      const outline=new T.Shape(contour.map(([d,y])=>new T.Vector2(d,y)));
      const block=new T.ExtrudeGeometry(outline,{depth:width-2*bevel,
        bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
      const pos=block.attributes.position,{xyz,uv,idx}=metal(tint);
      for(let i=0;i<pos.count;i++){
        const d=pos.getX(i),h=pos.getY(i);
        idx.push(xyz.length/3);
        xyz.push(x+width*.5-bevel-pos.getZ(i),h,d);
        uv.push(d,h);
      }
      block.dispose();
    }
    // Closed, counterclockwise cross sections, with separate end faces.
    function loft(rows,tint){
      const {xyz,uv,idx}=metal(tint),n=rows[0].length;
      for(let i=0;i<rows.length;i++){
        const base=xyz.length/3;
        for(let j=0;j<n;j++){
          xyz.push(...rows[i][j]);uv.push(j/n,i/(rows.length-1));
          if(i){
            const a=base+j,b=base+(j+1)%n;
            idx.push(a-n,b-n,b,a-n,b,a);
          }
        }
      }
      for(const i of [0,rows.length-1]){
        const k=xyz.length/3;
        for(const p of rows[i]){xyz.push(...p);uv.push(p[0],p[1])}
        for(let j=1;j<n-1;j++){
          if(i)idx.push(k,k+j,k+j+1);else idx.push(k,k+j+1,k+j);
        }
      }
    }
    // Sweep a chamfered fillet, mitring its corners in the drawing plane
    // before bending the entire cross section onto the surface.
    function fillet(map,points,w,h,tint){
      const section=[[1,.12],[1,.66],[.74,1],[-.74,1],[-1,.66],[-1,.12],[-.78,-.24],[.78,-.24]];
      const normals=points.slice(1).map(([u,v],i)=>{
        const a=u-points[i][0],b=v-points[i][1],len=hypot(a,b);
        return [-b/len,a/len];
      });
      const rows=points.map(([u,v],i)=>{
        const [a,b]=normals[i-1]||normals[0],[c,d]=normals[i]||normals[i-1];
        const scale=w*.5/(1+a*c+b*d);
        return section.map(([s,t])=>map(u+s*(a+c)*scale,v+s*(b+d)*scale,t*h));
      });
      loft(map.flip?rows.reverse():rows,tint);
    }
    return {carve,fillet,loft,finishAt};
  }
  const sideAt=x=>Object.assign((d,y,h)=>[x+Math.sign(x)*h,y,d],{flip:x>0});
  const onFace=depth=>(x,y,h)=>[x,y,depth(y)+h];
  const trace=(count,point)=>Array.from({length:count+1},(_,i)=>point(i/count));
  function spine(a,b,c,d,n=12){
    return trace(n,t=>a.map((v,k)=>(1-t)**3*v+3*t*(1-t)**2*b[k]+3*t*t*(1-t)*c[k]+t**3*d[k]));
  }
  // The head rests on a recurved timber. The front spline also locates the
  // feather inlay, while the rear carries a continuous bronze back strap.
  const bird=casting('Carving');
  const nape=spine([-.811,1.87],[-.818,2.27],[-.731,2.58],[-.453,2.764],20);
  const throat=spine([-.348,1.87],[-.474,2.23],[-.408,2.414],[-.205,2.461],20);
  bird.carve([...nape,[-.257,2.735],[-.169,2.609],...throat.slice().reverse().map(([d,y])=>[d-.023,y])],0,.27,walnut,.012);
  bird.carve([...throat,...throat.slice().reverse().map(([d,y])=>[d-.037,y])],0,.264,cedar,.004);
  const neckAt=(u,t,h)=>{
    const q=Math.max(0,Math.min(19.9999,t*20)),i=Math.floor(q),f=q-i;
    return [u,(1-f)*throat[i][1]+f*throat[i+1][1],
      (1-f)*throat[i][0]+f*throat[i+1][0]+.004+h];
  };
  const vertical=(x,a,b,n)=>trace(n,t=>[x,a+(b-a)*t]);
  bird.fillet(neckAt,vertical(0,.043,.97,20),.018,.009,green);
  const cheek=spine([-.596,2.724],[-.423,2.82],[-.21,2.755],[-.185,2.606],10)
    .concat(spine([-.189,2.579],[-.21,2.49],[-.451,2.387],[-.552,2.445],11),
      spine([-.568,2.458],[-.604,2.49],[-.613,2.651],[-.596,2.701],7));
  for(const side of sides){
    for(const [u,t] of [[.036,.32],[.071,.211]]){
      bird.fillet(neckAt,vertical(side*u,.053,t,7),.019,.009,green);
    }
    bird.fillet(neckAt,vertical(.117*side,.03,.93,19),.008,.006,brass);
    bird.fillet(neckAt,[[.011*side,.321],[.048*side,.321]],.015,.009,green);
    bird.fillet(neckAt,[[.023*side,.114],[.081*side,.114]],.013,.011,green);
    const rib=nape.map(([d,y])=>[d+.019,y]);
    bird.carve([...rib,...rib.slice().reverse().map(([d,y])=>[d+.044,y])],
      side*.138,.022,coal,.004);
    bird.fillet(sideAt(side*.151),rib.map(([d,y])=>[d+.017,y]),.011,.006,brass);
    bird.carve(cheek,side*.135,.046,cedar,.009);
    bird.fillet(sideAt(side*.158),cheek.slice(11,26).map(([d,y])=>[d+.011,y+.016]),.013,.008,bronze);
    const curl=trace(22,t=>{
      const a=1.22+t*PI*1.96,r=.085-.067*t;
      return [-.507+r*cos(a),2.655+r*sin(a)];
    });
    bird.fillet(sideAt(side*.158),curl,.022,.011,green);
    bird.fillet(sideAt(side*.158),spine([-.478,2.697],[-.402,2.753],
      [-.305,2.715],[-.244,2.675],10),.012,.007,brass);
  }
  // A folded crown with a returned square scroll at the back.
  const visor=[[-.794,2.791],[-.421,2.791],[-.334,2.778],[-.284,2.754],[-.202,2.686],
    [-.159,2.675],[-.159,2.706],[-.194,2.722],[-.264,2.789],[-.315,2.818],[-.395,2.839],[-.794,2.839]];
  bird.carve(visor,0,.407,green,.006);
  bird.carve([[-.816,2.825],[-.671,2.825],[-.688,2.941],[-.815,2.941]],0,.421,coal,.008);
  for(const side of sides){
    bird.fillet(sideAt(side*.203),visor.slice(0,6).map(([d,y])=>[d,y+.012]),.012,.009,gold);
    bird.fillet(sideAt(side*.21),[[-.697,2.86],[-.697,2.921],[-.796,2.921],[-.796,2.841],
      [-.724,2.841],[-.724,2.894],[-.768,2.894],[-.768,2.868]],.012,.007,brass);
  }
  // A broad rounded culmen falls to a narrow, blunt hook. The open seam
  // between the upper and lower bill remains visible from underneath.
  const section=[[1,.4],[.982,.71],[.887,.894],[.61,.979],[.18,.995],[0,1],
    [-.18,.995],[-.61,.979],[-.887,.894],[-.982,.71],[-1,.4],[-.957,.162],
    [-.819,.04],[-.54,.011],[0,0],[.54,.011],[.819,.04],[.957,.162]];
  function bill(stations,tint){
    bird.loft(stations.map(([d,lo,hi,w])=>section.map(([a,b])=>[a*w,lo+b*(hi-lo),d])),tint);
  }
  bill([[-.358,2.489,2.757,.132],[-.244,2.492,2.74,.155],[-.178,2.495,2.704,.156],
    [-.126,2.494,2.682,.15],[-.071,2.478,2.642,.141],[-.025,2.45,2.587,.127],
    [.018,2.407,2.519,.113],[.048,2.377,2.465,.099],[.063,2.366,2.413,.091],
    [.067,2.368,2.388,.082]],cinnabar);
  bill([[-.339,2.433,2.53,.125],[-.226,2.439,2.504,.139],[-.146,2.446,2.487,.135],
    [-.086,2.434,2.474,.123],[-.032,2.41,2.442,.104],[.012,2.387,2.409,.08],
    [.03,2.384,2.401,.063]],oxblood);
  turned('fwBirdBezel',[[.031,-.007],[.04,-.007],[.046,-.003],[.045,.009],
    [.04,.013],[.033,.013],[.029,.009],[.029,-.004],[.031,-.007]],24);
  geo.fwBirdBezel.normalizeNormals();
  function crown(x){
    // The winding head turns towards the books on its rear tenon.
    // Keep the bearing, upper lip and inlaid eye on that same axis.
    const {put}=turnTimber(work,x,-.702,x<0?.211:0);
    bird.finishAt(x,put);
    put('rail',x,2.886,-.817,.392,.071,.016,green,mat.jadePaint);
    put('rail',x,2.855,-.826,.399,.012,.012,brass,mat.gilt);
    put('rail',x,2.918,-.826,.399,.012,.012,bronze,mat.steel);
    put('rail',x,2.692,-.171,.416,.024,.032,brass,mat.gilt,0,0,.35);
    for(const side of sides){
      const eye=[x+.158*side,2.604,-.287];
      put('fwBirdBezel',...eye,1,1,1,brass,mat.gilt,0,-side*PI/2);
      put('orb',x+.163*side,eye[1],eye[2],.044,.067,.067,0x15332b,mat.steel);
      put('bead',x+.18*side,eye[1]+.005,-.282,.017,.024,.023,0x6c997c,mat.jadePaint);
      put('bead',x+.145*side,2.571,-.122,.015,.021,.043,0x4f231b,mat.blackwood,side*-.16,0,.34);
    }
  }
  // Cabinet doors, tenon and hinge plates at the rear, also visible from
  // behind the counter. The moving rack stands proud of the bowed breast.
  const breast=y=>-.178-.146*((y-1.442)/.497)**2;
  const breastAt=onFace(y=>breast(y)+.002);
  const arc=trace(20,t=>{const y=top+.012+t*.831;return [breast(y)-.005,y]});
  const cabinet=casting('Body');
  cabinet.carve([[-.787,1.077],...arc.map(([d,y])=>[d-.031,y]),[-.787,1.908]],0,.383,heart,.012);
  cabinet.carve([...arc,...arc.slice().reverse().map(([d,y])=>[d-.043,y])],0,.397,copper,.006);
  for(const side of sides){
    const edge=vertical(side*.181,1.086,1.902,20);
    cabinet.fillet(breastAt,edge,.012,.008,brass);
    cabinet.fillet(sideAt(side*.1985),arc.map(([d,y])=>[d-.014,y]),.012,.007,brass);
    cabinet.fillet(sideAt(side*.192),[[-.747,1.172],[-.747,1.811],[-.551,1.811],
      [-.551,1.743],[-.691,1.743],[-.691,1.618]],.019,.009,bronze);
  }
  function mount(x){
    for(const y of [1.14,1.872])for(const side of sides){
      put('bead',x+side*.155,y,breast(y)+.006,.021,.021,.017,brass,mat.gilt);
    }
    cabinet.finishAt(x);
    put('stile',x,1.921,-.829,.231,1.67,.152,heart,mat.blackwood);
    put('rail',x,2.741,-.827,.259,.045,.174,bronze,mat.steel);
    put('plate',x,1.093,headD-.046,.467,.056,.673,bronze,mat.steel);
    put('rail',x,1.912,-.314,.405,.024,.043,brass,mat.gilt);
    put('plate',x,1.908,-.517,.439,.044,.475,bronze,mat.steel);
    for(const y of [1.171,1.766,2.509]){
      put('rail',x,y,-.836,.254,.075,.153,green,mat.jadePaint);
      put('rail',x,y+.028,-.837,.261,.013,.162,brass,mat.gilt);
      put('rail',x,y-.028,-.837,.261,.013,.162,bronze,mat.steel);
    }
    // Mortise cheeks grip the back of the neck below the rolled cap.
    for(const side of sides){
      const offset=side*.068;
      put('stile',x+side*.125,2.51,-.737,.042,.095,.274,bronze,mat.steel);
      put('plate',x+side*.148,2.511,-.659,.033,.092,.113,green,mat.jadePaint);
      put('pin',x+side*.167,2.511,-.659,.041,.021,.041,gold,mat.gilt,0,PI/2);
      put('stile',x+side*.071,1.946,-.907,.023,1.541,.018,bronze,mat.steel);
      for(const y of [1.169,1.766,2.51]){
        put('bead',x+offset,y,-.921,.024,.024,.018,brass,mat.gilt);
      }
      put('plate',x+side*.151,1.494,-.805,.071,.663,.052,walnut,mat.bamboo);
      put('stile',x+side*.163,1.485,-.838,.013,.623,.023,brass,mat.gilt);
    }
  }
  const left=casting('Rack'),right=casting('Receiver');
  for(const side of sides){
    // Left mechanism. A pair of stepped cast wings wrap the case.
    const edge=trace(14,t=>{
      const y=1.289+.563*t;return [breast(y)-.045,y];
    });
    const wing=[[-.68,1.289],...edge,[-.343,1.881],[-.75,1.881],[-.75,1.836],
      [-.694,1.836],[-.694,1.712],[-.632,1.712],[-.632,1.344],[-.68,1.344]];
    left.carve(wing,side*.258,.145,coal,.006);
    left.carve(wing.map(([d,y])=>[d*.91-.051,1.584+(y-1.584)*.939]),side*.333,.034,green,.004);
    const sidePanel=sideAt(.35*side);
    left.fillet(sidePanel,[[-.653,1.317],[-.597,1.317],[-.597,1.73],
      [-.657,1.73],[-.657,1.83],[-.387,1.83],[-.387,1.695],[-.52,1.695],
      [-.52,1.765],[-.455,1.765]],.017,.009,brass);
    left.fillet(sidePanel,edge.map(([d,y])=>[d-.063,y]),.012,.009,brass);
    left.fillet((u,v,h)=>[u,v,breast(v)-.047+h],edge.map(([,y])=>[side*.312,y]),.019,.011,brass);
    // Left breast, a raised pair of interlocking square spirals.
    const key=[[.061,1.543],[.022,1.543],...vertical(.022,1.613,1.846,6),
      [.119,1.846],[.119,1.772],[.119,1.706],[.058,1.706],[.058,1.792],[.086,1.792]];
    left.fillet(breastAt,key.map(([u,v])=>[side*u,v]),.025,.017,green);
    left.fillet(breastAt,vertical(.09*side,1.112,1.471,10),.014,.011,brass);
    // Right mechanism. An arched side housing with its own sliding cover.
    const arch=trace(18,t=>[-.526+.245*cos(PI*t),1.628+.265*sin(PI*t)]);
    const shell=[[-.765,1.103],[-.282,1.103],...arch];
    right.carve(shell,.235*side,.124,walnut,.012);
    right.carve(shell.map(([d,y])=>[.928*d-.038,1.498+(y-1.498)*.948]),.302*side,.053,coal,.007);
    const hatch=trace(18,t=>[-.526+.177*cos(PI*t),1.615+.197*sin(PI*t)]);
    right.carve([[-.703,1.432],[-.349,1.432],...hatch],.334*side,.041,green,.007);
    const door=sideAt(.3545*side);
    right.fillet(door,[[-.36,1.449],...hatch.map(([d,y])=>[.92*d-.042,1.615+(y-1.615)*.93]),
      [-.69,1.449],[-.374,1.449]],.013,.008,brass);
    right.fillet(door,[[-.672,1.665],[-.475,1.665],[-.475,1.505],[-.615,1.505],
      [-.615,1.596],[-.542,1.596],[-.542,1.559]],.028,.013,bronze);
    const engraving=[[.127,1.718],[.127,1.843],[.028,1.843],[.028,1.742],[.078,1.742],[.078,1.8]];
    right.fillet(breastAt,engraving.map(([u,v])=>[u*side,v]),.019,.016,brass);
    right.fillet(breastAt,vertical(side*.136,1.271,1.651,10),.014,.009,bronze);
    right.fillet(breastAt,[[side*.136,1.645],[side*.086,1.645],
      [side*.086,1.58],[side*.036,1.58]],.014,.009,bronze);
  }
  // The rack is a sector, not a full hidden wheel through the counter.
  // Its return stays outside the fascia until it clears the top.
  const rack=(a,r)=>[-.26+r*cos(a),1.06+r*sin(a)];
  const teeth=trace(24,t=>rack(-.386+t*1.81,.351));
  const flank=[...teeth,[-.219,1.083],[.067,1.078],...trace(6,t=>rack(-.386*t,.336))];
  left.carve(flank,0,.089,iron,.003);
  const slot=arc.slice(0,10);
  left.carve([...slot.map(([d,y])=>[d+.006,y]),...slot.slice().reverse().map(([d,y])=>[d-.01,y])],
    0,.158,iron,.003);
  left.fillet(breastAt,[[-.09,1.477],[.09,1.477]],.019,.012,brass);
  for(const side of sides){
    left.fillet(sideAt(side*.0445),trace(23,t=>rack(-.369+1.764*t,.346)),.007,.005,bronze);
  }
  function gearing(x){
    left.finishAt(x);
    for(let i=0;i<9;i++){
      const a=-.339+i*.203,[d,y]=rack(a,.36);
      put('rail',x,y,d,.079,.032,.028,brass,mat.gilt,0,0,-a);
    }
    for(const side of sides){
      const hub=[x+side*.052,1.177,-.065];
      put('pole',...hub,.105,.028,.105,bronze,mat.steel,0,PI/2);
      put('pin',x+side*.069,hub[1],hub[2],.061,.027,.061,brass,mat.gilt,0,PI/2);
      put('plate',x+side*.083,1.127,-.066,.034,.111,.131,coal,mat.steel);
      put('rail',x+side*.28,1.873,-.529,.181,.033,.445,brass,mat.gilt);
    }
  }

  // The receiver is an empty scoop. Its end grain, iron lining, folded
  // lip and underside are modelled so it reads correctly from a low view.
  const scoop=spine([-.182,1.118],[.108,1.078],[.226,1.136],[.282,1.386],20);
  function shell(path,depth){
    return [...path,...path.slice().reverse().map(([d,y],i)=>{
      const t=i/(path.length-1);
      return [d-depth*cos(t*PI/2),y+depth*sin(t*PI/2)];
    })];
  }
  right.carve(shell(scoop,.049),0,.604,cedar,.007);
  const liner=scoop.map(([d,y],i)=>[d-.048*sin(PI*i/40),y+.048*cos(PI*i/40)]);
  right.carve(shell(liner,.011),0,.541,coal,.003);
  const lip=[[-.213,1.17],[-.17,1.115],...scoop.slice(2),[.194,1.385],
    [.192,1.329],[.119,1.329],[.119,1.259],[-.119,1.259],[-.119,1.307],[-.211,1.307]];
  for(const side of sides){
    right.carve(lip,.307*side,.061,green,.006);
    right.fillet(sideAt(.3375*side),[[.251,1.365],[.215,1.365],[.215,1.304],[.136,1.304],
      [.136,1.234],[.049,1.234],[.049,1.184],[.11,1.184]],.015,.011,brass);
    right.fillet(sideAt(.3375*side),scoop.slice(2).map(([d,y],i)=>[d-.014*i/18,y+.015*(18-i)/18]),
      .012,.007,brass);
    const lipFace=(x,t,h)=>{
      const q=t*20,i=Math.floor(q),f=q-i;
      return [x,(1-f)*scoop[i][1]+f*scoop[i+1][1],(1-f)*scoop[i][0]+f*scoop[i+1][0]+.007+h];
    };
    const mark=[[.174,.731],[.174,.898],[.021,.898],[.021,.826],[.021,.759],[.096,.759],[.096,.833]];
    right.fillet(lipFace,mark.map(([u,t])=>[side*u,t]),.028,.013,green);
  }
  function receiver(x){
    right.finishAt(x);
    put('rail',x,1.392,.257,.708,.031,.079,brass,mat.gilt,0,0,-.157);
    put('rail',x,1.088,-.073,.468,.046,.329,bronze,mat.steel);
    put('rail',x,1.506,-.145,.37,.041,.109,bronze,mat.steel);
    put('rail',x,1.513,-.088,.381,.029,.038,brass,mat.gilt);
    for(const side of sides){
      put('pole',x+.309*side,1.214,-.133,.114,.088,.114,bronze,mat.steel,0,PI/2);
      put('pin',x+.358*side,1.214,-.133,.066,.034,.066,gold,mat.gilt,0,PI/2);
      put('plate',x+.203*side,1.516,-.215,.059,.093,.243,green,mat.jadePaint,0,0,.075);
      put('pin',x+.229*side,1.514,-.255,.058,.036,.058,brass,mat.gilt,0,PI/2);
    }
  }
  for(const side of sides){
    const x=heads*side;
    mount(x);
    crown(x);
    if(side<0)gearing(x);else receiver(x);
  }
}
