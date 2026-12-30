'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),cp=require('node:child_process');
process.chdir(__dirname);
for(const v of [2,3])cp.execFileSync(process.execPath,['source/test_V'+v+'.cjs'],{stdio:'inherit'});
function load(v){
 const dom={},ctx={document:{getElementById:id=>dom[id]??={max:1200,value:0,innerHTML:''}}};
 const src=fs.readFileSync('source/Elysion9_Chi_Huy_Bay_Dan_V'+v+'.html','utf8').split('<script>')[1].split('</script>')[0];
 vm.runInNewContext(src+';this.api={M,R,D,A,P,T,L,W,N,Z,pairs,score,pick,draw,scenario,'+(v===2?'Q':'cnt,build,base,cap')+'}',ctx);
 return {...ctx.api,dom};
}
const old=load(2),q=load(3);
const {M,R,A,P,T,L,W,N,Z,pairs,base,cap}=q;
const labels=['Lính thường','Pháo và tên lửa','Xe khác','Trụ','Nguồn sửa','% pháo','% xe','% trụ','Xe phòng không','Mìn bị chặn','Mìn phóng','Chết do đòn vùng'];
const name=i=>M[i][0], id=i=>'S'+String(i+4).padStart(2,'0'),nkey=n=>String(n).padStart(3,'0');
const classic=[],cases=[],singles=[];
const plain=x=>x.replace(/<\/p>|<br>/g,' · ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const weak=[3,1,1,1,0,25,25,25,1,0,0,1];
function replay(i,j,u,pool=12,stock=0){
 const d=old.dom;d.pool.value=pool;d.who.value=i;d.ally.value=j;for(let k=0;k<12;k++)(d['s'+k]??={max:100}).value=stock;
 let input=u===-1?weak:Z[u],points=old.score(input),decision=old.pick(i,points);
 if(u>=0){old.scenario(u);assert(d.res.innerHTML.includes('Chi '+(pool&&stock===0?6:0)+' điểm'));assert(!d.res.innerHTML.includes('undefined'))}
 assert.equal(decision[0],u<0?0:u);if(u<0)assert(decision[1]<0);
 classic.push({id:'V2-'+nkey(classic.length+1),status:'PASS',primary:name(i),partner:j<0?null:name(j),input,points,pool:u<0?null:pool,stockPerSpecies:u<0?null:stock,actual:u<0?'Không đủ điểm để chọn mối đe dọa':plain(d.res.innerHTML),retired:true})
}
function choose(i,points){
 let [k,s]=q.pick(i,points);let check=Array.from(points,(x,t)=>x>=60?x+W[i][t]:-1);
 assert.equal(s,Math.max(...check));assert.equal(k,check.indexOf(s));
 return {id:id(i),name:name(i),weights:W[i],scores:check,threat:s<0?null:N[k],score:s,priority:s<0?[]:P[6*i+k].slice(0,3).map(x=>A[parseInt(x)]+' • '+x.slice(x.indexOf(' ')+1)),change:s<0?'Giữ tỷ lệ gốc':P[6*i+k][3]};
}
function plan(i,j,x,y,count,code,desc,ui=true){
 const b=q.score(x).map((v,k)=>y?Math.min(v,q.score(y)[k]):0),main=choose(i,b),other=j<0?null:choose(j,b);
 const alloc=k=>q.build(k,b),f=alloc(i),g=j<0?f:alloc(j);
 const mix=f.map((x,k)=>x*.6+g[k]*.4),a=q.cnt(mix,count),initial=q.cnt(base,count);
 assert(Math.abs(mix.reduce((l,h)=>l+h,0)-1)<1e-8);assert.equal(a.reduce((l,h)=>l+h,0),count);assert(a.every((v,k)=>Number.isInteger(v)&&v>=0&&Math.abs(v-count*mix[k])<1.000001));assert(a[4]===0&&a[5]===0);
 if(ui){
 const d=q.dom;d.size.value=count;d.who.value=i;d.ally.value=j;x.forEach((v,k)=>d['f'+k].value=v);q.draw();
 const rows=[...d.res.innerHTML.matchAll(/<td><b>(\d+)<\/b><\/td>/g)].map(r=>+r[1]);assert.deepEqual(rows,Array.from(a).filter((_,k)=>base[k]>0));
 }
 const coop=j<0?null:pairs.find(([l,h])=>l===Math.min(i,j)&&h===Math.max(i,j))[2];
 const roles=A.map((n,k)=>({species:n,base:initial[k],new:a[k],diff:a[k]-initial[k],main:R[i][k],ally:other?R[j][k]:null,scheduledSeparately:!base[k]}));
 // Example of exclusive ownership. Preserve the integer wave and command quotas.
 let quota=other?Math.round(.6*count):count;
 const weights=roles.map((r,k)=>mix[k]?r.new*(other ? .6 : 1)*f[k]/mix[k]:0);
 roles.forEach((r,k)=>r.mainCount=Math.min(r.new,Math.floor(weights[k])));
 let delta=quota-roles.reduce((sum,r)=>sum+r.mainCount,0);
 while(delta!==0){
  const eligible=roles.map((r,k)=>k).filter(k=>delta>0?roles[k].mainCount<roles[k].new:roles[k].mainCount>0);
  eligible.sort((a,b)=>Math.sign(delta)*((weights[b]-roles[b].mainCount)-(weights[a]-roles[a].mainCount))||a-b);
  const step=Math.sign(delta); roles[eligible[0]].mainCount+=step;delta-=step;
 }
 roles.forEach(r=>{r.allyCount=r.new-r.mainCount;assert(r.mainCount>=0&&r.allyCount>=0)});
 assert.equal(roles.reduce((s,r)=>s+r.mainCount,0),quota);
 return {code,desc,status:'PASS',source:ui?'V3 HTML + kiểm tra bảng số lượng':'Mở rộng hai mẫu trên hàm V3',x,y,points:b,main,other,coop,count,roles}
}
for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(i!==j)for(let t=0;t<6;t++){
 replay(i,j,t);let a=plan(i,j,Z[t],Z[t],200,'V3-'+nkey(cases.length+1),N[t]);assert.equal(a.main.threat,N[t]);assert.equal(a.other.threat,N[t]);cases.push(a);
}
replay(7,6,5,0);replay(7,6,5,12,10);replay(0,-1,-1);
for(let i=0;i<8;i++)for(let t=0;t<6;t++)singles.push(plan(i,-1,Z[t],Z[t],200,'SOLO-'+nkey(singles.length+1),N[t]));
cases.push(plan(7,6,Z[5],null,200,'NEW-337','Thiếu mẫu quan sát thứ hai • giữ tỷ lệ gốc',false));
cases.push(plan(7,6,Z[5],Z[1],200,'NEW-338','Hai mẫu trái ngược • chưa thích nghi',false));
cases.push(plan(0,-1,weak,weak,200,'V3-339','Hỏa lực chia đều • chưa vượt ngưỡng'));
for(const a of cases.slice(-3))assert(a.roles.every(k=>k.diff===0));
assert.equal(classic.length,339);assert.equal(cases.length,339);assert.equal(singles.length,48);
let rules={labels,M,R,A,P,T,L,W,N,Z,pairs,base,cap};
const save=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
save('rules.json',rules);
for(const [file,rows] of [['archive_V2',classic],['cases_V3',cases],['solo_V3',singles]])fs.writeFileSync(file+'.jsonl',rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
const csv=[['ID','Kịch bản','Chính','Phối hợp','Tổng',...A.filter((_,i)=>base[i]),'Kết quả'],...[...cases,...singles].map(x=>[x.code,x.desc,x.main.name,x.other?.name||'',x.count,...x.roles.filter(r=>!r.scheduledSeparately).map(r=>r.new),x.status])];
fs.writeFileSync('counts.csv','\ufeff'+csv.map(r=>r.map(a=>'"'+String(a).replaceAll('"','""')+'"').join(',')).join('\r\n'));
const template=fs.readFileSync('template.html','utf8');
fs.writeFileSync('Elysion9_339.html',template.replace('@@IMAGE@@',fs.readFileSync('So_do.webp').toString('base64')).replace('@@RULES@@',fs.readFileSync('CLAUDE.md','utf8').replaceAll('&','&amp;').replaceAll('<','&lt;')).replace('@@DATA@@',()=>JSON.stringify({classic,cases,singles,rules})));
console.log('V2 339 PASS | V3 336 paired + 48 solo + 3 edge PASS');
