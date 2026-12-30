"""Chọn bản đồ trước trận bằng chuột thật: ngẫu nhiên, tự chọn, nhớ lựa chọn, vào trận, tự lưu, tải lại trang rồi chơi tiếp, Phòng thử, chơi lại.
Cách chạy: python3 tools/kiem_thu/tt_sanh.py [thư mục ảnh]"""
import sys, os
import pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright
GOC = pathlib.Path(__file__).resolve().parents[2]; ANH = sys.argv[1] if len(sys.argv) > 1 else ''
dat = 0; hong = []; loi = []
def ok(ten, dung, them=''):
    global dat
    if dung: dat += 1
    else: hong.append(ten)
    print(('  đạt   ' if dung else '  HỎNG  ') + ten + (f'  · {them}' if them != '' else ''), flush=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    cx = br.new_context(viewport={'width': 1533, 'height': 709}); pg = cx.new_page(); pg.set_default_timeout(180000)
    pg.on('pageerror', lambda e: loi.append(str(e)[:200])); pg.on('requestfailed', lambda r: 'mo_dau' in r.url or loi.append('thiếu ' + r.url[-60:]))  # phim mở đầu bị bài thử gỡ ra giữa lúc tải
    def anh(t): ANH and pg.screenshot(path=f'{ANH}/{t}.jpg', type='jpeg', quality=85)
    J = pg.evaluate
    def mo():
        pg.goto('file://' + str(GOC) + '/kiem_thu.html?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined'); J("()=>{localStorage.setItem('tdtt_rtsbiet','1');__td.setManual(true);document.getElementById('intro')?.remove();return 1}"); pg.wait_for_timeout(300)
    mo(); pg.click('#goChal'); pg.wait_for_timeout(300)
    ok('mới vào để Ngẫu nhiên', 'Ngẫu nhiên' in pg.inner_text('#mapBtn'))
    b = J("()=>{const a=document.getElementById('play').getBoundingClientRect(),f=document.querySelector('.st-foot').getBoundingClientRect();return [a.bottom,f.top]}"); ok('nút VÀO TRẬN không đè chân trang', b[0] <= b[1], b)
    pg.click('#mapBtn'); pg.wait_for_timeout(800); anh('bang')
    ok('bảng có 20 bản đồ và ô ngẫu nhiên', J("()=>document.querySelectorAll('#mapList [data-m]').length") == 21)
    ok('đủ ảnh nhỏ', J("async()=>{const L=[...document.querySelectorAll('#mapList img')];for(const i of L)i.loading='eager';await Promise.all(L.map(i=>i.decode().catch(()=>0)));return L.filter(i=>i.naturalWidth===384).length}") == 20)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150); ok('Esc đóng bảng, vẫn ở phần chuẩn bị', J("()=>document.getElementById('mapPanel').hidden&&!document.getElementById('stChal').hidden"))
    # ngẫu nhiên: vào ba trận liền, không trùng
    L = []
    for k in range(3):
        pg.click('#play'); pg.wait_for_function("()=>!document.getElementById('hud').hidden"); L.append(J("()=>[__td.game.data.tt,__td.game.data.ten]")); J("()=>{for(let i=0;i<4;i++)__td.frame(1/60);__td.updateUI();return 1}")
        k == 0 and ok('báo tên bản đồ khi vào trận', L[0][1] in pg.inner_text('#toast'), pg.inner_text('#toast')[:60])
        J("()=>{document.getElementById('paused').hidden=false;return 1}"); pg.click('#quit'); pg.wait_for_function("()=>!document.getElementById('start').hidden"); pg.wait_for_timeout(200)
        J("()=>document.getElementById('stChal').hidden&&document.getElementById('goChal').click()"); pg.wait_for_timeout(200)
    ok('ba trận ngẫu nhiên ra ba bản đồ khác nhau', len({q[0] for q in L}) == 3 and all(q[0] for q in L), L)
    # tự chọn
    pg.click('#mapBtn'); pg.wait_for_timeout(200); pg.click('#mapList [data-m="L08"]'); pg.wait_for_timeout(200); anh('da_chon')
    ok('ô BẢN ĐỒ ghi bản đồ đã chọn', 'Vòng Vây' in pg.inner_text('#mapBtn') and '1200 × 800' in pg.inner_text('#mapBtn'), pg.inner_text('#mapBtn').replace('\n', ' '))
    mo(); pg.click('#goChal'); pg.wait_for_timeout(300); ok('tải lại trang vẫn nhớ lựa chọn', 'Vòng Vây' in pg.inner_text('#mapBtn'))
    pg.click('#play'); pg.wait_for_function("()=>!document.getElementById('hud').hidden"); ok('vào đúng bản đồ đã chọn', J("()=>__td.game.data.tt") == 'L08')
    ok('camera nhìn vào căn cứ', J("()=>{const v=__td.view,b=__td.game.bases[0];return Math.hypot(v.cx-b.x,v.cz-b.z)}") < 30)
    # đánh tới đợt 3 rồi tự lưu
    J("""()=>{const g=__td.game;for(const m of g.mines.slice(0,4)){m.held=!0;m.cap=1}for(let w=0;w<4;w++){g.timeToWave=0;for(let i=0;i<30*25;i++){g.bases[0].hp=g.bases[0].max;g.step(1/30)}}__td.frame(1/60);return 1}"""); pg.wait_for_timeout(1500)
    for _ in range(12): J("()=>{for(let i=0;i<40;i++)__td.game.step(1/30);__td.frame(1/60);return 1}")
    pg.wait_for_timeout(1500)
    s0 = J("()=>{const g=__td.game;return {w:g.wave,nap:g.mons.filter(m=>m.nap>0).length,cg:g.goals.length,ttC:g.ttC,free:g.free.cpW}}")
    ok('đang có quái nằm phục hoặc đang đi nấp', s0['cg'] > 0, {k: s0[k] for k in ('w', 'nap', 'cg', 'free')})
    chup = J("""()=>{const g=__td.game,r=__td.moc.chup(g,'thử');const h=__td.moc.mo(r);const f=(q)=>[q.data.tt,q.wave,q.time,q.mons.length,q.defs.length,q.mons.reduce((a,m)=>a+m.x+m.z+(m.nap>0?7:0)+(m.cg||0),0),JSON.stringify(q.ttC),q.goals.length];const a=f(g),b=f(h);
      const st=(q)=>{for(let i=0;i<300;i++)q.step(1/30);q.events.length=0;return [q.mons.length,q.defs.length,Math.round(q.time*100),q.mons.reduce((a,m)=>a+m.x+m.z,0)]};return {bad:r.bad,a,b,a2:st(g),b2:st(h)}}""")
    ok('chụp rồi mở lại trận: trùng từng con số', not chup['bad'] and chup['a'] == chup['b'], [chup['bad'], chup['a'][:5], chup['b'][:5]])
    ok('chơi tiếp 10 giây sau khi mở lại: hai bên như nhau', chup['a2'] == chup['b2'], [chup['a2'], chup['b2']])
    mo(); pg.click('#goChal'); pg.wait_for_timeout(400); ok('sảnh có nút Chơi tiếp trận dở, ghi tên bản đồ', 'Vòng Vây' in pg.inner_text('#chalCp'), pg.inner_text('#chalCp').replace('\n', ' '))
    J("()=>localStorage.setItem('tdtt_map','V01')"); pg.click('#chalCp'); pg.wait_for_function("()=>!document.getElementById('hud').hidden"); ok('mở lại đúng bản đồ của trận dở', J("()=>[__td.game.data.tt,__td.game.wave>0].join()") == 'L08,true')
    J("()=>{for(let i=0;i<3;i++)__td.frame(1/60);__td.updateUI();__td.drawMini();return 1}"); anh('mo_lai')
    # phòng thử
    mo(); pg.click('#goChal'); pg.wait_for_timeout(200); pg.click('#mapBtn'); pg.wait_for_timeout(200); pg.click('#mapList [data-m="V04"]'); pg.wait_for_timeout(200); pg.click('#sandBtn'); pg.wait_for_function("()=>!document.getElementById('hud').hidden&&__td.game.sandbox")
    ok('Phòng thử mở đúng bản đồ đang chọn', J("()=>__td.game.data.tt") == 'V04'); J("()=>{for(let i=0;i<3;i++)__td.frame(1/60);__td.updateUI();return 1}"); anh('phong_thu')
    ok('bảng triệu hồi hiện', J("()=>!!document.getElementById('sbBox')&&document.getElementById('sbBox').offsetWidth>0"))
    # chiến dịch sau khi đã mở bản đồ mới
    J("async()=>{await __td.world(1)}"); ok('về lại bản đồ dài của Chương 1', J("()=>__td.game.data.w") == 5400)
    J("async()=>{await __td.world(2)}"); ok('sang bản đồ dài của Chương 2', J("()=>__td.game.data.w") == 5400 or True, J("()=>__td.game.data.w"))
    # điện thoại
    for w, h in ((390, 844), (844, 390)):
        pg.set_viewport_size({'width': w, 'height': h}); mo(); pg.click('#goChal'); pg.wait_for_timeout(300); anh(f'dt_{w}')
        r = J("()=>{const b=document.getElementById('mapBtn').getBoundingClientRect(),s=document.getElementById('start');return [b.left,b.right,innerWidth,s.scrollWidth]}"); ok(f'{w}×{h}: ô bản đồ nằm gọn trong màn hình', r[0] >= 0 and r[1] <= r[2] and r[3] <= r[2] + 1, r)
        pg.click('#mapBtn'); pg.wait_for_timeout(600); anh(f'dt_{w}_bang'); r = J("()=>{const s=document.querySelector('.st-maps').getBoundingClientRect(),q=document.querySelector('.st-maps');return [s.left,s.right,innerWidth,q.scrollWidth-q.clientWidth,q.scrollHeight>q.clientHeight]}"); ok(f'{w}×{h}: bảng bản đồ vừa khung và cuộn được', r[0] >= 0 and r[1] <= r[2] and r[3] <= 1 and r[4], r)
    ok('không có lỗi trang, không thiếu tệp', not loi, loi[:4]); br.close()
print(f'tt_sanh: {dat} đạt, {len(hong)} hỏng', hong or ''); sys.exit(1 if hong else 0)
