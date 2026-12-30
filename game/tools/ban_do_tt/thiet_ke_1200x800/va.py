"""Vá BẢN SAO RIÊNG của game để dải đất cao 800 ô thay vì 600 (chỉ để chụp). python3 va.py <bản sao>"""
import sys, re, pathlib
g = pathlib.Path(sys.argv[1])
p = g / "js/mat-dat.js"; s = p.read_text(); n0 = s
def th(a, b, n=None):
    global s; k = s.count(a); assert k and (n is None or k == n), (k, a); s = s.replace(a, b); print(k, a[:60])
th("const W = 5400, H = 600, N = W * H;\n    const planes = await inflate(b64(M.z));\n    const Bp = planes.subarray(0, N), Gp = planes.subarray(N, 2 * N), Ap = planes.subarray(2 * N, 3 * N);",
   "const W = 5400, H = 800, N = W * H, N6 = W * 600;\n    const p6 = await inflate(b64(M.z)); const dem = (k) => { const o = new Uint8Array(N); o.set(p6.subarray(k * N6, (k + 1) * N6)); for (let z = 600; z < H; z++) o.copyWithin(z * W, 599 * W, 600 * W); return o; };\n    const Bp = dem(0), Gp = dem(1), Ap = dem(2);", 1)
th("2700 * 1200 * 4", "2700 * 1600 * 4"); th("mk(D.rgba, 2700, 1200)", "mk(D.rgba, 2700, 1600)")
th("const W = 5400, H = 600, B = D.B", "const W = 5400, H = 800, B = D.B")
for a, b in (("+ 600 * (", "+ 800 * ("), ("z > 599 ? 599", "z > 799 ? 799"), ("Math.min(599", "Math.min(799"), ("b > 599", "b > 799"), ("ivec2(5399,599)", "ivec2(5399,799)"), ("i.y+600*(i.x/2700)", "i.y+800*(i.x/2700)")): th(a, b)
p.write_text(s); print("còn lại", [m.group(0) for m in re.finditer(r".{30}(?<![\d.])(?:600|599|1200)(?![\d.]).{20}", s)][:12])
p = g / "js/mat-dat-net.js"; s = p.read_text()
for a, b in (("+ 600 * (", "+ 800 * ("), ("z > 599", "z > 799"), ("ivec2(5399,599)", "ivec2(5399,799)"), ("i.y+600*(i.x/2700)", "i.y+800*(i.x/2700)")): th(a, b)
p.write_text(s); print("còn lại", [m.group(0) for m in re.finditer(r".{30}(?<![\d.])(?:600|599|1200|300)(?![\d.]).{20}", s)][:12])
p = g / "js/game.js"; s = p.read_text(); i = s.index('raw = globalThis.__C2'); j = s.index("CW[2] = {", i); t = s[i:j]; dau, duoi = s[:i], s[j:]; s = t
th("H = 600", "H = 800", 1); th("? 600 : 0", "? 800 : 0", 1); th("2701 * 301", "2701 * 401", 1); th("z <= 300", "z <= 400", 1); th("Math.min(599", "Math.min(799", 1)
s = dau + s + duoi; p.write_text(s); print("game.js xong")
