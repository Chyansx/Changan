// A 3 by 3 atlas of hand-drawn masks. In woven work R marks gold yarn,
// G coloured silk and B the dark outline. Paper uses R for vermilion,
// G for the ruled lines and B for the writing. None of the art is a photo.
function jingweiInlay(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1536;
  const p=sheet.getContext('2d');
  p.fillStyle='#000';p.fillRect(0,0,1536,1536);
  p.lineJoin='round';p.lineCap='round';
  const gold='#f00',brass='#a30000',tea='#630000',blue='#00bf00',ink='#00e',tau=2*Math.PI;
  let seed=2179;
  const next=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  function at(x,y,s,t,a,draw){
    p.save();p.translate(x,y);p.rotate(a);p.scale(s,t);draw();p.restore();
  }
  function field(x,y,draw,height=1){
    at(x*512,(3-y-height)*512,1,1,0,()=>{
      p.beginPath();p.rect(1,1,510,height*512-2);p.clip();draw();
    });
  }
  function path(d,c,w){
    const shape=new Path2D(d);
    if(w){p.lineWidth=w;p.strokeStyle=c;p.stroke(shape)}
    else{p.fillStyle=c;p.fill(shape)}
  }
  function ring(x,y,r,c,w){
    p.beginPath();p.arc(x,y,r,0,tau);
    if(w){p.lineWidth=w;p.strokeStyle=c;p.stroke()}
    else{p.fillStyle=c;p.fill()}
  }
  const both=draw=>{for(const s of [-1,1])at(0,0,s,1,0,draw)};
  function petal(){
    const d='M0 0C-42 -34 -63 -91 0 -162C63 -91 42 -34 0 0Z';
    path(d,tea);path(d,gold,7);
    path('M0 -7C-23 -29 -46 -84 0 -138C39 -92 34 -43 0 -7Z',ink);
    path('M0 -7C-23 -29 -46 -84 0 -138C39 -92 34 -43 0 -7Z',brass,4);
    ring(0,-71,12,gold);ring(0,-71,5,blue);
    ring(0,-102,3,brass);
    path('M-3 -21L0 -47L3 -21Z',gold);
  }
  function bud(){
    petal();
    both(()=>{
      at(6,0,.92,.903,1.08,petal);
      path('M26 -30Q91 -149 167 -96Q113 -110 93 -73M18 -17Q57 0 106 -7',brass,4);
    });
    ring(0,-2,14,gold);ring(0,-2,7,tea);
  }
  // The head of the stitch is confined to the hem. Above it only
  // the two lengths of key fret continue up the folded silk.
  function stripe(hem){
    at(256,0,1,1,0,()=>both(()=>{
      path('M206 -3V'+(hem?'461H111':'515'),gold,9);
      path('M223 -3V'+(hem?'480H120':'515'),brass,3);
      path('M196 -3V'+(hem?'452H137':'515'),tea,3);
      const n=hem?1:2;
      for(let j=0;j<n;j++)at(0,j*256,1,1,0,()=>{
        path('M162 -3V67H117V196H162V259 M162 34H97V218H162 M144 89H163V171H144V113',tea,5);
        path('M77 -2V257 M183 -2V257',brass,2.1);
      });
      if(hem)path('M162 252V317H119V352 M162 284H100V340 M187 251V392 M77 247V340',tea,5);
    }));
  }
  field(0,0,()=>{stripe(true);at(256,473,1.36,1.26,0,bud)});
  field(0,1,()=>stripe(false));

  // Long embroidered panels either side of the dais. Painted contours
  // overlap behind a winding river, with a pair of swifts in the open sky.
  field(1,0,()=>{
    const cloud='M-81 9Q-41 8 -40 -3C-50 -7 -28 -38 -3 -20C14 -65 70 -28 40 -5Q57 -13 76 1H3Q-6 -4 5 -11';
    for(let i=0;i<16;i++){
      const s=.45+next()*.85;
      at(62+next()*387,47+next()*413,s,s*.618,0,()=>path(cloud,tea,2.6));
    }
    ring(281,326,48,brass);ring(281,326,56,gold,2.2);ring(281,326,68,tea,1.5);
    for(const [x,y,a,s]of [[186,352,.18,1],[110,398,-.29,.62],[343,244,-.06,.53]]){
      at(x,y,s,s*.62,a,()=>{
        path('M-76 -20Q-11 -24 4 -1Q20 -39 61 -37Q27 -30 16 -9L10 8L20 21L2 13L-9 24L-7 11Q-27 -12 -76 -20',ink);
        path('M-57 -19Q-20 -17 3 6Q26 -29 56 -35',gold,3.8);
      });
    }
    for(let j=0;j<4;j++)at(256,518+j*82,j%2?-1:1,1,0,()=>{
      const ridge='M-275 95L-218 18L-185 5L-143 -71L-98 -104L-34 2L38 33L76 -17L104 -8L167 -79L209 -63L264 -22';
      path(ridge+'V199H-275Z',['#003f03','#00671a','#007133','#00286b'][j]);
      path(ridge,j%2?brass:gold,3.8);
      for(let k=0;k<8;k++){
        at(-101,12+k*7,1,1,0,()=>path('M-111 24L-64 4L-24 -21L-8 -94L6 -54L40 4L131 58',k%3?tea:gold,1.73));
      }
    });
    for(let j=0;j<9;j++)at(0,771+19*j,1,1,0,()=>{
      path('M30 4Q132 -18 261 0T480 -3',j%3?brass:gold,2.36);
      path('M85 17Q212 -9 310 10',blue,3.49);
    });
    at(256,0,1,1,0,()=>both(()=>{
      path('M198 0V962H0 M214 0V975H0',gold,4);
      path('M224 0V985H0 M191 0V954H0',tea,3);
      for(let j=0;j<23;j++)at(207,18+j*41,.69,.65,0,()=>path('M0 -15L8 0L0 15L-8 0Z',gold));
    }));
    at(256,975,.414,.483,0,bud);
  },2);

  // The principal rug follows the clipped corners of the stone stair.
  // The other four have a long border and a smaller central roundel.
  for(const principal of [false,true])field(principal?1:0,2,()=>{
    function frame(r,c,w){
      const a=512-r;
      const line=principal?'L'+a+' '+(444-r*.53)+'L'+(450-r*.43)+' '+a+
        'H'+(62+r*.43)+'L'+r+' '+(444-r*.53):'V'+a+'H'+r;
      path('M'+r+' '+r+'H'+a+line+'Z',c,w);
    }
    frame(9,gold,5.1);frame(18,ink,6);frame(42,brass,6);frame(51,gold,2.7);frame(56,blue,1.6);
    for(let j=0;j<4;j++)at(256,256,1,1,j*tau/4,()=>{
      for(let k=-8;k<=8;k++){
        if(principal&&(j===2&&Math.abs(k)>6||j===1&&k>6||j===3&&k< -6))continue;
        at(k*25,-226,.93,.91,0,()=>{
          path('M-12 0L0 -11L12 0L0 11Z',gold,3.15);ring(0,0,3.6,k%2?ink:blue);
        });
      }
      at(0,-145,.43,.323,0,bud);
    });
    at(256,256,principal?.616:.695,1,0,()=>{
      for(const [r,c,w] of [[121,brass,5],[113,gold,2],[97,blue,6],[91,brass,3],[43,gold,6],[29,ink,5]])ring(0,0,r,c,w);
      for(let k=0;k<16;k++)at(0,0,1,1,k*tau/16,()=>{
        ring(0,105,4,gold);
        at(0,-36,.21,k%2?.276:.348,0,petal);
      });
      ring(0,0,19,blue);ring(0,0,8,gold);
    });
    for(let j=0;j<4;j++)at(256,256,1,1,j*tau/4,()=>{
      path('M-181 -136V-181H-116L-145 -150L-109 -116L-77 -152',brass,3.2);
      at(-112,-106,.26,.359,-.67,petal);
    });
  });

  // Short, invented municipal records in vertical columns. The three
  // different aspect ratios are for a ledger, a return and a docket.
  const text=[
    ['京兆府錄事呈','朱雀街南石橋','春水新漲橋東','石級二處缺損','請工匠就地量','取舊石依次補','砌復疏橋下渠','以通坊巷之水','所費物料開列','於後謹具案呈','三月十七日錄'],
    ['長安坊市圖記','東西兩市諸坊','橋渠街巷里數','各依方位編次','錄正本一卷','副本二卷','北架第三函','經緯堂收訖'],
    ['校書簿','今收紙三十幅','墨五錠','筆十二管','硯二方','收訖']
  ];
  text.forEach((cols,index)=>field(2,index,()=>{
    const count=cols.length,step=421/count,advance=[49,54,49][index];
    path('M32 40H480V451H32Z M38 45H474V445H38Z',brass,2.1);
    p.textAlign='center';p.textBaseline='middle';
    p.font='35px STKaiti, KaiTi, serif';
    for(let i=0;i<count;i++){
      const x=466-(i+.5)*step,top=i===0?73:98;
      path('M'+(x+step*.5)+' 46V444',blue,1.35);
      Array.from(cols[i]).forEach((ch,j)=>{
        const h=top+j*advance;
        at(x+next()*2-1,h,.91+next()*.14,1.02+next()*.14,.072*next()-.035,()=>{
          p.fillStyle='rgba(0,0,255,'+(.736+.261*next())+')';
          p.fillText(ch,0,0);
        });
      });
      if(i===2)ring(x+step*.39,top+3*advance+12,5,gold,2);
    }
    at(89,393,1.06,1.06,-.054,()=>{
      path('M-31 -31H31V31H-31Z M-26 -26H26V26H-26Z',gold,3.6);
      path('M-18 -19H-7V-2H-17V17H-6 M0 -22V22 M9 -18H19V5H9V-8 M8 17H20',gold,4.43);
      for(let i=0;i<66;i++)ring(next()*62-31,next()*62-31,.42+next()*1.34,'#000');
    });
  }));
  const t=new T.CanvasTexture(sheet);
  t.anisotropy=4;
  return t;
}
