"""Soát đường đi thật của từng nhóm quái Chương 2: thả một con ở nơi vào, cho đi tới đích, ghi các mốc nó đi ngang. Đối chiếu với lời mô tả trong campaign-2-data.js.
Dùng: python3 -I tuyen_quai.py        (đặt MANS=6,7 để chọn màn, 6 là M07)"""
import os, json
from playwright.sync_api import sync_playwright
import pathlib
HIEN=pathlib.Path(__file__).resolve().parent; GOC=HIEN.parents[1]
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=br.new_page(viewport={'width':800,'height':450})
    pg.goto('file://'+os.environ.get('BAN',str(GOC))+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined',timeout=600000); pg.mouse.click(400,200); pg.wait_for_timeout(500)
    def js(s,a=None): return pg.evaluate(s,a)
    # với mỗi nhóm quái của Chương 2: thả một con, cho đi tới đích, ghi các mốc nó đi ngang (trong 34 ô) theo thứ tự
    R=r"""([mi,only])=>{const g=__td.game,C=g.camp,T=__td.tune,M=T.CAMP_DATA[mi],S=T.CAMP_S[M.id],Nt=__td.bang.Nt,out=[];
     for(const d of g.defs)d.hp=0;for(const w of g.works)if(!w.dep)w.hp=0;for(const m of g.mons)if(!m.den)m.hp=0;g.step(1/30);g.events.length=0;
     const H=C.__h||null;
     S.waves.forEach((X,wi)=>{if(only&&wi+1!==only)return;let L=X.grp;if(typeof L==='function')L=null;if(!L&&X.gates)L=X.gates.map(q=>[{ 'Khuyển Thạch':1 },q[1],q[2]||null]);if(!L)return out.push([wi+1,'(chọn lúc đánh)']);
      for(const [ro,from,to,,via] of L){if(typeof from!=='string'||from==='den'){out.push([wi+1,Object.keys(ro).join('+'),from==='den'?'ổ':'?','→',typeof to==='function'?'(chọn)':to||'căn cứ']);continue}
       const ten=Object.keys(ro),bay=ten.map(n=>T.CAMP_MON?T.CAMP_MON[n]:null);
       const done=new Set();for(const n of ten){const ty=window.__CM[n];if(!ty||Nt[ty].fly||done.has(Nt[ty].r>8?'lon':'nho'))continue;done.add(Nt[ty].r>8?'lon':'nho');
        C.wi=wi;C.mons.length=0;for(const m of g.mons)if(!m.den)m.hp=0;
        const t2=typeof to==='function'?null:to;g.camp2Spawn({type:ty,from,to:t2,via,i:0,t:0});const m=C.mons[C.mons.length-1];if(!m){out.push([wi+1,n,from,'không ra được']);continue}
        m.hp=m.max=1e9;m.dmg=0;m.speed*=3;const qua=[],bb=[m.x,m.z];let t0=g.time,ket='';const cuoi=m.cg;
        for(let i=0;i<30*150;i++){for(const b of g.bases)b.hp=b.max;for(const w of g.works)w.hp=w.max;C.phase='x';g.step(1/30);g.events.length=0;
         for(const [k,p] of Object.entries(M.marks))if(!qua.includes(k)&&k!==from&&Math.hypot(p.x-m.x,p.z-m.z)<34)qua.push(k);
         if(Math.hypot(g.bases[0].x-m.x,g.bases[0].z-m.z)<70){ket='căn cứ';break}
         if(!m.cg&&t2&&!(m.cgQ&&m.cgQ.length)){ket='xong '+t2;break}
         if(t2&&!via&&Math.hypot(M.marks[t2].x-m.x,M.marks[t2].z-m.z)<30){ket=t2;break}}
        out.push([wi+1,n+(Nt[ty].r>8?' (lớn)':''),from,'→',t2||(typeof to==='function'?'(chọn; thử căn cứ)':'căn cứ'),'qua',qua.join(' '),'· dừng:',ket||('CHƯA TỚI, đang ở '+Math.round(m.x-M.ox)+','+Math.round(m.z)),Math.round(g.time-t0)+'s'+(m.pathLen?'':'')]);m.hp=0}}});
     return out}"""
    def vao(mi):
        js("()=>{localStorage.setItem('tdtt_camp',JSON.stringify({all:1}));document.querySelector('#goCamp').click();return 1}"); pg.wait_for_timeout(200)
        js("()=>{document.querySelector('#campTabs [data-ch=\"2\"]').click();return 1}"); pg.wait_for_timeout(150)
        js("(i)=>{document.querySelector('#campGrid [data-i=\"'+i+'\"]').click();return 1}",mi); pg.wait_for_timeout(300)
        if mi==11: js("()=>{document.querySelector('#campCmd [data-k=infantry]').click();return 1}")
        pg.wait_for_function("(id)=>{const g=__td.game;return g.camp&&g.camp.id===id}",arg='M%02d'%(mi+1),timeout=240000); pg.wait_for_timeout(500)
        js("()=>{__td.setManual(true);return 1}")
        for _ in range(4):
            if js("()=>__td.game.camp.phase")!='intro': break
            js("()=>{const b=document.querySelector('#campDlg .skip');b&&!b.hidden?b.click():document.querySelector('#campDlg .next.main,#campDlg .cs-card .next')?.click();return 1}"); pg.wait_for_timeout(500)
    js("()=>{window.__CM=__td.tune.CAMP_MON;return 1}")
    for mi in [int(x) for x in os.environ.get('MANS','6,7,8,9,10,11').split(',')]:
        vao(mi); print('=====','M%02d'%(mi+1))
        for q in js(R,[mi,int(os.environ.get('DOT','0'))]): print('  đợt',' '.join(str(z) for z in q))
        js("()=>{document.querySelector('#quit')?.onclick?.();return 1}"); pg.wait_for_timeout(400)

    br.close()
