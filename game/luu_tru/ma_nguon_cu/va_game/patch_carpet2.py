"""Đợt 19/12 11:02 (q -> r): <html vào> <html ra>
Rải thảm chỉ phủ 2 khu (không còn 3): khu camera đang nhìn + khu kế phía đông (nếu camera ở khu cuối của bản đồ nhỏ thì lấy thêm khu phía tây).
Bán kính nổ mỗi quả bom = 1,5 × vòng nổ đạn Siêu Pháo (40 -> 60). Sát thương giữ 10.000."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label):
    global js
    assert js.count(old) == 1, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)
sub('dmg:B.dmg,splash:B.splash,arc:0})}c.n>=300', 'dmg:B.dmg,splash:B.splash*1.5,arc:0})}c.n>=300', 'bom: vòng nổ x1,5')
sub('let[a,b]=M5();mt.carpetAt(a,b)&&(yn.horn(),Pe(`Rải thảm: 300 quả bom càn quét từ X ${Math.round(a)} đến X ${Math.round(b)} (3 khu đang hiện trên mini map).`,!1,5e3))}',
    'let[a,b]=M5(),Z=ue.zones,nm="";if(Z&&Z.length){let i0=Z.findIndex(z=>z.x1>a+1),i1=Z.length-1-[...Z].reverse().findIndex(z=>z.x0<b-1);i0<0&&(i0=0);let c=Z.findIndex(z=>vt.cx<z.x1);c<0&&(c=Z.length-1);c=Math.max(i0,Math.min(i1,c));let p=c<i1?c:Math.max(i0,c-1),r=Math.min(i1,p+1);a=Z[p].x0,b=Z[r].x1,nm=p===r?Z[p].name:Z[p].name+" và "+Z[r].name}else b=Math.min(b,a+1800);'
    'mt.carpetAt(a,b)&&(yn.horn(),Pe(`Rải thảm: 300 quả bom, vòng nổ ${Math.round(oe.sieu_phao.splash*1.5)}, phủ 2 khu${nm?" "+nm:""} (X ${Math.round(a)} đến ${Math.round(b)}).`,!1,5e3))}', 'chọn 2 khu theo camera')
sub('300 quả bom càn quét 3 khu đang hiện trên mini map, mỗi quả nổ như đạn Siêu Pháo, dùng 1 lần rồi hồi 180 giây.',
    '300 quả bom càn quét 2 khu (khu camera đang nhìn và khu kế phía đông), mỗi quả sát thương như đạn Siêu Pháo, vòng nổ gấp 1,5 lần, dùng 1 lần rồi hồi 180 giây.', 'chữ tân thủ')
out = s[:a] + js + s[b:]
old = '<dt>8</dt><dd>rải thảm: 300 quả bom càn quét 3 khu đang hiện trên mini map, mỗi quả nổ như đạn Siêu Pháo (1 lần, hồi 180 giây)</dd>'
assert out.count(old) == 1
out = out.replace(old, '<dt>8</dt><dd>rải thảm: 300 quả bom càn quét 2 khu (khu camera đang nhìn và khu kế phía đông), sát thương như đạn Siêu Pháo, vòng nổ gấp 1,5 lần (1 lần, hồi 180 giây)</dd>'); print('ok chữ phím 8')
open(dst, 'w', encoding='utf-8').write(out); print('xong')
