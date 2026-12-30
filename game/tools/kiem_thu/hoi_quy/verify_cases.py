"""Đối chiếu hàm bầy đàn TRONG game với hai bộ ca:
1) 384 ca V3 + 3 ca biên (bảng W, loài ưu tiên và trần 12 loài của bản V3 được nạp tạm vào hàm đang chạy): sáu điểm đầu, chọn nguy cơ, số lượng, chia quyền.
   Bộ này canh phần cách tính không bị đổi.
2) 600 ca V4 sinh theo hạt cố định, so với bản tính lại độc lập bằng Python (15 loài, 9 nguy cơ, nhiều chỉ huy tránh trùng, trần sức mạnh).
   Bảng số lấy từ chính game, chỉ cách tính là viết lại."""
import sys, json, random, math
from playwright.sync_api import sync_playwright
path = sys.argv[1]
rules = json.load(open(str(__import__('pathlib').Path(__file__).resolve().parent / 'du_lieu') + '/rules.json', encoding='utf-8'))
names = [m[0] for m in rules['M']]
cases = [json.loads(l) for l in open(str(__import__('pathlib').Path(__file__).resolve().parent / 'du_lieu') + '/cases_V3.jsonl', encoding='utf-8')]
solo = [json.loads(l) for l in open(str(__import__('pathlib').Path(__file__).resolve().parent / 'du_lieu') + '/solo_V3.jsonl', encoding='utf-8')]
def pack(c):
    return {'code': c['code'], 'i': names.index(c['main']['name']), 'j': names.index(c['other']['name']) if c.get('other') else -1,
            'x': c['x'], 'y': c.get('y'), 'n': c['count'], 'pts': c['points'], 'mscore': c['main']['score'], 'mthreat': c['main']['threat'],
            'new': [r['new'] for r in c['roles']], 'main': [r['mainCount'] for r in c['roles']], 'ally': [r['allyCount'] for r in c['roles']],
            'oscore': c['other']['score'] if c.get('other') else None}
data = [pack(c) for c in cases + solo]
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto('file://' + path); pg.wait_for_function('window.__sw!==undefined', timeout=500000)
    res = pg.evaluate("""([data,W,P,cap]) => { const S = __sw, base = [.521,.15,.05,.06,0,0,.07,.055,.055,.018,.007,.014], D = S.data, giu = [D.W, D.PL];
      /* bảng V3 chỉ nằm trong bộ nhớ trang thử, trả lại ngay sau khi chạy xong */
      D.W = W; D.PL = W.map((_, i) => W[0].map((_, j) => ({ p: P[i * 6 + j] }))); const diem = (x) => S.score(x).slice(0, 6);
      const bad = []; let ok = 0;
      for (const c of data) {
        const sx = diem(c.x), sy = c.y ? diem(c.y) : null, B = sx.map((v,k) => sy ? Math.min(v, sy[k]) : 0);
        const f = S.build(c.i, B, base, cap), g = c.j < 0 ? f : S.build(c.j, B, base, cap);
        const w = c.j < 0 ? [1] : [.6,.4], mix = f.map((v,k) => c.j < 0 ? v : v*.6 + g[k]*.4), a = S.cnt(mix, c.n);
        const fs = c.j < 0 ? [f] : [f, g], d = S.deleg(a, fs, w, mix, c.n);
        const pk = S.pick(c.i, B), errs = [];
        if (JSON.stringify(B) !== JSON.stringify(c.pts)) errs.push('points');
        if (JSON.stringify(a) !== JSON.stringify(c.new)) errs.push('new');
        if (JSON.stringify(d[0]) !== JSON.stringify(c.main)) errs.push('main');
        if (JSON.stringify(c.j < 0 ? Array(12).fill(0) : d[1]) !== JSON.stringify(c.ally)) errs.push('ally');
        if (pk[1] !== c.mscore) errs.push('mscore');
        if (c.oscore !== null && S.pick(c.j, B)[1] !== c.oscore) errs.push('oscore');
        if (errs.length) bad.push([c.code, errs]); else ok++;
      }
      [D.W, D.PL] = giu;
      return { ok, bad: bad.slice(0, 12), nbad: bad.length, n: data.length, baseGame: [S.base(10, 20)] }; }""", [data, rules['W'], [[int(q.split()[0]) for q in r[:3]] for r in rules['P']], rules['cap']])
    print(json.dumps(res, ensure_ascii=False)); print('lỗi trang:', errs[:3])
    # tỷ lệ gốc đợt 10/20: 12 loài cũ theo bảng V3, ba quái bay cộng thêm 3,5 / 1,8 / 3 phần trăm rồi chia lại cho tổng bằng 1
    b = res['baseGame'][0]; ref = [.521,.15,.05,.06,0,0,.07,.055,.055,.018,.007,.014,.035,.018,.03]; ref = [x / sum(ref) for x in ref]
    print('lệch tỷ lệ gốc đợt 10/20:', max(abs(x-y) for x, y in zip(b, ref)))
    # ===== bộ V4 =====
    T = pg.evaluate("()=>({W:__sw.data.W,cap:__sw.data.cap,p:__sw.data.PL.map(a=>a.map(q=>q.p)),pw:__sw.N.SWPW,mx:__sw.N.SWMAX})")
    R = random.Random(20261226); n3 = lambda v: math.floor(v + .5)
    def diem(x):
        b,p_,v,t,h,X,Y,Z,a,k,l,d,vt,vp,f,c,cp = x
        q = [6*b, 9*p_+.65*X, 9*v+.65*Y, 13*t+12*h+.45*Z, 18*a+50*(min(1,k/l) if l else 0), 12*d, 4*vt+.4*vp, 0 if f < 2 else 12*f+8*h, 15*c+.65*cp]
        return [min(100, n3(z)) for z in q]
    def chon(L, B):
        dem = [0]*9; ra = []
        for i in L:
            tot = None
            for j in range(9):
                if B[j] >= 60:
                    q = B[j] + T['W'][i][j] - 15*dem[j]
                    if tot is None or q > tot[0]: tot = (q, j)
            if tot is None: ra.append([0, -1])
            else: dem[tot[1]] += 1; ra.append([tot[1], B[tot[1]] + T['W'][i][tot[1]]])
        return ra
    def dung(i, pk, base):
        if pk[1] < 0: return list(base)
        cap = T['cap']; f = [.35*x for x in base]; con = .65; uu = [k for k in T['p'][i][pk[0]] if base[k] > 0]; N = len(T['p'][i][pk[0]])
        for _ in range(N):                                   # ba vòng rót: loài đứng trước được phần nhiều hơn, chạm trần thì thôi
            if con <= 1e-8: break
            mo = [k for k in uu if f[k] < cap[k]-1e-9]; w = sum(N-uu.index(k) for k in mo); cu = con
            for k in mo: them = min(cap[k]-f[k], cu*(N-uu.index(k))/w); f[k] += them; con -= them
        for _ in range(15):                                  # phần dư rải theo tỷ lệ gốc cho loài còn chỗ
            if con <= 1e-8: break
            mo = [k for k in range(15) if f[k] < cap[k]-1e-9]; t = sum(base[k] for k in mo); cu = con
            for k in mo: them = min(cap[k]-f[k], cu*base[k]/t); f[k] += them; con -= them
        return f
    def tran(f, base):
        s_ = lambda q: sum(x*w for x, w in zip(q, T['pw'])); b_, v = s_(base), s_(f)
        if v <= b_*T['mx']: return f
        l = b_*(T['mx']-1)/(v-b_); return [y + l*(x-y) for x, y in zip(f, base)]
    ca = []
    for _ in range(600):
        def vec(): return [R.randint(0,20),R.randint(0,9),R.randint(0,9),R.randint(0,7),R.randint(0,4),R.randint(0,100),R.randint(0,100),R.randint(0,100),R.randint(0,5),R.randint(0,12),R.randint(0,12),R.randint(0,9),R.randint(0,30),R.randint(0,100),R.randint(0,9),R.randint(0,6),R.randint(0,100)]
        ca.append({'x': vec(), 'y': vec(), 'L': R.sample(range(8), R.randint(1, 8)), 'n': R.choice([1, 2, 7, 40, 133, 200, 541, 1500]), 't': R.randint(2, 30)})
    G = pg.evaluate("""(ca)=>ca.map(c=>{const S=__sw,a=S.score(c.x),b=S.score(c.y),B=a.map((v,k)=>Math.min(v,b[k])),base=S.base(c.t,30),pk=S.picks(c.L,B),
       f=c.L.map((i,o)=>S.fit(S.build(i,B,base,S.data.cap,pk[o]),base)),w=S.wts(c.L.length),mix=base.map((_,k)=>f.reduce((t,q,o)=>t+w[o]*q[k],0)),dem=S.cnt(mix,c.n),del=S.deleg(dem,f,w,mix,c.n);return {a,b,base,pk,f,mix,dem,del}})""", ca)
    hong = []
    for m, (c, g) in enumerate(zip(ca, G)):
        e = []; A, B2 = diem(c['x']), diem(c['y']); B = [min(x, y) for x, y in zip(A, B2)]; pk = chon(c['L'], B)
        A == g['a'] and B2 == g['b'] or e.append('điểm'); pk == g['pk'] or e.append(('chọn', pk, g['pk']))
        F = [tran(dung(i, q, g['base']), g['base']) for i, q in zip(c['L'], pk)]
        max(abs(x-y) for u, v in zip(F, g['f']) for x, y in zip(u, v)) < 1e-9 or e.append('đội hình')
        any(abs(sum(q)-1) > 1e-6 for q in g['f']) and e.append('tổng phần khác 1'); any(x < -1e-12 for q in g['f'] for x in q) and e.append('phần âm')
        sum(g['dem']) == c['n'] and min(g['dem']) >= 0 or e.append('tổng số quân')
        any(sum(d[k] for d in g['del']) != g['dem'][k] for k in range(15)) and e.append('chia quyền không khớp số quân')
        any(abs(x*c['n']-y) >= 1 for x, y in zip(g['mix'], g['dem'])) and e.append('làm tròn lệch quá một con')
        (g['dem'][4] or g['dem'][5]) and e.append('Cự hoặc Chúa bị thêm qua kế hoạch')
        e and hong.append((m, e))
    dung_ = sum(1 for g in G if any(q[1] >= 0 for q in g['pk']))
    print(json.dumps({'V4 đạt': len(ca)-len(hong), 'trên': len(ca), 'có đổi quân': dung_, 'nguy cơ được chọn': [sum(q[0] == j and q[1] >= 0 for g in G for q in g['pk']) for j in range(9)]}, ensure_ascii=False), hong[:4])
    # bảng lệnh: đủ 8 × 15 lệnh mặc định, 8 × 9 phương án, chỉ dùng động từ, lớp mục tiêu và tín hiệu mà bộ thi hành hiểu
    print('bảng lệnh sai:', pg.evaluate("""()=>{const D=__sw.data,V=new Set('HSKIPBFDWCME'),L=new Set(['in','xa','sn','ct','sua','ws','ob','aa','pf','art','vh','kh','tw','as','vet','fall','sut','air',null]),T=new Set(['tw','cast','aa','mine','time','merge','unbr','dome','stop','clump']),F=new Set(['lost','miss','aa','tun','gop','hurt','half']),e=[];
      const buoc=(ten,st)=>{if(!Array.isArray(st)||!st.length)e.push(ten+' rỗng');for(const x of st||[]){V.has(x[0])||e.push(ten+' động từ '+x[0]);L.has(x[1])||e.push(ten+' lớp '+x[1]);(x[2]===null||x[2]==='L'||x[2]==='R')||e.push(ten+' phía '+x[2]);x[0]==='H'?T.has(x[3])||e.push(ten+' tín hiệu '+x[3]):x[3]!==null&&e.push(ten+' thừa tín hiệu')}};
      const bay=new Set([12,13]);const kt=(ten,k,o)=>{buoc(ten,o[0]);(typeof o[1]==='string'&&o[1].length>4)||e.push(ten+' thiếu lời');bay.has(+k)&&o[0].some(x=>x[1]==='air')&&e.push(ten+' đạn rơi không chạm máy bay')};
      D.OR.length===8&&D.PL.length===8&&D.STY.length===8&&D.W.length===8||e.push('thiếu chỉ huy');
      D.OR.forEach((a,i)=>{a.length===15||e.push('OR'+i);a.forEach((o,k)=>kt('OR'+i+'.'+k,k,o))});
      D.PL.forEach((a,i)=>{a.length===9&&D.W[i].length===9||e.push('PL'+i);a.forEach((q,j)=>{const n='PL'+i+'.'+j;F.has(q.fb[0])||e.push(n+' điều kiện '+q.fb[0]);q.fb[2]&&buoc(n+'.fb',q.fb[2]);q.p.forEach(k=>q.o[k]||e.push(n+' loài '+k+' chưa có lệnh'));Object.keys(q.o).forEach(k=>q.p.includes(+k)||e.push(n+' thừa '+k));for(const k in q.o)kt(n+'.'+k,k,q.o[k]);q.p.some(k=>D.cap[k]>0)||e.push(n+' toàn loài cấm')})});
      return e}"""))
    print('lỗi trang:', errs[:3]); br.close()
