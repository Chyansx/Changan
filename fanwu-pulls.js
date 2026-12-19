// Tusks on the uprights carry the sounding bar. The five pendants
// differ in *both* drop and rotation, as seen around the open books.
function fanwuPulls(work){
  const {T,geo,put,mat,sides,turned}=work;
  const {PI,sin,cos}=Math;
  const {post,postD,rail,loops,top,back}=fanwuPlan.desk;
  const red=0x83362b,light=0xe1b66e,gold=0xbc8d49,old=0x886238;
  const wood=0x59362b,ebony=0x372623,teal=0x1e493d,gleam=0x4a735b;
  const {gilt,steel,lacquer,jadePaint}=mat;
  const {lay}=courtBay(work,0,0,0);
  const front=-.352,bar=rail+.193;
  for(const s of sides){
    const x=s*post;
    put('shaft',x,2.44,postD,.228,2.95,.228,wood,lacquer);
    put('shaft',x,2.44,back+.147,.194,2.948,.194,wood,lacquer);
    for(const z of [postD,back+.147]){
      for(const [y,r,h,c,k]of [[top+.029,.333,.062,ebony,mat.blackwood],
        [1.176,.291,.112,old,steel],[1.253,.258,.042,gold,gilt],
        [3.193,.251,.034,gold,gilt],[3.257,.291,.078,old,steel],[3.334,.339,.068,gold,gilt]]){
        put('pole',x,y,z,r,h,r,c,k);
      }
      put('plate',x,3.424,z,.379,.167,.391,wood,lacquer);
      put('rail',x,3.526,z,.831,.113,.304,teal,jadePaint);
      for(const t of sides){
        put('plate',x+t*.289,3.594,z,.128,.139,.604,old,steel);
        put('rail',x+t*.291,3.601,z+.306,.102,.044,.026,gold,gilt);
      }
    }
    put('rail',x,3.622,-1.835,3.204,.208,.259,wood,lacquer,PI/2);
    put('rail',x,3.531,-1.835,3.221,.036,.274,gold,gilt,PI/2);
    put('rail',s*3.11,bar,-1.811,3.052,.462,.183,teal,jadePaint,PI/2);
    for(const y of [rail,rail+.377])put('rail',s*3.214,y,-1.813,3.152,.069,.049,old,gilt,PI/2);
    for(const z of [postD,-2.91]){
      put('rail',s*2.896,3.359,z,.608,.114,.172,teal,jadePaint);
      lay('stile',s*3.096,3.41,z,.067,.389,.166,old,gilt);
    }
  }
  for(const d of [-1.47,-2.407]){
    put('rail',0,3.885,d,6.233,.236,.133,ebony,mat.blackwood);
    put('rail',0,3.762,d,6.256,.044,.137,old,gilt);
  }
  // The transom behind the case is open. Its own stiles carry the rear
  // member, leaving the space above the rail clear for the window paper.
  const row=courtBay(work,0,front,0);
  row.lay('rail',0,bar,0,6.339,.464,.149,ebony,mat.blackwood);
  row.lay('rail',0,bar,.081,6.17,.344,.074,teal,jadePaint);
  for(const [y,h,c]of [[rail-.042,.056,old],[rail+.038,.014,gold],
    [rail+.367,.039,old],[rail+.429,.043,gold]]){
    row.lay('rail',0,y,.109,6.278,h,.038,c,gilt);
  }
  for(const x of [-3.08,-2.534,.376,1.932,3.068]){
    row.lay('stile',x,bar-.101,.134,.045,.623,.048,gold,gilt);
    row.lay('stile',x,bar+.008,.137,.078,.408,.061,old,steel);
    const length=x===.376?.772:.511;
    row.lay('stile',x,rail+.146-length*.5,.133,.042,length,.053,old,gilt);
    for(const dir of sides){
      row.lay('stile',x+.113*dir,bar-.018,.13,.026,.472,.04,gold,gilt);
      row.lay('rail',x+.071*dir,rail-.061,.131,.111,.039,.061,old,gilt);
    }
    row.lay('plate',x,rail+.089,.152,.143,.138,.04,teal,jadePaint);
    row.lay('bead',x,rail+.086,.181,.046,.046,.032,light,gilt);
  }
  for(const sign of sides){
    fanwuKey(row.lay,sign*3.171,rail+.327,.131,-sign,-1,.14,old,gilt,.066);
    const L=sign<0?-1.075:1.174;
    row.lay('rail',L,rail-.168,.109,sign<0?2.832:1.524,.031,.046,old,gilt);
    for(const u of sides)row.lay('stile',L+u*(sign<0?1.401:.751),rail-.122,.114,.032,.106,.044,gold,gilt);
  }
  // Irregular forged profiles make a broader polished shoulder at the
  // lower end of each ring. Rings rotate around the cable, not the eye.
  geo.fwPullRing=new T.TorusGeometry(.072,.013,11,52);
  turned('fwFerrule',[[.018,0],[.029,.012],[.032,.027],[.025,.037],
    [.02,.074],[.031,.082],[.033,.092],[.025,.113],[.013,.128]],12);
  for(const [i,[x,y,z]]of loops.entries()){
    const a=[.884,.127,-.09,-.224,-.103][i],dy=i===4?.909:1;
    const end=y+.183*dy,cap=rail-.071;
    put('fwPullRing',x,y,z,dy,1.127*dy,.94,0xb58a48,gilt,a);
    put('fwFerrule',x,y+.064*dy,z,dy,dy,dy,gold,gilt,a);
    put('pole',x,(end+cap)/2,z,.016,cap-end,.016,0x937044,mat.rope,a);
    put('pole',x,cap+.017,z,.045,.109,.045,old,steel);
    put('pole',x,cap-.026,z,.053,.017,.053,gold,gilt);
    put('plate',x,cap+.046,z,.094,.07,.132,old,steel);
    for(const u of sides)put('bead',x+.022*u*cos(a),y+.115*dy,z-.022*u*sin(a),.023,.023,.022,light,gilt);
  }
  // Counterweights at either end and behind the document rack.
  turned('fwScrollCase',[[.044,0],[.061,.017],[.064,.05],[.073,.093],
    [.078,.166],[.079,.904],[.071,.981],[.057,1]],20);
  for(const [x,z,base,hook,r]of [[-2.918,-.394,1.422,2.783,1.141],[3.132,-.377,1.716,3.012,.993],
    [2.094,-2.26,1.644,2.988,1.029],[-2.86,-2.433,1.681,2.917,.957]]){
    const len=hook-base;
    const anchor=z>-1?rail-.063:3.812;
    put('fwScrollCase',x,base,z,r,len,r,0xb8b2a0,mat.paper);
    put('rod',x,(anchor+hook)/2,z,.017,anchor-hook+.019,.017,old,steel);
    if(z<-1)put('rail',x,3.84,z,.089,.082,.291,old,steel);
    put('pole',x,anchor,z,.138,.076,.138,old,steel);
    for(const t of [.313,.684])put('bead',x,hook+t*(anchor-hook),z,.049,.065,.049,gold,gilt);
    for(const [h,w,L,c,k]of [[base+.043,.157,.09,red,lacquer],[base+.086,.169,.017,gold,gilt],
      [base,.162,.03,old,steel],[hook-.053,.164,.131,red,lacquer],[hook-.116,.17,.016,gold,gilt],
      [hook+.018,.173,.032,old,steel],[hook+.043,.073,.039,gold,gilt]]){
      put('pole',x,h,z,r*w,L,r*w,c,k);
    }
  }
  // Brush pots and rolled dockets in the two staff wings.
  turned('fwBrushPot',[[.058,0],[.103,0],[.108,.02],[.117,.042],[.123,.24],
    [.139,.262],[.136,.277],[.116,.279],[.11,.26],[.088,.042],[.025,.042]],16);
  for(const [x,z]of [[-3.109,-1.127],[2.997,-2.135]]){
    put('fwBrushPot',x,top,z,1,1,1,gleam,jadePaint);
    put('pole',x,top+.232,z,.248,.02,.248,old,steel);
    for(let j=-1;j<=1;j++){
      const run=t=>[x+j*(.043+.095*t),top+.046+t,z+(j===0?.128:-.096)*t];
      const h=.533-.052*j*j+.028*j;
      work.roundBeam(run(0),run(h),.032,0xcbb58c,mat.paper,'pole');
      work.roundBeam(run(h-.074),run(h+.004),.0348,red,lacquer,'pole');
      work.roundBeam(run(h-.08),run(h-.065),.035,j?old:gold,gilt,'pole');
    }
  }
}
