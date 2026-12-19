// The palette comes from the architecture. Metallic embrittlement, old
// brush marks and paper fibres sit in world space or in each leaf's UVs.
function fanwuSurfaces(){
  const m=fanwuFinish;
  return `
${yuhengAge}
        ${yuhengSurfaces()}else if(mode==0.||mode==${m.blackwood}.||mode==${m.bamboo}.||mode==${m.jadePaint}.){
          finishLayer=WOOD;
          vec2 w=abs(nn.y)>.71?P.xz:vec2(P.x+P.z,P.y);
          if(panelSize.y>panelSize.x||mode==${m.bamboo}.)w=w.yx;
          float knot=n(w*vec2(3.8,16.9)+2.391*small);
          float bands=n(w*vec2(6.53,91.)+knot*1.827);
          float pore=n(w*vec2(13.,268.)+.913*bands);
          float chip=smoothstep(.664,.963,.44*bands+.6*small+.313*pit+.097*hollows);
          float line=smoothstep(.727,.913,.418*bands+.794*pore+.06*pit);
          base*=.588+.229*knot+.317*bands+.134*pore+.104*pit-.188*line;
          bool green=mode==${m.jadePaint}.;
          if(green){
            // The mineral coating has rubbed back to dark amber in streaks.
            base=mix(base,vec3(.186,.091,.039),.561*chip+.059*line);
            base*=vec3(1.174,.92,.826);
          }
          rough=(green?.32:.403)+.099*bands+.085*pore+.164*age+.113*chip;
          relief=.00039*bands+.000172*pore-.000361*line-.00031*chip;
          metal=.021;
        }else if(mode==${m.glaze}.){
          float flakes=fBm(q*13.73+1.287*small);
          float salt=n(q*48.+flakes);
          float lap=lampRib(st.y+.018*n(q*5.44),.019);
          float craze=1.-smoothstep(.003,.053,abs(flakes+.13*grainFine-.46));
          base*=.677+.231*flakes+.246*small+.171*salt-.35*lap-.141*craze;
          base=mix(base,vec3(.081,.133,.119),.183*age);
          rough=.318+.156*flakes+.124*age+.137*lap;
          metal=.114;relief=.00038*salt-.00219*lap+.00064*flakes-.00028*craze;
        }else if(mode==${m.roundel}.){
          bool endTile=panelSize.x<.2;
          vec3 mould=stamp(endTile?vec2(0.,2.):vec2(2.,1.),st);
          float ridge=mould.r-.694*mould.b-.47*mould.g;
          finishLayer=endTile?STONE:BRASS;
          base*=.643+.26*small+.134*streak+.139*pit+.42*ridge;
          base=mix(base,vec3(.024,.106,.098),mould.g*.678);
          rough=.376+.175*small+.075*age-.102*mould.r;
          metal=endTile?.151:.782;
          relief=(endTile?.00124:.00418)*ridge+.000182*streak;
        }else if(mode==${m.paper}.||mode==${m.print}.||mode==${m.seal}.){
          float pulp=fBm(q*13.71+1.131*streak);
          float fibres=n(q*vec2(172.,29.)+pulp);
          base*=.649+.244*pulp+.119*small+.196*fibres+.136*pit;
          rough=.682+.186*fibres+.094*age;
          relief=.00031*fibres+.00019*pulp+.000132*pit;
          if(mode==${m.print}.||mode==${m.seal}.){
            float page=floor((st.x+.5)/2.);
            vec2 uv=clamp(vec2(st.x-2.*page,st.y),.001,.999);
            vec2 cell=vec2(1.),coord=uv;
            if(mode==${m.seal}.)coord.x=.5*(uv.x+step(6.724,length(P.xz)));
            else{
              if(page==2.||page==3.)cell=page==2.?vec2(2.,0.):vec2(0.,1.);
              else{
                cell=vec2(mod(page,2.),0.);
                coord.x=.5*(uv.x+step(4.,page));
              }
            }
            vec3 dye=stamp(cell,coord);
            float tooth=1.22-.183*age-.066*pit;
            base=mix(base,vec3(.398,.112,.064),.568*dye.g);
            base=mix(base,vec3(.013,.009,.006),sat(dye.b*tooth));
            base=mix(base,vec3(.51,.044,.022),sat(dye.r*tooth));
            vec2 border=min(uv,1.-uv);
            base*=.731+.269*smoothstep(.003,.049,min(border.x,border.y));
          }else if(panelSize.x>.32&&panelSize.y<.16){
            float edge=lampRib(P.y*234.+small,.117);
            base*=1.-.209*edge;
            relief-=edge*.000193;
          }
        }else if(mode==${m.ink}.){
          base*=.512+.621*small;rough=.119+.097*age;metal=.193;
          relief=streak*.000089;
        }else if(mode<-.5||mode==${m.felt}.||mode==${m.streamer}.||mode==${m.rope}.){
          bool strip=mode==${m.streamer}.;
          vec2 cloth=strip?st*vec2(.416,5.674):q;
          float thread=mode<-.5?silkFibre(st,grainFine):1.+.158*wovenSilk(cloth*vec2(201.,253.));
          float grain=n(cloth*vec2(94.1,29.7)+.727*small);
          float pile=n(cloth*vec2(337.,111.)+grain*1.55);
          float rim=fifth(1.-sat(dot(nn,V)));
          float cord=mode==${m.rope}.?lampRib((P.x+P.z+P.y)*187.,.13):0.;
          base*=thread*(.519+.341*grain+.189*pile+.277*small-.187*cord+.113*pit);
          metal=.012;rough=.721+.17*grain;
          relief=.00032*pile+.00043*thread-.00038*cord;
          glow=.076*sqrt(base)*rim;
          if(strip){
            vec3 silk=stamp(vec2(1.,2.),vec2(st.x,5.*st.y));
            float bead=silk.r*(.951-.235*age);
            base*=1.-.44*silk.b;
            base=mix(base,vec3(.037,.118,.084),.75*silk.g);
            base=mix(base,vec3(.719,.487,.239)*thread,bead);
            rough-=.229*bead;metal+=.341*bead;
            relief+=.00119*bead;
          }
        }else if(mode==${m.hide}.){
          float leather=n(q*112.+small);
          float crease=fBm(q*vec2(24.,7.)+2.11*small);
          base*=.61+.282*leather+.279*crease+.053*pit;
          rough=.481+.131*small+.107*age;
          relief=.000412*leather-.000626*crease;
        }else if(mode==${m.window}.||mode==${m.backlight}.){
          float wash=fBm(q*1.791+1.776*small);
          float gauze=wovenSilk(q*vec2(146.,207.));
          float paper=.611+.382*wash+.156*small+.062*gauze+.134*pit;
          vec2 inner=min(st,1.-st);
          float rim=.618+.382*smoothstep(.003,.098,min(inner.x,inner.y));
          float lower=1.-smoothstep(2.5,12.38,P.y);
          float nearBay=1.-smoothstep(2.11,9.27,abs(P.z-9.43));
          float lamp=1.-smoothstep(1.24,8.16,abs(P.z-3.54));
          vec3 tint;
          if(mode==${m.backlight}.){
            tint=vec3(1.774,1.808,2.381)*(.786+.337*smoothstep(3.4,5.61,P.y));
          }else if(P.x>14.){
            tint=vec3(.78,.831,.858)*(.097+lower*(.11+nearBay*.927));
          }else{
            tint=vec3(1.,1.173,1.533)*(.068+lower*(.079+.437*lamp+.117*nearBay));
          }
          glow=base*tint*rim*paper;lit=false;
        }else if(mode==${m.sunlight}.||mode==${m.frost}.){
          float veil=.83+.31*fBm(P.xz*.913+small*.518)+.116*pit;
          float well=smoothstep(18.3,22.3,P.y);
          if(mode==${m.frost}.)glow=base*vec3(.649,.912,1.236)*veil*(.824+.994*well);
          else glow=base*vec3(.663,1.419,1.851)*veil*(.916+.694*well);
          lit=false;
        }else if(mode==${m.lamp}.||mode==${m.glass}.){
          float glass=mode==${m.glass}.?1.:0.;
          float rim=1.-sat(dot(nn,V));
          float grain=n(q*vec2(47.,104.)+.68*small);
          float pulp=.758+.123*grain+.149*small+.083*pit;
          float hot=.479+.655*smoothstep(.012,.477,min(st.y,1.-st.y))+.063*rim;
          glow=pulp*base*mix(vec3(1.529,1.124,.826),vec3(.947,1.088,1.229),glass)*hot;
          lit=false;
        }else if(mode==${m.candle}.){
          float grain=n(q*49.+.778*small);
          base*=.821+.21*grain+.081*small;
          float top=smoothstep(.078,1.,st.y);
          rough=.427+.16*grain;relief=.00032*grain;
          glow=base*vec3(.988,.481,.136)*(.053+top*.476);
        }else if(mode==${m.flame}.){
          float body=smoothstep(.013,.314,st.y)*(1.-smoothstep(.394,.964,st.y));
          glow=mix(vec3(5.13,1.436,.241),vec3(28.3,18.81,5.476),body);
          lit=false;
        }else if(mode==7.){
          vec3 ink=texture(plaque,vec2(st.x,st.y*.5+step(4.64,P.y)*.5)).rgb;
          base=ink*ink;glow=base*.093;metal=.39;rough=.422;
        }else if(mode==2.){
          base*=.72+.38*small;rough=.337;metal=.84;
        }else if(mode==${m.pavement}.){
          finishLayer=STONE;
          vec2 p=P.xz-vec2(-3.792,11.82);
          vec2 tiles=p/vec2(1.533,1.448)+.5;
          float seed=n(floor(tiles)*2.421);
          float grout=max(lampRib(tiles.x,.00186),lampRib(tiles.y,.00192));
          float wash=fBm(p*vec2(.913,1.324)+2.078*small+seed);
          float vein=1.-smoothstep(.013,.082,abs(wash+.132*grainFine-.594));
          float pits=n(p*vec2(37.1,116.)+1.673*wash);
          float rub=n(p*vec2(2.41,25.39)+.721*small);
          vec2 disc=p/3.231+.5;
          vec3 trim=stamp(vec2(2.,2.),clamp(disc,.002,.998))*(1.-smoothstep(.486,.507,length(disc-.5)));
          float pattern=trim.r-.811*trim.b-.641*trim.g;
          base*=.388+.262*seed+.394*wash+.176*small+.177*pits+.127*vein;
          base*=1.-.539*grout+.452*pattern;
          base*=mix(vec3(.519,.64,.771),vec3(1.221,.97,.813),smoothstep(.42,7.6,P.x));
          rough=.256+.111*age+.089*wash-.113*rub-.059*trim.r;
          metal=.104+.447*trim.r;
          relief=.000865*wash+.000213*pits+.00026*rub+.00119*pattern-.00217*grout;
        }
        if(mode==39.||mode==40.){
          // Rubbed metal along a lip loses the lacquer before its flats.
          float salt=smoothstep(.49,.88,.62*small+.247*streak+.332*grainFine);
          float ox=age*.33+salt*.169;
          base=mix(base,vec3(.042,.098,.084),ox*.463);
          rough+=.064*salt;metal-=.114*ox;
        }
  `;
}
