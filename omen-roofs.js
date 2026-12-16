// Small glazed canopies inside the bureau. Each pantile runs in a straight
// course from the ridge or hip. The bronze flashing follows the edge of the
// pan and draws out into a narrower point beyond the last course.
function omenRoof(work,name,width,depth,height,lift,hip,pitch=.113,gable){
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
    return [x,gable?gable(t):height*(1-t)**1.84+rise,z];
  }
  function course(end,number){
    const tag=name+(end?'Hip':'Pan'),size=end?d:w;
    const row=(u,f)=>{
      const a=u*2-1;
      const start=end?abs(a):run?max(0,1-(1-abs(a))*w/run):0;
      const t=start+(1-start)*f;
      return [...at(a,t,end),u*number,t*courses];
    };
    function tileRise(s){
      const cover=cos(2*PI*s);
      return offset*(.26+.18*cover+.58*max(0,cover)**.762);
    }
    const divisions=gable?16:10;
    patch(tag,number*8,divisions,(u,f)=>{
      const [x,y,z,s,t]=row(u,f);
      return [x,y+tileRise(s),z,s,t];
    });
    patch(tag+'Wood',number,gable?divisions:8,(u,f)=>{
      const [x,y,z,s,t]=row(u,f);
      return [x,y-thickness,z,s,t];
    });
    // Close the end of every course back to the timber soffit. The
    // projecting discs now sit on the rolled ends, even at a grazing angle.
    patch(tag+'Stop',number*8,1,(u,v)=>{
      const [x,y,z,s]=row(u,1);
      return [x,y+(v?tileRise(s):-thickness),z,s,v];
    });
    if(gable){
      // Close both cut ends of the cross roof on the exact samples of
      // the tile and soffit. Its tapered verge exposes the last few pans.
      for(const s of sides)patch(tag+'Return'+s,divisions,1,(t,h)=>{
        const [x,y,z]=at(s,t,false);
        return [x,y+(h?tileRise(0):-thickness),z,t,h];
      });
    }
    // A stepped moulding closes the underside. The outer arris is a narrow
    // solid strip of brass, with a little dark wood left showing beneath.
    function edge(label,section){
      patch(tag+label,size<.6?22:end?34:50,section.length-1,(u,v)=>{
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
      for(const [key,c,m] of [['',glaze,mat.tile],['Stop',0x304351,mat.china],['Wood',wood,mat.lacquer],
        ['Soffit',0x472821,mat.lacquer],['Gold',0xeabe77,mat.gilt]]){
        put(tag+key,x,y,z,scale,scale,scale,c,m,angle);
      }
      const spacing=2*size/number;
      if(gable)for(const s of sides)put(tag+'Return'+s,x,y,z,scale,scale,scale,wood,mat.lacquer,angle);
      const endX=end?w:d;
      for(let j=1;j<number;j++){
        const u=2*j/number-1,[a,b]=at(u,1,end);
        const p=(a*dz+endX*dx)*scale,q=(endX*dz-a*dx)*scale;
        put('pole',x+p,y+(b+.084*offset)*scale,z+q,.587*spacing*scale,
          .063*scale,.592*spacing*scale,glaze,mat.china,angle,0,PI/2);
        if(j%2)put('pin',x+p+.031*scale*dx,y+(b+.084*offset)*scale,z+q+.031*scale*dz,
          .247*spacing*scale,.009*scale,.247*spacing*scale,0xc59754,mat.gilt,angle,0,PI/2);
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
        return [s*(x+f*run),y+.017+lift*(1.54*f-.63*f*f)+off,z+f*d];
      };
      const shape=name+(s===1?'R':'L');
      for(const [suffix,section] of [
        ['Spine',[[-1,-1.29],[-1,.26],[-.81,.743],[-.62,.967],[.62,.967],[.81,.743],[1,.26],[1,-1.29],[-1,-1.29]]],
        ['Bead',[[-.635,.885],[-.589,1.067],[0,1.126],[.589,1.067],[.635,.885]]]
      ]){
        patch(shape+suffix,29,section.length-1,(u,v)=>{
          const [e,b]=section[round(v*(section.length-1))],t=1.243*u;
          const taper=1-.989*u**8;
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
    put('pole',x,y+(height+.018)*scale,z,.147*scale,(2*ridge+(gable?.034:.135))*scale,
      .147*scale,0x234653,mat.china,angle,PI/2);
    put('rail',x,y+(height+.081)*scale,z,(2*ridge+.047)*scale,.025*scale,.061*scale,0xe3b16f,mat.gilt,angle);
  };
}
