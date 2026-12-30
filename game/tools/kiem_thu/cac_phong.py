"""Các phòng phụ (Phòng thử, Hướng dẫn tân thủ, Hồ sơ quái vật, Thử hiệu ứng): mở bằng nút thật, chạy vài giây, có hình và không có lỗi trang; quay ra vẫn vào trận được.
Dùng: PYTHONPATH=…/cau_playwright python3 tools/kiem_thu/cac_phong.py"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
PH=(('#sandBtn','Phòng thử',"()=>!!__td.game.sandbox"),('#tutBtn','Hướng dẫn tân thủ',"()=>!!__td.tut"),('#galBtn','Hồ sơ quái vật',"()=>!!(__td.demo&&__td.demo.gallery)"),('#demoBtn','Thử hiệu ứng',"()=>!!__td.demo"))
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok
    J("()=>{window.LOI=[];addEventListener('error',e=>LOI.push(String(e.message).slice(0,120)));return 1}")
    for nut,ten,kt in PH:
        J("()=>{const b=document.querySelector('#stChal');if(!b.hidden)document.querySelector('#stChal [data-back]').click();LOI.length=0;return 1}"); pg.click(nut); r=b.cho(kt,30000)
        J("()=>{window.K0=0;const v=__td.view,d=v.draw;v.draw=function(...a){const r=d.apply(this,a);K0++;return r};return 1}"); b.cho("()=>K0>=6||LOI.length>3",60000)
        z=J("()=>({ve:K0,loi:LOI.slice(0,2)})"); ok(f'{ten}: mở được, vẽ đủ khung, không lỗi',r and z['ve']>=6 and not z['loi'],z); b.anh('phong_'+nut[1:])
        J("()=>{delete __td.view.draw;const v=(s)=>{const e=document.querySelector(s);return e&&e.offsetParent!==null?e:null};(v('#gExit')||v('#dExit')||document.querySelector('#quit')).click();return 1}"); ok(f'{ten}: thoát về sảnh',b.cho("()=>!document.querySelector('#start').hidden",15000))
    J("()=>{LOI.length=0;return 1}"); b.moi(); J("()=>{for(let i=0;i<3;i++)__td.frame(1/30);return 1}"); z=J("()=>LOI.slice(0,2)"); ok('vào trận sau khi qua các phòng: không lỗi',not z,z)
if __name__=='__main__': C.chay('các phòng phụ',bai,(960,540))
