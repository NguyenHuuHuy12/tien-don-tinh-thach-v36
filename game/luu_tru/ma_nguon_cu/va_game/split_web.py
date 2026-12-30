import json, re, os, sys
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
s = open(src, encoding='utf-8').read()
tags = [(m.start(), m.end()) for m in re.finditer(r'<script>', s)]
ends = [m.start() for m in re.finditer(r'</script>', s)]
N = len(tags); assert N in (5, 6, 7) and len(ends) == N, (len(tags), len(ends))
parts = [s[t[1]:e] for t, e in zip(tags, ends)]
head = s[:tags[0][0]]
tail = s[ends[-1] + len('</script>'):]
assert tail.strip() == '</body></html>', repr(tail[:80])
# 0: __A ; 1: __ART ; 2: map_data ; 3: ground ; 4: bundle
assert parts[0].startswith('window.__A=') and parts[1].startswith('window.__ART=') and parts[2].startswith('window.__MAP=')
assert parts[N - 1].startswith('(()=>{')
HAS_BS = N >= 6
HAS_HR = N == 7
if HAS_BS: assert parts[4].startswith('window.__BS=')
if HAS_HR: assert parts[5].startswith('window.__HR=')
for k in range(N):
    gaps = s[(ends[k - 1] + 9 if k else tags[0][0]):tags[k][0]]
    assert gaps.strip() == '', (k, repr(gaps[:60]))
def w(name, text):
    open(os.path.join(dst, name), 'w', encoding='utf-8').write(text)
    print(name, round(len(text.encode()) / 1e6, 2), 'MB')
w('banDo.js', parts[0])
w('bandoV33.js', parts[2])
w('matDat.js', parts[3])
w('game.js', parts[N - 1])
if HAS_BS: w('batSon.js', parts[4])
if HAS_HR: w('heroes.js', parts[5])
art = parts[1]
body = art[len('window.__ART='):].rstrip()
assert body.endswith(';'); body = body[:-1]
obj = json.loads(body)
keys = list(obj.keys()); print(len(keys), 'mô hình')
LIM = 10_500_000
groups, cur, size = [], {}, 0
for k in keys:
    t = json.dumps({k: obj[k]}, ensure_ascii=False, separators=(',', ':'))
    if cur and size + len(t) > LIM:
        groups.append(cur); cur, size = {}, 0
    cur[k] = obj[k]; size += len(t)
if cur: groups.append(cur)
for i, g in enumerate(groups, 1):
    w(f'mohinh{i}.js', 'Object.assign(window.__ART||(window.__ART={}),' + json.dumps(g, ensure_ascii=False, separators=(',', ':')) + ');')
tags_html = ['banDo.js', 'bandoV33.js', 'matDat.js'] + [f'mohinh{i}.js' for i in range(1, len(groups) + 1)] + (['batSon.js'] if HAS_BS else []) + (['heroes.js'] if HAS_HR else []) + ['game.js']
html = head + ''.join(f'<script src="{t}"></script>\n' for t in tags_html) + '</body>\n</html>\n'
w('index.html', html)
# kiểm tra: gộp các phần lại có đủ khóa như bản gốc
tot = {}
for g in groups: tot.update(g)
assert list(tot.keys()) == keys and all(tot[k] == obj[k] for k in keys)
print('đủ', len(tot), 'mô hình; số tệp js:', len(tags_html))
