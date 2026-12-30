"""Chạy cùng hạt giống trên hai bản dựng rồi so từng con số của trận đấu: dùng khi tối ưu mã mô phỏng, để chắc luật chơi không đổi.
Cách chạy:  python3 -I so_ket_qua.py <kiem_thu.html?an của bản A> <của bản B> [T01,T05] [số bước] [số trận ngẫu nhiên]"""
import sys, json, pathlib, time
from playwright.sync_api import sync_playwright
A, B = sys.argv[1:3]; tests = sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else []; N = int(sys.argv[4]) if len(sys.argv)>4 else 240; R = int(sys.argv[5]) if len(sys.argv)>5 else 0
K = pathlib.Path(__file__).resolve().parent
HASH = """()=>{const g=__td.game;let h=0x811c9dc5;const f=new Float64Array(1),u=new Uint32Array(f.buffer),p=(v)=>{f[0]=v===undefined||v===null?-12345.5:+v;if(f[0]!==f[0])f[0]=-54321.25;for(const q of u){h^=q;h=Math.imul(h,16777619)}};
 for(const L of [g.mons,g.defs,g.works,g.bases])for(const o of L){p(o.id);p(o.x);p(o.z);p(o.hp);p(o.yaw);p(o.cd);p(o.aim)}for(const s of g.shells){p(s.sx);p(s.tx);p(s.tz);p(s.t);p(s.dmg)}g.res.forEach(p);p(g.time);p(g.seed);p(g.kills);p(g.wave);return [h>>>0,g.mons.length,g.defs.length,g.shells.length,+g.time.toFixed(2)]}"""
# đồng hồ giả: vòng lặp theo thời gian thật trở thành vòng lặp theo số bước
# hai lựa chọn mới của V37–V41 đặt về luật cũ để so đúng phần mô phỏng: quái đặc biệt từ đợt 5 (bản trước không đọc khóa này)
CLK = "try{localStorage.setItem('tdtt_dacbiet','5')}catch{};(()=>{let t=0;window.__dem=0;performance.now=()=>(window.__dem?t:(t+=0.02));window.__buoc=(d)=>{t+=d};Date.now=()=>1766500000000;let s=12345;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)|0),(s>>>0)/4294967296);window.__gieo=()=>{s=12345}})();"
T0=time.time()
def chay(path):
    print(path,flush=True)
    out={}
    with sync_playwright() as p:
        br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=br.new_page(viewport={'width':640,'height':380}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.add_init_script(CLK)
        pg.goto('file://'+path,wait_until='commit'); pg.wait_for_function('window.__td!==undefined',timeout=500000)
        pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}'); pg.evaluate((K/'kich_ban.js').read_text(encoding='utf-8'))
        for t in tests:
            pg.evaluate("(k)=>{const K=__KT;K._each=K.tests[k][1]();return 1}",t); L=[]
            for _ in range(4):
                pg.evaluate("(n)=>{const g=__td.game;for(let i=0;i<n;i++){g.step(1/30);g.events.length=0;i%15===0&&__KT._each&&__KT._each(i,g)}return 1}",N//4); L.append(pg.evaluate(HASH))
            out[t]=L; print('  ',t,L[-1],round(time.time()-T0),'s',flush=True)
        if R:
            pg.evaluate('()=>{window.__XAY_V44=true;return 1}')  # hai bản phải bốc cùng một danh sách nhà: bỏ tường và Lô Cốt (V45)
            pg.evaluate((K/'bat_bien.js').read_text(encoding='utf-8')); src=(K/'bat_bien.py').read_text(encoding='utf-8'); i=src.index('pg.evaluate("""([cmd,hat])=>'); j=src.index('""", ',i); KH=src[i+len('pg.evaluate("""'):j]
            for r in range(R):
                pg.evaluate('()=>__gieo()')  # nạp mô hình khác nhau thì three.js đã bốc số ngẫu nhiên khác nhau: gieo lại trước mỗi trận
                pg.evaluate(KH,[['infantry','artillery','none'][r%3],31+r]); L=[]
                # đồng hồ chạy theo số bước mô phỏng: phần giao diện gọi performance.now nhiều hay ít không làm hai bản lệch số bước
                pg.evaluate('()=>{const g=__td.game,f=g.step;g.step=function(d){__buoc(.018);return f.call(this,d)};window.__dem=1;return 1}')
                for _ in range(5):
                    q=pg.evaluate('()=>__b.run(8)'); L.append(pg.evaluate(HASH)+[q['state']])
                    if q['state']!='play': break
                out[f'ngẫu nhiên {31+r}']=L; pg.evaluate('()=>{window.__dem=0;return 1}'); print('   ngẫu nhiên',31+r,L[-1],round(time.time()-T0),'s',flush=True)
        out['lỗi']=er[:3]; br.close()
    return out
a=chay(A); b=chay(B); khac=0
for k in a:
    if k=='lỗi': print('lỗi',a[k],b[k]); continue
    ok=a[k]==b[k]; khac+=not ok; print(k,'GIỐNG' if ok else 'KHÁC',a[k][-1], '' if ok else b[k][-1], '' if ok else [i for i,(x,y) in enumerate(zip(a[k],b[k])) if x!=y])
print('số bài khác nhau',khac)
