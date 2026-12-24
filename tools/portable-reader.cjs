// Included in the portable page only. The normal project entry still uses
// its original local scripts and base64 assets.
module.exports=function portableReader(inflate,read){
  // Digits 0..93 are printable ASCII excluding "<". Use the extra pairs
  // above 8191 to carry a fourteenth bit when the low 13 bits are < 644.
  function unpack(id,release){
    const {text,length}=read(id,release);
    const bytes=new Uint8Array(length);
    let bits=0,buffer=0,p=0;
    for(let i=0;i<text.length;i+=2){
      const a=text.charCodeAt(i),b=text.charCodeAt(i+1);
      const pair=a-32-(a>60)+(b-32-(b>60))*94;
      buffer|=pair<<bits;
      bits+=(pair&8191)<644?14:13;
      while(bits>=8){bytes[p++]=buffer;buffer>>>=8;bits-=8}
    }
    if(p<length||p>length+1)throw Error('Incomplete local data block '+id);
    return bytes;
  }

  // Each rANS slot stores an 8-bit residual, 12-bit frequency minus one
  // and 12-bit cumulative count. Only the active block needs these tables.
  function decode(bytes,groups){
    const view=new DataView(bytes.buffer,bytes.byteOffset);
    const start=4+view.getUint32(0,true);
    const counts=inflate(bytes.subarray(4,start),new Uint8Array(groups*512));
    const table=new Uint32Array(groups*4096);
    for(let i=0;i<groups;i++){
      let sum=0;
      for(let j=0;j<256;j++){
        const k=(i*256+j)*2,f=counts[k]+counts[k+1]*256;
        if(!f)continue;
        table.fill(j|((f-1)<<8)|(sum<<20),i*4096+sum,i*4096+sum+f);
        sum+=f;
      }
    }
    let state=view.getUint32(start,true),p=start+4;
    function next(group){
      const slot=state&4095,entry=table[group*4096+slot];
      state=(state>>>12)*(((entry>>>8)&4095)+1)+slot-(entry>>>20);
      if(state<65536)state=(state<<8)|bytes[p++];
      if(state<65536)state=(state<<8)|bytes[p++];
      return entry&255;
    }
    function check(){
      if(state!==65536||p!==bytes.length)throw Error('Incomplete local samples');
    }
    return {next,check};
  }

  const bins=Uint8Array.from({length:256},(_,i)=>Math.min(7,Math.log2(i+1)));
  function contact(bytes,runs){
    const data=new Uint8Array(runs[runs.length-2]);
    const {next,check}=decode(bytes,64);
    let i=0;
    for(let j=0;j<runs.length;j+=2){
      const end=runs[j],stride=runs[j+1];
      for(;i<end;i++){
        const a=data[i-1]|0,b=data[i-stride]|0,c=data[i-stride-1]|0;
        const group=bins[Math.abs(a-c)]*8+bins[Math.abs(b-c)];
        const pred=Math.min(Math.max(a,b),Math.max(Math.min(a,b),a+b-c));
        const residual=next(group);
        data[i]=a>b?pred+residual:pred-residual;
      }
    }
    check();
    return data;
  }

  function texture(bytes,width,size,planes){
    const rank=new Uint8Array(size),data=new Uint8Array(size*planes.length);
    const {next,check}=decode(bytes,planes.length);
    for(let j=0;j<planes.length;j++){
      const [m,palette,ref]=planes[j];
      const start=(j>>2)*size*4+(j&3),other=(ref>>2)*size*4+(ref&3);
      for(let i=0;i<size;i++){
        const a=rank[i-1]|0,b=rank[i-width]|0,c=rank[i-width-1]|0;
        const pred=m===0?0:m===1?a:m===2?b:m===3?(a+b)>>1:m===4?a+b-c:
          Math.min(Math.max(a,b),Math.max(Math.min(a,b),a+b-c));
        rank[i]=pred+next(j);
        data[start+4*i]=palette[rank[i]]+(ref<0?0:data[other+4*i]);
      }
    }
    check();
    return data;
  }

  function asset(meta,properties){
    for(const [name,[id,model]] of Object.entries(properties)){
      const store=value=>Object.defineProperty(meta,name,{value,writable:true,configurable:true,enumerable:true});
      Object.defineProperty(meta,name,{configurable:true,enumerable:true,set:store,get(){
        // Cache the shared material layers. Room shadows and individual
        // reflection maps follow scene lifetime and are not retained here.
        const cache=!!meta.depth;
        const bytes=unpack(id,cache);
        const data=meta.parts?contact(bytes,model):
          texture(bytes,meta.width||meta.size,cache?meta.width**2:6*meta.size**2,model);
        if(cache)store(data);
        return data;
      }});
    }
    return meta;
  }

  function run(id,size){
    const source=inflate(unpack(id,true),new Uint8Array(size));
    for(const code of new TextDecoder().decode(source).split('\0')){
      const script=document.createElement('script');
      script.textContent=code;
      document.body.append(script);
      script.remove();
    }
  }
  return {asset,run};
};
