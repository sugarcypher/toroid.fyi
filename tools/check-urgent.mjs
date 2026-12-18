// Checks every urgent message in /assets/urgent-messages.js against the page it
// cites: each quote (or table cell) must appear word for word in that page's text.
// Usage: node tools/check-urgent.mjs   (exit 1 on any mismatch)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/urgent-messages.js'), 'utf8'), ctx);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', rarr: '→' };
const norm = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(parseInt(e[1].toLowerCase() === 'x' ? e.slice(2) : e.slice(1), e[1].toLowerCase() === 'x' ? 16 : 10)) : (ENT[e] ?? m))
  .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/ ([.,;:!?])/g, '$1').trim();
const pageText = (src) => {
  const f = path.join(root, src, 'index.html');
  let h = fs.readFileSync(f, 'utf8').replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return norm(h);
};
let bad = 0, n = 0;
for (const [gate, list] of Object.entries(ctx.window.TWL_URGENT)) for (const m of list) {
  const t = pageText(m.src);
  const parts = m.cells ? m.cells.map(c => c[1]) : [m.q];
  for (const p of parts) { n++; if (!t.includes(norm(p))) { bad++; console.log('MISSING', gate, '→', m.src, ':', p.slice(0, 90)); } }
}
console.log(`${n - bad}/${n} quotes found verbatim · total messages ${ctx.window.TWL_URGENT_TOTAL}`);
process.exit(bad ? 1 : 0);
