// Wood, stone, metal and glaze use the same measured finish layers as
// the other court buildings. Local cloth coordinates carry the embroidery
// across pleats and along the turn of each sleeve.
function jingweiSurfaces(){
  const {lamp,aisleLamp,flame,pearl}=jingweiFinish;
  return `
${yuhengAge}
        ${yuhengSurfaces()}else if(mode==${lamp}.||mode==${aisleLamp}.||mode==${flame}.||mode==${pearl}.){
          // Tiny flames keep a white heart, a yellow edge and a copper foot.
          if(mode==${flame}.){
            float heat=1.-smoothstep(.41,.961,st.y);
            float neck=smoothstep(.03,.34,st.y);
            glow=mix(vec3(9.8,2.833,.616),vec3(46.4,32.58,11.73),heat*neck);
          }else{
            float sleeve=1.-smoothstep(.178,.524,abs(st.y-.5));
            float pulp=n(q*vec2(36.,92.)+.332*streak);
            float warm=.782+.118*pulp+.186*small+.128*grainFine;
            // Width varies between otherwise identical square lights. Only
            // the two dimmer lamps in the passage use the denser paper.
            float intensity=mode==${aisleLamp}.0 ? .341 : mode==${pearl}.0 ? 1.511 : 1.641;
            glow=base*vec3(1.,1.095,1.017)*warm*intensity*(.513+.518*sleeve);
          }
          lit=false;
        }else if(mode<-.5||mode==47.||mode==58.){
          float yarn=mode<-.5?silkFibre(st,grainFine):1.+.117*wovenSilk(q*vec2(313.,257.));
          float fibre=n(q*vec2(147.,46.)+small*1.16);
          float lustre=fifth(1.-sat(dot(nn,V)));
          base*=yarn*(.696+.28*small+.251*fibre+.189*pit);
          rough=.769+.153*fibre;metal=.008;
          relief=.000372*yarn+.000265*fibre+.000136*pit;
          glow=.054*sqrt(base)*lustre;
        }else if(mode==49.){
          finishLayer=STONE;
          vec2 pos=P.xz+vec2(.078,.132);
          vec2 tile=pos/vec2(1.746,1.224);
          tile.x+=.5*mod(floor(tile.y),2.);
          float seed=n(floor(tile)*1.71);
          float joint=max(lampRib(tile.x,.0021),lampRib(tile.y,.0029));
          float inclusion=fBm(pos*vec2(.782,1.116)+2.19*small+seed*3.167);
          float vein=1.-smoothstep(.007,.062,abs(inclusion*.73+.219*grainFine-.456));
          float track=1.-smoothstep(.423,1.69,abs(P.x-.047));
          float wear=n(pos*vec2(8.13,1.744)+1.126*small);
          float scuff=smoothstep(.454,.827,wear+.153*pit);
          base*=.524+.262*seed+.313*small+.326*inclusion+.096*vein+.084*pit;
          base*=vec3(1.,1.019,.992)*(1.-.52*joint);
          rough=.418+.13*inclusion+.088*age-.087*track-.057*scuff;
          metal=.067;
          relief=.000746*inclusion-.000227*vein+.000323*wear-.00273*joint;
        }else if(mode==50.){
          // Alternate the tie across the broad reeds. Each strand and the
          // dark space beside it disappear at their respective pixel sizes.
          vec2 pos=P.xz+vec2(.038,.063);
          vec2 reed=pos*vec2(21.,74.);
          float tie=lampRib(reed.x,.096);
          float groove=lampRib(reed.y,.097);
          float turn=wovenSilk(.5*reed);
          float band=n(vec2(floor(reed.x),.417*pos.y));
          float joint=lampRib(pos.x*3.833,.016);
          float fibres=n(pos*vec2(193.,26.)+.623*small);
          float tooth=.983-.402*tie-.31*groove+.212*turn-.264*joint;
          base*=tooth*(.592+.239*small+.282*band+.244*fibres+.104*pit);
          float cord=1.-smoothstep(.021,.052,abs(abs(P.x)-7.352));
          base=mix(base,vec3(.216,.039,.037),cord);
          rough=.693+.091*hollows+.108*fibres;
          relief=.00138*tooth+.00046*turn+.000357*pit;
        }else if(mode==51.||mode==53.||mode==62.||mode==64.){
          float yarn=wovenSilk(q*vec2(187.,231.));
          float pile=n(q*vec2(43.,186.)+grainFine*.491);
          float edge=fifth(1.-sat(dot(nn,V)));
          float silk=.79+.26*small+.203*grainFine+.131*yarn+.109*pile;
          vec3 dye=vec3(0.);
          if(mode==51.){
            // st.y is in units of cloth width. Only the key fret repeats.
            dye=stamp(vec2(0.,step(1.,st.y)),vec2(clamp(st.x,.001,.999),max(.003,st.y)));
            base*=vec3(.761,.821,1.046);
          }else if(mode==53.){
            vec2 uv=vec2(1.006,.006)+vec2(.988,1.988)*clamp(st,0.,1.);
            dye=texture(ornament,uv/3.).rgb*vec3(.697,.89,.921);
            base*=vec3(.823,.927,1.072);
          }else if(mode==62.){
            dye=stamp(vec2(0.,1.),vec2(st.y*2.35,st.x*5.87));
            dye*=.613*(1.-smoothstep(.219,.238,st.y));
            float dotwork=lampRib(st.x*14.+.5,.056)*lampRib(st.y*18.,.076);
            base*=1.+.913*dotwork;
          }else{
            bool mainRug=color.r>.934;
            dye=stamp(vec2(mainRug?1.:0.,2.),clamp(st,.001,.999));
            if(mainRug)base=vec3(.361,.127,.098);
            silk*=.783+.223*pile;
          }
          float bright=dye.r*(.917-.138*age+.102*pile);
          vec3 gold=mode==51.?vec3(.717,.453,.183):vec3(.763,.546,.282);
          vec3 mineral=mode==53.?vec3(.031,.153,.177):vec3(.023,.086,.073);
          base=mix(base,mineral,dye.g);
          base=mix(base,vec3(.044,.018,.036),dye.b*.861);
          base=mix(base,gold,bright)*silk;
          rough=.752+.098*pile-.243*bright;
          metal=.017+.306*bright;
          relief=.000277*pit+.000312*yarn+.000478*pile+.00142*bright;
          glow=edge*sqrt(base)*.037;
          if(mode==51.)glow+=vec3(.142,.116,.067)*bright*(.7+.3*small);
          if(mode==62.)base*=vec3(.563,.741,.829);
        }else if(mode==52.||mode==60.||mode==63.){
          float fibres=n(q*vec2(183.,56.)+.716*pit);
          float pulp=fBm(q*14.64+small*.947);
          base*=.753+.128*small+.133*fibres+.154*pulp+.11*pit;
          rough=.769+.127*fibres;
          relief=.000336*fibres+.000273*pit;
          if(mode==60.){
            // A narrow return is written across the cut sheet.
            float ratio=panelSize.x/max(.01,panelSize.y);
            vec2 uv=ratio>1.91?vec2(st.y,1.-st.x):st;
            float page=min(ratio,1./ratio);
            float col=page<.613?2.:color.g>.865?1.:0.;
            vec3 script=stamp(vec2(2.,col),clamp(uv,.001,.999));
            float soak=.979-.169*small-.11*pit;
            base=mix(base,vec3(.361,.089,.056),.428*script.g);
            base=mix(base,vec3(.012,.008,.009),script.b*soak);
            base=mix(base,vec3(.438,.05,.024),script.r*soak);
            float border=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
            base*=.839+.161*smoothstep(0.,.042,border);
          }else if(mode==63.){
            float edge=lampRib(P.y*318.+.066*small,.106);
            if(abs(nn.y)>.82)edge=lampRib(length(st-.5)*8.34,.076);
            base*=1.-edge*.251;
            relief-=edge*.000268;
          }
        }else if(mode==54.||mode==55.){
          float pulp=fBm(q*1.64+.639*small);
          float fibre=wovenSilk(q*vec2(168.,231.));
          float paper=.668+.288*pulp+.146*small+.119*grainFine+.052*fibre;
          float lower=1.-smoothstep(4.457,8.094,P.y);
          float west=1.-smoothstep(1.4,8.2,P.x);
          float aisle=1.-smoothstep(2.192,7.838,abs(P.z+1.794));
          float rear=1.-smoothstep(-22.174,-15.736,P.z);
          float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
          float band=.593+.407*smoothstep(.001,.096,edge);
          float power=.068+.221*rear+west*(.137+1.581*aisle+1.384*rear+.149*lower);
          if(mode==55.)power=.099+.148*lower;
          vec3 tint=mix(vec3(.811,.907,1.164),vec3(1.131,1.198,1.091),west);
          glow=base*tint*power*paper*band*(.397+.711*lower);
          lit=false;
        }else if(mode==57.){
          vec2 uv=st*vec2(8.,12.);
          float wicker=lampRib(uv.x,.057);
          float weave=lampRib(uv.y,.096);
          float ridge=wovenSilk(.5*uv);
          float straw=n(vec2(97.*st.x,161.*st.y)+.214*small);
          base*=.743+.247*straw+.323*small-.333*weave-.208*wicker+.097*ridge;
          rough=.576+.17*straw+.081*age;
          relief=.000675*ridge+.000392*pit-.000471*wicker;
        }else if(mode==59.){
          vec2 cut=st-.5;
          float rings=lampRib(length(cut*vec2(1.,.648))*8.6+.323*small,.091);
          base*=.828+.297*grainFine+.136*small-.216*rings;
          rough=.64+.09*age;relief=-.000274*rings;
        }else if(mode==61.){
          float drip=fBm(vec2(st.x*13.,st.y*2.7)+.139*small);
          base*=.753+.157*drip+.114*small;
          rough=.483+.127*drip;
          glow=base*vec3(.849,.419,.072)*(.353+.693*st.y);
          relief=.000654*drip;
        }
        if(mode==42.)glow*=.836;
        if(mode==43.){
          // Built-up red lacquer shows rubbed lighter wood on the desks.
          float red=smoothstep(.277,.484,color.r);
          float dull=dot(base,vec3(.396,.433,.171));
          base=mix(base,vec3(dull),.198+.138*red);
          base*=vec3(1.-.037*red,.946,.973);
          rough+=.047*age+.096*red;
        }
  `;
}
