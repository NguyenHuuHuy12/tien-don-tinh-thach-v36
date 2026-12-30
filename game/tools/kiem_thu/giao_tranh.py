"""Giao tranh nặng tay (V51): đòn báng súng, tiến công luân phiên, xung phong, xác quái và lính ngã; chạy hai lần ra cùng kết quả; vẽ không ghi vào trận.
Dùng: PYTHONPATH=…/cau_playwright python3 tools/kiem_thu/giao_tranh.py"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
DUNG=r"""()=>{const g=()=>__td.game;window.Q={X:430,Z:225,ev:[],
 don(){H.clear();const G=g();G.pods=[];G.oreIn=()=>{};G.needSight=false;G.res=[9e4,9e4,9e4];G.timeToWave=1e9;for(const w of G.works)w.hp=0;H.st(.6);G.events.length=0;Q.ev=[]},
 linh(t,x,z){const d=g().spawnDef(t,Q.X+x,Q.Z+z);d.x=Q.X+x;d.z=Q.Z+z;d.post=[d.x,d.z];d.state='idle';d.yaw=d.aim=Math.PI/2;return d},
 quai(t,x,z,hp){const m=H.mon(t,Q.X+x,Q.Z+z);m.x=Q.X+x;m.z=Q.Z+z;if(hp)m.hp=m.max=hp;return m},
 cho(){/* chỗ trống bằng phẳng: từ 20 ô sau lưng tới 76 ô trước mặt, rộng 48 ô */const G=g(),M=G.map;for(let z=60;z<M.H-60;z+=6)for(let x=120;x<M.W-120;x+=6){let k=1;for(let a=-20;k&&a<=76;a+=4)for(let c=-24;k&&c<=24;c+=4)M.ok(x+a,z+c,3)||(k=0);if(k&&G.bases.every(b=>Math.hypot(b.x-x,b.z-z)>110))return (Q.X=x),(Q.Z=z),[x,z]}return null},
 di(n,fn){const G=g();for(let i=0;i<n;i++){fn&&fn(i);G.step(1/30);for(const e of G.events)Q.ev.push({...e,t:G.time});G.events.length=0}}};return 1}"""
def bai(b):
    J,ok=b.J,b.ok; b.moi(); J(DUNG); ok('có chỗ trống để thử',J('()=>Q.cho()'))
    print('— đòn áp sát')
    for t in ('xa_thu','ban_tia','ong_phong','cong_binh','phao_thu'):
        z=J(r"""(t)=>{Q.don();const d=Q.linh(t,0,0),m=Q.quai('bo',5+d.r,0,9e4);m.dmg=0;const q=Q.quai('bo',5+d.r,5,9e4);const h=m.hp;let xa=0;const T=__td.game.time;Q.di(75,()=>{xa=Math.max(xa,Math.hypot(m.x-d.x,m.z-d.z)-m.r-d.r)});const e=Q.ev.filter(e=>e.k==='mlee');return {n:e.length,t:e[0]&&+(e[0].t-T).toFixed(2),mat:h-m.hp,q:q.max-q.hp,xa:+xa.toFixed(1)}}""",t)
        ok(f'{t}: quái sát người thì đánh trong 1,2 giây, đẩy bật ra',z['n']>=1 and z['t']<1.2 and z['xa']>1.5 and z['mat']>60,z)
    z=J(r"""()=>{Q.don();const d=Q.linh('xa_thu',0,0),m=Q.quai('chua',14,0,9e5);m.dmg=0;const x=m.x;Q.di(90);return {n:Q.ev.filter(e=>e.k==='mlee').length,x:m.x-x}}"""); ok('con lớn bị đánh nhưng không bị đẩy lùi',z['x']<0.5,z)
    z=J(r"""()=>{Q.don();const d=Q.linh('xa_thu',0,0),m=Q.quai('bo',30,0,9e5);m.speed=0;m.stunU=1e9;Q.di(90);return {n:Q.ev.filter(e=>e.k==='mlee').length,b:Q.ev.filter(e=>e.k==='shot').length}}"""); ok('quái ở xa: chỉ bắn, không vung báng súng',z['n']==0 and z['b']>=4,z)
    print('— tiến công luân phiên')
    z=J(r"""()=>{Q.don();const G=__td.game,D=[];for(let i=0;i<8;i++)D.push(Q.linh('xa_thu',-(i>>2)*5,(i%4)*5-8));H.st(.5);const m=Q.quai('chua',46,0,9e6);m.stunU=1e9;G.issue({k:'attack',ids:D.map(d=>d.id),x:Q.X+70,z:Q.Z,src:'t'});let ban=0,nhieu=0,co=0,luon=0;const xa=()=>D.reduce((s,d)=>s+Math.hypot(m.x-d.x,m.z-d.z)-m.r-d.r,0)/8;const a=xa();Q.di(480,(i)=>{const k=D.filter(d=>d.state==='move').length;if(i>60){nhieu=Math.max(nhieu,k);k&&co++;}});return {a:+a.toFixed(1),b:+xa().toFixed(1),nhieu,co,ban:Q.ev.filter(e=>e.k==='shot').length,con:D.filter(d=>d.hp>0).length}}""")
    ok('tám Xạ Thủ vừa bắn vừa bước lên, dừng ở khoảng 16–30 ô',15<z['b']<31 and z['ban']>30,z)
    ok('không bao giờ cả tổ cùng bước, luôn có người bắn ghìm',0<z['nhieu']<=5,z)
    z=J(r"""()=>{Q.don();const G=__td.game,D=[];for(let i=0;i<8;i++)D.push(Q.linh('xa_thu',-(i>>2)*5,(i%4)*5-8));H.st(.5);const m=Q.quai('chua',40,0,9e6);m.stunU=1e9;G.issue({k:'hold',ids:D.map(d=>d.id),src:'t'});const x=D.map(d=>d.x);Q.di(300);return Math.max(...D.map((d,i)=>Math.abs(d.x-x[i])))}"""); ok('Giữ vị trí: không ai bước lên',z<1.5,z)
    print('— xung phong')
    z=J(r"""()=>{Q.don();const d=Q.linh('praetor',0,0);H.st(.4);const M=[];for(let i=0;i<5;i++)M.push(Q.quai('bo',34+(i%2)*3,i*3.2-6,9e4));for(const m of M)m.stunU=1e9,m.dmg=0;let v=0,x=d.x,z=d.z;const p=M.map(m=>m.x);Q.di(120,()=>{v=Math.max(v,Math.hypot(d.x-x,d.z-z)*30);x=d.x;z=d.z});return {v:+v.toFixed(1),x:Q.ev.filter(e=>e.k==='xung').length,no:Q.ev.filter(e=>e.k==='xungno').length,day:Math.max(...M.map((m,i)=>m.x-p[i])),dmg:M.map(m=>Math.round(m.max-m.hp))}}""")
    ok('Praetor thấy địch thì lao tới, chạm thì hất văng cả cụm',z['x']==1 and z['no']==1 and z['day']>2 and min(z['dmg'])>0,z)
    print('— xác và lính ngã')
    z=J(r"""()=>{Q.don();const G=__td.game,v=__td.view;v.skip=true;H.cam(Q.X,Q.Z,8);for(let i=0;i<10;i++)v.draw(G,1/30);const L=[];for(let i=0;i<6;i++)L.push(Q.quai('bo',10+i*4,i*3));const to=Q.quai('chua',30,-14),sl=Q.linh('xa_thu',-8,0),pt=Q.linh('phao_thu',-12,9);H.st(.2);G.events.length=0;const n0=v.corpses.length;const src=Q.linh('xe_tang',-20,0);for(const m of [...L,to])G.damage(m,1e7,{src});G.hurt(sl,1e7);G.hurt(pt,1e7);const S=[];let xuat=0;for(let i=0;i<440;i++){const q=JSON.stringify(G.mons.map(m=>[m.x,m.z,m.hp,m.yaw]));G.step(1/30);for(const e of G.events)v.event(e);G.events.length=0;const a=JSON.stringify([...G.mons,...G.defs].map(m=>[m.x,m.z,m.hp,m.yaw,m.state,m.cd]));v.draw(G,1/30);const b=JSON.stringify([...G.mons,...G.defs].map(m=>[m.x,m.z,m.hp,m.yaw,m.state,m.cd]));if(a!==b)xuat++;if(i%30===0)S.push([v.corpses.length,v.gtLinh.length])}const c=v.corpses;return {S,xuat,mons:G.mons.filter(m=>m.hp>0).length}}""")
    S=z['S']; ok('bảy xác quái nằm lại ít nhất 4 giây rồi dọn hết',S[1][0]==7 and S[4][0]==7 and S[-1][0]==0,S)
    ok('hai lính ngã nằm lại rồi dọn hết',S[1][1]==2 and S[5][1]==2 and S[-1][1]==0,S); ok('vẽ xác, lính ngã không ghi gì vào trận',z['xuat']==0,z['xuat'])
    z=J(r"""()=>{const G=__td.game,v=__td.view;Q.don();for(let k=0;k<4;k++){const L=[];for(let i=0;i<60;i++)L.push(Q.quai('bo',10+(i%10)*4,((i/10)|0)*4));for(const m of L)G.damage(m,1e6);G.step(1/30);for(const e of G.events)v.event(e);G.events.length=0;v.draw(G,1/30)}const a=v.corpses.filter(c=>c.t<c.nam).length;for(let i=0;i<60;i++)v.draw(G,1/30);return [a,v.corpses.length]}"""); ok('chết 240 con một lúc: số xác giữ ở mức trần',z[0]<=60 and z[1]<=60,z)
    print('— chạy lại')
    CH=r"""()=>{Date.now=()=>1766500000000;__td.start(10);const G=__td.game;__td.setManual(true);const D=[];G.res=[9e4,9e4,9e4];for(let i=0;i<20;i++){const p=G.map.nearestOk(430+(i%5)*6,225+((i/5)|0)*6,2,40);D.push(G.spawnDef(['xa_thu','xa_thu','phao_thu','ong_phong','praetor'][i%5],p[0],p[1]).id)}for(let i=0;i<60;i++){const p=G.map.nearestOk(470+(i%10)*5,200+((i/10)|0)*8,1,40);G.spawnMon(['bo','bo','khuyen'][i%3],p[0],p[1],0,4,1)}G.issue({k:'attack',ids:D,x:480,z:225,src:'t'});let n=0;for(let i=0;i<900;i++){G.step(1/30);n+=G.events.filter(e=>e.k==='mlee'||e.k==='xung').length;G.events.length=0}return JSON.stringify([n,G.mons.map(m=>[m.id,m.x,m.z,m.hp]),G.defs.map(m=>[m.id,m.x,m.z,m.hp])])}"""
    a=J(CH); c=J(CH); ok('hai lần cùng hạt giống, cùng lệnh: từng con số giống hệt',a==c,a[:80]); ok('trận chạy lại có đòn giáp lá cà',not a.startswith('[0,'),a[:12])
if __name__=='__main__': C.chay('giao tranh',bai,(640,420))
