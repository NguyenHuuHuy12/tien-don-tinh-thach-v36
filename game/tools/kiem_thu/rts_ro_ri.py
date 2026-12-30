"""Vào ra nhiều trận, đổi bố cục, mở mọi bảng: số trình nghe sự kiện, số nút DOM và bộ nhớ không được tăng mãi."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi(); J("()=>{__td.setManual(true);window.__ve=__td.view.draw;__td.view.draw=()=>{};return 1}")
    cdp=pg.context.new_cdp_session(pg); cdp.send('Performance.enable'); cdp.send('HeapProfiler.enable')
    def do():
        cdp.send('HeapProfiler.collectGarbage'); m={q['name']:q['value'] for q in cdp.send('Performance.getMetrics')['metrics']}; return [int(m['JSEventListeners']),int(m['Nodes']),round(m['JSHeapUsedSize']/1048576)]
    L=[]
    for k in range(8):
        b.moi(); J("""()=>{const g=__td.game;const A=H.put('xa_thu',200,300,8);for(let i=1;i<10;i++)g.grpSet(i,new Set(A.slice(0,i%8+1)));for(let i=0;i<12;i++)H.mon('khuyen',330+i*3,470,1);
          const v=()=>{__td.frame(1/60);__td.updateUI();__td.drawMini()};H.st(2);v();g.issue({k:'patrol',ids:A,pts:[[220,300],[260,320]],x:220,z:300});return 1}""")
        for s in ('[data-p=quan]','[data-p=xay]','[data-p=ho]'):
            e=pg.locator('#rtTools '+s)
            if e.count(): e.first.click(); b.ui()
        pg.keyboard.press('Escape'); pg.keyboard.press('m'); pg.wait_for_timeout(120); b.ui(); pg.keyboard.press('Escape'); pg.click('#rtSet'); pg.wait_for_timeout(60); pg.keyboard.press('Escape'); pg.click('#rtGrp [data-g="3"]',button='right'); b.ui(); pg.keyboard.press('Escape')
        J("()=>{const e=document.getElementById('bocuc');for(const v of ['co_dien','rts']){e.value=v;e.onchange({target:e});__td.frame(1/60);__td.updateUI();__td.drawMini()}for(let i=0;i<9;i++)__td.updateUI();return 1}")
        L.append(do()); print('  trận',k+1,'trình nghe, nút DOM, MB:',L[-1],flush=True)
    a,z=L[2],L[-1]; ok('trình nghe sự kiện không tăng qua 5 trận sau',z[0]<=a[0]+5,[a[0],z[0]]); ok('nút DOM không tăng quá 5%',z[1]<=a[1]*1.05,[a[1],z[1]]); ok('bộ nhớ JavaScript không tăng quá 6 MB',z[2]<=a[2]+6,[a[2],z[2]])
if __name__=='__main__': C.chay('Rò rỉ khi chơi nhiều trận',bai)
