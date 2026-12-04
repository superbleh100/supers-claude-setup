# Claude Code add-ons

These parts work only in Claude Code on your computer (the terminal or the desktop app's `</>` Code tab). They do not show in normal chats, Claude Projects or Cowork.

| Folder | What | Count |
|---|---|---|
| `mods/` | Claude Code plugins: Trust Guard, Blast Radius, Replay Theater (a local marketplace named `kit-mods`) | 3 |
| `ecc/skills/` | Coding skills (API design, testing, security checklist, git workflow and more) | 26 |
| `ecc/agents/` | Subagents (planner, architect, code reviewer and more) | 16 |
| `ecc/commands/` | Slash commands (`/plan-feature`, `/build-fix`, `/refactor-clean`, `/test-coverage`, `/save-session`, `/resume-session`) | 6 |

## Install (Windows, Mac or Linux)

You need Node 18 or later. Run these from the repository folder. Each command is a dry run until you add `--apply`.

1. `node scripts/personalize.js` builds your copy in `dist/`.
2. `node scripts/setup-status.js` shows each setup step as done or missing; `node scripts/scan-setup.js` shows the detail. Or type `/kit-setup` and Claude walks you through.
3. `node scripts/install-code-parts.js --parts rules,skills,agents,commands,mods` shows what it would add. It skips each name you already have.
4. Add `--apply` to do it.
5. For mods, run the `claude plugin` commands it prints.

Undo: `node scripts/install-code-parts.js --undo --apply`. It removes only files the kit added and that you did not change, and it takes the import line out of `~/.claude/CLAUDE.md`.

On Windows, `~/.claude` is `%USERPROFILE%\.claude`. In the desktop app's Code tab, `/plugin` may not run; use the `claude plugin` commands in PowerShell instead.

Risk note: the planner and architect agents ask for the Opus model, which uses more of your plan.
