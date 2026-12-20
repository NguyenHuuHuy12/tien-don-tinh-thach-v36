"""Đợt 19/12 11:52 (r -> s): <html vào> <html ra>
Hạ một Boss (b01..b04) trong trận thật: mọi quái trên bản đồ tan biến (trừ ổ quái cố định và công trình quái tĩnh), hàng chờ sinh quái bị xóa,
bẫy và vùng nguy hiểm của Boss biến mất, rồi nghỉ đúng 120 giây (cảnh báo vẫn báo trước 60 giây) mới tới đợt kế.
Đợt cuối cùng (wave >= total) không xóa, để còn đánh Chúa Tinh Thạch cuối. Chỉ bật ở trận thật (tùy chọn clearOnBoss), không bật ở tân thủ, trình diễn, thư viện mô hình."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label):
    global js
    assert js.count(old) == 1, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)
sub('{sight:i=!0,weather:r="off",stock:o="vua",diff:a=1}={}){this.diff=a,', '{sight:i=!0,weather:r="off",stock:o="vua",diff:a=1,clearOnBoss:CB=!1}={}){this.clearOnBoss=CB,this.clearNow=!1,this.diff=a,', 'tùy chọn clearOnBoss')
sub('stock:e,diff:Cc})', 'stock:e,diff:Cc,clearOnBoss:!0})', 'bật ở trận thật')
sub('reward:o,tier:this.tier})', 'reward:o,tier:this.tier,rest:this.clearOnBoss&&this.wave<this.total?120:0,next:this.wave+1})', 'sự kiện bossdown mang nghỉ')
sub('this.tele.length=0}if(i.type==="wall"&&this.dropWall(i)', 'this.tele.length=0,this.clearOnBoss&&this.wave<this.total&&(this.clearNow=!0)}if(i.type==="wall"&&this.dropWall(i)', 'đánh dấu xóa')
sub('for(let[i,r,o,a]of e)this.spawnMon("bo",i,r,o,1.3,a);let n=!1;', 'for(let[i,r,o,a]of e)this.spawnMon("bo",i,r,o,1.3,a);this.clearNow&&(this.clearNow=!1,this.vanishAll());let n=!1;', 'gọi xóa sau khi cull')
sub('burst(t,e){let{r:n,dmg:i}=e.boom;', 'vanishAll(){let L=this.mons.filter(m=>!m.den&&!m.gone&&!Nt[m.type].static),st=Math.max(1,Math.ceil(L.length/100));L.forEach((m,i)=>{m.hp=0,m.gone=!0,i%st===0&&this.events.push({k:"vanish",x:m.x,z:m.z,r:m.r||3,alt:m.alt||0})}),this.mons=this.mons.filter(m=>!m.gone),this.queue.length=0,this.hazards.length=0,this.gravity.length=0,this.tele.length=0;for(let m of this.walls)m.t=m.dur;for(let m of this.raised)m.t=m.dur;this.timeToWave=120,this.warned=!1}burst(t,e){let{r:n,dmg:i}=e.boom;', 'hàm vanishAll')
# giao diện: thông báo
sub('case"bossdown":t(`Đã hạ ${N.name}! Thưởng ${N.reward.join(" · ")} tài nguyên. Công nghệ bậc ${oo[N.tier]} đã mở.`,!1,9e3);break;',
    'case"bossdown":t(`Đã hạ ${N.name}! Thưởng ${N.reward.join(" · ")} tài nguyên. Công nghệ bậc ${oo[N.tier]} đã mở.${N.rest?` Quái còn lại trên bản đồ tan biến, nghỉ ${N.rest/60} phút trước đợt ${N.next}.`:""}`,!1,1e4);break;', 'thông báo hạ boss')
# hiệu ứng tan biến
sub('switch(t.k){case"shot":{let[a,c]=o(3.51,-.425)',
    'switch(t.k){case"vanish":{let h=e(t.x,t.z)+Math.max(2,(t.r||3)*.8)+(t.alt||0);this.flash1(t.x,h,t.z,(t.r||3)*3,[.9,1.7,3.6],.5),n||(this.sparks(t.x,h,t.z,5,12,[.8,1.6,3.8],.9,.5),this.puff(t.x,h,t.z,(t.r||3)*.7,(t.r||3)*2,.9,.6,.45,0,1.5,0));break}case"shot":{let[a,c]=o(3.51,-.425)', 'hiệu ứng tan biến')
sub('đông gấp 1,5</b> đợt trước. Sẵn sàng thì bấm <b>Gọi đợt ngay</b>', 'đông gấp 1,5</b> đợt trước. Hạ một <b>Boss</b> thì quái còn lại tan biến và bạn được <b>nghỉ 2 phút</b> trước đợt kế. Sẵn sàng thì bấm <b>Gọi đợt ngay</b>', 'chữ tân thủ')
out = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(out); print('xong')
