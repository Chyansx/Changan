const {deflateRawSync}=require('node:zlib');

// A pair of printable ASCII digits has 94² states. Exclude "<" so a
// payload can never close its inert script element, even inside a comment.
function ascii(bytes){
  const text=Buffer.alloc(2*Math.ceil(bytes.length*8/13));
  let bits=0,buffer=0,p=0;
  function pair(n){
    const a=n%94,b=n/94|0;
    text[p++]=32+a+(a>=28);
    text[p++]=32+b+(b>=28);
  }
  for(const byte of bytes){
    buffer|=byte<<bits;
    bits+=8;
    if(bits>=14){
      const width=(buffer&8191)<644?14:13;
      pair(buffer&((1<<width)-1));
      buffer>>>=width;bits-=width;
    }
  }
  if(bits)pair(buffer);
  return {length:bytes.length,text:text.toString('ascii',0,p)};
}

// Static byte rANS. One distribution per texture plane or shadow gradient.
// Round rare symbols first. The common ones absorb any rounding error.
function encode(values,groups,count){
  const frequencies=new Uint32Array(count*256),base=new Uint16Array(frequencies.length);
  for(let i=0;i<values.length;i++)frequencies[groups[i]*256+values[i]]++;
  const tables=Buffer.alloc(count*512);
  for(let row=0;row<frequencies.length;row+=256){
    let total=0,slots=4096;
    const symbols=[];
    for(let j=row;j<row+256;j++)if(frequencies[j]){
      total+=frequencies[j];symbols.push(j);
    }
    symbols.sort((a,b)=>frequencies[a]-frequencies[b]);
    for(const j of symbols){
      const n=frequencies[j];
      frequencies[j]=Math.max(1,Math.round(n*slots/total));
      slots-=frequencies[j];total-=n;
    }
    let position=0;
    for(let j=row;j<row+256;j++)if(frequencies[j]){
      base[j]=position;
      position+=frequencies[j];
      tables.writeUInt16LE(frequencies[j],j*2);
    }
  }
  const header=deflateRawSync(tables),data=Buffer.alloc(values.length*2+4);
  let p=data.length,state=65536;
  for(let i=values.length-1;i>=0;i--){
    const j=groups[i]*256+values[i],f=frequencies[j];
    while(state>=f*4096){data[--p]=state;state>>>=8}
    state=Math.floor(state/f)*4096+state%f+base[j];
  }
  data.writeUInt32LE(state,p-4);
  const length=Buffer.alloc(4);
  length.writeUInt32LE(header.length);
  return Buffer.concat([length,header,data.subarray(p-4)]);
}

// One neighbour is the preceding vertex. Find a second at the distance
// of a repeated ring, face or instance in the same baked mesh batch.
function contact(data,parts){
  const log=Float64Array.from({length:256},(_,i)=>Math.log2(i+1));
  const bins=Uint8Array.from(log,x=>Math.min(7,x));
  const values=Buffer.alloc(data.length),groups=Buffer.alloc(data.length),runs=[];
  let start=0;
  for(const part of parts){
    const [,instances,vertices]=part.split('/'),size=instances*vertices,end=start+size;
    let stride=2,best=Infinity;
    // Sample up to 1024 points per candidate, independent of the size of the assembly.
    const consider=step=>{
      if(step>size/2||step<2)return;
      let loss=0,n=0;
      for(let i=start+step;i<end;i+=1+(size>>10)){
        loss+=log[Math.abs(data[i]-data[i-step])];n++;
      }
      if(loss/n<best){stride=step;best=loss/n}
    };
    for(let step=2;step<=Math.min(96,size/2);step++)consider(step);
    if(vertices>96)consider(Number(vertices));
    for(let i=start;i<end;i++){
      const a=data[i-1]|0,b=data[i-stride]|0,c=data[i-stride-1]|0;
      const pred=Math.min(Math.max(a,b),Math.max(Math.min(a,b),a+b-c));
      groups[i]=bins[Math.abs(a-c)]*8+bins[Math.abs(b-c)];
      values[i]=a>b?data[i]-pred:pred-data[i];
    }
    if(runs.at(-1)===stride)runs[runs.length-2]=end;
    else runs.push(end,stride);
    start=end;
  }
  if(start!==data.length)throw Error('Contact lengths disagree with batch metadata');
  return [encode(values,groups,64),runs];
}

function cost(counts){
  let bits=0;
  for(const n of counts)if(n)bits-=n*Math.log2(n);
  return bits;
}

// Some layers share colour with a preceding channel. Compare byte differences
// on a sample first, then select a predictor on the exact palette ranks.
function texture(data,width,size,depth){
  if(data.length!==4*depth*size)throw Error('Unexpected texture dimensions');
  const values=Buffer.alloc(data.length),groups=Buffer.alloc(data.length),planes=[];
  const rank=Buffer.alloc(size),trial=Buffer.alloc(size);
  const offset=j=>(j>>2)*size*4+(j&3);
  for(let j=0;j<depth*4;j++){
    const start=offset(j);
    let ref=-1,best=Infinity;
    for(let r=-1;r<j;r++){
      const counts=new Uint32Array(256),other=offset(r);
      for(let i=0;i<size;i+=47)counts[(data[start+4*i]-(r<0?0:data[other+4*i]))&255]++;
      const bits=cost(counts);
      if(bits<best){ref=r;best=bits}
    }
    const palette=[],index=new Uint8Array(256),other=offset(ref);
    for(let i=0;i<size;i++){
      rank[i]=data[start+4*i]-(ref<0?0:data[other+4*i]);
      index[rank[i]]=1;
    }
    for(let i=0;i<256;i++)if(index[i]){index[i]=palette.length;palette.push(i)}
    for(let i=0;i<size;i++)rank[i]=index[rank[i]];
    let min=Infinity,mode=0;
    for(let m=0;m<6;m++){
      const counts=new Uint32Array(256);
      for(let i=0;i<size;i++){
        const a=rank[i-1]|0,b=rank[i-width]|0,c=rank[i-width-1]|0;
        const pred=m===0?0:m===1?a:m===2?b:m===3?(a+b)>>1:m===4?a+b-c:
          Math.min(Math.max(a,b),Math.max(Math.min(a,b),a+b-c));
        trial[i]=rank[i]-pred;
        counts[trial[i]]++;
      }
      const bits=cost(counts);
      if(bits<min){min=bits;mode=m;values.set(trial,j*size)}
    }
    planes.push([mode,palette,ref]);
    groups.fill(j,j*size,(j+1)*size);
  }
  return [encode(values,groups,planes.length),planes];
}

// Only parse the data literals generated by the baking tools. The path
// tables use atob directly and remain byte-for-byte original classic scripts.
function archive(){
  const blocks=[],scripts=[];
  const store=bytes=>blocks.push(ascii(bytes))-1;
  function add(file,source){
    if(/^vendor\/(?:[\w-]+-fields|reflections)\.js$/.test(file)||
      /^vendor\/[\w-]+-contact\.js$/.test(file)&&source.includes('parts:')){
      const literal=source.match(/\bconst (\w+)\s*=\s*(\{[\s\S]*\})\s*;\s*$/);
      if(!literal)throw Error('Invalid asset declaration in '+file);
      const meta=JSON.parse(literal[2].replace(/([{,]\s*)(\w+)\s*:/g,'$1"$2":')
        .replace(/'\s*\+\s*'/g,'').replaceAll("'",'"'));
      const properties={};
      for(const [key,value] of Object.entries(meta)){
        if(typeof value!=='string')continue;
        const data=Buffer.from(value,'base64');
        if(data.toString('base64')!==value)throw Error('Invalid base64 in '+file);
        const [bytes,model]=meta.parts?contact(data,meta.parts):
          texture(data,meta.width||meta.size,meta.width?meta.width**2:6*meta.size**2,meta.depth||1);
        properties[key]=[store(bytes),model];
        delete meta[key];
      }
      source='const '+literal[1]+'=cityArchive.asset('+JSON.stringify(meta)+','+JSON.stringify(properties)+');';
    }
    if(source.includes('\0'))throw Error('Unexpected NUL in '+file);
    scripts.push(source+'\n//# sourceURL='+file);
  }
  function finish(){
    const groups=[];
    let batch=[],size=0;
    function flush(){
      const bytes=Buffer.from(batch.join('\0'));
      groups.push([store(deflateRawSync(bytes,{level:9})),bytes.length]);
      batch=[];size=0;
    }
    for(const script of scripts){
      batch.push(script);
      size+=script.length;
      if(size>=512*1024)flush();
    }
    if(batch.length)flush();
    return {blocks,groups,count:scripts.length};
  }
  return {add,finish};
}
module.exports=archive;
