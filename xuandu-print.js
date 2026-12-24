// Ink and cinnabar plates for two stitched books, title slips and a scroll.
// Coordinates run down from the far edge of the page, as in the geometry.
// Only the two coverage channels are kept by the room, never a paper colour.
function* xuanduBookArt(T){
  const n=2048,sheet=document.createElement('canvas');
  sheet.width=sheet.height=n;
  // Keep the many short ink strokes on the CPU. Reading back a GPU canvas
  // here would block the first frame when entering the mountain.
  const g=sheet.getContext('2d',{alpha:false,willReadFrequently:true});
  const rand=xuanduRandom(38018),{sin,cos,PI,exp}=Math;
  const ink='#fff',red='#f00';
  const kai='STKaiti,KaiTi,"Kaiti SC",serif';
  const hand='STXingkai,"STXingkai SC",'+kai;
  g.fillStyle='#000';g.fillRect(0,0,n,n);
  g.lineCap='round';g.lineJoin='round';
  function stroke(points,w,a,col=ink){
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=a;g.stroke();
  }
  function dot(x,y,w,h,a,turn=0,col=ink){
    g.beginPath();g.ellipse(x,y,w,h,turn,0,2*PI);
    g.fillStyle=col;g.globalAlpha=a;g.fill();
  }
  function rule(x,y,w,h,t,a,col=ink){
    g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=t;g.strokeRect(x,y,w,h);
  }
  function vertical(str,x,y,sz,pitch=sz*1.1,font=kai,col=ink,opacity=.962){
    g.fillStyle=col;
    for(const ch of str){
      if(ch!==' '){
        g.save();
        g.translate(x+sz*.034*(rand()-.5),y+sz*.024*(rand()-.5));
        g.rotate(.056*(rand()-.5));
        g.font=Math.round(sz*(.961+.064*rand()))+'px '+font;
        g.globalAlpha=opacity*(.881+.119*rand());
        signCharacter(g,ch,0,0,sz);g.restore();
      }
      y+=pitch;
    }
  }
  function seal(x,y,w,letters){
    g.save();g.translate(x,y);g.rotate(-.048);
    rule(-w/2,-w/2,w,w,w*.047,.953,red);
    rule(-w*.423,-w*.423,w*.846,w*.846,w*.014,.87,red);
    for(let i=0;i<2;i++)
      vertical(letters.slice(i*2,i*2+2),(.212-.424*i)*w,-.194*w,.436*w,.406*w,kai,red,.99);
    for(let i=0;i<84;i++)dot(w*(rand()-.5),w*(rand()-.5),rand()*w*.026,rand()*w*.018,.67,0,'#000');
    g.restore();
  }

  // A dry mountain wash. Crest breaks are correlated along each ridge,
  // then combed down the slope. Gaps between the washes expose river mist.
  function* landscape(){
    g.save();g.beginPath();g.rect(0,0,820,910);g.clip();
    function* bank(x0,w,y,h,depth,tone,phase,dir){
      function profile(x){
        const t=x/w;
        const peak=h*exp(-((t-.45)**2)/.098);
        return y-peak*(.981+.112*sin(11*t+phase))+
          (.68*sin(25*t+phase)+.411*sin(44*t+.19)+.308*cos(87*t)+.104*sin(251*t))*h*.157;
      }
      const wash=g.createLinearGradient(0,y-h,0,y+depth);
      wash.addColorStop(0,'#fff');wash.addColorStop(.44,'#e1e1e1');
      wash.addColorStop(1,'#000');
      g.beginPath();
      for(let x=0;x<=w;x+=2)g.lineTo(x+x0,profile(x)+rand()*3);
      g.lineTo(x0+w,y+depth);g.lineTo(x0,y+depth);
      g.fillStyle=wash;g.globalAlpha=tone;g.fill();
      for(let i=0;i<w*1.12;i++){
        if(i&&!(i%192))yield;
        const x=rand()*w,v=profile(x),d=depth*(.09+.79*rand())*1.07;
        let a=x+x0,b=v+rand()*depth*.23;
        const start=rand()*tone;
        for(let j=0;j<7;j++){
          const dx=dir*d*.049+d*(.083+sin(x*.086)*.039)*(.5-rand());
          const dy=d*(.043+.173*rand());
          stroke([[a,b],[a+dx,b+dy]],.49+rand()*3.36,start*.418*(1-j/7));
          a+=dx;b+=dy;
        }
        if(i%3===0)dot(x+x0,v+2+rand()*17,rand()*5,rand()*2.2,tone,.37);
      }
    }
    yield* bank(-90,652,292,171,136,.158,2,1);
    yield* bank(233,712,316,213,181,.237,0,-1);
    yield* bank(423,603,473,332,269,.486,.46,-1);
    yield* bank(-249,649,461,207,167,.413,3,1);
    yield* bank(-382,687,556,174,113,.574,8,1);
    yield* bank(488,856,658,168,109,.432,1,-1);
    // Flat water, a narrow footbridge and a distant skiff.
    for(let i=0;i<238;i++){
      const x=rand()*820,y=571+rand()*277;
      const len=(.15+rand())*(24+72*sin(i)**2);
      stroke([[x,y],[x+len*.48,y+rand()],[x+len,y+1]],.43+rand()*1.23,.091+.289*rand());
    }
    stroke([[392,708],[416,716],[484,714],[509,703],[474,722],[416,721],[396,711]],3,.84);
    stroke([[419,713],[424,699],[453,695],[473,706],[475,711]],3,.731);
    for(let x=429;x<469;x+=4)stroke([[x,699],[x-3,712]],3,.647);
    stroke([[209,581],[313,573],[392,580]],4,.572);
    for(const x of [251,365])stroke([[x,580],[x,604]],2.6,.642);
    function pine(x,y,L,dir){
      let a=x,b=y;
      for(let i=0;i<9;i++){
        const u=x+L*dir*(.017*i+.028*sin(2.19*i)),v=y-L*(.11*i+.079);
        const thickness=L*(.036-.0034*i);
        stroke([[a,b],[(a+u)*.5+dir*2.7,b-L*.036],[u,v]],thickness,.894);
        if(i>2){
          const c=u+L*(i%2?1:-1)*dir*(.433-i*.029),h=v-.089*L;
          stroke([[u,v],[c*.52+u*.48,v+.009*L],[c,h]],.49*thickness,.91);
          for(let j=0;j<71;j++){
            const t=rand()*PI,r=rand()**.59;
            const X=c+.189*L*r*cos(t),Y=h-.079*L*r*sin(t);
            dot(X,Y,.025*L*rand(),.013*L*rand(),.51+.486*rand(),.23*rand());
            if(!(j%4))stroke([[X,Y],[X+.031*L*cos(t),Y-.039*L*sin(t)]],.0037*L,.633);
          }
        }
        a=u;b=v;
      }
    }
    for(let j=0;j<28;j++){
      const x=522+319*rand();
      pine(x,616-.239*(x-522)+rand()*36,21+rand()*63,j%2?-1:1);
      if(!(j%4))yield;
    }
    yield* bank(-233,651,916,147,153,.82,8,-1);
    yield* bank(407,716,947,129,161,.62,3,-1);
    yield* bank(93,331,938,94,83,.829,4,-1);
    yield* bank(548,343,926,98,126,.828,7,1);
    pine(118,854,241,1);pine(238,889,201,-1);pine(692,872,133,1);
    // Paired inscription and two private seals.
    vertical('明月松間照',97,57,39,41,kai);
    vertical('清泉石上流',46,94,38,41,kai);
    seal(48,299,42,'山中清賞');
    seal(739,825,71,'煙霞入卷');
    g.restore();
  }

  function* spread(x,y,scale,illustrated){
    g.save();g.translate(x,y);g.scale(scale,scale);
    for(let i=0;i<2;i++){
      g.save();g.translate(108+1012*i,92);
      rule(-7,-8,834,926,5,.837);
      rule(0,0,820,910,1.97,.856);
      if(!i&&illustrated)yield* landscape();
      else if(illustrated){
        const columns=['空山新雨後天氣晚來秋','明月松間照清泉石上流',
          '竹喧歸浣女蓮動下漁舟','隨意春芳歇王孫自可留'];
        vertical('山居秋暝',736,111,118,152,hand);
        vertical('王維',602,524,64,78,kai);
        seal(602,733,71,'輞川山居');
        for(let j=0;j<4;j++){
          const x=477-114*j;
          vertical(columns[j],x,75,83,83,kai);
          for(let k=0;k<2;k++)dot(x+39,443+412*k,5.64,6,.86,0,red);
        }
        seal(48,827,57,'松風小印');
      }else{
        const cols=i?['道德經  上篇','道可道非常道名可名非常名',
          '無名天地之始有名萬物之母','故常無欲以觀其妙常有欲以',
          '觀其徼此兩者同出而異名同','謂之玄玄之又玄衆妙之門',
          '天下皆知美之為美斯惡已皆','知善之為善斯不善已有無相']:
          ['生難易相成長短相形高下相','傾音聲相和前後相隨是以聖',
          '人處無為之事行不言之教萬','物作焉而不辭生而不有為而',
          '不恃功成而弗居夫唯弗居是','以不去','不尚賢使民不爭不貴難得之','貨使民不為盜不見可欲使民'];
        cols.forEach((s,j)=>{
          if(j)stroke([[820-102.5*j,1],[820-102.5*j,909]],1.37,.804);
          vertical(s,769-102.5*j,58,66,72,kai);
        });
        if(i)seal(718,768,109,'煙霞入卷');
        else seal(118,712,92,'雲泉小記');
      }
      g.restore();
    }
    g.restore();
  }
  yield* spread(0,0,1,true);
  yield* spread(0,1112,.75,false);
  const titles=['南華經','輞川集','道德經','周易','茶經','列子','玉臺新詠','千字文'];
  titles.forEach((title,i)=>{
    const x=1540+63*i,y=1120;
    rule(x+4,y+6,50,284,1.7,.78);
    rule(x+7,y+9,44,278,.86,.61);
    vertical(title,x+29,y+45,42,45,kai);
    seal(x+29,y+252,29,'山中清賞');
  });
  rule(1549,1444,478,184,2,.83);
  for(let i=0;i<8;i++){
    const s=['乾','兌','離','震','巽','坎','艮','坤'][i],x=1991-58*i;
    vertical(s,x,1576,32,34);
    for(let j=0;j<3;j++){
      const y=1483+17*j;
      const gap=(i>>j)&1?4:0;
      for(const d of [-1,1])stroke([[x+gap*d,y],[x+d*19,y]],5.31,.895);
    }
  }
  yield;
  // Bound both the readback and the RG conversion. There is no need to
  // keep a second 16 MiB copy of the entire plate while walking uphill.
  const rows=128;
  const {max}=Math;
  const values=new Uint8Array(2*n*n);
  for(let y=0;y<n;y+=rows){
    const pixels=g.getImageData(0,y,n,rows).data;
    for(let i=0,j=2*n*y;i<pixels.length;i+=4,j+=2){
      values[j]=pixels[i+1];values[j+1]=max(0,pixels[i]-pixels[i+1]);
    }
    yield;
  }
  const map=new T.DataTexture(values,n,n,T.RGFormat);
  map.generateMipmaps=true;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}
