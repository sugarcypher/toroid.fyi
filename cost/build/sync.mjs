#!/usr/bin/env node
// Single-source-of-truth build for /cost/ — The Real Cost of Governance Without Representation.
//
//   Edit  cost/data/ledger.json   →   run  `node cost/build/sync.mjs`
//
// It writes the ledger, minified, between the /*__LEDGER_START__*/ and /*__LEDGER_END__*/
// sentinels in cost/index.html. Idempotent; safe to re-run. It refuses to write if the data
// would close the <script> element, if a figure cites a source id missing from the annex,
// or if a source in the annex is cited nowhere.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dataPath = join(root, 'data', 'ledger.json');
const htmlPath = join(root, 'index.html');

const d = JSON.parse(readFileSync(dataPath, 'utf8'));
const fail = (m) => { console.error('ERROR: ' + m); process.exit(1); };

// every cited id must exist; every listed source must be cited
const ids = new Set(d.sources.map((s) => s.id));
const cited = new Set();
(function walk(v, key) {
  if (Array.isArray(v)) {
    if (key === 'src' || key === 'votes_src') v.forEach((x) => cited.add(x));
    else v.forEach((x) => walk(x));
  } else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) if (k !== 'sources') walk(x, k);
  } else if (key === 'source' && typeof v === 'string') cited.add(v);
})(d);
const html0 = readFileSync(htmlPath, 'utf8');
// ids hard-coded in the page template (outside the data block) also count as cited
for (const m of html0.replace(/\/\*__LEDGER_START__\*\/[\s\S]*?\/\*__LEDGER_END__\*\//, '').matchAll(/'(S\d+)'/g)) cited.add(m[1]);
const missing = [...cited].filter((x) => !ids.has(x));
if (missing.length) fail('cited but not in the annex: ' + missing.join(', '));
const unused = [...ids].filter((x) => !cited.has(x));
if (unused.length) fail('in the annex but cited nowhere: ' + unused.join(', '));

const blob = JSON.stringify(d);
if (/<\/script/i.test(blob)) fail('data contains </script');

const re = /\/\*__LEDGER_START__\*\/[\s\S]*?\/\*__LEDGER_END__\*\//;
if (!re.test(html0)) fail('ledger sentinels not found in index.html');
const html = html0.replace(re, () => `/*__LEDGER_START__*/${blob}/*__LEDGER_END__*/`);
if (html !== html0) writeFileSync(htmlPath, html);
console.log(`cost: v${d.meta.version} · ${d.sources.length} sources · ${html === html0 ? 'unchanged' : 'written'}`);
