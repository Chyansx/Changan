/* Diffuse sky access at street level and between roofs. The grid is
   denser within the market. Build it once from the actual static batches,
   so a moved awning also moves the pool of cool shade beneath it. */
function westAmbient(T){
  const nx=208,ny=80,nz=344;
  const data=new Uint8Array(nx*ny*nz);
  const field=new T.Data3DTexture(data,nx,ny,nz);
  field.format=T.RedFormat;
  field.minFilter=field.magFilter=T.LinearFilter;
  const {abs,min,max,floor,ceil,round}=Math;
  function axis(p,half,high){
    return half+Math.sign(p)*(min(abs(p),high)/.3125+max(0,abs(p)-high)/1.625);
  }
  const X=x=>axis(x,nx/2,18.75),Z=z=>axis(z-32,nz/2,40.625);
  const Y=y=>min(y,19.5)/.375+max(0,y-19.5)/1.375;
  const shader=`
    uniform highp sampler3D daylight;
    float shelter(vec3 p,vec3 normal){
      vec3 q=p+normal*.286+vec3(0.,.316,-32.);
      vec2 world=abs(q.xz),core=vec2(18.75,40.625);
      vec2 uv=sign(q.xz)*(min(world,core)/.3125+max(vec2(0.),world-core)/1.625);
      float height=min(q.y,19.5)/.375+max(0.,q.y-19.5)/1.375;
      vec3 at=vec3(.5+uv.x/${nx}.,height/${ny}.,.5+uv.y/${nz}.);
      float outside=smoothstep(.436,.5,max(abs(at.x-.5),abs(at.z-.5)));
      float access=texture(daylight,at).r;
      return mix(.213+.787*access,1.,outside);
    }
  `;
  function* bake(scene){
    const shape=new Set(['box','plate','rail','stile','pole','postCollar','wardRoof',
      'crownRoof','hallRoof','shopRoof','scrollRoof','stallCover','parasol','sprig']);
    for(const m of scene.children){
      if(!m.isInstancedMesh||!shape.has(m.name))continue;
      const roof=m.name.endsWith('Roof'),cloth=m.name==='stallCover',leaves=m.name==='sprig';
      const mat=m.instanceMatrix.array;
      for(let i=0;i<mat.length;i+=16){
        let w=abs(mat[i])+abs(mat[i+8]),h=abs(mat[i+5]),d=abs(mat[i+2])+abs(mat[i+10]);
        const x=mat[i+12],z=mat[i+14];
        let y=mat[i+13];
        if(roof){
          w*=.91;d*=.91;y+=h*.126;h*=.273;
        }else if(cloth){
          y+=.32;h=.479;
        }else if(m.name==='parasol'){
          w=4.376;d=4.376;y+=.236;h=.445;
        }else if(leaves){
          w*=.98;d*=.98;h=.62;
        }
        if(y+.5*h<.28||w<.121||d<.121||h<.061||w+d<.482)continue;
        const lo=max(0,ceil(X(x-w*.5)-.5)),hi=min(nx,floor(X(x+w*.5)+.5));
        const start=max(0,ceil(Z(z-d*.5)-.5)),stop=min(nz,floor(Z(z+d*.5)+.5));
        const base=max(0,floor(Y(y-h*.5))),end=min(ny,ceil(Y(y+h*.5)));
        const mass=leaves?67:cloth?181:Math.min(255,Math.round(574*h));
        for(let k=start;k<stop;k++)for(let j=base;j<end;j++){
          const offset=nx*(j+ny*k);
          for(let l=offset+lo;l<offset+hi;l++)data[l]=max(data[l],mass);
        }
      }
    }
    // Light arriving from the upper hemisphere spreads sideways as it
    // travels downward. Keep the upper layer intact while reading it.
    const stride=nx*ny;
    for(let y=ny-1;y>=0;y--){
      for(let z=0;z<nz;z++){
        const row=z*stride+y*nx;
        const edge=y===ny-1||z<2||z>=nz-2;
        for(let x=0;x<nx;x++){
          const i=row+x,j=i+nx;
          let sky=255;
          if(!edge&&x>=2&&x<nx-2){
            const side=data[j+1]+data[j-1]+data[j+stride]+data[j-stride];
            const wide=data[j+2]+data[j-2]+data[j+2*stride]+data[j-2*stride];
            sky=1.5+(.274*data[j]+.129*side+.0525*wide)*.995;
          }
          data[i]=min(255,round(sky*(1-data[i]/255)));
        }
      }
      if(!(y%4))yield;
    }
    field.needsUpdate=true;
  }
  return {field,shader,bake};
}
