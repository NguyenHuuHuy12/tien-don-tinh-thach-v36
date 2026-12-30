"""Sinh CHAPTER_2_DESIGN.md từ chính dữ liệu game đang chạy (mục tiêu, quân số thật sau hệ số, mốc, lời thoại), để tài liệu không lệch với mã nguồn.
Dùng: node tools/build.mjs && python3 -I tools/chien_dich/tai_lieu_c2.py [tệp kết quả chơi thử .json]"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
goc = pathlib.Path(__file__).resolve().parents[2]
JS = r"""()=>{const T=__td.tune,B=__td.bang,ten=(k)=>(B.ee[k]||B.oe[k]||{}).name||k;
 const den=(v)=>v===undefined||v===null?'căn cứ':typeof v==='function'?'chỗ yếu nhất lúc đó':v;
 const nhom=(X)=>{let L=X.grp;if(typeof L==='function')return 'chốt lúc đợt bắt đầu theo tình hình';if(!L)return X.gates?'bầy tự chọn cửa ít quân nhất trong '+X.gates.map(g=>g[0]).join(', '):'';return L.map(g=>`${g[1]==='den'?'từ ổ':g[1]} → ${den(g[2])}${g[4]?' (đi vòng)':''}${g[3]?` sau ${g[3]} giây`:''}`).join('; ')};
 return {H:{hp:T.CAMP_HP_K,dmg:T.CAMP_DMG_K,mul:T.CAMP2_MUL,mine:T.CAMP2_MINE,drip:T.CAMP_DRIP,pay:T.CAMP_PAY},M:T.CAMP_DATA.map((M,mi)=>({M,mi})).filter(q=>q.M.ch===2).map(({M,mi})=>{const S=T.CAMP_S[M.id];return {id:M.id,mi,title:M.title,zone:M.zone,goal:M.goal,fail:M.fail,bonus:M.bonus,setup:M.setup,checkpoint:M.checkpoint,opening:M.opening,pick:M.pick,ox:M.ox,brief:M.brief,reports:M.reports,marks:M.marks,
  base:S.base,res:S.res,units:S.units.map(u=>u[1]+' '+ten(u[0])),works:(S.works||[]).map(w=>ten(w[0]==='tru'||B.oe[w[0]]?w[0]:w[1])),free:Object.entries(S.free||{}).map(([k,n])=>n+' × '+ten(k)),cp:S.cpAfter,prep:S.prep,
  waves:M.waves.map((w,i)=>{const X=S.waves[i];return {n:w.n,title:w.title,enemy:w.enemy,behavior:w.behavior,prompt:w.prompt,check:w.check,retry:w.retry,auto:w.auto,key:w.key,prep:X.prepT||S.prep,duong:nhom(X)}}),
  radio:(S.radio||[]).map(r=>{let t='';try{t=r.text(Object.assign(new String('(tên chỗ đó)'),{id:'D21, D22 hoặc D23'}),null)}catch(e){t='(theo tình huống)'}return {who:r.who,t}})}})}}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = br.new_page(viewport={'width': 640, 'height': 400})
    pg.goto('file://' + str(goc / 'kiem_thu.html') + '?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000); D = pg.evaluate(JS); br.close()
kq = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')) if len(sys.argv) > 1 else {}
dau = (pathlib.Path(__file__).parent / 'chuong2_mo_dau.md').read_text(encoding='utf-8'); cuoi = (pathlib.Path(__file__).parent / 'chuong2_ket.md').read_text(encoding='utf-8')
WHO = {'P': 'Tướng Pháo binh', 'B': 'Tướng Bộ binh'}; o = [dau.rstrip(), '', '## 5. Từng màn', '']
rich = lambda s: s.replace('|', '/')
KIND = {'M': 'mỏ phụ', 'H': 'cao điểm', 'K': 'khe, cửa', 'L': 'cầu', 'X': 'nơi quái vào', 'D': 'nhà máy khai thác', 'N': 'ổ quái', 'A': 'bờ hồ axit', 'P': 'căn cứ'}
for q in D['M']:
    i = q['mi']; H = D['H']; o += [f"### {q['id']} · {q['title']} ({q['zone']})", '', f"![Bản đồ {q['id']}](assets/chien_dich/{q['id']}.jpg)", '', f"> {q['opening']}", '']
    pay = H['pay'][i]
    o += [f"- **Nhiệm vụ chính:** {q['goal']}", f"- **Nhiệm vụ phụ:** {q['bonus']}", f"- **Thua khi:** {q['fail']}", f"- **Lực lượng đầu trận:** {', '.join(q['units'])}" + (f"; công trình: {', '.join(q['works'])}" if q['works'] else '') + (f"; suất miễn phí: {', '.join(q['free'])}" if q['free'] else ''),
          f"- **Tài nguyên đầu trận:** {q['res'][0]} thép, {q['res'][1]} nguyên tinh, {q['res'][2]} plasma. **Thưởng mỗi đợt:** {pay[0]} / {pay[1]} / {pay[2]}", f"- **Mốc lưu:** {q['checkpoint'].lower()}", f"- **Thưởng khi thắng:** {'hết Chương 2' if q['id'] == 'M12' else 'mở màn kế'}, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ",
          '- **Mốc bản đồ (toạ độ trong màn):** ' + '; '.join(f"{t}: " + ', '.join(f"{k} ({round(v['x']-q['ox'])}, {round(v['z'])})" for k, v in q['marks'].items() if (k[0] == c and not (c == 'P'))) for c, t in KIND.items() if any(k[0] == c for k in q['marks'])), '']
    if q.get('pick'): o += ['- Người chơi chọn tướng chỉ huy trước màn này.', '']
    o += ['| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |', '|---|---|---|---|---|---|---|']
    for w in q['waves']: o.append(f"| {w['n']} | {rich(w['title'])} | {'bầy tự chọn theo cách người chơi vừa đánh' if w['auto'] else rich(w['enemy'])} | {rich(w['duong'])} | {w['prep']} giây | {rich(w['prompt'])} | {rich(w['check'])} |")
    o += ['', '**Trước trận**', ''] + [f"- {WHO[l['speaker']]}: “{l['text']}”" for l in q['brief']]
    R = q['reports']; o += ['', '**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)', '', f"- Thắng: {WHO[R['+']['speaker']]}: “{R['+']['text']}”", f"- Đạt nhiệm vụ phụ: “{R['*']['text']}”", f"- Không đạt nhiệm vụ phụ: “{R['-']['text']}”", f"- Mở sang màn sau: {WHO[R['!']['speaker']]}: “{R['!']['text']}”"]
    if '!!' in R: o.append(f"- Câu cuối chương: {WHO[R['!!']['speaker']]}: “{R['!!']['text']}”")
    o += [f"- Thua: {WHO[R['F']['speaker']]}: “{R['F']['text']}”", f"- Lời khuyên khi thua: {WHO[R['R']['speaker']]}: “{R['R']['text']}”", '', '**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)', ''] + [f"- {WHO[r['who']]}: “{r['t']}”" for r in q['radio']]
    if q['id'] in kq: o += ['', '**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)', '', '| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |', '|---|---|---|---|---|---|---|---|'] + [f"| {r['kieu']} | {r['kq']} | {r['tg']} | {r['linh']} | {r['tho']} | {r['ct']} | {r['cc']} | {r['phu']} |" for r in kq[q['id']]]
    o += ['']
H = D['H']; o += ['## 6. Hệ số cân bằng', '', '| Màn | Máu quái | Sát thương quái | Nhân quân số | Sản lượng mỏ phụ | Tiếp tế mỗi giây (thép / nguyên tinh / plasma) |', '|---|---|---|---|---|---|']
for q in D['M']: i = q['mi']; o.append(f"| {q['id']} | ×{H['hp'][i]:g} | ×{H['dmg'][i]:g} | ×{H['mul'][q['id']]:g} | ×{H['mine'][q['id']]:g} | {' / '.join('%g' % v for v in H['drip'][i])} |")
o += ['', 'Trong mỗi màn, đợt đầu nhân thêm 0,8 (M11: 1,05), tăng đều tới 1,15 ở đợt cuối; máu quái tăng thêm 2,5% mỗi đợt. Boss và chỉ huy luôn đúng số lượng đã ghi.', '', cuoi.rstrip(), '']
(goc / 'CHAPTER_2_DESIGN.md').write_text('\n'.join(o), encoding='utf-8'); print('đã ghi CHAPTER_2_DESIGN.md', sum(len(x) for x in o) // 1000, 'nghìn ký tự')
