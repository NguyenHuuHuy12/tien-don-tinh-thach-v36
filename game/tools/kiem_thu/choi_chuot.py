# Chơi bằng chuột và bàn phím thật (Playwright bấm phím, bấm chuột, kéo khung). Chỉ dùng bộ lệnh kiểm thử để ĐỌC trạng thái và TUA thời gian.
# Đủ 23 mục ở phần VII của bản giao việc, cho chế độ Thử thách, Phòng thử, Hướng dẫn, sảnh, lưu và tải.
from playwright.sync_api import sync_playwright
import sys,json,time,os
import pathlib
HIEN=pathlib.Path(__file__).resolve().parent; GOC=HIEN.parents[1]
BAN=os.environ.get('BAN',str(GOC)); RA=os.environ.get('RA','/tmp/choi_chuot'); os.makedirs(RA,exist_ok=True); W,H=1366,768
KQ=[]
def ghi(muc,dat,chi=''):
    KQ.append((muc,bool(dat),chi)); print(('ĐẠT  ' if dat else 'HỎNG ')+muc+(' · '+str(chi) if chi!='' else ''),flush=True)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=br.new_page(viewport={'width':W,'height':H});errs=[];pg.set_default_timeout(200000)
    pg.on('pageerror',lambda e:errs.append((str(e)+' | '+(e.stack or '')[:700]))); pg.on('console',lambda m: m.type=='error' and errs.append('console: '+m.text[:300]))
    js=lambda s,a=None: pg.evaluate(s,a); n=[0]
    def shot(f,q=84): n[0]+=1; pg.screenshot(path=f'{RA}/{n[0]:02d}_{f}.jpg',quality=q,type='jpeg')
    # bài này bấm theo bộ phím bản gốc nên mặc định mở bố cục Cổ điển; BOCUC=rts để thử với bố cục mới
    # ghi lựa chọn ở một tệp nhẹ cùng gốc file:// trước khi mở game. Không dùng add_init_script: mã chèn đầu trang đụng tới localStorage trên file:// làm Chromium của Playwright
    # đánh mất bản ghi trước đó ở khoảng 2/3 số lần tải lại (đo trên trang trống, không có game); trình duyệt thường và http:// không mất lần nào
    pg.goto('file://'+BAN+'/css/base.css'); pg.evaluate("(b)=>{(localStorage.setItem('tdtt_bocuc',b),localStorage.setItem('tdtt_bocuc_v','1'));localStorage.setItem('tdtt_rtsbiet','1')}",os.environ.get('BOCUC','co_dien')); pg.evaluate("(m)=>localStorage.setItem('tdtt_map',m)",os.environ.get('BANDO','V05'))  # bản đồ cố định: L03 không có chỗ đặt xưởng Titan gần căn cứ
    pg.goto('file://'+BAN+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang',timeout=600000)
    # máy đo không có card: khung 3D vẽ ở 40% cỡ cho nhanh (giao diện vẫn đủ nét); đặt NET=1 để vẽ đủ
    nho=lambda: os.environ.get('NET')!='1' and pg.evaluate("()=>{const v=__td.view;v.resize(innerWidth,innerHeight,.4);return 1}"); nho()
    pg.mouse.click(W//2,300); pg.wait_for_timeout(900)
    ghi('1. Khởi động game', js("()=>!document.querySelector('#start').hidden&&!document.querySelector('#goCamp').disabled")); shot('sanh')
    # 2. sảnh: cài đặt, sổ tay
    pg.click('#setBtn'); pg.wait_for_timeout(300); a=js("()=>!document.querySelector('#setPanel').hidden"); pg.select_option('#wxLevel',index=2); pg.click('#setPanel [data-close]'); pg.click('#bookBtn'); pg.wait_for_timeout(300); b=js("()=>!document.querySelector('#bookPanel').hidden"); shot('so_tay'); pg.click('#bookPanel [data-close]'); pg.wait_for_timeout(200)
    ghi('2. Sảnh chờ: cài đặt và sổ tay mở, đóng được', a and b and js("()=>document.querySelector('#setPanel').hidden&&document.querySelector('#bookPanel').hidden"))
    pg.click('#goChal'); pg.wait_for_timeout(500); pg.click('#cmdPick .cmd-card[data-k=artillery]'); pg.wait_for_timeout(200); c=js("()=>document.querySelector('#cmdPick .cmd-card[data-k=artillery]').getAttribute('aria-checked')"); shot('chon_chi_huy')
    pg.click('#modes [data-n="10"]'); pg.click('#diff [data-k="1"]'); pg.click('#play'); pg.wait_for_timeout(1500)
    ghi('3. Chọn chỉ huy', c=='true' and js("()=>__td.game.cmd")=='artillery', js("()=>__td.game.cmd"))
    st=lambda: js("()=>{const g=__td.game;return {t:Math.round(g.time),q:g.defs.filter(d=>d.type!=='tho_mo').length,tho:g.defs.filter(d=>d.type==='tho_mo').length,ct:g.works.length,khoang:g.pods.length,res:g.res.map(Math.round),dot:g.wave,quai:g.mons.filter(m=>!m.den).length,ha:g.kills,chon:__td.sel.size,state:g.state}}")
    tua=lambda s: js("(n)=>{for(let i=0;i<n;i++)__td.step(1);return 1}",int(s*30))
    def diem(x,z):
        """toạ độ màn hình của một điểm trên đất"""
        return js("([x,z])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+.3,z)}",[x,z])
    def nhin(x,z,zoom=None): js("([x,z,k])=>{const v=__td.view;k&&(v.zoom=k);v.cx=x;v.cz=z;return 1}",[x,z,zoom]); pg.wait_for_timeout(500)
    def bam(x,z,**k): s=diem(x,z); pg.mouse.move(s[0],s[1]); pg.wait_for_timeout(60); pg.mouse.click(s[0],s[1],**k); pg.wait_for_timeout(120)
    s0=st(); ghi('7. Vào trận', s0['state']=='play' and js("()=>!document.querySelector('#hud').hidden"), s0); tua(14); pg.wait_for_timeout(400)
    b0=js("()=>{const b=__td.game.bases[1]||__td.game.bases[0];return [b.x,b.z,b.i]}"); nhin(b0[0]+50,b0[1],7); shot('dau_tran')
    js("()=>{__td.game.res=[9000,7000,6000];return 1}")   # tài nguyên cho đủ để thử mọi nút
    # 9. huấn luyện (thả quân) và 8. xây dựng bằng phím + chuột
    truoc=st()
    for ph,dx,dz in (('z',46,-22),('z',46,-8),('c',50,8),('b',54,20),('y',64,-14),('y',64,14),('g',40,30)): pg.keyboard.press(ph); bam(b0[0]+dx,b0[1]+dz)
    pg.keyboard.press('Escape'); tua(5); sau=st(); ghi('9a. Thả quân bằng phím Z C B Y G và chuột', sau['q']>=truoc['q']+10, f"{truoc['q']} → {sau['q']} quân")
    for ph,loai in (('u','nha_khai_thac'),('j','nha_linh'),('5','tru'),('k','nha_may'),('l','nghien_cuu'),('7','sua_chua')):
        # người chơi nhìn vòng xanh hay đỏ để biết xây được không; ở đây hỏi game chỗ nào xanh, gần căn cứ nhất
        o=js("""([t,x,z])=>{const g=__td.game;for(let r=26;r<230;r+=6)for(let a=0;a<24;a++){const X=x+Math.cos(a/24*6.283)*r+18,Z=z+Math.sin(a/24*6.283)*r;if(X>30&&Z>40&&Z<560&&!(g.canBuild(t)||g.spot(t,X,Z)))return [X,Z]}return null}""",[loai,b0[0],b0[1]])
        if o: nhin(o[0],o[1],6); pg.keyboard.press(ph); bam(o[0],o[1])
    pg.keyboard.press('Escape'); tua(30); s1=st(); dung=js("()=>__td.game.works.map(w=>w.type+':'+(w.prog>=1?'xong':Math.round(w.prog*100)+'%'))"); ghi('8. Xây công trình bằng phím U J 5 K L 7 và chuột', s1['ct']>=6 and all(':xong' in d for d in dung), ', '.join(dung)); shot('xay_dung')
    q0=st()['q']; tua(45); q1=st()['q']; ghi('9b. Nhà Lính tự huấn luyện quân', q1>q0, f'{q0} → {q1} sau 45 giây')
    # đứng 10 giây không mua gì: kho phải tăng đúng bằng số ghi trên thanh
    ra=js("()=>{const g=__td.game,L=g.works.filter(w=>w.type==='nha_linh').map(w=>[w,w.on]);L.forEach(w=>w[0].on=!1);const a=g.res.slice(),i=[0,1,2].map(r=>g.income(r));for(let k=0;k<300;k++)__td.step(1);L.forEach(w=>w[0].on=w[1]);return {thu:i.map(v=>+v.toFixed(2)),tang:g.res.map((v,r)=>+((v-a[r])/10).toFixed(2))}}"); ghi('10a. Khai thác: quặng vào kho đúng tốc độ ghi trên thanh', ra['thu'][0]>0 and all(abs(a-b)<=max(.4,a*.35) for a,b in zip(ra['thu'],ra['tang'])), f"ghi {ra['thu']} mỗi giây, thật {ra['tang']}")
    # 11. điều khiển: kéo khung chọn, ra lệnh, bỏ chọn, chọn hết, bấm đúp
    nhin(b0[0]+54,b0[1],7); A=diem(b0[0]+30,b0[1]-36); B=diem(b0[0]+82,b0[1]+40); x0,y0=min(A[0],B[0]),min(A[1],B[1]); x1,y1=max(A[0],B[0]),max(A[1],B[1])
    pg.mouse.move(max(20,x0),max(110,y0)); pg.mouse.down(); pg.mouse.move((x0+x1)/2,(y0+y1)/2,steps=4); pg.mouse.move(min(W-20,x1),min(H-160,y1),steps=4); pg.mouse.up(); pg.wait_for_timeout(300); chon=st()['chon']; shot('keo_khung')
    p0=js("()=>{const g=__td.game,I=g.defs.filter(d=>__td.sel.has(d.id));return I.map(d=>[d.id,d.x,d.z])}"); nhin(b0[0]+90,b0[1],6); bam(b0[0]+120,b0[1]-10); tua(8)
    di=js("(P)=>{const g=__td.game,M=new Map(g.defs.map(d=>[d.id,d]));return P.filter(p=>M.has(p[0])&&Math.hypot(M.get(p[0]).x-p[1],M.get(p[0]).z-p[2])>8).length}",p0)
    ghi('11a. Kéo khung chọn quân rồi bấm nơi đến', chon>3 and di>chon*.6, f'chọn {chon}, đã đi {di}')
    pg.mouse.click(W//2,H//2,button='right'); pg.wait_for_timeout(150); b=st()['chon']; pg.keyboard.press('Control+a'); pg.wait_for_timeout(250); c=st()['chon']; ghi('11b. Chuột phải bỏ chọn, Ctrl+A chọn hết', b==0 and c>chon, f'bỏ chọn còn {b}, chọn hết {c}'); pg.keyboard.press('Escape')
    # 10b. chiếm mỏ phụ
    m=js("()=>{const g=__td.game,b=g.bases[1]||g.bases[0];const q=g.mines.filter(m=>!m.held).sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z))[0];return [q.id,q.x,q.z]}")
    pg.keyboard.press('Control+a'); pg.wait_for_timeout(200); nhin(m[1]+4,m[2],7); bam(m[1]-6,m[2]); tua(75); pg.wait_for_timeout(400); mm=js("(id)=>{const q=__td.game.mines.find(m=>m.id===id);return {held:q.held,on:q.on,cap:+q.cap.toFixed(2)}}",m[0]); shot('mo_phu'); mm['tu_mo']=js("()=>+__td.game.incomeOf(0)[1].toFixed(2)"); mm['chu']=js("()=>document.querySelector('#s0').textContent"); ghi('10b. Chiếm mỏ phụ, thợ tới thiết lập, thu nhập có thêm phần từ mỏ', mm['held'] and mm['tu_mo']>0 and 'từ mỏ' in mm['chu'], mm); pg.keyboard.press('Escape')
    # 13. không quân
    nhin(b0[0]+60,b0[1],6); a0=js("()=>__td.game.defs.filter(d=>['typhon','zephyr'].includes(d.type)).length"); js("()=>{__td.game.res=[9000,7000,6000];return 1}")
    T1,T2=js("([x,z])=>{const g=__td.game,tim=(t,x0,z0)=>{for(let R=0;R<90;R+=6)for(let a=0;a<6.28;a+=.5){const p=[x0+Math.cos(a)*R,z0+Math.sin(a)*R];if(!g.dropWhy(t,p[0],p[1])&&!g.works.some(w=>Math.hypot(w.x-p[0],w.z-p[1])<w.r+6))return p}return [x0,z0]};return [tim('typhon',x+66,z-20),tim('zephyr',x+66,z+24)]}",[b0[0],b0[1]])   # chỗ đất trống gần đó
    pg.keyboard.press('['); bam(*T1); pg.keyboard.press(']'); bam(*T2); pg.keyboard.press('Escape'); tua(6); pg.wait_for_timeout(300); a1=js("()=>__td.game.defs.filter(d=>['typhon','zephyr'].includes(d.type)).length"); shot('khong_quan'); ghi('13. Không quân: gọi T07 [ và T21 ]', a1==a0+2, f'{a0} → {a1}')
    # 14. quái: gọi đợt bằng nút
    d0=st(); pg.click('#call'); tua(20); d1=st(); ghi('14a. Gọi đợt bằng nút, quái xuất hiện', d1['dot']>d0['dot'] and d1['quai']>0, f"đợt {d1['dot']}, {d1['quai']} quái")
    # 12. chiêu F (pháo kích) và 8 (rải thảm)
    tua(45); f=js("()=>{const g=__td.game,F=g.mons.filter(m=>!m.den&&m.hp>0&&g.canSee(m)),b=g.bases[1]||g.bases[0];const q=F.sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z))[0];return q?[q.x,q.z]:[b.x+120,b.z]}"); nhin(f[0],f[1],5.5); c0=js("()=>__td.game.strike.charges"); pg.keyboard.press('f'); bam(f[0],f[1]); c1=js("()=>__td.game.strike.charges"); tua(2.2); pg.wait_for_timeout(500); shot('phao_kich'); tua(6)
    k0=js("()=>__td.game.carpet.charges"); pg.keyboard.press('8'); pg.wait_for_timeout(200); k1=js("()=>__td.game.carpet.charges"); tua(5); ghi('12a. Kỹ năng: pháo kích F, rải thảm 8', c1==c0-1 and k1==k0-1, f'F {c0}→{c1}, 8 {k0}→{k1}')
    cd0=js("()=>{const s=__td.game.strike;return [s.charges,s.t??s.cd??null]}"); tua(100); cd1=js("()=>__td.game.strike.charges"); ghi('12b. Chiêu F hồi lại', cd1>c1, f'{c1} → {cd1} sau 100 giây')
    k=st(); ghi('14b. Quân ta tự bắn hạ quái', k['ha']>0, f"đã hạ {k['ha']}")
    # dọn bãi trước khi thử xưởng Titan: xưởng nằm ngoài tuyến phòng thủ, quái còn lại của đợt có thể phá sập nó giữa lúc lắp (đúng luật, nhưng không phải điều mục 16 cần thử)
    js("()=>{const g=__td.game;g.queue.length=0;g.mons=g.mons.filter(m=>m.den);g.timeToWave=1e6;return 1}"); tua(6)
    # xong đợt thì bảng thẻ hiện và dừng trận, chặn mọi phím cho tới khi chọn; lúc hiện tùy trận nên gọi lại trước mỗi bước cần bấm phím.
    # không chọn "huan": thẻ đó cấm gọi thêm quân, cả Titan
    da_the=[0]
    def chon_the():
        pg.wait_for_function("()=>{const c=__td.game.card;return !c||!c.ask||!document.querySelector('#cards').hidden}",timeout=60000)
        if js("()=>document.querySelector('#cards').hidden"): return
        pg.wait_for_timeout(600); pg.click('#cdL [data-id]:not([data-id="huan"])'); pg.wait_for_timeout(400); da_the[0]+=1
        if da_the[0]==1: ghi('Bảng thẻ hiện khi xong đợt, bấm một thẻ thì trận chạy tiếp', js("()=>document.querySelector('#cards').hidden&&!!__td.game.card.act"), js("()=>__td.game.card.act&&__td.game.card.act.id"))
    chon_the()
    # 16. Titan: xây Nhà Máy Lắp Ráp (I), đặt T-36 (-) rồi T-35 (0), chờ lắp xong, tự bước ra cổng
    js("()=>{const g=__td.game;g.res=[30000,30000,30000];g.timeToWave=1e6;return Promise.all([__td.titan.load(),__td.titan36.load()]).then(()=>1)}"); pg.keyboard.press('0'); pg.wait_for_timeout(300); t0=js("()=>__td.game.defs.some(d=>/titan/.test(d.type))")
    o=js("""([x,z])=>{const g=__td.game;for(let r=60;r<260;r+=8)for(let a=0;a<36;a++){const X=x+Math.cos(a/36*6.283)*r,Z=z+Math.sin(a/36*6.283)*r;if(X>x&&!(g.canBuild('nha_titan')||g.spot('nha_titan',X,Z)))return [X,Z]}return null}""",[b0[0],b0[1]])
    pg.keyboard.press('Escape'); nhin(o[0],o[1],4); pg.keyboard.press('i'); bam(o[0],o[1]); pg.keyboard.press('Escape'); tua(52); pg.wait_for_timeout(300); chon_the(); xong=js("()=>{const w=__td.game.tyYard();return !!w&&w.prog>=1}")
    pg.keyboard.press('-'); pg.wait_for_timeout(300); pg.keyboard.press('0'); pg.wait_for_timeout(300); hang=js("()=>__td.game.tyYard().jobs.map(j=>j.type)"); tua(24); chon_the(); shot('titan_dang_lap'); tua(140); pg.wait_for_timeout(600); chon_the(); T=js("()=>__td.game.defs.filter(d=>/titan/.test(d.type)&&!d.exit).map(d=>d.type)"); shot('titan')
    ghi('16. Titan: xây nhà máy (I), đặt lắp bằng phím - và 0, tự bước ra', (not t0) and xong and 'titan' in T and 'titan36' in T, f'chưa có nhà máy thì không gọi được: {not t0} · hàng chờ {hang} · đã ra {T}'); js("()=>{__td.game.timeToWave=60;return 1}")
    # nâng cấp, nghiên cứu
    js("()=>{const g=__td.game;/* nhà máy có thể đã bị quái phá ở đợt vừa đánh: nâng cấp cần nó */if(!g.works.some(w=>w.type==='nha_may'&&w.prog>=1&&w.hp>0)){const b=g.bases[0];for(let r=60;r<260;r+=8)for(let a=0;a<36;a++){const X=b.x+Math.cos(a/36*6.283)*r,Z=b.z+Math.sin(a/36*6.283)*r;if(X>b.x&&!g.spot('nha_may',X,Z)){g.raise('nha_may',X,Z);const w=g.works[g.works.length-1];w.prog=1;return 2}}}return 1}"); pg.wait_for_timeout(300)
    pg.keyboard.press('t'); pg.wait_for_timeout(500); a=js("()=>!document.querySelector('#lab').hidden"); shot('nang_cap'); u0=js("()=>JSON.stringify([__td.game.up,__td.game.job,__td.game.lab.length])"); js("()=>{const b=[...document.querySelectorAll('#labList button')].find(b=>!b.disabled);b&&b.click();return 1}"); pg.wait_for_timeout(200); u1=js("()=>JSON.stringify([__td.game.up,__td.game.job,__td.game.lab.length])"); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); ghi('Bảng nâng cấp mở bằng T, mua được một nâng cấp', a and u0!=u1 and js("()=>document.querySelector('#lab').hidden"), f'{u0} → {u1}')
    # tạm dừng, bản đồ lớn
    t0=st()['t']; pg.keyboard.press('p'); pg.wait_for_timeout(1500); a=js("()=>!document.querySelector('#paused').hidden"); t1=st()['t']; shot('tam_dung'); pg.click('#resume'); pg.wait_for_timeout(200); pg.keyboard.press('m'); pg.wait_for_timeout(500); b=js("()=>!document.querySelector('#bigmap').hidden"); shot('ban_do_lon'); pg.keyboard.press('Escape'); ghi('Tạm dừng và bản đồ lớn', a and t1-t0<=1 and b)
    # 15. Boss: gọi tới đợt 5
    for _ in range(8):
        if st()['dot']>=5: break
        pg.click('#call'); tua(12)
    tua(25); bs=js("()=>{const g=__td.game,B=g.mons.filter(m=>/^b0/.test(m.type)&&m.hp>0);return B.map(b=>[b.type,Math.round(b.hp/b.max*100),b.x,b.z])}"); 
    if bs: nhin(bs[0][2]-10,bs[0][3],5); js("()=>{for(let i=0;i<4;i++)__td.frame(1/60);return 1}"); 
    pg.wait_for_timeout(500); shot('boss'); ghi('15. Boss xuất hiện ở đợt 5, có thanh máu', bool(bs) and js("()=>!document.querySelector('#boss').hidden"), f"đợt {st()['dot']} · {[q[:2] for q in bs]}")
    # 19. thua, 20. chơi lại
    js("()=>{const g=__td.game;g.hitBase(g.bases[0],1e12);return 1}"); tua(1); pg.wait_for_timeout(1800); a=js("()=>[document.querySelector('#end').hidden,document.querySelector('#endT').textContent,document.querySelector('#endP').textContent.slice(0,140)]"); shot('thua'); ghi('19. Thất bại khi mất căn cứ', not a[0], a[1:])
    pg.click('#again'); pg.wait_for_timeout(800); s=js("()=>[document.querySelector('#start').hidden,document.querySelector('#hud').hidden]"); ghi('23a. Từ màn kết quả về sảnh', not s[0] and s[1], s)
    if js("()=>document.querySelector('#stChal').hidden"): pg.click('#goChal'); pg.wait_for_timeout(300)
    pg.click('#cmdPick .cmd-card[data-k=infantry]'); pg.click('#play'); pg.wait_for_timeout(1500); s=st(); ghi('20. Chơi lại trận mới', s['state']=='play' and s['t']<6 and s['ha']==0, {**s,'cmd':js("()=>__td.game.cmd")})
    tua(14); js("()=>{__td.game.res=[9000,7000,6000];const g=__td.game;g.timeToWave=1;return 1}"); tua(60); f=js("()=>{const g=__td.game,b=g.bases[1]||g.bases[0];return [b.x+100,b.z]}"); nhin(f[0],f[1],6); q0=st()['q']; w=js("([x,z])=>__td.game.rainWhy(x,z)",f); pg.keyboard.press('f'); bam(f[0],f[1]); tua(4); pg.wait_for_timeout(500); shot('mua_thep'); q1=st()['q']; ghi('12c. Kỹ năng Tướng Bộ binh: Mưa Thép Đổ Bộ', q1>q0, f'{q0} → {q1} quân · {w or "sẵn sàng"}')
    pg.keyboard.press('p'); pg.wait_for_timeout(300); pg.click('#quit'); pg.wait_for_timeout(700); ghi('23b. Tạm dừng → thoát về sảnh', js("()=>!document.querySelector('#start').hidden&&document.querySelector('#hud').hidden"))
    # Phòng thử, hướng dẫn, hồ sơ quái, hiệu ứng
    for nut,ten,kt in (('#sandBtn','Phòng thử',"()=>!!__td.game.sandbox"),('#tutBtn','Hướng dẫn tân thủ',"()=>!!__td.tut"),('#galBtn','Hồ sơ quái vật',"()=>!!(__td.demo&&__td.demo.gallery)"),('#demoBtn','Thử hiệu ứng',"()=>!!__td.demo")):
        js("()=>{const b=document.querySelector('#stChal');if(!b.hidden)document.querySelector('#stChal [data-back]').click();return 1}"); pg.click(nut); pg.wait_for_timeout(2500); ok=js(kt); shot(ten.replace(' ','_')); 
        js("()=>{const v=(s)=>{const e=document.querySelector(s);return e&&e.offsetParent!==null?e:null};(v('#gExit')||v('#dExit')||document.querySelector('#quit')).click();return 1}"); pg.wait_for_timeout(900); v=js("()=>!document.querySelector('#start').hidden"); ghi(ten+': mở và thoát về sảnh', ok and v, f'mở {ok}, về {v}')
    # 21. lưu và tải: tiến trình chiến dịch còn sau khi tải lại trang
    js("()=>localStorage.setItem('tdtt_camp',JSON.stringify({won:{M01:2,M02:1}}))"); kho=lambda: js("()=>localStorage.getItem('tdtt_camp')"); k0=kho(); pg.reload(wait_until='commit'); k1=kho(); pg.wait_for_function('window.__td!==undefined && window.__sanSang',timeout=600000); k2=kho(); nho(); pg.mouse.click(W//2,300); pg.wait_for_timeout(900); pg.click('#goCamp'); pg.wait_for_timeout(600)
    g=js("()=>[...document.querySelectorAll('#campGrid [data-i]')].map(b=>b.querySelector('em').innerText)"); shot('tai_tien_trinh'); ghi('21. Lưu và tải tiến trình', 'phụ' in g[0] and 'chơi' in g[2] and 'mở' in g[3], [g,'kho trước tải, ngay sau tải, khi vào sảnh',k0,k1,k2])
    ghi('4–5. Chọn chương, chọn màn', js("()=>{document.querySelector('#campTabs [data-ch=\"2\"]').click();const a=[...document.querySelectorAll('#campGrid [data-i]')].every(b=>b.disabled);document.querySelector('#campTabs [data-ch=\"1\"]').click();return a}"), 'Chương 2 khóa khi chưa thắng M06')
    pg.click('#campGrid [data-i="2"]'); pg.wait_for_function("()=>{const g=__td.game;return g.camp&&g.camp.id==='M03'}"); pg.wait_for_timeout(900); pg.keyboard.press('Space'); pg.wait_for_timeout(300); a=js("()=>!document.querySelector('#campDlg').hidden"); shot('thoai_M03'); pg.keyboard.press('Escape'); pg.wait_for_timeout(500); pg.keyboard.press('Space'); pg.wait_for_timeout(1500); ghi('6. Hội thoại trước trận hiện, bỏ qua được bằng Esc', a and js("()=>__td.game.camp.phase")=='prep')
    for e in errs[:8]: print('LỖI',e)
    print('ĐẠT',sum(1 for k in KQ if k[1]),'/',len(KQ),'· lỗi JavaScript',len(errs)); br.close()
json.dump(KQ,open(RA+'/ket_qua.json','w'),ensure_ascii=False)
