// Shared ageing and surface response for the Yuheng chambers. The
// stone and plaster group occupies slots 44 and 45. Slot 48 in the
// Omen room carries a second plaster finish on the fluted drum.
const yuhengAge=`        float pit=grainFine-.5;
        float streak=n(q*vec2(5.1,121.)+small*.896);
        float hollows=1.-smoothstep(.168,.599,skyAccess);
        float age=smoothstep(.526,.926,small+.109*pit+.187*hollows);`;
// Two scales of hairline crazing under one continuous glaze. Each room
// supplies the dimensions, edge softness and amount of pigment in a crack.
const porcelainCrazing=`for(int firing=0;firing<2;firing++){
          vec2 offset=fract(cell),tile=floor(cell);
          float nearest=3.,next=3.;
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            vec2 id=vec2(i,j);
            float value=textureLod(grain,(id+tile+.5)/256.,0.).r;
            vec2 seed=vec2(value,fract(value*31.37));
            vec2 to=id+.092+.819*seed-offset;
            float d=dot(to,to);
            next=min(next,max(nearest,d));nearest=min(nearest,d);
          }
          float line=1.-smoothstep(.002,.031+.023*panel,next-nearest);
          vein+=line*(firing==0?.386:.111);
          cell=mat2(1.631,1.912,-1.912,1.631)*cell;
        }`;
const yuhengMetal=`if(mode==39.||mode==40.){
          finishLayer=BRASS;
          vec4 wear=texture(buildingMaps,vec3(q*.827,5.))-.502;
          float worn=smoothstep(.033,.311,wear.g-.27*wear.r+.11*hollows+.057*age);
          float scratch=n(q*vec2(11.63,266.4)+.687*streak);
          float bright=mode==39.?1.:0.;
          base*=.729+.197*streak+.221*small+.093*pit+.341*wear.r;
          base=mix(base,vec3(.051,.077,.073),worn*(.144+.121*hollows));
          float polished=smoothstep(.648,.962,base.r+.11*bright);
          rough=.313+.114*streak+.073*age+.086*worn-.061*bright-.044*polished;
          metal=.745+.181*bright-.143*worn;
          relief=.000136*scratch+.000115*wear.r-.000221*worn-.000134*age;
        }`;
function yuhengSurfaces(extraPlaster=false,metal=yuhengMetal){
  return `${metal}else if(mode==41.){
          float rim=fifth(1.-sat(dot(nn,V)));
          base*=.743+.231*small+.104*streak+.108*pit;
          rough=.263+.111*small+.088*age;metal=.127;
          glow=base*(.016+.091*rim);
          relief=.000153*streak;
        }else if(mode==42.){
          glow=base*(.243+.777*small);rough=.211;metal=.289;
        }else if(mode==43.){
          finishLayer=WOOD;
          vec2 local=abs(nn.y)>.61?P.xz:vec2(P.x+P.z,P.y);
          if(panelSize.y>panelSize.x)local=local.yx;
          float grain=n(local*vec2(1.824,47.2)+1.825*small);
          float ray=n(local*vec2(4.7,157.)+grain*1.03);
          float pore=smoothstep(.526,.798,grain+.194*ray+.089*pit);
          base*=.627+.245*grain+.218*ray+.25*small+.096*pit;
          base*=1.-.223*pore;
          rough=.321+.129*grain+.117*pore+.145*age;metal=.029;
          relief=.000413*grain+.000295*ray-.000311*pore;
        }else if(mode==44.||mode==45.${extraPlaster?'||mode==48.':''}){
          bool chalk=mode!=45.;
          finishLayer=chalk?PLASTER:STONE;
          vec2 slab=abs(nn.y)>.62?P.xz:vec2(P.x+P.z,P.y*.427);
          float wash=fBm(slab*vec2(3.482,1.169)+small*1.66);
          float flint=fBm(q*6.731+wash*3.241);
          float vein=1.-smoothstep(.009,.042,abs(wash+.097*flint-.711));
          float mark=smoothstep(.516,.759,flint+.113*pit);
          base*=.553+.414*wash+.384*flint+.113*pit-.182*mark+.118*vein;
          rough=chalk?.644+.227*wash:.407+.213*wash;
          metal=chalk?.019:.096;
          relief=.001816*flint-.00154*mark+.00073*wash;
        }`;
}
