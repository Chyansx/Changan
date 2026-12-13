// One painted sheet for the cut edges of tree crowns and the underglaze
// brushwork. All motifs are drawn in the scene, with no network images.
function westPatterns(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const g=sheet.getContext('2d');
  const {PI,sin,cos,sqrt}=Math;
  let seed=31592;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function ellipse(x,y,w,h,a,paint){
    g.fillStyle=paint;
    g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fill();
  }
  g.lineJoin=g.lineCap='round';
  for(let row=0;row<2;row++){
    g.save();g.translate(256+row*512,0);
    for(let j=0;j<47;j++){
      const a=j*2.39996,d=sqrt((j+.3)/47);
      const x=196*cos(a)*d,y=267+sin(a)*d*181;
      g.strokeStyle='#665343';g.lineWidth=1+rand()*2.67;
      g.beginPath();g.moveTo(0,474);g.quadraticCurveTo(x*.83,374+rand()*43,x,y);g.stroke();
      const light=rand()*.497+.24+.34*(1-y/512);
      for(let k=0;k<62;k++){
        const b=k*.718+rand(),r=sqrt(rand())*(31+19*rand());
        const pitch=b+sin(a)*.48;
        const X=x+r*cos(b),Y=y+r*sin(b)*.84;
        const tint=Math.min(255,Math.round(255*(light+.25*rand()-.14*sin(b))));
        const width=5.222+6.42*rand();
        ellipse(X,Y,width,width*(row?.554:.354),pitch,'rgb('+tint+','+tint+','+tint+')');
      }
    }
    g.restore();
  }
  // Leaves, open blossoms and curling stems. A narrow double line is
  // interrupted on the unglazed foot. The second band is a river landscape.
  function brush(path,w,c='white'){
    g.beginPath();path();g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  for(let j=0;j<2;j++){
    g.save();g.translate(0,512+256*j);
    g.beginPath();g.rect(0,4,1024,247);g.clip();
    for(const y of [13,19,231,241]){
      brush(()=>{g.moveTo(0,y);g.lineTo(1024,y)},y%2?.93:2.29);
    }
    if(j===0){
      const Y=u=>124+47*sin(u*PI/128);
      for(let x=-64;x<1100;x+=128){
        const side=sin(x*PI/128)>0?-1:1;
        brush(()=>{
          g.moveTo(x,Y(x));
          for(let i=1;i<=128;i+=2)g.lineTo(x+i,Y(x+i));
        },3);
        const ox=x+64,oy=119-side*33;
        brush(()=>{
          g.moveTo(x+12,Y(x+12));g.quadraticCurveTo(x+19,oy-72*side,ox,oy);
        },1.8);
        for(let k=0;k<9;k++){
          const a=k*PI*2/9+.151,da=18+rand()*6;
          ellipse(ox+da*cos(a),oy+da*sin(a),18,8.93,a,'rgba(255,255,255,.86)');
          g.globalCompositeOperation='destination-out';
          ellipse(ox+da*cos(a),oy+da*sin(a),11.322,4.61,a,'white');
          g.globalCompositeOperation='source-over';
        }
        ellipse(ox,oy,9.56,9.56,0,'white');
        for(let k=0;k<4;k++){
          const a=(k-1.55)*.48;
          ellipse(x+11+27*sin(a),oy-side*51+24*cos(a)*side,17.17,4.612,
            a-.921,'rgba(255,255,255,.76)');
        }
      }
    }else{
      for(let k=0;k<4;k++){
        const h=93+26*k;
        const crest=x=>h+(26-3*k)*sin(x*PI/128+k)+18*cos(x*PI/64+3.7*k)+4*sin(x*.245)+3*rand();
        brush(()=>{
          g.moveTo(0,crest(0));
          for(let x=0;x<=1024;x+=2)g.lineTo(x,crest(x));
        },1.763+k*.843,'rgba(255,255,255,'+(.316+.181*k)+')');
        for(let i=0;i<277;i++){
          const x=rand()*1024,y=crest(x);
          brush(()=>{g.moveTo(x,y);g.lineTo(x-6,y+rand()*31)},.982,'#ffffff96');
        }
      }
      ellipse(721,64,25,25,0,'white');
      for(let j=0;j<69;j++)ellipse(rand()*1024,191+rand()*31,2+rand()*24,1.38,0,'#ffffff93');
    }
    g.restore();
  }
  const texture=new T.CanvasTexture(sheet);
  texture.anisotropy=2;
  return texture;
}
