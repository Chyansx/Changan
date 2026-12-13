/* Dark green roof tiles, pale cut stone and red timber are repeated at
   the gate, the mirror and the high hall. Fittings use the same palette. */
function daliWorkshop(kit,roof){
  const {put,box,turned,beam,patch,line,joinery,pole,halo,mat,sides}=kit;
  const {sin,cos,PI}=Math;
  const stone=0x938b7c,chalk=0xc7baa2,white=0xe2d8bf,slate=0x414656,
    lead=0x242f3a,ebony=0x291e24,blue=0x17404c,jade=0x2d635f;
  const red=0x952f23,lacquer=0x642524,wine=0x441f24;
  const bronze=0x926440,brass=0xe2ac5f,gold=0xffdf9b,paper=0xffdeb0;
  const {ashlar,copper}=mat;
  const frame=(x,y,z,a=0,s=1)=>(u,h,v)=>[x+s*(cos(a)*u+sin(a)*v),y+h*s,z+s*(cos(a)*v-sin(a)*u)];
  // A folded crane with raised flight feathers, used as a roof and post finial.
  for(const k of sides)patch('birdWing'+k,10,14,(u,v)=>{
    const rise=.147+v*(1.13+.208*u)+.057*sin(u*PI);
    return [k*(.16+v*(.361+.458*v)-.089*sin(u*PI)),rise,.192-.752*u-v*.46,u,v];
  });
  turned('birdStem',[[.016,0],[.436,0],[.438,.093],[.376,.143],[.339,.192],
    [.249,.224],[.241,.267],[.271,.319],[.202,.391],[.216,.433],[.008,.434]],12);
  function bird(x,y,z,a=0,s=1){
    const p=frame(x,y,z,a,s);
    put('birdStem',x,y,z,s,s,s,bronze,copper,a);
    put('orb',...p(0,.651,0),.633*s,.672*s,1.216*s,blue,mat.burnished,a,0,-.269);
    put('orb',...p(0,.645,.191),.61*s,.539*s,.828*s,brass,copper,a);
    line(t=>p(0,.729+.546*t,.257+.158*t+.09*sin(t*2*PI)),11,t=>s*(.137-.062*t),jade,mat.burnished);
    put('orb',...p(0,1.287,.479),.261*s,.263*s,.378*s,blue,copper,a);
    put('shield',...p(0,1.263,.723),.144*s,.137*s,.413*s,gold,copper,a,0,.192);
    for(const d of sides){
      put('bead',...p(d*.117,1.312,.496),.052*s,.043*s,.049*s,gold,mat.gilding,a);
      put('birdWing'+d,...p(0,.451,0),s,s,s,jade,mat.burnished,a);
      for(let j=0;j<7;j++){
        const k=j/6;
        const tip=p(d*(.942+.263*k),1.897+.558*k-.125*sin(k*PI),-.289-.627*k);
        const base=p(d*.263,.791-.164*k,.154-.617*k);
        beam(...base,...tip,(.096-.023*k)*s,j%2?bronze:brass,copper);
        put('shield',...tip,.085*s,.291*s,.111*s,gold,copper,a,-.452*d,-.46);
      }
      for(let j=0;j<3;j++){
        put('shield',...p(d*(.082+.119*j),.526,-.702),.156*s,.112*s,(.921-.125*j)*s,brass,copper,a+d*.223,.11,.251);
      }
    }
  }

  // Low square path lights have an opaque plinth, pierced shade, eaves and studs.
  turned('lampBud',[[.014,0],[.101,0],[.118,.035],[.095,.083],[.053,.102],
    [.068,.157],[.046,.203],[.004,.249]],10);
  function lantern(x,y,z,s=1,a=0){
    const p=frame(x,y,z,a,s);
    const block=(Y,W,H,c,k)=>joinery(...p(0,Y,0),W*s,H*s,W*s,c,k,a);
    block(.076,.874,.154,slate,ashlar);
    block(.194,.753,.104,bronze,copper);
    block(.457,.639,.472,lead,mat.lapis);
    block(.684,.753,.054,brass,copper);
    block(.948,.534,.482,paper,mat.wick);
    block(1.213,.732,.101,blue,mat.burnished);
    block(1.261,.819,.052,brass,copper);
    for(const u of sides)for(const v of sides){
      const pt=(h,k=.298)=>p(u*k,h,v*k);
      box(...pt(.956),.062*s,.529*s,.061*s,bronze,copper,a);
      beam(...pt(1.32,.409),...pt(1.479,.039),.057*s,brass,copper);
      put('bead',...pt(1.34,.422),.081*s,.089*s,.082*s,gold,copper);
    }
    put('cap',...p(0,1.376,0),.877*s,.186*s,.877*s,blue,mat.burnished,a);
    put('lampBud',...p(0,1.437,0),s,s,s,brass,copper,a);
    halo(...p(0,.968,0),s*3.776,0xffb450);
  }

  // Arcaded elevations share a stack of plaster panels and cased posts.
  // The lintel can be seen from either direction under a pitched roof.
  function band(x,y,z,w,d,h,count,scale=1){
    const span=(w-.552*scale)/count;
    box(x,y+.5*h,z,w,h,d,lacquer,0);
    for(const f of sides){
      const z0=z+d*.5*f;
      for(const [dy,H,D,c,k] of [[.066,.124,.429,ebony,0],[.161,.053,.332,brass,copper],
        [.893,.091,.413,red,0],[.968,.051,.431,bronze,copper]]){
        box(x,y+h*dy,z0,w+.24*scale,H*h,D*scale,c,k);
      }
      for(let j=0;j<=count;j++){
        const X=x+span*(j-count*.5);
        joinery(X,y+.49*h,z0+.064*f*scale,.352*scale,h,.373*scale,red);
        if(j===count)continue;
        const center=X+span*.5;
        box(center,y+.512*h,z0+.089*f*scale,span-.421*scale,h*.61,.134*scale,white,mat.skyPane);
        for(const u of sides){
          box(center+u*(span*.5-.246*scale),y+.519*h,z0+.174*f*scale,.081*scale,h*.616,.071*scale,
            bronze,copper);
        }
      }
    }
  }

  // Two-stage carved stone post with a recessed metal vein on four faces.
  function pillar(x,y,z,h,w,cap=true){
    const block=(Y,W,H,c,k)=>joinery(x,y+Y,z,w*W,H,w*W,c,k);
    block(h*.5,.816,h-.119,slate,mat.lapis);
    for(const [v,W,H,c,k] of [[.11,1.58,.22,lead,ashlar],[.285,1.431,.162,stone,ashlar],
      [.405,1.272,.073,brass,copper],[.568,1.19,.249,slate,ashlar],[.758,1.022,.127,bronze,copper]]){
      block(w*v,W,w*H,c,k);
    }
    for(const [v,W,H,c,k] of [[.461,.962,.12,bronze,copper],[.284,1.167,.226,lead,ashlar],
      [.131,1.294,.106,brass,copper],[.043,1.219,.072,chalk,ashlar]]){
      block(h-v*w,W,w*H,c,k);
    }
    for(let i=0;i<4;i++){
      const a=i*PI/2;
      const p=frame(x,y,z,a,w);
      const L=h/w;
      box(...p(0,L*.5,.417),w*.568,h-1.768*w,w*.031,blue,mat.burnished,a);
      for(const t of sides){
        box(...p(t*.312,L*.5,.432),w*.038,h-1.612*w,w*.047,bronze,copper,a);
      }
      put('shield',...p(0,L-1.197,.459),w*.456,w*.969,w*.132,brass,copper,a);
      put('shield',...p(0,L-1.127,.512),w*.214,w*.794,w*.086,jade,mat.burnished,a);
    }
    if(cap)bird(x,y+h,z,Math.PI*(x>0?-.27:.27),.74*w);
  }
  return {stone,chalk,white,slate,lead,ebony,blue,jade,red,lacquer,wine,bronze,brass,gold,paper,
    frame,band,bird,lantern,pillar,roof};
}
