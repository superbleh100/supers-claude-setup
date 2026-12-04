---
name: "changing-project-briefs"
description: "Changes a project brief safely when the user states a new vision: compare, draft, approve, back up, edit, redraw. Use when the user restates what a project should be or asks to update the brief or goal."
---

# Changing project briefs

The brief is the source for every later chat. A silent or unapproved change misleads them all, and a lost old version cannot be compared.

## Rules for every run

1. **Compare first.** Show where the new vision agrees with the brief, where it differs, and what is missing, in a table, with a diagram.
2. **Draft, then approve.** Write the change as a separate draft file. The brief changes only after the user approves in their own words. A vision the user states in full is approval for that part; say which parts you added yourself.
3. **Back up.** Copy the brief with the date in the file name before each edit.
4. **Keep section numbers stable** when other files refer to them; add new sections at the end.

## Workflow

```text
Brief change:
- [ ] 1 Compare table and diagram shown
- [ ] 2 Draft file written (what changes, new text, new open points)
- [ ] 3 User approved
- [ ] 4 Backup made, brief edited, references fixed
- [ ] 5 Diagram redrawn; status places updated (syncing-project-status)
```

Done when the brief holds the approved text, the backup exists, no reference points to a missing section, and the diagram matches. If the user changes the vision again, return to step 1.