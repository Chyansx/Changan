// Two stamps unique to the observatory. The other panels use the same
// chasing, fretwork, cloud scales and floral bosses as the pavilion.
function cityInlays(T){
  return pavilionOrnament(T,({tile,frame,path,circle,radial,flower,vine,mirror,
    gold,brass,jade,cut,ink})=>{
    const clear=()=>path('M-256 -256H256V256H-256Z',ink);
    tile(0,0,()=>{
      clear();
      // A field of interlocking petals, with a continuous return at the rim.
      for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
        const u=(i+(j&1)*.5)*93,v=j*80.54;
        frame(u,v,1,1,0,()=>{
          radial(6,()=>{
            path('M0 -53.7 Q-22 -20 0 0 Q22 -20 0 -53.7Z',cut,6.4);
            path('M0 -53.7 Q-22 -20 0 0 Q22 -20 0 -53.7Z',brass,3.4);
            path('M0 -45Q-6 -25 0 -14Q6 -25 0 -45',gold,1.1);
            path('M-6 -9Q-20 -20 -20 -36 Q-17 -23 -6 -9Z',gold);
            circle(0,-51,2,gold);
          });
          circle(0,0,7,cut);circle(0,0,5.5,gold);circle(0,0,3,brass);
        });
      }
      radial(6,()=>{
        path('M-126.8 -220H126.8',cut,15);
        path('M-126 -220H126M-124 -214H124',gold,3);
        for(let k=-8;k<=8;k++)circle(14*k,-217.3,1.52,brass);
        frame(0,-189,.47,.39,0,()=>mirror(vine));
        path('M-30 -210Q0 -200 0 -173Q0 -200 30 -210',gold,3.1);
      });
      circle(0,0,43,ink);flower(0,0,46,6);
    });
    tile(0,1,()=>{
      clear();
      // The cut of the silk is also the silhouette of the geometry.
      for(const [w,c] of [[32,cut],[25,brass],[12,gold],[5,jade]])
        path('M-234 -252V108L0 232L234 108V-252',c,w);
      for(let i=0;i<17;i++){
        const v=-241+i*20;
        for(const s of [-1,1])circle(211*s,v,3.4,brass);
      }
      path('M-202 -248H202 M-202 -230H202',gold,4);
      mirror(()=>{
        path('M0 191Q47 120 186 93 Q121 -15 88 -61 Q91 15 0 75Z',jade);
        path('M0 191Q47 120 186 93 Q121 -15 88 -61 Q91 15 0 75Z',brass,5.3);
        path('M0 158 Q54 86 145 83Q103 29 98 -2 Q99 58 0 85',cut,4);
        frame(7,-74,.81,.84,-.44,vine);
        frame(33,63,.68,.66,-.27,vine);
        path('M0 31C54 -37 121 -17 135 -133Q144 -204 84 -184 Q46 -163 89 -141',cut,6);
        path('M-2 29C56 -42 116 -20 133 -134',gold,2.7);
        flower(128,-133,34,5);
        flower(83,-70,26,5);
      });
      flower(0,52,78,10);flower(0,-174,33,6);
      circle(0,53,13,jade);
    });
  });
}

// Channels hold gilt, enamel and recess. Shade the slopes of the relief
// in tangent space so that highlights move with the eye, not with the print.
const cityEnamels=`
          float cell=mode-6.;
          vec2 uv=vec2(st.x,1.-st.y);
          if(mode==8.||mode==11.||mode==13.){
            float count=clamp(floor(extent.x/max(.2,size.y)*.427+.5),1.,22.);
            uv.x*=count;
          }
          vec2 unit=vec2(mod(cell,3.),floor(cell/3.));
          vec2 page=(unit+.005+.99*clamp(uv,0.,1.))/3.;
          if(mode==8.||mode==11.||mode==13.)page.x=(unit.x+.005+.99*fract(uv.x))/3.;
          vec3 mask=textureGrad(ornament,page,dFdx(uv)/3.,dFdy(uv)/3.).rgb;
          float gold=mask.r,blue=mask.g,cut=mask.b;
          float height=.38*gold-.526*cut+.18*blue;
          rough=.359;metal=.53;
          surfaceFinish(P,n,extent,BRASS,scale,N,albedo,rough);
          vec3 gilt=mix(vec3(.482,.186,.049),vec3(.953,.614,.259),gold);
          vec3 green=vec3(.02,.207,.201);
          albedo=mix(albedo,gilt,gold);
          albedo=mix(albedo,green,blue);
          albedo*=1.-cut*.854;
          albedo*=.713+.381*aged+.223*grainFine;
          if(mode==6.)emission+=vec3(.116,.061,.019)*gold*(1.-cut)+albedo*.048;
          rough=clamp(rough-.126*gold+.117*cut,.205,.821);
          metal=mix(metal,.891,gold);
          vec2 dh=vec2(dFdx(height),dFdy(height));
          vec3 gx=dFdx(P),gy=dFdy(P);
          float k=(mode==6.?.024:.007)*scale;
          N=normalize(N-clamp(k*dh.x/max(.0001,dot(gx,gx)),-8.,8.)*gx
                       -clamp(k*dh.y/max(.0001,dot(gy,gy)),-8.,8.)*gy);
`;

// A solid, polished cabochon, or the same mineral cut around a luminous
// spindle. Trace a chord through the ellipsoid in one opaque pass. The
// inclusions are fixed inside the stone and seen through its front face.
const cityCrystal=`
      void mineral(vec3 V,inout vec3 base,inout vec3 N,out vec3 light,out float rough){
        bool inset=mode==23.,activeCore=mode==39.;
        vec3 p=inset?N:normalize((P-centre)/size);
        vec3 face=normalize(p/(inset?vec3(1.):size));
        vec3 T=refract(-V,N,.6667);
        vec3 ray=normalize(T/(inset?vec3(1.):size));
        float halfPath=max(.001,-dot(p,ray));
        vec3 mid=p+ray*halfPath;
        vec3 back=normalize(mid+ray*halfPath);
        vec3 farFace=normalize(back/(inset?vec3(1.):size));
        vec3 through=refract(T,-farFace,1.5);
        float grazing=1.-sat(dot(N,V));
        // Internal reflection at the far wall of the cut.
        float tir=1.-smoothstep(.0,.024,dot(through,through));
        through=mix(through,reflect(T,farFace),tir);
        vec3 room=districtReflection(vec3(.086,.092,.128),through,.207,.91);
        vec3 pos=mid-.36*halfPath*ray;
        vec2 plane=pos.xz+pos.y*vec2(.437,1.334)+seed*6.;
        float veil=clouds(plane*3.46);
        float strand=noise((plane+veil*.343)*vec2(5.,29.));
        float grain=clouds(35.*plane+strand*.281);
        float stria=abs(veil+.052*strand+.041*grain-.57);
        float fault=(1.-smoothstep(.003,.017+fwidth(stria),stria))*(1.-smoothstep(.018,.092,fwidth(stria)));
        float density=.16+.65*veil+.32*strand+.62*fault*grain;
        vec3 mineral=mix(vec3(.006,.083,.079),base,.36);
        vec3 transmission=exp(-halfPath*vec3(3.86,.984,.798)*(.682+.88*veil));
        vec3 scatter=(1.-transmission)*mineral*density;
        float rim=smoothstep(.32,.81,grazing);
        light=room*transmission*(.364+.72*rim+.37*tir);
        light+=scatter*(inset?.31:activeCore?.194:.073);
        light+=vec3(.157,.647,.586)*rim*rim*(.014+.099*density);
        if(!inset){
          // Closest approach of the refracted ray to a vertical, slightly
          // tapered spindle. The ends are seated beneath the brass caps.
          float t=clamp(-dot(mid.xz,ray.xz)/max(.001,dot(ray.xz,ray.xz)),-halfPath,halfPath);
          vec3 axis=mid+ray*t;
          float height=abs(axis.y),r=length(axis.xz);
          float taper=smoothstep(.402,.762,height);
          float neck=.033+.183*max(0.,1.-height*2.42)+.172*taper;
          float hollow=1.-smoothstep(neck-.009,neck+.007+fwidth(r),r);
          float ring=1.-smoothstep(.008,.017+fwidth(height),abs(height-.416));
          float spindle=smoothstep(.47,.55,height)+ring;
          float vein=smoothstep(.527,.761,veil+.143*grain+.081*strand);
          float falloff=exp2(-22.*sq(r)-7.1*sq(height));
          float flow=sat(.3+.57*grain+.319*strand+.327*fault);
          vec3 copper=vec3(.216,.094,.032)*(.195+.411*noise(plane*41.)+.57*ring);
          vec3 inner=activeCore?vec3(.046,.67,.87):vec3(.005,.061,.093);
          light+=inner*(.325*falloff*flow+.043*vein+.147*fault*grain);
          float side=dot(axis.xz,vec2(-ray.z,ray.x))/max(.03,neck);
          float ridge=abs(side+.17*axis.y);
          float facet=.32+.19*step(.0,side)+.446*exp2(-47.*ridge)
                                  +.317*smoothstep(.59,.66,ridge);
          light=mix(light,mix(inner*flow*facet,copper,sat(spindle)),hollow*.827);
          // The rear hoop is seen displaced through the body. A fine,
          // inverted contour travels beneath the near hoop as the eye rises.
          float hoop=abs(back.y);
          float arc=1.-smoothstep(.057,.085+fwidth(hoop),hoop);
          light=mix(light,copper*transmission+.14*light,arc*.39);
          light+=vec3(.14,.059,.019)*exp2(-113.*abs(hoop-.066))*(1.-.83*vein);
          if(activeCore){
            float centreLight=exp2(-364.*r*r-29.8*height*height);
            light+=vec3(1.16,1.63,1.25)*centreLight*(.29+.82*flow);
          }
          // The hoop and pole seats occlude the glass just below them.
          float curve=asin(clamp(p.y,-1.,1.));
          float bars=abs(cos(3.*(st.x*6.283185+.116*sin(curve*2.463))));
          float shade=.447+.553*smoothstep(.043,.263,bars);
          light*=shade*(.338+.662*smoothstep(.072,.211,abs(p.y)))*(1.-.83*smoothstep(.71,.963,abs(p.y)));
        }else{
          float crescent=smoothstep(.11,.76,-p.y)*smoothstep(.96,1.,dot(p,-ray));
          light+=base*sq(sat(dot(-ray,p)))*(.038+.193*grain+.094*strand+.586*crescent);
          light*=1.-.841*smoothstep(.262,.838,grazing);
        }
        base=mineral*(.094+.113*veil);
        rough=.145+.059*grain+.033*fault;
        N=normalize(mix(N,face,inset?.0:.34));
      }
`;

// Lathes, brocades and the edges of the octagonal roofs have a single
// shared topology. Different instances supply their finish and scale.
function cityMetalwork(T,geo){
  const {patch}=surfaceBuilder(T,geo,new Set());
  const {PI,sin,cos,abs}=Math;
  function lathe(name,profile,coarse,medium,segments=16,limits=[6,18],sides=[4,8]){
    const g=geo[name]=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments);
    // Index the original normals. The shape of a small turned part can
    // lose its secondary rings as it recedes without losing its glint.
    function subset(stride,rows){
      const n=profile.length,out=[];
      for(let i=0;i<segments;i+=stride)for(let j=1;j<rows.length;j++){
        const a=i*n+rows[j-1],b=a+stride*n,d=i*n+rows[j],c=d+stride*n;
        out.push(a,b,d,c,d,b);
      }
      return out;
    }
    g.userData.profiles=[coarse,medium].map((rows,i)=>[limits[i],subset(segments/sides[i],rows)]);
  }
  geo.filet=chamferedBlock(T,.027,.065,.077);
  geo.tablet=chamferedBlock(T,.019,.019,.19);
  geo.brocade=new T.PlaneGeometry();
  geo.petalDisc=new T.CircleGeometry(.5,32);
  geo.hexSeal=new T.CircleGeometry(.5,6,PI/2);
  geo.octBase=new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8);
  geo.frustum=new T.CylinderGeometry(.411,.5,1,8,1,false,PI/8);
  geo.octRoof=new T.CylinderGeometry(.298,.5,1,8,1,false,PI/8);
  geo.milled=new T.TorusGeometry(.483,.017,8,48);
  geo.wire=new T.TorusGeometry(.495,.005,6,72);
  geo.lip=new T.TorusGeometry(.46,.04,8,40);
  lathe('finial',[[.002,-.5],[.283,-.5],[.345,-.462],[.357,-.416],[.281,-.383],
    [.29,-.33],[.405,-.23],[.433,-.119],[.382,.011],[.28,.103],[.169,.209],
    [.108,.283],[.081,.367],[.044,.421],[.002,.5]],[0,2,7,14],[0,2,4,7,9,11,14]);
  lathe('collar',[[0,-.49],[.421,-.49],[.46,-.46],[.5,-.318],[.497,-.21],
    [.47,-.16],[.452,-.13],[.46,.169],[.5,.23],[.496,.36],[.447,.471],[0,.471]],[0,3,8,11],[0,2,4,6,8,10,11]);
  lathe('socket',[[0,-.5],[.482,-.5],[.493,-.422],[.5,-.13],[.481,-.051],
    [.441,-.024],[.422,.031],[.418,.206],[.37,.235],[.333,.409],[.215,.475],[0,.5]],[0,1,3,9,11],[0,1,3,5,7,9,11]);
  // Shoulder and tip lean out from the core of a lotus. The centre vein
  // catches a different reflection from the two hollowed-out edges.
  patch('lotusBlade',10,12,(u,t)=>{
    const a=(2*u-1),w=Math.pow(sin(PI*(.125+.874*t)),.67);
    return [a*.5*w,t,1.06*t*t-.24*t+.34*w*(a*a-.38)-.085*Math.exp(-a*a*29),u,t];
  });
  patch('silkBanner',24,16,(u,t)=>{
    const f=2*u-1,bottom=.742+.258*(1-abs(f));
    return [u-.5,-t*bottom,.029*sin(17*u+1.6*t)+.027*cos(9*u-.6*t)+.05*t*t,
      u,1-t*bottom];
  });
  // Raised centre fillet and overlapping cheeks on a cast bronze tongue.
  patch('finBlade',10,14,(u,t)=>{
    const f=2*u-1,w=(.51+.49*sin(t*PI))*Math.sqrt(1-t);
    return [.5*f*w,t,t*t-.33*t+.31*w*(1-abs(f)),u,t];
  });
  buildKiteRoofs(patch);
  yuhengCastings(T,geo,patch);
  cityLinen(T,geo,patch);
  breweryForms(T,geo,patch,lathe);
  tastingForms(T,geo,patch);
  distilleryForms(T,geo,patch,lathe);
  quayForms(T,geo,patch);
  shangfangForms(T,geo,patch,lathe);
  wineShopForms(T,geo,patch,lathe);
}

// A square street lantern has a cell of paper on each face. The bars
// stand clear of the paper, casting actual shadows onto the caps.
function cityLampFrame(d,x,y,z,a=0){
  const {put,wood,brass,sides}=d;
  const post=0x542826,gold=0xb57a42,black=0x1c313b;
  for(const s of sides){
    put('filet',x,y+s*.552,z,1.152,.089,1.157,post,wood,a);
    put('filet',x,y+s*.634,z,1.26,.091,1.265,gold,brass,a);
  }
  for(let i=0;i<4;i++){
    const t=a+i*Math.PI/2,u=Math.sin(t),v=Math.cos(t);
    const at=(w,h,p)=>[x+v*w+u*p,y+h,z-u*w+v*p];
    put('filet',...at(-.483,0,.498),.092,1.196,.089,black,brass,t);
    for(const s of sides){
      put('filet',...at(s*.357,0,.518),.022,1.078,.023,gold,brass,t);
      put('filet',...at(0,s*.424,.518),.862,.03,.029,gold,brass,t);
      for(const q of sides)
        put('filet',...at(q*.367,s*.44,.535),.12,.122,.037,post,wood,t,Math.PI/4);
    }
    put('brocade',...at(0,-.763,.524),.939,.133,1,black,13,t);
  }
  put('collar',x,y-.869,z,.993,.173,.993,gold,brass);
  put('collar',x,y-1.067,z,.714,.263,.714,black,brass);
}
