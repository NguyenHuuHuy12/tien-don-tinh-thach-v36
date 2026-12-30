# Lấy ba ảnh bề mặt (màu, pháp tuyến, nhám + kim loại) trong từng GLB ra thư mục: python3 tach_anh.py <thư mục GLB> <thư mục ra>
import sys, json, struct, glob, os
vao, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)
for p in sorted(glob.glob(vao + "/*.glb")):
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; m = j["materials"][j["meshes"][0]["primitives"][0].get("material", 0)]; ten = os.path.basename(p)[:-4]
    for k, t in (("mau", m["pbrMetallicRoughness"]["baseColorTexture"]), ("mr", m["pbrMetallicRoughness"]["metallicRoughnessTexture"]), ("phap", m["normalTexture"])):
        a = j["images"][j["textures"][t["index"]]["source"]]; v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0); open(f"{ra}/{ten}_{k}.png", "wb").write(B[o:o + v["byteLength"]])
    print(ten, m["pbrMetallicRoughness"].get("metallicFactor"), m["pbrMetallicRoughness"].get("roughnessFactor"), m["normalTexture"].get("scale"))
