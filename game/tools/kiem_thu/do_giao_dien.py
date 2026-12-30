"""Đo phần chiến trường bị giao diện che và chụp cùng một cảnh, dùng được cho cả bản gốc lẫn bản RTS.
Dùng: BAN=<thư mục game> RA=<thư mục ảnh> python3 -I do_giao_dien.py [cỡ: 1366x768,1920x1080,1280x720] [chế độ: thu_thach|chien_dich]
MO_BANG=1: đo lúc bảng hướng dẫn chiến dịch còn mở đủ (14 giây đầu mỗi đợt, hoặc khi người chơi bấm mở)
Cách đo: gom mọi phần tử giao diện đang hiện có nền, viền, ảnh hoặc chữ (trừ hai lớp canvas chiến trường và lớp phủ thời tiết), tô lên lưới 2 điểm ảnh
rồi đếm ô đã tô: chỗ chồng nhau chỉ tính một lần, vùng trong suốt không tính."""
import sys, json, os, time, pathlib
from playwright.sync_api import sync_playwright
HIEN=pathlib.Path(__file__).resolve().parent; BAN=os.environ.get('BAN',str(HIEN.parents[1])); RA=os.environ.get('RA','/tmp/do_giao_dien'); os.makedirs(RA,exist_ok=True)
CO=[tuple(int(v) for v in c.split('x')) for c in (sys.argv[1] if len(sys.argv)>1 else '1366x768,1920x1080,1280x720').split(',')]; CHE=sys.argv[2] if len(sys.argv)>2 else 'thu_thach'
CHEPHU=r"""()=>{const W=innerWidth,H=innerHeight,k=2,w=Math.ceil(W/k),h=Math.ceil(H/k),g=new Uint8Array(w*h),bo=new Set(['gl','ov','wxTint']),ke=[];
 const to=(r,ten)=>{const x0=Math.max(0,Math.floor(r.left/k)),x1=Math.min(w,Math.ceil(r.right/k)),y0=Math.max(0,Math.floor(r.top/k)),y1=Math.min(h,Math.ceil(r.bottom/k));let n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(!g[y*w+x]){g[y*w+x]=1;n++}n&&ten&&ke.push([ten,+(n/(w*h)*100).toFixed(2)])};
 const a=(c)=>{const m=c.match(/[\d.]+/g);return m&&m.length>3?+m[3]:c==='transparent'?0:1};
 const di=(e,ten)=>{if(bo.has(e.id)||e.tagName==='SCRIPT'||e.tagName==='STYLE')return;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05)return;const r=e.getBoundingClientRect();const t=e.id&&e.parentElement&&(e.parentElement===document.body||e.parentElement.id==='hud')?e.id:ten;
   if(r.width>1&&r.height>1&&e!==document.body&&e.id!=='hud'){const co=a(s.backgroundColor)>.04||s.backgroundImage!=='none'||(parseFloat(s.borderTopWidth)>0&&a(s.borderTopColor)>.04)||/^(IMG|CANVAS|svg|VIDEO)$/i.test(e.tagName)||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());co&&to(r,t||e.id||e.className)}
   if(s.overflow==='hidden'&&(r.width<2||r.height<2))return;for(const c of e.children)di(c,t)};
 di(document.body,'');let n=0;for(const v of g)n+=v;const gop={};for(const [t,p] of ke)gop[t]=+((gop[t]||0)+p).toFixed(2);return {che:+(n/(w*h)*100).toFixed(1),gop}}"""
CANH=r"""(k)=>{const g=__td.game,v=__td.view,b=g.bases[0];if(!window.__dc){window.__dc=1;g.res=[3000,2000,1500];const T=['xa_thu','xa_thu','xa_thu','xa_thu','ong_phong','ong_phong','xe_tang','xe_tang','xe_tang','xe_tang','phao_thu','cong_binh','phao','phong_khong'];T.forEach((t,i)=>{const p=g.map.nearestOk(b.x+72+(i%5)*13,b.z-70+Math.floor(i/5)*16,2,30);g.spawnDef(t,p[0],p[1])});/* 16 giây: căn cứ và khoang hàng đã đáp xong, cảnh trước và sau giống nhau */for(let i=0;i<480;i++)g.step(1/30);g.events.length=0;g.res=[3000,2000,1500];/* cho khói lửa hạ cánh tan hết */for(let i=0;i<60;i++)__td.frame(.1)}
 v.cx=b.x+85;v.cz=b.z-50;v.zoom=8;return g.defs.length}"""
def nghi(pg,n=4): pg.evaluate("(n)=>{for(let i=0;i<n;i++)__td.frame(1/60);__td.updateUI();__td.drawMini();return 1}",n)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); kq={}
    pg=br.new_page(viewport={'width':CO[0][0],'height':CO[0][1]}); loi=[]; pg.on('pageerror',lambda e:loi.append(str(e))); pg.set_default_timeout(200000)
    os.environ.get('BOCUC') and pg.add_init_script("try{(localStorage.setItem('tdtt_bocuc','%s'),localStorage.setItem('tdtt_bocuc_v','1'))}catch{}"%os.environ['BOCUC'])
    pg.goto('file://'+BAN+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined',timeout=600000); pg.mouse.click(600,300); pg.wait_for_timeout(300)
    if CHE=='thu_thach': pg.evaluate("()=>{__td.start(10);return 1}")
    else:
        i=int(os.environ.get('MAN','8'))-1
        pg.evaluate("(i)=>{localStorage.setItem('tdtt_camp',JSON.stringify({all:1}));document.querySelector('#goCamp').click();document.querySelector('#campTabs [data-ch=\"'+(i>5?2:1)+'\"]').click();document.querySelector('#campGrid [data-i=\"'+i+'\"]').click();return 1}",i)
        pg.wait_for_function("(i)=>__td.game.camp&&__td.game.camp.mi===i",arg=i,timeout=240000); pg.wait_for_timeout(600)
        for _ in range(4):
            if pg.evaluate("()=>__td.game.camp.phase")!='intro': break
            pg.evaluate("()=>{const b=document.querySelector('#campDlg .skip');b&&!b.hidden?b.click():document.querySelector('#campDlg .next.main,#campDlg .cs-card .next')?.click();return 1}"); pg.wait_for_timeout(600)
    # lời chào lần đầu của bố cục RTS: đo riêng rồi bấm "Đã hiểu"
    pg.wait_for_timeout(300)
    if pg.locator('#rtHello').count(): print('lời chào lần đầu:',pg.evaluate("()=>{const r=document.querySelector('#rtHello').getBoundingClientRect();return [r.width|0,r.height|0,+(r.width*r.height/innerWidth/innerHeight*100).toFixed(1)]}")); pg.screenshot(path=f'{RA}/{CHE}_loi_chao.jpg',type='jpeg',quality=85); pg.click('#rtHello [data-h=ok]')
    pg.evaluate("()=>{__td.setManual(true);document.querySelector('#toast').textContent='';return 1}")
    for (W,H) in CO:
        pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(250); pg.evaluate(CANH,0); r={}
        for tt in ('khong_chon','chon_quan','xay'):
            pg.keyboard.press('Escape'); pg.evaluate("()=>{__td.setMode(null);__td.sel.clear();const b=document.querySelector('#bar'),n=document.querySelector('#rtTools [data-p=xay]');document.body.classList.contains('rts')&&b.offsetHeight>0&&n&&(n.classList.contains('on')||n.click(),b.offsetHeight>0&&n.click());return 1}"); pg.mouse.move(W*.5,H*.33)
            if tt=='chon_quan': pg.evaluate("()=>{const g=__td.game,b=g.bases[0];for(const d of g.defs)d.type!=='tho_mo'&&Math.hypot(d.x-b.x-85,d.z-b.z+50)<70&&__td.sel.add(d.id);return __td.sel.size}")
            if tt=='xay': pg.evaluate("()=>{document.body.classList.contains('rts')?document.querySelector('#rtTools [data-p=xay]').click():document.querySelector('#tabs [data-v=xay]')?.click();__td.setMode('b:tru');return 1}"); pg.mouse.move(W*.55,H*.42)
            os.environ.get('MO_BANG') and pg.evaluate("()=>{const U=__td.rts&&__td.rts.RU;U&&(U.gdOpen=!0);return 1}"); nghi(pg); pg.evaluate("()=>{document.querySelector('#toast').textContent='';return 1}"); r[tt]=pg.evaluate(CHEPHU); pg.screenshot(path=f'{RA}/{CHE}_{W}x{H}_{tt}.jpg',type='jpeg',quality=85,timeout=240000)
        kq[f'{W}x{H}']=r; print(f'{W}x{H}',' · '.join(f"{k}: che {v['che']}%" for k,v in r.items())); print('   ',json.dumps(r['khong_chon']['gop'],ensure_ascii=False)); print('   ',json.dumps(r['chon_quan']['gop'],ensure_ascii=False),flush=True)
    t=pg.evaluate("()=>{const q=(f,n)=>{const t=performance.now();for(let i=0;i<n;i++)f();return +((performance.now()-t)/n).toFixed(3)};return {thanh_ms:q(()=>__td.updateUI(),60),ban_do_nho_ms:q(()=>__td.drawMini(),60),buoc_mo_phong_ms:q(()=>__td.step(1),60),khung_ve_ms:q(()=>__td.frame(1/60),12)}}"); print('thời gian (dựng bằng CPU, SwiftShader):',t); kq['thoi_gian']=t
    json.dump(kq,open(f'{RA}/{CHE}.json','w'),ensure_ascii=False,indent=1); print('lỗi trang',len(loi),loi[:3]); br.close()
