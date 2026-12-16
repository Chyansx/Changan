// The three channels are masks for gilt, secondary inlay and recesses.
// CanvasTexture flips the rows on upload. Cell addresses start at lower left.
function chongmingInlay(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1536;
  const p=sheet.getContext('2d');
  p.fillStyle='#000';p.fillRect(0,0,1536,1536);
  p.lineCap='round';p.lineJoin='round';
  const gold='#f00',brass='#ae0000',thread='#690000';
  const silver='#00cf00',ground='#006500',silk='#003800';
  const cut='#0000dc',shade='#000081',wash='#000048';
  const turn=2*Math.PI,paths=new Map();
  function frame(x,y,sx,sy,a,paint){
    p.save();p.translate(x,y);p.rotate(a);p.scale(sx,sy);
    paint();p.restore();
  }
  function cell(x,y,paint){
    p.save();p.translate(512*x+256,512*(2-y)+256);
    p.beginPath();p.rect(-256,-256,512,512);p.clip();
    paint();p.restore();
  }
  function mirror(paint){
    paint();frame(0,0,-1,1,0,paint);
  }
  function radial(n,paint){
    p.save();
    for(let i=0;i<n;i++){paint(i);p.rotate(turn/n)}
    p.restore();
  }
  function path(d,c,w=0){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    const shape=paths.get(d);
    if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke(shape)}
    else{p.fillStyle=c;p.fill(shape)}
  }
  function wire(d,w,c=gold,edge=cut){
    path(d,edge,1.51*w);path(d,c,w);
  }
  function ring(x,y,r,c,w=0){
    p.beginPath();p.arc(x,y,r,0,turn);
    if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke()}
    else{p.fillStyle=c;p.fill()}
  }

  // A. A long split lotus, two recurved petals and a couched hem.
  cell(0,0,()=>{
    wire('M-200 225H200',4.7,brass,shade);
    path('M-198 216H-104Q-57 216 -34 201 M198 216H104Q57 216 34 201',ground,2.8);
    mirror(()=>{
      wire('M0 185C3 129 48 102 48 35C48 -25 10 -82 0 -163',6.9,gold,shade);
      path('M0 147C8 101 34 65 33 28Q31 -16 9 -70Q26 15 0 65Z',thread);
      path('M8 109Q54 17 9 -71 M58 24Q49 -53 16 -112',brass,2.7);
      wire('M14 159C35 108 53 85 90 85C138 85 142 129 199 101Q179 188 121 198C73 206 68 142 104 135C130 130 137 165 115 168',7.1,gold,shade);
      path('M34 148C84 65 118 121 165 123Q145 126 130 121Q73 99 34 148Z',brass);
      path('M174 132Q155 183 123 184C98 187 91 153 112 151 M74 177Q57 133 92 118',silver,3.2);
      path('M0 196Q28 181 43 153Q37 192 77 203C41 193 37 208 0 212Z',brass);
      path('M0 201C42 174 45 140 75 131 M145 172Q181 142 185 116',gold,3.1);
      path('M63 72Q73 31 69 -1Q80 30 88 43C96 55 79 69 63 72Z',ground,3);
      path('M68 65Q84 37 70 7 M101 77Q123 83 142 99',brass,2.4);
      for(const [x,y,r] of [[61,85,3],[96,68,2.5],[182,191,4],[193,176,2.6]])ring(x,y,r,brass);
    });
    path('M0 -92Q-16 -35 0 32Q16 -35 0 -92Z',gold,3.6);
    path('M0 -57V-7 M0 -180V-198',silver,3.2);
    path('M0 207L-16 182L0 151L16 182Z',gold,4.1);
    ring(0,182,5,silver);
  });

  // B. The carpet's running border carries four buds per repeat.
  cell(1,0,()=>{
    mirror(()=>{
      path('M210 -268V268',wash,48);
      path('M239 -268V268 M182 -268V268',brass,2.3);
      path('M232 -268V268 M188 -268V268',thread,1.4);
      path('M174 -268V268',shade,3.6);
      for(const y of [-192,-64,64,192])frame(210,y,1,1,0,()=>{
        path('M0 60V30C-19 5 -14 -4 0 -32C14 -4 19 5 0 30 M0 -33V-60',ground,2.6);
        path('M0 27Q-18 17 -16 -17Q-5 -1 0 1Q5 -1 16 -17Q18 17 0 27Z',thread,2.4);
        path('M0 14Q-7 4 0 -11Q7 4 0 14Z',brass,1.7);
        path('M-9 39L0 49L9 39 M-6 -32L0 -46L6 -32',ground,2.5);
        ring(0,39,2.5,brass);ring(0,-55,1.9,gold);
      });
      for(const s of [-1,1])frame(0,0,1,s,0,()=>{
        path('M0 202C23 134 122 162 122 88Q122 32 161 0 M0 221C57 191 144 191 157 94',wash,5);
        path('M9 181C47 134 113 149 114 85Q115 39 135 24',silk,2.3);
        path('M153 196Q127 156 99 184C78 208 117 227 124 204Q126 193 115 197 M84 198Q57 214 57 235',shade,2.9);
        path('M147 222Q113 234 94 218Q103 241 147 222Z',silk);
      });
    });
    radial(8,i=>{
      frame(0,0,1,i%2 ? .78 : 1,0,()=>{
        path('M0 -143C-5 -102 -53 -94 -24 -62Q-7 -45 0 -21Q7 -45 24 -62C53 -94 5 -102 0 -143Z',wash,5.2);
        path('M0 -119Q-49 -63 0 -56Q49 -63 0 -119Z M0 -95V-65',silk,2.5);
        path('M-12 -47Q0 -32 12 -47 M0 -110L4 -95L0 -88L-4 -95Z',ground,1.7);
      });
    });
    ring(0,0,24,shade,4);ring(0,0,14,silk,2.6);
    for(const y of [-256,256])frame(0,y,1,1,0,()=>{
      path('M-49 0Q-8 -7 0 -27Q8 -7 49 0Q8 7 0 27Q-8 7 -49 0Z',wash,3);
      path('M-22 0L0 -11L22 0L0 11Z',silk,2.1);
    });
  });

  // C. Quiet damask between a pair of continuous stitched selvedges.
  cell(2,0,()=>{
    mirror(()=>{
      path('M239 -268V268 M224 -268V268',thread,2.4);
      path('M233 -268V268 M218 -268V268',shade,3.3);
      for(const y of [-128,128])frame(0,y,1,1,0,()=>{
        path('M210 104C178 63 135 59 137 -5C139 -57 201 -74 201 -37C201 -14 171 -17 180 -35',ground,3.2);
        path('M143 30Q125 2 127 -49Q103 -2 143 30Z M171 52Q173 21 209 6Q184 32 190 49Z',wash);
        path('M149 -2Q158 -31 183 -8C210 18 209 36 207 59 M149 -65Q185 -99 210 -91',silk,2.4);
        path('M160 -63Q161 -107 198 -112Q169 -86 160 -63Z',ground,2);
        path('M189 97L202 117L203 104Z',thread);
        ring(206,-70,3,thread);
      });
    });
    for(let j=-2;j<=2;j++){
      for(const x of j%2?[-75,75]:[0])frame(x,j*128,1,1,0,()=>{
        path('M0 -78Q-5 -42 -53 0Q-5 42 0 78Q5 42 53 0Q5 -42 0 -78Z',wash,3.1);
        path('M0 -51Q-58 0 0 51Q58 0 0 -51Z M-20 7Q-8 6 0 25Q8 6 20 7',silk,2.7);
        path('M0 -32Q-11 -13 0 -3Q11 -13 0 -32Z',ground,2.4);
      });
    }
  });

  // D–F. The dies share a narrow stepped rim and four sunken corners.
  function die(x,paint){
    cell(x,1,()=>{
      wire('M-231 -231H231V231H-231Z',10,brass);
      path('M-240 -240H240V240H-240Z',ground,3);
      radial(4,()=>{
        path('M-212 0V-160H-164V-212H0',cut,10);
        path('M-210 0V-158H-161V-210H0',silver,4.4);
        path('M-178 -178H-210V-210H-184V-194H-194',brass,7.7);
        path('M-229 -53L-216 -40V40L-229 53Z',shade);
        ring(-224,0,5,gold);
      });
      paint();
    });
  }
  die(0,()=>{
    mirror(()=>{
      wire('M12 174H131Q178 174 178 126V-120H145V-62H119V-147H82Q26 -94 32 -12V80Q32 141 93 137',17.4);
      path('M186 -123L153 -149L162 -102Z M92 -137Q27 -40 54 22Q59 -84 110 -93Z',brass);
      wire('M67 94Q84 126 115 105Q145 82 144 27V-22L113 0L111 47Q109 80 88 72Q69 65 88 39',13.2,brass);
      path('M55 46Q108 2 94 -46L69 -21 M49 78V109L75 122',silver,6.9);
      path('M145 142L162 105 M56 -164L23 -131V-91',ground,7);
      ring(80,-68,8,cut);
    });
    wire('M0 -188V138 M-27 -162L0 -187L27 -162 M-27 120L0 153L27 120',10.7,brass);
    path('M0 -97L-14 -49L0 -21L14 -49Z',silver);
  });
  die(1,()=>{
    ring(0,0,180,cut,24);ring(0,0,180,brass,13);
    ring(0,0,163,ground,4.7);
    radial(4,()=>{
      path('M-63 -190H-143V-151H-191V-76 M-161 -89L-120 -121L-92 -161',brass,9.4);
      path('M-122 -133L-121 -181L-87 -181Z',ground);
      ring(0,-179,7,silver);
    });
    radial(2,()=>{
      wire('M-145 4C-66 3 -93 -91 -12 -91Q44 -91 91 -49Q123 -23 146 -5',15.3);
      wire('M-121 -54Q-79 -132 -21 -132H55L87 -98H34',11.7,brass);
      path('M-138 -19Q-111 -25 -99 -54 M71 -27L110 0L76 17',silver,6.3);
    });
    ring(0,0,57,cut,25);ring(0,0,57,gold,13);
    ring(0,0,38,ground,6.1);
    path('M0 -30Q-36 0 0 30Q36 0 0 -30Z',brass);
    ring(-7,-12,6,silver);
  });
  die(2,()=>{
    radial(4,()=>{
      wire('M-180 -13V-126H-132V-179H-19Q55 -179 55 -113V-80H-23V-119H8',17.8,brass);
      wire('M-144 29V-76Q-144 -142 -76 -142H-54V-91Q-54 -47 -11 -47',12.4);
      path('M-122 -13Q-124 -98 -81 -114Q-105 -58 -99 -30Z',silver);
      path('M-115 4Q-119 -47 -87 -72 M-144 -32L-166 -8',cut,6.8);
      ring(-82,-87,7.5,gold);
      path('M-33 -6L-21 -32L17 -8L-5 -13Z',brass);
    });
    ring(0,0,9,silver);
  });

  // G. Compose in the physical proportions of the horizontal plaque.
  cell(0,2,()=>frame(0,0,1,1.084/.572,0,()=>{
    wire('M-237 -119H237V119H-237Z',4.6,brass);
    path('M-230 -111H230V111H-230Z',ground,1.9);
    mirror(()=>{
      path('M155 104H221V49H201V86H176V75H188 M213 97H193V64H161',shade,4.6);
      path('M155 104H221V49H201V86H176V75H188 M106 -104H221V-101 M222 -76V-49H201L211 -61',brass,2.5);
      wire('M21 18C43 -72 121 -26 218 -93C191 -34 132 -22 87 -12Q44 -1 29 32',5.4);
      path('M44 -4C87 -42 152 -32 202 -76Q173 -40 94 -24Q63 -17 44 -4Z',brass);
      path('M69 -7Q181 -34 207 -68 M184 -57L188 -44 M160 -46L162 -34 M133 -36L134 -24',silver,2.3);
      for(let i=0;i<3;i++)frame(0,23*i,1-.119*i,1,0,()=>{
        wire('M36 31Q61 1 104 -6Q171 -15 195 -39Q173 -3 119 5L76 13Q59 17 46 32',3.1,brass);
        path('M66 13Q80 4 108 0L156 -12 M134 -7L148 -17',ground,1.8);
      });
      wire('M63 82Q116 74 143 39C177 -3 195 21 188 42Q178 61 160 47Q151 35 169 31',4.5);
      path('M99 -70Q60 -67 36 -39Q46 -65 72 -77L94 -92Q89 -77 80 -74Z',brass);
      path('M128 -61Q46 -63 30 -21 M57 91H115L141 66',ground,2.7);
    });
    wire('M0 -92Q-45 -20 0 67Q45 -20 0 -92Z M-38 42L0 92L38 42',4.9);
    path('M0 -57Q-22 -12 0 29Q22 -12 0 -57Z',silver,2.4);
    ring(0,-11,5.1,brass);
  }));

  // H. 3.5:1 pilaster. Keep the tendril continuous across both ends.
  cell(1,2,()=>frame(0,0,3.5,1,0,()=>{
    mirror(()=>{
      path('M64 -264V264',brass,1.5);
      path('M59 -264V264',cut,2.7);
    });
    wire('M0 270V250C0 230 -21 225 -21 192C-21 149 21 107 21 64C21 31 0 26 0 6V-6'+
      'C0 -26 -21 -31 -21 -64C-21 -107 21 -149 21 -192C21 -225 0 -230 0 -250V-270',3.7,brass);
    for(let i=0;i<4;i++)frame(0,192-128*i,i%2?-1:1,1,0,()=>{
      wire('M-17 35C-6 1 43 6 46 -38Q47 -57 33 -55Q19 -52 29 -37Q35 -33 36 -43',2.9);
      path('M-18 24Q-20 -12 8 -26Q14 -11 -5 1Q8 -7 22 -4Q-8 12 -18 24Z',brass);
      path('M-17 24Q-6 -14 14 -24 M-7 12Q18 4 32 -9',silver,1.3);
      path('M-18 40Q-41 21 -42 -11Q-30 -5 -27 12Q-26 -13 -49 -35Q-53 4 -43 23Q-31 41 -18 40Z',brass);
      path('M-18 40Q-45 22 -46 -24 M-33 25Q-48 20 -52 5',gold,2.1);
      path('M-7 47Q29 22 35 1Q34 26 19 34Q35 30 44 18Q35 42 -7 47Z',ground);
      path('M-1 45Q27 33 37 16 M-35 -19Q-44 -34 -42 -50',brass,1.8);
      ring(47,6,2.4,silver);ring(-36,-31,1.9,gold);
    });
  }));

  // I. Fine stone cuts open into four large, unfilled diamond facets.
  cell(2,2,()=>{
    radial(4,()=>{
      path('M-238 0V-238H0 M-229 -42V-229H-42',shade,1.9);
      path('M-224 0L0 -224 M-210 0L0 -210',cut,2.5);
      path('M-218 0L0 -218 M-160 -139L-139 -160',thread,1.5);
      path('M-224 -53L-53 -224 M-224 -61L-61 -224 M-223 -223L-143 -143',shade,1.8);
      path('M-211 -211L-151 -185L-144 -144L-185 -151Z M-205 -141L-176 -137L-209 -163Z',wash,2.1);
      path('M-148 -148L-173 -167L-190 -190L-167 -173Z',ground,1.6);
      path('M0 -197L-22 -117L0 -24L22 -117Z M0 -197V-24 M-22 -117L-67 -84L-24 -18',shade,2.3);
      path('M-17 -113L0 -52L17 -113 M-83 -83L-15 -15 M-27 -95L-56 -83L-29 -42Z',ground,1.65);
      path('M0 -190V-122 M0 -47V-30 M-71 -71L-42 -42',brass,1.52);
      path('M-28 0L0 -28 M-16 0L0 -16',cut,2.5);
    });
  });
  const atlas=new T.CanvasTexture(sheet);
  atlas.generateMipmaps=true;
  atlas.minFilter=T.LinearMipmapLinearFilter;
  atlas.anisotropy=4;
  return atlas;
}
