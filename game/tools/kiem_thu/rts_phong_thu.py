"""Bài một phút cho người chơi: dựng tình huống Bắc – Nam ở Phòng thử, chỉ bằng chuột và phím như hướng dẫn trong BAN_GIAO_V41.md. Gọi nội bộ chỉ để đọc kết quả và tua giờ.
Dùng: rts_phong_thu.py [mã bản đồ, mặc định V04]: chỗ bấm tính theo mặt trận, để ngẫu nhiên thì có lần rơi vào vách."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; tt=[0]
    J("()=>{localStorage.setItem('tdtt_rtsbiet','1');return 1}"); b.cho("()=>window.__sanSang",120000); J("()=>{__td.view.resize(innerWidth,innerHeight,.4);return 1}")
    J('(m)=>{__td.am.chon(m);return 1}',(sys.argv+['V04'])[1]); pg.click('#sandBtn'); b.cho("()=>!!__td.game.sandbox"); pg.wait_for_timeout(600); J(C.HJS); J("()=>{__td.setManual(true);return 1}"); b.ui()
    def bam(x,z,**k): p=J("([x,z])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z),z)}",[x,z]); pg.mouse.click(p[0],p[1],**k); tt[0]+=1; pg.wait_for_timeout(120)
    def nut(s): pg.locator(s).first.click(); tt[0]+=1; pg.wait_for_timeout(100)
    the=lambda f: pg.locator(f'#rtFr [data-f="{f}"]')
    ok('Phòng thử ở bố cục RTS: bảng triệu hồi không đè thẻ mặt trận',J("()=>{const a=document.querySelector('#sbBox').getBoundingClientRect(),b=document.querySelector('#rtFr').getBoundingClientRect();return a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1}"),J("()=>['#sbBox','#rtFr'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x|0,r.y|0,r.right|0,r.bottom|0]})")); b.anh('phong_thu_0')
    # 1. ba toán Xạ Thủ: Bắc, dự bị, Nam (bấm trái thẻ để tới nơi)
    nut('#sbBox [data-k=xa_thu]'); nut('#sbBox [data-n="5"]')
    the('0').click(); tt[0]+=1; pg.wait_for_timeout(400); b.ui(); c=J("()=>[__td.view.cx,__td.view.cz]"); n0=J("()=>__td.game.defs.length"); bam(c[0]-30,c[1]); J("()=>{H.st(1);return 1}"); n1=J("()=>__td.game.defs.length"); ok('[chuột] bấm thẻ Bắc rồi bấm đất: hiện toán quân thử',n1>n0,[n0,n1]); b.ui()
    the('2').click(); tt[0]+=1; pg.wait_for_timeout(400); b.ui(); s=J("()=>[__td.view.cx,__td.view.cz]"); bam(s[0]-60,s[1]); b.ui()
    pg.keyboard.press('Comma'); tt[0]+=1; pg.wait_for_timeout(500); b.ui(); d=J("()=>{const b=__td.game.bases[0];return [b.x+95,b.z]}"); J("(d)=>H.cam(d[0],d[1],7)",d); b.ui(); bam(d[0],d[1]); J("()=>{H.st(1);return 1}"); nut('#sbBox [data-k=xa_thu]'); b.ui()
    # chọn toán dự bị bằng bấm đúp, gán quân đoàn 2
    p=J("(d)=>{const g=__td.game,q=g.defs.filter(a=>a.type==='xa_thu').sort((a,b)=>Math.hypot(a.x-d[0],a.z-d[1])-Math.hypot(b.x-d[0],b.z-d[1]))[0];return H.scr(q.id)}",d); pg.mouse.dblclick(p[0],p[1]); tt[0]+=2; pg.wait_for_timeout(200); n=J("()=>__td.sel.size"); pg.locator("[data-as=\"2\"]").click(); tt[0]+=1; ok('[chuột] bấm đúp chọn toán dự bị, gán quân đoàn 2',n>=5,n); b.ui()
    # quái ở phía Nam: bấm thẻ Nam, tab Quái, bấm đất
    nut('#sbBox [data-t=m]'); nut('#sbBox [data-n="10"]'); nut('#sbBox [data-k=khuyen]'); the('2').click(); tt[0]+=1; pg.wait_for_timeout(400); b.ui(); bam(s[0]-15,s[1]); nut('#sbBox [data-k=khuyen]'); J("()=>{H.st(.6);return 1}")
    the('0').click(); tt[0]+=1; pg.wait_for_timeout(500); b.ui(); t=the('2').inner_text().replace('\n',' | '); b.anh('phong_thu_1_nam_bi_danh'); ok('đang xem Bắc, thẻ Nam báo quái',J("()=>__td.view.cz")<260 and 'quái' in t and 'Chưa rõ' not in t,t); cam=J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]"); k=tt[0]
    pg.keyboard.press('2'); r=the('2').bounding_box(); pg.wait_for_timeout(100); pg.mouse.click(r['x']+40,r['y']+10,button='right'); pg.wait_for_timeout(200); q=J("()=>{const o=__td.game.rts.ord.at(-1);return o?[o.k,o.ids.length,Math.round(o.x),Math.round(o.z)]:null}"); ok('[phím chuột] 2 rồi bấm phải thẻ Nam: quân dự bị đi, camera đứng yên ở Bắc',q and q[1]>=5 and q[3]>cam[1]+80 and cam==J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]"),q); b.ui(); b.anh('phong_thu_2_chi_vien')
    print(f'  số thao tác dựng cảnh {k}, chi viện 2',flush=True)
if __name__=='__main__': C.chay('Phòng thử Bắc – Nam',bai)
