"""Mưa Thép Đổ Bộ của Tướng Bộ binh (V58): 8 ATLAS (trước V60.1 là 12) và 1 Sĩ Quan SM một tổ; số từ V60: +10% máu và sát thương, 5 giây miễn sát thương, khoang rơi nện mạnh gấp 4 khoang thường.
Dùng: python3 tools/kiem_thu/mua_thep.py [luat|luu]   (không ghi thì chạy cả hai phần)
[nội bộ] gọi hàm trong trận."""
import sys, re, os, rts_chung as C
K=sys.argv[1] if len(sys.argv)>1 else ''
D=re.search(r'DUNG=r"""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'si_quan.py'),encoding='utf-8').read(),re.S).group(1)
def luat(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const g=S.moi('infantry'),[x,z]=S.O,o={};const a0=g.armyCount(),n0=g.defs.length;o.w=g.steelRain(x,z);o.w2=g.steelRain(x,z);o.khoang=g.pods.filter(p=>p.source==='steelRain').map(p=>[p.type,p.n||1]);o.giua=[g.armyCount()-a0,g.rainCount()];H.st(12);
        const A=g.defs.filter(d=>d.source==='steelRain'),T=A.filter(d=>d.type==='atlas'),q=A.find(d=>d.type==='si_quan');H.st(1);
        o.quan=[T.length,A.length,g.defs.length-n0];o.to=[...new Set(T.map(d=>d.sq))].length;const s=g.sqs.L[T[0].sq];o.si=q.sq===T[0].sq&&s.sqh===q.id;o.nguoi=s.m.length;o.dem=[g.armyCount()-a0,g.rainCount(),g.smCount(),g.sqhDem('si_quan')];
        o.hp=[T[0].max,q.max];o.k=T.map(d=>d.coK);o.mates=g.sqMates(T[0].id).length;o.hoi=Math.round(g.rainCd);o.bk=Math.max(...A.map(d=>Math.hypot(d.x-x,d.z-z)));o.vi=A.map(d=>[d.type,Math.round(d.x-x),Math.round(d.z-z),d.state,Math.round(d.post[0]-x),Math.round(d.post[1]-z)].join(' '));return o}""")
    ok('[nội bộ] gọi một lần: hai khoang bốn ATLAS và một khoang sĩ quan; gọi tiếp thì báo còn hồi',r['w']=='' and 'hồi' in r['w2'] and sorted(map(tuple,r['khoang']))==[('atlas',4)]*2+[('si_quan',1)],[r['w'],r['w2'],r['khoang']])
    ok('[nội bộ] 8 ATLAS và Sĩ Quan SM thành một tổ, sĩ quan dẫn tổ, chọn một người là chọn cả 9',r['quan']==[8,9,9] and r['to']==1 and r['si'] and r['nguoi']==8 and r['mates']==9,r)
    ok('[nội bộ] ngoài giới hạn quân, ngoài mức 4 tổ SM và 2 Sĩ Quan SM; hồi 420 giây',r['giua']==[0,9] and r['dem']==[0,9,0,0] and 403<r['hoi']<=420,[r['giua'],r['dem'],r['hoi']])
    ok('[nội bộ] máu gấp 1,1 (ATLAS 9.500, Sĩ Quan SM 14.000, nhân nội tại 1,1); cờ lệnh +25% cho tổ',[round(v) for v in r['hp']]==[11495,16940] and sum(k==1.25 for k in r['k'])>=7,[r['hp'],r['k']])
    r=J(r"""()=>{const g=S.moi('infantry'),[x,z]=S.O,o={};g.steelRain(x,z);let d=null;for(let i=0;i<400&&!d;i++){H.st(1/30);d=g.defs.find(q=>q.source==='steelRain')}const t0=g.time,h=d.hp;o.hs=[];
        while(g.time<t0+4.8){g.hurt(d,5000);d.rad=true;H.st(.1)}d.rad=false;H.st(.05);o.che=[h,d.hp];while(g.time<t0+5.2)H.st(.05);g.hurt(d,1000);o.sau=h-d.hp;o.mat=d.max;return o}""")
    ok('[nội bộ] 5 giây đầu bị đánh 48 lần và dính phóng xạ không mất máu, sau đó mất máu như thường',r['che'][0]==r['che'][1] and r['sau']>0,r)
    r=J(r"""()=>{const o={};for(const k of [0,1]){const g=S.moi('infantry'),[x,z]=S.O;let L;if(k){g.steelRain(x-40,z);H.st(9.5);L=g.defs.filter(d=>d.source==='steelRain');for(const d of L)d.type==='si_quan'&&(d.hp=0);L=L.filter(d=>d.hp>0).slice(0,4);for(const d of g.defs)d.source==='steelRain'&&!L.includes(d)&&(d.hp=0);L.forEach((d,i)=>{d.x=x+i*4;d.z=z;d.exit=null;d.state='idle';d.post=[d.x,d.z]})}
        else L=S.to('atlas',4,x,z);const m=S.bia('cu',x+30,z+4,1e9);H.st(2);const h0=m.hp;H.st(16);o[k]=[h0-m.hp,L[0].coK]}return o}""")
    ok('[nội bộ] bốn ATLAS Mưa Thép đánh mạnh gấp khoảng 1,1 lần bốn ATLAS mua',.95<r['1'][0]/r['0'][0]<1.3 and r['1'][1]==1,[r,round(r['1'][0]/r['0'][0],2)])
    r=J(r"""()=>{const o=[];for(const k of [0,1]){const g=S.moi('infantry'),[x,z]=S.O;if(k)g.steelRain(x,z);else g.dropCrew(['atlas','atlas','atlas','atlas'],x,z,2);const p=k?g.pods.find(q=>q.source==='steelRain'&&q.type==='atlas'):g.pods[g.pods.length-1];const m=S.bia('cu',p.x,p.z,1e9);for(const q of g.pods)q!==p&&(q.done=true);m.x=p.x;m.z=p.z;const h0=m.hp;let n=0;while(!p.done&&n++<300)g.step(1/30);o.push(h0-m.hp)}return o}""")
    ok('[nội bộ] một khoang ATLAS Mưa Thép nện mạnh gấp 4 khoang thường (V58 tới V59 gấp 6)',abs(r[1]/r[0]-4)<.25,[r,round(r[1]/r[0],2)])
    r=J(r"""()=>{const g=S.moi('infantry'),[x,z]=S.O,o={};g.steelRain(x,z);H.st(10);const R=g.defs.filter(d=>d.source==='steelRain'&&d.type==='atlas');for(let i=0;i<6;i++)R[i].hp=0;const L=S.to('atlas',4,R[7].x+4,R[7].z);L[0].hp=0;L[1].hp=0;H.st(14);
        o.rieng=[R[6].sq===L[2].sq,g.sqs.L[R[6].sq].m.length];o.mua=g.smCount();g.rainCd=0;const w=g.steelRain(x+10,z+6);H.st(10);const S2=g.defs.filter(d=>d.source==='steelRain'&&d.type==='atlas'&&d.hp>0);o.hai=[w,[...new Set(S2.map(d=>d.sq))].length,S2.length];
        const q=g.defs.find(d=>d.type==='si_quan');o.siq=g.defs.filter(d=>d.type==='si_quan'&&d.sq).length;return o}""")
    ok('[nội bộ] tổ Mưa Thép còn hai người không ghép với tổ mua; gọi lần hai ra tổ mới riêng',r['rieng'][0]==False and r['rieng'][1]==2 and r['mua']==1 and r['hai'][0]=='' and r['hai'][1]==2 and r['hai'][2]==10 and r['siq']==2,r)
    r=J(r"""()=>{const g=S.moi('infantry'),d=g.mons.find(m=>m.den);const o={o:g.rainWhy(...(d?[d.x,d.z]:[-50,-50])),ngoai:g.rainWhy(-40,-40)};g.cmd='artillery';o.phao=g.steelRain(S.O[0],S.O[1]);return o}""")
    ok('[nội bộ] chỗ cấm và chỉ huy khác bị từ chối, không mất lượt',bool(r['ngoai']) and 'Bộ binh' in r['phao'],r)
def luu(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const out=[];for(const t of [3.6,12]){const g=S.moi('infantry'),[x,z]=S.O;S.bia('cu',x+40,z,1e9);g.steelRain(x,z);H.st(t);const rec=structuredClone(__td.moc.chup(g,'x'));const h=__td.moc.mo(rec);let sai=0;for(let i=0;i<360;i++){g.step(1/30);h.step(1/30);g.events.length=h.events.length=0;
        if(i%30===29&&(g.defs.length!==h.defs.length||g.defs.some((d,k)=>d.x!==h.defs[k].x||d.hp!==h.defs[k].hp||d.sq!==h.defs[k].sq)))sai++}const q=h.defs.find(d=>d.type==='si_quan'),T=h.defs.filter(d=>d.source==='steelRain'&&d.type==='atlas');
        out.push({t,sai,n:T.length,to:new Set(T.map(d=>d.sq)).size,si:h.sqs.L[q.sq]&&h.sqs.L[q.sq].sqh===q.id,k:T[0].rainK,m:[g.mons[0].hp,h.mons[0].hp]})}return out}""")
    ok('[nội bộ] lưu giữa lúc khoang đang rơi và sau khi đáp: mở lại đủ 8 ATLAS một tổ, có sĩ quan, chạy tiếp 12 giây trùng từng số',all(a['sai']==0 and a['n']==8 and a['to']==1 and a['si'] and a['k']==1.1 for a in r),r)
def bai(b):
    b.moi(); b.J(D); b.J("async()=>{await __td.am.tai('V05');return 1}")
    for k,f in (('luat',luat),('luu',luu)):
        if K in ('',k): f(b)
C.chay('mua_thep',bai,(1000,640))
