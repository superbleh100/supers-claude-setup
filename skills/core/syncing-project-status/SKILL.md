---
name: "syncing-project-status"
description: "Updates every place that holds a project's status in one pass after a decision or finished step. Use when a decision is made, a step finishes, or the user says sync the status or update everything."
---

# Syncing project status

Live status (step, next action, health, updated date, and what waits for the user) has one home: the Projects Tracker store. Other places hold decisions and history and link to the Tracker, so they cannot drift. Hand-typed copies of status drift; an audit found 6 of 8 copies out of date.

## Rules for every run

1. **Read before write.** Read each place just before you change it; other chats may have changed it. Keep their edits.
2. **Change only what the decision touches.** Same words for the same thing in every place. Never type a step, percent or count into a page other than the Tracker; link to it.
3. **Approval first for design decisions.** A decision changes the brief only if the user made or approved it in their own words.
4. **Back up before a large change** to the brief (a copy with the date in the name).

## Workflow

```text
Status sync:
- [ ] 1 Decision written in one sentence, with date and who decided
- [ ] 2 Tracker updated: project row and asks
- [ ] 3 Other places found (table below) and updated
- [ ] 4 Check: the Tracker row is current and no other place copies status
```

**Step 2, the Tracker** ({{TRACKER_URL}}). Use db_get, then db_write with the version you read.

| Store path | What to write |
|---|---|
| data/tracker/projects/<id> | step (lifecycle), hill (uphill or downhill), health, next, where, link, updated (today, user's date) |
| data/tracker/asks/<id> | A new ask when something now waits for the user: project, type (decide, do, review), title, where (thread or page link), since, status "open", order. When the user answers: status "done", closed (date) |
| data/tracker/tasks | Tasks added or marked done |

Limits: 5 active projects, 7 open asks. If this sync passes one, say so in the reply.

**Step 3, the other places:**

| Place | What to write |
|---|---|
| Brief or design file | The decision in its section; "Not decided" list updated |
| State note (STATE.md or project memory) | Goal, decisions, done; step and next only as a pointer to the Tracker |
| Overview doc | Decisions and graphics the fact changes; status as a Tracker link |
| Memory doc section 3 (projects) | Nothing for status (it points to the Tracker); history and decisions only |
| Memory doc sections 6 and 7 | Only when a skill, rule, routine or tool changed (log-new-part) |
| Project memory | One line, with the date and time in the user's time zone |

Skip a place the project does not have, and say so. Done when step 4 shows the Tracker row dated today, every open ask still open, and no other place with its own copy of step or counts; if not, return to step 2.