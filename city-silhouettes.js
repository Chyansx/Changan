// Each survey is one opaque draw. Local centimetres keep a roof aligned
// with its full-size counterpart when the city moves a building.
function citySilhouettes(T,scene,sites){
  const meshes=new Map();
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute vec4 finish;
      attribute float exposure;
      varying vec3 world;
      varying vec2 lighting;
      flat varying vec4 tint;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        tint=vec4(finish.rgb/255.,finish.a);
        lighting=vec2(mod(exposure,32.)/28.,floor(exposure/32.)/7.);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 world;
      varying vec2 lighting;
      flat varying vec4 tint;
      float joints(vec2 grid){
        vec2 f=max(fwidth(grid),vec2(.002));
        vec2 edge=abs(fract(grid+.5)-.5);
        vec2 seam=(1.-smoothstep(vec2(0.),f+.017,edge))*(1.-smoothstep(vec2(.18),vec2(.58),f));
        return max(seam.x,seam.y);
      }
      void main(){
        vec3 N=normalize(cross(dFdx(world),dFdy(world)));
        vec3 V=cameraPosition-world;
        float dist=length(V);
        vec3 key=normalize(vec3(-.5,.8,.3));
        float sky=lighting.x;
        float pool=tint.a==6.?0.:lighting.y;
        float shade=(.327+.362*sky+.195*dot(N,key))*(.828+.172*sky);
        vec3 bounce=vec3(.117,.052,.031)*max(0.,-N.y)+vec3(.143,.068,.017)*pool;
        vec3 c=tint.rgb*shade*vec3(.86,.861,1.04)+bounce;
        float grain=fract(52.982*fract(dot(floor(world.xz*4.+world.y*vec2(3.,17.)),vec2(.06711,.00584))));
        c*=.93+.115*grain;
        if(tint.a==1.){
          c=tint.rgb*1.09;
        }else if(tint.a==2.){
          float across=abs(N.x)>abs(N.z)?world.z:world.x;
          vec2 grid=vec2(across*1.539,world.y*1.19);
          vec2 fade=1.-smoothstep(vec2(.19),vec2(.58),fwidth(grid));
          vec2 rib=smoothstep(vec2(.367),vec2(.489),abs(fract(grid)-.5))*fade;
          vec3 paper=mix(tint.rgb,vec3(1.,.578,.231),.31);
          c=paper*(.675+.157*grain+.125*sky)*(1.-.683*max(rib.x,rib.y));
        }else if(tint.a==3.){
          vec2 slope=abs(N.x)>abs(N.z)?world.zx:world.xz;
          vec2 row=slope*vec2(2.84,1.03);
          vec2 course=cos(row*6.283185)*(1.-smoothstep(vec2(.16),vec2(.71),fwidth(row)));
          float edge=1.-abs(dot(N,V)/max(.01,dist));
          c*=.85+.122*course.x-.061*course.y;
          c+=vec3(.046,.074,.125)*max(0.,N.y)*(.56+.41*sky+edge*edge);
        }else if(tint.a==4.){
          c+=vec3(.142,.094,.054)*pow(max(0.,dot(N,key)),3.);
        }else if(tint.a==5.){
          float ripple=sin(world.x*3.19+world.z*.934+sin(world.z*2.146));
          c=tint.rgb*vec3(.511,.642,.777)*(.76+.327*sky+.047*ripple)+vec3(.021,.051,.091)+bounce;
        }else if(tint.a==6.||tint.a==7.){
          float patchy=.057*sin(world.x*.714+world.z*.826)+.056*cos(world.z*1.933-.54*world.x);
          vec3 grass=c*vec3(.69,.91,.857)+vec3(.029,.044,.082);
          c=grass*(.883+patchy+.171*grain);
          if(tint.a==6.){
            vec3 stone=vec3(.421,.469,.487)*shade+vec3(.016,.024,.049);
            stone*=1.-.147*joints(world.xz*vec2(.948,.612));
            c=mix(c,stone,smoothstep(.22,.719,lighting.y+patchy));
          }
        }else if(tint.a==8.){
          c=tint.rgb*(.43+.384*sky+.217*dot(key,N))*(.82+.231*grain)+bounce;
        }else if(tint.a==9.){
          c*=.624+.42*max(0.,N.y);
        }else if(tint.a==10.){
          float across=abs(N.x)>abs(N.z)?world.z:world.x;
          float fold=sin(world.y*.376+.87*sin(across*1.722));
          c*=vec3(.73,.92,.819)*(.63+.273*fold+.142*grain);
        }else if(tint.a==0.&&tint.g>.21){
          vec2 slab=abs(N.x)>abs(N.z)?world.zy:world.xy;
          if(abs(N.y)>.78)slab=world.xz;
          slab.x+=mod(floor(slab.y*1.23),2.)*.688;
          c*=1.-.143*joints(slab*vec2(.712,1.23));
        }
        // Match the thickness of the city's low cloud layer at high altitude.
        float h=abs(cameraPosition.y);
        float depth=dist*mix(1.,min(.43,215./max(1.,h)),smoothstep(115.,550.,h));
        float haze=max(1.-exp(-max(0.,depth-14.)*.00077),smoothstep(620.,990.,depth));
        if(tint.a==1.||tint.a==2.)haze*=.53;
        vec3 fog=mix(vec3(.35,.35,.48),vec3(.33,.31,.44),smoothstep(10.,128.,world.y));
        gl_FragColor=vec4(mix(c,fog,haze),1.);
      }`
  });
  function unpack(source){
    const bytes=materialBytes(source);
    const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const count=data.getUint32(0,true),length=data.getUint32(4,true);
    const xyz=new Float32Array(count*3),paint=new Uint8Array(count*4),exposure=new Uint8Array(count);
    const index=count>65535?new Uint32Array(length):new Uint16Array(length);
    let offset=8,vertex=0,cursor=0;
    while(offset<bytes.length){
      const vertices=data.getUint16(offset,true),n=data.getUint16(offset+2,true);
      const copies=data.getUint16(offset+4,true);
      offset+=6;
      const pattern=offset;
      offset+=n*(vertices>256?2:1);
      for(let i=0;i<copies;i++){
        for(let j=0;j<n;j++){
          const k=vertices>256?data.getUint16(pattern+2*j,true):bytes[pattern+j];
          index[cursor++]=vertex+k;
        }
        const tint=data.getUint32(offset,true);
        offset+=4;
        for(let j=0;j<vertices;j++,vertex++){
          paint[4*vertex]=tint;paint[4*vertex+1]=tint>>8;
          paint[4*vertex+2]=tint>>16;paint[4*vertex+3]=tint>>24;
          xyz[3*vertex]=data.getInt16(offset,true)*.01;
          xyz[3*vertex+1]=data.getInt16(offset+2,true)*.01;
          xyz[3*vertex+2]=data.getInt16(offset+4,true)*.01;
          offset+=6;
        }
        exposure.set(bytes.subarray(offset,offset+vertices),vertex-vertices);
        offset+=vertices;
      }
    }
    if(vertex!==count||cursor!==length)throw Error('Invalid city silhouette');
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
    geometry.setAttribute('finish',new T.BufferAttribute(paint,4));
    geometry.setAttribute('exposure',new T.BufferAttribute(exposure,1));
    geometry.setIndex(new T.BufferAttribute(index,1));
    return geometry;
  }
  for(const site of sites){
    const source=cityProfiles[site.id];
    if(!source)continue;
    const mesh=new T.Mesh(unpack(source),material);
    mesh.name='city-'+site.id;
    mesh.position.set(site.x,site.y,site.z);
    scene.add(mesh);
    meshes.set(site.id,mesh);
  }
  return meshes;
}
