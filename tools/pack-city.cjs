// Build a portable copy of the complete tour using the same order as index.html.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const archive=require('./portable-assets.cjs')();
const portableReader=require('./portable-reader.cjs');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const target=path.join(root,'长安城-全城漫游.html');
execFileSync(process.execPath,[path.join(__dirname,'version-assets.cjs'),'--check'],{stdio:'inherit'});

const html=read('index.html')
  .replace(/<link rel="stylesheet" href="style\.css\?v=[\da-f]+">/,()=>'<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script defer src="([\w./-]+\.js)\?v=[\da-f]+"><\/script>\s*/g,(_,file)=>{
    archive.add(file,read(file));
    return '';
  });
const {blocks,groups,count}=archive.finish();
if(!count||!html.includes('</body>')||/<script[^>]+\bsrc=|<link rel="stylesheet"/i.test(html))
  throw Error('Check the entry page for unbundled assets');

// tiny-inflate 1.0.3 (MIT) is included locally. Native DecompressionStream
// is asynchronous and would move startup past the existing error listener.
const runtime=[
  'const cityArchive=('+portableReader.toString()+')((function(){',
  'const module={};',read('tools/tiny-inflate/index.js'),'return module.exports;',
  '})(),function(id,release){',
  '  const block=document.getElementById("city-data-"+id);',
  '  if(release)block.remove();',
  '  return {text:block.textContent,length:Number(block.dataset.bytes)};',
  '});',
  'for(const group of '+JSON.stringify(groups)+')cityArchive.run(...group);'
].join('\n');
if(/<\/script/i.test(runtime))throw Error('Unsafe inline decoder');

// Inert data blocks stay out of the JS parser. Start after the controls
// exist, preserving explicit camera or room links from bookmarks.
const bundle=html.replace('</body>',()=>[
  '<!--\n'+read('vendor/LICENSE')+'\n'+read('tools/tiny-inflate/LICENSE')+'\n-->',
  '<script>if(!location.hash&&!location.search)history.replaceState(null,"","#city");</script>',
  ...blocks.map(({text,length},i)=>'<script type="application/octet-stream" id="city-data-'+i+
    '" data-bytes="'+length+'">'+text+'</script>'),
  '<script>\n'+runtime+'\n</script>','</body>'
].join('\n'));
fs.writeFileSync(target,bundle);
console.log(target,count+' scripts',Buffer.byteLength(bundle)+' bytes');
