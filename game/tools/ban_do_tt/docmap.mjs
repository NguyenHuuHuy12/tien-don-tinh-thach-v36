import fs from 'fs'; import zlib from 'zlib';
export function doc(id,G=new URL('../..',import.meta.url).pathname.replace(/\/$/,'')+''){const s=fs.readFileSync(`${G}/data/ban_do/tt/${id}.js`,'utf8');const window={};new Function('window',s)(window);const r=window.__TT[id];const [W,H]=r.co,N=W*H,p=zlib.inflateSync(Buffer.from(r.z,'base64'));const B=new Uint8Array(N),Gg=new Uint8Array(N),A=new Uint8Array(N);
for(let z=0,k=0;z<H;z++)for(let x=0,b=0,a=0;x<W;x++,k++){b=(b+p[k])&255;a=(a+p[2*N+k])&255;B[k]=b;Gg[k]=p[N+k];A[k]=a}
const ob=Buffer.from(r.objs,'base64');const O=new Float32Array(ob.buffer.slice(ob.byteOffset,ob.byteOffset+ob.length));return {W,H,B,G:Gg,A,O,n:r.n,bo:r.bo}}
