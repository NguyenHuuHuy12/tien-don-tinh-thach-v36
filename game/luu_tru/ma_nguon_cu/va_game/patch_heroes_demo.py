"""Đợt 19/12 (w -> x): <html vào> <html ra>
Thêm Hỏa Ngục và Tiêu Dung vào phòng trình diễn: mỗi người 1 cảnh thả từ quỹ đạo càn quét đàn quái và 5 cảnh đấu chỉ huy bầy đàn
(giữ máu thật, có trạm sửa chữa phía sau, kết quả ghi vào khung mô tả khi trận kết thúc)."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label, n=1):
    global js
    assert js.count(old) == n, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)

sub('return o[0]==="bat_son"||(a.max=a.hp=Cy),a}', 'return o[0]==="bat_son"||o[0]==="hoa_nguc"||o[0]==="tieu_dung"||(a.max=a.hp=Cy),a}', 'demo spawnDef giữ máu hero')
sub('for(let i of t.defs)i.type==="bat_son"||(i.hp=i.max);', 'for(let i of t.defs)i.type==="bat_son"||i.hr||(i.hp=i.max);', 'demo tick giữ máu hero')
assert 'hrDemo' not in js
SC = r'''function hrDemoUntil(s,t,base,ty,nm){let h=t.h;if(!h){h=s.defs.find(x=>x.type===ty);h&&(t.h=h,t.t0=s.time)}let dead=h&&!s.defs.includes(h)||h&&h.hp<=0,c=t.c,won=c&&(c.hp<=0||c.gone);if(s.time<3)return;if(dead||won){t.end=s.time+5;let sec=Math.round(s.time-t.t0),hp=h?Math.max(0,Math.round(h.hp/h.max*100)):0;xt("dText").textContent=base+(won?(t.aa&&h&&h.hr.hits===0?` Kết quả: hai pháo phòng không hạ chỉ huy bay sau ${sec} giây, ${nm} không ra được đòn nào.`:` Kết quả: ${nm} thắng sau ${sec} giây, còn ${hp}% máu.`):c?` Kết quả: ${nm} gục sau ${sec} giây, chỉ huy còn ${Math.max(0,Math.round(c.hp/c.max*100))}% máu.`:` Kết quả: ${nm} gục sau ${sec} giây.`)}}
function hrDemoDuel(ty,nm,id,name,hp,text,o={}){let full=`${name} (${hp.toLocaleString("vi-VN")} máu) ${text}`;return{name:nm+" đấu "+name,dur:o.dur||90,text:full,setup(s,t){gc(s,"sua_chua",84,198),s.dropPod(ty,124,198,2),t.aa=o.aa,t.c=s.spawnMon(id,268,198,1,1,1),o.esc&&He(s,262,198,o.esc,24,34),t.hx=124,t.hz=198},at:o.aa?[[14,s=>{s.dropPod("phong_khong",108,176,2),s.dropPod("phong_khong",108,220,2)}]]:void 0,until(s,t){hrDemoUntil(s,t,full,ty,nm)},cam(s,t){return bsDemoCam(s,t,80,100,190)}}}
function hrDemoShow(ty,nm,name,text){return{name,dur:62,text,setup(s,t){gc(s,"sua_chua",84,198),s.dropPod(ty,132,198,2),He(s,214,198,70,38,32),t.hx=132,t.hz=198},at:[[6,s=>He(s,236,198,90,40,34)],[15,s=>He(s,250,196,100,40,34)],[24,s=>{He(s,246,198,5,14,30,["cu"]),He(s,262,198,90,40,34)}],[34,s=>He(s,255,198,110,40,36)],[44,s=>He(s,262,198,110,40,36)]],until(s,t){let h=t.h;if(!h){h=s.defs.find(x=>x.type===ty);h&&(t.h=h)}h&&(!s.defs.includes(h)||h.hp<=0)&&s.time>3&&(t.end=s.time+5)},cam(s,t){let h=t.h;return h&&s.defs.includes(h)&&(t.hx=h.x,t.hz=h.z),{x:(t.hx??132)+12,z:t.hz??198,w:118,d:88}}}}
function hrDemoScenes(){let LH="đấu tay đôi, kèm 24 quái hộ tống. Hỏa Ngục tự chọn chiêu theo tình huống, máu dưới 22% thì lùi về trạm sửa chữa. Chỉ huy không bị cháy, chỉ nhận lửa trực tiếp.",LT="đấu tay đôi, kèm 24 quái hộ tống. Tiêu Dung tự lùi giữ khoảng cách, ném lựu đạn sinh học để lại vũng tan chảy, máu dưới 22% thì lùi về trạm sửa chữa.";return[
hrDemoShow("hoa_nguc","Hỏa Ngục","Hỏa Ngục: thả từ quỹ đạo, thiêu đàn quái","Hỏa Ngục rơi từ quỹ đạo xuống giữa đàn quái, tự dùng bốn chiêu: Phun Lửa Kép bằng hai súng, Quét Lửa 360 độ, Biển Lửa rải vùng cháy và Bùng Nổ Bình Nhiên Liệu (đại chiêu, dùng được sau 25 giây). Lửa không đánh được quái bay."),
hrDemoDuel("hoa_nguc","Hỏa Ngục","s04","Vương Thạch",6e4,LH,{esc:24}),hrDemoDuel("hoa_nguc","Hỏa Ngục","s06","Liệp Giáp Thạch",16e4,LH,{esc:24,dur:150}),hrDemoDuel("hoa_nguc","Hỏa Ngục","s07","Địa Long",9e4,"hay độn thổ rồi trồi lên, kèm 24 quái hộ tống. Hỏa Ngục chờ nó trồi lên rồi mới phun lửa.",{esc:24,dur:130}),hrDemoDuel("hoa_nguc","Hỏa Ngục","s11","Sơn Hoàng Thạch",9e4,LH,{esc:24,dur:130}),hrDemoDuel("hoa_nguc","Hỏa Ngục","s08","Thiên Não Thạch",22e3,"là chỉ huy bay: lửa của Hỏa Ngục không với tới. Sau 14 giây hai pháo phòng không rơi xuống bắn hạ nó.",{aa:1,dur:100}),
hrDemoShow("tieu_dung","Tiêu Dung","Tiêu Dung: thả từ quỹ đạo, lựu đạn sinh học","Tiêu Dung rơi từ quỹ đạo, đứng xa bắn súng trường, ném lựu đạn sinh học để lại vũng làm tan chảy mô sống, tung Mưa Axit khi đàn quái đông và Loạt Xuyên Giáp vào mục tiêu lớn. Bắn được cả quái bay."),
hrDemoDuel("tieu_dung","Tiêu Dung","s04","Vương Thạch",6e4,LT,{esc:24}),hrDemoDuel("tieu_dung","Tiêu Dung","s06","Liệp Giáp Thạch",16e4,LT,{esc:24,dur:150}),hrDemoDuel("tieu_dung","Tiêu Dung","s07","Địa Long",9e4,"hay độn thổ rồi trồi lên, kèm 24 quái hộ tống. Tiêu Dung bắn khi nó trồi lên.",{esc:24,dur:130}),hrDemoDuel("tieu_dung","Tiêu Dung","s11","Sơn Hoàng Thạch",9e4,LT,{esc:24,dur:130}),hrDemoDuel("tieu_dung","Tiêu Dung","s08","Thiên Não Thạch",22e3,"là chỉ huy bay. Tiêu Dung bắn được quái bay nên tự hạ nó, không cần pháo phòng không.",{dur:100})]}
'''
sub('function bsDemoCam(', SC + 'function bsDemoCam(', 'hàm cảnh hero')
sub('...bsDemoScenes()],jf=class{', '...bsDemoScenes(),...hrDemoScenes()],jf=class{', 'nối vào xc')
out = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(out); print('xong', round(len(out) / 1e6, 1), 'MB')
