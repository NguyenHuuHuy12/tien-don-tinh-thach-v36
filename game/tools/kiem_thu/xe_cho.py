# Xe viện trợ và khu mỏ riêng của trận Chơi chung, chạy thẳng mô phỏng trên một trang (không qua mạng).
# python3 xe_cho.py [cặp bản đồ, mặc định L01+L04] [vong|pha|roi]…
import sys
from chung_chung import *
from playwright.sync_api import sync_playwright
BD=next((a for a in sys.argv[1:] if '+' in a),'L01+L04'); PHAN=[a for a in sys.argv[1:] if '+' not in a] or ['vong','pha','roi']
b=Bai('xe_cho'); url=may_chu()
TAO="""async([id,n,seed])=>{await __td.am.tai(id);await __td.world(id);const C=__td.chung;
 const F={s:20,map:id,seed,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0}};
 const g=C.tao(F,Array.from({length:n},(_,i)=>({ten:['Quân','Lan','Minh'][i],cmd:i%2?'infantry':'artillery'})));C.tran=g;
 window.__sk=[];window.__di=(gi,dk)=>{const t0=g.time;while(g.time<t0+gi&&!g.over){g.step(1/30);for(const e of g.events)/^vt/.test(e.k)&&__sk.push([e.k,e.p,e.q,e.hang&&e.hang.join(),Math.round(g.time*10)/10]);g.events.length=0;if(dk&&dk())break}return Math.round((g.time-t0)*10)/10};
 window.__xe=p=>g.defs.find(d=>d.type==='xe_cho'&&d.pl===p&&d.hp>0);window.__kho=()=>g.dd.kho.map(k=>k.map(v=>Math.round(v)));
 window.__gui=(p,q,...h)=>C.la(p,()=>g.vtGui(q,...h));
 g.spawning=0;return [g.data.w,g.data.h]}"""
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); pg=trang(cx,url,b,'t'); cho_mo(pg); J=pg.evaluate
    print('  bản đồ',BD,J(TAO,[BD,3,7]))
    J("()=>__di(1)")
    if 'vong' in PHAN:
        M=J("()=>[0,1,2].map(p=>[__td.game.mines.filter(m=>m.held&&m.pl===p).length,__td.game.works.filter(w=>w.type==='nha_khai_thac'&&w.pl===p).length,__td.game.defs.filter(d=>d.type==='tho_mo'&&d.pl===p).length,__td.game.defs.filter(d=>d.type==='xe_cho'&&d.pl===p).length])")
        b.ok('mỗi người có 3 mỏ, 1 nhà máy, 6 thợ, 1 xe',all(m==[3,1,6,1] for m in M),M)
        k0=J("()=>__kho()"); r=J("()=>__gui(0,1,600,300,200)"); k1=J("()=>__kho()")
        b.ok('gửi: trừ ngay kho người gửi, kho người nhận chưa đổi',r=='' and [k0[0][i]-k1[0][i] for i in range(3)]==[600,300,200] and k1[1]==k0[1],[r,k0,k1])
        b.ok('xe chưa về thì không gửi thêm được',J("()=>__gui(0,2,10,0,0)")!='',J("()=>__gui(0,2,10,0,0)"))
        t=J("()=>__di(240,()=>__xe(0)&&__xe(0).xe.st==='ve')"); s=J("()=>__sk.slice()")
        b.ok('xe tới nơi, dỡ đủ hàng cho người nhận',any(e[0]=='vtden' and e[3]=='600,300,200' and e[2]==1 for e in s),[t,s])
        t=J("()=>__di(240,()=>__xe(0)&&__xe(0).xe.st==='do')"); b.ok('xe chạy về đậu lại cạnh nhà máy',J("()=>{const d=__xe(0),w=__td.game.works.find(w=>w.type==='nha_khai_thac'&&w.pl===0);return d.xe.st==='do'&&Math.hypot(d.x-w.x,d.z-w.z)<45}"),t)
        for q in (2,): 
            J("()=>{__sk.length=0;__gui(1,2,300,0,0);__gui(2,0,0,0,300)}"); t=J("()=>__di(240,()=>__sk.filter(e=>e[0]==='vtden').length>1)"); b.ok('hai xe chạy cùng lúc đều tới',len([e for e in J("()=>__sk") if e[0]=='vtden'])==2,[t,J("()=>__sk")])
    if 'pha' in PHAN:
        J("()=>{__di(200,()=>[0,1,2].every(p=>__xe(p)&&__xe(p).xe.st==='do'));__sk.length=0;__gui(0,1,700,0,0);__di(12)}"); k0=J("()=>__kho()")
        J("()=>{const d=__xe(0);__td.game.hurtDef?__td.game.hurtDef(d,1e6):(d.hp=0);__di(1)}"); s=J("()=>__sk"); k1=J("()=>__kho()")
        b.ok('xe bị phá: báo mất hàng, không ai nhận được',any(e[0]=='vtmat' and e[3]=='700,0,0' for e in s) and not any(e[0]=='vtden' for e in s) and max(abs(k1[p][0]-k0[p][0]) for p in range(3))<60,[s,k0,k1])
        b.ok('chưa có xe mới thì không gửi được',J("()=>__gui(0,1,10,0,0)")!='',J("()=>__gui(0,1,10,0,0)"))
        t=J("()=>__di(40,()=>!!__xe(0))"); b.ok('nhà máy làm xe mới sau 30 giây',28<=t<=31,t)
        J("()=>{const g=__td.game;for(const w of g.works)w.type==='nha_khai_thac'&&w.pl===1&&(w.hp=0);__di(2);__sk.length=0;__gui(0,1,400,0,0)}")
        t=J("()=>__di(240,()=>__sk.some(e=>e[0]==='vtden'))"); b.ok('người nhận mất nhà máy: xe tới Siêu Căn Cứ giao',any(e[0]=='vtden' and e[3]=='400,0,0' for e in J("()=>__sk")),[t,J("()=>__sk"),J("()=>__td.game.works.filter(w=>w.type==='nha_khai_thac').map(w=>w.pl)")])
        b.ok('mất nhà máy thì không gửi đi được',J("()=>__gui(1,0,10,0,0)")!='',J("()=>__gui(1,0,10,0,0)"))
        # quái đuổi xe
        # quái thật đuổi và phá xe: thả một bầy cạnh xe đang chạy, dời hết quân đi để không ai cứu
        J("()=>{const g=__td.game;__di(200,()=>__xe(0)&&__xe(0).xe.st==='do');__sk.length=0;g.dd.kho[0][0]=2000;window.__gq=__gui(0,2,900,0,0);__di(8);const d=__xe(0);window.__mau=d.hp;for(let i=0;i<30;i++)g.spawnMon('bo',d.x+12+i%6,d.z+10+(i/6|0)*2)}")
        t=J("()=>__di(60,()=>__sk.some(e=>e[0]==='vtmat'||e[0]==='vtden'))"); s=J("()=>__sk"); b.ok('quái đuổi đánh xe đang chở hàng, có báo xe bị đánh',any(e[0]=='vtnguy' for e in s),[t,s,J("()=>[__gq,__mau,__xe(0)?.hp]")])
    if 'roi' in PHAN:
        J("()=>{__di(200,()=>[0,2].every(p=>__xe(p)&&__xe(p).xe.st==='do'));__sk.length=0;window.__k=__kho();window.__r=__gui(0,2,500,0,0);__di(6);__td.chung.roi(__td.game,2);__di(1)}")
        t=J("()=>__di(200,()=>__xe(0)&&__xe(0).xe.st==='do')"); s=J("()=>__sk"); b.ok('người nhận rời trận: xe chở hàng về trả người gửi',any(e[0]=='vtden' and e[2]==0 and e[3]=='500,0,0' for e in s),[J("()=>window.__r"),t,s])
        J("()=>{__sk.length=0;__gui(0,1,250,0,0);__di(6);__td.chung.roi(__td.game,0);__di(2)}"); b.ok('người gửi rời trận: xe biến mất, không còn mỏ hay nhà máy vô chủ',J("()=>!__xe(0)&&__td.game.mines.every(m=>!m.held||m.pl===1)&&__td.game.works.every(w=>w.pl!==0)"),J("()=>[__sk,__kho()]"))
    r=b.ket(); br.close(); sys.exit(r)
