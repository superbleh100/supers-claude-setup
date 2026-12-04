#!/usr/bin/env node
// Export diff: keeps this public repo in step with the owner's live Claude setup.
// It compares the live setup with snapshots taken at the last export, so it sees only real changes,
// even though the repo copies were cleaned of personal details.
//   node scripts/export-diff.js --list FILE            report only: changes nothing (default)
//   node scripts/export-diff.js --list FILE --json     the same report as JSON
//   node scripts/export-diff.js --list FILE --init     take the first snapshots (writes only the state folder)
//   node scripts/export-diff.js --list FILE --apply    merge the changes into this repo; holds anything unsafe
//   node scripts/export-diff.js --list FILE --mark-seen PART   accept a part as it is now (after you dealt with it by hand)
// FILE is your private export list (see docs/export.md). Keep it, its snapshots and your private words
// outside this repo: they name your own parts and words.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { KIT, walk, privacyHits, readWords } = require('./lib');

const args = process.argv.slice(2);
const opt = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const listFile = opt('--list');
if (!listFile) { console.log('Give your export list: --list FILE. See docs/export.md.'); process.exit(2); }
const LIST = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const here = p => (p.startsWith('~') ? path.join(require('os').homedir(), p.slice(1)) : path.resolve(path.dirname(path.resolve(listFile)), p));
const STATE = here(LIST.state || 'export-state');
const SNAP = path.join(STATE, 'snapshots');
const HELD = path.join(STATE, 'held');
const words = readWords(here(LIST.privacyWords || 'privacy-words.txt'));
const replace = LIST.replace || [];
const mode = args.includes('--apply') ? 'apply' : args.includes('--init') ? 'init' : args.includes('--mark-seen') ? 'seen' : 'report';

const TEXT = /\.(md|txt|json|js|mjs|cjs|ts|html|css|py|ya?ml|sh|ps1|svg|xsd|xml|csv|toml)$|(^|\/)(LICENSE|NOTICE)[^/]*$/i;
const read = f => (fs.existsSync(f) ? fs.readFileSync(f) : null);
const same = (a, b) => a && b && Buffer.compare(a, b) === 0;
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');
const IGNORE = new RegExp((LIST.ignore || ['\\.bak', 'base-manifest\\.json$', '(^|/)node_modules/', '(^|/)\\.git/']).join('|'));
const files = dir => (fs.existsSync(dir) ? walk(dir).map(f => rel(dir, f)).filter(f => !IGNORE.test(f)).sort() : []);
const write = (f, data) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const scrub = text => replace.reduce((t, [from, to]) => t.split(from).join(to), text);

// Live skills: every folder with a SKILL.md under the skill roots.
const live = {};
const roots = (LIST.skillRoots || []).map(here).flatMap(r => (r.endsWith('/*') || r.endsWith('\\*') ? (fs.existsSync(r.slice(0, -2)) ? fs.readdirSync(r.slice(0, -2)).map(n => path.join(r.slice(0, -2), n)).filter(d => fs.statSync(d).isDirectory()) : []) : [r]));
for (const root of roots) {
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) continue;
  for (const n of fs.readdirSync(root)) if (fs.existsSync(path.join(root, n, 'SKILL.md'))) live[n] = path.join(root, n);
}
const decisions = LIST.skills || {};
const repoSkill = (n, d) => path.join(KIT, 'skills', d.group || 'core', n);

// Each row: part, kind, status, detail, and the file changes behind it.
const rows = [];
const row = (part, kind, status, detail, changes = [], dirs = null) => rows.push({ part, kind, status, detail, changes, dirs });

// Compare a live file with its snapshot; returns null when nothing changed.
function fileChange(liveF, snapF, repoF, name) {
  const L = read(liveF), S = read(snapF);
  if (same(L, S)) return null;
  return { file: name, live: liveF, snap: snapF, repo: repoF, how: !L ? 'removed' : !S ? 'added' : 'changed' };
}

// Compare a live folder with its snapshot, file by file.
function dirRow(part, kind, liveDir, snapDir, repoDir, addDetail) {
  if (!fs.existsSync(snapDir)) {
    const inRepo = fs.existsSync(repoDir);
    row(part, kind, inRepo ? 'NO SNAPSHOT' : 'ADD', inRepo ? 'Run --init to take its first snapshot' : addDetail, [], { liveDir, snapDir, repoDir });
    return;
  }
  const names = [...new Set([...files(liveDir), ...files(snapDir)])];
  const ch = names.map(f => fileChange(path.join(liveDir, f), path.join(snapDir, f), path.join(repoDir, f), f)).filter(Boolean);
  row(part, kind, ch.length ? 'CHANGED' : 'SAME', ch.length ? ch.map(c => `${c.how} ${c.file}`).join(', ') : '', ch, { liveDir, snapDir, repoDir });
}

// 1. Skills.
for (const n of Object.keys(live).sort()) {
  const d = decisions[n];
  if (!d) { row('skill ' + n, 'skill', 'NEW', 'In your account but not in the export list: choose include or exclude'); continue; }
  if (d.decision === 'exclude') { row('skill ' + n, 'skill', 'EXCLUDED', d.why || 'excluded'); continue; }
  dirRow('skill ' + n, 'skill', live[n], path.join(SNAP, 'skills', n), repoSkill(n, d), `Goes into the repo at skills/${d.group || 'core'}/${n}; needs a domain in setup/catalog.json`);
}
for (const [n, d] of Object.entries(decisions)) {
  if (d.decision === 'include' && !live[n]) row('skill ' + n, 'skill', 'REMOVED', 'Gone from your account: remove it from the repo too? (ask)');
}

// 1b. Folders (Claude Code parts, mods, tools).
for (const f of LIST.folders || []) {
  if (!fs.existsSync(here(f.live))) { row(f.part, 'folder', 'NO SOURCE', 'Live folder not found: ' + f.live); continue; }
  dirRow(f.part, 'folder', here(f.live), path.join(SNAP, 'folders', f.part), path.join(KIT, f.repo), 'Goes into the repo at ' + f.repo);
}

// 2. Single files (rules, brain.js, ...) and report-only parts (inventory, Project standard).
for (const f of LIST.files || []) {
  const liveF = here(f.live), snapF = path.join(SNAP, 'files', f.part);
  if (!fs.existsSync(liveF)) { row(f.part, f.repo ? 'file' : 'report', 'NO SOURCE', 'Live file not found: ' + f.live); continue; }
  if (!fs.existsSync(snapF)) { row(f.part, f.repo ? 'file' : 'report', 'NO SNAPSHOT', 'Run --init to take its first snapshot'); continue; }
  const c = fileChange(liveF, snapF, f.repo ? path.join(KIT, f.repo) : null, f.repo || f.part);
  row(f.part, f.repo ? 'file' : 'report', c ? 'CHANGED' : 'SAME', c ? (f.repo ? `changed ${f.repo}` : 'Changed: update the repo by hand (see the diff), then --mark-seen ' + f.part) : '', c ? [c] : []);
}

// Line diff of snapshot -> live, for the report.
function lineDiff(a, b) {
  try { return execFileSync('git', ['diff', '--no-index', '--no-color', '-U1', a, b], { encoding: 'utf8' }); }
  catch (e) { return (e.stdout || '').split('\n').slice(4).join('\n'); }
}

// 3. Actions.
if (mode === 'init') {
  let n = 0;
  for (const r of rows.filter(r => r.status === 'NO SNAPSHOT')) {
    if (r.dirs) for (const f of files(r.dirs.liveDir)) write(path.join(r.dirs.snapDir, f), read(path.join(r.dirs.liveDir, f)));
    else { const f = LIST.files.find(x => x.part === r.part); write(path.join(SNAP, 'files', f.part), read(here(f.live))); }
    n++;
  }
  console.log(`Snapshots taken for ${n} parts in ${STATE}. Parts that already had one were left as they were.`);
  process.exit(0);
}
if (mode === 'seen') {
  // Accept a part as it is now: its live copy becomes the snapshot. Use after you dealt with it by hand.
  const part = opt('--mark-seen'); const r = rows.find(x => x.part === part || x.part === 'skill ' + part);
  if (!r) { console.log('No part named ' + part + '. Part names are in the report.'); process.exit(2); }
  if (r.dirs) { fs.rmSync(r.dirs.snapDir, { recursive: true, force: true }); for (const f of files(r.dirs.liveDir)) write(path.join(r.dirs.snapDir, f), read(path.join(r.dirs.liveDir, f))); }
  else { const f = LIST.files.find(x => x.part === r.part); write(path.join(SNAP, 'files', f.part), read(here(f.live))); }
  console.log('Marked as seen: ' + r.part);
  process.exit(0);
}
const held = [];
function hold(r, c, why, text) {
  held.push({ part: r.part, file: c ? c.file : '', why });
  if (text != null) write(path.join(HELD, r.part.replace(/\s+/g, '-'), c ? c.file : 'all'), text);
}
// Merge one changed file into the repo: repo copy + (snapshot -> live) change, then scrub and scan.
function mergeOne(r, c, dry = false) {
  const holdNow = (...a) => { if (!dry) hold(...a); };
  const L = read(c.live);
  if (c.how === 'removed') { holdNow(r, c, 'Removed from your live copy: delete it from the repo by hand if you agree'); return false; }
  if (!TEXT.test(c.file)) { holdNow(r, c, 'Not a text file: check it and copy it by hand'); return false; }
  if (c.how === 'changed' && !fs.existsSync(c.repo)) { holdNow(r, c, 'The repo left this file out on purpose: check the change by hand'); return false; }
  let out, conflict = false;
  if (c.how === 'added') out = scrub(L.toString('utf8'));
  else {
    // Scrub both sides first, so they line up with the repo copy, which already has placeholders.
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'export-'));
    const base = path.join(tmp, 'base'), theirs = path.join(tmp, 'live');
    fs.writeFileSync(base, scrub(read(c.snap).toString('utf8'))); fs.writeFileSync(theirs, scrub(L.toString('utf8')));
    try { out = execFileSync('git', ['merge-file', '-p', '-L', 'repo', '-L', 'last export', '-L', 'live', c.repo, base, theirs], { encoding: 'utf8' }); }
    catch (e) { out = e.stdout; conflict = true; }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const hits = privacyHits(out, words);
  if (conflict) { holdNow(r, c, 'The repo copy and your live copy changed the same lines: merge by hand', out); return false; }
  if (hits.length) { holdNow(r, c, 'Personal details: ' + hits.slice(0, 3).map(h => `line ${h.line} ${h.why}`).join('; '), out); return false; }
  if (!dry) { write(c.repo, out); write(c.snap, L); }
  return true;
}
let applied = 0;
if (mode === 'apply') {
  for (const r of rows) {
    if (r.status === 'CHANGED' && r.kind !== 'report') for (const c of r.changes) if (mergeOne(r, c)) applied++;
    if (r.status === 'ADD') {
      const { liveDir, snapDir, repoDir } = r.dirs;
      // All or nothing: a new part goes in only when none of its files is held.
      const cs = files(liveDir).map(f => ({ file: f, live: path.join(liveDir, f), snap: path.join(snapDir, f), repo: path.join(repoDir, f), how: 'added' }));
      if (cs.every(c => mergeOne(r, c, true))) { cs.forEach(c => mergeOne(r, c)); applied++; }
      else cs.forEach(c => { if (!mergeOne(r, c, true)) mergeOne(r, c, false); });
    }
  }
}

// 4. Report.
const count = s => rows.filter(r => r.status === s).length;
const result = { mode, date: new Date().toISOString().slice(0, 10), rows: rows.map(({ changes, dirs, ...r }) => r), held, applied };
if (args.includes('--json')) { console.log(JSON.stringify(result, null, 2)); process.exit(held.length ? 1 : 0); }
console.log(`Export diff (${mode === 'apply' ? 'applied' : 'report only, nothing changed'})`);
console.log(`Same: ${count('SAME')}, changed: ${count('CHANGED')}, to add: ${count('ADD')}, new (need your choice): ${count('NEW')}, removed: ${count('REMOVED')}, excluded: ${count('EXCLUDED')}\n`);
for (const r of rows.filter(r => !['SAME', 'EXCLUDED'].includes(r.status))) {
  console.log(`${r.status.padEnd(11)} ${r.part}${r.detail ? ': ' + r.detail : ''}`);
  if (mode === 'report') for (const c of r.changes) if (c.how === 'changed' && (TEXT.test(c.file) || r.kind === 'report')) console.log(lineDiff(c.snap, c.live).split('\n').map(l => '      ' + l).join('\n'));
}
if (mode === 'apply') {
  console.log(`\nApplied: ${applied} file or skill changes.`);
  for (const h of held) console.log(`HELD        ${h.part} ${h.file}: ${h.why}`);
  if (held.length) console.log(`\nHeld drafts are in ${HELD}. Nothing held was written to the repo.`);
  console.log('Next: node scripts/build-docs.js, node scripts/check-kit.js, node scripts/privacy-scan.js');
}
process.exit(held.length ? 1 : 0);
