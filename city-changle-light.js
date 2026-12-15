// Only the two arms of the street should engage the market's shadow maps.
// The station is close to the east wall, but over sixty metres from a shop.
function changleDistance({x,y,z}){
  const lane=Math.hypot(Math.max(0,Math.abs(x-CHANGAN.marketX)-8),Math.max(0,Math.abs(z)-79));
  const turn=Math.hypot(Math.max(55-x,0,x-127),Math.max(82-z,0,z-119));
  return Math.hypot(Math.min(lane,turn),Math.max(0,y-47,-y));
}

// Preserve the inner lane's light direction and shadow map. The market
// entrance is staged at a later hour, with the disc between the towers.
// A bank of cloud over the bridge hides the transition between fixed skies.
const changleMoon=[.748509,.649172,.135316];
const changleMarketMoon=[.809681,.583188,-.065638];
const changleMoonlitSky=`
      uniform float streetNight;
      vec3 festivalSky(vec3 d,float v,float w){
        float entrance=smoothstep(68.,86.,cameraPosition.z);
        bool south=entrance>.5;
        vec3 pole=south?vec3(${changleMarketMoon.join(',')}):vec3(${changleMoon.join(',')});
        vec3 q=d-pole;
        float radius=length(q);
        float high=smoothstep(.128,.68,d.y);
        vec2 p=vec2(.742*d.z-.137*d.x,d.y)*5.276;
        float base=clouds(p+.893*v);
        float fine=clouds(p*3.716+2.417*base);
        float drift=.416*base+.21*fine+.294*v+.08*w;
        float bank=smoothstep(.452,.672,drift);
        vec3 far=mix(vec3(.402,.481,.593),vec3(.174,.344,.572),high);
        vec3 cumulus=mix(vec3(.428,.548,.679),vec3(.446,.622,.819),high);
        vec3 sky=mix(far,cumulus,bank*(.496+.404*fine));
        float edge=1.-smoothstep(.008,.062,abs(drift-.56));
        sky+=vec3(.076,.085,.121)*edge*high;
        sky=mix(sky,vec3(.104,.198,.339),smoothstep(.706,.986,d.y));
        float haze=exp2(-abs(d.y-.056)*6.14);
        sky=mix(sky,vec3(1.146,.617,.379),haze*(.609+.378*w));
        float clearing=smoothstep(.537,.98,streetNight)*smoothstep(.07,.49,abs(entrance-.5));
        float size=south?.0435:.0543;
        float aureole=exp2(-radius*(south?7.87:6.724))+.624*exp2(-abs(radius-(south?.04:.05))*(south?56.:46.));
        float silver=edge*(.547+.736*fine);
        // Shade the high bank without dimming the sunset along the arcade.
        sky+=entrance*high*(vec3(.047,.012,.018)+vec3(.066,.102,.139)*silver);
        sky*=1.-entrance*smoothstep(.31,.69,d.y)*vec3(.112,.187,.162);
        vec3 halo=south?vec3(.294,.487,.691):vec3(.28,.429,.57);
        sky+=halo*aureole*clearing*(.889+.637*edge);
        // The mare and the bright rim are evaluated in the two axes of
        // the disk. There are no strokes baked into the camera plane.
        if(radius<(south?.0522:.065)){
          vec3 across=south?normalize(vec3(-pole.z,0.,pole.x)):vec3(-.178,0.,.984);
          vec3 up=south?cross(across,pole):vec3(-.639,.761,-.116);
          vec2 uv=vec2(dot(q,across),dot(q,up))/size;
          float r=length(uv);
          float mare=clouds(uv*3.1+.348);
          float dust=clouds(uv*12.53+mare);
          float crater=smoothstep(.316,.68,.62*mare+.4*dust);
          vec3 stone=mix(vec3(.825,1.144,1.591),vec3(1.643,2.153,2.277),crater);
          // Retain the dark maria even where the rim catches the aureole.
          if(south)stone*=vec3(.755,1.01,1.1)*(.788+.236*crater);
          stone+=vec3(.422,.406,.345)*smoothstep(.74,1.,r);
          float disc=1.-smoothstep(.961,1.021,r);
          sky=mix(sky,stone*(1.-.142*bank),disc*clearing);
        }
        return sky;
      }
`;

// The instrument labels, the plum painting, the round seal and the two
// double-sided shop panels share one atlas. All coordinates are in pixels.
function changlePrint(T,labels){
  const atlas=architecturalPlaque(T,labels);
  const paper=document.createElement('canvas');
  paper.width=2816;paper.height=864;
  const g=paper.getContext('2d');
  g.fillRect(0,0,paper.width,paper.height);
  g.drawImage(atlas.image,0,0);
  g.save();g.translate(1024,48);
  changleInk(g);
  g.restore();
  changlePaintSigns(g);
  changleCarpInk(g);
  changleServingShadows(g);
  g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center';
  g.font='169px STXingkai, STKaiti, KaiTi, serif';
  signCharacter(g,'胡',1920,432);
  atlas.image=paper;
  return atlas;
}

// Integrate the neighbourhood of the actual lamp wicks in the existing
// reduced-size air pass. Filtering the volume first avoids sparkling when
// a ray skims past a long chain of small lanterns. Stop at the first wall.
function changleAir(T,volume,min,span){
  volume.generateMipmaps=true;
  volume.minFilter=T.LinearMipmapLinearFilter;
  return {
    environment:{streetField:{value:volume},fieldMin:{value:min},fieldSpan:{value:span}},
    air:`
      uniform mat4 observer;
      uniform highp sampler3D streetField;
      uniform vec3 fieldMin,fieldSpan,moonLight;
      vec3 airlight(vec3 p,float jitter){
        vec3 ray=mat3(observer)*normalize(p);
        vec3 origin=observer[3].xyz;
        float entrance=smoothstep(68.,86.,origin.z);
        float range=length(p);
        float dt=min(range,88.)/12.;
        vec3 delta=ray*dt/fieldSpan;
        vec3 uv=(origin-fieldMin)/fieldSpan+delta*(.41+.18*jitter);
        float light=0.,mist=0.,gallery=0.;
        // Greater concentrations of smoke below the two covered passages.
        // Integrate only as far as the first surface. Short paths across
        // the foreground retain the dark outline of the copper and hands.
        vec3 q=origin+ray*dt*.5;
        vec3 heat=vec3(.087,.185,.164);
        for(int i=0;i<12;i++){
          float density=textureLod(streetField,uv,1.87).a;
          float low=1.-smoothstep(.154,.32,uv.y);
          light+=density*low;
          vec3 gap=(q-vec3(95.9,4.714,90.047))*heat;
          float smoke=exp2(-dot(gap,gap));
          mist+=smoke*(.243+2.56*density);
          // Smoke caught under the high arcade is fed by the windows
          // and the row of lanterns below. Let it die out above the sill.
          if(entrance>0.){
            vec3 bay=(q-vec3(99.53,11.42,91.1))*vec3(.093,.155,.113);
            vec3 ridge=(q-vec3(78.193,10.693,101.639))*vec3(.143,.214,.32);
            gallery+=exp2(-dot(bay,bay))*(.204+density)+exp2(-dot(ridge,ridge))*(.474+1.41*density);
          }
          uv+=delta;q+=ray*dt;
        }
        float warmth=light*.041+mist*.083;
        warmth+=entrance*(.011*light+.081*mist+.141*gallery)*smoothstep(7.,41.,range);
        // Past the roofline the ray clears the low amber layer. Preserve
        // blue skylight in the gaps between the three tower crowns.
        float path=(1.-exp2(-dt*warmth))*(1.-entrance*.724*smoothstep(.174,.51,ray.y));
        float sky=smoothstep(.131,.63,ray.y);
        float veil=1.-exp2(-min(range,198.)*(.0033+.0063*sky));
        vec3 pole=mix(moonLight,vec3(${changleMarketMoon.join(',')}),entrance);
        float moon=pow(max(0.,dot(ray,pole)),5.);
        return vec3(veil,path,veil*(.058+.451*sky+.491*moon+.071*entrance*sky));
      }`,
    scatter:'vec3(.021,.037,.064)*local.g+vec3(.641,.177,.031)*local.b+vec3(.012,.096,.198)*local.a'
  };
}

// Precompute diffuse light (red), contact (green) and penumbra (blue) on
// the stone. Light and shade remain in metres as the camera travels, with
// the same filtered footprint in the reflection and the moving picture.
function changlePaving(T,base,visitors){
  const tile=document.createElement('canvas');
  const x0=42,z0=-85,w=96,d=212,res=10;
  tile.width=w*res;tile.height=d*res;
  const c=tile.getContext('2d');
  c.fillStyle='#000';c.fillRect(0,0,tile.width,tile.height);
  c.globalCompositeOperation='lighter';
  function stamp(tint,middle){
    const img=document.createElement('canvas');
    img.width=img.height=96;
    const pen=img.getContext('2d');
    const g=pen.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,tint);g.addColorStop(middle,tint+'69');g.addColorStop(1,tint+'00');
    pen.fillStyle=g;pen.fillRect(0,0,96,96);
    return img;
  }
  const spill=stamp('#ff0000',.45),contact=stamp('#00ff00',.71),shade=stamp('#0000ff',.534);
  function brush(img,x,z,a,b,opacity,angle=0){
    c.globalAlpha=Math.min(1,opacity);
    c.translate(res*(x-x0),res*(z-z0));
    if(angle)c.rotate(angle);
    c.drawImage(img,-a*res,-b*res,2*a*res,2*b*res);
    c.resetTransform();
  }
  const lights=[],feet=[];
  for(const mesh of base.children){
    const foot=['octBase','shaft','box','pole','socket','filet'].includes(mesh.name);
    const lamp=['wineLight','changleKoiShade','changleSealLight','changleDrumShade'].includes(mesh.name);
    if(!foot&&!lamp)continue;
    const m=mesh.instanceMatrix.array,kind=mesh.geometry.attributes.kind.array;
    for(let i=0;i<m.length;i+=16){
      const x=m[i+12],y=m[i+13],z=m[i+14];
      if(y>10)continue;
      const a=Math.hypot(m[i],m[i+2]),b=Math.hypot(m[i+8],m[i+10]);
      if(lamp||kind[i/16]===2){
        const power=lamp?Math.min(1.6,.18+m[i+5]):.233*Math.min(3,Math.max(a,b));
        const r=1.274+y*1.523;
        brush(spill,x,z,r,r,power/(1.375+.293*y*y));
        if(lamp&&power>.53)lights.push({x,y,z,power});
      }else if(y-.5*m[i+5]<.106&&y>0&&a+b>.077){
        const angle=Math.atan2(m[i+2],m[i]);
        brush(contact,x,z,.594*a+.27,.594*b+.27,.99,angle);
        brush(shade,x,z,.737*a+.65,.737*b+.65,.66,angle);
        if(a+b<2.6&&y>.12)feet.push([x,z,Math.min(.851,.25*(a+b))]);
      }
    }
  }
  for(const {x,z} of visitors){
    brush(contact,x,z,.489,.463,.967);
    feet.push([x,z,.284]);
  }
  // The closest strong source casts a soft shadow away from its pool.
  for(const [x,z,r] of feet){
    let nearest=.005,dx=0,dz=0;
    for(const l of lights){
      const a=x-l.x,b=z-l.z;
      const flux=l.power/(a*a+b*b+l.y*l.y+.5);
      if(flux<=nearest)continue;
      nearest=flux;
      dx=a/(.31+l.y);dz=b/(.31+l.y);
    }
    const k=.689/(1+.237*Math.hypot(dx,dz));
    const X=dx*k,Z=dz*k;
    brush(shade,x+X*.41,z+Z*.41,.811*Math.hypot(X,Z)+r+.334,.21+r,.893,Math.atan2(Z,X));
  }
  const texture=new T.CanvasTexture(tile);
  texture.flipY=false;
  return {texture,rect:new T.Vector4(x0,z0,w,d)};
}

// A dry stone has a broad dark return. The film of water sits in the low
// spots. Break the grazing reflections over the flaked edges of each slab.
// Generate the centreline once when the material is built. Each clamped
// ramp contributes only its own rise, including the final eastward return.
const changleBend=changleTurn.slice(1).reduce((formula,[X,Z],i)=>{
  const [x,z]=changleTurn[i];
  if(Z===z)return formula;
  return formula+`+(${(Z-z).toFixed(3)})*clamp((pos.x-${x.toFixed(3)})/${(X-x).toFixed(3)},0.,1.)`;
},changleTurn[0][1].toFixed(2));

const changleStone=`
        vec2 laneUV=(pos.xz-laneRect.xy)/laneRect.zw;
        vec2 margin=(.5-abs(laneUV-.5))*laneRect.zw;
        float zone=smoothstep(.36,3.5,min(margin.x,margin.y));
        if(zone>0.){
          vec3 ink=texture2D(laneLight,laneUV).rgb;
          float bend=${changleBend};
          float crossway=(1.-smoothstep(4.991,10.21,abs(pos.z-bend)))*(1.-smoothstep(111.,126.,pos.x));
          float lane=(1.-smoothstep(6.91,10.948,abs(p.x)))*(1.-smoothstep(74.,87.,abs(p.y)));
          float mask=max(lane,crossway);
          vec4 grit=texture(buildingMaps,vec3(pos.xz*.541,1.))-.502;
          float edge=max(f.x,f.y);
          float chip=grit.g*.043+grit.r*.058;
          float width=clamp(.59*fwidth(edge),.001,.068);
          float groove=smoothstep(.479-width,.499+width,edge+chip);
          float lip=smoothstep(.437,.479,edge+chip)*(1.-groove);
          float pores=1.+grit.r*1.28+grit.g*.37;
          float puddle=smoothstep(.247,.817,wet+.156*shade+.61*grit.g-.355*grit.r);
          float glaze=(.243+.713*puddle)*(1.-.876*groove);
          float grazing=1.-min(1.,abs(cameraPosition.y)/max(.01,r));
          vec2 perturb=vec2(.017,.026)*grit.ba+vec2(.001,.007)*(shade-.5);
          vec3 broken=texture2D(reflection,uv+perturb).rgb;
          vec3 reflected=mix(broken,m,.127+.59*puddle)*(.163+.922*grazing*grazing)*glaze;
          vec3 slate=mix(vec3(.197,.183,.224),vec3(.321,.249,.221),shade);
          slate*=pores*(1.081-.349*puddle)*(1.-.544*groove+.141*lip);
          vec3 bounce=vec3(.551,.279,.102)*ink.r*(.587+.571*pores)*(.96-.486*groove);
          // Restrict the strongest spill to the pools beside the lamps.
          // The open wet centre picks up mainly the broken reflections.
          float shoulder=smoothstep(.64,4.23,abs(pos.z-bend));
          bounce*=1.+smoothstep(76.,88.,pos.z)*crossway*mix(vec3(-.32,-.431,-.512),vec3(.389,.174,.102),shoulder);
          vec3 stones=slate+bounce+reflected*smoothstep(.623,2.86,r);
          c=mix(c,stones,zone*mask);
          c*=1.-zone*min(.788,.589*ink.g+.312*ink.b);
        }`;

// The fibres follow the sheet across the 0/1 seam. Radial ribs and
// stitching fade with the footprint to keep fine lines stable in motion.
function changleFinishes(){
  return `
    float atMarket=smoothstep(74.,84.,P.z);
    float pastBend=smoothstep(79.,94.,P.x)*smoothstep(65.,74.,P.z);
    // Exposed arrises lose their lacquer to repeated handling. Fade the
    // normal change first as a bevel becomes smaller than a screen pixel.
    if(mode==-1.||mode==-4.){
      vec2 texel=max(fwidth(st),vec2(.00001));
      vec2 face=1.0/max(texel,vec2(.00001));
      vec2 edge=min(st,1.-st);
      vec2 curve=1.-smoothstep(vec2(0.),clamp(.021/max(vec2(.12),extent),.003,.072)+.38*texel,edge);
      curve*=smoothstep(vec2(6.),vec2(46.),face);
      float lip=max(curve.x,curve.y);
      float scuff=lip*smoothstep(.168,.783,.47*grainFine+.53*aged);
      float wood=mode==-1.?1.:0.;
      vec3 raw=mix(vec3(.58,.298,.094),vec3(.312,.109,.044),wood);
      albedo=mix(albedo,raw,scuff*(.417-.176*wood));
      N=relief(N,st,sign(st-.5)*curve*.466);
      rough=clamp(rough+.051*wood-.143*scuff,.208,.878);
      if(mode==-1.){
        float oxide=smoothstep(.067,.445,paint.r-max(paint.g,paint.b));
        albedo=mix(albedo,vec3(dot(albedo,vec3(.329,.491,.18))),oxide*(.077+.143*aged));
        float soot=smoothstep(.759,1.,st.y)*smoothstep(.829,2.48,size.y);
        cavity*=1.-.252*soot*(1.-abs(N.y));
      }
    }
    if(mode==2.){
      float dusk=smoothstep(.21,.76,paint.r);
      float shade=1.-smoothstep(.1,.31,seed);
      float high=smoothstep(18.,43.,P.y);
      vec3 wick=mix(vec3(1.,.704,.493),vec3(1.,.941,.862),seed);
      float market=smoothstep(73.,93.,P.z)*(1.-smoothstep(12.,25.,P.y));
      float narrow=1.-smoothstep(.347,.538,size.y);
      emission*=mix(.133,1.539,dusk)*mix(1.,.491,shade)*wick*(1.+1.28*high+1.069*market);
      float screen=texture(panes,st).r;
      emission+=narrow*vec3(.94,.393,.092)*(.319+.601*seed)*dusk*screen;
      // Retain the bars of the shutters and the occasional closed room.
      // The lamp house and the high workshops show different paper stock.
      float shop=atMarket*(1.-smoothstep(60.,66.,P.x));
      float arch=pastBend*(1.-smoothstep(15.,26.,P.y));
      vec3 ivory=mix(vec3(1.,.379,.073),vec3(.91,.811,.492),high);
      float leaf=screen*screen*dusk*(.143+.922*seed);
      emission*=1.+shop*.379+arch*1.257+pastBend*high*1.169;
      emission+=ivory*leaf*(shop*.842+arch*1.792+pastBend*high*1.833+.192*atMarket);
    }
    // Cool stone and warm, smoke-lit eaves take the same colour from
    // either side of the street, even through the gaps in the galleries.
    if(mode<0.||mode==3.){
      float skyline=smoothstep(8.,39.,P.y)*smoothstep(77.,91.,P.x);
      float moon=sat(.394+.606*dot(N,moonLight));
      vec3 air=vec3(.016,.031,.085)*(.469+.664*moon);
      float height=1.-smoothstep(6.,26.,P.y);
      float east=smoothstep(71.,94.,P.z)*smoothstep(77.,91.,P.x);
      float sheen=sat(.576-.451*N.y);
      emission+=air*skyline*(.64+.446*aged);
      emission+=albedo*vec3(1.122,.428,.142)*east*height*sheen;
      float channels=skyline*sat(.335-N.y*.377+N.z*.387);
      cavity*=1.-.246*channels;
      // The lower rooms face each other across the bend. Reflected window
      // light reaches the underside of the beams and the foot of the piers.
      float down=sat(.539-.527*N.y);
      float court=pastBend*(1.-smoothstep(9.,20.,P.y));
      vec3 paperLight=(albedo+.013)*vec3(2.462,.616,.104)*(.268+.853*down);
      emission+=paperLight*court*(.397+aged);
      if(atMarket>0.){
        vec3 lampHouse=(P-vec3(59.87,1.837,87.952))*vec3(.63,.463,.708);
        vec3 gallery=(P-vec3(78.193,10.693,101.639))*vec3(.249,.303,.302);
        float returnLight=1.446*exp2(-dot(lampHouse,lampHouse))+3.37*exp2(-dot(gallery,gallery));
        emission+=paperLight*returnLight+vec3(.005,.007,.012)*(.68+.325*down)*atMarket;
        // Paired lanterns graze the soffits of the two levels. The upper
        // pair is on the shade mast, the lower one at the end of the eave.
        vec3 raised=(P-vec3(67.57,7.436,98.792))*vec3(.673,.71,.903);
        vec3 low=(P-vec3(62.089,3.591,97.944))*vec3(.394,.946,.886);
        float spill=exp2(-dot(raised,raised))+.48*exp2(-dot(low,low));
        emission+=(albedo+.026)*vec3(1.747,1.236,.562)*spill*(.33+.711*down);
      }
      // Cool light reaches the upper shutters and the raised shoulders.
      float shoulder=smoothstep(25.,34.,P.y);
      emission+=pastBend*skyline*mix(vec3(.001,.004,.013),vec3(.026,.056,.077),shoulder)*(.297+.554*moon);
    }
    // Pigment over the timber core and a thin, worn gilding on the
    // fittings. The tall folds pick up the light of the paper windows.
    if(mode==100.||mode==101.||mode==102.){
      vec2 plane=vec2(P.x*.674+P.z*.739,P.y);
      vec2 grain=plane.yx*vec2(.694,1.517)+vec2(.176*aged+.23*P.z,.179*P.y)+2.16*seed;
      vec4 brush=texture(marketMaps,vec3(grain,1.));
      vec4 pores=texture(marketMaps,vec3(grain,5.));
      float occlusion=smoothstep(.015,.963,st.y);
      float rub=smoothstep(.363,.831,.462*aged+.302*grainFine+.236*occlusion);
      float under=sat(.512-.541*N.y+.113*N.x);
      float light=smoothstep(1.,3.02,P.y)*(1.-smoothstep(4.58,7.09,P.y));
      if(mode==101.){
        metal=.779;
        rough=.364+.142*aged-.092*rub;
        albedo=mix(albedo*.934,vec3(.576,.247,.066),.537*rub);
        foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
      }else{
        vec4 coat=texture(marketMaps,vec3(plane*.883,2.));
        float chip=smoothstep(.321,.573,coat.r+.082*grainFine);
        float stain=clamp(.231+brush.r*2.13,.48,1.48);
        albedo*=mix(1.,stain,mode==102.?.338:.514)*(.806+.245*aged+.109*grainFine);
        vec3 raw=vec3(pores.z,brush.r,pores.w);
        albedo=mix(albedo,raw*raw*vec3(1.418,1.296,1.162),.238*chip+.062*rub);
        vec2 slope=clamp((brush.ba-.498)*4.27+(coat.ba-.502)*1.46,vec2(-.247),vec2(.247));
        N=relief(N,grain,slope*scale);
        rough=.433+.136*aged+.173*chip-.059*rub;
        if(mode==102.){
          vec4 cloth=texture(marketMaps,vec3(plane*1.78,3.));
          float weave=threadLight(plane*.998,cloth);
          emission=albedo*light*vec3(.52,.335,.132)*weave;
          rough+=.071;
        }
      }
      emission+=albedo*under*vec3(.246,.129,.041)*(.417+.583*light);
      // Direct light from the raised bowl. A narrow warm return traces
      // the knuckles and staff against the dark part of the lining.
      vec3 lamp=vec3(61.799,7.726,87.226)-P;
      float range=dot(lamp,lamp);
      float key=sat(dot(N,lamp*inversesqrt(.011+range)));
      float edge=fifth(1.-sat(dot(V,N)));
      emission+=(albedo*key+.154*edge)*vec3(2.487,1.176,.266)/(1.+range*range*.59);
      float backlit=smoothstep(6.,9.,P.y)*smoothstep(65.,72.,P.x);
      albedo*=1.-.419*backlit;
      emission*=.164+.836*occlusion;
      emission+=vec3(.024,.037,.068)*backlit*(.237+.698*sat(N.y)+.411*edge);
      cavity*=(.253+.785*occlusion)*(.851+.142*sat(.7+N.y));
    }
    // Keep the fibre visible through the silk, with the sash catching a
    // narrower highlight than the plain weave of the draped robe.
    if(mode==92.||mode==95.){
      vec2 uv=vec2(P.x*.712+P.z*.657,P.y)*3.711;
      vec4 threads=texture(marketMaps,vec3(uv,3.));
      float weave=threadLight(uv*.518,threads);
      float gloss=mode==95.?1.:0.;
      float fuzz=fifth(1.-sat(dot(N,V)));
      float dye=.553+.31*aged+.166*grainFine;
      albedo*=dye*weave*(.852+.324*seed);
      albedo+=vec3(.048,.032,.023)*fuzz*(.517+.483*weave);
      rough=.793-.329*gloss+.096*(aged-.5);
      metal=.243*gloss;
      N=relief(N,uv,(threads.ba-.502)*scale*.73);
      cavity*=.674+.326*smoothstep(.0,.573,P.y);
    }else if(mode==93.){
      albedo*=vec3(.74,.628,.576)*(.694+.153*grainFine+.174*seed);
      rough=.721;
      if(size.y>.61){
        // The polar rows of the head run from the hairline to the chin.
        // Shade the orbital fold and lip in the same coordinates as the
        // model. At a distance retain the planes, losing the small lines.
        vec2 face=vec2(abs(st.x-.5),st.y);
        float eye=face.x-.125;
        float lid=face.y-.345+.099*eye;
        float soft=clamp(fwidth(st.y),.003,.103);
        float resolve=1.-smoothstep(.046,.166,soft);
        float orbit=exp2(-sq(eye*13.)-sq(lid*13.));
        float crease=exp2(-sq(eye*19.)-sq(lid/(.011+.323*soft)));
        float iris=exp2(-sq(eye*51.)-sq(lid*42.));
        float eyebrow=exp2(-sq(eye*14.)-sq((lid+.089-.537*eye*eye+.13*eye)/(.018+.27*soft)));
        float lip=exp2(-sq(face.x*12.6)-sq((face.y-.719+.18*face.x)/(.024+.31*soft)));
        float below=exp2(-sq(face.x*21.)-sq((face.y-.608)*33.));
        albedo*=1.-.332*orbit-.21*below;
        albedo*=1.-resolve*min(.85,.562*crease+.641*eyebrow+.723*iris);
        albedo=mix(albedo,vec3(.167,.024,.018),.783*lip*resolve);
        albedo*=1.-.477*(1.-smoothstep(.113,.263,face.y));
      }
      emission=vec3(.061,.027,.009)*albedo*sat(.739-N.y);
    }else if(mode==94.){
      vec2 thread=st*vec2(219.,5.);
      float comb=1.-smoothstep(.43,1.91,fwidth(thread.x));
      albedo*=1.+comb*(noise(thread)-.5)*.731;
      rough=.533+.09*grainFine;
    }
    if(mode>=92.&&mode<=95.){
      // The shop windows occupy almost the whole side of the alley.
      // A broad, low return from the paving lights the shaded side.
      float wall=sign(P.x-70.);
      float side=sat(dot(N,normalize(vec3(wall,.459,.223))));
      float reflection=.23+.77*sat(.321-.787*N.y);
      float rim=fifth(1.-sat(dot(N,V)));
      float exposure=smoothstep(.11,1.626,P.y);
      float warm=textureLod(field,(P-minPoint)/span,0.).a;
      vec3 sky=vec3(.079,.104,.162)*sat(.38+.62*N.y);
      vec3 amber=vec3(.587,.264,.126)*(.537+.943*warm);
      emission+=(sky+amber*(.606*side+.492*reflection))*albedo*exposure;
      emission+=rim*side*vec3(.436,.174,.052)*exposure;
    }
    // A seal pressed through both sides of a paper lamp. Keep all
    // spokes in the same polar frame as the bamboo and soften subpixels.
    if(mode==5.){
      bool sealed=st.x>1.5&&st.x<3.5;
      vec2 paper=vec2(.5*sin(6.2831853*st.x),(P.y-centre.y)/size.x)/.46;
      float r=length(paper);
      float t=atan(paper.y,paper.x+.000001);
      float width=clamp(.58*fwidth(r),.002,.33);
      float border=1.-smoothstep(.029-width,.039+width,abs(r-.682));
      float petals=.369+.126*cos(5.*t-1.571);
      float emblem=1.-smoothstep(.058-width,.087+width,abs(r-petals));
      emblem=max(emblem,1.-smoothstep(.077-width,.124+width,r));
      float mark=max(.89*emblem,.838*border)*(1.-smoothstep(.134,.298,width));
      mark*=smoothstep(.244,.433,size.x)*(1.-smoothstep(.558,.778,size.x));
      if(sealed){
        float ink=1.-smoothstep(.053-width,.067+width,abs(r-.719));
        vec2 petal=vec2(abs(paper.x)-.272,paper.y+.02);
        vec2 localPetal=mat2(.843,.538,-.538,.843)*petal;
        float crest=length(localPetal*vec2(1.74,.877))-.257;
        float heart=length(paper*vec2(1.679,.844))-.172;
        float bridge=abs(paper.y+.287-.463*paper.x*paper.x);
        ink=max(ink,1.-smoothstep(.062-width,.089+width,abs(crest)));
        ink=max(ink,1.-smoothstep(.073-width,.102+width,abs(heart)));
        ink=max(ink,(1.-smoothstep(.036-width,.058+width,bridge))*(1.-smoothstep(.356,.415,abs(paper.x))));
        float seedDot=1.-smoothstep(.043-width,.081+width,abs(paper.x)+abs(paper.y-.5));
        mark=max(ink,seedDot)*(1.-smoothstep(.195,.489,width));
      }
      // Fade from the hot, uneven wick to the cooler indented ends.
      float heat=exp2(-18.*sq(st.y-.467+.06*(seed-.5)));
      float stain=.763+.417*noise(vec2(st.x*27.,st.y*7.)+seed*6.38);
      float burn=smoothstep(.114,.741,seed);
      vec3 ember=mix(vec3(1.,.521,.26),vec3(1.,.866,.638),heat);
      float sideGlow=1.-smoothstep(.427,.501,abs(st.y-.5))*.453;
      float flame=(.571+.876*burn)*(.917+1.367*heat)*stain*sideGlow;
      emission*=ember*flame;
      if(sealed)emission=emission*.891+vec3(1.153,.694,.223)*sideGlow*stain;
      emission=mix(emission,vec3(.063,.008,.002)+atMarket*vec3(.061,.004,.001),mark);
      albedo*=1.-.812*mark;
      if(st.x>3.5){
        vec2 page=vec2(.5+.431*sin(6.283185*st.x),st.y);
        vec2 uv=(vec2(1408.,432.)+(page-.5)*vec2(737.,704.))/vec2(textureSize(calligraphy,0));
        vec3 ink=texture(calligraphy,uv).rgb;
        float twig=sat(1.372*ink.r+.785*ink.g-.264*ink.b);
        emission=(.402*emission+vec3(1.068,.499,.16)*stain*sideGlow)*
          mix(vec3(1.),vec3(.162,.059,.081),twig);
        albedo*=1.-twig*.787;
      }
      emission*=1.+atMarket*(sealed?vec3(.376,.386,-.025):vec3(.683,.672,.08));
    }
    if(mode==103.){
      float facing=sat(dot(N,V));
      float lobes=.581+.19*grainFine+.265*aged;
      float border=smoothstep(.09,.84,facing);
      float edge=fifth(1.-facing);
      float blush=smoothstep(.15,.79,st.y);
      vec3 wax=albedo*(.817+.312*blush);
      albedo=mix(wax*.687,vec3(.466,.228,.098),.34*edge);
      emission=wax*lobes*(.303+.549*border)+paint*.013;
      // The small glass petals around the bowl are lit from their roots.
      // The cut-glass eyes above the distant arch keep their dark rim.
      float glass=1.-smoothstep(9.,12.,P.y);
      emission+=glass*paint*vec3(1.967,1.552,.359)*(.286+.99*blush+.325*edge);
      rough=.509+.176*aged;
    }
    if(mode==106.){
      // Soot darkens the rolled edge of the beaten copper, while polish
      // survives on the convex faces behind the flower pin.
      vec2 lip=min(st,1.-st)*vec2(.61,1.45);
      float ash=1.-smoothstep(.011,.071,min(lip.x,lip.y));
      float bloom=exp2(-sq((st.x-.53)*1.8)-sq((st.y-.28)*1.26));
      foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
      rough=max(rough,.443+.087*aged);
      albedo*=vec3(.763,.894,1.)*(1.-.59*ash);
      emission+=albedo*vec3(.371,.487,.284)*(.347+.64*bloom);
      emission+=vec3(.008,.018,.039)*sat(.53+.473*N.z-.339*N.x);
    }
    // A close lamp at the counter lays a broad shadow underneath the
    // dishes. Project it only onto the upper surface of each piece.
    if(mode==110.||mode==111.){
      if(scale>0.)timberFinish(scale,albedo,N,rough);
      vec2 where=P.xz-centre.xz;
      vec2 track=(mode==110.?vec2(311.,144.)+where*197.:vec2(816.,144.)+where*401.);
      vec2 uv=vec2(track.x,864.-track.y)/vec2(textureSize(calligraphy,0));
      float touch=texture(calligraphy,uv).r;
      float flour=mode==111.?smoothstep(.55,.75,noise(P.xz*55.)+.115*aged):0.;
      albedo=mix(albedo,vec3(.513,.332,.159),.122*flour);
      albedo*=(.641+.185*aged+.177*grainFine)*(1.-.86*touch*smoothstep(.2,.79,N.y));
      cavity*=1.-.631*touch;
      rough=.655+.14*aged;
    }
    if(mode==107.){
      float crumb=.591+.109*aged+.187*grainFine;
      float rim=pow(1.-sat(dot(N,V)),2.);
      float fold=smoothstep(-.01,.33,(P.y-centre.y)/size.y);
      albedo*=crumb*(.282+.718*fold);
      emission=albedo*(.073+.37*rim);
      rough=.558+.152*grainFine;
    }else if(mode==108.){
      vec2 broth=(P.xz-centre.xz)*79.;
      float drop=smoothstep(.684,.784,noise(broth)+.057*grainFine);
      float edge=smoothstep(.36,.51,length(st-.5));
      albedo*=.188+.148*aged+.119*grainFine;
      emission=albedo*(.104+.617*drop+.294*edge);
      rough=.117+.152*drop;
      N=relief(N,st,vec2(drop,aged-.5)*.064+(st-.5)*edge*.341);
      emission+=districtReflection(albedo*.194,reflect(-V,N),.218,.563)*.118;
    }else if(mode==109.){
      float reeds=cos(6.283185*st.x*61.)*(1.-smoothstep(.004,.017,fwidth(st.x)));
      float slub=noise(st.xy*vec2(18.,74.)+seed);
      albedo*=.498+.053*reeds+.107*grainFine+.204*aged+.221*slub;
      rough=.676+.145*aged;
      N=relief(N,st,vec2(.061*reeds,slub*.083));
    }
    if(mode==104.){
      // Translucent painted silk in a rolled copper binding. The UVs are
      // in atlas pixels so all levels of relief share the same paper grain.
      vec2 page=vec2(abs(st.x),st.y);
      vec3 dye=texture(calligraphy,page/vec2(textureSize(calligraphy,0))).rgb;
      vec2 sheet=page*.0076;
      vec4 linen=texture(marketMaps,vec3(sheet,3.));
      float silk=(.704+.296*threadLight(sheet*.546,linen))*(.741+.281*aged+.143*grainFine);
      float edge=step(0.,st.x);
      vec3 ink=dye*dye;
      float transmission=.267+1.056*smoothstep(.081,.92,max(dye.g,dye.b)*.591+dye.r*.409);
      vec3 face=ink*ink*.615+ink*.461;
      float fibre=.934+.225*(grainFine-.39)+.083*noise(page*.297);
      face*=fibre;
      albedo=mix(vec3(.194,.067,.023),face*.172,edge);
      emission=face*edge*silk*transmission;
      rough=mix(.441,.8,edge);metal=.721*(1.-edge);
    }
    if(mode==105.){
      vec2 uv=(vec2(1920.,432.)+(st-.5)*248.)/vec2(textureSize(calligraphy,0));
      float ink=texture(calligraphy,uv).r;
      float r=length(st-.5);
      float a=atan(st.x-.5,st.y-.5+.0001);
      float line=abs(r-.412-.041*cos(6.*a));
      float ring=1.-smoothstep(.003,.009+fwidth(r),line);
      float lamp=sat(.967-.331*r+.157*aged+.273*grainFine);
      float reliefInk=smoothstep(.063,.71,ink);
      emission=mix(vec3(1.441,.806,.146)*lamp,vec3(.088,.009,.006),sat(reliefInk+.817*ring));
      albedo*=.277;
    }
    if(mode==97.||mode==98.||mode==99.){
      // Paper between the ribs is backlit. Denser pigment, pasted seams
      // and wood ribs attenuate the light, especially near the open ends.
      vec2 uv=st*vec2(1.61,1.2)*size.xy;
      vec4 pulp=texture(marketMaps,vec3(uv*1.71,3.));
      float tooth=clamp(1.+2.17*(pulp.g-.736)+.159*(grainFine-.5),.473,1.413);
      float facing=abs(dot(N,V));
      float light=.64+.37*facing;
      if(mode==99.){
        float seam=pow(.5+.5*cos(st.x*50.26548),13.);
        seam*=1.-smoothstep(.018,.082,fwidth(st.x));
        float wick=exp2(-sq((st.y-.121)*(2.64+1.54*atMarket)));
        float lip=smoothstep(.001,.057,st.y)*(1.-smoothstep(.914,1.024,st.y));
        vec3 dye=mix(vec3(.794,.161,.019),vec3(1.731,.846,.236),wick);
        dye*=1.+atMarket*vec3(.074,-.316,-.562)*(1.-wick);
        emission=dye*(.33+.862*lip)*(1.-.369*seam)*light*tooth;
        emission*=1.+atMarket*(vec3(1.186,.283,-.316)+wick*vec3(4.315,2.405,.016));
        albedo*=.156;
      }else if(mode==97.){
        float belly=cos(6.2831853*st.x);
        float radius=sin(3.14159265*st.y);
        vec2 scales=vec2(st.y*10.451,st.x*12.);
        vec2 cell=vec2(fract(scales.x+.5*floor(scales.y)),fract(scales.y))-.5;
        float rim=abs(cell.x+.983*cell.y*cell.y-.322);
        float width=fwidth(scales.x)+fwidth(scales.y);
        float edge=(1.-smoothstep(.018,.054+.29*width,rim))*(1.-smoothstep(.188,.781,width));
        float gills=smoothstep(.207,.258,st.y);
        float band=pow(.5+.5*cos(st.y*56.549),10.)*(1.-smoothstep(.016,.092,fwidth(st.y)));
        float seam=pow(.5+.5*cos(st.x*50.265),7.)*(1.-smoothstep(.012,.061,fwidth(st.x)));
        vec3 dye=mix(vec3(.831,.096,.013),vec3(1.461,.583,.098),sat(belly*.666+.56));
        dye=mix(dye,vec3(.162,.031,.017),.768*edge*gills);
        if(paint.g>paint.r){
          float border=1.-smoothstep(.003,.011,abs(st.y-.249-.021*belly));
          float fleck=sin(60.*st.y+1.53*belly);
          vec3 viridian=mix(vec3(.004,.034,.024),vec3(.087,.452,.119),sat(.434+.769*belly));
          vec3 foil=vec3(3.162,1.039,.091);
          vec3 umber=mix(vec3(.237,.035,.005),viridian,.54+.49*fleck);
          float scallop=cell.x+1.264*cell.y*cell.y;
          float bronze=1.-smoothstep(.044,.131+.17*width,abs(scallop-.263));
          dye=mix(viridian,umber,gills);
          dye=mix(dye,foil,sat(.173*gills+border+(bronze+.361*edge)*gills));
          float cheek=exp2(-sq((st.y-.162)*12.)-sq((belly-.249)*2.74));
          dye+=vec3(.533,1.293,.081)*cheek;
          dye=mix(dye,foil*1.287,smoothstep(.452,.88,belly));
        }else{
          // Gilded interlocking scales around the red lantern body.
          float border=abs(cell.x)+.721*cell.y*cell.y;
          float gold=smoothstep(.294-.26*width,.442+.16*width,border);
          float glaze=atMarket*gills*(1.-smoothstep(.276,.712,width));
          vec3 red=mix(vec3(1.233,.026,.004),vec3(2.181,.29,.021),sat(.47+.493*belly));
          dye=mix(dye,mix(red,vec3(4.115,1.781,.154),gold),glaze);
        }
        emission=dye*light*tooth*(.471+.681*radius)*(1.-.398*seam-.417*band);
        emission*=1.+.437*atMarket;
        albedo*=.193;
      }else{
        if(paint.g>paint.r){
          vec2 page=vec2(1.-st.y,st.x);
          vec2 centre=vec2(1920.,paint.g>.45?144.:720.);
          vec3 pigment=texture(calligraphy,(centre+(page-.5)*252.)/vec2(textureSize(calligraphy,0))).rgb;
          albedo=pigment*pigment*(.773+.434*aged);
        }
        float thin=1.-smoothstep(.003,.037+fwidth(st.x),min(st.x,1.-st.x));
        float rib=pow(.5+.5*cos(st.x*31.4159),8.)*(1.-smoothstep(.021,.121,fwidth(st.x)));
        albedo=mix(albedo,vec3(.91,.579,.211),.734*thin);
        emission=albedo*light*tooth*(1.-.562*st.y)*(1.-.572*rib);
        emission*=1.+.749*atMarket;
      }
      N=relief(N,uv,(pulp.ba-.502)*scale*.819);
      rough=.737+.081*aged;
      metal=0.;
    }
    if(mode==89.||mode==90.||mode==96.){
      bool paper=mode!=90.;
      float a=6.2831853*st.x,r=st.y;
      vec2 p=vec2(sin(a),cos(a))*r;
      vec2 uv=paper?p*.5*size.x:st*vec2(3.141593*size.x,size.y);
      vec4 linen=texture(marketMaps,vec3(uv*1.92+seed,3.));
      float weave=threadLight(uv,linen);
      float variation=.876+.161*aged+.086*grainFine;
      float dr=clamp(fwidth(r),.00031,.056);
      float trim,glow;
      if(paper){
        float section=st.x*24.;
        float d=abs(fract(section-.5)-.5);
        float spread=clamp(.62*fwidth(section),.003,.46);
        float visible=1.-smoothstep(.156,.432,spread);
        float rib=(1.-smoothstep(.011-spread,.021+spread,d))*visible;
        float scallop=(1.-smoothstep(.02,.372+spread,d))*visible;
        float fold=cos(6.2831853*section)*visible;
        float drift=noise(uv*vec2(1.63,3.11)+seed);
        float wet=smoothstep(.51,1.033,r+.129*(aged-.5)+.07*(drift-.5));
        // A warm bounce passes diagonally through oiled paper. Each
        // fold partially occludes the next where the bamboo is stitched.
        float wash=sat(.553-.524*p.y+.208*p.x+.166*(drift-.5));
        vec3 dye=albedo;
        if(mode==96.){
          vec2 brush=(vec2(1408.,432.)+p*vec2(374.,-374.))/vec2(textureSize(calligraphy,0));
          vec3 ink=texture(calligraphy,brush).rgb;
          vec3 red=mix(vec3(.094,.016,.023),vec3(.374,.056,.033),wash);
          dye=mix(red,vec3(.266,.278,.132),wash*wash);
          dye=mix(dye,vec3(.026,.015,.022),ink.r*.897);
          dye=mix(dye,vec3(.678,.387,.213),ink.g*.901);
          dye=mix(dye,vec3(.694,.505,.196),ink.b*.827);
        }
        albedo=dye*variation*(.623+.377*weave)*(.83+.28*drift)*(1.-.279*wet);
        albedo*=1.+.083*scallop-.244*rib+.059*fold;
        float hem=smoothstep(.976-dr,.988+dr,r);
        float line=1.-smoothstep(.002,.005+dr,abs(r-.952));
        trim=max(.389*line,max(.593*hem,1.-smoothstep(.03,.04+dr,r)));
        glow=(.074+.368*wash*wash)*(1.-.839*rib-.32*scallop);
        rough=.758-.078*wet+.066*grainFine;
      }else{
        float section=st.x*4.;
        vec2 art=vec2(fract(section),r);
        vec2 sheet=(vec2(1387.,440.)+vec2(.5-art.x,.5-r)*vec2(646.,651.))/vec2(textureSize(calligraphy,0));
        vec3 ink=texture(calligraphy,sheet).rgb;
        float warp=abs(fract(section-.5)-.5);
        float border=1.-smoothstep(.012,.026+dr,min(warp,min(r,1.-r)));
        float seam=1.-smoothstep(.003,.01+dr,abs(r-.937));
        trim=max(max(border,seam*.69),.814*ink.b);
        float stitch=stitchLine((r-.958)*size.y,uv.x);
        float lantern=exp2(-2.21*sq((art.x-.604)*2.64)-2.8*sq((r-.777)*2.41));
        float shadow=smoothstep(.01,.6,r)*(.65+.35*cos(a-.79));
        float fold=variation*weave*(.64+.36*cos(13.*a+r)+.254*aged);
        vec3 green=mix(vec3(.024,.046,.009),vec3(.236,.186,.005),.85*shadow+.135*aged);
        green=mix(green,vec3(.816,.563,.226),.683*ink.r);
        green=mix(green,vec3(.352,.732,.537),ink.g);
        albedo=green*fold;
        albedo+=stitch*vec3(.195,.124,.058);
        rough=.813+.053*aged;
        glow=.121+.229*r+3.71*lantern;
      }
      albedo=mix(albedo,vec3(.579,.32,.105)*variation,trim);
      metal=.34*trim;
      rough-=.184*trim;
      N=relief(N,uv,(linen.ba-.5)*scale*(paper?.719:1.114));
      emission=albedo*glow*vec3(1.,.852,.62)*(.53+.47*weave);
      if(!paper)emission+=vec3(.257,.129,.031)*trim*(.11+.372*glow);
    }
  `;
}
