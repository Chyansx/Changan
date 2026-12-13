/* One WebGL 2 array, one filtered lookup per nearby architectural surface.
   The data stays local for file:// use. A scene owns its GPU texture and
   releases it with its other materials; only the packed bytes are shared. */
function buildingFinishes(T){
  if(typeof finishFields.data==='string'){
    if(Uint8Array.fromBase64)finishFields.data=Uint8Array.fromBase64(finishFields.data);
    else{
      const raw=atob(finishFields.data),bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      finishFields.data=bytes;
    }
  }
  const {data,width,depth}=finishFields;
  const texture=new T.DataArrayTexture(data,width,width,depth);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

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
