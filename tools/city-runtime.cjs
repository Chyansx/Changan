// Load the application scripts in the same order as the offline tour, without
// opening a GPU context. The geometry builders only need a 2D canvas for signs.
const vm=require('node:vm');
const {createCanvas,ImageData,Path2D}=require('@napi-rs/canvas');
const T=require('../vendor/three.min.js');
const {read,scripts,sourcePath}=require('./project-files.cjs');

function loadCity(exclude=[]){
  const skip=new Set([sourcePath('view'),'vendor/three.min.js',...exclude]);
  const files=scripts.filter(file=>!skip.has(file));
  const context=vm.createContext({THREE:T,document:{createElement:()=>createCanvas(1,1)},
    ImageData,Path2D,console,performance,atob,btoa,
    Math,Set,Map,Uint8Array,Float32Array,Uint16Array,Uint32Array,Uint8ClampedArray,TextDecoder});
  const evaluate=source=>vm.runInContext(source,context);
  evaluate(files.map(read).join('\n;\n'));
  return evaluate;
}
module.exports={T,loadCity};
