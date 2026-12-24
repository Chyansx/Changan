// Optional. Photograph the local model with its interface hidden. A single
// compact set of covers works both from file: and in the portable HTML.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),entry=pathToFileURL(path.join(root,'index.html')).href;
const views={
  night:'',mingde:'city/mingde',barge:'city/barge/prow',changle:'city/changle/cross',
  brewery:'city/brewery/supper',honglu:'city/honglu/drum',wards:'city/willows',
  gate:'gate',palace:'terrace',taiji:'taiji',dali:'dali',yuheng:'omen',quchi:'quchi',
  temple:'xuandu',west:'west',guishi:'guishi'
};

async function photograph(){
  const browser=await chromium.launch({channel:process.env.CHANNEL||'msedge'});
  const covers={},errors=[];
  try{
    const p=await browser.newPage({viewport:{width:544,height:282},offline:true,reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400))});
    await p.goto(entry);
    await p.waitForSelector('#status[hidden]',{state:'attached'});
    await p.keyboard.press('h');
    for(const [id,route]of Object.entries(views)){
      if(route)await p.evaluate(id=>{location.hash=id},route);
      await p.waitForFunction(id=>location.hash.slice(1)===id&&document.querySelector('main.hidden #status[hidden]'),route);
      const ok=await p.evaluate(async()=>{
        for(let i=0;i<8;i++)await new Promise(r=>requestAnimationFrame(r));
        const gl=document.querySelector('canvas').getContext('webgl2');
        return !gl.isContextLost()&&!gl.getError();
      });
      if(!ok||errors.length)throw Error(id+' '+errors.join('\n'));
      const jpeg=await p.screenshot({type:'jpeg',quality:81});
      if(jpeg.length<3400)throw Error('Check '+id+' exposure');
      covers[id]=jpeg.toString('base64');
      console.log(id,jpeg.length);
    }
  }finally{await browser.close()}
  const data=Object.entries(covers).map(([id,jpg])=>'  '+id+":'"+jpg+"'").join(',\n');
  fs.writeFileSync(path.join(root,'vendor','guide-covers.js'),
    '// Rebuild from the local model with node tools/bake-guide.cjs.\nconst cityGuideCovers={\n'+data+'\n};\n');
  require('./version-assets.cjs');
}
photograph().catch(e=>{console.error(e);process.exitCode=1});
