#!/usr/bin/env node
// Your second brain: plain code finds the one note and the one section that answers.
// No AI and no packages. Node 18 or later.
//   node brain.js ask "question"      find the best note and section
//   node brain.js save "Title" "text" [--tags a,b] [--type fact] [--links note-a,note-b]
//   Add --system "Name" to put an app, mod, routine or skill in a system (a group of parts that do one job).
//   Add --layer <layer> (projects, apps, routines-and-mods, skills, rules, memory, me-and-goals, library),
//   --home "Project" (where the part was made) and --used-by "A,B" or --used-by all (projects that use it).
//   node brain.js check               index matches notes, links resolve, no orphans
//   node brain.js view                write view.html (the layer view; publish it to the map page)
//   node brain.js selftest            3 broken notes must fail check; view counts must match used_by
//   node brain.js reindex             rebuild index.md from the notes
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const NOTES = path.join(ROOT, 'notes');
const INDEX = path.join(ROOT, 'index.md');
const LOG = path.join(ROOT, 'log.md');

const STOP = new Set(('a an and are as at be but by can do does did for from has have how i i\'m if in into is it its me my of on or our so that the their them then there these this to was we what when where which who why will with you your about any all also am been being could get got had he her here him his just like make made more most much need not now one only other out over own same she should some such than too under up very want way were would yes yet tell show give know think use used using please claude').split(/\s+/));

const today = () => new Date().toISOString().slice(0, 10);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'note';

function stem(w) {
  return w.replace(/(ings|ing|ies|ied|es|ed|s)$/,'').replace(/(.)\1$/, '$1');
}
function words(text) {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9.+#/-]*/g) || [])
    .map(w => w.replace(/[.\/-]+$/,''))
    .filter(w => w.length > 1 && !STOP.has(w));
}
function keys(text) { return [...new Set(words(text).map(stem))]; }

// ---------- notes ----------
function parseNote(file) {
  const raw = fs.readFileSync(path.join(NOTES, file), 'utf8').replace(/^﻿/, '');
  const meta = {}; let body = raw;
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    body = raw.slice(m[0].length);
    for (const line of m[1].split(/\r?\n/)) {
      const kv = line.match(/^(\w+):\s*(.*)$/);
      if (kv) meta[kv[1]] = kv[2].trim();
    }
  }
  const list = v => (v || '').replace(/^\[|\]$/g, '').split(',').map(s => s.trim()).filter(Boolean);
  const id = file.replace(/\.md$/, '');
  const links = new Set(list(meta.links));
  for (const l of body.matchAll(/\[\[([^\]|#]+)/g)) links.add(slug(l[1]));
  return {
    id, file, body,
    title: meta.title || id,
    summary: meta.summary || '',
    type: meta.type || 'fact',
    tags: list(meta.tags),
    risk: meta.risk || '',
    systems: list(meta.system || meta.systems),
    layer: meta.layer || '',
    home: meta.home || '',
    usedByAll: /^all$/i.test((meta.used_by || '').trim()),
    hasUsedBy: meta.used_by !== undefined,
    // projects = the projects that use this part (used_by). Old notes may still have projects:.
    projects: /^all$/i.test((meta.used_by || '').trim()) ? [] : list(meta.used_by !== undefined ? meta.used_by : meta.projects),
    where: meta.where || '',
    updated: meta.updated || '',
    links: [...links].filter(l => l !== id),
    url: (body.match(/https:\/\/claude\.ai\/artifact\/[A-Za-z0-9]+/) || [''])[0],
  };
}
function allNotes() {
  if (!fs.existsSync(NOTES)) return [];
  return fs.readdirSync(NOTES).filter(f => f.endsWith('.md')).sort().map(parseNote);
}

// ---------- index ----------
// One line per note: - [Title](notes/id.md) | type | summary | #tags
function readIndex() {
  if (!fs.existsSync(INDEX)) return [];
  const out = [];
  for (const line of fs.readFileSync(INDEX, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^- \[(.+?)\]\(notes\/(.+?)\.md\)\s*\|\s*(\w*)\s*\|\s*(.*?)\s*\|\s*(.*)$/);
    if (m) out.push({ title: m[1], id: m[2], type: m[3], summary: m[4], tags: (m[5].match(/#[\w-]+/g) || []).map(t => t.slice(1)) });
  }
  return out;
}
function indexLine(n) {
  return `- [${n.title}](notes/${n.id}.md) | ${n.type} | ${n.summary}${n.systems.length ? ' (system: ' + n.systems.join(', ') + ')' : ''}${n.layer ? ' (layer: ' + n.layer + ')' : ''}${n.usedByAll ? ' (used by: all projects)' : n.projects.length ? ' (used by: ' + n.projects.join(', ') + ')' : ''}${n.risk ? ' RISK: ' + n.risk : ''} | ${n.tags.map(t => '#' + t).join(' ')}`;
}
function writeIndex(notes) {
  const groups = {};
  for (const n of notes) (groups[n.type] = groups[n.type] || []).push(n);
  let out = `# Second brain index\n\nRead this first. One line per note: title, type, one-sentence summary, tags.\nUpdated ${today()} by brain.js. ${notes.length} notes.\n`;
  for (const t of Object.keys(groups).sort()) {
    out += `\n## ${t}\n\n` + groups[t].map(indexLine).join('\n') + '\n';
  }
  fs.writeFileSync(INDEX, out);
}
function log(kind, what) {
  if (!fs.existsSync(LOG)) fs.writeFileSync(LOG, '# Second brain log\n\nOne line per change, newest last.\n\n');
  fs.appendFileSync(LOG, `## [${today()}] ${kind} | ${what}\n`);
}

// ---------- ask ----------
const TYPE_WORDS = { mod: 'mod', skill: 'skill', routine: 'routine', project: 'project', rule: 'rule', lesson: 'lesson', app: 'app', doc: 'doc', decision: 'rule' };
const RULE_WORDS = ['decide', 'decision', 'decid', 'rule', 'allow', 'allowed', 'must', 'never'];
const RISK_WORDS = ['delete', 'risk', 'risky', 'danger', 'send', 'pay', 'cost', 'network', 'data', 'safe'];
function scoreEntry(q, e, raw) {
  let bonus = 0;
  if (RULE_WORDS.some(w => raw.includes(w)) && e.type === 'rule') bonus += 1.5;
  if (RISK_WORDS.some(w => raw.includes(w)) && /RISK:/.test(e.summary)) bonus += 1.5;
  const title = keys(e.title), sum = keys(e.summary), tags = e.tags.map(stem), id = keys(e.id.replace(/-/g, ' '));
  let s = 0;
  for (const k of q) {
    if (title.includes(k) || id.includes(k)) s += 3;
    else if (tags.includes(k)) s += 2.5;
    else if (sum.includes(k)) s += 1.5;
    else if (k.length > 4 && [...title, ...sum, ...tags].some(w => w.startsWith(k) || k.startsWith(w) && w.length > 3)) s += 0.75;
  }
  return s > 0 ? s + bonus : 0;
}
function sections(body) {
  const parts = []; let cur = { head: '(top)', lines: [] };
  for (const line of body.split(/\r?\n/)) {
    if (/^#{1,4}\s/.test(line)) { if (cur.lines.join('').trim()) parts.push(cur); cur = { head: line.replace(/^#+\s*/, ''), lines: [] }; }
    else cur.lines.push(line);
  }
  if (cur.lines.join('').trim()) parts.push(cur);
  return parts.map(p => ({ head: p.head, text: p.lines.join('\n').trim() }));
}
function bestSection(q, note) {
  const secs = sections(note.body);
  let best = null;
  for (const s of secs) {
    const h = keys(s.head), t = keys(s.text);
    let sc = 0;
    for (const k of q) { if (h.includes(k)) sc += 2; if (t.includes(k)) sc += 1; }
    if (!best || sc > best.score) best = { ...s, score: sc };
  }
  return best;
}
const GENERIC = new Set(['installed', 'current', 'list', 'item', 'thing', 'setup', 'there', 'exist', 'kind']);
function bodyScore(q, note, raw) {
  const text = (note.body + ' ' + note.risk + ' ' + note.where).toLowerCase();
  const bk = new Set(keys(text));
  let s = 0;
  for (const k of q) if (bk.has(k)) s += 0.6;
  // Phrase bonus: two question words side by side that also sit side by side in the note.
  const w = words(raw);
  for (let i = 0; i + 1 < w.length; i++) if (text.includes(w[i] + ' ' + w[i + 1])) s += 2.5;
  // Quoted text in the question is a strong signal.
  for (const m of raw.matchAll(/"([^"]{3,})"/g)) if (text.includes(m[1])) s += 3;
  return s;
}
function printList(title, rows) {
  console.log(title); console.log('---');
  const CAP = 60; rows = [...rows].sort((a, b) => /RISK:/.test(b.summary) - /RISK:/.test(a.summary)); rows.slice(0, CAP).forEach(e => console.log(`- ${e.title} (notes/${e.id}.md): ${e.summary}`)); console.log('---');
  console.log(`${rows.length} found${rows.length > CAP ? `, first ${CAP} shown (risky first). Ask a narrower question to see the rest` : ''}. Cite index.md. Open a note only if a detail is missing.`);
}
function ask(question) {
  const q = keys(question);
  const index = readIndex();
  if (!index.length) return console.log('The index is empty. Run: node brain.js reindex');
  const raw = question.toLowerCase();
  // Group question: list every part of a named system or project. A part can be in several systems and projects.
  {
    const all = allNotes(), sysQ = /\bsystems?\b/.test(raw), projQ = /\bprojects?\b/.test(raw);
    const groups = (field) => [...new Set(all.flatMap(n => n[field]))];
    const match = nm => raw.includes(nm.toLowerCase()) || nm.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !['claude', 'code'].includes(w)).some(w => new RegExp('\\b' + w).test(raw));
    const run = (field, label, q) => { const names = groups(field); const hit = names.filter(match); if (!hit.length && !(q && /\b(which|list|all|what)\b/.test(raw) && new RegExp('\\b' + label + 's\\b').test(raw))) return false;
      const show = hit.length ? hit : names; console.log(`QUESTION: ${question}\n${label.toUpperCase()}S: ${show.join(', ')}`);
      for (const nm of show) { const l = all.filter(n => n[field].includes(nm)); console.log(`\n## ${nm} (${l.length} parts)`); for (const n of l) console.log(`- ${n.title} | ${n.type} | ${n.summary}${n.risk ? ' RISK: ' + n.risk : ''} (notes/${n.id}.md)`); }
      console.log('\nCite the notes/ paths above in your answer.'); return true; };
    if (sysQ && run('systems', 'system', true)) return;
    // Use count: "which skill is used the most", "which parts are not used by any project".
    if (/most used|used (the )?most|least used|not used|unused|no project|used by/.test(raw)) {
      const nP = all.filter(n => n.type === 'project').length;
      const lt = Object.keys(TYPE_WORDS).find(t => new RegExp('\\b' + t + 's?\\b').test(raw));
      const layerOf = { skill: 'skills', mod: 'routines-and-mods', routine: 'routines-and-mods', app: 'apps', rule: 'rules', doc: 'memory' };
      const pool = all.filter(n => STACK.has(n.layer) && (!lt || n.layer === layerOf[TYPE_WORDS[lt]]));
      const cnt = n => n.usedByAll ? nP : n.projects.length;
      const rows = pool.sort((x, y) => cnt(y) - cnt(x) || x.title.localeCompare(y.title));
      console.log(`QUESTION: ${question}\nMODE: use count = number of projects in used_by (used_by: all = all ${nP} projects)\n---`);
      for (const n of rows) console.log(`${String(cnt(n)).padStart(2)} | ${n.title} | ${n.usedByAll ? 'all projects' : n.projects.join(', ') || 'NOT USED'} (notes/${n.id}.md)`);
      console.log('---\nCite the notes/ paths above in your answer.'); return;
    }
    // Built-on question: "what is My App built on", "which skills does My Website use".
    const projNotes = all.filter(n => n.type === 'project'), pname = n => n.title.replace(/^Project:\s*/, '');
    const pHit = projNotes.filter(n => raw.includes(pname(n).toLowerCase()));
    if (pHit.length && /\b(built|build|use|uses|used|using|depend|depends|need|needs|parts?|skills?|rules?|apps?|mods?|routines?)\b/.test(raw)) {
      console.log(`QUESTION: ${question}\nMODE: built-on list (used_by in each note), by layer, top to bottom`);
      for (const pn of pHit) {
        const nm = pname(pn), mine = all.filter(n => n.projects.includes(nm) && n.id !== pn.id), shared = all.filter(n => n.usedByAll);
        console.log(`\n## ${nm} is built on ${mine.length} parts of its own + ${shared.length} parts that every project uses (notes/${pn.id}.md)`);
        for (const L of LAYERS.slice(1, 6)) { const a = mine.filter(n => n.layer === L), b = shared.filter(n => n.layer === L); if (!a.length && !b.length) continue;
          console.log(`${L}: ` + [...a.map(n => n.title), ...(b.length ? [`(all projects: ${b.map(n => n.title).join(', ')})`] : [])].join('; ')); }
      }
      console.log('\nCite the notes/ paths above in your answer.'); return;
    }
    if (projQ && /\b(use|uses|part|parts|in|belong)\b/.test(raw) && run('projects', 'project', true)) return;
  }
  const listWord = /\b(which|list|all|what are|how many)\b/.test(raw);
  const riskQ = RISK_WORDS.some(w => raw.includes(w)) || /money|internet|online/.test(raw);
  const listType = listWord && Object.keys(TYPE_WORDS).find(t => new RegExp('\\b' + t + 's?\\b').test(raw));
  // Pure list: only the type word (plus generic words) is left, e.g. "which skills do I have".
  const rest = q.filter(k => !GENERIC.has(k) && !Object.keys(TYPE_WORDS).some(t => k === stem(t) || k === t));
  if (listType && rest.length === 0) {
    const t = TYPE_WORDS[listType];
    return printList(`QUESTION: ${question}\nMODE: list from index.md only, type "${t}"`, index.filter(e => e.type === t));
  }
  // Risk list: "which items can cost money or reach the network" -> every RISK line in the index.
  if (riskQ && listWord && !listType && rest.length <= 6) {
    const rows = index.filter(e => /RISK:/.test(e.summary));
    return printList(`QUESTION: ${question}\nMODE: risk list from index.md (every item with a RISK note)`, rows);
  }
  const notes = Object.fromEntries(allNotes().map(n => [n.id, n]));
  const ranked = index.map(e => {
    let s = scoreEntry(q, e, raw);
    if (notes[e.id]) s += bodyScore(q, notes[e.id], raw);
    if (listType && e.type === TYPE_WORDS[listType]) s += 1;
    return { e, s };
  }).filter(r => r.s > 0).sort((a, b) => b.s - a.s);
  console.log(`QUESTION: ${question}\nKEYWORDS: ${q.join(', ') || '(none)'}`);
  // Filtered list: "which mods were made by Anthropic" -> the mods whose note holds a telling word, with the line.
  if (listType) {
    const t = TYPE_WORDS[listType], pool = Object.values(notes).filter(n => n.type === t);
    const hits = new Map();
    for (const k of rest) {
      const DAY = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.test(k);
      const has = pool.filter(n => { const t = n.title + ' ' + n.summary + ' ' + n.body + ' ' + n.risk; return keys(t).includes(k) || (DAY && /every day|daily/i.test(t)); });
      if (!has.length || has.length >= pool.length || (pool.length >= 5 && has.length > pool.length * 0.5)) continue;
      for (const n of has) {
        const line = [n.summary, ...n.body.split(/\r?\n/)].find(l => !/^#/.test(l) && (keys(l).includes(k) || (DAY && /every day|daily/i.test(l)))) || n.summary;
        if (!hits.has(n.id)) hits.set(n.id, { n, lines: new Set() });
        hits.get(n.id).lines.add(line.trim().slice(0, 300));
      }
    }
    if (hits.size) {
      console.log(`FILTERED LIST: ${t} notes that match (${hits.size} of ${pool.length})`); console.log('---');
      for (const { n, lines } of hits.values()) console.log(`- ${n.title} (notes/${n.id}.md): ${[...lines].join(' / ')}`);
      console.log('---');
    }
  }
  if (!ranked.length) return console.log('RESULT: no note matches. Answer from general knowledge, and say that the brain has nothing on this.');
  // Show the top note, plus up to 2 more when they score close (questions that need more than one note).
  const shown = ranked.filter((r, i) => i === 0 || (i < 3 && r.s >= ranked[0].s * 0.75));
  const cap = shown.length > 1 ? 1200 : 2500;
  const seen = new Set();
  for (const r of shown) {
    if (!notes[r.e.id]) { console.log(`RESULT: the index lists notes/${r.e.id}.md but the file is missing. Run: node brain.js check`); continue; }
    const note = notes[r.e.id];
    let sec = bestSection(q, note), via = '', src = note;
    const ptr = sec && sec.text.length < 220 && (sec.text.match(/\[\[([^\]|#]+)/) || sec.text.match(/notes\/([\w-]+)\.md/));
    if (ptr && notes[slug(ptr[1])] && !seen.has(slug(ptr[1]))) {
      console.log(`SOURCE: notes/${note.id}.md, section "${sec.head}"\n---\n${sec.text}\n---`);
      src = notes[slug(ptr[1])]; sec = bestSection(q, src); via = ` (pointer from notes/${note.id}.md)`;
    }
    if (seen.has(src.id)) continue; seen.add(src.id);
    console.log(`SOURCE: notes/${src.id}.md, section "${sec.head}"${via}`);
    console.log(`NOTE: ${src.title}${src.updated ? ' (updated ' + src.updated + ')' : ''}`);
    console.log(`SUMMARY: ${src.summary}${src.risk ? '\nRISK: ' + src.risk : ''}${src.where ? '\nWHERE: ' + src.where : ''}`);
    console.log('---');
    console.log(sec.text.length > cap ? sec.text.slice(0, cap) + `\n[...section cut at ${cap} characters]` : sec.text);
    console.log('---');
  }
  const others = ranked.slice(shown.length, shown.length + 3).map(r => `notes/${r.e.id}.md`);
  if (others.length) console.log(`NEXT BEST (open only if the text above does not answer): ${others.join(', ')}`);
  console.log('Cite the SOURCE line(s) above in your answer.');
}

const LAYERS = ['projects', 'apps', 'routines-and-mods', 'skills', 'rules', 'memory', 'me-and-goals', 'library'];
const STACK = new Set(LAYERS.slice(1, 6));
// ---------- save ----------
function flag(args, name) { const i = args.indexOf('--' + name); if (i < 0) return ''; const v = args[i + 1] || ''; args.splice(i, 2); return v; }
function save(args) {
  const tags = flag(args, 'tags'), type = flag(args, 'type') || 'fact', links = flag(args, 'links'), summary = flag(args, 'summary'), where = flag(args, 'where') || 'Second brain note', system = flag(args, 'system'), projectsF = flag(args, 'used-by') || flag(args, 'projects'), layer = flag(args, 'layer'), home = flag(args, 'home');
  const [title, ...rest] = args; const text = rest.join(' ').trim();
  if (!title || !text) return console.log('Use: node brain.js save "Title" "text" [--tags a,b] [--type fact] [--links note-id] [--summary "one line"] [--where "places it is kept"] [--system "A,B"] [--layer skills] [--home "My Project"] [--used-by "My Project,My App" | --used-by all]');
  if (layer && !LAYERS.includes(layer)) return console.log('--layer must be one of: ' + LAYERS.join(', '));
  const id = slug(title); const file = path.join(NOTES, id + '.md');
  const sum = summary || text.split(/(?<=[.!?])\s/)[0].slice(0, 160);
  if (fs.existsSync(file)) {
    fs.appendFileSync(file, `\n## Update ${today()}\n\n${text}\n`);
    let raw = fs.readFileSync(file, 'utf8').replace(/^updated:.*$/m, `updated: ${today()}`);
    fs.writeFileSync(file, raw);
    log('update', title);
    console.log(`Updated notes/${id}.md (added a dated section).`);
  } else {
    fs.mkdirSync(NOTES, { recursive: true });
    fs.writeFileSync(file, `---\ntitle: ${title}\nsummary: ${sum}\ntype: ${type}\n${layer ? 'layer: ' + layer + '\n' : ''}${home ? 'home: ' + home + '\n' : ''}${projectsF ? 'used_by: ' + (/^all$/i.test(projectsF) ? 'all' : '[' + projectsF + ']') + '\n' : ''}${system ? 'system: [' + system + ']\n' : ''}tags: [${tags}]\nlinks: [${links}]\nwhere: ${where}\nupdated: ${today()}\n---\n\n${text}\n`);
    log('save', title);
    console.log(`Saved notes/${id}.md.`);
  }
  writeIndex(allNotes());
  console.log('Index updated.');
  console.log('KEEP IN STEP: if this is a lasting fact, preference or decision about the user, also add it to the Global Memory doc (section 5 for how to work with the user, section 4 for decisions, section 6 for a new system) and to project memory, then re-save here with --where naming every place.');
}

// ---------- check ----------
function check() {
  const notes = allNotes(), ids = new Set(notes.map(n => n.id)), index = readIndex(), inIdx = new Set(index.map(e => e.id));
  const problems = [];
  for (const n of notes) if (!inIdx.has(n.id)) problems.push(`Not in index: notes/${n.id}.md`);
  for (const e of index) if (!ids.has(e.id)) problems.push(`Index line has no file: ${e.id}`);
  for (const n of notes) {
    if (!n.summary) problems.push(`No summary: notes/${n.id}.md`);
    for (const l of n.links) if (!ids.has(l)) problems.push(`Broken link in ${n.id}: [[${l}]]`);
    if (!LAYERS.includes(n.layer)) problems.push(`No layer (or a wrong one) in notes/${n.id}.md: add layer: one of ${LAYERS.join(', ')}`);
    else if (STACK.has(n.layer) && !n.hasUsedBy) problems.push(`No used_by in notes/${n.id}.md: add used_by: [Project, ...] or used_by: all`);
    const pnames = new Set(notes.filter(x => x.type === 'project').map(x => x.title.replace(/^Project:\s*/, '')));
    for (const pr of n.projects) if (!pnames.has(pr)) problems.push(`Unknown project "${pr}" in used_by of notes/${n.id}.md`);
  }
  const linked = new Set(); notes.forEach(n => n.links.forEach(l => { linked.add(l); linked.add(n.id); }));
  for (const n of notes) if (!linked.has(n.id)) problems.push(`Orphan (no links in or out): ${n.id}`);
  // Risk lines: mods, routines and apps that have no risk field. The user confirms each once (then write risk: none).
  const noRisk = notes.filter(n => ['routines-and-mods', 'apps'].includes(n.layer) && !n.risk);
  const stale = viewStale();
  console.log(`${notes.length} notes, ${index.length} index lines.`);
  if (noRisk.length) console.log(`Confirm once (${noRisk.length} mods, routines and apps have no risk line; add risk: <what it can do wrong> or risk: none): ` + noRisk.map(n => n.id).join(', '));
  if (stale) console.log('WARNING: ' + stale);
  console.log(problems.length ? `${problems.length} problem(s):\n` + problems.map(p => '- ' + p).join('\n') : 'PASS: no problems.');
  process.exitCode = problems.some(p => !p.startsWith('Orphan')) ? 1 : 0;
}

// ---------- graph ----------
function graph() {
  const notes = allNotes(); const ids = new Set(notes.map(n => n.id));
  // Compact data so the page stays small with tens of thousands of notes: empty fields left out, links as index pairs.
  const pos = new Map(notes.map((n, i) => [n.id, i]));
  const nodes = notes.map(n => { const o = { id: n.id, title: n.title, type: n.type, summary: n.summary.length > 160 ? n.summary.slice(0, 157) + '...' : n.summary };
    if (n.risk) o.risk = n.risk; if (n.systems.length) o.sys = n.systems; if (n.projects.length) o.proj = n.projects; if (n.layer) o.layer = n.layer; if (n.usedByAll) o.all = 1; if (n.home) o.home = n.home; if (n.where) o.where = n.where; if (n.tags.length) o.tags = n.tags.slice(0, 4); if (n.updated) o.updated = n.updated; if (n.url) o.url = n.url; return o; });
  const edges = []; const seen = new Set();
  for (const n of notes) for (const l of n.links) if (ids.has(l)) { const a = pos.get(n.id), b = pos.get(l), k = a < b ? a + '|' + b : b + '|' + a; if (!seen.has(k)) { seen.add(k); edges.push([a, b]); } }
  // Skills used: a part with --projects "X" is linked to the note "Project: X", so each project shows the skills it uses.
  const projNote = new Map(notes.filter(n => n.type === 'project').map(n => [n.title.replace(/^Project:\s*/, '').toLowerCase(), n.id]));
  for (const n of notes) for (const pr of n.projects) { const pid = projNote.get(pr.toLowerCase()); if (!pid || pid === n.id) continue; const a = pos.get(n.id), b = pos.get(pid), k = a < b ? a + '|' + b : b + '|' + a; if (!seen.has(k)) { seen.add(k); edges.push([a, b]); } }
  const tpl = fs.readFileSync(path.join(ROOT, 'graph-template.html'), 'utf8');
  const html = tpl.replace('/*DATA*/null', () => JSON.stringify({ nodes, edges, built: today() }).replace(/</g, '\\u003c'));
  fs.writeFileSync(path.join(ROOT, 'graph.html'), html);
  console.log(`Wrote graph.html: ${nodes.length} nodes, ${edges.length} links. Open it in a browser.`);
}

// ---------- view (the layer view: one row per layer, cards sorted by use count) ----------
function shortName(t) { return t.replace(/^(Project|Skill|Mod|Rule|Routine|Plugin|Lesson):\s*/i, ''); }
function newestNoteTime() { let t = 0; for (const f of fs.readdirSync(NOTES)) if (f.endsWith('.md')) t = Math.max(t, fs.statSync(path.join(NOTES, f)).mtimeMs); return t; }
function viewData() {
  const notes = allNotes();
  const projects = notes.filter(n => n.type === 'project').map(n => ({ id: n.id, name: n.title.replace(/^Project:\s*/, '') }));
  const nodes = notes.map(n => { const o = { id: n.id, title: n.title, name: shortName(n.title), type: n.type, layer: n.layer, summary: n.summary };
    if (n.risk) o.risk = n.risk; if (n.home) o.home = n.home; if (n.usedByAll) o.all = 1; else if (n.projects.length) o.used = n.projects;
    if (n.where) o.where = n.where; if (n.links.length) o.links = n.links; if (n.tags.length) o.tags = n.tags.slice(0, 6); if (n.updated) o.updated = n.updated; if (n.url) o.url = n.url; return o; });
  return { projects, nodes, built: new Date().toISOString(), newest: new Date(newestNoteTime()).toISOString() };
}
function view() {
  const data = viewData();
  const tpl = fs.readFileSync(path.join(ROOT, 'view-template.html'), 'utf8');
  const html = tpl.replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
  const mb = Buffer.byteLength(html) / 1048576;
  if (mb > 15) { console.log(`STOP: view.html would be ${mb.toFixed(1)} MB, over the 15 MB safe size (artifact limit 16 MB). Split the page.`); process.exitCode = 1; return; }
  fs.writeFileSync(path.join(ROOT, 'view.html'), html);
  const big = Object.entries(data.nodes.reduce((a, n) => (a[n.layer] = (a[n.layer] || 0) + 1, a), {})).filter(([, c]) => c > 24);
  console.log(`Wrote view.html: ${data.nodes.length} cards, ${data.projects.length} projects, ${(mb * 1024).toFixed(0)} KB. Built ${data.built}.`);
  if (big.length) console.log('Rows over 24 cards show "+N more": ' + big.map(([l, c]) => `${l} (${c})`).join(', '));
  console.log('Next: publish view.html to the map page ({{BRAIN_MAP_URL}}).');
}
function viewStale() {
  const f = path.join(ROOT, 'view.html'); if (!fs.existsSync(f)) return 'view.html does not exist yet: run node brain.js view';
  const m = fs.readFileSync(f, 'utf8').match(/"built":"([^"]+)"/); if (!m) return 'view.html has no build time: run node brain.js view';
  const built = Date.parse(m[1]), newest = newestNoteTime();
  return newest > built + 1000 ? `view is stale: a note changed at ${new Date(newest).toISOString()}, after the build at ${m[1]}. Run node brain.js view and republish.` : '';
}

// ---------- selftest (3 broken sample notes must fail check; view counts must match used_by) ----------
function selftest() {
  const os = require('os'); const { execFileSync } = require('child_process');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-test-'));
  fs.mkdirSync(path.join(tmp, 'notes'));
  for (const f of ['brain.js', 'view-template.html']) fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));
  for (const f of fs.readdirSync(NOTES)) if (f.endsWith('.md')) fs.copyFileSync(path.join(NOTES, f), path.join(tmp, 'notes', f));
  const bad = {
    'zz-no-layer.md': '---\ntitle: Test no layer\nsummary: test\ntype: skill\nused_by: all\nlinks: [goals]\n---\nx\n',
    'zz-no-used-by.md': '---\ntitle: Test no used_by\nsummary: test\ntype: skill\nlayer: skills\nlinks: [goals]\n---\nx\n',
    'zz-unknown-project.md': '---\ntitle: Test unknown project\nsummary: test\ntype: skill\nlayer: skills\nused_by: [No Such Project]\nlinks: [goals]\n---\nx\n',
  };
  for (const [f, t] of Object.entries(bad)) fs.writeFileSync(path.join(tmp, 'notes', f), t);
  let out = '', failed = false;
  try { execFileSync(process.execPath, [path.join(tmp, 'brain.js'), 'reindex'], { encoding: 'utf8' }); out = execFileSync(process.execPath, [path.join(tmp, 'brain.js'), 'check'], { encoding: 'utf8' }); }
  catch (e) { failed = true; out = (e.stdout || '') + (e.stderr || ''); }
  const results = [];
  results.push(['check fails on the 3 broken notes', failed && /No layer.*zz-no-layer/.test(out) && /No used_by.*zz-no-used-by/.test(out) && /Unknown project "No Such Project"/.test(out)]);
  const d = viewData(); const np = d.projects.length; let wrong = 0;
  for (const n of allNotes()) { const v = d.nodes.find(x => x.id === n.id); const c = v.all ? np : (v.used || []).length; if (c !== (n.usedByAll ? np : n.projects.length)) wrong++; }
  results.push([`view has one card per note (${d.nodes.length}) and every count matches used_by`, d.nodes.length === allNotes().length && wrong === 0]);
  fs.rmSync(tmp, { recursive: true, force: true });
  for (const [name, ok] of results) console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
  process.exitCode = results.every(r => r[1]) ? 0 : 1;
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'ask') ask(args.join(' '));
else if (cmd === 'save') save(args);
else if (cmd === 'check') check();
else if (cmd === 'view') view();
else if (cmd === 'selftest') selftest();
else if (cmd === 'reindex') { writeIndex(allNotes()); log('reindex', 'index rebuilt'); console.log('Index rebuilt.'); }
else console.log('Commands: ask "question" | save "Title" "text" | check | view | selftest | reindex');
