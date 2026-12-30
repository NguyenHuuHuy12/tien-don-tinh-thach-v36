import { THREE } from '../kit.mjs';
import { setQ } from './hdkit.mjs';
import { writeFileSync } from 'node:fs';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const q = +(process.argv[2] || 1); setQ(q);
const { buildInfernoHD } = await import('./inferno_hd.mjs');
const { bake } = await import('./anim.mjs');
const t0 = Date.now(), r = buildInfernoHD(), { group, tris, bones } = r.build();
const clips = bake(r, group);
const box = new THREE.Box3().setFromObject(group);
console.log({ q, tris, bones, parts: r.parts.length, ms: Date.now() - t0, min: box.min.toArray().map(v => +v.toFixed(2)), max: box.max.toArray().map(v => +v.toFixed(2)), clips: clips.map(c => c.name) });
if (process.argv[3]) {
  group.traverse(o => { if (o.isSkinnedMesh) { let g = o.geometry; for (const k of ['normal']) { const a = g.attributes[k]; for (let i = 0; i < a.count; i++) { const v = new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i)).normalize(); a.setXYZ(i, v.x, v.y, v.z); } } o.geometry = mergeVertices(g, 1e-5); } o.userData = {}; });
  globalThis.FileReader ||= class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };
  const glb = await new GLTFExporter().parseAsync(group, { binary: true, trs: true, animations: clips });
  writeFileSync(process.argv[3], Buffer.from(glb)); console.log('bytes', glb.byteLength);
}
