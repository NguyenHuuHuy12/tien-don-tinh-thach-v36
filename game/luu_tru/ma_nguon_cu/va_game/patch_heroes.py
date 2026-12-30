"""Đợt 19/12 16:55 (u -> v): <html vào> <html ra>
Thêm hai siêu chiến binh dựng 3D theo ảnh mẫu (thả từ quỹ đạo, tối đa 1 mỗi loại, hoàn toàn tự động):
 - Hỏa Ngục (phím 0): hai súng phun lửa, 4 chiêu (Phun Lửa Kép, Quét Lửa, Biển Lửa, Bùng Nổ Bình Nhiên Liệu)
 - Tiêu Dung (phím -): súng trường ống ngắm + bệ phóng lựu sinh học, 3 chiêu + bắn thường (Loạt Xuyên Giáp, Lựu Đạn Sinh Học, Mưa Axit)
 mô hình: GLB tự dựng (heroes/*.mjs) nén gzip + base64 trong thẻ script `window.__HR`; chuyển động tạo dáng theo thủ tục."""
import sys, os, re, gzip, base64
src, dst = sys.argv[1], sys.argv[2]
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heroes2'); G = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heroes', 'out')
rd = lambda n: open(os.path.join(H, n), encoding='utf-8').read()
s = open(src, encoding='utf-8').read()
a = s.index('(()=>{var k5=Object.defineProperty'); b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label, n=1):
    global js
    assert js.count(old) == n, (label, js.count(old))
    js = js.replace(old, new); print('ok', label)

STAT = ('hoa_nguc:{name:"Hỏa Ngục",sight:60,short:"Hỏa Ngục",code:"Digit0",kind:"melee",squad:1,hp:52e3,speed:5.5,r:4,range:48,dmg:650,rof:.1,splash:12,armor:.6,max:1,podDmg:11e3,stride:.2,h:20,cost:[1100,700,700]},'
        'tieu_dung:{name:"Tiêu Dung",sight:70,short:"Tiêu Dung",code:"Minus",kind:"melee",squad:1,hp:42e3,speed:5.8,r:4,range:100,dmg:900,rof:.42,splash:12,armor:.65,max:1,podDmg:10e3,stride:.2,h:20,cost:[1000,900,600]}')
sub('cost:[1300,800,600]}},_i=1.5', 'cost:[1300,800,600]},' + STAT + '},_i=1.5', 'ee heroes')
sub('vm={bat_son:20,', 'vm={bat_son:20,hoa_nguc:20,tieu_dung:20,', 'vm heroes')
sub('bat_son:"v",phong_khong:"a"', 'bat_son:"v",hoa_nguc:"v",tieu_dung:"v",phong_khong:"a"', 'SWG')
sub('jy=s=>s.replace(/^(Key|Digit)/,"")', 'jy=s=>s.replace(/^(Key|Digit)/,"").replace("Minus","-")', 'jy minus')
for nm in ['HRA', 'HRD', 'HRS', 'hrLoadAssets', 'hrPoseHero', 'hrSetup', 'HRQ', 'HRV', 'HRM', 'hrQ', 'hrClamp', 'hrAng', 'hrSm', 'hrRot', 'hrMove', 'hrBody', 'hrArms', 'hrPos', 'HR_A', 'HR_S', 'HR_AX', 'HR_B', 'HR_HL', 'HR_FORE', 'HR_NAMES', 'HR_LOADED', 'hrGrunge', 'hrUnpack']:
    assert not re.search(r'(?<![\w$])' + nm + r'(?![\w$])', js), ('trùng tên', nm)
sub('J.images.map(', '(J.images||[]).map(', 'loader: không ảnh')
sub('of g.json.animations)', 'of (g.json.animations||[]))', 'loader: không clip')
GLOB = rd('hr_glob.js') + '\n' + rd('hr_pose.js') + '\n' + rd('bs_pauld.js') + '\n'
assert 'bsPauld' not in js
sub('for (const m of BSA.mats) { m.envMapIntensity = .85 }', 'for (const m of BSA.mats) { m.envMapIntensity = .85 }; await bsPauldInit(BSA);', 'giáp vai: nạp')
sub('b.scale.set(pose[o + 7], pose[o + 8], pose[o + 9]); }\n}', 'b.scale.set(pose[o + 7], pose[o + 8], pose[o + 9]); }\n  if (model.pa) bsPauldPose(model);\n}', 'giáp vai: tạo dáng')
sub('(this.damage(n,e.dps*this.fireT),n.hp>0&&(n.burnT=Math.max(n.burnT||0,mm)))', '(this.damage(n,e.dps*this.fireT),n.hp>0&&!(e.nb&&Nt[n.type].special)&&(n.burnT=Math.max(n.burnT||0,mm)))', 'vùng lửa của hero không đốt chỉ huy')
sub('function swHit(', GLOB + 'function swHit(', 'globals')
sub('stepDefs(t){let e=this.map;', rd('hr_sim.js') + '\nstepDefs(t){let e=this.map;', 'sim methods')
sub('cls:i.cls,code:0};return dx(a),t==="bat_son"&&this.bsInit(a),this.defs.push(a),a}', 'cls:i.cls,code:0};return dx(a),t==="bat_son"&&this.bsInit(a),HRD[t]&&this.hrInit(a),this.defs.push(a),a}', 'spawnDef hook')
sub('if(n.type==="bat_son"&&this.stepBatSon(n,i,t,o))continue;', 'if(n.type==="bat_son"&&this.stepBatSon(n,i,t,o))continue;if(n.hr&&this.stepHero(n,i,t,o))continue;', 'stepDefs hook')
sub('engage(t,e,n,i){if(t.type==="bat_son")return;', 'engage(t,e,n,i){if(t.type==="bat_son"||t.hr)return;', 'engage bypass')
sub('stepZones(t){', 'stepZones(t){(this.hrPend||this.hrPools)&&this.hrZones(t);', 'stepZones hook')
sub('"Bạt Sơn đã ra trận: mỗi trận chỉ được một siêu chiến binh"', '(e.name+" đã ra trận: mỗi trận chỉ được một siêu chiến binh")', 'canDrop msg')
sub('bat_son:()=>ut("rifle")}', 'bat_son:()=>ut("rifle"),hoa_nguc:()=>ut("rifle"),tieu_dung:()=>ut("rifle")}', 'rn placeholder')
sub('icon(t,e=112,n=!1){if(t==="bat_son"', rd('hr_gf.js') + 'icon(t,e=112,n=!1){if(HRA[t])return this.hrIcon(t,e);if(t==="bat_son"', 'Gf methods + icon')
sub('if(M.type==="bat_son"){this.bsDraw(M,t,e,n);continue}', 'if(M.type==="bat_son"){this.bsDraw(M,t,e,n);continue}if(M.hr){this.hrDraw(M,t,e,n);continue}', 'draw hook')
sub('this.bsEnd(e,n);for(let M of t.works)', 'this.bsEnd(e,n),this.hrEnd(e,n);for(let M of t.works)', 'end hook')
sub('await bsLoadAsset(),vt=new Gf', 'await bsLoadAsset(),await hrLoadAssets(),vt=new Gf', 'startup await')
sub('case"down":t.type==="bat_son"&&s.bsDie(t);return!1;', 'case"hr_shot":case"hr_gren":case"hr_boom":case"hr_cast":return s.hrEvent(t,e);case"hr_flame":return!0;case"down":t.type==="bat_son"&&s.bsDie(t);(t.type==="hoa_nguc"||t.type==="tieu_dung")&&s.hrDie(t);return!1;', 'view events')
sub('case"bs_cast":t.i===1||t.i===10||t.i===13?this.hammer(e,n):this.drill(e,n);break;',
    'case"bs_cast":t.i===1||t.i===10||t.i===13?this.hammer(e,n):this.drill(e,n);break;case"hr_flame":this.flamer(e,n);break;case"hr_shot":this.rifle(e,n);break;case"hr_gren":this.spit(e,n);break;case"hr_boom":this.explosion(e,n,t.kind==="nova"?3:t.kind==="bio"?1:2);break;case"hr_cast":break;', 'sfx events')

out = s[:a] + js + s[b:]
glb = {k: base64.b64encode(gzip.compress(open(os.path.join(G, f), 'rb').read(), 9)).decode() for k, f in (('hoa_nguc', 'inferno.glb'), ('tieu_dung', 'marine.glb'))}
BP = base64.b64encode(open(os.path.join(G, 'bs_pauld.json.gz'), 'rb').read()).decode()
tag = '<script>window.__HR={' + ','.join('"%s":"%s"' % (k, v) for k, v in glb.items()) + '};window.__BP="' + BP + '";</script>\n'
k = out.index('<script>(()=>{var k5=Object.defineProperty')
out = out[:k] + tag + out[k:]
open(dst, 'w', encoding='utf-8').write(out); print('xong', round(len(out) / 1e6, 1), 'MB', {k: round(len(v) / 1e6, 2) for k, v in glb.items()})
