"""Gom tools/ban_do_tt/ra/<ID>.json thành src/config/arena-data.js; làm ảnh bản đồ nhỏ và ảnh chọn bản đồ từ ảnh chụp thẳng từ trên xuống.
   python3 gom.py <thư mục game> <thư mục bộ 900 × 600> <thư mục bộ 1200 × 800> [anh]"""
import sys, json, pathlib
G = pathlib.Path(sys.argv[1]); BO = dict(V=pathlib.Path(sys.argv[2]), L=pathlib.Path(sys.argv[3])); L = []
for t in "VL":
    for i in range(1, 11): L.append(json.load(open(G / f"tools/ban_do_tt/ra/{t}{i:02d}.json")))
# ghi chú viết cho trang xem bản đồ: trong game hầm không phải cửa thì chỉ là chỗ nấp, hồ axit và khoang tàu quá chật thì quái không nấp
SUA = [("cửa hầm P", "hầm P"), ("các ổ P2, P6 và P7", "hai ổ P2 và P6"), ("hồ axit P3 ở gần", "hồ axit ở gần"), ("hồ axit P4 nhìn sang", "hồ axit nhìn sang"), ("khoang P7 ở ngay gần", "xác tàu ở ngay gần")]
for q in L:
    for m in q["marks"]:
        for u, v in SUA: m["note"] = m["note"].replace(u, v)
D = "/**\n * Hai mươi bản đồ của Thử thách và Phòng thử (V44). Tệp do tools/ban_do_tt/gom.py sinh ra, sửa ở nguồn rồi chạy lại.\n *  - V01–V10: 900 × 600 ô, 3–4 cao điểm. L01–L10: 1200 × 800 ô, 5–6 cao điểm.\n *  - nha: căn cứ. cua: cửa quái (g: góc nhìn vào trong, ham: miệng hầm, xa: quãng đường tới căn cứ rồi tới từng mỏ). mo: mỏ phụ. o: ổ quái (g: thuộc cửa nào,\n *    dong: phá ổ là bịt cửa). thung: tiếp tế. linh: chỗ lính đổ bộ đầu trận. an: chỗ quái nấp phục kích. fr, lab, oc: mặt trận và lưới nhãn vùng (mỗi ô oc × oc).\n * Mặt đất, đá và ảnh nằm riêng ở data/ban_do/tt/<ID>.js, assets/ban_do/<ID>.webp, chỉ tải khi vào bản đồ đó (src/world/arena-maps.js).\n */\n"
(G / "src/config/arena-data.js").write_text(D + "const TT_MAPS = [\n" + ",\n".join("  " + json.dumps(q, ensure_ascii=False, separators=(",", ":")) for q in L) + ",\n];\n")
print((G / "src/config/arena-data.js").stat().st_size)
if len(sys.argv) > 4:
    import cv2
    (G / "assets/ban_do/nho").mkdir(parents=True, exist_ok=True)
    for q in L:
        im = cv2.imread(str(BO[q["id"][0]] / f"ra/tren_B{q['id'][1:]}.png")); W = q["co"][0]; k = 1.5 if W == 900 else 4 / 3
        cv2.imwrite(str(G / f"assets/ban_do/{q['id']}.webp"), cv2.resize(im, (int(W * k), int(q["co"][1] * k)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
        cv2.imwrite(str(G / f"assets/ban_do/nho/{q['id']}.webp"), cv2.resize(im, (384, 256), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 76])
