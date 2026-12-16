// Deposit the light at the actual centres of the oil cups and desk lamps
// when the room is entered. One filtered 3D sample returns the local light
// and the weighted direction to its sources, even between adjacent desks.
function councilLanterns(T,scene){
  const w=144,h=44,d=220,step=.16;
  const data=new Uint8Array(w*h*d*4);
  for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=data[i+2]=128;
  const m=new T.Matrix4(),centre=new T.Vector3(),size=new T.Vector3();
  for(const part of scene.children){
    if(!part.isInstancedMesh)continue;
    const kinds=part.geometry.attributes.kind;
    for(let j=0;j<part.count;j++){
      if(kinds.getX(j)!==46)continue;
      part.getMatrixAt(j,m);
      const {x,y,z}=centre.setFromMatrixPosition(m);
      if(y>=6)continue;
      size.setFromMatrixScale(m);
      const radius=Math.min(2.33,.684+3.72*size.x);
      const reach=Math.ceil(radius/step),k=radius*.164;
      const a=(x+11.52)/step-.5,b=(y+.32)/step-.5,c=(z+15.36)/step-.5;
      for(let l=Math.max(0,Math.floor(c)-reach);l<d&&l<c+reach;l++){
        for(let v=Math.max(0,Math.floor(b)-reach);v<h&&v<b+reach;v++){
          for(let u=Math.max(0,Math.floor(a)-reach);u<w&&u<a+reach;u++){
            const dx=(a-u)*step,dy=(b-v)*step,dz=(c-l)*step;
            const r2=dx*dx+dy*dy+dz*dz;
            if(r2>=radius*radius)continue;
            const value=229*(1-r2/(radius*radius))**2/(1+r2/(k*k));
            const i=4*((l*h+v)*w+u);
            const energy=Math.min(255-data[i+3],Math.round(value));
            const s=.455*energy/Math.sqrt(r2+.006);
            data[i]+=Math.round(dx*s);data[i+1]+=Math.round(dy*s);data[i+2]+=Math.round(dz*s);
            data[i+3]+=energy;
          }
        }
      }
    }
  }
  const field=new T.Data3DTexture(data,w,h,d);
  field.magFilter=field.minFilter=T.LinearFilter;
  field.needsUpdate=true;
  return field;
}

function councilLight(T){
  const moonDir=[.119,1,-.076],west=[-1,.318,.163];
  const sun=(dir,span,size)=>[new T.OrthographicCamera(-span,span,span,-span,.5,89),
    [38*dir[0],38*dir[1]+5.6,38*dir[2]+1.8],[0,5.6,1.8],size];
  const environment={lanterns:{value:null},vapour:{value:null}};
  const sky=`
    float cloud=fBm(d.xz*7.+fBm(d.xz*16.));
    vec3 sky=vec3(1.933,1.782,1.317)*(.81+cloud*.494);
    sky+=vec3(6.017,4.682,1.99)*exp(-4.21*distance(d,normalize(moonDir)));
    sky=mix(vec3(.47,.329,.198),sky,smoothstep(-.17,.874,d.y));
  `;
  const air=`
    uniform mat4 observer,moonSpace,keySpace;
    uniform highp sampler2DShadow moonMap,keyMap;
    uniform sampler2D vapour;
    uniform vec3 moonLight;
${interiorMist}
    vec3 airlight(vec3 p,float jitter){
      vec3 eye=observer[3].xyz,dir=mat3(observer)*normalize(p);
      float dist=min(length(p),37.);
      float dt=dist/16.;
      vec3 stepV=dir*dt,q=eye+jitter*stepV;
      vec3 uv=(moonSpace*vec4(q,1.)).xyz,du=(moonSpace*vec4(stepV,0.)).xyz;
      vec3 ray=(keySpace*vec4(q,1.)).xyz,dr=(keySpace*vec4(stepV,0.)).xyz;
      vec3 energy=vec3(0.);
      for(int j=0;j<16;j++){
        float span=length(q.xz+moonLight.xz*(10.-q.y));
        float west=1.-smoothstep(-10.613,.441,q.x);
        float neck=1.-smoothstep(1.19,4.002,span);
        float light=textureLod(moonMap,uv,0.);
        float window=textureLod(keyMap,ray,0.);
        float under=1.-smoothstep(9.7,11.531,q.y);
        float wake=1.-smoothstep(3.96,11.53,q.z);
        energy.x+=under*neck*(.16+light*.782)*(.92-.37*smoothstep(3.42,9.09,q.y));
        energy.y+=west*window*wake*(1.-smoothstep(4.1,6.1,q.y));
        float overhead=length(vec3(.873*q.x-.747,q.y-9.749,q.z*.866+.223));
        energy.z+=(1.-smoothstep(.88,3.23,overhead))*(.252+.748*light);
        q+=stepV;uv+=du;ray+=dr;
      }
      energy*=dt*vec3(.047,.019,.177);
      energy.x+=.079*wisp(eye,dir,dist,vec3(-1.26,1.662,-.34),vec3(2.92,.663,3.246),vec2(.141,.124));
      energy.x+=.102*wisp(eye,dir,dist,vec3(.95,3.517,-3.2),vec3(2.185,1.175,3.015),vec2(-.161,.29));
      return clamp(energy,0.,1.);
    }
  `;
  const shade=`
    uniform highp sampler3D lanterns;
    // The timber landings are stepped. Soft contact at the feet and
    // underneath each cushion is evaluated in that desk's own plan.
    float underDesk(vec2 p){
      float x=abs(p.x),z=p.y;
      if(x<1.926||x>8.266||z< -6.395||z>11.687||abs(z-3.191)<.7445)return 1.;
      float row=mod(x-1.926,1.585)-.7925;
      float bay=z<3.191?mod(z+6.395,1.473583)-.736792:mod(z-3.9355,1.50625)-.753125;
      vec2 local=z<6.948?vec2(bay,-row):vec2(row,.789833-mod(z-6.948,1.579667));
      vec2 foot=abs(vec2(abs(local.x)-.464,local.y-.372))-vec2(.034,.186);
      vec2 mat=abs(local+vec2(0.,.279))-vec2(.399,.269);
      vec2 tray=abs(local-vec2(0.,.372))-vec2(.462,.163);
      float small=min(length(max(vec2(0.),foot)),length(max(vec2(0.),mat)));
      return (.224+.776*smoothstep(.0,.156,small))*(.67+.33*smoothstep(0.,.32,length(max(vec2(0.),tray))));
    }
    vec3 reflection(vec3 R,float rough,float polish){
      vec3 light=mix(vec3(.081,.059,.043),vec3(.205,.159,.116),.5+.5*R.y);
      float t=(-10.829-P.x)/min(R.x,-.012);
      vec2 window=P.zy+R.zy*t;
      float west=smoothstep(.1,.446,-R.x)*(1.-smoothstep(1.72,2.464,abs(window.y-3.59)));
      west*=1.-smoothstep(5.2,11.445,abs(window.x-1.2));
      light+=vec3(1.452,1.038,.635)*west*(.752+.248*sin(window.x*4.26));
      float d=length(P.xz+R.xz*(9.7-P.y)/max(.016,R.y));
      float crown=smoothstep(.027,.715,R.y)*(1.-smoothstep(1.449,3.128,abs(d-2.345)));
      light+=vec3(2.462,1.873,.963)*crown;
      return surroundings(light,R,rough,.431*polish);
    }
    vec3 shade(vec3 base,vec3 N,vec3 V,float rough,float metal,float polish){
      vec3 R=reflect(-V,N),a=base*(1.-.932*metal),f0=mix(vec3(.035),base,metal);
      vec3 L=normalize(keyLight-vec3(0.,5.6,1.8));
      float hall=1.-smoothstep(5.871,12.4,P.z);
      float side=1.-smoothstep(5.132,10.01,abs(P.x));
      float high=smoothstep(3.66,10.38,P.y);
      float rear=1.-smoothstep(-12.389,-6.923,P.z);
      float western=1.-smoothstep(-9.73,2.91,P.x);
      float canopy=length(P.xz+moonLight.xz*(10.-P.y));
      float halo=1.-smoothstep(1.24,4.682,canopy);
      float centre=1.-smoothstep(1.831,6.977,length(P.xz));
      float reveal=1.-smoothstep(2.461,4.571,length(P.xz+moonLight.xz*(16.-P.y)));
      float key=P.y<6.538?visibility(keyMap,keySpace,P+N*.022,.00127):0.;
      float top=reveal>0.?visibility(moonMap,moonSpace,P+N*.019,.00109)*reveal:0.;
      float local=.176+.317*side+.247*western+.148*high+.331*rear;
      local*=.388+.612*hall;
      float sky=.308+.692*smoothstep(.038,.748,skyAccess);
      float face=smoothstep(-.462,.943,N.y);
      vec3 ambience=mix(vec3(.31,.207,.115),vec3(.387,.35,.247),face);
      vec3 env=reflection(R,rough,polish);
      float rim=fifth(1.-sat(dot(N,V)));
      float exposure=.478*local+.121*key+.253*top+.174*centre;
      vec3 result=sky*(a*ambience*local+env*mix(f0,vec3(1.),.762*rim)*exposure);
      if(top>0.)result+=brdf(moonLight,V,N,a,f0,max(rough,.29))*vec3(3.782,2.874,1.395)*top;
      if(key>0.)result+=brdf(L,V,N,a,f0,max(rough,.317))*vec3(1.489,.984,.483)*key*hall;
      // A wide, soft return from the bright rim and a lower bounce off
      // the pale boards under the speaker. The two shadow maps account
      // for the separate sun shafts through the grille and the skylight.
      vec3 overhead=normalize(vec3(.391,9.526,-.254)-P);
      vec3 diff=brdf(overhead,V,N,a,f0*sky,max(.372,rough));
      result+=diff*sky*vec3(1.77,1.367,.612)*(.042+.176*centre+.336*halo+.137*high*centre);
      float lampRim=1.-smoothstep(1.46,4.967,length(vec3(P.x,P.y-9.731,P.z)));
      result+=vec3(1.,.702,.302)*lampRim*sky*(a+.626*f0)*(.317+.762*face);
      float lower=1.-smoothstep(1.704,5.342,P.y);
      float bounce=centre*lower*(.234+.626*halo)+.17*rear+.132*western*hall;
      result+=vec3(1.,.723,.482)*bounce*sky*(a+.691*f0)*(.424+.576*sat(.362+.43*N.z-.72*N.y));
      result+=brdf(normalize(vec3(-10.914,4.08,1.716)-P),V,N,a,f0*sky,max(.47,rough))*
        vec3(.468,.341,.203)*(.086+.404*western+.39*centre)*sky*hall;
      // Broad reflected light at the end of the aisle reaches the two
      // writing desks and the lower step without bleaching the upper wall.
      float pool=1.-smoothstep(1.386,4.694,length(vec3(P.x,1.24*(P.y-.96),P.z+8.017)));
      float tables=1.-smoothstep(1.691,4.383,abs(P.y-.834));
      float middle=1.-smoothstep(3.08,9.58,abs(P.z));
      float window=western*(1.-side)*(.784+.216*high);
      vec3 fold=vec3(1.,.796,.436)*sky*(a+.566*f0);
      float benches=1.-smoothstep(1.44,5.37,length(vec3(P.x-5.32,P.y-2.1,P.z+7.91)));
      result+=fold*(.195*window+.511*pool+.124*tables*middle+.258*benches);
      result+=brdf(normalize(vec3(-.274,4.32,-4.713)-P),V,N,a,f0*sky,max(.402,rough))*
        vec3(.719,.576,.283)*pool*sky;
      result+=vec3(.17,.124,.065)*(.392+.608*sky)*(
        .188*window+.25*pool+.251*tables*middle*(1.-centre)+.203*benches);
      result+=vec3(.128,.098,.049)*sky*(1.-side)*hall*(.447+.553*western)*.157;
      if(P.y<6.18){
        vec4 lamp=texture(lanterns,(P+vec3(11.52,.32,15.36))/vec3(23.04,7.04,35.2));
        if(lamp.a>.001){
          vec3 toLamp=normalize(lamp.rgb-vec3(128./255.)+vec3(0.,.0001,0.));
          vec3 soft=brdf(toLamp,V,N,a,f0,max(.435,rough));
          result+=vec3(1.866,1.079,.374)*(.137*a+soft)*lamp.a*sky;
        }
      }
      if(mode==49.&&N.y>.52){
        float post=1.-.69*(1.-smoothstep(.376,.983,abs(abs(P.x)-10.351)));
        result*=underDesk(P.xz)*post;
      }
      if(mode==41.)result+=vec3(.064,.097,.103)*base*sky;
      return result;
    }
    vec3 haze(vec3 c,float dist,float emitter){
      float back=1.-smoothstep(-13.,-3.,P.z);
      float mist=(.005+.013*back)*smoothstep(5.22,24.,dist)*max(0.,dist-5.61);
      float height=smoothstep(1.552,10.12,P.y);
      vec3 air=mix(vec3(.177,.129,.057),vec3(.256,.217,.114),height);
      return mix(air,c,exp(-mist*(1.-.461*emitter)));
    }
  `;
  const customSurface=`
${yuhengAge}
        ${yuhengSurfaces()}else if(mode==5.||mode==48.){
          float tooth=wovenSilk(st*vec2(151.,113.));
          float fibre=n(P.xz*vec2(77.,214.)+.836*small);
          vec3 ink=mode==48.?stamp(vec2(1.,2.),st):vec3(0.);
          vec3 paper=base.r>.527?base:vec3(.758,.541,.313);
          base=paper*(.788+.114*tooth+.263*fibre+.117*pit);
          base=mix(base,vec3(.052,.025,.016),ink.b);
          base=mix(base,vec3(.362,.043,.029),ink.r);
          rough=.772+.087*fibre;relief=.000212*tooth+.000233*fibre;
        }else if(mode==46.){
          float flicker=.672+.166*small+.155*grainFine+.334*sq(1.-st.y);
          float intensity=P.y>7.?4.372:P.y>4.?4.03:panelSize.x<.11?.854:2.537;
          glow=base*flicker*intensity;
          lit=false;
        }else if(mode==47.){
          float thread=wovenSilk(st*vec2(297.,243.));
          float pile=n(q*vec2(168.,73.)+.423*small);
          float weave=n(q*vec2(47.,163.)+.616*pile);
          float edge=fifth(1.-sat(dot(nn,V)));
          base*=.644+.177*thread+.203*small+.244*weave+.217*pile;
          rough=.779+.186*pile;metal=.008;
          relief=.000249*thread+.000377*pile+.000182*weave;
          glow=.056*sqrt(base)*edge;
        }else if(mode==49.){
          finishLayer=WOOD;
          vec2 uv=P.xz;
          if(abs(P.x)>8.266||abs(P.z)<6.94)uv=uv.yx;
          float board=floor(uv.y*4.681);
          float seam=lampRib(uv.y*4.681,.0063);
          float joint=lampRib(.371*uv.x+.173*board,.00092);
          float timber=n(vec2(board,floor(.371*uv.x+.173*board)));
          float curl=n(uv*vec2(.977,9.263)+board);
          float grain=n(uv*vec2(1.168,71.206)+2.137*curl);
          float fibre=n(uv*vec2(4.113,234.19)+1.44*curl+.727*grain);
          float streaks=smoothstep(.523,.937,grain+fibre*.216+.109*pit);
          float wear=1.-smoothstep(.15,1.65,abs(P.x));
          base*=.467+.286*small+.238*timber+.314*grain+.13*fibre+.132*pit;
          base*=1.-.212*streaks-.485*max(seam,joint);
          rough=.361+.108*grain+.091*age+.116*streaks-.058*wear;
          metal=.021;
          relief=.000571*grain+.000364*fibre-.001949*max(seam,joint);
        }else if(mode==50.){
          float index=floor(color.b*255.+.5)-192.;
          vec2 uv=vec2((index+.06+.88*st.x)/36.,.014+.972*st.y);
          vec3 rune=textureGrad(ornament,uv,dFdx(st)*vec2(.02444,.972),dFdy(st)*vec2(.02444,.972)).rgb;
          base=vec3(.088,.051,.034)*(.873+.229*streak);
          glow=vec3(.199,.616,.512)*rune.r*(.27+.772*small)+vec3(.51,.24,.054)*rune.g;
          rough=.429;metal=.784;relief=-.000467*rune.r;
        }else if(mode==51.||mode==53.){
          bool mural=mode==53.;
          vec2 uv=st;
          if(!mural&&abs(P.x)>2.1)uv.x=(P.x+12.)*.231;
          vec3 dye=stamp(mural?vec2(2.,2.):vec2(1.,1.),uv);
          float pigment=.986-.251*age-.149*grainFine+.184*small;
          float tooth=fBm(q*31.73+grainFine);
          base*=.713+.194*pit+.306*tooth;
          base=mix(base,vec3(.06,.147,.123),dye.g*pigment);
          base=mix(base,vec3(.119,.047,.029),dye.b*pigment);
          base=mix(base,vec3(.854,.526,.253),dye.r*pigment);
          if(!mural&&P.y<1.5)base=mix(base,vec3(.687,.392,.144),.315);
          rough=.674+.147*tooth-.107*dye.r;metal=.037+.238*dye.r;
          relief=.000753*tooth+.001056*dye.r;
          finishLayer=mural?PLASTER:-1.;
        }else if(mode==52.){
          vec3 border=stamp(vec2(1.,0.),st);
          float thread=wovenSilk(st*vec2(211.,146.));
          float fold=.62+.262*abs(dot(nn,V))+.116*thread+.089*small;
          float alpha=.544+.162*border.r+.211*border.g+.089*thread+.061*pit;
          vec3 veil=mix(base,vec3(.046,.061,.024),border.g);
          surfaceColor=vec4(haze(veil*fold*vec3(.318,.256,.148),dist,0.),alpha);
          return;
        }else if(mode==54.||mode==55.){
          float shoji=mode==54.?1.:0.;
          float cloud=fBm(q*1.943+.753*small);
          float dusk=1.-smoothstep(.62,8.73,abs(P.z-2.16));
          float lower=1.-smoothstep(3.813,5.977,P.y);
          float weave=wovenSilk(st*vec2(383.,651.));
          vec3 dye=stamp(vec2(2.,1.),vec2(st.x,st.y*2.282));
          float silk=.758+.216*cloud+.216*small+.079*weave;
          float ageTint=1.-.284*dye.g-.328*dye.r-.09*age;
          float band=.37+.63*smoothstep(.024,.329,min(st.x,1.-st.x));
          float bay=.677+.323*n(vec2(76.,P.z*.43));
          band*=bay*(.832+.35*cloud);
          float west=P.x<0.?1.:.161;
          float trans=.064+shoji*west*(.047+.671*dusk)*(.225+.911*lower);
          glow=base*vec3(1.,.971,.787)*trans*silk*ageTint*band;
          lit=false;
        }else if(mode==56.){
          finishLayer=BRASS;
          vec3 stencil=stamp(vec2(2.,0.),st);
          float flutes=streak*.136+small*.251+.691;
          base*=flutes*(1.-.08*age);
          rough=.424+.156*small-.126*stencil.r;metal=.73;
          mask.r=.315*stencil.r;
          relief=.000283*pit+.000442*stencil.r;
        }
        if(mode==42.)glow*=.526;
  `;
  function focus(i,p){
    if(i===2)return Math.max(1.7,Math.hypot(p.x,p.y-2.21,p.z+11.35));
    if(i===3)return 3.416;
    return Math.max(1.43,Math.hypot(p.x,p.y-2.24,p.z)*.916);
  }
  return {
    title:'会议厅',moonDir,moon:sun(moonDir,18.72,2048),key:sun(west,18.91,1536),environment,sky,skyline:'',
    uniforms:{reflectionLevel:{value:0}},declarations:'uniform float reflectionLevel;',
    shade,air,customSurface,waterY:0,waterShadow:'1.',reach:45,
    contactAtlas:true,probes:['council','councilDesk'],probeBlend:'smoothstep(1.96,6.117,abs(P.x))',focus,
    aperture:'(focal<5.?.0059:.0037)',horizon:'.135,.066,.04',
    scatter:'local.g*vec3(.362,.283,.118)+local.b*vec3(.206,.172,.085)+local.a*vec3(1.241,.804,.286)',
    compose:'c=clamp(c*vec3(.974,.98,.984)-vec3(.011,.016,.033),0.,1.);'
  };
}
