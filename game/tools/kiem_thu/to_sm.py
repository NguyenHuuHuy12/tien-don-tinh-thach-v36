"""Tổ siêu chiến binh một loại (V56): mua, giới hạn tổ và chỗ, sát thương theo loại, Săn chỉ huy, lưu và tải trận, nút và phím thật.
Dùng: python3 tools/kiem_thu/to_sm.py [khối: 1 mua, 2 săn, 3 lưu, 4 nút]"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
KHOI=set(sys.argv[1]) if len(sys.argv)>1 else set('1234')
DON=r"""()=>{const g=__td.game;window.DON=()=>{H.clear();const G=__td.game;G.pods=[];G.oreIn=()=>{};G.needSight=false;G.res=[9e4,9e4,9e4];G.timeToWave=1e9;H.st(.6);G.events.length=0;return G};
 window.MUA=(G,t,x,z)=>{for(let i=0;i<30;i++){const a=i*.9,p=G.map.nearestOk(x+Math.cos(a)*i*4,z+Math.sin(a)*i*4,4,30);if(!p)continue;const w=G.canDrop(t);if(w)return w;const q=G.dropWhy(t,p[0],p[1]);if(q)continue;return G.drop(t,p[0],p[1])===!1?'từ chối':''}return 'không có chỗ'};return 1}"""
def mua(b):
    J,ok=b.J,b.ok; print('— mua')
    z=J(r"""()=>{const G=DON(),{ee}=__td.bang,r0=[...G.res],w=[];for(const [i,t] of ['praetor','inferno','atlas','praetor','inferno'].entries())w.push(MUA(G,t,150+i*22,300));const r1=[...G.res];H.st(7);
     const T={};for(const d of G.defs)d.team&&((T[d.team.id]||=[]).push(d.type));return {w,T:Object.values(T).map(L=>[L.length,new Set(L).size,L[0]]),cho:G.armyCount(),tra:r0.map((v,i)=>v-r1[i]),gia:['praetor','inferno','atlas','praetor'].map(t=>ee[t].cost),smCount:G.smCount(),can:G.canDrop('atlas')}}""")
    ok('mua bốn tổ, mỗi tổ bốn người cùng loại',len(z['T'])==4 and all(t[0]==4 and t[1]==1 for t in z['T']),z['T'])
    ok('tổ thứ năm bị từ chối, có nói lý do','Tối đa 4 tổ' in z['w'][4] and 'Tối đa 4 tổ' in z['can'],z['w'])
    ok('bốn tổ chiếm 96 chỗ',z['cho']==96,z['cho'])
    ok('trừ đúng giá trên thẻ, một lần',z['tra']==[sum(c[i] for c in z['gia']) for i in range(3)],[z['tra'],z['gia'][0]])
    z=J(r"""()=>{const G=DON(),ra={};for(const t of ['praetor','inferno','atlas']){const a=H.put(t,200,300,4);H.st(.7);const d=H.d(a[0]),o=[];
     for(const k of ['bo','s04']){const m=G.spawnMon(k,260,300,0,1,1);m.max=m.hp=1e9;m.shield=0;m.resist=0;const h=m.hp;G.damage(m,1000,{src:d});o.push(h-m.hp);m.hp=0}
     const tm=d.team;d.team={one:void 0,mem:[]};const m=G.spawnMon('bo',260,300,0,1,1);m.max=m.hp=1e9;const h=m.hp;G.damage(m,1000,{src:d});o.push(h-m.hp);m.hp=0;d.team=tm;ra[t]=o;for(const i of a)H.d(i)&&(H.d(i).hp=0);H.st(.3)}return ra}""")
    K={'praetor':(2,5),'inferno':(6,10),'atlas':(7,2)}
    ok('sát thương đúng bảng SM_K, tổ ba loại giữ mức cũ',all(abs(z[t][0]/z[t][2]-K[t][0])<.02 for t in K),{t:[round(v,1) for v in z[t]] for t in z})
    ok('đánh chỉ huy bầy mạnh hơn đánh quái thường',all(z[t][1]>z[t][0]*1.2 for t in K),{t:round(z[t][1]/z[t][0],2) for t in K})
def san(b):
    J,ok=b.J,b.ok; print('— săn chỉ huy')
    z=J(r"""()=>{const G=DON(),a=H.put('praetor',170,300,4);H.st(1);const x0=H.d(a[0]).x;const c=G.spawnMon('s04',330,300,0,1,1);c.dmg=0;c.hp=c.max=6e3;for(let i=0;i<12;i++)G.spawnMon('bo',300+i%4*4,290+i,0,.4,.1);
     const r=G.smSan(new Set([a[0]]),1),o={n:r&&r.n,on:r&&r.on,kc:[]};for(let s=0;s<60&&c.hp>0;s++){H.st(1);if(s%5===4)o.kc.push(Math.round(Math.hypot(H.d(a[0]).x-c.x,H.d(a[0]).z-c.z)))}o.ha=c.hp<=0;o.san=a.map(i=>H.d(i)?.san);
     for(const m of G.mons)if(!m.den)m.hp=0;H.st(30);o.ve=Math.round(Math.abs(H.d(a.find(i=>H.d(i))).x-x0));o.con=a.filter(i=>H.d(i)).length;return o}""")
    ok('bấm một người là cả tổ săn, hạ được chỉ huy trong bầy',z['n']==4 and z['on']==1 and z['ha'],z); ok('hạ xong vẫn giữ chế độ săn, quay về gần chỗ cũ',all(v in (1,None) for v in z['san']) and z['ve']<45,z['ve'])
    z=J(r"""()=>{const G=DON(),a=H.put('atlas',170,300,4);H.st(1);G.smSan(new Set(a),1);G.issue({k:'move',ids:[a[0]],x:230,z:300,src:'t'});H.st(1);const s=a.map(i=>H.d(i).san);const b=H.put('xa_thu',170,330,3);H.st(.5);return {s,lin:G.smSan(new Set(b),1)}}""")
    ok('ra lệnh tay thì thôi săn; lính thường không nhận lệnh săn',not any(z['s']) and z['lin'] is None,z)
def luu(b):
    J,ok=b.J,b.ok; print('— lưu và tải trận')
    z=J(r"""async()=>{const M=__td.moc,g=M.tao({s:20,map:'V05',seed:3,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0,cmd:'infantry'}});await __td.am.tai('V05');const b=g.bases[0];g.res=[9e4,9e4,9e4];g.timeToWave=1e9;
     const st=(q,s)=>{for(let i=0;i<s*30;i++){q.step(1/30);q.events.length=0}},put=(t,x,z,n)=>{const o=[];for(let i=0;i<n;i++){const p=g.map.nearestOk(x+i*8,z,2,30);o.push(g.spawnDef(t,p[0],p[1]).id)}return o};
     const a=[...put('praetor',b.x+60,b.z,4),...put('inferno',b.x+60,b.z+30,4)],l=put('xa_thu',b.x+60,b.z-30,12);st(g,1);g.steelRain(b.x+70,b.z+60);g.dropSquad('sm',b.x+30,b.z+60,3);st(g,10);
     const c=g.spawnMon('s04',b.x+220,b.z,0,3,1);for(let i=0;i<40;i++)g.spawnMon('bo',b.x+200+i%8*4,b.z-10+(i>>3)*5,0,2,1);g.needSight=false;g.smSan(new Set(a.slice(0,4)),1);st(g,2);
     /* bỏ bản nhớ đường đi tạm như lúc chơi chung chụp trận, để hai bản tính đường như nhau */__td.chung.don(g);const rec=M.chup(g,'thử'),h=M.mo(structuredClone(rec)),X=q=>q.defs.filter(d=>d.team).map(d=>[d.id,d.type,d.team.id,d.team.one,d.san|0,d.sanG|0,d.sq|0,d.team.mem.length,+d.x.toFixed(4),+d.z.toFixed(4),+d.hp.toFixed(3)].join()).sort().join('|');
     const o={bad:rec.bad,quan:g.defs.length,cho:[g.armyCount(),h.armyCount()],sm:[g.smCount(),h.smCount()],dau:X(g)===X(h),chung:h.defs.filter(d=>d.team&&d.team.one).every(d=>d.team===h.smTeams.get(d.team.id))};
     st(g,8);st(h,8);o.sau=X(g)===X(h);o.quai=[g.mons.length,h.mons.length];o.con=X(g).split('|').length;const m=new Set(h.defs.filter(d=>d.team).map(d=>d.team.one||'ba'));o.loai=[...m];return o}""")
    ok('mốc lưu đủ dữ liệu, tải lại giữ nguyên tổ, chỗ quân và lệnh săn',z['bad']==0 and z['dau'] and z['chung'] and z['cho'][0]==z['cho'][1] and z['sm']==[2,2],z)
    ok('chạy tiếp 8 giây hai bản trùng tuyệt đối, có cả tổ Mưa Thép và tổ ba loại của chiến dịch',z['sau'] and 'ba' in z['loai'],[z['quai'],z['con'],z['loai']])
def nut(b):
    J,ok=b.J,b.ok; print('— nút và phím thật'); pg=b.pg
    J("()=>{DON();__td.setManual(true);return 1}")
    a=J(r"""()=>{const a=H.put('praetor',238,292,4);H.st(.8);H.cam(250,292,7);return a}"""); b.ui(); pg.keyboard.press('Escape'); p=J("(i)=>H.scr(i)",a[0]); pg.mouse.click(p[0],p[1]); b.ui()
    ok('[chuột] bấm một người là chọn cả tổ',sorted(J("()=>[...__td.sel]"))==sorted(a),J("()=>[...__td.sel]"))
    n=pg.locator('#rtCtx .sn'); ok('có nút Săn chỉ huy',n.count()==1); n.click(); b.ui(); ok('[chuột] bấm nút: bật, nút sáng',all(J("(a)=>a.map(i=>H.d(i).san)",a)) and 'on' in (n.get_attribute('class') or ''),n.get_attribute('class'))
    pg.keyboard.press('Shift+Slash'); b.ui(); ok('[phím] Shift+/ tắt',not any(J("(a)=>a.map(i=>H.d(i).san)",a)))
    pg.keyboard.press('Escape'); pg.locator('#rtTools [data-p=quan]').click(); b.ui()
    z=J("()=>['praetor','inferno','atlas','xa_thu','xe_tang'].map(t=>document.querySelector('#d_'+t)?.innerText.replace(/\\n+/g,' '))"); ok('thẻ có số người, số chỗ, giá',all(v and 'chỗ' in v for v in z) and '×4' in z[0] and '24 chỗ' in z[0] and '640' in z[0] and '7 chỗ' in z[4],z)
    ok('không còn thẻ Tổ Hợp SM ba loại',pg.locator('#d_sm').count()==0)
def bai(b):
    b.moi(20); b.J(DON)
    for k,f in (('1',mua),('2',san),('3',luu),('4',nut)):
        if k in KHOI: f(b)
if __name__=='__main__': C.chay('tổ siêu chiến binh',bai,(1533,709))
