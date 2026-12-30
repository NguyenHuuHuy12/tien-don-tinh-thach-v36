"""Chụp các cảnh cố định để so hai bản dựng (trước / sau tối ưu) từng điểm ảnh. Công cụ kiểm thử nội bộ.
Cách chạy:  python3 -I so_anh.py <kiem_thu.html?an> <tiền tố ảnh ra>   rồi   python3 -I so_anh.py --so <tiền tố A> <tiền tố B>"""
import sys, pathlib, json, base64
SC = {
 'gan':   (16, "K.army(g,16);K.swarm(g,24,undefined,K.C[0]-10,K.C[1],46,40)"),
 'vua':   (9,  "K.army(g,40);K.swarm(g,80,undefined,K.C[0]-5,K.C[1],80,80)"),
 'xa':    (4.6,"K.army(g,120);K.swarm(g,260)"),
 'thuong':(7,  "K.army(g,60);K.swarm(g,130,undefined,K.C[0]-5,K.C[1],100,90)"),
 'sat':   (26, "K.army(g,8);K.swarm(g,10,undefined,K.C[0]-4,K.C[1],24,18)"),
 'boss':  (6,  "['b01','b02','b03','b04'].forEach((t,i)=>{const m=g.spawnMon(t,K.C[0]-60+i*48,K.C[1]-10+(i%2)*26,K.nha(g),40,1);m&&(m.yaw=i)});['s04','s06','s09','s11'].forEach((t,i)=>g.spawnMon(t,K.C[0]-60+i*40,K.C[1]+50,K.nha(g),40,1))"),
 'nha':   (9,  "['nha_khai_thac','nha_linh','nha_may','nghien_cuu','quan_sat','tru','sieu_phao','vien_cong_nghe','sua_chua'].forEach((t,i)=>{const w=g.raise(t,K.C[0]-60+(i%6)*24,K.C[1]-24+((i/6)|0)*30);w&&(w.prog=1)})"),
 'titan': (13, "const d=['titan','titan36'].map((t,i)=>g.spawnDef(t,K.C[0]-26+i*44,K.C[1]+6));d.forEach((q,i)=>q.yaw=q.aim=i?1.2:1.9);K.swarm(g,20,undefined,K.C[0]+60,K.C[1],40,60)"),
 'chup':  (5.2,"K.army(g,12);K.swarm(g,120,['bo','khuyen','coc','doi','no','giap','gai','te'],K.C[0],K.C[1],110,80)"),
 'bay':   (8,  "K.army(g,4,['typhon','zephyr'],K.C[0]-10,K.C[1],2);K.swarm(g,14,['phun_axit','mau_bao_tu','vuong_duc','doi'],K.C[0]-10,K.C[1],70,60)"),
}
if sys.argv[1] == '--so':
    from PIL import Image, ImageChops, ImageStat
    import os
    for k in SC:
        if not os.path.exists(f'{sys.argv[2]}_{k}.png'): continue
        a, b = (Image.open(f'{q}_{k}.png').convert('RGB') for q in sys.argv[2:4]); d = ImageChops.difference(a, b)
        h = d.convert('L').histogram(); n = a.width * a.height; big = sum(h[24:]) / n * 100
        print(f'{k:5s} lệch trung bình {sum(ImageStat.Stat(d).mean)/3:.3f}/255, điểm ảnh lệch trên 24: {big:.3f}%, lệch lớn nhất {max(i for i, v in enumerate(h) if v)}')
        d.point(lambda v: min(255, v * 4)).save(f'{sys.argv[3]}_{k}_lech.png')
    sys.exit()
from playwright.sync_api import sync_playwright
path, out = sys.argv[1:3]; SC = {k: v for k, v in SC.items() if not sys.argv[3:] or k in sys.argv[3:]}; JS = (pathlib.Path(__file__).parent / 'kich_ban.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 1200, 'height': 700}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300] + ' | ' + (e.stack or '')[:600])); pg.on('console', lambda m: m.type in ('error', 'warning') and errs.append(m.type + ' ' + m.text[:300]))
    pg.add_init_script('Date.now=()=>1766500000000;(()=>{let s=12345;window.__gieo=()=>s=777;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)|0),(s>>>0)/4294967296)})();')
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();__td.view.renderer.debug.checkShaderErrors=true;return 1}'); pg.evaluate(JS)
    pg.add_style_tag(content='#hud,.panel,#toast,#tip,#ov{visibility:hidden!important}')
    for k, (zoom, code) in SC.items():
        r = pg.evaluate("""async([zoom,code,kieu])=>{const K=__KT,g=K.fresh({zoom}),v=__td.view;eval(code);g.sandbox={god:true};
          v.draw=()=>{};for(let i=0;i<20;i++)g.step(1/30);delete v.draw;g.events.length=0;g.shells.length=0;v.lodMode='all';
          for(let i=0;i<4;i++)v.draw(g,1/60);
          /* ảnh 4096 của Titan giải mã nền, ảnh chụp quái chụp dần: chờ xong rồi mới chụp, hai bản cùng số khung */
          if(kieu){v.lodMode=kieu;for(let i=0;i<150;i++)v.draw(g,0)}const big=()=>[__td.titan.model,__td.titan36.model].flatMap(m=>m.big||[]).some(t=>t.userData.big.st===1);for(let i=0;i<300&&big();i++)await new Promise(r=>setTimeout(r,100));
          window.__gieo&&__gieo();v.time=40;v.fx.length=0;for(const q of [v.fire,v.smoke,v.light,v.flare])q.live.length=0;for(let i=0;i<3;i++)v.draw(g,1/60);const V=window.__V36&&__V36.cur;for(let i=0;i<60&&V&&V.pending()>0;i++)v.ground.ensure(V.v[0],V.v[1],V.v[2],V.v[3],v.renderer);const inf=v.renderer.info;inf.autoReset=false;inf.reset();v.draw(g,1/60);const o={ve:inf.render.calls,tg:inf.render.triangles};inf.autoReset=true;o.png=v.renderer.domElement.toDataURL('image/png').slice(22);return o}""", [zoom, code, "none" if k == "chup" else ""])
        pathlib.Path(f'{out}_{k}.png').write_bytes(base64.b64decode(r.pop('png'))); print(k, r, flush=True)
    print('lỗi', len(errs), errs[:4]); br.close()
