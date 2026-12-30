"""Chữ hướng dẫn, sổ tay, bảng phím và lời chào của bố cục RTS: phím in ra phải đúng phím đang gán, câu ra lệnh phải nói chuột phải."""
import sys, pathlib, re; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok
    J("()=>{localStorage.removeItem('tdtt_phim');localStorage.removeItem('tdtt_rtsbiet');return 1}")
    # sổ tay ngoài sảnh (trang vừa nạp còn bận dựng sẵn mô hình, chờ hai khung hình)
    J("()=>new Promise(r=>setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))),2500))"); J("()=>{__td.setManual(true);document.getElementById('bookPanel').hidden=true;return 1}")
    if not J("()=>document.getElementById('hud').hidden"): J("()=>{document.getElementById('quit').click();document.querySelector('#start [data-back]').click();return 1}")
    pg.click('#bookBtn'); t=pg.locator('#bookRts').inner_text(); ok('[chuột] sổ tay mở đúng phím bố cục RTS',pg.locator('#bookRts').is_visible() and pg.locator('#bookOld').is_hidden() and 'Shift+J' in t and 'Xạ Thủ' in t and '1 → ,' in t and '8 → Shift+F' in t,t[-420:].replace('\n',' ')); b.anh('so_tay_rts')
    pg.click('#bookLay [data-v=co_dien]'); t=pg.locator('#bookOld').inner_text(); ok('[chuột] xem được bảng phím Cổ điển như cũ',pg.locator('#bookOld').is_visible() and '4 5 6 7' in t and 'rải thảm' in t); pg.keyboard.press('Escape'); ok('[phím] Esc đóng sổ tay',pg.locator('#bookPanel').is_hidden())
    # mọi câu chiến dịch
    b.moi(); R=J(r"""()=>{const o=[];const f=__td.rts.cau;for(const m of __td.tune.CAMP_DATA)m.waves.forEach((w,i)=>{for(const k of ['prompt','retry'])if(w[k])o.push([m.id+'.'+i+'.'+k,w[k],f(w[k],true)])});return o}""")
    cu=[r for r in R if re.search(r'([Nn]hấn|phím) [0-9]|[Bb]ấm thẳng|bấm trái xuống|rồi bấm (M\d|xuống)|và bấm (?!chuột)|Bấm vào đất|Bấm đất',r[2])]; ok(f'{len(R)} câu hướng dẫn chiến dịch: không câu nào còn dạy bấm trái ra lệnh hay phím số cũ',not cu,cu[:3])
    d=[r[2] for r in R if r[1]!=r[2]]; ok('câu cần đổi thì đổi, câu đặt quân bằng chuột trái giữ nguyên',len(d)>14 and any('nền trống gần D1 rồi bấm trái' in r[2] for r in R) and any('nhấn Shift+J đặt Trạm Quan Sát' in x for x in d),len(d))
    # đổi phím thì chữ đổi theo
    J("()=>__td.rts.gan('b:quan_sat','S+KeyI')"); t=J("()=>__td.rts.cau('nhấn 4 đặt Trạm Quan Sát',true)"); ok('đổi phím trong bảng phím: câu hướng dẫn đổi theo',t=='nhấn Shift+I đặt Trạm Quan Sát',t); J("()=>__td.rts.gan('b:quan_sat','S+KeyJ')")
    ok('thông báo trong trận dùng phím mới',J("()=>__td.rts.cau('Bấm 2 để tới đó.')")=='Bấm . để tới đó.' and J("()=>__td.rts.cau('xây Nhà Máy Khai Thác (phím U)')")=='xây Nhà Máy Khai Thác (phím U)')
    J("()=>{const e=document.getElementById('bocuc');e.value='co_dien';e.onchange();return 1}"); ok('ở bố cục Cổ điển mọi câu giữ nguyên bản gốc',J("()=>__td.tune.CAMP_DATA.every(m=>m.waves.every(w=>!w.prompt||__td.rts.cau(w.prompt,true)===w.prompt))")); J("()=>{const e=document.getElementById('bocuc');e.value='rts';e.onchange();__td.frame(1/60);return 1}")
if __name__=='__main__': C.chay('Chữ hướng dẫn RTS',bai)
