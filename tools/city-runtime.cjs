// Load the application scripts in the same order as the offline tour, without
// opening a GPU context. The geometry builders only need a 2D canvas for signs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,ImageData,Path2D}=require('@napi-rs/canvas');
const T=require('../vendor/three.min.js');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

function loadCity(exclude=[]){
  const skip=new Set(['view.js','vendor/three.min.js',...exclude]);
  const files=[...read('index.html').matchAll(/<script defer src="([^"?]+)[^"]*"><\/script>/g)]
    .map(m=>m[1]).filter(f=>!skip.has(f));
  const context=vm.createContext({THREE:T,document:{createElement:()=>createCanvas(1,1)},
    getComputedStyle:()=>({getPropertyValue:()=>'#dfae65'}),ImageData,Path2D,console,performance,atob,btoa,
    Math,Set,Map,Uint8Array,Float32Array,Uint16Array,Uint32Array,Uint8ClampedArray,TextDecoder});
  const evaluate=source=>vm.runInContext(source,context);
  evaluate(files.map(read).join('\n;\n'));
  return evaluate;
}
module.exports={T,read,root,loadCity};
