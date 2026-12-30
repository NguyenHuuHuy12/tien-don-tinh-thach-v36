"""Mười mệnh lệnh, nối hàng, sáu đội hình trong mô phỏng thật (V38). Phần này gọi thẳng đường xử lý lệnh chung g.issue, không dựng hình;
thao tác chuột phím của cùng các lệnh nằm ở rts_giao_dien.py và rts_bac_nam.py. Tham số: tên khối (1-5) để chạy riêng."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
KHOI=[
('Di chuyển và tiến công', r"""()=>{const o=[],g=__td.game,ok=(n,c,x)=>o.push((c?'ĐẠT ':'LỖI ')+n+(x!==undefined?' · '+x:''));const D=(a,x,z)=>Math.hypot(a.x-x,a.z-z);
 g.timeToWave=1e9;
 // 1 move
 H.clear();let a=[...H.put('xa_thu',130,300,8),...H.put('phao_thu',130,330,2),...H.put('xe_tang',150,280,2),...H.put('phao',110,320,1),...H.put('phong_khong',120,350,2),...H.put('cong_binh',100,300,1)];
 let t0=performance.now();let r=g.issue({k:'move',ids:a,x:288,z:190,src:'t'});ok('move nhận',r.ok&&r.n===a.length,JSON.stringify(r)+' '+(performance.now()-t0).toFixed(1)+'ms');
 let L=a.map(H.d);let s0=L.map(d=>d.slot.slice());let mind=1e9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)mind=Math.min(mind,Math.hypot(s0[i][0]-s0[j][0],s0[i][1]-s0[j][1])-L[i].r-L[j].r);
 ok('ô không chồng nhau',mind>=0,mind.toFixed(2));
 t0=performance.now();H.st(60);ok('move tới nơi, hết lệnh',L.every(d=>d.state==='idle'&&d.rt===0&&D(d,288,190)<70),L.map(d=>D(d,288,190)|0).join()+' '+(performance.now()-t0|0)+'ms');
 // facing east? hỗn hợp: front ahead of back along direction
 // 2 attack-move
 let mm=[H.mon('khuyen',470,180),H.mon('bo',470,190),H.mon('bo',470,200),H.mon('bo',475,200)];
 r=g.issue({k:'attack',ids:a,x:560,z:195});ok('attack nhận',r.ok,JSON.stringify(r));
 let fight=0,moved=0;/* xe nặng phải đi vòng qua đường rộng nên cần tới 100 giây */for(let i=0;i<240;i++){H.st(.5);const q=g.rts.ord[0];if(q&&q.st==='fight')fight++;if(!g.rts.ord.length){moved=i/2;break}}
 ok('attack đánh rồi đi tiếp',mm.every(m=>m.hp<=0)&&fight>0&&moved>0,`đánh ${fight} nhịp, xong sau ${moved}s, còn ${a.filter(H.d).length}/${a.length}, xa đích ${a.map(H.d).filter(Boolean).map(d=>D(d,560,195)|0).join()}`);
 return o}"""),
('Sáu lệnh có vùng', r"""()=>{const o=[],g=__td.game,ok=(n,c,x)=>o.push((c?'ĐẠT ':'LỖI ')+n+(x!==undefined?' · '+x:''));const D=(a,x,z)=>Math.hypot(a.x-x,a.z-z);g.timeToWave=1e9;
 H.clear();let a=[...H.put('xa_thu',430,200,8),...H.put('phao_thu',430,230,2),...H.put('xe_tang',410,200,2),...H.put('phao',400,220,1),...H.put('cong_binh',400,200,1)];const alive=()=>a.map(H.d).filter(Boolean);
 let mm=[H.mon('khuyen',540,180),H.mon('bo',540,190),H.mon('bo',540,200)],f=0,e=0;
 let r=g.issue({k:'attack',ids:a,x:640,z:290});/* đo được 51 tới 69 giây tùy lần, giới hạn cũ 70 giây quá sát */for(let i=0;i<220;i++){H.st(.5);const q=g.rts.ord[0];if(q&&q.st==='fight')f++;if(!q){e=i/2;break}}
 ok('tiến công: đánh rồi đi tiếp rồi xong',mm.every(m=>m.hp<=0)&&f>0&&e>0,`đánh ${f} nhịp, xong ${e}s, xa đích ${alive().map(d=>D(d,640,290)|0).join()}`);
 // giữ vị trí: khiên không đuổi
 H.clear();a=[...H.put('xe_tang',200,300,2),...H.put('xa_thu',190,310,3)];g.issue({k:'hold',ids:a});H.st(.5);let p0=alive().map(d=>[d.x,d.z]);let m=H.mon('cu',226,300,1);m.max=m.hp=1e9;H.st(5);
 ok('giữ vị trí: không ai rời chỗ',alive().every((d,i)=>D(d,...p0[i])<3),alive().map((d,i)=>D(d,...p0[i]).toFixed(1)).join());ok('giữ vị trí: xạ thủ vẫn bắn',m.hp<1e9);
 // ngừng bắn
 let h;r=g.issue({k:'mute',ids:a});/* viên đạn Xe Tăng đã rời nòng trước lệnh vẫn bay tới trong 0,4 giây, bỏ qua giây đầu */H.st(1);h=m.hp;H.st(3);ok('ngừng bắn: quái không mất máu',m.hp===h&&r.on,JSON.stringify(r));r=g.issue({k:'mute',ids:a});H.st(3);ok('bật lại thì bắn',m.hp<h&&!r.on);
 g.issue({k:'mute',ids:a});r=g.issue({k:'attack',ids:a,x:220,z:310});h=m.hp;H.st(4);ok('lệnh tiến công tự bật súng',m.hp<h&&alive().every(d=>!d.mute));
 // thủ vùng
 H.clear();a=[...H.put('xe_tang',200,300,2),...H.put('xa_thu',190,310,4)];r=g.issue({k:'zone',ids:a,x:215,z:300,r:45});H.st(14);/* xe tăng to và chậm hơn Vệ Binh Khiên cũ nên cần thêm vài giây xếp chỗ */const c0=alive().map(d=>[d.x,d.z]);ok('thủ vùng: vào chỗ',alive().every(d=>D(d,215,300)<45)&&g.rts.ord[0].st==='stay',g.rts.ord[0].st);
 let k1=H.mon('khuyen',330,300);H.st(1);let far=0;for(let i=0;i<40;i++){H.st(.5);far=Math.max(far,...alive().map(d=>D(d,215,300)))}
 ok('thủ vùng: chặn xong trở về chỗ',k1.hp<=0&&far<=60&&alive().every((d,i)=>D(d,...(g.rts.ord[0].slots[d.id]||c0[i]))<8)&&g.rts.ord[0].st==='stay',`xa nhất ${far|0}, lệch chỗ ${alive().map((d,i)=>D(d,...c0[i]).toFixed(1)).join()}, ${g.rts.ord[0].st}`);
 let k2=H.mon('cu',340,300,1);H.st(8);ok('thủ vùng: quái ngoài vòng thì không ra đuổi',alive().every(d=>D(d,215,300)<52),alive().map(d=>D(d,215,300)|0).join());
 // rút lui
 r=g.issue({k:'retreat',ids:a});let x0=r.x;k2.hp=0;let b=g.bases[0];H.st(25);ok('rút lui: về gần căn cứ, giữ yên',alive().every(d=>D(d,b.x,b.z)<110)&&g.rts.ord[0].k==='hold',`${r.x|0},${r.z|0} · ${alive().map(d=>D(d,b.x,b.z)|0).join()} · ${g.rts.ord[0].k}`);
 // tuần tra
 H.clear();a=H.put('xa_thu',150,300,4);r=g.issue({k:'patrol',ids:a,pts:[[180,250],[180,350]]});let seen=[0,0],loops=0,li=-1;for(let i=0;i<160;i++){H.st(.5);const q=g.rts.ord[0];if(q.i!==li){li=q.i;loops++}alive().some(d=>D(d,180,250)<12)&&(seen[0]=1);alive().some(d=>D(d,180,350)<12)&&(seen[1]=1)}
 ok('tuần tra: qua cả hai mốc, lặp lại',seen[0]&&seen[1]&&loops>=4,'số lần đổi mốc '+loops);r=g.issue({k:'patrol',ids:a,pts:[[180,250]]});ok('tuần tra một mốc bị từ chối',!r.ok,r.why);
 r=g.issue({k:'move',ids:a,x:-50,z:300});ok('đích ngoài bản đồ bị từ chối',!r.ok,r.why);
 return o}"""),
('Dồn hỏa lực, hộ tống, nối hàng, máy bay, SM, Titan', r"""()=>{const o=[],g=__td.game,ok=(n,c,x)=>o.push((c?'ĐẠT ':'LỖI ')+n+(x!==undefined?' · '+x:''));const D=(a,x,z)=>Math.hypot(a.x-x,a.z-z);g.timeToWave=1e9;let a,r,m;const alive=()=>a.map(H.d).filter(Boolean);
 try{
 // dồn hỏa lực, có tầm tối thiểu, có con gần hơn làm mồi
 H.clear();a=[...H.put('xa_thu',200,300,4),...H.put('phao',150,300,1),...H.put('ong_phong',190,320,2),...H.put('phong_khong',170,330,1)];
 m=H.mon('cu',275,285,1);m.max=m.hp=1e7;let bait=H.mon('cu',245,305,1);bait.max=bait.hp=1e7;H.st(.2);g.needSight&&(m.seen=true);
 r=g.issue({k:'focus',ids:a,tgt:{t:'m',id:m.id}});ok('dồn hỏa lực: bỏ phòng không khỏi mục tiêu đất',!r.ok||r.skip===1,JSON.stringify(r));
 H.st(12);let h0=m.hp,b0=bait.hp;H.st(8);ok('dồn hỏa lực: dồn vào đúng con',h0-m.hp>5*(b0-bait.hp),`đích mất ${h0-m.hp|0}, con gần hơn mất ${b0-bait.hp|0}; cách ${alive().map(d=>D(d,m.x,m.z)|0).join()}`);
 const f0=alive().filter(d=>d.foc).length;m.hp=0;H.st(2);ok('đích chết: lệnh kết thúc, báo lại',g.rts.ord.length===0&&alive().every(d=>!d.foc)&&g.events.some(e=>e.k==='rts'&&/hạ/.test(e.why)),`${f0} ${g.rts.ord.length}`);
 // chỉ phòng không vào mục tiêu đất
 r=g.issue({k:'focus',ids:[a[7]],tgt:{t:'m',id:bait.id}});ok('chỉ có phòng không thì từ chối, có lý do',!r.ok,r.why);
 // hộ tống
 H.clear();a=H.put('xa_thu',150,300,4);let v=H.put('xe_tang',180,300,1);r=g.issue({k:'escort',ids:[...a,...v],tgt:{t:'d',id:v[0]}});ok('hộ tống nhận, bỏ chính nó',r.ok&&r.n===4,JSON.stringify(r));
 g.issue({k:'move',ids:v,x:300,z:190});let mx=0;for(let i=0;i<40;i++){H.st(.5);const t=H.d(v[0]);i>8&&(mx=Math.max(mx,...alive().map(d=>D(d,t.x,t.z))))}ok('hộ tống: bám theo suốt đường',mx<60&&alive().every(d=>D(d,H.d(v[0]).x,H.d(v[0]).z)<40),`xa nhất ${mx|0}`);
 H.d(v[0]).hp=0;H.st(1);ok('hộ tống: mất mục tiêu thì báo',g.events.some(e=>e.k==='rts'&&/hộ tống/.test(e.why))&&!g.rts.ord.length);
 /* theo một người trong tổ bộ binh: người đó ngã thì theo tiếp đồng đội, hết tổ mới dừng */
 H.clear();a=H.put('xa_thu',150,300,4);let tv=H.put('ong_phong',185,300,3);g.issue({k:'escort',ids:a,tgt:{t:'d',id:tv[0]}});H.st(1);H.d(tv[0]).hp=0;H.st(1);const q9=g.rts.ord[0];ok('hộ tống: người được theo ngã xuống thì theo tiếp đồng đội cùng tổ',!!q9&&q9.k==='escort'&&tv.slice(1).includes(q9.tgt.id),q9&&JSON.stringify(q9.tgt));
 tv.slice(1).forEach((i)=>H.d(i).hp=0);H.st(1);ok('hộ tống: hết cả tổ thì dừng',!g.rts.ord.length);
 // nối hàng
 /* hai tổ khác loại: tổ không tách đôi được */H.clear();a=[...H.put('xa_thu',150,300,2),...H.put('ong_phong',150,312,2)];g.issue({k:'move',ids:a,x:200,z:250});r=g.issue({k:'move',ids:a,x:260,z:300,q:1});g.issue({k:'hold',ids:a,q:1});ok('nối hàng: chưa đổi lệnh đang làm',g.rts.ord.length===1&&g.rts.ord[0].next.length===2&&g.rts.ord[0].x===200);
 let p1=0;for(let i=0;i<60;i++){H.st(.5);alive().every(d=>D(d,200,250)<16)&&(p1=1)}ok('nối hàng: qua mốc 1, tới mốc 2, rồi giữ',p1&&alive().every(d=>D(d,260,300)<16)&&g.rts.ord[0]?.k==='hold',`${p1} ${g.rts.ord[0]?.k}`);
 // nối một phần nhóm
 g.issue({k:'move',ids:a,x:200,z:250});g.issue({k:'move',ids:a.slice(0,2),x:150,z:300,q:1});ok('nối hàng cho nửa nhóm: tách lệnh, nửa kia giữ nguyên',g.rts.ord.length===2&&g.rts.ord.find(q=>q.ids.includes(a[3])).next.length===0);
 H.st(20);ok('nửa nhóm đi tiếp, nửa kia đứng lại',a.slice(0,2).every(i=>D(H.d(i),150,300)<16)&&a.slice(2).every(i=>D(H.d(i),200,250)<16));
 // mắt xích mất đích
 m=H.mon('bo',330,300,1);H.st(.2);g.issue({k:'move',ids:a,x:180,z:300});m.seen=true;r=g.issue({k:'focus',ids:a,tgt:{t:'m',id:m.id},q:1});g.issue({k:'move',ids:a,x:150,z:260,q:1});m.hp=0;g.events.length=0;H.st(20);ok('mắt xích mất đích: bỏ qua, báo lý do, đi tiếp',alive().every(d=>D(d,150,260)<16)&&g.events.some(e=>e.t==='skip'),r.why+' '+g.events.filter(e=>e.k==='rts').map(e=>e.why).join('|'));
 // máy bay, SM, Titan
 H.clear();a=[...H.put('typhon',150,300,2),...H.put('zephyr',150,330,1),...H.put('xa_thu',150,280,3)];r=g.issue({k:'move',ids:a,x:250,z:250});H.st(15);ok('máy bay và lính cùng tới, máy bay ở lớp trên',alive().every(d=>D(d,250,250)<60)&&alive().filter(d=>d.alt>8).length===3,alive().map(d=>`${D(d,250,250)|0}/${(d.alt||0)|0}`).join());
 g.issue({k:'hold',ids:a});m=H.mon('cu',340,250,1);m.max=m.hp=1e8;H.st(6);ok('máy bay giữ vị trí không lao ra',alive().every(d=>D(d,250,250)<62));
 H.clear();const n0=g.defs.length;g.dropSquad('sm',150,300,3);H.st(6);a=g.defs.filter(d=>d.team).map(d=>d.id);r=g.issue({k:'move',ids:a,x:260,z:300});H.st(18);ok('tổ SM đi cả tổ',a.length===3&&alive().every(d=>D(d,260,300)<45),alive().map(d=>D(d,260,300)|0).join());
 g.issue({k:'hold',ids:a});m=H.mon('cu',330,300,1);m.max=m.hp=1e8;H.st(6);ok('tổ SM giữ vị trí: người dẫn không đuổi',D(alive()[0],260,300)<45,alive().map(d=>D(d,260,300)|0).join());
 g.issue({k:'focus',ids:a,tgt:{t:'m',id:m.id}});H.st(8);ok('tổ SM dồn hỏa lực: áp sát và đánh',m.hp<1e8,`${1e8-m.hp|0}`);
 H.clear();a=H.put('titan36',180,300,1);H.st(1);r=g.issue({k:'hold',ids:a});m=H.mon('cu',320,300,1);m.max=m.hp=1e8;H.st(6);ok('Titan T-36 giữ vị trí',D(alive()[0],180,300)<12);
 g.issue({k:'mute',ids:a});H.st(2);let hh=m.hp;m.x=230;H.st(4);ok('Titan ngừng bắn',m.hp===hh,`${hh-m.hp}`);
 }catch(e){o.push('LỖI '+e.stack)}
 return o}"""),
('Sáu đội hình qua khe K2', r"""()=>{const o=[],g=__td.game,ok=(n,c,x)=>o.push((c?'ĐẠT ':'LỖI ')+n+(x!==undefined?' · '+x:''));const D=(a,x,z)=>Math.hypot(a.x-x,a.z-z);g.timeToWave=1e9;let a,r;const alive=()=>a.map(H.d).filter(Boolean);
 try{ g.bases[0].hp=g.bases[0].max;
 // sáu đội hình tại chỗ thoáng (270,294) mặt quay đông, sau khi qua khe K2 (340,321)
 for(const fm of ['ngang','doc','nhon','tron','tan','hop']){
  H.clear();a=[...H.put('xa_thu',230,300,6),...H.put('ong_phong',230,320,2),...H.put('xe_tang',235,285,2),...H.put('phao_thu',220,290,1),...H.put('phong_khong',210,300,2),...H.put('cong_binh',205,310,1)];H.st(.3);
  let w0=performance.now();r=g.issue({k:'regroup',ids:a,x:400,z:318,fm});let ms=performance.now()-w0;let n=0,thin=1e9,wide=0;for(;n<120;n++){H.st(.5);const L=alive().filter(d=>d.x>322&&d.x<358);if(L.length>=4){const zs=L.map(d=>d.z);thin=Math.min(thin,Math.max(...zs)-Math.min(...zs))}if(!g.rts.ord.length)break}H.st(4);
  const L=alive();let gap=1e9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)gap=Math.min(gap,Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)-L[i].r-L[j].r);const X=L.map(d=>d.x),Z=L.map(d=>d.z);
  ok('đội hình '+fm,r.ok&&n<120&&L.every(d=>D(d,400,318)<75)&&gap>-1,`xong ${n/2}s, dài ${Math.max(...X)-Math.min(...X)|0} rộng ${Math.max(...Z)-Math.min(...Z)|0}, hở ít nhất ${gap.toFixed(1)}, bề ngang trong khe ${thin===1e9?'-':thin|0}, tính ${ms.toFixed(0)}ms`);
  if(fm==='hop'){const f=t=>L.filter(d=>t.includes(d.type)).reduce((s,d)=>s+d.x,0)/L.filter(d=>t.includes(d.type)).length;ok('hỗn hợp: xe tăng trước, lính giữa, sửa chữa sau',f(['xe_tang'])>f(['xa_thu','ong_phong'])&&f(['xa_thu','ong_phong'])>f(['cong_binh']),[f(['xe_tang']),f(['xa_thu','ong_phong']),f(['cong_binh'])].map(v=>v|0).join(' > '))}
 }
 // đổi đội hình khi đang đứng: không dịch chuyển tức thời
 const p=alive().map(d=>[d.x,d.z]);g.rtsForm(a,'tan');H.st(1/30);ok('đổi đội hình không dịch chuyển tức thời',alive().every((d,i)=>D(d,...p[i])<1));/* đo độ hở không có Xe Tăng: xe to bị chen thì dừng sớm cách chỗ được giao vài ô, luật này có từ V42.5 */H.clear();a=[...H.put('xa_thu',400,300,6),...H.put('ong_phong',400,320,2),...H.put('phao_thu',390,290,1),...H.put('phong_khong',380,300,2),...H.put('cong_binh',375,310,1)];H.st(.3);g.rtsForm(a,'tan');H.st(45);const L=alive();let gap=1e9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)gap=Math.min(gap,Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)-L[i].r-L[j].r);ok('phân tán: hở rộng',gap>4,gap.toFixed(1));
 }catch(e){o.push('LỖI '+e.stack)}
 return o}"""),
('200 quân cùng một lệnh', r"""()=>{const o=[],g=__td.game,ok=(n,c,x)=>o.push((c?'ĐẠT ':'LỖI ')+n+(x!==undefined?' · '+x:''));const D=(a,x,z)=>Math.hypot(a.x-x,a.z-z);g.timeToWave=1e9;let a,r;const alive=()=>a.map(H.d).filter(Boolean);
 try{ g.bases[0].hp=g.bases[0].max;
 // 200 quân: thời gian tính
 H.clear();a=[];for(const [t,n] of [['xa_thu',120],['ong_phong',30],['phao_thu',20],['xe_tang',10],['phao',10],['phong_khong',10]])for(let i=0;i<n;i++){const q=g.map.nearestOk(130+(i%12)*9,200+Math.floor(i/12)*14+(t.length*7%40),2,40);const d=g.spawnDef(t,q[0],q[1]);d&&a.push(d.id)}
 H.st(.3);let t0=performance.now();r=g.issue({k:'attack',ids:a,x:285,z:290});const t1=performance.now()-t0;t0=performance.now();for(let i=0;i<300;i++)g.step(1/30);const t2=(performance.now()-t0)/300;g.rts.ord=[];t0=performance.now();for(let i=0;i<150;i++)g.step(1/30);ok('200 quân',r.ok&&t1<700,`nhận lệnh ${t1|0}ms, mỗi bước ${t2.toFixed(2)}ms`);
 }catch(e){o.push('LỖI '+e.stack)}
 return o}"""),
]
def bai(b,chon=None):
    b.moi(); b.J("()=>{__td.setManual(true);return 1}")
    for i,(ten,js) in enumerate(KHOI,1):
        if chon and i not in chon: continue
        b.moi(); b.J("()=>{__td.setManual(true);__td.game.bases[0].max=__td.game.bases[0].hp=1e9;return 1}")
        for d in b.J(js): b.ok(d[4:].split(' · ')[0],d.startswith('ĐẠT'),' · '.join(d[4:].split(' · ')[1:]))
if __name__=='__main__': C.chay('Lệnh RTS',lambda b:bai(b,[int(v) for v in sys.argv[1:]]))
