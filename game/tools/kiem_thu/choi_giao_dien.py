# Chơi trọn Chương 2 qua giao diện như người chơi: danh sách màn, thoại, thẻ nhiệm vụ, trận, thua → chơi lại từ mốc, thắng → báo cáo → màn kế, hết chương → danh sách.
# Người chơi giả (bot2.py) chỉ thay phần bấm lệnh trong trận. Chụp ảnh từng bước vào thư mục ra.
from playwright.sync_api import sync_playwright
import sys,json,time,os,re
import pathlib
HIEN=pathlib.Path(__file__).resolve().parent; GOC=HIEN.parents[1]
BAN=os.environ.get('BAN',str(GOC)); RA=os.environ.get('RA','/tmp/choi_giao_dien'); os.makedirs(RA,exist_ok=True)
TU=int(os.environ.get('TU','6')); DEN=int(os.environ.get('DEN','11')); W=int(os.environ.get('W','1366')); H=int(os.environ.get('H','768')); THUA=os.environ.get('THUA','6'); CMD=os.environ.get('CMD','infantry'); K=int(os.environ.get('K','0'))
exec((HIEN/'nguoi_choi_2.py').read_text(encoding='utf-8').split('def play2')[0])
BOT=BOT2.replace("  g.step(1/30);\n","  g.step(1/30);if(g.state!=='play'||A.dung&&A.dung(g))break;\n",1); assert BOT!=BOT2
BOT=BOT.replace("  g.step(1/30);if","  g.step(1/30);if(C.wantCp){window.__n2=(window.__n2||0)+1;__td.frame(1/60)}if",1)
BOT=BOT.replace("(A)=>{const g=__td.game","(A)=>{if(A.dungW)A.dung=(g)=>g.camp.wi+1===A.dungW&&g.camp.phase===(A.dungP||'wave')&&(g.camp.waveT||0)>=(A.dungT||0);const g=__td.game",1)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=br.new_page(viewport={'width':W,'height':H});errs=[];pg.set_default_timeout(200000)
    pg.on('pageerror',lambda e:errs.append((str(e)+' | '+(e.stack or '')[:900]))); pg.on('console',lambda m: m.type=='error' and errs.append('console: '+m.text[:300]))
    won={f'M{i:02d}':1 for i in range(1,TU+1)}
    pg.goto('file://'+BAN+'/kiem_thu.html?an',wait_until='commit')
    pg.evaluate("(w)=>localStorage.setItem('tdtt_camp',JSON.stringify({won:w}))",won); pg.reload(wait_until='commit')
    pg.wait_for_function('window.__td!==undefined && window.__sanSang',timeout=600000)
    # máy đo không có card: khung 3D vẽ ở 40% cỡ cho nhanh (giao diện vẫn đủ nét); đặt NET=1 để vẽ đủ
    os.environ.get('NET')!='1' and pg.evaluate("()=>{const v=__td.view;v.resize(innerWidth,innerHeight,.4);return 1}")
    js=lambda s,a=None: pg.evaluate(s,a)
    n=[0]
    def shot(f,q=84): n[0]+=1; pg.screenshot(path=f'{RA}/{n[0]:03d}_{f}.jpg',quality=q,type='jpeg',timeout=240000)
    pg.mouse.click(W//2,300); pg.wait_for_timeout(600)
    pg.click('#goCamp'); pg.wait_for_timeout(900)
    print('thẻ chương:',js("()=>[...document.querySelectorAll('#campTabs button')].map(b=>b.innerText.replace(/\\n/g,' · ')+(b.getAttribute('aria-selected')==='true'?' *':''))"))
    js("()=>document.querySelector('#campTabs [data-ch=\"2\"]').click()"); pg.wait_for_timeout(900); shot('danh_sach')
    print('thẻ màn:',js("()=>[...document.querySelectorAll('#campGrid [data-i]')].map(b=>b.innerText.replace(/\\n+/g,' | ').slice(0,90)+(b.disabled?' [khóa]':''))"))
    print('tràn khung:',js("()=>{const q=[...document.querySelectorAll('#campGrid [data-i]')].map(b=>b.getBoundingClientRect()),f=document.querySelector('#campBack,#start footer')?.getBoundingClientRect();return {day:Math.max(...q.map(r=>r.bottom)),cao:innerHeight,chan:f&&f.top}}"))
    pg.click(f'#campGrid [data-i="{TU}"]'); pg.wait_for_timeout(300)
    def thoai(nhan,chup=(0,1,3)):
        """bấm Space qua từng trang thoại, ghi lại chữ; trả về danh sách trang"""
        out=[]
        for k in range(24):
            if js("()=>{const d=document.querySelector('#campDlg');return !d||d.hidden||d.classList.contains('out')}"): break
            pg.keyboard.press('Space'); pg.wait_for_timeout(120)   # hiện hết chữ
            r=js("()=>{const d=document.querySelector('#campDlg'),p=d.dataset.page,q=s=>d.querySelector(s)?.innerText.trim().replace(/\\n+/g,' / ')||'';return {p,t:p==='title'?q('.cs-title .ov')+' — '+q('.cs-title h2')+' — '+q('.cs-title .sb')+' — '+q('.cs-title .tx'):p==='card'?q('.cs-card'):q('.cs-say header b')+': '+(d.querySelector('.cs-say p')?.textContent||''),cuoi:p==='card'}}")
            if out and out[-1]['t']==r['t']: 
                if r['cuoi']: break
                pg.keyboard.press('Space'); pg.wait_for_timeout(260); continue
            out.append(r)
            if len(out)-1 in chup or r['cuoi'] or r['p']=='title': pg.wait_for_timeout(500); shot(f"{nhan}_{len(out)}_{r['p']}")
            if r['cuoi']: break
            pg.keyboard.press('Space'); pg.wait_for_timeout(260)
        return out
    def cho_man(mi):
        pg.wait_for_function("(id)=>{const g=__td.game;return g.camp&&g.camp.id===id&&g.camp.phase==='intro'}",arg='M%02d'%(mi+1),timeout=240000); pg.wait_for_timeout(900)
    def danh(mi,**o):
        js("()=>{__td.setManual(true);return 1}"); t0=time.time(); r=None
        while time.time()-t0<700:
            r=js(BOT,{'M':DATA[mi],'mi':mi,'ms':6000,'max':420,'k':K,**o})
            if r['state']!='play' or r['treo']: break
            if o.get('dungW') and js("(a)=>{const C=__td.game.camp;return C.wi+1===a.w&&C.phase===a.p&&(C.waveT||0)>=a.t}",{'w':o['dungW'],'p':o.get('dungP','wave'),'t':o.get('dungT',0)}): break
        return r
    def canh(nhan,x=None,z=None,zoom=None,khung=4):
        js("([x,z,k,n])=>{const v=__td.view;if(x!==null){v.cx=x;v.cz=z}k&&(v.zoom=k);for(let i=0;i<n;i++)__td.frame(1/60);__td.updateUI();__td.drawMini();return 1}",[x,z,zoom,khung]); shot(nhan)
    mi=TU
    while mi<=DEN:
        M=DATA[mi]; ma=M['id']; print(f'\n===== {ma} {M["title"]}')
        if M.get('pick'): pg.wait_for_timeout(500); shot(f'{ma}_chon_tuong'); js("(k)=>document.querySelector('#campCmd [data-k='+k+']').click()",CMD)
        cho_man(mi); L=thoai(f'{ma}_truoc'); [print('   ',q['p'],'|',q['t'][:230]) for q in L]
        pg.keyboard.press('Space'); pg.wait_for_timeout(3500); shot(f'{ma}_vao_tran')
        print('  bảng nhiệm vụ:',js("()=>document.querySelector('#campObj')?.innerText.replace(/\\n+/g,' / ').slice(0,300)"))
        if ma[1:]==f'{int(THUA)+1:02d}':
            cp=M['checkpoint']; w0=int(re.search(r'đợt (\d+)',cp).group(1)); r=danh(mi,dungW=w0+1,dungP='wave',dungT=6)
            truoc=js("()=>{const g=__td.game;return {wi:g.camp.wi+1,res:g.res.map(Math.round),quan:g.defs.length}}"); js("()=>{__td.setManual(false);return 1}"); pg.wait_for_timeout(700)
            js("()=>{__td.game.hitBase(__td.game.bases[0],1e12);return 1}"); pg.wait_for_timeout(1800); L=thoai(f'{ma}_thua',(0,1)); print('  THUA:'); [print('   ',q['p'],'|',q['t'][:230]) for q in L]
            js("()=>document.querySelector('#campDlg [data-a=cp]').click()"); pg.wait_for_timeout(1800); shot(f'{ma}_tu_moc')
            sau=js("()=>{const g=__td.game;return {wi:g.camp.wi+1,phase:g.camp.phase,res:g.res.map(Math.round),quan:g.defs.length,state:g.state}}"); print('  lúc thua:',truoc,'→ chơi lại từ mốc:',sau)
            js("()=>{window.__b2=null;return 1}")
        else: js("()=>{window.__b2=null;return 1}")
        nw=len(M['waves']); giua=max(3,nw//2); r=danh(mi,dungW=giua,dungT=14)
        if r['state']=='play':
            f=js("()=>{const g=__td.game,F=g.mons.filter(m=>m.hp>0&&!m.den&&g.canSee(m)),D=g.defs.filter(d=>d.hp>0&&d.type!=='tho_mo');let b=[g.bases[0].x+60,300],s=-1;for(const m of F){const n=D.filter(d=>Math.hypot(d.x-m.x,d.z-m.z)<45).length;n>s&&(s=n,b=[m.x,m.z])}return b}"); canh(f'{ma}_giua_tran_dot{giua}',f[0]-10,f[1],7)
            canh(f'{ma}_giua_tran_xa',f[0]-10,f[1],3.4)
        r=danh(mi,dungW=nw,dungT=16)
        if r['state']=='play':
            f=js("()=>{const g=__td.game,C=g.camp,b=C.mons.filter(m=>m.hp>0&&/^[bs][01]\\d$/.test(m.type)&&g.canSee(m))[0]||C.mons.filter(m=>m.hp>0&&g.canSee(m))[0];return b?[b.x,b.z,b.type]:[g.bases[0].x+60,300,'-']}"); canh(f'{ma}_dot_cuoi_{f[2]}',f[0]-14,f[1],6.4)
            r=danh(mi)
        print('  KẾT QUẢ:',r['state'],'· trận',r['t'],'giây · đợt',r['wi'],'· căn cứ',r['base'],'· phụ',r['bonus'],'·',('treo ' if r['treo'] else ''),'mất',r['st']['lostN'],'lính',r['st']['thoN'],'thợ',r['st']['tru'],'công trình · quặng',round(sum(r['st']['mined'])))
        js("()=>{__td.setManual(false);return 1}"); pg.wait_for_timeout(2500)
        L=thoai(f'{ma}_sau_{r["state"]}',(1,2,3)); [print('   ',q['p'],'|',q['t'][:330]) for q in L]
        print('  lưu:',js("()=>localStorage.getItem('tdtt_camp')")[:300])
        if r['state']!='won': print('  !! không thắng, dừng'); break
        nut=js("()=>[...document.querySelectorAll('#campDlg [data-a]')].map(b=>b.dataset.a+':'+b.innerText.trim())"); print('  nút:',nut)
        if mi==DEN:
            js("()=>document.querySelector('#campDlg [data-a=home]').click()"); pg.wait_for_timeout(1500); shot('ve_danh_sach'); break
        js("()=>document.querySelector('#campDlg [data-a=next]').click()"); mi+=1; pg.wait_for_timeout(700)
    for e in errs[:8]: print('LỖI',e)
    print('số lỗi',len(errs)); br.close()
