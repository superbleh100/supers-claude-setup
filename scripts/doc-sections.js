#!/usr/bin/env node
// Turns a saved read of the Global Memory doc (Claude Docs output: JSON with an "xml" field, or the XML itself)
// into one text file per section, one line per table row, so export-diff.js can compare them run to run.
//   node scripts/doc-sections.js READ_FILE OUT_DIR "6. System inventory" "7. Project standard"
// Writes OUT_DIR/memory-doc-section-6.md and so on. Reads and writes nothing else.
'use strict';
const fs = require('fs');
const path = require('path');
const [file, outDir, ...wanted] = process.argv.slice(2);
if (!file || !outDir || !wanted.length) { console.log('Usage: node scripts/doc-sections.js READ_FILE OUT_DIR "6. System inventory" ...'); process.exit(2); }
let raw = fs.readFileSync(file, 'utf8');
try { const arr = JSON.parse(raw); if (Array.isArray(arr)) raw = arr.map(x => x.text || '').join(''); } catch { /* not a JSON array */ }
// The read may start with a notice line, and its JSON may begin with any key ("verdict", "notesForClaude"...).
let i = -1;
for (let k = raw.indexOf('{"'); k >= 0; k = raw.indexOf('{"', k + 1)) { if (/"xml"\s*:/.test(raw.slice(k))) { i = k; break; } }
let xml = raw;
if (i >= 0) { const s = raw.slice(i); let depth = 0, end = 0, q = false;
  for (let k = 0; k < s.length; k++) { const ch = s[k]; if (q) { if (ch === '\\') k++; else if (ch === '"') q = false; } else if (ch === '"') q = true; else if (ch === '{') depth++; else if (ch === '}') { depth--; if (!depth) { end = k + 1; break; } } }
  const j = JSON.parse(s.slice(0, end)); xml = (j.data && j.data.xml) || j.xml; }
const unesc = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
let x = xml.replace(/<paragraph[^>]*heading='(\d)'[^>]*>/g, (m, n) => '\n' + '#'.repeat(+n) + ' ')
  .replace(/<\/(paragraph|row|item)>/g, '\n').replace(/<\/cell>/g, ' | ')
  .replace(/<mention[^>]*name='([^']*)'[^>]*\/>/g, '@$1').replace(/<date[^>]*value='([^']*)'[^>]*\/>/g, '$1').replace(/<[^>]+>/g, '');
const lines = unesc(x).split('\n').map(l => l.trim()).filter(Boolean);
fs.mkdirSync(outDir, { recursive: true });
for (const w of wanted) {
  const a = lines.findIndex(l => /^##? /.test(l) && l.replace(/^#+ /, '') === w);
  if (a < 0) { console.log('Section not found: ' + w); process.exitCode = 1; continue; }
  let b = lines.findIndex((l, k) => k > a && /^## /.test(l)); if (b < 0) b = lines.length;
  const body = lines.slice(a, b), out = [body[0], body[1]], rows = []; let cur = null;
  for (const l of body.slice(3)) {
    if (/^\d+$/.test(l)) { if (cur) rows.push(cur); cur = [l]; }
    else if (cur) { if (l !== '|') cur.push(l.replace(/^\|\s*/, '').trim()); }
    else out.push(l);
  }
  if (cur) rows.push(cur);
  const name = 'memory-doc-section-' + w.split('.')[0] + '.md';
  fs.writeFileSync(path.join(outDir, name), [...out, '', ...rows.map(r => r.join(' | '))].join('\n') + '\n');
  console.log(`${name}: ${rows.length} rows`);
}
