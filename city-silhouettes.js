// Each survey is one opaque draw. Local centimetres keep a roof aligned
// with its full-size counterpart when the city moves a building.
function citySilhouettes(T,scene,sites){
  const meshes=new Map();
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute vec4 finish;
      varying vec3 world;
      flat varying vec4 tint;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        tint=vec4(finish.rgb/255.,finish.a);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 world;
      flat varying vec4 tint;
      void main(){
        vec3 N=normalize(cross(dFdx(world),dFdy(world)));
        vec3 V=cameraPosition-world;
        float dist=length(V);
        vec3 key=normalize(vec3(-.5,.8,.3));
        float shade=.69+.31*dot(N,key)+.017*sin(world.x+world.z);
        vec3 c=tint.rgb*shade+vec3(.17,.062,.02)*max(0.,-N.y);
        float grain=fract(52.982*fract(dot(floor(world.xz*4.+world.y*vec2(3.,17.)),vec2(.06711,.00584))));
        c*=.93+.115*grain;
        if(tint.a==1.){
          c=tint.rgb*1.19;
        }else if(tint.a==2.){
          float across=abs(N.x)>abs(N.z)?world.z:world.x;
          vec2 grid=vec2(across*1.539,world.y*1.19);
          vec2 fade=1.-smoothstep(vec2(.19),vec2(.58),fwidth(grid));
          vec2 rib=smoothstep(vec2(.367),vec2(.489),abs(fract(grid)-.5))*fade;
          vec3 paper=mix(tint.rgb,vec3(1.,.578,.231),.31);
          c=paper*(.833+.16*grain)*(1.-.581*max(rib.x,rib.y));
        }else if(tint.a==3.){
          vec2 slope=abs(N.x)>abs(N.z)?world.zx:world.xz;
          vec2 row=slope*vec2(2.84,1.03);
          vec2 course=cos(row*6.283185)*(1.-smoothstep(vec2(.16),vec2(.71),fwidth(row)));
          float edge=1.-abs(dot(N,V)/max(.01,dist));
          c*=.85+.122*course.x-.061*course.y;
          c+=vec3(.064,.114,.179)*max(0.,N.y)*(.76+edge*edge);
        }else if(tint.a==4.){
          c+=vec3(.142,.094,.054)*pow(max(0.,dot(N,key)),3.);
        }else if(tint.a==5.){
          c=tint.rgb*vec3(.71,.84,.92)+vec3(.04,.06,.105);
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
    const xyz=new Float32Array(count*3),paint=new Uint8Array(count*4);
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
      }
    }
    if(vertex!==count||cursor!==length)throw Error('Invalid city silhouette');
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
    geometry.setAttribute('finish',new T.BufferAttribute(paint,4));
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
