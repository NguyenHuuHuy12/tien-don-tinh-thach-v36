"""Đợt 10:06 (19/12): <html vào> <html ra>
1) Pháo kích: bỏ vòng xóa sổ (n.hp=0) và đòn 40% máu lên ổ/titan; 30 quả đạn giờ đánh được cả Boss và Titan (trừ trùm cuối).
2) Siêu Pháo: nhịp bắn 12 -> 8 giây, vòng nổ 20 -> 40 (độ sâu hố đạn/phá đá giữ như cũ, không mở thêm đường).
3) Máu Boss b01..b04 giảm 30%.
4) Sửa chữ hướng dẫn nhắc 'xóa sổ / quét sạch'."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]; rest_n = 0
def sub(old, new, label):
    global js
    assert js.count(old) == 1, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)
# 1) pháo kích
sub('for(let n of this.mons)(n.den||Nt[n.type].titan)&&At(n.x-e.x,n.z-e.z)<Zo&&this.damage(n,n.max*.4)}for(let n of this.mons)!n.final&&!n.den&&!Nt[n.type].boss&&!Nt[n.type].titan&&At(n.x-e.x,n.z-e.z)-n.r*.5<Zo&&(n.hp=0);e.t>1.2',
    '}e.t>1.2', 'bỏ xóa sổ')
sub('r==="strike"&&(a.final||Nt[a.type].boss||Nt[a.type].titan))return;', 'r==="strike"&&a.final)return;', 'đạn đánh được Boss/Titan')
# 2) siêu pháo
sub('dmg:1e4,splash:20,rof:12,max:2,enabled:!0}', 'dmg:1e4,splash:40,rof:8,max:2,enabled:!0}', 'siêu pháo')
sub('let o=r==="arty"||r==="strike"?i*.72:r==="rocket"', 'let o=r==="arty"||r==="strike"?i*(t.src&&t.src.type==="sieu_phao"?.36:.72):r==="rocket"', 'hố đạn siêu pháo giữ cỡ cũ')
# 3) máu boss -30%
sub('b01:{name:"Kẻ Phá Thành",dk:10,hp:1e6,', 'b01:{name:"Kẻ Phá Thành",dk:10,hp:7e5,', 'b01')
sub('b02:{name:"Ma Kính",dk:10,hp:2e6,', 'b02:{name:"Ma Kính",dk:10,hp:14e5,', 'b02')
sub('b03:{name:"Trọng Vực",dk:10,hp:4e6,', 'b03:{name:"Trọng Vực",dk:10,hp:28e5,', 'b03')
sub('b04:{name:"Kiến Trúc Sư Địa Tầng",dk:10,hp:8e6,', 'b04:{name:"Kiến Trúc Sư Địa Tầng",dk:10,hp:56e5,', 'b04')
# 4) chữ
sub('name:"Pháo kích quét sạch một vùng",dur:11,text:"Kỹ năng pháo kích: mưa đạn từ quỹ đạo, mọi quái trong vòng bị xóa sổ."',
    'name:"Pháo kích: mưa đạn từ quỹ đạo",dur:11,text:"Kỹ năng pháo kích: 30 quả đạn từ quỹ đạo rơi khắp vòng, mỗi quả nổ mạnh; đánh được cả Boss."', 'chữ phòng trình diễn')
sub('mưa đạn từ quỹ đạo quét sạch mọi quái trong một vòng rất rộng. Có 3 lượt, mỗi lượt hồi 90 giây. Trùm đợt cuối không bị hại.',
    '30 quả đạn từ quỹ đạo rơi khắp một vòng rất rộng, mỗi quả nổ mạnh và đánh được cả Boss. Có 3 lượt, mỗi lượt hồi 90 giây. Trùm đợt cuối không bị hại.', 'chữ hướng dẫn tân thủ')
sub('ce(258,24,"xóa sổ cả vòng",Tt.dim,11),"Gọi pháo kích rồi chọn chỗ: xóa sổ mọi quái trong vòng"',
    'ce(258,24,"mưa 30 quả đạn",Tt.dim,11),"Gọi pháo kích rồi chọn chỗ: 30 quả đạn rơi khắp vòng"', 'chữ hình minh họa')
sub('Mi("Pháo kích: quét sạch cả vòng này"', 'Mi("Pháo kích: 30 quả đạn rơi khắp vòng này"', 'chữ khi ngắm')
out = s[:a] + js + s[b:]
old = '<dd>pháo kích quét sạch một vùng rộng (Boss không bị ảnh hưởng)</dd>'
assert out.count(old) == 1, out.count(old)
out = out.replace(old, '<dd>pháo kích: 30 quả đạn rơi khắp một vùng rộng, đánh được cả Boss (trừ trùm cuối)</dd>'); print('ok chữ index')
open(dst, 'w', encoding='utf-8').write(out)
print('xong')
