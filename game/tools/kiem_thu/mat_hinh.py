#!/usr/bin/env python3
"""Mất kết nối card đồ họa giữa trận (WebGL context lost): trận phải đứng yên, che khung trắng, dựng lại hình rồi chơi tiếp;
không nối lại được thì cất trận, tải lại trang và mở đúng trận đó.
Dùng: python3 mat_hinh.py <đường dẫn kiem_thu.html> <thư mục ảnh> <kịch bản>
  tt      Thử thách, bố cục RTS, đầu trận          titan   có hai Titan, đông quái, nhìn gần và nhìn xa
  cu      bố cục Classic                            chet    không nối lại được -> cất trận, tải lại, vào lại đúng trận
  cd      chiến dịch, không nối lại được            lap     mất ba lần liền nhau rồi chơi tiếp bằng "hình nhẹ hơn"
  sanh    mất khi còn ở sảnh                        moc     cất / mở trận Thử thách: chạy tiếp ra kết quả giống hệt
  cd2     như cd nhưng ở Chương 2; rồi mở lại trang như vừa bật lại trình duyệt, vào trận đã cất từ thẻ màn
  cam     trình duyệt cấm hẳn WebGL lúc mở trang: báo đúng việc cần làm
  luu     tự lưu đầu mỗi đợt Thử thách: tắt trang, vào lại, bấm Chơi tiếp trận dở; thua trận thì nút biến mất"""
import sys, os, time
from playwright.sync_api import sync_playwright
P, O, K = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(O, exist_ok=True)
D = R = 0
MAT = "()=>{const g=document.querySelector('#gl').getContext('webgl2');window.__X=g.getExtension('WEBGL_lose_context');__X.loseContext()}"
with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-3d-apis'] if K == 'cam' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 1200, 'height': 640}); pg.set_default_timeout(240000); L = []
    pg.on('pageerror', lambda e: L.append('LỖI TRANG ' + str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and L.append(m.text[:300]))
    js = lambda s, *a: pg.evaluate(s, *a)
    def ok(ten, dung, them=''):
        global D, R
        D += bool(dung); R += not dung
        print(('  đạt ' if dung else '  RỚT ') + ten + (f'  [{them}]' if them != '' else ''), flush=True)
    chup = lambda n: pg.screenshot(path=f'{O}/{K}_{n}.png')
    mo = lambda: pg.wait_for_function('window.__sanSang===true')
    st = lambda: js("()=>({on:__td.mat.on,st:__td.mat.st,n:__td.mat.n,t:+__td.game.time.toFixed(3),hien:!document.querySelector('#matHinh').hidden,che:getComputedStyle(document.querySelector('#gl')).visibility,chu:document.querySelector('#mhT').textContent})")
    cho = lambda s, h=60000: pg.wait_for_function(f"()=>__td.mat.st==='{s}'", timeout=h)
    mau = """()=>{const v=__td.view,g=v.renderer.getContext();v.reset(__td.game);v.draw(__td.game,0);v.draw(__td.game,0);const b=new Uint8Array(4),s=[];for(let i=0;i<400;i++){g.readPixels(((i*37)%400+.5)*g.drawingBufferWidth/400|0,(i+.5)*g.drawingBufferHeight/400|0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);s.push((b[0]+b[1]+b[2])/3)}return s}"""
    # phần khung hình đen kịt, không dựng lại cảnh trước khi đo (v.reset ở trên che mất lỗi mất ảnh đất tính sẵn)
    den = """()=>{const v=__td.view,g=v.renderer.getContext();v.draw(__td.game,0);v.draw(__td.game,0);const b=new Uint8Array(4);let n=0;for(let i=0;i<1600;i++){g.readPixels(((i*37)%1600+.5)*g.drawingBufferWidth/1600|0,(i+.5)*g.drawingBufferHeight/1600|0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);Math.max(b[0],b[1],b[2])<9&&n++}return n/16}"""
    lech = lambda a, b: sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    # khóa bố cục từ một trang nhẹ cùng nguồn (add_init_script làm mất bản lưu khi tải lại từ file://)
    pg.goto('file://' + os.path.join(os.path.dirname(os.path.abspath(P)), 'css/base.css'))
    js("(c)=>{localStorage.setItem('tdtt_rtsbiet','1');(localStorage.setItem('tdtt_bocuc',c?'co_dien':'rts'),localStorage.setItem('tdtt_bocuc_v','1'))}", K == 'cu')
    if K == 'cd2': js("()=>localStorage.setItem('tdtt_camp',JSON.stringify({won:{M01:1,M02:1,M03:1,M04:1,M05:1,M06:1},know:{}}))")
    if K == 'cam':
        js("()=>sessionStorage.setItem('tdtt_noi','thu_thach')"); pg.goto('file://' + os.path.abspath(P), wait_until='commit'); pg.wait_for_function("()=>/không cho game dùng card/.test(document.querySelector('#load')?.textContent)", timeout=120000); t = pg.inner_text('#load')
        ok('báo đúng nguyên nhân, chỉ cách bật lại', 'mở lại' in t and 'tăng tốc' in t, t); ok('nói trận vừa cất vẫn còn', 'vẫn còn trong máy' in t); ok('dòng báo nhìn thấy được', js("()=>{const r=document.querySelector('#load').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!e&&(e.id==='load'||!!e.closest('#start'))&&r.bottom<=innerHeight&&r.height>0}")); ok('vẫn giữ cờ để lần mở sau vào lại trận', js("()=>sessionStorage.getItem('tdtt_noi')") == 'thu_thach'); chup('1'); print(f'== {K}: {D} đạt, {R} rớt'); br.close(); sys.exit(1 if R else 0)
    pg.goto('file://' + os.path.abspath(P), wait_until='commit'); mo()
    def vao():
        pg.mouse.click(600, 200); pg.wait_for_timeout(1000); pg.click('#goChal'); pg.wait_for_timeout(300); pg.click('#play'); pg.wait_for_timeout(800); js('()=>__td.step(700)'); pg.wait_for_timeout(700) # qua cảnh hạ cánh cho khung hình ổn định
    if K == 'sanh':
        pg.mouse.click(600, 200); pg.wait_for_timeout(1000); js(MAT); cho('lost'); ok('sảnh: hiện bảng nối lại', st()['hien']); js('()=>__X.restoreContext()'); cho('back'); chup('1'); pg.click('#mhPlay'); pg.wait_for_timeout(300)
        ok('sảnh: đóng bảng', not st()['on']); pg.click('#goChal'); pg.wait_for_timeout(300); pg.click('#play'); pg.wait_for_timeout(4000); s = js(mau); ok('vào trận sau đó vẫn có hình', len(set(map(int, s))) > 20 and max(s) < 256, len(set(map(int, s)))); chup('2')
    elif K == 'luu':
        co = lambda: js("()=>!document.querySelector('#chalCp').hidden")
        pg.mouse.click(600, 200); pg.wait_for_timeout(800); pg.click('#goChal'); pg.wait_for_timeout(400); js("()=>indexedDB.databases&&0"); ok('chưa có trận dở: không có nút', not co())
        pg.click('#play'); pg.wait_for_timeout(500); js('()=>{__td.step(600);__td.game.callWave()}'); pg.wait_for_function("()=>__td.moc.ds.thu_thach", timeout=90000); pg.wait_for_timeout(2500)
        a = js("()=>{const g=__td.game;return {dot:g.wave,hat:g.free.seed,tg:g.time,nhan:__td.moc.ds.thu_thach.label}}"); ok('vào đợt 1 thì tự lưu', a['dot'] == 1, a)
        pg.reload(wait_until='commit'); mo(); pg.mouse.click(600, 200); pg.wait_for_timeout(800); pg.click('#goChal'); pg.wait_for_timeout(1200); ok('tải lại trang: có nút Chơi tiếp trận dở', co(), pg.inner_text('#chalCp')); chup('1_nut')
        pg.click('#chalCp'); pg.wait_for_function("()=>!document.querySelector('#hud').hidden", timeout=30000); b = js("()=>{const g=__td.game;return {dot:g.wave,hat:g.free.seed,tg:g.time,quai:g.mons.length,ta:g.defs.length}}")
        ok('vào lại đúng trận, đúng hạt giống, từ đầu đợt', b['hat'] == a['hat'] and b['dot'] == 1 and 0 <= a['tg'] - b['tg'] + 1 < 8, b); pg.wait_for_function('(t)=>__td.game.time>t+.2', arg=b['tg'], timeout=60000); chup('2_vao'); ok('trận chạy tiếp', True)
        js("()=>{const g=__td.game;for(const b of g.bases)b.hp=.01;for(let i=0;i<4000&&g.state==='play';i++){for(const b of g.bases)b.hp=Math.min(b.hp,.01);g.step(1/30);if(i>200&&g.state==='play'){g.bases[0].hp=0}}}"); pg.wait_for_function("()=>!document.querySelector('#end').hidden", timeout=60000)
        ok('thua trận: báo kết quả', js("()=>document.querySelector('#endT').textContent") == 'Thất bại'); pg.click('#again'); pg.wait_for_timeout(500); js("()=>document.querySelector('[data-back]')?.click()"); pg.wait_for_timeout(200); pg.click('#goChal'); pg.wait_for_timeout(400); ok('trận đã xong thì không mời chơi tiếp nữa', not co())
    elif K == 'moc':
        r = js(r"""async()=>{__td.setManual(true);const F={s:10,seed:4321,spW:10,opt:{sight:true,weather:'vua',stock:'vua',diff:1,clearOnBoss:true,cmd:'artillery'}};
        const dau=(g)=>{let h=2166136261;const f=new Float64Array(1),u=new Uint32Array(f.buffer);const a=(x)=>{f[0]=+x||0;h=Math.imul(h^u[0],16777619);h=Math.imul(h^u[1],16777619)};a(g.time);g.res.forEach(a);a(g.wave);a(g.kills);for(const L of [g.defs,g.mons])for(const q of L){a(q.id);a(q.x);a(q.z);a(q.hp)}for(let i=0;i<g.terrain.h.length;i+=7)a(g.terrain.h[i]);return h>>>0};
        const g=__td.moc.tao(F);const b=g.bases[0];for(const t of ['xe_tang','phao','xa_thu','titan36'])for(let i=0;i<5;i++)t==='titan36'&&i?0:g.spawnDef(t,b.x+60+i*6,b.z-30+i*9);
        const st=n=>{for(let i=0;i<n;i++)g.step(1/30)};const out=[];
        for(let v=0;v<3;v++){st(30);g.callWave();st(900);const rec=structuredClone(__td.moc.chup(g,'thử')),bad=rec.bad;const h=__td.moc.mo(rec);const a0=dau(g),b0=dau(h);for(let i=0;i<900;i++)h.step(1/30);st(900);out.push({dot:g.wave,quai:g.mons.length,ta:g.defs.length,bad,luc:a0===b0,sau:dau(g)===dau(h)})}return out}""")
        for i, q in enumerate(r): ok(f'cất và mở lại lần {i+1}: giống lúc cất, 30 giây sau vẫn giống', q['bad'] == 0 and q['luc'] and q['sau'], str(q))
    else:
        if K in ('cd', 'cd2'):
            pg.mouse.click(600, 200); pg.wait_for_timeout(1000)
            js("()=>{document.querySelector('#ktb').style.display='none'}"); pg.click('#goCamp'); pg.wait_for_timeout(600); pg.locator('.camp-card').first.click(); pg.wait_for_timeout(600)
            js("()=>{const b=[...document.querySelectorAll('#cmdPick button,.cp-two button')].find(b=>b.offsetParent&&/bắt đầu|vào|xuất/i.test(b.textContent));b&&b.click()}"); pg.wait_for_timeout(1500)
            for _ in range(4):
                js("()=>{const b=document.querySelector('#campDlg .skip');b&&b.offsetParent&&b.click()}"); pg.wait_for_timeout(500)
            js("()=>{const b=document.querySelector('#campDlg .cs-card .main');b&&b.click()}"); pg.wait_for_timeout(2500)
        else: vao()
        if K == 'titan':
            js("""async()=>{await Promise.all([__td.titan.load(),__td.titan36.load()]);const g=__td.game,v=__td.view;v.cx=g.bases[0].x+150;v.zoom=9;g.spawnDef('titan',v.cx-18,v.cz);g.spawnDef('titan36',v.cx+16,v.cz);for(let i=0;i<60;i++)g.spawnMon&&g.spawnMon(['bo','khuyen','giap','te'][i%4],v.cx+60+(i%10)*6,v.cz-20+(i/10|0)*8)}""")
            anh = "()=>[__td.titan.model,__td.titan36.model].flatMap(m=>m.big.map(t=>t.userData.big.st))"
            pg.wait_for_function(f'()=>({anh})().every(x=>x===2)', timeout=90000)
            ok('Titan có mặt: mọi ảnh gốc đã lên card', set(js(anh)) == {2}, js(anh))
        pg.wait_for_timeout(2500); chup('0'); js('()=>__td.setManual(true)'); e0 = js(den); m0 = js(mau); js('()=>__td.setManual(false)')
        t0 = st()['t']; js(MAT); cho('lost'); a = st(); pg.wait_for_timeout(1500); b = st(); chup('1_mat')
        ok('mất kết nối: hiện bảng báo, che khung trắng', b['hien'] and b['che'] == 'hidden', b['chu']); ok('trận đứng yên', a['t'] == b['t'], f"{a['t']} → {b['t']}")
        q0 = js("()=>[__td.game.wave,__td.game.res.map(Math.floor)+'']"); pg.keyboard.press('KeyP'); pg.keyboard.press('Digit1'); ok('phím không lọt xuống trận', js("()=>document.querySelector('#paused').hidden"))
        if K in ('tt', 'titan', 'cu', 'lap'):
            for i in range(3 if K == 'lap' else 1):
                if i: js(MAT); cho('lost')
                js('()=>__X.restoreContext()'); cho('back')
            s = st(); chup('2_lai'); ok('nối lại: bảng báo hình đã trở lại, khung hình hiện', s['che'] == 'visible' and s['hien'], s['chu']); ok('vẫn đứng yên chờ người chơi', s['t'] == a['t'])
            if K == 'lap':
                ok('mất từ hai lần: mời chọn hình nhẹ hơn', js("()=>!document.querySelector('#mhLite').hidden")); pg.click('#mhLite'); ok('chọn nhẹ máy', js("()=>document.querySelector('#hinh').value") == 'nhe')
            else: pg.click('#mhPlay')
            pg.wait_for_function('(t)=>__td.game.time>t', arg=a['t'] + .01, timeout=90000)
            if K == 'titan': pg.wait_for_function(f'()=>({anh})().every(x=>x===2)', timeout=90000)
            s = st(); ok('trận chạy tiếp', s['t'] > a['t'] and not s['on'] and not s['hien'], s['t']); chup('3_choi')
            js('()=>__td.setManual(true)'); e1 = js(den); ok('mặt đất không có mảng đen sau khi nối lại', e1 < e0 + 4, f'{e0:.1f}% rồi {e1:.1f}% điểm đen'); m1 = js(mau); d = lech(m0, m1); ok('hình sau khi nối lại gần như trước', d < (30 if K in ('lap', 'titan') else 14), f'lệch trung bình {d:.1f}/255')
            if K == 'titan':
                ok('ảnh gốc của Titan đã lên lại', set(js(anh)) == {2}, js(anh)); r = js("()=>{const v=__td.view,o={};v.zoom=3.4;const g=__td.game;for(let i=0;i<40;i++)g.spawnMon(['bo','khuyen','giap','te'][i%4],v.cx+60+(i%10)*6,v.cz-20+(i/10|0)*8);for(let i=0;i<12;i++)g.step(1/30);const gl=v.renderer.getContext(),px=new Uint8Array(4),K=['bo','khuyen','giap','te'];let n=0;for(;n<110&&!K.every(k=>v.imp[k]&&v.imp[k].ok);n++){v.draw(__td.game,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}const t0=performance.now();v.draw(__td.game,0);v.draw(__td.game,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);o.khung=n;o.ms=Math.round((performance.now()-t0)/2);for(const k in v.imp)v.imp[k].ok&&(o[k]=v.imp[k].mesh.geometry.instanceCount);return o}"); ok('nhìn xa: ảnh chụp quái đã chụp lại', sum(v for k, v in r.items() if k not in ('khung', 'ms')) > 0, r); chup('4_xa')
        else:
            cho('dead', 20000); chup('2_chet'); ok('chờ không được: mời cất trận và tải lại', js("()=>[...document.querySelectorAll('#matHinh button')].filter(b=>!b.hidden).map(b=>b.textContent).join(' | ')").startswith('Cất trận'), st()['chu'])
            c = js("()=>{const g=__td.game;return [g.time,g.wave,g.res.join(),g.defs.map(d=>[d.id,d.type,d.x,d.z,d.hp]+'').join(';'),g.mons.length,g.works.length,g.camp?g.camp.id:g.free.id]}")
            with pg.expect_navigation(wait_until='commit'): pg.click('#mhLoad')
            pg.wait_for_timeout(500); mo(); pg.wait_for_function("()=>!document.querySelector('#hud').hidden", timeout=60000); pg.wait_for_timeout(1500)
            e = js("()=>{const g=__td.game;return [g.time,g.wave,g.res.join(),g.defs.map(d=>[d.id,d.type,d.x,d.z,d.hp]+'').join(';'),g.mons.length,g.works.length,g.camp?g.camp.id:g.free.id]}")
            ok('tải lại: vào đúng trận cũ, đúng từng con số', c == e, f'giây {c[0]:.2f} → {e[0]:.2f}, {c[6]} → {e[6]}'); ok('đang tạm dừng chờ người chơi, không chiếu lại phim', js("()=>!document.querySelector('#paused').hidden&&!document.querySelector('#intro')")); chup('3_mo_lai')
            de = js("()=>{const r=document.querySelector('#resume').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&(e.id||e.className||e.tagName)}"); ok('nút Chơi tiếp bấm được', de == 'resume', de); pg.click('#resume', timeout=20000); pg.wait_for_function('(t)=>__td.game.time>t', arg=e[0], timeout=90000); ok('bấm Chơi tiếp thì trận chạy', js('()=>__td.game.time') > e[0]); chup('4_choi'); s = js(mau); ok('có hình', len(set(map(int, s))) > 20, len(set(map(int, s))))
            if K == 'cd2':
                pg.reload(wait_until='commit'); mo(); pg.mouse.click(600, 200); pg.wait_for_timeout(1000); js("()=>{document.querySelector('#ktb').style.display='none'}"); pg.click('#goCamp'); pg.wait_for_timeout(800); t = pg.inner_text('.camp-card.cp'); ok('mở lại trang: thẻ màn mời vào trận đã cất', 'lúc mất hình' in t, t.replace('\n', ' · ')); chup('5_the')
                pg.click('.camp-card.cp'); pg.wait_for_timeout(500); pg.click('.cp-two .main'); pg.wait_for_function("()=>!document.querySelector('#hud').hidden", timeout=60000); e = js("()=>{const g=__td.game;return [g.time,g.wave,g.camp&&g.camp.id]}"); ok('vào đúng trận đã cất', e[2] == c[6] and e[1] == c[1] and 0 <= e[0] - c[0] < 30, e)
    loi = [x for x in L if 'Context Lost' not in x]; ok('không có lỗi trên trang', not loi, ' ; '.join(loi[:3])); print(f'== {K}: {D} đạt, {R} rớt'); br.close()
sys.exit(1 if R else 0)
