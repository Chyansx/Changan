// Shared working drawings for the two pierced, double-sided lantern signs.
// Distances within a drawing are in the plane of the painted paper. The
// second coordinate runs down the sheet. Heights of the rebates are in
// the same units, so the silhouette and its binding meet at any scale.
function changleShopPatterns(){
  const vine='#6a402b',garnet='#682834';
  const street={id:'changleLotusSign',origin:[2056,5],scale:4,cx:80,cy:82,across:150,layers:[]};
  const food={id:'changleCloudSign',origin:[2212,528],scale:3.04,cx:90,cy:63,across:156,layers:[]};
  function layer(sheet,depth,outline,colors,edge,width=1.3,lettering=false){
    sheet.layers.push({depth,outline,colors,edge,width,lettering});
  }
  // The return folds under itself at the bottom of each shoulder. The
  // centre cusp comes down below both leaves, clear of the iron scroll.
  layer(street,7.3,[[79,43],[111,43,131,44,147,65],[161,84,153,107,130,113],
    [122,116,110,109,99,113],[92,115,83,120,80,126],
    [75,119,68,115,60,113],[45,110,39,117,27,112],
    [5,103,3,81,16,62],[29,47,47,44,79,43]],['#acca86','#d5d389','#997640'],vine,2);
  layer(street,10.7,[[80,45],[113,43,125,48,136,64],[151,83,145,98,127,107],
    [117,112,105,114,100,107],[60,107],[55,114,39,111,30,106],
    [12,96,11,77,24,64],[36,47,51,43,80,45]],['#96c990','#cfe39f','#a6c482'],vine,1.5);
  layer(street,14.5,[[80,44],[100,49,110,42,121,55],[131,66,138,84,129,94],
    [124,101,113,99,108,105],[105,108,103,109,102,111],
    [93,111,85,116,80,121],[76,116,67,111,58,111],
    [56,108,54,106,51,105],[44,100,35,101,30,93],
    [22,80,31,62,39,55],[51,43,64,49,80,44]],['#b2d69e','#fcf7cb','#e1ecac'],vine,1.75,true);
  // A small crested bird turns to look at its raised red wing. Three
  // cheek feathers, the crest and the two quills have different levels.
  layer(street,5.8,[[55,36],[55,23,77,20,93,26],[105,30,112,26,122,19],
    [119,32,110,43,98,46],[77,57,58,50,55,36]],['#d6824f','#ffee78','#ffc74e'],garnet);
  layer(street,8.2,[[75,36],[82,31,97,23,104,6],[111,10,114,22,111,28],
    [106,38,98,40,88,45],[80,46]],['#b53f51','#ae2b4c','#66203c'],garnet,1.8);
  layer(street,9.6,[[77,30],[69,33,67,31,61,36],[63,32],[58,35,55,33],
    [58,29],[53,33,50,32],[55,27],[50,28,49,27],[55,23],
    [52,22],[58,18],[55,15,49,15,46,11],[67,11],
    [74,5,84,10,86,18],[87,22,81,23,79,24],[80,27,85,29,86,29],
    [84,32,80,33,77,30]],['#7399c8','#6c73a4','#806591'],garnet,1.4);
  layer(street,10.3,[[42,8],[57,13,69,4,75,4],[84,2,90,10,88,18],
    [87,19],[84,9,77,8,69,11],[60,14,52,15,42,8]],['#ef5669','#9c2545'],garnet,1.1);
  layer(street,12.6,[[79,20],[87,21,90,25],[85,25,80,26,79,20]],['#fff6a1','#ffc644'],garnet,.8);
  for(const side of [-1,1]){
    const stems=[[31,44],[39,33],[42,31],[44,33],[42,36],[41,36],[36,45]];
    layer(street,6.8,stems.map(([u,v])=>[80+u*side,v]),['#ffd681','#994534'],garnet,1.08);
    const petal=(d,contour,colors)=>layer(street,d,contour.map(row=>
      row.map((p,i)=>i%2?p:80+side*p)),colors,garnet,1.5);
    petal(11.4,[[17,46],[33,41,50,38],[59,38,59,44,66,48],[54,48,49,56,36,55],
      [25,54,19,51,17,46]],['#df5160','#fc9895','#bf334f']);
    petal(15.5,[[2,49],[9,36,22,38,29,31],[32,42,23,52,2,49]],['#e84858','#fa9483','#f87075']);
    petal(17.7,[[1,52],[17,48,31,48,43,42],[41,55,16,62,1,52]],
      ['#f89685','#ed6e7c','#c33353']);
  }
  layer(street,18.6,[[79,56],[61,54,54,44,63,34],[71,35,83,43,83,50],[82,54,79,56]],
    ['#d23a4c','#fc836e','#ffa78d'],garnet);
  layer(street,20.1,[[75,55],[78,52,82,52,85,55],[85,61,74,63,75,55]],['#fc756c','#df4356'],garnet);
  // The steam has three distinct lobes above the roundel, then a fine
  // backward curl below. Their ends wrap around the circular binding.
  layer(food,5.6,[[52,28],[49,22,54,13,65,14],[69,7,77,9,80,9],
    [91,-1,107,4,111,9],[126,5,138,21,129,30],[139,34,127,42,120,41],
    [111,50,106,52,104,52],[68,60],[50,62,41,55,41,43],
    [25,37,24,47,14,43],[4,44,0,38,9,36],[12,31,18,31,21,32],
    [24,23,37,21,42,24],[47,23,51,26,52,28]],
    ['#d1edf9','#eaf8ff','#80b6da'],'#6f90ae',1.06);
  layer(food,8.7,[[116,37],[120,32,125,31,128,32],[137,23,144,28,147,33],
    [151,35,156,35,160,32],[158,42,141,43,137,41],[130,45,121,41,116,37]],
    ['#c7e4ff','#f1faff','#a7c9e7'],'#7c97b6',.88);
  layer(food,8.4,[[11,40],[21,30,30,36,32,30],[37,20,49,23,55,28],
    [65,27,69,34,65,38],[58,42,54,39,51,42],[50,46,50,52,61,57],
    [46,56,43,50,42,42],[33,34,24,45,11,40]],['#c6e3f8','#e1f7ff','#96b6da'],'#819cbc',.97);
  layer(food,7.1,[[35,90],[40,87,46,84,54,86],[59,80,67,78,74,85],
    [82,88,86,93,101,91],[113,90,118,91,123,96],
    [108,92,102,95,93,98],[79,105,69,105,62,98],[55,93,48,88,35,90]],
    ['#b8d6fa','#f3fbff','#98bdde'],'#809ab6',.97);
  layer(food,13.5,[[90,30],[108.2,30,123,44.8,123,63],[123,81.2,108.2,96,90,96],
    [71.8,96,57,81.2,57,63],[57,44.8,71.8,30,90,30]],
    ['#ffe049','#ffca12','#e88018'],'#8c4417',1.51,true);
  return [street,food];
}

// Use the same quadratic and cubic controls for the cut edge and the
// painted border. A single batch carries all the stacked reliefs of a sign.
function changleOutline(path,points){
  path.moveTo(...points[0]);
  for(let i=1;i<points.length;i++){
    const p=points[i];
    if(p.length===6)path.bezierCurveTo(...p);
    else if(p.length===4)path.quadraticCurveTo(...p);
    else path.lineTo(...p);
  }
  path.closePath();
  return path;
}

function changlePanelForms(T,geo){
  const {surfaceGeometry}=surfaceBuilder(T,geo,new Set());
  for(const {id,layers,cx,cy,across,scale,origin:[ox,oy]} of changleShopPatterns()){
    const p=[],uv=[],full=[],low=[],mid=[];
    for(const {depth,outline,lettering} of layers){
      const path=changleOutline(new T.Shape(),outline);
      const steps=path.getPoints(6).map(pt=>[pt.x,-pt.y]);
      const part=hongluPlate(T,{},id,steps,depth,.39);
      const {position,normal}=part.attributes;
      const start=p.length/3;
      for(let j=0;j<position.count;j++){
        const x=position.getX(j),y=-position.getY(j),z=position.getZ(j);
        const u=lettering&&z<0?2*cx-x:x;
        // Negative u marks the hammered copper return. Back faces read
        // normally when the viewer walks around the end of the booth.
        const side=Math.abs(normal.getZ(j))<.74;
        p.push((x-cx)/across,(cy-y)/across,z/across);
        uv.push((side?-1:1)*(ox+u*scale),864-oy-y*scale);
      }
      for(const [arr,indices] of [[full,part.index.array],[low,part.userData.profiles[0][1]],
        [mid,part.userData.profiles[1][1]]]){
        for(const i of indices)arr.push(i+start);
      }
      part.dispose();
    }
    const g=geo[id]=surfaceGeometry(p,uv,full);
    g.userData.profiles=[[32,low],[104,mid]];
  }
}

// Paint the lamp paper in the street atlas. The pair of large characters
// has a pale core inside red-brown brush edges. The cook's round seal uses
// the reverse contrast, with dark ink in two staggered pools of light.
function changlePaintSigns(g){
  g.save();
  g.lineJoin='round';g.lineCap='round';
  function line(d,width,colour){
    g.lineWidth=width;g.strokeStyle=colour;g.lineCap='round';
    g.stroke(new Path2D(d));
  }
  function dot(x,y,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function paint({layers,origin,scale}){
    g.translate(...origin);
    g.scale(scale,scale);
    for(const {outline,colors,edge,width,lettering} of layers){
      const path=changleOutline(new Path2D(),outline);
      const h=outline.flatMap(row=>row.filter((_,i)=>i%2===1));
      const fill=g.createLinearGradient(0,Math.min(...h),0,Math.max(...h));
      colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
      g.fillStyle=fill;g.fill(path);
      g.lineWidth=width;g.strokeStyle=edge;g.stroke(path);
      if(layers===street.layers&&lettering){
        const glow=g.createRadialGradient(81,85,4,81,85,48);
        glow.addColorStop(0,'rgba(255,255,250,.93)');glow.addColorStop(1,'rgba(255,255,248,0)');
        g.fillStyle=glow;g.fill(path);
      }
    }
  }
  function character(x,y,w,h,strokes,large){
    g.save();g.translate(x,y);g.scale(w/100,h/100);
    // Union the edges before painting the cores so that the junctions
    // of the thick brush strokes remain open and readable at street scale.
    if(large)for(const [d,t] of strokes)line(d,t+10.19,'#822c0e');
    for(const [d,t] of strokes)line(d,t,large?'#fff3be':'#8b390f');
    g.restore();
  }
  const [street,food]=changleShopPatterns();
  g.save();paint(street);
  const leaf='#fff6ac',border='#9c5826';
  line('M30 89 Q26 77 40 57 M120 56 Q136 73 131 86 M49 102 Q57 103 60 108 Q71 109 80 118 Q87 110 101 108',1.14,leaf);
  line('M46 110 C21 103 14 86 26 68 M132 100 Q151 82 132 63',1.35,'#fff9b2');
  line('M85 35 C91 32 103 18 105 13 M96 36 Q104 31 108 24',1.09,'#ffdf8e');
  line('M67 15 C79 7 83 15 83 18 M66 24 L59 29 M71 25 L66 31',1.14,'#bddcf6');
  line('M53 30 Q52 38 58 40 M115 32 Q123 33 126 26',1.36,border);
  dot(76.1,18.3,3.24,'#58342c');dot(76.5,18.4,1.94,'#fff8a2');
  dot(77.15,17.82,.54,'#fffce2');
  for(const s of [-1,1]){
    g.save();g.translate(80,0);g.scale(s,1);
    line('M9 53 Q24 54 36 47 M36 49 L53 44',.84,'#ffb49c');
    line('M12 46 Q23 40 26 36',.78,'#fa9c93');
    line('M37 37 L40 33 L43 38 M39 37 L45 32',1.5,'#914231');
    dot(42,33,1.65,'#f4be62');g.restore();
  }
  line('M64 37 Q69 37 73 42 M66 46 Q69 52 77 53',.89,'#ffa69b');
  character(39.97,63.32,31.01,31.45,[
    ['M25 6 Q27 19 26 51 M26 10 Q43 8 62 4',7.4],
    ['M28 24 Q45 22 60 19 M27 39 Q46 36 58 34',5.8],
    ['M5 57 Q48 49 85 46 L90 48',8.4],
    ['M25 55 Q26 79 22 94 L47 75',8.7],
    ['M77 56 Q72 62 60 67',6.9],
    ['M44 53 Q59 78 91 84 L83 87 Q69 86 62 76',8.2]
  ],true);
  character(90.58,62.09,32.56,32.02,[
    ['M50 4 L45 15 M39 15 L41 48 M40 17 L62 14 L60 49 M43 30 L59 29 M41 45 L59 44',5.45],
    ['M21 7 L11 24 L22 24 M28 17 Q23 31 6 46 L29 39 M26 33 L31 47',5.35],
    ['M82 5 Q76 16 71 21 L84 22 M90 15 Q83 29 69 43 L91 37 M87 30 L95 44',5.35],
    ['M50 50 L51 94 L45 90',7.16],
    ['M6 64 Q49 58 92 56',7.4],
    ['M36 65 Q26 81 8 90 M63 65 Q74 79 91 85 L82 85',7.3]
  ],true);
  g.restore();
  paint(food);
  // Inverted heads and tapered channels in the steam above the coin.
  line('M11 39 Q21 31 28 35 C23 28 15 36 20 37 M23 39 C35 38 32 31 27 33 M40 28 C55 24 57 37 43 34 C34 32 40 27 45 31 M44 40 C42 51 54 53 57 53 M49 44 Q47 48 55 51',1.17,'#79a5c9');
  line('M55 23 C54 12 74 15 72 22 C71 29 61 26 64 21 C66 19 70 22 68 23 M116 26 C91 35 89 9 105 9 C118 7 116 19 108 19 C102 18 104 13 108 14 M82 21 Q93 28 102 26 M96 32 Q112 37 128 26',1.33,'#83afd4');
  line('M132 38 Q141 42 150 36 C145 38 138 35 141 33 M58 89 C67 90 69 104 89 98 M71 96 Q83 102 103 94',1.17,'#82a5ce');
  line('M57 18 Q61 13 66 16 M101 6 Q92 6 91 15 M101 22 Q107 27 120 19 M51 38 Q47 36 44 37',.955,'#faffff');
  // Folded corners and the long loop of a noodle around the seals.
  const amber='#c3780d';
  line('M73 37 L75 40 L69 47 L61 47 L67 54 L59 60 L65 63 L61 68 L69 66 M95 35 L100 40 L101 48 L111 42 L115 45 L108 53 L118 50 L115 57 L120 60 L115 63 L120 69 L112 70 L114 77 L108 80 L104 86 L101 83 L90 94',1.26,amber);
  line('M61 74 Q62 65 80 58 M66 81 C61 69 74 65 84 59 M91 49 L108 36 M92 56 L114 47 M98 58 L114 53 M83 56 C51 79 84 105 94 69 M86 59 C62 76 81 96 92 66',1.24,'#ae570f');
  line('M86 58 C57 76 83 102 93 68 M102 50 L112 45 M66 69 L70 65',1.21,'#fff882');
  for(const [x,y] of [[82,49],[98,71]]){
    dot(x-.64,y+.64,14.14,'#eb9d19');dot(x,y,13.83,'#fff89c');
  }
  const rice=[['M25 5 Q19 19 3 32 M23 7 L43 22 M24 22 L28 28',8],
    ['M13 37 L14 94 L27 83 M14 36 L38 31 L37 61 L15 65 M16 50 L36 47',7.2],
    ['M23 65 Q27 78 43 89 M40 66 L34 72',6.2]];
  character(71.47,38.66,20.71,20.33,[...rice,
    ['M50 11 L54 44 M52 11 L89 7 L87 45 M54 27 L86 24 M53 44 L86 41',7.35],
    ['M55 51 L54 91 L67 82 M55 68 L68 61 M75 51 Q66 100 95 85 L94 73 M77 67 L90 56',8.72]
  ],false);
  character(87.18,60.61,21.74,20.57,[...rice,
    ['M46 28 L94 18 M72 6 Q61 106 93 87 L96 73 M51 46 L49 64 L88 58 L89 39',9.01]
  ],false);
  g.restore();
}
