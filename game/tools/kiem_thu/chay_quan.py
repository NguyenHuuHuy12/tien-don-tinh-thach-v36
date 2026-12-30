"""Quái giữ lệnh của chỉ huy đã chết ở chỗ kẹt (678, 318) bản đồ V05: phải về tới căn cứ, không chạy quẩn làm đợt không kết thúc (lỗi có từ V44, sửa ở V56)."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
JS="""async()=>{await __td.am.tai('V05');await __td.world('V05');
 const g=__td.moc.tao({s:20,map:'V05',seed:1,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0,cmd:null}}),b=g.bases[0];g.mnOn=!1;g.mons.length=g.defs.length=g.pods.length=0;g.timeToWave=1e9;g.spawnT=1e9;b.max=b.hp=1e9;
 const A=[[684,318,816,343],[674,318,859,322]].map(([x,z,a,c])=>{const m=g.spawnMon('khuyen',x,z,0,1,1);m.tb=0;m.ord={waveId:20,frontId:0,ownerId:116,squadId:1857,seq:1,verb:'P',targetId:0,lastSeen:null,anchor:[a,c],fallback:null,stunUntil:0,steps:[['P',null,'R',null]],st:0,t0:g.time,b0:g.time,tg:null,fq:0,cap:30,sT:0};return m});
 const T0=g.time,toi=[0,0],bo=[0,0],vet=[];
 while(g.time-T0<150&&toi.some(t=>!t)){g.step(1/30);g.events.length=0;g.wave=0;A.forEach((m,i)=>{m.ord.quU>g.time&&(bo[i]=1);!toi[i]&&Math.hypot(m.x-b.x,m.z-b.z)<45&&(toi[i]=Math.round(g.time-T0))});Math.round((g.time-T0)*30)%300===0&&vet.push(A.map(m=>Math.round(m.x)+','+Math.round(m.z)).join(' '))}
 return {toi,bo,b:[b.x,b.z],vet}}"""
B=Bai('chạy quẩn'); url=may_chu()
with sync_playwright() as p:
    br=p.chromium.launch(**CO); pg=trang(br.new_context(),url,B,'t',(320,200)); cho_mo(pg); r=pg.evaluate(JS); print('  ',r)
    B.ok('hai con về tới căn cứ trong 150 giây',all(r['toi']),r['toi']); B.ok('không có lỗi trang',not B.loi,B.loi[:3]); br.close()
B.ket()
