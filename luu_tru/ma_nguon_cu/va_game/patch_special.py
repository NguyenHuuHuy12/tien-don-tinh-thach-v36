"""Đợt 08:34 (19/12): <html vào> <html ra> — hạ chỉ số 8 quái đặc biệt (s04..s11) cho cân với phòng thủ chuẩn.
dk = hệ số nhân sát thương của mọi đòn và chiêu; shield = khiên; rof = giây giữa hai đòn (số lớn = bắn thưa)."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label):
    global js
    assert js.count(old) == 1, (label, js.count(old))
    js = js.replace(old, new)
    print('ok', label)
sub('s04:{name:"Vương Thạch",dk:6,hp:8e5,', 's04:{name:"Vương Thạch",dk:.8,hp:6e4,', 's04 máu+dk')
sub('dmg:650,range:75,rof:2,shield:4e5,command:65}', 'dmg:650,range:75,rof:2.6,shield:25e3,command:65}', 's04 khiên+nhịp')
sub('s05:{name:"Não Vực",dk:4,hp:1e5,', 's05:{name:"Não Vực",dk:2,hp:45e3,', 's05 máu+dk')
sub('dmg:300,range:90,rof:2.5,command:45}', 'dmg:300,range:80,rof:2.5,command:45}', 's05 tầm')
sub('s06:{name:"Liệp Giáp Thạch",dk:2.7,hp:4e5,', 's06:{name:"Liệp Giáp Thạch",dk:1.8,hp:16e4,', 's06 máu+dk')
sub('s07:{name:"Địa Long",dk:4,hp:4e5,', 's07:{name:"Địa Long",dk:1.5,hp:9e4,', 's07 máu+dk')
sub('s08:{name:"Thiên Não Thạch",dk:2,hp:2e5,', 's08:{name:"Thiên Não Thạch",dk:.4,hp:22e3,', 's08 máu+dk')
sub('dmg:1200,range:100,rof:3,command:50}', 'dmg:1200,range:100,rof:5,command:50}', 's08 nhịp')
sub('s09:{name:"Bào Tử Pháo",dk:1.4,hp:2e5,', 's09:{name:"Bào Tử Pháo",dk:1.4,hp:6e4,', 's09 máu')
sub('s10:{name:"Hỏa Độc Thạch",dk:1,hp:1e5,', 's10:{name:"Hỏa Độc Thạch",dk:1,hp:7e4,', 's10 máu')
sub('s11:{name:"Sơn Hoàng Thạch",dk:1.6,hp:8e5,', 's11:{name:"Sơn Hoàng Thạch",dk:.25,hp:9e4,', 's11 máu+dk')
sub('titan:!0,resist:.6,range:180,command:70}', 'titan:!0,resist:.6,range:150,command:70}', 's11 tầm')
open(dst, 'w', encoding='utf-8').write(s[:a] + js + s[b:])
print('xong')
