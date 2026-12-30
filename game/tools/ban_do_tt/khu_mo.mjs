import {doc} from './docmap.mjs'; import fs from 'fs';
const G=new URL('../..',import.meta.url).pathname.replace(/\/$/,'')+'';
const L=new Function(fs.readFileSync(G+'/src/config/arena-data.js','utf8')+';return TT_MAPS')();
const R=60; const out={};
let hi={};
for(const m of L.filter(m=>m.id[0]=='L'&&m.id!='L08')){const d=doc(m.id);const {W,H}=d;const [bx,bz]=m.nha;
 if(m.id=='L01'||m.id=='L04'){for(let i=0;i<d.G.length;i+=7){const c=d.G[i]&15,h=d.G[i]>>4;(hi[c]||=Array(16).fill(0))[h]++}}
 const wt=[1,.9,-.5,-1,.8,-4,-4,-4,-4,-3,.6,-.5,-1,-1,-1,-1];
 const diem=(cx,cz)=>{let s=0,n=0;for(let z=cz-R;z<=cz+R;z+=3)for(let x=cx-R;x<=cx+R;x+=3){if((x-cx)**2+(z-cz)**2>R*R)continue;n++;if(x<0||z<8||z>=H-8||x>=W){s-=4;continue}s+=wt[d.G[z*W+x]&15]}return s/n};
 let all=[];
 for(const q of m.mo){const D=Math.hypot(q.x,q.z-bz);if(D>420&&!(m.id=="L10"&&q.id=="M4"))continue;
  let best=null;for(let cz=Math.max(72,q.z-56);cz<=Math.min(728,q.z+56);cz+=4)for(let cx=Math.max(70,q.x-56);cx<=q.x+56;cx+=4){const a=Math.hypot(cx,cz-bz);if(a<215)continue;const ov=m.mo.some(p=>p!==q&&Math.hypot(p.x-cx,p.z-cz)<R+18);if(ov)continue;const s=diem(cx,cz)-Math.hypot(cx-q.x,cz-q.z)/400-Math.abs(a-300)/900;if(!best||s>best[0])best=[s,cx,cz]}
  if(best)all.push([q.id,...best,Math.round(D),Math.round(Math.hypot(best[1],best[2]-bz))]);}
 console.log(m.id,'nha',bx,bz,all.map(a=>`${a[0]}:${a[1].toFixed(2)}@${a[2]},${a[3]} d${a[5]}`).join('  '))}
console.log(JSON.stringify(hi));
