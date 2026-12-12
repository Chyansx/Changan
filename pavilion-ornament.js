/* A nine-cell relief atlas. R is gilding, G is enamel and B is recess.
   Each stamp is drawn once when entering the pavilion, then mip-filtered by
   the GPU. The same motifs appear at different scales in bronze and silk. */
function pavilionOrnament(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;
  const ctx=canvas.getContext('2d');
  const gold='#ff0000',brass='#b60000',jade='#00cf00',cut='#0000ff',ink='#000';
  const pi=Math.PI,full=2*pi;
  ctx.fillStyle=ink;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.lineCap='round';ctx.lineJoin='round';
  function tile(x,y,draw){
    ctx.save();
    ctx.translate(x*512,y*512);ctx.beginPath();ctx.rect(0,0,512,512);ctx.clip();
    ctx.translate(256,256);draw();ctx.restore();
  }
  function frame(x,y,sx,sy,a,fn){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sx,sy);
    fn();ctx.restore();
  }
  function path(d,c,w=0){
    const p=new Path2D(d);
    if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke(p)}
    else{ctx.fillStyle=c;ctx.fill(p)}
  }
  function circle(x,y,r,c,w=0){
    ctx.beginPath();ctx.arc(x,y,r,0,full);
    if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
    else{ctx.fillStyle=c;ctx.fill()}
  }
  function radial(n,fn){
    ctx.save();
    for(let i=0;i<n;i++){fn(i);ctx.rotate(full/n)}
    ctx.restore();
  }
  const mirror=fn=>{for(const s of [-1,1])frame(0,0,s,1,0,fn)};
  function flower(x,y,r,n=8){
    frame(x,y,r/90,r/90,0,()=>{
      radial(n,()=>{
        path('M0 -83 C-4 -69 -37 -63 -23 -39 Q-16 -27 0 -18 Q16 -27 23 -39 C37 -63 4 -69 0 -83Z',cut,7);
        path('M0 -83 C-4 -69 -37 -63 -23 -39 Q-16 -27 0 -18 Q16 -27 23 -39 C37 -63 4 -69 0 -83Z',gold,4.2);
        path('M0 -70 C-3 -60 -26 -56 -15 -41 Q-9 -34 0 -24 Q9 -34 15 -41 C26 -56 3 -60 0 -70Z',jade);
        path('M-8 -45Q2 -33 0 -32L1 -60Q0 -51 -8 -45Z',gold);
        circle(0,-87,2.74,brass);
      });
      circle(0,0,20,cut);circle(0,0,18,gold,4);
      circle(0,0,10,brass);circle(-2,-2,5,gold);
    });
  }
  function vine(){
    path('M0 0 C44 -53 131 -35 125 21 C121 57 69 65 61 30 C56 8 83 -7 96 14 C103 26 93 41 80 32',gold,5);
    path('M12 12 C45 -17 55 -15 72 -16 C48 -4 38 24 12 12Z',brass);
    path('M18 6 C49 -31 87 -27 107 -10 Q64 -30 18 6',gold,1.7);
    path('M28 -22 C54 -54 80 -56 95 -75 C90 -41 73 -30 28 -22',jade);
    path('M44 -24Q85 -46 95 -75 M77 -28 Q103 -34 112 -54 Q110 -37 90 -27',gold,3);
    path('M125 3 C122 -21 180 -82 193 -36 C205 2 160 7 163 -13 Q165 -26 177 -18',gold,4);
    path('M129 13 Q141 -12 162 4 Q146 2 129 13 M112 50 Q151 38 150 10 Q162 46 112 50',brass);
    for(let i=0;i<8;i++)circle(31+i*7.9,56-(i-3)**2*1.1,2.1,gold);
  }
  tile(0,0,()=>{
    for(const s of [-1,1]){
      frame(0,s*193,1,1,0,()=>{
        path('M-256 -39H256 M-256 39H256',gold,6);
        for(let i=-4;i<=4;i++){
          frame(i*64,0,1,1,pi/4,()=>{
            path('M-21 -21H21V21H-21Z',brass,4);
            path('M-11 -11H11V11H-11Z',jade);
            circle(0,0,5,gold);
          });
        }
      });
    }
    mirror(()=>{
      frame(49,-3,1.04,1.18,-.21,vine);
      frame(85,46,.73,-.75,.43,vine);
      flower(222,71,31,7);
    });
    flower(0,0,124);
  });
  tile(1,0,()=>{
    circle(0,0,240,gold,12);circle(0,0,216,brass,4);
    radial(44,()=>circle(0,-226,5.3,gold));
    radial(12,()=>{
      path('M0 -207 Q-11 -181 -41 -174 Q-20 -155 0 -115 Q20 -155 41 -174Q11 -181 0 -207Z',jade);
      path('M0 -207 Q-11 -181 -41 -174 Q-20 -155 0 -115 Q20 -155 41 -174Q11 -181 0 -207Z',gold,5);
      path('M0 -190V-133 M-14 -171L0 -151L14 -171',brass,4);
      circle(0,-111,5,gold);
    });
    flower(0,0,106);
  });
  tile(2,0,()=>{
    for(const side of [-1,1])frame(0,0,1,side,0,()=>{
      path('M-256 184H256 M-256 226H256 M-256 236H256',gold,5);
      for(let j=-4;j<4;j++)frame(32+j*64,0,1,1,0,()=>{
        path('M-32 219Q0 162 32 219M-32 192Q0 140 32 192',brass,4);
        circle(0,214,5,gold);
      });
      mirror(()=>{
        frame(13,88,1.3,.86,.021,vine);
        path('M142 9 Q160 43 191 29 C238 8 214 -33 194 -21 Q172 -9 197 6',gold,4);
      });
    });
    flower(0,0,116,10);
  });
  tile(0,1,()=>{
    mirror(()=>{
      path('M7 252 C15 143 205 154 213 -3 C221 -148 38 -169 68 -232',gold,5);
      for(let i=0;i<15;i++){
        const y=i*24-165,rx=116+69*Math.cos((i-8)*.222);
        path('M8 '+(y+66)+' Q'+rx*.8+' '+(y+34)+' '+rx+' '+y,i%3===0?gold:brass,i%3===0?3.1:1.6);
      }
      frame(86,205,.85,.68,-.67,vine);
      frame(142,-102,.68,.54,-1.971,vine);
    });
    path('M0 -256V256',gold,5);
    flower(0,176,73,8);flower(0,-70,43,8);
  });


  tile(1,1,()=>{
    // Branches seen in silhouette through translucent paper.
    path('M-256 198 Q-101 104 -33 -35 Q-8 -74 122 -141 M-120 93 Q-28 66 80 90 Q141 109 219 32',cut,9);
    path('M-108 76 Q-121 -29 -74 -138 M-18 81Q51 29 67 -42 M104 -128Q167 -114 228 -184 M-31 -29L-40 -111',cut,5);
    for(const [x,y,r] of [[-93,72,16],[-63,-132,23],[-37,-114,11],[12,-67,19],[67,-42,14],
      [131,88,21],[47,83,12],[197,50,14],[208,-165,14],[99,-132,16],[156,-133,9]]){
      frame(x,y,r,r,.1*x,()=>{
        radial(5,()=>circle(0,.7,.577,cut));circle(0,0,.311,gold);
      });
    }
    for(let i=0;i<128;i++){
      const v=i*4-256;
      path('M-256 '+v+'H256','#00002b',.73);
    }
  });
  tile(2,1,()=>{
    for(let i=-4;i<5;i++)for(let j=-4;j<=4;j++){
      frame(i*64+(j%2)*32,j*64,1,1,0,()=>{
        path('M-32 0Q0 -68 32 0 M-27 6Q0 -51 27 6',gold,3.5);
        path('M-21 9Q0 -35 21 9 M-14 12Q0 -22 14 12',brass,3);
        circle(0,10,4,jade);
      });
    }
  });
  tile(0,2,()=>{
    for(const r of [113,120,149,156,225,229,252])circle(0,0,r,gold,1.7);
    radial(16,()=>{
      path('M0 -221C-39 -165 -21 -137 0 -99 C21 -137 39 -165 0 -221Z',gold,2.1);
      path('M0 -211Q-21 -182 0 -162Q21 -182 0 -211',jade);
      path('M0 -217V-143M-12 -190L0 -173L12 -190',brass,1.4);
      flower(0,-239,11,7);
    });
    flower(0,0,105,12);
  });
  tile(1,2,()=>{
    for(let i=-2;i<=2;i++){
      frame(i*128,0,1,1,0,()=>{
        path('M-64 0H64V-147H-29V-51H24V-95 M-64 0V147H29V51H-24V95',gold,13);
        circle(-46,-119,5,jade);circle(46,119,5,jade);
      });
    }
    for(const y of [-222,-191,191,222])path('M-256 '+y+'H256',brass,10);
  });
  tile(2,2,()=>{
    mirror(()=>{
      path('M0 235 C10 133 103 118 93 12 Q83 -66 159 -71 C99 -35 183 77 83 117 Q126 76 119 41 Q112 106 0 235Z',brass);
      path('M0 200 C55 96 6 38 89 42 Q42 66 53 103 Q49 97 50 81',gold,5);
      frame(60,107,.87,.93,-1.27,vine);
      frame(29,-4,1.02,1.02,-1.057,vine);
      circle(18,178,5,gold);
    });
    flower(0,-48,87);
    path('M0 8V209 M0 -118V-247',gold,4);
  });
  const atlas=new T.CanvasTexture(canvas);
  atlas.flipY=false;
  atlas.anisotropy=4;
  return atlas;
}
