// Keep the HTML entry as the single list of browser scripts and their order.
// Loading this module does not require a canvas, Three.js or a browser.
const {readFileSync}=require('node:fs');
const {resolve,join}=require('node:path');
const root=resolve(__dirname,'..');
const read=file=>readFileSync(join(root,file),'utf8');
const html=read('index.html');
const scripts=Array.from(html.matchAll(/<script defer src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g),m=>m[1]);

// Small geometry tools select only the sources needed for a particular job.
// Explicit paths also cover data and helpers that are not loaded by index.html.
function sourcePath(name){
  if(name.includes('/'))return name;
  const matches=scripts.filter(file=>file.startsWith('src/')&&file.endsWith('/'+name+'.js'));
  if(matches.length!==1)throw Error('Expected one source for '+name+', found '+matches.length);
  return matches[0];
}

function readScripts(names){
  return names.map(name=>read(sourcePath(name))).join('\n');
}
module.exports={root,read,html,scripts,sourcePath,readScripts};
