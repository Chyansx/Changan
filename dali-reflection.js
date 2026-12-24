/* An independent vertical reflector in the same HDR pipeline as the wet
   paving. No camera renders a sampler that is currently being written. */
function daliMirrorLens(T,scene,materials,profile,optics){
  const {mirrorZ:z,mirrorWidth:w,mirrorHeight:h,rise}=daliPlan;
  const {water,noise,grain}=materials;
  water.userData.bounds=new T.Box3(new T.Vector3(-17.32,-.01,32.63),new T.Vector3(17.32,.01,144.37));
  const reflection=new T.WebGLRenderTarget(768,448);
  const reflected=new T.PerspectiveCamera();
  const projection=new T.Matrix4(),viewProjection=new T.Matrix4();
  const frustum=new T.Frustum();
  const box=new T.Box3(new T.Vector3(-w*.5,rise*2,z-.1),new T.Vector3(w*.5,rise*2+h,z+.1));
  const zoom=new T.Vector2(1,1);
  const surface=new T.ShaderMaterial({
    uniforms:{grain:{value:grain},...profile.environment,reflectedSpace:{value:projection},
      reflectedCourt:{value:reflection.texture},mirrorZoom:{value:zoom}},
    vertexShader:`
      uniform mat4 reflectedSpace;
      varying vec4 reflectedCoord;
      varying vec3 P;
      varying vec2 st;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        reflectedCoord=reflectedSpace*vec4(P,1.);
        st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:noise+`
      uniform sampler2D reflectedCourt;
      uniform vec2 mirrorZoom;
      varying vec4 reflectedCoord;
      varying vec3 P;
      varying vec2 st;
      void main(){
        vec2 q=(st-.5)*vec2(1.82,1.);
        float radius=length(q);
        float edge=max(abs(st.x-.5),abs(st.y-.5));
        float i=illuminated();
        float sediment=fBm(q*7.+n(P.xy*2.87)*.637);
        float wear=n(P.xy*vec2(1.967,83.41));
        vec2 uv=reflectedCoord.xy/max(.01,reflectedCoord.w)*.5+.5;
        uv+=mirrorZoom*vec2(.00048,.0009)*(vec2(sediment,wear)-.5);
        vec2 spread=sqrt(mirrorZoom)*vec2(.001336,.002431);
        vec2 dx=vec2(spread.x,0.),dy=vec2(0.,spread.y);
        vec3 image=.486*texture2D(reflectedCourt,uv).rgb;
        image+=.1285*(texture2D(reflectedCourt,uv+dx).rgb+texture2D(reflectedCourt,uv-dx).rgb+
          texture2D(reflectedCourt,uv+dy).rgb+texture2D(reflectedCourt,uv-dy).rgb);
        float mist=smoothstep(.28,.83,sediment);
        vec3 bronze=mix(vec3(.204,.12,.071),vec3(.021,.018,.023),night());
        bronze*=.633+.53*mist+.128*wear;
        vec3 c=bronze+image*vec3(.779,.698,.528)*(.71-.162*mist);
        float rims=exp(-max(.0,.491-edge)*46.);
        vec2 ring=q*vec2(1.,1.309);
        float loop=abs(length(ring)-.411);
        float star=pow(max(.001,1.-min(1.,abs(q.y+.089))),19.);
        float corona=exp(-3.46*radius)*(.531+.452*mist)+.45*exp(-15.*loop);
        vec2 sun=vec2(abs(q.x)-.379,q.y+.106);
        float glint=.0051/(.0028+dot(sun,sun));
        float pool=.636*exp(-st.y*4.)+.195*smoothstep(.19,.489,abs(q.y));
        c+=goldDust*(rims*(.073+.891*i)+(.049+.904*i)*(corona+.637*glint+pool+.328*star));
        c+=vec3(1.13,.864,.537)*i*exp(-76.*loop)*(.71+1.846*wear);
        float dist=length(P-cameraPosition);
        c=mix(c,airColour(),1.-exp(-.00361*dist));
        gl_FragColor=vec4(c,1.);
      }`
  });
  const mirror=new T.Mesh(new T.PlaneGeometry(w,h),surface);
  mirror.position.set(0,2*rise+h*.5,z);
  mirror.name='courtMirror';scene.add(mirror);
  function render(renderer,camera){
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const eye=camera.position,depth=eye.z-z;
    const poly=depth>0&&visibleRectangle(frustum,box,z,true);
    mirror.visible=!!poly;
    if(!poly)return;
    // A visitor at arm's length may see only a metre or two of the mirror.
    // Spend the same pixels on that patch, with room for the blur taps and
    // subpixel refinement. Scale the surface distortion with the crop.
    let left=w,right=-w,top=0,bottom=h+2*rise;
    for(const [x,y] of poly){
      left=Math.min(left,x);right=Math.max(right,x);
      bottom=Math.min(bottom,y);top=Math.max(top,y);
    }
    left=Math.max(-w*.5,left-.138);right=Math.min(w*.5,right+.138);
    bottom=Math.max(2*rise,bottom-.103);top=Math.min(h+2*rise,top+.103);
    zoom.set(w/(right-left),h/(top-bottom));
    reflected.position.set(eye.x,eye.y,z-depth);
    reflected.rotation.set(0,Math.PI,0);
    // Bias the clipping plane past the bronze backing. Scale the near
    // rectangle by the same factor so the reflected image stays registered.
    reflected.near=depth+.034;
    reflected.far=camera.far;
    const k=reflected.near/depth;
    reflected.projectionMatrix.makePerspective((eye.x-right)*k,(eye.x-left)*k,
      (top-eye.y)*k,(bottom-eye.y)*k,reflected.near,reflected.far);
    reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert();
    reflected.updateMatrixWorld();
    projection.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
    const saved=renderer.getRenderTarget();
    reflection.texture.type=materials.mirror.texture.type;
    water.visible=mirror.visible=false;
    try{
      renderer.setRenderTarget(reflection);
      renderer.render(scene,reflected);
    }finally{
      renderer.setRenderTarget(saved);
      water.visible=mirror.visible=true;
    }
  }
  return {
    begin(renderer,room,camera,moving,level,buffer,sample){
      const result=optics.begin(renderer,room,camera,moving,level,buffer,sample);
      if(sample===0)render(renderer,camera);
      return result;
    },
    finish:optics.finish,prepareShadows:optics.prepareShadows,lighting:optics.lighting,
    dispose(){reflection.dispose();optics.dispose()}
  };
}
