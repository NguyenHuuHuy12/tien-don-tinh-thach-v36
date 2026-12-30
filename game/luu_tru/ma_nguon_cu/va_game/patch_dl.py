"""Đợt 21:24 (18/12): <html vào> <html ra>
1) Tầm nhìn căn cứ = 2 x Trạm Quan Sát (100 -> 200).
2) Địa Long: chui đất chọn chỗ trồi lên đã nối với đường về căn cứ, ưu tiên cùng cao điểm với mục tiêu,
   và tự đào thoát khi bị kẹt."""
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


# 1. tầm nhìn căn cứ gấp đôi trạm quan sát (trạm quan sát sight:100)
assert js.count('quan_sat:{name:"Trạm Quan Sát",short:"Quan Sát",code:"Digit4",cost:[180,120,40],hp:2500,r:3,h:15,sight:100,') == 1
sub('var Dw=28,Uw=70,', 'var Dw=28,Uw=200,', 'tầm nhìn căn cứ')

# 2. hai hàm phụ cho Địa Long
helpers = (
    # chọn ô trồi lên: ô đứng được của lớp quái, có đường về căn cứ trong trường dòng chảy,
    # high = mục tiêu nằm trên cao điểm/dốc nên ưu tiên ô cao điểm gần mục tiêu
    'function hmDigExit(s,t,x,z,high,i){let m=s.map,F=s.fields.get(i.i*100+t.cls*10)?.f,'
    'good=(a,c,h)=>{if(!m.ok(a,c,t.cls))return!1;if(h){let k=m.codeAt(a,c);if(k!==8&&k!==9)return!1}'
    'if(!F)return!0;let d=m.local(F,a,c);return d<0||F.dir[d]>=0&&F.dist[d]!==65535},'
    'find=h=>{for(let r=0;r<=40;r++)for(let k=0,n=Math.max(1,r*8);k<n;k++){let g=k/n*Math.PI*2,a=x+Math.cos(g)*r,c=z+Math.sin(g)*r;'
    'if(good(a,c,h))return[(a|0)+.5,(c|0)+.5]}return null};'
    'return high&&find(!0)||find(!1)||m.nearestOk(x,z,t.cls,30)}'
    # đào thoát: đi theo trường dòng chảy khoảng 90 ô về phía căn cứ, rồi chọn ô trồi lên hợp lệ
    'function hmDigOut(s,t,i){let m=s.map,F=s.fields.get(i.i*100+t.cls*10)?.f||s.fields.get(i.i*100)?.f;if(!F)return null;'
    'let a=m.local(F,t.x,t.z);if(a<0)return null;'
    'if(F.dir[a]<0||F.dist[a]===65535){let b=1e9,w=-1;for(let r=2;r<=40;r+=2)for(let k=0;k<16;k++){let g=k/16*Math.PI*2,q=m.local(F,t.x+Math.cos(g)*r,t.z+Math.sin(g)*r);'
    'q>=0&&F.dist[q]!==65535&&F.dist[q]+r*5<b&&(b=F.dist[q]+r*5,w=q)}if(w<0)return null;a=w}'
    'for(let k=0;k<45;k++){let d=F.dir[a];if(d<0)break;a=a+am[d]*F.w+om[d]}'
    'return hmDigExit(s,t,(F.i0+a%F.w)*xn+xn/2,(a/F.w|0)*xn+xn/2,!1,i)}'
)
sub('function Jr(s,t,e,n,i,r,o,a=0){', helpers + 'function Jr(s,t,e,n,i,r,o,a=0){', 'hàm phụ')

# 2a. chỗ trồi lên của kỹ năng chui đất
sub('u=s.map.nearestOk(c,l,t.cls,30);if(u){t.sk.burrow=25,',
    'u=hmDigExit(s,t,c,l,o!==i&&[8,9].includes(s.map.codeAt(o.x,o.z)),i);if(u){t.sk.burrow=25,', 'chỗ trồi lên')

# 2b. tự thoát khi kẹt: cứ 2 giây đo quãng đã đi, dưới 25% quãng đi tự do trong 4 giây liền (đứng yên hoặc lắc qua lại) thì chui đất vòng ra
sub('t.sk.burrow=3}Jr(s,t,e,n,i,6,r)},s08(',
    't.sk.burrow=3}if(!Jr(s,t,e,n,i,6,r)){if(t.sw=(t.sw||0)+r,t.sw>=2){let o=t.wx===void 0?1e9:Be(t.x-t.wx,t.z-t.wz);'
    't.wx=t.x,t.wz=t.z,t.sw=0,t.stk=o<.25*t.speed*t.mult*2?(t.stk||0)+2:0;'
    'if(t.stk>=4&&t.gap<=0&&hs(t,i,s.baseR)>40){t.stk=-4;let a=hmDigOut(s,t,i);'
    'if(a){t.sk.burrow=25,t.under=!0,t.dig={x:a[0],z:a[1]},Qs(s,t,"Xuyên địa"),s.events.push({k:"bigslam",x:t.x,z:t.z,r:8});return}}}}else t.stk=0,t.sw=0},s08(',
    'thoát kẹt')

s = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(s)
print('xong', len(s))
