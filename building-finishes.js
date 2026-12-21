/* One WebGL 2 array, one filtered lookup per nearby architectural surface.
   The data stays local for file:// use. A scene owns its GPU texture and
   releases it with its other materials; only the packed bytes are shared. */
function materialBytes(encoded){
  if(typeof encoded!=='string')return encoded;
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded);
  const raw=atob(encoded),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return bytes;
}

function buildingFinishes(T,fields=finishFields,extra){
  fields.data=materialBytes(fields.data);
  const {width}=fields;
  let {data,depth}=fields;
  // Use spare array layers instead of occupying another texture unit.
  // Local scenes that only show the first set keep their original size.
  if(extra){
    const sets=Array.isArray(extra)?extra:[extra];
    for(const set of sets){
      if(width!==set.width)throw Error('Material layers must have equal dimensions');
      depth+=set.depth;
    }
    const layers=new Uint8Array(4*width*width*depth);
    layers.set(data);
    let offset=data.length;
    for(const set of sets){
      const bytes=materialBytes(set.data);
      layers.set(bytes,offset);
      offset+=bytes.length;
    }
    data=layers;
  }
  const texture=new T.DataArrayTexture(data,width,width,depth);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

// Six linear-light views of the surrounding room, taken once offline.
// The cube is sampled at a wider mip level for rougher lacquer or metal.
function buildingReflection(T,key){
  const size=roomSamples.size,bytes=materialBytes(roomSamples[key]);
  const stride=size*size*4;
  const faces=Array.from({length:6},(_,i)=>
    new T.DataTexture(bytes.subarray(stride*i,stride*(i+1)),size,size));
  const map=new T.CubeTexture(faces);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.needsUpdate=true;
  return map;
}

function reflectedFinish(blend){
  return `
    uniform highp samplerCube roomLight;
    ${blend?'uniform highp samplerCube otherLight;':''}
    vec3 surroundings(vec3 broad,vec3 direction,float rough,float amount){
      if(amount<=0.)return broad;
      float lod=clamp(rough*5.6-.94,0.,4.);
      vec3 colour=textureLod(roomLight,direction,lod).rgb;
      ${blend?`float transition=${blend};
      if(transition>0.)colour=mix(colour,textureLod(otherLight,direction,lod).rgb,transition);`:''}
      return mix(broad,4.*colour*colour,amount);
    }
  `;
}

const buildingBRDF=`
      // GGX reflection. Finite emitter size broadens the lamp reflections
      // while leaving the hard glints along the brass inlay intact.
      vec3 brdf(vec3 L,vec3 V,vec3 N,vec3 base,vec3 f0,float rough){
        // A light behind this surface contributes no diffuse or specular
        // energy. Avoid its half-vector, distribution and masking terms.
        float nl=sat(dot(N,L));
        if(nl==0.)return vec3(0.);
        vec3 H=normalize(L+V);
        float nh=sat(dot(N,H)),nv=sat(dot(N,V)),vh=sat(dot(V,H));
        float a2=sq(sq(rough));
        float D=a2/sq(nh*nh*(a2-1.)+1.);
        float k=.5*rough*rough;
        float vis=.25/(mix(nl,1.,k)*mix(nv,1.,k)+.0005);
        vec3 F=mix(f0,vec3(1.),fifth(1.-vh));
        return nl*(base+.47*F*min(38.,D*vis));
      }`;

const finishShader=`
  uniform highp sampler2DArray buildingMaps;
  const float WOOD=0.,STONE=1.,PLASTER=2.,BRASS=3.;
  // Project in metres. Joinery follows its longer axis. Decode finish
  // variation separately from the original paint and decorative inlays.
  void surfaceFinish(vec3 p,vec3 axis,vec2 extent,float layer,float strength,
                     inout vec3 normal,inout vec3 pigment,inout float rough){
    vec3 m=abs(axis);
    bool horizontal=m.y>max(m.x,m.z);
    vec3 u=horizontal||m.z>=m.x?vec3(1.,0.,0.):vec3(0.,0.,1.);
    vec3 v=horizontal?vec3(0.,0.,1.):vec3(0.,1.,0.);
    if(layer==WOOD&&extent.y>extent.x){vec3 tmp=u;u=v;v=tmp;}
    float frequency=layer==WOOD?.832:layer==BRASS?1.421:layer==STONE?.614:.347;
    vec2 pos=vec2(dot(p,u),dot(p,v))*frequency;
    if(layer==PLASTER){
      // Break up the square repeat on broad courtyard walls. Move the
      // grain smoothly with the masonry, never with the viewing angle.
      pos*=vec2(.873,.766);
      pos+=.173*sin(pos.yx*1.731+pos*.568);
    }
    vec4 detail=texture(buildingMaps,vec3(pos,layer))-.50196;
    detail*=strength;
    // Diffuse grain, matte pits and tangent-space slopes share a footprint.
    float tooth=detail.r*(layer==PLASTER?.74:layer==WOOD?1.213:1.382);
    pigment*=max(.29,1.+tooth);
    float change=(detail.g*.74-detail.r*.26)*(layer==PLASTER?.46:1.);
    float slope=layer==WOOD?.081:layer==BRASS?.168:layer==STONE?.413:.159;
    normal=normalize(normal+(u*detail.b+v*detail.a)*slope);
    if(layer==BRASS){
      float patina=smoothstep(.082,.284,detail.g-.54*detail.r);
      pigment=mix(pigment,vec3(.057,.118,.096),.414*patina);
      change+=.084*patina;
    }
    rough=clamp(rough+change,.181,.92);
  }
`;
