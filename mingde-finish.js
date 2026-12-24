// The travel permit is a fictional prop. Stamp the same matrix in reverse
// on the metal face. Keep both in the plaque atlas, using its existing sampler.
function mingdePrint(T,labels){
  const atlas=architecturalPlaque(T,labels),random=cityRandom(913);
  const paper=document.createElement('canvas');
  paper.width=2304;paper.height=864;
  const g=paper.getContext('2d');
  g.fillRect(0,0,paper.width,paper.height);
  g.drawImage(atlas.image,0,0);
  g.textBaseline='middle';g.textAlign='center';
  function matrix(x,y,width,ink,hand){
    g.save();g.translate(x,y);g.scale(hand*width/256,width/256);
    g.strokeStyle=ink;g.lineWidth=11;g.strokeRect(-120,-120,240,240);
    g.lineWidth=4;g.strokeRect(-108,-108,216,216);
    g.fillStyle=ink;g.font='bold 95px STZhongsong, SimSun, serif';
    [...'明德門印'].forEach((c,i)=>signCharacter(g,c,i<2?53:-53,i%2?51:-51,91));
    g.restore();
  }
  g.save();g.translate(1040,24);
  g.fillStyle='#fffdf7';g.fillRect(-6,-6,972,597);
  g.lineWidth=2.3;g.strokeStyle='#a86c4b';g.strokeRect(39,34,882,517);
  g.lineWidth=1.4;g.strokeRect(46,41,868,503);
  g.fillStyle='rgba(147,83,46,.55)';
  for(let x=129;x<810;x+=62)g.fillRect(x,41,1.4,503);
  function line(x,y,str,step,weight,colour){
    g.fillStyle=colour;
    g.font=weight+'px STXingkai, STKaiti, KaiTi, serif';
    for(const c of str){
      g.save();g.translate(x+4*random()-2,y+3*random()-1.5);
      g.rotate(.121*(random()-.5));g.globalAlpha=.807+.19*random();
      signCharacter(g,c,0,0,weight);g.restore();
      y+=step;
    }
  }
  line(864,153,'過所',115,88,'#291c18');
  line(759,90,'右行旅一人',45,46,'#392822');
  line(698,122,'自東都來至長安',43,41,'#392822');
  line(636,96,'隨身書卷三軸',44,45,'#38201b');
  line(574,123,'琴一張茶二封',45,44,'#31241d');
  line(511,95,'勘驗相符',42,43,'#37201b');
  line(450,131,'聽從明德門入城',43,46,'#352721');
  line(388,147,'關津照驗施行',44,43,'#37201b');
  line(262,142,'正月望日',45,46,'#34241c');
  line(204,212,'書吏',47,42,'#35221a');
  line(91,92,'驗訖',49,46,'#8a2d1c');
  g.save();g.translate(207,421);g.rotate(-.045);
  matrix(0,0,141,'#a82b16',1);
  g.fillStyle='rgba(255,251,235,.69)';
  for(let i=0;i<730;i++)g.fillRect(random()*142-71,random()*142-71,random()*1.91,1.33);
  g.restore();g.restore();
  matrix(2152,430,256,'#fff',-1);
  atlas.image=paper;
  return atlas;
}

// Carry the two borders, chevrons and eight-petal roundel from the
// city view onto the woven runner, filtered at the projected pixel size.
const mingdeRunner=`
  vec2 runner(vec3 p){
    float x=abs(p.x),w=max(.003,fwidth(p.x));
    float border=1.-smoothstep(.032,.079+w,min(abs(x-4.6),abs(x-4.17)));
    float cord=abs(x-3.37-1.23*abs(fract(p.z*.367)-.5));
    float braid=1.-smoothstep(.029,.074+w+fwidth(p.z)*.51,cord);
    vec2 r=vec2(x,mod(p.z+${(7-CHANGAN.palaceGate).toFixed(1)},14.)-7.)*1.43;
    float d=length(r),a=atan(r.y,max(r.x,.0001));
    float thread=min(abs(d-2.31),abs(d-1.18-.67*cos(8.*a)));
    float pattern=1.-smoothstep(.025,.079+(w+fwidth(p.z))*1.4,thread);
    float sharp=1.-smoothstep(.071,.44,w+fwidth(p.z));
    return vec2(1.-smoothstep(4.55-w,4.64+w,x),
      max(border,max(.61*braid,.69*pattern))*sharp);
  }
`;

function mingdeFinishes(){
  return `
    if(mode==${avenuePaint.approach}.){
      vec2 band=runner(P)*step(.9,n.y);
      vec2 uv=P.xz;
      vec4 yarn=texture(marketMaps,vec3(uv*vec2(1.19,1.84),2.));
      float dye=clamp(.826+.291*aged+.267*(grainFine-.5)+.73*(yarn.g-.5),.56,1.33);
      float trodden=1.-smoothstep(.08,1.1,abs(abs(P.x)-2.14)+.3*(aged-.5));
      vec3 fabric=mix(vec3(.327,.034,.027),vec3(.182,.032,.029),trodden*.41);
      fabric=mix(fabric,vec3(.863,.477,.129),band.y*.911)*dye;
      float carpet=max(band.x,band.y);
      vec3 clothNormal=relief(N,uv,(yarn.ba-.502)*.406*scale);
      pavingFinish(scale,aged,grainFine,albedo,N,rough);
      albedo=mix(albedo,fabric,carpet);
      N=normalize(mix(N,clothNormal,carpet));
      rough=mix(rough,.816-.39*band.y+.134*(grainFine-.5),carpet);
      metal=.26*band.y;
      float x=abs(P.x);
      float pier=length(max(vec2(8.36-x,abs(P.z-${CHANGAN.southGate.toFixed(1)})-10.93),0.));
      cavity*=.59+.41*smoothstep(0.,1.43,pier);
      distant=mix(distant,vec3(.59,.112,.113),band.x);
      distant=mix(distant,vec3(.926,.625,.286),band.y);
    }else if(mode==111.){
      surfaceFinish(P,n,extent,STONE,scale,N,albedo,rough);
      vec2 wall=abs(n.y)>.8?P.xz:vec2(abs(n.z)>abs(n.x)?P.x:P.z,P.y);
      float block=smoothstep(1.35,5.91,size.y);
      vec2 course=wall/mix(vec2(.811,.359),vec2(1.69,.813),block);
      vec2 pixel=max(fwidth(course),vec2(.001));
      course.x+=mod(floor(course.y),2.)*.5;
      vec2 inset=fract(course+vec2(.007,.015)*(grainFine-.5))-.5;
      vec2 gap=smoothstep(vec2(.486,.477)-pixel*.43,vec2(.503)+pixel*.23,abs(inset));
      gap*=1.-smoothstep(vec2(.028),vec2(.33),pixel);
      float seam=max(gap.x,gap.y);
      float drip=clouds(wall*vec2(.865,.118)+seed*.667);
      float damp=1.-smoothstep(.19,1.83,P.y+.53*(grainFine-.5)-.981*drip);
      float tone=hash(floor(course));
      albedo*=max(.164,.811+.199*tone+.327*(aged-.38)+.108*grainFine-.519*seam);
      albedo=mix(albedo,vec3(.033,.063,.055),.643*damp+.155*smoothstep(.54,.85,drip));
      rough=clamp(rough+.13*seam-.23*damp+.079*drip,.301,.91);
      N=relief(N,wall,sign(inset)*gap*.302);
    }else if(mode==112.){
      vec2 page=(vec2(1040.,255.)+st*vec2(960.,585.))/vec2(2304.,864.);
      vec3 ink=texture(calligraphy,page).rgb;
      vec4 fibre=texture(marketMaps,vec3(st*vec2(.974,.684),3.));
      float crease=abs(st.x-.5)-.1875;
      float line=1.-smoothstep(.001,.013+fwidth(st.x),abs(crease));
      float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
      float rust=1.-smoothstep(.0,.087,edge+.075*(fibre.g-.762));
      float pulp=clamp(.95+.917*(fibre.g-.731)+.115*(noise(st*96.)-.5),.62,1.28);
      albedo*=ink*ink*pulp*(1.-.153*line-.163*rust);
      rough=.824+.102*grainFine;
      N=relief(N,st,(fibre.ba-.502)*.113+vec2(.136*line*sign(crease),0.));
    }else if(mode==113.){
      vec2 face=(vec2(2024.,306.)+st*256.)/vec2(2304.,864.);
      float press=texture(calligraphy,face).r;
      vec2 k=vec2(.87,0.);
      vec2 a=k/2304.,b=k.yx/864.;
      vec2 grad=vec2(texture(calligraphy,face+a).r-texture(calligraphy,face-a).r,
                     texture(calligraphy,face+b).r-texture(calligraphy,face-b).r);
      foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
      albedo=mix(albedo*.27,vec3(.572,.074,.028)*(.711+.47*noise(st*87.)),press);
      N=relief(N,st,-.64*grad);
      metal*=1.-.771*press;rough=mix(rough,.545,press);
    }else if(mode==115.){
      foundryFinish(aged,grainFine,scale,albedo,N,rough,metal);
      float t=st.y,u=abs(st.x-.5);
      float vein=min(abs(u-.436),abs(u-.088-.279*t));
      float inlay=(1.-smoothstep(.006,.016+fwidth(st.x),vein))*(1.-smoothstep(.0,.051,fwidth(st.x)));
      float ox=smoothstep(.519,.898,.68*aged+.29*grainFine+.237*(1.-t));
      albedo=mix(albedo,vec3(.021,.147,.117),.637*ox);
      albedo=mix(albedo,vec3(.651,.324,.097)*(.653+.494*grainFine),inlay);
      rough=clamp(rough+.19*ox-.203*inlay,.241,.872);
      metal=mix(metal,.82,inlay);
      float rim=1.-smoothstep(0.,.27,abs(t-.481));
      emission=albedo*vec3(.861,.489,.183)*(.091+rim*max(0.,dot(N,-normalize(n))));
    }`;
}
