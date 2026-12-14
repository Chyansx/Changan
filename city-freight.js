// A span uses the same two points for its bed, guard, grain direction
// and bearing. The ties follow the cross section through the two rails.
function freightSpan(d,p,q,pier,full){
  const {box,beam,put,brass,wood,stone,sides}=d;
  const {at,L,a}=d.span(p.x,p.z,q.x,q.z);
  const slope=Math.atan2(q.y-p.y,L),Y=u=>p.y+(q.y-p.y)*u/L;
  const end=Math.hypot(L,q.y-p.y);
  const plum=0x502126,ink=0x272230,green=0x245359,red=0x973021,brown=0x633823,
    gilt=0xc58847,lip=0xe8aa60,patina=0x316c65,iron=0x4f3832;
  const bar=(u,y,v,w,h,l,c,m=wood)=>box(...at(u,Y(u)+y,v),w,h,l,c,m,a,slope);
  const strip=(v,y,h,l,c,m)=>bar(L*.5,y,v,end+.079,h,l,c,m);
  // Separate dark sleepers, rails, ties and fishplates. Leave the two
  // original illuminated guide lines visible between the metal lips.
  const count=Math.ceil(end/.715);
  strip(0,-.163,.079,.673,green,wood);
  for(let j=0;j<count;j++){
    const u=L*(j+.5)/count;
    bar(u,-.152,0,.32,.132,4.562,j%3?brown:iron);
    if(j%3===0)bar(u,-1.341,0,.381,.258,5.386,ink);
  }
  for(const s of sides){
    strip(s*2.276,-.248,.159,.581,brown,wood);
    strip(s*2.267,-.102,.131,.352,gilt,brass);
    strip(s*2.361,-.943,.176,.422,green,brass);
    strip(s*2.38,-1.191,.145,.547,gilt,brass);
    strip(s*1.35,-.069,.172,.147,iron,brass);
    strip(s*1.795,-.077,.16,.137,gilt,brass);
    strip(s*1.683,-1.376,.271,.323,red,wood);
    const face=a+(s<0?Math.PI:0);
    if(full)put('brocade',...at(L*.5,Y(L*.5)-.582,s*2.532),
      end-.112,.412,1,plum,13,face,slope*s);
    for(let j=0;j<4;j++){
      const u=j*L/4;
      bar(u,-.681,s*2.536,.219,1.102,.234,j?iron:green,brass);
      bar(u,-.296,s*2.563,.361,.196,.212,gilt,brass);
      bar(u,-1.078,s*2.573,.356,.184,.229,gilt,brass);
      if(full){
        put('octBase',...at(u,Y(u)-.671,s*2.679),.238,.108,.238,red,wood,face,0,Math.PI/2);
        put('bead',...at(u,Y(u)-.671,s*2.74),.117,.117,.091,lip,brass,face);
      }
      if(j%2)bar(u,-.211,s*1.588,.417,.393,.743,brown);
    }
    for(let j=0;j<2;j++){
      // Segmented discharging arches, with a visible keystone and pendant.
      const u=L*(.25+.5*j),z=s*2.328;
      const point=t=>{
        const b=u+t*L*.249;
        return at(b,Y(b)-1.333-.594*t*t,z);
      };
      for(let i=0;i<6;i++)beam(...point(i/3-1),...point((i+1)/3-1),.178,red,wood);
      bar(u,-1.397,z,.344,.416,.421,patina,brass);
      bar(u,-1.597,z,.289,.106,.364,gilt,brass);
      bar(u-L*.25,-1.567,z,.256,.97,.272,plum);
    }
  }
  if(!pier)return;
  // The broad footing is visible from the quay. The square posts retain
  // the old load path, with curved knee braces beneath the rail bed.
  const y=p.y;
  const base=(h,w,H,l,c,m)=>put('filet',...at(0,h),w,H,l,c,m,a);
  for(const [h,w,H,c,m] of [[.419,4.568,.866,0x413b43,stone],
    [1.17,4.219,.87,0x71615c,stone],[1.66,3.948,.253,ink,stone],
    [1.849,3.784,.135,gilt,brass],[2.178,3.638,.564,green,brass],
    [2.53,3.544,.156,gilt,brass],[3.035,3.264,.811,plum,wood],
    [3.446,3.441,.183,gilt,brass],[y-7.83,3.384,.312,gilt,brass],
    [y-7.366,3.637,.752,green,brass],[y-6.918,3.797,.161,gilt,brass]]){
    base(h,w,H,w,c,m);
  }
  for(const [v,w,H,l,c] of [[-2.224,4.986,.438,6.114,plum],[-2.479,4.842,.186,6.233,gilt],
    [-2.681,4.411,.237,5.686,brown],[-5.293,3.628,.163,5.393,gilt]]){
    base(y+v,w,H,l,c,c===gilt?brass:wood);
  }
  for(const s of sides){
    const angle=a+(s<0?Math.PI:0);
    const tag=(h,u,v,w,H,l,c,m)=>put('filet',...at(u,h,s*v),w,H,l,c,m,a);
    for(const k of sides){
      tag((y-4.32)*.5,k*1.471,1.466,.318,y-10.995,.333,red,wood);
      tag((y-4.32)*.5,k*1.521,1.628,.167,y-11.027,.083,gilt,brass);
      tag(y-3.62,k*.743,2.693,.144,2.084,.141,ink,brass);
      tag(y-3.653,k*.604,2.736,.046,1.989,.044,gilt,brass);
      const curve=t=>at(k*(1.491+3.956*t),y-6.964+5.499*(1-(1-t)**1.947),s*1.201);
      for(let i=0;i<7;i++)beam(...curve(i/7),...curve((i+1)/7),.322,red,wood);
      beam(...at(k*1.656,y-4.331,s*1.434),...at(3.993*k,y-1.811,s*1.442),.164,gilt,brass);
      for(const dy of [-2.681,-4.548])
        tag(y+dy,k*1.192,2.237,1.116,.212,.578,brown,wood);
    }
    for(const dy of [-2.746,-4.459,-4.713])
      tag(y+dy,0,2.692,1.71,.139,.174,gilt,brass);
    if(full){
      put('brocade',...at(0,y-7.364,s*1.829),3.397,.544,1,green,8,angle);
      put('brocade',...at(0,2.227,s*1.838),3.349,.381,1,ink,13,angle);
      for(const rot of [0,Math.PI/2]){
        const b=angle+rot,co=Math.cos(b),si=Math.sin(b);
        const plane=(h,r)=>[p.x+r*si,h,p.z+r*co];
        put('tablet',...plane(y-10.253,1.542),1.668,5.524,.201,plum,wood,b);
        put('brocade',...plane(y-10.188,1.661),1.365,5.175,1,green,9,b);
        put('octBase',...plane(5.18,1.574),1.328,.241,1.328,iron,brass,b,0,Math.PI/2);
        put('petalDisc',...plane(5.18,1.705),1.15,1.15,1,ink,7,b);
      }
    }
  }
}

// The brewery siding ends in a covered transshipment deck. Leave the
// middle lane open and set the crates and pottery against the two sides.
function freightStation(d,x,y,z,a,stock){
  const {PI}=Math,turn=PI/2,at=stock.frame(x,z,a);
  const {put,beam,sides,wood,brass,stone}=d;
  const ink=0x241f29,green=0x245456,plum=0x532224,brown=0x593321,
    red=0x8b301b,gilt=0xc58847,amber=0xffc97d;
  const bar=(u,h,v,w,H,l,c,m=wood)=>put('filet',...at(u,y+h,v),w,H,l,c,m,a);
  const panel=(u,h,v,w,H,c,m,b=a)=>put('brocade',...at(u,y+h,v),w,H,1,c,m,b);
  stock.eaves(d,x,y+6.7,z,24,4.5,19,a);
  // The top of the deck meets the rail at both ends. Keep the carrier
  // corridor clear even where the sloping approach meets the station.
  bar(0,-.079,0,19.579,.14,18.47,0x614634,30);
  for(const s of sides){
    const b=a+(s<0?PI:0),v=s*6.8;
    bar(0,.057,1.601*s,19.463,.177,.233,gilt,brass);
    bar(0,.041,s*2.791,19.457,.092,.201,green,brass);
    bar(0,.08,s*9.142,19.679,.227,.31,plum);
    bar(0,1.007,s*9.154,19.683,.149,.166,gilt,brass);
    bar(0,.363,s*9.153,19.611,.108,.139,red);
    for(let j=-14;j<=14;j++)
      bar(.677*j,.61,9.144*s,.118,j%7?.867:1.216,.153,red);
    bar(0,-.821,9.051*s,19.321,.641,.198,ink);
    panel(0,-.811,9.164*s,19.115,.48,green,8,b);
    for(const [h,H,l,c] of [[-1.303,.145,9.468,gilt],[-1.749,.496,8.885,brown],
      [-2.126,.149,8.816,green],[5.961,.511,8.327,red],[6.474,.243,8.849,plum]]){
      bar(0,h,l*s,19.774,H,.497,c,c===gilt?brass:wood);
    }
    panel(0,5.969,s*8.59,19.568,.364,green,13,b);
    for(let i=-2;i<=2;i++){
      const u=i*3.92;
      stock.bracket(d,...at(u,y+6.474,v),b,1.337);
      for(const h of [.321,1.094,3.313,5.563])
        bar(u,h,v,1.068,.244,1.121,h===.321?ink:gilt,h===.321?stone:brass);
      if(s>0)bar(u,6.323,0,.283,.336,17.636,brown);
      for(const k of sides){
        beam(...at(u,y+4.379,v),...at(u+k*1.875,y+6.287,v),.22,gilt,brass);
        beam(...at(u,y-1.506,s*8.848),...at(u*.388,y-5.603,s*6.012),.374,brown,wood);
      }
      if(i%2)for(const k of sides){
        bar(u+.518*k,4.464,7.351*s,.109,1.996,.126,ink,brass);
        bar(u,4.464+.929*k,7.351*s,1.206,.143,.136,gilt,brass);
      }
      if(i===2)continue;
      const cx=u+1.96;
      bar(cx,5.96,s*8.683,.163,.236,1.726,brown);
      bar(cx,5.684,s*9.254,.059,.491,.059,gilt,brass);
      stock.lamp(d,...at(cx,y+4.868,s*9.254),.826,amber);
      put('wineCurtain',...at(cx,y+5.626,s*7.431),3.174,1.437,1.437,
        i%2?green:plum,10,b);
    }
    // Pier windows are recessed into the hoist housing below the floor.
    for(const h of [-6.333,-5.821,-2.643])
      bar(0,h,s*6,7.57,.312,4.194,h===-6.333?plum:gilt,h===-6.333?wood:brass);
    for(const k of sides){
      bar(k*3.346,-5.941,s*7.79,.446,9.425,.456,red);
      bar(k*2.997,-y*.5,s*7.679,.387,y-1.336,.357,green,brass);
      for(const h of [1.361,2.673,5.336,y-10.114,y-6.672])
        bar(k*2.997,h-y,s*7.679,.649,.212,.669,gilt,brass);
    }
    for(let j=-1;j<=1;j++)
      stock.lattice(d,...at(2.088*j,y-4.201,s*8.018),1.958,3.169,b,amber);
    bar(0,1.079-y,s*6,7.384,2.121,4.34,0x655762,stone);
    bar(0,2.156-y,s*6,7.576,.267,4.538,brown);
    bar(0,3.191-y,s*6,6.851,1.872,4.137,ink,stone);
    bar(0,4.198-y,s*6,7.063,.194,4.285,gilt,brass);
    for(const k of sides)for(let j=0;j<3;j++){
      const u=(1.638+2.129*j)*k;
      if(j===0){
        bar(u,5.719,4.072*s,.063,1.254,.063,gilt,brass);
        stock.lamp(d,...at(u,y+4.571,s*4.072),.815,amber);
      }
      bar(u,.161,s*5.343,2.035,.344,1.814,ink);
      if(j===1&&s!==k){
        for(let m=0;m<2;m++)
          stock.jar(d,...at(u+.79*(m-.5),y+.351,s*5.338),1.032,m?green:0xb47a42,b,m);
      }else{
        const H=k===s?1.53:.994;
        bar(u,.363+H/2,s*5.34,1.918,H,1.616,brown);
        for(const m of sides){
          bar(u+.647*m,.361+H/2,s*5.34,.101,H+.04,1.679,green,brass);
          bar(u,.361+H/2+.393*m*H,s*5.34,1.97,.11,1.644,red);
        }
        panel(u,.36+H/2,s*4.515,.526,.463,ink,7,b+PI);
        if(s===k){
          for(let l=-1;l<=1;l++){
            const h=H+.678;
            put('pipeEnd',...at(u+l*.511,y+h,s*5.377),.432,1.446,.432,
              [red,green,0x996031][l+1],27,a,0,turn);
            for(const q of sides)
              put('pipeEnd',...at(u+l*.511,y+h,s*5.377+q*.472),.45,.075,.45,gilt,brass,a,0,turn);
          }
        }
      }
    }
    const face=a+s*turn;
    // The approach is still sloping where it passes the end beam.
    bar(9.446*s,6.453,0,.697,.481,17.173,plum);
    panel(9.806*s,6.447,0,16.519,.373,green,8,face);
    bar(9.719*s,6.238,0,.294,.091,17.34,gilt,brass);
    for(const H of [-1.293,-.401]){
      bar(9.517*s,H,0,.207,.157,18.063,brown);
      bar(9.641*s,H+.013,0,.074,.066,18.091,gilt,brass);
    }
    panel(9.516*s,-.842,0,17.826,.582,green,13,face);
    for(const k of sides){
      bar(9.348*s,3.166,7.196*k,.292,6.339,.346,red);
      beam(...at(s*9.335,y+4.502,k*7.194),...at(s*9.335,y+6.397,k*4.586),.224,plum,wood);
      beam(...at(s*9.474,y+4.498,k*7.194),...at(s*9.474,y+6.397,k*4.586),.083,gilt,brass);
      // Cased sides of the stone hoist piers, seen from either bank.
      for(const h of [5.426,12.249,y-7.12]){
        bar(s*3.095,h-y,6*k,.369,.233,3.769,green,brass);
        bar(s*3.114,h+.19-y,6*k,.398,.091,3.814,gilt,brass);
      }
      panel(s*3.024,9.008-y,k*6,2.386,5.913,plum,9,face);
      for(const v of [4.342,7.658])bar(3.092*s,9.869-y,k*v,.365,11.984,.389,brown);
      bar(3.136*s,10.678-y,k*6,.147,1.98,2.181,plum);
      panel(s*3.224,10.678-y,k*6,1.876,1.843,green,7,face);
      stock.lamp(d,...at(10.139*s,y+5.039,6.831*k),1.021,amber);
      bar(9.652*s,5.827,6.831*k,1.548,.214,.236,ink);
      for(const h of [.274,.492,1.302,4.082,5.47])
        bar(9.359*s,h,7.189*k,.478,.166,.492,gilt,brass);
    }
  }
  // The rails terminate at padded abutments on the river side.
  for(const s of sides){
    bar(8.819,.308,s*1.602,.857,.713,.648,brown);
    bar(8.379,.522,s*1.602,.214,.514,.778,ink,brass);
    bar(8.921,.714,s*1.602,.747,.141,.704,gilt,brass);
    beam(...at(7.864,y+.115,s*1.611),...at(8.791,y+.809,s*1.611),.134,red,wood);
    for(let i=0;i<4;i++){
      const v=s*(3.611+i*1.27);
      bar(9.356,.641,v,.146,1.392,.134,red);
      bar(9.356,1.286,v,.248,.154,.258,gilt,brass);
      put('finial',...at(9.356,y+1.487,v),.139,.28,.139,gilt,brass);
    }
    for(const h of [.278,1.171])bar(9.356,h,s*5.492,.137,.158,3.941,plum);
  }
  for(let j=-10;j<=10;j++){
    bar(j*.913,6.486,0,.13,.283,17.723,brown);
    if(j%2)for(const s of sides)bar(j*.913,6.218,s*8.202,.152,.326,2.181,green);
  }
}
