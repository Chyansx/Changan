// Monochrome pages and the bronze plan are drawn from type and geometry.
// All four atlas textures belong to this scene and are disposed on exit.
function archivePrinting(T){
  const {sin,cos,PI}=Math,tau=2*PI;
  function page(w,h=w){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d',{alpha:false});
    const map=new T.CanvasTexture(canvas);
    map.anisotropy=4;
    return [g,map];
  }
  const [script,letters]=page(1536);
  script.textAlign='center';
  script.font='bold 76px KaiTi, STKaiti, serif';
  script.fillStyle='#fff';
  archiveLetters.forEach((letter,i)=>script.fillText(letter,(i%16+.5)*96,(Math.floor(i/16)+.761)*96));
  const [plaques,names]=page(512,1024);
  plaques.textAlign='center';
  plaques.fillStyle='#fff';
  for(const [i,[name]] of archivePlanPoints().entries()){
    plaques.font='92px KaiTi, STKaiti, serif';
    for(let j=0;j<name.length;j++){
      plaques.fillText(name[j],512*(j+.5)/name.length,i*128+98);
    }
  }
  const [floor,goldwork]=page(1536);
  floor.translate(768,768);floor.lineJoin='round';floor.lineCap='round';
  function arc(r,start=0,end=tau,width=1.6,color='#eec667'){
    floor.strokeStyle=color;floor.lineWidth=width;
    floor.beginPath();floor.arc(0,0,r,start,end);floor.stroke();
  }
  for(const r of [202,211,328,342,452,472,614,621,688,697,736]){
    arc(r,0,tau,r===621?7:2.57);
  }
  for(let i=0;i<64;i++){
    floor.save();floor.rotate(i*tau/64);
    // A loop of paired leaves, with a lozenge in every
    // eighth knot. This band wraps the actual floor, not a screen overlay.
    for(const s of [-1,1]){
      floor.save();floor.scale(s,1);floor.translate(0,626);
      floor.strokeStyle='#f3c775';floor.lineWidth=3.18;
      floor.beginPath();floor.moveTo(0,2);
      floor.bezierCurveTo(21,14,24,36,33,58);floor.bezierCurveTo(12,44,18,23,0,2);floor.stroke();
      floor.beginPath();floor.moveTo(0,54);floor.bezierCurveTo(8,39,7,15,26,10);floor.stroke();
      floor.beginPath();floor.arc(25,18,7,-1.78,3.41);floor.stroke();
      floor.restore();
    }
    if(i%8===0){
      floor.fillStyle='#ffe9b9';floor.beginPath();floor.moveTo(0,589);floor.lineTo(8,605);
      floor.lineTo(0,622);floor.lineTo(-8,605);floor.closePath();floor.fill();
    }
    floor.restore();
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    floor.save();floor.rotate(a);
    for(const [r,w,k] of [[270,95,.617],[396,87,.454],[537,31,.517]]){
      arc(r,.027,.744,w,'#405584');arc(r,.121,k,2,'#9f764c');
      arc(r-w*.5,.029,.738,2,'#997456');arc(r+w*.5,.017,.761,3.4,'#d1a575');
      for(let j=0;j<17;j++)arc(r+w*.3,.027+j*.041,.054+j*.041,2.1,'#baa066');
    }
    floor.beginPath();floor.moveTo(-17,181);floor.lineTo(0,48);floor.lineTo(17,181);floor.lineTo(0,162);
    floor.closePath();floor.strokeStyle='#c58a4b';floor.lineWidth=3.6;floor.stroke();
    floor.restore();
  }
  arc(52,0,tau,3.7);arc(45,0,tau,2.1);
  // Layered ink cliffs dissolve into the cool glass at the torn edges of
  // the painting. A bridge and tower give the miniature its sense of scale.
  const [ink,landscape]=page(768,1024);
  const sky=ink.createLinearGradient(0,0,0,1024);
  sky.addColorStop(0,'#c85840');sky.addColorStop(.433,'#fed5a1');
  sky.addColorStop(.838,'#b1d6cc');sky.addColorStop(1,'#32b8cf');
  ink.fillStyle=sky;ink.fillRect(0,0,768,1024);
  ink.fillStyle='#ffeab4';ink.beginPath();ink.arc(481,241,83,0,tau);ink.fill();
  let seed=6673;
  const brush=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<7;j++){
    const contour=[];
    ink.beginPath();
    for(let i=0;i<=768;i++){
      const t=i*.011+j*2.28;
      const h=291+103*j-(119+41*sin(t*5.361))*cos(t)-17*sin(6*t)-32*cos(.5*t)+7*cos(18*t)+3*sin(t*97.1);
      contour.push(h);ink.lineTo(i,h);
    }
    ink.lineTo(768,1024);ink.lineTo(0,1024);ink.closePath();
    ink.fillStyle=['#e3946f','#c57556','#956363','#884e45','#8a5843','#48455a','#26334a'][j];
    ink.fill();
    ink.strokeStyle='#fed194';ink.lineWidth=1.73;ink.stroke();
    for(let k=0;k<552;k++){
      const x=Math.floor(brush()*768),h=contour[x],l=brush()**2*177;
      ink.beginPath();ink.moveTo(x,h+4);
      ink.quadraticCurveTo(x-l*.11,h+l*.51,x-l*.114,h+l);
      ink.strokeStyle=k%5?'#56323624':'#ffe3b87f';ink.lineWidth=1.36*brush()+.31;
      ink.stroke();
    }
    const mist=ink.createLinearGradient(0,223+j*103,0,457+j*103);
    mist.addColorStop(0,'#ffedc100');mist.addColorStop(1,'#bfe3e2b9');
    ink.fillStyle=mist;ink.fillRect(0,0,768,1024);
  }
  for(let j=0;j<5;j++){
    const w=102-j*12,y=647-j*51,x=298;
    ink.fillStyle='#281f32';ink.fillRect(x-w*.53,y,w*1.064,51);
    ink.fillStyle='#f5ac47';
    for(let k=-2;k<=2;k++)ink.fillRect(x+w*.174*k-3,y+15,6,23);
    ink.fillStyle='#382532';ink.beginPath();ink.moveTo(x,y-29);
    ink.quadraticCurveTo(x+w*.781,y+14,x+w,y-17);
    ink.lineTo(x+w*.762,y+8);ink.lineTo(x-w*.762,y+8);ink.lineTo(x-w,y-17);
    ink.quadraticCurveTo(x-w*.781,y+14,x,y-29);ink.fill();
  }
  ink.fillRect(295,356,6,59);
  const path=(stroke,w,fn)=>{
    ink.strokeStyle=stroke;ink.lineWidth=w;ink.beginPath();fn();ink.stroke();
  };
  for(let j=0;j<4;j++){
    const x=319+j*104;
    path('#392536',7,()=>{
      ink.moveTo(x,768);ink.bezierCurveTo(x+8,672,x+93,671,x+104,768);
    });
    for(let k=0;k<7;k++)ink.fillRect(x+k*15,650,4.1,26);
  }
  ink.fillRect(296,671,445,16);ink.fillRect(311,655,423,4);
  ink.fillStyle='#353248';
  ink.beginPath();ink.moveTo(0,719);
  for(let i=0;i<=768;i++)ink.lineTo(i,814-156*sin(i*.0089)-39*cos(.017*i)-brush()*21);
  ink.lineTo(768,1024);ink.lineTo(0,1024);ink.fill();
  for(let j=0;j<26;j++){
    const x=19+brush()*284,y=741-49*sin(x*.019)+48*brush(),r=brush()*38+12;
    path('#2c243b',r*.073,()=>{ink.moveTo(x,y);ink.lineTo(x-r*.11,y-r*2.14)});
    for(let k=0;k<5;k++){
      ink.beginPath();ink.ellipse(x-r*.078,y-r*(1.179+k*.232),r*(.617-k*.089),r*.218,k*.097,0,tau);
      ink.fill();
    }
  }
  ink.fillStyle='#a73325';ink.fillRect(611,220,56,103);
  ink.textAlign='center';ink.font='41px KaiTi,serif';ink.fillStyle='#ffe3b7';
  ink.fillText('長',639,263);ink.fillText('安',639,308);
  for(let i=0;i<7;i++){
    const x=419+i*29,y=358+15*cos(i);
    ink.beginPath();ink.moveTo(x-12,y-7);ink.lineTo(x,y);ink.lineTo(x+9,y-6);
    ink.strokeStyle='#463743';ink.lineWidth=3;ink.stroke();
  }
  return {letters,names,goldwork,landscape};
}
