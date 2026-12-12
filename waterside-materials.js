/* A small, repeating field supplies fine surface grain and sky variation. All colours
   here, including the planar reflection, are expressed in the viewer's display space. */
function watersideMaterials(T, scene) {
  const field = new Uint8Array(256 * 256);
  let state = 771;
  for (let i = 0; i < field.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    field[i] = state >>> 24;
  }
  const grain = new T.DataTexture(field, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.needsUpdate = true;

  const noise = `
    uniform sampler2D grain;
    float n(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
    float fBm(vec2 uv){
      return n(uv)*.47+n(uv*2.13)*.28+n(uv*4.27)*.15+n(uv*8.9)*.07+n(uv*16.2)*.03;
    }
    const vec3 mist = vec3(.195,.219,.355);
    const vec3 moonDir = vec3(-.62,.221,-.731);
  `;

  const sky = new T.Mesh(new T.SphereGeometry(540, 40, 24), new T.ShaderMaterial({
    uniforms:{grain:{value:grain}},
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
      void main(){
        vec3 d=normalize(ray);
        float a=atan(d.z,d.x);
        float h=max(d.y,0.);
        float r=distance(d,normalize(moonDir));
        vec3 sky=mix(vec3(.80,.363,.275),vec3(.16,.25,.44),smoothstep(-.03,.2,h));
        sky=mix(sky,vec3(.018,.042,.136),smoothstep(.15,.64,h));
        float aurora=exp(-abs(d.y-.04)*22.);
        sky+=vec3(.26,.13,.05)*aurora;
        vec2 uv=d.xz/(.22+h);
        float star=n(floor(uv*455.));
        sky+=vec3(.93,.94,1.)*.85*step(.988,star)*
          (1.-smoothstep(.05,.36,length(fract(uv*455.)-.5)))*smoothstep(.05,.5,h);
        float moon=1.-smoothstep(.037,.038,r);
        float craters=fBm(d.xy*95.+d.z*27.)+.2*n(d.xy*145.);
        sky+=vec3(.24,.52,.84)*(.49*exp(-r*5.6)+.84*exp(-r*24.));
        sky=mix(sky,vec3(.85,.945,.99)+.31*(craters-.48),moon);
        vec2 q=vec2(a*11.,d.y*44.);
        float cl=fBm(q+fBm(q*.7)*1.35);
        float whisp=smoothstep(.45,.79,cl+.09*fBm(q*2.6));
        sky=mix(sky,mix(vec3(.99,.54,.43),vec3(.44,.6,.8),smoothstep(.01,.22,h)),
          whisp*.48*(1.-.82*moon));
        // Overlapping mountain passes hide the end of the modelled waterfront.
        for(int j=0;j<3;j++){
          float f=float(j);
          float ridge=(.213-f*.056)*(.1+fBm(d.xz*7.+f*34.)*.84+.19*n(d.xz*58.))
            +.011*n(d.xz*200.);
          vec3 col=mix(vec3(.34,.318,.467),vec3(.101,.147,.24),f*.46);
          col+=vec3(.24,.12,.04)*aurora;
          sky=mix(sky,col,1.-smoothstep(ridge-.013,ridge,d.y));
        }
        gl_FragColor=vec4(sky,1.);
      }`
  }));
  // Draw after the opaque scenery so only unobstructed pixels shade the sky.
  sky.renderOrder=10;
  sky.frustumCulled=false;
  scene.add(sky);

  // A calligraphic sign on a real three-dimensional frame. No external fonts or images.
  const plaque=document.createElement('canvas');
  plaque.width=1024;plaque.height=288;
  const pen=plaque.getContext('2d');
  const tint=getComputedStyle(document.documentElement);
  const ink=tint.getPropertyValue('--indigo').trim();
  const leaf=tint.getPropertyValue('--gold').trim();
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
  [...'長樂水榭'].forEach((char,i)=>pen.fillText(char,191+i*214,155));
  const sign = new T.CanvasTexture(plaque);
  sign.anisotropy=4;
  const surface={
    uniforms:{grain:{value:grain},plaque:{value:sign}},
    vertexShader:`
      attribute float kind;
      varying vec3 P, N, color;
      varying vec2 st;
      varying float mode;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        mat3 m=mat3(instanceMatrix);
        // Non-uniform scale is used on columns, wood carvings and lamps.
        N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
        P=p.xyz;
        color=instanceColor;mode=kind;st=uv;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:noise+`
      uniform sampler2D plaque;
      varying vec3 P,N,color;
      varying vec2 st;
      varying float mode;

      float falloff(vec3 p){return 1./(1.+dot(p,p));}
      vec3 illumination(vec3 p, vec3 norm){
        // Light pools at the stage, the lantern hooks and the two window galleries.
        float side=abs(p.z);
        vec3 foot=vec3(p.x,p.y-2.2,p.z-11.185);
        float stage=falloff(foot*.38);
        float nearEdge=abs(p.x)-8.95;
        vec3 rail=vec3(mod(p.x+1.75,3.5)-1.75,p.y-4.65,side-6.6);
        vec3 upper=vec3(mod(p.x+1.75,3.5)-1.75,p.y-10.47,side-5.27);
        float lamps=falloff(rail*.97)+.8*falloff(upper);
        lamps*=1.-smoothstep(10.,14.,abs(p.x));
        lamps+=falloff(vec3(nearEdge,p.y-4.9,side-5.3));
        float windows=.86*falloff(vec3(max(abs(p.x)-8.,0.),p.y-3.1,(side-3.3)*.9));
        windows+=falloff(vec3(max(abs(p.x)-6.,0.),p.y-9.4,side-2.7));
        float gallery=max(0.,1.-abs(side-4.)/5.)*max(0.,1.-abs(p.y-5.)/7.);
        float top=clamp(norm.y*.45+.67,.2,1.);
        vec3 light=vec3(.32,.42,.61)*top*(1.-gallery*.52);
        light+=vec3(.31,.42,.55)*max(dot(norm,normalize(vec3(-.7,.62,-.32))),0.);
        light+=vec3(1.48,.74,.335)*(lamps*.91+stage*.63+windows*.43);
        light+=vec3(.31,.11,.041)*max(0.,-norm.y)*(.46+gallery);
        float base=falloff(foot*vec3(.57,.88,.74));
        light+=vec3(.02,.61,.87)*base;
        // Contact shade beneath each support and the overhanging galleries.
        float floorY=p.y>7.55?7.62:1.36;
        float row=p.y>7.55?4.24:5.05;
        float post=length(vec2(rail.x,side-row));
        float contact=smoothstep(.07,.78,post+abs(p.y-floorY)*1.3);
        float outer=smoothstep(10.71,12.,abs(p.x));
        light*=mix(.36+.64*contact,1.,outer);
        float eave=(1.-smoothstep(row+.18,row+2.3,side))*(1.-outer);
        light*=1.-.37*eave*smoothstep(2.82,4.5,p.y-floorY)*(1.-smoothstep(4.7,5.3,p.y-floorY));
        return light;
      }
      void main(){
        vec3 V=normalize(cameraPosition-P);
        vec3 nn=normalize(N);
        vec3 c=color;
        float dist=length(cameraPosition-P);
        vec2 q=P.xz+P.y*vec2(.412,-1.65);
        float grainFine=n(q*87.);
        float small=fBm(q*3.);
        float lightMode=0.;
        float gloss=.06;
        if(mode<.5){
          // The grain follows the long axis on both posts and horizontal beams.
          vec2 grainUV=abs(nn.y)>.74?P.xz:vec2(P.x+P.z,P.y);
          vec2 g=grainUV*vec2(3.2,71.);
          if(abs(nn.y)<.45&&length(P.xz)<14.&&abs(P.z)<5.5)g=grainUV*vec2(66.,3.3);
          float v=n(g+2.*small)*.6+n(g*1.82)*.4;
          c*=.82+.21*v+.16*small;
          gloss=.09;
        }else if(mode<1.5){
          lightMode=1.;
        }else if(mode<2.5){
          c*=.74+.36*small+.10*grainFine;
          gloss=.62;
        }else if(mode<3.5){
          vec2 uv=st;
          float rib=.5+.5*cos(uv.x*6.283185);
          float scale=.5+.5*cos((uv.y+.028*rib)*6.283185);
          float tile=n(floor(uv+vec2(.5,0.)));
          c*=.58+.3*rib+.2*tile+.13*scale;
          c+=vec3(.03,.072,.105)*rib*small;
          c*=.66+.34*smoothstep(.01,.18,fract(uv.y));
          nn=normalize(nn+.19*vec3(sin(uv.x*6.283185),0.,-scale));
          gloss=.32;
        }else if(mode<4.5){
          float thread=pow(.5+.5*cos(st.y*88.),7.);
          float reed=pow(.5+.5*cos(st.x*75.4),10.);
          c*=.7+.34*sin(st.y*3.1416)-.08*thread-.12*reed;
          c+=vec3(.27,.28,.17)*pow(max(dot(nn,V),0.),2.);
          lightMode=1.;
        }else if(mode<5.5){
          float wick=sin(3.1416*st.x)*sin(3.1416*st.y);
          c*=.52+.49*wick+.07*grainFine;
          c+=vec3(.12,.065,.033)*wick;
          lightMode=.92;
        }else if(mode<6.5){
          c*=.68+.5*small+.17*grainFine;
          gloss=.12;
        }else if(mode<7.5){
          c=texture2D(plaque,st).rgb;
          lightMode=.92;
        }else if(mode<8.5){
          c*=st.x*(.78+.49*st.y);
          c+=vec3(.36,.114,.013)*smoothstep(.54,1.,st.y);
          lightMode=.67;
        }else if(mode<9.5){
          c*=.36+.67*n(floor(st*vec2(7.,1.))+floor(P.y*.095));
          vec2 bars=abs(fract(st*vec2(12.,2.))-.5);
          c*=mix(.36,1.,1.-smoothstep(.27,.5,max(bars.x,bars.y)));
          lightMode=.92;
        }else if(mode<10.5){
          float u=abs(2.*st.x-1.);
          float t=st.y;
          float spine=abs(t-.61+.071*u);
          float cut=max(u,1.-(1.-t)*6.2);
          float feather=cos((t-.076*u+.009*sin(u*9.))*207.);
          c*=.54+.41*t+.091*feather+.21*small;
          c=mix(c,vec3(.99,.58,.188),smoothstep(.877,.94,cut));
          c=mix(c,vec3(1.,.69,.24),1.-smoothstep(.006,.019,spine));
          c+=vec3(.31,.126,.005)*pow(1.-u,16.);
          lightMode=.49;gloss=.29;
        }else{
          c=mix(c,vec3(.025,.25,.46),.85*st.y);
          c+=vec3(.1,.54,.53)*pow(1.-abs(dot(nn,V)),2.);
          c+=vec3(.31,.18,.09)*pow(1.-st.y,2.);
          lightMode=.81;gloss=.61;
        }
        if(lightMode<1.){
          vec3 lighting=illumination(P,nn);
          float spec=pow(max(dot(reflect(-V,nn),normalize(vec3(-.53,.68,-.5))),0.),20.);
          float edge=pow(1.-abs(dot(V,nn)),3.);
          vec3 refl=vec3(.53,.77,1.)*spec+vec3(.25,.34,.42)*edge;
          refl+=vec3(.66,.23,.06)*smoothstep(.35,1.3,lighting.r)*(.3+edge);
          c=mix(c*lighting+gloss*refl,c,lightMode);
        }
        float fog=1.-exp(-max(dist-24.,0.)*.0082-max(length(P.xz)-36.,0.)*.018);
        vec3 haze=mist+vec3(.166,.055,.03)*exp(-abs(P.y-4.)*.15);
        c=mix(c,haze,fog*(1.-.22*lightMode));
        gl_FragColor=vec4(c,1.);
      }`
  };
  const solid=new T.ShaderMaterial(surface);
  const sheet=new T.ShaderMaterial({...surface,side:T.DoubleSide});
  const mirror=new T.WebGLRenderTarget(768,448);
  const water=new T.Mesh(new T.PlaneGeometry(640,640),new T.ShaderMaterial({
    uniforms:{grain:{value:grain},reflection:{value:mirror.texture},size:{value:new T.Vector2()}},
    vertexShader:`
      varying vec3 P;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:noise+`
      uniform vec2 size;
      uniform sampler2D reflection;
      varying vec3 P;
      void main(){
        vec3 v=cameraPosition-P;
        float dist=length(v);
        vec2 uv=gl_FragCoord.xy/size;
        uv.y=1.-uv.y;
        vec2 td=normalize(v.xz+vec2(.0001));
        vec2 p=vec2(dot(P.xz,td.yx*vec2(1.,-1.)),dot(P.xz,td));
        float k=n(P.xz*.8);
        float a=n(p*vec2(2.,21.)+k*3.)-.5;
        float b=n(p*vec2(.84,8.)-k*2.)-.5;
        float c=n(p*vec2(8.,33.)+k*4.)-.5;
        float amount=clamp(21./max(dist,1.),.25,1.);
        uv+=amount*vec2((a+b)*.009,(a*.049+b*.058+c*.029));
        vec2 delta=vec2(.0011,.0052)*amount;
        vec3 spec=.57*texture2D(reflection,uv).rgb;
        spec+=.215*texture2D(reflection,uv+delta).rgb+.215*texture2D(reflection,uv-delta).rgb;
        float fresnel=pow(1.-clamp(v.y/dist,0.,1.),4.);
        float shadow=smoothstep(0.,13.,max(abs(P.x)-10.,abs(P.z)-6.));
        vec3 outColor=vec3(.016,.079,.128)*(.24+shadow);
        outColor+=spec*vec3(.86,.94,1.)*(.58+.29*fresnel+.37*c);
        outColor+=vec3(.3,.55,.64)*max(0.,a+b-.69)*amount;
        outColor=mix(outColor,mist,smoothstep(46.,170.,dist));
        gl_FragColor=vec4(outColor,1.);
      }`
  }));
  return {solid,sheet,mirror,water,textures:[grain,sign]};
}
