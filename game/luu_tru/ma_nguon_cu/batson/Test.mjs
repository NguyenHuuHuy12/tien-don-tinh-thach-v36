import fs from 'node:fs';import assert from 'node:assert/strict';import {BatSon} from './Bat_Son.mjs';
const data=JSON.parse(fs.readFileSync(new URL('./Bat_Son_3D.json',import.meta.url)));
for(const fps of [7,30,60,120])for(const [idx,s] of data.skills.entries()){
 let b=new BatSon(data),log=[];b.energy=100;assert.equal(b.start(idx+1,0),s.clip);
 const probes=s.hits.map((h,id)=>{const [x,y,z]=h.trace[h.frame-h.window[0]];return {x,y,z,id,radius:.1}});
 for(let f=0;f<4*fps;f++)b.tick(f/fps,()=>probes,e=>log.push(e));
 assert.ok(log.length);assert.equal(b.active,null);assert.equal(log.length,new Set(log.map(e=>s.hits[e.k].group+'-'+e.id)).size);
}
let b=new BatSon(data);assert.equal(b.start(13,0),null);b.start(11,0);
let l=[];b.tick(3,()=>[{id:1,x:.31,y:1.85,z:2.03,radius:.79,boss:true,armor:.30}],e=>l.push(e.damage));
assert.deepEqual(l,[560,630,1395]);assert.equal(b.energy,15);
b.start(1,4);b.cancel();assert.equal(b.ready(10,5),false);assert.equal(b.ready(10,16),true);
console.log('OK • 13 clips x 4 update rates + armor, energy and cooldown');
