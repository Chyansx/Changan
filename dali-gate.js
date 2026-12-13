/* The double gate is lower than the mirror hall. Each pier carries a
   windowed watch room. Three stone coves turn down beside the opening. */
function buildDaliGate(kit,shop){
  const {put,box,beam,line,joinery,patch,bracket,sides,mat}=kit;
  const {stone,chalk,white,slate,lead,blue,jade,red,lacquer,wine,bronze,brass,gold,
    roof,band,lantern}=shop;
  const {copper,ashlar}=mat,{gateZ:g,towerX:tx}=daliPlan;
  const {cos,sin,PI}=Math;
  for(const s of sides){
    const X=tx*s;
    box(X,7.604,g,8.203,15.306,9.814,stone,mat.stucco);
    for(const [h,w,H,d,c,k] of [[.278,8.616,.626,10.759,slate,ashlar],[.752,8.45,.231,10.46,chalk,ashlar],
      [.954,8.229,.171,10.235,bronze,copper],[12.733,8.48,.317,10.549,bronze,copper],
      [13.486,8.671,1.102,10.622,wine,0],[14.145,8.893,.277,10.826,brass,copper]]){
      joinery(X,h,g,w,H,d,c,k);
    }
    for(const f of sides){
      const Z=g+f*4.926,a=f<0?PI:0;
      for(const d of sides){
        const x=X+d*3.226;
        joinery(x,6.852,Z,.662,11.714,.336,red);
        box(x,6.852,Z+f*.219,.118,11.526,.073,brass,copper);
        joinery(x,11.944,Z+f*.211,.728,1.172,.626,lacquer);
        for(const h of [1.39,11.397,12.512]){
          box(x,h,Z+f*.212,.813,.114,.761,bronze,copper);
        }
      }
      const front=Z+f*.136;
      joinery(X,6.814,front,3.962,11.488,.264,slate,mat.lapis);
      joinery(X,6.784,front+f*.147,3.744,11.138,.136,bronze,copper);
      joinery(X,6.736,front+f*.24,3.566,10.921,.111,blue,mat.railPanel);
      for(const d of sides){
        line(t=>[X+1.683*d*t,8.961+2.588*t*t,front+f*.341],15,.049,gold,copper);
        line(t=>[X+d*(.058+.989*t),4.286-1.816*t*t,front+f*.342],13,.076,brass,copper);
      }
      put('shield',X,7.65,front+f*.369,.866,2.394,.324,brass,copper,a);
      put('shield',X,7.691,front+f*.537,.561,1.712,.227,jade,mat.burnished,a);
      lantern(X,1.073,Z+1.112*f,1.108);
      joinery(X,.549,Z+.771*f,1.671,1.09,1.934,slate,ashlar);
      for(let j=-2;j<=2;j++)bracket(X+j*1.679,g+5.153*f,17.494,a,.994);
    }
    // Reveals and standing open door leaves, with an embossed central line.
    const inside=s*5.449;
    box(inside,4.655,g,.281,9.327,8.481,blue,mat.burnished);
    for(const f of sides){
      const z=g+f*2.141;
      joinery(inside-s*.143,4.411,z,.264,8.597,4.119,lacquer);
      joinery(inside-s*.27,4.411,z,.136,8.248,3.781,wine,mat.railPanel);
      for(let i=0;i<8;i++)for(let j=-1;j<=1;j++){
        put('bead',inside-.369*s,1.011+i*.956,z+j*1.447,.119,.184,.188,brass,copper);
      }
      for(const h of [.46,2.268,6.651,8.264]){
        box(inside-s*.368,h,z,.141,.168,4.073,bronze,copper);
      }
    }
    band(X,14.206,g,8.497,9.973,3.748,4,1.031);
    roof(X,18.694,g,12.377,12.763,2.269);
    // The long front parapet is three ledges deep, with an offset return.
    box(25.733*s,3.716,g-1.379,24.116,7.632,6.623,slate,ashlar);
    box(25.731*s,8.26,g-1.323,24.113,1.682,5.493,lacquer);
    roof(25.683*s,9.393,g-1.219,25.626,7.414,1.54);
    for(let k=-4;k<=4;k++){
      const x=s*(25.726+2.523*k);
      box(x,7.918,g-4.113,.343,2.237,.306,red);
      box(x,3.345,g-4.834,2.362,5.981,.319,stone,mat.stucco);
    }
    // A deep concave channel has a level top run, then descends in two
    // quarter turns. Tangencies are shared by the front lip and the inset.
    for(let j=0;j<3;j++){
      const dx=14.537+1.339*j,h=8.441-.767*j,Z=g+2.996+j*1.204;
      const curve=t=>{
        const a=t*PI/2;
        return [dx+1.976-1.976*sin(a),h-1.976*(1-cos(a))];
      };
      const name='cove'+(s<0?'W':'E')+j;
      patch(name,25,3,(u,v)=>{
        const [x,y]=curve(u);
        return [s*(x-v*.14),y,Z-1.356*v,u,v];
      });
      put(name,0,0,0,1,1,1,chalk,ashlar);
      patch(name+'Front',25,2,(u,v)=>{
        const [x,y]=curve(u);
        return [s*x,v*y,Z,u,v];
      });
      put(name+'Front',0,0,0,1,1,1,stone,ashlar);
      box(s*(dx+1.954+(38-dx-1.954)*.5),h*.5-.045,Z-.534,38-dx-1.954,h+.041,1.079,stone,ashlar);
      box(s*(dx+.522),(h-2)*.5,Z-.437,1.071,h-1.911,1.014,chalk,ashlar);
      line(t=>{
        const [x,y]=curve(t);return [s*x,y,Z+.018];
      },17,.112,chalk,ashlar);
      beam(s*(dx+1.931),h,Z,s*38.044,h,Z,.178,chalk,ashlar);
      box(s*dx,(h-2)*.5,Z,.171,h-1.916,.169,chalk,ashlar);
    }
  }

  // Cross the opening once. The underside has ten bays of coffers and
  // light wells with individually bevelled frames and a recessed rosette.
  box(0,10.518,g,11.172,3.072,9.746,wine);
  for(const f of sides){
    const Z=g+f*4.985;
    joinery(0,9.352,Z,12.007,.583,.678,lacquer);
    joinery(0,9.671,Z,11.473,.099,.719,brass,copper);
    joinery(0,10.824,Z,11.479,1.904,.431,red);
    joinery(0,11.939,Z,11.782,.462,.741,bronze,copper);
    box(0,10.892,Z+f*.322,5.878,1.867,.336,blue,mat.lapis);
    box(0,10.892,Z+f*.485,5.632,1.662,.106,brass,copper);
    put('panel',0,10.892,Z+f*.547,5.419,1.553,1,white,mat.sign,f<0?PI:0);
    for(const s of sides){
      bracket(s*4.449,Z,10.852,f<0?PI:0,1.247);
      joinery(s*4.937,8.829,Z,1.964,.451,.971,red);
      beam(s*5.32,6.948,Z,s*3.62,9.212,Z,.287,bronze,copper);
    }
  }
  roof(0,12.616,g,14.673,12.038,2.438);
  for(const f of sides){
    for(let i=-2;i<=2;i++){
      const x=2.014*i,z=g+f*2.196;
      put('box',x,8.965,z,1.862,.087,4.019,lead,mat.railPanel);
      for(const d of sides){
        joinery(x+.959*d,8.811,z,.134,.341,4.343,lacquer);
        box(x+.959*d,8.61,z,.089,.043,4.293,brass,copper);
        put('boss',x,8.887,z+.998*d,1.424,1.424,1,blue,mat.gilding,0,0,PI/2);
      }
    }
  }
  for(const k of [-1,0,1])joinery(0,8.659,g+k*4.334,10.504,.296,.219,bronze,copper);
}
