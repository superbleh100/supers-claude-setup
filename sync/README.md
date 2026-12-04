# Brain sync (cloud <-> PC)

What: keeps {{BRAIN_FOLDER}} (cloud) and {{PC_BRAIN_FOLDER}}/second-brain (the user's PC) the same, on request.
Where it runs: a thread in the {{BRAIN_PROJECT}} project (it has the device tools). The user says "sync". Claude Code on the PC cannot run it, because it cannot reach the cloud files.

First sync: copy `dist/second-brain/` to {{PC_BRAIN_FOLDER}}/second-brain and `dist/sync/pc-CLAUDE.md` to {{PC_BRAIN_FOLDER}}/CLAUDE.md, so Claude Code on the computer knows how to use the copy.

Steps (Claude):
1. Stage the PC copy into the container (device_stage_files, 50 files per call).
2. node sync.js plan {{BRAIN_FOLDER}} <staged PC dir> {{SYNC_FOLDER}}/base-manifest.json
3. Show the user the plan: to PC, to cloud, clashes (each side by side), delete proposals. Copy nothing yet.
4. After the user's yes (and their pick for each clash): copy cloud -> PC with device_commit_files; copy PC -> cloud inside the container. Never delete without a separate yes.
5. node sync.js manifest {{BRAIN_FOLDER}} {{SYNC_FOLDER}}/base-manifest.json (new base).
6. Run brain.js check (must PASS) and log the sync in second-brain/log.md.
Append-only files: if one side only added lines at the end (for example log.md), the longer side wins; no clash.
Skipped: *.png, *.jpg (cloud only).
