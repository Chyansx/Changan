// Run after changing a script, stylesheet or baked reflection. A new query
// on the document alone does not invalidate the browser's subresource cache.
const {createHash}=require('node:crypto');
const {readFileSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const root=join(__dirname,'..'),entry=join(root,'index.html');
const before=readFileSync(entry,'utf8');
let changed=0;
const after=before.replace(/(<(?:script defer src|link rel="stylesheet" href)=")([\w./-]+\.(?:js|css))(?:\?v=[\da-f]+)?"/g,
  (tag,prefix,file)=>{
    const source=readFileSync(join(root,file),'utf8').replaceAll('\r\n','\n');
    const id=createHash('sha256').update(source).digest('hex').slice(0,12);
    const next=prefix+file+'?v='+id+'"';
    if(tag!==next)changed++;
    return next;
  });
if(changed){
  if(process.argv.includes('--check'))process.exitCode=1;
  else writeFileSync(entry,after);
}
console.log(changed+' asset versions '+(process.argv.includes('--check')?'out of date':'updated'));
