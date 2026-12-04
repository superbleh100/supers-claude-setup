#!/usr/bin/env node
// Two-way sync plan for your second brain: cloud folder <-> PC copy.
// Usage: node sync.js plan <cloudDir> <pcDir> <baseManifest.json>   -> prints JSON plan, changes nothing
//        node sync.js manifest <dir> <out.json>                       -> writes a manifest (path -> sha256)
// Rules: a file changed on one side only goes to the other side; changed on both = CLASH (the user picks);
// if one side only added lines at the end of the other side's text, the longer side wins (no clash);
// a file missing on one side that was in the base = DELETE proposal (never automatic).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SKIP = [/\.png$/i, /\.jpe?g$/i];   // images stay cloud-only
function walk(dir, rel = '', out = {}) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (SKIP.some(x => x.test(r))) continue;
    if (e.isDirectory()) walk(dir, r, out);
    else out[r] = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, r)).toString('utf8').replace(/\r\n/g, '\n')).digest('hex');
  }
  return out;
}
const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'manifest') { fs.writeFileSync(b, JSON.stringify(walk(a), null, 1)); console.log('manifest written', Object.keys(walk(a)).length, 'files'); process.exit(0); }
if (cmd !== 'plan') { console.error('usage: plan <cloud> <pc> <base> | manifest <dir> <out>'); process.exit(1); }
const cloud = walk(a), pc = walk(b), base = fs.existsSync(c) ? JSON.parse(fs.readFileSync(c, 'utf8')) : {};
const plan = { toPC: [], toCloud: [], clashes: [], deleteProposals: [], same: 0 };
for (const f of new Set([...Object.keys(cloud), ...Object.keys(pc), ...Object.keys(base)])) {
  const x = cloud[f], y = pc[f], o = base[f];
  if (x && y && x === y) { plan.same++; continue; }
  if (x && !y) { if (o && o === x) plan.deleteProposals.push({ file: f, deletedOn: 'PC' }); else if (o && o !== x) plan.clashes.push({ file: f, why: 'changed in cloud, deleted on PC' }); else plan.toPC.push(f); continue; }
  if (!x && y) { if (o && o === y) plan.deleteProposals.push({ file: f, deletedOn: 'cloud' }); else if (o && o !== y) plan.clashes.push({ file: f, why: 'changed on PC, deleted in cloud' }); else plan.toCloud.push(f); continue; }
  if (!x && !y) continue;
  if (o === x) plan.toCloud.push(f);          // only PC changed
  else if (o === y) plan.toPC.push(f);        // only cloud changed
  else {
    // Append-only files (log.md): if one side is the other side plus new lines at the end, nothing is lost by
    // sending the longer side, so it is not a clash.
    const tx = fs.readFileSync(path.join(a, f), 'utf8').replace(/\r\n/g, '\n'), ty = fs.readFileSync(path.join(b, f), 'utf8').replace(/\r\n/g, '\n');
    if (tx.startsWith(ty)) plan.toPC.push(f);
    else if (ty.startsWith(tx)) plan.toCloud.push(f);
    else plan.clashes.push({ file: f, why: o ? 'changed on both sides' : 'new on both sides, different text' });
  }
}
console.log(JSON.stringify(plan, null, 1));
