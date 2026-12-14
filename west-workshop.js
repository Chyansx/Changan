// Local +Z faces the customer. Posts, hanging cloth, signs and lamps use
// the same bay axes on both sides of the street and in the station.
const westSigns=[
  ['西市',0],['雲程',0],['綺雲樓',0],['百味行',0],['天青瓷',0],['瑞錦坊',0],['茶肆',0],['萬里通',0],
  ['香料',1],['綾羅',1],['瓷器',1],['茗茶',1],['花果',1],['糕餅',1],['酒',1],['琉璃',1],
  ['茶',2],['香',2],['錦',2],['陶',2],['果',2],['西',2],['酒',2],['市',2],
  ['長樂坊',0],['曲池坊',0],['西市驛',0],['雲帆',1],['茶樓',1],['驛',2],['珍寶閣',1],['廣運',0]
];

function westSignAtlas(T){
  const sheet=document.createElement('canvas'),cell=192;
  sheet.width=cell*8;sheet.height=cell*4;
  const pen=sheet.getContext('2d');
  pen.textBaseline='middle';pen.textAlign='center';
  westSigns.forEach(([word,form],i)=>{
    const circle=form===2,vertical=form===1;
    const letters=[...word],n=letters.length;
    const light=circle||[8,10,13,15,30].includes(i);
    const ink=light?'#5b2116':i===5||i===12?'#ffdf99':'#ffd38b';
    const bg=light?'#f7d691':i%3===1?'#844032':i%3===2?'#215355':'#1a293e';
    pen.save();
    pen.translate(cell*(i%8+.5),cell*(Math.floor(i/8)+.5));
    pen.fillStyle=bg;pen.fillRect(-96,-96,192,192);
    pen.strokeStyle=light?'#a85225':'#d0a463';
    if(circle){
      for(const r of [79,85]){
        pen.lineWidth=r===79?1.9:3.3;
        pen.beginPath();pen.arc(0,0,r,0,2*Math.PI);pen.stroke();
      }
    }else{
      pen.lineWidth=1.65;
      for(const k of [85,89])pen.strokeRect(-k,-k,k*2,k*2);
      for(const s of [-1,1])for(const f of [-1,1]){
        pen.fillStyle=pen.strokeStyle;pen.fillRect(71*s,71*f,11*s,11*f);
        pen.fillStyle=bg;pen.fillRect(73*s,73*f,6*s,6*f);
      }
    }
    pen.fillStyle=ink;
    pen.font=(circle?'117':'135')+'px STXingkai, STKaiti, KaiTi, serif';
    if(!circle)pen.scale(vertical?1:1/n,vertical?1/n:1);
    letters.forEach((ch,j)=>{
      const pos=149*(j-(n-1)*.5);
      signCharacter(pen,ch,vertical?0:pos,vertical?pos:0);
    });
    if(!circle){
      pen.fillStyle=light?'#ae2c1b':'#d75636';
      const x=vertical?59:n*72,y=vertical?n*73:58;
      pen.fillRect(x-7,y-9,14,18);pen.fillStyle='#ffe6af';
      pen.font='12px KaiTi,serif';signCharacter(pen,'安',x,y);
    }
    pen.restore();
  });
  const texture=new T.CanvasTexture(sheet);
  texture.anisotropy=4;
  return texture;
}

function westWorkshop(kit,light){
  const {put,box,joinery,patch,turned,mat,sides,line,pole,roundBeam}=kit;
  const {sin,cos,PI}=Math;
  const ink=0x211d29,ebony=0x42222a,brown=0x79422b,cedar=0xa8532c,red=0xad2d1e,
    blush=0xe34924,wine=0x681d1c,teal=0x1f736c,jade=0x4a9885,
    gilt=0xf6ba61,brass=0xc58137,bronze=0x885129,cream=0xffedc1,stone=0xb5a393,coal=0x3e3e4c;
  Object.assign(mat,{slab:39,lime:40,glaze:41,lattice:42,cloth:43,weave:44,
    wick:45,ware:46,roll:47,fruit:48,sun:49,board:50,leafGold:51,
    cord:52,basket:53,tea:54,block:55,fan:56,facade:57,shadeSilk:58,pantile:59,patina:60,
    canopy:61,flower:62,landscape:63,signBase:64});
  const {metal}=mat;
  const frame=(x,y,z,angle=0)=>{
    const s=sin(angle),c=cos(angle);
    return (u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u];
  };
  function board(id,x,y,z,w,h,a=0){
    const p=frame(x,y,z,a),d=Math.min(.24,w*.139,h*.164);
    joinery(...p(0,0,-.42*d),w*1.068,h*1.067,d,ebony,0,a);
    joinery(...p(0,0,.074*d),w*1.023,h*1.038,d*.351,brass,metal,a);
    put('panel',...p(0,0,.26*d),w,h,1,cream,mat.signBase+id,a);
  }
  function coin(id,x,y,z,d,a=0){
    const p=frame(x,y,z,a);
    put('pole',x,y,z,d,.143*d,d,bronze,metal,a,0,PI/2);
    put('boss',...p(0,0,.079*d),.952*d,.952*d,1,cream,mat.signBase+id,a);
    if(d>1.)put('boss',...p(0,0,-.078*d),.954*d,.954*d,1,brass,mat.endTile,a+PI);
  }
  // Turned feet and paired brass ferrules are shared by the shopfronts.
  turned('postCollar',[[.356,0],[.86,.018],[.862,.134],[.76,.164],[.706,.21],
    [.685,.51],[.723,.597],[.69,.645],[.525,.698],[.446,.69]],12);
  function column(x,y,z,h,d,c=red){
    put('pole',x,y+h/2,z,d,h,d,c,mat.column);
    put('postCollar',x,y,z,d,d*1.113,d,coal,mat.block);
    for(const v of [.707,.91])put('pole',x,y+v*d,z,d*1.124,d*.082,d*1.124,brass,metal);
    box(x,y+h-d*.327,z,d*1.326,d*.593,d*1.326,wine);
    box(x,y+h-d*.578,z,d*1.417,d*.116,d*1.417,brass,metal);
  }
  patch('lampShade',20,8,(u,v)=>{
    const a=u*PI*2,r=.264+.235*sin(PI*v)**.639;
    return [-sin(a)*r,v-.5,cos(a)*r,u,v];
  });
  function lamp(x,y,z,d,h=d*1.17,col=0xffa83b,drop=.39){
    if(drop>.004)pole(x,y+(h+drop)*.5,z,.023*d,drop+.064,bronze,metal);
    put('lampShade',x,y,z,d,h,d,col,mat.wick);
    for(const k of sides){
      put('pole',x,y+k*.508*h,z,d*.627,h*.112,d*.627,ebony);
      put('pole',x,y+k*.476*h,z,d*.715,h*.038,d*.715,gilt,metal);
    }
    const bead=y-h*.564-.059*d;
    put('bead',x,bead,z,d*.152,d*.16,d*.152,gilt,metal);
    kit.tassel(x,bead-.05*d,z,d*.174,d*.364,red,x+z*.51);
    light.addLamp(x,y,z,d);
  }

  // A scroll gable is a shallow pavilion roof with an arched centre and
  // tilted corners. The fascia, purlins and tile courses share its equation.
  const edge=u=>.086+.521*cos(PI*u*.5)**4+.762*u**8;
  const height=(u,v)=>edge(u)*(1.-.181*v)+.51*v+.492*v*v;
  const flutes=49,depth=.205;
  patch('scrollRoof',flutes*3,10,(u,v)=>{
    const roll=.011*(1+cos(u*flutes*PI*2));
    return [u-.5,height(2*u-1,v)+roll,.5-v,u*flutes,v*14];
  });
  patch('scrollLining',flutes,6,(u,v)=>[u-.5,height(2*u-1,v)-depth,.5-v,u,v]);
  patch('eaveBoard',flutes,2,(u,v)=>[u-.5,edge(2*u-1)-v*depth,.5,u*4,v]);
  patch('scrollBack',flutes,1,(u,v)=>[u-.5,height(2*u-1,1)-v*depth,-.5,u,v]);
  patch('scrollEnd',10,1,(u,v)=>[0,height(1,u)-v*depth,.5-u,u,v]);
  function scrollRoof(x,y,z,w,d,h,a=0,color=teal,ornate=true){
    const p=frame(x,y,z,a);
    put('scrollRoof',x,y,z,w,h,d,color,mat.glaze,a);
    put('scrollLining',x,y,z,w,h,d,ebony,0,a);
    put('eaveBoard',x,y,z,w,h,d,wine,0,a);
    put('scrollBack',x,y,z,w,h,d,wine,0,a);
    for(const [dy,r,c,k] of [[-.181,.036,brass,mat.patina],[.006,.049,jade,mat.patina],[.064,.016,gilt,metal]]){
      line(t=>p((t-.5)*w,(edge(t*2-1)+dy)*h,d*.501),flutes,r*h,c,k);
    }
    line(t=>p((t-.5)*w,(height(t*2-1,1)+.018)*h,-.5*d),flutes,.063*h,color,mat.patina);
    if(ornate)for(let i=0;i<=flutes;i++){
      const u=2*i/flutes-1;
      const pt=(v,b)=>p(.5*u*w,(height(u,v)+b)*h,d*(.5-v));
      roundBeam(pt(0,-.218),pt(.459,-.248),.047*h,wine,0);
      put('boss',...p(u*w*.5,(edge(u)-.064)*h,.5*d+.051),.134*h,.134*h,1,brass,mat.endTile,a);
    }
    for(const side of sides){
      put('scrollEnd',...p(.5*w*side,0,0),1,h,d,wine,0,a);
      line(t=>p(.5*w*side,h*(height(1,t)+.018),d*(.5-t)),10,.069*h,color,mat.patina);
      const pt=t=>p((.488+.081*t)*w*side,h*(edge(1)+t*t*.41-.038),.5*d+.231*h*t);
      line(pt,7,.081*h,color,metal);
      const end=pt(1);
      put('shield',...end,.169*h,.364*h,.231*h,gilt,metal,a,-side*.367);
      if(ornate)lamp(...p(.427*w*side,-.277*h,.351*d),h*.341,h*.516,0xffcf72,h*.225);
    }
  }

  // Woven swags are cut from a common strip. The deeper folds near the
  // two anchors break up highlights as the viewer passes underneath.
  patch('marketSwag',40,12,(u,v)=>{
    const sag=sin(PI*u),fold=sin(2*PI*(v*1.53+3.74*u+.152*sin(u*15.)));
    return [u-.5,-(.684+.318*v)*sag**.83-.084*v+.029*fold*sag,
      .13*sag+.08*fold*(.293+.397*sag+.31*sin(6.283*u))+.044*v,u,v];
  });
  function swag(x,y,z,w,h,a=0,c=red){
    put('marketSwag',x,y,z,w,h,h,c,mat.cloth,a);
    const p=frame(x,y,z,a);
    for(const s of sides){
      put('bead',...p(s*w/2,-.048*h,0),.132*h,.201*h,.183*h,gilt,metal);
    }
  }
  return {ink,ebony,brown,cedar,red,blush,wine,teal,gilt,brass,bronze,cream,stone,coal,
    frame,board,coin,column,lamp,scrollRoof,swag,roof:westRoofs(kit,frame)};
}
