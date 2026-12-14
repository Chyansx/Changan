// All resolutions index the same positions, UVs and normals. A group can
// switch between its screen and water-reflection ranges without rebuilding
// the geometry, changing materials or submitting another draw call.
function cityDetailRanges(T,geo){
  const ranges={};
  function add(name,options){
    const g=geo[name],indices=Array.from(g.index.array),count=indices.length;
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
  function detailBands(mesh){
    if(mesh.count<16||!['box','pole','skirt','bead','ball','filet','shaft','petalDisc','brocade','collar','socket','tileCap','finial','wineSeal','wineCup','octBase','wire','milled','lip','dockBoard','wineFlask','wineCrock','wineJar'].includes(mesh.name))return;
    const bins=new Map(),m=mesh.instanceMatrix.array;
    for(let i=0;i<mesh.count;i++){
      const j=16*i;
      const side=k=>Math.sqrt(m[j+k]**2+m[j+k+1]**2+m[j+k+2]**2);
      const a=side(0),b=side(4),c=side(8);
      const band=Math.ceil(2*Math.log2(a*b+b*c+c*a));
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

  return (mesh,profiles)=>{
    if(!mesh.isInstancedMesh)return;
    const choices=ranges[mesh.name],bands=detailBands(mesh);
    const turned=mesh.name==='socket'||mesh.name==='collar'||mesh.name==='finial';
    if(!choices&&!bands)return;
    // Only the height determines the profile error on a hipped roof.
    // For ellipsoids use the longest axis present in this whole group.
    const m=mesh.instanceMatrix.array;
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
    mesh.onBeforeRender=(renderer,room,camera,geometry)=>{
      // Shadow cameras measure scale differently from a perspective lens.
      if(camera.isOrthographicCamera){
        mesh.count=mesh.instanceMatrix.count;
        if(choices){const full=choices.at(-1);geometry.setDrawRange(full.start,full.count)}
        return;
      }
      const target=renderer.getRenderTarget();
      const reflection=target&&!target.depthTexture;
      const height=target?.viewport.w??renderer.domElement.height;
      const px=.5*height*camera.projectionMatrix.elements[5];
      const distance=profile.bounds.distanceToPoint(camera.position);
      const scale=px/Math.max(distance,.01);
      if(bands){
        // Aerials can resolve the full composition even at a long
        // range. Raise the pixel threshold only below the skyline.
        const far=T.MathUtils.smoothstep(distance,78,281)*
          (1-T.MathUtils.smoothstep(Math.abs(camera.position.y),71,155));
        const limit=(reflection?4.41+3.8*far:.684+1.326*far)/scale;
        let count=0;
        for(const band of bands){
          if(band.span<limit)break;
          count=band.count;
        }
        mesh.count=count;
      }
      if(choices){
        // The water filter covers several pixels. The same thresholds as
        // for direct sight would tessellate details that cannot resolve.
        const size=scale*profile.extent*(reflection?.399:1)*(turned?.604:1);
        const range=choices.find(option=>size<option.limit);
        geometry.setDrawRange(range.start,range.count);
      }
    };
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
        }else if(mode==41.||mode==43.||mode==45.||mode==67.||mode==68.){
          float cut=mode==67.||mode==68.?0.:${pennonCut};
          float hem=mode==41.?min(1.-t,t):min(1.-u,t-cut*u);
          float light=abs(dot(N,normalize(vec3(-.33,.934,.17))));
          result=paint*(.634+.292*light+.207*skim+.121*fleck);
          float braid=1.-smoothstep(.004,.011+aa,abs(hem-.017));
          result=mix(result,vec3(.861,.575,.212),braid*.71);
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
        }else if(mode<3.5){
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
          float wave=st.x+.047*sin(56.549*t+2.*st.x);
          float ridge=.5+.5*cos(25.133*wave);
          float rim=smoothstep(.871-aa,.957,u);
          float pearl=abs(fract(t*16.)-.5)*.629+abs(st.x-.602);
          float outline=1.-smoothstep(.018,.037+aa,abs(pearl-.196));
          float incise=1.-smoothstep(.017,.043+aa,abs(u-.701));
          float hot=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.3,.247,.841)))),7.);
          vec3 enamel=mix(vec3(.052,.157,.207),vec3(.121,.332,.368),ridge);
          vec3 copper=paint*(.519+.371*ridge+.183*fleck+.427*skim);
          float metal=clamp(rim+incise+outline+.32*(1.-smoothstep(.337,.473,st.x)),0.,1.);
          result=mix(enamel*(.693+.393*skim),copper,metal);
          result+=vec3(.769,.423,.166)*(.119*ridge+.376*rim+hot*(.326+.591*metal));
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

/* Positions are metres. The boulevard runs north (-Z), with the market at street level. */
function createCity(T, scene) {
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
  const sky = new T.Mesh(new T.SphereGeometry(1100,32,20), new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{grain:{value:grain}},
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:noise+`
      ${hongluOpenSky}
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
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
        sky=mix(sky,vec3(.99,1.,.97)-.14*clouds(d.xy*145.),1.-smoothstep(.047,.049,m));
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
        gl_FragColor=vec4(sky,1.);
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
  const festivalShapes=new Set(['hongluSkin','hongluStreamer','hongluWestSilk','hongluEastSilk','hongluWestTail','hongluEastTail','hongluDrape','silkBanner','lightSilk']);
  const festival=festivalSurface(T,skin.vertexShader,noise,grain,drum);
  const residence=boroughMaterial(T,skin,noise,panes);
  const trees=streetFoliage(T,skin,noise);
  const surface=shape=>shape==='shingle'?shingle:shape==='dwelling'?residence:
    shape==='willow'||shape==='broadleaf'?trees.material:
    shape==='roof'||shape==='tile'||shape.endsWith('Lining')||shape.endsWith('Tiles')?sheet:shape==='box'||shape==='pole'?trim:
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
    foliage:new T.IcosahedronGeometry(.5,0),crag:new T.SphereGeometry(.5,10,6),
    spire:new T.CylinderGeometry(.02,.5,1,8,6),honey:new T.CylinderGeometry(.5,.5,1,6),
    pole:new T.CylinderGeometry(.5,.5,1,10), cone:new T.ConeGeometry(.5,1,24),
    skirt:new T.CylinderGeometry(.21,.5,1,10),
    shaft:new T.CylinderGeometry(.5,.5,1,32),ember:new T.OctahedronGeometry(.5),
    hoop:new T.TorusGeometry(.5,.018,6,48), glow:new T.PlaneGeometry(),
    bead:new T.SphereGeometry(.5,12,10)
  };
  // Wind-cut profiles and flared roof skirts share one topology per shape.
  for(const shape of ['crag','spire']){
    const g=geo[shape],p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y+.5;
      const f=shape==='crag'?1.48-.84*t+.118*sin(29*x+9*t+12*z)+.073*cos(24*z-13*y):
        .29+.71*(1-t)**3;
      p.setXYZ(i,x*f,y,z*f);
    }
    g.computeVertexNormals();
  }
  cityMetalwork(T,geo);
  const blossom=festivalLights(T,geo,skin.vertexShader,noise,grain);
  const setDetail=cityDetailRanges(T,geo);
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
  origin.x=marketX;
  const red=0x962e26, timber=0x572125, ink=0x13162a, gold=0xe69137, light=0xffce73,bronze=0xa46536;
  // Negative kinds select the four finishes in building-finishes.js.
  const wood=-1,stone=-2,plaster=-3,brass=-4;
  function roof(x,y,z,w,h,d,rot=0,crowned=true) {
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
  function lantern(x,y,z,s,c=0xff5120){
    put('ball',x,y,z,s,s*1.16,s,c,4);
    for(const q of [-1,1]) put('pole',x,y+s*.54*q,z,s*.51,s*.12,s*.51,gold,brass);
    box(x,y-s*.83,z,.058*s,.54*s,.058*s,0xff8536,1);
    halo(x,y,z,s*4.3,c===light?0xf9963b:0xff4914);
  }
  // A single small atlas holds all shop calligraphy.
  const names=['清平乐','云裳阁','花月楼','锦绣坊','长安酒肆','春风渡','听雨轩','霓裳曲','上元','桂花酿','茶','酒'];
  const atlas=document.createElement('canvas');
  atlas.width=768;atlas.height=1152;
  const ctx=atlas.getContext('2d');
  const palette=getComputedStyle(document.documentElement);
  const pigment=name=>palette.getPropertyValue("--"+name).trim();
  names.forEach((name,i)=>{
    const x=i%6*128,y=Math.floor(i/6)*512;
    ctx.fillStyle=i%3===1?pigment('lacquer'):pigment('indigo');ctx.fillRect(x,y,128,512);
    ctx.strokeStyle=pigment('leaf');ctx.lineWidth=5;ctx.strokeRect(x+6,y+6,116,500);
    ctx.lineWidth=2;ctx.strokeRect(x+12,y+12,104,488);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 93px KaiTi, STKaiti, serif';
    ctx.fillStyle=pigment('ivory');
    [...name].forEach((ch,j)=>signCharacter(ctx,ch,x+64,y+256+(j-(name.length-1)*.5)*101,99));
  });
  const signsAcross=['长乐坊','坊车站'];
  signsAcross.forEach((name,i)=>{
    const x=i*384;
    ctx.fillStyle=pigment('indigo');ctx.fillRect(x,1024,384,128);
    ctx.strokeStyle=pigment('leaf');ctx.lineWidth=5;ctx.strokeRect(x+6,1030,372,116);
    ctx.fillStyle=pigment('ivory');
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
  function sign(x,y,z,i,rot){
    writeBoard(x,y,z,.86,3.28,rot,i%6*128,Math.floor(i/6)*512,128,512);
  }
  function nameBoard(x,y,z,name,w,rot=0){
    writeBoard(x,y,z,w,w/3,rot,signsAcross.indexOf(name)*384,1024,384,128);
  }

  function shop(side,z,k) {
    const x=side*12, high=rand()>.55?3:2, rot=pi/2;
    const base=[0x5f2330,0x874036,0x3c3445,0x76251a][k%4];
    box(x,.26,z,8,.52,8,0x645361,stone);
    for(let level=0;level<high;level++){
      const y=level*3.85+.54;
      box(x,y+1.67,z,7.45,3.32,7.95,base,plaster);
      for(let j=-1;j<=1;j++){
        const zz=z+j*2.42;
        box(side*8.2,y+1.58,zz,.22,2.32,2.16,rand()>.38?0xffbd66:0xff7e34,2);
        if(!level) {
          // Recessed front, footing and a raised lip catch different
          // parts of the lantern light without a new material or draw call.
          box(side*7.29,y+.57,zz,1.58,1.12,2.26,timber,wood);
          box(side*7.29,y+1.14,zz,1.72,.1,2.31,0xab5b34,wood);
          box(side*6.488,y+.09,zz,.137,.18,2.29,0x291723,wood);
          box(side*6.471,y+1.055,zz,.066,.049,2.298,gold,brass);
          for(const d of [-1,0,1])box(side*6.477,y+.594,zz+d*1.084,.079,.879,.083,red,wood);
          for(const dy of [.236,.948])box(side*6.473,y+dy,zz,.08,.063,2.203,red,wood);
          for(let t=-2;t<=2;t++) {
            const b=rand()*.4+.2;
            const col=[0xa33626,0xe09540,0x2f525b,0xe5bf81][(j+t+k+3)%4];
            put('bead',side*6.89,y+1.17+b/2,zz+.38*t,.34,b,.34,col);
            put('pole',side*6.89,y+1.16+b,zz+.38*t,.16,.11,.16,gold);
          }
        }
      }
      for(let j=-1.5;j<=1.5;j++){
        const zz=z+j*2.42;
        put('pole',side*7.25,y+1.71,zz,.28,3.6,.28,red,wood);
        for(const dy of [.18,2.98,3.32])box(side*7.25,y+dy,zz,.39,.14,.4,gold,brass);
        box(side*7.14,y+3.4,zz,1.1,.22,.84,red,wood);
        box(side*6.927,y+3.264,zz,1.344,.11,.472,timber,wood);
        for(const d of [-1,1])beam(side*7.148,y+2.926,zz,side*6.493,y+3.349,zz+d*.637,.106,red,wood);
      }
      if(level) {
        box(side*7,y,z,2.68,.24,7.94,red,wood);
        for(let j=-7;j<=7;j++)box(side*5.84,y+.54,z+j*.52,.09,1,.09,timber);
        for(const dy of [.42,1])box(side*5.84,y+dy,z,.14,.09,7.96,dy===1?gold:red,dy===1?brass:wood);
      }
      roof(x,y+3.61,z,9,level===high-1?2.43:1.28,13.94,rot);
      box(side*6.22,y+3.4,z,.28,.18,8,gold,brass);
      for(const j of [-1,0,1]){
        const s=(j===0?.84:.61)*(k%3===0?1.23:.93),zz=z+j*2.58;
        box(side*6.06,y+3.01,zz,.03,.86,.03,gold);
        lantern(side*6.06,y+2.54,zz,s,(k+level)%3===0?light:0xff4717);
      }
    }
    // Hang the whole board outside the projecting eave and align the
    // lettering to the two faces, including its outermost corners.
    const zz=z+side*3.36,boardX=side*4.432;
    box(side*5.94,6.37,zz,4.026,.15,.17,timber,wood);
    box(boardX,4.54,zz,.97,3.48,.13,timber,wood);
    sign(boardX,4.54,zz+.073,k%names.length,0);
    sign(boardX,4.54,zz-.073,k%names.length,pi);
    for(const a of [-.37,.37])box(boardX+a,2.4,zz,.05,.98,.05,gold,brass);
    if(k%3!==1)parasol(side*5.32,z-1.4,k);
    else {
      for(let i=0;i<3;i++){
        const X=side*(5.35+.65*i);
        put('pole',X,2.1,z, .12,4.2,.12,timber);
        for(let j=0;j<4;j++)lantern(X,1.12+j*.84,z,.66,j%2?light:0xff5120);
      }
    }
  }
  function parasol(x,z,k){
    put('pole',x,1.55,z,.095,3.1,.095,timber);
    put('cone',x,2.99,z,3.94,.86,3.94,[0x8a1725,0xc98940,0x23505e,0xb33924][k%4]);
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      beam(x,3.41,z,x+cos(a)*1.99,2.53,z+sin(a)*1.99,.035,gold);
    }
    put('pole',x,.92,z,1.88,.13,1.88,timber);
    put('pole',x,.46,z,.79,.92,.79,red);
    for(let i=0;i<9;i++)put('bead',x+.55*cos(i*.7),1.1,z+.55*sin(i*.7),.33,.32,.33,0xff8531);
    halo(x,1.73,z,3,0x8f330d);
  }
  for(let i=0;i<18;i++){
    for(const s of [-1,1])shop(s,-68+i*8,i+(s+1)*2);
  }
  for(let i=-3;i<=3;i++){
    const z=i*20+3;
    const wire=t=>[t*6.9,8.5+2.4*t*t+sin(i)*.85,z+t*2.5];
    for(let j=-8;j<8;j++)beam(...wire(j/8),...wire((j+1)/8),.031,timber);
    for(let j=-4;j<4;j++){
      const [x,y,zz]=wire((j+.5)*.233);
      lantern(x,y-.39,zz,j===0?.79:.55,j%2?light:0xff531c);
    }
  }
  // Elevated halls with stepped terraces, gilded crown and a circular armillary dial.
  function hall(x,y,z,w,count,detail) {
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
      roof(x,y+h,z,w*1.12,w*(crown?.174:.099),d*1.32,0,crown);
      y+=w*.334;w*=.78;
    }
    const finial=detail?.31:.184;
    put('pole',x,y+w*finial*.56,z,.208,w*finial,.208,bronze,brass);
    put('ball',x,y+w*finial,z,.581,.828,.581,detail?light:gold,detail?1:0);
    if(detail)halo(x,y+w*finial,z,3.68);
  }
  // Frame only the local market with galleries. The palace belongs to the main avenue.
  for(const s of [-1,1]){
    const z=s*79;
    for(const side of [-1,1])hall(side*10,0,z,10.4,4,true);
    box(0,7,z,17,.87,4,timber);box(0,7.45,z,17,.16,4.2,gold,1);
    for(let j=-4;j<=4;j++)box(j*1.72,9,z,.26,3,.26,red);
    roof(0,10.6,z,18,2.8,5);
    for(let j=-3;j<=3;j++)lantern(j*2,6.11,z-s*1.84,.83);
  }
  // Small sculpted figures keep an open path along the street centre.
  const visitors=[];
  function visitor(x,z,angle,scale,coat,skirt) {
    visitors.push({x:x+origin.x,z});
    const s=sin(angle),c=cos(angle);
    function part(type,a,b,h,w,l,d,color,tilt=0) {
      if(type==='ball')type='bead';
      put(type,x+(a*c+b*s)*scale,h*scale,z+(b*c-a*s)*scale,
        w*scale,l*scale,d*scale,color,0,angle,tilt);
    }
    const hair=0x171324;
    part('skirt',0,0,.54,.62,1.02,.51,skirt);
    part('skirt',0,0,.119,.599,.047,.5,gold);
    part('ball',0,0,1.16,.405,.6,.31,coat);
    part('pole',0,0,1.035,.363,.103,.312,0xb46839);
    part('pole',0,0,1.463,.115,.19,.113,0xc88765);
    part('ball',0,.025,1.62,.255,.318,.248,0xf1b692);
    part('ball',0,-.036,1.665,.289,.295,.278,hair);
    part('ball',0,-.102,1.806,.173,.184,.175,hair);
    part('ball',0,.108,1.716,.206,.071,.064,hair,.25);
    part('ball',0,.144,1.558,.044,.012,.014,0x9b4036);
    part('box',.073,.155,.83,.068,.44,.035,0xc67437,.16);
    part('box',-.08,.153,.87,.041,.36,.025,light,-.14);
    if(sin(z)>.18)part('ball',0,-.153,1.434,.234,.59,.151,hair);
    part('pole',0,-.109,1.779,.16,.028,.157,gold);
    for(const q of [-1,1]){
      part('ball',q*.052,.138,1.627,.025,.029,.018,hair);
      part('box',q*.052,.14,1.657,.039,.007,.007,hair,-q*.08);
      part('ball',q*.12,.038,1.564,.027,.068,.03,gold);
      part('ball',q*.196,.028,1.204,.207,.414,.23,coat,q*.23);
      part('skirt',q*.213,.13,.991,.228,.46,.262,coat,-q*.19);
      part('box',q*.061,.15,1.232,.039,.308,.025,light,-q*.44);
      part('ball',q*.091,.052,.061,.119,.12,.225,hair);
    }
    if(rand()<.44){
      part('pole',.236,-.066,1.826,.037,.95,.037,timber);
      part('cone',.236,-.066,2.221,1.51,.318,1.51,rand()>.45?0xb12124:0xe99e58);
      part('pole',.236,-.066,2.379,.059,.115,.06,gold);
    }
  }
  const robes=[0x2c394a,0x963133,0x1d4651,0xd59b71,0x47203a,0x22223a,0x65658b];
  for(let i=0;i<76;i++){
    const z=-68+i*1.77;
    const x=(rand()>.5?1:-1)*(2.12+rand()*1.72);
    if(abs(z-37)<3)continue;
    const a=rand()*pi*2;
    visitor(x,z,a,.89+rand()*.15,robes[i%7],robes[(i+4)%7]);
    if(rand()<.47)visitor(Math.sign(x)*Math.max(1.84,abs(x)*.65),z+.64,a+1.2,.95,robes[(i+1)%7],robes[i%7]);
  }
  const fish=createFishLantern({put,beam,halo});
  fish(-6.4,16.4,7,2.13,1);
  fish(10,15,-19,2.4,-1);
  fish(5,25,55,3,1);
  fish(-11,34,-70,4,1);
  fish(14,31,-80,3.4,-1);
  // Distant floating wish lights.
  for(let i=0;i<380;i++){
    const x=rand()*218-109,y=9+rand()**2*96,z=rand()*310-155;
    const r=.24+rand()*.65,h=skyLanternHeight(x+origin.x,y,z);
    put('pole',x,h,z,r,r*1.4,r,light,5);halo(x,h,z,r*5,0xee6413);
  }
  origin.x=0;
  const {patch}=surfaceBuilder(T,geo,festivalShapes);
  const cityKit={T,geo:court.shapes,patch,put,box,beam,halo,hall,roof,fish,rand,wood,stone,plaster,brass,plan:outerCity,origin,nameBoard};
  buildAvenue(cityKit);
  const night=cityNightLens(T,skin,noise,panes);
  const nearby=createCityDetails(T,scene,geo,surface,glow,setDetail,cityKit,night);
  buildOuterCity({...cityKit,near:nearby.near,frontage:nearby.frontage,landmark:nearby.landmark});
  for(const [name,shape] of Object.entries(court.shapes)){
    if(geo[name])throw Error('Duplicate city geometry: '+name);
    geo[name]=shape;
  }
  finish();
  const boards=new T.BufferGeometry();
  boards.setAttribute('position',new T.Float32BufferAttribute(signs,3));
  boards.setAttribute('uv',new T.Float32BufferAttribute(labels,2));
  boards.setIndex(indices);
  scene.add(new T.Mesh(boards,plaque));

  for(const mesh of scene.children)setDetail(mesh);
  // Three.js calls the scene hooks, but a Group has no draw of its own.
  // Forward each lens to the loaded batches so their tight bounding boxes
  // can discard a whole row behind the eye, including in the reflection.
  for(const event of ['onBeforeRender','onAfterRender']){
    const outer=scene[event];
    scene[event]=function(renderer,world,camera){
      outer.call(this,renderer,world,camera);
      for(const node of scene.children)
        if(node.isGroup&&node.visible)node[event](renderer,world,camera);
    };
  }

  // Render a quarter-size mirror into a reusable buffer; stone joints break up the reflection.
  const mirror=new T.WebGLRenderTarget(384,216);
  const plan=cityGroundPlan(T,scene,nearby.pools);
  const ground=new T.Mesh(cityTerrain(T),new T.ShaderMaterial({
    uniforms:{grain:{value:grain},plan:{value:plan},reflection:{value:mirror.texture},
      nearWater:night.strength,size:{value:new T.Vector2()}},
    vertexShader:`varying vec3 pos;
      void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:noise+`
      uniform vec2 size;
      uniform sampler2D reflection, plan;
      uniform float nearWater;
      varying vec3 pos;
      void main(){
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
  // Match the city plan and the two original wet street sections.
  const strip=(x0,z0,x1,z1)=>new T.Box3(new T.Vector3(x0,-.01,z0),new T.Vector3(x1,.01,z1));
  ground.userData.reflectors=[
    strip(marketX-12,-80,marketX+12,80),
    strip(-17,-248,17,CHANGAN.southGate),
    ...outerCity.water.map(bounds=>strip(...bounds))
  ];
  const water=createWaterRenderer(T,scene,ground,mirror,[map,panes,buildingMaps,grain,plan,drum,trees.sprig,...court.textures],night);
  // All water heights share the one reflection buffer. Only the plane
  // in the current room is sampled, including during subpixel refinement.
  for(const room of nearby.interiors){
    const pool=room.water(T,mirror,noise,grain);
    pool.layers.set(room.layer);
    room.renderer=createWaterRenderer(T,scene,pool,mirror,[],night);
  }
  return {
    draw(renderer,camera,...args){
      nearby.update(camera);
      const room=nearby.interiors.find(o=>o.bounds.containsPoint(camera.position));
      if(!room)return water.draw(renderer,camera,...args);
      const mask=camera.layers.mask;
      camera.layers.set(room.layer);
      try{return room.renderer.draw(renderer,camera,...args)}
      finally{camera.layers.mask=mask}
    },
    dispose(){
      nearby.dispose();
      shingle.dispose();
      water.dispose();
    },
    avoidVisitors(pos){
      for(const v of visitors){
        const dx=pos.x-v.x,dz=pos.z-v.z;
        const d=Math.hypot(dx,dz);
        if(d<.68 && d>0){
          pos.x=v.x+dx*.68/d;
          pos.z=v.z+dz*.68/d;
        }
      }
    }
  };
}
