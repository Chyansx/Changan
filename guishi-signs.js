// Fired characters sit in separate copper returns. Coordinates follow
// the moving centre of the brush, the last coordinate is its half-width.
function guishiLetters(work){
  const {mat}=work,p=guishiPaint,{x,y,z,yaw}=guishiPlan.wheel;
  const {lay,at}=courtBay(work,x,z,yaw),cast=courtCasting(work,'gsScript');
  const tree=(x,y,w,h)=>{
    const point=(u,v,r)=>[x+w*u,y+h*v,r];
    return [
      [point(0,.387,3),point(.238,.39,4.1),point(.871,.276,5.1),point(.981,.312,1.3)],
      [point(.406,.018,1.5),point(.499,.083,5.46),point(.494,.851,4.93),point(.47,1,1.47)],
      [point(.472,.329,3.8),point(.231,.705,5.11),point(-.061,.921,.76)],
      [point(.525,.371,2.1),point(.808,.718,4.47),point(1.038,.827,1.68)]
    ];
  };
  const strokes=[
    [...tree(16,3,68,46),...tree(2,47,45,51),...tree(53,42,45,53)],
    [
      [[6,13,1.4],[14,17,5.1],[20,42,4.64],[21,47,2.3]],
      [[13,16,3],[46,12,4.4],[85,7,5.7],[89,10,5.5],[80,40,4.71]],
      [[33,14,4.17],[37,32,3.67],[36,43,1.5]],
      [[63,11,4.69],[58,39,3.53]],
      [[17,41,3.5],[46,37,4.1],[81,35,3.61]],
      [[42,40,2.03],[35,52,5.3],[15,69,4.6],[5,71,1]],
      [[37,55,2.9],[62,52,4.11],[85,48,5.45],[76,63,5.95],[49,84,5.4],[17,94,1.16]],
      [[35,62,1.3],[46,67,4.89],[53,74,3.31]]
    ],
    [
      [[3,21,2.16],[14,24,5.27],[47,18,4.61],[87,9,6.11],[96,15,2.29]],
      [[41,23,4.06],[46,32,7.23],[33,65,6.16],[15,86,4.68],[4,91,.83]],
      [[43,48,4.06],[64,45,5.78],[81,42,5.31],[80,62,6.58],[64,91,7.06],[59,93,4.8],[45,78,1.35]]
    ],
    [
      [[34,3,1.1],[32,11,5.08],[18,26,4.28],[7,32,.74]],
      [[31,14,3.84],[67,8,4.47],[52,27,3.43]],
      [[16,31,2.69],[20,51,4.62]],
      [[19,31,3.41],[81,24,4.2],[78,43,4.21]],
      [[18,50,3.5],[79,43,3.19]],
      [[49,28,4.61],[45,43,3.89],[29,55,4.18],[6,64,.67]],
      [[38,49,1.394],[55,60,5.16],[61,82,4.986],[54,95,5.222],[40,85,.81]],
      [[46,56,3.48],[30,69,3.873],[9,77,.977]],
      [[55,67,3.14],[38,82,4.226],[11,90,.677]],
      [[84,49,1.34],[75,59,5.291],[59,65,1.99]],
      [[63,65,1.9],[79,74,4.958],[97,81,1.895]]
    ]
  ];
  const stations=[[-1.978,12.415,.825],[-1.11,13.294,.889],[-.061,13.886,.932],[.987,13.896,.887]];
  for(const [i,[u,v,s]]of stations.entries()){
    const foot=v-.204;
    lay('gsLoop',u,foot,.699,.708,.708,.845,p.copper,mat.copper,0,0);
    for(let j=0;j<4;j++)lay('rail',u,foot,.699,.632,.058,.068,p.iron,mat.iron,
      Math.PI*j*.25+.143*i);
    lay('pole',u,foot,.396,.127,.887,.127,p.iron,mat.iron,0,Math.PI/2);
    lay('gsBuckle',u,foot,.766,.243,.466,.243,p.brass,mat.gilt,0,Math.PI/2);
    for(const dy of [-.207,.206]){
      lay('rail',u,v+dy,.822,s*.839,.051,.056,p.soot,mat.iron);
      work.roundBeam(at(u,foot,.73),at(u,v+dy,.838),.035,p.iron,mat.iron);
    }
    for(const [k,path]of strokes[i].entries()){
      const zOffset=.0049*k;
      const curve=(inset,d,h)=>path.map(([px,py,r])=>[
        u+s*(px*.01-.5)+.058-.00109*py,v+s*(.5-py*.01),d+zOffset,(r+inset)*s*.0124,h]);
      cast.leaf(curve(2.42,.911,.092),0x6a2b27,mat.copper,[],3);
      cast.leaf(curve(.17,1.009,.024),0xeab4ab,mat.pulse,[],3);
    }
  }
  cast.finish(x,0,z,yaw);
}

// Three free-standing enamel characters above the loading lane. The
// foundry made the letters in separate channels and riveted their feet
// to an iron rail, so daylight passes between individual brush strokes.
function guishiLuckyBoard(work,bay){
  const {mat,beam,sides}=work,p=guishiPaint,{at,lay}=bay;
  const cast=courtCasting(work,'gsLucky');
  const writing=[
    [
      [[6,13,2],[32,14,5],[89,8,5],[99,11,1]],
      [[53,14,4],[46,24,5],[35,34,2]],
      [[19,31,2],[23,40,5],[21,91,5],[23,97,1]],
      [[22,35,3],[57,33,4],[83,31,6],[82,61,5],[81,94,5]],
      [[25,61,3],[45,60,4],[74,56,4]],
      [[22,90,4],[56,88,5],[82,87,4]]
    ],[
      [[12,14,2],[14,45,5],[11,77,4],[3,94,1]],
      [[13,16,3],[34,12,5],[36,25,4],[35,88,4],[31,93,4],[22,88,1]],
      [[17,38,3],[32,35,3]],[[14,61,3],[33,58,4]],
      [[52,18,3],[49,32,5],[42,46,2]],
      [[48,35,4],[75,33,5],[92,31,3]],
      [[69,6,2],[71,19,6],[68,87,5]],
      [[48,61,3],[67,58,4],[88,56,3]],
      [[40,89,3],[73,86,5],[97,85,3]]
    ],[
      [[47,5,4],[49,23,4]],[[21,9,2],[30,18,5]],[[74,8,4],[63,19,2]],
      [[12,22,4],[10,36,3]],[[14,24,3],[52,22,4],[87,21,5],[83,35,3]],
      [[30,34,4],[31,53,4]],[[31,35,3],[71,33,4],[69,51,5]],
      [[32,53,3],[68,51,3]],[[50,54,4],[50,88,5]],
      [[18,71,3],[49,68,4],[79,66,4]],[[5,93,3],[50,90,5],[95,88,4]]
    ]
  ];
  for(let i=0;i<writing.length;i++){
    const u=1.317+i*.813,y=5.644+.047*Math.sin(2*i+1);
    lay('stile',u,5.574,.477,.074,.957,.119,p.iron,mat.iron);
    for(const z of [.593,.657])lay('rail',u,5.261,z,.689,.077,.073,p.brass,mat.bronze);
    lay('plate',u,5.248,.52,.163,.223,.384,p.iron,mat.iron);
    for(const [j,glyph]of writing[i].entries()){
      const stroke=(delta,d,l)=>glyph.map(([h,v,r])=>[u+(h-50)*.00783+.042-v*.00087,
        y+(50-v)*.00872,d+j*.0017,(r+delta)*.0113,l]);
      cast.leaf(stroke(2.117,.612,.097),0x6a4832,mat.bronze,[],3);
      cast.leaf(stroke(.141,.713,.027),0xdecda2,mat.china,[],3);
    }
    for(const h of [5.521,5.833])lay('rail',u,h,.512,.717,.038,.057,p.soot,mat.iron);
  }
  const [x,,z]=at(0,0,0),[a,,b]=at(1,0,0);
  cast.finish(x,0,z,Math.atan2(z-b,a-x));
  for(const [y,w,h,d,c,k]of [[4.943,4.446,.129,.406,p.wood,mat.ironwood],
    [5.044,4.277,.102,.434,p.copper,mat.bronze],[5.133,4.406,.113,.461,p.teak,mat.oak],
    [5.209,4.61,.046,.541,p.brass,mat.bronze]])
    lay('rail',1.536,y,d,w,h,.347,c,k);
  for(const s of sides){
    const u=2.132+s*1.407;
    beam(...at(1.48+s*.439,4.272,.449),...at(u,5.08,.519),.132,p.wood,mat.ironwood);
    lay('stile',u,5.368,.567,.104,.783,.122,p.wood,mat.ironwood);
    lay('gsLoop',u,5.707,.613,.359,.363,.482,p.brass,mat.bronze);
    lay('gsAxle',u,5.707,.618,.226,.166,.226,p.iron,mat.iron,0,Math.PI/2);
    lay('bead',u,5.707,.741,.147,.147,.085,p.brass,mat.gilt);
    for(let i=0;i<4;i++)lay('pin',u-.45*s-.646*i*s,5.038,.637,.042,.083,.042,p.brass,mat.bronze,0,Math.PI/2);
  }
}

// Two channels keep the red brushwork and the stamped metal borders
// independent, even when the ink goes round a jar or a curved screen.
function guishiSigns(T){
  const sheet=document.createElement('canvas'),s=384;
  sheet.width=sheet.height=s*4;
  const pen=sheet.getContext('2d');
  pen.fillRect(0,0,s*4,s*4);
  const words=['河','鱼','三','鲜','','油','百','胜','奇','珍','堂','香','器','茶','当','灯'];
  for(const [i,text]of words.entries()){
    pen.save();
    pen.translate(s*(i%4+.5),s*(3.5-Math.floor(i/4)));
    if(i<5){
      for(const r of [169,173]){
        pen.beginPath();pen.arc(0,0,r,0,Math.PI*2);
        pen.lineWidth=r===173?3:1.75;pen.strokeStyle='#00db00';pen.stroke();
      }
      if(i===4){
        pen.fillStyle='#00dd00';
        for(let j=0;j<8;j++){
          pen.rotate(Math.PI*.25);
          pen.beginPath();pen.moveTo(0,-29);pen.bezierCurveTo(51,-61,24,-106,0,-142);
          pen.bezierCurveTo(-36,-89,-36,-60,0,-29);pen.fill();
        }
        pen.beginPath();pen.arc(0,0,18,0,Math.PI*2);pen.fill();
      }
    }
    if(text){
      pen.rotate([.091,-.071,.078,-.098,0,-.041][i]??-.062);
      pen.transform(.937,0,-.094,1.054,0,0);
      pen.textAlign='center';pen.textBaseline='middle';
      pen.font=(i===5?'316':'278')+'px STXingkai, STKaiti, KaiTi, serif';
      pen.fillStyle='#f00';
      for(let j=0;j<6;j++)signCharacter(pen,text,3.27*Math.cos(1.04*j),2.46*Math.sin(1.04*j),313);
    }
    pen.restore();
  }
  const map=new T.CanvasTexture(sheet);
  map.anisotropy=4;
  return map;
}
