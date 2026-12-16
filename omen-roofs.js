// Small glazed canopies inside the bureau. Each pantile runs in a straight
// course from the ridge or hip. The bronze flashing follows the edge of the
// pan and draws out into a narrower point beyond the last course.
function omenRoof(work,name,width,depth,height,lift,hip,pitch=.113){
  const {patch,put,mat,sides}=work;
  const {abs,min,max,cos,sin,PI,round}=Math;
  const w=width*.5,d=depth*.5,run=min(w,d)*hip,ridge=w-run;
  const courses=max(3,round(d/.237)),count=max(3,round(w*2/pitch));
  const thickness=min(.108,height*.244),offset=min(.053,height*.11);
  const eave=t=>{
    const q=max(0,1-(1-abs(t))*w/(.044+min(d*.759,w*.453)));
    return lift*q*q*q*(.66+.34*q);
  };
  function at(a,t,end){
    const s=end?d:w;
    const x=a*s,z=end?ridge+run*t:d*t;
    // Identical height for the two meeting slopes on the swept hip.
    const rise=end?eave(z/w)*abs(a)**3/max(.0001,t):eave(a)*t*t;
    return [x,height*(1-t)**1.84+rise,z];
  }
  function course(end,number){
    const tag=name+(end?'Hip':'Pan'),size=end?d:w;
    const row=(u,f)=>{
      const a=u*2-1;
      const start=end?abs(a):run?max(0,1-(1-abs(a))*w/run):0;
      const t=start+(1-start)*f;
      return [...at(a,t,end),u*number,t*courses];
    };
    patch(tag,number*8,10,(u,f)=>{
      const [x,y,z,s,t]=row(u,f);
      const cover=cos(2*PI*s);
      const h=offset*(.26+.18*cover+.58*max(0,cover)**.762);
      return [x,y+h,z,s,t];
    });
    patch(tag+'Wood',number,8,(u,f)=>{
      const [x,y,z,s,t]=row(u,f);
      return [x,y-thickness,z,s,t];
    });
    // A stepped moulding closes the underside. The outer arris is a narrow
    // solid strip of brass, with a little dark wood left showing beneath.
    function edge(label,section){
      patch(tag+label,64,section.length-1,(u,v)=>{
        const q=2*u-1,[o,h]=section[round(v*(section.length-1))];
        const x=q*(size+.019),y=at(q,1,end)[1],taper=1-.871*q**16;
        return [x,y+h*thickness*taper,(end?w:d)+o*thickness*taper,abs(x),v];
      });
    }
    edge('Soffit',[[-1,-.96],[-.13,-1.17],[.16,-1.06],[.15,-.742],[.12,-.186],
      [.213,-.079],[.23,.068],[-.089,.188],[-.332,-.04],[-1,-.041],[-1,-.96]]);
    edge('Gold',[[.152,-.727],[.232,-.655],[.247,-.464],[.173,-.399],[.118,-.437]]);
    return function place(x,y,z,angle,scale,wood,glaze){
      const dx=sin(angle),dz=cos(angle);
      for(const [key,c,m] of [['',glaze,mat.tile],['Wood',wood,mat.lacquer],
        ['Soffit',0x472821,mat.lacquer],['Gold',0xeabe77,mat.gilt]]){
        put(tag+key,x,y,z,scale,scale,scale,c,m,angle);
      }
      const spacing=2*size/number;
      const endX=end?w:d;
      for(let j=1;j<number;j++){
        const u=2*j/number-1,[a,b]=at(u,1,end);
        const p=(a*dz+endX*dx)*scale,q=(endX*dz-a*dx)*scale;
        put('pole',x+p,y+(b+.17*offset)*scale,z+q,.61*spacing*scale,
          .072*scale,.675*spacing*scale,glaze,mat.china,angle,0,PI/2);
        if(j%2)put('pin',x+p+.035*scale*dx,y+(b+.17*offset)*scale,z+q+.035*scale*dz,
          .34*spacing*scale,.009*scale,.34*spacing*scale,0xe4ae6d,mat.gilt,angle,0,PI/2);
      }
    };
  }
  const pan=course(false,count),end=run?course(true,max(5,round(2*d/pitch))):null;
  if(end){
    for(const s of sides){
      const point=(t,off)=>{
        const b=min(1,t),a=(ridge+run*b)/w;
        const [x,y,z]=at(a,b,false);
        const f=max(0,t-1);
        return [s*(x+f*run),y+.017+lift*(2.73*f+1.19*f*f)+off,z+f*d];
      };
      const shape=name+(s===1?'R':'L');
      for(const [suffix,section] of [
        ['Spine',[[-1,-1],[-1,.26],[-.81,.743],[-.62,.967],[.62,.967],[.81,.743],[1,.26],[1,-1],[-1,-1]]],
        ['Bead',[[-.876,.573],[-.632,1.018],[0,1.132],[.632,1.018],[.876,.573]]]
      ]){
        patch(shape+suffix,29,section.length-1,(u,v)=>{
          const [e,b]=section[round(v*(section.length-1))],t=1.159*u;
          const taper=1-.976*u**12;
          const [x,y,z]=point(t,thickness*b*taper);
          return [x+e*.803*thickness*taper,y,z-s*e*.803*thickness*run/d*taper,u,v];
        });
      }
    }
  }
  return (x,y,z,angle=0,scale=1,wood=0x4c302b,glaze=0x41747b)=>{
    for(const s of sides){
      const a=angle+(s===1?0:PI);
      pan(x,y,z,a,scale,wood,glaze);
      if(!end)continue;
      end(x,y,z,a+PI/2,scale,wood,glaze);
      for(const side of ['R','L']){
        put(name+side+'Spine',x,y,z,scale,scale,scale,0x334955,mat.steel,a);
        put(name+side+'Bead',x,y,z,scale,scale,scale,0xd0a260,mat.gilt,a);
      }
    }
    put('pole',x,y+(height+.018)*scale,z,.147*scale,(2*ridge+.135)*scale,
      .147*scale,0x234653,mat.china,angle,PI/2);
    put('rail',x,y+(height+.081)*scale,z,(2*ridge+.047)*scale,.025*scale,.061*scale,0xe3b16f,mat.gilt,angle);
  };
}
