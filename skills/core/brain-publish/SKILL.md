---
name: "brain-publish"
description: "Checks the second brain, rebuilds the layer view, republishes the map page and syncs changed files to the PC copy. Use after any brain change, or on 'publish the brain', 'update the map' or 'sync'."
---

# Brain publish

The map page, the chat answers (brain.js ask) and the PC copy should show the same notes. A note saved without this procedure leaves the map stale and the PC out of date, so every change to the brain ends here.

## Rules for every run

1. **No publish on a failed check.** If `check` or `selftest` fails, stop and fix the notes or the code first, because a published map with bad data misleads every later answer.
2. **Never delete or overwrite a PC-only change.** The sync plan decides each file. A real clash goes to the user side by side; a delete needs a separate yes.
3. **Same link.** Always republish to the existing map page so the home page and memory doc links stay correct.

## Places

- Brain folder: `{{BRAIN_FOLDER}}` (only {{BRAIN_PROJECT}} project threads can reach it). Read its CLAUDE.md first.
- Map page: {{BRAIN_MAP_URL}}
- PC copy: `{{PC_BRAIN_FOLDER}}/second-brain` (on the user's computer). Sync tool and steps: `{{SYNC_FOLDER}}` (README.md, sync.js, base-manifest.json).

## Workflow

```text
Progress:
- [ ] Step 1: check and selftest pass
- [ ] Step 2: view rebuilt and published
- [ ] Step 3: PC synced and new base manifest written
- [ ] Step 4: Result reported
```

**Step 1. Check.** In the brain folder run `node brain.js check` (must say PASS) and, after any change to brain.js or view-template.html, `node brain.js selftest` (must say PASS twice). Done when both pass. If one fails, fix and run it again.

**Step 2. Build and publish.** Run `node brain.js view`. Copy view.html to the scratchpad (files under /mnt/project-files cannot be published directly) and publish it with the Artifact tool to the map page URL. Then run `node brain.js check` again: it must not say "view is stale". Done when the publish result names a new version. If check says the view is stale, return to the start of Step 2.

**Step 3. Sync to the PC.** Follow `{{SYNC_FOLDER}}/README.md`: stage the PC copy (50 files per call), run `node sync.js plan`, send `toPC` files with device_commit_files, copy `toCloud` files into the brain folder, and show any clash or delete proposal to the user before you touch it. Then run `node sync.js manifest` to write the new base, and add one line to log.md. If log.md changed after the commit, send it again so both sides match. If the PC cannot be reached, say so and skip this step; do not fake it. Done when the plan has nothing left to send.

**Step 4. Report** in 2 or 3 lines: notes count, map version, files sent each way, and anything that waits for the user (clashes, deletes, notes with no risk line).

## Example

After saving a new skill note: check PASS (40 notes), view built, map published as version 5, sync sent 3 files to the PC and 0 back, no clash. Reply: "Brain updated: 40 notes, map version 5, PC synced (3 files)."