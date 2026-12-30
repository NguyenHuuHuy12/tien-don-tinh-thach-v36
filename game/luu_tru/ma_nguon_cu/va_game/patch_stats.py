"""Đợt 00:33 (19/12): <html vào> <html ra> — chỉnh chỉ số theo yêu cầu.
1) Pháo Siêu Trọng: sát thương 10000, tầm bắn 200.
2) Trụ Phòng Thủ: sát thương 176, tầm bắn 60, nhịp bắn 0,5 giây.
3) Xe Tên Lửa: bán kính nổ x1,5 (6,5 -> 9,75), 300 sát thương mỗi quả, 16 quả mỗi loạt.
4) Pháo kích: 30 quả (đã sẵn 30), vòng nổ mỗi quả giữ nguyên (18), 20000 sát thương mỗi quả.
5) Tầm nhìn của mọi đơn vị (quân, không tính công trình/căn cứ) +10.
6) Thợ Sửa (lính sửa) chỉ sửa một mục tiêu trong một lúc (giữ mục tiêu tới khi đầy máu hoặc ra khỏi tầm).
7) Tên lửa vai của Pháo Thủ: 300 mỗi viên.
8) Xe Tăng: sát thương 600."""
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


# 1. Pháo Siêu Trọng
sub('sight:70,range:180,minRange:30,dmg:2e3,splash:20,rof:12,max:2,enabled:!0}',
    'sight:70,range:200,minRange:30,dmg:1e4,splash:20,rof:12,max:2,enabled:!0}', 'siêu pháo')

# 2. Trụ Phòng Thủ
sub('sight:66,range:55,dmg:160,rof:.8,max:8,enabled:!0}',
    'sight:66,range:60,dmg:176,rof:.5,max:8,enabled:!0}', 'trụ')

# 3. Xe Tên Lửa: 300 sát thương, nổ x1,5, 16 quả
sub('dmg:260,splash:6.5,rof:12,salvo:12,spread:15',
    'dmg:300,splash:9.75,rof:12,salvo:16,spread:15', 'xe tên lửa')
sub('loạt 12 quả rải thảm', 'loạt 16 quả rải thảm', 'chữ giới thiệu xe tên lửa')
sub('Xe tên lửa bắn loạt 12 quả', 'Xe tên lửa bắn loạt 16 quả', 'tên màn trình diễn xe tên lửa')

# 4. Pháo kích: mỗi quả 20000 (30 quả, vòng nổ 18 giữ nguyên)
sub('t:0,T:.55,dmg:1400,splash:18,arc:0}', 't:0,T:.55,dmg:2e4,splash:18,arc:0}', 'pháo kích')

# 5. tầm nhìn quân +10 (28 là mặc định Dw khi thiếu giá trị; Dw chưa gán tại thời điểm chạy vòng này)
sub('for(let[s,t]of Object.entries(ee))t.cls=hm(t.r),',
    'for(let[s,t]of Object.entries(ee))t.sight=(t.sight||28)+10,t.cls=hm(t.r),', 'tầm nhìn quân')

# 6. Thợ Sửa: một mục tiêu một lúc
old_heal = ('this.dhash.each(t.x,t.z,e.range+40,u=>{if(u===t||u.hp>=u.max||u.rad)return;'
            'let h=At(u.x-t.x,u.z-t.z)-u.r,p=u.hp/u.max;'
            'h<=e.range?(u.hp=Math.min(u.max,u.hp+e.dmg*e.rof*(u.r>2?2:1)*l*this.weather.healK(u)),'
            'c++<3&&this.events.push({k:"heal",unit:1,x:t.x,z:t.z,tx:u.x,tz:u.z})):'
            'h<e.range+30&&p<a&&(a=p,o=u)});'
            'for(let u of this.bases)u.hp<u.max&&At(u.x-t.x,u.z-t.z)-kn<=e.range&&'
            '(u.hp=Math.min(u.max,u.hp+90*e.rof*l),c++,'
            'this.events.push({k:"heal",unit:1,x:t.x,z:t.z,tx:u.x,tz:u.z}));')
new_heal = ('let H=null,hb=!1,hq=9;'
            'this.dhash.each(t.x,t.z,e.range+40,u=>{if(u===t||u.hp>=u.max||u.rad)return;'
            'let h=At(u.x-t.x,u.z-t.z)-u.r,p=u.hp/u.max;'
            'if(h<=e.range){let q=u===t.rep?p-.5:p;q<hq&&(hq=q,H=u,hb=!1)}'
            'else h<e.range+30&&p<a&&(a=p,o=u)});'
            'for(let u of this.bases)if(u.hp<u.max&&At(u.x-t.x,u.z-t.z)-kn<=e.range){'
            'let p=u.hp/u.max,q=u===t.rep?p-.5:p;q<hq&&(hq=q,H=u,hb=!0)}'
            'if(H){t.rep=H;c=1;'
            'H.hp=Math.min(H.max,H.hp+(hb?90*e.rof*l:e.dmg*e.rof*(H.r>2?2:1)*l*this.weather.healK(H)));'
            'this.events.push({k:"heal",unit:1,x:t.x,z:t.z,tx:H.x,tz:H.z})}else t.rep=null;')
sub(old_heal, new_heal, 'Thợ Sửa một mục tiêu')

# 7. tên lửa vai Pháo Thủ 300 mỗi viên
sub('dmg:220*this.mul(t.type,"dmg"),splash:5,arc:6,src:t', 'dmg:300*this.mul(t.type,"dmg"),splash:5,arc:6,src:t', 'tên lửa Pháo Thủ')

# 8. Xe Tăng 600
sub('squad:1,hp:8e3,speed:2.4,r:6.2,range:66,dmg:520,', 'squad:1,hp:8e3,speed:2.4,r:6.2,range:66,dmg:600,', 'xe tăng')

s = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(s)
print('xong', len(s))
