"""Bố cục RTS ở nhiều cỡ cửa sổ: không nút nào tràn mép, các khối không đè nhau, vùng trong suốt không chặn chuột. Có cả màn chiến dịch."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
KHOI=r"""()=>{const S='#top .tp,#bases,#rtFr>*,#rtAl>*,#mini,#rtSel,#rtGrp,#rtHello,#rtCtx,#rtTools,#campObj,#bar.open,#boss,#rtPlan,#rtTpl',W=innerWidth,H=innerHeight,L=[];
 for(const e of document.querySelectorAll(S)){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(r.width<2||r.height<2||s.visibility==='hidden'||s.display==='none')continue;L.push([e.id||e.closest('[id]').id+':'+(e.textContent||'').trim().slice(0,12),r.left,r.top,r.right,r.bottom])}
 const tran=[];for(const e of document.querySelectorAll('#hud button')){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||getComputedStyle(e).visibility==='hidden'||e.closest('#bar')&&!e.closest('#bar.open')||e.closest('#bar,#rtGrp')&&e.closest('#bar,#rtGrp').scrollWidth>e.closest('#bar,#rtGrp').clientWidth+1)continue;const p=e.parentElement.closest('.panel,.tp,#rtFr,#campObj');const q=p?p.getBoundingClientRect():null;if(r.right>W+.5||r.left<-.5||r.bottom>H+.5||r.top<-.5||(q&&!e.classList.contains('as')&&(r.right>q.right+1||r.left<q.left-1)))tran.push([e.id||e.textContent.trim().slice(0,14),r.left|0,r.right|0])}
 const de=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];const x=Math.min(a[3],b[3])-Math.max(a[1],b[1]),y=Math.min(a[4],b[4])-Math.max(a[2],b[2]);if(x>3&&y>3)de.push([a[0],b[0],x|0,y|0])}
 let chan=0,thu=0;for(let y=8;y<H;y+=24)for(let x=8;x<W;x+=24){if(L.some(b=>x>=b[1]-6&&x<=b[3]+6&&y>=b[2]-20&&y<=b[4]+6))continue;thu++;const e=document.elementFromPoint(x,y);e&&!/^(gl|ov)$/.test(e.id)&&chan++}
 return {tran,de,chan,thu,n:L.length}}"""
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; co0=pg.viewport_size
    def xet(ten):
        for (W,H) in ((1280,720),(1366,768),(1920,1080),(1100,700)):
            pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(120); hong=[]
            for tt in ('trống','chọn quân','mở bảng'):
                J("(t)=>{__td.setMode(null);__td.sel.clear();const b=document.querySelector('#bar');b.classList.contains('open')&&document.querySelector('#bar .rt-h .x').click();if(t!=='trống')for(const d of __td.game.defs)d.type!=='tho_mo'&&__td.sel.add(d.id);if(t==='mở bảng')document.querySelector('#rtTools [data-p=quan]').click();document.getElementById('toast').textContent='';__td.frame(1/60);__td.updateUI();return 1}",tt)
                r=J(KHOI); (r['tran'] or r['de'] or r['chan']) and hong.append((tt,r['tran'][:3],r['de'][:3],r['chan']))
            ok(f'{ten} {W}×{H}: không nút nào tràn, không khối nào đè nhau, chuột xuyên qua mọi vùng trống',not hong,hong or f"{r['thu']} điểm thử")
        pg.set_viewport_size(co0); pg.wait_for_timeout(100)
    b.moi(); J("()=>{__td.setManual(true);const I=[...H.put('xa_thu',150,250,6),...H.put('phao',170,250,2),...H.put('xe_tang',180,260,2),...H.put('cong_binh',160,270,1),...H.put('typhon',160,270,1)];__td.game.grpSet(1,new Set(I));return 1}"); xet('Thử thách')
    J("()=>{const e=document.createElement('b');localStorage.setItem('tdtt_camp',JSON.stringify({all:1}));document.getElementById('quit').click();document.querySelector('#goCamp').click();document.querySelector('#campTabs [data-ch=\"1\"]').click();document.querySelector('#campGrid [data-i=\"4\"]').click();return 1}"); J("()=>{__td.setManual(false);return 1}"); b.cho("()=>__td.game.camp&&__td.game.camp.mi===4",60000); pg.wait_for_timeout(900)
    for _ in range(5):
        if J("()=>__td.game.camp.phase")!='intro': break
        J("()=>{const b=document.querySelector('#campDlg .skip');b&&!b.hidden?b.click():document.querySelector('#campDlg .next.main,#campDlg .cs-card .next')?.click();return 1}"); pg.wait_for_timeout(700)
    J("()=>{__td.setManual(true);const g=__td.game,b=g.bases[0];for(const [t,n] of [['xa_thu',5],['phao',2],['xe_tang',2]])H.put(t,b.x+60,b.z,n);__td.frame(1/60);return 1}"); ok('vào được màn chiến dịch ở bố cục RTS',J("()=>__td.game.camp.phase")!='intro' and pg.locator('#campObj').is_visible(),J("()=>__td.game.camp.id")); xet('Chiến dịch')
    J("()=>{document.getElementById('quit').click();document.querySelector('#start [data-back]').click();return 1}")
if __name__=='__main__': C.chay('Cỡ màn hình RTS',bai)
