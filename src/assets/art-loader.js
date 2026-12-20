/**
 * Nạp mô hình 3D và kết cấu từ window.__ART (dữ liệu trong thư mục data/), tạo vật liệu.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Fh = (s) => Uint8Array.from(atob(s), (t) => t.charCodeAt(0)).buffer;
var dw = ["bo", "khuyen", "coc", "doi", "cu", "chua", "no", "giap", "gai", "te", "me", "phi"];
var pw = [
  "base",
  "pod",
  "nha_linh",
  "nha_may",
  "nghien_cuu",
  "vien_cong_nghe",
  "xuong_thep",
  "xuong_tinh",
  "xuong_plasma",
  "quan_sat",
  "tru",
  "sieu_phao",
  "sua_chua",
  "mai_che",
  "radar",
  "thu_loi",
  "cach_ly",
  "loc_khi",
  "tan_nhiet",
];
var mw = [
  "s04",
  "s05",
  "s06",
  "s07",
  "s08",
  "s09",
  "s10",
  "s11",
  "b01",
  "b02",
  "b03",
  "b04",
  "o_quai",
  "b02c",
  "spore",
  "tunnel",
  "wall",
];
var gw = [
  "xa_thu",
  "ban_tia",
  "ong_phong",
  "cong_binh",
  "khien",
  "phao_thu",
  "xe_tang",
  "phao",
  "ten_lua",
  "phong_khong",
  "phun_lua",
  ...dw,
  ...pw,
  ...mw,
];
async function sx(s = gw, t = "art/") {
  let e = {};
  return (
    await Promise.all(
      s.map(async (n) => {
        let i = globalThis.__ART?.[n] ?? (await fetch(t + n + ".json").then((c) => c.json())),
          r = new Image();
        ((r.src = i.tex), await r.decode());
        let o = new In(r);
        ((o.colorSpace = ln), (o.flipY = !1), (o.anisotropy = 4), (o.needsUpdate = !0));
        let a = {};
        for (let [c, l] of Object.entries(i.parts)) {
          let u = new se(),
            h = l.pos16
              ? Float32Array.from(new Int16Array(Fh(l.pos16)), (p) => p * l.q)
              : new Float32Array(Fh(l.pos));
          (u.setAttribute("position", new ae(h, 3)),
            l.idx && u.setIndex(new ae(new Uint16Array(Fh(l.idx)), 1)),
            u.setAttribute(
              "normal",
              new ae(
                Float32Array.from(new Int8Array(Fh(l.nrm)), (p) => p / 127),
                3
              )
            ),
            u.setAttribute(
              "uv",
              new ae(
                Float32Array.from(new Uint16Array(Fh(l.uv)), (p) => p / 65535),
                2
              )
            ),
            l.ao &&
              u.setAttribute(
                "occl",
                new ae(
                  Float32Array.from(new Uint8Array(Fh(l.ao)), (p) => p / 255),
                  1
                )
              ),
            (a[c] = u));
        }
        e[n] = { parts: a, joints: i.joints, tex: o };
      })
    ),
    e
  );
}
function Qr(s, t, e, n = 0.55, i = 0.6) {
  let r = new Ja({ map: s, emissiveMap: s });
  return (
    r.color.setScalar(n),
    r.emissive.setScalar(i),
    (r.userData.art = !0),
    (r.onBeforeCompile = (o) => {
      ((o.uniforms.rimColor = { value: new Lt(t).multiplyScalar(e) }),
        (o.fragmentShader =
          `uniform vec3 rimColor;
` +
          o.fragmentShader
            .replace(
              "#include <emissivemap_fragment>",
              `#include <emissivemap_fragment>
      { vec3 c = texture2D(map, vMapUv).rgb; float g = smoothstep(.10, .38, max(c.b - c.r, min(c.r, c.b) - c.g)); totalEmissiveRadiance += c * g * .65; }`
            )
            .replace(
              "#include <opaque_fragment>",
              `#include <opaque_fragment>
      gl_FragColor.rgb += rimColor * pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.5);`
            )));
    }),
    (r.customProgramCacheKey = () => "art" + t),
    r
  );
}
