"""Tạo data/mo_hinh/lod.js: các mức chi tiết rút gọn (LOD) cho mọi mô hình vẽ theo lô.
Mở game thật, lấy lưới đã gộp của từng loại (src/render/joint-batch.js), rút gọn bằng meshoptimizer (rut_gon.mjs), ghi bảng chỉ số theo số thứ tự góc
tam giác của lưới gốc kèm dấu vết (số góc + mã băm). Lưới đổi mà chưa chạy lại công cụ này thì game tự bỏ qua LOD của loại đó.
Cách chạy:  npm install meshoptimizer --prefix <thư mục>   rồi   python3 -I tao_lod.py <thư mục>/node_modules
Chạy lại mỗi khi thêm hoặc sửa mô hình."""
import sys, json, base64, pathlib, subprocess, tempfile, os
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]; NM = pathlib.Path(sys.argv[1]).resolve()
tmp = pathlib.Path(tempfile.mkdtemp(prefix='lod_'))
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 500}); pg.goto(f'file://{R}/kiem_thu.html?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('()=>{__td.setManual(true);window.__b64=(a)=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};return 1}')
    keys = pg.evaluate('()=>Object.entries(__td.view.baked).filter(([k,b])=>b.one&&b.one.solid).map(([k])=>k)'); meta = {}
    for k in keys:
        r = pg.evaluate("""(k)=>{const b=__td.view.baked[k],g=b.one.solid,u=g.userData,n=u.total,F=(a)=>{const v=new Float32Array(a.count*Math.min(3,a.itemSize));const s=Math.min(3,a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<s;c++)v[i*s+c]=c===0?a.getX(i):c===1?a.getY(i):a.getZ(i);return v};
          return {n,h:u.mark,scale:b.scale,pos:__b64(F(g.attributes.position)),nor:__b64(F(g.attributes.normal)),uv:__b64(F(g.attributes.uv)),j:__b64(g.attributes.aJ.array),idx:__b64(Uint32Array.from(g.index.array.subarray(0,n)))}}""", k)
        for q in ('pos', 'nor', 'uv', 'j', 'idx'): (tmp / f'{k}.{q}').write_bytes(base64.b64decode(r.pop(q)))
        meta[k] = r
    br.close()
(tmp / 'meta.json').write_text(json.dumps(meta)); out = R / 'data/mo_hinh/lod.js'
subprocess.run(['node', str(pathlib.Path(__file__).parent / 'rut_gon.mjs'), str(tmp), str(NM), str(out)], check=True)
print('đã ghi', out, round(out.stat().st_size / 1048576, 2), 'MB')
