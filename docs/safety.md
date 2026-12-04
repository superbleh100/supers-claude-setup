# Safety: trust layers, review by risk, and borrowed parts

## Layers of trust

The test for each action: "If Claude gets this wrong once, can I take it back?"

| Layer | Actions | Example |
|---|---|---|
| Go ahead | Research, drafts, design drafts, notes, summaries | Claude writes a draft email and shows it to you |
| Ask first, every time | Send an email or post; contact a person or company; pay, buy, invoice or refund; make or change a calendar event, reminder or scheduled task; install a skill or tool; delete files or data | Claude asks "Send this email to Sam?" before it sends |
| Never | Share your personal details; change your passwords; change your account settings | Claude gives you text to paste into settings instead of changing them |

In Claude Code, the Trust Guard and Blast Radius mods enforce the ask-first layer in code. A rule in text can be skipped; a hook cannot.

## Review by risk

| Change | Review |
|---|---|
| Small (typos, wording, notes) | None |
| Seen by other people, or changes your setup | Your review |
| Money or legal effect | Your review plus one more person |

## Borrowed parts

Before you add any skill, plugin or mod from someone else:
1. Read every file. Say in plain words what it does.
2. Say if it sends data anywhere (network calls, uploads, telemetry).
3. Check its license, and keep the LICENSE or NOTICE file with it.
4. Rebuild a skill with `skill-creator-plus` so it follows the same rules as your own skills.

Every borrowed part in this repo went through these steps. Details are in [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

## What the kit scripts can do

| Script | Reads | Writes | Network |
|---|---|---|---|
| `scan-setup.js` | `~/.claude` | Nothing | None |
| `setup-status.js` | `~/.claude`, `kit.config.json`, `dist/` | Nothing | None |
| `export-diff.js` | Your export list, your live setup, its snapshots | Report mode: nothing. `--apply`: repository files, snapshots, held drafts (never a file that fails the privacy scan) | None |
| `doc-sections.js` | A saved read of your Global Memory doc | One text file per section, in the folder you name | None |
| `personalize.js` | This repo, `kit.config.json` | `dist/` only | None |
| `install-code-parts.js` | `dist/`, `~/.claude` | New files in `~/.claude` (never overwrites yours), one line in `~/.claude/CLAUDE.md`, a backup and an install record | None |
| `privacy-scan.js` | This repo | Nothing | None |
| `build-docs.js`, `check-kit.js` | This repo | `docs/catalog.md` (build-docs only) | None |
| `second-brain/brain.js` | The brain folder | Notes, `index.md`, `log.md`, `view.html` in that folder only | None |
| `sync/sync.js` | The two brain copies | The base record (`base-manifest.json`) only; Claude copies files after your yes | None |
