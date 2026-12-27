// A locally drawn stencil atlas. Red is a gilt stroke, green a mineral
// pigment and blue an incision or wash. The long first column is a bank
// of narrow, individually inscribed slats, not a transcription of a law.
function councilInlay(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1536;
  const p=sheet.getContext('2d');
  p.fillStyle='#000';p.fillRect(0,0,1536,1536);
  p.lineJoin='round';p.lineCap='round';
  const gold='#f00',red='#940000',stone='#0e0',cut='#00f',sea='#005400',tau=2*Math.PI;
  let state=1957;
  const random=()=>{state=state*16807%2147483647;return state/2147483647};
  function transform(x,y,w,h,a,paint){
    p.save();p.translate(x,y);p.rotate(a);p.scale(w,h);paint();p.restore();
  }
  function cell(x,y,paint){
    p.save();p.translate(512*x,512*(2-y));
    p.beginPath();p.rect(1,1,510,510);p.clip();
    paint();p.restore();
  }
  function stroke(d,color,w){
    p.strokeStyle=color;p.lineWidth=w;p.stroke(new Path2D(d));
  }
  function band(x,y,r,w,c,start=0,end=tau){
    p.beginPath();p.arc(x,y,r,start,end);p.strokeStyle=c;p.lineWidth=w;p.stroke();
  }
  function seal(x,y,w,c){
    transform(x,y,w,w,0,()=>{
      stroke('M-14 -14H14V14H-14ZM1 -11V11M-9 -9H-4V0H-10V9H-5 M5 -8V5H10V-9 M6 10H11',c,2.51);
    });
  }
  const heads=['M-10 -7Q2 -6 8 -11 M-1 -12L0 -4','M-11 -3L-9 -11H8L10 -3 M0 -8L2 -3',
    'M-5 -12L-9 -6 M5 -11L10 -5 M-3 -6H4','M-10 -9L10 -10 M-6 -6H7 M0 -12L-1 -3',
    'M-9 -4Q-1 -4 0 -13Q4 -7 12 -6','M-10 -11Q-5 -10 -8 -5 M-2 -12Q0 -7 -1 -5 M5 -11L3 -5H11'];
  const tails=['M-10 1H10 M-6 4Q-5 9 -11 12 M0 -2V9Q1 12 10 10L9 5',
    'M-9 -1L-8 11 M-7 0H9L8 11 M-7 5L8 4 M-7 10H8',
    'M-10 2L10 1 M-3 -3Q-5 5 -11 10 M1 -2L0 12 M4 5L9 9',
    'M-10 1Q-4 0 2 -2 M-6 1L-8 10L-2 5 M3 -1L9 0Q10 7 3 12L0 8',
    'M-10 0H9M-1 -2V10L-5 7 M-5 3L-11 8 M4 3L10 6',
    'M-9 0Q-4 5 -10 12 M-7 0L6 0 L2 4 L9 4 Q6 11 -1 11L-4 7'];
  function mark(c,thickness){
    const line=thickness*(.78+.43*random());
    stroke(heads[Math.floor(random()*heads.length)],c,line);
    stroke(tails[Math.floor(random()*tails.length)],c,line*.914);
  }
  for(let j=0;j<12;j++){
    const x=(j+.5)*512/12;
    let y=54+45*random();
    while(y<1448){
      const sequence=Math.floor(2+random()*12);
      for(let i=0;i<sequence&&y<1448;i++){
        p.globalAlpha=.66+.34*random();
        transform(x+3*random()-1.5,y,.882+.264*random(),.921+random()*.26,
          -.065*random(),()=>mark(gold,3.07));
        y+=34.18+5*random();
      }
      y+=18+random()*52;
    }
    p.globalAlpha=1;
    seal(x,1492,.751,stone);
  }
  cell(1,2,()=>{
    // Short columns of ink, an old red seal and a short margin rule.
    for(let i=0;i<10;i++){
      const h=3+Math.floor(random()*4);
      const u=441-i*39.617;
      for(let j=0;j<h;j++){
        p.globalAlpha=.661+.339*random();
        transform(u+random(),93+61*j,.967,1.612,0,()=>mark(cut,2.682));
      }
    }
    p.globalAlpha=1;seal(75,438,1.623,gold);
    stroke('M41 46H476V468H151 M42 47V389 M147 459H467V56H52',red,1.75);
  });
  const cloud=(x,y,w,k,c)=>{
    transform(x,y,w,k,0,()=>{
      stroke('M-97 4H-49C-63 -5 -49 -18 -39 -15C-31 -40 6 -38 8 -20C28 -30 44 -8 37 4H91 M-72 12H74 M-30 19H21',c,2.22);
      stroke('M-42 3Q-31 3 -24 -8C-13 -24 14 -11 6 -3Q.5 2 -3 -4 M-21 4H26',c,1.712);
    });
  };
  function spire(x,y,s,t){
    transform(x,y,s,s,0,()=>{
      stroke('M-46 0H41 M-38 -6H35 M-29 -10V-36 M27 -11V-36',stone,4);
      for(let j=0;j<t;j++){
        transform(0,-35-j*29,1-j*.094,1,0,()=>{
          stroke('M-49 -8Q-32 -1 -11 -21H11Q30 -3 49 -8L42 0H-43Z M-25 -7H24 M-18 -6V-15 M19 -6V-15',cut,3.6);
          stroke('M-48 -9Q-32 -3 -11 -23H12Q31 -4 49 -9 M-36 3H38',gold,2.1);
          for(let k=-2;k<=2;k++)stroke('M'+k*9+' 2V16',stone,2.35);
        });
      }
      stroke('M0 '+(-19-29*t)+'v-42',gold,3.513);
      band(0,-46-29*t,4,2.917,stone);
    });
  }
  cell(1,1,()=>{
    for(let i=0;i<4;i++){
      p.beginPath();p.moveTo(0,512);
      const theme=[sea,'#00712e','#008a47','#005458'][i];
      for(let j=0;j<=128;j++){
        const x=4*j;
        const ridge=228+i*51+Math.cos(.041*x+4.113*i)*25+17*Math.sin(x*.086)+
          62*Math.cos(x*.019+.43*i)+10*random();
        p.lineTo(x,ridge);
      }
      p.lineTo(512,512);p.closePath();p.fillStyle=theme;p.fill();
      p.lineWidth=1.87;p.strokeStyle=red;p.stroke();
    }
    band(148,116,64,5,red);band(148,116,54,2.51,gold);
    spire(351,278,1.24,4);spire(74,315,.64,3);
    cloud(214,172,.991,.731,gold);cloud(436,93,.687,.842,sea);
    cloud(53,243,.893,.783,cut);cloud(333,373,1.226,.729,gold);
    for(let i=0;i<35;i++){
      const x=25+440*random(),y=337+126*random(),r=41*random();
      stroke('M'+x+' '+y+'q'+r+' -2 '+2*r+' 0',red,1.33+random());
    }
  });
  cell(1,0,()=>{
    // Layered fan-shaped motifs below the fine silk.
    for(let j=0;j<7;j++)for(let i=-1;i<7;i++){
      const x=43+85*i+42*(j%2),y=1+85*j;
      for(let k=0;k<3;k++)band(x,y,24+8*k,2.147,k?sea:red,Math.PI,tau);
      stroke('M'+x+' '+y+'l-7 -10 7 -9 7 9Z',gold,1.485);
    }
    stroke('M3 469H507M4 480H507 M4 488H508 M5 21H507',gold,3.6);
  });
  cell(2,2,()=>{
    // A mineral wash with three large cloud heads winding around a
    // sun medallion. Rubbed paint and worn edges are shaded separately.
    p.fillStyle='#00013b';p.fillRect(39,18,434,479);
    stroke('M22 15H490V497H22Z M35 27H477V485H35Z',red,5.61);
    stroke('M58 470V43H454V470Z M64 451H452 M61 68H453',sea,3.23);
    for(const [r,c,w] of [[175,stone,4],[166,gold,3.3],[158,red,6],[116,sea,9],[108,gold,2.53],[56,stone,12.8],[45,red,4.01]]){
      band(256,224,r,w,c);
    }
    for(let j=0;j<36;j++){
      const a=j*tau/36;
      transform(256,224,1,1,a,()=>{
        stroke('M0 86V105 M0 153V142',red,3.214);
        if(j%3===0){
          stroke('M0 66Q-8 82 -15 79Q-12 68 0 61Q12 68 14 79Q8 82 0 66 M0 85L9 95L0 101L-9 95Z',gold,2.131);
          stroke('M0 117Q12 150 31 131Q37 120 22 120Q10 121 17 128 Q20 131 22 126',stone,2.938);
        }
      });
    }
    for(const s of [-1,1])transform(256,0,s,1,0,()=>{
      stroke('M2 38H52L82 76 H113L160 103 V132 L199 159 V334 L161 383V417L130 450H6',stone,6.32);
      stroke('M12 46H54L79 86 H112L151 110V139 L190 167V328L152 378 V410L126 442H7',gold,2.062);
      cloud(111,386,.821,.651,gold);
      spire(159,450,.683,3);
    });
    for(let j=0;j<3;j++)transform(256,224,1,1,tau*j/3,()=>{
      stroke('M1 2C-51 -1 -27 -51 -7 -29Q3 -14 -13 -12Q-23 -13 -18 -21 M1 3L-2 18Q-33 -5 -41 -1',gold,4.183);
    });
    cloud(249,424,1.481,.673,cut);
  });
  cell(2,1,()=>{
    for(let k=-1;k<5;k++)for(let j=-1;j<=5;j++){
      const x=(j+.5*(k%2))*128,y=k*127;
      transform(x,y,1,1,0,()=>{
        stroke('M-64 0L0 -64L64 0L0 64Z M-50 0L0 -50L50 0L0 50Z',sea,3.2);
        for(let j=0;j<4;j++){
          stroke('M0 7C-19 18 -8 37 0 41C16 28 12 15 0 7 M0 10V30',red,2.764);
          p.rotate(tau/4);
        }
        band(0,0,7,2.14,gold);
      });
    }
  });
  cell(2,0,()=>{
    // Thin etched arcs inside the copper flutes.
    for(let j=0;j<5;j++){
      const x=j*128;
      for(const y of [37,477])transform(x,y,1,y>100?-1:1,0,()=>{
        stroke('M0 0V26L-39 66V131Q-38 173 -2 199Q39 169 39 131V66L0 26 M0 61V151',gold,2.67);
        stroke('M-32 148Q-30 175 0 188Q30 175 32 148 M-45 83L-58 104V254',cut,2.49);
        band(0,103,11,4.14,red);
      });
    }
    stroke('M5 19H507 M4 29H508 M5 483H508 M5 494H508',gold,5.334);
  });
  const t=new T.CanvasTexture(sheet);
  t.anisotropy=4;
  return t;
}
