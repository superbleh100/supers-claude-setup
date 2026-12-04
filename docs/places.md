# The Claude places, and how to manage each one

A "place" is one way to work with Claude. Each place reads a different set of settings, like rooms that each have their own notice board. This page tells you what each place reads, how to set it up with this kit, and what to check.

![The Claude places and what each one reads](diagrams/places.png)

## The five places

| Place | What it is | Open it |
|---|---|---|
| A. Normal chat | One conversation at claude.ai or in the Claude app | New chat |
| B. Claude Project | A folder of chats that share instructions, files and project memory | Projects > a project |
| C. Cowork | Claude in the desktop app that works with folders and apps on your computer | Desktop app > Cowork |
| D. Claude Code on your computer | The coding agent in a terminal or the desktop app's Code tab, on your own files | `claude` in a terminal, or the `</>` Code tab |
| E. Claude Code in the cloud | The coding agent in a temporary cloud machine, on a GitHub repository | claude.ai/code |

## What each place reads

| Setting | A. Chat | B. Project | C. Cowork | D. Code on computer | E. Code in cloud |
|---|---|---|---|---|---|
| Personal preferences (claude.ai Settings > General) | Yes | Yes | Yes (INFERENCE) | No (INFERENCE: the Claude Code docs do not list them) | No (INFERENCE) |
| `~/.claude/CLAUDE.md` and its imports | No | No | Yes (INFERENCE: the docs name Cowork for user-scope imports) | Yes (FACT) | No: the machine starts empty |
| A repository's `CLAUDE.md` | No | No | When it opens that folder | Yes (FACT) | Yes (FACT) |
| Account skills (uploaded at claude.ai) | Yes, with code execution on (FACT) | Yes (INFERENCE: same account) | Yes (FACT) | Yes: they sync when you sign in with your Claude account, version 2.1.273 or later (FACT) | Yes (FACT: seen in a cloud session) |
| Local skills, agents, commands in `~/.claude` | No | No | INFERENCE: no | Yes (FACT) | No |
| Mods (Claude Code plugins) | No | No | No | Yes | Only if the repository asks for them |
| Project instructions, files and memory | No | Yes | No | No | No |
| Global Memory doc (by its link) | Yes | Yes | Yes | Yes, if it can open the link | Yes, if it can open the link |
| Scheduled tasks (routines) | No | Yes | Yes | Yes (`/schedule`) | Yes |

Sources: [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude), [How Claude remembers your project](https://code.claude.com/docs/en/memory), [Explore the .claude directory](https://code.claude.com/docs/en/claude-directory). Checked 2026-12-04. Labels: FACT = the source says it; INFERENCE = it follows from the sources but they do not say it.

The most important line is the first one. Claude Code does not read your claude.ai preferences. This is why the kit keeps your rules in one file and puts the same text in two places.

## Set up each place

### A. Normal chat and B. Claude Project
1. Paste `dist/preferences.txt` into Settings > General > "What personal preferences should Claude consider". Replace the old text only if you chose that on first run; otherwise add the kit text below yours.
2. Turn on code execution: Settings > Capabilities ("Create and edit files" in the newer layout).
3. Upload the skill zips from `dist/skill-zips/` at Customize > Skills. Upload only the ones you chose.
4. Make your Global Memory doc from `dist/memory-doc-template.md` and put its link in `kit.config.json` (`MEMORY_DOC_URL`). Run `node scripts/personalize.js` again so every file carries the link.
5. For each Claude Project: run the `project-starter` skill and paste its text into the project instructions.
6. Check: start a new chat and ask "What are my layers of trust?" A good answer lists the go-ahead, ask-first and never lists.

### C. Cowork
1. Steps A1 to A3 cover Cowork too, because it uses the same account.
2. If you also use Claude Code on this computer, step D1 gives Cowork the same rules through `~/.claude/CLAUDE.md`.
3. Check: ask Cowork "Which skills can you use?" Your uploaded skills must be in the list.

### D. Claude Code on your computer
1. Run `node scripts/install-code-parts.js --parts rules` (dry run), read the list, then add `--apply`. This adds one import line to `~/.claude/CLAUDE.md` and keeps your own text.
2. Optional: add `skills,agents,commands` for the coding parts, and `mods` for the mods. The installer skips every name you already have.
3. Mods only: run the `claude plugin` commands that the installer prints.
4. Check: start a new session and ask "Which rules file did you load, and which skills do you have?" It must name `supers-claude-setup/rules.md`.
5. Undo at any time: `node scripts/install-code-parts.js --undo --apply`.

### E. Claude Code in the cloud
1. Each cloud session starts with an empty home folder, so `~/.claude` is gone. Account skills still sync.
2. For a repository you work on in the cloud, add the starter text from `project-starter` as the repository's `CLAUDE.md`, and add one line: `Rules: follow the rules in <link to your rules.md or your Global Memory doc>.`
3. Check: open a cloud session on that repository and ask "Where are we in the lifecycle?"

### Second brain (optional, needs a Claude Project)
The second brain is a folder of small notes plus `brain.js`. It lives in the shared files of one Claude Project, so every chat in that project can read it. A copy can live on your computer for Claude Code.
1. Pick one Claude Project to hold it (for example "My Claude Setup"). Put its name in `kit.config.json` as `BRAIN_PROJECT`.
2. In a chat in that project, ask Claude to copy `dist/second-brain/` into the project files. Put that folder path in `BRAIN_FOLDER` (in project chats it is usually under `/mnt/project-files/`), and the sync folder in `SYNC_FOLDER`.
3. Run `node brain.js reindex`, then `node brain.js check` (must PASS). Run `node brain.js view` and ask Claude to publish `view.html` as a page; put its link in `BRAIN_MAP_URL`.
4. For a copy on your computer: pick a folder (for example `~/second-brain-copy`) and put it in `PC_BRAIN_FOLDER`. The sync needs a project chat that is linked to your computer (the Claude desktop app with folder access), because it copies files both ways. See `sync/README.md`.
5. Run `node scripts/personalize.js` again so the skills carry these values.
6. Check: in the project, ask "What are my layers of trust?" Claude must run `brain.js ask` and cite `notes/example-note.md`.

## Which place to use for what

| Job | Best place | Why |
|---|---|---|
| Quick question, a draft, research | A. Chat | Nothing to set up |
| A project that runs for weeks | B. Claude Project | Shared files, memory and routines |
| Files and apps on your computer, no code | C. Cowork | It can open your folders |
| Code on your computer, mods | D. Claude Code on computer | Full `~/.claude` setup |
| Code on GitHub while your computer is off | E. Claude Code in cloud | Runs without your computer |
