// Mọi tệp trong src/ dùng chung một phạm vi: tên trùng thì tệp sau đè tệp trước mà không báo lỗi. Bài này tìm tên khai báo hai lần và tên chưa khai báo.
// Dùng: node tools/kiem_thu/trung_ten.mjs [js/game.js]   (cần acorn: npm install, hoặc ACORN=<thư mục acorn>)
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const req = createRequire(import.meta.url);
const acorn = req(process.env.ACORN || "acorn");
const code = fs.readFileSync(process.argv[2] || path.join(root, "js/game.js"), "utf8");
const ast = acorn.parse(code, { ecmaVersion: "latest" });
const body = ast.body[0].expression.callee.body.body;
const names = new Map(), dup = [];
const pat = (p, f) => p && (p.type === "Identifier" ? f(p.name) : p.type === "ObjectPattern" ? p.properties.forEach((q) => pat(q.value || q.argument, f)) : p.type === "ArrayPattern" ? p.elements.forEach((q) => pat(q, f)) : p.type === "AssignmentPattern" ? pat(p.left, f) : p.type === "RestElement" && pat(p.argument, f));
const add = (n, k) => (names.has(n) ? dup.push(n) : names.set(n, k));
for (const n of body) {
  if (n.type === "FunctionDeclaration" || n.type === "ClassDeclaration") add(n.id.name, n.type);
  else if (n.type === "VariableDeclaration") for (const d of n.declarations) pat(d.id, (x) => add(x, n.kind));
}
// tên dùng mà không thấy khai báo ở đâu (trong bundle) và không phải của trình duyệt
const G = new Set("window document console Math JSON Object Array Map Set WeakMap WeakSet WeakRef Promise Symbol Proxy Reflect Error TypeError RangeError Number String Boolean Date RegExp BigInt Infinity NaN undefined arguments isNaN isFinite parseInt parseFloat performance requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval addEventListener removeEventListener localStorage sessionStorage navigator location matchMedia innerWidth innerHeight devicePixelRatio Image ImageData ImageBitmap createImageBitmap OffscreenCanvas Path2D Blob URL fetch atob btoa TextDecoder TextEncoder AudioContext webkitAudioContext Float32Array Float64Array Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array BigInt64Array BigUint64Array ArrayBuffer SharedArrayBuffer DataView Response Request Headers DOMParser self globalThis getComputedStyle HTMLElement HTMLImageElement HTMLCanvasElement Event CustomEvent PointerEvent KeyboardEvent MouseEvent ResizeObserver MutationObserver IntersectionObserver queueMicrotask structuredClone crypto WebAssembly Worker XMLHttpRequest ProgressEvent WebGL2RenderingContext WebGLRenderingContext VideoFrame XRWebGLBinding XRWebGLLayer XRRigidTransform __THREE_DEVTOOLS__ process eval alert confirm history screen visualViewport reportError FileReader AbortController MessageChannel DOMException speechSynthesis scrollTo open close top parent name event CSS ReadableStream DecompressionStream CompressionStream decodeURIComponent encodeURIComponent escape unescape SpeechSynthesisUtterance indexedDB IDBKeyRange".split(" "));
const undef = new Map();
const walk = (n, sc) => {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) return n.forEach((x) => walk(x, sc));
  const T = n.type;
  if (!T) return;
  if (T === "Identifier") return void ([...sc].some((s) => s.has(n.name)) || names.has(n.name) || G.has(n.name) || undef.set(n.name, (undef.get(n.name) || 0) + 1));
  if (T === "FunctionDeclaration" || T === "FunctionExpression" || T === "ArrowFunctionExpression") {
    const s = new Set(["arguments"]);
    n.id && s.add(n.id.name);
    n.params.forEach((p) => pat(p, (x) => s.add(x)));
    decl(n.body, s, true);
    n.params.forEach((p) => walkPat(p, [...sc, s]));
    return walk(n.body, [...sc, s]);
  }
  if (T === "ClassExpression" || T === "ClassDeclaration") {
    const s = new Set(n.id ? [n.id.name] : []);
    walk(n.superClass, sc);
    return walk(n.body, [...sc, s]);
  }
  if (T === "BlockStatement" || T === "ForStatement" || T === "ForInStatement" || T === "ForOfStatement" || T === "SwitchStatement" || T === "StaticBlock") {
    const s = new Set();
    decl(n, s, false);
    sc = [...sc, s];
  }
  if (T === "CatchClause") {
    const s = new Set();
    n.param && pat(n.param, (x) => s.add(x));
    return walk(n.body, [...sc, s]);
  }
  if (T === "MemberExpression") return walk(n.object, sc), n.computed && walk(n.property, sc);
  if (T === "Property" || T === "MethodDefinition" || T === "PropertyDefinition") return n.computed && walk(n.key, sc), walk(n.value, sc);
  if (T === "LabeledStatement") return walk(n.body, sc);
  if (T === "BreakStatement" || T === "ContinueStatement" || T === "MetaProperty") return;
  for (const k in n) k !== "type" && k !== "start" && k !== "end" && walk(n[k], sc);
};
const walkPat = (p, sc) => {
  if (!p) return;
  if (p.type === "AssignmentPattern") walk(p.right, sc), walkPat(p.left, sc);
  else if (p.type === "ObjectPattern") p.properties.forEach((q) => walkPat(q.value || q.argument, sc));
  else if (p.type === "ArrayPattern") p.elements.forEach((q) => walkPat(q, sc));
};
// khai báo trong một khối; fn: gom cả var ở các khối con
function decl(n, s, fn) {
  const go = (m, top) => {
    if (!m || typeof m !== "object") return;
    if (Array.isArray(m)) return m.forEach((x) => go(x, top));
    if (!m.type) return;
    if (m.type === "FunctionDeclaration" || m.type === "ClassDeclaration") return void (top && m.id && s.add(m.id.name));
    if (/^(FunctionExpression|ArrowFunctionExpression|ClassExpression)$/.test(m.type)) return;
    if (m.type === "VariableDeclaration" && (top || (fn && m.kind === "var"))) m.declarations.forEach((d) => pat(d.id, (x) => s.add(x)));
    if (!fn && !top) return;
    for (const k in m) k !== "type" && go(m[k], false);
  };
  const L = n.type === "BlockStatement" || n.type === "StaticBlock" ? n.body : n.type === "SwitchStatement" ? n.cases.flatMap((c) => c.consequent) : [n.init, n.left].filter(Boolean);
  L.forEach((x) => go(x, true));
}
for (const n of body) walk(n, []);
const un = [...undef].filter(([k]) => !G.has(k));
console.log(`${names.size} tên ở phạm vi chung · trùng: ${dup.length ? [...new Set(dup)].join(", ") : "không"} · chưa khai báo: ${un.length ? un.map(([k, v]) => k + "×" + v).join(", ") : "không"}`);
process.exit(dup.length || un.length ? 1 : 0);
