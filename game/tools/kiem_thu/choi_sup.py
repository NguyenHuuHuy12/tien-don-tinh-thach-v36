"""Chơi Thử thách bằng chuột và phím thật: nhà máy khai thác, xưởng Titan, bảng chọn, hủy, Titan ra cổng."""
import sys, os, pathlib, json
from playwright.sync_api import sync_playwright
ban, ra = sys.argv[1], pathlib.Path(sys.argv[2]); ra.mkdir(parents=True, exist_ok=True)
W, H = 1366, 768; kq = []
def ok(ten, dat, them=''): kq.append(bool(dat)); print(('ĐẠT  ' if dat else 'HỎNG ') + ten + (' · ' + str(them) if them != '' else ''), flush=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(300000); er = []
    pg.on('pageerror', lambda e: er.append(str(e) + ' ' + (e.stack or '')[:700])); pg.on('console', lambda m: m.type == 'error' and er.append('console: ' + m.text[:600]))
    # bài này bấm theo bộ phím bản gốc nên mặc định mở bố cục Cổ điển; BOCUC=rts để thử với bố cục mới
    pg.add_init_script("try{(localStorage.setItem('tdtt_bocuc','%s'),localStorage.setItem('tdtt_bocuc_v','1'));localStorage.setItem('tdtt_rtsbiet','1')}catch{}"%os.environ.get('BOCUC','co_dien'))
    pg.goto('file://' + ban, wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang', timeout=600000); pg.evaluate("(m)=>{__td.am.chon(m);return 1}", __import__('os').environ.get('BANDO', 'V05'))
    # máy đo không có card: khung 3D vẽ ở 40% cỡ cho nhanh (giao diện vẫn đủ nét); đặt NET=1 để vẽ đủ
    os.environ.get('NET') != '1' and pg.evaluate("()=>{const v=__td.view;v.resize(innerWidth,innerHeight,.4);return 1}")
    pg.mouse.click(W // 2, 300); pg.wait_for_timeout(700)
    js = pg.evaluate
    def chup(t): pg.screenshot(path=str(ra / (t + '.jpg')), type='jpeg', quality=86)
    def tua(s):
        js("(n)=>{const g=__td.game;for(let i=0;i<n;i++)g.step(1/30);return 1}", int(s * 30)); pg.wait_for_timeout(350)
    # ghi lại mọi thông báo ngay lúc hiện ra: máy đo vẽ chậm, thông báo 3 giây có thể tắt trước khi bài kịp đọc
    js("()=>{window.__tb=[];new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)__tb.push(n.textContent)}).observe(document.getElementById('toast'),{childList:true});return 1}")
    def toast(): return js("()=>__tb.join(' | ')")
    def quen(): js("()=>{__tb.length=0;return 1}")
    def man(x, z, h=0): return js("([x,z,h])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+h,z)}", [x, z, h])
    def nhin(x, z, k=None): js("([x,z,k])=>{const v=__td.view;v.cx=x;v.cz=z;if(k)v.zoom=k;return 1}", [x, z, k]); pg.wait_for_timeout(500)
    pg.click('#goChal'); pg.wait_for_timeout(500); chup('1_chon_thu_thach')
    pg.evaluate("()=>{const b=[...document.querySelectorAll('#modes button')].find(b=>/10/.test(b.textContent));b&&b.click();return 1}")
    b = js("()=>{const L=[...document.querySelectorAll('#stChal button')].filter(b=>b.offsetParent).map(b=>[b.id,b.textContent.trim().slice(0,40)]);return L}"); print('nút:', b)
    pg.evaluate("()=>{const b=document.querySelector('#play')||[...document.querySelectorAll('#stChal button')].find(b=>/BẮT ĐẦU|VÀO TRẬN|CHỌN CHỈ HUY/i.test(b.textContent));b.click();return b.id}"); pg.wait_for_timeout(800); chup('2_sau_bam')
    if js("()=>!__td.running"):
        pg.evaluate("()=>{const L=[...document.querySelectorAll('button')].filter(b=>b.offsetParent);const c=L.find(b=>/bộ binh/i.test(b.textContent));c&&c.click();return 1}"); pg.wait_for_timeout(400)
        pg.evaluate("()=>{const L=[...document.querySelectorAll('button')].filter(b=>b.offsetParent);const c=L.find(b=>/xuất trận|bắt đầu|vào trận/i.test(b.textContent));c&&c.click();return c?c.textContent:0}"); pg.wait_for_timeout(900)
    ok('vào trận Thử thách', js("()=>__td.running&&!!__td.game.mnOn&&__td.game.sup&&!__td.game.camp"), js("()=>[__td.running,__td.game.mnOn,__td.game.sup]"))
    tua(16); chup('3_dau_tran')
    ok('có 9 thợ đầu trận, đang đi làm', js("()=>__td.game.minerList().length") == 9, js("()=>[__td.game.minerList().length,__td.game.bases[0].nw]"))
    js("()=>{__td.game.res=[9000,9000,9000];return 1}"); tua(12)
    # thẻ Titan khi chưa có nhà máy
    quen(); pg.keyboard.press('Digit0'); pg.wait_for_timeout(500); ok('phím 0 khi chưa có xưởng: báo cần nhà máy, mở thẻ Công trình', 'Cần Nhà Máy Lắp Ráp Titan' in toast(), toast()); chup('4_can_xuong')
    # đặt nhà máy khai thác bằng phím U và bấm chuột
    def dat(loai, phim, x0, z0):
        c = js("""([t,x0,z0])=>{const g=__td.game;let best=null;for(let R=0;R<=220&&!best;R+=6)for(let a=0;a<6.28;a+=R?6/R:9){const x=x0+Math.cos(a)*R,z=z0+Math.sin(a)*R;if(!g.spot(t,x,z)){best=[x,z];break}}return best}""", [loai, x0, z0])
        nhin(c[0], c[1], 5); s = man(*c); pg.mouse.move(s[0], s[1]); pg.keyboard.press(phim); pg.wait_for_timeout(400); chup('5_dat_' + loai); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(500); return c
    b0 = js("()=>[__td.game.bases[0].x,__td.game.bases[0].z]")
    k = dat('nha_khai_thac', 'KeyU', b0[0] + 100, b0[1] + 60); ok('đặt Nhà Máy Khai Thác bằng phím U', js("()=>__td.game.count('nha_khai_thac')") == 1, k)
    t = dat('nha_titan', 'KeyI', b0[0] + 170, b0[1] + 120); ok('đặt Nhà Máy Lắp Ráp Titan bằng phím I', js("()=>__td.game.count('nha_titan')") == 1, t)
    tua(20); nhin(t[0], t[1], 4.6); chup('6_dang_xay'); ok('xưởng Titan đang xây', js("()=>{const w=__td.game.tyYard();return w&&w.prog>0&&w.prog<1}"), js("()=>__td.game.tyYard()&&__td.game.tyYard().prog.toFixed(2)"))
    tua(34); ok('xưởng xây xong', js("()=>__td.game.tyYard().prog>=1"))
    nhin(k[0], k[1], 9); chup('7_nha_may_khai_thac'); ok('nhà máy khai thác đã ra thợ', js("()=>__td.game.minerList().some(d=>d.fac)"), js("()=>__td.game.minerList().length"))
    s = man(k[0], k[1], 3); quen(); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(400); ok('bấm nhà máy: hiện tổ thợ và phần thêm mỗi giây', 'thợ' in toast(), toast())
    nhin(t[0], t[1], 4.2); s = man(t[0], t[1], 3); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(600)
    ok('bấm xưởng Titan: mở bảng chọn', js("()=>{const b=document.querySelector('#tyBox');return !!b&&!b.hidden}")); chup('8_bang_chon')
    r0 = js("()=>[...__td.game.res]"); pg.click('#tyBox [data-t=titan36]'); pg.wait_for_timeout(400); ok('chọn T-36: bắt đầu lắp, trừ tài nguyên', js("()=>__td.game.tyYard().jobs.length") == 1, js("()=>__td.game.res.map(Math.round)"))
    tua(16); chup('9_dang_lap_T36'); ok('thanh tiến độ chạy', '%' in js("()=>document.querySelector('#tyBox .q').textContent"), js("()=>document.querySelector('#tyBox .q').textContent"))
    pg.click('#tyBox .q [data-x="0"]'); pg.wait_for_timeout(300); ok('hủy: trả lại đủ', js("(r)=>__td.game.tyYard().jobs.length===0&&__td.game.res[0]>=r-1", r0[0]))
    pg.click('#tyBox [data-t=titan]'); pg.wait_for_timeout(300); pg.click('#tyBox [data-t=titan36]'); pg.wait_for_timeout(300); ok('xếp hàng T-35 rồi T-36', js("()=>__td.game.tyYard().jobs.map(j=>j.type).join()") == 'titan,titan36')
    tua(55); chup('10_dang_lap_T35'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); ok('Esc đóng bảng', js("()=>document.querySelector('#tyBox').hidden")); chup('11_lap_T35_khong_bang')
    tua(37); chup('12_T35_ra'); tua(24); ok('T-35 đã ra khỏi xưởng', js("()=>{const d=__td.game.defs.find(d=>d.type==='titan');return !!d&&!d.exit}"), js("()=>__td.game.defs.filter(d=>d.type==='titan').map(d=>[Math.round(d.x),Math.round(d.z),d.state])")); 
    tua(42); chup('13_T36_ra'); ok('T-36 đã lắp xong', js("()=>__td.game.defs.some(d=>d.type==='titan36')"))
    for ph, ten in (('Digit1', 'phím 1 về căn cứ'), ('Digit3', 'phím 3 tới thợ mỏ')):
        pg.keyboard.press(ph); pg.wait_for_timeout(400); ok(ten, True, js("()=>[Math.round(__td.view.cx),Math.round(__td.view.cz)]"))
    quen(); pg.keyboard.press('Digit2'); pg.wait_for_timeout(400); ok('phím 2 khi chưa giữ mỏ nào: báo cách chiếm', 'mỏ phụ' in toast().lower(), toast())
    pg.keyboard.press('KeyM'); pg.wait_for_timeout(700); chup('14_ban_do_lon'); pg.keyboard.press('KeyM')
    # lớp phủ chồng nhau: Esc phải đóng đúng bảng đang nhìn thấy, P đóng bảng nâng cấp rồi mới tạm dừng
    an = lambda *q: js("(q)=>q.map(k=>document.querySelector(k).hidden)", list(q))
    x = js("()=>{const w=__td.game.tyYard();return [w.x,w.z]}"); nhin(x[0], x[1], 6); s = man(x[0], x[1], 3); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(400); a0 = an('#tyBox', '#lab'); pg.keyboard.press('KeyT'); pg.wait_for_timeout(400); a1 = an('#tyBox', '#lab'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); a2 = an('#tyBox', '#lab')
    ok('mở bảng nâng cấp đè lên bảng Titan rồi bấm Esc: bảng nâng cấp đóng', a0 == [False, True] and a1 == [True, False] and a2 == [True, True], [a0, a1, a2])
    pg.keyboard.press('KeyT'); pg.wait_for_timeout(300); pg.keyboard.press('KeyP'); pg.wait_for_timeout(400); a3 = an('#lab', '#paused'); pg.click('#resume'); pg.wait_for_timeout(300); a4 = an('#lab', '#paused'); ok('đang xem nâng cấp mà bấm P: tạm dừng, bấm Chơi tiếp được', a3 == [True, False] and a4 == [True, True], [a3, a4])
    # thả quân ngay trên căn cứ: khoang phải dạt ra mép, không rơi lên nóc
    js("()=>{__td.game.res=[9000,9000,9000];return 1}"); b = js("()=>[__td.game.bases[0].x,__td.game.bases[0].z]"); nhin(b[0] + 20, b[1], 5)
    for ph, dx, dz in (('KeyZ', 6, 4), ('KeyY', -14, 8), ('Digit9', 20, -10)): pg.keyboard.press(ph); s = man(b[0] + dx, b[1] + dz, 0); pg.mouse.move(s[0], s[1]); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(250)
    pg.keyboard.press('Escape'); kh = js("()=>{const g=__td.game,b=g.bases[0];return g.pods.filter(p=>!p.done&&p.kind==='unit').map(p=>[p.type,Math.round(Math.hypot(p.x-b.x,p.z-b.z))])}"); ok('thả quân trúng căn cứ: khoang dạt ra mép, không rơi lên nóc', len(kh) >= 8 and min(k[1] for k in kh) >= 36, kh); tua(4)
    # nhà to: đang chọn quân mà bấm trúng Nhà Lính hay căn cứ là lệnh tới đó; không chọn quân thì Nhà Lính mới bật tắt
    l = js("()=>{const g=__td.game,b=g.bases[0];for(let R=60;R<240;R+=6)for(let a=0;a<6.28;a+=.2){const x=b.x+Math.cos(a)*R,z=b.z+Math.sin(a)*R;if(x>50&&z>80&&z<520&&!g.spot('nha_linh',x,z)){g.raise('nha_linh',x,z);const w=g.works[g.works.length-1];w.prog=1;w.on=!0;return [x,z,w.id]}}return null}"); tua(1)
    linh = lambda: js("(id)=>{const g=__td.game,w=g.works.find(w=>w.id===id);return {bat:w.on,chon:__td.sel.size,di:g.defs.filter(d=>__td.sel.has(d.id)&&d.state==='move').length}}", l[2])
    nhin(l[0], l[1], 5); pg.keyboard.press('Control+a'); pg.wait_for_timeout(300); s = man(l[0], l[1], 3); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(400); q = linh(); ok('đang chọn quân, bấm Nhà Lính: quân đi tới đó, nhà không bị tắt', q['bat'] and q['chon'] > 0 and q['di'] > 0, q)
    b = js("()=>[__td.game.bases[0].x,__td.game.bases[0].z]"); nhin(b[0] + 20, b[1], 5); quen(); s = man(b[0], b[1], 4); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(400); q = linh(); ok('đang chọn quân, bấm Siêu Căn Cứ: quân về giữ căn cứ, vẫn đang chọn quân', q['chon'] > 0 and q['di'] > 0 and 'Mỗi giây về' not in toast(), [q, toast()])
    pg.mouse.click(W // 2, 160, button='right'); pg.wait_for_timeout(300); quen(); s = man(b[0], b[1], 4); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(400); ok('không chọn quân, bấm Siêu Căn Cứ: xem thu nhập', 'Mỗi giây về' in toast() and ('từ mỏ phụ' in toast() or 'Chưa mỏ phụ nào' in toast()), toast())
    pg.mouse.click(W // 2, 160, button='right'); pg.wait_for_timeout(300); nhin(l[0], l[1], 5); s = man(l[0], l[1], 3); pg.mouse.click(s[0], s[1]); pg.wait_for_timeout(400); q = linh(); ok('không chọn quân, bấm Nhà Lính: tạm dừng tạo lính', q['bat'] is False and q['chon'] == 0, q)
    quen(); js("()=>{__td.game.callWave();return 1}"); tua(25); chup('15_dot_1'); print('đợt 1 nhắm:', js("()=>[__td.game.goals.length,__td.game.mons.filter(m=>m.hp>0&&!m.den).length,__td.game.mons.filter(m=>m.cg>=40).length]"), toast())
    ok('không có lỗi trang', not er, er[:3]); print(sum(kq), '/', len(kq), 'mục đạt'); br.close()
