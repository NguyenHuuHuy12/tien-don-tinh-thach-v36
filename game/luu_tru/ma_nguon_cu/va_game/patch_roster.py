"""Đợt 09:19 (19/12): <html vào> <html ra> — quái đặc biệt mỗi đợt không còn chọn ngẫu nhiên (hay trùng loại).
Đợt t có (t-4) con, loại theo vòng fm = s04..s10: con thứ j của đợt là fm[(t-5-j) mod 7].
=> mỗi đợt luôn có 1 loại MỚI (fm[(t-5) mod 7]) cộng các loại đã ra trước đó, đủ 7 loại rồi mới lặp lại.
Sơn Hoàng Thạch (s11) giữ nguyên luật riêng từ đợt 14."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
old = 'for(let j=0;j<et;j++)E(fm[this.rnd()*fm.length|0],j,8,!0);'
new = 'for(let j=0;j<et;j++)E(fm[((t-5-j)%fm.length+fm.length)%fm.length],j,8,!0);'
assert js.count(old) == 1, js.count(old)
js = js.replace(old, new)
open(dst, 'w', encoding='utf-8').write(s[:a] + js + s[b:])
print('xong')
