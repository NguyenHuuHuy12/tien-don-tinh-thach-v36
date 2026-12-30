"""Tình huống nghiệm thu chính: camera ở Bắc, quái đe dọa mỏ phía Nam. Mọi lệnh bằng chuột và phím thật; chỉ phần dựng cảnh gọi nội bộ."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi()
    N=J(r"""()=>{const g=__td.game;__td.setManual(true);
      const A=[...H.put('xa_thu',300,140,6),...H.put('xe_tang',320,115,2)],B=[...H.put('xa_thu',150,360,6),...H.put('ong_phong',150,380,3),...H.put('phao_thu',170,360,2)];
      g.grpSet(1,new Set(A));g.grpSet(2,new Set(B));g.issue({k:'hold',ids:A});
      const m=g.mines.find(m=>m.id==='M2');m.held=true;m.cap=1;m.set=1;m.on=true;const G=[...H.put('xa_thu',292,455,2),...H.put('phao_thu',300,460,1)];
      H.st(.5);const Q=[];for(let i=0;i<20;i++)Q.push(H.mon(i%3?'khuyen':'bo',322+(i%5)*6,455+((i/5)|0)*8).id);const L=H.mon('s04',334,480,1);H.st(.4);H.cam(330,130,9);return {A,B,Q,L:L.id}}""")
    b.ui(); the=pg.locator('#rtFr [data-f="2"]'); chu=the.inner_text().replace('\n',' | '); b.anh('bac_nam_1_canh_bao')
    ok('đang xem Bắc, thẻ Nam nói rõ mức nguy hiểm và nguyên nhân',the.get_attribute('class').split()[-1] in ('l3','l4') and 'quái' in chu and ('khe K3' in chu or 'M2' in chu),chu)
    ok('có cảnh báo bấm được ở cạnh phải',pg.locator('#rtAl button').count()>0,pg.locator('#rtAl').inner_text().replace('\n',' | ')[:120])
    cam=J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]")
    # hai thao tác: phím 2, chuột phải vào thẻ Nam
    pg.keyboard.press('2'); pg.wait_for_timeout(120); r=the.bounding_box(); pg.mouse.click(r['x']+40,r['y']+12,button='right'); pg.wait_for_timeout(250)
    q=J("(B)=>{const q=__td.game.rts.ord.find(o=>o.ids.includes(B[0]));return q?{k:q.k,n:q.ids.length,x:q.x|0,z:q.z|0,src:q.src}:null}",N['B'])
    ok('[chuột phím] 2 rồi phải vào thẻ Nam: 11 quân dự bị nhận lệnh, đích ở phía Nam',q and q['n']==11 and q['z']>400,q)
    ok('camera đứng yên ở Bắc',cam==J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]"))
    ok('có lời xác nhận ghi hướng và số quân','Nam' in pg.locator('#toast').inner_text() and '11' in pg.locator('#toast').inner_text(),pg.locator('#toast').inner_text().replace('\n',' | ')); b.ui(); b.anh('bac_nam_2_chi_vien')
    ok('quân Bắc vẫn giữ nguyên lệnh Giữ vị trí',J("(A)=>A.every(i=>!H.d(i)||H.k(i)==='hold')",N['A']))
    # cũng bằng bản đồ nhỏ
    m=pg.locator('#mm').bounding_box(); pg.mouse.click(m['x']+m['width']*268/1800,m['y']+m['height']*470/600,button='right'); pg.wait_for_timeout(200)
    q=J("(B)=>{const q=__td.game.rts.ord.find(o=>o.ids.includes(B[0]));return [q.k,Math.round(q.x),Math.round(q.z),q.src]}",N['B'])
    ok('[chuột phím] phải vào bản đồ nhỏ: đích đúng chỗ bấm (sai dưới 8 ô), camera đứng yên',abs(q[1]-268)<8 and abs(q[2]-470)<8 and cam==J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]"),q)
    J("()=>{H.st(30);return 1}"); d=J("(B)=>H.far(B,268,470)",N['B']); ok('30 giây sau quân dự bị đã tới phía Nam',d<60,f'người xa nhất cách đích {d:.0f} ô')
    # trái vào thẻ Nam: camera tới điểm nóng
    J("(L)=>{const g=__td.game,m=g.mons.find(m=>m.id===L);if(!m)return 0;m.x=318;m.z=474;m.hp=m.max=60000;H.st(.5);return 1}",N['L']); b.ui()
    r=the.bounding_box(); pg.mouse.click(r['x']+40,r['y']+12); pg.wait_for_timeout(500); c=J("()=>[__td.view.cx|0,__td.view.cz|0]"); ok('[chuột phím] trái vào thẻ Nam: camera tới nơi giao tranh',c[1]>400,c)
    ok('lựa chọn vẫn là quân đoàn 2',J("(B)=>B.filter(i=>H.d(i)).every(i=>__td.sel.has(i))",N['B']))
    pg.click('#rtCtx [data-f="tan"]'); pg.wait_for_timeout(150); ok('[chuột phím] bấm đội hình phân tán',J("(B)=>B.filter(i=>H.d(i)).every(i=>__td.game.rts.fm[i]==='tan')",N['B']))
    J("()=>H.cam(330,470,9)"); b.ui(); s=J("(L)=>{const g=__td.game;const m=g.mons.find(m=>m.id===L),v=__td.view,p=v.toScreen(m.x,v.heightAt(m.x,m.z)+(m.alt||0)+5,m.z);for(const q of g.mons)if(q!==m&&!q.den&&Math.hypot(q.x-m.x,q.z-m.z)<14)q.x-=30;return p}",N['L']); pg.mouse.click(s[0],s[1],button='right'); pg.wait_for_timeout(200)
    q=J("(B)=>{const q=__td.game.rts.ord.find(o=>o.ids.includes(B.find(i=>H.d(i))));return q?[q.k,q.tgt&&q.tgt.id]:null}",N['B']); ok('[chuột phím] phải vào chỉ huy bầy đàn: cả nhóm dồn hỏa lực',q and q[0]=='focus' and q[1]==N['L'],[q,s,J("(L)=>{const m=__td.game.mons.find(m=>m.id===L);return m?[m.x|0,m.z|0,m.hp|0,m.seen]:0}",N['L']),pg.locator('#toast').inner_text().split('\n')[-1]]); b.ui(); b.anh('bac_nam_3_don_hoa_luc')
    J("()=>{H.st(4);return 1}"); pg.keyboard.press('Backslash'); pg.wait_for_timeout(200)
    q=J("(B)=>{const L=B.filter(i=>H.d(i));const q=__td.game.rts.ord.find(o=>o.ids.includes(L[0]));return q?[q.k,Math.round(q.x),Math.round(q.z)]:null}",N['B']); ok('[chuột phím] phím rút lui: có điểm an toàn',q and q[0]=='retreat',q)
    J("()=>{H.st(14);return 1}"); d=J("(a)=>{const L=a[0].filter(i=>H.d(i)),g=__td.game,m=g.mons.find(m=>m.id===a[1]);return m?Math.min(...L.map(i=>Math.hypot(H.d(i).x-m.x,H.d(i).z-m.z))):999}",[N['B'],N['L']]); ok('rút xong thì không quay lại đánh',J("(B)=>B.filter(i=>H.d(i)).every(i=>!H.d(i).target)",N['B']) or d>60,f'cách chỉ huy {d:.0f} ô')
    ok('quân Bắc vẫn giữ vị trí sau toàn bộ tình huống',J("(A)=>A.filter(i=>H.d(i)).every(i=>H.k(i)==='hold')",N['A']))
    # mở bảng xây, đặt, đặt lại
    J("()=>{H.cam(150,250,9);return 1}"); b.ui(); pg.keyboard.press('Escape'); pg.click('#rtTools [data-p="xay"]'); pg.wait_for_timeout(150); ok('[chuột phím] mở bảng Công trình: không lẫn thẻ quân',pg.locator('#bar.open button.unit:visible').count()>4 and pg.locator('#d_xa_thu').is_hidden())
    P=J(r"""()=>{const g=__td.game,o=[];for(let x=205;x<290&&o.length<3;x+=16)for(let z=200;z<300&&o.length<3;z+=16)if(!g.spot('tru',x,z)&&o.every(p=>Math.hypot(p[0]-x,p[1]-z)>22))o.push([x,z]);H.cam(o[0][0],o[0][1],9);return o.map(p=>{const v=__td.view;return v.toScreen(p[0],v.heightAt(p[0],p[1]),p[1])})}"""); b.ui()
    n0=J("()=>[__td.game.works.length+__td.game.pods.length,...__td.game.res.map(Math.round)]"); pg.click('#w_tru'); pg.mouse.click(*P[0]); pg.wait_for_timeout(250); n1=J("()=>[__td.game.works.length+__td.game.pods.length,...__td.game.res.map(Math.round)]")
    ok('[chuột phím] xây một Trụ: thêm đúng một công trình, bảng tự thu',n1[0]==n0[0]+1 and pg.locator('#bar.open').count()==0,[n0,n1])
    pg.click('#rtAgain'); pg.wait_for_timeout(120); pg.mouse.click(*P[1]); pg.wait_for_timeout(250); n2=J("()=>[__td.game.works.length+__td.game.pods.length,...__td.game.res.map(Math.round)]"); ok('[chuột phím] Đặt lại: xây tiếp cùng loại, không mở danh sách, trừ phí đúng một lần',n2[0]==n1[0]+1 and n1[1]-n2[1]==n0[1]-n1[1],[n1,n2])
    pg.keyboard.press('1'); pg.wait_for_timeout(120); ok('[chuột phím] phím 1: quay về điều quân ngay',J("(A)=>__td.sel.size===A.filter(i=>H.d(i)).length&&A.filter(i=>H.d(i)).every(i=>__td.sel.has(i))",N['A']))
if __name__=='__main__': C.chay('Bắc – Nam',bai)
