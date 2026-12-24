/* The axial landmarks as seen from the city and the moving tour.
   Reuse the near-view profiles and artwork at a smaller tessellation
   and texture size. Only these batches pay for the extra shading. */
const avenuePaint={hide:5,court:6,road:7,plaque:8,south:19,approach:110};

function avenueCourtSurface(T,skin,noise){
  const hide=gateDrumSkin(T,320);
  const inlay=terraceInlay(T,256);
  const tablet=architecturalPlaque(T,['朱雀門','明德門'],256);
  inlay.anisotropy=2;
  const shapes={
    casing:new T.BoxGeometry(),facet:new T.OctahedronGeometry(.5),
    westPier:gatePier(T,-1),eastPier:gatePier(T,1),
    drumBarrel:new T.CylinderGeometry(.5,.5,1,36),
    hide:new T.CircleGeometry(.5,40),plaque:new T.PlaneGeometry()
  };
  const co=Math.cos(drumStation.angle),si=Math.sin(drumStation.angle);
  const material=new T.ShaderMaterial({
    defines:{JOINERY:1},
    uniforms:{...skin.uniforms,hide:{value:hide},tilework:{value:inlay},tablet:{value:tablet}},
    vertexShader:skin.vertexShader,
    fragmentShader:noise+finishShader+`
      uniform sampler2D hide,tilework,tablet;
      ${mingdeRunner}
      varying vec3 world,n,paint;
      varying vec2 st;
      flat varying float mode;
      flat varying vec2 extent;
      void main(){
        vec3 pos=world;
        float x=abs(pos.x),y=pos.y,z=pos.z-(${CHANGAN.palaceGate.toFixed(1)});
        float dist=distance(pos,cameraPosition);
        vec3 N=normalize(n),V=normalize(cameraPosition-pos);
        vec3 base=paint;
        float layer=-1.-mode;
        float rough=layer==WOOD?.43:layer==BRASS?.32:.73;
        float metal=layer==BRASS?1.:0.;
        float face=abs(N.y);
        float shade=1.,spill=0.;
        bool signboard=mode==${avenuePaint.plaque}.||mode==${avenuePaint.south}.;
        if(signboard){
          base=texture2D(tablet,vec2(st.x,(st.y+(mode==${avenuePaint.plaque}.?1.:0.))*.5)).rgb;
          rough=.51;
        }else if(mode==${avenuePaint.hide}.){
          base=texture2D(hide,st).rgb;
          base*=1.-.46*smoothstep(.407,.51,length(st-.5));
          rough=.58;
        }else if(mode==${avenuePaint.court}.){
          vec2 uv=vec2(x/46.,(46.-(pos.z-(${CHANGAN.platform.toFixed(1)})))/147.);
          vec3 dye=texture2D(tilework,uv).rgb;
          dye*=1.-smoothstep(.95,1.,uv.x);
          base=mix(base,vec3(.165,.178,.219),dye.b);
          base=mix(base,vec3(.741,.142,.084),dye.r);
          base=mix(base,vec3(1.,.705,.326),dye.g);
          metal=dye.g;
          base*=.86+.14*face;
          layer=STONE;
        }else if(mode==${avenuePaint.road}.||mode==${avenuePaint.approach}.){
          // One continuous cloth strip over both the landing and the steps.
          vec2 slab=pos.xz/vec2(2.73,1.68);
          slab.x+=.5*mod(floor(slab.y),2.);
          vec2 seam=.5-abs(fract(slab)-.5);
          vec2 w=clamp(fwidth(slab),.002,.28);
          float joint=1.-min(smoothstep(0.,w.x+.013,seam.x),smoothstep(0.,w.y+.019,seam.y));
          base*=.96+.048*hash(floor(slab))-.36*joint*face*(1.-smoothstep(15.,87.,dist));
          if(mode==${avenuePaint.approach}.){
            vec2 band=runner(pos)*step(.9,n.y);
            base=mix(base,vec3(.59,.112,.113),band.x);
            base=mix(base,vec3(.926,.625,.286),band.y);
          }else{
            float edge=abs(x-4.6);
            float piping=1.-smoothstep(.049,.126+fwidth(x),min(edge,abs(x-4.17)));
            float embroidery=abs(fract(pos.z*.367)-.5);
            float cord=1.-smoothstep(.048,.108,abs(x-3.37-1.23*embroidery));
            base=mix(base,vec3(.59,.112,.113),1.-smoothstep(4.5,4.69,x));
            base=mix(base,vec3(.926,.625,.286),max(piping,.37*cord));
            // Pick up the small sun rosette from the terrace artwork.
            vec2 rosette=vec2(x,mod(z+7.,14.)-7.)*1.43;
            vec2 mark=texture2D(tilework,(rosette+vec2(0.,28.1))/vec2(46.,147.)).rg;
            float disk=1.-smoothstep(2.38,2.57,length(rosette));
            base=mix(base,vec3(.961,.584,.226),disk*(.15*mark.r+.67*mark.g));
          }
          // Contact at the real, rotated foot of each trestle. A wider
          // penumbra darkens the stone before the gate and under the eave.
          vec2 q=vec2(x-${drumStation.x.toFixed(2)},z-${drumStation.z.toFixed(2)});
          q=mat2(${co},-${si},${si},${co})*q;
          float foot=length(max(abs(q)-vec2(5.25,3.985),0.));
          bool south=pos.z>0.;
          float station=south?pos.z-(${CHANGAN.southGate.toFixed(1)}):z;
          float piers=length(max(vec2((south?8.54:6.81)-x,abs(station)-10.846),0.));
          float gap=min(foot,piers);
          shade*=.47+.53*smoothstep(0.,2.87,gap);
          shade*=.61+.39*smoothstep(7.,16.,abs(station));
          float rail=south?length(vec2(x-9.,mod(station+2.5,15.)-7.5)):
            length(vec2(x-16.,mod(z+31.45,6.9)-3.45));
          spill=.516*exp(-.411*rail)*smoothstep(-34.,-27.,station);
          shade*=1.-.27*smoothstep(13.7,16.,south?x+7.:x);
          layer=STONE;
        }
        if(layer==PLASTER){
          vec2 uv=vec2(pos.x+pos.z*.371,y);
          base*=.891+.16*noise(uv*.329)+.105*noise(uv*vec2(2.4,.491));
          float row=y/2.136;
          vec2 joint=vec2(uv.x/4.384+.5*mod(floor(row),2.),row);
          vec2 edge=.5-abs(fract(joint)-.5);
          vec2 aa=clamp(fwidth(joint),.001,.23);
          float mortar=1.-min(smoothstep(.0,.009+aa.x,edge.x),smoothstep(.0,.011+aa.y,edge.y));
          base*=1.-.219*mortar*(1.-smoothstep(25.,90.,dist));
        }
        if(layer>=0.&&dist<58.&&cameraPosition.y>0.)
          surfaceFinish(pos,n,extent,layer,1.-smoothstep(22.,58.,dist),N,base,rough);
        // Warm reflected light comes up from the courtyards. The overhangs
        // leave the upper parts of the piers and the throne hall in shade.
        float gate=1.-smoothstep(20.,43.,abs(z));
        float apron=1.-smoothstep(3.,22.,abs(z-24.));
        float arcade=gate*(1.-smoothstep(21.,30.,y));
        float hall=smoothstep(174.,213.,-z);
        float eave=arcade*smoothstep(14.,25.,y)+hall*smoothstep(56.,94.,y);
        float sun=max(0.,dot(N,normalize(vec3(-.67,.78,.31))));
        float lift=.452+.352*sun+.071*max(0.,N.y);
        vec3 light=vec3(.91,.93,1.16)*lift*(1.-.57*min(eave,1.));
        float warmth=gate*(.167+.446*exp(-.179*abs(x-8.)))*exp(-.157*abs(y-9.));
        warmth+=apron*(.059+.182*exp(-.153*abs(y-7.)));
        warmth+=hall*.743*exp(-.038*abs(y-27.)-.015*x);
        warmth+=.198*exp(-.087*abs(y-14.)-.019*abs(z+${(-gateAxis.terrace).toFixed(1)})-.031*x);
        light=shade*(light+vec3(1.,.607,.328)*(warmth+spill));
        vec3 R=reflect(-V,N);
        float gleam=pow(max(0.,dot(R,normalize(vec3(-.27,.53,.85)))),mix(66.,7.,rough));
        float edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
        vec3 spec=vec3(.235,.27,.43)*(edge+.69*gleam);
        spec+=vec3(1.,.521,.16)*(.141+.69*gleam)*warmth;
        vec3 colour=base*light+spec*(1.-rough)*(.416+.94*metal)*shade;
        // Compress only the highlights, preserving the amber hue and
        // the painted surface underneath the lights.
        float hot=max(colour.r,max(colour.g,colour.b));
        colour/=1.+.676*max(0.,hot-.759);
        if(signboard)colour=base*(.93+.1*st.y);
        if(mode==${avenuePaint.hide}.)colour*=.951;
        float aerial=1.-exp(-max(0.,cityDistance(dist)-12.)*.00087);
        gl_FragColor=vec4(mix(colour,vec3(.353,.324,.449),aerial),1.);
      }`
  });
  return {shapes,material,textures:[hide,inlay,tablet]};
}

function buildAvenueCourt(kit,landmarks){
  const {put,box,beam,halo,hall,roof,rand,wood,stone,plaster,brass}=kit;
  const {both,ink,red,ivory,fire,gold,bronze,timberColor,pylon,lantern,bracket,jade,wine}=landmarks;
  const {palaceGate:g,platform:p,palace:Z}=CHANGAN;
  const {sin,cos,PI,abs}=Math;
  const {foot,landing,deck,rise,upperRise,approach,ascent,steps}=gateAxis;
  const top=deck+rise;
  const sand=0xd1bba3;
  const block=(...args)=>put('casing',...args);
  const jewel=(...args)=>put('facet',...args);

  function gateDrums(){
    for(const side of both){
      const {yaw,at}=drumFrame(side,g);
      const board=(a,b,d,w,h,l,color,k=wood)=>block(...at(a,b,d),w,h,l,color,k,yaw);
      const shell=(d,r,t,color,k)=>put('drumBarrel',...at(0,0,d),r*2,t,r*2,color,k,yaw,0,PI/2);
      board(0,-8.96,0,10.5,1.67,7.97,0x65303a);
      board(0,-8.15,0,11.07,.252,8.38,bronze,brass);
      board(0,-7.39,0,9.54,1.32,5.4,timberColor);
      board(0,-6.64,0,10.87,.29,6.17,0xcd8741,brass);
      shell(0,5.63,3.85,0x61182a,wood);
      shell(0,5.71,.52,0x272331,brass);
      for(const d of both){
        shell(1.67*d,5.738,.17,bronze,brass);
        shell(1.953*d,5.54,.28,0x3a1821,wood);
        const rot=yaw+(d<0?PI:0);
        put('hide',...at(0,0,2.104*d),9.932,9.932,1,0xffffff,avenuePaint.hide,rot);
        for(let i=0;i<40;i++){
          const t=PI*i/20;
          jewel(...at(5.167*cos(t),5.167*sin(t),2.1*d),.27,.27,.24,gold,brass,rot);
        }
        for(const y of [-7.91,-6.96]){
          board(0,y,2.78*d,9.46,.084,.25,gold,brass);
        }
        for(const x of [-3.79,0,3.79]){
          board(x,-7.43,2.853*d,.646,.646,.16,jade,brass);
          jewel(...at(x,-7.43,2.99*d),.42,.69,.43,gold,brass,yaw);
        }
        beam(...at(d*3.58,-6.75,0),...at(d*6.108,-2.626,0),.95,wine,wood);
        board(d*6.108,-.879,0,.98,4.37,1.18,wine);
        board(d*6.108,1.3,0,1.277,.342,1.491,gold,brass);
        board(d*6.108,-2.4,0,1.187,.203,1.43,bronze,brass);
        jewel(...at(d*6.108,0,.632),1.058,1.315,.561,gold,brass,yaw);
        board(d*6.108,-1.492,.771,.209,1.81,.244,red);
      }
    }
  }

  function gatehouse(){
    for(const s of both){
      put(s>0?'eastPier':'westPier',0,0,g,1,1,1,sand,plaster);
      for(const [y,w,h,d,c,k] of [
        [2.58,16.76,1.17,22.28,0x343344,stone],[3.49,16.43,.52,22.06,ivory,stone],
        [24.66,13.91,.87,18.24,sand,stone],[25.22,14.52,.27,18.96,bronze,brass],
        [25.85,15.13,.97,19.5,jade,wood],[26.59,15.97,.45,20.06,wine,wood]
      ])block(s*(7.46+w*.5),y,g,w,h,d,c,k);
      // A folded gate leaf on the inside of each stone pier.
      block(s*7.15,14.3,g,.69,24.62,15.35,red,wood);
      for(let j=-3;j<=3;j++){
        box(s*6.78,14.3,g+j*2,.13,24.1,.116,bronze,brass);
        for(let k=0;k<7;k++)jewel(s*6.674,6.36+k*2.71,g+j*2,.34,.288,.288,gold,brass);
      }
      for(const f of both){
        const front=g+f*9.786;
        for(const x of [10.59,19.62]){
          beam(s*x,3.62,g+f*10.86,s*x,24.46,g+f*8.85,.243,bronze,brass);
          for(const d of both)beam(s*x,14+d*8.8,g+f*(9.85-.83*d),s*15.12,14+d*5.86,g+f*(9.91-.56*d),.207,bronze,brass);
        }
        const rot=f>0?0:PI;
        put('pole',s*15.12,14.06,front+f*.23,5.73,.62,5.73,jade,brass,rot,0,PI/2-.094);
        for(let i=0;i<12;i++){
          const a=i*PI/6;
          jewel(s*15.12+2.56*sin(a),14.06+2.56*cos(a),front+f*(.61-.243*cos(a)),.73,1.23,.38,gold,brass,rot,-a*f);
        }
        jewel(s*15.12,14.06,front+f*.716,2.04,3.567,1.12,0x60bdba,brass);
        block(s*8.12,14.01,front,1.18,24.15,1.377,0xbd3520,wood);
        for(const y of [3.14,4.02,22.73,24.15])box(s*8.12,y,front,1.52,.309,1.643,gold,brass);
        for(let j=0;j<3;j++)beam(s*7.93,22.36+j,front,s*4.429,26.769+j*.37,front+f*.344,.44,red,wood);
        for(const x of [11.41,16.71]){
          box(s*x,31.32,front-f*.54,5.11,2.618,.283,0xffbe6b,2);
          for(let i=-2;i<=2;i++)box(s*x+i,31.32,front-f*.316,.164,2.89,.149,wine,wood);
          halo(s*x,31.29,front+f*.091,8.4,0xff6c1e);
        }
        for(let j=0;j<=10;j++)box(s*(9.262+j*1.219),27.56,front+f*.59,.19,1.557,.2,red,wood);
        for(const y of [27.38,28.21])box(s*15.33,y,front+f*.59,12.57,.247,.341,bronze,brass);
      }
    }
    block(0,28.432,g,44.2,3.12,17.91,wine,wood);
    block(0,32.06,g,42.7,4.78,16.88,0x173749,wood);
    for(const [y,w,h,d,c,k] of [
      [26.962,46.33,.344,19.83,bronze,brass],[28.64,45.86,.644,19.02,jade,wood],
      [29.316,46.18,.574,20.37,red,wood],[29.721,46.38,.18,20.72,gold,brass],
      [33.13,45.42,.47,19.6,red,wood],[33.63,46.92,.286,20.95,bronze,brass],
      [34.496,47.93,.683,23.92,wine,wood]
    ])block(0,y,g,w,h,d,c,k);
    for(const f of both){
      for(const x of [-21.37,-19.27,-14.11,-8.75,-5.55,0,5.55,8.75,14.11,19.27,21.37]){
        box(x,30.86,g+f*9.91,.54,5.53,.811,red,wood);
        if(f>0)bracket(x,32.961,g+10.89,1.52);
        if(abs(x)===19.27||abs(x)===5.55)lantern(x,32.223,g+f*12.269,1.83);
      }
      block(0,30.982,g+f*10.528,11.38,3.972,.71,bronze,brass);
      put('plaque',0,30.982,g+f*10.902,10.896,3.5,1,0xffffff,avenuePaint.plaque,f>0?0:PI);
    }
    for(let j=-4;j<=4;j++){
      box(j*1.51,26.64,g,.38,.457,19.07,red,wood);
      for(let i=-2;i<=2;i++)box(j*1.51,26.374,g+i*3.83,.296,.125,1.98,bronze,brass);
    }
    for(const s of both){
      for(const dz of [-7,0,7])lantern(s*5.893,10.853,g+dz,1.273);
      halo(s*8,9.42,g+13.27,13.61,0x733a19);
    }
    roof(0,35,g,48,5.5,25);
    roof(0,40,g,32,4,19);
  }

  function courtRoad(){
    const z=g+foot,start=p-approach;
    const end=g+94;
    block(0,deck*.5,(z+end)*.5,33,deck,end-z,0xb0a1a2,avenuePaint.road);
    for(const s of both){
      box(s*16,2.27,g+32,1.14,.63,124,0x583440,stone);
      for(const h of [2.96,3.797])box(s*16,h,g+32,.423,.242,124,h>3?bronze:red,wood);
      box(s*11,2.045,g+32,.26,.071,124,bronze,brass);
      for(let j=0;j<36;j++){
        const d=g-28+j*3.45;
        box(s*16,3.275,d,.42,1.938,.42,red,wood);
        if(j%2===0){
          box(s*16,4.213,d,.665,.314,.665,bronze,brass);
          box(s*16,4.91,d,.788,1.12,.788,fire,1);
          box(s*16,5.54,d,1.,.185,1.,ink,wood);
          halo(s*16,4.943,d,6.468,0xff7928);
        }
      }
      // The archive miniature has no quays. In the city the gatehouses
      // and the mooring stairs are built together in buildPalaceEnclosure.
      if(!kit.plan){
        block(s*166,4,-255,295,8,10,0x693947,plaster);
        for(const h of [1.2,6.51,7.84])box(166*s,h,-255,295,.31,10.81,h>7?bronze:ink,brass);
        for(let i=0;i<16;i++)box(s*(22+i*8.53),4.06,-249.92,1.168,8.3,.641,wine,wood);
        for(const dx of [56,132,204,282])hall(dx*s,8,-255,26,2,false);
      }
      for(const q of both){
        box(s*185,1.1,-188+q*61,333,2.2,2,0x593333);
        box(s*185,2.23,-188+q*61,333,.11,2,gold,1);
      }
    }
    function stair(a,b,y,rise,width,count,finish){
      const run=a-b,d=run/count;
      for(let i=0;i<count;i++){
        const h=y+rise*(i+1)/count,depth=a-d*(i+.5);
        block(0,h/2,depth,width,h,d,i%3?sand:0xc7b09d,finish);
      }
      for(const s of both){
        const x=s*(width*.5+.22);
        for(const [dy,w,c] of [[.471,1.51,0x885640],[1.65,.413,red],[2.25,.327,bronze]])
          beam(x,y+dy,a,x,y+dy+rise,b,w,c,wood);
        for(let i=0;i<=12;i++){
          const t=i/12,h=y+t*rise,v=a-t*run;
          box(x,h+1.274,v,.565,2.587,.565,red,wood);
          box(x,h+2.508,v,.826,.26,.826,bronze,brass);
          if(i%3===0)lantern(x,h+3.263,v,1.032);
        }
      }
    }
    stair(z,g+landing,deck,rise,35,48,avenuePaint.road);
    if(kit.geo){
      const {geometry,r,start:angle}=terracePlinth(kit.T,56);
      kit.geo.dais=geometry;
      put('dais',0,-2,p,1,1,1,0xd7c0ac,avenuePaint.court,0,0,-PI/2);
      // Leave both stair openings clear. The floor and the inlay meet on
      // the last stair instead of burying it in the round foundation.
      const arcs=56;
      const at=(i,h,radius)=>{
        const a=angle+(2*PI-2*angle)*i/arcs;
        return [radius*sin(a),h,p+radius*cos(a)];
      };
      for(let j=0;j<arcs;j++){
        const [x,,v]=at(j,top,r);
        if(v<p&&abs(x)<24)continue;
        for(const h of [top+.18,top+1.96])beam(...at(j,h,r),...at(j+1,h,r),.421,h>top+1?bronze:wine,wood);
        box(x,top+1.09,v,.533,2.314,.533,red,wood);
        if(j%3===0)lantern(x,top+2.821,v,1.165);
      }
    }
    stair(start,start-ascent,top,upperRise,45,steps,avenuePaint.court);
    block(0,top+upperRise-.164,start-ascent-4.918,45,.329,9.836,ivory,avenuePaint.court);
  }

  function palace(){
    block(0,9.991,Z-18.7,284,20,95.8,0x612d33,plaster);
    block(0,20.681,Z-18.7,287,1.61,97.88,0xd99e6a,stone);
    block(0,57.42,Z-4.41,55.38,72.61,45.71,0x582532,wood);
    block(0,57.41,Z+23.8,58,72.48,8.13,0xb59880,plaster);
    if(kit.geo)palaceReliefs(kit,Z,0xf8dab4,plaster,true);
    const arch=[[0,80.86],[14.937,66.1],[14.937,52.95],[13.78,46.6],[9.2,41.36],[1,35.32]];
    for(const s of both){
      if(kit.geo){
        const {T}=kit;
        palaceFillets((list,w,c,k=brass)=>{
          const curve=new T.CatmullRomCurve3(list.map(([x,y,d])=>new T.Vector3(x*s,y,Z+d)));
          const points=curve.getPoints(11);
          for(let i=1;i<points.length;i++)beam(...points[i-1].toArray(),...points[i].toArray(),w*1.86,c,k);
        },bronze,gold,1);
      }
      pylon(76*s,Z,29,61);
      box(s*42,42,Z-24,33,45,33,0x712c2f);
      for(const [x,h] of [[19.4,47],[24.1,48]]){
        block(s*x,65,Z+29.72,3.54,h,3.27,ivory,plaster);
        box(s*x,65,Z+31.66,.416,h,.65,bronze,brass);
        jewel(s*x,87.37,Z+32.02,4.379,8.845,1.73,0xffb255,brass);
      }
      for(let j=1;j<arch.length;j++){
        for(const [w,d,k,c] of [[4.16,31.38,plaster,ivory],[.656,33.69,brass,gold]]){
          const a=([x,y])=>[s*x,y,Z+d];
          beam(...a(arch[j-1]),...a(arch[j]),w,c,k);
        }
      }
      for(const [x,b,m,h,c] of [[12.16,41.91,65.31,77.49,bronze],[8.731,41.46,57.74,73.68,gold],
        [5.47,47.14,57.83,68.21,bronze]]){
        beam(s*x,m,Z+33.78,0,h,Z+33.78,.568,c,brass);
        beam(s*x,m,Z+33.78,s*(x>10?x*.54:0),b,Z+33.78,.526,c,brass);
      }
      for(let i=0;i<8;i++){
        const x=s*(1.73+i*2.76);
        block(x,91.4,Z+31,1.7,6.575,6.32,red,wood);
        box(x,91.49,Z+34.339,.45,6.13,.58,gold,brass);
      }
      for(let j=0;j<5;j++)bracket(s*(23.047+j*6.06),87.95,Z+30.72,4.607);
      for(let n=0;n<5;n++){
        const w=72-n*4;
        block(92*s,20+n*2,Z+14,w,2.3,82,0x692936,wood);
        box(92*s,20.97+n*2,Z+14,w+.716,.318,83,bronze,brass);
        for(let k=-4;k<=4;k++)box(92*s+k*5.68,19.97+n*2,Z+55.13,3.68,.597,.54,0xffaf47,2);
      }
      const X=92*s;
      block(X,33.71,Z+37.8,46.17,9.52,19.21,wine,wood);
      box(X,34.478,Z+37.8,46.55,4.572,19.638,0xe28e4a,2);
      for(let k=-4;k<=4;k++){
        const x=X+k*5.46;
        box(x,33.923,Z+47.821,1.05,8.633,1.377,red,wood);
        if(k%2===0)lantern(x,35.63,Z+51.33,1.81);
      }
      put('tile',X,38.43,Z+37.8,56.47,6.181,30.449,ink,3);
      halo(16*s,32,Z+45,38,0x8b3f13);
    }
    for(let j=-1;j<=1;j++){
      const x=j*11.183,r=j?3.964:5.87,h=j?31.74:35.13;
      block(x,(h+21.5)*.5,Z+28.11,r*2,h-21.5,.34,0x4a1b21,wood);
      put('drumBarrel',x,h,Z+28.10,2*r,.391,2*r,0x4a1b21,wood,0,0,PI/2);
      for(const s of both)box(x+s*r,(h+21.5)*.5,Z+28.52,.48,h-21.5,.47,bronze,brass);
      for(let q=0;q<12;q++){
        const arc=i=>[x+r*cos(i*PI/12),h+r*sin(i*PI/12),Z+28.58];
        beam(...arc(q),...arc(q+1),.52,bronze,brass);
      }
      for(const y of [22.32,26.66,31.59])box(x,y,Z+28.59,2*r,.316,.193,bronze,brass);
      jewel(x,28.47,Z+28.89,r*1.04,r*1.04,.542,bronze,brass);
      jewel(x,28.47,Z+29.17,r*.65,r*.65,.414,0x4b8084,brass);
      box(x,29.18,Z+28.4,.184,15.26,.232,fire,1);
      for(let i=-2;i<=2;i++)box(x+r*i*.336,28.41,Z+28.46,.129,13.17,.144,bronze,brass);
      halo(x,27,Z+31.09,14,0x8a411b);
    }
    for(const [d,w,h,c,k] of [[30.33,19.56,33.22,0xe39950,brass],[32.16,12.47,23.04,ivory,plaster],
      [34.46,3.93,11.68,gold,brass]])put('facet',0,57.01,Z+d,w,h,3.38,c,k);
    jewel(0,81.1,Z+34.78,4.74,8.83,3.6,bronze,brass);
    jewel(0,81.1,Z+36.03,2.36,5.65,2.38,ivory,stone);
    halo(0,57,Z+37,18,0xc97c21);
    halo(0,27,Z+54,72,0x8e431b);
    for(let n=0;n<5;n++){
      const w=94+9.17*n,y=92.3+2.11*n,d=62.97+n*4.16;
      block(0,y,Z,w,2.59,d,n%2?wine:0x3a2531,wood);
      box(0,y+.596,Z,w+.779,.369,d+.947,n%2?bronze:0xe5ac67,brass);
      for(let j=-6;j<=6;j++)box(j*w*.072,y-.386,Z+d*.5,3.817,1.48,3.858,n%2?jade:red,wood);
    }
    for(let j=-12;j<=12;j++){
      const x=j*4.921;
      bracket(x,99.43,Z+39.752,2.493);
      if(j%3===0)lantern(x,98.993,Z+42.436,1.85);
    }
    roof(0,103,Z,137,10,87);
    for(let n=0;n<3;n++){
      const w=[75,64,45][n],y=110+n*12;
      block(0,y+2.67,Z,w*.817,8.12,w*.57,wine,wood);
      box(0,y+3.17,Z,w*.819,3.68,w*.58,0xffad56,2);
      for(let i=-4;i<=4;i++){
        const x=i*w*.096;
        box(x,y+3.08,Z+w*.295,.94,7.27,1.35,red,wood);
        bracket(x,y+5.31,Z+w*.309,1.864);
        if(i%2===0)lantern(x,y+4.082,Z+w*.35,1.42);
      }
      roof(0,y+7,Z,w,6,w*.76);
    }
    for(const s of both)for(const x of [195,280,360]){
      const backdrop=Z+rand()*118;
      if(!kit.plan)hall(s*x,0,backdrop,44,3,false);
    }
  }

  gateDrums();
  gatehouse();
  courtRoad();
  palace();
}
