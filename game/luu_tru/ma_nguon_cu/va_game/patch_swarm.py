"""Đợt 23:00 (18/12): <html vào> <html ra>  — tích hợp hệ thống trí tuệ bầy đàn V3 (CLAUDE.md Elysion-9) vào V36.
Thu số liệu từng hướng -> chấm 6 điểm -> mỗi chủ chọn loài (build/cnt) -> khóa kế hoạch (đợt, hướng) -> đổi loài suất thường
-> gán chủ/nhóm/lệnh xuất phát -> chủ ra sân chỉ đổi lệnh. Không dùng triệu hồi của V2."""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import swarm_classify  # ghi compiled.json
src, dst = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
rules = json.load(open('/home/claude/v36/swarm/spec/rules.json', encoding='utf-8'))
comp = json.load(open('/home/claude/v36/swarm/work/compiled.json', encoding='utf-8'))

# --- rà soát tay một số lệnh mà bộ phân loại từ khóa hiểu chưa sát ---
POV = {  # (chủ i, mối đe dọa j, loài k)
 (0,0,7): [['D','xa','L',None]], (0,0,2): [['S','in',None,None]], (0,1,0): [['D',None,None,None]], (0,5,0): [['D',None,None,None]],
 (1,1,0): [['D','in',None,None]], (1,1,1): [['H',None,None,'cast'],['S','art',None,None]], (1,3,7): [['D','tw',None,None]],
 (2,0,6): [['H',None,None,'clump'],['S','sua',None,None]], (2,2,4): [['H',None,None,'stop'],['S','vh',None,None]],
 (3,1,3): [['H',None,None,'cast'],['P',None,None,None]], (3,2,6): [['H',None,None,'cast'],['S','vh',None,None]], (3,5,0): [['D',None,None,None]],
 (5,0,8): [['S','in',None,None]], (5,1,3): [['S','art',None,None]], (5,2,6): [['H',None,None,'mine'],['S','vh',None,None]],
 (6,0,6): [['H',None,None,'cast'],['P',None,None,None]], (6,2,4): [['S','vh',None,None]], (7,4,1): [['S','aa',None,None]],
}
ROV = {(0,0): [['D','tw',None,None]], (0,2): [['S','in',None,None]], (3,0): [['S','as',None,None]]}
OP = {}
for idx, orders in enumerate(comp['P']):
    i, j = divmod(idx, 6)
    OP[idx] = {k: [POV.get((i, j, int(k)), st), txt] for k, (st, txt) in orders.items()}
OR = [[[ROV.get((i, k), st), txt] for k, (st, txt) in enumerate(row)] for i, row in enumerate(comp['R'])]
P3 = [[int(s.split()[0]) for s in row[:3]] for row in rules['P']]
SWD = {'W': rules['W'], 'cap': rules['cap'], 'P3': P3, 'OP': OP, 'OR': OR, 'FB': comp['F']}
module = open(os.path.join(HERE, 'swarm_core.js'), encoding='utf-8').read().replace('@@SWD@@', json.dumps(SWD, ensure_ascii=False, separators=(',', ':')))

s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty')
b = s.index('</script>', a)
js = s[a:b]


def sub(old, new, label, count=1):
    global js
    n = js.count(old)
    assert n == count, f'{label}: tìm thấy {n} chỗ, cần {count}'
    js = js.replace(old, new)


# 1. gắn mô-đun bầy đàn + nhịp 0,5 giây
sub('function wx(s,t){if(s.cmdT-=t,s.cmdT>0)return;s.cmdT=.5;', module + 'function wx(s,t){if(s.cmdT-=t,s.cmdT>0)return;s.cmdT=.5;swTick(s);', 'mô-đun + nhịp')
# 2. bỏ "Vương ghi đè hàng loạt"
sub('for(let n of e)if(n.type==="s04")for(let i of e)i!==n&&!(i.focus?.until>s.time)&&ls(i.x-n.x,i.z-n.z)<100&&(i.intent=n.intent);', '', 'bỏ Vương ghi đè')
# 3. bỏ nhánh tự bỏ chủ theo khoảng cách và nhánh liên kết lại: quân tự do chỉ được nhận một lần (độ phù hợp, khoảng cách, ID)
ia = js.index('function wx(s,t){'); ib = js.index('function Sx(s,t,e,n){')
seg = js[ia:ib]
assert seg.endswith('n.linkT=s.time)}}}'), 'đuôi wx'
k0 = seg.index('if(e.length)for(let n of s.mons){let i=s.mon[n.type];')
js = js[:ia] + seg[:k0] + 'e.length&&swLink(s,e)}}' + js[ib:]
# 4. chủ chết: mọi quân trực thuộc tê liệt đúng 2 giây kể cả ngoài bán kính
ia = js.index('function Ex(s,t){'); ib = js.index('var eo=Math.hypot,zw=Math.PI*2')
js = js[:ia] + 'function Ex(s,t){swDeath(s,t)}' + js[ib:]
# 5. suất xếp hàng mang số đợt phát sinh
old_push = 'dmg:tt?tt[1]:ot?1:v,v:B<S?2:B<S+.3?1:0,x:st.x-(ht?12:1)-this.rnd()*18,z:st.z+(this.rnd()-.5)*(ht?24:14)})'
sub(old_push, old_push[:-2] + ',w:t})', 'đánh số đợt vào suất')
# 6. khóa kế hoạch ngay trước khi sắp hàng đợi (nhịp RNG không đổi)
sub('this.queue.sort((j,K)=>j.t-K.t),this.events.push({k:"wave"', 'swPlan(this,t),this.queue.sort((j,K)=>j.t-K.t),this.events.push({k:"wave"', 'khóa kế hoạch')
# 7. quái ra khỏi hàng đợi nhận số đợt, chủ, nhóm, lệnh xuất phát
sub('this.spawnMon(e.type,e.x,e.z,e.tb,e.hp,e.dmg,e.final,e.v)}', '{let d_=this.spawnMon(e.type,e.x,e.z,e.tb,e.hp,e.dmg,e.final,e.v);d_&&swSpawn(this,d_,e)}}', 'gán chủ khi ra quân')
sub('jit:0,ja:0};return this.mons.push(d)', 'jit:0,ja:0,swv:this.wave};return this.mons.push(d),t==="spore"&&swMine(this,d,"l")', 'gắn đợt cho quái + mìn phóng')
# 8. đo sát thương thực lên quái
sub('t.hp-=e,e}spawnDef(', 't.hp-=e,n?.src&&swHit(this,t,e,n),e}spawnDef(', 'đo sát thương')
# 9. ghi nhận nguồn từng bị phát hiện
sub('r.tu=_;let E=!1;', 'r.tu=_,_&&swDet(this,r,_);let E=!1;', 'dấu phát hiện')
# 10. quái có lệnh thì làm theo lệnh (thay nhánh Sx tự chuyển mục tiêu gần)
sub('r.cmd&&(h=Sx(this,r,o,c),h?.u&&(c=h.u,h=null))', 'r.ord&&(h=swNav(this,r,o,c),h?.u&&(c=h.u,h=null))', 'thi hành lệnh')
# 11. sự kiện kỹ năng: thi triển xong, móc trượt, hầm mất, mìn bị chặn
sub('c.run(),s.events.push({k:"unleash"', 'c.run(),swCast(s,t),s.events.push({k:"unleash"', 'sự kiện thi triển')
sub('if(c.hp<=0||Be(c.x-t.x,c.z-t.z)>66||!s.map.line(t.x,t.z,c.x,c.z))return;', 'if(c.hp<=0||Be(c.x-t.x,c.z-t.z)>66||!s.map.line(t.x,t.z,c.x,c.z))return swMiss(s,t);', 'móc trượt')
sub('Mx(i.type)&&Ex(this,i)', 'Mx(i.type)&&Ex(this,i),i.type==="tunnel"&&swTun(this,i)', 'hầm mất')
sub('let r=this.heads.get(t.owner);r&&(r.shot=(r.shot||0)+1)', 'swMine(this,t,"k");let r=this.heads.get(t.owner);r&&(r.shot=(r.shot||0)+1)', 'mìn bị chặn')

s = s[:a] + js + s[b:]
open(dst, 'w', encoding='utf-8').write(s)
print('xong', len(s), 'mô-đun', len(module))
