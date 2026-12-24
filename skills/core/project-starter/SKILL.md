---
name: "project-starter"
description: "Writes the starter text that puts a new project inside the user's lifecycle framework, for a Claude Project and for Claude Code. Use when the user starts or sets up a new project."
---

# Project starter

Every new project should start inside the same framework: the 8 lifecycle steps, the user's memory doc, research that asks first, one state note, and a review at the end of each long chat. The text is also the brief each new thread starts from, so it covers the four points Anthropic's Projects docs name for a useful brief: where the work happens, how a thread checks its own work, what to do when something is missing, and what needs the user's go-ahead. Project instructions and project memory do not carry from one Claude Project to the next, so each project needs this text once. The user pastes it; Claude does not change account or project settings.

## Rules for every run

1. **Ask, do not guess.** Ask the questions in Step 1 one at a time, and skip a question the chat already answers. A wrong goal in the starter misleads every later chat in that project.
2. **Same core on each run.** Keep the core lines of the template in Step 2 word for word, so all projects behave alike. Change only the project lines.
3. **Draft only.** Give the text for the user to paste. Never claim it is installed.

## Workflow

```text
Progress:
- [ ] Step 1: Five questions answered
- [ ] Step 2: Starter text written
- [ ] Step 3: Step cards written, only if the same steps will run again
- [ ] Step 4: Paste steps and test given
```

**Step 1. Ask up to five questions**, one at a time:
1. Project name, and the goal in one sentence?
2. First thing to make (the first deliverable), how should Claude check that it is right before calling it done, and will the same steps run again (for example a weekly report)?
3. Where does the work happen: a Claude Project, Claude Code, or both? For Code, which folder (for example `~/code/<name>`)?
4. What needs your go-ahead first, and any other rule special to this project (data to protect, people involved, budget)?
5. Links to keep at hand (repository, docs, pages)?
Done when each answer is known or the user said "skip".

**Step 2. Fill the template** below. For the state line, pick project memory, or the file STATE.md when the project keeps shared files. Write the goal and the special rules in plain, short sentences. If a line has no answer, delete it. Done when no `<...>` remains.

```text
Lifecycle (Claude Project Lifecycle page: {{LIFECYCLE_URL}})
- This project follows 8 steps: Start, Ask, Research, Decide, Design, Build, Check, Review. At the start of each chat, tell me which step we are on.
- My facts and rules are in my Global Memory doc: {{MEMORY_DOC_URL}}
- Goal: <one sentence>
- First deliverable: <what>
- Where the work happens: <Claude Project, Code folder with its path, or both>
- Check before done: <the check>. Show me the result of each check.
- When something is missing: if you cannot reach what you need (a file, a connector, a site, a key), say exactly what is missing and stop. Do not guess or make up a stand-in.
- Go-ahead first: <what needs my yes>. The layers of trust in my Global Memory doc also apply.
- Special rules: <rules>
- Links: <links>
- Research: when I ask you to research, check or compare something, start. When a question comes up on its own and the project notes cannot answer it, ask me first: "Research it, or do you know?"
- Project state: keep one short state note (goal, step, decisions, what is done, next) in <project memory | the file STATE.md in the project files>. Update it at the end of each chat.
- End of each long chat: run the thread-review skill: list patterns, ask if I want a new skill or a skill change, and sync the changed files to Claude Code yourself, or, if you cannot reach my PC, write the open sync in the state note.
```

For Claude Code, give the same text as a CLAUDE.md file for the project folder, with one change: replace the "Project state" line with "Project state: keep it in STATE.md in this folder. Update it at the end of each session." Give both texts when the answer to question 3 is "both".

**Step 3. Write step cards, only for repeat work.** Skip this step when the job runs once, or when a skill or a program already holds the steps, because cards for one run are extra files to maintain. Otherwise write one card for each step the user described, 3 to 5 for most jobs. Put a boundary where the user stops to check something. The cards are drafts for the user to save as `steps/01-<name>.md`, `steps/02-<name>.md` in the Code folder, or in the project files of a Claude Project.

```text
# <NN> <step name>: <its one job>
- Read, this run: <exact path of the output of the step before>
- Read, every run: <exact path of each rule or example file>
- Do not read: <files that would distract, such as old runs>
- Do: <2 to 5 short numbered actions>
- Make: <file name and folder>
- Check: <one act by a person or a script, for example "the user reads the draft aloud">. If it fails, stop here.
```

Add this line to the starter text: "- Repeat work: follow the cards in <steps folder> in order. Read only what each card lists. Do not start a step until the check of the step before it passes." Card 01 reads what starts the run, for example the user's notes. Write a date in a path as YYYY-MM-DD, and write "none" where a line has no answer. An action that needs the user's yes, such as sending, gets its own card, and its first action is to ask. Cards hold no status, because live status has one home. Done when each later card reads the output of the card before it.

**Step 4. Give the paste steps and a test**, as a numbered list. Include where to save each step card, if there are any:
1. Claude Project: open the project, open its project instructions, paste the text at the end, keep what is there.
2. Claude Code: save the text as `CLAUDE.md` in the project folder.
3. Test: start a new chat there and ask "Where are we in the lifecycle?". A good answer names the step and the goal. If it does not, check that the text was saved, then return to Step 2.

## Example

User: "Start a project for a family recipe app." Claude asks the five questions one at a time, then gives the filled text with Goal "a family recipe app: a shared recipe list first, then a weekly meal plan, then a shopping list", and the paste steps.