"""Cân bằng đợt 21:09 (18/12): <html vào> <html ra>
Mọi chỗ vá trong mã game phải khớp đúng một vị trí (hoặc đúng số lần đã ghi)."""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty')
b = s.index('</script>', a)
js = s[a:b]


def sub(old, new, label, count=1):
    global js
    n = js.count(old)
    assert n == count, f'{label}: tìm thấy {n} chỗ, cần {count}'
    js = js.replace(old, new)


# ---- 1. Lính Bắn Tỉa và Lính Chống Tăng đổi sát thương và nhịp bắn cho nhau ----
# Trước: Bắn Tỉa 520 / 2,6 giây; Chống Tăng 300 / 2,2 giây (nổ lan 6 và x3 lên quái lớn ở lại Chống Tăng)
sub('range:112.5,dmg:520,rof:2.6,', 'range:112.5,dmg:300,rof:2.2,', 'bắn tỉa')
sub('range:63,dmg:300,rof:2.2,splash:6,', 'range:63,dmg:520,rof:2.6,splash:6,', 'chống tăng')

# ---- 2. Pháo Thủ Nặng có giá bằng Xe Tăng ----
sub('cost:[220,140,90]', 'cost:[320,180,150]', 'giá pháo thủ')

# ---- 3. Quái thường (trừ ổ quái) máu x1,5 ----
for name, old, new in (('Bọ Mảnh', '270', '405'), ('Khuyển Thạch', '1e3', '1500'), ('Cóc Phun', '1600', '2400'),
                       ('Dơi Tinh Thể', '520', '780'), ('Cự Thạch', '13e3', '19500'), ('Chúa Tinh Thạch', '85e3', '127500'),
                       ('Bọ Nổ', '340', '510'), ('Giáp Trùng', '3200', '4800'), ('Gai Bắn', '900', '1350'),
                       ('Tế Tinh', '1800', '2700'), ('Tổ Mẹ', '7e3', '10500'), ('Phi Thạch', '4200', '6300')):
    sub(f'name:"{name}",hp:{old},', f'name:"{name}",hp:{new},', 'máu ' + name)

# ---- 4. Boss: máu x10 và sát thương x10 (dk = hệ số sát thương cho mọi đòn, kể cả kỹ năng) ----
for name, old, new in (('Kẻ Phá Thành', '1e5', '1e6'), ('Ma Kính', '2e5', '2e6'), ('Trọng Vực', '4e5', '4e6'),
                       ('Kiến Trúc Sư Địa Tầng', '8e5', '8e6')):
    sub(f'name:"{name}",hp:{old},', f'name:"{name}",dk:10,hp:{new},', 'boss ' + name)

# ---- 5. Quái đặc biệt mang chỉ số Boss 1 đến 4, xếp bậc theo vị trí và lối đánh ----
# bậc 1 (Boss 1: 100.000 máu, 480 DPS): hậu phương mỏng, gây hiệu ứng: Não Vực, Hỏa Độc Thạch
# bậc 2 (Boss 2: 200.000 máu, 800 DPS): tầm xa, cơ động: Thiên Não Thạch, Bào Tử Pháo
# bậc 3 (Boss 3: 400.000 máu, 1.200 DPS): tiền tuyến cận chiến: Liệp Giáp Thạch, Địa Long
# bậc 4 (Boss 4: 800.000 máu, 1.920 DPS): chỉ huy và Titan: Vương Thạch, Sơn Hoàng Thạch
# dk chọn để DPS đòn chính của từng con bằng DPS Boss cùng bậc (trước khi Boss nhân 10)
for name, old, new, dk in (('Vương Thạch', '3e4', '8e5', '6'), ('Não Vực', '11e3', '1e5', '4'),
                           ('Liệp Giáp Thạch', '22e3', '4e5', '2.7'), ('Địa Long', '26e3', '4e5', '4'),
                           ('Thiên Não Thạch', '18e3', '2e5', '2'), ('Bào Tử Pháo', '13500', '2e5', '1.4'),
                           ('Hỏa Độc Thạch', '17e3', '1e5', '1'), ('Sơn Hoàng Thạch', '3e5', '8e5', '1.6')):
    sub(f'name:"{name}",hp:{old},', f'name:"{name}",dk:{dk},hp:{new},', 'đặc biệt ' + name)
sub('shield:15e3,command:65', 'shield:4e5,command:65', 'khiên Vương Thạch')
# dk áp cho mọi đòn: mã cũ đặt hệ số sát thương của quái legion về 1; giờ lấy dk (mìn bào tử và ảnh phản chiếu thừa hưởng từ chủ)
sub('function xx(s,t,e){t.dmg=1,', 'function xx(s,t,e){t.dmg=e.dk||(e.spore||e.clone?t.dmg:1),', 'xx dk')

# ---- 6. Quái đặc biệt từ đợt 5, mỗi đợt thêm 1 (đợt 5: 1, đợt 6: 2 ... đợt 20: 16), tối đa 24 con cùng lúc ----
sub('dm=10,bw=10,pm=14,lx=.01,ux=s=>s<bw?0:Math.min(dm,s-8),', 'dm=24,bw=5,pm=14,lx=.01,ux=s=>s<bw?0:s-4,', 'lịch đặc biệt')
sub('N.k==="wave"&&N.n>=10&&(u=!0,t("Từ đợt này có đơn vị đặc biệt chỉ huy bầy',
    'N.k==="wave"&&N.n>=5&&(u=!0,t("Từ đợt này có đơn vị đặc biệt chỉ huy bầy', 'gợi ý đặc biệt')

# ---- 7. Xoá 6 công trình và các nghiên cứu chống thời tiết ----
# 7a. sáu công trình trong bảng oe
i0 = js.index('mai_che:{name:"Mái Che Tổng Hợp"')
i1 = js.index('vien_cong_nghe:{name:"Viện Nghiên Cứu Công Nghệ"')
blk = js[i0:i1]
assert blk.count('shield:!0') == 6 and blk.count('name:"') == 6, blk[:200]
js = js[:i0] + js[i1:]
sub('Mf={mai_che:18,radar:100,thu_loi:25,cach_ly:30,loc_khi:25,tan_nhiet:30}', 'Mf={}', 'vùng phủ')
# 7b. tám nghiên cứu E01..E08 (nhóm Chống thời tiết) và nghiên cứu hậu cần F06
j0 = js.index('Ef=[io("E01"')
j1 = js.index('An("N01"', j0)
assert js[j0:j1].count('io("E0') == 8, js[j0:j1].count('io("E0')
js = js[:j0] + 'Ef=[' + js[j1:]
sub('["weather","Chống thời tiết"],', '', 'thẻ chống thời tiết')
sub('hn.openLab("weather")', 'hn.openLab("boss")', 'viện mở thẻ boss')
sub(',F06:{name:"Hậu cần thích nghi",tiers:[3],costs:[[400,300,220]],desc:"Lấy lại 60% sản lượng mất do thời tiết"}', '', 'F06')
# 7c. trạm quan sát và trạm sửa chữa không còn gắn mô-đun
sub('if(!pe&&(s.type==="quan_sat"||s.type==="sua_chua"))return hn.openModules(s);', 'if(s.type==="quan_sat"||s.type==="sua_chua")return;', 'mô-đun')
# 7d. bấm vào nhãn thời tiết chỉ nói tên và ảnh hưởng, không nhắc công trình và nghiên cứu đã xoá
k0 = js.index('let X=ks[N.id],J=aE[N.id].map(P=>oe[P].short);t(`')
k1 = js.index(',!1,6e3)', k0)
js = js[:k0] + 'let X=ks[N.id];t(`${X.name}: ${X.tip}`' + js[k1:]
# 7e. lời nhắc của từng cơn thời tiết bỏ phần chỉ tới công trình và nghiên cứu đã xoá
for old, new in (('Tầm nhìn giảm 45%. Radar tinh thể, trạm quan sát.', 'Tầm nhìn giảm 45%.'),
                 ('Quân và nhà mất máu dần, mỏng giáp. Mái che.', 'Quân và nhà mất máu dần, mỏng giáp.'),
                 ('đạn pháo lệch gió. Công nghệ đạn đạo.', 'đạn pháo lệch gió.'),
                 ('xung nhiễu 2 giây. Trạm cách ly Ion.', 'xung nhiễu 2 giây.'),
                 ('Tránh vòng cảnh báo sét. Cột thu lôi.', 'Tránh vòng cảnh báo sét.'),
                 ('lính đi chậm. Trạm điều tiết nhiệt.', 'lính đi chậm.'),
                 ('Đám độc trôi theo gió hại bộ binh. Trạm lọc khí.', 'Đám độc trôi theo gió hại bộ binh.')):
    sub(old, new, 'lời nhắc ' + old[:20])

s = s[:a] + js + s[b:]

# ---- 8. Chữ hướng dẫn trong trang ----
old = 'từ đợt 10 có <b>đơn vị đặc biệt chỉ huy bầy quái</b>.'
assert s.count(old) == 1, s.count(old)
s = s.replace(old, 'từ đợt 5 có <b>đơn vị đặc biệt chỉ huy bầy quái</b>, mỗi đợt thêm 1 con.')
open(dst, 'w', encoding='utf-8').write(s)
print('xong', len(s))
