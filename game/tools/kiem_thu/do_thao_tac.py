"""Đếm số thao tác để gửi 11 quân dự bị (đang đứng gần căn cứ) sang phía Nam khi đang xem phía Bắc, rồi quay lại xem Bắc.
Bấm chuột và phím thật trên cùng một cảnh. Dùng: BAN=<thư mục game> python3 -I do_thao_tac.py <co_dien|rts>"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
kieu=sys.argv[1] if len(sys.argv)>1 else 'co_dien'
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; J("(k)=>{(localStorage.setItem('tdtt_bocuc',k),localStorage.setItem('tdtt_bocuc_v','1'));localStorage.setItem('tdtt_rtsbiet','1');return 1}",kieu)
    if pg.locator('#bocuc').count(): J("(k)=>{const e=document.getElementById('bocuc');e.value=k;e.onchange({target:e});return 1}",kieu)
    b.cho("()=>window.__sanSang",120000); J("()=>{__td.view.resize(innerWidth,innerHeight,.4);return 1}"); b.moi()
    B=J("()=>{const g=__td.game;__td.setManual(true);const A=H.put('xa_thu',300,140,6),B=[...H.put('xa_thu',150,360,6),...H.put('ong_phong',150,380,3),...H.put('xe_tang',170,360,2)];H.st(.4);H.cam(330,130,9);window.__A=A;return B}"); b.ui()
    n=[]; bac=J("()=>[__td.view.cx,__td.view.cz]"); xem=lambda: J("()=>[Math.round(__td.view.cx),Math.round(__td.view.cz)]")
    # căn chỗ bấm trên bản đồ nhỏ theo đúng phép đổi tọa độ của từng bố cục
    def mm(x,z): r=pg.locator('#mm').bounding_box(); return r['x']+r['width']*x/1800, r['y']+r['height']*z/600
    if kieu=='rts':
        J("(B)=>{__td.game.grpSet(2,new Set(B));return 1}",B)
        pg.keyboard.press('2'); n.append('phím 2'); pg.wait_for_timeout(120)
        r=pg.locator('#rtFr [data-f="2"]').bounding_box(); pg.mouse.click(r['x']+40,r['y']+10,button='right'); n.append('phải vào thẻ Nam'); roi=0
    else:
        x,y=mm(160,370); pg.mouse.click(x,y); n.append('trái bản đồ nhỏ tới quân dự bị'); pg.wait_for_timeout(500); b.ui()
        P=J("(B)=>B.map(i=>H.scr(i))",B); x0,y0=min(p[0] for p in P)-14,min(p[1] for p in P)-18; x1,y1=max(p[0] for p in P)+14,max(p[1] for p in P)+14
        pg.mouse.move(x0,y0); pg.mouse.down(); pg.mouse.move((x0+x1)/2,(y0+y1)/2,steps=4); pg.mouse.move(x1,y1,steps=4); pg.mouse.up(); n.append('kéo khung chọn'); pg.wait_for_timeout(200)
        x,y=mm(262,470); pg.mouse.click(x,y); n.append('trái bản đồ nhỏ tới phía Nam'); pg.wait_for_timeout(500); b.ui()
        p=J("()=>{const v=__td.view;return v.toScreen(262,v.heightAt(262,470),470)}"); pg.mouse.click(p[0],p[1]); n.append('trái vào nơi đến'); pg.wait_for_timeout(200)
        x,y=mm(*bac); pg.mouse.click(x,y); n.append('trái bản đồ nhỏ về lại Bắc'); pg.wait_for_timeout(500); roi=2
    J("()=>{H.st(1);return 1}"); d=J("(B)=>B.map(i=>H.d(i)).filter(d=>d&&d.state==='move'&&(d.goal||d.slot||[0,0])).length",B); ok(f'{kieu}: quân dự bị đã lên đường',d>=9,f'{d}/{len(B)} người đang đi')
    print(f'  {kieu}: {len(n)} thao tác ({", ".join(n)}) · camera rời Bắc {roi} lần · camera cuối {xem()}',flush=True)
if __name__=='__main__': C.chay('Đếm thao tác '+kieu,bai)
