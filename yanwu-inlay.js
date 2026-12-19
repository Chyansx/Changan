// One sheet for the western stone dais and the two small loom and hide
// patterns in the flying pavilion. The colour is decoded before lighting.
function yanwuInlay(T){
  const sheet=document.createElement('canvas');
  sheet.width=1536;sheet.height=1024;
  const p=sheet.getContext('2d'),tau=2*Math.PI;
  const sandstone='#dab48c',pale='#f6d6a8',umber='#51301e',ink='#39221b';
  const blue='#224640',leaves='#638a76',gold='#dda34e',brass='#986131';
  const tile='#ab522e',sienna='#782d25';
  p.save();
  p.translate(512,512);
  p.lineCap='round';p.lineJoin='round';
  p.fillStyle=sandstone;p.fillRect(-512,-512,1024,1024);
  function circle(x,y,r,c,width){
    p.beginPath();p.arc(x,y,r,0,tau);
    if(width){p.strokeStyle=c;p.lineWidth=width;p.stroke()}
    else{p.fillStyle=c;p.fill()}
  }
  function path(data,c,width){
    const s=new Path2D(data);
    if(width){p.strokeStyle=c;p.lineWidth=width;p.stroke(s)}
    else{p.fillStyle=c;p.fill(s)}
  }
  function radial(n,draw,shift=0){
    for(let i=0;i<n;i++){
      p.save();p.rotate(i*tau/n+shift);draw(i);p.restore();
    }
  }
  function pair(draw){
    draw();p.save();p.scale(-1,1);draw();p.restore();
  }
  // The cut blocks are assembled in alternating radial courses.
  radial(16,i=>{
    p.beginPath();p.arc(0,0,490,-tau/4,-tau/4+tau/16);
    p.arc(0,0,177,-tau/4+tau/16,-tau/4,true);p.closePath();
    p.fillStyle=['#e3bf94','#d8af84','#dcb68a','#e4c095','#d5ad84'][i%5];
    p.fill();
    path('M0 -490V-176','#866142',1.8);
    path('M2 -489V-181',pale,.94);
  },tau/32);
  for(const [r,c,w] of [[504,brass,9],[481,umber,2],[470,pale,6],[460,brass,2],
    [393,pale,6],[201,umber,8],[193,ink,6],[187,gold,5],[175,sienna,2]]){
    circle(0,0,r,c,w);
  }
  radial(48,i=>{
    path('M0 -490V-461',umber,1.3);
    if(i%3===0)path('M0 -459V-401',brass,1.2);
    circle(0,-470,2.7,i%2?umber:brass);
  });
  const petal='M0 -202C-31 -207 -82 -194 -111 -241C-150 -304 -80 -359 -32 -372Q-8 -378 0 -399Q8 -378 32 -372C80 -359 150 -304 111 -241C82 -194 31 -207 0 -202Z';
  radial(8,i=>{
    path(petal,umber,24);path(petal,pale,15);path(petal,brass,6);path(petal,i%2?tile:'#bc6537');
    pair(()=>{
      path('M0 -377Q-13 -355 -55 -349C-108 -329 -128 -255 -71 -236Q-36 -226 0 -225',sienna,9);
      path('M0 -377Q-12 -352 -56 -346C-104 -325 -121 -264 -73 -242Q-43 -229 0 -230',gold,5);
      const curl='M0 -348C-6 -329 -64 -350 -75 -304C-87 -255 -26 -246 -19 -276C-11 -306 -58 -314 -55 -291Q-51 -277 -42 -289Q-42 -278 -50 -277C-74 -276 -68 -315 -38 -316Q-6 -311 0 -331Z';
      path(curl,ink,6);path(curl,blue);path(curl,pale,2.6);
      path('M0 -325Q-14 -304 -5 -275Q-3 -252 -19 -238Q-3 -240 0 -247',pale,4);
      circle(-44,-286,4.4,gold);
    });
    circle(0,-364,6,umber);circle(0,-364,3.8,pale);
  });
  radial(8,()=>{
    const bud='M0 -406C-18 -378 -55 -383 -48 -352Q-39 -314 0 -290Q39 -314 48 -352C55 -383 18 -378 0 -406Z';
    path(bud,umber,8);path(bud,pale);
    pair(()=>{
      path('M0 -391Q-9 -373 -30 -366C-51 -340 -14 -324 0 -309Q-14 -339 0 -350Z',blue);
      path('M0 -363Q-31 -351 -20 -340',leaves,6);
      path('M-34 -380C-77 -370 -80 -391 -58 -406Q-33 -419 -31 -396Q-39 -384 -50 -395',umber,5.3);
      circle(-88,-370,5,blue);
    });
    path('M0 -319L-12 -344L0 -362L12 -344Z',gold);
    circle(0,-413,5,brass);
  },tau/16);
  radial(16,i=>{
    path('M0 -169L-2 -99L10 -82L0 -65L-10 -82L-2 -100',brass,2);
    path('M0 -172Q-7 -164 -15 -157Q0 -146 15 -157Z',i%2?gold:brass);
    circle(0,-157,3.5,ink);
  });
  for(const [r,c,w] of [[93,brass,3],[81,ink,4],[73,brass,11],[62,blue,7],
    [56,gold,7],[49,umber,3],[45,sienna,7]])circle(0,0,r,c,w);
  radial(32,()=>circle(0,-73,2.73,pale));
  radial(8,()=>path('M0 -42Q-21 -23 0 -6Q21 -23 0 -42',umber));
  circle(0,0,9,gold);circle(0,0,5,brass);
  p.restore();

  // A pulled skin with a dark rim. The two rows of pierced holes sit
  // under the tack heads, outside the raised eight-lobed leather piece.
  p.save();p.translate(1280,256);
  p.fillStyle='#774322';p.fillRect(-256,-256,512,512);
  p.lineCap='round';p.lineJoin='round';
  const hide=p.createRadialGradient(-13,-9,4,0,0,246);
  hide.addColorStop(0,'#dfa865');hide.addColorStop(.38,'#b17c42');
  hide.addColorStop(.64,'#ca9450');hide.addColorStop(.86,'#ab7136');
  hide.addColorStop(1,'#774520');
  circle(0,0,250,hide);
  for(const [r,c,w]of [[239,ink,7],[233,gold,2.4],[222,umber,4.7],[218,pale,1.3],
    [205,brass,2],[87,ink,3.8],[83,'#edc477',2.4],[78,umber,1.6],[62,gold,3.1]]){
    circle(0,0,r,c,w);
  }
  radial(32,()=>{
    path('M-3 -240Q0 -230 3 -240',ink,2.9);
    path('M-1 -239L0 -223L2 -239','#e0af72',1.6);
    path('M-16 -227L-4 -226M4 -226L15 -227','#62351f',1.7);
    circle(0,-213,2.8,umber);
  });
  radial(8,()=>{
    const scroll='M0 -83C-32 -86 -70 -110 -61 -155C-55 -183 -26 -201 0 -211C29 -199 54 -181 61 -155C68 -111 32 -86 0 -83Z';
    path(scroll,'#763c20',8);path(scroll,'#e1aa60',3.3);
    pair(()=>{
      path('M-3 -195C-39 -173 -43 -133 -18 -116Q-8 -111 -2 -92C-6 -121 -36 -130 -21 -160Q-15 -171 -3 -181Z','#8a4926');
      path('M-3 -188Q-37 -156 -18 -128Q-4 -115 -2 -99','#e9ba73',2.1);
      path('M-41 -177C-59 -159 -58 -132 -40 -123C-27 -116 -18 -132 -28 -141Q-35 -144 -37 -136','#532713',3.1);
      path('M-49 -166Q-59 -139 -42 -129','#e9b86a',2);
    });
    path('M0 -175Q-24 -146 0 -130Q24 -146 0 -175','#95542c');
    path('M0 -168Q-10 -149 0 -142Q10 -149 0 -168',pale);
    circle(0,-123,3.3,gold);
    path('M0 -62Q-19 -48 -16 -22Q-6 -19 0 -9Q6 -19 16 -22Q19 -48 0 -62',umber,3.7);
    path('M0 -52Q-16 -38 -3 -26Q-1 -39 0 -52',pale);
  });
  radial(8,()=>{
    path('M0 -83Q-6 -99 -20 -99Q-6 -102 0 -118Q6 -102 20 -99Q6 -99 0 -83',umber);
    path('M0 -117Q-7 -138 0 -169Q7 -138 0 -117','#e6ac58');
    circle(0,-102,3.8,'#e6b874');
  },tau/16);
  circle(0,0,13,umber);circle(0,0,9,gold);circle(0,0,4,brass);
  p.restore();

  // Undo the aspect ratio of the suspended silk before drawing the
  // circular weave. This stamp follows the folds and the turned hem.
  p.save();p.translate(1280,768);p.scale(1,.883/.322);
  p.beginPath();p.rect(-256,-94,512,188);p.clip();
  p.fillStyle='#ac6924';p.fillRect(-256,-94,512,188);
  const flax='#eac27a',thread='#f8dfa2',clay='#824319';
  p.lineCap='round';p.lineJoin='round';
  for(const y of [-81,81]){
    path('M-256 '+y+'h512',clay,5);
    path('M-256 '+y+'h512',flax,1.5);
    for(let i=-16;i<16;i++){
      p.save();p.translate(i*16+8,y>0?75:-75);
      path('M-7 0L0 -3L7 0L0 3Z','#da9a46',.98);
      p.restore();
    }
  }
  for(const x of [-185,-118,118,185]){
    for(const y of [-34,34]){
      p.save();p.translate(x,y);
      radial(4,()=>path('M0 -26C-3 -17 -20 -20 -9 -7Q-2 -2 0 -6Q2 -2 9 -7C20 -20 3 -17 0 -26','#bf7c2d',1.3));
      circle(0,0,3.8,'#d39239');
      p.restore();
    }
  }
  circle(0,0,60,clay,4);circle(0,0,59,flax,2.1);circle(0,0,54,thread,1.6);
  radial(8,()=>{
    path('M0 -51C-6 -44 -18 -43 -13 -32Q-9 -24 0 -21Q9 -24 13 -32C18 -43 6 -44 0 -51',flax);
    path('M0 -46Q-12 -37 0 -28Q12 -37 0 -46',clay,1.6);
    path('M0 -43Q-6 -36 0 -33Q6 -36 0 -43',thread);
    path('M0 -20Q-11 -14 0 -5Q11 -14 0 -20',thread);
    circle(0,-55.5,1.43,flax);
  });
  radial(8,()=>path('M0 -51L-3 -42L0 -29L3 -42Z',thread),tau/16);
  circle(0,0,5,flax);circle(0,0,2.4,clay);
  p.restore();
  const texture=new T.CanvasTexture(sheet);
  texture.anisotropy=4;
  return texture;
}
