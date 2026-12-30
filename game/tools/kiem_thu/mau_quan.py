"""Màu quân (Cài đặt → Màu quân): quân tách khỏi mặt đất hơn màu gốc, nhà và quái không đổi màu, đổi giữa trận được, ảnh thẻ đổi theo, mở lại vẫn nhớ, luật chơi không đổi."""
import sys, pathlib, io; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C, numpy as np
from PIL import Image
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi()
    J("()=>{__td.setManual(true);H.clear();window.QU=[...H.put('xe_tang',300,285,2),...H.put('xa_thu',325,285,5),...H.put('atlas',300,315,2)];window.QV=[H.mon('giap',352,262,1).id,H.mon('te',356,275,1).id];const v=__td.view;v.skip=true;for(let i=0;i<24;i++){H.st(1/30);i%3||v.draw(__td.game,.1)}v.skip=false;return 1}")  # vẽ khô vài nhịp cho sương quanh quân tan như lúc chơi
    chup=lambda: np.asarray(Image.open(io.BytesIO(pg.screenshot(timeout=200000))).convert('RGB'),float)
    def o(x,z,r,A):
        p=J("([x,z])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+1.5,z)}",[x,z]); X,Y=int(p[0]),int(p[1]); return A[max(0,Y-r):Y+r,max(0,X-r):X+r].reshape(-1,3)
    ve=lambda: J("()=>{document.querySelector('#toast')&&(document.querySelector('#toast').innerHTML='');for(let i=0;i<3;i++)__td.frame(1e-6);return 1}")
    ten=lambda: J("()=>{const g=__td.game;return [g.time,g.res.join(),g.defs.map(d=>[d.type,d.x,d.z,d.hp].join()).join('|')]}")
    ok('mặc định xanh thép ở cả hai chỗ chọn',J("()=>[document.querySelector('#mauquan').value,document.querySelector('#mauquan2').value]")==['xanh','xanh'])
    J("()=>H.cam(325,280,7)"); b.ui(); ve(); s0=ten(); pg.click('#rtSet'); ok('[chuột] bảng ⚙ có mục Màu quân, nằm trọn trong màn hình',pg.is_visible('#mauquan2') and J("()=>document.querySelector('#mauquan2').getBoundingClientRect().bottom<innerHeight"))
    q=J("()=>QU.map(i=>{const d=H.d(i);return [d.x,d.z]})"); m=J("()=>QV.map(i=>{const d=__td.game.mons.find(m=>m.id===i);return [d.x,d.z]})"); K={}
    for k in ('goc','xanh','sang','cam'):
        pg.select_option('#mauquan2',k); ve(); A=chup(); K[k]=[np.concatenate([o(x,z,14,A) for x,z in q[:7]]).mean(0),np.concatenate([o(x,z,10,A) for x,z in m]).mean(0),o(325,330,30,A).mean(0),np.concatenate([o(x,z,14,A) for x,z in q[:2]]).mean(0),np.concatenate([o(x,z,8,A) for x,z in q[2:7]]).mean(0),np.concatenate([o(x,z,12,A) for x,z in q[7:]]).mean(0)]
    d=lambda a,c: float(np.abs(a-c).max()); r={k:[v.round(0).tolist() for v in K[k]] for k in K}
    ok('xanh thép: Tổ Hợp SM ngả xanh rõ so với màu gốc',(K['xanh'][5][2]-K['xanh'][5][0])-(K['goc'][5][2]-K['goc'][5][0])>15,r['xanh'][5]+r['goc'][5]); ok('xanh thép: xe (mô hình V49) giữ đúng màu của mô hình',d(K['xanh'][3],K['goc'][3])<2 and d(K['cam'][3],K['goc'][3])>8,[r[k][3] for k in ('goc','xanh','cam')]); ok('xanh thép: lính (mô hình V48) giữ đúng màu của mô hình',d(K['xanh'][4],K['goc'][4])<2 and d(K['cam'][4],K['goc'][4])>8,[r[k][4] for k in ('goc','xanh','cam')]); ok('trắng thép: quân sáng hơn màu gốc',K['sang'][0].mean()-K['goc'][0].mean()>15,r['sang'][0]); ok('cam: quân ngả cam rõ',(K['cam'][0][0]-K['cam'][0][2])-(K['goc'][0][0]-K['goc'][0][2])>20,r['cam'][0])
    ok('quái và mặt đất không đổi màu',max(d(K[k][i],K['goc'][i]) for k in K for i in (1,2))<6,[round(max(d(K[k][i],K['goc'][i]) for k in K),1) for i in (1,2)])
    ok('đổi màu không đụng trận đấu',ten()==s0)
    anh="()=>{const c=[...document.querySelectorAll('img')].filter(i=>i.src.startsWith('data:'));return Object.fromEntries(c.map((i,n)=>[(i.closest('button')?.id||'')+n,i.src.length+i.src.slice(400,480)]))}"
    pg.wait_for_timeout(2500); pg.select_option('#mauquan2','cam'); pg.wait_for_timeout(4000); a=J(anh); pg.select_option('#mauquan2','goc'); pg.wait_for_timeout(4000); c=J(anh); n=sum(a[k]!=c.get(k) for k in a if k.startswith('d_')); ok('ảnh thẻ quân đổi theo màu',n>=10,[n,len(a)])
    ok('lưu lựa chọn',J("()=>localStorage.tdtt_mauquan")=='goc'); pg.reload(wait_until='commit'); pg.wait_for_function('window.__td!==undefined&&window.__sanSang===true'); ok('mở lại game vẫn nhớ',J("()=>[document.querySelector('#mauquan').value,document.querySelector('#mauquan2').value]")==['goc','goc'])
if __name__=='__main__': C.chay('màu quân',bai,(1533,709))
