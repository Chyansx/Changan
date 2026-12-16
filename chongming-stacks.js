// Cut the load-bearing shaft and the drum on the same four diagonals.
// The exposed narrow arrises carry the clips between the broad seal faces.
function chongmingStacks(work){
  const {put,geo,mat,patch,surfaceGeometry}=work;
  const {PI,sin,cos}=Math;
  const iron=0x242a36,patina=0x424039,brass=0xb28349,gold=0xe1bb79;
  const z=14.86,quarter=PI/2;
  function casting(name,cut,profile){
    const xyz=[],uv=[],idx=[];
    function ring([r,y]){
      return [[-cut,1],[cut,1],[1,cut],[1,-cut],[cut,-1],[-cut,-1],[-1,-cut],[-1,cut]]
        .map(([u,v])=>[u*r,y,v*r]);
    }
    // Each change in slope is a hard cast edge, including the returns.
    const rings=profile.map(ring);
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      for(let i=0;i<8;i++){
        const k=xyz.length/3,l=(i+1)%8;
        xyz.push(...a[i],...a[l],...b[l],...b[i]);
        uv.push(0,0,1,0,1,1,0,1);
        idx.push(k,k+1,k+2,k,k+2,k+3);
      }
    }
    for(const end of [0,rings.length-1]){
      const k=xyz.length/3;
      for(const [x,y,z] of rings[end]){xyz.push(x,y,z);uv.push(x,z)}
      for(let i=1;i<7;i++){
        if(end)idx.push(k,k+i,k+i+1);else idx.push(k,k+i+1,k+i);
      }
    }
    geo[name]=surfaceGeometry(xyz,uv,idx);
  }
  casting('sealStackStone',.75,[
    [3.256,2.147],[3.295,2.199],[3.295,2.315],[3.213,2.387],[3.173,2.387],
    [3.173,2.448],[3.095,2.497],[3.048,2.572],[3.048,3.707],
    [3.113,3.796],[3.161,3.816],[3.161,3.861],[3.226,3.89],[3.226,3.99]
  ]);
  casting('sealStackBelt',.75,[
    [3.145,3.976],[3.224,4.015],[3.224,4.067],[3.185,4.098],
    [3.185,4.446],[3.246,4.49],[3.246,4.524],[3.179,4.55]
  ]);
  casting('sealStackCore',.91,[
    [2.55,4.525],[2.55,4.679],[2.51,4.747],[2.32,4.747],
    [2.32,37.125],[2.483,37.125],[2.55,37.207],[2.55,37.48]
  ]);

  // Carved waves diminish at the joints between stones. Each crest has a
  // long shallow flank below it and a short, steeper cut into the next wave.
  patch('sealStackTide',64,4,(u,v)=>{
    const t=1-2*u,envelope=1-t*t;
    const swell=.192*sin(PI*(1.85*t-.13))+.056*sin(PI*(3.7*t+.22));
    const ridge=[-.012,.021,.05,.059,-.012][v*4];
    return [t,envelope*swell+.119*(v-.5),ridge*envelope-.008*t*t,1-u,v];
  },false);

  // Seven bays, read from the foot up. Equal letters form one heavy slab.
  // The smaller punches are blank (.), engraved (:), bronze (+) or gilt (*).
  // A pair of vertical slots (|) leads the eye up the inside of the pier.
  const courses=[
    'aabcccd','aab++dd','ee+*+dd','ee.:fff','ggabbcc', // 4.77
    'ggabbcc','ddaeecc','ddaeebb','ddaffbb','ccaffdd',
    'ccaggdd','ccagg|d','bbeff|d','bbeffcc','bbeaacc',
    'ddaacgg','ddaacgg','ffbc|dd','ffbc|+*','aa.:++*', // 13.92
    'aacd+*+','bbcd.**','bbcd:+.','eefffdd','eeaccdd',
    'g:accee','gga..ee','dd+*+..','d.+:+**','bc..a++', // 20.02
    'bccaa..','eeffggg','+e:fggg','.+:++:d','bb.+**d',
    'bb.*+*+','aa.++.*','aadd::+','c:ddb++','cc+*.**', // 26.12
    '.+*+::e','b.+:gge','bbfagge','ddfa.cc','ddfaacc',
    'ee:bbdd','eeabbdd',':caa.++','gccff+.','gccffbb',
    'aaccdbb','aaggddd','bbggeee'
  ];
  const slabs=[
    [2.555,0x303441],[2.699,0x272d39],[2.496,0x37383c],[2.815,0x2b3138],
    [2.615,0x4b4541],[2.744,0x313a43],[2.58,0x202533]
  ];
  const pitch=.61,punches=[2.663,2.846,2.726,2.579,2.927];
  for(const side of [-1,1]){
    const x=side*15.26;
    put('sealStackStone',x,0,z,1,1,1,0x70767c,mat.stoneHall,PI/4);
    put('sealStackBelt',x,0,z,1,1,1,0xcd9959,mat.gilt,PI/4);
    put('sealStackCore',x,0,z,1,1,1,0x161c28,mat.steel,PI/4);
    // Local u runs along a face. Depth is measured from the axis, so
    // punches of different heights are all seated in the same solid core.
    function face(yaw){
      const c=cos(yaw),s=sin(yaw);
      return (shape,u,y,r,w,h,d,color,kind,roll=0)=>
        put(shape,x+c*u+s*r,y,z-s*u+c*r,w,h,d,color,kind,yaw,roll);
    }
    for(let f=0;f<4;f++){
      const yaw=f*quarter+PI/4,front=cos(yaw)>0,inside=sin(yaw)*side<0;
      const lay=face(yaw),corner=face(f*quarter);
      for(let j=0;j<7;j++){
        const lift=j-3;
        lay('sealStackTide',0,3.142+.133*lift,3.048,2.257,1+.062*lift,1,
          j===4?0x94918a:0x80868a,mat.stoneHall);
      }
      // The belt is scarfed at the corners, above a square stone cartouche.
      corner('plate',0,3.139,3.806,.782,.782,.136,0x555b63,mat.stoneHall,PI/4);
      corner('plate',0,3.139,3.873,.579,.579,.084,0x848783,mat.stoneHall,PI/4);
      corner('box',0,3.139,3.914,.391,.391,.039,patina,mat.glyph);
      corner('plate',0,4.27,3.98,.253,.459,.072,0x8e6036,mat.gilt);
      for(const j of [-1,1]){
        corner('shield',0,4.27+j*.128,4.023,.082,.082,.061,gold,mat.gilt);
        lay('stile',j*2.264,4.27,3.194,.046,.371,.056,0x8d623c,mat.gilt);
      }
      // Recessed corner straps, gripped at irregular course boundaries.
      corner('stile',0,20.942,3.158,.214,32.52,.143,patina,mat.steel);
      for(const row of [1,4,9,13,17,23,26,31,37,42,48,51]){
        const y=4.77+pitch*row;
        corner('plate',0,y,3.271,.418,.527,.227,0x393737,mat.steel);
        corner('rail',0,y-.124,3.389,.457,.063,.065,front?0x946a42:patina,mat.gilt);
      }

      const mirror=inside===front?-side:side;
      const grid=courses.map(row=>row.split(''));
      for(let j=0;j<grid.length;j++)for(let i=0;i<7;i++){
        const mark=grid[j][i];
        if(!mark)continue;
        const large=mark>='a'&&mark<='g';
        let cols=1,rows=1;
        if(large)while(grid[j][i+cols]===mark)cols++;
        if(large||mark==='|'){
          while(j+rows<grid.length&&grid[j+rows].slice(i,i+cols).every(v=>v===mark))rows++;
        }
        for(let k=0;k<rows;k++)grid[j+k].fill('',i,i+cols);
        const u=mirror*pitch*(i+cols/2-3.5),y=4.77+pitch*(j+rows/2);
        const w=pitch*cols-.027,h=pitch*rows-.026;
        // Step the outboard courses back into the corner straps.
        const shoulder=i===0||i+cols===7;
        function seat(r,color,kind){
          const shape=h>2*w?'stile':w>2*h?'rail':'plate';
          lay(shape,u,y,(r+2.271)/2,w,h,r-2.271,color,kind);
        }
        if(large){
          const [depth,color]=slabs[mark.charCodeAt(0)-97];
          const r=depth-(shoulder ? .11 : 0);
          seat(r,color,mat.steel);
          if(rows>=3){
            const edge=u+mirror*(w/2-.084);
            lay('stile',edge,y,r,.062,h-.139,.064,patina,mat.steel);
            for(const sign of [-1,1]){
              lay('plate',edge,y+sign*(h/2-.171),r+.023,.114,.164,.081,0x665039,mat.steel);
            }
          }
          continue;
        }
        if(mark==='|'){
          seat(2.751,iron,mat.steel);
          lay('stile',u,y,2.765,.208,h-.208,.129,patina,mat.steel);
          lay('stile',u,y,2.824,.092,h-.259,.067,0x111926,mat.steel);
          if(inside&&front)lay('stile',u,y+.058,2.856,.046,h-.417,.039,0x3e95ff,mat.aqua);
          for(const sign of [-1,1]){
            lay('rail',u,y+sign*(h/2-.083),2.772,w,.117,.173,0x705434,mat.gilt);
          }
          continue;
        }
        // Strong gold is concentrated on the faces opening onto the court.
        // On the outside the same seals survive as blackened impressions.
        const warm=mark==='+'||mark==='*',bright=mark==='*';
        const gilt=warm&&(inside||(j<4&&!front)||(j>=27&&i<3));
        const phase=(i+2*j+f+(side>0?1:0))%5;
        const r=punches[phase]-(shoulder ? .16 : 0);
        const color=gilt?(bright?gold:brass):warm?0x534636:0x35383e;
        seat(r,color,gilt?mat.gilt:mat.steel);
        if(mark!=='.'&&phase!==3){
          const ink=gilt?(bright?0xffdf97:0xd2a566):warm?0x796042:0x48484b;
          lay('box',u,y,r-.011,.481,.481,.076,ink,mat.glyph);
        }
      }
    }
  }
}
