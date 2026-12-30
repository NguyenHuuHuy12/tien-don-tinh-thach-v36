"""Đợt 19/12 14:05 (t -> u): <html vào> <html ra>
Thêm Bạt Sơn vào phòng trình diễn (nút "Trình diễn"): 9 cảnh mới ở cuối danh sách
 - 1 cảnh thả từ quỹ đạo rồi càn quét đàn quái
 - 8 cảnh đấu từng chỉ huy bầy đàn (s04..s11), Bạt Sơn giữ máu thật (64.000), có trạm sửa chữa phía sau
 - phòng trình diễn: Bạt Sơn không bị hồi đầy máu mỗi nhịp như các quân khác; cảnh tự kết thúc sau khi một bên gục
 - ghi kết quả (thắng/thua, thời gian, máu còn lại) vào khung mô tả khi trận đấu kết thúc."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label, n=1):
    global js
    assert js.count(old) == n, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)

# ---------- 1. phòng trình diễn: Bạt Sơn giữ máu thật, cảnh có thể kết thúc sớm ----------
sub('return n.spawnDef=(...o)=>{let a=i(...o);return a.max=a.hp=Cy,a}',
    'return n.spawnDef=(...o)=>{let a=i(...o);return o[0]==="bat_son"||(a.max=a.hp=Cy),a}', 'demo spawnDef giữ máu Bạt Sơn')
sub('for(let i of t.defs)i.hp=i.max;for(let i of t.works)i.hp=i.max;',
    'for(let i of t.defs)i.type==="bat_son"||(i.hp=i.max);for(let i of t.works)i.hp=i.max;', 'demo tick giữ máu Bạt Sơn')
sub('tick(){let t=this.game,e=this.scene.at,n=this.state;',
    'tick(){let t=this.game,e=this.scene.at,n=this.state;this.scene.until&&n.end==null&&this.scene.until(t,n);', 'demo tick until')
sub('get over(){return this.game.time>=this.scene.dur}',
    'get over(){let t=this.game.time;return t>=this.scene.dur||this.state.end!=null&&t>=this.state.end}', 'demo over')

# ---------- 2. các cảnh mới ----------
SC = r'''function bsDemoCam(s,t,pad,minW,maxW){let h=t.h,c=t.c;h&&s.defs.includes(h)&&(t.hx=h.x,t.hz=h.z);c&&c.hp>0&&!c.gone&&(t.cx=c.x,t.cz=c.z);let hx=t.hx??120,hz=t.hz??198,cx=t.cx??hx,cz=t.cz??hz,d=Math.hypot(cx-hx,cz-hz),w=Math.max(minW,Math.min(maxW,d+pad));return{x:(hx+cx)/2,z:(hz+cz)/2,w,d:w*.74}}
function bsDemoUntil(s,t,base){let h=t.h;if(!h){h=s.defs.find(x=>x.type==="bat_son");h&&(t.h=h,t.t0=s.time)}let dead=h&&!s.defs.includes(h)||h&&h.hp<=0,c=t.c,won=c&&(c.hp<=0||c.gone);if(s.time<3)return;if(dead||won){t.end=s.time+5;let sec=Math.round(s.time-t.t0),hp=h?Math.max(0,Math.round(h.hp/h.max*100)):0;xt("dText").textContent=base+(won?(t.aa&&h&&h.bs.hits===0?` Kết quả: hai pháo phòng không hạ chỉ huy bay sau ${sec} giây, Bạt Sơn không ra được đòn nào.`:` Kết quả: Bạt Sơn thắng sau ${sec} giây, còn ${hp}% máu.`):c?` Kết quả: Bạt Sơn gục sau ${sec} giây, chỉ huy còn ${Math.max(0,Math.round(c.hp/c.max*100))}% máu.`:` Kết quả: Bạt Sơn gục sau ${sec} giây.`)}}
function bsDemoDuel(id,name,hp,text,o={}){let full=`${name} (${hp.toLocaleString("vi-VN")} máu) ${text}`;return{name:"Bạt Sơn đấu "+name,dur:o.dur||90,text:full,setup(s,t){gc(s,"sua_chua",84,198),s.dropPod("bat_son",124,198,2),t.aa=o.aa,t.c=s.spawnMon(id,268,198,1,1,1),o.esc&&He(s,262,198,o.esc,24,34),t.hx=124,t.hz=198},at:o.aa?[[14,s=>{s.dropPod("phong_khong",108,176,2),s.dropPod("phong_khong",108,220,2)}]]:void 0,until(s,t){bsDemoUntil(s,t,full)},cam(s,t){return bsDemoCam(s,t,80,100,190)}}}
function bsDemoScenes(){let L="đấu tay đôi, kèm 24 quái hộ tống. Bạt Sơn tự chọn chiêu theo tình huống, chiêu 12 né đòn đánh trực tiếp, máu dưới 22% thì lùi về trạm sửa chữa.";return[{name:"Bạt Sơn: thả từ quỹ đạo, càn quét đàn quái",dur:62,text:"Bạt Sơn rơi từ quỹ đạo xuống giữa đàn quái, tự dùng 13 chiêu: lao tới hất văng, quét ngang, xoay chém 360 độ, đạp, bổ thẳng. Đủ 100 năng lượng thì tung đại chiêu. Chiêu nào cũng không đánh được quái bay.",setup(s,t){gc(s,"sua_chua",84,198),s.dropPod("bat_son",132,198,2),He(s,214,198,70,38,32),t.hx=132,t.hz=198},at:[[6,s=>He(s,236,198,90,40,34)],[15,s=>He(s,250,196,100,40,34)],[24,s=>{He(s,246,198,5,14,30,["cu"]),He(s,262,198,90,40,34)}],[34,s=>He(s,255,198,110,40,36)],[44,s=>He(s,262,198,110,40,36)]],until(s,t){let h=t.h;if(!h){h=s.defs.find(x=>x.type==="bat_son");h&&(t.h=h)}h&&(!s.defs.includes(h)||h.hp<=0)&&s.time>3&&(t.end=s.time+5)},cam(s,t){let h=t.h;return h&&s.defs.includes(h)&&(t.hx=h.x,t.hz=h.z),{x:(t.hx??132)+12,z:t.hz??198,w:118,d:88}}},bsDemoDuel("s04","Vương Thạch",6e4,L,{esc:24}),bsDemoDuel("s05","Não Vực",45e3,L,{esc:24}),bsDemoDuel("s06","Liệp Giáp Thạch",16e4,"là chỉ huy trâu nhất, kèm 24 quái hộ tống. Trận này sát nút, Bạt Sơn thường thua: chỉ huy còn khoảng một phần tư máu khi Bạt Sơn gục.",{esc:24,dur:150}),bsDemoDuel("s07","Địa Long",9e4,"hay độn thổ rồi trồi lên, kèm 24 quái hộ tống. Bạt Sơn chờ nó trồi lên rồi mới ra đòn.",{esc:24,dur:130}),bsDemoDuel("s09","Bào Tử Pháo",6e4,L,{esc:24}),bsDemoDuel("s10","Hỏa Độc Thạch",7e4,L,{esc:24}),bsDemoDuel("s11","Sơn Hoàng Thạch",9e4,L,{esc:24,dur:130}),bsDemoDuel("s08","Thiên Não Thạch",22e3,"là chỉ huy bay: Bạt Sơn không với tới nên chỉ đứng nhìn. Sau 14 giây hai pháo phòng không rơi xuống bắn hạ nó. Đây là điểm yếu của Bạt Sơn.",{aa:1,dur:100})]}
'''
sub('var xc=[{name:"Khoang đổ bộ đáp xuống đàn quái"', SC + 'var xc=[{name:"Khoang đổ bộ đáp xuống đàn quái"', 'hàm cảnh Bạt Sơn')
sub('[26,s=>He(s,270,198,120,40,55)]]}],jf=class{', '[26,s=>He(s,270,198,120,40,55)]]},...bsDemoScenes()],jf=class{', 'nối vào xc')

out = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(out); print('xong', round(len(out) / 1e6, 1), 'MB')
