// Ghép các file trong src/ (theo src/manifest.json) thành js/game.js.
// Dùng: node tools/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8'));

const parts = [manifest.wrapperStart];
for (const rel of manifest.files) {
  const file = path.join(srcDir, rel);
  if (!fs.existsSync(file)) {
    console.error('Thiếu file trong manifest: ' + rel);
    process.exit(1);
  }
  parts.push(fs.readFileSync(file, 'utf8'));
}
parts.push(manifest.wrapperEnd);

const out = path.join(root, 'js', 'game.js');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, parts.join('\n') + '\n');
console.log('Đã ghép ' + manifest.files.length + ' file -> js/game.js (' + (fs.statSync(out).size / 1e6).toFixed(2) + ' MB)');

/* trang kiểm thử nội bộ: index.html cộng bảng kiểm thử. Không đưa vào bản chơi trên web */
const trang = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
fs.writeFileSync(
  path.join(root, 'kiem_thu.html'),
  trang
    .replace(/<title>[^<]*<\/title>/, '<title>KIỂM THỬ NỘI BỘ — ELYSION-9</title>')
    .replace('<body>', '<body>\n<!-- Tạo bởi tools/build.mjs từ index.html, không sửa tay -->\n<script src="tools/kiem_thu/bang.js"></script>'),
);
