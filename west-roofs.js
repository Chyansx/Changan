/* The market has a second, much higher viewpoint looking down the pitch
   of roofs. Build continuous tile courses parallel to the rafters, clipped
   at the four hips. Use a common shell at each scale, including the soffit. */
function westRoofs(kit,frame){
  const {geo,sheets,mat,put,box,beam,line,sides,surfaceGeometry}=kit;
  const {abs,cos,sin,PI,pow,max}=Math;
  const corner=.264,half=.5,run=half-corner;
  const lead=(u,v)=>pow(1-v,1.84)+(.021+.249*v*v)*u**4;
  const flank=(end,u,v)=>{
    const x=(end?v*.5:corner+run*v)*u;
    const z=end?corner+run*v:.5*v;
    return [x,lead(u,v),z];
  };

  function shell(name,cols,rows,courses,longRows,relief){
    const xyz=[],uv=[],idx=[];
    function edge(i,j){
      return xyz[3*i]!==xyz[3*j]||xyz[3*i+1]!==xyz[3*j+1]||xyz[3*i+2]!==xyz[3*j+2];
    }
    function grid(n,m,sample){
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const [x,y,z,u,v]=sample(i/n,j/m),k=xyz.length/3;
        xyz.push(x,y,z);uv.push(u,v);
        if(i&&j){
          const a=k-n-2;
          if(edge(a,k-1))idx.push(a,k-1,k);
          if(edge(a+1,k))idx.push(a,k,a+1);
        }
      }
    }
    for(const s of sides)for(const end of [false,true]){
      const turn=([x,y,z],u,v)=>end?[s*z,y,-s*x,u,v]:[s*x,y,s*z,u,v];
      const tiles=end?Math.round(.734*courses):courses;
      const depth=end?Math.round(.718*longRows):longRows;
      const n=relief?tiles*cols:end?Math.round(.75*cols):cols;
      const core=end?0:2*corner;
      grid(n,rows,(p,q)=>{
        const x=2*p-1;
        const v=max(q,(abs(x)-core)/(1.-core));
        const u=x/max(.000001,core+v*(1.-core));
        const point=flank(end,u,v);
        if(relief){
          const rib=max(0,cos(p*tiles*PI*2));
          const course=.5+.5*cos(2*PI*(v*depth+.046*sin(2*PI*p*tiles)));
          // Kill the displacement at the hip. A shallow trough beside
          // each cover makes a moving highlight taper into a shadow.
          const runnel=.5+.5*cos(2*PI*p*tiles);
          point[1]+=(.0151*pow(rib,.663)+.005*runnel+.0027*course+
            .0017*sin(149*p+47*v))*(1.-abs(u)**16);
        }
        return turn(point,p*tiles,v*depth);
      });
      // The fascia is a real strip. UV band 100 is reserved for the
      // alternating timber ends and half-round tile caps at the eave.
      const segments=relief?tiles*2:Math.min(n,12);
      grid(segments,1,(p,v)=>{
        const point=flank(end,p*2-1,1);
        point[1]-=.146*v;
        return turn(point,p*tiles,100+v);
      });
      grid(segments,1,(p,v)=>{
        const point=flank(end,p*2-1,1);
        point[1]-=.146+.069*v;
        point[2]-=v*.125;
        return turn(point,p*tiles,102+v);
      });
      // One raised, swept ridge per diagonal. Bronze is confined to the
      // narrow rolled edge of the coping and the end ornament.
      if(name!=='wardRoof'){
        grid(relief?10:5,relief?29:11,(p,v)=>{
          const point=flank(end,1,v);
          const a=PI*p,k=relief?1.+.11*cos(v*PI*28.):1;
          point[0]+=.012*cos(a)*k;
          point[1]+=.009+.056*k*sin(a);
          point[2]-=.012*cos(a)*k;
          return turn(point,v*depth,104+p);
        });
      }
    }
    const small=name==='wardRoof';
    grid(small?2:8,small?4:10,(p,q)=>{
      const t=2*q-1,a=PI*p;
      return [corner*t,1.006+.021*t**4+.088*sin(a),.023*cos(a),q*longRows,104+p];
    });
    geo[name]=surfaceGeometry(xyz,uv,idx);sheets.add(name);
  }
  shell('crownRoof',6,19,29,13,true);
  shell('hallRoof',4,10,46,18,true);
  shell('shopRoof',24,7,48,18,false);
  shell('wardRoof',8,4,43,17,false);

  // A return at each end of the ridge, with a swept ceramic tail. Worn
  // metal sits along the thin outside rim instead of coating a whole beam.
  function ridge(x,y,z,a,size,detail){
    const p=frame(x,y,z,a),teal=0x24434a,brass=0xb08144;
    const arc=(v,k=0)=>p(size*(v+.194*v*v),size*(.427*v+1.042*v*v+k),0);
    line(t=>arc(t),detail?7:4,t=>size*(.291-.207*t),teal,mat.patina);
    if(detail){
      line(t=>arc(t,.163),8,.039*size,brass,mat.metal);
      const u=p(.214*size,.332*size,0);
      put('pole',...u,.57*size,.624*size,.57*size,teal,mat.patina,a,0,PI/2);
      for(const s of sides){
        put('boss',...p(.214*size,.332*size,s*.316*size),.541*size,.541*size,1,brass,mat.endTile,a);
      }
      put('shield',...p(.437*size,.936*size,0),.199*size,.915*size,.275*size,brass,mat.metal,a,-.367);
      line(t=>p(size*(.192+.468*t),size*(.356+.409*t+.214*t*t),0),4,.102*size,teal,mat.patina);
    }
    put('bead',...arc(1),.169*size,.221*size,.169*size,brass,mat.metal);
  }
  return function roof(x,y,z,w,d,h,detail=true,angle=0,scale='shopRoof',tile=0x314857){
    const p=frame(x,y,z,angle);
    put(scale,x,y,z,w,h,d,tile,mat.pantile,angle);
    if(scale==='wardRoof')return;
    box(...p(0,-.208*h,0),w*.896,.353*h,d*.874,0x3f2123,0,angle);
    box(...p(0,-.312*h,0),w*.903,.088*h,d*.887,0x742e23,0,angle);
    if(!detail)return;
    for(const s of sides){
      ridge(...p(s*w*corner,h*1.039,0),angle+(s<0?PI:0),.281*h,true);
      for(const t of sides){
        const a=angle+Math.atan2(-t,s);
        ridge(...p(.497*s*w,h*.278,.498*t*d),a,h*.186,scale==='crownRoof');
        // Bracket diagonals support the lifted corner of the roof.
        beam(...p(.406*s*w,-.291*h,.398*t*d),...p(.492*s*w,.112*h,.493*t*d),.112*h,0x633329);
        if(scale==='crownRoof'){
          kit.pendant(...p(.477*w*s,.064*h,.486*d*t),.241*h);
        }
      }
    }
  };
}

// Bake a seamless section of a glazed pan and its half-round cover into
// a tangent-space relief map. The overlap casts its own thin shadow.
// Hardware mip filtering preserves the mean albedo when rows get small.
let pantileRelief;
function makePantiles(width){
  const pitch=48,bytes=new Uint8Array(width*width*4);
  const {sin,cos,sqrt,PI,abs,max,min}=Math;
  const clamp=v=>max(0,min(1,v)),fract=x=>x-Math.floor(x);
  const noise=(x,y)=>fract(sin((x&7)*33.641+(y&7)*87.749+13.17)*34153.78);
  function profile(x,y){
    const u=fract(x+.5)-.5;
    const v=fract(y+.046*sin(2*PI*x));
    const cap=sqrt(max(0,1-(u/.216)**2));
    const course=clamp((v-.845)*7.4);
    return cap*.189+.037*cos(2*PI*u)+.024*(v-.5)+.051*course;
  }
  // The mould and the overlap repeat every 48 texels. Only the glaze
  // age varies from one tile to the next in this eight-by-eight sample.
  const ages=Array.from({length:64},(_,i)=>noise(i%8,i>>3));
  for(let y=0;y<pitch;y++)for(let x=0;x<pitch;x++){
    const u=(x+.5)/pitch,v=(y+.5)/pitch;
    const d=abs(fract(u+.5)-.5),t=fract(v+.046*sin(u*PI*2));
    const cover=clamp((.217-d)*91);
    const occlusion=1.-.432*Math.exp(-38*abs(d-.214))-.553*Math.exp(-29*abs(t-.023));
    const salt=sin(2*PI*(u*5+v*7))*.028+sin(2*PI*(u*11-v*4))*.014;
    const h=1/pitch;
    const dx=(profile(u-h,v)-profile(u+h,v))/(2*h);
    const dy=(profile(u,v-h)-profile(u,v+h))/(2*h);
    const norm=1/sqrt(dx*dx+dy*dy+1);
    const offset=Math.floor(u+cover*.5);
    for(let j=0;j<8;j++)for(let k=0;k<8;k++){
      const i=4*((y+j*pitch)*width+x+k*pitch),age=ages[8*j+((k+offset)&7)];
      bytes[i]=255*clamp((.523+.329*age+.103*cover+.143*t+salt)*occlusion);
      bytes[i+1]=255*clamp(.581+.117*age-.221*cover-.069*t+salt);
      bytes[i+2]=128+126*dx*norm;
      bytes[i+3]=128+126*dy*norm;
    }
  }
  return bytes;
}

function westPantiles(T){
  // Share the immutable pixels only. The market and street optics each
  // own a texture that can be disposed while the other is still drawing.
  const width=384,bytes=pantileRelief??=makePantiles(width);
  const map=new T.DataTexture(bytes,width,width,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.anisotropy=4;map.needsUpdate=true;
  return map;
}
