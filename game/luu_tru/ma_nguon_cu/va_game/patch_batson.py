"""Đợt 19/12 12:22 (s -> t): <html vào> <html ra>
Ghép siêu chiến binh Bạt Sơn (gói Bat_Son_3D_Gan_Chieu: mô hình 111.784 tam giác, 13 chiêu, khung 60 Hz) vào game:
 - thả từ quỹ đạo, tối đa 1 con trong trận (phím 9), tự động hoàn toàn (13 chiêu tự chọn theo tình huống)
 - nạp GLB tự viết (bản nén không có GLTFLoader), nhúng GLB dạng base64 trong thẻ script thứ 6 (window.__BS)
 - lõi chiêu thức/va chạm là bản chuyển thể từ Bat_Son.mjs (đã kiểm tương đương), phần AI/di chuyển/né/đẩy nằm trong lớp Ki."""
import sys, os, json, base64, re
src, dst = sys.argv[1], sys.argv[2]
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'batson')
rd = lambda n: open(os.path.join(B, n), encoding='utf-8').read()
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label, n=1):
    global js
    assert js.count(old) == n, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)

# ---------- 1. bảng đơn vị ----------
STAT = 'bat_son:{name:"Bạt Sơn",sight:60,short:"Bạt Sơn",code:"Digit9",kind:"melee",squad:1,hp:64e3,speed:6,r:4,range:36,dmg:3e3,rof:1,splash:12,armor:.6,max:1,podDmg:12e3,stride:.2,h:20,cost:[1300,800,600]}'
sub('crush:4.5,cost:[260,160,120]}},_i=1.5,Lw=2,Iw=1.8,vm={', 'crush:4.5,cost:[260,160,120]},' + STAT + '},_i=1.5,Lw=2,Iw=1.8,vm={bat_son:20,', 'ee.bat_son + vm')
sub('dmg:Math.max(1500,Math.round(n*16/100)*100)}}', 'dmg:t&&t.podDmg||Math.max(1500,Math.round(n*16/100)*100)}}', 'ki: podDmg')
sub('phun_lua:"v",phong_khong:"a"', 'phun_lua:"v",bat_son:"v",phong_khong:"a"', 'SWG')

# ---------- 2. mã dùng chung: dữ liệu, lõi, bộ nạp ----------
for nm in ['BSD', 'BSA', 'BatSon', 'BS_S', 'BS_DMG', 'bsGlb', 'bsBuild', 'bsApply', 'bsLoadAsset', 'bsSample', 'bsMix']:
    assert not re.search(r'(?<![\w$])' + nm + r'(?![\w$])', js), ('trùng tên', nm)
data = rd('batson_data.json')
glb = open(os.path.join(B, 'Bat_Son_3D.glb'), 'rb').read()
GLOB = 'const BSD=' + data.strip() + ';const BS_DMG=5000;\n' + rd('core.js') + '\n' + rd('loader.js') + '\n' + rd('view.js') + '\n'
sub('function swHit(', GLOB + 'function swHit(', 'globals')

# ---------- 3. lớp mô phỏng Ki ----------
SIM = rd('sim.js')
sub('stepDefs(t){let e=this.map;', SIM + '\nstepDefs(t){let e=this.map;', 'sim methods')
sub('o=i.hp*this.mul(t,"hp"),a={id:this.nextId++', 'o=i.hp*this.mul(t,"hp"),a={id:this.nextId++', 'spawnDef (neo)')
sub('cls:i.cls,code:0};return dx(a),this.defs.push(a),a}', 'cls:i.cls,code:0};return dx(a),t==="bat_son"&&this.bsInit(a),this.defs.push(a),a}', 'spawnDef hook')
sub('let r=px(this,n,t);if(n.ghost>0', 'let r=px(this,n,t);if(n.bs&&r&&this.bsCancel(n),n.ghost>0', 'px cancel')
sub('let o=n.disarm>0&&!Ko(n)||n.jamT>0||this.weather.jammed(n)||this.weather.heat(n,n.cd>0,t);if(n.state==="move"){',
    'let o=n.disarm>0&&!Ko(n)||n.jamT>0||this.weather.jammed(n)||this.weather.heat(n,n.cd>0,t);if(n.type==="bat_son"&&this.stepBatSon(n,i,t,o))continue;if(n.state==="move"){', 'stepDefs hook')
sub('n.state==="board"){this.stepBoard(n,i,t);continue}', 'n.state==="board"){n.bs&&this.bsCancel(n);this.stepBoard(n,i,t);continue}', 'board cancel')
sub('dùng 1 lần rồi hồi 180 giây.`', 'dùng 1 lần rồi hồi 180 giây. Quân bài chủ lực là <b>Bạt Sơn</b> (phím <b>9</b>): siêu chiến binh cầm kiếm 13 chiêu, thả từ quỹ đạo, mỗi trận chỉ được một con, tự động tìm và săn chỉ huy bầy đàn, không đánh được quái bay.`', 'chữ tân thủ Bạt Sơn')
sub('engage(t,e,n,i){if(e.kind==="heal")', 'engage(t,e,n,i){if(t.type==="bat_son")return;if(e.kind==="heal")', 'engage bypass')
sub('canDrop(t){let e=ee[t];return e.cost.some((n,i)=>this.res[i]<n)?"Không đủ tài nguyên":this.defs.length',
    'canDrop(t){let e=ee[t];return e.cost.some((n,i)=>this.res[i]<n)?"Không đủ tài nguyên":e.max&&this.countUnit(t)>=e.max?"Bạt Sơn đã ra trận: mỗi trận chỉ được một siêu chiến binh":this.defs.length', 'canDrop max 1')
sub('hurt(t,e){for(let n of this.domes)', 'hurt(t,e){t.bs&&e>0&&t.bs.log.push([this.time,e]);for(let n of this.domes)', 'hurt log')
# né đòn: chiêu 12 khung 12-30 không dính đòn đánh ra của chỉ huy (vòng tròn báo <=24) và cú đập smash
sub('for(let u of ji(s,e,n,i))s.hurt(u,r*c*s.areaK(u)*', 'for(let u of ji(s,e,n,i)){if(u.bs&&u.bs.dodge>0&&i<=24){s.events.push({k:"bs_dodge",x:u.x,z:u.z});continue}s.hurt(u,r*c*s.areaK(u)*', 'bf dodge a')
sub('(l&&(u.type==="khien"||u.type==="xe_tang")?.7:1));for(let u of ac(s,e,n,i))s.hurt(u,r*c*(o.build||1))',
    '(l&&(u.type==="khien"||u.type==="xe_tang")?.7:1))}for(let u of ac(s,e,n,i))s.hurt(u,r*c*(o.build||1))', 'bf dodge b')
sub('At(r.x-n,r.z-i)-r.r<e.splash&&this.hurt(r,e.smash*t.dmg)});', 'At(r.x-n,r.z-i)-r.r<e.splash&&!(r.bs&&r.bs.dodge>0)&&this.hurt(r,e.smash*t.dmg)});', 'smash dodge')

# ---------- 4. dựng hình ----------
sub('nghien_cuu:Le};Object.assign(rn,qx(', 'nghien_cuu:Le,bat_son:()=>ut("rifle")};Object.assign(rn,qx(', 'rn placeholder')
sub('icon(t,e=112,n=!1){let i=this.renderer,r=this.baked[t]', 'icon(t,e=112,n=!1){if(t==="bat_son"&&BSA)return this.bsIcon(e);let i=this.renderer,r=this.baked[t]', 'icon branch')
sub('icon(t,e=112,n=!1){if(t==="bat_son"', rd('gf_methods.js') + 'icon(t,e=112,n=!1){if(t==="bat_son"', 'Gf methods')
sub('for(let M of t.defs){if(!u(M.x,M.z,8))continue;let et=this.rig[M.type]', 'this.bsShow=!1;for(let M of t.defs){if(!u(M.x,M.z,8))continue;if(M.type==="bat_son"){this.bsDraw(M,t,e,n);continue}let et=this.rig[M.type]', 'defs loop hook')
sub('M.hit>0&&ft()<e*8&&this.sparks(M.x,j+3,M.z,3,12,[4,1.4,.8],.7,.3)}for(let M of t.works){', 'M.hit>0&&ft()<e*8&&this.sparks(M.x,j+3,M.z,3,12,[4,1.4,.8],.7,.3)}this.bsEnd(e,n);for(let M of t.works){', 'defs loop end')
sub('ue.art=await sx(),xt("load").textContent="Đang dựng mô hình 3D…",await new Promise(e=>setTimeout(e,30)),vt=new Gf(hE,ue);',
    'ue.art=await sx(),xt("load").textContent="Đang dựng mô hình 3D…",await new Promise(e=>setTimeout(e,30)),await bsLoadAsset(),vt=new Gf(hE,ue);', 'startup await')
# sự kiện hình ảnh + chết
EV = ('case"bs_cast":{let h=e(t.x,t.z),hv=t.i===1||t.i===10||t.i===13||t.i===11;s.ring(t.x,t.z,4,hv?34:18,hv?.5:.32,hv?16764006:6738943,1.2),hv&&s.dustRing(t.x,t.z,10,10,.4),s.sparks(t.x,h+6,t.z,hv?10:5,16,[.8,2.2,4.4],.6,.4);return!0}'
      'case"bs_hit":{let h=e(t.x,t.z)+t.y;s.flash1(t.x,h,t.z,t.heavy?14:7,t.heavy?[3.4,2.2,1.2]:[1.2,2.4,4.4],.1),s.sparks(t.x,h,t.z,t.heavy?9:4,t.heavy?26:16,t.heavy?[4,2.4,1]:[1.2,2.6,4.8],.7,.4),t.heavy&&(s.jolt(t.x,t.z,t.big?.55:.35),s.dustRing(t.x,t.z,5,6,.4));return!0}'
      'case"bs_shove":{let h=e(t.x,t.z)+1;s.puff(t.x,h,t.z,t.r*.6,t.r*1.6,.7,.4,.5,t.dx*10,2,t.dz*10);return!0}'
      'case"bs_dust":{s.puff(t.x,e(t.x,t.z)+1,t.z,3,8,.8,.4,.5,(ft()-.5)*6,2,(ft()-.5)*6);return!0}'
      'case"bs_dodge":{s.flash1(t.x,e(t.x,t.z)+16,t.z,30,[.7,1.8,4.2],.25),s.ring(t.x,t.z,6,26,.4,6738943,1.4);return!0}'
      'case"bs_interrupt":{let h=e(t.x,t.z)+10;s.flash1(t.x,h,t.z,26,[3.8,3,1.2],.22),s.ring(t.x,t.z,4,30,.4,16764006,1.4);return!0}'
      'case"down":t.type==="bat_son"&&s.bsDie(t);return!1;')
sub('switch(iy(s,t),t.k){case"unleash":return!0;', 'switch(iy(s,t),t.k){' + EV + 'case"unleash":return!0;', 'view events')
sub('case"down":this.lost(e,n);break;case"flame":', 'case"bs_cast":t.i===1||t.i===10||t.i===13?this.hammer(e,n):this.drill(e,n);break;case"bs_hit":t.heavy?this.smash(e,n,!1):this.drill(e,n);break;case"bs_interrupt":this.hammer(e,n);break;case"bs_dodge":this.drill(e,n);break;case"down":this.lost(e,n);break;case"flame":', 'sfx events')

out = s[:a] + js + s[b:]
# ---------- 5. nhúng GLB ----------
tag = '<script>window.__BS="' + base64.b64encode(glb).decode() + '";</script>\n'
k = out.index('<script>(()=>{var k5=Object.defineProperty')
out = out[:k] + tag + out[k:]
open(dst, 'w', encoding='utf-8').write(out); print('xong', round(len(out) / 1e6, 1), 'MB')
