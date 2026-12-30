/* ---- Giáp vai nhiều khớp của Bạt Sơn: vòm lớn + 4 tấm trượt mỗi bên, gắn vào xương 05_Shoulder.L/R, trượt theo độ nâng của cánh tay ---- */
function bsPauldAttach(m, D, T) {
  const dec = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Float32Array(u.buffer); };
  const matBy = n => m.mats.find(x => x.name === n) || m.mats[0];
  const meshes = (parts, mirror) => parts.map(p => {
    const P = dec(p.p), N = dec(p.n), U = dec(p.u);
    if (mirror) {
      for (let i = 0; i < P.length; i += 3) { P[i] = -P[i]; N[i] = -N[i]; }
      const sw = (a, k) => { for (let t = 0; t < a.length / k; t += 3) for (let c = 0; c < k; c++) { const x = a[(t + 1) * k + c]; a[(t + 1) * k + c] = a[(t + 2) * k + c]; a[(t + 2) * k + c] = x; } };
      sw(P, 3); sw(N, 3); sw(U, 2);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2));
    const me = new T.Mesh(g, matBy(p.m)); me.frustumCulled = false; me.name = 'giap_vai'; return me;
  });
  const pa = { sides: [], q0: new T.Quaternion(), qa: new T.Quaternion(), qb: new T.Quaternion(), v: new T.Vector3(), r0: new T.Vector3() };
  for (const sd of ['L', 'R']) {
    const mir = sd === 'R', sx = mir ? -1 : 1, bone = m.bones[m.boneIndex['05_Shoulder.' + sd]], arm = m.bones[m.boneIndex['06_UpperArm.' + sd]];
    if (!bone || !arm) continue;
    const mk = (o, f) => { const g = new T.Group(); g.position.set(o.pivot[0] * sx, o.pivot[1], o.pivot[2]); for (const me of meshes(o.parts, mir)) g.add(me); bone.add(g); return { g, f }; };
    pa.sides.push({ bone, arm, rest: new T.Vector3(D.rest[0] * sx, D.rest[1], D.rest[2]), items: [mk(D.L.dome, D.L.dome.f), ...D.L.lames.map(l => mk(l, l.f))] });
  }
  m.pa = pa; return pa;
}
async function bsPauldInit(m) {
  if (!globalThis.__BP) return; const s = globalThis.__BP; globalThis.__BP = null;
  try { const D = JSON.parse(new TextDecoder().decode(await hrUnpack(s))); bsPauldAttach(m, D, { Mesh: Jt, Group: te, BufferGeometry: se, BufferAttribute: ae, Quaternion: an, Vector3: nt }); }
  catch (e) { console.error('Bạt Sơn: không dựng được giáp vai', e) }
}
function bsPauldPose(m) {
  const pa = m.pa; if (!pa) return;
  for (const s of pa.sides) {
    pa.v.copy(s.rest).applyQuaternion(s.arm.quaternion);                    // hướng cánh tay hiện tại (hệ xương đòn)
    pa.qa.setFromUnitVectors(s.rest, pa.v);                                 // xoay "gập/dạng" thuần, bỏ phần xoay dọc trục tay
    pa.qb.copy(s.bone.quaternion).invert(); pa.qa.premultiply(pa.qb); pa.qb.copy(s.bone.quaternion); pa.qa.multiply(pa.qb);   // sang hệ xương vai
    for (const it of s.items) it.g.quaternion.slerpQuaternions(pa.q0, pa.qa, it.f);
  }
}
