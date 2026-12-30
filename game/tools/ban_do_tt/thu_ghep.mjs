// Kiểm mọi cặp bản đồ ghép của Chơi chung (V53): cửa quái, mỏ, khu mỏ có đường tới căn cứ không. node thu_ghep.mjs tat  |  node thu_ghep.mjs L01+L04 (ANH=<thư mục> để có ảnh .ppm)
import fs from 'fs'; import {doc} from './docmap.mjs';
const G=new URL('../..',import.meta.url).pathname.replace(/\/$/,'')+'';
const src=fs.readFileSync(G+'/src/config/arena-data.js','utf8')+';const TT_BY=Object.fromEntries(TT_MAPS.map(m=>[m.id,m]));const At=Math.hypot,kn=36;'+fs.readFileSync(G+'/src/world/ban-do-ghep.js','utf8')+';return {TT_BY,BG_ID,bgMap,bgDat,bgKhu}';
const K=new Function(src)(); const D={}; for(const i of K.BG_ID)D[i]=doc(i);
const WALK=new Set([0,3,4,6,7,8,9,10]);
export function thu(id,anh){const t0=performance.now();const m=K.bgMap(id),[a,b]=m.ghep;const q=K.bgDat(D[a],D[b],m);const t1=performance.now();const [W,H]=m.co;
 // khoảng trống: BFS trên lưới 3 ô, ô đi được khi mọi ô trong bán kính 4 đều đi được (xấp xỉ quân vừa)
 const w=W/3|0,h=H/3|0;const ok=new Uint8Array(w*h);for(let z=0;z<h;z++)for(let x=0;x<w;x++){let g=1;for(let c=-3;c<=6&&g;c+=3)for(let e=-3;e<=6;e+=3){const X=x*3+e,Z=z*3+c;if(X<0||Z<0||X>=W||Z>=H||!WALK.has(q.G[Z*W+X]&15)){g=0;break}}ok[z*w+x]=g}
 const dist=new Float32Array(w*h).fill(1e9);const S=[];const p=(m.nha[1]/3|0)*w+(m.nha[0]/3|0);dist[p]=0;S.push(p);for(let i=0;i<S.length;i++){const c=S[i],x=c%w,z=c/w|0;for(const [e,f] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+e,Z=z+f;if(X<0||Z<0||X>=w||Z>=h)continue;const j=Z*w+X;if(!ok[j]||dist[j]<1e8)continue;dist[j]=dist[c]+3;S.push(j)}}
 const toi=(x,z,r=6)=>{let b=1e9;for(let c=-r;c<=r;c+=3)for(let e=-r;e<=r;e+=3){const j=((z+c)/3|0)*w+((x+e)/3|0);if(j>=0&&j<dist.length)b=Math.min(b,dist[j])}return b};
 const L=[];if(!ok[p])L.push('nhà kẹt');
 for(const g of m.cua){const t=toi(g.x+Math.cos(g.g*Math.PI/180)*14,g.z+Math.sin(g.g*Math.PI/180)*14,12);if(t>1e8)L.push('cửa '+g.id+' kẹt');else if(Math.abs(t-g.xa[0])>.4*t)L.push(`cửa ${g.id} xa ${Math.round(t)}≠${Math.round(g.xa[0])}`)}
 for(const o of m.mo)if(toi(o.x,o.z,18)>1e8)L.push('mỏ '+o.id+' kẹt');
 for(const k of m.khu){let xau=0,n=0;for(let z=k.z-52;z<=k.z+52;z++)for(let x=k.x-52;x<=k.x+52;x++)if(Math.hypot(x-k.x,z-k.z)<52){n++;if((q.G[z*W+x]&15)!==0)xau++}if(xau)L.push(`khu ${k.i+1} xấu ${xau}/${n}`);if(toi(k.x,k.z)>1e8)L.push('khu '+(k.i+1)+' kẹt')}
 const kh=m.khu.map(k=>Math.round(toi(k.x,k.z)));
 // cổ hẹp của lòng chảo
 let mo=0;for(let z=0;z<H;z++){let g=1;for(let x=W/2-60;x<=W/2+60;x++)if(!WALK.has(q.G[z*W+x]&15)){g=0;break}mo+=g}
 if(anh){const M=[[96,90,84],[70,66,62],[52,44,40],[60,60,90],[120,90,150],[230,80,20],[90,170,30],[120,90,60],[150,140,120],[130,115,95],[110,105,110],[40,110,20],[60,70,80]];const o=Buffer.alloc(W*H*3);for(let i=0;i<W*H;i++){const c=M[q.G[i]&15]||[255,0,255],s=q.A[i]/200;const p=q.pha[i]?1.12:1;for(let k=0;k<3;k++)o[i*3+k]=Math.min(255,c[k]*s*p*(1+q.B[i]/400))}
  const vong=(x,z,r,C)=>{for(let a=0;a<6.28;a+=.004){const X=Math.round(x+Math.cos(a)*r),Z=Math.round(z+Math.sin(a)*r);if(X>=0&&Z>=0&&X<W&&Z<H){const i=(Z*W+X)*3;o[i]=C[0];o[i+1]=C[1];o[i+2]=C[2]}}};
  vong(...m.nha,36,[80,220,255]);m.mo.forEach(k=>{vong(k.x,k.z,11,[255,220,60]);vong(k.x,k.z,12,[255,220,60])});m.cua.forEach(k=>{vong(k.x,k.z,16,[255,40,40]);vong(k.x,k.z,17,[255,40,40])});m.o.forEach(k=>vong(k.x,k.z,12,[255,90,200]));m.thung.forEach(([x,z])=>vong(x,z,5,[120,255,120]));m.khu.forEach(k=>vong(k.x,k.z,60,[255,255,255]));m.an.forEach(k=>vong(k.x,k.z,k.r,[200,120,255]));
  fs.writeFileSync(anh,Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),o]))}
 return {id,ms:Math.round(t1-t0),L,kh,mo,obj:q.objs.length/6,nspr:q.nspr,cua:m.cua.length,moN:m.mo.length,o:m.o.length}}
if(process.argv[2]==='tat'){let x=0;for(const a of K.BG_ID)for(const b of K.BG_ID)if(a!==b){const r=thu(a+'+'+b);if(r.L.length||r.mo<250||process.argv[3]){x++;console.log(r.id,r.ms+'ms','mở',r.mo,'khu',r.kh.join(),r.L.join('; '))}}console.log('có vấn đề',x,'/72')}
else for(const id of process.argv.slice(2)){console.log(JSON.stringify(thu(id,(process.env.ANH||'/tmp')+`/g_${id}.ppm`)));}
