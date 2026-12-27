// Side bays of Taiji Hall. All distances are in metres. The side walls
// face the hall. Their local depth therefore runs in towards the nave.
function taijiAisles(work){
  const {T,geo,put,mat:m,sides,surfaceGeometry}=work;
  const p=taijiPlan,c=taijiPaint,{PI,sin,cos,hypot}=Math;
  const inner=13.12,aisle=p.aisle,wall=p.wall,ceiling=14.97;
  const key=name=>'tjPorch'+name;
  const bay=(x,z,yaw=0)=>courtBay(work,x,z,yaw);
  const clip=(a,b,q)=>[[-a+q,-b],[a-q,-b],[a,q-b],[a,b-q],
    [a-q,b],[q-a,b],[-a,b-q],[-a,q-b]];

  // Section seen from the starting end. A new pair of vertices for each
  // arris preserves its bevel. Only the veins of the posts soften along Y.
  function member(name,polygon,rings,point,smooth=false){
    const xyz=[],uv=[],idx=[],rows=rings.map(r=>polygon.map(([u,v])=>point(r,u,v)));
    const n=polygon.length,last=rows.length-1;
    const faces=T.ShapeUtils.triangulateShape(polygon.map(q=>new T.Vector2(...q)),[]);
    const length=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      function edge(row,v){
        const a=row[i],b=row[j],k=xyz.length/3;
        xyz.push(...a,...b);
        uv.push(0,v,length(a,b),v);
        return k;
      }
      let v=0,start=edge(rows[0],v);
      for(let k=1;k<=last;k++){
        if(k>1&&!smooth)start=edge(rows[k-1],v);
        v+=length(rows[k][i],rows[k-1][i]);
        const end=edge(rows[k],v);
        idx.push(start,end,end+1,start,end+1,start+1);
        start=end;
      }
    }
    for(const k of [0,last]){
      const base=xyz.length/3;
      rows[k].forEach((a,i)=>{xyz.push(...a);uv.push(...polygon[i])});
      for(const [a,b,d] of faces){
        if(k)idx.push(base+d,base+b,base+a);
        else idx.push(base+a,base+b,base+d);
      }
    }
    geo[key(name)]=surfaceGeometry(xyz,uv,idx);
  }

  // Squared timber, stone and metalwork. Each course has a full underside.
  function course(name,rings,cut=.092){
    member(name,clip(1,1,cut),rings,([y,r],u,v)=>[u*r,y,v*r]);
  }
  function strike(name,outline,depth,inset=.88){
    member(name,outline,[[depth,inset],[depth*.49,1],[-.005,1]],
      ([z,s],u,v)=>[s*u,s*v,z]);
  }
  course('Pad',[[0,.937],[.018,.958],[.094,.958],[.113,.926],[.126,.905]]);
  course('Seat',[[.114,.918],[.123,.932],[.139,.932],[.153,.903]]);
  course('Shoe',[[.142,.907],[.157,.931],[.189,.931],[.202,.924],
    [.306,.924],[.323,.936],[.339,.936],[.355,.9],[.362,.859]]);
  course('Toe',[[0,.924],[.006,.937],[.016,.937],[.022,.924]]);
  course('Plinth',[[.34,.864],[.363,.877],[.378,.867],[.401,.823]]);
  course('Pillar',[[0,.762],[1,.68]],.074);
  course('Neck',[[0,.729],[.03,.797],[.102,.797],[.127,.762],[.168,.762]]);
  course('Capital',[[0,.734],[.073,.765],[.226,.908],[.266,.928],
    [.324,.928],[.355,.883],[.39,.883]]);
  course('CapFillet',[[0,.918],[.016,.946],[.032,.946],[.044,.918]]);
  course('Cushion',[[0,.436],[.102,.481],[.213,.62],[.298,.62],[.331,.572]]);
  const heel=.356,head=11.24;
  const path=[[.423,0],[.423,.72],[.411,.812],[.374,.891],[-.114,1.642],
    [-.152,1.719],[-.162,1.81],[-.162,4.769],[-.156,4.862],[-.127,4.964],
    [.127,5.576],[.155,5.658],[.162,5.757],[.162,9.628],[.17,9.713],
    [.198,9.804],[.323,10.148],[.342,10.244],[.342,head-heel]];
  const back=[[.533,0],[.533,2.214],[.528,2.299],[.441,2.78],[.433,2.886],
    [.433,8.205],[.441,8.32],[.548,8.863],[.557,8.977],[.557,head-heel]];
  const trim=[
    ['Groove',path,.184,.042,.019,.016,c.ink,m.ebony],
    ['Fold',path,.166,.043,.083,.016,0x405e65,m.polychrome],
    ['Glaze',path,.134,.027,.128,.012,0xa0aeab,m.stoneWhite],
    ['Rib',path,.011,.007,.155,.003,c.brass,m.inlay],
    ['Return',back,.071,.053,.025,.014,c.pine,m.polychrome],
    ['Edge',back,.034,.018,.079,.007,0x688080,m.celadon]
  ];
  for(const hand of sides)for(const [name,route,w,d,depth,cut] of trim){
    // A flat shadow bed, a triangular arris and a polished front face.
    const section=name==='Rib'?[[0,-d],[w,0],[0,d],[-w,0]]:
      name==='Groove'?[[-w,-d],[w,-d],[w,d],[-w,d]]:
      name==='Glaze'?clip(w,d,cut):[[-w,-d],[w,-d],[w,d-cut],[w-cut,d],[cut-w,d],[-w,d-cut]];
    member(name+hand,section,route,([centre,y],u,v)=>{
      const x=(route===back?-.98:1)*centre+(name==='Rib'?.094:0);
      return [x*hand+u,y,.762-.082*y/(head-heel)+depth+v];
    },true);
  }
  strike('Tab',[[-.154,-.04],[.154,-.04],[.154,.017],[.099,.02],[.052,.052],
    [0,.121],[-.052,.052],[-.099,.02],[-.154,.017]],.013,.92);
  strike('Fleur',[[0,-.055],[.056,-.004],[.041,.014],[.014,.033],
    [0,.074],[-.014,.033],[-.041,.014],[-.056,-.004]],.011);
  strike('Rosette',[[0,-1],[.287,-.584],[.736,-.621],[.591,-.216],[1,0],
    [.591,.216],[.736,.621],[.287,.584],[0,1],[-.287,.584],[-.736,.621],
    [-.591,.216],[-1,0],[-.591,-.216],[-.736,-.621],[-.287,-.584]],.011);
  const hex=Array.from({length:6},(_,i)=>[cos(i*PI/3),sin(i*PI/3)]);
  member('Rivet',hex,[[.009,.62],[-.003,1]],([z,r],u,v)=>[u*r,v*r,z]);
  strike('Buckle',[[0,-.176],[.069,-.051],[.131,0],[.069,.051],[0,.176],
    [-.069,.051],[-.131,0],[-.069,-.051]],.025);
  strike('Ferrule',clip(.217,.058,.027),.018);

  function post(side,z,outside){
    // Rebate the exterior half of the shoe into the masonry return.
    // The jamb line remains at the surveyed wall, the last arris at 29.20.
    const sx=outside?.578:1,sz=outside?.778:1;
    const x=side*(outside?wall-.2:aisle);
    const set=(name,y,color,kind,h=1)=>put(key(name),x,y,z,sx,h,sz,color,kind);
    set('Pad',0,0x797c7b,m.ashlar);
    set('Seat',0,c.bronze,m.bronze);
    set('Shoe',0,0x865937,m.burnished);
    for(const y of [.17,.307])set('Toe',y,c.ochre,m.gilt);
    set('Plinth',0,c.teak,m.oak);
    set('Pillar',heel,outside?c.oxide:c.red,m.lacquer,head-heel);
    set('Neck',head-.053,c.umber,m.sandal);
    set('Capital',head+.089,c.red,m.lacquer);
    set('CapFillet',head+.361,c.brass,m.bronze);
    set('Cushion',head+.449,c.teak,m.oak);
    for(const face of sides)for(const flank of [false,true]){
      const yaw=flank?face*PI/2:face===1?0:PI;
      const {lay}=bay(x,z,yaw),hand=flank?face:-side*face;
      const w=flank?sz:sx,d=flank?sx:sz;
      for(const [name,,,,,,color,kind] of trim){
        lay(key(name+hand),0,heel,0,w,1,d,color,kind);
      }
      const foot=(name,u,y,a,color,kind,size=1)=>
        lay(key(name),u*w,y,a*d,size*w,size,d,color,kind);
      foot('Tab',.423*hand,.373,.923,c.brass,m.bronze);
      foot('Fleur',.423*hand,.388,.935,c.leaf,m.burnished);
      foot('Rosette',0,.252,.923,c.brass,m.bronze,.048);
      foot('Rivet',0,.252,.933,c.leaf,m.gilt,.018);
      for(const s of sides)foot('Rivet',s*.767,.252,.923,c.ochre,m.burnished,.021);
      foot('Ferrule',0,head+.377,.941,c.bronze,m.bronze);
      foot('Rivet',0,head+.377,.957,c.ochre,m.gilt,.033);
    }
  }


  // Mouldings measured across the grain. The top and the undercut return
  // are one plank, so the profile also reads from a grazing exterior view.
  function railProfile(name,edge){
    const outline=edge.concat(edge.slice().reverse().map(([d,y])=>[-d,y]));
    member(name,outline,[-.5,.5],(x,d,y)=>[x,y,d]);
  }
  railProfile('Cornice',[[.48,-.5],[.5,-.4],[.5,-.188],[.46,-.106],
    [.46,.086],[.493,.165],[.493,.412],[.476,.5]]);
  railProfile('Soffit',[[.44,-.5],[.474,-.389],[.474,-.186],[.5,-.083],
    [.5,.271],[.464,.372],[.464,.5]]);
  railProfile('Drip',[[.443,-.5],[.489,-.357],[.5,-.148],[.5,.136],
    [.488,.247],[.456,.293],[.456,.5]]);
  railProfile('Coping',[[.466,-.5],[.492,-.358],[.492,-.169],[.474,-.132],
    [.474,.036],[.5,.11],[.5,.303],[.473,.5]]);
  railProfile('Threshold',[[.469,-.5],[.494,-.363],[.494,.153],[.475,.19],
    [.475,.277],[.5,.304],[.5,.414],[.458,.5]]);
  railProfile('Sill',[[.384,-.5],[.425,-.257],[.464,-.177],[.49,-.072],
    [.5,.048],[.5,.334],[.483,.5]]);
  railProfile('Transom',[[.48,-.5],[.5,-.429],[.5,-.18],[.47,-.142],
    [.468,-.068],[.495,.129],[.495,.39],[.474,.5]]);
  railProfile('Architrave',[[.459,-.5],[.491,-.418],[.491,-.243],[.466,-.185],
    [.466,.173],[.5,.256],[.5,.431],[.482,.5]]);
  railProfile('Plate',[[.434,-.5],[.476,-.315],[.476,-.199],[.498,-.103],
    [.498,.155],[.482,.217],[.482,.5]]);
  railProfile('Spindle',[[.467,-.5],[.495,-.414],[.495,-.177],[.468,-.142],
    [.468,.286],[.5,.358],[.5,.5]]);

  // The down-turned end of each arm is visible in the shadow of the tie.
  // Make both handed forms from the same sawn outline. The narrow edging
  // sits in a second rebate just proud of the face of the dark timber.
  const arm=[
    [0,0],[.5,0],[.53,.152],[.606,.314],[.72,.427],[.853,.484],
    [1.046,.492],[1.144,.512],[1.236,.564],[1.321,.658],[1.382,.767],
    [1.462,.831],[1.552,.861],[1.835,.879],[1.966,.916],[2.109,1.006],
    [2.208,1.138],[2.236,1.284],[0,1.284]
  ];
  const moulding=arm.slice(1,-2).map(([x,y])=>[x-.038,y+.052]);
  const rim=moulding.concat(moulding.slice().reverse().map(([x,y])=>[x-.064,y+.046]));
  for(const s of sides){
    const orient=pts=>s===1?pts:pts.map(([x,y])=>[-x,y]).reverse();
    member('Arm'+s,orient(arm),[[.303,.966],[.265,1],[-.265,1],[-.303,.966]],
      ([z,k],x,y)=>[k*x,.65+(y-.65)*k,z]);
    member('Crest'+s,orient(rim),[[.326,.72],[.317,1],[.289,1]],
      ([z,k],x,y)=>[x-.016*s*(1-k),y+.015*(1-k),z]);
  }
  strike('Tenon',[[0,-.074],[.252,-.074],[.252,.011],[.17,.064],
    [-.17,.064],[-.252,.011],[-.252,-.074]],.048,.932);
  strike('Link',[[-.122,-.212],[.122,-.212],[.122,-.149],[.077,-.077],
    [.077,.077],[.122,.149],[.122,.212],[-.122,.212],[-.122,.149],
    [-.077,.077],[-.077,-.077],[-.122,-.149]],.034);
  const tieCentre=(inner+wall-.238)/2,tieWidth=2*(tieCentre-inner);
  function tie(side,z){
    const x=side*tieCentre;
    put('rail',x,14.25,z,tieWidth,1.398,1.034,c.umber,m.oak);
    put('rail',x,13.153,z,tieWidth,.876,1.178,c.pine,m.polychrome);
    put(key('Soffit'),x,12.773,z,tieWidth,.192,1.236,0x537073,m.polychrome);
    put(key('Cornice'),x,14.78,z,tieWidth,.292,1.283,c.oxide,m.lacquer);
    for(const face of sides){
      const yaw=face===1?0:PI,{lay}=bay(x,z,yaw);
      lay('rail',0,13.591,.576,tieWidth,.163,.123,0x71908f,m.celadon);
      lay('rail',0,13.451,.591,tieWidth,.029,.037,c.ochre,m.burnished);
      lay('rail',0,14.027,.511,tieWidth,.49,.111,c.oxide,m.lacquer);
      lay('rail',0,14.381,.513,tieWidth,.046,.048,c.brass,m.bronze);
      for(const u of [15.581,20.194,25.279]){
        const v=side*face*(u-tieCentre);
        lay(key('Link'),v,14.027,.564,1,1,1,c.bronze,m.bronze);
        lay(key('Buckle'),v,14.027,.591,.646,.627,.76,c.ochre,m.burnished);
      }
    }
    // A seat projects from the posts. At the nave wall the timber is
    // tenoned into the existing column, without a second supporting post.
    for(const [u,dirs] of [[inner,[1]],[aisle,sides],[wall-.238,[-1]]]){
      const a=side*u;
      for(const dir of dirs){
        const hand=side*dir;
        put(key('Arm'+hand),a,11.459,z,1,1,1,c.teak,m.sandal);
        for(const face of sides){
          const {lay}=bay(a,z,face===1?0:PI);
          lay(key('Crest'+(hand*face)),0,11.459,0,1,1,1,c.brass,m.bronze);
        }
      }
      if(u!==inner){
        const span=u===aisle?1.692:1.021;
        put('plate',a,12.568,z,span,.308,1.546,c.red,m.lacquer);
        put('plate',a,12.706,z,span+.052,.066,1.634,c.umber,m.oak);
        for(const face of sides){
          const {lay}=bay(a,z,face===1?0:PI);
          lay(key('Tenon'),0,12.565,.771,1,1,1,c.oxide,m.lacquer);
          lay(key('Rivet'),0,12.565,.813,.034,.034,1,c.ochre,m.burnished);
        }
      }
    }
  }

  function longitudinal(side,index,start,end){
    const z=(start+end)/2,run=end-start,outer=side*(wall-.2);
    for(const [x,w] of [[side*aisle,.937],[outer,.646]]){
      put('box',x,13.698,z,w,1.971,run,c.umber,m.sandal);
      put('box',x,12.358,z,w+.077,.765,run,c.oxide,m.lacquer);
      put('box',x,12.045,z,w+.159,.146,run,c.teak,m.oak);
      put('box',x,12.273,z,w+.101,.039,run,c.brass,m.bronze);
      for(const sign of sides){
        put('box',x+sign*w*.496,13.492,z,.039,.354,run,c.red,m.lacquer);
        put('box',x+sign*w*.509,13.211,z,.047,.061,run,c.brass,m.burnished);
      }
    }
    if(index>=4){
      // The spindle brackets from taijiSilks rise past 11.68 into this
      // continuous under-beam. Their centreline is 59 mm outside the axis.
      put(key('Spindle'),side*aisle,11.838,z,run,.316,.616,c.umber,m.sandal,PI/2);
      put('box',side*aisle,11.724,z,.673,.062,run,c.brass,m.bronze);
    }
  }

  // Open the coffers downwards. A continuous dark back closes the tiny gaps
  // between boards. Cross-battens sit on the side ledges of both bearers.
  function ceilingBay(side,a,b,start,end,lanes){
    const mid=side*(a+b)/2,span=b-a,z=(start+end)/2,len=end-start;
    put('box',mid,ceiling-.039,z,span,.078,len,c.ebony,m.oak);
    const step=span/lanes,rows=Math.round(len/3.1),cell=len/rows;
    for(let i=0;i<lanes;i++){
      const centre=a+(i+.5)*step;
      for(let j=0;j<4;j++){
        const x=side*(centre+step*(j-1.5)/4);
        const tone=[0x572a26,0x5c2c27,0x572925,0x552827][(i+j)%4];
        put('box',x,14.858,z,step/4-.013,.084,len-.011,tone,m.oak);
      }
      if(i){
        const x=side*(a+step*i);
        put('box',x,14.726,z,.227,.221,len,c.umber,m.sandal);
        put('box',x,14.617,z,.293,.059,len,0x6a2b27,m.lacquer);
      }
      for(let j=0;j<rows;j++){
        const Z=start+cell*(j+.5);
        for(const sign of sides){
          put('box',side*(centre+sign*(step/2-.151)),14.783,Z,.074,.114,cell-.15,c.red,m.lacquer);
          put('box',side*centre,14.757,Z+sign*(cell/2-.139),step-.276,.131,.079,c.red,m.lacquer);
        }
      }
    }
    for(let j=1;j<rows;j++){
      const Z=start+j*cell;
      put('rail',mid,14.703,Z,span,.242,.193,c.teak,m.sandal);
      put(key('Plate'),mid,14.574,Z,span,.07,.217,c.oxide,m.lacquer);
      for(let i=1;i<lanes;i++){
        const x=side*(a+i*step);
        put('plate',x,14.52,Z,.358,.072,.337,c.bronze,m.bronze);
        put('shield',x,14.472,Z,.225,.067,.226,c.brass,m.burnished);
      }
    }
  }

  // A pierced copper tracery, seen equally from the floor and the rafters.
  // Keep the gauge in depth constant across the three surveyed widths.
  // Only the spacing of the stems varies. No pane behind these ten lights.
  const tracery=[];
  const leads=courtCasting({...work,put:(name,x,y,z,w,h,d,tint,kind)=>
    tracery.push([name,tint,kind])},key('Lily'));
  leads.pair([[.039,-.012,0,.048,.067],[.082,1.441,0,.035,.062],
    [.28,2.964,0,.026,.055],[.833,5.218,0,.024,.054],
    [1.029,6.434,0,.028,.057],[.936,7.297,0,.030,.06],
    [.541,8.084,0,.028,.06],[.01,8.749,0,.032,.063]],
    0x644231,m.bronze,[[.114,.008,c.ochre,m.burnished]],3);
  leads.pair([[.138,-.008,-.026,.030,.054],[.324,2.257,-.026,.019,.046],
    [.811,4.117,-.026,.021,.047],[1.405,5.819,-.026,.024,.05],
    [1.794,6.171,-.026,.037,.056]],c.ink,m.iron,[],3);
  leads.pair([[.427,3.546,.033,.018,.044],[.634,5.354,.033,.018,.045],
    [1.106,7.248,.033,.022,.046],[1.452,8.158,.033,.027,.05],
    [1.792,8.497,.033,.032,.066]],0x774932,m.copper,[],3);
  leads.pair([[.009,8.717,.007,.026,.049],[.212,9.37,.007,.023,.042],
    [1.112,10.631,.007,.021,.045],[1.646,11.541,.007,.029,.047]],
    0x49332b,m.bronze,[],3);
  leads.finish();
  // A pierced pendant closes on a blue stone, below a forged shoulder.
  strike('Bud',[[0,-.331],[.091,-.154],[.17,-.017],[.131,.061],
    [.06,.171],[0,.352],[-.06,.171],[-.131,.061],[-.17,-.017],[-.091,-.154]],.041);
  strike('Mount',[[0,-.207],[.083,-.113],[.173,-.056],[.246,0],[.169,.057],
    [.082,.131],[0,.21],[-.082,.131],[-.169,.057],[-.246,0],[-.173,-.056],[-.083,-.113]],.024);
  strike('Palm',[[-.237,-.164],[.237,-.164],[.23,-.047],[.15,.016],
    [.087,.139],[.032,.284],[0,.348],[-.032,.284],[-.087,.139],[-.15,.016],[-.23,-.047]],.042);
  strike('Socket',clip(.081,.148,.037),.013);
  const cill=.46;
  function flowerLight(frame,u,width,yaw){
    const {at,lay}=frame;
    const scale=width/3.6;
    for(const [name,tint,kind] of tracery)lay(name,u,cill,0,scale,1,1,tint,kind);
    const [x,,z]=at(u,0,0);
    const pendant=cill+7.563;
    lay('pin',u,pendant+.802,0,.027,.91,.027,c.ochre,m.burnished);
    for(const s of sides){
      for(const dir of sides){
        const a=at(u,pendant+dir*.417,0),b=at(u+s*.202,pendant,0);
        work.roundBeam(a,b,.021,c.brass,m.bronze,'pin');
      }
      const reverse=bay(x,z,s>0?yaw:yaw+PI);
      reverse.lay(key('Palm'),0,cill+.142,.058,scale,1,1,c.bronze,m.bronze);
      reverse.lay(key('Fleur'),0,cill+.198,.097,1,1,1,c.leaf,m.gilt);
      reverse.lay(key('Mount'),0,cill+8.743,.054,.662,.86,1,c.brass,m.bronze);
      reverse.lay(key('Rivet'),0,cill+8.743,.074,.044,.044,1,c.leaf,m.gilt);
      reverse.lay(key('Bud'),0,pendant,.018,.697,.671,.826,c.brass,m.burnished);
      reverse.lay(key('Buckle'),0,pendant,.049,.46,.61,.536,c.patina,m.celadon);
    }
    lay('pin',u,pendant,0,.027,.837,.027,c.ochre,m.burnished);
    for(const s of sides){
      lay('plate',u,pendant+s*.419,0,.078,.099,.098,c.leaf,m.burnished,PI/4);
      lay('plate',u+s*.207,pendant,0,.071,.071,.081,c.ochre,m.burnished,PI/4);
    }
    lay('rail',u,11.152,0,width,.054,.086,c.ink,m.iron);
    lay('rail',u,11.154,.044,width,.018,.011,c.brass,m.inlay);
  }
  function windowBay(side,start,end,n){
    const yaw=-side*PI/2,width=end-start;
    const frame=bay(side*wall,(start+end)/2,yaw),{lay}=frame;
    const pitch=width/n;
    lay(key('Threshold'),0,.073,0,width,.146,.638,0x6a7375,m.ashlar);
    lay('rail',0,.235,0,width,.212,.492,c.pine,m.wallBlue);
    lay(key('Sill'),0,.367,0,width,.086,.588,c.umber,m.sandal);
    lay(key('Coping'),0,.428,0,width,.064,.544,c.brass,m.bronze);
    lay('rail',0,.391,.288,width,.021,.022,c.ochre,m.burnished);
    lay(key('Transom'),0,11.927,0,width,.176,.346,c.ink,m.ebony);
    lay(key('Drip'),0,11.86,.165,width,.053,.058,c.brass,m.bronze);
    for(let i=0;i<=n;i++){
      const u=i*pitch-width/2;
      if(i<n)flowerLight(frame,u+pitch/2,pitch,yaw);
      lay('stile',u,6.137,0,.093,11.414,.204,c.ink,m.ebony);
      lay('stile',u,6.136,.104,.047,11.355,.024,c.brass,m.bronze);
      for(const y of [.624,6.631,8.957,11.158]){
        lay(key('Socket'),u,y,.102,1,1,1,c.bronze,m.bronze);
        lay(key('Rivet'),u,y,.111,.022,.022,1,c.leaf,m.burnished);
      }
    }
  }

  // In the southern bays the fine square muntins cross in two rebates.
  // Bright glazing is confined to the return at the end of the gallery.
  function grille(frame,x,y,w,h,depth=0,glazed=false){
    const {lay}=frame;
    const nx=Math.max(3,Math.round(w/.25)),ny=Math.max(3,Math.round(h/.256));
    if(glazed)lay('box',x,y,depth-.082,w-.062,h-.062,.024,0x879eab,m.glass);
    for(const s of sides){
      lay('stile',x+s*(w/2-.04),y,depth,.08,h,.163,c.umber,m.sandal);
      lay('rail',x,y+s*(h/2-.049),depth,w-.098,.098,.167,c.teak,m.oak);
      lay('stile',x+s*(w/2-.081),y,depth+.068,.019,h-.156,.032,c.ochre,m.burnished);
    }
    for(let i=1;i<nx;i++){
      const heavy=i%4===0;
      lay('box',x+w*(i/nx-.5),y,depth+.015,heavy?.049:.029,h-.141,.068,
        heavy?c.teak:c.umber,m.sandal);
    }
    for(let i=1;i<ny;i++){
      const heavy=i%6===0;
      lay('box',x,y+h*(i/ny-.5),depth-.018,w-.114,heavy?.052:.029,.054,
        heavy?c.pine:c.ebony,m.oak);
    }
  }

  strike('Hinge',[[0,-.078],[.318,-.078],[.392,-.051],[.483,-.043],
    [.575,0],[.483,.043],[.392,.051],[.318,.078],[0,.078]],.022,.854);
  strike('Escutcheon',[[0,-.339],[.065,-.208],[.154,-.118],[.154,.118],
    [.065,.208],[0,.339],[-.065,.208],[-.154,.118],[-.154,-.118],[-.065,-.208]],.026,.938);
  strike('Petal',[[0,-.168],[.139,-.043],[.202,0],[.139,.043],
    [0,.168],[-.139,.043],[-.202,0],[-.139,-.043]],.026);
  strike('Boss',clip(.128,.128,.045),.043);
  strike('Clasp',[[0,-.086],[.07,-.018],[.07,.018],[0,.086],
    [-.07,.018],[-.07,-.018]],.019);
  course('Pintle',[[0,.079],[.018,.091],[.061,.091],[.085,.057],[.094,.039]],.439);
  strike('LatchBed',[[0,-.074],[.064,-.048],[.124,-.026],[.174,0],
    [.124,.026],[.064,.048],[0,.074],[-.064,.048],[-.124,.026],
    [-.174,0],[-.124,-.026],[-.064,-.048]],.014);
  strike('Strike',clip(.054,.092,.032),.018);
  function leaf(frame,yaw,s){
    const turn=1.079,span=1.262,hinge=2.697;
    const [x,,z]=frame.at(s*(hinge-.5*span*cos(turn)),0,.175+.5*span*sin(turn));
    const {lay}=bay(x,z,yaw+s*turn);
    lay('stile',0,3.825,0,span,7.535,.158,c.oxide,m.lacquer);
    for(const sign of sides){
      lay('stile',sign*.54,3.827,0,.175,7.565,.244,c.red,m.lacquer);
      lay('stile',sign*.439,3.824,.084,.029,7.242,.036,c.ochre,m.burnished);
    }
    for(const y of [.205,1.899,5.595,7.454]){
      lay('rail',0,y,0,span-.076,.205,.251,c.teak,m.oak);
      for(const sign of sides)lay('rail',0,y+sign*.076,.123,span-.129,.021,.022,c.brass,m.inlay);
    }
    for(const y of [.702,3.627,6.937]){
      frame.lay(key('Pintle'),s*hinge,y+.216,.175,1,1,1,c.ochre,m.burnished);
      frame.lay(key('Pintle'),s*hinge,y-.216,.175,1,1,1,c.ochre,m.burnished,PI);
      frame.lay(key('Strike'),s*2.821,y,.271,1,1,1,c.bronze,m.bronze);
      frame.lay('pole',s*hinge,y,.175,.146,.452,.146,c.brass,m.bronze);
      for(const sign of sides)frame.lay('pole',s*hinge,y+sign*.168,.175,.165,.049,.165,c.ochre,m.burnished);
      lay(key('Hinge'),s*.598,y,.112,1,1,1,c.bronze,m.bronze,s>0?PI:0);
      for(const u of [.201,.491])lay(key('Rivet'),s*u,y,.131,.026,.026,1,c.leaf,m.gilt);
    }
    lay(key('LatchBed'),-s*.328,1.206,.096,1,1,1,c.ochre,m.burnished);
    lay(key('Escutcheon'),-s*.328,1.395,.078,1,1,1,c.brass,m.bronze);
    lay(key('Rosette'),-s*.328,1.464,.101,.119,.119,1,c.ochre,m.burnished);
    lay('bead',-s*.328,1.465,.143,.117,.127,.123,c.brass,m.burnished);
    lay('ring',-s*.328,1.342,.169,.252,.252,.794,c.ochre,m.burnished);
  }

  function sideDoor(side){
    const z=(p.rows[3]+p.rows[4])/2,yaw=-side*PI/2;
    const frame=bay(side*wall,z,yaw),{lay}=frame;
    const half=(p.rows[4]-p.rows[3])/2-.517;
    for(const s of sides){
      const x=s*(half+2.884)/2,w=half-2.884;
      lay('box',x,.574,0,w,1.148,.459,c.pine,m.wallBlue);
      lay(key('Threshold'),x,.126,0,w,.252,.594,c.stone,m.ashlar);
      lay(key('Sill'),x,1.133,0,w,.164,.566,c.teak,m.sandal);
      grille(frame,x,4.412,w,6.471);
      lay('stile',s*2.836,3.82,0,.285,7.64,.555,c.red,m.lacquer);
      lay('stile',s*2.746,3.932,.279,.062,7.365,.037,c.brass,m.bronze);
      lay('plate',s*2.851,.191,0,.361,.382,.638,c.bronze,m.bronze);
      lay(key('Boss'),s*2.854,.205,.313,.747,.747,.54,c.brass,m.burnished);
      leaf(frame,yaw,s);
    }
    lay(key('Architrave'),0,7.842,0,half*2,.462,.582,c.oxide,m.lacquer);
    lay(key('Drip'),0,7.66,0,half*2,.11,.658,c.brass,m.bronze);
    lay('rail',0,8.122,0,half*2,.147,.613,c.teak,m.sandal);
    lay('box',0,9.483,0,half*2,2.669,.361,0x8e8782,m.plaster);
    lay('rail',0,10.802,0,half*2,.199,.506,c.red,m.lacquer);
    for(let i=-2;i<=2;i++){
      const x=half*2*i/5;
      grille(frame,x,11.413,half*2/5,1.06);
      if(i)lay('stile',x,9.501,0,.194,2.672,.451,c.red,m.lacquer);
    }
    lay(key('Mount'),0,9.502,.177,2,2,2,c.brass,m.bronze);
    lay(key('Petal'),0,9.502,.222,1,1,1,c.umber,m.lacquer);
    lay(key('Clasp'),0,9.502,.244,1,1,1,c.ochre,m.burnished);
  }
  function returnWall(side){
    const z=(p.rows[4]+p.rows[5])/2,yaw=-side*PI/2;
    const frame=bay(side*wall,z,yaw),{lay}=frame;
    const width=p.rows[5]-p.rows[4]-1.033,step=width/5;
    lay(key('Threshold'),0,.161,0,width,.322,.627,0x767a7b,m.ashlar);
    lay(key('Sill'),0,1.521,0,width,.185,.592,c.teak,m.sandal);
    lay('rail',0,1.562,.287,width,.037,.036,c.brass,m.burnished);
    for(let i=-2;i<=2;i++){
      const x=step*i;
      lay('plate',x,.894,0,step-.021,1.188,.407,c.oxide,m.lacquer);
      lay('plate',x,.894,.204,step-.346,.86,.047,c.red,m.oak);
      lay(key('Mount'),x,.894,.221,.801,.801,1,c.brass,m.bronze);
      lay(key('Clasp'),x,.894,.245,1,1,1,c.leaf,m.gilt);
      grille(frame,x,4.738,step,6.304,0,true);
      if(i<2)lay('stile',x+step*.5,4.144,0,.137,7.847,.453,c.red,m.lacquer);
    }
    lay(key('Transom'),0,7.975,0,width,.222,.58,c.red,m.lacquer);
    lay('rail',0,8.088,0,width,.077,.606,c.brass,m.bronze);
    lay('box',0,9.995,0,width,3.84,.388,0xa9a29b,m.plaster);
    for(let i=-1;i<=1;i++)lay('stile',step*i*1.52,10.04,0,.235,3.903,.522,c.oxide,m.lacquer);
    // A separate line of screens over the inner passage. The silk and
    // spindle pass under these frames, not through the muntins.
    const inset=bay(side*aisle,z,yaw),run=p.rows[5]-p.rows[4]-1.315;
    for(let i=0;i<4;i++)grille(inset,run*((i+.5)/4-.5),10.267,run/4,2.182,.375);
    inset.lay('rail',0,9.112,.376,run,.231,.361,c.oxide,m.lacquer);
    inset.lay('rail',0,9.023,.376,run,.056,.39,c.brass,m.bronze);
    inset.lay('rail',0,11.502,.376,run,.409,.371,c.teak,m.sandal);
  }

  function south(side){
    // Leave the entire inner bay open to the terrace under the painted
    // lintel. The return beside it is solid, with plaster on both faces.
    const z=p.porch,a=aisle+.669,b=wall-.579;
    const span=b-a,x=side*(a+b)/2;
    const frame=bay(x,z);
    frame.lay('box',0,.324,0,span,.648,.692,c.stone,m.ashlar);
    frame.lay('rail',0,.682,0,span,.152,.758,c.umber,m.sandal);
    frame.lay('box',0,5.752,0,span,10.031,.453,0xb7b0a7,m.plaster);
    for(const s of [-1,0,1]){
      const u=s*(span/2-.078);
      frame.lay('stile',u,5.7,0,.191,10.244,.552,c.red,m.lacquer);
      frame.lay('plate',u,.792,0,.228,.321,.612,c.brass,m.bronze);
    }
    const opening=aisle-inner,centre=(aisle+inner)/2;
    put('rail',side*centre,10.176,z,opening,.526,.868,c.red,m.lacquer);
    put('box',side*centre,11.347,z,opening,1.839,.515,0xaaa69c,m.plaster);
    put('rail',side*centre,12.328,z,opening,.268,.709,c.oxide,m.oak);
    frame.lay('rail',0,10.825,0,span,.291,.718,c.red,m.lacquer);
    frame.lay('rail',0,11.449,0,span,1.041,.411,c.teak,m.oak);
    for(const face of sides){
      const yaw=face===1?0:PI;
      const jamb=bay(side*centre,z,yaw);
      jamb.lay('rail',0,10.012,.437,opening,.086,.051,c.brass,m.burnished);
      jamb.lay('rail',0,10.462,.364,opening,.108,.186,c.umber,m.sandal);
      jamb.lay('rail',0,12.168,.348,opening,.098,.092,c.brass,m.bronze);
      const {lay}=bay(x,z,yaw);
      for(const s of sides){
        const u=s*span/4;
        lay('plate',u,1.799,.218,span/2-.145,2.139,.084,c.oxide,m.lacquer);
        lay('plate',u,1.793,.258,span/2-.423,1.753,.041,c.red,m.oak);
        lay('rail',u,2.88,.247,span/2-.116,.193,.162,c.teak,m.sandal);
        lay(key('Petal'),u,1.803,.275,1,1,1,c.brass,m.bronze);
        lay(key('Clasp'),u,1.803,.297,1,1,1,c.ochre,m.burnished);
        lay('stile',u,11.459,.205,.168,1.022,.181,c.red,m.lacquer);
      }
      lay('rail',0,10.768,.357,span,.046,.039,c.ochre,m.burnished);
      lay('rail',0,11.881,.242,span,.103,.155,c.red,m.lacquer);
    }
  }

  for(const side of sides){
    p.rows.forEach((z,i)=>{
      const start=p.window[i];
      post(side,z,false);
      post(side,z,true);
      tie(side,z);
      longitudinal(side,i,start,z);
      ceilingBay(side,inner,aisle,start,z,3);
      ceilingBay(side,aisle,wall,start,z,2);
      if(i<4)windowBay(side,i===0?-9.04:start+.518,z-.518,i===0?1:3);
    });
    sideDoor(side);
    returnWall(side);
    south(side);
  }
}
