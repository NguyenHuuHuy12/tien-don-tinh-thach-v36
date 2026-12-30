// So sánh js/game.js với bản gốc lưu trong luu_tru/game.v36.goc.js bằng cây cú pháp (AST).
// Hai bản phải tương đương về mã chạy (khác nhau chỉ ở khoảng trắng, chú thích, dấu ; thừa, cách tách khai báo).
// Cần: npm install (cài acorn). Dùng: node tools/verify.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as acorn from 'acorn';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function topLevel(code) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest' });
  const body = ast.body[0].expression.callee.body.body;
  const out = [];
  for (const n of body) {
    if (n.type === 'EmptyStatement') continue; // dấu ; thừa không có tác dụng
    if (n.type === 'VariableDeclaration' && n.declarations.length > 1) {
      for (const d of n.declarations) out.push({ type: 'VariableDeclaration', declarations: [d], kind: n.kind });
    } else out.push(n);
  }
  return out;
}
const strip = (k, v) => {
  if (k === 'start' || k === 'end' || k === 'raw') return undefined;
  if (typeof v === 'bigint') return String(v);
  if (Array.isArray(v)) return v.filter((x) => !(x && x.type === 'EmptyStatement')); // dấu ; thừa trong thân hàm
  return v;
};

const a = topLevel(read('luu_tru/game.v36.goc.js'));
const b = topLevel(read('js/game.js'));
console.log('Số câu lệnh (sau khi tách khai báo): gốc ' + a.length + ', mới ' + b.length);
if (a.length !== b.length) { console.error('KHÁC SỐ LƯỢNG'); process.exit(1); }
for (let i = 0; i < a.length; i++) {
  if (JSON.stringify(a[i], strip) !== JSON.stringify(b[i], strip)) {
    console.error('KHÁC tại câu lệnh #' + i);
    process.exit(1);
  }
}
console.log('OK: js/game.js tương đương bản gốc.');
