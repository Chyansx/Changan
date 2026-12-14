// The door lantern is stretched over four battens. Its loose pennon,
// the gathered pelmet and the side curtain all hang under different loads.
function cityLinen(T,geo,patch){
  const {sin,cos,abs,PI,exp}=Math;
  patch('wineGauze',28,28,(u,t)=>{
    // Tension lines radiate inwards from the lacing on each corner.
    const x=Math.min(u,1-u),y=Math.min(t,1-t);
    const pull=sin(98*(x-y)+7*t)*exp(-8*(x+y));
    const stress=sin(38*u-4*t)+.51*sin(53*t+u*4);
    const bow=sin(PI*t)*sin(PI*u);
    const z=.004+.014*bow+.0051*pull+.0013*stress*(1.-bow);
    return [u-.5,t-.5,z,u,t];
  });
  patch('winePennon',40,18,(u,t)=>{
    const f=u*2-1,tip=1.-.287*abs(f);
    const loosen=t*(2-t),wave=sin(16.37*u+.89*t+.68*cos(u*8));
    const crest=.076*wave+.032*sin(32*u-.83*t)+.014*sin(45*u+2*t);
    const x=(u-.5)*(1-.069*loosen)+.009*t*sin(7*u);
    const y=-t*tip+.022*t*wave+.018*t*f;
    const z=.015+.079*t*t+loosen*crest+.024*t*f;
    return [x,y,z,u,1-t*tip];
  });
  // Two gathers hold a bundle of long pleats. The crests run from knot
  // to knot, widening and turning outwards over the centre of the opening.
  patch('vintnerSwag',42,26,(u,t)=>{
    const span=sin(PI*u),fall=Math.pow(span,.766);
    const spread=.049+.492*fall;
    const tension=t*PI*5.82+.41*sin(8*u)+.36*span*sin(6*t+u*3);
    const drape=sin(tension)+.35*sin(2*tension-.642)+.109*cos(4*tension);
    const pull=exp(-7.5*Math.min(u,1-u))*sin(13.2*t+17*u);
    const z=.178*span*t+.044*span+.072*drape*(.176+.824*fall)+.032*pull;
    const y=-.427*fall-spread*t+.013*fall*sin(16*t)+.024*span*sin(8.7*u-2.3*t);
    const x=u-.5-.014*sin(2*PI*u)*t;
    return [x,y,z,u,1-t];
  });
  patch('wineCurtain',36,14,(u,t)=>{
    const p=u*2-1,sag=1.-p*p;
    const knot=.55+.45*cos(PI*4*u);
    const fold=sin(18.51*u+.696*t+1.1*sin(u*6.9))+.43*sin(38.7*u-.94*t);
    const z=(.059+.088*t)*fold+.083*t*t+.041*knot*sin(4*t);
    const y=-t*(.767+.171*sag+.042*fold+.038*p)-.053*sag-.011*knot;
    return [(u-.5)*(1-.051*t)+.027*t*t,y,z,u,1-t];
  });
  // The thread bundle narrows at the binding. Separate clumps at its
  // lower end keep the silhouette soft when a viewer stands underneath.
  function fringe(u,t){
    const a=u*PI*2;
    const curl=cos(a*11+.6*t),w=sin(a*7+1.366*t);
    const r=(.185+.179*t+.063*Math.max(0,sin(t*6.3))+.077*t*t*curl+.037*w);
    return [r*sin(a)+.238*t*t,-t*(.926+t*t*(.038*w+.026*curl)),r*cos(a)+.166*t*t,u,1-t];
  }
  patch('wineTassel',48,12,fringe);
  const xyz=[],uv=[],idx=[];
  for(let i=0;i<42;i++){
    const u=i/42,a=PI*2*u,flare=.047+.052*cos(79*a+.256);
    const length=1.041+.054*sin(117*a)+.036*cos(2.831*i);
    for(let j=0;j<=7;j++){
      const t=j/7,[x,y,z]=fringe(u,t);
      const lift=.016+flare*t*t;
      const half=.026-.015*t;
      const k=xyz.length/3;
      for(const s of [-1,1]){
        xyz.push(x+lift*sin(a)+s*half*cos(a),y*length,z+lift*cos(a)-s*half*sin(a));
        uv.push(u+s*.005,1.-t);
      }
      if(j)idx.push(k-2,k,k-1,k-1,k,k+1);
    }
  }
  const edge=geo.wineThreads=new T.BufferGeometry();
  edge.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  edge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  edge.setIndex(idx);edge.computeVertexNormals();
}

// Separate the transmission of an unlined gauze shade from the reflection
// of dense, dyed brocade. All frequencies are in metres. Filter at the
// local pixel footprint to avoid a flickering grid as the camera turns.
const cityWeave=`
      float threadLight(vec2 uv,vec4 linen){
        float longSlub=noise(uv*vec2(104.,8.1));
        float crossSlub=noise(uv*vec2(11.3,86.));
        vec2 slub=vec2(longSlub,crossSlub)-.5;
        vec2 turn=uv*vec2(237.,193.)+.644*slub+1.41*(linen.ba-.5);
        vec2 fade=1.-smoothstep(vec2(.156),vec2(.59),fwidth(turn));
        vec2 weave=cos(6.283185*turn)*fade;
        float relief=weave.x+weave.y+.41*weave.x*weave.y;
        float density=.196*slub.x+.112*slub.y+.103*relief;
        return clamp(.99+density+5.13*(linen.r-.569)+2.64*(linen.g-.717),.478,1.527);
      }
      float stitchLine(float edge,float along){
        float antialias=max(.00026,.68*fwidth(edge));
        float line=1.-smoothstep(.00072-antialias,.00072+antialias,abs(edge));
        return line*(.592+.408*cos(along*633.))*(1.-smoothstep(.001,.005,antialias));
      }
      void gauze(inout vec3 albedo,inout vec3 N,inout vec3 emission){
        vec2 uv=st*size.xy;
        vec4 linen=texture(marketMaps,vec3(uv*2.91+seed,3.));
        float fibre=threadLight(uv,linen);
        vec2 cloth=st-.5;
        vec2 edge=(.5-abs(cloth))*size.xy;
        float hem=min(edge.x,edge.y);
        float stitch=stitchLine(hem-.022,edge.x<edge.y?uv.y:uv.x);
        vec2 label=.5+(cloth+.027*(linen.ba-.5))*vec2(.256,.291);
        float tone=texture(calligraphy,label).r;
        float bleed=(noise(uv*108.)-.5)*.251;
        float ink=smoothstep(.106,.59,tone+bleed);
        float edgeInk=smoothstep(.086,.339,tone)*(1.-smoothstep(.31,.726,tone));
        float bind=1.-smoothstep(.011,.028,hem);
        float stripe=1.-smoothstep(.001,.003,abs(hem-.037));
        float crease=sin(78.*(edge.x-edge.y)+uv.y*3.)*exp(-6.9*(edge.x+edge.y));
        // Thick ink absorbs warm light. Each of the four battens casts a
        // soft shadow and the bound, doubled-over edges admit very little.
        float lamp=exp(-dot(cloth*vec2(5.31,5.2),cloth-vec2(.028,-.061)));
        float penumbra=smoothstep(.003,.113,hem);
        float wear=clouds(uv*4.78+seed);
        float pass=(.249+1.126*lamp)*(.212+.788*penumbra);
        float dust=.57+.707*wear+.317*crease+.145*(noise(uv*26.7)-.5);
        vec3 glow=mix(vec3(1.,.427,.119),vec3(1.,.793,.441),lamp);
        glow*=fibre*dust*pass*(1.-.694*bind)*(1.-.648*stripe)*(1.-.757*stitch);
        vec3 dye=vec3(.056,.024,.012)*fibre*(.412+.947*wear+.132*edgeInk);
        glow*=mix(vec3(1.),dye,ink);
        albedo*=.183*fibre*(1.-.92*ink)*(1.-.611*stripe);
        emission=glow;
        N=relief(N,uv,3.46*(linen.ba-.5));
      }
      void wovenSilk(vec3 V,float scale,inout vec3 albedo,inout vec3 N,
                     inout vec3 emission,inout float rough){
        bool swag=mode==41.,flag=mode==43.;
        vec2 uv=st*size.xy;
        vec2 q=uv*vec2(3.511,3.427)+seed;
        vec4 linen=texture(marketMaps,vec3(q,3.));
        vec4 satin=texture(marketMaps,vec3(q*.731,4.));
        float thread=threadLight(uv,linen);
        vec2 page=vec2(st.x,1.-st.y);
        float repeats=swag?max(1.,floor(size.x/size.y+.5)):1.;
        page.x*=repeats;
        vec2 cell=mode==10.?vec2(1.,1.):vec2(0.,1.);
        if(swag)page.y=.332+.668*page.y;
        vec2 chart=vec2(fract(page.x),page.y)+.039*(linen.ba-.5);
        vec2 at=(cell+.006+.988*clamp(chart,0.,1.))/3.;
        vec3 mask=textureGrad(ornament,at,dFdx(page)/3.,dFdy(page)/3.).rgb;
        float edge=min(st.x,1.-st.x)*size.x;
        float hem=(flag?st.y-.287*abs(2.*st.x-1.):st.y)*size.y;
        float border=min(edge,hem);
        float braid=1.-smoothstep(.011,.017,abs(border-.023));
        float stitch=stitchLine(border-.038,hem<edge?uv.x:uv.y);
        float welt=1.-smoothstep(.003,.011,border);
        float pile=clamp(1.+(satin.g-.716)*1.492+(satin.r-.575)*3.65,.52,1.42);
        float dye=clouds(uv*3.62+seed);
        vec3 silk=albedo*(.677+.531*dye)*pile;
        float gold=max(mask.r,braid*.809);
        // Raised satin stitch reflects across the warp. Its tangent
        // follows the border even as the pennon folds around the knot.
        vec2 direction=flag&&hem<edge?vec2(.482*sign(st.x-.5),.847):vec2(.83,.12);
        float along=dot(uv,direction)*169.;
        float loop=cos(along*6.283185)*(1.-smoothstep(.11,.58,fwidth(along)));
        gold*=.917+.083*loop;
        gold=max(gold,.963*stitch);
        vec3 yarn=vec3(.664,.311,.094)*(.432+.946*satin.g);
        silk=mix(silk,vec3(.014,.135,.126)*pile,mask.g*.746);
        silk=mix(silk,yarn,gold*.899);
        silk*=1.-.526*mask.b;
        silk*=1.-.367*welt;
        // The edge is hemmed and the warp is pinched near the suspension.
        float tuck=swag?min(.5,edge):(.98-st.y)*size.y;
        float gather=mix(.561,1.,smoothstep(.0,.164,tuck));
        vec3 normal=normalize(n);
        float slope=abs(normal.y),slant=abs(normal.x)-abs(normal.z);
        float edgeLight=.22+.73*smoothstep(-.861,.879,slant-.66*normal.y);
        float folds=swag?.367+.631*slope*slope:.386+.728*edgeLight;
        float depth=.506+.58*sat(.5+normal.y);
        float shine=.123+.652*sat(slope*1.62);
        vec3 fabric=silk*mix(1.,thread,scale*.854)*gather;
        albedo=fabric*(swag?.71:flag?.851:.592)*folds;
        vec2 bump=(satin.ba-.5)*2.38+(linen.ba-.5)*2.84;
        vec2 seam=vec2(dFdx(gold),dFdy(gold));
        vec3 dx=dFdx(P),dy=dFdy(P);
        N=relief(N,uv,(bump+gold*vec2(.118*loop,.026))*scale);
        N=normalize(N-.00131*scale*(dx*seam.x/max(.000001,dot(dx,dx))+
                                      dy*seam.y/max(.000001,dot(dy,dy))));
        float sheen=pow(1.-abs(dot(N,V)),3.);
        vec3 warmth=vec3(1.,.812,.615);
        float light=swag?.286:flag?.231:.114;
        emission=fabric*warmth*((light+.104*gold)*folds*depth+.128*sheen);
        emission+=sqrt(fabric)*vec3(.043,.029,.021)*shine*thread*gather;
        rough=clamp(.638+.154*pile-.187*gold-.121*sheen,.46,.926);
      }
`;
