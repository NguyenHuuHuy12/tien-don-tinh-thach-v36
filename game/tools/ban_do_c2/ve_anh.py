"""Ảnh cho Chương 2, chụp từ chính bộ dựng mặt đất của game (nhìn thẳng từ trên xuống) và từ dữ liệu địa hình:
  assets/chien_dich/M07–M12.jpg        ảnh thẻ chọn màn và thẻ giao nhiệm vụ (720 × 480)
  assets/chien_dich/M07–M12-holo.webp  bản đồ hologram trong cảnh hội thoại
  assets/chien_dich/chuong2_ban_do.webp  bản đồ nhỏ của cả dải (5400 × 600)
Chạy sau tao_ban_do.py --goi và node tools/build.mjs:  python3 -B ve_anh.py <thư mục .npy>"""
import sys, io, base64, pathlib
import numpy as np, cv2
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
goc = pathlib.Path(__file__).resolve().parents[2]; ra = goc / "assets/chien_dich"; npy = pathlib.Path(sys.argv[1])
JS = r"""async ([ox,K])=>{const v=__td.view,R=v.renderer,g=v.ground,C=v.camera.constructor,W=450,H=600,cv=document.createElement('canvas');cv.width=900*K;cv.height=600*K;const cx=cv.getContext('2d');
 const grp=g.group,par=grp.parent,vis=v.scene.children.map(c=>[c,c.visible]);for(const c of v.scene.children)c.visible=c===grp||c.isLight;const fg=v.scene.fog;v.scene.fog=null;
 let RC=null;const tim=(o,d,sn)=>{if(!o||typeof o!=='object'||d>4||sn.has(o)||RC)return;sn.add(o);if(o.isWebGLRenderTarget){RC=o.constructor;return}for(const k of Object.keys(o)){let q;try{q=o[k]}catch{continue}tim(q,d+1,sn)}};tim(v.glow,0,new Set());tim(v,0,new Set());const RT=new RC(W*K,H*K,{});RT.texture.colorSpace='srgb';
 for(let i=0;i<2;i++){const x0=ox+i*W,cam=new C(-W/2,W/2,H/2,-H/2,1,2000);cam.position.set(x0+W/2,900,H/2);cam.up.set(0,0,-1);cam.lookAt(x0+W/2,0,H/2);cam.updateMatrixWorld(true);cam.updateProjectionMatrix();
  grp.matrixWorldAutoUpdate=true;for(let k=0;k<4;k++){g.ensure(x0,x0+W,0,H,R);R.setRenderTarget(RT);R.setClearColor(0x05080f,1);R.clear();R.render(v.scene,cam)}
  const px=new Uint8Array(W*K*H*K*4);R.readRenderTargetPixels(RT,0,0,W*K,H*K,px);const im=new ImageData(W*K,H*K);for(let y=0;y<H*K;y++)im.data.set(px.subarray((H*K-1-y)*W*K*4,(H*K-y)*W*K*4),y*W*K*4);for(let j=3;j<im.data.length;j+=4)im.data[j]=255;cx.putImageData(im,i*W*K,0)}
 R.setRenderTarget(null);for(const [c,s] of vis)c.visible=s;v.scene.fog=fg;RT.dispose();return cv.toDataURL('image/png')}"""
def holo(h, t, p):
    W, H, K = 900, 600, 2
    up = lambda a, i=cv2.INTER_LINEAR: cv2.resize(a.astype(np.float32), (W * K, H * K), interpolation=i); soft = lambda m, s: cv2.GaussianBlur(up(m), (0, 0), s)
    st = dict(rgb=np.zeros((H * K, W * K, 3), np.float32), a=np.zeros((H * K, W * K), np.float32))
    def add(mask, col, al):
        m = np.clip(mask, 0, 1).astype(np.float32) * al; st["rgb"] = st["rgb"] * (1 - m[..., None]) + np.array(col, np.float32) * m[..., None]; st["a"] = st["a"] + m * (1 - st["a"])
    hs = cv2.GaussianBlur(up(h), (0, 0), 5); base = np.clip((hs - hs.min()) / max(1e-3, np.percentile(hs, 99) - hs.min()), 0, 1); add(np.ones_like(st["a"]), (40, 150, 190), 0.10); add(base, (70, 205, 240), 0.30)
    rock = cv2.morphologyEx((t == 2).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); r = soft(rock, 1.6); add(r > 0.5, (60, 175, 215), 0.22)
    lv = np.floor(hs / 2.8); e = ((lv != np.roll(lv, 1, 0)) | (lv != np.roll(lv, 1, 1))).astype(np.float32); e[0] = 0; e[:, 0] = 0; add(cv2.GaussianBlur(e, (0, 0), 1.0) * 1.9, (130, 236, 255), 0.85)
    ed = cv2.morphologyEx((r > 0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32); add(cv2.GaussianBlur(ed, (0, 0), 1.0) * 1.8, (205, 249, 255), 0.95)
    f = np.zeros_like(st["a"]); f[::12, ::12] = 1; f = cv2.dilate(f, np.ones((3, 3), np.uint8)); add(f * (up((t == 4).astype(np.float32), cv2.INTER_NEAREST) > 0.5), (190, 130, 255), 0.8); add(f * (up((t == 3).astype(np.float32), cv2.INTER_NEAREST) > 0.5), (214, 170, 110), 0.7)
    add(soft((t == 6) | (t == 11), 1.6), (70, 255, 190), 0.42); l5 = (t == 5).astype(np.float32); add(soft(l5, 11), (255, 120, 40), 0.55); add(soft(l5, 1.6), (255, 176, 70), 0.95); add(soft((t == 7), 1.4), (255, 250, 235), 0.95)
    y, x = np.mgrid[0:H * K, 0:W * K]; q = np.minimum(np.minimum(x, W * K - x) / (W * K * 0.07), np.minimum(y, H * K - y) / (H * K * 0.09)); a = st["a"] * np.clip(q, 0, 1) ** 0.8
    o = cv2.resize(np.dstack([np.clip(st["rgb"], 0, 255), a * 255]).astype(np.float32), (720, 480), interpolation=cv2.INTER_AREA); Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), "RGBA").save(p, quality=62, alpha_quality=62, method=6)
B, G = np.load(npy / "B.npy"), np.load(npy / "G.npy")
for i in range(6): s = np.s_[:, i * 900:(i + 1) * 900]; holo(B[s] * 0.25 - 3, G[s] & 15, ra / f"M{7+i:02d}-holo.webp")
if "--holo" in sys.argv: sys.exit()
with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); pg = br.new_page(viewport={"width": 640, "height": 400}); er = []; pg.on("pageerror", lambda e: er.append(str(e)[:300]))
    pg.goto("file://" + str(goc / "kiem_thu.html") + "?an", wait_until="commit"); pg.wait_for_function("window.__td!==undefined", timeout=500000)
    pg.evaluate("async()=>{__td.setManual(true);await __td.world(2);__td.frame(1/60);return 1}"); dai = Image.new("RGB", (5400, 600))
    for i in range(6):
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate(JS, [i * 900, 2]).split(",")[1]))).convert("RGB")
        im = im.point([min(255, round(255 * (v / 255) ** 0.72 * 1.06)) for v in range(256)] * 3)   # ảnh thu nhỏ: nâng sáng cho dễ đọc
        dai.paste(im.resize((900, 600), Image.LANCZOS), (i * 900, 0))
        im.resize((720, 480), Image.LANCZOS).save(ra / f"M{7+i:02d}.jpg", quality=84, optimize=False); im.save(npy / f"tren_{7+i:02d}.png"); print("M%02d" % (7 + i), flush=True)
    dai.save(ra / "chuong2_ban_do.webp", quality=66, method=6); print("lỗi", er[:3]); br.close()
