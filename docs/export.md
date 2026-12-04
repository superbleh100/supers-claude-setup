# Keep a public copy of your setup

This page is for someone who shares their own setup as a repository, the way this kit was made. Your live setup keeps changing: new skills, new rules, new rows in your System inventory. The export tools find each change and bring it into the public copy, with your personal details taken out. It works like a mail room that checks every letter for private papers before it goes out.

![How a change in your live setup reaches the public repository](diagrams/export.png)

## How it works

1. **Live sources.** Your account skills (from the Claude Code sync folder), your preferences text, sections 6 and 7 of your Global Memory doc, and any folders you name (Claude Code parts, mods, tools).
2. **Snapshots.** At each export, the tool keeps a private copy of each live part. The next run compares the live part with that snapshot. So it sees only what you changed, even though the public copy was cleaned.
3. **Merge.** For a changed file, the tool applies your change (snapshot to live) onto the public copy, the same way git merges two branches. Your earlier clean-up in the public copy stays.
4. **Clean and check.** Each merged file gets your replacements (for example your memory doc link becomes `{{MEMORY_DOC_URL}}`), then the privacy scan. A file with a personal detail, or a merge clash, is **held**: it does not go into the repository, and a draft waits for Claude to finish by hand.
5. **Deliver.** You choose this once, in the export list (`delivery`): `ask-push` (Claude gets everything ready, asks "Push this?", and pushes on your yes), `pull-request` (a pull request you merge), or `report` (a report only).

Example: you add the line "Answer in British English." to your preferences. The next run shows `CHANGED rules`, merges the line into `setup/rules.md`, the privacy scan passes, and a message asks you "Push this?" with that one line listed.

## What starts it

| Trigger | What runs | Why |
|---|---|---|
| A new System inventory row | The `kit-export` skill in report mode, in the same chat (a rule in your preferences) | Most setup changes add an inventory row, so the check runs at the moment of change |
| A weekly routine (only after your yes) | The `kit-export` skill, full run | Catches changes made outside a chat, for example a skill you uploaded by hand. FACT: claude.ai has no trigger that fires on a skill upload |
| You type `/kit-export` | The full run | Any time |

## Set it up

1. Make a private folder outside the repository, for example in the project files of a Claude Project. Never put it in the repository: it names your private parts and words.
2. In it, make `export-list.json` (template below) and `privacy-words.txt` (one private word per line: your name, project names, folder names).
3. Put the folder's export list path in `kit.config.json` as `EXPORT_LIST`, and the repository (`owner/name`) as `EXPORT_REPO`. Run `node scripts/personalize.js`.
4. Take the first snapshots: `node scripts/export-diff.js --list <export list> --init`. Do this right after the public copy matches your live setup.
5. Check: `node scripts/export-diff.js --list <export list>` must show every part as SAME.

```json
{
 "delivery": "ask-push",
 "state": "export-state",
 "privacyWords": "privacy-words.txt",
 "skillRoots": ["~/.claude/skills/synced/*"],
 "replace": [["https://link-to-your-memory-doc", "{{MEMORY_DOC_URL}}"]],
 "files": [
  {"part": "rules", "live": "live/preferences.txt", "repo": "setup/rules.md"},
  {"part": "inventory", "live": "live/memory-doc-section-6.md"},
  {"part": "project standard", "live": "live/memory-doc-section-7.md"}
 ],
 "folders": [{"part": "mods", "live": "../my-mods", "repo": "claude-code/mods"}],
 "skills": {
  "interview-me": {"decision": "include", "group": "core"},
  "pdf": {"decision": "exclude", "why": "built-in Anthropic skill"}
 }
}
```

A part with `"repo"` is merged into that file. A part without it (the inventory and the Project standard) is report only: Claude reads the change and brings general practices into `setup/memory-doc-template.md` or `setup/rules.md` by hand, then runs `--mark-seen <part>`. The `skillRoots` path is where Claude Code keeps the skills it syncs from your account; a `/*` ending means "each folder in here".

## The commands

| Command | What it does | Writes |
|---|---|---|
| `node scripts/export-diff.js --list FILE` | Report: each part SAME, CHANGED, ADD, NEW, REMOVED, NO SOURCE or NO SNAPSHOT, with line diffs | Nothing |
| `... --apply` | Merges changes, adds included new parts (all files or none), holds anything unsafe | Repository files; snapshots of applied parts; held drafts |
| `... --init` | Takes snapshots for parts that have none | The state folder only |
| `... --mark-seen PART` | Accepts a part as it is now, after you dealt with it by hand | That part's snapshot |
| `node scripts/doc-sections.js READ OUT "6. System inventory"` | Turns a saved read of your Global Memory doc into one line per table row | `OUT` only |
