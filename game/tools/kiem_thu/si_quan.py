"""Hai sĩ quan cầm cờ (V58): cờ lệnh, tổ hộ vệ, giới hạn, chỉ huy quái săn sĩ quan, lưu và mở lại, nút bấm.
Dùng: python3 tools/kiem_thu/si_quan.py [co|to|san|luu|nut]   (không ghi thì chạy cả năm phần)
[nội bộ] gọi hàm trong trận; [chuột] bấm thật trên trang."""
import sys, rts_chung as C
K=sys.argv[1] if len(sys.argv)>1 else ''
DUNG=r"""()=>{window.S={
 moi(c){__td.start(10,'V05');const g=__td.game;g.cmd=c||'artillery';g.cmdC=null;g.timeToWave=9999;g.res=[9e4,9e4,9e4];H.st(3);H.clear();S.B=g.bases[0];S.g=g;S.O=g.map.nearestOk(S.B.x+170,S.B.z,2,60);return g},
 bia(t,x,z,hp){const g=S.g,p=g.map.nearestOk(x,z,2,40);const m=H.mon(t,p[0],p[1],1);m.max=m.hp=hp||1e9;m.dmg=0;return m},
 to(t,n,x,z){const g=S.g,L=[];for(let i=0;i<n;i++){const p=g.map.nearestOk(x+(i%4)*4,z+(i>>2)*4,1,20);const d=g.spawnDef(t,p[0],p[1]);L.push(d)}g.sqs.at=0;H.st(.1);return L},
 q(id){return S.g.defs.find(d=>d.id===id)}};return 1}"""
def co(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const o={};for(const [t,n] of [['xa_thu',12],['ban_tia',4],['phao_thu',3],['praetor',4],['atlas',4],['xe_tang',1]])for(const s of ['','chinh_uy','si_quan']){const g=S.moi(),[x,z]=S.O;const L=S.to(t,n,x,z);for(const d of L)d.still=1;
        const m=S.bia('cu',x+(t==='praetor'?10:30),z+4,1e9);let q=null;if(s){const p=g.map.nearestOk(x-8,z,1,20);q=g.spawnDef(s,p[0],p[1]);q.mute=1;q.still=1}H.st(2);const h0=m.hp;const rd=g.rnd;H.st(14);
        (o[t]||={})[s||'khong']=[Math.round(h0-m.hp),Math.max(...L.filter(d=>d.hp>0).map(d=>d.coK||1))];}return o}""")
    for t,s,k in (('xa_thu','chinh_uy',1.3225),('ban_tia','chinh_uy',1.3225),('phao_thu','chinh_uy',1.3225),('xa_thu','si_quan',1.3225),('praetor','si_quan',1.3225),('atlas','si_quan',1.3225),('praetor','chinh_uy',1)):
        a,c=r[t]['khong'][0],r[t][s][0]; ok(f'[nội bộ] {t} đứng cạnh {s}: sức đánh gấp {round(k,2)} (15% nhanh hơn × 15% mạnh hơn)' if k>1 else f'[nội bộ] {t} đứng cạnh {s}: không đổi',a>0 and abs(c/a-k)<(.2 if k>1 else .12) and r[t][s][1]==(1.15 if k>1 else 1),[a,c,round(c/max(1,a),2),r[t][s][1]])
    ok('[nội bộ] Xe Tăng đứng cạnh sĩ quan nào cũng không được tăng',r['xe_tang']['chinh_uy'][1]==1 and r['xe_tang']['si_quan'][1]==1,r['xe_tang'])
    r=J(r"""()=>{const g=S.moi(),[x,z]=S.O;const L=S.to('xa_thu',12,x,z);const a=g.spawnDef('chinh_uy',x-5,z),b=g.spawnDef('chinh_uy',x-6,z+4),c=g.spawnDef('si_quan',x-9,z-6);H.st(.1);const k3=L[0].coK;a.hp=0;b.hp=0;g.step(1/30);const k1=L[0].coK;c.hp=0;g.step(1/30);const k0=L[0].coK;
        const xa=g.spawnDef('chinh_uy',L[0].x-45,L[0].z);H.st(.1);return {k3,k1,k0,xa:L[0].coK,sq:[a.max,c.max]}}""")
    ok('[nội bộ] ba sĩ quan cùng chỗ không cộng dồn; chết hết là mất ngay; đứng xa 45 ô thì không có',r['k3']==1.15 and r['k1']==1.15 and r['k0']==1 and r['xa']==1 and r['sq']==[250,14000],r)
def to(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const g=S.moi(),[x,z]=S.O,o={};const L=S.to('xa_thu',12,x,z),M=S.to('ong_phong',5,x+4,z+22);const c=g.spawnDef('chinh_uy',x-50,z);H.st(.1);
        o.vao=g.sqVao(new Set([c.id]),L[3].id);o.sq=c.sq===L[0].sq;H.st(12);o.gan=Math.hypot(c.x-L[0].x,c.z-L[0].z);o.k=[L[0].coK,M[0].coK];o.nguoi=g.sqs.L[L[0].sq].m.length;o.mates=g.sqMates(L[0].id).includes(c.id)&&g.sqMates(c.id).length===13;
        const t=g.map.nearestOk(x+70,z+10,1,40);g.issue({k:'move',ids:[L[2].id],x:t[0],z:t[1]});H.st(22);o.cung=[Math.round(Math.hypot(c.x-t[0],c.z-t[1])),Math.round(Math.hypot(L[0].x-t[0],L[0].z-t[1]))];
        const c2=g.spawnDef('chinh_uy',L[0].x,L[0].z+8);o.hai=g.sqVao(new Set([c2.id]),L[0].id).why;const P=S.to('praetor',4,x,z-30);o.sm=g.sqVao(new Set([c2.id]),P[0].id).why;const q=g.spawnDef('si_quan',P[0].x-6,P[0].z);o.sm2=g.sqVao(new Set([q.id]),P[0].id).n;H.st(.2);o.kp=P[0].coK;
        o.roi=g.sqVao(new Set([c.id]),0).n;o.sq0=c.sq;H.st(1);o.k2=L[0].coK;return o}""")
    ok('[nội bộ] Chính Ủy vào tổ Xạ Thủ rồi tự đi tới tổ; tổ vẫn đủ 12 người, chọn một người là chọn cả sĩ quan',r['vao']['n']==1 and r['sq'] and r['gan']<20 and r['nguoi']==12 and r['mates'],r)
    ok('[nội bộ] tổ hộ vệ +25%, tổ khác đứng gần +15%',r['k']==[1.25,1.15],r['k'])
    ok('[nội bộ] ra lệnh cho một lính: cả tổ và sĩ quan cùng tới nơi',max(r['cung'])<25,r['cung'])
    ok('[nội bộ] mỗi tổ một sĩ quan; Chính Ủy không dẫn tổ siêu chiến binh, Sĩ Quan SM thì được (+25%)','đã có' in r['hai'] and 'lính thường' in r['sm'] and r['sm2']==1 and r['kp']==1.25,[r['hai'],r['sm'],r['sm2'],r['kp']])
    ok('[nội bộ] rời tổ: sĩ quan đứng riêng, tổ còn +15% khi ở gần',r['roi']==1 and r['sq0']==0 and r['k2'] in (1.15,1.0),[r['roi'],r['sq0'],r['k2']])
    r=J(r"""()=>{const g=S.moi(),[x,z]=S.O,o={};const L=S.to('xa_thu',12,x,z);for(const d of L)d.still=1;const c=g.spawnDef('chinh_uy',x+6,z+18);c.still=1;c.mute=1;g.sqVao(new Set([c.id]),L[0].id);H.st(1);
        const near=S.bia('giap',x+14,z-8,1e8),de=S.bia('giap',c.x+8,c.z+6,1e8);H.st(3);const n=L.filter(d=>d.target===de).length;g.sqVao(new Set([c.id]),0);H.st(3);const n2=L.filter(d=>d.target===de).length;
        /* sân mới không quái: tổ hết người thì sĩ quan đứng riêng; ghép tổ thì sĩ quan theo sang */
        const h=S.moi(),A=S.to('xa_thu',12,x,z),e=h.spawnDef('chinh_uy',x+6,z+18);h.sqVao(new Set([e.id]),A[0].id);H.st(1);const B=S.to('xa_thu',12,x+42,z);for(let i=0;i<8;i++)A[i].hp=0;for(let i=0;i<5;i++)B[i].hp=0;H.st(25);const s1=e.sq,s2=A[10].sq,sqh=h.sqs.L[s2]&&h.sqs.L[s2].sqh===e.id,ch=A[10].sq===B[8].sq;for(const d of h.defs)if(d.type==='xa_thu')d.hp=0;H.st(1.2);return {n,n2,ghep:[s1===s2,sqh,ch],het:e.sq}}""")
    ok('[nội bộ] tổ hộ vệ bắn con đang tới gần sĩ quan trước; rời tổ rồi thì không',r['n']>=9 and r['n2']<r['n'],[r['n'],r['n2']])
    ok('[nội bộ] hai tổ thiếu người ghép lại: sĩ quan theo tổ mới; tổ chết hết thì sĩ quan đứng riêng',r['ghep']==[True,True,True] and r['het']==0,r)
    r=J(r"""()=>{const g=S.moi(),[x,z]=S.O,o={};const kq=t=>{let n=0,w='';for(let i=0;i<9;i++){const p=g.map.nearestOk(x-20+(i%3)*10,z-10+((i/3)|0)*10,2,30);w=g.drop(t,p[0],p[1]);if(w)break;n++}return [n,w]};const r0=g.res.slice();const a=kq('chinh_uy');const gia=[0,1,2].map(i=>Math.round(r0[i]-g.res[i]));H.st(8);const b=kq('si_quan');H.st(8);return {a,b,gia,cho:[ee_c('chinh_uy'),ee_c('si_quan')],dem:[g.defs.filter(d=>d.type==='chinh_uy').length,g.defs.filter(d=>d.type==='si_quan').length]}}""".replace("ee_c('chinh_uy')","__td.bang.ee.chinh_uy.cost.join()").replace("ee_c('si_quan')","__td.bang.ee.si_quan.cho"))
    ok('[nội bộ] mua được nhiều nhất 6 Chính Ủy và 2 Sĩ Quan SM; giá Chính Ủy 60, Sĩ Quan SM chiếm 6 chỗ',r['a'][0]==6 and 'Tối đa 6' in r['a'][1] and r['b'][0]==2 and 'Tối đa 2' in r['b'][1] and r['dem']==[6,2] and r['cho'][1]==6 and sum(map(int,r['cho'][0].split(',')))==60,r)
def san(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const o={};for(const co of [0,1]){const g=S.moi(),[x,z]=S.O;const L=S.to('xa_thu',12,x,z);const c=co?g.spawnDef('chinh_uy',x-10,z+16):null;for(const d of g.defs)d.max=d.hp=d.type==='tho_mo'?d.hp:5e6;const W=g.wave;
        /* một chỉ huy bầy và 30 lính quái thật, đi theo kế hoạch của bộ não bầy */
        const p=g.map.nearestOk(x+110,z,2,60);const h=g.spawnMon('s04',p[0],p[1],0,1,1);const N=[];for(let i=0;i<30;i++){const q=g.map.nearestOk(p[0]+(i%6)*5-12,p[1]+((i/6)|0)*5-10,1,30);N.push(g.spawnMon(i%2?'bo':'khuyen',q[0],q[1],0,1,1))}
        for(const m of [h,...N])m.max=m.hp=1e7;const sw=__sw.state(g);H.st(14);const si=N.filter(m=>m.ord&&m.ord.steps[0][1]==='si').length;const tu=co?N.filter(m=>m.tu===c||(m.ord&&m.ord.tg===c)).length:0;const ow=[...sw.own.values()].map(w=>[w.type,w.si,w.state]);const own=N.filter(m=>m.own).length;let sau=null;
        if(co){const ev=sw.log.filter(l=>l.k==='siquan').length;c.hp=0;H.st(3);sau=[N.filter(m=>m.ord&&m.ord.steps[0][1]==='si').length,ev]}o[co]={si,tu,ow,own,sau}}return o}""")
    ok('[nội bộ] không có sĩ quan thì chỉ huy bầy đánh như cũ',r['0']['si']==0,r['0'])
    ok('[nội bộ] thấy sĩ quan: chỉ huy bầy giao phần lớn quân dưới quyền đi giết sĩ quan',r['1']['own']>0 and r['1']['si']>=.5*r['1']['own'] and r['1']['tu']>0,r['1'])
    ok('[nội bộ] sĩ quan chết: các nhóm nhận lại lệnh cũ',r['1']['sau'] and r['1']['sau'][0]==0 and r['1']['sau'][1]==1,r['1']['sau'])
def luu(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const g=S.moi(),[x,z]=S.O;const L=S.to('xa_thu',12,x,z);const c=g.spawnDef('chinh_uy',x-10,z+6);g.sqVao(new Set([c.id]),L[0].id);S.bia('cu',x+30,z,1e9);H.st(3);const rec=structuredClone(__td.moc.chup(g,'x'));const h=__td.moc.mo(rec);
        const c2=h.defs.find(d=>d.id===c.id),q=h.sqs.L[c2.sq];const a={sq:c2.sq===c.sq,sqh:q&&q.sqh===c.id,k:h.defs.find(d=>d.id===L[0].id).coK};let sai=0;for(let i=0;i<240;i++){g.step(1/30);h.step(1/30);g.events.length=h.events.length=0;const A=g.defs.map(d=>d.hp+d.x*3+d.z*7).join(),B=h.defs.map(d=>d.hp+d.x*3+d.z*7).join();if(A!==B){sai=i+1;break}}
        return {...a,sai,m:[g.mons[0].hp,h.mons[0].hp]}}""")
    ok('[nội bộ] lưu rồi mở lại: sĩ quan vẫn dẫn tổ, cờ lệnh còn; chạy tiếp 8 giây trùng từng số',r['sq'] and r['sqh'] and r['k']==1.25 and r['sai']==0,r)
def nut(b):
    J,ok,pg=b.J,b.ok,b.pg
    J("()=>{const g=S.moi(),[x,z]=S.O;window.L=S.to('xa_thu',12,x,z).map(d=>d.id);window.Q=g.spawnDef('chinh_uy',x-22,z+14).id;H.st(.5);H.cam(x-6,z+4,6);__td.setManual(true);return 1}"); b.ui(); b.ui()
    p=J("()=>H.scr(Q)"); pg.mouse.click(*p); b.ui(); t=pg.locator('[data-c=vao]'); ok('[chuột] bấm vào Chính Ủy: có nút Vào tổ',t.count()==1 and 'Vào tổ' in t.inner_text(),t.count() and t.inner_text()); b.anh('sq_chon')
    t.click(); b.ui(); p=J("()=>H.scr(L[2])"); pg.mouse.move(*p); b.ui(); b.anh('sq_ngam'); pg.mouse.click(*p); b.ui(); z=J("()=>[S.q(Q).sq===S.q(L[2]).sq,__td.sel?__td.sel.size:-1]"); ok('[chuột] bấm nút rồi bấm vào một lính: sĩ quan vào tổ',z[0],z)
    b.ui(); t=pg.locator('[data-c=vao]'); ok('[chuột] cả tổ và sĩ quan đang được chọn, nút đổi thành Rời tổ',t.count()==1 and 'Rời tổ' in t.inner_text(),t.count() and t.inner_text()); b.anh('sq_to')
    t.click(); b.ui(); ok('[chuột] bấm Rời tổ: sĩ quan đứng riêng',J("()=>S.q(Q).sq")==0)
    z=J("()=>['d_chinh_uy','d_si_quan'].map(i=>{const e=document.getElementById(i);return e?e.innerText.replace(/\\s+/g,' ').slice(0,60):null})"); ok('[giao diện] bảng Quân có thẻ Chính Ủy và Sĩ Quan SM',all(z),z)
def bai(b):
    b.moi(); b.J(DUNG); b.J("async()=>{await __td.am.tai('V05');return 1}")
    for n,f in (('co',co),('to',to),('san',san),('luu',luu),('nut',nut)):
        if K in ('',n): print('—',n,flush=True); f(b)
C.chay('Sĩ quan '+K,bai,(1533,709))
