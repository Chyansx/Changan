/* Scene-linear architectural surfaces, sky and reflected water. */
// Repeated pieces share vertices, but a bracket in shadow and an identical
// bracket on the outside face may receive very different ambient light.
// Index by instance and vertex. There is no per-frame texture update.
function attachRoomContact(T,scene,materials,pack){
  const raw=materialBytes(pack.data);
  const width=1024,height=Math.ceil(raw.length/width);
  const bytes=new Uint8Array(width*height);
  bytes.set(raw);
  let offset=0,group=0;
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh||mesh.name==='glow')continue;
    const geometry=mesh.geometry,size=geometry.attributes.position.count;
    if(pack.parts[group++]!==mesh.name+'/'+mesh.count+'/'+size)
      throw Error('Rebuild room contact after changing '+mesh.name);
    const starts=new Float32Array(mesh.count);
    for(let i=0;i<mesh.count;i++){starts[i]=offset;offset+=size}
    geometry.setAttribute('contactStart',new T.InstancedBufferAttribute(starts,1));
  }
  if(offset!==raw.length||group!==pack.parts.length)throw Error('Incomplete room contact');
  const texture=new T.DataTexture(bytes,width,height,T.RedFormat);
  texture.needsUpdate=true;
  materials.textures.push(texture);
  for(const m of [materials.solid,materials.sheet])m.uniforms.contactAtlas={value:texture};
}

// Deposit the light at the actual centres of the lamps
// when the room is entered. One filtered 3D sample returns the local light
// and the weighted direction to its sources, even between adjacent lamps.
const roomLanternField=stagedBuilding(function* (T,scene,{cells:[w,h,d],origin:[X,Y,Z],step,range,emitters=[46],centreMeshes=false}){
  // One sample stores the resultant direction in RGB and total energy in A.
  const data=new Uint8Array(w*h*d*4);
  for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=data[i+2]=128;
  const m=new T.Matrix4(),centre=new T.Vector3(),size=new T.Vector3();
  const {ceil,floor,max,min,round,sqrt}=Math;
  let visits=0;
  for(const part of scene.children){
    if(!part.isInstancedMesh)continue;
    const kinds=part.geometry.attributes.kind;
    for(let j=0;j<part.count;j++){
      if(!emitters.includes(kinds.getX(j)))continue;
      part.getMatrixAt(j,m);
      if(centreMeshes){
        // A sweep may have its origin at the base of its post or whole
        // shop, distinct from the actual centre of the glowing part.
        if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
        part.geometry.boundingBox.getCenter(centre).applyMatrix4(m);
      }else centre.setFromMatrixPosition(m);
      const {x,y,z}=centre;
      size.setFromMatrixScale(m);
      const radius=range(y,size,part.name);
      if(radius<=0)continue;
      const reach=ceil(radius/step),k=radius*.164,limit=radius*radius;
      const a=(x-X)/step-.5,b=(y-Y)/step-.5,c=(z-Z)/step-.5;
      const u0=max(0,floor(a)-reach),u1=min(w,ceil(a+reach));
      const v0=max(0,floor(b)-reach),v1=min(h,ceil(b+reach));
      if(u1<=u0||v1<=v0)continue;
      for(let l=max(0,floor(c)-reach);l<d&&l<c+reach;l++){
        for(let v=v0;v<v1;v++){
          const dy=(b-v)*step,dz=(c-l)*step,yy=dy*dy,zz=dz*dz;
          if(yy+zz>=limit)continue;
          for(let u=u0;u<u1;u++){
            const i=4*((l*h+v)*w+u);
            if(data[i+3]===255)continue;
            const dx=(a-u)*step,r2=dx*dx+yy+zz;
            if(r2>=limit)continue;
            const value=229*(1-r2/limit)**2/(1+r2/(k*k));
            const energy=min(255-data[i+3],round(value));
            if(!energy)continue;
            const s=.455*energy/sqrt(r2+.006);
            data[i]+=round(dx*s);data[i+1]+=round(dy*s);data[i+2]+=round(dz*s);
            data[i+3]+=energy;
          }
        }
        visits+=(u1-u0)*(v1-v0);
        if(visits>=120000){visits=0;yield}
      }
    }
  }
  const field=new T.Data3DTexture(data,w,h,d);
  field.magFilter=field.minFilter=T.LinearFilter;
  field.needsUpdate=true;
  return field;
});

function architecturalPlaque(T,labels,width=1024){
  const titles=Array.isArray(labels)?labels:[labels];
  // A calligraphic sign on a real three-dimensional frame. No external fonts or images.
  const plaque=document.createElement('canvas');
  plaque.width=width;plaque.height=width*9/32*titles.length;
  const pen=plaque.getContext('2d');
  pen.scale(width/1024,width/1024);
  const {indigo:ink,gold:leaf}=signPigment;
  for(const title of titles){
    pen.fillStyle=ink;
    pen.fillRect(0,0,1024,288);
    pen.lineWidth=5;
    pen.strokeStyle=leaf;
    pen.strokeRect(14,14,996,260);
    pen.lineWidth=2;pen.strokeRect(25,25,974,238);
    for(const x of [27,997])for(const y of [27,261]){
      pen.save();pen.translate(x,y);pen.scale(x>512?-1:1,y>144?-1:1);
      pen.strokeRect(0,0,44,44);pen.strokeRect(0,0,25,25);pen.restore();
    }
    pen.textBaseline='middle';pen.textAlign='center';pen.fillStyle=leaf;
    pen.font='181px STXingkai, STKaiti, KaiTi, serif';
    const spacing=856/title.length;
    [...title].forEach((char,i)=>signCharacter(pen,char,84+spacing*(i+.5),144));
    pen.translate(0,288);
  }
  const sign = new T.CanvasTexture(plaque);
  sign.anisotropy=4;
  return sign;
}

function watersideMaterials(T,scene,{lighting,lattice},bridgeLights,profile){
  const grain=createSurfaceGrain(T);

  const noise = `
    uniform sampler2D grain;
    ${profile?.environmentShader??''}
    float n(vec2 p){return texture(grain,(p+.5)/256.).r;}
    float fBm(vec2 uv){
      return n(uv)*.47+n(uv*2.13)*.28+n(uv*4.27)*.15+n(uv*8.9)*.07+n(uv*16.2)*.03;
    }
    const vec3 horizon = vec3(${profile?.horizon??'.048,.063,.104'});
    const vec3 moonDir = vec3(${profile?.moonDir??'-.62,.221,-.731'});
  `;

  const sky = new T.Mesh(new T.SphereGeometry(540, 40, 24), new T.ShaderMaterial({
    uniforms:{grain:{value:grain},...profile?.environment},
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:noise+`
      varying vec3 ray;
      // Lunar albedo in a tangent frame. The larger, darker maria and
      // the fine regolith stay registered to the sphere as the eye moves.
      vec3 lunar(vec3 d,float veil){
        vec3 M=normalize(moonDir),east=normalize(cross(M,vec3(0.,1.,0.)));
        vec2 p=vec2(dot(d,east),dot(d,cross(east,M)))/.0375;
        vec3 normal=vec3(p,sqrt(max(0.,1.-dot(p,p))));
        vec2 q=p*2.75+normal.z*vec2(-.62,.34)+16.;
        float rock=fBm(q*5.)-.5;
        float seas=fBm(q+rock*.62)+.094*p.y+.05*p.x+.182*rock;
        float maria=smoothstep(.487,.65,seas);
        float limb=smoothstep(-.15,.485,dot(normal,vec3(-.19,.32,.926)));
        float albedo=(1.11-.648*maria+.52*rock)*(.46+.54*limb);
        vec3 col=mix(vec3(.945,.945,.881),vec3(.534,.811,1.31),.23+.61*maria);
        return col*albedo*(1.-veil*.27);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=max(d.y,0.);
        float r=distance(d,normalize(moonDir));
        vec2 bearing=normalize(d.xz+vec2(.00001));
        ${profile?.sky??`vec3 sky=mix(vec3(.264,.123,.119),vec3(.006,.028,.087),smoothstep(.01,.22,h));
        sky=mix(sky,vec3(.001,.004,.016),smoothstep(.19,.64,h));
        float twilight=exp(-abs(d.y-.078)*21.);
        sky+=vec3(.143,.047,.017)*twilight;
        vec2 uv=d.xz/(.22+h);
        float star=n(floor(uv*455.));
        sky+=vec3(.39,.51,.77)*step(.991,star)*
          (1.-smoothstep(.05,.35,length(fract(uv*455.)-.5)))*smoothstep(.08,.46,h);
        float width=max(.00019,.65*fwidth(r));
        float disk=1.-smoothstep(.0375-width,.0375+width,r);
        vec2 q=uv*4.1+vec2(14.26,8.71);
        float cl=fBm(q+fBm(q*.73)*1.35);
        float wisps=smoothstep(.484,.796,cl+.083*fBm(q*3.6));
        float silver=exp(-r*5.9);
        float corona=exp(-abs(r-.0375)*108.);
        sky+=vec3(.041,.126,.241)*(silver+.392*corona+1.09*exp(-r*22.));
        vec3 cloud=mix(vec3(.29,.132,.123),vec3(.045,.081,.165),smoothstep(.064,.267,h));
        sky=mix(sky,cloud+vec3(.123,.183,.261)*silver,wisps*.62);
        sky=mix(sky,lunar(d,wisps),disk);`}
        ${profile?.skyline??`// Let the valley fill with haze at exactly the same density and
        // colour as the end of the water plane, even in a high-angle shot.
        for(int j=0;j<4;j++){
          float f=float(j);
          vec2 land=bearing*(6.+f*2.7)+f*34.;
          float ridge=(.217-f*.046)*(.055+fBm(land)*.96+.138*n(land*8.))
            +.007*n(land*24.);
          ridge=min(.19,ridge);
          float valley=1.-smoothstep(.0,.063,max(0.,ridge-d.y));
          vec3 col=mix(vec3(.073,.078,.166),vec3(.009,.017,.047),f*.326);
          col+=vec3(.102,.042,.03)*twilight*(.226+valley*.74)*(1.-f*.272);
          col+=silver*vec3(.028,.076,.133)*(.26+.74*valley);
          sky=mix(sky,col,1.-smoothstep(ridge-.004,ridge+.002,d.y));
        }
        sky=mix(horizon,sky,smoothstep(-.006,.071,d.y));`}
        gl_FragColor=vec4(sky,1.);
      }`
  }));
  // Draw after the opaque scenery so only unobstructed pixels shade the sky.
  sky.renderOrder=10;
  sky.frustumCulled=false;
  scene.userData.sky=sky;
  scene.add(sky);

  const sign=architecturalPlaque(T,profile?.title??'長樂水榭');
  const ornament=(profile?.ornament??pavilionOrnament)(T);
  // Both sidedness settings use exactly the same WebGL 2 program. Keep
  // culling in renderer state so we only compile the surface shader once.
  const buildingMaps=buildingFinishes(T,undefined,profile?.extraFinishes);
  const probes=(profile?.probes??['pavilion']).map(key=>buildingReflection(T,key));
  const surface={
    glslVersion:T.GLSL3,
    ...(profile?.bakedContact&&{defaultAttributeValues:{openness:[1]}}),
    uniforms:{...lighting,...profile?.environment,roomLight:{value:probes[0]},otherLight:{value:probes[1]},
      buildingMaps:{value:buildingMaps},grain:{value:grain},plaque:{value:sign},ornament:{value:ornament},
      ...(profile?.uniforms??{bridgeLights:{value:bridgeLights}})},
    vertexShader:`
      precision highp float;
      uniform mat4 projectionMatrix,viewMatrix;
      in mat4 instanceMatrix;
      in vec3 instanceColor,position,normal;
      in vec2 uv;
      in float kind;
      ${profile?.bakedContact?'in float openness; out float skyAccess;':''}
      ${profile?.contactAtlas?'in float contactStart; uniform sampler2D contactAtlas; out float skyAccess;':''}
      ${profile?.stockCoordinates?'out vec4 stock; flat out vec2 stockOrigin;':''}
      out vec3 P,N,color;
      out vec2 st,panelSize;
      flat out float mode;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        mat3 m=mat3(instanceMatrix);
        // Non-uniform scale is used on columns, wood carvings and lamps.
        vec3 span=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
        N=normalize(m*(normal/span));
        panelSize=sqrt(abs(normal.x)>.7?span.zy:abs(normal.y)>.7?span.xz:span.xy);
        ${profile?.stockCoordinates?`
          // Fibre runs along the longest dimension of each piece. Project
          // in metres, so rotating a beam also rotates its growth rings.
          vec3 q=position*sqrt(span);
          stock=span.y>max(span.x,span.z)?vec4(q.yzx,abs(normal.y)):
            span.z>span.x?vec4(q.zxy,abs(normal.z)):vec4(q,abs(normal.x));
          // Shells, bundles of reeds and swept rails are modelled in
          // metres at unit scale. They have no common sawn end plane.
          float biggest=max(span.x,max(span.y,span.z));
          float second=max(min(span.x,span.z),min(max(span.x,span.z),span.y));
          stock.w*=smoothstep(1.48*second,2.24*second,biggest)*(1.-smoothstep(.143,.359,second));
          stockOrigin=instanceMatrix[3].xz+vec2(.73,-.37)*instanceMatrix[3].y;
          ${profile.stockMapping??''}
        `:''}
        P=p.xyz;
        color=instanceColor;mode=kind;st=uv;
        ${profile?.bakedContact?'skyAccess=openness;':''}
        ${profile?.contactAtlas?`
          int i=int(contactStart)+gl_VertexID;
          int row=textureSize(contactAtlas,0).x;
          skyAccess=texelFetch(contactAtlas,ivec2(i%row,i/row),0).r;
        `:''}
        gl_Position=projectionMatrix*viewMatrix*p;
      }`
  };
  const fragment=customSurface=>`
      precision highp float;
      precision highp sampler2D;
      uniform vec3 cameraPosition;
      out vec4 surfaceColor;
      ${noise}
      ${lattice?.shader??''}
      uniform sampler2D plaque,ornament;
      ${finishShader}
      uniform highp sampler2DShadow moonMap,keyMap;
      uniform mat4 moonSpace,keySpace;
      uniform vec3 moonLight,keyLight;
      ${profile?.declarations??`uniform vec3 bridgeLights[${bridgeLights.length}];`}
      in vec3 P,N,color;
      ${profile?.bakedContact||profile?.contactAtlas?'in float skyAccess;':''}
      ${profile?.stockCoordinates?'in vec4 stock; flat in vec2 stockOrigin;':''}
      in vec2 st,panelSize;
      flat in float mode;
      ${tasselFinish}
      ${reflectedFinish(profile?.probeBlend)}
      const float PI=3.14159265;
      const vec3 flame=vec3(1.,.333,.082);
      const vec3 cobalt=vec3(.148,.304,.576);
      float sat(float f){return clamp(f,0.,1.);}
      float sq(float x){return x*x;}
      float fifth(float x){return sq(sq(x))*x;}
      float falloff(vec3 p){return 1./(1.+dot(p,p));}
      vec3 stamp(vec2 cell,vec2 uv){
        vec2 coord=(cell+.006+.988*fract(uv))/3.;
        return textureGrad(ornament,coord,dFdx(uv)*.3293,dFdy(uv)*.3293).rgb;
      }
      vec3 inlay(vec3 substrate,vec3 mask,inout float metal,inout float rough){
        metal=mix(metal,.89,mask.r);
        rough=mix(rough,.287,mask.r);
        vec3 surface=mix(substrate,vec3(.018,.202,.18),mask.g);
        return mix(surface,vec3(.968,.535,.131),mask.r)*(1.-.47*mask.b);
      }
      // World-space gradient of the millimetre-scale relief. The derivative
      // basis follows curved surfaces as well as mirrored decorative panels.
      vec3 embossed(vec3 normal,float relief){
        vec3 dx=dFdx(P),dy=dFdy(P);
        vec3 x=cross(dy,normal),y=cross(normal,dx);
        float det=dot(dx,x);
        vec3 g=(dFdx(relief)*x+dFdy(relief)*y)*sign(det)/max(abs(det),.0000001);
        return normalize(normal-clamp(g,vec3(-.62),vec3(.62)));
      }

      // Integrate narrow ribs over a pixel, then keep just their average
      // shadow when the spacing falls below two pixels.
      float lampRib(float turns,float radius){
        float pixel=fwidth(turns);
        float halfWidth=max(radius,.5*pixel);
        float feather=max(.52*radius,.5*pixel);
        float d=abs(fract(turns+.5)-.5);
        float cover=1.-smoothstep(halfWidth-feather,halfWidth+feather,d);
        return mix(cover*radius/halfWidth,2.*radius,smoothstep(.21,.53,pixel));
      }
      // Resolve warp and weft separately on oblique views of a curved sheet.
      float wovenSilk(vec2 turns){
        vec2 fade=1.-smoothstep(vec2(.16),vec2(.49),fwidth(turns));
        vec2 yarn=cos(turns*(2.*PI))*fade;
        return .47*yarn.x+.32*yarn.y+.21*yarn.x*yarn.y;
      }

      // Gilt yarn carries dyed fibre below a narrow metallic winding. Only
      // the winding should reach the brass inlay pass and its sharp glints.
      void wovenGold(float yarn,inout vec3 pigment,inout vec3 trim,inout float roughness){
        pigment=mix(pigment,vec3(.874,.437,.112),.721*trim.r)*(1.+.144*yarn);
        roughness=.674-.084*trim.r-.038*yarn;
        trim.r*=.317;
      }

      float visibility(highp sampler2DShadow depth,mat4 lightSpace,vec3 world,float radius){
        vec4 projected=lightSpace*vec4(world,1.);
        vec3 s=projected.xyz/projected.w;
        if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
        s.z-=.00021;
        if(cameraPosition.y<${profile?.waterY??0}.)return textureLod(depth,s,0.);
        // Fixed taps also work on drivers that cannot take texture derivatives
        // in a non-uniform shadow-sampling loop.
        float cover=textureLod(depth,s,0.);
        cover+=textureLod(depth,s+radius*vec3(.32,.12,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(-.45,.18,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(.25,-.54,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(.20,.66,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(-.66,-.41,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(.83,-.16,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(-.55,.73,0.),0.);
        cover+=textureLod(depth,s+radius*vec3(-.09,-.97,0.),0.);
        return cover/9.;
      }

      ${buildingBRDF}
      ${profile?.shade??`vec3 shade(vec3 albedo,vec3 N,vec3 V,float rough,float metal,float polish){
        vec3 a=albedo*(1.-metal*.94),f0=mix(vec3(.041),albedo,metal);
        vec3 p=P;p.z=abs(p.z);
        float upper=step(7.53,p.y);
        float floorY=mix(1.36,7.62,upper);
        float h=p.y-floorY;
        float row=mix(5.05,4.24,upper);
        float col=mix(10.5,7.,upper);
        float side=p.z-row;
        float edge=max(side-1.41,abs(p.x)-col-1.41);
        float under=(1.-smoothstep(-.5,1.1,edge))*(1.-smoothstep(4.2,4.9,h));
        float arc=under*step(.8,p.y);
        float x=mod(p.x+1.75,3.5)-1.75;
        float post=length(vec2(x,side));
        float ground=smoothstep(.19,1.,post+abs(h)*1.51);
        float occ=mix(1.,.22+.78*ground,arc);
        occ*=1.-arc*.39*smoothstep(2.75,4.06,h);
        vec3 push=N*(.018+.024*(1.-sat(dot(N,moonLight))));
        float moon=visibility(moonMap,moonSpace,P+push,.00107);
        vec3 K=keyLight-P;
        float key=visibility(keyMap,keySpace,P+N*.037,.00125);
        float keyPower=key*min(1.9,243./(45.+dot(K,K)));
        vec3 R=reflect(-V,N);
        float edgeGlint=fifth(1.-sat(dot(N,V)));
        vec3 env=cobalt*(.036+.27*smoothstep(-.2,.79,R.y))*(1.-.68*arc);
        env+=flame*(.07+.17*arc)*exp(-abs(R.y+.11)*6.);
        env+=vec3(.34,.55,.87)*sq(sat(dot(R,moonLight)))*moon*.47;
        env=surroundings(env,R,rough,polish)*mix(1.,1.+.84*arc,polish);
        vec3 skyLight=(a*vec3(.087,.137,.236)*(.62+.42*N.y)+
          env*mix(f0,vec3(1.),edgeGlint*.84))*(1.-.71*arc);
        vec3 c=skyLight+brdf(moonLight,V,N,a,f0,rough)*vec3(.36,.684,1.38)*moon;
        c+=brdf(normalize(K),V,N,a,f0,rough+.056)*vec3(.91,.451,.167)*keyPower;
        vec3 lamp=vec3(-x,mix(4.57,10.25,upper)-p.y,mix(6.6,5.34,upper)-p.z);
        vec3 windowLight=vec3(clamp(p.x,-col,col)-p.x,1.984-h,mix(3.32,2.75,upper)-p.z);
        float pane=falloff(windowLight*.878);
        pane*=.82+.18*cos(.881*p.x);
        lamp.z*=sign(P.z);windowLight.z*=sign(P.z);
        vec3 honey=mix(vec3(1.,.248,.041),flame,upper);
        float lantern=falloff(lamp*1.27)*(1.-smoothstep(col,col+3.,abs(p.x)));
        c+=brdf(normalize(lamp),V,N,a,f0,max(rough,.41))*honey*lantern*4.21;
        c+=brdf(normalize(windowLight),V,N,a,f0,max(rough,.46))*flame*1.73*pane;
        c+=(a+f0*.31)*flame*(pane*.249+lantern*.295+.04*arc);
        if(arc>0.&&P.z>windowPlane.x&&upper<.5){
          float lit=transmitted(P,1.217);
          c+=brdf(normalize(-beamAxis),V,N,a,f0,rough)*vec3(2.21,.975,.267)*lit;
          // Cool, grazing light from the open side and its reflection on the
          // polished boards. The shadowed side still reads against the silk.
          float open=smoothstep(3.38,5.95,p.z);
          float strip=.56+.44*sin(2.13*P.x+.67*P.z);
          c+=brdf(normalize(vec3(.38,.37,1.)),V,N,a,f0,rough+.069)*
            vec3(.06,.351,.867)*open*strip;
          c+=vec3(.011,.071,.142)*open*edgeGlint*sat(N.z+.21);
        }
        vec3 gem=vec3(0.,3.12,11.18)-P;
        vec3 canopy=vec3(0.,4.972,7.446)-P;
        float cyan=falloff(.87*gem);
        float amber=falloff(.7*canopy);
        c+=brdf(normalize(gem),V,N,a,f0,max(rough,.356))*vec3(.096,1.54,2.35)*cyan;
        c+=brdf(normalize(canopy),V,N,a,f0,max(rough,.42))*flame*3.18*amber;
        c+=(a+f0*.15)*flame*amber*.21;
        if(abs(p.x)>11.8&&p.z<10.&&p.y<9.){
          float index=(abs(p.x)-bridgeLights[0].x)/(bridgeLights[1].x-bridgeLights[0].x);
          vec3 nearest=bridgeLights[int(clamp(floor(index+.5),0.,${bridgeLights.length-1}.))];
          vec3 toLight=nearest*vec3(sign(P.x),1.,sign(P.z))-P;
          float pool=falloff(toLight*.929)*(1.-smoothstep(2.56,5.,length(toLight)));
          c+=brdf(normalize(toLight),V,N,a,f0,max(rough,.418))*flame*3.02*pool;
        }
        return c*occ;
      }
      vec3 haze(vec3 c,float dist,float emitter){
        float shore=smoothstep(30.,64.,length(P.xz));
        float density=.0038*max(0.,dist-13.)+shore*.0106*max(0.,dist-21.);
        float layer=exp(-abs(P.y-3.)*.153);
        vec3 air=vec3(.017,.035,.078)+layer*vec3(.069,.033,.025);
        float trans=exp(-density);
        vec3 fogged=c*pow(trans,1.-.17*emitter)+air*(1.-trans);
        return mix(fogged,horizon,smoothstep(95.,247.,dist));
      }`}

      void main(){
        ${profile?'if(P.y<reflectionLevel)discard;':''}
        vec3 V=normalize(cameraPosition-P);
        vec3 nn=normalize(N);
        if(dot(nn,V)<0.)nn=-nn;
        float dist=length(cameraPosition-P);
        vec3 base=color*color;
        vec3 glow=vec3(0.);
        vec2 q=P.xz+P.y*vec2(.412,-1.65);
        float grainFine=n(q*127.);
        float small=.63*n(q*3.)+.37*n(q*11.4);
        float rough=.46,metal=0.;
        float relief=0.;
        vec3 mask=vec3(0.);
        bool lit=true;
        float finishLayer=-1.,finishStrength=1.;

        ${customSurface??`if(mode<-.5){
          float thread=silkFibre(st,grainFine);
          base*=thread;
          glow=.073*sqrt(base)*sq(1.-sat(dot(nn,V)));
          rough=.741;
          relief=.00064*thread;
        }else{
        ${profile?.surfaces??''}if(mode<.5){
          finishLayer=WOOD;
          vec2 g=abs(nn.y)>.74?P.xz:vec2(P.x+P.z,P.y);
          bool vertical=abs(nn.y)<.45&&length(P.xz)<14.&&abs(P.z)<5.5;
          if(vertical)g=g.yx;
          float wood=n(g*vec2(2.4,53.)+small*2.)*.68+n(g*vec2(2.1,151.))*.32;
          base*=.52+.51*wood+.28*small;
          rough=.362+.17*wood;
          relief=.00056*wood;
          if(nn.y>.97&&P.y>1.643&&P.y<1.66&&length(P.xz-vec2(0.,10.92))<4.83){
            vec2 motif=(P.xz-vec2(0.,10.92))/9.664+.5;
            mask=stamp(vec2(0.,2.),motif)*.762;
            base*=.632;
          }
          if(abs(P.y-1.36)<.014&&nn.y>.7){
            float board=P.z*3.42;
            float seam=abs(fract(board)-.5);
            float stagger=n(vec2(floor(board),31.));
            float joint=abs(fract(P.x*.294+stagger)-.5);
            float fibre=n(P.xz*vec2(4.,93.)+vec2(13.*stagger,small*1.381));
            float stain=n(P.xz*vec2(.42,5.1)+stagger*7.);
            base*=.76+.33*stagger;
            base*=.587+.328*stain+.214*fibre;
            base*=1.-.7*smoothstep(.469,.493,seam)-.41*smoothstep(.496,.5,joint);
            nn.z+=.18*sign(fract(board)-.5)*smoothstep(.45,.49,seam);
            relief+=.00084*fibre+.00039*grainFine;
            rough=.231+.078*wood+.108*stain;
          }
        }else if(mode<1.5){
          glow=vec3(1.68,1.05,.67)*base;
          lit=false;
        }else if(mode<2.5){
          finishLayer=BRASS;
          float stain=smoothstep(.61,.85,small+.14*(grainFine-.5));
          base=mix(base,vec3(.108,.091,.044),.61*stain)*(.73+.47*small);
          metal=.91;rough=.246+.177*stain+.046*grainFine;
          relief=.00055*(grainFine+stain*2.);
        }else if(mode<3.5){
          // Worn ceramic glaze. Average the course lines and broaden
          // the highlight before ridges shrink below a screen pixel.
          vec2 uv=st;
          vec2 detail=1.-smoothstep(vec2(.17),vec2(.77),fwidth(uv));
          float rib=.5+.5*cos(uv.x*6.283185)*detail.x;
          float tile=mix(.5,n(floor(uv+vec2(.5,0.))),min(detail.x,detail.y));
          float row=fract(uv.y+.03*rib);
          float lip=smoothstep(.64,1.,row);
          float temper=n(P.xz*.813+P.y*.317);
          base=vec3(.019,.058,.073)*(.457+.38*rib+.58*tile+.106*temper);
          base*=mix(.936,.27+.73*smoothstep(.01,.154,row),detail.y);
          base+=vec3(.019,.019,.012)*(1.-temper)*lip*detail.y;
          relief=.0072*lip*detail.y+.0012*grainFine;
          rough=.309+.197*tile+.129*(1.-detail.x);
          metal=.071;
        }else if(mode<4.5){
          // Quarter seams sit over a rib on both the 20-rib lampion and
          // the 16-rib canopy. Each wire also casts a wider, softer shadow.
          float overlap=lampRib(st.x*4.,.012);
          float hoop=lampRib(st.y*18.+.09*(small-.5),.078);
          float seam=lampRib(st.x*4.,.036);
          float nearSilk=1.-smoothstep(.014,.062,fwidth(st.y));
          float hem=1.-smoothstep(.01,.092,min(st.y,1.-st.y));
          float slub=n(st*vec2(256.,11.)+.47*small)-.5;
          float yarn=wovenSilk(st*vec2(256.,96.)+.26*slub);
          float density=1.+.158*(grainFine-.5)+.155*slub+.086*yarn+.143*(small-.5);
          // The brightest part belongs to the flame, with only a broad
          // roll-off from the longer path through silk around the sides.
          float face=sat(dot(nn,V));
          float axial=sin(PI*st.y);
          float core=mix(sq(sq(face)),(.34+.49*sq(face))*(.53+.47*axial),nearSilk);
          vec3 gild=stamp(vec2(2.,0.),st*vec2(6.,1.));
          glow=(base*vec3(1.27,.74,.47)+vec3(1.42,.39,.049)*core)*(.33+.66*axial);
          glow*=density*(.946-.154*hoop-.238*overlap-.126*seam-.22*hem*nearSilk);
          glow=mix(glow,vec3(.35,.106,.011)*density,.79*gild.r);
          glow*=1.-gild.g*.52;
          lit=false;
        }else if(mode<5.5){
          // Box faces unwrap separately. Size the lap and laid fibres in
          // metres, from the small bridge lights up to the casement paper.
          vec2 pos=st*panelSize;
          vec2 edge=min(st,1.-st)*panelSize;
          float margin=min(edge.x,edge.y);
          float lap=1.-smoothstep(.009,.054,margin);
          float nearPaper=1.-smoothstep(.013,.064,fwidth(margin));
          float pulp=n(pos*vec2(17.,44.)+.71*small)-.5;
          float fibre=n(pos*vec2(153.,12.)+.91*pulp)-.5;
          float laid=lampRib(pos.y*69.+.12*pulp,.096);
          float density=1.+.151*(grainFine-.5)+.146*pulp+.137*fibre+.093*(small-.5);
          density*=1.-nearPaper*(.23*lap+.083*(laid-.192));
          float wick=sat(sin(PI*st.x)*sin(PI*st.y));
          float variation=.43+.55*n(P.xz*vec2(.58,.48)+P.y*.19);
          glow=base*vec3(1.32,1.04,.75)*(.3+.97*wick)*variation;
          glow*=density*mix(vec3(1.,.887,.78),vec3(1.,1.068,1.14),wick);
          if(length(P.xz)>12.5){
            glow*=2.53;
            if(P.y<7.)glow*=1.-.668*stamp(vec2(2.,0.),st).r;
          }
          else{
            vec2 paperUV=vec2((P.x+P.z)/3.5,P.y/3.28);
            vec3 dye=stamp(vec2(1.,1.),paperUV);
            glow*=1.-.67*dye.b;
            glow+=dye.r*vec3(.48,.091,.016);
          }
          lit=false;
        }else if(mode<6.5){
          finishLayer=STONE;
          base*=.56+.61*small+.21*grainFine;
          float wet=1.-smoothstep(.046,.569,P.y-.213*small);
          base*=1.-.61*wet;
          rough=.69-.382*wet;
          relief=.0058*small+.002*grainFine;
        }else if(mode<7.5){
          vec3 badge=texture(plaque,st).rgb;
          base=badge*badge;glow=base*.57;
          metal=.56;rough=.38;
        }else if(mode<8.5){
          base*=sq(st.x)*(.512+.81*st.y);
          float shine=sat(.5-dot(nn,moonLight)*.48);
          glow=base*vec3(.32,.178,.093)*shine;
          rough=.622;
        }else if(mode<9.5){
          vec2 address=floor((P.xz+P.y*.7)*.116)*17.;
          float room=textureLod(grain,(address+vec2(floor(st.x*5.),.5))/256.,0.).r;
          vec2 bars=abs(fract(st*vec2(15.,3.))-.5);
          float litPane=mix(.046,1.,1.-smoothstep(.316,.487,max(bars.x,bars.y)));
          float frame=smoothstep(.016,.13,abs(fract(st.x*5.)-.5));
          float fall=1.18-.762*st.y;
          glow=base*vec3(1.02,.798,.61)*(.103+1.29*smoothstep(.213,.814,room))*litPane*fall;
          glow*=.251+.749*frame;
          lit=false;
        }else if(mode<10.5){
          // Keep powers well defined even at the tip of a thin petal.
          float u=sat(abs(2.*st.x-1.)),t=sat(st.y);
          float cut=max(u,1.-(1.-t)*6.2);
          float feather=cos((t-.078*u+.009*sin(u*9.))*211.);
          float edge=smoothstep(.878,.93,cut);
          float vein=1.-smoothstep(.004,.014,abs(t-.61+.072*u));
          float wire=max(max(edge,vein),pow(1.-u,24.));
          base*=.56+.49*t+.187*feather+.156*small;
          base=mix(base,vec3(.98,.486,.101),wire);
          nn.x+=.064*feather;
          rough=.42-.16*wire;metal=.21+.69*wire;
          glow=.149*base*vec3(1.,.58,.29);
          mask=stamp(vec2(0.,1.),st)*.79;
        }else if(mode<11.5){
          float u=sat(abs(2.*st.x-1.)),t=sat(st.y);
          float vein=pow(.5+.5*cos((u+.246*t)*41.+1.2*sin(t*4.)),6.);
          float edge=sat(1.-abs(dot(nn,V)));
          float bevel=smoothstep(.863,.997,u);
          vec3 heart=mix(vec3(.018,.467,.513),vec3(.448,1.9,2.1),1.-t);
          glow=mix(heart,vec3(.002,.028,.132),.893*smoothstep(.18,.935,t));
          glow*=.278+.641*base.g+vein*.165;
          glow+=vec3(.011,.385,.469)*pow(1.-u,16.);
          glow+=vec3(.123,.536,.709)*(sq(edge)+bevel*.623);
          glow+=vec3(1.98,1.2,.43)*smoothstep(.825,1.,t);
          relief=.004*vein;
          base*=.26;rough=.179;metal=.61;
        }else if(mode<12.5){
          mask=stamp(vec2(1.,0.),st);
          base=vec3(.027,.054,.054);metal=.67;rough=.32;
        }else if(mode<13.5){
          finishLayer=WOOD;
          float cap=min(st.y,1.-st.y);
          vec2 grainUV=st*vec2(113.,5.)+small*.49;
          float streak=n(grainUV)*.42+n(grainUV*2.1)*.58;
          base*=.56+streak*.34+small*.19;
          rough=.274+.19*streak;
          relief=.00076*streak;
          if(cap<.39)mask=stamp(vec2(2.,2.),vec2(st.x*5.,(cap-.14)*4.))*
            smoothstep(.14,.16,cap)*(1.-smoothstep(.347,.39,cap));
        }else if(mode<14.5){
          finishLayer=WOOD;
          float repeats=max(1.,floor(panelSize.x/(panelSize.y*2.)+.5));
          mask=stamp(vec2(0.,0.),vec2(st.x*repeats,st.y));
          rough=.398;
        }else if(mode<15.5){
          float edge=sat(1.-dot(nn,V));
          float core=1.-smoothstep(.013,.57,edge);
          base*=.37;
          metal=.32;rough=.16;
          glow=color*color*(.089+core*.616)*(.68+.52*st.y)+vec3(.076,.247,.29)*sq(edge);
        }else if(mode<16.5){
          // The body light sits behind rows of painted and gilded scales.
          float top=cos(st.x*2.*PI);
          float red=smoothstep(-.34,.492,top+.304*sin(st.y*13.)+.176*sin(top*9.-st.y*11.));
          vec2 pattern=vec2(st.x*2.,st.y*1.219);
          vec3 dye=stamp(vec2(2.,1.),pattern)*(1.-smoothstep(.64,.729,st.y));
          float filament=lampRib(st.x*18.,.077);
          float yarn=wovenSilk(st*vec2(304.,186.));
          float lantern=sq(sat(dot(nn,V)));
          glow=mix(vec3(1.858,.786,.187),vec3(.974,.066,.003),red);
          glow*=.483+.607*lantern+.067*grainFine;
          glow*=.41+.72*sin(PI*st.y);
          glow*=1.-.871*dye.r-.108*filament;
          glow+=dye.r*vec3(.142,.047,.0)+dye.g*vec3(1.4,.676,.137);
          glow*=1.+.083*yarn+.134*(small-.5)+.106*(grainFine-.5);
          relief=.00156*dye.r;
          base*=.104;rough=.598-.129*dye.r;metal=.082+.237*dye.r;
        }else if(mode<17.5){
          float fold=lampRib(st.x*9.+.113*sin(st.y*PI),.117);
          float yarn=wovenSilk(st*vec2(82.,138.));
          float edge=pow(sat(abs(2.*st.x-1.)),3.);
          glow=mix(base*vec3(1.22,.972,.91),vec3(1.,.571,.144),sat(edge+st.y*.179));
          glow*=.94-.427*fold+.117*grainFine+.093*yarn+.151*(small-.5);
          lit=false;
        }else if(mode<18.5){
          vec2 local=P.xz-vec2(0.,10.92);
          float r=length(local);
          float a=atan(local.y,local.x)/(2.*PI);
          float band=r>5.59?(r-5.96)/.53:(r-5.131)/.334;
          if(abs(band)<.5&&nn.y>.7){
            mask=stamp(vec2(1.,2.),vec2(a*43.,band+.5))*.67;
          }else if(abs(nn.y)<.5){
            mask=stamp(vec2(1.,2.),vec2(a*82.,st.y));
          }
          // The annular rugs wrap down the vertical edge of each riser.
          vec2 cloth=abs(nn.y)<.5?st*panelSize*vec2(PI,1.):local;
          float yarn=wovenSilk(cloth*vec2(113.,91.));
          float nap=n(cloth*vec2(17.,88.)+.49*small)-.5;
          base*=.751+.31*small+.202*nap;
          relief=.00071*nap;
          wovenGold(yarn,base,mask,rough);
        }else if(mode<19.5){
          vec3 R=reflect(-V,nn);
          glow=base*(.31+.98*sq(dot(nn,V)))+vec3(.11,.264,.219)*(1.+R.y);
          rough=.167;metal=.728;
        }else if(mode<20.5){
          mask=stamp(vec2(0.,0.),st);
          base*=.69+.48*small;
          rough=.351;
        }else if(mode<21.5){
          // The pavilion swag has a metre scale baked into its curved
          // patch. The terrace uses individually scaled panels instead.
          vec2 cloth=st*${profile?'panelSize':'vec2(3.53,.81)'};
          float edge=min(st.y,1.-st.y);
          float slub=n(cloth*vec2(12.,83.)+.56*small)-.5;
          float yarn=wovenSilk(cloth*vec2(127.,104.)+.27*slub);
          vec3 trim=stamp(vec2(1.,2.),vec2(st.x*27.,st.y*6.));
          mask.r=1.-smoothstep(.019,.041,edge);
          mask.r+=.86*trim.r*smoothstep(.047,.059,st.y)*(1.-smoothstep(.143,.17,st.y));
          mask.r+=.58*stamp(vec2(0.,0.),st*vec2(6.,1.)).r*smoothstep(.206,.29,edge);
          // A row of running stitches just inside the folded binding.
          float seam=(1.-smoothstep(.002,.012,abs(edge-.047)))
            *(1.-smoothstep(.01,.037,fwidth(st.y)));
          float stitch=lampRib(cloth.x*59.,.225)*seam;
          float nap=sq(1.-sat(dot(nn,V)))*(.64+.36*abs(nn.y));
          base*=.87+.19*slub+.154*(grainFine-.5)+.141*(small-.5)-.24*seam;
          relief=.00078*slub;
          wovenGold(yarn,base,mask,rough);
          base=mix(base,vec3(.782,.38,.107),.56*stitch);
          glow=base*(.117+.292*nap)+sqrt(base)*(.052*nap);
        }else if(mode<22.5){
          float edge=sat(abs(st.x*2.-1.));
          float heart=1.-smoothstep(.0,.97,st.y+.269*edge);
          float phase=37.*edge-3.*st.y;
          float thread=.5+.5*cos(phase)*(1.-smoothstep(.96,PI,fwidth(phase)));
          float pulp=n(st*vec2(69.,8.)+.32*small)-.5;
          glow=mix(base*vec3(.791,.741,.56),vec3(2.49,.76,.106),heart);
          glow*=(.857+.247*thread+.126*grainFine)*(.873+.397*sat(dot(nn,V)));
          glow+=vec3(.913,.344,.059)*smoothstep(.824,1.,edge);
          glow*=1.+.178*pulp+.138*(small-.5);
          lit=false;
        }else if(mode<23.5){
          glow=mix(vec3(2.51,1.614,.694),vec3(3.41,.618,.064),sat(st.y));
          lit=false;
        }else{
          float strip=n(vec2(st.x*19.+small*2.1,st.y*1.46));
          float groove=n(vec2(st.x*61.+strip*3.56,st.y*3.6));
          base*=.262+strip*.646+groove*.345;
          rough=.714;
          relief=.024*strip+.009*groove;
        }
        }`}
        base=inlay(base,mask,metal,rough);
        relief+=dot(mask,vec3(.00299,.0011,-.0019));
        if(cameraPosition.y>${profile?.waterY??0}.)nn=embossed(nn,relief);
        vec3 c=glow;
        if(lit){
          float polish=0.;
          if(dist<68.&&cameraPosition.y>${profile?.waterY??0}.){
            if(finishLayer>=0.){
              float strength=finishStrength*(1.-smoothstep(19.,68.,dist))*(1.-.76*mask.r);
              surfaceFinish(P,N,panelSize,finishLayer,strength,nn,base,rough);
            }
            // Keep directional reflections off the masonry and out of the
            // mirror pass. Distant surfaces fade to their broad sky light.
            float coat=finishLayer==WOOD?.453:0.;
            polish=max(coat,.817*sat(metal))*(1.-smoothstep(.309,.596,rough))
              *(1.-smoothstep(12.,46.,dist));
          }
          if(length(P.xz)>${profile?.reach??44}.)c+=base*(.16+.33*sat(nn.y))*vec3(.58,.66,1.);
          else c+=shade(max(base,0.),normalize(nn),V,rough,metal,polish);
        }
        surfaceColor=vec4(haze(c,dist,sat(length(glow))),${profile?.surfaceAlpha??'1.'});
      }`;
  // A room may split a very large material into smaller independent
  // programs. The vertex inputs, textures and uniforms stay shared.
  const variants=(profile?.surfaceVariants??[profile?.customSurface]).map(custom=>{
    const params={...surface,fragmentShader:fragment(custom)};
    return {solid:new T.RawShaderMaterial(params),sheet:new T.RawShaderMaterial({...params,side:T.DoubleSide})};
  });
  const {solid,sheet}=variants[0];
  if(scene.userData.survey)scene.userData.surfaces=variants.map(v=>v.solid);
  // Only opt in solid finishes with no texture or alpha cut-outs.
  // Mirror and shadow targets never enter this pass. On the main lens
  // the floor clip and the surveyed doors must still match exactly.
  if(profile?.depthVertices&&scene.userData.survey){
    const fragmentShader=surveyClip(scene.userData.survey)(`
      precision highp float;
      in vec3 P;
      uniform float reflectionLevel;
      out vec4 color;
      void main(){
        if(P.y<reflectionLevel)discard;
        color=vec4(0.);
      }`);
    for(const material of variants.flatMap(v=>[v.solid,v.sheet])){
      const depth=new T.RawShaderMaterial({
        glslVersion:T.GLSL3,side:material.side,colorWrite:false,polygonOffset:true,polygonOffsetUnits:1,
        // The vertex stage can still have an active contact atlas even
        // when the fragment stage ignores its output. Bind it normally.
        uniforms:material.uniforms,vertexShader:material.vertexShader,fragmentShader
      });
      primeCityDepth(material,depth,profile.depthVertices);
    }
  }
  // Each one-metre cell stores its nearest floating light. A fragment can
  // evaluate its exact distance and wake with a single lookup, independent
  // of how many lamps are on the lake. The index is filled before first draw.
  const cells=128,fieldSize=cells*.5,lampZ=profile?.lampZ??0;
  const positions=new Float32Array(cells*cells*4);
  const lamps=new T.DataTexture(positions,cells,cells,T.RGBAFormat,T.FloatType);
  lamps.needsUpdate=true;
  function registerLamp(x,z,scale,coral){
    const band=Math.ceil(2.5*scale+1);
    for(let j=Math.floor(z)-band;j<=Math.floor(z)+band;j++){
      for(let i=Math.floor(x)-band;i<=Math.floor(x)+band;i++){
        if(i< -fieldSize||i>=fieldSize||j<lampZ-fieldSize||j>=lampZ+fieldSize)continue;
        const k=((j-lampZ+fieldSize)*cells+i+fieldSize)*4;
        const score=(X,Z,S)=>((X-i-.5)**2+(Z-j-.5)**2)/(S*S);
        if(positions[k+2]&&score(positions[k],positions[k+1],positions[k+2])<=score(x,z,scale))continue;
        positions.set([x,z,scale,coral?1:0],k);
      }
    }
  }
  const mirror=new T.WebGLRenderTarget(768,448);
  const water=new T.Mesh(profile?.groundGeometry??new T.PlaneGeometry(640,640),new T.ShaderMaterial({
    uniforms:{grain:{value:grain},reflection:{value:mirror.texture},size:{value:new T.Vector2()},
      lamps:{value:lamps},cells:{value:cells},...profile?.environment,...profile?.waterUniforms},
    vertexShader:`
      varying vec3 P;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:noise+`
      uniform vec2 size;
      uniform sampler2D reflection,lamps;
      ${profile?.waterDeclarations??''}
      uniform float cells;
      varying vec3 P;
      void main(){
        vec3 v=cameraPosition-P;
        float dist=length(v);
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        // Wind and capillary waves live in world space. Only their projection
        // onto the mirror buffer changes when orbiting around the pavilion.
        vec2 td=normalize(v.xz+vec2(.0001)),side=vec2(td.y,-td.x);
        vec2 p=mat2(.943,-.333,.333,.943)*P.xz;
        float k=n(P.xz*.8);
        float a=n(p*vec2(2.,19.)+k*3.)-.5;
        float b=n(p*vec2(.84,6.)-k*2.)-.5;
        float c=n(p*vec2(7.,29.)+k*4.)-.5;
        float crosswind=n(p*vec2(6.6,.78)+k*1.71)-.5;
        vec2 waves=vec2(.36*crosswind+.113*c,a*.51+b*.59+c*.31);
        waves=mat2(.943,.333,-.333,.943)*waves;
        vec4 lamp=texture2D(lamps,(P.xz-vec2(0.,${lampZ}.))/cells+.5);
        vec2 radial=(P.xz-lamp.xy)/max(.001,lamp.z);
        float r=length(radial);
        float strength=(1.-smoothstep(.32,1.89,r))*step(.1,lamp.z);
        float ripple=sin(r*23.45+k*2.71)*strength;
        waves+=.296*ripple*(radial/max(.14,r));
        float amount=clamp(21./max(dist,1.),.25,1.);
        uv+=amount*vec2(.027*dot(waves,side),.095*dot(waves,td));
        vec2 delta=vec2(.0011,.0052)*amount;
        vec3 spec=.57*texture2D(reflection,uv).rgb;
        spec+=.215*texture2D(reflection,uv+delta).rgb+.215*texture2D(reflection,uv-delta).rgb;
        float fresnel=pow(1.-clamp(v.y/dist,0.,1.),4.);
        float shadow=${profile?.waterShadow??'smoothstep(0.,13.,max(abs(P.x)-10.,abs(P.z)-6.))'};
        vec3 outColor=vec3(.003,.008,.017)*(.17+shadow);
        outColor+=spec*vec3(.86,.94,1.)*(.29+.33*fresnel+.39*c);
        outColor+=vec3(.073,.125,.185)*max(0.,a+b-.69)*amount;
        vec3 tint=mix(vec3(1.,.416,.067),vec3(.92,.12,.043),lamp.a);
        outColor+=tint*(.092+.082*ripple+.36*pow(max(0.,ripple),6.))*strength*strength;
        vec3 reflected=reflect(-v/dist,normalize(vec3(waves.x*.29,1.,waves.y*.29)));
        float sheen=pow(clamp(dot(reflected,normalize(moonDir)),0.,1.),336.);
        outColor+=vec3(.089,.202,.339)*sheen*shadow;
        ${profile?.waterSurface??''}
        outColor=mix(outColor,horizon,smoothstep(${profile?.waterFog??'46.,172.'},dist));
        gl_FragColor=vec4(outColor,1.);
      }`
  }));
  water.position.y=profile?.waterY??0;
  const textures=[buildingMaps,...probes,grain,sign,ornament,lamps,...(profile?.textures??[])];
  return {solid,sheet,variants,mirror,water,registerLamp,textures,grain,noise};
}
