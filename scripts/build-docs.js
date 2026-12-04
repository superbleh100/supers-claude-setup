#!/usr/bin/env node
// Builds docs/catalog.md (every part, its domain, where it works, what runs by itself)
// from setup/catalog.json and each skill's SKILL.md. Run it after you add or change a part.
//   node scripts/build-docs.js
'use strict';
const fs = require('fs');
const path = require('path');
const { KIT } = require('./lib');

const cat = JSON.parse(fs.readFileSync(path.join(KIT, 'setup/catalog.json'), 'utf8'));
const groups = { core: 'Made for this setup', borrowed: 'Borrowed (license kept)', ecc: 'Adapted from ECC (MIT)' };
const skills = [];
for (const g of Object.keys(groups)) {
  const dir = path.join(KIT, 'skills', g);
  for (const name of fs.readdirSync(dir).sort()) {
    const t = fs.readFileSync(path.join(dir, name, 'SKILL.md'), 'utf8');
    const m = t.match(/^description:\s*"?(.*?)"?\s*$/m);
    let desc = m ? m[1].replace(/\\"/g, '"') : '';
    desc = desc.split(/(?<=\.)\s+(?=Use |Triggers|TRIGGER)/)[0];
    if (desc.length > 200) desc = desc.slice(0, 197).replace(/\s+\S*$/, '') + '…';
    const domain = cat.skillDomains[name];
    if (!domain) throw new Error('No domain for skill ' + name + ' in setup/catalog.json');
    skills.push({ name, group: g, desc, domain });
  }
}
for (const n of Object.keys(cat.skillDomains)) if (!skills.find(s => s.name === n)) throw new Error('catalog.json names a missing skill: ' + n);

let md = '# Catalog of every part\n\n';
md += `This page is built by \`node scripts/build-docs.js\` from \`setup/catalog.json\` and each SKILL.md. Do not edit it by hand.\n\n`;
md += `Totals: ${skills.length} account skills (${skills.filter(s => s.group === 'core').length} made for this setup, ${skills.filter(s => s.group === 'borrowed').length} borrowed, ${skills.filter(s => s.group === 'ecc').length} adapted from ECC) and ${cat.otherParts.length} other parts.\n\n`;
md += 'Account skills work in normal chats, Claude Projects, Cowork and Claude Code (they sync from your Claude account). Claude starts a skill by itself when your request matches its description, so each skill is an automated part.\n\n';
for (const [key, label] of Object.entries(cat.domains)) {
  const s = skills.filter(x => x.domain === key);
  const o = cat.otherParts.filter(x => x.domain === key);
  if (!s.length && !o.length) continue;
  md += `## ${label}\n\n| Part | Kind | What it does | What runs by itself |\n|---|---|---|---|\n`;
  for (const x of o) md += `| ${x.name} | ${x.kind} | ${x.what} Works in: ${x.places}. File: \`${x.file}\` | ${x.auto} |\n`;
  for (const x of s) md += `| \`${x.name}\` | skill (${groups[x.group].toLowerCase()}) | ${x.desc.replace(/\|/g, '/')} | Starts when your request matches |\n`;
  md += '\n';
}
fs.writeFileSync(path.join(KIT, 'docs/catalog.md'), md);
console.log(`docs/catalog.md: ${skills.length} skills, ${cat.otherParts.length} other parts.`);

// The example preferences: your rules filled with the made-up sample values, so the example never drifts from the rules.
const { fill } = require('./lib');
const sample = JSON.parse(fs.readFileSync(path.join(KIT, 'examples/sample.config.json'), 'utf8'));
fs.writeFileSync(path.join(KIT, 'examples/preferences.txt'), fill(fs.readFileSync(path.join(KIT, 'setup/rules.md'), 'utf8'), sample));
console.log('examples/preferences.txt: rebuilt from setup/rules.md and examples/sample.config.json');
