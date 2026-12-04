#!/usr/bin/env node
// Run before every push: finds personal details in the kit.
// Generic checks: email addresses, claude.ai artifact links, home-folder paths with a user name.
// Your own words (name, project names, folder names): put one per line in privacy-words.txt
// (git ignores that file, so your words never reach the repo).
//   node scripts/privacy-scan.js                 exit code 1 when it finds something
//   node scripts/privacy-scan.js --words FILE    use a word list kept somewhere else
'use strict';
const fs = require('fs');
const path = require('path');
const { KIT, walk, privacyHits, readWords } = require('./lib');

const args = process.argv.slice(2);
const words = readWords(args.includes('--words') ? path.resolve(args[args.indexOf('--words') + 1]) : path.join(KIT, 'privacy-words.txt'));
const skip = /(^|\/)(\.git|dist|node_modules)\//;
let hits = 0;
for (const f of walk(KIT)) {
  const rel = path.relative(KIT, f).split(path.sep).join('/');
  if (skip.test(rel + '/') || rel === 'privacy-words.txt' || rel === 'kit.config.json') continue;
  if (!/\.(md|txt|json|js|mjs|ts|html|py|ya?ml|sh|ps1|svg|xsd)$/i.test(f)) continue;
  for (const h of privacyHits(fs.readFileSync(f, 'utf8'), words)) { hits++; console.log(`${rel}:${h.line}  ${h.why}: ${h.match}`); }
}
console.log(hits ? `\n${hits} possible personal details. Fix or explain each before you push.` : `PASS: no personal details found (${words.length} private words checked).`);
process.exit(hits ? 1 : 0);
