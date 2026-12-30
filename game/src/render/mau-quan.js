/**
 * Màu sơn của quân ta: nhuộm lại lớp giáp ngay trong shader để quân tách khỏi mặt đất nâu xám.
 *  - Ảnh kết cấu gốc giữ nguyên. Mỗi điểm ảnh của giáp được xếp vào một trong ba nhóm rồi đổi màu: thép và vết bẩn nâu, sơn cam, đèn và kính xanh (giữ nguyên).
 *  - Chỉ áp cho quân, xe, SM, Titan, máy bay, thợ mỏ. Nhà, quái, cảnh trí không đổi.
 *  - Đổi được giữa trận (khóa tdtt_mauquan). Chỉ là hình, không đụng tới mô phỏng.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* thep: màu thép; thepK: độ sáng, độ phẳng (số mũ càng nhỏ thì chỗ tối càng được nâng); cam: màu mảng sơn cam; camK: độ sáng; nen: phần sáng tối thiểu của thép */
const MQ_BANG = {
  xanh: { thep: [0.17, 0.42, 0.92], thepK: 2.6, thepG: 0.85, cam: [1, 0.3, 0.015], camK: 2.1, nen: 0.016 },
  sang: { thep: [0.9, 0.95, 1], thepK: 1.75, thepG: 0.74, cam: [1, 0.25, 0.01], camK: 1.8, nen: 0.014 },
  cam: { thep: [1, 0.3, 0.025], thepK: 2.1, thepG: 0.82, cam: [0.9, 0.93, 1], camK: 1.5, nen: 0.01 },
  goc: null,
};
/* KL: lính dùng mô hình mới (linh-moi.js) giữ đúng màu của mô hình ở "xanh" và "goc", chỉ nhuộm khi chọn "sang", "cam" */
const MQ = {
  id: "xanh",
  KL: { value: 0 },
  U: { sonK: { value: 1 }, sonT: { value: null }, sonC: { value: null }, sonP: { value: null } },
};
const MQ_GL = `uniform float sonK; uniform vec3 sonT, sonC; uniform vec4 sonP;
vec3 son(vec3 c){ float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = (mx - mn) / max(mx, 1e-3), l = dot(c, vec3(0.3, 0.59, 0.11));
  float cam = step(c.b, c.r) * smoothstep(0.42, 0.78, s) * smoothstep(0.03, 0.12, mx), xanh = smoothstep(0.2, 0.5, max(c.b - c.r, min(c.r, c.b) - c.g) / max(mx, 1e-3)) * smoothstep(0.03, 0.1, mx);
  /* chỗ sáng nhất ngả về trắng cho ra mép kim loại, chỗ tối vẫn tối để giữ khối */
  vec3 t = mix(sonT, vec3(dot(sonT, vec3(0.3, 0.59, 0.11)) * 1.5), 0.45 * smoothstep(0.12, 0.6, l)) * (sonP.w + sonP.x * pow(l, sonP.y)), o = sonC * mx * sonP.z;
  return mix(c, mix(mix(t, o, cam), c, xanh), sonK); }
`;
/* Đánh dấu thân: quân, quái, nhà ghi độ đục 0 vào ảnh cảnh chính (mọi lúc khác là 1), nhờ vậy lượt hậu kỳ biết chỗ nào là thân
   và chỉ vẽ viền sáng quanh thân, không phủ viền hồng của quái lên người lính, lên nhà hay lên chính chân của nó. */
const THAN = { value: 1 };
function thanDau(o) {
  if (o.uniforms.thanA) return;
  o.uniforms.thanA = THAN;
  o.fragmentShader = "uniform float thanA;\n" + o.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n#ifdef OPAQUE\n gl_FragColor.a = thanA;\n#endif");
}
/* chèn vào vật liệu của quân: gọi trong onBeforeCompile, sau khi các phần khác đã chèn xong */
function mqShader(o, art) {
  Object.assign(o.uniforms, MQ.U);
  thanDau(o);
  o.fragmentShader =
    MQ_GL +
    (art
      ? o.fragmentShader
          .replace("#include <map_fragment>", "vec3 sonM = son(texture2D(map, vMapUv).rgb); diffuseColor.rgb *= sonM;")
          .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= sonM;")
      : o.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n vec3 sonG = diffuseColor.rgb; diffuseColor.rgb = son(sonG);"));
}
/* như Of (tông ACES) nhưng có màu sơn của quân */
function mqMat(m) {
  Of(m);
  let f = m.onBeforeCompile;
  m.onBeforeCompile = (o) => (f(o), mqShader(o, !1));
  m.customProgramCacheKey = () => "filmic-son";
  return m;
}
function mqDat(id) {
  let b = MQ_BANG[id] || null,
    U = MQ.U,
    q = b || MQ_BANG.xanh;
  MQ.id = b ? id : "goc";
  U.sonK.value = b ? 1 : 0;
  MQ.KL.value = b && id !== "xanh" ? 1 : 0;
  U.sonT.value = new nt(...q.thep);
  U.sonC.value = new nt(...q.cam);
  U.sonP.value = new Xe(q.thepK, q.thepG, q.camK, q.nen);
}
try {
  MQ.id = localStorage.getItem("tdtt_mauquan") || MQ.id;
} catch {}
mqDat(MQ.id);
/* người chơi đổi màu: nhớ lựa chọn, rồi chụp lại ảnh thẻ từng loại quân (mỗi nhịp một ảnh cho khỏi khựng) */
function mqChon(id) {
  mqDat(id);
  try {
    localStorage.setItem("tdtt_mauquan", MQ.id);
  } catch {}
  for (let k of ["mauquan", "mauquan2"]) xt(k) && (xt(k).value = MQ.id);
  let L = Object.keys(ee).filter((t) => Ac[t]);
  clearTimeout(MQ.hen);
  (function tiep() {
    let t = L.shift();
    if (!t) return;
    let cu = Ac[t],
      cu2 = lE[t],
      doi = (a, b) => {
        for (let im of document.images) im.src === a && (im.src = b);
      };
    let moi = vt.icon(t);
    moi && ((Ac[t] = moi), doi(cu, moi));
    cu2 && (delete lE[t], doi(cu2, e5(t)));
    MQ.hen = setTimeout(tiep, 40);
  })();
}
