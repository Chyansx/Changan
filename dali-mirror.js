/* An original bronze sun and six folded feathers. The same profile is
   cut into the limestone wall at the back and cast on the mirror frame. */
function daliRelief(kit,shop,x,y,z,s,polished){
  const {put,box,line,patch,sides,mat}=kit;
  const {lead,stone,chalk,blue,jade,bronze,brass,white,frame}=shop;
  const {sin,cos,PI}=Math;
  const p=frame(x,y,z,0,s);
  const lip=polished?brass:chalk,body=polished?blue:0x505c63;
  const edge=polished?mat.copper:mat.ashlar;
  const field=polished?mat.burnished:mat.ashlar;
  const gleam=polished?mat.pinLight:mat.ashlar;
  const stroke=(fn,w,c=lip,k=edge,n=32)=>line(t=>p(...fn(t)),n,w*s,c,k);
  for(const d of sides){
    // The inner edges are concave, the outer edge pinches at its tip.
    // Moving a ridge off the centreline gives the raised face two tones.
    for(let j=0;j<3;j++){
      const name='plume'+(polished?'J':'S')+(d<0?'L':'R')+j;
      const wing=(u,v)=>{
        const r=.073+1.154*Math.pow(Math.max(.0001,sin(PI*v)),.644);
        const w=(u-.5)*r*(j===0?.761:.871);
        const X=.47+j*.585+(2.781-j*.041)*sin(v*PI*.683)+.388*v;
        const h=-1.592+j*.345+v*(3.372+1.128*j)+.286*v*v;
        const depth=.116+.058*(2-j)+.229*r*(1-Math.abs(2*u-1));
        return [d*(X+w),h-w*.309,depth];
      };
      patch(name,6,28,(u,v)=>[...wing(u,v),u,v]);
      put(name,x,y,z,s,s,s,j%2&&polished?jade:body,field);
      for(const u of [0,.5,1]){
        stroke(t=>wing(u,t),u===.5?.027:.05,u===.5?bronze:lip,edge,22);
      }
      for(let k=0;k<7;k++){
        const t=.21+.084*k;
        stroke(v=>wing(.491+.509*v,t+.087*v),.018,lip,edge,6);
      }
    }
    stroke(t=>[d*(.181+3.593*t),-1.186-1.004*sin(t*PI)+.603*t,.216],.087,lip,edge);
    stroke(t=>[d*(.123+3.417*t),-1.418-1.171*sin(t*PI)+.756*t,.163],.042,lip,edge);
    for(let i=0;i<3;i++){
      const h=.969+.513*i;
      put('shield',...p(d*(.633+i*.36),h-.551,.256),.64*s,(1.36-.173*i)*s,.214*s,body,field,0,-d*.623);
      put('shield',...p(d*(.633+i*.36),h-.551,.362),.281*s,(1.12-.25*i)*s,.122*s,lip,edge,0,-d*.623);
    }
    if(polished){
      for(const r of [3.84,4.677,5.881]){
        const arc=t=>[r*d*sin(t*PI*.756+.344),r*.784*cos(t*PI*.756+.344)-.226,.057];
        stroke(arc,.028,brass,mat.copper,34);
        for(let k=1;k<15;k++){
          const a=k/15;
          const P=p(...arc(a));
          put('bead',...P,.068*s,.068*s,.09*s,brass,gleam);
        }
      }
      for(let j=0;j<3;j++){
        box(...p(d*(.57+.278*j),3.571,.084),.064*s,(4.641-.429*j)*s,.059*s,lip,edge);
      }
    }
  }
  for(const [dy,r,d] of [[-.362,1.218,.172],[-.362,.969,.251],[-.362,.816,.322],[-.362,.614,.393],
    [-3.148,1.036,.106],[-3.148,.956,.163]]){
    put('ring',...p(0,dy,d),s*r*2,s*r*2,s*2.131,lip,edge);
  }
  put('drum',...p(0,-.362,.237),s*1.913,s*.279,s*1.913,body,field,0,0,PI/2);
  put('orb',...p(0,-.362,.441),s*1.12,s*1.12,s*.478,polished?0x66c6ce:stone,polished?mat.azure:field);
  for(let k=0;k<16;k++){
    const a=k*PI/8;
    put('shield',...p(1.067*sin(a),-.362+1.067*cos(a),.354),s*.116,s*.207,s*.132,lip,edge,0,-a);
  }
  for(const [dy,w,H,d] of [[1.64,1.078,2.285,.313],[1.673,.683,1.846,.392],[-3.149,.884,2.744,.214],[-3.063,.662,1.935,.286]]){
    put('shield',...p(0,dy,d),w*s,H*s,s*.19,w>.824?body:lip,w>.824?field:edge);
  }
}

/* A separate gate across the court, with open sky above the screen.
   Front edges, inset plates, steps and lamps are visible from either wing. */
function buildDaliMirror(kit,shop){
  const {put,box,line,beam,patch,joinery,halo,sides,mat}=kit;
  const {slate,chalk,stone,lead,blue,bronze,brass,gold,red,roof,frame,pillar}=shop;
  const {ashlar,copper}=mat;
  const {rise,stepEdges,mirrorWidth:w,mirrorHeight:h,mirrorZ:z,screenX}=daliPlan;
  const y=2*rise,mid=y+h*.5,top=y+h;
  const {hypot}=Math;
  // Both flights have seven stone treads separated by a full landing.
  for(let i=0;i<2;i++){
    const [a,b]=stepEdges[i],level=rise*(1-i);
    const n=7,run=(b-a)/n;
    // The steps reach beneath the flanking plinths. Inset rails divide
    // two narrower side flights from the central, walkable stair.
    const width=i?29.361:27.613,railX=i?11.785:10.714;
    for(let j=0;j<n;j++){
      const Y=level+rise*(1-(j+.5)/n);
      const Z=a+(j+.5)*run;
      box(0,(Y-.11)*.5,Z,width,Y+.103,run+.01,slate,ashlar);
      joinery(0,Y-.041,Z,width+.029,.072,run+.055,chalk,mat.slab);
      box(0,Y-.049,Z+.5*run+.026,width+.058,.023,.057,brass,copper);
      for(const d of sides){
        for(const dx of [.923,1.297]){
          box(d*(railX+dx),Y,Z,.071,.017,run+.013,bronze,copper);
        }
      }
    }
    for(const s of sides){
      const t=(u,X,H=0)=>[s*(railX+X),level+rise*(1-u)+H,a+u*(b-a)];
      const dz=b-a;
      put('box',...t(.5,0,.054),1.123,.293,hypot(dz,rise)+.163,blue,mat.lapis,0,0,Math.atan2(rise,dz));
      for(const k of sides){
        put('box',...t(.5,.489*k,.213),.114,.054,hypot(dz,rise)+.178,brass,copper,0,0,Math.atan2(rise,dz));
        for(let j=0;j<3;j++){
          beam(...t(j/3,k*.438,.237),...t((j+1)/3,-k*.438,.237),.087,gold,copper);
        }
      }
      for(const side of [-1,0,1]){
        const u=.5+.333*side;
        put('bead',...t(u,0,.292),.137,.129,.136,brass,copper);
      }
    }
  }
  const landing=(Z0,Z1,width,H)=>{
    const Z=(Z0+Z1)*.5,d=Z1-Z0;
    box(0,(H-.217)/2,Z,width,H+.152,d,stone,ashlar);
    box(0,H-.058,Z,width+.037,.116,d+.012,slate,mat.slab);
    for(const s of sides){
      for(const x of [2.71,10.476]){
        box(x*s,H+.004,Z,.059,.018,d,brass,copper);
      }
    }
  };
  landing(z-2.914,stepEdges[0][0],34.583,y);
  landing(stepEdges[0][1],stepEdges[1][0],32.737,rise);
  for(const s of sides){
    box(s*18.89,y*.5-.066,21.889,10.264,y+.077,12.716,stone,ashlar);
    box(s*19.78,rise*.5-.02,29.762,10.297,rise,5.777,stone,ashlar);
    for(const [x,h,z,d] of [[13.971,y,26.08,4.246],[14.878,rise,30.894,3.569]]){
      joinery(s*x,h-.121,z,.789,.317,d,slate,ashlar);
      box(s*x,h+.062,z,.701,.077,d+.035,chalk,ashlar);
      box(s*(x-.285),h+.115,z,.057,.032,d+.011,brass,copper);
    }
  }
  joinery(0,mid,z-.733,w+1.385,h+1.219,1.363,lead,mat.lapis);
  for(const s of sides){
    const Y=mid+s*h/2;
    joinery(0,Y,z+.043,w+.69,.316,.629,bronze,copper);
    box(0,Y-s*.161,z+.327,w+.438,.054,.076,gold,mat.pinLight);
    box(s*(w/2-.083),mid,z+.142,.123,h,.088,gold,mat.pinLight);
    box(s*(w/2-.243),mid,z+.107,.024,h,.061,brass,copper);
  }
  roof(0,top+.659,z-.599,w+2.673,3.844,.592);
  for(const s of sides){
    const X=(w/2+.891)*s;
    pillar(X,y,z,h+1.331,1.424);
    // Carved top strap above an array of narrow bronze flutes.
    const path=[[0,-.478],[1.312,-.478],[1.836,-.126],[3.226,-.126],
      [3.733,-.516],[6.636,-.516],[7.27,.124],[9.18,.124],[10.409,-1.124],[10.409,-2.134]];
    for(let i=0;i<path.length-1;i++){
      const point=(j,H)=>[s*path[j][0],top+path[j][1],z+H];
      beam(...point(i,.243),...point(i+1,.243),.367,blue,mat.lapis);
      beam(...point(i,.445),...point(i+1,.445),.089,brass,copper);
    }
    for(let k=0;k<6;k++){
      joinery(s*(.256+.245*k),top+.227,z+.658,.193,1.44-.135*k,.297,bronze,copper);
    }
    // Wing panels splay forward. The two faces share their sloping seam.
    const a=-s*.324;
    const wing=frame(s*screenX,y,z-.176,a);
    const width=7.683;
    const pos=(u,H,depth)=>wing(s*(u-.687),H,depth);
    box(...pos(width*.5,h*.49,-.389),width,h*1.014,.815,slate,ashlar,a);
    const cx=pos(width*.5,h+.137,-.461);
    roof(...cx,width+1.129,3.026,.617,true,a);
    for(let j=0;j<2;j++){
      const profile=(u,v)=>{
        const cut=3.953+u*4.037;
        return pos(u*width,(j?cut+.11:0)+v*(j?h-cut-.221:cut-.133),.157);
      };
      const name='mirrorLeaf'+(s<0?'L':'R')+j;
      patch(name,12,4,(u,v)=>[...profile(u,v),u,v]);
      put(name,0,0,0,1,1,1,chalk,mat.stucco);
      for(const t of [0,1]){
        line(f=>profile(t,f),7,.115,bronze,copper);
        line(f=>profile(f,t),16,.093,brass,copper);
      }
      for(const X of [1.843,6.486]){
        const P=pos(X,j?9.664:2.041,.261);
        put('shield',...P,.632,1.612,.16,bronze,copper,a);
      }
    }
    pillar(...pos(width,0,-.181),h+.738,.841,false);
    for(const t of [0,1]){
      const X=s*(25.301+9.921*t);
      box(X,3.399,z+2.352,10.307,6.876,3.887,stone,mat.stucco);
      box(X,5.982,z+4.317,10.453,.342,.361,red);
      roof(X,7.414,z+2.118,11.227,5.236,1.42);
      joinery(X,3.482,z+4.363,8.753,4.704,.298,lead,mat.railPanel);
      for(const k of [-1,0,1]){
        put('ring',X+k*2.544,3.459,z+4.602,3.064,3.064,5.138,brass,copper);
      }
    }
  }
  put('shield',0,top-.51,z+.731,2.026,2.271,.513,brass,copper);
  put('shield',0,top-.517,z+.969,1.389,1.725,.228,blue,mat.azure);
  daliRelief(kit,shop,0,mid,z+.068,.927,true);
  halo(0,mid,z+1.064,3.417,0xfda533);
}
