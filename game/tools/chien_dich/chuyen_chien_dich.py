"""Chuyển gói thiết kế chiến dịch 02 (campaign.json + ảnh từng màn) sang dữ liệu game.
- src/config/campaign-data.js: const CAMP_DATA = [...] (lời thoại, mốc với toạ độ thế giới wx = x + worldOriginX, đợt, báo cáo).
- assets/chien_dich/M0x.jpg: ảnh toàn cảnh thu nhỏ 720 px cho bảng chọn màn.
Chạy: python3 -I tools/chien_dich/chuyen_chien_dich.py <thư mục gói> <thư mục repo>"""
import sys, json, os
from PIL import Image
SRC, REPO = sys.argv[1:3]
c = json.load(open(os.path.join(SRC, "campaign.json"), encoding="utf-8"))
out = []
for m in c:
    ox, oz = m["worldOriginX"], m["worldOriginZ"]
    marks = {}
    for k in m["marks"]:
        marks[k["id"]] = {"kind": k["kind"], "x": k["x"] + ox, "z": k["z"] + oz, "r": k.get("r", 12), "name": k.get("name", k["id"])}
    waves = []
    for w in m["waves"]:
        waves.append({"n": w["wave"], "title": w["title"], "key": w["key"], "x": w["x"] + ox, "z": w["z"] + oz, "roster": w["roster"], "auto": bool(w.get("adaptive")),
                      "enemy": w["enemy"], "behavior": w["behavior"], "prompt": w["prompt"], "check": w["check"], "retry": w["retry"]})
    out.append({"id": m["id"], "title": m["title"], "zone": m["zone"], "goal": m["goal"], "ox": ox, "oz": oz, "w": m["width"], "h": m["height"],
                "cam": {"x": m["camera"]["x"] + ox, "z": m["camera"]["z"] + oz, "zoom": m["camera"]["zoom"]},
                "setup": m["setup"], "fail": m["fail"], "bonus": m["bonus"], "checkpoint": m["checkpoint"], "opening": m["opening"],
                "brief": m["brief"], "reports": m["reports"], "marks": marks, "waves": waves})
    im = Image.open(os.path.join(SRC, m["id"], "Overview.webp")).convert("RGB")
    im.thumbnail((720, 720), Image.LANCZOS)
    im.save(os.path.join(REPO, "assets", "chien_dich", m["id"] + ".jpg"), "JPEG", quality=82)
open(os.path.join(REPO, "src", "config", "campaign-data.js"), "w", encoding="utf-8").write(
    "/* Dữ liệu chiến dịch 02 \"Ba nhịp gõ\" (tools/chien_dich/chuyen_chien_dich.py từ assets/chien_dich/campaign.json). Toạ độ là toạ độ thế giới. */\nconst CAMP_DATA = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("ghi", len(out), "màn")
