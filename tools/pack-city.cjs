// Build a portable copy of the complete tour using the same order as index.html.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const target=path.join(root,'长安城-全城漫游.html');
execFileSync(process.execPath,[path.join(__dirname,'version-assets.cjs'),'--check'],{stdio:'inherit'});

const scripts=[];
const html=read('index.html')
  .replace(/<link rel="stylesheet" href="style\.css\?v=[\da-f]+">/,()=>'<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script defer src="([\w./-]+\.js)\?v=[\da-f]+"><\/script>\s*/g,(_,file)=>{
    const source=read(file);
    if(/<\/script/i.test(source))throw Error('Unsafe inline script in '+file);
    scripts.push('<script>\n'+source+'\n</script>');
    return '';
  });
if(!scripts.length||!html.includes('</body>')||/<script[^>]+\bsrc=|<link rel="stylesheet"/i.test(html))
  throw Error('Check the entry page for unbundled assets');

// An inline classic script does not honour defer. Wait until all the controls
// exist, and preserve explicit camera or room links when opening a bookmark.
const bundle=html.replace('</body>',()=>[
  '<!--\n'+read('vendor/LICENSE')+'\n-->',
  '<script>if(!location.hash&&!location.search)history.replaceState(null,"","#city");</script>',
  ...scripts,'</body>'
].join('\n'));
fs.writeFileSync(target,bundle);
console.log(target,scripts.length+' scripts',Buffer.byteLength(bundle)+' bytes');
