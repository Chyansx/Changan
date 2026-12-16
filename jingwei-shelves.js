// The front of each case faces +Z. All stations are relative to the
// platform, including the loose bundles on the floor.
function jingweiShelves(work){
  const {T,geo,mat,put,sides,surfaceGeometry}=work;
  const {sideLevel,shelves}=jingweiPlan;
  const {PI,sin,cos}=Math;
  const ebony=0x30292b,walnut=0x543a32,edge=0x694939,ink=0x28232a;
  const brass=0xb18a54,bronze=0x85623e,wire=0xd6b87b;
  const cloth=[0x495057,0x714338,0x49453d,0x44404a,0x6a5942];
  const straw=[0x997744,0xaa8954,0x8e7047,0xb3905d,0x917349];
  const paper=[0xd5bd90,0xcbbb99,0xc3a777,0xdec89e];

  // Both the solid cheek and its raised field tilt back slightly. The
  // front of the latter is also the bedding plane for the brass fillets.
  const rake=.037;
  function cheek(name,inner,outer,foot,neck,tip,front,depth,bevel){
    const outline=new T.Shape();
    outline.moveTo(inner,foot);
    outline.lineTo(inner,neck);
    outline.bezierCurveTo(inner,neck+.49,inner+.221,tip-.179,outer-.023,tip);
    outline.quadraticCurveTo(outer,tip+.007,outer,tip-.021);
    outline.lineTo(outer,foot);
    outline.closePath();
    const board=new T.ExtrudeGeometry(outline,{depth,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:1,curveSegments:10});
    const p=board.attributes.position;
    for(let i=0;i<p.count;i++){
      p.setZ(i,p.getZ(i)+front-depth-bevel-rake*p.getY(i));
    }
    board.computeVertexNormals();
    geo[name]=board;
    // The second casting has reversed winding, so its instances can
    // share front-face culling and positive scales with the first.
    const left=geo[name+'Left']=board.clone();
    const mirror=left.attributes.position,indices=[];
    for(let i=0;i<p.count;i++)mirror.setX(i,-mirror.getX(i));
    for(let i=0;i<p.count;i+=3)indices.push(i,i+2,i+1);
    left.setIndex(indices);
    left.computeVertexNormals();
  }
  cheek('jwCaseWing',.425,1.193,.134,1.785,2.658,.074,.148,.014);
  cheek('jwCaseField',.554,1.147,.174,1.609,2.398,.097,.022,.009);

  // The branches rise out of the same stem. Sweep a low, bevelled
  // section along each path so the light catches both flanks on a walk-by.
  const xyz=[],uv=[],faces=[];
  function fillet(s,points,r,n,front){
    const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(s*x,y,0)));
    for(let i=0;i<=n;i++){
      const t=i/n,c=curve.getPoint(t),d=curve.getTangent(t);
      const width=r*(.43+.57*Math.min(1,t*9,(1-t)*9));
      const first=xyz.length/3;
      for(const [a,b] of [[-1,-.27],[-.56,.55],[.56,.55],[1,-.27]]){
        const y=c.y-d.x*a*width;
        xyz.push(c.x+d.y*a*width,y,front-rake*y+b*width);
        uv.push(a*.5+.5,t);
      }
      if(i)for(let k=first;k<first+3;k++)faces.push(k-4,k-3,k,k,k-3,k+1);
    }
  }
  for(const s of sides){
    fillet(s,[[.731,.2],[.731,1.164],[.754,1.81],[.858,2.044],[1.087,2.269]],.016,24,.097);
    fillet(s,[[.743,1.222],[.807,1.494],[.936,1.646],[1.09,1.757]],.012,13,.097);
    fillet(s,[[.744,1.481],[.817,1.665],[.956,1.8],[1.09,1.894]],.011,12,.097);
    fillet(s,[[1.093,1.744],[1.093,1.928],[1.093,2.267]],.01,5,.097);
    fillet(s,[[.465,.196],[.465,1.76],[.498,2.032],[.62,2.281],
      [.828,2.457],[1.169,2.609]],.009,27,.074);
  }
  geo.jwCaseInlay=surfaceGeometry(xyz,uv,faces);
  geo.jwCasePull=new T.TorusGeometry(.026,.0055,5,12);
  geo.jwCaseRoll=new T.CylinderGeometry(.5,.5,1,16);
  // One continuous paper edge curls around the spindle. The two sides
  // of its ridge sink back into the cut face at the end of the roll.
  work.patch('jwCaseWinding',19,2,(u,v)=>{
    const a=3.38*PI*u,r=.158+.214*u+(v-.5)*.032;
    return [cos(a)*r,sin(a)*r,.0013-.0038*Math.abs(v-.5),u,v];
  },false);

  // Clip the corners of the pasteboards in plan. Use a single pattern
  // throughout and vary its actual dimensions from volume to volume.
  const cover=new T.Shape();
  const corners=[[-.5,-.474],[-.468,-.5],[.468,-.5],[.5,-.474],
    [.5,.474],[.468,.5],[-.468,.5],[-.5,.474]];
  cover.moveTo(...corners[0]);
  for(const p of corners.slice(1))cover.lineTo(...p);
  cover.closePath();
  const binding=geo.jwCaseCover=new T.ExtrudeGeometry(cover,{depth:1,bevelEnabled:false});
  binding.translate(0,0,-.5);
  binding.rotateX(-PI/2);

  shelves.forEach(([cx,cz],id)=>{
    function place(shape,x,y,z,w,h,d,c,k=mat.lacquer,yaw=0,roll=0,pitch=0){
      put(shape,cx+x,sideLevel+y,cz+z,w,h,d,c,k,yaw,roll,pitch);
    }
    const block=(...args)=>place('box',...args);
    const rail=(...args)=>place('rail',...args);
    const post=(...args)=>place('stile',...args);

    place('jwCaseInlay',0,0,0,1,1,1,wire,mat.gilt);
    for(const s of sides){
      const suffix=s<0?'Left':'';
      place('jwCaseWing'+suffix,0,0,0,1,1,1,0x524949);
      place('jwCaseField'+suffix,0,0,0,1,1,1,0x393336);
      // A shoe beneath each return takes the full depth of the side.
      rail(1.126*s,.042,-.303,.265,.084,.886,ebony);
      block(1.126*s,.092,-.303,.246,.016,.855,bronze,mat.gilt);
      post(1.126*s,.146,-.303,.232,.092,.818,walnut);
      post(1.146*s,1.398,-.399,.146,2.461,.583,ebony);
      post(1.177*s,1.401,-.652,.131,2.512,.128,walnut);
      post(1.218*s,1.358,-.362,.033,2.31,.351,0x453636);
      post(1.238*s,1.367,-.515,.008,2.253,.016,bronze,mat.gilt);
      rail(1.152*s,2.633,-.394,.172,.051,.656,0x473b37);
      block(1.151*s,2.66,-.394,.159,.01,.632,brass,mat.gilt);
      for(const y of [.264,2.461]){
        block(1.178*s,y,-.652,.139,.043,.137,bronze,mat.gilt);
      }
    }

    // The central drawer box sits on a continuous sill. Leave enough
    // clearance behind the fronts for the four sliding trays and runners.
    rail(0,.122,-.312,2.237,.104,.757,walnut);
    block(0,.378,-.653,2.162,.419,.056,ink);
    for(const s of sides){
      place('plate',s*.532,.377,-.683,1.012,.321,.028,0x44332f);
      for(const x of [.109,.957]){
        place('pin',s*x,.382,-.698,.028,.012,.028,bronze,mat.gilt,0,0,PI/2);
      }
    }
    for(const x of [-.424,0,.424])block(x,.378,-.3,.032,.426,.637,walnut);
    block(0,.38,-.306,.853,.026,.635,ebony);
    for(let i=0;i<4;i++){
      const x=(i%2-.5)*.424,y=i<2?.272:.489;
      const slide=i===(id+2)%4 ? .042+.009*(id%3) : .004*(i%3);
      const z=.032+slide;
      const sill=i<2?.174:.393,gap=y-.0865-sill;
      for(const s of sides)block(x+s*.152,sill+gap/2,-.305,.047,gap,.532,edge);
      block(x,y,z-.3,.383,.173,.563,0x49332b);
      place('plate',x,y,z,.393,.181,.045,i===id%4?edge:walnut);
      block(x,y,z+.024,.325,.125,.012,0x503934);
      place('plate',x,y+.018,z+.034,.092,.042,.011,bronze,mat.gilt);
      place('pin',x,y+.018,z+.046,.025,.028,.025,brass,mat.gilt,0,0,PI/2);
      place('jwCasePull',x,y-.008,z+.056,1,1,1,brass,mat.gilt,0,0,.103);
    }
    const levels=[.659,1.307,1.94];
    for(const y of levels){
      rail(0,y-.037,-.371,2.262,.074,.576,walnut);
      rail(0,y-.04,-.064,2.179,.081,.063,0x584239);
      block(0,y-.062,-.031,2.151,.009,.009,bronze,mat.gilt);
      rail(0,y+.014,-.678,2.303,.134,.075,ebony);
      for(const s of sides){
        rail(1.056*s,y-.111,-.379,.101,.079,.593,edge);
        block(1.115*s,y-.032,-.723,.096,.073,.023,bronze,mat.gilt);
      }
    }

    // Stagger the cut ends while keeping the two bindings aligned
    // through the stack. The 16-sided bands touch at .84549 diameters
    // per layer. Allow just under half a millimetre of cloth compression.
    function rolls(x,level,rows,d,seed){
      const base=levels[level],front=.016;
      for(const s of sides){
        rail(x+s*(rows*d*.5+.023),base+.029,-.328,.055,.058,.489,edge);
      }
      for(let j=0;j<rows;j++)for(let i=0;i<rows-j;i++){
        const a=x+(i-(rows-j-1)*.5)*d,b=base+(.5+j*.842)*d;
        const k=seed+3*i+j,f=front+.023*sin(k*2.7),l=.547+.021*cos(k*4.2);
        const shaft=(name,z,width,length,c,m)=>
          place(name,a,b,z,width,length,width,c,m,0,0,PI/2);
        shaft('jwCaseRoll',f-l*.5,d*.963,l,paper[k%4],mat.sheet);
        for(const z of [-.141,-.424]){
          shaft('jwCaseRoll',z,d,.029,cloth[k%5],mat.book);
        }
        shaft('jwCaseRoll',f+.001,d*.852,.006,0xe2cdaa,mat.folio);
        place('jwCaseWinding',a,b,f+.004,d,d,1,0xa0845d,mat.sheet);
        shaft('pin',f-l-.006,.039,.021,walnut,mat.lacquer);
        shaft('pin',f+.008,.035,.026,walnut,mat.lacquer);
        shaft('pin',f+.022,.026,.008,brass,mat.gilt);
      }
    }
    rolls(.124,0,3,.157,id);
    rolls(-.042,1,4,.132,id+4);

    // Flat volumes have separate covers, exposed page edges and a cloth
    // spine. Each rises by its own thickness, keeping uneven piles seated.
    function pile(x,y,z,w,d,n,thick,angle,seed,floor=false){
      const covers=floor?straw:cloth;
      for(let i=0;i<n;i++){
        const k=seed*13+i,h=thick*(1+.074*sin(2.4*k));
        const yaw=angle+.029*sin(k*4.29),c=cos(yaw),s=sin(yaw);
        const u=x+.009*cos(k*3.79),v=z+.011*sin(k*2.15);
        const a=w*(1+.023*cos(k*5)),b=d*(1+.029*sin(k*3));
        const cover=covers[k%5],rim=.008;
        function layer(dx,dy,dz,width,height,depth,tint,kind,shape='box'){
          place(shape,u+c*dx+s*dz,y+dy,v-s*dx+c*dz,width,height,depth,tint,kind,yaw);
        }
        layer(.004,h/2,0,a-.024,h-2*rim,b-.018,paper[k%4],mat.folio);
        for(const dy of [rim/2,h-rim/2])layer(0,dy,0,a,rim,b,cover,mat.book,'jwCaseCover');
        layer(-a/2+.009,h/2,0,.018,h-2*rim,b-.022,cover,mat.book);
        if(i===n-1){
          // Docket, stamp and the two ends of the sewn binding.
          layer(.22*a,h+.001,0,.17*a,.003,.63*b,0xdac6a0,mat.sheet);
          layer(.22*a,h+.003,-.18*b,.1*a,.003,.074*b,0x803e2c,mat.book);
          for(const j of [-1,1]){
            layer(-a*.404,h+.001,b*.32*j,.108*a,.005,.012,0xc0a37c,mat.felt);
          }
          if(floor&&seed%3!==1){
            const strap=seed%2?0x76513b:0x73684e;
            layer(-.105*a,h+.002,0,.021,.005,b+.006,strap,mat.felt);
            for(const sign of sides){
              layer(-.105*a,h*.5,sign*(b*.5+.001),.021,h,.004,strap,mat.felt);
            }
            layer(-.105*a,h+.007,.042,.033,.01,.024,strap,mat.felt);
          }
        }
        y+=h;
      }
    }

    pile(-.386,levels[0],-.387,.362,.395,4,.078,.037,id+10);
    pile(.427,levels[1],-.409,.238,.364,5,.076,-.049,id+12);
    pile(.049,levels[2],-.323,.442,.456,2+id%2,.071,-.055,id+14);
    // Cloth-covered document boxes on the top deck, one tall and one
    // shallow. The end straps and the lids wrap the sides of each box.
    for(const s of sides){
      const x=s<0?-.418:.57,y=levels[2],w=s<0 ? .424 : .465;
      const h=s<0 ? .427+.022*(id%3) : .276+.023*(id%2);
      block(x,y+h/2,-.405,w,h,.364,cloth[(id+(s<0?1:3))%5],mat.book);
      rail(x,y+h-.009,-.405,w+.022,.04,.386,0x776553,mat.book);
      for(const sign of sides){
        const u=x+sign*w*.349;
        block(u,y+h/2,-.216,.023,h,.018,ebony,mat.felt);
        block(u,y+h+.012,-.405,.023,.006,.39,ebony,mat.felt);
        block(u,y+h/2,-.594,.023,h,.018,ebony,mat.felt);
      }
      block(x,y+.51*h,-.218,w*.434,.087,.013,0xbda176,mat.sheet);
    }

    // A taller pair in front of the left cheek, a loose row across
    // the right, and one last parcel set back round the return.
    const bundles=[
      [-.259,.575,.313,.439,8,.084,.024],
      [ .112,.602,.323,.407,5,.079,-.036],
      [ .873,.551,.296,.428,5,.087,.048],
      [1.207,.522,.302,.439,6,.076,.007],
      [1.553,.489,.307,.426,5,.085,-.075],
      [1.49,-.052,.338,.398,5,.08,.114]
    ];
    bundles.forEach(([x,z,w,d,n,h,a],i)=>{
      const extra=id&&i===(id+2)%6?(id%2?1:-1):0;
      pile(x,0,z,w,d,n+extra,h,a+.014*sin(id*3+i),id*6+i,true);
    });
  });
}
