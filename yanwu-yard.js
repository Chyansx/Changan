// The continuous paving runs under the timberwork and right out to
// the gate. Shallow stone keys line the octagon without raising a step.
function yanwuYard(work){
  const {box,put,sides,mat}=work;
  const {track:y}=yanwuPlan;
  const {sin,cos,PI}=Math;
  const ochre=0xb48b61,clay=0x9d6d50,ash=0x76665b,brown=0x473b37;
  const brass=0xb8834d,teal=0x32564e,stone=mat.stoneHall;
  box(0,y-.415,0,66.322,.83,118.043,0x897262,mat.pavement);
  const outline=yanwuRim();
  const course=(name,path,c,k)=>{
    yanwuCourse(work,name,outline,path);
    put(name,0,y,0,1,1,1,c,k);
  };
  course('ywDrain',[[.114,-.065],[.107,.012],[-.571,.012],[-.599,.002],[-.608,-.046]],
    brown,mat.steel);
  course('ywDrainTrim',[[-.516,-.011],[-.516,.02],[-.538,.028],[-.584,.028],
    [-.615,.014],[-.616,-.021]],brass,mat.gilt);
  course('ywCrownstone',[[-.645,-.038],[-.645,.014],[-.662,.024],[-1.147,.024],
    [-1.184,.011],[-1.184,-.038]],ochre,stone);
  course('ywDrainEdge',[[-1.203,-.018],[-1.207,.014],[-1.393,.014],[-1.396,-.021]],clay,stone);
  for(let i=0;i<8;i++){
    const [u,v]=outline[i],[a,b]=outline[(i+1)%8];
    const bearing=Math.atan2(v-b,a-u),span=Math.hypot(a-u,b-v);
    const {lay}=courtBay(work,.5*(u+a),.5*(v+b),bearing);
    const n=Math.ceil(span/.986);
    for(let j=0;j<=n;j++){
      const along=(j/n-.5)*(span+.691);
      lay('box',along,y+.015,.917,.023,.02,.573,brown,mat.curb);
      if(j===0||j===n)continue;
      for(let k=0;k<4;k++){
        lay('box',along+(k-1.5)*.136,y+.013,.271,.063,.029,.383,ash,stone);
      }
    }
    const offset=sin(bearing),left=cos(bearing);
    const x=u+1.106*(offset-.418*left),z=v+1.106*(left+.418*offset);
    // Each wedge rests on a mitre, and echoes the brass sockets on
    // the raised band without repeating the marks on the wood.
    const turn=bearing-PI*.125;
    put('plate',x,y+.026,z,.677,.087,.804,ash,stone,turn);
    put('plate',x,y+.063,z,.426,.04,.529,teal,mat.china,turn);
    put('plate',x,y+.073,z,.217,.037,.214,brass,mat.gilt,turn+.785);
  }
  // Broad joints in the south forecourt echo the chamfered platform.
  // Leave the full area level between the two stair feet.
  const centre=27.232;
  for(const [j,w]of [6.339,5.992,4.478].entries()){
    const points=Array.from({length:8},(_,k)=>{
      const a=PI*(k*.25+.125);
      return [w*Math.sin(a),w*Math.cos(a)+centre];
    });
    const h=j===1?.028:.014;
    const inset=j===1?.069:.192;
    const name='ywJoint'+j,c=j===1?brass:j?ash:brown;
    yanwuCourse(work,name,points,[[0,-.031],[0,h],[inset,h],[inset,-.031]]);
    put(name,0,y,0,1,1,1,c,j===1?mat.gilt:stone);
    if(j!==1)continue;
    for(const [x,z]of points){
      put('plate',x,y+.016,z,.667,.038,.665,brown,mat.curb,.785);
      put('plate',x,y+.031,z,.421,.027,.419,ochre,stone,.785);
      put('pin',x,y+.038,z,.187,.041,.187,brass,mat.gilt);
    }
  }
  // The straight gutters stop at the two stair feet. Stone blocks
  // separate the bronze covers to give the long pavement a scale.
  for(const [x,a,b] of [[-14.024,-29.354,-6.638],[-14.024,4.914,32.091],
    [13.933,-28.405,-18.761],[13.933,-10.761,34.205]]){
    box(x,y-.018,(a+b)*.5,.543,.043,b-a,brown,mat.steel);
    for(const s of sides)box(x+.273*s,y-.005,(a+b)*.5,.094,.057,b-a,ochre,stone);
    const n=Math.floor((b-a)/1.07);
    for(let i=0;i<n;i++){
      const z=a+(i+.5)*(b-a)/n;
      put('rail',x,y-.002,z,.426,.043,(b-a)/n-.056,ash,stone);
      if(i%4===0){
        put('plate',x,y+.017,z,.187,.021,.684,0x6a4830,mat.gilt);
        for(let j=-2;j<=2;j++)box(x,y+.026,z+j*.112,.135,.014,.028,brown,mat.steel);
      }
    }
  }
}
