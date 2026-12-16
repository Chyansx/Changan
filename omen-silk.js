// Stitched orbit and eclipse marks. The red, green and blue channels hold
// three separate stencils for metallic thread, the dyed border and ink.
function omenSilkMap(T){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=1536;
  const p=canvas.getContext('2d');
  p.fillStyle='#000';p.fillRect(0,0,384,1536);p.scale(2,2);
  p.translate(96,0);p.lineJoin='round';
  const gold='#f00',thread='#0f0',ink='#00f',tau=2*Math.PI;
  function stroke(d,c,w){
    p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(d));
  }
  function ring(x,y,r,w,c,a=0,b=tau){
    p.beginPath();p.strokeStyle=c;p.lineWidth=w;p.arc(x,y,r,a,b);p.stroke();
  }
  p.strokeStyle=thread;p.lineWidth=5;p.strokeRect(-89,9,178,749);
  p.strokeStyle=gold;p.lineWidth=1.53;p.strokeRect(-82,17,164,733);
  for(const s of [-1,1]){
    p.save();p.scale(s,1);
    stroke('M78 64H48V23 M63 23V47H78 M62 58V92L72 82V128 M40 28L27 56H0',thread,3.2);
    stroke('M24 746H75V708L64 719H48V685H76V675L62 657V640',thread,5);
    stroke('M52 722L30 707V653L15 642V603 M76 673L56 682V706H67',ink,1.82);
    stroke('M52 618V572L29 557V358L46 333V282L61 265V212H41 M66 402V522',gold,1.43);
    stroke('M8 256C29 248 29 223 43 219Q64 213 76 192 M69 152Q62 121 26 108',ink,2.1);
    stroke('M12 268V304L21 321V341L12 352V529L22 539V561',thread,2.65);
    p.restore();
  }
  p.save();p.translate(0,168);
  for(const [r,w,c] of [[58,2.6,ink],[53,1.5,gold],[38,4.5,thread],[27,2,ink]])ring(0,0,r,w,c);
  for(let i=0;i<12;i++){
    stroke('M0 32L0 49 M6 44L6 49',gold,1.8);
    if(i%2)stroke('M0 49L8 57L0 68L-8 57Z M0 18L4 27H-4Z',ink,2.6);
    if(i%3===1)stroke('M0 -8Q17 -20 13 -3Q6 2 6 -6Q7 -11 10 -7',thread,3.2);
    p.rotate(tau/12);
  }
  ring(0,0,7,4,gold);p.restore();
  stroke('M0 49V102 M0 226V291L7 305L0 318L-7 305L0 291 M0 566V627',ink,3.5);
  for(let j=0;j<7;j++){
    const z=340+j*31;
    ring(0,z,3+j%3,1.94,j%2?ink:gold);
    if(j<6)stroke('M0 '+(z+7)+'v17',ink,1.34);
  }
  for(let j=0;j<4;j++){
    const t=1.73*j;
    ring(0,684,21+5.5*j,3,gold,t,t+3.62);
    ring(0,684,15+5.5*j,2.1,ink,t+2.73,t+5.26);
  }
  stroke('M0 625L18 642L0 670L-18 642Z M-10 685L0 696L10 685L0 671Z',thread,3);
  const tex=new T.CanvasTexture(canvas);
  tex.anisotropy=4;
  return tex;
}

// A hanging length is constrained along its roller. The two long folds
// broaden towards a weighted lower hem. All the metalwork meets the hem.
function omenBanners(work){
  const {put,mat,patch,line,roundBeam,sides}=work;
  const {sin,cos,PI}=Math;
  const {steel,gilt}=mat;
  patch('omenBlind',6,9,(u,v)=>[u-.5,v,.03*sin(v*1.34*PI)+.018*cos(4.8*u-.23*v),u,v]);
  function cloth(u,v){
    const fall=1-v,t=u-.5;
    const fold=.032*sin(t*21+.67*fall)+.019*sin(t*39-1.567*fall)+.022*cos(t*13+fall);
    const belly=sin(PI*fall);
    return [t+.016*belly,v+.00365*belly*sin(14*t+3*v),
      (.124+.842*belly)*fold+.059*belly+.017*fall*sin(8*u),u,v];
  }
  patch('omenVeil',32,16,cloth);
  return function banner(x,y,z,a,w,h,formal=false){
    const at=(u,v,d=0)=>[x+u*cos(a)+d*sin(a),y+v,z-u*sin(a)+d*cos(a)];
    put('omenVeil',x,y,z,w,h,w,formal?0xddd4c5:0xc4c1b7,mat.veil,a);
    for(const top of [0,1]){
      const h0=h*top,r=w*(top?.039:.024);
      roundBeam(at(-w*.571,h0),at(w*.571,h0),r,0x503737,steel,'pole');
      for(const s of sides)put('bead',...at(s*.568*w,h0),r*3,r*3,r*3,0xcd934f,gilt,a);
    }
    if(!formal)return;
    const dark=0x523633;
    for(const s of sides){
      const side=(u,v)=>at(s*w*u,w*v);
      roundBeam(side(.452,.701),side(.452,-.096),.019,dark,steel);
      line(t=>side(.46-.418*t,-.071-.193*t-.032*sin(PI*t)),12,.017,dark,steel);
      line(t=>side(.314*(1-t),-.194-.027*t+.093*sin(PI*t*.8)),10,.012,0xdfaa66,gilt);
      put('shield',...side(.452,.548),.061,.113,.058,0x935935,gilt,a);
    }
    put('pin',...at(0,.034*w),.032,.613*w,.032,dark,steel,a);
    put('bead',...at(0,-.227*w),.092,.103,.092,0xeeb966,gilt,a);
    put('shield',...at(0,-.333*w),.13,.182,.108,dark,steel,a);
    put('cap',...at(0,-.491*w),.014,.192*w,.04,0xca9355,gilt,a);
  };
}
