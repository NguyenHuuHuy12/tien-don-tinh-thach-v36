# Dựng sáu xe từ mô hình gốc: cắt phần cứng (cat_xe.py), gắn chân cho Pháo Binh, đổi về hệ trục của game (+Z trước mặt, +X bên trái, mặt đất y = 0).
# Chạy: python3 dung_xe.py <thư mục GLB> <thư mục ra> [tên xe]. Kết quả trung gian <ra>/<xe>.json, dem_xe.mjs gộp ảnh, tạo mức chi tiết rồi đóng gói
import sys, os, json, base64, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../linh_moi"))
from gan_xuong import ke, loang, mem, dv, A, hai
from cat_xe import dung
from so_do_xe import XE
b64 = lambda a, t: base64.b64encode(np.ascontiguousarray(a, t).tobytes()).decode()
def chan(L, S, ten):
    """trọng số bốn chân của Pháo Binh: loang từ bàn chân lên tới mặt cắt ở háng, chuyển khớp ở gối và cổ chân"""
    V = np.zeros((int(L.inv.max()) + 1, 3)); V[L.inv] = L.P; g = ten.index("hull"); f = L.inv[L.F[L.G == g]]; n = len(V); K = ke(f, n); W = np.zeros((n, len(ten))); W[:, g] = 1
    for s, C in S["chan"].items():
        H, G, C0 = A(C["H"]), A(C["K"]), A(C["A"]); d = (V - H) @ dv(A(C["ra"])); b0 = int(((V - (C0 + A([0, -0.05, 0]))) ** 2).sum(1).argmin()); m = loang(K, [b0], d > -0.02)
        def nhap(khop, d, b): t = np.where(m, mem(d, b), 0); W[:] *= (1 - t)[:, None]; W[:, ten.index(khop)] += t
        nhap("up" + s, d, 0.02); nhap("lo" + s, (V - G) @ dv(dv(G - H) + dv(C0 - G)), 0.018); nhap("ft" + s, C0[1] - 0.005 - V[:, 1], 0.012); print("   chân", s, int(m.sum()), "đỉnh")
    return W
def main(vao, ra, ds):
    os.makedirs(ra, exist_ok=True)
    for ten in ds:
        print(ten); S, L = dung(vao, ten); n = [L.va(g, S.get("mau", {}).get(t)) for g, t in enumerate(L.ten)]; T = list(L.ten); goc = {c["ten"]: c["goc"] for c in S["cat"]}
        gx, gz = S["giua"]; day = L.P[:, 1].min(); goc["hull"] = [gx, 0.0, gz]
        if "chan" in S:
            for s, C in S["chan"].items(): T += [k + s for k in ("up", "lo", "ft")]; goc.update({"up" + s: C["H"], "lo" + s: C["K"], "ft" + s: C["A"]})
            j1, j2, t = hai(chan(L, S, T)); j1, j2, t = j1[L.inv], j2[L.inv], t[L.inv]
        else: j1 = j2 = t = None
        # mỗi phần giữ đỉnh riêng
        k0 = L.F.reshape(-1) + np.repeat(L.G, 3) * len(L.P); u, i = np.unique(k0, return_inverse=True); q, g = u % len(L.P), u // len(L.P); F = i.reshape(-1, 3)
        a1, a2, w = g.copy(), g.copy(), np.ones(len(q))
        if j1 is not None: m = g == 0; a1[m], a2[m], w[m] = j1[q[m]], j2[q[m]], t[q[m]]
        def doi(P, huong=False):
            P = np.asarray(P, float).reshape(-1, 3); 
            if not huong: P = P - A([gx, day, gz])
            return np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1) if S["huong"] == "-x" else P
        P, N = doi(L.P[q]), doi(L.N[q], True)
        o = dict(ten=T, goc=[doi(goc[k] if k != "hull" else [gx, day, gz])[0].tolist() for k in T], banh={c["ten"]: c["banh"] for c in S["cat"] if "banh" in c}, diem={k: doi(v).tolist() for k, v in S["diem"].items()},
                 P=b64(P, "<f4"), N=b64(N, "<f4"), U=b64(L.U[q], "<f4"), F=b64(F, "<u4"), j1=b64(a1, "u1"), j2=b64(a2, "u1"), t=b64(w, "<f4"))
        json.dump(o, open(f"{ra}/{ten}.json", "w")); print("   vá", sum(n), "lỗ; tam giác", len(F), "đỉnh", len(P), "hộp", P.min(0).round(2), P.max(0).round(2), "khớp", len(T))
if __name__ == "__main__": main(sys.argv[1], sys.argv[2], sys.argv[3:] or list(XE))
