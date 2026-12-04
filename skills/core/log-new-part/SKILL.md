---
name: "log-new-part"
description: "Records a new or changed part of the user's Claude system in the inventory, the home page, the second brain and the tracker (each one only if the user has it). Use right after a part is saved or installed, or on 'log this'."
---

# Log a new part

The user's rule: when a skill, rule, routine or tool is added, changed or removed, it is recorded in the same chat. A part that is missing from the records is invisible to later chats and to the weekly standards check. This skill does all the places in one pass, so none is forgotten.

## Rules for every run

1. **Log only what is real.** Log a part after the user saved, installed or approved it, not when it is only proposed. A record of a part that does not exist misleads every later check.
2. **Change only the new lines.** Read each page before you change it, add or edit the lines for this part, and keep every other word. These pages are the user's own; a lost line is hard to see.
3. **Say what you skipped.** If a place cannot be reached from here (for example the second brain outside the {{BRAIN_PROJECT}} project), list it as skipped with the reason.

## Workflow

```text
Progress:
- [ ] Step 1: Part facts collected
- [ ] Step 2: System inventory row
- [ ] Step 3: Home page
- [ ] Step 4: Second brain note and map
- [ ] Step 5: Project tracker and lifecycle page
- [ ] Step 6: Report
```

**Step 1. Collect the facts**: name, kind (skill, rule, routine, tool, app, mod, plugin, MCP server), what it does in one line, where it lives (account, a project, the PC path), source and checks (safety check, validator, tests), risks, date, and which projects use it. Done when each fact is known or marked "unknown".

**Step 2. System inventory.** In the Global Memory doc {{MEMORY_DOC_URL}}, section 6, add one row at the end: next number, part and what it does, domain (one of the 9 in the supers-claude-setup docs/domains.md), where it lives, based on (source and checks), date added. For a change or removal, edit the part's row instead and say what changed. Done when the row reads back correctly.

**Step 3. Home page** ({{HOME_PAGE_URL}}; a page that links every part of the user's setup, if they have one). An app or page gets a card in Applications. A skill, routine or mod gets a line in its list. A part the user starts by words gets a "What to say to Claude" row. Update the "Updated" footer date. Republish to the same link. Done when the page shows the part.

**Step 4. Second brain** (only in the {{BRAIN_PROJECT}} project, folder `{{BRAIN_FOLDER}}`). Save a note with `node brain.js save` with type, system, projects, links, risk and `--where` (every place it is kept), then `node brain.js check` (must PASS; if it fails, fix the note and return to Step 4) and `node brain.js view`, and republish view.html to {{BRAIN_MAP_URL}}. If the PC copy exists, end the report with "Say 'sync' to copy this to your PC." Done when check passes.

**Step 5. Tracker and lifecycle.** If the project tracker ({{TRACKER_URL}}, if the user has one) has a task for this part, mark it done. If the part changes a lifecycle step, update the lifecycle page ({{LIFECYCLE_URL}}). Done when both are checked.

**Step 6. Report** one table, then stop:

```text
| Place | Done or skipped | Detail (row number, version, note id, reason) |
```

If a place failed, return to its step and fix it, or say why it cannot be fixed.