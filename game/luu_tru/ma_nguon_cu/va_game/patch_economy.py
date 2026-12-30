"""Đợt 10:26 (19/12): <html vào> <html ra>
- Giới hạn quân 130 -> 200; Nhà Lính ngừng ra quân khi quân số (cả quân đang rơi) chạm 150.
- Giá Nhà Lính ra quân giảm thêm 20% (còn 40% giá thả từ quỹ đạo).
- Khai thác gốc +20%: [5,3.1,1.9] -> [6,3.72,2.28].
- Chuẩn bị đầu trận 180 -> 300 giây; khoảng cách giữa các đợt 60 -> 90 giây.
- Vùng lửa (tên lửa cháy, đạn cháy) gây trạng thái thiêu đốt: 10% máu tối đa mỗi giây (sẵn có), giữ 3 giây sau khi ra khỏi.
- Siêu Pháo tối đa 2 -> 3; Trạm Quan Sát tầm nhìn +5 (100 -> 105), tối đa 6 -> 8; tầm nhìn căn cứ giữ gấp 2 trạm (200 -> 210).
- Kỹ năng RẢI THẢM (phím 8): 300 quả bom quét 3 khu đang hiện trên mini map, mỗi quả sát thương và vòng nổ bằng đạn Siêu Pháo, 1 lần, hồi 180 giây."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label):
    global js
    assert js.count(old) == 1, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)
# ---- số liệu
sub('Zw=[5,3.1,1.9]', 'Zw=[6,3.72,2.28]', 'khai thác +20%')
sub('Jw=2.2,dc=130;', 'Jw=2.2,dc=200;', 'giới hạn quân 200')
sub('if(this.defs.length+this.pending()+bm.length>dc-20){r.wait=`chừa chỗ: đã ${dc-20} quân`', 'if(this.defs.length+this.pending()+bm.length>150){r.wait="chừa chỗ: đã 150 quân"', 'nhà lính ngừng ở 150')
sub('Math.round(bm.reduce((t,e)=>t+ee[e].cost[s]/ee[e].squad,0)/2)),zs=', 'Math.round(bm.reduce((t,e)=>t+ee[e].cost[s]/ee[e].squad,0)/2*.8)),zs=', 'giá nhà lính -20%')
sub('var tS=180,eS=60,nS=60,', 'var tS=300,eS=90,nS=60,', 'thời gian đợt')
sub('this.fires)this.mhash.each(e.x,e.z,e.r+8,n=>{n.alt<=5&&At(n.x-e.x,n.z-e.z)-n.r*.5<e.r&&this.damage(n,e.dps*this.fireT)})',
    'this.fires)this.mhash.each(e.x,e.z,e.r+8,n=>{n.alt<=5&&At(n.x-e.x,n.z-e.z)-n.r*.5<e.r&&(this.damage(n,e.dps*this.fireT),n.hp>0&&(n.burnT=Math.max(n.burnT||0,mm)))})', 'vùng lửa thiêu đốt')
sub('dmg:1e4,splash:40,rof:8,max:2,enabled:!0}', 'dmg:1e4,splash:40,rof:8,max:3,enabled:!0}', 'siêu pháo tối đa 3')
sub('hp:2500,r:3,h:15,sight:100,max:6,enabled:!0}', 'hp:2500,r:3,h:15,sight:105,max:8,enabled:!0}', 'trạm quan sát')
sub('var Dw=28,Uw=200,', 'var Dw=28,Uw=210,', 'tầm nhìn căn cứ gấp đôi trạm')
# ---- rải thảm: lõi
sub('this.strike={charges:ao,t:0},this.strikes=[]', 'this.strike={charges:ao,t:0},this.carpet={charges:1,t:0,run:null},this.strikes=[]', 'carpet: trạng thái')
sub('this.strike.charges<ao&&(this.strike.t+=t,this.strike.t>=Mm&&(this.strike.t=0,this.strike.charges++)),this.stepFields()',
    'this.strike.charges<ao&&(this.strike.t+=t,this.strike.t>=Mm&&(this.strike.t=0,this.strike.charges++)),this.carpet.charges<1&&(this.carpet.t+=t,this.carpet.t>=180&&(this.carpet.t=0,this.carpet.charges=1)),this.stepFields()', 'carpet: hồi 180s')
sub('callWave(){this.state==="play"',
    'carpetAt(t,e){return this.state!=="play"||this.carpet.charges<1||this.carpet.run?!1:(this.carpet.charges=0,this.carpet.t=0,this.carpet.run={x0:Math.max(0,Math.min(t,e)),x1:Math.min(this.map.W,Math.max(t,e)),t:0,n:0},!0)}'
    'callWave(){this.state==="play"', 'carpet: kích hoạt')
sub('stepShells(t){for(let e of this.strikes){',
    'stepCarpet(t){let c=this.carpet.run;if(!c)return;c.t+=t;let L=c.x1-c.x0,H=this.map.H,B=oe.sieu_phao;for(;c.n<300&&c.t>=c.n*20/300;){let n=c.n++,x=c.x0+(n+.5)/300*L+(this.rnd()-.5)*L/300,z=6+((n*.6180339887+this.rnd()*.3)%1)*(H-12);this.shells.push({kind:"strike",bomb:1,sx:x-14,sz:z,sy:80,tx:x,tz:z,t:0,T:.55,dmg:B.dmg,splash:B.splash,arc:0})}c.n>=300&&(this.carpet.run=null)}'
    'stepShells(t){this.stepCarpet(t);for(let e of this.strikes){', 'carpet: rải bom')
sub('let o=r==="arty"||r==="strike"?i*(t.src&&t.src.type==="sieu_phao"?.36:.72):r==="rocket"', 'let o=t.bomb?0:r==="arty"||r==="strike"?i*(t.src&&t.src.type==="sieu_phao"?.36:.72):r==="rocket"', 'bom không đổi địa hình')
sub('this.events.push({k:"boom",x:e,z:n,r:i,kind:r,ammo:t.ammo||""})', 'this.events.push({k:"boom",x:e,z:n,r:i,kind:t.bomb?"mini":r,ammo:t.ammo||""})', 'bom: hiệu ứng nhẹ')
# ---- rải thảm: giao diện
sub('n("strike",\'<kbd>F</kbd>Pháo kích<small id="stk"></small>\',()=>kc("strike"),"","act"),',
    'n("strike",\'<kbd>F</kbd>Pháo kích<small id="stk"></small>\',()=>kc("strike"),"","act"),n("carpet",\'<kbd>8</kbd>Rải thảm<small id="crp"></small>\',()=>carpetGo(),"","act"),', 'nút Rải thảm')
sub('else if(t==="KeyF")kc("strike");', 'else if(t==="KeyF")kc("strike");else if(t==="Digit8")carpetGo();', 'phím 8')
sub('function kc(s){if(Te===s){Te=null;return}',
    'function carpetGo(){let q=mt.carpet;if(q.run){Pe("Đang rải thảm bom.",!1,2e3);return}if(q.charges<1){Pe(`Rải thảm đang hồi ${Math.ceil(180-q.t)}s`,!0,2e3);return}let[a,b]=M5();mt.carpetAt(a,b)&&(yn.horn(),Pe(`Rải thảm: 300 quả bom càn quét từ X ${Math.round(a)} đến X ${Math.round(b)} (3 khu đang hiện trên mini map).`,!1,5e3))}'
    'function kc(s){if(Te===s){Te=null;return}', 'hàm carpetGo')
sub('xt("strike").classList.toggle("on",Te==="strike");',
    'xt("strike").classList.toggle("on",Te==="strike");{let q=mt.carpet;xt("crp").textContent=q.run?"đang rải bom":q.charges?"1/1 · sẵn sàng":`0/1 · hồi ${Math.ceil(180-q.t)}s`,xt("carpet").disabled=!q.charges||!!q.run}', 'trạng thái nút')
# ---- chữ
sub('Trận thật có 3 phút chuẩn bị, sau đó mỗi đợt', 'Trận thật có 5 phút chuẩn bị, sau đó mỗi đợt', 'chữ tân thủ 5 phút')
sub('Bạn có 3 phút chuẩn bị.', 'Bạn có 5 phút chuẩn bị.', 'chữ toast 5 phút')
sub('Có 3 lượt, mỗi lượt hồi 90 giây. Trùm đợt cuối không bị hại.',
    'Có 3 lượt, mỗi lượt hồi 90 giây. Trùm đợt cuối không bị hại. Có thêm <b>Rải thảm</b> (phím <b>8</b>): 300 quả bom càn quét 3 khu đang hiện trên mini map, mỗi quả nổ như đạn Siêu Pháo, dùng 1 lần rồi hồi 180 giây.', 'chữ tân thủ rải thảm')
out = s[:a] + js + s[b:]
old = '<dt>F</dt><dd>pháo kích: 30 quả đạn rơi khắp một vùng rộng, đánh được cả Boss (trừ trùm cuối)</dd>'
assert out.count(old) == 1
out = out.replace(old, old + '\n      <dt>8</dt><dd>rải thảm: 300 quả bom càn quét 3 khu đang hiện trên mini map, mỗi quả nổ như đạn Siêu Pháo (1 lần, hồi 180 giây)</dd>'); print('ok chữ phím 8')
open(dst, 'w', encoding='utf-8').write(out)
print('xong')
