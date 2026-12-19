// Three independent masks per cell. Paper uses vermilion / ruling / ink,
// ornament uses gilt / dark ground / incisions. Cell numbers start at SW.
function fanwuInlay(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1536;
  const p=sheet.getContext('2d'),turn=Math.PI*2;
  const red='#f00',rule='#00bc00',ink='#00f',black='#000';
  const gold='#e10000',bronze='#880000',patina='#00a300',cut='#0000c8';
  p.fillStyle=black;
  p.fillRect(0,0,1536,1536);
  p.lineJoin=p.lineCap='round';

  function place(x,y,a,sx,sy,draw){
    p.save();
    p.translate(x,y);p.rotate(a);p.scale(sx,sy);
    draw();
    p.restore();
  }
  // Work in the proportions of the objects. Only the woven edges run
  // right through the bleed, so their ends meet on every turn of the UV.
  function cell(i,j,width,draw,tile=false){
    place(i*512,(2-j)*512,0,1,1,()=>{
      p.beginPath();p.rect(5,tile?0:5,502,tile?512:502);p.clip();
      p.scale(512/width,1);
      draw();
    });
  }
  function paint(shape,color,line){
    if(line){p.lineWidth=line;p.strokeStyle=color;p.stroke(shape)}
    else{p.fillStyle=color;p.fill(shape)}
  }
  function pen(d,color,line){paint(new Path2D(d),color,line)}
  function circle(x,y,r,color,line){
    const shape=new Path2D();
    shape.arc(x,y,r,0,turn);
    paint(shape,color,line);
  }
  function wheel(n,draw,phase=0){
    for(let k=0;k<n;k++)place(0,0,phase+k*turn/n,1,1,()=>draw(k));
  }
  function mirror(draw){
    draw();
    place(0,0,0,-1,1,draw);
  }

  // Light variation in the pressure, spacing and angle of individual strokes.
  let seed=9173;
  function drift(){
    seed=seed*48271%2147483647;
    return seed/2147483647-.5;
  }
  function glyph(ch,size,color,weight){
    p.font=size+'px KaiTi, STKaiti, "Kaiti SC", DFKai-SB, FangSong, SimSun, serif';
    p.textAlign='center';p.textBaseline='middle';
    p.fillStyle=p.strokeStyle=color;
    p.lineWidth=weight;
    p.fillText(ch,0,0);p.strokeText(ch,0,0);
  }
  function column(x,y,str,size,step){
    for(const ch of str){
      place(x+drift()*size*.085,y+drift()*size*.076,drift()*.095,
        1+drift()*.096,1+drift()*.08,()=>{
          p.globalAlpha=.93+drift()*.136;
          glyph(ch,size,ink,size*.012);
        });
      y+=step;
    }
  }
  function frame(left,top,right,bottom,gap){
    for(const inset of [0,gap]){
      pen('M'+(left+inset)+' '+(top+inset)+'H'+(right-inset)+'V'+(bottom-inset)+
        'H'+(left+inset)+'Z',rule,inset?1.15:2.3);
    }
  }
  // The clerk's square seal and the smaller seals cut in relief.
  function seal(x,y,diameter,a,legend){
    place(x,y,a,diameter/100,diameter/100,()=>{
      const square='M-47 -46L43 -47Q48 -47 47 -41L46 44L41 47L-44 46L-47 41Z';
      if(legend.length===4){
        pen(square,red);
        for(let i=0;i<4;i++)place(i<2?21:-21,i%2?20:-21,0,.95,1,()=>{
          glyph(legend[i],39,black,1.2);
        });
      }else{
        pen(square,red,5.8);
        pen('M-39 -40H39V39H-39Z',red,2.5);
        glyph(legend,68,red,2.8);
      }
      for(let i=0;i<72;i++)circle(drift()*97,drift()*97,.9+.95*drift(),black);
    });
  }
  function check(x,y){
    place(x,y,.15*drift(),1,1,()=>{
      pen('M-4 2Q-1 -5 8 -7C4 -5 5 3 0 5Q-6 7 -4 2Z',red);
    });
  }
  function register(){
    frame(14,38,242,464,6);
    for(let x=56;x<=200;x+=36)pen('M'+x+' 44V458',rule,1.05);
  }
  // The right leaf opens the entry. The left carries the issue and return
  // conditions, the recipient's mark and the storekeeper's countersign.
  function book(leaf,draw,other){
    // The two ledgers share two cells. Each half is one 256 by 512 page.
    cell(leaf,0,512,()=>{
      draw();
      place(256,0,0,1,1,other);
    });
  }
  book(1,()=>{
    register();
    pen('M20 243H164M20 249H164',rule,1.15);
    column(218,76,'蕃武庫給器簿',31,40);
    column(182,101,'三月初六日卯時',26,33);
    const goods=[['雕角弓','貳張'],['白羽箭','陸拾枝'],['牛革箭囊','貳具'],['熟麻弦','肆條']];
    goods.forEach(([item,count],i)=>{
      const x=146-36*i;
      column(x,89+drift()*7,item,27,36);
      column(x,278+drift()*6,count,28,38);
      check(x-1,388+drift()*14);
    });
    seal(199,397,57,-.055,'給');
  },()=>{
    register();
    column(218,75,'蕃武庫收簿',30,40);
    column(182,81,'二月廿九日',27,35);
    column(146,82,'西架第四號',26,34);
    column(110,99,'回收入庫',28,37);
    column(74,72,'藤牌壹拾貳面',28,39);
    column(38,81,'皮盔陸頂',28,39);
    pen('M20 339H236M20 345H236',rule,1.35);
    seal(141,394,68,-.092,'收');
    check(38,368);check(72,371);
  });
  book(0,()=>{
    register();
    column(218,95,'東廊第三架',27,36);
    column(182,83,'右件如前',28,37);
    column(146,103,'付左營巡城用',28,37);
    column(110,99,'限本月晦日還',27,36);
    column(74,141,'領人沈謙',28,39);
    column(38,157,'庫吏陸安',28,39);
    pen('M57 312Q87 291 83 305Q81 310 67 319Q99 305 88 317Q77 325 78 333L74 331Q76 324 85 317Q51 330 71 315Q94 294 57 312Z',ink);
    circle(122,286,4.8,red,1.75);
    seal(60,393,78,.043,'蕃武庫印');
  },()=>{
    register();
    column(218,88,'物色已點訖',26,34);
    column(182,71,'舊盔貳頂',26,37);
    column(146,87,'合送修補',27,38);
    column(110,96,'餘悉如故',27,34);
    column(74,169,'覆核周宣',26,38);
    column(38,158,'庫吏陸安',26,39);
    circle(163,229,7.4,red,2);
    seal(58,378,52,.036,'驗');
  });
  cell(2,0,228,()=>{
    frame(13,24,215,479,5);
    pen('M61 29V310M101 29V310M141 29V474M157 29V474M18 310H141M18 316H141',rule,1.28);
    column(184,83,'領器券',42,55);
    column(121,71,'左營沈謙',31,41);
    column(81,88,'角弓貳張',30,40);
    column(40,67,'羽箭陸拾枝',31,40);
    column(184,303,'三月六日',29,36);
    seal(78,393,95,-.082,'蕃武庫印');
    check(118,270);
  });
  cell(0,1,512,()=>{
    frame(35,49,477,463,10);
    pen('M353 59V453M368 59V453M275 59V453M201 59V453M128 59V453',rule,2.2);
    column(418,123,'還器帖',71,96);
    column(314,100,'三月廿九日',51,65);
    column(238,125,'弓箭悉還',54,64);
    column(164,116,'諸物無損',54,65);
    column(87,148,'驗訖',54,69);
    seal(92,375,94,.088,'收');
    check(240,370);
  });
  // Inner track for returns, outer track for issues.
  cell(1,1,548,()=>{
    for(const [i,label] of ['還器符','給器符'].entries())place(274*i,0,0,1,1,()=>{
      frame(18,22,256,490,8);
      pen('M42 30V482M232 30V482M52 54H222V458H52Z',rule,2);
      place(137,256,0,1,1,()=>wheel(2,()=>mirror(()=>{
        pen('M0 -202L12 -214H59L70 -202M95 -179H73V-190H83',rule,3.1);
      })));
      column(137,122,label,91,104);
      seal(i?103:160,419,54,-.074,i?'給':'收');
    });
  });

  // Four hooked birds chase one another around the door hub. The crown
  // and folded wing are separate cuts within each bird's silhouette.
  function bird(){
    const neck='M10 -122Q17 -137 39 -138C48 -151 72 -151 81 -134C94 -111 64 -91 86 -72C104 -57 138 -82 162 -64C181 -49 177 -18 148 -11C167 -32 153 -51 126 -40C93 -25 64 -31 53 -58C41 -87 72 -116 52 -119Q38 -107 23 -114L37 -121Q20 -126 10 -122Z';
    const wing='M82 -69C104 -115 110 -119 103 -150Q127 -138 121 -113Q137 -127 132 -140C151 -115 146 -90 123 -76Q146 -80 158 -98Q162 -69 125 -62Q95 -52 82 -69Z';
    pen('M40 -139C69 -183 110 -172 112 -145Q102 -157 85 -155Q99 -148 96 -133Q79 -156 50 -135Z',patina);
    pen('M32 -146C61 -177 98 -177 112 -145Q92 -163 72 -151',gold,3.6);
    pen('M24 -149Q37 -176 70 -178Q46 -171 24 -149Z',bronze);
    pen(neck,patina);pen(neck,cut,7.5);pen(neck,gold,3.7);
    pen('M42 -136Q53 -146 69 -136Q58 -140 43 -128L20 -128Q33 -134 42 -136Z',gold);
    circle(53,-131,5.3,cut);circle(53,-131,2.8,gold);
    pen('M65 -125C81 -106 49 -80 69 -57Q83 -38 118 -49',cut,5.5);
    pen('M65 -125C81 -106 49 -80 69 -57Q83 -38 118 -49',bronze,2.1);
    pen(wing,patina);pen(wing,cut,6.8);pen(wing,gold,3.2);
    pen('M91 -69Q111 -84 114 -114M99 -66Q131 -80 135 -115M113 -64Q134 -67 144 -77',cut,4);
    pen('M82 -54Q49 -31 23 -53C-1 -73 12 -108 34 -98C50 -91 38 -67 26 -77Q22 -81 26 -84',bronze,3.6);
    pen('M39 -70Q41 -40 77 -43Q43 -32 27 -58Q36 -56 39 -70Z',patina);
    pen('M140 -36Q111 -28 96 -10Q113 -17 131 -17L126 -22Q151 -20 140 -36Z',bronze);
  }
  cell(2,1,512,()=>place(256,256,0,1,1,()=>{
    circle(0,0,241,cut,5);
    circle(0,0,233,gold,3);
    circle(0,0,217,patina,19);
    circle(0,0,205,cut,5);
    circle(0,0,199,bronze,2.8);
    wheel(32,k=>{
      if(k%4===0){
        pen('M0 -233L23 -217L0 -201L-23 -217Z',cut);
        pen('M0 -229L17 -217L0 -205L-17 -217Z',gold,3);
        circle(0,-217,4,bronze);
      }else{
        pen('M-16 -217Q0 -228 16 -217Q0 -206 -16 -217Z',bronze);
        circle(0,-217,4.8,gold);
      }
    });
    wheel(4,bird);
    wheel(4,()=>{
      pen('M0 -58Q2 -38 20 -28L0 -8L-20 -28Q-2 -38 0 -58Z',cut);
      pen('M0 -46Q2 -35 13 -28L0 -16L-13 -28Q-2 -35 0 -46Z',bronze,3.6);
    });
    circle(0,0,18,patina);circle(0,0,18,gold,4);
    circle(0,0,9,cut);circle(0,0,5,bronze);
  }));

  // An eight-lobed tile end with lobed outer petals and a seed pod.
  cell(0,2,512,()=>place(256,256,0,1,1,()=>{
    circle(0,0,228,cut,15);circle(0,0,215,patina,7);
    circle(0,0,207,bronze,3.5);
    wheel(8,()=>{
      const lobe='M0 -54C-28 -80 -67 -124 -54 -159C-50 -173 -31 -178 -22 -174Q-9 -198 0 -200Q9 -198 22 -174C40 -181 58 -164 57 -146Q56 -103 0 -54Z';
      pen(lobe,patina);pen(lobe,cut,9);
      mirror(()=>{
        pen('M0 -78Q-64 -147 -24 -163Q-37 -139 -10 -119Q-14 -143 0 -173',cut,5.5);
        pen('M-9 -87Q-42 -125 -38 -147',bronze,3.5);
      });
      circle(0,-108,6.5,cut);
    });
    wheel(8,()=>{
      pen('M0 -105Q-5 -165 -21 -187Q0 -203 21 -187Q5 -166 0 -105Z',cut);
      pen('M0 -136L-10 -183L0 -190L10 -183Z',patina);
    },turn/16);
    circle(0,0,61,cut);circle(0,0,50,patina);circle(0,0,42,cut,5);
    wheel(6,()=>circle(0,-30,7.8,cut));
    circle(0,0,15,cut);circle(0,0,8,bronze);
  }));

  // A small five-petal flower couched in a diamond of folded leaves.
  cell(1,2,230,()=>{
    place(115,256,0,1,1,()=>{
      mirror(()=>{
        pen('M104 -259V259',bronze,3.4);
        pen('M98 -259V259',gold,1.45);
        pen('M94 -259V259',cut,1.9);
      });
      wheel(4,()=>{
        pen('M0 -82C-1 -58 -29 -52 -41 -40Q-23 -46 -11 -45Q-16 -57 0 -61Q16 -57 11 -45Q23 -46 41 -40C29 -52 1 -58 0 -82Z',patina);
        pen('M-43 -43Q-7 -55 0 -78Q7 -55 43 -43',bronze,2.5);
        circle(0,-83,2.7,gold);
        circle(0,-57,2.7,bronze);
      });
      wheel(5,()=>{
        const leaf='M0 -6C-22 -16 -27 -43 -11 -46Q-3 -46 0 -40C8 -54 24 -43 19 -28Q16 -16 0 -6Z';
        pen(leaf,patina);pen(leaf,cut,5.8);pen(leaf,gold,2.6);
        pen('M0 -12Q-3 -24 -11 -34Q-5 -32 0 -27Q5 -34 11 -34Q2 -24 0 -12Z',bronze);
      });
      circle(0,0,11,cut);circle(0,0,9,gold,2.4);circle(0,0,3.8,gold);
    });
  },true);

  // The pavement has a continuous vine beneath the outer fillet. One
  // cutting runs into the next at the tangent of the eighth-circle arc.
  cell(2,2,512,()=>place(256,256,0,1,1,()=>{
    circle(0,0,241,cut,3.3);
    circle(0,0,234,bronze,2);
    circle(0,0,226,patina,4.2);
    const coil='M-80 -193.14C-57 -202.67 -42 -208 -24 -208C2 -208 20 -186 22 -163C24 -129 -12 -116 -32 -135C-58 -161 -11 -188 0 -161Q3 -148 -14 -153';
    const tendril='M-24 -208C12 -208 49 -205.98 80 -193.14';
    const shoot='M-5 -49C-35 -67 -44 -104 -8 -116C31 -131 56 -142 54 -173Q51 -191 36 -189Q24 -187 31 -177';
    for(const [color,width] of [[cut,5.6],[bronze,2.3]]){
      wheel(8,()=>pen(coil+tendril+shoot,color,width));
    }
    wheel(8,()=>{
      pen('M-32 -157C-31 -171 -13 -176 -4 -164C-19 -170 -11 -151 -25 -146Q-20 -152 -32 -157Z',patina);
      circle(-14,-153,3.7,bronze);
      pen('M-25 -127C-46 -140 -47 -112 -45 -93Q-47 -106 -35 -116Q-37 -107 -28 -104Q-22 -121 0 -122Q-9 -127 -25 -127Z',patina);
      pen('M-45 -102Q-43 -129 -22 -123L-5 -123',bronze,2.3);
      pen('M25 -128Q39 -122 41 -104Q55 -125 48 -143Q38 -130 25 -128Z',patina);
      pen('M42 -116Q42 -132 49 -140M10 -199Q28 -194 38 -198',bronze,2.2);
      pen('M-31 -76Q-25 -103 -8 -105C9 -106 21 -93 16 -78Q12 -64 -2 -68Q-13 -73 -6 -82Q-3 -86 2 -82',patina,4.2);
      pen('M-11 -57Q-13 -65 -21 -69Q-12 -66 -7 -60Q-3 -54 2 -52Z',bronze);
      circle(0,-218,2.7,bronze);
    });
    circle(0,0,46,patina,3.5);circle(0,0,40,cut,2.5);
    wheel(8,()=>{
      pen('M0 -12Q-20 -26 0 -35Q20 -26 0 -12Z',bronze,2.3);
    },turn/16);
    circle(0,0,9,cut,3.5);
  }));

  const texture=new T.CanvasTexture(sheet);
  texture.anisotropy=4;
  return texture;
}
