---
name: kit-setup
description: "Shows what parts of the supers-claude-setup kit the user has and lacks, then walks them one step at a time to a full setup. Use on /kit-setup, 'what do I still need to set up?', 'set me up' or 'check my setup'."
---

# Kit setup

This skill is the guided path through the kit. It answers three questions: what the user has now, what is missing, and what to do next. The status script is the one source for those answers, so the skill never guesses what is installed.

## Rules

1. **Look first.** Run the status check before you suggest any change, and again at the end.
2. **One step at a time.** Show one step, get a yes, do it, check it. One yes covers one step only.
3. **Dry run before apply.** For every installer command, run it without `--apply` first and show the list.
4. **Never overwrite.** On a name clash, keep the user's file and ask. Never change account settings yourself: give the exact paste text and the click path.
5. **Say what you cannot see.** Steps marked ASK live in the user's Claude account. Ask the user; do not mark them done yourself.

## Steps

Copy this checklist into the first reply, and show it again, ticked, in each later reply:

```text
Kit setup progress:
- [ ] 1 Status checked
- [ ] 2 Have / missing table shown
- [ ] 3 Places chosen, ASK steps answered
- [ ] 4 Each open step done or skipped, one at a time
- [ ] 5 Status checked again, final report shown
```

**1. Check the status.** In the kit folder, run `node scripts/setup-status.js --json`. It is read only. If there is no shell on the user's computer (a normal chat, a Claude Project or Cowork), say so in one line, then ask the user about each of the 12 steps in the table below instead. If Node is missing, give https://nodejs.org (version 18 or later). Done when each step has a status: DONE, PARTIAL, MISSING, ASK or OPTIONAL.

**2. Show what the user has.** One table, grouped by place (the `place` field): step, part, status, detail. Then one line with the count, for example "5 of 12 steps done". Done when the table is shown.

**3. Choose the places, then ask about the rest.** Ask which places the user works in (`docs/places.md`, places A to E). Drop the steps for places they do not use. Then ask about each ASK step that is left, in one short question each, for example "Did you paste `dist/preferences.txt` into Settings > General?" OPTIONAL steps stay out of the plan unless the user asks for them. Done when the user says yes to the list of open steps.

**4. Do each open step, in step order.** For each MISSING or PARTIAL step:
1. Say what the step adds and where, in two lines or less, and show its `next` command or click path.
2. Wait for a yes, a "skip", or a change.
3. Do it. Installer commands: dry run, show the result, then `--apply`. Account steps: give the paste text or the file to upload, and the click path.
4. Run that place's check from `docs/places.md` and say PASS or FAIL. On FAIL, fix it or mark it skipped with the reason, then go on.

Two steps need more than a command:
- **Step 1, personal values.** Copy `kit.config.example.json` to `kit.config.json`. Ask one at a time: name (used only in the user's own files), time zone, one line about them, goals, current projects. Each answer can be "skip". Then run `node scripts/personalize.js`.
- **Step 10, Global Memory doc.** Make the doc from `dist/memory-doc-template.md` where the user keeps documents, then put its link in `kit.config.json` as `MEMORY_DOC_URL`.

Done when no open step is left. If a step changes the user's values (`kit.config.json`), run `node scripts/personalize.js` before the next step, because the built files must carry the new values.

**5. Check again and report.** Run the status check again. Show one table: step, part, before, after, check result. Then give:
- the undo command: `node scripts/install-code-parts.js --undo --apply`;
- the sync guide: `docs/sync.md`;
- a reminder to add a row to section 6 (System inventory) of the Global Memory doc for each part added.

If a step went from DONE to anything else, go back to step 4 for it.

## The 12 steps (for chats with no shell)

| Step | Part | Place | How the user checks it |
|---|---|---|---|
| 1 | Personal values in `kit.config.json` | Kit | The file exists and has time zone, about me, goals, projects |
| 2 | Personal copy `dist/` built | Kit | `dist/preferences.txt` exists |
| 3 | Rules in claude.ai preferences | Chat, Project, Cowork | Settings > General holds the kit text |
| 4 | Rules in `~/.claude/CLAUDE.md` | Claude Code | The file has the `supers-claude-setup` import line |
| 5 | Account skills | All places | Customize > Skills lists the chosen skills |
| 6 to 8 | Coding skills, agents, commands | Claude Code | `/` lists them in a Claude Code session |
| 9 | Mods | Claude Code | `claude plugin list` shows them |
| 10 | Global Memory doc | All places | The doc exists and its link is in `MEMORY_DOC_URL` |
| 11 | Second brain and sync (optional) | Project + computer | `node brain.js check` says PASS |
| 12 | Routines | Project | The scheduled tasks list shows them |
