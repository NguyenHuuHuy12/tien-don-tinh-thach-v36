"""Tướng Công trình (V57): hai nội tại, giới hạn công trình, chiêu F Tia Năng Lượng, lưu và mở lại.
Dùng: python3 tools/kiem_thu/tuong_cong_trinh.py [so|f|luu|nut]   (không ghi thì chạy cả bốn phần)
[nội bộ] gọi hàm trong trận; [chuột] bấm thật trên trang."""
import sys, rts_chung as C
K=sys.argv[1] if len(sys.argv)>1 else ''
DUNG=r"""()=>{window.CT={
 /* trận mới của tướng c, sân trống, vài công trình đã xây xong. Trả về chỗ trống bên phải căn cứ */
 moi(c){__td.start(10,'V05');const g=__td.game;g.cmd=c;g.cmdC=null;g.timeToWave=9999;g.res=[9e4,9e4,9e4];H.st(3);H.clear();const B=g.bases[0];CT.B=B;CT.g=g;return g},
 xay(t,dx,dz){const g=CT.g,p=g.map.nearestOk(CT.B.x+dx,CT.B.z+dz,3,60);g.raise(t,p[0],p[1]);const w=g.works.at(-1);w.prog=1;return w},
 bia(t,x,z,hp){const g=CT.g,p=g.map.nearestOk(x,z,2,40);const m=H.mon(t,p[0],p[1],1);m.max=m.hp=hp||1e9;m.dmg=0;return m}};return 1}"""
def so(b):
    J,ok=b.J,b.ok
    r=J(r"""()=>{const o={};for(const c of ['artillery','construction']){const g=CT.moi(c);const q=o[c]={};
      for(const t of ['tru','lo_cot','sieu_phao']){for(const w of g.works)w.hp=0;for(const m of g.mons)m.hp=0;g.shells.length=0;H.st(.1);const w=CT.xay(t,120,0);H.st(1);const m=CT.bia('cu',w.x+(t==='sieu_phao'?70:26),w.z,1e9);g.level=()=>0;H.st(1);const h0=m.hp,n=t==='sieu_phao'?40:12;m.x0=m.x;H.st(n);q[t]=Math.round(h0-m.hp);m.hp=0;w.hp=0}
      delete g.level;q.max=['tru','lo_cot','sieu_phao'].map(t=>{g.works=[];g.tg=[];const M=[];for(let i=0;i<20;i++){if(g.canBuild(t))break;g.works.push({type:t,x:0,z:0,hp:1,prog:1,id:9e5+i,r:1});M.push(i)}g.works=[];return M.length});
      const s=CT.xay('sua_chua',60,40);H.st(.2);const p=g.map.nearestOk(s.x+34*0+20,s.z,2,20);const d=g.spawnDef('xe_tang',p[0],p[1]);d.hp=100;const h=d.hp;const K=[];for(let i=0;i<30*4;i++){const a=d.hp;g.step(1/30);d.hp>a&&K.push(d.hp-a)}q.sua=Math.max(...K);
      const R=[];for(let r=20;r<60;r+=1){d.hp=100;d.x=s.x+r+d.r;d.z=s.z;s.cd=0;g.dhash.build(g.defs);g.stepWork(s,1/30);if(d.hp>100)R.push(r)}q.vung=Math.max(...R);d.hp=0;
      q.nhin=g.sightAt('quan_sat',s.x,s.z);
      g.works=[];CT.xay('vien_cong_nghe',60,60);g.lab=[{id:'E03',t:0,dur:999,paid:[0,0,0]}];H.st(5);q.nc=g.lab[0].t;g.lab=[];
      const n=g.mines[0];n.on=n.held=true;n.drill=3;const k0=g.mineOut(n);CT.xay('nha_khai_thac',40,-60);q.mo=g.mineOut(n)/k0;
      const w=CT.xay('lo_cot',90,0);const x=g.spawnDef('xa_thu',w.x+12,w.z);const r0=g.rangeOf(x);x.lc=w.id;q.lc=g.rangeOf(x)/r0;x.lc=0;x.hp=0}
      return o}""")
    a,c=r['artillery'],r['construction']; print('  ',r)
    for t,ten in (('tru','Trụ'),('lo_cot','Lô Cốt'),('sieu_phao','Pháo Siêu Trọng')): ok(f'[nội bộ] {ten}: gấp 1,25 sát thương và 1,25 tốc độ bắn, tức 1,5625 lần tướng khác',abs(c[t]/max(1,a[t])-1.5625)<(.2 if t=='sieu_phao' else .08), # đếm trong 12 giây, lệch được một phát
        [a[t],c[t],round(c[t]/max(1,a[t]),3)])
    ok('[nội bộ] giới hạn: tướng khác 8 Trụ, 6 Lô Cốt, 2 Pháo Siêu Trọng; Tướng Công trình 12, 9, 4',a['max']==[8,6,2] and c['max']==[12,9,4],[a['max'],c['max']])
    ok('[nội bộ] Trạm Sửa Chữa: sửa gấp 1,3, vùng rộng gấp 1,2',abs(c['sua']/a['sua']-1.3)<.02 and abs(c['vung']-a['vung']*1.2)<=1.1,[a['sua'],c['sua'],a['vung'],c['vung']])
    ok('[nội bộ] Trạm Quan Sát nhìn xa gấp 1,25',abs(c['nhin']/a['nhin']-1.25)<.001,[a['nhin'],c['nhin']])
    ok('[nội bộ] Viện Công Nghệ nghiên cứu nhanh gấp 1,2',abs(c['nc']/a['nc']-1.2)<.02,[a['nc'],c['nc']])
    ok('[nội bộ] mỏ có Nhà Máy Khai Thác đào thêm 10%, tướng khác thì không',abs(c['mo']-1.1)<1e-6 and abs(a['mo']-1)<1e-6,[a['mo'],c['mo']])
    ok('[nội bộ] lính trong Lô Cốt: tầm +25%, tướng khác +15%',abs(c['lc']-1.25)<.001 and abs(a['lc']-1.15)<.001,[a['lc'],c['lc']])
    z=J(r"""()=>{const o={};for(const c of ['artillery','construction']){const g=CT.moi(c);const m=CT.bia('khuyen',CT.B.x+140,CT.B.z,5000);m.dmg=1;const s={x:m.x+4,z:m.z,dx:0,dz:1,L:8,r:2.8,hp:12000,max:12000,prog:1,id:77,type:'tuong',build:1};const q=[m.hp,s.hp];for(let i=0;i<30;i++)g.tgBite(m,{dps:82},s,1/30);o[c]=[q[0]-m.hp,q[1]-s.hp]}return o}""")
    ok('[nội bộ] tường: quái cắn bị dội lại 20% sát thương; tướng khác thì không',z['artillery'][0]==0 and abs(z['construction'][0]/z['construction'][1]-.2)<.01,z)
    z=J(r"""()=>{const g=CT.moi('construction');const d=g.spawnDef('xa_thu',CT.B.x+80,CT.B.z),t=g.spawnDef('titan36',CT.B.x+100,CT.B.z+30);return [d.max,ee_(g,'xa_thu'),ee_(g,'phao'),t.max]}""".replace("ee_(g,'xa_thu')","g.rangeAt('xa_thu',10,10)").replace("ee_(g,'phao')","g.strike.charges"))
    ok('[nội bộ] lính và Titan không được tăng gì',z[0]==380 and z[3]==60000,z)
def f(b):
    J,ok=b.J,b.ok
    z=J(r"""()=>{const g=CT.moi('construction');for(let i=0;i<4;i++)CT.xay('tru',50,-60+i*30);CT.xay('quan_sat',30,70);g.tgBuild&&0;const x=CT.B.x+170,z=CT.B.z,c=g.map.nearestOk(x,z,2,60);window.TC=c;
      const nho=[];for(let i=0;i<12;i++)nho.push(CT.bia(i%3?'bo':'giap',c[0]+(i%4-2)*6,c[1]+((i/4|0)-1)*7,i%3?405:4800));const ch=CT.bia('s04',c[0]+14,c[1]+5,3e6),xa=CT.bia('bo',c[0]+90,c[1],405);
      const d=g.spawnDef('xa_thu',c[0]-8,c[1]-8);g.raise('tru',c[0]-20,c[1]+14);const w=g.works.at(-1);w.prog=1;const n=g.works.filter(q=>q.prog>=1&&q.hp>0).length;for(const m of g.mons)g.mhash&&0;
      const why0=g.tiaBan(c[0],c[1]),why1=g.tiaBan(c[0],c[1]);const dh=d.hp;const ev=[];
      const buoc=(s)=>{for(let i=0;i<Math.round(s*30);i++){for(const q of g.works)q.target=null,q.cd=9;d.cd=9;d.target=null;g.step(1/30);ev.push(...g.events.map(e=>e.k).filter(k=>k.startsWith('tia')));}};
      const T3=[ch,nho[0],xa];for(const m of T3)m.ttSlowK=1,m.ttSlowU=0;buoc(1);const cham=T3.map(m=>m.ttSlowU>g.time?m.ttSlowK:1);for(const m of T3)m.ttSlowK=0,m.ttSlowU=1e12;buoc(2.8);const truoc=nho.filter(m=>m.hp>0).length;buoc(.4);
      return {why0,why1,cham,truoc,sau:nho.filter(m=>m.hp>0).length,ch:3e6-ch.hp,n,xa:xa.hp,linh:d.hp-dh,tru:w.hp/w.max,ctU:+(g.ctU-g.time).toFixed(2),cd:Math.round(g.tiaCd),ev:[...new Set(ev)]}}""")
    ok('[nội bộ] chưa tới 4 giây thì chưa con nào chết; đủ 4 giây quái thường chết hết',z['truoc']==12 and z['sau']==0,z)
    ok('[nội bộ] chỉ huy bầy mất đúng 300.000 + 30.000 mỗi công trình',abs(z['ch']-(300000+30000*z['n']))<1,[z['ch'],z['n']])
    ok('[nội bộ] quái ngoài vòng, lính và Trụ của ta trong vòng không sao',z['xa']==405 and z['linh']>=0 and z['tru']>=1)
    ok('[nội bộ] trong lúc chờ quái trong vòng bị chậm, ngoài vòng thì không; đang hồi thì không bắn được lần nữa',z['cham']==[.5,.5,1] and z['why0']=='' and 'hồi' in z['why1'],[z['cham'],z['why1']])
    ok('[nội bộ] hồi 300 giây; sau khi đánh có 12 giây bắn nhanh; có báo hiệu hình và tiếng',290<z['cd']<300 and 11<z['ctU']<=12 and z['ev']==['tia','tiano'],[z['cd'],z['ctU'],z['ev']])
    z=J(r"""()=>{const g=CT.moi('construction');for(let i=0;i<45;i++)g.works.push({...CT.B0,type:'tru',id:8e5+i,x:40,z:40,hp:1,prog:1,r:1,cd:9,max:1});const a=[ctx()];g.works.length=0;return a}""".replace('ctx()',"(()=>{const c=[CT.B.x+170,CT.B.z];const m=CT.bia('s04',c[0],c[1],3e6);g.mhash.build(g.mons);g.tiaNo({x:m.x,z:m.z});return 3e6-m.hp})()"))
    ok('[nội bộ] 45 công trình: tia lên chỉ huy dừng ở 1.200.000',z[0]==1200000,z)
    z=J(r"""()=>{const o={};for(const t of ['tru','lo_cot','sieu_phao']){o[t]=[];for(const nh of [0,1]){const g=CT.moi('construction');const w=CT.xay(t,120,0);H.st(1);const m=CT.bia('cu',w.x+(t==='sieu_phao'?70:26),w.z,1e9);H.st(1);const E={tru:'tower',lo_cot:'lcgun',sieu_phao:'cannon'}[t];let n=0;const T=t==='sieu_phao'?48:12;for(let i=0;i<T*30;i++){nh&&(g.ctU=g.time+5);g.step(1/30);n+=g.events.filter(e=>e.k===E).length;g.events.length=0}o[t].push(n);m.hp=0}}return o}""")
    for t in z: ok(f'[nội bộ] {t}: trong 12 giây sau tia bắn nhanh gấp đôi',z[t][0]>0 and abs(z[t][1]-2*z[t][0])<=max(1,.12*z[t][0]),z[t]) # đếm số phát nên lệch được 1 phát
    z=J(r"""()=>{const o=[];for(const c of ['artillery','infantry',null]){const g=CT.moi(c);o.push(g.tiaBan(CT.B.x+100,CT.B.z))}return o}""")
    ok('[nội bộ] tướng khác không dùng được tia',all('Chỉ Tướng Công trình' in q for q in z),z)
def luu(b):
    J,ok=b.J,b.ok
    z=J(r"""()=>{const g=CT.moi('construction');for(let i=0;i<4;i++)CT.xay('tru',50,-60+i*30);CT.xay('lo_cot',70,20);const c=g.map.nearestOk(CT.B.x+150,CT.B.z,2,60);for(let i=0;i<10;i++)H.mon('khuyen',c[0]+i*3,c[1]+i%3*6);H.mon('s04',c[0]+10,c[1]+10);g.tiaBan(c[0],c[1]);H.st(2);
      const r=structuredClone(__td.moc.chup(g,'t'));const D=(q)=>JSON.stringify([q.tias,q.tiaCd,q.ctU,q.res.map(v=>+v.toFixed(3)),q.mons.map(m=>[m.type,+m.x.toFixed(3),+m.hp.toFixed(2)]),q.works.map(w=>[w.type,+w.hp.toFixed(2),+(w.cd||0).toFixed(3)])]);
      const q=__td.moc.mo(r);const k0=D(g)===D(q);const o=[k0,q.cmd,q.tias.length];const chay=(h,s)=>{for(let i=0;i<s*30;i++)h.step(1/30)};chay(g,8);chay(q,8);o.push(D(g)===D(q),q.tias.length,+(q.ctU-q.time).toFixed(2));return o}""")
    ok('[nội bộ] lưu lúc tia đang chờ rồi mở lại: tia, hồi chiêu, tướng còn nguyên; chạy tiếp 8 giây trùng từng số',z[0] and z[1]=='construction' and z[2]==1 and z[3] and z[4]==0,z)
def nut(b):
    J,ok,pg=b.J,b.ok,b.pg
    J("()=>{const g=CT.moi('construction');for(let i=0;i<3;i++)CT.xay('tru',50,-40+i*30);const c=g.map.nearestOk(CT.B.x+90,CT.B.z,2,60);window.TC=c;for(let i=0;i<8;i++)H.mon('bo',c[0]+i*4,c[1]+i%3*5,1);H.st(.2);H.cam(c[0],c[1],6);__td.frame(1/60);return 1}"); b.ui()
    t=pg.locator('#strike').inner_text(); ok('[chuột] ô F có ảnh Tướng Công trình và chữ Tia',J("()=>document.querySelector('#strike img')?.getAttribute('src').includes('03-cong-trinh')") and 'tia' in t.lower(),t)
    P=J("()=>__td.view.toScreen(TC[0],__td.view.heightAt(TC[0],TC[1]),TC[1])"); pg.keyboard.press('f'); pg.mouse.move(*P); b.ui(); J("()=>{__td.frame(1/60);return 1}"); b.anh('ct_ngam'); pg.mouse.click(*P); z=J("()=>[__td.game.tias.length,__td.game.tiaCd]"); ok('[phím, chuột] F rồi bấm đất: tia bắt đầu, hồi 300 giây',z[0]==1 and 299<z[1]<=300,z)
    b.ui(); t=pg.locator('#strike').inner_text(); ok('[chuột] ô F đếm giây hồi và khóa lại','300' in t.replace('\n',' ') and pg.locator('#strike').is_disabled(),t)
    J("()=>{H.st(4.2);return 1}"); b.ui(); z=J("()=>[__td.game.mons.filter(m=>m.type==='bo'&&m.hp>0).length,document.querySelector('#strike').classList.contains('nhanh')]"); ok('[phím, chuột] sau 4 giây đàn bọ chết hết, ô F sáng báo đang bắn nhanh',z==[0,True],z)
    i=J("()=>{const e=document.querySelector('#w_sieu_phao i'),t=document.querySelector('#w_tru i');return [e.textContent,t.textContent]}"); ok('[giao diện] thẻ xây ghi giới hạn mới: Pháo Siêu Trọng 0/4, Trụ 3/12',i==['0/4','3/12'],i)
def bai(b):
    b.moi(); b.J(DUNG); b.J("async()=>{await __td.am.tai('V05');return 1}")
    for k,h in (('so',so),('f',f),('luu',luu),('nut',nut)):
        if not K or K==k: print('—',k); h(b)
if __name__=='__main__': C.chay('Tướng Công trình '+K,bai,(1533,709))
