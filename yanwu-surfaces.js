// End grain on the lifts, rubbed bronze and raised seams. All small
// markings follow the object or a world-space vein; none follow the eye.
function yanwuSurfaces(){
  const {x,z,yaw}=yanwuPlan.lodge;
  return `
${yuhengAge}
        ${yuhengSurfaces()}else if(mode==0.){
          base*=.769+.26*small+.17*streak;
          rough=.552+.129*age;
        }else if(mode==2.){
          finishLayer=BRASS;rough=.392;metal=.796;
        }else if(mode<-.5||mode==47.||mode==51.||mode==5.){
          // A stable footprint filters warp, weft and the rib in the
          // hem independently, including on the long floating tails.
          float fibres=mode<-.5?silkFibre(st,grainFine):1.+.129*wovenSilk(q*vec2(276.,224.));
          float silk=n(q*vec2(156.,32.)+.626*grainFine);
          float press=n(q*vec2(19.,96.)+small*1.333);
          float rim=fifth(1.-sat(dot(nn,V)));
          base*=(.628+.305*small+.168*silk+.188*press+.113*pit)*fibres;
          rough=.703+.131*silk+.069*age;metal=.008;
          relief=.000303*fibres+.000331*press+.000139*pit;
          glow=.039*sqrt(base)*rim;
          if(mode==51.){
            float edge=min(st.x,1.-st.x);
            float line=lampRib(st.x*14.+.5,.034);
            float weave=.077+.081*small+.1*line;
            float t=abs(st.x-.5)+abs(.43-st.y)*.71;
            float bud=1.-smoothstep(.007,.017,abs(t-.236));
            float border=1.-smoothstep(.018,.021,abs(edge-.049));
            base=mix(base,vec3(.641,.329,.096),.412*max(border,bud)+.048*weave);
            relief+=.00117*border+.00058*bud;
          }
          if(mode==5.){
            float reed=lampRib(st.x*8.,.023);
            base*=1.-.367*reed;
            glow+=base*.281+vec3(.82,.308,.112)*sq(sat(1.-st.y*2.9));
          }
        }else if(mode==46.||mode==32.){
          float arc=1.-smoothstep(.152,.621,abs(st.y-.5));
          float paper=.598+.301*grainFine+.198*small+.105*streak;
          float rib=mode==32.?lampRib(st.x*12.,.036):0.;
          float shift=mode==32.?1.764:.586;
          glow=base*vec3(1.,.839,.639)*shift*(.507+.607*arc)*paper*(1.-.313*rib);
          base*=.64;rough=.762;relief=.000341*paper;
        }else if(mode==21.){
          // Anisotropic threads follow the warp of the folded silk. The
          // brighter yarn is raised, but the darker silk transmits more sun.
          vec2 uv=vec2((2.+st.x)/3.,st.y*.5);
          vec3 dye=texture(ornament,uv).rgb;
          float stitch=smoothstep(.454,.733,dye.g);
          float weft=wovenSilk(st*vec2(203.,79.)+.168*streak);
          float slub=n(st*vec2(18.,103.)+.633*small);
          base=dye*dye*(.741+.169*slub+.317*small+.128*weft);
          metal=.163*stitch;
          rough=.716+.142*slub-.218*stitch-.029*weft;
          relief=.000472*stitch+.000137*weft+.00017*slub;
          glow=base*(.129-.078*stitch)+.041*sqrt(base)*fifth(1.-sat(dot(nn,V)));
        }else if(mode==27.||mode==48.){
          // Both skins have a worn strike zone. The raised applique and
          // the hide behind it share a planar projection on each small drum.
          vec4 hide=texture(buildingMaps,vec3(q*1.734,4.))-.502;
          float edge=1.-smoothstep(.14,.537,length(st-.5));
          float field=n(q*26.427+.531*small);
          if(mode==27.){
            vec3 c=texture(ornament,vec2((2.+st.x)/3.,.5+.5*st.y)).rgb;
            float stamping=smoothstep(.592,.824,c.g);
            float cut=1.-smoothstep(.241,.459,c.g);
            float rub=smoothstep(.621,.893,field+.146*streak+.129*pit);
            base=c*c*(.64+.62*base.r);
            base=mix(base,vec3(.523,.263,.102),rub*(.111+.16*edge));
            metal=.087+.416*stamping*(1.-rub);
            relief=.000918*stamping-.001219*cut;
          }
          base*=.699+.257*small+.102*field+.233*grainFine+.823*hide.r+.06*edge;
          rough=.615+.149*hide.g+.094*age-.056*edge+.053*field-.266*metal;
          relief+=.000359*pit+.000762*hide.b+.000341*hide.a+.000117*small;
        }else if(mode==49.||mode==61.){
          // Stagger the paving. Each slab carries a different mineral
          // inclusion. Sand in the joints is rougher than the walked areas.
          bool flatStone=mode==49.||abs(N.y)>.671;
          finishLayer=STONE;
          vec2 pos=flatStone?P.xz:(abs(N.z)>abs(N.x)?P.xy:P.zy);
          vec2 grid=(pos+vec2(.169,.267))/(flatStone?vec2(1.482,.923):vec2(1.337,.514));
          grid.x+=mod(floor(grid.y),2.)*.5;
          float joint=max(lampRib(grid.x,.0042),lampRib(grid.y,.0057));
          float seed=n(floor(grid)+vec2(12.,17.));
          float lamina=fBm(pos*vec2(.948,1.207)+1.431*small+5.73*seed);
          float speck=n(pos*vec2(7.23,31.713)+1.041*small);
          float mineral=1.-smoothstep(.012,.068,abs(lamina+.091*grainFine-.661));
          float rub=smoothstep(.538,.812,speck+.197*pit);
          base*=.416+.208*seed+.24*small+.376*lamina+.144*speck+.123*mineral+.106*pit;
          base*=1.-.623*joint;
          rough=.561+.123*lamina+.126*age+.073*joint-.127*rub;
          metal=.047;
          relief=.001336*lamina-.00037*mineral+.000779*rub-.00375*joint;
          if(mode==49.){
            vec2 m=abs(P.xz);
            float kerb=max(max(m.x-${yanwuPlan.ringX},m.y-${yanwuPlan.ringZ}),.707*(m.x+m.y-${(yanwuPlan.ringX+yanwuPlan.ringZ-yanwuPlan.cut).toFixed(3)}));
            float foot=1.-smoothstep(.7,1.736,abs(kerb-2.27));
            float stain=fBm(P.xz*vec2(1.22,.309)+.853*grainFine);
            rough-=foot*.047;
            base*=.796+.287*stain+.061*foot;
          }
        }else if(mode==54.){
          float fiber=n(q*vec2(98.,51.)+.3*grainFine);
          base*=.693+.152*grainFine+.236*fiber+.261*small;
          glow=base*vec3(.412,.247,.153);
          rough=.79+.08*fiber;relief=.00027*fiber;
        }else if(mode==55.){
          float glaze=n(q*7.+small);
          float run=n(vec2(q.x*34.,q.y*2.32)+streak*.472);
          base*=.625+.25*run+.263*glaze+.25*small;
          rough=.367+.157*run+.131*age;
          metal=.063;relief=.000415*glaze+.00054*streak;
        }else if(mode==56.){
          // Measure the spacing in the inclined bay. Windings around each
          // spindle use the cylindrical UV instead of a planar projection.
          float u=dot(P.xz-vec2(${x},${z}),vec2(${Math.cos(yaw)},${-Math.sin(yaw)}));
          bool roll=panelSize.y>1.3;
          vec2 r=vec2(u,roll?st.x*.497:P.y);
          float joint=lampRib(r.y*71.,.081);
          float seam=lampRib(r.x*6.084,.019);
          float dent=lampRib(r.x*6.084+.071,.012);
          float straw=n(vec2(1.84*u,71.*r.y)+.72*small);
          float reed=n(vec2(.631*u,floor(r.y*71.)));
          base*=.542+.37*straw+.254*reed+.288*small+.119*pit;
          base*=1.-.502*joint-.627*seam-.253*dent;
          rough=.624+.19*age+.099*straw;
          relief=.000581*straw+.00042*reed-.000968*joint+.000981*seam;
        }else if(mode==59.){
          finishLayer=WOOD;
          vec2 r=st-vec2(.423,.673);
          float grain=lampRib(length(r*vec2(1.,.771))*16.612+small*.407,.152);
          float split=lampRib(st.x*3.+.741,.007);
          base*=.687+.417*small+.261*grainFine-.127*grain-.519*split;
          rough=.59+.137*small+.113*age;relief=-.00044*grain-.000834*split;
        }else if(mode==60.){
          finishLayer=STONE;
          if(abs(nn.y)>.821){
            vec3 c=texture(ornament,vec2(st.x*(2./3.),st.y)).rgb;
            float gold=smoothstep(.79,.858,c.r)*(1.-smoothstep(.337,.496,c.b));
            float groove=1.-smoothstep(.216,.389,c.g);
            float grain=fBm(P.xz*4.74+.132*streak);
            float vein=1.-smoothstep(.025,.112,abs(grain+.129*pit-.64));
            float oxide=smoothstep(.51,.841,grain+.147*age+.128*pit);
            float grainEdge=smoothstep(.487,.839,grain+.273*streak);
            vec3 rubbed=mix(c*c,vec3(.116,.071,.032),.41*gold*oxide);
            base=rubbed*(.352+.293*small+.401*grain+.129*pit-.128*vein+.072*grainEdge);
            metal=.029+.683*gold*(1.-.72*oxide);
            rough=.547+.106*age+.172*small-.273*gold+.081*groove;
            relief=.00094*grain-.00273*groove+.00121*gold-.00059*vein-.00041*grainEdge;
          }
        }
        if(mode==39.||mode==40.){
          // Keep the polish on handled edges. Verdigris accumulates
          // where the raised wire shields the copper from abrasion.
          float mottled=n(q*vec2(28.1,42.4)+small*1.037);
          float patina=smoothstep(.64,.916,mottled+.26*hollows+.25*age);
          base=mix(base,vec3(.05,.106,.091),.337*patina);
          rough+=.041+.047*patina+.028*hollows;
        }else if(mode==41.){
          float glaze=fBm(P.xy*vec2(8.16,2.13)+1.117*small+streak*.45);
          float fissure=1.-smoothstep(.004,.027,abs(glaze+.12*pit-.577));
          base*=.714+.351*glaze+.237*small-.127*fissure;
          rough+=.082+.11*hollows;
          relief+=.00038*glaze-.00022*fissure;
          glow*=.34;
        }else if(mode==43.){
          float oxide=smoothstep(.483,.863,small+.132*pit);
          float red=smoothstep(.283,.593,color.r);
          base=mix(base,vec3(dot(base,vec3(.321,.557,.122))),.163+.083*red);
          base*=vec3(1.,.969,.926)*(.913+.193*oxide);
          rough+=.105+.074*red;
        }else if(mode==45.&&abs(nn.y)>.901&&min(panelSize.x,panelSize.y)>1.9){
          // Only the broad landings are cut in courses. Keep the caps on
          // the poles and the solid treads free of repeated paving joints.
          vec2 stone=P.xz/vec2(1.176,.794);
          stone.x+=mod(floor(stone.y),2.)*.5;
          float chisel=max(lampRib(stone.x,.0037),lampRib(stone.y,.0056));
          float block=n(floor(stone)+vec2(67.,18.));
          float dust=fBm(stone*.372+.241*small+block);
          base*=(.446+.342*dust+.267*block+.076*streak)*(1.-.571*chisel);
          rough+=.069+.092*chisel+.058*dust;
          relief+=.00073*dust-.00246*chisel;
        }
  `;
}
