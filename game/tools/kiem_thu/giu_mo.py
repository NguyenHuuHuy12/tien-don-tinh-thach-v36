"""Luật giữ thợ, giữ mỏ (24/12, 19:08): căn cứ đứng yên, quặng không cạn; mỏ phụ là nguồn quặng chính; mất mỏ thì mất kho và thu nhập tụt; giành lại thì chạy lại.
Chạy trên game thật: quân và quái đứng ở mỏ, giao diện đọc đúng như người chơi thấy. Mặc định thử ở bố cục Cổ điển (phím 2 tới mỏ); BOCUC=rts thì đọc thẻ cảnh báo bên phải và bấm vào thẻ.
Dùng: python3 -I giu_mo.py <kiem_thu.html?an> <thư mục ảnh>"""
import sys, os, pathlib
from playwright.sync_api import sync_playwright
ban, ra = sys.argv[1], pathlib.Path(sys.argv[2]); BC = os.environ.get('BOCUC', 'co_dien'); RTS = BC == 'rts'; ra.mkdir(parents=True, exist_ok=True); kq = []
def ok(ten, dat, them=''): kq.append(bool(dat)); print(('ĐẠT  ' if dat else 'HỎNG ') + ten + (' · ' + str(them) if them != '' else ''), flush=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 1366, 'height': 768}); pg.set_default_timeout(400000); er = []
    pg.on('pageerror', lambda e: er.append(str(e) + ' ' + (e.stack or '')[:700])); pg.on('console', lambda m: m.type == 'error' and er.append('console: ' + m.text[:600]))
    pg.goto('file://' + os.path.join(os.path.dirname(ban), 'css/base.css')); pg.evaluate("(b)=>{(localStorage.setItem('tdtt_bocuc',b),localStorage.setItem('tdtt_bocuc_v','1'));localStorage.setItem('tdtt_rtsbiet','1')}", BC)
    pg.goto('file://' + ban, wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang', timeout=600000)
    js = pg.evaluate; js("()=>{document.getElementById('intro')?.remove();const v=__td.view;v.resize(innerWidth,innerHeight,.4);__td.setManual(true);return 1}")
    js("()=>{__td.start(10);const g=__td.game;g.mnOn=!0;g.timeToWave=1e9;window.__ev=[];window.__tb=[];new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)__tb.push(n.textContent)}).observe(document.getElementById('toast'),{childList:true});return 1}")
    # chạy s giây trận, đưa sự kiện cho giao diện như vòng lặp thật, đọc tài nguyên ngay trước và sau lúc mất mỏ
    def chay(s, dung=''): return js("""([n,dung])=>{const g=__td.game;let i=0;for(;i<n;i++){const a=g.res.slice(),k=g.events.length;g.step(1/30);let thay=0;for(const e of g.events.slice(k)){if(['mine','mineset','minelost','mineraid'].includes(e.k)){__ev.push({k:e.k,id:e.id,t:+g.time.toFixed(1),mat:e.mat,truoc:a,sau:g.res.slice()});e.k===dung&&(thay=1)}}if(thay){i++;break}if(i%300===299)__td.frame(1/120)}__td.frame(1/120);__td.updateUI();return +(i/30).toFixed(1)}""", [int(s * 30), dung])
    def chup(ten, x=None, z=None, k=7):
        if x is not None: js("([x,z,k])=>{const v=__td.view;v.cx=x;v.cz=z;v.zoom=k;return 1}", [x, z, k])
        js("()=>{const V=window.__V36&&__V36.cur,v=__td.view;for(let i=0;i<2;i++)__td.frame(1/60);for(let i=0;i<60&&V&&V.pending()>0;i++)v.ground.ensure(V.v[0],V.v[1],V.v[2],V.v[3],v.renderer);for(let i=0;i<3;i++)__td.frame(1/60);__td.updateUI();__td.drawMini();return 1}"); pg.wait_for_timeout(200); pg.screenshot(path=str(ra / (ten + '.jpg')), type='jpeg', quality=86)
    chu = lambda s: js("(s)=>document.querySelector(s).textContent", s)
    # 1. chiến trường một khu, căn cứ đứng yên
    ok('một căn cứ, một bệ, 9 mỏ, 9 ổ quái', js("()=>{const g=__td.game;return g.bases.length===1&&g.points.length===1&&g.mines.length===9&&g.mons.filter(m=>m.den).length===9}"), js("()=>{const g=__td.game;return [g.bases.length,g.points.length,g.mines.length,g.mons.filter(m=>m.den).length]}"))
    ok('ra lệnh dời căn cứ thì bị từ chối', 'đứng yên' in js("()=>__td.game.orderBase(0,2208,328)") and js("()=>__td.game.landSpot(__td.game.bases[0])") == -1, js("()=>__td.game.orderBase(0,400,300)"))
    # 2. đầu trận: chỉ có căn cứ tự đào
    chay(45); I = js("()=>[0,1,2].map(r=>__td.game.incomeOf(r).map(v=>+v.toFixed(2)))"); ok('chưa giữ mỏ: thu nhập thấp, chỉ từ căn cứ và 9 thợ quanh nó', I[0][1] == 0 and 2.5 <= I[0][0] <= 3.2, I)
    ok('thanh tài nguyên ghi "chưa giữ mỏ"', chu('#s0') == 'chưa giữ mỏ', [chu('#m0'), chu('#s0')])
    # 3. chiếm M1
    m = js("()=>{const m=__td.game.mines[0];return [m.x,m.z]}")
    js("([x,z])=>{const g=__td.game;for(let i=0;i<10;i++){const d=g.spawnDef('xa_thu',x+10+(i%5)*3,z-6+(i/5|0)*4);d.post=[d.x,d.z]}return 1}", m); t = chay(120, 'mineset'); ok('chiếm xong, thợ ra thiết lập', js("()=>__td.game.mines[0].on"), f'{t} giây')
    chay(25); M = js("()=>{const g=__td.game,m=g.mines[0];return {tho:m.drill,thu:[0,1,2].map(r=>+g.incomeOf(r)[1].toFixed(2)),kho:m.kho.map(Math.floor)}}"); tu = js("()=>{const g=__td.game,b=g.bases[0];return +(g.incomeOf(0)[0]*.25/(.25+.25*(b.nw||0)/9)).toFixed(2)}"); ok('đủ ba thợ khoan, một mỏ cho gần gấp đôi phần căn cứ tự đào', M['tho'] == 3 and M['thu'][0] > 1.8 * tu, [M, 'căn cứ tự đào', tu])
    ok('thanh tài nguyên ghi phần từ mỏ', chu('#s0').startswith('từ mỏ +'), [chu('#m0'), chu('#s0')]); chup('1_dang_khai_thac', m[0] + 4, m[1] + 4)
    chay(80); K = js("()=>__td.game.mines[0].kho.map(v=>+v.toFixed(1))"); X = js("()=>[0,1,2].map(r=>+__td.game.khoMax(r).toFixed(1))"); ok('kho ở mỏ đầy rồi dừng ở mức tối đa', all(abs(a - b) < 1 for a, b in zip(K, X)), [K, X])
    # 4. quái chiếm mỏ
    js("([x,z])=>{const g=__td.game;g.defs=g.defs.filter(d=>d.type==='tho_mo');__ev.length=0;__tb.length=0;for(let i=0;i<8;i++){const q=g.spawnMon('bo',x+16+i*2,z-8+i*2,0,3,.2);q&&(q.speedK=1)}return 1}", m)
    t = chay(40, 'mineraid'); tb = js("()=>{__td.updateUI();return __tb.join(' | ')+' | '+(document.querySelector('#rtAl')?.innerText||'')}"); ok('quái đứng ở mỏ không có lính: báo động kèm số giây còn lại', ('sắp mất, còn' if RTS else 'không còn quân giữ') in tb and 'giây' in tb, f'{t} giây · ' + tb[-120:])
    js("()=>{const v=__td.view;v.cx=900;v.cz=300;return 1}"); (pg.locator('#rtAl button', has_text='sắp mất').click() if RTS else pg.keyboard.press('2')); pg.wait_for_timeout(200); d = js("([x,z])=>{__td.frame(1/120);const v=__td.view,s=v.toScreen(x,v.heightAt(x,z),z);return [Math.round(s[0]),Math.round(s[1])]}", m); ok(('bấm thẻ cảnh báo' if RTS else 'phím 2') + ' đưa camera tới thẳng mỏ đang bị đánh', 483 < d[0] < 883 and 154 < d[1] < 560, f'mỏ nằm ở điểm {d} của màn hình 1366 × 768')
    t = chay(40, 'minelost'); e = js("()=>__ev.find(e=>e.k==='minelost')"); ok('không có lính canh: quái chiếm mỏ', bool(e), f'{t} giây')
    if e: ok('mất đúng số quặng trong kho', all(abs((a - b) - c) < 2 for a, b, c in zip(e['truoc'], e['sau'], e['mat'])) and e['mat'][0] > 100, e['mat'])
    chay(1); L = js("()=>[0,1,2].map(r=>__td.game.incomeOf(r).map(v=>+v.toFixed(2)))"); ok('thu nhập từ mỏ về 0', L[0][1] == 0, L); tb = js("()=>{__td.updateUI();return __tb.join(' | ')+' | '+(document.querySelector('#rtAl')?.innerText||'')}"); ok('thông báo nói rõ mất bao nhiêu, còn bao nhiêu', 'Mất mỏ M1, mất' in tb if RTS else 'Mất mỏ M1' in tb and 'Quái phá kho' in tb and 'Thu nhập còn' in tb, tb[-220:])
    ok('nhãn trên mỏ báo đã mất', js("()=>__td.game.msSay(__td.game.mines[0])[0]") in ('gone', 'fight'), js("()=>__td.game.msSay(__td.game.mines[0])[1]")); chay(3); chup('2_mat_mo', m[0] + 4, m[1] + 4)
    # 5. giành lại
    js("([x,z])=>{const g=__td.game;g.mons=g.mons.filter(q=>q.den);__ev.length=0;for(let i=0;i<10;i++){const d=g.spawnDef('xa_thu',x+10+(i%5)*3,z-6+(i/5|0)*4);d.post=[d.x,d.z]}return 1}", m)
    chay(60, 'mine'); chay(150, 'mineset'); ok('giành lại, thợ còn sống quay ra khoan', js("()=>{const m=__td.game.mines[0];return m.held&&m.on&&!m.lost}"), js("()=>__td.game.msSay(__td.game.mines[0])[1]")); chay(12); ok('có quặng trở lại', js("()=>__td.game.incomeOf(0)[1]>0"), chu('#s0')); chup('3_gianh_lai', m[0] + 4, m[1] + 4)
    # 6. đào rất lâu vẫn không cạn, căn cứ không nhúc nhích
    a = js("()=>[__td.game.income(0),__td.game.bases[0].x]"); js("()=>{const g=__td.game;for(let i=0;i<30*60*40;i+=1){g.step(1/30);g.events.length=0;g.timeToWave=1e9}return 1}"); b = js("()=>[__td.game.income(0),__td.game.bases[0].x,__td.game.bases[0].state]"); ok('đào thêm 40 phút: thu nhập không giảm, căn cứ đứng yên', b[0] >= a[0] * .9 and b[1] == a[1] and b[2] == 'deployed', [a, b])
    # 7. camera và bản đồ theo chiến trường
    c = js("()=>{const v=__td.view;v.cx=9999;v.cz=300;__td.zoomAt(innerWidth/2,innerHeight/2,1);return Math.round(v.cx)}"); ok('camera dừng ở rìa đông chiến trường', c <= 1821, c)
    js("()=>{document.getElementById('full').click();__td.drawMini();return 1}"); pg.wait_for_timeout(300); ok('bản đồ toàn cảnh chỉ có khu của trận, không còn hàng nút chọn khu', js("()=>document.getElementById('zones30').hidden&&!document.getElementById('bigmap').hidden")); chup('4_ban_do')
    ok('không có lỗi trang', not er, er[:3]); print(sum(kq), '/', len(kq), 'mục đạt'); br.close()
