# Routines (scheduled tasks)

A routine is a prompt that Claude runs by itself on a timer, like an alarm clock that starts a chat. The kit gives two routine prompts. Nothing is scheduled until you say yes, because a scheduled task is on the "ask me first" list.

How to make one: open the place where the routine should run (a Claude Project is best, because it keeps the results together), ask Claude "Schedule this routine", and paste the prompt. In Claude Code, the `/schedule` command or the cloud scheduled tasks page does the same job.

## Routine 1: weekly standards check

- When: once a week (for example Sunday evening).
- What it can change: nothing. It writes a report and asks you before any fix.
- Prompt:

```text
Weekly standards check.
1. Read section 6 (System inventory) and section 7 (Project standard) of my Global Memory doc: {{MEMORY_DOC_URL}}.
2. For each inventory row, check that the part still exists where the row says. Mark it OK, MOVED or MISSING.
3. Read the newest Claude Code changelog, the Claude release notes and Anthropic's skill best-practice pages. List each change that affects a part in section 6, with its source link.
4. Check each row of section 7 against these changes. Propose a new or changed row only when a source supports it.
5. Run the setup drift check from supers-claude-setup docs/sync.md ("Drift check") if this place can reach my computer. Otherwise list it as skipped.
6. Give me one short report: a table of findings (FACT, INFERENCE or GUESS), and a numbered list of fixes. Do not fix anything without my yes.
```

## Routine 2: monthly skill scout

- When: once a month.
- What it can change: nothing. It lists candidates only.
- Prompt:

```text
Monthly skill scout.
1. Read section 6 of my Global Memory doc ({{MEMORY_DOC_URL}}) for my current skills.
2. Search for skills, plugins and Claude Code mods that people now use for the domains in supers-claude-setup docs/domains.md. Use official Anthropic sources and public repositories with a license.
3. For each candidate, say what it does, its license, and which of my parts it would add to or replace. Give at most 5.
4. Do not install or download anything. If I pick one, run the safety check (read every file, say if it sends data anywhere) and rebuild it with skill-creator-plus.
```

## Automatic checks that are not timed

These run when a chat starts or ends, because a rule in your preferences tells Claude to run them:

| Check | Trigger | What it does |
|---|---|---|
| Project standard check | First message in a project, if the last check is more than 7 days old | Pass or fail table against section 7; fixes only with your yes |
| Research asks first | A question your notes cannot answer | Claude asks "Research it, or do you know?" |
| Thread review | End of a long chat | thread-review skill lists patterns and offers skill ideas |
| Sync reminder | End of a chat that changed rules, skills or the second brain | Claude reminds you to run the sync steps in docs/sync.md |
