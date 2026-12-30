"""Chiến dịch: giết hết thợ rồi xem game có chỉ đường ra không: dòng nhắc, bộ đàm, nút sáng, suất nhà máy miễn phí khi không đủ tiền, thợ mới, mỏ chạy lại.
Dùng: python3 -I het_tho.py <kiem_thu.html?an> <thư mục ảnh>"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ban, ra = sys.argv[1], pathlib.Path(sys.argv[2]); ra.mkdir(parents=True, exist_ok=True); W, H = 1366, 768; kq = []
def ok(ten, dat, them=''): kq.append(bool(dat)); print(('ĐẠT  ' if dat else 'HỎNG ') + ten + (' · ' + str(them) if them != '' else ''), flush=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(300000); er = []
    pg.on('pageerror', lambda e: er.append(str(e) + ' ' + (e.stack or '')[:700])); pg.on('console', lambda m: m.type == 'error' and er.append('console: ' + m.text[:400]))
    pg.add_init_script("localStorage.setItem('tdtt_camp',JSON.stringify({won:{M01:1,M02:1,M03:1,M04:1,M05:1,M06:1,M07:1,M08:1,M09:1,M10:1,M11:1}}))")
    pg.goto('file://' + ban, wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang', timeout=600000)
    pg.mouse.click(W // 2, H // 3); pg.wait_for_timeout(700); js = pg.evaluate
    pg.click('#goCamp'); pg.wait_for_timeout(500); js("()=>{document.querySelector('#campTabs [data-ch=\"2\"]').click();return 1}"); pg.wait_for_timeout(400); js("()=>{document.querySelector('#campGrid [data-i=\"8\"]').click();return 1}")
    pg.wait_for_function("()=>{const g=__td.game;return g.camp&&g.camp.id==='M09'}", timeout=240000); pg.wait_for_timeout(800); js("()=>{__td.setManual(true);return 1}"); pg.keyboard.press('Escape'); pg.wait_for_timeout(700); pg.keyboard.press('Space'); pg.wait_for_timeout(500)
    def tua(s): js("(n)=>{const g=__td.game;for(let i=0;i<n;i++){g.step(1/30);if(i<n-1)g.events=g.events.filter(e=>/camp|level/.test(e.k))}__td.frame(1/60);__td.updateUI();return 1}", int(s * 30))
    tua(14); ok('M09 có sẵn 6 thợ', js("()=>__td.game.minerList().length") == 6, js("()=>__td.game.minerList().length"))
    m = js("()=>{const g=__td.game,m=g.mines.find(q=>q.id==='M27');for(let k=0;k<10;k++){const d=g.spawnDef('xa_thu',m.x-6+(k%5)*3,m.z+9+((k/5)|0)*4);d&&(d.post=[d.x,d.z])}return [m.x,m.z]}"); tua(14)
    js("()=>{const g=__td.game;for(const d of g.defs)d.type==='tho_mo'&&g.hurt(d,1e9);g.res=[40,20,5];return 1}"); tua(8)
    ok('game nhận ra đã hết thợ', js("()=>__td.game.noMiner()"), js("()=>[__td.game.minerList().length,__td.game.mines.find(q=>q.id==='M27').held]"))
    t = js("()=>document.querySelector('#campObj').innerText.replace(/\\n+/g,' / ')"); ok('bảng nhiệm vụ nhắc xây nhà máy', 'Nhà Máy Khai Thác' in t, t[:260])
    tua(4); ok('không đủ tiền: được cấp một suất nhà máy miễn phí', js("()=>__td.game.camp.free.nha_khai_thac>0"), js("()=>[__td.game.camp.free,__td.game.res.map(Math.round)]"))
    tua(10); ok('bộ đàm nói câu hết thợ', js("()=>!!__td.game.camp.rd.het_tho"), js("()=>Object.keys(__td.game.camp.rd)")); pg.screenshot(path=str(ra / 'het_tho_1.jpg'), type='jpeg', quality=86)
    r = js("()=>{const g=__td.game,B=g.bases[0];for(let R=36;R<=130;R+=6)for(let a=0;a<6.28;a+=.3){const x=Math.round(B.x+Math.cos(a)*R),z=Math.round(B.z+Math.sin(a)*R);if(!g.spot('nha_khai_thac',x,z)){return [g.build('nha_khai_thac',x,z),x,z]}}return 'không có chỗ'}"); ok('đặt được nhà máy cạnh căn cứ bằng suất miễn phí', r[0] == '', r)
    tua(60); ok('nhà máy ra thợ mới', js("()=>__td.game.minerList().length") > 0, js("()=>__td.game.minerList().length")); ok('hết nhắc', js("()=>!__td.game.noMiner()"))
    # dọn quái và giành lại M27 (mười lính lúc đầu đã ngã trong đợt), rồi chờ thợ mới tới thiết lập
    js("()=>{const g=__td.game,m=g.mines.find(q=>q.id==='M27');g.queue&&(g.queue.length=0);for(const q of g.mons)q.den||(q.hp=0);for(let k=0;k<10;k++){const d=g.spawnDef('xa_thu',m.x-6+(k%5)*3,m.z+9+((k/5)|0)*4);d&&(d.post=[d.x,d.z])}return 1}")
    for _ in range(8): js("()=>{const g=__td.game;for(const q of g.mons)q.den||(q.hp=0);return 1}"); tua(9)
    ok('mỏ M27 được thiết lập, chạy lại', js("()=>{const m=__td.game.mines.find(q=>q.id==='M27');return m.held&&m.on}"), js("()=>{const m=__td.game.mines.find(q=>q.id==='M27');return [m.held,m.on,m.set,__td.game.camp.wi,__td.game.camp.phase,__td.game.state]}")); pg.screenshot(path=str(ra / 'het_tho_2.jpg'), type='jpeg', quality=86)
    ok('không có lỗi trang', not er, er[:3]); print(sum(kq), '/', len(kq), 'mục đạt'); br.close()
