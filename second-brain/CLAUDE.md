# Second brain: routing note

This folder is your second brain. Follow these rules in every session that can read it.

## Answering a question about the user, their projects, rules or setup
1. Run `node brain.js ask "<the question>"` first. Do not open notes before that.
2. Answer from the SOURCE section it prints, and cite the note (for example `notes/rule-layers-of-trust.md`).
3. Open a NEXT BEST note only if the section does not answer. A FILTERED LIST or risk list may show several notes: read every line before you answer.
4. Say only what the notes support. Where a note is unsure or silent, say so.
5. If it says no note matches, say so, then answer from other sources.

## Saving something new
- When the user says "remember", "save", or makes a new decision, run
  `node brain.js save "Title" "text" --type <type> --tags a,b --links note-id --summary "one line" --where "every place it is kept"`.
- Types: person, goal, project, rule, doc, app, skill, routine, mod, lesson, fact.
- Systems and projects: every app, mod, routine or skill belongs to one or more systems (groups of parts that do one job) and one or more of the user's projects. Add `--system "A,B"`, `--layer <layer>`, `--home "Project"` (where it was made) and `--used-by "My App,My Website"` (projects that use it) or `--used-by all` when you save one; the first system sets its place on the map. Systems: use the 9 domains in the kit's docs/domains.md (for example "Memory and knowledge"). Ask the user before you make a new system. `ask "what is in my Memory and knowledge system"`, `ask "what is My App built on"` or `ask "which skill is used the most"` lists every part.
- Layers (every note has `layer:`): projects, apps, routines-and-mods, skills, rules, memory (the stack, top to bottom), plus me-and-goals and library (outside the stack). Stack parts need `used_by:`; `check` fails without it.
- Add `risk:` in the note's header for anything that can send, post, pay, delete, cost money or reach the network.
- Then run `node brain.js check` (must PASS) and `node brain.js view`, and republish view.html to the map page {{BRAIN_MAP_URL}} (copy it to the scratchpad first). check warns "view is stale" when a note is newer than the page.
- After any change to brain.js or view-template.html, run `node brain.js selftest` (must say PASS twice).
- check lists mods, routines and apps with no risk line. Ask the user once for each; write `risk: <what it can do wrong>` or `risk: none`.
- Keep in step: a lasting fact, preference or decision also goes into the Global Memory doc (section 5 how to work with the user, 4 decisions, 6 System inventory) and project memory. Name every place in `--where`.

## Files
- `index.md`: one line per note. Read it before any note. On a new copy, run `node brain.js reindex` first to make it.
- `notes/`: one Markdown note per topic, with a header (title, summary, type, tags, links, risk, where, updated).
- `log.md`: one dated line per change.
- `brain.js`: ask, save, check, view, selftest, reindex. Plain Node 18+, no packages.
- `view-template.html` → `view.html`: the map (layer view: one row per layer, cards sorted by use count, shared band, Library shelf).
