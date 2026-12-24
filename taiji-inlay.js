// Carving and thread masks share a single R8 texture. Coordinates use local
// units of the craft, metres on the stone, cloth widths at the hem. The
// drawings stay registered to the material through bends in the fabric.
function taijiInlay(T){
  const sheet=document.createElement('canvas'),size=2048;
  sheet.width=sheet.height=size;
  const g=sheet.getContext('2d',{alpha:false,willReadFrequently:true});
  g.fillStyle='#000';g.fillRect(0,0,size,size);
  g.lineJoin='round';g.lineCap='round';
  function slot(x,y,w,h,s,draw){
    g.save();g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();g.scale(s,s);
    draw();g.restore();
  }
  function line(trace,width,tint='#fff'){
    g.strokeStyle=tint;g.lineWidth=width;g.stroke(new Path2D(trace));
  }
  function fill(trace,tint='#fff'){
    g.fillStyle=tint;g.fill(new Path2D(trace),'evenodd');
  }
  function mirror(draw){
    g.save();draw();g.scale(-1,1);draw();g.restore();
  }

  // Two meeting streams in the nave. Cut each gilded spline into the
  // paving before drawing its two thin fillets. Leave the carpet quiet.
  slot(0,0,1024,2048,100,()=>{
    const sweep='M9.09 .38 C7.91 2.42 4.781 2.94 3.814 7.486 C2.952 11.57 3.696 17.106 3.438 20.91';
    line(sweep,.245);
    line('M9.04 .79 C7.846 2.712 5.213 3.341 4.014 7.951 C3.38 10.44 3.907 17.67 3.718 20.91',.041);
    fill('M9.164 .248 Q8.788 1.854 6.882 3.251 Q4.474 5.02 3.63 7.893 Q4.463 4.907 5.864 3.936 Q8.264 2.067 9.164 .248');
    for(const z of [2.426,8.466,14.506]){
      g.save();g.translate(0,z);
      line('M9.176 0 Q7.785 2.347 5.689 3.594 Q4.57 4.513 3.758 6.826',.171);
      fill('M9.164 -.029 L9.164 .932 Q8.311 2.122 6.916 2.818 Q8.12 1.672 9.164 -.029');
      line('M9.101 1.496 C7.89 3.351 6.52 3.409 5.468 4.537',.082);
      line('M9.05 2.539 C8.273 3.427 7.853 3.414 7.159 3.914',.041);
      g.restore();
    }
    line('M8.806 4.651 C8.204 7.533 6.19 10.473 4.647 12.137',.063);
    for(const [x,w] of [[2.403,.061],[2.548,.026],[9.217,.133],[9.411,.041],[9.573,.054],[9.732,.027]]){
      line('M'+x+' -.1 V20.69',w);
    }
  });

  // Inferred name on the recessed plaque. This strip shares the area
  // hidden under the centre of the carpet. Keep it out of the stone UVs.
  slot(8,8,186,414,1,()=>{
    g.fillStyle='#fff';
    g.textBaseline='alphabetic';g.textAlign='left';
    g.font='bold 119px KaiTi, STKaiti, FangSong, serif';
    for(const [i,ch] of [...'太極宮'].entries())signCharacter(g,ch,93,82+126*i,125);
  });

  // Use the rest of the column under the carpet for the furniture.
  // The brocade has a bound rosette, paired leaflets and a second
  // staggered flower. Separate ink weights become different weft yarns.
  slot(8,456,184,184,1,()=>{
    function blossom(x,y,r,n){
      g.save();g.translate(x,y);g.scale(r,r);
      for(let j=0;j<n;j++){
        g.rotate(2*Math.PI/n);
        fill('M0 10 C-16 15 -18 28 -12 32 Q-9 41 0 47 Q9 41 12 32 C18 28 16 15 0 10','#8a8a8a');
        line('M0 14 C-9 19 -11 24 -7 30 Q-4 33 0 40 Q4 33 7 30 C11 24 9 19 0 14',2.3);
        fill('M0 31 Q-8 22 0 17 Q8 22 0 31','#b4b4b4');
        line('M14 26 Q17 31 22 32 M16 31 L20 37',1.7,'#ababab');
        line('M0 49 Q1 54 5 57 Q8 53 12 54 Q17 60 21 54 Q31 46 30 40',2.1,'#bcbcbc');
      }
      g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.lineWidth=2.3;g.strokeStyle='#fff';g.stroke();
      fill('M0 6 Q-1 1 -7 0 Q-1 -2 0 -7 Q2 -1 7 0 Q2 2 0 6');
      g.restore();
    }
    blossom(92,92,.954,8);
    for(const x of [0,184])for(const y of [0,184])blossom(x,y,.494,6);
    g.translate(92,92);
    for(let j=0;j<4;j++){
      g.rotate(Math.PI*.5);
      line('M0 -75 C22 -87 39 -67 55 -59 Q75 -49 75 0',2.3,'#aaaaaa');
      fill('M15 -78 Q36 -91 51 -70 Q33 -72 15 -78 M64 -55 Q80 -54 83 -29 Q73 -38 64 -55','#696969');
      line('M53 -60 Q49 -39 38 -49 Q38 -61 50 -53 M64 -55 Q42 -53 50 -40 Q61 -38 56 -49',1.6);
      line('M60 -62 Q62 -82 77 -75 Q80 -61 60 -62',2.2,'#cdcdcd');
      fill('M-7 -92 Q-14 -78 0 -68 Q14 -78 7 -92 M-24 -87 Q-22 -74 -8 -73 Q-13 -83 -24 -87','#aeaeae');
    }
  });
  // A cut leaf is mirrored across the centre of the hand rest. The
  // trailing line narrows where the palm crosses the crown of the wood.
  slot(8,672,184,512,1,()=>{
    g.translate(92,0);
    mirror(()=>{
      line('M0 481 C12 440 82 425 77 371 C71 323 13 334 22 371 C28 392 53 379 40 365',2.6);
      line('M3 484 C46 442 87 435 84 370 C80 312 25 331 23 288 Q22 260 57 237',1.4);
      fill('M5 453 Q8 416 42 403 Q22 422 5 453 M52 416 Q49 386 67 378 Q66 404 52 416');
      line('M22 410 Q15 394 4 390 M39 401 Q57 407 65 388',2.2,'#b4b4b4');
      line('M0 414 Q14 380 8 355 Q3 319 39 322 M38 322 C73 329 71 288 50 297 Q40 303 52 308',2.4);
      fill('M0 324 Q4 302 18 293 Q21 309 0 324 M29 276 Q47 252 75 277 Q49 270 29 276','#b5b5b5');
      line('M8 284 Q4 219 43 212 C75 205 76 177 54 172 Q44 190 61 184',2.1,'#cccccc');
      fill('M14 244 Q18 194 46 180 Q46 206 14 244 M48 221 Q66 222 71 204 Q70 228 48 221');
      line('M4 224 Q37 154 70 153 Q49 135 32 146 Q7 163 4 224',1.8);
      line('M0 166 Q11 134 32 130 C48 127 68 109 55 89 Q46 84 41 95 Q42 105 52 105',2.3);
      fill('M1 131 Q13 105 5 68 Q30 100 1 131 M18 87 Q46 68 37 31 Q23 43 18 87','#bfbfbf');
      line('M0 23 C0 64 71 47 65 103 M1 52 Q19 36 11 2',1.6);
    });
  });
  // Gilding in the recessed band of the back follows the cut of the
  // joinery. Lay out one alternating repeat in the long direction.
  slot(8,1216,184,800,1,()=>{
    g.translate(92,0);
    for(let i=0;i<5;i++){
      g.save();g.translate(0,80+i*160);
      mirror(()=>{
        line('M0 -80 C0 -48 54 -56 56 -9 C58 26 16 36 23 6 Q31 -6 40 10',5);
        line('M0 -65 Q19 -46 25 -38 Q-1 -29 5 -5 Q-1 44 48 59 Q63 66 68 80',3.8,'#bbbbbb');
        fill('M42 -55 Q65 -52 73 -23 Q64 -38 42 -55 M62 -3 Q60 34 31 35 Q52 11 62 -3');
        fill('M0 36 Q27 49 35 67 Q19 70 0 36 M0 -14 Q27 -5 0 23');
        line('M0 61 V80 M56 41 L69 28',4.1);
      });
      g.restore();
    }
  });

  // One half of a circular court. Its outer scroll follows the edge of
  // the pool. The central gilded chevron continues up the stone stair.
  slot(1024,0,1024,1344,36,()=>{
    g.translate(.21,.36);
    for(const [x,w]of [[.61,.068],[.86,.137],[1.97,.066],[2.171,.119],[2.837,.176]]){
      const path='M0 '+(1.378+x*.261)+' L'+x+' .434 V36.51';
      line(path,w);
    }
    fill('M0 1.558 L.882 .412 L1.422 0 L1.981 0 L0 1.976');
    line('M2.89 1.728 C6.047 5.363 9.397 3.871 14.309 5.307 S21.817 12.972 19.266 17.214 Q17.201 21.219 9.478 22.295 Q4.792 22.703 4.211 27.919 V35.41',.347);
    line('M2.82 2.808 Q5.113 6.219 11.213 6.142 C17.896 6.249 20.558 12.12 17.293 16.748 C14.3 21.038 8.493 20.625 5.518 19.686',.183);
    line('M2.98 3.77 Q4.849 7.283 10.472 6.989 C16.956 6.919 19.941 13.891 14.035 17.148 C10.934 18.844 7.464 17.42 8.301 14.091 Q8.94 11.831 11.998 12.712',.142);
    fill('M3.013 3.346 Q3.179 10.044 7.344 11.828 Q4.139 11.832 3.124 8.472 L3.882 17.497 Q4.773 23.906 12.887 21.462 C8.278 23.016 2.999 22.639 2.976 28.332');
    fill('M15.063 17.231 Q9.968 19.128 8.278 15.607 Q7.331 13.314 9.379 12.583 C7.685 11.941 5.917 13.673 6.719 15.919 Q7.874 20.095 15.063 17.231');
    line('M3.579 36.128 V28.731 Q3.901 23.109 9.678 22.692 C16.322 21.919 19.945 19.557 21.149 12.647',.074);
    for(let i=0;i<3;i++){
      const r=24.678+.28*i;
      g.strokeStyle='#e6e6e6';g.beginPath();g.lineWidth=i===1?.129:.082;
      g.arc(0,7.38,r,-.283,1.275);g.stroke();
    }
    for(let i=0;i<5;i++){
      g.save();g.translate(0,7.38);g.rotate(.151+i*.23);g.translate(24.966,0);
      fill('M-.903 0 Q-.108 -.119 0 -.903 Q.093 -.147 .839 0 Q.119 .156 0 .928 Q-.136 .158 -.903 0');
      fill('M-.413 0 L0 -.371 L.413 0 L0 .371Z','#161616');g.restore();
    }
  });

  // A closed lotus and a descending pair of stems. Each couching line
  // has a second, narrower pass of darker thread beside the gold.
  slot(1024,1344,1024,512,1024,()=>{
    g.translate(.5,0);
    mirror(()=>{
      line('M.361 .517 V.213 Q.361 .171 .338 .157 L.066 .04',.0072,'#e1e1e1');
      line('M.354 .517 V.221 Q.354 .174 .331 .162 L.06 .049',.0024,'#757575');
      line('M.473 .517 V.103 Q.473 .027 .398 .019',.0031,'#a3a3a3');
      fill('M.503 .047 Q.48 .005 .374 .007 Q.121 .008 .053 .107 Q.052 .169 0 .256 V.223 Q.036 .157 .034 .101 Q.035 .082 .112 .047 Q.042 .081 .019 .119 Q.058 .031 .273 .015 Q.108 .029 .037 .084 Q.118 .002 .373 .001 L.503 .002 Z');
      line('M.497 .193 Q.49 .031 .444 .026 Q.205 -.004 .072 .075',.0048);
      line('M0 .027 L.025 .094 Q.012 .101 0 .141',.009);
      line('M0 .189 Q.018 .165 .025 .126',.0027,'#a1a1a1');
      fill('M.064 .132 Q.071 .159 .113 .166 Q.1 .134 .064 .132');
      line('M.043 .076 Q.089 .037 .147 .021',.0058);
      line('M.019 .077 Q.032 .058 .074 .043',.0027);
      fill('M.442 .018 L.496 .086 L.478 .026 Z','#afafaf');
    });
  });

  // Small border repeats. Each repeat has a light and a dark crossing.
  slot(1024,1856,1024,192,1,()=>{
    for(let i=0;i<8;i++){
      g.save();g.translate(i*128+64,96);
      mirror(()=>{
        line('M0 -52 Q15 -12 54 0 Q18 11 0 52',4);
        line('M0 -72 Q19 -26 64 -11 M0 72 Q19 26 64 11',2.5,'#aaaaaa');
        fill('M0 0 Q16 -13 29 0 Q16 12 0 0','#8b8b8b');
        fill('M45 -48 Q64 -46 64 -27 Q47 -31 45 -48 M45 48 Q64 46 64 27 Q47 31 45 48');
      });
      g.restore();
    }
  });
  const raw=g.getImageData(0,0,size,size).data,ink=new Uint8Array(size*size);
  for(let i=0;i<ink.length;i++)ink[i]=raw[i*4];
  sheet.width=sheet.height=1;
  const map=new T.DataTexture(ink,size,size,T.RedFormat);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}
