"""Hình của trận chung trên máy chủ phòng: bảng đồng đội, dấu màu quân đồng đội, bản đồ nhỏ, chỉ chỗ bằng Alt + bấm trái, chọn quân bằng chuột chỉ được quân mình.
Dùng: ANH=<thư mục ảnh> python3 tools/kiem_thu/chung_hinh.py [bản đồ]"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
BD=sys.argv[1] if len(sys.argv)>1 else 'L01+L04'
b=Bai('chung_hinh'); url=may_chu()
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); P=[trang(cx,url,b,f'máy {i+1}',mang={'tre':40,'rung':20}) for i in range(3)]; A,B,C=P
    A.evaluate("(m)=>localStorage.setItem('tdtt_cap',m)",BD); A.reload(wait_until='commit')
    for q in P: cho_mo(q)
    b.anh(A,'buoc1'); A.click('#goChung'); A.fill('#phTen','Quân'); A.click('#phTao'); A.wait_for_selector('#phSanh'); A.wait_for_timeout(300); ma=A.inner_text('#phMaSo')
    for q,t in((B,'Lan'),(C,'Minh')): q.click('#goChung'); q.fill('#phTen',t); q.fill('#phMa',ma); q.click('#phVao button'); q.wait_for_selector('#phSanh'); q.click('#play'); q.wait_for_timeout(500)
    A.wait_for_function("()=>!document.getElementById('play').disabled"); b.anh(A,'sanh_chu'); r=A.evaluate("()=>{const a=document.getElementById('play').getBoundingClientRect();return [a.top,a.bottom,innerHeight]}"); b.ok('nút Bắt đầu nằm trọn trong màn hình 1533 × 709',r[1]<=r[2],r); A.click('#play')
    for q in P: q.wait_for_function("()=>!document.getElementById('hud').hidden&&__td.chung.KB.on",timeout=90000)
    for q in P: q.evaluate("()=>{__td.chung.CFG.mat=600;return 1}")
    for i,q in enumerate(P): q.evaluate("()=>{const D=__td.game.dd;D.kho=D.kho.map(()=>[9000,9000,9000]);return 1}"); q.evaluate(CHAY)
    DAT="([dx,dz,L])=>{const g=__td.game,b=g.bases[0];L.forEach((t,i)=>{for(let k=0;k<9;k++)if(!g.drop(t,b.x+dx+(i%3)*24+k*9,b.z+dz+Math.floor(i/3)*26))break});return 1}"
    A.evaluate(DAT,[30,-20,['xa_thu','xe_tang','phao_thu']]); B.evaluate(DAT,[30,30,['xa_thu','ong_phong','xe_tang']]); C.evaluate(DAT,[-70,40,['xa_thu','phun_lua','ban_tia']]); A.wait_for_timeout(16000)
    s=A.evaluate("()=>__td.game.dd.ten.map((_,p)=>__td.game.defs.filter(d=>d.pl===p).length)"); b.ok('cả ba đều có quân riêng',all(s),s)
    # chỉ chỗ trước khi vẽ: ở đây vẽ một khung mất vài giây, máy vẽ sẽ bị coi là rớt mạng
    A.evaluate("()=>{const v=__td.view,b=__td.game.bases[0];v.cx=b.x+20;v.cz=b.z+10;v.zoom=7;v.camera&&v.camera.updateMatrixWorld();return 1}")
    A.evaluate("()=>{window.__lg=[];for(const k of ['pointerdown','pointerup'])addEventListener(k,e=>__lg.push([k,e.target.id||e.target.className||e.target.tagName,e.altKey,e.button,e.clientX,e.clientY,__td.chung.KB.on,__td.chung.KB.trang||0]),true);return 1}")
    A.keyboard.down('Alt'); A.mouse.click(900,400); A.keyboard.up('Alt'); B.wait_for_timeout(700); r=[q.evaluate("()=>__td.chung.PU.dau.map(d=>[d.i,Math.round(d.x),Math.round(d.z)])") for q in P]; b.ok('Alt + bấm trái: cả ba máy cùng thấy dấu ở một chỗ',all(x and x[-1]==r[0][-1] for x in r),[r,A.evaluate('()=>__lg')])
    def ve(q,n=2): q.evaluate("(n)=>{const g=__td.game;for(let i=0;i<n;i++)__td.frame(1/60);__td.updateUI();__td.drawMini();__td.chung.xem();return 1}",n)
    A.evaluate("()=>{const v=__td.view,b=__td.game.bases[0];v.cx=b.x+20;v.cz=b.z+10;v.zoom=7;return 1}"); ve(A,3); b.anh(A,'tran_chu')
    # viện trợ bằng chuột: mở bảng Gửi của Lan, lấy nửa kho, gửi; cả ba máy phải thấy cùng một chuyến xe
    A.click('#phDoi > div:nth-child(2) .gui'); A.click('#vtBang [data-k=nua]'); ve(A,1); b.anh(A,'bang_gui'); r=A.evaluate("()=>{const a=document.getElementById('vtBang').getBoundingClientRect(),d=document.getElementById('phDoi').getBoundingClientRect(),f=document.getElementById('rtFr').getBoundingClientRect();return [Math.round(a.left),Math.round(a.top),Math.round(a.bottom),Math.round(f.bottom),Math.round(d.top),Math.round(d.bottom)]}"); b.ok('bảng gửi nằm trong màn hình, bảng đồng đội không đè danh sách hướng',r[2]<=600 and r[4]>=r[3],r)
    A.click('#vtBang > .gui'); A.wait_for_timeout(9000); r=[q.evaluate("()=>{const d=__td.game.defs.find(d=>d.type==='xe_cho'&&d.pl===0);return [d.xe.st,d.xe.to,d.xe.hang.join()]}") for q in P]; b.ok('cả ba máy thấy cùng một chuyến xe đang chạy',all(x==r[0] for x in r) and r[0][1]==1 and r[0][0]=='di',r)
    A.evaluate("()=>{const v=__td.view,d=__td.game.defs.find(d=>d.type==='xe_cho'&&d.pl===0);v.cx=d.x;v.cz=d.z;v.zoom=9;return 1}"); ve(A,3); b.anh(A,'xe_chay'); A.evaluate("()=>{const v=__td.view,b=__td.game.bases[0];v.cx=b.x+20;v.cz=b.z+10;v.zoom=7;return 1}"); ve(A,2)
    # khung chọn bằng chuột quanh quân của cả ba người
    A.mouse.move(300,130); A.mouse.down(); A.mouse.move(700,350,steps=4); A.mouse.move(1250,600,steps=4); A.mouse.up(); ve(A,1)
    r=A.evaluate("()=>{const g=__td.game,S=[...__td.sel].map(i=>g.defs.find(d=>d.id===i)).filter(Boolean);return [S.length,S.filter(d=>d.pl>0).length,S.filter(d=>d.pl===0).length]}"); b.ok('kéo khung qua cả ba đội chỉ chọn quân của mình',r[2]>0 and r[1]==0,r); b.anh(A,'chon')
    ve(B,2); b.anh(B,'dau_may2')
    A.evaluate("()=>{const v=__td.view;v.zoom=14;return 1}"); ve(A,3); b.anh(A,'gan'); print('  bảng đồng đội:',A.inner_text('#phDoi').replace('\n',' | '))
    A.evaluate("()=>{document.getElementById('pause').click();return 1}"); b.anh(A,'bang_dung')
    r=b.ket(); br.close(); sys.exit(r)
