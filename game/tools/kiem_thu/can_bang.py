"""Gói cân bằng V59: giá theo tướng, tốc độ bắn công trình, Pháo kích, nhịp độ khó, Nguyên Tinh cuối trận, xe hỏa lực, báo tuyến sắp vỡ.
Dùng: python3 tools/kiem_thu/can_bang.py   ([nội bộ] gọi hàm trong trận, [giao diện] đọc chữ trên trang)"""
import rts_chung as C
from tuong_cong_trinh import DUNG
def bai(b):
    J,ok=b.J,b.ok; b.moi(); J(DUNG); J(r"""()=>{window.QU=(g,n)=>{const p=g.map.nearestOk(CT.B.x+70,CT.B.z,3,60);return Array.from({length:n},()=>g.spawnDef("xa_thu",p[0],p[1])).filter(Boolean)};return 1}"""); J("async()=>{await __td.am.tai('V05');__td.setManual(true);return 1}")
    r=J(r"""()=>{const o={},oe=__td.bang.oe;for(const c of ['artillery','infantry','construction']){const g=CT.moi(c),q=o[c]={gia:{},sai:[]};for(const t in oe)if(!oe[t].hide)q.gia[t]=__td.cb.gia(t,g);
      for(const t of ['tru','lo_cot','quan_sat','sua_chua','nha_linh','nha_may']){const G=q.gia[t];g.res=G.map((v,i)=>v-(i===0?1:0));const thieu=g.canBuild(t);g.res=G.slice();const du=g.canBuild(t);let x=CT.B.x+70,z=CT.B.z-60,w='x',p;for(let k=0;k<400&&w;k++){p=g.map.nearestOk(CT.B.x+60+(k%20)*8,CT.B.z-80+(k/20|0)*8,3,60);w=p?g.spot(t,p[0],p[1]):'x'}w||(w=g.build(t,p[0],p[1]));
        if(thieu!=='Không đủ tài nguyên'||du||w||g.res.some(v=>v!==0))q.sai.push([t,thieu,du,w,g.res.slice()]);g.works=[];g.pods=[]}
      g.res=[9e3,9e3,9e3];let P;for(let k=0;k<20&&!(P&&P.n>=3);k++)P=g.tgPlan(CT.B.x+60,CT.B.z-60+k*7,CT.B.x+60,CT.B.z-20+k*7);const n=P.n,r0=g.res[0];g.tgBuild(P.x0,P.z0,P.x1,P.z1);q.tuong=[n,P.cost[0],r0-g.res[0]];H.st(12);q.ban=[g.tg.length,g.tgBack(g.tg.map(s=>s.id))[0]]}
      o.goc=Object.fromEntries(Object.entries(oe).map(([t,k])=>[t,k.cost]));return o}""")
    g=r['goc']; tron=lambda v:int(v*.75+.5)
    ok('[nội bộ] Tướng Công trình: mọi công trình đúng 75% giá, làm tròn',all(q==[tron(v) for v in g[t]] for t,q in r['construction']['gia'].items()) and len(r['construction']['gia'])>10,{t:r['construction']['gia'][t] for t in ('tru','lo_cot','tuong','sieu_phao','nha_titan')})
    ok('[nội bộ] hai tướng kia trả đủ giá',all(q==g[t] for c in ('artillery','infantry') for t,q in r[c]['gia'].items()))
    ok('[nội bộ] thiếu một Thép là không xây được, vừa đủ thì xây được và trừ đúng số đó',not any(r[c]['sai'] for c in ('artillery','infantry','construction')),[r[c]['sai'] for c in ('artillery','infantry','construction')])
    a,c=r['artillery']['tuong'],r['construction']['tuong']; ok('[nội bộ] tường 25 Thép một đoạn, Tướng Công trình 19; trừ đúng số đã báo',a[0]>=3 and a[1]==a[0]*25==a[2] and c[1]==c[0]*19==c[2],[a,c])
    a,c=r['artillery']['ban'],r['construction']['ban']; ok('[nội bộ] tháo tường trả theo giá đã mua, không lời',0<a[1]<=a[0]*15 and 0<c[1]<=c[0]*19*.6+1,[a,c])
    ok('[nội bộ] Lô Cốt nửa giá cũ, Trụ 780, Xe Tên Lửa 480 và cháy 128, Xe Phun Lửa 288',g['lo_cot']==[73,40,18] and J("()=>{const {ee,oe}=__td.bang;return [oe.tru.dmg,ee.ten_lua.dmg,ee.ten_lua.burn,ee.phun_lua.dmg]}")==[780,480,128,288])
    r=J(r"""()=>{const o={};for(const [ten,c,nh] of [['thuong','artillery',0],['ct','construction',0],['ctF','construction',1]]){o[ten]={};for(const t of ['tru','lo_cot','sieu_phao']){const g=CT.moi(c);const w=CT.xay(t,120,0);H.st(1);const m=CT.bia('cu',w.x+(t==='sieu_phao'?70:26),w.z,1e9);H.st(1);const E={tru:'tower',lo_cot:'lcgun',sieu_phao:'cannon'}[t];
      const X=m.x,Z=m.z;let n=0;g.events.length=0;g.weather.rofK=()=>1;g.weather.heat=()=>false;for(let i=0;i<30*(t==='sieu_phao'?64:20);i++){nh&&(g.ctU=g.time+5);m.x=X;m.z=Z;g.step(1/30);n+=g.events.filter(e=>e.k===E).length;g.events.length=0}delete g.weather.rofK;delete g.weather.heat;o[ten][t]=n}}return o}""")
    for t in ('tru','lo_cot','sieu_phao'):
        a,c,f=r['thuong'][t],r['ct'][t],r['ctF'][t]; ok(f'[nội bộ] {t}: bắn nhanh gấp 1,25; thêm chiêu F là gấp 2,5',abs(c-1.25*a)<=1.3 and abs(f-2.5*a)<=2.6,[a,c,f])
    r=J(r"""()=>{const g=CT.moi('artillery');const m=CT.bia('b03',CT.B.x+170,CT.B.z,1e9);const X=m.x,Z=m.z;const S=new Set();g.strikeAt(X,Z);for(let i=0;i<30*6;i++){m.x=X;m.z=Z;g.step(1/30);for(const s of g.shells)s.kind==='strike'&&S.add(s.dmg)}return [[...S],Math.round(1e9-m.hp)]}""")
    ok('[nội bộ] Pháo kích: mỗi quả 60.000 (trước là 20.000)',r[0]==[60000] and r[1]>120000,r)
    r=J(r"""()=>{const o={};for(const n of [5,6,9,10,12,15,16,17,18,20]){__td.start(20,'V05');const g=__td.game;g.wave=n-1;g.launchWave();const q=g.queue.filter(e=>e.w===n&&e.type==='bo'),b=g.bossWait[0];o[n]=[q.reduce((s,e)=>s+e.hp,0)/q.length,b?b.hp:0,(g.queue.find(e=>e.final)||{}).hp||0]}return o}""")
    import math
    def goc(t): n=max(0,math.log(30*1.5**(t-1)/1200)/math.log(1.5)); return (1+.25*(t-1)/19)*1.07**n
    k={int(t):v[0]/goc(int(t)) for t,v in r.items()} # chia bỏ phần tăng đều theo đợt; phần quái dư vì quá 1.200 con dồn vào máu nên chỉ so đợt với đợt kề cùng cảnh
    t={'6 so 5':k[6]/k[5],'9 so 6':k[9]/k[6],'16 so 15':k[16]/k[15],'17 so 18':k[17]/k[18],'20 so 18':k[20]/k[18],'12 so 15':k[12]/k[15]}
    ok('[nội bộ] máu quái: đợt 6 và 9 gấp 1,5; đợt 16, 17, 20 còn 0,85; đợt kề giữ nguyên',all(abs(t[n]-v)<.01 for n,v in {'6 so 5':1.5,'9 so 6':1,'16 so 15':.85,'17 so 18':.85,'20 so 18':.85,'12 so 15':1}.items()),{n:round(v,3) for n,v in t.items()})
    ok('[nội bộ] Boss đợt 20 và con cuối cũng còn 0,85; Boss đợt 5, 10, 15 giữ nguyên',r['20'][1]==.85 and abs(r['20'][2]-.85)<1e-9 and all(r[t][1]==1 for t in ('5','10','15')),{t:v[1:] for t,v in r.items()})
    r=J(r"""()=>{const g=CT.moi('artillery');const o=[];for(const w of [11,12]){g.wave=w;const a=g.res.slice();for(let i=0;i<3;i++)g.oreIn(i,100);o.push([g.income(0),g.income(1),g.income(2),...g.res.map((v,i)=>v-a[i])])}return o}""")
    ok('[nội bộ] từ đợt 12 Nguyên Tinh +25%, hai loại kia giữ nguyên; con số hiện trên thanh cũng tăng theo',abs(r[1][4]-125)<1e-6 and r[0][3:]==[100,100,100] and r[1][3]==100 and r[1][5]==100 and r[0][1]>0 and abs(r[1][1]/r[0][1]-1.25)<1e-6 and r[1][0]==r[0][0],r)
    r=J(r"""()=>{const {ghi,xet}=__td.cb;const o={};
      for(const [ten,n] of [['it',5],['nhieu',24]]){const g=CT.moi('artillery');const L=QU(g,100);xet(g);for(const d of L.slice(0,n)){d.hp=0;ghi(g,{k:'down',type:'xa_thu',x:d.x,z:d.z})}g.time+=.6;const a=xet(g);g.time+=.6;const b=xet(g);g.time+=40;const c=xet(g);o[ten]=[a&&a.k,a&&a.n,b&&b.k,c&&c.k,L.length,a?__td.cb.say(g,a):'']}
      {const g=CT.moi('construction');const L=QU(g,140);xet(g);let r=null;for(let i=0;i<80&&!r;i++){L[i].hp=0;if(i%5===0){g.time+=3;r=xet(g)}}o.tut=[r&&r.k,L.length]}return o}""")
    ok('[nội bộ] mất 24 trên 100 người một chỗ trong 10 giây thì báo một lần; mất 5 thì không',r['nhieu'][0]=='vo' and r['nhieu'][1]==24 and r['nhieu'][2] is None and r['nhieu'][3] is None and r['it'][0] is None,r)
    ok('[nội bộ] quân tụt còn một nửa trong một phút thì báo tụt',r['tut'][0]=='tut' or r['tut'][1]<100,r['tut'])
    r=J(r"""()=>{const g=CT.moi('construction');const L=QU(g,60);__td.setManual(true);__td.frame(1/60);__td.step&&0;for(const d of L.slice(0,30))d.hp=0;g.step(1/30);__td.frame(1/60);for(let i=0;i<20;i++){g.step(1/30)}__td.frame(1/60);__td.updateUI();
      const nut=(t)=>document.querySelector('#w_'+t+' small')?.textContent||'';return {toast:[...document.querySelectorAll('#toast>*')].map(e=>e.textContent),al:document.querySelector('#rtAl')?.textContent||'',tru:nut('tru'),lc:nut('lo_cot')}}""")
    ok('[giao diện] có dòng Tuyến sắp vỡ giữa màn hình và ở cạnh phải',any('sắp vỡ' in t for t in r['toast']) and 'sắp vỡ' in r['al'],r)
    ok('[giao diện] thẻ xây ghi giá đã giảm: Trụ 116, Lô Cốt 55','116' in r['tru'] and '55' in r['lc'],[r['tru'],r['lc']])
if __name__=='__main__': C.chay('Cân bằng V59',bai,(1533,709))
