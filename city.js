// All resolutions index the same positions, UVs and normals. A group can
// switch between its screen and water-reflection ranges without rebuilding
// the geometry, changing materials or submitting another draw call.
function cityDetailRanges(T,geo){
  const ranges={};
  function add(name,options){
    const g=geo[name],indices=Array.from(g.index.array),count=indices.length;
    g.userData.surfaceCount??=count;
    ranges[name]=options.map(([limit,subset])=>{
      const start=indices.length;
      indices.push(...subset);
      return {limit,start,count:subset.length};
    });
    ranges[name].push({limit:Infinity,start:0,count});
    g.setIndex(indices);
    g.setDrawRange(0,count);
  }
  function sphere(stride,rows){
    const columns=12/stride;
    const sample=new T.SphereGeometry(.5,columns,rows.length-1);
    const indices=Array.from(sample.index.array,i=>
      rows[Math.floor(i/(columns+1))]*13+(i%(columns+1))*stride);
    sample.dispose();
    return indices;
  }
  // The largest gap between longitudes is 90, 60 or 30 degrees.
  // At the transition the silhouette shifts about half a pixel.
  const round=[[3,sphere(3,[0,3,5,7,10])],[7.3,sphere(2,[0,2,4,6,8,10])],
    [16,sphere(1,[0,2,4,5,6,8,10])]];
  for(const name of ['ball','bead'])add(name,round);
  add('dwelling',[[11,geo.dwelling.userData.distant]]);

  // Keep both ends of a UV seam and only drop intermediate columns.
  // The thin rib of a brass hoop needs far fewer sides than its outline.
  function grid(n,m,columns,rows,torus=false){
    const out=[];
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const x=Math.round(n*i/columns),X=Math.round(n*(i+1)/columns);
      const y=Math.round(m*j/rows)*(n+1),Y=Math.round(m*(j+1)/rows)*(n+1);
      if(torus)out.push(Y+x,y+x,Y+X,y+x,y+X,Y+X);
      else out.push(y+x,Y+x,Y+X,y+x,Y+X,y+X);
    }
    return out;
  }
  add('crag',[[18,grid(32,12,8,5)],[74,grid(32,12,16,8)]]);
  const rings=new Set();
  for(const [name,shape] of Object.entries(geo)){
    if(shape.type!=='TorusGeometry')continue;
    const {tubularSegments:n,radialSegments:m}=shape.parameters;
    if(m<4||n<24)continue;
    rings.add(name);
    add(name,[[12,grid(n,m,8,3,true)],[47,grid(n,m,16,4,true)],[112,grid(n,m,24,Math.min(6,m),true)]]);
  }
  add('hkFolio',[[18,grid(32,8,8,2)],[58,grid(32,8,16,4)]]);
  add('hkInkstone',[[16,grid(24,9,8,3)],[39,grid(24,9,12,9)]]);
  add('hkSeal',[[8,grid(24,6,8,2)],[22,grid(24,6,12,4)]]);
  for(const name of ['wineSeal','flaskSeal'])
    add(name,[[10,grid(32,8,8,4)],[32,grid(32,8,16,8)]]);
  for(const [name,n,m] of [['wineGauze',28,28],['winePennon',40,18],['wineTassel',48,12],
                            ['wineCurtain',36,14],['vintnerSwag',42,26],
                            ['silkBanner',36,18],['hongluStreamer',24,24]]){
    add(name,[[16,grid(n,m,10,6)],[54,grid(n,m,Math.round(n*.67),Math.round(m*.67))]]);
  }
  for(const name of ['hongluWestSilk','hongluEastSilk'])
    add(name,[[48,grid(28,40,10,14)],[112,grid(28,40,20,26)]]);
  for(const name of ['hongluWestTail','hongluEastTail'])
    add(name,[[48,grid(18,34,8,12)],[112,grid(18,34,12,23)]]);
  for(const [name,n] of [['sfMeridian',24],['sfLeft',16],['sfRight',16]])
    add(name,[[36,grid(n,5,n/2,1)],[95,grid(n,5,n,3)]]);
  function circle(sides){
    const indices=[];
    for(let i=0;i<sides;i++)indices.push(0,1+i*32/sides,1+(i+1)*32/sides);
    return indices;
  }
  add('petalDisc',[[10,circle(8)],[36,circle(16)]]);
  for(const [name,shape] of Object.entries(geo)){
    const levels=shape.userData.profiles;
    if(!levels)continue;
    add(name,levels);
    delete shape.userData.profiles;
  }
  for(const name of ['willow','broadleaf'])add(name,[[69,geo[name].userData.distant]]);

  const {steps,rows}=geo.roof.userData;
  function eaves(cols,levels){
    const index=[];
    for(let f=0;f<4;f++){
      const at=(i,j)=>(f*(rows+1)+levels[j])*(steps+1)+cols[i];
      for(let j=1;j<levels.length;j++)for(let i=1;i<cols.length;i++){
        const a=at(i-1,j-1),b=at(i-1,j),c=at(i,j),d=at(i,j-1);
        index.push(a,b,c,a,c,d);
      }
    }
    return index;
  }
  // Retain more points near the upturned ends than at the straight ridge.
  add('roof',[[8,eaves([0,2,4,10,16,18,20],[0,2,3,5])],
    [38,eaves([0,1,2,4,7,10,13,16,18,19,20],[0,1,2,3,4,5])]]);

  // Sort once, retaining the original order within a band. A box with
  // sides a,b,c covers at most ab+ac+bc square units in projection.
  // The mirror uses a larger cutoff because its image is blurred.
  function areaAt(m,j,size){
    const side=k=>Math.sqrt(m[j+k]**2+m[j+k+1]**2+m[j+k+2]**2);
    const a=side(0)*size.x,b=side(4)*size.y,c=side(8)*size.z;
    return a*b+b*c+c*a;
  }
  const unit=new T.Vector3(1,1,1),size=new T.Vector3();
  function detailBands(mesh){
    if(mesh.count<16||!['box','pole','skirt','bead','ball','filet','shaft','petalDisc','brocade','collar','socket','tileCap','finial','wineSeal','wineCup','octBase','wire','milled','lip','dockBoard','wineFlask','wineCrock','wineJar'].includes(mesh.name))return;
    const bins=new Map(),m=mesh.instanceMatrix.array;
    for(let i=0;i<mesh.count;i++){
      const band=Math.ceil(2*Math.log2(areaAt(m,16*i,unit)));
      if(!bins.has(band))bins.set(band,[]);
      bins.get(band).push(i);
    }
    const order=[],bands=[];
    for(const [key,ids] of [...bins].sort((a,b)=>b[0]-a[0])){
      order.push(...ids);
      bands.push({span:2**(key/4),count:order.length});
    }
    if(bins.size===1)return bands;
    // Matrices, colours and material IDs must stay aligned.
    for(const {array,itemSize:n} of [mesh.instanceMatrix,mesh.instanceColor,mesh.geometry.attributes.kind]){
      const copy=array.slice();
      for(let i=0;i<order.length;i++)for(let k=0;k<n;k++)array[n*i+k]=copy[n*order[i]+k];
    }
    return bands;
  }

  function setDetail(mesh,profiles){
    if(!mesh.isInstancedMesh)return;
    const choices=ranges[mesh.name],bands=detailBands(mesh);
    const turned=mesh.name==='socket'||mesh.name==='collar'||mesh.name==='finial';
    // Sculpted fittings are often far smaller than the unit cube. Measure
    // the largest instance before choosing whether to submit the batch.
    const m=mesh.instanceMatrix.array;
    if(!bands&&mesh.boundingBox&&mesh.parent.isGroup&&mesh.parent.name!=='street-detail'){
      mesh.geometry.boundingBox.getSize(size);
      let area=0;
      for(let i=0;i<m.length;i+=16)area=Math.max(area,areaAt(m,i,size));
      mesh.userData.span=Math.sqrt(area);
    }
    if(!choices&&!bands)return;
    // Only the height determines the profile error on a hipped roof.
    // For ellipsoids use the longest axis present in this whole group.
    let longest=0;
    if(choices)for(let i=0;i<m.length;i+=16){
      const length=j=>m[i+j]**2+m[i+j+1]**2+m[i+j+2]**2;
      // For tori Z scales only the tube, not the diameter of the ring.
      const z=rings.has(mesh.name)||mesh.name==='petalDisc'?0:length(8);
      longest=Math.max(longest,mesh.name==='roof'?length(4):Math.max(length(0),length(4),z));
    }
    // Sector bounds control visibility. Choose the tessellation from the
    // original whole assembly, so matching pieces change profile together.
    let profile=profiles?.get(mesh.name);
    if(profile){
      profile.bounds.union(mesh.boundingBox);
      profile.extent=Math.max(profile.extent,Math.sqrt(longest));
    }else{
      profile={bounds:profiles?mesh.boundingBox.clone():mesh.boundingBox,extent:Math.sqrt(longest)};
      profiles?.set(mesh.name,profile);
    }
    mesh.userData.detail={bands,profile,choices,turned};
    // Three might otherwise compute a permanent sphere while only the
    // first few instances are in range for the initial reflection.
    if(!mesh.boundingSphere)mesh.computeBoundingSphere();
  }
  let px,reflection,position,low,covered,threshold;
  function omit(mesh){
    if(covered?.hidden(mesh.boundingBox))return true;
    const span=mesh.userData.span;
    if(span&&px){
      const distance=mesh.boundingBox.distanceToPoint(position);
      if(distance>90&&span<distance*threshold*T.MathUtils.smoothstep(distance,90,175))return true;
    }
    const detail=mesh.userData.detail;
    if(!detail)return false;
    const {bands,profile,choices,turned}=detail;
    const geometry=mesh.geometry;
    // Shadow cameras measure scale differently from a perspective lens.
    if(px===0){
      mesh.count=mesh.instanceMatrix.count;
      if(choices){const full=choices.at(-1);geometry.setDrawRange(full.start,full.count)}
      return false;
    }
    const distance=profile.bounds.distanceToPoint(position);
    const scale=px/Math.max(distance,.01);
    if(bands){
      // Aerials can resolve the full composition even at a long
      // range. Raise the pixel threshold only below the skyline.
      const far=T.MathUtils.smoothstep(distance,78,281)*low;
      const limit=(reflection?8.1+7.3*far:1.04+2.16*far)/scale;
      let count=0;
      for(const band of bands){
        if(band.span<limit)break;
        count=band.count;
      }
      mesh.count=count;
      if(!count)return true;
    }
    if(choices){
      // The water filter covers several pixels. The same thresholds as
      // for direct sight would tessellate details that cannot resolve.
      const size=scale*profile.extent*(reflection?.16:.76)*(turned?.42:1);
      const range=choices.find(option=>size<option.limit);
      geometry.setDrawRange(range.start,range.count);
    }
    return false;
  }
  function prepare(renderer,camera,cover){
    const target=renderer.getRenderTarget();
    reflection=target&&!target.depthTexture;
    const height=reflection?target.viewport.w:camera.userData.detailHeight??renderer.domElement.height;
    px=camera.isOrthographicCamera?0:.5*height*camera.projectionMatrix.elements[5];
    position=camera.position;
    low=1-T.MathUtils.smoothstep(Math.abs(position.y),71,155);
    // Retain the same small highlights on the move, even when a slower
    // display temporarily requests a much smaller buffer.
    threshold=px===0?0:reflection?2.5/px:
      (.58+.37*low)/Math.max(px,425*camera.projectionMatrix.elements[5]);
    covered=px&&Math.abs(position.y)<55&&cover?.(camera,(reflection?15.41:3.21)/px)||null;
    return omit;
  }
  return {setDetail,prepare};
}

// Only upright, opaque street walls contribute to the depth test. The
// four faces of a dwelling survive every roof resolution. Rebuild just
// the local list on entering a new block, not when turning the camera.
function streetMask(T,scene){
  const size=52,streets=new Map(),walls=[];
  const key=(x,z)=>x*65536+z;
  const mask=wallMask(T,walls,108,72);
  let last;
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.material.transparent||!mesh.material.depthWrite||
      mesh.name!=='box'&&mesh.name!=='dwelling'||mesh.parent.userData.subsurface)return;
    const m=mesh.instanceMatrix.array,house=mesh.name==='dwelling';
    for(let i=0;i<m.length;i+=16){
      if(m[i+1]||m[i+9]||m[i+4]||m[i+6]||m[i+5]<2.1||
        m[i]*m[i+10]-m[i+2]*m[i+8]<=0)continue;
      const w=Math.hypot(m[i],m[i+2]),d=Math.hypot(m[i+8],m[i+10]);
      if(Math.max(w,d)*m[i+5]<11)continue;
      const id=key(Math.floor(m[i+12]/size),Math.floor(m[i+14]/size));
      let list=streets.get(id);
      if(!list)streets.set(id,list=[]);
      list.push({mesh,i,w,d,house});
    }
  });
  function add({mesh,i,w,d,house}){
    const m=mesh.instanceMatrix.array,x=m[i+12],y=m[i+13],z=m[i+14],h=m[i+5];
    const bottom=y+h*(house?.004:-.496),top=y+h*(house?.704:.496);
    const r=house?.414:.497;
    const scale=mesh.userData.detail?.bands?{span:Math.sqrt(w*d+(w+d)*h),bounds:mesh.boundingBox}:null;
    function pair(k,l,span,depth){
      if(span*(top-bottom)<9)return;
      for(const side of [-1,1]){
        const X=x+side*r*m[k],Z=z+side*r*m[k+2];
        const sign=k===i?-side:side;
        const u=sign*r*m[l],v=sign*r*m[l+2];
        const corners=[new T.Vector3(X-u,bottom,Z-v),new T.Vector3(X+u,bottom,Z+v),
          new T.Vector3(X+u,top,Z+v),new T.Vector3(X-u,top,Z-v)];
        walls.push({corners,plane:new T.Plane().setFromCoplanarPoints(...corners),
          bottom,range:100,near:.01+depth*.004,scale});
      }
    }
    pair(i+8,i,w,d);
    pair(i,i+8,d,w);
  }
  return (camera,minSize)=>{
    const {x,z}=camera.position,i=Math.floor(x/size),j=Math.floor(z/size);
    const id=key(i,j);
    if(last!==id){
      last=id;walls.length=0;
      for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
        const list=streets.get(key(a,b));
        if(list)for(const block of list)add(block);
      }
    }
    if(!mask.refresh(camera,-Infinity,minSize))return;
    return mask;
  };
}

// A mirror with one sample per pixel can miss a whole row of distant
// ornaments. Trim only the invisible tail of each static draw. Repacking
// holes in the middle would require uploading the instance buffers twice.
function cityMirrorBatches(T,scene,mirror){
  const batches=[],changed=[],screen=projectedBoxes(),matrix=new T.Matrix4();
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||!mesh.boundingBox||mesh.material.transparent||
       mesh.userData.detail||mesh.onBeforeRender!==T.Object3D.prototype.onBeforeRender)return;
    const g=mesh.geometry,n=g.index?.count??g.attributes.position.count;
    if(n<180||mesh.count*n<7200)return;
    const bounds=[];
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      bounds.push(g.boundingBox.clone().applyMatrix4(matrix));
    }
    batches.push({mesh,bounds});
  });
  const before=scene.onBeforeRender,after=scene.onAfterRender;
  scene.onBeforeRender=(renderer,room,camera)=>{
    before(renderer,room,camera);
    if(renderer.getRenderTarget()!==mirror||mirror.samples)return;
    screen.refresh(camera,mirror.viewport.z,mirror.viewport.w);
    for(const batch of batches){
      const {mesh,bounds}=batch;
      if(!mesh.visible||!mesh.parent.visible)continue;
      let n=bounds.length;
      while(n&&screen.hidden(bounds[n-1]))n--;
      if(n===bounds.length)continue;
      if(n)mesh.count=n;
      else mesh.visible=false;
      changed.push(batch);
    }
  };
  scene.onAfterRender=(...args)=>{
    for(const {mesh,bounds}of changed){mesh.count=bounds.length;mesh.visible=true}
    changed.length=0;
    after(...args);
  };
}

// Three bays of backlit paper and timber. Filtering the whole pattern,
// including the outer posts, keeps the thin lattice from blinking when
// the camera passes a distant row of houses.
function cityWindows(T){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=192;
  const c=canvas.getContext('2d');
  const timber='#2a1b25',edge='#895638',red='#582c27',gilt='#e2ad73';
  c.fillStyle=timber;c.fillRect(0,0,384,192);
  function bar(x,y,w,h,colour=timber){
    c.fillStyle=colour;c.fillRect(x,y,w,h);
  }
  for(let j=0;j<3;j++){
    c.save();c.translate(j*128,0);
    const light=c.createRadialGradient(62,99,8,69,98,114);
    light.addColorStop(0,'#fffff5');light.addColorStop(.62,'#ffefd4');light.addColorStop(1,'#a67355');
    bar(7,12,114,166,light);
    for(let i=1;i<6;i++)bar(7+19*i-1,12,i===3?4:2,166);
    for(const y of [27,43,146,162])bar(7,y,114,3);
    for(const y of [49,138]){
      bar(6,y,116,5,red);bar(6,y,116,1,edge);
    }
    for(const y of [77,110])bar(7,y,114,2);
    for(const x of [17,111])for(const y of [37,153]){
      c.save();c.translate(x,y);c.rotate(Math.PI/4);
      bar(-6,-6,12,12,timber);bar(-4,-4,8,8,gilt);
      c.restore();
    }
    if(j===1){
      c.save();c.translate(65,95);c.rotate(Math.PI/4);
      bar(-18,-18,36,36,timber);bar(-14,-14,28,28,gilt);
      bar(-12,-12,24,24,red);bar(-6,-6,12,12,'#ffedbd');c.restore();
    }
    bar(2,0,3,192,edge);bar(121,0,4,192,red);
    bar(0,6,128,2,edge);bar(0,182,128,3,edge);
    c.restore();
  }
  const panes=new T.CanvasTexture(canvas);
  panes.wrapS=T.RepeatWrapping;
  return panes;
}

// The two-sided festival surfaces share one pass. Their UVs follow the
// folds, raised edges and ribs of the corresponding geometry.
function festivalSurface(T,vertexShader,noise,grain,drum){
  return new T.ShaderMaterial({
    vertexShader,side:T.DoubleSide,uniforms:{grain:{value:grain},drum:{value:drum}},
    fragmentShader:noise+`
      uniform sampler2D drum;
      varying vec3 world,n,paint;
      varying vec2 st;
      flat varying float mode;
      void main(){
        vec3 V=normalize(cameraPosition-world);
        vec3 N=normalize(n);
        float d=distance(cameraPosition,world);
        float skim=1.-clamp(abs(dot(N,V)),0.,1.);
        float t=st.y,u=abs(2.*st.x-1.);
        float aa=clamp(fwidth(u),.002,.19);
        float fleck=noise(st*vec2(53.,38.))-.5;
        vec3 result;
        if(mode==34.){
          result=texture2D(drum,st).rgb*.91;
        }else if(mode==61.){
          result=paint*(.754-.28*smoothstep(.393,.497,length(st-.5))
            -.164*smoothstep(.431,.523,length(st-vec2(.527,.371))));
        }else if(mode==9.||mode==41.||mode==43.||mode==45.||mode==67.||mode==68.){
          float cut=mode==9.||mode==67.||mode==68.?0.:${pennonCut};
          float hem=mode==41.?min(1.-t,t):min(1.-u,t-cut*u);
          float light=abs(dot(N,normalize(vec3(-.33,.934,.17))));
          result=paint*(.634+.292*light+.207*skim+.121*fleck);
          float braid=1.-smoothstep(.004,.011+aa,abs(hem-.017));
          result=mix(result,vec3(.861,.575,.212),braid*.71);
          if(mode==9.&&!gl_FrontFacing)result*=vec3(.62,.49,.54);
        }else if(mode<0.||mode==30.){
          // The lapstrake shell is visible from the quay and from the
          // inside of the boat. Keep the grain along its curved strakes.
          bool deck=mode==30.;
          float plank=t*(deck?13.:4.);
          float joint=abs(fract(plank)-.5);
          float fade=1.-smoothstep(.16,.51,fwidth(plank));
          float streak=noise(vec2(st.x*21.,plank*17.)+4.*fleck);
          float light=.515+.37*abs(dot(N,normalize(vec3(-.38,.83,.46))));
          float seam=smoothstep(.423,.499,joint)*fade;
          result=paint*(.973+.163*streak+.092*fleck-.52*seam)*light;
          result*=deck?.76+.19*u:.58+.41*smoothstep(.07,.7,t);
          result+=vec3(.124,.132,.147)*skim*skim*(deck?.28:.54);
        }else if(mode<1.5){
          float blue=step(paint.r,paint.b);
          vec3 core=mix(vec3(1.,.66,.219),vec3(.267,.937,1.),blue);
          vec3 edge=mix(vec3(.986,.85,.507),vec3(.843,1.,1.),blue);
          float spine=1.-smoothstep(.015,.038+aa,u);
          float border=smoothstep(.916-aa,.973,u);
          float veins=.5+.5*cos((u*.861-.203*t+.082*sin(3.14*t))*31.416);
          veins=pow(veins,5.)*(1.-smoothstep(.047,.173,aa));
          float body=.68+.31*sin(t*3.142)+.142*skim+.062*fleck;
          result=mix(core,paint,smoothstep(.067,.82,t))*body;
          result*=1.-.266*u*u-.129*veins;
          result+=edge*(.42*pow(skim,3.)+.227*spine+.316*border+.069*veins);
          result=mix(result,edge,.65*smoothstep(.838,.997,t));
        }else if(mode<2.5){
          float light=abs(dot(N,normalize(vec3(-.331,.934,.17))));
          float crease=.064*sin(18.8496*st.x+4.1*t)+.038*fleck;
          float lace=1.-smoothstep(.009,.032+aa,abs(u-.805));
          float hem=smoothstep(.921-aa,.994,u);
          float woven=1.-smoothstep(.025,.051+aa,abs(u-.16-.196*cos(62.8318*t)));
          result=paint*(.553+.426*light+crease+.386*skim);
          vec3 sheen=paint.b>paint.r?vec3(.117,.239,.346):vec3(.391,.184,.047);
          result+=sheen*(.216+.541*skim+.21*woven);
          result=mix(result,vec3(.983,.712,.327),clamp(.94*hem+.59*lace,0.,1.));
        }else if(mode==89.||mode==90.||mode==96.){
          float spot=abs(dot(N,normalize(vec3(-.392,.786,.446))));
          float border=1.-smoothstep(.006,.029+aa,1.-t);
          result=mix(paint,vec3(.909,.647,.273),.71*border);
          result*=.732+.257*spot+.197*skim+.089*fleck;
          if(mode!=90.){
            float fade=1.-smoothstep(.004,.019,fwidth(st.x));
            float rib=pow(.5+.5*cos(150.796*st.x),6.)*fade;
            result+=vec3(.179,.129,.063)*rib;
            result*=.673+.388*t;
          }
        }else if(mode>=97.&&mode<=99.){
          result=paint*(.878+.118*skim+.119*fleck)+vec3(.324,.159,.037)*(1.-t);
        }else if(mode==85.){
          // The hull UVs run from the keel to the gunwale, then across
          // the deck. The board joints disappear below a pixel.
          float v=st.x*24.;
          float w=clamp(fwidth(t),.0005,.073);
          float wrap=abs(fract(v)-.5);
          float light=.487+.433*abs(dot(N,normalize(vec3(.428,.648,.652))));
          float line=abs(fract(t*15.)-.5);
          vec3 metal=vec3(.949,.646,.294)*(.547*light+.389*skim+.112*fleck);
          float rail=1.-smoothstep(.024,.033+w,abs(t-.775));
          rail+=1.-smoothstep(.014,.023+w,abs(t-.243));
          rail+=1.-smoothstep(.011,.021+w,abs(t-.973));
          float fret=abs(.16*wrap+abs(t-.493)-.096);
          float fine=1.-smoothstep(.009,.014+w,fret);
          result=mix(paint,vec3(.081,.223,.272),step(.81,t));
          result*=light*(.862+.124*fleck+.128*skim-.24*smoothstep(.371,.51,line));
          result+=vec3(.023,.151,.317)*exp(-32.*abs(t-.165));
          result=mix(result,metal,clamp(rail+fine*.86*(1.-smoothstep(.019,.063,w)),0.,1.));
          result+=vec3(.461,.228,.068)*smoothstep(.72,.98,t)*(.56+.44*cos(v*3.14159));
          float board=world.x*2.871,blur=fwidth(board);
          if(t>=1.){
            float edge=abs(fract(board)-.5);
            float seam=smoothstep(.437,.493,edge)*(1.-smoothstep(.25,.69,blur));
            float streak=noise(world.xz*vec2(9.,.791));
            result=vec3(.549,.241,.119)*(.631+.216*streak-.37*seam);
            result+=vec3(.291,.184,.094)*smoothstep(3.1,5.,abs(world.x));
          }
        }else{
          // The convex bronze casting retains its blue skylight at city scale.
          float lambert=dot(N,normalize(vec3(-.337,.804,.491)));
          float gleam=max(0.,dot(reflect(-V,N),normalize(vec3(.237,.674,.792))));
          result=paint*(.44+.374*abs(lambert)+.148*fleck)+vec3(.074,.121,.188)*skim;
          result+=vec3(.47,.316,.21)*pow(gleam,17.)+.081*pow(skim,3.);
        }
        float haze=1.-exp(-max(0.,cityDistance(d)-14.)*.00071);
        gl_FragColor=vec4(mix(result,vec3(.351,.33,.461),haze),1.);
      }`
  });
}

// Match the distant windows and roof courses while a neighbouring court
// fades into its local lighting. The same UVs survive the change of shader.
const districtFinish=`
  vec3 paperBay(vec3 tint,vec3 screen,vec2 uv,float normalY){
    float glow=.758+.284*hash(vec2(floor(uv.x*3.),tint.g));
    return tint*screen*glow*(.85+.15*(1.-abs(normalY)));
  }
  vec3 rooftop(vec3 lit,vec2 st,vec2 courses,vec3 world,vec3 N,vec3 eye){
    vec2 uv=st*courses;
    vec2 visible=1.-smoothstep(vec2(.16),vec2(.72),fwidth(uv));
    float stripe=.5+.5*cos(uv.x*6.283185)*visible.x;
    float course=(.5-.5*cos(uv.y*6.283185))*visible.y;
    float glaze=hash(floor(uv+vec2(.5,0.)))*min(visible.x,visible.y);
    float border=max(.002,fwidth(st.y)*.53);
    float edge=smoothstep(.974-border,.988+border,st.y);
    float cap=1.-smoothstep(.011,.036+border,st.y);
    float skim=pow(1.-clamp(dot(N,eye),0.,1.),4.);
    float slope=max(0.,N.y);
    float spill=noise(world.xz*.174);
    vec3 c=lit*(.639+.309*stripe+.147*course+.236*glaze);
    c*=.813+.207*spill+.109*st.y;
    vec3 tileLight=vec3(.094,.156,.225)*(.502*stripe+.276*glaze+.97*skim);
    c+=tileLight*slope*(.674+.393*spill);
    c+=vec3(.354,.159,.055)*edge+vec3(.248,.137,.046)*cap;
    return c;
  }
  vec3 distantAir(vec3 c,float dist,vec3 world,float mode){
    float depth=cityDistance(dist);
    float haze=1.-exp(-max(0.,depth-14.)*.00077);
    vec3 fog=mix(vec3(.35,.35,.48),vec3(.33,.31,.44),smoothstep(10.,128.,world.y));
    haze=max(haze,smoothstep(620.,990.,depth));
    if(mode>.5 && mode<2.5)haze*=.53;
    return mix(c,fog,haze);
  }`;

// Distant streets draw directly to the antialiased canvas. When its size
// changes at rest, resolve the last and new frames on the GPU. Only one
// full-size city draw is needed. Never blend across poses or lens changes.
function streetResolve(T){
  const origin=new T.Vector2(),view=new T.Matrix4(),projection=new T.Matrix4();
  const live={value:null},still={value:null},weight={value:0};
  const lens=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms:{live,still,weight},
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D live,still;
      uniform float weight;
      void main(){
        vec4 end=texelFetch(still,ivec2(gl_FragCoord.xy),0);
        gl_FragColor=mix(texture2D(live,st),end,weight);
      }`
  }));
  quad.frustumCulled=false;
  let last=0,restHeight=0;
  function release(image){
    if(image.value){image.value.dispose();image.value=null}
  }
  function reset(){release(live);release(still)}
  function capture(renderer,image){
    const {width,height}=renderer.domElement;
    const size=image.value?.image;
    if(!size||size.width!==width||size.height!==height){
      release(image);
      image.value=new T.FramebufferTexture(width,height);
      // The default framebuffer was created with alpha disabled.
      image.value.internalFormat='RGB8';
      image.value.minFilter=image.value.magFilter=T.LinearFilter;
    }
    renderer.copyFramebufferToTexture(origin,image.value);
  }
  function show(renderer,sample){
    weight.value=(sample+1)/4;
    renderer.render(quad,lens);
    if(weight.value<1)return true;
    reset();
    return false;
  }
  return {
    reset,show,
    get active(){return !!still.value},
    finish(renderer,camera,moving){
      // A fresh input or a preference change can interrupt the sequence.
      if(still.value)reset();
      if(moving&&camera.userData.detailHeight>renderer.domElement.height){
        restHeight=camera.userData.detailHeight;
        view.copy(camera.matrixWorld);projection.copy(camera.projectionMatrix);
        capture(renderer,live);
        last=performance.now();
      }else if(!moving&&live.value&&restHeight===renderer.domElement.height&&performance.now()-last<600&&
        view.equals(camera.matrixWorld)&&projection.equals(camera.projectionMatrix)){
        capture(renderer,still);
        return show(renderer,0);
      }else reset();
      return false;
    },
    dispose(){reset();quad.geometry.dispose();quad.material.dispose()}
  };
}

/* Positions are metres. The boulevard runs north (-Z), with the market at street level. */
function createCity(T,scene,floor,request){
  let seed = 2198;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const pi = Math.PI, {sin,cos,abs} = Math;
  const marketX = CHANGAN.marketX;
  const lampPhase=z=>`cos((${z}-(${CHANGAN.firstLampZ.toFixed(2)}))*${(2*Math.PI/CHANGAN.lampSpacing).toFixed(8)})`;
  const grain=createSurfaceGrain(T);
  const noise = `
    uniform sampler2D grain;
    // Beyond the lower cloud layer, look down through a fixed thickness
    // of air. This keeps the courts readable at both scales of the atlas.
    float cityDistance(float r){
      float h=abs(cameraPosition.y);
      return r*mix(1.,min(.43,215./max(1.,h)),smoothstep(115.,550.,h));
    }
    float hash(vec2 p) {
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 st){
      vec2 i=floor(st),u=fract(st);u=u*u*(3.-2.*u);
      return textureLod(grain,(i+u+.5)/256.,0.).r;
    }
    float clouds(vec2 p) {
      return .51*noise(p)+.26*noise(p*2.13)+.14*noise(p*4.32)+.08*noise(p*9.1);
    }`;
  const streetNight={value:0},skyOpacity={value:1};
  const jamb={value:new T.Vector3()},lintel={value:new T.Vector3()};
  const sky = new T.Mesh(new T.SphereGeometry(1100,32,20), new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{grain:{value:grain},streetNight,skyOpacity,jamb,lintel},
    blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:noise+`
      ${hongluOpenSky}
      ${changleMoonlitSky}
      uniform float skyOpacity;
      uniform vec3 jamb,lintel;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        // A daylight well may light the interior. A ray looking back
        // through the cut in the door must still see the street sky.
        float opacity=skyOpacity;
        if(opacity<1.&&lintel.y>jamb.y){
          vec3 inverseDir=(2.*step(vec3(0.),d)-1.)/max(abs(d),vec3(1e-7));
          vec3 a=jamb*inverseDir,b=lintel*inverseDir;
          vec3 nearT=min(a,b),farT=max(a,b);
          if(max(0.,max(max(nearT.x,nearT.y),nearT.z))<=min(min(farT.x,farT.y),farT.z))opacity=1.;
        }
        if(opacity<=0.){gl_FragColor=vec4(0.);return;}
        float h=max(d.y,0.);
        vec2 uv=d.xz/(h+.12);
        vec3 sky=mix(vec3(1.,.58,.37),vec3(.46,.34,.51),smoothstep(0.,.24,h));
        sky=mix(sky,vec3(.105,.21,.39),smoothstep(.13,.55,h));
        sky=mix(sky,vec3(.019,.05,.147),smoothstep(.46,.96,h));
        float m=distance(d,normalize(vec3(.255,.735,-1.)));
        float v=clouds(uv*2.3);
        float w=clouds(uv*6.+v);
        vec3 tint=mix(vec3(1.,.65,.53),vec3(.48,.63,.86),smoothstep(.02,.34,h));
        sky+=tint*smoothstep(.45,.8,v*.73+w*.36)*.37;
        sky+=vec3(.36,.69,1.)*(.34*exp(-m*4.)+.46*exp(-m*16.));
        sky+=.48*step(.997,hash(floor(uv*195.)))*smoothstep(.18,.55,h);
        float horizon=atan(d.z,d.x);
        float ridge=-.021+.023*noise(vec2(horizon*8.,1.))+.013*noise(vec2(horizon*38.,2.));
        float sunset=exp(-abs(d.y-.027)*32.-abs(d.x+.067)*4.);
        float streak=clouds(d.xz*vec2(6.,4.)+d.y*vec2(4.,85.));
        vec3 dusk=mix(vec3(.66,.32,.32),vec3(.08,.15,.30),smoothstep(.0,.127,h));
        dusk+=vec3(.15,.125,.17)*streak+vec3(1.,.46,.08)*sunset*(.42+streak);
        sky=mix(dusk,sky,smoothstep(.2,.49,h));
        sky=mix(sky,vec3(.6,.41,.5),1.-smoothstep(ridge-.005,ridge,d.y));
        sky=mix(sky,vec3(.39,.32,.46),1.-smoothstep(-.064,ridge*.42,d.y));
        float openDisk=1.-smoothstep(.012,.435,streetNight);
        sky=mix(sky,vec3(.99,1.,.97)-.14*clouds(d.xy*145.),openDisk*(1.-smoothstep(.047,.049,m)));
        if(streetNight>0.){
          sky=mix(sky,festivalSky(d,v,w),streetNight*smoothstep(-.093,.059,d.y));
        }
        // Light scattered in the air over the audience court. The
        // gallery itself occludes the sky, also when seen obliquely.
        vec3 well=(cameraPosition-vec3(-252.,17.,137.))*vec3(.024,.018,.019);
        float exposure=1.-smoothstep(.541,1.786,dot(well,well));
        // The shaft ends at the mouth of the hall. Looking back towards
        // the city should still reveal the twilight above the rooftops.
        exposure*=1.-smoothstep(-.17,.914,d.z);
        // Keep the distant mountains veiled behind the warm haze of
        // the gate and the south-facing spectator galleries.
        vec2 outdoors=openSky(cameraPosition);
        float clear=max(outdoors.x,outdoors.y)*(1.-smoothstep(.17,1.,d.z));
        if(clear>0.){
          float high=smoothstep(-.024,.64,d.y);
          float density=smoothstep(.418,.681,.6*v+.41*w);
          vec3 noon=mix(vec3(1.873,1.712,1.479),vec3(.574,1.122,1.928),high);
          noon=mix(noon,vec3(2.292,2.189,2.004),density*.912);
          sky=mix(sky,noon,clear*smoothstep(-.128,.063,d.y));
        }
        if(exposure>0.&&d.y>.02){
          float cloud=smoothstep(.337,.664,.66*v+.357*w);
          vec3 canopy=mix(vec3(.83,1.316,2.184),vec3(2.41,2.323,2.589),cloud);
          float falloff=smoothstep(.02,.398,d.y);
          sky=mix(sky,canopy,falloff*exposure);
        }
        gl_FragColor=vec4(sky,opacity);
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=10;
  scene.add(sky);

  // Closed parts hide their back faces. A hip roof is a sheet, viewed
  // both from the street and from above.
  const buildingMaps=buildingFinishes(T),panes=cityWindows(T);
  const skin={
    uniforms:{grain:{value:grain},buildingMaps:{value:buildingMaps}},
    vertexShader:`
      attribute float kind;
      varying vec3 world, n, paint;
      #ifdef JOINERY
      flat varying vec2 extent;
      #endif
      #ifdef ROOF
      flat varying vec2 courses;
      #endif
      varying vec2 st; flat varying float mode;
      void main(){
        vec4 pos=instanceMatrix*vec4(position,1.);
        mat3 basis=mat3(instanceMatrix);
        vec3 lengths=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        n=normalize(basis*(normal/max(lengths,vec3(.000001))));
        #ifdef JOINERY
        extent=sqrt(vec2(max(lengths.x,lengths.z),lengths.y));
        #endif
        paint=instanceColor;world=pos.xyz;mode=kind;st=uv;
        #ifdef JOINERY
        if(kind==2.){
          float span=extent.x/max(2.73,1.769*extent.y);
          st.x*=clamp(floor(.5+span),1.,8.);
          float seed=dot(instanceMatrix[3].xyz,vec3(.572,1.65,.365));
          paint*=.861+.146*sin(seed);
        }
        #endif
        #ifdef ROOF
        float span=sqrt(max(lengths.x,lengths.z));
        courses=floor(clamp(span*vec2(2.87,1.03),vec2(24.,10.),vec2(181.,58.))+.5);
        #endif
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:noise+districtFinish+`
      #ifdef JOINERY
      ${finishShader}
      uniform sampler2D panes;
      flat varying vec2 extent;
      #endif
      #ifdef ROOF
      flat varying vec2 courses;
      #endif
      varying vec3 world,n,paint;
      varying vec2 st; flat varying float mode;
      void main(){
        float dist=distance(cameraPosition,world);
        vec3 N=normalize(n), c=paint;
        float lamp=exp(-.28*abs(abs(world.x-${marketX.toFixed(1)})-6.9)-.32*abs(world.y-3.55));
        lamp*=.77+.23*sin(world.z*.42);
        vec3 eye=normalize(cameraPosition-world);
        if(dot(N,eye)<0.)N=-N;
        float nearFinish=1.-smoothstep(21.,58.,dist);
        #ifdef JOINERY
        float rough=.461;
        bool dressed=mode<0.&&dist<58.&&cameraPosition.y>0.;
        float layer=-1.-mode;
        if(dressed){
          rough=layer==BRASS?.328:layer==WOOD?.43:.748;
          surfaceFinish(world,n,extent,layer,nearFinish,N,c,rough);
        }
        #endif
        float a=.69+.31*dot(N,normalize(vec3(-.5,.8,.3)))+.017*sin(world.x+world.z);
        vec3 lit=c*a+vec3(.55,.19,.05)*lamp*(.62+.38*cos(world.z*1.57));
        lit+=vec3(.17,.062,.02)*max(0.,-N.y);
        #ifndef ROOF
        if(mode<.5||mode>=6.){
          c=lit*(.91+.149*noise(world.xz*4.+world.y*vec2(3.,17.)));
          #ifdef JOINERY
          if((mode==-1.||mode==-3.)&&extent.y>1.7){
            float sheltered=(1.-abs(N.y))*smoothstep(.57,1.,st.y);
            c*=1.-.39*sheltered;
          }
          if(dressed){
            vec3 R=reflect(-eye,N);
            float streak=max(0.,dot(R,normalize(vec3(.26,.67,-.592))));
            float skim=1.-clamp(dot(N,eye),0.,1.);
            float wet=pow(streak,mix(79.,8.,rough));
            float brass=layer==BRASS?1.:0.;
            vec3 sheen=vec3(.127,.164,.217)*(wet+.5*skim*skim);
            // Light from a row of paper lanterns grazes the rail and
            // post collars. Recessed timber stays dark under the eaves.
            float level=mod(world.y-.54,3.85);
            float shelter=1.-.413*smoothstep(1.74,3.45,level);
            float goldLight=pow(max(0.,dot(R,normalize(vec3(.17,.42,.84)))),12.);
            sheen+=lamp*vec3(.83,.395,.136)*(.177+.91*brass)*(.1+.74*goldLight);
            c*=1.-nearFinish*lamp*(1.-shelter+.17*brass);
            c+=sheen*(1.-rough)*nearFinish;
          }
          #endif
        }else if(mode<1.5){
          c*=.94+.1*st.y;
        }else if(mode<2.5){
          #ifdef JOINERY
          vec3 screen=texture2D(panes,st).rgb;
          c=paperBay(c,screen,st,N.y);
          #endif
        }else if(mode>4.5){
          float rim=smoothstep(.41,.488,abs(st.y-.5));
          float seam=pow(.5+.5*cos(st.x*25.133),12.);
          c*=vec3(1.,.95,.867)*(.854+.147*st.y-.38*rim-.163*seam);
          c+=vec3(.285,.109,.049)*(1.-rim)*(.737+.26*st.y);
        }else{
          float rib=pow(abs(cos(st.y*41.)),18.);
          float seam=pow(abs(cos(st.x*25.133)),17.);
          float fibre=hash(floor(st*vec2(162.,43.)));
          c*=.718+.351*sin(st.y*3.14)-.157*rib+nearFinish*(.117*fibre-.133*seam);
          c+=vec3(.18,.26,.105)*pow(max(0.,dot(N,eye)),3.);
        }
        #else
        {
          c=rooftop(lit,st,courses,world,N,eye);
        }
        #endif
        if(mode<.5 || (mode>2.5 && mode<3.5)){
          float fire=exp(-.038*abs(world.x)-.11*abs(world.y-3.));
          fire*=mix(.32,1.,smoothstep(-139.,-120.,world.z));
          fire*=1.-.673*smoothstep(236.,266.,world.z);
          float row=1.-smoothstep(2.,5.,abs(abs(world.x)-10.51));
          float pools=.627+.373*${lampPhase('world.z')};
          fire*=.31+.337*row*pools;
          fire+=.61*exp(-.044*length(vec3(world.x,world.y-32.,world.z+405.)));
          c+=vec3(.79,.378,.112)*fire*(.759+.238*N.y);
        }
        gl_FragColor=vec4(distantAir(c,dist,world,mode),1.);
      }`
  };
  // Keep the near-field array lookup out of the many small light and
  // ornament instances. The open roof sheets share a separate program.
  const solid=new T.ShaderMaterial(skin);
  const trim=new T.ShaderMaterial({...skin,defines:{JOINERY:1},uniforms:{...skin.uniforms,panes:{value:panes}}});
  const sheet=new T.ShaderMaterial({...skin,defines:{ROOF:1},side:T.DoubleSide});
  const court=avenueCourtSurface(T,skin,noise);
  // A low resolution copy keeps the painted drum legible across the city.
  // The full membrane only exists while the visitor is at the drum court.
  const drum=hongluDrumSkin(T,192);
  const festivalShapes=new Set(['hongluSkin','hongluStreamer','hongluWestSilk','hongluEastSilk','hongluWestTail','hongluEastTail','hongluDrape','silkBanner','lightSilk',
    'sampanShade','sampanHull','sampanStern','sampanDeck']);
  const festival=festivalSurface(T,skin.vertexShader,noise,grain,drum);
  const residence=boroughMaterial(T,skin,noise,panes);
  const trees=streetFoliage(T,skin,noise);
  const surface=shape=>shape==='shingle'?shingle:shape==='dwelling'?residence:
    shape==='willow'||shape==='broadleaf'?trees.material:
    shape==='roof'||shape==='tile'||shape.endsWith('Lining')||shape.endsWith('Tiles')?sheet:
    shape==='box'||shape==='pole'||shape==='roundCourt'||shape==='crag'?trim:
    shape==='lightPetal'?blossom:festivalShapes.has(shape)?festival:court.shapes[shape]?court.material:solid;
  const glow=createGlowMaterial(T);

  // A hip roof curves upwards at the four corners. Each slope has independent tile UVs.
  function hip(steps=20,rows=5) {
    const p=[], uv=[], idx=[];
    for(let side=0;side<4;side++) {
      const a=side*pi/2, start=p.length/3;
      for(let j=0;j<=rows;j++) for(let i=0;i<=steps;i++) {
        const u=i*2/steps-1,t=j/rows;
        const x=u*.5*(side%2?t:.58+.42*t);
        const z=side%2?.29+.21*t:.5*t;
        const y=(1-t)**2+.32*t**3*abs(u)**5;
        p.push(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)); uv.push(i/steps,t);
        const k=start+j*(steps+1)+i;
        if(i&&j)idx.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.userData={steps,rows};
    g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const geo={
    dwelling:boroughDwelling(T),willow:streetTree(T,true),broadleaf:streetTree(T,false),
    shingle:new T.PlaneGeometry(),box:new T.BoxGeometry(), roof:hip(), tile:hip(4,2), ball:new T.SphereGeometry(.5,12,10),
    foliage:new T.IcosahedronGeometry(.5,0),crag:gardenPeak(T),
    spire:new T.CylinderGeometry(.02,.5,1,8,6),honey:new T.CylinderGeometry(.5,.5,1,6),
    pole:new T.CylinderGeometry(.5,.5,1,10),
    roundCourt:new T.CylinderGeometry(.5,.5,1,32),
    lotusBase:lotusPedestal(T),
    lotusRim:new T.TorusGeometry(.5,.018,6,14,pi/2-.294).rotateZ(.147),
    skirt:new T.CylinderGeometry(.21,.5,1,10),
    shaft:new T.CylinderGeometry(.5,.5,1,32),ember:new T.OctahedronGeometry(.5),
    hoop:new T.TorusGeometry(.5,.018,6,48), glow:new T.PlaneGeometry(),
    bead:new T.SphereGeometry(.5,12,10)
  };
  // Flared roof skirts share one topology.
  {
    const g=geo.spire,p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y+.5;
      const f=.29+.71*(1-t)**3;
      p.setXYZ(i,x*f,y,z*f);
    }
    g.computeVertexNormals();
  }
  cityMetalwork(T,geo);
  const blossom=festivalLights(T,geo,skin.vertexShader,noise,grain);
  changleSignForms(T,geo);
  changleTowerForms(T,geo);
  const statues=changleStatues(T,geo);
  const {setDetail,prepare}=cityDetailRanges(T,geo);
  // The shop fronts are viewed from within a few metres. Keep their
  // batches short enough to omit stalls and lights behind the viewer.
  function sector(shape,x,z){
    if((shape==='ball'||shape==='pole'||shape==='bead'||shape==='box'||shape==='roof')&&
        Math.abs(x-marketX)<18&&Math.abs(z)<83)return 'lane'+Math.floor((z+85)/24);
    if(shape==='dwelling'||Math.abs(x)>535||z< -578||z>229)
      return 'ward'+Math.floor(z/394)+':'+Math.floor(x/416);
    return Math.floor((z+45)/140)+':'+Math.floor((x+72)/144);
  }
  const {put,box,beam,halo,finish,origin}=createBatches(T,scene,geo,surface,glow,false,sector);
  const red=0x962e26, timber=0x572125, ink=0x13162a, gold=0xe69137, light=0xffce73,bronze=0xa46536;
  // Negative kinds select the four finishes in building-finishes.js.
  const wood=-1,stone=-2,plaster=-3,brass=-4;
  function roof(x,y,z,w,h,d,rot=0,crowned=true,draw=cityKit) {
    const {put,box,beam}=draw;
    put('roof',x,y,z,w,h,d,0x142339,3,rot);
    box(x,y-.09,z,w*.87,.22,d*.87,timber,wood,rot);
    if(crowned)box(x,y+h,z,w*.61,.15,.16,0xb47646,brass,rot);
    // Stacked ridge caps and folded returns along the long market eaves.
    if(rot){
      box(x,y+h+.089,z,w*.587,.114,.191,0x253444,wood,rot);
      for(const s of [-1,1]){
        const X=x-s*d*.5;
        box(X,y-.103,z,.124,.174,w*.718,timber,wood);
        box(X,y+.012,z,.112,.047,w*.685,gold,brass);
        for(const dir of [-1,1]){
          const Z=z+dir*w*.5;
          beam(X,y-.052,z+dir*w*.341,X,y+.286*h,Z,.123,timber,wood);
          beam(X,y+.044,z+dir*w*.341,X,y+.322*h,Z,.052,gold,brass);
        }
      }
    }
    for(const dir of [-1,1]){
      const X=x+dir*w*.3*cos(rot), Z=z-dir*w*.3*sin(rot);
      const size=rot?1:Math.min(4,Math.max(1,w*.054));
      if(crowned)beam(X,y+h,Z,X+dir*.32*size*cos(rot),y+h+.38*size,Z-dir*.32*size*sin(rot),.14*size,gold,brass);
      if(!rot){
        // Low, dark fascia under the tiles, rising with the outer fifth.
        const edge=z+dir*d*.491;
        box(x,y-.097*size,edge,w*.683,.197*size,.204*size,timber,wood);
        if(w>=21)box(x,y-.184*size,edge+dir*.126*size,w*.689,.063*size,.18*size,bronze,brass);
        for(const side of [-1,1]){
          const mid=x+side*w*.428,tip=x+side*w*.5;
          beam(x+side*w*.337,y-.074*size,edge,mid,y+.116*h,edge,.198*size,timber,wood);
          beam(mid,y+.116*h,edge,tip,y+.307*h,edge,.192*size,0x995329,brass);
          if(w>=21){
            beam(tip,y+.307*h,edge,tip+side*.184*size,y+.39*h,edge,.131*size,gold,brass);
            const corner=t=>[x+dir*w*(.29+.21*t),y+h*((1-t)**2+.32*t**3),z+side*d*.5*t];
            for(let i=0;i<5;i++)beam(...corner(i*.2),...corner((i+1)*.2),.115*size,bronze,brass);
          }
        }
      }
    }
  }
  // A single small atlas holds all shop calligraphy.
  const names=['清平乐','云裳阁','花月楼','锦绣坊','长安酒肆','春风渡','听雨轩','霓裳曲','上元','桂花酿','茶','酒'];
  const atlas=document.createElement('canvas');
  atlas.width=768;atlas.height=1152;
  const ctx=atlas.getContext('2d');
  names.forEach((name,i)=>{
    const x=i%6*128,y=Math.floor(i/6)*512;
    ctx.fillStyle=i%3===1?signPigment.lacquer:signPigment.indigo;ctx.fillRect(x,y,128,512);
    ctx.strokeStyle=signPigment.leaf;ctx.lineWidth=5;ctx.strokeRect(x+6,y+6,116,500);
    ctx.lineWidth=2;ctx.strokeRect(x+12,y+12,104,488);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 93px KaiTi, STKaiti, serif';
    ctx.fillStyle=signPigment.ivory;
    [...name].forEach((ch,j)=>signCharacter(ctx,ch,x+64,y+256+(j-(name.length-1)*.5)*101,99));
  });
  const signsAcross=['长乐坊','坊车站'];
  signsAcross.forEach((name,i)=>{
    const x=i*384;
    ctx.fillStyle=signPigment.indigo;ctx.fillRect(x,1024,384,128);
    ctx.strokeStyle=signPigment.leaf;ctx.lineWidth=5;ctx.strokeRect(x+6,1030,372,116);
    ctx.fillStyle=signPigment.ivory;
    [...name].forEach((ch,j)=>signCharacter(ctx,ch,x+78+j*114,1088,104));
  });
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.MeshBasicMaterial({map,side:T.DoubleSide});
  const shingle=cityShopSigns(T,map);
  const signs=[],labels=[],indices=[];
  function writeBoard(x,y,z,w,h,rot,left,top,sw,sh){
    const start=signs.length/3;
    for(const v of [1,0])for(const u of [0,1]){
      const dx=(u-.5)*w;
      signs.push(x+origin.x+dx*cos(rot),y+(v-.5)*h,z+origin.z-dx*sin(rot));
      labels.push((left+u*sw)/atlas.width,1-(top+(1-v)*sh)/atlas.height);
    }
    indices.push(start,start+2,start+1,start+2,start+3,start+1);
  }
  function sign(x,y,z,i,rot,scale=1){
    writeBoard(x,y,z,.86*scale,3.28*scale,rot,i%6*128,Math.floor(i/6)*512,128,512);
  }
  function nameBoard(x,y,z,name,w,rot=0){
    writeBoard(x,y,z,w,w/3,rot,signsAcross.indexOf(name)*384,1024,384,128);
  }

  const fish=createFishLantern({put,beam,halo});
  const {patch}=surfaceBuilder(T,geo,festivalShapes);
  const cityKit={T,geo:court.shapes,patch,put,box,beam,halo,hall,roof,fish,rand,wood,stone,plaster,brass,plan:outerCity,origin,nameBoard};
  const night=cityNightLens(T,skin,noise,panes,request);
  const resolve=streetResolve(T);
  const nearby=createCityDetails(T,scene,geo,surface,glow,setDetail,cityKit,night,floor);
  function buildChangleMarket(work){
    changleStreet(work,rand,roof,sign);
    changleFair(work,roof);
    statues(work);
    for(const side of work.sides)hall(marketX+side*10,0,-79,10.4,4,true,work);

    // The lanterns and the following wards have their own starting
    // state. Reworking a shopfront must not move the lights overhead.
    seed=3725978973;
    const wish=changleSky(work);
    for(let i=0;i<380;i++){
      const x=rand()*218-109,y=9+rand()**2*96,z=rand()*310-155;
      const r=.24+rand()*.65,X=x+marketX,h=skyLanternHeight(X,y,z);
      if(h<71&&Math.abs(x-14)<49&&z> -104&&z<126)wish(X,h,z,r);
      else{
        put('pole',X,h,z,r,r*1.4,r,light,5);
        halo(X,h,z,r*5,0xee6413);
      }
    }
  }
  // Cull the opposite side of the long shopping street in short strips.
  const market=nearby.landmark(buildChangleMarket,[],(shape,x,z)=>
    ['box','pole','wineLight','roof','glow','bead','socket','filet','shaft','collar','brocade','finial'].includes(shape)?
      Math.floor((z+86)/17)+16*Math.floor((x-45)/27):0);
  // Elevated halls with stepped terraces, gilded crown and a circular armillary dial.
  function hall(x,y,z,w,count,detail,draw=cityKit) {
    const {put,box,halo}=draw;
    for(let i=0;i<count;i++){
      const h=w*.235,d=w*.69;
      box(x,y+h*.48,z,w*.78,h,d*.79,timber,wood);
      box(x,y+h*.51,z,w*.804,h*.5,d*.81,0xffa749,2);
      box(x,y,z,w*.94,h*.09,d*.98,red,wood);
      box(x,y+.14,z,w*.956,.13,d,bronze,brass);
      box(x,y+h*.845,z,w*.897,h*.076,d*.919,ink,wood);
      box(x,y+h*.937,z,w*.967,h*.056,d*1.068,0x852d22,wood);
      if(detail||w>18){
        for(let k=-3;k<=3;k++){
          const X=x+w*.124*k;
          for(const s of [-1,1]){
            const front=z+s*d*.43;
            box(X,y+h*.5,front,w*.022,h,w*.024,red,wood);
            box(X,y+h*.812,front+s*.03*d,w*.061,h*.084,w*.093,bronze,brass);
            if(detail&&k%2!==0){
              const lampZ=front+s*.154*d;
              put('pole',X,y+h*.628,lampZ,w*.049,w*.065,w*.049,light,5);
              box(X,y+h*.854,lampZ,.102,h*.286,.102,bronze,brass);
              halo(X,y+h*.628,lampZ+s*w*.027,w*.261,0xcd5d13);
            }
          }
        }
        for(const s of [-1,1]){
          box(x,y+h*.157,z+s*d*.478,w*.914,.167,.167,bronze,brass);
          if(detail)for(let k=-2;k<=2;k++)
            box(x+w*s*.419,y+h*.466,z+d*.191*k,w*.021,h*.926,w*.021,red,wood);
        }
      }
      // A lower skirt turns into a dark collar beneath the upper
      // balcony. Its ridge and finials must not cross the next window.
      const crown=i===count-1;
      if(!crown){
        box(x,y+h+w*.043,z,w*.659,w*.089,d*.663,ink,wood);
        box(x,y+h+w*.079,z,w*.709,w*.034,d*.748,timber,wood);
      }
      roof(x,y+h,z,w*1.12,w*(crown?.174:.099),d*1.32,0,crown,draw);
      y+=w*.334;w*=.78;
    }
    const finial=detail?.31:.184;
    put('pole',x,y+w*finial*.56,z,.208,w*finial,.208,bronze,brass);
    put('ball',x,y+w*finial,z,.581,.828,.581,detail?light:gold,detail?1:0);
    if(detail)halo(x,y+w*finial,z,3.68);
  }
  buildAvenue({...cityKit,landmark:nearby.landmark,near:nearby.near});
  buildOuterCity({...cityKit,near:nearby.near,frontage:nearby.frontage,landmark:nearby.landmark});
  for(const [name,shape] of Object.entries(court.shapes)){
    if(geo[name])throw Error('Duplicate city geometry: '+name);
    geo[name]=shape;
  }
  nearby.landmark(buildMingde,[],mingdeSector);
  finish();
  // Only the street opening and the stair below it see the vaulted lane.
  // Keeping the vault in its own sector avoids city-wide underground draws.
  const tunnel=new T.Group();
  tunnel.name='地下引道';
  tunnel.userData.subsurface=true;
  const lower=createBatches(T,tunnel,geo,surface,glow,false);
  buildCityTunnel(wardWorkshop({...cityKit,...lower}));
  lower.finish();
  // The stair is visible both in the street and from below the vault.
  // Keep it inside the normal scene hooks and shared depth buffer.
  const vaultLayer=1;
  for(const mesh of tunnel.children){
    setDetail(mesh);
    mesh.layers.enable(vaultLayer);
  }
  scene.add(tunnel);
  floor?.add(tunnel);
  const boards=new T.BufferGeometry();
  boards.setAttribute('position',new T.Float32BufferAttribute(signs,3));
  boards.setAttribute('uv',new T.Float32BufferAttribute(labels,2));
  boards.setIndex(indices);
  scene.add(new T.Mesh(boards,plaque));

  for(const mesh of scene.children)setDetail(mesh);
  floor?.add(scene);
  const cover=streetMask(T,scene);
  scene.userData.prepareDetail=(renderer,camera)=>prepare(renderer,camera,
    scene.overrideMaterial||scene.userData.cover?null:cover);

  // Render a quarter-size mirror into a reusable buffer; stone joints break up the reflection.
  const mirror=new T.WebGLRenderTarget(384,216);
  cityMirrorBatches(T,scene,mirror);
  const plan=cityGroundPlan(T,scene,nearby.pools);
  const paving=changlePaving(T,market);
  const ground=new T.Mesh(cityTerrain(T),new T.ShaderMaterial({
    uniforms:{grain:{value:grain},plan:{value:plan},reflection:{value:mirror.texture},
      laneLight:{value:paving.texture},laneRect:{value:paving.rect},buildingMaps:{value:buildingMaps},
      moat:{value:new T.Vector4(...palaceWharf.basin)},
      shaft:{value:new T.Vector4(...citySites.shaft)},nearWater:{value:0},size:{value:new T.Vector2()}},
    vertexShader:`varying vec3 pos;
      void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:noise+`
      uniform vec2 size;
      uniform sampler2D reflection,plan,laneLight;
      uniform highp sampler2DArray buildingMaps;
      uniform vec4 laneRect;
      uniform float nearWater;
      uniform vec4 shaft,moat;
      varying vec3 pos;
      void main(){
        if(all(greaterThan(pos.xz,shaft.xy))&&all(lessThan(pos.xz,shaft.zw)))discard;
        if(pos.y>-.1&&all(greaterThan(pos.xz,moat.xy))&&all(lessThan(pos.xz,moat.zw)))discard;
        vec2 p=pos.xz-vec2(${marketX.toFixed(1)},0);
        float r=length(cameraPosition-pos);
        float wet=clouds(p*.64);
        float grain=noise(p*83.);
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        uv+=vec2(.008,.027)*(vec2(noise(p*21.),noise(p*vec2(3.,31.)))-.5)*min(1.,13./r);
        vec3 m=texture2D(reflection,uv).rgb*.5+
          .25*(texture2D(reflection,uv+vec2(.002,.009)).rgb+texture2D(reflection,uv-vec2(.002,.009)).rgb);
        vec2 tile=p/vec2(1.45,.82);tile.x+=.5*mod(floor(tile.y),2.);
        float shade=hash(floor(tile));
        vec2 f=abs(fract(tile)-.5);
        float joint=smoothstep(.48,.5,max(f.x,f.y));
        float lamps=exp(-abs(abs(p.x)-6.)*.58)*(.64+.28*cos(p.y*1.57));
        float rim=1.-smoothstep(.0,.05,abs(abs(p.x)-3.68));
        vec3 stone=vec3(.135,.132,.198)*(.68+shade*.5+grain*.28);
        stone+=vec3(.64,.27,.06)*(lamps+rim);
        vec3 c=stone+m*(.26+wet*.58)*smoothstep(0.,3.,r);
        c*=1.-joint*.48*(1.-smoothstep(7.,35.,r));
        float outer=smoothstep(7.,12.,abs(p.x));
        vec3 paving=vec3(.112,.102,.16)+.07*wet;
        float a=abs(pos.x);
        float lane=(1.-smoothstep(10.,17.,a))*step(-248.,pos.z)*step(pos.z,${CHANGAN.southGate.toFixed(1)});
        float crowd=noise(pos.xz*2.6);
        vec3 procession=vec3(.12,.114,.167)+.48*m+.065*wet;
        float routeLights=exp(-abs(a-10.)*.41);
        float pool=.756+.244*${lampPhase('pos.z')};
        procession+=routeLights*vec3(.681,.294,.079)*(.62+.51*crowd)*pool;
        procession+=vec3(.44,.24,.08)*exp(-abs(a-6.9)*18.);
        procession+=vec3(.07,.14,.34)*exp(-abs(pos.z-${CHANGAN.barge.toFixed(1)})*.042);
        procession*=1.-.34*joint*(1.-smoothstep(4.,36.,r));
        vec3 road=mix(paving,procession,lane);
        c=mix(c,road,max(outer,smoothstep(72.,80.,abs(p.y))));
        vec4 district=texture2D(plan,pos.xz/${outerCity.textureSpan.toFixed(1)}+.5);
        float outside=max(a-${outerCity.edge.toFixed(1)},max(${outerCity.north.toFixed(1)}-pos.z,pos.z-${outerCity.south.toFixed(1)}));
        vec3 verge=vec3(.052,.098,.128)*(.72+.7*clouds(pos.xz*.06));
        float rise=clamp(pos.y/105.,0.,1.);
        verge+=vec3(.103,.111,.16)*rise+vec3(.021,.033,.034)*clouds(pos.xz*.008);
        c=mix(c,verge,smoothstep(0.,9.,outside));
        float detail=1.-smoothstep(12.,61.,r);
        float seam=smoothstep(.46,.5,max(f.x,f.y));
        vec3 street=vec3(.263,.198,.218)*(.72+.34*wet+.15*shade);
        c=mix(c,street,district.g*.94);
        c+=vec3(.631,.273,.061)*district.b;
        float relief=.83+.18*shade+.12*grain-.32*seam;
        c*=mix(1.,relief,.89*detail*max(district.g,outer*(1.-lane)));
        c*=.38+.62*district.a;
        ${changleStone}
        vec3 water=vec3(.069,.147,.231)+m*.64;
        if(district.r>0.&&nearWater>0.){
          // Two sizes of ripples break up long reflections of the lamp
          // stands. Smooth the shorter waves before they become subpixel.
          vec2 wind=mat2(.944,-.33,.33,.944)*pos.xz;
          float bank=clouds(wind*vec2(.126,.249));
          float fine=1.-smoothstep(24.,91.,r);
          vec2 slow=vec2(noise(wind*vec2(.626,2.19)),noise(wind.yx*vec2(3.92,.738)))-.5;
          vec2 fast=vec2(noise(wind*.993+slow),noise(wind*vec2(1.813,7.42)))-.5;
          vec2 slope=slow+fast*fine*.41;
          vec3 eye=normalize(cameraPosition-pos);
          vec3 normal=normalize(vec3(.071*slope.x,1.,.078*slope.y));
          float fall=1.-clamp(dot(eye,normal),0.,1.);
          float reflectionWeight=.357+.586*fall*fall;
          vec2 ripple=vec2(.009,.024)*slope*(.28+.72*fine);
          vec2 screen=gl_FragCoord.xy/size;
          screen.y=1.-screen.y;
          vec2 tap=vec2(.0009,.0027);
          vec3 mirror=.56*texture2D(reflection,screen+ripple).rgb+
            .22*(texture2D(reflection,screen+ripple+tap).rgb+texture2D(reflection,screen+ripple-tap).rgb);
          vec3 colour=mix(vec3(.013,.091,.149),vec3(.072,.261,.29),bank*.82);
          vec3 pool=colour*(1.-.63*reflectionWeight)+mirror*reflectionWeight;
          float moon=max(0.,dot(reflect(-eye,normal),normalize(vec3(-.44,.81,.31))));
          pool+=vec3(.589,.77,.936)*pow(moon,233.);
          water=mix(water,pool,nearWater*(1.-smoothstep(108.,221.,r)));
        }
        c=mix(c,water,district.r);
        float high=smoothstep(125.,830.,cameraPosition.y);
        float spine=exp(-abs(a-10.)*.11)*step(-250.,pos.z)*step(pos.z,${CHANGAN.southGate.toFixed(1)});
        c+=vec3(.78,.341,.058)*spine*high*(.74+.26*pool);
        float d=cityDistance(r);
        gl_FragColor=vec4(mix(c,vec3(.39,.32,.46),smoothstep(355.,990.,d)),1.);
      }`
  }));
  // Cut the street-level water at the coping instead of submerging
  // the vaults and the river lights. Only the distant gate uses this
  // inexpensive surface. A child of ground also skips its mirror draw.
  const [x0,z0,x1,z1]=palaceWharf.basin;
  const moat=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),ground.material);
  moat.position.set((x0+x1)/2,-(z0+z1)/2,palaceWharf.waterY);
  ground.add(moat);
  // Match the city plan and the two original wet street sections.
  const strip=(x0,z0,x1,z1)=>new T.Box3(new T.Vector3(x0,-.01,z0),new T.Vector3(x1,.01,z1));
  const pavingMirrors=[
    strip(marketX-12,-80,marketX+12,80),
    strip(42,72,126,111),
    strip(-17,-248,17,CHANGAN.southGate)
  ];
  const waterMirrors=outerCity.water.map(bounds=>strip(...bounds));
  ground.userData.reflectors=pavingMirrors.concat(waterMirrors);
  // Water belongs to the shore in front of the lens even when there
  // is no nearby night market supplying a lighting pass.
  function shoreline(p){
    let distance=Infinity;
    if(p.y>0&&p.y<222)for(const b of waterMirrors)distance=Math.min(distance,b.distanceToPoint(p));
    const strength=Math.max(night.strength.value,1-T.MathUtils.smoothstep(distance,18,46));
    ground.material.uniforms.nearWater.value=strength;
    return strength>0&&distance<221;
  }
  const room=nearby.interiors[0];
  let pool;
  if(room){
    const reflection=new T.WebGLRenderTarget(448,256);
    const water=room.water(T,reflection,noise,grain);
    water.rotation.x=-Math.PI/2;
    pool={water,mirror:reflection,bounds:new T.Box3().setFromObject(water),range:room.bounds};
  }
  const water=createWaterRenderer(T,scene,ground,mirror,[map,panes,buildingMaps,grain,plan,paving.texture,drum,trees.sprig,...court.textures],night,pool);
  // Street shaders emit display RGB. When the city is seen through an
  // opening the detail lens will apply its own exposure and film curve.
  // Decode the street just once into that shared linear light buffer.
  const linear={value:false},prepared=new WeakSet();
  function connectMaterial(m){
    if(!m?.isShaderMaterial||m.isRawShaderMaterial||prepared.has(m))return;
    prepared.add(m);
    m.uniforms.cityLinear=linear;
    // Glows add radiance, but do not overwrite the surface identity in
    // the alpha channel underneath them.
    if(m.blending===T.AdditiveBlending){
      m.blending=T.CustomBlending;
      m.blendSrc=T.SrcAlphaFactor;m.blendDst=T.OneFactor;
      m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor;
    }
    // Mark only opaque street samples, even inside a projecting eave.
    // The lower half of this channel belongs to the water resolve.
    m.fragmentShader=m.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/, 'void drawStreet(){')+`
      uniform bool cityLinear;
      void main(){
        drawStreet();
        if(cityLinear){
          gl_FragColor.rgb=.49*gl_FragColor.rgb*gl_FragColor.rgb;
          ${m.transparent||m===sky.material?'':'gl_FragColor.a=.75;'}
        }
      }`;
  }
  scene.traverse(o=>connectMaterial(o.material));
  function update(camera){
    const p=camera.position;
    tunnel.visible=p.y<0||Math.abs(p.x+638)<60&&Math.abs(p.z-75)<80;
    streetNight.value=1-T.MathUtils.smoothstep(changleDistance(camera.position),14,44);
    nearby.update(camera,connectMaterial);
  }
  return {
    update,sky,ground,moat,vaultLayer,linear,connectMaterial,
    warmLighting:night.warm,
    prepare(renderer,camera,moving,sample,enclosure){
      resolve.reset();
      // Never carry a mirror image from the last street into another
      // quarter. A covered hall does not need a second city-wide draw.
      const p=camera.position;
      const wet=enclosure<1&&p.y>0&&(shoreline(p)||pavingMirrors.some(b=>b.distanceToPoint(p)<135));
      if(!wet)ground.material.uniforms.nearWater.value=0;
      water.prepare(renderer,moving,wet&&!sample?camera:null);
      ground.material.uniforms.reflection.value=wet?mirror.texture:null;
    },
    skyOutside(amount,door,eye){
      sky.visible=amount>0||!!door;
      if(door){
        jamb.value.fromArray(door).sub(eye);
        lintel.value.fromArray(door,3).sub(eye);
      }else lintel.value.y=jamb.value.y;
      sky.material.blending=amount<1?T.CustomBlending:T.NoBlending;
      skyOpacity.value=amount;
    },
    get warming(){return night.warming},
    draw(renderer,camera,moving,level,sample){
      if(sample&&!moving&&resolve.active)return resolve.show(renderer,sample);
      shoreline(camera.position);
      ground.material.uniforms.reflection.value=mirror.texture;
      const more=water.draw(renderer,camera,moving,level,sample);
      // A night lens has its own four-sample exposure and history.
      if(!night.hasLens&&!night.warming)return resolve.finish(renderer,camera,moving);
      resolve.reset();
      return more;
    },
    dispose(){
      resolve.dispose();
      nearby.dispose();
      shingle.dispose();
      water.dispose();
    }
  };
}
