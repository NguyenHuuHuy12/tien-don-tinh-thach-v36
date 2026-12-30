"""Độ khó trận chung: 1, 2 hoặc 3 người chơi giả cùng luật đánh cùng bản đồ, không qua mạng, không vẽ; in số đợt trụ được.
Dùng: python3 tools/kiem_thu/chung_do_kho.py <số người> <bản đồ,…> <hạt,…> [tới đợt] [hệ số sức quái thử thay cho DD_CFG.quai]
LINH=1 (biến môi trường): bot chỉ mua bốn loại lính đầu bảng."""
import sys, os, pathlib, time; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
n=int(sys.argv[1]); BD=sys.argv[2].split(','); HAT=[int(x) for x in sys.argv[3].split(',')]; W=int(sys.argv[4]) if len(sys.argv)>4 else 12; QUAI=float(sys.argv[5]) if len(sys.argv)>5 else 0
JS="""async([n,bd,hat,W])=>{const C=__td.chung;if(!window.__ld?.[bd]){await __td.am.tai(bd);await __td.world(bd);(window.__ld||={})[bd]=1}
 const F={s:20,map:bd,seed:hat,spW:10,opt:{sight:true,weather:'normal',stock:'vua',diff:1,clearOnBoss:!0}};
 let g; if(n>1)g=C.tao(F,Array.from({length:n},(_,i)=>({ten:'b'+i,cmd:i%2?'infantry':'artillery'})));else g=__td.moc.tao({...F,opt:{...F.opt,cmd:'artillery'}});
 window.__G=g; window.__B=Array.from({length:n},(_,i)=>__BTT(g,0,n>1?i:-1)); window.__n=n; window.__W=W; return Object.keys(__B[0])}"""
B=Bai('dokho'); url=may_chu()
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); pg=trang(cx,url,B,'t',(320,200)); cho_mo(pg); pg.add_script_tag(path=str(GOC/'tools/kiem_thu/bot_thu_thach.js'))
    os.environ.get('LINH') and pg.evaluate('()=>{window.__BON_LINH=true;return 1}')
    QUAI and pg.evaluate('([n,q])=>{__td.chung.DD.quai[n]=q;return 1}',[n,QUAI])
    for bd in BD:
        for h in HAT:
            t=time.time(); k=pg.evaluate(JS,[n,bd,h,W])
            while True:
                r=pg.evaluate("""()=>{const g=__G,C=__td.chung;const t=performance.now();while(performance.now()-t<3000&&g.state==='play'&&g.wave<=__W){g.step(1/30);for(const e of g.events)e.k==='wave'&&__B.forEach(b=>b.S.aim={t:g.time,m:e.aim||[]});g.events.length=0;const i=window.__i=(window.__i||0)+1;i%60===0&&__B.forEach((b,j)=>__n>1?C.la(j,()=>b.act()):b.act())}return {st:g.state,w:g.wave,t:Math.round(g.time),q:g.defs.length,k:g.kills,l:Object.entries(g.defs.reduce((a,d)=>(a[d.type]=(a[d.type]||0)+1,a),{})).map(e=>e.join(' ')).join(', ')}}""")
                if r['st']!='play' or r['w']>W: break
            print(n,bd,h,r,round(time.time()-t),flush=True)
    print(B.loi[:3]); br.close()
