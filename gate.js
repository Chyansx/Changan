/* Detail scene origin is the centre of 朱雀门. South is +Z, as in avenue.js.
   All elevations follow the bridge surface, y=2, and the moat, y=-4. */
function createGate(T,scene){
  const light=gateLight(T);
  const optics=createDetailOptics(T,light);
  const materials=watersideMaterials(T,scene,optics,null,light);
  const kit=createArchitectureKit(T,scene,materials);
  const {finish}=kit;
  buildGateBridge(kit);
  buildGateDrums(kit);
  const roofs=gateRoofline(kit);
  buildGatehouse(kit,roofs);
  buildGatePrecinct(kit,roofs,materials.registerLamp);
  const courts=buildTerrace(kit,materials,light,roofs);
  finish();
  const {water,mirror,textures}=materials;
  return createWaterRenderer(T,scene,water,mirror,textures,optics,courts);
}

// Reuse a single set of four curved slopes on the distant parapets and
// towers. The width of the ridge, eave and side hips meet at the same seam.
function gateRoofline({put,box,beam,patch,mat,red,brass,tiles,wine}){
  const {abs,PI}=Math;
  for(const end of [false,true]){
    patch(end?'hipWing':'hipFront',20,6,(u,v)=>{
      const x=(u-.5)*(end?v:.53+.47*v);
      const y=(1.-v)**1.8+.349*(abs(u-.5)*2)**4*(.16+.84*v*v);
      const z=end?.265+.235*v:.5*v;
      return [x,y,z,u*(end?39:59),v*21];
    });
  }
  return function roof(x,y,z,w,d,h,detail=true){
    for(const s of [-1,1]){
      // X of the short slope maps to global Z.
      const turn=s===1?0:PI;
      put('hipFront',x,y,z,w,h,d,tiles,mat.tile,turn);
      put('hipWing',x,y,z,d,h,w,tiles,mat.tile,turn+PI/2);
      if(detail){
        for(const across of [true,false]){
          const eave=t=>{
            const Y=y+h*.349*t**4;
            return across?[x+t*w*.5,Y,z+s*d*.5]:[x+s*w*.5,Y,z+t*d*.5];
          };
          for(let j=0;j<8;j++){
            const a=eave(-1+j*.25),b=eave(-.75+j*.25);
            beam(...a,...b,.071*h,brass,mat.metal);
            a[1]-=.109*h;b[1]-=.109*h;
            beam(...a,...b,.166*h,wine);
          }
        }
        for(const k of [-1,1]){
          const X=x+s*w*.5,Z=z+k*d*.5;
          beam(x+s*w*.265,y+h*1.043,z,x+s*w*.383,y+h*.496,z+k*d*.25,.088*h,brass,mat.metal);
          beam(x+s*w*.383,y+h*.496,z+k*d*.25,X,y+h*.39,Z,.093*h,brass,mat.metal);
          beam(X-s*.053*h,y+h*.35,Z,X+s*.191*h,y+h*.708,Z+k*h*.15,.135*h,brass,mat.metal);
        }
        beam(x+s*w*.264,y+h*1.043,z,x+s*(w*.265+h*.22),y+h*1.37,z,h*.174,brass,mat.metal);
      }
    }
    box(x,y-.208*h,z,w*.884,.38*h,d*.86,wine);
    box(x,y-.281*h,z,w*.87,.083*h,d*.869,red);
    box(x,y+h*1.013,z,w*.538,h*.103,h*.124,brass,mat.metal);
  };
}

function buildGatehouse(kit,roofline){
  const {T,geo,mat,put,box,beam,halo,joinery,patch,turned,pole,orb,roundBeam,
    roof,balustrade,bracket,lampion,pendant,crest,sides,red,lacquer,wine,
    brass,bronze,gold,lamp,jade,turquoise,tiles,pine,basalt}=kit;
  const {cos,sin,PI,abs}=Math;
  const sand=0xcdb9a0,pale=0xe3d1ad,maroon=0x681914,teal=0x20414d;
  const {metal,masonry,stone,frieze}=mat;
  const tau=PI*2;
  geo.knocker=new T.TorusGeometry(.5,.069,10,56);
  geo.diadem=new T.TorusGeometry(.5,.034,8,48);
  turned('gateStud',[[.001,-.03],[.161,-.024],[.173,0],[.141,.033],
    [.143,.074],[.121,.132],[.081,.162],[.03,.182],[0,.184]],12);
  turned('bronzeDrop',[[0,-.693],[.091,-.476],[.218,-.281],[.292,-.164],
    [.317,.047],[.284,.158],[.149,.341],[.125,.48],[0,.497]],16);

  // The inner face of each abutment remains vertical beside the door. The
  // river face and outer shoulder have a 1:8 batter, capped by stepped stone.
  function pier(s){
    const name=s>0?'eastPier':'westPier';
    const g=geo[name]=new T.BoxGeometry();
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const t=pos.getY(i)+.5;
      const x=(pos.getX(i)*s+.5)*(16.3-3.12*t);
      pos.setXYZ(i,s*(x+7.5),2+24*t,pos.getZ(i)*(21.8-4.54*t));
    }
    g.computeVertexNormals();
    put(name,0,0,0,1,1,1,sand,masonry);
    for(const [y,w,h,d,c,k] of [
      [2.55,16.67,1.12,22.27,basalt,stone],[3.22,16.51,.26,22.11,bronze,metal],
      [3.62,16.29,.59,21.96,pale,stone],[24.72,13.89,.78,18.1,pale,stone],
      [25.21,14.42,.25,18.74,bronze,metal],[25.78,14.86,.91,19.16,teal,frieze],
      [26.32,15.31,.21,19.89,brass,metal],[26.67,15.76,.49,20.3,maroon,0]
    ])joinery(s*(7.46+w*.5),y,0,w,h,d,c,k);
    for(const face of sides){
      const angle=face>0?0:PI;
      const surface=y=>face*(10.9-(y-2)*.09458);
      for(const x of [10.48,11.03,19.18,19.74]){
        const w=x===11.03||x===19.18?.093:.227;
        beam(s*x,3.74,surface(3.74),s*x,24.7,surface(24.7),w,brass,metal);
      }
      // Thin gold fillets turn inward around two recessed jade bosses.
      for(const k of sides){
        const point=(x,y)=>[s*(15.11+k*x),y,surface(y)+face*.083];
        const pts=[[4.05,3.9],[4.05,5.3],[2.4,5.3],[2.4,6.29],[0,8.64]];
        for(let j=1;j<pts.length;j++){
          beam(...point(...pts[j-1]),...point(...pts[j]),.143,bronze,metal);
          const flip=([x,y])=>point(x,28.5-y);
          beam(...flip(pts[j-1]),...flip(pts[j]),.127,brass,metal);
        }
      }
      const x=15.11*s,Y=14.16,Z=surface(Y);
      put('pole',x,Y,Z,5.83,.66,5.83,teal,metal,angle,0,PI/2-.093);
      put('boss',x,Y+.031,Z+face*.338,5.41,5.41,1,brass,mat.medallion,angle,0,-.093);
      put('diadem',x,Y+.038,Z+face*.346,5.41,5.41,5.41,bronze,metal,angle,0,-.093);
      put('shield',x,Y,Z+face*.617,1.075,2.05,.918,turquoise,mat.facet);
      for(let j=0;j<12;j++){
        const a=j*tau/12;
        put('shield',x+sin(a)*3.18,Y+cos(a)*3.18,Z+face*(.157-.303*cos(a)),
          .413,j%3===0?1.597:.766,.314,brass,metal,angle,-a*face);
      }
      // Red corner pylons and their stone shoes hold the projecting cornice.
      for(const X of [8.43,20.62]){
        joinery(s*X,22.16,face*8.9,1.06,8.89,1.09,lacquer);
        joinery(s*X,25.67,face*9.51,1.16,2.11,.73,red);
        bracket(s*X,face*9.38,25.99,angle,1.4);
      }
    }
  }

  // The two tall lacquer leaves are folded back along the passage. Work
  // in the plane of a leaf so its studs, raised panels and pull align.
  function door(s){
    const angle=-s*PI/2;
    const at=(u,y,d)=>[s*(7.208-d),y,s*u+.57];
    const block=(u,y,d,w,h,l,c,k=0,rz=0)=>joinery(...at(u,y,d),w,h,l,c,k,angle,rz);
    const ring=(u,y,d,r,c,name='diadem')=>put(name,...at(u,y,d),2*r,2*r,2*r,c,metal,angle);
    block(0,14.22,0,7.41,24.28,.555,maroon);
    for(let j=-4;j<=4;j++){
      block(j*.771,14.22,.268,.764,23.48,.104,j%2?red:0xa32619,mat.column);
    }
    for(const a of sides){
      block(3.48*a,14.22,.33,.391,24.03,.193,wine);
      block(3.494*a,14.22,.437,.328,24.08,.038,teal,frieze);
      for(const d of [3.298,3.644])block(a*d,14.22,.456,.046,24.07,.052,brass,metal);
      for(const y of [2.37,25.98]){
        block(a*2.75,y,.446,1.823,.392,.084,bronze,metal);
        block(a*3.459,y+(y<3?1:-1)*.624,.452,.447,1.61,.08,bronze,metal);
      }
    }
    for(const y of [2.42,10.13,17.97,25.97]){
      block(0,y,.337,6.53,.261,.142,lacquer);
      block(0,y,.414,6.51,.142,.077,brass,metal);
      for(const a of sides)block(0,y+a*.19,.39,6.56,.038,.048,gold,metal);
    }
    for(let i=0;i<9;i++)for(let j=0;j<12;j++){
      const u=(i-4)*.721,y=3.55+1.921*j;
      for(const d of [-1,1])if(abs(u-d*1.677)<.95&&abs(y-7.32)<1.26)continue;
      put('gateStud',...at(u,y,.341),1.044,1.044,1.044,brass,metal,angle,0,PI/2);
    }
    // Splayed feathers and a beaked escutcheon around the hanging ring.
    for(const v of sides){
      const u=v*1.677,y=7.67;
      for(const [h,d,r,c] of [[.33,.41,1.067,lacquer],[.18,.56,.957,bronze],[.14,.62,.833,pine]]){
        put('pole',...at(u,y,d),2*r,h,2*r,c,metal,angle,0,PI/2);
      }
      put('boss',...at(u,y,.706),1.66,1.66,1,gold,mat.medallion,angle);
      ring(u,y,.692,.949,brass);
      for(let i=-5;i<=5;i++){
        const a=i*.446;
        const z=cos(a);
        put('shield',...at(u+.81*sin(a),y+.832*z,.737),.337,.661+.349*z,.227,
          i%2?bronze:brass,metal,angle,-a);
      }
      for(const a of sides){
        block(u+.262*a,y+.169,.814,.492,.142,.192,gold,metal,.341*a);
        put('bead',...at(u+.235*a,y+.082,.902),.116,.142,.104,turquoise,mat.facet);
      }
      put('shield',...at(u,y-.094,.926),.431,.843,.53,brass,metal,angle);
      ring(u,y-.682,1.003,.578,brass,'knocker');
      put('pole',...at(u,y-.114,1.036),.143,.347,.143,bronze,metal,angle,PI/2);
      put('bead',...at(u,y-.114,1.059),.148,.167,.154,gold,metal);
    }
  }

  function ceiling(){
    const height=27.55;
    box(0,height+.72,0,16.2,1.53,19.84,wine);
    // Gold-dressed octagonal coffers, with a stepped frame around each well.
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const x=i*4.66,z=j*5.89;
      joinery(x,height-.089,z,4.51,.113,5.73,pine);
      for(const [r,l,h,c] of [[2.3,.22,.29,red],[2.17,.286,.273,brass],[1.919,.211,.148,jade]]){
        for(let n=0;n<8;n++){
          const a=(n+.5)*PI/4;
          box(x+r*.889*sin(a),height-l,z+r*.889*cos(a),.784*r,h,.172,c,c===brass?metal:0,a);
        }
      }
      put('boss',x,height-.16,z,3.3,3.3,1,brass,mat.medallion,0,0,PI/2);
      put('bronzeDrop',x,height-.578,z,.86,.87,.86,brass,metal);
      orb(x,height-1.099,z,.193,turquoise,mat.pearl);
    }
    for(const s of sides){
      for(const z of [2.945,8.835]){
        joinery(0,height-.41,s*z,15.6,.76,.464,red);
        joinery(0,height-.815,s*z,15.6,.074,.478,brass,metal);
        joinery(0,height-.864,s*z,15.6,.048,.39,teal,frieze);
      }
      for(const x of [2.33,6.99]){
        joinery(s*x,height-.257,0,.412,.431,19.,lacquer);
        joinery(s*x,height-.491,0,.436,.068,19.,brass,metal);
      }
    }
  }

  // A folded silk pennant has a real flying edge and a split, weighted end.
  function pennants(){
    for(const s of sides){
      const name=s===1?'eastSilk':'westSilk';
      patch(name,24,21,(u,v)=>{
        const drop=1.-v;
        const bend=sin(drop*3.6+u*1.73)*.86*drop;
        const fold=sin(u*14.72+v*3.23)+.31*cos(u*21+v*5.52);
        return [s*((u-.5)*2.29+bend+drop*drop*1.67),
          -drop*10.62+.99*(1.-abs(2*u-1.))**2*drop**6,
          drop*(.871+.24*fold+.639*cos(drop*6.+u)),u,v];
      });
      for(const face of sides){
        const x=s*21.63,z=face*11.49;
        const yaw=face===1?0:PI;
        const a=(u,y,d)=>[x+s*u,y,z+face*d];
        for(const offset of [-.64,.63]){
          roundBeam(a(offset,25.833,-2.38),a(offset,25.833,.384),.103,bronze,metal);
          roundBeam(a(offset,24.13,-2.56),a(offset,25.833,-.46),.087,brass,metal);
        }
        roundBeam(a(-1.49,25.84,0),a(1.49,25.84,0),.087,brass,metal);
        for(const k of sides)orb(...a(k*1.49,25.84,0),.169,gold,metal);
        put(face===1?name:s===1?'westSilk':'eastSilk',x,25.84,z,1,1,1,red,mat.banner,yaw);
      }
    }
  }

  function pendantLanterns(){
    // Six glazed faces, ornamental corner ribs and a conical fringed skirt.
    turned('gateLampRoof',[[0,1.62],[.22,1.62],[.354,1.384],[.703,1.192],
      [1.108,1.062],[1.114,.95],[.923,.93],[0,.93]].reverse(),6);
    turned('gateLampSkirt',[[0,-1.41],[.359,-1.401],[.382,-1.208],[.836,-1.01],[.918,-.94],[0,-.913]],6);
    for(const s of sides)for(const f of sides){
      const x=10.45*s,z=f*12.7;
      const angle=f>0?0:PI;
      const a=(u,y,d)=>[x+u*s,y,z+d*f];
      for(const k of sides){
        const d=k*.297;
        joinery(...a(0,17.31,d),5.69,.246,.215,red);
        joinery(...a(0,17.467,d),5.98,.069,.231,brass,metal);
        joinery(...a(-2.31,14.94,d),.321,4.85,.223,red);
        beam(...a(-2.31,15.164,d),...a(-.233,17.19,d),.251,lacquer);
        beam(...a(-2.17,15.994,d),...a(.518,17.242,d),.136,brass,metal);
        box(...a(-1.943,16.91,d),.717,.715,.303,bronze,metal,angle,PI/4);
        box(...a(-1.943,16.91,d),.534,.534,.335,teal,frieze,angle,PI/4);
      }
      joinery(...a(-2.29,17.46,-1.277),.576,.47,3.812,lacquer);
      joinery(...a(-2.29,12.546,-1.277),.589,.47,3.812,red);
      for(const u of [-2.279,.15,2.533]){
        joinery(...a(u,17.317,0),.18,.35,.873,bronze,metal);
      }
      pole(x,16.399,z,.043,1.911,brass,metal);
      for(const y of [15.92,16.33,16.74])orb(x,y,z,.108,bronze,metal);
      put('gateLampRoof',x,14,z,1,1,1,teal,metal);
      put('gateLampSkirt',x,14,z,1,1,1,red);
      for(let i=0;i<6;i++){
        const a=i*PI/3,b=a+PI/6;
        const end=(angle,y,r)=>[x+sin(angle)*r,y,z+cos(angle)*r];
        put('panel',...end(b,14,.778),.922,1.97,1,0xffc25d,mat.paper,b);
        pole(...end(a,14,.906),.055,2.14,bronze,metal);
        for(const dy of [-.945,-.813,.813,.945,1.051]){
          const r=dy>1?1.112:.921;
          roundBeam(end(a,14+dy,r),end(a+PI/3,14+dy,r),dy>1?.061:.035,brass,metal);
        }
        roundBeam(end(a,15.07,1.108),end(a,15.562,.28),.03,gold,metal);
        orb(...end(a,15.067,1.117),.089,gold,metal);
        pole(...end(a,12.71,.89),.021,.568,brass,metal);
        put('bronzeDrop',...end(a,12.351,.89),.344,.409,.344,brass,metal);
      }
      lampion(x,11.916,z,.922,true,.531);
      halo(x,14,z,9.8,0xff7812);
      // Interior wall lamps, below a carved corbel.
      const X=s*5.68,Z=f*5.91;
      joinery(s*6.707,9.875,Z,2.88,.281,.304,lacquer);
      joinery(s*6.707,10.021,Z,2.89,.058,.333,brass,metal);
      beam(s*7.38,8.272,Z,s*5.9,9.873,Z,.209,bronze,metal);
      lampion(X,7.84,Z,1.825,true,1.017);
    }
  }

  function gallery(){
    box(0,29.34,0,43.36,3.11,17.9,wine);
    box(0,32.59,0,42.59,4.79,15.52,teal);
    for(const f of sides){
      const angle=f>0?0:PI;
      for(const [y,w,h,d,c,k] of [
        [27.59,46.2,.48,9.57,lacquer,0],[27.94,46.3,.205,9.96,brass,metal],
        [28.29,45.4,.53,9.48,red,0],[28.73,44.94,.346,9.51,teal,frieze],
        [29.1,45.81,.381,9.92,bronze,metal],[29.52,45.98,.496,10.23,red,0],
        [29.823,46.1,.126,10.362,gold,metal],[33.183,44.3,.404,9.3,teal,frieze],
        [33.51,46.8,.398,9.786,lacquer,0],[33.803,48.16,.174,10.34,brass,metal],
        [34.168,49.2,.574,11.94,wine,0],[34.549,49.96,.153,12.44,jade,frieze]
      ])joinery(0,y,f*d,w,h,1.16,c,k);
      // A pair of red posts frame the entrance, joined by projecting dougong.
      for(const s of sides){
        const X=7.987*s;
        for(const z of [9.72,5.81]){
          joinery(X,14.182,f*z,1.142,24.337,1.283,red,mat.column);
          for(const [y,w,h,c,k] of [
            [2.629,1.839,1.254,basalt,stone],[3.344,1.754,.241,pale,stone],
            [3.671,1.448,.472,bronze,metal],[4.037,1.271,.194,brass,metal],
            [22.55,1.269,.191,brass,metal],[23.09,1.478,.821,teal,frieze],
            [23.638,1.704,.264,bronze,metal],[25.02,1.566,.173,brass,metal]
          ])joinery(X,y,f*z,w,h,w,c,k);
        }
        bracket(X,f*9.633,24.493,angle,2.192);
        bracket(s*7.224,f*8.26,24.889,-s*PI/2,1.897);
        for(const i of [0,1,2]){
          const z=f*(9.48+i*.39);
          beam(s*7.22,22.99+i*.62,z,s*4.724,26.93+i*.198,z,.324,red);
          beam(s*7.48,23.239+i*.62,z,s*5.151,26.68+i*.198,z,.106,brass,metal);
        }
        for(const x of [11.41,16.71]){
          const X=s*x,z=f*9.562;
          put('panel',X,31.42,z,4.941,2.929,1,0xffb358,mat.paper,angle);
          for(let i=-5;i<=5;i++){
            const a=X+.448*i;
            joinery(a,31.46,z+.083*f,i%2?.071:.133,2.97,.174,i%2?bronze:lacquer);
            for(const k of sides){
              joinery(a,31.46+.879*k,z+.187*f,.287,.287,.107,brass,metal,0,PI/4);
            }
          }
          for(const dy of [-1.344,-.893,0,.893,1.344]){
            joinery(X,31.46+dy,z+.194*f,4.958,dy?.143:.189,.233,red);
            joinery(X,31.46+dy+.066,z+.326*f,4.96,.032,.045,brass,metal);
          }
          halo(X,31.4,z+.421*f,8.24,0xff6d18);
        }
        balustrade(15.421*s,26.87,10.164*f,12.63,angle,1.349);
      }
      for(const x of [-21.66,-19.38,-14.07,-8.65,-5.44,0,5.44,8.65,14.07,19.38,21.66]){
        joinery(x,30.77,f*9.817,.486,5.53,.651,red);
        bracket(x,f*10.68,32.968,angle,1.51);
        for(const y of [30.13,32.57])joinery(x,y,f*9.891,.574,.15,.654,brass,metal);
        if(abs(x)>18||abs(x)<7)pendant(x,34.22,f*13.106,1.427);
      }
      // Wing-shaped bronze trim returns around the central enamel plaque.
      joinery(0,30.82,10.42*f,11.16,4.19,.592,lacquer);
      joinery(0,30.82,10.746*f,10.86,3.704,.267,brass,metal);
      joinery(0,30.82,10.921*f,10.53,3.393,.293,teal);
      put('panel',0,30.813,11.078*f,10.02,3.015,1,0xffffff,mat.sign,angle);
      for(const s of sides){
        for(let j=0;j<3;j++){
          const x=s*(5.836+j*.407);
          joinery(x,30.866,10.616*f,.39,3.81-j*.739,.32,j===1?jade:bronze,metal);
          const a=[x,30.012+j*.611,10.91*f];
          const b=[s*(7.43+j*.28),31.09+j*.571,10.91*f];
          beam(...a,...b,.215,brass,metal);
          orb(...b,.13,turquoise,mat.pearl);
        }
      }
      for(const [y,r,w,d,c,k] of [
        [27.73,1.062,.155,10.14,teal,metal],[27.73,.933,.189,10.28,brass,metal]
      ])put('pole',0,y,d*f,r*2,w,r*2,c,k,angle,0,PI/2);
      put('boss',0,27.73,10.394*f,1.833,1.833,1,brass,mat.medallion,angle);
      put('shield',0,27.72,10.704*f,.673,1.458,.536,turquoise,mat.facet);
      halo(0,27.73,10.93*f,5.33,0x1494c3);
    }
    for(const s of sides){
      const x=s*21.594;
      for(const y of [27.58,29.56,33.68])joinery(x,y,0,20.1,.32,1.39,red,0,PI/2);
      for(let i=-3;i<=3;i++){
        const z=i*2.817;
        bracket(x,z,33.21,s*PI/2,1.24);
        joinery(x,31.24,z,1.29,3.25,.463,lacquer);
        if(i<3)put('panel',x,31.47,z+1.408,2.477,2.72,1,lamp,mat.farWindow,s*PI/2);
      }
    }
    roof('gateEave',35.16,52.4,26.6,5.13,2.41);
    box(0,38.584,0,30.84,4.213,13.591,wine);
    for(const f of sides){
      joinery(0,39.161,7.107*f,31.89,.82,.967,teal,frieze);
      joinery(0,39.802,7.49*f,32.27,.37,1.211,red);
      for(let i=-5;i<=5;i++)bracket(i*2.994,f*7.718,39.118,f>0?0:PI,1.074);
    }
    roofline(0,40.94,0,34.41,18.08,3.816);
    for(const s of sides)crest(s*9.077,44.927,0,s>0?0:PI,1.418);
  }
  for(const s of sides){pier(s);door(s)}
  ceiling();
  gallery();
  pendantLanterns();
  pennants();
}
