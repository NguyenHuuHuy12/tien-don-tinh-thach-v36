"""Đợt 08:03 (19/12): <html vào> <html ra> — đợt đầu giữ 3 phút chuẩn bị, các đợt sau cách nhau 1 phút (eS 180 -> 60)."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
old = 'var tS=180,eS=180,nS=60,'
assert js.count(old) == 1
js = js.replace(old, 'var tS=180,eS=60,nS=60,')
open(dst, 'w', encoding='utf-8').write(s[:a] + js + s[b:])
print('xong')
