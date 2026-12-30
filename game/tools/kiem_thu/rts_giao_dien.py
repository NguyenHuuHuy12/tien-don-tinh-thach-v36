"""Chuột, phím, quân đoàn, bảng và công tắc bố cục của chế độ RTS. Thao tác bằng chuột và phím thật; dựng cảnh bằng hàm nội bộ."""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok; b.moi()
    N=J(r"""()=>{const g=__td.game;__td.setManual(true);H.clear();g.timeToWave=9999;const X=H.put('xa_thu',238,282,5),T=H.put('xe_tang',268,306,2),P=H.put('phao',222,300,1),W=H.put('tho_mo',262,290,2);H.st(.2);H.cam(254,292,7.5);return {X,T,P,W}}"""); b.ui()
    sel=lambda: sorted(J("()=>[...__td.sel]")); n_ord=lambda: J("()=>__td.game.rts?__td.game.rts.ord.length:0"); seq=lambda: J("()=>__td.game.rts?__td.game.rts.seq:0")
    at=lambda i: J("(i)=>H.scr(i)",i)
    # chọn
    p=at(N['X'][0]); pg.mouse.click(*p); ok('[chuột] trái chọn một lính: cả tổ được chọn',sel()==sorted(N['X']),sel())
    p=at(N['X'][1]); pg.keyboard.down('Shift'); q=at(N['T'][0]); pg.mouse.click(*q); ok('[chuột] Shift thêm xe tăng',sel()==sorted(N['X']+N['T'][:1]),sel()); pg.mouse.click(*p); ok('[chuột] Shift bấm lại lên một lính: bỏ cả tổ',sel()==N['T'][:1],sel()); pg.keyboard.up('Shift')
    s0=seq(); D=J("()=>{for(let y=200;y<600;y+=20)for(let x=300;x<1000;x+=20){const [a,c]=__td.view.toGround(x,y),g=__td.game;if(document.elementFromPoint(x,y)?.id==='ov'&&g.map.ok(a,c,2)&&[...g.defs,...g.works,...g.stored].every(d=>Math.hypot(d.x-a,d.z-c)>22)&&Math.hypot(a-54,c-300)>70)return [x,y,a,c]}}")
    pg.mouse.click(D[0],D[1]); ok('[chuột] trái đất trống: bỏ chọn, không ra lệnh',sel()==[] and seq()==s0)
    p=at(N['X'][2]); pg.mouse.dblclick(*p); ok('[chuột] nhấp đúp: mọi quân cùng loại trên màn hình',sel()==sorted(N['X']),sel())
    A=J("(L)=>{const P=L.map(i=>H.scr(i));return [Math.min(...P.map(p=>p[0]))-26,Math.min(...P.map(p=>p[1]))-26,Math.max(...P.map(p=>p[0]))+26,Math.max(...P.map(p=>p[1]))+26]}",N['X']+N['T'])
    pg.keyboard.press('Escape'); pg.mouse.move(A[0],A[1]); pg.mouse.down(); pg.mouse.move((A[0]+A[2])/2,(A[1]+A[3])/2); pg.mouse.move(A[2],A[3]); b.ui(); pg.mouse.up(); S=sel(); ok('[chuột] kéo khung: có lính và xe, không lẫn thợ mỏ',set(N['X']+N['T'])<=set(S) and not set(S)&set(N['W']),S)
    # kéo phải trượt camera, không ra lệnh
    s0=seq(); c0=J("()=>[__td.view.cx,__td.view.cz]"); pg.mouse.move(700,300); pg.mouse.down(button='right'); pg.mouse.move(640,330,steps=4); pg.mouse.up(button='right'); c1=J("()=>[__td.view.cx,__td.view.cz]"); ok('[chuột] kéo phải: trượt camera, giữ lựa chọn, không ra lệnh',c0!=c1 and seq()==s0 and sel()==S)
    pg.mouse.move(700,300); pg.mouse.down(button='middle'); pg.mouse.move(740,280,steps=4); pg.mouse.up(button='middle'); ok('[chuột] giữ nút giữa: trượt camera',J("()=>[__td.view.cx,__td.view.cz]")!=c1 and sel()==S); J("()=>H.cam(254,292,7.5)"); b.ui()
    # nhóm
    pg.keyboard.press('Escape'); pg.mouse.dblclick(*at(N['X'][2])); pg.keyboard.press('Control+1'); J("(L)=>{__td.sel.clear();for(const i of L)__td.sel.add(i);__td.updateUI();return 1}",N['T']+N['X'][:2]); pg.click('#rtGrp [data-as="2"]')
    ok('[phím] Ctrl+1 gán, [chuột] nút Gán ô 2; hai nhóm giao nhau, chọn hai lính thì cả tổ vào nhóm',J("()=>[__td.game.rts.grp[1].length,__td.game.rts.grp[2].length]")==[5,7],J("()=>[__td.game.rts.grp[1],__td.game.rts.grp[2]]"))
    r0=J("()=>[...__td.game.res]"); d0=J("()=>__td.game.defs.length+__td.game.pods.length"); pg.keyboard.press('Escape'); pg.keyboard.press('1'); ok('[phím] 1 gọi nhóm 1',sel()==sorted(N['X'])); pg.keyboard.press('Shift+2'); ok('[phím] Shift+2 thêm nhóm 2',sel()==sorted(N['X']+N['T'])); pg.keyboard.press('9'); ok('[phím] nhóm trống: không mất lựa chọn, có nhắc',sel()==sorted(N['X']+N['T']) and 'trống' in pg.locator('#toast').inner_text())
    for k in '123456789': pg.keyboard.press(k)
    ok('[phím] bấm hết 1–9: không mua quân, không xây, không trừ tiền',r0==J("()=>[...__td.game.res]") and d0==J("()=>__td.game.defs.length+__td.game.pods.length") and J("()=>__td.mode||''") in ('',None))
    pg.keyboard.press('1'); pg.mouse.click(D[0],D[1],button='right'); ok('[chuột] lệnh cho nhóm giao nhau: mỗi ID một lệnh',J("()=>{const L=__td.game.rts.ord.flatMap(q=>q.ids);return L.length===new Set(L).size}"))
    J("()=>H.cam(600,300)"); pg.wait_for_timeout(700); pg.keyboard.press('1'); pg.keyboard.press('1'); pg.wait_for_timeout(450); c=J("()=>__td.view.cx"); ok('[phím] 1 hai lần nhanh: camera tới nhóm',abs(c-250)<60,round(c)); J("()=>H.cam(254,292,7.5)"); b.ui()
    pg.keyboard.press('Control+a'); S=sel(); ok('[phím] Ctrl+A: chỉ quân chiến đấu',not set(S)&set(N['W']) and set(N['X']+N['T']+N['P'])<=set(S),len(S))
    # nối hàng, tuần tra, thủ vùng, nút lệnh
    pg.keyboard.press('1'); pg.mouse.click(D[0],D[1],button='right'); pg.keyboard.down('Shift'); pg.mouse.click(D[0]+60,D[1],button='right'); pg.mouse.click(D[0]+60,D[1]+40,button='right'); pg.keyboard.up('Shift')
    ok('[chuột] Shift + phải: nối hai mốc',J("(i)=>{const q=__td.game.rts.ord.find(o=>o.ids.includes(i));return q.next.length}",N['X'][0])==2); b.ui(); b.anh('giao_dien_noi_hang')
    pg.mouse.click(D[0],D[1]+30,button='right'); ok('[chuột] lệnh thường: thay hàng cũ',J("(i)=>{const q=__td.game.rts.ord.find(o=>o.ids.includes(i));return q.next.length}",N['X'][0])==0)
    pg.click('#rtCtx [data-o="patrol"]'); s0=seq(); pg.mouse.click(D[0],D[1]); pg.mouse.click(D[0]+90,D[1]+30); ok('[chuột] tuần tra: hai mốc chưa thành lệnh cho tới khi bấm Xong',seq()==s0); pg.keyboard.press('Enter'); ok('[phím] Enter: bắt đầu tuần tra',J("(i)=>H.k(i)",N['X'][0])=='patrol')
    pg.click('#rtCtx [data-o="zone"]'); pg.mouse.click(D[0],D[1],button='right'); ok('[chuột] đang ngắm mà bấm phải: chỉ hủy, không ra lệnh',J("(i)=>H.k(i)",N['X'][0])=='patrol'); pg.click('#rtCtx [data-o="zone"]'); pg.mouse.click(D[0],D[1]); ok('[chuột] nút Thủ vùng rồi bấm trái',J("(i)=>H.k(i)",N['X'][0])=='zone')
    pg.keyboard.press('Quote'); ok("[phím] ' giữ vị trí",J("(i)=>H.k(i)",N['X'][0])=='hold'); pg.click('#rtCtx [data-o="mute"]'); ok('[chuột] ngừng bắn bật',J("(L)=>L.every(i=>H.d(i).mute)",N['X'])); pg.click('#rtCtx [data-o="mute"]'); ok('[chuột] bấm lại: bắn trở lại',J("(L)=>L.every(i=>!H.d(i).mute)",N['X']))
    # chọn hỗn hợp: đếm người làm được
    J("(L)=>{__td.sel.clear();for(const i of L)__td.sel.add(i);__td.updateUI();return 1}",N['X'][:3]+N['W'][:2]); t=J("()=>document.querySelector('#rtCtx [data-o=focus] em')?.textContent||''"); ok('chọn 3 lính và 2 thợ: cả tổ 5 người vào lựa chọn, nút Dồn lửa ghi 5/7',t=='5/7',t)
    # không xuyên giao diện
    pg.keyboard.press('1'); s0=seq(); q=pg.locator('#top .tp-c').bounding_box(); pg.mouse.click(q['x']+8,q['y']+8,button='right'); q=pg.locator('#rtCtx').bounding_box(); pg.mouse.click(q['x']+3,q['y']+3,button='right'); ok('[chuột] bấm phải lên bảng: không ra lệnh xuyên giao diện',seq()==s0)
    # Esc theo thứ tự
    pg.click('#rtTools [data-p="quan"]'); pg.click('#rtCtx [data-o="attack"]'); pg.keyboard.press('Escape'); a=J("()=>[document.querySelector('#bar').classList.contains('open'),__td.sel.size]"); pg.keyboard.press('Escape'); c=J("()=>[document.querySelector('#bar').classList.contains('open'),__td.sel.size]"); pg.keyboard.press('Escape'); d=J("()=>__td.sel.size"); ok('[phím] Esc: hủy ngắm, rồi đóng bảng, sau cùng mới bỏ chọn',a==[True,5] and c==[False,5] and d==0,[a,c,d])
    # đang đặt nhà: phải hủy trước, không ra lệnh trong cùng thao tác
    pg.keyboard.press('1'); s0=seq(); pg.click('#rtTools [data-p="xay"]'); pg.click('#w_tru'); m=J("()=>__td.mode||''"); pg.mouse.click(D[0],D[1],button='right'); ok('[chuột] đang đặt nhà mà bấm phải: hủy công cụ, không ra lệnh',seq()==s0); pg.keyboard.press('Escape'); pg.keyboard.press('Escape')
    # hai bảng không mở cùng lúc; ghim; hỏng thì giữ công cụ
    pg.click('#rtTools [data-p="quan"]'); pg.click('#rtTools [data-p="xay"]'); ok('một lúc chỉ mở một bảng',pg.locator('#rtTools .on[data-p]').count()==1 and pg.locator('#d_xa_thu').is_hidden()); pg.click('#w_tru'); J("()=>H.cam(54,300,9)"); b.ui(); q=J("()=>__td.view.toScreen(54,__td.view.heightAt(54,300),300)"); pg.mouse.click(*q); ok('đặt lên căn cứ: bị từ chối có lý do, công cụ còn nguyên',pg.locator('#w_tru.on, #w_tru.sel, #w_tru[aria-pressed=true]').count()>0 or pg.locator('#toast .bad').count()>0,pg.locator('#toast').inner_text().split('\n')[-1][:80]); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); J("()=>H.cam(254,292,7.5)")
    # mất tiêu điểm: nhả phím và kéo
    pg.keyboard.down('d'); J("()=>{window.dispatchEvent(new Event('blur'));return 1}"); c0=J("()=>__td.view.cx"); J("()=>{for(let i=0;i<20;i++)__td.frame(1/60);return 1}"); ok('mất tiêu điểm: camera không trôi vì phím còn giữ',abs(J("()=>__td.view.cx")-c0)<.01); pg.keyboard.up('d')
    # quân chết, đổi trận
    J("(L)=>{for(const i of L)H.d(i).hp=0;H.st(.1);return 1}",N['X'][:3]); pg.keyboard.press('1'); ok('quân đoàn bỏ ID đã chết',len(sel())==2,sel()); J("(L)=>{for(const i of L){const d=H.d(i);d&&(d.hp=0)}H.st(.1);return 1}",N['X']); J("(L)=>{__td.sel.clear();for(const i of L)__td.sel.add(i);return 1}",N['T']); pg.keyboard.press('1'); ok('nhóm bị diệt hết: gọi không làm mất lựa chọn',sel()==sorted(N['T']))
    J("()=>{__td.start(10);__td.setManual(true);return 1}"); b.ui(); ok('đổi trận: chín nhóm trống',J("()=>{const R=__td.game.rts;return !R||Object.values(R.grp).every(L=>!L||!L.length)}") and pg.locator('#rtGrp .emp').count()==9)
    # bấm phải trúng người mình (V58): lính bộ binh là đi tới, xe là hộ tống
    N2=J(r'''()=>{const g=__td.game;H.clear();g.timeToWave=9999;const X=H.put('xa_thu',225,282,5),O=H.put('ong_phong',262,300,4),T=H.put('xe_tang',282,276,1);H.st(.2);H.cam(254,292,7.5);return {X,O,T}}'''); b.ui(); K1=lambda i: J("(i)=>{const q=__td.game.rts&&__td.game.rts.ord.find(o=>o.ids.includes(i));return q?q.k:''}",i)
    pg.mouse.click(*at(N2['X'][0])); pg.mouse.click(*at(N2['O'][1]),button='right'); ok('[chuột] bấm phải trúng một người lính mình: đi tới chỗ đó',K1(N2['X'][0])=='move',K1(N2['X'][0]))
    pg.mouse.click(*at(N2['T'][0]),button='right'); ok('[chuột] bấm phải trúng xe mình: hộ tống',K1(N2['X'][0])=='escort',K1(N2['X'][0])); J("()=>{__td.start(10);__td.setManual(true);return 1}"); b.ui()
    # công tắc bố cục giữa trận
    J("()=>{const g=__td.game;H.put('xa_thu',250,262,4);H.st(1);return 1}"); TT="()=>{const g=__td.game;return JSON.stringify([g.time,g.res,g.defs.map(d=>[d.id,d.type,d.x,d.z,d.hp]),g.works.length,g.wave,g.timeToWave])}"; t0=J(TT)
    pg.click('#rtSet'); pg.select_option('#bocuc2','co_dien'); pg.wait_for_timeout(300); a=J("()=>document.body.classList.contains('rts')"); b.ui(); b.anh('giao_dien_co_dien'); k1=pg.locator('#strike').is_visible() and pg.locator('#bar').is_visible(); t1=J(TT)
    pg.evaluate("()=>{const e=document.querySelector('#bocuc2');e.value='rts';e.dispatchEvent(new Event('change'));return 1}"); pg.wait_for_timeout(300); ok('chuyển RTS → Cổ điển → RTS giữa trận: trận không đổi một số nào',not a and k1 and t0==t1==J(TT) and J("()=>document.body.classList.contains('rts')")); ok('nút kỹ năng tướng còn nguyên sau khi chuyển',pg.locator('#rtTools #strike').is_visible())
    # đổi phím
    pg.click('#rtSet'); pg.click('#rtKeysBtn'); ok('mở bảng đổi phím',pg.locator('#rtKeys').is_visible()); pg.locator('#rtKeys').screenshot(path=(C.ANH+'/giao_dien_doi_phim.png')) if C.ANH else None; pg.keyboard.press('Escape'); ok('Esc đóng bảng đổi phím',pg.locator('#rtKeys').is_hidden())
if __name__=='__main__': C.chay('Giao diện RTS',bai)
