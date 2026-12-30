"""Đợt 22:10 (18/12): <html vào> <html ra>
1) Quân ta không còn kẹt "đi tại chỗ": khi bước đi bị chặn (mép vách, ô hẹp) tự chọn hướng khác theo trường dòng chảy.
2) Bỏ vầng sáng xanh dưới chân quân ta và viền sáng xanh quanh thân quân ta.
3) Bỏ toàn bộ bóng đổ (bóng tròn dưới chân quân, quái, công trình, khoang đổ bộ)."""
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


# 1. bước đi có chặn thì tìm hướng khác; hết đường thì chui lách như lớp 0 trong 2 giây
move_smart = (
    'moveSmart(t,h,d){let r=this.map,x0=t.x,z0=t.z;'
    'if(t.adD>0&&t.ad){h[0]=t.ad[0];h[1]=t.ad[1];t.adD-=d}'
    'this.move(t,h[0],h[1],d);'
    'if(d>.02&&At(t.x-x0,t.z-z0)<d*.35&&t.field){'
    'let c=t.cls&&!(t.squeeze>0)&&r.ok(x0,z0,t.cls)?t.cls:0,F=t.field,L=Math.max(3,t.r*1.4),best=null,bs=1e18,N=Math.ceil(L/.5);'
    'for(let k=0;k<16;k++){let an=k*Math.PI/8,ux=Math.cos(an),uz=Math.sin(an),ok=!0;'
    'for(let q=1;q<=N;q++)if(!r.ok(x0+ux*q*.5,z0+uz*q*.5,c)){ok=!1;break}'
    'if(!ok)continue;'
    'let sc=((t.dm||t.atO)&&t.slot?At(x0+ux*(L+3)-t.slot[0],z0+uz*(L+3)-t.slot[1]):r.distAt(F,x0+ux*(L+3),z0+uz*(L+3)))+(1-(ux*h[0]+uz*h[1]))*4;'
    'sc<bs&&(bs=sc,best=[ux,uz])}'
    'if(best){t.ad=best;t.adD=Math.max(8,t.r*3);h[0]=best[0];h[1]=best[1];this.move(t,best[0],best[1],d)}'
    'if(c&&At(t.x-x0,t.z-z0)<d*.35){t.squeeze=2;t.adD=0;this.move(t,h[0],h[1],d)}}}'
)
clear_line = (
    'clearLine(n){let e=this.map,c=e.ok(n.x,n.z,n.cls)?n.cls:0,x=n.slot[0]-n.x,z=n.slot[1]-n.z,l=At(x,z)||1,px=-z/l*1.2,pz=x/l*1.2;'
    'return e.line(n.x,n.z,n.slot[0],n.slot[1],c)&&e.line(n.x+px,n.z+pz,n.slot[0]+px,n.slot[1]+pz,c)&&e.line(n.x-px,n.z-pz,n.slot[0]-px,n.slot[1]-pz,c)}'
)
sub('r.ok(t.x,a,c)&&(t.z=a)}spike(t,e,n,i){', 'r.ok(t.x,a,c)&&(t.z=a)}' + move_smart + clear_line + 'spike(t,e,n,i){', 'hàm moveSmart')
sub('this.move(n,h[0],h[1],Math.min(l,i.speed*this.mul(n.type,"spd")', 'this.moveSmart(n,h,Math.min(l,i.speed*this.mul(n.type,"spd")', 'gọi moveSmart')
# bộ đếm squeeze của quân ta (quái đã có sẵn)
sub('if(n.ghost>0&&(n.ghost-=t),n.cd>0&&', 'if(n.ghost>0&&(n.ghost-=t),n.squeeze>0&&(n.squeeze-=t),n.cd>0&&', 'đếm squeeze')

# 1b. dao động ở ranh giới 55 đơn vị quanh điểm đích: trong 55 thì đi thẳng tới chỗ đứng (ở xa tâm), ra ngoài 55 lại theo dòng chảy
#     về tâm, rồi vào lại... Cho đi thẳng thì giữ chế độ đó (n.dm) chừng nào đường thẳng còn thông; lệnh mới đặt lại.
sub('let h=(l<9||At(n.x-n.field.x,n.z-n.field.z)<55)&&e.line(n.x,n.z,n.slot[0],n.slot[1],e.ok(n.x,n.z,n.cls)?n.cls:0)?[a/l,c/l]:e.steer(n.field,n.x,n.z);',
    'let dm=(l<9||n.dm||At(n.x-n.field.x,n.z-n.field.z)<55)&&this.clearLine(n);n.dm=dm;'
    'let ox=n.field.x-n.x,oz=n.field.z-n.z,od=At(ox,oz);!dm&&od<=1.5&&(n.atO=!0);'
    'let h=dm||n.atO?[a/l,c/l]:od<7?[ox/od,oz/od]:e.steer(n.field,n.x,n.z);',
    'đi thẳng có nhớ')
sub('h.slot=m,h.field=p,h.state="move",h.target=null,h.stuck=0,', 'h.slot=m,h.field=p,h.state="move",h.target=null,h.dm=!1,h.atO=!1,h.ad=null,h.adD=0,h.stuck=0,', 'đặt lại khi có lệnh mới')

# 2. bỏ vầng sáng xanh dưới chân quân ta (giữ cho công trình, căn cứ, khoang đổ bộ)
sub('this.shadows.push(b(M.x,M.z,M.r*1.45)),this.halos.push(b(M.x,M.z,M.r*1.55,j+.34),m.setRGB(.006,.075,.125));let[Q,ot]=this.unitClip(M,t)',
    'let[Q,ot]=this.unitClip(M,t)', 'vầng sáng quân ta')

# 2b. bỏ viền sáng xanh bao quanh quân ta (lớp 1 của hiệu ứng viền): chỉ còn cho công trình, căn cứ, khoang đổ bộ
sub('for(let d of p.meshes)d&&d.layers.enable(Nt[h]?2:1);', 'for(let d of p.meshes)d&&(Nt[h]?d.layers.enable(2):ee[h]||d.layers.enable(1));', 'viền xanh quân ta')

# 3. bỏ bóng tròn: bộ vẽ bóng không nhận thêm bóng nào
sub('depthWrite:!1}),2500,1),this.debris=', 'depthWrite:!1}),2500,1),this.shadows.push=()=>{},this.debris=', 'bóng tròn')

s = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(s)
print('xong', len(s))
