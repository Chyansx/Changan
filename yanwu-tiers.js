// Distances run along the face of the west gallery, increasing northwards.
// The tower cheeks form the end walls. All floor levels refer to the top of
// the boards, so the stonework, the joists and the seats share their bearings.
function yanwuTiers(work){
  const {mat,patch,sides,roundBeam,turned,surfaceGeometry,geo}=work;
  const {abs,sin,cos,PI,round,max,min}=Math;
  const {west,stand}=yanwuPlan;
  const {lay,at}=courtBay(work,west,0,PI/2);
  const cinnabar=0xa65534,red=0x8e3f2a,oxblood=0x692d23,walnut=0x492824;
  const ash=0xbb9070,stone=0xb69b81,cream=0xd6b998,bronze=0x896038,brass=0xc39358;
  const pine=0x26433e,celadon=0x557759;
  const block=(u,y,d,w,h,l,c,k=mat.lacquer,shape='box',roll=0)=>
    lay(shape,u,y,d,w,h,l,c,k,roll);
  const timber=(...args)=>block(...args,mat.lacquer,'rail');
  const stile=(...args)=>block(...args,mat.lacquer,'stile');
  const floors=[6.77,9,13.07],tops=[7.45,9.78,13.86],front=[-.015,-.39,-2.14];

  // Roof lengths differ at the four openings. Keep the roll tile spacing
  // constant and return the skin over the lip to meet the timber soffit.
  function roof(name,u,y,d,yaw,width,run,rise,lift,small=false){
    const [X,,Z]=at(u,y,d),n=round(width/(small?.229:.298));
    const sweep=x=>lift*max(0,1-(.5-abs(x))*width/(small?1.06:1.75))**3;
    const profile=(x,t)=>rise*(1-t)**1.62+sweep(x)*(.09+.91*t*t);
    const lining=name+'Soffit',rows=small?5:6;
    if(!geo[name]){
      patch(name,n*6,rows+1,(s,v)=>{
        const x=s-.5,t=min(1,v*(rows+1)/rows),cap=cos(2*PI*s*n);
        const tile=v===1?-.112:.015+.052*max(0,cap)**.68+.016*cap;
        return [x*width,profile(x,t)+tile,t*run,s*n,t*run/.32];
      },false);
      patch(lining,24,rows,(s,t)=>{
        const x=.5-s;
        return [x*width,profile(x,t)-.112,t*run,x*width,t*run];
      },false);
    }
    const ridge=courtBay(work,X,Z,yaw);
    ridge.lay('rail',0,y+rise+.029,0,width,.181,.292,pine,mat.glaze);
    roundBeam(ridge.at(-width/2,y+rise+.124,0),ridge.at(width/2,y+rise+.124,0),
      small?.082:.118,0x446552,mat.glaze,'pole');
    for(const side of sides){
      const face=courtBay(work,X,Z,yaw+(side===1?0:PI));
      const edge=(x,t=1,h=0,z=0)=>face.at(x*width,y+profile(x,t)+h,t*run+z);
      face.lay(name,0,y,0,1,1,1,small?0x507353:celadon,mat.glaze);
      face.lay(lining,0,y,0,1,1,1,walnut,mat.lacquer);
      // The eave purlin sits on the projecting bracket arms. Its rounded
      // fascia and the drip ends follow the same upward sweep as the pans.
      face.lay('rail',0,y-.205,run-.31,width,.232,.21,oxblood,mat.lacquer);
      for(let j=0;j<24;j++){
        const a=j/24-.5,b=a+1/24;
        roundBeam(edge(a,1,-.126,-.045),edge(b,1,-.126,-.045),.085,red,mat.lacquer);
        roundBeam(edge(a,1,-.198,-.047),edge(b,1,-.198,-.047),.03,bronze,mat.gilt);
      }
      for(let j=0;j<n;j++){
        const x=(j+.5)/n-.5;
        face.lay('shield',x*width,y+profile(x,1)-.064,run-.012,width/n*.76,.161,.064,pine,mat.glaze);
        if(j>0){
          const q=j/n-.5;
          face.lay('pin',q*width,y+profile(q,1)+.004,run-.013,.135,.082,.135,pine,mat.glaze,0,PI/2);
        }
        if(!(j%2))roundBeam(edge(x,.61,-.162),edge(x,1,-.153,-.118),.051,red,mat.lacquer,'pin');
      }
    }
    return profile;
  }

  // The sleeve rolls around the hanging rod, the last two rows curl under
  // the hem. Embroidery is interpolated on the actual triangles of the silk.
  function hangingSilk(){
    const nx=24,ny=8;
    const cloth=(s,t)=>{
      const x=s-.5,q=2*x,sag=(1-q*q)*t;
      const a=PI*(5.2*s+.085*t*sin(PI*s));
      return [x+.004*t*t*sin(5*s),-t-.097*sag+.026*t*t*cos(7*s),
        .044+t*(.065*sin(a)+.022*cos(a*2.35)-.052*q*t)+.021*sag,s,t];
    };
    patch('ywtSilk',nx,ny+6,(s,v)=>{
      const row=round(v*(ny+6))-4;
      if(row<0){
        const a=row*PI/4;
        return [s-.5,-.044*sin(a),.044*cos(a),s,a*.044];
      }
      const p=cloth(s,min(row/ny,1));
      if(row>ny){
        p[1]+=row===ny+1?-.012:.024;
        p[2]-=row===ny+1?.015:.033;
      }
      return p;
    });
    const pos=[],uv=[],tri=[];
    function stitch(s,t,depth){
      const i=min(nx-1,Math.floor(s*nx)),j=min(ny-1,Math.floor(t*ny));
      const a=s*nx-i,b=t*ny-j;
      const p=cloth(i/nx,j/ny),r=cloth((i+1)/nx,(j+1)/ny);
      const q=cloth((i+(a>b?1:0))/nx,(j+(a>b?0:1))/ny);
      for(let k=0;k<3;k++)pos.push((1-max(a,b))*p[k]+abs(a-b)*q[k]+min(a,b)*r[k]+(k===2?depth:0));
      uv.push(s,t);
    }
    function ribbon(n,fn){
      for(let j=0;j<=n;j++){
        const k=pos.length/3;
        for(const h of [-1,0,1])stitch(...fn(j/n,h),h===0?.016:-.002);
        if(j){
          for(let a=k;a<k+2;a++){
            const l=2*(a-3),r=l+2,b=l+6;
            // Each strip returns into the weave on both edges.
            const cross=(uv[r]-uv[l])*(uv[b+1]-uv[l+1])-(uv[b]-uv[l])*(uv[r+1]-uv[l+1]);
            if(cross<0)tri.push(a-3,a-2,a,a-2,a+1,a);
            else tri.push(a-3,a,a-2,a-2,a,a+1);
          }
        }
      }
    }
    ribbon(nx,(s,h)=>[s,.944+h*.012]);
    for(const side of sides)ribbon(ny,(t,h)=>[.5+side*.482+h*.003,t]);
    // Six broad petals, an eye and opposed arcs in pale, unbleached silk.
    const polar=(a,r)=>[.5+.25*cos(a)*r,.47+sin(a)*r];
    for(const radius of [.342,.085])ribbon(32,(s,h)=>polar(2*PI*s,radius+.019*h));
    for(let i=0;i<6;i++)ribbon(7,(s,h)=>{
      const a=PI*(i/3-.5),w=.006+.054*sin(PI*s);
      const [x,t]=polar(a,.117+.17*s);
      return [x-.25*h*w*sin(a),t+h*w*cos(a)];
    });
    for(const side of sides)ribbon(12,(s,h)=>[
      .5+side*(.104+.089*s),.49-.094*sin(PI*s)+h*(.012+.022*sin(PI*s))
    ]);
    geo.ywtThread=surfaceGeometry(pos,uv,tri);
    work.sheets.add('ywtThread');
  }
  hangingSilk();
  function banner(u,w){
    const y=12.827,d=-2.039;
    lay('ywtSilk',u,y,d,w,.954,1,0x315583,mat.felt);
    lay('ywtThread',u,y,d,w,.954,1,0xa9bbc0,mat.felt);
    roundBeam(at(u-w/2-.117,y,d),at(u+w/2+.117,y,d),.044,walnut,mat.lacquer,'pole');
    for(const side of sides){
      const x=u+side*(w/2+.059);
      block(x,y+.048,d-.097,.072,.191,.286,bronze,mat.gilt);
      lay('pin',x,y,d,.113,.067,.113,brass,mat.gilt,PI/2);
    }
  }

  function rail(u,w,level){
    const y=floors[level],z=front[level]-.113,h=tops[level]-y;
    const n=max(1,round(w/1.26)),step=(w-.168)/n;
    const apron=level===2?.386:.241;
    timber(u,y+.043,z,w,.105,.198,oxblood);
    block(u,y+.072+apron/2,z,w-.088,apron,.087,level===2?cream:cinnabar,
      level===2?mat.plaster:mat.lacquer);
    block(u,y+.077+apron,z,w,.061,.137,red);
    timber(u,y+h-.062,z,w,.124,.152,cinnabar);
    block(u,y+h-.138,z,w-.092,.038,.116,bronze,mat.gilt);
    for(let j=0;j<=n;j++){
      const x=u+(j-n*.5)*step;
      stile(x,y+h/2,z,.111,h,.171,red);
      block(x,y+h-.096,z,.141,.121,.189,bronze,mat.gilt);
      lay('shield',x,y+h-.095,z+.097,.083,.086,.041,brass,mat.gilt);
      if(j<n){
        const v=x+step*.5;
        for(const side of sides)block(v+side*.213*step,y+.5*(h+apron)-.023,z,
          .045,h-apron-.167,.073,oxblood);
        block(v,y+.074+apron/2,z+.045,.106,.106,.023,level===2?red:bronze,
          level===2?mat.lacquer:mat.gilt,'box',PI/4);
      }
    }
  }

  // Backless seats stand on a pair of trestles. The inner row rises on a
  // boarded riser, leaving the passage along the screens unobstructed.
  function seats(u,w,level){
    const y=floors[level],edge=front[level];
    for(let r=0;r<(level===2?1:2);r++){
      const d=edge-.91-r*.907,f=y+r*(level===1?.323:.156);
      if(r){
        block(u,(f+y)/2-.002,d,w,f-y+.004,.917,walnut);
        block(u,f-.041,d,w-.016,.082,.942,red);
      }
      for(const s of sides)block(u+s*(w*.5-.272),f+.157,d,.155,.323,.407,oxblood);
      block(u,f+.188,d,w-.35,.108,.087,red);
      timber(u,f+.336,d,w,.104,.476,ash);
      const count=max(1,round(w/.804));
      for(let i=0;i<count;i++){
        const x=u+w*((i+.5)/count-.5);
        block(x,f+.417,d,w/count-.095,.062,.402,(i+r+level)%3?0x82392c:0x9b5438,mat.felt,'rail');
      }
    }
  }

  // Both faces of a screen are seen on the walk around the gallery. The
  // lattice therefore passes through the reveal and has a sill on both sides.
  function screen(u,w,y,h,door){
    const sill=y+(door?.056:.708),head=y+h-(door?.223:.354);
    const d=-6.019,l=door?w*.66:w*.771,mid=(sill+head)/2;
    block(u,mid,d,l,head-sill,.276,door?walnut:0x59423a,mat.lacquer);
    for(const k of [sill,head])block(u,k,d,l+.157,.102,.382,oxblood);
    for(const s of sides)block(u+s*l/2,mid,d,.099,head-sill,.374,red);
    if(door){
      for(const s of sides){
        block(u+s*.041,mid,d,.07,head-sill,.336,oxblood);
        for(const z of [-6.186,-5.852])lay('shield',u+s*.137,mid,z,.126,.184,.086,bronze,mat.gilt);
      }
    }else{
      const n=round(l/.285);
      for(let j=1;j<n;j++)block(u+(j/n-.5)*l,mid,d,j===n/2?.085:.047,head-sill,.321,walnut);
      for(const s of sides)block(u,mid+s*(head-sill)*.287,d,l,.057,.342,oxblood);
    }
  }

  // A pair of high folding screens behind the upper benches. Alternate
  // openings are left clear to see through to the darker rear passage.
  function galleryWindow(u,w,open){
    const y=floors[2],d=-4.436;
    block(u,y+1.764,d,w,.148,.207,oxblood);
    if(open)return;
    const n=max(2,round(w/.884)),pitch=w/n;
    for(let i=0;i<n;i++){
      const x=u+pitch*(i+.5-n/2);
      block(x,y+.288,d,pitch-.04,.592,.089,walnut);
      block(x,y+.31,d+.048,pitch-.149,.366,.047,red);
      block(x,y+1.143,d,pitch-.023,1.152,.043,(i%3?0xb49675:0xba9b77),mat.felt);
      if(i)block(x-pitch*.5,y+.853,d,.075,1.751,.147,oxblood);
      for(const s of sides)block(x+s*pitch*.183,y+1.141,d,.044,1.164,.093,walnut);
    }
    block(u,y+.604,d,w,.091,.143,red);
    for(const h of [.785,1.49])block(u,y+h,d,w,.05,.106,walnut);
  }

  function post(u,gate){
    // Wide stone piers give way to narrower painted posts above the gallery.
    block(u,stand+.081,-.78,.584,.162,.641,stone,mat.stoneHall,'plate');
    block(u,5.646,-.78,.407,1.841,.463,cream,mat.stoneHall,'stile');
    block(u,6.42,-.78,.543,.172,.606,stone,mat.stoneHall);
    block(u,7.783,-.78,.311,2.053,.348,ash,mat.stoneHall,'stile');
    for(const y of [6.856,8.65])block(u,y,-.78,.405,.18,.43,oxblood);
    for(const [level,y] of floors.entries()){
      const f=front[level];
      block(u,y-.192,(f-6.19)/2,.232,.138,6.19+f,walnut);
    }
    stile(u,8.848,-3.964,.258,8.496,.279,oxblood);
    block(u,stand+.088,-3.964,.369,.176,.389,stone,mat.stoneHall);
    stile(u,9.817,-6.183,.261,10.43,.284,oxblood);
    block(u,4.786,-6.168,.418,.371,.449,stone,mat.stoneHall);
    stile(u,floors[2]+.953,-4.436,.142,1.93,.185,red);
    stile(u,11.98,-2.548,.26,6.018,.274,gate?cinnabar:red);
    for(const y of [9.136,12.734,13.165,14.689]){
      block(u,y,-2.55,.355,.183,.36,oxblood);
      block(u,y+.081,-2.55,.36,.038,.37,bronze,mat.gilt);
    }
    // Successive arms carry the eave beyond the post line.
    for(const [d,sign] of [[-2.55,1],[-6.133,-1]]){
      const reach=sign===1?.864:.253;
      block(u,14.787,d+sign*reach/2,.194,.161,reach+.235,red);
      block(u,14.892,d+sign*reach,.335,.135,.211,bronze,mat.gilt);
      block(u,14.818,d,.528,.152,.226,cinnabar);
    }
  }

  function storeys(u,w){
    block(u,9.834,-6.019,w,10.468,.218,0xbca487,mat.plaster);
    block(u,4.826,-6.056,w,.452,.396,stone,mat.stoneHall);
    block(u,14.992,-4.254,w,.175,3.892,walnut);
    block(u,14.875,-2.53,w,.232,.332,oxblood);
    block(u,14.935,-6.182,w,.233,.271,red);
    for(let i=0;i<3;i++){
      const y=floors[i],f=front[i];
      block(u,y-.069,(f-5.963)/2,w,.138,5.963+f,0x80503b);
      timber(u,y-.156,f-.105,w,.223,.181,red);
      block(u,y-.236,f-.063,w,.051,.121,cinnabar);
      block(u,y-.143,-6.171,w,.221,.291,walnut);
      block(u,y-.019,-6.19,w,.077,.321,red);
      rail(u,w,i);
    }
  }

  // A second ridge runs out from the clerestory. Its two rakes, the infill
  // of the gable and the underside of the tiles use the same section.
  turned('ywtBase',[[.134,0],[.222,.009],[.23,.073],[.212,.117],[.18,.143],
    [.171,.178],[.195,.214],[.19,.242],[.145,.251]],12);
  turned('ywtRing',[[.142,0],[.17,.018],[.17,.043],[.157,.056],[.16,.135],
    [.174,.153],[.169,.177],[.136,.186]],12);
  geo.ywtBase.normalizeNormals();
  geo.ywtRing.normalizeNormals();
  const crest=courtCasting(work,'ywtCurl');
  crest.pair([[.052,.439,-.087,.044,.046],[.32,.219,-.083,.076,.049],
    [.636,.118,-.079,.044,.039],[.841,.133,-.071,.009,.021]],bronze,mat.gilt,[],2);
  crest.leaf([[0,.763,-.031,.066,.094],[0,.97,.008,.091,.087],
    [0,1.09,.076,.049,.043],[0,1.164,.106,.007,.012]],pine,mat.glaze,[],3);
  function porch(u,r){
    const run=1.857,width=3.16,y=13.351,d=-.59,peak=.841;
    const profile=roof('ywtPorch',u,y,d,0,width,run,peak,.232,true);
    const lip=d+width/2;
    for(const s of sides){
      const x=u+s*r;
      lay('pole',x,11.06,-.78,.288,4.146,.288,cinnabar,mat.lacquer);
      lay('ywtBase',x,9,-.78,1,1,1,stone,mat.stoneHall);
      for(const h of [9.237,12.742])lay('ywtRing',x,h,-.78,1,1,1,bronze,mat.gilt);
      for(const h of [9.485,12.578])lay('cap',x,h,-.78,.316,.044,.316,brass,mat.gilt);
      block(x,12.989,-.78,.455,.153,.496,oxblood);
      block(x,13.081,-.609,.196,.183,2.968,red);
      for(const t of sides){
        block(x+t*.184,13.082,-.78,.135,.174,.829,red);
        block(x+t*.184,13.149,-.395,.146,.11,.14,bronze,mat.gilt);
      }
    }
    for(const z of [-2.006,-.78,.719]){
      timber(u,13.202,z,3.24,.184,.186,oxblood);
      block(u,13.542,z,.201,.702,.187,red);
      for(const side of sides)block(u+side*.543,13.447,z,1.276,.144,.159,cinnabar,
        mat.lacquer,'box',-side*.451);
    }
    if(!geo.ywtGable)patch('ywtGable',24,1,(v,t)=>{
      const x=2*v-1;
      return [x*run,(1-t)*(profile(.5,abs(x))-.079)-.133*t,0,v,t];
    });
    lay('ywtGable',u,y,lip-.111,1,1,1,0x89422b,mat.lacquer);
    timber(u,y-.112,lip-.103,run*2,.163,.16,red);
    block(u,y-.189,lip-.079,run*2,.046,.128,bronze,mat.gilt);
    for(const s of sides){
      const rake=(t,h,z)=>at(u+s*run*t,y+profile(.5,t)+h,lip+z);
      for(let j=0;j<12;j++){
        const a=j/12,b=a+1/12;
        roundBeam(rake(a,-.117,-.061),rake(b,-.117,-.061),.081,oxblood,mat.lacquer);
        roundBeam(rake(a,-.066,.007),rake(b,-.066,.007),.026,brass,mat.gilt);
      }
      for(let i=1;i<6;i++){
        const t=i/7,h=profile(.5,t)-.097;
        block(u+s*run*t,y+h*.5,lip-.106,.047,h,.044,ash);
      }
    }
    crest.finish(...at(u,y,lip),PI/2);
    lay('shield',u,y+.289,lip-.054,.271,.359,.137,brass,mat.gilt);
  }

  for(let i=0;i<yanwuPylons.length-1;i++){
    const a=2.142-yanwuPylons[i+1],b=-2.142-yanwuPylons[i];
    const center=(a+b)*.5,w=b-a,gate=[null,10.45,-10.03,null][i];
    storeys(center,w);
    roof('ywtRoof'+i,center,15.11,-3.87,PI/2,w,2.575,1.816,.219);
    const stations=[a+.312],end=b-.312;
    function rooms(right,n){
      const left=stations[stations.length-1];
      for(let j=1;j<=n;j++)stations.push(left+(right-left)*j/n);
    }
    function sideGallery(left,right){
      const width=right-left;
      const n=round(width/4.35),pitch=width/n;
      for(let j=0;j<n;j++)banner(left+(j+.5)*pitch,min(4.567,pitch-.435));
    }
    let entry=-1;
    if(gate===null){
      rooms(end,3);
      sideGallery(a,b);
    }else{
      const r=1.101;
      rooms(gate-r,i===1?2:1);
      entry=stations.length-1;
      stations.push(gate+r);
      rooms(end,i===1?3:2);
      sideGallery(a,gate-1.86);
      sideGallery(gate+1.86,b);
      porch(gate,r);
    }
    for(let j=0;j<stations.length;j++){
      const x=stations[j];
      post(x,entry>=0&&(j===entry||j===entry+1));
      if(j===0)continue;
      const l=x-stations[j-1],u=x-l*.5,access=j===(entry===-1?2:entry+1);
      galleryWindow(u,l,access);
      for(let level=0;level<4;level++){
        const y=level===0?stand:floors[level-1];
        screen(u,l,y,(floors[level]??15.047)-y,access&&level===0);
        if(level<3&&(!access||entry===-1))seats(u,l-.487,level);
      }
    }
  }
}
