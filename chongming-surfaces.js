// A sewn edge follows the cloth UVs even round the back of a fold.
// Filter the actual stroke width when it falls below one pixel.
const chongmingNeedle=`
    float threadLine(float d,float halfWidth){
      float px=max(.00001,.54*fwidth(d));
      float radius=max(halfWidth,px);
      return halfWidth/radius*(1.-smoothstep(radius-px,radius+px,abs(d)));
    }
    float courtNeedle(vec2 uv){
      // Two tapered gold stems flare towards the top of the great curtain.
      float t=clamp((.919-uv.y)/.842,0.,1.);
      float stem=.267+.141*pow(1.-t,6.)+.033*pow(t,7.);
      float radius=.002+.0075*pow(max(0.,sin(PI*t)),.66);
      float d=abs(uv.x-.5)-stem;
      float edge=threadLine(d,radius);
      float hair=threadLine(d+.023,.0018);
      float taper=smoothstep(.073,.081,uv.y)*(1.-smoothstep(.914,.919,uv.y));
      float hem=threadLine(uv.y-.0085,.0015);
      return max(hem,max(edge,.64*hair)*taper);
    }
    // Ink below the metallic wrapping remains visible in diffuse light.
    void brocade(vec3 filaments,float fibre,inout vec3 pigment,
                  inout float roughness,inout float alloy,inout float bump){
      float thread=filaments.r*(.86+.12*fibre);
      pigment=mix(pigment,vec3(.314,.287,.203),.35*filaments.g);
      pigment=mix(pigment,vec3(.78,.478,.161),thread)*(1.-.334*filaments.b);
      roughness-=thread*.282;
      alloy+=.552*thread+.067*filaments.g;
      bump+=.0019*thread+.0008*filaments.g-.00083*filaments.b;
    }
`;

function chongmingSurfaces(){
  return `
${yuhengAge}
        ${yuhengSurfaces()}else if(mode==1.){
          // Soft light behind the mulberry paper, divided by the real bars.
          float high=smoothstep(5.4,23.,P.y);
          float pulp=fBm(q*2.019+small*1.49);
          float laid=lampRib(P.y*32.+.269*small,.065);
          float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
          float film=.791+.271*pulp+.074*pit-.093*laid;
          glow=base*mix(vec3(.285,.242,.181),vec3(.914,.958,1.182),high)
            *film*(.678+.322*smoothstep(.009,.13,edge));
          lit=false;
        }else if(mode==46.){
          float fibre=wovenSilk(st*vec2(241.,89.));
          float fall=1.-smoothstep(.211,.524,abs(st.y-.5));
          float pulp=.414+.322*small+.104*fibre+.189*grainFine+.499*fall;
          float bloom=P.y>7.?2.52:P.y<.56?.916:2.387;
          glow=base*vec3(1.,.989,.895)*pulp*bloom;
          lit=false;
        }else if(mode==47.){
          float fringe=silkFibre(st,grainFine);
          base*=fringe;
          rough=.717+.139*small;
          relief=.000311*fringe;
          glow=.057*sqrt(base)*fifth(1.-sat(dot(nn,V)));
        }else if(mode==48.||mode==52.){
          // Read the course number and the distance along the chamfered
          // pier face, so each impression has one fixed die on every brick.
          vec3 die;
          if(mode==52.){
            float run=panelSize.y/max(.029,3.5*panelSize.x);
            die=stamp(vec2(1.,2.),st*vec2(1.,run));
          }else if(panelSize.x>1.49*panelSize.y){
            die=stamp(vec2(0.,2.),st);
          }else{
            vec2 along=P.xz-vec2(sign(P.x)*15.26,14.86);
            float column=floor(dot(along,vec2(N.z,-N.x))/.61+.5);
            float row=floor((P.y-4.77)/.61);
            float type=abs(panelSize.x-panelSize.y)<.001?mod(column+2.*row,3.):1.;
            die=stamp(vec2(type,1.),st);
          }
          finishLayer=BRASS;
          vec4 wear=texture(buildingMaps,vec3(q*.794,5.))-.502;
          float old=smoothstep(.031,.363,wear.g+.137*hollows+.173*age);
          float bright=smoothstep(.297,.777,base.r);
          vec3 face=mix(base,vec3(.065,.097,.092),old*.267);
          vec3 leaf=mix(vec3(.493,.303,.128),vec3(.964,.712,.344),bright);
          float exposed=die.r*(.794+.137*small-.374*old);
          base=mix(face,leaf,exposed);
          base=mix(base,vec3(.63,.513,.302),.53*die.g);
          base*=.667+.287*streak+.227*small+.488*wear.r-.677*die.b;
          rough=.331+.172*old+.089*grainFine-.087*exposed;
          metal=.733+.111*exposed-.186*old;
          relief=.000491*wear.r+.00298*exposed+.00181*die.g-.00423*die.b;
          if(mode==48.){
            vec2 bounds=min(st,1.-st);
            float lip=min(bounds.x,bounds.y);
            float bevel=threadLine(lip-.037,.018);
            float groove=threadLine(lip-.083,.013);
            float patina=smoothstep(.387,.89,small+.32*hollows+.176*wear.r);
            base*=1.-.317*patina-.511*groove+.379*bevel;
            rough+=.135*patina-.067*bevel;
            relief+=.0036*bevel-.0028*groove;
          }
        }else if(mode==49.){
          // Large jointed pavers, the incised pattern worn almost smooth
          // along the path. Cut lines cross the ramps without a UV restart.
          finishLayer=STONE;
          vec2 unit=P.xz/2.133+vec2(.5,.184);
          vec2 tile=floor(unit);
          float joint=max(lampRib(unit.x,.0031),lampRib(unit.y,.0031));
          float seam=max(lampRib(unit.x,.0096),lampRib(unit.y,.0096));
          float grain=n(tile+3.);
          float cloud=fBm(P.xz*.934+vec2(1.849*grain,.33*small));
          float marble=fBm(P.xz*vec2(3.12,6.03)+3.17*cloud);
          float vein=1.-smoothstep(.007,.042,abs(marble-.33+.099*pit));
          float path=1.-smoothstep(2.3,5.,abs(P.x)+.63*cloud);
          float wear=path*.48+.52*cloud;
          vec3 pattern=stamp(vec2(2.,2.),unit)*(1.-.681*wear);
          base*=.356+.237*grain+.453*cloud+.285*marble+.102*vein+.094*pit;
          base*=1.-.443*joint-.12*seam-.466*pattern.b;
          base=mix(base,vec3(.423,.371,.248),.772*pattern.r+.528*pattern.g);
          rough=.374+.143*cloud+.159*age-.073*wear+.159*joint;
          metal=.067+.279*pattern.r;
          base*=1.-.267*path;
          relief=.001783*marble+.00091*grainFine-.00456*joint-.00231*seam
            -.003269*pattern.b+.001252*pattern.r;
        }else if(mode==50.){
          vec2 uv=vec2(st.x,P.z/3.459);
          vec3 border=stamp(vec2(1.,0.),uv);
          float thread=wovenSilk(uv*vec2(812.,659.));
          float nap=n(q*vec2(191.,74.)+.45*small);
          float twist=n(q*vec2(45.,198.)+.532*nap);
          float centre=1.-smoothstep(.13,.44,abs(st.x-.5)+.115*pit);
          float faded=fBm(P.xz*vec2(1.629,.933)+.28*small)+.21*centre;
          base=mix(base*vec3(.461,.664,.871),vec3(.117,.053,.054),.57*faded);
          base*=.547+.271*nap+.357*twist+.208*small+.154*thread;
          rough=.846+.079*nap-.08*centre;
          relief=.00132*nap+.000517*twist+.000427*thread;
          brocade(border*vec3(.56,.36,.91),thread,base,rough,metal,relief);
        }else if(mode==51.||mode==53.||mode==58.){
          bool longSilk=mode==53.;
          vec2 uv=longSilk?st*vec2(3.554,22.718):st;
          float warp=n(uv*vec2(292.,11.3)+.335*small);
          float weft=n(uv*vec2(18.6,165.)+.423*warp);
          float fibre=wovenSilk(uv*vec2(473.,299.));
          float slub=warp*.58+weft*.42;
          float faded=fBm(uv*vec2(3.451,1.871)+.31*small);
          float edge=abs(st.x-.5);
          vec3 gilt=vec3(0.);
          if(longSilk){
            gilt.r=max(courtNeedle(st),.91*threadLine(edge-.461,.0033));
          }else if(mode==51.){
            vec2 embroidery=st/vec2(1.,1.06);
            gilt=stamp(vec2(0.,0.),embroidery)*(1.-smoothstep(.981,1.,embroidery.y));
            float trim=max(.93*threadLine(edge-.449,.0048),.63*threadLine(edge-.429,.0026));
            gilt.r=max(gilt.r,max(trim,threadLine(st.y-.036,.0055)));
          }else{
            gilt=stamp(vec2(2.,0.),st)*vec3(.497,.431,.92);
          }
          float folded=1.-.218*smoothstep(.47,.5,edge);
          base*=folded*(.57+.346*slub+.312*faded+.168*fibre+.103*pit);
          base=mix(base,vec3(.118,.139,.177),.168*age);
          rough=.715+.171*weft+.046*pit;
          metal=.019;
          relief=.00047*fibre+.000275*warp+.00035*weft;
          brocade(gilt,fibre,base,rough,metal,relief);
          float grazing=fifth(1.-sat(dot(nn,V)));
          glow=sqrt(base)*(.029+.122*grazing)*(.321+.819*slub);
        }else if(mode==54.){
          finishLayer=PLASTER;
          vec2 wall=vec2(dot(P.xz,vec2(N.z,-N.x)),P.y);
          float lift=wall.y/1.948;
          float row=floor(lift),offset=.5*mod(row,2.);
          float slab=wall.x/3.79+offset;
          float cut=max(lampRib(lift,.0037),lampRib(slab,.0019));
          float quarry=n(vec2(floor(slab),row)+vec2(83.,44.));
          float wash=fBm(wall*vec2(.514,.263)+small*.185);
          float run=fBm(wall*vec2(3.76,.332)+wash*.472);
          float crack=smoothstep(.683,.844,run+.103*pit);
          base*=.409+.286*wash+.221*quarry+.347*run+.126*grainFine-.219*cut-.143*crack;
          rough=.623+.179*wash+.093*age;
          relief=.00293*run+.000642*grainFine-.002467*cut-.00133*crack;
        }else if(mode==55.){
          finishLayer=WOOD;
          vec2 board=P.xz;
          float seam=lampRib(board.x*2.169,.01);
          float sweep=fBm(board*vec2(6.27,.674));
          float grain=n(board*vec2(89.667,1.82)+3.281*sweep+.614*small);
          base*=.575+.291*sweep+.377*grain+.114*pit-.339*seam;
          rough=.442+.193*grain+.107*age;
          relief=.000614*grain+.000532*sweep-.00321*seam;
        }else if(mode==56.){
          // Cut platelets of nacre. Thin lamellae turn from petrol blue
          // to amethyst on the flanks, beneath a scratched clear surface.
          float flake=n(P.zy*vec2(4.6,8.07)+.226*small);
          float streaks=n(q*vec2(37.5,5.95)+flake*2.087);
          float axis=1.-sat(dot(nn,V));
          float phase=2.19*flake+.76*streaks+5.5*axis;
          vec3 shift=vec3(.48,.67,.81)+vec3(.43,.38,.36)*cos(vec3(2.31,.13,-1.94)+phase);
          base=base*(.7+.462*streaks)+.318*shift*shift*(.412+.588*axis);
          glow=.066*base*(.625+.375*flake);
          rough=.184+.166*flake+.071*age;
          metal=.431;
          relief=.000242*streaks+.000251*grainFine;
        }else if(mode==57.){
          vec2 u=P.xz;
          float swell=n(u*vec2(1.477,4.161));
          float wave=n(u*vec2(2.924,18.536)+1.566*swell);
          float curl=n(u*vec2(6.13,37.411)+.341*wave);
          base*=.641+.236*swell+.266*wave;
          metal=.06;rough=.158+.099*curl;
          relief=.0057*swell+.0024*wave+.000527*curl;
        }else if(mode==59.){
          // Traces of mineral in a translucent blue cabochon. The dark seat
          // shows through at the edge, with a narrow return of sky below.
          vec2 face=st*2.-1.;
          float r2=dot(face,face);
          vec2 cut=face+vec2(.47*face.y-.173*V.x,.053*V.y);
          vec2 band=cut*vec2(4.637,9.536)+vec2(4.337,2.276)*P.x;
          float strand=fBm(band+.637*small);
          float cloud=fBm(cut*4.3+.074*P.xy+.241*strand);
          float silk=n(band*vec2(3.41,1.527)+strand);
          float vein=smoothstep(.523,.778,strand+.09*silk);
          float foil=.616+.546*cloud+.213*vein+.141*silk;
          float edge=smoothstep(.431,.936,r2);
          float light=smoothstep(-.11,.806,-face.y+.095*V.y);
          vec3 water=mix(vec3(.021,.075,.312),vec3(.079,.281,.812),light);
          vec3 body=mix(base,water,.85)*foil;
          float ring=1.-smoothstep(.038,.203,abs(r2-.574+.043*strand));
          glow=body*(.224+.229*light+.211*ring)*(1.-.851*edge);
          glow+=vec3(.086,.128,.211)*vein*(.293+.532*cloud)*(1.-edge);
          base=body*(.683-.415*edge);
          metal=.132;rough=.128+.067*small+.041*grainFine;
          relief=.000074*grainFine+.000021*strand;
        }
        if(mode==42.){
          float grazing=fifth(1.-sat(dot(nn,V)));
          float lapis=fBm(q*5.63+.619*small);
          glow=base*(.159+.118*streak+.27*lapis+.227*grazing);
          base*=.497+.318*lapis;
          rough=.151+.117*lapis;
        }
  `;
}
