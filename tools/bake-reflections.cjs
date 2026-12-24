/* Offline only. Capture scene-linear light in the project's own architecture.
   Requires Playwright and a WebGL 2 browser, see vendor/materials.md. */
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const size=32,samples=4;
// A single landmark can be relit without changing the other baked rooms.
const landmark=process.argv.find(arg=>arg.startsWith('--city='))?.slice(7);
const cityOnly=process.argv.includes('--city')||landmark!==undefined;
const rooms=['yuan','omen','council','chongming','jingwei','yanwu','fanwu','xuandu','guishi','taiji'].filter(k=>process.argv.includes('--'+k));
if(rooms.length+Number(cityOnly)>1)throw Error('Choose only one city or interior');
const room=rooms[0];

async function bake(){
  const browser=await chromium.launch({channel:process.env.CHANNEL||'msedge'});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
    const filename=path.join(root,'vendor','reflections.js');
    const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
    await page.addStyleTag({path:path.join(root,'style.css')});
    const keep={};
    if(cityOnly||room){
      // Keep all other probes byte-for-byte intact. The website
      // uses classic scripts; read the previous set in a separate block.
      const source=fs.readFileSync(filename,'utf8');
      await page.addScriptTag({content:'{'+source+'\nwindow.previousProbes=roomSamples;}'});
      const {size:oldSize,...previous}=await page.evaluate(()=>window.previousProbes);
      if(oldSize!==size)throw Error('Cube size changed; rebuild the full set');
      Object.assign(keep,previous);
    }
    // Use black probes so no previous bake feeds back into these captures.
    await page.addScriptTag({content:
      "const roomSamples=new Proxy({size:1},{get:(o,k)=>o[k]??btoa('\\0'.repeat(24))});"});
    for(const [,script] of html.matchAll(/<script defer src="([^"?]+)/g)){
      if(script!=='view.js'&&script!=='vendor/reflections.js')
        await page.addScriptTag({path:path.join(root,script)});
    }
    const data=await page.evaluate(({size,samples,cityOnly,room,landmark})=>{
      if(landmark!==undefined&&!Array.isArray(cityProbes[landmark]))
        throw Error('Unknown city landmark: '+landmark);
      const T=THREE,span=size*samples;
      const renderer=new T.WebGLRenderer({powerPreference:'high-performance'});
      renderer.setSize(span,span);
      if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('HDR colour attachment required');
      const camera=new T.PerspectiveCamera(90,1,.12,1200);
      const pixels=new Uint16Array(span*span*4);
      const decoded=T.DataUtils.fromHalfFloat;
      // Read the very same HDR target as the tour, before bloom, focus
      // and the display transform. This wrapper only lives in this page.
      const optics=createDetailOptics;
      let target;
      createDetailOptics=(...args)=>{
        const o=optics(...args),begin=o.begin;
        o.begin=(...params)=>{
          const result=begin.apply(o,params);
          target=result.target;
          return result;
        };
        o.finish=()=>false;
        return o;
      };
      const probes={};
      function record(build,lights,city=false){
        const scene=new T.Scene();
        const world=build(T,scene);
        const h=Math.PI/2;
        try{
          for(const [name,x,y,z,set] of lights){
            set?.(world);
            camera.position.set(x,y,z);
            const faces=[[0,-h],[0,h],[h,0],[-h,0],[0,Math.PI],[0,0]];
            const bytes=new Uint8Array(size*size*4*6);
            for(const [face,[pitch,yaw]] of faces.entries()){
              camera.rotation.set(pitch,yaw,0,'YXZ');
              world.draw(renderer,camera,true,0,0);
              if(target.texture.type!==T.HalfFloatType)throw Error('Expected an HDR image');
              renderer.readRenderTargetPixels(target,0,0,span,span,pixels);
              if(renderer.getContext().getError())throw Error('WebGL readback failed for '+name);
              // Cube sampling reverses both axes on the four vertical
              // faces. The zenith and nadir already have the correct up.
              const reverse=face!==2&&face!==3;
              for(let j=0;j<size*size;j++){
                const X=j%size*samples,Y=Math.floor(j/size)*samples;
                const index=4*(face*size*size+(reverse?size*size-1-j:j));
                for(let c=0;c<3;c++){
                  let sum=0;
                  for(let v=0;v<samples;v++)for(let u=0;u<samples;u++){
                    const f=decoded(pixels[4*((Y+v)*span+X+u)+c]);
                    if(!Number.isFinite(f))throw Error('Non-finite HDR colour in '+name);
                    // The atlas combines existing display-space buildings
                    // with encoded linear radiance before its film pass.
                    const light=Math.max(f,0);
                    sum+=city ? .49*light*light : light;
                  }
                  // Map linear 0..4 into eight bits, preserving dark wood.
                  bytes[index+c]=Math.round(255*Math.sqrt(Math.min(1,sum/(4*samples*samples))));
                }
                bytes[index+3]=255;
              }
            }
            probes[name]=btoa(String.fromCharCode(...bytes));
          }
        }finally{
          renderer.setRenderTarget(null);
          world.dispose();
          renderer.renderLists.dispose();
        }
      }
      try{
        if(!cityOnly){
          if(!room||room==='taiji')record(createTaiji,[
            ['taiji',-3.611,3.898,16.861],['taijiSeat',.197,5.343,-24.63]
          ]);
          if(!room||room==='guishi')record(createGuishi,[
            ['guishi',-2.263,3.126,-14.53],['guishiStalls',1.112,2.426,-45.76]
          ]);
          if(!room||room==='xuandu')record(createXuandu,[
            ['xuandu',.388,2.74,24.163],['xuanduStudy',...xuanduStudyPoint(.149,1.391,-1.559)],
            ['xuanduPool',42.17,-.392,24.37],['xuanduCreek',-5.86,9.084,-70.687]
          ]);
          if(!room||room==='yuan')record(createYuan,[['yuan',.403,4.218,2.331]]);
          if(!room||room==='omen')record(createOmen,[['omen',.826,3.761,4.612],['omenClerk',-3.418,2.122,9.718]]);
          if(!room||room==='council')record(createCouncil,[['council',.271,3.23,3.666],['councilDesk',-4.446,2.3,3.281]]);
          if(!room||room==='chongming')record(createChongming,[['chongming',-.132,9.621,9.166],['chongmingGate',.517,4.611,42.172]]);
          if(!room||room==='jingwei')record(createJingwei,[['jingwei',.394,3.48,2.973],['jingweiBench',.308,2.834,-17.612]]);
          if(!room||room==='yanwu')record(createYanwu,[['yanwu',1.7,11.4,6.12],['yanwuLodge',3.42,18.16,47.91]]);
          if(!room||room==='fanwu')record(createFanwu,[['fanwu',-3.546,3.631,7.083],['fanwuDesk',7.538,1.851,9.162]]);
          if(room)return probes;
          record(createPavilion,[['pavilion',0,3.14,4.35]]);
          record(createGate,[['gate',2.9,5.2,16.1],['terrace',1.6,22.83,-191]]);
          record(createQuchi,[['quchi',-1.13,2.68,21.72]]);
          record(createSeasonHall,[['seasons',0,2.6,16.8],['summerNight',0,2.6,16.8,w=>w.setTerm(11)]]);
          record(createArchive,[['archive',.48,2.53,9.87]]);
          record(createDali,[['dali',1,4.1,26.1],['nightCourt',1,4.1,26.1,w=>w.setLook(1)]]);
          record(createWest,[['west',2.37,2.63,41.3],['westNight',2.37,2.63,41.3,w=>w.setLook(2)]]);
        }
        const districts=landmark?cityProbes[landmark]:Object.values(cityProbes).flat();
        record(createCity,districts.map(p=>p.slice(0,4)),true);
        return probes;
      }finally{renderer.dispose()}
    },{size,samples,cityOnly,room,landmark}).catch(error=>{
      // A failed link can otherwise surface as an unrelated GL read error.
      if(errors.length)console.error(errors.join('\n'));
      throw error;
    });
    if(errors.length)throw Error(errors.join('\n'));
    const entries=Object.entries({...keep,...data}).map(([key,base64])=>{
      if(Buffer.from(base64,'base64').length!==size*size*24)throw Error('Incomplete probe '+key);
      const chunks=base64.match(/.{1,4096}/g);
      return '  '+key+':\n'+chunks.map(line=>"    '"+line+"'").join('+\n');
    });
    fs.writeFileSync(filename,'// Rebuild using tools/bake-reflections.cjs.\nconst roomSamples={size:'+
      size+',\n'+entries.join(',\n')+'\n};\n');
    require('./version-assets.cjs');
    console.log('Captured',Object.keys(data).join(', '));
  }finally{await browser.close()}
}
bake().catch(err=>{console.error(err);process.exitCode=1});
