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
