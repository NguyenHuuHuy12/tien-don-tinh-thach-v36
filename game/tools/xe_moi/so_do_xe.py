# Chỗ cắt, tâm quay của từng xe, đo trên mô hình gốc (đơn vị của GLB). Xe hướng -X, Pháo Binh hướng +Z; +Y lên.
# Mỗi phần: ten, tu (cắt ra từ phần nào), f(P): âm là thuộc phần này, goc: tâm quay, cha: khớp cha (chỉ để ghi nhớ), nap: màu mặt vá (điểm lấy màu) cho phần còn lại và phần cắt ra
import numpy as np
mx = lambda *a: np.maximum.reduce([np.broadcast_to(x, np.broadcast(*a).shape) for x in a])
mn = lambda *a: np.minimum.reduce([np.broadcast_to(x, np.broadcast(*a).shape) for x in a])
gay = lambda x, d: np.interp(x, [p[0] for p in d], [p[1] for p in d])
def tru(cx, cy, r, z0, ben):
    """bánh: trụ nằm ngang quanh (cx, cy), từ |z| = z0 ra ngoài, ben = +1 phía +z"""
    return lambda P: mx(np.hypot(P[:, 0] - cx, P[:, 1] - cy) - r, z0 - ben * P[:, 2])
def banh(ds, r, z0, ten="w"):
    o = []
    for i, (x, y) in enumerate(ds):
        for b, s in ((1, "L"), (-1, "R")): o.append(dict(ten=f"{ten}{s}{i}", tu="hull", f=tru(x, y, r, z0, b), goc=[x, y, b * z0], banh=r, loi=0.3))
    return o
XE = {
    "xe_tang": dict(huong="-x", giua=[0.19, 0], mau={"hull": [0.36, 0.0, 0.33]}, diem={"nong": [[-0.955, 0.115, 0.075]]}, cat=[
        dict(ten="turret", tu="hull", f=lambda P: 0.018 - P[:, 1], goc=[0.16, 0.018, 0], loi=0.5),
        dict(ten="gun", tu="turret", f=lambda P: mx(P[:, 0] + 0.128, np.abs(P[:, 2] - 0.075) - 0.075), goc=[-0.1, 0.11, 0.075]),
        *banh([(-0.267, -0.335), (-0.08, -0.335), (0.106, -0.335), (0.286, -0.335), (0.47, -0.335), (0.652, -0.335)], 0.079, 0.25)]),
    "phun_lua": dict(huong="-x", giua=[0.22, 0], diem={"nong": [[-0.955, -0.012, 0.15], [-0.955, -0.012, -0.15]]}, cat=[
        dict(ten="gunL", tu="hull", f=lambda P: mx(P[:, 0] + 0.53, 0.065 - P[:, 2], P[:, 2] - 0.235, -0.1 - P[:, 1], P[:, 1] - 0.085), goc=[-0.5, -0.01, 0.15]),
        dict(ten="gunR", tu="hull", f=lambda P: mx(P[:, 0] + 0.53, 0.065 + P[:, 2], -P[:, 2] - 0.235, -0.1 - P[:, 1], P[:, 1] - 0.085), goc=[-0.5, -0.01, -0.15]),
        *banh([(-0.285, -0.278), (-0.028, -0.278), (0.228, -0.278), (0.478, -0.278), (0.711, -0.278)], 0.108, 0.27)]),
    "phong_khong": dict(huong="-x", giua=[0.03, 0], mau={"hull": [0.56, 0.115, 0.0]}, diem={"nong": [[-0.65, 0.6, 0.11], [-0.65, 0.6, -0.11]]}, cat=[
        dict(ten="turret", tu="hull", f=lambda P: mx(0.064 - P[:, 1], mn(-0.2 - P[:, 0], 0.215 - P[:, 1]), P[:, 0] - 0.462), goc=[0.09, 0.064, 0], loi=0.5),
        dict(ten="radar", tu="turret", f=lambda P: mx(0.235 - P[:, 1], 0.355 - P[:, 0]), goc=[0.412, 0.235, 0], loi=0.2),
        # hai nòng: trong hai khe |z| 0,05..0,17, phía trước ụ xoay
        dict(ten="gun", tu="turret", f=lambda P: mx(np.abs(np.abs(P[:, 2]) - 0.11) - 0.06, P[:, 0] + 0.055, gay(P[:, 0], [(-1, 0.5), (-0.2, 0.225), (0, 0.21)]) - P[:, 1]), goc=[0.0, 0.225, 0], loi=0.2),
        *banh([(-0.61, -0.45), (-0.208, -0.45), (0.287, -0.45), (0.66, -0.45)], 0.2, 0.235)]),
    "ten_lua": dict(huong="-x", giua=[0.03, 0], diem={"nong": [[0.06, 0.41, 0.0]], "sau": [[0.79, 0.23, 0.0]]}, cat=[
        dict(ten="turret", tu="hull", f=lambda P: mx(0.012 - P[:, 1], mn(0.15 - P[:, 0], mx(0.215 - P[:, 1], -P[:, 0])), np.where(P[:, 1] < 0.045, P[:, 0] - 0.595, -1)), goc=[0.42, 0.012, 0], loi=0.5),
        dict(ten="pod", tu="turret", f=lambda P: gay(P[:, 0], [(0, 0.15), (0.23, 0.15), (0.236, 0.222), (0.348, 0.222), (0.358, 0.17), (0.8, 0.052)]) - P[:, 1], goc=[0.29, 0.172, 0], loi=0.2),
        *banh([(-0.605, -0.351), (-0.245, -0.351), (0.305, -0.351), (0.66, -0.351)], 0.184, 0.19)]),
    "cong_thanh": dict(huong="-x", giua=[0.02, 0], diem={"nong": [[-0.95, 0.495, 0.0]]}, cat=[
        dict(ten="turret", tu="hull", f=lambda P: mx(0.092 - P[:, 1], P[:, 0] - 0.362, -0.95 - P[:, 0]), goc=[-0.06, 0.092, 0], loi=0.5),
        dict(ten="gun", tu="turret", f=lambda P: mx((P[:, 0] + 0.18) * 0.928 - (P[:, 1] - 0.27) * 0.372, np.abs(P[:, 2]) - 0.15, gay(P[:, 0], [(-1, 0.4), (-0.62, 0.225), (-0.4, 0.2), (-0.3, 0.215), (-0.1, 0.14)]) - P[:, 1]), goc=[-0.2, 0.24, 0], loi=0.2),
        *banh([(-0.612, -0.42), (-0.205, -0.42), (0.235, -0.42), (0.634, -0.42)], 0.188, 0.24)]),
    "phao": dict(huong="z", giua=[0.075, -0.17], diem={"nong": [[0.09, 0.588, 0.955]]}, cat=[
        dict(ten="turret", tu="hull", f=lambda P: 0.012 - P[:, 1], goc=[0.075, 0.012, -0.17], loi=0.3),
        dict(ten="gun", tu="turret", f=lambda P: -(P[:, 2] - 0.3) * 0.954 - (P[:, 1] - 0.385) * 0.3, goc=[0.09, 0.385, 0.3], loi=0.2)],
        # bốn chân: háng H, gối K, cổ chân A; ra: hướng ra ngoài ở háng
        chan={"FR": dict(H=[-0.16, -0.1, 0.05], K=[-0.24, -0.31, 0.27], A=[-0.28, -0.535, 0.4], ra=[-0.55, -0.3, 0.75]),
              "FL": dict(H=[0.3, -0.09, 0.05], K=[0.47, -0.3, 0.24], A=[0.58, -0.535, 0.38], ra=[0.75, -0.3, 0.55]),
              "BR": dict(H=[-0.28, -0.1, -0.41], K=[-0.47, -0.31, -0.5], A=[-0.57, -0.535, -0.55], ra=[-0.9, -0.3, -0.3]),
              "BL": dict(H=[0.23, -0.1, -0.46], K=[0.31, -0.31, -0.67], A=[0.34, -0.535, -0.8], ra=[0.3, -0.3, -0.9])}),
}
