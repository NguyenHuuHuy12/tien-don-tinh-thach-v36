import fs from 'node:fs';import assert from 'node:assert/strict';
import {BatSon as Ref} from './Bat_Son.mjs';
const ref=JSON.parse(fs.readFileSync('./Bat_Son_3D.json'));
const dat=JSON.parse(fs.readFileSync('./batson_data.json'));
const {BatSon}=new Function(fs.readFileSync('./core.js','utf8')+';return {BatSon,BS_S}')();
// 1) tương đương bản tham chiếu với bia hình cầu ngẫu nhiên
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
let total=0;
for(let idx=0;idx<13;idx++){
  for(let trial=0;trial<6;trial++){
    const T=[];for(let k=0;k<24;k++)T.push({id:k+1,x:(rnd()-.5)*6,y:.3+rnd()*2,z:rnd()*4.5-.6,radius:.25+rnd()*.7,r:0,armor:rnd()<.3?rnd()*.6:0,big:rnd()<.2,boss:rnd()<.05,flying:rnd()<.05});
    T.forEach(t=>t.r=t.radius);
    for(const fps of [60,30,7]){
      const a=new Ref(ref),b=new BatSon(dat);a.energy=b.energy=100;
      assert.equal(a.start(idx+1,0),b.start(idx+1,0));
      const la=[],lb=[];
      for(let f=0;f<=4*fps;f++){a.tick(f/fps,()=>T,e=>la.push([e.f,e.k,e.id,e.damage,e.pierce]));b.tick(f/fps,()=>T,e=>lb.push([e.f,e.k,e.id,e.damage,e.pierce]));}
      assert.deepEqual(lb,la,`chiêu ${idx+1} fps ${fps}`);total+=la.length;
      assert.equal(a.energy,b.energy);assert.equal(a.active,null);assert.equal(b.active,null);
    }
  }
}
console.log('tương đương bản tham chiếu: ok, số lần trúng đã so',total);
// 2) bản kiểm tra gốc (Test.mjs) chạy trên cổng
for(const fps of [7,30,60,120])for(const [idx,s] of dat.skills.entries()){
  const b=new BatSon(dat),log=[];b.energy=100;assert.equal(b.start(idx+1,0),s.clip);
  const probes=s.hits.map((h,id)=>{const [x,y,z]=h.tr[Math.round(h.w[0]+(h.w[1]-h.w[0])/2)-h.w[0]];return {x,y,z,id,r:.1}});
  for(let f=0;f<4*fps;f++)b.tick(f/fps,()=>probes,e=>log.push(e));
  assert.ok(log.length,'chiêu '+(idx+1));assert.equal(b.active,null);
}
{ // giáp, năng lượng, hồi chiêu
  let b=new BatSon(dat);assert.equal(b.start(13,0),null);b.start(11,0);
  const l=[];b.tick(3,()=>[{id:1,x:.31,y:1.85,z:2.03,r:.79,boss:true,armor:.30}],e=>l.push(e.damage));
  assert.deepEqual(l,[560,630,1395]);assert.equal(b.energy,15);
  b.start(1,4);b.cancel();assert.equal(b.ready(10,5),false);assert.equal(b.ready(10,16),true);
}
// 3) cột đứng: quái thấp vẫn trúng nhát quét ngang, quái bay thì không
{
  const b=new BatSon(dat),log=[];b.start(2,0);
  const h=dat.skills[1].hits[0],[x,y,z,ax,ay,az]=h.tr[8];
  b.tick(2,()=>[{id:1,x:(x+ax)/2,z:(z+az)/2,r:.2,h:.5},{id:2,x:(x+ax)/2,z:(z+az)/2,r:.2,h:.5,flying:true},{id:3,x:9,z:9,r:.2,h:.5}],e=>log.push(e.id));
  assert.deepEqual(log,[1]);
}
// 4) Phạt Xoắn tốn 100 động năng, hồi 30 giây; Phá Trận dùng chung hồi chiêu 01/10
{
  const b=new BatSon(dat);b.energy=100;assert.equal(b.start(13,0),'13_Phat_Xoan');assert.equal(b.energy,0);b.cancel();assert.equal(b.ready(13,10),false);
  const c=new BatSon(dat);assert.equal(c.start(10,0),'10_Huc_Tai_Cho');c.cancel();assert.equal(c.ready(1,11.9),false);assert.equal(c.ready(1,12.01),true);
}
// 5) choose theo đúng thứ tự ưu tiên
{
  const b=new BatSon(dat);b.energy=100;const o={near:0,sectors:0,externalMovement:true};
  assert.equal(b.choose({...o,near:6},0),13);assert.equal(b.choose({...o,telegraph:true,inReach:true},0),12);
  assert.equal(b.choose({...o,near:4,sectors:3},0),7);assert.equal(b.choose({...o,clearLane:true,blockers:3,leader:true},0),10);
  assert.equal(b.choose({...o,bigInReach:true,inReach:true},0),3);assert.equal(b.choose({...o,inReach:true},0),2);assert.equal(b.choose(o,0),0);
  b.energy=0;assert.equal(b.choose({...o,near:6},0),0);assert.equal(b.choose({...o,near:6,inReach:true},0),2);
}
console.log('OK • lõi Bạt Sơn: 13 chiêu x 4 nhịp cập nhật, giáp, động năng, hồi chiêu, cột đứng, thứ tự ưu tiên');
